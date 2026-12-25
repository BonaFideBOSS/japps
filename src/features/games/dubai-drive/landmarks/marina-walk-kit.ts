// The quays of Dubai Marina as lines that things are built along, and the
// furniture of the promenade in its exact shapes.
import { type Finish, lamp, type Model, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import type { Bank } from "./marina-walk-data";
import { led, ribs, steel } from "./marina-walk-skin";

/** Height of the promenade above the water. */
export const LEVEL = 1.7;

/** A place on the edge of the quay: `left` points inland. */
export interface Frame {
  s: number;
  x: number;
  z: number;
  left: Point;
  /** Metres of paving behind the edge. */
  room: number;
  /** How much higher the ground lies at the edge, 10 m and further inland. */
  rise: [number, number, number];
}

const numbers = (text: string) =>
  text ? text.split(" ").map((v) => Number.parseInt(v, 10)) : [];

export class Quay {
  readonly length: number;
  readonly bank: Bank;
  /** Palms in the beds: metres along the bank, x and z. */
  readonly palms: [number, number, number][] = [];
  private points: Frame[] = [];

  constructor(bank: Bank) {
    this.bank = bank;
    const palms = numbers(bank.palms);
    for (let i = 0; i < palms.length; i += 3)
      this.palms.push([palms[i], palms[i + 1] / 10, palms[i + 2] / 10]);
    const steps = numbers(bank.line);
    const room = numbers(bank.room);
    const rise = new Map<number, [number, number, number]>();
    const up = numbers(bank.rise);
    for (let i = 0; i < up.length; i += 4)
      rise.set(up[i], [up[i + 1] / 100, up[i + 2] / 100, up[i + 3] / 100]);
    let [x, z, s] = [0, 0, 0];
    const line: Point[] = [];
    for (let i = 0; i < steps.length; i += 2) {
      x += steps[i] / 10;
      z += steps[i + 1] / 10;
      line.push([x, z]);
    }
    line.forEach(([px, pz], i) => {
      const a = line[Math.max(i - 1, 0)];
      const b = line[Math.min(i + 1, line.length - 1)];
      const unit = (p: Point, q: Point): Point => {
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        return [(q[1] - p[1]) / l, (p[0] - q[0]) / l];
      };
      const before = i ? unit(a, [px, pz]) : unit([px, pz], b);
      const after = i < line.length - 1 ? unit([px, pz], b) : before;
      const k =
        1 / Math.max(1 + before[0] * after[0] + before[1] * after[1], 0.8);
      if (i) s += Math.hypot(px - a[0], pz - a[1]);
      this.points.push({
        s,
        x: px,
        z: pz,
        left: [(before[0] + after[0]) * k, (before[1] + after[1]) * k],
        room: room[i] / 10,
        rise: rise.get(i) ?? [0, 0, 0],
      });
    });
    this.length = s;
    // The ways down to a low quay need lines of their own.
    for (const [a, b] of bank.low ?? [])
      for (const k of [a, a + 2, a + 4, a + 6, b - 6, b - 4, b - 2, b])
        this.points.push(this.between(k));
    this.points.sort((a, b) => a.s - b.s);
  }

  /** The edge sinks within six metres where the bank says so. */
  private sunk(f: Frame): Frame {
    let drop = 0;
    for (const [a, b, deep] of this.bank.low ?? []) {
      const t = Math.min(Math.max(Math.min(f.s - a, b - f.s) / 6, 0), 1);
      drop = Math.max(drop, deep * t * t * (3 - 2 * t));
    }
    const [x, y, z] = f.rise;
    return drop ? { ...f, rise: [x - drop, y, z] } : f;
  }

  at(s: number): Frame {
    return this.sunk(this.between(s));
  }

  private between(s: number): Frame {
    const { points } = this;
    let [lo, hi] = [0, points.length - 1];
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (points[mid].s <= s) lo = mid;
      else hi = mid;
    }
    const [a, b] = [points[lo], points[hi]];
    const t = Math.min(Math.max((s - a.s) / (b.s - a.s || 1), 0), 1);
    const mix = (p: number, q: number) => p + (q - p) * t;
    return {
      s,
      x: mix(a.x, b.x),
      z: mix(a.z, b.z),
      left: [mix(a.left[0], b.left[0]), mix(a.left[1], b.left[1])],
      room: mix(a.room, b.room),
      rise: [0, 1, 2].map((k) => mix(a.rise[k], b.rise[k])) as Frame["rise"],
    };
  }

  /** Frames from one place to another, with every bend between them. */
  span(from: number, to: number): Frame[] {
    const inner = this.points.filter(
      ({ s }) => s > from + 0.25 && s < to - 0.25,
    );
    return [this.at(from), ...inner.map((f) => this.sunk(f)), this.at(to)];
  }
}

