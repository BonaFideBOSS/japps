// Building blocks for the towers round the northern basin of Dubai Marina.
// Plans are in metres from the origin of the Marina, x east and z south, wound
// so that every wall runs from left to right as seen from outside. A wall is
// worked on as seen from its front: x to the right, y up, z towards the viewer.

import type * as THREE from "three";
import {
  type Finish,
  facade,
  grow,
  lamp,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { boxy, Faces, name, panel, wall } from "./jlt-kit";
import type { Point } from "./kit";
import { Street } from "./street-kit";
import { type LetterLook, letters, widthOf } from "./street-signs";

/** World position of the origin of all plans. */
export const MARINA: Point = [-13600, 13200];

/** One stripe of a front, from its foot to its top. */
export interface Strip {
  /** Share of the width; the shares of a front need not add up to one. */
  w: number;
  f: Finish;
  /** Metres it stands in front of the plan, or behind it. */
  z?: number;
  /** Metres the middle swells out. */
  bow?: number;
}

export interface Side {
  /** Middle of the wall. */
  x: number;
  z: number;
  turn: number;
  w: number;
  /** Compass heading it looks towards. */
  heading: number;
}

/** The walls of a plan in its own order. */
export const sides = (ring: Point[]): Side[] =>
  ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const n: Point = [(a[1] - b[1]) / w, (b[0] - a[0]) / w];
    return {
      x: (a[0] + b[0]) / 2,
      z: (a[1] + b[1]) / 2,
      turn: Math.atan2(n[0], n[1]),
      w,
      heading: ((Math.atan2(n[0], -n[1]) * 180) / Math.PI + 360) % 360,
    };
  });

const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

/** Walls in their order, starting with the one that looks towards `heading`. */
export function from(ring: Point[], heading: number): Side[] {
  const all = sides(ring);
  let best = 0;
  all.forEach((s, i) => {
    if (apart(s.heading, heading) < apart(all[best].heading, heading)) best = i;
  });
  return all.map((_, i) => all[(best + i) % all.length]);
}

/** Work on one wall: the plan lies at z = 0, x runs from -w / 2 to w / 2. */
export const on = (m: Model, s: Side, build: () => void) =>
  m.at(s.x, 0, s.z, s.turn, build);

/** The same with the turn taken from a point of the plan. */
export const place = ({ x, z, turn }: Side, [u, v]: Point): Point => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return [x + u * c + v * s, z - u * s + v * c];
};

/** Windows that fill a stripe with whole panes. */
export function fit(f: Finish, wide: number): Finish {
  if (f.color[3] !== 2) return f;
  const pane = f.grid[0] / 20;
  const n = Math.max(1, Math.round(wide / pane));
  const [, h, band, pier] = f.grid;
  return {
    ...f,
    grid: [Math.min(255, Math.round((wide / n) * 20)), h, band, pier],
  };
}

/** Plan of a stripe, from its left end to its right end. */
export const swell = (
  x0: number,
  x1: number,
  z: number,
  out: number,
  steps = 8,
): Point[] =>
  out
    ? Array.from({ length: steps + 1 }, (_, i): Point => {
        const t = (i / steps) * 2 - 1;
        return [x0 + ((x1 - x0) * i) / steps, z + out * (1 - t * t)];
      })
    : [
        [x0, z],
        [x1, z],
      ];

/** Where the stripes of a front w metres wide begin and end. */
export function cuts(w: number, strips: Strip[]) {
  const all = strips.reduce((s, p) => s + p.w, 0);
  let at = -w / 2;
  return strips.map((p): [number, number] => {
    const x0 = at;
    at += (p.w / all) * w;
    return [x0, at];
  });
}

/** One front of stripes, with the reveals between them; returns its plan. */
export function front(
  m: Model,
  w: number,
  y0: number,
  y1: number,
  strips: Strip[],
  trim: Finish,
): Point[] {
  const plan: Point[] = [];
  const edges = new Faces();
  let last = 0;
  const step = (x: number, z0: number, z1: number) => {
    if (Math.abs(z1 - z0) < 0.02) return;
    edges.band(
      [
        [x, z0],
        [x, z1],
      ],
      y0,
      y1,
    );
  };
  const at = cuts(w, strips);
  strips.forEach(({ f, z = 0, bow = 0 }, i) => {
    const [x0, x1] = at[i];
    step(x0, last, z);
    const path = swell(x0, x1, z, bow);
    wall(m, path, y0, y1, fit(f, x1 - x0));
    plan.push(...path);
    last = z;
  });
  step(w / 2, last, 0);
  edges.into(m, trim);
  return plan;
}

