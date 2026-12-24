// Fountain grass at the corner of Cluster M. The tufts next to the paving stand
// one by one where the photographs show them, the rest fills its beds.
import type * as THREE from "three";
import { seeded } from "../leaf-atlas";
import { type Copy, planted, type Terrain } from "./garden-sprays";
import { grassCards, grassTuft } from "./garden-trees";
import { laneSide, outside, type Spot, xz } from "./jlt-plaza-plan";

/** b, a, size, and how much of the tuft has gone to straw. */
type Tuft = [b: number, a: number, size: number, straw: number];

/** Between the low hedge and the paving. */
const EDGE: Tuft[] = [
  [-6.86, -7.52, 0.98, 0.35],
  [-6.78, -7.02, 1.1, 0.1],
  [-6.76, -6.55, 1.12, 0.3],
  [-6.83, -6.05, 0.52, 1],
  [-6.8, -5.54, 0.78, 0.25],
  [-6.8, -5.1, 0.95, 0.55],
  [-6.9, -4.77, 0.72, 0.8],
  [-6.8, -4.42, 1.02, 0.4],
  [-6.8, -3.97, 1.06, 0.7],
  [-6.92, -3.48, 0.95, 0.85],
  [-6.72, -3.13, 1.12, 0.35],
  [-6.72, -2.68, 0.98, 0.45],
  [-7.34, -6.11, 0.7, 0.9],
  [-7.47, -5.65, 0.86, 0.5],
  [-7.37, -6.98, 0.84, 0.3],
  [-7.14, -6.43, 0.84, 0.6],
  [-7.66, -8.32, 0.9, 0.2],
  [-7.42, -7.82, 0.86, 0.15],
  [-7.4, -5.23, 0.74, 0.7],
  [-7.42, -4.9, 0.7, 0.75],
  [-7.6, -4.4, 0.72, 0.1],
  [-7.46, -4.02, 0.72, 0.6],
  [-7.36, -3.68, 0.9, 0.3],
  [-7.02, -2.68, 0.95, 0.15],
  [-7.1, -7.32, 0.74, 0.5],
  [-6.94, -8.16, 0.98, 0.2],
  [-6.78, -8.55, 1, 0.25],
  [-6.76, -9.05, 1.02, 0.2],
  [-6.95, -9.88, 1.1, 0.15],
  [-6.8, -10.42, 0.94, 0.3],
  [-6.82, -10.78, 0.58, 1],
  [-6.84, -11.4, 0.86, 0.3],
  [-6.78, -11.78, 0.92, 0.25],
  [-7.5, -10.24, 0.8, 0.4],
  [-7.76, -10.13, 0.66, 0.2],
  [-7.6, -9.62, 0.6, 0.7],
  [-7.4, -11, 0.72, 0.8],
  [-8.2, -11.4, 0.8, 0.65],
  [-8.35, -9.95, 0.78, 0.2],
];
/** Behind the dark ground cover, in the shade of the bleached hedge. */
const BEHIND: Tuft[] = [
  [-6.72, -2.24, 0.98, 0.6],
  [-6.36, -1.92, 0.86, 0.5],
  [-6.02, -1.44, 0.88, 0.35],
  [-5.68, -1.02, 0.68, 0.75],
  [-5.28, -0.55, 0.62, 0.3],
  [-4.98, -0.3, 0.84, 0.85],
  [-4.96, 0.2, 0.74, 0.3],
  [-4.62, -0.12, 0.88, 0.3],
  [-4.62, 0.42, 0.86, 0.65],
  [-4.28, 0.1, 0.98, 0.25],
  [-4.26, 0.62, 0.84, 0.85],
  [-3.94, 0.28, 0.98, 0.5],
  [-3.9, 0.78, 0.96, 0.8],
  [-3.6, 0.02, 1.14, 0.1],
  [-3.58, 0.48, 1.12, 0.15],
  [-3.6, 0.98, 1, 0.3],
  [-4.02, 1.18, 0.8, 0.2],
  [-3.58, 1.42, 0.88, 0.4],
];

