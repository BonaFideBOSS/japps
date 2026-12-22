// Kerbs, pavements, signs and street furniture of one 250 m square, built in
// the worker from public/dubai/street and shown only close to the camera.
import { decodeLines, type Packed } from "./format";
import { drape, type Ground, hash, type MeshData, offsets } from "./mesh";
import { flatten, signPanel } from "./roads";
import {
  CONCRETE,
  crease,
  DECAL,
  GLASS,
  KERB,
  KERB_BW,
  LAMP,
  type Look,
  METAL,
  PAINT,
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
} from "./solid";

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
  limit: 20,
  number: 36,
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

// ----- lamps, shared with the instanced far view -----

/** Height and reach of the lit heads of each lamp type. */
export const lampHeads: readonly (readonly (readonly [number, number])[])[] = [
  [
    [13.9, 2.5],
    [13.9, -2.5],
  ],
  [[11.9, 2.4]],
  [
    [6.6, 0.75],
    [6.6, -0.75],
  ],
  [[7.9, 1.5]],
];

/** A street light. `far` gives a slim version that hides inside the full one. */
export function lamp(s: Solid, type: number, far = false) {
  const heads = lampHeads[type];
  const [top] = heads[0];
  const metal = type === 2 ? dark : grey;
  const thin = far ? 0.45 : 1;
  const r = (type === 0 ? 0.15 : type === 1 ? 0.12 : 0.09) * thin;
  if (!far) {
    s.turned(
      [
        [r * 2, -0.2],
        [r * 2, 0.12],
        [r * 1.35, 0.16],
        [r * 1.3, 1.1],
        [r, 1.16],
        [r * 0.55, top],
      ],
      8,
      metal,
    );
  } else s.tube([0, 0, 0], [0, top, 0], r, r * 0.55, 3, metal);
  for (const [y, z] of heads) {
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
    const look: Look = [200, 200, 200, PAVING + q_s[i]];
    const holes: number[] = [];
    let count = 0;
    const first = ring;
    for (let r = 0; r < q_r[i]; r++, ring++) {
      if (r) holes.push(count);
      count += counts[ring];
    }
    const flat = xy.subarray(at * 2, (at + count) * 2);
    at += count;
    const lift = PATH - (q_s[i] === 8 ? 0.03 : 0);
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
    for (let r = first; r < ring; r++) {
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
    const code = k_k[k];
    const top = code === 1 ? ROAD + 0.018 : PATH + 0.006;
    sweep(
      s,
      path,
      offsets(path),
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
      code === 3 ? [214, 212, 204, KERB_BW] : [182, 178, 168, KERB],
    );
  }
}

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
    if (kind <= 3) lamp(s, kind);
    else if (kind === 10) mast(s, m / 8, n, angle);
    else if (kind === 11) {
      s.tube([0, 0, 0], [0, 3.6, 0], 0.06, 0.055, 8, grey);
      signal(s, 0, 2.5, 0.12, angle);
    } else if (kind === 12) {
      s.tube([0, 0, 0], [0, 2.9, 0], 0.05, 0.05, 6, grey);
      walkSignal(s);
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
    } else if (kind === 29) {
      const type = n >> 6;
      const p = signPanel(m / 10, type, (n >> 3) & 7, n & 7);
      plates.push({
        text: words[p_t[i]],
        panel: true,
        at: [x, base + ROAD + lift, z],
        angle,
        offset: [p.x, p.y],
        width: p.width,
        height: p.height,
        depth: 0.115,
      });
    } else if (kind >= 20 && kind <= 26) sign(s, kind, m);
    else thing(s, kind, seed);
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
  if (kind === 52) lay(-0.75, 0.75, -2.5, 2.5, paint, cell(CELL.arrow + m - 1));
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

/** A three-lamp head facing +z; one approach of a junction has green. */
function signal(s: Solid, x: number, y: number, z: number, angle: number) {
  s.box(0.6, 1.3, 0.03, x, y - 0.12, z, black);
  s.box(0.36, 1.06, 0.2, x, y, z + 0.02, black);
  const go = Math.abs(((angle + 0.6) % Math.PI) - Math.PI / 2) < 0.4;
  const colors = [
    [40, 230, 120],
    [255, 176, 30],
    [255, 46, 34],
  ];
  colors.forEach(([r, g, b], i) => {
    const cy = y + 0.2 + i * 0.33;
    const lit = (go ? 0 : 2) === i ? 1 : 0;
    lens(s, x, cy, z + 0.235, [r, g, b, SIGNAL], 0.115, lit);
    s.box(0.29, 0.02, 0.16, x, cy + 0.125, z + 0.29, black);
  });
}

function walkSignal(s: Solid) {
  s.box(0.32, 0.62, 0.16, 0, 2.2, 0.1, black);
  lens(s, 0, 2.66, 0.185, [255, 46, 34, SIGNAL], 0.1, 1);
  lens(s, 0, 2.37, 0.185, [40, 230, 120, SIGNAL], 0.1, 0);
  // Push button.
  s.box(0.12, 0.2, 0.08, 0, 1, 0.06, [214, 164, 44, PLAIN]);
}

/** Signals on a mast arm that reaches over the lanes, to the driver's left. */
function mast(s: Solid, arm: number, lanes: number, angle: number) {
  s.turned(
    [
      [0.24, -0.1],
      [0.24, 0.14],
      [0.15, 0.18],
      [0.11, 6.7],
      [0.02, 6.74],
    ],
    10,
    grey,
  );
  const reach = Math.max(arm, 2.2);
  s.tube([0, 5.9, 0], [-reach, 6.25, 0], 0.085, 0.05, 8, grey);
  signal(s, -reach + 0.35, 5.35, 0.06, angle);
  if (lanes > 2 && reach > 6) signal(s, -reach * 0.5, 5.25, 0.06, angle);
  signal(s, -0.02, 2.75, 0.13, angle);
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

function thing(s: Solid, kind: number, seed: number) {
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
    const body: Look =
      seed < 0.5 ? [58, 104, 70, PLAIN] : [122, 126, 128, METAL];
    s.turned(
      [
        [0.2, 0.06],
        [0.23, 0.12],
        [0.25, 0.82],
        [0.26, 0.84],
        [0.22, 0.95],
        [0.02, 1.02],
      ],
      10,
      body,
    );
    s.box(0.22, 0.1, 0.03, 0, 0.68, 0.235, black);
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
  } else if (kind === 37) {
    s.box(0.36, 1.5, 0.28, 0, 0, 0, [96, 100, 104, METAL]);
    s.box(0.3, 0.42, 0.02, 0, 0.98, 0.145, [40, 78, 140, PLAIN]);
    s.box(0.2, 0.1, 0.02, 0, 1.24, 0.156, black);
    s.tube([0, 1.5, 0], [0, 2.25, 0], 0.025, 0.025, 6, grey);
    plate(s, CELL.parking, 2.1, 0.42, 0.42, 0.04);
  } else if (kind === 38) shelter(s);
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

function busStop(s: Solid, x: number) {
  s.tube([x, 0, 0.2], [x, 2.9, 0.2], 0.04, 0.04, 6, grey);
  const [u0, v0, u1, v1] = cell(CELL.busSign);
  for (const e of [1, -1]) {
    // Read from along the road, so the plate stands across it.
    const p: [number, number, number][] = [
      [x + 0.02 * e, 2.2, 0.2 - 0.3 * -e],
      [x + 0.02 * e, 2.2, 0.2 + 0.3 * -e],
      [x + 0.02 * e, 2.8, 0.2 + 0.3 * -e],
      [x + 0.02 * e, 2.8, 0.2 - 0.3 * -e],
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

/** An air-conditioned shelter: a glass room under a white wing roof. */
function shelter(s: Solid) {
  const [w, d, h] = [2.9, 0.95, 2.55];
  const glass: Look = [70, 100, 108, GLASS];
  const steel: Look = [186, 189, 190, METAL];
  s.box(w * 2 + 0.3, 0.08, d * 2 + 0.3, 0, 0, 0, stone);
  for (const x of [-w, -w / 3, w / 3, w])
    for (const z of [-d, d]) s.box(0.08, h, 0.08, x, 0.05, z, steel);
  for (const z of [-d, d]) s.box(w * 2, 0.1, 0.08, 0, 0.08, z, steel);
  const pane = (x0: number, z0: number, x1: number, z1: number) => {
    for (const [a, b, c, e] of [
      [x0, z0, x1, z1],
      [x1, z1, x0, z0],
    ])
      s.face(
        [
          [a, 0.16, b],
          [c, 0.16, e],
          [c, h, e],
          [a, h, b],
        ],
        glass,
      );
  };
  pane(-w, -d, w, -d);
  pane(-w, d, -w / 3, d);
  pane(w / 3, d, w, d);
  pane(-w, -d, -w, d);
  pane(w, -d, w, d);
  // The roof curves up towards the road.
  const roof: [number, number][] = [
    [-1.35, h],
    [-0.7, h + 0.16],
    [0.2, h + 0.27],
    [1.1, h + 0.3],
    [1.8, h + 0.26],
  ];
  const long = w + 0.45;
  for (let i = 1; i < roof.length; i++) {
    const [[a, ya], [b, yb]] = [roof[i - 1], roof[i]];
    s.face(
      [
        [-long, ya + 0.09, a],
        [-long, yb + 0.09, b],
        [long, yb + 0.09, b],
        [long, ya + 0.09, a],
      ],
      white,
    );
    s.face(
      [
        [-long, ya, a],
        [long, ya, a],
        [long, yb, b],
        [-long, yb, b],
      ],
      white,
    );
    for (const e of [1, -1]) {
      const p: [number, number, number][] = [
        [long * e, ya, a],
        [long * e, ya + 0.09, a],
        [long * e, yb + 0.09, b],
        [long * e, yb, b],
      ];
      s.face(e > 0 ? p : p.reverse(), white);
    }
  }
  s.box(long * 2, 0.3, 0.05, 0, h + 0.08, 1.8, [196, 32, 42, PLAIN]);
  s.box(long * 2, 0.09, 0.03, 0, h, -1.35, white);
  s.box(1.3, 0.34, 0.8, -1.4, h + 0.28, -0.3, [206, 206, 202, METAL]);
  s.box(3.6, 0.07, 0.42, 0, 0.46, -0.62, [92, 98, 102, METAL]);
  for (const x of [-1.5, 0, 1.5]) s.box(0.07, 0.42, 0.3, x, 0.06, -0.62, dark);
  s.box(w * 1.6, 0.04, 0.1, 0, h - 0.06, 0, glow);
  // Poster case at the end.
  s.box(0.14, 1.9, 1.3, -w - 0.3, 0.15, 0, steel);
  const [u0, v0, u1, v1] = cell(CELL.poster);
  for (const e of [1, -1]) {
    const x = -w - 0.3 + 0.08 * e;
    s.face(
      [
        [x, 0.27, 0.57 * e],
        [x, 0.27, -0.57 * e],
        [x, 1.95, -0.57 * e],
        [x, 1.95, 0.57 * e],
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
  busStop(s, w + 0.75);
}

// ----- names and directions -----

/** Sort the plates into one picture and cut their quads out of it. */
function lettering(hanging: Hanging[]): StreetText | null {
  if (!hanging.length) return null;
  const known = new Map<string, Plate>();
  const width = 1024;
  let [x, y, row] = [0, 0, 0];
  const solid = new Solid();
  for (const h of hanging) {
    const size = h.panel ? 72 : 240;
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
    c.fillStyle = p.panel ? "#123f86" : "#1a4c94";
    c.fillRect(x, y, w, h);
    c.strokeStyle = c.fillStyle = "#f4f5f3";
    const edge = p.panel ? 4 : 3;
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
    const parts = p.text.split("|");
    if (!p.panel) {
      const [ar, en] = parts;
      if (ar && ar !== en) {
        write(ar, x + w / 2, y + h * 0.32, w - 26, h * 0.36, "center", true);
        write(en, x + w / 2, y + h * 0.71, w - 26, h * 0.29, "center", false);
      } else
        write(
          en,
          x + w / 2,
          y + h * 0.52,
          w - 26,
          h * 0.4,
          "center",
          ar === en,
        );
      c.restore();
      continue;
    }
    const [ref, arrow, ...names] = parts;
    const lines = names.length / 2;
    const gutter = arrow === "3" ? 62 : 0;
    const foot = arrow === "1" ? 46 : 0;
    const step = (h - 26 - foot) / lines;
    for (let i = 0; i < lines; i++) {
      const top = y + 13 + step * i;
      const right = x + w - 18 - gutter;
      const room = w - 36 - gutter;
      const size = Math.min(step * 0.42, 46);
      write(
        names[i * 2],
        right,
        top + step * 0.27,
        room - (ref && !i ? 84 : 0),
        size,
        "right",
        true,
      );
      write(
        names[i * 2 + 1],
        x + 18,
        top + step * 0.72,
        room,
        size * 0.88,
        "left",
        false,
      );
    }
    if (ref) {
      // Route numbers sit on a white shield.
      c.beginPath();
      c.roundRect(x + 16, y + 16, 74, 42, 8);
      c.fill();
      c.fillStyle = "#123f86";
      write(ref, x + 53, y + 38, 66, 26, "center", false);
      c.fillStyle = "#f4f5f3";
    }
    const point = (cx: number, cy: number, turn: number) => {
      c.save();
      c.translate(cx, cy);
      c.rotate(turn);
      c.beginPath();
      for (const [u, v] of [
        [-5, 19],
        [-5, -2],
        [-16, -2],
        [0, -20],
        [16, -2],
        [5, -2],
        [5, 19],
      ])
        c.lineTo(u, v);
      c.closePath();
      c.fill();
      c.restore();
    };
    if (arrow === "1") point(x + w / 2, y + h - 34, Math.PI);
    else if (arrow === "3") point(x + w - 42, y + h / 2, Math.PI / 4);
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
