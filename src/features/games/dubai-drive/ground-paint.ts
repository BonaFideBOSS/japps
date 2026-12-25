// Paints parks, pitches, parking and pavements for one tile. The renderer
// blends the result over the satellite photo.
import { decodeLines, type Packed } from "./format";
import { TILE } from "./grid";
import { YARD } from "./homes/plot";

const fills: Record<number, string> = {
  1: "rgba(90,112,56,.86)", // grass
  2: "rgba(104,116,70,.7)", // park and garden
  3: "rgba(132,140,82,.6)", // golf rough
  4: "rgba(86,118,52,.92)", // fairway
  5: "rgba(112,142,74,.96)", // green
  6: "rgba(226,215,196,.75)", // beach and bunkers
  7: "rgba(84,116,62,.92)", // pitch
  8: "rgba(182,112,84,.9)", // playground
  11: "rgba(112,109,105,.92)", // parking
  12: "rgba(158,156,150,.92)", // apron and taxiway
  13: "rgba(195,190,178,.85)", // plaza
  14: "rgba(64,176,204,1)", // pool
  15: "rgba(74,92,72,1)", // waste water
  16: "rgba(172,84,62,.95)", // running track
  17: "rgba(74,74,76,1)", // runway
  19: "rgba(158,142,132,.94)", // brick paving
  20: "rgba(182,179,174,.97)", // promenade slabs
  21: "rgba(94,130,40,.97)", // mown lawn between ramps, see islands.py
  22: "rgba(112,42,54,.9)", // beds of petunias
  23: "rgba(206,182,142,.95)", // pale discs of the Defence interchange
};

/** Share of clipped lawn (red), paving (green) and loose sand (blue). */
const surfaces: Record<number, string> = {
  1: "rgb(235,0,0)",
  2: "rgb(205,0,0)",
  3: "rgb(150,0,20)",
  4: "rgb(255,0,0)",
  5: "rgb(255,0,0)",
  6: "rgb(0,0,255)",
  7: "rgb(255,0,0)",
  8: "rgb(0,255,0)",
  9: "rgb(70,0,0)",
  11: "rgb(0,255,0)",
  12: "rgb(0,255,0)",
  13: "rgb(0,255,0)",
  14: "rgb(0,255,0)",
  15: "rgb(0,255,0)",
  16: "rgb(0,255,0)",
  17: "rgb(0,255,0)",
  19: "rgb(0,255,0)",
  20: "rgb(0,255,0)",
  21: "rgb(255,0,0)",
  22: "rgb(120,0,0)",
  23: "rgb(0,90,160)",
};
const PAVED = "rgb(0,255,0)";

/** Trees that shade the ground, see foliage.ts, and half the width of each. */
const CROWNS = [
  [0, 2.6],
  [1, 2.2],
  [13, 1],
  [40, 3],
  [41, 3.1],
  [42, 1.3],
  [43, 2],
  [44, 1.1],
  [45, 1.15],
  [46, 1.2],
] as const;

/** Side of the surface map in pixels. */
export const SURFACE = 1024;

/** Strips of lawn or planting soil: x, z, x, z, width, 0 lawn or 1 soil. */
export type Beds = number[];

type Pen = OffscreenCanvasRenderingContext2D;

function pen(size: number): Pen | null {
  // Every painting is read back, to be packed or mixed with another.
  const ctx = new OffscreenCanvas(size, size).getContext("2d", {
    willReadFrequently: true,
  });
  if (!ctx) return null;
  const scale = size / TILE;
  ctx.setTransform(scale, 0, 0, scale, size / 2, size / 2);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  return ctx;
}

/** Lines or rings from tile coordinates into the current path. */
function trace(
  ctx: Pen,
  xy: Float32Array,
  from: number,
  count: number,
  close: boolean,
) {
  ctx.moveTo(xy[from * 2], xy[from * 2 + 1]);
  for (let i = from + 1; i < from + count; i++)
    ctx.lineTo(xy[i * 2], xy[i * 2 + 1]);
  if (close) ctx.closePath();
}

function streets(
  ctx: Pen,
  { arrays }: Packed,
  style: (kind: number) => string,
  extra: (kind: number) => number,
) {
  const { r_n, r_a, r_z } = arrays;
  if (!r_n) return;
  const xy = decodeLines(arrays.r_xy, r_n, 0.1);
  let at = 0;
  for (let k = 0; k < r_n.length; k++) {
    const kind = r_a[k * 6];
    const from = at;
    at += r_n[k];
    if (kind > 8 || r_z[from] || r_z[at - 1]) continue;
    ctx.strokeStyle = style(kind);
    ctx.lineWidth = r_a[k * 6 + 2] / 8 + extra(kind);
    ctx.beginPath();
    trace(ctx, xy, from, r_n[k], false);
    ctx.stroke();
  }
}

