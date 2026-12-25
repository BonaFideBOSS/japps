// The junction before the metro station DMCC: a crossing raised to the height of
// the paving with coloured setts, the planted middle of the street to Almas Tower,
// and the signs and lamps that stand round it.
import * as THREE from "three";
import { lamp, type Model, metal, paint, type Vec } from "./coat";
import type { Spot } from "./jlt-plaza-plan";
import { PAVED, Sheet } from "./jlt-station-ground";
import { CROSSING, STREET } from "./jlt-station-plan";
import { Planting } from "./jlt-station-planting";
import { cutPost } from "./jlt-station-things";
import { BEDS } from "./jlt-station-trees";
import { pool, Street } from "./street-kit";
import { board, letters, shape, trafficSign } from "./street-signs";

const [NEAR, FAR] = STREET.median;
/** Where the crossing and its coloured setts end. */
const [LEFT, RIGHT] = [CROSSING - 2.3, CROSSING + 4.8];

/** Hedges in the middle of the street, on both sides of the crossing. */
const MEDIAN: Spot[][] = [
  [
    [-23.6, FAR + 0.35],
    [14, FAR + 0.35],
    [14, NEAR - 0.35],
    [-23.6, NEAR - 0.35],
  ],
  [
    [-36.4, FAR + 0.3],
    [-31.2, FAR + 0.3],
    [-31.2, NEAR - 0.25],
    [-36, NEAR - 0.25],
  ],
];

function ground() {
  const g = new Sheet();
  // Both carriageways are raised to the paving; ramps lead up to it.
  for (const [a0, a1] of [
    [NEAR, STREET.near],
    [STREET.far, FAR],
  ]) {
    g.lay(
      [
        [LEFT, a0],
        [RIGHT, a0],
        [RIGHT, a1],
        [LEFT, a1],
      ],
      "table",
      -0.004,
      [],
      [CROSSING, 0],
    );
    g.slope(
      [
        [RIGHT, a1],
        [RIGHT, a0],
      ],
      "asphalt",
      -1.1,
      [-0.004, -0.17],
    );
    g.slope(
      [
        [LEFT, a0],
        [LEFT, a1],
      ],
      "asphalt",
      -1.1,
      [-0.004, -0.17],
    );
  }
  // The middle: setts where people wait, soil below the hedges.
  g.lay(
    [
      [-31, FAR],
      [-23.8, FAR],
      [-23.8, NEAR],
      [-31, NEAR],
    ],
    "pale",
  );
  for (const [b0, b1] of [
    [-23.8, 14.4],
    [-36.8, -31],
  ]) {
    g.lay(
      [
        [b0, FAR],
        [b1, FAR],
        [b1, NEAR],
        [b0, NEAR],
      ],
      "soil",
      -0.01,
    );
    g.kerb(
      [
        [b1, NEAR],
        [b1, FAR],
        [b0, FAR],
        [b0, NEAR],
        [b1, NEAR],
      ],
      "painted",
    );
  }
  return g.build();
}

const POST = metal("#8e9293", 0.05);
const GREEN = "#0e6a49";
const WHITE = paint("#f3f3ee", 0.18);
const INK = paint("#16181a");

/** Tall lamp of the street: two dark dishes, and a box for a picture on its post. */
export function streetLamp(m: Model, at: Vec, turn = 0, picture?: string) {
  m.at(...at, turn, () => {
    m.box([0, -0.05, 0], [0.7, 0.2, 0.7], paint("#b9b7b0"));
    m.bar(
      [
        [0, 0.15, 0],
        [0, 10.2, 0],
      ],
      0.115,
      POST,
      9,
      0.06,
    );
    for (const s of [-1, 1]) {
      m.bar(
        [
          [0, 9.9, 0],
          [s * 0.35, 10.15, 0],
        ],
        0.035,
        POST,
        5,
      );
      m.add(
        new THREE.SphereGeometry(0.42, 12, 6)
          .scale(1, 0.24, 0.62)
          .rotateZ(s * 0.12)
          .translate(s * 0.68, 10.2, 0),
        paint("#4c4f50"),
      );
      m.box([s * 0.7, 10.08, 0], [0.5, 0.02, 0.3], lamp("#ffe9c4", 1.1));
    }
    if (!picture) return;
    m.box([0, 2.7, 0.2], [0.95, 2.35, 0.26], paint("#6b6e70"));
    for (const z of [0.06, 0.34])
      m.box([0, 2.78, z], [0.85, 2.18, 0.02], lamp(picture, 0.5));
  });
}

