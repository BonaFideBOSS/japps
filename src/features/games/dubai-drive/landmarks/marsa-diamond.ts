// Marina Diamond 2 at the junction of Al Marsa and Al Sayorah Street: fifteen
// floors of white panels whose balconies run in waves between two corners of blue
// glass, a sail with a round hole over one of them. Its ground floor stands in
// marsa-diamond-shops.ts. After photographs from the street, December 2026.
import * as THREE from "three";
import { facade, finned, grow, paint } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { before, DARK, floorsOf, hung, sheet, strips } from "./marsa-kit";
import type { Street } from "./street-kit";

/** Foot of the white walls over the shops, the first floor, and a storey. */
export const FASCIA = 4.1;
const [FOOT, F, N] = [4.95, 3.45, 15];
const TOP = FOOT + F * N - 0.7;
const WHITE = "#dadbd9";
const white = hung(WHITE, 1.05, F, 0.5);
const inner = paint("#d3c8b4");
const under = paint("#8f8d88");
const blue = "#234f78";

/** South, east, north and west corner stand in the order of the outline. */
export const RING: Point[] = [
  [-502.1, 931.2],
  [-465.2, 963.4],
  [-449.6, 945.7],
  [-486.5, 913.5],
];

/** How far the wave of the balconies lies behind the white wall at x. */
export const wave = (x: number) =>
  -0.72 + 0.72 * Math.cos(((x - 24.5) / 11.6) * Math.PI * 2);

/** One of the two long sides, 49 m; `sail` over the corner on its left. */
function long(m: Street, l: number, sail: boolean) {
  const f = new Faces();
  const g = new Faces();
  const levels = Array.from({ length: N - 1 }, (_, i) => FOOT + F * (i + 1));
  const look = { low: 0.42, high: 0.72, rail: 1.12 };
  // The middle: balconies in waves, walls between the flats.
  const path = Array.from({ length: 25 }, (_, i): Point => {
    const x = 12.9 + (23.2 * i) / 24;
    return [x, wave(x)];
  });
  strips(f, g, path, levels, { ...look, open: true });
  const deck: Point[] = [...path, [36.1, -2.6], [12.9, -2.6]];
  floorsOf(m, deck, levels, look.low, [inner, under]);
  f.band(path, FASCIA, FOOT + look.high).band(path, TOP - 0.1, TOP + 1.05);
  g.band(path, FOOT + look.high, FOOT + look.rail);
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
    }
    const small: Point[] = [
      [5.05, -2],
      [5.25, -1.2],
      [6, -0.55],
      [7.2, -0.16],
      [9, 0],
    ];
    const bow = e ? small.map(([a, b]): Point => [x(a), b]).reverse() : small;
    const some = levels.slice(1, N - 2);
    strips(f, g, bow, some, { ...look, open: true });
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
    f.band(line, FOOT + 1, TOP - 0.2).into(
      m,
      finned("#ccd2d6", blue, 2.15, F / 3),
    );
    f.band(line, FASCIA, FOOT + 1).into(m, hung("#a9abad", 1.2, 9, 0.9));
    f.band(line, TOP - 0.2, TOP + 1.6).into(m, paint("#8f8f92", 0.05));
  }
  f.into(m, white, under);
  g.into(m, paint("#58709a", 0.02));
  comb(m);
  if (sail) crown(m);
}

/** Concrete beam with fins over the roof, along the waves. */
function comb(m: Street) {
  const grey = paint("#a5a29c", 0.04);
  m.box([24.6, TOP + 2.5, 0.3], [24.8, 0.75, 0.6], grey);
  for (let i = 0; i < 18; i++)
    m.box([12.9 + i * 1.38, TOP + 2.55, -1.9], [0.24, 0.55, 3.9], grey);
  for (const x of [13, 21, 29, 36.4])
    m.box([x, TOP + 0.9, -0.1], [0.3, 1.7, 0.5], grey);
}

/** White wall that rises over the corner in an arc, with a round hole. */
function crown(m: Street) {
  const s = new THREE.Shape();
  s.moveTo(-0.35, -26);
  s.lineTo(0.8, -26);
  s.lineTo(0.8, 0.4);
  s.lineTo(12.9, 0.4);
  s.lineTo(12.9, 5);
  for (let i = 1; i <= 14; i++) {
    const t = i / 14;
    s.lineTo(
      12.9 - 13.25 * t,
      5 + 2.1 * Math.sin(t * Math.PI * 0.78) - 0.5 * t,
    );
  }
  s.closePath();
  const hole = new THREE.Path();
  hole.absellipse(2.7, 4.2, 0.95, 0.8, 0, Math.PI * 2, true);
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
        2.7 + Math.cos(a) * 0.95,
        TOP + 5.2 + Math.sin(a) * 0.8,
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
  ).into(m, finned("#ccd2d6", "#3b78a6", 2.1, F / 3));
  for (const e of [-1, 1]) {
    const x = l / 2 + e * (l / 2 - 7.3);
    m.box([x, FASCIA, 0.25], [0.55, F * 8.2, 0.5], white);
    m.box(
      [x, FASCIA + F * 9.6, 0.75],
      [0.55, TOP + 3.4 - FASCIA - F * 9.6, 1.5],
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
  m.solid(grow(ring, -7), TOP, TOP + 3.4, paint("#c9c6bf"), DARK);
}
