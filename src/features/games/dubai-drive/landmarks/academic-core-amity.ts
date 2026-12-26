// Amity University Dubai: banded metal walls with ribbon windows, orange
// reveals and hanging glass boxes, the running track and its field.
// After photographs of the finished building and an aerial picture.
import * as THREE from "three";
import {
  area,
  band,
  circle,
  DARK,
  dense,
  ground,
  HEDGE,
  inside,
  KERB,
  LAWN,
  LIGHT,
  LINE,
  place,
  ROOF,
  ridge,
  SOLAR,
  STEEL,
  signs,
  stand,
  TAR,
} from "./academic-core-kit";
import {
  type Finish,
  facade,
  finned,
  lamp,
  type Model,
  paint,
  paved,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

const FLOOR = 4.6;
/** Roof line: four storeys and a tall blind band that carries the name. */
const TOP = 21.6;
/** Matt on purpose: slats and panels mirror the sky and come out blue-grey. */
const METAL = paved("#b7a78f", 12, 0.46);
const JOINT = paint("#6d675e");
const RIBBON = facade("#8f8a82", "#3e6076", {
  pane: 2.6,
  storey: 4.5,
  band: 0,
  pier: 0.05,
  depth: 0.1,
});
const ORANGE = paint("#d8752b", 0.5);
const CLEAR = finned("#8b9294", "#4a6c7c", 1.8, 2.2);
const GREEN = finned("#a3ab72", "#8c9a2c", 1.6, 2.2);
const LINK = finned("#aebbb2", "#5d7f78", 1.6, 2.2);
const WHITE = paint("#dcd9d1");
const CONCRETE = paint("#bdbab2", 0.08);
const TRACK = paint("#a34b41");
const RED = paint("#a8524a");
const TURF = paint("#44682f");

/** Along the front to the field (from the south corner) and out of it. */
const U: Point = [0.596, -0.803];
const V: Point = [0.803, 0.596];
const CORNER: Point = [1184, -1198];
const spot = (u: number, v: number): Point => [
  CORNER[0] + u * U[0] + v * V[0],
  CORNER[1] + u * U[1] + v * V[1],
];
/** Turn that makes +x run along U and +z look out over the field. */
const TURN = Math.atan2(V[0], V[1]);
const LEVEL = ground(...spot(60, -20));

const rectangle = ([u0, u1]: Point, [v0, v1]: Point): Point[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];

/**
 * Four storeys of grey metal. Each has a ribbon of windows and a narrow strip
 * of glass above it, from the ground floor up.
 */
function volume(m: Model, p: Point[]) {
  const layer = (y0: number, y1: number, finish: Finish) =>
    m.tower(
      [
        { y: y0, p },
        { y: y1, p },
      ],
      finish,
      null,
    );
  let y = 0;
  for (let k = 0; k < 4; k++) {
    const sill = k * FLOOR + (k ? 2 : 0.9);
    layer(y, sill, METAL);
    layer(sill, sill + 1.1, RIBBON);
    layer(sill + 1.1, sill + 1.55, METAL);
    layer(sill + 1.55, sill + 2, RIBBON);
    y = sill + 2;
  }
  layer(y, TOP, METAL);
  m.plate({ y: TOP - 0.7, p }, ROOF);
}

/** Dark joints between the panels of one volume; only close by they are seen. */
function joints(m: Model, p: Point[], others: Point[][]) {
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n: Point = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const side = inside([mid[0] + n[0] * 0.2, mid[1] + n[1] * 0.2], p) ? -1 : 1;
    const at = (t: number, out: number): Point => [
      a[0] + (b[0] - a[0]) * t + n[0] * side * out,
      a[1] + (b[1] - a[1]) * t + n[1] * side * out,
    ];
    // Walls that another volume covers have nothing to show.
    if (
      [0.25, 0.5, 0.75].every((t) => others.some((o) => inside(at(t, 0.5), o)))
    )
      return;
    for (let y = 0.46; y < TOP; y += 0.46) {
      const k = Math.min(Math.floor(y / FLOOR), 3);
      const sill = k * FLOOR + (k ? 2 : 0.9);
      if (y > sill - 0.06 && y < sill + 2.06) continue;
      m.sheet(
        1,
        1,
        (u, v) => {
          const [x, z] = at(u, 0.025);
          return [x, y - 0.03 + v * 0.06, z];
        },
        JOINT,
      );
    }
  });
}

