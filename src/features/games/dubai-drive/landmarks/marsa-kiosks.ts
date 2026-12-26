// At block A of Central 1 Dubai towards Al Marsa Street: the white perfume kiosk
// with its cut corner, the glass shop for water pipes beside it, the dark granite
// step under both and round the corner, and the wall of louvred doors. Places and
// words after photographs from the street, December 2026.
import { lamp, louvres, metal, paint, paved, type Vec } from "./coat";
import type { Point } from "./kit";
import { RING_A } from "./marsa-central";
import { before, hung } from "./marsa-kit";
import { near as close, pane, pool, type Street, shade } from "./street-kit";
import { letters, notice } from "./street-signs";

type To = (p: Point) => Point;

/** A flat field on a wall at depth z, `thick` metres thick. */
const field = (
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  finish: ReturnType<typeof paint>,
  thick = 0.02,
) => m.box([(x0 + x1) / 2, y0, z], [x1 - x0, y1 - y0, thick], finish);

/** Places beside the wall: metres from the corner at the side street, and out. */
const [CORNER, END] = [RING_A[0], RING_A[4]];
const LONG = Math.hypot(END[0] - CORNER[0], END[1] - CORNER[1]);
const [DX, DZ] = [(END[0] - CORNER[0]) / LONG, (END[1] - CORNER[1]) / LONG];
const plan = (along: number, out: number): Point => [
  CORNER[0] + DX * along + DZ * out,
  CORNER[1] + DZ * along - DX * out,
];

const GRANITE = paved("#3b3937", 0.9, 0.9);
const STEP = 0.13;

/** Dark polished step along the wall of doors, round the corner, under both shops. */
function step(m: Street, near: To) {
  const [a, b] = [RING_A[0], RING_A[1]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  // Along the wall of doors: metres from the corner, and out to the side street.
  const side = (s: number, out: number): Point => [
    a[0] + ux * s - uz * out,
    a[1] + uz * s + ux * out,
  ];
  const line = [
    side(26, -0.3),
    side(26, 0.95),
    side(1, 1),
    plan(-1, 0.9),
    plan(2.4, 2.9),
    plan(3.9, 3.95),
    plan(7.6, 4.2),
    plan(13.2, 4.75),
    plan(13.4, 0),
    plan(0.3, -0.3),
  ].map(near);
  m.solid(line, -0.1, STEP, paint("#343231", 0.12), GRANITE);
}

/** Bottles, flasks and boxes on a counter from x0 to x1. */
function wares(m: Street, [x0, x1]: Point, y: number, z: number, seed: number) {
  const hues = [
    "#b98336",
    "#e8dfcf",
    "#7d2f25",
    "#5f8ea0",
    "#d9b25e",
    "#2f2a28",
  ];
  const n = Math.floor((x1 - x0) / 0.17);
  for (let i = 0; i < n; i++) {
    const k = (i * 7 + seed * 5) % 11;
    if (k === 3 || k === 8) continue;
    const [w, h] = [0.06 + (k % 3) * 0.025, 0.09 + (k % 5) * 0.045];
    m.box(
      [x0 + (i + 0.5) * 0.17, y, z + ((k % 4) - 1.5) * 0.05],
      [w, h, w],
      paint(hues[(i + seed + k) % hues.length], 0.3),
    );
    if (h > 0.2)
      m.box(
        [x0 + (i + 0.5) * 0.17, y + h, z + ((k % 4) - 1.5) * 0.05],
        [w * 0.4, 0.07, w * 0.4],
        metal("#c79a4e", 0.3),
      );
  }
}

/** The gold frame of a window, and the clear glass in it. */
function goldWindow(m: Street, [x0, x1]: Point, [y0, y1]: Point) {
  const gold = metal("#a87a33", 0.22);
  for (const x of [x0 + 0.045, x1 - 0.045])
    field(m, [x - 0.045, x + 0.045], [y0, y1], -0.02, gold, 0.1);
  for (const y of [y0, y1 - 0.09])
    field(m, [x0, x1], [y, y + 0.09], -0.02, gold, 0.1);
  pane(
    m,
    [
      [x0 + 0.09, y0 + 0.09, -0.02],
      [x1 - 0.09, y0 + 0.09, -0.02],
      [x1 - 0.09, y1 - 0.09, -0.02],
      [x0 + 0.09, y1 - 0.09, -0.02],
    ],
    { hex: "#cfd8d4", body: 0.1 },
  );
}

/** Counter of grey-brown wood behind a window, its panels with cut corners. */
function counter(m: Street, [x0, x1]: Point, z: number, seed: number) {
  const top = 1.08;
  m.box(
    [(x0 + x1) / 2, STEP, z - 0.25],
    [x1 - x0, top - STEP, 0.5],
    paint("#857b6d", 0.1),
  );
  m.box(
    [(x0 + x1) / 2, top, z - 0.24],
    [x1 - x0 + 0.04, 0.04, 0.56],
    paint("#4a443c", 0.3),
  );
  const n = Math.max(1, Math.round((x1 - x0) / 0.42));
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * w;
    for (const [grow, hue, out] of [
      [0.03, "#5f574c", 0.008],
      [0, "#968c7d", 0.014],
    ] as const) {
      const own = paint(hue, 0.1);
      const [a, h] = [w * 0.34 + grow, 0.62 + grow * 2];
      field(
        m,
        [x - a, x + a],
        [0.33 - grow + 0.07, 0.33 + h - 0.07],
        z,
        own,
        out,
      );
      field(
        m,
        [x - a + 0.07, x + a - 0.07],
        [0.33 - grow, 0.33 + h],
        z,
        own,
        out,
      );
    }
  }
  wares(m, [x0 + 0.1, x1 - 0.1], top + 0.04, z - 0.22, seed);
}

