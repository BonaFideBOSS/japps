// Packs pictures into the block formats that graphics cards read directly:
// 4 x 4 pixels in 8 or 16 bytes. Downloads stay small WebP files; the card then
// needs a quarter to an eighth of the memory. Runs in the workers.

/** "bc" on computers, "etc" on phones; null leaves pictures as they are. */
export type Packing = "bc" | "etc" | null;

export interface Level {
  data: Uint8Array;
  width: number;
  height: number;
}
/** A picture with all its smaller versions; `alpha` tells the format. */
export interface PackedPicture {
  packing: "bc" | "etc";
  alpha: boolean;
  levels: Level[];
}

const { abs, max, min } = Math;

/**
 * Half the size, every pixel the mean of four. `light` averages colours as
 * light and not as stored: see-through leaves would otherwise turn dark.
 */
export function halve(
  p: Uint8Array | Uint8ClampedArray,
  w: number,
  h: number,
  light = false,
) {
  const [u, v] = [max(w >> 1, 1), max(h >> 1, 1)];
  const [dx, dy] = [w > 1 ? 4 : 0, h > 1 ? w * 4 : 0];
  const out = new Uint8Array(u * v * 4);
  for (let y = 0, o = 0; y < v; y++)
    for (let x = 0; x < u; x++) {
      const i = (y * 2 * w + x * 2) * 4;
      for (let c = i; c < i + 4; c++) {
        const [a, b, d, e] = [p[c], p[c + dx], p[c + dy], p[c + dx + dy]];
        // Stored colours are close to the square root of light.
        out[o++] =
          light && c < i + 3
            ? Math.sqrt((a * a + b * b + d * d + e * e) / 4) + 0.5
            : (a + b + d + e + 2) >> 2;
      }
    }
  return out;
}

/**
 * All sizes of a picture whose colours are not multiplied by its alpha. Faint
 * pixels take the colour around them: colour and alpha are packed apart, and
 * where they disagree a faint edge would otherwise turn into a bright one.
 */
export function spread(
  pixels: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
) {
  const levels = [{ p: new Uint8Array(pixels), w: width, h: height }];
  for (;;) {
    const { p, w, h } = levels[levels.length - 1];
    if (w === 1 && h === 1) break;
    const [u, v] = [max(w >> 1, 1), max(h >> 1, 1)];
    const [dx, dy] = [w > 1 ? 4 : 0, h > 1 ? w * 4 : 0];
    const out = new Uint8Array(u * v * 4);
    for (let y = 0, o = 0; y < v; y++)
      for (let x = 0; x < u; x++, o += 4) {
        const a = (y * 2 * w + x * 2) * 4;
        const [b, c, d] = [a + dx, a + dy, a + dx + dy];
        const [i, j, k, l] = [p[a + 3], p[b + 3], p[c + 3], p[d + 3]];
        const sum = i + j + k + l;
        if (!sum) continue;
        for (let q = 0; q < 3; q++)
          out[o + q] =
            (p[a + q] * i + p[b + q] * j + p[c + q] * k + p[d + q] * l) / sum +
            0.5;
        // Never quite empty while anything below is not.
        out[o + 3] = max((sum + 2) >> 2, 1);
      }
    levels.push({ p: out, w: u, h: v });
  }
  for (let n = levels.length - 2; n >= 0; n--) {
    const { p, w, h } = levels[n];
    const { p: from, w: u } = levels[n + 1];
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        // Barely covered pixels only know their colour roughly.
        if (p[i + 3] > 40) continue;
        const j = ((h > 1 ? y >> 1 : 0) * u + (w > 1 ? x >> 1 : 0)) * 4;
        p[i] = from[j];
        p[i + 1] = from[j + 1];
        p[i + 2] = from[j + 2];
      }
  }
  return levels;
}

const block = new Uint8Array(64);
/** The same, a whole pixel at a time. */
const whole = new Uint32Array(block.buffer);
/** Copies one block; pixels beyond the edge repeat the last ones. */
function fetchBlock(
  p: ArrayLike<number>,
  w: number,
  h: number,
  x: number,
  y: number,
) {
  for (let j = 0, o = 0; j < 4; j++) {
    const row = min(y + j, h - 1) * w;
    for (let i = 0; i < 4; i++, o += 4) {
      const q = (row + min(x + i, w - 1)) * 4;
      block[o] = p[q];
      block[o + 1] = p[q + 1];
      block[o + 2] = p[q + 2];
      block[o + 3] = p[q + 3];
    }
  }
}

