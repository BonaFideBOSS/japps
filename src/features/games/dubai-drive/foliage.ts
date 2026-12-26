// Trees, palms, hedges and flowers. Each plant has a detailed mesh for close
// up. Further away a single quad shows a photograph of that same mesh, taken
// from the right one of eight sides and lit anew by the sun.
import * as THREE from "three";
import { ART, type Art, leafAtlas, seeded } from "./leaf-atlas";
import { packed } from "./pictures";
import { patch, shared } from "./shaders";
import { windShader, windUniforms } from "./wind";

/** Point kinds of the map tiles that are plants with a far stand-in. */
export const PLANTS = [
  [0, "tree"],
  [1, "palm"],
  [13, "shrub"],
  [40, "ghaf"],
  [41, "flame"],
  [42, "washingtonia"],
  [43, "royal"],
  [44, "ball"],
  [46, "bougainvillea"],
  [48, "scrub"],
] as const;
export type Plant = (typeof PLANTS)[number][1];
/** Plants simple enough to be drawn whole at any distance. */
export const EDGING = [
  [45, "hedge"],
  [47, "flowers"],
] as const;

export interface Foliage {
  near: Record<Plant, THREE.BufferGeometry>;
  edging: Record<(typeof EDGING)[number][1], THREE.BufferGeometry>;
  far: THREE.BufferGeometry;
  nearMaterial: THREE.MeshStandardMaterial;
  edgingMaterial: THREE.MeshStandardMaterial;
  farMaterial: THREE.MeshStandardMaterial;
  /** Draws the stand-ins into the shadow maps. */
  shadowMaterial: THREE.MeshDepthMaterial;
  /** Draws leaves into the closest shadow map, moved by the wind. */
  leafShadowMaterial: THREE.MeshDepthMaterial;
  /** Triangles of one plant with all its leaves. */
  weight: Record<Plant, number>;
  /** Swaps the leaf atlas for a packed copy once the workers made one. */
  lighten: () => void;
  dispose: () => void;
}

/** Metres that a full byte stands for, see `aSway`. */
const LEAN = 0.6;
const LEVER = 5;

/** Collects quads with hand-set normals and shading. */
class Cards {
  /**
   * How the wind moves what is added next: which bough or frond it belongs to
   * and which leaf of that, how many metres of it reach out from where it is
   * held, and how loosely the leaf hangs.
   */
  bough = 0;
  leaf = 0;
  lever = 0;
  loose = 0;
  private sway: number[] = [];
  position: number[] = [];
  normal: number[] = [];
  uv: number[] = [];
  color: number[] = [];
  index: number[] = [];
  get count() {
    return this.position.length / 3;
  }
  point(p: number[], n: number[], uv: number[], c: number[]) {
    this.position.push(...p);
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    this.normal.push(n[0] / l, n[1] / l, n[2] / l);
    this.uv.push(...uv);
    this.color.push(...c);
    this.sway.push(
      0,
      Math.min(this.lever / LEVER, 1) * 255,
      (this.bough % 16) * 16 + (this.leaf % 16),
      255 - this.loose * 255,
    );
    return this.count - 1;
  }
  quad(a: number) {
    this.index.push(a, a + 1, a + 2, a, a + 2, a + 3);
  }
  /** `give` is how far the wind bends a stem at the height `tall`, in metres. */
  build(give = 0, tall = 1) {
    const g = new THREE.BufferGeometry();
    for (let i = 0; i < this.count; i++) {
      const bend = give * (Math.max(this.position[i * 3 + 1], 0) / tall) ** 2;
      this.sway[i * 4] = Math.min(bend / LEAN, 1) * 255;
    }
    // In a shape without this a leaf hangs still: 0, 0, 0 and 1.
    g.setAttribute("aSway", new THREE.Uint8BufferAttribute(this.sway, 4, true));
    const set = (name: string, data: number[], size: number) =>
      g.setAttribute(name, new THREE.Float32BufferAttribute(data, size));
    set("position", this.position, 3);
    set("normal", this.normal, 3);
    set("uv", this.uv, 2);
    set("color", this.color, 3);
    g.setIndex(this.index);
    return g;
  }
}

/** The same path with a point wherever `repeat` metres of bark end. */
function folded(path: number[][], repeat: number) {
  const out = [path[0]];
  let rise = 0;
  for (let k = 1; k < path.length; k++) {
    const [a, b] = [path[k - 1], path[k]];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    for (let n = Math.floor(rise / repeat) + 1; n * repeat < rise + long; n++) {
      const t = (n * repeat - rise) / long;
      if (t > 0.02 && t < 0.98) out.push(a.map((v, i) => v + (b[i] - v) * t));
    }
    out.push(b);
    rise += long;
  }
  return out;
}

/** A tapering tube through the given points: x, y, z, radius. */
function limb(
  cards: Cards,
  points: number[][],
  art: Art,
  shade: number[],
  sides = 7,
  repeat = 3,
  /** The tip moves with this many metres of a bough. */
  lever = 0,
) {
  const first = cards.count;
  cards.loose = 0;
  const [u, v, w, h] = art;
  const path = folded(points, repeat);
  let rise = 0;
  path.forEach(([x, y, z, r], k) => {
    if (k)
      rise += Math.hypot(
        x - path[k - 1][0],
        y - path[k - 1][1],
        z - path[k - 1][2],
      );
    cards.lever = lever * (k / (path.length - 1)) ** 2;
    // Bark climbs up and down again inside its strip of the atlas.
    const t = (rise / repeat) % 2;
    for (let i = 0; i <= sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      cards.point(
        [x + c * r, y, z + s * r],
        [c, 0.1, s],
        [
          u + w * (0.04 + (0.92 * i) / sides),
          v + h * (0.01 + 0.98 * (t > 1 ? 2 - t : t)),
        ],
        shade,
      );
      if (i && k) {
        const q = first + k * (sides + 1) + i;
        const p = q - sides - 1;
        cards.index.push(p - 1, q - 1, p, q - 1, q, p);
      }
    }
  });
}

export interface Crown {
  /** Round boughs: x, y, z, radius. */
  boughs: number[][];
  each: number;
  /** Half width and length of one spray of leaves. */
  size: [number, number];
  arts: Art[];
  tint: number[];
  /** How far sprays hang (negative) or reach up (positive). */
  lift: number;
  squash?: number;
}

/** Share of the full number of leaves, lower on weak devices. */
let fullness = 1;

/**
 * Sprays of leaves around a cluster of round boughs. Most lie on the outside
 * like shingles and carry the shape; the rest stick out through them.
 */
