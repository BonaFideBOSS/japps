// Places between the clusters of Jumeirah Lakes Towers: courts on a raft in the
// lake, the building site in Lake D, bare frames in Cluster H, the dog park of
// Cluster V, and in JLT Park the round lawn, the ringed squares, the running
// track and the painted court. Mapped outlines, looks after dated pictures.
import * as THREE from "three";
import {
  fabric,
  facade,
  grow,
  lamp,
  leaf,
  Model,
  metal,
  oval,
  paint,
  stone,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

const STEEL = metal("#9aa0a4");
const BLACK = metal("#24282b");
const NET = fabric("#1d2124");
const GREEN = metal("#1f5a3c");
const LAWN = leaf("#5f8a35");
const LINE = paint("#eef1f2", 0.15);
const WOOD = paint("#7a4f35");
const BARE = paint("#a8a39a");

const along = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** Posts with rails and a see-through net between them. */
function fence(
  m: Model,
  line: Point[],
  y: number,
  high: number,
  finish = GREEN,
) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    const n = Math.max(Math.round(l / 2.5), 1);
    const [mx, mz] = along(a, b, 0.5);
    for (let k = 0; k <= n; k++) {
      const [x, z] = along(a, b, k / n);
      m.box([x, y, z], [0.07, high, 0.07], finish, turn);
    }
    for (const h of [0.08, 0.5, 1])
      m.box([mx, y + high * h - 0.03, mz], [l, 0.04, 0.03], finish, turn);
    const fine = Math.round(l / 0.32);
    const was = m.fine;
    m.fine = true;
    for (let k = 1; k < fine; k++) {
      const [x, z] = along(a, b, k / fine);
      m.blade([x, y + 0.1, z], 0.012, high - 0.12, turn, finish);
    }
    m.fine = was;
  }
}

/** Two padel courts on a raft with a deck between them, moored off Cluster I. */
export function padelIslands() {
  const m = new Model(700);
  const [w, d, gap] = [10, 20, 4.6];
  const rect = (x0: number, z0: number, x1: number, z1: number): Point[] => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  // The bridge points to the nearest piece of the mapped shore.
  m.at(0, 0, 0, -0.14, () => {
    for (const s of [-1, 1])
      m.at(s * (w + gap) * 0.5, 0, s * 1.6, 0, () => {
        m.solid(
          rect(-w / 2 - 1, -d / 2 - 1, w / 2 + 1, d / 2 + 1),
          -1.6,
          0.16,
          stone("#cfcdc6"),
          leaf("#3f6b34"),
        );
        m.solid(
          rect(-w / 2, -d / 2, w / 2, d / 2),
          0.1,
          0.22,
          paint("#1c58b8"),
          paint("#2a6fd6", 0.12),
        );
        for (const [x, z, a, b] of [
          [0, 0, 0.06, 13.9],
          [0, -6.95, w, 0.06],
          [0, 6.95, w, 0.06],
        ])
          m.box([x, 0.2, z], [a, 0.035, b], LINE);
        m.box([0, 0.24, 0], [w, 0.86, 0.03], NET);
        m.box([0, 1.08, 0], [w, 0.06, 0.04], LINE);
        // Glass at the ends, steel mesh along the sides, four lamps.
        for (const e of [-1, 1]) {
          m.box([0, 0.22, (e * d) / 2], [w, 3, 0.03], paint("#a9c4cf", 0.1));
          fence(
            m,
            [
              [-w / 2, (e * d) / 2],
              [w / 2, (e * d) / 2],
            ],
            0.22,
            4,
            BLACK,
          );
          fence(
            m,
            [
              [(e * w) / 2, -d / 2],
              [(e * w) / 2, d / 2],
            ],
            0.22,
            3.2,
            BLACK,
          );
          for (const f of [-1, 1]) {
            const [x, z] = [(e * w) / 2, f * 5];
            m.bar(
              [
                [x, 0.2, z],
                [x, 6.2, z],
                [x - e * 0.8, 6.4, z],
              ],
              0.05,
              BLACK,
              5,
            );
            m.box(
              [x - e * 0.9, 6.3, z],
              [0.6, 0.07, 0.35],
              lamp("#f3f6ff", 1.4),
            );
          }
        }
      });
    // Deck of boards between the courts, a hut and the bridge to the shore.
    m.solid(
      rect(-gap / 2 + 1, -d / 2 - 2.6, gap / 2 - 1, d / 2 + 2.6),
      -1.6,
      0.18,
      stone("#cfcdc6"),
      WOOD,
    );
    m.box([-0.2, 0.18, d / 2 - 0.4], [2.6, 2.6, 2.2], paint("#23262a"));
    m.solid(rect(-1, d / 2 + 2.4, 1, d / 2 + 13), 0.02, 0.2, STEEL, WOOD);
    for (const s of [-1, 1])
      fence(
        m,
        [
          [s, d / 2 + 2.4],
          [s, d / 2 + 13],
        ],
        0.2,
        1.05,
        BLACK,
      );
  });
  return m.build();
}