/** Offsets are metres inland from the edge, heights count from the promenade. */
export type Line = (f: Frame) => Point[];
const PUSH = "push";

/** A cross-section drawn along the quay, seen from the right of its points. */
export function loft(
  m: Model,
  frames: Frame[],
  [ox, oz]: Point,
  section: Point[] | Line,
  finish: Finish,
) {
  const lines = frames.map((f) =>
    typeof section === "function" ? section(f) : section,
  );
  const position: number[] = [];
  const normal: number[] = [];
  const at: number[] = [];
  const index: number[] = [];
  const n = lines[0].length;
  frames.forEach((f, i) => {
    const l = Math.hypot(...f.left) || 1;
    const base = LEVEL + f.rise[0];
    for (let k = 1; k < n; k++) {
      const [p, q] = [lines[i][k - 1], lines[i][k]];
      const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
      // Inland is to the left, so the outside of an upward line looks away.
      // A band that shrinks to nothing is level ground: it needs a normal too.
      const side = long ? -(q[1] - p[1]) / long : 0;
      const up = long ? (q[0] - p[0]) / long : 1;
      const v = position.length / 3;
      for (const [d, y] of [p, q]) {
        position.push(
          f.x + f.left[0] * d - ox,
          base + y,
          f.z + f.left[1] * d - oz,
        );
        normal.push((f.left[0] / l) * side, up, (f.left[1] / l) * side);
        if (Math.abs(up) > 0.7) at.push(-d, f.s);
        else at.push(f.s, y);
      }
      const back = (n - 1) * 2;
      if (i) index.push(v - back, v, v + 1, v - back, v + 1, v - back + 1);
    }
  });
  m[PUSH]({ position, normal, at, index, finish });
}

