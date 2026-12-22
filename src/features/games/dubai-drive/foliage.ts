// Trees, palms, hedges and flowers. Each plant has a detailed mesh for close
// up and a six-triangle stand-in, photographed from that same mesh, for
// everything further away. All stand-ins of a tile share one draw call.
import * as THREE from "three";
import { ART, type Art, leafAtlas, seeded } from "./leaf-atlas";
import { patch } from "./shaders";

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
  dispose: () => void;
}

/** Collects quads with hand-set normals and shading. */
class Cards {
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
    return this.count - 1;
  }
  quad(a: number) {
    this.index.push(a, a + 1, a + 2, a, a + 2, a + 3);
  }
  build() {
    const g = new THREE.BufferGeometry();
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

/** A tapering tube through the given points: x, y, z, radius. */
function limb(
  cards: Cards,
  path: number[][],
  art: Art,
  shade: number[],
  sides = 7,
  repeat = 3,
) {
  const first = cards.count;
  const [u, v, w, h] = art;
  let rise = 0;
  path.forEach(([x, y, z, r], k) => {
    if (k)
      rise += Math.hypot(
        x - path[k - 1][0],
        y - path[k - 1][1],
        z - path[k - 1][2],
      );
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

interface Crown {
  /** Round boughs: x, y, z, radius. */
  boughs: number[][];
  each: number;
  /** Half width and length of one spray of leaves. */
  size: [number, number];
  art: Art;
  tint: number[];
  /** How far sprays hang (negative) or reach up (positive). */
  lift: number;
  squash?: number;
}

/** Sprays of leaves that grow outwards from a cluster of round boughs. */
function crown(cards: Cards, c: Crown, random: () => number) {
  const [u, v, w, h] = c.art;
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
  for (const [bx, by, bz, r] of c.boughs)
    for (let i = 0; i < c.each; i++) {
      const t = (i + 0.5) / c.each;
      const y = 1 - 1.8 * t;
      const ring = Math.sqrt(Math.max(1 - y * y, 0));
      const a = i * 2.39996 + bx * 3;
      const out = new THREE.Vector3(Math.cos(a) * ring, y, Math.sin(a) * ring);
      const depth = 0.25 + random() * 0.45;
      const size = 0.75 + random() * 0.5;
      const root = [
        bx + out.x * r * depth,
        by + out.y * r * depth * flat,
        bz + out.z * r * depth,
      ];
      const up = out
        .clone()
        .add(
          new THREE.Vector3(
            (random() - 0.5) * 1.1,
            (random() - 0.5) * 0.8 + c.lift,
            (random() - 0.5) * 1.1,
          ),
        )
        .normalize();
      const side = new THREE.Vector3(random() - 0.5, random() - 0.5, random())
        .cross(up)
        .normalize();
      const [half, length] = [c.size[0] * size, c.size[1] * size];
      // Inner and lower leaves sit in the shade of the others.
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
        const light =
          (0.42 +
            0.58 * Math.min(Math.max((at[1] - low) / (high - low), 0), 1)) *
          (q ? 1 : 0.55 + 0.25 * depth);
        cards.point(
          at,
          [
            at[0] - centre[0] + side.y * 0.3,
            (at[1] - centre[1]) * 1.2 + r * 0.55,
            at[2] - centre[2] + up.y * 0.2,
          ],
          [u + w * (0.01 + 0.49 * (p + 1)), v + h * (0.995 - 0.985 * q)],
          c.tint.map((k) => k * light),
        );
      }
      cards.quad(first);
    }
}

function branches(
  cards: Cards,
  top: number[],
  boughs: number[][],
  thick: number,
  shade: number[],
) {
  for (const [x, y, z] of boughs) {
    const [dx, dy, dz] = [x * 0.85 - top[0], y - top[1], z * 0.85 - top[2]];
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
    );
  }
}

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
      each: 34,
      size: [0.5, 1.05],
      art: ART.broad,
      tint: [0.2, 0.25, 0.105],
      lift: 0.15,
    },
    random,
  );
  return cards.build();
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
      each: 20,
      size: [0.66, 1.35],
      art: ART.fine,
      tint: [0.255, 0.29, 0.165],
      lift: -0.65,
      squash: 0.6,
    },
    random,
  );
  return cards.build();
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
      each: 19,
      size: [0.72, 1.4],
      art: ART.feather,
      tint: [0.27, 0.33, 0.13],
      lift: 0.2,
      squash: 0.4,
    },
    random,
  );
  return cards.build();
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
      art: ART.broad,
      tint: [0.21, 0.27, 0.11],
      lift: 0.35,
    },
    seeded(23),
  );
  return cards.build();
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
      art: ART.bougainvillea,
      tint: [0.86, 0.86, 0.86],
      lift: 0.2,
    },
    seeded(29),
  );
  return cards.build();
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
  const tint = [0.2, 0.27, 0.1];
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
          u + (Math.abs(((i / cols) * 4) % 2) - 1) ** 2 * w * 0.96 + w * 0.02,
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
      boughs: [[0, 1.95, 0, 0.98]],
      each: 46,
      size: [0.13, 0.26],
      art: ART.broad,
      tint: [0.2, 0.27, 0.1],
      lift: 0,
      squash: 1,
    },
    seeded(37),
  );
  return cards.build();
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
    for (const [p, q] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ])
      cards.point(
        [ox + c * p * half, -0.04 + q * tall, oz + s * p * half],
        [c * p * 0.5, 1, s * p * 0.5],
        [u + w * (0.01 + 0.49 * (p + 1)), v + h * (1 - 0.99 * q)],
        [0.42, 0.42, 0.36].map((k) => k * (q ? 1 : 0.6)),
      );
    cards.quad(first);
  }
  return cards.build();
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
    const tone = (0.6 + 0.4 * (1 - t)) * (0.86 + random() * 0.28);
    const color = (t > l.dead ? [0.42, 0.33, 0.19] : l.tint).map(
      (k) => k * tone,
    );
    let [x, y, z] = [x0 + dx * 0.14, y0 - 0.1 + (1 - t) * 0.35, dz * 0.14];
    let pitch = l.rise[0] + (l.rise[1] - l.rise[0]) * t ** 0.85;
    const steps = 5;
    const twist = (random() - 0.5) * 0.9;
    let last = -1;
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const first = cards.count;
      const lean = twist * k;
      for (const side of [-1, 0, 1]) {
        const lift = side ? l.fold * l.half * (1 - 0.4 * k) : 0;
        cards.point(
          [
            x - dz * l.half * side,
            y + lift + side * lean * l.half * 0.5,
            z + dx * l.half * side,
          ],
          [
            dx * 0.45 + dz * side * 0.4,
            0.95 - t * 0.35,
            dz * 0.45 - dx * side * 0.4,
          ],
          [u + w * (0.5 + 0.485 * side), v + h * (0.998 - 0.99 * k)],
          color.map((q) => q * (0.72 + 0.28 * k)),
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

function palm() {
  const cards = new Cards();
  const H = 6.6;
  limb(
    cards,
    [
      [0, -0.3, 0, 0.34],
      [0, 0.3, 0, 0.25],
      [0.05, 3, 0.02, 0.23],
      [0.1, 5.5, 0.03, 0.23],
      [0.11, 6, 0.02, 0.31],
      [0.12, 6.5, 0, 0.34],
      [0.12, 6.95, 0, 0.16],
    ],
    ART.boots,
    [0.6, 0.58, 0.55],
    10,
    1.9,
  );
  fronds(
    cards,
    0.12,
    H + 0.1,
    {
      count: 46,
      length: 3.5,
      half: 0.44,
      art: ART.frond,
      tint: [0.235, 0.275, 0.16],
      rise: [1.42, -0.55],
      bend: 0.2,
      fold: 0.5,
      dead: 0.94,
    },
    seeded(31),
  );
  return cards.build();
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
      count: 17,
      length: 3.6,
      half: 0.62,
      art: ART.plume,
      tint: [0.2, 0.27, 0.1],
      rise: [1.3, -0.1],
      bend: 0.31,
      fold: -0.12,
      dead: 2,
    },
    seeded(43),
  );
  return cards.build();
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
      [0.14, 8, 0.04, 0.42],
      [0.15, 8.7, 0.04, 0.4],
      [0.16, 9.5, 0.04, 0.16],
    ],
    ART.thatch,
    [0.7, 0.64, 0.54],
    9,
    2,
  );
  const [u, v, w, h] = ART.fan;
  const count = 34;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const a = i * 2.39996;
    const rise = 1.35 - t * 2.05;
    const dir = new THREE.Vector3(
      Math.cos(a) * Math.cos(rise),
      Math.sin(rise),
      Math.sin(a) * Math.cos(rise),
    );
    const side = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
    const face = side.clone().cross(dir);
    const length = 1.75 + random() * 0.3;
    const tone = (0.62 + 0.38 * (1 - t)) * (0.85 + random() * 0.3);
    const tint = t > 0.9 ? [0.42, 0.33, 0.18] : [0.22, 0.27, 0.12];
    const first = cards.count;
    for (const [p, q] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ]) {
      // Outer halves of the fan sag.
      const sag = q ? -0.32 : 0;
      cards.point(
        [
          0.16 + dir.x * q * length + side.x * p * 0.85,
          9.35 + dir.y * q * length + sag + face.y * 0.05,
          0.04 + dir.z * q * length + side.z * p * 0.85,
        ],
        [dir.x + side.x * p * 0.3, 0.8 + dir.y * 0.5, dir.z + side.z * p * 0.3],
        [u + w * (0.01 + 0.49 * (p + 1)), v + h * (1 - 0.99 * q)],
        tint.map((k) => k * tone * (q ? 1 : 0.7)),
      );
    }
    cards.quad(first);
  }
  return cards.build();
}

