// What stands on the promenade of the Dubai Mall all year: hedges behind stone
// benches, red parasols, kiosks, white letters, planters and bollards at the
// square, the Public pavilion, and the footbridge from the mall to the Address.
import {
  fabric,
  finned,
  lamp,
  leaf,
  type Model,
  metal,
  oval,
  paint,
  paved,
  turned,
  type Vec,
} from "./coat";
import { lettering } from "./dubai-mall";
import type { Point } from "./kit";
import {
  flat,
  GLOW,
  groundAt,
  placed,
  plane,
  railing,
  slab,
  TIMBER,
  thread,
} from "./lake-kit";

const HEDGE = leaf("#567a38");
const KERB = paint("#c9c4b8", 0.35);
const SEAT = paint("#7a4c33", 0.3);
const RED = fabric("#c4202c", 0.35);
const TEAL = fabric("#2f9c9c", 0.35);
const CREAM = fabric("#e6dccb", 0.35);
const STEEL = metal("#a9afb0", 0.25);
const FRAME = metal("#7f9a9b", 0.35);
const WHITE = paint("#eceae4", 0.6);

/** Fronts of the mall as mapped, and how far before them the hedges stand. */
const WEST: Point[] = [
  [239, 36],
  [252, 46],
  [264, 56],
  [275, 68],
  [285, 81],
  [294, 97],
  [299.5, 110],
];
const EAST: Point[] = [
  [372, 151.5],
  [387, 164.5],
  [407, 179],
  [428, 190],
  [444, 197.5],
];

const BEAD = lamp("#ffe2a8", 1);
/** The mapped palms along the mall. */
const PALMS: Point[] = [
  [418.2, 196.9],
  [410.7, 192.2],
  [401.9, 187],
  [394.5, 182.1],
  [386.6, 178.7],
  [378.5, 174.7],
  [371.1, 172],
  [361.5, 169.1],
  [299.3, 121.8],
  [297.8, 113.7],
  [293.8, 106.2],
  [288.3, 98.2],
  [283.7, 91.6],
  [278, 85.5],
  [272.9, 78.2],
  [266.8, 71.5],
  [259.9, 65.2],
  [252.7, 59.3],
  [197.1, 60.3],
  [176.9, 65.3],
  [165.8, 64.7],
  [149.3, 74.7],
  [140.7, 81.2],
];

function umbrella(m: Model, x: number, z: number, look: typeof RED, r = 1.7) {
  const y = groundAt(x, z) + 0.1;
  const ring = (k: number): Point[] =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([u, v]): Point => [x + u * k, z + v * k]);
  m.tower(
    [
      { y: y + 2.45, p: ring(r) },
      { y: y + 2.62, p: ring(r) },
      { y: y + 3.1, p: ring(0.12) },
    ],
    look,
    look,
  );
  m.fine = true;
  m.bar(
    [
      [x, y, z],
      [x, y + 3, z],
    ],
    0.045,
    STEEL,
    5,
  );
  m.fine = false;
}

/** Benches, hedge and parasols along one front of the mall. */
function terrace(m: Model, path: Point[], looks: (typeof RED)[]) {
  path.slice(1).forEach((b, i) => {
    const f = plane(path[i], b);
    const [c, , e] = f.at(f.l / 2, 0, 10);
    const g = groundAt(c, e) + 0.14;
    const [u0, u1] = [1.1, f.l - 1.1];
    slab(m, f, [u0, u1, g - 0.4, g + 0.5, 9.4, 11.4], KERB);
    slab(m, f, [u0 + 0.1, u1 - 0.1, g + 0.5, g + 1.35, 9.6, 10.7], HEDGE);
    slab(m, f, [u0 + 1.2, u0 + 4, g + 0.5, g + 0.58, 10.8, 11.42], SEAT);
    m.fine = true;
    slab(m, f, [u0 + 1.2, u0 + 4, g + 0.95, g + 1.25, 10.72, 10.8], SEAT);
    m.fine = false;
    const n = Math.max(Math.round(f.l / 4.6), 1);
    for (let k = 0; k < n; k++) {
      const p = f.at(((k + 0.5) / n) * f.l, 0, 7.2);
      umbrella(m, p[0], p[2], looks[i % looks.length]);
    }
  });
}

/** Small stall with a curved timber roof. */
function kiosk(m: Model, x: number, z: number, turn: number) {
  const y = groundAt(x, z) + 0.14;
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [2.6, 1.05, 1.5], WHITE);
    m.box([0, 0.95, 0.03], [2.7, 0.14, 1.62], paint("#c8742c", 0.4));
    m.box([0, 1.1, -0.1], [2.2, 0.8, 1], GLOW);
    for (const u of [-1.2, 1.2])
      for (const v of [-0.66, 0.66])
        m.box([u, 1, v], [0.09, 1.55, 0.09], TIMBER);
    m.sheet(
      6,
      1,
      (u, v) => {
        const a = Math.PI * (1.08 - 1.16 * u);
        return [
          (v - 0.5) * 3,
          2.5 + Math.max(Math.sin(a), -0.1) * 0.42,
          Math.cos(a) * 1.02,
        ];
      },
      TIMBER,
    );
    m.box([0, 2.45, 0], [2.96, 0.07, 1.96], lamp("#fff0cf", 0.25));
  });
}

