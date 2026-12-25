// The Walk at the foot of the Rimal towers from the roundabout to The Bridge: the
// turquoise Food Square with its corner tower, the ice cream shop, Detox Star,
// Discover Dubai and Allo Beirut; round the corner the stairs, Five Guys and the
// smoke house. Order and widths were measured on a walk along the street.
import { Site } from "./blue-kit";
import { shop } from "./blue-skin";
import { fabric, lamp, metal, paint, weave } from "./coat";
import {
  awning,
  body,
  cream,
  dark,
  eaves,
  grille,
  hipped,
  loggia,
  mould,
  neon,
  ochre,
  pale,
  pane,
  pierce,
  pierceWindow,
  rose,
  shapeOn,
  tiled,
} from "./jbr-front-kit";
import { DECK, PLAN } from "./jbr-kit";
import { BRIDGE_END } from "./jbr-rimal";
import { detox, discover, iceCream } from "./jbr-rimal-colours";
import { cornerTower, fiveGuys, smokeHouse, steps } from "./jbr-rimal-corner";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { mosaic, ribs } from "./marina-walk-skin";

export const CORNER: Point = [-574.2, 42];

export const EAST: Point = [-540.2, 42.8];

export const SOUTH: Point = [-478, 97];

const MIDDLE: Point = [-590, 66];

export const RIMAL_NORTH: Point = [MIDDLE[0] + PLAN[0], MIDDLE[1] + PLAN[1]];

export const turquoise = paint("#1f9dbb", 0.55);

export const white = paint("#efebe2", 0.5);

export const black = paint("#17181a", 0.2);

export const red = paint("#b3232c", 0.6);

export const circle = (x: number, y: number, r: number, n = 20): Point[] =>
  Array.from({ length: n }, (_, i): Point => {
    const a = (i / n) * Math.PI * 2;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });

/** Black board of the food hall with white stripes at its ends. */
export function foodBoard(
  s: Site,
  a: Point,
  b: Point,
  x: number,
  w: number,
  knot: boolean,
) {
  const { m } = s;
  const y = 2.55;
  s.on(a, b, () => {
    m.box([x, y, -0.06], [w, 0.95, 0.16], black);
    for (const e of [-1, 1])
      for (let i = 0; i < 4; i++)
        m.box(
          [x + e * (w / 2 - 0.09 - i * 0.13), y + 0.06, 0.03],
          [0.035, 0.83, 0.02],
          lamp("#f1efe8", 0.7),
        );
    m.box([x, y - 0.05, -0.02], [w, 0.05, 0.1], lamp("#ffd98a", 1));
    if (knot)
      for (const [u, v] of [
        [0, 0.17],
        [0.17, 0],
        [0, -0.17],
        [-0.17, 0],
        [0, 0],
      ])
        m.at(x + u, y + 0.47 + v, 0.035, 0, () =>
          shapeOn(
            m,
            [
              [0, -0.11],
              [0.11, 0],
              [0, 0.11],
              [-0.11, 0],
            ],
            0,
            lamp("#e8c66a", 0.8),
          ),
        );
  });
  if (knot) return;
  s.sign(a, b, x, y + 0.75, "THE", { high: 0.13, color: "#ffffff", out: 0.05 });
  s.sign(a, b, x, y + 0.5, "FOOD", { high: 0.27, color: "#ffffff", out: 0.05 });
  s.sign(a, b, x, y + 0.2, "SQUARE", {
    high: 0.17,
    color: "#ffffff",
    out: 0.05,
  });
}

/** The food hall: a turquoise arcade under plain rooms and a tiled roof. */
function foodSquare(s: Site) {
  const { m } = s;
  const [a, b] = [CORNER, BRIDGE_END];
  const doors: Point[] = [
    [2.3, 2.9],
    [6.1, 2.9],
    [9.9, 2.9],
    [13.1, 2.4],
  ];
  s.on(a, b, () => {
    pierce(
      m,
      [0, 14.6],
      [-0.4, 5.8],
      doors.map(([x, w], i) => ({
        x,
        w,
        top: 4.95,
        back: shop("#2a2927", "#ffd58c", w / 2, 4.95, 11 + i, 1),
        deep: 0.85,
        reveal: white,
      })),
      turquoise,
    );
    m.box([7.3, 5.8, 0.03], [14.7, 0.1, 0.12], white);
    pierce(
      m,
      [0, 13.4],
      [5.9, 10.5],
      [pierceWindow(3.6, 1.5, 7, 9.1), pierceWindow(9.8, 1, 7.1, 9)],
      pale,
    );
    grille(m, 9.8, 1, 7.1, 9);
    tiled(m, [0, 13.4], 10.6, { deep: 3.4, rise: 1.35 });
    body(m, [0, 13.4], 11.9, 3.4, pale, -3.2);
    m.box([13.4, DECK, -3], [0.05, 3.4, 6], pale);
    // Pilaster at the end and the terrace of the plaza beside it.
    m.box([15.9, -0.4, 0.05], [2.6, 6.2, 0.9], turquoise);
    pierce(m, [13.4, 29.8], [5.8, DECK + 0.4], [], pale);
    pane(m, [13.5, 29.7], DECK + 0.4, -0.1);
    // Lamps up and down the piers.
    m.fine = true;
    for (const x of [0.4, 4.2, 8, 11.7, 15.9])
      m.box(
        [x, 2.7, x > 15 ? 0.56 : 0.08],
        [0.12, 0.3, 0.12],
        lamp("#fff2d0", 1),
      );
    m.fine = false;
  });
  doors.forEach(([x, w], i) => {
    foodBoard(s, a, b, x, w + 0.1, i % 2 === 0);
  });
}

