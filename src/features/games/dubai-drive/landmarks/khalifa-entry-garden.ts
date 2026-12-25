// The oval garden in the motor court of the Burj Khalifa: a leaf of ground that
// rises from the road to a point in the west, planted in rows and held by white
// copings; in its bay a round black basin between rows of hedges in steps.
// Outlines from the map, heights and beds read from one aerial view.
import { paint, type Vec } from "./coat";
import { along, beside, ring, smooth } from "./downtown-kit";
import {
  behindKerb,
  bush,
  COPING,
  COVER,
  DARK,
  drape,
  edge,
  FRESH,
  HEDGE,
  KERB,
  type Relief,
  ribbon,
  soft,
  WALL,
} from "./khalifa-entry-kit";
import { setts, slabs, turf } from "./khalifa-garden-skin";
import type { Point } from "./kit";
import { curtain, groundAt } from "./lake-kit";
import { clipped, pool as water } from "./marina-walk-skin";
import { near, pool, type Street } from "./street-kit";

export const OVAL_AT: Point = [-105, 32];
/** Middle line of the road round the garden, against the clock. */
// biome-ignore format: a list of places
export const RING: Point[] = [[-69, 50.6], [-65.6, 42], [-64.2, 32], [-65.5, 22], [-69.2, 12.7], [-75.3, 4.7], [-83.2, -1.6], [-92.5, -5.6], [-102.4, -7.2], [-112.5, -6.1], [-121.9, -2.6], [-130.3, 3.4], [-135.5, 9.3], [-139.4, 16.2], [-141.8, 23.7], [-142.7, 31.5], [-142, 39.4], [-138.4, 49.7], [-133.1, 57.5], [-126.1, 63.8], [-117.8, 68.3], [-108.6, 70.6], [-99.1, 70.7], [-89.9, 68.6], [-81.5, 64.3], [-74.3, 58.1]];
/** Edge of the garden: from its western point round the bay, then east about. */
// biome-ignore format: a list of places
const OVAL: Point[] = [[-123.7, 33.2], [-120.9, 29], [-118.8, 27.3], [-116.5, 26.2], [-113.9, 25.7], [-111.2, 25.9], [-108.8, 26.7], [-106.5, 28.1], [-104.8, 30.1], [-103.6, 32.4], [-103, 35], [-102.8, 43.3], [-102.5, 46], [-101.5, 48.4], [-99.9, 50.6], [-97.9, 52.3], [-95.6, 53.5], [-93, 54.1], [-89.6, 54], [-86.3, 53.2], [-83.3, 51.8], [-80.5, 49.8], [-78.2, 47.4], [-75.7, 44.7], [-73.7, 41.6], [-72.2, 38.2], [-71.3, 34.7], [-70.9, 31.1], [-71, 27.4], [-71.8, 23.8], [-73.8, 19.8], [-76.5, 16.1], [-79.7, 12.8], [-83.3, 10], [-87.3, 7.8], [-91.5, 6.1], [-95.9, 5], [-100.5, 4.5], [-105, 4.7], [-110, 5.6], [-114.1, 6.9], [-118.4, 9.1], [-122.2, 11.8], [-124.2, 14.5], [-125.6, 17.4], [-126.5, 20.6], [-126.7, 23.9], [-126.3, 27.2], [-125.3, 30.3]];
const BAY = OVAL.slice(0, 11);
/** Inner edge of the outer garden; along the basin it is a wall. */
// biome-ignore format: a list of places
const SCREEN: Point[] = [[-128.3, 37.1], [-126.2, 41.9], [-123.6, 44.5], [-120.6, 46.6], [-117.3, 48.1], [-113.7, 48.9], [-110, 49], [-106.4, 48.3]];
// biome-ignore format: a list of places
const LANE: Point[] = [[-130.2, 11.1], [-131, 16.4], [-131.3, 21.6], [-130.9, 26.9], [-129.9, 32.1], ...SCREEN];
// biome-ignore format: a list of places
const TAIL: Point[] = [[-105.2, 51.4], [-103.4, 54.2], [-101, 56.6], [-98.2, 58.4], [-95.1, 59.6], [-91.8, 60.2], [-88.5, 60.1]];
/** The brown wall across the garden, from its high western end, and its height. */
// biome-ignore format: a list of places
const BROWN: [number, number, number][] = [[-120.5, 26.2, 1.4], [-117.6, 24.7, 1.2], [-114.4, 23.9, 1.05], [-111.2, 23.6, 1], [-108.7, 24.5, 0.9], [-106.3, 25.3, 0.7], [-104.1, 27.2, 0.58], [-101.8, 29.2, 0.44], [-99.9, 30.8, 0.05]];
/** Where the rows of the high bed end in the north. */
// biome-ignore format: a list of places
const ROWS: Point[] = [[-97.5, 27], [-96, 21], [-101, 16.5], [-108, 14.2], [-115, 13.2], [-120.5, 12.9], [-123.3, 13.2]];
/** Middle of the basin and level of the paving round it. */
const [CX, CZ, FLOOR] = [-113.1, 35.3, 2.25];

