// World layout shared by the renderer, the worker and the tests.
// x points east, y up and z south, in metres from the Burj Khalifa.

export const BLOCK = 8000;
export const TILE = 2000;
export const STEP = 50;
/** Terrain samples along one block edge. */
export const NODES = BLOCK / STEP + 1;
export const TILES_PER_BLOCK = BLOCK / TILE;

export interface MapIndex {
  origin: [number, number];
  x0: number;
  z0: number;
  nx: number;
  ny: number;
  blocks: [number, number, "land" | "sea" | "mixed"][];
  tiles: [number, number][];
  roads: [number, number][];
  /** Tiles that have a file with kerbs and street furniture. */
  streets: string[];
  districts: [string, number, number, number][];
  footprints: Record<string, [number, number][]>;
  counts: Record<string, number>;
}

export function decodeHeights(buffer: ArrayBuffer): Float32Array {
  const d = new Int16Array(buffer, 0, NODES * NODES);
  const out = new Float32Array(NODES * NODES);
  for (let row = 0; row < NODES; row++) {
    let h = 0;
    for (let col = 0; col < NODES; col++) {
      const k = row * NODES + col;
      h += d[k];
      out[k] = h / 10;
    }
  }
  return out;
}

/** Dune and rock strength per node in decimetres, where a block has any. */
export function decodeRelief(buffer: ArrayBuffer): Int8Array | null {
  const from = NODES * NODES * 2;
  if (buffer.byteLength <= from) return null;
  const relief = new Int8Array(buffer.slice(from, from + NODES * NODES));
  // Left empty where only the water needs its numbers.
  return relief.some(Boolean) ? relief : null;
}

/** How sheltered the water is per node, 0 at sea to 200 on a pond. */
export function decodeStill(buffer: ArrayBuffer): Uint8Array | null {
  const from = NODES * NODES * 3;
  return buffer.byteLength > from ? new Uint8Array(buffer.slice(from)) : null;
}

/** Height on the same triangles the renderer draws; x and z are block-local. */
export function heightAt(h: Float32Array, x: number, z: number): number {
  const gx = Math.min(Math.max(x / STEP, 0), NODES - 1.001);
  const gz = Math.min(Math.max(z / STEP, 0), NODES - 1.001);
  const i = Math.floor(gx);
  const j = Math.floor(gz);
  const fx = gx - i;
  const fz = gz - j;
  const k = j * NODES + i;
  const h00 = h[k];
  const h11 = h[k + NODES + 1];
  return fx > fz
    ? h00 + fx * (h[k + 1] - h00) + fz * (h11 - h[k + 1])
    : h00 + fz * (h[k + NODES] - h00) + fx * (h11 - h[k + NODES]);
}

const rad = Math.PI / 180;
const A = 6378137;
const F = 1 / 298.257223563;
const E2 = F * (2 - F);

function meridian(lat: number) {
  const e4 = E2 * E2;
  const e6 = e4 * E2;
  return (
    A *
    ((1 - E2 / 4 - (3 * e4) / 64 - (5 * e6) / 256) * lat -
      ((3 * E2) / 8 + (3 * e4) / 32 + (45 * e6) / 1024) * Math.sin(2 * lat) +
      ((15 * e4) / 256 + (45 * e6) / 1024) * Math.sin(4 * lat) -
      ((35 * e6) / 3072) * Math.sin(6 * lat))
  );
}

/** Transverse Mercator, matching the projection used to build the map. */
export function toWorld(lat: number, lon: number, origin: [number, number]) {
  const p = lat * rad;
  const s = Math.sin(p);
  const c = Math.cos(p);
  const n = A / Math.sqrt(1 - E2 * s * s);
  const t = (s / c) ** 2;
  const g = (E2 / (1 - E2)) * c * c;
  const a = (lon - origin[0]) * rad * c;
  const x = n * (a + ((1 - t + g) * a ** 3) / 6);
  const y =
    meridian(p) -
    meridian(origin[1] * rad) +
    n * (s / c) * (a ** 2 / 2 + ((5 - t + 9 * g) * a ** 4) / 24);
  return { x, z: -y };
}

export function toLatLon(x: number, z: number, origin: [number, number]) {
  let lat = origin[1] - z / 110800;
  let lon = origin[0] + x / (111320 * Math.cos(origin[1] * rad));
  for (let i = 0; i < 4; i++) {
    const w = toWorld(lat, lon, origin);
    lat += (w.z - z) / 110800;
    lon += (x - w.x) / (111320 * Math.cos(lat * rad));
  }
  return { lat, lon };
}
