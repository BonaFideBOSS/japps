// Two parks of Dubai Silicon Oasis: the round fountain and the courts of North
// Park (SILICON-011, -014, -015) and the sand playground of Central Park
// between the Seven Towers (SILICON-016 to -022).
import {
  type Finish,
  lamp,
  Model,
  metal,
  oval,
  paint,
  paved,
  spray,
  turned,
  type Vec,
} from "./coat";
import { Netting } from "./diac-kit";
import type { Point } from "./kit";
import {
  DARK,
  drape,
  Land,
  mix,
  shifted,
  span,
  turnOf,
} from "./silicon-hub-kit";

const LINE = paint("#dfe3df", 0.1);
const POST = metal("#b9bfc0");

/** A flat strip on the ground from a to b. */
function stripe(m: Model, land: Land, a: Point, b: Point, up: number) {
  const n = Math.max(Math.round(span(a, b) / 8), 1);
  m.run(
    Array.from({ length: n + 1 }, (_, i): Vec => {
      const [x, z] = mix(a, b, i / n);
      return [x, land.at(x, z) + up, z];
    }),
    [
      [0.04, 0],
      [-0.04, 0],
    ],
    LINE,
  );
}

interface Court {
  /** Corners; the first side is a short one. */
  ring: [Point, Point, Point, Point];
  color: string;
  edge: string;
  game: "basketball" | "tennis" | "volleyball";
}

/** Painted court with its lines, posts and nets inside a mesh fence. */
function court(m: Model, net: Netting, land: Land, c: Court, high = 3.6) {
  const [a, b, d, e] = c.ring;
  const spot = (u: number, v: number): Point =>
    mix(mix(a, b, u), mix(e, d, u), v);
  // The corners may run either way round; paving has to face the sky.
  const over =
    (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]) > 0;
  const flat = (k: number, up: number, finish: Finish) =>
    drape(
      m,
      land,
      [2, 4],
      (u, v) => spot(k + (1 - 2 * k) * u, k + (1 - 2 * k) * (over ? 1 - v : v)),
      up,
      finish,
    );
  flat(0, 0.1, paint(c.edge));
  flat(0.09, 0.115, paint(c.color));
  m.fine = true;
  const line = (p: Point, q: Point) =>
    stripe(m, land, spot(...p), spot(...q), 0.13);
  const [lo, hi] = [0.1, 0.9];
  line([lo, lo], [hi, lo]);
  line([lo, hi], [hi, hi]);
  line([lo, lo], [lo, hi]);
  line([hi, lo], [hi, hi]);
  line([lo, 0.5], [hi, 0.5]);
  if (c.game === "basketball")
    for (const v of [lo, hi]) {
      const k = v < 0.5 ? 0.17 : -0.17;
      line([0.36, v], [0.36, v + k]);
      line([0.64, v], [0.64, v + k]);
      line([0.36, v + k], [0.64, v + k]);
      const [x, z] = spot(0.5, v);
      const y = land.at(x, z);
      const [tx, tz] = spot(0.5, 0.5);
      m.at(x, y, z, Math.atan2(tx - x, tz - z), () => {
        m.bar(
          [
            [0, 0, -1.4],
            [0, 2.9, -1.1],
            [0, 3.3, 0],
          ],
          0.08,
          POST,
          5,
        );
        m.box([0, 2.9, 0.1], [1.8, 1.05, 0.05], paint("#e3e7e8", 0.2));
        m.box([0, 3.02, 0.34], [0.46, 0.03, 0.46], metal("#cf4a2b"));
      });
    }
  else {
    const tall = c.game === "tennis" ? 1 : 2.4;
    const [p, q] = [spot(0.04, 0.5), spot(0.96, 0.5)];
    const y = land.at(...spot(0.5, 0.5)) + 0.1;
    for (const [x, z] of [p, q])
      m.box([x, y, z], [0.09, tall + 0.05, 0.09], POST);
    net.sheet(p, q, y + (c.game === "tennis" ? 0.05 : 1.4), y + tall, 1);
    if (c.game === "tennis")
      for (const v of [0.27, 0.73]) line([lo, v], [hi, v]);
  }
  m.fine = false;
  if (high) cage(m, net, land, [a, b, d, e, a], high, DARK);
}