function areas(
  ctx: Pen,
  { arrays }: Packed,
  colors: Record<number, string>,
  edged: boolean,
) {
  const { a_n, a_rings, a_k } = arrays;
  if (!a_n) return;
  const xy = decodeLines(arrays.a_xy, a_n, 0.1);
  let ring = 0;
  let at = 0;
  for (let k = 0; k < a_k.length; k++) {
    ctx.beginPath();
    for (let r = 0; r < a_rings[k]; r++, ring++) {
      trace(ctx, xy, at, a_n[ring], true);
      at += a_n[ring];
    }
    const color = colors[a_k[k]];
    if (!color) continue;
    ctx.fillStyle = color;
    ctx.fill("evenodd");
    if (a_k[k] === 14) {
      ctx.strokeStyle = edged ? "rgba(226,214,192,.95)" : PAVED;
      ctx.lineWidth = edged ? 1.4 : 5;
      ctx.stroke();
    }
  }
}

/** Metres along one side of the squares that buildings are sorted into. */
const SQUARE = 125;

/** Rings of building outlines by square; `keep` picks by building style. */
function outlines({ arrays }: Packed, keep: (style: number) => boolean) {
  const { b_n, b_rings, b_s } = arrays;
  const squares = new Map<number, [from: number, count: number][]>();
  const xy = b_n ? decodeLines(arrays.b_xy, b_n, 0.1) : new Float32Array();
  let ring = 0;
  let at = 0;
  for (let k = 0; k < (b_rings?.length ?? 0); k++) {
    const [u, v] = [xy[at * 2], xy[at * 2 + 1]].map((c) =>
      Math.floor(c / SQUARE),
    );
    const key = u * 4096 + v;
    const rings = squares.get(key) ?? [];
    const kept = keep(b_s[k]);
    if (kept) squares.set(key, rings);
    for (let r = 0; r < b_rings[k]; r++, ring++) {
      if (kept) rings.push([at, b_n[ring]]);
      at += b_n[ring];
    }
  }
  return { xy, squares: [...squares.values()] };
}

/**
 * Lines around buildings, square by square. All in one path would take three times
 * as long, as every line would have to be compared with those of the whole tile.
 */
function border(
  ctx: Pen,
  { xy, squares }: ReturnType<typeof outlines>,
  width: number,
  color: string,
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  for (const rings of squares) {
    ctx.beginPath();
    for (const [from, count] of rings) trace(ctx, xy, from, count, true);
    ctx.stroke();
  }
}

function strips(ctx: Pen, beds: Beds, colors: [string, string]) {
  ctx.lineCap = "butt";
  for (let i = 0; i < beds.length; i += 6) {
    ctx.strokeStyle = colors[beds[i + 5]];
    ctx.lineWidth = beds[i + 4];
    ctx.beginPath();
    ctx.moveTo(beds[i], beds[i + 1]);
    ctx.lineTo(beds[i + 2], beds[i + 3]);
    ctx.stroke();
  }
  ctx.lineCap = "round";
}

/** Paving blocks under a veil of sand. */
function dusty(color: number) {
  const c = [color >> 16, (color >> 8) & 255, color & 255];
  const grey = c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1;
  const [r, g, b] = c.map((v) => Math.round((grey + (v - grey) * 0.75) * 0.95));
  return `rgba(${r},${g},${b},.93)`;
}

/** Gardens of houses, see plotGround; colours by kind of ground. */
function yard(ctx: Pen, yards: number[], colors: string[], painted: boolean) {
  const paving = new Map<number, string>();
  for (let i = 0; i < yards.length; i += YARD) {
    const color = painted && yards[i + 1];
    if (color && !paving.has(color)) paving.set(color, dusty(color));
    ctx.fillStyle = (color && paving.get(color)) || colors[yards[i]];
    ctx.beginPath();
    ctx.moveTo(yards[i + 2], yards[i + 3]);
    for (let k = 4; k < YARD; k += 2)
      ctx.lineTo(yards[i + k], yards[i + k + 1]);
    ctx.fill();
  }
}

/** Colours to lay over the photo; alpha says how strongly. */
export function paintGround(
  data: Packed,
  size: number,
  beds: Beds = [],
  yards: number[] = [],
): Uint8Array | null {
  if (typeof OffscreenCanvas === "undefined") return null;
  const ctx = pen(size);
  if (!ctx) return null;
  areas(ctx, data, fills, true);
  // Pavements and hard shoulders under the streets.
  streets(
    ctx,
    data,
    () => "rgba(187,182,171,.72)",
    (kind) => (kind <= 1 ? 0.8 : 3.4), // highways run straight into the sand
  );
  // Forecourts run on to the kerb in the paving of their community.
  yard(
    ctx,
    yards,
    [
      "rgba(188,172,150,.86)",
      "rgba(104,126,62,.92)",
      "rgba(120,112,74,.86)",
      "rgba(196,188,172,.86)",
      "rgba(206,188,152,.8)",
    ],
    true,
  );
  strips(ctx, beds, ["rgba(98,122,60,.95)", "rgba(150,118,88,.7)"]);
  return new Uint8Array(ctx.getImageData(0, 0, size, size).data.buffer);
}

