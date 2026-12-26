// The Waves, tower A: the wing at its western end, which stands eleven metres before
// the bow. Balconies with clear glass over three storeys of parking, a rounded stack
// at its corner, a tiled wall along the ramp of Al Sayorah Street. After photographs
// from the street, December 2026.
import { facade, metal, paint } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { curtain } from "./lake-kit";
import { before, clearRail, hung } from "./marsa-kit";
import type { Street } from "./street-kit";

const F = 3.51;
/** Floor over the parking, number of storeys, top of the wall. */
const [LOW, N, TOP] = [22.7, 19, 88.6];
/** Corner by the bow, corner towards the ramp, end of the western side. */
export const WING: Record<"wall" | "corner" | "west" | "north", Point> = {
  wall: [-538.1, 795.2],
  corner: [-543.3, 804.9],
  west: [-553, 799.9],
  north: [-557.6, 784.6],
};
/** Bands of the parking storeys: lower and upper edge. */
const DECKS: Point[] = [
  [11.4, 13.1],
  [15, 16.8],
  [18.8, 20.6],
];
const PLINTH = 9.4;

const tile = hung("#b7b1ab", 0.9, F / 4, 1, 0.1);
const broad = hung("#aba49d", 1.2, 0.86, 1, 0.12);
const cream = paint("#e2dccd", 0.14);
const slab = paint("#b7bbbe", 0.1);
const shade = paint("#75726e", 0.05);
const dark = paint("#25282a", 0.04);
const steel = metal("#c0c5c7", 0.06);

const floors = Array.from({ length: N }, (_, k) => LOW + k * F);

export function westWing(
  m: Street,
  near: (p: Point) => Point,
  blue: ReturnType<typeof facade>,
) {
  const [wall, corner, west, north] = (
    ["wall", "corner", "west", "north"] as const
  ).map((k) => near(WING[k]));
  // Side towards the junction: tiles, then blue glass up to the bow.
  before(m, corner, wall, (l) => {
    const x = l - 5.2;
    const run = (a: number, b: number, y0: number, y1: number, f = tile) =>
      curtain(
        m,
        [
          [a, 0],
          [b, 0],
        ],
        y0,
        y1,
        f,
      );
    run(0, x, -1, TOP);
    run(x, l, -1, 95.4, blue);
    run(x, l, 95.4, 96.6);
    // Wide joints where the tiles were laid in fields of three storeys.
    for (let y = LOW; y < TOP; y += F * 3)
      m.box([x / 2, y - 0.03, 0.005], [x, 0.06, 0.02], shade);
    m.box([x / 2, TOP, -0.4], [x + 0.1, 0.3, 0.9], slab);
  });
  before(m, west, corner, (l) => front(m, l, blue));
  before(m, north, west, (l) => rounded(m, l));
  parking(m, near);
  plinth(m, near);
  roof(m, near);
}

/** Glass bay at the corner, long balconies beside it, a pale pier at the end. */
function front(m: Street, l: number, blue: ReturnType<typeof facade>) {
  curtain(
    m,
    [
      [0.55, 0],
      [l, 0],
    ],
    LOW - 0.4,
    TOP,
    blue,
  );
  m.box([0.28, LOW - 0.4, -0.1], [0.56, TOP - LOW + 0.4, 0.5], cream);
  // Doors and windows behind the balconies.
  const [a, b] = [l - 8.4, l - 2.4];
  curtain(
    m,
    [
      [a + 0.9, 0.03],
      [b - 0.4, 0.03],
    ],
    LOW + 0.3,
    LOW + 0.3 + N * F,
    facade("#a5a7a7", "#1d262b", {
      pane: 1.55,
      storey: F,
      band: 0.2,
      pier: 0.16,
      depth: 0.12,
    }),
    LOW + 0.3,
  );
  const [body, rail] = [new Faces(), new Faces()];
  const path: Point[] = [
    [a, 0],
    [a, 1.5],
    [b, 1.5],
    [b, 0],
  ];
  for (const y of floors) body.slab(path, y - 0.1, y + 0.45, true);
  clearRail(m, rail, path, floors, [0.45, 1.42], {
    hex: "#8fa6a9",
    body: 0.45,
  });
  body.into(m, slab, shade);
  rail.into(m, steel);
  m.box([l / 2, TOP, -0.4], [l + 0.1, 0.3, 0.9], slab);
}

/** White balconies that swing round the corner, glass on their fronts. */
function rounded(m: Street, l: number) {
  curtain(
    m,
    [
      [0, 0],
      [l, 0],
    ],
    LOW - 0.4,
    TOP,
    facade("#d9d2c2", "#3d5a66", {
      pane: 2.2,
      storey: F,
      band: 0.32,
      pier: 0.3,
      depth: 0.1,
    }),
    LOW,
  );
  const [x0, x1] = [l - 10.2, l - 0.2];
  const path = Array.from({ length: 13 }, (_, i): Point => {
    const t = i / 12;
    return [x0 + (x1 - x0) * t, 2 * Math.sin(Math.PI * t) ** 0.55];
  });
  const [body, rail] = [new Faces(), new Faces()];
  for (const y of floors) body.slab(path, y - 0.35, y + 0.5, true, y + 0.05);
  clearRail(m, rail, path, floors, [0.5, 1.3], { hex: "#a9bcbc", body: 0.35 });
  body.into(m, cream, paint("#c9bfa6", 0.1));
  rail.into(m, steel);
}

