// The long house at the foot of the DEC Towers on Al Seba Street: three storeys of
// loggias and windows in cream plaster over a row of shops on a plinth of black
// granite. Bays measured on a photograph from across the street, December 2026.
import { facade, lamp, paint } from "./coat";
import type { Point } from "./kit";
import { evenly } from "./marina-east-kit";
import {
  blades,
  choithrams,
  FOILS,
  HEAD,
  pharmacy,
  window as shopWindow,
  smallShops,
} from "./seba-dec-shops";
import { at, level, SOUTH_BACK } from "./seba-lines";
import { paving } from "./seba-plan";
import { type Front, onWall, type Rect } from "./seba-walls";
import { palm } from "./street-green";
import type { Street } from "./street-kit";
import { near, rod } from "./street-shapes";
import { letters } from "./street-signs";

type To = (p: Point) => Point;

/** The street side, `back` metres behind the plinth's edge, from east to west. */
const side = (s0: number, s1: number, parts: number, back = 1) =>
  evenly(
    Array.from({ length: 24 }, (_, i): Point => {
      const s = s0 + ((s1 - s0) * i) / 23;
      return at(s, level(SOUTH_BACK, s) - back);
    }),
    parts,
  );
const [EAST, CORNER, SHOPS] = [142.7, 231.9, 226.2];
const LINE = side(EAST, CORNER, 7);
/** Floor of the shops above the pavement, storeys and roof edge above that. */
const FLOOR = 1.17;
const [LOW, STOREY, TOP] = [HEAD + 0.72, 3.35, 14.45];
const CREAM = paint("#cbc5b6", 0.05);
const JOINT = paint("#a59f91", 0.02);

/** What a stretch holds upstairs, by its length: windows and loggias. */
const BAYS: ["w" | "b", number, number][] = [
  ["w", 1, 2],
  ["w", 3.5, 4.5],
  ["b", 5.7, 8.9],
  ["b", 9.7, 12.7],
];

function rows(f: Front, bays: ["w" | "b", number, number][], foot: number) {
  const { m } = f;
  const list = [0, 1, 2].flatMap((e) =>
    bays.map(([kind, a, b]) => {
      const y = LOW + 0.35 + e * STOREY;
      const r: Rect =
        kind === "w" ? [a, y + 0.8, b, y + 2.5] : [a, y, b, y + 2.72];
      return { kind, r };
    }),
  );
  f.wall(
    [0, foot, f.wide, TOP],
    CREAM,
    list.map(({ r }) => r),
  );
  list.forEach(({ kind, r }, n) => {
    if (kind === "w")
      f.window(r, CREAM, {
        deep: 0.24,
        glass: "#2f6f86",
        frame: "#8f9a9c",
        bars: r[2] - r[0] > 1.5 ? [0.33, 0.66] : [0.5],
        rows: [0.42],
      });
    else {
      f.loggia(r, CREAM, {
        deep: 1.55,
        glass: "#33525a",
        door: n % 2 ? [0.18, 1] : [0, 0.82],
        bars: [0.33, 0.66],
        rows: [0.74],
      });
      f.rail([r[0], r[2]], r[1], { high: 1.02, z: -0.05 });
    }
  });
  // Fine joints at every floor, a steel rail along the terrace on the roof.
  near(m, () => {
    const steel = paint("#8f9292");
    for (let e = 0; e < 4; e++) {
      const y = LOW + e * STOREY;
      f.box([0, y - 0.02, f.wide, y], [0, 0.012], JOINT);
    }
    rod(m, [0, TOP + 0.55, -0.3, f.wide, TOP + 0.55, -0.3], 0.03, steel, 4);
    for (let x = 0.5; x < f.wide; x += 2.4)
      rod(m, [x, TOP, -0.3, x, TOP + 0.55, -0.3], 0.02, steel, 4);
  });
}

/** What stands behind the two windows of each stretch of shops. */
function shops(f: Front, i: number) {
  const w = f.wide;
  const mid = w / 2;
  const left: Rect = [0.2, 0, mid - 0.2, HEAD];
  const right: Rect = [mid + 0.2, 0, w - 0.2, HEAD];
  f.wall([0, -FLOOR, w, LOW - 0.6], CREAM, [left, right]);
  const foil = (r: Rect, name: string) => {
    f.reveal(r, 0.06, CREAM);
    FOILS[name](f, shopWindow(f, r[0], r[2]));
  };
  const span = ([a, , b]: Rect): Point => [a, b];
  if (i === 0) smallShops(f, { cozzi: span(left), studio: span(right) });
  else if (i === 1) smallShops(f, { arabic: span(left), bank: span(right) });
  else if (i === 4) {
    foil(left, "meat");
    choithrams(f, right[0], right[2]);
  } else {
    const [a, b] = {
      2: ["always", "shop"],
      3: ["olives", "green"],
      5: ["delectable", "world"],
      6: ["bounz", "bread"],
    }[i] as [string, string];
    foil(left, a);
    foil(right, b);
  }
  if (i === 2) blades(f, 0, "open");
  if (i === 2) blades(f, mid + 1.6, "life");
  if (i === 3) blades(f, mid - 0.05, "bank");
  if (i === 6) blades(f, 0, "plain");
}

