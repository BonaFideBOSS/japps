// Blocks 1 to 12 of Dubai International Academic City: rendered walls with
// punched windows, battlements, stair towers and the gate of block 10.
// After photographs of 2019 to 2024 and an aerial picture.
import {
  CREAM,
  DIM,
  GLASS,
  IRON,
  PLANT,
  ROOF,
  SOLAR,
  stand,
  TEAL,
  WHITE,
} from "./academic-core-kit";
import {
  dome,
  type Finish,
  facade,
  finned,
  lamp,
  type Model,
  oval,
  paint,
  turned,
  weave,
} from "./coat";
import type { Point } from "./kit";

/** Metres from floor to floor, measured on the front of block 10. */
const STOREY = 4.5;
/** Height of the plain wall above the last floor. */
const PARAPET = 1.9;
const RAIL = weave("#33353a", "#8a8f90", 0.32);
const windows = (wall: string, pane: number, band = 0.42, pier = 0.4) =>
  facade(wall, GLASS, { pane, storey: STOREY, band, pier, depth: 0.28 });
const [PLASTER, STONE] = ["#e9e3d6", "#cdc1ae"];
const BLUE = facade("#c9c6bd", "#1f5f8f", {
  pane: 1.15,
  storey: 1.35,
  band: 0.05,
  pier: 0.06,
  depth: 0.08,
});
const DEEP = finned("#6f8a82", "#2d6a5e", 0.62, 1.1);
const WARM = lamp("#d0ad7e", 0.55);
const STAR = paint("#e6e2d8", 0.3);
const VOID = paint("#4c4a48");

/** Upright sheet at depth z, from x0 to x1. */
const wall = (
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  finish: Finish,
) =>
  m.sheet(1, 1, (u, v) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z], finish);

/** A slab in front of a wall: its face, both ends and its top. */
function slab(
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  face: Finish,
  edge: Finish,
  back = 0,
) {
  wall(m, [x0, x1], [y0, y1], z, face);
  for (const x of [x0, x1])
    m.sheet(
      1,
      1,
      (u, v) => [x, y0 + (y1 - y0) * v, back + (z - back) * u],
      edge,
    );
  m.sheet(
    1,
    1,
    (u, v) => [x0 + (x1 - x0) * u, y1, back + (z - back) * v],
    edge,
  );
}

/** White panel with an eight-pointed star of bars, `s` metres square. */
function star(m: Model, [x, y, z]: [number, number, number], s: number) {
  const h = s / 2;
  wall(m, [x - h, x + h], [y - h, y + h], z, VOID);
  const t = s * 0.09;
  const bar = (a: number, long: number, dx = 0, dy = 0) => {
    const [c, k] = [Math.cos(a), Math.sin(a)];
    m.sheet(
      1,
      1,
      (u, v) => {
        const [p, q] = [(u - 0.5) * long, (v - 0.5) * t];
        return [x + dx + p * c - q * k, y + dy + p * k + q * c, z + 0.06];
      },
      STAR,
    );
  };
  for (let i = 0; i < 4; i++)
    bar((i * Math.PI) / 4, i % 2 ? s * 1.34 : s * 0.98);
  for (const e of [-1, 1]) {
    bar(0, s, 0, e * h);
    bar(Math.PI / 2, s, e * h, 0);
  }
}

/** Window with a round or pointed head. */
function lancet(
  m: Model,
  [x, y0, y1]: [number, number, number],
  wide: number,
  z: number,
  finish: Finish,
  point = 1.25,
) {
  const r = wide / 2;
  const top = y1 - r * point;
  wall(m, [x - r, x + r], [y0, top], z, finish);
  m.sheet(
    8,
    1,
    (u, v) => {
      const a = Math.PI * (1 - u);
      return [
        x + Math.cos(a) * r,
        top + Math.sin(a) ** (1 / point) * r * point * v,
        z,
      ];
    },
    finish,
    [wide, r * point],
  );
}

