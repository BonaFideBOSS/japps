// The golden stations of the Red and Green Line that opened between 2009 and
// 2014, in their three kinds: "street" stands on the pavement, "raised" is a
// smooth grey hull on columns, and "triple" spans three tracks between splayed
// struts. Proportions were read off photographs of a dozen of them.

import * as THREE from "three";
import {
  facade,
  finned,
  lamp,
  louvres,
  Model,
  metal,
  oval,
  paint,
  panels,
  rect,
  type Vec,
} from "../landmarks/coat";
import { lettering } from "../landmarks/dubai-mall";
import type { Point } from "../landmarks/kit";
import { keptAs, refade } from "../layers";
import { around, type MetroStation, type Strip } from "./data";
import { TRACK } from "./viaduct";

export type ClassicType = "street" | "raised" | "triple";
/** Seen along the heading of the station. */
export type Side = "left" | "right";

const GOLD = panels("#9c8562", 1.9, 1.05, 0, 0.42);
const EDGE = paint("#6d5d45", 0.2);
const SLOT = paint("#1d2327");
/** Metres between the bars in front of the glass. */
const BARS = 1.1;
const GLASS = finned("#9fa5a6", "#0d1318", 4.2, BARS);
const CLEAR = finned("#aeb3b1", "#3c4a50", 2.6, BARS);
const HOOP = metal("#92928c", 0.35);
const STEEL = metal("#999b99", 0.3);
const SOFFIT = panels("#7f6c57", 2.4, 2.4, 0, 0.6);
/** Louvres of one tone all over. */
export const slats = (hex: string, w: number, h: number) => {
  const plain = louvres(hex, w, h);
  return { ...plain, tint: [...plain.color.slice(0, 3), 0] };
};
const SLATS = slats("#62635f", 5.2, 0.3);
const DARK = slats("#565959", 4, 0.3);
const PLANK = metal("#8f8f89", 0.12);
const WHITE = metal("#d2d4d2", 0.15);
const HULL = panels("#86857f", 3, 3, 0, 0.35);
const POST = paint("#98948a", 0.2);
const FLOOR = paint("#a5a096", 0.4);
const LIGHT = lamp("#fff0d2", 1);
const PANE = facade("#4a5154", "#1c262c", {
  pane: 2.6,
  storey: 3.3,
  band: 0.07,
  pier: 0.04,
  depth: 0.1,
});
const DOORS = facade("#a7acae", "#34434b", {
  pane: 1.5,
  storey: 3.1,
  band: 0.05,
  pier: 0.05,
  depth: 0.15,
});
const FRAME = metal("#868680", 0.3);
const NAVY = lamp("#1c2c52", 0.6);
const BOARD = lamp("#eceeee", 0.5);

/** Smooth curve through [x, y] pairs in rising x. */
export function curve(points: Point[]) {
  const n = points.length - 1;
  const slope = (k: number) => {
    const [a, b] = [points[Math.max(k - 1, 0)], points[Math.min(k + 1, n)]];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  return (x: number) => {
    if (x <= points[0][0]) return points[0][1];
    if (x >= points[n][0]) return points[n][1];
    let i = 1;
    while (points[i][0] < x) i++;
    const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]];
    const w = x1 - x0;
    const t = (x - x0) / w;
    const [t2, t3] = [t * t, t * t * t];
    return (
      (2 * t3 - 3 * t2 + 1) * y0 +
      (t3 - 2 * t2 + t) * w * slope(i - 1) +
      (3 * t2 - 2 * t3) * y1 +
      (t3 - t2) * w * slope(i)
    );
  };
}

/** Shares of the half length, and metres above the rail. */
interface Shape {
  half: number;
  wide: number;
  /** Where the shell is widest. */
  axis: number;
  /** Lowest point of the glass, and how far it draws in down there. */
  deep: number;
  tuck: number;
  crest: Point[];
  /** Lower edge of the gold. */
  hem: Point[];
  /** Where the hoops reach the bottom. */
  mouth: number;
}

const SHAPES: Record<ClassicType, Shape> = {
  raised: {
    half: 59,
    wide: 14.4,
    axis: -2.2,
    deep: -4.4,
    tuck: 0.05,
    mouth: 0.63,
    crest: [
      [0, 12.4],
      [0.35, 12.2],
      [0.7, 11.2],
      [1, 9.4],
    ],
    hem: [
      [0, -2.2],
      [0.1, -1.6],
      [0.2, 0.2],
      [0.3, 2.3],
      [0.42, 4.9],
      [0.55, 7.2],
      [0.7, 8.6],
      [0.85, 8.7],
      [1, 8.3],
    ],
  },
  street: {
    half: 59,
    wide: 14.4,
    axis: -4,
    deep: -12,
    tuck: 0.09,
    mouth: 0.6,
    crest: [
      [0, 12.4],
      [0.35, 12.1],
      [0.7, 11],
      [1, 9.2],
    ],
    hem: [
      [0, -7.8],
      [0.1, -7],
      [0.2, -4.9],
      [0.3, -1.8],
      [0.42, 2.4],
      [0.55, 5.6],
      [0.7, 7.6],
      [0.85, 8.3],
      [1, 8.1],
    ],
  },
  triple: {
    half: 56,
    wide: 18.6,
    axis: -4,
    deep: -12,
    tuck: 0.2,
    mouth: 0.6,
    crest: [
      [0, 13.4],
      [0.35, 13.1],
      [0.7, 11.8],
      [1, 9.8],
    ],
    hem: [
      [0, -8.2],
      [0.12, -7.4],
      [0.25, -4.6],
      [0.38, -0.2],
      [0.52, 4.6],
      [0.68, 8],
      [0.85, 8.9],
      [1, 8.6],
    ],
  },
};
/** Degrees that stand for the glass below the widest line. */
const LOW = -40;
const RAD = Math.PI / 180;

