// What grows at the metro station DMCC: the frangipani and the yellow-green shrubs
// in the white bowls, each one shape that is instanced, and the looks that beds and
// hedges share. The broad flat trees are in umbrella-trees.ts.
import * as THREE from "three";
import { seeded } from "../leaf-atlas";
import type { Vec } from "./coat";
import type { BedLook } from "./garden-hedges";
import {
  blend,
  once,
  Sprays,
  shaded,
  type Tint,
  upperSide,
} from "./garden-sprays";
import { reach } from "./garden-trees";

/**
 * Evergreen frangipani for the bowls: grey stems that fan out from one foot, and
 * at each end a tuft of long leaves, 1.9 m high and 2.2 m wide.
 */
export const bowlTree = () =>
  once("bowl tree", () => {
    const sprays = new Sprays();
    const random = seeded(419);
    const bark: Tint = [0.3, 0.27, 0.235];
    const greens: [Tint, Tint] = [
      [0.075, 0.13, 0.036],
      [0.19, 0.27, 0.075],
    ];
    for (let k = 0; k < 5; k++) {
      const a = k * 1.2566 + 0.4;
      const knee: Vec = [Math.cos(a) * 0.34, 0.72, Math.sin(a) * 0.34];
      reach(sprays, [0, -0.05, 0], knee, [0.042, 0.03], random, bark, 4);
      for (let i = 0; i < 4; i++) {
        const b = a + (i - 1.5) * 0.5;
        const r = i % 2 ? 0.86 : 0.5;
        const end = new THREE.Vector3(
          Math.cos(b) * r,
          1.2 + ((k * 0.37 + i * 0.41) % 1) * 0.62,
          Math.sin(b) * r,
        );
        reach(sprays, knee, end.toArray(), [0.026, 0.017], random, bark, 3);
        const way = new THREE.Vector3(Math.cos(b) * 0.5, 1, Math.sin(b) * 0.5);
        way.normalize();
        const side = new THREE.Vector3(way.z, 0, -way.x).normalize();
        const other = side.clone().cross(way);
        for (let q = 0; q < 12; q++) {
          const t = q * 2.39996;
          const out = way
            .clone()
            .multiplyScalar(0.95 - q * 0.125)
            .addScaledVector(side, Math.cos(t))
            .addScaledVector(other, Math.sin(t))
            .normalize();
          const tone = (1.12 - q * 0.04) * (0.8 + 0.4 * random());
          sprays.leaf(
            end,
            out,
            upperSide(out),
            0.2 + 0.011 * q,
            0.088,
            shaded(blend(greens[0], greens[1], random()), tone),
            0.6,
          );
        }
      }
    }
    return sprays.shape();
  });

/** Low yellow-green shrubs that fill a bowl one metre long and two thirds wide. */
export const bowlGreen = () =>
  once("bowl green", () => {
    const sprays = new Sprays();
    const random = seeded(877);
    for (let i = 0; i < 74; i++) {
      const t = (i + 0.5) / 74;
      const a = i * 2.39996;
      const r = Math.sqrt(t) * 0.5;
      const lift = 0.2 * (1 - 1.6 * r * r) + 0.03 * Math.sin(a * 3);
      const out = new THREE.Vector3(
        Math.cos(a) * r * 1.5,
        0.75,
        Math.sin(a) * r * 1.5,
      ).normalize();
      sprays.shingle(
        [Math.cos(a) * r, lift * (t > 0.8 ? 0.55 : 1), Math.sin(a) * r * 0.64],
        out,
        0.17,
        "dense",
        shaded(
          blend([0.2, 0.25, 0.045], [0.46, 0.46, 0.075], random()),
          0.7 + 0.45 * random(),
        ),
        random,
        0.5,
      );
    }
    return sprays.shape();
  });

/** How the beds look: few large sprigs over a body that is leafy itself. */
export const BEDS = {
  /** Bougainvillea kept as a loose block. */
  box: {
    high: 0.92,
    sprig: "heart",
    size: 0.4,
    tints: [
      [0.13, 0.2, 0.04],
      [0.32, 0.37, 0.07],
    ],
    dense: 20,
    body: "#4d5c2a",
    ragged: 0.14,
    skirt: [0.2, 0.15, 0.1],
  },
  /** The same in yellow-green. */
  lime: {
    high: 0.8,
    sprig: "heart",
    size: 0.3,
    tints: [
      [0.22, 0.27, 0.045],
      [0.45, 0.46, 0.075],
    ],
    dense: 34,
    body: "#6f7a2c",
    ragged: 0.1,
    skirt: [0.2, 0.15, 0.1],
  },
  /** Low shrubs with small olive leaves. */
  olive: {
    high: 0.56,
    sprig: "dense",
    size: 0.44,
    tints: [
      [0.085, 0.105, 0.036],
      [0.27, 0.275, 0.1],
    ],
    dense: 17,
    body: "#3f3f22",
    ragged: 0.12,
    skirt: [0.2, 0.15, 0.1],
  },
  /** Clipped hedge in the middle of the street. */
  middle: {
    high: 0.86,
    sprig: "dense",
    size: 0.36,
    tints: [
      [0.11, 0.135, 0.05],
      [0.27, 0.27, 0.1],
    ],
    dense: 14,
    body: "#565a30",
    ragged: 0.06,
    skirt: [0.2, 0.15, 0.1],
  },
  /** Tall narrow leaves, bright green. */
  narrow: {
    high: 1.85,
    sprig: "lance",
    size: 0.52,
    tints: [
      [0.07, 0.13, 0.03],
      [0.19, 0.27, 0.06],
    ],
    dense: 14,
    body: "#45581f",
    ragged: 0.2,
    skirt: [0.2, 0.15, 0.1],
  },
  /** Dark low hedge before the wall of the deck. */
  dark: {
    high: 0.55,
    sprig: "lance",
    size: 0.34,
    tints: [
      [0.035, 0.055, 0.024],
      [0.085, 0.115, 0.045],
    ],
    dense: 16,
    body: "#29351d",
    ragged: 0.07,
    skirt: [0.14, 0.11, 0.08],
  },
  /** Long grass. */
  fresh: {
    high: 0.17,
    sprig: "blades",
    size: 0.32,
    tints: [
      [0.1, 0.17, 0.045],
      [0.2, 0.27, 0.07],
    ],
    dense: 20,
    body: "#4d5a2c",
    ragged: 0.05,
  },
} satisfies Record<string, BedLook>;
