// Helpers for the large places in the east of the city. Their plans are metres
// east (x) and south (z) of the middle of each place, y counts up from the
// ground there.
import * as THREE from "three";
import {
  type Finish,
  facade,
  lamp,
  type Model,
  metal,
  paint,
  type Vec,
  weave,
} from "./coat";
import { Front, mass } from "./emirates-mall-kit";
import type { Point } from "./kit";
import { Street } from "./street-core";
import { near } from "./street-kit";
import { letters } from "./street-signs";

export { Front, mass };

/** Ground of the map at nodes 50 m apart, above the middle of a place. */
export interface Rise {
  /** World metres of the first node. */
  from: Point;
  rows: number[][];
}

export interface Place {
  name: string;
  at: Point;
  build: () => THREE.Group;
}

export type Box = [x0: number, z0: number, x1: number, z1: number];

/** Height of the ground at a point of the plan, on the triangles of the map. */
export const ground =
  (at: Point, { from, rows }: Rise) =>
  (x: number, z: number) => {
    const u = (at[0] + x - from[0]) / 50;
    const v = (at[1] + z - from[1]) / 50;
    const i = Math.min(Math.max(Math.floor(u), 0), rows[0].length - 2);
    const j = Math.min(Math.max(Math.floor(v), 0), rows.length - 2);
    const [fx, fz] = [u - i, v - j];
    const [a, b] = [rows[j][i], rows[j][i + 1]];
    const [c, d] = [rows[j + 1][i], rows[j + 1][i + 1]];
    return fx > fz
      ? a + fx * (b - a) + fz * (d - b)
      : a + fz * (c - a) + fx * (d - c);
  };
export type Ground = ReturnType<typeof ground>;

/** Parts marked as fine show up to `reach` metres. */
export const place = (
  name: string,
  at: Point,
  rise: Rise,
  build: (m: Street, land: Ground) => void,
  reach = 850,
): Place => ({
  name,
  at,
  build: () => {
    const m = new Street(reach, 420);
    build(m, ground(at, rise));
    return m.build();
  },
});

export const ROOF = paint("#bdb6a8");
export const PALE = paint("#d9d5ca", 0.02);
export const WHITE = paint("#e8e5dd", 0.14);
export const DECK = paint("#a89f97");
export const ASPHALT = paint("#5b5c5f");
export const SHADE = paint("#2b2a29");
export const UNIT = paint("#b9bbb8");
export const FAN = paint("#494c4e");
export const STEEL = metal("#b0b5b7", 0.05);
export const DARK = metal("#35393c");
export const LINE = paint("#dcdad2");
const GLIM = lamp("#fff1d6", 1);
const CELLS = paint("#18222f");
/** Panes of a roof light between white bars. */
export const PANES = facade("#dadcda", "#587a8c", {
  pane: 2,
  storey: 2,
  band: 0.07,
  pier: 0.07,
  depth: 0,
});
/** Shop windows and foyers, lit in the evening. */
export const shopGlass = (frame = "#3a3d40", glass = "#2c3a42", pane = 2.4) =>
  facade(frame, glass, {
    pane,
    storey: 4.55,
    band: 0.05,
    pier: 0.05,
    depth: 0,
  });

