// The seven linked blocks of The Myriad Dubai, A to G. Outlines are the mapped
// ones; storeys, terraces and colours follow aerial photographs taken over the
// street corner and the courtyards. The lane between B and C is drawn wider
// than on the map, as the photographs show.
import * as THREE from "three";
import {
  type Finish,
  grow,
  lamp,
  type Model,
  metal,
  paint,
  tile,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import {
  DECK,
  END,
  FLOOR,
  FRAME,
  front,
  GREY,
  LIFT,
  on,
  type Paint,
  screen,
  WHITE,
  type Zone,
} from "./myriad-walls";

/** Roof of the storeys up to `floor`, in metres over the street. */
export const roofOf = (floor: number) => (floor + 1) * FLOOR + LIFT;
/** Parapets of the full height and of the terraces three storeys up. */
const HIGH = 1.8;
const LOW = 1.4;
const ROOF = paint("#aeaba3");
const TERRACE = paint("#c2c0b8");
const STEEL = metal("#a9adaf");
const DUCT = metal("#bcbdb9");

const shift = (p: Point[], x: number, z: number) =>
  p.map(([u, v]): Point => [u + x, v + z]);

/** Corners in the order seen from outside, left to right. */
export const A: Point[] = [
  [80.3, 10.2],
  [11.4, -8],
  [7.9, 4.5],
  [55, 16.1],
  [26.6, 45.1],
  [36.5, 54.7],
];
export const B: Point[] = [
  [4.6, -11.6],
  [-33.8, -25],
  [-67.1, 7.1],
  [-35.2, 38.5],
  [-8, 14.2],
  [-16.1, 5.2],
  [-34.7, 21.3],
  [-48.5, 7.6],
  [-33.2, -7.1],
  [2.1, 0.7],
];
export const C: Point[] = shift(
  [
    [13, 11],
    [-23.9, 45.2],
    [4.7, 77.1],
    [30.6, 54.6],
    [21.8, 44.6],
    [6.2, 58],
    [-6.5, 43.4],
    [11.4, 27.8],
    [19.7, 37.4],
    [29, 29.3],
  ],
  -1.4,
  1.4,
);
export const D: Point[] = [
  [-17, 99.7],
  [-26.2, 90],
  [-41.9, 105.3],
  [-69.5, 86.1],
  [-78.2, 96.3],
  [-41.9, 122.8],
];
export const E: Point[] = [
  [-32.5, 50.7],
  [-62.6, 80.7],
  [-52.6, 90.1],
  [-33.2, 69.9],
  [-9.3, 92.5],
  [-0.1, 83],
];
export const F: Point[] = [
  [-74.9, 7.7],
  [-116.1, 49.6],
  [-106.8, 58.6],
  [-75.3, 26.6],
  [-50.6, 50.7],
  [-40.9, 40.8],
];
export const G: Point[] = [
  [-76.4, 41.9],
  [-86.2, 51],
  [-78.9, 59.5],
  [-92.1, 70.2],
  [-123.4, 54.7],
  [-129.3, 66],
  [-90.2, 87.1],
  [-59.3, 60],
];

/** The point `x` metres along the front that starts at corner `i`. */
export function along(ring: Point[], i: number, x: number, out = 0): Point {
  const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const d = x < 0 ? l + x : x;
  return [a[0] + u * d - v * out, a[1] + v * d + u * out];
}

/** A flat shape with holes at height y. */
export function sheet(
  m: Model,
  ring: Point[],
  y: number,
  finish: Finish,
  holes: Point[][] = [],
) {
  const line = (p: Point[]) => p.map(([x, z]) => new THREE.Vector2(x, -z));
  const shape = new THREE.Shape(line(ring));
  shape.holes.push(...holes.map((h) => new THREE.Path(line(h))));
  m.add(
    new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2).translate(0, y, 0),
    finish,
  );
}

/** Roof inside a parapet with its pale coping. */
function roof(
  m: Model,
  ring: Point[],
  y: number,
  high: number,
  wall: Finish,
  floor = ROOF,
  out = 0,
) {
  const outer = out ? grow(ring, out) : ring;
  const inner = grow(ring, -0.32);
  sheet(m, inner, y, floor);
  sheet(m, outer, y + high, paint("#c9c8c4"), [inner]);
  m.tower(
    [
      { y, p: inner },
      { y: y + high, p: inner },
    ],
    wall,
    null,
  );
}

