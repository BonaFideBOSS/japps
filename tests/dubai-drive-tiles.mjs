// Reads the finished tiles of Dubai Drive for dubai-drive-city.test.mjs: roads with
// their lanes, barriers, areas and buildings, all in metres from the middle of a tile,
// x to the east and z to the south. `DUBAI_PUBLIC` names the folder of another build.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks, stripTypeScriptTypes } from "node:module";
import { gunzipSync } from "node:zlib";

registerHooks({
  resolve(specifier, context, next) {
    if (/^\.{1,2}\//.test(specifier) && !/\.\w+$/.test(specifier))
      return next(`${specifier}.ts`, context);
    return next(specifier, context);
  },
  // Node leaves out types, but some classes of the page need more than that.
  load(address, context, next) {
    if (!address.endsWith(".ts")) return next(address, context);
    const text = readFileSync(new URL(address), "utf8");
    if (!/constructor\([^)]*\bprivate\b/.test(text))
      return next(address, context);
    const source = stripTypeScriptTypes(text, { mode: "transform" });
    return { format: "module", shortCircuit: true, source };
  },
});
export const game = "../src/features/games/dubai-drive";
const { decodeLines, unpack } = await import(`${game}/format.ts`);
const { decodeHeights, decodeRelief, TILE } = await import(`${game}/grid.ts`);
const { inside, tileGround } = await import(`${game}/mesh.ts`);
const { lanesOf } = await import(`${game}/roads.ts`);

const folder = process.env.DUBAI_PUBLIC ?? "../public/dubai/";
export const has = (name) =>
  existsSync(new URL(folder + name, import.meta.url));
export const file = (name) =>
  readFileSync(new URL(folder + name, import.meta.url));
const plain = (name) => {
  const { buffer, byteOffset, byteLength } = gunzipSync(file(name));
  return buffer.slice(byteOffset, byteOffset + byteLength);
};
export const packed = (name) => unpack(plain(name));
export const map = JSON.parse(file("map.json"));
export const survey = JSON.parse(file("bodies.json"));

// ----- small things -----

export const mix = (a, b, t) => a + (b - a) * t;
export const total = (list) => list.reduce((sum, v) => sum + v, 0);
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
export const unit = (a, b) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
/** Least and largest x and z of points in a row. */
export function boxOf(p) {
  const box = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < p.length; i++) {
    const at = (i % 2) * 2;
    if (p[i] < box[at]) box[at] = p[i];
    if (p[i] > box[at + 1]) box[at + 1] = p[i];
  }
  return box;
}
/** Is a place inside of an area with its box? */
export const holds = ({ p, box }, x, z) =>
  x > box[0] &&
  x < box[1] &&
  z > box[2] &&
  z < box[3] &&
  inside(p, p.length / 2, x, z);

/** Things by squares of some metres, so that only what is near gets compared. */
export class Squares {
  cells = new Map();
  constructor(size) {
    this.size = size;
  }
  /** Puts a thing into every square that a box touches. */
  add(thing, [x0, x1, z0, z1], more = 0) {
    const [i0, i1, j0, j1] = [x0 - more, x1 + more, z0 - more, z1 + more].map(
      (v) => Math.floor(v / this.size),
    );
    for (let i = i0; i <= i1; i++)
      for (let j = j0; j <= j1; j++) {
        const list = this.cells.get(i * 65536 + j);
        if (!list) this.cells.set(i * 65536 + j, [thing]);
        else if (list[list.length - 1] !== thing) list.push(thing);
      }
  }
  at(x, z) {
    const [i, j] = [Math.floor(x / this.size), Math.floor(z / this.size)];
    return this.cells.get(i * 65536 + j) ?? [];
  }
}

/** Collects what breaks a rule. A little of it may stay, up to `most`. */
export class Faults {
  list = [];
  constructor(most, unit) {
    Object.assign(this, { most, unit });
  }
  add(text, size = 1) {
    this.list.push({ text, size });
  }
  check() {
    const { list, most, unit } = this;
    const sum = total(list.map(({ size }) => size));
    const worst = list
      .toSorted((a, b) => b.size - a.size)
      .slice(0, 9)
      .map(
        ({ text, size }) =>
          `\n  ${text}${size === 1 ? "" : `, ${+size.toFixed(1)}`}`,
      );
    assert.ok(
      sum <= most,
      `${+sum.toFixed(1)} ${unit}, at most ${Math.round(most)}:${worst.join("")}`,
    );
  }
}

