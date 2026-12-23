// The courtyards of The Myriad Dubai: the open-air cinema, the exercise yard,
// the ball court inside its running track, and the lanes between the blocks.
import * as THREE from "three";
import {
  type Finish,
  goods,
  lamp,
  type Model,
  metal,
  paint,
  paved,
  type Vec,
} from "./coat";
import { type Netting, place, ring } from "./diac-kit";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { A, along, B, C, D, E, F, G, sheet } from "./myriad-blocks";
import {
  ASPHALT,
  BLACK,
  bed,
  bench,
  cube,
  GLOW,
  HERBS,
  high,
  LAWN,
  LINE,
  near,
  past,
  post,
  RENDER,
  railing,
  SLABS,
  SOIL,
  STONE,
  sapling,
  turnOf,
  wall,
  YELLOW,
} from "./myriad-ground";
import { forecourt, gaps, lane, terrace } from "./myriad-street";
import { DECK, FRAME } from "./myriad-walls";

/** Sunk strip beside a front where cars stand half a storey lower. */
interface Well {
  ring: Point[];
  side: number;
  x: Point;
  wide: number;
  /** Metres of planted bed behind the railing. */
  bed?: number;
}

const WELLS: Well[] = [
  { ring: A, side: 2, x: [5, 44.5], wide: 2.4, bed: 0 },
  { ring: A, side: 3, x: [5, 33], wide: 2.4, bed: 0.6 },
  { ring: C, side: 9, x: [2, 17], wide: 2.8, bed: 0.7 },
  { ring: C, side: 0, x: [9, 45], wide: 2.3, bed: 0.8 },
  { ring: B, side: 3, x: [9.5, 34], wide: 2.3, bed: 0.8 },
  { ring: E, side: 2, x: [2, 25], wide: 2.1, bed: 0.8 },
  { ring: D, side: 1, x: [2, 20.5], wide: 2.1, bed: 0.8 },
  { ring: B, side: 5, x: [2, 22], wide: 2.2, bed: 0.7 },
  { ring: G, side: 6, x: [5, 36], wide: 2.2, bed: 0.8 },
];

const hole = ({ ring, side, x, wide }: Well): Point[] => [
  along(ring, side, x[0], -0.5),
  along(ring, side, x[1], -0.5),
  along(ring, side, x[1], wide),
  along(ring, side, x[0], wide),
];

function wells(m: Model) {
  const lines = new Faces();
  const stops = new Faces();
  for (const w of WELLS) {
    const { ring, side, x, wide } = w;
    const depth = 1.2;
    const at = (s: number, t: number) => along(ring, side, s, t);
    const floor = [
      at(x[0], -depth),
      at(x[1], -depth),
      at(x[1], wide),
      at(x[0], wide),
    ];
    sheet(m, floor, 0.16, ASPHALT);
    // Faces of the courtyard floor above.
    const edge = [at(x[0], 0), at(x[0], wide), at(x[1], wide), at(x[1], 0)];
    m.run(
      high(edge, 0.12),
      [
        [-0.05, 0],
        [-0.05, DECK - 0.1],
      ],
      RENDER,
    );
    wall(m, edge, DECK, 0.2, 0.18, RENDER);
    railing(
      m,
      edge.map(([a, b]): Vec => [a, DECK + 0.18, b]),
      1,
    );
    const quad = (s: number, t: number, a: number, b: number, f: Faces) => {
      const [p, q, r, v] = [
        at(s, t),
        at(s + a, t),
        at(s + a, t + b),
        at(s, t + b),
      ];
      f.quad(
        [p[0], 0.175, p[1]],
        [q[0], 0.175, q[1]],
        [r[0], 0.175, r[1]],
        [v[0], 0.175, v[1]],
      );
    };
    for (let s = x[0] + 1; s < x[1] - 1; s += 2.6) {
      quad(s, -depth, 0.1, wide + depth - 0.4, lines);
      quad(s + 0.8, 0.5, 1.1, 0.14, stops);
    }
    if (w.bed) {
      const [a, b] = [wide + 0.25, wide + 0.25 + w.bed];
      bed(m, [at(x[0], a), at(x[1], a), at(x[1], b), at(x[0], b)], DECK, 0.42);
      // Young shrubs along the drip hose.
      m.fine = true;
      for (let s = x[0] + 0.6; s < x[1]; s += 1.3) {
        const [u, v] = at(s, (a + b) / 2);
        m.box([u, DECK + 0.34, v], [0.3, 0.35, 0.3], HERBS, s);
      }
      m.fine = false;
    }
  }
  m.fine = true;
  lines.into(m, LINE);
  stops.into(m, YELLOW);
  m.fine = false;
}