function skin({ half, wide, axis, deep, tuck, crest, hem, mouth }: Shape) {
  const top = curve(crest);
  const low = curve(hem);
  const tip = top(1);
  const point = (x: number, deg: number, grow = 0): Vec => {
    const u = Math.min(Math.abs(x) / half, 1);
    const w = wide * (1 - 0.2 * u ** 2.4) + grow;
    const a = deg * RAD;
    const side = Math.cos(a) < 0 ? -1 : 1;
    const t = deg < 0 ? deg / LOW : deg > 180 ? (180 - deg) / LOW : 0;
    if (t > 0)
      return [x, axis - (axis - deep) * t, side * w * (1 - tuck * t * t)];
    return [x, axis + (top(u) - axis + grow) * Math.sin(a), w * Math.cos(a)];
  };
  /** Degrees round the shell at a height above the rail. */
  const turn = (y: number, u: number) =>
    y < axis
      ? (LOW * (axis - y)) / (axis - deep)
      : Math.asin(Math.min((y - axis) / (top(u) - axis), 1)) / RAD;
  const edge = (x: number) => {
    const u = Math.min(Math.abs(x) / half, 1);
    return turn(low(u), u);
  };
  /** How far the shell reaches along the track; the hoops lean outwards. */
  const reach = (deg: number) => {
    const d = deg > 90 ? 180 - deg : deg;
    const y =
      d < 0
        ? axis - ((axis - deep) * d) / LOW
        : axis + (tip - axis) * Math.sin(d * RAD);
    const f = (y - deep) / (tip - deep);
    const e = 0.22;
    const g =
      1 -
      (Math.hypot(Math.sqrt(Math.max(1 - f, 0)), e) - e) /
        (Math.hypot(1, e) - e);
    return half * (mouth + (1 - mouth) * g);
  };
  return { point, edge, reach, turn, top };
}
type Skin = ReturnType<typeof skin>;

/** Lengths of [from, to] that no street takes between two lines beside the track. */
function free(
  clear: Strip[],
  from: number,
  to: number,
  z0: number,
  z1: number,
) {
  let parts: Point[] = [[from, to]];
  for (const [a, b, c, d] of clear)
    if (c < z1 && d > z0)
      parts = parts.flatMap(([p, q]): Point[] => [
        [p, Math.min(q, a - 0.5)],
        [Math.max(p, b + 0.5), q],
      ]);
  return parts.filter(([p, q]) => q - p > 1.5);
}

