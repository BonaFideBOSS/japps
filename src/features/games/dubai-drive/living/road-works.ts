// The road works of works-plan.ts as models: barriers filled with water, the troughs
// of the underpasses at Trade Centre Street, boards on trailers, cones, pipes and
// stacks. Their lamps blink in flashes.ts.
import { type Finish, type Model, paint, type Vec } from "../landmarks/coat";
import { Faces } from "../landmarks/jlt-kit";
import type { Point } from "../landmarks/kit";
import { cone, Street } from "../landmarks/street-kit";
import { letters } from "../landmarks/street-signs";
import {
  DARK,
  lid,
  net,
  PLY,
  quad,
  RAW,
  RUST,
  TUBE,
  within,
  yard,
} from "./site-kit";
import {
  boxes,
  cabins,
  forms,
  heap,
  lightMast,
  litter,
  steel,
} from "./site-things";
import {
  BOARD_AT,
  BOARDS,
  type Board,
  chevrons,
  inwards,
  lamped,
  MASTS,
  OVAL,
  SAFA,
  STRIP,
  TANK,
  tanks,
} from "./works-plan";

const RED = paint("#c2352b", 0.1);
const WHITE = paint("#e6e4dd", 0.1);
const YELLOW = paint("#e9b820", 0.12);
const CLAY = paint("#9c988d");

/** Barriers of red and white plastic, hooked together, with a lamp on every fourth. */
function barriers(m: Model, line: Point[], closed = true) {
  const [red, white] = [new Faces(), new Faces()];
  const list = tanks(line, closed);
  for (const { at, turn, k } of list)
    m.at(at[0], 0.03, at[1], turn, () => {
      const f = k % 2 ? red : white;
      const [w, low, high] = [TANK / 2 - 0.03, 0.27, 0.1];
      const at_ = (x: number, y: number, z: number): Vec => [x, y, z];
      for (const s of [-1, 1]) {
        // A broad foot, a slope, and a slender top.
        const rows = [
          [0, low],
          [0.22, low * 0.95],
          [0.5, high * 1.25],
          [0.95, high],
        ];
        for (let i = 1; i < rows.length; i++) {
          const [[y0, z0], [y1, z1]] = [rows[i - 1], rows[i]];
          f.quad(
            at_(-w * s, y0, z0 * s),
            at_(w * s, y0, z0 * s),
            at_(w * s, y1, z1 * s),
            at_(-w * s, y1, z1 * s),
          );
        }
      }
      f.quad(
        at_(-w, 0.95, high),
        at_(w, 0.95, high),
        at_(w, 0.95, -high),
        at_(-w, 0.95, -high),
      );
      red.into(m, RED);
      white.into(m, WHITE);
      m.fine = true;
      m.box([TANK / 2, 0.1, 0], [0.09, 0.8, 0.13], k % 2 ? RED : WHITE);
      if (lamped(k)) {
        m.box([0, 0.95, 0], [0.15, 0.13, 0.11], paint("#2a2b2c"));
        m.box([0, 1.08, 0], [0.17, 0.17, 0.07], paint("#c77a16", 0.35));
      }
      m.fine = false;
    });
}

/** Black board with rows of lamps on a yellow trailer with its battery box. */
function board(m: Model, { at, turn, way }: Board) {
  m.at(at[0], 0.05, at[1], turn, () => {
    m.box([0, 0.35, -0.5], [1.5, 0.75, 0.9], YELLOW);
    m.box([0, 0.2, -0.5], [2.5, 0.14, 0.12], DARK);
    for (const s of [-1, 1]) {
      m.box([s * 0.95, 0.05, -0.5], [0.2, 0.6, 0.6], DARK);
      m.box([s * 1.2, 0, 0.1], [0.08, 0.4, 0.08], TUBE);
    }
    for (const s of [-0.45, 0.45])
      m.box([s, 1.1, -0.12], [0.08, 1.2, 0.08], TUBE);
    m.box([0, BOARD_AT - 0.62, 0], [2.5, 1.24, 0.1], paint("#17181a"));
    m.box([0, BOARD_AT + 0.62, 0.02], [2.56, 0.05, 0.16], YELLOW);
    m.box(
      [0, BOARD_AT + 0.75, -0.25],
      [1.1, 0.05, 0.6],
      paint("#1c2733"),
      0,
      -0.4,
    );
    m.fine = true;
    for (const [x, y] of chevrons(way))
      m.box([x, BOARD_AT + y - 0.05, 0.05], [0.1, 0.1, 0.03], paint("#6b4a16"));
    m.fine = false;
  });
}

