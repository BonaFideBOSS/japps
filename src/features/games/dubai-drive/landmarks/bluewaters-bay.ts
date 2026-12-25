// The two towers of Bluewaters Bay at the bridge to the island as they stand in
// December 2026: raw concrete, floor over floor open to the wind, white columns, a
// band of dark nets and hoists. After photographs from the street; the
// number of floors, 53 and 44, after the plans that the builder shows. The back
// and the second tower follow what the pictures show of the first.
import { facade, metal, paint } from "./coat";
import { count } from "./kg-kit";
import type { Point } from "./kit";
import { near, rod, Street } from "./street-kit";

const SITE: Point = [-13600, 13200];
const AT: Point = [-1562, 535];
const FLOOR = 3.45;
/** Floors begin above a podium that is as raw as they are. */
const FOOT = 11;
const [LONG, DEEP] = [58, 22];

const RAW = paint("#b3aa99", 0.06);
const CAST = paint("#cfc4ae", 0.08);
const WHITE = paint("#dedcd5", 0.1);
const SHADE = paint("#4a4844", 0.03);
const NET = paint("#34373a", 0.03);
const RUST = paint("#8a4a36", 0.05);
const YELLOW = metal("#c79a35", 0.06);
const ROOMS = facade("#a9a498", "#23262a", {
  pane: 3.1,
  storey: FLOOR,
  band: 0.1,
  pier: 0.34,
  depth: 0.9,
});

/** A mast or jib of three chords with zigzag struts. */
function lattice(
  m: Street,
  [x0, y0, z0]: [number, number, number],
  [x1, y1, z1]: [number, number, number],
  wide: number,
  look = YELLOW,
) {
  const up = Math.abs(y1 - y0) > Math.hypot(x1 - x0, z1 - z0);
  const chord = (u: number, v: number): [number, number, number][] =>
    up
      ? [
          [x0 + u, y0, z0 + v],
          [x1 + u, y1, z1 + v],
        ]
      : [
          [x0, y0 + u, z0 + v],
          [x1, y1 + u, z1 + v],
        ];
  const w = wide / 2;
  for (const [u, v] of [
    [-w, -w],
    [w, -w],
    [w, w],
    [-w, w],
  ])
    rod(m, chord(u, v), 0.09, look, 4);
  const long = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
  const n = Math.round(long / (wide * 1.6));
  for (const v of [-w, w]) {
    const line = count(0, n).map((k): [number, number, number] => {
      const t = k / n;
      const u = k % 2 ? w : -w;
      return up
        ? [x0 + (x1 - x0) * t + u, y0 + (y1 - y0) * t, z0 + v]
        : [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + u, z0 + (z1 - z0) * t + v];
    });
    rod(m, line, 0.06, look, 3);
  }
}

