// Kerbs, pavements, signs and street furniture of one 250 m square, built in
// the worker from public/dubai/street and shown only close to the camera.

import { decodeLines, type Packed } from "./format";
import { paverAt } from "./homes/style";
import { drape, type Ground, hash, type MeshData, offsets } from "./mesh";
import { flatten } from "./roads";
import {
  ARCHES,
  BRUSHED,
  CONCRETE,
  crease,
  DECAL,
  GLASS,
  KERB,
  KERB_BW,
  KERB_WHITE,
  KERB_YB,
  LAID,
  LAMP,
  type Look,
  MAST_AMBER,
  MAST_WHITE,
  METAL,
  PAINT,
  PAVERS,
  PAVING,
  PLAIN,
  ROAD,
  SIGN,
  SIGN_BACK,
  SIGNAL,
  Solid,
  sweep,
  TACTILE,
  TEXT,
  VERGE,
} from "./solid";
import {
  arrowBoard,
  boardWidth,
  drawBoard,
  lampOf,
  spikes,
  strips,
  vergeCold,
  vergeHeads,
  vergeLamp,
  vergePools,
} from "./verges";

export const CHUNK = 250;
const PER = 8;
/** Pavements stand this far above the terrain, kerbs a touch higher. */
const PATH = ROAD + 0.15;