/** Everything that hangs together above the concourse; y = 0 is the rail. */
function shell(type: ClassicType, shape: Shape, clear: Strip[]) {
  const m = new Model(1300);
  const s = skin(shape);
  const { point, edge, reach } = s;
  const { half } = shape;
  const glass = type === "triple" ? CLEAR : GLASS;
  /** Part of the shell between two hems, fitted to the leaning mouths. */
  const cover = (
    cols: number,
    rows: number,
    from: (x: number) => number,
    to: (x: number) => number,
    finish: typeof GOLD,
    size: [number, number] | undefined,
    grow = 0,
    inset = 0,
    [a, b]: Point = [0, 1],
  ) =>
    m.sheet(
      cols,
      rows,
      (i, v) => {
        const u = 2 * (a + (b - a) * i) - 1;
        let x = u * half;
        let deg = 90;
        for (let k = 0; k < 8; k++) {
          deg = from(x) + (to(x) - from(x)) * v;
          x = u * (reach(deg) - inset);
        }
        return point(x, deg, grow);
      },
      finish,
      size,
    );
  const back = (x: number) => 180 - edge(x);
  cover(44, 16, edge, back, GOLD, [half * 2, 42], 0.25, 0.2);
  // The gold is a skin with a dark cut edge.
  for (const p of [0, 1])
    m.sheet(
      40,
      1,
      (u, v) => {
        let x = (2 * u - 1) * half;
        for (let k = 0; k < 8; k++) x = (2 * u - 1) * (reach(edge(x)) - 0.2);
        const deg = p ? back(x) : edge(x);
        return point(x, deg + (p ? 0.4 : -0.4) * v, 0.26 - 0.3 * v);
      },
      EDGE,
    );
  slits(m, s, half);

  // Glass from the gold down, cut where a street runs below the hall.
  const floor = s.turn(-4.8, 0.3);
  const cut = clear.length > 0 && type !== "raised";
  for (const right of [true, false]) {
    const rim = (x: number) => edge(x) + 1.2;
    const start = cut ? () => floor : () => LOW;
    if (right) cover(36, 7, start, rim, glass, undefined);
    else
      cover(
        36,
        7,
        (x) => 180 - rim(x),
        () => 180 - start(),
        glass,
        undefined,
      );
    if (!cut) continue;
    const z = shape.wide * (1 - shape.tuck);
    const long = shape.mouth * half;
    for (const [p, q] of free(
      clear,
      -long,
      long,
      right ? z - 3 : -z,
      right ? z : 3 - z,
    ))
      m.sheet(
        Math.ceil((q - p) / 6),
        2,
        (u, v) => {
          const deg = right
            ? LOW + (floor - LOW) * v
            : 180 - floor + (floor - LOW) * v;
          return point(p + (q - p) * u, deg);
        },
        glass,
      );
  }
  if (cut)
    m.sheet(
      14,
      1,
      (u, v) => {
        const [x, , z] = point((2 * u - 1) * shape.mouth * half, floor);
        return [x, -4.85, z * (1 - 2 * v)];
      },
      HULL,
    );
  // Panelled lining, seen under the tongues; above a street it ends with the glass.
  const hang = cut ? floor + 1 : -42;
  cover(
    16,
    14,
    () => 180 - hang,
    () => hang,
    SOFFIT,
    [half * 2, 44],
    -1.25,
    1.2,
  );

  for (const e of [1, -1]) {
    // A hoop needs room for both feet; the glass within ends above a street.
    const busy = [false, true].map(
      (right) => cut && taken(clear, e, shape, right),
    );
    hoop(m, s, e, busy.some(Boolean) ? floor : LOW);
    gable(m, s, e, shape, type === "triple" ? 15 : 4.9, (z) =>
      busy[z > 0 ? 1 : 0] ? -4.85 : shape.deep,
    );
  }
  const hall = half * 1.24;
  if (type === "triple")
    m.box([0, -1.9, 0], [half * 1.16, 0.3, shape.wide * 1.7], FLOOR);
  for (const e of [1, -1]) {
    m.box([0, 7.6, e * 4], [hall * 0.9, 0.12, 0.5], LIGHT);
    // Beside three tracks the lines on the map take the place of platforms.
    if (type === "triple") continue;
    const z = TRACK + 1.6;
    m.box([0, 0.55, e * (z + 2.6)], [hall, 0.5, 5.2], FLOOR);
    m.box([0, 1.05, e * z], [hall, 2.5, 0.12], CLEAR);
  }
  // Bars that stand proud of the glass, and the ladder over the ridge.
  m.fine = true;
  const { axis } = shape;
  // In line with the bars drawn on the glass.
  for (let k = Math.ceil(shape.deep / BARS) + 1; k * BARS < 8.4; k++) {
    const y = k * BARS;
    for (const e of [1, -1]) {
      const at = (t: number, far: number): Vec => {
        let x = t * half;
        let deg = 0;
        for (let k = 0; k < 6; k++) {
          deg = s.turn(y, Math.min(Math.abs(x) / half, 1));
          x = t * (reach(deg) - 1.2);
        }
        const [px, py, z] = point(x, deg, far);
        return [px, y > axis ? py : y, e * z];
      };
      // Only where the gold leaves the glass open.
      const bare = (t: number) => {
        const [x] = at(t, 0);
        return s.turn(y, Math.abs(x) / half) < edge(x);
      };
      let from = 0;
      while (from < 1 && !bare(from)) from += 0.02;
      if (from > 0.96 || (cut && y < -4.8)) continue;
      const n = Math.max(Math.round((1 - from) * 9), 2);
      for (const d of [1, -1])
        m.sheet(
          n,
          1,
          (u, v) => at(d * (from + (1 - from) * u), 0.17 * v),
          STEEL,
        );
    }
  }
  for (const x of [half * 0.27, half * 0.27 + 0.7])
    m.sheet(
      16,
      1,
      (u, v) => {
        const deg = 52 + 92 * u;
        return point(x + v * 0.12, deg, 0.75);
      },
      EDGE,
    );
  if (type === "triple") {
    m.fine = false;
    struts(m, s, shape, clear);
  }
  m.fine = false;
  return m;
}

/** A street runs where a hoop would stand on this side. */
const taken = (clear: Strip[], e: number, shape: Shape, right: boolean) => {
  const x = e * shape.half * shape.mouth;
  const foot = shape.wide * (1 - shape.tuck);
  const [from, to] = right ? [foot - 2.5, foot] : [-foot, 2.5 - foot];
  return clear.some(
    ([a, b, c, d]) => a < x + 2 && b > x - 2 && c < to && d > from,
  );
};

/** Few long, thin dark windows of different lengths, spread in staggered rows. */
function slits(m: Model, { point, edge, reach }: Skin, half: number) {
  let row = 0;
  for (
    let deg = -36;
    deg <= 216;
    deg += deg < 0 || deg >= 180 ? 9 : 8.2, row++
  ) {
    const shift = (row * 0.382) % 1;
    for (let k = -7; k <= 7; k++) {
      const lot = Math.abs(Math.sin(row * 12.99 + k * 78.23) * 43758.5) % 1;
      if (lot < 0.52) continue;
      const long = 2.6 + ((lot * 7.31) % 1) ** 2 * 6.5;
      const x = (k + shift) * 10.8 + (lot - 0.5) * 2.4;
      const d = deg > 90 ? 180 - deg : deg;
      if (Math.abs(x) > half) continue;
      if (d < Math.max(edge(x - long / 2 - 0.2), edge(x + long / 2 + 0.2)) + 5)
        continue;
      if (Math.abs(x) > reach(deg) - 3.5 - long / 2) continue;
      m.sheet(
        Math.ceil(long / 3),
        1,
        (u, v) => {
          const [a, b] = [
            point(x + (u - 0.5) * long, deg, 0.37),
            0.5 * (v - 0.5),
          ];
          const w = point(x + (u - 0.5) * long, deg + 1, 0.37);
          const l = Math.hypot(w[1] - a[1], w[2] - a[2]) || 1;
          return [
            a[0],
            a[1] + ((w[1] - a[1]) / l) * b,
            a[2] + ((w[2] - a[2]) / l) * b,
          ];
        },
        SLOT,
        [long, 0.6],
      );
    }
  }
}