function cage(
  m: Model,
  net: Netting,
  land: Land,
  path: Point[],
  high: number,
  finish: Finish,
  every = 4,
) {
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    const y = Math.min(land.at(...a), land.at(...b));
    net.sheet(a, b, y + 0.1, y + high, 1);
    const n = Math.round(span(a, b) / every);
    for (let k = 0; k < n; k++) {
      const [x, z] = mix(a, b, k / n);
      m.blade([x, y - 0.2, z], 0.1, high + 0.25, 0.4, finish);
    }
    m.fine = true;
    for (const h of [0.1, high])
      m.bar(
        [
          [a[0], y + h, a[1]],
          [b[0], y + h, b[1]],
        ],
        0.03,
        finish,
        4,
      );
    m.fine = false;
  }
}

/** The fountain in the middle of North Park. */
export const NORTH_PARK: Point = [1416.3, 126.8];
const NORTH = new Land(
  [1290, -20],
  6,
  [
    329, 334, 339, 344, 347, 350, 332, 337, 342, 346, 349, 351, 335, 340, 344,
    347, 349, 351, 338, 342, 345, 348, 350, 351, 340, 343, 346, 348, 349, 350,
    341, 344, 347, 348, 348, 348, 342, 345, 346, 347, 347, 346, 342, 344, 345,
    345, 345, 344,
  ],
);

function fountain(m: Model) {
  const pale = paint("#c9c6bf", 0.25);
  const slate = paint("#33363a");
  /** Ring of paving whose slabs point at the middle. */
  const ring = (r0: number, r1: number, y: number, finish: Finish) =>
    m.sheet(
      48,
      1,
      (u, v) => {
        const t = -u * Math.PI * 2;
        const r = r1 + (r0 - r1) * v;
        return [Math.cos(t) * r, y, Math.sin(t) * r];
      },
      finish,
      [Math.PI * (r0 + r1), r1 - r0],
    );
  ring(8, 10.6, 0.14, paved("#9b9a95", 0.62, 0.31, 0.2));
  ring(4.4, 8, 0.14, paved("#8d8d8a", 0.62, 0.31, 0.2));
  ring(10.6, 12.2, 0.12, paint("#5d6166"));
  turned(
    m,
    [0, 0, 0],
    [
      [4.6, -0.2],
      [4.6, 0.62],
      [4.72, 0.64],
      [4.72, 0.74],
      [4.05, 0.74],
      [4.05, 0.5],
    ],
    pale,
    40,
  );
  ring(4.05, 4.74, 0.75, slate);
  m.plate({ y: 0.6, p: oval(4.1, 4.1, 32) }, metal("#2c4147"));
  m.fine = true;
  // Dark pebbles in the middle, thin jets between them.
  for (let i = 0; i < 7; i++) {
    const t = i * 1.05;
    const r = i ? 0.62 : 0;
    turned(
      m,
      [Math.cos(t) * r, 0.5, Math.sin(t) * r],
      [
        [0.24, 0],
        [0.3, 0.22],
        [0.2, 0.46],
        [0, 0.54],
      ],
      slate,
      8,
    );
  }
  for (let i = 0; i < 6; i++) {
    const t = i * 1.047 + 0.3;
    m.bar(
      Array.from({ length: 7 }, (_, k): Vec => {
        const s = k / 6;
        const r = 0.5 + s * 2.4;
        return [
          Math.cos(t) * r,
          0.7 + 1.5 * 4 * s * (1 - s) * 0.8,
          Math.sin(t) * r,
        ];
      }),
      0.03,
      spray("#f2f7f8", 0.5),
      4,
    );
  }
  // Granite benches bent round the square.
  for (const t of [0.75, 1.75, 2.75, 3.9, 5.1]) {
    const arc = (r: number, k: number): Point => [
      Math.cos(t + k * 0.13) * r,
      Math.sin(t + k * 0.13) * r,
    ];
    m.solid(
      [
        arc(8.9, -1),
        arc(8.9, 0),
        arc(8.9, 1),
        arc(9.5, 1),
        arc(9.5, 0),
        arc(9.5, -1),
      ],
      0.1,
      0.58,
      paint("#a7a8a6", 0.15),
      paint("#b9bab7", 0.15),
    );
  }
  for (const t of [1.25, 4.5]) {
    const [x, z] = [Math.cos(t) * 9.6, Math.sin(t) * 9.6];
    m.box([x, 0.1, z], [0.5, 0.95, 0.5], DARK, t);
    m.box([x, 1.05, z], [0.56, 0.08, 0.56], POST, t);
  }
  for (let i = 0; i < 9; i++) {
    const t = i * 0.7 + 0.2;
    const [x, z] = [Math.cos(t) * 12.6, Math.sin(t) * 12.6];
    m.box([x, 0, z], [0.18, 0.75, 0.18], POST, t);
    m.box([x, 0.75, z], [0.18, 0.14, 0.18], lamp("#ffe6b8", 0.9), t);
  }
  m.fine = false;
  // Wall of red granite behind a flat basin, towards the towers.
  m.at(13.2, 0, 3.8, -1.29, () => {
    m.box([0, -0.3, 0], [6, 3.1, 0.45], paved("#8e4a34", 0.9, 0.6, 0.4));
    m.box([0, -0.3, 1.3], [6.4, 0.62, 2.1], paint("#8f8f8c"));
    m.box([0, 0.3, 1.3], [5.9, 0.04, 1.7], metal("#2c4147"));
  });
}