/**
 * Lake D: its south-west third is dry and fenced off (Khaleej Times, 19 February
 * 2026; satellite picture of 13 December 2026). What is built there so far is in
 * no picture, so only the ground and the fence are here.
 */
const BAY: Point[] = [
  [-68, -46],
  [-64, -38],
  [-62, -27],
  [-67, -11],
  [-56, -1],
  [-53, 9],
  [-49, 22],
  [-37, 41],
  [-26, 51],
  [-15, 58],
  [4, 63],
  [19, 64],
  [28, 61],
  [43, 52],
  [50, 45],
  [58, 52],
  [58, 25],
  [58, -14],
  [34, -58],
  [15, -55],
  [4, -54],
  [-9, -56],
  [-19, -59],
  [-28, -64],
  [-47, -60],
];
export function bay360() {
  const m = new Model(500);
  const sand = stone("#cdb88f");
  // High enough to lie above the water, which rises towards the shore.
  m.solid(BAY, -1.4, 1.2, stone("#b8a680"), sand);
  // White hoarding all around.
  const ring = grow(BAY, -0.8);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [x, z] = along(a, b, 0.5);
    m.box(
      [x, 1.1, z],
      [l + 0.05, 2.4, 0.08],
      paint("#e9e6de", 0.08),
      Math.atan2(a[1] - b[1], b[0] - a[0]),
    );
  });
  return m.build();
}

/** Two concrete frames of Cluster H that have stood unfinished since 2008. */
const FRAMES: { at: Point; w: number; d: number; turn: number }[] = [
  { at: [30.3, -30.6], w: 46, d: 36, turn: -2.3 },
  { at: [-34.3, 44], w: 42.6, d: 34.5, turn: -2.29 },
];
export function bareFrames() {
  const m = new Model(500);
  for (const { at, w, d, turn } of FRAMES)
    m.at(at[0], 0, at[1], turn, () => {
      const storeys = 10;
      for (let i = 0; i <= storeys; i++) {
        const y = 4.5 + i * 3.8;
        m.box(
          [0, y - 0.35, 0],
          [w, 0.4, d],
          i === storeys ? paint("#b9b4aa") : BARE,
        );
      }
      for (let i = 0; i <= 5; i++)
        for (let k = 0; k <= 4; k++) {
          const edge = i === 0 || i === 5 || k === 0 || k === 4;
          if (!edge) continue;
          m.box(
            [(i / 5 - 0.5) * (w - 1.4), -1, (k / 4 - 0.5) * (d - 1.4)],
            [0.9, 43, 0.9],
            BARE,
          );
        }
      // The core, dark behind the open floors.
      m.box([0, -1, 0], [w * 0.4, 45.5, d * 0.38], paint("#7f7b74"));
      m.box(
        [0, 0, 0],
        [w * 0.8, 42, d * 0.76],
        facade("#8c877e", "#23221f", {
          pane: 7,
          storey: 3.8,
          band: 0.12,
          pier: 0.08,
        }),
      );
    });
  return m.build();
}

/**
 * Lawn behind a green fence with an obstacle course, in front of the right hall
 * of Cluster V as in the picture on jlt.ae of February 2026.
 */
