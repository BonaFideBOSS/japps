// The front of Dubai Mall on the boulevard, Fashion Avenue, and Burj Plaza with
// its wide steps at the other end of the lake. After pictures of 2026; what the
// mall shows further east is guessed from the same few bays.
import * as THREE from "three";
import {
  chrome,
  type Finish,
  facade,
  finned,
  lamp,
  type Model,
  metal,
  paint,
  panels,
  stone,
  type Vec,
} from "./coat";
import {
  along,
  arc,
  BAND,
  BLACK,
  band,
  bed,
  beside,
  collar,
  DARK,
  GRANITE,
  glim,
  glow,
  groundAt,
  HEDGE,
  hem,
  inside,
  lay,
  PETALS,
  place,
  ring,
  runs,
  SLABS,
  STEEL,
  STRINGS,
  wall,
} from "./downtown-kit";
import { capitals } from "./downtown-words";
import type { Point } from "./kit";
import { flags } from "./marina-walk-skin";
import { wingsOfMexico } from "./sculptures";
import { landmarkSkin } from "./skin";

const SAND = stone("#c2ac8b", 0.85);
const NIGHT = metal("#1c1e22");
const EDGE = lamp("#f5f2e8", 1);

// biome-ignore format: a list of places
/** The mapped wall from the entrance eastwards. */
const FRONT: Point[] = [[54.8, -203.4], [60.5, -207.5], [66.9, -211.1], [73.6, -213.9], [80.6, -216], [88.6, -217.3], [96.7, -217.7], [104.8, -217.1], [112.7, -215.5], [120.4, -212.9], [128.3, -211.9], [135.8, -217], [148.8, -208.5], [162.9, -214.6], [170, -208.7]];
/** Olive trees with lights on the way to the doors, planted by the map. */
// biome-ignore format: a list of places
export const OLIVES: Point[] = [[19, -216], [25.6, -211], [32, -206], [26.6, -223.6], [33, -218.6], [39.4, -213.6]];

const face = (a: Point, b: Point) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);

