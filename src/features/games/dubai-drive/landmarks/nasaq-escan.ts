// Escan Tower: a black column with bowed blue windows in the middle of a white front,
// beside it balconies with panelled rails and dark loggias behind one white pier each,
// running round the corners; steel hoops at the corners of the roof, at the foot the
// red board of the supermarket. Read off photographs from the street, December 2026;
// the rear and the south-western side follow the others (a guess).
import { fabric, leaf, louvres, metal, paint } from "./coat";
import type { Point } from "./kit";
import {
  chest,
  count,
  Faces,
  glazed,
  near,
  on,
  pane,
  rod,
  type Street,
} from "./nasaq-kit";
import { plant } from "./street-green";
import { shade } from "./street-kit";
import { letters } from "./street-signs";

/** Half the front with its balconies, half the walls behind them, depth of the house. */
const HALF = 10.6;
const WALL = 9.5;
const DEEP = 42;
const BACK = 1.8;
/** Half the black column, and the white pier of each side. */
const COLUMN = 3.73;
const PIER: Point = [5.96, 6.7];

/** Undersides of the rails below and above the storey of the machines. */
const F = 3.44;
const LOW = count(0, 18).map((k) => 7.52 + F * k);
const HIGH = count(0, 9).map((k) => 77.75 + 3.385 * k);
const RAIL = 1.37;
const ROOF = 111.5;

const WHITE = paint("#cfd0cd", 0.13);
const UNDER = paint("#8b8a83", 0.08);
const SEAM = paint("#8f908d", 0.05);
const BLACK = paint("#35373b", 0.06);
const COAL = paint("#2e3033", 0.04);
const CLEAR = { hex: "#a9b8bd", body: 0.26 };
const STEEL = metal("#4d565c", 0.05);
const SKY = { frame: "#1d1f22", glass: "#5d86b8", bar: 0.06, depth: 0.04 };
const ROOM = { frame: "#4a4d50", glass: "#1d2327", bar: 0.05, depth: 0.05 };

/** How far the column stands out at x from its middle. */
const bow = (x: number) => 0.25 + 1.35 * (1 - (x / 3.2) ** 2);

/** Line of the balconies: along the left side, round the corner to the column. */
const RUN: Point[] = [
  [-HALF - 0.45, -33.2],
  [-HALF - 0.45, -9.8],
  [-HALF, -9.2],
  [-HALF, 0],
  [-COLUMN, 0],
];
const flip = (path: Point[]) => path.map(([x, z]): Point => [-x, z]).reverse();

/** Rails of one storey: white panels, dark underside, clear glass above. */
function storey(
  [white, under, floor, seams]: Faces[],
  m: Street,
  y: number,
  low: boolean,
) {
  for (const path of [RUN, flip(RUN)]) {
    white.band(path, y, y + RAIL);
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]];
      const inner = ([x, z]: Point): Point =>
        z === 0 ? [x, -BACK] : [Math.sign(x) * WALL, Math.min(z, -BACK)];
      const [c, d] = [inner(b), inner(a)];
      under.quad(
        [d[0], y, d[1]],
        [c[0], y, c[1]],
        [b[0], y, b[1]],
        [a[0], y, a[1]],
      );
      if (y < 40)
        floor.quad(
          [a[0], y + 0.3, a[1]],
          [b[0], y + 0.3, b[1]],
          [c[0], y + 0.3, c[1]],
          [d[0], y + 0.3, d[1]],
        );
      if (y > 60 && Math.abs(a[0]) > HALF) continue;
      pane(
        m,
        [
          [a[0] * 0.995, y + RAIL + 0.02, a[1] - 0.05],
          [b[0] * 0.995, y + RAIL + 0.02, b[1] - 0.05],
          [b[0] * 0.995, y + RAIL + 0.78, b[1] - 0.05],
          [a[0] * 0.995, y + RAIL + 0.78, a[1] - 0.05],
        ],
        CLEAR,
      );
    }
  }
  if (!low) return;
  // Joints of the panels, and the dark rail on the glass.
  for (const s of [-1, 1])
    for (const x of [4.6, 5.5, 6.95, 7.85, 8.75, 9.65])
      seams.quad(
        [s * x - 0.012, y, 0.006],
        [s * x + 0.012, y, 0.006],
        [s * x + 0.012, y + RAIL, 0.006],
        [s * x - 0.012, y + RAIL, 0.006],
      );
}