const base = (x?: [number, number], color: Paint = "grey"): Zone => ({
  x,
  floors: [0, 0],
  look: "plain",
  paint: color,
});
/** Base storey towards a courtyard. */
const yard = (x?: [number, number]): Zone => ({
  x,
  floors: [0, 0],
  look: "yard",
  foot: DECK,
  bare: [0.6, 0.6],
});
/** Cream storeys with strips under a grey top floor. */
const strips = (x?: [number, number], bare: [number, number] = [0.4, 0.4]) =>
  [
    { x, floors: [1, 4], look: "pairs", paint: "cream", out: 0.25, bare },
    { x, floors: [5, 5], look: "top", cap: HIGH, bare },
  ] as Zone[];
/** Pale storeys with plain windows. */
const rows = (x?: [number, number], to = 5, cap = HIGH, bare = 0.5): Zone => ({
  x,
  floors: [1, to],
  look: "rows",
  paint: "white",
  cap,
  pitch: 2.6,
  bare: [bare, bare],
});
const blank = (
  x: [number, number],
  floors: [number, number],
  cap: number,
  color: Paint = "grey",
): Zone => ({ x, floors, look: "plain", cap, paint: color });

/** A at the street corner: the glazed corner, the pool deck and the name. */
function blockA(m: Model) {
  const pairs = (
    x: [number, number],
    floors: [number, number],
    more: Partial<Zone> = {},
  ): Zone => ({
    x,
    floors,
    look: "pairs",
    paint: "cream",
    out: 0.25,
    pitch: 2.6,
    ...more,
  });
  front(m, A[0], A[1], [
    base([0, 10.9]),
    { x: [10.9, 63.8], floors: [0, 0], look: "street", foot: DECK },
    base([63.8, 68.2]),
    { x: [68.2, 71.2], floors: [0, 0], look: "street", foot: DECK },
    { x: [0, 12.7], floors: [1, 5], look: "glazed" },
    { x: [12.7, 15.5], floors: [1, 5], look: "top", cap: HIGH },
    pairs([15.5, 26.1], [1, 4], { bare: [0.1, 0] }),
    pairs([26.1, 31.3], [2, 2]),
    pairs([26.1, 31.3], [3, 4], { turn: true }),
    pairs([31.3, 36.7], [1, 4]),
    blank([36.7, 39.4], [4, 4], 0, "cream"),
    pairs([36.7, 68.2], [1, 3], { cap: LOW }),
    {
      x: [68.2, 71.26],
      floors: [1, 4],
      look: "rows",
      paint: "cream",
      out: 0.25,
      pitch: 3,
      wide: 2.2,
      cap: 0.5,
    },
    {
      x: [15.5, 39.4],
      floors: [5, 5],
      look: "top",
      cap: HIGH,
      pitch: 2.6,
      bare: [0, 2.9],
    },
  ]);
  on(m, A[0], A[1], () => {
    screen(m, [55.2, 66.9], [5.9, 14.7], 0.95);
    // The tall glass over the entrance.
    m.box([28.7, 3, -0.05], [4.9, 3.8, 0.1], paint("#2c3a42"));
    for (const x of [26.4, 27.5, 28.7, 29.9, 31])
      m.box([x, 3, 0.02], [0.09, 3.8, 0.1], FRAME);
    // Louvred doors of the plant room and a grating beside them.
    m.box([6.2, -LIFT, 0], [3, 2.9, 0.08], paint("#2c2e33"));
    m.box([2.2, 2.1, 0], [1.2, 0.55, 0.08], paint("#2c2e33"));
  });
  front(m, A[1], A[2], [
    base(undefined, "white"),
    blank([0, 4.6], [1, 4], 0.5, "white"),
    blank([4.6, 13], [1, 3], LOW, "white"),
  ]);
  front(m, A[2], A[3], [
    yard(),
    blank([0, 4.4], [1, 3], 4, "grey"),
    pairs([4.4, 30.8], [1, 3], { cap: LOW, bare: [0.5, 0.2] }),
    ...strips([30.8, 45.4], [0.2, 0.4]),
    { x: [45.4, 48.5], floors: [1, 5], look: "top", cap: HIGH, turn: true },
  ]);
  front(m, A[3], A[4], [
    yard(),
    { x: [0, 3], floors: [1, 5], look: "plain", cap: HIGH },
    ...strips([3, 29], [0.3, 0.3]),
    pairs([29, 40.6], [1, 3], { cap: 2.2, bare: [0.3, 0.3] }),
  ]);
  front(m, A[4], A[5], [base(), blank([0, 13.79], [1, 3], 2.2, "cream")]);
  front(m, A[5], A[0], [
    base(),
    pairs([0, 11.5], [1, 3], { cap: 2.2, pitch: 2.77 }),
    pairs([11.5, 49.5], [1, 4], { pitch: 2.77 }),
    { x: [49.5, 53.7], floors: [1, 5], look: "top", cap: HIGH, pitch: 4 },
    {
      x: [11.5, 49.5],
      floors: [5, 5],
      look: "top",
      cap: HIGH,
      pitch: 2.77,
      turn: true,
    },
    { x: [53.7, 62.4], floors: [1, 5], look: "glazed" },
  ]);
  on(m, A[5], A[0], () => {
    for (const [x, w] of [
      [5, 2.4],
      [9, 1.2],
      [25.5, 1.4],
      [37, 1.6],
      [45, 2.6],
      [50.5, 1.8],
    ])
      m.box([x, -LIFT, 0], [w, 2.6, 0.06], paint("#33363b"));
  });
  // The roof slab reaches out over the glazed corner like a brim.
  const [r, l] = [along(A, 0, 12.7), along(A, 5, 53.7)];
  const brim: Point[] = [
    l,
    along(A, 5, 53.7, 0.9),
    [81.75, 10.35],
    along(A, 0, 12.7, 0.9),
    r,
    along(A, 0, 0),
  ];
  const [y0, y1] = [roofOf(5) + 0.1, roofOf(5) + HIGH + 0.25];
  m.tower(
    [
      { y: y0, p: brim },
      { y: y1, p: brim },
    ],
    GREY,
    null,
  );
  sheet(m, brim, y0, paint("#4a4d52"));
  sheet(m, brim, y1, paint("#c9c8c4"));
  const [road, inner, back, lane] = [
    along(A, 0, 39.4),
    along(A, 2, 30.8),
    along(A, 3, 29),
    along(A, 5, 11.5),
  ];
  const up = roofOf(5);
  const deck = roofOf(3);
  roof(m, [A[0], road, inner, A[3], back, lane], up, HIGH, WHITE);
  roof(m, [road, A[1], A[2], inner], deck, LOW, WHITE, TERRACE);
  roof(m, [back, A[4], A[5], lane], deck, 2.2, WHITE, TERRACE);
  front(m, road, inner, [blank([0, 13], [4, 5], HIGH)]);
  front(m, back, lane, [blank([0, 13.7], [4, 5], HIGH)]);

  // The high wall that carries the name; its roof lies deep behind it.
  const name = [
    along(A, 0, 11.8),
    along(A, 0, 23.4),
    along(A, 0, 23.4, -6.6),
    along(A, 0, 11.8, -6.6),
  ];
  m.tower(
    [
      { y: up, p: name },
      { y: up + 4.6, p: name },
    ],
    GREY,
    null,
  );
  roof(m, name, up + 2.6, 2, GREY);
  airHandlers(m, up);
  on(m, A[0], A[1], () => {
    const y = up - LIFT;
    m.box([32.2, y + 0.4, -4.3], [8.2, 2.5, 4.4], paint("#c5c7c4"));
    m.box([37.2, y, -9.2], [6.2, 3.4, 4], WHITE);
    m.fine = true;
    for (let i = 0; i <= 6; i++)
      m.box([28.3 + i * 1.3, y + 0.4, -2.05], [0.08, 2.5, 0.1], STEEL);
    for (const h of [0.4, 1.6, 2.8])
      m.box([32.2, y + h, -2.05], [8.2, 0.08, 0.12], STEEL);
    m.fine = false;
    pool(m, deck - LIFT, 44.3, 63.6, 1.3);
    // Stair tower and rooms at the far end of the deck.
    m.box([69.1, deck - LIFT, -2.4], [4.2, 3.8, 4.4], WHITE);
    m.box([67.4, deck - LIFT, -9.4], [7.2, 4.1, 6.4], WHITE);
    m.box([65.6, deck - LIFT, -3.2], [2.4, 1.6, 1], paint("#dcdcd6"));
  });
  // Planted terrace over the end of the lane wing.
  for (const x of [2, 4.4, 9])
    m.box([...lift(along(A, 5, x, -1.4), deck)], [1, 0.9, 1], paint("#8b7c69"));
}