export function northPark() {
  const m = new Model(520);
  const net = new Netting();
  const [cx, cz] = NORTH_PARK;
  const ground = NORTH.at(cx, cz);
  fountain(m);
  m.at(-cx, -ground, -cz, 0, () => {
    const courts: Court[] = [
      {
        game: "basketball",
        color: "#3f7a55",
        edge: "#9c4b3a",
        ring: [
          [1450.7, 116],
          [1465.5, 125.2],
          [1447, 154.7],
          [1432.3, 145.6],
        ],
      },
      {
        game: "tennis",
        color: "#3c6a8c",
        edge: "#47765a",
        ring: [
          [1467, 126],
          [1483.2, 136],
          [1464.5, 166],
          [1448.2, 155.9],
        ],
      },
      {
        game: "volleyball",
        color: "#c9b083",
        edge: "#d3bd93",
        ring: [
          [1486.4, 137.8],
          [1475.6, 156.2],
          [1504.3, 172.9],
          [1515.1, 154.6],
        ],
      },
    ];
    for (const c of courts) court(m, net, NORTH, c);
    // Tall netting round the football pitch.
    const pitch: Point[] = [
      [1331.4, 227.4],
      [1381.6, 257.6],
      [1433.6, 170.9],
      [1383.6, 141],
      [1331.4, 227.4],
    ];
    cage(m, net, NORTH, pitch, 6.5, POST, 7);
    // Floodlight masts at its corners.
    for (const [k, [x, z]] of pitch.slice(0, 4).entries()) {
      const y = NORTH.at(x, z);
      m.bar(
        [
          [x, y, z],
          [x, y + 15, z],
        ],
        0.17,
        POST,
        6,
        0.1,
      );
      const [tx, tz] = mix(pitch[k], pitch[(k + 2) % 4], 0.5);
      m.at(x, y + 14.6, z, turnOf([tx - x, tz - z]), () => {
        for (const s of [-0.7, 0, 0.7])
          m.box([s, 0, 0.2], [0.55, 0.5, 0.25], lamp("#f7f4e8", 0.9), 0, 0.5);
      });
    }
    // Goals.
    m.fine = true;
    for (const k of [0.03, 0.97]) {
      const [x, z] = mix([1357, 241.2], [1408, 157.2], k);
      const y = NORTH.at(x, z);
      m.at(x, y, z, k < 0.5 ? Math.PI - 0.55 : -0.55, () => {
        for (const s of [-2.6, 2.6]) m.box([s, 0, 0], [0.1, 2.2, 0.1], LINE);
        m.box([0, 2.15, 0], [5.3, 0.1, 0.1], LINE);
      });
    }
    m.fine = false;
  });
  const group = m.build();
  group.add(shifted(net.build(), [-cx, -ground, -cz]));
  return group;
}

