// Sheraton at the basin beside the Mall of the Emirates: two warm wings with a
// round tower of blue glass and a pale dome in the corner between them, over a
// podium of arches. After MOE-003 to 010, 045 and 050 to 052; outline as mapped,
// parapet 98 m and dome 113 m solved from MOE-045 and 050.
import * as THREE from "three";
import {
  facade,
  lamp,
  type Model,
  metal,
  paint,
  tile,
  turned,
  type Vec,
} from "./coat";
import {
  type Arch,
  DEEP,
  domed,
  Front,
  type Lights,
  part,
} from "./emirates-mall-kit";
import { name } from "./jlt-kit";
import type { Point } from "./kit";

/** Metres along the hotel, eastwards, and across it, southwards. */
const at = (a: number, b: number): Point => [
  227.5 + a * 0.9964 + b * 0.0843,
  -159.1 - a * 0.0843 + b * 0.9964,
];
const TURN = 0.0844;

const WARM = "#bb966f";
const warm = paint(WARM, 0.75);
const trim = paint("#d8c9a8", 0.7);
const cream = paint("#e9dfc8", 0.7);
const ROOF = paint("#aba08c");
const black = paint("#26272a");
const BLUE = "#4d7fa3";

const [FOOT, STOREY, ROWS] = [26.4, 3.42, 18];
const EAVES = FOOT + STOREY * ROWS;

type Side = readonly [Point, Point];
const north = (a0: number, a1: number, b: number): Side => [
  at(a1, b),
  at(a0, b),
];
const south = (a0: number, a1: number, b: number): Side => [
  at(a0, b),
  at(a1, b),
];
const west = (b0: number, b1: number, a: number): Side => [
  at(a, b0),
  at(a, b1),
];
const east = (b0: number, b1: number, a: number): Side => [
  at(a, b1),
  at(a, b0),
];

/** One side of a wing: columns of blue panes between tall pilasters. */
function side(m: Model, [p, q]: Side, top: number, columns: number) {
  const f = new Front(m, p, q);
  const w = f.long / columns;
  f.windows(
    facade(WARM, BLUE, {
      pane: w,
      storey: STOREY,
      band: 0.32,
      pier: 0.42,
      depth: 0.3,
    }),
    0,
    f.long,
    FOOT,
    EAVES,
  );
  // Tall arches in the last storey, then an attic with small windows.
  const y = EAVES;
  f.flat(warm, 0, f.long, y, y + 6);
  for (let i = 0; i < columns; i++) {
    const a: Arch = {
      mid: (i + 0.5) * w,
      half: w * 0.29,
      sill: y + 0.5,
      spring: y + 3.6,
      d: 0.06,
      steps: 8,
    };
    f.pane(paint("#5c8db0", 0.35), a);
    f.hood(trim, a, 0.22, 0.14);
  }
  f.block(trim, -0.3, f.long + 0.3, y - 0.3, y + 0.25, 0.4);
  for (let i = 0; i <= columns; i++) {
    const s = Math.min(Math.max(i * w, 0.55), f.long - 0.55);
    f.block(warm, s - 0.55, s + 0.55, FOOT, y - 0.3, 0.35);
  }
  f.block(trim, -0.5, f.long + 0.5, y + 6, y + 6.8, 0.8);
  f.windows(
    facade(WARM, "#3d5468", {
      pane: w,
      storey: top - y - 7.6,
      band: 0.4,
      pier: 0.62,
      depth: 0.25,
    }),
    0,
    f.long,
    y + 6.8,
    top - 0.8,
    -0.25,
  );
  f.block(warm, -0.3, f.long + 0.3, top - 0.8, top, 0.45, -0.3);
  f.block(trim, -0.6, f.long + 0.6, top - 0.35, top + 0.1, 0.8, -0.3);
  f.done();
  return f;
}

const plate = (
  m: Model,
  a0: number,
  a1: number,
  b0: number,
  b1: number,
  y: number,
) => m.plate({ y, p: [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)] }, ROOF);

