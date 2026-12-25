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
  Faces,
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
const PINK = paint("#ded5cb", 0.12);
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
        const grid = new Faces();
        for (const h of [0.06, field - 0.09])
          grid.band(
            [
              [a, -0.1],
              [b, -0.1],
            ],
            y + h,
            y + h + 0.035,
          );
        grid.into(m, CAP);
        near(m, () => {
          const bars = new Faces();
          for (const q of count(1, Math.round((b - a) / 0.24) - 1)) {
            const x = a + q * 0.24;
            bars.band(
              [
                [x - 0.013, -0.098],
                [x + 0.013, -0.098],
              ],
              y,
              y + field,
            );
          }
          bars.into(m, CAP);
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
  const low = { solid: 1.25, field: 0.62, pier: 2.15, orange: true };
  const high = { solid: 1.25, field: 0.62, pier: 2.15 };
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
  stretch(m, to, [-646, 866.8], [-651.4, 873.4], (l) => {
    chest(m, [0, l], [-0.4, 3.1], [-5, -0.6], CREAM);
    chest(m, [-0.2, l + 0.2], [3.1, 3.32], [-5.2, -0.4], CAP);
    for (const x of [l * 0.25, l * 0.5, l * 0.75])
      m.box([x, 0.2, -0.56], [1, 2.3, 0.06], louvres("#cfc6ae", 2, 0.1));
  });

  // Raised beds before Zumurud Tower, between the street and the drive: 1.4 m high
  // round them, a second step behind the corner. The drive opens near their end.
  const street: Point[] = [...bedLine.slice(0, 6), [-604.6, 864.4]];
  const drive: Point[] = [
    [-602.6, 861.4],
    [-598.4, 860],
    [-589.6, 868],
    [-574.6, 881.2],
    [-570.2, 885],
  ];
  bed(m, to, [...street].reverse(), 1.4, 0.3);
  bed(m, to, [...drive].reverse(), 1.4, 0.3);
  bed(m, to, [drive[0], street[6]], 1.4, 0.3);
  bed(
    m,
    to,
    [
      [-588.6, 876.2],
      [-577.5, 886.2],
      [-574.1, 880.5],
      [-585, 870.9],
      [-588.6, 876.2],
    ],
    1.74,
    0.3,
  );
  const soil = (ring: Point[], up: number) => {
    const list = ring.map(to);
    m.plate({ y: walk([-585, 877]) + up, p: list }, paint("#6a5540"));
  };
  soil([...street, ...drive.slice(0, 4)], 1.28);
  soil(
    [
      [-588.6, 876.2],
      [-577.5, 886.2],
      [-574.1, 880.5],
      [-585, 870.9],
    ],
    1.62,
  );
  for (const i of count(0, 33)) {
    if (i % 2) continue;
    const t = (i % 17) / 17;
    const p: Point =
      i < 17
        ? off([-579, 886.6], [-601.5, 865], t * 31, 0.8)
        : i < 26
          ? off([-577.4, 885], [-575.2, 881.4], ((i - 17) / 9) * 4.2, -0.4)
          : off([-575.6, 881.2], [-594, 865], (i - 26) * 3.2, -1);
    const low = i < 17 || i > 25;
    plant(m, at(p, low ? 1.24 : 1.58), i % 7 === 1 ? "grass" : "bush", {
      wide: 0.62,
      high: 0.34 + (0.34 * ((i * 7) % 4)) / 3,
      green: "olive",
      seed: i,
    });
  }
  tree(m, at([-581.9, 884.7], 1.3), "frangipani", { high: 3.4, wide: 2.8 });
  // Plain wall along the bend, lamps on it, trees behind.
  // Beyond the drive to the porches of the tower the wall goes on.
  bed(
    m,
    to,
    [...bedLine.slice(6), [-611.2, 858.2]].sort(
      (a, b) => a[0] - b[0],
    ) as Point[],
    1.36,
    0.5,
  );
  tree(m, at([-614.6, 837.4], 0), "olive", { high: 5.6, wide: 3.6 });
  // Garden of Westside Marina behind its wall: dense dark trees, a shrub that
  // hangs over the wall, a grey shed.
  const row = (s: number, back: number): Point =>
    off([-580.5, 904.5], [-611.4, 876.6], s, back);
  for (const [s, back, high, wide] of [
    [37, -2.8, 7.2, 6.8],
    [44, -3, 8.2, 7.8],
    [51, -2.7, 7, 7],
  ])
    tree(m, at(row(s, back), 0.3), "round", { high, wide, green: "dark" });
  tree(m, at([-629.8, 861.4], 0.3), "round", { high: 4.4, wide: 3.2 });
  // Two cameras on a white post at the bend.
  near(m, () => {
    const [x, y, z] = at([-632, 857.1], 2.2);
    const white = paint("#e9e7e1", 0.12);
    m.box([x, y, z], [0.1, 0.72, 0.1], white);
    for (const s of [-1, 1])
      m.box(
        [x + s * 0.16, y + 0.62, z - 0.08],
        [0.24, 0.11, 0.11],
        white,
        s * 0.5,
        0.2,
      );
  });
  for (const s of [34.5, 38.5])
    plant(m, at(row(s, -0.7), 0.5), "bush", {
      high: 2.6,
      wide: 3.4,
      green: "lime",
      seed: s * 7,
    });
  stretch(m, to, row(17.4, -1.3), row(21.6, -1.3), (l) => {
    const [body, roof] = [paint("#3c3f44", 0.06), paint("#8e9398", 0.08)];
    chest(m, [0, l], [0.2, 2.35], [-2.6, 0], body);
    for (const s of [0, 1])
      m.box(
        [l / 2, 2.55, -0.62 - s * 1.36],
        [l + 0.4, 0.06, 1.5],
        roof,
        0,
        s ? -0.38 : 0.38,
      );
  });
  for (const k of count(0, 5)) {
    const p = off([-626.8, 844.9], [-589, 878.6], 4 + k * 8.4);
    near(m, () => m.box(at(p, 1.37), [0.14, 0.2, 0.14], lamp("#ffe9c4", 0.7)));
  }
}
