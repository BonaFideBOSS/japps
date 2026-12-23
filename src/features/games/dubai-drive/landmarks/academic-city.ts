// What surrounds the park in Dubai International Academic City: the pavements
// of the ring road, the paved roundabout to the east, the avenues between
// them, the sports ground of BITS Pilani and the student homes in the south-east.
import * as THREE from "three";
import {
  every,
  fabric,
  facade,
  grow,
  leaf,
  Model,
  metal,
  oval,
  paint,
  paved,
  rect,
  stone,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

/**
 * Decimetres of ground above the middle of the site, for every node of the
 * terrain from x = -650 eastwards and z = -410 southwards, 50 m apart.
 */
// biome-ignore format: a table of heights
const GROUND = [
  [54,50,43,35,24,12,2,-5,-8,-8,-6,-9,-12,-15,-18,-20,-22,-21,-20,-18,-15,-12,-8,-4,-2,3],
  [42,39,32,22,8,-1,-6,-8,-8,-9,-10,-14,-15,-14,-15,-17,-17,-17,-15,-14,-12,-9,-6,-2,2,8],
  [32,27,17,6,-4,-8,-11,-12,-12,-11,-10,-9,-7,-6,-6,-6,-4,-3,-8,-9,-8,-5,-2,1,6,12],
  [21,12,2,-5,-10,-12,-14,-15,-13,-9,-4,-1,0,0,0,0,0,4,0,-4,-3,1,3,6,12,17],
  [5,-3,-6,-9,-13,-15,-16,-15,-10,-2,0,0,0,0,0,0,0,0,0,1,5,7,9,13,19,24],
  [-4,-10,-12,-14,-17,-15,-12,-9,-3,0,0,0,0,0,0,0,0,0,0,5,10,11,14,19,24,30],
  [-9,-14,-17,-18,-18,-14,-6,-3,0,0,0,0,0,0,0,0,0,0,0,3,9,12,16,21,27,34],
  [-14,-17,-18,-18,-17,-10,-1,-1,0,0,0,0,0,0,0,0,0,0,0,2,7,14,19,24,31,37],
  [-16,-15,-14,-15,-13,-6,-1,-1,0,0,0,0,0,0,0,0,0,0,0,2,9,17,24,29,36,43],
  [-15,-9,-8,-13,-14,-11,-7,-2,0,0,0,0,0,0,0,0,0,0,0,3,12,23,29,35,43,50],
  [-14,-9,-11,-15,-15,-15,-11,-4,0,0,0,0,0,0,0,0,0,0,0,5,18,30,35,44,56,59],
  [-13,-12,-13,-14,-15,-15,-12,-5,-1,0,0,0,0,0,0,0,0,0,1,11,26,34,40,51,64,64],
  [-8,-10,-12,-13,-13,-13,-11,-6,-2,0,0,0,0,0,0,0,0,0,7,21,34,40,45,53,61,63],
  [-3,-8,-11,-11,-10,-9,-8,-5,-2,0,0,0,0,0,0,0,1,7,18,33,42,46,50,57,63,63],
  [-4,-7,-8,-7,-7,-5,-4,-2,1,2,2,1,1,1,2,4,10,20,32,42,46,51,56,67,74,68],
  [-5,-4,-4,-3,-2,-1,0,2,3,6,7,7,7,10,13,17,26,35,42,46,50,54,62,76,85,76],
  [-1,1,2,2,2,2,3,5,7,9,12,14,18,21,26,32,36,40,45,50,53,58,65,74,82,83],
  [4,6,7,7,7,6,7,8,10,13,16,19,23,27,31,35,39,44,49,54,58,63,67,73,80,86],
  [9,12,13,12,11,10,10,12,14,17,20,23,27,31,35,39,43,48,54,59,63,68,72,77,83,90],
  [16,18,19,17,16,15,13,14,17,20,23,27,31,37,41,44,47,52,57,63,67,73,78,83,89,96],
];
const [WEST, NORTH, NODE] = [-650, -410, 50];

/** Height of the terrain in site metres, on the triangles the game draws. */
function ground(x: number, z: number) {
  const u = Math.min(Math.max((x - WEST) / NODE, 0), GROUND[0].length - 1.001);
  const v = Math.min(Math.max((z - NORTH) / NODE, 0), GROUND.length - 1.001);
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const [fx, fz] = [u - i, v - j];
  const [a, b] = [GROUND[j][i], GROUND[j][i + 1]];
  const [c, d] = [GROUND[j + 1][i], GROUND[j + 1][i + 1]];
  const h =
    fx > fz ? a + fx * (b - a) + fz * (d - b) : a + fz * (c - a) + fx * (d - c);
  return h / 10;
}

/**
 * One place with its middle at x, z in site metres. What is drawn into `flat`
 * follows the ground; `level` stands on the height its builder gives it.
 */
function place(
  [x, z]: Point,
  reach: number,
  draw: (flat: Model, level: Model) => void,
) {
  const [flat, level] = [new Model(reach), new Model(reach)];
  draw(flat, level);
  const draped = flat.build();
  draped.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const p = o.geometry.getAttribute("position");
    for (let i = 0; i < p.count; i++)
      p.setY(i, p.getY(i) + ground(x + p.getX(i), z + p.getZ(i)));
  });
  const group = new THREE.Group();
  group.add(...draped.children, ...level.build().children);
  group.position.set(x, 0, z);
  return group;
}

