// Building blocks for the Mall of the Emirates, Ski Dubai and the two hotels:
// walls with arches cut out of them, cornices, domes and signs. Plans are
// metres east and south of the middle of the site.
import * as THREE from "three";
import { type Finish, Model, metal, paint, turned, type Vec } from "./coat";
import { glowSkin, lit } from "./glow";
import { name } from "./jlt-kit";
import type { Point } from "./kit";
import { Solid } from "./solid";

/** The site in the world, and the height its plans count from. */
export const MOE: Point = [-7450, 8780];
export const LEVEL = 3.6;

/** Walls go on below the street, which falls towards both ends of the mall. */
export const DEEP = -2.6;

export const CREAM = paint("#cfc0a4", 0.26);
export const TAN = paint("#ae9577", 0.3);
export const SAND = paint("#cfbd9c", 0.22);
export const WHITE = paint("#eee9de", 0.3);
export const ROOF = paint("#a8a091");
export const GRAVEL = paint("#a39b8e");
export const RAIL = metal("#8d969a", 0.1);
/** Pickets are only seen from nearby. */
const PICKETS = metal("#8c9599", 0.1);
export const TEAL = paint("#2f8fa6", 0.5);
export const OCHRE = paint("#c98d52", 0.4);
export const RED = paint("#c4242c", 1);
export const INK = "#45483f";

/** Local frame of a wall: metres along it, up, and out towards the viewer. */
export class Front {
  readonly long: number;
  private t: Point;
  private from: Point;
  private m: Model;
  private quads = new Map<Finish, number[]>();

  /** Ends of the wall listed left to right as seen from outside. */
  constructor(m: Model, from: Point, to: Point) {
    this.m = m;
    this.from = from;
    this.long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    this.t = [(to[0] - from[0]) / this.long, (to[1] - from[1]) / this.long];
  }

  /** Turn about y of things that face away from the wall. */
  get turn() {
    return Math.atan2(-this.t[1], this.t[0]);
  }

  at(s: number, y: number, d = 0): Vec {
    const [a, b] = this.t;
    return [this.from[0] + a * s - b * d, y, this.from[1] + b * s + a * d];
  }

  /** Flat face; corners run anticlockwise as seen from its front. */
  quad(f: Finish, ...corners: Vec[]) {
    let list = this.quads.get(f);
    if (!list) {
      list = [];
      this.quads.set(f, list);
    }
    const p = corners.map(([s, y, d]) => this.at(s, y, d));
    for (let i = 2; i < p.length; i++) list.push(...p[0], ...p[i - 1], ...p[i]);
    return this;
  }

  /** Upright rectangle. */
  flat(f: Finish, s0: number, s1: number, y0: number, y1: number, d = 0) {
    return this.quad(f, [s0, y0, d], [s1, y0, d], [s1, y1, d], [s0, y1, d]);
  }

  /** Rectangle whose window pattern starts at its lower left corner. */
  windows(f: Finish, s0: number, s1: number, y0: number, y1: number, d = 0) {
    this.m.sheet(
      1,
      1,
      (u, v) => this.at(s0 + (s1 - s0) * u, y0 + (y1 - y0) * v, d),
      f,
      [s1 - s0, y1 - y0],
    );
    return this;
  }

  /** Box that stands out of the wall from d0 to d1; its back stays open. */
  block(
    f: Finish,
    s0: number,
    s1: number,
    y0: number,
    y1: number,
    d1: number,
    d0 = 0,
    top = f,
  ) {
    this.flat(f, s0, s1, y0, y1, d1);
    this.quad(f, [s0, y0, d0], [s0, y0, d1], [s0, y1, d1], [s0, y1, d0]);
    this.quad(f, [s1, y0, d1], [s1, y0, d0], [s1, y1, d0], [s1, y1, d1]);
    this.quad(top, [s0, y1, d1], [s1, y1, d1], [s1, y1, d0], [s0, y1, d0]);
    if (y0 > DEEP + 0.5)
      this.quad(f, [s0, y0, d0], [s1, y0, d0], [s1, y0, d1], [s0, y0, d1]);
    return this;
  }