/** Height of the slope that rises to the point, without the bed above it. */
const slope: Relief = (x, z) => {
  const low = behindKerb(x, z);
  const up = FLOOR + 2.35 - 0.126 * (x + 118.8) + 0.129 * (z - 27.3);
  return low + Math.max(up - low, 0) * soft(-102.5, -107.5, x);
};
/** Place and height of the brown wall at one x. */
const brownAt = (x: number) => {
  let i = 1;
  while (i < BROWN.length - 1 && BROWN[i][0] < x) i++;
  const [a, b] = [BROWN[i - 1], BROWN[i]];
  const t = Math.min(Math.max((x - a[0]) / (b[0] - a[0]), 0), 1);
  return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
};
/** The same slope with the bed behind the brown wall. */
const high: Relief = (x, z) => {
  const [wall, h] = brownAt(x);
  const d = Math.max(wall - z, 0);
  const past = Math.max(BROWN[0][0] - x, 0);
  const more = past ? soft(0, 1.2 * past, d) : 1;
  return slope(x, z) + (x > -99.9 ? 0 : h * more * (1 - soft(0.5, 9, d)));
};
const rim: Relief = (x, z) => (z < brownAt(x)[0] ? high(x, z) : slope(x, z));
/** Paths and drive: level round the basin, else just above the map. */
const paving: Relief = (x, z) => {
  const low = groundAt(x, z) + 0.1;
  const down = soft(42, 55, z) * soft(-111, -107, x);
  return low + Math.max(FLOOR - low, 0) * soft(8, 22, z) * (1 - down);
};

const EARTH = clipped("#5d5c31", "#73703a");
const RUST = paint("#4d3024", 0.16);
const ORANGE = clipped("#a8702f", "#c98a3a");
const GOLD = clipped("#a29a3c", "#bdb04c");
const OLIVE = clipped("#6d6f37", "#86853f");
const LIGHT = clipped("#85a04a", "#a5b85e");
const STONES = slabs("#7b7872", 0.9, 0.45, { bond: 0.5 });
const STEP = slabs("#77746d", 1.2, 0.6);
const DRIVE = setts(0.12);
const BLACK_WATER = water("#1d2326", "#ffd9a0");

const wallLine = (): Point[] =>
  smooth(
    BROWN.map(([x, z]): Point => [x, z]),
    3,
  );

