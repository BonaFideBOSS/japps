// The drive between Rove Dubai Marina and KG Tower as one sees it from the other
// side of the street: a box for meters with a grille, a street lamp, the barrier and
// its ticket machine, round pots with young trees, a striped stop on the asphalt.
// After photographs from the street, December 2026; plan as in kg-ground.ts.
import * as THREE from "three";
import { fabric, lamp, louvres, metal, paint, turned, type Vec } from "./coat";
import { plan, rise } from "./kg-ground";
import { count } from "./kg-kit";
import type { Point } from "./kit";
import { hedge, plant, potted, tree } from "./street-green";
import { near, pool, rod, type Street } from "./street-kit";
import { letters, shape } from "./street-signs";

const PALE = paint("#cfc6b4", 0.1);
const POLE = metal("#d3cec4", 0.08);
const BLACK = paint("#1e1f21", 0.05);
const RED = paint("#b9382c", 0.08);
const WHITE = paint("#e6e2d8", 0.12);

/** Puts a part at a place of the plan, `up` above the ground there. */
function stand(
  m: Street,
  p: Point,
  facing: Point,
  build: (l: number) => void,
  up = 0,
) {
  const [[x, z], [a, b]] = plan([p, facing]);
  m.at(x, rise(x, z) + up, z, Math.atan2(a - x, b - z), () =>
    build(Math.hypot(a - x, b - z)),
  );
}

const STEM = paint("#5b4a39", 0.02);

/** Things along the drive turn their faces to this side of the street. */
const STREET: Point = [-1193, 896.5];

/** Box of pale render: a grille on the left, small windows with meters. */
function meters(m: Street) {
  // Its front runs from the first corner to the second one.
  const [a, b] = plan([
    [-1178.1, 921.5],
    [-1183.1, 917.6],
  ]);
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  m.at(a[0], rise(...a), a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    m.box([long / 2, -0.2, -0.65], [long, 2.4, 1.3], PALE);
    m.box([long / 2, 2.2, -0.65], [long + 0.1, 0.08, 1.4], WHITE);
    m.box([1.55, 0.18, 0.012], [2.1, 1.72, 0.03], paint("#8d877b", 0.04));
    m.sheet(
      1,
      1,
      (u, v) => [0.55 + 2 * u, 0.24 + 1.6 * v, 0.032],
      louvres("#b3ab9b", 14, 0.03),
    );
    for (const [x, y] of [
      [4.05, 1.35],
      [5.2, 1.35],
      [5.2, 0.55],
    ]) {
      m.box([x, y, 0.01], [0.56, 0.42, 0.03], paint("#a49c8c", 0.05));
      m.box([x, y + 0.05, 0.028], [0.44, 0.32, 0.01], paint("#3b3d3e", 0.12));
    }
  });
}

/** Tall lamp with a flat head, seven metres. */
function tallLamp(m: Street, p: Point, towards: Point) {
  stand(m, p, towards, () => {
    rod(m, [0, 0, 0, 0, 7.2, 0], 0.075, POLE, 8);
    m.box([0, 7.12, 0.42], [0.3, 0.1, 0.95], POLE);
    m.box([0, 7.1, 0.5], [0.24, 0.02, 0.7], lamp("#ffe9c4", 1));
    m.box([0, 0, 0], [0.34, 0.03, 0.34], metal("#6f6a62", 0.04));
    pool(m, [0, 0.02, 1.2], 9, "#ffe2b4", 1);
  });
}

/** White post with two white globes above each other. */
function globes(m: Street, p: Point) {
  stand(m, p, STREET, () => {
    rod(m, [0, 0, 0, 0, 2.95, 0], 0.04, POLE, 6);
    for (const y of [2.55, 3.05])
      m.add(
        new THREE.SphereGeometry(0.17, 14, 10).translate(0, y, 0),
        lamp("#f6f2e8", 0.9),
      );
    for (const y of [2.72, 3.22]) m.box([0, y, 0], [0.3, 0.02, 0.3], POLE);
    m.box([0, 1.45, 0.06], [0.3, 0.42, 0.02], paint("#c9d3dc", 0.1));
    pool(m, [0, 0.02, 0], 4, "#fff0d6", 0.6);
  });
}

