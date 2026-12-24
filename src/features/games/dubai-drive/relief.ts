// Dunes and broken rock, too fine for the terrain grid. The same shape is
// computed here for the mesh and in the shader for the light, so both use
// plain sine waves that agree to the centimetre.
import { heightAt, NODES, STEP, TILE } from "./grid";

/** Spacing of the sculpted mesh, a divisor of STEP. */
export const FINE = 10;

const { sin, floor, abs, min, max, PI } = Math;
const fract = (v: number) => v - floor(v);

/** Gentle windward rise, sharp crest, steep slip face. */
const ridge = (t: number) => {
  const f = fract(t);
  if (f < 0.8) {
    const s = f / 0.8;
    return s * s * (2.2 - 1.2 * s);
  }
  return 1 - sin(((f - 0.8) / 0.2) * (PI / 2));
};

/** Height above the terrain at x, z metres from the map's north-west corner. */
export function sculpt(x: number, z: number, strength: number) {
  if (abs(strength) < 0.05) return 0;
  const a = sin(x * 0.0061 + z * 0.0047 + 1.3);
  const b = sin(z * 0.0102 - x * 0.0083 + 4.1);
  const c = sin(x * 0.0271 + z * 0.0183 + 2);
  if (strength > 0) {
    const big = ridge(x * 0.0019 + z * 0.0051 + a * 0.34 + b * 0.2 + c * 0.035);
    const small = ridge(x * 0.0085 + z * 0.0172 + b * 0.55 + c * 0.16);
    const along = 0.62 + 0.38 * sin(x * 0.0117 - z * 0.0043 + 2.2 * b);
    return strength * (0.78 * big * along + 0.22 * small * (1 - 0.6 * big));
  }
  const d = sin(x * 0.061 - z * 0.043 + 2.1 * c + 0.7);
  const r = 1 - abs(sin(x * 0.021 + z * 0.013 + 1.4 * a + 0.8 * b));
  const s = 1 - abs(sin(z * 0.047 - x * 0.029 + 1.2 * c + b));
  const t = 1 - abs(sin(x * 0.097 + z * 0.071 + 1.5 * d));
  return -strength * (0.55 * r + 0.3 * s * (0.4 + r) + 0.12 * t);
}

export const reliefShader = /* glsl */ `
float ridge(float t) {
  float f = fract(t), s = f / .8;
  return f < .8 ? s * s * (2.2 - 1.2 * s) : 1. - sin((f - .8) * 7.85398);
}
float sculpt(vec2 p, float strength) {
  float x = p.x, z = p.y;
  float a = sin(x * .0061 + z * .0047 + 1.3), b = sin(z * .0102 - x * .0083 + 4.1), c = sin(x * .0271 + z * .0183 + 2.);
  if (strength > 0.) {
    float big = ridge(x * .0019 + z * .0051 + a * .34 + b * .2 + c * .035);
    float small = ridge(x * .0085 + z * .0172 + b * .55 + c * .16);
    float along = .62 + .38 * sin(x * .0117 - z * .0043 + 2.2 * b);
    return strength * (.78 * big * along + .22 * small * (1. - .6 * big));
  }
  float d = sin(x * .061 - z * .043 + 2.1 * c + .7);
  float r = 1. - abs(sin(x * .021 + z * .013 + 1.4 * a + .8 * b));
  float s = 1. - abs(sin(z * .047 - x * .029 + 1.2 * c + b));
  float t = 1. - abs(sin(x * .097 + z * .071 + 1.5 * d));
  return -strength * (.55 * r + .3 * s * (.4 + r) + .12 * t);
}
`;

/** Strength in metres at a block-local position. */
export function strengthAt(relief: Int8Array, x: number, z: number) {
  const gx = min(max(x / STEP, 0), NODES - 1.001);
  const gz = min(max(z / STEP, 0), NODES - 1.001);
  const i = floor(gx);
  const j = floor(gz);
  const [u, v] = [gx - i, gz - j];
  const k = j * NODES + i;
  const s =
    ((relief[k] * (1 - u) + relief[k + 1] * u) * (1 - v) +
      (relief[k + NODES] * (1 - u) + relief[k + NODES + 1] * u) * v) /
    10;
  // The file stops at 12 m; the great dunes inland are half as high again.
  return s > 0 ? s * 1.6 : s;
}