/** Yellow board of a diversion on two posts. */
function detour(m: Street, [x, z]: Point, turn: number, way: 1 | -1) {
  m.at(x, 0.05, z, turn, () => {
    for (const s of [-0.75, 0.75])
      m.box([s, 0, -0.05], [0.07, 2.7, 0.07], TUBE);
    m.box([0, 1.25, 0], [2, 1.35, 0.04], YELLOW);
    letters(m, "تحويلة", [0, 2.25, 0.025], 0, { color: "#141414", high: 0.3 });
    letters(m, "DETOUR", [0, 1.87, 0.025], 0, { color: "#141414", high: 0.24 });
    const f = new Faces();
    quad(f, [-0.55, 0.55], [1.44, 1.56], 0.024);
    f.quad(
      [way * 0.45, 1.32, 0.0245],
      [way * 0.82, 1.5, 0.0245],
      [way * 0.82, 1.5, 0.0245],
      [way * 0.45, 1.68, 0.0245],
    );
    f.into(m, paint("#141414"));
  });
}

const at: Point = [1210, -2210];
const here = (list: Point[]) =>
  list.map(([x, z]): Point => [x - at[0], z - at[1]]);

/**
 * The underpasses inside the oval, along the lines that OpenStreetMap gives them:
 * concrete troughs whose floors and walls stand, still without road, lamps and tiles.
 * They go on under the lanes that traffic uses now.
 */
const TROUGHS: [line: Point[], half: number][] = [
  [
    [
      [1190.2, -2203.5],
      [1197, -2216],
      [1203, -2227],
      [1208, -2237],
      [1212, -2248],
      [1214.4, -2260],
      [1215.3, -2272],
      [1215, -2284],
      [1214, -2292],
      [1213, -2302],
      [1211, -2312],
    ],
    6.4,
  ],
  [
    [
      [1238.2, -2213],
      [1239, -2221],
      [1240, -2229],
      [1241.6, -2243],
      [1244, -2256],
      [1250, -2273],
      [1253, -2287],
      [1256.6, -2296],
    ],
    4.8,
  ],
];
const DEEP = 6.4;
const THICK = 0.55;
const TOP = 0.5;

/** Points so far to the left of a line, on its way. */
function beside(line: Point[], by: number): Point[] {
  return line.map(([x, z], i) => {
    const [a, b] = [line[Math.max(i - 1, 0)], line[i + 1] ?? line[i]];
    const [u, v] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(u, v);
    return [x + (v / l) * by, z - (u / l) * by];
  });
}

/** Ground that a trough takes, between the middles of its walls. */
const opening = ([line, half]: [Point[], number]) => [
  ...beside(line, half + THICK / 2),
  ...beside(line, -half - THICK / 2).reverse(),
];

