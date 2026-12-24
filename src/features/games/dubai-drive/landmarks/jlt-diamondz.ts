// The building site of Diamondz by Danube on First Al Khail Street, across from
// Cluster M, as it stood on 24 December 2026: a raw wall of poured concrete, ten
// open floors round it and four cranes at rest. Places and heights were measured
// in photographs; the far side of the site is a guess.
import { every, grow, lamp, Model, metal, paint, rect, type Vec } from "./coat";
import { crane, lattice, strip } from "./jlt-corner-crane";
import { chance } from "./jlt-corner-kit";
import { boxy, DEEP, Faces, finish, name } from "./jlt-kit";
import { pane, slat } from "./jlt-towers-kit";
import type { Point } from "./kit";

/** Metres of the plan of Jumeirah Lakes Towers that lie at the middle. */
export const DIAMONDZ: Point = [-13465, 14762];
const [CX, CZ] = [-365, 1262];
const here = (list: Point[]) => list.map(([x, z]): Point => [x - CX, z - CZ]);

/** Outline on the map, from the north end along the street to the south. */
const NORTH = here([
  [-361.2, 1208.7],
  [-378.9, 1229.5],
  [-374.3, 1233.4],
  [-376, 1239],
  [-352.2, 1256.1],
  [-331.9, 1232.4],
]);
const SOUTH = here([
  [-376, 1239],
  [-384.5, 1264],
  [-385.6, 1270.4],
  [-385.2, 1296],
  [-382.6, 1303.5],
  [-376, 1310.4],
  [-367.2, 1314.7],
  [-345.4, 1288.7],
  [-352.2, 1256.1],
]);
const WALL = here([
  [-377.2, 1238.6],
  [-385.8, 1263.8],
]);

const STOREY = 3.1;
const slabsOf = (n: number) =>
  Array.from({ length: n }, (_, k) => 5.6 + STOREY * k);

const RAW = paint("#857f77");
const PALE = paint("#918b83");
const UNDER = paint("#625d57");
const GLOOM = paint("#1f1d1b");
const STEEL = paint("#565c60");
const RUST = paint("#4d3d35");
const BLUE = paint("#2f7fb0", 0.05);
const RED = paint("#a63a3f");
const PLY = paint("#87725a");

const turnOf = (a: Point, b: Point) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
const far = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Raw concrete, no two pours of one grey. */
const POURS = [
  "#928d86",
  "#8a857e",
  "#98938b",
  "#847f78",
  "#8e8982",
  "#959087",
].map((hex) => paint(hex));

