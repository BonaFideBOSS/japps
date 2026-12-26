// Fountain grass, small trees and a young date palm for gardens and plazas. Each
// is one shape that is instanced, see garden-sprays.ts.
import * as THREE from "three";
import { seeded } from "../leaf-atlas";
import type { Vec } from "./coat";
import { SPRIG, type Sprigs } from "./garden-atlas";
import {
  anyWay,
  blend,
  clamp,
  once,
  Sprays,
  shaded,
  type Tint,
} from "./garden-sprays";

const STRAW: Tint = [0.62, 0.44, 0.255];

/**
 * Fountain grass: a clump of fine upright blades, half a metre wide and two
 * thirds high, green below. One side of it is older and goes to straw, by the
 * share of `old`.
 */
export const grassTuft =
  (count: number, old = 0.72) =>
  () =>
    once(`grass ${count} ${old}`, () => {
      const sprays = new Sprays();
      const random = seeded(311);
      // Fewer blades are broader, so the clump stays as full.
      const wide = 0.0056 * (170 / count) ** 0.55;
      for (let i = 0; i < count; i++) {
        const a = i * 2.39996;
        const out = Math.sqrt((i + 0.5) / count);
        const foot = out * 0.125;
        // Upright in the middle, leaning out all round like a fountain.
        const spread = a + (random() - 0.5) * 1.3;
        const lean = out ** 1.4 * (14 + 30 * random()) + 9 * random();
        const long = (0.64 - 0.13 * out ** 2) * (0.62 + random() * 0.46);
        const away = Math.sin((lean * Math.PI) / 180) * long;
        const tall = Math.cos((lean * Math.PI) / 180) * long;
        const green = blend([0.16, 0.21, 0.055], [0.33, 0.375, 0.11], random());
        const side = 0.5 + 0.5 * Math.cos(a - 1.1);
        const dry = random() < 0.16 * old + old * side ** 1.5;
        const top = dry
          ? blend(STRAW, green, random() * 0.3)
          : blend(green, STRAW, random() ** 2 * 0.7 * old);
        sprays.blade(
          [Math.cos(a) * foot, -0.03, Math.sin(a) * foot],
          [
            Math.cos(a) * foot + Math.cos(spread) * away,
            tall,
            Math.sin(a) * foot + Math.sin(spread) * away,
          ],
          0.015 + away * 0.3,
          wide * (0.8 + random() * 0.6),
          dry ? shaded(STRAW, 0.75) : shaded(green, 0.95),
          top,
        );
      }
      // Dead blades lie round the foot and join it to the soil.
      for (let i = 0; i < count / 9; i++) {
        const a = random() * 6.283;
        const far = 0.2 + random() * 0.16;
        sprays.blade(
          [Math.cos(a) * 0.07, 0.03, Math.sin(a) * 0.07],
          [Math.cos(a + 0.3) * far, 0.012, Math.sin(a + 0.3) * far],
          0.05 + 0.05 * random(),
          wide,
          shaded(STRAW, 0.5),
          shaded(STRAW, 0.75),
        );
      }
      return sprays.shape();
    });

/** The same from afar: crossed pictures of blades, also between the blades. */
export const grassCards = () =>
  once("grass cards", () => {
    const sprays = new Sprays();
    for (let i = 0; i < 5; i++) {
      const a = i * 0.628 + 0.2;
      const side = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      const lean = new THREE.Vector3(-side.z * 0.12, 1, side.x * 0.12);
      sprays.card(
        new THREE.Vector3(0, -0.02, 0),
        lean
          .multiplyScalar(i % 2 ? 1 : -1)
          .setY(1)
          .normalize(),
        side,
        0.32,
        0.58,
        "blades",
        [0.215, 0.23, 0.074],
        new THREE.Vector3(0, 1, 0),
        0.9,
        0.42,
      );
    }
    return sprays.shape();
  });

/** Round boughs of leaves: x, y, z, radius and how flat they are. */
export type Bough = [number, number, number, number, number?];