const CINEMA = turnOf(A, 2);

/** Metres from the inner corner of A along its back, and out into the court. */
const cinema = (u: number, v: number) => along(A, 2, -u, v);

/**
 * Tiers of the open-air cinema rise away from the screen on two sides, along
 * A's side wing and along C, and meet in a blunt corner. Tier 0 bounds the
 * floor; v runs from the screen towards the corner.
 */
const TIERS = 3;

const TREAD = 1.05;

const FRONT = 2.7;

const tiered = (k: number): Point[] => {
  const right = (v: number) => 0.589 * v + 10.7 - k * TREAD * 1.16;
  const left = (u: number) => 25.9 - 0.7 * u + k * TREAD * 1.22;
  // Where both sides would meet, less the blunt corner.
  const v = (left(0) - 0.7 * right(0)) / (1 + 0.7 * 0.589);
  const u = right(v);
  return [
    [right(FRONT), FRONT],
    [right(v - 1.3), v - 1.3],
    [u + 1.5, left(u + 1.5)],
    [28.6, left(28.6)],
    [28.6, FRONT],
  ];
};

function amphitheatre(m: Model) {
  const floor = 0.18;
  const rise = (DECK - floor) / (TIERS + 1);
  const seat = paint("#8a8380", 0.2);
  sheet(
    m,
    tiered(0).map(([u, v]) => cinema(u, v)),
    floor,
    SLABS,
  );
  for (let k = 0; k <= TIERS; k++) {
    const y = floor + rise * k;
    // The riser towards the screen, then the seat behind it.
    const line = tiered(k)
      .slice(0, 4)
      .map(([u, v]) => cinema(u, v));
    m.run(
      high(line, y),
      [
        [0, rise],
        [0, 0],
      ],
      k ? seat : paint("#6f6967", 0.2),
    );
    if (k === TIERS) break;
    const next = tiered(k + 1).map(([u, v]) => cinema(u, v));
    const f = new Faces();
    const p = ([x, z]: Point): Vec => [x, y + rise, z];
    for (let i = 1; i < 4; i++)
      f.quad(p(line[i - 1]), p(line[i]), p(next[i]), p(next[i - 1]));
    f.into(m, seat);
  }
  // Low wall at the foot of the ramp.
  const edge = cinemaHole();
  m.tower(
    [
      { y: 0.13, p: edge },
      { y: DECK, p: edge },
    ],
    RENDER,
    null,
  );
  const last = tiered(TIERS);
  wall(
    m,
    [cinema(...last[3]), cinema(...last[4])],
    floor,
    0.2,
    DECK - floor,
    RENDER,
  );
  // Red half circle before the screen.
  const half: Point[] = Array.from({ length: 19 }, (_, i) => {
    const a = (i / 18) * Math.PI;
    return cinema(20.2 + Math.cos(a) * 6.2, 2.8 + Math.sin(a) * 5.8);
  });
  sheet(m, half, floor + 0.02, paved("#a85a48", 0.45, 0.22, 0.25));
  const [x, z] = cinema(20.2, 3.2);
  const turn = CINEMA;
  m.box([x, floor, z], [5.6, 3.3, 0.5], paint("#17181a"), turn);
  m.at(x, floor, z, turn, () => {
    m.box([0, 0.15, 0.27], [5.3, 3, 0.02], lamp("#5c7fae", 0.8));
    for (const s of [-1, 1]) {
      m.box([s * 3.6, 0, 0.1], [0.08, 2, 0.08], BLACK);
      m.box([s * 3.6, 2, 0.1], [0.45, 0.7, 0.4], BLACK);
    }
  });
  // Stairs in the corner of the tiers and at both ends.
  const flight = (a: Point, b: Point, w: number, n = 8) => {
    const [p, q] = [cinema(...a), cinema(...b)];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    m.at(p[0], floor + 0.02, p[1], Math.atan2(q[0] - p[0], q[1] - p[1]), () => {
      for (let i = 0; i < n; i++) {
        const deep = (l * (n - i)) / n;
        m.box(
          [0, ((DECK - floor) * i) / n, l - deep / 2],
          [w, (DECK - floor) / n, deep],
          SLABS,
        );
      }
      for (const s of [-w / 2, w / 2])
        railing(m, [
          [s, 0, 0],
          [s, DECK - floor, l],
        ]);
      m.fine = true;
      for (let i = 1; i < n; i += 1)
        m.box(
          [0, ((DECK - floor) * i) / n - 0.07, (l * i) / n - 0.02],
          [w * 0.7, 0.05, 0.03],
          GLOW,
        );
      m.fine = false;
    });
  };
  flight([19, 12.1], [18.1, 16.4], 1.7);
  flight([12.9, 3.8], [9, 3.8], 1.4);
  flight([28.3, 5.4], [31, 8.9], 1.7);
  // The ramp folds once beside the stairs.
  const r = new Faces();
  const v3 = (u: number, v: number, y: number): Vec => {
    const p = cinema(u, v);
    return [p[0], y, p[1]];
  };
  for (const [v0, v1, y0, y1] of [
    [2.9, 4.3, floor, 0.85],
    [4.5, 5.9, 0.85, DECK],
  ]) {
    const [a, b] = v0 < 4 ? [28.8, 34.6] : [34.6, 28.8];
    r.quad(v3(a, v0, y0), v3(b, v0, y1), v3(b, v1, y1), v3(a, v1, y0));
  }
  const turning = [
    [34.6, 2.9],
    [36.2, 2.9],
    [36.2, 5.9],
    [34.6, 5.9],
  ].map(([u, v]) => v3(u, v, 0.85));
  r.quad(turning[0], turning[1], turning[2], turning[3]);
  r.into(m, SLABS);
  railing(m, [v3(28.8, 4.4, 0.6), v3(34.6, 4.4, 1)]);
  railing(m, [v3(31.6, 6, DECK), v3(36.3, 6, DECK), v3(36.3, 2.8, DECK)]);
  // Cubes with young trees and benches on the rim.
  CINEMA_CUBES.forEach(([u, v], i) => {
    cube(m, cinema(u, v), turn);
    sapling(m, cinema(u, v), DECK + 1, i);
  });
  for (const [u, v, t] of [
    [11.4, 9.2, -1.05],
    [14, 13.7, -1.05],
    [22.8, 14.8, 0.6],
    [27.4, 11.6, 0.6],
  ])
    bench(m, cinema(u, v), turn + Math.PI - t);
  // Round cushions left out on the tiers, red and charcoal.
  m.fine = true;
  for (const [u, v, y, c] of [
    [26.4, 9.2, 1, 0],
    [25.2, 10, 1, 1],
    [22.8, 11.7, 1, 0],
    [21.6, 12.5, 1, 0],
    [12.9, 7, 1, 1],
    [12.4, 8.1, 2, 0],
    [14.9, 10.6, 1, 0],
  ]) {
    const [a, b] = cinema(u, v);
    m.add(
      new THREE.SphereGeometry(0.5, 8, 5, 0, Math.PI * 2, 0, 1.75)
        .scale(1, 0.85, 1)
        .translate(a, floor + rise * (y + 1) + 0.1, b),
      paint(c ? "#33343a" : "#a32026"),
    );
  }
  m.fine = false;
}

