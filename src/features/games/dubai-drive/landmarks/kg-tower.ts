// KG Tower at the southern entrance of Dubai Marina: cream slabs with visible
// joints, balconies with pointed prows at the corners, a round tower of blue
// glass bands towards the junction and a roof edge that turns up like a brim.
// Places are metres along (u) and across (v) the tower, see kg-kit.ts.
import { type Finish, facade, paint } from "./coat";
import { Faces } from "./jlt-kit";
import {
  at,
  balcony,
  count,
  floor,
  opening,
  Skin,
  STEEL,
  STOREY,
  slabs,
  WHITE,
} from "./kg-kit";
import { brims } from "./kg-tower-roof";
import { drum, roundTower } from "./kg-tower-round";
import type { Point } from "./kit";
import type { Street } from "./street-kit";
import { letters } from "./street-signs";

const CREAM = "#f1e7d5";
const SKIN = slabs(CREAM);
const SOFFIT = paint("#a39e98", 0.04);
const PAVING = paint("#b9afa2", 0.04);
/** Cream walls at the back of recessed balconies, always in shade. */
const INNER = paint("#d9cfc0", 0.12);
const PANE = "#3a4552";
const LOW = 5.4;
const TOP = 77.3;

/** Dark glazing behind balconies: panes between thin frames. */
const glazing = (pane: number, storey = STOREY / 2, tint = "#223349"): Finish =>
  facade("#3b4148", tint, { pane, storey, band: 0.035, pier: 0.05, depth: 0 });

/** Corners of the tower, right to left as seen from the pool. */
const N = at(0, 15);
const W = at(2.35, -4.85);
const S = at(55.9, -6.5);
const E = at(55.9, 2.6);
/** The tall pier with the letters towards the lane, and where white slabs end. */
const PIER = [
  [18.65, -4.85],
  [18.65, -5.73],
  [28.2, -5.73],
  [28.2, -4.85],
].map(([u, v]) => at(u, v));
export const FOOT = 4.76;
/** The far half of the side to the hotel follows an arc. */
const ARC = [
  [55.9, 2.6],
  [54.9, 4],
  [52.6, 7.2],
  [50.9, 9.1],
  [47.4, 11.7],
  [43.2, 13.2],
  [42, 13.45],
  [38.3, 13.9],
].map(([u, v]) => at(u, v));