export interface StreetText {
  mesh: MeshData;
  width: number;
  height: number;
  plates: Plate[];
}
interface Plate {
  text: string;
  panel: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface StreetData {
  mesh: MeshData | null;
  text: StreetText | null;
}

// ----- pictures on signs and on the road, one atlas cell each -----

export const ATLAS = 8;
const CELL = {
  arrow: 0,
  slow: 6,
  bus: 7,
  manhole: 8,
  square: 9,
  drain: 10,
  stop: 11,
  yield: 12,
  keep: 13,
  chevron: 14,
  crossing: 15,
  busSign: 16,
  parking: 17,
  poster: 18,
  rta: 19,
  limit: 20,
  number: 36,
  turn: 52,
};
export const LIMITS = [
  5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 140,
];
const cell = (k: number): [number, number, number, number] => {
  const e = 0.004;
  const [u, v] = [(k % ATLAS) / ATLAS, Math.floor(k / ATLAS) / ATLAS];
  return [u + e, v + e, u + 1 / ATLAS - e, v + 1 / ATLAS - e];
};

const grey: Look = [150, 154, 157, METAL];
const dark: Look = [44, 46, 48, METAL];
const black: Look = [22, 23, 25, PLAIN];
const white: Look = [226, 227, 224, PLAIN];
const wood: Look = [128, 86, 52, PLAIN];
const line: Look = [205, 204, 196, PAINT];
const stone: Look = [186, 180, 168, CONCRETE];
const glow: Look = [255, 236, 204, LAMP];
const brushed: Look = [181, 179, 174, BRUSHED];
const green: Look = [18, 168, 88, PLAIN];

// ----- lamps, shared with the instanced far view -----

type Head = readonly [y: number, reach: number, side?: number];
/**
 * Lit heads of each lamp type: height, reach towards the road (behind the pole
 * if negative) and along it. The first four stand all over the city, the others
 * belong to one district each, see street_tiles.py.
 */
export const lampHeads: readonly (readonly Head[])[] = [
  [
    [13.9, 2.5],
    [13.9, -2.5],
  ],
  [[11.9, 2.4]],
  [
    [6.6, 0.75],
    [6.6, -0.75],
  ],
  [[8.4, 1.5]],
  // Downtown boulevard: one long flat blade across a silver needle.
  [
    [9.05, 1.2],
    [9.05, -0.8],
  ],
  // Median of Sheikh Zayed Road: a tall T.
  [
    [18.8, 1.9],
    [18.8, -1.9],
  ],
  // Its service roads: two heads, one above the other.
  [
    [10.9, 1.9],
    [9.8, 1.35],
  ],
  // Khalid Bin Waleed Road and Baniyas Square: a crown of four.
  [
    [14.2, 1.5],
    [14.2, -1.5],
    [14.2, 0, 1.5],
    [14.2, 0, -1.5],
  ],
  // 2nd December Street: a big arm for the road, a small one for the walk.
  [
    [9.1, 2.7],
    [6.5, -1.25],
  ],
  // The Walk: dark square post with one flat arm.
  [[7.9, 1.05]],
  // From ten on: main roads after pictures.
  ...vergeHeads,
];
/** White light instead of sodium amber. */
export const lampCold = [4, 9, ...vergeCold];
/** Width of the pool of light under each type, and how far out it lies. */
export const lampPools: readonly (readonly [number, number])[] = [
  [46, 0],
  [34, 3.9],
  [17, 0],
  [24, 3],
  [30, 0.4],
  [58, 0],
  [32, 3.2],
  [46, 0],
  [30, 3.4],
  [22, 2.4],
  ...vergePools,
];

/** A street light. `far` gives a slim version that hides inside the full one. */
export function lamp(
  s: Solid,
  type: number,
  far = false,
  stretch = 1,
  box = 0,
) {
  const from = s.count;
  if (type > 9) vergeLamp(s, type - 10, far, stretch, box);
  else plainLamp(s, type, far);
  // Poles show faintly at night, lit by their own lamp.
  const top = lampHeads[type][0][0] * stretch;
  const { mat, uv, position } = s;
  const foot = position[from * 3 + 1];
  for (let i = from; i < s.count; i++) {
    if (mat[i * 4 + 3] !== METAL) continue;
    const y = position[i * 3 + 1] - foot;
    mat[i * 4 + 3] = lampCold.includes(type) ? MAST_WHITE : MAST_AMBER;
    uv[i * 2] = Math.max(top - y, 0);
    uv[i * 2 + 1] = y;
  }
}

/** The ten lamps from before the main roads were looked at, see street_tiles.py. */
function plainLamp(s: Solid, type: number, far: boolean) {
  const heads = lampHeads[type];
  const [top] = heads[0];
  const metal: Look =
    type === 2 || type === 9
      ? dark
      : type === 4
        ? [198, 201, 204, METAL]
        : grey;
  const thin = far ? 0.45 : 1;
  const r =
    [0.15, 0.12, 0.09, 0.09, 0.13, 0.2, 0.11, 0.16, 0.12, 0.08][type] * thin;
  if (type === 4) {
    // The blade crosses at three fifths of the height, a little askew.
    if (far) s.tube([0, 0, 0], [0, 15, 0], r, 0.02, 3, metal);
    else
      s.turned(
        [
          [0.24, -0.2],
          [0.24, 0.05],
          [r, 0.08],
          [r * 0.8, 6],
          [0.015, 15],
        ],
        8,
        metal,
      );
    const slab: Look = [38, 38, 40, METAL];
    const [a, b, w] = [-1.55, 2.45, far ? 0.14 : 0.2];
    const y = (z: number) => 9 + z * 0.07;
    for (const e of [0, 0.13]) {
      const p: [number, number, number][] = [
        [-w, y(a) + e, a],
        [w, y(a) + e, a],
        [w, y(b) + e, b],
        [-w, y(b) + e, b],
      ];
      s.face(e ? p.reverse() : p, slab);
    }
    for (const e of [-w, w])
      s.face(
        [
          [e, y(a), a],
          [e, y(b), b],
          [e, y(b) + 0.13, b],
          [e, y(a) + 0.13, a],
        ],
        slab,
      );
    if (!far)
      for (const [, z] of heads)
        s.box(0.24, 0.02, 1.1, 0, y(z - 0.55) - 0.03, z, glow);
    return;
  }
  if (type === 9) {
    s.box(
      0.2 * (far ? 0.6 : 1),
      top + 0.1,
      0.2 * (far ? 0.6 : 1),
      0,
      0,
      0,
      metal,
    );
    s.box(0.12, 0.07, 1.5, 0, top - 0.02, 0.7, metal);
    if (!far) s.box(0.1, 0.02, 0.8, 0, top - 0.045, 1.0, glow);
    return;
  }
  const tip = type === 7 ? 0.95 : 0.55;
  if (!far) {
    s.turned(
      [
        [r * 2, -0.2],
        [r * 2, 0.12],
        [r * 1.35, 0.16],
        [r * 1.3, 1.1],
        [r, 1.16],
        [r * tip, top],
      ],
      8,
      metal,
    );
    // The foot of old posts is painted black.
    if (type === 3)
      s.turned(
        [
          [r * 1.42, 0.12],
          [r * 1.4, 0.8],
        ],
        8,
        black,
      );
  } else s.tube([0, 0, 0], [0, top, 0], r, r * tip, 3, metal);
  for (const [y, z, x = 0] of heads) {
    const d = Math.sign(z);
    const out = Math.abs(z);
    if (type === 2) {
      // A curled bracket with a lantern on either side.
      s.tube(
        [0, y - 0.35, 0],
        [0, y + 0.18, out * d],
        0.03,
        0.03,
        far ? 3 : 5,
        dark,
      );
      if (!far)
        s.turned(
          [
            [0.02, y + 0.22],
            [0.26, y + 0.1],
            [0.24, y + 0.02],
          ],
          8,
          dark,
          0,
          out * d,
        );
      s.turned(
        [
          [0.02, y - 0.3],
          [0.16, y - 0.26],
          [0.2, y + 0.02],
        ],
        far ? 4 : 8,
        glow,
        0,
        out * d,
      );
      continue;
    }
    if (type === 7) {
      // Flood heads on a ring around the mast.
      const l = Math.hypot(x, z);
      const [u, v] = [x / l, z / l];
      s.tube(
        [0, y, 0],
        [u * (l - 0.2), y + 0.05, v * (l - 0.2)],
        far ? 0.05 : 0.045,
        0.04,
        far ? 3 : 6,
        metal,
      );
      if (far)
        s.tube(
          [u * (l - 0.3), y, v * (l - 0.3)],
          [u * (l + 0.3), y, v * (l + 0.3)],
          0.12,
          0.12,
          3,
          metal,
        );
      else {
        const [w, h] = [Math.abs(u) > 0.5 ? 0.7 : 0.42, x ? 0.42 : 0.7];
        s.box(w, 0.14, h, x, y, z, metal);
        s.box(w * 0.75, 0.025, h * 0.75, x, y - 0.026, z, glow);
      }
      continue;
    }
    if (far) {
      const tip = [0, y + 0.02, (out - 0.3) * d] as const;
      s.tube([0, y - 0.5, 0], tip, 0.04, 0.03, 3, metal);
      s.tube(tip, [0, y + 0.02, (out + 0.3) * d], 0.12, 0.12, 3, metal);
      continue;
    }
    const a = [0, y - 0.55, 0] as const;
    const b = [0, y - 0.06, out * 0.45 * d] as const;
    const c = [0, y + 0.08, (out - 0.3) * d] as const;
    s.tube(a, b, 0.05, 0.045, 6, metal);
    s.tube(b, c, 0.045, 0.04, 6, metal);
    s.box(0.3, 0.09, 0.8, 0, y + 0.03, out * d, metal);
    s.box(0.22, 0.025, 0.56, 0, y + 0.004, out * d, glow);
  }
}

// ----- the square -----

export function buildStreet(
  { arrays, meta }: Packed,
  c: number,
  land: Ground,
): StreetData {
  const ground = land.bare ?? land;
  const s = new Solid();
  pavements(arrays, c, ground, s);
  kerbs(arrays, c, ground, s);
  const plates: Hanging[] = [];
  furniture(arrays, meta.words as string[], c, ground, s, plates);
  strips(arrays, range(arrays.h_c, c), ground, s);
  return { mesh: s.build(), text: lettering(plates) };
}

/** Where the entries of one square start and end in a list sorted by square. */
function range(list: ArrayLike<number> | undefined, c: number) {
  let a = 0;
  const n = list?.length ?? 0;
  if (!list) return [0, 0];
  while (a < n && list[a] < c) a++;
  let b = a;
  while (b < n && list[b] === c) b++;
  return [a, b];
}

/** Decode only the wanted lines; each one carries its own start. */
function pick(
  xy: ArrayLike<number>,
  counts: ArrayLike<number>,
  from: number,
  to: number,
) {
  let at = 0;
  for (let i = 0; i < from; i++) at += counts[i];
  const part = Array.prototype.slice.call(counts, from, to) as number[];
  const size = part.reduce((a, b) => a + b, 0);
  return {
    counts: part,
    xy: decodeLines(
      Array.prototype.slice.call(xy, at * 2, (at + size) * 2) as number[],
      part,
      0.04,
    ),
  };
}

function pavements(
  arrays: Packed["arrays"],
  c: number,
  ground: Ground,
  s: Solid,
) {
  const { q_c, q_s, q_a, q_r, q_n, q_xy } = arrays;
  const [a, b] = range(q_c, c);
  if (a === b) return;
  let before = 0;
  for (let i = 0; i < a; i++) before += q_r[i];
  let rings = 0;
  for (let i = a; i < b; i++) rings += q_r[i];
  const { xy, counts } = pick(q_xy, q_n, before, before + rings);
  const [cx, cz] = middle(c);
  let ring = 0;
  let at = 0;
  s.place(0, 0, 0);
  for (let i = a; i < b; i++) {
    const turn = ((q_a[i] * 1) / 180) * Math.PI;
    const [ca, sa] = [Math.cos(turn), Math.sin(turn)];
    // Beside main roads: level with the asphalt from 30, behind a kerb from 36.
    const verge = q_s[i] >= 30 && q_s[i] < 40 ? q_s[i] - 30 : -1;
    // From ten upwards the paving belongs to one district, from forty upwards
    // to a community, see paver_of in communities.py.
    const laid = q_s[i] >= 40 ? paverAt(q_s[i] - 40) : null;
    const look: Look = laid
      ? [
          Number.parseInt(laid.tone.slice(1, 3), 16),
          Number.parseInt(laid.tone.slice(3, 5), 16),
          Number.parseInt(laid.tone.slice(5, 7), 16),
          LAID + laid.pattern,
        ]
      : verge >= 0
        ? [verge, 0, 0, VERGE]
        : q_s[i] > 9
          ? [q_s[i] - 9, 0, 0, PAVERS]
          : [200, 200, 200, PAVING + q_s[i]];
    const holes: number[] = [];
    let count = 0;
    const first = ring;
    for (let r = 0; r < q_r[i]; r++, ring++) {
      if (r) holes.push(count);
      count += counts[ring];
    }
    const flat = xy.subarray(at * 2, (at + count) * 2);
    at += count;
    const lift =
      verge >= 0 && verge < 6
        ? ROAD - 0.012
        : PATH - (q_s[i] === 8 || verge >= 6 ? 0.03 : 0);
    flatten(
      flat,
      holes,
      (x, z) => {
        const [u, v] = [x - cx, z - cz];
        return s.vertex(
          [x, ground(x, z) + lift, z],
          [0, 1, 0],
          look,
          u * ca - v * sa,
          u * sa + v * ca,
        );
      },
      s.index,
    );
    // Close the outer edge down to the ground. It leans inwards, so that it
    // stays behind the kerbs.
    let from = 0;
    for (let r = first; r < ring && (verge < 0 || verge > 5); r++) {
      const n = counts[r];
      for (let k = 0; k < n; k++) {
        const [p, q] = [from + k, from + ((k + 1) % n)];
        const [ax, az] = [flat[p * 2], flat[p * 2 + 1]];
        const [bx, bz] = [flat[q * 2], flat[q * 2 + 1]];
        // Edges on the cutting grid continue in the next piece.
        if (
          Math.abs(ax - bx) < 0.05 &&
          Math.abs(ax / 50 - Math.round(ax / 50)) < 0.001
        )
          continue;
        if (
          Math.abs(az - bz) < 0.05 &&
          Math.abs(az / 50 - Math.round(az / 50)) < 0.001
        )
          continue;
        const l = Math.hypot(bx - ax, bz - az);
        if (l < 0.05) continue;
        // Outer rings run anticlockwise on the map, holes the other way.
        const [nx, nz] = [-(bz - az) / l, (bx - ax) / l];
        const [ga, gb] = [ground(ax, az), ground(bx, bz)];
        const w = 0.04;
        s.face(
          [
            [ax - nx * w, ga - 0.05, az - nz * w],
            [bx - nx * w, gb - 0.05, bz - nz * w],
            [bx, gb + lift, bz],
            [ax, ga + lift, az],
          ],
          stone,
          [
            [0, 0],
            [l, 0],
            [l, 0.2],
            [0, 0.2],
          ],
        );
      }
      from += n;
    }
  }
}

const middle = (c: number) => [
  ((c % PER) + 0.5 - PER / 2) * CHUNK,
  (Math.floor(c / PER) + 0.5 - PER / 2) * CHUNK,
];

function kerbs(arrays: Packed["arrays"], c: number, ground: Ground, s: Solid) {
  const { k_c, k_k, k_n, k_xy } = arrays;
  const [a, b] = range(k_c, c);
  if (a === b) return;
  const { xy, counts } = pick(k_xy, k_n, a, b);
  let at = 0;
  for (let k = a; k < b; k++) {
    let path: number[][] = [];
    for (let i = 0; i < counts[k - a]; i++, at++)
      path.push([xy[at * 2], 0, xy[at * 2 + 1], 0]);
    path = drape(path, ground);
    for (const p of path) p[1] = ground(p[0], p[2]);
    const code = k_k[k] & 7;
    const top = code === 1 ? ROAD + 0.018 : PATH + 0.006;
    const side = offsets(path);
    sweep(
      s,
      path,
      side,
      code === 1
        ? [
            [0.15, top],
            [0, top - 0.012],
          ]
        : [
            [0.15, top],
            [0.025, top],
            [0, top - 0.03],
            [-0.008, ROAD - 0.03],
          ],
      KERBS[code] ?? KERBS[2],
    );
    // A strip of plain paving that follows the kerb.
    const band = BANDS[k_k[k] >> 3];
    if (band)
      sweep(
        s,
        path,
        side,
        [
          [0.15 + band[0], PATH + 0.004],
          [0.15, PATH + 0.004],
        ],
        band[1],
      );
  }
}

/** Kerbs by code: dropped, plain, black and white, white and bare, granite. */
const KERBS: Record<number, Look> = {
  1: [182, 178, 168, KERB],
  2: [186, 183, 176, KERB],
  3: [214, 212, 204, KERB_BW],
  4: [128, 125, 120, KERB_WHITE],
  5: [142, 143, 145, KERB],
  6: [214, 212, 204, KERB_YB],
};
/** Width and look of the strip behind the kerb, by its number. */
const BANDS: Record<number, [number, Look]> = {
  1: [0.9, [7, 0, 0, PAVERS]],
  2: [0.4, [7, 0, 0, PAVERS]],
  // Pale granite on The Walk, dark grey on the boulevard: byte 3 is brightness.
  3: [1.1, [7, 255, 210, PAVERS]],
  4: [0.42, [7, 255, 52, PAVERS]],
};

interface Hanging {
  text: string;
  panel: boolean;
  /** Centre, half width, bottom and top in metres, and heading. */
  at: [number, number, number];
  angle: number;
  offset: [number, number];
  width: number;
  height: number;
  depth: number;
  /** The whole plate, where the lettering covers only its middle. */
  whole?: number;
}

function furniture(
  arrays: Packed["arrays"],
  words: string[],
  c: number,
  ground: Ground,
  s: Solid,
  plates: Hanging[],
) {
  const { p_c, p_k, p_xz, p_y, p_a, p_m, p_t } = arrays;
  const [from, to] = range(p_c, c);
  /**
   * When a signal turns green: the approaches of a junction take turns, and
   * each junction, known by the first of its signals, starts at another time.
   */
  const cycle = (i: number) => {
    let first = i;
    for (let k = 0; k < i && first === i; k++) {
      if (p_k[k] < 10 || p_k[k] > 12) continue;
      const [dx, dz] = [0, 1].map((e) => p_xz[k * 2 + e] - p_xz[i * 2 + e]);
      if (Math.hypot(dx, dz) * 0.04 < 45) first = k;
    }
    const turned = (p_a[i] / 5000 + 0.6) % Math.PI;
    const cross = Math.abs(turned - Math.PI / 2) >= 0.4;
    return ((first * 7) % 16) * 16 + (cross ? 8 : 0);
  };
  for (let i = from; i < to; i++) {
    const kind = p_k[i];
    const [x, z] = [p_xz[i * 2] * 0.04, p_xz[i * 2 + 1] * 0.04];
    const lift = p_y[i] / 100;
    const angle = p_a[i] / 5000;
    const [m, n] = [p_m[i * 2], p_m[i * 2 + 1]];
    const base = ground(x, z);
    // Things beside a level road stand on the pavement.
    const stand = lift > 0.02 ? base + lift + ROAD : base + PATH;
    const seed = hash(x, z);
    if (kind >= 50 || kind === 34 || kind === 35) {
      if (lift > 0.05) continue;
      if (kind === 56) ramp(s, x, base, z, angle, m / 8);
      else if (kind === 34 || kind === 35) {
        s.place(x, base + ROAD, z, angle);
        gate(s, kind === 34, m / 8);
      } else ground_(s, ground, x, z, angle, kind, m, n);
      continue;
    }
    s.place(x, stand, z, angle);
    if (kind <= 9) lamp(s, kind);
    else if (kind >= 13 && kind <= 19)
      lamp(s, kind - 3, false, lampOf(kind - 3 + m * 256)[1], n);
    else if (kind === 46) spikes(s, m / 10, n);
    else if (kind === 47) arrowBoard(s, m > 0, lift > 0.02);
    else if (kind === 10) mast(s, m / 8, n, cycle(i));
    else if (kind === 11) {
      s.tube([0, 0, 0], [0, 3.6, 0], 0.06, 0.055, 8, grey);
      signal(s, 0, 2.5, 0.12, cycle(i));
    } else if (kind === 12) {
      s.tube([0, 0, 0], [0, 2.9, 0], 0.05, 0.05, 6, grey);
      walkSignal(s, cycle(i));
    } else if (kind === 27) {
      s.tube([0, 0, 0], [0, 2.75, 0], 0.035, 0.035, 6, grey);
      const w = 1.5;
      s.box(w + 0.05, 0.46, 0.03, 0, 2.28, 0, white);
      for (const turned of [0, Math.PI])
        plates.push({
          text: words[p_t[i]],
          panel: false,
          at: [x, stand, z],
          angle: angle + turned,
          offset: [0, 2.3],
          width: w,
          height: 0.42,
          depth: 0.022,
        });
    } else if (kind === 28) {
      // Plates of the gantries in verges.ts.
      const text = words[p_t[i]];
      plates.push({
        text,
        panel: true,
        at: [x, base + ROAD + lift, z],
        angle,
        offset: [0, 0],
        width: boardWidth(text, m / 8),
        whole: m / 8,
        height: n / 25,
        depth: 0.066,
      });
    } else if (kind >= 20 && kind <= 26) sign(s, kind, m);
    else thing(s, kind, seed, m, n);
  }
}

/** Paint, covers and bay lines that lie flat on the road. */
function ground_(
  s: Solid,
  ground: Ground,
  x: number,
  z: number,
  angle: number,
  kind: number,
  m: number,
  n: number,
) {
  const [ca, sa] = [Math.cos(angle), Math.sin(angle)];
  s.place(0, 0, 0);
  /** A flat picture: half width, near and far end in model space. */
  const lay = (
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    look: Look,
    uv: readonly [number, number, number, number],
    lift = 0.014,
  ) => {
    // Seen by a driver heading for +z, the picture's right side is at -x.
    const corners = [
      [x0, z0, uv[2], uv[3]],
      [x0, z1, uv[2], uv[1]],
      [x1, z1, uv[0], uv[1]],
      [x1, z0, uv[0], uv[3]],
    ].map(([u, v, a, b]) => [x + u * ca + v * sa, z - u * sa + v * ca, a, b]);
    crease(corners, (piece) => {
      const first = s.count;
      for (const [px, pz, a, b] of piece)
        s.vertex([px, ground(px, pz) + ROAD + lift, pz], [0, 1, 0], look, a, b);
      for (let k = 2; k < piece.length; k++)
        s.index.push(first, first + k - 1, first + k);
    });
  };
  const paint: Look = [205, 204, 196, DECAL];
  if (kind === 52)
    lay(
      -0.75,
      0.75,
      -2.5,
      2.5,
      paint,
      cell(m > 6 ? CELL.turn + m - 7 : CELL.arrow + m - 1),
    );
  else if (kind === 53) lay(-1.25, 1.25, -1.7, 1.7, paint, cell(CELL.slow));
  else if (kind === 55) lay(-1.1, 1.1, -1.6, 1.6, paint, cell(CELL.bus));
  else if (kind === 54) {
    const k = LIMITS.indexOf(m);
    if (k >= 0) lay(-1, 1, -1.8, 1.8, paint, cell(CELL.number + k));
  } else if (kind === 50) {
    const iron: Look = [86, 84, 82, DECAL];
    const r = m ? 0.42 : 0.36;
    lay(-r, r, -r, r, iron, cell(m ? CELL.square : CELL.manhole));
  } else if (kind === 51)
    lay(-0.45, 0.45, -0.24, 0.24, [92, 90, 88, DECAL], cell(CELL.drain));
  else if (kind === 60) {
    for (const e of [-1.25, 1.25])
      lay(e - 0.05, e + 0.05, 0, 4.8, line, [0, 0, 0.1, 4.8]);
  } else if (kind === 61) {
    // Parallel bays: a broken outline with a T between two cars.
    const ends = m ? [0, 6.2] : [0, -6.2];
    for (const [k, e] of ends.entries()) {
      if (k && !n) continue;
      lay(e - 0.05, e + 0.05, 0.1, 2.3, line, [0, 0, 0.1, 2.2]);
      lay(e - 0.5, e + 0.5, 0.02, 0.12, line, [0, 0, 1, 0.1]);
    }
  }
}

/** A dropped kerb: a slope up to the pavement with yellow tactile paving. */
function ramp(
  s: Solid,
  x: number,
  base: number,
  z: number,
  angle: number,
  width: number,
) {
  s.place(x, base, z, angle);
  const w = width / 2;
  const [low, high] = [ROAD + 0.015, PATH + 0.002];
  const y = (d: number) => low + ((high - low) * d) / 1.27;
  const strip = (a: number, b: number, look: Look) =>
    s.face(
      [
        [-w, y(b), b],
        [-w, y(a), a],
        [w, y(a), a],
        [w, y(b), b],
      ].map((p) => p as unknown as [number, number, number]),
      look,
      [
        [-w, b],
        [-w, a],
        [w, a],
        [w, b],
      ],
    );
  strip(0.1, 0.5, stone);
  strip(0.5, 1.27, [214, 164, 44, TACTILE]);
  for (const e of [-1, 1]) {
    const corners: [number, number, number][] = [
      [w * e, y(0), 0],
      [w * e, y(1.27), 1.27],
      [w * e, high, 0],
    ];
    s.face(e > 0 ? corners : corners.reverse(), stone);
  }
}

function lens(
  s: Solid,
  x: number,
  y: number,
  z: number,
  look: Look,
  r: number,
  lit: number,
) {
  const first = s.count;
  const sides = 10;
  s.vertex([x, y, z], [0, 0, 1], look, lit, 0);
  for (let i = 0; i <= sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    s.vertex(
      [x + Math.cos(a) * r, y + Math.sin(a) * r, z],
      [0, 0, 1],
      look,
      lit,
      1,
    );
    if (i) s.index.push(first, first + i, first + i + 1);
  }
}

/**
 * A three-lamp head facing +z. Its lenses carry their number, from green to red,
 * on top of the cycle; street-material.ts lights them in turn.
 */
function signal(s: Solid, x: number, y: number, z: number, cycle: number) {
  // A black board with a white rim, as all over the city.
  s.box(0.72, 1.42, 0.02, x, y - 0.18, z - 0.012, white);
  s.box(0.62, 1.32, 0.03, x, y - 0.13, z, black);
  s.box(0.36, 1.06, 0.2, x, y, z + 0.02, black);
  const colors = [
    [40, 230, 120],
    [255, 176, 30],
    [255, 46, 34],
  ];
  colors.forEach(([r, g, b], i) => {
    const cy = y + 0.2 + i * 0.33;
    lens(s, x, cy, z + 0.235, [r, g, b, SIGNAL], 0.115, cycle + i);
    s.box(0.29, 0.02, 0.16, x, cy + 0.125, z + 0.29, black);
  });
}

function walkSignal(s: Solid, cycle: number) {
  s.box(0.32, 0.62, 0.16, 0, 2.2, 0.1, black);
  lens(s, 0, 2.66, 0.185, [255, 46, 34, SIGNAL], 0.1, cycle + 3);
  lens(s, 0, 2.37, 0.185, [40, 230, 120, SIGNAL], 0.1, cycle + 4);
  // Push button.
  s.box(0.12, 0.2, 0.08, 0, 1, 0.06, [214, 164, 44, PLAIN]);
}

/** Signals on a mast arm that reaches over the lanes, to the driver's left. */
function mast(s: Solid, arm: number, lanes: number, cycle: number) {
  s.turned(
    [
      [0.24, -0.1],
      [0.24, 0.14],
      [0.15, 0.18],
      [0.11, 6.55],
      [0.02, 6.6],
    ],
    10,
    grey,
  );
  const reach = Math.max(arm, 2.2);
  s.tube([0, 6.3, 0], [-reach, 6.3, 0], 0.085, 0.06, 8, grey);
  // Two heads over the lanes, three over wide roads, and one low on the post.
  const heads = reach < 4.4 ? 1 : lanes > 3 && reach > 8.5 ? 3 : 2;
  for (let i = 0; i < heads; i++)
    signal(s, -reach + 0.4 + i * 3.4, 5.72, 0.09, cycle);
  signal(s, -0.02, 2.75, 0.13, cycle);
}

/** Bars and lattice gates across an entrance, x from side to side. */
function gate(s: Solid, lift: boolean, width: number) {
  const w = width / 2;
  if (lift) {
    s.box(0.34, 1.05, 0.34, w + 0.2, 0.1, 0, [214, 96, 34, PLAIN]);
    s.box(0.4, 0.12, 0.4, w + 0.2, 0, 0, stone);
    const n = Math.max(Math.round(width / 0.6), 2);
    for (let i = 0; i < n; i++)
      s.box(
        width / n,
        0.1,
        0.05,
        -w + (width * (i + 0.5)) / n,
        0.92,
        0,
        i % 2 ? [206, 44, 34, PLAIN] : white,
      );
    s.box(0.08, 0.95, 0.08, -w - 0.1, 0, 0, grey);
    return;
  }
  for (const e of [-w, w]) s.box(0.16, 1.9, 0.16, e, 0, 0, dark);
  for (const y of [0.15, 1.55]) s.box(width, 0.07, 0.05, 0, y, 0, dark);
  for (let x = -w + 0.3; x < w; x += 0.3)
    s.box(0.03, 1.4, 0.03, x, 0.18, 0, dark);
}

function plate(
  s: Solid,
  picture: number,
  y: number,
  w: number,
  h: number,
  z = 0.05,
) {
  const [u0, v0, u1, v1] = cell(picture);
  const [a, b] = [w / 2, h / 2];
  s.face(
    [
      [-a, y - b, z],
      [a, y - b, z],
      [a, y + b, z],
      [-a, y + b, z],
    ],
    [255, 255, 255, SIGN],
    [
      [u0, v1],
      [u1, v1],
      [u1, v0],
      [u0, v0],
    ],
  );
  s.face(
    [
      [a, y - b, z - 0.012],
      [-a, y - b, z - 0.012],
      [-a, y + b, z - 0.012],
      [a, y + b, z - 0.012],
    ],
    [128, 131, 133, SIGN_BACK],
    [
      [u1, v1],
      [u0, v1],
      [u0, v0],
      [u1, v0],
    ],
  );
}

function sign(s: Solid, kind: number, m: number) {
  const pole = (h: number) =>
    s.tube([0, 0, 0], [0, h, 0], 0.034, 0.034, 6, grey);
  if (kind === 20) {
    const k = LIMITS.indexOf(m);
    if (k < 0) return;
    pole(2.9);
    plate(s, CELL.limit + k, 2.55, 0.8, 0.8);
  } else if (kind === 21 || kind === 22) {
    pole(2.8);
    plate(s, kind === 21 ? CELL.stop : CELL.yield, 2.45, 0.86, 0.86);
  } else if (kind === 23) {
    // Keep right, on a short bollard at the tip of an island.
    pole(1.5);
    plate(s, CELL.keep, 1.25, 0.62, 0.62);
  } else if (kind === 24) {
    for (const x of [-0.7, 0.7])
      s.tube([x, 0, 0], [x, 1.35, 0], 0.034, 0.034, 6, grey);
    plate(s, CELL.chevron, 0.95, 2, 0.72);
  } else {
    pole(2.9);
    plate(s, CELL.crossing, 2.5, 0.8, 0.8);
  }
}

function thing(s: Solid, kind: number, seed: number, m: number, n: number) {
  if (kind === 30) {
    const red: Look = [196, 34, 28, PLAIN];
    s.turned(
      [
        [0.15, 0],
        [0.15, 0.06],
        [0.1, 0.08],
        [0.1, 0.62],
        [0.13, 0.64],
        [0.12, 0.76],
        [0.02, 0.84],
      ],
      10,
      red,
    );
    s.tube([-0.2, 0.5, 0], [0.2, 0.5, 0], 0.055, 0.055, 8, red);
    s.tube([0, 0.5, 0], [0, 0.5, 0.19], 0.07, 0.07, 8, red);
  } else if (kind === 31) {
    // Dark brown drum with a slot under its lid and a pale label.
    const body: Look = [75, 55, 46, PLAIN];
    s.turned(
      [
        [0.21, 0.02],
        [0.24, 0.06],
        [0.24, 0.8],
      ],
      12,
      body,
    );
    s.turned(
      [
        [0.21, 0.8],
        [0.21, 0.94],
      ],
      12,
      black,
    );
    s.turned(
      [
        [0.25, 0.94],
        [0.25, 1.02],
        [0.19, 1.09],
        [0.02, 1.11],
      ],
      12,
      body,
    );
    s.box(0.17, 0.2, 0.012, 0, 0.42, 0.236, [206, 200, 184, PLAIN]);
  } else if (kind === 32) {
    for (let i = 0; i < 4; i++)
      s.box(1.7, 0.035, 0.1, 0, 0.44, -0.18 + i * 0.12, wood);
    for (let i = 0; i < 3; i++)
      s.box(1.7, 0.09, 0.03, 0, 0.56 + i * 0.13, -0.27 - i * 0.02, wood);
    for (const x of [-0.7, 0.7]) {
      s.box(0.06, 0.44, 0.42, x, 0, 0, dark);
      s.box(0.05, 0.5, 0.04, x, 0.44, -0.29, dark);
    }
  } else if (kind === 33) {
    if (m) {
      // Cream concrete with a groove in the old towns, domed on Al Rigga,
      // slim and black Downtown.
      const body: Look = m === 2 ? black : [214, 199, 160, CONCRETE];
      s.turned(
        m === 2
          ? [
              [0.1, 0],
              [0.1, 0.88],
              [0.01, 0.9],
            ]
          : [
              [0.13, 0],
              [0.13, 0.51],
              [0.105, 0.525],
              [0.105, 0.56],
              [0.13, 0.575],
              ...(m === 3
                ? ([
                    [0.12, 0.66],
                    [0.075, 0.73],
                    [0.01, 0.76],
                  ] as [number, number][])
                : ([
                    [0.125, 0.66],
                    [0.01, 0.68],
                  ] as [number, number][])),
            ],
        10,
        body,
      );
      return;
    }
    s.turned(
      [
        [0.08, 0],
        [0.08, 0.82],
        [0.06, 0.9],
        [0.01, 0.92],
      ],
      10,
      [142, 146, 148, METAL],
    );
    s.turned(
      [
        [0.083, 0.66],
        [0.083, 0.74],
      ],
      10,
      white,
    );
  } else if (kind === 36) {
    const body: Look =
      seed < 0.6 ? [196, 194, 184, PLAIN] : [126, 142, 128, PLAIN];
    s.box(1.3, 0.12, 0.5, 0, 0, 0, stone);
    s.box(1.2, 1.25, 0.42, 0, 0.12, 0, body);
    s.box(1.28, 0.05, 0.5, 0, 1.37, 0, body);
    s.box(0.012, 1.1, 0.012, 0, 0.19, 0.21, black);
    for (const x of [-0.09, 0.09])
      s.box(0.03, 0.14, 0.03, x, 0.75, 0.215, black);
    for (let i = 0; i < 5; i++)
      s.box(0.34, 0.015, 0.012, -0.32, 1.08 + i * 0.04, 0.212, black);
  } else if (kind === 37) meter(s, m);
  else if (kind === 45) {
    // Railing between the pavement and a junction, x along the kerb.
    const w = m / 16;
    for (const e of [1, -1])
      s.face(
        [
          [-w * e, 0, 0.004 * e],
          [w * e, 0, 0.004 * e],
          [w * e, 1.13, 0.004 * e],
          [-w * e, 1.13, 0.004 * e],
        ],
        [20, 20, 22, ARCHES],
        [
          [-w * e, 0],
          [w * e, 0],
          [w * e, 1.13],
          [-w * e, 1.13],
        ],
      );
    for (let x = -w; x < w + 0.1; x += 2)
      s.box(0.06, 1.16, 0.06, x, 0, 0, black);
  } else if (kind === 38) n ? openShelter(s) : shelter(s, m ? m / 8 : 10);
  else if (kind === 39) busStop(s, 0);
  else if (kind === 40) {
    s.box(0.7, 0.55, 0.45, 0, 0, 0, stone);
  } else if (kind === 41) {
    s.box(2, 0.95, 2, 0, 0, 0, [216, 212, 202, PLAIN]);
    s.box(1.9, 1.15, 1.9, 0, 0.95, 0, [60, 84, 92, GLASS]);
    s.box(2.5, 0.18, 2.5, 0, 2.1, 0, white);
  } else if (kind === 42) {
    s.box(0.42, 1.65, 0.3, 0, 0, 0, white);
    s.box(0.43, 0.5, 0.02, 0, 1, 0.145, [40, 150, 86, PLAIN]);
    s.box(0.24, 0.16, 0.02, 0, 1.3, 0.156, black);
  } else if (kind === 43) {
    s.box(
      0.95,
      1.85,
      0.8,
      0,
      0,
      0,
      seed < 0.5 ? [176, 38, 36, PLAIN] : [44, 92, 156, PLAIN],
    );
    s.box(0.6, 1.2, 0.03, -0.12, 0.45, 0.4, [60, 84, 92, GLASS]);
  } else if (kind === 44) {
    s.box(0.45, 1.15, 0.4, 0, 0, 0, [188, 38, 36, PLAIN]);
    s.box(0.28, 0.03, 0.02, 0, 0.9, 0.2, black);
  }
}

function busStop(s: Solid, x: number, z = 0.2) {
  if (z < 0.5) s.tube([x, 0, z], [x, 2.9, z], 0.04, 0.04, 6, grey);
  // On a pillar the plates sit on its edges.
  const side = z < 0.5 ? 0.02 : 0.26;
  const [u0, v0, u1, v1] = cell(CELL.busSign);
  for (const e of [1, -1]) {
    // Read from along the road, so the plate stands across it.
    const p: [number, number, number][] = [
      [x + side * e, 2.2, z - 0.3 * -e],
      [x + side * e, 2.2, z + 0.3 * -e],
      [x + side * e, 2.8, z + 0.3 * -e],
      [x + side * e, 2.8, z - 0.3 * -e],
    ];
    s.face(
      p,
      [255, 255, 255, SIGN],
      [
        [u0, v1],
        [u1, v1],
        [u1, v0],
        [u0, v0],
      ],
    );
  }
}

type Corner = [number, number, number];
/** A pane or plate across the road, facing up the street (e = 1) or down. */
const across = (e: number, x: number, points: [number, number][]): Corner[] => {
  const p = points.map(([z, y]): Corner => [x, y, z]);
  return e > 0 ? p : p.reverse();
};

/** Parking machine under a tilted solar panel: green, on some roads blue. */
function meter(s: Solid, blue: number) {
  const body: Look = blue ? [38, 66, 150, PLAIN] : green;
  s.box(0.4, 0.06, 0.34, 0, 0, 0, stone);
  s.box(0.3, 1.78, 0.2, 0, 0.05, 0, body);
  s.box(0.24, 0.34, 0.014, 0, 1.22, 0.1, [28, 30, 33, PLAIN]);
  s.box(0.17, 0.1, 0.014, 0, 1.43, 0.107, [150, 196, 176, SIGN_BACK]);
  s.box(0.24, 0.5, 0.012, 0, 0.62, 0.1, [214, 222, 208, PLAIN]);
  s.box(0.08, 0.36, 0.08, 0, 1.83, -0.02, body);
  // The panel leans south on its neck.
  const top: Corner[] = [
    [-0.3, 2.12, 0.24],
    [0.3, 2.12, 0.24],
    [0.3, 2.34, -0.26],
    [-0.3, 2.34, -0.26],
  ];
  s.face(top, [22, 28, 52, METAL]);
  s.face(top.map(([x, y, z]): Corner => [x, y - 0.03, z]).reverse(), body);
  s.box(0.62, 0.045, 0.03, 0, 2.085, 0.25, body);
}

/** Air-conditioned shelter: half a steel tube with its open side to the road. */
function shelter(s: Solid, long: number) {
  const w = long / 2;
  const [front, deep, high] = [1.05, 2.2, 2.75];
  const glass: Look = [70, 100, 108, GLASS];
  // Out from the kerb and up, on a quarter of an ellipse; 0 is the ridge.
  const arc = (t: number, inner = 0): [number, number] => {
    const a = (t * Math.PI) / 2;
    return [
      front - (deep - inner) * Math.sin(a),
      0.06 + (high - inner * 1.12) * Math.cos(a),
    ];
  };
  s.box(long + 0.5, 0.07, deep + 0.35, 0, 0, front - deep / 2, stone);
  const steps = 12;
  for (let i = 0; i < steps; i++) {
    const [p, q] = [arc(i / steps), arc((i + 1) / steps)];
    const first = s.count;
    for (const [k, [z, y]] of [p, q].entries()) {
      const t = ((i + k) / steps) * (Math.PI / 2);
      const n = [0, Math.cos(t), -Math.sin(t)] as const;
      const v = ((i + k) / steps) * 3.9;
      s.vertex([-w, y, z], n, brushed, -w, v);
      s.vertex([w, y, z], n, brushed, w, v);
    }
    s.index.push(first, first + 1, first + 3, first, first + 3, first + 2);
  }
  // The end fins: a crescent with the badge and four shrinking portholes.
  const sides = 14;
  const wide = 0.86;
  for (const e of [1, -1]) {
    const x = (w + 0.1) * e;
    for (let i = 0; i < sides; i++) {
      const [a, b] = [i / sides, (i + 1) / sides];
      const [p, q, m, n] = [arc(a), arc(b), arc(b, wide), arc(a, wide)];
      s.face(across(e, x, [p, q, m, n]), brushed, [
        [0.1, p[1]],
        [0.1, q[1]],
        [0.9, m[1]],
        [0.9, n[1]],
      ]);
      // Rims: the outer one closes the gap to the shell.
      for (const [c, d] of [
        [p, q],
        [m, n],
      ])
        s.face(
          [
            [x, c[1], c[0]],
            [x - 0.16 * e, c[1], c[0]],
            [x - 0.16 * e, d[1], d[0]],
            [x, d[1], d[0]],
          ],
          brushed,
        );
    }
    const pane: [number, number][] = [[front, 0.08]];
    for (let i = sides; i >= 0; i -= 2) pane.push(arc(i / sides, wide));
    s.face(across(e, x - 0.1 * e, pane.reverse()), glass);
    s.box(0.12, high - 0.02, 0.1, x - 0.04 * e, 0.06, front, brushed);
    const round = (t: number, r: number, look: Look, out: number) => {
      const [z, y] = arc(t, wide / 2);
      const ring: [number, number][] = [];
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        ring.push([z - Math.cos(a) * r, y + Math.sin(a) * r]);
      }
      s.face(across(e, x + out * e, ring), look);
    };
    for (const [t, r] of [
      [0.34, 0.235],
      [0.54, 0.185],
      [0.71, 0.15],
      [0.87, 0.125],
    ]) {
      round(t, r + 0.045, [214, 214, 210, METAL], 0.012);
      round(t, r, [98, 116, 120, METAL], 0.02);
    }
    const [z, y] = arc(0.11, wide / 2);
    const r = 0.36;
    const [u0, v0, u1, v1] = cell(CELL.rta);
    s.face(
      [
        [x + 0.02 * e, y - r, z + r * e],
        [x + 0.02 * e, y - r, z - r * e],
        [x + 0.02 * e, y + r, z - r * e],
        [x + 0.02 * e, y + r, z + r * e],
      ],
      [255, 255, 255, SIGN],
      [
        [u0, v1],
        [u1, v1],
        [u1, v0],
        [u0, v0],
      ],
    );
  }
  // Glass towards the road, with sliding doors in the middle.
  const panes = Math.max(Math.round(long / 1.65), 3);
  const gap = long / panes;
  s.box(long, 0.34, 0.12, 0, 2.4, front, brushed);
  s.box(long, 0.1, 0.1, 0, 0.06, front, brushed);
  for (let i = 0; i <= panes; i++)
    s.box(0.07, 2.3, 0.09, -w + i * gap, 0.1, front, brushed);
  s.face(
    [
      [-w, 0.16, front],
      [w, 0.16, front],
      [w, 2.4, front],
      [-w, 2.4, front],
    ],
    glass,
  );
  // Seats against the shell and a line of light under the ridge.
  s.box(long * 0.78, 0.06, 0.42, 0, 0.48, -0.45, [96, 100, 103, METAL]);
  for (const x of [-0.3, 0, 0.3])
    s.box(0.07, 0.42, 0.3, x * long, 0.07, -0.45, dark);
  s.box(long * 0.85, 0.03, 0.12, 0, 2.42, 0.62, glow);
  // Two black cooling units on legs.
  for (const e of long > 7 ? [-1, 1] : [0]) {
    const x = e * long * 0.27;
    s.box(1.15, 0.95, 0.85, x, 2.76, 0.52, black);
    s.box(1.22, 0.05, 0.92, x, 3.71, 0.52, [52, 54, 56, METAL]);
    for (const [a, b] of [
      [-0.5, 0.15],
      [0.5, 0.15],
      [-0.5, 0.9],
      [0.5, 0.9],
    ])
      s.box(0.05, 0.42, 0.05, x + a, 2.58, b, dark);
  }
  // The stop itself: a grey pillar with its timetable.
  const x = w + 1.15;
  s.box(0.5, 2.9, 0.14, x, 0, 0.55, [132, 136, 139, METAL]);
  s.box(0.4, 0.9, 0.012, x, 1.05, 0.62, [226, 227, 220, PLAIN]);
  busStop(s, x, 0.55);
}

