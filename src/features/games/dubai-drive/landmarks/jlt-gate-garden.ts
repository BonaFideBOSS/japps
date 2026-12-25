// What grows on the plazas before the clusters of Jumeirah Lakes Towers: hedges in
// four greens, low ground covers in strips, trees in squares of the paving and tall
// ones before the walls. Kinds and colours after photographs of Cluster J.
import * as THREE from "three";
import { stage } from "../layers";
import type { Model, Vec } from "./coat";
import {
  type BedLook,
  bed,
  type HedgeLook,
  hedge,
  LOW_HEDGE,
  TALL_HEDGE,
} from "./garden-hedges";
import {
  type Copy,
  planted,
  Sprays,
  type Terrain,
  type Tint,
} from "./garden-sprays";
import { datePalm, heartTree } from "./garden-trees";
import type { Spot } from "./jlt-gate-ground";
import { hangingTree, parasolTree, roundTree } from "./jlt-gate-trees";
import type { Point } from "./kit";

const HEDGES = {
  /** Fresh yellow-green, cut square, chest high. */
  bright: {
    ...TALL_HEDGE,
    wide: 1.9,
    size: 0.25,
    tops: [
      [0.17, 0.3, 0.035],
      [0.31, 0.44, 0.06],
    ],
    sides: [
      [0.075, 0.135, 0.028],
      [0.16, 0.25, 0.05],
    ],
    bare: 0.12,
    dense: 60,
    body: ["#5f7a22", "#3c5320"],
  },
  /** Grown old: dull green on top, brown twigs at the sides. */
  dull: {
    ...LOW_HEDGE,
    wide: 1.45,
    high: 0.86,
    size: 0.26,
    tops: [
      [0.085, 0.115, 0.042],
      [0.16, 0.18, 0.07],
    ],
    sides: [
      [0.085, 0.09, 0.042],
      [0.16, 0.14, 0.072],
    ],
    bare: 0.5,
    twigs: [0.33, 0.235, 0.155],
    dense: 56,
    over: 0.03,
    body: ["#474f30", "#4c4030"],
  },
  /** Dark and low, along the walls of the decks. */
  wall: {
    ...TALL_HEDGE,
    wide: 1.2,
    high: 0.75,
    size: 0.27,
    tops: [
      [0.05, 0.085, 0.035],
      [0.1, 0.14, 0.055],
    ],
    sides: [
      [0.035, 0.055, 0.025],
      [0.075, 0.1, 0.04],
    ],
    bare: 0.1,
    dense: 34,
    body: ["#33412a", "#273320"],
  },
} satisfies Record<string, HedgeLook>;

const COVERS = {
  /** Low, dark green, with narrow leaves. */
  green: {
    high: 0.2,
    sprig: "lance",
    size: 0.19,
    tints: [
      [0.07, 0.125, 0.034],
      [0.16, 0.225, 0.066],
    ],
    dense: 78,
    body: "#3d5226",
    ragged: 0.03,
  },
  /** Low and purple-brown, gone to straw here and there. */
  purple: {
    high: 0.17,
    sprig: "dense",
    size: 0.19,
    tints: [
      [0.05, 0.03, 0.033],
      [0.125, 0.075, 0.07],
    ],
    dense: 82,
    body: "#2c2022",
    ragged: 0.03,
    skirt: [0.17, 0.11, 0.075],
  },
  /** Broad glossy leaves, as high as the hedges, never cut quite level. */
  bush: {
    high: 1.05,
    sprig: "oval",
    size: 0.42,
    tints: [
      [0.07, 0.13, 0.026],
      [0.22, 0.31, 0.055],
    ],
    dense: 24,
    body: "#3a4d1e",
    ragged: 0.13,
  },
  /** The loose dark hedge round the foot of a tree in the paving. */
  collar: {
    high: 0.68,
    sprig: "oval",
    size: 0.25,
    tints: [
      [0.042, 0.062, 0.026],
      [0.095, 0.12, 0.05],
    ],
    dense: 62,
    body: "#27301c",
    ragged: 0.07,
  },
  /** Low, bright and cut square, round the trees on the other side of the ramp. */
  box: {
    high: 0.48,
    sprig: "dense",
    size: 0.2,
    tints: [
      [0.105, 0.185, 0.036],
      [0.22, 0.32, 0.065],
    ],
    dense: 85,
    body: "#546f26",
    ragged: 0.02,
  },
} satisfies Record<string, BedLook>;

const TREES = {
  parasol: parasolTree,
  round: roundTree,
  hanging: hangingTree,
  bush: heartTree,
  palm: datePalm(5.4),
};