function crown(cards: Cards, c: Crown, random: () => number) {
  const centre = [0, 0, 0];
  let low = Infinity;
  let high = -Infinity;
  for (const [x, y, z, r] of c.boughs) {
    centre[0] += x / c.boughs.length;
    centre[1] += y / c.boughs.length;
    centre[2] += z / c.boughs.length;
    low = Math.min(low, y - r);
    high = Math.max(high, y + r);
  }
  const flat = c.squash ?? 0.8;
  const each = Math.round(c.each * fullness);
  // Fewer sprays are larger, so the crown stays as full.
  const grow = fullness ** -0.4;
  c.boughs.forEach(([bx, by, bz, r], bough) => {
    cards.lever = reachOf(bx, by, bz);
    for (let i = 0; i < each; i++) {
      // A bough swings as one; its sprays flutter each in its own time.
      cards.bough = bough;
      cards.leaf = i * 7;
      const y = 1 - 1.75 * ((i + 0.5) / each);
      const ring = Math.sqrt(Math.max(1 - y * y, 0));
      const a = i * 2.39996 + bx * 3;
      const out = new THREE.Vector3(Math.cos(a) * ring, y, Math.sin(a) * ring);
      const shingle = i % 4 !== 1;
      const depth = shingle ? 0.66 + random() * 0.34 : 0.2 + random() * 0.45;
      const size = (0.72 + random() * 0.56) * grow;
      const [half, length] = [c.size[0] * size, c.size[1] * size];
      const up = new THREE.Vector3(
        (random() - 0.5) * 1.5,
        (random() - 0.5) * 0.7 + c.lift,
        (random() - 0.5) * 1.5,
      );
      let side: THREE.Vector3;
      if (shingle) {
        up.addScaledVector(out, -up.dot(out)).normalize();
        up.addScaledVector(out, 0.35 + random() * 0.35).normalize();
        side = up.clone().cross(out);
        if (side.lengthSq() < 0.01) side.set(1, 0, 0);
        side.normalize();
      } else {
        up.add(out).normalize();
        side = new THREE.Vector3(random() - 0.5, random() - 0.5, random())
          .cross(up)
          .normalize();
      }
      const back = shingle ? 0.42 : 0;
      const root = [
        bx + out.x * r * depth - up.x * length * back,
        by + out.y * r * depth * flat - up.y * length * back,
        bz + out.z * r * depth - up.z * length * back,
      ];
      const [u, v, w, h] = c.arts[i % c.arts.length];
      const flip = random() < 0.5 ? -1 : 1;
      const tone = 0.84 + random() * 0.32;
      const first = cards.count;
      for (const [p, q] of [
        [-1, 0],
        [1, 0],
        [1, 1],
        [-1, 1],
      ]) {
        const at = [
          root[0] + side.x * p * half + up.x * q * length,
          root[1] + side.y * p * half + up.y * q * length,
          root[2] + side.z * p * half + up.z * q * length,
        ];
        // Leaves deep inside, or below others, get little of the sky.
        let inside = 0;
        for (const [x, z, d, k] of c.boughs)
          inside = Math.max(
            inside,
            1 - Math.hypot(at[0] - x, (at[1] - z) / flat, at[2] - d) / k,
          );
        const rise = Math.min(Math.max((at[1] - low) / (high - low), 0), 1);
        const light =
          (0.44 + 0.56 * rise) * (1 - 0.62 * inside) * (q ? 1 : 0.72) * tone;
        // Round boughs on a round crown: both show in the light.
        const [nx, ny, nz] = [at[0] - bx, (at[1] - by) / flat, at[2] - bz];
        const l = Math.hypot(nx, ny, nz) || 1;
        const [mx, my, mz] = [0, 1, 2].map((k) => at[k] - centre[k]);
        const m = Math.hypot(mx, my, mz) || 1;
        cards.loose = q ? 1 : 0.15;
        cards.point(
          at,
          [
            (nx / l) * 0.75 + (mx / m) * 0.6,
            (ny / l) * 0.75 + (my / m) * 0.6 + 0.28,
            (nz / l) * 0.75 + (mz / m) * 0.6,
          ],
          [u + w * (0.5 + 0.49 * p * flip), v + h * (0.995 - 0.985 * q)],
          c.tint.map((k) => k * light),
        );
      }
      cards.quad(first);
    }
  });
}
/** Metres of a bough that give way to the wind. */
const reachOf = (x: number, y: number, z: number) => Math.hypot(x, y, z) * 0.35;

function branches(
  cards: Cards,
  top: number[],
  boughs: number[][],
  thick: number,
  shade: number[],
) {
  for (const [bough, [x, y, z]] of boughs.entries()) {
    const [dx, dy, dz] = [x * 0.85 - top[0], y - top[1], z * 0.85 - top[2]];
    cards.bough = bough;
    limb(
      cards,
      [
        [top[0], top[1] - 0.15, top[2], thick],
        [
          top[0] + dx * 0.45,
          top[1] + dy * 0.35,
          top[2] + dz * 0.45,
          thick * 0.6,
        ],
        [top[0] + dx, top[1] + dy, top[2] + dz, thick * 0.16],
      ],
      ART.bark,
      shade,
      5,
      3,
      reachOf(x, y, z),
    );
  }
}

/** How far a usual wind bends the top of a stem and at what height that is. */
const GIVE: Record<Plant, [give: number, tall: number]> = {
  tree: [0.06, 6],
  palm: [0.17, 7],
  shrub: [0.015, 1],
  ghaf: [0.05, 5],
  flame: [0.07, 6],
  washingtonia: [0.36, 10],
  royal: [0.28, 10],
  ball: [0.03, 2],
  bougainvillea: [0.03, 1.5],
  scrub: [0.02, 0.6],
};

const WOOD = [0.62, 0.6, 0.58];

/** Neem or ficus: a dense round crown that throws real shade. */
function tree() {
  const cards = new Cards();
  const random = seeded(11);
  const boughs = [
    [0, 5, 0, 1.75],
    [1.5, 4.2, 0.5, 1.45],
    [-1.25, 4.3, -0.9, 1.5],
    [-0.6, 3.9, 1.45, 1.35],
    [0.75, 4, -1.55, 1.35],
    [1, 5.3, 0.9, 1.1],
    [-1, 5.3, 0.4, 1.1],
  ];
  limb(
    cards,
    [
      [0, -0.3, 0, 0.32],
      [0.02, 0.3, 0, 0.2],
      [0.1, 1.3, 0.03, 0.17],
      [0.1, 2.3, 0, 0.16],
    ],
    ART.bark,
    WOOD,
  );
  branches(cards, [0.1, 2.3, 0], boughs.slice(0, 5), 0.11, WOOD);
  crown(
    cards,
    {
      boughs,
      each: 48,
      size: [0.52, 1],
      arts: [ART.broad, ART.broad2],
      tint: [0.27, 0.34, 0.13],
      lift: 0.15,
    },
    random,
  );
  return cards.build(...GIVE.tree);
}

/** Ghaf: several leaning stems and a wide, thin, drooping crown. */
function ghaf() {
  const cards = new Cards();
  const random = seeded(17);
  const boughs = [
    [0.2, 3.9, 0.1, 1.5],
    [2, 3.3, 0.7, 1.4],
    [-1.9, 3.2, -0.5, 1.45],
    [-0.7, 3.1, 1.9, 1.35],
    [0.7, 3.2, -1.9, 1.35],
    [1.7, 2.6, -1.1, 1.05],
    [-1.6, 2.5, 1.1, 1.05],
  ];
  for (const [x, z] of [
    [0.7, 0.3],
    [-0.6, -0.2],
    [0.1, 0.6],
  ])
    limb(
      cards,
      [
        [x * 0.2, -0.3, z * 0.2, 0.2],
        [x * 0.5, 0.9, z * 0.5, 0.13],
        [x * 1.4, 2.4, z * 1.4, 0.09],
      ],
      ART.bark,
      [0.55, 0.52, 0.5],
      6,
    );
  branches(cards, [0.1, 1.9, 0.1], boughs, 0.07, [0.55, 0.52, 0.5]);
  crown(
    cards,
    {
      boughs,
      each: 34,
      size: [0.62, 1.25],
      arts: [ART.fine, ART.fine2],
      tint: [0.4, 0.44, 0.24],
      lift: -0.65,
      squash: 0.6,
    },
    random,
  );
  return cards.build(...GIVE.ghaf);
}