/** Open floors on columns, with guard boards along their edges. */
function floors(m: Model, ring: Point[], levels: number[], street: number) {
  const f = new Faces();
  const top = levels[levels.length - 1];
  const closed = [...ring, ring[0]];
  m.solid(grow(ring, -7), DEEP, top, GLOOM, UNDER);
  for (const y of levels) {
    f.band(closed, y - 0.42, y);
    m.plate({ y: y - 0.42, p: ring }, UNDER);
  }
  f.into(m, PALE);
  m.plate({ y: top, p: ring }, RAW);
  const [columns, white, red, props, tubes] = [
    new Faces(),
    new Faces(),
    new Faces(),
    new Faces(),
    new Faces(),
  ];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const l = far(a, b);
    const n = Math.max(Math.round(l / 6.9), 1);
    m.at(a[0], 0, a[1], turnOf(a, b), () => {
      for (let k = i ? 0 : 1; k <= n; k++) {
        const x = Math.min(Math.max((l * k) / n, 0.5), l - 0.5);
        slat(columns, [x - 0.45, x + 0.45], [DEEP, top], [-1.7, -0.45]);
      }
      columns.into(m, RAW);
      if (i >= street) return;
      // Solid parapets on the parking floors, boards higher up.
      levels.slice(0, -1).forEach((y, k) => {
        if (k < 4) {
          const cut = l * (0.1 + 0.25 * chance(k, i, 2));
          if (l > 9) pane(m, cut, l, y - 0.42, y + 1, 0.04, PALE);
          return;
        }
        for (const [j, x] of every(0, l - 2.2, 2.3).entries())
          (j % 2 ? red : white).quad(
            [x, y + 0.02, 0.05],
            [x + 2.2, y + 0.02, 0.05],
            [x + 2.2, y + 0.36, 0.05],
            [x, y + 0.36, 0.05],
          );
      });
      white.into(m, paint("#cfccc8"));
      red.into(m, RED);
      const loose = new Faces();
      for (const y of levels.slice(4, -1))
        props.band(
          [
            [0, 0],
            [l, 0],
          ],
          y + 1.05,
          y + 1.1,
        );
      // Props carry the two youngest slabs, loose ones stand lower down.
      levels.slice(0, -1).forEach((y, k) => {
        const dense = k > levels.length - 4;
        for (const [j, x] of every(0.8, l - 0.5, dense ? 1.25 : 2.4).entries())
          if (dense || chance(j, k, i) > 0.62)
            (dense ? props : loose).posts(
              [x],
              y,
              y + STOREY - 0.42,
              -0.9 - chance(j, k) * 1.6,
              0.07,
            );
      });
      props.into(m, STEEL);
      m.fine = true;
      loose.into(m, STEEL);
      m.fine = false;
      // Tubes of light burn on the floors where people work.
      for (const y of levels.slice(1, -2))
        for (const x of every(3.4, l - 2, 6.9))
          if (chance(Math.round(x), Math.round(y), i) > 0.55)
            tubes.quad(
              [x - 0.7, y + 2.35, -2.6],
              [x + 0.7, y + 2.35, -2.6],
              [x + 0.7, y + 2.45, -2.6],
              [x - 0.7, y + 2.45, -2.6],
            );
      tubes.into(m, lamp("#eef4ff", 0.9));
    });
  });
}

/** Starter bars that stand out of fresh concrete. */
function bars(m: Model, [x0, x1]: Point, y: number, z: number, high: number) {
  const f = new Faces();
  m.fine = true;
  for (const [i, x] of every(x0, x1, 0.32).entries()) {
    const h =
      high * (0.45 + 0.55 * chance(i >> 2, 3)) * (0.85 + 0.15 * chance(i, 1));
    f.posts([x], y, y + h, z - 0.35 * (i % 2), 0.045);
  }
  f.into(m, RUST);
  m.fine = false;
}