/** The playground of Central Park. */
export const CENTRAL_PARK: Point = [-966, 1062];
const CENTRAL = new Land(
  [-1110, 930],
  6,
  [
    210, 212, 214, 216, 219, 223, 213, 215, 217, 220, 224, 228, 216, 219, 222,
    225, 229, 233, 220, 223, 227, 230, 235, 239, 225, 229, 232, 236, 241, 246,
    231, 235, 239, 243, 248, 253,
  ],
);
const TIMBER = paint("#7a4630");
const RED = paint("#c22f28");
const ORANGE = paint("#e09a25");
const ROPE = paint("#a08a63");
const BLACK = paint("#2b2c2e");
const FOOT = metal("#c4c6c4");
const YELLOW = paint("#e2c034");

function post(m: Model, x: number, z: number, high: number, foot = true) {
  m.box([x, foot ? 0.28 : 0, z], [0.11, high - 0.28, 0.11], TIMBER);
  if (foot) m.box([x, -0.1, z], [0.09, 0.4, 0.09], FOOT);
}

/** Red slide from the height `y` down along +x. */
function slide(m: Model, x: number, y: number, z: number) {
  const n = 9;
  const path = Array.from({ length: n + 1 }, (_, i): Vec => {
    const t = i / n;
    const s = t < 0.1 ? 0 : t > 0.82 ? 1 : (t - 0.1) / 0.72;
    return [
      x + t * (y * 1.55 + 0.5),
      y + (0.42 - y) * (s * s * (3 - 2 * s) * 0.45 + s * 0.55),
      z,
    ];
  });
  m.run(
    path,
    [
      [0.3, 0.2],
      [0.24, 0],
      [-0.24, 0],
      [-0.3, 0.2],
    ],
    RED,
  );
  const [ex, , ez] = path[n];
  for (const s of [-0.2, 0.2])
    m.box([ex - 0.05, 0, ez + s], [0.07, 0.42, 0.07], TIMBER);
}

/** Pitched roof on four posts over a platform with boarded sides. */
function house(
  m: Model,
  x: number,
  z: number,
  w: number,
  deck: number,
  high: number,
  boards: [Finish, number, number, number][],
) {
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) post(m, x + (sx * w) / 2, z + (sz * w) / 2, high);
  m.box([x, deck - 0.1, z], [w + 0.1, 0.1, w + 0.1], paint("#5b5048"));
  for (const s of [-1, 1])
    m.sheet(
      1,
      1,
      (u, v) => [
        x + s * (1 - v) * (w / 2 + 0.28),
        high - 0.06 + v * w * 0.42,
        z + (u - 0.5) * s * (w + 0.5),
      ],
      BLACK,
    );
  for (const s of [-1, 1])
    m.solid(
      [
        [x - w / 2, z + (s * w) / 2 - 0.04],
        [x + w / 2, z + (s * w) / 2 - 0.04],
        [x + w / 2, z + (s * w) / 2 + 0.04],
        [x - w / 2, z + (s * w) / 2 + 0.04],
      ],
      high - 0.14,
      high + 0.02,
      TIMBER,
      TIMBER,
    );
  // Boards: finish, side (0 +z, 1 +x, 2 -z, 3 -x), from, to.
  for (const [finish, side, y0, y1] of boards) {
    const t = (side * Math.PI) / 2;
    m.box(
      [x + (Math.sin(t) * w) / 2, y0, z + (Math.cos(t) * w) / 2],
      [w - 0.1, y1 - y0, 0.05],
      finish,
      t,
    );
  }
}

