// Building blocks for Jumeirah Beach Residence and the hotels at its beach.
// Places are metres from the middle of the Marina plan, x east and z south.
import * as THREE from "three";
import {
  type Finish,
  facade,
  lamp,
  type Model,
  paint,
  stone,
  type Vec,
  weave,
} from "./coat";
import { Faces, panel, side } from "./jlt-kit";
import type { Point } from "./kit";

/** The plan these places were measured on starts here on the map. */
export const PLAN: Point = [-13600, 13200];

/** Window patterns of one bay: metres wide, then the shares that are wall. */
const BAYS = {
  /** One window to a room. */
  w: { wide: 3.9, pier: 0.46, band: 0.48, depth: 0.28 },
  /** Kitchens and bathrooms. */
  s: { wide: 2.7, pier: 0.6, band: 0.62, depth: 0.25 },
  /** Loggias behind a solid parapet. */
  l: { wide: 3.4, pier: 0.16, band: 0.34, depth: 1.5 },
  /** Glazed strip in the middle of a side. */
  g: { wide: 2.4, pier: 0.14, band: 0.3, depth: 0.45 },
  /** Bare wall. */
  b: { wide: 1.6, pier: 1, band: 1, depth: 0 },
} as const;
export type Bay = keyof typeof BAYS;

export interface Look {
  wall: string;
  /** Mouldings, a little darker and redder than the walls. */
  trim: string;
  glass?: string;
}
export const SAND: Look = { wall: "#d9c194", trim: "#c9aa7c" };
/** The south-western groups are paler. */
export const PALE: Look = { wall: "#dcc8a0", trim: "#cfb48a" };
/** Murjan is the most ochre of the six. */
export const OCHRE: Look = { wall: "#d3b685", trim: "#b98f6a" };

/** A pattern that fits `n` bays and `floors` storeys into w by h metres. */
function pattern(
  look: Look,
  kind: { pier: number; band: number; depth: number },
  bay: number,
  storey: number,
) {
  return facade(look.wall, look.glass ?? "#2a3036", {
    pane: bay,
    storey,
    band: kind.band,
    pier: kind.pier,
    depth: kind.depth,
  });
}
const step = (v: number) => Math.max(Math.round(v * 20), 1) / 20;

/** Part of a wall with whole windows, whatever its size. */
export function windows(
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  [columns, rows]: [number, number],
  finish: (bay: number, storey: number) => Finish,
) {
  const [bay, storey] = [
    step((x1 - x0) / columns),
    step((y1 - y0) / Math.max(rows, 1)),
  ];
  m.sheet(
    1,
    1,
    (u, v): Vec => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z],
    finish(bay, storey),
    [bay * columns, storey * Math.max(rows, 1)],
  );
}

/**
 * Bays of a side `wide` metres long: the middle group first, then rooms to
 * both sides until it is full, all stretched to fit.
 */
export function bays(wide: number, middle: Bay[], sides: Bay[]) {
  const row = [...middle];
  let sum = row.reduce((n, k) => n + BAYS[k].wide, 0);
  for (const k of sides) {
    const w = BAYS[k].wide;
    if (sum + w * 1.1 > wide) break;
    row.unshift(k);
    row.push(k);
    sum += w * 2;
  }
  const scale = wide / sum;
  const runs: { kind: Bay; n: number; x0: number; x1: number }[] = [];
  let x = -wide / 2;
  for (const kind of row) {
    const w = BAYS[kind].wide * scale;
    const last = runs[runs.length - 1];
    if (last?.kind === kind) {
      last.n++;
      last.x1 += w;
    } else runs.push({ kind, n: 1, x0: x, x1: x + w });
    x += w;
  }
  return runs;
}

