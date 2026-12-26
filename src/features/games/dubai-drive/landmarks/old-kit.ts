// Parts of which old Dubai is built: walls that carry windows, niches and
// doors, courtyard houses, wind towers, ground that follows the terrain, and
// raised letters. Sizes are judged by eye from street frames.
import * as THREE from "three";
import {
  type Finish,
  grow,
  type Model,
  metal,
  oval,
  paint,
  paved,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { groundAt } from "./old-ground";
import { plaster } from "./old-skin";

/** Middle of the plans of old Dubai in the world. */
export const OLD: Point = [2500, -7400];

export const DARK = paint("#33231b", 0.1);
export const WOOD = paint("#5a3826", 0.35);
export const POLE = paint("#5f4735", 0.3);
export const STEEL = metal("#a9adae", 0.3);
export const RED = paint("#c3161c", 0.35);
const DEEP = paint("#1f1712");
const PIERCED = weave("#dcc49e", "#5b4630", 0.17, 0.3);
const BROWN_NET = weave("#6a4230", "#2a1b14", 0.13, 0.2);
const CREAM = paint("#d9d3bf", 0.3);

/** One flat piece on a wall: two triangles, facing z. */
export const slab = (
  m: Model,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  look: Finish,
) =>
  m.sheet(
    1,
    1,
    (u, v): Vec => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z],
    look,
    [x1 - x0, y1 - y0],
  );

/** A plate with an arched head; `point` lifts its middle to a pointed arch. */
export function arched(
  m: Model,
  x: number,
  y: number,
  w: number,
  h: number,
  z: number,
  look: Finish,
  point = 0,
  steps = 6,
) {
  const r = w / 2;
  const spring = h - r - point;
  const p: Point[] = [
    [-r, 0],
    [r, 0],
  ];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI;
    p.push([
      Math.cos(a) * r,
      spring + Math.sin(a) * r + point * (1 - Math.abs(Math.cos(a))) ** 1.6,
    ]);
  }
  const s = new THREE.Shape(p.map(([a, b]) => new THREE.Vector2(a, b)));
  m.add(new THREE.ShapeGeometry(s).translate(x, y, z), look);
}

/** What stands on a wall: a kind, its middle from the left end, foot, size. */
export type Item = readonly [
  kind:
    | "bars"
    | "hole"
    | "niche"
    | "arch"
    | "net"
    | "mesh"
    | "door"
    | "gate"
    | "glass"
    | "red"
    | "box"
    | "spout"
    | "slot"
    | "lamp",
  x: number,
  y: number,
  w: number,
  h: number,
  /** How far it stands before the wall, over something else on it. */
  out?: number,
];

/** Shade in a recess, for walls of the given colour. */
export const shadeOf = (hex: string, k = 0.8) => {
  const v = Number.parseInt(hex.slice(1), 16);
  const c = [v >> 16, (v >> 8) & 255, v & 255].map((q) => Math.round(q * k));
  return `#${c.map((q) => q.toString(16).padStart(2, "0")).join("")}`;
};

/**
 * Heights of the flat pieces of one thing over its wall: far enough apart for a
 * graphics card to tell them at the end of their reach.
 */
const [Z1, Z2, Z3, Z4] = [0.025, 0.05, 0.075, 0.1];

