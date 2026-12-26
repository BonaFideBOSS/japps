// All hand-made models on the page: stand-ins from the start, then the models as
// raiser.ts asks for them, each in two steps. Whatever is made of the common
// materials goes into the buffers of its quarter; the rest hangs in the group of
// the model.

import * as THREE from "three";
import type { Packing } from "../compress";
import { stamped } from "../format";
import { casts, extent, MIRRORED, maskOf, refade } from "../layers";
import { Openings } from "../openings";
import { fromBitmap } from "../pictures";
import { patch, recipes } from "../shaders";
import { mirrored } from "../still-water";
import { Bodies, type Body, type BodyFile } from "./bodies";
import { Watch } from "./close-up";
import { coat } from "./coat";
import { Dock, HELPING } from "./dock";
import { Finishes } from "./finishes";
import { type ModelLamps, readLamps } from "./lights";
import { walkSkin } from "./marina-walk-skin";
import { JOINED, type Parcel } from "./parcel";
import { type Piece, Quarter } from "./quarter";
import { type Mark, type Part, Raiser } from "./raiser";
import { commonSkins } from "./stock";
import {
  type CloseUpOf,
  type Delivery,
  kindOf,
  type Load,
  Shelf,
} from "./unpack";
import type { Site } from "./yard";

/** Metres of a quarter; corners are counted from its middle to stay exact. */
const WIDE = 4000;
/** Metres above which a part throws its shadow over the whole district. */
const LARGE = 9;

interface Wishes {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  site: Site;
  leaves: number;
  packing: Packing;
  /** Materials and shapes of the page that models are made with. */
  stock: Record<string, THREE.BufferGeometry | THREE.Material> & {
    structure: THREE.Material;
  };
  /** Operated by touch, so with little memory to spare. */
  touch: boolean;
  /** Compiles what an object needs in the background. */
  prepare: (object: THREE.Object3D) => Promise<void>;
  /** Take the lamps of all models. */
  lamps: ModelLamps;
  /** Height of the ground, or null where it is not known yet. */
  ground: (x: number, z: number, lift: number) => number | null;
  /** Something came or went. */
  onChange: () => void;
  onLost: () => void;
}

/** A part of a model that is on the page. */
interface Stand {
  holder: THREE.Group;
  pieces: { piece: Piece; quarter: Quarter; at: THREE.Matrix4 }[];
  delivery: Delivery;
  watches: Watch[];
}
/** A mesh of its own, left out while it is too small to be made out. */
interface Shown {
  mesh: THREE.Mesh;
  centre: THREE.Vector3;
  radius: number;
}

export class Town {
  readonly raiser: Raiser;
  private wishes: Wishes;
  private shelf: Shelf;
  /** The map around the models goes to the card through it as well. */
  readonly dock: Dock;
  private gl: WebGL2RenderingContext;
  private finishes = new Finishes();
  private quarters = new Map<string, Quarter>();
  /** Materials of the quarters, made from those of the models. */
  private joined = new Map<string, THREE.MeshStandardMaterial>();
  private stands = new Map<Part, Stand>();
  /** Bodies of the models, all in one quarter. */
  private bodies = new Map<Mark, Piece>();
  private plain: Quarter | null = null;
  private file: Promise<BodyFile | null>;
  private lampFile: Promise<ArrayBuffer | null>;
  /** Lamps of the models in the order of the file. */
  private lit: Float32Array[] = [];
  private known: Bodies | null = null;
  private owners = new Map<Body, Mark>();
  private bare: Mark[] = [];
  /** What fades out and is let go of after so many seconds. */
  private leaving: { stand: Stand; left: number }[] = [];
  private shown = new Set<Shown>();
  private shaders = new Map<string, Promise<unknown>>();
  /** Small jobs, spread over the frames. */
  private chores: (() => void)[] = [];
  private painted = new Set<THREE.MeshStandardMaterial>();
  /** Harbours and ponds cut into the ground. */
  readonly openings = new Openings();
  private mood = { night: 0, sky: null as THREE.Texture | null, shine: 0.6 };
  private eye = new THREE.Vector3();
  private small = 0.0024;
  private rising = 0;
  private closed = false;
  /** Counts what came or went, for whoever keeps pictures of the city. */
  changes = 0;