/** Walls behind the balconies, with their doors and windows. */
function rooms(m: Street) {
  chest(m, [-WALL, WALL], [5, ROOF - 0.1], [-DEEP, -BACK - 0.05], COAL);
  for (const y of [...LOW.map((v) => v + 0.3), ...HIGH.map((v) => v + 0.3)]) {
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-5.7, -3.9] : [3.9, 5.7];
      glazed(m, [a, b, y, y + 2.6], -BACK + 0.02, [2, 2], ROOM);
      const [c, d] = s < 0 ? [-8.6, -7.3] : [7.3, 8.6];
      glazed(m, [c, d, y, y + 2.3], -BACK + 0.02, [2, 1], ROOM);
    }
  }
  // Sides: one long row of dark windows to a storey.
  for (const s of [-1, 1])
    m.at(
      s * (WALL + 0.02),
      0,
      s < 0 ? -DEEP : 0,
      s < 0 ? -Math.PI / 2 : Math.PI / 2,
      () => {
        for (const [from, high, n] of [
          [LOW[0] + 0.3, F, LOW.length],
          [HIGH[0] + 0.3, 3.385, HIGH.length],
        ])
          glazed(m, [1.5, DEEP - 2.4, from, from + high * n], 0, [22, n], {
            frame: "#3a3d40",
            glass: "#20272b",
            bar: 0.75,
            depth: 0.06,
          });
      },
    );
  m.at(WALL, 0, -DEEP - 0.02, Math.PI, () => {
    for (const [from, high, n] of [
      [LOW[0] + 0.3, F, LOW.length],
      [HIGH[0] + 0.3, 3.385, HIGH.length],
    ])
      glazed(m, [0, WALL * 2, from, from + high * n], 0, [9, n], {
        frame: "#cfd0cd",
        glass: "#33404a",
        bar: 1.3,
        depth: 0.06,
      });
  });
}

/** Bowed column: black cladding, two broad blue windows to a storey. */
function column(m: Street) {
  const black = new Faces();
  const line = count(0, 10).map((i): Point => {
    const x = -3.2 + i * 0.64;
    return [x, bow(x)];
  });
  const ring: Point[] = [
    [-COLUMN, 0.12],
    [-3.2, 0.12],
    ...line,
    [3.2, 0.12],
    [COLUMN, 0.12],
  ];
  black.band(ring, 5.2, 116.2);
  // Above the roof the column goes on as a frame round an open terrace.
  black.band(ring, 118.5, 119.9);
  for (const [a, b] of [
    [-COLUMN, -3.2],
    [3.2, COLUMN],
  ])
    black.slab(
      [
        [a, 0.12],
        [b, 0.12],
        [b, -0.6],
        [a, -0.6],
        [a, 0.12],
      ],
      116.2,
      118.5,
    );
  black.into(m, BLACK, COAL);
  chest(m, [-COLUMN, COLUMN], [ROOF, 116.2], [-6, 0], BLACK);
  for (const y of [116.5, 117, 117.5])
    rod(
      m,
      line.flatMap(([x, z]) => [x, y, z - 0.35]),
      0.03,
      metal("#d6dadc", 0.1),
      3,
    );
  // Windows: three panes to a window, each on its own facet of the bow.
  const floors = [
    ...LOW.map((v) => v + RAIL),
    LOW[18] + F + RAIL - 0.2,
    LOW[18] + F * 2 + 0.9,
    ...HIGH.map((v) => v + RAIL),
    HIGH[9] + 3.385 + RAIL,
  ];
  for (const y of floors)
    for (const s of [-1, 1])
      for (const i of [0, 1, 2]) {
        const [p, q] = [0.56 + i * 0.82, 0.56 + (i + 1) * 0.82];
        const [a, b]: Point[] =
          s > 0
            ? [
                [p, bow(p) + 0.03],
                [q, bow(q) + 0.03],
              ]
            : [
                [-q, bow(q) + 0.03],
                [-p, bow(p) + 0.03],
              ];
        on(m, a, b, y, (w) => glazed(m, [0, w, 0, 1.98], 0, [1, 2], SKY));
      }
}