const RAD = Math.PI / 180;
/** Middle of the ring road round the park. */
const RING: Point = [-3.46, 3.49];
const PAVER = paved("#a3957c", 0.4, 0.2);
const PALE = paved("#a7a49b", 0.4, 0.2);
const GREY = paint("#6f7374");
const SLATE = paint("#7f8281");
/** Pavements of the older streets: two shades of warm grey in waves. */
const DUNE = paint("#857d6e");
const RED = paved("#8f4b41", 0.8, 0.4);
const WHITE = paint("#e4e2dc");
const SOIL = stone("#8d7657");
const HEDGE = leaf("#5b7430");
const DARK = leaf("#3f5230");
const RUELLIA = leaf("#5a5f4a");
const KERB = stone("#b6b3aa");

/** Part of a flat ring; `from` and `to` are degrees clockwise from east. */
function sector(
  m: Model,
  [r0, r1]: Point,
  y: number,
  [from, to]: Point,
  finish: Parameters<Model["sheet"]>[3],
  [cx, cz]: Point = [0, 0],
) {
  const long = Math.abs(to - from) * RAD * ((r0 + r1) / 2);
  m.sheet(
    Math.max(Math.ceil(long / 7), 1),
    1,
    (u, v) => {
      const a = (from + (to - from) * u) * RAD;
      const r = r0 + (r1 - r0) * v;
      return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
    },
    finish,
    [long, r1 - r0],
  );
}

/** Clipped hedge `long` by `wide` metres, soft at its upper edge. */
function hedge(
  m: Model,
  [x, y, z]: Vec,
  [long, high, wide]: Vec,
  turn: number,
  finish = HEDGE,
) {
  const p = rect(long, wide, turn).map(([u, v]): Point => [x + u, z + v]);
  m.tower(
    [
      { y, p },
      { y: y + high * 0.8, p: grow(p, 0.05) },
      { y: y + high, p: grow(p, -0.18) },
    ],
    finish,
    finish,
  );
}

/** Rows of grey and white blocks that run in waves across a round pavement. */
function waves(
  m: Model,
  [r0, r1]: Point,
  y: number,
  [from, to]: Point,
  [cx, cz]: Point = [0, 0],
  shades = [SLATE, GREY],
) {
  const step = 0.92 / r0 / RAD;
  const parts = Math.max(Math.round((r1 - r0) / 0.9), 2);
  every(from + step, to - step, step).forEach((a, k) => {
    const wide = (k % 2 ? 0.42 : 0.5) * step;
    m.sheet(
      1,
      parts,
      (u, v) => {
        const r = r0 + (r1 - r0) * v;
        const sway = (Math.round(v * parts) % 2) * 0.32 * step;
        const t = (a + sway + (u - 0.5) * wide) * RAD;
        return [cx + Math.cos(t) * r, y, cz + Math.sin(t) * r];
      },
      shades[k % shades.length],
    );
  });
}

/**
 * The park's side of the ring road: from the kerb inwards a verge with clipped
 * hedges, a red cycle track and a pavement laid in waves.
 */
function frontage([from, to]: Point) {
  const mid = ((from + to) / 2) * RAD;
  const at: Point = [
    RING[0] + Math.cos(mid) * 208,
    RING[1] + Math.sin(mid) * 208,
  ];
  const c: Point = [RING[0] - at[0], RING[1] - at[1]];
  return place(at, 260, (m) => {
    const span: Point = [from, to];
    sector(m, [210.3, 212.7], 0.225, span, SOIL, c);
    sector(m, [207.4, 210.3], 0.235, span, RED, c);
    sector(m, [203.6, 207.4], 0.235, span, PALE, c);
    const spot = (a: number, r: number): Point => [
      c[0] + Math.cos(a * RAD) * r,
      c[1] + Math.sin(a * RAD) * r,
    ];
    const step = 8.2 / 211.5 / RAD;
    every(from + step / 2, to - step / 2, step).forEach((a, k) => {
      const [x, z] = spot(a, 211.5);
      const size: Vec = k % 2 ? [7.4, 0.62, 1.7] : [7.9, 0.5, 2];
      hedge(m, [x, 0.2, z], size, (90 - a) * RAD, k % 2 ? RUELLIA : HEDGE);
    });
    m.fine = true;
    sector(m, [208.8, 208.95], 0.255, span, WHITE, c);
    waves(m, [203.6, 207.4], 0.258, span, c);
    // Arrows on the cycle track, one lane each way.
    every(from + 5, to - 5, 11).forEach((a) => {
      for (const way of [-1, 1])
        for (const lag of [0, 0.5]) {
          const r = 208.87 + way * 0.72;
          const along = (u: number) =>
            a + (way * (1.5 + lag - Math.abs(u - 0.5) * 1.1)) / r / RAD;
          m.sheet(
            2,
            1,
            (u, v) => {
              const [x, z] = spot(
                along(u) - (way * v * 0.22) / r / RAD,
                r + (u - 0.5) * 0.9,
              );
              return [x, 0.258, z];
            },
            WHITE,
          );
        }
    });
  });
}

/** Hedges and planted verge on the outer side of the ring road. */
function outerVerge([from, to]: Point) {
  const mid = ((from + to) / 2) * RAD;
  const at: Point = [
    RING[0] + Math.cos(mid) * 226,
    RING[1] + Math.sin(mid) * 226,
  ];
  const c: Point = [RING[0] - at[0], RING[1] - at[1]];
  return place(at, 260, (m) => {
    sector(m, [221.5, 223.9], 0.225, [from, to], SOIL, c);
    const step = 8.6 / 225 / RAD;
    every(from + step / 2, to - step / 2, step).forEach((a, k) => {
      const [u, v] = [Math.cos(a * RAD), Math.sin(a * RAD)];
      const turn = (90 - a) * RAD;
      hedge(
        m,
        [c[0] + u * 222.7, 0.2, c[1] + v * 222.7],
        [k % 3 ? 7.8 : 5, 0.5, 1.7],
        turn,
        k % 2 ? DARK : HEDGE,
      );
      hedge(
        m,
        [c[0] + u * 228.4, 0, c[1] + v * 228.4],
        [8.75, 1.5, 2.2],
        turn,
        DARK,
      );
    });
  });
}