/** The house towards the street, its ends, and the plain body behind them. */
export function decHouse(m: Street, to: To) {
  const y = paving(-968, 1005) + FLOOR;
  for (let i = 0; i < 7; i++)
    onWall(
      m,
      to(LINE[i]),
      to(LINE[i + 1]),
      (f) => {
        const k = f.wide / 13.3;
        rows(
          f,
          BAYS.map(([kind, a, b]) => [kind, a * k, b * k]),
          LOW - 0.6,
        );
        if (i === 3 || i === 4)
          letters(
            m,
            i === 3 ? "D.E.C TOWERS" : "دي إي سي تاورز",
            [f.wide / 2, TOP - 0.85, 0],
            0,
            {
              high: 0.62,
              font: "narrow",
              color: "#b9b7b1",
              side: "#8d8b86",
              deep: 0.09,
            },
          );
        if (i % 2)
          palm(m, [f.wide * 0.8, TOP - 0.2, -1.6], "washingtonia", {
            high: 1.6,
          });
      },
      y,
    );
  const row = side(EAST, SHOPS, 7);
  for (let i = 0; i < 7; i++)
    onWall(m, to(row[i]), to(row[i + 1]), (f) => shops(f, i), y);
  // The pharmacy reaches past the corner as a single storey.
  const end: Point[] = [row[7], at(236.4, level(SOUTH_BACK, 236) - 1.3)];
  onWall(
    m,
    to(end[0]),
    to(end[1]),
    (f) => {
      const w = f.wide;
      f.wall([0, -FLOOR, w, LOW - 0.6], CREAM, [
        [0.25, 0, w - 0.45, HEAD - 0.62],
      ]);
      f.box([w * 0.62, LOW - 0.6, w, LOW + 0.3], [-9, 0], CREAM);
      f.box([w - 0.4, -FLOOR, w, LOW - 0.6], [-9, -0.01], CREAM);
      pharmacy(f, 0.25, w - 0.45);
    },
    y,
  );
  // Eastern end towards the garden of The Belvedere.
  const [a, b] = [LINE[0], LINE[7]];
  onWall(
    m,
    to([a[0] - 12.6, a[1] + 33.4]),
    to(a),
    (f) => {
      const w = f.wide;
      rows(
        f,
        [
          ["w", w - 28, w - 26.9],
          ["w", w - 24, w - 22.9],
          ["w", w - 17.6, w - 16.5],
          ["w", w - 14.2, w - 13.1],
          ["w", w - 9.4, w - 6.9],
        ],
        -FLOOR,
      );
      upright(f, w - 2, "Choithrams", "#23533a");
      m.box([w - 2, 5.15, 0.05], [1.05, 1.5, 0.1], lamp("#2f8a4a", 0.35));
      letters(m, "OPEN", [w - 2, 6.2, 0.105], 0, { high: 0.24, font: "bold" });
      letters(m, "24/7", [w - 2, 5.75, 0.105], 0, { high: 0.26, font: "bold" });
    },
    y,
  );
  onWall(
    m,
    to(b),
    to([b[0] - 7.4, b[1] + 17.6]),
    (f) => {
      rows(
        f,
        [
          ["w", 6, 7],
          ["b", 9, 12],
          ["w", 14.5, 15.6],
        ],
        -FLOOR,
      );
      upright(f, 2.4, "شويترامس", "#2b2c2b");
    },
    y,
  );
  const inner = side(EAST + 1.6, CORNER - 1.6, 7, 2.8);
  const ring: Point[] = [
    ...inner,
    [b[0] - 7.2, b[1] + 17.4],
    [-1024, 1047.6],
    [-999.5, 1054.4],
    [-996.4, 1045.3],
    [-1003.8, 1041.6],
    [-993.5, 1002.4],
    [-979.4, 1018.4],
    [-952.4, 1041.4],
    [-957.4, 1062],
    [-969.9, 1060],
    [-973.1, 1070.2],
    [a[0] - 12.4, a[1] + 33.2],
  ];
  m.solid(
    ring.map(to),
    y - FLOOR - 0.5,
    y + TOP - 0.15,
    facade("#cbc5b6", "#2f5a70", {
      pane: 4.2,
      storey: STOREY,
      band: 0.42,
      pier: 0.55,
      depth: 0.25,
    }),
    paint("#a49f94", 0.03),
  );
}

/** A name that runs up the wall beside an orange line. */
function upright(f: Front, x: number, words: string, color: string) {
  letters(f.m, words, [x, 10.4, 0], 0, {
    high: 0.82,
    font: "round",
    color,
    deep: 0.08,
    up: 1,
    light: "front",
    strong: 0.3,
  });
  f.m.box([x + 0.72, 7.4, 0.05], [0.09, 5.8, 0.06], lamp("#cf5226", 0.4));
}