/** Flame tree: a flat umbrella of feathery leaves. */
function flame() {
  const cards = new Cards();
  const random = seeded(19);
  const boughs: number[][] = [[0, 5, 0, 1.3]];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const r = 2.2 + (i % 2) * 0.7;
    boughs.push([Math.cos(a) * r, 4.7 - (i % 2) * 0.35, Math.sin(a) * r, 1.35]);
  }
  limb(
    cards,
    [
      [0, -0.3, 0, 0.34],
      [0, 0.4, 0, 0.21],
      [0.05, 2.1, 0.05, 0.17],
    ],
    ART.bark,
    [0.8, 0.78, 0.74],
  );
  branches(cards, [0.05, 2, 0.05], boughs, 0.1, [0.8, 0.78, 0.74]);
  crown(
    cards,
    {
      boughs,
      each: 32,
      size: [0.68, 1.3],
      arts: [ART.feather],
      tint: [0.34, 0.42, 0.15],
      lift: 0.2,
      squash: 0.4,
    },
    random,
  );
  return cards.build(...GIVE.flame);
}

function shrub() {
  const cards = new Cards();
  crown(
    cards,
    {
      boughs: [
        [0, 0.5, 0, 0.55],
        [0.55, 0.4, 0.2, 0.45],
        [-0.45, 0.35, 0.35, 0.45],
        [0.05, 0.35, -0.5, 0.42],
      ],
      each: 17,
      size: [0.3, 0.6],
      arts: [ART.broad, ART.broad2],
      tint: [0.28, 0.36, 0.13],
      lift: 0.35,
    },
    seeded(23),
  );
  return cards.build(...GIVE.shrub);
}

function bougainvillea() {
  const cards = new Cards();
  crown(
    cards,
    {
      boughs: [
        [0, 0.95, 0, 0.75],
        [0.7, 0.7, 0.25, 0.62],
        [-0.6, 0.75, 0.4, 0.62],
        [0.1, 0.6, -0.65, 0.6],
      ],
      each: 13,
      size: [0.42, 0.95],
      arts: [ART.bougainvillea],
      tint: [1.5, 1.5, 1.5],
      lift: 0.2,
    },
    seeded(29),
  );
  return cards.build(...GIVE.bougainvillea);
}

/** Ficus clipped into a ball on a short stem. */
function ball() {
  const cards = new Cards();
  limb(
    cards,
    [
      [0, -0.2, 0, 0.09],
      [0, 1.3, 0, 0.07],
    ],
    ART.bark,
    WOOD,
    6,
  );
  const [u, v, w, h] = ART.hedge;
  const [rows, cols] = [8, 14];
  const first = cards.count;
  // Clipped ficus is a bright yellowish green.
  const tint = [0.34, 0.41, 0.15];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const a = (i / cols) * Math.PI * 2;
      const b = (j / rows) * Math.PI;
      const n = [
        Math.cos(a) * Math.sin(b),
        Math.cos(b),
        Math.sin(a) * Math.sin(b),
      ];
      const r = 0.78 + 0.02 * Math.sin(i * 7.1 + j * 3.3);
      const light = 0.55 + 0.45 * (n[1] * 0.5 + 0.5);
      cards.point(
        [n[0] * r, 1.95 + n[1] * r, n[2] * r],
        n,
        [
          u + w * (0.02 + 0.96 * Math.abs((((i / cols) * 4) % 2) - 1)),
          v + h * (0.02 + (0.96 * j) / rows),
        ],
        tint.map((k) => k * light),
      );
      if (i && j) {
        const q = first + j * (cols + 1) + i;
        cards.index.push(
          q - cols - 2,
          q - cols - 1,
          q - 1,
          q - cols - 1,
          q,
          q - 1,
        );
      }
    }
  crown(
    cards,
    {
      boughs: [[0, 1.95, 0, 0.86]],
      each: 70,
      size: [0.11, 0.17],
      arts: [ART.broad, ART.broad2],
      tint: [0.38, 0.46, 0.17],
      lift: 0,
      squash: 1,
    },
    seeded(37),
  );
  return cards.build(...GIVE.ball);
}

/** Dry desert bush: crossed fans of twigs. */
function scrub() {
  const cards = new Cards();
  const random = seeded(41);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI + random() * 0.3;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const half = 0.42 + random() * 0.25;
    const tall = 0.5 + random() * 0.4;
    const [ox, oz] = [(random() - 0.5) * 0.4, (random() - 0.5) * 0.4];
    const [u, v, w, h] = i % 3 ? ART.tuft : ART.dry;
    const first = cards.count;
    cards.leaf = i * 3;
    for (const [p, q] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ]) {
      cards.loose = q * 0.7;
      cards.point(
        [ox + c * p * half, -0.04 + q * tall, oz + s * p * half],
        [c * p * 0.5, 1, s * p * 0.5],
        [u + w * (0.01 + 0.49 * (p + 1)), v + h * (1 - 0.99 * q)],
        [0.42, 0.42, 0.36].map((k) => k * (q ? 1 : 0.6)),
      );
    }
    cards.quad(first);
  }
  return cards.build(...GIVE.scrub);
}

interface Leafage {
  count: number;
  length: number;
  half: number;
  art: Art;
  tint: number[];
  /** Angle of the youngest and the oldest fronds above the horizon. */
  rise: [number, number];
  bend: number;
  /** Depth of the V in which the leaflets stand. */
  fold: number;
  /** Fronds this far down the crown are dry. */
  dead: number;
  /** Leaflets stand out on all sides of the rib, not just two. */
  bushy?: boolean;
}

function fronds(
  cards: Cards,
  x0: number,
  y0: number,
  l: Leafage,
  random: () => number,
) {
  const [u, v, w, h] = l.art;
  for (let i = 0; i < l.count; i++) {
    const a = i * 2.39996;
    const t = i / (l.count - 1);
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    const length = l.length * (0.86 + random() * 0.22 - (1 - t) * 0.12);
    const tone = (0.55 + 0.45 * (1 - t)) * (0.84 + random() * 0.32);
    const color = (t > l.dead ? [0.42, 0.33, 0.19] : l.tint).map(
      (k) => k * tone,
    );
    const steps = 5;
    const twist = (random() - 0.5) * 0.9;
    const start = l.rise[0] + (l.rise[1] - l.rise[0]) * t ** 0.85;
    cards.bough = i;
    for (const plane of l.bushy ? [0, 1] : [0]) {
      let [x, y, z] = [x0 + dx * 0.14, y0 - 0.1 + (1 - t) * 0.35, dz * 0.14];
      let pitch = start;
      let last = -1;
      for (let s = 0; s <= steps; s++) {
        const k = s / steps;
        const first = cards.count;
        // The second plane stands upright on the rib.
        const roll = plane * 1.25 + twist * k * 0.5;
        const [c, e] = [Math.cos(roll), Math.sin(roll)];
        const half = l.half * (plane ? 0.7 : 1);
        cards.lever = length * k ** 1.4;
        cards.leaf = s * 5 + plane;
        for (const side of [-1, 0, 1]) {
          const lift = side ? l.fold * half * (1 - 0.4 * k) : 0;
          cards.loose = side ? 0.35 + 0.5 * k : 0.2 * k;
          cards.point(
            [
              x - dz * half * side * c,
              y + lift + half * side * e,
              z + dx * half * side * c,
            ],
            [
              dx * 0.45 + dz * side * 0.5,
              0.95 - t * 0.45,
              dz * 0.45 - dx * side * 0.5,
            ],
            [u + w * (0.5 + 0.485 * side), v + h * (0.998 - 0.99 * k)],
            // The heart of the crown is dark.
            color.map((q) => q * (0.5 + 0.5 * Math.min(k * 1.8, 1))),
          );
        }
        if (last >= 0)
          for (const o of [0, 1])
            cards.index.push(
              last + o,
              last + o + 1,
              first + o,
              last + o + 1,
              first + o + 1,
              first + o,
            );
        last = first;
        x += dx * Math.cos(pitch) * (length / steps);
        z += dz * Math.cos(pitch) * (length / steps);
        y += Math.sin(pitch) * (length / steps);
        pitch -= l.bend * (0.7 + 0.5 * t) * (0.5 + k);
      }
    }
  }
}

