// What grows at the corner of Cluster M: hedges clipped flat, fountain grass,
// dark ruellia, thin shrubs before the car park, round trees and date palms.
// Places after the photographs, on the lattice of jlt-plaza-plan.ts.
import * as THREE from "three";
import { seeded } from "../leaf-atlas";
import { type Model, paint, type Vec } from "./coat";
import {
  bed,
  type HedgeLook,
  hedge,
  LOW_HEDGE,
  looseBed,
  TALL_HEDGE,
  thicket,
} from "./garden-hedges";
import {
  type Copy,
  planted,
  Sprays,
  type Tint,
  upperSide,
} from "./garden-sprays";
import {
  datePalm,
  featherTree,
  heartTree,
  spikes,
  stemTree,
} from "./garden-trees";
import { plazaGrass } from "./jlt-plaza-grass";
import { laneSide, level, outside, type Spot, xz } from "./jlt-plaza-plan";

const soil = (x: number, z: number) => level(x, -z) - 0.035;
const line = (points: Spot[]) => points.map(xz);

const RUELLIA: [Tint, Tint] = [
  [0.18, 0.205, 0.125],
  [0.315, 0.32, 0.2],
];
const COVER: [Tint, Tint] = [
  [0.1, 0.15, 0.048],
  [0.18, 0.235, 0.075],
];
const DARK: [Tint, Tint] = [
  [0.055, 0.085, 0.036],
  [0.11, 0.145, 0.058],
];
const THIN: [Tint, Tint] = [
  [0.12, 0.17, 0.05],
  [0.22, 0.25, 0.08],
];

const LIME: Tint = [0.27, 0.29, 0.085];
const STRAWY: Tint = [0.33, 0.275, 0.145];
/** The low hedge in the sun: bleached, brown at the sides, green in places. */
const BLEACHED: HedgeLook = {
  ...LOW_HEDGE,
  high: 0.52,
  slope: [1.2, 0.9],
  patches: [
    [0, 0.3, [0.17, 0.21, 0.07], 0],
    [0.3, 3.25, STRAWY, 0.45],
    [3.25, 4.6, LIME, 0],
    [4.6, 5.8, STRAWY, 0.3],
  ],
  twigs: [0.33, 0.235, 0.145],
  body: ["#4d4a2c", "#443425"],
};
/** Along the car park: grown out, half of it bare. */
const BROWN: HedgeLook = {
  ...LOW_HEDGE,
  high: 0.78,
  wide: 1.1,
  size: 0.24,
  dense: 74,
  tops: [
    [0.13, 0.15, 0.05],
    [0.23, 0.23, 0.085],
  ],
  sides: [
    [0.09, 0.095, 0.036],
    [0.15, 0.13, 0.06],
  ],
  bare: 0.62,
  over: 0.03,
  body: ["#434626", "#30281e"],
};
const YOUNG: HedgeLook = {
  ...TALL_HEDGE,
  high: 0.72,
  tops: [
    [0.2, 0.26, 0.075],
    [0.34, 0.38, 0.12],
  ],
  sides: [
    [0.12, 0.165, 0.05],
    [0.21, 0.25, 0.085],
  ],
  body: ["#4a5828", "#273317"],
};

const set = (
  list: [
    b: number,
    a: number,
    size?: number,
    turn?: number,
    up?: number,
    tall?: number,
  ][],
): Copy[] =>
  list.map(([b, a, size = 1, turn = b * 3.7 + a, up = 0.02, tall = 1], i) => {
    const [x, z] = xz([b, a]);
    return { at: [x, soil(x, z) + up, z], size, tall, turn: turn + i };
  });

/** Outline of the ruellia; it hangs over the edge of the paving a little. */
const DARK_BED: Spot[] = [
  [-6.36, -2.8],
  [-6.33, -2.62],
  [-6.06, -2.3],
  [-5.5, -1.76],
  [-4.82, -1.1],
  [-4.32, -0.72],
  [-3.9, -0.52],
  [-3.68, -0.62],
  [-3.63, -1.1],
  [-3.62, -2.82],
  [-3.72, -2.94],
  [-6.2, -2.92],
];
const VIOLET: Tint = [0.24, 0.1, 0.78];

