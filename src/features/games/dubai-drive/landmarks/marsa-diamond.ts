// Marina Diamond 2 at the junction of Al Marsa and Al Sayorah Street: fifteen
// floors of white panels whose balconies run in waves between two corners of blue
// glass, a sail with a round hole over one of them. Its ground floor stands in
// marsa-diamond-shops.ts. After photographs from the street, December 2026.
import * as THREE from "three";
import { facade, grow, paint } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import {
  before,
  clearRail,
  DARK,
  floorsOf,
  hung,
  sheet,
  strips,
} from "./marsa-kit";
import { near as close, type Street } from "./street-kit";

/** Foot of the white walls over the shops, the first floor, and a storey. */
export const FASCIA = 4.1;
const [FOOT, F, N] = [4.95, 3.38, 15];
const TOP = FOOT + F * N - 0.7;
const WHITE = "#dadbd9";
const white = hung(WHITE, 1.05, F, 0.5);
const inner = paint("#d3c8b4");
const under = paint("#8f8d88");
/** Mirror glass without curtains, a thin pale line at every pane. */
const mirrorGlass = (hex: string) =>
  facade("#8b959b", hex, {
    // One pane from edge to edge: the reflection runs on along every row.
    pane: 6.6,
    storey: F / 3,
    band: 0.045,
    pier: 0.006,
    depth: 0.02,
  });
/** Black-green at the corner to the main road, light blue at the other. */
const [DEEP, SKY] = ["#1b3a3c", "#5b93c4"];

/** South, east, north and west corner stand in the order of the outline. */
export const RING: Point[] = [
  [-502.1, 931.2],
  [-465.2, 963.4],
  [-449.6, 945.7],
  [-486.5, 913.5],
];

/** How far the wave of the balconies lies behind the white wall at x: a long, flat S. */
export const wave = (x: number) =>
  -0.36 + 0.36 * Math.cos(((x - 12.9) / 15.5) * Math.PI * 2);

/**
 * Pale frames in the windows of a column: two leaves that slide over a low fixed
 * pane, from floor `from` to floor `to`.
 */
function frames(m: Street, [x0, x1]: Point, [from, to]: Point, z = -0.02) {
  close(m, () => {
    const f = new Faces();
    const bar = (a: number, b: number, c: number, e: number) =>
      f.quad([a, c, z], [b, c, z], [b, e, z], [a, e, z]);
    const t = 0.055;
    for (let i = from; i < to; i++) {
      const [low, high] = [FOOT + F * i + 0.55, FOOT + F * i + 2.3];
      bar(x0, x1, low, low + t);
      bar(x0, x1, high - t, high);
      bar(x0, x0 + t, low, high);
      bar(x1 - t, x1, low, high);
      bar(x0, x1, low + 0.5, low + 0.5 + t);
      const mid = (x0 + x1) / 2;
      bar(mid - t / 2, mid + t / 2, low + 0.5, high);
    }
    f.into(m, paint("#cdd1d1", 0.08));
  });
}