/** The broad grey band round a mouth, thinner over the tongue. */
function hoop(m: Model, { point, reach }: Skin, e: number, low: number) {
  const ring = (u: number) => low + (180 - 2 * low) * u;
  const at = (deg: number, off: number, grow: number): Vec => {
    const [x, y, z] = point(reach(deg) - off, deg, grow);
    return [e * x, y, z];
  };
  const lip = (deg: number) => {
    const d = Math.max(Math.sin(deg * RAD), 0);
    return 1.9 - 1.3 * d ** 1.5;
  };
  const band = (deg: number) => 1.45 - 0.55 * Math.max(Math.sin(deg * RAD), 0);
  for (const [a, b] of [
    // Along the outside, across the front, and back under the lining.
    [(d: number) => at(d, lip(d), 0.42), (d: number) => at(d, 0, 0.42)],
    [(d: number) => at(d, 0, 0.42), (d: number) => at(d, 0.35, 0.42 - band(d))],
    [
      (d: number) => at(d, 0.35, 0.42 - band(d)),
      (d: number) => at(d, 2.4, -1.3),
    ],
  ])
    m.sheet(40, 1, (u, v) => (v ? b : a)(ring(e > 0 ? u : 1 - u)), HOOP);
}

/** Glass wall under the tongue with an arch for the trains. */
function gable(
  m: Model,
  { point, reach }: Skin,
  e: number,
  { half, mouth }: Shape,
  gate: number,
  /** Where the glass ends at the bottom, right and left of the track. */
  low: (z: number) => number,
) {
  const foot = half * mouth;
  m.sheet(
    24,
    2,
    (u, v) => {
      const deg = -36 + 252 * (e > 0 ? u : 1 - u);
      const lean = Math.max(Math.sin(deg * RAD), 0) * 5;
      const x = Math.min(foot + lean, reach(deg)) - 1.5;
      const [, y, z] = point(x, deg, -1.3);
      const a = ((deg + 36) / 252) * Math.PI;
      const open: Vec = [
        foot - 1,
        0.4 + 4.9 * Math.abs(Math.sin(a)) ** 0.5,
        gate * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.45,
      ];
      const sole = Math.max(y, low(z));
      return [
        e * (x + (open[0] - x) * v),
        sole + (open[1] - sole) * v,
        z + (open[2] - z) * v,
      ];
    },
    GLASS,
  );
  // Steel rim of the arch.
  const rim = Array.from({ length: 13 }, (_, i): Vec => {
    const a = (i / 12) * Math.PI;
    return [
      e * (foot - 0.8),
      0.4 + 4.9 * Math.sin(a) ** 0.5,
      gate * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.45,
    ];
  });
  m.bar(rim, 0.22, STEEL, 4);
}

/** Stacks of broad sunshades that grow out of the glass next to the hoops. */
function fans(m: Model, s: Skin, { half }: Shape, side: Side) {
  const z = side === "right" ? 1 : -1;
  m.fine = true;
  for (const e of [1, -1])
    for (let k = 0; k < 7; k++) {
      const deg = -26 + k * 9.5;
      const x1 = s.reach(deg) - 1.6;
      const x0 = half * (0.3 + k * 0.018);
      m.sheet(
        7,
        2,
        (u, v) => {
          const x = x0 + (x1 - x0) * u;
          // Widest near the hoop, with a folded front edge.
          const out = 1.5 * Math.sin((Math.min(u * 1.25, 1) * Math.PI) / 2);
          const [px, y, pz] = s.point(x, deg, v ? out : -0.1);
          return [e * px, y - (v === 1 ? 0.28 : 0), z * pz];
        },
        STEEL,
      );
    }
  m.fine = false;
}

/** Thick light struts that carry a wide shell, splayed like trunks. */
function struts(m: Model, s: Skin, shape: Shape, clear: Strip[]) {
  const n = 10;
  for (const e of [1, -1])
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n - 0.5;
      const x0 = t * 2 * shape.half * (shape.mouth + 0.02);
      const x1 = x0 + t * 13;
      const z = shape.wide * (1 - shape.tuck) + 0.6;
      const [a, b] = e > 0 ? [z - 2, z] : [-z, 2 - z];
      if (!free(clear, x0 - 1, x0 + 1, a, b).length) continue;
      const end = s.edge(x1) + 4;
      const path = Array.from({ length: 7 }, (_, i): Vec => {
        const v = i / 6;
        const [px, y, pz] = s.point(
          x0 + (x1 - x0) * v ** 1.2,
          LOW + (end - LOW) * v,
          0.7 - 0.4 * v,
        );
        return [px, y, e * pz];
      });
      m.bar(path, 0.42, HOOP, 6, 0.24);
      // Lighter ribs between them carry the bars.
      m.fine = true;
      for (const d of [-0.34, 0, 0.34]) {
        const x = x0 + d * 13 + 3;
        const top = s.edge(x) + 2;
        if (Math.abs(x) > s.reach(top) - 2) continue;
        if (!free(clear, x - 0.8, x + 0.8, a, b).length) continue;
        m.sheet(
          1,
          6,
          (u, v) => {
            const [px, y, pz] = s.point(
              x + t * 9 * v,
              LOW + (Math.max(top, LOW + 1) - LOW) * v,
              0.42 * u,
            );
            return [px, y, e * pz];
          },
          HOOP,
        );
      }
      m.fine = false;
    }
}

