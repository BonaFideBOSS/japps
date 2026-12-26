// Orra Marina: a round tower whose balconies run round it in waves, turned by half
// a wave from floor to floor, on a two-storey foot of green glass, under a round
// crown with an open gallery. The waves were laid flat from photographs from the
// street of December 2026; the side towards the harbour follows the front (a guess).
import { type Finish, metal, paint, paved } from "./coat";
import type { Point } from "./kit";
import {
  chest,
  count,
  Faces,
  glazed,
  long,
  near,
  on,
  pane,
  type Street,
  spot,
} from "./nasaq-kit";
import { shade } from "./street-kit";
import { letters } from "./street-signs";

/** Lower edge of the first balcony, storeys, height of one. */
const FIRST = 8.6;
const F = 3.5;
const STOREYS = 28;
const TOP = FIRST + F * STOREYS;
/** Middle line of the balconies: half its length and width, curve of both ends. */
const HALF = 23.8;
const SIDE = 12.6;
const BOW = 26;
const TURN = 3;
/** The swing of a wave to both sides of that line, and their number round it. */
const SWING = 0.88;
const WAVES = 16;

const WHITE = paint("#e6e3dc", 0.16);
const JOINT = paint("#8f8f8c");
const EDGE = paint("#3f4243");
const SOFFIT = paint("#9d9280", 0.08);
const FLOOR = paint("#a89d8d", 0.05);
const WALL = paint("#d8cdbc", 0.12);
const STEEL = metal("#b7bcbe", 0.05);
const BLUE = { hex: "#1e6390", body: 0.84 };
/** Stone of the pillars at the corners of the foot, grey slabs with joints. */
const PILLAR = paved("#a6a9ac", 1.2, 0.9, 0.08);
const WINDOW = { frame: "#e9e3d5", glass: "#38648c", bar: 0.08, depth: 0.05 };
const TEAL = { frame: "#123f40", glass: "#0f6964", bar: 0.03, depth: 0.02 };

interface Bead {
  at: Point;
  /** Way out of the tower, and metres along the line from the middle of the front. */
  out: Point;
  s: number;
}

/**
 * The middle line of the balconies from the middle of the front once round the
 * tower to the right, closer steps at the front than at the back.
 */
const LINE: Bead[] = (() => {
  const lean = Math.asin((SIDE - TURN) / (BOW - TURN));
  const back = HALF - BOW;
  const side = back + (BOW - TURN) * Math.cos(lean);
  const quarter = (steps: [number, number, number]): Bead[] => {
    const list: Bead[] = [];
    for (const i of count(0, steps[0])) {
      const t = (lean * i) / steps[0];
      const out: Point = [Math.sin(t), Math.cos(t)];
      list.push({ at: [BOW * out[0], back + BOW * out[1]], out, s: BOW * t });
    }
    for (const i of count(1, steps[1])) {
      const t = lean + ((Math.PI / 2 - lean) * i) / steps[1];
      const out: Point = [Math.sin(t), Math.cos(t)];
      list.push({
        at: [
          (BOW - TURN) * Math.sin(lean) + TURN * out[0],
          side + TURN * out[1],
        ],
        out,
        s: BOW * lean + TURN * (t - lean),
      });
    }
    const s = list[list.length - 1].s;
    for (const i of count(1, steps[2]))
      list.push({
        at: [SIDE, side - (side * i) / steps[2]],
        out: [1, 0],
        s: s + (side * i) / steps[2],
      });
    return list;
  };
  const near = quarter([14, 6, 8]);
  const far = quarter([6, 4, 8]);
  const whole = near[near.length - 1].s * 4;
  const mirror = (b: Bead, u: number, v: number, s: number): Bead => ({
    at: [b.at[0] * u, b.at[1] * v],
    out: [b.out[0] * u, b.out[1] * v],
    s,
  });
  return [
    ...near,
    ...far
      .slice(0, -1)
      .reverse()
      .map((b) => mirror(b, 1, -1, whole / 2 - b.s)),
    ...far.slice(1).map((b) => mirror(b, -1, -1, whole / 2 + b.s)),
    ...near
      .slice(0, -1)
      .reverse()
      .map((b) => mirror(b, -1, 1, whole - b.s)),
  ];
})();
const ROUND = LINE[LINE.length - 1].s;