/** One of the two long sides, 49 m; `sail` over the corner on its left. */
function long(m: Street, l: number, sail: boolean) {
  const f = new Faces();
  const g = new Faces();
  /** Clear glass stands a hand behind the parapet. */
  const glass: Point = [0.72, 1.12];
  const behind = (line: Point[]) => line.map(([x, z]): Point => [x, z - 0.1]);
  const levels = Array.from({ length: N - 1 }, (_, i) => FOOT + F * (i + 1));
  const look = { low: 0.42, high: 0.72, rail: 0.72 };
  // The middle: balconies in waves, walls between the flats.
  const path = Array.from({ length: 25 }, (_, i): Point => {
    const x = 12.9 + (23.2 * i) / 24;
    return [x, wave(x)];
  });
  strips(f, g, path, levels, { ...look, open: true });
  clearRail(m, g, behind(path), [FOOT, ...levels], glass);
  const deck: Point[] = [...path, [36.1, -2.6], [12.9, -2.6]];
  floorsOf(m, deck, levels, look.low, [inner, under]);
  f.band(path, FASCIA, FOOT + look.high).band(path, TOP - 0.1, TOP + 1.05);
  m.plate({ y: FOOT, p: deck }, inner);
  m.plate({ y: TOP + 1, p: deck }, inner);
  for (const x of [15, 19.4, 24.5, 29.6, 34])
    m.box(
      [x, FOOT, (wave(x) - 2.8) / 2],
      [0.26, TOP - FOOT, 2.5 + wave(x)],
      inner,
    );
  sheet(
    m,
    [12.9, 36.1],
    [FOOT + 2.25 - F, FOOT + 2.25 + F * (N - 1)],
    -2.55,
    facade("#cfc4b1", "#3b5a63", {
      pane: 23.2 / 9,
      storey: F,
      band: (F - 2.2) / F,
      pier: 0.36,
      depth: 0.1,
    }),
  );
  // Both ends: white piers with windows, small round balconies, slanted glass.
  for (const e of [0, 1]) {
    const x = (v: number) => (e ? l - v : v);
    const pair = (a: number, b: number): Point => (e ? [x(b), x(a)] : [a, b]);
    m.box([x(10.95), FASCIA, -1.35], [3.9, TOP + 1.05 - FASCIA, 2.7], white);
    sheet(
      m,
      pair(10.15, 11.85),
      [FOOT + 2.3 - F, FOOT + 2.3 + F * (N - 1)],
      0.02,
      facade(WHITE, "#3f6f86", {
        pane: 1.7,
        storey: F,
        band: (F - 1.75) / F,
        pier: 0,
        depth: 0.14,
      }),
    );
    frames(m, pair(10.15, 11.85), [0, N]);
    // Two floors below and two on top have windows where the others have balconies.
    for (const [a, b] of [
      [0, 2],
      [N - 2, N],
    ]) {
      const [y0, y1] = [
        a ? FOOT + F * a - 0.42 : FASCIA,
        FOOT + F * b - (b === N ? 0.7 : 0.42),
      ];
      m.box([x(6.95), y0, -1.35], [4.1, y1 - y0, 2.7], white);
      sheet(
        m,
        pair(5.96, 7.87),
        [FOOT + F * a + 2.3 - F, FOOT + F * (b - 1) + 2.3],
        0.02,
        facade(WHITE, "#3f6f86", {
          pane: 1.9,
          storey: F,
          band: (F - 1.75) / F,
          pier: 0,
          depth: 0.14,
        }),
      );
      frames(m, pair(5.96, 7.87), [a, b]);
    }
    // Flat bows in line with the wall, drawn out to a point at the glass.
    const small: Point[] = [
      [4.75, -1.42],
      [5.6, -0.86],
      [6.6, -0.42],
      [7.7, -0.12],
      [9, 0],
    ];
    const bow = e ? small.map(([a, b]): Point => [x(a), b]).reverse() : small;
    const some = levels.slice(1, N - 2);
    strips(f, g, bow, some, { ...look, open: true });
    clearRail(m, g, behind(bow), some, glass);
    floorsOf(
      m,
      [...bow, [x(e ? 5.05 : 9), -2.3], [x(e ? 9 : 5.05), -2.3]],
      some,
      look.low,
      [inner, under],
    );
    sheet(
      m,
      pair(7.1, 9),
      [FOOT + F * 2 + 2.25 - F, FOOT + F * (N - 3) + 2.25],
      -2.2,
      facade("#cfc4b1", "#3b5a63", {
        pane: 1.9,
        storey: F,
        band: (F - 2.2) / F,
        pier: 0.2,
        depth: 0.1,
      }),
    );
    // Glass that leans back into the house, a white line every metre.
    const [p, q]: Point[] = [
      [x(0.75), -0.3],
      [x(7.2), -2.35],
    ];
    const line = e ? [q, p] : [p, q];
    f.into(m, white, under);
    f.band(line, FOOT + 1, TOP - 4.65).into(m, mirrorGlass(e ? SKY : DEEP));
    f.band(line, FASCIA, FOOT + 1).into(m, hung("#a9abad", 1.2, 9, 0.9));
    // A cap of grey panels closes the glass, a tube runs round it.
    const [c0, c1] = [TOP - 4.65, TOP - 2.2];
    const out = line.map(([px, pz]): Point => [px, pz + 0.3]);
    f.band(out, c0, c1);
    f.quad(
      [out[0][0], c0, out[0][1]],
      [line[0][0], c0, line[0][1] - 0.6],
      [line[1][0], c0, line[1][1] - 0.6],
      [out[1][0], c0, out[1][1]],
    );
    f.quad(
      [out[0][0], c1, out[0][1]],
      [out[1][0], c1, out[1][1]],
      [line[1][0], c1, line[1][1] - 0.6],
      [line[0][0], c1, line[0][1] - 0.6],
    );
    const end = e ? 1 : 0;
    const side: Point[] = e
      ? [out[1], [out[1][0], out[1][1] - 0.9]]
      : [[out[0][0], out[0][1] - 0.9], out[0]];
    f.band(side, c0, c1);
    f.into(m, hung("#8d8d91", 1.2, 1.2, 0.5));
    m.fine = true;
    const tube = out.map(([px, pz], k): [number, number, number] => [
      px + (k === end ? (e ? 0.35 : -0.35) : 0),
      c1 - 0.5,
      pz + 0.35,
    ]);
    m.bar(tube, 0.045, paint("#c9cbcb", 0.05), 5);
    m.fine = false;
  }
  f.into(m, white, under);
  g.into(m, paint("#c3c8ca", 0.08));
  comb(m);
  if (sail) crown(m);
}

/** Concrete beam with fins over the roof, along the waves. */
function comb(m: Street) {
  const grey = paint("#a5a29c", 0.04);
  m.box([24.6, TOP + 1, 0.3], [24.8, 0.7, 0.6], grey);
  for (let i = 0; i < 18; i++)
    m.box([12.9 + i * 1.38, TOP + 1.05, -1.9], [0.24, 0.5, 3.9], grey);
  for (const x of [13, 21, 29, 36.4])
    m.box([x, TOP + 0.2, -0.1], [0.3, 0.85, 0.5], grey);
}