  constructor(wishes: Wishes) {
    this.wishes = wishes;
    const { renderer, stock, touch, site, leaves, packing, onLost } = wishes;
    this.gl = renderer.getContext() as WebGL2RenderingContext;
    this.dock = new Dock(renderer);
    const own = { ...stock, ...commonSkins() };
    wishes.scene.add(this.openings.group);
    this.shelf = new Shelf(own, this.finishes, (m) =>
      this.painted.delete(m as THREE.MeshStandardMaterial),
    );
    // On their way already while the first picture is made.
    this.file = fetch(stamped(`${site.base}/bodies.json`))
      .then((answer) => (answer.ok ? answer.json() : null))
      .catch(() => null);
    this.lampFile = fetch(stamped(`${site.base}/lamps.bin`))
      .then((answer) => (answer.ok ? answer.arrayBuffer() : null))
      .catch(() => null);
    const cores = navigator.hardwareConcurrency ?? 4;
    this.raiser = new Raiser({
      site,
      leaves,
      packing,
      stock: own,
      crew: touch || cores < 4 ? 1 : cores < 8 ? 2 : cores < 10 ? 3 : 4,
      onMarks: (marks) => {
        for (const { group } of marks) wishes.scene.add(group);
        this.introduce(marks);
        this.settle();
      },
      onLost,
    });
  }

  /** Starts building; the city can be seen already. */
  start() {
    this.raiser.start();
    void this.sketch();
  }

  // ----- bodies -----