  /**
   * A piece of wall with one opening whose upper end is an arch. `bulge` makes
   * it a horseshoe: the arch is that much wider than the opening below it.
   */
  arch(
    f: Finish,
    [s0, s1, y0, y1]: [number, number, number, number],
    {
      mid = (s0 + s1) / 2,
      half,
      sill = y0,
      spring,
      tall = half,
      bulge = 0,
      depth = 0.8,
      d = 0,
      steps = 8,
      reveal = f,
    }: Arch,
  ) {
    const r = half + bulge;
    const line: Point[] = [[mid - half, sill]];
    // A horseshoe begins a little below the middle of its circle.
    const low = bulge ? -Math.acos(half / r) : 0;
    for (let i = 0; i <= steps; i++) {
      const a = Math.PI - low - ((Math.PI - 2 * low) * i) / steps;
      line.push([
        mid + Math.cos(a) * r,
        spring + Math.sin(a) * (tall * (r / half)),
      ]);
    }
    line.push([mid + half, sill]);
    // Beside and above the opening: strips from its edge to the frame.
    const n = line.length;
    const rim = line.map(([, y], i): Point => {
      if (i === 0) return [s0, sill];
      if (i === n - 1) return [s1, sill];
      const u = (i - 1) / (n - 3);
      if (u < 0.25) return [s0, y + (y1 - y) * (u / 0.25) ** 2];
      if (u > 0.75) return [s1, y + (y1 - y) * ((1 - u) / 0.25) ** 2];
      return [s0 + ((s1 - s0) * (u - 0.25)) / 0.5, y1];
    });
    for (let i = 1; i < n; i++) {
      const [a, b, c, e] = [line[i - 1], line[i], rim[i], rim[i - 1]];
      // The strip that turns from a side to the top takes the corner with it.
      if (e[1] < y1 && c[1] === y1 && e[0] === s0)
        this.quad(f, [s0, e[1], d], [c[0], y1, d], [s0, y1, d]);
      if (e[1] === y1 && c[1] < y1 && c[0] === s1)
        this.quad(f, [e[0], y1, d], [s1, c[1], d], [s1, y1, d]);
      this.quad(
        f,
        [e[0], e[1], d],
        [a[0], a[1], d],
        [b[0], b[1], d],
        [c[0], c[1], d],
      );
      this.quad(
        reveal,
        [a[0], a[1], d],
        [a[0], a[1], d - depth],
        [b[0], b[1], d - depth],
        [b[0], b[1], d],
      );
    }
    if (sill > y0) {
      this.flat(f, s0, s1, y0, sill, d);
      this.quad(
        reveal,
        [mid - half, sill, d],
        [mid + half, sill, d],
        [mid + half, sill, d - depth],
        [mid - half, sill, d - depth],
      );
    }
    return this;
  }

  /** The filled shape of such an opening, for glass and blind arches. */
  pane(
    f: Finish,
    { mid = 0, half, sill = 0, spring, tall = half, d = 0, steps = 8 }: Arch,
  ) {
    const line: Vec[] = [
      [mid - half, sill, d],
      [mid + half, sill, d],
    ];
    for (let i = 0; i <= steps; i++) {
      const a = (Math.PI * i) / steps;
      line.push([mid + Math.cos(a) * half, spring + Math.sin(a) * tall, d]);
    }
    return this.quad(f, ...line);
  }

  /** A flat band that follows an arch, as wide as `w` and `out` thick. */
  hood(
    f: Finish,
    { mid = 0, half, sill = 0, spring, tall = half, d = 0, steps = 10 }: Arch,
    w: number,
    out = 0.18,
  ) {
    const ring = (k: number): Point[] => [
      [mid - half - k, sill],
      ...Array.from({ length: steps + 1 }, (_, i): Point => {
        const a = Math.PI * (1 - i / steps);
        return [
          mid + Math.cos(a) * (half + k),
          spring + Math.sin(a) * (tall + k),
        ];
      }),
      [mid + half + k, sill],
    ];
    const [a, b] = [ring(0), ring(w)];
    for (let i = 1; i < a.length; i++) {
      const [p, q, r, s] = [a[i - 1], a[i], b[i], b[i - 1]];
      this.quad(
        f,
        [p[0], p[1], d + out],
        [q[0], q[1], d + out],
        [r[0], r[1], d + out],
        [s[0], s[1], d + out],
      );
      this.quad(
        f,
        [s[0], s[1], d + out],
        [r[0], r[1], d + out],
        [r[0], r[1], d],
        [s[0], s[1], d],
      );
    }
    return this;
  }