/**
 * What the ground is made of: lawn, paving and loose sand in red, green and
 * blue, and in alpha how much of the sky buildings leave open.
 */
export function paintSurface(
  data: Packed,
  beds: Beds = [],
  yards: number[] = [],
  /** Plants by kind: x, y, z, turn and scale. */
  points: Record<number, ArrayLike<number>> = {},
): Uint8Array | null {
  if (typeof OffscreenCanvas === "undefined") return null;
  const size = SURFACE;
  const ctx = pen(size);
  const shade = pen(size);
  if (!ctx || !shade) return null;
  ctx.fillStyle = "#000";
  ctx.fillRect(-TILE / 2, -TILE / 2, TILE, TILE);
  // Forecourts: buildings never stand in raw sand.
  const others = outlines(data, (s) => s !== 0 && s !== 8 && s !== 11);
  border(ctx, others, 17, PAVED);
  // Villas stand in gardens, with a paved strip along the walls.
  const villas = outlines(data, (s) => s === 0);
  border(ctx, villas, 13, surfaces[2]);
  border(ctx, villas, 4, PAVED);
  yard(
    ctx,
    yards,
    [PAVED, "rgb(255,0,0)", "rgb(90,0,0)", "rgb(0,120,60)", "rgb(0,0,200)"],
    false,
  );
  areas(ctx, data, surfaces, false);
  streets(
    ctx,
    data,
    () => PAVED,
    (kind) => (kind <= 1 ? 0.8 : 3.4), // highways run straight into the sand
  );
  strips(ctx, beds, ["rgb(255,0,0)", "rgb(0,0,0)"]);
  streets(
    ctx,
    data,
    () => PAVED,
    () => 0.4,
  );
  const all = outlines(data, (s) => s !== 6);
  ctx.fillStyle = PAVED;
  ctx.beginPath();
  for (const [from, count] of all.squares.flat())
    trace(ctx, all.xy, from, count, true);
  ctx.fill("evenodd");

  // Soft shade where buildings meet the ground, darker with every narrower line.
  shade.fillStyle = "#fff";
  shade.fillRect(-TILE / 2, -TILE / 2, TILE, TILE);
  let light = 255;
  for (const [width, dark] of [
    [22, 0.08],
    [15, 0.09],
    [9, 0.11],
    [5, 0.14],
    [2.4, 0.16],
  ]) {
    light *= 1 - dark;
    const grey = Math.round(light);
    border(shade, all, width, `rgb(${grey},${grey},${grey})`);
  }
  const out = ctx.getImageData(0, 0, size, size).data;
  const drawn = shade.getImageData(0, 0, size, size).data;
  const open = Float32Array.from(
    { length: size * size },
    (_, i) => drawn[i * 4],
  );
  // Trees take their share of the sky as well: under a grove it is dark.
  for (const [kind, reach] of CROWNS) {
    const list = points[kind] ?? [];
    for (const [share, dark] of [
      [1.3, 0.16],
      [0.75, 0.24],
    ])
      for (let i = 0; i < list.length; i += 5)
        dim(open, list[i], list[i + 2], reach * share * list[i + 4], dark);
  }
  for (let i = 0; i < open.length; i++) out[i * 4 + 3] = open[i];
  return new Uint8Array(out.buffer);
}

/** Takes light from a square around x, z; pixels at its rim lose in part. */
function dim(
  open: Float32Array,
  x: number,
  z: number,
  r: number,
  dark: number,
) {
  const scale = SURFACE / TILE;
  const [u, v] = [(x + TILE / 2) * scale, (z + TILE / 2) * scale];
  const half = r * scale;
  const covered = (at: number, middle: number) =>
    Math.min(at + 1, middle + half) - Math.max(at, middle - half);
  const [i0, i1] = [
    Math.max(Math.floor(u - half), 0),
    Math.min(u + half, SURFACE),
  ];
  const [j0, j1] = [
    Math.max(Math.floor(v - half), 0),
    Math.min(v + half, SURFACE),
  ];
  for (let j = j0; j < j1; j++) {
    const row = covered(j, v) * dark;
    for (let i = i0; i < i1; i++)
      open[j * SURFACE + i] *= 1 - row * covered(i, u);
  }
}