/** Bus stations: a flat roof of dark steel over a glass back. */
function openShelter(s: Solid) {
  const [w, d] = [3.6, 1];
  s.box(w * 2 + 0.7, 0.2, d * 2 + 0.7, 0, 2.7, 0, dark);
  s.box(w * 2 + 0.5, 0.02, 0.14, 0, 2.68, 0, glow);
  for (const x of [-w, 0, w])
    for (const z of [-d, d - 0.2]) s.box(0.11, 2.72, 0.11, x, 0, z, dark);
  s.face(
    [
      [-w, 0.25, -d],
      [w, 0.25, -d],
      [w, 2.35, -d],
      [-w, 2.35, -d],
    ],
    [70, 100, 108, GLASS],
  );
  for (const y of [0.2, 2.35]) s.box(w * 2, 0.06, 0.06, 0, y, -d, dark);
  s.box(w * 1.8, 0.07, 0.14, 0, 0.92, -d + 0.35, wood);
  for (const x of [-w * 0.6, 0, w * 0.6])
    s.box(0.05, 0.92, 0.05, x, 0, -d + 0.35, dark);
  busStop(s, w + 0.75);
}

// ----- names and directions -----

/** Pixels to the metre on the plates of gantries. */
const PANEL = 72;

/** Sort the plates into one picture and cut their quads out of it. */
function lettering(hanging: Hanging[]): StreetText | null {
  if (!hanging.length) return null;
  const known = new Map<string, Plate>();
  const width = 1024;
  let [x, y, row] = [0, 0, 0];
  const solid = new Solid();
  for (const h of hanging) {
    const size = h.panel ? PANEL : 240;
    const [w, t] = [Math.round(h.width * size), Math.round(h.height * size)];
    const key = `${h.text}${w}`;
    let p = known.get(key);
    if (!p) {
      if (x + w > width) {
        x = 0;
        y += row;
        row = 0;
      }
      if (y + t > 2048) continue;
      p = { text: h.text, panel: h.panel, x, y, w, h: t };
      x += w + 2;
      row = Math.max(row, t + 2);
      known.set(key, p);
    }
    solid.place(h.at[0], h.at[1], h.at[2], h.angle);
    const [a, b] = [h.width / 2, h.offset[1]];
    const ox = h.offset[0];
    solid.face(
      [
        [ox - a, b, h.depth],
        [ox + a, b, h.depth],
        [ox + a, b + h.height, h.depth],
        [ox - a, b + h.height, h.depth],
      ],
      [255, 255, 255, TEXT],
      [
        [p.x, p.y + p.h],
        [p.x + p.w, p.y + p.h],
        [p.x + p.w, p.y],
        [p.x, p.y],
      ],
    );
    // Plain stretches of a long plate borrow one pixel of its colour.
    for (const e of h.whole && h.whole > h.width ? [-1, 1] : []) {
      const [u, v] = [ox + a * e, ox + ((h.whole as number) / 2) * e];
      const [l, r] = [Math.min(u, v), Math.max(u, v)];
      solid.face(
        [
          [l, b, h.depth],
          [r, b, h.depth],
          [r, b + h.height, h.depth],
          [l, b + h.height, h.depth],
        ],
        [255, 255, 255, TEXT],
        [0, 1, 2, 3].map(() => [p.x + 2.5, p.y + 2.5]),
      );
    }
  }
  const height = y + row;
  for (let i = 0; i < solid.uv.length; i += 2) {
    solid.uv[i] /= width;
    solid.uv[i + 1] /= height;
  }
  const mesh = solid.build();
  return mesh && { mesh, width, height, plates: [...known.values()] };
}