function walls(m: Street) {
  const s = new Skin();
  // Towards the junction: the first pier overhangs the deck.
  s.wall(N, at(0, 8.05), 9.1, TOP, [0.33, 1.48, 2.73, 3.76, 4.75, 5.76, 6.29]);
  s.wall(at(5.3, 15), N, 9.1, TOP).wall(at(5.3, 10.5), at(5.3, 15), 9.1, TOP);
  s.walls(
    [at(1.4, 12.1), at(1.4, 15), N, at(0, 12.1), at(1.4, 12.1)],
    LOW,
    9.1,
  );
  // Second and third pier stand on the deck.
  for (const [u0, u1, v] of [
    [18.6, 22.8, 14.4],
    [31.5, 38.3, 13.9],
  ])
    s.walls([at(u1, 9), at(u1, v), at(u0, v), at(u0, 9)], LOW, 61.4);
  // Wall with the round window under the roof, and what stands back beside it.
  s.walls([at(33.2, 8), at(33.2, 13.8), at(22.9, 13.95), at(22.9, 8)], 61, TOP);
  // The corner towards Sheikh Zayed Road, and the arc beside it.
  s.wall(S, E, LOW, TOP);
  s.wall(ARC[0], ARC[1], LOW, 61.4).wall(ARC[2], ARC[3], LOW, 61.4);
  s.walls([ARC[1], at(53.2, 2.4)], LOW, 61.4);
  s.walls([at(50.9, 5.4), ARC[2]], LOW, 61.4);
  s.walls([ARC[3], at(49, 7)], LOW, 61.4);
  s.walls([E, at(54, 3.4)], 61, TOP).walls(
    [at(50.6, 5.6), at(47, 7.4)],
    61,
    TOP,
  );
  // Side to the flyover: a pier, a slab that stands out, and the far part.
  s.walls([at(2.35, -0.6), W], LOW, TOP);
  s.wall(W, at(10.4, -4.85), FOOT, TOP);
  s.wall(at(10.4, -4.85), PIER[0], FOOT, 75.5).walls(PIER, FOOT, 78.7);
  s.wall(at(33.7, -4.85), at(35.5, -4.85), FOOT, 76.5);
  s.walls([at(35.5, -4.85), at(35.5, -6.5), S], FOOT, 77.8);
  s.into(m, SKIN);
  // Behind the balconies: glass, and cream walls between the flats.
  const g = new Skin();
  const dark = (a: Point, b: Point, y0: number, y1: number, k: number) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(Math.round(l / 1.15), 1);
    g.hole(a, b, [0, l], [y0, y1], k, [l / n, STOREY / 2], 0);
  };
  dark(at(14.6, 10.9), at(5.3, 10.9), LOW, 64, 0);
  dark(at(18, 9.4), at(5.3, 9.4), 68.6, 76.9, 7);
  dark(at(18, 14.3), at(5.3, 14.5), 65.3, 67.15, 40);
  dark(at(50.9, 6.6), at(42.5, 11), LOW, 61.4, 12);
  dark(at(29, 9.6), at(22.8, 9.6), LOW, 61.4, 3);
  dark(at(53.2, 2.2), at(50.9, 4.6), LOW, 76.5, 5);
  dark(at(47, 7.3), at(39, 8.2), 61, 76.8, 21);
  dark(at(5.85, -4.87), at(7.4, -4.87), 5.9, 62, 2);
  dark(at(8.1, -4.87), at(12.8, -4.87), 62, 74.9, 9);
  dark(at(15.2, -4.87), at(16.75, -4.87), 5.12, 62.5, 4);
  dark(at(28.2, -4.85), at(33.7, -4.85), 6, 76.5, 30);
  dark(at(39.3, -6.52), at(44.6, -6.52), 65.9, 74.7, 14);
  g.into(m, glazing(1.15));
  const f = new Faces();
  const plain = (path: Point[], y0: number, y1: number) => f.band(path, y0, y1);
  plain([at(18.6, 10.9), at(14.6, 10.9)], LOW, 64);
  plain([at(31.5, 9.6), at(29, 9.6)], LOW, 61.4);
  plain([at(42.5, 11), at(38.3, 9.4)], LOW, 61.4);
  plain([at(39, 8.2), at(33.2, 8.4)], 61, 76.9);
  plain([at(22.9, 9.4), at(18, 9.4)], 64, 76.9);
  // The open storey on the deck, and its ceiling.
  plain([at(5.3, 8.6), at(1.4, 8.6), at(1.4, 5), at(0, 5)], LOW, 9.1);
  f.into(m, INNER);
  const down = new Faces();
  down.slab([at(5.3, 8.6), at(5.3, 15), N, at(0, 5)], 9.1, 9.11);
  down.slab([at(22.9, 8), at(22.9, 15), at(5.3, 15), at(5.3, 8)], 76.85, 76.9);
  down.into(m, SOFFIT);
  m.box([9, LOW, -14], [0.42, 9.1 - LOW, 0.42], WHITE);
}