/** Puts one thing on a wall whose face is z = 0. */
export function item(m: Model, [kind, x, y, w, h, out]: Item, tone: string) {
  if (out) {
    m.at(0, 0, out, 0, () => item(m, [kind, x, y, w, h], tone));
    return;
  }
  const [l, r] = [x - w / 2, x + w / 2];
  const back = paint(shadeOf(tone), 0.3);
  if (kind === "niche") {
    slab(m, l, r, y, y + h - 0.12, Z1, back);
    slab(m, l, r, y + h - 0.12, y + h, Z1, paint(shadeOf(tone, 0.5)));
  } else if (kind === "arch") {
    arched(m, x, y, w, h, Z1, back);
    m.box([x, y - 0.05, 0.05], [w + 0.1, 0.06, 0.12], paint(tone, 0.3));
  } else if (kind === "slot" || kind === "hole") {
    slab(m, l, r, y, y + h, Z1, kind === "hole" ? DEEP : back);
    if (kind === "slot")
      slab(m, l + 0.12, r - 0.1, y + 0.05, y + h - 0.22, Z2, DARK);
  } else if (kind === "bars") {
    // Shutters below, iron bars above, all in one dark frame.
    slab(m, l - 0.07, r + 0.07, y - 0.07, y + h + 0.07, Z1, WOOD);
    slab(m, l, r, y + h * 0.42, y + h, Z2, DEEP);
    slab(m, l, r, y, y + h * 0.42, Z2, WOOD);
    slab(m, l, r, y + h * 0.42, y + h * 0.47, Z4, WOOD);
    const n = Math.max(Math.round(w / 0.17), 3);
    for (let i = 1; i < n; i++) {
      const at = l + (w * i) / n;
      slab(m, at - 0.014, at + 0.014, y, y + h, Z3, DARK);
    }
  } else if (kind === "net" || kind === "mesh") {
    slab(m, l, r, y, y + h, Z1, kind === "net" ? PIERCED : BROWN_NET);
  } else if (kind === "glass") {
    slab(m, l - 0.09, r + 0.09, y - 0.09, y + h + 0.09, Z1, WOOD);
    slab(m, l, r, y, y + h, Z2, paint("#33424a", 0.25));
    for (const k of [1 / 3, 2 / 3])
      slab(m, l + w * k - 0.02, l + w * k + 0.02, y, y + h, Z3, WOOD);
  } else if (kind === "door" || kind === "gate") {
    const leaf = kind === "gate" ? paint("#4d2f21", 0.3) : WOOD;
    slab(m, l - 0.12, r + 0.12, y, y + h + 0.12, Z1, DARK);
    slab(m, l, r, y, y + h, Z2, leaf);
    for (const k of [0.2, 0.5, 0.8])
      slab(m, l, r, y + h * k - 0.035, y + h * k + 0.035, Z3, DARK);
    slab(m, x - 0.05, x + 0.05, y, y + h, Z4, DARK);
    m.box([x, y - 0.14, 0.22], [w + 0.5, 0.3, 0.38], CREAM);
  } else if (kind === "red") {
    m.box([x, y, 0.24], [w, h, 0.4], RED);
    slab(m, l, r, y + h * 0.49, y + h * 0.51, 0.47, DARK);
  } else if (kind === "box") m.box([x, y, 0.13], [w, h, 0.2], CREAM);
  else if (kind === "spout")
    m.box([x, y, 0.32], [w, h, 0.7], paint(shadeOf(tone, 0.66), 0.2), 0, 0.12);
  else {
    m.box([x, y, 0.17], [0.05, 0.05, 0.28], DARK);
    m.box([x, y - 0.42, 0.31], [w, h, w], paint("#2a2420"));
    m.box([x, y - 0.38, 0.31], [w * 0.7, h * 0.7, w * 1.2], LAMP_GLASS);
  }
}
const LAMP_GLASS: Finish = {
  color: [255, 205, 132, 4],
  tint: [255, 205, 132, 230],
  grid: [0, 0, 0, 0],
};

/** Runs `build` in front of a wall that goes left to right from a to b. */
export function against(
  m: Model,
  a: Point,
  b: Point,
  build: (long: number) => void,
) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  m.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => build(long));
}

const inside = ([x, z]: Point, ring: readonly Point[]) => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]];
    if (
      a[1] > z !== b[1] > z &&
      x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]
    )
      odd = !odd;
  }
  return odd;
};
/** Whether another of these houses stands right behind this wall. */
export const joined = (
  a: Point,
  b: Point,
  others: readonly (readonly Point[])[],
) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const p: Point = [
    (a[0] + b[0]) / 2 - ((b[1] - a[1]) / l) * 0.9,
    (a[1] + b[1]) / 2 + ((b[0] - a[0]) / l) * 0.9,
  ];
  return others.some((ring) => inside(p, ring));
};

/** The point at u, v between four corners. */
const mix = ([a, b, c, d]: readonly Point[], u: number, v: number): Point => [
  (a[0] * (1 - u) + b[0] * u) * (1 - v) + (d[0] * (1 - u) + c[0] * u) * v,
  (a[1] * (1 - u) + b[1] * u) * (1 - v) + (d[1] * (1 - u) + c[1] * u) * v,
];
const part = (
  four: readonly Point[],
  [u0, u1, v0, v1]: readonly [number, number, number, number],
): Point[] => [
  mix(four, u0, v0),
  mix(four, u1, v0),
  mix(four, u1, v1),
  mix(four, u0, v1),
];