/** Sprigs on the outside of round boughs, and some within them. */
export function crown(
  sprays: Sprays,
  boughs: Bough[],
  each: number,
  size: number,
  sprig: Sprigs,
  tints: [Tint, Tint],
  random: () => number,
  hang = 0,
) {
  let [low, high] = [Infinity, -Infinity];
  for (const [, y, , r] of boughs) {
    low = Math.min(low, y - r);
    high = Math.max(high, y + r);
  }
  for (const [bx, by, bz, r, flat = 0.85] of boughs)
    for (let i = 0; i < each; i++) {
      const y = 1 - (1.86 * (i + 0.5)) / each;
      const ring = Math.sqrt(Math.max(1 - y * y, 0));
      const a = i * 2.39996 + bx * 3;
      const out = new THREE.Vector3(Math.cos(a) * ring, y, Math.sin(a) * ring);
      const deep = i % 4 === 1 ? 0.35 + random() * 0.4 : 0.74 + random() * 0.34;
      const p = new THREE.Vector3(
        bx + out.x * r * deep,
        by + out.y * r * deep * flat,
        bz + out.z * r * deep,
      );
      const up = new THREE.Vector3(
        (random() - 0.5) * 1.3 + out.x * 0.8,
        (random() - 0.5) * 0.9 + 0.35 - hang,
        (random() - 0.5) * 1.3 + out.z * 0.8,
      ).normalize();
      const side = new THREE.Vector3(
        random() - 0.5,
        random() * 0.5,
        random() - 0.5,
      )
        .cross(up)
        .normalize();
      const s = size * (0.75 + random() * 0.5);
      const rise = clamp((p.y - low) / (high - low));
      const light = out
        .clone()
        .add(new THREE.Vector3(0, 0.45, 0))
        .normalize();
      const shade =
        (0.42 + 0.58 * rise) * (0.4 + 0.6 * deep) * (0.78 + 0.44 * random());
      sprays.card(
        p.addScaledVector(up, -s * 0.45),
        up,
        side,
        s / 2,
        s,
        sprig,
        shaded(
          blend(tints[0], tints[1], random()),
          Math.min(shade * 1.25, 1.25),
        ),
        light,
        0.75,
        0.8,
      );
    }
}

/** One bough of wood from `from` to `to`, a little crooked. */
export function reach(
  sprays: Sprays,
  from: Vec,
  to: Vec,
  [thick, thin]: [number, number],
  random: () => number,
  bark: Tint,
  sides = 5,
) {
  const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
  const l = a.distanceTo(b);
  const path: number[][] = [];
  for (let k = 0; k <= 3; k++) {
    const t = k / 3;
    const p = a.clone().lerp(b, t);
    // Boughs set off steeply, then lean out; nothing on a tree is straight.
    const bow = Math.sin(t * Math.PI);
    p.y += bow * l * 0.09;
    p.x += bow * (random() - 0.5) * l * 0.12;
    p.z += bow * (random() - 0.5) * l * 0.12;
    path.push([p.x, p.y, p.z, thick + (thin - thick) * t ** 0.8]);
  }
  sprays.limb(path, sides, "bark", 0.9, bark);
}