/** Beds of grass: outline, metres apart, share gone to straw, size. */
type Bed = [
  ring: Spot[],
  apart: number,
  dry: number,
  size: number,
  /** Metres above the ground, on islands. */
  up?: number,
  /** How light its green is. */
  light?: number,
];
const BEDS: Bed[][] = [
  [
    [
      [
        [-6.86, -12.15],
        [-8, -12.3],
        [-8.3, -10.7],
        [-8.5, -9.6],
        [-9, -10.7],
        [-10.4, -11.3],
        [-10.3, -13.3],
        [-6.86, -13.3],
      ],
      0.37,
      0.2,
      0.92,
      0,
      0.22,
    ],
  ],
  // Fresh green between the mounds and the dark strip.
  [
    [
      [
        [-10.5, -11.7],
        [-10.3, -14.6],
        [-13.4, -17.2],
        [-14.8, -16.6],
        [-16, -13.7],
        [-15.2, -12],
        [-13.4, -10.9],
        [-12.9, -12.4],
        [-12.2, -13],
        [-11.2, -12.2],
      ],
      0.41,
      0.05,
      1.02,
      0,
      0.29,
    ],
  ],
  // Along the service lane.
  [
    [
      [
        [3.7, 3.4],
        [laneSide(3.4) - 0.9, 3.4],
        [laneSide(-13.4) - 1.6, -13.2],
        [4.7, -15],
        [3.7, -13.9],
      ],
      0.46,
      0.22,
      1.2,
      0,
      0.25,
    ],
  ],
  // Beside the gravel path, and on the far side of the way in.
  [
    [
      [
        [-7.7, 10],
        [-7.85, 13],
        [-8.35, 16.6],
        [-8.35, 19.1],
        [-10.4, 19.1],
        [-10.1, 14.4],
        [-9.6, 10.4],
      ],
      0.42,
      0.08,
      1.02,
      0,
      0.36,
    ],
    [
      [
        [-3.6, 19.05],
        [-6.75, 18.9],
        [-6.85, 20.2],
        [-3.6, 20.2],
      ],
      0.42,
      0.06,
      0.86,
      0,
      0.35,
    ],
  ],
  [
    [
      [
        [-7.4, 43.6],
        [-6.75, 44.2],
        [-6.9, 55.8],
        [-10, 55.8],
        [-9.7, 45.6],
      ],
      0.52,
      0.2,
      1.08,
      0,
      0.42,
    ],
  ],
  // On the island before the garage, round its palms.
  [
    [
      [
        [-25.9, 27.3],
        [-25.2, 29.8],
        [-27.6, 30.6],
        [-29.2, 28.4],
        [-28, 26.7],
      ],
      0.75,
      0.2,
      0.85,
      0.13,
    ],
  ],
];

/**
 * Blades of a tuft in each group of beds, fewer where nobody stands close, and
 * how much of them is old. Where one stands beside them, most tufts are green
 * and every third or fourth has gone to straw, see `OLD`.
 */
const OLD: [number, number] = [220, 0.86];
const BLADES: [number, number][] = [
  [220, 0.26],
  [100, 0.12],
  [54, 0.4],
  [48, 0.12],
  [48, 0.12],
  [48, 0.5],
];

export function plazaGrass(soil: Terrain): THREE.Object3D[] {
  const random = seeded(4021);
  const old = new Set<Copy>();
  const tuft = ([b, a, size, straw]: Tuft, up = 0, light = 1): Copy => {
    const [x, z] = xz([b, a]);
    const tone = (1.04 + random() * 0.36) * light;
    const copy: Copy = {
      at: [x, soil(x, z) + up, z],
      turn: random() * 6.283,
      size: size * (0.86 + random() * 0.08),
      tall: 0.92 + random() * 0.18,
      hue: [
        tone * (0.92 + straw * 0.22),
        tone * (1 + straw * 0.02),
        tone * (0.9 + straw * 0.12),
      ],
    };
    if (straw >= 0.6) old.add(copy);
    return copy;
  };
  const fill = ([ring, apart, dry, size, up, light]: Bed) => {
    const list: Copy[] = [];
    const [bs, as] = [ring.map(([b]) => b), ring.map(([, a]) => a)];
    let row = 0;
    for (
      let a = Math.min(...as) + apart * 0.3;
      a < Math.max(...as);
      a += apart * 0.88, row++
    )
      for (
        let b = Math.min(...bs) + (row % 2 ? apart / 2 : 0);
        b < Math.max(...bs);
        b += apart
      ) {
        const [p, q] = [
          b + (random() - 0.5) * apart * 0.6,
          a + (random() - 0.5) * apart * 0.6,
        ];
        if (outside(ring, p, q) > 0 || random() < 0.08) continue;
        // The dry ones are smaller.
        const straw =
          random() < dry ? 0.5 + random() * 0.5 : random() * random() * 0.6;
        const grown = 0.76 + random() * 0.4;
        list.push(
          tuft([p, q, size * grown * (1 - straw * 0.2), straw], up, light),
        );
      }
    return list;
  };
  const beds = BEDS.map((group) => group.flatMap(fill));
  beds[0].push(
    ...EDGE.map((t) => tuft(t, 0, t[1] < -8 ? 0.55 : 1)),
    ...BEHIND.map((t) => tuft(t)),
  );
  const [close, ...rest] = beds;
  return [
    planted(
      grassTuft(...BLADES[0]),
      close.filter((c) => !old.has(c)),
      26,
      null,
    ),
    planted(
      grassTuft(...OLD),
      close.filter((c) => old.has(c)),
      26,
      null,
    ),
    ...rest.map((list, nth) =>
      planted(grassTuft(...BLADES[nth + 1]), list, 24, null),
    ),
    planted(grassCards, beds.flat(), 130),
  ];
}