/** Block with a raked end beside the track, seen from the side as [x, y]. */
function block(
  m: Model,
  side: Point[],
  z0: number,
  z1: number,
  finish = SLATS,
) {
  m.add(
    new THREE.ExtrudeGeometry(
      new THREE.Shape(side.map(([x, y]) => new THREE.Vector2(x, y))),
      { depth: z1 - z0, bevelEnabled: false },
    ).translate(0, 0, z0),
    finish,
  );
}

const lot = (a: number, b: number) =>
  Math.abs(Math.sin(a * 41.3 + b * 17.7) * 43758.5) % 1;

/**
 * Planks in front of a wall, in staggered groups that stand out by different
 * depths. `end` gives the raked edge at a height.
 */
export function planks(
  m: Model,
  [x0, end]: [number, (y: number) => number],
  [y0, y1]: Point,
  z: number,
  out: number,
  finish = PLANK,
  { long = 7.4, bare = 0.1, flip = 1 } = {},
) {
  let row = 0;
  for (let y = y0 + 0.25; y < y1 - 0.3; y += 0.62, row++) {
    const pack = Math.floor(row / 4);
    const stop = end(y);
    for (let k = -1; k * long < stop - x0; k++) {
      const seed = lot(row + 3, k + pack * 7);
      const shift = pack * 2.1 + (row % 4) * 0.35;
      const a = Math.max(x0, x0 + k * long + (shift % long));
      const b = Math.min(
        stop + 0.25 * (row % 2),
        a === x0 ? x0 + k * long + (shift % long) + long : a + long,
      );
      if (b - a < 0.8 || lot(k + pack * 5, row * 1.7) < bare) continue;
      const deep = 0.1 + 0.42 * seed ** 2;
      const h = 0.24 + 0.24 * lot(row, k + 11);
      const ring: Point[] = [
        [0, 0],
        [deep, 0.03],
        [deep, h - 0.03],
        [0, h],
      ];
      for (let i = 0; i < 3; i++)
        m.sheet(
          1,
          1,
          (u, v) => {
            const q = ring[i + v];
            const x = a + (b - a - 0.06) * u;
            return [flip * x, y + q[1], z + out * q[0]];
          },
          finish,
        );
      m.sheet(
        1,
        1,
        (u, v) => [flip * (b - 0.06), y + h * v, z + out * deep * u],
        finish,
      );
    }
  }
}

/** Grey door frame with a navy sign, on a wall that faces +z or -z. */
function portal(m: Model, x: number, y: number, z: number, out: number) {
  const at = z + out * 0.5;
  m.box([x, y, at], [5.4, 2.9, 0.8], DOORS);
  m.box([x, y + 2.9, at + out * 0.25], [6.6, 1.3, 1.4], FRAME);
  for (const d of [1, -1])
    m.box([x + d * 2.95, y, at + out * 0.25], [0.6, 2.9, 1.4], FRAME);
  m.box([x, y + 3.35, at + out * 1], [5.4, 0.45, 0.08], NAVY);
}

/** Smooth grey body like the hull of a boat, with louvred boxes on its ends. */
function hull(m: Model, s: Skin, shape: Shape) {
  const foot = shape.half * shape.mouth;
  const stop = BACK + 0.5;
  const line = curve([
    [0, 1],
    [foot - 1, 1],
    [foot + 1.5, 0.93],
    [foot + 6, 0],
    [stop, 0],
  ]);
  const half = (x: number) => {
    const u = Math.abs(x);
    const wide = Math.abs(s.point(Math.min(u, foot), LOW)[2]) + 0.75;
    return (
      10.9 - (u - foot > 0 ? (u - foot) * 0.02 : 0) + (wide - 10.9) * line(u)
    );
  };
  const cuts = [stop, 57, 48, foot + 6, foot + 3, foot + 1.5, foot - 1, 24, 12];
  const xs = [...cuts.map((x) => -x), 0, ...[...cuts].reverse()];
  const belly: Point[] = [
    [1, -4.72],
    [0.94, -5.2],
    [0.82, -5.66],
    [0.62, -6.02],
    [0.34, -6.22],
    [0, -6.26],
  ];
  const ring = [
    ...belly,
    ...belly
      .slice(0, -1)
      .reverse()
      .map(([z, y]): Point => [-z, y]),
  ];
  const n = xs.length - 1;
  m.sheet(
    n,
    ring.length - 1,
    (u, v) => {
      const x = xs[Math.round(u * n)];
      const [z, y] = ring[Math.round(v * (ring.length - 1))];
      return [x, y, z * half(x)];
    },
    HULL,
    [stop * 2, 24],
  );
  for (const e of [1, -1]) {
    m.sheet(
      n,
      1,
      (u, v) => {
        const x = xs[Math.round((e > 0 ? u : 1 - u) * n)];
        return [x, -4.72 + 0.36 * v, e * half(x)];
      },
      HOOP,
    );
    // Closed towards the track by the arc of its own section.
    m.sheet(
      ring.length - 1,
      1,
      (u, v) => {
        const [z, y] = ring[Math.round(u * (ring.length - 1))];
        return [e * stop, v ? -4.36 : y, -e * z * half(stop)];
      },
      HULL,
    );
  }
  m.sheet(
    n,
    1,
    (u, v) => {
      const x = xs[Math.round(u * n)];
      return [x, -4.36, half(x) * (1 - 2 * v)];
    },
    HULL,
  );
  for (const e of [1, -1]) ends(m, e, foot - 5, -4.4, [74.4, 72.6], 4.8);
  return m;
}

