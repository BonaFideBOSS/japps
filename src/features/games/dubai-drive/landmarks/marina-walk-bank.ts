// Both banks of Dubai Marina, cut into cells of 52 metres: paving, quay wall,
// railing, lamps, benches, bins and hedges.
import * as THREE from "three";
import { fading } from "../layers";
import { Model, type Vec } from "./coat";
import type { Point } from "./kit";
import {
  banners,
  bench,
  bin,
  type Frame,
  handrail,
  LEVEL,
  lampPost,
  loft,
  post,
  type Quay,
  railFar,
  railNear,
  round,
} from "./marina-walk-kit";
import {
  clipped,
  deck,
  dress,
  flags,
  led,
  walkSkin,
  wall,
  wrapped,
} from "./marina-walk-skin";

export const CELL = 52;
/** Metres up to which the railing and the furniture show, and the fine work. */
const [SEEN, CLOSE] = [420, 120];
const POSTS = 27;

const DECK = deck();
const PLANKS = deck(1);
const TERRACE = flags("#978e80", "#5d564c", 0.6, 0.4, 0.3);
/** Rough blocks of cream stone. */
const STONE = flags("#b9a688", "#6f6250", 0.42, 0.11, 0.3);
const HEDGE = clipped("#50682c");
const TOP = clipped("#5e7631");

const GLOW = led("#5a35ff", 9);

/** Style of the paving at a place on a bank. */
type Style = (s: number) => number;

const LANE = 10.4;

/** What lies on the ground: the bands along the water, then a terrace. */
function floor(m: Model, frames: Frame[], o: Point, style: number) {
  const inner = (f: Frame) => Math.min(f.room, LANE);
  const y = (f: Frame, d: number) => {
    const [a, b, c] = f.rise;
    const k = Math.min(Math.max((d - 1.5) / 8.9, 0), 1);
    const far = f.room > LANE ? Math.max((d - LANE) / (f.room - LANE), 0) : 0;
    return (b - a) * k + (c - b) * Math.min(far * 2, 1);
  };
  const finish = style ? PLANKS : DECK;
  loft(
    m,
    frames,
    o,
    (f) =>
      [0.02, 1.5, Math.min(5.2, inner(f)), inner(f)].map(
        (d): Point => [d, y(f, d)],
      ),
    finish,
  );
  if (frames.some((f) => f.room > LANE + 0.3))
    loft(
      m,
      frames,
      o,
      (f) => {
        const mid = LANE + (f.room - LANE) / 2;
        return [LANE, mid, Math.max(f.room, LANE + 0.01)].map(
          (d): Point => [d, y(f, d) - (d === LANE ? 0 : 0.002)],
        );
      },
      style ? PLANKS : TERRACE,
    );
  // Down to the ground behind.
  loft(
    m,
    frames,
    o,
    (f) => {
      const d = Math.max(f.room, 1.6);
      return [
        [d, y(f, d)],
        [d + 0.25, y(f, d) - 0.12],
        [d + 0.3, y(f, d) - 1.6],
      ];
    },
    STONE,
  );
}

/** From below the water to the edge of the paving. */
const FACE: Point[] = [
  [0.1, -2.1],
  [0.1, -0.6],
  [-0.06, -0.6],
  [-0.06, -0.1],
  [-0.04, -0.03],
  [0.02, 0],
];

/** A clipped hedge with a kerb of stone, in a bed along the lane. */
function hedge(m: Model, frames: Frame[], o: Point) {
  const y = (f: Frame) => f.rise[1] - f.rise[0];
  const side = (list: Point[]) => (f: Frame) =>
    list.map(([d, h]): Point => [d, h + y(f)]);
  loft(
    m,
    frames,
    o,
    side([
      [LANE + 0.14, 0],
      [LANE + 0.14, 0.14],
      [LANE + 0.28, 0.14],
    ]),
    STONE,
  );
  loft(
    m,
    frames,
    o,
    side([
      [LANE + 0.26, 0.05],
      [LANE + 0.24, 0.62],
      [LANE + 0.34, 0.72],
    ]),
    HEDGE,
  );
  loft(
    m,
    frames,
    o,
    side([
      [LANE + 0.34, 0.72],
      [LANE + 1.28, 0.74],
    ]),
    TOP,
  );
  loft(
    m,
    frames,
    o,
    side([
      [LANE + 1.28, 0.74],
      [LANE + 1.38, 0.62],
      [LANE + 1.36, 0],
    ]),
    HEDGE,
  );
  for (const f of [frames[0], frames[frames.length - 1]]) {
    const turn = Math.atan2(-f.left[1], f.left[0]);
    const d = LANE + 0.81;
    m.box(
      [
        f.x + f.left[0] * d - o[0],
        LEVEL + f.rise[1],
        f.z + f.left[1] * d - o[1],
      ],
      [1.1, 0.7, 0.08],
      HEDGE,
      turn,
    );
  }
}

export interface Cell {
  quay: Quay;
  from: number;
  to: number;
  /** Stretches where something else stands, in metres along the bank. */
  bare?: number[][];
  /** Gaps in the railing, where a gangway leaves the walk. */
  gates?: number[];
  style?: Style;
}

const inside = (s: number, list: number[][] = [], more = 0) =>
  list.some(([a, b]) => s > a - more && s < b + more);