/** The line moved out by `d` metres, with the waves of storey `k` where given. */
const ring = (d: number, k?: number): Point[] =>
  LINE.map(({ at, out, s }) => {
    const w =
      k === undefined
        ? d
        : d - SWING * Math.cos((s / ROUND) * WAVES * 2 * Math.PI + k * Math.PI);
    return [at[0] + out[0] * w, at[1] + out[1] * w];
  });

/** Flat ground between two lines round the tower, seen from above or below. */
function flat(
  f: Faces,
  outer: Point[],
  inner: Point[],
  y: number,
  up: boolean,
) {
  for (let i = 1; i < outer.length; i++) {
    const [a, b, c, d] = [outer[i - 1], outer[i], inner[i], inner[i - 1]];
    if (up)
      f.quad(
        [a[0], y, a[1]],
        [b[0], y, b[1]],
        [c[0], y, c[1]],
        [d[0], y, d[1]],
      );
    else
      f.quad(
        [d[0], y, d[1]],
        [c[0], y, c[1]],
        [b[0], y, b[1]],
        [a[0], y, a[1]],
      );
  }
}

/** A floor or its underside as one fan round the middle of the tower. */
function fan(f: Faces, edge: Point[], y: number, up: boolean) {
  for (let i = 2; i < edge.length; i += 2) {
    const [a, b, c] = [edge[i - 2], edge[i - 1], edge[i]];
    const at = ([x, z]: Point): [number, number, number] => [x, y, z];
    if (up) f.quad([0, y, 0], at(a), at(b), at(c));
    else f.quad([0, y, 0], at(c), at(b), at(a));
  }
}

/** All the wavy balconies: white edge, dark gap below it, blue rail on top. */
function balconies(m: Street) {
  const [white, dark, soffit, floor] = [
    new Faces(),
    new Faces(),
    new Faces(),
    new Faces(),
  ];
  for (const k of count(0, STOREYS - 1)) {
    const y = FIRST + F * k;
    // The edge keeps its whole curve; high up its floor and underside are coarser.
    const low = k < 6;
    const thin = (path: Point[], step: number) =>
      path.filter((_, i) => !(i % step) || i === path.length - 1);
    const edge = ring(0, k);
    white.band(edge, y, y + 0.86);
    if (low) {
      const back = ring(-0.16, k);
      if (k < 3) flat(white, ring(0, k), back, y, false);
      dark.band(back, y - 0.12, y);
      fan(soffit, back, y - 0.12, false);
    } else fan(soffit, thin(edge, 2), y, false);
    fan(floor, thin(edge, 3), y + 0.84, true);
    const rail = ring(-0.09, k);
    for (let i = 1; i < rail.length; i++) {
      const [a, b] = [rail[i - 1], rail[i]];
      pane(
        m,
        [
          [a[0], y + 0.88, a[1]],
          [b[0], y + 0.88, b[1]],
          [b[0], y + 1.86, b[1]],
          [a[0], y + 1.86, a[1]],
        ],
        BLUE,
      );
    }
  }
  white.into(m, WHITE);
  dark.into(m, EDGE);
  soffit.into(m, SOFFIT);
  floor.into(m, FLOOR);
  near(m, () => {
    // Joints of the panels, handrail and lamps of the balconies one walks under.
    const [joints, hand] = [new Faces(), new Faces()];
    for (const k of count(0, 5)) {
      const y = FIRST + F * k;
      const edge = ring(0.006, k);
      const n = edge.length;
      for (let i = 1; i < n; i++) {
        if (edge[i][1] < 6) continue;
        const [a, b] = [edge[i - 1], edge[i]];
        const l = long(a, b) || 1;
        const u: Point = [
          ((b[0] - a[0]) / l) * 0.012,
          ((b[1] - a[1]) / l) * 0.012,
        ];
        joints.quad(
          [a[0] - u[0], y, a[1] - u[1]],
          [a[0] + u[0], y, a[1] + u[1]],
          [a[0] + u[0], y + 0.86, a[1] + u[1]],
          [a[0] - u[0], y + 0.86, a[1] - u[1]],
        );
      }
      hand.band(ring(-0.06, k), y + 1.84, y + 1.89);
      if (k < 4)
        for (const [x, z] of [
          [-9.6, 19.4],
          [-6.2, 21],
          [-2.8, 22],
          [2.8, 22],
          [6.2, 21],
          [9.6, 19.4],
        ])
          spot(m, [x, y - 0.135, z], 0.1, paint("#efe9da", 0.7));
    }
    joints.into(m, JOINT);
    hand.into(m, STEEL);
  });
}