/** The white kiosk with gold windows and its plate. */
function oudKiosk(m: Street, near: To) {
  const [LOW, HIGH] = [2.52, 3.32];
  const white = paint("#e4e1da", 0.1);
  const [a, b, c, d, e] = [
    plan(3.45, 0),
    plan(3.45, 2.46),
    plan(4.16, 3.17),
    plan(7.2, 3.5),
    plan(7.2, 0),
  ].map(near);
  const ring = [a, b, c, d, e];
  m.solid(ring, LOW, HIGH, paint("#d5d2ca"), white);
  // Dark room, warm light under its ceiling.
  m.plate({ y: STEP + 0.02, p: ring }, paint("#8c8375", 0.15));
  m.plate({ y: LOW - 0.01, p: ring }, paint("#efe9dc", 0.35));
  const back = paint("#3a322b");
  before(m, e, a, (l) => field(m, [0, l], [STEP, LOW], -0.06, back, 0.1));
  before(m, d, e, (l) => field(m, [0, l], [STEP, LOW], 0, back, 0.08));
  // Main window towards the side street.
  before(m, b, a, (l) => {
    field(m, [0, 0.27], [0, LOW], -0.05, white, 0.1);
    field(m, [l - 0.06, l], [0, LOW], -0.05, white, 0.1);
    field(m, [0, l], [0, STEP + 0.02], -0.04, white, 0.12);
    goldWindow(m, [0.27, l - 0.06], [STEP + 0.02, LOW]);
    field(m, [0.4, l - 0.2], [2.18, 2.42], -0.12, paint("#c9d2cd", 0.3), 0.02);
    counter(m, [0.45, l - 0.12], -0.3, 2);
    m.box([l * 0.62, 1.12, -0.62], [0.05, 0.95, 0.05], metal("#c79a4e", 0.3));
    m.box(
      [l / 2, LOW - 0.05, -0.8],
      [l - 0.7, 0.03, 0.08],
      lamp("#ffe0ae", 1.1),
    );
    // Plate with the name in bent letters.
    field(
      m,
      [l * 0.41, l * 0.41 + 0.62],
      [2.6, 3.22],
      0,
      metal("#80602c", 0.12),
      0.05,
    );
    const x = l * 0.41 + 0.31;
    letters(m, "عود", [x + 0.02, 3, 0.03], 0, {
      high: 0.17,
      wide: 0.33,
      font: "roman",
      color: "#f3ead6",
    });
    letters(m, "الإمارات", [x, 2.82, 0.03], 0, {
      high: 0.13,
      wide: 0.44,
      font: "roman",
      color: "#f3ead6",
    });
    letters(m, "OUD EL EMRAT", [x, 2.665, 0.03], 0, {
      high: 0.038,
      wide: 0.42,
      font: "bold",
      color: "#f3ead6",
    });
  });
  // Cut corner with a narrow window.
  before(m, c, b, (l) => {
    for (const s of [
      [0, 0.06],
      [l - 0.13, l],
    ] as Point[])
      field(m, s, [0, LOW], -0.05, white, 0.1);
    field(m, [0, l], [0, STEP + 0.02], -0.04, white, 0.12);
    goldWindow(m, [0.06, l - 0.13], [STEP + 0.02, LOW]);
    counter(m, [0.18, l - 0.2], -0.32, 5);
  });
  // Side towards Al Marsa Street: glass, the door, two boards with metal letters.
  before(m, d, c, (l) => {
    const steel = metal("#b9bcbb", 0.06);
    for (const x of [0.03, 1.15, 2.15, l - 0.03])
      field(m, [x - 0.02, x + 0.02], [STEP, LOW], -0.04, steel, 0.05);
    for (const [x0, x1] of [
      [0.05, 1.13],
      [2.17, l - 0.05],
    ])
      pane(
        m,
        [
          [x0, STEP, -0.04],
          [x1, STEP, -0.04],
          [x1, LOW, -0.04],
          [x0, LOW, -0.04],
        ],
        { hex: "#bcd6d6", body: 0.16 },
      );
    counter(m, [2.3, l - 0.15], -0.35, 7);
    for (const y of [1.25, 1.62, 2]) {
      m.box([0.62, y, -0.55], [0.95, 0.025, 0.24], paint("#6f675b", 0.1));
      wares(m, [0.2, 1.05], y + 0.025, -0.55, Math.round(y * 9));
    }
    const board = paint("#e9e7e1", 0.12);
    const half = l / 2;
    for (const [x0, x1] of [
      [0.03, half - 0.02],
      [half + 0.02, l - 0.12],
    ])
      field(m, [x0, x1], [LOW - 0.02, HIGH + 0.03], 0.05, board, 0.1);
    const gold = { metal: true, color: "#c9a45c", deep: 0.025 } as const;
    const right = (half + l) / 2 - 0.05;
    letters(m, "عود الإمارات", [right, 3, 0.105], 0, {
      high: 0.24,
      wide: 0.95,
      ...gold,
    });
    letters(m, "للعطور", [right, 2.7, 0.105], 0, {
      high: 0.16,
      wide: 0.45,
      ...gold,
    });
    letters(m, "عود", [half - 0.32, 3, 0.105], 0, {
      high: 0.34,
      wide: 0.36,
      font: "roman",
      ...gold,
    });
    letters(m, "OUD EL EMRAT", [0.55, 2.98, 0.105], 0, {
      high: 0.09,
      wide: 0.78,
      font: "serif",
      ...gold,
    });
    letters(m, "PERFUMES", [0.55, 2.72, 0.105], 0, {
      high: 0.07,
      wide: 0.55,
      font: "serif",
      ...gold,
    });
  });
  // Air conditioner on the roof, at the wall.
  const [ax, az] = near(plan(4.3, 0.55));
  const turn = Math.atan2(-DX, -DZ);
  m.at(ax, HIGH, az, turn, () => {
    m.box([0, 0, 0], [0.86, 0.64, 0.34], paint("#d3d2cc", 0.05));
    m.box([0.12, 0.1, 0.172], [0.46, 0.46, 0.01], paint("#4b4e50"));
  });
  const [px, pz] = near(plan(5, 1.8));
  shade(m, [px, STEP + 0.01, pz], 3.6, 3.4, turn);
  const [gx, gz] = near(plan(2.6, 1.6));
  pool(m, [gx, STEP + 0.02, gz], 4.5, "#ffe2b0");
}