const CINEMA_CUBES: Point[] = [
  [9.9, 6.8],
  [12.6, 11.4],
  [15.2, 15.9],
  [20.4, 16.5],
  [25, 13.3],
  [30.2, 9.9],
];

/** The cinema's outline in the floor of the courtyards. */
const cinemaHole = (): Point[] => {
  const ring = tiered(TIERS);
  return [
    cinema(ring[0][0], 2.65),
    ...ring.slice(0, 4).map(([u, v]) => cinema(u, v)),
    cinema(30.2, 8.5),
    cinema(31.4, 6.1),
    cinema(36.3, 6.1),
    cinema(36.3, 2.65),
  ];
};

/** Exercise yard in the courtyard of B, with green and red rubber ground. */
const gym = (u: number, v: number) => along(B, 7, u, v);
const YARD = turnOf(B, 7);

const GYM_CUBES: Point[] = [
  [4.4, 3.6],
  [9.6, 2.9],
  [14.4, 3.2],
  [5.2, 9.4],
  [12.4, 10.6],
];

function exercise(m: Model) {
  const y = DECK + 0.03;
  const green = paint("#24463c");
  const red = paint("#7c2b2c");
  sheet(
    m,
    [
      gym(3, 4),
      gym(10, 2.6),
      gym(16.6, 3.6),
      gym(16.8, 8),
      gym(14, 11.6),
      gym(9.6, 12.2),
      gym(6.4, 8.6),
      gym(3.2, 6.4),
    ],
    y,
    green,
  );
  for (const ring of [
    [
      [3.2, 4],
      [6, 3.5],
      [9, 7.4],
      [7.4, 8.4],
      [5, 6.2],
      [3.4, 6.2],
    ],
    [
      [8.8, 2.9],
      [11.2, 2.7],
      [13.6, 5.2],
      [16.7, 5.2],
      [16.7, 6.6],
      [12.9, 6.6],
    ],
    [
      [8, 9.6],
      [11.6, 8.4],
      [15, 9.4],
      [14, 11.4],
      [12.4, 10.2],
      [9.2, 11.4],
    ],
  ] as Point[][])
    sheet(
      m,
      ring.map(([u, v]) => gym(u, v)),
      y + 0.02,
      red,
    );
  GYM_CUBES.forEach((p, i) => {
    cube(m, gym(...p), YARD);
    sapling(m, gym(...p), DECK + 1, i + 10);
  });
  // Pull-up bars: black posts with red clamps.
  const clamp = paint("#b3262a");
  const posts: number[][] = [
    [5.6, 5, 2.4],
    [7.2, 5, 2.7],
    [8.8, 5, 2.7],
    [10.4, 5, 2.7],
    [7.2, 6.6, 2.7],
    [8.8, 6.6, 2.7],
    [10.4, 6.6, 2.4],
    [10.6, 8.2, 2],
    [11.8, 9, 1.4],
  ];
  m.fine = true;
  for (const [u, v, h] of posts) {
    const [x, z] = gym(u, v);
    m.box([x, y, z], [0.1, h, 0.1], BLACK, YARD);
    m.box([x, y + h - 0.35, z], [0.14, 0.1, 0.14], clamp, YARD);
  }
  const bar = (i: number, k: number, h: number) => {
    const [p, q] = [
      gym(posts[i][0], posts[i][1]),
      gym(posts[k][0], posts[k][1]),
    ];
    m.bar(
      [
        [p[0], y + h, p[1]],
        [q[0], y + h, q[1]],
      ],
      0.025,
      BLACK,
      4,
    );
  };
  for (const [i, k, h] of [
    [0, 1, 2.2],
    [1, 2, 2.6],
    [2, 3, 2.6],
    [1, 4, 2.6],
    [2, 5, 2.6],
    [3, 6, 2.2],
    [4, 5, 2.6],
    [5, 6, 2.2],
    [7, 8, 1.2],
    [4, 5, 1.6],
    [4, 5, 0.9],
  ])
    bar(i, k, h);
  for (const [u, v] of [
    [8, 7.6],
    [6.4, 7],
  ]) {
    const [x, z] = gym(u, v);
    m.box([x, y + 0.4, z], [1.3, 0.08, 0.3], paint("#c98a25"), YARD);
    m.box([x, y, z], [0.1, 0.4, 0.1], BLACK);
  }
  m.fine = false;
  // Railings and planted beds along two sides, as over the car wells.
  for (const [i, a, b] of [
    [7, 0.8, 17.6],
    [6, 14.4, 19],
  ]) {
    railing(
      m,
      [along(B, i, a, 1.1), along(B, i, b, 1.1)].map(
        ([x, z]): Vec => [x, DECK, z],
      ),
    );
    bed(
      m,
      [
        along(B, i, a, 1.3),
        along(B, i, b, 1.3),
        along(B, i, b, 2),
        along(B, i, a, 2),
      ],
      DECK,
      0.42,
    );
  }
  bench(m, gym(17.6, 9.6), YARD - 1.2);
  bench(m, gym(5.4, 12.8), YARD + 2.4);
  // Small store in the corner of the courtyard.
  const [x, z] = gym(20.4, 1.9);
  m.box([x, DECK, z], [3.4, 2.9, 3.4], paint("#54575d"), YARD);
  m.box([x, DECK + 2.9, z], [3.6, 0.12, 3.6], RENDER, YARD);
}

