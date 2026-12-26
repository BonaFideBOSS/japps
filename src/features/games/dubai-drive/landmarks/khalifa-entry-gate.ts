// The gate house where the two drives to the Burj Khalifa meet: a long wedge of
// stone and brown wood under one pale roof, with a round glazed room at its end.
// Read from one aerial view; the side it does not show stays plain.
import { facade, lamp, stone, type Vec } from "./coat";
import { along, beside, smooth } from "./downtown-kit";
import {
  behindKerb,
  bush,
  COPING,
  COVER,
  DARK,
  drape,
  edge,
  FRESH,
  KERB,
  type Relief,
} from "./khalifa-entry-kit";
import { slabs, turf } from "./khalifa-garden-skin";
import { timber } from "./khalifa-side-pavilion";
import type { Point } from "./kit";
import { curtain, groundAt, plane, slab } from "./lake-kit";
import { near, pool, type Street } from "./street-kit";

export const GATE_AT: Point = [-165, -14];

/** Outline of the roof from its narrow northern end round the glazed room. */
// biome-ignore format: a list of places
const ROOF: Point[] = [[-172, -24.9], [-170.5, -20.9], [-166.2, -12.1], [-161.6, -2.2], [-160.4, 0.4], [-158.4, 2.8], [-156.2, 3], [-155.2, 1], [-155.4, -1.2], [-156.6, -4], [-161.7, -11.3], [-170, -24.6], [-171.2, -25.8]];
/** The walls below it: stone, wood, then glass from the sixth corner on. */
// biome-ignore format: a list of places
const WALLS: Point[] = [[-172, -25.6], [-170.6, -23.1], [-166, -13.4], [-163.7, -9.4], [-162, -5.4], [-161.1, -2.3], [-160.1, 0.2], [-158.3, 1.8], [-156.7, 1.5], [-156, -0.2], [-157, -3.7], [-162.2, -11], [-170.3, -24], [-171.2, -25.6]];
/** Kerb of the paved island on which it stands, against the clock. */
// biome-ignore format: a list of places
const ISLAND: Point[] = [[-177, -32.6], [-174.6, -27], [-170.7, -17.3], [-163.4, -3.5], [-162.1, -1.4], [-160, 2.2], [-158.2, 5.2], [-156, 6.5], [-154.3, 5.9], [-152.4, 4.2], [-151.5, 1.6], [-151.6, -0.6], [-152.6, -2.4], [-156.7, -6.3], [-161.2, -12], [-165, -18.4], [-168.8, -28]];
/** Planted ground between the drives north of it. */
// biome-ignore format: a list of places
const MEDIAN: Point[] = [[-184.4, -64], [-182.9, -53.9], [-180.3, -43.1], [-177, -32.8], [-168.9, -28.2], [-172, -37.7], [-173.9, -45], [-175.2, -52.8], [-175.8, -60.4], [-176, -64.6]];
/** The narrow island beside the lane on which cars stop. */
// biome-ignore format: a list of places
const SLIVER: Point[] = [[-179.1, -23.5], [-179.1, -20.9], [-178.5, -17.6], [-177.4, -14.5], [-166.9, 3], [-167.3, 1.2], [-168.6, -0.8], [-175.8, -14.6], [-178, -20.6]];

const [FOOT, UNDER, TOP] = [2.2, 5.45, 5.85];
const PLASTER = stone("#d3cdbf", 0.14);
const GRAVEL = stone("#b9b1a1", 0.2);
const STONE = slabs("#6f6d68", 1.2, 0.6);
const TERRACE = slabs("#9b9184", 0.9, 0.45, { bond: 0.5 });
const GLASS = facade("#8d877b", "#2c3638", {
  pane: 1.15,
  storey: 3.4,
  band: 0.05,
  pier: 0.05,
  depth: 0.08,
});
const LIGHT = lamp("#ffd9a4", 1);
const lift: Relief = (x, z) => groundAt(x, z) + 0.17;

function house(m: Street) {
  const roof = smooth(ROOF, 3, true);
  m.solid(roof, UNDER, TOP, PLASTER, GRAVEL);
  m.plate({ y: UNDER, p: [...roof].reverse() }, PLASTER);
  edge(m, roof, () => TOP, [0.3, -0.3, 0.09], COPING, true);
  // The recess in the roof over the glazed room.
  m.plate(
    {
      y: TOP + 0.02,
      p: [
        [-161.6, -5.6],
        [-160.4, -3],
        [-156.6, -2.4],
        [-157.4, -4.6],
      ],
    },
    STONE,
  );
  const line = (a: number, b: number) => WALLS.slice(a, b);
  curtain(m, line(0, 2), FOOT, UNDER, STONE);
  for (let i = 1; i < 5; i++) {
    const f = plane(WALLS[i], WALLS[i + 1]);
    timber(m, f, [0, f.l], [FOOT, UNDER]);
    // A door in every second stretch.
    if (i % 2 === 0)
      slab(m, f, [f.l - 2, f.l - 0.4, FOOT, FOOT + 2.5, 0, 0.03], DARK);
  }
  const round = smooth(line(5, 11), 4);
  curtain(m, round, FOOT + 0.45, UNDER, GLASS, FOOT + 0.45);
  curtain(m, beside(round, 0.05), FOOT - 0.3, FOOT + 0.45, COPING);
  curtain(m, [...line(10, 14), WALLS[0]], FOOT, UNDER, PLASTER);
  near(m, () => {
    for (const { at } of along(beside(line(1, 6), 0.8), 2.4))
      m.box([at[0], UNDER - 0.03, at[1]], [0.18, 0.03, 0.18], LIGHT);
  });
  for (const [x, z] of [
    [-167.6, -15.4],
    [-163, -5.6],
    [-157.6, 2.6],
  ])
    pool(m, [x, lift(x, z), z], 9, "#ffd29a", 0.7);
}

/** Paving round the house and green between the lanes. */
function ground(m: Street) {
  drape(m, ISLAND, lift, TERRACE, { step: 6 });
  edge(m, ISLAND, groundAt, [0.28, -0.05, 0.2], KERB, true);
  // A lawn with two bands of low hedge under the palms.
  drape(m, MEDIAN, behindKerb, turf, { step: 6 });
  edge(m, MEDIAN, groundAt, [0.28, -0.05, 0.24], KERB, true);
  const middle: Vec[] = [
    [-180.2, 0, -63.4],
    [-179.1, 0, -53.4],
    [-177.1, 0, -44],
    [-173.9, 0, -33.4],
  ];
  const row = smooth(
    middle.map(([x, , z]): Point => [x, z]),
    4,
  );
  edge(m, beside(row, 1.9), behindKerb, [1.1, 0, 0.5], FRESH);
  edge(m, beside(row, -1.9), behindKerb, [1.1, 0, 0.5], FRESH);
  bush(m, SLIVER, behindKerb, 0.35, COVER, 4);
  edge(m, SLIVER, groundAt, [0.26, -0.05, 0.24], KERB, true);
}

/** Gate house and islands in world metres. */
export function gate(m: Street) {
  house(m);
  ground(m);
}