/** The large machines and folded ducts on the roof behind the corner. */
function airHandlers(m: Model, y: number) {
  const turn = Math.atan2(A[5][1] - A[0][1], A[0][0] - A[5][0]);
  const [x, z] = along(A, 5, 47, -7.5);
  m.at(x, y, z, turn, () => {
    m.box([0, 0.3, 0], [4.6, 2.5, 2.4], paint("#dcdcd7"));
    m.box([-1.2, 2.8, 0], [2, 0.5, 1.6], DUCT);
    m.box([4.6, 1, -2.2], [6.4, 0.9, 1], DUCT, 0.35);
    m.box([5.6, 1.2, -3], [1, 0.9, 3.6], DUCT, -0.3);
    m.box([-5.4, 1, 1.4], [6.4, 0.9, 1], DUCT, -0.25);
    m.box([-1.4, 0.8, 3.8], [1, 0.9, 5.4], DUCT, 0.2);
    m.box([4.4, 0.2, 3.2], [2.2, 1.6, 1.6], STEEL);
    m.box([8, 0.2, 2.6], [1.8, 1.4, 1.6], paint("#d2d2cc"));
    m.fine = true;
    for (const [u, w] of [
      [3.6, 9],
      [6.6, 8],
      [9.4, 7],
    ]) {
      m.box([u, 1.5, 0.4], [0.9, 0.12, w], STEEL, 0.5);
      for (const s of [-1, 1])
        m.box([u + s * 1.4, 0, 0.4 + s * 2.6], [0.08, 1.5, 0.08], STEEL);
    }
    m.fine = false;
  });
  // Low walls that hide the smaller units, further down the wing.
  for (const [s, w] of [
    [16, 9],
    [22, 7],
  ]) {
    const [u, v] = along(A, 5, s, -8.4);
    m.box([u, y, v], [0.25, 2, w], GREY, turn);
  }
}