/** Slope, high bed with its rows, and the brown wall between them. */
function mound(m: Street) {
  const wall = wallLine();
  const west: Point = [-126.65, 25.2];
  const north = OVAL.filter(([x, z]) => z < 25 && x < -123.5).reverse();
  // The lower strip between the wall and the coping of the bay.
  const strip: Point[] = [
    ...wall,
    ...[...BAY].reverse(),
    ...OVAL.slice(-2).reverse(),
    west,
  ];
  drape(m, strip, slope, FRESH, { step: 1.5 });
  edge(m, beside(wall, 0.75).slice(1), slope, [0.95, -0.1, 0.4], HEDGE);
  const bed: Point[] = [west, ...north, ...[...ROWS].reverse()];
  drape(m, [...bed, ...[...wall].reverse()], high, EARTH, { step: 1.5 });
  curtain(
    m,
    wall,
    (i) => slope(...wall[i]) - 0.1,
    (i) => slope(...wall[i]) + brownAt(wall[i][0])[1] + 0.04,
    RUST,
  );
  edge(
    m,
    wall,
    (x, z) => slope(x, z) + brownAt(x)[1],
    [0.16, -0.06, 0.06],
    RUST,
  );
  const [ex, ez] = wall[0];
  m.box([ex - 0.5, slope(ex, ez) - 0.2, ez - 0.1], [1.2, 1.75, 0.5], WALL, 0.4);
  // Low plants in rows that run from the wall to the edge like a fan.
  const from = smooth([[ex - 1.6, ez - 0.4], ...wall], 2);
  const to = smooth(bed.slice(1), 4);
  const pick = (line: Point[], t: number): Point => {
    const k = Math.min(Math.floor(t * (line.length - 1)), line.length - 2);
    const [a, b] = [line[k], line[k + 1]];
    const f = t * (line.length - 1) - k;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  };
  const count = 62;
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const [a, b] = [pick(from, t), pick(to, t)];
    const at = (v: number): Point => [
      a[0] + (b[0] - a[0]) * v,
      a[1] + (b[1] - a[1]) * v,
    ];
    const line = [0.07, 0.3, 0.53, 0.76, 0.96].map(at);
    const look = t < 0.34 ? OLIVE : i % 3 === 1 ? GOLD : ORANGE;
    edge(m, line, high, [0.42, 0, 0.34], t > 0.9 ? GOLD : look);
  }
}

/** Walls and copings of the garden: green outside, stone in the bay. */
function walls(m: Street) {
  const outer = [...OVAL.slice(-9), OVAL[0]];
  const face = beside(outer, 0.1);
  curtain(
    m,
    face,
    (i) => paving(...face[i]) - 0.2,
    (i) => rim(...outer[i]) - 0.04,
    HEDGE,
  );
  edge(m, OVAL, rim, [0.34, -0.25, 0.1], COPING, true);
  const [px, pz] = OVAL[0];
  m.box(
    [px, FLOOR - 0.3, pz],
    [0.9, rim(px, pz) - FLOOR + 0.42, 0.9],
    WALL,
    0.6,
  );
}

/** Three rows of hedges on steps of stone that climb with the bay. */
function steps(m: Street) {
  const bay = smooth(BAY, 3);
  const at = (f: number, up: (rise: number) => number) =>
    bay.map(([x, z]): Vec => {
      const rise = Math.max(rim(x, z) - FLOOR, 0.12);
      return [CX + (x - CX) * f, FLOOR + up(rise), CZ + (z - CZ) * f];
    });
  const rows = [1, 0.82, 0.66, 0.53];
  for (let k = 0; k < 3; k++) {
    const level = (rise: number) => (rise * (2 - k)) / 3 + 0.03;
    const top = (rise: number) => (rise * (3 - k)) / 3;
    const green = (rise: number) => level(rise) + Math.max(rise * 0.29, 0.22);
    const [back, front, next] = [rows[k], rows[k] - 0.085, rows[k + 1]];
    ribbon(m, at(back - 0.006, level), at(back - 0.006, top), WALL);
    ribbon(m, at(front, level), at(front, green), k ? HEDGE : FRESH);
    ribbon(m, at(front, green), at(back - 0.004, green), k ? HEDGE : FRESH);
    ribbon(m, at(next, level), at(front, level), STEP);
  }
}