/** The roundabout east of the park and the kerbs of its three streets. */
const ROUND: Point = [385.8, -103.4];
/** Outer kerbs of the streets, from the roundabout outwards, site metres. */
const MOUTHS: Record<string, Point[]> = {
  westNorth: [
    [364, -124],
    [357, -112],
    [349, -105.5],
    [338, -101.8],
    [300, -94.6],
  ],
  westSouth: [
    [370, -80],
    [357, -87.2],
    [349, -88.8],
    [338, -88.2],
    [300, -80.8],
  ],
  eastNorth: [
    [398, -127],
    [408, -124],
    [418, -123.4],
    [427, -124.2],
    [480, -134],
  ],
  eastSouth: [
    [406, -84],
    [416, -96],
    [430, -99.7],
    [440, -101.4],
    [480, -108.6],
  ],
  southWest: [
    [366, -79],
    [375, -73.6],
    [378.6, -66],
    [380.4, -56],
    [382.8, -40],
  ],
  southEast: [
    [403, -86],
    [403, -76],
    [403.6, -66],
    [404.4, -56],
    [406.2, -36],
  ],
};

/** Degrees at which a kerb line crosses the circle of radius r. */
function meets(line: Point[], r: number) {
  const q = line.map(([x, z]): Point => [x - ROUND[0], z - ROUND[1]]);
  for (let i = 1; i < q.length; i++) {
    const [a, b] = [Math.hypot(...q[i - 1]), Math.hypot(...q[i])];
    if (a <= r && b >= r) {
      const t = (r - a) / (b - a);
      const x = q[i - 1][0] + (q[i][0] - q[i - 1][0]) * t;
      const z = q[i - 1][1] + (q[i][1] - q[i - 1][1]) * t;
      return Math.atan2(z, x) / RAD;
    }
  }
  return Math.atan2(q[0][1], q[0][0]) / RAD;
}

/** The three stretches of a ring between the streets, a little off the kerbs. */
function stretches(r: number, gap = 0.4): Point[] {
  const g = gap / r / RAD;
  const at = (name: string) => meets(MOUTHS[name], r);
  return [
    [((at("westNorth") - 360) % 360) + g, at("eastNorth") - g],
    [at("eastSouth") + g, at("southEast") - g],
    [at("southWest") + g, at("westSouth") - g],
  ].map(([a, b]): Point => [a, Math.max(a, b)]);
}

function roundabout() {
  return place(ROUND, 260, (m) => {
    // Hedges wind out of the middle over pale blocks.
    m.plate({ y: 0.26, p: oval(15.7, 15.7, 40) }, PAVER);
    m.plate({ y: 0.3, p: oval(2.1, 2.1, 14) }, PALE);
    for (const start of [185, 15]) {
      const arm = every(0, 1, 1 / 18).map((s): Vec => {
        const a = (start + s * 235) * RAD;
        const r = 4.4 + 10 * Math.max(1 - s, 0) ** 2.6;
        return [Math.cos(a) * r, 0.2, Math.sin(a) * r];
      });
      m.run(
        arm,
        [
          [0.62, 0],
          [0.66, 0.75],
          [0.45, 0.95],
          [-0.45, 0.95],
          [-0.66, 0.75],
          [-0.62, 0],
        ],
        DARK,
      );
    }
    sector(m, [15.2, 15.7], 0.32, [0, 360], KERB);
    const rings: [Point, number, Parameters<Model["sheet"]>[3]][] = [
      [[27.6, 30.6], 0.23, SOIL],
      [[30.6, 35.8], 0.24, PAVER],
      [[35.8, 36.9], 0.23, SOIL],
      [[36.9, 41.2], 0.24, PAVER],
      [[41.2, 42.3], 0.23, SOIL],
      [[42.3, 48.4], 0.24, PALE],
    ];
    for (const [[r0, r1], y, finish] of rings)
      for (const k of [0, 1, 2]) {
        const [a, b] = [stretches(r0)[k], stretches(r1)[k]];
        const long = Math.max(a[1] - a[0], b[1] - b[0]) * RAD * r0;
        if (long < 1) continue;
        m.sheet(
          Math.ceil(long / 5),
          1,
          (u, v) => {
            const r = r0 + (r1 - r0) * v;
            const from = a[0] + (b[0] - a[0]) * v;
            const to = a[1] + (b[1] - a[1]) * v;
            const t = (from + (to - from) * u) * RAD;
            return [Math.cos(t) * r, y, Math.sin(t) * r];
          },
          finish,
          [long, r1 - r0],
        );
      }
    const rows: [number, number, number, typeof HEDGE][] = [
      [29.1, 2.3, 0.7, DARK],
      [36.35, 0.9, 0.6, HEDGE],
      [41.75, 0.9, 0.6, DARK],
    ];
    for (const [r, wide, high, finish] of rows)
      for (const [from, to] of stretches(r, 1.6)) {
        const n = Math.ceil(((to - from) * RAD * r) / 5.5);
        for (let i = 0; i < n; i++) {
          const a = from + ((to - from) * (i + 0.5)) / n;
          const [x, z] = [Math.cos(a * RAD) * r, Math.sin(a * RAD) * r];
          const long = ((to - from) / n) * RAD * (r + wide / 2);
          hedge(m, [x, 0.2, z], [long, high, wide], (90 - a) * RAD, finish);
        }
      }
    m.fine = true;
    for (const [a, b] of stretches(45.4, 1))
      waves(m, [43, 47.8], 0.262, [a, b], [0, 0], [DUNE]);
  });
}