/** One side of a block, `long` metres, facing +z at z = 0. */
function side(
  m: Model,
  long: number,
  floors: number,
  { bay = true, rails = 1 }: { bay?: boolean; rails?: number } = {},
) {
  const h = floors * STOREY;
  const half = long / 2;
  const count = Math.round(long / 3.9);
  const pane = long / count;
  wall(
    m,
    [-half, half],
    [0, STOREY],
    0,
    facade(STONE, GLASS, {
      pane: pane * 1.0,
      storey: STOREY,
      band: 0.1,
      pier: 0.24,
      depth: 0.3,
    }),
  );
  wall(m, [-half, half], [STOREY, h], 0, windows(PLASTER, pane));
  // The lower storeys stand forward as a base of darker render.
  const low = Math.min(floors > 5 ? 3 : 2, floors - 1) * STOREY;
  const wing = Math.floor((half - 6.2) / pane) * pane;
  const inset = floors > 4 ? pane : 0;
  for (const s of [-1, 1])
    slab(
      m,
      s < 0 ? [-half + inset, -half + wing] : [half - wing, half - inset],
      [STOREY, low + 0.4],
      0.35,
      windows(STONE, pane),
      CREAM,
    );
  if (bay) {
    slab(
      m,
      [-5.8, 5.8],
      [0, h + PARAPET + 1.1],
      1,
      windows(PLASTER, 5.8, 0.4, 0.2),
      WHITE,
    );
    slab(
      m,
      [-6.1, 6.1],
      [0, low + STOREY * 0.6],
      1.25,
      windows(STONE, 6.1, 0.36, 0.22),
      CREAM,
    );
    wall(m, [-5.8, 5.8], [h, h + PARAPET + 1.1], 1.02, WHITE);
  }
  m.box([0, STOREY - 0.2, 0.1], [long + 0.1, 0.55, 0.62], TEAL);
  if (bay) m.box([0, STOREY - 0.2, 1.2], [12.3, 0.55, 0.3], TEAL);
  // Battlements over a plain parapet.
  wall(m, [-half, half], [h, h + PARAPET], 0.02, WHITE);
  m.fine = true;
  const steps = Math.round(long / 4.6);
  for (let i = 0; i <= steps; i++) {
    const x = -half + 0.5 + ((long - 1) * i) / steps;
    if (bay && Math.abs(x) < 6) continue;
    m.box([x, h + PARAPET, -0.22], [1, 0.7, 0.5], WHITE);
  }
  if (bay)
    for (const x of [-5.3, 0, 5.3])
      m.box([x, h + PARAPET + 1.1, 0.7], [1, 0.7, 0.6], WHITE);
  m.fine = false;
  if (!rails) return;
  m.fine = true;
  // Window balconies of wrought iron: here and there, as on the real walls.
  for (let k = 1; k < floors; k++)
    for (let i = 0; i < count; i++) {
      const x = -half + pane * (i + 0.5);
      if (bay && Math.abs(x) < 7) continue;
      if ((i + (k > 2 ? 0 : 1)) % 3 !== 1 && !(k === floors - 1 && i % 2))
        continue;
      const front = k * STOREY < low && Math.abs(x) < half - inset;
      const y = k * STOREY + 0.42 * STOREY - 0.1;
      wall(
        m,
        [x - pane * 0.33, x + pane * 0.33],
        [y, y + 0.95],
        front ? 0.55 : 0.2,
        RAIL,
      );
    }
  // Thin joints that run round the walls between the storeys.
  for (let k = 2; k <= floors; k++)
    m.box([0, k * STOREY - 0.06, 0.02], [long, 0.1, 0.1], DIM);
  if (bay)
    for (const x of [-2.9, 2.9])
      m.sheet(
        8,
        1,
        (u, v) => {
          const a = Math.PI * (1 - u);
          return [
            x + Math.cos(a) * 2.5,
            low + STOREY * 0.62 + Math.sin(a) * 0.9 + v * 0.3,
            1.34,
          ];
        },
        CREAM,
      );
  m.fine = false;
}

