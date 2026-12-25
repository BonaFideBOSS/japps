// Two trees of the plazas before Jumeirah Lakes Towers that the garden of Cluster M
// does not have: flat crowns of fine feathers in the square beds, and the tall ones
// with hanging leaves before the walls of the decks. Each is one instanced shape.
import * as THREE from "three";
import { seeded } from "../leaf-atlas";
import type { Vec } from "./coat";
import type { Sprigs } from "./garden-atlas";
import {
  anyWay,
  blend,
  once,
  Sprays,
  shaded,
  type Tint,
} from "./garden-sprays";

type Random = () => number;

/** A limb that sets off steeply and leans out, a little crooked. */
function limb(
  sprays: Sprays,
  random: Random,
  from: Vec,
  to: Vec,
  [thick, thin]: [number, number],
  bark: Tint,
  sides = 5,
) {
  const path: number[][] = [];
  const l = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  for (let k = 0; k <= 3; k++) {
    const t = k / 3;
    const bow = Math.sin(t * Math.PI) * l;
    path.push([
      from[0] + (to[0] - from[0]) * t + bow * (random() - 0.5) * 0.12,
      from[1] + (to[1] - from[1]) * t + bow * 0.1,
      from[2] + (to[2] - from[2]) * t + bow * (random() - 0.5) * 0.12,
      thick + (thin - thick) * t ** 0.8,
    ]);
  }
  sprays.limb(path, sides, "bark", 0.9, bark);
}

interface Leaves {
  sprig: Sprigs;
  size: number;
  tints: [Tint, Tint];
  /** Height of a cushion against its width. */
  flat: number;
  /** How far the sprigs hang, 0 to 1. */
  hang: number;
}

/** Sprigs in a cushion about a place, lighter on its upper side. */
function cushion(
  sprays: Sprays,
  random: Random,
  [x, y, z]: Vec,
  r: number,
  count: number,
  { sprig, size, tints, flat, hang }: Leaves,
  light: number,
) {
  for (let i = 0; i < count; i++) {
    const rise = 1 - (1.8 * (i + 0.5)) / count;
    const ring = Math.sqrt(Math.max(1 - rise * rise, 0));
    const a = i * 2.39996 + x * 5;
    const deep = i % 4 ? 0.72 + random() * 0.36 : 0.3 + random() * 0.4;
    const out = new THREE.Vector3(Math.cos(a) * ring, rise, Math.sin(a) * ring);
    const up = new THREE.Vector3(
      out.x + (random() - 0.5) * 0.9,
      (random() - 0.35) * 0.55 - hang,
      out.z + (random() - 0.5) * 0.9,
    ).normalize();
    const side = new THREE.Vector3(
      random() - 0.5,
      random() * 0.7,
      random() - 0.5,
    )
      .cross(up)
      .normalize();
    const s = size * (0.75 + random() * 0.5);
    const root = new THREE.Vector3(
      x + out.x * r * deep,
      y + out.y * r * flat * deep,
      z + out.z * r * deep,
    ).addScaledVector(up, -s * 0.45);
    const tone = light * (0.62 + 0.3 * rise) * (0.55 + 0.45 * deep);
    sprays.card(
      root,
      up,
      side,
      s / 2,
      s,
      sprig,
      shaded(blend(tints[0], tints[1], random()), tone + 0.3 * random()),
      out
        .clone()
        .setY(out.y + 0.6)
        .normalize(),
      0.8,
      0.8,
    );
  }
}

/**
 * Young tree of the square beds on one stem that is tied to a stake, 5.4 m tall:
 * with a flat feathery crown, or `round` and full.
 */