/** Outline of the parking storeys, left to right as seen from the ramp. */
const PARKING: Point[] = [
  [-558, 782.5],
  [-557.7, 786],
  [-556.8, 790.8],
  [-555.3, 795],
  [-553.1, 798.7],
  [-550.4, 801.2],
  WING.corner,
];

/** Three storeys of cars behind tiled bands, round at the western corner. */
function parking(m: Street, near: (p: Point) => Point) {
  const path = PARKING.map(near);
  const [ex, ez] = near([-543, 790]);
  const inner = path.map(([x, z]): Point => {
    const d = Math.hypot(ex - x, ez - z);
    const k = Math.min(1, 5 / d);
    return [x + (ex - x) * k, z + (ez - z) * k];
  });
  const back = [...inner].reverse();
  curtain(m, inner, PLINTH - 0.6, LOW - 0.4, dark);
  const ring = [...path, ...back];
  for (const [y0, y1] of DECKS) {
    curtain(m, path, y0, y1, broad, DECKS[0][0]);
    m.plate({ y: y0, p: ring }, shade);
    m.plate({ y: y1 - 0.9, p: ring }, paint("#8f8c87", 0.05));
    // The band has a back, seen through the openings from above.
    curtain(m, [...path].reverse(), y0, y1, shade);
  }
  m.plate({ y: LOW - 0.4, p: ring }, shade);
  m.plate({ y: PLINTH - 0.5, p: ring }, paint("#8f8c87", 0.05));
  // Pillars, flat between the bands.
  const last = path.length - 1;
  before(m, path[last - 1], path[last], (l) => {
    for (const [x, w] of [
      [l - 0.35, 0.7],
      [l - 4.75, 1.1],
    ])
      m.box([x, PLINTH - 0.5, -0.36], [w, LOW - PLINTH, 0.6], tile);
  });
  before(m, path[last - 2], path[last - 1], () =>
    m.box([0.45, PLINTH - 0.5, -0.4], [1, LOW - PLINTH, 0.6], cream),
  );
}

/** Tiled wall along the ramp, with five louvred openings. */
function plinth(m: Street, near: (p: Point) => Point) {
  const path = (
    [
      [-572, 769],
      [-579.6, 780.2],
      [-570.4, 786.4],
      [-564, 791],
      [-558.6, 795.4],
      [-553.9, 800.3],
      [-550, 802.4],
      WING.corner,
    ] as Point[]
  ).map(near);
  curtain(m, path, -4, PLINTH, broad);
  const [ax, az] = near([-543, 785]);
  const inner = path.map(([x, z]): Point => {
    const d = Math.hypot(ax - x, az - z);
    return [x + ((ax - x) / d) * 0.5, z + ((az - z) / d) * 0.5];
  });
  m.plate(
    { y: PLINTH, p: [...path, ...[...inner].reverse()] },
    paint("#c6bcb1", 0.08),
  );
  const grille = facade("#8b8883", "#3f3e3c", {
    pane: 9,
    storey: 0.16,
    band: 0.4,
    pier: 0.02,
    depth: 0.05,
  });
  for (const [k, list] of [
    [1, [[5.2, 10.1]]],
    [
      2,
      [
        [0.2, 3.3],
        [6, 7.8],
      ],
    ],
    [
      3,
      [
        [1.7, 4.6],
        [5.4, 6.95],
      ],
    ],
  ] as [number, Point[]][])
    before(m, path[k], path[k + 1], () => {
      for (const [x0, x1] of list) {
        m.box(
          [(x0 + x1) / 2, 2.32, 0.01],
          [x1 - x0 + 0.16, 2.16, 0.04],
          paint("#9a9084", 0.04),
        );
        curtain(
          m,
          [
            [x0, 0.04],
            [x1, 0.04],
          ],
          2.4,
          4.4,
          grille,
          2.4,
        );
      }
    });
}

/** Round glazed room on the roof under a pale brim, steel frames before it. */
function roof(m: Street, near: (p: Point) => Point) {
  const ring = (
    [WING.north, WING.west, WING.corner, WING.wall, [-546, 786]] as Point[]
  ).map(near);
  m.plate({ y: TOP - 0.05, p: ring }, paint("#b9b3a6"));
  const [x, z] = near([-546.6, 794.6]);
  const round = (r: number, n = 20): Point[] =>
    Array.from({ length: n }, (_, i): Point => {
      const a = (i / n) * Math.PI * 2;
      return [x + Math.sin(a) * r, z + Math.cos(a) * r];
    });
  const room = round(6.2);
  curtain(
    m,
    [...room, room[0]],
    TOP,
    92.6,
    facade("#d7dadb", "#6f9fb6", {
      pane: 1.3,
      storey: 1.35,
      band: 0.06,
      pier: 0.05,
      depth: 0.03,
    }),
    TOP,
  );
  m.solid(round(6.9), 92.6, 93.6, cream, paint("#cfc9bb", 0.1));
  // Thin steel frames along the edge, a rail on top of them.
  const rim = round(8.6, 28).slice(0, 23);
  const high = rim.map(([px, pz]): [number, number, number] => [
    px,
    TOP + 3.4,
    pz,
  ]);
  m.fine = true;
  m.bar(high, 0.05, steel, 5);
  rim.forEach(([px, pz], i) => {
    if (i % 2) return;
    const [qx, qz] = [x + (px - x) * 0.76, z + (pz - z) * 0.76];
    m.bar(
      [
        [qx, TOP + 3.9, qz],
        [px, TOP + 3.4, pz],
        [px, TOP, pz],
      ],
      0.045,
      steel,
      4,
    );
  });
  m.fine = false;
}