/** Two metres of clipped hedge, with a few stray shoots along the top. */
function hedge() {
  const cards = new Cards();
  const [u, v, w, h] = ART.hedge;
  const tint = [0.2, 0.27, 0.1];
  const [L, H, W] = [1.02, 0.95, 0.42];
  const face = (corners: number[][], n: number[], span: number[]) => {
    const first = cards.count;
    corners.forEach((p, i) => {
      cards.point(
        p,
        [n[0] + p[0] * 0.05, n[1] + 0.25, n[2]],
        [
          u + w * (0.02 + (i === 1 || i === 2 ? span[0] : 0) * 0.96),
          v + h * (0.98 - (i > 1 ? span[1] : 0) * 0.96),
        ],
        tint.map((k) => k * (n[1] ? 1.05 : p[1] > 0.2 ? 0.92 : 0.5)),
      );
    });
    cards.quad(first);
  };
  for (const s of [1, -1]) {
    face(
      [
        [-L * s, -0.1, W * s],
        [L * s, -0.1, W * s],
        [L * s, H, W * s * 0.94],
        [-L * s, H, W * s * 0.94],
      ],
      [0, 0, s],
      [1, 0.5],
    );
    face(
      [
        [L * s, -0.1, W * s],
        [L * s, -0.1, -W * s],
        [L * s, H, -W * s * 0.94],
        [L * s, H, W * s * 0.94],
      ],
      [s, 0, 0],
      [0.42, 0.5],
    );
  }
  face(
    [
      [-L, H, W * 0.94],
      [L, H, W * 0.94],
      [L, H, -W * 0.94],
      [-L, H, -W * 0.94],
    ],
    [0, 1, 0],
    [1, 0.42],
  );
  return cards.build();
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
export const leafRange = { value: 170 };
/** 1 moves the leaves, 0 holds them still for people who prefer that. */
export const wind = { value: 1 };
const time = { value: 0 };
export const setPlantTime = (seconds: number) => {
  time.value = seconds;
};

const nearVertex = {
  head: "varying float vTone; varying vec3 vPetal; uniform float uLeafRange, uWind, uSway;",
  main: `vTone = .5; vPetal = vec3(1.);
#ifdef USE_INSTANCING
vec3 root = (modelMatrix * instanceMatrix[3]).xyz;
vTone = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
#ifdef EDGING
// Beds change colour every few dozen metres, as the gardeners plant them.
{
  float bed = fract(sin(dot(floor(root.xz / 36.), vec2(41.3, 289.1))) * 9731.7);
  vPetal = bed < .3 ? vec3(.78, .012, .05) : bed < .52 ? vec3(.95) : bed < .74 ? vec3(.36, .06, .42) : bed < .88 ? vec3(.9, .16, .32) : vec3(.95, .42, .02);
}
#else
if (distance(root, cameraPosition) > uLeafRange * (.9 + .1 * vTone)) transformed *= 0.;
#endif
float reach = length(position.xz);
float gust = uWind * (.6 + .4 * sin(uSway * .37 + root.x * .02 + root.z * .013));
transformed.xz += gust * vec2(.8, .6) * (.0011 * position.y * position.y * sin(uSway * 1.1 + root.x * .3 + root.z * .2));
transformed.y += gust * .011 * reach * sin(uSway * 2.3 + root.z + reach * 1.7 + position.x * 2.);
transformed.x += gust * .006 * reach * sin(uSway * 3.1 + position.y * 3. + position.z * 4. + root.x);
#endif`,
};
const farVertex = {
  head: `varying vec3 vPetal; uniform vec3 uFrames[${PLANTS.length}];
varying float vTone; uniform float uLeafRange;`,
  // Unit quads take the size and picture of their plant, whose number travels
  // in the instance colour.
  main: `vPetal = vec3(1.);
#ifdef USE_INSTANCING_COLOR
float slot = instanceColor.r;
#else
float slot = 0.;
#endif
vTone = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
vec3 root = (modelMatrix * instanceMatrix[3]).xyz;
{
  vec3 f = uFrames[int(slot + .5)];
  transformed = vec3(position.x * f.x, f.z + position.y * f.y, position.z * f.x);
  vMapUv = vec2((slot + uv.x) / ${PLANTS.length}., uv.y);
}
#ifndef SHADOW
vColor.rgb = vec3(1.);
if (distance(root, cameraPosition) <= uLeafRange * (.9 + .1 * vTone)) transformed *= 0.;
#endif`,
};

/** Petals are the only near-white thing in the atlas. */
const petals =
  "diffuseColor.rgb *= mix(vec3(1.), vPetal, smoothstep(.22, .4, min(diffuseColor.r, diffuseColor.b)));";

/** Leaves let light through, and never turn dark because a card faces away. */
const leafColor = (stored: string) => /* glsl */ `
diffuseColor.rgb /= max(diffuseColor.a, .08);
${stored}
diffuseColor.a = clamp(diffuseColor.a * 1.45, 0., 1.);
diffuseColor.rgb *= mix(vec3(.86, .92, 1.), vec3(1.1, 1.04, .9), vTone) * mix(.86, 1.12, fract(vTone * 7.3));
{
  vec3 toSun = (viewMatrix * vec4(uSun, 0.)).xyz;
  float behind = pow(max(dot(normalize(-vViewPosition), toSun), 0.), 3.);
  gGlow = diffuseColor.rgb * uSunColor * uDay * (.07 + .5 * behind) * vec3(1.1, 1.15, .6);
  gGlow += diffuseColor.rgb * vec3(1., .66, .34) * uNight * .09;
}`;

function material(
  map: THREE.Texture,
  key: string,
  close: boolean,
  edging = false,
) {
  const base = new THREE.MeshStandardMaterial({
    map,
    vertexColors: true,
    alphaTest: 0.42,
    // With multisampling the edges of leaves are smooth, not stepped.
    alphaToCoverage: close,
    roughness: 0.8,
    side: THREE.DoubleSide,
  });
  const vertex = close ? nearVertex : farVertex;
  return patch(base, key, {
    uniforms: {
      uLeafRange: leafRange,
      uWind: wind,
      uSway: time,
      uFrames: { value: frames.map(([, ...f]) => new THREE.Vector3(...f)) },
    },
    vertexHead: `${edging ? "#define EDGING\n" : ""}${vertex.head}`,
    vertexMain: vertex.main,
    fragmentHead: "varying float vTone; varying vec3 vPetal;",
    // The photographs are stored with a square-root curve.
    color: leafColor(
      edging ? petals : close ? "" : "diffuseColor.rgb *= diffuseColor.rgb;",
    ),
    normal: "normal = normalize(vNormal);",
  });
}

/** Half width, height and base of each plant's photograph. */
const frames: [Plant, number, number, number][] = [
  ["tree", 3.9, 7.6, -0.2],
  ["palm", 3.8, 10.4, -0.2],
  ["shrub", 1.6, 1.8, -0.2],
  ["ghaf", 4.6, 6.2, -0.2],
  ["flame", 5, 7, -0.2],
  ["washingtonia", 2.2, 11.8, -0.2],
  ["royal", 3.8, 12.2, -0.2],
  ["ball", 1.2, 3.2, -0.2],
  ["bougainvillea", 2, 2.7, -0.2],
  ["scrub", 0.95, 1.05, -0.05],
];

/** Two crossed side views and one from above, in units of the frame. */
function standIn() {
  const cards = new Cards();
  const white = [1, 1, 1];
  for (let i = 0; i < 2; i++) {
    const [dx, dz] = i ? [0, 1] : [1, 0];
    const first = cards.count;
    for (const [p, q] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ])
      cards.point(
        [dx * p, q, dz * p],
        [dx * p + dz * 0.4, 0.9, dz * p + dx * 0.4],
        [(p + 1) / 2, q * 0.5],
        white,
      );
    cards.quad(first);
  }
  const first = cards.count;
  for (const [p, q] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    cards.point(
      [p, 0.6, q],
      [p * 0.45, 1, q * 0.45],
      [(p + 1) / 2, 0.5 + ((1 - q) / 2) * 0.5],
      white,
    );
  cards.quad(first);
  return cards.build();
}

export function buildFoliage(renderer: THREE.WebGLRenderer): Foliage {
  const leaves = leafAtlas();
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
  const nearMaterial = material(leaves, "dubai-leaves", true);
  const edgingMaterial = material(leaves, "dubai-edging", true, true);

  // Photograph each plant from the side and from above.
  const size = 256;
  const target = new THREE.WebGLRenderTarget(size * frames.length, size * 2, {
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    colorSpace: THREE.NoColorSpace,
  });
  const flat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { map: { value: leaves } },
    vertexShader: `varying vec2 vUv; varying vec3 vC; attribute vec3 color;
void main() { vUv = uv; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vC; uniform sampler2D map;
void main() { vec4 t = texture2D(map, vUv); if (t.a < .3) discard; gl_FragColor = vec4(sqrt(t.rgb / t.a * vC), 1.); }`,
  });
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(
    near.tree,
    flat,
  );
  scene.add(mesh);
  const camera = new THREE.OrthographicCamera();
  const before = {
    target: renderer.getRenderTarget(),
    color: renderer.getClearColor(new THREE.Color()),
    alpha: renderer.getClearAlpha(),
    auto: renderer.autoClear,
  };
  renderer.setRenderTarget(target);
  renderer.setClearColor(0, 0);
  renderer.clear();
  renderer.autoClear = false;
  frames.forEach(([plant, half, height, base], i) => {
    mesh.geometry = near[plant];
    for (const above of [0, 1]) {
      camera.left = -half;
      camera.right = half;
      camera.top = above ? half : height / 2;
      camera.bottom = above ? -half : -height / 2;
      camera.near = 0.1;
      camera.far = 60;
      camera.position.set(0, above ? 30 : base + height / 2, above ? 0 : 30);
      camera.up.set(0, above ? 0 : 1, above ? -1 : 0);
      camera.lookAt(0, above ? 0 : base + height / 2, 0);
      camera.updateProjectionMatrix();
      target.viewport.set(i * size, above * size, size, size);
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
    }
  });
  renderer.setRenderTarget(before.target);
  renderer.setClearColor(before.color, before.alpha);
  renderer.autoClear = before.auto;
  flat.dispose();

  const far = standIn();
  const farMaterial = material(target.texture, "dubai-leaves-far", false);
  const shadowMaterial = new THREE.MeshDepthMaterial({
    map: target.texture,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
  });
  shadowMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uFrames = {
      value: frames.map(([, ...f]) => new THREE.Vector3(...f)),
    };
    shader.uniforms.uLeafRange = leafRange;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>\n#define SHADOW\n${farVertex.head}`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\n${farVertex.main}`,
      );
  };
  return {
    near,
    edging,
    far,
    nearMaterial,
    edgingMaterial,
    farMaterial,
    shadowMaterial,
    dispose() {
      const all = [...Object.values(near), ...Object.values(edging), far];
      for (const g of all) g.dispose();
      leaves.dispose();
      target.dispose();
      nearMaterial.dispose();
      edgingMaterial.dispose();
      farMaterial.dispose();
      shadowMaterial.dispose();
    },
  };
}
