// The corner of Rimal at the roundabout: a tower with pointed windows, the stairs and
// the escalator up to the plaza, Five Guys in white and red, the smoke house of
// Dickey's in dark brick. Seen on a walk round the corner.
import type { Site } from "./blue-kit";
import { shop } from "./blue-skin";
import { fabric, lamp, metal, paint, type Vec } from "./coat";
import {
  type Arch,
  awning,
  dark,
  flight,
  hipped,
  mould,
  ochre,
  pale,
  pane,
  pierce,
  pierceWindow,
  rose,
  shapeOn,
} from "./jbr-front-kit";
import { DECK } from "./jbr-kit";
import { BRIDGE_END } from "./jbr-rimal";
import {
  black,
  CORNER,
  circle,
  EAST,
  foodBoard,
  red,
  SOUTH,
  turquoise,
  white,
} from "./jbr-rimal-north";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { mosaic } from "./marina-walk-skin";

/** Tower at the roundabout: arch, open rooms, three tall slits, tiled hat. */
export function cornerTower(s: Site) {
  const { m } = s;
  const [a, b] = [EAST, CORNER];
  const [x0, x1] = [26.2, 34];
  const slits = (l: number, r: number): Arch[] =>
    [0.2, 0.5, 0.8].map((k) => ({
      x: l + (r - l) * k,
      w: 0.92,
      foot: 10.3,
      top: 13.3,
      point: 0.9,
      back: dark,
      deep: 0.6,
    }));
  s.on(a, b, () => {
    pierce(
      m,
      [x0, x1],
      [-0.4, 5.8],
      [
        {
          x: 30.2,
          w: 3.3,
          top: 4.95,
          back: shop("#2a2927", "#ffd58c", 1.65, 4.95, 21, 1),
          deep: 0.85,
          reveal: white,
        },
      ],
      turquoise,
    );
    m.box([30.1, 5.8, 0.03], [7.9, 0.1, 0.12], white);
    pierce(
      m,
      [x0, x1],
      [5.9, 9.8],
      [28.2, 31.9].map((x) => ({
        x,
        w: 1.5,
        foot: 6.5,
        top: 9.2,
        point: 0.5,
        back: dark,
        deep: 1.2,
      })),
      pale,
    );
    for (const x of [28.2, 31.9])
      pane(m, [x - 0.72, x + 0.72], 6.5, -0.12, 0.95);
    pierce(m, [x0, x1], [9.8, 14.3], slits(x0, x1), pale);
    hipped(m, [(x0 + x1) / 2, 14.6, -3.9], [x1 - x0, 7.8]);
    m.box([(x0 + x1) / 2, DECK, -3.9], [x1 - x0 - 2.6, 7.1, 5.2], pale);
    // Side towards the stairs, with the same slits and a row of arches below.
    m.at(x0, 0, 0, -Math.PI / 2, () => {
      pierce(m, [-7.8, 0], [-0.4, 5.8], [], rose);
      pierce(
        m,
        [-7.8, 0],
        [5.8, 9.8],
        [-6.2, -3.9, -1.6].map((x) => ({
          x,
          w: 0.8,
          foot: 6.8,
          top: 9,
          point: 0,
          back: dark,
          deep: 0.35,
        })),
        rose,
      );
      pierce(m, [-7.8, 0], [9.8, 14.3], slits(-7.8, 0), rose);
    });
    // And the side towards the street, above the roof of the hall.
    m.at(x1, 0, 0, Math.PI / 2, () => {
      pierce(
        m,
        [0, 7.8],
        [10.4, 14.3],
        [
          ...[0.2, 0.5, 0.8].map(
            (k): Arch => ({
              x: 7.8 * k,
              w: 0.8,
              foot: 11.9,
              top: 13.6,
              point: 0,
              back: dark,
              deep: 0.4,
            }),
          ),
        ],
        pale,
      );
    });
  });
  foodBoard(s, a, b, 30.2, 3.4, false);
  // Small tower set back over the terrace.
  s.on(CORNER, BRIDGE_END, () => {
    m.at(24.5, 0, -8.5, 0, () => {
      pierce(
        m,
        [-3.4, 3.4],
        [DECK, 14],
        [-1.9, 0, 1.9].map((x) => ({
          x,
          w: 1,
          foot: 11.2,
          top: 13.1,
          point: 0,
          back: dark,
          deep: 0.4,
        })),
        ochre,
        3.4,
      );
      m.box([0, DECK, -0.05], [6.8, 6.8, 6.7], ochre);
      m.box([0, 14, 0], [8.2, 0.24, 8.2], mould);
      m.box([0, 13.7, 0], [7.4, 0.3, 7.4], mould);
    });
  });
}