const staked = (round: boolean) => () =>
  once(`staked tree ${round}`, () => {
    const sprays = new Sprays();
    const random = seeded(3067);
    const bark: Tint = [0.135, 0.112, 0.09];
    const leaves: Leaves = {
      sprig: "feather",
      size: 0.67,
      tints: round
        ? [
            [0.066, 0.118, 0.034],
            [0.155, 0.22, 0.064],
          ]
        : [
            [0.046, 0.084, 0.03],
            [0.105, 0.155, 0.052],
          ],
      flat: round ? 0.8 : 0.36,
      hang: round ? 0.2 : 0.08,
    };
    sprays.limb(
      [
        [-0.07, -0.15, 0, 0.1],
        [-0.03, 0.5, 0.02, 0.078],
        [0.05, 1.4, -0.02, 0.068],
        [0.02, 2.3, 0, 0.066],
      ],
      9,
      "bark",
      0.9,
      bark,
    );
    // Its stake with two ties.
    const stake: Tint = [0.085, 0.075, 0.066];
    sprays.limb(
      [
        [0.2, -0.1, 0.1, 0.028],
        [0.17, 2, 0.07, 0.026],
      ],
      5,
      "bark",
      0.9,
      stake,
    );
    for (const y of [1.15, 1.85])
      sprays.limb(
        [
          [-0.05, y, 0, 0.036],
          [0.2, y, 0.09, 0.036],
        ],
        4,
        "bark",
        0.5,
        shaded(stake, 0.15),
      );
    for (let k = 0; k < 6; k++) {
      const a = k * 1.047 + 0.3;
      const far = 0.75 + random() * 0.35;
      const fork: Vec = [
        Math.cos(a) * far,
        3.25 + ((k * 0.43) % 1) * 0.65,
        Math.sin(a) * far,
      ];
      const root: Vec = [0.02, 2.1 + k * 0.04, 0];
      limb(sprays, random, root, fork, [0.042, 0.026], bark, 6);
      for (let j = 0; j < 4; j++) {
        const b = a + (j - 1.5) * 0.5 + (random() - 0.5) * 0.25;
        const far = j % 3 ? 1.6 + random() * 0.45 : 0.95 + random() * 0.35;
        const wide = round ? far * 0.78 : far;
        // A low dome: the outer cushions hang a metre below the middle.
        const sink = round ? (j % 2 ? 1.1 : 0.45) : 0.38;
        const top: Vec = [
          Math.cos(b) * wide,
          5 - sink * wide * wide + (random() - 0.5) * 0.5,
          Math.sin(b) * wide,
        ];
        limb(sprays, random, fork, top, [0.02, 0.006], bark, 3);
        const r = 0.52 + random() * 0.14;
        const light = 0.72 + 0.1 * (top[1] - 3.6);
        cushion(sprays, random, top, r, 16, leaves, light);
      }
    }
    for (const top of [
      [0.1, 4.95, 0.1],
      [0.7, 4.75, -0.5],
      [-0.7, 4.8, 0.4],
    ] as Vec[])
      cushion(sprays, random, top, 0.62, 17, leaves, 0.95);
    return sprays.shape();
  });
export const parasolTree = staked(false);
export const roundTree = staked(true);

/** Tall open tree, forked above a man's height, with hanging twigs, 8.6 m tall. */
export const hangingTree = () =>
  once("hanging tree", () => {
    const sprays = new Sprays();
    const random = seeded(4391);
    const bark: Tint = [0.245, 0.185, 0.125];
    const leaves: Leaves = {
      sprig: "paired",
      size: 0.7,
      tints: [
        [0.056, 0.1, 0.028],
        [0.14, 0.2, 0.048],
      ],
      flat: 0.95,
      hang: 0.42,
    };
    sprays.limb(
      [
        [-0.16, -0.2, 0, 0.165],
        [-0.08, 0.4, 0.04, 0.125],
        [0.13, 1.4, 0.07, 0.108],
        [0.06, 2.45, 0, 0.104],
      ],
      10,
      "bark",
      1.1,
      bark,
    );
    for (let k = 0; k < 6; k++) {
      const a = k * 1.047 + 0.5;
      const far = 0.55 + random() * 0.5;
      const fork: Vec = [
        0.06 + Math.cos(a) * far,
        4 + ((k * 0.37) % 1) * 1.7,
        Math.sin(a) * far,
      ];
      const root: Vec = [0.06, 2.2 + k * 0.05, 0];
      limb(sprays, random, root, fork, [0.06, 0.034], bark, 7);
      for (let j = 0; j < 6; j++) {
        const b = a + (random() - 0.5) * 1.7;
        const t = (j + random() * 0.8) / 6;
        const wide = 0.95 + 1.55 * Math.sin(Math.PI * (0.2 + 0.62 * t));
        const top: Vec = [
          Math.cos(b) * wide,
          3.1 + t * 4.9,
          Math.sin(b) * wide,
        ];
        limb(sprays, random, fork, top, [0.026, 0.007], bark, 3);
        const r = 0.62 + random() * 0.18;
        cushion(sprays, random, top, r, 17, leaves, 0.66 + 0.4 * t);
        // Twigs that hang out of it, with leaves down to their ends.
        const long = 0.7 + random() * 0.7;
        const low = top[1] - 0.35 - long;
        const ex = top[0] + Math.cos(b) * 0.35;
        const ez = top[2] + Math.sin(b) * 0.35;
        for (let q = 0; q < 3; q++) {
          const way = anyWay(random, -1.2, -0.3);
          sprays.card(
            new THREE.Vector3(ex, low + (long * (q + 0.6)) / 3, ez),
            way,
            new THREE.Vector3(-way.z, 0.2, way.x).normalize(),
            0.23,
            0.47,
            "paired",
            shaded(blend(leaves.tints[0], leaves.tints[1], random()), 0.95),
            new THREE.Vector3(Math.cos(b), 0.6, Math.sin(b)).normalize(),
            1,
          );
        }
      }
    }
    return sprays.shape();
  });
