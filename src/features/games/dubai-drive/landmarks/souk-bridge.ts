import * as THREE from "three";
import type { Point } from "./kit";
import { type Finish, LAMP, METAL, STONE } from "./skin";
import { circle, rect, Solid } from "./solid";

/** Yellow plaster, washed by floodlights after dark. */
const PLASTER: Finish = { kind: LAMP, a: "#c4ab7c", b: "#4d350f" };
const CARVED: Finish = { kind: STONE, a: "#90847b", w: 0.3, h: 0.3 };
const LATTICE: Finish = { kind: METAL, a: "#4b4037", w: 0.26, h: 0.26 };
const SANDSTONE: Finish = { kind: STONE, a: "#c2a37a" };
const SLABS: Finish = { kind: STONE, a: "#8a7d73", w: 0.9, h: 0.6 };
const ROUGH: Finish = { kind: STONE, a: "#8b8b87" };
const TIMBER: Finish = { kind: STONE, a: "#7c4a30" };

/** Top of the paving: high enough to hide the two mapped paths it carries. */
const DECK = 8.1;
const FLAT = 29;
/** The last metres run down to the paths at both ends. */
const top = (x: number) => DECK - Math.max(Math.abs(x) - FLAT, 0) * 0.114;
// Outline as mapped, x along the bridge towards the mall, z to the south-east.
const PLAN: Point[] = [
  [-35.2, -9],
  [-18, -9],
  [-18, -13.6],
  [17, -13.6],
  [17, -8.5],
  [36, -8.5],
  [36, 8.2],
  [11, 8.2],
  [11, 11.6],
  [3.5, 11.6],
  [3.5, 8.2],
  [-6, 8.2],
  [-6, 11.6],
  [-13.5, 11.6],
  [-13.5, 8.2],
  [-32.4, 8.4],
];
/** Middle of the two gates, along the bridge. */
const GATES = [-21, 20.4];

type Place = (u: number, v: number) => THREE.Vector3;

/** Right half of a pointed arch from its spring (t = 0) to the tip (t = 1). */
function side(half: number, rise: number, t: number): Point {
  // Two arcs, each struck from beyond the opposite foot.
  const c = (rise ** 2 - half ** 2) / (2 * half);
  const a = Math.acos(c / (half + c)) * t;
  return [Math.cos(a) * (half + c) - c, Math.sin(a) * (half + c)];
}

/** Outline of a pointed opening, closed at its foot. */
function pointed(half: number, spring: number, tip: number, foot: number) {
  const n = 7;
  const right = Array.from({ length: n + 1 }, (_, k): Point => {
    const [u, v] = side(half, tip - spring, k / n);
    return [u, spring + v];
  });
  const left = right.map(([u, v]): Point => [-u, v]);
  return [
    [-half, foot] as Point,
    ...left,
    ...right.slice(0, -1).reverse(),
    [half, foot] as Point,
  ];
}

/** Carved panel with a latticed pointed niche, on one face of a tower. */
function niche(solid: Solid, at: (d: number) => Place, wide: number) {
  const [y0, y1] = [4.9, 9.9];
  const half = wide / 2;
  const outer = pointed(half * 0.72, 6.5, 9.4, y0);
  const inner = pointed(half * 0.54, 6.4, 8.8, y0);
  const turned = (d: number): Place => at(d);
  const diamond = (list: Point[], d: number) =>
    solid.polygon(
      list.map(([u, v]) => at(d)(u, v)),
      list.map(([u, v]) => [(u + v) * Math.SQRT1_2, (v - u) * Math.SQRT1_2]),
    );
  solid.finish(CARVED);
  // Laid stone by stone round the opening, so the diamond joints run through.
  const box: Point[] = [
    [-half, y0],
    [half, y0],
    [half, y1],
    [-half, y1],
  ];
  const n = outer.length;
  for (let k = 0; k + 1 < n; k++) {
    const [a, b] = [outer[k], outer[k + 1]];
    if (a[0] === b[0] && k === 0)
      diamond([[-half, a[1]], a, b, [-half, b[1]]], 0.08);
    else if (k === n - 2) diamond([b, [half, b[1]], [half, a[1]], a], 0.08);
    else if (b[0] <= 0) {
      if (Math.abs(a[1] - b[1]) + Math.abs(a[0] - b[0]) > 1e-4)
        diamond([[-half, a[1]], a, b, [-half, b[1]]], 0.08);
    } else diamond([b, [half, b[1]], [half, a[1]], a], 0.08);
  }
  const peak = Math.max(...outer.map((p) => p[1]));
  diamond([[-half, peak], [half, peak], box[2], box[3]], 0.08);
  solid.finish({ kind: STONE, a: "#6f655e" });
  for (const [u, v, w, h] of [
    [0, y1, wide + 0.2, 0.12],
    [0, y0 - 0.12, wide + 0.2, 0.12],
  ])
    solid.figure(
      [
        [u - w / 2, v],
        [u + w / 2, v],
        [u + w / 2, v + h],
        [u - w / 2, v + h],
      ],
      [],
      turned(0.14),
    );
  solid
    .finish(PLASTER)
    .figure([...outer, ...[...inner].reverse()], [], at(0.16));
  solid.finish(LATTICE);
  diamond(inner, 0.1);
}