/** Stairs and escalator beside the tower, the wall with a skull in X-ray. */
export function steps(s: Site) {
  const { m } = s;
  const [a, b] = [EAST, CORNER];
  s.on(a, b, () => {
    // The way up runs straight in from the street.
    flight(m, [17.6, 23.4], [-1.6, -16], [0, DECK], paint("#cdbda2", 0.4));
    m.box([23.7, -0.4, -9], [0.4, DECK + 1.5, 15.6], rose);
    // Escalator between dark sides.
    const side = metal("#33383c", 0.2);
    for (const x of [24.4, 25.7])
      m.at(x, 0, 0, 0, () => {
        const f: Vec[] = [
          [0, 0.95, -0.6],
          [0, 0.95, -2.2],
          [0, DECK + 0.95, -14.6],
          [0, DECK + 0.95, -16],
        ];
        m.run(
          f,
          [
            [0.09, -0.95],
            [0.09, 0],
            [-0.09, 0],
            [-0.09, -0.95],
          ],
          side,
        );
      });
    // The belt below the steps, which move: see living/escalators.ts.
    m.sheet(
      1,
      1,
      (u, v): Vec => [24.5 + 1.1 * u, DECK * (1 - v) - 0.14, -14.6 + 12.6 * v],
      metal("#3c4044"),
    );
    // Wall of the block behind, with the dark picture on it.
    m.at(16.4, 0, 0, Math.PI / 2, () => {
      pierce(m, [0, 17], [-0.4, DECK + 1.2], [], pale);
      m.box([4.4, 2.9, 0.05], [5.2, 4.9, 0.1], black);
      const bone = paint("#3f6f8c", 0.6);
      const skull: Point[] = Array.from({ length: 17 }, (_, i): Point => {
        const t = Math.PI * (i / 16);
        return [4.4 + Math.cos(t) * 1.75, 5.2 + Math.sin(t) * 1.8];
      });
      shapeOn(
        m,
        [
          ...skull,
          [2.75, 4],
          [3.2, 3.5],
          [3.7, 4.1],
          [4.4, 3.6],
          [5.1, 4.1],
          [5.6, 3.5],
          [6.1, 4],
        ],
        0.11,
        bone,
      );
      for (const x of [3.7, 5.1])
        shapeOn(m, circle(x, 5.3, 0.42, 12), 0.125, black);
      pane(m, [0, 17], DECK + 1.2, -0.12);
      m.fine = true;
      m.box([6, DECK + 0.6, -0.6], [11, 0.8, 0.7], paint("#5f7a3a"));
      m.fine = false;
    });
    panel(m, 15.6, 16.4, -0.4, DECK + 1.2, 0, pale);
  });
}

/** Five Guys: white with pairs of red stripes, a red band and red awnings. */
export function fiveGuys(s: Site) {
  const { m } = s;
  const [a, b] = [EAST, CORNER];
  const wall = paint("#ece8e1", 0.5);
  const glow = lamp("#ff5a6a", 0.55);
  const cloth = fabric("#a81f26", 0.6);
  s.on(a, b, () => {
    const spots = [2, 5.6, 9.2, 12.8];
    pierce(
      m,
      [0, 15.6],
      [-0.4, 4.3],
      spots.map((x, i) => ({
        x,
        w: 2.2,
        foot: i ? 0.4 : 0.02,
        top: 3.7,
        point: 1,
        back: shop("#201f1f", "#ffe6c4", 1.1, 3.7, 44 + i, 1),
        deep: 0.35,
      })),
      wall,
      0.1,
    );
    m.box([7.8, 4.3, 0.16], [15.7, 0.85, 0.32], red);
    pierce(
      m,
      [0, 15.6],
      [5.15, 8.4],
      spots.map((x) => pierceWindow(x, 2.1, 5.45, 7.7)),
      wall,
      0.1,
    );
    for (const x of spots)
      awning(m, x, 2.5, 7.95, { looks: [cloth], out: 0.95, drop: 0.85 }, 0.12);
    awning(m, 2, 2.6, 4.2, { looks: [cloth], out: 1.2, drop: 0.8 }, 0.34);
    for (const x of [0.35, 3.8, 7.4, 11, 14.6])
      for (const e of [-0.17, 0.17])
        for (const [y0, y1] of [
          [0.1, 4.2],
          [5.25, 8.3],
        ])
          m.box([x + e, y0, 0.12], [0.13, y1 - y0, 0.06], glow);
    m.box([7.8, 8.4, 0], [15.8, 0.3, 0.5], wall);
    // Terrace of the plaza above, with its rail and some green.
    panel(m, 0, 15.6, 8.7, 9.3, -0.4, pale);
    pane(m, [0.1, 15.5], 9.3, -0.5);
  });
  s.sign(a, b, 10.6, 4.72, "FIVE GUYS", {
    high: 0.42,
    color: "#ffffff",
    out: 0.35,
  });
  s.sign(a, b, 4.6, 4.72, "فايف جايز", {
    high: 0.42,
    color: "#ffffff",
    out: 0.35,
  });
  for (const [x, t] of [
    [5.6, "MILKSHAKES"],
    [9.2, "MORE SEATING"],
    [12.8, "BURGERS & FRIES"],
  ] as const)
    s.sign(a, b, x, 2.5, t, { high: 0.17, color: "#ff5a48", out: -0.2 });
}