/** Glass between black posts, shelves of water pipes, words from top to bottom. */
function smokeShop(m: Street, near: To) {
  const [LOW, HIGH] = [2.98, 3.3];
  const black = paint("#17181a", 0.08);
  const [f, g, h, k] = [
    plan(7.6, 3.72),
    plan(12.7, 4.22),
    plan(12.7, 1.4),
    plan(7.6, 1.4),
  ].map(near);
  const ring = [k, f, g, h];
  m.solid(ring, LOW + 0.02, HIGH, black, paint("#8a8c8c", 0.1));
  m.plate({ y: HIGH + 0.05, p: ring }, black);
  m.plate({ y: LOW, p: ring }, paint("#e8e6df", 0.4));
  m.plate({ y: STEP + 0.02, p: ring }, paint("#6b6d6d", 0.2));
  before(m, h, k, (l) => {
    field(m, [0, l], [STEP, LOW], -0.05, paint("#2b2d30"), 0.1);
    for (const y of [0.9, 1.35, 1.8, 2.25]) {
      m.box([l / 2, y, 0.18], [l - 0.3, 0.025, 0.3], paint("#121315", 0.2));
      wares(m, [0.2, l - 0.2], y + 0.025, 0.18, Math.round(y * 7));
    }
    m.box(
      [l / 2, LOW - 0.06, 0.8],
      [l - 0.8, 0.03, 0.08],
      lamp("#f4f7ff", 1.2),
    );
  });
  const wall = (l: number, posts: number[]) => {
    for (const x of posts)
      field(m, [x - 0.06, x + 0.06], [STEP, LOW + 0.02], -0.05, black, 0.12);
    field(m, [0, l], [STEP, STEP + 0.08], -0.05, black, 0.1);
    pane(
      m,
      [
        [0.05, STEP + 0.08, -0.03],
        [l - 0.05, STEP + 0.08, -0.03],
        [l - 0.05, LOW, -0.03],
        [0.05, LOW, -0.03],
      ],
      { hex: "#a9c9c9", body: 0.2 },
    );
    field(m, [-0.05, l + 0.05], [HIGH - 0.02, HIGH + 0.05], 0, black, 0.12);
  };
  before(m, f, k, (l) => wall(l, [0.07, l - 0.06]));
  before(m, g, f, (l) => {
    wall(l, [0.06, l - 0.07]);
    letters(
      m,
      "Qaser Al barsha General Trading LLC",
      [l / 2 - 0.1, (LOW + HIGH) / 2 + 0.02, 0.01],
      0,
      { high: 0.17, wide: 3.6, metal: true, color: "#e4e2da", deep: 0.02 },
    );
    letters(m, "SMOKING", [0.62, 1.42, 0], 0, {
      high: 0.2,
      font: "bold",
      color: "#dfeef2",
      stack: true,
    });
    // Tall pipes and flasks behind the glass.
    for (let i = 0; i < 7; i++) {
      const x = 1.3 + i * 0.5;
      const hue = ["#7fa6b0", "#7b2c26", "#c79a4e", "#3f6f5c"][i % 4];
      m.box([x, STEP + 0.02, -0.5], [0.3, 0.72, 0.3], paint("#dfe1df", 0.15));
      m.box([x, 0.87, -0.5], [0.14, 0.2, 0.14], paint(hue, 0.35));
      m.box([x, 1.07, -0.5], [0.035, 0.5, 0.035], metal("#c9b27a", 0.2));
    }
  });
  const [px, pz] = near(plan(10, 2.8));
  shade(m, [px, STEP + 0.01, pz], 5, 2.6, Math.atan2(DZ, -DX));
  const [gx, gz] = near(plan(10, 4.6));
  pool(m, [gx, 0.03, gz], 4.5, "#e8f0ff");
}