export interface Block {
  /** Middle of the foot, and the way the court front looks. */
  at: Point;
  turn: number;
  /** Metres along the court front, and behind it. */
  size: Point;
  floors: number;
  /** The road side carries the great gate. */
  gate?: boolean;
  /** Share of the roof under solar panels, from the court side. */
  solar?: number;
}

/** Walls, roof and everything on it. */
export function block(m: Model, b: Block) {
  const [w, d] = b.size;
  const h = b.floors * STOREY;
  stand(m, b.at, b.turn, () => {
    m.at(0, 0, d / 2, 0, () => side(m, w, b.floors));
    m.at(0, 0, -d / 2, Math.PI, () =>
      b.gate ? gate(m, w, b.floors) : side(m, w, b.floors),
    );
    m.at(w / 2, 0, 0, Math.PI / 2, () => side(m, d, b.floors, { bay: false }));
    m.at(-w / 2, 0, 0, -Math.PI / 2, () =>
      side(m, d, b.floors, { bay: false }),
    );
    roof(m, w, d, h, b.solar ?? 0.55);
  });
}

function roof(m: Model, w: number, d: number, h: number, solar: number) {
  m.box([0, h - 0.3, 0], [w - 0.2, 0.5, d - 0.2], ROOF);
  // Inner face of the parapet.
  for (const s of [-1, 1]) {
    m.box([0, h, s * (d / 2 - 0.2)], [w, PARAPET - 0.02, 0.36], WHITE);
    m.box([s * (w / 2 - 0.2), h, 0], [0.36, PARAPET - 0.02, d], WHITE);
  }
  const deep = d * solar - 2;
  const rows = 6;
  for (let i = 0; i < rows; i++) {
    const z = d / 2 - 1.6 - ((i + 0.5) * deep) / rows;
    const half = (deep / rows) * 0.42;
    for (const s of [-1, 1])
      m.sheet(
        1,
        1,
        (u, v) => [
          s * (w * 0.24 - 0.5) + (u - 0.5) * (w * 0.46 - 1.4),
          h + 0.75 + v * 0.5,
          z + half - v * half * 2,
        ],
        SOLAR,
        [w * 0.46, half * 2],
      );
  }
  const back = d * (1 - solar) - 2;
  const mid = -d / 2 + 1.4 + back / 2;
  if (back < 6) {
    // Low blocks: the lift house in the middle of the roof.
    m.box([-1, h, 0], [11, 3, 8.5], WHITE);
    m.box([-5, h, -1], [4, 3.8, 6], PLANT);
    return;
  }
  m.box([-w * 0.05, h, mid + back * 0.2], [w * 0.62, 3, back * 0.42], WHITE);
  m.box([w * 0.36, h, mid + back * 0.1], [6, 2.4, back * 0.6], PLANT);
  m.fine = true;
  for (let i = 0; i < 5; i++)
    m.box(
      [-w * 0.38 + i * w * 0.17, h + (i % 2 ? 0 : 0.3), mid - back * 0.22],
      [w * 0.12, 1.7 + (i % 3) * 0.4, back * 0.3],
      i % 2 ? PLANT : ROOF,
    );
  m.fine = false;
}

/**
 * The road side: a green frame round blue glass, a stone arch in it, and in
 * front an entrance with star panels, a tall window and three small domes.
 */
