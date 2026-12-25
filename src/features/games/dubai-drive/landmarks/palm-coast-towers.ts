// The towers round the marina at the end of the trunk of Palm Jumeirah: Tiara
// Residences in terracotta, Oceana in white and navy blue, and the dark glass slab
// of The Palm Tower. Places and sizes are mapped, the rest after dubai360 (2019)
// and pictures from a helicopter of 2022 and 2023; none was rebuilt since.
import {
  type Finish,
  facade,
  grow,
  Model,
  metal,
  paint,
  rect,
  tile,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { sagging } from "./palm-coast-kit";

/** Middle in world metres, width and turn; +z looks at the beach. */
type Place = [number, number, number, number];

export const TIARA: Place[] = [
  [-13349.2, 8823.3, 56, 0.944],
  [-13382, 8868.7, 56, 0.944],
  [-13414.9, 8914, 56, 0.944],
  [-13447.7, 8959.4, 56, 0.944],
  [-13403.8, 9017.4, 54.6, 0.148 + Math.PI],
  [-13349.7, 9009.3, 54.6, 0.148 + Math.PI],
  [-13297.6, 9001.4, 50.6, 0.148 + Math.PI],
];
export const OCEANA: Place[] = [
  [-13872.2, 9471.9, 55.1, 0.8024],
  [-13910.5, 9511.5, 55.1, 0.8024],
  [-13948.8, 9551.1, 55.1, 0.8024],
  [-13987.1, 9590.7, 55.1, 0.8024],
  [-13796.5, 9500.5, 73, -Math.PI / 2],
  [-13797.3, 9566.8, 60.6, -Math.PI / 2],
  [-13798.1, 9616, 38.5, -Math.PI / 2],
];

interface Look {
  wall: Finish;
  rooms: Finish;
  glass: Finish;
  slab: Finish;
  cap: Finish;
  eaves: Finish;
  roof: Finish;
  /** Metres to the eaves. */
  high: number;
  /** White balconies that swing to and fro from floor to floor. */
  wave?: Finish;
}

/** Small tower with a hipped cap where two roofs meet. */
const turret = (m: Model, x: number, z: number, y: number, look: Look) => {
  m.box([x, y, z], [3.5, 6.4, 3.5], look.wall);
  m.box([x, y + 2.6, z], [3.7, 1.9, 1.7], look.glass);
  m.box([x, y + 2.6, z], [1.7, 1.9, 3.7], look.glass);
  m.tower(
    [
      { y: y + 6.4, p: rect(4.9, 4.9) },
      { y: y + 6.7, p: rect(4.9, 4.9) },
      { y: y + 8.3, p: rect(0.7, 0.7) },
    ].map((s) => ({ y: s.y, p: s.p.map(([u, v]): Point => [u + x, v + z]) })),
    look.cap,
    look.cap,
  );
};

/**
 * One house of a row: 25 m deep, fourteen storeys of balconies between piers, a
 * shaft of dark glass in the middle of the side towards the beach, eaves that
 * sag between four turrets and a set-back storey on the roof.
 */
function rowHouse(w: number, look: Look) {
  const m = new Model(900);
  const [d, h, storey] = [25.4, look.high, look.high / 14];
  m.solid(rect(w - 1, d - 3), 0, h, look.rooms, look.roof);
  // Blank ends, a little taller than the slabs between them.
  for (const s of [-1, 1])
    m.box([s * (w / 2 - 0.35), 0, 0], [0.9, h + 0.6, d - 1.4], look.wall);
  for (const side of [-1, 1]) {
    const face = side * (d / 2 - 1.5);
    for (const x of [-w / 2 + 1.5, -6.2, 6.2, w / 2 - 1.5])
      m.box([x, 0, face + side * 0.7], [2.6, h + 1.4, 2.2], look.wall);
    m.box(
      [0, 0, face + side * 0.3],
      [9.8, h + 0.4, 1.2],
      side > 0 ? look.glass : look.rooms,
    );
    for (const s of [-1, 1]) {
      const [a, b] = [7.6, w / 2 - 2.9];
      const at = (s * (a + b)) / 2;
      if (look.wave) {
        // Two strips of balconies on each half, out of step with one another.
        for (const k of [-0.24, 0.26])
          for (let i = 1; i < 14; i++) {
            const swing = Math.sin(i * 1.25 + k * 9) * 1.5;
            m.box(
              [at + k * (b - a) + swing, i * storey, face + side * 1],
              [(b - a) * 0.36, 1.25, 1.7],
              look.wave,
            );
          }
      }
      m.fine = !look.wave;
      for (let i = 1; i < 14; i++)
        m.box(
          [at, i * storey - 0.1, face + side * 0.75],
          [b - a, 0.32, 1.7],
          look.slab,
        );
      m.fine = false;
    }
  }
  // Roof: a lower storey set back, eaves front and back, turrets at the corners.
  m.solid(rect(w - 9, d - 10), h, h + 4, look.rooms, look.roof);
  m.solid(rect(w - 7.4, d - 8.4), h + 4, h + 4.5, look.cap, look.roof);
  for (const side of [-1, 1]) {
    const eave = (z0: number, z1: number) =>
      side > 0
        ? sagging(m, w - 6.4, h + 1.4, z0, z1, 2.6, look.eaves)
        : sagging(m, w - 6.4, h + 1.4, -z1, -z0, 2.6, look.eaves);
    eave(d / 2 - 5.2, d / 2 + 0.6);
    for (const s of [-1, 1])
      turret(m, s * (w / 2 - 1.9), side * (d / 2 - 2), h + 0.4, look);
  }
  return m;
}

export function tiaraHouse([, , w, turn]: Place) {
  const red = "#b07a58";
  const g = rowHouse(w, {
    high: 57,
    wall: paint(red, 0.1),
    rooms: facade("#7d5a4c", "#352f30", {
      pane: 4.6,
      storey: 57 / 14,
      band: 0.32,
      pier: 0.12,
      depth: 1.7,
    }),
    glass: facade("#5a4a46", "#2a323a", {
      pane: 2.4,
      storey: 57 / 14,
      band: 0.08,
      pier: 0.08,
      depth: 0.15,
    }),
    slab: paint("#a89a90", 0.08),
    cap: paint("#74302a", 0.1),
    eaves: paint("#7a352c", 0.12),
    roof: paint("#b58f78"),
  }).build();
  g.rotation.y = turn;
  return g;
}

export function oceanaHouse([, , w, turn]: Place) {
  const white = "#dfe6ec";
  const g = rowHouse(w, {
    high: 60,
    wall: paint("#c9d5e0", 0.1),
    rooms: facade("#8fa9bf", "#1f4467", {
      pane: 4.2,
      storey: 60 / 14,
      band: 0.24,
      pier: 0.1,
      depth: 1.5,
    }),
    glass: facade("#4d7391", "#1b3f63", {
      pane: 2.4,
      storey: 60 / 14,
      band: 0.08,
      pier: 0.08,
      depth: 0.15,
    }),
    slab: paint(white, 0.08),
    cap: paint("#3c5266", 0.1),
    eaves: paint("#5d7488", 0.1),
    roof: paint("#8d9aa3"),
    wave: paint(white, 0.12),
  }).build();
  g.rotation.y = turn;
  return g;
}

/** Middle of The Palm Tower and its turn. */
export const PALM_TOWER: [number, number] = [-13556, 9218.6];

/**
 * The Palm Tower (opened 2021), 240 m: a slab of blue glass, 76 by 23 m, whose
 * walls bend outwards near the top like the leaves of a palm; above a dark gap
 * stands the crown with its pool and the lookout. Measured on street pictures of
 * February 2023 (KartaView 1699223033, 1699298409).
 */
export function palmTowerDark() {
  const m = new Model(1500);
  const glass = facade("#9db3c9", "#7b9cbd", {
    pane: 2.6,
    storey: 4.05,
    band: 0.18,
    pier: 0.12,
    depth: 0.1,
  });
  const steel = metal("#8b9198", 0.12);
  const dark = paint("#3a4148");
  const pale = paint("#cfd2d1", 0.3);
  const [w, d] = [76, 23.4];
  /** Metres that the walls stand out at each height. */
  const bend: [number, number][] = [
    [0, 0],
    [148, 0],
    [199, 0],
    [206, 0.7],
    [212, 2.2],
    [217, 4],
    [220, 5.4],
  ];
  m.tower(
    bend.map(([y, out]) => ({ y, p: rect(w + out * 2, d + out * 2) })),
    glass,
    pale,
  );
  // Thin edge along the top of the bent walls.
  m.solid(rect(w + 11.2, d + 11.2), 220, 220.5, steel, pale);
  // Technical floor half way up, left out in the middle of the narrow sides.
  for (const s of [-1, 1]) {
    m.box([0, 148.2, s * (d / 2)], [w + 0.3, 4.2, 0.3], steel);
    for (const e of [-1, 1]) {
      m.box([s * (w / 2), 148.2, e * 8.2], [0.3, 4.2, 7.1], steel);
      // The dark line at the corner and the bowed lines beside the middle.
      m.box([s * (w / 2), 0, e * (d / 2)], [0.7, 200, 0.7], dark);
      m.bar(
        [0, 50, 100, 150, 199].map((y): Vec => {
          const bow = Math.sin((y / 199) * Math.PI) * 1.9;
          return [s * (w / 2 + 0.05), y, e * (6.4 - bow)];
        }),
        0.22,
        dark,
        4,
      );
    }
    // A second leaf with terraces on each long side, lower than the edge.
    for (const x of [-26, 26]) {
      const at =
        (out: number): ((u: number, v: number) => Vec) =>
        (u, v) => [
          x + (u - 0.5) * 21 * s,
          194 + v * 17,
          s * (d / 2 + 0.3 + out + v ** 1.7 * 6.2),
        ];
      m.sheet(1, 5, at(0), glass);
      m.box([x, 197, s * (d / 2 + 1.6)], [20, 0.4, 3], pale);
      m.box([x, 203, s * (d / 2 + 2.6)], [20, 0.4, 4.6], pale);
      m.box([x, 210.6, s * (d / 2 + 3.4)], [21, 0.5, 6.6], steel);
    }
  }
  // Dark gap with stout columns, then the crown that opens like a cup.
  m.solid(rect(w - 10, d - 5), 220.5, 225, tile("#2b3238"), pale);
  for (let i = -4; i <= 4; i++)
    for (const s of [-1, 1])
      m.box([i * 8, 220.5, s * 10.2], [1.5, 4.6, 1.5], pale);
  const cup: [number, number][] = [
    [225, -2.4],
    [229, -0.6],
    [233, 1.8],
    [238.6, 5.6],
  ];
  m.tower(
    cup.map(([y, out]) => ({ y, p: rect(w - 4 + out * 2, d + out * 2) })),
    facade("#9aa7b1", "#7a98ad", {
      pane: 2.6,
      storey: 13.6,
      band: 0.06,
      pier: 0.08,
      depth: 0.1,
    }),
    null,
  );
  const rim = rect(w + 7.2, d + 11.2);
  m.solid(grow(rim, 0.3), 238.6, 239.1, steel, pale);
  m.solid(
    grow(rim, -5),
    239.1,
    240.3,
    paint("#4fb2c6", 0.4),
    paint("#4fb2c6", 0.4),
  );
  m.fine = true;
  for (const s of [-1, 1])
    m.box([0, 239.1, s * (d / 2 + 5.4)], [w + 6, 1.3, 0.1], steel);
  m.fine = false;
  m.bar(
    [
      [20, 239, 0],
      [20, 247, 0],
    ],
    0.25,
    steel,
    6,
    0.06,
  );
  const g = m.build();
  g.rotation.y = -0.692;
  return g;
}