/** Rope net hung in a frame from (x, z) along +z. */
function ropes(m: Model, x: number, z: number, long: number, high: number) {
  for (let i = 1; i < 6; i++)
    m.bar(
      [
        [x, 0.3, z + (long * i) / 6],
        [x, high, z + (long * i) / 6],
      ],
      0.018,
      ROPE,
      4,
    );
  for (let i = 0; i < 4; i++)
    m.bar(
      [
        [x, 0.4 + i * 0.42, z],
        [x, 0.34 + i * 0.42, z + long / 2],
        [x, 0.4 + i * 0.42, z + long],
      ],
      0.018,
      ROPE,
      4,
    );
}

/** Two little houses with ramp, bridge, net and slide, seen on -016 to -018. */
function playhouse(m: Model) {
  house(m, 0, 0, 1.5, 1.45, 2.75, [
    [RED, 0, 0.4, 1.3],
    [ORANGE, 0, 1.5, 2.25],
    [RED, 2, 0.4, 1.3],
    [ORANGE, 2, 1.5, 2.25],
  ]);
  house(m, -3, 0.2, 1.3, 0.95, 2.35, [
    [RED, 0, 1, 1.6],
    [RED, 2, 1, 1.6],
  ]);
  // Bridge between them with yellow bars.
  m.sheet(
    1,
    1,
    (u, v) => [-2.35 + u * 1.6, 0.95 + u * 0.5, 0.1 + (0.5 - v) * 1],
    paint("#5b5048"),
  );
  for (const s of [-0.5, 0.5]) {
    m.bar(
      [
        [-2.35, 1.75, 0.1 + s],
        [-0.75, 2.2, 0.1 + s],
      ],
      0.05,
      TIMBER,
      4,
    );
    for (let i = 0; i < 6; i++)
      m.box(
        [-2.2 + i * 0.27, 1.05 + i * 0.085, 0.1 + s],
        [0.035, 0.72, 0.035],
        i % 2 ? YELLOW : RED,
      );
  }
  slide(m, 0.75, 1.45, 0);
  // Ramp with cleats and a climbing board down from the smaller house.
  for (const wood of [true, false]) {
    const side = wood ? 1 : -1;
    const at = (u: number, v: number): Vec => [
      -3 + (u - 0.5) * 0.9,
      0.92 * (1 - v),
      0.2 + side * (0.65 + v * 1.5),
    ];
    m.sheet(1, 1, at, paint("#5e5a55"));
    for (const u of [0, 1]) m.bar([at(u, -0.12), at(u, 1.05)], 0.06, TIMBER, 4);
    if (wood)
      for (let i = 1; i < 6; i++) {
        const [x, y, q] = at(0.5, i / 6);
        m.box([x, y, q], [0.85, 0.06, 0.08], paint("#b98d5c"));
      }
    else
      for (let i = 1; i < 6; i++) {
        const [x, y, q] = at(0.25 + ((i * 3) % 4) * 0.17, i / 6);
        m.box([x, y, q - 0.03], [0.13, 0.1, 0.1], BLACK);
      }
  }
  // Climbing net at the side.
  for (const z of [0.3, 2.5]) post(m, -4.9, z - 0.5, 2);
  m.box([-4.9, 1.88, 0.9], [0.1, 0.14, 2.3], TIMBER);
  ropes(m, -4.9, -0.2, 2.2, 1.9);
  m.bar(
    [
      [-4.9, 1.8, -0.2],
      [-3.65, 1.8, -0.2],
    ],
    0.05,
    TIMBER,
    4,
  );
}