/** Ball court: x across from E to D, z from the entrance of E outwards. */
const court = (u: number, v: number) => along(E, 3, u, v);
const COURT = turnOf(E, 3);

function ballCourt(m: Model, net: Netting) {
  const y = DECK + 0.04;
  const track = paint("#8f3230");
  // Running track round the court; its ends run on beside the entrance.
  const loop = (g: number): Point[] => {
    const p: Point[] = [
      [3.7 + g, 13 + g],
      [3.7 + g, 25 - g],
      [5.4 + g * 0.8, 27.4 - g],
      [13.4 - g * 0.8, 27.4 - g],
      [15.3 - g, 25 - g],
      [15.3 - g, 14.6 + g],
      [13.6 - g, 12.6 + g],
      [5.2 + g, 12 + g],
    ];
    return p.map(([u, v]) => court(u, v));
  };
  sheet(m, loop(0), y, track);
  sheet(m, loop(1.9), y + 0.02, LAWN);
  for (const line of [loop(0), loop(1.9)])
    wall(m, [...line, line[0]], y, 0.1, 0.05, RENDER);
  for (const [a, b] of [
    [3.7, 5.6],
    [13.4, 15.3],
  ])
    sheet(
      m,
      [court(a, 4), court(b, 4), court(b, 14.6), court(a, 14.6)],
      y - 0.02,
      track,
    );
  // Red tiles with a dark seat wall before the planted bed.
  sheet(
    m,
    [court(5.8, 7.6), court(13.2, 7.6), court(13.2, 11.4), court(5.8, 11.4)],
    y,
    paved("#a86a5c", 0.4, 0.2, 0.15),
  );
  const seat: Point[] = [
    court(5.9, 9.4),
    court(6.2, 7.3),
    court(12.8, 7.3),
    court(13.1, 9.4),
  ];
  wall(m, seat, DECK, 0.7, 0.75, paint("#2b2826"));
  bed(
    m,
    [court(6, 3), court(13, 3), court(12.8, 6.8), court(6.2, 6.8)],
    DECK,
    0.55,
    HERBS,
  );
  // The dark court with white lines.
  const [cx, cz] = court(9.5, 20.2);
  place(m, net, [cx, y + 0.045, cz], COURT, () => {
    const [w, l] = [7.6, 8.4];
    const rug = (g: number, h: number, f: Finish) =>
      m.box([0, -0.02 + h, 0], [w + g, 0.02, l + g], f);
    rug(0.5, 0, paint("#9a9c9a"));
    rug(0, 0.012, paint("#1f222b"));
    const f = new Faces();
    const mark = (u0: number, v0: number, u1: number, v1: number) =>
      f.quad(
        [u0, 0.012, v1],
        [u1, 0.012, v1],
        [u1, 0.012, v0],
        [u0, 0.012, v0],
      );
    const t = 0.05;
    mark(-w / 2, -l / 2, w / 2, -l / 2 + t);
    mark(-w / 2, l / 2 - t, w / 2, l / 2);
    mark(-w / 2, -l / 2, -w / 2 + t, l / 2);
    mark(w / 2 - t, -l / 2, w / 2, l / 2);
    // The basket hangs at the far end, over the key.
    for (const s of [-1, 1]) mark(s * 1.83, l / 2 - 4.5, s * 1.83 + t, l / 2);
    mark(-1.83, l / 2 - 4.5, 1.88, l / 2 - 4.5 + t);
    const arc = (r: number, v: number, from: number, to: number) => {
      const n = 20;
      for (let i = 0; i < n; i++) {
        const [a, b] = [0, 1].map((k) => from + ((to - from) * (i + k)) / n);
        const p = (q: number, k: number): Vec => [
          Math.cos(q) * k,
          0.012,
          v + Math.sin(q) * k,
        ];
        f.quad(p(a, r), p(b, r), p(b, r + t), p(a, r + t));
      }
    };
    arc(1.62, l / 2 - 4.5, 0, Math.PI * 2);
    arc(7, l / 2 + 1.4, -Math.PI + 1.02, -1.02);
    f.into(m, paint("#e8e8e4", 0.1));
    // Faint green strokes across the dark ground.
    const g = new Faces();
    for (const [u, v, a, d] of [
      [-2.6, -2.4, 0.5, 2],
      [2.4, -3, 2.2, 1.7],
      [-3, 1.8, 1.1, 1.5],
      [2.9, 1.2, 2.5, 1.8],
      [0.4, -1.4, 0.2, 1.4],
    ]) {
      const [c, s] = [Math.cos(a) * d * 0.5, Math.sin(a) * d * 0.5];
      const [e, h] = [Math.sin(a) * 0.05, -Math.cos(a) * 0.05];
      g.quad(
        [u - c, 0.013, v - s],
        [u + e, 0.013, v + h],
        [u + c, 0.013, v + s],
        [u - e, 0.013, v - h],
      );
    }
    g.into(m, paint("#4f9a3c"));
    // White post behind the line, its arm and board.
    m.bar(
      [
        [0, 0, l / 2 + 1.2],
        [0, 2.6, l / 2 + 1.1],
        [0, 3.2, l / 2 - 0.4],
      ],
      0.09,
      RENDER,
      6,
    );
    m.box([0, 2.85, l / 2 - 0.45], [1.8, 1.05, 0.06], RENDER);
    m.box([0, 3, l / 2 - 0.49], [0.6, 0.45, 0.03], paint("#b3262a"));
    m.box([0, 3.05, l / 2 - 0.5], [0.5, 0.35, 0.03], RENDER);
    ring(m, [0, 3.05, l / 2 - 0.85], 0.23, 0.02, paint("#b3262a"));
    // Netting on leaning posts round the court.
    const [a, b] = [w / 2 + 0.55, l / 2 + 0.55];
    const posts: Point[] = [
      [-a, -b],
      [a, -b],
      [a, b + 1],
      [-a, b + 1],
      [-a, -b],
    ];
    posts.slice(1).forEach((q, i) => {
      const p = posts[i];
      net.sheet(p, q, 0, 4, 1);
      const n = 4;
      for (let k = 0; k < n; k++) {
        const [u, v] = near(p, q, k / n);
        m.box([u, 0, v], [0.09, 4, 0.09], metal("#a4a8aa"));
      }
      m.bar(
        [
          [p[0], 4, p[1]],
          [q[0], 4, q[1]],
        ],
        0.04,
        metal("#a4a8aa"),
        4,
      );
    });
    // Floodlights at the corners.
    for (const [u, v] of posts.slice(0, 4)) {
      const o = 1.18;
      m.box([u * o, 0, v * o], [0.11, 5.2, 0.11], BLACK);
      m.box(
        [u * (o - 0.12), 5.1, v * (o - 0.1)],
        [0.5, 0.1, 0.35],
        lamp("#f7f4ea", 1),
      );
    }
  });
  for (const [u, v] of [
    [4.9, 18.4],
    [4.9, 21.8],
    [14.1, 18.4],
    [14.1, 21.8],
  ])
    bench(m, court(u, v), COURT + (u < 9 ? 1 : -1) * (Math.PI / 2));
  // Steps and a ramp down to the lane at the far end.
  wall(m, [court(3.6, 28.2), court(15.4, 28.2)], DECK, 0.24, 0.4, RENDER);
}