/** Recess of the machines, the roof with its hoops of steel. */
function top(m: Street) {
  const slats = louvres("#26282b", 1.1, 0.35, 0.5);
  const f = new Faces();
  const [y0, y1] = [LOW[18] + RAIL, HIGH[0]];
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-8.2, -5.9] : [5.9, 8.2];
    f.quad(
      [a, y0 + 1.6, -BACK + 0.04],
      [b, y0 + 1.6, -BACK + 0.04],
      [b, y1 - 0.8, -BACK + 0.04],
      [a, y1 - 0.8, -BACK + 0.04],
    );
    // Solid panels fill the inner bays here.
    const [c, d] = s < 0 ? [-PIER[0], -COLUMN] : [COLUMN, PIER[0]];
    chest(m, [c, d], [LOW[18] + F, LOW[18] + F + 2.2], [-0.2, 0], WHITE);
    chest(m, [c, d], [ROOF, ROOF + 2.7], [-0.3, 0], WHITE);
    // Hoop: from the pier out over the corner and back along the side.
    const bend = count(0, 8).map((i): Point => {
      const t = (i / 8) * (Math.PI / 2);
      return [s * (8.6 + 2.5 * Math.sin(t)), -2.6 + 2.5 * Math.cos(t) + 0.2];
    });
    const hoop: Point[] = [[s * PIER[0], 0.1], ...bend, [s * 11.1, -9]];
    for (const [y, r] of [
      [ROOF + 2.6, 0.09],
      [ROOF + 0.4, 0.06],
    ])
      rod(
        m,
        hoop.flatMap(([x, z]) => [x, y, z]),
        r,
        STEEL,
        4,
      );
    for (const [x, z] of hoop.slice(1))
      rod(m, [x, ROOF + 0.4, z, x, ROOF + 2.6, z], 0.045, STEEL, 3);
    for (const [x, z] of hoop.filter((_, i) => i % 2))
      rod(m, [s * WALL, ROOF + 0.6, -BACK, x, ROOF + 2.6, z], 0.05, STEEL, 3);
  }
  f.into(m, slats);
  chest(m, [-WALL, WALL], [ROOF - 0.1, ROOF + 1.1], [-DEEP, -BACK], WHITE);
  chest(m, [-6, 6], [ROOF, ROOF + 4.2], [-30, -9], WHITE);
}