export const box = ([x0, z0, x1, z1]: Box): Point[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** The same number between 0 and 1 on every visit. */
export const chance = (a: number, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Walls with a coping round a roof that lies a little lower. */
export const hall = (
  m: Model,
  ring: Point[],
  foot: number,
  top: number,
  wall: Finish,
  { roof = ROOF, lip = 0.8, trim = wall } = {},
) => mass(m, ring, foot, top, wall, roof, { edge: lip, trim });

/** One flat face; its pattern runs along the first side. */
export function sheet(m: Model, c: [Vec, Vec, Vec, Vec], finish: Finish) {
  const far = (p: Vec, q: Vec) =>
    Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
  const mix = (p: Vec, q: Vec, t: number): Vec => [
    p[0] + (q[0] - p[0]) * t,
    p[1] + (q[1] - p[1]) * t,
    p[2] + (q[2] - p[2]) * t,
  ];
  return m.sheet(
    1,
    1,
    (u, v) => mix(mix(c[0], c[1], u), mix(c[3], c[2], u), v),
    finish,
    [far(c[0], c[1]), far(c[0], c[3])],
  );
}

/**
 * A mall street that rises above the roof: a band of glass below a flat lid
 * with square roof lights in rows.
 */
export function lantern(
  m: Model,
  [x0, z0, x1, z1]: Box,
  foot: number,
  top: number,
  {
    wall = PALE,
    glass = CLERESTORY,
    lid = PALE,
    lights = 0,
    size = 3.6,
  }: {
    wall?: Finish;
    glass?: Finish;
    lid?: Finish;
    lights?: number;
    size?: number;
  } = {},
) {
  const [w, d] = [x1 - x0, z1 - z0];
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  m.box([cx, foot, cz], [w, top - foot, d], wall);
  m.box([cx, top, cz], [w + 1.6, 0.55, d + 1.6], lid);
  const [lo, hi] = [top - Math.min((top - foot) * 0.55, 4), top - 0.35];
  near(m, () => {
    for (const [a, b] of [
      [
        [x1, z0],
        [x0, z0],
      ],
      [
        [x0, z0],
        [x0, z1],
      ],
      [
        [x0, z1],
        [x1, z1],
      ],
      [
        [x1, z1],
        [x1, z0],
      ],
    ] as [Point, Point][]) {
      const f = new Front(m, a, b);
      f.windows(glass, 0.6, f.long - 0.6, lo, hi, 0.05);
    }
    if (!lights) return;
    // The rows run along the longer side.
    const along = w > d;
    const [l, s] = along ? [w, d] : [d, w];
    const n = Math.max(Math.floor(l / (size * 1.6)), 1);
    for (let i = 0; i < n; i++)
      for (let k = 0; k < lights; k++) {
        const u = ((i + 0.5) / n - 0.5) * l;
        const v = ((k + 0.5) / lights - 0.5) * s;
        const [x, z] = along ? [cx + u, cz + v] : [cx + v, cz + u];
        skylight(m, [x, top + 0.55, z], size, size);
      }
  });
}
export const CLERESTORY = facade("#cfc9bb", "#5d6f76", {
  pane: 1.8,
  storey: 2,
  band: 0.12,
  pier: 0.12,
  depth: 0,
});

/** A roof light on a low curb. */
export function skylight(m: Model, [x, y, z]: Vec, w: number, d: number) {
  m.box([x, y, z], [w + 0.5, 0.35, d + 0.5], WHITE);
  m.plate(
    {
      y: y + 0.37,
      p: box([x - w / 2, z - d / 2, x + w / 2, z + d / 2]),
    },
    PANES,
  );
}

/** Points of an arc, angles in degrees from east (0) towards south (90). */
export const arc = (
  [x, z]: Point,
  r: number,
  from: number,
  to: number,
  n: number,
): Point[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r];
  });