/**
 * Walls of stripes round a plan from y0 to y1 with a lid. The fronts are listed
 * from the wall looking towards `heading`, repeating when there are fewer.
 */
export function body(
  m: Model,
  ring: Point[],
  y0: number,
  y1: number,
  fronts: Strip[][],
  trim: Finish,
  lid: Finish | null = trim,
  heading = 310,
) {
  const plan: Point[] = [];
  from(ring, heading).forEach((s, i) => {
    on(m, s, () => {
      for (const p of front(m, s.w, y0, y1, fronts[i % fronts.length], trim)) {
        const q = place(s, p);
        const l = plan[plan.length - 1];
        if (!l || Math.hypot(l[0] - q[0], l[1] - q[1]) > 0.05) plan.push(q);
      }
    });
  });
  if (lid) m.plate({ y: y1, p: plan }, lid);
  return plan;
}

/** The usual walls for storeys of one height. */
export const looks = (storey: number) => ({
  /** Panes of glass between thin frames. */
  glass: (glass: string, frame: string, pane = 1.5, band = 0.1) =>
    facade(frame, glass, { pane, storey, band, pier: 0.05, depth: 0.08 }),
  /** Unbroken bands of wall and glass. */
  ribbon: (wall: string, glass: string, band = 0.42, pane = 3) =>
    facade(wall, glass, { pane, storey, band, pier: 0.03, depth: 0.12 }),
  /** Single windows in a wall. */
  punch: (wall: string, glass: string, pane = 3.4, pier = 0.5, band = 0.45) =>
    facade(wall, glass, { pane, storey, band, pier, depth: 0.25 }),
  /** Balconies set back behind their parapets. */
  deep: (wall: string, dark: string, band = 0.3, pane = 5, pier = 0.05) =>
    facade(wall, dark, { pane, storey, band, pier, depth: 1.3 }),
});

/** Plain wall with panel joints too fine to see from afar. */
export const plain = (hex: string, glow = 0.1) => paint(hex, glow);

/**
 * Balconies one above the other on the wall at z: slabs with a railing. `out`
 * is their depth, `rail` a finish for glass or bars; a solid parapet has none.
 */
export function balconies(
  slab: Faces,
  rail: Faces | null,
  path: Point[],
  ys: number[],
  { thick = 0.28, high = 1.05 }: { thick?: number; high?: number } = {},
) {
  for (const y of ys) {
    slab.slab(path, y - thick, rail ? y : y + high, true, y);
    if (rail) rail.band(path, y + 0.04, y + high);
  }
}

/** Heights of floors from a foot upwards. */
export const floors = (y0: number, storey: number, n: number, first = 0) =>
  Array.from(
    { length: Math.max(0, n - first) },
    (_, i) => y0 + (i + first) * storey,
  );

/** An open frame of square bars, x0 to x1 and y0 to y1, standing z0 to z1. */
export function hoop(
  f: Faces,
  [x0, x1]: Point,
  [y0, y1]: Point,
  [z0, z1]: Point,
  t: number,
) {
  const face = (a: Point, b: Point, c: Point, d: Point) => {
    const v = ([x, y]: Point): Vec => [x, y, z1];
    f.quad(v(a), v(b), v(c), v(d));
  };
  const [o, i]: Point[][] = [
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    [
      [x0 + t, y0 + t],
      [x1 - t, y0 + t],
      [x1 - t, y1 - t],
      [x0 + t, y1 - t],
    ],
  ];
  for (let k = 0; k < 4; k++) {
    const n = (k + 1) % 4;
    face(o[k], o[n], i[n], i[k]);
    f.quad(
      [...o[k], z1] as Vec,
      [...o[k], z0] as Vec,
      [...o[n], z0] as Vec,
      [...o[n], z1] as Vec,
    );
    f.quad(
      [...i[n], z1] as Vec,
      [...i[n], z0] as Vec,
      [...i[k], z0] as Vec,
      [...i[k], z1] as Vec,
    );
  }
  return f;
}

/** A box from corner to corner without its back. */
export function block(
  f: Faces,
  [x0, x1]: Point,
  [y0, y1]: Point,
  [z0, z1]: Point,
) {
  return f.slab(boxy(x0, x1, z1 - z0, z0), y0, y1, true);
}

/** Shop glass that is lit after dark. */
export const shop = (frame = "#2b2f31", glass = "#55666c") =>
  facade(frame, glass, {
    pane: 2.6,
    storey: 4.55,
    band: 0.05,
    pier: 0.05,
    depth: 0.25,
  });

