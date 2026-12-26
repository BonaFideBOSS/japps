// Elevated stations: a leaf of golden panels over the tracks, dark glass with
// white fins below it, steel hoops at both mouths and a louvred concourse.
// Shapes were read off photographs of the stations along Sheikh Zayed Road.

import * as THREE from "three";
import {
  facade,
  finned,
  lamp,
  louvres,
  Model,
  metal,
  paint,
  panels,
  rect,
  type Vec,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";
import { keptAs, refade } from "../layers";
import { around, type MetroStation, type Strip } from "./data";
import { TRACK } from "./viaduct";

const GOLD = panels("#bd9566", 1.9, 0.95, 0, 0.5);
/** Long narrow windows in the gold. */
const SLOT = facade("#20282c", "#1d2c36", {
  pane: 2.5,
  storey: 0.6,
  band: 0.04,
  pier: 0.01,
  depth: 0,
});
const FINS = finned("#dfe2e2", "#1b242b", 4.2, 1.1);
const HALL = finned("#e3e5e4", "#2b3b45", 3.4, 2.2);
const STEEL = metal("#c6cacb", 0.3);
const WOOD = paint("#7a4f30", 0.5);
const SLATS = louvres("#a7a9a6", 4.6, 0.42);
const GREY = paint("#9b9a94", 0.2);
const FLOOR = paint("#b9b4a8", 0.4);
const LIGHT = lamp("#fff0d2", 1);
const ENTRY = facade("#8e9294", "#3d4d56", {
  pane: 2.4,
  storey: 3.8,
  band: 0.12,
  pier: 0.06,
  depth: 0.2,
});
const HAND = metal("#aab0b3");

/** Smooth curve through [x, y] pairs in rising x. */
function curve(points: Point[]) {
  return (x: number) => {
    const n = points.length - 1;
    if (x <= points[0][0]) return points[0][1];
    if (x >= points[n][0]) return points[n][1];
    let i = 1;
    while (points[i][0] < x) i++;
    const slope = (k: number) => {
      const [a, b] = [points[Math.max(k - 1, 0)], points[Math.min(k + 1, n)]];
      return (b[1] - a[1]) / (b[0] - a[0]);
    };
    const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
    const w = x1 - x0;
    const t = (x - x0) / w;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * y0 +
      (t3 - 2 * t2 + t) * w * slope(i - 1) +
      (3 * t2 - 2 * t3) * y1 +
      (t3 - t2) * w * slope(i)
    );
  };
}

/** How far the shell reaches along the track, by degrees round from its right foot. */
const reach = curve([
  [-40, 34],
  [0, 45],
  [45, 55],
  [90, 59],
  [135, 44],
  [180, 25],
  [220, 14],
]);
/** Where the gold ends on the right, in degrees; the left mirrors it. */
const hem = curve([
  [-59, 78],
  [-45, 71],
  [-30, 64],
  [-15, 57],
  [0, 46],
  [13, 26],
  [25, 0],
  [35, -26],
  [44, -40],
  [59, -40],
]);

export interface Shell {
  length: number;
  width: number;
  /** Metres above the top of the rail. */
  crest: number;
}

const SHELLS: Record<string, Shell> = {
  leaf: { length: 118, width: 29, crest: 11.8 },
  wide: { length: 112, width: 38, crest: 13 },
  long: { length: 142, width: 36, crest: 13 },
  hall: { length: 92, width: 28, crest: 11 },
};

