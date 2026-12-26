// BAY360 in Lake D of Jumeirah Lakes Towers: the south-west third of the lake was
// drained and filled in from the winter of 2025 on (Khaleej Times, 19 February 2026;
// jlt.ae). The ground works were finished in October 2026 and McLaren began with the
// building itself (World Construction Network, 8 October 2026). Edge of the sand, the
// dark pit of about 40 by 14 m, the pale strip beside it and the white cabins follow
// the satellite pictures of 15 November and 23 December 2026, which show ten metres to
// a point. No picture from the ground is known: the boards are plain, and what lies on
// the sand is what such works need. No crane can be told in the pictures.
import { type Model, paint, rect, type Vec } from "../landmarks/coat";
import type { Point } from "../landmarks/kit";
import { Street } from "../landmarks/street-kit";
import { boards } from "./plots";
import { lid, loose, RAW, raft, tracks, yard } from "./site-kit";
import {
  boxes,
  cabins,
  cages,
  forms,
  heap,
  lightMast,
  litter,
  pump,
  steel,
} from "./site-things";

/** Edge of the dry ground around (-12690, 13270), against the clock. */
const BAY: Point[] = [
  [-68, -46],
  [-64, -38],
  [-62, -27],
  [-67, -11],
  [-56, -1],
  [-53, 9],
  [-49, 22],
  [-37, 41],
  [-26, 51],
  [-15, 58],
  [4, 63],
  [19, 64],
  [28, 61],
  [43, 52],
  [50, 45],
  [58, 52],
  [58, 25],
  [58, -14],
  [34, -58],
  [15, -55],
  [4, -54],
  [-9, -56],
  [-19, -59],
  [-28, -64],
  [-47, -60],
];
/** Metres that the sand lies above the ground of the map, clear of the water. */
const LEVEL = 1.2;
/** The pit runs from the north-east to the south-west. */
const TURN = (-33.7 * Math.PI) / 180;
const oblong = (w: number, d: number): Point[] =>
  rect(w, d, TURN).map(([x, z]): Point => [x + 9, z + 27]);
const HOLE = oblong(14.5, 40);
const DEEP = 3.4;

/** Sloping sides of wet sand down to a floor with puddles. */
function dug(m: Model) {
  const floor = oblong(9, 34);
  m.tower(
    [
      { y: -DEEP, p: floor },
      { y: -DEEP * 0.45, p: oblong(12.4, 37.6) },
      { y: 0.05, p: HOLE },
    ],
    loose("#998870", "#87775f", 2),
    null,
  );
  m.plate({ y: -DEEP, p: floor }, loose("#7d6f5b", "#6b5f4e", 2));
  const puddle = (x: number, z: number, r: number): Point[] =>
    Array.from({ length: 12 }, (_, k): Point => {
      const a = (k / 12) * Math.PI * 2;
      const q = r * (0.75 + 0.35 * Math.sin(k * 2.7 + x));
      return [x + Math.cos(a) * q, z + Math.sin(a) * q * 1.5];
    });
  m.plate({ y: -DEEP + 0.02, p: puddle(3, 36, 2.4) }, paint("#4c4a42"));
  m.plate({ y: -DEEP + 0.02, p: puddle(14, 17, 1.8) }, paint("#4c4a42"));
}

export function lakeSite() {
  const m = new Street(260, 900);
  // The fill ends in a bank towards what is left of the lake.
  m.tower(
    [
      { y: -1.4, p: BAY },
      { y: LEVEL + 0.05, p: BAY },
    ],
    paint("#a8946f"),
    null,
  );
  m.at(0, LEVEL, 0, 0, () => {
    yard(m, BAY, "#b3a48b", 3, HOLE);
    tracks(m, [
      [-6, 59],
      [-14, 44],
      [-20, 26],
      [-18, 6],
      [-6, -8],
      [14, -14],
      [32, -8],
      [40, 6],
      [40, 34],
    ]);
    tracks(m, [
      [-18, 6],
      [-26, -10],
      [-14, -30],
      [4, -42],
      [24, -44],
    ]);
    boards(m, BAY, "#e9e6de", { gate: [-6, 60], high: 2.4 });
    dug(m);
    // The first concrete beside the pit, with the steel of its walls.
    m.at(-9, 0, 19, TURN, () => raft(m, rect(7, 27), 0.45, 4, 6.4));
    cabins(m, [-33, -29], 0.25, 4);
    cabins(m, [-36, -53], 0.1, 3, 1);
    cabins(m, [-55, -30], 1.35, 3, 1);
    boxes(m, [-14, -47], 0.05, 4);
    boxes(m, [46, -18], 0.45, 3, 7);
    heap(m, [28, 14], 7.5, 3.4, "#a39275");
    heap(m, [37, 27], 6, 2.6, "#8f7d61");
    heap(m, [20, 47], 4.5, 1.9);
    steel(m, [-12, -14], 0.5, 6);
    cages(m, [8, -8], 0.5, 4);
    forms(m, [-24, 4], -1.1);
    litter(m, [-20, -40], 0.1);
    const out: Vec[] = [
      [17, 0.6, 15],
      [24, 0.2, 4],
      [44, 0.2, -14],
      [57, 0.2, -10],
      [60, -1.1, -9],
    ];
    pump(m, [16, 14], 0.6, [
      [13.5, -DEEP + 0.3, 17.5],
      [15.2, 0.4, 15],
      ...out,
    ]);
    pump(m, [-1, 44], -0.9, [
      [2.5, -DEEP + 0.3, 38],
      [0, 0.5, 42.5],
    ]);
    for (const [x, z] of [
      [22, 34],
      [-18, 34],
      [2, -30],
    ])
      lightMast(m, [x, z], x);
    m.box([-9, 0.45, 19], [3.4, 2.7, 2.6], RAW, TURN);
  });
  const group = m.build();
  const hole = lid(HOLE, LEVEL - 0.05);
  group.add(hole);
  return group;
}