/** Barrier: a red post, a white arm with red rings across the way in. */
function gate(m: Street) {
  stand(m, [-1184.6, 920.9], [-1189.6, 924.4], (l) => {
    m.box([0, 0, 0], [0.36, 1.05, 0.36], RED);
    m.box([0, 1.05, 0], [0.3, 0.06, 0.3], paint("#d9a03a", 0.2));
    m.box([0, 0.86, l / 2 + 0.1], [0.05, 0.09, l - 0.3], WHITE);
    m.fine = true;
    for (const k of count(1, 5))
      m.box([0, 0.858, (k * l) / 6], [0.054, 0.094, 0.22], RED);
    m.fine = false;
  });
  // No way in on this side.
  stand(m, [-1187.2, 926.8], STREET, () => {
    rod(m, [0, 0, -0.04, 0, 1.35, -0.04], 0.03, POLE, 6);
    shape(m, "disc", [0, 1.12, 0], 0, { size: 0.62, color: "#c3352b" });
    m.box([0, 1.06, 0.02], [0.42, 0.11, 0.01], WHITE);
  });
}

/** Black machine for tickets with a yellow lamp, on a pale foot. */
function tickets(m: Street) {
  stand(m, [-1190.6, 915.9], STREET, () => {
    m.box([0, -0.05, 0], [1.05, 0.2, 0.75], PALE);
    m.box([0, 0.15, 0], [0.46, 1.2, 0.4], BLACK);
    m.box([0, 1.35, 0], [0.5, 0.05, 0.44], BLACK);
    m.box([0, 0.95, 0.205], [0.3, 0.2, 0.01], paint("#4d5558", 0.2));
    turned(
      m,
      [0, 1.4, 0],
      [
        [0.09, 0],
        [0.09, 0.1],
        [0, 0.16],
      ],
      lamp("#ffc23c", 1),
      10,
    );
  });
}

/** Striped stops of rubber or stone on the asphalt, black and white by turns. */
function stop(m: Street, from: Point, to: Point) {
  const [a, b] = plan([from, to]);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.round(l / 0.42);
  m.at(a[0], rise(...a), a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    for (const k of count(0, n - 1))
      m.box(
        [((k + 0.5) * l) / n, -0.02, 0],
        [l / n, 0.17, 0.22],
        k % 2 ? BLACK : WHITE,
      );
  });
}

/** A young tree on a thin stem, hardly wider than a man. */
function slim(m: Street, [x, y, z]: Vec, high: number, seed: number) {
  rod(m, [x, y, z, x + 0.04, y + high * 0.75, z], 0.022, STEM, 4);
  plant(m, [x + 0.02, y + high * 0.3, z], "bush", {
    wide: 0.55,
    high: high * 0.42,
    green: "ficus",
    seed,
  });
  plant(m, [x + 0.05, y + high * 0.62, z], "bush", {
    wide: 0.42,
    high: high * 0.38,
    green: "olive",
    seed: seed + 7,
  });
}

/** Big black pots like spheres cut open, a shrub and a slim young tree in each. */
function pots(m: Street) {
  for (const [seed, p] of (
    [
      [-1190.9, 922.3],
      [-1192.9, 919.5],
      [-1194.7, 917.3],
    ] as Point[]
  ).entries()) {
    const [[x, z]] = plan([p]);
    const y = rise(x, z) + (seed ? 0.14 : 0);
    turned(
      m,
      [x, y, z],
      [
        [0.42, 0],
        [0.6, 0.16],
        [0.72, 0.42],
        [0.74, 0.62],
        [0.68, 0.88],
        [0.6, 1],
        [0.55, 1],
        [0.53, 0.86],
        [0, 0.84],
      ],
      paint("#1c1d1f", 0.05),
      20,
    );
    plant(m, [x, y + 0.84, z], "bush", {
      wide: 1.25,
      high: 0.75,
      green: "ficus",
      seed,
    });
    slim(m, [x, y + 0.9, z], 2.1, seed + 3);
  }
  // Three more stand in the row of shrubs before the hall.
  for (const [k, p] of (
    [
      [-1198.5, 921.9],
      [-1202.1, 920.6],
      [-1206.6, 919.2],
    ] as Point[]
  ).entries()) {
    const [[x, z]] = plan([p]);
    slim(m, [x, rise(x, z), z], 2.9, k + 20);
  }
}

/** A flag that hangs in light wind; strips from its top, a band at the pole. */
function flag(
  m: Street,
  [x, y, z]: Vec,
  [long, high]: Point,
  strips: string[],
  band?: string,
) {
  const n = strips.length;
  const part = (
    u0: number,
    u1: number,
    v0: number,
    v1: number,
    hex: string,
  ) => {
    const cloth = fabric(hex, 0.12);
    for (const side of [1, -1])
      m.sheet(
        8,
        2,
        (a, b) => {
          const u = u0 + (u1 - u0) * (side > 0 ? a : 1 - a);
          const v = v0 + (v1 - v0) * b;
          const fall = 0.5 * u * u * high;
          const wave = Math.sin(u * 8 + v * 1.4) * 0.13 * u;
          return [
            x + u * long * 0.94,
            y - high * (1 - v) - fall,
            z + wave + side * 0.004,
          ];
        },
        cloth,
      );
  };
  strips.forEach((hex, i) => {
    part(band ? 0.26 : 0, 1, 1 - (i + 1) / n, 1 - i / n, hex);
  });
  if (band) part(0, 0.26, 0, 1, band);
}

