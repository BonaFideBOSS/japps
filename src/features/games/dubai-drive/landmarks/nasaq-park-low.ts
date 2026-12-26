// Ground floor of Marina Park and its garden wall towards Al Seba Street, after
// photographs from the street, December 2026. Frame and measures as in nasaq-park.ts.
import { lamp, louvres, metal, paint, paved, stone } from "./coat";
import type { Point } from "./kit";
import {
  chest,
  count,
  GREEN,
  glassRail,
  glazed,
  globe,
  near,
  rod,
  type Street,
} from "./nasaq-kit";
import {
  COAL,
  DEEP,
  FOOT,
  HALF,
  K,
  LACE,
  pyramid,
  RAIL,
  SILL,
  WHITE,
  X,
  Y,
} from "./nasaq-park";
import { shopFront } from "./shop-front";
import { plant, potted } from "./street-green";
import { shade } from "./street-kit";
import { board, letters, picture } from "./street-signs";

/** Ground floor: the clinic behind printed panes, open car park, way to it. */
export function ground(m: Street) {
  const dark = paint("#34332f");
  const [L, R] = [-HALF, HALF];
  // Under the left bays the cars stand between columns.
  chest(m, [L, X(-9.9)], [-0.4, FOOT], [-DEEP + 1, -6], dark);
  for (const s of [-15.7, -12.7, -9.9])
    chest(m, [X(s) - 0.35, X(s) + 0.35], [-0.4, FOOT], [-1, -0.3], WHITE);
  chest(m, [X(-9.9), X(-3.4)], [-0.4, FOOT], [-DEEP, -0.9], WHITE);
  glazed(m, [X(-9.4), X(-3.7), FOOT - 0.62, FOOT - 0.12], -0.88, [5, 1], {
    frame: "#d8d9d6",
    glass: "#2c3a3a",
    bar: 0.09,
  });
  // The clinic: white film with faces and words, an orange strip above.
  const deck = 0.7;
  chest(m, [X(-3.4), X(16.5)], [-0.4, deck], [-1.6, 3.5], paint("#a9a59c"));
  chest(m, [X(-3.4), X(16.5)], [deck, FOOT], [-DEEP, -1.6], WHITE);
  const film = paint("#eceae5", 0.4);
  const orange = paint("#e2572d", 0.45);
  const words = [
    "Slimming",
    "Dermatology",
    "Laser",
    "Beauty",
    "Dermatology",
    "Slimming",
    "Beauty",
    "Laser",
    "Loss",
    "Anti-Ageing",
    "Sculpting",
    "Skincare",
  ];
  const [f0, f1] = [X(-3.3), X(15.8)];
  const n = 12;
  const w = (f1 - f0) / n;
  for (const i of count(0, n - 1)) {
    const x = f0 + (i + 0.5) * w;
    if (i === 6 || i === 10) {
      shopFront(m, [x, deck, -1.58], 0, w - 0.1, {
        trade: "lobby",
        high: FOOT - deck - 0.4,
        bay: 2,
        doors: [0],
        frame: "#c9ccca",
        seed: i,
      });
    } else {
      m.box([x, deck, -1.55], [w - 0.05, FOOT - deck - 0.42, 0.05], film);
      near(m, () => {
        if (i % 3 === 1)
          picture(m, [x, deck + 1.05, -1.52], 0, {
            w: w * 0.9,
            h: 1.5,
            seed: 3.1 + i * 2,
            colors: ["#efe6df", "#7a4a3c"],
            glow: 0.3,
          });
        else m.box([x, deck + 1.3, -1.52], [w * 0.86, 0.26, 0.01], orange);
      });
    }
    m.box([x, FOOT - 0.42, -1.52], [w - 0.03, 0.34, 0.08], orange);
    near(m, () =>
      letters(
        m,
        i === 0 || i === 6 || i === 10 ? "VLCC" : words[i],
        [x, FOOT - 0.25, -1.47],
        0,
        {
          high: 0.17,
          font: "serif",
          color: i === 0 || i === 6 || i === 10 ? "#3b3533" : "#f6ece6",
        },
      ),
    );
  }
  letters(m, "Beautiful You.", [X(-1.7), deck + 1.62, -1.515], 0, {
    high: 0.2,
    font: "serif",
    color: "#8d8580",
  });
  letters(m, "Delivered By Science.", [X(0.4), deck + 1.1, -1.515], 0, {
    high: 0.18,
    font: "serif",
    color: "#8d8580",
  });
  chest(m, [X(9.1), X(10.1)], [-0.4, FOOT], [-1.4, 0.1], WHITE);
  // Board of the clinic over it.
  board(m, [(X(-3.5) + X(5.85)) / 2, Y(2.9), 0.02], 0, {
    w: X(5.85) - X(-3.5),
    h: 1.5 * K,
    deep: 0.28,
    color: "#ee5a2a",
    rim: "#f2f0ec",
    lit: true,
  });
  m.at((X(-3.5) + X(5.85)) / 2, Y(2.9), 0.3, 0, () => {
    m.box([0, -0.79, 0.004], [9.7, 0.24, 0.008], paint("#e6e4df", 0.4));
    letters(m, "VLCC", [-2.35, 0.22, 0], 0, {
      high: 0.56,
      wide: 3.7,
      font: "serif",
      weight: 600,
      color: "#f6f1ec",
      light: "front",
      strong: 0.6,
    });
    letters(m, "في إل سي سي", [2.35, 0.2, 0], 0, {
      high: 0.56,
      wide: 3.4,
      font: "bold",
      color: "#f6f1ec",
      light: "front",
      strong: 0.6,
    });
    letters(m, "SLIMMING | BEAUTY | DERMAT | LASER", [-2.35, -0.36, 0], 0, {
      high: 0.14,
      wide: 3.7,
      font: "serif",
      color: "#f6f1ec",
    });
    letters(m, "التنحيف | الجمال | الجلدية | الليزر", [2.35, -0.36, 0], 0, {
      high: 0.14,
      wide: 3.4,
      color: "#f6f1ec",
    });
  });
  // White canopy with seven pyramids over the way in.
  chest(m, [X(13.45), X(25.7)], [Y(2.3), SILL], [-1, 0.5], WHITE);
  for (const i of count(0, 6))
    pyramid(m, [X(16.45 + i * 1.02), Y(3), 0.51], 0.54);
  chest(m, [X(16.5), X(22.6)], [-0.4, FOOT], [-DEEP, -4], paint("#4b3c30"));
  glazed(m, [X(16.7), X(20.3), 0.62, FOOT - 0.5], -3.95, [5, 1], {
    frame: "#b9a98c",
    glass: "#3a2f26",
    bar: 0.07,
    depth: 0.05,
  });
  // Wall of brown natural stone at the right, broad steps up to the doors.
  chest(
    m,
    [X(20.5), X(22.6)],
    [-0.4, FOOT],
    [-4, -0.1],
    paved("#8b6f57", 0.6, 0.22, 0.1),
  );
  for (const i of count(0, 3))
    chest(
      m,
      [X(16.6), X(20.5)],
      [-0.3, 0.15 * (i + 1)],
      [-3.9, -0.6 - i * 0.4],
      paint("#a89a88", 0.08),
    );
  chest(m, [X(16.4), X(16.6)], [-0.4, FOOT], [-4, 0], WHITE);
  chest(m, [X(22.6), R], [-0.4, FOOT], [-DEEP, 0], WHITE);
  near(m, () => {
    for (const y of [0.5, 1])
      rod(
        m,
        [X(18.4), y + 0.8, -0.2, X(22), y, 1.4],
        0.025,
        metal("#c9b06a"),
        5,
      );
    for (const i of count(0, 4))
      rod(
        m,
        [
          X(18.4 + i * 0.9),
          0,
          -0.2 + i * 0.4,
          X(18.4 + i * 0.9),
          1.8 - i * 0.2,
          -0.2 + i * 0.4,
        ],
        0.02,
        metal("#c9b06a"),
        4,
      );
  });
}

