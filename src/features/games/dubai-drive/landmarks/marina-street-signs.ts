// Fences and warning boards on the roads of Dubai Marina: black fences with
// crossing arches, the red boards ahead of the tram on King Salman Street and
// the "Do not stop on tracks" plates (KartaView 1377958009, drive of 2026).
import * as THREE from "three";
import { Model, metal, paint, type Vec } from "./coat";
import { name } from "./jlt-kit";
import type { Point } from "./kit";
import { FENCES } from "./marina-street-data";
import { archFence } from "./marina-street-kit";

const SITE: Point = [-13600, 13200];
const POST = metal("#9da1a2");
const WHITE = paint("#eceae4", 0.35);
const RED = paint("#b3242b", 0.35);
const YELLOW = paint("#f0c419", 0.4);
const BACK = metal("#8b8f90");

type Board = {
  at: Point;
  /** The way the driver goes who reads it. */
  way: Point;
  lines: string[];
  big: boolean;
};

const BOARDS: Board[] = [
  {
    at: [-885.8, 662.5],
    way: [0.86, -0.51],
    lines: ["Attention", "Tram Ahead", "Reduce Speed"],
    big: true,
  },
  {
    at: [-878.8, 675.5],
    way: [0.86, -0.51],
    lines: ["Attention", "Penalty for red light", "violation at the tram"],
    big: true,
  },
  {
    at: [-350.1, 117.8],
    way: [-0.6, 0.8],
    lines: ["Do Not Stop", "on Tracks"],
    big: false,
  },
  {
    at: [-436.3, 199.8],
    way: [0.87, -0.5],
    lines: ["Do Not Stop", "on Tracks"],
    big: false,
  },
  {
    at: [-34.5, -262.5],
    way: [0.84, -0.55],
    lines: ["Do Not Stop", "on Tracks"],
    big: false,
  },
];

/** Upright triangle with a red rim, seen from +z. */
function warning(m: Model, y: number, size: number, z: number) {
  for (const [k, out, finish] of [
    [1, 0, RED],
    [0.7, 0.012, YELLOW],
  ] as const) {
    const r = size * k;
    m.sheet(
      1,
      1,
      (u, v): Vec => [
        (u - 0.5) * 2 * r * (1 - v * 0.98),
        y - r * 0.55 + v * r * 1.7,
        z + out,
      ],
      finish,
    );
  }
}

function board({ at, way, lines, big }: Board) {
  const m = new Model(320);
  const turn = Math.atan2(-way[0], -way[1]);
  const words = new THREE.Group();
  if (big) {
    for (const x of [-0.75, 0.75])
      m.bar(
        [
          [x, 0, 0],
          [x, 4.3, 0],
        ],
        0.05,
        POST,
        6,
      );
    m.box([0, 2.3, 0.07], [2.4, 1.55, 0.04], WHITE);
    m.box([0, 3.85, 0.07], [2.4, 0.42, 0.04], RED);
    m.box([0, 2.3, 0.045], [2.36, 1.93, 0.02], BACK);
    warning(m, 3.3, 0.36, 0.095);
    words.add(
      name(lines[0], 1.1, "#ffffff", [[[-0.5, 4.06, 0.1], 0]], { reach: 160 }),
      name(lines[1], 2, "#1c1c1c", [[[0, 2.78, 0.1], 0]], { reach: 160 }),
      name(lines[2], 2, "#1c1c1c", [[[0, 2.5, 0.1], 0]], { reach: 160 }),
    );
  } else {
    m.bar(
      [
        [0, 0, 0],
        [0, 3.7, 0],
      ],
      0.045,
      POST,
      6,
    );
    warning(m, 3.15, 0.42, 0.06);
    m.box([0, 2.15, 0.05], [0.86, 0.72, 0.03], WHITE);
    words.add(
      name(lines[0], 0.74, "#1c1c1c", [[[0, 2.62, 0.075], 0]], { reach: 90 }),
      name(lines[1], 0.6, "#1c1c1c", [[[0, 2.38, 0.075], 0]], { reach: 90 }),
    );
  }
  const group = m.build();
  group.add(words);
  group.rotation.y = turn;
  return { at: [SITE[0] + at[0], SITE[1] + at[1]] as Point, group };
}

export const streetBoards = BOARDS.map((b) => ({
  name: `Board: ${b.lines.join(" ")}`,
  at: [SITE[0] + b.at[0], SITE[1] + b.at[1]] as Point,
  build: () => board(b).group,
}));

/** Fences in lengths of at most a hundred metres, each at its own middle. */
export const streetFences = FENCES.map((line) => {
  const [a, b] = [line[0], line[line.length - 1]];
  const at: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return {
    name: "Fence",
    at: [SITE[0] + at[0], SITE[1] + at[1]] as Point,
    build: () => {
      const m = new Model(230);
      m.fine = true;
      // It stands on the kerb of the median.
      archFence(
        m,
        line.map(([x, z]): Vec => [x - at[0], 0.12, z - at[1]]),
      );
      return m.build();
    },
  };
});