/** Everything above the concourse floor; y = 0 is the top of the rail. */
function shell({ length, width, crest }: Shell) {
  const m = new Model(1500);
  const [sx, sz] = [length / 118, width / 28.4];
  const rad = Math.PI / 180;
  const axis = 0.5;
  const point = (x: number, deg: number, grow = 0): Vec => {
    const far = Math.min(Math.abs(x) / 59, 1);
    const w = (14.2 * (1 - 0.22 * far ** 2.4) + grow) * sz;
    const h = (crest - axis) * (1 - 0.44 * far ** 2.2) + grow;
    const s = Math.sin(deg * rad);
    return [
      x * sx,
      axis + (s > 0 ? h : 6.5 + grow) * s,
      w * Math.cos(deg * rad),
    ];
  };
  /** Part of the shell between two hems, fitted to the slanting mouths. */
  const cover = (
    cols: number,
    rows: number,
    from: (x: number) => number,
    to: (x: number) => number,
    finish: Parameters<Model["sheet"]>[3],
    size: [number, number],
    grow = 0,
    inset = 0,
  ) =>
    m.sheet(
      cols,
      rows,
      (u, v) => {
        let x = (u - 0.5) * 118;
        let deg = 90;
        for (let i = 0; i < 7; i++) {
          deg = from(x) + (to(x) - from(x)) * v;
          const [a, b] = [inset - reach(180 - deg), reach(deg) - inset];
          x = a + (b - a) * u;
        }
        return point(x, deg, grow);
      },
      finish,
      size,
    );
  const left = (x: number) => 180 - hem(-x);
  cover(40, 18, hem, left, GOLD, [length, 40], 0.28);
  // Single slots, spread over the gold in loose diagonal rows.
  for (let row = 0; row < 15; row++)
    for (let k = -10; k <= 10; k++) {
      const pick = Math.sin(row * 12.99 + k * 78.23) * 43758.5;
      const lot = pick - Math.floor(pick);
      if (lot < 0.3) continue;
      const x = k * 5.6 + (row % 5) * 1.35 - 2.7 + (lot - 0.65) * 1.6;
      const deg = 14 + row * 10.8;
      const [a, b] = [x - 1.25 / sx, x + 1.25 / sx];
      const wide = 0.6 / (12.4 * sz) / rad;
      if (deg < hem(a) + 5 || deg < hem(b) + 5) continue;
      if (deg > left(a) - 5 || deg > left(b) - 5) continue;
      if (a < 3 - reach(180 - deg) || b > reach(deg) - 3) continue;
      m.sheet(
        1,
        1,
        (u, v) => point(a + (b - a) * u, deg + (v - 0.5) * wide, 0.34),
        SLOT,
        [2.5, 0.6],
      );
    }
  cover(
    28,
    6,
    () => -40,
    (x) => hem(x) + 1.5,
    FINS,
    [length, 24],
  );
  cover(
    28,
    6,
    (x) => left(x) - 1.5,
    () => 220,
    FINS,
    [length, 24],
  );
  // Timber-coloured lining, seen from the platforms and through the mouths.
  cover(
    14,
    12,
    () => 218,
    () => -38,
    WOOD,
    [length, 40],
    -0.5,
    0.5,
  );

  // Steel hoops round both mouths and a trim along the edge of the gold.
  const hoop = every(-40, 220, 10);
  for (const s of [1, -1]) {
    const rim = hoop.map((deg): Vec => {
      const [x, y, z] = point(reach(deg), deg, 0.1);
      return [s * x, y, s * z];
    });
    m.bar(rim, 0.52, STEEL, 6);
    const edge = every(-57, 41, 7).map((x): Vec => {
      const deg = Math.min(hem(x) - 0.5, 200);
      const [px, y, z] = point(x, deg, 0.3);
      return [s * px, y, s * z];
    });
    m.bar(edge, 0.16, STEEL, 4);
  }
  // Glazed walls set back from the mouths, with an arch for the trains.
  for (const s of [1, -1])
    m.sheet(
      20,
      2,
      (u, v) => {
        const deg = -12 + 204 * u;
        const [x, y, z] = point(reach(deg) - 7, deg, -0.55);
        const a = u * Math.PI;
        const open: Vec = [
          (x + 46 * sx) / 2,
          -0.1 + 5.3 * Math.abs(Math.sin(a)) ** 0.55,
          4.75 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.45,
        ];
        const t = v;
        return [
          s * (x + (open[0] - x) * t),
          y + (open[1] - y) * t,
          s * (z + (open[2] - z) * t),
        ];
      },
      FINS,
      [40, 7],
    );
  // Underside, from foot to foot.
  m.sheet(
    16,
    2,
    (u, v) => {
      const [xa, xb] = [-reach(180 - -40), reach(-40)];
      const deg = -40;
      const x = xa + (xb - xa) * u;
      const [, y, z] = point(x, deg);
      return [
        (v === 0.5 ? x : v ? -xb + (xb - xa) * u : x) * sx,
        y,
        z * (1 - 2 * v),
      ];
    },
    GREY,
  );
  // Platforms with their glass doors along the tracks.
  const hall = 96 * sx;
  for (const s of [1, -1]) {
    m.box([0, 0.55, s * (TRACK + 1.55 + 2.7)], [hall, 0.5, 5.4], FLOOR);
    m.box([0, 1.05, s * (TRACK + 1.6)], [hall, 2.5, 0.12], FINS);
    m.box([0, 7.6, s * 4], [hall * 0.8, 0.12, 0.5], LIGHT);
  }
  // Big sunshades stacked on the glass near each mouth.
  m.fine = true;
  for (const s of [1, -1])
    for (const deg of [-30, -20, -10, 0, 10, 20, 30]) {
      const x0 = -reach(180 - deg) + 1.5;
      const x1 = Math.min(x0 + 22 + deg * 0.15, 8);
      m.sheet(
        8,
        1,
        (u, v) => {
          const x = x0 + (x1 - x0) * u;
          const [px, y, z] = point(
            x,
            deg,
            v
              ? 1.25 * Math.sin(Math.min(u * 6, 1) * 1.57) * (1 - u * 0.55)
              : -0.1,
          );
          return [s * px, y, s * z];
        },
        STEEL,
      );
    }
  m.fine = false;
  return m;
}

