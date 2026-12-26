// Jannah Place: two wings of blue glass with pairs of white bands on every floor,
// white slabs with square holes, balconies with white fronts under a broad flat
// roof, and a court between them with a strip of beige louvres. Read off
// photographs from the street, December 2026. In its own frame: x along Nasaq
// Street to the north-west, z out to the street, y from the pavement; the sides
// away from both streets are a guess after the front.
import { louvres, metal, paint, panels } from "./coat";
import type { Point } from "./kit";
import {
  chest,
  count,
  Faces,
  glassRail,
  glazed,
  type Hole,
  lining,
  near,
  on,
  pierced,
  type Street,
} from "./nasaq-kit";
import { shade } from "./street-kit";
import { letters } from "./street-signs";

const F = 3.5;
/** Height of the lowest pair of bands, number of floors above it, the roof. */
const LOW = 5.5;
const FLOORS = 8;
const TOP = LOW + F * FLOORS;
const ROOF = TOP + 0.95;
/** Top of the white slabs, over the eaves. */
const SLAB = TOP + 1.4;
/** Ends of the house, its front to the street, the wall of the court, the back. */
const EAST = -23.5;
const WEST = 31;
const FRONT = -12.2;
const COURT = -16.9;
const REAR = -37.2;

const WHITE = panels("#dcdad4", 1.3, 0.62, 0, 0.13);
const PLAIN = paint("#e2e0da", 0.14);
const CREAM = panels("#d9cfba", 1.9, 0.95, 0, 0.13);
const SOFFIT = panels("#d6c9ae", 1.6, 1.2, 0, 0.12);
const BAND = metal("#dcdcd6", 0.12);
const LOUVRES = louvres("#b39f7c", 4, 0.06);
const GLASS = { frame: "#23508f", glass: "#4a97e6", bar: 0.05, depth: 0.03 };
const DARK = { frame: "#4a5560", glass: "#24384c", bar: 0.06, depth: 0.05 };
const RAIL = { hex: "#9fc4d2", body: 0.32 };

/** Glass from x to x with a broad and a slim white band on every floor. */
export function bands(m: Street, [a, b]: Point, z = 0, y0 = 4.6, y1 = TOP) {
  glazed(
    m,
    [a, b, y0, y1],
    z,
    [Math.max(Math.round((b - a) / 1.35), 1), Math.round((y1 - y0) / 1.88)],
    GLASS,
  );
  const f = new Faces();
  for (const k of count(0, FLOORS)) {
    const y = LOW + F * k;
    for (const [p, q, o] of [
      [y - 0.16, y + 0.12, 0.16],
      [y - 0.62, y - 0.5, 0.1],
    ]) {
      if (p < y0 || q > y1 + 0.2) continue;
      f.quad([a, p, z + o], [b, p, z + o], [b, q, z + o], [a, q, z + o]);
      f.quad([a, q, z + o], [b, q, z + o], [b, q, z], [a, q, z]);
      f.quad([a, p, z], [b, p, z], [b, p, z + o], [a, p, z + o]);
    }
  }
  f.into(m, BAND);
}

/** Balconies one above the other: white front with bevelled ends, clear rail. */
export function balconies(
  m: Street,
  [a, b]: Point,
  out: number,
  z = 0,
  from = 0,
) {
  for (const k of count(from, FLOORS - 1)) {
    const y = LOW + F * k;
    const path: Point[] = [
      [a, z],
      [a + 0.9, z + out],
      [b - 0.9, z + out],
      [b, z],
    ];
    const f = new Faces();
    f.slab(path, y - 0.5, y + 0.36, true, y + 0.08);
    f.into(m, PLAIN, SOFFIT);
    glassRail(
      m,
      path.map(([x, w]): Point => [x, Math.max(w - 0.06, z)]),
      y + 0.36,
      { high: 0.78, gap: 0, tone: RAIL, posts: 0 },
    );
    glazed(
      m,
      [a + 0.2, b - 0.2, y + 0.1, y + F - 0.55],
      z + 0.02,
      [Math.round((b - a) / 1.5), 1],
      {
        frame: "#e4e2dc",
        glass: "#26405c",
        bar: 0.09,
        depth: 0.05,
      },
    );
  }
}

/** White slab with a column of square holes that one can see through. */
function slab(m: Street, [a, b]: Point, z: number, deep: number) {
  const holes = count(0, 7).map(
    (k): Hole => [a + 1.4, a + 3.2, LOW + 0.96 + F * k, LOW + 2.68 + F * k],
  );
  const f = new Faces();
  pierced(f, [a, b, -0.5, SLAB], holes, z);
  f.quad([a, -0.5, z - deep], [a, -0.5, z], [a, SLAB, z], [a, SLAB, z - deep]);
  f.quad([b, -0.5, z], [b, -0.5, z - deep], [b, SLAB, z - deep], [b, SLAB, z]);
  f.quad([a, SLAB, z], [b, SLAB, z], [b, SLAB, z - deep], [a, SLAB, z - deep]);
  for (const h of holes) lining(f, h, z, z - 0.36);
  f.into(m, WHITE);
  for (const h of holes) glazed(m, h, z - 0.36, [2, 1], DARK);
}