/** Two end colours in 5:6:5 bits and a 2-bit step between them per pixel. */
function bcColor(out: Uint8Array, at: number) {
  let [r0, g0, b0, r1, g1, b1] = [255, 255, 255, 0, 0, 0];
  let [mr, mg, mb] = [0, 0, 0];
  for (let i = 0; i < 64; i += 4) {
    const [r, g, b] = [block[i], block[i + 1], block[i + 2]];
    if (r < r0) r0 = r;
    if (r > r1) r1 = r;
    if (g < g0) g0 = g;
    if (g > g1) g1 = g;
    if (b < b0) b0 = b;
    if (b > b1) b1 = b;
    mr += r;
    mg += g;
    mb += b;
  }
  mr /= 16;
  mg /= 16;
  mb /= 16;
  // The box has four diagonals: pick the one along which the colours lie.
  let [crg, cbg] = [0, 0];
  for (let i = 0; i < 64; i += 4) {
    const g = block[i + 1] - mg;
    crg += (block[i] - mr) * g;
    cbg += (block[i + 2] - mb) * g;
  }
  if (crg < 0) [r0, r1] = [r1, r0];
  if (cbg < 0) [b0, b1] = [b1, b0];
  // Ends slightly inwards halve the mean error.
  const [ir, ig, ib] = [(r1 - r0) / 16, (g1 - g0) / 16, (b1 - b0) / 16];
  const code = (r: number, g: number, b: number) =>
    (((r * 31) / 255 + 0.5) << 11) |
    (((g * 63) / 255 + 0.5) << 5) |
    ((b * 31) / 255 + 0.5);
  let hi = code(r1 - ir, g1 - ig, b1 - ib);
  let lo = code(r0 + ir, g0 + ig, b0 + ib);
  // The larger number first selects four steps instead of three.
  if (hi < lo) [hi, lo] = [lo, hi];
  out[at] = hi;
  out[at + 1] = hi >> 8;
  out[at + 2] = lo;
  out[at + 3] = lo >> 8;
  if (hi === lo) return; // all indices zero
  const wide = (v: number) => [
    ((v >> 11) * 255) / 31,
    (((v >> 5) & 63) * 255) / 63,
    ((v & 31) * 255) / 31,
  ];
  const [a, b] = [wide(hi), wide(lo)];
  const [dr, dg, db] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = 3 / (dr * dr + dg * dg + db * db);
  for (let j = 0; j < 4; j++) {
    let bits = 0;
    for (let i = 3; i >= 0; i--) {
      const q = (j * 4 + i) * 4;
      const t =
        ((block[q] - a[0]) * dr +
          (block[q + 1] - a[1]) * dg +
          (block[q + 2] - a[2]) * db) *
        l;
      // Steps from first to second end are numbered 0, 2, 3, 1.
      bits = (bits << 2) | (t < 0.5 ? 0 : t < 1.5 ? 2 : t < 2.5 ? 3 : 1);
    }
    out[at + 4 + j] = bits;
  }
}

/** Two end values and a 3-bit step per pixel; both ends are met exactly. */
function bcAlpha(out: Uint8Array, at: number) {
  let [lo, hi] = [255, 0];
  for (let i = 3; i < 64; i += 4) {
    if (block[i] < lo) lo = block[i];
    if (block[i] > hi) hi = block[i];
  }
  out[at] = hi;
  out[at + 1] = lo;
  if (hi === lo) return;
  const l = 7 / (hi - lo);
  for (let half = 0; half < 2; half++) {
    let bits = 0;
    for (let i = 7; i >= 0; i--) {
      const t = ((hi - block[(half * 8 + i) * 4 + 3]) * l + 0.5) | 0;
      bits = (bits << 3) | (t === 0 ? 0 : t === 7 ? 1 : t + 1);
    }
    const o = at + 2 + half * 3;
    out[o] = bits;
    out[o + 1] = bits >> 8;
    out[o + 2] = bits >> 16;
  }
}

