// Puts up the hand-made models of the city, the nearest first. A worker builds
// them; the page only stands the finished parts in their places. Where there is
// no worker, or a model cannot travel, the page builds it as well.
import * as THREE from "three";
import { casts, extent, refade } from "../layers";
import { fromBitmap, packed } from "../pictures";
import { type CloseUp, closeUpOf, plainTexture, watch } from "./close-up";
import type { Parcel } from "./parcel";
import { Shelf } from "./unpack";
import type { Answer, Order } from "./worker";
import type { Place, Site, Yard } from "./yard";

interface Mark {
  group: THREE.Group;
  place: Place;
  state: "waiting" | "asked" | "standing";
  /** Leaves memory again once the viewer is far away. */
  passing: boolean;
}

/** Models asked for ahead of time, so that the worker never waits for a frame. */
const AHEAD = 3;
/** Finished ones that may wait for a quiet frame before it takes a rest. */
const PILE = 12;

interface Wishes {
  site: Site;
  /** Share of all leaves the plants of this world have, see foliage.ts. */
  leaves: number;
  /** Materials and shapes of the page that models are made with. */
  stock: Record<string, THREE.BufferGeometry | THREE.Material> & {
    structure: THREE.Material;
  };
  /** New places, still empty. */
  onGroups: (groups: THREE.Group[]) => void;
  onLost: () => void;
}

export class Raiser {
  /** Every model of the city, empty until its turn has come. */
  readonly groups: THREE.Group[] = [];
  private marks: Mark[] = [];
  private wishes: Wishes;
  private shelf: Shelf;
  private worker: Worker | null = null;
  private yard: Yard | null = null;
  private arrived: (Answer & { type: "built" })[] = [];
  /** Models that only the page can build. */
  private stuck: number[] = [];
  private jobs = new Map<number, (image: ImageBitmap | null) => void>();
  private job = 0;
  /** There is no worker, or not any more. */
  private alone = false;
  /** All places are known. */
  private complete = false;
  private closed = false;

  constructor(wishes: Wishes) {
    this.wishes = wishes;
    this.shelf = new Shelf(wishes.stock, this.closeUp);
  }

  start() {
    if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined")
      return this.giveUp("no workers here");
    try {
      this.worker = new Worker(new URL("./worker.ts", import.meta.url), {
        type: "module",
      });
      this.worker.onmessage = this.hear;
      this.worker.onerror = () => this.giveUp("it could not start");
      this.worker.onmessageerror = () => this.giveUp("it was not understood");
      const { site, leaves } = this.wishes;
      this.order({ type: "open", site, leaves });
    } catch (error) {
      this.giveUp(String(error));
    }
  }

  private order(order: Order) {
    this.worker?.postMessage(order);
  }

  private hear = ({ data }: MessageEvent<Answer>) => {
    if (data.type === "places") {
      this.expect(data.places, data.from);
      this.complete ||= data.last;
    } else if (data.type === "built") this.arrived.push(data);
    else if (data.type === "broken") this.keep(data.id, data.reason);
    else if (data.type === "drawn") {
      this.jobs.get(data.job)?.(data.image);
      this.jobs.delete(data.job);
    } else if (data.type === "lost") {
      this.complete = true;
      this.wishes.onLost();
    } else this.giveUp(data.reason);
  };

  /** Whatever the worker still owed is built here from now on. */
  private giveUp(reason: string) {
    if (this.alone) return;
    this.alone = true;
    console.warn(`Landmarks are built on the page: ${reason}`);
    this.worker?.terminate();
    this.worker = null;
    for (const done of this.jobs.values()) done(null);
    this.jobs.clear();
    const here = new Set(this.arrived.map(({ id }) => id));
    this.marks.forEach((mark, id) => {
      if (mark.state === "asked" && !here.has(id)) mark.state = "waiting";
    });
    this.count();
    void this.openYard();
  }

  private keep(id: number, reason: string) {
    console.warn(`${this.name(id)} is built on the page: ${reason}`);
    this.stuck.push(id);
    void this.openYard();
  }

  private name = (id: number) => this.marks[id].place.name || `Landmark ${id}`;

  private opening = false;
  /** Fetches the code of all models, which the page does without otherwise. */
  private async openYard() {
    if (this.opening) return;
    this.opening = true;
    const again = async <T>(work: () => Promise<T>) => {
      for (let tries = 3; ; tries--)
        try {
          return await work();
        } catch (error) {
          if (tries <= 1 || this.closed) throw error;
          await new Promise((done) => setTimeout(done, 4000));
        }
    };
    try {
      const { site, stock } = this.wishes;
      const { Yard } = await again(() => import("./yard"));
      if (this.closed) return;
      const yard = new Yard(site, stock.structure);
      this.yard = yard;
      this.count();
      await again(() => yard.addMetro(site.base));
      this.count();
    } catch {
      if (!this.closed) this.abandon();
    }
  }

  /** Without a worker the page finds out by itself what there is to build. */
  private count() {
    if (this.closed || !this.alone || !this.yard) return;
    this.expect(this.yard.places(), 0);
    this.complete = this.yard.complete;
  }

  /** The page could not load what it needs either, so these stay away. */
  private abandon() {
    const size = this.yard?.size ?? 0;
    this.marks.forEach((mark, id) => {
      if (id >= size && (this.alone || this.stuck.includes(id)))
        mark.state = "standing";
    });
    this.stuck = this.stuck.filter((id) => id < size);
    this.complete ||= this.alone;
    this.wishes.onLost();
  }