/** Every opening in the slabs, with the sizes they share. */
function windows(m: Street) {
  let n = 0;
  const set = (
    size: Point,
    [a, b]: [Point, Point],
    xs: number[],
    floors: number[],
    sill: number,
    glass = PANE,
  ) => {
    const s = new Skin();
    for (const k of floors)
      for (const x of xs) {
        const y = floor(k) + sill;
        s.hole(a, b, [x, x + size[0]], [y, y + size[1]], n++, size);
      }
    s.into(m, opening(size[0], size[1], glass));
  };
  const nw: [Point, Point] = [N, at(0, 8)];
  const low = count(2, 15);
  set([0.55, 1], nw, [5.75], count(1, 16), 1.42);
  set([3.2, 2.3], [at(5.3, 15), N], [1.1], [17, 18, 19], 0.5, "#46566c");
  set([1.55, 1.3], [at(22.8, 14.4), at(18.6, 14.4)], [0.6], low, 1);
  set([1.55, 1.3], [at(38.3, 13.9), at(31.5, 13.9)], [1.2], low, 1);
  set([2, 1.45], [at(33.2, 13.8), at(22.9, 13.95)], [1.6, 6], [17], 0.9);
  const sw = (u0: number, u1: number, v: number): [Point, Point] => [
    at(u0, v),
    at(u1, v),
  ];
  set([1.95, 1.4], sw(2.35, 10, -4.85), [1.2], count(1, 18), 0.95);
  set([0.55, 1.15], sw(10, 18, -4.85), [3.6], count(1, 18), -0.52);
  set([0.5, 1.4], sw(33.7, 35.5, -4.85), [0.3], count(2, 18), 1.05);
  const far = sw(35.5, 55.9, -6.5);
  set([0.45, 1.05], far, [0.8, 11.6], count(1, 19), 1.2);
  set([1.15, 1.4], far, [2.6, 6.8], count(1, 16), 0.95);
  set([2.1, 1.5], far, [14.1], count(1, 19), 0.9);
  const se: [Point, Point] = [S, E];
  set([0.45, 1.05], se, [4.65], count(2, 19), 1.2);
  set([1.5, 1.4], se, [5.65], count(2, 19), 0.95);
  // Doors with white frames onto the balconies.
  const doors: [[Point, Point], number, number[]][] = [
    [[at(5.3, 15), N], 2.7, count(4, 16)],
    [nw, 2.75, [2, 3, 17, 18, 19]],
    [se, 0.6, count(2, 19)],
  ];
  for (const [wall, x, floors] of doors) {
    set([1.95, 2.7], wall, [x], floors, 0.02, "#26364a");
    m.fine = true;
    const [a, b] = wall;
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    for (const k of floors)
      m.at(a[0], floor(k), a[1], turn, () => {
        for (const [q, w, h, y] of [
          [x + 1.15, 0.08, 2.35, 0.05],
          [x + 1.87, 0.08, 2.35, 0.05],
          [x + 1.51, 0.8, 0.08, 2.32],
          [x + 1.51, 0.8, 0.1, 0.05],
        ])
          m.box([q, y, 0.05], [w, h, 0.06], WHITE);
      });
    m.fine = false;
  }
  // The round window over the corner of the pool, white bars across it.
  const [cu, cy, r] = [28.2, 72.2, 3.6];
  const v = 13.88;
  m.sheet(
    36,
    1,
    (s, t) => {
      const q = -s * Math.PI * 2;
      return [cu + Math.cos(q) * r * t, cy + Math.sin(q) * r * t, -v - 0.04];
    },
    glazing(1.2, 3, "#3a4656"),
  );
  for (const y of [-0.9, 0, 0.9]) {
    const w = 2 * Math.sqrt(r * r - y * y) + 0.3;
    m.box([cu, cy + y - 0.06, -v - 0.08], [w, 0.12, 0.08], WHITE);
  }
  m.bar(
    Array.from({ length: 37 }, (_, i) => {
      const q = (i / 36) * Math.PI * 2;
      return [cu + Math.cos(q) * r, cy + Math.sin(q) * r, -v - 0.05];
    }),
    0.07,
    WHITE,
    4,
  );
}

const half = (u: number, v: number, r: number, n = 10): Point[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * Math.PI;
    return at(u + Math.cos(t) * r, v + Math.max(Math.sin(t) * r, 0));
  });