const lift = ([x, z]: Point, y: number): Vec => [x, y, z];

const DECKING = paint("#6d4a3a");
const WATER = tile("#1d6fd0", 0.9);

/** Rooftop pool with its timber deck, loungers and white pergola; the front
 * in hand runs along the pool. */
export function pool(
  m: Model,
  y: number,
  x0: number,
  x1: number,
  rise: number,
  /** The pool on E is seen from afar only and goes without its furniture. */
  furnished = true,
) {
  const mid = (x0 + x1) / 2;
  const long = x1 - x0;
  const top = y + rise;
  // Deck round the water; the parapet of the roof hides its outer face.
  m.box([mid, y, -9.3], [long + 5, rise, 6.6], DECKING);
  m.box([mid, y, -1], [long + 5, rise, 1.2], paint("#b7b8b4"));
  for (const x of [x0 - 1.25, x1 + 1.25])
    m.box([x, y, -3.8], [2.5, rise, 4.6], DECKING);
  m.box([mid, top - 0.12, -3.8], [long, 0.02, 4.5], WATER);
  m.box([mid, top + 0.02, -6.15], [long + 0.6, 0.03, 0.35], paint("#d6d5cf"));
  // Glass rail on the street side.
  m.box([mid, top + 0.05, -0.55], [long + 5, 1, 0.05], metal("#8fb3a8", 0.2));
  m.box([mid, top + 1.05, -0.55], [long + 5, 0.06, 0.09], STEEL);
  // White frame on slim posts with brown slats across it.
  const [p0, p1, z0, z1] = [x0 - 0.4, x1 + 1.4, -12.6, -6.6];
  const roofY = top + 3;
  for (const z of [z0 + 0.6, z1 - 0.6])
    m.box([(p0 + p1) / 2, roofY, z], [p1 - p0, 0.42, 1.2], WHITE);
  for (const x of [p0 + 0.6, p1 - 0.6])
    m.box([x, roofY + 0.005, (z0 + z1) / 2], [1.2, 0.41, 3.7], WHITE);
  m.box(
    [(p0 + p1) / 2, roofY + 0.1, (z0 + z1) / 2],
    [p1 - p0 - 2.2, 0.06, 3.7],
    paint("#5b4a48"),
  );
  for (let i = 0; i < 5; i++) {
    const x = p0 + 0.9 + ((p1 - p0 - 1.8) * i) / 4;
    for (const z of [z0 + 0.3, z1 - 0.3])
      m.box([x, top, z], [0.18, 3, 0.18], WHITE);
  }
  // Lamps under the frame.
  m.box([(p0 + p1) / 2, roofY - 0.04, z0 + 1.3], [long, 0.04, 0.12], GLOW);
  if (!furnished) return;
  m.fine = true;
  for (let i = 0; i < (p1 - p0 - 2.4) / 0.35; i++)
    m.box(
      [p0 + 1.3 + i * 0.35, roofY + 0.12, (z0 + z1) / 2],
      [0.09, 0.2, 3.6],
      paint("#77605c"),
    );
  for (let i = 0; i < 14; i++) {
    const x = x0 + 0.8 + i * 1.02;
    m.box([x, top + 0.3, -8.9], [0.62, 0.07, 1.3], LOUNGER);
    m.box([x, top + 0.34, -9.75], [0.62, 0.07, 0.8], LOUNGER, 0, 0.9);
  }
  m.fine = false;
}
const GLOW = lamp("#ffe3b4", 0.8);
const LOUNGER = paint("#7c7064");

