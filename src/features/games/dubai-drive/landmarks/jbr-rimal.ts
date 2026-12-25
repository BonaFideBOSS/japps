// The Walk at the foot of the Rimal towers, house by house, from The Bridge to the
// Sofitel: a tower with slits, the loggia over Starbucks, the bowed house of Old
// Tbilisi, the tower of Salva, a house under red tiles, plain walls. Order, widths and
// heights were measured on a walk along the street; the outline is that of the map.
import { Site } from "./blue-kit";
import { shop } from "./blue-skin";
import { lamp, paint, paved, type Vec, weave } from "./coat";
import {
  type Arch,
  blueGlass,
  board,
  body,
  cream,
  dark,
  eaves,
  grille,
  loggia,
  mould,
  ochre,
  pale,
  pierce,
  pierceWindow,
  plinth,
  rubble,
  teal,
  tiled,
} from "./jbr-front-kit";
import { DECK, PLAN } from "./jbr-kit";
import { hoarding, kids, low, towardsHotel } from "./jbr-rimal-hotel";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";

/** Corners of the podium at the street: The Bridge, and before the Sofitel. */
export const BRIDGE_END: Point = [-625.8, 98.4];

const NOTCH: Point = [-708.1, 193.2];

export const STEP: Point = [-722.6, 209.2];

export const HOTEL: Point = [-756.9, 247.7];

const MIDDLE: Point = [-684, 168];

export const RIMAL_SOUTH: Point = [MIDDLE[0] + PLAN[0], MIDDLE[1] + PLAN[1]];

const wine = paint("#7c1530", 0.7);

const black = paint("#191a1b", 0.2);

export const stones = rubble();

/** Shop behind an arch, lit from inside. */
export const lit = (seed: number, w = 1.5, h = 5) =>
  shop("#2a2724", "#ffd9a2", w, h, seed);

/** Dark metal front of the grill with two arched windows, under a small tower. */
export function grill(s: Site, a: Point, b: Point) {
  const { m } = s;
  const metalwork = paint("#3b3935", 0.25);
  s.on(a, b, () => {
    // Wall beside The Bridge with one narrow window.
    pierce(
      m,
      [0, 5],
      [-0.4, 10.4],
      [
        {
          x: 3.9,
          w: 0.62,
          foot: 5.9,
          top: 7.7,
          point: 1,
          back: blueGlass,
          deep: 0.3,
        },
      ],
      cream,
    );
    body(m, [0, 5], 10.4, 5, cream);
    eaves(m, [0, 5], 10.5, { back: 5 });
    const slits = [6.7, 8.3, 9.9, 11.5].map(
      (x): Arch => ({
        x,
        w: 0.72,
        foot: 11.1,
        top: 12.7,
        point: 0,
        back: dark,
        deep: 0.4,
      }),
    );
    pierce(m, [5, 14.4], [9.6, 13.4], slits, cream);
    pierce(
      m,
      [5, 14.4],
      [5.9, 9.6],
      [pierceWindow(8.4, 0.95, 7, 9), pierceWindow(11, 0.95, 7, 9)],
      cream,
    );
    body(m, [5, 14.4], 13.4, 8, cream);
    eaves(m, [5, 14.4], 13.5, { back: 8, out: 0.75 });
    // The dark front itself, half a metre proud of the wall.
    const windows = [9, 12.1].map(
      (x, i): Arch => ({
        x,
        w: 2.3,
        foot: 0.05,
        top: 5.3,
        point: 0,
        back: shop("#242321", "#ffc987", 1.15, 5.3, 31 + i),
        deep: 0.5,
      }),
    );
    pierce(
      m,
      [5.5, 14.1],
      [-0.4, 6.1],
      [
        {
          x: 6.6,
          w: 1.5,
          top: 5.2,
          flat: true,
          back: shop("#242321", "#ffc987", 1.5, 5.2, 30),
          deep: 0.35,
        },
        ...windows,
      ],
      metalwork,
      0.45,
    );
    m.box([9.8, 6.1, 0.24], [8.9, 0.35, 0.75], metalwork);
    for (const x of [5.5, 7.65, 10.55, 13.7])
      m.box([x + 0.05, 0, 0.5], [0.34, 6.1, 0.2], metalwork);
    for (const e of [5.5, 14.1])
      m.box([e, -0.4, 0.2], [0.05, 6.5, 0.5], metalwork);
    // Lit strips with the name, an oval disc and a green bull at the edge.
    for (const x of [9, 12.1])
      m.box([x, 3.5, 0.5], [2.2, 0.42, 0.12], paint("#1d5a35", 0.9));
    m.at(7.3, 4.15, 1.05, 0, () => {
      m.box([0, -0.42, 0], [1.5, 0.84, 0.12], paint("#1c6a3a", 0.9));
      m.box([0, -0.02, -0.35], [0.06, 0.06, 0.7], black);
    });
    m.fine = true;
    m.box([8.2, 4.75, 1.1], [0.95, 0.42, 0.1], lamp("#35b558", 0.7));
    m.box([8.6, 5.05, 1.1], [0.3, 0.3, 0.1], lamp("#35b558", 0.7));
    for (const x of [7.9, 8.5])
      m.box([x, 4.5, 1.1], [0.1, 0.28, 0.1], lamp("#35b558", 0.7));
    m.fine = false;
  });
  for (const x of [9, 12.1])
    s.sign(a, b, x, 3.71, "The Butcher Shop & GRILL", {
      high: 0.17,
      color: "#eafbe6",
      out: 0.58,
    });
  s.sign(a, b, 7.3, 4.28, "The Butcher Shop", {
    high: 0.2,
    color: "#ffffff",
    out: 1.13,
  });
  s.sign(a, b, 7.3, 3.98, "& GRILL", {
    high: 0.2,
    color: "#ffffff",
    out: 1.13,
  });
}

