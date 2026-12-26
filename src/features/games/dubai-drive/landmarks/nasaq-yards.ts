// Garden walls on Nasaq Street: cream plaster with orange lattice fields round the
// yard of Westside Marina, raised beds before Zumurud Tower and the wall along the
// bend. After photographs from the street, December 2026.
import { type Finish, lamp, leaf, louvres, metal, paint } from "./coat";
import type { Point } from "./kit";
import {
  along,
  barRail,
  chest,
  count,
  Faces,
  long,
  near,
  off,
  rod,
  type Street,
  walk,
} from "./nasaq-kit";
import { bedLine, entry, wallEast, wallNorth, wallWest } from "./nasaq-plan";
import { plant, tree } from "./street-green";
import { shade } from "./street-kit";
import { lathe } from "./street-shapes";
import { rows } from "./street-signs";

const CREAM = paint("#d8cdb4", 0.14);
const CAP = paint("#e0d7c1", 0.14);
const PINK = paint("#d2c6bb", 0.12);
const COPING = paint("#e8e1da", 0.14);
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
      chest(m, [0, l], [solid, solid + 0.05], [-0.23, 0.01], CREAM);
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

/**
 * One wall along a path without joints, its outer face `out` metres to the right of
 * the path: both faces and the top, mitred at the corners.
 */
function wallRun(
  m: Street,
  to: Place,
  path: Point[],
  { y0 = -0.4, y1 = 1, out = 0, thick = 0.24, closed = false },
  look: Finish,
) {
  const p = path.map(to);
  const n = p.length;
  const side = (d: number) =>
    p.map((q, i): Point => {
      const [a, b] = closed
        ? [p[(i + n - 1) % n], p[(i + 1) % n]]
        : [p[i - 1], p[i + 1]];
      const right = (u: Point, v: Point): Point => {
        const l = long(u, v);
        return [(u[1] - v[1]) / l, (v[0] - u[0]) / l];
      };
      const r = a ? right(a, q) : right(q, b);
      const s = b ? right(q, b) : r;
      const k = d / (1 + r[0] * s[0] + r[1] * s[1]);
      return [q[0] + (r[0] + s[0]) * k, q[1] + (r[1] + s[1]) * k];
    });
  const [front, back] = [side(out), side(out - thick)];
  const foot = path.map((q) => walk(q));
  const f = new Faces();
  for (let i = closed ? 0 : 1; i < n; i++) {
    const h = (i + n - 1) % n;
    const [a, b, c, d] = [front[h], front[i], back[i], back[h]];
    const [u, v] = [foot[h], foot[i]];
    f.quad(
      [a[0], u + y0, a[1]],
      [b[0], v + y0, b[1]],
      [b[0], v + y1, b[1]],
      [a[0], u + y1, a[1]],
    );
    f.quad(
      [c[0], v + y0, c[1]],
      [d[0], u + y0, d[1]],
      [d[0], u + y1, d[1]],
      [c[0], v + y1, c[1]],
    );
    f.quad(
      [a[0], u + y1, a[1]],
      [b[0], v + y1, b[1]],
      [c[0], v + y1, c[1]],
      [d[0], u + y1, d[1]],
    );
  }
  if (!closed)
    for (const [a, b, y] of [
      [back[0], front[0], foot[0]],
      [front[n - 1], back[n - 1], foot[n - 1]],
    ] as [Point, Point, number][])
      f.quad(
        [a[0], y + y0, a[1]],
        [b[0], y + y0, b[1]],
        [b[0], y + y1, b[1]],
        [a[0], y + y1, a[1]],
      );
  f.into(m, look);
}

/** Plastered wall of a bed with its coping and the shade at its foot. */
function bed(
  m: Street,
  to: Place,
  path: Point[],
  high: number,
  closed = false,
) {
  wallRun(m, to, path, { y1: high, closed }, PINK);
  wallRun(
    m,
    to,
    path,
    { y0: high, y1: high + 0.06, out: 0.03, thick: 0.3, closed },
    COPING,
  );
  for (let i = 1; i < path.length; i++)
    stretch(m, to, path[i - 1], path[i], (l) =>
      shade(m, [l / 2, 0, 0.02], l, 0.14, 0, { dark: 0.42, rim: 0.22 }),
    );
}

/** Tree clipped to a tall dome: a body of leaves, loose ones over its outline. */
function dome(
  m: Street,
  at: [number, number, number],
  r: number,
  high: number,
) {
  lathe(
    m,
    at,
    [r * 0.7, 0, r, high * 0.3, r, high * 0.58, r * 0.72, high * 0.84, 0, high],
    leaf("#2f3d1f"),
    9,
  );
  plant(m, at, "bush", {
    wide: r * 2.35,
    high: high * 1.05,
    green: "ficus",
    seed: at[0] * 9,
  });
}