/** Glass room hung before the wall, on slanting legs. */
function hanging(
  m: Model,
  [u0, u1]: Point,
  v: number,
  deep: number,
  [y0, y1]: Point,
  legs: number,
) {
  const [mid, long] = [(u0 + u1) / 2, u1 - u0];
  const s = Math.sign(deep);
  m.box([mid, y0, v + deep / 2], [long, y1 - y0, Math.abs(deep)], CLEAR);
  m.box(
    [mid, y0 - 0.35, v + deep / 2],
    [long + 0.3, 0.35, Math.abs(deep) + 0.3],
    CONCRETE,
  );
  m.box(
    [mid, y1, v + deep / 2],
    [long + 0.3, 0.5, Math.abs(deep) + 0.3],
    METAL,
  );
  for (let i = 0; i < legs; i++) {
    const u = u0 + ((i + 0.5) / legs) * long;
    for (const e of [-1, 1])
      m.bar(
        [
          [u, 0, v + deep * 0.75],
          [u + e * 1.7, y0, v + deep * 0.8 + s * 0.3],
        ],
        0.32,
        CONCRETE,
        6,
      );
  }
}

/** Along the front (x) and away from the field (below zero). */
const WINGS = [
  rectangle([0, 114], [-17, 0]),
  rectangle([-4, 14], [-59, -17]),
  rectangle([14, 35], [-59, -42]),
  rectangle([38, 101], [-68, -50]),
  rectangle([103, 150], [-67, -50]),
  rectangle([98, 114], [-50, -17]),
  rectangle([133, 150], [-50, -8]),
];
const ANNEX = [
  rectangle([0, 72], [-17, 0]),
  rectangle([0, 17], [-41, -17]),
  rectangle([55, 72], [-49, -17]),
];

/** The joints of all wings, in a place of their own with a short reach. */
function cladding() {
  return place(spot(75, -30), 130, (m) => {
    m.fine = true;
    m.at(CORNER[0], LEVEL, CORNER[1], TURN, () => {
      for (const p of WINGS) joints(m, p, WINGS);
    });
    m.at(...ANNEX_AT, ANNEX_TURN, () => {
      for (const p of ANNEX) joints(m, p, ANNEX);
    });
  });
}

function campus() {
  return place(spot(75, -30), 520, (m) => {
    m.at(CORNER[0], LEVEL, CORNER[1], TURN, () => {
      // In this frame x runs north along the front, z out to the field.
      for (const p of WINGS) volume(m, p);
      m.box([56, 0, -34], [84, 10.5, 36], WHITE);
      m.box([123.5, 0, -36], [19, 7, 27], WHITE);
      for (const x of [36.5, 102]) m.box([x, 0, -57], [3, 21, 14], ORANGE);
      // Front to the field: glass room, orange reveals and a deep lobby.
      hanging(m, [40, 66], 0, 7, [5.2, 13.6], 4);
      m.box([67.4, 0, 0.6], [2.2, 14.4, 1.6], ORANGE);
      m.box([53, 0, 0.2], [26, 4.8, 0.5], CLEAR);
      m.box([99.3, 1.2, 0.12], [29.6, 8.4, 0.3], CLEAR);
      m.box([114.1, 1.2, -6], [0.3, 8.4, 12], CLEAR);
      m.box([84, 1.2, 0.35], [0.9, 9, 0.9], ORANGE);
      m.box([99.3, 9.6, 0.35], [30.6, 0.6, 0.9], ORANGE);
      m.box([17, 1.2, 0.12], [22, 7.4, 0.3], CLEAR);
      m.box([28.4, 1.2, 0.35], [0.8, 8, 0.9], ORANGE);
      // Front to the street: a taller glass room beside an orange wall.
      hanging(m, [36.5, 70.5], -68, -8, [4, 14], 4);
      m.box([76.6, 0, -68.7], [4, 13.6, 1.4], ORANGE);
      m.box([72.6, 0, -68.3], [4, 13.6, 0.6], GREEN);
      m.box([74.6, 13.2, -68.9], [8, 0.5, 1.9], ORANGE);
      m.box([53, 0, -68.3], [33, 4, 0.5], CLEAR);
      // Glass link between the two northern wings.
      m.box([124, 5, -12], [18.6, 13, 5], LINK);
      m.box([121, 7.2, -9.6], [9, 6.6, 0.3], GREEN);
      for (const x of [118, 130])
        m.bar(
          [
            [x, 0, -12],
            [x + 1, 5, -11],
          ],
          0.35,
          CONCRETE,
          6,
        );
      roofs(m);
      // Plain shields in two colours beside the names.
      for (const [x, z] of [
        [34.6, 0.1],
        [88.4, -68.1],
      ]) {
        m.box([x, 19.4, z], [1.9, 1.2, 0.3], lamp("#3f93c4", 0.8));
        m.box([x, 18.2, z], [1.6, 1.2, 0.3], lamp("#e6c94c", 0.8));
      }
      m.fine = true;
      for (let i = 0; i < 20; i++)
        m.bar(
          [
            [37 + i * 2, 0, -77.6 + i * 0.1],
            [37 + i * 2, 0.9, -77.6 + i * 0.1],
          ],
          0.11,
          STEEL,
          6,
        );
      m.fine = false;
    });
    annex(m);
  });
}