export const steel = () => metal("#a9aeb1");

/** Models of one neighbourhood that share their names and lights. */
export function finished(m: Model, ...more: THREE.Object3D[]) {
  const group = m.build();
  if (more.length) group.add(...more);
  return group;
}

/**
 * Part of a wall whose plan changes with height: corners `first` to `last` of
 * the ring that `at` gives. Whole panes keep their number and grow narrower.
 */
export function veil(
  m: Model,
  at: (y: number) => Point[],
  ys: number[],
  [first, last]: [number, number],
  f: Finish,
) {
  const foot = at(ys[0]);
  const rings = ys.map(at);
  const n = foot.length;
  let wide = 0;
  for (let i = first; i < last; i++) {
    const [a, b] = [foot[i % n], foot[(i + 1) % n]];
    wide += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  const high = ys[ys.length - 1] - ys[0];
  return m.sheet(
    last - first,
    ys.length - 1,
    (u, v): Vec => {
      const k = Math.round(v * (ys.length - 1));
      const [x, z] = rings[k][(first + Math.round(u * (last - first))) % n];
      return [x, ys[k], z];
    },
    fit(f, wide),
    [wide, high],
  );
}

/** From one height to another in about equal steps. */
export const climb = (y0: number, y1: number, step: number) => {
  const n = Math.max(1, Math.round((y1 - y0) / step));
  return Array.from({ length: n + 1 }, (_, i) => y0 + ((y1 - y0) * i) / n);
};

/** Models that stand together, built in the metres of the Marina. */
export function group(
  [x, z]: Point,
  reach: number,
  build: (m: Model, signs: THREE.Object3D[]) => void,
) {
  const m = new Street(reach);
  const signs: THREE.Object3D[] = [];
  m.at(-x, 0, -z, 0, () => build(m, signs));
  const all = m.build();
  for (const s of signs) {
    s.position.x -= x;
    s.position.z -= z;
    all.add(s);
  }
  return all;
}

/** Letters on a wall, x metres from its middle and their middle at y. */
export const words = (
  text: string,
  wide: number,
  color: string,
  s: Side,
  x: number,
  y: number,
  out = 0.3,
  /** Small names go early: 30 m of distance for each metre of width. */
  more: number | LetterLook = Math.min(1100, wide * 30),
) => {
  const [u, v] = place(s, [x, out]);
  const reach = typeof more === "number" ? more : undefined;
  return name(text, wide, color, [[[u, y, v], s.turn]], { reach });
};

export type Sign = Parameters<typeof words>;

const isDark = (hex: string) => {
  const v = Number.parseInt(hex.slice(1), 16);
  return (v >> 16) * 0.3 + ((v >> 8) & 255) * 0.6 + (v & 255) * 0.1 < 128;
};

/**
 * The same name in raised letters that go into the model itself: pale ones
 * shine after dark, dark ones stand before a glow.
 */
export function inscribe(
  m: Model,
  [text, wide, color, s, x, y, out = 0.3, more]: Sign,
) {
  const look = typeof more === "object" ? more : {};
  const [u, v] = place(s, [x, out]);
  const dark = isDark(color);
  letters(m, text, [u, y, v], s.turn, {
    high: wide / widthOf(text, { ...look, high: 1 }),
    wide,
    color,
    deep: Math.min(0.18, wide / 40),
    light: dark ? "back" : "front",
    glow: dark ? "#fff0d8" : color,
    ...look,
  });
}
/** Builds one tower; what it is called is written on it later. */
export type Tower = (m: Model, signs: Sign[]) => void;

export const middle = (ring: Point[]): Point => [
  ring.reduce((s, p) => s + p[0], 0) / ring.length,
  ring.reduce((s, p) => s + p[1], 0) / ring.length,
];
/** A plan drawn smaller or larger about its own middle. */
export const sized = (ring: Point[], k: number): Point[] => {
  const [cx, cz] = middle(ring);
  return ring.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]);
};
/** Corners cut off, `cut` metres from each. */
export const clipped = (ring: Point[], cut: number): Point[] =>
  ring.flatMap((b, i) =>
    [
      ring[(i + ring.length - 1) % ring.length],
      ring[(i + 1) % ring.length],
    ].map((q): Point => {
      const l = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1;
      return [
        b[0] + ((q[0] - b[0]) * cut) / l,
        b[1] + ((q[1] - b[1]) * cut) / l,
      ];
    }),
  );

