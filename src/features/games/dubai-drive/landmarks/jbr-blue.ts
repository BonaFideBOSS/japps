// Apartment houses on Bluewaters Island: white frames round dark glass, wide
// thin roofs and a base of sand-coloured stone, after pictures of their
// architects. Outlines and storeys are mapped.
import { facade, grow, lamp, Model, metal, paint, stone } from "./coat";
import { along, outward, PLAN, windows } from "./jbr-kit";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";

/** Middle of the houses in metres of the plan. */
const ISLAND: Point = [-1840, -60];
export const BLUE_HOUSES: Point = [ISLAND[0] + PLAN[0], ISLAND[1] + PLAN[1]];

/** Storeys and outline of each house. */
// biome-ignore format: a table of places
const HOUSES: [number, Point[]][] = [
  [13, [[184.5, 121.8], [182.0, 121.6], [180.3, 154.9], [193.7, 155.6], [193.5, 159.8], [202.1, 160.2], [205.2, 98.4], [195.9, 98.0], [195.8, 100.3], [185.5, 99.8]]],
  [15, [[149.7, 43.9], [142.1, 47.7], [146.2, 55.8], [148.4, 54.7], [169.0, 95.2], [179.7, 89.8], [181.4, 93.2], [187.3, 90.2], [158.2, 32.7], [146.9, 38.4]]],
  [8, [[-182.9, -122.9], [-192.2, -120.9], [-184.1, -84.0], [-186.1, -81.8], [-150.4, -49.0], [-141.5, -58.6], [-144.3, -61.2], [-137.7, -68.4], [-162.2, -91.0], [-170.4, -128.0], [-183.4, -125.2]]],
  [9, [[-43.7, -136.0], [-54.8, -135.6], [-53.3, -99.1], [-55.8, -97.1], [-25.4, -58.0], [-14.3, -66.5], [-17.0, -70.1], [-9.6, -75.8], [-30.1, -102.2], [-31.5, -138.2], [-43.8, -137.7]]],
  [9, [[128.4, -359.8], [96.2, -402.9], [80.7, -392.6], [100.6, -366.1], [78.2, -345.0], [58.9, -322.1], [30.8, -340.9], [21.3, -325.0], [65.4, -296.0], [78.5, -316.0], [94.0, -332.0], [110.2, -347.8]]],
  [8, [[54.1, -264.7], [4.1, -285.2], [-3.8, -268.4], [26.9, -255.8], [18.7, -226.3], [14.0, -196.7], [-19.8, -198.5], [-19.7, -180.0], [33.0, -177.7], [33.9, -201.5], [38.9, -223.2], [44.7, -245.1]]],
  [13, [[6.0, -133.3], [-2.0, -130.9], [13.8, -78.5], [27.2, -82.5], [28.1, -79.5], [35.7, -81.7], [18.2, -139.5], [5.3, -135.6]]],
  [15, [[136.4, 38.9], [145.1, 26.9], [91.4, -11.8], [81.7, 1.7], [84.7, 3.8], [77.4, 13.8], [124.8, 47.9], [133.0, 36.5]]],
  [9, [[91.5, 71.4], [83.9, 77.2], [109.7, 110.8], [113.5, 182.5], [125.4, 181.8], [125.2, 177.8], [134.4, 177.3], [130.2, 99.6], [100.4, 60.7], [89.6, 69.0]]],
  [9, [[69.1, 124.3], [65.7, 44.7], [34.1, 3.9], [21.4, 13.7], [24.1, 17.2], [17.5, 22.2], [42.4, 54.5], [45.6, 128.9], [59.7, 128.3], [59.5, 124.7]]],
  [9, [[0.7, -12.7], [-32.1, -54.6], [-41.7, -47.2], [-39.0, -43.7], [-49.3, -35.8], [-19.4, 2.5], [-22.9, 2.7], [-20.0, 68.6], [-9.1, 68.1], [-9.3, 63.3], [4.0, 62.7]]],
  [8, [[-66.0, -84.7], [-108.1, -136.7], [-118.1, -128.7], [-116.1, -126.3], [-125.2, -119.0], [-87.0, -71.8], [-88.9, -71.7], [-86.0, -1.3], [-72.8, -1.9], [-73.0, -6.0], [-62.8, -6.4]]],
];

export function blueHouses() {
  const m = new Model(500);
  const white = paint("#e9e9e6", 0.35);
  const rooms = facade("#e4e4e0", "#33454d", {
    pane: 3.4,
    storey: 3.6,
    band: 0.1,
    pier: 0.05,
    depth: 1.3,
  });
  const louvre = facade("#3d4145", "#24282b", {
    pane: 6,
    storey: 0.5,
    band: 0.4,
    pier: 0.02,
    depth: 0.15,
  });
  const base = facade("#cbb796", "#46545a", {
    pane: 4.2,
    storey: 3.6,
    band: 0.24,
    pier: 0.35,
    depth: 0.6,
  });
  for (const [floors, plan] of HOUSES) {
    const ring = outward(plan);
    const top = 7.2 + (floors - 2) * 3.6;
    m.solid(grow(ring, 0.5), -1, 7.2, base, stone("#cdbb9d", 0.3));
    m.solid(ring, 7.2, top, rooms, white);
    m.solid(grow(ring, -0.6), top, top + 3, louvre, white);
    m.solid(grow(ring, 1.9), top + 3, top + 3.45, white, white);
    m.plate({ y: top + 3, p: grow(ring, 1.9) }, white);
    // Golden light under the roof and over the base draws the houses at night.
    for (const [y, out] of [
      [top + 2.7, 0.9],
      [7.3, 0.62],
    ])
      m.tower(
        [
          { y, p: grow(ring, out) },
          { y: y + 0.2, p: grow(ring, out) },
        ],
        lamp("#ffc070", 0.9),
        null,
      );
    ring.forEach((a, i) => {
      along(m, a, ring[(i + 1) % ring.length], (l) => {
        if (l < 4) return;
        if (l < 13) {
          // Short ends are white walls with one column of balconies.
          windows(m, [0, l], [7.2, top], 0.06, [1, floors - 2], (b, s) =>
            facade("#e9e9e6", "#3a4a50", {
              pane: b,
              storey: s,
              band: 0.2,
              pier: 0.62,
              depth: 1.2,
            }),
          );
          return;
        }
        const n = Math.max(Math.round(l / 17), 1);
        const w = l / n;
        for (let k = 0; k < n; k++) {
          const [x0, x1] = [k * w + 1.2, (k + 1) * w - 1.2];
          for (const x of [x0, x1])
            m.box([x, 7.2, 0.6], [0.8, top - 7.2, 1.3], white);
          m.box([(x0 + x1) / 2, top - 0.8, 0.6], [x1 - x0, 0.8, 1.3], white);
          m.box([(x0 + x1) / 2, 7.2, 0.6], [x1 - x0, 0.6, 1.3], white);
        }
        m.fine = true;
        const f = new Faces();
        const rail = new Faces();
        for (let r = 1; r < floors - 2; r++)
          for (let k = 0; k < n; k++) {
            const y = 7.2 + r * 3.6;
            const line: Point[] = [
              [k * w + 1.6, 0],
              [k * w + 1.6, 1.1],
              [(k + 1) * w - 1.6, 1.1],
              [(k + 1) * w - 1.6, 0],
            ];
            f.slab(line, y - 0.1, y + 0.16, true);
            rail.band(line, y + 0.16, y + 1.1);
          }
        f.into(m, white);
        rail.into(m, metal("#9db4b8", 0.1));
        m.fine = false;
      });
    });
  }
  return m.build();
}