/** The lane between B, C and E: x along C from its glazed corner. */
const walk = (u: number, v: number) => along(C, 0, u, v);

const WALK_CUBES: Point[] = [
  [10, 4.6],
  [15, 4.6],
  [20, 4.6],
  [25, 4.6],
  [36, 4.6],
  [41, 4.6],
];

function walkway(m: Model) {
  const turn = turnOf(C);
  const y = DECK + 0.02;
  for (const p of WALK_CUBES) cube(m, walk(...p), turn, DECK, 1.7);
  // Patches of lawn and red paving in broken shapes.
  const patch = (ring: Point[], finish: Finish) =>
    sheet(
      m,
      ring.map(([u, v]) => walk(u, v)),
      y,
      finish,
    );
  patch(
    [
      [28, 3.6],
      [34, 3.6],
      [31, 6],
    ],
    LAWN,
  );
  patch(
    [
      [12, 8.4],
      [20, 8.4],
      [17, 7],
      [13.4, 7.2],
    ],
    LAWN,
  );
  patch(
    [
      [44, 3.6],
      [50, 3.8],
      [46.4, 6.8],
    ],
    LAWN,
  );
  const red = paved("#a06a66", 0.4, 0.2, 0.12);
  patch(
    [
      [2, 2],
      [6, 1.2],
      [7.4, 4],
      [4, 6],
    ],
    red,
  );
  patch(
    [
      [46.4, 6.9],
      [50, 3.9],
      [52, 6.4],
      [48.6, 9.4],
    ],
    red,
  );
  for (const [u, v, s] of [
    [22.6, 8, 1],
    [27, 8, 1],
    [32.6, 6.8, 1],
    [17.4, 5, 0],
    [38.5, 5, 0],
  ])
    bench(m, walk(u, v), turn + (s ? Math.PI : 0));
  for (const u of [3, 13, 23, 33, 43]) post(m, walk(u, 6.2));
  for (const p of [
    past(C, 0, -4, 8),
    along(F, 4, 4, 5),
    along(G, 6, 12, 8),
    along(G, 6, 26, 8),
    along(B, 5, 17.5, 6),
    along(F, 2, 14, 8),
  ])
    post(m, p);
  // Low lights that stand about the open floor.
  for (const [u, v] of [
    [-2, 4],
    [-5, 6],
    [1, 8.6],
  ]) {
    const [a, b] = past(C, 0, u, v);
    m.box([a, DECK, b], [0.2, 0.55, 0.2], BLACK, turn);
    m.box([a, DECK + 0.55, b], [0.2, 0.35, 0.2], GLOW, turn);
  }
  // Dark signpost with the plan of the houses.
  for (const [u, v] of [
    [8, 6.4],
    [45, 7.8],
  ]) {
    const [x, z] = walk(u, v);
    m.box([x, DECK, z], [0.75, 2.2, 0.16], paint("#24272d"), turn + 0.3);
    m.box([x, DECK, z + 0.02], [0.82, 2.2, 0.1], paint("#a5922f"), turn + 0.3);
  }
  // Stepped black planter with a tree where the lanes meet.
  const [x, z] = HUB;
  for (const [w, h] of [
    [4.4, 0.35],
    [3.4, 0.7],
    [2.4, 1.1],
  ])
    m.box([x, DECK, z], [w, h, w], paint("#26282d"), turn);
  m.box([x, DECK + 1.1, z], [1.9, 0.03, 1.9], SOIL, turn);
}