/** Pergola over a roof terrace; the front in hand runs along it. */
function pergola(m: Model, y: number, x0: number, x1: number, z: number) {
  const mid = (x0 + x1) / 2;
  const w = x1 - x0;
  for (const s of [-1, 1]) {
    m.box([mid, y + 3, z + s * 2], [w, 0.42, 0.9], WHITE);
    m.box([mid + s * (w / 2 - 0.4), y + 3.005, z], [0.8, 0.41, 3.2], WHITE);
  }
  m.box([mid, y + 3.12, z], [w - 1.4, 0.08, 3.2], paint("#6a5552"));
  for (const x of [x0 + 0.3, mid, x1 - 0.3])
    for (const s of [-1, 1]) m.box([x, y, z + s * 2.2], [0.18, 3, 0.18], WHITE);
}

function blockB(m: Model) {
  front(m, B[0], B[1], [
    { floors: [0, 0], look: "street", foot: DECK },
    {
      x: [0, 22.9],
      floors: [1, 3],
      look: "pairs",
      paint: "cream",
      out: 0.25,
      cap: LOW - 0.2,
      pitch: 2.75,
    },
    {
      x: [22.9, 27.4],
      floors: [2, 3],
      look: "pairs",
      paint: "cream",
      out: 0.25,
      pitch: 2.2,
    },
    blank([22.9, 27.4], [1, 1], 0, "dark"),
    blank([22.9, 27.4], [4, 5], HIGH),
    ...strips([27.4, 39.3], [0.1, 0.1]),
    blank([39.3, 40.66], [1, 5], HIGH),
  ]);
  on(m, B[0], B[1], () => screen(m, [9.9, 22.8], [5.9, 14.4], 0.95));
  front(m, B[1], B[2], [base(), ...strips([1.5, -1.5]), ...ends(1.5)]);
  front(m, B[2], B[3], [
    yard([0, -7]),
    ...strips([1.5, -6]),
    blank([0, 1.5], [1, 5], HIGH),
    { x: [-6, END], floors: [1, 5], look: "glazed", cap: HIGH },
  ]);
  front(m, B[3], B[4], [
    yard([8, END]),
    { x: [0, 7], floors: [1, 5], look: "glazed", cap: HIGH },
    ...strips([7, -1]),
    blank([-1, END], [1, 5], HIGH),
  ]);
  corner(m, B[3], along(B, 2, -7), along(B, 3, 8));
  front(m, B[4], B[5], [
    base(),
    { x: [0, 6], floors: [1, 5], look: "top", cap: HIGH, pitch: 4, turn: true },
    {
      x: [6, 8.4],
      floors: [1, 5],
      look: "rows",
      paint: "white",
      pitch: 2.4,
      wide: 1.7,
      cap: 0.6,
    },
    blank([8.4, END], [1, 5], HIGH + 1),
  ]);
  front(m, B[5], B[6], [yard(), ...strips([0.6, -0.6]), ...ends(0.6)]);
  front(m, B[6], B[7], [yard(), ...strips([0.6, -0.6]), ...ends(0.6)]);
  front(m, B[7], B[8], [
    yard([0, -3.4]),
    base([-3.4, END]),
    {
      x: [0, -3.4],
      floors: [1, 4],
      look: "pairs",
      paint: "cream",
      out: 0.25,
    },
    { x: [0, 8], floors: [5, 5], look: "top", cap: HIGH },
    blank([8, -3.4], [5, 5], HIGH, "dark"),
    blank([-3.4, END], [1, 5], HIGH),
  ]);
  // Open terrace on the top floor of the courtyard's back wall.
  on(m, B[7], B[8], (long) => {
    m.box([(4.6 + long) / 2, 17.2, 0.02], [long - 11.6, 2.4, 0.06], FRAME);
    m.box([(4.6 + long) / 2, 19.6, 0.4], [long - 11, 0.2, 0.9], WHITE);
    m.box(
      [(4.6 + long) / 2, 17.1, 0.2],
      [long - 11.6, 1, 0.05],
      metal("#7f9c96", 0.2),
    );
  });
  front(m, B[8], B[9], [
    yard(),
    rows([0, 13], 5),
    rows([13, 31], 3, LOW),
    blank([31, END], [1, 3], 3),
  ]);
  front(m, B[9], B[0], [
    base(undefined, "white"),
    blank([0, 12.5], [1, 3], LOW, "white"),
  ]);
  const [road, inner] = [along(B, 0, 22.9), along(B, 8, 13)];
  roof(
    m,
    [road, B[1], B[2], B[3], B[4], B[5], B[6], B[7], B[8], inner],
    roofOf(5),
    HIGH,
    WHITE,
  );
  roof(m, [B[0], road, inner, B[9]], roofOf(3), LOW, WHITE, TERRACE);
  front(m, inner, road, [blank([0, 13.4], [4, 5], HIGH)]);
  on(m, B[0], B[1], () => {
    pergola(m, roofOf(3) - LIFT, 1.5, 15, -8.6);
    hedge(m, [2, 17], roofOf(3) - LIFT, -5.2);
    m.box([19.4, roofOf(3) - LIFT, -7.5], [6.6, 7, 9], GREY);
  });
}