/** One rectangular volume of a tower, in the turned frame of its outline. */
export interface Mass {
  x: Point;
  z: Point;
  /** From here up; hidden inside a wider volume below. */
  from?: number;
  to: number;
  /** Middle bays of the long and the short sides. */
  long?: Bay[];
  short?: Bay[];
  /** Tall windows under the roof. */
  attic?: boolean;
  /** Heights of mouldings that run round the volume. */
  belts?: number[];
  /** Lattice panels in the middle of these sides (0 north, then clockwise). */
  lattice?: number[];
}

/** The four sides of a volume: turn, distance and length. */
const sides = ({ x, z }: Mass) => {
  const [w, d] = [x[1] - x[0], z[1] - z[0]];
  return [2, 1, 0, 3].map((k) => ({
    turn: (k * Math.PI) / 2,
    out: (k % 2 ? w : d) / 2,
    wide: k % 2 ? d : w,
  }));
};
const STOREY = 3.55;
/** Height of the plaza above the streets, and of the shops round it. */
export const DECK = 7.2;
const BASE = DECK + 8.6;

/** Walls, roof and mouldings of one volume. */
export function mass(m: Model, look: Look, q: Mass) {
  const wall = paint(look.wall, 0.12);
  const trim = paint(look.trim, 0.14);
  const [cx, cz] = [(q.x[0] + q.x[1]) / 2, (q.z[0] + q.z[1]) / 2];
  const [w, d] = [q.x[1] - q.x[0], q.z[1] - q.z[0]];
  const from = q.from ?? BASE;
  const attic = q.attic ? 7.1 : 0;
  const top = q.to - 1.3;
  const rows = Math.max(Math.round((top - attic - from) / STOREY), 1);
  const long = Math.max(w, d);
  m.at(cx, 0, cz, 0, () => {
    sides(q).forEach(({ turn, out, wide }, k) => {
      const middle =
        wide > long * 0.8
          ? (q.long ?? ["l", "g", "g", "l"])
          : (q.short ?? ["l", "l"]);
      const runs = bays(wide, wide < 9 ? ["w"] : middle, [
        "s",
        "w",
        "w",
        "s",
        "w",
        "w",
        "s",
      ]);
      side(m, turn, out, () => {
        for (const { kind, n, x0, x1 } of runs) {
          if (kind === "b") {
            panel(m, x0, x1, from, top, 0, wall);
            continue;
          }
          windows(m, [x0, x1], [from, top - attic], 0, [n, rows], (b, s) =>
            pattern(look, BAYS[kind], b, s),
          );
        }
        if (attic) {
          const n = Math.max(Math.round(wide / 3.1), 1);
          windows(
            m,
            [-wide / 2, wide / 2],
            [top - attic, top],
            0,
            [n, 1],
            (b, s) =>
              pattern(look, { pier: 0.52, band: 0.2, depth: 0.5 }, b, s),
          );
        }
        if (!q.lattice?.includes(k)) return;
        // A tall screen in a frame with a moulding, two storeys high.
        const half = Math.min(wide * 0.16, 3.4);
        for (const t of [0.36, 0.7]) {
          const y = from + (top - from) * t;
          if (y < 24) continue;
          m.box([0, y - 0.5, 0.2], [half * 2 + 1.6, 9.4, 0.5], wall);
          m.box([0, y + 8.6, 0.45], [half * 2 + 3, 0.9, 1.3], trim);
        }
      });
    });
    if (q.from === undefined) {
      // Shops and lobbies on the plaza under a row of tall windows.
      for (const { turn, out, wide } of sides(q))
        side(m, turn, out + 0.25, () => {
          const n = Math.max(Math.round(wide / 4.4), 1);
          const x: Point = [-wide / 2 - 0.25, wide / 2 + 0.25];
          windows(m, x, [DECK, DECK + 4.2], 0, [n, 1], (b, s) =>
            pattern(
              { ...look, glass: "#4d5452" },
              { pier: 0.3, band: 0.04, depth: 0.5 },
              b,
              s,
            ),
          );
          windows(m, x, [DECK + 4.2, BASE], 0, [n, 1], (b, s) =>
            pattern(look, { pier: 0.62, band: 0.3, depth: 0.35 }, b, s),
          );
        });
      m.box([0, DECK + 4, 0], [w + 1, 0.4, d + 1], trim);
      m.box([0, BASE - 0.3, 0], [w + 1.3, 0.6, d + 1.3], trim);
    }
    m.box([0, q.to - 1.3, 0], [w + 0.1, 1.3, d + 0.1], wall);
    for (const y of [q.to - 0.75, ...(q.belts ?? [])])
      m.box([0, y, 0], [w + 1, 0.75, d + 1], trim);
  });
}

