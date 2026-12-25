// The villas that replaced the first ones or stand on plots that lay empty until
// 2020: flat roofs, wide dark glass and terraces, after aerial pictures of fronds
// G to J and N; and the raw concrete of those that are still being built.
import { metal, paint } from "./coat";
import { type Box, DOWN, panes, type Skins } from "./palm-homes-kit";
import { type House, plant } from "./palm-homes-old";

export const WIDE = panes("#c9c9c4", "#1f2c34", 3);
export const BLACK = paint("#2f3133");
const ROOF = paint("#b4aea3");
const DECK = paint("#c4b49b");
const WOOD = paint("#7a5638");
const CELLS = metal("#26313f");
const RAIL = metal("#9db4b8");
const RAW = paint("#a3a09a");
const RAW_DARK = paint("#7f7c77");

/** Solar cells in rows on a flat roof. */
function cells({ far }: House, [x0, z0, x1, z1]: Box, y: number) {
  const n = Math.max(Math.floor((z1 - z0) / 1.9), 1);
  for (let i = 0; i < n; i++) {
    const z = z0 + i * 1.9;
    far.face(
      CELLS,
      [x0, y + 0.15, z + 1.5],
      [x1, y + 0.15, z + 1.5],
      [x1, y + 0.7, z],
      [x0, y + 0.7, z],
    );
  }
}

/** Slats on a frame over a terrace. */
function slats({ far, mid }: House, box: Box, y: number) {
  const [x0, z0, x1, z1] = box;
  for (const [x, z] of [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ])
    mid.block(WOOD, null, [x - 0.1, z - 0.1, x + 0.1, z + 0.1], y - 2.7, y);
  const n = Math.round((x1 - x0) / 0.6);
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    far.floor(WOOD, [x - 0.12, z0, x + 0.12, z1], y);
  }
}

/** Two long boxes, the upper one pushed out over the pool. */
export function stacked(h: House) {
  const { far, mid, a, b, wall, trim } = h;
  const low: Box = [-a, -b + 3, a, b - 3.5];
  far.terrace(wall, wall, DECK, low, [DOWN, 3.9, 0.35]);
  const s = h.dice(5) < 0.5 ? 1 : -1;
  const x = (v: number): [number, number] => (s > 0 ? [v, a] : [-a, -v]);
  const [x0, x1] = x(-a + 3.6 + h.dice(6) * 3);
  const high: Box = [x0, -b + 0.8, x1, b - 6.5];
  far.terrace(wall, wall, ROOF, high, [3.9, 7.9, 0.3]);
  // Glass from floor to ceiling, between thin slabs.
  mid.row(WIDE, [a, low[1]], [-a, low[1]], 4, [0.15, (a * 2) / 4 - 0.5, 3.1]);
  mid.row(WIDE, [x1, high[1]], [x0, high[1]], 3, [
    4.4,
    (x1 - x0) / 3 - 0.35,
    2.9,
  ]);
  mid.row(WIDE, [x0, high[3]], [x1, high[3]], 2, [4.6, (x1 - x0) / 3.2, 2.2]);
  mid.row(BLACK, [-a, low[3]], [a, low[3]], 3, [0.05, (a * 2) / 4.4, 2.9]);
  const side = s > 0 ? x0 : x1;
  mid.row(WIDE, [side, high[1]], [side, high[3]], 2, [4.5, 2, 2.6]);
  far.terrace(
    trim,
    trim,
    ROOF,
    [x0 + 1.6, b - 12.5, x0 + 6, b - 8],
    [7.9, 10.6, 0.2],
  );
  if (h.dice(7) < 0.35) cells(h, [x0 + 7, -b + 3, x1 - 1.5, -b + 9], 7.95);
  else plant(h, [x0 + 7, -b + 3, x1 - 2, b - 8.5], 7.9, 5);
  const free: Box =
    s > 0 ? [-a + 0.8, -b + 5, x0 - 0.6, 0] : [x1 + 0.6, -b + 5, a - 0.8, 0];
  if (free[2] - free[0] > 2.4) slats(h, free, 6.7);
}

