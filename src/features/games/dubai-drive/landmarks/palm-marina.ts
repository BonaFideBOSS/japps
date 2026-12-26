import {
  dome,
  facade,
  grow,
  Model,
  metal,
  paint,
  rect,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { soffit } from "./palm-coast-kit";

/** Middle of each block in world metres and the way its broad front looks. */
export const MARINA_RESIDENCES: [number, number, number][] = [
  [-13896.7, 9354.2, 2.296],
  [-13959.8, 9248, 1.797],
  [-13957.6, 9121.5, 1.354],
  [-13808.9, 8943.2, 0.467],
  [-13689.5, 8918.5, -0.065],
  [-13577.1, 8957.5, -0.598],
];

/**
 * What the drives of the map leave free before each block: the outer pillars of the
 * porch left and right, as metres before the middle of the house, and the kiosks
 * beside it, as metres from its axis, 0 where the drive takes their place.
 */
const BEFORE: [pillars: Point, kiosks: Point][] = [
  [
    [44, 44],
    [18, 0],
  ],
  [
    [44, 44],
    [17.6, 18],
  ],
  [
    [52.6, 52.6],
    [0, 18],
  ],
  [
    [44, 52],
    [18, 0],
  ],
  [
    [52, 52],
    [0, 0],
  ],
  [
    [52.6, 52.6],
    [0, 20.6],
  ],
];

/**
 * Marina Residences at the end of the trunk: six blocks alike, wedges of cream
 * plaster with two broad wings in front, a dark glazed shaft between them, set-back
 * storeys with loggias on top and domes over the turret and the drive. Outlines
 * are mapped, the rest after videos S02_00-01-11 and S02_00-01-23.
 */
export function marinaResidence(turn: number) {
  const m = new Model(500);
  const [pillars, kiosks] =
    BEFORE[MARINA_RESIDENCES.findIndex(([, , way]) => way === turn)];
  const cream = "#dcc49a";
  const plain = paint(cream, 0.14);
  const pale = paint("#dfd3b8", 0.24);
  const roof = paint("#b5a98f");
  const verdigris = metal("#86a598", 0.2);
  const shell = paint("#c9c8bb", 0.2);
  const sides = facade(cream, "#4a4f4c", {
    pane: 5.4,
    storey: 3.6,
    band: 0.36,
    pier: 0.34,
    depth: 1.6,
  });
  const dark = facade("#6b4836", "#2a2f2f", {
    pane: 2.4,
    storey: 3.6,
    band: 0.12,
    pier: 0.12,
    depth: 0.2,
  });
  const loggia = facade("#e6d19f", "#4b4538", {
    pane: 4.6,
    storey: 4.2,
    band: 0.26,
    pier: 0.4,
    depth: 1.5,
  });
  const top = 52;
  const cap = (x: number, y: number, z: number, r: number, h: number) => {
    m.solid(
      rect(r * 2.1, r * 2.1).map(([u, v]): Point => [u + x, v + z]),
      y,
      y + h,
      loggia,
      pale,
    );
    m.solid(
      rect(r * 2.4, r * 2.4).map(([u, v]): Point => [u + x, v + z]),
      y + h,
      y + h + 0.6,
      pale,
      pale,
    );
    turned(m, [x, y + h + 0.6, z], dome(r, r * 0.72, 5), shell, 14);
  };
  for (const s of [-1, 1]) {
    const wing: Point[] = [
      [s * 7.4, 41],
      [s * 27, 39],
      [s * 16.8, -38],
      [s * 7.4, -45],
    ];
    if (s < 0) wing.reverse();
    m.solid(wing, 0, top, sides, roof);
    m.tower(
      [
        { y: top - 0.8, p: wing },
        { y: top - 0.2, p: grow(wing, 0.6) },
        { y: top + 1, p: grow(wing, 0.6) },
        { y: top + 1.01, p: grow(wing, -0.1) },
      ],
      pale,
      null,
    );
    // Blank walls in front and along the flank between the columns of balconies.
    m.box([s * 16.6, 3, 39.9], [8.6, top - 2, 1.2], plain, s * -0.1);
    for (const z of [22, 2, -18]) {
      const x = 16.8 + ((z + 38) / 77) * 10.2;
      m.box([s * (x - 0.25), 3, z], [1.4, top - 3.6, 6.4], plain, s * 0.13);
    }
    // Upper storeys step back.
    const inner = grow(wing, -3.6);
    m.solid(inner, top, top + 8.4, loggia, roof);
    m.solid(grow(inner, 0.5), top + 8.4, top + 9.2, pale, pale);
    cap(s * 22, top, 33, 2.6, 4.2);
    cap(s * 13.4, top + 9, 8, 3, 4);
    const kiosk = kiosks[s < 0 ? 0 : 1];
    if (kiosk) cap(s * kiosk, 0, 47, 3.6, 5);
  }
  m.solid(
    rect(15, 66).map(([u, v]): Point => [u, v - 3]),
    0,
    top + 3,
    dark,
    roof,
  );
  m.fine = true;
  for (const x of [-4.8, 0, 4.8])
    m.box([x, 6, 30.2], [0.7, top - 4, 0.7], plain);
  m.fine = false;
  // Turret with the great dome.
  m.solid(
    rect(17, 17).map(([u, v]): Point => [u, v - 20]),
    top,
    top + 13,
    loggia,
    pale,
  );
  m.solid(
    rect(18.4, 18.4).map(([u, v]): Point => [u, v - 20]),
    top + 13,
    top + 14,
    pale,
    pale,
  );
  turned(
    m,
    [0, top + 14, -20],
    [
      [6.6, 0],
      [6.6, 2],
      ...dome(6.6, 5.4, 6).map(([r, h]): Point => [r, h + 2]),
    ],
    shell,
    20,
  );
  m.bar(
    [
      [0, top + 21, -20],
      [0, top + 24, -20],
    ],
    0.2,
    pale,
    5,
    0.05,
  );
  // Drive under a dome in front of the glazed shaft, between four pillars.
  const stone = paint("#d9a869", 0.14);
  for (const s of [-1, 1])
    for (const z of [40.6, pillars[s < 0 ? 0 : 1]]) {
      m.box([s * 6, 0, z], [1.1, 5.6, 1.1], stone);
      m.box([s * 6, 5.2, z], [1.6, 0.4, 1.6], pale);
    }
  const porch = (w: number, d: number) =>
    rect(w, d).map(([u, v]): Point => [u, v + 46.6]);
  m.solid(porch(13, 13), 5.6, 6.6, stone, pale);
  soffit(m, porch(13, 13), 5.6, stone);
  m.solid(porch(14.4, 14.4), 6.6, 7.4, pale, pale);
  turned(m, [0, 7.4, 47], dome(5, 3.6, 5), verdigris, 16);
  m.sheet(
    8,
    1,
    (u, v): Vec => {
      const x = (u - 0.5) * 14.6;
      return [x, 8 + v * (12 - 0.09 * x * x), 40.6 - 1.4 * (1 - v)];
    },
    dark,
  );
  const g = m.build();
  g.rotation.y = turn;
  return g;
}