/** Solar rows, sloping rooflights and machines, as seen from the air. */
function roofs(m: Model) {
  const top = TOP - 0.7;
  const rows: [Point, Point][] = [
    [
      [104, 150],
      [-66, -61.5],
    ],
    [
      [136, 149],
      [-48, -12],
    ],
    [
      [100, 112],
      [-48, -4],
    ],
    [
      [1, 12],
      [-44, -10],
    ],
    [
      [84, 97],
      [-13, -4],
    ],
  ];
  for (const [[u0, u1], [v0, v1]] of rows)
    m.sheet(
      1,
      1,
      (u, v) => [u0 + (u1 - u0) * u, top + 0.6 * v, v1 + (v0 - v1) * v],
      SOLAR,
      [u1 - u0, v1 - v0],
    );
  for (const [x, z, w, d] of [
    [118, -58, 14, 9],
    [62, -60, 34, 8],
    [24, -10, 26, 8],
    [62, -9, 28, 7],
    [22, -52, 14, 8],
  ])
    m.box([x, top - 0.3, z], [w, 2.6, d], WHITE);
  m.sheet(1, 1, (u, v) => [88 - u * 16, 10.6 + v * 7, -20 - v * 28], CLEAR);
  m.fine = true;
  for (let i = 0; i < 22; i++) {
    const [x, z] = [
      [20 + i * 3.4, -5],
      [40 + i * 2.6, -64],
    ][i % 2];
    m.box([x, top - 0.3, z], [2, 1.2 + (i % 3) * 0.5, 2.2], ROOF);
  }
  m.fine = false;
}

/** The second building south of the field, round a low hall. */
const ANNEX_AT: [number, number, number] = [1176, ground(1210, -1120), -1138];
/** x runs from the west corner to the south one, z away from the field. */
const ANNEX_TURN = Math.atan2(-54, 47);
function annex(m: Model) {
  m.at(...ANNEX_AT, ANNEX_TURN, () => {
    for (const p of ANNEX) volume(m, p);
    m.box([36, 0, -28], [38, 9, 21.6], WHITE);
    m.box([36, 0, -39.4], [20, 6, 1.4], ORANGE);
    m.box([22, 20.8, -8], [26, 2.2, 9], WHITE);
    m.box([56, 20.8, -8], [20, 2.4, 9], WHITE);
  });
}

/** The track: straights of 86 m between two half circles. */
const MIDDLE: Point = [1275.5, -1218];
const ALONG = Math.atan2(0.811, 0.585);
function lap(t: number, r: number, half = 43): Point {
  const round = Math.PI * r;
  const all = 4 * half + 2 * round;
  let s = (((t % 1) + 1) % 1) * all;
  let p: Point;
  if (s < 2 * half) p = [s - half, -r];
  else if (s < 2 * half + round) {
    s -= 2 * half;
    p = [half + Math.sin(s / r) * r, -Math.cos(s / r) * r];
  } else if (s < 4 * half + round) p = [half - (s - 2 * half - round), r];
  else {
    s -= 4 * half + round;
    p = [-half - Math.sin(s / r) * r, Math.cos(s / r) * r];
  }
  return field(...p);
}
/** From the frame of the field, x along it, to the site. */
const field = (x: number, z: number): Point => {
  const [c, s] = [Math.cos(ALONG), Math.sin(ALONG)];
  return [MIDDLE[0] + x * c + z * s, MIDDLE[1] - x * s + z * c];
};