// ----- lines: roads and barriers -----

/** Spots along a line, some `step` metres apart; each stands for `long` metres. */
export function* along({ line, long }, step) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = b.s - a.s;
    if (l < 1e-6) continue;
    const n = Math.max(Math.round(l / step), 1);
    const [dx, dz] = [(b.x - a.x) / l, (b.z - a.z) / l];
    for (let t = 0.5 / n; t < 1; t += 1 / n)
      yield {
        ...{ x: mix(a.x, b.x, t), z: mix(a.z, b.z, t), y: mix(a.y, b.y, t) },
        ...{ dx, dz, long: l / n, share: (a.s + l * t) / long },
        covered: a.covered && b.covered,
      };
  }
}
/** The metres of a line on which something is true, and the first such spot. */
export function stretch(line, step, test) {
  let [sum, first] = [0, null];
  for (const spot of along(line, step))
    if (test(spot)) {
      sum += spot.long;
      first ??= spot;
    }
  return [sum, first];
}
/** The place `right` metres beside a spot of a line, negative to its left. */
export const beside = ({ x, z, dx, dz }, right) => [
  x - dz * right,
  z + dx * right,
];

/** Finds the lines that pass at a place. */
export class Net {
  squares = new Squares(25);
  constructor(lines, reach = 0) {
    for (const road of lines)
      for (let i = 1; i < road.line.length; i++) {
        const [a, b] = [road.line[i - 1], road.line[i]];
        if (b.s - a.s < 1e-6) continue;
        const piece = { road, a, b };
        // In parts, or a long slanted one would fill half the tile.
        const n = Math.ceil((b.s - a.s) / 60);
        for (let k = 0; k < n; k++) {
          const ends = [k / n, (k + 1) / n];
          const p = ends.flatMap((t) => [mix(a.x, b.x, t), mix(a.z, b.z, t)]);
          this.squares.add(piece, boxOf(p), Math.max(...road.half) + reach);
        }
      }
  }
  /**
   * Every line within `reach` metres of a place: how far to the right of its middle
   * that is, and its half width, height and direction there.
   */
  at(x, z, reach = 0) {
    const found = [];
    for (const { road, a, b } of this.squares.at(x, z)) {
      const long = b.s - a.s;
      const [dx, dz] = [(b.x - a.x) / long, (b.z - a.z) / long];
      const on = (x - a.x) * dx + (z - a.z) * dz;
      if (on < -reach - 0.01 || on > long + reach + 0.01) continue;
      const right = dx * (z - a.z) - dz * (x - a.x);
      const share = (a.s + on) / road.long;
      const half = mix(...road.half, share);
      if (Math.abs(right) > half + reach) continue;
      const y = mix(a.y, b.y, on / long);
      found.push({ road, right, half, share, dx, dz, y });
    }
    return found;
  }
}

/** Metres that a place lies inside of the lanes of a road, without its shoulders. */
export function inLanes({ road, right, half, share }) {
  const { lanes } = road;
  const count = lanes.forward + lanes.backward;
  if (!count) return -1;
  const first = half - Math.max(mix(...lanes.right, share), 0);
  const last = Math.max(first - mix(...lanes.width, share) * count, -half);
  return Math.min(first - right, right - last);
}

/** Areas of a tile, which come cut into squares of 50 m: the one at a place, or null. */
function areasOf(xy, counts, rings, kinds) {
  if (!rings) return () => null;
  const flat = decodeLines(xy, counts, 0.04);
  const squares = new Squares(50);
  let [ring, at] = [0, 0];
  rings.forEach((entry, k) => {
    const loops = [];
    for (let r = 0; r < (entry & 127); r++, ring++) {
      const p = flat.subarray(at * 2, (at + counts[ring]) * 2);
      loops.push({ p, box: boxOf(p) });
      at += counts[ring];
    }
    const [x0, x1, z0, z1] = loops[0].box;
    const [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2];
    squares.add({ kind: kinds?.[k], loops }, [x, x, z, z]);
  });
  return (x, z, wanted = () => true) =>
    squares
      .at(x, z)
      .find(
        ({ kind, loops: [outer, ...holes] }) =>
          wanted(kind) &&
          holds(outer, x, z) &&
          !holes.some((hole) => holds(hole, x, z)),
      ) ?? null;
}

// ----- a tile -----