/** Grey stretches at both ends of a cream front. */
const ends = (w: number): Zone[] => [
  blank([0, w], [1, 5], HIGH),
  blank([-w, END], [1, 5], HIGH),
];

/** Climbers on a black trellis along a terrace. */
function hedge(m: Model, [x0, x1]: [number, number], y: number, z: number) {
  m.box([(x0 + x1) / 2, y, z], [x1 - x0, 1.9, 0.35], LEAVES);
  m.fine = true;
  for (let x = x0; x <= x1; x += 2.5)
    m.box([x, y, z + 0.2], [0.08, 2.2, 0.08], FRAME);
  m.fine = false;
}
const LEAVES: Finish = {
  color: [62, 96, 46, 7],
  tint: [62, 96, 46, 0],
  grid: [0, 0, 0, 0],
};

/** Lit hall under a glazed corner that stands on one round column. */
function corner(m: Model, at: Point, left: Point, right: Point) {
  const mid: Point = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2];
  front(m, left, right, [{ floors: [0, 0], look: "street", foot: DECK }]);
  const soffit = roofOf(0) + 0.02;
  sheet(m, [at, right, left], soffit, paint("#d2cfc6", 0.7));
  const k = 0.68;
  m.add(
    new THREE.CylinderGeometry(0.38, 0.38, soffit - DECK, 16).translate(
      mid[0] + (at[0] - mid[0]) * k,
      (soffit + DECK) / 2,
      mid[1] + (at[1] - mid[1]) * k,
    ),
    paint("#b9b7b0", 0.3),
  );
}