/** White frames round dark glass, three floors with a roof garden. */
export function framed(h: House) {
  const { far, mid, a, b, wall, trim } = h;
  const w = a * 0.94;
  const core: Box = [-a, -b + 4, a, b - 5];
  far.terrace(wall, wall, ROOF, core, [DOWN, 7.6, 0.5]);
  const bays: Box[] = [
    [-a - 0.05, -b + 1.6, -a + w, -b + 4],
    [a - w + 0.8, -b + 0.4, a + 0.05, -b + 4],
  ];
  bays.forEach((bay, i) => {
    far.terrace(wall, wall, DECK, bay, [i ? 3.6 : DOWN, i ? 7.9 : 4.1, 0.3]);
    mid.opening(
      WIDE,
      [bay[2], bay[1]],
      [bay[0], bay[1]],
      [(bay[2] - bay[0]) / 2, i ? 4.1 : 0.15, bay[2] - bay[0] - 1, 3.2],
    );
  });
  far.terrace(trim, trim, ROOF, [-a + 2, -3, 2, b - 8], [7.6, 10.7, 0.25]);
  plant(h, [3.5, -b + 6, a - 2, b - 8], 7.6, 5);
  slats(h, [-a + 2.4, -b + 5.2, 1.4, -3.4], 10.2);
  mid.row(WIDE, [-a, b - 5], [a, b - 5], 4, [4.3, a * 0.32, 2.4]);
  mid.opening(BLACK, [-a, b - 5], [a, b - 5], [a, 0.05, 2.4, 3.2]);
  mid.row(WIDE, [a, -b + 4], [-a + w, -b + 4], 2, [0.15, a * 0.42, 3]);
  for (const x of [-a, a])
    mid.row(
      WIDE,
      x < 0 ? [x, -b + 4] : [x, b - 5],
      x < 0 ? [x, b - 5] : [x, -b + 4],
      3,
      [4.3, 1.5, 2.2],
    );
  const cars: Box = [a - 7.6, b - 5.2, a, b];
  far.terrace(wall, wall, ROOF, cars, [DOWN, 3.5, 0.25]);
  mid.opening(BLACK, [a - 7.6, b], [a, b], [3.8, 0.05, 6.2, 2.8]);
}

/** Three narrow blocks of different depth, stone between white. */
export function slabs(h: House) {
  const { far, mid, a, b, wall, trim } = h;
  const w = (a * 2) / 3;
  [0, 1, 2].forEach((i) => {
    const x0 = -a + w * i;
    const out = [1.8, 0, 3][i];
    const back = [4.5, 7, 3.6][i];
    const top = [7.4, 8.2, 6.9][i];
    const skin = i === 1 ? trim : wall;
    const box: Box = [x0, -b + out, x0 + w, b - back];
    far.terrace(skin, skin, i === 1 ? ROOF : DECK, box, [DOWN, top, 0.6]);
    mid.opening(WIDE, [x0 + w, box[1]], [x0, box[1]], [w / 2, 0.15, w - 1, 3]);
    mid.opening(
      WIDE,
      [x0 + w, box[1]],
      [x0, box[1]],
      [w / 2, 4.1, w - 1.4, 2.6],
    );
    mid.opening(
      WIDE,
      [x0, box[3]],
      [x0 + w, box[3]],
      [w / 2, 4.3, w * 0.55, 1.9],
    );
  });
  plant(h, [-a + 1.5, -b + 5, -a + w - 1.5, b - 8], 7.4, 4);
  plant(h, [-w / 2 + 1.5, -b + 4, w / 2 - 1.5, 2], 8.2, 3);
  mid.opening(
    BLACK,
    [-a, b - 4.5],
    [-a + w, b - 4.5],
    [w / 2, 0.05, w - 1.4, 2.9],
  );
  mid.opening(BLACK, [-a + w, b - 7], [a - w, b - 7], [w / 2, 0.05, 2.2, 3.3]);
  const pool: Box = [a - w, -b + 3, a, -b + 3.2];
  mid.block(RAIL, null, pool, 6.9, 8);
}

/** Floors and columns of concrete behind a hoarding. */
export function raw({ far, mid, a, b, dice }: House) {
  const floors = dice(2) < 0.35 ? 1 : 2;
  const box: Box = [-a, -b + 1, a, b - 4];
  for (let k = 0; k <= floors; k++) {
    const y = k * 3.7;
    const [x0, z0, x1, z1] = box;
    const cut = k === floors ? 0.55 + dice(3) * 0.45 : 1;
    const slab: Box = [x0, z0, x0 + (x1 - x0) * cut, z1];
    far.block(RAW, RAW, slab, k ? y - 0.35 : DOWN, y + 0.05);
    if (k === floors) continue;
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        const x = x0 + 0.4 + ((x1 - x0 - 0.8) * i) / 4;
        const z = z0 + 0.4 + ((z1 - z0 - 0.8) * j) / 3;
        const part: Skins = (i + j) % 2 ? mid : far;
        part.block(
          RAW_DARK,
          null,
          [x - 0.2, z - 0.2, x + 0.2, z + 0.2],
          y,
          y + 3.4,
        );
      }
  }
  const y = floors * 3.7;
  far.block(RAW_DARK, RAW, [-2, -2.5, 2.5, 2], 0, y + 2.6);
  for (let i = 0; i < 6; i++) {
    const x = -a + 0.5 + ((a * 2 - 1) * i) / 5;
    mid.block(
      RAW_DARK,
      null,
      [x - 0.05, b - 4.5, x + 0.05, b - 4.4],
      y,
      y + 1.1,
    );
  }
}