  /** Railing with a top bar and pickets, as flat faces. */
  railing(s0: number, s1: number, y: number, d: number, high = 1.1) {
    this.flat(RAIL, s0, s1, y + high - 0.12, y + high, d);
    this.flat(RAIL, s0, s1, y + 0.08, y + 0.18, d);
    const n = Math.max(Math.round((s1 - s0) / 0.34), 1);
    for (let i = 0; i <= n; i++) {
      const s = s0 + ((s1 - s0) * i) / n;
      this.flat(PICKETS, s - 0.07, s + 0.07, y + 0.18, y + high - 0.12, d);
    }
    return this;
  }

  /** The turquoise stepped battlements above the entrances. */
  crown(s0: number, s1: number, y: number, d: number) {
    this.block(OCHRE, s0, s1, y, y + 1.5, d, d - 0.5);
    const n = Math.round((s1 - s0) / 1.35);
    const w = (s1 - s0) / n;
    for (let i = 0; i < n; i++) {
      const s = s0 + (i + 0.5) * w;
      this.quad(
        TEAL,
        [s - w * 0.4, y + 0.2, d + 0.03],
        [s + w * 0.4, y + 0.2, d + 0.03],
        [s + w * 0.12, y + 1.25, d + 0.03],
        [s - w * 0.12, y + 1.25, d + 0.03],
      );
    }
    return this;
  }

  /** Hands everything collected so far to the model. */
  done() {
    for (const [finish, p] of this.quads) {
      const n = new Array<number>(p.length);
      for (let i = 0; i < p.length; i += 9) {
        const u = [p[i + 3] - p[i], p[i + 4] - p[i + 1], p[i + 5] - p[i + 2]];
        const v = [p[i + 6] - p[i], p[i + 7] - p[i + 1], p[i + 8] - p[i + 2]];
        const c = [
          u[1] * v[2] - u[2] * v[1],
          u[2] * v[0] - u[0] * v[2],
          u[0] * v[1] - u[1] * v[0],
        ];
        const l = Math.hypot(...c) || 1;
        for (let k = 0; k < 9; k++) n[i + k] = c[k % 3] / l;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
      const near = this.m.fine;
      this.m.fine = near || finish === PICKETS;
      this.m.add(g, finish);
      this.m.fine = near;
    }
    this.quads.clear();
  }
}

export interface Arch {
  mid?: number;
  half: number;
  sill?: number;
  /** Height at which the arch begins, and how high it rises from there. */
  spring: number;
  tall?: number;
  bulge?: number;
  depth?: number;
  d?: number;
  steps?: number;
  reveal?: Finish;
}

/** Rooms that are dark by day and lit in the evening, all in one mesh. */
export class Lights {
  private solid = new Solid();
  private used = false;

  /** Upright face between two points of the plan, seen from its front. */
  wall(a: Point, b: Point, y0: number, y1: number, night: string, day: string) {
    this.used = true;
    this.solid
      .finish(lit(night, day))
      .polygon([
        new THREE.Vector3(a[0], y0, a[1]),
        new THREE.Vector3(b[0], y0, b[1]),
        new THREE.Vector3(b[0], y1, b[1]),
        new THREE.Vector3(a[0], y1, a[1]),
      ]);
    return this;
  }

  /** A ribbon of four-cornered faces. */
  strip(low: Vec[], high: Vec[], night: string, day: string) {
    this.used = true;
    this.solid.finish(lit(night, day));
    for (let i = 1; i < low.length; i++)
      this.solid.polygon(
        [low[i - 1], low[i], high[i], high[i - 1]].map(
          (p) => new THREE.Vector3(...p),
        ),
      );
    return this;
  }