/** Thin shoots that reach out of a crown, with leaves along them. */
function shoots(
  sprays: Sprays,
  count: number,
  [low, high]: [number, number],
  radius: (t: number) => number,
  [sprig, size]: [Sprigs, number],
  tints: [Tint, Tint],
  random: () => number,
  bark: Tint,
  middle: [number, number] = [0, 0],
) {
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + 0.5;
    const t = i / count;
    const y = low + t * (high - low);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const r = radius(t);
    const far = r + 0.45 + random() * 0.7;
    const at = (q: number, up: number): Vec => [
      middle[0] + c * q,
      up,
      middle[1] + s * q,
    ];
    const top = at(far, y + 0.15 + random() * 0.65);
    sprays.limb(
      [
        [...at(r * 0.5, y - 0.2), 0.012],
        [...at(r, y + 0.1), 0.007],
        [...top, 0.0025],
      ],
      3,
      "bark",
      0.9,
      bark,
    );
    const leaves = 7;
    for (let k = 0; k <= leaves; k++) {
      const q = k / leaves;
      const root = new THREE.Vector3(...at(r, y + 0.1)).lerp(
        new THREE.Vector3(...top),
        q,
      );
      const up = new THREE.Vector3(
        c + (random() - 0.5) * 1.5,
        random() * 0.9 - 0.45,
        s + (random() - 0.5) * 1.5,
      ).normalize();
      const side = new THREE.Vector3(random() - 0.5, 0.5, random() - 0.5)
        .cross(up)
        .normalize();
      const l = size * (0.8 + random() * 0.4);
      sprays.card(
        root,
        up,
        side,
        l / 2,
        l,
        sprig,
        shaded(blend(tints[0], tints[1], random()), 1.1),
        new THREE.Vector3(c, 0.7, s).normalize(),
        1,
      );
    }
  }
}

/** Small round tree with heart-shaped leaves as large as a hand, 3.7 m tall. */
export const heartTree = () =>
  once("heart tree", () => {
    const sprays = new Sprays();
    const random = seeded(733);
    const bark: Tint = [0.115, 0.084, 0.056];
    const boughs: Bough[] = [
      [0.1, 3.15, 0, 0.64],
      [0.62, 2.85, 0.2, 0.62],
      [-0.55, 2.95, -0.15, 0.62],
      [0.1, 2.75, -0.66, 0.6],
      [-0.12, 2.7, 0.66, 0.62],
      [1.05, 2.2, -0.35, 0.58],
      [-1.0, 2.25, 0.3, 0.6],
      [0.55, 2.0, 0.85, 0.58],
      [-0.45, 2.05, -0.9, 0.58],
      [0.95, 1.5, 0.35, 0.5],
      [-0.9, 1.55, -0.4, 0.5],
      [0.15, 1.45, -0.95, 0.46],
      [-0.2, 1.4, 0.95, 0.46],
      [0, 2.3, 0, 0.85],
      [0.1, 1.65, 0.05, 0.6],
    ];
    sprays.limb(
      [
        [-0.05, -0.12, 0, 0.125],
        [-0.03, 0.08, 0.01, 0.096],
        [0.02, 0.3, 0.02, 0.085],
        [0.06, 0.5, 0, 0.088],
      ],
      9,
      "bark",
      0.9,
      bark,
    );
    // Three crooked limbs, and all boughs set off from them.
    const limbs: Vec[][] = [
      [
        [0.06, 0.45, 0],
        [0.3, 0.85, 0.12],
        [0.38, 1.35, 0.3],
        [0.3, 2.1, 0.36],
      ],
      [
        [0.05, 0.42, 0],
        [-0.22, 0.8, 0.02],
        [-0.42, 1.3, -0.08],
        [-0.38, 2.1, 0.02],
      ],
      [
        [0.06, 0.46, 0],
        [0.14, 0.9, -0.2],
        [0.08, 1.45, -0.42],
        [0.16, 2.2, -0.36],
      ],
    ];
    for (const limb of limbs)
      sprays.limb(
        limb.map((p, i) => [...p, 0.056 - i * 0.012]),
        6,
        "bark",
        0.9,
        bark,
      );
    const joints = limbs.flatMap((limb) => limb.slice(1));
    boughs.slice(0, 13).forEach(([x, y, z]) => {
      const root = joints
        .filter((p) => p[1] < y - 0.1)
        .reduce((best, p) =>
          Math.hypot(p[0] - x, (p[1] - y) * 0.6, p[2] - z) <
          Math.hypot(best[0] - x, (best[1] - y) * 0.6, best[2] - z)
            ? p
            : best,
        );
      reach(sprays, root, [x, y - 0.05, z], [0.026, 0.007], random, bark);
    });
    crown(
      sprays,
      boughs,
      56,
      0.4,
      "heart",
      [
        [0.042, 0.08, 0.034],
        [0.088, 0.135, 0.052],
      ],
      random,
      0.35,
    );
    return sprays.shape();
  });

