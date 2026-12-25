// Garden walls on Nasaq Street: cream plaster with orange lattice fields round the
// yard of Westside Marina, raised beds before Zumurud Tower and the wall along the
// bend. After photographs from the street, December 2026.
import { lamp, louvres, metal, paint } from "./coat";
import type { Point } from "./kit";
import {
  bedLine,
  wallEast,
  wallNorth,
  wallSouth,
  wallWest,
} from "./nasaq-ground";
import {
  along,
  barRail,
  chest,
  count,
  long,
  near,
  off,
  type Street,
  walk,
} from "./nasaq-kit";
import { plant, tree } from "./street-green";
import { shade } from "./street-kit";
import { rows } from "./street-signs";

const CREAM = paint("#d8cdb4", 0.14);
const CAP = paint("#e0d7c1", 0.14);
const PINK = paint("#dccfbd", 0.12);
const ORANGE = paint("#b98a63", 0.06);
const WHITE = metal("#e2ddd0", 0.06);

type Place = (p: Point) => Point;

/** Works on a stretch of a line: x along it, z to its right, y from the pavement. */
function stretch(
  m: Street,
  to: Place,
  a: Point,
  b: Point,
  build: (l: number) => void,
) {
  const [x, z] = to(a);
  m.at(x, walk([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), z, along(a, b), () =>
    build(long(a, b)),
  );
}

interface Fields {
  /** Heights of the solid foot, of the field on it, and of the piers. */
  solid: number;
  field: number;
  pier: number;
  orange?: boolean;
}

/** Garden wall: a solid foot, fields of boards or bars on it, piers every 3.8 m. */
function latticeWall(
  m: Street,
  to: Place,
  path: Point[],
  { solid, field, pier, orange }: Fields,
) {
  const all = spaced(path, 3.8);
  for (let i = 1; i < all.length; i++)
    stretch(m, to, all[i - 1], all[i], (l) => {
      chest(m, [0, l], [-0.4, solid], [-0.22, 0], CREAM);
      chest(m, [0, l], [solid, solid + 0.05], [-0.25, 0.03], CAP);
      shade(m, [l / 2, 0, 0.02], l, 0.12, 0, { dark: 0.4, rim: 0.2 });
      for (const x of i === all.length - 1 ? [0, l] : [0]) {
        m.box([x, -0.4, -0.1], [0.6, pier + 0.4, 0.42], CREAM);
        m.box([x, pier, -0.1], [0.76, 0.09, 0.58], CAP);
      }
      const [a, b, y] = [0.3, l - 0.3, solid + 0.05];
      if (orange) {
        // Rough boards behind a grid of slim bars.
        chest(m, [a, b], [y, y + field], [-0.19, -0.15], ORANGE);
        for (const h of [0.06, field - 0.09])
          chest(m, [a, b], [y + h, y + h + 0.035], [-0.14, -0.1], CAP);
        near(m, () => {
          for (const q of count(1, Math.round((b - a) / 0.24) - 1))
            m.box([a + q * 0.24, y, -0.115], [0.026, field, 0.03], CAP);
        });
      } else
        barRail(
          m,
          [
            [a, -0.11],
            [b, -0.11],
          ],
          y,
          WHITE,
          { high: field, step: 0.13 },
        );
    });
}

/** The same line with corners every `step` metres or so, its bends kept soft. */
function spaced(path: Point[], step: number): Point[] {
  const out: Point[] = [path[0]];
  let far = 0;
  for (let i = 1; i < path.length; i++) {
    far += long(path[i - 1], path[i]);
    if (far < step - 0.6 && i < path.length - 1) continue;
    const n = Math.max(
      Math.round(long(out[out.length - 1], path[i]) / step),
      1,
    );
    const from = out[out.length - 1];
    for (const k of count(1, n))
      out.push([
        from[0] + ((path[i][0] - from[0]) * k) / n,
        from[1] + ((path[i][1] - from[1]) * k) / n,
      ]);
    far = 0;
  }
  return out;
}

/** Wall of a bed with its soil, plants along it by a seed. */
function bed(m: Street, to: Place, path: Point[], high: number, back: number) {
  for (let i = 1; i < path.length; i++)
    stretch(m, to, path[i - 1], path[i], (l) => {
      chest(m, [0, l], [-0.4, high], [-0.24, 0], PINK);
      chest(m, [0, l], [high, high + 0.05], [-0.27, 0.03], PINK);
      chest(
        m,
        [0, l],
        [high - 0.5, high - 0.1],
        [-back, -0.24],
        paint("#6a5540"),
      );
      shade(m, [l / 2, 0, 0.02], l, 0.14, 0, { dark: 0.42, rim: 0.22 });
    });
}

/** Everything between the kerbs of Nasaq Street and the houses on it. */
export function yards(m: Street, to: Place) {
  const at = (p: Point, up = 0): [number, number, number] => {
    const [x, z] = to(p);
    return [x, walk(p) + up, z];
  };
  // Round Westside Marina: orange fields to the mouth of the street and towards
  // Al Seba Street, white bars at the bend and along the entrance side.
  const low = { solid: 0.75, field: 0.55, pier: 1.5, orange: true };
  const high = { solid: 1.3, field: 0.55, pier: 2.1 };
  const turn = wallNorth.findIndex(([x]) => x < -624);
  latticeWall(m, to, [wallEast[5], ...wallNorth.slice(0, turn + 1)], low);
  latticeWall(m, to, wallNorth.slice(turn), high);
  latticeWall(m, to, [wallNorth[wallNorth.length - 1], ...wallWest], high);
  latticeWall(m, to, wallEast, low);
  // Entrance side: gates with green plates, low beds and clipped trees between.
  const s0 = wallSouth[0];
  const s1 = wallSouth[wallSouth.length - 1];
  const wide = long(s0, s1);
  const at2 = (d: number, out = 0): Point => off(s0, s1, d, out);
  const open = { solid: 0.45, field: 1.05, pier: 1.75 };
  const [exit, way] = [wide * 0.5 - 8, wide * 0.5 + 11];
  latticeWall(m, to, [at2(0), at2(exit - 3)], open);
  latticeWall(m, to, [at2(way + 3), at2(wide)], open);
  for (const [d, words] of [
    [exit, "EXIT ONLY"],
    [way, "ENTRANCE ONLY"],
  ] as [number, string][])
    stretch(m, to, at2(d - 2.8), at2(d + 2.8), (l) => {
      barRail(
        m,
        [
          [0, 0],
          [l, 0],
        ],
        0.05,
        WHITE,
        { high: 1.55, step: 0.15 },
      );
      for (const x of [0, l / 2, l]) m.box([x, 0, 0], [0.1, 1.68, 0.1], WHITE);
      m.box([l / 2, 0.95, 0.06], [1.35, 0.5, 0.02], paint("#12623c", 0.2));
      rows(
        m,
        [l / 2, 1.2, 0.072],
        0,
        [1.3, 0.46],
        words.split(" ").map((w) => ({
          words: w,
          high: 0.15,
          font: "bold" as const,
          color: "#f2f1ec",
        })),
      );
    });
  stretch(m, to, at2(exit + 3), at2(way - 3), (l) => {
    chest(m, [0, l], [-0.3, 0.42], [-0.18, 0], CAP);
    chest(m, [0, l], [-0.3, 0.34], [-1.9, -0.18], paint("#6a5540"));
    shade(m, [l / 2, 0, 0.02], l, 0.12, 0, { dark: 0.4, rim: 0.2 });
    for (const [x, w, h] of [
      [1.6, 2.2, 2.7],
      [4, 2.3, 2.5],
      [6.2, 2, 2.3],
      [10.4, 2.4, 3.6],
      [12.6, 1.6, 1.9],
    ])
      if (x < l)
        plant(m, [x, 0.34, -1], h > 3 ? "bush" : "ball", {
          wide: w,
          high: h,
          green: "olive",
          seed: x * 3,
        });
  });
  // Low house with louvred doors at the western corner of the yard.
  stretch(m, to, wallWest[4], wallWest[8], (l) => {
    chest(m, [0, l], [-0.4, 3.1], [-5, -0.6], CREAM);
    chest(m, [-0.2, l + 0.2], [3.1, 3.32], [-5.2, -0.4], CAP);
    for (const x of [l * 0.25, l * 0.5, l * 0.75])
      m.box([x, 0.2, -0.56], [1, 2.3, 0.06], louvres("#cfc6ae", 2, 0.1));
  });

  // Raised beds before Zumurud Tower: 1.5 m, a second step behind it.
  bed(
    m,
    to,
    [
      [-589, 878.6],
      [-581.7, 884.8],
      [-573.3, 884.5],
      [-566, 881],
      [-560.5, 877],
    ],
    1.5,
    3.4,
  );
  bed(
    m,
    to,
    [
      [-586.6, 874.2],
      [-580.6, 879.4],
      [-573.8, 879.6],
      [-567.4, 876.6],
    ],
    2.05,
    2.4,
  );
  for (const i of count(0, 26)) {
    const t = i / 26;
    const p: Point =
      t < 0.5
        ? off([-588, 876.6], [-581.4, 882.6], t * 2 * 8.8, 0)
        : off([-581, 882.8], [-563, 877.2], (t - 0.5) * 2 * 18, 0);
    plant(m, at(p, 1.42), i % 5 === 1 ? "paradise" : i % 3 ? "bush" : "grass", {
      wide: 0.8,
      high: 0.55 + (0.3 * ((i * 7) % 4)) / 3,
      green: "olive",
      petals: i % 5 === 1 ? ["orange"] : [],
      seed: i,
    });
  }
  for (const [p, high] of [
    [[-583.6, 878.6], 4.2],
    [[-576, 881.6], 3.8],
  ] as [Point, number][])
    tree(m, at(p, 1.4), "frangipani", { high, wide: 3.4 });
  // Plain wall along the bend, lamps on it, trees behind.
  bed(m, to, [...bedLine].reverse(), 1.32, 0.5);
  for (const p of [
    [-611.6, 855.6],
    [-619.4, 848.6],
  ] as Point[])
    tree(m, at(p, 0.6), "round", { high: 5.4, wide: 5 });
  for (const k of count(0, 5)) {
    const p = off([-626.8, 844.9], [-589, 878.6], 4 + k * 8.4);
    near(m, () => m.box(at(p, 1.37), [0.14, 0.2, 0.14], lamp("#ffe9c4", 0.7)));
  }
}