function avenue(m: Model) {
  const g = groundAt(50, -200);
  const top = g + 24;
  // Round hall with golden fins in a wide opening.
  const [cx, cz, r] = [36, -180.4, 10.8];
  const [from, to] = [Math.PI * 0.78, Math.PI * 1.86];
  const line = (d: number) => arc(cx, cz, r + d, to, from, 22).reverse();
  const at = (y: number, p: Point[]) => p.map(([x, z]): Vec => [x, y, z]);
  m.run(
    at(0, line(0)),
    [
      [0, 0],
      [0, g + 8.4],
    ].reverse() as Point[],
    SAND,
  );
  m.run(
    at(0, line(0)),
    [
      [0, g + 20],
      [0, top],
    ].reverse() as Point[],
    SAND,
  );
  m.run(
    at(0, line(0)),
    [
      [3, top],
      [0.1, top],
    ],
    SAND,
  );
  m.run(
    at(0, line(-1.6)),
    [
      [0, g + 8.4],
      [0, g + 20],
    ].reverse() as Point[],
    paint("#8a5a22", 0.9),
  );
  m.run(
    at(0, line(0)),
    [
      [0, g + 20],
      [1.6, g + 20],
    ],
    SAND,
  );
  m.run(
    at(0, line(0)),
    [
      [1.6, g + 8.4],
      [0, g + 8.4],
    ],
    SAND,
  );
  const fin = paint("#e2b469", 0.8);
  for (const {
    at: [x, z],
    turn,
  } of along(line(-0.8), 0.95))
    m.box([x, g + 8.4, z], [0.16, 11.6, 1.3], fin, turn);
  // Ribs of stone below them.
  for (const {
    at: [x, z],
    turn,
  } of along(line(0.15), 1.5))
    m.box([x, g, z], [0.5, 8.2, 0.5], SAND, turn);
  // Flat wall with the great screen beside it, seen across the garden.
  const [a, b]: Point[] = [
    [27.2, -186.4],
    [14.6, -171],
  ];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  m.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, face(b, a) + Math.PI, () => {
    m.box([0, 0, -2], [l, top + 0.6, 4], SAND);
    m.box([0.6, g + 8.2, 0.06], [13.4, 13.2, 0.1], NIGHT);
    screen(m, [0.6, g + 8.5, 0.16], 12.8, 12.6);
  });
  m.box([24, 0, -170], [9, top, 10], SAND, 0.1);
  // Black wall with the name between two blades, the doors under it.
  const [p, q]: Point[] = [
    [44.2, -193.4],
    [55.4, -204.6],
  ];
  const w = Math.hypot(q[0] - p[0], q[1] - p[1]);
  m.at((p[0] + q[0]) / 2, g, (p[1] + q[1]) / 2, face(q, p), () => {
    m.box([0, 7, 0.4], [w, 15.6, 1.4], NIGHT);
    m.box([0, 22.6, 0.5], [w + 0.3, 0.22, 1.7], EDGE);
    m.box([w / 2 + 0.4, 0, 1.2], [0.9, 25, 2.6], NIGHT);
    m.box(
      [0, 0, 0.2],
      [w, 7, 0.6],
      facade("#6b5a44", "#d9b88a", {
        pane: 2.4,
        storey: 7,
        band: 0.05,
        pier: 0.05,
        depth: 0.2,
      }),
    );
    m.box(
      [0, 5.2, 0.45],
      [w, 3.6, 0.9],
      finned("#b98d4e", "#6b4a20", 0.4, 0.4),
    );
    capitals(m, "THE DUBAI MALL", [0, 9.5, 1.2], 0.95, EDGE);
    m.box([0, 4.6, 4.4], [w + 2, 0.7, 8], paint("#efece4", 0.9));
    capitals(m, "FASHION AVENUE", [0, 4.72, 8.46], 0.42, BLACK);
    for (const s of [-1, 1])
      m.box([s * (w / 2 - 0.4), 0, 7.6], [0.4, 4.6, 0.4], STEEL);
  });
  // Bays of the shops: golden slats, dark glass and pale stone in turn.
  const slats = finned("#d9a951", "#5b3c14", 3.2, 0.62);
  const bays: Finish[] = [
    slats,
    facade("#26282c", "#3c4348", {
      pane: 2.2,
      storey: 7,
      band: 0.03,
      pier: 0.04,
      depth: 0.3,
    }),
    panels("#d8cdb8", 2.4, 3.5, 0, 0.5),
  ];
  FRONT.slice(1).forEach((end, i) => {
    const start = FRONT[i];
    const turn = face(end, start);
    const wide = Math.hypot(end[0] - start[0], end[1] - start[1]);
    const h = [19.4, 21, 20.4][i % 3];
    m.at((start[0] + end[0]) / 2, g, (start[1] + end[1]) / 2, turn, () => {
      m.box([0, 6.4, 0.3], [wide + 0.3, h - 6.4, 0.9], bays[(i >> 1) % 3]);
      m.box([0, h, 0.35], [wide + 0.35, 0.2, 1.1], EDGE);
      m.box(
        [0, 0, 0.1],
        [wide + 0.2, 6.1, 0.4],
        facade("#3a3632", "#e0bd8c", {
          pane: wide / 2,
          storey: 6.1,
          band: 0.06,
          pier: 0.06,
          depth: 0.2,
        }),
      );
      m.box([0, 6, 0.8], [wide + 0.3, 0.4, 2.4], NIGHT);
    });
  });
}

/** A picture of light: soft shapes that belong to nobody. */
function screen(m: Model, [x, y, z]: Vec, w: number, h: number) {
  m.box([x, y, z], [w, h, 0.05], lamp("#ded3d6", 0.75));
  for (const [u, v, a, b, hex] of [
    [-0.18, 0.12, 0.5, 0.62, "#c9a9ae"],
    [0.2, 0.05, 0.36, 0.42, "#8f6f86"],
    [0.05, 0.5, 0.3, 0.3, "#efe6e2"],
  ] as [number, number, number, number, string][])
    m.sheet(
      10,
      1,
      (s, t) => {
        const k = s * Math.PI;
        const up = (Math.sin(k) * b * h + 0.05) * t;
        return [
          x + u * w - Math.cos(k) * (a * w) * 0.5,
          y + v * h * 0.4 + up,
          z + 0.05 + v * 0.02,
        ];
      },
      lamp(hex, 0.7),
    );
}

