// Ways across the tracks at the ends of the tram stops: broad yellow stripes on
// dark blocks, white lines where people wait, red fields that forbid to walk on
// along the rails. Words in Arabic and English lie on the ground.
import * as THREE from "three";
import { Model, paint } from "./coat";
import type { Point } from "./kit";
import { Street } from "./street-kit";
import { letters } from "./street-signs";

const YELLOW = paint("#e2c128", 0.2);
const BLOCKS = paint("#4c4b49");
const RED = paint("#b2302b", 0.14);
const WHITE = paint("#eceae3", 0.18);

/** Metres along the track: the crossing itself, a red field beside it. */
const [LONG, FIELD] = [4, 2.6];

/** One crossing round x; it runs from z0 to z1 at the height y. */
export function crossing(m: Model, x: number, [z0, z1]: Point, y: number) {
  const slab = (
    [a, b]: Point,
    [c, d]: Point,
    up: number,
    f: ReturnType<typeof paint>,
  ) =>
    m.box([(a + b) / 2, y - 0.12, (c + d) / 2], [b - a, 0.12 + up, d - c], f);
  const h = LONG / 2;
  const n = Math.max(1, Math.round((z1 - z0) / 1.1));
  const w = (z1 - z0) / n;
  slab([x - h, x + h], [z0, z1], 0.012, BLOCKS);
  for (let i = 0; i < n; i++)
    slab(
      [x - h, x + h],
      [z0 + (i + 0.27) * w, z0 + (i + 0.73) * w],
      0.026,
      YELLOW,
    );
  for (const [z, e] of [
    [z0, -1],
    [z1, 1],
  ]) {
    const edge = (a: number, b: number): Point =>
      e > 0 ? [z + a, z + b] : [z - b, z - a];
    slab([x - h, x + h], edge(0, 0.55), 0.02, WHITE);
    slab([x - h, x + h], edge(0.55, 0.75), 0.02, RED);
  }
  for (const e of [-1, 1])
    slab(
      e > 0 ? [x + h, x + h + FIELD] : [x - h - FIELD, x - h],
      [z0, z1],
      0.02,
      RED,
    );
}

/**
 * Words of several crossings for whoever looks north in their own axes, and
 * the same turned round for whoever comes from the other side.
 */
export function crossingWords(xs: number[], [z0, z1]: Point, y: number) {
  const m = new Street(70);
  const color = "#f4f2ec";
  const wide = Math.min(z1 - z0 - 0.4, 5);
  // The plate is laid down later: what is up here points away from the reader.
  for (const x of xs) {
    letters(m, "STOP HERE   قف هنا", [x, -z1 - 0.28, 0], 0, {
      high: 0.26,
      wide: 3.4,
      font: "bold",
      color: "#b2302b",
    });
    const field = x - LONG / 2 - FIELD / 2;
    const mid = -(z0 + z1) / 2;
    letters(m, "NO ENTRY", [field + 0.62, mid, 0], 0, {
      high: 0.62,
      wide,
      font: "bold",
      color,
      up: 1,
    });
    letters(m, "ممنوع الدخول", [field - 0.62, mid, 0], 0, {
      high: 0.62,
      wide,
      font: "bold",
      color,
      up: 1,
    });
  }
  const flat = m.build();
  flat.rotation.x = -Math.PI / 2;
  flat.position.y = y + 0.032;
  return flat;
}

/** Middle between two shelters, turn along the track, metres between them. */
const STOPS: [
  name: string,
  x: number,
  z: number,
  turn: number,
  apart: number,
][] = [
  ["Palm Jumeirah", -11968.95, 10946.15, 0.84, 9.5],
  ["Dubai Media City", -12345.2, 11364.84, 0.85, 10.5],
  ["Mina Seyahi", -12686.94, 11744.92, 0.862, 9.1],
  ["Marina Towers", -12543.32, 12229.2, 2.11, 10.9],
  ["Dubai Marina", -12854.58, 12878.94, 0.742, 9.2],
  ["Knowledge Village", -11372.24, 10286.63, 0.862, 11.8],
  ["Al Sufouh", -11018.32, 9858.83, 0.862, 10.4],
];
/** Metres from the middle of a stop to its crossings, beyond the ramps. */
const END = 33.6;

export const tramCrossings = STOPS.map(([name, x, z, turn, apart]) => ({
  name: `Tram crossings of ${name}`,
  at: [x, z] as Point,
  build: () => {
    const group = new THREE.Group();
    const m = new Model(260);
    const half = apart / 2 - 2.1;
    const across: Point = [-half, half];
    for (const e of [-END, END]) crossing(m, e, across, 0.05);
    group.add(m.build());
    for (const round of [0, Math.PI]) {
      const side = new THREE.Group();
      side.add(crossingWords([-END, END], across, 0.05));
      side.rotation.y = round;
      group.add(side);
    }
    group.rotation.y = turn;
    const all = new THREE.Group();
    all.add(group);
    return all;
  },
}));