function trough(m: Street, [world, half]: [Point[], number]) {
  const line = here(world);
  const [walls, floor, joints, mouths] = [0, 1, 2, 3].map(() => new Faces());
  const up = ([x, z]: Point, y: number): Vec => [x, y, z];
  const n = line.length - 1;
  const [left, right] = [beside(line, half), beside(line, -half)];
  for (let i = 1; i <= n; i++)
    floor.quad(
      up(left[i - 1], -DEEP),
      up(right[i - 1], -DEEP),
      up(right[i], -DEEP),
      up(left[i], -DEEP),
    );
  // Both walls are the same when the line is read backwards.
  for (const way of [line, [...line].reverse()]) {
    const [inner, outer] = [beside(way, half), beside(way, half + THICK)];
    for (let i = 1; i <= n; i++) {
      const [a, b, c, d] = [inner[i - 1], inner[i], outer[i], outer[i - 1]];
      walls.quad(up(a, -DEEP), up(b, -DEEP), up(b, TOP), up(a, TOP));
      walls.quad(up(d, TOP), up(a, TOP), up(b, TOP), up(c, TOP));
      walls.quad(up(c, 0), up(d, 0), up(d, TOP), up(c, TOP));
      const near = beside(way, half - 0.02);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const at_ = (t: number): Point => [
        near[i - 1][0] + (near[i][0] - near[i - 1][0]) * t,
        near[i - 1][1] + (near[i][1] - near[i - 1][1]) * t,
      ];
      const many = Math.max(Math.round(l / 5), 1);
      for (let k = 0; k < many; k++) {
        const [p, q] = [at_(k / many), at_(k / many + 0.05 / l)];
        joints.quad(up(p, -DEEP), up(q, -DEEP), up(q, TOP), up(p, TOP));
      }
      // Bars for the parapet stand along the crown.
      m.fine = true;
      for (let k = 0.5; k < l; k += 0.9)
        m.blade(
          up(
            [
              (a[0] + d[0]) / 2 + ((b[0] - a[0]) * k) / l,
              (a[1] + d[1]) / 2 + ((b[1] - a[1]) * k) / l,
            ],
            TOP,
          ),
          0.035,
          0.75,
          k,
          RUST,
        );
      m.fine = false;
    }
    // The end wall with the dark mouth of the part that is covered already.
    const [p, q] = [inner[n], beside(way, -half)[n]];
    walls.quad(up(p, -DEEP), up(q, -DEEP), up(q, TOP), up(p, TOP));
    const [u, v] = [(q[0] - p[0]) / half / 2, (q[1] - p[1]) / half / 2];
    const on = (s: number, y: number): Vec => [
      p[0] + u * s - v * 0.03,
      y,
      p[1] + v * s + u * 0.03,
    ];
    mouths.quad(
      on(0.5, -DEEP),
      on(half * 2 - 0.5, -DEEP),
      on(half * 2 - 0.5, -0.95),
      on(0.5, -0.95),
    );
  }
  floor.into(m, paint("#a19a8c"));
  walls.into(m, RAW);
  mouths.into(m, paint("#151617"));
  m.fine = true;
  joints.into(m, paint("#817b70"));
  m.fine = false;
}

/** Along the road that crossed here until December, and across it. */
const [U, V] = [0.899, 0.438];
const MIDDLE: Point = [1216, -2257];
const ROAD = -Math.atan2(V, U);
const WIDE = 24;

/**
 * Trade Centre Street over the troughs: a deck with the asphalt of the first
 * diversion, closed since traffic goes round the oval. Pictures from space of 13 and
 * 23 December show it as a dark band.
 */
function deck(m: Street, ring: Point[]) {
  const [[mx, mz]] = here([MIDDLE]);
  const inside = inwards(ring, 3);
  const reach = (s: number) => {
    let t = 0;
    while (t < 90 && within(inside, [mx + U * s * t, mz + V * s * t])) t += 0.5;
    return s * t;
  };
  const [from, to] = [reach(-1), reach(1)];
  const long = to - from;
  m.at(mx, 0, mz, ROAD, () => {
    // Only the part over the troughs is a slab; the rest lies on the ground.
    m.box([2, -0.9, 0], [56, 0.94, WIDE + 1], RAW);
    m.box(
      [(from + to) / 2, 0.045, 0],
      [long, 0.03, WIDE],
      paint("#4c4c4e", 0.04),
    );
    m.fine = true;
    const line = paint("#98968f", 0.05);
    for (const z of [-11.3, -0.35, 0.35, 11.3])
      m.box([(from + to) / 2, 0.076, z], [long, 0.004, 0.14], line);
    for (const z of [-7.6, -3.9, 3.9, 7.6])
      for (let x = from + 2; x < to - 4; x += 9)
        m.box([x + 1.5, 0.076, z], [3, 0.004, 0.13], line);
    for (const z of [-WIDE / 2 - 0.4, WIDE / 2 + 0.4])
      for (const [x, l] of [
        [-4.5, 17],
        [27, 15],
      ])
        for (const y of [0.55, 1.05])
          m.box([x, y, z], [l, 0.05, 0.05], paint("#d9a52b"));
    m.fine = false;
  });
}

/** Shade for those who rest: a green net on posts. */
function shadeNet(m: Street, [x, z]: Point, turn: number) {
  m.at(x, 0.05, z, turn, () => {
    for (const a of [-6, -2, 2, 6])
      for (const b of [-5, 0, 5]) m.box([a, 0, b], [0.09, 3, 0.09], TUBE);
    m.box([0, 3, 0], [12.6, 0.03, 10.6], net("#55a65a", 0.05));
    m.fine = true;
    for (const b of [-3.4, 3.4]) {
      m.box([0, 0.42, b], [9, 0.05, 0.45], PLY);
      m.box([0, 0, b], [8.6, 0.42, 0.06], TUBE);
    }
    m.fine = false;
  });
}