/** Bits of a road, and the kinds of tracks. */
export const [ONEWAY, LINK, UNPAVED, CROSSING] = [1, 2, 4, 8];
export const [TRAM, METRO] = [21, 23];
/** Styles of buildings, and the types that cards know; see tiles.py. */
export const [HOUSE, ROOF, DECK, ROCK, TANK] = [0, 6, 7, 8, 9];
export const [HOME, , , HALL] = [0, 1, 2, 3];
/** Numbers for each kind of house, block or hall that a tile uses. */
const ROW = 60;

const lazy = (own, name, make) => {
  const value = make();
  Object.defineProperty(own, name, { value });
  return value;
};
const blocks = new Map();

export class Tile {
  constructor(name) {
    this.name = name;
    const [i, j] = name.split("_").map(Number);
    this.middle = [map.x0 + (i + 0.5) * TILE, map.z0 + (j + 0.5) * TILE];
    this.packed = packed(`tiles/${name}.bin`);
    Object.assign(this, this.packed);
    const street = `street/${name}.bin`;
    this.street = has(street) ? packed(street) : { arrays: {}, meta: {} };
  }
  where(x, z) {
    const [cx, cz] = this.middle;
    return `${this.name} at ${Math.round(cx + x)},${Math.round(cz + z)}`;
  }

  /** Everything that roads.ts draws as a ribbon: points with their height above ground. */
  get roads() {
    const { r_n = [], r_a, r_z, r_xr, r_f, r_name, r_xy } = this.arrays;
    const xy = r_n.length ? decodeLines(r_xy, r_n, 0.1) : [];
    let at = 0;
    const read = (n, k) => {
      const line = [];
      let [s, top, low] = [0, -Infinity, Infinity];
      for (let i = 0; i < n; i++, at++) {
        const x = xy[at * 2] + r_xr[at * 3] / 100;
        const z = xy[at * 2 + 1] + r_xr[at * 3 + 1] / 100;
        const y = r_z[at] / 10 + r_xr[at * 3 + 2] / 100;
        if (i) s += Math.hypot(x - line[i - 1].x, z - line[i - 1].z);
        line.push({ x, z, y, s, covered: (r_f[at] & 2) > 0 });
        [top, low] = [Math.max(top, y), Math.min(low, y)];
      }
      const [kind, flag, w0, w1, , many] = r_a.subarray(k * 6, k * 6 + 6);
      const level = !top && !low;
      return {
        ...{ k, kind, flag, line, long: s || 1, top, low, level },
        name: this.meta.streets[r_name[k]] || `a road of class ${kind}`,
        half: [w0 / 16, w1 / 16],
        lanes: lanesOf(this.arrays, k),
        // Junction areas draw no ribbon of their own: fills have to lie there.
        hollow: level && kind <= 8 && ((many >> 4) & 1) > 0,
      };
    };
    return lazy(this, "roads", () => Array.from(r_n, read));
  }
  get net() {
    const wanted = ({ kind }) => kind <= 8 || kind === TRAM || kind === METRO;
    return lazy(this, "net", () => new Net(this.roads.filter(wanted), 1.5));
  }
  /** Roads whose lanes hold a place at height `y`, by more than `deep` metres. */
  lanesAt(x, z, y, deep) {
    return this.net
      .at(x, z)
      .filter(
        (q) =>
          q.road.kind <= 8 &&
          !(q.road.flag & UNPAVED || q.road.hollow) &&
          Math.abs(q.y - y) < 0.8 &&
          inLanes(q) > deep,
      );
  }
  /** Is there asphalt at a place on the ground, painted or filled in? */
  paved(x, z, but = null) {
    const ribbon = ({ road }) => road.kind <= 8 && !road.hollow && road !== but;
    return this.fill(x, z) !== null || this.net.at(x, z).some(ribbon);
  }
  get fill() {
    const { f_xy, f_n, f_r } = this.arrays;
    return lazy(this, "fill", () => areasOf(f_xy, f_n, f_r));
  }
  /** Pavements, medians and verges by their style. */
  get paving() {
    const { q_xy, q_n, q_r, q_s } = this.street.arrays;
    return lazy(this, "paving", () => areasOf(q_xy, q_n, q_r, q_s));
  }

