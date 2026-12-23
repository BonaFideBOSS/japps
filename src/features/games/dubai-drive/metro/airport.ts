// The two stations of the airport share nothing with the golden shells of the
// line: Terminal 1 is a silver barrel in bands of metal and glass, Terminal 3
// a barrel of green glass and grey panels. Round glass tubes lead from both
// to the terminals. Shapes were read off photographs.

import * as THREE from "three";
import {
  type Finish,
  facade,
  finned,
  lamp,
  Model,
  metal,
  paint,
  panels,
  rect,
  type Vec,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";
import { around, type MetroStation, type Strip } from "./data";
import { TRACK } from "./viaduct";

const SILVER = panels("#a9b0b3", 2.6, 1.7, 0, 0.55);
const DULL = panels("#7f878b", 2.6, 1.7, 0, 0.4);
const HOOP = panels("#b4b9bb", 1.7, 1.7, 0, 0.6);
const APRON = panels("#cfd1cf", 2.6, 1.9, 0, 0.45);
const DARK_GLASS = finned("#47525a", "#1d2a32", 2, 2.1);
const GREEN_GLASS = finned("#6d7e7a", "#48625b", 1.9, 2.3);
const SKY_GLASS = finned("#d5dada", "#66868d", 2.6, 1.9);
const TUBE_GLASS = finned("#a4abae", "#3a4a52", 2.7, 2.4);
const SCREEN = finned("#c9cdce", "#1f2a30", 2.4, 2.6);
const WHITE = metal("#cfd3d4", 0.4);
const GREY = paint("#a9aba7", 0.2);
const LID = paint("#c7c8c4", 0.1);
const SHADE = paint("#2a2e31", 0.1);
const LIGHT = lamp("#fff1d8", 0.9);
const DOORS = facade("#a5abad", "#202a30", {
  pane: 1.8,
  storey: 3.2,
  band: 0.05,
  pier: 0.06,
  depth: 0.12,
});
const SIGN = lamp("#1f7f9f", 0.6);
const RAIL = metal("#aab0b3");

const rad = Math.PI / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

interface Barrel {
  length: number;
  r: number;
  /** Middle of the circle: above the rail, and to the right of the tracks. */
  high: number;
  aside: number;
  /** Depth of the flat floor below the middle. */
  chord: number;
  end: Finish;
  /** White struts in both mouths, as at Terminal 1. */
  struts?: boolean;
}

/** A point on the skin; 0 degrees is the right side, 90 the top. */
const on = (
  { r, high, aside }: Barrel,
  x: number,
  deg: number,
  grow = 0,
): Vec => [
  x,
  high + (r + grow) * Math.sin(deg * rad),
  aside + (r + grow) * Math.cos(deg * rad),
];

/** Part of the skin between two places along it and two angles. */
function skin(
  m: Model,
  b: Barrel,
  [x0, x1]: Point,
  [from, to]: Point,
  finish: Finish,
  grow = 0,
  steps = 0,
) {
  const n = steps || Math.max(Math.ceil((to - from) / 9), 1);
  m.sheet(
    1,
    n,
    (u, v) => on(b, mix(x0, x1, u), mix(from, to, v), grow),
    finish,
    [x1 - x0, (b.r * (to - from) * Math.PI) / 180],
  );
}

/** A ring round the barrel with a square section: [along, out] corners. */
function collar(
  m: Model,
  b: Barrel,
  section: Point[],
  [from, to]: Point,
  finish: Finish,
  n = 32,
) {
  for (let i = 1; i < section.length; i++) {
    const [p, q] = [section[i - 1], section[i]];
    m.sheet(
      n,
      1,
      (u, v) => on(b, mix(p[0], q[0], v), mix(from, to, u), mix(p[1], q[1], v)),
      finish,
      [
        (b.r * (to - from) * Math.PI) / 180,
        Math.hypot(q[0] - p[0], q[1] - p[1]),
      ],
    );
  }
}

/** Height of the ceiling over the tracks, which fits below the round roof. */
const ceiling = ({ r, high, aside }: Barrel) =>
  high + Math.sqrt(r ** 2 - (5.1 + Math.abs(aside)) ** 2) - 1.6;

/** The glazed end: a disc cut off by the floor, open where the trains run. */
function mouth(m: Model, b: Barrel, end: 1 | -1) {
  const x = end * (b.length / 2 - 1.1);
  const r = b.r - 0.4;
  const floor = b.high - b.chord;
  const half = 4.3;
  const deck = -1.4;
  const top = (z: number) => {
    const d = Math.min(Math.abs(z - b.aside) / r, 1);
    return b.high + r * Math.sqrt(1 - d * d);
  };
  const low = (z: number) => Math.max(floor, 2 * b.high - top(z));
  const field = (
    z0: number,
    z1: number,
    y0: (z: number) => number,
    y1: (z: number) => number,
    n: number,
  ) => {
    if (z1 - z0 < 0.2) return;
    m.sheet(
      n,
      1,
      (u, v) => {
        const z = end > 0 ? mix(z1, z0, u) : mix(z0, z1, u);
        return [x, mix(y0(z), Math.max(y1(z), y0(z) + 0.01), v), z];
      },
      b.end,
    );
  };
  field(b.aside - r, -half, low, top, 10);
  field(half, b.aside + r, low, top, 14);
  field(-half, half, low, () => deck, 1);
  // The hall seen past the tracks: screens, a ceiling and its lamps.
  const roof = ceiling(b) - 0.1;
  field(-half, half, () => roof, top, 6);
  if (!b.struts) return;
  // White struts carry the arch on both sides of the tracks.
  for (const s of [1, -1]) {
    const foot = s * (half + 0.1);
    const wide = s * (half + 1.1);
    m.bar(
      [
        [x + end * 0.35, deck, foot],
        [x + end * 0.35, mix(deck, roof, 0.5), foot],
        [x + end * 0.35, top(wide) + 0.2, wide],
      ],
      0.42,
      WHITE,
      6,
    );
    m.fine = true;
    m.bar(
      [
        [x + end * 0.35, mix(deck, roof, 0.45), foot],
        [x + end * 0.35, top(s * 2.6) + 0.1, s * 2.6],
      ],
      0.26,
      WHITE,
      6,
    );
    m.fine = false;
  }
  m.fine = true;
  m.bar(
    Array.from({ length: 13 }, (_, i): Vec => {
      const d = (i / 12) * Math.PI;
      return [x - end * 5, 1 + 3.4 * Math.sin(d), 4.7 * Math.cos(d)];
    }),
    0.16,
    WHITE,
    6,
  );
  m.fine = false;
}

/** The hall round the tracks, seen through both open ends. */
function hall(m: Model, b: Barrel) {
  const l = b.length - 6;
  const high = ceiling(b);
  for (const s of [1, -1]) {
    m.box([0, -1.4, s * 5.3], [l, 2, 0.3], GREY);
    m.box([0, 0.6, s * 5.3], [l, 2.9, 0.2], SCREEN);
    m.box([0, 3.5, s * 5.3], [l, high - 3.5, 0.3], SHADE);
    m.box([0, high - 0.35, s * 3.4], [l * 0.94, 0.1, 0.35], LIGHT);
    m.box([0, 0.35, s * (TRACK + 2.1)], [l, 0.4, 1.5], GREY);
  }
  m.box([0, high - 0.2, 0], [l, 0.2, 10.6], SHADE);
}

/** Blocks and columns on the street, clear of whatever runs below. */
function feet(
  m: Model,
  b: Barrel,
  drop: number,
  under: number,
  clear: Strip[],
  half: number,
  columns: number[],
) {
  const l = b.length * 0.8;
  const [z0, z1] = [b.aside - half, b.aside + half];
  const block = ([a, c, d, e]: Strip) =>
    rect(c - a, e - d).map(
      ([x, z]): Point => [x + (a + c) / 2, z + (d + e) / 2],
    );
  for (const p of around(clear, [-l / 2, l / 2, z0, z1], 3)) {
    m.solid(block(p), -drop - 0.6, under + 0.1, APRON, GREY);
    if (p[1] - p[0] > 8 && p[3] - p[2] > 5) {
      const wide = Math.min(p[1] - p[0] - 3, 40);
      const x = (p[0] + p[1]) / 2;
      for (const z of [p[2] - 0.05, p[3] + 0.05])
        m.box([x, -drop, z], [wide, 3.3, 0.3], DOORS);
    }
  }
  for (const at of columns)
    for (const s of [1, -1]) {
      const z = b.aside + s * (b.r * 0.68);
      if (
        clear.some(
          (c) =>
            at > c[0] - 1.4 &&
            at < c[1] + 1.4 &&
            z > c[2] - 1.4 &&
            z < c[3] + 1.4,
        )
      )
        continue;
      m.add(
        new THREE.CylinderGeometry(
          0.55,
          0.55,
          under + drop + 1,
          12,
          1,
          true,
        ).translate(at, (under - drop - 0.6) / 2, z),
        GREY,
      );
    }
}

/** World place in the station's own axes. */
const local = (site: MetroStation, x: number, z: number): Point => {
  const [cx, cz, , , turn] = site.at;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return [(x - cx) * c - (z - cz) * s, (x - cx) * s + (z - cz) * c];
};

/**
 * Round tube of glass in white hoops, about eight metres wide, with a grey
 * belly. Returns where it ends and which way it goes there.
 */
function tube(
  m: Model,
  a: Point,
  b: Point,
  floor: number,
  posts: Point[],
  drop: number,
) {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dz);
  const turn = Math.atan2(-dz, dx);
  const [r, mid] = [4.1, 1.5];
  m.at(a[0], floor + mid, a[1], turn, () => {
    const round = (deg: number, grow = 0): Point => [
      (r + grow) * Math.cos(deg * rad),
      (deg > 180 || deg < 0 ? 0.86 : 0.96) * (r + grow) * Math.sin(deg * rad),
    ];
    const part = (
      from: number,
      to: number,
      n: number,
      finish: Finish,
      grow = 0,
    ) =>
      m.sheet(
        1,
        n,
        (u, v) => {
          const [z, y] = round(mix(from, to, v), grow);
          return [u * l, y, z];
        },
        finish,
        [l, (r * (to - from) * Math.PI) / 180],
      );
    part(-22, 62, 8, TUBE_GLASS);
    part(118, 202, 8, TUBE_GLASS);
    part(62, 118, 4, SILVER, 0.05);
    part(202, 338, 8, DULL, 0.05);
    // Closed where it meets the terminal.
    m.sheet(
      24,
      1,
      (u, v) => {
        const [z, y] = round(mix(-22, 338, u));
        return [l, y * v, z * v];
      },
      TUBE_GLASS,
    );
    m.fine = true;
    const n = Math.round(l / 2.7);
    for (let k = 0; k <= n; k++)
      m.sheet(
        28,
        1,
        (u, v) => {
          const [z, y] = round(mix(-22, 202, u), 0.16);
          return [(k / n) * l + (v - 0.5) * 0.28, y, z];
        },
        WHITE,
        [18, 0.3],
      );
    m.fine = false;
  });
  // Columns with a wide head under the belly.
  for (const [x, z] of posts) {
    const top = floor + mid - r * 0.8;
    m.add(
      new THREE.CylinderGeometry(
        0.6,
        0.6,
        top + drop + 0.6,
        12,
        1,
        true,
      ).translate(x, (top - drop - 0.6) / 2, z),
      GREY,
    );
    m.box([x, top - 0.9, z], [1.6, 1.2, 5], GREY, turn);
  }
}