/** Stubs of cut fronds: scales that stand off the trunk, wound up around it. */
function stubs(
  cards: Cards,
  path: number[][],
  [low, high]: [number, number],
  count: number,
  random: () => number,
) {
  const [u, v, w, h] = ART.boots;
  cards.lever = 0;
  cards.loose = 0;
  for (let i = 0; i < count; i++) {
    const y = low + ((high - low) * (i + random() * 0.5)) / count;
    const k = Math.max(
      path.findIndex((p) => p[1] >= y),
      1,
    );
    const [a, b] = [path[k - 1], path[k]];
    const t = (y - a[1]) / (b[1] - a[1]);
    const [x0, , z0, r] = a.map((q, n) => q + (b[n] - q) * t);
    const turn = i * 2.39996 + (random() - 0.5) * 0.3;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const half = 0.085 + random() * 0.03;
    const tall = 0.13 + random() * 0.07;
    const out = 0.045 + random() * 0.045;
    const tone = 0.85 + random() * 0.4;
    const [cell, row] = [i % 4, (i * 7) % 23];
    const first = cards.count;
    for (const [p, q] of [
      [-1, 0],
      [1, 0],
      [0.7, 1],
      [-0.7, 1],
    ]) {
      const far = r * (Math.abs(p) > 0.8 ? 0.9 : 1) + (q ? out : 0.004);
      cards.point(
        [
          x0 + c * far - s * p * half,
          y + q * tall,
          z0 + s * far + c * p * half,
        ],
        [c - s * p * 0.4, 0.45, s + c * p * 0.4],
        [
          u + w * (0.02 + 0.2 * cell + 0.1 * (p + 1)),
          v + h * (0.03 + 0.04 * (row + 1 - q)),
        ],
        [1, 0.97, 0.93].map((m) => m * tone * (q ? 1.25 : 0.5)),
      );
    }
    cards.quad(first);
  }
}

function palm() {
  const cards = new Cards();
  const H = 6.6;
  const trunk = [
    [0, -0.3, 0, 0.36],
    [0, 0.3, 0, 0.26],
    [0.05, 3, 0.02, 0.245],
    [0.1, 5.4, 0.03, 0.24],
    [0.11, 5.95, 0.02, 0.27],
    [0.12, 6.5, 0, 0.3],
    [0.12, 6.95, 0, 0.14],
  ];
  limb(cards, trunk, ART.boots, [0.72, 0.72, 0.7], 9, 1.9);
  stubs(cards, trunk, [0.1, 5.7], 104, seeded(29));
  stubs(cards, trunk, [5.6, 6.6], 34, seeded(37));
  fronds(
    cards,
    0.12,
    H + 0.1,
    {
      count: 56,
      length: 4,
      half: 0.4,
      art: ART.frond,
      tint: [0.35, 0.36, 0.29],
      rise: [1.42, -0.5],
      bend: 0.29,
      fold: 0.6,
      dead: 0.97,
    },
    seeded(31),
  );
  return cards.build(...GIVE.palm);
}

function royal() {
  const cards = new Cards();
  limb(
    cards,
    [
      [0, -0.3, 0, 0.36],
      [0, 0.4, 0, 0.27],
      [0, 4, 0, 0.25],
      [0.02, 7.4, 0, 0.18],
    ],
    ART.ringed,
    [0.85, 0.84, 0.82],
    10,
  );
  // The smooth green shaft below the crown.
  limb(
    cards,
    [
      [0.02, 7.4, 0, 0.18],
      [0.02, 7.6, 0, 0.21],
      [0.03, 9, 0, 0.11],
    ],
    ART.ringed,
    [0.24, 0.36, 0.12],
    10,
    9,
  );
  fronds(
    cards,
    0.03,
    8.9,
    {
      count: 19,
      length: 3.7,
      half: 0.66,
      art: ART.plume,
      tint: [0.29, 0.38, 0.13],
      rise: [1.3, -0.1],
      bend: 0.31,
      fold: -0.12,
      dead: 2,
      bushy: true,
    },
    seeded(43),
  );
  return cards.build(...GIVE.royal);
}

function washingtonia() {
  const cards = new Cards();
  const random = seeded(47);
  limb(
    cards,
    [
      [0, -0.3, 0, 0.36],
      [0, 0.5, 0, 0.22],
      [0.06, 5, 0.02, 0.17],
      [0.16, 9.2, 0.04, 0.14],
    ],
    ART.ringed,
    [0.62, 0.55, 0.47],
    9,
  );
  // The petticoat of dead leaves.
  limb(
    cards,
    [
      [0.14, 7.7, 0.04, 0.18],
      [0.15, 8.15, 0.04, 0.4],
      [0.15, 8.9, 0.04, 0.34],
      [0.16, 9.6, 0.04, 0.12],
    ],
    ART.thatch,
    [0.62, 0.55, 0.45],
    9,
    2,
  );
  const [u, v, w, h] = ART.fan;
  const count = 40;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const a = i * 2.39996 + random() * 0.4;
    const rise = 1.4 - t * 2.15;
    const dir = new THREE.Vector3(
      Math.cos(a) * Math.cos(rise),
      Math.sin(rise),
      Math.sin(a) * Math.cos(rise),
    );
    const side = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
    const face = side.clone().cross(dir);
    const length = 1.75 + random() * 0.35;
    const tone = (0.55 + 0.45 * (1 - t)) * (0.82 + random() * 0.36);
    const tint = t > 0.88 ? [0.42, 0.33, 0.18] : [0.31, 0.38, 0.16];
    const first = cards.count;
    cards.bough = i;
    // Fans are cupped along the middle and their tips hang.
    for (const q of [0, 0.5, 1])
      for (const p of [-1, 0, 1]) {
        cards.lever = q * length * 1.3;
        cards.leaf = i + p * 3 + 3;
        cards.loose = q * (p ? 0.9 : 0.6);
        const cup = (p ? 0.12 : -0.1) * q;
        const sag = -0.5 * Math.max(q - 0.4, 0) ** 1.4;
        cards.point(
          [
            0.16 + dir.x * q * length + side.x * p * 0.8 + face.x * cup,
            9.35 + dir.y * q * length + sag + face.y * cup,
            0.04 + dir.z * q * length + side.z * p * 0.8 + face.z * cup,
          ],
          [
            dir.x * 0.8 + side.x * p * 0.5,
            0.75 + dir.y * 0.5,
            dir.z * 0.8 + side.z * p * 0.5,
          ],
          [u + w * (0.5 + 0.49 * p), v + h * (1 - 0.99 * q)],
          tint.map((k) => k * tone * (0.45 + 0.55 * q)),
        );
      }
    for (const row of [0, 3])
      for (const col of [0, 1]) {
        const k = first + row + col;
        cards.index.push(k, k + 1, k + 3, k + 1, k + 4, k + 3);
      }
  }
  return cards.build(...GIVE.washingtonia);
}

/** Leaves of the same kind for hand-made models, round boughs of any shape. */
export function foliageFor(crowns: Crown[], seed: number) {
  const cards = new Cards();
  const random = seeded(seed);
  for (const c of crowns) crown(cards, c, random);
  return cards.build();
}