/** What only shows from close by: pilasters, balcony slabs and screens. */
export function massDetail(m: Model, look: Look, q: Mass) {
  const [cx, cz] = [(q.x[0] + q.x[1]) / 2, (q.z[0] + q.z[1]) / 2];
  const from = q.from ?? BASE;
  const attic = q.attic ? 7.1 : 0;
  const top = q.to - 1.3;
  const rows = Math.max(Math.round((top - attic - from) / STOREY), 1);
  const storey = (top - attic - from) / rows;
  const long = Math.max(q.x[1] - q.x[0], q.z[1] - q.z[0]);
  const wall = paint(look.wall, 0.12);
  const trim = paint(look.trim, 0.14);
  m.at(cx, 0, cz, 0, () => {
    sides(q).forEach(({ turn, out, wide }, k) => {
      if (wide < 9) return;
      const middle =
        wide > long * 0.8
          ? (q.long ?? ["l", "g", "g", "l"])
          : (q.short ?? ["l", "l"]);
      const runs = bays(wide, middle, ["s", "w", "w", "s", "w", "w", "s"]);
      side(m, turn, out, () => {
        const f = new Faces();
        const edges = runs.flatMap(({ kind, x0, x1 }) =>
          kind === "l" || kind === "g" ? [x0, x1] : [],
        );
        for (const x of new Set(edges.map((v) => Math.round(v * 20) / 20)))
          f.band(
            [
              [x - 0.28, 0],
              [x - 0.28, 0.32],
              [x + 0.28, 0.32],
              [x + 0.28, 0],
            ],
            from,
            top,
          );
        for (const x of [-wide / 2, wide / 2 - 0.9])
          f.band(
            [
              [x, 0],
              [x, 0.22],
              [x + 0.9, 0.22],
              [x + 0.9, 0],
            ],
            from,
            top,
          );
        f.into(m, wall);
        for (const { kind, n, x0, x1 } of runs) {
          if (kind !== "l") continue;
          const w = (x1 - x0) / n;
          for (let i = 0; i < n; i++)
            // Higher up the pattern of the wall is enough.
            for (let r = 0; r < rows && from + r * storey < 52; r++) {
              const y = from + r * storey;
              const [a, b] = [x0 + i * w + 0.3, x0 + (i + 1) * w - 0.3];
              f.slab(
                [
                  [a, 0],
                  [a, 0.42],
                  [b, 0.42],
                  [b, 0],
                ],
                y + 0.1,
                y + storey * 0.36,
                true,
              );
            }
        }
        f.into(m, wall, trim);
        if (!q.lattice?.includes(k)) return;
        const half = Math.min(wide * 0.16, 3.4);
        for (const t of [0.36, 0.7]) {
          const y = from + (top - from) * t;
          if (y < 24) continue;
          for (const s of [-1, 1])
            lattice(
              m,
              s < 0 ? -half : 0.25,
              s < 0 ? -0.25 : half,
              y + 0.4,
              y + 8,
              0.48,
              look.wall,
            );
          for (const s of [-1, 1])
            for (const dy of [0, 0.45])
              m.box(
                [s * (half + 0.35), y - 1.1 + dy, 0.5 + dy * 0.6],
                [0.7, 0.45, 0.6 + dy],
                trim,
              );
        }
      });
    });
  });
}