/** Extra height on the triangles of the sculpted mesh. */
export function reliefAt(
  relief: Int8Array,
  x: number,
  z: number,
  originX: number,
  originZ: number,
) {
  const i = floor(x / STEP);
  const j = floor(z / STEP);
  const k = min(max(j, 0), NODES - 2) * NODES + min(max(i, 0), NODES - 2);
  if (
    !relief[k] &&
    !relief[k + 1] &&
    !relief[k + NODES] &&
    !relief[k + NODES + 1]
  )
    return 0;
  const [u, v] = [floor(x / FINE), floor(z / FINE)];
  const [fx, fz] = [x / FINE - u, z / FINE - v];
  const at = (p: number, q: number) =>
    sculpt(
      p * FINE + originX,
      q * FINE + originZ,
      strengthAt(relief, p * FINE, q * FINE),
    );
  const h00 = at(u, v);
  const h11 = at(u + 1, v + 1);
  if (fx > fz) {
    const h10 = at(u + 1, v);
    return h00 + fx * (h10 - h00) + fz * (h11 - h10);
  }
  const h01 = at(u, v + 1);
  return h00 + fz * (h01 - h00) + fx * (h11 - h01);
}

export interface ReliefMesh {
  position: Float32Array;
  normal: Int16Array;
  aRelief: Float32Array;
  /** How sheltered the water is here, only where there is any. */
  aStill?: Uint8Array;
}

/**
 * One tile of ground on a grid of `step` metres, in block coordinates. Edge
 * vertices are repeated lower down as a skirt that hides cracks.
 */
export function groundMesh(
  heights: Float32Array,
  relief: Int8Array | null,
  i: number,
  j: number,
  step: number,
  still: Uint8Array | null = null,
): ReliefMesh {
  const n = TILE / step;
  const side = n + 1;
  const count = side * side + side * 4;
  const position = new Float32Array(count * 3);
  const normal = new Int16Array(count * 4);
  const aRelief = new Float32Array(count);
  const aStill = still && new Uint8Array(count);
  const [ox, oz] = [(i >> 2) * 4 * TILE, (j >> 2) * 4 * TILE];
  const [tx, tz] = [(i % 4) * TILE, (j % 4) * TILE];
  const put = (k: number, u: number, v: number, drop: number) => {
    const x = tx + u * step;
    const z = tz + v * step;
    const s = relief ? strengthAt(relief, x, z) : 0;
    aRelief[k] = s;
    if (still && aStill)
      aStill[k] =
        still[Math.round(z / STEP) * NODES + Math.round(x / STEP)] * 1.275;
    position[k * 3] = x;
    position[k * 3 + 1] =
      heightAt(heights, x, z) + sculpt(x + ox, z + oz, s) - drop;
    position[k * 3 + 2] = z;
    const nx = heightAt(heights, x - 50, z) - heightAt(heights, x + 50, z);
    const nz = heightAt(heights, x, z - 50) - heightAt(heights, x, z + 50);
    const l = 32767 / Math.hypot(nx, 100, nz);
    normal[k * 4] = nx * l;
    normal[k * 4 + 1] = 100 * l;
    normal[k * 4 + 2] = nz * l;
  };
  for (let v = 0; v < side; v++)
    for (let u = 0; u < side; u++) put(v * side + u, u, v, 0);
  for (let e = 0; e < 4; e++)
    for (let s = 0; s < side; s++) {
      const [u, v] = rim(e, s, n);
      put(side * side + e * side + s, u, v, 12);
    }
  return { position, normal, aRelief, ...(aStill && { aStill }) };
}

/** Grid position of the s-th vertex along edge e. */
export const rim = (e: number, s: number, n: number) =>
  [
    [s, 0],
    [n, s],
    [n - s, n],
    [0, n - s],
  ][e];