/** The smoke house in dark brick and timber under a white terrace. */
export function smokeHouse(s: Site) {
  const { m } = s;
  const [a, b] = [SOUTH, EAST];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const brick = mosaic("#5b3b30", "#3c2a26", 0.2, 0.25);
  const beam = paint("#322b27", 0.2);
  s.on(a, b, () => {
    const [x0, x1] = [l - 19, l];
    panel(m, x0, x1, -0.4, 5.5, 0, paint("#77736d", 0.35));
    panel(m, x1 - 4.4, x1, -0.4, 5.5, 0.05, brick);
    for (let x = x0; x <= x1 - 4.4; x += 2.92)
      m.box([x, -0.4, 0.08], [0.22, 5.9, 0.2], beam);
    for (const y of [2.6, 3.9, 5.25])
      m.box([(x0 + x1 - 4.4) / 2, y, 0.08], [x1 - x0 - 4.4, 0.18, 0.18], beam);
    for (let i = 0; i < 4; i++)
      panel(
        m,
        x0 + i * 2.92 + 0.3,
        x0 + (i + 1) * 2.92 - 0.2,
        0.1,
        2.6,
        0.03,
        shop("#221e1c", "#ffbf78", 1.2, 2.5, 48 + i),
      );
    m.box([x1 - 9.2, 3.05, 0.35], [2.6, 0.95, 0.14], lamp("#f3c21c", 0.8));
    // Slab of the terrace, four metres out over the footway.
    m.box([(x0 + x1) / 2, 5.9, 1.7], [x1 - x0 + 1, 1.5, 4.4], pale);
    pane(m, [x0 - 0.4, x1 + 0.4], 7.4, 3.8);
    // Ochre walls with arches from here to the stairs in the big picture.
    const [p0, p1] = [l - 52, x0];
    pierce(
      m,
      [p0, p1],
      [-0.4, 6.4],
      Array.from(
        { length: 6 },
        (_, i): Arch => ({
          x: p0 + 2.8 + i * 5.4,
          w: 2.3,
          top: 3.9,
          point: 0.8,
          back: dark,
          deep: 0.35,
        }),
      ),
      ochre,
    );
    pierce(m, [p0, p1], [6.4, DECK + 1.2], [], ochre);
    m.box([(p0 + p1) / 2, 6.2, 0.06], [p1 - p0, 0.2, 0.24], mould);
    pane(m, [p0, p1], DECK + 1.2, -0.12);
    const [q0, q1] = [l - 45, l - 38.4];
    const hues = [
      "#1f7ec0",
      "#f0c02a",
      "#17191c",
      "#1f7ec0",
      "#f0c02a",
      "#2a9bd0",
    ];
    hues.forEach((c, i) => {
      const [y0, y1] = [0.4 + i * 1.25, 0.4 + (i + 1) * 1.25];
      shapeOn(
        m,
        [
          [q0, y0],
          [q1, Math.min(y0 + 1.1, 8)],
          [q1, Math.min(y1 + 1.1, 8.2)],
          [q0, y1],
        ],
        0.06 + (i % 2) * 0.02,
        paint(c, 0.5),
        0.05,
      );
    });
  });
  s.sign(a, b, l - 9.2, 3.68, "DICKEY'S", {
    high: 0.42,
    color: "#1a1a1a",
    out: 0.44,
  });
  s.sign(a, b, l - 9.2, 3.28, "BARBECUE PIT", {
    high: 0.18,
    color: "#1a1a1a",
    out: 0.44,
  });
  s.sign(a, b, l - 1.6, 4.6, "D", { high: 1.3, color: "#e9e1d4", out: 0.09 });
}