/** A vaulted roof along a line of the plan, `wide` across and `rise` high. */
export function barrel(
  m: Model,
  line: Point[],
  wide: number,
  y: number,
  rise: number,
  finish: Finish,
  steps = 6,
) {
  let long = 0;
  const last = line.length - 1;
  const sides = line.map((p, i): Point => {
    const [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, last)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    if (i) long += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  m.sheet(
    last,
    steps,
    (u, v) => {
      const i = Math.round(u * last);
      const t = Math.PI * (1 - v);
      const d = (Math.cos(t) * wide) / 2;
      return [
        line[i][0] + sides[i][0] * d,
        y + Math.sin(t) * rise,
        line[i][1] + sides[i][1] * d,
      ];
    },
    finish,
    [long, Math.PI * Math.sqrt((wide * wide) / 8 + (rise * rise) / 2)],
  );
}

/** Cooling units and ducts by rule in cells of about 11 by 9 m. */
export function machines(
  m: Model,
  [x0, z0, x1, z1]: Box,
  y: number,
  seed: number,
  share = 0.5,
  high = 2,
) {
  const nx = Math.max(Math.floor((x1 - x0) / 11), 1);
  const nz = Math.max(Math.floor((z1 - z0) / 9), 1);
  const [cx, cz] = [(x1 - x0) / nx, (z1 - z0) / nz];
  near(m, () => {
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const r = chance(seed + i * 3.1, j * 7.7 + seed);
        if (r > share) continue;
        const k = chance(seed + j, i * 5.3);
        const w = Math.min(3 + 4 * k, cx - 1);
        const d = Math.min(2.2 + 1.6 * chance(i, j + seed), cz - 1);
        const h = high * (0.7 + 0.5 * k);
        const [x, z] = [x0 + (i + 0.5) * cx, z0 + (j + 0.5) * cz];
        m.box([x, y, z], [w, h, d], k > 0.5 ? UNIT : WHITE);
        if (r < share * 0.3)
          m.box([x, y, z + d / 2 + 1.4], [cx * 0.96, 0.7, 0.9], WHITE);
        m.plate({ y: y + h + 0.03, p: disk([x, z], d * 0.34, 6) }, FAN);
      }
  });
}

export const disk = ([x, z]: Point, r: number, n = 8): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r];
  });

/** Rows of solar panels, tilted towards the south. */
export function solar(m: Model, [x0, z0, x1, z1]: Box, y: number, pitch = 3.2) {
  const n = Math.max(Math.floor((z1 - z0) / pitch), 1);
  for (let i = 0; i < n; i++) {
    const z = z0 + (i + 0.5) * ((z1 - z0) / n);
    const d = pitch * 0.4;
    sheet(
      m,
      [
        [x0, y + 0.3, z + d],
        [x1, y + 0.3, z + d],
        [x1, y + 0.85, z - d],
        [x0, y + 0.85, z - d],
      ],
      CELLS,
    );
  }
}

/** Painted lines on a deck, two triangles each. */
export class Marks {
  private p: number[] = [];

  line([ax, az]: Point, [bx, bz]: Point, y: number, wide = 0.14) {
    const l = Math.hypot(bx - ax, bz - az) || 1;
    const n = ((az - bz) / l) * (wide / 2);
    const k = ((bx - ax) / l) * (wide / 2);
    const [a, b, c, d] = [
      [ax + n, y, az + k],
      [ax - n, y, az - k],
      [bx - n, y, bz - k],
      [bx + n, y, bz + k],
    ];
    this.p.push(...a, ...d, ...c, ...a, ...c, ...b);
    return this;
  }

  /** A row of parking bays from a to b, `deep` metres to the right of it. */
  row([ax, az]: Point, [bx, bz]: Point, deep: number, y: number, wide = 2.6) {
    const l = Math.hypot(bx - ax, bz - az);
    const n = Math.max(Math.floor(l / wide), 1);
    const [u, v] = [(bx - ax) / l, (bz - az) / l];
    for (let i = 0; i <= n; i++) {
      const [x, z] = [ax + u * i * wide, az + v * i * wide];
      this.line([x, z], [x - v * deep, z + u * deep], y);
    }
    return this;
  }

  /** Pairs of rows back to back with lanes between them, along z or x. */
  field([x0, z0, x1, z1]: Box, y: number, along: "x" | "z" = "z", wide = 2.6) {
    const [a, b] = along === "z" ? [x0, x1] : [z0, z1];
    const pitch = 16.4;
    const n = Math.max(Math.round((b - a) / pitch), 1);
    for (let i = 0; i < n; i++) {
      const [p, q] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n];
      if (along === "z") {
        this.row([p, z1], [p, z0], 5, y, wide);
        this.row([q, z0], [q, z1], 5, y, wide);
      } else {
        this.row([x0, p], [x1, p], 5, y, wide);
        this.row([x1, q], [x0, q], 5, y, wide);
      }
    }
    return this;
  }

  done(m: Model, finish: Finish = LINE) {
    if (!this.p.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    const up = this.p.map((_, i) => (i % 3 === 1 ? 1 : 0));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(up, 3));
    near(m, () => m.add(g, finish));
    this.p = [];
  }
}