/** Black signal that flashes for those who cross, with its solar panel. */
function flasher(m: Model, at: Vec, turn: number) {
  trafficSign(m as Street, "crossing", at, turn, { high: 2.9, size: 0.95 });
  m.at(...at, turn, () => {
    m.bar(
      [
        [0, 2.8, 0],
        [0, 3.45, 0],
      ],
      0.036,
      POST,
      7,
    );
    m.box([0, 2.98, 0.06], [0.4, 0.42, 0.2], INK);
    m.add(
      new THREE.CylinderGeometry(0.17, 0.19, 0.2, 14, 1, true, -1.9, 3.8)
        .rotateX(Math.PI / 2)
        .translate(0, 3.2, 0.26),
      INK,
    );
    m.add(
      new THREE.CylinderGeometry(0.15, 0.15, 0.015, 14)
        .rotateX(Math.PI / 2)
        .translate(0, 3.2, 0.168),
      lamp("#e39a2c", 0.8),
    );
    m.box([0, 3.47, 0], [0.62, 0.03, 0.42], paint("#20262f"), 0, 0.3);
  });
}

/** Green board: taxis, the train and the way to them. */
function stationSign(m: Street, at: Vec, turn: number) {
  m.at(...at, turn, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 3.2, 0],
      ],
      0.05,
      POST,
      8,
    );
    m.box([0.12, 2.62, 0.07], [1.62, 0.74, 0.03], WHITE);
    m.box([0.12, 2.645, 0.085], [1.56, 0.69, 0.012], paint(GREEN, 0.2));
    for (const x of [-0.37, 0.16])
      m.box([x + 0.02, 2.71, 0.094], [0.47, 0.56, 0.012], WHITE);
    // Somebody walks to a car with a light on its roof.
    shape(m, "walker", [-0.5, 2.98, 0.102], 0, {
      size: 0.34,
      color: "#16181a",
    });
    m.box([-0.24, 2.84, 0.101], [0.23, 0.11, 0.008], INK);
    m.box([-0.24, 2.95, 0.101], [0.15, 0.08, 0.008], INK);
    m.box([-0.24, 3.035, 0.101], [0.06, 0.025, 0.008], INK);
    for (const x of [-0.31, -0.17])
      m.box([x, 2.8, 0.101], [0.05, 0.05, 0.008], INK);
    // A train from the front, on its rails.
    m.box([0.18, 2.9, 0.101], [0.23, 0.31, 0.008], INK);
    m.box([0.18, 3.03, 0.106], [0.17, 0.11, 0.008], WHITE);
    for (const s of [-1, 1])
      m.box([0.18 + s * 0.09, 2.76, 0.101], [0.035, 0.13, 0.008], INK);
    m.box([0.56, 2.74, 0.094], [0.075, 0.34, 0.012], WHITE);
    m.box([0.66, 3.04, 0.094], [0.27, 0.075, 0.012], WHITE);
    shape(m, "chevron", [0.79, 3.078, 0.102], 0, {
      size: 0.24,
      color: "#f3f3ee",
    });
  });
}