/** Middle of the track to the outside of the louvred boxes. */
const OUTER = 10.3;
/** Where the boxes end behind their raked screens. */
const BACK = 67.2;
const TOP = 1.7;

/** Raked edge of a screen at a height. */
const raked = (far: number, foot: number, lean: number) => (y: number) =>
  far - lean * ((TOP - y) / (TOP - foot));

/** Louvred screen that runs past the end of the box behind it. */
function screen(
  m: Model,
  e: number,
  z: number,
  from: number,
  foot: number,
  rake: (y: number) => number,
) {
  const [a, b] = z > 0 ? [OUTER - 0.7, OUTER] : [-OUTER, 0.7 - OUTER];
  const side: Point[] = [
    [e * from, foot],
    [e * rake(foot), foot],
    [e * rake(TOP), TOP],
    [e * from, TOP],
  ];
  block(m, side, a, b);
  block(
    m,
    [
      [e * (rake(foot) - 0.35), foot - 0.02],
      [e * (rake(foot) + 0.1), foot - 0.02],
      [e * (rake(TOP) + 0.1), TOP + 0.06],
      [e * (rake(TOP) - 0.35), TOP + 0.06],
    ],
    a - 0.12,
    b + 0.12,
    FRAME,
  );
}

/** The dark wall across an end below the trough, with the name beside it. */
function close(m: Model, e: number, foot: number, clear: Strip[] = []) {
  const x = e * (BACK + 0.2);
  for (const [p, q, c, d] of around(clear, [x - 0.2, x + 0.2, -5, 5], 2.4))
    m.box([(p + q) / 2, foot, (c + d) / 2], [0.4, -1.3 - foot, d - c], DARK);
  for (const z of [1, -1])
    m.box([x, -4.4, z * 7.3], [0.4, TOP - 0.3 + 4.4, 4.7], DARK);
  m.box([e * (BACK + 0.45), -3.4, e * 7.3], [0.12, 2.9, 4.1], BOARD);
  m.box([e * (BACK + 0.49), -3.4, e * 7.3], [0.14, 0.55, 4.1], NAVY);
}

/** The pair of louvred boxes at one end; the one on the right runs further. */
function ends(
  m: Model,
  e: number,
  from: number,
  foot: number,
  far: Point,
  lean: number,
) {
  for (const z of [1, -1]) {
    const rake = raked(z * e > 0 ? far[0] : far[1], foot, lean);
    block(
      m,
      [
        [e * from, foot],
        [e * BACK, foot],
        [e * BACK, TOP - 0.3],
        [e * from, TOP - 0.3],
      ],
      z > 0 ? 5 : 0.4 - OUTER,
      z > 0 ? OUTER - 0.4 : -5,
    );
    screen(m, e, z, from, foot, rake);
    m.fine = true;
    planks(
      m,
      [from + 3, (y) => rake(y) - 0.3],
      [foot, TOP],
      z * OUTER,
      z,
      PLANK,
      { flip: e },
    );
    m.fine = false;
  }
  close(m, e, foot);
}

/** Where the round stairs stand along the track. */
const CAGE = 51.4;

/** Louvred walls of a station that stands on the pavement. */
function walls(
  m: Model,
  shape: Shape,
  clear: Strip[],
  { bars, annex }: Options,
  cages: Point[],
) {
  const from = shape.half * shape.mouth - 4;
  const foot = shape.deep;
  /** Above this the walls bridge the streets below. */
  const sill = -4.8;
  for (const e of [1, -1]) {
    for (const z of [1, -1]) {
      const rake = raked(z * e > 0 ? 75 : 71.5, foot, 4.4);
      const glazed = bars === (z > 0 ? "right" : "left");
      const finish = glazed ? PANE : SLATS;
      const [a, b] = z > 0 ? [5, OUTER - 0.4] : [0.4 - OUTER, -5];
      const parts = free(
        clear.map(
          ([p, q, c, d]): Strip => (e > 0 ? [p, q, c, d] : [-q, -p, c, d]),
        ),
        from,
        rake(foot),
        z > 0 ? 5 : -OUTER,
        z > 0 ? OUTER : -5,
      );
      const whole = parts.length === 1 && parts[0][1] - parts[0][0] > 25;
      const base = whole ? foot : sill;
      block(
        m,
        [
          [e * from, base],
          [e * BACK, base],
          [e * BACK, TOP - 0.3],
          [e * from, TOP - 0.3],
        ],
        a,
        b,
        finish,
      );
      // Glazed fronts are flush; louvred ones hang on a screen.
      if (glazed)
        block(
          m,
          [
            [e * from, base],
            [e * (rake(base) - 0.3), base],
            [e * (rake(TOP) - 0.3), TOP],
            [e * from, TOP],
          ],
          z > 0 ? OUTER - 0.45 : -OUTER,
          z > 0 ? OUTER : 0.45 - OUTER,
          finish,
        );
      screen(m, e, z, glazed ? rake(TOP) - 5.2 : from, base, rake);
      if (!whole)
        for (const [p, q] of parts)
          m.box(
            [(e * (p + Math.min(q, BACK))) / 2, foot, (a + b) / 2],
            [Math.max(Math.min(q, BACK) - p, 0.5), sill - foot, b - a],
            finish,
          );
      // A round cage of stairs stands in a gap of the wall.
      const spot = cages.find((p) => p[0] * e > 0 && p[1] * z > 0);
      const drum = whole && spot && !glazed;
      if (drum) cage(m, spot[0], z * (OUTER + 0.4), foot);
      if (whole && !drum) portal(m, e * (from + 12), foot + 0.7, z * OUTER, z);
      m.fine = true;
      const low = whole ? foot + (drum ? 1.2 : 4.9) : sill;
      const style = glazed
        ? { long: 8.6, bare: 0.34, flip: e }
        : { long: 5.2, bare: 0.4, flip: e };
      const span = (p: number, q: (y: number) => number) =>
        planks(
          m,
          [p, q],
          [low, TOP],
          z * OUTER,
          z,
          glazed ? WHITE : PLANK,
          style,
        );
      if (drum) {
        span(from + 4, () => from + 17);
        span(from + 23.2, (y) => rake(y) - 0.4);
      } else span(from + 4, (y) => rake(y) - 0.4);
      m.fine = false;
    }
    close(m, e, foot, clear);
  }
  // Plant rooms carry on below the viaduct.
  if (annex && !clear.length) {
    m.solid(
      rect(24, 14.4).map(([a, b]): Point => [a + annex * 80, b]),
      foot,
      foot + 5.2,
      SLATS,
      POST,
    );
  }
}