/** Lamp mast with two arms, as on parking decks. */
export function mast(m: Model, [x, y, z]: Vec, high = 7, turn = 0, arms = 2) {
  m.blade([x, y, z], 0.2, high, turn, DARK);
  const [s, c] = [Math.sin(turn), Math.cos(turn)];
  const off = arms > 1 ? 0 : 0.9;
  m.box(
    [x + s * off, y + high, z + c * off],
    [0.3, 0.1, arms > 1 ? 3.6 : 1.9],
    DARK,
    turn,
  );
  for (const k of arms > 1 ? [-1.4, 1.4] : [1.5])
    m.plate(
      { y: y + high - 0.02, p: disk([x + s * k, z + c * k], 0.3, 4) },
      GLIM,
    );
}

/** Lattice panels hung before a wall in a loose pattern, `share` of its cells. */
export function screens(
  front: Front,
  [y0, y1]: [number, number],
  seed: number,
  finish: Finish = LATTICE,
  { wide = 2.6, high = 1.65, share = 0.62, out = 0.35 } = {},
) {
  const nx = Math.max(Math.round(front.long / wide), 1);
  const ny = Math.max(Math.round((y1 - y0) / high), 1);
  const [w, h] = [front.long / nx, (y1 - y0) / ny];
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      // Neighbours hang together more often than chance has it.
      const r =
        chance(seed + Math.floor(i / 2), j) * 0.55 +
        chance(seed + i, j * 1.7) * 0.45;
      if (r > share) continue;
      front.flat(
        finish,
        i * w + 0.06,
        (i + 1) * w - 0.06,
        y0 + j * h + 0.05,
        y0 + (j + 1) * h - 0.05,
        out,
      );
    }
}
export const LATTICE = weave("#8f9193", "#3d3e40", 0.42);

/** A shade roof on slim posts, as over the lifts of a parking deck. */
export function canopy(
  m: Model,
  [x0, z0, x1, z1]: Box,
  y: number,
  high: number,
  lid: Finish = PALE,
  step = 9,
) {
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  m.box([cx, y + high, cz], [x1 - x0, 0.45, z1 - z0], lid);
  const was = m.fine;
  m.fine = true;
  const [nx, nz] = [
    Math.max(Math.round((x1 - x0) / step), 1),
    Math.max(Math.round((z1 - z0) / step), 1),
  ];
  for (let i = 0; i <= nx; i++)
    for (let k = 0; k <= nz; k++) {
      if (i > 0 && i < nx && k > 0 && k < nz) continue;
      const x = x0 + 0.6 + ((x1 - x0 - 1.2) * i) / nx;
      const z = z0 + 0.6 + ((z1 - z0 - 1.2) * k) / nz;
      m.box([x, y, z], [0.4, high, 0.4], lid);
    }
  m.fine = was;
}

type Look = NonNullable<Parameters<typeof letters>[4]>;
/** Exact words on a wall drawn with `Front`: `s` metres along it, `y` up. */
export const words = (
  m: Street,
  front: Front,
  text: string,
  s: number,
  y: number,
  look: Look,
  out = 0.06,
) => letters(m, text, front.at(s, y, out), front.turn, look);

/** The mark of the City Centre malls: two arches, one inside the other. */
export function arches(f: Front, s: number, y: number, k: number, d: number) {
  const blue = paint("#2f79b8", 0.8);
  const big = { mid: s, half: 1.9 * k, sill: y, spring: y + 2.6 * k, d };
  const small = { mid: s, half: 0.55 * k, sill: y, spring: y + 2.2 * k, d };
  f.hood(blue, big, 1.15 * k);
  f.hood(blue, small, 0.75 * k);
}