/**
 * Two metres of clipped hedge. Its edges are worn round, the top is fresh green
 * and the sides show ever more bare twigs towards the ground.
 */
function hedge() {
  const cards = new Cards();
  const [u, v, w, h] = ART.hedge;
  const [L, H, W, R] = [1.02, 0.95, 0.42, 0.11];
  const low = [0.105, 0.09, 0.055];
  const side = [0.17, 0.225, 0.085];
  const top = [0.235, 0.32, 0.115];
  const face = (
    corners: number[][],
    n: number[],
    span: number[],
    tints: number[][],
  ) => {
    const first = cards.count;
    corners.forEach((p, i) => {
      cards.point(
        p,
        [n[0] + p[0] * 0.05, n[1] + 0.25, n[2]],
        [
          u + w * (0.02 + (i === 1 || i === 2 ? span[0] : 0) * 0.96),
          v + h * (0.98 - (i > 1 ? span[1] : 0) * 0.96),
        ],
        tints[i > 1 ? 1 : 0],
      );
    });
    cards.quad(first);
  };
  // No clipping is quite level.
  const rise = (x: number, z: number) =>
    H + 0.035 * Math.sin(x * 2.3 + z * 9 + 1);
  for (const s of [1, -1]) {
    const [y, l] = [H - R, L - R * 0.6];
    face(
      [
        [-L * s, -0.1, W * s],
        [L * s, -0.1, W * s],
        [L * s, y, W * s],
        [-L * s, y, W * s],
      ],
      [0, 0, s],
      [1, 0.45],
      [low, side],
    );
    face(
      [
        [-L * s, y, W * s],
        [L * s, y, W * s],
        [l * s, rise(l * s, s), (W - R) * s],
        [-l * s, rise(-l * s, s), (W - R) * s],
      ],
      [0, 0.8, s * 0.6],
      [1, 0.07],
      [side, top],
    );
    face(
      [
        [L * s, -0.1, W * s],
        [L * s, -0.1, -W * s],
        [L * s, y, -W * s],
        [L * s, y, W * s],
      ],
      [s, 0, 0],
      [0.42, 0.45],
      [low, side],
    );
    face(
      [
        [L * s, y, W * s],
        [L * s, y, -W * s],
        [l * s, rise(l * s, -s), (R - W) * s],
        [l * s, rise(l * s, s), (W - R) * s],
      ],
      [s * 0.6, 0.8, 0],
      [0.42, 0.07],
      [side, top],
    );
  }
  const [l, z] = [L - R * 0.6, W - R];
  face(
    [
      [-l, rise(-l, 1), z],
      [l, rise(l, 1), z],
      [l, rise(l, -1), -z],
      [-l, rise(-l, -1), -z],
    ],
    [0, 1, 0],
    [1, 0.32],
    [top, top],
  );
  return cards.build(0.012, 1);
}

/** Two metres of low bedding flowers, tinted per instance. */
function flowers() {
  const cards = new Cards();
  const [u, v, w, h] = ART.flowers;
  const [cols, rows] = [6, 3];
  const first = cards.count;
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const [s, t] = [i / cols, j / rows];
      const edge = Math.min(t, 1 - t) * 3;
      const y =
        edge <= 0
          ? -0.08
          : 0.2 + 0.05 * Math.sin(i * 5.3 + j * 2.1) + (edge > 0.9 ? 0.03 : 0);
      cards.leaf = i * 5 + j * 3;
      cards.loose = Math.min(Math.max(edge, 0), 1) * 0.35;
      cards.point(
        [(s - 0.5) * 2.04, y, (t - 0.5) * 1.15],
        [Math.sin(i * 3.1) * 0.3, 1, (t - 0.5) * 1.3],
        [u + w * (0.02 + 0.96 * s), v + h * (0.02 + 0.55 * t)],
        [1, 1, 1].map((k) => k * (edge <= 0 ? 0.5 : 0.95)),
      );
      if (i && j) {
        const q = first + j * (cols + 1) + i;
        cards.index.push(
          q - cols - 2,
          q - 1,
          q - cols - 1,
          q - 1,
          q,
          q - cols - 1,
        );
      }
    }
  return cards.build();
}

/** Plants closer than this show every leaf; set per device. */
export const leafRange = { value: 80 };
/** Share of the plants that is drawn; the rest is thinned out evenly. */
export const plantShare = { value: 1 };

/**
 * Two numbers from 0 to 1 that belong to the place where a plant stands: its
 * tone, and its turn to be left out. Exact in the shader and in the page.
 */
const placeGlsl = /* glsl */ `
vec2 ownOf(vec2 root) {
  vec2 cell = mod(floor(root * 2.), 1024.);
  return fract(vec2(dot(cell, vec2(.61803399, .75487767)), dot(cell, vec2(.56984029, .32471796))));
}`;
export function isThinned(x: number, z: number) {
  const cell = (v: number) => ((Math.floor(v * 2) % 1024) + 1024) % 1024;
  return (cell(x) * 0.56984029 + cell(z) * 0.32471796) % 1 > plantShare.value;
}

/**
 * Every plant is photographed from eight sides, level and again from an angle
 * above, and once from straight above.
 */
const SIDES = 8;
const TILT = (35 * Math.PI) / 180;
const VIEWS = SIDES * 2 + 1;
/** Half the height of a photograph taken from an angle. */
const tilted = (half: number, height: number) =>
  (height / 2) * Math.cos(TILT) + half * Math.sin(TILT);

/**
 * How a stem leans: with every gust it gives way and swings back, a little
 * across the wind as well. `tone` gives each plant a time of its own.
 */
const leanGlsl = /* glsl */ `${windShader}
/**
 * Wind as a plant feels it. In a storm crowns give way far more than in a breeze: fronds
 * let go of their shape and stream to one side.
 */
float pull(vec2 p) {
  float gust = gustAt(p) * uWind.w;
  return gust * (1. + clamp(gust - 1.45, 0., 1.1) * 2.);
}
vec4 leanTurn(float tone) {
  float start = tone + uGust.w * mix(.24, .37, fract(tone * 7.));
  return vec4(start, start * .83 + tone * 1.4, 0., 0.);
}
vec2 leanOf(float gust, vec4 swung) { return gust * vec2(.5 + .5 * swung.x, .28 * swung.y); }`;