/** Rooms behind the balconies: beige wall, white windows, piers between them. */
function rooms(m: Street) {
  const wall = new Faces();
  wall.band(ring(-2.2), FIRST - 0.2, TOP + 0.4);
  wall.into(m, WALL);
  /** Windows on the piece from a to b of the wall, `at` metres from its middle. */
  const bay = (a: Point, b: Point, wide: number, piers = false) =>
    on(m, a, b, 0, (w) => {
      for (const k of count(0, STOREYS - 1)) {
        const y = FIRST + 0.9 + F * k;
        glazed(
          m,
          [(w - wide) / 2, (w + wide) / 2, y, y + 2.42],
          0.05,
          [Math.round(wide / 0.95), 1],
          WINDOW,
        );
      }
      if (!piers) return;
      for (const [p, q] of [
        [0, (w - wide) / 2 - 0.05],
        [(w + wide) / 2 + 0.05, w],
      ] as Point[])
        chest(m, [p, q], [FIRST, TOP + 0.3], [-0.2, 0.3], WALL);
    });
  const curve = (x: number): Point => {
    const r = BOW - 2.2;
    return [x, HALF - BOW + Math.sqrt(r * r - x * x)];
  };
  // Six bays at each end, straight rows of them along both sides.
  const cuts = [-11, -8.2, -4.6, 0, 4.6, 8.2, 11].map((x) => x * 0.955);
  for (const s of [1, -1])
    m.at(0, 0, 0, s > 0 ? 0 : Math.PI, () => {
      for (let i = 1; i < cuts.length; i++)
        bay(
          curve(cuts[i - 1]),
          curve(cuts[i]),
          i === 1 || i === 6 ? 2.1 : i === 2 || i === 5 ? 2.8 : 3.6,
          s > 0,
        );
      m.at(SIDE - 2.2, 0, 0, Math.PI / 2, () => {
        for (const i of count(0, 7)) {
          const x = -14.4 + i * 4.1;
          bay([x - 1.9, 0], [x + 1.9, 0], i % 3 === 1 ? 3.3 : 2.8);
        }
      });
    });
  // Curved blade between two flats in the middle of the front, floor by floor.
  const blade = new Faces();
  const shape: Point[] = [
    [21.7, 2.5],
    [24.05, 2.5],
    [23.98, 1.9],
    [23.6, 1.2],
    [23, 0.6],
    [21.7, 0.1],
  ];
  for (const k of count(0, STOREYS - 1)) {
    const y = FIRST + 0.88 + F * k;
    for (const s of [1, -1])
      for (let i = 2; i < shape.length; i++) {
        const [a, b, c] = [shape[0], shape[i - 1], shape[i]].map(
          ([z, h]): [number, number, number] => [s * 0.07, y + h, z],
        );
        // Four corners, none twice: the way a face looks comes from its corners.
        const d: [number, number, number] = [
          a[0],
          (a[1] + (s > 0 ? c[1] : b[1])) / 2,
          (a[2] + (s > 0 ? c[2] : b[2])) / 2,
        ];
        if (s > 0) blade.quad(a, b, c, d);
        else blade.quad(a, c, b, d);
      }
    for (let i = 2; i < shape.length; i++) {
      const [p, q] = [shape[i - 1], shape[i]];
      blade.quad(
        [-0.07, y + q[1], q[0]],
        [0.07, y + q[1], q[0]],
        [0.07, y + p[1], p[0]],
        [-0.07, y + p[1], p[0]],
      );
    }
  }
  blade.into(m, paint("#8f9496", 0.06));
}

