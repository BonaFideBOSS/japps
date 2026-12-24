// Tiled eaves of The Ritz-Carlton: the map draws its sand-coloured walls, this
// adds the shallow red roofs that run round every wing (photo MARINA-055 and a
// picture of its garden). Outlines are mapped.
import { Model, paint, stone, type Vec } from "./coat";
import { along, outward, PLAN } from "./jbr-kit";
import type { Point } from "./kit";

const MIDDLE: Point = [-200, -520];
export const RITZ: Point = [MIDDLE[0] + PLAN[0], MIDDLE[1] + PLAN[1]];

/** Height of the walls and outline of the hotel and of its newer wing. */
// biome-ignore format: tables of places
const WINGS: [number, Point[]][] = [
  [20.5, [[-35.3,40.8],[-59.4,68.2],[-54.9,72.1],[-50.8,75.7],[-12.6,32.1],[-15.6,29.5],[3.3,7.8],[7.1,11.2],[10.3,7.6],[11.9,5.7],[18.9,11.7],[23.3,6.6],[15.0,-0.5],[10.2,-4.6],[29.9,-27.4],[34.2,-23.7],[38.8,-29.0],[51.4,-30.5],[57.7,-24.7],[52.8,-19.4],[60.1,-12.8],[67.6,-21.0],[85.3,-5.0],[138.6,-63.0],[109.8,-89.2],[116.5,-96.5],[110.8,-101.7],[101.3,-91.4],[101.4,-102.9],[78.5,-133.1],[56.7,-124.3],[68.2,-108.6],[72.8,-112.0],[83.3,-97.6],[83.4,-91.2],[47.4,-49.3],[40.9,-47.5],[25.4,-57.4],[28.5,-62.3],[11.3,-73.4],[-4.0,-49.9],[-0.2,-47.8],[-4.0,-43.4],[-5.8,-45.0],[-18.2,-30.7],[-16.2,-29.1],[-18.5,-26.5],[-20.4,-24.3],[-17.8,-22.0],[-23.2,-15.8],[-30.0,-21.6],[-58.1,10.5],[-42.1,24.3],[-44.9,27.5],[-35.9,35.3],[-38.3,38.2]]],
  [20, [[-128.9,80.9],[-134.0,86.8],[-117.8,100.7],[-116.4,99.0],[-93.5,118.6],[-91.0,115.7],[-84.7,121.1],[-78.8,114.2],[-72.9,119.2],[-43.9,85.7],[-56.5,74.9],[-81.9,104.1],[-120.4,71.1]]],
];

export function ritzRoofs() {
  const m = new Model(500);
  const tiles = stone("#a85f45", 0.25);
  const plaster = paint("#d8b48a", 0.3);
  for (const [y, plan] of WINGS) {
    const ring = outward(plan);
    ring.forEach((a, i) => {
      along(m, a, ring[(i + 1) % ring.length], (l) => {
        if (l < 2.6) return;
        m.sheet(
          1,
          1,
          (u, v): Vec => [
            -0.9 + 1.5 * v + (l + 1.8 - 3 * v) * u,
            y - 0.25 + 2 * v,
            1 - 3.6 * v,
          ],
          tiles,
          [l, 4],
        );
        // Wall behind the ridge and a pale moulding under the eaves.
        m.box([l / 2, y, -2.75], [Math.max(l - 3, 0.6), 1.75, 0.3], plaster);
        m.box(
          [l / 2, y - 0.75, 0.2],
          [l + 0.4, 0.4, 0.5],
          paint("#efe6d4", 0.3),
        );
      });
    });
  }
  return m.build();
}