/** Restaurant pavilion at the end of the square, three floors of glass. */
function pavilion(m: Model) {
  const [a, b, c, d]: Point[] = [
    [451.1, 245.3],
    [445.7, 254.2],
    [478.9, 274.1],
    [484.2, 265.2],
  ];
  const g = 2.45;
  const glass = finned("#6f8b8d", "#2f4a50", 3, 4.4);
  for (const [p, q] of [
    [a, b],
    [b, c],
    [c, d],
    [d, a],
  ] as [Point, Point][]) {
    const f = plane(p, q);
    // The outside lies on the left of this order, so depths are negative.
    const out =
      f.out[0] * (464.9 - p[0]) + f.out[1] * (259.7 - p[1]) < 0 ? 1 : -1;
    const at = (
      y0: number,
      y1: number,
      d0: number,
      d1: number,
      look: typeof FRAME,
    ) =>
      slab(
        m,
        f,
        [
          -d1,
          f.l + d1,
          y0,
          y1,
          Math.min(d0 * out, d1 * out),
          Math.max(d0 * out, d1 * out),
        ],
        look,
      );
    flat(
      m,
      [f.at(0, g - 1), f.at(f.l, g - 1), f.at(f.l, g + 9.4), f.at(0, g + 9.4)],
      glass,
    );
    at(g + 4.3, g + 4.75, -0.2, 1.5, FRAME);
    at(g + 9.1, g + 9.6, -0.2, 1.8, FRAME);
    at(g + 3.4, g + 3.55, 0, 1.7, paint("#c9502c", 0.5));
    const rail = (y: number, k: number) =>
      railing(m, [f.at(-k, y, k * out), f.at(f.l + k, y, k * out)], FRAME, {
        bars: 0.9,
        step: 1.8,
      });
    rail(g + 4.75, 1.3);
    rail(g + 9.6, 1.6);
  }
  m.plate({ y: g + 9.5, p: [a, b, c, d] }, paved("#a99a86", 1.2, 0.6, 0.3));
  const top = plane(b, a);
  slab(m, top, [1, top.l - 1, g + 12.6, g + 12.9, -12, 1.4], FRAME);
  for (const u of [1.4, top.l - 1.4])
    for (const e of [-11.4, -4, 1])
      slab(
        m,
        top,
        [u - 0.09, u + 0.09, g + 9.5, g + 12.6, e - 0.09, e + 0.09],
        FRAME,
      );
  for (let i = 0; i < 4; i++)
    umbrella2(m, 459 + i * 5.4, g + 9.55, 252.8 + i * 3.2);
  m.fine = true;
  // Yellow jars and a low planter before the door.
  for (let i = 0; i < 5; i++) {
    const [x, , z] = top.at(1.5 + i * 1.9, 0, 5.4);
    turned(
      m,
      [x, g + 0.1, z],
      [
        [0.3, 0],
        [0.62, 0.5],
        [0.66, 0.9],
        [0.36, 1.35],
        [0.46, 1.5],
      ],
      paint("#d9a81f", 0.4),
      8,
    );
  }
  m.fine = false;
}
function umbrella2(m: Model, x: number, y: number, z: number) {
  turned(
    m,
    [x, y + 2.3, z],
    [
      [1.6, 0],
      [0.1, 0.55],
    ],
    CREAM,
    8,
  );
  m.bar(
    [
      [x, y, z],
      [x, y + 2.7, z],
    ],
    0.05,
    STEEL,
    4,
  );
}

/** Curved deck of timber between thin steel ribs. */
function footbridge(m: Model) {
  const path: Vec[] = [
    [470, 7.75, 291],
    [478, 7.75, 283],
    [486, 7.75, 275.5],
    [493, 7.75, 266.5],
    [498, 7.75, 256],
    [500.5, 7.75, 244],
  ];
  m.run(
    path,
    [
      [-0.9, -0.68],
      [0.9, -0.68],
      [2.2, -0.2],
      [2.2, 0],
      [-2.2, 0],
      [-2.2, -0.2],
      [-0.9, -0.68],
    ],
    STEEL,
  );
  m.run(
    path.map(([x, y, z]): Vec => [x, y + 0.02, z]),
    [
      [2, 0],
      [-2, 0],
    ],
    paved("#6b4536", 2, 0.16, 0.4),
  );
  for (const s of [-1, 1]) {
    const edge = path.map((p, i): Vec => {
      const [q, r] = [
        path[Math.max(i - 1, 0)],
        path[Math.min(i + 1, path.length - 1)],
      ];
      const l = Math.hypot(r[0] - q[0], r[2] - q[2]);
      return [
        p[0] - ((r[2] - q[2]) / l) * 2.05 * s,
        p[1],
        p[2] + ((r[0] - q[0]) / l) * 2.05 * s,
      ];
    });
    railing(m, edge, STEEL, { bars: 0.5, step: 2 });
    m.bar(
      edge.map(([x, y, z]): Vec => [x, y + 1.14, z]),
      0.09,
      TIMBER,
      5,
    );
  }
  for (const i of [1, 3])
    m.bar(
      [
        [path[i][0], 2, path[i][2]],
        [path[i][0], 6.9, path[i][2]],
      ],
      0.55,
      paint("#c4c4bd", 0.3),
      10,
    );
}

