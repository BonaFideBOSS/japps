// Signature Hotel Apartments: the lilac wall with its blue name on the street, above it
// a wall of blue glass beside a leaning slab of dark granite, and round it balconies of
// brushed metal on thick columns. After photographs from the street, December 2026; the
// side away from the street repeats the seen ones.
import { facade, lamp, metal, paint, tile, type Vec } from "./coat";
import type { Point } from "./kit";
import { arc, type DeckLook, deck } from "./seba-balcony";
import { LILAC } from "./seba-lounge";
import { paving } from "./seba-plan";
import { louvreDoors } from "./seba-things";
import { type Front, hung, onWall } from "./seba-walls";
import type { Street } from "./street-kit";
import { block, faces, lathe, near, rod } from "./street-shapes";
import { letters, notice, rows, shape } from "./street-signs";

type To = (p: Point) => Point;

const PANEL = hung("#a9a7a3", 1.9, 1.7, 0.04);
const SHEET = metal("#a6a6a5", 0.05);
const COLUMN = metal("#bdbab5", 0.06);
const BOARDS = paint("#4a4037", 0.02);
const DARK = "#3a3a3c";
const RING: DeckLook = {
  front: SHEET,
  under: BOARDS,
  floor: paint("#8d8a86"),
  high: 0.95,
  glass: 0.5,
  hex: "#9fb8bc",
  tube: COLUMN,
};
const F = 3.4;
/** Foot of the lowest parapet, floors above it, top of the house. */
const [LOW, FLOORS, TOP] = [4.5, 7, 30.6];

/** The lilac wall, x from the western end of the house. */
function base(f: Front) {
  const { m } = f;
  const w = 20.4;
  f.wall([6.75, -0.4, w, 4.85], LILAC);
  f.box([6.75, -0.1, w, 0.28], [0, 0.05], paint("#1d1d20", 0.02));
  // Glass between dark bars to its left.
  f.wall(
    [4.7, -0.4, 6.75, 4.6],
    facade("#26282b", "#4f6a6e", {
      pane: 1.6,
      storey: 1.15,
      band: 0.05,
      pier: 0.05,
      depth: 0.05,
    }),
    [],
    -0.5,
  );
  // White band with the names.
  f.box([7.6, 4.8, w + 0.1, 6.65], [0, 0.28], paint("#dcd9d6", 0.12));
  const blue = {
    color: "#2f4f97",
    side: "#9fb0d0",
    light: "back",
    glow: "#dfe8ff",
  } as const;
  letters(m, "سيجنتشر للشقق الفندقية والسبا", [15.1, 6.14, 0.3], 0, {
    ...blue,
    high: 0.42,
    deep: 0.06,
    wide: 10,
  });
  letters(m, "Signature", [11.8, 5.48, 0.3], 0, {
    ...blue,
    high: 0.62,
    font: "serif",
    deep: 0.08,
    wide: 3.6,
  });
  letters(m, "HOTEL APARTMENTS & SPA", [16.95, 5.42, 0.3], 0, {
    ...blue,
    high: 0.36,
    font: "bold",
    deep: 0.06,
    wide: 6.4,
  });
  // The sign: two strokes like an S, blue over gold.
  near(m, () => {
    const s = (list: number[], hex: string) =>
      rod(
        m,
        Array.from(
          { length: list.length / 2 },
          (_, i): Vec => [list[i * 2], list[i * 2 + 1], 0.34],
        ),
        0.07,
        metal(hex, 0.12),
        5,
      );
    s([8.55, 5.6, 8.5, 5.95, 8.72, 6.25, 9.02, 6.15, 9.3, 5.8], "#2f4f97");
    s([8.3, 5.5, 8.55, 5.15, 8.86, 5.1, 9.02, 5.35, 8.95, 5.7], "#a98a45");
    s([8.72, 6.15, 8.86, 5.7, 8.9, 5.35], "#2f4f97");
  });
  louvreDoors(m, [16.9, 0.3, 0.02], 0, [3.1, 2.8], 4);
  louvreDoors(m, [10.6, 0.3, 0.02], 0, [1.7, 2.75], 2);
  near(m, () => {
    notice(m, "assembly", [7.5, 1.95, 0.03], 0);
    rod(m, [13.6, 2.95, 0.1, 15, 2.95, 0.1], 0.03, lamp("#eef0e8", 0.7));
    block(m, [13.4, 3.1, 0.03], [0.16, 0.2, 0.12], paint("#c9b23a"));
    block(m, [8, 2.55, 0.05], [0.3, 0.14, 0.14], paint("#d9d6d3", 0.08));
  });
  // Camera on its box beside the doors, cables down the wall.
  near(m, () => {
    const pale = paint("#d4d2cc", 0.06);
    m.box([13.1, 3.05, 0], [0.18, 0.24, 0.12], pale);
    m.box([12.75, 3.3, 0.14], [0.34, 0.12, 0.12], pale);
    m.box([12.5, 3.32, 0.14], [0.17, 0.17, 0.14], tile("#1d2022", 0));
    const cable = paint("#3a383a", 0.02);
    rod(
      m,
      [13.1, 3.05, 0.04, 13.12, 2.4, 0.03, 13.5, 2.2, 0.03, 13.52, 2.9, 0.04],
      0.012,
      cable,
      3,
    );
    rod(m, [12.62, 3.28, 0.05, 12.6, 1.4, 0.03], 0.012, cable, 3);
  });
  parkingBoard(m, 11.7, 2.85);
}