function sports() {
  return place(MIDDLE, 420, (m) => {
    const loop = (r: number, n = 56) =>
      Array.from({ length: n }, (_, i) => lap(i / n, r));
    area(m, loop(42), 0.05, LAWN);
    area(m, loop(32), 0.09, TURF);
    const lane = (r0: number, r1: number, lift: number, finish: Finish) =>
      m.sheet(
        112,
        1,
        (u, v) => {
          const [x, z] = lap(u, r0 + (r1 - r0) * v);
          return [x, ground(x, z) + lift, z];
        },
        finish,
      );
    lane(32, 38.7, 0.11, TRACK);
    // The straight before the building is wider and runs on at both ends.
    area(
      m,
      [field(-52, -43), field(58, -43), field(58, -35), field(-52, -35)],
      0.12,
      TRACK,
    );
    // Jumping area in the north bend and the long jump.
    area(
      m,
      [
        field(47, -8),
        field(67, -14),
        field(70, 4),
        field(66, 17),
        field(47, 13),
      ],
      0.13,
      RED,
    );
    band(m, [field(44, -27), field(44, 27)], [-0.7, 0.7], 0.14, RED);
    m.fine = true;
    for (let i = 0; i <= 6; i++)
      lane(32.05 + i * 1.1, 32.12 + i * 1.1, 0.145, LINE);
    const line = (a: Point, b: Point) =>
      band(m, [field(...a), field(...b)], [-0.06, 0.06], 0.13, LINE);
    const box = (x0: number, x1: number, z: number) => {
      line([x0, -z], [x0, z]);
      line([x0, -z], [x1, -z]);
      line([x0, z], [x1, z]);
      line([x1, -z], [x1, z]);
    };
    // 8 m of a full pitch lie in the south bend, as in the picture.
    box(-51, 42, 29);
    line([-4.5, -29], [-4.5, 29]);
    box(-51, -35, 19);
    box(26, 42, 19);
    box(-51, -45.5, 9);
    box(36.5, 42, 9);
    const c = field(-4.5, 0);
    band(
      m,
      [...circle(c, 9, 28), circle(c, 9, 28)[0]],
      [-0.06, 0.06],
      0.13,
      LINE,
    );
    for (const x of [-51.3, 42.3])
      stand(m, field(x, 0), ALONG, () => {
        for (const z of [-3.66, 3.66])
          m.box([0, 0, z], [0.12, 2.44, 0.12], LINE);
        m.box([0, 2.44, 0], [0.12, 0.12, 7.4], LINE);
      });
    m.fine = false;
    for (const at of [
      [1211, -1198],
      [1268, -1288],
      [1343, -1257],
      [1277, -1153],
    ] as Point[])
      mast(m, at);
    // Seats of concrete between the walk and the track.
    for (let i = 0; i < 3; i++)
      m.run(
        dense(
          [field(-44, -47.4 - i * 0.9), field(50, -47.4 - i * 0.9)],
          12,
        ).map(([x, z]): Vec => [x, ground(x, z), z]),
        [
          [0.45, 0],
          [0.45, 0.42 * (i + 1)],
          [-0.45, 0.42 * (i + 1)],
          [-0.45, 0],
        ],
        CONCRETE,
      );
    courts(m);
  });
}

function mast(m: Model, at: Point) {
  stand(m, at, Math.atan2(MIDDLE[0] - at[0], MIDDLE[1] - at[1]), () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 17, 0],
      ],
      0.2,
      STEEL,
      6,
      0.1,
    );
    m.box([0, 16.2, 0.2], [3.4, 1.4, 0.3], STEEL);
    for (const x of [-1.2, -0.4, 0.4, 1.2])
      m.box([x, 16.5, 0.4], [0.6, 0.8, 0.1], lamp("#fff4dc", 0.8));
  });
}

/** Tennis and basketball courts at the north-east end of the track. */
function courts(m: Model) {
  area(
    m,
    [
      [1299, -1313],
      [1319, -1330],
      [1356, -1306],
      [1340, -1282],
    ],
    0.08,
    RED,
  );
  area(
    m,
    [
      [1304, -1312],
      [1314, -1321],
      [1321, -1312],
      [1311, -1303],
    ],
    0.12,
    paint("#2f5f42"),
  );
  area(
    m,
    [
      [1318, -1304],
      [1333, -1318],
      [1341, -1310],
      [1327, -1296],
    ],
    0.12,
    paint("#4d9c86"),
  );
  m.fine = true;
  for (const c of [
    [1312.5, -1312],
    [1329.5, -1307],
  ] as Point[])
    band(
      m,
      [...circle(c, 1.8, 16), circle(c, 1.8, 16)[0]],
      [-0.05, 0.05],
      0.15,
      LINE,
    );
  m.fine = false;
}

