// Plain bodies that stand where a hand-made model is not built yet, or too far
// away to tell the difference: a few prisms with the height, the outline and the
// main surfaces of the model. `scripts/dubai-map/bodies.mjs` measures them on the
// finished models and writes public/dubai/bodies.json.
import * as THREE from "three";
import type { Picks } from "./finishes";
import type { Point } from "./kit";
import type { Place } from "./yard";

export interface Prism {
  /** Metres above the origin of the model. */
  foot: number;
  top: number;
  /** Corners against the clock as seen on a map with north above. */
  ring: Point[];
  /** Numbers of the surfaces in the file. */
  wall: number;
  roof: number;
}
/** All prisms of a body as one shape for a quarter. */
export interface BodyShape {
  position: Float32Array<ArrayBuffer>;
  normal: Int8Array<ArrayBuffer>;
  at: Float32Array<ArrayBuffer>;
  index: Uint16Array<ArrayBuffer>;
  picks: Picks;
}
/** What is known of a model without building it. */
export interface Body {
  /** Its number in the file. */
  nth: number;
  /** Radius of a ball around it, and the height of its middle. */
  radius: number;
  middle: number;
  /** Metres from its origin at which its last close-up parts show. */
  near: number;
  /** Bytes of the two steps in which it is built; 0 if there is nothing. */
  early: number;
  late: number;
  /** Numbers of its prisms, see `Bodies.prisms`; none if nothing stands in. */
  rows: number[][];
}

/** The file: numbers only, lengths in decimetres. */
export interface BodyFile {
  /** Colour, tint and grid of each surface, see coat.ts. */
  finishes: number[][];
  /** Points of roads that lie on models: x, z and the number of the model. */
  roads: number[][];
  /** Name and place, then the numbers of `Body`, then the prisms. */
  models: [
    name: string,
    x: number,
    z: number,
    radius: number,
    middle: number,
    near: number,
    early: number,
    late: number,
    /** Foot, top, wall, roof, then the corners. */
    ...prisms: number[][],
  ][];
}

const keyOf = (name: string, x: number, z: number) =>
  `${name},${Math.round(x)},${Math.round(z)}`;

/** The bodies of a file by the places of their models. */
export class Bodies {
  /** Three words for each surface, as finishes.ts keeps them. */
  private surfaces: Uint32Array<ArrayBuffer>;
  private list = new Map<string, Body>();
  /** In the order of the file, which is that of the yard. */
  private keys: string[] = [];
  private bodies: Body[] = [];
  private roads: { x: number; z: number; body: Body }[];

  constructor({ finishes, models, roads }: BodyFile) {
    this.surfaces = new Uint32Array(new Uint8Array(finishes.flat()).buffer);
    for (const model of models) {
      const [name, x, z, radius, middle, near, early, late, ...rows] = model;
      const key = keyOf(name, x, z);
      const body: Body = {
        nth: this.bodies.length,
        ...{ radius: radius / 10, middle: middle / 10 },
        ...{ near, early, late, rows },
      };
      this.keys.push(key);
      this.bodies.push(body);
      this.list.set(key, body);
    }
    this.roads = roads.map(([x, z, k]) => ({ x, z, body: this.bodies[k] }));
  }

  prisms({ rows }: Body): Prism[] {
    return rows.map(([foot, top, wall, roof, ...ring]) => ({
      foot: foot / 10,
      top: top / 10,
      wall,
      roof,
      ring: Array.from(
        { length: ring.length / 2 },
        (_, k): Point => [ring[k * 2] / 10, ring[k * 2 + 1] / 10],
      ),
    }));
  }

  /** Written straight into arrays, as hundreds of them are made at the start. */
  shape(body: Body): BodyShape {
    const prisms = this.prisms(body);
    const lids = prisms.map(({ ring }) => triangles(ring));
    let [corners, joints] = [0, 0];
    prisms.forEach(({ ring }, k) => {
      corners += ring.length * 5;
      joints += ring.length * 6 + lids[k].length;
    });
    const position = new Float32Array(corners * 3);
    const normal = new Int8Array(corners * 4);
    const at = new Float32Array(corners * 2);
    const pick = new Uint16Array(corners * 2);
    const index = new Uint16Array(joints);
    const surfaces = new Uint32Array(prisms.length * 6);
    let [v, i] = [0, 0];
    const corner = (p: number[], n: number[], u: number[], surface: number) => {
      position.set(p, v * 3);
      normal.set(n, v * 4);
      at.set(u, v * 2);
      pick[v++ * 2] = surface;
    };
    prisms.forEach(({ foot, top, ring, wall, roof }, k) => {
      surfaces.set(this.surfaces.subarray(wall * 3, wall * 3 + 3), k * 6);
      surfaces.set(this.surfaces.subarray(roof * 3, roof * 3 + 3), k * 6 + 3);
      let along = 0;
      ring.forEach(([ax, az], c) => {
        const [bx, bz] = ring[(c + 1) % ring.length];
        const l = Math.hypot(bx - ax, bz - az) || 1;
        const n = [((az - bz) / l) * 127, 0, ((bx - ax) / l) * 127];
        const next = along + l;
        index.set([v, v + 1, v + 3, v, v + 3, v + 2], i);
        i += 6;
        corner([ax, foot, az], n, [along, foot], k * 2);
        corner([bx, foot, bz], n, [next, foot], k * 2);
        corner([ax, top, az], n, [along, top], k * 2);
        corner([bx, top, bz], n, [next, top], k * 2);
        along = next;
      });
      for (const c of lids[k]) index[i++] = v + c;
      for (const [x, z] of ring)
        corner([x, top, z], [0, 127], [x, z], k * 2 + 1);
    });
    return { position, normal, at, index, picks: { pick, surfaces } };
  }

  /** The model that carries the road at a point, if one does. */
  under(x: number, z: number) {
    const near = (p: { x: number; z: number }) =>
      Math.abs(p.x - x) < 2 && Math.abs(p.z - z) < 2;
    return this.roads.find(near)?.body;
  }

  /** The body of the model with a number, wherever it stands in the file. */
  of(id: number, { name, at: [x, , z] }: Pick<Place, "name" | "at">) {
    const key = keyOf(name, x, z);
    return this.keys[id] === key ? this.bodies[id] : this.list.get(key);
  }
}

/** Joins the corners of a flat lid that is seen from above. */
function triangles(ring: Point[]): number[] {
  const bend = ([ax, az]: Point, [bx, bz]: Point, [cx, cz]: Point) =>
    (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
  const n = ring.length;
  const round = ring.every(
    (p, k) => bend(p, ring[(k + 1) % n], ring[(k + 2) % n]) <= 0,
  );
  const list = round
    ? ring.slice(2).map((_, k) => [0, k + 1, k + 2])
    : THREE.ShapeUtils.triangulateShape(
        ring.map(([x, z]) => new THREE.Vector2(x, z)),
        [],
      );
  return list.flatMap(([a, b, c]) =>
    bend(ring[a], ring[b], ring[c]) > 0 ? [a, c, b] : [a, b, c],
  );
}