/** Fronts of both wings to Nasaq Street. */
function street(m: Street) {
  slab(m, [9.5, 14], -10.3, 2.4);
  bands(m, [14, 22.2], FRONT);
  bands(m, [22.2, WEST], FRONT);
  balconies(m, [22.2, 30.4], 1.9, FRONT);
  // The wing towards the roundabout: piers with balconies in between.
  bands(m, [EAST, -18.8], FRONT);
  bands(m, [-8.4, -1.3], FRONT);
  const holes = count(0, FLOORS - 1).flatMap((k): Hole[] =>
    (
      [
        [-17.6, -14.3],
        [-13, -9.7],
      ] as Point[]
    ).map(([p, q]): Hole => [p, q, LOW + F * k - 0.45, LOW + F * k + 2.75]),
  );
  const f = new Faces();
  pierced(f, [-18.8, -8.4, 4.6, SLAB], holes, FRONT + 0.9);
  f.quad(
    [-18.8, 4.6, FRONT],
    [-18.8, 4.6, FRONT + 0.9],
    [-18.8, SLAB, FRONT + 0.9],
    [-18.8, SLAB, FRONT],
  );
  f.quad(
    [-8.4, 4.6, FRONT + 0.9],
    [-8.4, 4.6, FRONT],
    [-8.4, SLAB, FRONT],
    [-8.4, SLAB, FRONT + 0.9],
  );
  f.into(m, WHITE);
  const inside = new Faces();
  for (const h of holes) {
    lining(inside, h, FRONT + 0.9, FRONT - 0.7);
    glazed(m, h, FRONT - 0.72, [3, 1], DARK);
    const [p, q, y] = h;
    chest(
      m,
      [p + 0.05, q - 0.05],
      [y - 0.15, y + 0.55],
      [FRONT + 0.7, FRONT + 1.9],
      PLAIN,
    );
    glassRail(
      m,
      [
        [p + 0.1, FRONT + 1.84],
        [q - 0.1, FRONT + 1.84],
      ],
      y + 0.55,
      { high: 0.75, gap: 0, tone: RAIL },
    );
  }
  inside.into(m, PLAIN);
  // Ground floors under both wings.
  chest(m, [14, WEST], [-0.5, 4.6], [FRONT - 0.6, FRONT], CREAM);
  // The wall with the restaurant's print stands back under the wing.
  chest(m, [EAST, -6.4], [-0.5, 4.6], [FRONT - 0.6, FRONT], CREAM);
  chest(m, [-6.4, -1.3], [-0.5, 4.6], [-14.6, -14.32], CREAM);
  chest(m, [-6.4, -1.3], [4.6, 4.9], [-14.6, FRONT], PLAIN);
}

/** The court: glass at its back, louvres on one side, open balconies opposite. */
function court(m: Street) {
  m.at(0, 0, COURT, 0, () => bands(m, [0.8, 9.5], 0, 4.8, ROOF - 0.4));
  on(m, [-1.3, FRONT], [0.8, COURT], 0, (w) => {
    const f = new Faces();
    f.quad([0, 4.7, 0], [w, 4.7, 0], [w, ROOF, 0], [0, ROOF, 0]);
    f.into(m, LOUVRES);
    near(m, () => {
      for (const x of [0.02, w - 0.02])
        m.box([x, 4.7, 0.02], [0.12, ROOF - 4.7, 0.12], BAND);
    });
  });
  on(m, [9.5, COURT], [9.5, -10.3], 0, (w) => {
    bands(m, [0, 2.4], 0, 4.8, ROOF - 0.6);
    glazed(m, [2.4, w, 4.8, ROOF - 0.6], -1.6, [3, 17], DARK);
    const f = new Faces();
    for (const k of count(0, FLOORS - 1)) {
      const y = LOW + F * k;
      f.slab(
        [
          [2.4, -1.6],
          [2.4, 0.1],
          [w - 0.1, 0.9],
          [w - 0.1, -1.6],
        ],
        y - 0.42,
        y + 0.12,
        true,
      );
      glassRail(
        m,
        [
          [2.5, 0.04],
          [w - 0.2, 0.82],
        ],
        y + 0.12,
        { high: 1, gap: 0, tone: RAIL },
      );
    }
    f.into(m, PLAIN, SOFFIT);
  });
}