const latin = "Arial, 'Helvetica Neue', 'Liberation Sans', sans-serif";
const arabic =
  "'Geeza Pro', 'Segoe UI', 'Noto Kufi Arabic', 'Noto Sans Arabic', Arial, sans-serif";

/** Draw the lettering of a square; needs a canvas, so it is kept apart. */
export function drawLettering({ width, height, plates }: StreetText) {
  const canvas = new OffscreenCanvas(width, height);
  const c = canvas.getContext("2d");
  if (!c) return null;
  c.textBaseline = "middle";
  const write = (
    text: string,
    x: number,
    y: number,
    room: number,
    size: number,
    align: CanvasTextAlign,
    rtl: boolean,
  ) => {
    if (!text) return;
    c.direction = rtl ? "rtl" : "ltr";
    c.textAlign = align;
    c.font = `700 ${size}px ${rtl ? arabic : latin}`;
    const w = c.measureText(text).width;
    // Long names are set smaller, then squeezed.
    if (w > room)
      c.font = `700 ${Math.max(size * 0.72, (size * room) / w)}px ${rtl ? arabic : latin}`;
    c.fillText(text, x, y, room);
  };
  for (const p of plates) {
    const { x, y, w, h } = p;
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    if (p.panel) {
      drawBoard(c, p.text, [x, y, w, h], PANEL, write);
      c.restore();
      continue;
    }
    c.fillStyle = "#1a4c94";
    c.fillRect(x, y, w, h);
    c.strokeStyle = c.fillStyle = "#f4f5f3";
    const edge = 3;
    c.lineWidth = edge;
    c.beginPath();
    c.roundRect(
      x + edge * 1.5,
      y + edge * 1.5,
      w - edge * 3,
      h - edge * 3,
      edge * 3,
    );
    c.stroke();
    const [ar, en] = p.text.split("|");
    if (ar && en) {
      write(ar, x + w / 2, y + h * 0.32, w - 26, h * 0.36, "center", true);
      write(en, x + w / 2, y + h * 0.71, w - 26, h * 0.29, "center", false);
    } else
      write(ar || en, x + w / 2, y + h * 0.52, w - 26, h * 0.4, "center", !en);
    c.restore();
  }
  return canvas.transferToImageBitmap();
}