/** Where the lanes cross; the big tree of photograph MYRIAD-010. */
const HUB: Point = [-38, 46.4];

/** Beds, lawns and seats of the two courtyards no picture shows closely. */
function quiet(m: Model) {
  for (const { ring, side, x, out, n } of [
    { ring: F, side: 2, x: 6, out: 4.4, n: 4 },
    { ring: C, side: 6, x: 5, out: 4, n: 2 },
  ])
    for (let i = 0; i < n; i++) {
      const at = along(ring, side, x + i * 6.4, out);
      cube(m, at, turnOf(ring, side));
      sapling(m, at, DECK + 1, i + side * 7);
      bench(m, along(ring, side, x + 3.2 + i * 6.4, out), turnOf(ring, side));
    }
  // White parasols over the tables in the small courtyard of C.
  for (let i = 0; i < 5; i++) {
    const [x, z] = along(C, 5, 3.4 + i * 3, 7.4 + (i % 2) * 2.6);
    m.box([x, DECK, z], [0.07, 2.4, 0.07], BLACK);
    m.add(
      new THREE.ConeGeometry(1.45, 0.5, 8, 1, true).translate(x, DECK + 2.5, z),
      RENDER,
    );
    m.box([x, DECK + 0.68, z], [0.9, 0.05, 0.9], RENDER);
  }
  sheet(
    m,
    [
      along(F, 3, 4, 3),
      along(F, 3, 16, 3),
      along(F, 3, 13, 6.4),
      along(F, 3, 6, 6.4),
    ],
    DECK + 0.02,
    LAWN,
  );
}