export interface House {
  /** Corners in metres of the plan, anticlockwise from the south-west. */
  ring: readonly Point[];
  /** Top of its walls. */
  h: number;
  tone?: string;
  /** Which four corners carry the yard and the rooms, if not the first ones. */
  four?: readonly [number, number, number, number];
  /** Tops of single walls. */
  tops?: Readonly<Record<number, number>>;
  /** Yard between four of its corners (0, 1, 2, 3): from and to, both ways. */
  court?: readonly [number, number, number, number];
  /** Rooms on the roof between the same corners, and their tops. */
  high?: readonly (readonly [number, number, number, number, number])[];
  /** Metres of bare coral stone at the foot. */
  foot?: number;
  /** Wind towers: place between the corners, width and top. */
  towers?: readonly (readonly [number, number, number, number])[];
  /** What is known to stand on a wall; the others get a guess. */
  fronts?: Readonly<Record<number, readonly Item[]>>;
  /** Walls whose top runs in steps and carries no row of panels. */
  stepped?: readonly number[];
  /** Walls without anything on them. */
  blank?: readonly number[];
  /** How the walls end at the top: panels, arches, nets or nothing. */
  band?: "panels" | "arches" | "nets" | "none";
}

/** Tan of the plaster; neighbours differ a little. */
export const TONES = ["#cca88a", "#cfac8e", "#c6a284", "#cdaa89", "#c4a081"];
const ROOF = paint("#b9a88c", 0.1);
const YARD = paved("#b8a88f", 0.6, 0.6, 0.3);

/** A house round a yard, as deep as its walls are thick. */
export function house(
  m: Model,
  spec: House,
  seed: number,
  others: readonly (readonly Point[])[] = [],
) {
  const tone = spec.tone ?? TONES[seed % TONES.length];
  const wall = plaster(tone, { foot: spec.foot ?? 0, rough: 0.7 });
  const { h } = spec;
  // Neighbours share walls in the map; each stands a little inside its own.
  const ring = grow(
    spec.ring.map((p): Point => [...p]),
    -0.03 * (1 + (seed % 4)),
  );
  const key = spec.four ?? [0, 1, 2, 3];
  const four = key.map((k) => ring[k]);
  m.tower(
    [
      { y: -0.7, p: ring },
      { y: h, p: ring },
    ],
    wall,
    null,
  );
  const y = h - 0.65;
  const yard = spec.court && part(four, spec.court);
  if (yard) {
    // The roof runs round the yard; its inner walls look plain.
    const flat = (p: Point[]) => p.map(([a, b]) => new THREE.Vector2(a, b));
    const all = [...ring, ...yard];
    const faces = THREE.ShapeUtils.triangulateShape(flat(ring), [flat(yard)]);
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(
        new Float32Array(all.flatMap(([a, b]) => [a, y, b])),
        3,
      ),
    );
    g.setAttribute(
      "normal",
      new THREE.BufferAttribute(
        new Float32Array(all.flatMap(() => [0, 1, 0])),
        3,
      ),
    );
    g.setIndex(
      faces.flatMap(([a, b, c]) => {
        const [p, q, r] = [all[a], all[b], all[c]];
        const up =
          (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) < 0;
        return up ? [a, b, c] : [a, c, b];
      }),
    );
    m.add(g, ROOF);
    m.tower(
      [
        { y: 0.05, p: [...yard].reverse() },
        { y: y + 0.55, p: [...yard].reverse() },
      ],
      paint(tone, 0.3),
      null,
    );
    m.plate({ y: 0.42, p: yard }, YARD);
  } else m.plate({ y, p: ring }, ROOF);
  for (const [u0, u1, v0, v1, top] of spec.high ?? []) {
    // A hand further in than the walls below, so the two never share a plane.
    const p = grow(part(four, [u0, u1, v0, v1]), -0.05);
    m.tower(
      [
        { y: y - 0.02, p },
        { y: top, p },
      ],
      wall,
      null,
    );
    m.plate({ y: top - 0.5, p }, ROOF);
  }
  const turn = Math.atan2(four[0][1] - four[1][1], four[1][0] - four[0][0]);
  for (const [u, v, size, top] of spec.towers ?? []) {
    const [x, z] = mix(four, u, v);
    barjeel(m, x, z, size, h - 0.8, top, turn, tone);
  }
  /** Rooms over the whole length of a wall raise its top. */
  const topOf = (i: number) => {
    const known = spec.tops?.[i];
    if (known) return known;
    const k = key.indexOf(i);
    if (k < 0 || key[(k + 1) % 4] !== (i + 1) % ring.length) return h;
    const over = spec.high?.find(([u0, u1, v0, v1]) => {
      const [across, along] = [u0 < 0.03 && u1 > 0.97, v0 < 0.03 && v1 > 0.97];
      return [
        across && v0 < 0.03,
        along && u1 > 0.97,
        across && v1 > 0.97,
        along && u0 < 0.03,
      ][k];
    });
    return over?.[4] ?? h;
  };
  m.fine = true;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    if (spec.blank?.includes(i) || joined(a, b, others)) return;
    against(m, a, b, (long) => {
      if (long < 2.4) return;
      const top = topOf(i);
      const known = spec.fronts?.[i];
      const list = known ?? guess(long, top, seed * 7 + i * 3);
      for (const q of list) item(m, q, tone);
      const band = spec.band ?? BANDS[(seed + i) % 4];
      crown(m, long, top, spec.stepped?.includes(i) ? "none" : band, tone);
    });
  });
  m.fine = false;
}
const BANDS = ["panels", "none", "arches", "panels"] as const;