/** The blank wall towards the corner, with the climbing form on its head. */
function wall(m: Model) {
  const [a, b] = WALL;
  const l = far(a, b);
  m.at(a[0], 0, a[1], turnOf(a, b), () => {
    m.box([l / 2, DEEP, -4.6], [l - 0.1, 36 - DEEP, 9], RAW);
    // Eleven lifts of three metres, each poured in stretches and stained
    // under its joint, with the faint print of the form on it.
    const [joint, print, seams] = [new Faces(), new Faces(), new Faces()];
    for (let k = 0; k < 11; k++) {
      const y0 = k ? 2.6 + (k - 1) * 3.05 : 0;
      const y1 = Math.min(2.6 + k * 3.05, 31);
      if (y0 >= 31) break;
      // Three greys lie over each other with wavering borders.
      const xs = every(0, l + 0.1, l / 9);
      const line = (n: number, i: number) =>
        n === 0
          ? y0
          : n === 3
            ? y1
            : y0 + (y1 - y0) * (n / 3 + 0.3 * (chance(i, k * 5 + n, 6) - 0.5));
      for (let n = 0; n < 3; n++) {
        for (let i = 0; i < 9; i++)
          joint.quad(
            [xs[i], line(n, i), 0.06],
            [xs[i + 1], line(n, i + 1), 0.06],
            [xs[i + 1], line(n + 1, i + 1), 0.06],
            [xs[i], line(n + 1, i), 0.06],
          );
        joint.into(m, POURS[Math.floor(chance(k, n, 5) * POURS.length)]);
      }
      const wavy = 0.03 * (k % 3);
      seams.quad(
        [0, y1 - 0.05, 0.095],
        [l, y1 - 0.05 + wavy, 0.095],
        [l, y1 + 0.03 + wavy, 0.095],
        [0, y1 + 0.03, 0.095],
      );
      for (const h of [1.02, 2.04])
        if (y0 + h < y1)
          print.quad(
            [0, y0 + h, 0.075],
            [l, y0 + h, 0.075],
            [l, y0 + h + 0.03, 0.075],
            [0, y0 + h + 0.03, 0.075],
          );
    }
    print.posts(every(2.4, l - 1, 2.4), 0, 31, 0.075, 0.03);
    seams.into(m, paint("#5d5851"));
    m.fine = true;
    print.into(m, paint("#77726a"));
    m.fine = false;
    pane(m, 0, l, DEEP, 31, -0.02, paint("#57524c"));
    const f = new Faces();
    // Brackets that hold the form, then a platform behind blue mesh.
    for (const x of every(2.6, l, 4.9))
      slat(f, [x - 0.16, x + 0.16], [25.4, 30.2], [0.05, 0.4]);
    f.into(m, paint("#4a4f58"));
    slat(f, [-0.8, l + 0.6], [29.6, 30.1], [0, 1.9]);
    f.into(m, paint("#8f7a48"));
    pane(m, -0.8, l + 0.6, 30.1, 32.6, 1.85, paint("#232d40"));
    for (const h of [30.1, 31.3, 32.5])
      slat(f, [-0.8, l + 0.6], [h, h + 0.14], [1.84, 1.96]);
    f.posts(every(-0.6, l + 0.5, 2.45), 30.1, 32.7, 1.95, 0.16);
    f.into(m, paint("#394863"));
    // Plywood panels with walers and ties.
    slat(f, [-0.3, l + 0.2], [31.4, 36], [-0.3, 0.55]);
    f.into(m, PLY);
    for (const h of [32.9, 34.1, 35.4])
      slat(f, [-0.4, l + 0.3], [h, h + 0.22], [0.5, 0.78]);
    slat(f, [-0.6, l + 0.5], [35.9, 36.2], [-0.8, 1.2]);
    f.into(m, paint("#6e5a42"));
    m.fine = true;
    f.posts(every(0.3, l, 0.62), 31.5, 35.9, 0.6, 0.1);
    f.into(m, paint("#6b4c2e"));
    f.posts(every(-0.4, l + 0.4, 1.6), 36.2, 37.3, 1.15, 0.06);
    f.band(boxy(-0.5, l + 0.4, 1.15), 37.2, 37.27);
    f.into(m, STEEL);
    // A few red marks of the surveyors and the ladder of tie holes.
    for (const [x, h] of [
      [3, 12.4],
      [3.4, 10.4],
      [14.4, 12],
      [17.6, 12.2],
      [2.4, 9.8],
    ])
      f.quad(
        [x, h, 0.13],
        [x + 0.5, h + 0.1, 0.13],
        [x + 0.5, h + 0.4, 0.13],
        [x, h + 0.3, 0.13],
      );
    f.into(m, paint("#b0383c"));
    for (let i = 0; i < 10; i++)
      for (const x of every(1.2, l, 2.4))
        f.quad(
          [x, 1.5 + i * 3.05, 0.125],
          [x + 0.07, 1.5 + i * 3.05, 0.125],
          [x + 0.07, 1.57 + i * 3.05, 0.125],
          [x, 1.57 + i * 3.05, 0.125],
        );
    f.into(m, GLOOM);
    m.fine = false;
    bars(m, [0.4, l - 0.4], 36, -0.6, 2.6);
    bars(m, [0.4, 6], 36, -3, 3.6);
    bars(m, [15, l], 36, -5, 2.4);
  });
}

