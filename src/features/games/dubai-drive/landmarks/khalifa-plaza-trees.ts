// Flame trees in the planters before the Burj Khalifa: a pale trunk that forks
// low, boughs that spread almost level, and a flat umbrella of feathered leaves.
// Three stand in the western planter, three north of the round opening.
import * as THREE from "three";
import { seeded } from "../leaf-atlas";
import { leaf, type Model } from "./coat";
import {
  blend,
  type Copy,
  once,
  planted,
  Sprays,
  shaded,
  type Tint,
} from "./garden-sprays";
import { crown } from "./khalifa-garden-skin";
import type { Point } from "./kit";

const PLAZA = 4.87;
const TURN = Math.PI * 2;
const BARK: Tint = [0.3, 0.26, 0.21];
const DEEP: Tint = [0.055, 0.12, 0.025];
const FRESH: Tint = [0.15, 0.25, 0.05];

const [FULL, THIN] = [0.36, 0.47].map((gaps) =>
  crown("#5a7030", "#6f8a3a", gaps),
);

/** One tree of a metre in height and width. `full` is how leafy it is. */
function flame(seed: number, full: number) {
  const random = seeded(seed * 173 + 29);
  const s = new Sprays();
  const mix = (a: number, b: number) => a + (b - a) * random();
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const limb = (path: [THREE.Vector3, number][], sides: number) =>
    s.limb(
      path.map(([p, r]) => [p.x, p.y, p.z, r]),
      sides,
      "bark",
      0.16,
      shaded(BARK, mix(0.85, 1.1)),
    );
  const fork = v(mix(-0.015, 0.015), 0.3, mix(-0.015, 0.015));
  limb(
    [
      [v(0, -0.03, 0), 0.028],
      [v(0.008, 0.13, -0.006), 0.021],
      [fork, 0.019],
    ],
    8,
  );
  /** Height of the umbrella over a place in the plan. */
  const over = (x: number, z: number) =>
    0.66 + 0.3 * Math.sqrt(Math.max(1 - (Math.hypot(x, z) / 0.52) ** 2, 0));
  const leaves = (tip: THREE.Vector3, way: number) => {
    const n = Math.round(mix(7, 10) * full);
    for (let i = 0; i < n; i++) {
      const a = way + (random() - 0.5) * 4.6;
      const out = v(Math.cos(a), mix(-0.22, 0.24), Math.sin(a)).normalize();
      const side = v(-Math.sin(a), mix(-0.25, 0.25), Math.cos(a)).normalize();
      const l = mix(0.085, 0.125);
      const at = tip
        .clone()
        .add(v(mix(-0.025, 0.025), mix(-0.012, 0.02), mix(-0.025, 0.025)));
      s.card(
        at,
        out,
        side,
        l * 0.34,
        l,
        "feather",
        shaded(blend(DEEP, FRESH, random()), mix(0.75, 1.2)),
        v(out.x * 0.3, 1, out.z * 0.3).normalize(),
        0.6,
        0.85,
      );
    }
  };
  const boughs = 5;
  for (let i = 0; i < boughs; i++) {
    const a = ((i + mix(-0.2, 0.2)) / boughs) * TURN;
    const far = mix(0.15, 0.22);
    const knee = v(
      Math.cos(a) * far * 0.5,
      mix(0.42, 0.48),
      Math.sin(a) * far * 0.5,
    );
    const end = v(Math.cos(a) * far, mix(0.52, 0.62), Math.sin(a) * far);
    limb(
      [
        [fork, 0.0155],
        [knee, 0.0125],
        [end, 0.0105],
      ],
      6,
    );
    for (let k = 0; k < 3; k++) {
      const b = a + (k - 1) * mix(0.5, 0.8);
      const r = Math.min(far + mix(0.09, 0.17), 0.36);
      const next = v(Math.cos(b) * r, 0, Math.sin(b) * r);
      next.y = Math.max(over(next.x, next.z) - mix(0.1, 0.17), end.y + 0.02);
      limb(
        [
          [end, 0.0092],
          [
            end
              .clone()
              .lerp(next, 0.5)
              .add(v(0, 0.018, 0)),
            0.0078,
          ],
          [next, 0.0066],
        ],
        5,
      );
      for (let j = 0; j < 4; j++) {
        const c = b + (j - 1.5) * mix(0.32, 0.6);
        const q = Math.min(r + mix(-0.02, 0.17), 0.5);
        const tip = v(Math.cos(c) * q, 0, Math.sin(c) * q);
        tip.y = over(tip.x, tip.z) - mix(0, 0.05);
        limb(
          [
            [next, 0.0052],
            [tip, 0.0028],
          ],
          3,
        );
        leaves(tip, c);
        leaves(
          next
            .clone()
            .lerp(tip, 0.55)
            .add(v(0, 0.012, 0)),
          c,
        );
      }
    }
  }
  return s.shape();
}

/** x, z, height, width, and whether its crown is thin. */
// biome-ignore format: a list of places
const TREES: [number, number, number, number, boolean][] = [
  [5.3, 58.3, 6.2, 7.4, true], [10.5, 55.7, 5.9, 7, false], [15.5, 52.6, 6, 7.2, true],
  [41, 12.5, 6.2, 7.2, false], [30.5, 9.5, 6, 6.8, false], [39.8, -1, 6.1, 7, false],
];

export function flameTrees(m: Model, at: Point) {
  const kinds: Copy[][] = [[], []];
  TREES.forEach(([x, z, high, wide, thin], i) => {
    kinds[thin ? 0 : 1].push({
      at: [x - at[0], PLAZA, z - at[1]],
      turn: i * 1.7,
      size: wide,
      tall: high / wide,
      hue: [1, 1, 1],
    });
    // What stands there for the view from afar.
    m.sheet(
      12,
      5,
      (u, v) => {
        const [a, b] = [-u * TURN, (v - 0.5) * Math.PI];
        const r = Math.cos(b) * wide * (0.45 + 0.04 * Math.sin(a * 3 + i));
        const y = high * (0.76 + (b > 0 ? 0.18 : 0.06) * Math.sin(b));
        return [x + Math.cos(a) * r, PLAZA + y, z + Math.sin(a) * r];
      },
      thin ? THIN : FULL,
    );
    m.bar(
      [
        [x, PLAZA, z],
        [x, PLAZA + high * 0.78, z],
      ],
      0.07,
      leaf("#8a7d6b"),
      5,
    );
  });
  return kinds.map((some, i) =>
    planted(
      () => once(`flame ${i}`, () => flame(i + 3, i ? 1 : 0.6)),
      some,
      240,
      "leaves",
    ),
  );
}