/**
 * The drive along the harbour passes below the back of the tower, as mapped: the
 * foot is open there from one long side to the other, between these two walls.
 */
const PASSAGE = { near: -9, far: -18.6 };

/** Foot of green glass in steps, held at its corners by steel buttons. */
function foot(m: Street) {
  const steps: [Point, Point][] = [
    [
      [-12.2, 19.3],
      [-8, 19.3],
    ],
    [
      [-8, 19.3],
      [-8, 21.3],
    ],
    [
      [-8, 21.3],
      [-4.6, 21.3],
    ],
    [
      [-4.6, 21.3],
      [-4.6, 23],
    ],
    [
      [-4.6, 23],
      [4.6, 23],
    ],
    [
      [4.6, 23],
      [4.6, 21.3],
    ],
    [
      [4.6, 21.3],
      [8, 21.3],
    ],
    [
      [8, 21.3],
      [8, 19.3],
    ],
    [
      [8, 19.3],
      [12.2, 19.3],
    ],
  ];
  const glass = (a: Point, b: Point, close: boolean) =>
    on(m, a, b, 0, (w) => {
      const n = Math.max(Math.round(w / 1.75), 1);
      glazed(m, [0, w, 0.1, 7.55], 0, [n, 4], TEAL);
      m.box([w / 2, 7.55, -0.1], [w, FIRST - 7.7, 0.24], WHITE);
      if (!close) return;
      near(m, () => {
        const dots = new Faces();
        for (const i of count(0, n))
          for (const j of count(1, 3))
            for (const [p, q] of [
              [-0.13, -0.13],
              [0.13, -0.13],
              [-0.13, 0.13],
              [0.13, 0.13],
            ]) {
              const x = (w * i) / n + p;
              const y = 0.1 + (7.45 * j) / 4 + q;
              if (x > 0.05 && x < w - 0.05)
                dots.quad(
                  [x - 0.035, y - 0.035, 0.03],
                  [x + 0.035, y - 0.035, 0.03],
                  [x + 0.035, y + 0.035, 0.03],
                  [x - 0.035, y + 0.035, 0.03],
                );
            }
        dots.into(m, STEEL);
        const f = new Faces();
        for (const i of count(1, n - 1))
          f.quad(
            [(w * i) / n - 0.008, 7.56, 0.025],
            [(w * i) / n + 0.008, 7.56, 0.025],
            [(w * i) / n + 0.008, FIRST - 0.14, 0.025],
            [(w * i) / n - 0.008, FIRST - 0.14, 0.025],
          );
        f.into(m, JOINT);
      });
    });
  for (const s of [1, -1])
    m.at(0, 0, 0, s > 0 ? 0 : Math.PI, () => {
      for (const [a, b] of steps) glass(a, b, s > 0);
      // Those at the back stand beyond the drive.
      const out = s > 0 ? 0 : 1.7;
      for (const x of [-1, 1])
        chest(
          m,
          [Math.min(x * 12.2, x * 13.2), Math.max(x * 12.2, x * 13.2)],
          [-0.4, FIRST - 0.13],
          [17.6 + out, 19.6 + out],
          PILLAR,
        );
      // Long side: glass between white piers, up to the drive.
      const [from, to] = s > 0 ? [-17.4, -PASSAGE.near] : [PASSAGE.near, 17.4];
      m.at(11.6, 0, 0, Math.PI / 2, () => {
        for (const i of count(0, 5)) {
          const x = -17.4 + i * 5.8;
          const [a, b] = [Math.max(x + 0.35, from), Math.min(x + 5.45, to)];
          if (b - a > 1) glass([a, 0], [b, 0], false);
          if (x < from || x > to) continue;
          chest(
            m,
            [x - 0.35, x + 0.35],
            [-0.4, FIRST - 0.13],
            [-0.4, 0.3],
            WHITE,
          );
        }
      });
    });
  for (const [z0, z1] of [
    [PASSAGE.near, 18.9],
    [-18.9, PASSAGE.far],
  ])
    m.solid(
      [
        [-11, z1],
        [11, z1],
        [11, z0],
        [-11, z0],
      ],
      0,
      FIRST - 0.2,
      paint("#24403f", 0.1),
      SOFFIT,
    );
  // The wall towards the drive, and white beams over both its mouths.
  glass([11.5, PASSAGE.near - 0.2], [-11.5, PASSAGE.near - 0.2], false);
  const wide = PASSAGE.near - PASSAGE.far;
  for (const x of [-11.6, 11.6])
    m.box([x, 7.55, PASSAGE.near - wide / 2], [0.24, FIRST - 7.7, wide], WHITE);
}