/** Dark lines in the stone, three louvred doors, louvres between them, a staff door. */
function louvreWall(m: Street, near: To) {
  before(m, near(RING_A[0]), near(RING_A[1]), (l) => {
    const z = -0.36;
    const stone = hung("#a4937f", 1.4, 1.5, 0.35);
    field(m, [0, l], [0, 4.46], z, stone, 0.06);
    for (const y of [1.55, 3.05])
      field(m, [0, l], [y, y + 0.09], z + 0.034, paint("#2b2725", 0.08), 0.012);
    const frame = paint("#8f8d87", 0.05);
    const slats = louvres("#a5a39c", 9, 0.1);
    const leaf = (x: number, w: number, [y0, y1]: Point) => {
      field(m, [x, x + w], [y0, y1], z + 0.05, frame, 0.05);
      const e = 0.045;
      const [wide, tall] = [w - 2 * e, y1 - y0 - 2 * e];
      m.sheet(
        1,
        1,
        (u, v): Vec => [x + e + u * wide, y0 + e + v * tall, z + 0.082],
        slats,
        [wide, tall],
      );
    };
    const doors = [0.35, 4.6, 8.85];
    for (const x0 of doors)
      for (let i = 0; i < 4; i++) leaf(x0 + i * 0.74, 0.73, [0.18, 3.02]);
    // Between the doors louvres as well, over a plinth of stone.
    for (const x0 of [3.33, 7.58]) leaf(x0, 1.24, [0.78, 3.02]);
    const dark = paint("#1c1d1f", 0.1);
    close(m, () => {
      for (const x0 of doors) {
        for (const x of [x0 + 0.03, x0 + 0.74, x0 + 2.21, x0 + 2.93])
          for (const y of [0.42, 1.55, 2.72])
            m.box([x, y, z + 0.1], [0.07, 0.1, 0.03], dark);
        m.box([x0 + 1.47, 1.42, z + 0.11], [0.2, 0.2, 0.05], dark);
        m.box([x0 + 1.47, 1.3, z + 0.12], [0.08, 0.12, 0.05], metal("#a8a9a6"));
      }
      notice(
        m,
        {
          w: 0.4,
          h: 0.62,
          color: "#eceae4",
          rows: [
            { words: "SS 8422", high: 0.06, color: "#26272a", font: "bold" },
            { shapes: ["bolt"], high: 0.2, color: "#d9a21b" },
            {
              words: "خطر DANGER",
              high: 0.055,
              color: "#c4221c",
              font: "bold",
            },
            { words: "HIGH VOLTAGE", high: 0.04, color: "#c4221c" },
          ],
        },
        [5.72, 2.6, z + 0.1],
        0,
      );
    });
    // Staff door of two leaves with small panes, and two windows.
    field(
      m,
      [12.2, 13.75],
      [0.13, 2.8],
      z + 0.045,
      metal("#8d8a84", 0.05),
      0.05,
    );
    for (const x of [12.32, 13.03])
      field(
        m,
        [x, x + 0.58],
        [1.6, 2.62],
        z + 0.075,
        metal("#27383a", 0.1),
        0.015,
      );
    for (const [x, w] of [
      [14.7, 1.1],
      [17.1, 0.34],
      [20.2, 1.1],
      [24, 1.1],
    ]) {
      field(m, [x, x + w], [1.42, 2.62], z + 0.045, paint("#4a4642"), 0.03);
      field(
        m,
        [x + 0.05, x + w - 0.05],
        [1.47, 2.57],
        z + 0.064,
        metal("#2c4a50", 0.1),
        0.012,
      );
    }
  });
}

/** Everything at this side of the house. */
export function marsaKiosks(m: Street, near: To) {
  step(m, near);
  louvreWall(m, near);
  oudKiosk(m, near);
  smokeShop(m, near);
}