/** Paving, wall and hedges of a stretch, always there. */
function ground(
  m: Model,
  { quay, from, to, style, bare, gates }: Cell,
  o: Point,
) {
  // The stone changes only at the end of a piece.
  for (let s = from; s < to - 0.01; s += CELL / 4) {
    const end = Math.min(s + CELL / 4, to);
    floor(m, quay.span(s, end), o, style?.(s) ?? 0);
  }
  loft(m, quay.span(from, to), o, FACE, wall);
  for (const [a, b] of parts(from, to, gates)) handrail(m, quay.span(a, b), o);
  const wide = bare?.filter(([a, b]) => b - a > 30);
  for (const [a, b] of quay.bank.beds) {
    if (a < from || a >= to || inside((a + b) / 2, wide, 4)) continue;
    hedge(m, quay.span(a, b), o);
  }
}

/** Splits a stretch where the railing is open. */
function parts(from: number, to: number, gates: number[] = []) {
  const list: Point[] = [];
  let at = from;
  for (const g of [...gates].sort((a, b) => a - b)) {
    if (g < from - 1 || g > to + 1) continue;
    if (g - 0.75 > at) list.push([at, g - 0.75]);
    at = g + 0.75;
  }
  if (to > at) list.push([at, to]);
  return list;
}

const shapes: Record<string, THREE.BufferGeometry> = {};
/** The posts of a cell: one shape, set up in many places. */
function posts({ quay, from, to, gates }: Cell, o: Point, far: boolean) {
  const key = far ? "far" : "near";
  if (!shapes[key]) {
    const m = new Model();
    post(m, far);
    shapes[key] = (m.build().children[0] as THREE.Mesh).geometry;
  }
  const at: THREE.Matrix4[] = [];
  for (let i = 0; i < POSTS; i++) {
    const s = from + ((i + 0.5) * CELL) / POSTS;
    if (s > to || gates?.some((g) => Math.abs(g - s) < 0.8)) continue;
    const { x, z, left, rise } = quay.at(s);
    at.push(
      new THREE.Matrix4()
        .makeRotationY(Math.atan2(-left[1], left[0]))
        .setPosition(x - o[0], LEVEL + rise[0], z - o[1]),
    );
  }
  const mesh = new THREE.InstancedMesh(shapes[key], walkSkin(), at.length);
  at.forEach((m, i) => {
    mesh.setMatrixAt(i, m);
  });
  return mesh;
}

function furnish(near: Model, cell: Cell, o: Point) {
  const { quay, from, to, bare, gates } = cell;
  const mid = new Model(SEEN);
  mid.fine = true;
  near.fine = true;
  for (const [a, b] of parts(from, to, gates)) {
    const frames = quay.span(a, b);
    railFar(mid, frames, o);
    railNear(near, frames, o);
  }
  for (const s of [from + 13, from + 39]) {
    const f = quay.at(s);
    if (s > to || f.room < 5.4 || inside(s, quay.bank.under, 1)) continue;
    const put = (along: number, d: number): Vec => {
      const g = quay.at(s + along);
      return [
        g.x + g.left[0] * d - o[0],
        LEVEL + g.rise[1],
        g.z + g.left[1] * d - o[1],
      ];
    };
    lampPost(mid, put(0, 5.2));
    if (s % 52 < 26) {
      const [x, y, z] = put(0, 5.2);
      banners(near, x, y, z, Math.atan2(-f.left[1], f.left[0]));
    }
    if (inside(s, bare)) continue;
    // Looking at the water: local z runs from the land to the quay.
    const turn = Math.atan2(-f.left[0], -f.left[1]);
    for (const e of [-1.25, 1.25]) {
      const [x, y, z] = put(e, 5.25);
      bench(near, x, y, z, turn);
    }
    bin(near, put(2.75, 5.2));
  }
  // Violet lights sunk into the paving below the bridges.
  for (const [a, b] of quay.bank.under)
    for (let s = Math.max(a + 2, from); s < Math.min(b, to); s += 3.4)
      for (const d of [0.75, 5.2]) {
        const g = quay.at(s);
        const l = Math.hypot(...g.left) || 1;
        const [x, z] = [0, 1].map((k) => (g.left[k] / l) * d);
        round(
          mid,
          [g.x + x - o[0], LEVEL + g.rise[0], g.z + z - o[1]],
          [
            [0.16, 0.004],
            [0.12, 0.02],
            [0.001, 0.022],
          ],
          GLOW,
          10,
        );
      }
  return mid;
}

/** String lights on the trunks of the palms that the map plants in the beds. */
function strings(m: Model, { quay, from, to }: Cell, o: Point) {
  for (const [s, x, z] of quay.palms)
    if (s >= from && s < to)
      round(
        m,
        [x - o[0], LEVEL + quay.at(s).rise[1], z - o[1]],
        [
          [0.34, 0.1],
          [0.31, 3],
          [0.35, 5.9],
        ],
        wrapped,
        8,
      );
}

/** Paving, walls and hedges of several cells; `o` is their middle. */
export function pavement(cells: Cell[], o: Point) {
  const far = new Model();
  for (const cell of cells) {
    ground(far, cell, o);
    strings(far, cell, o);
  }
  return dress(far.build());
}

/** Railing and furniture of several cells, each with its own distances. */
export function fittings(cells: Cell[], o: Point) {
  const group = new THREE.Group();
  for (const cell of cells) {
    const f = cell.quay.at((cell.from + cell.to) / 2);
    const here: Point = [f.x, f.z];
    const near = new Model(CLOSE);
    const mid = furnish(near, cell, here);
    const made = [...mid.build().children, ...near.build().children];
    for (const far of [true, false])
      made.push(fading(posts(cell, here, far), far ? SEEN : CLOSE));
    for (const lod of made) {
      // Distances count from the middle of the cell.
      lod.position.set(here[0] - o[0], 0, here[1] - o[1]);
      group.add(lod);
    }
  }
  return dress(group);
}