const every = (from: number, to: number, step: number) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) =>
    Math.min(from + i * step, to),
  );

/** Louvred block with raked ends beside the track. */
function plinth(
  m: Model,
  side: [number, number][],
  z0: number,
  z1: number,
  finish = SLATS,
) {
  const shape = new THREE.Shape(side.map(([x, y]) => new THREE.Vector2(x, y)));
  m.add(
    new THREE.ExtrudeGeometry(shape, {
      depth: z1 - z0,
      bevelEnabled: false,
    }).translate(0, 0, z0),
    finish,
  );
}

/**
 * The newer stations keep their concourse on the street: white ribs curve from
 * the shell down to the pavement with glass between them.
 */
function ribs({ length, width }: Shell, rail: number) {
  const m = new Model(900);
  const l = length * 0.78;
  const [top, foot] = [width * 0.42, width * 0.36];
  const high = rail - 2.6;
  const seat = (u: number, v: number, s: number, out = 0): Vec => {
    const x = (0.5 - u) * l * s;
    const end = 1 - Math.abs(2 * u - 1) ** 5;
    const z = foot + (top - foot) * v ** 2 + out;
    return [x, high * v - 0.4 * (1 - v), s * (z * (0.72 + 0.28 * end))];
  };
  for (const s of [1, -1]) {
    m.sheet(36, 4, (u, v) => seat(u, v, s), HALL, [l, high]);
    for (let k = 0; k <= 26; k++)
      m.bar(
        [0, 0.35, 0.7, 1].map((v) => seat(k / 26, v, s, 0.35)),
        0.17,
        STEEL,
        5,
      );
    const [x, , z] = seat(s > 0 ? 0 : 1, 0, 1);
    m.box([x, -0.6, 0], [0.4, high + 0.6, Math.abs(z) * 2], HALL);
    m.box([0, 0, s * (foot + 0.15)], [16, 3.4, 1], ENTRY);
    m.box([0, 3.5, s * (foot + 1.2)], [20, 0.3, 3.4], STEEL);
  }
  m.solid(rect(l, width * 0.7), high - 0.3, high, GREY, GREY);
  return m;
}

/**
 * Concourse, columns and what stands on the street; y = 0 is the ground.
 * Streets pass below many stations: core and columns keep off them.
 */