function balconies(m: Street) {
  const parts: [Skin, Faces, Faces] = [new Skin(), new Faces(), new Faces()];
  const [front, flat, rails] = parts;
  const put = (floors: number[], path: Point[], look = {}) => {
    for (const k of floors) balcony(m, parts, path, floor(k), look);
  };
  const beam = (path: Point[], y0: number, y1: number) => {
    front.sides(path, y0, y1);
    flat.slab(path, y0, y0, true, y1);
  };
  const path = (...p: Point[]) => p.map(([u, v]) => at(u, v));
  // Pointed prows at three corners.
  put(
    count(4, 16),
    path([3.2, 15], [3.2, 15.82], [-1.4, 16.85], [-1.5, 13.2], [0, 13.2]),
  );
  const west = path([-0.45, -0.9], [-0.5, -3.1], [2.35, -3.75]);
  put(count(2, 19), west);
  beam(west, 74.7, TOP);
  put(
    count(2, 19),
    path([55.9, -6.4], [61, -6.95], [57.5, -2.2], [55.9, -2.2]),
  );
  const box = (v0: number, v1: number) =>
    path([0, v1], [-1.55, v1], [-1.55, v0], [0, v0]);
  put([17, 18, 19], box(9.65, 12.35));
  put([2, 3], box(9.85, 12.45));
  // The groove: round ones before the glass, flat ones beside them.
  put([2, ...count(4, 16), 19], half(10.1, 13.6, 1.95));
  put(count(4, 16), path([18.6, 11], [18.6, 13.75], [12.4, 13.75], [12.4, 11]));
  put([3], path([18.6, 11], [18.6, 14.4], [5.3, 15], [5.3, 11]));
  // A window band closes the groove below the terrace under the roof.
  const ribbon = path([18, 10], [18, 14.5], [5.3, 14.7], [5.3, 10]);
  beam(ribbon, 64.1, 65.35);
  beam(ribbon, 67.1, 68.7);
  put([18], path([18, 10], [18, 14.6], [5.3, 14.8], [5.3, 10]), {
    low: 0,
    high: 0.35,
  });
  // Between the second and the third pier.
  put(
    count(2, 15),
    path([31.4, 10], [31.4, 12.4], [28.4, 12.4], [28.4, 13.3], [22.9, 13.3]),
  );
  // Long ones on the arc, single ones beside it.
  const swell = ARC.slice(3, 6).map(([x, z]): Point => [x + 0.35, z - 0.75]);
  put(count(2, 15), [ARC[3], ...swell, [43, -14.1], ARC[7]]);
  put(count(2, 15), path([54.6, 4.4], [55.5, 5.1], [53.4, 8], [52.7, 7]));
  put([16, 17, 18, 19], path([53.6, 3.4], [54.6, 4.6], [52, 7], [51, 5.6]));
  for (const u of [35.4, 39.4, 42.9])
    put([17, 18, 19], path([u + 3, 8.4], [u + 3, 10], [u, 10.2], [u, 8.4]));
  // Side to the flyover.
  put(
    count(2, 15),
    path([8.4, -4.85], [8.4, -5.95], [13.2, -5.95], [13.2, -4.85]),
  );
  put([17, 18], path([15.9, -4.85], [15.9, -5.7], [18.65, -5.7]));
  put([16, 17, 18], path([28.2, -5.7], [35.5, -5.7]), { low: 1.1 });
  const back = new Faces();
  for (const k of count(2, 15))
    back.band(
      [at(9.1, -4.88), at(13.1, -4.88)],
      floor(k) + 0.2,
      floor(k) + 2.7,
    );
  back.into(m, INNER);
  front.into(m, SKIN);
  flat.into(m, PAVING, SOFFIT);
  m.fine = true;
  rails.into(m, STEEL);
  m.fine = false;
}

export function kgTower(m: Street) {
  walls(m);
  windows(m);
  balconies(m);
  roundTower(m, SKIN);
  drum(m);
  brims(m);
  // Blue letters on the pier: the name upright, and once more below it.
  const blue = { color: "#4a679c", weight: 800, deep: 0.08 };
  const z = 5.75;
  for (const [i, c] of [..."TOWER"].entries())
    letters(m, c, [20.9, 24.1 - i * 1.41, z], 0, { ...blue, high: 0.95 });
  letters(m, "K", [20.9, 15.75, z], 0, { ...blue, high: 1.05 });
  letters(m, "TOWER", [21.95, 14, z], 0, { ...blue, high: 0.75, wide: 5.6 });
}
