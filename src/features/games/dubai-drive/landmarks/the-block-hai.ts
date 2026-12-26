// Hai d3, the village of white shipping containers south of Dubai Design
// District: two storeys round courtyards, black terraces and wind towers.
// Outlines as mapped; the looks from its photographs.
import {
  facade,
  grow,
  leaf,
  Model,
  metal,
  paint,
  paved,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";

const WHITE = paint("#d2d1cc", 0.25);
const LOW = facade("#d2d1cc", "#27323a", {
  pane: 3,
  storey: 2.9,
  band: 0.12,
  pier: 0.22,
  depth: 0.15,
});
const HIGH = facade("#d2d1cc", "#33414a", {
  pane: 4,
  storey: 2.9,
  band: 0.4,
  pier: 0.42,
  depth: 0.12,
});
const BLACK = metal("#24272a");
const MESH = weave("#33373a", "#b4b7b8", 0.16);
const CEDAR = paint("#b07a43", 0.5);
const COURT = paint("#a3937b", 0.1);
const WALK = paved("#aeada8", 0.4, 0.2, 0.2);
const TURF = leaf("#5a8a34");

const ring = (flat: number[]): Point[] =>
  Array.from({ length: flat.length / 2 }, (_, i) => [
    flat[i * 2],
    flat[i * 2 + 1],
  ]);
/** Storeys and outline of every house. */
const HOUSES: [number, number[]][] = [
  // biome-ignore format: tables of outlines
  [2, [-371.8, 233.3, -377.2, 232.6, -380.4, 256.8, -375.7, 257.4, -375.2, 253.3, -373.4, 253.5, -374.2, 259.1, -364.5, 260.4, -363.5, 252.6, -361.7, 246.7, -373.4, 245.2]],
  // biome-ignore format: tables of outlines
  [2, [-413.4, 239.4, -418.3, 238.7, -420, 251.1, -402.1, 253.5, -401.6, 249.6, -414.6, 247.9]],
  // biome-ignore format: tables of outlines
  [1, [-438.9, 234.3, -444, 233.8, -445.3, 245.8, -440.2, 246.3]],
  // biome-ignore format: tables of outlines
  [1, [-420, 239.7, -426.2, 239, -427.3, 248.6, -421.1, 249.3]],
  // biome-ignore format: tables of outlines
  [2, [-420.8, 204.1, -421.8, 213.8, -415.9, 214.4, -414.9, 204.7]],
  // biome-ignore format: tables of outlines
  [2, [-413.2, 204.2, -414.7, 217.5, -409.7, 218, -408.9, 211.2, -396.3, 212.5, -395.6, 206.1]],
  // biome-ignore format: tables of outlines
  [2, [-437, 212.4, -439.7, 233.1, -412, 234.4, -410.4, 221.7, -429.6, 219.3, -428.8, 213.4]],
  // biome-ignore format: tables of outlines
  [2, [-375.9, 208.9, -393.4, 206.6, -396.8, 233.2, -394.9, 239.3, -385.8, 238.8, -387.5, 252, -396, 250.9, -396.4, 254.6, -382.2, 256.4, -379.7, 237.3, -377.7, 233.2, -391.9, 231.3, -388.8, 215.4, -376.9, 216.9]],
  // biome-ignore format: tables of outlines
  [2, [-368.3, 212, -373.6, 211.5, -374.7, 223.6, -357.3, 225.3, -356.2, 214.8, -366.9, 213.8]],
];

/** An upright container with an opening on all sides at foot and head. */
function windTower(m: Model, x: number, z: number, high: number) {
  m.at(x, 0.08, z, -0.12, () => {
    const w = 2.44;
    m.box([0, 2.4, 0], [w, high - 5, w], WHITE);
    m.box([0, high - 0.35, 0], [w, 0.35, w], WHITE);
    m.box([0, high - 2.6, 0], [0.1, 2.25, w - 0.1], CEDAR);
    m.box([0, high - 2.6, 0], [w - 0.1, 2.25, 0.1], CEDAR);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        m.box(
          [a * (w / 2 - 0.09), 0, b * (w / 2 - 0.09)],
          [0.18, high, 0.18],
          b > 0 && a > 0 ? BLACK : WHITE,
        );
    m.fine = true;
    // Ribs of the steel sheets.
    for (let k = 0; k < (high - 5.4) / 0.28; k++)
      m.box([0, 2.5 + k * 0.28, 0], [w + 0.06, 0.12, w + 0.06], WHITE);
    m.fine = false;
  });
}

export function haiVillage() {
  const m = new Model(600);
  // Yard, a cross of paths and a lawn in the northern court.
  m.plate(
    {
      y: 0.05,
      p: [
        [-438, 208],
        [-414, 203],
        [-394, 205.4],
        [-355, 210],
        [-361, 262],
        [-400, 257.4],
        [-446.6, 250],
        [-446, 232],
      ],
    },
    COURT,
  );
  for (const p of [
    [
      [-409, 219],
      [-398, 220.4],
      [-401.6, 248.4],
      [-412, 247],
    ],
    [
      [-375.6, 226],
      [-358, 227.6],
      [-358.6, 232],
      [-376.4, 230.4],
    ],
  ] as Point[][])
    m.plate({ y: 0.08, p }, WALK);
  m.solid(
    [
      [-388, 218.4],
      [-377.8, 219.4],
      [-378.8, 229.6],
      [-389.4, 228.6],
    ],
    0.05,
    0.14,
    TURF,
    TURF,
  );
  for (const [n, flat] of HOUSES) {
    const p = ring(flat);
    m.solid(p, 0.05, 2.95, LOW, BLACK);
    if (n < 2) {
      m.solid(grow(p, 0.05), 2.95, 3.1, WHITE, WHITE);
      continue;
    }
    // A black gallery round the upper storey, with mesh railings.
    const out = grow(p, 1.1);
    m.solid(out, 2.86, 3.02, BLACK, BLACK);
    const rail = grow(p, 1.04);
    m.tower(
      [
        { y: 3.1, p: rail },
        { y: 4.05, p: rail },
      ],
      MESH,
      null,
    );
    m.solid(p, 3.02, 5.9, HIGH, WHITE);
    const mid = p.reduce(
      ([a, b], [x, z]) => [a + x / p.length, b + z / p.length],
      [0, 0],
    );
    // Black boxes hide the machines on the roofs.
    const near = p.reduce((a, b) =>
      Math.hypot(b[0] - mid[0], b[1] - mid[1]) <
      Math.hypot(a[0] - mid[0], a[1] - mid[1])
        ? b
        : a,
    );
    m.box(
      [near[0] * 0.8 + p[0][0] * 0.2, 5.9, near[1] * 0.8 + p[0][1] * 0.2],
      [3.4, 1.5, 2.6],
      BLACK,
      -0.12,
    );
  }
  windTower(m, -404.6, 214.8, 12);
  windTower(m, -399, 243.6, 12);
  windTower(m, -371.6, 229, 12);
  // Outside stairs.
  for (const [x, z, turn] of [
    [-390.4, 235, -0.12],
    [-410, 236.4, 3.02],
  ])
    m.at(x, 0, z, turn, () => {
      m.fine = true;
      for (let k = 0; k < 14; k++)
        m.box([k * 0.3, 0.2 * (k + 1), 0], [0.3, 0.05, 1.1], BLACK);
      m.fine = false;
      for (const s of [-0.56, 0.56]) {
        const at = (y: number): Vec[] => [
          [0, y, s],
          [4.1, 2.85 + y, s],
        ];
        m.bar(at(0.05), 0.07, BLACK, 4);
        m.bar(at(1), 0.03, BLACK, 4);
      }
    });
  return m.build();
}