/** Pierced screen in a sand-coloured panel. */
export const lattice = (
  m: Model,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  wall: string,
  size = 0.42,
) => panel(m, x0, x1, y0, y1, z, weave(wall, "#4a3f30", size, 0.25));

/** Points of an arch opening from left to right, round or pointed. */
export function arch(
  w: number,
  spring: number,
  rise: number,
  n = 8,
  pointed = 0,
) {
  return Array.from({ length: n + 1 }, (_, i): Point => {
    const t = -1 + (2 * i) / n;
    const round = Math.sqrt(Math.max(1 - t * t, 0));
    const tip = 1 - Math.abs(t) ** 1.7;
    return [
      (t * w) / 2,
      spring + rise * (round * (1 - pointed) + tip * pointed),
    ];
  });
}

/** Flat shape of an arched window or panel, lying just before a wall. */
export function plate(
  m: Model,
  x: number,
  w: number,
  [foot, spring, rise]: [number, number, number],
  z: number,
  finish: Finish,
  pointed = 1,
) {
  const top = arch(w, spring, rise, 6, pointed);
  const line: Point[] = [[-w / 2, foot], ...top, [w / 2, foot]];
  const position = line.flatMap(([u, v]) => [x + u, v, z]);
  const index: number[] = [];
  for (let i = 1; i + 1 < line.length; i++) index.push(0, i + 1, i);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      line.flatMap(() => [0, 0, 1]),
      3,
    ),
  );
  g.setIndex(index);
  return m.add(g, finish);
}

interface Opening {
  /** Middle, width, foot, springing line and rise of the arch. */
  x: number;
  w: number;
  foot: number;
  spring: number;
  rise: number;
  pointed?: number;
  /** What stands at the back of the opening. */
  back: Finish | null;
  depth?: number;
}

/** A wall from x0 to x1 with arched openings cut out of it, at z = 0. */
export function pierced(
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  openings: Opening[],
  wall: Finish,
  reveal: Finish = wall,
) {
  const f = new Faces();
  const back = new Faces();
  let x = x0;
  const plate = (a: number, b: number, c: number, d: number) => {
    if (b - a > 1e-3 && d - c > 1e-3)
      f.quad([a, c, 0], [b, c, 0], [b, d, 0], [a, d, 0]);
  };
  for (const o of openings) {
    const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
    plate(x, l, y0, y1);
    plate(l, r, y0, o.foot);
    const line = arch(
      o.w,
      o.spring,
      o.rise,
      o.rise ? 6 : 1,
      o.pointed ?? 0,
    ).map(([u, v]): Point => [u + o.x, v]);
    const deep = o.depth ?? 0.5;
    for (let i = 1; i < line.length; i++) {
      const [p, q] = [line[i - 1], line[i]];
      f.quad([p[0], p[1], 0], [q[0], q[1], 0], [q[0], y1, 0], [p[0], y1, 0]);
      back.quad(
        [q[0], q[1], 0],
        [p[0], p[1], 0],
        [p[0], p[1], -deep],
        [q[0], q[1], -deep],
      );
    }
    for (const [u, s] of [
      [l, 1],
      [r, -1],
    ])
      back.quad(
        [u, o.foot, s > 0 ? 0 : -deep],
        [u, o.foot, s > 0 ? -deep : 0],
        [u, o.spring, s > 0 ? -deep : 0],
        [u, o.spring, s > 0 ? 0 : -deep],
      );
    back.quad(
      [l, o.foot, 0],
      [r, o.foot, 0],
      [r, o.foot, -deep],
      [l, o.foot, -deep],
    );
    if (o.back) panel(m, l, r, o.foot, o.spring + o.rise, -deep, o.back);
    x = r;
  }
  plate(x, x1, y0, y1);
  f.into(m, wall);
  back.into(m, reveal);
}