/** Every sign face and road picture, drawn once on the page. */
export function drawAtlas(canvas: HTMLCanvasElement, size = 256) {
  canvas.width = canvas.height = size * ATLAS;
  const c = canvas.getContext("2d");
  if (!c) return;
  const on = (k: number, draw: () => void) => {
    c.save();
    c.translate((k % ATLAS) * size, Math.floor(k / ATLAS) * size);
    c.scale(size / 100, size / 100);
    c.beginPath();
    c.rect(0, 0, 100, 100);
    c.clip();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#fff";
    draw();
    c.restore();
  };
  const shape = (points: number[][], fill: string) => {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  };
  const disc = (x: number, y: number, r: number, fill: string) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
  };
  const text = (
    t: string,
    y: number,
    height: number,
    room: number,
    fill: string,
  ) => {
    // Stretched to a set height whatever the font.
    c.save();
    c.fillStyle = fill;
    c.font = `700 100px ${latin}`;
    const w = c.measureText(t).width;
    c.translate(50, y);
    c.scale(Math.min(room / w, height / 72), height / 72);
    c.fillText(t, 0, 4);
    c.restore();
  };
  // Arrows are drawn squat; on the road they are more than three times as long.
  const ahead = () => {
    shape(
      [
        [44, 100],
        [44, 34],
        [56, 34],
        [56, 100],
      ],
      "#fff",
    );
    shape(
      [
        [50, 2],
        [80, 36],
        [20, 36],
      ],
      "#fff",
    );
  };
  const bend = (d: number, only: boolean) => {
    const f = (p: number[][]) => p.map(([x, y]) => [50 + x * d, y]);
    if (only)
      shape(
        f([
          [-6, 100],
          [-6, 42],
          [6, 34],
          [6, 100],
        ]),
        "#fff",
      );
    shape(
      f([
        [-6, 66],
        [24, 40],
        [24, 50],
        [6, 66],
      ]),
      "#fff",
    );
    shape(
      f([
        [48, 34],
        [16, 30],
        [28, 58],
      ]),
      "#fff",
    );
  };
  on(CELL.arrow, ahead);
  on(CELL.arrow + 1, () => bend(-1, true));
  on(CELL.arrow + 2, () => bend(1, true));
  on(CELL.arrow + 3, () => {
    ahead();
    bend(-1, false);
  });
  on(CELL.arrow + 4, () => {
    ahead();
    bend(1, false);
  });
  on(CELL.arrow + 5, () => {
    bend(-1, true);
    bend(1, false);
  });
  const back = (stem: boolean) => {
    // U-turn: up on the right, round and down on the left.
    c.strokeStyle = "#fff";
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(66, stem ? 100 : 70);
    c.lineTo(66, 38);
    c.arc(47, 38, 19, 0, Math.PI, true);
    c.lineTo(28, 56);
    c.stroke();
    shape(
      [
        [28, 84],
        [10, 54],
        [46, 54],
      ],
      "#fff",
    );
  };
  on(CELL.turn, () => back(true));
  on(CELL.turn + 1, () => {
    back(true);
    c.save();
    c.translate(-14, -30);
    bend(-1, false);
    c.restore();
  });
  // A lane that ends: a long slanted arrow towards the lane beside it.
  const merge = (d: number) => () =>
    shape(
      [
        [28, 100],
        [40, 100],
        [66, 34],
        [82, 40],
        [80, 2],
        [44, 26],
        [54, 30],
      ].map(([x, y]) => [50 + (x - 50) * d, y]),
      "#fff",
    );
  on(CELL.turn + 2, merge(-1));
  on(CELL.turn + 3, merge(1));
  on(CELL.slow, () => text("SLOW", 50, 92, 96, "#fff"));
  on(CELL.bus, () => text("BUS", 50, 92, 96, "#fff"));
  const iron = (round: boolean) => {
    const frame = () => {
      c.beginPath();
      if (round) c.arc(50, 50, 47, 0, 7);
      else c.rect(3, 3, 94, 94);
    };
    frame();
    c.fillStyle = "#6f6c69";
    c.fill();
    c.save();
    frame();
    c.clip();
    c.fillStyle = "#b8b4ae";
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 9; j++)
        c.fillRect(
          9 + i * 9.6,
          9 + j * 9.6,
          (i + j) % 2 ? 6.4 : 3,
          (i + j) % 2 ? 3 : 6.4,
        );
    c.restore();
    c.lineWidth = 3;
    c.strokeStyle = "#3c3a38";
    c.beginPath();
    if (round) c.arc(50, 50, 40, 0, 7);
    else c.rect(9, 9, 82, 82);
    c.stroke();
    disc(30, 50, 3, "#1d1c1b");
    disc(70, 50, 3, "#1d1c1b");
  };
  on(CELL.manhole, () => iron(true));
  on(CELL.square, () => iron(false));
  on(CELL.drain, () => {
    c.fillStyle = "#8d8a86";
    c.fillRect(0, 0, 100, 100);
    c.fillStyle = "#0d0d0d";
    for (let i = 0; i < 9; i++) c.fillRect(8 + i * 9.6, 14, 5.4, 72);
  });
  const octagon = (r: number) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r];
    });
  on(CELL.stop, () => {
    shape(octagon(50), "#f2f2ef");
    shape(octagon(46), "#bd1f26");
    c.fillStyle = "#f2f2ef";
    c.font = `700 25px ${arabic}`;
    c.fillText("قف", 50, 31);
    text("STOP", 62, 25, 70, "#f2f2ef");
  });
  on(CELL.yield, () => {
    shape(
      [
        [1, 8],
        [99, 8],
        [50, 94],
      ],
      "#bd1f26",
    );
    shape(
      [
        [19, 19],
        [81, 19],
        [50, 74],
      ],
      "#f2f2ef",
    );
  });
  on(CELL.keep, () => {
    disc(50, 50, 49, "#f2f2ef");
    disc(50, 50, 46, "#1b56a4");
    c.save();
    c.translate(50, 50);
    c.rotate(Math.PI * 0.75);
    shape(
      [
        [-7, 32],
        [-7, -4],
        [-21, -4],
        [0, -34],
        [21, -4],
        [7, -4],
        [7, 32],
      ],
      "#f2f2ef",
    );
    c.restore();
  });
  on(CELL.chevron, () => {
    c.fillStyle = "#17181a";
    c.fillRect(0, 0, 100, 100);
    for (let i = 0; i < 4; i++) {
      const x = 5 + i * 24;
      shape(
        [
          [x, 8],
          [x + 9, 8],
          [x + 20, 50],
          [x + 9, 92],
          [x, 92],
          [x + 11, 50],
        ],
        "#f2f2ef",
      );
    }
  });
  on(CELL.crossing, () => {
    c.beginPath();
    c.roundRect(2, 2, 96, 96, 7);
    c.fillStyle = "#1b56a4";
    c.fill();
    shape(
      [
        [50, 12],
        [90, 84],
        [10, 84],
      ],
      "#f2f2ef",
    );
    disc(52, 33, 5, "#17181a");
    c.lineWidth = 5;
    c.lineCap = "round";
    c.strokeStyle = "#17181a";
    for (const p of [
      [
        [51, 41],
        [48, 56],
      ],
      [
        [48, 56],
        [57, 72],
      ],
      [
        [48, 56],
        [40, 72],
      ],
      [
        [51, 44],
        [60, 52],
      ],
      [
        [50, 44],
        [41, 52],
      ],
    ]) {
      c.beginPath();
      c.moveTo(p[0][0], p[0][1]);
      c.lineTo(p[1][0], p[1][1]);
      c.stroke();
    }
    for (let i = 0; i < 5; i++)
      shape(
        [
          [22 + i * 12, 80],
          [29 + i * 12, 80],
          [31 + i * 12, 75],
          [25 + i * 12, 75],
        ],
        "#17181a",
      );
  });
  on(CELL.busSign, () => {
    c.fillStyle = "#c41e2e";
    c.fillRect(0, 0, 100, 100);
    c.fillStyle = "#f2f2ef";
    c.beginPath();
    c.roundRect(24, 14, 52, 50, 7);
    c.fill();
    c.fillStyle = "#c41e2e";
    c.fillRect(30, 22, 40, 20);
    disc(34, 54, 4, "#c41e2e");
    disc(66, 54, 4, "#c41e2e");
    c.fillStyle = "#f2f2ef";
    c.fillRect(29, 62, 9, 8);
    c.fillRect(62, 62, 9, 8);
    text("BUS", 85, 15, 60, "#f2f2ef");
  });
  on(CELL.parking, () => {
    c.fillStyle = "#1b56a4";
    c.fillRect(0, 0, 100, 100);
    text("P", 50, 70, 60, "#f2f2ef");
  });
  on(CELL.rta, () => {
    disc(50, 50, 49, "#8f9296");
    disc(50, 50, 46, "#f6f6f4");
    c.fillStyle = "#8a1c2b";
    c.fillRect(22, 66, 56, 4);
    text("RTA", 48, 27, 58, "#1d2126");
  });
  on(CELL.poster, () => {
    const g = c.createLinearGradient(0, 0, 60, 100);
    g.addColorStop(0, "#e9a15b");
    g.addColorStop(0.55, "#c8566a");
    g.addColorStop(1, "#3b3f78");
    c.fillStyle = g;
    c.fillRect(0, 0, 100, 100);
    disc(66, 34, 17, "#f6dfae");
    shape(
      [
        [0, 78],
        [30, 56],
        [58, 74],
        [82, 60],
        [100, 70],
        [100, 100],
        [0, 100],
      ],
      "#26305c",
    );
  });
  LIMITS.forEach((v, i) => {
    on(CELL.limit + i, () => {
      disc(50, 50, 49, "#c21f28");
      disc(50, 50, 38, "#f4f4f1");
      text(String(v), 50, v > 99 ? 32 : 40, 60, "#17181a");
    });
    on(CELL.number + i, () => text(String(v), 50, 92, 84, "#fff"));
  });
}