export function dogPark() {
  const m = new Model(260);
  const ring: Point[] = [
    [-13, -9],
    [12, -11],
    [14, 9],
    [-11, 11],
  ];
  m.plate({ y: 0.09, p: ring }, LAWN);
  m.plate(
    { y: 0.12, p: oval(5.2, 3.6, 20).map(([a, b]) => [a + 6, b - 5]) },
    stone("#d9d0bf"),
  );
  fence(m, [...ring, ring[0]], 0.05, 1.8);
  m.fine = true;
  // Tunnel between two green boards.
  m.at(-6, 0.1, 2, 0.4, () => {
    for (const e of [-1, 1])
      for (const s of [-1, 1])
        m.box(
          [s * 0.72, 0, e * 0.9],
          [0.62, 1.35, 0.1],
          paint(s > 0 ? "#16a37a" : "#1fae83"),
        );
    m.add(
      new THREE.CylinderGeometry(0.42, 0.42, 1.8, 14, 1, true)
        .rotateX(Math.PI / 2)
        .translate(0, 0.62, 0),
      paint("#2a2d30"),
    );
    for (const e of [-1, 1])
      m.add(
        new THREE.TorusGeometry(0.47, 0.07, 6, 18).translate(0, 0.62, e * 0.96),
        paint("#e07b32"),
      );
  });
  // Up, along and down a narrow walk.
  m.at(-1, 0.1, 5, -0.7, () => {
    m.box([0, 0.75, 0], [1.9, 0.07, 0.45], BLACK);
    for (const s of [-1, 1]) {
      m.box([s * 1.95, 0.4, 0], [2.15, 0.07, 0.45], BLACK, s > 0 ? 0 : Math.PI);
      for (const e of [-0.2, 0.2])
        m.box([s * 0.85, 0, e], [0.12, 0.78, 0.1], WOOD);
    }
  });
  for (const [x, z, t] of [
    [-10, -6, 1.5],
    [-3, -8.8, 0],
    [9, 6, 0.1],
  ])
    m.at(x, 0.1, z, t, () => {
      m.box([0, 0.42, 0], [1.8, 0.06, 0.42], WOOD);
      m.box([0, 0.6, -0.26], [1.8, 0.4, 0.05], WOOD);
      for (const s of [-1, 1])
        m.box([s * 0.85, 0, 0], [0.07, 0.95, 0.5], BLACK);
    });
  const group = m.build();
  group.rotation.y = 0.857;
  return group;
}

/** Sunken lawn in the middle of the park, with steps on five sides. */
export function roundLawn() {
  const m = new Model(500);
  const R = 38.5;
  const [low, rim] = [0.04, 0.42];
  m.plate({ y: low, p: oval(R, R, 72) }, LAWN);
  // Ways in, as mapped, by direction from the middle.
  const ways = [
    [-39.3, -34.6],
    [-10.1, -48.6],
    [-50.2, 0.7],
    [43.4, -12],
    [-1.4, 45.8],
  ].map(([x, z]) => Math.atan2(z, x));
  const free = (a: number) =>
    ways.every(
      (b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) > 0.075,
    );
  const n = 120;
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2];
    if (!free((a + b) / 2)) continue;
    const at = (r: number, t: number): Point => [
      Math.cos(t) * r,
      Math.sin(t) * r,
    ];
    // Two rows of stone seats with grass between them.
    for (const [r, y] of [
      [R, rim],
      [R + 3.4, rim + 0.3],
    ])
      m.solid(
        [at(r, a), at(r + 0.55, a), at(r + 0.55, b), at(r, b)],
        0,
        y,
        stone("#cfc6b6"),
        stone("#dad2c4"),
      );
    m.solid(
      [at(R + 0.55, a), at(R + 3.4, a), at(R + 3.4, b), at(R + 0.55, b)],
      0,
      rim - 0.08,
      LAWN,
      LAWN,
    );
  }
  for (const t of ways)
    for (let k = 0; k < 4; k++)
      m.box(
        [Math.cos(t) * (R + 0.8 + k), 0, Math.sin(t) * (R + 0.8 + k)],
        [0.35, 0.12, 4.4],
        stone("#b9b0a2"),
        -t,
      );
  return m.build();
}