  build(at: Point, y: number) {
    if (!this.used) return [];
    const mesh = this.solid.build(glowSkin());
    mesh.geometry.translate(-at[0], y, -at[1]);
    return [mesh];
  }
}

/** Walls round a ring with a coping that stands a little out of them. */
export function mass(
  m: Model,
  ring: Point[],
  y0: number,
  y1: number,
  wall: Finish,
  roof: Finish,
  { edge = 0.9, trim = wall }: { edge?: number; trim?: Finish } = {},
) {
  m.tower(
    [
      { y: y0, p: ring },
      { y: y1, p: ring },
    ],
    wall,
    null,
  );
  const lip = swell(ring, 0.25);
  const inner = swell(ring, -0.45);
  m.tower(
    [
      { y: y1 - 0.5, p: ring },
      { y: y1 - 0.45, p: lip },
      { y: y1, p: lip },
      { y: y1 + 0.02, p: inner },
      { y: y1 - edge, p: inner },
    ],
    trim,
    null,
  );
  m.plate({ y: y1 - edge, p: inner }, roof);
}

/** Moves every side of a ring outwards; short sides keep their corners. */
export function swell(p: Point[], d: number): Point[] {
  let sum = 0;
  p.forEach(([x, z], i) => {
    const [u, v] = p[(i + 1) % p.length];
    sum += x * v - u * z;
  });
  const side = sum > 0 ? 1 : -1;
  return p.map((b, i) => {
    const a = p[(i + p.length - 1) % p.length];
    const c = p[(i + 1) % p.length];
    const la = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const lb = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const n = [(b[1] - a[1]) / la, (a[0] - b[0]) / la];
    const k = [(c[1] - b[1]) / lb, (b[0] - c[0]) / lb];
    const f = (d * side) / Math.max(1 + n[0] * k[0] + n[1] * k[1], 0.35);
    return [b[0] + (n[0] + k[0]) * f, b[1] + (n[1] + k[1]) * f];
  });
}

/** Corners of a box from its middle, turned about it. */
export function plot([x, z]: Point, w: number, d: number, turn = 0): Point[] {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return [
    [-w / 2, -d / 2],
    [w / 2, -d / 2],
    [w / 2, d / 2],
    [-w / 2, d / 2],
  ].map(([a, b]): Point => [x + a * c + b * s, z + b * c - a * s]);
}

/** Corner points of a regular figure. */
export const many = ([x, z]: Point, r: number, n: number, turn = 0): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2 + turn;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r];
  });

/** A hipped or pointed roof: a ring that shrinks towards its middle. */
export function hip(
  m: Model,
  ring: Point[],
  y: number,
  rise: number,
  tile: Finish,
  { out = 0.7, to = 0.02 }: { out?: number; to?: number } = {},
) {
  const [cx, cz] = middle(ring);
  const eave = swell(ring, out);
  const top = eave.map(
    ([x, z]): Point => [cx + (x - cx) * to, cz + (z - cz) * to],
  );
  sloped(m, eave, y, top, y + rise, tile);
  return top;
}

export const middle = (ring: Point[]): Point => [
  ring.reduce((sum, [x]) => sum + x, 0) / ring.length,
  ring.reduce((sum, [, z]) => sum + z, 0) / ring.length,
];