/** Garden in front of the doors: hedges in a fan and the walk between trees. */
function approach(m: Model) {
  // It ends at the drive that turns round it.
  // biome-ignore format: a list of places
  lay(m, [[67.9, -242.1], [19.4, -229], [18.1, -226.2], [17, -221.3], [16.7, -218.5], [17.4, -214.2], [19.3, -210.3], [22.2, -207.3], [24.5, -206.3], [27.4, -205.6], [30.4, -205.1], [33.2, -205.1], [35.7, -205.6], [38.1, -206.5], [41.9, -209.5], [48.8, -215.9], [52.8, -219], [61.3, -224.2], [66.4, -226.5], [78, -240]], 0.225, SLABS);
  // biome-ignore format: a list of places
  const strips: Point[][] = [
    [[19.6, -222.4], [23.5, -226.6], [30.4, -219.6], [26.6, -215.6]],
    [[36.4, -227.2], [44, -220.6], [47.2, -217.8], [40, -211.4], [37.4, -214.2]],
    [[40.6, -232.6], [47, -225.4], [50.8, -228.8], [44.2, -234.2]],
    [[49.2, -234.8], [54.4, -229.2], [57, -231.8], [51.8, -236.6]],
    [[56, -237], [60, -232.8], [62.4, -235], [58.6, -238.6]],
  ];
  strips.forEach((s, i) => {
    bed(m, s, i % 3 === 2 ? 0.35 : 0.5, i % 3 === 2 ? PETALS : HEDGE);
  });
  band(
    m,
    [
      [17.2, -219.1],
      [32.2, -205.6],
    ],
    0.7,
    0.27,
    BAND,
  );
  for (const p of OLIVES) glow(m, p, STRINGS, 0.45);
  m.fine = true;
  for (const p of [
    [21.5, -209.5],
    [29, -207],
    [48, -222],
    [52, -232],
  ] as Point[])
    glim(m, p);
  m.fine = false;
  // Gate of the private drive: bent steel, slats of dark wood behind it.
  const g = groundAt(-10, -196);
  m.run(
    arc(-4, -199, 5.4, Math.PI * 0.95, Math.PI * 1.75, 12).map(
      ([x, z]): Vec => [x, g, z],
    ),
    [
      [0.2, 0],
      [0.2, 4.2],
      [-0.2, 4.2],
      [-0.2, 0],
    ],
    panels("#c2bab0", 1.8, 2.1, 0, 0.5),
  );
  // Two leaves beside the ramp, which passes between them.
  for (const [s, wide] of [
    [-3.74, 1.5],
    [4.03, 1],
  ])
    m.box(
      [-13 + s * Math.cos(0.35), g, -193 + s * Math.sin(0.35)],
      [wide, 3.4, 0.5],
      finned("#8a4526", "#3a1a0c", 6, 0.35),
      -0.35,
    );
  for (const [x, z] of [
    [-3, -204],
    [-19, -190],
  ] as Point[])
    m.box([x, g, z], [2, 3.6, 2], SAND, -0.35);
}

// ----- Burj Plaza -----

const BRICK = flags("#8f6d65", "#745b55", 0.3, 0.15, 0.26);
const CREAM = flags("#bfb29f", "#9d9384", 0.9, 0.6, 0.3);
// biome-ignore format: a list of places
export const FLOOR: Point[] = [[62, 552], [69.5, 566], [80.5, 585.4], [95, 641], [122.4, 637.6], [131.6, 624.6], [116.5, 573], [120.4, 566.2], [128, 545]];
// biome-ignore format: a list of places
/** Palms of the plaza in their beds, planted by sites/downtown.json. */
export const PLAZA_PALMS: Point[] = [[73.5, 577], [79.4, 592], [84.6, 606], [89.6, 620.5], [112.6, 578], [117, 592], [121, 605.5]];
/** How far the steps climb above the ground of the map. */
export const RISE = 2.2;

function plazaFloor(m: Model) {
  lay(m, FLOOR, 0.12, BRICK);
  const middle = (t: number, s: number): Point => [
    88 + t * 20 + s * 15,
    560 + t * 78 - s * 4.6,
  ];
  // Pale stripes cross in long diamonds.
  for (const [a, b] of [
    [
      [0, -1.6],
      [0.36, 1.4],
    ],
    [
      [0, 1.4],
      [0.36, -1.6],
    ],
    [
      [0.36, -1.6],
      [0.72, 1.4],
    ],
    [
      [0.36, 1.4],
      [0.72, -1.6],
    ],
    [
      [0.72, -1.6],
      [1.06, 1.4],
    ],
    [
      [0.72, 1.4],
      [1.06, -1.6],
    ],
    [
      [0, -0.1],
      [1.06, -0.1],
    ],
  ]) {
    const [p, q] = [middle(a[0], a[1]), middle(b[0], b[1])];
    const line = Array.from(
      { length: 31 },
      (_, i): Point => [
        p[0] + ((q[0] - p[0]) * i) / 30,
        p[1] + ((q[1] - p[1]) * i) / 30,
      ],
    );
    for (const part of runs(line, (v) => inside(v, FLOOR)))
      band(m, part, 0.9, 0.16, CREAM);
  }
  for (const p of PLAZA_PALMS) collar(m, p, 0.32, 1, 0.5);
  m.fine = true;
  for (const [x, z] of [
    [72.8, 583.6],
    [78, 595.7],
    [82.2, 607.9],
    [85.3, 618.4],
    [88.7, 631.1],
    [113.6, 581.3],
    [117.1, 592.2],
    [120.3, 603.7],
    [123.5, 612.1],
  ] as Point[]) {
    const s = x > 100 ? -1 : 1;
    m.box(
      [x + s * 2, groundAt(x, z) + 0.1, z],
      [2.4, 0.5, 0.8],
      paint("#8f2f2a", 0.15),
      1.3,
    );
  }
  m.fine = false;
}