/** The upper edge of a wall. */
function crown(
  m: Model,
  long: number,
  h: number,
  band: NonNullable<House["band"]>,
  tone: string,
) {
  // The top of the wall is as thick as the wall.
  m.box(
    [long / 2, h - 0.02, -0.14],
    [long + 0.02, 0.1, 0.34],
    paint(tone, 0.3),
  );
  for (let x = 2.4; x < long - 1; x += 4.6)
    item(m, ["spout", x, h - 0.85, 0.16, 0.13], tone);
  if (band === "none") return;
  const pitch = band === "nets" ? 1.9 : 1.25;
  const n = Math.floor((long - 0.5) / pitch);
  const from = (long - n * pitch) / 2;
  for (let i = 0; i < n; i++) {
    const x = from + (i + 0.5) * pitch;
    const kind =
      band === "nets" ? "net" : band === "arches" ? "arch" : ("niche" as const);
    item(
      m,
      [kind, x, h - (band === "nets" ? 1.75 : 1.5), pitch - 0.34, 1.2],
      tone,
    );
  }
}

/** Small openings high up, a door and a few barred windows. */
function guess(long: number, h: number, seed: number): Item[] {
  const roll = (k: number) => {
    const v = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  const list: Item[] = [];
  const n = Math.floor(long / 3.6);
  const door = long > 6 && roll(1) < 0.6 ? Math.floor(roll(2) * n) : -1;
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * long + (roll(i + 5) - 0.5) * 0.9;
    const k = roll(i + 20);
    if (i === door) list.push(["door", x, 0.2, 1.25, 2.35]);
    else if (k < 0.34) list.push(["bars", x, 0.75, 0.85, 1.75]);
    else if (k < 0.6) list.push(["hole", x, 2.65, 0.45, 0.6]);
    else if (k < 0.68) list.push(["box", x, 1, 0.5, 1.1]);
    if (h > 6.6 && k > 0.4) list.push(["bars", x, 3.95, 0.75, 1.15]);
  }
  return list;
}

/** Wind tower: tall panels below, two or three arched slots on every side. */
export function barjeel(
  m: Model,
  x: number,
  z: number,
  size: number,
  y0: number,
  top: number,
  turn: number,
  tone = TONES[0],
) {
  const wall = plaster(tone, { rough: 0.45 });
  const back = paint(shadeOf(tone, 0.82), 0.2);
  const w = size;
  const open = top - Math.min((top - y0) * 0.5, 3.6);
  m.at(x, 0, z, turn, () => {
    m.box([0, y0, 0], [w, open - y0, w], wall);
    m.box([0, open, 0], [w * 0.72, top - open - 0.3, w * 0.72], DEEP);
    m.box([0, top - 0.75, 0], [w, 0.75, w], wall);
    const c = w * 0.44;
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      m.box([a * c, open, b * c], [w * 0.12, top - open - 0.7, w * 0.12], wall);
    m.fine = true;
    m.box([0, top - 0.14, 0], [w * 1.08, 0.16, w * 1.08], wall);
    m.box([0, open - 0.1, 0], [w * 1.05, 0.2, w * 1.05], wall);
    for (let k = 0; k < 4; k++)
      m.at(0, 0, 0, (k * Math.PI) / 2, () => {
        for (const s of [-1, 0, 1]) {
          if (s)
            m.box(
              [s * w * 0.148, open, w * 0.44],
              [w * 0.055, top - open - 0.7, w * 0.12],
              wall,
            );
          // Lobes close each slot at its head.
          for (const e of [-1, 1])
            m.box(
              [s * w * 0.295 + e * w * 0.095, top - 1.25, w * 0.45],
              [w * 0.09, 0.55, w * 0.06],
              wall,
              0,
              0,
            );
          slab(
            m,
            s * w * 0.31 - w * 0.12,
            s * w * 0.31 + w * 0.12,
            Math.max(y0 + 0.5, open - 3.4),
            open - 0.45,
            w * 0.5 + Z2,
            back,
          );
        }
      });
    for (const [y, from] of [
      [open + 0.35, 0],
      [top - 1.3, 0],
      [open - 1.9, 0],
    ])
      for (const s of [-0.3, 0.3]) {
        m.box([s * w, y + from, 0], [0.1, 0.1, w * 1.42], POLE);
        m.box([0, y + from, s * w], [w * 1.42, 0.1, 0.1], POLE);
      }
    m.fine = false;
  });
}