/**
 * Open tree on two thin stems that stand close together, and a third, crooked
 * one: round leaves on hanging twigs, 6.8 m tall. It leans out along x and z.
 */
export const stemTree = () =>
  once("stem tree", () => {
    const sprays = new Sprays();
    const random = seeded(977);
    const bark: Tint = [0.128, 0.098, 0.072];
    const greens: [Tint, Tint] = [
      [0.042, 0.08, 0.02],
      [0.09, 0.138, 0.034],
    ];
    const [mx, mz] = [0.26, 0.2];
    // Two stems, each forks at a man's height into four steep limbs.
    const forks: Vec[] = [];
    const stems = [
      [
        [-0.075, -0.12, 0.02, 0.066],
        [-0.055, 0.25, 0.015, 0.05],
        [-0.05, 0.95, 0.03, 0.046],
        [-0.075, 1.66, 0.02, 0.043],
      ],
      [
        [0.085, -0.12, -0.03, 0.07],
        [0.06, 0.25, -0.02, 0.053],
        [0.075, 0.95, -0.03, 0.049],
        [0.095, 1.6, -0.035, 0.046],
      ],
    ];
    for (const [i, stem] of stems.entries()) {
      sprays.limb(stem, 9, "bark", 0.9, bark);
      const [x, y, z] = stem[3];
      for (let k = 0; k < 4; k++) {
        const a = k * 1.57 + i * 0.8 + 0.3;
        const far = 0.5 + random() * 0.35;
        const to: Vec = [
          x + Math.cos(a) * far + mx * 0.4,
          2.55 + ((k * 0.37 + i * 0.2) % 1) * 1.1,
          z + Math.sin(a) * far + mz * 0.4,
        ];
        reach(sprays, [x, y - 0.05, z], to, [0.032, 0.018], random, bark, 6);
        forks.push(to);
      }
    }
    // The third stem bends out near the ground and up again.
    const third: Vec = [-0.75, 2.6, 0.42];
    sprays.limb(
      [
        [-0.17, -0.1, 0.1, 0.024],
        [-0.24, 0.55, 0.14, 0.021],
        [-0.29, 1.3, 0.17, 0.019],
        [-0.46, 1.75, 0.24, 0.018],
        [-0.5, 2.2, 0.3, 0.016],
        [...third, 0.012],
      ],
      6,
      "bark",
      0.9,
      bark,
    );
    forks.push(third);
    const boughs: Bough[] = [];
    // A vase: narrow above the fork, widest at two thirds, loose at the top.
    const count = 58;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const a = i * 2.39996;
      const wide =
        2.25 *
        Math.sin(Math.PI * (0.1 + 0.62 * t)) *
        (0.42 + 0.58 * ((i * 0.618) % 1));
      const bough: Bough = [
        mx + Math.cos(a) * wide,
        2.05 + t * 3.85 + (random() - 0.5) * 0.35,
        mz + Math.sin(a) * wide,
        0.44 - 0.12 * t,
        0.9,
      ];
      boughs.push(bough);
      // Each hangs on the fork that lies nearest below it.
      const [x, y, z] = bough;
      const root = forks
        .filter((f) => f[1] < y + 0.2)
        .concat([forks[i % forks.length]])
        .reduce((best, f) =>
          Math.hypot(f[0] - x, f[2] - z) < Math.hypot(best[0] - x, best[2] - z)
            ? f
            : best,
        );
      reach(sprays, root, [x, y, z], [0.0165, 0.005], random, bark, 4);
    }
    crown(sprays, boughs, 36, 0.25, "round", greens, random, 0.25);
    shoots(
      sprays,
      46,
      [2.7, 5.9],
      (t) => 0.95 + 1.05 * Math.sin((0.08 + 0.72 * t) * Math.PI),
      ["round", 0.23],
      greens,
      random,
      bark,
      [mx, mz],
    );
    return sprays.shape();
  });