/** Wide steps from the plaza to the boulevard, with everything on top. */
function stairs(m: Model) {
  const g = groundAt(108, 640);
  const grey = stone("#a29e94", 0.28);
  const [a, b]: Point[] = [
    [94.6, 642.6],
    [124.2, 636.4],
  ];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  // Way up, away from the lake.
  const spot = (s: number, d: number): Point => [
    a[0] + u * s - v * d,
    a[1] + v * s + u * d,
  ];
  const n = 13;
  const [p, q] = [spot(0, 0), spot(l, 0)];
  m.run(
    [
      [q[0], g, q[1]],
      [p[0], g, p[1]],
    ],
    Array.from({ length: n * 2 + 1 }, (_, i): Point => {
      const [k, up] = [Math.floor(i / 2), i % 2];
      return [-(k * 0.82), 0.1 + ((k + up) * RISE) / n];
    }),
    grey,
  );
  const deck = [
    spot(-1, n * 0.82 - 0.5),
    spot(l + 4, n * 0.82 - 0.5),
    spot(l + 6, 19),
    spot(-3, 19),
  ];
  const y = g + 0.1 + RISE;
  lay(m, deck, y, flags("#b08a72", "#8f7360", 0.9, 0.45, 0.3), { level: 0 });
  // Down again to the pavement in a few long steps.
  for (let i = 0; i < 5; i++) {
    const line = [spot(-3, 19 + i * 0.9), spot(l + 6, 19 + i * 0.9)];
    const h = y - (i * RISE) / 5;
    m.run(
      line.map(([x, z]): Vec => [x, h, z]),
      [
        [0, -RISE / 5],
        [0, 0],
        [-0.95, 0],
      ],
      grey,
    );
  }
  for (const [s, d0, d1] of [
    [-1.2, 0, 19],
    [l + 4.6, 4, 19],
  ]) {
    const [e, f] = [spot(s, d0), spot(s, d1)];
    m.run(
      [
        [e[0], g, e[1]],
        [f[0], g, f[1]],
      ],
      [
        [0.5, 0],
        [0.5, RISE + 1.1],
        [-0.5, RISE + 1.1],
        [-0.5, 0],
      ],
      GRANITE,
    );
  }
  // Tubes of the slide, its tower with stairs and the board with the name.
  const from = spot(-4.6, 17);
  m.at(from[0], y, from[1], 0.2, () => {
    for (const [x, z] of [
      [-1.3, -1.3],
      [1.3, -1.3],
      [1.3, 1.3],
      [-1.3, 1.3],
    ])
      m.box([x, -1, z], [0.18, 7.6, 0.18], STEEL);
    m.box([0, 4.2, 0], [3, 0.2, 3], STEEL);
    m.box([0, 6.6, 0], [3.2, 0.16, 3.2], NIGHT);
    m.box([0.4, 3.4, 1.7], [4.4, 2, 0.16], NIGHT);
    capitals(m, "DOWNTOWN", [0.4, 4.6, 1.8], 0.42, EDGE);
    capitals(m, "SLIDE", [0.4, 3.66, 1.8], 0.72, EDGE);
    m.sheet(1, 1, (s, t) => [-5.6 + s * 4.4, s * 4.2, (t - 0.5) * 1.3], STEEL);
  });
  const down = spot(-3.4, -7);
  const tube = Array.from({ length: 19 }, (_, i): Vec => {
    const t = i / 18;
    const bend = Math.sin(t * Math.PI * 2.4) * 1.9;
    return [
      from[0] + (down[0] - from[0]) * t + bend * u,
      y + 4.9 - (y + 4.9 - g - 0.9) * t ** 0.92,
      from[1] + (down[1] - from[1]) * t + bend * v,
    ];
  });
  m.bar(tube, 0.52, chrome("#c9ced1", 0.1), 9);
  // Round house of steel panels under a white ring that ends before the boulevard.
  const [kx, kz] = [107.5, 671.8];
  const k = groundAt(kx, kz) + 0.2;
  m.solid(
    ring(kx, kz, 4.4, 18),
    k,
    k + 3.7,
    panels("#b4b8bb", 1.5, 1.25, 0, 0.4),
    DARK,
  );
  m.solid(
    ring(kx - 1, kz, 9, 28),
    k + 3.7,
    k + 4.35,
    paint("#e3e5e5", 0.4),
    paint("#d5d7d6"),
  );
  m.plate({ y: k + 3.66, p: ring(kx - 1, kz, 8.8, 28) }, paint("#e9e6dc", 0.9));
  for (let i = 0; i < 6; i++) {
    const t = i * 1.05 + 0.3;
    m.bar(
      [
        [kx - 1 + Math.cos(t) * 7.4, k, kz + Math.sin(t) * 7.4],
        [kx - 1 + Math.cos(t) * 7.4, k + 3.8, kz + Math.sin(t) * 7.4],
      ],
      0.24,
      STEEL,
      8,
    );
  }
}