/** Round crown: a ring, an open gallery on posts, white panels, a broad lid. */
function crown(m: Street) {
  const band = (d: number, y0: number, y1: number, look: Finish) =>
    new Faces().band(ring(d), y0, y1).into(m, look);
  const lid = (d: number, y: number, up: boolean, look: Finish) => {
    const f = new Faces();
    const line = ring(d);
    flat(
      f,
      line,
      line.map(([x, z]): Point => [x * 0.02, z * 0.45]),
      y,
      up,
    );
    f.into(m, look);
  };
  const y = TOP + 0.7;
  lid(-0.2, y, false, SOFFIT);
  band(-0.2, y, y + 1.3, WHITE);
  lid(-0.2, y + 1.3, true, FLOOR);
  band(-3.2, y + 1.3, y + 4.6, WALL);
  lid(-0.3, y + 4.5, false, SOFFIT);
  band(-0.3, y + 4.5, y + 5.4, WHITE);
  band(-0.65, y + 5.4, y + 9.2, paint("#dfe3e4", 0.35));
  lid(0.75, y + 9.2, false, SOFFIT);
  band(0.75, y + 9.2, y + 9.9, WHITE);
  lid(0.75, y + 9.9, true, paint("#c9c9c4", 0.04));
  // Posts of the gallery, going on as ribs between the panels.
  const posts = LINE.filter((_, i) => i % 5 === 2);
  for (const { at, out } of posts) {
    const turn = Math.atan2(out[0], out[1]);
    m.box(
      [at[0] - out[0] * 0.55, y + 1.3, at[1] - out[1] * 0.55],
      [0.34, 7.9, 0.4],
      WHITE,
      turn,
    );
  }
  near(m, () => {
    const f = new Faces();
    for (const h of [6.35, 7.3, 8.25]) f.band(ring(-0.64), y + h, y + h + 0.03);
    f.into(m, JOINT);
  });
  const lights = new Faces();
  lights.band(ring(-0.29), y + 5.3, y + 5.38);
  lights.into(m, paint("#f4ead2", 0.6));
  // The name stands on the white panels, below the edge of the roof.
  letters(m, "Orra Marina", [0, y + 7.2, HALF - 0.42], 0, {
    high: 2.2,
    wide: 8.6,
    font: "script",
    color: "#1c2733",
    deep: 0.1,
    light: "back",
    glow: "#dfe9f2",
  });
}

/** The tower round its middle: z to the bend of the street, x to the right. */
export function orraTower(m: Street) {
  balconies(m);
  rooms(m);
  foot(m);
  crown(m);
  m.solid(
    ring(-2.6).filter((_, i) => i % 3 === 0),
    FIRST,
    TOP + 0.6,
    SOFFIT,
    SOFFIT,
  );
  shade(m, [0, 0, 0], SIDE * 2.4, HALF * 2.3, 0, { dark: 0.55, rim: 2 });
}