/** Side to the roundabout: glass by the corner, balconies, a slab at the end. */
function round(m: Street) {
  const deep = FRONT - REAR;
  on(m, [EAST, REAR], [EAST, FRONT], 0, (w) => {
    const at = (s: number) => w - s;
    bands(m, [at(12.6), w], 0, 4.4);
    bands(m, [at(23.6), at(12.6)], 0, 4.4);
    balconies(m, [at(23.4), at(13.4)], 1.9);
    chest(m, [0, at(23.6)], [4.4, SLAB], [-0.6, 0.35], WHITE);
    // White edge over the ground floor, panels of cream stone and steel doors.
    const f = new Faces();
    f.slab(
      [
        [0, 0],
        [0, 0.9],
        [w + 0.4, 0.9],
        [w + 0.4, 0],
      ],
      4.05,
      4.62,
      true,
    );
    f.into(m, PLAIN, SOFFIT);
    chest(m, [0, w], [-0.5, 4.05], [-0.5, 0], CREAM);
    for (const [p, q] of [
      [at(13.9), at(11.4)],
      [at(23.8), at(21.2)],
      [at(20.4), at(17.8)],
    ]) {
      chest(
        m,
        [p - 0.08, q + 0.08],
        [0.4, 3.05],
        [0, 0.05],
        paint("#cdbf9f", 0.1),
      );
      const d = new Faces();
      const half = (p + q) / 2;
      for (const [u, v] of [
        [p + 0.05, half - 0.03],
        [half + 0.03, q - 0.05],
      ])
        d.quad(
          [u, 0.5, 0.062],
          [v, 0.5, 0.062],
          [v, 2.95, 0.062],
          [u, 2.95, 0.062],
        );
      d.into(m, louvres("#d2c4a4", 1.2, 0.1));
    }
    letters(m, "TO LET", [at(6.8), 6.75, 0.2], 0, {
      high: 0.72,
      font: "bold",
      color: "#e9eef0",
      deep: 0.02,
    });
    shade(m, [w / 2, 0, 0.2], w, 0.6, 0, { dark: 0.4, rim: 0.6 });
  });
  return deep;
}

/** Sides that no photograph shows: the same bands, slabs at the corners. */
function behind(m: Street) {
  on(m, [WEST, FRONT], [WEST, REAR], 0, (w) => {
    bands(m, [0, w - 4.4], 0, 4.4);
    chest(m, [w - 4.4, w], [-0.5, SLAB], [-0.6, 0.3], WHITE);
    // A dark joint parts this end; its balconies hang at the rear corner.
    chest(m, [11, 12.4], [4.4, TOP], [-0.3, 0.2], paint("#1c2126", 0.04));
    balconies(m, [13.4, 20.4], 1.6, 0);
    chest(m, [0, w], [-0.5, 4.4], [-0.5, 0.02], CREAM);
  });
  on(m, [WEST, REAR], [EAST, REAR], 0, (w) => {
    bands(m, [0, w], 0, 4.4);
    for (const x of [0, 26, w - 4.4])
      chest(m, [x, x + 4.4], [-0.5, SLAB], [-0.6, 0.35], WHITE);
    balconies(m, [6, 15], 1.6, 0);
    balconies(m, [36, 45], 1.6, 0);
    chest(m, [0, w], [-0.5, 4.4], [-0.5, 0.02], CREAM);
  });
}

/** Flat roofs with broad eaves over the wings, plant and lift houses on them. */
function roof(m: Street) {
  for (const [a, b, z0, z1] of [
    [14, WEST + 1.6, REAR - 1.4, FRONT + 2.3],
    [0.8, 14, REAR - 1.4, COURT],
    [EAST - 1.8, -1.3, REAR - 1.4, FRONT + 1.2],
    [-1.3, 0.8, REAR - 1.4, COURT],
  ]) {
    const ring: Point[] = [
      [a, z1],
      [b, z1],
      [b, z0],
      [a, z0],
    ];
    const f = new Faces();
    f.band([ring[3], ring[0], ring[1], ring[2], ring[3]], TOP + 0.9, TOP + 1.7);
    f.into(m, PLAIN);
    m.plate({ y: TOP + 1.7, p: ring }, paint("#c9c5bb", 0.03));
    const u = new Faces();
    u.quad(
      [a, TOP + 0.9, z0],
      [b, TOP + 0.9, z0],
      [b, TOP + 0.9, z1],
      [a, TOP + 0.9, z1],
    );
    u.into(m, SOFFIT);
  }
  for (const [x, z, w, d, h] of [
    [20, -26, 9, 8, 2.6],
    [-12, -26, 8, 8, 2.6],
    [26, -30, 5, 4, 1.8],
  ])
    m.box([x, TOP + 1.7, z], [w, h, d], PLAIN);
}

export function jannahHouse(m: Street) {
  street(m);
  court(m);
  round(m);
  behind(m);
  roof(m);
  // Dark bodies behind the fronts; the eastern wing leaves room for the print below.
  for (const [a, b, z, y0] of [
    [14.1, WEST - 0.7, FRONT - 0.8, 0],
    [-1.4, 14.1, COURT - 1.7, 0],
    [EAST + 0.7, -6.5, FRONT - 0.8, 0],
    [-6.5, -1.4, -14.7, 0],
    [-6.5, -1.4, FRONT - 0.8, 4.9],
  ])
    m.solid(
      [
        [a, z],
        [b, z],
        [b, y0 ? -14.7 : REAR + 0.7],
        [a, y0 ? -14.7 : REAR + 0.7],
      ],
      y0,
      TOP + 0.9,
      paint("#5f6a74"),
      paint("#8d8c86"),
    );
  shade(m, [(EAST + WEST) / 2, 0, (FRONT + REAR) / 2], WEST - EAST + 2, 27, 0, {
    dark: 0.5,
    rim: 1.6,
  });
}