/** Climbing frame with ladder, ropes, pole and rings, seen on -019. */
function climber(m: Model) {
  for (const x of [-3.2, -1.7, 0.6, 2.4, 3.7])
    for (const z of [-0.65, 0.65]) post(m, x, z, 2.4);
  for (const z of [-0.65, 0.65])
    m.box([0.25, 2.12, z], [7, 0.24, 0.09], TIMBER);
  for (const [x, w] of [
    [-2.45, 1.5],
    [3.05, 1.3],
  ])
    m.box([x, 1.15, 0], [w, 0.09, 1.3], paint("#9b7a52"));
  for (const x of [-1.2, -0.2]) {
    for (const s of [-0.22, 0.22])
      m.bar(
        [
          [x + s, 0.1, 0.65],
          [x + s, 2.15, 0.65],
        ],
        0.016,
        ROPE,
        4,
      );
    if (x < -1)
      for (let i = 0; i < 5; i++)
        m.box([x, 0.4 + i * 0.36, 0.65], [0.48, 0.035, 0.035], RED);
  }
  for (const x of [1.1, 1.7]) {
    m.bar(
      [
        [x, 0.2, 0.65],
        [x, 2.15, 0.65],
      ],
      0.016,
      ROPE,
      4,
    );
    m.box([x, 0.8, 0.65], [0.16, 0.34, 0.16], paint("#8f6542"));
  }
  m.bar(
    [
      [-2.5, 0, 1.15],
      [-2.5, 2.3, 1.15],
      [-2.5, 2.42, 0.95],
      [-2.5, 2.3, 0.65],
    ],
    0.035,
    RED,
    5,
  );
  for (let i = 0; i < 4; i++)
    m.box([3.05, 0.3 + i * 0.5, 0.66], [1.3, 0.04, 0.04], RED);
  m.at(3.7, 0, 0, -0.35, () => slide(m, 0, 1.2, 0));
}

/** Swings: a nest and two tyres under a black beam, seen on -021 and -022. */
function swings(m: Model) {
  m.box([0, 2.42, 0], [6.6, 0.16, 0.14], BLACK);
  for (const x of [-3.2, -0.9, 3.2])
    for (const s of [-1, 1]) {
      m.bar(
        [
          [x, 2.45, 0],
          [x, 0.3, s * 1.25],
        ],
        0.075,
        TIMBER,
        4,
      );
      m.bar(
        [
          [x, 0.32, s * 1.24],
          [x, 0, s * 1.42],
        ],
        0.05,
        FOOT,
        5,
      );
      m.box([x, 2.1, s * 0.12], [0.18, 0.4, 0.14], BLACK);
    }
  const tyre = (x: number, y: number, r: number, thick: number, f: Finish) => {
    turned(
      m,
      [x, y, 0],
      [
        [r - thick, -thick],
        [r, -thick],
        [r, thick],
        [r - thick, thick],
        [r - thick, -thick],
      ],
      f,
      14,
    );
    for (const [u, v] of [
      [-1, 0],
      [1, 0],
    ])
      m.bar(
        [
          [x + u * r * 0.8, y, v],
          [x + u * r * 0.7, 2.42, 0],
        ],
        0.02,
        FOOT,
        4,
      );
  };
  tyre(-2.05, 0.55, 0.62, 0.07, ROPE);
  m.box([-2.05, 0.52, 0], [0.9, 0.03, 0.9], paint("#c9b98f"));
  tyre(0.3, 0.55, 0.36, 0.1, BLACK);
  tyre(2.1, 0.55, 0.36, 0.1, BLACK);
}

function bench(m: Model) {
  const wood = paint("#8c5236");
  for (const y of [0, 1, 2])
    m.box([0, 0.42, -0.18 + y * 0.17], [1.8, 0.05, 0.13], wood);
  for (const y of [0, 1, 2])
    m.box([0, 0.6 + y * 0.15, -0.3 - y * 0.03], [1.8, 0.11, 0.04], wood);
  for (const s of [-0.75, 0.75])
    m.box([s, 0, -0.05], [0.06, 0.42, 0.45], BLACK);
}