/** Brightness steps of ETC: small and large, both added and taken away. */
const STEPS = [
  [2, 8],
  [5, 17],
  [9, 29],
  [13, 42],
  [18, 60],
  [24, 80],
  [33, 106],
  [47, 183],
];
/** Two half blocks, each one colour in 4:4:4 bits with four brightnesses. */
function etcColor(out: Uint8Array, at: number) {
  const mean = [0, 0, 0, 0, 0, 0];
  for (let k = 0; k < 16; k++) {
    // Halves lie side by side.
    const o = (k & 3) < 2 ? 0 : 3;
    for (let c = 0; c < 3; c++) mean[o + c] += block[k * 4 + c] / 8;
  }
  const five = mean.map((v) => min(((v * 31) / 255 + 0.5) | 0, 31));
  const near = [0, 1, 2].every((c) => {
    const d = five[c + 3] - five[c];
    return d >= -4 && d <= 3;
  });
  const base: number[] = [];
  for (let c = 0; c < 3; c++)
    if (near) {
      // Close halves: five bits for one and the difference of the other.
      out[at + c] = (five[c] << 3) | ((five[c + 3] - five[c]) & 7);
      base[c] = (five[c] << 3) | (five[c] >> 2);
      base[c + 3] = (five[c + 3] << 3) | (five[c + 3] >> 2);
    } else {
      const [p, q] = [mean[c], mean[c + 3]].map((v) =>
        min(((v * 15) / 255 + 0.5) | 0, 15),
      );
      out[at + c] = (p << 4) | q;
      base[c] = p * 17;
      base[c + 3] = q * 17;
    }
  const tables = [0, 0];
  let [msb, lsb] = [0, 0];
  for (let half = 0; half < 2; half++) {
    const o = half * 3;
    const off = (k: number) =>
      (block[k * 4] - base[o]) * 0.3 +
      (block[k * 4 + 1] - base[o + 1]) * 0.59 +
      (block[k * 4 + 2] - base[o + 2]) * 0.11;
    let [least, best] = [Infinity, 0];
    for (let t = 0; t < 8; t++) {
      const [small, large] = STEPS[t];
      const mid = (small + large) / 2;
      let sum = 0;
      for (let k = 0; k < 16; k++)
        if (((k & 3) < 2 ? 0 : 1) === half) {
          const d = abs(off(k));
          sum += (d - (d > mid ? large : small)) ** 2;
        }
      if (sum < least) [least, best] = [sum, t];
    }
    tables[half] = best;
    const mid = (STEPS[best][0] + STEPS[best][1]) / 2;
    for (let k = 0; k < 16; k++)
      if (((k & 3) < 2 ? 0 : 1) === half) {
        const d = off(k);
        // Pixels are numbered down the columns.
        const bit = (k & 3) * 4 + (k >> 2);
        if (d < 0) msb |= 1 << bit;
        if (abs(d) > mid) lsb |= 1 << bit;
      }
  }
  out[at + 3] = (tables[0] << 5) | (tables[1] << 2) | (near ? 2 : 0);
  out[at + 4] = msb >> 8;
  out[at + 5] = msb;
  out[at + 6] = lsb >> 8;
  out[at + 7] = lsb;
}

function encode(
  p: ArrayLike<number>,
  w: number,
  h: number,
  packing: "bc" | "etc",
  alpha: boolean,
) {
  const [cols, rows] = [(w + 3) >> 2, (h + 3) >> 2];
  const size = alpha ? 16 : 8;
  const out = new Uint8Array(cols * rows * size);
  // Most of the painted ground is even, and the same few colours come back.
  const even = new Map<number, Uint8Array>();
  let at = 0;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++, at += size) {
      fetchBlock(p, w, h, x * 4, y * 4);
      const [colour] = whole;
      const plain = whole.every((v) => v === colour);
      const known = plain && even.get(colour);
      if (known) {
        out.set(known, at);
        continue;
      }
      if (packing === "etc") etcColor(out, at);
      else {
        if (alpha) bcAlpha(out, at);
        bcColor(out, alpha ? at + 8 : at);
      }
      if (plain) even.set(colour, out.slice(at, at + size));
    }
  return out;
}

/** Whether a kind of picture can be packed: phones keep see-through ones. */
export const packs = (packing: Packing, alpha: boolean) =>
  packing === "bc" || (packing === "etc" && !alpha);

/**
 * Pixels in, blocks of every size out; null if this device cannot use them.
 * Sides must be powers of two.
 */
export function compress(
  pixels: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  packing: Packing,
  alpha: boolean,
  /** The card decodes these colours to light before it blends them. */
  light = false,
): PackedPicture | null {
  if (!packing || !packs(packing, alpha)) return null;
  const levels: Level[] = [];
  let [p, w, h] = [pixels, width, height];
  for (;;) {
    levels.push({
      data: encode(p, w, h, packing, alpha),
      width: w,
      height: h,
    });
    if (w === 1 && h === 1) break;
    p = halve(p, w, h, light);
    w = max(w >> 1, 1);
    h = max(h >> 1, 1);
  }
  return { packing, alpha, levels };
}

/** Packs what `spread` made. */
export const compressSpread = (
  levels: ReturnType<typeof spread>,
  packing: Packing,
): PackedPicture | null =>
  packing && packs(packing, true)
    ? {
        packing,
        alpha: true,
        levels: levels.map(({ p, w, h }) => ({
          data: encode(p, w, h, packing, true),
          width: w,
          height: h,
        })),
      }
    : null;