  /** Barriers on the ground and parapets of bridges, see verges.ts for their codes. */
  get barriers() {
    const { e_n = [], e_k, e_z, e_xy } = this.arrays;
    const xy = e_n.length ? decodeLines(e_xy, e_n, 0.04) : [];
    let at = 0;
    const read = (n, k) => {
      const line = [];
      let s = 0;
      for (let i = 0; i < n; i++, at++) {
        const [x, z] = [xy[at * 2], xy[at * 2 + 1]];
        if (i) s += Math.hypot(x - line[i - 1].x, z - line[i - 1].z);
        line.push({ x, z, y: e_z[at] / 100, s });
      }
      return { code: e_k[k], line, long: s || 1, half: [0, 0] };
    };
    return lazy(this, "barriers", () => Array.from(e_n, read));
  }

  /** Signs, posts and other things of one kind beside the streets. */
  things(kind) {
    const { p_k = [], p_xz, p_y, p_t, p_a } = this.street.arrays;
    const { words } = this.street.meta;
    return Array.from(p_k, (_, i) => i)
      .filter((i) => p_k[i] === kind)
      .map((i) => ({
        ...{ i, x: p_xz[i * 2] * 0.04, z: p_xz[i * 2 + 1] * 0.04 },
        ...{ y: p_y[i] / 100, turn: p_a[i] / 5000, text: words[p_t[i]] },
      }));
  }

  /** Outer rings of all buildings with their ground area and heights. */
  get houses() {
    const { b_n, b_rings = [], b_z, b_s, b_f, b_y, hs } = this.arrays;
    const xy = b_n ? decodeLines(this.arrays.b_xy, b_n, 0.1) : [];
    let [ring, at] = [0, 0];
    const read = (rings, k) => {
      const n = b_n[ring];
      const p = xy.subarray(at * 2, (at + n) * 2);
      for (let r = 0; r < rings; r++) at += b_n[ring++];
      let [x, z, twice] = [0, 0, 0];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        x += p[i * 2] / n;
        z += p[i * 2 + 1] / n;
        twice += p[j * 2] * p[i * 2 + 1] - p[i * 2] * p[j * 2 + 1];
      }
      const row = b_f?.[k * 2 + 1] ?? 0;
      const yard = [0, 1, 2, 3].map((i) => b_y?.[i * b_rings.length + k] ?? 0);
      return {
        ...{ k, p, n, x, z, box: boxOf(p), style: b_s[k] },
        ...{ area: Math.abs(twice) / 2, turn: Math.sign(twice) },
        ...{ foot: b_z[k * 2] / 10, top: b_z[k * 2 + 1] / 10 },
        type: row && hs ? hs[(row - 1) * ROW] : -1,
        garden: yard.some(Boolean),
      };
    };
    return lazy(this, "houses", () => Array.from(b_rings, read));
  }
  /** Houses by squares of 40 m. */
  get town() {
    return lazy(this, "town", () => {
      const town = new Squares(40);
      for (const b of this.houses) town.add(b, b.box);
      return town;
    });
  }

  /** Height of the terrain with raised decks; without them as `ground`. */
  get land() {
    const [i, j] = this.name.split("_").map(Number);
    const key = `ground/${i >> 2}_${j >> 2}.bin`;
    if (!blocks.has(key)) blocks.set(key, plain(key));
    const data = blocks.get(key);
    const [heights, relief] = [decodeHeights(data), decodeRelief(data)];
    return lazy(this, "land", () => tileGround(heights, i, j, relief));
  }
  get ground() {
    return lazy(this, "ground", () => this.land.bare ?? this.land);
  }
}

/** Up to `n` by `n` places spread over the ground of a building. */
export function spotsOf(b, n) {
  const at = Array.from({ length: n }, (_, k) => (k + 0.5) / n);
  const [x0, x1, z0, z1] = b.box;
  return at
    .flatMap((u) => at.map((v) => [mix(x0, x1, u), mix(z0, z1, v)]))
    .filter(([x, z]) => holds(b, x, z));
}
/** Width and length of the smallest rectangle around a building. */
export function sizeOf({ p, n }) {
  const boxes = Array.from({ length: n }, (_, i) => {
    const at = (k) => [p[(k % n) * 2], p[(k % n) * 2 + 1]];
    const [dx, dz] = unit(at(i), at(i + 1));
    const turned = Array.from(p, (v, k) =>
      k % 2 ? v * dx - p[k - 1] * dz : v * dx + p[k + 1] * dz,
    );
    const [x0, x1, z0, z1] = boxOf(turned);
    return [x1 - x0, z1 - z0];
  });
  const [least] = boxes.sort((a, b) => a[0] * a[1] - b[0] * b[1]);
  return least.sort((a, b) => a - b);
}