/** Board of the paid car park on two trestles behind the fence; no number on it. */
function parkingBoard(m: Street, x0: number, z0: number) {
  m.at(x0, 1.12, z0, 0.85, () => {
    for (const x of [-0.4, 0.4])
      m.box([x, 0, 0], [0.06, 0.34, 0.55], paint("#b9b7b0"));
    block(m, [0, 0.3, 0], [1.24, 1.86, 0.28], paint("#dad9d4", 0.06));
    for (const s of [0, Math.PI])
      m.at(0, 0, 0, s, () => {
        block(m, [0, 0.34, 0.14], [1.14, 1.78, 0.012], paint("#26243a", 0.2));
        shape(m, "tile", [0, 1.8, 0.156], 0, { size: 0.44, color: "#ece9f0" });
        letters(m, "P", [0, 1.8, 0.16], 0, {
          high: 0.3,
          font: "bold",
          color: "#26243a",
          layer: 1,
        });
        rows(
          m,
          [0, 0.95, 0.154],
          0,
          [1.1, 1.12],
          [
            { words: "تأجير مواقف السيارات", high: 0.12 },
            { words: "PAID PARKING", high: 0.15, font: "bold" },
            { words: "ONE HOUR 10 dhs", high: 0.09, color: "#e6cf3c" },
            {
              words: "MONTHLY PARKING AVAILABLE",
              high: 0.08,
              color: "#e6cf3c",
            },
            { shapes: ["arrow"], high: 0.18 },
          ],
        );
      });
  });
}

/** What stands on the wall: glass, granite, columns; x and z as for the wall. */
function front(f: Front) {
  const { m } = f;
  const [y0, y1] = [6.6, 28.3];
  // Blue glass, two pale bars to a floor, its right edge follows the granite.
  const glass = facade("#6f8494", "#3d83b8", {
    pane: 1.05,
    storey: F / 2,
    band: 0.05,
    pier: 0.03,
    depth: 0.04,
  });
  f.wall([7.95, y0, 13.4, y1], glass, [], -0.15);
  const bar = metal("#c2c8cc", 0.06);
  near(m, () => {
    for (let k = 0; k < 6; k++)
      for (const d of [0, 0.62])
        m.box([10.6, 7.9 + F * k + d, -0.12], [5.4, 0.06, 0.06], bar);
  });
  f.wall([7.7, y1, 15.2, TOP], PANEL, [], -0.1);
  // Leaning slab: its front, its deep right side and its end.
  const granite = hung("#6f675f", 1.6, 1.1, 0.02);
  const slab = (list: Vec[]) => faces(m, list, granite);
  slab([
    [13.15, 8.7, 0.35],
    [15.2, 8.2, 0.05],
    [15, TOP + 0.6, 0.05],
    [11.7, TOP + 0.6, 0.35],
  ]);
  slab([
    [15.2, 8.2, 0.05],
    [16.4, 7.6, -5.4],
    [16, TOP + 0.2, -5.4],
    [15, TOP + 0.6, 0.05],
  ]);
  slab([
    [13.15, 8.7, -0.2],
    [13.15, 8.7, 0.35],
    [11.7, TOP + 0.6, 0.35],
    [11.7, TOP + 0.6, -0.2],
  ]);
  slab([
    [11.7, TOP + 0.6, 0.35],
    [15, TOP + 0.6, 0.05],
    [16, TOP + 0.2, -5.4],
    [11.7, TOP + 0.2, -5.4],
  ]);
  // Its foot is a crystal of dark glass in thin bars.
  const crystal = (list: Vec[]) => {
    faces(m, list, paint("#2b353b", 0.02));
    near(m, () => {
      for (const [p, q] of [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
        [0, 2],
      ])
        rod(m, [list[p], list[q]], 0.035, paint("#1f2225"), 4);
    });
  };
  crystal([
    [12.9, 6.6, 0.1],
    [14.3, 6.6, 0.9],
    [14.3, 9.4, 0.5],
    [12.9, 8.6, 0.3],
  ]);
  crystal([
    [14.3, 6.6, 0.9],
    [16.2, 6.6, -1.4],
    [16.2, 8.2, -1.4],
    [14.3, 9.4, 0.5],
  ]);
  // Column between the balconies and the glass, with a collar on every floor.
  lathe(m, [7.6, 4.8, 0.15], [0.42, 0, 0.42, 23.6], COLUMN, 12);
  for (let k = 1; k < FLOORS; k++)
    lathe(
      m,
      [7.6, LOW + F * k, 0.15],
      [0.56, 0, 0.56, 1, 0.42, 1.02],
      SHEET,
      12,
    );
}