/** The coffee house in its ring of dark tiles, a passage, arches upstairs. */
function coffee(s: Site, a: Point, b: Point) {
  const { m } = s;
  const back = -0.7;
  const mosaic = weave("#39384f", "#23222f", 0.3, 0.35);
  s.on(a, b, () => {
    pierce(
      m,
      [14.4, 24.4],
      [-0.4, 6.4],
      [
        {
          x: 17.4,
          w: 2.1,
          top: 4.6,
          back: shop("#1d1c1c", "#fff0d4", 1.05, 4.6, 40),
          deep: 0.35,
          rim: [mosaic, 1.05, 0.12],
        },
        {
          x: 22,
          w: 2.5,
          top: 5.3,
          back: paint("#6b5636", 0.45),
          deep: 3.4,
          reveal: ochre,
        },
      ],
      cream,
      back,
    );
    loggia(m, [15.2, 24], [6.4, 9.5], { arched: true, z: back, deep: 2.6 });
    for (const [x0, x1] of [
      [14.4, 15.2],
      [24, 24.4],
    ])
      panel(m, x0, x1, 6.4, 9.5, back, cream);
    panel(m, 14.4, 24.4, 9.5, 10.5, back, cream);
    body(m, [14.4, 24.4], 10.5, 5, cream, back - 2.6);
    eaves(m, [14.4, 24.4], 10.6, { back: 8, z: back });
    // Round green disc over the door; the ring of tiles stands round it.
    m.at(17.4, 3.85, back + 0.12, 0, () => {
      m.box([0, -0.42, 0], [0.6, 0.84, 0.1], lamp("#1c7a4d", 0.7));
      m.box([0, -0.3, 0], [0.84, 0.6, 0.11], lamp("#1c7a4d", 0.7));
      m.box([0, -0.18, 0.02], [0.3, 0.36, 0.1], lamp("#f2f6f0", 0.7));
    });
    // Rain pipe in the corner and the sign of the lift on an arm.
    m.fine = true;
    m.bar(
      [
        [14.75, 0, back + 0.12],
        [14.75, 10, back + 0.12],
      ],
      0.06,
      ochre,
      5,
    );
    m.box([24.1, 3.4, back + 0.7], [0.12, 0.34, 0.75], black);
    m.fine = false;
  });
  s.sign(a, b, 17.4, 2.95, "STARBUCKS", {
    high: 0.26,
    color: "#ffffff",
    out: back + 0.42,
  });
}