/** Allo Beirut: white walls, red tubes of light, striped awnings, big bulbs. */
function beirut(s: Site) {
  const { m } = s;
  const [a, b] = [CORNER, BRIDGE_END];
  const wall = paint("#efece6", 0.5);
  const [cloth, stripe] = [fabric("#b4262f", 0.6), fabric("#f1ebe3", 0.6)];
  const doors = [46.7, 49.8, 52.9];
  s.on(a, b, () => {
    pierce(
      m,
      [44.4, 58.6],
      [-0.4, 3.4],
      doors.map((x, i) => ({
        x,
        w: 1.7,
        top: 2.6,
        flat: true,
        back: shop("#1b1b1c", "#ffc47e", 0.85, 2.6, 37 + i),
        deep: 0.5,
      })),
      wall,
      0.1,
    );
    pierce(
      m,
      [44.4, 58.6],
      [3.4, 6.4],
      doors.map((x) => ({
        x,
        w: 1.7,
        foot: 3.95,
        top: 5.5,
        back: dark,
        deep: 0.5,
      })),
      wall,
      0.1,
    );
    m.box([51.5, 6.4, 0.1], [14.3, 0.14, 0.3], wall);
    // Tiles in red and white along the foot.
    panel(
      m,
      44.45,
      58.55,
      0,
      1.15,
      0.13,
      mosaic("#f0ebe4", "#b03038", 0.16, 0.3),
    );
    for (const x of doors) {
      m.box([x, 0, 0.12], [1.72, 1.2, 0.06], dark);
      awning(
        m,
        x,
        2.1,
        3.75,
        { looks: [cloth, stripe], out: 1.1, drop: 0.8 },
        0.12,
      );
    }
    // Tubes of red light round the front, stepping down at the name.
    const z = 0.2;
    neon(
      m,
      [
        [44.6, 0.2, z],
        [44.6, 6.25, z],
        [52.6, 6.25, z],
        [52.6, 5.65, z],
        [58.4, 5.65, z],
        [58.4, 3.4, z],
      ],
      "#ff2a24",
      0.06,
    );
    // Seven bent rails like an old balcony.
    m.fine = true;
    for (let i = 0; i < 7; i++) {
      const y = 3.95 + i * 0.22;
      const out = 0.42 + 0.18 * Math.sin((i / 6) * Math.PI);
      m.bar(
        [
          [45.3, y, 0.12],
          [45.5, y, out],
          [57.6, y, out],
          [57.8, y, 0.12],
        ],
        0.028,
        black,
        4,
      );
    }
    for (const x of [45.5, 48.3, 51.3, 54.4, 57.6])
      m.box([x, 3.9, 0.5], [0.05, 1.45, 0.05], black);
    m.fine = false;
    m.box([55.5, 2.95, 0.62], [1.7, 0.42, 0.1], paint("#efe7cf", 0.8));
    // Round sign on an arm at the corner of The Bridge, red below a receiver.
    m.at(58.9, 4.3, 1.35, Math.PI / 2, () => {
      for (const t of [0, Math.PI])
        m.at(0, 0, 0, t, () => {
          shapeOn(m, circle(0, 0, 0.82), 0.06, lamp("#e8432e", 0.9), 0.05);
          shapeOn(m, circle(0, 0, 0.7), 0.12, lamp("#f6b06a", 0.8), 0.02);
        });
      m.bar(
        [
          [-0.85, 0.85, 0],
          [-0.6, 1.1, 0],
          [0.6, 1.1, 0],
          [0.85, 0.85, 0],
        ],
        0.1,
        black,
        6,
      );
      m.box([1, 0.3, 0], [0.7, 0.07, 0.07], black);
    });
    // Rooms upstairs: arched windows, an open loggia with pillars, a red hat.
    pierce(m, [44.4, 58.6], [6.5, 8.3], [], cream);
    loggia(m, [46, 55], [8.3, 10.8], {
      bays: 3,
      post: 0.4,
      deep: 3,
      look: pale,
    });
    panel(m, 44.4, 46, 8.3, 10.8, 0, pale);
    pierce(
      m,
      [55, 58.6],
      [8.3, 10.8],
      [pierceWindow(56.8, 0.8, 8.6, 10.3, 0)],
      pale,
    );
    eaves(m, [44.4, 58.6], 11.2, { back: 4 });
    panel(m, 44.4, 58.6, 10.8, 11.2, 0, pale);
    hipped(m, [50.5, 11.4, -3.2], [9.6, 6.6], { rise: 1.5, out: 0.4 });
    // Terrace wall between this house and the lift.
    panel(m, 29.8, 44.4, DECK + 0.4, DECK + 1.2, -0.05, pale);
    pane(m, [29.9, 44.3], DECK + 1.2, -0.1);
  });
  s.sign(a, b, 55.2, 5.05, "Allo", { high: 0.7, color: "#ff3a2c", out: 0.75 });
  s.sign(a, b, 55.4, 4, "BEIRUT", { high: 0.72, color: "#ffd98f", out: 0.72 });
  s.sign(a, b, 55.5, 3.16, "ألو بيروت", {
    high: 0.24,
    color: "#3a2a20",
    out: 0.7,
  });
  for (const e of [1, -1])
    s.names.push({
      text: "Allo BEIRUT",
      at: signAt(s, a, b, 58.9 + e * 0.15, 4.3, 1.35, e),
      high: 0.22,
      color: "#8d1f1a",
    });
}

