// The lattice funnels over the shopping lane of Bluewaters Island: white steel
// by day, red light in their bowls after sunset. Places and widths are mapped,
// heights are measured on pictures from the footbridge and from the lane.
import * as THREE from "three";
import { LIFT } from "./blue-kit";
import { lattice, washed } from "./blue-skin";
import { Model, type Vec } from "./coat";
import type { Point } from "./kit";
import { dress } from "./marina-walk-skin";

/** Middle of each funnel in world metres, and its radius as mapped. */
const FUNNELS: [number, number, number][] = [
  [-15155.7, 13112.2, 14.1],
  [-15148.2, 13160.4, 14.1],
  [-15131.1, 13201.6, 14.1],
  [-15124.3, 13292.4, 14.1],
  [-15152.1, 13137.6, 12.2],
  [-15114.8, 13169.6, 12.2],
  [-15159.9, 13207.9, 12.2],
  [-15149.7, 13264.4, 12.2],
  [-15127.2, 13367.2, 12.2],
  [-15137.1, 13174.7, 8.8],
  [-15163.5, 13180.6, 8.8],
  [-15137, 13228.2, 8.8],
  [-15135, 13273.7, 8.8],
  [-15117.7, 13330.1, 8.8],
  [-15131.1, 13401.1, 8.8],
];
/** Height of the rim above the ground for each of the three sizes. */
const RIM = new Map([
  [14.1, 25.6],
  [12.2, 22.6],
  [8.8, 17],
]);
const RED = "#ff2540";
const DEEP = LIFT + 0.6;

/** One funnel: tubes, a collar of hoops, slanting arms and a bowl of steel. */
function funnel(m: Model, veil: Model, [x, z, R]: Vec, turn: number) {
  const H = RIM.get(R) ?? 20;
  const deep = R * 0.5;
  const neck = H - deep;
  const foot = R * 0.15 + 0.8;
  const hole = R * 0.36;
  const steel = washed("#eceae8", "#ff8c9c", 1.2, {
    at: H,
    fall: 12,
    w: 9,
    h: 9,
  });
  const warm = washed("#e9e3e2", "#ff4a5c", 1.7, {
    at: H,
    fall: 12,
    w: 9,
    h: 9,
  });
  const at = (a: number, r: number, y: number): Vec => [
    x + Math.cos(a + turn) * r,
    y,
    z + Math.sin(a + turn) * r,
  ];
  /** Height of the bowl at a distance from the middle. */
  const bowl = (r: number) =>
    neck + deep * ((r - foot * 0.6) / (R - foot * 0.6)) ** 1.35;
  const round = (n: number, r: number, y: number) =>
    Array.from({ length: n + 1 }, (_, i) => at((i / n) * Math.PI * 2, r, y));
  const hoop: Point[] = [
    [-0.12, 0],
    [0.12, 0],
    [0.12, 0.3],
  ];
  // Tubes stand in a ring and lean outwards a little.
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    m.bar([at(a, foot * 0.92, -DEEP), at(a, foot, neck)], 0.38, steel, 9);
  }
  // Collar of hoops round their heads.
  for (let i = 0; i < 6; i++) {
    const [r, y] = [foot + 0.42 - (i % 2) * 0.12, neck + 0.5 - i * 0.6];
    m.run(round(16, r, y).reverse(), hoop, warm);
  }
  // Arms reach from the collar over the edge of the hole into the bowl.
  const arms = R > 10 ? 16 : 12;
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * Math.PI * 2;
    m.bar(
      [at(a, foot, neck - 0.2), at(a, R * 0.56, bowl(R * 0.56) - 0.12)],
      0.13,
      warm,
      4,
    );
  }
  m.run(
    round(32, R, H).reverse(),
    [
      [-0.14, -0.16],
      [0.14, -0.16],
      [0.14, 0.16],
      [-0.14, 0.16],
    ],
    warm,
  );
  m.run(round(24, hole, bowl(hole) - 0.15).reverse(), hoop, warm);
  // A few strong ribs wind outwards both ways; they also throw the shadow.
  const ribs = R > 10 ? 12 : 9;
  const curl = 1.1;
  for (let i = 0; i < ribs; i++)
    for (const s of [-1, 1]) {
      const a = (i / ribs) * Math.PI * 2;
      m.sheet(
        1,
        5,
        (u, v): Vec => {
          const r = hole + (R - hole) * v;
          return at(
            a + s * curl * v + ((u - 0.5) * 0.19) / r,
            r,
            bowl(r) - 0.03,
          );
        },
        warm,
      );
    }
  // The mesh between them, dense like lace, and a second layer inside.
  const cells = R > 13 ? 64 : R > 10 ? 56 : 40;
  const lace = lattice("#dcdadb", RED, 0.085, 1.15);
  const sheet = (
    r0: number,
    r1: number,
    lift: (v: number) => number,
    rows: number,
  ) =>
    veil.sheet(
      40,
      rows,
      (u, v): Vec => {
        const r = r0 + (r1 - r0) * v;
        return at(-u * Math.PI * 2, r, bowl(r) + lift(v));
      },
      lace,
      [cells, Math.round((r1 - r0) / 0.95)],
    );
  sheet(hole, R, () => 0, 5);
  sheet(hole, R * 0.66, (v) => 0.2 + v * R * 0.09, 2);
}

export const BLUEWATERS: Point = [-15140, 13240];

/** All fifteen funnels around BLUEWATERS. */
export function bluewatersFunnels() {
  const [m, veil] = [new Model(), new Model()];
  FUNNELS.forEach(([x, z, r], i) => {
    funnel(m, veil, [x - BLUEWATERS[0], z - BLUEWATERS[1], r], i * 0.37);
  });
  const group = dress(m.build());
  // One can look through the mesh, so it throws no shadow of a full bowl.
  for (const o of [...dress(veil.build()).children])
    if (o instanceof THREE.Mesh) {
      o.userData.ghost = true;
      group.add(o);
    }
  for (const o of group.children) o.position.y += LIFT;
  return group;
}