/** Slim tree of fine double feathers on one pale stem, 7.4 m tall. */
export const featherTree = () =>
  once("feather tree", () => {
    const sprays = new Sprays();
    const random = seeded(1201);
    const bark: Tint = [0.165, 0.138, 0.106];
    const greens: [Tint, Tint] = [
      [0.034, 0.064, 0.018],
      [0.074, 0.11, 0.03],
    ];
    sprays.limb(
      [
        [-0.12, -0.15, 0, 0.092],
        [-0.07, 0.5, 0.02, 0.068],
        [0.05, 1.5, 0, 0.061],
        [0.13, 2.35, 0, 0.057],
      ],
      9,
      "bark",
      0.9,
      bark,
    );
    const forks: Vec[] = [];
    for (let k = 0; k < 6; k++) {
      const a = k * 1.05 + 0.4;
      const far = 0.55 + random() * 0.4;
      const to: Vec = [
        0.14 + Math.cos(a) * far,
        3.1 + ((k * 0.43) % 1) * 1.2,
        Math.sin(a) * far,
      ];
      reach(
        sprays,
        [0.12, 2.05 + k * 0.05, 0],
        to,
        [0.036, 0.018],
        random,
        bark,
        6,
      );
      forks.push(to);
    }
    const boughs: Bough[] = [];
    const count = 48;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const a = i * 2.39996 + 1;
      const wide =
        1.95 *
        Math.sin(Math.PI * (0.12 + 0.63 * t)) *
        (0.42 + 0.58 * ((i * 0.618) % 1));
      const bough: Bough = [
        Math.cos(a) * wide + 0.2,
        2.2 + t * 4.4 + (random() - 0.5) * 0.35,
        Math.sin(a) * wide,
        0.48 - 0.1 * t,
        0.7,
      ];
      boughs.push(bough);
      const [x, y, z] = bough;
      const root = forks.reduce((best, f) =>
        Math.hypot(f[0] - x, (f[1] - y) * 0.5, f[2] - z) <
        Math.hypot(best[0] - x, (best[1] - y) * 0.5, best[2] - z)
          ? f
          : best,
      );
      reach(sprays, root, [x, y, z], [0.018, 0.005], random, bark, 4);
    }
    crown(sprays, boughs, 40, 0.27, "feather", greens, random, 0.25);
    shoots(
      sprays,
      36,
      [2.7, 6.9],
      (t) => 1 + 0.75 * Math.sin((0.15 + 0.8 * t) * Math.PI),
      ["feather", 0.2],
      greens,
      random,
      bark,
      [0.2, 0],
    );
    return sprays.shape();
  });

/**
 * Date palm on a stout trunk with the boots of its cut fronds; `top` is where the
 * crown sets on. The crown adds two metres and a half.
 */
