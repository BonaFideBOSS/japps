// The plaza at the metro station DMCC in Jumeirah Lakes Towers: slabs in triangles,
// white bowls, broad trees, a charging pillar, the painted building at the corner of
// Cluster D and the pavilion of a coffee shop. Places in jlt-station-plan.ts; the
// junction and the front of the cluster are parts of their own.
import { metal, paint, type Vec } from "./coat";
import { planted } from "./garden-sprays";
import { totem } from "./jlt-gate-totem";
import type { Spot } from "./jlt-plaza-plan";
import { railing } from "./jlt-rim";
import { forecourt } from "./jlt-station-front";
import { PAVED, Sheet } from "./jlt-station-ground";
import { junction } from "./jlt-station-junction";
import {
  BOWLS,
  BOXES,
  END,
  EXCEPT_AT,
  FRONT_BED,
  LANE,
  LIME,
  PAINTED,
  PAVILION,
  part,
  SLIP,
  STOOP,
  STREET,
  TREES,
} from "./jlt-station-plan";
import { Planting } from "./jlt-station-planting";
import { bench, bowl, docks, lightPost, smartPalm } from "./jlt-station-things";
import { BEDS, bowlGreen, bowlTree } from "./jlt-station-trees";
import { paintedBlock, pavilion } from "./jlt-station-walls";
import { chair, parasol, pool, Street, table } from "./street-kit";
import { notice, trafficSign } from "./street-signs";
import { umbrellaTrees } from "./umbrella-trees";

const square = ([b, a]: Spot, wide: number): Spot[] => [
  [b - wide / 2, a - wide / 2],
  [b + wide / 2, a - wide / 2],
  [b + wide / 2, a + wide / 2],
  [b - wide / 2, a + wide / 2],
];

/** Height of the way before the station over the plaza. */
const STEP = 0.32;
/** Right edge of the slabs, along the way of setts beside the painted wall. */
const RIM = -12.3;
/** Tall narrow leaves before the pale wall round the corner. */
const BUSH: Spot[] = [
  [-6.3, -3.2],
  [-4.6, -2.5],
  [7.5, -2.3],
  [7.5, -5.3],
  [-5, -5.5],
  [-6.5, -4.7],
];

/**
 * The end towards the station: a straight kerb, a last row of dark blocks with
 * yellow guiding strips, the ramp, and the way along the building; behind them the
 * asphalt of a yard that runs into the lane.
 */
function yard(g: Sheet) {
  const [last] = STOOP.slice(-1);
  g.lay(
    [
      [-0.4, END + 1.2],
      [-20.3, END],
      [last[0], END],
      ...STOOP.slice(0, -1).reverse(),
      ...LANE,
    ],
    "asphalt",
    -0.16,
  );
  g.kerb([
    [-27.4, END],
    [-20.3, END],
  ]);
  g.lay(
    [
      [-27.4, END - 1.6],
      [-20.3, END - 1.6],
      [-20.3, END - 0.15],
      [-27.4, END - 0.15],
    ],
    "setts",
    -0.002,
  );
  for (const [line, wide] of [
    [
      [
        [-26.5, END - 1.5],
        [-26.5, END - 0.25],
      ],
      0.4,
    ],
    [
      [
        [-26.3, END - 0.9],
        [-24.75, END - 0.9],
      ],
      0.4,
    ],
    [
      [
        [-24.75, END - 0.9],
        [-23.85, END - 0.9],
      ],
      0.95,
    ],
    [
      [
        [-25.1, END - 0.37],
        [-21.6, END - 0.37],
      ],
      0.4,
    ],
  ] as [Spot[], number][])
    g.stroke(line, wide, "guide", 0.012);
  // The way before the building lies as high as a step.
  g.lay([...STOOP, [-45.4, 57.4], [-45.4, 80]], "setts", STEP);
  g.kerb(STOOP, "kerb", 0.15, STEP + 0.012);
  g.kerb(
    [
      [-45.4, 57.4],
      [last[0], 57.4],
    ],
    "kerb",
    0.15,
    STEP + 0.012,
  );
}

