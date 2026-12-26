// The low block beside Zumurud Tower: balconies folded round its corners with
// slats under their stone fronts, blue glass between them, louvred doors in the
// base. In the frame of the tower's front to Nasaq Street: x along it, the block
// left of the tower, z out to the street. The side away from it is a guess.
import { metal, paint } from "./coat";
import type { Point } from "./kit";
import {
  count,
  Faces,
  glassRail,
  glazed,
  type Hole,
  lining,
  long,
  near,
  on,
  pierced,
  rod,
  type Street,
} from "./nasaq-kit";
import { shade } from "./street-kit";

const F = 3.33;
const FIRST = 4.75;
const LEVELS = count(0, 7).map((k) => FIRST + F * k);
const ROOF = FIRST + F * 8;
const DEEP = -20.1;

const STONE = paint("#b99c7c", 0.13);
const PALE = paint("#cab9a2", 0.13);
const GROOVE = paint("#85765f");
const SOFFIT = paint("#a89c87", 0.08);
const STEEL = metal("#aab0b2", 0.06);
const DOORS = paint("#c3b299", 0.12);
const BLUE = { hex: "#4a8199", body: 0.62 };
const GLASS = { frame: "#33434f", glass: "#3f7aa6", bar: 0.06, depth: 0.04 };
const ROOM = { frame: "#6f7a7c", glass: "#36474f", bar: 0.06, depth: 0.06 };

/** Folded fronts at both free corners, each listed left to right from outside. */
const PROWS: Point[][] = [
  [
    [-11.1, DEEP - 0.1],
    [-18.9, DEEP - 0.15],
    [-18.95, DEEP + 4.8],
  ],
  [
    [-18.95, -4.8],
    [-18.9, 0.15],
    [-11.1, 0.1],
  ],
];
/** Straight parts between a fold and the tower. */
const FLATS: [Point, Point][] = [
  [
    [-2.6, DEEP],
    [-11.1, DEEP],
  ],
  [
    [-11.1, 0],
    [-2.6, 0],
  ],
];