/** Loose quads: each four corners in turn, seen from the side they turn to. */
export function quads(m: Model, corners: Vec[], finish: Finish) {
  const position: number[] = [];
  const normal: number[] = [];
  const at: number[] = [];
  const index: number[] = [];
  for (let i = 0; i < corners.length; i += 4) {
    const [a, b, , d] = corners.slice(i, i + 4);
    const [e, f] = [
      [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      [d[0] - a[0], d[1] - a[1], d[2] - a[2]],
    ];
    const c = [
      e[1] * f[2] - e[2] * f[1],
      e[2] * f[0] - e[0] * f[2],
      e[0] * f[1] - e[1] * f[0],
    ];
    const l = Math.hypot(...c) || 1;
    const v = position.length / 3;
    const [w, h] = [Math.hypot(...e), Math.hypot(...f)];
    for (let k = 0; k < 4; k++) {
      position.push(...corners[i + k]);
      normal.push(c[0] / l, c[1] / l, c[2] / l);
      at.push(k === 1 || k === 2 ? w : 0, k > 1 ? h : 0);
    }
    index.push(v, v + 1, v + 2, v, v + 2, v + 3);
  }
  m[PUSH]({ position, normal, at, index, finish });
}

/** Inland offset, height above the promenade, half width: a post from its foot. */
const POST: readonly (readonly [number, number, number])[] = [
  [0.36, 0.015, 0.16],
  [0.3, 0.16, 0.118],
  [0.262, 0.36, 0.098],
  [0.252, 0.58, 0.086],
  [0.285, 0.8, 0.07],
  [0.36, 0.98, 0.052],
  [0.45, 1.1, 0.036],
];
/** Middle of a bar at height y: they all lie on the line of the posts. */
const lean = (y: number) => {
  const i = Math.max(
    POST.findIndex((p) => p[1] >= y),
    1,
  );
  const [a, b] = [POST[i - 1], POST[i]];
  return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
};
const BARS = [0.12, 0.265, 0.41, 0.555, 0.7, 0.845, 0.975].map(
  (y): Point => [lean(y), y],
);
const HAND: Point = [0.46, 1.145];

const BAR = steel("#b3b7bb", 0.5);
const FIN = steel("#a7abaf", 0.62);
const GRIP = steel("#bfc2c4", 0.06);
const LIGHT = led();
const LINK = steel("#9fa3a7", 0.4);

/** Prism of `sides` round a line of the railing. */
const tube = ([d, y]: Point, r: number, sides: number): Point[] =>
  Array.from({ length: sides + 1 }, (_, i): Point => {
    const a = -(i / sides) * Math.PI * 2 + 0.6;
    return [d + Math.cos(a) * r, y + Math.sin(a) * r];
  });

/** Painted white before the hotel and round Pier 7. */
const WHITE = steel("#e4e6e7", 0.3);

/** The railing seen from afar: flat bars, flat posts, the fat handrail. */
export function railFar(m: Model, frames: Frame[], o: Point, white = false) {
  for (const [d, y] of BARS)
    loft(
      m,
      frames,
      o,
      [
        [d, y - 0.013],
        [d, y + 0.013],
      ],
      white ? WHITE : BAR,
    );
  loft(m, frames, o, tube(HAND, 0.047, 5), white ? WHITE : GRIP);
  loft(
    m,
    frames,
    o,
    [
      [HAND[0] - 0.03, HAND[1] - 0.075],
      [HAND[0] - 0.05, HAND[1] - 0.035],
    ],
    LIGHT,
  );
}

const LINE = steel("#bfc2c4", 1);
/** The handrail as a line that still shows from the other bank, and at night
 * the violet light below it; nearby it hides inside the round one. */
export const handrail = (m: Model, frames: Frame[], o: Point) =>
  loft(
    m,
    frames,
    o,
    [
      [HAND[0], HAND[1] - 0.04],
      [HAND[0], HAND[1] + 0.04],
    ],
    LINE,
  );

/** One post: a curved plate of steel; x runs inland from the edge. */
export function post(m: Model, far: boolean, white = false) {
  const list = far ? [POST[0], POST[3], POST[5], POST[6]] : POST;
  const c: Vec[] = [];
  const half = 0.024;
  for (let i = 1; i < list.length; i++) {
    const [[d0, y0, w0], [d1, y1, w1]] = [list[i - 1], list[i]];
    if (far) {
      c.push([d0 - w0, y0, 0], [d0 + w0, y0, 0]);
      c.push([d1 + w1, y1, 0], [d1 - w1, y1, 0]);
      c.push([d0, y0, -0.03], [d0, y0, 0.03], [d1, y1, 0.03], [d1, y1, -0.03]);
      continue;
    }
    c.push([d0 - w0, y0, half], [d0 + w0, y0, half]);
    c.push([d1 + w1, y1, half], [d1 - w1, y1, half]);
    c.push([d0 + w0, y0, -half], [d0 - w0, y0, -half]);
    c.push([d1 - w1, y1, -half], [d1 + w1, y1, -half]);
    // Flanges along both edges, a little wider than the web.
    for (const e of [-1, 1]) {
      const [a, b] = [d0 + w0 * e, d1 + w1 * e];
      const t = 0.036 * e;
      c.push([a, y0, t], [a, y0, -t], [b, y1, -t], [b, y1, t]);
    }
  }
  quads(m, c, white ? WHITE : FIN);
  if (far) return;
  m.box([0.36, 0, 0], [0.38, 0.018, 0.15], LINK);
  for (const d of [0.2, 0.52])
    for (const t of [-0.055, 0.055])
      m.box([d, 0.018, t], [0.03, 0.022, 0.03], GRIP);
}

/** Round bars for whoever stands at the railing. */
export function railNear(m: Model, frames: Frame[], o: Point, white = false) {
  for (const bar of BARS)
    loft(m, frames, o, tube(bar, 0.019, 4), white ? WHITE : BAR);
  loft(m, frames, o, tube(HAND, 0.05, 10), white ? WHITE : GRIP);
}

const POLE = metal("#a9adaf");
const GLASS = lamp("#e9dfc9", 1);
const DARK = metal("#6f7376");

function round(
  m: Model,
  [x, y, z]: Vec,
  profile: Point[],
  finish: Finish,
  sides: number,
) {
  m.sheet(
    sides,
    profile.length - 1,
    (u, v) => {
      const [r, h] = profile[Math.round(v * (profile.length - 1))];
      const a = -u * Math.PI * 2;
      return [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r];
    },
    finish,
    [profile[0][0] * 6.283 || 1, 1],
  );
}

export { round };

const NAVY = paint("#2c1b60", 0.16);
const LINES = paint("#e9e9f2", 0.35);
/** A flat round picture on a board, seen from both sides. */
function dot(
  m: Model,
  x: number,
  y: number,
  r: number,
  f: Finish,
  out = 0.018,
) {
  const c: Vec[] = [];
  for (const e of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const at = (k: number): Vec => {
        const a = ((k * e) / 8) * Math.PI * 2;
        return [x + Math.cos(a) * r, y + Math.sin(a) * r, out * e];
      };
      c.push([x, y, out * e], at(i * 2), at(i * 2 + 1), at(i * 2 + 2));
    }
  quads(m, c, f);
}

/** Two violet boards on a lamp that tell who may use which lane. */
export function banners(
  m: Model,
  x: number,
  y: number,
  z: number,
  turn: number,
) {
  m.at(x, y, z, turn, () => {
    for (const e of [-1, 1]) {
      m.box([e * 0.39, 2.9, 0], [0.56, 1.3, 0.025], NAVY);
      for (const h of [2.92, 4.17])
        m.box([e * 0.36, h, 0], [0.64, 0.03, 0.035], POLE);
      for (let i = 0; i < 4; i++)
        dot(m, e * 0.39, 3.95 - i * 0.29, 0.115, LINES);
    }
  });
}

/** A violet cloth with a white flower on the water side of a lamp. */
export function cloth(m: Model, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    m.box([-0.5, 2.7, 0], [0.8, 1.8, 0.02], paint("#3a2366", 0.2));
    for (const h of [2.68, 4.5]) m.box([-0.46, h, 0], [0.92, 0.03, 0.04], POLE);
    const c: Vec[] = [];
    for (const e of [-1, 1])
      for (let i = 0; i < 8; i++) {
        const at = (r: number, k: number): Vec => {
          const a = ((i + k) / 8) * Math.PI * 2 * e;
          return [-0.5 + Math.cos(a) * r, 3.65 + Math.sin(a) * r, 0.016 * e];
        };
        c.push(at(0.05, 0), at(0.17, -0.2), at(0.27, 0), at(0.17, 0.2));
      }
    quads(m, c, LINES);
  });
}