/** Flat roof slopes between two rings with the same number of corners. */
export function sloped(
  m: Model,
  low: Point[],
  y0: number,
  high: Point[],
  y1: number,
  finish: Finish,
) {
  const p: number[] = [];
  const n: number[] = [];
  const [cx, cz] = middle(low);
  low.forEach((a, i) => {
    const j = (i + 1) % low.length;
    let q: Vec[] = [
      [a[0], y0, a[1]],
      [low[j][0], y0, low[j][1]],
      [high[j][0], y1, high[j][1]],
      [high[i][0], y1, high[i][1]],
    ];
    const normal = (): Vec => {
      const u = [0, 1, 2].map((k) => q[1][k] - q[0][k]);
      const v = [0, 1, 2].map((k) => q[3][k] - q[0][k]);
      const c = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ];
      const l = Math.hypot(...c) || 1;
      return [c[0] / l, c[1] / l, c[2] / l];
    };
    let to = normal();
    const out = (a[0] - cx) * to[0] + (a[1] - cz) * to[2];
    if (Math.abs(to[1]) > 0.05 ? to[1] * Math.sign(y1 - y0) < 0 : out < 0) {
      q = [q[1], q[0], q[3], q[2]];
      to = normal();
    }
    for (const k of [0, 1, 2, 0, 2, 3]) {
      p.push(...q[k]);
      n.push(...to);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  return m.add(g, finish);
}

/** Two arches, one in the other, with an M between them: the mall's sign. */
export function logo(
  front: Front,
  s: number,
  y: number,
  h: number,
  d: number,
  f = RED,
) {
  const w = h * 0.47;
  const ring = (r: number, k: number, foot: number) => {
    const n = 12;
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((j) => Math.PI * (1 - j / n));
      const p = (q: number, c: number): Vec => [
        s + Math.cos(c) * q,
        y + h - w + Math.sin(c) * q,
        d,
      ];
      front.quad(f, p(r - k, a), p(r - k, b), p(r, b), p(r, a));
    }
    for (const e of [-1, 1])
      front.flat(
        f,
        s + e * (r - k / 2) - k / 2,
        s + e * (r - k / 2) + k / 2,
        foot,
        y + h - w,
        d,
      );
  };
  ring(w, w * 0.26, y);
  ring(w * 0.66, w * 0.26, y);
  const v = y + h - w;
  for (const e of [1, -1]) {
    const a: Vec = [s + e * w * 0.4, v + w * 0.2, d];
    const b: Vec = [s + e * w * 0.4, v - w * 0.12, d];
    const c: Vec = [s, v - w * 0.5, d];
    const g: Vec = [s, v - w * 0.18, d];
    front.quad(f, ...(e > 0 ? [c, b, a, g] : [b, c, g, a]));
  }
}

/** Both names of the mall, one above the other, before a wall. */
export function mallName(
  front: Front,
  s: number,
  y: number,
  wide: number,
  d: number,
  at: Point,
  drop: number,
  color = INK,
) {
  const put = (text: string, w: number, h: number) => {
    const [x, v, z] = front.at(s, h, d);
    return name(
      text,
      w,
      color,
      [[[x - at[0], v + drop, z - at[1]], front.turn]],
      { reach: 1500 },
    );
  };
  return [
    put("مول الإمارات", wide * 0.98, y + wide * 0.155),
    put("Mall of the Emirates", wide, y),
  ];
}

/** A dome of glass or tiles with ribs on it. */
export function domed(
  m: Model,
  [x, y, z]: Vec,
  r: number,
  high: number,
  skin: Finish,
  rib: Finish | null,
  { sides = 24, ribs = 12, wide = 0.12 } = {},
) {
  const line = Array.from({ length: 9 }, (_, i): Point => {
    const t = (i / 8) * (Math.PI / 2);
    return [Math.max(r * Math.cos(t), 0.001), high * Math.sin(t)];
  });
  turned(m, [x, y, z], line, skin, sides);
  if (!rib) return;
  for (let i = 0; i < ribs; i++) {
    const a = (i / ribs) * Math.PI * 2;
    m.bar(
      line
        .slice(0, 8)
        .map(
          ([q, h]): Vec => [
            x + Math.cos(a) * (q + 0.05),
            y + h,
            z + Math.sin(a) * (q + 0.05),
          ],
        ),
      wide,
      rib,
      3,
    );
  }
}

/** Builds a model in the metres of the site and sets it down at its place. */
export function placed(
  at: Point,
  ground: number,
  reach: number,
  build: (
    m: Model,
    lights: Lights,
    drop: number,
  ) => (THREE.Object3D | undefined)[] | undefined,
) {
  return () => {
    const m = new Model(reach);
    const lights = new Lights();
    const drop = LEVEL - ground;
    let extras: (THREE.Object3D | undefined)[] | undefined;
    m.at(-at[0], drop, -at[1], 0, () => {
      extras = build(m, lights, drop);
    });
    const group = m.build();
    for (const o of [...lights.build(at, drop), ...(extras ?? [])])
      if (o) group.add(o);
    return group;
  };
}

export interface Part {
  name: string;
  at: Point;
  build: () => THREE.Group;
}
export const part = (
  title: string,
  at: Point,
  ground: number,
  reach: number,
  build: Parameters<typeof placed>[3],
): Part => ({
  name: title,
  at: [MOE[0] + at[0], MOE[1] + at[1]],
  build: placed(at, ground, reach, build),
});