export const datePalm =
  (top = 2.75) =>
  () =>
    once(`date palm ${top}`, () => {
      const sprays = new Sprays();
      const random = seeded(1409);
      const trunk: number[][] = [];
      for (let i = 0; i <= 11; i++) {
        const t = i / 11;
        trunk.push([
          0.03 * Math.sin(t * 3),
          -0.15 + t * (top + 0.15),
          0,
          0.25 -
            0.045 * t +
            0.05 * Math.max(0, 1 - t * 5) +
            0.055 * Math.max(0, t * 5 - 4),
        ]);
      }
      sprays.limb(trunk, 14, "stubs", 1.05, [0.19, 0.155, 0.122]);
      // Dry fronds hang round the neck where the shears have not been yet.
      for (let i = 0; i < 26; i++) {
        const a = i * 2.39996;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const long = 0.7 + random() * 0.6;
        sprays.card(
          new THREE.Vector3(c * 0.24, top - 0.05 - random() * 0.35, s * 0.24),
          new THREE.Vector3(c * 0.3, -1, s * 0.3).normalize(),
          new THREE.Vector3(-s, 0, c),
          0.2,
          long,
          "straw",
          [0.24, 0.18, 0.125],
          new THREE.Vector3(c, 0.2, s).normalize(),
          0.5,
          1,
        );
      }
      const count = 54;
      const [u, v, w, h] = SPRIG.frond;
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const a = i * 2.39996;
        const rise = 1.4 - 1.45 * t ** 1.2 + (random() - 0.5) * 0.16;
        const long = 2.5 + random() * 0.5 - 0.4 * t;
        const dry = t > 0.9;
        // Desert dust makes them grey rather than green.
        const tint: Tint = dry
          ? [0.23, 0.17, 0.1]
          : blend([0.056, 0.064, 0.034], [0.104, 0.11, 0.058], random());
        const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
        const cross = new THREE.Vector3(-dir.z, 0, dir.x);
        const parts = 5;
        const first = sprays.count;
        let p = new THREE.Vector3(
          dir.x * 0.12,
          top - 0.1 - 0.22 * t,
          dir.z * 0.12,
        );
        let angle = rise;
        for (let k = 0; k <= parts; k++) {
          const s = k / parts;
          const along = new THREE.Vector3(
            dir.x * Math.cos(angle),
            Math.sin(angle),
            dir.z * Math.cos(angle),
          );
          const face = cross.clone().cross(along).normalize();
          if (face.y < 0) face.negate();
          const half =
            0.34 *
            (0.4 + Math.sin(Math.min(s * 3.4 + 0.25, 1.7)) * 0.75) *
            (1 - 0.42 * s * s);
          const tone = (0.6 + 0.4 * (1 - t)) * (0.7 + 0.3 * s);
          for (const e of [-1, 0, 1])
            sprays.point(
              p
                .clone()
                .addScaledVector(cross, e * half)
                // The leaflets stand in a shallow V.
                .addScaledVector(face, e ? half * 0.42 : 0),
              face
                .clone()
                .addScaledVector(cross, e * 0.5)
                .normalize(),
              u + w * (0.01 + 0.98 * s),
              v + h * (0.5 + 0.485 * e),
              shaded(tint, tone),
              0.02 + s * 1.2,
            );
          p = p.clone().addScaledVector(along, long / parts);
          angle -= 0.3 + 0.12 * t;
        }
        for (let k = 0; k < parts; k++)
          for (const e of [0, 1]) {
            const c = first + k * 3 + e;
            sprays.face(c, c + 1, c + 4);
            sprays.face(c, c + 4, c + 3);
          }
      }
      return sprays.shape();
    });

/** Low desert succulent: stiff pointed leaves in a rosette, 0.45 m high. */
export const spikes = () =>
  once("spikes", () => {
    const sprays = new Sprays();
    const random = seeded(607);
    for (let i = 0; i < 34; i++) {
      const t = i / 33;
      const a = i * 2.39996;
      const rise = 1.35 - 1.05 * t;
      const long = (0.3 + 0.18 * random()) * (0.8 + 0.3 * t);
      const c = Math.cos(rise);
      sprays.blade(
        [Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03],
        [Math.cos(a) * c * long, Math.sin(rise) * long, Math.sin(a) * c * long],
        0.03,
        0.034,
        [0.05, 0.075, 0.035],
        blend([0.1, 0.13, 0.065], [0.15, 0.17, 0.09], random()),
      );
    }
    for (let i = 0; i < 10; i++) {
      const way = anyWay(random, 0.1, 0.7);
      const side = new THREE.Vector3(-way.z, 0, way.x).normalize();
      sprays.card(
        new THREE.Vector3(0, 0.02, 0),
        way,
        side,
        0.13,
        0.26,
        "dense",
        [0.11, 0.115, 0.05],
        new THREE.Vector3(0, 1, 0),
        0.4,
      );
    }
    return sprays.shape();
  });