/** Red plate with two crossed-out pictures: no bicycles, no scooters. */
export function ban(m: Model, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    m.box([0, 2.5, 0.09], [0.42, 0.86, 0.02], paint("#c62a2a", 0.25));
    for (const h of [2.75, 3.12]) {
      dot(m, 0, h, 0.15, paint("#f1efec", 0.3), 0.108);
      m.box(
        [0, h - 0.12, 0.112],
        [0.03, 0.24, 0.006],
        paint("#c62a2a"),
        0,
        0.8,
      );
    }
  });
}

/** Slim square pole with a flat disc on top; its light shines up against it. */
export function discLamp(m: Model, [x, y, z]: Vec) {
  m.box([x, y, z], [0.13, 4.9, 0.13], POLE);
  round(
    m,
    [x, y, z],
    [
      [0.08, 4.8],
      [0.2, 4.98],
    ],
    GLASS,
    8,
  );
  round(
    m,
    [x, y, z],
    [
      [0.2, 5.02],
      [0.56, 5.1],
      [0.56, 5.15],
      [0.001, 5.19],
    ],
    paint("#d6d8d6", 0.75),
    14,
  );
}

/** Steel pole with a glass cone, wide side up, and a flat lid. */
export function lampPost(m: Model, [x, y, z]: Vec) {
  round(
    m,
    [x, y, z],
    [
      [0.085, 0],
      [0.075, 4.72],
    ],
    POLE,
    7,
  );
  round(
    m,
    [x, y, z],
    [
      [0.1, 4.68],
      [0.33, 5.2],
    ],
    GLASS,
    10,
  );
  round(
    m,
    [x, y, z],
    [
      [0.36, 5.19],
      [0.37, 5.25],
      [0.001, 5.29],
    ],
    DARK,
    10,
  );
}