  private async sketch() {
    // The materials of the quarters are ready before the first model is, and
    // so are their shadows.
    const paints = [
      ...JOINED.map((paint) => this.material(paint)),
      new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }),
    ];
    await Promise.all(
      paints.map((paint) => {
        const trial = new Quarter(this.gl, paint);
        // It would get another shader without these two.
        for (const name of ["position", "normal"])
          trial.geometry.setAttribute(
            name,
            new THREE.BufferAttribute(new Float32Array(9), 3),
          );
        return this.wishes.prepare(trial);
      }),
    ).catch(() => {});
    const file = await this.file;
    // Without it models come without anything standing in for them.
    if (!file || this.closed) return;
    this.known = new Bodies(file);
    this.introduce(this.bare.splice(0));
    const lamps = await this.lampFile;
    if (!lamps || this.closed) return;
    this.lit = readLamps(lamps);
    for (const [body, mark] of this.owners) this.light(mark, body);
  }

  /** Puts a body in the place of every new model. */
  private introduce(marks: Mark[]) {
    const { known } = this;
    if (!known) {
      this.bare.push(...marks);
      return;
    }
    const some: Mark[] = [];
    for (const mark of marks) {
      const body = known.of(mark.id, mark.place);
      if (!body) continue;
      this.raiser.tell(mark, body);
      this.owners.set(body, mark);
      this.light(mark, body);
      if (body.rows.length) some.push(mark);
    }
    // What fills most of the picture stands first.
    const worth = ({ group: { position }, body }: Mark) =>
      body.middle / (position.distanceTo(this.eye) + 200);
    some.sort((a, b) => worth(b) - worth(a));
    while (some.length) {
      const few = some.splice(0, 6);
      this.chores.push(() => {
        for (const mark of few) this.embody(mark, known);
      });
    }
  }

  /** The lamps of a model shine whether it stands already or not. */
  private light({ group, place: { placed } }: Mark, { nth, radius }: Body) {
    const list = this.lit[nth];
    if (list)
      this.wishes.lamps.add({
        at: group.position,
        placed: Boolean(placed),
        radius,
        list,
      });
  }

  private embody(mark: Mark, known: Bodies) {
    this.plain ??= this.found("bodies", "coat", 0, 0);
    const { plain } = this;
    const { position, normal, at, index, picks } = known.shape(mark.body);
    const load: Load = {
      paint: "coat",
      reach: 0,
      columns: {
        position: { array: position, size: 3, normalized: false, each: false },
        normal: { array: normal, size: 4, normalized: true, each: false },
        aAt: { array: at, size: 2, normalized: false, each: false },
        aPick: this.finishes.enter(picks),
      },
      index,
      sphere: ballOf(mark.body),
      at: ground(mark, plain),
    };
    const role = mark.body.radius > LARGE ? "large" : "small";
    const piece = plain.lay(load, maskOf(role, MIRRORED));
    plain.queue(piece, HELPING);
    this.bodies.set(mark, piece);
    this.cover(mark, false);
  }

  /** Shows the body of a model as long as the model itself does not stand. */
  private cover(mark: Mark, fade: boolean) {
    const body = this.bodies.get(mark);
    if (!body || !this.plain) return;
    this.plain.look(this.eye, this.small);
    this.plain.show(body, mark.early.state !== "up", fade);
  }

  /** Whether the model that carries the road at a point stands. */
  carries(x: number, z: number) {
    const body = this.known?.under(x, z);
    return !!body && this.owners.get(body)?.early.state === "up";
  }

  // ----- quarters -----

  private material(paint: string) {
    const old = this.joined.get(paint);
    if (old) return old;
    const model = paint === "walk" ? walkSkin() : coat();
    const recipe = recipes.get(model);
    const made = (model as THREE.MeshStandardMaterial).clone();
    if (recipe)
      patch(made, `${recipe.key}-joined`, this.finishes.read(recipe.edits));
    this.joined.set(paint, made);
    this.dress(made);
    return made;
  }

  private found(key: string, paint: string, x: number, z: number) {
    const old = this.quarters.get(key);
    if (old) return old;
    const quarter = new Quarter(this.gl, this.material(paint));
    quarter.position.set(x, 0, z);
    quarter.updateMatrix();
    quarter.updateMatrixWorld(true);
    this.wishes.scene.add(quarter);
    this.quarters.set(key, quarter);
    return quarter;
  }

  private quarterOf({ group: { position } }: Mark, paint: string) {
    // The middle of a quarter lies on Downtown and on the Marina.
    const [i, j] = [position.x, position.z].map((v) => Math.round(v / WIDE));
    return this.found(`${i},${j},${paint}`, paint, i * WIDE, j * WIDE);
  }

  // ----- models -----

  /** Puts a finished part on the page and shows it once all of it is there. */
  private present(part: Part, parcel: Parcel) {
    const { mark, step } = part;
    const { group, place: site } = mark;
    const sharp: Parameters<CloseUpOf>[] = [];
    let delivery: Delivery;
    try {
      delivery = this.shelf.open(parcel, (...one) => sharp.push(one));
    } catch (error) {
      this.raiser.fail(part, String(error));
      return;
    }
    const holder = new THREE.Group();
    const stand: Stand = { holder, pieces: [], delivery, watches: [] };
    this.stands.set(part, stand);
    part.bytes = delivery.bytes;
    group.quaternion.fromArray(parcel.turn);
    if (site.placed) group.position.y = parcel.y;
    if (delivery.things.length) holder.add(...delivery.things);
    // The quality may be another one than where the model was built.
    refade(holder);
    shade(holder);
    if (step === "early") mirrored(holder);
    holder.visible = false;
    group.add(holder);
    group.updateMatrixWorld(true);
    this.openings.add(holder);
    // Ground that is drawn in more detail while somebody is near.
    stand.watches = sharp.map(
      ([mesh, nth, plan]) =>
        new Watch(mesh, plan, async (scale) => {
          const image = await this.raiser.draw(part, nth, scale);
          return image && (await fromBitmap(image, false).catch(() => null));
        }),
    );
    holder.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      this.dress(o.material);
      if (o.parent instanceof THREE.LOD) return;
      const { center, radius } = extent(o);
      const centre = center.clone().applyMatrix4(o.matrixWorld);
      this.shown.add({ mesh: o, centre, radius });
    });
    const touched = new Set<Quarter>();
    for (const load of delivery.loads) {
      const quarter = this.quarterOf(mark, load.paint);
      const large = step === "early" && load.sphere.radius > LARGE;
      const mask =
        step === "early"
          ? maskOf(large ? "large" : "small", MIRRORED)
          : maskOf("small");
      const at = place(group, quarter).multiply(load.at);
      const piece = quarter.lay({ ...load, at }, mask);
      quarter.queue(piece, HELPING);
      stand.pieces.push({ piece, quarter, at: load.at });
      touched.add(quarter);
      const corners = Object.values(load.columns);
      for (const { array } of corners) part.bytes += array.byteLength;
      part.bytes += piece.index.length * 4 + piece.index.byteLength;
    }
    this.rising++;
    const sent = new Promise<void>((done) => {
      const check = () => {
        if (stand.pieces.every(({ piece }) => !piece.due.length)) done();
        else this.later.push(check);
      };
      check();
    });
    const ready = [
      sent,
      this.compile(holder),
      this.dock.add(holder, this.eye, this.small),
    ];
    void Promise.all(ready).finally(() => {
      this.rising--;
      if (this.closed) return;
      part.state = "up";
      holder.visible = true;
      for (const quarter of touched) quarter.look(this.eye, this.small);
      for (const { piece, quarter } of stand.pieces)
        quarter.show(piece, true, true);
      if (step === "early") this.cover(mark, true);
      this.changed();
    });
  }
  /** Asked after every helping that was sent. */
  private later: (() => void)[] = [];

  /** Takes a part down; its body comes back where it still can be seen. */
  private drop(part: Part) {
    const stand = this.stands.get(part);
    if (!stand) return;
    this.stands.delete(part);
    part.state = "away";
    for (const { piece, quarter } of stand.pieces)
      quarter.show(piece, false, true);
    stand.holder.removeFromParent();
    this.openings.remove(stand.holder);
    for (const shown of this.shown)
      if (within(shown.mesh, stand.holder)) this.shown.delete(shown);
    if (part.step === "early") this.cover(part.mark, true);
    this.leaving.push({ stand, left: 0.6 });
    this.changed();
  }

  private free({ pieces, delivery, watches }: Stand) {
    for (const watch of watches) watch.stop();
    for (const { piece, quarter } of pieces) quarter.lift(piece);
    delivery.close();
  }

  private changed() {
    this.changes++;
    this.wishes.onChange();
  }

  /** Compiles what a part needs, unless an earlier one needed the same. */
  private compile(root: THREE.Object3D) {
    const needed = new Set<string>();
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const many = o instanceof THREE.InstancedMesh;
      const key = [kindOf(o.material), many, many && !!o.instanceColor].join();
      needed.add(key);
      if (this.shaders.has(key)) return;
      const job = new Promise((done) => {
        this.chores.push(() => done(this.wishes.prepare(o).catch(() => {})));
      });
      this.shaders.set(key, job);
    });
    return Promise.all([...needed].map((key) => this.shaders.get(key)));
  }

  // ----- every frame -----

  /**
   * Does a little of whatever there is to do. While nothing can be seen yet, `haste`
   * times as much may go to the graphics card.
   */
  work(dt: number, haste = 1) {
    const start = performance.now();
    // Where frames take long anyway, a little more hurts nobody.
    const most = Math.min(Math.max(dt * 160, 3), 14);
    const spare = (share = 1) => performance.now() - start < most * share;
    this.raiser.ask(dt);
    while (this.chores.length && spare(0.6)) this.chores.shift()?.();
    this.send(HELPING * haste);
    for (const check of this.later.splice(0)) check();
    // Small models go to the card with the next picture, so only a few.
    for (let k = 0; k < 8 && spare(); k++) {
      const next = this.raiser.next();
      if (!next) break;
      this.present(next.part, next.parcel);
    }
  }

  /** One helping for each frame: of the quarters and of the dock in turns. */
  private send(most: number) {
    this.dockFirst = !this.dockFirst;
    let sent = this.dockFirst ? this.dock.send(most) : 0;
    for (const quarter of this.quarters.values())
      if (quarter.busy) sent = quarter.send(most, sent);
    if (!this.dockFirst) this.dock.send(most, sent);
  }
  private dockFirst = false;

  /** Moves on what fades; true while there is any. */
  fade(dt: number) {
    let busy = false;
    for (const quarter of this.quarters.values())
      busy = quarter.tick(dt) || busy;
    for (const one of this.leaving) one.left -= dt;
    while (this.leaving[0]?.left <= 0)
      this.free((this.leaving.shift() as (typeof this.leaving)[0]).stand);
    return busy;
  }

  /**
   * Looks at the city anew: what has to come, what may go, and what is too small
   * to be made out. True while something in sight is missing.
   */
  plan(
    eye: THREE.Vector3,
    small: number,
    limit: number,
    view: THREE.Frustum,
    goal: THREE.Vector3 | null = null,
    way: readonly THREE.Vector3[] = [],
  ) {
    this.eye.copy(eye);
    this.small = small;
    const { drop, missing } = this.raiser.plan({
      eye,
      goal,
      way,
      sees: (centre, radius) =>
        view.intersectsSphere(seen.set(centre, radius * 1.2)),
      limit: this.wishes.touch ? Math.min(limit, 52e6) : limit,
      taken: this.bytes,
    });
    for (const part of drop) this.drop(part);
    for (const { watches } of this.stands.values())
      for (const watch of watches) watch.look(eye);
    this.dock.look(eye, small);
    let changed = false;
    for (const [key, quarter] of this.quarters) {
      changed = quarter.look(eye, small) || changed;
      if (quarter.empty && quarter !== this.plain) {
        quarter.dispose();
        this.quarters.delete(key);
      }
    }
    // Buffers move together one quarter at a time.
    for (const quarter of this.quarters.values()) if (quarter.tidy()) break;
    for (const { mesh, centre, radius } of this.shown)
      mesh.visible =
        radius > centre.distanceTo(eye) * small && !this.dock.holds(mesh);
    if (changed) this.wishes.onChange();
    return missing || this.rising > 0;
  }

  /** How many models are missing beside a road, see raiser.ts. */
  lacks(places: readonly THREE.Vector3Like[], reach: number) {
    return this.raiser.lacks(places, reach);
  }

  /** Memory of all models, with what their buffers keep free. */
  get bytes() {
    let sum = 0;
    for (const quarter of this.quarters.values()) sum += quarter.bytes;
    for (const { delivery } of this.stands.values()) sum += delivery.bytes;
    return sum;
  }

  // ----- the city around it -----

  /** Models stand on the ground, as far as it is known. */
  settle() {
    for (const mark of this.raiser.marks) {
      const { group, place: site, early, late } = mark;
      if (site.placed) continue;
      const { x, y, z } = group.position;
      const level = this.wishes.ground(x, z, site.lift);
      if (level === null || Math.abs(level + site.lift - y) < 1e-3) continue;
      group.position.y = level + site.lift;
      this.wishes.lamps.moved();
      group.updateMatrixWorld(true);
      const body = this.bodies.get(mark);
      if (body && this.plain) this.plain.move(body, ground(mark, this.plain));
      for (const part of [early, late])
        for (const { piece, quarter, at } of this.stands.get(part)?.pieces ??
          [])
          quarter.move(piece, place(group, quarter).multiply(at));
    }
  }

  /** Night falls, or the sky changes. */
  setMood(night: number, sky: THREE.Texture | null) {
    this.mood = { night, sky, shine: night === 1 ? 0.3 : 0.6 };
    for (const m of this.painted) this.dress(m);
  }

  private dress(m: THREE.MeshStandardMaterial) {
    if (m === this.wishes.stock.structure || !m.isMeshStandardMaterial) return;
    this.painted.add(m);
    m.emissiveIntensity = this.mood.night * 0.5;
    m.envMap = this.mood.sky;
    m.envMapIntensity = this.mood.shine;
  }

  /** Applies a new quality. */
  adapt() {
    for (const { holder } of this.stands.values()) refade(holder);
  }

  dispose() {
    this.closed = true;
    this.raiser.dispose();
    for (const { stand } of this.leaving) this.free(stand);
    for (const stand of this.stands.values()) this.free(stand);
    this.stands.clear();
    this.leaving = [];
    for (const quarter of this.quarters.values()) quarter.dispose();
    this.quarters.clear();
    for (const m of this.joined.values()) m.dispose();
    this.shelf.dispose();
    this.finishes.dispose();
    this.dock.dispose();
    this.openings.dispose();
    this.chores = [];
    this.later = [];
  }
}