/** Warning of the turn back: a white triangle in a red rim. */
function turnSign(m: Street, at: Vec, turn: number) {
  m.at(...at, turn, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 2.6, 0],
      ],
      0.036,
      metal("#55585a"),
      7,
    );
    const y = 2.62;
    shape(m, "triangle", [0, y, 0.045], 0, { size: 0.98, color: "#c4221c" });
    shape(m, "triangle", [0, y - 0.02, 0.05], 0, {
      size: 0.72,
      color: "#f4f3ee",
    });
    m.bar(
      [
        [0.09, y - 0.2, 0.056],
        [0.09, y + 0.03, 0.056],
        [0.04, y + 0.1, 0.056],
        [-0.04, y + 0.1, 0.056],
        [-0.09, y + 0.03, 0.056],
        [-0.09, y - 0.1, 0.056],
      ],
      0.022,
      INK,
      5,
    );
    shape(m, "arrow", [-0.09, y - 0.14, 0.056], 0, {
      size: 0.13,
      color: "#16181a",
      roll: -Math.PI / 2,
    } as Parameters<typeof shape>[4]);
  });
}

/** Blue slab that greets those who drive to the tower. */
function welcome(m: Street, at: Vec, turn: number) {
  m.at(...at, turn, () => {
    m.box([0, -0.05, 0], [1.02, 2.5, 0.24], paint("#1c3f8f", 0.18));
    m.add(
      new THREE.CylinderGeometry(0.51, 0.51, 0.24, 20, 1, false, -Math.PI / 2)
        .scale(1, 1, 0.42)
        .rotateX(Math.PI / 2)
        .translate(0, 2.45, 0),
      paint("#1c3f8f", 0.18),
    );
    for (const back of [0, Math.PI])
      m.at(0, 0, 0, back, () => {
        board(m, [0, 2.02, 0.12], 0, {
          w: 0.94,
          h: 0.42,
          deep: 0.012,
          color: "#6d5a34",
          rows: [
            { words: "مرحبا بكم في", high: 0.1, color: "#f3efe2", air: 0.05 },
            { words: "WELCOME TO", high: 0.085, color: "#f3efe2" },
          ],
        });
        board(m, [0, 1.38, 0.12], 0, {
          w: 0.94,
          h: 0.8,
          deep: 0.012,
          color: "#eceff2",
        });
        letters(m, "ALMAS", [0, 1.52, 0.135], 0, {
          high: 0.19,
          color: "#1c3f8f",
          font: "bold",
          wide: 0.76,
        });
        letters(m, "TOWER", [0.24, 1.34, 0.135], 0, {
          high: 0.065,
          color: "#1c3f8f",
        });
        letters(m, "برج ألماس", [-0.2, 1.34, 0.135], 0, {
          high: 0.07,
          color: "#1c3f8f",
        });
      });
  });
}

export function junction() {
  const m = new Street(110, 80);
  const y = PAVED;
  const place = ([b, a]: Spot): Vec => [b, y, -a];
  // Drivers come from Almas Tower, from the right of the plan.
  const east = Math.PI / 2;
  streetLamp(m, place([-20.8, -29]), 0, "#c43a52");
  streetLamp(m, place([9.5, -29]), 0, "#d8d3c6");
  streetLamp(m, place([-44, -12.8]), 0.9);
  welcome(m, place([-38.6, -27.6]), east);
  for (const [b, a] of [
    [-20.8, -24.5],
    [-20.8, -33.5],
    [-41, -14],
  ])
    pool(m, [b, y, -a], 13, "#ffdca8");
  m.fine = true;
  stationSign(m, place([-25, -20.4]), east);
  flasher(m, place([-23.6, -18.9]), east);
  flasher(m, place([-23.9, -29]), east);
  flasher(m, place([-31.4, -38.3]), -east);
  turnSign(m, place([-31.7, -27.6]), east);
  for (const [b, a] of [
    [-25.3, -20.8],
    [-27.8, -20.8],
    [-29.8, -20.8],
    [-26.6, -28.5],
    [-29.2, -29.5],
    [-25.6, -37.7],
    [-27.8, -37.7],
    [-30, -37.7],
  ] as Spot[])
    cutPost(m, place([b, a]), 0);
  m.fine = false;
  const green = new Planting(m, y);
  for (const ring of MEDIAN) green.cover(ring, BEDS.middle);
  return [m.build(), ground(), ...green.build(70)];
}