function base({ length, width }: Shell, rail: number, clear: Strip[]) {
  const m = new Model(900);
  const [sx, sz] = [length / 118, width / 28.4];
  const floor = rail - 4.3;
  const low = rail - 3.9;
  // The core with stairs and lifts, glazed where people come in.
  const part = ([a, b, c, d]: Strip, out = 0) =>
    rect(b - a, d - c + out * 2).map(
      ([x, z]): Point => [x + (a + b) / 2, z + (c + d) / 2],
    );
  const [deep, door] = [6.5 * sz, Math.min(4, low)];
  const core: Strip = [-29 * sx, 29 * sx, -deep, deep];
  for (const p of around(clear, core)) m.solid(part(p), -0.8, low, SLATS, GREY);
  for (const p of around(clear, [-10, 10, -deep, deep], 5)) {
    if (p[1] - p[0] < 6) continue;
    m.solid(part(p, 0.4), -0.8, door, ENTRY, GREY);
    // A canopy where nothing drives past.
    if (p[1] - p[0] > 19 && !clear.some((s) => s[0] < 12 && s[1] > -12))
      m.box([0, door - 0.2, 0], [23, 0.35, 19 * sz], STEEL);
  }
  /** Nearest place for a column beside x, z that no street takes. */
  const footing = (x: number, z: number, side: number) => {
    const open = (px: number, pz: number) =>
      !clear.some(
        ([a, b, c, d]) =>
          px > a - 1.1 && px < b + 1.1 && pz > c - 1.1 && pz < d + 1.1,
      );
    for (const dx of [0, 2, -2, 4, -4, 6, -6])
      for (const pz of [z, 6.4, 5.6, 8.4, 4.8, 4, 3.2, 2.4, 1.6])
        if (open(x + dx, side * pz)) return [x + dx, side * pz];
    return open(x, 0) ? [x, 0] : null;
  };
  const stood: number[][] = [];
  for (const s of [1, -1]) {
    // Walls beside the tracks reach out of both mouths.
    const deck = rail + 0.75;
    for (const [z, x0, x1] of [
      [1, 28, 63],
      [-1, 15, 60],
    ]) {
      const [a, b] = z * s > 0 ? [5, 9.4] : [-9.4, -5];
      const [p, q] = [x0 * sx, x1 * sx];
      const lift = Math.max(floor - 2.2, 0.2);
      plinth(
        m,
        s > 0
          ? [
              [p, lift],
              [q - 3.2, lift + 0.6],
              [q, deck],
              [p, deck],
            ]
          : [
              [-p, lift],
              [-p, deck],
              [-q, deck],
              [3.2 - q, lift + 0.6],
            ],
        a,
        b,
      );
    }
    for (const at of [33, 46, 56])
      for (const side of [1, -1]) {
        const p = footing(s * at * sx, 7.2, side);
        if (!p || stood.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 3))
          continue;
        stood.push(p);
        m.add(
          new THREE.CylinderGeometry(0.75, 0.75, floor + 0.4, 12, 1, true)
            // Top at the underside of the concourse, foot in the ground.
            .translate(p[0], floor / 2 - 0.6, p[1]),
          GREY,
        );
      }
    // Beam under the tracks, which here have no trough of their own.
    m.box([s * 38 * sx, floor - 0.6, 0], [40 * sx, 1.4, 11], GREY);
  }
  m.fine = true;
  for (const s of [1, -1])
    for (const z of [1, -1]) {
      const [p, q] = [
        (z * s > 0 ? 46 : 28) * sx,
        (z * s > 0 ? 62.5 : 59.5) * sx,
      ];
      for (const h of [0.55, 1.05])
        m.bar(
          [
            [s * p, rail + 0.75 + h, z * 9.2],
            [s * q, rail + 0.75 + h, z * 9.2],
          ],
          0.035,
          HAND,
          4,
        );
      for (let x = p; x < q; x += 2)
        m.blade([s * x, rail + 0.75, z * 9.2], 0.07, 1.05, 0, HAND);
    }
  return m;
}

const shells = new Map<string, THREE.Group>();
/** Shells of one kind share their geometry. */
function shared(kind: string) {
  let group = shells.get(keptAs(kind));
  if (!group) {
    group = shell(SHELLS[kind] ?? SHELLS.leaf).build();
    shells.set(keptAs(kind), group);
  }
  const copy = group.clone();
  refade(copy); // the quality may have changed since the first was made
  return copy;
}

export function station(site: MetroStation) {
  const [x, z, y, ground, turn] = site.at;
  const group = new THREE.Group();
  const top = shared(site.kind);
  top.position.y = y;
  const kind = SHELLS[site.kind] ?? SHELLS.leaf;
  const bottom = base(kind, y - ground, site.clear ?? []).build();
  if (site.kind === "long")
    bottom.add(...ribs(kind, y - ground).build().children);
  bottom.position.y = ground;
  group.add(top, bottom);
  group.position.set(x, 0, z);
  group.rotation.y = turn;
  return group;
}