function tower(solid: Solid, x: number, z: number) {
  const [w, d, open] = [4.6, 5.6, 4.3];
  const y = DECK;
  // Four corner piers carry the upper storey; the way through is open.
  solid.finish(PLASTER);
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const [u, v] = [x + i * (w / 2 - 0.5), z + j * (d / 2 - 0.55)];
      solid.wall(rect(1, 1.1, u, v), y - 0.4, y + open, 2);
      // Small corbels under the lintel.
      solid.box(1.5, 0.35, 0.8, u - i * 0.25, y + open - 0.35, v);
      solid.box(0.8, 0.35, 1.7, u, y + open - 0.35, v - j * 0.3);
    }
  const body = rect(w, d, x, z);
  solid.wall(body, y + open, y + 10.7, 2);
  solid.finish({ kind: STONE, a: "#4b4138" }).cap(body, y + open, true);
  solid.finish(PLASTER);
  const lip = rect(w + 0.9, d + 0.9, x, z);
  solid.wall(body, y + 10.4, y + 10.8, 2, lip);
  solid.wall(lip, y + 10.8, y + 11.1, 2).cap(lip, y + 11.1);
  for (const s of [-1, 1]) {
    const face =
      (d_: number): Place =>
      (u, v) =>
        new THREE.Vector3(x + s * (w / 2 + d_), y + v, z - s * u);
    niche(solid, face, 3.9);
    const flank =
      (d_: number): Place =>
      (u, v) =>
        new THREE.Vector3(x + s * u, y + v, z + s * (d / 2 + d_));
    niche(solid, flank, 3);
    // Ribbed half-round wall lights.
    for (const j of [-1, 1]) {
      solid.finish({ kind: LAMP, a: "#77716b", b: "#a8762e" });
      const [u, v] = [x + s * (w / 2 + 0.02), z + j * (d / 2 - 0.55)];
      solid.prism(circle(0.21, 8, u, v), y + 2.9, y + 4.2);
    }
  }
}

/** Pointed vault of crossing timbers between the gates, pergolas beside it. */
function vault(solid: Solid, from: number, to: number) {
  const half = 2.35;
  const long = to - from;
  const y = DECK;
  const at = (x: number, v: number) => {
    const [z, h] = side(half, 4.6, 1 - Math.abs(v));
    return new THREE.Vector3(x, y + 2 + h, Math.sign(v) * z);
  };
  solid.finish(TIMBER);
  const steps = 10;
  const bays = 12;
  const bay = long / bays;
  const line = (f: (v: number) => number, r: number) => {
    let run: THREE.Vector3[] = [];
    for (let k = 0; k <= steps; k++) {
      const v = (k / steps) * 2 - 1;
      const x = f(v);
      if (x >= from - 0.01 && x <= to + 0.01) run.push(at(x, v));
      else {
        if (run.length > 1) solid.tube(run, r, 4);
        run = [];
      }
    }
    if (run.length > 1) solid.tube(run, r, 4);
  };
  for (let i = 0; i <= bays; i++) line(() => from + i * bay, 0.12);
  for (let i = -2; i <= bays + 2; i++) {
    line((v) => from + (i + v * 1.5) * bay, 0.075);
    line((v) => from + (i - v * 1.5) * bay, 0.075);
  }
  for (const v of [-1, -0.7, -0.35, 0.001, 0.35, 0.7, 1])
    solid.beam(at(from, v), at(to, v), 0.08, 4);
  for (const s of [-1, 1]) {
    const [a, b] = [half * s, 7.6 * s];
    for (const z of [a, b]) {
      solid.box(long, 0.3, 0.18, (from + to) / 2, y + 3.1, z);
      for (let i = 0; i <= 6; i++)
        solid.box(0.26, 3.1, 0.26, from + (i / 6) * long, y, z);
    }
    const n = Math.floor(long / 0.75);
    for (let i = 0; i <= n; i++)
      solid.box(
        0.1,
        0.22,
        Math.abs(b - a) + 1,
        from + (i / n) * long,
        y + 3.4,
        (a + b) / 2,
      );
  }
  // Lanterns down the middle.
  solid.finish({ kind: LAMP, a: "#d9b873", b: "#ffb650" });
  for (let i = 1; i < bays; i += 2)
    solid.box(0.3, 0.5, 0.3, from + i * bay, y + 5.2, 0);
}