/** Paving round the buildings, beds, benches and shaded parking. */
function grounds() {
  return place([1240, -1270], 460, (m) => {
    const walk = paved("#b5ad9e", 1.2, 0.6, 0.05);
    area(
      m,
      [spot(-8, 0), spot(152, 0), spot(152, 22), spot(-8, 22)],
      0.07,
      walk,
    );
    area(
      m,
      [
        [1258, -1312],
        [1268, -1328],
        [1290, -1346],
        [1322, -1332],
        [1296, -1310],
        [1278, -1288],
      ],
      0.075,
      walk,
    );
    // Forecourt between the drive and the glass room over the doors.
    area(
      m,
      [
        spot(34, -82),
        spot(60, -79),
        spot(92, -75.5),
        spot(92, -68),
        spot(34, -68),
      ],
      0.08,
      walk,
    );
    area(
      m,
      [spot(-16, -78), spot(-5, -76), spot(-5, 0), spot(-16, 0)],
      0.08,
      LIGHT,
    );
    for (const [u, v, long] of [
      [20, 7, 16],
      [76, 6, 18],
      [96, 7, 14],
      [12, 14, 12],
      [40, 14, 14],
      [72, 15, 16],
    ]) {
      ridge(
        m,
        [spot(u, v), spot(u + long, v)],
        2.4,
        0.7,
        u % 5 ? HEDGE : DARK,
        0.6,
      );
    }
    m.fine = true;
    for (let i = 0; i < 12; i++) {
      const at: Point = [
        1254 + (i % 4) * 9,
        -1334 + Math.floor(i / 4) * 13 + (i % 4) * 4,
      ];
      stand(m, at, TURN, () => {
        m.box([0, 0, 0], [7, 0.5, 1.5], CONCRETE);
        m.box([0, 0.5, 0], [6.6, 0.4, 1.1], HEDGE);
      });
    }
    m.fine = false;
    // Rows of shades on both sides of the lanes that OpenStreetMap has.
    for (const [a, b, wide] of [
      [[1262, -1112], [1324, -1156], 10],
      [[1238.9, -1059.4], [1326.9, -1130.4], 11],
      [[1354, -1343.4], [1378, -1339.8], 9],
      [[1183, -1146.5], [1165, -1158.8], 14],
    ] as [Point, Point, number][])
      shade(m, a, b, wide);
    ridge(
      m,
      [
        [1131, -1213],
        [1168, -1181],
      ],
      0.25,
      0.2,
      KERB,
    );
  });
}

function shade(m: Model, a: Point, b: Point, wide: number) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const rise = (ground(...b) - ground(...a)) / long;
  area(
    m,
    [a, b].flatMap(([x, z], i): Point[] => {
      const n: Point = [
        (-(b[1] - a[1]) / long) * (wide / 2 + 1),
        ((b[0] - a[0]) / long) * (wide / 2 + 1),
      ];
      const one: Point = [x + n[0], z + n[1]];
      const two: Point = [x - n[0], z - n[1]];
      return i ? [two, one] : [one, two];
    }),
    0.09,
    TAR,
  );
  stand(m, mid, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    m.sheet(
      4,
      1,
      (u, v) => [
        (u - 0.5) * long,
        2.8 + rise * (u - 0.5) * long + v * 0.7,
        (0.5 - v) * wide,
      ],
      SOLAR,
      [long, wide],
    );
    m.fine = true;
    const n = Math.round(long / 8);
    for (let i = 0; i <= n; i++) {
      const x = (i / n - 0.5) * (long - 1);
      m.box([x, rise * x - 0.3, 0], [0.22, 3.4, 0.22], STEEL);
    }
    m.fine = false;
  });
}

export function amity() {
  const group = new THREE.Group();
  const name = (u: number, v: number, y: number, back: boolean) => {
    const [x, z] = spot(u, v);
    return {
      text: "AMITY UNIVERSITY DUBAI",
      wide: 39,
      at: [x, LEVEL + y, z] as Vec,
      turn: TURN + (back ? Math.PI : 0),
      color: "#f6f4ee",
    };
  };
  group.add(
    campus(),
    cladding(),
    sports(),
    grounds(),
    signs([name(56, 0.35, 19.4, false), name(67, -68.35, 19.4, true)]),
  );
  return group;
}