/** Two late flowers, blades of wild reed and dry straws among the ruellia. */
function strays(s: Sprays) {
  const random = seeded(881);
  for (const [b, a, up] of [
    [-3.62, -1.41, 0.43],
    [-4.48, -2.98, 0.42],
  ]) {
    const [x, z] = xz([b, a]);
    const middle = new THREE.Vector3(x, soil(x, z) + up, z);
    for (let k = 0; k < 5; k++) {
      const t = k * 1.2566;
      const way = new THREE.Vector3(Math.cos(t), 0.55, Math.sin(t)).normalize();
      s.leaf(middle, way, upperSide(way), 0.026, 0.024, VIOLET, 0.5);
    }
  }
  // Mown straw lies between the leaves and the paving.
  for (let i = 0; i < 64; i++) {
    const t = random();
    const [b, a] =
      i % 5 < 2
        ? [-3.53 - random() * 0.12, -3 + t * 3.6]
        : i % 5 < 4
          ? [-6.5 + t * 2.9, -3.02 - random() * 0.12]
          : [-7.1 - random() * 0.5, -10 + t * 7.4];
    const [x, z] = xz([b, a]);
    const turn = random() * 6.283;
    s.card(
      new THREE.Vector3(x, soil(x, z) + 0.018 + random() * 0.012, z),
      new THREE.Vector3(Math.cos(turn), 0.03, Math.sin(turn)).normalize(),
      new THREE.Vector3(-Math.sin(turn), 0, Math.cos(turn)),
      0.13,
      0.26,
      "straw",
      random() < 0.6 ? [0.36, 0.265, 0.155] : [0.24, 0.165, 0.095],
      new THREE.Vector3(0, 1, 0),
      0,
      1,
    );
  }
  for (let i = 0; i < 26; i++) {
    const [b, a] = [-6 + random() * 2.5, -2.9 + random() * 2.2];
    if (outside(DARK_BED, b, a) > 0) continue;
    const [x, z] = xz([b, a]);
    const y = soil(x, z) + 0.2;
    const [t, long] = [random() * 6.283, 0.16 + random() * 0.26];
    const reed = i % 3 === 0;
    const lean = reed ? 0.3 : 0.75;
    s.blade(
      [x, y, z],
      [
        x + Math.cos(t) * long * lean,
        y + 0.12 + long * (reed ? 1 : 0.5),
        z + Math.sin(t) * long * lean,
      ],
      0.03,
      reed ? 0.013 : 0.0055,
      reed ? [0.09, 0.14, 0.05] : [0.3, 0.24, 0.14],
      reed ? [0.17, 0.25, 0.08] : [0.42, 0.35, 0.22],
    );
  }
}

/** Dry leaves of the round trees on the low green beside the path. */
function litter(s: Sprays) {
  const random = seeded(557);
  for (let i = 0; i < 90; i++) {
    const right = i % 3 !== 0;
    const [b, a] = right
      ? [-6.6 + random() * 2.8, 20.6 + random() * 4]
      : [-10.2 + random() * 1.7, 19.6 + random() * 4.2];
    const [x, z] = xz([b, a]);
    const t = random() * 6.283;
    const way = new THREE.Vector3(Math.cos(t), random() * 0.5, Math.sin(t));
    const up = new THREE.Vector3(random() - 0.5, 1.4, random() - 0.5);
    const size = 0.07 + random() * 0.05;
    s.leaf(
      new THREE.Vector3(x, soil(x, z) + 0.17 + random() * 0.05, z),
      way.normalize(),
      up.normalize(),
      size,
      size * 0.8,
      random() < 0.7 ? [0.23, 0.135, 0.075] : [0.3, 0.22, 0.13],
      0.1,
    );
  }
}