function towers(m: Model) {
  // Wing along the basin drive, its narrow end to the north.
  const [one, two] = [98.2, 96.4];
  const n = side(m, north(1.4, 20.4, -46.4), one, 4);
  side(m, west(-46.4, -1.6, 1.4), one, 10);
  side(m, east(-46.4, -27, 20.4), one, 4);
  side(m, south(1.4, 20.4, -1.6), one, 4);
  plate(m, 1.4, 20.4, -46.4, -1.6, one - 1);
  // Wing towards the east with a raised, chamfered corner.
  const e = side(m, east(-24.6, -3.4, 70.4), two, 5);
  side(m, south(20.4, 70.4, -3.4), two, 11);
  side(m, north(20.4, 70.4, -24.6), two, 11);
  plate(m, 20.4, 70.4, -24.6, -3.4, two - 1);
  const bay: Point[] = [
    at(60.6, -24.4),
    at(60.6, -26.4),
    at(63, -28.2),
    at(69.4, -28.2),
    at(72.2, -26),
    at(72.2, -19.4),
    at(70.2, -17.6),
  ];
  for (let i = 1; i < bay.length; i++) {
    const f = new Front(m, bay[bay.length - i], bay[bay.length - 1 - i]);
    const top = 100.6;
    f.windows(
      facade(WARM, BLUE, {
        pane: f.long > 4 ? f.long / 2 : f.long,
        storey: STOREY,
        band: 0.32,
        pier: 0.45,
        depth: 0.25,
      }),
      0,
      f.long,
      FOOT,
      EAVES,
    );
    f.flat(warm, 0, f.long, EAVES, top);
    for (const y of [EAVES, EAVES + 6.2, top - 0.5])
      f.block(trim, -0.2, f.long + 0.2, y, y + 0.55, 0.6);
    f.pane(paint("#38536a", 0.3), {
      mid: f.long / 2,
      half: Math.min(f.long * 0.3, 1.2),
      sill: EAVES + 1,
      spring: EAVES + 4,
      d: 0.05,
      steps: 6,
    });
    f.pane(paint("#38536a", 0.3), {
      mid: f.long / 2,
      half: Math.min(f.long * 0.3, 1.1),
      sill: EAVES + 7.4,
      spring: EAVES + 9.2,
      d: 0.05,
      steps: 6,
    });
    f.done();
  }
  m.plate({ y: 100.6, p: [...bay, at(60.6, -17.6)] }, ROOF);
  return { n, e };
}

/** Round glass tower and its dome. */
function drum(m: Model) {
  const [x, z] = at(21.4, -19.6);
  const r = 11.4;
  const glass = facade("#8fa3ad", "#3f7cae", {
    pane: 1.98,
    storey: STOREY,
    band: 0.1,
    pier: 0.05,
    depth: 0.08,
  });
  const n = 36;
  m.sheet(
    n,
    1,
    (u, v) => {
      const a = -u * Math.PI * 2;
      return [x + Math.cos(a) * r, FOOT + v * (96 - FOOT), z + Math.sin(a) * r];
    },
    glass,
    [2 * Math.PI * r, 96 - FOOT],
  );
  turned(
    m,
    [x, 95.6, z],
    [
      [r - 0.4, 0],
      [r + 0.9, 0.5],
      [r + 0.9, 2.2],
      [r - 0.2, 2.6],
      [r - 0.2, 5],
      [r + 0.6, 5.4],
      [r + 0.6, 6.2],
      [r - 1.2, 6.4],
      [r - 1.2, 7],
      [2, 7.2],
    ],
    warm,
    36,
  );
  domed(
    m,
    [x, 102.2, z],
    9.9,
    9.4,
    tile("#8fc0c2", 0.75),
    paint("#e3ecea", 0.9),
    {
      sides: 32,
      ribs: 12,
      wide: 0.16,
    },
  );
  turned(
    m,
    [x, 111.4, z],
    [
      [0.9, 0],
      [0.9, 0.7],
      [0.3, 1],
      [0.28, 2.4],
      [0.02, 6],
    ],
    metal("#d5d2c6", 0.5),
    10,
  );
}

const SIDES: Side[] = [
  north(0, 35.4, -48.2),
  east(-48.2, -36, 35.4),
  [at(39.8, -31), at(35.4, -36)],
  north(39.8, 72.4, -31),
  east(-31, 0, 72.4),
  west(-48.2, 0, 0),
];