/** Two leaves of white bars with a green board on them, seen from the street. */
function gate(
  m: Street,
  to: Place,
  [from, end]: Point,
  [board, words]: [number, string],
) {
  stretch(m, to, entry(from), entry(end), (l) => {
    barRail(
      m,
      [
        [0, 0],
        [l, 0],
      ],
      0.05,
      WHITE,
      { high: 1.5, step: 0.15 },
    );
    for (const x of [0, l / 2, l]) m.box([x, 0, 0], [0.09, 1.6, 0.09], WHITE);
    m.box([board, 1, 0.06], [1.15, 0.46, 0.02], paint("#12623c", 0.2));
    rows(
      m,
      [board, 1.23, 0.072],
      0,
      [1.1, 0.42],
      words.split(" ").map((w) => ({
        words: w,
        high: 0.14,
        font: "bold" as const,
        color: "#f2f1ec",
      })),
    );
  });
}

/** Side to Jannah Place: x in metres from the middle of the house, see `entry`. */
function entrance(m: Street, to: Place) {
  const at = (p: Point, up = 0): [number, number, number] => {
    const [x, z] = to(p);
    return [x, walk(p) + up, z];
  };
  const pier = (x: number, high: number, wide = 0.6) => {
    const [u, y, w] = at(entry(x, -0.1));
    const turn = along(to(entry(x)), to(entry(x + 1)));
    m.at(u, y, w, turn, () => {
      m.box([0, -0.4, 0], [wide, high + 0.4, 0.42], CREAM);
      m.box([0, high, 0], [wide + 0.18, 0.09, 0.6], CAP);
    });
  };
  /** Tall white bars on a low wall. */
  const bars = (from: number, end: number) =>
    stretch(m, to, entry(from), entry(end), (l) => {
      chest(m, [0, l], [-0.4, 0.42], [-0.22, 0], CREAM);
      barRail(
        m,
        [
          [0.3, -0.11],
          [l - 0.3, -0.11],
        ],
        0.42,
        WHITE,
        { high: 1.14, step: 0.13 },
      );
      shade(m, [l / 2, 0, 0.02], l, 0.12, 0, { dark: 0.4, rim: 0.2 });
    });
  // A plain wall by the corner, three fields of bars, the way out.
  stretch(m, to, entry(-21.6), entry(-17.2), (l) => {
    chest(m, [0, l], [-0.4, 1.75], [-0.22, 0], CREAM);
    chest(m, [-0.05, l + 0.05], [1.75, 1.84], [-0.3, 0.08], CAP);
    shade(m, [l / 2, 0, 0.02], l, 0.14, 0, { dark: 0.42, rim: 0.22 });
  });
  for (const [a, b] of [
    [-17.2, -14.9],
    [-14.9, -12.2],
    [-12.2, -8.8],
  ])
    bars(a, b);
  for (const x of [-14.9, -12.2, -8.8]) pier(x, 1.78);
  gate(m, to, [-8.5, -5.1], [1.1, "EXIT ONLY"]);
  // Low wall of a bed with four trees clipped to tall domes, a loose one first.
  stretch(m, to, entry(-5.1), entry(-1.2), (l) => {
    chest(m, [0, l], [-0.3, 0.42], [-0.18, 0], CAP);
    chest(m, [0, l], [-0.3, 0.34], [-1.9, -0.18], paint("#6a5540"));
    shade(m, [l / 2, 0, 0.02], l, 0.12, 0, { dark: 0.4, rim: 0.2 });
  });
  for (const [x, r, high] of [
    [-4.5, 0.85, 2.7],
    [-3.45, 0.95, 3.2],
    [-2.3, 0.95, 3],
    [-1.35, 0.8, 2.6],
  ])
    dome(m, at(entry(x, -1), 0.3), r, high);
  // Walls with the bell and the number of the house, a small gate under an arch.
  for (const [a, b] of [
    [-1.2, -0.36],
    [0.52, 1.4],
  ])
    stretch(m, to, entry(a), entry(b), (l) => {
      chest(m, [0, l], [-0.4, 1.78], [-0.3, 0], CREAM);
      chest(m, [-0.06, l + 0.06], [1.78, 1.88], [-0.38, 0.08], CAP);
      m.box([l * 0.5, 1.28, 0.03], [0.2, 0.3, 0.05], paint("#3b3f42", 0.1));
      if (a < 0) return;
      m.box([l * 0.5, 0.86, 0.02], [0.27, 0.22, 0.02], paint("#22386b", 0.2));
      rows(
        m,
        [l * 0.5, 0.97, 0.032],
        0,
        [0.2, 0.2],
        [{ words: "7", high: 0.15, font: "bold", color: "#f2f1ec" }],
      );
    });
  stretch(m, to, entry(-0.36), entry(0.52), (l) => {
    barRail(
      m,
      [
        [0, -0.12],
        [l, -0.12],
      ],
      0.05,
      WHITE,
      { high: 1.62, step: 0.11 },
    );
    const arch = count(0, 8).flatMap((i) => {
      const a = (Math.PI * i) / 8;
      return [l / 2 - Math.cos(a) * l * 0.36, 1.68 + Math.sin(a) * 0.24, -0.12];
    });
    rod(m, arch, 0.018, WHITE, 5);
  });
  // The dense tree before the portal, loose shrubs, bars up to the way in.
  for (const [out, up, wide, high, seed] of [
    [-1.2, 0.2, 2.3, 2.5, 3],
    [-1.3, 1.6, 2.6, 2.5, 8],
  ])
    plant(m, at(entry(2.1, out), up), "bush", {
      wide,
      high,
      green: "ficus",
      seed,
    });
  bars(1.4, 6);
  pier(6.1, 1.86, 0.72);
  for (const [x, wide, high] of [
    [3.4, 1.5, 2.1],
    [4.5, 1.1, 1.3],
    [5.6, 1, 1.9],
  ])
    plant(m, at(entry(x, -0.8), 0.2), "bush", {
      wide,
      high,
      green: "olive",
      seed: x * 11,
    });
  gate(m, to, [6.5, 10.2], [1.35, "ENTRANCE ONLY"]);
  pier(10.6, 1.8);
}

