// Marina Star between the lane of the mosque and Al Seba Street: a slim tower of
// champagne grey metal panels, leaf shaped balconies at its corners, two columns of
// cups towards the street, strips of blue glass between trays on the long sides and
// a curved crown. Measured on seven photographs from the street, December 2026; the
// middle of the north side follows one picture from far off, its ends are a guess.
import { lamp, leaf, louvres, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { paving } from "./seba-plan";
import {
  BAND,
  Clad,
  chord,
  type Deck,
  decks,
  FLOOR,
  level,
  Panes,
  round,
  type Side,
  side,
  strip as stripe,
  trays,
  UNDER,
} from "./seba-star-kit";
import { hung } from "./seba-walls";
import { pane, type Street } from "./street-kit";
import { faces, near, rod } from "./street-shapes";
import { letters } from "./street-signs";

/** Middle of the long front to the lane, and how far the house is turned. */
const MIDDLE: Point = [-802.39, 1034.19];
const TURN = 0.0161;
/** The pavement by the ramp, from which all heights are counted. */
const FOOT: Point = [-793.4, 1053.2];
/** The highest storey, and the top of the parapet. */
const LAST = 25;
const CROWN = 94.05;

// Every place is told as metres to the north of the middle and metres to the east.
const p = ([north, east]: Point): Point => [east, -north];
const line = (list: Point[]) => list.map(p);

/** The two long fronts, from south to north. */
const EAST: Point[] = [
  [-9.7, -1.25],
  [-7.75, -0.85],
  [-7.7, -0.42],
  [-5.84, -0.2],
  [-4.04, -0.07],
  [0.36, 0],
  [1.18, 0],
  [4.1, -0.12],
  [7.07, -0.42],
  [7.63, -0.5],
  [11.26, -1.1],
  [13.95, -1.7],
];
const WEST: Point[] = [
  [-8.6, -18.75],
  [-7.6, -19.1],
  [-2.8, -19.55],
  [-0.4, -19.6],
  [0.2, -19.6],
  [5.3, -19.5],
  [6.9, -19.35],
  [8.3, -19.15],
  [13.3, -18.5],
  [13.8, -17.8],
];

/** The same two fronts under the roof, a hand before the walls below. */
const EAST_TOP: Point[] = [
  [-14.35, -2.4],
  [-12, -1.62],
  [-9.7, -1.02],
  [-7.7, -0.6],
  [-5.84, -0.13],
  [-4.04, 0],
  [0.36, 0.07],
  [4.1, -0.05],
  [7.07, -0.35],
  [11.26, -1.03],
  [13.5, -1.6],
  [15.6, -2.25],
  [17.4, -2.95],
];
const WEST_TOP: Point[] = [
  [-10.65, -19.9],
  [-7.6, -19.17],
  [-2.8, -19.62],
  [0.2, -19.67],
  [5.3, -19.57],
  [8.3, -19.22],
  [13.8, -18.75],
];

/** Slabs of the round balconies, left to right as one sees them from outside. */
const SOUTH_EAST: Deck = {
  edge: line([
    [-14.85, -2.9],
    [-15.05, -2.45],
    [-15.2, -1.9],
    [-15.15, -1.3],
    [-14.9, -0.72],
    [-14.4, -0.22],
    [-13.8, 0.02],
    [-13.2, 0.02],
    [-12.3, -0.18],
    [-11.2, -0.55],
    [-9.7, -1.2],
  ]),
  wall: chord(p([-14.7, -2.98]), p([-9.72, -1.27]), 10),
  lamp: p([-12.9, -1.5]),
};
const NORTH_EAST: Deck = {
  edge: line([
    [13.95, -1.65],
    [15.5, -0.98],
    [16.6, -0.62],
    [17.5, -0.45],
    [18.15, -0.5],
    [18.8, -0.78],
    [19.25, -1.3],
    [19.45, -1.95],
    [19.4, -2.7],
    [19.1, -3.6],
  ]),
  wall: chord(p([13.97, -1.72]), p([18.95, -3.7]), 9),
  lamp: p([17.1, -1.9]),
};
const SOUTH_WEST: Deck = {
  edge: line([
    [-8.6, -18.8],
    [-10.65, -19.85],
    [-11.75, -20.25],
    [-12.8, -20.55],
    [-13.6, -20.65],
    [-14.25, -20.45],
    [-14.72, -19.9],
    [-14.92, -19.15],
    [-14.86, -18.5],
    [-14.66, -18.05],
  ]),
  wall: chord(p([-8.65, -18.72]), p([-14.5, -17.95]), 9),
  lamp: p([-12.2, -19.2]),
};
const NORTH_WEST: Deck = {
  edge: line([
    [20, -18.2],
    [19.7, -18.9],
    [19.1, -19.3],
    [18.2, -19.5],
    [17, -19.4],
    [15.5, -18.95],
    [13.85, -17.85],
  ]),
  wall: chord(p([18.9, -17.1]), p([13.9, -17.75]), 6),
  lamp: p([17, -18.4]),
};
/** Two columns of cups to the street, and two to the north. */
const CUPS: Deck[] = [
  {
    edge: line([
      [-17, -15.75],
      [-17.35, -14.95],
      [-17.62, -14.1],
      [-17.74, -13.2],
      [-17.7, -12.2],
      [-17.42, -11.15],
      [-17, -10.2],
    ]),
    wall: chord(p([-15.4, -15.6]), p([-15.4, -10.3]), 6),
    lamp: p([-16.5, -12.9]),
  },
  {
    edge: line([
      [-16.25, -9.3],
      [-16.75, -8.1],
      [-17.05, -7.2],
      [-17.2, -6.1],
      [-17.18, -5.2],
      [-16.95, -4.35],
      [-16.5, -3.7],
      [-15.9, -3.4],
    ]),
    wall: chord(p([-15, -9.2]), p([-15, -3.6]), 7),
    lamp: p([-16, -6]),
  },
  {
    edge: line([
      [18.9, -5.75],
      [19.5, -6.5],
      [19.85, -7.5],
      [19.9, -8.6],
      [19.65, -9.7],
      [18.9, -10.8],
    ]),
    wall: chord(p([18.1, -5.8]), p([18.1, -10.75]), 5),
    lamp: p([19, -8.2]),
  },
  {
    edge: line([
      [18.9, -12.95],
      [19.6, -14],
      [19.9, -15.3],
      [19.75, -16.7],
      [19, -18.1],
    ]),
    wall: chord(p([18.1, -13]), p([18.1, -18]), 4),
    lamp: p([19, -15.4]),
  },
];

/** Which storeys of the broad bay to the lane stand open behind their tray. */
const open = (k: number) =>
  k < 3 || (k > 4 && k < 8) || k === 13 || k === 14 || k > 15;

export function star(m: Street, to: (p: Point) => Point) {
  const [x, z] = to(MIDDLE);
  m.at(x, paving(...FOOT), z, TURN, () => {
    const clad = new Clad();
    const panes = new Panes();
    longSides(m, clad, panes);
    corners(m, clad, panes);
    crown(m, clad, panes);
    base(m, clad);
    clad.into(m);
    panes.into(m);
    signs(m);
  });
}

function longSides(m: Street, clad: Clad, panes: Panes) {
  const east = side(EAST, 1);
  const west = side(WEST, -1);
  const [low, high] = [level(0), level(LAST)];
  const [eastTop, westTop] = [side(EAST_TOP, 1), side(WEST_TOP, -1)];
  const wall = (s: Side, a: number, b: number) =>
    clad.wall(s.at(a), s.at(b), low, high);
  /** A strip of `n` panes on every storey from `from` on. */
  const strip = (s: Side, a: number, b: number, n: number, from = 0) => {
    wall(s, a, b);
    for (let k = from; k < LAST - 1; k++)
      panes.add(s.at(a), s.at(b), [0.02, s.run(a, b) - 0.02], k, n);
  };
  /** Windows a hand wide in a wall of panels. */
  const slits = (s: Side, a: number, b: number, list: Point[], n = LAST) => {
    wall(s, a, b);
    for (const [u, v] of list)
      for (let k = 0; k < n; k++)
        panes.add(s.at(u), s.at(v), [0, s.run(u, v)], k, 1, 0.53);
  };
  slits(east, -9.7, -7.75, [
    [-9.57, -9.12],
    [-8.7, -8.24],
  ]);
  clad.wall(east.at(-7.75), east.at(-7.7), low, high);
  wall(east, -7.7, -5.84);
  strip(east, -5.84, -4.04, 2);
  trays(m, clad, panes, east, [-4.04, 0.36], {
    open,
    windows: [
      [0.5, 1.95, 2],
      [2.45, 3.9, 2],
    ],
    shut: (k) =>
      k === 24
        ? []
        : k === 3
          ? [[0.08, 4.32, 5]]
          : [
              [0.08, 2.05, 2],
              [2.35, 4.32, 2],
            ],
    last: 23,
  });
  wall(east, 0.36, 1.18);
  strip(east, 1.18, 4.1, 3);
  trays(m, clad, panes, east, [4.1, 7.07], {
    open: () => true,
    windows: [[0.35, 2.6, 2]],
    last: 23,
  });
  wall(east, 7.07, 7.63);
  strip(east, 7.63, 11.26, 4);
  slits(east, 11.26, 13.95, [
    [12.29, 12.66],
    [12.9, 13.27],
    [13.5, 13.9],
  ]);
  // The side of the hotel: three columns of trays, glass between them.
  slits(west, 7.6, 8.6, [[8.15, 8.55]]);
  const four = {
    open: () => true,
    windows: [[1.2, 4, 4]] as [number, number, number][],
  };
  trays(m, clad, panes, west, [2.8, 7.6], four);
  strip(west, 0.4, 2.8, 3);
  wall(west, -0.2, 0.4);
  trays(m, clad, panes, west, [-5.3, -0.2], four);
  strip(west, -6.1, -5.3, 1);
  wall(west, -6.9, -6.1);
  strip(west, -8.3, -6.9, 2);
  trays(m, clad, panes, west, [-13.3, -8.3], four);
  clad.wall(west.at(-13.8), west.at(-13.3), low, high);
  // Sashes that tilt, one in each middle pane.
  near(m, () => {
    const list: Vec[] = [];
    const [a, b] = [east.at(2.18), east.at(3.1)];
    for (let k = 0; k < LAST - 1; k++) {
      const y = level(k) + BAND + 1.3;
      list.push(
        [a[0] + 0.03, y, a[1]],
        [b[0] + 0.03, y, b[1]],
        [b[0] + 0.03, y + 0.05, b[1]],
        [a[0] + 0.03, y + 0.05, a[1]],
      );
    }
    faces(m, list, metal("#262b30", 0.02));
  });
  // Two storeys under the roof: a row of low panes over a pale band, then tall ones.
  const pale = paint("#cdbf9f", 0.03);
  const rows: [number, number, number][] = [
    [-5.84, -4.04, 2],
    [-4.04, 0.2, 5],
    [1.18, 4.1, 4],
    [4.1, 6.8, 4],
    [7.63, 11.26, 5],
  ];
  clad.wall(east.at(-4.04), east.at(0.36), level(24), high);
  clad.wall(east.at(4.1), east.at(7.07), level(24), high);
  for (const [a, b, n] of rows) {
    const y = level(24);
    const [u, v] = [east.at(a), east.at(b)];
    const wide = [0.02, east.run(a, b) - 0.02] as Point;
    panes.piece(u, v, wide, [y + 1.75, y + 2.72], n, 0.06);
    stripe(m, u, v, wide, [y + BAND, y + 1.55], pale, 0.05);
    const [q, r] = [eastTop.at(a), eastTop.at(b)];
    const top = [0.02, eastTop.run(a, b) - 0.02] as Point;
    const tall = a < 0;
    panes.piece(
      q,
      r,
      top,
      [high + BAND, high + (tall ? FLOOR : 2.05)],
      n,
      0.05,
    );
    if (!tall) stripe(m, q, r, top, [high + 2.15, high + FLOOR], pale, 0.045);
  }
  for (const [a, b, n] of [
    [3.3, 7.1, 3],
    [0.5, 2.7, 3],
    [-4.8, -0.7, 4],
    [-12.8, -8.8, 4],
  ])
    panes.piece(
      westTop.at(a),
      westTop.at(b),
      [0, westTop.run(a, b)],
      [high + BAND, high + FLOOR],
      n,
      0.05,
    );
  for (const u of [8.2, 9, 9.8])
    panes.piece(
      westTop.at(u),
      westTop.at(u + 0.45),
      [0, 0.45],
      [high + BAND, high + FLOOR - 0.5],
      1,
      0.05,
    );
}

/** Round balconies, the walls behind them and the piers between them. */
function corners(m: Street, clad: Clad, panes: Panes) {
  const top = level(25);
  /** The wall behind a balcony, openings told as metres from its left end. */
  const back = (
    deck: Deck,
    list: [number, number, number][],
    from = 0,
    n = 24,
  ) => {
    const [a, b] = [deck.wall[0], deck.wall[deck.wall.length - 1]];
    clad.wall(a, b, level(from), top, true);
    for (const [u, v, w] of list)
      for (let k = from; k <= n; k++) panes.add(a, b, [u, v], k, w, 0.53);
  };
  back(SOUTH_EAST, [
    [0.54, 1.03, 1],
    [1.22, 1.68, 1],
    [2.02, 2.44, 1],
    [3.45, 4.06, 1],
    [4.16, 5.2, 1],
  ]);
  back(NORTH_EAST, [
    [0.1, 0.62, 1],
    [0.85, 1.3, 1],
    [1.7, 3.6, 2],
    [4.1, 4.9, 1],
  ]);
  back(SOUTH_WEST, [
    [0.35, 1.35, 1],
    [1.55, 2.55, 1],
    [2.75, 3.75, 1],
    [4.4, 5, 1],
  ]);
  back(NORTH_WEST, [
    [0.4, 1.4, 1],
    [1.9, 3.7, 2],
  ]);
  back(CUPS[0], [
    [0.6, 1.7, 1],
    [2.2, 4.4, 2],
  ]);
  back(CUPS[1], [
    [0.7, 1.7, 1],
    [2.1, 3.7, 2],
    [4.1, 4.75, 1],
  ]);
  back(CUPS[2], [[0.5, 4.4, 4]]);
  back(CUPS[3], [[0.5, 4.5, 4]]);
  for (const d of [SOUTH_EAST, NORTH_EAST, SOUTH_WEST])
    decks(m, clad, d, 0, 24);
  decks(m, clad, NORTH_WEST, 1, 24);
  for (const d of CUPS) decks(m, clad, d, 1, 24);
  // Fin between the corner and the first cup, a slim window in its side.
  const fin = line([
    [-15, -3.62],
    [-15.9, -3.45],
    [-15.9, -3.33],
    [-14.72, -2.86],
  ]);
  clad.walls(fin, level(0), level(LAST));
  for (let k = 0; k < 24; k++)
    panes.add(fin[2], fin[3], [0.78, 1.2], k, 1, 0.53);
  // Pier between the cups, seen from the lane as one narrow blade.
  clad.walls(
    line([
      [-15.4, -10.3],
      [-17, -10.22],
      [-16.28, -9.32],
      [-15, -9.2],
    ]),
    level(0),
    level(LAST),
  );
  // The round shaft that carries the name down the corner towards the bridge.
  clad.walls(
    line([
      [-14.5, -18],
      [-14.86, -18.12],
      [-15.6, -17.92],
      [-16.22, -17.45],
      [-16.68, -16.75],
      [-17, -15.76],
      [-15.4, -15.6],
    ]),
    level(0),
    level(LAST),
  );
  // Piers of the north side.
  clad.walls(
    line([
      [18.95, -3.7],
      [19.2, -4.3],
      [19.15, -5.3],
      [18.9, -5.75],
      [18.1, -5.8],
    ]),
    level(0),
    level(LAST),
  );
  clad.walls(
    line([
      [18.1, -10.75],
      [18.9, -10.85],
      [19, -11.9],
      [18.9, -12.9],
      [18.1, -13],
    ]),
    level(0),
    level(LAST),
  );
  clad.walls(
    line([
      [18.1, -18],
      [19, -18.1],
      [18.9, -17.1],
    ]),
    level(0),
    level(LAST),
  );
}

/** The outline of the crown from the south-east round by the north. */
const RING = line([
  [-15.2, -3.6],
  [-14.95, -2.85],
  ...EAST_TOP,
  [18.4, -3.6],
  [18.95, -4.6],
  [19.1, -6],
  [19.15, -8.2],
  [19.1, -10.8],
  [19.05, -13],
  [18.95, -15.4],
  [18.5, -17],
  [17.6, -18.1],
  [16, -18.75],
  ...[...WEST_TOP].reverse(),
  [-12.6, -19.7],
  [-14, -19.3],
  [-14.86, -18.12],
  [-16.22, -17.45],
  [-17, -15.76],
  [-17.6, -13.2],
  [-17, -10.22],
  [-17.1, -6.4],
  [-15.9, -3.45],
]);
/** Corners of it that are glass all round under the roof. */
const GLAZED = [
  [2, 4],
  [11, 24],
];

function crown(m: Street, clad: Clad, panes: Panes) {
  const y = level(LAST);
  for (const [i, a] of RING.entries()) {
    const b = RING[(i + 1) % RING.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    clad.wall(a, b, y, CROWN);
    if (GLAZED.some(([p, q]) => i >= p && i < q) && l > 0.7)
      panes.piece(
        a,
        b,
        [0.03, l - 0.03],
        [y + BAND, y + FLOOR],
        Math.max(Math.round(l / 0.85), 1),
      );
  }
  const lid = paint("#96938c", 0.02);
  m.solid(RING, y - 0.02, y, UNDER, UNDER);
  m.solid(RING, CROWN - 0.5, CROWN - 0.3, lid, lid);
  // The rim of the roof garden leaves the wall north of the middle and runs round to
  // the west: a low band, a dark gap and the parapet over it.
  const inner = RING.slice(8, 26);
  const last = inner.length - 1;
  const rim = inner.map((q, i): Point => {
    const [a, b] = [inner[Math.max(i - 1, 0)], inner[Math.min(i + 1, last)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const out = Math.min(i ? 1.2 : 0.05, i < last ? 1.2 : 0.05);
    return [q[0] - ((b[1] - a[1]) / l) * out, q[1] + ((b[0] - a[0]) / l) * out];
  });
  const [low, mid, top] = [CROWN - 2.35, CROWN - 1.75, CROWN + 0.2];
  const [flat, lids]: Vec[][] = [[], []];
  for (let i = 1; i < rim.length; i++) {
    const [a, b, c, d] = [rim[i - 1], rim[i], inner[i], inner[i - 1]];
    clad.band(a, b, low, mid);
    clad.band(a, b, mid + 0.09, top);
    flat.push(
      [d[0], low, d[1]],
      [c[0], low, c[1]],
      [b[0], low, b[1]],
      [a[0], low, a[1]],
    );
    lids.push(
      [a[0], top, a[1]],
      [b[0], top, b[1]],
      [c[0], top, c[1]],
      [d[0], top, d[1]],
    );
    pane(
      m,
      [
        [a[0], top, a[1]],
        [b[0], top, b[1]],
        [b[0], top + 1.15, b[1]],
        [a[0], top + 1.15, a[1]],
      ],
      { hex: "#a9c9c2", body: 0.24 },
    );
  }
  faces(m, flat, UNDER);
  faces(m, lids, lid);
  roof(m);
}

/** Plant rooms on the roof behind the parapet. */
function roof(m: Street) {
  const wall = paint("#9b9c9b", 0.03);
  const slats = louvres("#a3a5a4", 1.2, 0.18, 0.2);
  const box = ([n0, n1]: Point, [e0, e1]: Point, top: number, finish = wall) =>
    m.box(
      [(e0 + e1) / 2, CROWN - 0.4, -(n0 + n1) / 2],
      [e1 - e0, top - CROWN + 0.4, n1 - n0],
      finish,
    );
  box([-5, 9.4], [-14, -6.2], 101.6);
  box([-3, 6], [-14.6, -14], 100.4, slats);
  box([6, 8.4], [-6.8, -4.4], 104.2);
  box([9.4, 14], [-13, -7], 99.2, slats);
  box([1.2, 4.6], [-6.2, -4], 98.2);
  // A row of small conifers along the glass of the roof garden.
  const green = leaf("#2f5648");
  for (const [n, e, h] of [
    [4.9, 0.7, 1.9],
    [6.1, 0.55, 1.5],
    [7.2, 0.4, 2],
    [8.2, 0.2, 1.6],
    [9.3, 0, 2.1],
    [10.3, -0.15, 1.7],
    [11.2, -0.3, 1.9],
  ])
    rod(
      m,
      [
        [e, CROWN - 0.3, -n],
        [e, CROWN + h * 0.45, -n],
        [e, CROWN + h, -n],
      ],
      0.42,
      green,
      6,
      0.04,
    );
}

/** The ledge over the ramp and the wall under it. */
function base(m: Street, clad: Clad) {
  const y = level(0);
  const east = side(EAST, 1);
  const edge: Point[] = [
    [-5.75, 0.33],
    [-4.04, 0.46],
    [0.36, 0.53],
    [4.1, 0.41],
    [7.63, 0.03],
    [11.26, -0.57],
    [13.95, -1.17],
  ].map(([n, e]) => p([n, e]));
  const back = [-5.75, -4.04, 0.36, 4.1, 7.63, 11.26, 13.95].map((u) =>
    east.at(u),
  );
  const [under, over]: Vec[][] = [[], []];
  clad.band(back[0], edge[0], y, y + BAND);
  for (let i = 1; i < edge.length; i++) {
    const [a, b, c, d] = [edge[i - 1], edge[i], back[i], back[i - 1]];
    clad.band(a, b, y, y + BAND);
    under.push(
      [d[0], y, d[1]],
      [c[0], y, c[1]],
      [b[0], y, b[1]],
      [a[0], y, a[1]],
    );
    over.push(
      [a[0], y + BAND, a[1]],
      [b[0], y + BAND, b[1]],
      [c[0], y + BAND, c[1]],
      [d[0], y + BAND, d[1]],
    );
  }
  faces(m, under, UNDER);
  faces(m, over, paint("#c4bfb4", 0.03));
  const foot = hung("#8a8b8d", 9, 1.45);
  const ring = line([
    [-7.1, -0.62],
    [1, -0.1],
    [7.6, -0.6],
    [13.95, -1.8],
    [18.9, -3.8],
    [18.1, -17],
    [13.8, -17.7],
    [0, -19.4],
    [-8.6, -18.6],
    // Room under the house for the lobby and the shops behind the terrace.
    [-5, -18.4],
    [-5, -3.4],
    [-7.1, -3.4],
  ]);
  m.solid(ring, -1.2, y, foot, foot);
  m.solid(RING, y - 0.02, y, foot, foot);
  // On the wall by the ramp: a round and a square vent, a slim window, a camera.
  const at = (n: number, h: number, out = 0): Vec => {
    const t = (n + 7.1) / 8.1;
    return [-0.62 + 0.52 * Math.min(t, 1) + out, h, -n];
  };
  near(m, () => {
    const [grey, black] = [metal("#8e9091", 0.03), paint("#17191b", 0.02)];
    round(m, at(-4.95, 4.35, 0.05), 0.2, [0, 0, -1], [0, 1, 0], grey);
    m.box(at(-1.6, 4.3, 0.02), [0.05, 0.24, 0.24], grey);
    m.box(at(-1.6, 4.33, 0.04), [0.03, 0.17, 0.17], black);
    m.box(at(-4.2, 2.62, 0.07), [0.12, 0.1, 0.26], metal("#2c2e30", 0.02));
    rod(
      m,
      [at(-4.1, 2.68, 0.02), at(-4.3, 2.58, 0.04), at(-4.75, 2.66, 0.02)],
      0.012,
      black,
      3,
    );
  });
}

function signs(m: Street) {
  const letter = { high: 1.65, font: "bold", metal: true, deep: 0.25 } as const;
  // The name on the parapet, once to the lane and once to the hotel.
  const word = [..."CONDOR"];
  for (const [i, n] of [-12.2, -9.9, -7.4, -5, -2.3, 0.25].entries()) {
    const e = n < -10 ? -0.25 - (n + 13) ** 2 * 0.02 : -0.45 + (n + 10) * 0.04;
    letters(
      m,
      word[i],
      [e, CROWN + 0.95, -n],
      Math.PI / 2 + (n < -10 ? 0.12 : -0.05),
      {
        ...letter,
        color: "#8c6a57",
        side: "#6d5447",
        light: "back",
        glow: "#ffe2b0",
        wide: 2.2,
      },
    );
  }
  for (const [i, n] of [1.6, -1.2, -4, -6.6, -9.2, -11.8].entries())
    letters(
      m,
      word[i],
      [-19.1 + (n + 5) ** 2 * 0.012, CROWN + 0.95, -n],
      -Math.PI / 2,
      {
        ...letter,
        color: i > 3 ? "#b98a62" : "#d9ddcf",
        side: "#8c7a66",
        light: "back",
        glow: "#ffe2b0",
        wide: 2.15,
      },
    );
  // Down the shaft, to be read with the head on the right shoulder.
  const face = p([-16.12, -17.63]);
  m.at(face[0], 60.3, face[1], -Math.PI / 4 - 0.35, () =>
    letters(m, "CONDOR", [0, 0, 0.14], 0, {
      high: 1.6,
      font: "bold",
      color: "#cf9152",
      side: "#8d6a3e",
      metal: true,
      deep: 0.25,
      up: -1,
      wide: 13.4,
      light: "back",
      glow: "#ffd9a0",
    }),
  );
  near(m, () => {
    const spot = lamp("#ffe9c4", 0.8);
    for (const n of [-3.4, 1.8]) {
      const [x, z] = p([n, -0.1]);
      m.box([x, level(0) - 0.05, z], [0.16, 0.05, 0.16], spot);
    }
  });
}
