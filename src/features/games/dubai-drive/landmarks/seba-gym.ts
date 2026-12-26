// Terrace of the gym and the salon beside Al Husn Marina: a white canopy with a dark
// granite band and its letters, five round granite stairs, columns, dark pictures on
// the walls, flower tubs and lanterns. After photographs from the street, December 2026.
import { lamp, louvres, metal, paint, tile, type Vec } from "./coat";
import type { Point } from "./kit";
import { paving } from "./seba-plan";
import { foil, room } from "./seba-prints";
import { type Front, hung, onWall, type Rect } from "./seba-walls";
import { potted } from "./street-green";
import { type Street, shade } from "./street-kit";
import { block, faces, near, post, rod } from "./street-shapes";
import { letters } from "./street-signs";

type To = (p: Point) => Point;

const TILE = hung("#b9bbbd", 1.6, 1.15, 0.04);
const PINK = hung("#d9c1ae", 1.6, 1.05, 0.05);
const DARK = paint("#34373d", 0.03);
const BLACK = paint("#15161a", 0.03);
const RED = "#d3233a";
const STEEL = metal("#c6c8c8", 0.08);
/** Height of the terrace, and of the ceiling over it. */
const UP = 0.75;
const HIGH = 4.2;
const LONG = 28;

/** "Budget" in round red letters, a bow over the end of the word. */
function budget(
  m: Street,
  at: Vec,
  turn: number,
  high: number,
  deep = 0.12,
  wide = high * 3.7,
) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  letters(m, "Budget", at, turn, {
    high,
    font: "round",
    color: RED,
    side: "#9d1a2a",
    deep,
    light: "front",
    strong: 0.35,
    bold: 0.06,
    wide,
  });
  // Two loops like the handles of scissors.
  near(m, () => {
    for (const lean of [0.35, 1.05]) {
      const loop = Array.from({ length: 11 }, (_, k): Vec => {
        const a = (k / 10) * Math.PI * 2;
        const [p, q] = [
          high * 0.5 * (1 - Math.cos(a)) * 0.62,
          high * 0.17 * Math.sin(a),
        ];
        const x =
          wide / 2 - high * 0.12 + p * Math.sin(lean) + q * Math.cos(lean);
        const y = high * 0.42 + p * Math.cos(lean) - q * Math.sin(lean);
        return [
          at[0] + c * x + s * deep * 0.6,
          at[1] + y,
          at[2] - s * x + c * deep * 0.6,
        ];
      });
      rod(m, loop, high * 0.045, lamp(RED, 0.3), 4);
    }
  });
}

/** Lantern on a bracket. */
function lantern(m: Street, [x, y, z]: Vec) {
  near(m, () => {
    const iron = metal("#2a2622", 0.03);
    rod(
      m,
      [x, y, z, x, y + 0.12, z + 0.16, x, y + 0.02, z + 0.24],
      0.012,
      iron,
      4,
    );
    m.box([x, y - 0.3, z + 0.24], [0.15, 0.28, 0.15], lamp("#f0d9a0", 0.5));
    m.box([x, y - 0.02, z + 0.24], [0.2, 0.05, 0.2], iron);
    m.box([x, y - 0.34, z + 0.24], [0.17, 0.04, 0.17], iron);
  });
}

/** Six steps whose edges run in one soft bow round the left end. */
function stairs(m: Street) {
  const [x0, x1] = [8.3, 20.4];
  const edge = (i: number): Point[] => {
    const left = x0 + 0.15 * i;
    const list: Point[] = [];
    for (let k = 0; k <= 14; k++) {
      const t = (k / 14) ** 1.7;
      const x = left + (x1 - left) * t;
      const u = Math.min((x - left) / 5.4, 1);
      list.push([x, -0.3 + 1.5 * Math.sqrt(1 - (1 - u) ** 2) - 0.27 * (i - 1)]);
    }
    return list;
  };
  const top = tile("#6f7985", 0.02);
  const face = hung("#4a5462", 0.1, 0.125, 0.03);
  const nose = paint("#98a1aa", 0.03);
  for (let i = 0; i < 6; i++) {
    const line = edge(i);
    const y = 0.125 * (i + 1);
    m.sheet(
      14,
      1,
      (u, v) => {
        const [x, z] = line[Math.round(u * 14)];
        return [x, y - 0.14 + 0.14 * v, z];
      },
      face,
    );
    const next = i < 5 ? edge(i + 1) : line.map(([x]): Point => [x, -2.4]);
    m.sheet(
      14,
      1,
      (u, v) => {
        const k = Math.round(u * 14);
        const [a, b] = [line[k], next[k]];
        return [a[0] + (b[0] - a[0]) * v, y, a[1] + (b[1] - a[1]) * v];
      },
      i < 5 ? top : tile("#a8a498", 0.03),
    );
    near(m, () =>
      m.sheet(
        14,
        1,
        (u, v) => {
          const [x, z] = line[Math.round(u * 14)];
          return [x, y + 0.004, z - 0.05 * v];
        },
        nose,
      ),
    );
  }
}