/** The same path `d` metres further out (or in, where it is less than nought). */
function moved(path: Point[], d: number): Point[] {
  const side = path.slice(1).map((b, i): Point => {
    const a = path[i];
    const l = long(a, b);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  return path.map(([x, z], i) => {
    const p = side[Math.max(i - 1, 0)];
    const q = side[Math.min(i, side.length - 1)];
    const k = d / (1 + p[0] * q[0] + p[1] * q[1]);
    return [x + (p[0] + q[0]) * k, z + (p[1] + q[1]) * k];
  });
}

/** Folded balconies: stone front, clear rail, and four slats below the next. */
function prow(m: Street, path: Point[]) {
  const [front, slats] = [new Faces(), new Faces()];
  const inner = moved(path, -1.7);
  for (const [k, y] of [...LEVELS, ROOF].entries()) {
    const close = [inner[0], ...path, inner[2]];
    if (k) front.slab(close, y - 0.95, y, true, y - 0.06);
    if (k < 8) {
      glassRail(m, moved(path, -0.06), y + (k ? 0 : 0.15), {
        high: k ? 0.86 : 0.75,
        gap: 0,
        tone: BLUE,
        posts: 1.5,
      });
      for (const i of [1, 2])
        on(m, inner[i - 1], inner[i], y, (w) =>
          glazed(m, [0, w, 0, F - 0.2], 0, [Math.round(w / 1.3), 2], ROOM),
        );
    }
    if (k)
      for (const j of count(0, 4)) {
        const h = y - 1.2 - j * 0.19;
        slats.band(moved(path, -0.1), h, h + 0.09);
      }
  }
  front.into(m, STONE, SOFFIT);
  slats.into(m, PALE);
  near(m, () => {
    const lids = new Faces();
    for (const y of [...LEVELS.slice(1), ROOF])
      for (const j of count(0, 4)) {
        const h = y - 1.11 - j * 0.19;
        const [a, b] = [moved(path, -0.1), moved(path, -0.24)];
        for (const i of [1, 2]) {
          const [p, q] = [a[i - 1], a[i]];
          const [r, s] = [b[i], b[i - 1]];
          lids.quad(
            [s[0], h - 0.09, s[1]],
            [r[0], h - 0.09, r[1]],
            [q[0], h - 0.09, q[1]],
            [p[0], h - 0.09, p[1]],
          );
        }
      }
    lids.into(m, SOFFIT);
    const g = new Faces();
    for (const y of LEVELS.slice(1))
      g.band(moved(path, 0.006), y - 0.5, y - 0.46);
    g.into(m, GROOVE);
  });
  // Base with louvred steel doors in it.
  for (const i of [1, 2])
    on(m, path[i - 1], path[i], 0, (w) => {
      const f = new Faces();
      const hole: Hole = [0.7, w - 0.7, -0.4, 2.95];
      pierced(f, [0, w, -0.8, FIRST + 0.15], [hole]);
      lining(f, hole, 0, -0.05);
      f.into(m, STONE);
      const d = new Faces();
      d.quad(
        [0.7, -0.4, -0.05],
        [w - 0.7, -0.4, -0.05],
        [w - 0.7, 2.95, -0.05],
        [0.7, 2.95, -0.05],
      );
      d.into(m, DOORS);
      near(m, () => {
        const g = new Faces();
        for (const y of [3.1, 4])
          g.band(
            [
              [0, 0.007],
              [w, 0.007],
            ],
            y,
            y + 0.04,
          );
        for (const x of count(1, Math.floor(w / 2) - 1))
          g.band(
            [
              [x * 2 - 0.013, 0.008],
              [x * 2 + 0.013, 0.008],
            ],
            2.6,
            4.2,
          );
        // The panels are fluted upright, so finely that they read as one surface.
        for (const x of count(1, Math.floor((w - 1.4) / 0.24)))
          g.band(
            [
              [0.7 + x * 0.24, -0.044],
              [0.7 + x * 0.24 + 0.03, -0.044],
            ],
            -0.4,
            2.95,
          );
        g.into(m, GROOVE);
      });
    });
}

/** Bands of stone and, between them, glass with an open balcony in its middle. */
function flat(m: Street, [a, b]: [Point, Point], turned: boolean) {
  on(m, a, b, 0, (w) => {
    const X = (p: number, q: number): Point =>
      turned ? [w - q, w - p] : [p, q];
    const holes = LEVELS.map((y): Hole => [0.05, w - 0.05, y + 0.18, y + 1.86]);
    const f = new Faces();
    pierced(
      f,
      [0, w, -0.8, ROOF + 0.9],
      [...holes, [0.6, w - 0.7, -0.4, 2.95]],
    );
    const inside = new Faces();
    const room = X(1.15, 4.15);
    for (const [, , p, q] of holes) {
      for (const part of [X(0.05, 1.15), X(4.15, w - 0.05)])
        glazed(
          m,
          [...part, p, q],
          -0.12,
          [part[1] - part[0] > 1.6 ? 5 : 1, 1],
          GLASS,
        );
      const loggia: Hole = [...room, p, q];
      lining(inside, loggia, -0.1, -1.6);
      glazed(m, loggia, -1.62, [2, 1], ROOM);
      glassRail(
        m,
        [
          [room[0], -0.08],
          [room[1], -0.08],
        ],
        p,
        { high: 0.75, gap: 0, tone: BLUE },
      );
      m.box([w / 2, p + 0.66, -0.04], [w - 0.1, 0.05, 0.08], STEEL);
    }
    f.into(m, STONE);
    inside.into(m, SOFFIT);
    const d = new Faces();
    d.quad(
      [0.6, -0.4, -0.05],
      [w - 0.7, -0.4, -0.05],
      [w - 0.7, 2.95, -0.05],
      [0.6, 2.95, -0.05],
    );
    d.into(m, DOORS);
    near(m, () => {
      const g = new Faces();
      for (const y of [3.1, 4, ...LEVELS.map((y) => y - 0.66)])
        g.band(
          [
            [0, 0.007],
            [w, 0.007],
          ],
          y,
          y + 0.04,
        );
      for (const y of LEVELS)
        for (const x of [1.7, 3.4, 5.1, 6.8])
          g.band(
            [
              [x - 0.013, 0.008],
              [x + 0.013, 0.008],
            ],
            y - 1.47,
            y + 0.18,
          );
      g.into(m, GROOVE);
    });
  });
}

/** Narrow gap between the block and the tower with rounded balconies in it. */
function gap(m: Street, a: Point, b: Point) {
  on(m, a, b, 0, (w) => {
    const path = count(0, 5).map((i): Point => {
      const t = (i / 5) * 2 - 1;
      return [(w * i) / 5, -0.9 + 0.14 * (1 - t * t)];
    });
    const f = new Faces();
    for (const y of LEVELS) {
      f.slab([[0, -1.8], ...path, [w, -1.8]], y - 0.4, y + 0.06, true, y);
      glassRail(m, path, y + 0.06, { high: 0.98, gap: 0, tone: BLUE });
      glazed(m, [0, w, y, y + F - 0.5], -1.8, [4, 2], GLASS);
    }
    f.into(m, STONE, SOFFIT);
    m.box([w / 2, -0.6, -1.3], [w, 4.9, 1], STONE);
    const d = new Faces();
    d.quad(
      [0.5, -0.3, -0.79],
      [w - 0.5, -0.3, -0.79],
      [w - 0.5, 2.5, -0.79],
      [0.5, 2.5, -0.79],
    );
    d.into(m, DOORS);
    glazed(m, [0.4, w - 0.4, 2.7, 4.1], -0.79, [3, 1], GLASS);
    m.box([w / 2, ROOF - 0.4, -1.2], [w, 0.9, 1.4], STONE);
  });
}

export function lowBlock(m: Street) {
  for (const path of PROWS) prow(m, path);
  flat(m, FLATS[0], true);
  flat(m, FLATS[1], false);
  gap(m, [0, DEEP], [-2.6, DEEP]);
  gap(m, [-2.6, 0], [0, 0]);
  // Blue glass between both folds.
  on(m, [-17, DEEP + 4.8], [-17, -4.8], 0, (w) => {
    for (const y of LEVELS)
      glazed(m, [0, w, y - 0.55, y + F - 0.55], 0, [6, 2], GLASS);
    m.box([w / 2, -0.8, -0.2], [w, 5, 0.4], STONE);
    const d = new Faces();
    d.quad(
      [1, -0.4, 0.012],
      [w - 1, -0.4, 0.012],
      [w - 1, 2.5, 0.012],
      [1, 2.5, 0.012],
    );
    d.into(m, DOORS);
    m.box([w / 2, ROOF - 0.55, -0.2], [w, 0.5, 0.5], STONE);
  });
  // Rooms behind it all.
  m.solid(
    [
      [-16.9, -1.9],
      [0, -1.9],
      [0, DEEP + 1.9],
      [-16.9, DEEP + 1.9],
    ],
    0,
    ROOF,
    SOFFIT,
    SOFFIT,
  );
  // Glass storey on the roof, set back, and curved steel ribs beside it.
  for (const path of PROWS) {
    const line = moved(path, -0.9);
    for (const i of [1, 2])
      on(m, line[i - 1], line[i], ROOF + 0.25, (w) => {
        glazed(m, [0, w, 0, 2.2], 0, [Math.round(w / 1.1), 2], GLASS);
        m.box([w / 2, 2.2, -0.3], [w + 0.6, 0.14, 1.2], STEEL);
      });
  }
  for (const i of count(0, 7)) {
    const z = DEEP + 6 + i * 1.18;
    rod(
      m,
      [
        [-15.4, ROOF, z],
        [-17.4, ROOF + 0.9, z],
        [-19, ROOF + 2, z],
        [-20.2, ROOF + 3.5, z],
      ],
      0.07,
      metal("#6d7376"),
      5,
    );
  }
  shade(m, [-9, 0, DEEP / 2], 21, 23, 0, { dark: 0.45, rim: 1.2 });
}