export type HedgeKind = keyof typeof HEDGES;
export type CoverKind = keyof typeof COVERS;
export type TreeKind = keyof typeof TREES;

export interface Garden {
  hedges: [HedgeKind, Spot[], Partial<HedgeLook>?][];
  covers: [CoverKind, Spot[]][];
  /** Tufts of fountain grass over an outline. */
  grass?: Spot[][];
  trees: [TreeKind, b: number, a: number, size?: number][];
}

const flat = (line: Spot[]) => line.map(([b, a]): Point => [b, -a]);
/** Repeatable numbers from a place. */
const chance = (b: number, a: number, k = 0) => {
  const v = Math.sin(b * 12.9898 + a * 78.233 + k * 37.719) * 43758.5453;
  return v - Math.floor(v);
};
const within = (ring: Spot[], b: number, a: number) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[p, q], [r, s]] = [ring[i], ring[j]];
    if (q > a !== s > a && b < p + ((a - q) / (s - q)) * (r - p)) hit = !hit;
  }
  return hit;
};

/** Leaves along so many metres of the walk are one mesh, seen up to REACH. */
const PATCH = 40;
const REACH = 42;
/** Trees are seen from further away. */
const TREE_REACH = 170;

const UP = new THREE.Vector3(0, 1, 0);
/** Fountain grass: crossed pictures of its blades. */
function clump(
  sprays: Sprays,
  at: Vec,
  turn: number,
  size: number,
  tint: Tint,
) {
  for (let i = 0; i < 4; i++) {
    const a = turn + i * 0.785;
    const side = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const lean = i % 2 ? 0.14 : -0.14;
    const way = new THREE.Vector3(-side.z * lean, 1, side.x * lean).normalize();
    const [half, long] = [0.32 * size, 0.6 * size];
    const root = new THREE.Vector3(...at);
    sprays.card(root, way, side, half, long, "blades", tint, UP, 0.9, 0.42);
  }
}

export function gateGarden(
  m: Model,
  { hedges, covers, grass = [], trees }: Garden,
  ground: Terrain,
): THREE.Object3D[] {
  const patches = new Map<number, Sprays>();
  const near = (line: Spot[]) => {
    const a = line.reduce((sum, p) => sum + p[1] / line.length, 0);
    const key = Math.round(a / PATCH);
    const sprays = patches.get(key) ?? new Sprays();
    patches.set(key, sprays);
    return sprays;
  };
  const tufts = (sprays: Sprays, ring: Spot[]) => {
    const [bs, as] = [ring.map(([b]) => b), ring.map(([, a]) => a)];
    for (let a = Math.min(...as) + 0.25; a < Math.max(...as); a += 0.44)
      for (let b = Math.min(...bs) + 0.2; b < Math.max(...bs); b += 0.46) {
        const p = b + (chance(b, a) - 0.5) * 0.3;
        const q = a + (chance(b, a, 1) - 0.5) * 0.3;
        if (!within(ring, p, q)) continue;
        const dry = chance(b, a, 3);
        const tone = 0.45 + 0.3 * chance(b, a, 2);
        clump(
          sprays,
          [p, ground(p, -q) - 0.02, -q],
          dry * 6.283,
          0.85 + 0.35 * chance(b, a, 4),
          [0.215 * tone * (0.9 + 0.3 * dry), 0.23 * tone, 0.067 * tone],
        );
      }
  };
  let seed = 1;
  for (const [kind, line, look] of hedges)
    hedge(
      m,
      near(line),
      flat(line),
      { ...HEDGES[kind], ...look },
      ground,
      seed++,
    );
  for (const [kind, ring] of covers)
    bed(m, near(ring), flat(ring), COVERS[kind], ground, seed++);
  for (const ring of stage.early ? [] : grass) tufts(near(ring), ring);

  const out: THREE.Object3D[] = [];
  for (const sprays of patches.values()) out.push(sprays.build(REACH));
  for (const kind of Object.keys(TREES) as TreeKind[]) {
    const list = trees
      .filter(([own]) => own === kind)
      .map(([, b, a, size = 1]): Copy => {
        const tone = 0.88 + 0.26 * chance(b, a);
        return {
          at: [b, ground(b, -a) - 0.02, -a],
          turn: chance(b, a, 1) * 6.283,
          size,
          tall: 0.94 + 0.14 * chance(b, a, 2),
          hue: [tone, tone, tone * 0.95],
        };
      });
    out.push(planted(TREES[kind], list, TREE_REACH, "small"));
  }
  return out;
}
