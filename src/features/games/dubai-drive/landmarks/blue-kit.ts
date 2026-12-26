// Building blocks for the wharf of Bluewaters Island. Places are metres of the
// Marina plan (x east, z south), heights count from the ground of the island.
import * as THREE from "three";
import { lattice, mesh, shop, washed } from "./blue-skin";
import {
  type Finish,
  facade,
  grow,
  lamp,
  Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { along, around, heading, outward, PLAN } from "./jbr-kit";
import { type Word, words } from "./jbr-words";
import { adopt, type Point } from "./kit";
import { dress } from "./marina-walk-skin";

/** Middle of the wharf in metres of the plan. */
export const WHARF: Point = [-1530, 20];
export const WHARF_AT: Point = [WHARF[0] + PLAN[0], WHARF[1] + PLAN[1]];
/** Level of the shopping lane and the terraces above the sea walk. */
export const LANE = 1.5;
/** Level at which the footbridge arrives. */
export const UPPER = 5.7;
/** How far the sea walk lies above the ground of the map: it looks down on the
 * rocks along the shore. All heights of the wharf count from the walk. */
export const LIFT = 1.5;

export const CREAM = "#d9cfbc";
export const WHITE = "#e8e5de";
export const TRAVERTINE = "#ada495";
export const CORTEN = "#744229";
export const GOLDEN = "#ffcf8a";
export const black = paint("#1d1e20", 0.12);
export const soot = paint("#2b2c2e", 0.16);
export const roof = paint("#a9a7a2", 0.05);
export const timber = paint("#6b3a22", 0.3);
export const bronze = metal("#9c9079", 0.9);
export const line = lamp("#ffd894", 1);

/** Upper wall in large panels, washed by lamps under its top edge. */
export const lit = (hex: string, top: number, glow = 0.9, fall = 3.4) =>
  washed(hex, GOLDEN, glow, { at: top, fall });
export const corten = (top: number, glow = 0.85) =>
  washed(CORTEN, "#ffb060", glow, { at: top, fall: 3.6, w: 1.5, h: 2.6 });

export interface Front {
  /** Height of the glass, its bars and what is behind it. */
  h?: number;
  bay?: number;
  seed?: number;
  frame?: string;
  light?: string;
  glow?: number;
  /** Part of the wall in metres from its left end. */
  from?: number;
  to?: number;
  y?: number;
  /** How far it stands before the wall. */
  out?: number;
  fascia?: Finish | null;
}

/** Ground of the island in metres above the sea, for everything on the wharf. */
export const ISLAND = 1.6;
/**
 * Parts that touch each other stand on one level, whatever the ground of the
 * map does below the middle of each.
 */
export function level(name: string, build: () => THREE.Group) {
  const group = new THREE.Group();
  group.name = name;
  group.userData.placed = true;
  group.userData.raise = () => {
    group.position.y = ISLAND;
    adopt(group, build());
  };
  return group;
}

/** Collects one place: solid parts, sheets one can look through, and names. */
export class Site {
  readonly m: Model;
  /** Steel mesh throws no shadow, so it is drawn on its own. */
  readonly veil: Model;
  readonly far: Model;
  readonly names: Word[] = [];
  private origin: Point;
  private lift: number;
  constructor(origin: Point, reach: number, lift = 0) {
    this.origin = origin;
    this.lift = lift;
    this.m = new Model(reach);
    this.veil = new Model(reach);
    this.far = new Model(reach);
  }

  /** From the plan to metres of the model. */
  p([x, z]: Point): Point {
    return [x - this.origin[0], z - this.origin[1]];
  }
  ring(list: Point[]) {
    return around(list, this.origin);
  }

  /** Straight walls with a dark edge along the roof. */
  block(
    list: Point[],
    y0: number,
    y1: number,
    wall: Finish,
    { edge = black, lid = roof, out = 0.14, rim = 0.35 } = {},
  ) {
    const ring = this.ring(list);
    // What stands on the walk reaches down to the ground of the map.
    this.m.solid(ring, y0 > 0 ? y0 : y0 - this.lift - 0.2, y1, wall, lid);
    if (rim)
      this.m.tower(
        [
          { y: y1 - rim * 0.4, p: grow(ring, out) },
          { y: y1 + rim, p: grow(ring, out) },
          { y: y1 + rim, p: grow(ring, -0.25) },
          { y: y1, p: grow(ring, -0.25) },
        ],
        edge,
        null,
      );
    return this;
  }

  /** Works on the wall from a to b, left to right as seen from outside. */
  on(a: Point, b: Point, build: (l: number) => void) {
    along(this.m, this.p(a), this.p(b), build);
    return this;
  }

  /** A glass front with dark frames; one looks into the shop. */
  front(a: Point, b: Point, o: Front = {}) {
    const { h = 4.2, bay = 1.9, seed = 1, y = LANE, out = 0.06 } = o;
    const { frame = "#17181a", light = "#fff0d2", glow = 0.8 } = o;
    const { m } = this;
    return this.on(a, b, (l) => {
      const x0 = o.from ?? 0.4;
      const x1 = o.to ?? l - 0.4;
      const w = x1 - x0;
      const n = Math.max(Math.round(w / bay), 1);
      m.sheet(
        1,
        1,
        (u, v): Vec => [x0 + w * u, y + h * v, out],
        shop(frame, light, Math.round((w / n) * 20) / 20, h, seed, glow),
        [Math.round((w / n) * 20) * 0.05 * n, h],
      );
      if (o.fascia === null) return;
      m.box(
        [(x0 + x1) / 2, y + h, out + 0.02],
        [w + 0.5, 0.5, 0.36],
        o.fascia ?? black,
      );
      for (const x of [x0 - 0.15, x1 + 0.15])
        m.box([x, y, out + 0.02], [0.3, h, 0.3], black);
    });
  }

  /** A strip of any finish on a wall. */
  band(
    a: Point,
    b: Point,
    y0: number,
    y1: number,
    finish: Finish,
    { from = 0, to = 0, out = 0.08, deep = 0 } = {},
  ) {
    const { m } = this;
    return this.on(a, b, (l) => {
      const [x0, x1] = [from, to || l];
      if (deep)
        m.box([(x0 + x1) / 2, y0, out], [x1 - x0, y1 - y0, deep], finish);
      else
        m.sheet(
          1,
          1,
          (u, v): Vec => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, out],
          finish,
        );
    });
  }

  /** A name on a wall, `s` metres from its left end. */
  sign(
    a: Point,
    b: Point,
    s: number,
    y: number,
    text: string,
    { color = "#fff4de", high = 0.7, out = 0.3 } = {},
  ) {
    const [p, q] = [this.p(a), this.p(b)];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const [dx, dz] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    this.names.push({
      text,
      color,
      high,
      at: [
        p[0] + dx * s - dz * out,
        y,
        p[1] + dz * s + dx * out,
        heading(p, q),
      ],
    });
    return this;
  }

  /** Railing of wire mesh between flat posts under a timber rail with lamps. */
  fence(
    list: Vec[],
    {
      rail = timber,
      post = bronze,
      high = 1.12,
      step = 1.85,
      lamps = true,
    } = {},
  ) {
    const { m, veil } = this;
    const path = list.map(([x, y, z]): Vec => {
      const [u, v] = this.p([x, z]);
      return [u, y, v];
    });
    m.run(
      path,
      [
        [0.07, high - 0.05],
        [0.07, high + 0.03],
        [-0.07, high + 0.03],
        [-0.07, high - 0.05],
      ],
      rail,
    );
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]];
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const n = Math.max(Math.round(l / step), 1);
      const turn = Math.atan2(a[2] - b[2], b[0] - a[0]);
      const at = (t: number): Vec => [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
      ];
      m.fine = true;
      for (let k = i > 1 ? 1 : 0; k <= n; k++)
        m.box(at(k / n), [0.05, high, 0.12], post, turn);
      if (lamps)
        m.sheet(
          1,
          1,
          (u, v): Vec => {
            const q = at(u);
            return [q[0], q[1] + high - 0.1 + v * 0.05, q[2]];
          },
          line,
        );
      m.fine = false;
      veil.fine = true;
      veil.sheet(
        1,
        1,
        (u, v): Vec => {
          const q = at(u);
          return [q[0], q[1] + 0.08 + v * (high - 0.18), q[2]];
        },
        mesh("#a39c8a", "#ffc56e"),
        [l / 0.13, (high - 0.18) / 0.085],
      );
      veil.fine = false;
    }
    return this;
  }

  /** `n` steps up along +z of a frame at a place, turned by `turn`. */
  steps(
    [x, z]: Point,
    turn: number,
    wide: number,
    [y0, y1]: Point,
    run: number,
    finish: Finish,
  ) {
    const { m } = this;
    const n = Math.max(Math.round((y1 - y0) / 0.165), 1);
    const [u, v] = this.p([x, z]);
    m.at(u, 0, v, turn, () => {
      for (let i = 0; i < n; i++) {
        const y = y0 + ((y1 - y0) * (i + 1)) / n;
        const d = run - (i * run) / n;
        m.box([0, y0 - 0.4, -d / 2], [wide, y - y0 + 0.4, d], finish);
      }
    });
    return this;
  }

  build(reach = 260) {
    const group = dress(this.m.build());
    if (this.names.length) group.add(words(this.names, 0.7, reach));
    for (const o of [...dress(this.veil.build()).children]) {
      o.traverse((q) => {
        if (q instanceof THREE.Mesh) q.userData.ghost = true;
      });
      group.add(o);
    }
    for (const o of group.children) o.position.y += this.lift;
    return group;
  }
}

/** Offices and restaurants upstairs: tall panes in dark frames. */
export const upstairs = (glass = "#39434a", frame = "#1e2022", pane = 1.8) =>
  facade(frame, glass, {
    pane,
    storey: 3.9,
    band: 0.08,
    pier: 0.06,
    depth: 0.2,
  });

export { lattice, outward };