export function signature(m: Street, to: To) {
  const y = paving(-871, 1046) - 0.1;
  const a: Point = [-872.4, 1038.9];
  const b: Point = [-850.9, 1043.5];
  onWall(
    m,
    to(a),
    to(b),
    (f) => {
      base(f);
      front(f);
    },
    y,
  );
  // Body of the lilac wing and the house behind.
  const lilac: Point[] = [
    [-865.8, 1040.3],
    [-852.45, 1043.15],
    [-850.4, 1033.5],
    [-863.7, 1030.7],
  ];
  m.plate({ y: y + 4.85, p: lilac.map(to) }, paint("#8d8a88"));
  onWall(
    m,
    to([-852.45, 1043.15]),
    to([-850.4, 1033.5]),
    (f) => {
      f.wall([0, -0.4, f.wide, 4.85], LILAC);
      f.box([0, 4.85, 1.2, 6.65], [-0.3, 0], paint("#dcd9d6", 0.1));
    },
    y,
  );
  const body: Point[] = [
    [-870.03, 1040.67],
    [-865.11, 1041.25],
    [-863.35, 1039.68],
    [-856, 1038.6],
    [-850.8, 1034.6],
    [-847.6, 1027.6],
    [-846.4, 1017.6],
    [-848.9, 1007.1],
    [-855.5, 1004.4],
    [-862.07, 1004.1],
    [-865.78, 1005.4],
    [-869.69, 1008.6],
    [-874.1, 1013.6],
    [-876.9, 1019.4],
    [-878.5, 1024.1],
    [-878.4, 1029.3],
    [-876.5, 1034.7],
    [-874.7, 1038.5],
    [-872.5, 1039.3],
  ];
  m.solid(
    body.map(to),
    y - 0.4,
    y + TOP,
    facade("#a19e99", "#39434a", {
      pane: 3.1,
      storey: F,
      band: 0.3,
      pier: 0.42,
      depth: 0.3,
    }),
    paint("#8b8782"),
  );
  // Narrow wall of metal panels between both stacks of balconies.
  onWall(
    m,
    to([-875.3, 1038.3]),
    to([-873.4, 1040.3]),
    (f) => f.wall([0, 4.5, f.wide, TOP + 0.6], PANEL, [], 0.25),
    y,
  );
  const stacks: [Point[], Point[]][] = [
    [
      arc([-873.8, 1040.7], [-872.1, 1041.4], [-870.2, 1041.4], 6),
      arc([-873.4, 1039.3], [-871.8, 1039.7], [-870.03, 1040.12], 6),
    ],
    [
      arc([-881.8, 1029.5], [-879.7, 1034.2], [-875.1, 1038.8], 8),
      arc([-878.7, 1028.9], [-877.5, 1033], [-874.5, 1037.3], 8),
    ],
    [
      arc([-876.5, 1015], [-880.3, 1019.6], [-881.5, 1026.7], 8),
      arc([-874.5, 1015.4], [-877.5, 1019.9], [-878.5, 1026.3], 8),
    ],
    [
      arc([-858.6, 1041.4], [-852, 1038.4], [-848, 1032], 8),
      arc([-859.2, 1039], [-853.6, 1036.4], [-850, 1031.2], 8),
    ],
    [
      arc([-846.2, 1028], [-844.2, 1020.4], [-845.2, 1012.4], 8),
      arc([-848, 1027.2], [-846.6, 1019.8], [-847.4, 1012.8], 8),
    ],
  ];
  const near2 = (p: Point[]) => p.map(to);
  for (const [edge, wall] of stacks)
    for (let k = 0; k < FLOORS; k++)
      deck(m, near2(edge), near2(wall), y + LOW + F * k, RING);
  // Short thick drums where the balconies end, with a flat plate below.
  for (const p of [
    [-881.6, 1029.1],
    [-881.4, 1027.3],
    [-858.4, 1040.6],
  ] as Point[]) {
    const [x, z] = to(p);
    for (let k = 0; k < FLOORS; k++) {
      const h = y + LOW + F * k;
      lathe(m, [x, h - 0.25, z], [0, 0, 0.66, 0, 0.62, 1.55], COLUMN, 12);
      lathe(m, [x, h + 1.3, z], [0.36, 0, 0.36, F - 1.55], COLUMN, 10);
    }
  }
  // Pointed end of the western balconies.
  for (let k = 0; k < FLOORS; k++) {
    const [p, q, r] = (
      [
        [-876.3, 1037.9],
        [-874.7, 1039.8],
        [-874.7, 1038.3],
      ] as Point[]
    ).map(to);
    m.solid(
      [p, q, r],
      y + LOW + F * k - 0.1,
      y + LOW + F * k + 1.2,
      SHEET,
      SHEET,
    );
  }
  m.plate({ y: y + TOP + 0.2, p: body.map(to) }, paint(DARK));
}