function blockC(m: Model) {
  front(m, C[0], C[1], [
    base([0, 7.5], "white"),
    yard([7.5, END]),
    { x: [0, 5.6], floors: [1, 5], look: "glazed", cap: HIGH },
    rows([5.6, -3.5]),
    blank([-3.5, -2.3], [1, 5], HIGH, "dark"),
    blank([-2.3, END], [1, 5], HIGH, "white"),
  ]);
  front(m, C[1], C[2], [yard(), rows([0, END])]);
  front(m, C[2], C[3], [
    base(),
    rows([0, 23.8], 5, HIGH),
    rows([23.8, END], 3, 2.2),
  ]);
  front(m, C[3], C[4], [base(), blank([0, 13.3], [1, 3], 2.2, "white")]);
  front(m, C[4], C[5], [yard(), rows([0, 10.4], 3, 2.2), rows([10.4, END], 5)]);
  front(m, C[5], C[6], [
    yard(),
    rows([0, -4], 4, 0),
    rows([8.7, -4], 5),
    blank([0, 8.7], [5, 5], HIGH, "white"),
    { x: [-4, END], floors: [1, 5], look: "top", cap: HIGH, pitch: 4 },
  ]);
  on(m, C[5], C[6], () => {
    m.box([5.6, 17.3, 0.02], [6, 2.4, 0.06], FRAME);
    m.box([5.6, 17.3, 0.12], [6, 0.9, 0.05], metal("#7f9c96", 0.2));
  });
  front(m, C[6], C[7], [yard(), rows()]);
  front(m, C[7], C[8], [
    yard(),
    blank([0, 2.2], [1, 5], HIGH, "white"),
    rows([2.2, END], 3, LOW + 0.8),
  ]);
  front(m, C[8], C[9], [
    base(undefined, "white"),
    blank([0, 12.3], [1, 3], LOW + 0.8, "white"),
  ]);
  front(m, C[9], C[0], [
    yard([0, 17.5]),
    base([17.5, END], "white"),
    rows([0, 10.5], 3, LOW + 0.8),
    rows([10.5, 20.7], 5),
    { x: [20.7, END], floors: [1, 5], look: "glazed", cap: HIGH },
  ]);
  const [face, lane, court] = [
    along(C, 9, 10.5),
    along(C, 2, 23.8),
    along(C, 4, 10.4),
  ];
  const low = along(C, 7, 2.2);
  roof(
    m,
    [C[0], C[1], C[2], lane, court, C[5], C[6], C[7], low, face],
    roofOf(5),
    HIGH,
    WHITE,
  );
  roof(m, [lane, C[3], C[4], court], roofOf(3), 2.2, WHITE, TERRACE);
  roof(m, [face, low, C[8], C[9]], roofOf(3), LOW + 0.8, WHITE, TERRACE);
  front(m, lane, court, [
    blank([0, 7.4], [4, 5], HIGH, "white"),
    blank([7.4, 13.3], [4, 5], HIGH),
  ]);
  front(m, low, face, [blank([0, 12.3], [4, 5], HIGH, "white")]);
  on(m, C[9], C[0], () => {
    const y = roofOf(3) - LIFT;
    hedge(m, [1, 9.6], y, -3);
    pergola(m, y, 1, 9.8, -8);
  });
  for (const [x, z] of [
    [26, -1.4],
    [29.5, -1.2],
    [32, -1.6],
  ])
    m.box([...lift(along(C, 2, x, z), roofOf(3))], [1, 0.9, 1], LEAVES);
}

/** Blocks further back: full height all round. */
function simple(m: Model, ring: Point[], fronts: Zone[][], wall = WHITE) {
  fronts.forEach((zones, i) => {
    front(m, ring[i], ring[(i + 1) % ring.length], zones);
  });
  roof(m, ring, roofOf(5), HIGH, wall);
}

function rest(m: Model) {
  const grey = (first: Zone) => [first, ...strips([0.8, -0.8]), ...ends(0.8)];
  const pale = (first: Zone) => [first, rows([0, END])];
  const end = (color: Paint, cap = HIGH): Zone[] => [
    base(),
    blank([0, END], [1, 5], cap, color),
  ];
  simple(m, D, [
    [base(), ...tall(4)],
    [
      yard(),
      { ...rows([2, -2], 4, 0), paint: "cream", out: 0.2 },
      { x: [2, -2], floors: [5, 5], look: "top", cap: HIGH },
      ...ends(2),
    ],
    grey(yard()),
    end("grey", HIGH + 1),
    grey(base()),
    [
      base(),
      ...strips([0.8, -3.6]),
      ...ends(0.8),
      blank([-3.6, -0.8], [1, 5], HIGH),
    ],
  ]);
  simple(m, E, [
    grey(yard()),
    end("cream"),
    grey(yard()),
    grey(yard()),
    [base(), { floors: [1, 5], look: "top", cap: HIGH + 2.6, pitch: 5 }],
    grey(yard()),
  ]);
  // Louvred doors of plant rooms and stores along the lane.
  for (const [ring, side, from, to] of [
    [B, 1, 6, 42],
    [C, 2, 4, 32],
    [D, 4, 5, 41],
    [D, 5, 6, 30],
    [F, 0, 7, 54],
    [G, 5, 6, 40],
  ] as [Point[], number, number, number][])
    on(m, ring[side], ring[(side + 1) % ring.length], () => {
      for (let x = from, i = 0; x < to; x += 7.5 + ((i * 5) % 4), i++)
        m.box(
          [x, i % 3 === 2 ? 2 : -LIFT, 0],
          i % 3 === 2 ? [1.6, 0.6, 0.06] : [1.3 + (i % 2) * 1.3, 2.6, 0.06],
          paint("#33363b"),
        );
    });
  // The end of E towards the lane rises above its neighbours.
  const tower = [E[4], E[5], along(E, 5, 4.6), along(E, 3, -4.6)];
  m.tower(
    [
      { y: roofOf(5), p: tower },
      { y: roofOf(5) + HIGH + 2.6, p: tower },
    ],
    GREY,
    ROOF,
  );
  on(m, E[5], E[0], () => pool(m, roofOf(5) - LIFT, 9.5, 27, 0.9, false));
  simple(m, F, [
    pale(base()),
    end("white"),
    pale(yard()),
    pale(yard()),
    end("white"),
    [yard(), blank([0, 4], [1, 5], HIGH), rows([4, END])],
  ]);
  simple(m, G, [
    end("grey"),
    [yard(), blank([0, END], [1, 5], HIGH)],
    grey(yard()),
    grey(yard()),
    end("cream"),
    grey(base()),
    grey(yard()),
    grey(yard()),
  ]);
}
/** One upright row of windows in a blank end. */
const tall = (pitch: number): Zone[] => [
  { floors: [1, 5], look: "top", cap: HIGH, pitch, bare: [4, 4] },
];

