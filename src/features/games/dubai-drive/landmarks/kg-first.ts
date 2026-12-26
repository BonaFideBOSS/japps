// The First Collection Marina, the blue hotel behind Rove: mirror glass in a pale
// frame that ends in an open crown of columns under a slab with square holes. x
// runs along its west side to the south, z out of it; heights and places from
// photographs of 25 December 2026, the crown's height from the plan's 139 m.
import { facade, metal, paint } from "./coat";
import { count } from "./kg-kit";
import type { Point } from "./kit";
import { Street } from "./street-kit";
import { letters } from "./street-signs";

export const FIRST: Point = [-14734.1, 14179.8];
export const FIRST_TURN = -1.8204;

const [LONG, DEEP, ROOF, TOP] = [48.6, 22, 124.6, 132];
const PALE = paint("#aaa7a1", 0.06);
const BLUE = facade("#b9cde2", "#5f8fcb", {
  pane: 1.5,
  storey: 1.62,
  band: 0.055,
  pier: 0.012,
  depth: 0,
});
const CREAM = paint("#dccfae", 0.08);
const DARK = paint("#23262b", 0.02);

export function firstCollection() {
  const m = new Street(200, 400);
  const plan: Point[] = [
    [0, 0],
    [LONG, 0],
    [LONG, -DEEP],
    [0, -DEEP],
  ];
  m.tower(
    [
      { y: 0, p: plan },
      { y: ROOF, p: plan },
    ],
    BLUE,
    PALE,
  );
  // Pale frame at the corners, along the roof and round the base.
  for (const [x, z] of plan) {
    const [a, b] = [Math.sign(LONG / 2 - x), Math.sign(-DEEP / 2 - z)];
    m.box([x, 0, z], [1.5, TOP, 1.5], DARK);
    m.box([x, 0, z], [0.95, TOP, 1.75], CREAM);
    m.box([x, 0, z], [1.75, TOP, 0.95], CREAM);
    m.box([x + a * 1.35, 0, z + b * 0.35], [1.1, TOP, 1.1], CREAM);
    m.box([x + a * 0.35, 0, z + b * 1.35], [1.1, TOP, 1.1], CREAM);
  }
  // One pale storey round the house at half its height.
  for (const [z, s] of [
    [0, 1],
    [-DEEP, -1],
  ])
    m.box([LONG / 2, 59.6, z + s * 0.06], [LONG, 1.5, 0.2], CREAM);
  for (const [x, s] of [
    [0, -1],
    [LONG, 1],
  ])
    m.box([x + s * 0.06, 59.6, -DEEP / 2], [0.2, 1.5, DEEP], CREAM);
  m.box(
    [LONG / 2, 0, -DEEP / 2],
    [LONG + 3, 9.5, DEEP + 3],
    paint("#8d8f92", 0.06),
  );
  m.box([LONG / 2, 9.5, -DEEP / 2], [LONG + 4, 0.6, DEEP + 4], PALE);
  // A dark recess below the top on both long sides.
  for (const [z, s] of [
    [0, 1],
    [-DEEP, -1],
  ]) {
    m.box([22, 107, z], [16, 5.5, 0.5], DARK);
    m.box([22, 106.7, z + s * 0.2], [16.6, 0.5, 0.7], PALE);
    m.box([22, 112.4, z + s * 0.1], [16.6, 0.3, 0.6], PALE);
    m.box([22, 107, z + s * 0.25], [0.35, 5.5, 0.3], PALE);
  }
  // The crown: columns, some bays crossed by struts, a slab with holes.
  const steel = metal("#9a9b9c", 0.04);
  const rim = (a: Point, b: Point, n: number, crossed: number[]) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    m.at(a[0], ROOF, a[1], turn, () => {
      const step = l / n;
      for (const i of count(0, n))
        m.box([i * step, 0, -0.5], [0.9, TOP - ROOF - 0.9, 0.9], PALE);
      for (const i of crossed)
        for (const s of [-1, 1])
          for (const k of count(0, 5))
            m.box(
              [
                (i + 0.5) * step + s * step * 0.4 * (k / 2.5 - 1),
                0.2 + k * 1.05,
                -0.5,
              ],
              [0.5, 1.15, 0.1],
              steel,
            );
      // Two beams and the ribs between them leave the square holes.
      for (const z of [-0.45, -4.4])
        m.box([l / 2, TOP - ROOF - 0.9, z], [l, 0.9, 1.1], PALE);
      const holes = Math.round(l / 4.4);
      for (const i of count(0, holes))
        m.box(
          [(i * l) / holes, TOP - ROOF - 0.88, -2.4],
          [2.2, 0.84, 3.2],
          PALE,
        );
    });
  };
  rim(plan[0], plan[1], 6, [1, 4]);
  rim(plan[1], plan[2], 3, [1]);
  rim(plan[2], plan[3], 6, [1, 4]);
  rim(plan[3], plan[0], 3, [1]);
  m.solid(
    [
      [6, -5],
      [LONG - 6, -5],
      [LONG - 6, -DEEP + 5],
      [6, -DEEP + 5],
    ],
    ROOF,
    ROOF + 3.4,
    paint("#a5a39e", 0.04),
    paint("#8f8d88", 0.04),
  );
  // North side: a dark board at the corner and the name beside it.
  m.at(0, 0, -DEEP / 2, -Math.PI / 2, () => {
    m.box([8.6, 108, 0.35], [6, 6, 0.4], paint("#141517", 0.05));
    letters(m, "THE FIRST COLLECTION", [-3.6, 111.4, 0.12], 0, {
      high: 1.1,
      color: "#eceae4",
      light: "front",
      deep: 0.12,
    });
  });
  return m.build();
}