function tower(m: Street, floors: number, netted: number) {
  const top = FOOT + FLOOR * floors;
  const [w, d] = [LONG / 2, DEEP / 2];
  const block = (
    [x0, x1]: Point,
    [z0, z1]: Point,
    [y0, y1]: Point,
    look = RAW,
  ) =>
    m.box(
      [(x0 + x1) / 2, y0, (z0 + z1) / 2],
      [x1 - x0, y1 - y0, z1 - z0],
      look,
    );
  // Rooms without glass behind the columns, and the ends of the slabs before them.
  for (const [x0, x1, z, e] of [
    [-w + 9, w - 7, d - 1.6, 1],
    [-w + 9, w - 7, -d + 1.6, -1],
  ])
    m.sheet(
      1,
      1,
      (u, v) => [
        e > 0 ? x0 + (x1 - x0) * u : x1 - (x1 - x0) * u,
        FOOT + (top - FOOT) * v,
        z,
      ],
      ROOMS,
      [x1 - x0, top - FOOT],
    );
  block([-w + 9, w - 7], [-d + 1.7, d - 1.7], [FOOT, top - 0.2], SHADE);
  for (const j of count(0, floors))
    m.box(
      [0, FOOT + FLOOR * j - 0.24, 0],
      [LONG, 0.24, DEEP],
      j % 9 === 4 ? CAST : RAW,
    );
  for (const z of [-d + 0.5, d - 0.5]) {
    for (const x of [-20, -14.5, -9, -2.5, 1.5, 8, 12, 18, 21.5])
      block(
        [x - 0.55, x + 0.55],
        [z - 0.35, z + 0.35],
        [FOOT, top - 1.5],
        WHITE,
      );
    for (const x of [-26, 26.5])
      block([x - 0.4, x + 0.4], [z - 0.4, z + 0.4], [FOOT, top - 4], CAST);
  }
  // Walls of the stairs and lifts: the higher part of it stands alone.
  block([-w - 0.2, -w + 9], [-d + 3, d - 5], [FOOT, top + 4], CAST);
  block([-w - 0.35, -w + 5], [-d + 4, d - 9], [FOOT, top - 14], WHITE);
  block([-9, 9], [-5, 5], [top, top + 8.5], CAST);
  for (const x of [-8.5, 0, 8.5])
    for (const z of [-4.8, 4.8])
      rod(m, [x, top + 8, z, x, top + 11, z], 0.12, RUST, 4);
  // A band of nets round the floor for the machines.
  const [n0, n1] = [FOOT + FLOOR * netted, FOOT + FLOOR * (netted + 3)];
  m.tower(
    [n0, n1].map((y) => ({
      y,
      p: [
        [-w + 8, d + 0.3],
        [w + 0.3, d + 0.3],
        [w + 0.3, -d - 0.3],
        [-w + 8, -d - 0.3],
      ] as Point[],
    })),
    NET,
    null,
  );
  // Hoists for people and stone climb on two sides.
  for (const [x, z] of [
    [-w + 11, d + 1.4],
    [w - 9, -d - 1.4],
  ]) {
    lattice(m, [x, 0, z], [x, top + 3, z], 1.6, RUST);
    m.fine = true;
    for (const j of count(1, floors))
      m.box(
        [x + 2, FOOT + FLOOR * j, z - Math.sign(z) * 0.4],
        [2.4, 1.3, 1.4],
        RUST,
      );
    m.fine = false;
  }
  near(m, () => {
    for (const j of count(1, floors))
      for (const z of [-d, d])
        rod(
          m,
          [-w, FOOT + FLOOR * j + 1.05, z, w, FOOT + FLOOR * j + 1.05, z],
          0.03,
          RUST,
          3,
        );
  });
}

function site() {
  const m = new Street(300, 1600);
  const local = ([x, z]: Point): Point => [x - AT[0], z - AT[1]];
  // The long side of both towers runs from the north to the south-south-west.
  const turn = Math.atan2(-0.918, -0.397);
  for (const [spot, floors, net] of [
    [[-1565, 476], 53, 24],
    [[-1562, 598], 44, 21],
  ] as [Point, number, number][]) {
    const [x, z] = local(spot);
    m.at(x, 0, z, turn, () => {
      tower(m, floors, net);
      // Raw podium.
      for (const y of [0, 5.4, 10.6])
        m.box([0, y - 0.4, 0], [LONG + 18, 0.5, DEEP + 24], RAW);
      for (const px of [-36, -24, -12, 0, 12, 24, 36])
        for (const pz of [-21, -11, 11, 21])
          m.box([px, -1, pz], [0.9, 11.4, 0.9], CAST);
    });
  }
  // White hoarding round the site.
  const fence: Point[] = [
    [-1520, 398],
    [-1505, 470],
    [-1512, 560],
    [-1528, 640],
    [-1552, 682],
  ];
  const line = fence.map(local);
  for (let i = 1; i < line.length; i++) {
    const [[ax, az], [bx, bz]] = [line[i - 1], line[i]];
    m.box(
      [(ax + bx) / 2, 0, (az + bz) / 2],
      [Math.hypot(bx - ax, bz - az), 2.6, 0.1],
      WHITE,
      Math.atan2(az - bz, bx - ax),
    );
  }
  return m.build();
}

export const bluewatersBay = {
  name: "Bluewaters Bay under construction",
  at: [SITE[0] + AT[0], SITE[1] + AT[1]] as Point,
  build: site,
};