/** `aSway` holds lean, reach, bough and leaf, and hold, see `Cards`. */
const nearVertex = {
  head: `attribute vec4 aSway;
varying float vTone, vThere, vUp; varying vec3 vPetal; uniform float uLeafRange, uMotion;${placeGlsl}${leanGlsl}`,
  main: `vTone = .5; vPetal = vec3(1.); vThere = 1.; vUp = position.y;
vec3 swing = vec3(0.);
#ifdef USE_INSTANCING
vec3 root = (modelMatrix * instanceMatrix[3]).xyz;
vTone = ownOf(root.xz).x;
#ifdef EDGING
// Beds change colour every few dozen metres, as the gardeners plant them.
{
  float bed = fract(sin(dot(floor(root.xz / 36.), vec2(41.3, 289.1))) * 9731.7);
  vPetal = bed < .3 ? vec3(.78, .012, .05) : bed < .52 ? vec3(.95) : bed < .74 ? vec3(.36, .06, .42) : bed < .88 ? vec3(.9, .16, .32) : vec3(.95, .42, .02);
}
#elif !defined(SHADOW)
// The photograph fades in first, then the leaves fade out.
vThere = clamp((uLeafRange - distance(root, cameraPosition)) / (uLeafRange * .08), 0., 1.);
if (vThere <= 0.) transformed *= 0.;
#endif
if (uWind.w > 0. && vThere > 0.) {
  float gust = pull(root.xz), t = uGust.w;
  // The wind as the plant sees it, which was turned when it was set.
  vec2 axis = normalize(mat3(modelMatrix)[0].xz * instanceMatrix[0].x + mat3(modelMatrix)[2].xz * instanceMatrix[0].z + 1e-6);
  vec2 to = vec2(dot(uWind.xy, axis), dot(uWind.xy, vec2(-axis.y, axis.x))), side = vec2(-to.y, to.x);
  float code = aSway.z * 255., bough = floor(code / 16. + .01), leaf = code - bough * 16.;
  float own = vTone + bough * .38, reach = aSway.y * ${LEVER}. * gust;
  // Stem and bough in turns, then the leaves, two to four times a second.
  vec4 slow = wave4(leanTurn(vTone) + vec4(0., 0., t * .54 + own, t * .43 + own * 1.7));
  vec4 fast = wave4(vec4(t * vec3(2.4, 2.98, 3.39) + own * 3. + leaf * vec3(.3, .43, .49), t * .65 + own * 1.3));
  vec3 flit = fast.xyz * gust * (1. - aSway.w);
  vec2 lean = leanOf(gust, slow) * aSway.x * ${LEAN} + vec2(.42 + .58 * slow.z, .45 * slow.w) * reach * .034 + flit.xz * .02;
  swing = vec3(to.x * lean.x + side.x * lean.y, reach * .024 * fast.w + flit.y * .016, to.y * lean.x + side.y * lean.y);
#ifndef SHADOW
  // They catch the light as they turn.
  vColor.rgb *= 1. + .11 * flit.x;
#endif
}
#endif`,
};

/**
 * One quad per plant. It turns towards the viewer and shows the two nearest
 * of its photographs, level or tilted; from high above it lies flat.
 */
const farVertex = {
  head: `varying vec4 vViews; varying float vNext; varying vec4 vSlot; uniform vec4 uFrames[${PLANTS.length}];
varying float vTone, vThere, vUp; varying vec2 vTurn; varying vec3 vPetal; uniform float uLeafRange, uPlantShare;${placeGlsl}
#ifdef SHADOW
uniform vec3 uLight;
#else
${leanGlsl}
uniform float uMotion;
#endif`,
  main: `vPetal = vec3(1.); vThere = 1.; vUp = 9.;
#ifndef SHADOW
vec3 swing = vec3(0.);
#endif
#ifdef USE_INSTANCING_COLOR
float slot = instanceColor.r;
#else
float slot = 0.;
#endif
vec3 root = (modelMatrix * instanceMatrix[3]).xyz;
vec2 own_ = ownOf(root.xz); vTone = own_.x;
{
  vec4 f = uFrames[int(slot + .5)];
  // Sine and cosine of the plant's own turn, and its size.
  vec2 axis = instanceMatrix[0].xz; float size_ = max(length(axis), 1e-4); axis /= size_;
#ifdef SHADOW
  vec3 to = uLight * 100.;
#else
  vec3 to = cameraPosition - root - vec3(0., f.y * .5 * size_, 0.);
#endif
  float flat_ = length(to.xz);
  vec2 way = to.xz / max(flat_, 1e-3);
  // The viewer's direction as the plant sees it.
  vec2 own = vec2(dot(way, axis), dot(way, vec2(-axis.y, axis.x)));
  float turn = atan(own.x, own.y) / 6.2831853 * ${SIDES}.;
  turn = mod(turn + ${SIDES}., ${SIDES}.);
  float first = floor(turn);
  vNext = turn - first;
  vec2 p = position.xy;
  // Slope of the view: 18 and 62 degrees part level, tilted and from above.
  float slope = to.y / max(flat_, 1e-3), above = step(1.88, slope), tilt = step(.325, slope) * (1. - above);
  vec2 right = vec2(way.y, -way.x);
  if (above > .5) {
    transformed = vec3(axis.x * p.x * f.x + axis.y * (p.y * 2. - 1.) * f.x, f.z + f.y * .62, axis.y * p.x * f.x - axis.x * (p.y * 2. - 1.) * f.x) * size_;
    vViews = vec4(${SIDES * 2}., ${SIDES * 2}., 0., 0.); vNext = 0.;
  } else {
    float half_ = mix(f.y * .5, f.y * ${(Math.cos(TILT) / 2).toFixed(5)} + f.x * ${Math.sin(TILT).toFixed(5)}, tilt);
    float rise = (p.y * 2. - 1.) * half_, lean = -rise * tilt * ${Math.sin(TILT).toFixed(5)};
    rise *= mix(1., ${Math.cos(TILT).toFixed(5)}, tilt);
    transformed = vec3(right.x * p.x * f.x + way.x * lean, f.z + f.y * .5 + rise, right.y * p.x * f.x + way.y * lean) * size_;
    vViews = vec4(first, mod(first + 1., ${SIDES}.), 0., 0.) + tilt * ${SIDES}.;
    vUp = p.y * f.y;
  }
  vSlot = vec4(uv, slot, above);
  vTurn = axis;
#ifndef SHADOW
  vThere = clamp((length(root - cameraPosition) - uLeafRange * .84) / (uLeafRange * .08), 0., 1.);
  if (vThere <= 0.) transformed *= 0.;
  // The picture leans as its plant would, so none jumps where they change.
  else if (uWind.w > 0. && uMotion > .5) {
    vec2 lean = leanOf(pull(root.xz), wave4(leanTurn(vTone))) * f.w * size_ * max(position.y, above * .8);
    swing.xz = uWind.xy * lean.x + vec2(-uWind.y, uWind.x) * lean.y;
  }
#endif
  if (own_.y > uPlantShare) { transformed *= 0.; }
}`,
  /** The quad is already turned and scaled: only the plant's place is left. */
  place: "transformed + instanceMatrix[3].xyz",
};

const photo = /* glsl */ `
vec2 frameAt(float view) {
  // Half a texel of rim keeps neighbours out of each other.
  vec2 q = clamp(vSlot.xy, .004, .996);
  return vec2((view + q.x) / ${VIEWS}., (vSlot.z + q.y) / ${PLANTS.length}.);
}`;

/** Petals are the only near-white thing in the atlas. */
const petals =
  "diffuseColor.rgb *= mix(vec3(1.), vPetal, smoothstep(.22, .4, min(diffuseColor.r, diffuseColor.b)));";

/** Dust and age: no two plants of a row are the same green. */
const leafColor = (stored: string) => /* glsl */ `
${stored}
diffuseColor.rgb *= mix(vec3(.86, .97, 1.), vec3(1.08, 1.02, .84), vTone) * mix(.84, 1.14, fract(vTone * 7.3));
// Dust greys the leaves, but petals are fresh and keep their colour.
float petal_ = smoothstep(.02, .1, diffuseColor.r - diffuseColor.g) * smoothstep(.0, .05, diffuseColor.b - diffuseColor.g);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.36))) * vec3(1.03, 1.02, .8), (.22 + .22 * fract(vTone * 3.7)) * (1. - petal_));
// Leaves, not wood or petals: dark and dusty, as in photographs of gardens. From
// afar the shade between them counts as well.
float leaf_ = smoothstep(-.01, .015, diffuseColor.g - diffuseColor.r) * (1. - petal_);
diffuseColor.rgb *= mix(vec3(1.05), vec3(1.14, 1.28, 1.36) * mix(1.7, 1., smoothstep(20., 350., length(vRay))), leaf_);
diffuseColor.a *= vThere;
gGlow = diffuseColor.rgb * vec3(1., .66, .34) * uNight * .09 * gFar;
// Leaves let light through and pass it on from one to the next: a lit street has green trees.
if (LATE > 0.) gGlow += diffuseColor.rgb * strayLight(vRay + cameraPosition) * leaf_ * 2.4;
if (uNight > .2 && uMotion > .5 && leaf_ < .9) {
  // Small lamps in the beds shine up the stems wherever a street is lit.
  vec3 at_ = vRay + cameraPosition;
  float near_ = lampNear(at_), lit_ = .4;
  if (near_ > 0.) {
    lit_ = mix(lit_, smoothstep(.03, .4, dot(lampMap(uLampBox, 0., at_.xz, 0.).rgb, vec3(1.))), near_);
  }
  gGlow += diffuseColor.rgb * vec3(1., .7, .38) * uNight * lit_ * (1. - leaf_) * (1. - petal_) * 1.7 * exp(-max(vUp, 0.) * .28);
}`;