/** White board and dark band over the terrace with their letters. */
function canopy(f: Front) {
  const { m } = f;
  const [y0, y1] = [HIGH, 5.8];
  const white = paint("#dcdcd9", 0.12);
  f.box([0, y0, 6.2, y1 - 0.12], [-0.4, 0.02], white);
  f.box([6.2, y0 + 0.36, LONG, y1], [-0.4, 0.04], DARK);
  f.box([6.2, y0, LONG, y0 + 0.36], [-0.42, 0.06], tile("#121317", 0.02));
  letters(m, "FOR RENT", [2.1, 4.95, 0.025], 0, {
    high: 0.42,
    font: "bold",
    color: "#c22c3c",
    wide: 2.3,
  });
  letters(m, "للإيجار", [4.6, 5.02, 0.025], 0, {
    high: 0.4,
    color: "#c22c3c",
    wide: 1.9,
  });
  const bright = { light: "front", strong: 0.4, deep: 0.14 } as const;
  letters(m, "Gents salon", [9.5, 5.12, 0.04], 0, {
    ...bright,
    high: 0.6,
    font: "bold",
    italic: true,
    wide: 4.9,
  });
  budget(m, [13.75, 5.12, 0.04], 0, 0.7, 0.14, 2.7);
  letters(m, "صالون للرجال", [18.7, 5.14, 0.04], 0, {
    ...bright,
    high: 0.78,
    wide: 5.2,
  });
  // Ceiling of pale boards with round lights in it.
  const under = paint("#cfcdc7", 0.08);
  faces(
    m,
    [
      [0, y0, -5.6],
      [LONG, y0, -5.6],
      [LONG, y0, -0.38],
      [0, y0, -0.38],
    ],
    under,
  );
  near(m, () => {
    const list: Vec[] = [];
    for (let x = 5; x < LONG; x += 0.42)
      list.push(
        [x, y0 - 0.004, -5.5],
        [x + 0.03, y0 - 0.004, -5.5],
        [x + 0.03, y0 - 0.004, -0.42],
        [x, y0 - 0.004, -0.42],
      );
    faces(m, list, paint("#8d8b85"));
    for (let x = 7; x < LONG; x += 3.2)
      for (const z of [-1.1, -3])
        m.box([x, y0 - 0.02, z], [0.18, 0.02, 0.18], lamp("#fff3dc", 0.9));
  });
  // Roof and the railing on it.
  faces(
    m,
    [
      [0, y1 - 0.02, -0.4],
      [LONG, y1 - 0.02, -0.4],
      [LONG, y1 - 0.02, -9],
      [0, y1 - 0.02, -9],
    ],
    paint("#b5b2aa"),
  );
  near(m, () => {
    const rail = paint("#b6a88c", 0.05);
    for (let x = 0.3; x < LONG; x += 1.25)
      m.box([x, y1 - 0.05, -0.55], [0.06, 1, 0.06], rail);
    for (const y of [0.45, 0.9])
      m.box([LONG / 2, y1 + y, -0.55], [LONG - 0.4, 0.05, 0.05], rail);
  });
  // The end towards the lane carries the salon's board once more.
  onWall(m, [LONG, 0], [LONG, -9], (g) => {
    g.wall([0, y0, g.wide, y1], DARK, [], 0.01);
    g.box([0.3, y0 + 0.3, 5.4, y1 - 0.1], [0.01, 0.12], BLACK);
    budget(m, [2.7, 5.35, 0.12], 0, 0.5, 0.06);
    letters(m, "Gents salon", [2.8, 4.75, 0.12], 0, {
      high: 0.4,
      font: "bold",
      ...bright,
      deep: 0.05,
    });
  });
}

/** Dark picture wall; the portrait on it is left out, the name stays. */
function dark(f: Front, r: Rect) {
  f.box(r, [0, 0.03], BLACK);
  f.wall(
    [r[0] + 0.1, r[1] + 0.9, r[2] - 0.1, r[3] - 0.1],
    paint("#1f1e20", 0.02),
    [],
    0.036,
  );
  budget(f.m, [(r[0] + r[2]) / 2, r[1] + 0.55, 0.045], 0, 0.42, 0.03);
}