/** Trays that wait in front of the floors for the crane. */
function trays(m: Model) {
  const put = (a: Point, b: Point, list: [number, number, number][]) =>
    m.at(a[0], 0, a[1], turnOf(a, b), () => {
      for (const [x, y, w] of list) {
        m.box([x, y, 1.9], [w, 0.25, 4.4], BLUE);
        pane(m, x - w / 2, x + w / 2, y, y + 1.35, 4.1, BLUE);
        for (const s of [-1, 1])
          m.box([x + (s * w) / 2, y, 1.9], [0.08, 1.35, 4.4], BLUE);
      }
    });
  put(NORTH[0], NORTH[1], [
    [2.4, 5.7, 7],
    [25, 8.8, 4],
  ]);
  put(SOUTH[2], SOUTH[3], [
    [10.2, 24.3, 3.4],
    [15.6, 21.2, 3.5],
  ]);
  // Red fans catch what falls.
  const f = new Faces();
  for (const [i, x0, x1, y] of [
    [2, 18, 25.6, 24.4],
    [3, 0, 7.9, 24.4],
    [3, 1, 7.6, 14.9],
    [4, 0.5, 9, 14.9],
  ]) {
    const [a, b] = [SOUTH[i], SOUTH[i + 1]];
    m.at(a[0], 0, a[1], turnOf(a, b), () => {
      f.quad(
        [x0, y, 0.1],
        [x0, y + 1.3, 2.7],
        [x1, y + 1.3, 2.7],
        [x1, y, 0.1],
      );
      f.into(m, RED);
    });
  }
}

/** The stair core of the south part under its own form. */
function core(m: Model) {
  m.at(-4, 0, 34.5, -1.45, () => {
    m.solid(rect(17, 9), 30, 36.4, RAW, RAW);
    m.solid(rect(11.6, 9.6), 36.4, 38, PLY, PLY);
    m.solid(rect(12.2, 10), 37.8, 42, paint("#5c5d5e"), UNDER);
    pane(m, -4.8, 4.8, 38.6, 41, 5.06, paint("#8d7440", 0.1));
    bars(m, [-8, -6.4], 36.4, 3, 2.2);
  });
}

/** Concrete pump: a folded arm on a column. */
function boom(m: Model, points: Vec[], thick: number) {
  const pale = paint("#b9b3a6");
  points.slice(1).forEach((p, i) => {
    m.bar([points[i], p], thick * (1 - i * 0.18), pale, 4);
  });
}

/** Boards round the site, banners and the pieces that lie behind them. */
function fence(m: Model) {
  const f = new Faces();
  const line = here([
    [-364, 1200],
    [-384.6, 1224.8],
    [-389.6, 1238],
    [-393.4, 1262],
    [-393.6, 1282],
    [-391.6, 1304],
    [-381, 1318],
    [-368, 1324],
  ]);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    m.at(a[0], 0, a[1], turnOf(a, b), () => {
      const l = far(a, b);
      const dark = i < 2;
      // In front of the raw wall the site has no boards, only the hedge.
      if (i === 2 || i === 3) return;
      m.box(
        [l / 2, DEEP, 0],
        [l, (dark ? 2.9 : 3.4) - DEEP, 0.12],
        paint(dark ? "#1b1c1f" : "#b7a68c"),
      );
      m.fine = true;
      f.posts(every(0, l, 2.4), 0, dark ? 2.9 : 3.4, 0.09, 0.05);
      f.into(m, paint(dark ? "#34363a" : "#94866f"));
      m.fine = false;
    });
  }
  const [a, b] = [line[0], line[1]];
  m.at(a[0], 0, a[1], turnOf(a, b), () => {
    for (const x of [15.4, 23.2]) {
      m.box([x, 0, 0.6], [0.12, 8.4, 0.12], metal("#a9adaf"));
      pane(m, x + 0.1, x + 1.5, 2.8, 8.2, 0.6, paint("#16171a"));
      pane(m, x + 0.45, x + 1.15, 3.3, 7.7, 0.63, paint("#d9d6cf"));
    }
    m.box([19, 3.1, 0.4], [5.4, 1.5, 0.12], paint("#cdd0cd"));
  });
}