/** Place of a name on a board that stands at right angles to its wall. */
function signAt(
  s: Site,
  a: Point,
  b: Point,
  x: number,
  y: number,
  z: number,
  face: number,
): [number, number, number, number] {
  const [p, q] = [s.p(a), s.p(b)];
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const [dx, dz] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  return [
    p[0] + dx * x - dz * z,
    y,
    p[1] + dz * x + dx * z,
    Math.atan2(-dz, dx) + (face * Math.PI) / 2,
  ];
}

/** What lies under The Bridge: the barber's arch and fluted green boards. */
function underBridge(s: Site) {
  const { m } = s;
  const [a, b] = [CORNER, BRIDGE_END];
  const green = ribs("#2f9f98", 0.17, "#1f7a76");
  const comb = weave("#d9a93c", "#6d4c1c", 0.16, 0.5);
  s.on(a, b, () => {
    pierce(
      m,
      [58.6, 67.8],
      [-0.4, 6.1],
      [
        {
          x: 60.6,
          w: 1.6,
          top: 3.5,
          back: shop("#1b1a19", "#ffd59a", 1.6, 3.5, 41),
          deep: 0.5,
          reveal: ochre,
        },
        {
          x: 64.8,
          w: 4.2,
          top: 5.5,
          point: 0.3,
          back: shop("#1b1a19", "#ffd59a", 1.4, 5.5, 42),
          deep: 1.1,
          reveal: ochre,
        },
      ],
      cream,
    );
    // Tall plain house whose wall rises beside The Bridge.
    pierce(
      m,
      [56.5, 71],
      [6.1, 14.4],
      [
        pierceWindow(58.4, 0.8, 11.9, 13.4),
        pierceWindow(60.6, 0.8, 11.9, 13.4),
      ],
      rose,
      -1.2,
    );
    body(m, [56.5, 71], 14.4, 7, rose, -1.2);
    m.box([63.75, 14.4, -4.4], [15.2, 0.26, 7.6], mould);
    pierce(
      m,
      [67.8, 76.4],
      [-0.4, 6.1],
      [70, 74].map((x) => ({
        x,
        w: 2.5,
        top: 4.5,
        back: comb,
        deep: 0.35,
      })),
      green,
      0.1,
    );
    m.box([67.8, -0.4, 0.05], [0.04, 6.5, 0.1], green);
    // Short golden bars at all heights between the boards.
    m.fine = true;
    const gold = metal("#d8a83a", 0.7);
    for (let i = 0; i < 30; i++) {
      const x = 68 + ((i * 1.37) % 8.3);
      const y = 4.75 + ((i * 0.61) % 1);
      const free = Math.abs(((x - 68) % 4) - 2) > 1.4;
      m.box(
        [x, free ? 1.2 + ((i * 1.9) % 3.6) : y, 0.13],
        [0.035, 0.5 + ((i * 7) % 5) * 0.12, 0.03],
        gold,
      );
    }
    m.fine = false;
    for (const x of [70, 74])
      m.at(x, 4.95, 0.2, 0, () =>
        shapeOn(m, circle(0, 0, 0.52, 16), 0, lamp("#c63a22", 0.8), 0.1),
      );
  });
  s.sign(a, b, 64.8, 4.1, "1847", { high: 1.05, color: "#ece7dc", out: -0.98 });
}

export function rimalNorth() {
  const s = new Site(MIDDLE, 420);
  foodSquare(s);
  cornerTower(s);
  iceCream(s);
  detox(s);
  discover(s);
  beirut(s);
  underBridge(s);
  steps(s);
  fiveGuys(s);
  smokeHouse(s);
  return s.build(260);
}