/** Strips beside a street, metres to the right of its line. */
type Strip = [
  from: number,
  to: number,
  finish: Parameters<Model["sheet"]>[3],
  /** Height of a hedge; a paved strip without. */
  high?: number,
  /** Length of a hedge and of the gap behind it. */
  beat?: Point,
];

/** Hedges and bands of pale blocks along a street. */
function avenue(
  line: Point[],
  strips: Strip[],
  /** Metres along the line at which a footpath crosses the beds. */
  paths: number[] = [],
) {
  const mid = line.reduce(
    ([a, b], [x, z]): Point => [a + x / line.length, b + z / line.length],
    [0, 0],
  );
  return place(mid, 240, (m) => {
    const p = line.map(([x, z]): Point => [x - mid[0], z - mid[1]]);
    const step = p.map((q, i) =>
      i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0,
    );
    const total = step.reduce((a, b) => a + b);
    /** Point `s` metres along the line and `off` to its right. */
    const at = (s: number, off: number): [number, number, number] => {
      let i = 1;
      let left = s;
      while (i < p.length - 1 && left > step[i]) left -= step[i++];
      const [dx, dz] = [
        (p[i][0] - p[i - 1][0]) / step[i],
        (p[i][1] - p[i - 1][1]) / step[i],
      ];
      return [
        p[i - 1][0] + dx * left - dz * off,
        p[i - 1][1] + dz * left + dx * off,
        Math.atan2(-dz, dx),
      ];
    };
    for (const [from, to, finish, high, beat = [6, 0]] of strips) {
      if (!high) {
        m.sheet(
          Math.ceil(total / 8),
          1,
          (u, v) => {
            const [x, z] = at(u * total, from + (to - from) * v);
            return [x, 0.235, z];
          },
          finish,
          [total, to - from],
        );
        if (finish !== PALE) continue;
        m.fine = true;
        const parts = Math.max(Math.round((to - from) / 1.2), 2);
        for (const s of every(0.6, total - 0.6, 1.1))
          m.sheet(
            1,
            parts,
            (u, v) => {
              const sway = (Math.round(v * parts) % 2) * 0.35;
              const [x, z] = at(
                s + sway + (u - 0.5) * 0.5,
                from + (to - from) * v,
              );
              return [x, 0.258, z];
            },
            DUNE,
          );
        m.fine = false;
        continue;
      }
      const n = Math.max(
        Math.round((total + beat[1]) / (beat[0] + beat[1])),
        1,
      );
      const long = (total + beat[1]) / n - beat[1];
      for (let i = 0; i < n; i++) {
        const s = i * (long + beat[1]) + long / 2;
        if (paths.some((q) => Math.abs(q - s) < long / 2 + 1.4)) continue;
        const [x, z, turn] = at(s, (from + to) / 2);
        hedge(m, [x, 0.18, z], [long, high, to - from], turn, finish);
      }
    }
  });
}

/** The 300 m track of BITS Pilani with its cricket and football field. */
function sportsGround() {
  const LINE = paint("#dedbd2");
  const TURF = paint("#4b5f33");
  const half = 40;
  /** Outline `r` metres round the two ends of the field. */
  const lap = (t: number, r: number): Point => {
    const round = Math.PI * r;
    const all = 4 * half + 2 * round;
    let s = (((t % 1) + 1) % 1) * all;
    if (s < 2 * half) return [s - half, -r];
    s -= 2 * half;
    if (s < round) return [half + Math.sin(s / r) * r, -Math.cos(s / r) * r];
    s -= round;
    if (s < 2 * half) return [half - s, r];
    s -= 2 * half;
    return [-half - Math.sin(s / r) * r, Math.cos(s / r) * r];
  };
  return place([-479.7, 81.5], 420, (m, level) => {
    m.at(0, 0, 0, 40.3 * RAD, () => {
      m.sheet(
        72,
        5,
        (u, v) => {
          const [x, z] = lap(u, 25.4);
          const [cx, k] = [Math.min(Math.max(x, -half), half), 1 - v];
          return [cx + (x - cx) * k, 0.08, z * k];
        },
        TURF,
      );
      m.sheet(
        96,
        2,
        (u, v) => {
          const [x, z] = lap(u, 25.4 + v * 6.4);
          return [x, 0.1, z];
        },
        paved("#a9664c", 6, 3),
      );
      // The straight for sprints is wider and runs on at both ends.
      m.sheet(
        12,
        1,
        (u, v) => [-47 + u * 94, 0.12, 26.6 + v * 7.8],
        paved("#a35a4e", 6, 3),
      );
      m.sheet(
        10,
        1,
        (u, v) => [-8 + u * 58, 0.09, 34.4 + v * 4.6],
        paved("#a88374", 0.4, 0.2),
      );
      // Cricket pitch, a few degrees off the axis of the field.
      m.at(0, 0, 0, -3.5 * RAD, () => {
        m.sheet(
          4,
          1,
          (u, v) => [-15 + u * 30, 0.11, -1.6 + v * 3.2],
          stone("#b49b74"),
        );
      });
      m.fine = true;
      for (let i = 0; i <= 5; i++)
        m.sheet(
          64,
          1,
          (u, v) => {
            const [x, z] = lap(u, 25.5 + i * 1.22 + v * 0.07);
            return [x, 0.135, z];
          },
          LINE,
        );
      for (let i = 0; i <= 6; i++)
        m.sheet(
          12,
          1,
          (u, v) => [-46 + u * 90, 0.14, 26.8 + i * 1.22 + v * 0.07],
          LINE,
        );
      // Football pitch across the outfield.
      const line = (x: number, z: number, w: number, d: number) =>
        m.sheet(
          Math.ceil(w / 8),
          Math.ceil(d / 8),
          (u, v) => [x + (u - 0.5) * w, 0.1, z + (v - 0.5) * d],
          LINE,
        );
      for (const s of [-1, 1]) {
        line(0, s * 21, 92, 0.1);
        line(s * 46, 0, 0.1, 42);
        line(s * 33, 0, 0.1, 30);
        line(s * 39.5, 15, 13, 0.1);
        line(s * 39.5, -15, 13, 0.1);
      }
      line(0, 0, 0.1, 42);
      m.fine = false;
    });
    const c = [Math.cos(40.3 * RAD), Math.sin(40.3 * RAD)];
    level.fine = true;
    for (const s of [-1, 1]) {
      const [x, z] = [s * 46.2 * c[0], -s * 46.2 * c[1]];
      const y = ground(-479.7 + x, 81.5 + z);
      level.at(x, y, z, 40.3 * RAD, () => {
        const post = 0.06;
        level.bar(
          [
            [0, 0, -3.66],
            [0, 2.44, -3.66],
            [0, 2.44, 3.66],
            [0, 0, 3.66],
          ],
          post,
          WHITE,
        );
      });
    }
  });
}