/** Square of dark and light rings around a small fountain. */
export function ringSquare() {
  const m = new Model(400);
  const [dark, light] = [stone("#6d6a66"), stone("#cfc8bb")];
  for (let i = 0; i < 7; i++) {
    const r = 11.4 - i * 1.25;
    m.plate({ y: 0.09 + i * 0.006, p: oval(r, r, 40) }, i % 2 ? light : dark);
  }
  m.tower(
    [
      { y: 0, p: oval(3.4, 3.4, 28) },
      { y: 0.45, p: oval(3.4, 3.4, 28) },
      { y: 0.46, p: oval(2.95, 2.95, 28) },
      { y: 0.3, p: oval(2.95, 2.95, 28) },
    ],
    stone("#8d8880"),
    paint("#3a7f97", 0.1),
  );
  m.bar(
    [
      [0, 0.2, 0],
      [0, 0.75, 0],
    ],
    0.16,
    STEEL,
    8,
  );
  return m.build();
}

/** Ribbon along a line. */
function ribbon(m: Model, line: Point[], wide: number, y: number, hex: string) {
  const side = (i: number, s: number): Vec => {
    const a = line[Math.max(i - 1, 0)];
    const b = line[Math.min(i + 1, line.length - 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [
      line[i][0] + ((b[1] - a[1]) / l) * s * wide * 0.5,
      y,
      line[i][1] - ((b[0] - a[0]) / l) * s * wide * 0.5,
    ];
  };
  for (let i = 1; i < line.length; i++)
    m.sheet(
      1,
      1,
      (u, v) => side(u ? i : i - 1, v ? 1 : -1),
      paint(hex),
      [1, 1],
    );
}

/** Smooth blue running track beside the street and through the lawns. */
const TRACKS: Point[][] = [
  [
    [322.5, -108.4],
    [303.9, -76.8],
    [280.9, -41.4],
    [250.3, 2.3],
    [227.4, 29.3],
    [210.6, 49.1],
    [179.9, 84.6],
    [174.8, 90.9],
    [170.8, 100.2],
    [167.9, 108.9],
    [159.5, 114.8],
  ],
  [
    [285.1, -74.9],
    [281.0, -71.0],
    [277.5, -66.4],
    [274.9, -61.4],
    [273.1, -55.9],
    [272.3, -50.4],
    [270.2, -45.1],
    [267.0, -40.5],
    [262.8, -36.7],
    [257.8, -34.0],
    [252.9, -31.3],
    [247.8, -27.0],
    [243.7, -21.8],
    [241.7, -17.2],
    [240.9, -14.6],
    [240.3, -11.6],
    [239.2, -8.8],
    [237.5, -6.3],
    [235.4, -4.9],
  ],
  [
    [182.5, 63.3],
    [173.9, 71.0],
    [164.7, 80.4],
    [161.2, 89.5],
    [156.6, 98.8],
    [141.4, 105.9],
    [130.9, 107.3],
    [116.2, 103.0],
  ],
  [
    [47.7, 225.9],
    [49.9, 222.4],
    [88.5, 189.5],
    [110.3, 163.1],
    [123.3, 159.5],
    [135.0, 142.8],
    [139.4, 136.5],
    [144.1, 130.5],
    [151.5, 122.3],
    [159.5, 114.8],
  ],
  [
    [47.7, 225.9],
    [36.5, 231.6],
    [29.5, 234.9],
    [23.0, 234.9],
    [15.9, 232.6],
    [13.4, 230.0],
    [10.7, 226.8],
    [8.8, 219.2],
    [11.0, 214.0],
    [16.0, 209.5],
    [24.2, 209.3],
    [33.1, 208.5],
    [42.1, 207.5],
    [51.7, 203.5],
    [58.7, 200.2],
    [64.5, 195.8],
    [71.8, 188.7],
    [80.0, 180.6],
    [83.7, 175.5],
    [85.3, 171.5],
    [86.8, 168.2],
    [84.9, 160.3],
  ],
];
export function runningTrack() {
  const m = new Model(600);
  for (const line of TRACKS) {
    const own = line.map(([x, z]): Point => [x - 190, z - 60]);
    ribbon(m, own, 2.9, 0.15, "#d9d7d0");
    ribbon(m, own, 2.6, 0.17, "#3566ac");
  }
  return m.build();
}

/** Basketball court of Cluster O, painted blue at one end and pink at the other. */
export function paintedCourt() {
  const m = new Model(400);
  m.at(0, 0, 0, -0.06, () => {
    const [w, d] = [19, 31];
    for (const s of [-1, 1]) {
      m.box(
        [0, 0.1, (s * d) / 4],
        [w, 0.05, d / 2],
        paint(s < 0 ? "#5a7be0" : "#ee6fb5", 0.05),
      );
      m.box(
        [0, 0.115, s * (d / 2 - 4.4)],
        [4.9, 0.05, 5.8],
        paint(s < 0 ? "#8d5bd0" : "#7d6be0", 0.05),
      );
      m.plate(
        {
          y: 0.17,
          p: oval(6.6, 6.6, 28)
            .map(([a, b]): Point => [a, b * 0.98 + s * (d / 2 - 2.6)])
            .filter(([, b]) => Math.abs(b) < d / 2 - 1),
        },
        paint(s < 0 ? "#8d5bd0" : "#e24f9d", 0.05),
      );
      m.bar(
        [
          [0, 0.1, s * (d / 2 + 0.4)],
          [0, 2.9, s * (d / 2 + 0.2)],
          [0, 3.3, s * (d / 2 - 1)],
        ],
        0.1,
        BLACK,
        7,
      );
      m.box(
        [0, 2.9, s * (d / 2 - 1.1)],
        [1.8, 1.05, 0.05],
        paint("#dfe9ee", 0.1),
      );
      m.add(
        new THREE.TorusGeometry(0.23, 0.02, 5, 16)
          .rotateX(Math.PI / 2)
          .translate(0, 3.05, s * (d / 2 - 1.45)),
        paint("#d8492f"),
      );
    }
    for (const [x, z, a, b] of [
      [0, 0, w, 0.06],
      [-w / 2 + 0.1, 0, 0.06, d],
      [w / 2 - 0.1, 0, 0.06, d],
      [0, -d / 2 + 0.1, w, 0.06],
      [0, d / 2 - 0.1, w, 0.06],
    ])
      m.box([x, 0.16, z], [a, 0.025, b], LINE);
    fence(
      m,
      [
        [-w / 2 - 1, -d / 2 - 1.6],
        [w / 2 + 1, -d / 2 - 1.6],
        [w / 2 + 1, d / 2 + 1.6],
        [-w / 2 - 1, d / 2 + 1.6],
        [-w / 2 - 1, -d / 2 - 1.6],
      ],
      0.05,
      4,
      BLACK,
    );
  });
  return m.build();
}

/** Two brown sails over a playground of coloured rubber, fenced in grey. */
export function sailGround() {
  const m = new Model(350);
  const ring: Point[] = [
    [-19, -6.5],
    [19, -6.5],
    [19, 6.5],
    [-19, 6.5],
  ];
  m.plate({ y: 0.1, p: ring }, paint("#d9803e"));
  for (const [x, z, a, b, hex, y] of [
    [-10, 1.5, 6.5, 4, "#2f68b8", 0.12],
    [6, -1, 7.5, 4.4, "#c94f33", 0.132],
    [13, 2.6, 4, 3, "#4c9a4e", 0.144],
    [-2, -3, 3.6, 2.4, "#e0b04a", 0.156],
  ] as const)
    m.plate(
      {
        y,
        p: oval(a, b, 24, x).map(
          ([u, v]): Point => [
            Math.min(Math.max(u + x, -18.8), 18.8),
            Math.min(Math.max(v + z, -6.3), 6.3),
          ],
        ),
      },
      paint(hex),
    );
  fence(m, [...ring, ring[0]], 0.05, 1.1, STEEL);
  for (const s of [-1, 1]) {
    const corner = (i: number): Vec => {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      return [s * 9 + Math.cos(a) * 11.5, i % 2 ? 6.6 : 3.9, Math.sin(a) * 8.4];
    };
    m.sheet(
      8,
      8,
      (u, v) => {
        const [a, b, c, d] = [corner(0), corner(1), corner(2), corner(3)];
        const pull = 1 - 0.55 * (u * (1 - u) + v * (1 - v));
        const mix = [0, 1, 2].map(
          (k) =>
            (a[k] * (1 - u) + b[k] * u) * (1 - v) +
            (d[k] * (1 - u) + c[k] * u) * v,
        );
        return [s * 9 + (mix[0] - s * 9) * pull, mix[1], mix[2] * pull];
      },
      fabric("#a98256"),
      [16, 16],
    );
    for (let i = 0; i < 4; i++) {
      const [x, y, z] = corner(i);
      m.bar(
        [
          [x * 1.02, 0, z * 1.06],
          [x, y + 0.2, z],
        ],
        0.11,
        STEEL,
        8,
      );
    }
  }
  m.fine = true;
  // Tower with a slide, swings.
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    m.box([-9 + x, 0.1, z], [0.12, 3.1, 0.12], paint("#2b2f33"));
  m.box([-9, 1.5, 0], [2.2, 0.1, 2.2], paint("#e07b32"));
  m.box([-9, 3.1, 0], [2.6, 0.12, 2.6], paint("#8fbf3f"));
  m.box([-6.4, 0.85, 0], [3.3, 0.08, 0.7], paint("#e07b32"), 0);
  for (const s of [-1, 1])
    m.bar(
      [
        [8 + s * 2.2, 0.1, -1],
        [8 + s * 1.9, 2.4, 0],
        [8 + s * 2.2, 0.1, 1],
      ],
      0.06,
      BLACK,
      6,
    );
  m.bar(
    [
      [6.1, 2.4, 0],
      [9.9, 2.4, 0],
    ],
    0.06,
    BLACK,
    6,
  );
  // Along the gap between the two decks, towards the lake.
  const group = m.build();
  group.rotation.y = -0.656;
  return group;
}

/**
 * Gate of JLT Park: a thin crescent of a roof, held by two leaf-shaped masts
 * that lean apart; KartaView 166812, frames 21 and 36.
 */
export function parkGate() {
  const m = new Model(500);
  const grey = metal("#a9adab");
  m.at(0, 0, 0, 0.09, () => {
    // Long axis across the walk (z), points at both ends.
    const edge = (t: number, s: number): Point => [
      s * 3.2 * Math.cos(t) ** 1.3 + 1.6 * Math.cos(t),
      Math.sin(t) * 9.5,
    ];
    for (const lift of [-0.34, 0.12])
      m.sheet(
        20,
        4,
        (u, v) => {
          const t = (u - 0.5) * Math.PI * 0.995;
          const [a, b] = [edge(t, -1), edge(t, 1)];
          return [
            a[0] + (b[0] - a[0]) * v,
            4.3 + Math.cos(t) * Math.sin(Math.PI * v) * lift,
            a[1],
          ];
        },
        paint("#e4e4de", 0.25),
        [19, 6],
      );
    for (const s of [-1, 1]) {
      const at = (k: number, w: number): Vec => [
        1.2 + s * 0.5 + w * 0.3,
        k * 9.6,
        s * (1.1 + k * 2.6) + w,
      ];
      m.sheet(
        2,
        10,
        (u, v) =>
          at(v, (u - 0.5) * 1.5 * Math.sin(Math.PI * (0.12 + 0.88 * v)) ** 0.8),
        grey,
        [1.5, 9.6],
      );
      m.bar([at(0, 0), at(0.5, 0), at(1, 0)], 0.16, grey, 6, 0.03);
      m.box([1.3, 4.1, s * 2.6], [3.6, 0.03, 0.2], lamp("#fff0cf", 1));
    }
  });
  m.fine = true;
  // Steel posts keep cars off the walk.
  for (let i = -6; i <= 6; i++)
    m.bar(
      [
        [13, 0, i * 1.6],
        [13, 1, i * 1.6],
      ],
      0.06,
      STEEL,
      6,
    );
  return m.build();
}

/** Sand playground of JLT Park under brown sails; picture on jlt.ae. */
const SAND: Point[] = [
  [5.6, -32.3],
  [21.2, -26.7],
  [22.8, -11.2],
  [12.3, -0.6],
  [12.9, 12.0],
  [4.1, 25.1],
  [-11.8, 31.3],
  [-25.2, 23.9],
  [-21.3, 8.9],
  [-14.8, 1.7],
  [-9.7, 3.4],
  [-5.1, -4.7],
  [-9.8, -11.8],
  [-7.6, -24.1],
];
export function sandGround() {
  const m = new Model(400);
  m.solid(SAND, -0.3, 0.1, stone("#b9ae9c"), stone("#d3b98f"));
  const brown = fabric("#b98a55");
  const post = paint("#e8e6df");
  // Four three-cornered sails one behind the other along the long side.
  for (const [x, z, a] of [
    [7, -20, 0.3],
    [5, -7, 1.5],
    [-3, 5, 0.6],
    [-11, 18, 1.1],
  ]) {
    const corner = (i: number): Vec => [
      x + Math.cos(a + (i * Math.PI * 2) / 3) * 8.4,
      [3.6, 5.8, 4.6][i],
      z + Math.sin(a + (i * Math.PI * 2) / 3) * 8.4,
    ];
    const [p, q, r] = [corner(0), corner(1), corner(2)];
    m.sheet(
      8,
      8,
      (u, v) => {
        const [i, j, k] = [1 - v, v * (1 - u), v * u];
        // Edges between the posts curve inwards.
        const pull = 1 - 0.62 * (i * j + j * k + k * i);
        return [0, 1, 2].map((n) => {
          const flat = p[n] * i + q[n] * j + r[n] * k;
          const middle = [x, 4.1, z][n];
          return n === 1 ? flat : middle + (flat - middle) * pull;
        }) as Vec;
      },
      brown,
      [10, 10],
    );
    for (const c of [p, q, r])
      m.bar(
        [
          [c[0] + (c[0] - x) * 0.06, 0, c[2] + (c[2] - z) * 0.06],
          [c[0], c[1] + 0.2, c[2]],
        ],
        0.11,
        post,
        8,
      );
  }
  m.fine = true;
  // Climbing tower with orange and green panels on black posts, and a slide.
  const [orange, lime] = [paint("#e0772c"), paint("#a9c23a")];
  m.at(4, 0.1, -8, 0.4, () => {
    for (const s of [-1, 1])
      for (const e of [-1, 1]) m.box([s, 0, e], [0.13, 3.5, 0.13], BLACK);
    m.box([0, 1.4, 0], [2.1, 0.1, 2.1], orange);
    m.box([0, 3.3, 0], [2.4, 0.12, 2.4], lime);
    m.box([0, 1.5, -1], [1.9, 0.9, 0.06], orange);
    m.box([-1, 1.5, 0], [0.06, 0.9, 1.9], lime);
    m.box([2.5, 0.72, 0], [3.1, 0.08, 0.7], orange, 0);
  });
  m.at(-4, 0.1, 6, 1.2, () => {
    for (const s of [-1, 1])
      m.bar(
        [
          [s * 2, 0, -1],
          [s * 1.8, 2.4, 0],
          [s * 2, 0, 1],
        ],
        0.06,
        BLACK,
        6,
      );
    m.bar(
      [
        [-1.8, 2.4, 0],
        [1.8, 2.4, 0],
      ],
      0.06,
      BLACK,
      6,
    );
    for (const s of [-0.8, 0.8]) {
      m.box([s, 0.5, 0], [0.45, 0.04, 0.2], BLACK);
      m.bar(
        [
          [s, 0.5, 0],
          [s, 2.4, 0],
        ],
        0.015,
        STEEL,
        4,
      );
    }
  });
  // Rocking whale of blue boards.
  m.at(-9, 0.1, 17, 0.8, () => {
    for (const s of [-0.35, 0.35])
      m.add(
        new THREE.CylinderGeometry(0.85, 0.85, 0.06, 20)
          .rotateX(Math.PI / 2)
          .translate(0, 0.75, s),
        paint("#1f58b4"),
      );
    m.box([-1, 0.9, 0], [0.5, 0.5, 0.06], paint("#1f58b4"));
  });
  return m.build();
}