export function plazaGarden(m: Model): THREE.Object3D[] {
  const parts: THREE.Object3D[] = [];
  // Hedges cast the shadow of their plain bodies; thin shrubs need their own.
  const garden = (reach: number, plant: (s: Sprays, thin: Sprays) => void) => {
    const [sprays, thin] = [new Sprays(), new Sprays()];
    plant(sprays, thin);
    parts.push(sprays.build(reach), thin.build(reach, true));
  };
  let seed = 1;
  const row = (s: Sprays, points: Spot[], look: HedgeLook) =>
    hedge(m, s, line(points), look, soil, seed++);
  const cover = (s: Sprays, ring: Spot[], how: Parameters<typeof bed>[3]) =>
    bed(m, s, line(ring), how, soil, seed++);

  // The bed in front of the plaza's inner corner.
  garden(60, (s, thin) => {
    row(
      s,
      [
        [-3.55, 2.72],
        [-4.55, 1.45],
        [-5.55, 0.05],
        [-6.38, -1.12],
        [-7.2, -2.4],
        [-7.75, -3.5],
        [-8.02, -4.5],
        [-8.02, -5.35],
      ],
      BLEACHED,
    );
    // Mounds that step back from the paving, one behind the other.
    const mound = { ...LOW_HEDGE, wide: 0.74, high: 0.55, rough: 0.055 };
    row(
      s,
      [
        [-7.95, -7.12],
        [-8.02, -6.15],
      ],
      mound,
    );
    row(
      s,
      [
        [-8.12, -8.4],
        [-7.64, -7.1],
      ],
      mound,
    );
    row(
      s,
      [
        [-8.72, -9.4],
        [-8.45, -8.05],
      ],
      { ...mound, wide: 0.9 },
    );
    row(
      s,
      [
        [-9.1, -10.05],
        [-10.6, -10.42],
      ],
      { ...mound, wide: 1.1 },
    );
    row(
      s,
      [
        [-11.15, -11.05],
        [-12.25, -12.25],
      ],
      { ...mound, wide: 1.2, high: 0.6, patches: [[0, 9, STRAWY, 0.25]] },
    );
    // Box hedges as high as a person's chest, cut square.
    row(
      s,
      [
        [-10.3, -8.25],
        [-11.85, -10],
      ],
      { ...TALL_HEDGE, wide: 1.35 },
    );
    row(
      s,
      [
        [-10.95, -7.3],
        [-12.95, -9.55],
      ],
      { ...TALL_HEDGE, wide: 0.62, high: 0.99 },
    );
    row(
      s,
      [
        [-9.28, -6.42],
        [-9.68, -4.95],
      ],
      { ...TALL_HEDGE, wide: 0.86 },
    );
    row(
      s,
      [
        [-9.95, -5.15],
        [-11.05, -5.6],
      ],
      { ...TALL_HEDGE, wide: 0.7, high: 0.98 },
    );
    const close = new Sprays();
    looseBed(
      m,
      s,
      close,
      line(DARK_BED),
      {
        high: 0.41,
        tints: RUELLIA,
        stems: [0.17, 0.115, 0.075],
        apart: 0.128,
        length: 0.064,
        body: "#3b4431",
      },
      soil,
      seed++,
    );
    strays(close);
    parts.push(close.build(26));
    thicket(
      thin,
      line([
        [-10.72, -4.95],
        [-10.72, 1],
      ]),
      0.92,
      THIN,
      soil,
      seed++,
      [0.31, 74],
    );
  });

  // Along the service lane: a clipped box beside the totem, low cover, grass.
  garden(60, (s) => {
    const outer = (a: number) => laneSide(a) - 0.52;
    cover(
      s,
      [
        [3.5, 16.6],
        [outer(17.2), 17.2],
        [outer(22.4), 22.4],
        [3.5, 22.4],
      ],
      {
        high: 0.56,
        sprig: "lance",
        size: 0.17,
        tints: [
          [0.045, 0.065, 0.026],
          [0.09, 0.11, 0.042],
        ],
        dense: 230,
        body: "#2b3520",
        skirt: [0.19, 0.15, 0.1],
      },
    );
    cover(
      s,
      [
        [3.5, 3.6],
        [outer(3.6), 3.6],
        [outer(16.9), 16.9],
        [3.5, 16.3],
      ],
      {
        high: 0.34,
        sprig: "oval",
        size: 0.17,
        tints: COVER,
        dense: 105,
        body: "#3a4d26",
        skirt: [0.19, 0.15, 0.095],
      },
    );
  });

  // Both sides of the gravel path up to the way in.
  garden(60, (s) => {
    cover(
      s,
      [
        [-3.62, 9.35],
        [-4.62, 10.5],
        [-5.42, 12.1],
        [-6.1, 14.6],
        [-6.65, 17],
        [-6.95, 18.7],
        [-3.62, 18.9],
      ],
      {
        high: 0.48,
        sprig: "dense",
        size: 0.18,
        tints: [
          [0.095, 0.1, 0.04],
          [0.19, 0.165, 0.075],
        ],
        dense: 130,
        body: "#3f3f28",
        skirt: [0.3, 0.215, 0.135],
      },
    );
    cover(
      s,
      [
        [-3.5, 24.2],
        [-5.85, 24.3],
        [-5.95, 25.75],
        [-3.5, 25.95],
      ],
      {
        high: 0.74,
        sprig: "oval",
        size: 0.2,
        tints: [
          [0.12, 0.145, 0.048],
          [0.225, 0.235, 0.085],
        ],
        dense: 120,
        body: "#454a28",
      },
    );
    // Dark cover at the foot of the hedge towards the car park.
    cover(
      s,
      [
        [-10.1, 2.75],
        [-8.98, 4.5],
        [-8.32, 6.9],
        [-7.72, 9.4],
        [-9.1, 9.6],
        [-9.35, 6.8],
        [-9.8, 4.9],
      ],
      {
        high: 0.3,
        sprig: "lance",
        size: 0.18,
        tints: DARK,
        dense: 130,
        body: "#28301f",
      },
    );
    row(
      s,
      [
        [-12.7, 1.95],
        [-11.3, 3.05],
        [-10.4, 4.7],
        [-10, 6.9],
        [-10.4, 9.8],
        [-10.9, 14.4],
        [-11.2, 18.6],
        [-11.2, 20.9],
      ],
      { ...BROWN, high: 0.84 },
    );
    // Its end bends to the path and is green and leafy, with light below.
    row(
      s,
      [
        [-11.2, 20.8],
        [-11, 22.9],
        [-10.35, 24.4],
        [-9.35, 25.2],
      ],
      {
        ...TALL_HEDGE,
        high: 0.86,
        wide: 0.85,
        bare: 0.5,
        dense: 130,
        rough: 0.06,
        tops: [
          [0.075, 0.115, 0.035],
          [0.14, 0.185, 0.055],
        ],
      },
    );
    // Coarse grass kept low on both sides of the end of the path.
    for (const ring of [
      [
        [-8.2, 19.2],
        [-8.3, 23.3],
        [-8.72, 25.1],
        [-9.3, 24.75],
        [-10.2, 23.7],
        [-10.65, 21],
        [-10.65, 19.2],
      ],
      [
        [-3.62, 20.3],
        [-6.82, 20.3],
        [-7, 23],
        [-7.02, 25.1],
        [-6.1, 25.1],
        [-6.05, 24.2],
        [-3.62, 24.05],
      ],
    ] as Spot[][])
      cover(s, ring, {
        high: 0.17,
        sprig: "blades",
        size: 0.24,
        tints: [
          [0.13, 0.18, 0.05],
          [0.24, 0.28, 0.09],
        ],
        dense: 135,
        body: "#4a5428",
        ragged: 0.03,
      });
    row(
      s,
      [
        [-13.6, 5.4],
        [-13.6, 17.9],
      ],
      { ...BROWN, high: 0.7, wide: 0.8 },
    );
    // A mound of fine leaves round the tall palm.
    cover(
      s,
      [
        [-19.2, 26.9],
        [-19, 25],
        [-18.4, 20.6],
        [-14.8, 19.9],
        [-12.4, 21.6],
        [-12.5, 24.6],
        [-13.35, 26],
        [-13.65, 27.5],
        [-14.9, 28.45],
        [-17.9, 28],
      ],
      {
        high: 0.52,
        sprig: "dense",
        size: 0.18,
        tints: [
          [0.075, 0.12, 0.04],
          [0.14, 0.19, 0.06],
        ],
        dense: 62,
        body: "#33461f",
        ragged: 0.07,
      },
    );
    // The ring of green round the small tree.
    cover(
      s,
      Array.from({ length: 16 }, (_, i): Spot => {
        const t = (i / 16) * Math.PI * 2;
        return [-7.5 + Math.cos(t) * 0.8, 2.5 + Math.sin(t) * 0.74];
      }),
      {
        high: 0.24,
        sprig: "oval",
        size: 0.15,
        tints: DARK,
        dense: 160,
        body: "#28341f",
      },
    );
  });

  const dry = new Sprays();
  litter(dry);
  parts.push(dry.build(22));

  // South-west: low green, a dark strip, and thin brown hedges at the lanes.
  garden(60, (s, thin) => {
    cover(
      s,
      [
        [-10.25, -14.7],
        [-10.25, -23.8],
        [-12.7, -24.3],
        [-14.3, -20.8],
        [-13.4, -17.4],
      ],
      {
        high: 0.2,
        sprig: "dense",
        size: 0.18,
        tints: [
          [0.13, 0.18, 0.055],
          [0.22, 0.265, 0.08],
        ],
        dense: 88,
        body: "#53632f",
        ragged: 0.03,
      },
    );
    cover(
      s,
      [
        [-17.7, -13.5],
        [-16.2, -13.9],
        [-15, -17],
        [-14.6, -20.8],
        [-17, -21],
        [-17.9, -17],
      ],
      {
        high: 0.4,
        sprig: "lance",
        size: 0.2,
        tints: DARK,
        dense: 80,
        body: "#2b3520",
      },
    );
    row(
      s,
      [
        [-15, -10.45],
        [-17.9, -11.2],
      ],
      {
        ...BROWN,
        high: 0.92,
        wide: 1.2,
        sprig: "paired",
        size: 0.3,
        rough: 0.09,
        bare: 0.3,
        dense: 95,
        tops: THIN,
        sides: THIN,
      },
    );
    row(
      s,
      [
        [-18.45, -11.9],
        [-19, -16.8],
        [-18.2, -20.8],
        [-18.9, -24.6],
      ],
      { ...BROWN, high: 0.98, wide: 0.85, bare: 0.86, dense: 90 },
    );
    row(
      s,
      [
        [-12.5, -25.4],
        [-18.8, -25.9],
      ],
      { ...TALL_HEDGE, high: 0.84, wide: 1.05, dense: 90 },
    );
    // Behind the bays, and along the slip road.
    for (const [a, high] of [
      [-19.9, 0.72],
      [-26.2, 0.8],
    ])
      row(
        s,
        [
          [-20.6, a],
          [-61.6, a],
        ],
        { ...BROWN, high, wide: 0.9, dense: 42 },
      );
    cover(
      s,
      [
        [-59.7, -14.1],
        [-59.7, -17.9],
        [-61.5, -17.9],
        [-61.5, -14.1],
      ],
      {
        high: 0.75,
        sprig: "dense",
        size: 0.24,
        tints: COVER,
        dense: 60,
        body: "#3f4a28",
      },
    );
    thicket(
      thin,
      line([
        [-28.3, 7.9],
        [-28.6, 9.1],
        [-31, 9.9],
      ]),
      0.7,
      COVER,
      (x, z) => soil(x, z) + 0.15,
      seed++,
      [0.45, 30],
    );
  });

  // On the far side of the way in.
  garden(60, (s) => {
    row(
      s,
      [
        [-9.3, 39.75],
        [-12.7, 38.7],
      ],
      { ...YOUNG, high: 0.88, wide: 1.1 },
    );
    cover(
      s,
      [
        [-9.95, 40.7],
        [-9.05, 41.5],
        [-8.85, 42.9],
        [-9.8, 44.3],
        [-11.3, 44],
        [-11.6, 41.4],
      ],
      {
        high: 0.46,
        sprig: "dense",
        size: 0.19,
        tints: [
          [0.08, 0.1, 0.06],
          [0.16, 0.17, 0.1],
        ],
        dense: 80,
        body: "#39402c",
        skirt: [0.24, 0.18, 0.12],
      },
    );
    row(
      s,
      [
        [-12.9, 50.6],
        [-21, 50.2],
      ],
      { ...BROWN, high: 0.8, wide: 1, dense: 50 },
    );
    const outer = (a: number) => laneSide(a) - 1.2;
    cover(
      s,
      [
        [2.6, 47],
        [outer(47), 47],
        [outer(55), 55],
        [2.6, 55],
      ],
      {
        high: 0.36,
        sprig: "oval",
        size: 0.21,
        tints: COVER,
        dense: 60,
        body: "#3a4d26",
      },
    );
  });
  // At the foot of the garage, too far away for leaves.
  cover(
    new Sprays(),
    [
      [-22, 49.2],
      [-38.6, 49.6],
      [-38.6, 51.6],
      [-22, 51.2],
    ],
    {
      high: 0.5,
      sprig: "dense",
      size: 0.2,
      tints: DARK,
      dense: 1,
      body: "#333b25",
    },
  );

  // A stake holds the tree on several stems. A fourth stem was cut, and the pot
  // it came in still sticks out of the ground.
  m.fine = true;
  const spot = (b: number, a: number, up: number): Vec => {
    const [x, z] = xz([b, a]);
    return [x, soil(x, z) + up, z];
  };
  m.bar(
    [spot(-7.62, -8.2, -0.1), spot(-7.53, -8.62, 1.86)],
    0.023,
    paint("#655a45"),
    6,
  );
  m.bar(
    [spot(-7.4, -8.62, -0.1), spot(-7.4, -8.62, 0.17)],
    0.098,
    paint("#4b3a2c"),
    9,
    0.083,
  );
  m.bar(
    [spot(-7.4, -8.62, 0.16), spot(-7.4, -8.62, 0.176)],
    0.08,
    paint("#a06a3e"),
    9,
  );
  m.bar(
    [spot(-7.52, -8.4, -0.08), spot(-7.5, -8.43, 0.13)],
    0.15,
    paint("#17181a"),
    9,
    0.17,
  );
  // Beside the path a tree has grown far to one side before it forked.
  m.bar(
    [
      spot(-10.2, 22.5, -0.1),
      spot(-9.88, 22.58, 0.22),
      spot(-9.56, 22.66, 0.55),
      spot(-9.42, 22.7, 0.95),
    ],
    0.13,
    paint("#5d4834"),
    8,
    0.1,
  );
  m.box(spot(-7.39, -9.18, 0.05), [0.2, 0.16, 0.12], paint("#8c8880"), 0.4);
  // Plastic lid over the valves of the hoses.
  m.box(spot(-5.45, 23.75, 0.12), [0.6, 0.06, 0.42], paint("#59666b"), 0.08);
  // Drip hoses lie on the soil along the thin shrubs and the grass.
  for (const [b, a0, a1] of [
    [-10.42, -4.9, 1],
    [-10.98, -4.9, 1],
    [-7.6, -13, -5.6],
  ]) {
    const hose: Vec[] = [];
    for (let a = a0; a <= a1; a += 0.55) {
      const [x, z] = xz([b + 0.05 * Math.sin(a * 2.1), a]);
      hose.push([x, soil(x, z) + 0.012, z]);
    }
    m.bar(hose, 0.011, paint("#1f1b18"), 4);
  }
  m.fine = false;
  parts.push(
    ...plazaGrass(soil),
    planted(
      heartTree,
      set([
        [-7.46, 2.52, 1.02, 0.9],
        [-9.42, 22.7, 1.36, 2.2, 0.32],
        [-9.6, 44.4, 1.5, 0.2],
        [-12.4, 47.4, 1.45, 3],
        [-11.3, 54.5, 1.35, 4.4],
      ]),
      240,
      "small",
    ),
    planted(stemTree, set([[-7.6, -8.75, 0.93, 1.75]]), 240, "small"),
    planted(featherTree, set([[-12.35, -10.25, 1.24, 1.2]]), 240, "small"),
    planted(
      datePalm(),
      set([
        // Beside McDonald's, and on the island before the garage.
        [-32.8, -6.6, 1, 0.3, 0.14],
        [-39.4, -7.8, 1.05, 2, 0.14],
        [-37.3, 34.3, 0.92, 4, 0.14, 1.15],
        [-55, 10, 1.1, 2, 0.14],
        [-55, 18, 1.2, 5, 0.14],
      ]),
      420,
      "small",
    ),
    planted(
      datePalm(4.3),
      set([
        [-27.4, 28.1, 1.1, 1, 0.14],
        // The tall one where one drives in.
        [-16.4, 26.4, 1.2, 2.6, 0.1],
      ]),
      420,
      "small",
    ),
    planted(
      spikes,
      set([
        [-31.7, -8, 1.1, 0, 0.13],
        [-31.2, -7.1, 1.3, 1, 0.13],
        [-30.9, -6.1, 1, 2, 0.13],
        [-30.8, -5.2, 1.2, 3, 0.13],
        [-32.1, -5.6, 0.9, 4, 0.13],
        [-33.9, -7.4, 1.2, 5, 0.13],
        [-34.6, -6, 1, 6, 0.13],
        // A small fan palm beside the bins.
        [-31.7, 28, 2.6, 7, 0.13],
      ]),
      60,
    ),
  );
  return parts;
}