/** Low white house with dark panes between slim posts, by the southern corner. */
function pavilion(m: Street, to: Place) {
  stretch(m, to, entry(13.6, -1.9), entry(24.4, -1.9), (l) => {
    const [white, top] = [paint("#e4e2dc", 0.14), 2.95];
    m.solid(
      [
        [0.1, -0.12],
        [l - 0.1, -0.12],
        [l - 0.1, -3.6],
        [0.1, -3.6],
      ],
      -0.3,
      2.6,
      paint("#2a2724", 0.05),
      paint("#d9d6cd", 0.05),
    );
    chest(m, [-0.15, l + 0.15], [2.58, top], [-3.8, 0.14], white);
    chest(m, [0, l], [-0.3, 1.05], [-0.2, 0], white);
    for (const k of count(0, 7))
      chest(
        m,
        [(l * k) / 7 - 0.07, (l * k) / 7 + 0.07],
        [1.05, 2.58],
        [-0.16, 0.02],
        white,
      );
    // Four slim posts side by side where its rooms part.
    for (const k of count(0, 3))
      chest(
        m,
        [l * 0.8 + k * 0.17, l * 0.8 + k * 0.17 + 0.09],
        [1.05, 2.58],
        [-0.1, 0.05],
        white,
      );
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
  latticeWall(m, to, wallNorth.slice(0, turn + 1), low);
  latticeWall(m, to, wallNorth.slice(turn), high);
  latticeWall(m, to, [wallNorth[wallNorth.length - 1], ...wallWest], high);
  // Beyond the way in the same wall goes on to the roundabout and round its corner.
  latticeWall(m, to, [entry(10.6), ...wallEast], low);
  pavilion(m, to);
  entrance(m, to);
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
  bed(
    m,
    to,
    [...[...street].reverse(), ...[...drive].reverse().slice(1)],
    1.4,
    true,
  );
  bed(
    m,
    to,
    [
      [-588.6, 876.2],
      [-577.5, 886.2],
      [-574.1, 880.5],
      [-585, 870.9],
    ],
    1.8,
    true,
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
    1.68,
  );
  // Small palms in black pots, bushes that hang over both walls.
  for (const [p, up] of [
    [[-584.6, 882.6], 1.68],
    [[-590.9, 876.1], 1.28],
    [[-598.6, 867.6], 1.28],
  ] as [Point, number][]) {
    const [x, y, z] = at(p, up);
    lathe(m, [x, y, z], [0.2, 0, 0.27, 0.42, 0.22, 0.42], paint("#262728"), 8);
    plant(m, [x, y + 0.38, z], "areca", { wide: 1.3, high: 1.5, seed: x });
  }
  for (const i of count(0, 33)) {
    if (i % 3) continue;
    const t = (i % 17) / 17;
    const p: Point =
      i < 17
        ? off([-579, 886.6], [-601.5, 865], t * 31, 0.8)
        : i < 26
          ? off([-577.4, 885], [-575.2, 881.4], ((i - 17) / 9) * 4.2, -0.4)
          : off([-575.6, 881.2], [-594, 865], (i - 26) * 3.2, -1);
    const low = i < 17 || i > 25;
    plant(m, at(p, low ? 1.26 : 1.66), i % 7 === 1 ? "grass" : "bush", {
      wide: 0.95,
      high: 0.38 + (0.34 * ((i * 7) % 4)) / 3,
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
  for (const [s, back, up, wide, tall] of [
    [35.6, -1.1, 1.1, 3.4, 2.9],
    [39.8, -0.9, 1.6, 3.8, 3.2],
    [44.2, -1, 2, 3.8, 3.4],
    [48.8, -0.8, 1.5, 3.6, 3],
    [41.6, -2.4, 4, 4.2, 3.6],
    [47, -2.4, 4.4, 4, 3.4],
  ])
    plant(m, at(row(s, back), up), "bush", {
      wide,
      high: tall,
      green: "ficus",
      seed: s * 3,
    });
  tree(m, at([-629.8, 861.4], 0.3), "olive", { high: 4.6, wide: 3 });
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