function mustaqbal() {
  const m = new Street(240, 900);
  const ring = here(OVAL);
  const holes = TROUGHS.map((t) => here(opening(t)));
  yard(m, ring, "#b09f82", 5, ...holes);
  for (const each of TROUGHS) trough(m, each);
  deck(m, ring);
  barriers(m, inwards(ring, 1.1));
  const strip = here(STRIP);
  yard(m, strip, "#ae9d82", 9);
  barriers(m, inwards(strip, 1.1));
  for (const each of BOARDS) board(m, { ...each, at: here([each.at])[0] });
  const spot = (x: number, z: number) => here([[x, z]])[0];
  for (const [x, z, t] of [
    [1168.2, -2187, -0.785],
    [1282.5, -2315, 2.356],
  ])
    detour(m, spot(x, z), t, 1);
  cabins(m, spot(1170, -2240), 1.45, 3);
  boxes(m, spot(1266.5, -2281), 1.45, 3, 11);
  shadeNet(m, spot(1198.6, -2285), ROAD);
  litter(m, spot(1181, -2250), 1.02, 4);
  steel(m, spot(1176, -2222), 1.05, 5);
  steel(m, spot(1228, -2221), 1.45, 4);
  forms(m, spot(1226, -2286), 1.45);
  heap(m, spot(1262, -2265), 4.4, 2.1, "#a08c69");
  heap(m, spot(1186, -2303), 4, 1.9, "#a08c69");
  for (const [x, z] of MASTS.slice(0, 3)) lightMast(m, spot(x, z), x);
  // Pipes for the drains along the strip.
  for (let k = 0; k < 6; k++) {
    const [x, z] = spot(1133 + k * 4.6, -2090 - k * 7.9);
    m.at(x, 0.1, z, 1.03, () => {
      const pipe = (side: number, f: Finish) =>
        m.bar(
          [
            [-2.6, 0.45, side],
            [2.6, 0.45, side],
          ],
          0.45,
          f,
          12,
        );
      pipe(0, k % 2 ? CLAY : paint("#1f2123"));
      if (k % 3 === 0) pipe(1, CLAY);
    });
  }
  for (let k = 0; k < 7; k++) {
    const [x, z] = spot(1172 + k * 2.2, -2181 + k * 1.1);
    cone(m, [x, 0.05, z]);
  }
  const group = m.build();
  for (const hole of holes) group.add(lid(hole));
  return group;
}

const SAFA_AT: Point = [-1335, -1405];
function safa() {
  const m = new Street(240, 900);
  const local = (list: Point[]) =>
    list.map(([x, z]): Point => [x - SAFA_AT[0], z - SAFA_AT[1]]);
  const ring = local(SAFA);
  yard(m, ring, "#bda987", 13);
  barriers(m, inwards(ring, 1.1));
  const spot = (x: number, z: number) => local([[x, z]])[0];
  // Along the middle lie what the first foundations need.
  steel(m, spot(-1262, -1361), -0.53, 5);
  steel(m, spot(-1402, -1454), -0.53, 5);
  heap(m, spot(-1228, -1341), 5, 2.3, "#a8926d");
  heap(m, spot(-1436, -1474), 6, 2.8, "#a8926d");
  forms(m, spot(-1290, -1378), -0.53);
  boxes(m, spot(-1466, -1492), 1.05, 3, 21);
  cabins(m, spot(-1494, -1508), 1.05, 2, 1);
  litter(m, spot(-1318, -1396), -0.53, 5);
  for (const [x, z] of MASTS.slice(3)) lightMast(m, spot(x, z), x);
  for (const [x, z, t] of [
    [-1150, -1296, 1.05],
    [-1521, -1520, -2.09],
  ])
    detour(m, spot(x, z), t, 1);
  return m.build();
}

export const roadWorks = [
  { name: "Al Mustaqbal Street, road works", at, build: mustaqbal },
  { name: "Al Safa Street, road works", at: SAFA_AT, build: safa },
];