/** The longest mapped bridge on each side, and the columns that belong to it. */
function bridges(site: MetroStation) {
  const posts: Point[] = [];
  const p = site.posts ?? [];
  for (let i = 0; i < p.length; i += 4) posts.push(local(site, p[i], p[i + 1]));
  const out: { from: Point; to: Point; posts: Point[] }[] = [];
  const list = (site.tubes ?? []).map((t): [Point, Point] => {
    const ends: [Point, Point] = [
      local(site, t[0], t[1]),
      local(site, t[t.length - 2], t[t.length - 1]),
    ];
    return Math.abs(ends[0][1]) < Math.abs(ends[1][1])
      ? ends
      : [ends[1], ends[0]];
  });
  for (const [from, to] of list) {
    const l = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    const away = ([x, z]: Point) =>
      Math.abs(
        (x - from[0]) * (to[1] - from[1]) - (z - from[1]) * (to[0] - from[0]),
      ) / l;
    out.push({ from, to, posts: posts.filter((q) => away(q) < 3) });
  }
  return out;
}

function placed(m: Model, site: MetroStation) {
  const [x, z, y, , turn] = site.at;
  const group = m.build();
  // Built round the top of the rail; the world wants metres above the sea.
  for (const o of group.children) o.position.y = y;
  group.position.set(x, 0, z);
  group.rotation.y = turn;
  return group;
}