/** Red board of the supermarket, the letters, dark glass below. */
function shop(m: Street) {
  const red = paint("#b3141f", 0.5);
  const [y0, y1] = [3.92, 5.36];
  const ring: Point[] = [
    [-HALF, -7],
    [-HALF, 0.15],
    [HALF, 0.15],
    [HALF, -7],
  ];
  const f = new Faces();
  f.slab(ring, y0, y1, true);
  f.into(m, red, paint("#6d1a1d", 0.2));
  // Sheet with four squares over the middle of the board, a little nearer.
  chest(
    m,
    [-4.45, 2.95],
    [y0 + 0.02, y1 - 0.02],
    [0.15, 0.2],
    paint("#c02a30", 0.5),
  );
  const say = { font: "round", light: "front", strong: 0.7 } as const;
  letters(m, "almay", [-9.45, 4.78, 0.17], 0, {
    ...say,
    high: 0.72,
    wide: 1.75,
    color: "#ffffff",
  });
  letters(m, "a", [-8.33, 4.72, 0.17], 0, {
    ...say,
    high: 0.5,
    wide: 0.4,
    color: "#7cb83a",
  });
  letters(m, "supermarket", [-6.3, 4.64, 0.17], 0, {
    high: 0.5,
    wide: 3.3,
    font: "light",
    color: "#e0a070",
    light: "front",
    strong: 0.5,
  });
  letters(m, "المايا", [8.7, 4.72, 0.17], 0, {
    font: "bold",
    light: "front",
    strong: 0.7,
    high: 0.95,
    wide: 2.9,
    color: "#ffffff",
  });
  letters(m, "سوبرماركت", [5.4, 4.6, 0.17], 0, {
    high: 0.62,
    wide: 3.4,
    color: "#e0a070",
    light: "front",
    strong: 0.5,
  });
  for (const [x, a, b] of [
    [-3.55, "open", "24"],
    [-1.75, "free", "delivery"],
    [0, "مفتوح", "24"],
    [1.95, "توصيل", "مجاني"],
  ] as [number, string, string][]) {
    chest(
      m,
      [x - 0.62, x + 0.62],
      [4.03, 5.27],
      [0.2, 0.22],
      paint("#d99a2b", 0.6),
    );
    const disc = new Faces();
    const round = count(0, 16).map((i): Point => {
      const t = (i / 16) * Math.PI * 2;
      return [x + Math.cos(t) * 0.52, 4.65 + Math.sin(t) * 0.52];
    });
    for (const i of count(1, 16))
      disc.quad(
        [x, 4.65, 0.225],
        [round[i - 1][0], round[i - 1][1], 0.225],
        [round[i][0], round[i][1], 0.225],
        [x, 4.65, 0.225],
      );
    disc.into(m, paint("#7c1418", 0.4));
    letters(m, a, [x, 4.88, 0.23], 0, {
      high: 0.2,
      color: "#ffffff",
      light: "front",
    });
    letters(m, b, [x, 4.55, 0.23], 0, {
      high: b === "24" ? 0.42 : 0.2,
      font: "bold",
      color: "#ffffff",
      light: "front",
    });
  }
  letters(m, "ESCAN TOWER", [0.1, 8.2, bow(1.4) + 0.14], 0, {
    high: 0.62,
    wide: 4.3,
    color: "#d9d9d6",
    side: "#8d8f90",
    deep: 0.12,
    light: "back",
  });
  // Shop front under the board.
  chest(m, [-WALL, WALL], [-0.4, 5], [-DEEP, -0.9], COAL);
  glazed(m, [-9.4, 9.4, 0.15, 3.7], -0.86, [14, 1], {
    frame: "#3a1b1c",
    glass: "#5a4a40",
    bar: 0.06,
    depth: 0.06,
  });
  chest(m, [-4, 3], [3.1, 3.75], [-0.86, -0.75], paint("#8c1a20", 0.3));
  for (const s of [-1, 1])
    m.at(
      s * (WALL + 0.02),
      0,
      s < 0 ? -DEEP : 0,
      s < 0 ? -Math.PI / 2 : Math.PI / 2,
      () => glazed(m, [1, DEEP - 1, 0.3, 4.4], 0, [16, 1], ROOM),
    );
  shade(m, [0, 0, -2], HALF * 2, 4, 0, { dark: 0.4, rim: 0.5 });
}

/** Black troughs with a dense row of small trees along the pavement. */
export function troughs(m: Street, [a, b]: Point, z: number) {
  const n = Math.max(Math.round((b - a) / 2.1), 1);
  chest(m, [a, b], [-0.2, 0.98], [z - 0.35, z + 0.35], paint("#1f2122", 0.06));
  near(m, () => {
    const f = new Faces();
    for (const i of count(1, n - 1)) {
      const x = a + (i * (b - a)) / n;
      f.quad(
        [x - 0.02, 0, z + 0.36],
        [x + 0.02, 0, z + 0.36],
        [x + 0.02, 0.96, z + 0.36],
        [x - 0.02, 0.96, z + 0.36],
      );
    }
    f.into(m, fabric("#000000"));
  });
  // Their crowns grow into one hedge that hides the bays behind it.
  chest(
    m,
    [a + 0.1, b - 0.1],
    [0.98, 1.75],
    [z - 0.4, z + 0.4],
    leaf("#2c3d1c"),
  );
  for (const i of count(0, Math.round((b - a) / 1.25) - 1))
    plant(m, [a + 0.6 + i * 1.25, 1.25, z], "bush", {
      wide: 1.9,
      high: 1 + ((i * 5) % 4) * 0.14,
      green: i % 3 ? "ficus" : "box",
      seed: i + a,
    });
}

/** The tower from the middle of its front: x along it, z out to the street. */
export function escanTower(m: Street) {
  const all = [new Faces(), new Faces(), new Faces(), new Faces()];
  for (const y of LOW) storey(all, m, y, y < 45);
  for (const y of HIGH) storey(all, m, y, false);
  all[0].into(m, WHITE);
  all[1].into(m, UNDER);
  all[2].into(m, UNDER);
  all[3].into(m, SEAM);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-PIER[1], -PIER[0]] : PIER;
    chest(m, [a, b], [5.3, ROOF + 2.7], [-0.5, 0.05], WHITE);
  }
  rooms(m);
  column(m);
  top(m);
  shop(m);
}