/** A bay with three tall windows that hangs over the lift and a stone arch. */
function bay(s: Site, a: Point, b: Point) {
  const { m } = s;
  s.on(a, b, () => {
    pierce(
      m,
      [24.4, 31.6],
      [-0.4, 13.2],
      [
        { x: 26.3, w: 2.3, top: 5.1, back: teal, deep: 0.35 },
        {
          x: 30,
          w: 2.2,
          top: 4.9,
          back: paint("#4a3f33", 0.5),
          deep: 2.8,
          rim: [stones, 0.62, 0.12],
          reveal: stones,
        },
      ],
      cream,
    );
    // The hanging box, cut off slantwise below.
    const [x0, x1, y0, y1, out] = [24.9, 31.1, 6.1, 11.9, 0.95];
    const list = [0, 1, 2].map(
      (i): Arch => ({
        x: x0 + 1.15 + i * 1.95,
        w: 1.2,
        foot: y0 + 0.55,
        top: y1 - 0.35,
        point: 0,
        back: blueGlass,
        deep: 0.3,
      }),
    );
    pierce(m, [x0, x1], [y0, y1], list, cream, out);
    m.sheet(
      1,
      1,
      (u, v): Vec => [x0 + (x1 - x0) * u, y0 - 0.55 * v, out - out * v],
      cream,
    );
    m.box([(x0 + x1) / 2, y1, out / 2], [x1 - x0, 0.05, out], mould);
    for (const x of [x0, x1])
      m.box([x, y0 - 0.02, out / 2 - 0.02], [0.03, y1 - y0, out - 0.04], cream);
    body(m, [24.4, 31.6], 13.2, 7, cream);
    eaves(m, [24.4, 31.6], 13.3, { back: 7, out: 0.75 });
    // Little slits under the roof.
    for (const i of [0, 1, 2])
      panel(m, 26.4 + i * 1.5, 26.9 + i * 1.5, 12.15, 12.85, 0.02, dark);
  });
}

/** Tall plain walls between the bay and the bowed house. */
function plain(s: Site, a: Point, b: Point) {
  const { m } = s;
  s.on(a, b, () => {
    pierce(
      m,
      [31.6, 38.6],
      [-0.4, 10.3],
      [
        {
          x: 35.4,
          w: 3,
          top: 4.9,
          back: shop("#241f1b", "#ffcf90", 1.5, 4.9, 44),
          deep: 0.7,
          rim: [stones, 0.7, 0.12],
          reveal: stones,
        },
      ],
      cream,
    );
    panel(m, 34.2, 35.2, 6.9, 8.9, 0.012, blueGlass);
    grille(m, 34.7, 1, 6.9, 8.9, 0.05);
    body(m, [31.6, 38.6], 10.3, 6, cream);
    m.box([35.1, 10.3, -2.8], [7.2, 0.3, 6.4], mould);
    pierce(m, [38.6, 45.4], [-0.4, 11.7], [], cream, 0.35);
    for (const x of [38.6, 45.4])
      m.box([x, -0.4, 0.16], [0.04, 12, 0.36], cream);
    body(m, [38.6, 45.4], 11.7, 6, cream);
    m.box([42, 11.7, -2.6], [7, 0.28, 6.4], mould);
  });
  board(s, a, b, [35.4, 2.45, 0.05], [3, 1.15], black, [
    ["OLD TBILISI", 0.3],
    ["GEORGIAN CUISINE", 0.22],
  ]);
}