/** Plant on the roofs: stair heads, air handling units, ducts and frames. */
function plant(m: Model) {
  const y = roofOf(5);
  // From, to: the middle line of a wing; boxes repeat along it.
  const wings: [Point, Point, number][] = [
    [along(A, 5, 15, -6.8), along(A, 5, 50, -6.8), 1],
    [along(B, 1, 5, -6.5), along(B, 1, 38, -6.5), 2],
    [along(B, 3, 9, -6.5), along(B, 3, 32, -6.5), 3],
    [along(B, 2, 6, -6.5), along(B, 2, 38, -6.5), 4],
    [along(C, 0, 7, -6), along(C, 0, 44, -6), 5],
    [along(C, 1, 6, -6), along(C, 1, 40, -6), 6],
    [along(C, 2, 4, -6), along(C, 2, 20, -6), 7],
    [along(D, 4, 5, -6), along(D, 4, 40, -6), 8],
    [along(D, 5, 6, -6), along(D, 5, 28, -6), 9],
    [along(E, 0, 6, -6), along(E, 0, 36, -6), 10],
    [along(F, 0, 5, -6), along(F, 0, 54, -6), 11],
    [along(F, 5, 5, -6), along(F, 5, 40, -6), 12],
    [along(G, 5, 5, -6), along(G, 5, 38, -6), 13],
    [along(G, 6, 6, -6), along(G, 6, 34, -6), 14],
  ];
  for (const [a, b, seed] of wings) {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    m.at(a[0], y, a[1], turn, () => {
      // A duct runs along the wing and bends once around a stair head.
      const s = (seed * 0.37) % 1;
      const k = long * (0.35 + 0.3 * s);
      m.box([k, 0, 0.5], [4.6, 3.1, 4], seed % 3 ? WHITE : GREY);
      m.box([k / 2 - 1.4, 0.5, 2.6], [k - 1, 0.8, 1], DUCT);
      m.box([(k + long) / 2 + 1.6, 0.5, -2.2], [long - k - 2, 0.8, 1], DUCT);
      for (let i = 0; i < long / 5; i++) {
        const x = 1.2 + i * 5;
        if (Math.abs(x - k) < 4) continue;
        const w = 1.6 + ((i * 7 + seed * 3) % 5) * 0.35;
        m.box(
          [x, 0.15, ((i + seed) % 3) * 1.8 - 2.6],
          [w, 1.1 + (i % 3) * 0.35, 1.5],
          (i + seed) % 2 ? paint("#d2d2cc") : STEEL,
        );
      }
      // Galvanised frames that carry pipes across the roof.
      m.fine = true;
      for (let i = 0; i < long / 4; i++) {
        const x = 2.5 + i * 4;
        if (Math.abs(x - k) < 3) continue;
        for (const z of [-4.3, 4.3]) m.blade([x, 0, z], 0.08, 1.4, turn, STEEL);
        m.box([x, 1.4, 0], [0.08, 0.08, 8.6], STEEL);
      }
      for (const z of [-4.3, 0, 4.3])
        m.box([long / 2, 1.42, z], [long, 0.07, 0.07], STEEL);
      m.fine = false;
    });
  }
  // Pressure tanks beside the lane.
  for (const x of [13.5, 16.2, 18.9])
    m.add(
      new THREE.CapsuleGeometry(0.8, 0.7, 4, 10)
        .rotateZ(Math.PI / 2)
        .translate(...lift(along(A, 5, x, -2.2), y + 1.2)),
      paint("#d9dad6"),
    );
}

export function blocks(m: Model) {
  blockA(m);
  blockB(m);
  blockC(m);
  rest(m);
  plant(m);
}