function walls(f: Front) {
  const { m } = f;
  // Left of the terrace: pier, mirrored window, louvres, yellow box.
  const pane: Rect = [1.5, 1.6, 3.6, 3.7];
  f.wall([0, -0.5, 4.95, HIGH], TILE, [pane]);
  f.window(pane, TILE, {
    deep: 0.06,
    glass: "#5d7382",
    bars: [0.4],
    rows: [0.55],
  });
  f.box([-0.05, -0.5, 0.85, HIGH + 0.02], [0, 0.12], TILE);
  near(m, () => {
    for (const x of [1.5, 2.9])
      m.box(
        [x + 0.6, 0.2, 0.02],
        [1.1, 0.42, 0.03],
        louvres("#d8d8d5", 0.08, 0.4),
      );
  });
  block(m, [0.35, 1.75, 0.18], [0.42, 0.4, 0.14], paint("#d8b822", 0.12), {
    r: 0.02,
  });
  // Picture wall of the gym.
  onWall(m, [4.95, 0], [6.4, -3.65], (g) => {
    g.wall([0, -0.5, g.wide, HIGH], TILE);
    const [x0, x1] = [0.12, 1.4];
    g.box([x0, 0.95, x1, 4.1], [0, 0.03], BLACK);
    foil(g, [x0, 3.1, x1, 4.1], "#6f6a66", {
      patches: [
        ["#a34438", 7, 0.3, 0.2],
        ["#c9c4bb", 8, 0.26, 0.14],
      ],
      seed: 5,
      z: 0.035,
    });
    foil(g, [x0, 1, x1, 1.95], "#3a1f14", {
      patches: [
        ["#c96a24", 4, 0.22, 0.26],
        ["#8b3a16", 6, 0.3, 0.2],
      ],
      seed: 9,
      z: 0.035,
    });
    const x = (x0 + x1) / 2;
    const flat = { layer: 3 } as const;
    letters(m, "دي مارينا جيم", [x, 2.88, 0.035], 0, { ...flat, high: 0.1 });
    letters(m, "THE MARINA GYM", [x, 2.7, 0.035], 0, {
      ...flat,
      high: 0.1,
      color: RED,
      font: "bold",
    });
    letters(m, "WORKING HOURS", [x, 2.42, 0.035], 0, {
      ...flat,
      high: 0.12,
      font: "bold",
    });
    letters(m, "24/7", [x, 2.17, 0.035], 0, {
      ...flat,
      high: 0.26,
      font: "bold",
    });
    dark(g, [1.42, 0.95, g.wide - 0.05, 4.1]);
  });
  // Pinkish walls round the hollow behind the first column.
  onWall(m, [6.4, -3.65], [8.9, -4.9], (g) =>
    g.wall([0, 0, g.wide, HIGH], TILE),
  );
  onWall(m, [8.9, -4.9], [12.3, -4.9], (g) => {
    const r: Rect = [0.5, 1.5, 1.7, 3.7];
    g.wall([0, 0, g.wide, HIGH], PINK, [r]);
    g.window(r, PINK, { deep: 0.1, glass: "#1f4a63", frame: "#2b2b2d" });
  });
  onWall(m, [12.3, -4.9], [13.2, -4.2], (g) =>
    g.wall([0, 0, g.wide, HIGH], PINK),
  );
  m.at(0, 0, -4.2, 0, () => {
    const door: Rect = [13.35, UP, 14.95, 3.15];
    f.wall([13.2, 0, 18.7, HIGH], PINK, [door]);
    f.reveal(door, 0.3, PINK);
    room(f, door, "salon", { seed: 41, z: -0.26 });
    for (const x of [13.35, 14.15, 14.95])
      m.box([x, UP, -0.2], [0.06, 2.4, 0.06], STEEL);
    f.box([13.25, 3.15, 15.05, HIGH], [0, 0.08], BLACK);
    budget(m, [14.05, 3.65, 0.08], 0, 0.32, 0.04);
    dark(f, [15.95, 1.35, 18.1, 4.3]);
    lantern(m, [15.5, 3.1, 0]);
    lantern(m, [18.4, 3.1, 0]);
    lantern(m, [13.1, 3.1, 0.1]);
  });
  onWall(m, [18.7, -4.2], [18.7, -9], (g) =>
    g.wall([0, 0, g.wide, HIGH], PINK),
  );
}

