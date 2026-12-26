// Balconies, thin fins and strips of the described towers around the camera. A
// worker builds them for one tower at a time; all those of a tile are drawn in one
// go. They come and go in a short fade, while the walls paint or drop the same
// things, see paint.ts.
import * as THREE from "three";
import { buildingMaterial, railMaterial, towerRange } from "../facade";
import type { Column } from "../landmarks/parcel";
import { type Piece, Quarter } from "../landmarks/quarter";
import { maskOf, shownTo } from "../layers";
import { ballAround, type MeshData } from "../mesh";

/** Metres up to which they are built, more or less with the quality. */
const REACH = 330;
/** Bytes sent to the graphics card in one frame. */
const HELPING = 1e6;

/** What the worker answers. */
export interface TowerParts {
  solid: MeshData | null;
  glass: MeshData | null;
}

interface Stand {
  x: number;
  z: number;
  radius: number;
  high: number;
  state: "away" | "asked" | "up";
  pieces: [Quarter, Piece][];
}
interface Place {
  x: number;
  z: number;
  towers: Stand[];
  solid: Quarter | null;
  glass: Quarter | null;
}
interface Wishes {
  gl: WebGL2RenderingContext;
  scene: THREE.Scene;
  /** Compiles what an object needs in the background. */
  prepare: (object: THREE.Object3D) => Promise<void>;
  ask: (tile: string, tower: number) => Promise<TowerParts>;
  onChange: () => void;
}

export class NearTowers {
  private wishes: Wishes;
  private places = new Map<string, Place>();
  private paints = { solid: buildingMaterial(), glass: railMaterial() };
  private ready: Promise<unknown> | null = null;
  private asked = 0;
  /** Pieces that show as soon as all of them were sent. */
  private rising: Stand[] = [];
  private leaving: { quarter: Quarter; piece: Piece; left: number }[] = [];
  private eye = new THREE.Vector3();

  constructor(wishes: Wishes) {
    this.wishes = wishes;
  }

  /** The towers of a tile: x, z, radius and height of each. */
  add(key: string, x: number, z: number, list: Float32Array) {
    if (!list.length) return;
    const towers = Array.from({ length: list.length / 4 }, (_, k): Stand => {
      const [tx, tz, radius, high] = list.subarray(k * 4, k * 4 + 4);
      return { x: tx, z: tz, radius, high, state: "away", pieces: [] };
    });
    this.places.set(key, { x, z, towers, solid: null, glass: null });
  }

  remove(key: string) {
    const place = this.places.get(key);
    if (!place) return;
    this.places.delete(key);
    this.rising = this.rising.filter((s) => !place.towers.includes(s));
    this.leaving = this.leaving.filter(
      ({ quarter }) => quarter !== place.solid && quarter !== place.glass,
    );
    place.solid?.dispose();
    place.glass?.dispose();
  }

  /** Asks for what has come near, and lets go of what is far. */
  plan(eye: THREE.Vector3) {
    this.eye.copy(eye);
    const reach = shownTo(REACH);
    towerRange.value = reach;
    const wanted: { away: number; run: () => void }[] = [];
    for (const [key, place] of this.places) {
      place.towers.forEach((stand, k) => {
        const flat = Math.hypot(
          place.x + stand.x - eye.x,
          place.z + stand.z - eye.z,
        );
        const away = Math.hypot(
          Math.max(flat - stand.radius, 0),
          Math.max(eye.y - stand.high, 0),
        );
        if (stand.state === "up" && away > reach * 1.15) this.drop(stand);
        if (stand.state === "away" && away < reach)
          wanted.push({ away, run: () => this.fetch(key, place, stand, k) });
      });
      for (const quarter of [place.solid, place.glass]) {
        quarter?.look(eye, 0);
        quarter?.tidy();
      }
    }
    wanted.sort((a, b) => a.away - b.away);
    for (const { run } of wanted.slice(0, Math.max(2 - this.asked, 0))) run();
  }

  private fetch(key: string, place: Place, stand: Stand, k: number) {
    stand.state = "asked";
    this.asked++;
    // The first one waits for its shaders, so that no picture has to.
    this.ready ??= this.warm();
    Promise.all([this.wishes.ask(key, k), this.ready]).then(
      ([parts]) => {
        this.asked--;
        if (this.places.get(key) !== place) return;
        for (const kind of ["solid", "glass"] as const) {
          const data = parts[kind];
          if (data) stand.pieces.push(this.lay(place, kind, data));
        }
        this.rising.push(stand);
      },
      () => {
        this.asked--;
        stand.state = "away";
      },
    );
  }

  private warm() {
    const { solid, glass } = this.paints;
    return Promise.all(
      [solid, glass].map((paint) => {
        const trial = new Quarter(this.wishes.gl, paint);
        for (const name of ["position", "normal"])
          trial.geometry.setAttribute(
            name,
            new THREE.BufferAttribute(new Float32Array(9), 3),
          );
        return this.wishes.prepare(trial).catch(() => {});
      }),
    );
  }

  private lay(
    place: Place,
    kind: "solid" | "glass",
    data: MeshData,
  ): [Quarter, Piece] {
    let quarter = place[kind];
    if (!quarter) {
      quarter = new Quarter(this.wishes.gl, this.paints[kind]);
      quarter.position.set(place.x, 0, place.z);
      quarter.updateMatrix();
      quarter.updateMatrixWorld(true);
      if (kind === "glass") quarter.castShadow = false;
      this.wishes.scene.add(quarter);
      place[kind] = quarter;
    }
    const column = (array: MeshData["extra"][string][0], size: number) => ({
      array: array as Column["array"],
      size,
      normalized: !(array instanceof Float32Array),
      each: false,
    });
    const [x, y, z, radius] = data.ball ?? ballAround(data.position);
    const piece = quarter.lay(
      {
        paint: kind,
        reach: 0,
        columns: {
          position: column(data.position, 3),
          ...Object.fromEntries(
            Object.entries(data.extra).map(([name, [array, size]]) => [
              name,
              column(array, size),
            ]),
          ),
        },
        index: data.index,
        sphere: new THREE.Sphere(new THREE.Vector3(x, y, z), radius),
        at: new THREE.Matrix4(),
      },
      maskOf("small"),
    );
    quarter.queue(piece, HELPING);
    return [quarter, piece];
  }

  private drop(stand: Stand) {
    stand.state = "away";
    for (const [quarter, piece] of stand.pieces.splice(0)) {
      quarter.show(piece, false, true);
      this.leaving.push({ quarter, piece, left: 0.6 });
    }
    this.wishes.onChange();
  }

  /** Sends, shows and fades a little in every frame. */
  work(dt: number) {
    let sent = 0;
    for (const { solid, glass } of this.places.values())
      for (const quarter of [solid, glass]) {
        if (quarter?.busy) sent = quarter.send(HELPING, sent);
        quarter?.tick(dt);
      }
    this.rising = this.rising.filter((stand) => {
      if (stand.pieces.some(([, piece]) => piece.due.length)) return true;
      stand.state = "up";
      for (const [quarter, piece] of stand.pieces) {
        quarter.look(this.eye, 0);
        quarter.show(piece, true, true);
      }
      this.wishes.onChange();
      return false;
    });
    for (const one of this.leaving) one.left -= dt;
    while (this.leaving[0]?.left <= 0) {
      const { quarter, piece } =
        this.leaving.shift() as (typeof this.leaving)[0];
      quarter.lift(piece);
    }
  }

  dispose() {
    for (const key of [...this.places.keys()]) this.remove(key);
    for (const paint of Object.values(this.paints)) paint.dispose();
  }
}