export const SHORE_AT: Point = [385, 205];
export function lakeWalk() {
  const group = placed(SHORE_AT, 260, (m) => {
    terrace(m, WEST, [TEAL, CREAM, RED, RED, RED]);
    terrace(m, EAST, [RED, RED, TEAL]);
    // Lights wound round the trunks of the palms.
    m.fine = true;
    for (const [x, z] of PALMS) {
      const y = groundAt(x, z);
      for (let k = 0; k < 26; k++) {
        const a = k * 2.5;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const h = y + 0.6 + k * 0.25;
        const at = (e: number, up: number): Vec => [
          x + c * 0.36 - s * e,
          h + up,
          z + s * 0.36 + c * e,
        ];
        flat(
          m,
          [at(0.07, 0), at(-0.07, 0), at(-0.07, 0.12), at(0.07, 0.12)],
          BEAD,
        );
      }
    }
    m.fine = false;
    // Hedges between the cove and the gardens of Old Town.
    const cove = plane([328, 291.5], [306, 288]);
    slab(m, cove, [0, cove.l, 1.6, 3, -0.4, 1.4], HEDGE);
    slab(m, plane([351, 273.5], [346, 285]), [0, 12, 2, 3.4, -0.4, 1.2], HEDGE);
    // Under the hall by the bridge.
    for (const [x, z] of [
      [306, 153],
      [313, 160.5],
      [350, 167],
      [357, 163.5],
      [364, 159],
    ])
      umbrella(m, x, z, RED, 1.9);
    kiosk(m, 334, 177.4, 0.2);
    kiosk(m, 262, 93.5, -0.85);
    kiosk(m, 209, 72, 0.5);
    // Round planter in the hollow of the mall, with a bench of pale stone.
    const [cx, cz] = [185, 40];
    const ring = (r: number) =>
      oval(r, r, 28).map(([x, z]): Point => [x + cx, z + cz]);
    const g = groundAt(cx, cz);
    m.solid(ring(8.2), g - 0.4, g + 0.62, KERB, KERB);
    m.solid(ring(7.2), g, g + 0.7, KERB, HEDGE);
    thread(
      m,
      [cx - 8, g + 0.1, cz + 2.2],
      [cx - 5, g + 0.1, cz + 6.6],
      0.05,
      0.5,
    );
    // Planters and bollards that keep cars out of the square.
    m.fine = true;
    const [p, q]: Point[] = [
      [440.5, 214],
      [431.5, 243],
    ];
    for (let i = 0; i <= 13; i++) {
      const t = i / 13;
      const [x, z] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      const y = groundAt(x, z) + 0.1;
      if (i % 2)
        m.bar(
          [
            [x, y, z],
            [x, y + 0.95, z],
          ],
          0.16,
          STEEL,
          8,
        );
      else {
        turned(
          m,
          [x, y, z],
          [
            [0.42, 0],
            [0.62, 0.3],
            [0.64, 0.8],
            [0.52, 0.82],
          ],
          WHITE,
          10,
        );
        m.bar(
          [
            [x, y + 0.7, z],
            [x, y + 0.98, z],
          ],
          0.5,
          HEDGE,
          8,
        );
      }
    }
    m.fine = false;
    pavilion(m);
    footbridge(m);
  });
  const put = (
    text: string,
    wide: number,
    color: string,
    [x, y, z]: Vec,
    turn: number,
  ) => {
    const word = lettering(text, wide, color);
    word.position.set(
      x - SHORE_AT[0],
      y - groundAt(...SHORE_AT),
      z - SHORE_AT[1],
    );
    word.rotation.y = turn;
    group.add(word);
  };
  // White letters by the water; four sheets close together give them body.
  for (let i = 0; i < 4; i++) {
    const s = i * 0.13;
    put(
      "I ♥ DUBAI",
      8.4,
      "#ebe7de",
      [394.6 + s * 0.75, groundAt(394, 196) + 0.95, 195.4 - s * 0.66],
      2.29,
    );
  }
  put("PUBLIC", 6, "#d8452a", [446.9, 7.75, 248.6], -1.0246);
  return group;
}