const seen = new THREE.Sphere();
const ballOf = ({ radius, middle }: { radius: number; middle: number }) =>
  new THREE.Sphere(new THREE.Vector3(0, middle, 0), radius);

/** Matrix of a model, counted from the middle of a quarter. */
const place = ({ quaternion, position }: THREE.Group, quarter: Quarter) =>
  new THREE.Matrix4()
    .makeRotationFromQuaternion(quaternion)
    .setPosition(
      position.x - quarter.position.x,
      position.y,
      position.z - quarter.position.z,
    );
/** The same for a body, which is measured with the turn of its model. */
const ground = ({ group: { position }, place: site }: Mark, plain: Quarter) =>
  new THREE.Matrix4().setPosition(
    position.x - plain.position.x,
    site.placed ? 0 : position.y,
    position.z - plain.position.z,
  );

function within(object: THREE.Object3D, root: THREE.Object3D) {
  for (let o: THREE.Object3D | null = object; o; o = o.parent)
    if (o === root) return true;
  return false;
}

function shade(group: THREE.Group) {
  group.traverse((o) => {
    if (o instanceof THREE.Mesh && !o.userData.ghost) {
      const detail = o.parent instanceof THREE.LOD;
      casts(o, !detail && extent(o).radius > LARGE ? "large" : "small");
      o.receiveShadow = true;
    }
  });
}