/** Slabs with railings in front of the stripes that hold balconies. */
export function decked(
  m: Model,
  s: Side,
  strips: Strip[],
  which: number[],
  ys: number[],
  out: number,
  slab: Finish,
  rail: Finish | null,
  {
    bow = 0,
    thick = 0.3,
    steps = 4,
  }: { bow?: number; thick?: number; steps?: number } = {},
) {
  const [f, r] = [new Faces(), rail && new Faces()];
  const at = cuts(s.w, strips);
  on(m, s, () => {
    m.fine = true;
    for (const i of which) {
      const [x0, x1] = at[i];
      const z = strips[i].z ?? 0;
      const front = swell(x0, x1, z + out, bow + (strips[i].bow ?? 0), steps);
      balconies(f, r, [[x0, z], ...front, [x1, z]], ys, { thick });
    }
    f.into(m, slab);
    if (r && rail) r.into(m, rail);
    m.fine = false;
  });
}

/**
 * Points on a round wall between two compass headings, from left to right as
 * seen from outside, which means from the larger heading to the smaller.
 */
export const arc = (
  [cx, cz]: Point,
  r: number,
  h0: number,
  h1: number,
  steps: number,
): Point[] =>
  Array.from({ length: steps + 1 }, (_, i): Point => {
    const h = ((h0 + ((h1 - h0) * i) / steps) * Math.PI) / 180;
    return [cx + Math.sin(h) * r, cz - Math.cos(h) * r];
  });

/** A red lamp for aircraft on top of a mast. */
export function mast(
  m: Model,
  [x, z]: Point,
  y0: number,
  y1: number,
  r: number,
) {
  m.bar(
    [
      [x, y0, z],
      [x, y1, z],
    ],
    r,
    metal("#d5d9da"),
    8,
    r * 0.2,
  );
  m.box([x, y1 - 0.6, z], [0.7, 0.7, 0.7], lamp("#ff3b2a", 1));
}

/** A band of stone standing out from a plan. */
export const ledge = (
  m: Model,
  ring: Point[],
  y: number,
  high: number,
  out: number,
  f: Finish,
) => m.solid(grow(ring, out), y, y + high, f, f);

/** An arched opening in the wall at z: dark inside, with a raised frame. */
export function arch(
  f: Faces,
  dark: Faces,
  x: number,
  y0: number,
  w: number,
  h: number,
  z: number,
  rim = 0.5,
  steps = 8,
) {
  const r = w / 2;
  const spring = y0 + h - r;
  const at = (k: number, i: number): Vec => {
    const a = Math.PI * (1 - i / steps);
    return [x + Math.cos(a) * k, spring + Math.sin(a) * k, z];
  };
  for (let i = 0; i < steps; i++) {
    const [a, b] = [at(r, i), at(r, i + 1)];
    dark.quad([x, spring, z], b, a, a);
    const lift = (p: Vec): Vec => [p[0], p[1], z + 0.3];
    f.quad(lift(a), lift(b), lift(at(r + rim, i + 1)), lift(at(r + rim, i)));
  }
  dark.quad(
    [x - r, y0, z],
    [x + r, y0, z],
    [x + r, spring, z],
    [x - r, spring, z],
  );
  for (const s of [-1, 1])
    block(
      f,
      s > 0 ? [x + r, x + r + rim] : [x - r - rim, x - r],
      [y0, spring],
      [z - 0.1, z + 0.3],
    );
}

/** A rectangle in the plan of a wall, front to the viewer, as an outline. */
export const plot = (s: Side, [x0, x1]: Point, [z0, z1]: Point): Point[] => [
  place(s, [x0, z1]),
  place(s, [x1, z1]),
  place(s, [x1, z0]),
  place(s, [x0, z0]),
];

/** Works on several walls one after the other. */
export function each(
  m: Model,
  walls: Side[],
  build: (s: Side, k: number) => void,
) {
  for (const [k, s] of walls.entries()) on(m, s, () => build(s, k));
}

/** Middle of a stretch of a path, as a wall to build on. */
export function pieces(path: Point[], wide: number): Side[] {
  const list: Side[] = [];
  for (const s of sides(path).slice(0, -1)) {
    const n = Math.max(1, Math.round(s.w / wide));
    for (let k = 0; k < n; k++) {
      const w = s.w / n;
      const [x, z] = place(s, [-s.w / 2 + w * (k + 0.5), 0]);
      list.push({ ...s, x, z, w });
    }
  }
  return list;
}

