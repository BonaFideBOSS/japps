// Paints parks, pitches, parking and pavements for one tile. The renderer
// blends the result over the satellite photo.
import { decodeLines, type Packed } from "./format";
import { TILE } from "./grid";

const fills: Record<number, string> = {
  1: "rgba(104,118,66,.86)", // grass
  2: "rgba(104,116,70,.7)", // park and garden
  3: "rgba(132,140,82,.6)", // golf rough
  4: "rgba(100,126,62,.92)", // fairway
  5: "rgba(112,142,74,.96)", // green
  6: "rgba(232,214,176,.75)", // beach and bunkers
  7: "rgba(84,116,62,.92)", // pitch
  8: "rgba(182,112,84,.9)", // playground
  11: "rgba(112,109,105,.92)", // parking
  12: "rgba(158,156,150,.92)", // apron and taxiway
  13: "rgba(200,186,162,.85)", // plaza
  14: "rgba(64,176,204,1)", // pool
  15: "rgba(74,92,72,1)", // waste water
  16: "rgba(172,84,62,.95)", // running track
  17: "rgba(74,74,76,1)", // runway
  19: "rgba(158,142,132,.94)", // brick paving
  20: "rgba(182,179,174,.97)", // promenade slabs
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
};
const PAVED = "rgb(0,255,0)";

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

/** Every building outline as one path; `keep` picks by building style. */
function outlines(
  ctx: Pen,
  { arrays }: Packed,
  keep: (style: number) => boolean,
) {
  const { b_n, b_rings, b_s } = arrays;
  ctx.beginPath();
  if (!b_n) return;
  const xy = decodeLines(arrays.b_xy, b_n, 0.1);
  let ring = 0;
  let at = 0;
  for (let k = 0; k < b_rings.length; k++)
    for (let r = 0; r < b_rings[k]; r++, ring++) {
      if (keep(b_s[k])) trace(ctx, xy, at, b_n[ring], true);
      at += b_n[ring];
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

/** Colours to lay over the photo, already dimmed by alpha: how strongly. */
export function paintGround(
  data: Packed,
  size: number,
  beds: Beds = [],
): Uint8Array | null {
  if (typeof OffscreenCanvas === "undefined") return null;
  const ctx = pen(size);
  if (!ctx) return null;
  areas(ctx, data, fills, true);
  // Pavements and hard shoulders under the streets.
  streets(
    ctx,
    data,
    () => "rgba(190,180,162,.72)",
    (kind) => (kind <= 1 ? 0.8 : 3.4), // highways run straight into the sand
  );
  strips(ctx, beds, ["rgba(98,122,60,.95)", "rgba(150,118,88,.7)"]);
  const out = new Uint8Array(ctx.getImageData(0, 0, size, size).data.buffer);
  for (let i = 0; i < out.length; i += 4) {
    const a = out[i + 3];
    if (a === 255) continue;
    out[i] = (out[i] * a) / 255;
    out[i + 1] = (out[i + 1] * a) / 255;
    out[i + 2] = (out[i + 2] * a) / 255;
  }
  return out;
}

/**
 * What the ground is made of: lawn, paving and loose sand in red, green and
 * blue, and in alpha how much of the sky buildings leave open.
 */
export function paintSurface(data: Packed, beds: Beds = []): Uint8Array | null {
  if (typeof OffscreenCanvas === "undefined") return null;
  const size = SURFACE;
  const ctx = pen(size);
  const shade = pen(size);
  if (!ctx || !shade) return null;
  ctx.fillStyle = "#000";
  ctx.fillRect(-TILE / 2, -TILE / 2, TILE, TILE);
  // Forecourts: buildings never stand in raw sand.
  ctx.strokeStyle = ctx.fillStyle = PAVED;
  outlines(ctx, data, (s) => s !== 0 && s !== 8 && s !== 11);
  ctx.lineWidth = 17;
  ctx.stroke();
  outlines(ctx, data, (s) => s === 0);
  ctx.lineWidth = 7;
  ctx.stroke();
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
  outlines(ctx, data, (s) => s !== 6);
  ctx.fill("evenodd");

  // Soft shade where buildings meet the ground.
  shade.fillStyle = "#fff";
  shade.fillRect(-TILE / 2, -TILE / 2, TILE, TILE);
  outlines(shade, data, (s) => s !== 6);
  for (const [width, dark] of [
    [22, 0.08],
    [15, 0.09],
    [9, 0.11],
    [5, 0.14],
    [2.4, 0.16],
  ]) {
    shade.strokeStyle = `rgba(0,0,0,${dark})`;
    shade.lineWidth = width;
    shade.stroke();
  }
  const out = ctx.getImageData(0, 0, size, size).data;
  const open = shade.getImageData(0, 0, size, size).data;
  for (let i = 3; i < out.length; i += 4) out[i] = open[i - 1];
  return new Uint8Array(out.buffer);
}
