// Plumerias and Mexican petunias of the terraces below the Burj Khalifa. The trees
// are as wide as they are high: grey limbs that fork again and again from the
// ground, a rosette of large leaves on every tip and white blossom between them.
import * as THREE from "three";
import { seeded } from "../leaf-atlas";
import { terraceAt } from "../terraces";
import { leaf, type Model, type Vec } from "./coat";
import {
  anyWay,
  blend,
  type Copy,
  once,
  planted,
  Sprays,
  shaded,
  type Tint,
} from "./garden-sprays";
import { foot as ground } from "./green-trees";
import { Guide, rim } from "./khalifa-garden-lines";
import { crown } from "./khalifa-garden-skin";
import type { Point } from "./kit";
import { groundAt } from "./lake-ground";
import { pool } from "./street-kit";

const TURN = Math.PI * 2;
const BARK: Tint = [0.3, 0.275, 0.24];
const OLD: Tint = [0.085, 0.155, 0.035];
const YOUNG: Tint = [0.19, 0.3, 0.07];
const WHITE: Tint = [0.98, 0.97, 0.92];

const FAR = crown("#5d7434", "#d8d6c4", 0.3);

/** One tree of a metre in height and in width; it is planted larger. */
function plumeria(seed: number) {
  const random = seeded(seed * 131 + 7);
  const s = new Sprays();
  const point = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const mix = (a: number, b: number) => a + (b - a) * random();
  const limb = (path: [THREE.Vector3, number][], sides: number) =>
    s.limb(
      path.map(([p, r]) => [p.x, p.y, p.z, r]),
      sides,
      "bark",
      0.12,
      shaded(BARK, mix(0.85, 1.15)),
    );
  /** A whorl of large leaves about the tip, one card flat, one steep. */
  const whorl = (
    tip: THREE.Vector3,
    way: THREE.Vector3,
    size: number,
    k: number,
  ) => {
    const a = random() * TURN;
    const side = point(Math.cos(a), 0, Math.sin(a));
    side.addScaledVector(way, -side.dot(way)).normalize();
    const over = way.clone().cross(side);
    const tone = shaded(blend(OLD, YOUNG, random()), k * mix(0.8, 1.15));
    const light = way
      .clone()
      .setY(way.y + 0.6)
      .normalize();
    for (const [up, across, l] of [
      [over, side, size],
      [way, over, size * 0.86],
    ] as const)
      s.card(
        tip.clone().addScaledVector(up, -l / 2),
        up,
        across,
        l / 2,
        l,
        "whorl",
        tone,
        light,
        0.35,
        0.95,
      );
  };
  const rosette = (tip: THREE.Vector3, way: THREE.Vector3) => {
    const size = mix(0.115, 0.15);
    whorl(tip, way, size, 1);
    if (random() > 0.55) return;
    const top = tip.clone().addScaledVector(way, 0.022);
    for (let k = 0; k < 4; k++) {
      const a = random() * TURN;
      const side = point(Math.cos(a), 0.1, Math.sin(a)).normalize();
      const up = way.clone().addScaledVector(side, 0.7).normalize();
      s.card(
        top.clone().addScaledVector(side, 0.006),
        up,
        side.clone().cross(up).normalize(),
        0.025,
        0.048,
        "round",
        shaded(WHITE, mix(0.85, 1.05)),
        point(0, 1, 0),
        0.3,
        0.95,
      );
    }
  };
  const stems = 4;
  for (let i = 0; i < stems; i++) {
    const a = (i / stems) * TURN + random() * 0.7;
    const lean = i ? mix(0.1, 0.17) : 0.03;
    const root = point(Math.cos(a) * 0.022, -0.02, Math.sin(a) * 0.022);
    const fork = point(Math.cos(a) * lean, mix(0.25, 0.34), Math.sin(a) * lean);
    const knee = root.clone().lerp(fork, 0.5);
    knee.x += (random() - 0.5) * 0.03;
    knee.z += (random() - 0.5) * 0.03;
    limb(
      [
        [root, 0.021],
        [knee, 0.016],
        [fork, 0.0135],
      ],
      7,
    );
    const boughs = i ? 4 : 5;
    for (let k = 0; k < boughs; k++) {
      const b = (i ? a : 0) + ((k + 0.5) / boughs - 0.5) * (i ? 2.7 : TURN);
      const far = i ? mix(0.19, 0.3) : mix(0.08, 0.14);
      const at = point(
        Math.cos(b) * far + fork.x * 0.35,
        mix(0.45, 0.6),
        Math.sin(b) * far + fork.z * 0.35,
      );
      const half = fork.clone().lerp(at, 0.55);
      half.y -= 0.015;
      limb(
        [
          [fork, 0.0125],
          [half, 0.0105],
          [at, 0.0092],
        ],
        5,
      );
      const twigs = 6 + Math.round(random());
      for (let j = 0; j < twigs; j++) {
        const c = b + ((j + 0.5) / twigs - 0.5) * 3.6 + (random() - 0.5) * 0.6;
        // Tips lie on a broad dome, some a little inside it.
        const r = Math.min(
          Math.max(Math.hypot(at.x, at.z) + mix(-0.12, 0.24), 0.03),
          0.485,
        );
        const dome = 0.46 + 0.5 * Math.sqrt(Math.max(1 - (r / 0.5) ** 2, 0));
        const tip = point(
          Math.cos(c) * r,
          Math.max(dome * mix(0.8, 1), at.y + 0.02),
          Math.sin(c) * r,
        );
        limb(
          [
            [at, 0.0085],
            [tip, 0.0062],
          ],
          3,
        );
        const way = tip.clone().sub(at).normalize();
        way.y = Math.max(way.y, 0.2) + 0.35;
        rosette(tip, way.normalize());
      }
    }
  }
  // Leaves in the shade of the others close the crown from below.
  for (let i = 0; i < 70; i++) {
    const a = i * 2.4;
    const r = 0.4 * Math.sqrt((i + 0.5) / 70);
    const y = 0.5 + 0.3 * Math.sqrt(1 - (r / 0.5) ** 2) * mix(0.75, 1);
    const at = point(Math.cos(a) * r, y, Math.sin(a) * r);
    whorl(at, anyWay(random, 0.5, 1.4), mix(0.13, 0.17), 0.5);
  }
  return s.shape();
}