function gate(m: Model, w: number, floors: number) {
  side(m, w, floors, { bay: false });
  const h = floors * STOREY;
  const k = Math.max(h / 40.5, 0.6);
  const t = h - 11 * k;
  // Raised middle of the parapet.
  const crown = PARAPET + 4 * k;
  m.box([0, h, -0.4], [17.6, crown, 1.2], CREAM);
  for (const x of [-8.3, -2.8, 2.8, 8.3])
    m.box([x, h + crown, -0.4], [1.1, 0.8, 1.2], CREAM);
  for (const s of [-1, 1]) {
    slab(m, [s * 7.8, s * 7], [0, t], 1.2, TEAL, TEAL);
    wall(m, [s * 7, s * 5.7], [0, t], 0.5, BLUE);
    slab(m, [s * 5.7, s * 4.7], [0, t - 2.4], 2, CREAM, CREAM);
  }
  slab(m, [-7.8, 7.8], [t - 0.8, t], 1.2, TEAL, TEAL);
  wall(m, [-7, 7], [t - 2.4, t - 0.8], 0.5, BLUE);
  slab(m, [-5.7, 5.7], [t - 3.4, t - 2.4], 2, CREAM, CREAM);
  wall(m, [-4.7, 4.7], [0, t - 3.4], 0.1, WARM);
  wall(m, [-2.9, 2.9], [t - 10 * k, t - 5.8], 0.2, BLUE);
  // The entrance itself.
  const a = 20.5 * k;
  m.box([0, 0, 3.6], [7, a, 5.2], CREAM);
  star(m, [0, a - 3.2 * k - 0.3, 6.26], 4.2 * k);
  lancet(m, [0, 3.6, a - 6.6 * k], 3.1, 6.26, DEEP, 1);
  wall(m, [-1.5, 1.5], [0, 3], 6.28, BLUE);
  turned(m, [0, a, 3.6], dome(2.7, 2.2, 5), WHITE, 12);
  for (const s of [-1, 1]) {
    const b = 17.6 * k;
    m.box([s * 6.8, 0, 2.6], [4.3, b, 4.4], CREAM);
    star(m, [s * 6.8, b - 2, 4.86], 2.3);
    wall(m, [s * 6.8 - 0.8, s * 6.8 + 0.8], [2.6, b - 5 * k], 4.86, BLUE);
    turned(m, [s * 6.8, b, 2.6], dome(1.3, 1.1, 4), WHITE, 10);
  }
}

/** Stair tower between two blocks, `long` metres deep, front at +z. */
export function fin(
  m: Model,
  at: Point,
  turn: number,
  [wide, high, long]: [number, number, number],
  window: boolean,
) {
  stand(m, at, turn, () => {
    m.box([0, 0, 0], [wide, high, long], CREAM);
    m.box([0, high, 0], [wide - 0.8, 0.02, long - 0.8], ROOF);
    turned(m, [0, high, long / 2 - 4.4], dome(2.4, 1.5, 4), WHITE, 12);
    m.box([0, high, -long * 0.16], [wide * 0.45, 0.9, long * 0.34], PLANT);
    if (window) {
      const z = long / 2 + 0.04;
      wall(m, [-1.7, 1.7], [high * 0.34, high * 0.79], z, BLUE);
      star(m, [0, high * 0.88, z], 3);
    }
    m.fine = true;
    for (let y = 5.2; y < high; y += 5.2)
      m.box([0, y, 0], [wide + 0.06, 0.1, long + 0.06], DIM);
    m.fine = false;
  });
}

/** Domed pavilion with tall pointed windows, front at +z. */
export function pavilion(m: Model, at: Point, turn: number, high: number) {
  stand(m, at, turn, () => {
    m.box([0, 0, 0], [10.6, high, 10.6], CREAM);
    turned(m, [0, high, 0], dome(3.8, 2.4, 5), WHITE, 14);
    for (const a of [0, Math.PI / 2, -Math.PI / 2])
      m.at(0, 0, 0, a, () => {
        slab(m, [-3.4, 3.4], [0, high - 2.4], 5.5, CREAM, CREAM, 5.3);
        lancet(m, [0, 1.6, high - 3.6], 3.2, 5.56, DEEP, 1.5);
      });
  });
}

/** Porch with star panels between a pavilion and the main block. */
export function porch(m: Model, at: Point, turn: number) {
  stand(m, at, turn, () => {
    m.box([0, 6.4, 0], [8.6, 8, 5], CREAM);
    m.box([0, 14.4, 0], [9.2, 0.5, 5.6], CREAM);
    for (const x of [-3.7, 0, 3.7]) m.box([x, 0, 0], [1.1, 6.4, 4.6], CREAM);
    for (const x of [-1.95, 1.95]) star(m, [x, 10.6, 2.56], 2.9);
  });
}