/** Before the hotel: its name on a low wall, three poles, olives in black pots. */
function entrance(m: Street) {
  // x runs to the left as seen from the street, z towards it.
  const wall = plan([
    [-1156.3, 928.1],
    [-1151.3, 926.8],
  ]);
  const [a, b] = wall;
  const turn = Math.atan2(a[1] - b[1], b[0] - a[0]) + Math.PI;
  m.at(b[0], rise(...b), b[1], turn, () => {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // From the left end to the right one, the front looks to the street.
    m.box([long / 2, -0.2, -0.2], [long, 2.08, 0.4], PALE);
    letters(m, "ROVE", [long - 2.1, 1.45, 0.02], 0, {
      high: 0.82,
      wide: 2.8,
      color: "#3a3b3d",
      font: "slab",
      deep: 0.05,
    });
    const poles = [long - 2.7, long - 1.5, long - 0.3];
    for (const x of poles) {
      rod(m, [x, 0, -1.2, x, 9.8, -1.2], 0.05, POLE, 7);
      m.add(
        new THREE.SphereGeometry(0.09, 8, 6).translate(x, 9.85, -1.2),
        POLE,
      );
    }
    flag(
      m,
      [poles[1], 9.55, -1.2],
      [-2.3, 1.4],
      ["#1d7a45", "#eceae4", "#1c1c1e"],
      "#c9252d",
    );
    flag(m, [poles[2], 9.7, -1.2], [-2, 1.4], ["#3a68c8"]);
    // Blue sign for the car park on a post of its own.
    const x = long - 1.25;
    rod(m, [x, 0, -0.9, x, 4.1, -0.9], 0.035, POLE, 6);
    m.box([x, 3.42, -0.85], [0.52, 0.62, 0.03], paint("#2359a5", 0.14));
    letters(m, "P", [x, 3.73, -0.83], 0, { high: 0.42, color: "#f3f4f2" });
    m.box([x, 2.56, -0.85], [0.5, 0.8, 0.03], paint("#c4cbd4", 0.12));
  });
  const [c, d] = plan([
    [-1160.5, 925.4],
    [-1166.5, 926.95],
  ]);
  const l = Math.hypot(d[0] - c[0], d[1] - c[1]);
  m.at(
    (c[0] + d[0]) / 2,
    rise(...c),
    (c[1] + d[1]) / 2,
    Math.atan2(c[1] - d[1], d[0] - c[0]),
    () => m.box([0, -0.2, 0], [l, 0.79, 0.5], PALE),
  );
  for (const [i, p] of plan([
    [-1161.5, 926.8],
    [-1162.45, 927.05],
    [-1163.4, 927.3],
    [-1164.4, 927.55],
  ]).entries()) {
    const at: Vec = [p[0], rise(...p), p[1]];
    potted(m, at, { wide: 0.92, high: 1.25, color: "#232427", plant: "grass" });
    tree(m, [at[0], at[1] + 1.1, at[2]], "olive", {
      high: 3.2,
      wide: 2.1,
      seed: i + 11,
    });
  }
}

/** Row of shrubs along the drive of KG Tower behind a striped kerb. */
function shrubs(m: Street) {
  const line: Point[] = [
    [-1193.3, 924.4],
    [-1198, 921.6],
    [-1203.2, 919.3],
  ];
  stop(m, line[1], line[0]);
  stop(m, line[2], line[1]);
  hedge(
    m,
    plan(line).map(([x, z]): Point => [x + 0.35, z + 0.65]),
    0.03,
    { wide: 0.9, high: 0.95, green: "olive" },
  );
}

export function kgDrive(m: Street) {
  shrubs(m);
  entrance(m);
  meters(m);
  tallLamp(m, [-1183.7, 914.4], [-1188.6, 909]);
  globes(m, [-1185.6, 922]);
  gate(m);
  tickets(m);
  stop(m, [-1187.4, 916.4], [-1188.1, 918.3]);
  pots(m);
  // Black box for bins behind the meters, a white pole beside it.
  near(m, () =>
    stand(m, [-1184, 917.9], STREET, () =>
      m.box([0, 0, 0], [0.95, 0.92, 0.7], BLACK),
    ),
  );
  stand(m, [-1183.6, 918.8], STREET, () =>
    rod(m, [0, 0, 0, 0, 3.9, 0], 0.045, POLE, 6),
  );
}
