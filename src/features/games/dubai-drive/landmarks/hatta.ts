// Hatta: the fort on the entrance roundabout, the white letters on the
// mountain, and the dam of loose rock with its floating dock.

import * as THREE from "three";
import {
  type Finish,
  grow,
  lamp,
  leaf,
  Model,
  metal,
  paint,
  paved,
  type Vec,
} from "./coat";
import { lettering } from "./dubai-mall";
import type { Point } from "./kit";

const { PI, abs, cos, hypot, max, min, round, sin } = Math;

/** A fixed random number between 0 and 1 for a pair of whole numbers. */
const dice = (i: number, j: number) => {
  const v = sin(i * 127.1 + j * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Heaped stones about `size` metres wide in two colours, kind 15 of coat.ts.
 * Without that kind the shader falls back to a mottled surface.
 */
export const heap = (hex: string, other: string, size: number): Finish => {
  const f = leaf(hex);
  return {
    color: [...f.color.slice(0, 3), 15],
    tint: [...leaf(other).color.slice(0, 3), 0],
    grid: [round(size * 20), 0, 0, 0],
  };
};

/**
 * Loose rock over a grid of corners. Every triangle keeps its own edges and
 * one of the finishes, so the surface looks broken rather than wavy.
 */
export function rubble(
  m: Model,
  cols: number,
  rows: number,
  at: (i: number, j: number) => Vec,
  finishes: Finish[],
) {
  const lists = finishes.map((): number[] => []);
  const grid = Array.from({ length: rows + 1 }, (_, j) =>
    Array.from({ length: cols + 1 }, (_, i) => at(i, j)),
  );
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const [a, b] = [grid[j][i], grid[j][i + 1]];
      const [d, c] = [grid[j + 1][i], grid[j + 1][i + 1]];
      const list = lists[Math.floor(dice(i + 7, j + 3) * lists.length)];
      if (dice(j, i) < 0.5) list.push(...a, ...c, ...b, ...a, ...d, ...c);
      else list.push(...a, ...d, ...b, ...b, ...d, ...c);
    }
  lists.forEach((list, k) => {
    if (!list.length) return;
    // Every triangle has to face the sky, whichever way the grid was walked.
    for (let i = 0; i < list.length; i += 9) {
      const [ax, , az, bx, , bz, cx, , cz] = list.slice(i, i + 9);
      if ((bz - az) * (cx - ax) > (bx - ax) * (cz - az)) continue;
      const b = list.slice(i + 3, i + 6);
      list.splice(i + 3, 6, ...list.slice(i + 6, i + 9), ...b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(list, 3));
    g.computeVertexNormals();
    m.add(g, finishes[k]);
  });
}

// ----- the fort in the middle of the entrance roundabout -----

const CLAY = paint("#c3ad86", 0.55);
const CLAY_IN = paint("#8f7a58", 0.7);
const SLIT = paint("#4a3d2c");

interface Arch {
  /** Middle of the opening along the wall, half its width, and its height. */
  mid: number;
  half: number;
  high: number;
}

/** Lower edge of a wall above its openings, below the lawn between them. */
const sill = (s: number, arches: Arch[]) => {
  let low = -1.4;
  for (const { mid, half, high } of arches) {
    const t = abs(s - mid) / half;
    if (t < 1) low = high * (1 - t ** 2.1) ** 0.55;
  }
  return low;
};

/** Places along a wall, with both sides of every jamb. */
const stops = (from: number, to: number, step: number, arches: Arch[]) => {
  const list: number[] = [];
  for (let s = from; s < to - 1e-6; s += step) list.push(s);
  list.push(to);
  for (const { mid, half } of arches)
    for (const side of [-1, 1])
      for (const k of [0.999, 1.001, 0.97, 0.9])
        list.push(mid + side * half * k);
  return list.filter((s) => s >= from && s <= to).sort((a, b) => a - b);
};

/** Round tower that stands on open arches and grows wider towards the ground. */
function drum(
  m: Model,
  x: number,
  [foot, neck]: [number, number],
  high: number,
  arch: number,
  half: number,
  /** Directions of the openings; 0 looks at the road. */
  doors: number[],
) {
  const arches = doors.map((mid): Arch => ({ mid, half, high: arch }));
  const list = stops(-PI / 4, (PI * 7) / 4, PI / 26, arches);
  const wide = (y: number) =>
    neck + (foot - neck) * (1 - min(max(y, 0), high) / high) ** 2;
  const at = (a: number, y: number, thick: number): Vec => {
    const r = wide(y) - thick;
    return [x + sin(a) * r, y, cos(a) * r];
  };
  const n = list.length - 1;
  const side = (thick: number, finish: Finish) =>
    m.sheet(
      n,
      7,
      (u, v) => {
        const a = list[round(u * n)];
        const low = sill(a, arches);
        return at(a, low + (high - low) * v, thick);
      },
      finish,
    );
  side(0, CLAY);
  side(0.8, CLAY_IN);
  m.sheet(
    n,
    1,
    (u, v) => {
      const a = list[round(u * n)];
      return at(a, sill(a, arches), v * 0.8);
    },
    CLAY,
  );
  const ring = (y: number, thick: number): Point[] =>
    Array.from({ length: 28 }, (_, k) => {
      const [px, , pz] = at((k / 28) * PI * 2, y, thick);
      return [px, pz];
    });
  m.plate({ y: arch + 0.5, p: ring(arch + 0.5, 0.7) }, CLAY_IN);
  m.plate({ y: high - 0.05, p: ring(high, 0) }, CLAY);
  const teeth = round((neck * PI * 2) / 1.5);
  for (let k = 0; k < teeth; k++) {
    const a = (k / teeth) * PI * 2;
    m.box(at(a, high - 0.05, 0.22), [0.86, 0.8, 0.44], CLAY, a);
  }
  m.fine = true;
  for (let k = 0; k < 8; k++) {
    const a = ((k + 0.5) / 8) * PI * 2;
    m.box(at(a, high * 0.77, 0.05), [0.22, 0.75, 0.2], SLIT, a);
  }
  m.fine = false;
}

/** Low wall between two towers, with three arches to walk through. */
function curtain(m: Model, from: number, to: number) {
  const [high, l] = [5.5, to - from];
  const arches = [1, 3, 5].map(
    (k): Arch => ({ mid: from + (l * k) / 6, half: l * 0.125, high: 3.5 }),
  );
  const list = stops(from, to, 0.6, arches);
  const n = list.length - 1;
  for (const z of [0.45, -0.45])
    m.sheet(
      n,
      1,
      (u, v) => {
        const s = list[round(u * n)];
        return [s, v ? high : sill(s, arches), z];
      },
      CLAY,
    );
  m.sheet(
    n,
    1,
    (u, v) => {
      const s = list[round(u * n)];
      return [s, sill(s, arches), 0.45 - v * 0.9];
    },
    CLAY,
  );
  m.box([(from + to) / 2, high - 0.02, 0], [l, 0.1, 0.9], CLAY);
  const teeth = round(l / 1.15);
  for (let k = 0; k < teeth; k++)
    m.box(
      [from + ((k + 0.5) * l) / teeth, high, 0.25],
      [0.62, 0.55, 0.4],
      CLAY,
    );
}

/** x and z in the world; the front looks west, at the road from Dubai. */
export const FORT = [86850, 41748] as const;

export function hattaFort() {
  const m = new Model(500);
  const quarter = [0, PI];
  m.at(0, 0, 0, -PI / 2, () => {
    drum(m, 0, [4.9, 4.1], 10.9, 5.5, 0.76, quarter);
    for (const s of [-1, 1]) {
      const ways = s < 0 ? [0, PI, PI * 1.5] : [0, PI, PI / 2];
      drum(m, s * 15, [3.9, 3.2], 8.3, 4.2, 0.62, ways);
    }
    curtain(m, -11.6, -4.3);
    curtain(m, 4.3, 11.6);
    // Flowers in stripes on the lawn in front.
    const row = (x0: number, x1: number, z: number, wide: number, f: Finish) =>
      m.sheet(
        round((x1 - x0) / 0.5),
        3,
        (u, v) => {
          const x = x0 + (x1 - x0) * u;
          const rim = v === 0 || v === 1 || u === 0 || u === 1;
          return [
            x,
            rim ? -0.25 : 0.24 + dice(round(x * 3), round(v * 9)) * 0.16,
            z + wide * (v - 0.5) - ((x * x) / 40) * 0.1,
          ];
        },
        f,
      );
    row(-17, 17, 18.4, 1.3, leaf("#efe9dc"));
    row(-5.5, 5.5, 16.6, 1.6, leaf("#a62a26"));
    row(-17, -7, 16.7, 1.1, leaf("#a62a26"));
    row(7, 17, 16.7, 1.1, leaf("#a62a26"));
    // Tall banners on white blocks.
    for (const x of [-24, -15, 15, 24]) {
      m.box([x, -0.4, 14], [1, 0.9, 1], paint("#eceae4"));
      m.bar(
        [
          [x, 0, 14],
          [x, 5.6, 14],
        ],
        0.05,
        metal("#d8dadb"),
        5,
      );
      m.box([x + 0.55, 1.5, 14], [0.95, 4, 0.03], paint("#cf4a5c"));
    }
  });
  const group = m.build();
  const words = lettering("#VISITHATTA", 27, "#f4f3ee");
  words.position.set(-11.5, 1.15, 0);
  words.rotation.y = -PI / 2;
  group.add(words);
  return group;
}

// ----- the white letters on the mountain -----

/** Middle of the ledge the letters stand on. */
export const LETTERS = [88382, 43273] as const;
const TALL = 15;

type Quad = [Point, Point, Point, Point];

/** Letters as slanted panels: bottom left, bottom right, top right, top left. */
const PANELS: Record<string, { wide: number; quads: Quad[] }> = {
  H: {
    wide: 10,
    quads: [
      [
        [-5, 0],
        [-1.7, 0],
        [-1.7, TALL],
        [-5, TALL],
      ],
      [
        [1.7, 0],
        [5, 0],
        [5, TALL],
        [1.7, TALL],
      ],
      [
        [-1.7, 6],
        [1.7, 6],
        [1.7, 9],
        [-1.7, 9],
      ],
    ],
  },
  A: {
    wide: 11,
    quads: [
      [
        [-5.5, 0],
        [-2.3, 0],
        [0, 10.4],
        [-3.1, 10.4],
      ],
      [
        [2.3, 0],
        [5.5, 0],
        [3.1, 10.4],
        [0, 10.4],
      ],
      [
        [-3.1, 10.4],
        [3.1, 10.4],
        [2, TALL],
        [-2, TALL],
      ],
      [
        [-1.6, 3.2],
        [1.6, 3.2],
        [1, 5.9],
        [-1, 5.9],
      ],
    ],
  },
  T: {
    wide: 10,
    quads: [
      [
        [-1.8, 0],
        [1.8, 0],
        [1.8, 11.8],
        [-1.8, 11.8],
      ],
      [
        [-5, 11.8],
        [5, 11.8],
        [5, TALL],
        [-5, TALL],
      ],
    ],
  },
};

export function hattaLetters() {
  const m = new Model(300);
  const skin = lamp("#fbfbf8", 0.8);
  const seam = paint("#b9bcbc");
  const frame = metal("#a9adaf", 0.3);
  // The front looks north-west, down to the town. Ground below each letter:
  const places: [string, number, number][] = [
    ["H", -25.5, -1.5],
    ["A", -13.2, 0.5],
    ["T", -0.4, 0],
    ["T", 11.8, 0],
    ["A", 24.6, 4],
  ];
  const lift = 4.6;
  m.at(0, 0, 0, PI + (20 * PI) / 180, () => {
    for (const [letter, x, ground] of places) {
      const { wide, quads } = PANELS[letter];
      for (const [a, b, c, d] of quads) {
        m.sheet(
          1,
          1,
          (u, v) => {
            const [p, q] = v ? [d, c] : [a, b];
            return [x + p[0] + (q[0] - p[0]) * u, lift + p[1], 0.1];
          },
          skin,
        );
        // The panels are ribbed from top to bottom.
        m.fine = true;
        const ribs = round((b[0] - a[0]) / 0.45);
        for (let k = 1; k < ribs; k++) {
          const [low, high] = [a, d].map((p, i): Vec => {
            const q = i ? c : b;
            return [x + mix(p[0], q[0], k / ribs), lift + p[1], 0.13];
          });
          m.sheet(
            1,
            1,
            (u, v) => {
              const p = v ? high : low;
              return [p[0] + (u - 0.5) * 0.07, p[1], p[2]];
            },
            seam,
          );
        }
        m.fine = false;
      }
      // Lattice frame behind, as wide as the letter, down to the rock.
      const half = wide / 2;
      const foot = ground - 3 - lift;
      const cols = [-half, -half / 3, half / 3, half];
      const bar = (p: Vec, q: Vec, r: number) =>
        m.bar(
          [
            [x + p[0], lift + p[1], p[2]],
            [x + q[0], lift + q[1], q[2]],
          ],
          r,
          frame,
          4,
        );
      for (const z of [-0.25, -3.2])
        for (const c of cols) bar([c, foot, z], [c, TALL, z], 0.11);
      for (let k = 0; k <= 6; k++) {
        const y = -2.2 + (k * (TALL + 2.1)) / 6;
        for (const z of [-0.25, -3.2]) bar([-half, y, z], [half, y, z], 0.07);
        for (const c of [-half, half]) {
          bar([c, y, -0.25], [c, y, -3.2], 0.06);
          if (k) {
            const under = y - (TALL + 2.1) / 6;
            const flip = k % 2 ? [-0.25, -3.2] : [-3.2, -0.25];
            bar([c, under, flip[0]], [c, y, flip[1]], 0.06);
          }
        }
        if (k) {
          const under = y - (TALL + 2.1) / 6;
          m.fine = true;
          for (let c = 1; c < 4; c++) {
            const [p, q] = k % 2 ? [c - 1, c] : [c, c - 1];
            bar([cols[p], under, -3.2], [cols[q], y, -3.2], 0.05);
          }
          m.fine = false;
        }
      }
      // A rail with floodlights at the feet.
      bar([-half - 0.8, -1.2, 1.6], [half + 0.8, -1.2, 1.6], 0.09);
      for (const c of [-half, 0, half]) {
        bar([c, foot, 1.6], [c, -1.2, 1.6], 0.08);
        m.box(
          [x + c, lift - 1.15, 1.6],
          [0.5, 0.35, 0.3],
          lamp("#cfd4d6", 0.8),
        );
      }
    }
  });
  return m.build();
}

// ----- the dam -----

/** On the crest of the dam; all numbers below are measured from here. */
export const DAM = [84924.2, 45548.4] as const;

/** Metres to the right of the crest road, towards the lake. */
const OFF = [-72, -60, -48, -36, -24, -12, 0, 12, 24, 36, 48, 60];
/**
 * Every 15 m along the crest: x, z, distance to the shore, and the height of
 * the ground at each of OFF in decimetres.
 */
// biome-ignore format: a table of heights
const CREST = [[-62,-151,30,22,43,64,88,105,102,100,97,90,83,76,61],[-59,-136,33,7,27,47,67,71,75,78,67,56,48,33,1],[-55,-122,35,-9,10,30,50,59,62,56,38,24,11,-23,-57],[-50,-108,37,-30,-11,9,30,46,47,29,12,-5,-32,-57,-83],[-46,-94,39,-50,-31,-10,11,31,23,13,3,-16,-44,-70,-96],[-41,-79,40,-68,-49,-26,-1,21,26,16,4,-26,-56,-82,-111],[-36,-65,42,-85,-56,-32,-8,11,29,19,-4,-35,-65,-94,-123],[-30,-51,44,-96,-63,-39,-17,1,19,18,-12,-40,-68,-103,-131],[-25,-37,45,-104,-71,-44,-26,-7,19,16,-12,-40,-73,-108,-141],[-18,-24,44,-111,-80,-52,-27,-1,22,10,-8,-36,-71,-107,-147],[-9,-12,45,-124,-91,-51,-23,3,17,4,-8,-31,-72,-114,-150],[0,0,44,-135,-92,-53,-23,4,13,0,-11,-35,-74,-116,-149],[10,11,42,-136,-93,-56,-26,4,10,0,-11,-38,-77,-115,-148],[21,22,42,-142,-100,-63,-33,-1,12,0,-10,-36,-74,-115,-151],[32,31,44,-147,-106,-69,-39,-2,15,4,-8,-31,-72,-114,-151],[44,40,43,-155,-117,-80,-43,-6,20,9,-3,-27,-67,-109,-149],[57,48,43,-165,-127,-81,-50,-13,24,15,-3,-22,-61,-101,-142],[70,56,43,-178,-134,-82,-44,-14,16,17,-3,-22,-56,-96,-134],[82,64,43,-188,-135,-82,-39,-8,19,21,-3,-23,-50,-89,-125],[95,72,43,-177,-135,-84,-33,-3,15,30,6,-18,-44,-80,-117],[108,80,43,-156,-113,-71,-30,-7,12,30,14,-10,-42,-75,-109],[120,88,43,-137,-92,-50,-15,3,10,27,23,-7,-40,-73,-107],[133,96,43,-118,-71,-33,-3,22,29,36,28,-5,-38,-72,-105]];
/** The steps that climb to the crest: x, z and height in decimetres. */
// biome-ignore format: a table of heights
const STEPS = [[103,-123,-227],[95,-120,-212],[87,-118,-198],[79,-117,-182],[72,-116,-164],[64,-116,-144],[56,-115,-125],[48,-116,-106],[40,-118,-86],[33,-122,-67],[26,-126,-47],[20,-131,-30],[13,-135,-13],[5,-138,4],[-2,-140,21],[-10,-143,38],[-18,-145,54],[-25,-147,70],[-33,-149,78],[-41,-151,89]];

const ROCKS = [
  heap("#b3a18c", "#917f6d", 0.55),
  heap("#a8957f", "#9c8974", 0.55),
];
const GREEN = paint("#2f5f47");
const PARAPET = paved("#b9ab95", 0.9, 0.3);
const CONCRETE = paint("#c3bcae");

/** Point of the crest `k` stations along and `off` metres towards the lake. */
function crest(k: number, off: number): Vec {
  const n = CREST.length - 1;
  const i = min(Math.floor(k), n - 1);
  const t = k - i;
  const way = (j: number): Point => {
    const [a, b] = [CREST[max(j - 1, 0)], CREST[min(j + 1, n)]];
    const l = hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  const [p, q] = [CREST[i], CREST[i + 1]];
  const [u, v] = [way(i), way(i + 1)];
  const o = min(max((off - OFF[0]) / 12, 0), OFF.length - 1.001);
  const c = Math.floor(o);
  const high = (row: number[]) => mix(row[3 + c], row[4 + c], o - c) / 10;
  return [
    mix(p[0], q[0], t) + mix(u[0], v[0], t) * off,
    mix(high(p), high(q), t),
    mix(p[1], q[1], t) + mix(u[1], v[1], t) * off,
  ];
}

const shore = (k: number) => {
  const i = min(Math.floor(k), CREST.length - 2);
  return mix(CREST[i][2], CREST[i + 1][2], k - i);
};

/** Green tubes on posts along a path. */
function handrail(m: Model, path: Vec[], foot: number, tubes: number[]) {
  for (const y of tubes)
    m.run(
      path,
      [
        [0.03, foot + y - 0.035],
        [0.03, foot + y + 0.035],
        [-0.03, foot + y + 0.035],
        [-0.03, foot + y - 0.035],
      ],
      GREEN,
    );
  const top = tubes[tubes.length - 1];
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = hypot(b[0] - a[0], b[2] - a[2]);
    const turn = Math.atan2(a[2] - b[2], b[0] - a[0]);
    for (let s = 0; s < l; s += 2.1) {
      const t = s / l;
      m.blade(
        [mix(a[0], b[0], t), mix(a[1], b[1], t) + foot, mix(a[2], b[2], t)],
        0.08,
        top + 0.03,
        turn,
        GREEN,
      );
    }
  }
}

export function hattaDam() {
  const m = new Model(420);
  const last = CREST.length - 1;
  const bank = (from: number, to: (k: number) => number, seed: number) => {
    const [cols, rows] = [116, abs(to(8) - from) > 50 ? 23 : 14];
    rubble(
      m,
      cols,
      rows,
      (i, j) => {
        const [a, b] = [dice(i + seed, j), dice(j + seed, i + 31)];
        const inner = j > 0 && j < rows;
        const k = min(max(((i + (a - 0.5) * 0.8) / cols) * last, 0), last);
        const v = (j + (inner ? (b - 0.5) * 0.8 : 0)) / rows;
        const [x, y, z] = crest(k, mix(from, to(k), v));
        return [x, y + (inner ? 0.2 + dice(i, j + seed) * 0.7 : -0.3), z];
      },
      ROCKS,
    );
  };
  bank(5.6, (k) => shore(k) + 3, 5);
  bank(-5.6, () => -71, 90);
  // A stone parapet and a green fence on both sides of the road.
  for (const side of [-1, 1]) {
    const path = Array.from({ length: last * 2 - 1 }, (_, i): Vec => {
      const k = 1 + i / 2;
      const [x, , z] = crest(k, side * 5);
      return [x, crest(k, 0)[1], z];
    });
    m.run(
      path,
      [
        [0.25, -1.2],
        [0.25, 0.55],
        [-0.25, 0.55],
        [-0.25, -1.2],
      ],
      PARAPET,
    );
    m.fine = true;
    handrail(m, path, 0.5, [0.15, 0.45, 0.75]);
    m.fine = false;
  }
  // Solar lamps lean over the road.
  for (let k = 2; k < last; k += 2.4) {
    const [x, , z] = crest(k, 4.4);
    const [px, , pz] = crest(k, 2.6);
    const y = crest(k, 0)[1];
    const dark = paint("#2e3236");
    m.bar(
      [
        [x, y - 0.3, z],
        [x, y + 5.2, z],
      ],
      0.07,
      dark,
      6,
    );
    m.bar(
      [
        [x, y + 4.4, z],
        [px, y + 4.9, pz],
      ],
      0.045,
      dark,
      5,
    );
    m.box([px, y + 4.86, pz], [0.5, 0.1, 0.3], lamp("#e9eef0", 0.9));
    m.box([x, y + 5.2, z], [1.7, 0.06, 1.1], metal("#28364a"), 0.6, 0.45);
  }
  // Concrete steps from the road at the foot, with a green rail on one side.
  m.fine = true;
  for (let i = 1; i < STEPS.length; i++) {
    const [a, b] = [STEPS[i - 1], STEPS[i]];
    const l = hypot(b[0] - a[0], b[1] - a[1]);
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    const n = max(round(abs(b[2] - a[2]) / 1.7), 3);
    for (let s = 0; s < n; s++) {
      const t = (s + 0.5) / n;
      m.box(
        [
          mix(a[0], b[0], t),
          mix(a[2], b[2], t) / 10 - 0.14,
          mix(a[1], b[1], t),
        ],
        [l / n - 0.06, 0.32, 2],
        CONCRETE,
        turn,
      );
    }
  }
  handrail(
    m,
    STEPS.map(([x, z, y], i): Vec => {
      const [a, b] = [
        STEPS[max(i - 1, 0)],
        STEPS[min(i + 1, STEPS.length - 1)],
      ];
      const l = hypot(b[0] - a[0], b[1] - a[1]);
      const w = 1.1;
      return [x + ((b[1] - a[1]) / l) * w, y / 10, z - ((b[0] - a[0]) / l) * w];
    }),
    0,
    [0.4, 0.75, 1.1],
  );
  m.fine = false;
  return m.build();
}

// ----- the floating dock -----

/** On the lake beside the dock; the model floats on the level found there. */
export const DOCK = [84765, 45475] as const;

// biome-ignore format: a table of coordinates
const DECKS: Point[][] = [[[16.2,-29.9],[12.3,-33.6],[-25.3,4.9],[-29.7,0.7],[-26.8,-2.2],[-33.4,-8.7],[-40.2,-1.7],[-36.1,2.4],[-52.8,19.6],[-45.6,26.4],[-57.3,38.4],[-33,60.7],[-18.2,46.1],[-29.8,35],[-27.4,32.5],[-24.8,34.9],[-22.8,32.8],[-33.5,22.5],[-32,21],[-21.2,31.3],[-20,30.1],[-30.4,20],[-29,18.6],[-18.6,28.6],[-17,26.9],[-27.7,16.6],[-26.7,15.5],[-16,25.8],[-14.4,24.3],[-25.2,13.9],[-23.8,12.4],[-12.8,23],[-11,21.2],[-21.8,10.8],[-20.7,9.7],[-10.1,19.9],[-8.5,18.2],[-19.5,7.7],[-18.4,6.5],[-7.3,17.1],[-5.6,15.3],[-16.6,4.7],[-15.3,3.3],[-4.4,13.8],[23.2,-14.6],[36.7,-1.7],[41,-6],[18.7,-27.5],[26.8,-36.2],[49.8,-15.1],[51.9,-17.3],[26.4,-40.8]]];

export function hattaDock() {
  const m = new Model(500);
  const orange = paint("#d9622b");
  const white = paved("#eceae5", 1, 1);
  for (const ring of DECKS) {
    const rim = grow(ring, 0.12);
    m.solid(rim, -1.4, 0.5, orange, orange);
    m.solid(ring, 0.4, 0.62, paint("#eceae5"), white);
  }
  // The white canopy at the far end.
  m.at(-38, 0.6, 40, 0.78, () => {
    m.box([0, 2.7, 0], [9, 0.16, 5], paint("#f2f1ed"));
    for (const x of [-4.2, 4.2])
      for (const z of [-2.2, 2.2])
        m.box([x, 0, z], [0.14, 2.7, 0.14], metal("#c9cccd"));
  });
  return m.build();
}
