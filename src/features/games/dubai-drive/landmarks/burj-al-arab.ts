import {
  dome,
  fabric,
  facade,
  lamp,
  Model,
  metal,
  oval,
  paint,
  rect,
  spray,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { cutOut, lined, type Way } from "./passage";

const H = 292;
// Mapped corners relative to the centre (x east, z south).
const mast = [-46, -34];
const ends = [
  [48, -7],
  [-1, 49],
];
const axis = [0.8, 0.6];
/** The front edge rises almost straight, then sweeps back to the mast. */
const reach = (t: number) => (1 - t ** 2.7) ** 0.8;
const spot = (k: number, u: number, y: number): Vec => {
  const r = reach(Math.min(y / H, 1)) * u;
  return [
    mast[0] + (ends[k][0] - mast[0]) * r,
    y,
    mast[1] + (ends[k][1] - mast[1]) * r,
  ];
};

/** Panels of the sail between its trusses, the lowest of them so high up. */
export const PANELS = 12;
export const FOOT = 17;
export const TALL = (H - 8 - FOOT) / PANELS;
/** The sail from one wing to the other (u from 0 to 1) at a height. */
export const sailAt = (u: number, y: number, extra = 0): Vec => {
  const [a, b] = [spot(0, 1, y), spot(1, 1, y)];
  const w = reach(Math.min(y / H, 1));
  const belly = Math.sin(u * Math.PI) ** 0.8 * (19 * w + extra) + extra * 0.2;
  return [
    a[0] + (b[0] - a[0]) * u + axis[0] * belly,
    y,
    a[2] + (b[2] - a[2]) * u + axis[1] * belly,
  ];
};
/** Metres by which the cloth swells between two trusses. */
export const swell = (y: number) =>
  Math.abs(Math.sin(((y - FOOT) / TALL) * Math.PI)) ** 0.7 * 1.1;

/** The service lane along the foot of the sail and its loop below the tower. */
const SERVICE: Way[] = [
  // biome-ignore format: a list of places
  { line: [[53.5, 11], [46.3, 19.5], [36.9, 30.8], [32.1, 36.9], [24.7, 44.9], [22.5, 47.5]], half: 3.55, high: 5.4 },
  // biome-ignore format: a list of places
  { line: [[53.5, 11], [45.2, 8], [36.8, 5.3], [26.1, 2.8], [17.5, 0.9], [14.6, 0.5], [11.7, 0.4], [9.2, 0.8], [6.9, 1.6], [4.4, 3.6], [3.5, 5.6], [3.2, 7.8], [3.1, 11.7], [3.6, 15.6], [4.8, 20.2], [6.5, 24.7], [8.5, 29], [10.7, 32.7], [15, 38.9], [17.2, 41.4], [20.9, 43.4], [24.7, 44.9]], half: 3.55, high: 5.4 },
];

/**
 * Burj Al Arab, 321 m. Two wings open in a V towards Jumeirah Beach, where the
 * fabric sail closes the atrium; the mast stands on the seaward corner. A white
 * steel exoskeleton arches over each wing.
 */
export function burjAlArab() {
  const m = new Model(2600);
  const white = paint("#f3f3ef", 0.1);
  const steel = paint("#f6f6f3", 0.16);
  // Outward direction of each wing's long wall.
  const out = ends.map(([x, z], k) => {
    const [dx, dz] = [x - mast[0], z - mast[1]];
    const l = Math.hypot(dx, dz) * (k ? 1 : -1);
    return [-dz / l, dx / l];
  });
  const off = ([x, y, z]: Vec, k: number, d: number): Vec => [
    x + out[k][0] * d,
    y,
    z + out[k][1] * d,
  ];

  for (const k of [0, 1]) {
    m.sheet(
      12,
      40,
      (u, v) => spot(k, k ? 1 - u : u, 5 + v * (H - 6)),
      facade("#e8ebec", "#6d9db3", {
        pane: 3.4,
        storey: 7.05,
        band: 0.3,
        pier: 0.1,
        depth: 0.6,
      }),
    );
    // Glazed lobby below the first suites.
    m.sheet(
      4,
      1,
      (u, v) => spot(k, k ? 1 - u : u, v * 5),
      facade("#cfd4d6", "#35505e", {
        pane: 3,
        storey: 5,
        band: 0.08,
        depth: 0.2,
      }),
    );
    // The arch: twin girders laced together, standing clear of the wall.
    const rib = (d: number, back: number) =>
      Array.from({ length: 33 }, (_, i): Vec => {
        const y = (i / 32) * H;
        const p = off(spot(k, 1, y), k, d);
        return [p[0] - axis[0] * back, y, p[2] - axis[1] * back];
      });
    const [a, b] = [rib(3.2, -1.2), rib(3.2, 4.6)];
    m.bar(a, 1.35, steel, 8, 0.9);
    m.bar(b, 1.1, steel, 8, 0.8);
    m.fine = true;
    for (let i = 0; i < 32; i++) {
      m.bar([a[i], b[i + 1]], 0.28, steel, 4);
      m.bar([b[i], a[i]], 0.28, steel, 4);
    }
    // Slab edges and a rail for each two-storey suite.
    for (let f = 0; f < 38; f++) {
      const y = 7.05 * (f + 1);
      if (y > H - 14) break;
      const w = reach(y / H);
      if (w > 0.1)
        m.bar(
          [off(spot(k, 0.04, y), k, 0.5), off(spot(k, 0.99, y), k, 0.5)],
          0.34,
          white,
          4,
        );
    }
    m.fine = false;
    // Three great diagonal trusses zigzag from the arch to the mast.
    const knots: [number, number][] = [
      [1, 14],
      [0, 72],
      [1, 128],
      [0, 190],
    ];
    for (let i = 1; i < knots.length; i++) {
      const [p, q] = [knots[i - 1], knots[i]].map(([u, y]) =>
        off(spot(k, u, y), k, 3.2),
      );
      for (const d of [-1.6, 1.6])
        m.bar(
          [
            [p[0], p[1] + d, p[2]],
            [q[0], q[1] + d, q[2]],
          ],
          0.95,
          steel,
          8,
        );
      m.fine = true;
      for (let s = 0; s < 16; s++) {
        const at = (t: number, d: number): Vec => [
          p[0] + (q[0] - p[0]) * t,
          p[1] + (q[1] - p[1]) * t + d,
          p[2] + (q[2] - p[2]) * t,
        ];
        m.bar([at(s / 16, -1.6), at((s + 1) / 16, 1.6)], 0.24, steel, 4);
        m.bar(
          [at((s + 0.5) / 16, 1.6), at((s + 1) / 16, -1.6)],
          0.24,
          steel,
          4,
        );
      }
      m.fine = false;
    }
    // Belts tie the arch back to the wings.
    for (const y of [72, 128, 190])
      m.bar(
        [off(spot(k, 0, y), k, 3), off(spot(k, 1, y), k, 3)],
        0.9,
        steel,
        6,
      );
  }

  // The sail: twelve panels of coated glass fabric held by curved trusses. After dark
  // living/sail.ts lies over it with the programme of its floodlights.
  m.sheet(
    26,
    PANELS * 6,
    (u, v) => {
      const y = FOOT + v * TALL * PANELS;
      return sailAt(1 - u, y, swell(y));
    },
    fabric("#f7f6f1", 0.42),
  );
  for (let i = 0; i <= PANELS; i++) {
    const y = FOOT + i * TALL;
    m.fine = i > 0;
    m.bar(
      Array.from({ length: 17 }, (_, j) => sailAt(j / 16, y, 0.4)),
      i ? 0.3 : 0.9,
      white,
      5,
    );
  }
  m.fine = false;
  // Lobby glass and the porte-cochere under the sail: its roof lies above the round
  // drive, which climbs to the forecourt six metres over the service lane.
  m.sheet(
    20,
    1,
    (u, v) => sailAt(1 - u, v * FOOT, -1),
    facade("#d9dcdc", "#2f5566", {
      pane: 2.4,
      storey: 5.6,
      band: 0.06,
      pier: 0.08,
      depth: 0.2,
    }),
  );
  m.sheet(
    20,
    2,
    (u, v) => {
      const p = sailAt(1 - u, 12.5 - v * 1.2, 0);
      return [p[0] + axis[0] * v * 13, p[1], p[2] + axis[1] * v * 13];
    },
    metal("#dfe3e4", 0.2),
  );
  for (const u of [0.2, 0.35, 0.65, 0.8]) {
    const p = sailAt(u, 11.6, 0);
    m.bar(
      [
        [p[0] + axis[0] * 9, 0, p[2] + axis[1] * 9],
        [p[0] + axis[0] * 9, 11.6, p[2] + axis[1] * 9],
      ],
      0.35,
      white,
      8,
    );
  }

  // The mast on the seaward corner: two broad white blades with the glazed lift
  // shaft between them, joined above the restaurant and drawn out to a needle.
  const [mx, mz] = mast;
  const turn = Math.atan2(axis[0], axis[1]);
  m.at(mx - axis[0] * 1.5, 0, mz - axis[1] * 1.5, turn, () => {
    for (const s of [-1, 1])
      m.tower(
        (
          [
            [0, 6.2, 5.2, 8],
            [190, 6.2, 5.2, 8],
            [236, 4.2, 4.4, 6.4],
            [268, 1.8, 3.6, 4.6],
            [296, 0.7, 1.5, 2.6],
          ] as const
        ).map(([y, x, w, d]) => ({
          y,
          p: rect(w, d).map(([u, v]): Point => [u + s * x, v]),
        })),
        white,
        white,
      );
    m.solid(
      rect(8.2, 6),
      0,
      205,
      facade("#dfe4e6", "#1c3442", {
        pane: 4.1,
        storey: 7,
        band: 0.08,
        pier: 0.06,
        depth: 0.2,
      }),
      white,
    );
    m.bar(
      [
        [0, 290, 0],
        [0, 321, 0],
      ],
      1.3,
      steel,
      8,
      0.25,
    );
    m.box([0, 294, 0], [5, 2.2, 5], steel, 0.6);
    m.box([0, 320, 0], [0.9, 0.9, 0.9], lamp("#ff3b2a", 1));
  });

  // Al Muntaha: a flat white tray reaching 27 m to each side of the mast.
  m.at(mx + axis[0] * 5, 196, mz + axis[1] * 5, turn, () => {
    const hull = (s: number) => oval(28.5 * s, 8.4 * s, 28, 0, 7);
    m.tower(
      [
        { y: 0, p: hull(0.62) },
        { y: 1.6, p: hull(0.92) },
        { y: 2.6, p: hull(1) },
      ],
      white,
      null,
    );
    m.plate({ y: 0, p: hull(0.62) }, white);
    m.tower(
      [
        { y: 2.6, p: hull(0.98) },
        { y: 7, p: hull(0.98) },
      ],
      facade("#eef0ef", "#2c5a70", {
        pane: 2,
        storey: 4.4,
        band: 0.05,
        pier: 0.05,
        depth: 0.1,
      }),
      null,
    );
    m.tower(
      [
        { y: 7, p: hull(1.02) },
        { y: 8.4, p: hull(1.02) },
      ],
      white,
      paint("#e9f1f2", 0.2),
    );
    for (const x of [-20, -13, 13, 20])
      for (const z of [-3.4, 3.4])
        m.box([x, 8.4, z], [2.2, 0.35, 1.1], paint("#5b666b"));
  });

  // Helipad: a 24 m disc on struts beyond the top of the sail.
  m.at(mx + axis[0] * 84, 211, mz + axis[1] * 84, turn, () => {
    const deck = oval(12.4, undefined, 40);
    m.tower(
      [
        { y: -1.6, p: oval(9, undefined, 40) },
        { y: -0.6, p: deck },
        { y: 0, p: deck },
      ],
      white,
      paint("#2f5a45", 0.3),
    );
    m.plate({ y: -1.6, p: oval(9, undefined, 40) }, white);
    // Safety net and landing marks.
    m.tower(
      [
        { y: -0.3, p: deck },
        { y: 0.15, p: oval(13.9, undefined, 40) },
      ],
      metal("#c9cdcd"),
      null,
    );
    const line = paint("#f4f4f0", 0.6);
    const flat = (w: number, d: number, x: number, z: number) =>
      m.box([x, 0.01, z], [w, 0.05, d], line);
    flat(1, 6.4, -2, 0);
    flat(1, 6.4, 2, 0);
    flat(3.4, 1, 0, 0);
    m.sheet(
      40,
      1,
      (u, v) => {
        const a = -u * Math.PI * 2;
        const r = 9.2 + v * 0.7;
        return [Math.cos(a) * r, 0.05, Math.sin(a) * r];
      },
      paint("#e9c63c", 0.6),
    );
    // Brackets back to the arches.
    for (const x of [-1, 1]) {
      m.bar(
        [
          [x * 7.5, -1.4, 0],
          [x * 13, 0.5, -36],
        ],
        0.9,
        steel,
        8,
      );
      m.bar(
        [
          [x * 7.5, -1.6, 2],
          [x * 16, -24, -30],
        ],
        0.9,
        steel,
        8,
      );
    }
    for (const z of [-9, 0, 8])
      m.bar(
        [
          [-8, -1.5, z],
          [8, -1.5, z],
        ],
        0.5,
        steel,
        6,
      );
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      m.box(
        [Math.cos(a) * 12.2, 0, Math.sin(a) * 12.2],
        [0.4, 0.4, 0.4],
        lamp("#d9f0ff", 1),
      );
    }
  });

  // Forecourt fountain in the middle of the round drive.
  const drive = [52.6, 47.4];
  turned(
    m,
    [drive[0], 0, drive[1]],
    [
      [7, 0],
      [7, 0.8],
      [6.2, 0.9],
      [5.8, 0.4],
      [0.1, 0.4],
    ],
    paint("#dcd8cc", 0.2),
  );
  turned(
    m,
    [drive[0], 0.4, drive[1]],
    dome(1.4, 2.2, 5),
    spray("#eef8fb", 0.7),
    10,
  );
  const foot = Array.from({ length: 17 }, (_, k): Point => {
    const [x, , z] = sailAt(k / 16, 2, -1);
    return [x, z];
  });
  for (const way of SERVICE) lined(m, [...foot, [mx, mz]], way);
  const house = cutOut(m.build(), SERVICE);
  // Two concrete barriers of the map stand against the walls of these lanes: a plinth
  // takes in the short one, and a block the open end of the other.
  const plinth = new Model(600);
  const grey = paint("#a29e95", 0.12);
  plinth.box(
    [45.65, -0.4, 14.95],
    [0.72, 2.02, 3.98],
    grey,
    Math.atan2(-2.3, 2.9),
  );
  plinth.box(
    [45.97, -0.4, 11.97],
    [0.72, 2.24, 1.1],
    grey,
    Math.atan2(-0.931, -0.364),
  );
  house.add(plinth.build());
  return house;
}