function ground() {
  const g = new Sheet();
  // Slabs from the way beside the wall up to the kerbs of the two roads.
  g.lay(
    [
      [-17.95, -12.9],
      [RIM, -12.9],
      [RIM, 23.3],
      [-17.2, 23.3],
      [-17.2, 34.6],
      [-20.3, 35.2],
      [-20.3, END - 1.6],
      [-27.4, END - 1.6],
      [-27.4, 57.35],
      [-61.6, 57.35],
      ...[...SLIP].reverse(),
      [-17.95, STREET.near],
    ],
    "slabs",
  );
  g.strip(
    [
      [-17.95, STREET.near],
      [-17.95, -12.9],
      [RIM, -12.9],
      [RIM, 23.3],
    ],
    "edge",
    [0, 0.3],
    0.013,
  );
  // The way of setts along the painted wall, with the lines for bicycles.
  g.lay(
    [
      [-17.95, STREET.near],
      [12, STREET.near],
      [12, -0.1],
      [0, -0.1],
      [0, 0.95],
      [-7.2, 0.95],
      [-7.2, 23.3],
      [RIM, 23.3],
      [RIM, -12.9],
      [-17.95, -12.9],
    ],
    "setts",
  );
  g.lay(
    [
      [-17.2, 23.3],
      [0, 23.3],
      [0, 35.4],
      [-17.2, 35.4],
    ],
    "setts",
    -0.002,
  );
  for (const line of [
    [
      [-11.5, 22],
      [-11.4, 4],
      [-11.1, -3],
      [-10, -9],
      [-8, -14.5],
      [-3.5, -19.6],
      [2, -20.4],
      [12, -20.4],
    ],
    [
      [-8.1, 12],
      [-8, 1],
      [-7.2, -4],
      [-5.4, -9],
      [-2, -13],
      [3, -15.6],
      [12, -16.2],
    ],
  ] as Spot[][])
    g.stroke(line, 0.11);
  for (let i = 0; i < 6; i++)
    g.stroke(
      [
        [-9.7, 18 - i * 4.4],
        [-9.7, 16 - i * 4.4],
      ],
      0.1,
    );
  // Kerbs of the roads; a last row of blocks runs along them.
  g.kerb(SLIP);
  g.strip(SLIP, "setts", [0.15, 0.75], 0.013);
  g.kerb([
    [12, STREET.near],
    [-24.8, STREET.near],
  ]);
  yard(g);
  // Beds: soil in a frame of dark pavers, a finger above the slabs.
  for (const [at, kind] of [
    ...TREES,
    ...BOXES.map((at) => [at, "box"] as const),
  ]) {
    const wide = kind === "box" ? 2.5 : 1.5;
    g.lay(square(at, wide + 0.3), "edge", 0.013);
    g.lay(square(at, wide), "soil", 0.026);
  }
  for (const ring of [FRONT_BED, BUSH, LIME]) g.lay(ring, "soil", 0.02);
  for (const at of [
    [-17.6, 9.6],
    [-22.7, 44.8],
    [-27, -5.6],
  ] as Spot[])
    g.lay(square(at, 0.72), "cover", 0.014);
  return g.build();
}

const INK = "#1d1e20";
const line = (words: string, high: number, air = 0.03) => ({
  words,
  high,
  color: INK,
  air,
});
const EXCEPT = {
  w: 0.6,
  h: 0.62,
  color: "#efeee9",
  rim: INK,
  rows: [
    line("ماعدا", 0.062),
    line("المركبات", 0.062),
    line("المصرح لها", 0.062, 0.045),
    line("Except", 0.058),
    line("Authorized", 0.058),
    line("Vehicles", 0.058),
  ],
};

/** Black tables and closed-weave parasols before the pavilion. */
function coffee(m: Street, y: number) {
  for (const [i, a] of [25.4, 28.6, 31.8].entries()) {
    parasol(m, [-15.6, y, -a], 0.1 * i, { wide: 2.6, color: "#26272a" });
    for (const [b, k] of [
      [-16.3, 0],
      [-14.8, 1],
    ]) {
      const z = -a + (k ? 0.5 : -0.4);
      table(m, [b, y, z], 0, { shape: "round", size: 0.62 });
      chair(m, [b - 0.62, y, z], Math.PI / 2, {
        kind: "wood",
        color: "#3a3431",
      });
    }
  }
}

/** Ramp from the last row of blocks up to the way before the station. */
function ramp(m: Street, y: number) {
  const [from, to] = [-27.4, STOOP.slice(-1)[0][0]];
  const [a0, a1] = [57.4, END - 0.1];
  m.sheet(
    1,
    1,
    (u, v): Vec => [
      from + (to - from) * v,
      y + 0.012 + (STEP - 0.008) * v,
      -(a0 + (a1 - a0) * u),
    ],
    paint("#a3a19c"),
  );
  for (const [a, out] of [
    [a0, 0.04],
    [a1, -0.04],
  ]) {
    // Its side below, and a railing of five tubes on it.
    m.sheet(
      1,
      1,
      (u, v): Vec => {
        const t = out > 0 ? u : 1 - u;
        return [from + (to - from) * t, y - 0.2 + (0.21 + STEP * t) * v, -a];
      },
      paint("#aeaca6"),
    );
    railing(
      m,
      [
        [from + 0.05, y, -(a + out)],
        [to, y + STEP, -(a + out)],
      ],
      {
        tubes: [
          [0.026, 0, 0.98],
          [0.014, 0, 0.8],
          [0.014, 0, 0.62],
          [0.014, 0, 0.44],
          [0.014, 0, 0.26],
        ],
        gap: 1.55,
        post: [
          [0, 0, 0.055],
          [0, 0.98, 0.05],
        ],
      },
      metal("#c6c8c9", 0.25),
    );
  }
}

