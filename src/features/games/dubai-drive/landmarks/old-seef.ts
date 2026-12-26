// Where the road from Al Fahidi meets Al Seef: the heritage hotel with its
// coffee house, the houses at the creek, broad steps down to the water and the
// flower bed of the roundabout. al-seef.ts has the lanes behind.
import type * as THREE from "three";
import { goods, oval, paint, type Vec, weave } from "./coat";
import type { Point } from "./kit";
import { clipped, flags } from "./marina-walk-skin";
import { FLOOR, Quarter, wallOf } from "./old-fahidi";
import { DARK, POLE, slab, tub } from "./old-kit";
import { bed, plaster } from "./old-skin";

const CRACKED = plaster("#ae9d83", { rough: 1 });
const PAVE = flags("#c9bda5", "#9d917b", 1.8, 0.9, 0.25);

/** Roof of branches on rough poles, `long` along x. */
function branches(
  q: Quarter,
  x: number,
  z: number,
  turn: number,
  long: number,
  deep: number,
) {
  const { m } = q;
  const [a, b] = q.p(x, z);
  m.at(a, 0, b, turn, () => {
    m.sheet(
      1,
      1,
      (u, v): Vec => [(u - 0.5) * long, 3.2 - v * 0.25, (v - 0.5) * deep],
      weave("#8d7355", "#4b3a28", 0.18, 0.4),
      [long, deep],
    );
    const n = Math.max(Math.round(long / 3.4), 1);
    for (let i = 0; i <= n; i++)
      for (const s of [-1, 1])
        m.bar(
          [
            [(i / n - 0.5) * (long - 0.4), 0, s * (deep / 2 - 0.2)],
            [(i / n - 0.5) * (long - 0.4) + 0.08, 3.1, s * (deep / 2 - 0.2)],
          ],
          0.1,
          POLE,
          5,
        );
  });
}

export function seefCorner() {
  const q = new Quarter([228, -120], 240);
  const { m } = q;
  q.houses(["seefHotel", "seefNorth", "seefWater"]);
  q.ground(
    // biome-ignore format: a table of corners
    [[199.5,-108.4],[194,-131],[190,-133],[192,-150],[204.6,-157],[210.8,-163.4],[206,-142],[222,-138],[232,-139],[244,-143],[244,-136],[222,-131],[218.4,-104.4]],
    FLOOR,
    PAVE,
  );
  const front = wallOf("seefHotel", 5);
  q.write("seef", front, [5.2, 4.5, 0.06], 6.4, 1);
  // Coffee house: three bays between short piers.
  q.before(...front, () => {
    m.box([16.4, 3.4, 0.9], [8.2, 1.7, 1.9], CRACKED);
    for (const x of [12.6, 15.1, 17.7, 20.2])
      m.box([x, 0, 1.4], [0.7, 3.5, 0.8], CRACKED);
    slab(m, 12.6, 20.2, 0.2, 3.4, 0.04, DARK);
    m.fine = true;
    for (const x of [13.8, 16.4, 19]) {
      slab(
        m,
        x - 0.8,
        x + 0.8,
        0.3,
        2.7,
        0.08,
        goods("#4a2c1c", "#c08a4a", 0.5, 0.6, 0.3, 0.7),
      );
      for (const s of [-1, 1])
        m.box([x + s * 0.75, 3, 1.4], [0.5, 0.45, 0.7], CRACKED);
    }
    tub(m, 11.6, 0.7, 0.4, 0.7, paint("#a4592f", 0.3), clipped("#6b8a3c"), 0.9);
    m.fine = false;
  });
  q.write("cafe", front, [16.4, 4.5, 1.9], 4.4, 0.7);
  branches(q, 204, -138.6, -0.25, 7, 4);
  branches(q, 226, -101.4, 0.27, 12, 4.4);
  // Rough posts with two logs between them along the edge of the water.
  const edge: Point[] = [
    [242.6, -167.2],
    [236.6, -166.2],
    [222.6, -167.2],
    [211.6, -166.6],
    [207.4, -165.6],
    [205, -157],
  ];
  for (let i = 0; i + 1 < edge.length; i++)
    q.before(edge[i], edge[i + 1], (long) => {
      m.box([long / 2, -1.6, 0], [long, 2.2, 0.55], CRACKED);
      const n = Math.max(Math.round(long / 2.7), 1);
      for (let k = 0; k <= n; k++)
        m.box([(long * k) / n, 0, 0], [0.62, 1.4, 0.62], CRACKED);
      m.fine = true;
      for (const y of [0.82, 1.15])
        m.bar(
          [
            [0, y, 0],
            [long, y, 0],
          ],
          0.07,
          POLE,
          5,
        );
      m.fine = false;
    });
  // Petunias round the grass of the roundabout, within its kerb.
  const [cx, cz] = q.p(231, -48);
  const ring = (r: number, y: number) => ({
    y,
    p: oval(r, r, 26).map(([x, z]): Point => [x + cx, z + cz]),
  });
  m.tower(
    [ring(10.4, 0.1), ring(10.2, 0.45), ring(8.4, 0.45), ring(8.2, 0.1)],
    bed("#44682c", "#b8309c", 0.66),
    null,
  );
  return q.build();
}

export const seef: [string, () => THREE.Group, Point][] = [
  ["Al Seef at the roundabout", seefCorner, new Quarter([228, -120]).at],
];
