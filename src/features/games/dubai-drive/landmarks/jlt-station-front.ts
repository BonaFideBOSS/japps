// Front of Cluster D beside the way up to its deck: the path of reddish setts along
// the lane, a crossing in yellow and grey stripes, gravel, a dark low hedge with one
// clipped tree before the board, the great bougainvillea towards the plaza, a violet
// stand with drinking water, and the yellow banners on the lamps of the ramp.
import * as THREE from "three";
import { type Model, metal, paint, type Vec } from "./coat";
import type { Spot } from "./jlt-plaza-plan";
import { PAVED, Sheet } from "./jlt-station-ground";
import { END } from "./jlt-station-plan";
import { Planting } from "./jlt-station-planting";
import { BEDS } from "./jlt-station-trees";
import { tree } from "./street-green";
import { Street } from "./street-kit";
import { banner, letters } from "./street-signs";
import { umbrellaTrees } from "./umbrella-trees";

/** Loose bougainvillea between the trees of the plaza and the gravel. */
const HEDGE: Spot[] = [
  [-19.8, 35.9],
  [-17.2, 35.7],
  [-16.2, 47],
  [-15.4, 56.6],
  [-17.2, 57.2],
  [-19.8, 57.1],
];
/** Low dark hedge along the wall of the deck, rounded towards the lane. */
const LOW: Spot[] = [
  [-1.3, 37.5],
  [-1.3, 56.4],
  [-3.4, 57.2],
  [-5.6, 56.9],
  [-7, 55.2],
  [-6.8, 51],
  [-5.6, 46.5],
  [-6.2, 41.5],
  [-5.4, 37.5],
];
/** Foot of the ramp: the middle of the way up, and half its width. */
const RAMP = 74.7;

function ground() {
  const g = new Sheet();
  const lane: Spot[] = [
    [-20.3, END],
    [-0.4, END + 1.2],
  ];
  g.kerb(lane);
  g.strip(lane, "red", [0.15, 2.15], 0.013);
  g.lay(
    [
      [-0.4, 35.4],
      [-0.4, END - 0.7],
      [-20.3, END - 1.9],
      [-20.3, 35.4],
    ],
    "gravel",
    -0.004,
  );
  // Bare soil shows between the slabs and the hedge.
  g.lay(
    [
      [-20.3, 35.3],
      [-16.9, 35.3],
      [-15.1, 57.3],
      [-20.3, 57.3],
    ],
    "soil",
    0.01,
  );
  g.lay(LOW, "soil", 0.01);
  // Raised a little over the asphalt that leads below the deck.
  const [b0, b1] = [-7.4, -4.2];
  g.lay(
    [
      [b0, 60.7],
      [b1, 60.7],
      [b1, 67.4],
      [b0, 67.4],
    ],
    "concrete",
    -0.1,
  );
  for (let i = 0; i < 7; i++)
    g.stroke(
      [
        [b0, 61.2 + i * 0.95],
        [b1, 61.2 + i * 0.95],
      ],
      0.48,
      i % 2 ? "white" : "yellow",
      -0.086,
    );
  return g.build();
}

/** Stand with drinking water: a violet wave that leans over its own basin. */
function fountain(m: Model, at: Vec, turn: number) {
  const violet = paint("#5a3d9c", 0.2);
  const wave = new THREE.Shape();
  wave.moveTo(-1.05, 0);
  wave.lineTo(1.05, 0);
  wave.bezierCurveTo(0.72, 0.5, 0.18, 0.72, -0.02, 1.15);
  wave.bezierCurveTo(-0.16, 1.55, 0.12, 1.92, 0.62, 1.96);
  wave.lineTo(0.62, 2.16);
  wave.bezierCurveTo(-0.4, 2.24, -1, 1.6, -1.05, 0);
  m.at(...at, turn, () => {
    m.add(
      new THREE.ExtrudeGeometry(wave, {
        depth: 0.46,
        bevelEnabled: false,
        curveSegments: 6,
      }).translate(0, 0, -0.23),
      violet,
    );
    m.box([0.55, 0, 0], [0.5, 1.12, 0.4], metal("#c9ccce", 0.06));
    m.box([0.55, 1.12, 0], [0.56, 0.05, 0.46], metal("#8f9496"));
    // A round grey plate with a word on each side hangs from its tip.
    m.add(
      new THREE.CylinderGeometry(0.3, 0.3, 0.1, 18)
        .rotateX(Math.PI / 2)
        .translate(0.35, 2.32, 0),
      paint("#c4c6c8", 0.12),
    );
  });
}

export function forecourt() {
  const m = new Street(95, 80);
  const y = PAVED;
  tree(m, [-6.1, y, -52.6], "round", { high: 4.1, wide: 2.7, green: "dark" });
  m.fine = true;
  fountain(m, [-8.4, y, -42.2], Math.PI * 0.86);
  letters(m, "DMCC", [-8.1, y + 0.62, -42.46], Math.PI * 0.86, {
    high: 0.14,
    color: "#f1eef8",
  });
  // The lamps of the ramp stand on its middle, which climbs to the deck.
  for (const [b, up] of [
    [22, 2.45],
    [11, 1.38],
    [33, 3.52],
  ])
    for (const side of [-1, 1] as const)
      banner(m, [b, up + 4.9, -RAMP], 0, {
        w: 0.8,
        h: 2.2,
        color: "#f3e11f",
        ink: "#191a1c",
        up: "noon",
        side,
      });
  m.fine = false;
  const green = new Planting(m, y);
  green.cover(HEDGE, BEDS.box).cover(LOW, BEDS.dark);
  return [
    m.build(),
    ground(),
    ...green.build(60),
    umbrellaTrees([{ at: [-13.1, y, -38.2], size: 0.95, turn: 1.1 }]),
  ];
}