/** Floor of the courtyards with everything cut out that lies lower. */
function floor(m: Model) {
  const ring: Point[] = [
    inside(A, 5, 1),
    inside(C, 2, -1),
    inside(C, 2, 1),
    inside(E, 4, -1),
    inside(E, 4, 1),
    inside(D, 5, -1),
    inside(D, 5, 1),
    inside(D, 4, 1),
    inside(G, 5, -1),
    inside(G, 5, 1),
    inside(G, 4, 1),
    inside(F, 1, 1),
    inside(F, 0, 1),
    inside(B, 1, -1),
    inside(B, 1, 1),
    inside(B, 0, 1),
    inside(A, 0, -1),
    inside(A, 0, 1),
  ];
  const holes = [...WELLS.map(hole), cinemaHole()];
  sheet(m, ring, DECK, SLABS, holes);
  m.tower(
    [
      { y: 0.1, p: ring },
      { y: DECK, p: ring },
    ],
    STONE,
    null,
  );
}

const inside = (ring: Point[], i: number, x: number) => along(ring, i, x, -0.6);

/** Glazed lobby between A and B that carries the name a second time. */
function lobby(m: Model) {
  const [a, b] = [along(A, 1, 3.4), along(B, 9, -3.4)];
  const [c, d] = [along(B, 9, 1), along(A, 1, 11.6)];
  const ring = [a, b, c, d];
  m.tower(
    [
      { y: DECK, p: ring },
      { y: 6.4, p: ring },
    ],
    paint("#63666b", 0.2),
    paint("#a9a8a2"),
  );
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  m.at(a[0], DECK, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    m.box([l / 2, 0, 0], [l - 0.3, 3, 0.12], goodsGlass);
    for (let i = 0; i <= 6; i++)
      m.box([0.15 + ((l - 0.3) * i) / 6, 0, 0.08], [0.08, 3, 0.1], FRAME);
    m.box([l / 2, 2.05, 0.08], [l - 0.3, 0.08, 0.1], FRAME);
  });
}

const goodsGlass = goods("#3a4449", "#57636a", 1.4, 3, 0, 0.25);

export function yards(m: Model, net: Netting) {
  lane(m);
  forecourt(m);
  terrace(m);
  gaps(m);
  floor(m);
  wells(m);
  amphitheatre(m);
  exercise(m);
  ballCourt(m, net);
  walkway(m);
  quiet(m);
  lobby(m);
}