export function diamondz() {
  const m = new Model(420);
  floors(m, NORTH, slabsOf(8), 3);
  floors(m, SOUTH, slabsOf(10), 6);
  wall(m);
  trays(m);
  core(m);
  // Low walls and tarpaulins on the roof of the north part.
  const [a, b] = [NORTH[0], NORTH[1]];
  m.at(a[0], 0, a[1], turnOf(a, b), () => {
    pane(m, 0, 27, 27.4, 30, -0.4, RAW);
    pane(m, 9.4, 16.4, 27.4, 30.6, -0.2, PALE);
    pane(m, 5, 18.4, 29.6, 32.8, -3, paint("#2b2f4c"));
    pane(m, 7.4, 12.6, 31.4, 32.8, -2.9, paint("#c9ccc9"));
    bars(m, [1, 4.4], 30, -0.6, 2.6);
    bars(m, [18, 24], 30, -0.6, 1.8);
  });
  const top = slabsOf(10)[9];
  for (const i of [2, 3, 4]) {
    const [p, q] = [SOUTH[i], SOUTH[i + 1]];
    m.at(p[0], 0, p[1], turnOf(p, q), () => {
      const l = far(p, q);
      m.fine = true;
      const f = new Faces();
      f.posts(every(0.4, l, 1.6), top, top + 1.3, -0.1, 0.07);
      f.band(
        [
          [0, -0.1],
          [l, -0.1],
        ],
        top + 1.2,
        top + 1.27,
      );
      f.into(m, STEEL);
      m.fine = false;
      if (i < 4) bars(m, [2, l * 0.4], top, -1.4, 1.8);
    });
  }
  const at = (x: number, z: number, y = 20): Vec => [x - CX, y, z - CZ];
  const yellow = paint("#c8921f", 0.05);
  crane(m, {
    at: at(-359.4, 1220),
    high: 21.5,
    heading: 118,
    jib: 58,
    raise: 74,
    mast: yellow,
    rope: 42,
  });
  crane(m, {
    at: at(-363, 1274),
    high: 23.6,
    heading: 62,
    jib: 52,
    raise: 64,
    mast: yellow,
    arm: yellow,
  });
  crane(m, {
    at: at(-352, 1287),
    high: 24.6,
    heading: 162,
    jib: 52,
    raise: 62,
    mast: yellow,
    rope: 18,
  });
  crane(m, {
    at: at(-370, 1252.4, 30),
    high: 9,
    heading: 75,
    jib: 40,
    raise: 45,
    head: paint("#aaa79f"),
  });
  boom(
    m,
    [
      at(-371, 1257, 36),
      at(-371, 1262, 45),
      at(-376, 1274, 50.6),
      at(-380, 1278, 37),
    ],
    0.42,
  );
  boom(
    m,
    [at(-366, 1301, 36), at(-366.6, 1300, 54), at(-367, 1299.4, 41)],
    0.4,
  );
  fence(m);
  m.fine = true;
  const f = new Faces();
  lattice(f, at(-377, 1236, 0), at(-377, 1236, 29), 1.4, {
    post: 0.1,
    step: 2,
  });
  strip(f, at(-370, 1252, 36), at(-371, 1257, 37), 0.4, [0, 1, 0]);
  f.into(m, STEEL);
  m.fine = false;
  const [p, q] = here([
    [-364, 1200],
    [-384.6, 1224.8],
  ]);
  const t = turnOf(p, q);
  const out = [Math.sin(t) * 0.14, Math.cos(t) * 0.14];
  const place = (s: number): [Vec, number] => [
    [
      p[0] + ((q[0] - p[0]) * s) / far(p, q) + out[0],
      1.55,
      p[1] + ((q[1] - p[1]) * s) / far(p, q) + out[1],
    ],
    t,
  ];
  return finish(
    m,
    0,
    name("DANUBE PROPERTIES", 9.6, "#efeeea", [place(9), place(26)], {
      reach: 420,
    }),
  );
}