/** Slots of a parapet: groups of five dark gaps on the plain wall. */
export function slotted(m: Model, [x0, x1]: Point, y: number, z = 0) {
  const n = Math.max(Math.round((x1 - x0) / 4), 1);
  const w = (x1 - x0) / n;
  const f = new Faces();
  const gaps = Array.from({ length: n * 5 }, (_, i) => {
    const bay = Math.floor(i / 5);
    return x0 + bay * w + w * (0.4 + 0.13 * (i % 5));
  });
  f.posts(gaps, y + 0.3, y + 0.98, z, w * 0.07);
  f.into(m, paint("#4b4030", 0.1));
}

/** World turn that lays x along the wall from a to b, seen from outside. */
export const heading = (a: Point, b: Point) =>
  Math.atan2(a[1] - b[1], b[0] - a[0]);

/** Works on the wall from a to b: x runs from 0 at a, z points outwards. */
export function along(
  m: Model,
  a: Point,
  b: Point,
  build: (l: number) => void,
) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  m.at(a[0], 0, a[1], heading(a, b), () => build(l));
}

/** Corners listed so that walls face outwards when followed in order. */
export function outward(ring: Point[]) {
  let sum = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    sum += x * v - u * z;
  });
  return sum > 0 ? [...ring].reverse() : ring;
}

/** The same places around another origin. */
export const around = (ring: Point[], [x, z]: Point) =>
  ring.map(([a, b]): Point => [a - x, b - z]);

export const warm = lamp("#ffd9a0", 1);
export const shade = stone("#b9a88a", 0.3);

/** Corners of a square of side w around x, 0. */
export const square = (x: number, w: number): Point[] => [
  [x - w / 2, -w / 2],
  [x + w / 2, -w / 2],
  [x + w / 2, w / 2],
  [x - w / 2, w / 2],
];

/** Four-sided parasol on a post. */
export function parasol(
  m: Model,
  [x, z]: Point,
  w: number,
  turn: number,
  look: Finish,
  y = 2.5,
) {
  m.at(x, 0, z, turn, () => {
    m.box([0, 0, 0], [0.08, y + 0.4, 0.08], paint("#6b5a48"));
    m.tower(
      [
        { y: y - 0.18, p: square(0, w) },
        { y, p: square(0, w) },
        { y: y + 0.55, p: square(0, 0.1) },
      ],
      look,
      null,
    );
  });
}

/** Distance along an edge of the nearest point, and how far off it lies. */
export function project([ax, az]: Point, [bx, bz]: Point, [x, z]: Point) {
  const l = Math.hypot(bx - ax, bz - az);
  const t = Math.min(
    Math.max(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l, 0),
    l,
  );
  return {
    t,
    l,
    off: Math.hypot(ax + ((bx - ax) * t) / l - x, az + ((bz - az) * t) / l - z),
  };
}

/** An outline without the corner that a line cuts off, from edge to edge. */
export function notched(ring: Point[], cut: Point[]): Point[] {
  const n = ring.length;
  const edge = (p: Point) => {
    let [best, at] = [1e9, 0];
    ring.forEach((a, i) => {
      const { off } = project(a, ring[(i + 1) % n], p);
      if (off < best) [best, at] = [off, i];
    });
    return at;
  };
  const size = (r: Point[]) =>
    Math.abs(
      r.reduce((s, [x, z], i) => {
        const [u, v] = r[(i + 1) % r.length];
        return s + x * v - u * z;
      }, 0),
    );
  const around = (line: Point[]) => {
    const [i, j] = [edge(line[0]), edge(line[line.length - 1])];
    const rest: Point[] = [];
    for (let k = (j + 1) % n; ; k = (k + 1) % n) {
      rest.push(ring[k]);
      if (k === i) break;
    }
    return [...rest, ...line];
  };
  const [one, two] = [around(cut), around([...cut].reverse())];
  return size(one) > size(two) ? one : two;
}