/** The house whose front swells into the street, all rough stone below. */
function bowed(s: Site, a: Point, b: Point) {
  const { m } = s;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (x: number, out: number): Point => [
    a[0] + ((b[0] - a[0]) * x + (a[1] - b[1]) * out) / l,
    a[1] + ((b[1] - a[1]) * x + (b[0] - a[0]) * out) / l,
  ];
  const [x0, x1, n] = [45.4, 60.6, 5];
  const swell = (i: number) => 0.35 + 1.5 * Math.sin((Math.PI * i) / n);
  const points = Array.from({ length: n + 1 }, (_, i) =>
    at(x0 + ((x1 - x0) * i) / n, swell(i)),
  );
  // Three wide arches, and narrow piers between them.
  const doors = [0, 2, 4];
  for (let i = 0; i < n; i++) {
    const [p, q] = [points[i], points[i + 1]];
    s.on(p, q, (w) => {
      const wide = doors.includes(i);
      pierce(
        m,
        [0, w],
        [-0.4, 5.2],
        wide
          ? [
              {
                x: w / 2,
                w: 2.5,
                top: 4.4,
                back: shop("#201c19", "#ffce90", 1.25, 4.4, 50 + i),
                deep: 0.8,
                reveal: stones,
              },
            ]
          : [
              {
                x: w / 2,
                w: 1.7,
                top: 3.9,
                back: shop("#201c19", "#ffce90", 1.7, 3.9, 50 + i),
                deep: 0.8,
                reveal: stones,
              },
            ],
        stones,
      );
      panel(m, 0, w, 5.2, 6.4, 0, cream);
      m.box([w / 2, 6.36, 0.05], [w + 0.06, 0.16, 0.24], cream);
      loggia(m, [0, w], [6.5, 9.3], {
        bays: 1,
        deep: 3,
        post: 0.34,
        inside: paint("#5d4a35", 0.55),
      });
      panel(m, 0, w, 9.3, 9.9, 0, cream);
      for (const [y, h, d] of [
        [9.42, 0.18, 0.3],
        [9.6, 0.22, 0.62],
        [9.82, 0.2, 1.05],
      ])
        m.box([w / 2, y, 0.02], [w + d * 0.35, h, d], mould);
    });
  }
  s.on(a, b, () => {
    body(m, [x0, x1], 9.9, 4, cream, -2.4);
    // Flat roof out to the curve.
    const [cx, cz] = [(x0 + x1) / 2, -1.2];
    m.box([cx, 9.9, cz - 1.5], [x1 - x0, 0.12, 5.4], cream);
  });
  m.plate({ y: 10.03, p: s.ring(points) }, cream);
  const names: [number, [string, number][], typeof wine][] = [
    [
      0,
      [
        ["مطبخ الجورجي", 0.24],
        ["GEORGIAN CUISINE", 0.2],
      ],
      wine,
    ],
    [2, [["Old Tbilisi", 0.34]], paint("#efe9df", 0.8)],
    [
      4,
      [
        ["تبليسي القديمة", 0.26],
        ["OLD TBILISI", 0.32],
      ],
      wine,
    ],
  ];
  for (const [i, rows, look] of names)
    board(
      s,
      points[i],
      points[i + 1],
      [
        Math.hypot(
          points[i + 1][0] - points[i][0],
          points[i + 1][1] - points[i][1],
        ) / 2,
        2.5,
        -0.35,
      ],
      [2.5, 0.95],
      look,
      rows.map(([t, h]) => [t, h, i === 2 ? "#8d1f33" : "#f6ece0"]),
    );
}

/** Tower with two rows of three windows over the arch of Salva. */
function salva(s: Site, a: Point, b: Point) {
  const { m } = s;
  const row = (foot: number, top: number) =>
    [62, 63.95, 65.9].map(
      (x): Arch => ({
        x,
        w: 1.02,
        foot,
        top,
        point: 0,
        back: blueGlass,
        deep: 0.32,
      }),
    );
  s.on(a, b, () => {
    pierce(
      m,
      [60.6, 67.3],
      [-0.4, 6.4],
      [
        {
          x: 63.95,
          w: 3.3,
          top: 4.95,
          back: shop("#1f1c1a", "#ffd096", 1.65, 5, 56),
          deep: 0.7,
          rim: [stones, 0.72, 0.12],
          reveal: ochre,
        },
      ],
      cream,
      0.12,
    );
    pierce(m, [60.6, 67.3], [6.4, 9.9], row(6.9, 9.4), cream, 0.12);
    pierce(m, [60.6, 67.3], [9.9, 14], row(10.4, 13), cream, 0.12);
    for (const x of [60.6, 67.3]) m.box([x, 7, -3.2], [0.03, 7, 6.6], cream);
    body(m, [60.6, 67.3], 14, 6.7, cream);
    m.box([63.95, 14, -3.2], [7.5, 0.22, 7.5], mould);
    m.box([63.95, 14.22, -3.2], [7, 0.3, 7], cream);
  });
  board(s, a, b, [63.95, 2.45, 0], [3.3, 1.25], black, [
    ["SALVA RESTAURANT", 0.27],
    ["GEORGIAN CUISINE", 0.24],
  ]);
}