const cut = (p: Point[], [a, b, c]: Vec) => {
  // Keeps what lies where a x + b z is at most c.
  const out: Point[] = [];
  p.forEach((q, i) => {
    const r = p[(i + 1) % p.length];
    const [d, e] = [a * q[0] + b * q[1] - c, a * r[0] + b * r[1] - c];
    if (d <= 0) out.push(q);
    if (d * e < 0) {
      const t = d / (d - e);
      out.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]);
    }
  });
  return out;
};

/**
 * Ground in the shape of `ring`, metres of the plan, `y` above the terrain. It
 * is cut where the terrain bends, so `lay` brings it down without a gap.
 */
export function carpet(
  m: Model,
  ring: readonly Point[],
  [x0, z0]: Point,
  y: number,
  look: Finish,
) {
  const world = ring.map(([x, z]): Point => [OLD[0] + x, OLD[1] + z]);
  const xs = world.map((p) => p[0]);
  const zs = world.map((p) => p[1]);
  const from = (v: number[]) => Math.floor(Math.min(...v) / 50) * 50;
  for (let x = from(xs); x < Math.max(...xs); x += 50)
    for (let z = from(zs); z < Math.max(...zs); z += 50) {
      let cell = world;
      for (const side of [
        [-1, 0, -x],
        [1, 0, x + 50],
        [0, -1, -z],
        [0, 1, z + 50],
      ] as Vec[])
        cell = cut(cell, side);
      for (const s of [1, -1]) {
        const p = cut(cell, [s, -s, s * (x - z)]).map(
          ([a, b]): Point => [a - x0, b - z0],
        );
        if (p.length > 2) m.plate({ y, p }, look);
      }
    }
}

/** Metres above the ground of the model's own place, for things far from it. */
export const level = ([x, z]: Point, [x0, z0]: Point) =>
  groundAt(OLD[0] + x, OLD[1] + z) - groundAt(x0, z0);

/** Bench of slats with a back; it looks along z. */
export function bench(
  m: Model,
  x: number,
  z: number,
  turn: number,
  look: Finish,
  long = 1.7,
) {
  m.at(x, 0.24, z, turn, () => {
    m.box([0, 0.4, 0], [long, 0.07, 0.5], look);
    m.box([0, 0.62, -0.25], [long, 0.3, 0.05], look);
    for (const s of [-1, 1]) {
      m.box([(s * long) / 2, 0, 0.2], [0.08, 0.66, 0.08], look);
      m.box([(s * long) / 2, 0, -0.25], [0.08, 1.02, 0.08], look);
      m.box([(s * long) / 2, 0.62, 0], [0.09, 0.06, 0.5], look);
    }
  });
}

/** Tub of clay or plastic with something green in it. */
export function tub(
  m: Model,
  x: number,
  z: number,
  r: number,
  h: number,
  look: Finish,
  green: Finish,
  tall = 0.8,
) {
  const ring = (y: number, k: number, n = 8) => ({
    y,
    p: oval(r * k, r * k, n, x).map(([a, b]): Point => [x + a, z + b]),
  });
  m.tower([ring(0, 0.72), ring(0.14 + h, 1)], look, null);
  m.tower(
    [
      ring(h + 0.08, 0.7, 7),
      ring(h + 0.1 + tall * 0.3, 1.25, 7),
      ring(h + 0.1 + tall * 0.72, 1.15, 7),
      ring(h + 0.1 + tall, 0.4, 7),
    ],
    green,
    green,
  );
}