const SLATS = ribs("#c9662a", 0.042, "#3a2114");
const MOULD = paint("#aeb8b8", 0.12);
/** Half the thickness of the moulded ends. */
const CAST = 0.06;
/** The seat from its front edge to the top of the back; depth, then height. */
const SEAT: Point[] = [
  [0.4, 0.4],
  [0.3, 0.435],
  [0.05, 0.42],
  [-0.1, 0.44],
  [-0.2, 0.52],
  [-0.27, 0.68],
  [-0.33, 0.86],
];

/** Ribs of orange timber from the front of the seat to the top of the back,
 * between two moulded ends. Faces local +z. */
export function bench(m: Model, x: number, y: number, z: number, turn: number) {
  m.at(x, y, z, turn, () => {
    m.sheet(
      1,
      SEAT.length - 1,
      (u, v) => {
        const [d, h] = SEAT[Math.round(v * (SEAT.length - 1))];
        return [(u - 0.5) * 1.78, h, d];
      },
      SLATS,
      [1.78, 1],
    );
    m.sheet(
      1,
      SEAT.length - 1,
      (u, v) => {
        const [d, h] = SEAT[Math.round(v * (SEAT.length - 1))];
        return [(u - 0.5) * 1.78, h - 0.05, d - 0.03];
      },
      SLATS,
      [1.78, 1],
    );
    for (const e of [-0.92, 0.92]) {
      const c: Vec[] = [];
      const foot = [0.24, 0.2, 0.06, -0.02, -0.08, -0.14, -0.2];
      for (const t of [-CAST, CAST])
        for (let i = 1; i < SEAT.length; i++) {
          const [[d0, h0], [d1, h1]] = [SEAT[i - 1], SEAT[i]];
          const low = (k: number) => (k > 3 ? 0.44 - (k - 3) * 0.05 + 0.16 : 0);
          c.push(
            [e + t, h0 + 0.03, d0 + 0.02],
            [e + t, h1 + 0.03, d1 + 0.02],
            [e + t, i > 3 ? SEAT[i][1] - 0.14 : low(i), foot[i]],
            [e + t, i > 4 ? SEAT[i - 1][1] - 0.14 : low(i - 1), foot[i - 1]],
          );
        }
      quads(m, c, MOULD);
      const rim: Vec[] = [];
      for (let i = 1; i < SEAT.length; i++) {
        const [[d0, h0], [d1, h1]] = [SEAT[i - 1], SEAT[i]];
        rim.push(
          [e - CAST, h0 + 0.03, d0 + 0.02],
          [e + CAST, h0 + 0.03, d0 + 0.02],
          [e + CAST, h1 + 0.03, d1 + 0.02],
          [e - CAST, h1 + 0.03, d1 + 0.02],
        );
      }
      rim.push(
        [e - CAST, 0, 0.24],
        [e + CAST, 0, 0.24],
        [e + CAST, 0.43, 0.42],
        [e - CAST, 0.43, 0.42],
      );
      quads(m, rim, MOULD);
    }
  });
}

const DRUM = ribs("#8f9496", 0.075, "#24282a");
/** Round bin of upright grey slats with a hood. */
export function bin(m: Model, at: Vec) {
  round(
    m,
    at,
    [
      [0.29, 0.05],
      [0.33, 0.9],
    ],
    DRUM,
    14,
  );
  round(
    m,
    at,
    [
      [0.35, 0.88],
      [0.355, 0.95],
      [0.24, 0.98],
      [0.2, 0.9],
    ],
    DARK,
    14,
  );
}

const RUST = ribs("#8a4630", 0.085, "#2a1511");
const LID = paint("#7d3d2a", 0.1);
/** Litter box of upright flat bars in rust red, open on both long sides. */
export function litterBox(m: Model, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0.05, 0], [0.74, 0.62, 0.54], RUST);
    for (const e of [-0.34, 0.34]) m.box([e, 0.67, 0], [0.06, 0.24, 0.54], LID);
    m.box([0, 0.67, 0], [0.62, 0.24, 0.3], paint("#1a1514"));
    m.box([0, 0.91, 0], [0.8, 0.07, 0.6], LID);
  });
}