/** Sandstone balustrade: posts with balls, lattice panels between. */
function balustrade(solid: Solid, a: Point, b: Point) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [tx, tz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const turn = Math.atan2(tz, tx);
  const n = Math.max(Math.round(l / 3.6), 1);
  const p = (s: number, h: number) => {
    const x = a[0] + tx * s;
    return new THREE.Vector3(x, top(x) + h, a[1] + tz * s);
  };
  const ball = (x: number, y: number, z: number) => {
    const rings = [0.1, 0.2, 0.2, 0.08].map((r) => circle(r, 8, x, z));
    for (const [k, at] of [0, 0.15, 0.22].entries())
      solid.wall(rings[k], y + at, y + [0.15, 0.22, 0.36][k], 0, rings[k + 1]);
    solid.cap(rings[3], y + 0.36);
  };
  solid.finish(SANDSTONE);
  for (let i = 0; i <= n; i++) {
    const s = (l * i) / n;
    const { x, y, z } = p(s, 0);
    solid.box(0.42, 1.25, 0.42, x, y - 0.1, z, turn);
    solid.box(0.56, 0.12, 0.56, x, y + 1.15, z, turn);
    ball(x, y + 1.27, z);
    if (i === n) break;
    const [s0, s1] = [s + 0.2, s + l / n - 0.2];
    solid.beam(p(s0, 0.1), p(s1, 0.1), 0.15, 4);
    solid.beam(p(s0, 1), p(s1, 1), 0.15, 4);
    const m = 5;
    for (let k = 0; k < m; k++) {
      const [u, v] = [k, k + 1].map((q) => s0 + ((s1 - s0) * q) / m);
      solid.beam(p(u, 0.2), p(v, 0.92), 0.05, 4);
      solid.beam(p(v, 0.2), p(u, 0.92), 0.05, 4);
    }
  }
}

/** Rough grey field in the paving inside a line of blue and white mosaic. */
function field(solid: Solid, x0: number, x1: number, half: number) {
  const y = DECK + 0.012;
  const quad = (a: number, b: number, c: number, d: number, h = y) =>
    solid.cap(
      [
        [a, c],
        [a, d],
        [b, d],
        [b, c],
      ],
      h,
    );
  solid.finish(ROUGH);
  quad(x0, x1, -half, half);
  const s = 0.22;
  const tint = ["#3f78b4", "#dfe6ea"];
  const run = (n: number, put: (k: number) => void) => {
    for (let k = 0; k < n; k++) {
      solid.finish({ kind: STONE, a: tint[k & 1] });
      put(k);
    }
  };
  const [nx, nz] = [Math.floor((x1 - x0) / s), Math.floor((half * 2) / s)];
  for (const z of [-half, half - s])
    run(nx, (k) => quad(x0 + k * s, x0 + k * s + s, z, z + s, y + 0.006));
  for (const x of [x0, x1 - s])
    run(nz, (k) => quad(x, x + s, -half + k * s, -half + k * s + s, y + 0.006));
}

/**
 * Footbridge from Souk Al Bahar to the mall: one broad stone deck over the two
 * mapped paths, a gate of two towers at either end and a timber vault between.
 * Sizes by eye from the deck; the second gate and the length are estimates.
 */
export function soukBridge(skin: THREE.Material) {
  const solid = new Solid();
  solid.finish(SLABS);
  const inner = PLAN.map(
    ([x, z]): Point => [Math.min(Math.max(x, -FLAT), FLAT), z],
  );
  solid.cap(inner, DECK);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-9, 8.4] : [-8.5, 8.2];
    const [p, q] = s < 0 ? [-35.2, -32.4] : [36, 36];
    solid.cap(
      [
        [FLAT * s, a],
        [p, a],
        [q, b],
        [FLAT * s, b],
      ],
      top,
    );
  }
  solid.finish({ kind: STONE, a: "#b89d78", w: 1.6, h: 0.7 });
  solid.wall(PLAN, DECK - 1.5, top, 2);
  solid.finish({ kind: STONE, a: "#6f6559" }).cap(PLAN, DECK - 1.5, true);
  solid.finish(SANDSTONE);
  PLAN.forEach((a, i) => {
    const b = PLAN[(i + 1) % PLAN.length];
    // The two ends stay open.
    if (Math.abs(a[0]) > 32 && Math.abs(b[0]) > 32) return;
    const cut = ([x, z]: Point): Point => [
      x - Math.sign(x) * (Math.abs(x) > 30 ? 0.4 : 0),
      z - Math.sign(z) * 0.25,
    ];
    balustrade(solid, cut(a), cut(b));
  });
  // Beside the way out, where the Souk path runs lower.
  balustrade(solid, [-33.6, 4.2], [-32.2, 8.1]);
  for (const x of GATES) for (const s of [-1, 1]) tower(solid, x, s * 5.1);
  vault(solid, GATES[0] + 2.5, GATES[1] - 2.5);
  field(solid, -28.7, -23.8, 2.1);
  field(solid, 23.3, 28.7, 2.1);
  field(solid, -17.6, -6.4, 1.6);
  field(solid, -5.4, 5.4, 1.6);
  field(solid, 6.4, 17, 1.6);
  const group = new THREE.Group();
  group.add(solid.build(skin));
  group.rotation.y = 0.874;
  return group;
}