/** Red hard courts of BITS Pilani with green playing fields on them. */
function hardCourts() {
  return place([-419.4, -57.1], 320, (m, level) => {
    const LINE = paint("#dedbd2");
    m.at(0, 0, 0, 38.2 * RAD, () => {
      m.sheet(
        10,
        2,
        (u, v) => [-35 + u * 70, 0.1, -6.5 + v * 13],
        paint("#9c4c43"),
      );
      for (const x of [-22, 14])
        m.sheet(
          3,
          1,
          (u, v) => [x - 9 + u * 18, 0.12, -1 + v * 7],
          paint("#5c7a50"),
        );
      m.fine = true;
      for (const x of [-22, 14]) {
        for (const z of [-5, 5])
          m.sheet(3, 1, (u, v) => [x - 11 + u * 22, 0.14, z + v * 0.08], LINE);
        for (const u0 of [-11, 0, 11])
          m.sheet(1, 2, (u, v) => [x + u0 + u * 0.08, 0.14, -5 + v * 10], LINE);
      }
      m.fine = false;
    });
    // Mesh fence.
    level.fine = true;
    const [c, s] = [Math.cos(38.2 * RAD), Math.sin(38.2 * RAD)];
    const spot = (x: number, z: number, y: number): Vec => {
      const [u, v] = [x * c + z * s, z * c - x * s];
      return [u, y + ground(u - 419.4, v - 57.1), v];
    };
    const STEEL = metal("#5f6a62");
    const corners: Point[] = [
      [-35, -6.8],
      [35, -6.8],
      [35, 6.8],
      [-35, 6.8],
    ];
    corners.forEach(([x, z], i) => {
      const [u, v] = corners[(i + 1) % 4];
      const n = Math.round(Math.hypot(u - x, v - z) / 6.9);
      for (let k = 0; k < n; k++) {
        const t = k / n;
        const p: Point = [x + (u - x) * t, z + (v - z) * t];
        level.bar([spot(...p, 0), spot(...p, 3)], 0.04, STEEL, 4);
      }
      for (const y of [0.4, 1.7, 3])
        level.bar([spot(x, z, y), spot(u, v, y)], 0.025, STEEL, 4);
    });
  });
}