function plaza() {
  const m = new Street(110, 90);
  const y = PAVED;
  const bowls = BOWLS.map(([[b, a], long, turn]) => ({
    top: bowl(m, [b, y, -a], turn, long),
    at: [b, a],
    long,
    turn,
  }));
  const walls = paintedBlock(m, PAINTED, y);
  pavilion(m, PAVILION, y);
  const sign = totem(m, [-45.8, y, -11.5], 0.12, "D", { version: "dark" });
  smartPalm(m, [-32.1, y, -20.9], 0.35);
  // Light of the slim posts, the tall lamps and the pavilion on the paving.
  for (const [b, a, wide, hue] of [
    [-32.1, 20.9, 7, "#bcd2ff"],
    [-15.5, 28.7, 8, "#ffd49a"],
    [-40.5, 68, 12, "#e6efff"],
    [-23.8, -17.3, 5, "#ffe2b8"],
    [-38.4, -13, 5, "#ffe2b8"],
    [-49.8, 4.2, 5, "#ffe2b8"],
    [-41, 24.4, 5, "#ffe2b8"],
    [-29, 6, 12, "#ffdca8"],
    [-32, 26, 12, "#ffdca8"],
    [-10, 8, 9, "#ffdca8"],
    [-30, 50, 11, "#ffdca8"],
  ] as [number, number, number, string][])
    pool(m, [b, y, -a], wide, hue);
  m.fine = true;
  docks(m, [-32, y, -41.2], Math.PI / 2, 24);
  for (const a of [33.45, 40.75, 48.05]) bench(m, [-21.3, y, -a], Math.PI / 2);
  ramp(m, y);
  for (const [b, a] of [
    [-23.8, -17.3],
    [-31, -15.4],
    [-38.4, -13],
    [-46.4, -5.6],
    [-49.8, 4.2],
    [-50.4, 14],
    [-41, 24.4],
    [-37.6, 34],
  ])
    lightPost(m, [b, y, -a], 0.4);
  // It stands on the slabs, close to the low bed.
  const [eb, ea] = EXCEPT_AT;
  trafficSign(m, "no-entry", [eb, y, -ea], 0.35, { high: 2.95 });
  notice(m, EXCEPT, [eb, y + 1.9, -ea + 0.045], 0.35);
  coffee(m, y);
  m.fine = false;

  const green = new Planting(m, y);
  for (const [at, kind] of TREES)
    if (kind === "grass")
      green.tufts(square(at, 1.35), at[1] > 25 ? "fresh" : "dry");
    else green.cover(square(at, 2.3), BEDS.box);
  for (const at of BOXES) green.cover(square(at, 2.3), BEDS.box);
  green
    .cover(FRONT_BED, BEDS.olive)
    .cover(BUSH, BEDS.narrow)
    .cover(LIME, BEDS.lime)
    .shoots([-17.2, -13.4], [-13, -6.4], 0.46, 60);
  return [
    m.build(),
    ground(),
    sign,
    ...walls,
    ...green.build(75),
    umbrellaTrees(
      TREES.map(([[b, a], , size], i) => ({
        at: [b, y, -a],
        size,
        turn: i * 2.1 + a,
      })),
    ),
    planted(
      bowlTree,
      bowls.map(({ at: [b, a], top, long }, i) => ({
        at: [b, top - 0.04, -a],
        size: long * (0.43 + 0.06 * ((i * 0.37) % 1)),
        turn: i * 1.7,
      })),
      130,
    ),
    planted(
      bowlGreen,
      bowls.map(({ at: [b, a], top, long, turn }) => ({
        at: [b, top - 0.03, -a],
        size: long * 0.84,
        turn,
      })),
      110,
    ),
  ];
}

export const jltStationParts = [
  part("Plaza at the metro station DMCC", [-28, 18], plaza),
  part("Junction at the metro station DMCC", [-22, -29], junction),
  part("Front of Cluster D", [-10, 52], forecourt),
];