/** The black basin, its hedge, and the paved ground round it. */
function basin(m: Street) {
  const round = (r: number, a0 = 0, a1 = Math.PI * 2, n = 40) =>
    Array.from({ length: n + 1 }, (_, i): Point => {
      const a = a0 + ((a1 - a0) * i) / n;
      return [CX + Math.cos(a) * r, CZ + Math.sin(a) * r];
    });
  const level = () => FLOOR;
  m.plate({ y: FLOOR + 0.34, p: ring(CX, CZ, 4.6, 40).reverse() }, BLACK_WATER);
  edge(m, ring(CX, CZ, 4.68, 40), level, [0.24, -0.1, 0.38], DARK, true);
  // The hedge leaves the south free, where one walks up to the water.
  edge(
    m,
    round(5.15, Math.PI * 0.72, Math.PI * 2.14, 30),
    level,
    [0.6, -0.1, 0.42],
    LIGHT,
  );
  bush(
    m,
    [
      [-112.2, 41.4],
      [-109.3, 38.9],
      [-107.9, 42.2],
      [-108.2, 46.8],
      [-111.2, 47.2],
    ],
    level,
    0.1,
    turf,
  );
  // A sunken bed with dark hedges between two pale walls.
  bush(
    m,
    [
      [-116.4, 43.8],
      [-113.5, 43],
      [-111.9, 47],
      [-115.6, 47.3],
    ],
    level,
    0.55,
    COVER,
  );
  for (const line of [
    [
      [-116.7, 43.4],
      [-116, 47.4],
    ],
    [
      [-113.2, 42.6],
      [-111.5, 47.2],
    ],
    [
      [-125.4, 40.5],
      [-119.8, 38.1],
    ],
  ] as Point[][])
    edge(m, line, level, [0.4, -0.1, 0.72], COPING);
}

/** The wall behind the basin and the white edge of the ramp beside it. */
function screen(m: Street) {
  const heights = [0.1, 0.45, 0.5, 0.55, 0.75, 0.95, 1.2, 1.3];
  const top: Relief = (x, z) => {
    let best = 0;
    let near = 1e9;
    SCREEN.forEach(([a, b], i) => {
      const [c, d] = SCREEN[Math.min(i + 1, SCREEN.length - 1)];
      const l = Math.hypot(c - a, d - b) ** 2 || 1;
      const t = ((x - a) * (c - a) + (z - b) * (d - b)) / l;
      const f = Math.min(Math.max(t, 0), 1);
      const far = Math.hypot(a + (c - a) * f - x, b + (d - b) * f - z);
      if (far >= near) return;
      near = far;
      const next = heights[Math.min(i + 1, heights.length - 1)];
      best = heights[i] + (next - heights[i]) * f;
    });
    return FLOOR + best;
  };
  const line = smooth(SCREEN, 3);
  edge(m, line, top, [0.34, -2.4, 0], WALL);
  edge(m, line, top, [0.44, -0.03, 0.1], COPING);
  const ramp = smooth(
    [
      [-108.7, 37.1],
      [-107.4, 38.5],
      [-106.2, 41.4],
      [-105.7, 46],
      [-105.4, 50.6],
    ],
    3,
  );
  edge(m, ramp, paving, [0.28, -0.1, 0.5], COPING);
}