/** Lamp with a flat hood on a brown pole. */
export function hood(m: Model, x: number, y: number, z: number) {
  const brown = metal("#6e6048");
  m.bar(
    [
      [x, y, z],
      [x, y + 4, z],
    ],
    0.07,
    brown,
    6,
    0.05,
  );
  turned(
    m,
    [x, y + 3.95, z],
    [
      [0.1, 0],
      [0.16, 0.24],
      [0.5, 0.32],
      [0.5, 0.36],
      [0, 0.42],
    ],
    brown,
    12,
  );
  m.box([x, y + 4, z], [0.2, 0.2, 0.2], lamp("#ffe3b0", 1));
}

const SAND: Point[] = [
  [-947.4, 1056.2],
  [-942.6, 1062.6],
  [-941.2, 1069.4],
  [-943.8, 1077],
  [-949.6, 1083],
  [-957, 1085.4],
  [-966.4, 1084],
  [-986.5, 1059],
  [-972.5, 1047.6],
  [-958, 1048],
];

export function centralPark() {
  const m = new Model(260);
  const net = new Netting();
  const [cx, cz] = CENTRAL_PARK;
  const ground = CENTRAL.at(cx, cz);
  const y = (x: number, z: number) => CENTRAL.at(x, z);
  const put = (x: number, z: number, turn: number, build: () => void) =>
    m.at(x, y(x, z) + 0.1, z, turn, build);
  m.at(-cx, -ground, -cz, 0, () => {
    // Sand follows the ground as a fan of triangles from its middle.
    const mid: Point = [-963, 1066];
    for (const [i, a] of SAND.entries()) {
      const b = SAND[(i + 1) % SAND.length];
      drape(
        m,
        CENTRAL,
        [2, 3],
        (u, v) => mix(mid, mix(a, b, u), v),
        0.12,
        paint("#a68e68"),
      );
    }
    m.run(
      [...SAND, SAND[0], SAND[1]].map(([x, z]): Vec => [x, y(x, z), z]),
      [
        [0.1, -0.2],
        [0.1, 0.2],
        [-0.1, 0.2],
        [-0.1, -0.2],
      ],
      paint("#b7a68b"),
    );
    m.fine = true;
    put(-966, 1072.5, 0.85, () => playhouse(m));
    put(-956, 1057.5, -0.7, () => climber(m));
    put(-951.5, 1071, 0.55, () => swings(m));
    for (const [x, z, t] of [
      [-987, 1029.7, 2.47],
      [-983.4, 1011.1, 2.47],
      [-1005.9, 1026.8, 0.9],
      [-970, 1045.6, 0],
      [-944, 1052, -0.7],
      [-972.6, 1085, 2.3],
      [-990, 1055, 2.3],
    ])
      put(x, z, t, () => bench(m));
    for (const [x, z] of [
      [-941, 1055],
      [-968.6, 1043.6],
      [-988.6, 1061.4],
      [-960, 1090],
      [-938.6, 1078],
      [-1000, 1030],
      [-984, 1016],
      [-950, 1022],
      [-930, 1048],
    ])
      hood(m, x, y(x, z), z);
    m.fine = false;
    // The two flat-roofed pavilions beside the paths.
    for (const [x, z, t] of [
      [-966.2, 1008.2, 0.68],
      [-1007.4, 1049.6, 0.68],
    ])
      m.at(x, y(x, z), z, t, () => {
        m.box([0, -0.4, 0], [7.6, 3.7, 5], paint("#d8c7a0", 0.2));
        m.box([0, 3.3, 0], [8.4, 0.35, 5.8], paint("#cbb88f"));
        m.box([-1.6, 0, 2.51], [1, 2.1, 0.06], paint("#6b4a34"));
        m.box([1.6, 0, 2.51], [1, 2.1, 0.06], paint("#6b4a34"));
      });
    court(
      m,
      net,
      CENTRAL,
      {
        game: "basketball",
        color: "#3f7d5b",
        edge: "#3f7d5b",
        ring: [
          [-999.9, 969],
          [-985.4, 987.1],
          [-1018.4, 1013.3],
          [-1033, 995.2],
        ],
      },
      4.4,
    );
  });
  const group = m.build();
  group.add(shifted(net.build(), [-cx, -ground, -cz]));
  return group;
}