/** White wall that rises over the corner in an arc, with a round hole. */
function crown(m: Street) {
  const s = new THREE.Shape();
  s.moveTo(-0.35, -26);
  s.lineTo(0.8, -26);
  s.lineTo(0.8, -3.25);
  s.lineTo(4.95, -3.25);
  s.lineTo(4.95, -1.42);
  s.lineTo(13.4, -1.42);
  // The arc as traced on a photograph.
  for (const [x, y] of [
    [13.4, 3.18],
    [11.5, 3.26],
    [9.26, 3],
    [7.07, 2.5],
    [4.95, 1.67],
    [3.6, 1.03],
    [2.24, 0.3],
    [0.9, -0.6],
    [-0.35, -1.5],
  ])
    s.lineTo(x, y);
  s.closePath();
  const hole = new THREE.Path();
  hole.absellipse(2.4, -1.45, 0.72, 0.76, 0, Math.PI * 2, true);
  s.holes.push(hole);
  for (const [z, turn] of [
    [0.03, 0],
    [-0.42, Math.PI],
  ]) {
    const g = new THREE.ShapeGeometry(s, 14);
    if (turn) {
      g.scale(-1, 1, 1);
      g.rotateY(Math.PI);
    }
    g.translate(0, TOP + 1, z);
    m.add(g, white);
  }
  m.sheet(
    20,
    1,
    (u, v) => {
      const a = u * Math.PI * 2;
      return [
        2.4 + Math.cos(a) * 0.72,
        TOP - 0.45 + Math.sin(a) * 0.76,
        0.03 - v * 0.45,
      ];
    },
    paint("#bdbbb5"),
  );
}

/** A short side, 23.6 m: rows of windows between a glass strip and the corners. */
function short(m: Street, l: number) {
  sheet(m, [0, l], [FASCIA, TOP + 1.05], 0, white);
  const panes = (w: number) =>
    facade(WHITE, "#3f6f86", {
      pane: w,
      storey: F,
      band: (F - 1.75) / F,
      pier: 0,
      depth: 0.14,
    });
  for (const x of [3.4, l - 3.4]) {
    sheet(
      m,
      [x - 1.5, x - 0.55],
      [FOOT + 2.3 - F, FOOT + 2.3 + F * (N - 1)],
      0.02,
      panes(0.95),
    );
    sheet(
      m,
      [x - 0.2, x + 1.7],
      [FOOT + 2.3 - F, FOOT + 2.3 + F * (N - 1)],
      0.02,
      panes(1.9),
    );
    frames(m, [x - 0.2, x + 1.7], [0, N]);
  }
  // Glass in the middle between two white fins that taper towards the ground.
  const f = new Faces();
  f.band(
    [
      [7.6, 0.25],
      [l - 7.6, 0.25],
    ],
    FASCIA + 0.4,
    TOP + 1,
  ).into(m, mirrorGlass(SKY));
  for (const e of [-1, 1]) {
    const x = l / 2 + e * (l / 2 - 7.3);
    m.box([x, FASCIA, 0.25], [0.55, F * 8.2, 0.5], white);
    m.box(
      [x, FASCIA + F * 9.6, 0.75],
      [0.55, TOP + 2 - FASCIA - F * 9.6, 1.5],
      white,
    );
    m.sheet(
      1,
      1,
      (u, v) => [
        x + (u - 0.5) * 0.55 * 1,
        FASCIA + F * (8.2 + v * 1.4),
        0.5 + v,
      ],
      white,
    );
    for (const s of [-1, 1])
      m.sheet(
        1,
        1,
        (u, v) => [
          x + s * 0.275,
          FASCIA + F * (8.2 + v * 1.4),
          (0.5 + v) * (s > 0 ? 1 - u : u),
        ],
        white,
      );
  }
  f.band(
    [
      [0, 0.03],
      [l, 0.03],
    ],
    TOP + 1.05,
    TOP + 1.5,
  ).into(m, paint("#8f8f92", 0.05));
}

/** The house over its shops. */
export function diamond(m: Street, near: (p: Point) => Point) {
  const ring = RING.map(near);
  const [a, b, c, d] = ring;
  m.solid(grow(ring, -2.75), FASCIA, TOP + 0.6, inner, paint("#b9b3a6"));
  // Floor of the first storey and ceiling over the pavement.
  m.plate({ y: FASCIA + 0.02, p: grow(ring, -0.05) }, under);
  m.at(0, FASCIA, 0, 0, () => {
    const p = grow(ring, -0.05);
    new Faces()
      .quad(
        [p[3][0], 0, p[3][1]],
        [p[2][0], 0, p[2][1]],
        [p[1][0], 0, p[1][1]],
        [p[0][0], 0, p[0][1]],
      )
      .into(m, hung("#8d8c89", 1.05, 2.1, 0.5));
  });
  before(m, c, d, (l) => long(m, l, true));
  before(m, a, b, (l) => long(m, l, true));
  before(m, b, c, (l) => short(m, l));
  before(m, d, a, (l) => short(m, l));
  m.solid(grow(ring, -7), TOP, TOP + 2.4, paint("#c9c6bf"), DARK);
}