/** Solar panels and tiled towers on the roofs of BITS Pilani. */
function collegeRoofs() {
  const at: Point = [-335, -45];
  /** Height to the roof, as told to the map in facts/academic-city.json. */
  const HIGH = 17;
  const PANEL = metal("#1d2430");
  const WALL = paint("#d9bd9c");
  const TILES = paint("#a5563c");
  const TRIM = paint("#b9694c");
  // Westernmost and easternmost x, northernmost z, rows, corners of the house.
  const arrays: [number, number, number, number, Point[]][] = [
    [
      -308.5,
      -279.5,
      -115.5,
      5,
      [
        [-273.5, -114.7],
        [-276.4, -80],
      ],
    ],
    [
      -325,
      -300.5,
      -95.8,
      2,
      [
        [-273.5, -114.7],
        [-276.4, -80],
      ],
    ],
    [
      -326.5,
      -296,
      -75.5,
      4,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
    [
      -316,
      -288.5,
      -38.5,
      5,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
    [
      -388,
      -367.5,
      -29,
      8,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
    [
      -349,
      -321.5,
      -17,
      7,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
  ];
  const towers: [Point, number, Point[]][] = [
    [
      [-288, -90],
      7,
      [
        [-273.5, -114.7],
        [-276.4, -80],
      ],
    ],
    [
      [-291.5, -57],
      9,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
    [
      [-356, -58],
      7.4,
      [
        [-334.3, -78.7],
        [-345, -32.4],
      ],
    ],
    [
      [-363, 5],
      8.4,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
    [
      [-352.5, 13.5],
      6,
      [
        [-280, -76.5],
        [-300, 0],
      ],
    ],
  ];
  const roof = (corners: Point[]) =>
    HIGH + Math.max(...corners.map((p) => ground(...p)));
  return place(at, 380, (_, level) => {
    const turn = -4.7 * RAD;
    for (const [x0, x1, z0, rows, corners] of arrays) {
      const y = roof(corners);
      for (let k = 0; k < rows; k++) {
        const x = (x0 + x1) / 2 + k * 0.33;
        const slip = (k * 7) % 3 ? 0 : 1.6;
        level.box(
          [x - at[0] + slip, y + 1.3, z0 + k * 4 + 1.6 - at[1]],
          [x1 - x0 - slip * 2, 0.12, 3.1],
          PANEL,
          turn,
          0.17,
        );
      }
    }
    for (const [[x, z], wide, corners] of towers) {
      const y = roof(corners);
      const p = rect(wide, wide, turn).map(
        ([u, v]): Point => [x + u - at[0], z + v - at[1]],
      );
      level.tower(
        [
          { y: y - 0.5, p },
          { y: y + 4.2, p },
        ],
        WALL,
        null,
      );
      level.tower(
        [
          { y: y + 4.2, p: grow(p, 0.15) },
          { y: y + 4.7, p: grow(p, 0.7) },
          { y: y + 4.9, p: grow(p, 0.7) },
          { y: y + 6.3, p: grow(p, -wide * 0.42) },
        ],
        TILES,
        TILES,
      );
      // Blind arches on every side.
      level.fine = true;
      for (let s = 0; s < 4; s++) {
        const a = turn + (s * Math.PI) / 2;
        const reach = wide / 2 + 0.04;
        for (const q of [-0.26, 0, 0.26])
          level.box(
            [
              x - at[0] + Math.sin(a) * reach + Math.cos(a) * q * wide,
              y + 0.9,
              z - at[1] + Math.cos(a) * reach - Math.sin(a) * q * wide,
            ],
            [wide * 0.18, 2.5, 0.08],
            TRIM,
            a,
          );
      }
      level.fine = false;
    }
  });
}

/** One wing of KSK Homes: start and direction of its middle, and its length. */
const WINGS: [Point, number, number][] = [
  [[409, 158], 16.5, 71],
  [[399.5, 180.8], 20.5, 70],
  [[387, 201], 25, 73],
  [[378, 222.2], 28.5, 71],
];

/** Four long wings of student rooms side by side, joined by low halls. */
function studentHomes() {
  const at: Point = [426, 200];
  const WALL = facade("#ded8cc", "#2f4658", {
    pane: 2.9,
    storey: 3.3,
    band: 0.52,
    pier: 0.62,
    depth: 0.15,
  });
  const GLASS = facade("#e6e3dc", "#2c5a74", {
    pane: 2.2,
    storey: 3.3,
    band: 0.32,
    pier: 0.05,
    depth: 0.12,
  });
  const LOBBY = facade("#b9b4a8", "#2c5a74", {
    pane: 1.6,
    storey: 4.05,
    band: 0.06,
    pier: 0.05,
    depth: 0.1,
  });
  const HALL = facade("#e6e3dc", "#27465a", {
    pane: 4,
    storey: 5.4,
    band: 0.3,
    pier: 0.16,
    depth: 0.2,
  });
  const ROOF = stone("#bdb7aa");
  const PLANT = metal("#a9acab");
  const HIGH = 25.4;
  const DEEP = 6.4;
  return place(at, 420, (m, level) => {
    const local = ([x, z]: Point): Point => [x - at[0], z - at[1]];
    m.sheet(
      14,
      18,
      (u, v) => {
        // The plot between the street and the desert, wider in the south.
        const a: Point = [399 - 43 * v - 6 * v * (1 - v), 130 + 112 * v];
        const b: Point = [491 - 42 * v, 163 + 117 * v];
        const [x, z] = local([
          a[0] + (b[0] - a[0]) * u,
          a[1] + (b[1] - a[1]) * u,
        ]);
        return [x, 0.03, z];
      },
      paved("#a8a49a", 0.6, 0.3),
    );
    WINGS.forEach(([start, slope, long], k) => {
      const [x, z] = local(start);
      const y = Math.min(
        ground(...start),
        ground(start[0] + long * 0.9, start[1] + long * Math.sin(slope * RAD)),
      );
      level.at(x, y, z, -slope * RAD, () => {
        // Two halves, the second set back by three metres.
        const step = long * 0.52;
        const body: Point[] = [
          [0, -DEEP],
          [step, -DEEP],
          [step, -DEEP - 2.6],
          [long, -DEEP - 2.6],
          [long, DEEP - 2.6],
          [step, DEEP - 2.6],
          [step, DEEP],
          [0, DEEP],
        ];
        level.solid(body, -1.5, HIGH, WALL, ROOF);
        level.tower(
          [
            { y: HIGH - 0.02, p: grow(body, 0.12) },
            { y: HIGH + 1.1, p: grow(body, 0.12) },
            { y: HIGH + 1.1, p: grow(body, -0.2) },
            { y: HIGH, p: grow(body, -0.2) },
          ],
          paint("#e4e0d6"),
          null,
        );
        // Blue glass wraps the end towards the street, parted by a white band.
        const nose: Point[] = [
          [-1.4, -DEEP + 1.2],
          [5.2, -DEEP - 0.35],
          [5.2, DEEP + 0.35],
          [-1.4, DEEP - 1.2],
        ];
        level.tower(
          [
            { y: -1.5, p: nose },
            { y: 6.6, p: nose },
          ],
          LOBBY,
          null,
        );
        level.tower(
          [
            { y: 6.6, p: grow(nose, 0.1) },
            { y: 8.6, p: grow(nose, 0.1) },
          ],
          paint("#e4e0d6"),
          ROOF,
        );
        level.solid(nose, 8.6, HIGH + 0.5, GLASS, ROOF);
        for (const px of every(12, long - 8, 13))
          level.box(
            [px, HIGH, px > step ? -3.4 : -0.8],
            [5.5, 1.7, 3.4],
            PLANT,
          );
        level.box([step - 3, HIGH, 1.5], [5, 3.4, 4.5], paint("#d9d4c8"));
        // Orange, white and grey panels between the windows of the north side.
        const n = Math.floor((long - 8) / 1.45);
        for (let i = 0; i < n; i++)
          for (let f = 1; f < 7; f++) {
            const h = Math.sin(i * 12.9898 + f * 78.233 + k * 4.1) * 43758.5453;
            const roll = h - Math.floor(h);
            if (roll > 0.5 || i % 2 === 0) continue;
            const px = 6.4 + i * 1.45;
            const pz = (px > step ? -DEEP - 2.6 : -DEEP) - 0.05;
            const high = roll < 0.2 ? 2.6 : 1.9;
            level.sheet(
              1,
              1,
              (u, v) => [px + u * 1.1, f * 3.3 + 0.2 + v * high, pz],
              paint(roll < 0.4 ? "#d9772b" : "#a3a19b"),
            );
          }
      });
      if (k === 3) return;
      // Low hall between two wings.
      const [next, , far] = WINGS[k + 1];
      const [t, a] = [0.56, slope * RAD];
      const p: Point = [
        start[0] + Math.cos(a) * long * t,
        start[1] + Math.sin(a) * long * t,
      ];
      const b = WINGS[k + 1][1] * RAD;
      const q: Point = [
        next[0] + Math.cos(b) * far * t,
        next[1] + Math.sin(b) * far * t,
      ];
      const [mx, mz] = local([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
      level.at(mx, ground(mx + at[0], mz + at[1]), mz, -(a + b) / 2, () => {
        level.solid(rect(17, 14), -1, 5.6, HALL, stone("#c9bfa9"));
      });
    });
    // Pool on the terrace between the second and the third wing.
    m.at(462.5 - at[0], 0, 221 - at[1], -24 * RAD, () => {
      m.sheet(
        2,
        2,
        (u, v) => [-8 + u * 16, 0.12, -7 + v * 14],
        paved("#b7a994", 0.8, 0.8),
      );
      m.sheet(2, 1, (u, v) => [-5.8 + u * 11.6, 0.15, -3.6 + v * 7.2], WHITE);
      m.sheet(
        2,
        1,
        (u, v) => [-5.4 + u * 10.8, 0.18, -3.2 + v * 6.4],
        paint("#2f8fc0", 0.4),
      );
    });
  });
}

/** Rows of white shade roofs over the car park of Manipal. */
function shadedParking() {
  const at: Point = [258, -188];
  const rows: [Point, Point, number][] = [
    [[262.9, -217.7], [289.2, -184.8], 10],
    [[251.6, -206.4], [279.8, -172.6], 10],
    [[239.4, -195.2], [267.6, -160.4], 10],
    [[228.1, -182.9], [257.2, -148.2], 10],
    [[217.8, -169.8], [246.9, -136], 10],
    [[210.2, -181.1], [260, -231.8], 5.6],
  ];
  return place(at, 300, (m, level) => {
    const ROOF = fabric("#e7e3da", 0.1);
    const POST = metal("#d8d5cc");
    for (const [a, b, wide] of rows) {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
      const [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const y = ground(x, z);
      const n = Math.round(long / 5.4);
      level.at(x - at[0], y, z - at[1], turn, () => {
        level.sheet(
          n * 2,
          2,
          (u, v) => [
            (u - 0.5) * long,
            2.75 +
              0.35 * Math.sin(v * Math.PI) -
              0.12 * (Math.round(u * n * 2) % 2),
            (v - 0.5) * wide,
          ],
          ROOF,
        );
        level.fine = true;
        for (let i = 0; i <= n; i++) {
          const px = (i / n - 0.5) * long;
          level.bar(
            [
              [px, -0.3, 0],
              [px, 2.9, 0],
            ],
            0.08,
            POST,
            5,
          );
          level.bar(
            [
              [px, 2.68, -wide / 2],
              [px, 2.98, 0],
              [px, 2.68, wide / 2],
            ],
            0.05,
            POST,
            4,
          );
        }
        level.fine = false;
      });
    }
    void m;
  });
}

/** Middle of the street from the ring road to the roundabout. */
const EAST_LINK: Point[] = [
  [228, -73.4],
  [286, -84.6],
  [337, -94.6],
];
/** Middle of the street from the ring road to the south-west. */
const SOUTH_LINK: Point[] = [
  [-134.5, 208.5],
  [-143.4, 227.9],
  [-154.1, 251.6],
  [-172, 291.5],
];
/** West and east carriageway of the street south of the roundabout. */
const SOUTH_STREET_WEST: Point[] = [
  [385.9, -54.7],
  [389.3, -26],
  [390.3, 5.2],
  [388.9, 36.5],
  [384.9, 67.5],
  [378.6, 98.2],
  [366.9, 136.1],
  [348.1, 180.2],
  [324, 221.7],
  [295.1, 260.1],
  [250.7, 303.8],
  [226, 323.2],
];
const SOUTH_STREET_EAST: Point[] = [
  [399.4, -56.1],
  [402.2, -24.7],
  [403.8, -2.5],
  [402.5, 37.1],
  [397.2, 76.3],
  [387.8, 114.8],
  [373.9, 154.6],
  [357, 191],
];
const SOUTH_STREET_LAST: Point[] = [
  [326, 241.5],
  [303.8, 269.5],
  [270.1, 303.8],
  [240, 328.2],
];
/** Medians south and east of the roundabout, and the streets beside them. */
const SOUTH_MEDIAN: Point[] = [
  [391.8, -66],
  [392.8, -55.4],
  [395.9, -25.3],
  [397, 1.4],
  [395.7, 36.8],
  [391, 71.9],
  [383.2, 106.5],
  [370, 145.4],
  [352.5, 183.5],
  [330, 221.6],
  [303, 257.8],
  [260.4, 303.8],
  [238, 322],
];
const EAST_MEDIAN: Point[] = [
  [420, -110.8],
  [430, -112],
  [480, -121.2],
  [524, -129.2],
];
const EAST_STREET_NORTH: Point[] = [
  [432, -120],
  [480, -128.8],
  [508, -133.9],
];
const EAST_STREET_SOUTH: Point[] = [
  [432, -105],
  [480, -113.4],
  [560, -127.4],
];
const BED: Point = [13.4, 2.4];

export function academicCity() {
  const group = new THREE.Group();
  for (const span of [
    [-21, -2.4],
    [0.8, 25],
    [25, 50.2],
    [54.3, 78],
    [78, 102],
    [104.8, 124.5],
  ] as Point[])
    group.add(frontage(span));
  for (const span of [
    [-9, 20],
    [20, 50.5],
    [55.5, 85],
    [85, 114],
    [129, 159],
    [175, 205],
    [208, 242],
    [246, 284],
    [305, 327],
  ] as Point[])
    group.add(outerVerge(span));
  group.add(
    roundabout(),
    avenue(EAST_LINK, [
      // North of the street: hedges between bands of pale blocks.
      [-10.4, -7.2, PAVER],
      [-11.4, -10.4, HEDGE, 0.5, BED],
      [-14.2, -11.4, PAVER],
      [-17, -15.6, PAVER],
      [-15.6, -14.2, DARK, 0.6, BED],
      [-20.2, -18.2, PAVER],
      [-18.2, -17, HEDGE, 0.6, BED],
      [-21.4, -20.2, DARK, 0.6, [10, 1.6]],
      [-23.4, -21.4, PALE],
      [-27.5, -25, DARK, 1.7, [7.9, 0]],
      [7.2, 9.8, PAVER],
      [9.8, 10.9, HEDGE, 0.5, [22, 2.4]],
      [10.9, 13.4, PAVER],
      [13.4, 15.2, PALE],
      [16, 18.4, DARK, 1.5, [7.9, 0]],
    ]),
    avenue(
      SOUTH_LINK,
      [
        [7.2, 9, PAVER],
        [9, 9.9, HEDGE, 0.5, [4.6, 0]],
        [9.9, 11.8, PAVER],
        [14.4, 16, PAVER],
        [18.6, 19.5, HEDGE, 0.5, [4.6, 0]],
        [19.5, 21.2, PALE],
        [22.6, 24.8, DARK, 1.4, [7.9, 0]],
        [-9, -7.2, PAVER],
        [-9.9, -9, HEDGE, 0.5, [4.6, 0]],
        [-11.8, -9.9, PAVER],
        [-19.6, -17.4, DARK, 1.5, [7.9, 0]],
      ],
      [21.6, 47.7, 73.7],
    ),
    avenue(SOUTH_STREET_WEST, [
      [5, 11.4, PALE],
      [12, 14.4, DARK, 1.6, [7.9, 0]],
      [15, 17, DARK, 1.2, [7.4, 0.5]],
    ]),
    avenue(SOUTH_STREET_EAST, [
      [-8, -5, PALE],
      [-9.2, -8, HEDGE, 0.5, [7, 1.8]],
      [-12.6, -10.4, DARK, 1.6, [7.9, 0]],
    ]),
    avenue(SOUTH_MEDIAN, [
      [-1.9, 1.9, PAVER],
      [-0.5, 0.5, HEDGE, 0.5, [6, 3]],
    ]),
    avenue(SOUTH_STREET_LAST, [
      [-8, -5, PALE],
      [-9.2, -8, HEDGE, 0.5, [7, 1.8]],
      [-12.6, -10.4, DARK, 1.6, [7.9, 0]],
    ]),
    avenue(EAST_MEDIAN, [
      [-2.6, 2.6, PAVER],
      [-0.6, 0.6, HEDGE, 0.5, [6, 3]],
    ]),
    avenue(EAST_STREET_NORTH, [
      [-7.2, -5, PALE],
      [-8.4, -7.2, HEDGE, 0.5, [7, 2]],
      [-10.4, -8.4, PAVER],
      [-13.4, -11.2, DARK, 1.5, [7.9, 0]],
    ]),
    avenue(EAST_STREET_SOUTH, [
      [5, 7.4, PALE],
      [8.2, 10.4, DARK, 1.5, [7.9, 0]],
    ]),
    sportsGround(),
    hardCourts(),
    collegeRoofs(),
    studentHomes(),
    shadedParking(),
  );
  return group;
}