function podium(m: Model, lights: Lights) {
  const ring = [
    at(0, 0),
    at(0, -48.2),
    at(35.4, -48.2),
    at(35.4, -36),
    at(39.8, -31),
    at(72.4, -31),
    at(72.4, 0),
  ];
  m.plate({ y: FOOT - 0.2, p: ring }, ROOF);
  for (const [k, [p, q]] of SIDES.entries()) {
    const f = new Front(m, p, q);
    const back = k === 5;
    const n = Math.max(Math.round(f.long / 9), 1);
    const w = f.long / n;
    const pier = f.long < 8 ? 0.45 : 1.4;
    for (let i = 0; i < n; i++) {
      const s = i * w;
      // Drive or shop behind an arch two storeys high.
      const a: Arch = {
        half: w / 2 - 1.6,
        spring: 5.2,
        tall: Math.min(w / 2 - 1.6, 2.9),
        depth: 1.4,
        steps: 10,
      };
      f.arch(warm, [s, s + w, DEEP, 9], a);
      f.pane(cream, { ...a, mid: s + w / 2, sill: 4.9, d: -0.5 });
      f.hood(trim, { ...a, mid: s + w / 2, sill: 5.2 }, 0.4, 0.2);
      // Three storeys of windows in a cream field.
      f.windows(
        facade("#e6dac0", "#7ea3bd", {
          pane: (w - 2 * pier) / 4,
          storey: 4.1,
          band: 0.46,
          pier: 0.18,
          depth: 0.3,
        }),
        s + pier,
        s + w - pier,
        10.4,
        22.7,
        -0.1,
      );
      // Open loggia with a balustrade under the main cornice.
      f.flat(paint("#54483b", 0.4), s + pier, s + w - pier, 22.7, 25.2, -1.6);
      f.block(trim, s + pier, s + w - pier, 22.7, 23.7, 0, -0.3);
      f.block(cream, s + pier, s + w - pier, 24.8, 25.2, 0, -1.6);
    }
    for (let i = 0; i <= n; i++) {
      const s = Math.min(Math.max(i * w, pier), f.long - pier);
      f.block(warm, s - pier, s + pier, 10.4, 25.2, 0.35, -1.6);
      f.block(black, s - pier - 0.1, s + pier + 0.1, DEEP, 1.9, 0.3);
      f.block(trim, s - pier - 0.2, s + pier + 0.2, 4.5, 5.2, 0.4);
    }
    f.block(trim, -0.4, f.long + 0.4, 9, 9.6, 0.5);
    f.block(cream, -0.7, f.long + 0.7, 9.6, 10.4, 1);
    f.block(trim, -0.5, f.long + 0.5, 25.2, 25.8, 0.6);
    f.block(trim, -0.8, f.long + 0.8, 25.8, FOOT, 1);
    if (!back) {
      const [a, b] = [f.at(0, 0, -6), f.at(f.long, 0, -6)];
      lights.wall([a[0], a[2]], [b[0], b[2]], DEEP, 5, "#c79a5c", "#5a4a38");
    }
    f.done();
  }
}