/** Escape stairs in a round cage, with a raked foot. */
function cage(m: Model, x: number, z: number, foot: number) {
  const r = 2.3;
  const sill = foot + 3;
  const top = 2.6;
  const side = Math.sign(z);
  const ring = (g: number) =>
    oval(r + g, r + g, 16).map(([a, b]): Point => [x + a, z + b]);
  m.box([x, foot, z - side * 0.36], [6, TOP - foot, 0.1], DARK);
  m.solid(
    oval(0.9, 0.9, 10).map(([a, b]): Point => [x + a, z + b]),
    foot,
    top,
    DARK,
    FRAME,
  );
  for (const y of [sill, (sill + top) / 2, top])
    m.tower(
      [
        { y: y - 0.35, p: ring(0) },
        { y, p: ring(0.08) },
      ],
      HOOP,
      HOOP,
    );
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * 2 * Math.PI;
    m.box(
      [x + Math.cos(a) * r, sill, z + Math.sin(a) * r],
      [0.09, top - sill, 0.09],
      STEEL,
      -a,
    );
  }
  m.fine = true;
  // Flights wind up inside.
  for (let k = 0; k < 30; k++) {
    const a = k * 0.62;
    const y = sill + ((top - sill - 0.5) * k) / 30;
    m.box(
      [x + Math.cos(a) * 1.5, y, z + Math.sin(a) * 1.5],
      [1.3, 0.12, 0.7],
      FRAME,
      -a,
    );
  }
  m.fine = false;
}

/** Rounded louvred towers beside the tracks of a wide station. */
function towers(m: Model, shape: Shape, clear: Strip[], spots: Point[]) {
  for (const at of spots) {
    if (
      clear.some(
        ([a, b, c, d]) =>
          a < at[0] + 9.5 &&
          b > at[0] - 9.5 &&
          c < at[1] + 4.8 &&
          d > at[1] - 4.8,
      )
    )
      continue;
    const ring = (g: number) =>
      oval(9 + g, 4.2 + g, 28, 0, 3.4).map(
        ([a, b]): Point => [a + at[0], b + at[1]],
      );
    m.solid(ring(0), shape.deep, -1.6, SLATS, POST);
    m.fine = true;
    for (let y = shape.deep + 1.6; y < -2.2; y += 1.25)
      m.tower(
        [
          { y, p: ring(0.02) },
          { y: y + 0.06, p: ring(0.24) },
          { y: y + 0.4, p: ring(0.24) },
          { y: y + 0.46, p: ring(0.02) },
        ],
        PLANK,
        null,
      );
    m.fine = false;
  }
}

/** Columns and the block of stairs below a raised hull; y = 0 is the rail. */
function legs(ground: number, clear: Strip[]) {
  const m = new Model(900);
  const bottom = -ground - 0.8;
  const lid = -5.7;
  const open = (x: number, z: number) =>
    !clear.some(
      ([a, b, c, d]) =>
        x > a - 1.4 && x < b + 1.4 && z > c - 1.1 && z < d + 1.1,
    );
  for (const p of around(clear, [-9, 9, -4.2, 4.2], 3)) {
    if (p[1] - p[0] < 4) continue;
    const [x, z] = [(p[0] + p[1]) / 2, (p[2] + p[3]) / 2];
    const wide = p[1] - p[0] > 17;
    // Wider at the top, as if it hung from the hull.
    const plan = (g: number) =>
      rect(p[1] - p[0] - g, p[3] - p[2]).map(([a, b]): Point => [a + x, b + z]);
    m.tower(
      [
        { y: bottom, p: plan(wide ? 4 : 0) },
        { y: lid, p: plan(0) },
      ],
      DARK,
      null,
    );
    if (p[1] - p[0] > 8)
      for (const s of [1, -1])
        m.box(
          [x, bottom + 0.8, s * (p[3] - p[2]) * 0.5 + z],
          [4.4, 2.7, 0.3],
          DOORS,
        );
  }
  for (const at of [-64, -51, -38, -25, 25, 38, 51, 64]) {
    const pair = [1, -1].map((side) =>
      [0, 2.5, -2.5, 5, -5]
        .flatMap((dx) =>
          [6.2, 5, 7.6, 3.4, 9].map((z): Point => [at + dx, side * z]),
        )
        .find(([x, z]) => open(x, z)),
    );
    // Between two streets there may be room for one in the middle.
    if (!pair.some(Boolean) && open(at, 0.35)) pair.push([at, 0.35]);
    for (const spot of pair) {
      if (!spot) continue;
      const plan = rect(1.9, 1.3).map(
        ([a, b]): Point => [a + spot[0], b + spot[1]],
      );
      m.tower(
        [
          { y: bottom, p: plan },
          { y: lid, p: plan },
        ],
        POST,
        null,
      );
    }
  }
  return m;
}