/** Open car park behind the right end: ribs, brick-red wall, tub of the gym. */
function parking(m: Street) {
  const grey = paint("#8b8f92", 0.03);
  for (let z = -6; z > -16; z -= 1.6)
    m.box([23.4, HIGH - 0.45, z], [9.2, 0.5, 0.3], grey);
  faces(
    m,
    [
      [18.7, HIGH, -16],
      [LONG, HIGH, -16],
      [LONG, HIGH, -5.5],
      [18.7, HIGH, -5.5],
    ],
    paint("#5d6265"),
  );
  m.box([23.4, -0.4, -9.6], [9.2, 1.9, 0.2], paint("#7c3c2a", 0.03));
  for (const x of [19.6, 24, LONG - 0.4])
    post(m, [x, -0.4, -9.2], 0.5, 4.7, grey);
  // Dark red grid over the cars further back.
  const red = paint("#6b2a24", 0.03);
  for (let i = 0; i <= 8; i++)
    m.box([18.9 + i * 1.13, 3.85, -21], [0.12, 0.24, 10], red);
  for (let i = 0; i <= 8; i++)
    m.box([23.4, 3.87, -16.2 - i * 1.2], [9.2, 0.2, 0.12], red);
  m.box([22.4, 0, -6.4], [2.6, 0.55, 0.6], paint("#cfcabd", 0.05));
  near(m, () => {
    letters(m, "THE MARINA GYM", [22.4, 0.72, -6.1], 0, {
      high: 0.16,
      font: "bold",
      color: "#e2b53a",
      free: true,
      deep: 0.03,
    });
  });
}

function things(m: Street) {
  // Columns in grey tiles; the second and third carry a small upright sign.
  for (const [i, [x, z]] of [
    [11.3, -2.7],
    [15.9, -2.45],
    [20.45, -2.25],
  ].entries()) {
    post(m, [x, 0, z], 0.4, HIGH, TILE, 0.66);
    shade(m, [x, UP, z], 0.6, 0.9, 0);
    if (!i) continue;
    m.box([x + 0.25, 2.05, z], [0.1, 1.9, 0.42], paint("#b9bcbf", 0.1));
    near(m, () => {
      for (const [words, y, high] of [
        ["24/7", 3.68, 0.19],
        ["GYM", 2.95, 0.3],
      ] as const)
        letters(m, words, [x + 0.305, y, z], Math.PI / 2, {
          high,
          font: "bold",
          color: RED,
          stack: words === "GYM",
        });
    });
  }
  // Tubs, high table, stool.
  for (const [x, z, high] of [
    [12.2, -3.4, 0.75],
    [15.3, -3.5, 0.95],
  ])
    potted(m, [x, UP, z], {
      plant: "bush",
      wide: 0.5,
      high,
      color: "#e8e6e0",
      grows: { wide: 0.7, high: 0.42, petals: ["magenta"] },
    } as never);
  potted(m, [8.4, UP, -4.2], {
    plant: "bush",
    wide: 0.4,
    high: 0.75,
    color: "#3b3f45",
  } as never);
  near(m, () => {
    const wood = paint("#2b211b", 0.03);
    m.box([9.9, UP + 0.95, -4.4], [1.5, 0.05, 0.45], wood);
    for (const x of [9.25, 10.55])
      for (const z of [-3.68, -3.32])
        m.box([x, UP, z], [0.05, 0.95, 0.05], wood);
    m.box([17.6, UP + 0.42, -2.3], [0.34, 0.04, 0.34], paint("#eceae4", 0.08));
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ])
      m.box(
        [17.6 + a * 0.13, UP, -2.3 + b * 0.13],
        [0.04, 0.42, 0.04],
        paint("#eceae4", 0.08),
      );
  });
  // Granite cheek beside the pictures with its railing, a handrail at the right.
  faces(
    m,
    [
      [5.05, 0.04, 0.1],
      [8.4, 0.04, 0.5],
      [9.4, UP, -1.6],
      [6.3, UP, -3.4],
    ],
    tile("#a7a9ab", 0.03),
  );
  const rail = (a: Vec, b: Vec, n: number) => {
    const p = (t: number, y: number): Vec => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t + y,
      a[2] + (b[2] - a[2]) * t,
    ];
    near(m, () => {
      for (const y of [0.35, 0.62, 0.92])
        rod(m, [p(0, y), p(1, y)], 0.022, STEEL, 6);
      for (let i = 0; i <= n; i++)
        rod(m, [p(i / n, 0), p(i / n, 0.92)], 0.022, STEEL, 6);
    });
  };
  rail([5.6, 0.1, 0.1], [8.6, 0.5, -0.5], 3);
  rail([20.5, 0.1, 0.5], [20.5, UP, -2.6], 2);
}

export function gym(m: Street, to: To) {
  const a: Point = [-1108.3, 912.4];
  const b: Point = [-1081.56, 920.72];
  const base = paving(-1097, 917);
  onWall(
    m,
    to(a),
    to(b),
    (f) => {
      walls(f);
      canopy(f);
      stairs(m);
      things(m);
      parking(m);
      // Floor of the terrace up to the walls.
      faces(
        m,
        [
          [6.2, UP, -2.4],
          [20.4, UP, -2.4],
          [20.4, UP, -9],
          [6.2, UP, -9],
        ].map((p): Vec => p as Vec),
        tile("#a8a498", 0.03),
      );
      f.box([20.4, 0, LONG, 0.1], [-9, -0.6], tile("#a29d91", 0.03));
    },
    base,
  );
}