  private expect(places: Place[], from: number) {
    const groups: THREE.Group[] = [];
    // Some may be known already, from a worker that has failed since.
    for (const place of places.slice(this.marks.length - from)) {
      const group = new THREE.Group();
      group.name = place.name;
      group.position.set(...place.at);
      this.marks.push({ group, place, state: "waiting", passing: false });
      groups.push(group);
    }
    this.groups.push(...groups);
    this.wishes.onGroups(groups);
  }

  /** The nearest model that is waited for, or -1; `size` are counted. */
  private nearest(x: number, z: number, size = this.marks.length) {
    let next = -1;
    let least = Number.POSITIVE_INFINITY;
    this.marks.forEach(({ state, place: { at, within } }, id) => {
      if (state !== "waiting" || id >= size) return;
      const d = (at[0] - x) ** 2 + (at[2] - z) ** 2;
      if (d < least && d < within ** 2) [next, least] = [id, d];
    });
    return next;
  }

  /** Models that stand on the ground, wherever that turns out to be. */
  get unplaced() {
    return this.marks
      .filter(({ place }) => !place.placed)
      .map(({ group, place: { lift } }) => ({ group, lift }));
  }

  /** Keeps the worker busy with what is near. */
  ask(x: number, z: number) {
    const { length } = this.arrived;
    if (!this.worker || length >= PILE) return;
    let asked = -length - this.stuck.length;
    for (const { state } of this.marks) if (state === "asked") asked++;
    for (; asked < AHEAD; asked++) {
      const id = this.nearest(x, z);
      if (id < 0) return;
      this.marks[id].state = "asked";
      this.order({ type: "build", id });
    }
  }

  /** Puts up one model that is ready; null if there is none. */
  raise(x: number, z: number): THREE.Group | null {
    const next = this.arrived.shift();
    if (next) {
      try {
        const { parcel, passing } = next;
        const things = this.shelf.open(parcel, passing);
        return this.stand(next.id, things, parcel, passing);
      } catch (error) {
        this.keep(next.id, String(error));
        return null;
      }
    }
    const { yard } = this;
    if (!yard) return null;
    const odd = this.stuck.findIndex((id) => id < yard.size);
    if (odd >= 0) return this.build(yard, this.stuck.splice(odd, 1)[0]);
    const id = this.alone ? this.nearest(x, z, yard.size) : -1;
    return id < 0 ? null : this.build(yard, id);
  }

  private build(yard: Yard, id: number) {
    try {
      const model = yard.build(id);
      const passing = yard.passing(id);
      model.traverse((o) => {
        const closeUp = closeUpOf(o);
        if (closeUp && o instanceof THREE.Mesh)
          watch(o, closeUp.plan, async (scale) => {
            const canvas = closeUp.draw(scale);
            return (await packed(canvas, false)) ?? plainTexture(canvas);
          });
      });
      const at = { turn: model.quaternion.toArray(), y: model.position.y };
      const mark = this.stand(id, [...model.children], at, passing);
      yard.clear(id);
      return mark;
    } catch (error) {
      // One broken model must not stop the whole city.
      console.error(`${this.name(id)} could not be built.`, error);
      this.marks[id].state = "standing";
      return null;
    }
  }

  private stand(
    id: number,
    things: THREE.Object3D[],
    { turn, y }: Pick<Parcel, "turn" | "y">,
    passing: boolean,
  ) {
    const mark = this.marks[id];
    const { group, place } = mark;
    if (things.length) group.add(...things);
    group.quaternion.fromArray(turn);
    if (place.placed) group.position.y = y;
    // The quality may be another one than where the model was built.
    refade(group);
    shade(group);
    mark.passing = passing;
    mark.state = "standing";
    return group;
  }

  /**
   * Takes down what was left behind and says whether anything is still to be
   * put up around a place.
   */
  tend(x: number, z: number): boolean {
    let wanted = !this.complete || this.stuck.length > 0;
    for (const mark of this.marks) {
      const { group, place, state, passing } = mark;
      const d = Math.hypot(place.at[0] - x, place.at[2] - z);
      if (state === "standing" && passing && d > place.within * 1.8) {
        group.traverse((o) => {
          if (o instanceof THREE.Mesh) o.geometry.dispose();
        });
        group.clear();
        mark.state = "waiting";
      } else if (state !== "standing" && d < place.within) wanted = true;
    }
    return wanted;
  }

  private closeUp = (mesh: THREE.Mesh, id: number, plan: CloseUp) =>
    watch(mesh, plan, async (scale) => {
      if (!this.worker) return null;
      const job = ++this.job;
      const image = await new Promise<ImageBitmap | null>((done) => {
        this.jobs.set(job, done);
        this.order({ type: "draw", id, scale, job });
      });
      return image && (await fromBitmap(image, false).catch(() => null));
    });

  dispose() {
    this.closed = true;
    this.worker?.terminate();
    this.worker = null;
    this.arrived = [];
    this.shelf.dispose();
  }
}

function shade(group: THREE.Group) {
  group.traverse((o) => {
    if (o instanceof THREE.Mesh && !o.userData.ghost) {
      const detail = o.parent instanceof THREE.LOD;
      casts(o, !detail && extent(o).radius > 9 ? "large" : "small");
      o.receiveShadow = true;
    }
  });
}

export function setLandmarkNight(groups: THREE.Group[], night: number) {
  for (const group of groups)
    group.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        const m = o.material as THREE.MeshStandardMaterial;
        m.emissiveIntensity = night * 0.5;
      }
    });
}