/** The path moved outwards by `d` metres, its corners kept. */
export const beside = (path: Point[], d: number): Point[] => {
  const all = sides(path).slice(0, -1);
  return path.map((p, i): Point => {
    const near = [all[i - 1], all[i]].filter(Boolean);
    const [x, z] = [0, 1].map((k) =>
      near.reduce(
        (s, { turn }) => s + (k ? Math.cos(turn) : Math.sin(turn)),
        0,
      ),
    );
    const k = (d * near.length) / (x * x + z * z || 1);
    return [p[0] + x * k, p[1] + z * k];
  });
};
/** Rounds the corners of a path by cutting them twice. */
export const soft = (path: Point[], turns = 2): Point[] => {
  let line = path;
  for (let t = 0; t < turns; t++)
    line = line.flatMap((p, i): Point[] => {
      const q = line[i + 1];
      if (!q) return [p];
      const mix = (k: number): Point => [
        p[0] + (q[0] - p[0]) * k,
        p[1] + (q[1] - p[1]) * k,
      ];
      return i === 0 ? [p, mix(0.75)] : [mix(0.25), mix(0.75)];
    });
  return line;
};

/** A slab between two lines that run side by side, however they bend. */
export function shelf(
  f: Faces,
  edge: Point[],
  back: Point[],
  y0: number,
  y1: number,
) {
  const at = ([x, z]: Point, y: number): Vec => [x, y, z];
  for (let i = 1; i < edge.length; i++) {
    const [a, b, c, d] = [edge[i - 1], edge[i], back[i], back[i - 1]];
    f.quad(at(a, y0), at(b, y0), at(b, y1), at(a, y1));
    f.quad(at(a, y1), at(b, y1), at(c, y1), at(d, y1));
    f.quad(at(d, y0), at(c, y0), at(b, y0), at(a, y0));
  }
}

/**
 * A box with blank flanks and one open front at z: glass behind a frame, rails
 * before every storey and round the terrace on its roof.
 */
export function box(
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  {
    wall,
    glass,
    rail,
    deep = 12,
    back = 0.6,
    storey = 4.4,
  }: {
    wall: Finish;
    glass: Finish;
    rail: Finish;
    deep?: number;
    /** Metres the glass stands behind the frame. */
    back?: number;
    storey?: number;
  },
) {
  const f = new Faces();
  block(f, [x0, x1], [y0, y1], [z - deep, z - back - 0.1]);
  hoop(f, [x0, x1], [y0, y1], [z - back - 0.15, z], 0.5);
  const n = Math.max(1, Math.round((y1 - y0) / storey));
  const at = (i: number) => y0 + ((y1 - y0) * i) / n;
  for (let i = 1; i < n; i++)
    block(
      f,
      [x0 + 0.4, x1 - 0.4],
      [at(i) - 0.4, at(i) + 0.1],
      [z - back - 0.1, z - 0.05],
    );
  f.into(m, wall);
  panel(m, x0 + 0.5, x1 - 0.5, y0 + 0.5, y1 - 0.5, z - back, glass);
  m.fine = true;
  for (let i = 0; i < n; i++) {
    const y = at(i) + (i ? 0.1 : 0.5);
    panel(m, x0 + 0.5, x1 - 0.5, y, y + 1.05, z - 0.1, rail);
  }
  f.band(
    [
      [x0 + 0.1, z - 6],
      [x0 + 0.1, z - 0.2],
      [x1 - 0.1, z - 0.2],
      [x1 - 0.1, z - 6],
    ],
    y1,
    y1 + 1.1,
  );
  f.into(m, rail);
  m.fine = false;
}

/** Posts and slats of timber over a terrace. */
export function pergola(
  m: Model,
  [x0, x1]: Point,
  [z0, z1]: Point,
  [y0, y1]: Point,
  f: Finish,
) {
  const s = new Faces();
  for (const x of [x0, x1 - 0.18])
    for (const z of [z0, z1 - 0.18])
      block(s, [x, x + 0.18], [y0, y1], [z, z + 0.18]);
  for (const z of [z0, z1 - 0.18])
    block(s, [x0 - 0.4, x1 + 0.4], [y1, y1 + 0.24], [z, z + 0.18]);
  s.into(m, f);
  m.fine = true;
  const n = Math.round((x1 - x0) / 0.7);
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0 - 0.12) * i) / n;
    block(s, [x, x + 0.12], [y1 + 0.24, y1 + 0.4], [z0 - 0.4, z1 + 0.4]);
  }
  s.into(m, f);
  m.fine = false;
}