/** Trees at their places, `[x, z, height, width]`, seen from the middle `at`. */
export function plumerias(
  m: Model,
  list: readonly (readonly number[])[],
  at: Point,
) {
  const kinds: Copy[][] = [[], [], []];
  list.forEach(([x, z, high, wide], i) => {
    const y = terraceAt(x, z) ?? groundAt(x, z);
    const copy: Copy = {
      at: [x - at[0], y, z - at[1]],
      turn: i * 2.1,
      size: wide * 0.98,
      tall: high / wide,
      hue: [1, 1, 1],
    };
    kinds[i % 3].push(copy);
    // Two spots at its foot light the crown from below.
    ground(m, [x, y, z], wide * 0.45, "#ffe29a");
    pool(m, [x, y, z], 5.4, "#ffe29a", 1.7);
    // What stands there for the view from afar.
    m.sheet(
      10,
      6,
      (u, v) => {
        const [a, b] = [-u * TURN, (v - 0.5) * Math.PI];
        const uneven = 1 + 0.1 * Math.sin(a * 3 + i) * Math.cos(b * 4);
        const r = Math.cos(b) * wide * 0.46 * uneven;
        const up = 0.55 + (b > 0 ? 0.38 : 0.1) * Math.sin(b) * uneven;
        return [x + Math.cos(a) * r, y + high * up, z + Math.sin(a) * r];
      },
      FAR,
    );
    m.bar(
      [
        [x, y - 0.05, z],
        [x, y + high * 0.5, z],
      ],
      0.05,
      leaf("#5d574c"),
      5,
    );
  });
  return kinds.map((some, i) =>
    planted(
      () => once(`plumeria ${i}`, () => plumeria(i + 1)),
      some,
      240,
      "leaves",
    ),
  );
}

/** Strip of violet Mexican petunias along the northern rim of the second pool. */
export function petunias(m: Model, at: Point) {
  const line = new Guide(rim("pool W3", [65.4, 61.9], [19.1, 96]));
  // The way round the pool has the strip on its right.
  const [near, wide, high] = [0.5, 1.02, 0.36];
  const parts: THREE.Object3D[] = [];
  const count = Math.max(Math.round(line.l / 12), 1);
  const dark = leaf("#2a3320");
  const foot = (x: number, z: number) => (terraceAt(x, z) ?? 4.2) - 0.03;
  for (let k = 0; k < count; k++) {
    const [u0, u1] = [k, k + 1].map((q) => (q / count) * line.l);
    const random = seeded(k * 53 + 11);
    m.sheet(
      8,
      4,
      (u, v): Vec => {
        const [x, z] = line.at(
          u0 + (u1 - u0) * u,
          near + 0.06 + (wide - 0.12) * v,
        );
        const y = foot(x, z);
        return [x, y + high * 0.72 * Math.sin(Math.PI * v) ** 0.6, z];
      },
      dark,
    );
    const s = new Sprays();
    const n = Math.round((u1 - u0) * wide * 120);
    for (let i = 0; i < n; i++) {
      const [u, v] = [u0 + (u1 - u0) * random(), random()];
      const [x, z] = line.at(u, near + wide * v);
      const h = high * (0.45 + 0.6 * Math.sin(Math.PI * v) ** 0.5 * random());
      const lean = new THREE.Vector3(random() - 0.5, 1.2, random() - 0.5);
      const spot: Vec = [x - at[0], foot(x, z) + h, z - at[1]];
      const bloom = random() < 0.07;
      s.shingle(
        bloom ? [spot[0], spot[1] + 0.06, spot[2]] : spot,
        lean.normalize(),
        bloom ? 0.1 : 0.2,
        bloom ? "round" : "lance",
        bloom
          ? [0.27, 0.17, 0.62]
          : shaded(
              blend([0.045, 0.075, 0.035], [0.1, 0.16, 0.06], random()),
              0.6 + 0.6 * (h / high),
            ),
        random,
        0.5,
      );
    }
    parts.push(s.build(48));
  }
  return parts;
}