/** Red 14: the silver barrel over the road in front of Terminal 1. */
export function terminalOne(site: MetroStation) {
  const [, , y, ground] = site.at;
  const drop = y - ground;
  const m = new Model(1300);
  const b: Barrel = {
    length: site.size?.[0] ?? 118,
    r: 12.9,
    high: 2.1,
    aside: 0,
    chord: 7.5,
    end: DARK_GLASS,
    struts: true,
  };
  const x1 = b.length / 2;
  // Where the round side meets the flat floor.
  const cut = Math.asin(b.chord / b.r) / rad;
  const [from, to] = [-cut, 180 + cut];
  // Bands lean a little: each starts further on at one side than the other.
  const solid = 8.6;
  const [clearing, strap] = [9.6, 5];
  const count = Math.round((b.length - solid * 2 + strap) / (clearing + strap));
  const step = (b.length - solid * 2 + strap) / count;
  skin(m, b, [-x1 + 2.6, -x1 + solid], [from, to], SILVER);
  skin(m, b, [x1 - solid, x1 - 2.6], [from, to], SILVER);
  for (let k = 0; k < count; k++) {
    const p = -x1 + solid + k * step;
    const q = p + step - strap;
    skin(m, b, [p, q], [from, 38], DARK_GLASS, -0.12);
    skin(m, b, [p, q], [142, to], DARK_GLASS, -0.12);
    skin(m, b, [p, q], [38, 142], DULL, -0.05);
    if (k < count - 1) skin(m, b, [q, q + strap], [from, to], SILVER);
    // White line of the platform floor behind the glass.
    for (const [d, s] of [
      [-18, 1],
      [198, -1],
    ]) {
      const [, fy, fz] = on(b, 0, d, 0.02);
      m.box([(p + q) / 2, fy, fz - s * 0.05], [q - p, 0.5, 0.2], WHITE);
    }
    m.fine = true;
    for (const x of [p, q])
      collar(
        m,
        b,
        [
          [x - 0.12, 0],
          [x - 0.12, 0.14],
          [x + 0.12, 0.14],
          [x + 0.12, 0],
        ],
        [from, to],
        WHITE,
        28,
      );
    m.fine = false;
  }
  for (const end of [1, -1] as const) {
    // A swollen hoop with a broad flat face round the dark glass.
    collar(
      m,
      b,
      [
        [end * (x1 - 2.6), 0],
        [end * (x1 - 1.5), 0.3],
        [end * x1, 0.1],
        [end * (x1 + 0.1), -1.35],
        [end * (x1 - 1.1), -1.45],
      ],
      [from - 2, to + 2],
      HOOP,
      44,
    );
    mouth(m, b, end);
  }
  hall(m, b);
  // Belly: flat panels lean in from the floor line to the deck underneath.
  const floor = b.high - b.chord;
  const under = Math.max(floor - 3.7, 4.9 - drop);
  const wide = b.r * Math.cos(cut * rad);
  for (const s of [1, -1]) {
    m.sheet(
      2,
      1,
      (u, v) => [
        (u - 0.5) * b.length,
        mix(under, floor, v),
        s * mix(wide - 3.4, wide, v ** 0.8),
      ],
      SILVER,
      [b.length, 5],
    );
    m.box([0, under - 0.1, s * (wide - 3.5)], [b.length, 0.5, 0.5], WHITE);
    // The apron below the glass of either end.
    m.sheet(
      10,
      2,
      (u, v) => [
        s * (x1 - 0.3),
        mix(under, floor + 0.7, v),
        (u - 0.5) * 2 * mix(wide - 3.4, wide - 0.2, Math.min(v * 2, 1)),
      ],
      APRON,
      [wide * 2, 4.4],
    );
    m.box([s * (x1 - 0.7), floor + 0.5, 0], [0.9, 0.3, wide * 2 - 0.6], WHITE);
  }
  m.box([0, under, 0], [b.length - 0.8, 0.2, (wide - 3.4) * 2], GREY);
  const clear = site.clear ?? [];
  feet(m, b, drop, under, clear, 4.6, [-54, -36, -18, 0, 18, 36, 54]);
  const deck = (site.floor ?? y - 4.3) - y;
  // Photographs show a single tube to the terminal and one over the road.
  const list = bridges(site);
  for (const s of [1, -1]) {
    const best = list
      .filter((q) => Math.sign(q.to[1]) === s)
      .sort(
        (p, q) =>
          Math.hypot(q.to[0] - q.from[0], q.to[1] - q.from[1]) -
          Math.hypot(p.to[0] - p.from[0], p.to[1] - p.from[1]),
      )[0];
    if (!best) continue;
    // Starts inside the barrel, whose round side leaves a gap to the outline.
    const { from: p, to } = best;
    // The terminal's wall is mapped 47.5 m from the tracks; the tube stops at a
    // house in front of it.
    const wall = 47.5;
    const cut = s > 0 ? Math.min((wall - 1 - p[1]) / (to[1] - p[1]), 1) : 1;
    const q: Point = [p[0] + (to[0] - p[0]) * cut, p[1] + (to[1] - p[1]) * cut];
    const k = (Math.abs(p[1]) - 8) / Math.abs(q[1] - p[1]);
    tube(
      m,
      [p[0] - (q[0] - p[0]) * k, p[1] - (q[1] - p[1]) * k],
      q,
      deck,
      best.posts,
      drop,
    );
    // House of beige panels with the doors of the metro before the terminal.
    if (s > 0) {
      const [x, z] = [q[0], wall - 2.8];
      m.solid(
        rect(10.5, 5.8).map(([u, v]): Point => [x + u, z + v]),
        -drop - 0.5,
        deck + 6.4,
        panels("#c9c0b6", 2.7, 1.6, 0, 0.3),
        LID,
      );
      m.solid(
        rect(4, 4).map(([u, v]): Point => [x + 2 + u, z + v]),
        deck + 6.4,
        deck + 8.6,
        panels("#d2d2cd", 1.4, 2.2, 0, 0.3),
        LID,
      );
      for (const e of [1, -1]) {
        m.box([x + e * 5.27, -drop, z], [0.1, 3.5, 4.6], DOORS);
        m.box([x + e * 5.36, -drop + 3.55, z], [0.1, 0.5, 3], SIGN);
      }
    }
  }
  return placed(m, site);
}

