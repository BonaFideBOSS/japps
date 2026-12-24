// Where the satellite sees trees. Its photo has one pixel for every 8 m: too
// coarse for a tree, but enough to tell gardens and groves from lawns, sand
// and roofs. So the city is dense where the real one is, and bare elsewhere.

/** Metres one pixel covers. */
export const SPOT = 8;
/** Pixels along one side of a tile of 2 km. */
export const SPOTS = 250;

/** 1 under a closed roof of leaves, 0 where nothing grows, -1 on open lawn. */
export type Greens = (x: number, z: number) => number;

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(Math.max((v - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};
const linear = Float32Array.from({ length: 256 }, (_, k) => (k / 255) ** 2.2);

/** Trees or lawn, 127 to -127, for each pixel of a photo `size` wide. */
export function readGreens(photo: ArrayLike<number>, size: number) {
  const out = new Int8Array(size * size);
  const wet = new Uint8Array(size * size);
  for (let k = 0; k < out.length; k++) {
    const r = linear[photo[k * 4]];
    const g = linear[photo[k * 4 + 1]];
    const b = linear[photo[k * 4 + 2]];
    const sum = r + g + b;
    // Leaves are greener than anything else on land, and darker than lawns.
    const green = (2 * g - r - b) / (sum + 0.02);
    if (b > r + 0.004) wet[k] = 1;
    else {
      const light = smooth(0.2, 0.38, sum);
      const grown = 127 * smooth(0.015, 0.11, green);
      out[k] = light < 0.5 ? grown * (1 - light) : -grown * light;
    }
  }
  // Pixels half in the water look green as well.
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const k = y * size + x;
      if (
        out[k] &&
        ((x && wet[k - 1]) ||
          (x < size - 1 && wet[k + 1]) ||
          (y && wet[k - size]) ||
          (y < size - 1 && wet[k + size]))
      )
        out[k] = 0;
    }
  return out;
}

/** The part of such a map that lies under tile `i`, `j`, in its own metres. */
export function greensAt(map: Int8Array, i: number, j: number): Greens {
  const size = SPOTS * 4;
  return (x, z) => {
    const a = Math.floor(x / SPOT + SPOTS / 2);
    const b = Math.floor(z / SPOT + SPOTS / 2);
    if (a < 0 || b < 0 || a >= SPOTS || b >= SPOTS) return 0;
    return map[((j & 3) * SPOTS + b) * size + (i & 3) * SPOTS + a] / 127;
  };
}