/** Metres from a spot beside the station to the nearest footbridge. */
function toBridge({ at, tubes }: MetroStation, shift: number) {
  const [x, z, , , turn] = at;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const lines = (tubes ?? []).map((tube) => {
    const line: Point[] = [];
    for (let i = 0; i < tube.length; i += 2) {
      const [dx, dz] = [tube[i] - x, tube[i + 1] - z];
      line.push([dx * c - dz * s, dx * s + dz * c - shift]);
    }
    return line;
  });
  return (px: number, pz: number) => {
    let best = 1e9;
    for (const line of lines)
      for (let i = 1; i < line.length; i++) {
        const [[ax, az], [bx, bz]] = [line[i - 1], line[i]];
        const [ux, uz] = [bx - ax, bz - az];
        const t = ((px - ax) * ux + (pz - az) * uz) / (ux * ux + uz * uz || 1);
        const k = Math.min(Math.max(t, 0), 1);
        best = Math.min(best, Math.hypot(px - ax - ux * k, pz - az - uz * k));
      }
    return best;
  };
}

const models = new Map<string, THREE.Group>();
/** Stations of one kind share their geometry. */
function shared(key: string, make: () => THREE.Group) {
  let group = models.get(keptAs(key));
  if (!group) {
    group = make();
    models.set(keptAs(key), group);
  }
  const copy = group.clone();
  refade(copy); // the quality may have changed since the first was made
  return copy;
}

/** White board with a navy name, a little in front of the louvres. */
function named(text: string, end: 1 | -1, side: Side) {
  const z = side === "right" ? 1 : -1;
  const m = new Model(1200);
  const [x, out] = [end * 53, z * (OUTER + 0.75)];
  m.box([x, -3.3, out], [9.2, 4.2, 0.3], BOARD);
  m.box([x, -3.32, out + z * 0.02], [9.24, 0.7, 0.3], NAVY);
  const group = m.build();
  const word = lettering(text, 6.8, "#1d2b57");
  word.position.set(x, -0.95, out + z * 0.19);
  if (z < 0) word.rotation.y = Math.PI;
  group.add(word);
  return new THREE.Group().add(group);
}

export interface Options {
  /** Side whose louvres give way to dark glass behind white bars. */
  bars?: Side;
  /** Metres that the hall stands to the right of the line on the map. */
  shift?: number;
  /** Broad sunshades stacked on the glass beside the hoops, on this side. */
  shades?: Side;
  /** Name on a white board across the louvres of one box: along (1 or -1), side. */
  board?: { text: string; end: 1 | -1; side: Side };
  /** End with a low building below the viaduct: 1 ahead, -1 behind. */
  annex?: 1 | -1;
}

export function classic(
  site: MetroStation,
  type: ClassicType,
  { bars, shift = 0, annex, shades, board }: Options = {},
) {
  const [x, z, y, ground, turn] = site.at;
  const up = y - ground;
  const group = new THREE.Group();
  const reach = SHAPES[type].wide * (1 - SHAPES[type].tuck);
  // Only streets that pass below the hall matter.
  const clear = (site.clear ?? [])
    .map(([a, b, c, d]): Strip => [a, b, c - shift, d - shift])
    .filter(([, , c, d]) => c < reach - 0.6 && d > 0.6 - reach);
  if (type === "raised") {
    group.add(
      shared([type, shades].join(), () => {
        const shape = SHAPES[type];
        const m = hull(shell(type, shape, []), skin(shape), shape);
        if (shades) fans(m, skin(shape), shape, shades);
        return m.build();
      }),
      legs(up, clear).build(),
    );
  } else {
    // Glass and walls go a little below the pavement.
    const deep = -Math.max(Math.ceil(up * 2 + 0.8) / 2, 8);
    const hem = SHAPES[type].hem.map(
      ([u, h]): Point => [
        u,
        // Nothing hangs into a street.
        Math.max(clear.length ? -4.6 : h < 0 ? h * (-deep / 12) : h, h),
      ],
    );
    const shape = { ...SHAPES[type], deep, hem };
    // Stairs and louvred towers keep out of the way of footbridges.
    const away = toBridge(site, shift);
    const spots = (
      type === "street"
        ? [
            [CAGE, OUTER],
            [-CAGE, -OUTER],
          ]
        : [1, -1].flatMap((e) => [1, -1].map((s) => [e * 51.5, s * 12.6]))
    ).filter(
      ([a, b]) => away(a, b) > (type === "street" ? 6.5 : 12),
    ) as Point[];
    const make = () => {
      const m = shell(type, shape, clear);
      if (type === "street") walls(m, shape, clear, { bars, annex }, spots);
      else towers(m, shape, clear, spots);
      return m.build();
    };
    group.add(
      clear.length
        ? make()
        : shared([type, deep, bars, annex, spots].join(), make),
    );
  }
  if (board) group.add(named(board.text, board.end, board.side));
  for (const part of group.children) part.position.set(0, y, shift);
  group.position.set(x, 0, z);
  group.rotation.y = turn;
  return group;
}