/** Dark glass house of the restaurant beside the steps. */
function brasserie(m: Model) {
  const g = groundAt(128, 634);
  // biome-ignore format: a list of places
  const plan: Point[] = [[119.8, 628], [131.8, 624.6], [135.6, 636.8], [147, 632.8], [162.4, 628.6], [166.6, 641.4], [128.6, 654]];
  const dark = metal("#34363a");
  m.solid(
    plan,
    g,
    g + 4.4,
    facade("#2e3033", "#53686c", {
      pane: 1.8,
      storey: 4.4,
      band: 0.08,
      pier: 0.05,
      depth: 0.2,
    }),
    dark,
  );
  const inner = beside(plan, 1.3, true);
  m.solid(
    inner,
    g + 4.4,
    g + 9,
    facade("#2e3033", "#4d6266", {
      pane: 1.8,
      storey: 4.6,
      band: 0.08,
      pier: 0.05,
      depth: 0.2,
    }),
    dark,
  );
  // Roof like a bent sheet with a sharp nose over the steps.
  const eave = beside(plan, -2.6, true);
  m.solid(eave, g + 9, g + 9.7, dark, paint("#5b5c5d"));
  hem(
    m,
    [...plan].reverse(),
    [
      [0, g + 4.3],
      [0.9, g + 4.4],
      [0.9, g + 4.8],
      [0, g + 4.8],
    ].map(([x, y]): Point => [x, y - g]),
    dark,
  );
  m.box([129.4, g, 652], [4, 9, 2.4], paint("#7c3b2c", 0.3), 0.3);
  m.at(123.4, g + 4.95, 638.6, -1.245, () =>
    capitals(m, "FOUQUET'S", [0, 0, 1.4], 0.8, lamp("#f4c860", 1)),
  );
  m.fine = true;
  for (const [x, z] of [
    [116.6, 616.5],
    [118.4, 621.8],
    [120, 627],
  ] as Point[]) {
    const y = groundAt(x, z) + 0.1;
    m.bar(
      [
        [x, y, z],
        [x, y + 2.8, z],
      ],
      0.05,
      BLACK,
      5,
    );
    m.bar(
      [
        [x, y + 2, z],
        [x, y + 3.1, z],
      ],
      1.6,
      paint("#b3131f", 0.2),
      8,
      0.05,
    );
  }
  wall(
    m,
    [
      [115, 612.5],
      [117.8, 624.4],
    ],
    0.6,
    0.6,
    HEDGE,
  );
  m.fine = false;
}

export const fashionAvenue = () =>
  place(MALL_AT, 420, (m) => {
    avenue(m);
    approach(m);
  });
export const burjPlaza = () =>
  place(PLAZA, 420, (m) => {
    plazaFloor(m);
    stairs(m);
    brasserie(m);
  });
/** The bronze wings stand at the head of the steps. */
export const wings = () => {
  const group = wingsOfMexico(landmarkSkin());
  group.traverse((o) => {
    if (o instanceof THREE.Mesh) o.geometry.translate(0, RISE + 0.1, 0);
  });
  return group;
};
export const WINGS: Point = [112.5, 652.5];
export const MALL_AT: Point = [45, -205];
export const PLAZA: Point = [105, 615];