/** Two pointed arches under an open room and a roof of red tiles. */
function redRoof(s: Site, a: Point, b: Point) {
  const { m } = s;
  s.on(a, b, () => {
    pierce(
      m,
      [67.3, 76.9],
      [-0.4, 6.4],
      [69.8, 74.4].map((x) => ({
        x,
        w: 3.3,
        top: 4.95,
        point: 0.7,
        back: teal,
        deep: 0.3,
      })),
      cream,
    );
    for (const x of [69.8, 74.4]) {
      m.box([x, 2.35, -0.2], [3.3, 0.75, 0.12], cream);
      m.box([x, 0.05, -0.22], [3.3, 2.3, 0.05], paint("#dfe3df", 0.6));
    }
    loggia(m, [67.9, 76.5], [6.4, 9.5], {
      bays: 2,
      deep: 3.4,
      post: 0.75,
      inside: paint("#8a6a3e", 0.6),
    });
    for (const [x0, x1] of [
      [67.3, 67.9],
      [76.5, 76.9],
    ])
      panel(m, x0, x1, 6.4, 9.5, 0, cream);
    panel(m, 67.3, 76.9, 9.5, 10.1, 0, cream);
    tiled(m, [67.3, 76.9], 10.1, { deep: 4, rise: 1.5 });
    body(m, [67.3, 76.9], 11.4, 4, cream, -3.6);
  });
}

/** Long quiet house: three windows with bars, arches below in odd widths. */
function quiet(s: Site, a: Point, b: Point) {
  const { m } = s;
  s.on(a, b, () => {
    pierce(
      m,
      [76.9, 93.5],
      [-0.4, 6.4],
      [
        { x: 78.9, w: 1.7, top: 3.6, back: lit(60, 1.7, 3.6), deep: 0.4 },
        { x: 82.9, w: 2.7, top: 4.4, point: 0.8, back: teal, deep: 0.35 },
        { x: 86.9, w: 2.7, top: 4.4, point: 0.8, back: teal, deep: 0.35 },
        {
          x: 91,
          w: 2.6,
          top: 4.5,
          back: paint("#7a6238", 0.5),
          deep: 3.4,
          reveal: ochre,
        },
      ],
      cream,
    );
    const bars = [83.4, 87, 90.6];
    pierce(
      m,
      [80.4, 93.5],
      [6.4, 10.9],
      bars.map((x) => pierceWindow(x, 1.15, 7.1, 8.9)),
      cream,
      0.1,
    );
    for (const x of bars) grille(m, x, 1.15, 7.1, 8.9, 0.13);
    panel(m, 76.9, 80.4, 6.4, 11.5, 0, cream);
    body(m, [76.9, 80.4], 11.5, 5, cream);
    body(m, [80.4, 93.5], 10.9, 6, cream);
    m.box([87, 10.9, -2.8], [13.5, 0.24, 6.4], mould);
    m.box([78.6, 11.5, -2.4], [3.8, 0.24, 5.4], mould);
    // A strip of tiles and small windows on a lower house behind.
    m.at(0, 0, -6.5, 0, () => {
      m.box([88, DECK, -2.4], [9, 4.9, 4.6], ochre);
      tiled(m, [83.4, 92.6], 12.1, { deep: 4.4, rise: 1.2 });
    });
  });
}

/** Band of stone along the foot of the walls, where nothing else stands. */
function foot(s: Site, a: Point, b: Point, stretches: Point[]) {
  s.on(a, b, () => {
    for (const [x0, x1] of stretches)
      s.m.box([(x0 + x1) / 2, -0.4, 0.05], [x1 - x0, 1.05, 0.16], plinth);
  });
}

