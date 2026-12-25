// Yacht Bay Tower on Al Marsa Street: sand-coloured walls whose edge bows up over
// the middle, two fields of blue glass with a white line every second storey,
// windows beside them, stacks of balconies at the corners. After photographs from
// the street, December 2026; the south-western and north-western sides, which none
// of them shows, repeat the other two.
import { facade, paint } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { curtain } from "./lake-kit";
import { column } from "./marsa-behind";
import { before, hung } from "./marsa-kit";
import type { Street } from "./street-kit";

const SAND = "#d8c6a6";
const [F, N, FOOT] = [3.2, 17, 3.6];
const TOP = FOOT + N * F;
const wall = hung(SAND, 7, F, 1, 0.12);
const RING: Point[] = [
  [-255.7, 728],
  [-293.2, 695.3],
  [-305.2, 709.1],
  [-267.7, 741.7],
];

export function yachtBay(m: Street, near: (p: Point) => Point) {
  const ring = RING.map(near);
  m.solid(ring, -0.3, TOP, wall, paint("#b9ae97"));
  for (const k of [0, 2]) {
    before(m, ring[k], ring[k + 1], (l) => long(m, l));
    before(m, ring[k + 1], ring[(k + 2) % 4], (l) => end(m, l, k === 2));
  }
}

/** Fields of glass and columns of windows, metres from the corner at the street. */
function long(m: Street, l: number) {
  const glass = facade("#6f94a6", "#1f5f8e", {
    pane: 1.05,
    storey: F / 3,
    band: 0.05,
    pier: 0.045,
    depth: 0.02,
  });
  const y1 = TOP - 1.4;
  const white = new Faces();
  for (const [a, b] of [
    [9.8, 21.8],
    [23.6, 26.7],
    [28.4, 39.7],
  ]) {
    // Glass lies a little back behind a frame of the wall.
    curtain(
      m,
      [
        [a, 0.05],
        [b, 0.05],
      ],
      FOOT + F,
      y1,
      glass,
      FOOT,
    );
    for (const x of [a - 0.25, b + 0.25])
      m.box([x, FOOT + F, 0.14], [0.5, y1 - FOOT - F, 0.32], wall);
    m.box([(a + b) / 2, y1, 0.14], [b - a + 1, 0.6, 0.32], wall);
    for (let i = 3; i < N; i += 2)
      white.slab(
        [
          [a, 0.05],
          [a, 0.17],
          [b, 0.17],
          [b, 0.05],
        ],
        FOOT + i * F - 0.16,
        FOOT + i * F + 0.14,
        true,
      );
  }
  white.into(m, paint("#e2e3df", 0.16));
  for (const [a, b] of [
    [2.4, 4.5],
    [5.7, 7.9],
    [43.2, 45.4],
    [46.8, 48.9],
  ])
    column(m, [a, b], [FOOT, TOP - 0.7], 0.02, SAND, "#2d6a9c", [
      F,
      1.95,
      0.16,
    ]);
  // Two flat ribs run round at every storey.
  const rib = new Faces();
  for (let i = 1; i <= N; i++)
    for (const [a, b] of [
      [0, 9.3],
      [40.3, l],
    ])
      rib.band(
        [
          [a, 0.035],
          [b, 0.035],
        ],
        FOOT + i * F - 0.42,
        FOOT + i * F - 0.1,
      );
  rib.into(m, paint("#ccb995", 0.1));
  // The edge of the wall: a shoulder at each end, a bow over the glass, fins on it.
  const bow = (x: number) => {
    const t = Math.min(Math.max(x / l, 0), 1);
    return TOP + 0.9 + 3.6 * Math.sin(Math.PI * t) ** 1.4;
  };
  const line = Array.from({ length: 25 }, (_, i): Point => [(i * l) / 24, 0]);
  curtain(m, line, TOP - 0.2, (i) => bow(line[i][0]), wall);
  const back = [...line].reverse().map(([x]): Point => [x, -0.6]);
  curtain(m, back, TOP - 0.2, (i) => bow(back[i][0]), wall);
  const lid = new Faces();
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i][0], line[i + 1][0]];
    lid.quad(
      [a, bow(a), 0],
      [b, bow(b), 0],
      [b, bow(b), -0.6],
      [a, bow(a), -0.6],
    );
  }
  lid.into(m, wall);
  for (let i = 0; i < 8; i++) {
    const x = 17 + i * 2.1;
    m.box([x, bow(x) - 0.2, -0.3], [0.42, 1.9, 0.7], wall);
    if (i < 7)
      m.box(
        [x + 1.05, bow(x) + 0.1, -0.35],
        [1.7, 1.1, 0.06],
        paint("#c3d3d6", 0.1),
      );
  }
}

/** Narrow side: balconies at both corners, windows and a strip of glass between. */
function end(m: Street, l: number, back: boolean) {
  const front = new Faces();
  const rail = new Faces();
  for (const [a, b] of [
    [0.3, 4.4],
    [l - 4.4, l - 0.3],
  ]) {
    column(m, [a + 0.3, b - 0.3], [FOOT, TOP - 0.7], 0.02, SAND, "#3c4d55", [
      F,
      2.35,
      0.5,
    ]);
    for (let i = 1; i < N; i++) {
      const y = FOOT + i * F;
      const path: Point[] = [
        [a, 0],
        [a, 1.35],
        [b, 1.35],
        [b, 0],
      ];
      front.slab(path, y - 0.42, y + 0.04, true);
      rail.band(path, y + 0.04, y + 1.04);
    }
  }
  front.into(m, wall, paint("#a89a80", 0.05));
  rail.into(m, paint("#7ea7ba", 0.05));
  for (const [a, b] of [
    [5.4, 7.6],
    [l - 7.6, l - 5.4],
  ])
    column(m, [a, b], [FOOT, TOP - 0.7], 0.02, SAND, "#2d6a9c", [
      F,
      1.95,
      0.16,
    ]);
  m.box([l / 2, TOP - 0.2, -3], [l - 5, 4.6, 6], wall);
  m.box([l / 2, TOP + 4.4, -3], [l - 3.8, 0.5, 7], wall);
  if (back) return;
  // Shops at the foot, behind dark glass under a flat canopy.
  m.box([l / 2, 0, 0.04], [l - 1.4, FOOT - 0.5, 0.12], paint("#2c3438", 0.1));
  m.box([l / 2, FOOT - 0.5, 0.7], [l, 0.42, 1.6], paint("#cdbb99", 0.1));
}