/** Red 13: the glazed barrel on the forecourt of Terminal 3. */
export function terminalThree(site: MetroStation) {
  const [, , y, ground] = site.at;
  const drop = y - ground;
  const m = new Model(1300);
  // Mapped 87 x 25 m; the tracks run nearer to its street side.
  const b: Barrel = {
    length: 87.4,
    r: 12.7,
    high: 1.9,
    aside: 5.7,
    chord: 7.7,
    end: GREEN_GLASS,
  };
  const x0 = 0.8;
  const x1 = b.length / 2;
  const cut = Math.asin(b.chord / b.r) / rad;
  const n = 11;
  const bay = (b.length - 4) / n;
  m.at(x0, 0, 0, 0, () => {
    const l0 = -x1 + 2;
    // Glass over the broad platform on the terminal's side, metal elsewhere.
    skin(m, b, [l0, -l0], [-cut, 8], DULL);
    skin(m, b, [l0, -l0], [8, 74], SKY_GLASS, -0.08);
    skin(m, b, [l0, -l0], [74, 142], SILVER);
    skin(m, b, [l0, -l0], [142, 172], SKY_GLASS, -0.08);
    skin(m, b, [l0, -l0], [172, 180 + cut], DULL);
    for (let k = 0; k <= n; k++) {
      const x = l0 + k * bay;
      const rib: Point[] = [
        [x - 0.22, 0],
        [x - 0.22, 0.3],
        [x + 0.22, 0.3],
        [x + 0.22, 0],
      ];
      collar(m, b, rib, [6, 76], WHITE, 9);
      collar(m, b, rib, [140, 174], WHITE, 5);
      if (k === n) break;
      m.fine = true;
      for (const j of [1, 2])
        collar(
          m,
          b,
          [
            [x + (bay * j) / 3 - 0.06, 0.1],
            [x + (bay * j) / 3 + 0.06, 0.1],
          ],
          [8, 74],
          WHITE,
          8,
        );
      m.fine = false;
    }
    for (const d of [8, 41, 74, 142, 172]) {
      const [, fy, fz] = on(b, 0, d, 0.05);
      m.box([0, fy - 0.12, fz], [b.length - 4, 0.24, 0.24], WHITE);
    }
    for (const end of [1, -1] as const) {
      collar(
        m,
        b,
        [
          [end * (x1 - 2.2), 0],
          [end * (x1 - 1.2), 0.25],
          [end * x1, 0.15],
          [end * x1, -0.95],
          [end * (x1 - 1.1), -1],
        ],
        [-cut - 24, 180 + cut],
        HOOP,
        44,
      );
      mouth(m, b, end);
    }
    hall(m, b);
    const floor = b.high - b.chord;
    const wide = b.r * Math.cos(cut * rad);
    const under = Math.max(floor - 0.9, 4.75 - drop);
    m.box(
      [0, under, b.aside],
      [b.length - 1, floor - under + 0.1, wide * 2],
      GREY,
    );
    // On the terminal's side the round flank goes on down to the pavement.
    const clear = (site.clear ?? []).map(
      (c): Strip => [c[0] - x0, c[1] - x0, c[2], c[3]],
    );
    const rim = b.aside + wide;
    for (const [p, q, s, t] of around(clear, [-x1, x1, rim - 5.2, rim], 5.1)) {
      if (t - s < 5) continue;
      const point = (x: number, v: number): Vec => {
        const h = mix(-drop - 0.4, floor, v);
        const d = b.high - h;
        const out = d < b.r ? Math.sqrt(b.r ** 2 - d * d) : 0;
        return [x, h, b.aside + Math.max(out, wide - 4.6)];
      };
      m.sheet(1, 7, (u, v) => point(mix(p, q, u), v), DULL, [q - p, drop]);
      for (const x of [p, q])
        m.sheet(
          1,
          7,
          (u, v) => {
            const [, h, z] = point(x, v);
            return [x, h, mix(b.aside + wide - 5.2, z, x === p ? u : 1 - u)];
          },
          APRON,
        );
    }
    feet(m, b, drop, under, clear, 4.4, [-38, -24, -12, 0, 12, 24, 38]);
  });
  // Covered walks pass under the tracks at both ends, flat and grey with a
  // round nose; their outlines are mapped, what holds them up is not known.
  const top = -2.3;
  for (const end of [1, -1]) {
    const x = end > 0 ? 50.4 : -49.7;
    const nose: Point[] = [
      [-5, -29.6],
      [5, -29.6],
      [5, 26.5],
      ...Array.from({ length: 9 }, (_, i): Point => {
        const d = (i / 8) * Math.PI;
        return [5 * Math.cos(d), 27 + 5.4 * Math.sin(d) ** 0.8];
      }),
      [-5, 26.5],
    ];
    const ring = nose.map(([u, v]): Point => [x + u, v]);
    m.solid(
      ring,
      top - 0.7,
      top,
      panels("#b9bfc2", 2.5, 1.9, 0, 0.25),
      panels("#aeb5b9", 2.5, 2.5, 0, 0.2),
    );
    const inner = nose.map(([u, v]): Point => [x + u * 0.86, v * 0.985]);
    const base = Math.max(4.7 - drop, top - 4);
    m.solid(inner, base, top - 0.7, DARK_GLASS, GREY);
    m.solid(ring, base - 0.4, base, GREY, GREY);
    for (const z of [-27, -13, 13, 24]) {
      if (
        (site.clear ?? []).some(
          (c) =>
            x > c[0] - 1.5 &&
            x < c[1] + 1.5 &&
            z > c[2] - 1.5 &&
            z < c[3] + 1.5,
        )
      )
        continue;
      m.add(
        new THREE.CylinderGeometry(
          0.6,
          0.6,
          base + drop + 0.3,
          12,
          1,
          true,
        ).translate(x, (base - drop - 0.9) / 2, z),
        GREY,
      );
    }
  }
  const deck = (site.floor ?? y - 4.6) - y;
  for (const { from, to, posts } of bridges(site)) {
    const k = (Math.abs(from[1]) - 15) / Math.abs(to[1] - from[1]);
    tube(
      m,
      [from[0] - (to[0] - from[0]) * k, from[1] - (to[1] - from[1]) * k],
      to,
      deck,
      posts,
      drop,
    );
  }
  // Railings of the walkway along the tracks outside both mouths.
  m.fine = true;
  for (const end of [1, -1])
    for (const s of [1, -1])
      for (const h of [0.6, 1.1])
        m.bar(
          [
            [end * 43, h, s * 4.8],
            [end * 58, h, s * 4.8],
          ],
          0.04,
          RAIL,
          4,
        );
  m.fine = false;
  return placed(m, site);
}