/**
 * Lines on which the houses stand, for the same metres from The Bridge. The road of
 * the map runs 36 m before the podium; in the photographs only 18 to 20 m lie between
 * the houses and the kerb. So the row leaves the podium step by step: it starts at
 * the grill, and from Salva on it stands 14 m further out.
 */
const [ALONG, OUT] = (() => {
  const [x, z] = [NOTCH[0] - BRIDGE_END[0], NOTCH[1] - BRIDGE_END[1]];
  const l = Math.hypot(x, z);
  return [[x / l, z / l] as Point, [-z / l, x / l] as Point];
})();

const spot = (x: number, out: number): Point => [
  BRIDGE_END[0] + ALONG[0] * x + OUT[0] * out,
  BRIDGE_END[1] + ALONG[1] * x + OUT[1] * out,
];

const [LEAVES, STANDS, OPENS] = [14.4, 60.6, 0.295];

const REACHED: Point = [
  LEAVES + (STANDS - LEAVES) * Math.cos(OPENS),
  0.8 + (STANDS - LEAVES) * Math.sin(OPENS),
];

/** The three lines: along the podium, leaving it, and parallel to it. */
export const ROWS: [Point, Point][] = [
  [spot(0, 0.8), spot(100, 0.8)],
  [0, 100].map((x) =>
    spot(
      LEAVES + (x - LEAVES) * Math.cos(OPENS),
      0.8 + (x - LEAVES) * Math.sin(OPENS),
    ),
  ) as [Point, Point],
  [0, 100].map((x) => spot(REACHED[0] + x - STANDS, REACHED[1])) as [
    Point,
    Point,
  ],
];

/** Metres before the houses, `x` metres from The Bridge, in the plan. */
export function before(x: number, out: number): Point {
  const [a, b] = ROWS[x < LEAVES ? 0 : x < STANDS ? 1 : 2];
  const [u, v] = [(b[0] - a[0]) / 100, (b[1] - a[1]) / 100];
  return [a[0] + u * x - v * out, a[1] + v * x + u * out];
}

/** The street front between The Bridge and the hotel. */
export function rimalSouth() {
  const s = new Site(MIDDLE, 420);
  const [near, leaving, far] = ROWS;
  grill(s, ...near);
  coffee(s, ...leaving);
  bay(s, ...leaving);
  plain(s, ...leaving);
  bowed(s, ...leaving);
  salva(s, ...far);
  redRoof(s, ...far);
  quiet(s, ...far);
  low(s, ...far);
  kids(s, ...far);
  foot(s, ...near, [[0, 5.4]]);
  foot(s, ...leaving, [
    [18.7, 20.6],
    [27.6, 28.6],
    [31.6, 33],
    [37.7, 45.2],
  ]);
  foot(s, ...far, [
    [60.6, 61.4],
    [66.6, 68],
    [71.6, 72.6],
    [76.2, 77.9],
    [79.9, 81.4],
    [84.4, 85.4],
    [92.4, 95],
  ]);
  hoarding(s, ...far);
  // The plaza reaches out to the houses.
  const end = 125.4;
  s.m.solid(
    s.ring([
      spot(0, -0.3),
      before(0, -0.1),
      before(LEAVES, -0.1),
      before(STANDS, -0.1),
      before(end, -0.1),
      spot(REACHED[0] + end - STANDS, -0.3),
    ]),
    DECK - 0.5,
    DECK + 0.02,
    pale,
    paved("#b7a183", 0.4, 0.2, 0.2),
  );
  s.on(before(end, 0), spot(REACHED[0] + end - STANDS, -0.3), (l) => {
    pierce(
      s.m,
      [0, l],
      [-0.4, DECK],
      [4, 9].map((x) => ({
        x,
        w: 2,
        top: 3.6,
        point: 0.9,
        back: dark,
        deep: 0.4,
      })),
      pale,
    );
    s.m.box([l / 2, DECK, 0], [l, 1.1, 0.24], pale);
  });
  towardsHotel(s);
  return s.build(260);
}