/** Lawn, clipped blocks and curved beds in the flat eastern half. */
function lawn(m: Street) {
  const north = OVAL.slice(37, 43);
  const edgeRow = [...ROWS].slice(2).reverse();
  const flat: Point[] = [
    ...OVAL.slice(10, 38),
    [-101, 16.5],
    [-96, 21],
    [-97.5, 27],
    [-99.9, 30.8],
  ];
  drape(m, flat, slope, turf);
  // Low green under the trees that stand along the northern road.
  bush(m, [...north, ...edgeRow], high, 0.28, COVER);
  // biome-ignore format: a list of places
  const blocks: [Point[], number][] = [
    [[[-91.2, 22.6], [-81.7, 39.6], [-79, 36.6], [-80.9, 34.2], [-90.1, 21.1]], 1.25],
    [[[-86.7, 15.4], [-83.8, 25.3], [-81.9, 24.6], [-84.6, 14.9]], 1.1],
  ];
  for (const [outline, h] of blocks) bush(m, outline, slope, h, FRESH);
  // biome-ignore format: a list of places
  const paths: Point[][] = [
    [[-88.8, 8.3], [-87.6, 15.6], [-85, 24.2]], [[-79.6, 14.4], [-78.2, 20], [-76.5, 25]], [[-92.3, 22], [-90, 26.4], [-87.6, 30.6]],
  ];
  paths.forEach((line, k) => {
    edge(m, line, slope, [[1.6, 0.7, 1.1][k], -0.05, 0.05], STONES);
  });
  // Between the bay and the lawn: strips of colour, then a raised crescent.
  const strip = (a: Point[], b: Point[]) => [...a, ...[...b].reverse()];
  // biome-ignore format: a list of places
  const lines: Point[][] = [
    [[-99.6, 32], [-101.6, 36], [-102.4, 43], [-101.9, 46.4], [-99.4, 50.4]],
    [[-98, 31.6], [-99.9, 36], [-100.4, 43], [-99.6, 47], [-97.6, 51]],
    [[-94.6, 24.2], [-92.2, 29.4], [-91.4, 36.8], [-92.4, 42.6], [-94.8, 50.6]],
    [[-93, 23.6], [-90.8, 29], [-90, 36.4], [-91, 43], [-92.8, 48.4]],
    [[-89.6, 34.6], [-89.6, 39.7], [-90.6, 44.4], [-92.1, 48.6]],
    [[-88, 34.2], [-87, 40], [-88, 45.8], [-90.4, 50.4]],
    [[-85.8, 39.8], [-85.6, 45], [-88.2, 51.4]],
    [[-83, 40.8], [-82.6, 45.8], [-84.6, 50.8]],
  ];
  const [a, b, c, d, e, f, g, h] = lines.map((line) => smooth(line, 3));
  bush(m, strip(a, b), slope, 0.4, GOLD);
  bush(m, strip(c, d), slope, 0.3, ORANGE);
  bush(m, strip(e, f), slope, 0.75, ORANGE);
  edge(m, [...e, ...[...f].reverse()], slope, [0.16, -0.05, 0.7], RUST, true);
  bush(m, strip(g, h), slope, 0.45, GOLD);
  for (const line of [beside(e, 0.75), beside(f, -0.75)])
    edge(m, line, slope, [1.1, -0.05, 0.04], KERB);
}

/** Paving between the gardens and the ring road, and the outer garden. */
function around(m: Street) {
  const road = beside(RING, -3.3, true);
  // From the lane in the west over north and east to the tail in the south.
  const from = road.findIndex(([x, z]) => x < -128 && z < 12);
  const to = road.findIndex(([x, z]) => x > -88 && x < -78 && z > 55);
  const east = [...road.slice(to), ...road.slice(0, from + 2)];
  drape(
    m,
    [[-88.5, 60.1], ...east, LANE[0], ...OVAL.slice(18, 43).reverse()],
    paving,
    DRIVE,
  );
  const inner = [...OVAL.slice(42), ...OVAL.slice(0, 19)];
  drape(m, [...inner, ...[...LANE, ...TAIL].reverse()], paving, STONES);
  const ringSide = road.slice(from + 1, to + 1);
  const outer = [...ringSide, [-88.5, 60.1] as Point];
  bush(m, [...outer, ...[...LANE, ...TAIL].reverse()], behindKerb, 0.22, COVER);
  edge(m, [LANE[0], ...outer], groundAt, [0.3, -0.05, 0.24], KERB);
  edge(m, LANE.slice(0, 6), paving, [0.26, -0.1, 0.16], COPING);
  edge(m, [SCREEN[7], ...TAIL], paving, [0.26, -0.1, 0.16], COPING);
}

/** Small lamps among the plants; the water is lit from its edge. */
function lights(m: Street) {
  near(m, () => {
    for (const { at } of along(beside(OVAL.slice(10, 40), -0.9), 7)) {
      const y = rim(...at);
      m.box([at[0], y, at[1]], [0.12, 0.42, 0.12], DARK);
    }
  });
  for (const [x, z, w] of [
    [CX, CZ, 13],
    [-98, 46, 9],
    [-108, 11, 9],
    [-128, 30, 8],
    [-82, 30, 10],
  ])
    pool(m, [x, rim(x, z), z], w, "#ffd29a", 0.5);
}

/** The garden in world metres. */
export function oval(m: Street) {
  mound(m);
  walls(m);
  steps(m);
  basin(m);
  screen(m);
  lawn(m);
  around(m);
  lights(m);
}