/** Curved balcony, glass vault and leaning roofs over the front door. */
function porch(m: Model) {
  const [cx, cz] = at(37.6, -33.4);
  // The way in looks north-east; k runs out of the corner, s across it.
  const out: Point = [Math.SQRT1_2, -Math.SQRT1_2];
  const put = (s: number, y: number, k: number): Vec => [
    cx + out[0] * k - out[1] * s,
    y,
    cz + out[1] * k + out[0] * s,
  ];
  const n = 14;
  for (const [y0, y1] of [
    [21.4, 22.7],
    [23.5, 23.8],
  ])
    m.sheet(
      n,
      1,
      (u, v) => {
        const a = (u - 0.5) * Math.PI * 0.95;
        return put(-Math.sin(a) * 5.4, y0 + (y1 - y0) * v, Math.cos(a) * 3.6);
      },
      cream,
    );
  m.sheet(
    n,
    1,
    (u, v) => {
      const a = (u - 0.5) * Math.PI * 0.95 * (v ? 1 : -1);
      return v
        ? put(-Math.sin(a) * 5.4, 21.4, Math.cos(a) * 3.6)
        : put(Math.sin(a) * 0.1, 20.4, 0);
    },
    cream,
  );
  const wood = paint("#c49a6c", 0.75);
  const under = paint("#6b5a49", 0.7);
  // Two wings that rise outwards from the vault.
  for (const e of [-1, 1]) {
    const p = (s: number, k: number, y: number) => put(e * s, y, k);
    const corners: [number, number, number][] = [
      [3, 1, 6.3],
      [11.5, 1.5, 7.3],
      [12.5, 10.6, 7.5],
      [3, 12.6, 6.3],
    ];
    const [low, high] = [0, 0.75].map((h) =>
      corners.map(([s, k, y]) => p(s, k, y + h)),
    );
    for (const [q, f] of [
      [low, under],
      [high, wood],
    ] as const)
      m.sheet(1, 1, (u, v) => q[v ? (u ? 2 : 3) : u ? 1 : 0], f);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      m.sheet(1, 1, (u, v) => (v ? high : low)[u ? j : i], wood);
    }
    for (const [s, k] of [
      [4, 11.4],
      [11.2, 9.6],
      [4, 4.6],
    ]) {
      const [x, , z] = p(s, k, 0);
      m.bar(
        [
          [x, -0.8, z],
          [x, 6.7, z],
        ],
        0.55,
        wood,
        12,
      );
      m.box([x, 6.1, z], [1.2, 0.12, 1.2], lamp("#ffd9a0", 0.9));
    }
  }
  // Barrel vault between them, open to the drive.
  const arc =
    (r: number, k: number, y = 6.4) =>
    (u: number) => {
      const a = Math.PI * u;
      return put(-Math.cos(a) * r, y + Math.sin(a) * r, k);
    };
  m.sheet(
    12,
    4,
    (u, v) => arc(3.1, 1 + v * 10.8)(u),
    facade("#a98e70", "#6b8693", {
      pane: 1.2,
      storey: 1.4,
      band: 0.1,
      pier: 0.08,
      depth: 0.05,
    }),
    [9.7, 10.8],
  );
  for (const [r0, r1, k0, k1] of [
    [3.05, 4, 11.7, 13.1],
    [3.05, 3.5, 6, 6.5],
  ]) {
    for (const [r, a, b] of [
      [r1, k0, k1],
      [r0, k1, k0],
    ])
      m.sheet(14, 1, (u, v) => arc(r, v ? b : a)(u), wood);
    m.sheet(14, 1, (u, v) => arc(v ? r1 : r0, k1)(u), wood);
  }
  // Glass doors with the hotel's round mark above them.
  m.sheet(
    1,
    1,
    (u, v) => put(3.4 - 6.8 * u, DEEP + v * (6 - DEEP), 0.6),
    facade("#2b2a28", "#b9b19c", {
      pane: 1.7,
      storey: 3,
      band: 0.05,
      pier: 0.05,
      depth: 0.1,
    }),
    [6.8, 6 - DEEP],
  );
  m.add(
    new THREE.CylinderGeometry(0.9, 0.9, 0.12, 20)
      .rotateX(Math.PI / 2)
      .rotateY(Math.PI * 0.75)
      .translate(...put(0, 7.6, 0.75)),
    lamp("#f1e7cf", 0.8),
  );
  // Clay pots with clipped plants beside the piers.
  m.fine = true;
  for (const [s, k] of [
    [-5.6, 3],
    [-7.4, 3.2],
    [5.6, 3],
    [7.4, 3.2],
    [-13.4, 8],
    [13.4, 8],
  ]) {
    const [x, , z] = put(s, 0, k);
    m.add(
      new THREE.CylinderGeometry(0.6, 0.4, 1.1, 12).translate(x, 0.1, z),
      black,
    );
    m.add(
      new THREE.SphereGeometry(0.75, 8, 6).translate(x, 1.2, z),
      paint("#4f6b34"),
    );
  }
  m.fine = false;
  return put;
}

const AT: Point = [250, -184];
export const sheraton = part(
  "Sheraton Mall of the Emirates",
  AT,
  3.2,
  600,
  (m, lights, drop) => {
    podium(m, lights);
    const { n, e } = towers(m);
    drum(m);
    const put = porch(m);
    // Chillers on both roofs.
    for (const [a, b, w, y] of [
      [11, -12, 7, 97.2],
      [11, -24, 6, 97.2],
      [38, -13, 10, 95.4],
      [54, -13, 8, 95.4],
    ]) {
      const [x, z] = at(a, b);
      m.box([x, y, z], [w, 2.2, 5], metal("#a7acad"), TURN);
    }
    const word = (
      text: string,
      wide: number,
      [x, y, z]: Vec,
      turn: number,
      hex: string,
    ) =>
      name(text, wide, hex, [[[x - AT[0], y + drop, z - AT[1]], turn]], {
        reach: 1400,
      });
    return [
      word("Sheraton", 13.6, n.at(n.long / 2, 94.2, 0.7), n.turn, "#4a3f38"),
      word("شيراتون", 10.4, e.at(6.8, 92.8, 0.7), e.turn, "#4a3f38"),
      word("SHERATON", 6.2, put(0, 15.6, 2.4), Math.PI * 0.75, "#5b4a3a"),
    ];
  },
);