/** Storeys of glass in a hollow curve between a tower and the main block. */
export function glassLink(m: Model, a: Point, b: Point, floors: number) {
  const [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  stand(m, [x, z], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    m.sheet(
      5,
      1,
      (u, v) => [
        (u - 0.5) * long,
        v * floors * STOREY,
        -1.6 * Math.sin(Math.PI * u),
      ],
      windows(PLASTER, 1.5, 0.34, 0.08),
    );
    m.box([0, floors * STOREY, -3], [long, 1.2, 5], WHITE);
  });
}

/** Lantern on eight posts with a dome, on a tower with tall windows. */
export function lantern(
  m: Model,
  at: Point,
  turn: number,
  high: number,
  r = 3.4,
) {
  stand(m, at, turn, () => {
    const p = oval(r, r, 8);
    m.tower(
      [
        { y: 0, p },
        { y: high, p },
        { y: high, p: oval(r + 0.4, r + 0.4, 8) },
        { y: high + 0.6, p: oval(r + 0.4, r + 0.4, 8) },
      ],
      CREAM,
      CREAM,
    );
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      m.box(
        [Math.cos(a) * (r - 0.35), high + 0.6, Math.sin(a) * (r - 0.35)],
        [0.7, 2.6, 0.7],
        CREAM,
        -a,
      );
    }
    turned(
      m,
      [0, high + 3.2, 0],
      [
        [r + 0.4, 0],
        [r + 0.4, 0.5],
        [r, 0.55],
        ...dome(r * 0.92, r * 0.85, 5).map(([q, y]): Point => [q, y + 0.6]),
      ],
      WHITE,
      8,
    );
    m.at(0, 0, 0, Math.PI / 8 - Math.PI / 8, () => {
      const f = r * Math.cos(Math.PI / 8);
      for (let i = 0; i < 4; i++)
        m.at(0, 0, 0, (i - 1.5) * (Math.PI / 4), () =>
          lancet(m, [0, 5.2, high - 1.4], r * 0.58, f + 0.05, DEEP, 1),
        );
    });
  });
}

/** Three-storey blocks 1 to 4 with their domed entrance on the +z side. */
export function lowBlock(m: Model, b: Block) {
  block(m, { ...b, solar: 0.97 });
  const [, d] = b.size;
  const h = b.floors * STOREY;
  stand(m, b.at, b.turn, () => {
    const z = d / 2;
    m.box([0, 0, z + 1.6], [7.4, h + 2.9, 4], CREAM);
    lancet(m, [0, 0.2, h - 1.4], 3.4, z + 3.66, DEEP, 1);
    turned(
      m,
      [0, h + 2.9, z + 1.4],
      [
        [2.9, 0],
        [2.9, 1.5],
        ...dome(2.9, 2.6, 5).map(([r, y]): Point => [r, y + 1.5]),
      ],
      WHITE,
      8,
    );
    for (const s of [-1, 1]) {
      m.box([s * 5.6, 0, z + 1.2], [3.2, h + 2.1, 3.2], CREAM);
      lancet(m, [s * 5.6, 5, h - 1], 1.2, z + 2.86, DEEP, 1);
      turned(
        m,
        [s * 5.6, h + 2.1, z + 1.2],
        [
          [1.3, 0],
          [1.3, 1.3],
          ...dome(1.3, 1.5, 4).map(([r, y]): Point => [r, y + 1.3]),
        ],
        WHITE,
        8,
      );
    }
    m.fine = true;
    for (const x of [-15, -9.5, 9.5, 15])
      m.box([x, 3.6, z + 1], [3.8, 0.25, 1.9], TEAL);
    m.fine = false;
  });
  void IRON;
}