/** Sun behind a leaf shines through it, yellower than it reflects. */
const through = /* glsl */ `
{
  float back = max(-dot(normal, directLight.direction), 0.) * .5 + .5 * pow(max(dot(geometryViewDir, -directLight.direction), 0.), 4.);
  // Wood and dead leaves are browner and let nothing through.
  back *= smoothstep(-.01, .02, diffuseColor.g - diffuseColor.r);
  reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.25, 1.2, .5) * directLight.color * back * .24;
  // Waxy leaves glint a little, but only those that face the viewer.
  float seen_ = smoothstep(.1, .5, dot(normal, geometryViewDir));
  reflectedLight.directSpecular *= .1 * seen_;
  // Without this the far side of a crown is grey with a sky it does not mirror.
  reflectedLight.indirectSpecular *= .25 * seen_;
  // Nor do plants get their share of the light that the sky gives all else, so stems
  // and the lower fronds would stand black in the shade.
  float wood_ = 1. - smoothstep(-.01, .02, diffuseColor.g - diffuseColor.r);
  reflectedLight.indirectDiffuse *= 1. + mix(.7, 1.9, wood_) * smoothstep(0., .4, uDay);
}`;

function material(
  key: string,
  kind: "near" | "edging" | "far",
  map: THREE.Texture,
  extra: Record<string, THREE.IUniform> = {},
) {
  const far = kind === "far";
  const base = new THREE.MeshStandardMaterial({
    map: far ? null : map,
    vertexColors: !far,
    alphaTest: 0.4,
    // With multisampling the edges of leaves are smooth, not stepped.
    alphaToCoverage: true,
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  const vertex = far ? farVertex : nearVertex;
  return patch(base, key, {
    uniforms: {
      uLeafRange: leafRange,
      uPlantShare: plantShare,
      uFrames: { value: framed() },
      ...extra,
    },
    leaves: through,
    vertexHead: `${kind === "edging" ? "#define EDGING\n" : ""}${vertex.head}`,
    vertexMain: vertex.main,
    place: far ? farVertex.place : undefined,
    lift: kind === "edging" ? undefined : "5.4",
    sway: "swing",
    fragmentHead: far
      ? `varying vec4 vViews, vSlot; varying vec2 vTurn; varying float vTone, vThere, vUp, vNext; varying vec3 vPetal;
uniform sampler2D uPhotos, uFaces; vec3 faced;${photo}`
      : "varying float vTone, vThere, vUp; varying vec3 vPetal;",
    color: leafColor(
      far
        ? `vec2 a_ = frameAt(vViews.x), b_ = frameAt(vViews.y);
vec4 t_ = mix(texture2D(uPhotos, a_), texture2D(uPhotos, b_), vNext);
vec3 n_ = mix(texture2D(uFaces, a_).rgb, texture2D(uFaces, b_).rgb, vNext) / max(t_.a, .05) * 2. - 1.;
faced = normalize(vec3(n_.x * vTurn.x - n_.z * vTurn.y, n_.y, n_.x * vTurn.y + n_.z * vTurn.x) + vec3(0., 1e-3, 0.));
// The photographs are stored with a square-root curve.
diffuseColor.rgb = t_.rgb / max(t_.a, .05); diffuseColor.rgb *= diffuseColor.rgb * .9;
diffuseColor.a = clamp(t_.a * 1.5, 0., 1.);`
        : `diffuseColor.rgb /= max(diffuseColor.a, .08);
diffuseColor.a = clamp(diffuseColor.a * 1.45, 0., 1.);
${kind === "edging" ? petals : ""}`,
    ),
    normal: far
      ? "normal = normalize((viewMatrix * vec4(faced, 0.)).xyz);"
      : "normal = normalize(vNormal);",
  });
}

/**
 * What hand-made models need to carry leaves: materials of their own on the
 * same pictures, so that a landmark never changes the plants of the city. Use
 * them on instanced meshes, as the plants do; then no shader is compiled anew.
 */
export interface Greenery {
  near: THREE.MeshStandardMaterial;
  edging: THREE.MeshStandardMaterial;
  far: THREE.MeshStandardMaterial;
  shadow: THREE.MeshDepthMaterial;
  /** The quad that shows a photograph, and two metres of bedding flowers. */
  quad: THREE.BufferGeometry;
  flowers: THREE.BufferGeometry;
}
let grown: Greenery | null = null;
const waiting = new Set<(greenery: Greenery) => void>();
/** Calls back with the leaves of the present world, now or once they exist. */
export function whenGrown(dress: (greenery: Greenery) => void) {
  if (grown) dress(grown);
  else waiting.add(dress);
}

/**
 * Greenery for a worker, where no leaves grow: only good for building with. The
 * page puts its own in place of whatever bears the same name.
 */
export function standIns(full: number): Greenery {
  fullness = full;
  grown = {
    near: new THREE.MeshStandardMaterial(),
    edging: new THREE.MeshStandardMaterial(),
    far: new THREE.MeshStandardMaterial(),
    shadow: new THREE.MeshDepthMaterial(),
    quad: quad(),
    flowers: flowers(),
  };
  return grown;
}

/** Landmarks mirror the sky and plants do not, whoever asks for it. */
function matt(m: THREE.MeshStandardMaterial) {
  return Object.defineProperty(m, "envMap", {
    get: () => null,
    set: () => {},
  });
}

const quad = () => new THREE.PlaneGeometry(2, 1).translate(0, 0.5, 0);

/** Half width, height and base of each plant's photograph. */
const frames: [Plant, number, number, number][] = [
  ["tree", 3.9, 7.8, -0.2],
  ["palm", 3.9, 10.6, -0.2],
  ["shrub", 1.6, 1.9, -0.2],
  ["ghaf", 4.7, 6.4, -0.2],
  ["flame", 5, 7.2, -0.2],
  ["washingtonia", 2.2, 11.9, -0.2],
  ["royal", 3.9, 12.4, -0.2],
  ["ball", 1.2, 3.2, -0.2],
  ["bougainvillea", 2, 2.8, -0.2],
  ["scrub", 0.95, 1.05, -0.05],
];

/** The same for shaders, and how far the wind bends the top of each. */
const framed = () =>
  frames.map(([plant, half, height, base]) => {
    const [give, tall] = GIVE[plant];
    return new THREE.Vector4(half, height, base, give * (height / tall) ** 2);
  });

/** Photographs of all plants: colour, and which way each spot faces. */
function photograph(
  renderer: THREE.WebGLRenderer,
  near: Record<Plant, THREE.BufferGeometry>,
  leaves: THREE.Texture,
  size: number,
) {
  const target = () =>
    new THREE.WebGLRenderTarget(size * VIEWS, size * frames.length, {
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      colorSpace: THREE.NoColorSpace,
      anisotropy: 2,
    });
  const [photos, faces] = [target(), target()];
  const flat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { map: { value: leaves }, uFace: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vC, vN; attribute vec3 color;
void main() { vUv = uv; vC = color; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vC, vN; uniform sampler2D map; uniform float uFace;
void main() { vec4 t = texture2D(map, vUv); if (t.a < .3) discard; gl_FragColor = vec4(uFace > .5 ? normalize(vN) * .5 + .5 : sqrt(t.rgb / t.a * vC), 1.); }`,
  });
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(
    near.tree,
    flat,
  );
  mesh.frustumCulled = false;
  scene.add(mesh);
  const camera = new THREE.OrthographicCamera();
  const before = {
    target: renderer.getRenderTarget(),
    color: renderer.getClearColor(new THREE.Color()),
    alpha: renderer.getClearAlpha(),
    auto: renderer.autoClear,
  };
  renderer.setClearColor(0, 0);
  renderer.autoClear = false;
  for (const [k, picture] of [photos, faces].entries()) {
    flat.uniforms.uFace.value = k;
    renderer.setRenderTarget(picture);
    renderer.clear();
    // Only the very last photograph needs to build the smaller sizes.
    picture.texture.generateMipmaps = false;
    frames.forEach(([plant, half, height, base], i) => {
      mesh.geometry = near[plant];
      for (let view = 0; view < VIEWS; view++) {
        const above = view === SIDES * 2;
        const tilt = view < SIDES || above ? 0 : TILT;
        const a = (view / SIDES) * Math.PI * 2;
        const mid = base + height / 2;
        camera.left = -half;
        camera.right = half;
        camera.top = above ? half : tilt ? tilted(half, height) : height / 2;
        camera.bottom = -camera.top;
        camera.near = 0.1;
        camera.far = 60;
        if (above) camera.position.set(0, 30, 0);
        else {
          const out = 30 * Math.cos(tilt);
          camera.position.set(
            Math.sin(a) * out,
            mid + 30 * Math.sin(tilt),
            Math.cos(a) * out,
          );
        }
        camera.up.set(0, above ? 0 : 1, above ? -1 : 0);
        camera.lookAt(0, above ? 0 : mid, 0);
        camera.updateProjectionMatrix();
        picture.viewport.set(view * size, i * size, size, size);
        picture.texture.generateMipmaps = above && i === frames.length - 1;
        renderer.setRenderTarget(picture);
        renderer.render(scene, camera);
      }
    });
  }
  renderer.setRenderTarget(before.target);
  renderer.setClearColor(before.color, before.alpha);
  renderer.autoClear = before.auto;
  flat.dispose();
  return { photos, faces };
}

/** Rain drips through leaves: where shadow maps tell what is roofed they have no say. */
const noShade = "if (uRain.y > .5) gl_Position = vec4(0., 0., 2., 1.);";

export function buildFoliage(
  renderer: THREE.WebGLRenderer,
  /** Width of the leaf atlas and of one photograph; share of all leaves. */
  { atlas, photo: size, full }: { atlas: number; photo: number; full: number },
): Foliage {
  fullness = full;
  let leaves: THREE.Texture = leafAtlas(atlas);
  const near: Record<Plant, THREE.BufferGeometry> = {
    tree: tree(),
    palm: palm(),
    shrub: shrub(),
    ghaf: ghaf(),
    flame: flame(),
    washingtonia: washingtonia(),
    royal: royal(),
    ball: ball(),
    bougainvillea: bougainvillea(),
    scrub: scrub(),
  };
  const edging = { hedge: hedge(), flowers: flowers() };
  const nearMaterial = material("dubai-leaves", "near", leaves);
  const edgingMaterial = material("dubai-edging", "edging", leaves);
  const { photos, faces } = photograph(renderer, near, leaves, size);
  const far = quad();
  const farMaterial = material("dubai-leaves-far", "far", leaves, {
    uPhotos: { value: photos.texture },
    uFaces: { value: faces.texture },
  });
  const shadowMaterial = new THREE.MeshDepthMaterial({
    side: THREE.DoubleSide,
  });
  shadowMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uFrames = { value: framed() };
    shader.uniforms.uLeafRange = leafRange;
    shader.uniforms.uPlantShare = plantShare;
    shader.uniforms.uLight = shared.uLight;
    shader.uniforms.uRain = shared.uRain;
    shader.uniforms.uPhotos = { value: photos.texture };
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>\n#define SHADOW\nuniform vec4 uRain;\n${farVertex.head}`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\n${farVertex.main}`,
      )
      .replace(
        "#include <project_vertex>",
        `vec4 mvPosition = modelViewMatrix * vec4(${farVertex.place}, 1.);
gl_Position = projectionMatrix * mvPosition;
${noShade}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\nvarying vec4 vViews, vSlot; varying float vNext; uniform sampler2D uPhotos;${photo}`,
      )
      .replace(
        "#include <map_fragment>",
        "if (texture2D(uPhotos, frameAt(vViews.x)).a < .36) discard;",
      );
  };
  const leafShadowMaterial = new THREE.MeshDepthMaterial({
    map: leaves,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
  });
  leafShadowMaterial.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, windUniforms, {
      uLeafRange: leafRange,
      uRain: shared.uRain,
    });
    // At rest unless the slider is at its top, see `sway` in shaders.ts.
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>\n#define SHADOW\nuniform vec4 uRain;\n${nearVertex.head}`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\n${nearVertex.main}\nif (uMotion > 2.5) transformed += swing;`,
      )
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>\n${noShade}`,
      );
  };
  const greenery: Greenery = {
    near: matt(material("dubai-leaves", "near", leaves)),
    edging: matt(material("dubai-edging", "edging", leaves)),
    far: matt(
      material("dubai-leaves-far", "far", leaves, {
        uPhotos: { value: photos.texture },
        uFaces: { value: faces.texture },
        // A model is not thinned out: it would have holes.
        uPlantShare: { value: 1 },
      }),
    ),
    shadow: shadowMaterial,
    quad: far,
    flowers: edging.flowers,
  };
  grown = greenery;
  for (const dress of waiting) dress(greenery);
  waiting.clear();
  const weight = Object.fromEntries(
    Object.entries(near).map(([plant, g]) => [
      plant,
      (g.index?.count ?? 0) / 3,
    ]),
  ) as Record<Plant, number>;
  return {
    near,
    weight,
    edging,
    far,
    nearMaterial,
    edgingMaterial,
    farMaterial,
    shadowMaterial,
    leafShadowMaterial,
    lighten() {
      void packed(leaves.image as HTMLCanvasElement, true).then((small) => {
        if (!small) return;
        for (const m of [
          nearMaterial,
          edgingMaterial,
          greenery.near,
          greenery.edging,
        ])
          m.map = small;
        leafShadowMaterial.map = small;
        leaves.dispose();
        leaves = small;
      });
    },
    dispose() {
      // The next world may already have grown leaves of its own.
      if (grown === greenery) grown = null;
      for (const m of [greenery.near, greenery.edging, greenery.far])
        m.dispose();
      const all = [...Object.values(near), ...Object.values(edging), far];
      for (const g of all) g.dispose();
      leaves.dispose();
      photos.dispose();
      faces.dispose();
      nearMaterial.dispose();
      edgingMaterial.dispose();
      farMaterial.dispose();
      shadowMaterial.dispose();
      leafShadowMaterial.dispose();
    },
  };
}