/** Garden wall towards the street: white, lattice or glass above, dark piers. */
export function yard(m: Street) {
  const z = 4.2;
  const at = (s: number) => X(s);
  const pier = (x: number, high: number, ball: boolean) => {
    m.box([x, -0.3, z], [0.62, high + 0.3, 0.5], COAL);
    m.box([x, high, z], [0.86, 0.14, 0.72], COAL);
    m.box([x, high + 0.14, z], [0.72, 0.1, 0.6], COAL);
    if (ball)
      globe(
        m,
        [x, high + 0.24, z],
        0.12,
        lamp("#fff4dc", 0.8),
        paint("#e8e6df", 0.1),
      );
    else
      near(m, () =>
        plant(m, [x, high + 0.2, z], "grass", {
          wide: 0.5,
          high: 0.35,
          seed: x,
        }),
      );
    shade(m, [x, 0, z], 0.62, 0.5, 0, { dark: 0.4 });
  };
  const run = (a: number, b: number, kind: "lace" | "glass") => {
    const [x0, x1] = [at(a), at(b)];
    chest(
      m,
      [x0, x1],
      [-0.3, kind === "lace" ? 1.98 : 1.55],
      [z - 0.12, z + 0.1],
      WHITE,
    );
    if (kind === "lace") {
      chest(m, [x0, x1], [1.98, 2.5], [z - 0.07, z + 0.05], LACE);
      chest(m, [x0, x1], [2.5, 2.57], [z - 0.1, z + 0.08], COAL);
    } else
      glassRail(
        m,
        [
          [x0, z],
          [x1, z],
        ],
        1.55,
        {
          high: 0.66,
          gap: 0.02,
          tone: GREEN,
          rail: metal("#c9cccd", 0.1),
          posts: 2,
        },
      );
  };
  const left = [-14.9, -11.1, -7.35, -3.85];
  for (let i = 1; i < left.length; i++) run(left[i - 1], left[i], "lace");
  const clinic = [-2.35, -0.15, 3.3, 6.75, 10.2, 13.5, 16.9];
  for (let i = 1; i < clinic.length; i++)
    run(clinic[i - 1], clinic[i], "glass");
  for (const s of left) pier(at(s), 2.72, true);
  for (const [i, s] of clinic.entries()) pier(at(s), 2.3, i % 3 !== 1);
  run(23.7, 28.1, "lace");
  run(29.5, 33.2, "lace");
  for (const s of [23.7, 28.1, 29.5, 33.2]) pier(at(s), 2.5, false);
  // Dark steps to the clinic between the two kinds of wall.
  for (const k of count(0, 3))
    chest(
      m,
      [at(-3.55), at(-2.65)],
      [-0.2, 0.7 - 0.17 * k],
      [z - 0.5 + 0.3 * k, z - 0.2 + 0.3 * k],
      stone("#2d2a29"),
    );
  // Round the northern end the wall runs on in shorter pieces.
  const bend: Point[] = [
    [at(-14.9), z],
    [at(-18.5), z - 1.2],
    [at(-22), z - 4.4],
    [at(-24.4), z - 9],
    [at(-25.2), z - 14],
  ];
  for (let i = 1; i < bend.length; i++) {
    const [a, b] = [bend[i], bend[i - 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    m.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      chest(m, [0, l], [-0.3, 1.98], [-0.1, 0.1], WHITE);
      chest(m, [0, l], [1.98, 2.5], [-0.06, 0.06], LACE);
      m.box([0, -0.3, 0], [0.55, 3, 0.45], COAL);
      m.box([0, 2.7, 0], [0.78, 0.2, 0.66], COAL);
      globe(m, [0, 2.9, 0], 0.12, lamp("#fff4dc", 0.8), paint("#e8e6df", 0.1));
    });
  }
  // Louvred doors of the plant rooms at the other end.
  chest(m, [at(33.2), at(42.3)], [-0.4, SILL], [-DEEP * 0.6, 1.2], WHITE);
  for (const [a, b] of [
    [33.7, 35.2],
    [36, 37.4],
    [39.2, 41.3],
  ])
    for (const e of [0, 1]) {
      const w = (at(b) - at(a)) / 2;
      m.box(
        [at(a) + w * (e + 0.5), 0.1, 1.23],
        [w - 0.05, 2.1, 0.05],
        louvres("#dddcd6", 2, 0.09),
      );
    }
  glassRail(
    m,
    [
      [at(33.2), 1.1],
      [at(42.3), 1.1],
      [at(42.3), -9],
    ],
    SILL,
    { high: 0.8, tone: GREEN, rail: RAIL },
  );
  // Bank machine box and pots at the clinic.
  for (const [s, k] of [
    [1.2, 1],
    [4.8, 2],
    [8.4, 3],
    [11.8, 4],
  ] as Point[])
    potted(m, [at(s), 0.7, 2.9], {
      shape: "tall",
      wide: 0.45,
      high: 0.8,
      color: "#d9d7d1",
      plant: k % 2 ? "areca" : "snake",
    });
}
