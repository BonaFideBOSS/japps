// The way in to the Burj Khalifa from the boulevard: four basins of jets round
// a turning circle, the stepped fountain beside them, and the broad pavement of
// Sheikh Mohammed bin Rashid Boulevard with its lit palms. Outlines as mapped,
// everything upright after pictures of December 2026.
import {
  type Finish,
  finned,
  lamp,
  type Model,
  metal,
  paint,
  panels,
  spray,
  stone,
  type Vec,
  weave,
} from "./coat";
import {
  along,
  arc,
  BAND,
  BLOOMS,
  band,
  bed,
  beside,
  bollard,
  collar,
  DARK,
  GRANITE,
  glim,
  glow,
  groundAt,
  HEDGE,
  hem,
  inside,
  jet,
  KERB,
  LAWN,
  lay,
  mast,
  over,
  PALE,
  PETALS,
  place,
  ring,
  runs,
  SETTS,
  SLABS,
  STRINGS,
  smooth,
  UPLIT,
  WARM,
  wall,
  wand,
} from "./downtown-kit";
import { inscription } from "./downtown-words";
import type { Point } from "./kit";
import { clipped, led, pool } from "./marina-walk-skin";

/** Middle of the turning circle. */
const [CX, CZ] = [-166.6, -111.2];
// biome-ignore format: a list of places
const BASINS: Point[][] = [
  [[-160.2, -77.9], [-152.6, -78.6], [-145.6, -81.6], [-139.1, -87.1], [-133.5, -94.7], [-130, -103.4], [-128.7, -112], [-130.3, -120.5], [-132.1, -124.3], [-136.2, -120.5], [-140.6, -114.4], [-143.1, -107.4], [-144.2, -100.7], [-147, -95.4], [-151.5, -90.6], [-157.5, -87.2], [-162.6, -86], [-165, -83], [-165.8, -78.7]],
  [[-181.8, -144.4], [-177.2, -146.6], [-172.4, -148], [-167.3, -148.7], [-162.3, -148.5], [-157.3, -147.5], [-146.8, -143.1], [-153.6, -139.6], [-157.6, -138.1], [-161.9, -137.4], [-166.3, -137.3], [-170.6, -138.1], [-174.7, -139.5]],
  [[-197.2, -116.2], [-195, -112.2], [-192.1, -103.5], [-191.5, -98.9], [-192.1, -87.6], [-196.9, -91.1], [-199.3, -95.2], [-202.2, -104.2], [-202.7, -108.9], [-202.6, -113.7], [-201.4, -121.5]],
  ring(CX, CZ, 11.4, 24),
];
const WATER = pool("#2c3c3e", "#ffd9a0");

/** Basins with rows of foaming jets, lit from below. */
function basins(m: Model) {
  BASINS.forEach((outline, k) => {
    let sum = 0;
    outline.forEach(([x, z], i) => {
      const [u, v] = outline[(i + 1) % outline.length];
      sum += x * v - u * z;
    });
    const loop = sum > 0 ? [...outline].reverse() : outline;
    lay(m, loop, 0.3, WATER);
    hem(
      m,
      loop,
      [
        [0.45, -0.1],
        [0.45, 0.4],
        [0, 0.4],
        [0, 0.25],
      ],
      DARK,
    );
    // The jets stand on rings round the middle of the circle.
    const rows =
      k === 3 ? [3.4, 5.7, 8] : k ? [30.5, 32.8, 35] : [28.5, 30.7, 32.9, 35.1];
    const inner = beside(loop, -1.1, true);
    for (const r of rows) {
      const n = Math.round((r * Math.PI * 2) / (k === 3 ? 2 : 2.5));
      for (let i = 0; i < n; i++) {
        const a = ((i + (r % 1)) / n) * Math.PI * 2;
        const p: Point = [CX + Math.cos(a) * r, CZ + Math.sin(a) * r];
        if (!inside(p, inner)) continue;
        const h = 1.25 + 0.4 * (((i * 7) % 5) / 5);
        m.fine = k < 3 && rows.indexOf(r) % 2 > 0;
        jet(m, [p[0], groundAt(...p) + 0.3, p[1]], 0.8, h, a);
        m.fine = false;
      }
    }
  });
}

/** Circle that people walk round the basins, and the garden behind it. */
function circle(m: Model) {
  const walk = [...ring(CX, CZ, 39.4, 56)];
  band(m, walk, 5.4, 0.17, SETTS, true);
  band(m, ring(CX, CZ, 37, 56), 0.5, 0.21, PALE, true);
  band(m, ring(CX, CZ, 39, 56), 0.8, 0.21, BAND, true);
  band(m, ring(CX, CZ, 41, 56), 0.8, 0.21, BAND, true);
  // Setts of the drive between the basins.
  band(m, ring(CX, CZ, 24.4, 48), 24.9, 0.12, SETTS, true);
  // Clipped hedges in steps up to the garden of the tower.
  for (const [r, w, h, finish] of [
    [44.2, 3, 0.3, LAWN],
    [47.4, 2.2, 0.8, HEDGE],
    [50.6, 2.2, 1.5, HEDGE],
    [54, 2.4, 2.1, BLOOMS],
  ] as [number, number, number, Finish][])
    for (const [from, to] of [
      [-0.32, 0.22],
      [0.34, 0.95],
      [1.05, 1.5],
    ])
      wall(m, arc(CX, CZ, r, from, to, 9), w, h, finish, { from: -0.1 });
  // A blade of concrete comes out of the hedges.
  const g = groundAt(-122, -105);
  const slab = stone("#8e8d86", 0.2);
  for (const s of [0, 0.5])
    m.sheet(
      1,
      1,
      (u, v) => {
        const [x, z] = [-126.4 + u * 9.5, -101.5 - u * 3.5];
        return [x + s * 0.35 + v * u * 1.2, g + v * (u * 5 + 0.12), z + s];
      },
      slab,
    );
  m.sheet(
    1,
    1,
    (u, v) => [
      -126.4 + u * 10.7 + v * 0.17,
      g + u * 5,
      -101.5 - u * 3.5 + v * 0.5,
    ],
    slab,
  );
  // White pointed stone where the circle meets the way to the mall.
  m.at(-131, groundAt(-131, -137) + 0.1, -137, 0.7, () => {
    const p = (x: number, y: number, z: number): Vec => [x, y, z];
    const white = paint("#f0eee8", 0.5);
    for (const [a, b] of [
      [p(-0.75, 0, 0.3), p(0.75, 0, 0.3)],
      [p(0.75, 0, 0.3), p(0.75, 0, -0.3)],
      [p(0.75, 0, -0.3), p(-0.75, 0, -0.3)],
      [p(-0.75, 0, -0.3), p(-0.75, 0, 0.3)],
    ])
      m.sheet(
        1,
        1,
        (u, v) => [
          a[0] +
            (b[0] - a[0]) * u -
            (a[0] + (b[0] - a[0]) * u + 0.35) * v * 0.93,
          v * 3,
          (a[2] + (b[2] - a[2]) * u) * (1 - v * 0.6),
        ],
        white,
      );
  });
  m.fine = true;
  for (const p of arc(CX, CZ, 43, -0.3, 1.5, 9)) glim(m, p);
  for (const p of along([...ring(CX, CZ, 37, 40), ring(CX, CZ, 37, 40)[0]], 9))
    m.box(
      [p.at[0], groundAt(...p.at) + 0.2, p.at[1]],
      [0.22, 0.02, 0.22],
      WARM,
    );
  m.fine = false;
}

/** Three round steps of water in the changing light. */
function steps(m: Model) {
  const [x, z] = [-250.5, -97.6];
  const y = groundAt(x, z) + 0.1;
  lay(m, ring(x, z, 23, 40), 0.17, SLABS);
  band(m, ring(x, z, 22, 40), 1, 0.21, BAND, true);
  band(m, ring(x, z, 14, 32), 1, 0.21, BAND, true);
  // Grey stone under running water by day, blue light after dark.
  const wet = pool("#8d9294", "#2f4cff");
  const lit = { ...wet, tint: [...wet.tint.slice(0, 3), 255] };
  const slab = stone("#a7a399", 0.2);
  // Broken outer ring to sit on, then the two bowls.
  for (const [from, to] of [
    [0.35, 2.6],
    [2.95, 6.1],
  ]) {
    const line = arc(x, z, 7.7, from, to, 14);
    m.run(
      over(line, 0.1),
      [
        [0.6, 0],
        [0.6, 0.62],
        [-0.6, 0.62],
        [-0.6, 0],
      ],
      slab,
    );
  }
  const drum = (r: number, h0: number, h1: number, side: Finish) => {
    m.solid(ring(x, z, r, 28), y + h0, y + h1, side, slab);
    m.plate({ y: y + h1 + 0.02, p: ring(x, z, r - 0.35, 28) }, lit);
  };
  drum(6.1, 0, 0.75, lit);
  drum(3.7, 0.75, 1.5, lit);
  drum(3, 1.5, 2.2, slab);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4;
    const r = i ? 0.7 + (i % 3) * 0.75 : 0;
    jet(
      m,
      [x + Math.cos(a) * r, y + 2.2, z + Math.sin(a) * r],
      0.6,
      1.2 + ((i * 3) % 4) * 0.35,
      a,
      spray("#efeaff", 1),
    );
  }
}

// biome-ignore format: a list of places
/** Kerb of the boulevard on the side of the Burj Khalifa, from the west. */
export const EDGE: Point[] = [[-341, -51.8], [-328.4, -66.5], [-314.6, -80.6], [-300.2, -94], [-285.1, -106.8], [-269.3, -118.9], [-256.3, -127.8], [-240.5, -138.6]];
// biome-ignore format: a list of places
export const EDGE2: Point[] = [[-176.2, -175.5], [-161.4, -182.4], [-146.4, -188.4], [-131.3, -193.8], [-115.9, -198.3], [-97.5, -202.6], [-83.8, -205.6]];
// biome-ignore format: a list of places
export const EDGE3: Point[] = [[-33.4, -216.2], [-17, -220.3], [21.8, -229.9], [68, -242.6], [96.2, -249.8], [116.8, -254.2], [137.7, -257.9], [162.2, -261.6]];

/** Palms wound with strings of light along the kerb, and those lit from below. */
export const STRUNG: Point[] = [EDGE, EDGE2, EDGE3].flatMap((line, i) =>
  along(beside(line, 2.6), i ? 13.5 : 13, 6).map(({ at }) => at),
);
// biome-ignore format: a list of places
export const TALL: Point[] = [[-222, -110], [-219, -93], [-213, -80], [-205, -70], [-196, -62], [-234.5, -119], [-228, -127], [-226, -100], [-222, -84], [-178, -163], [-168, -165], [-157, -166], [-146, -167.5], [-133, -162], [-139, -152], [-122, -166]];

// biome-ignore format: a list of places
/** Middle lines of the drives and ramps that cross the pavement of the boulevard. */
const DRIVES: Point[][] = [
  [[-290.5, -92.2], [-266.8, -112.8], [-261.2, -117.7], [-259.1, -121.8], [-258.9, -124.9], [-259.8, -131.5]],
  [[-97.3, -207.8], [-91.1, -202.6], [-77.6, -196.1]],
  [[-95.2, -205.4], [-95.6, -197.8], [-98.1, -187.1]],
  [[-32.8, -221.5], [-31.4, -214.9], [-31.8, -212.2], [-33.6, -205.2], [-25.2, -208], [-16.9, -205.2]],
  [[-19.3, -211.8], [-19.9, -220], [-19.6, -224.8]],
  [[15, -211.7], [13.6, -218.5], [15.7, -228.5], [18.3, -234.2]],
  [[72.4, -248.9], [87.4, -246.8], [128.5, -246.9], [135.7, -241.3]],
  [[159.6, -265.8], [163.3, -257]],
  [[163.6, -267.4], [167.3, -258.6]],
];
/** Half of their asphalt, with the kerb. */
const HALF = 3.1;
const offDrives = ([x, z]: Point, more = 0) =>
  DRIVES.every((line) =>
    line.every(([ax, az], i) => {
      const [bx, bz] = line[i + 1] ?? [ax, az];
      const [u, v] = [bx - ax, bz - az];
      const t = ((x - ax) * u + (z - az) * v) / (u * u + v * v || 1);
      const k = Math.min(Math.max(t, 0), 1);
      return Math.hypot(ax + u * k - x, az + v * k - z) > HALF + more;
    }),
  );
/** The stretches of a line between the drives, with a corner every few metres. */
const between = (line: Point[], more = 0) =>
  runs(
    line.flatMap((p, i): Point[] => {
      const q = line[i + 1];
      if (!q) return [p];
      const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]));
      return Array.from({ length: n }, (_, k) => [
        p[0] + ((q[0] - p[0]) * k) / n,
        p[1] + ((q[1] - p[1]) * k) / n,
      ]);
    }),
    (p) => offDrives(p, more),
  ).map((part) => part.filter((_, i) => i % 8 === 0 || i === part.length - 1));

// biome-ignore format: a list of places
/** Pavement of the boulevard from 0.4 m behind its kerb, without the drives and ramps. */
const PAVEMENT: Point[][] = [
  [[-269.1, -118.6], [-284.8, -106.5], [-299.9, -93.7], [-314.3, -80.3], [-328.1, -66.2], [-340.7, -51.5], [-333.9, -45.7], [-321.5, -60.1], [-308, -73.9], [-294, -87], [-289.4, -90.9], [-292.4, -94.3], [-268.7, -115], [-265.8, -117.3], [-263.3, -119.6], [-262.2, -121.4], [-261.9, -123.5]],
  [[-265.5, -110.1], [-235.2, -130.8], [-240.3, -138.3], [-256.1, -127.4], [-256, -126.5], [-256.3, -121.2], [-257.3, -118.3], [-259, -115.8], [-261.9, -112.9]],
  [[-115.8, -197.9], [-131.2, -193.4], [-146.3, -188], [-161.2, -182], [-176, -175.1], [-172, -166.5], [-157.5, -173.3], [-142.9, -179.1], [-128.2, -184.4], [-113.4, -188.7], [-99.7, -191.9], [-99.2, -193.7], [-98.3, -199.5], [-98.2, -202]],
  [[-83.7, -205.2], [-88.5, -204.2], [-82.8, -201.3]],
  [[-83.1, -195.6], [-86.3, -197], [-92.4, -200.3], [-92.5, -198.9], [-93.4, -193.4]],
  [[-17.6, -219.7], [-17.2, -216.6], [-16.1, -211.9], [10.5, -218.4], [10.8, -222.5], [11.9, -227]],
  [[-29.2, -216.8], [-29.2, -213.4], [-29.7, -210.4], [-25.2, -211.1], [-20.7, -210.7], [-21.8, -215.8], [-22.2, -218.5]],
  [[68.1, -242.2], [19, -228.8], [17.9, -226.3], [16.7, -221.3], [16.6, -220], [23.9, -221.8], [70.2, -234.5], [98.1, -241.6], [108.9, -243.9], [85.8, -243.9], [78.4, -244.8]],
  [[98.2, -249.8], [121, -249.8], [124.8, -250], [129, -249.8], [132.4, -248.4], [139.1, -249.6], [161.7, -253], [159.7, -256.3], [157.9, -260.5], [137.8, -257.5], [116.9, -253.8]],
];

/** Pavement of the boulevard with its palms, lamps, planters and seats. */
function pavement(m: Model) {
  for (const part of PAVEMENT) lay(m, part, 0.25, SLABS);
  for (const [edge, wide] of [
    [EDGE, 9],
    [EDGE2, 9.5],
    [EDGE3, 8],
  ] as [Point[], number][]) {
    const line = smooth(edge, 2);
    // Dark bands lie a little above the slabs.
    for (const [off, w] of [
      [1.1, 0.6],
      [4.3, 0.5],
      [wide - 0.5, 0.7],
    ])
      for (const part of between(beside(line, off), 0.3))
        band(m, part, w, 0.29, BAND);
    for (const { at, turn } of along(beside(line, 1.4), 27, 12))
      if (offDrives(at, 0.6)) mast(m, at, turn);
    const back = beside(line, wide + 1.1);
    for (const part of runs(back, (p) => !(p[0] > -262 && p[0] < -236)))
      for (let i = 0; i + 4 < part.length; i += 5)
        for (const hedge of between(part.slice(i, i + 4), 2.2)) {
          wall(m, hedge, 1.7, 1.05, HEDGE, { from: 0 });
          wall(m, beside(hedge, -1.35), 0.9, 0.42, PETALS, { from: 0 });
        }
    m.fine = true;
    for (const {
      at: [x, z],
      turn,
    } of along(beside(line, wide - 0.2), 27, 24))
      if (offDrives([x, z], 1.7))
        m.box([x, groundAt(x, z) + 0.22, z], [3, 0.5, 0.8], PALE, turn);
    // Shallow bowls of concrete planted with green.
    for (const {
      at: [x, z],
    } of along(beside(line, 2.8), 40, 20)) {
      if (!offDrives([x, z], 1.2)) continue;
      const y = groundAt(x, z) + 0.22;
      m.bar(
        [
          [x, y, z],
          [x, y + 0.5, z],
        ],
        0.45,
        KERB,
        14,
        1.05,
      );
      m.box([x, y + 0.42, z], [1.1, 0.2, 1.1], HEDGE, 0.6);
    }
    for (const {
      at: [x, z],
    } of along(beside(line, 2.2), 40, 34)) {
      if (!offDrives([x, z], 0.6)) continue;
      const y = groundAt(x, z) + 0.22;
      m.bar(
        [
          [x, y, z],
          [x, y + 1.05, z],
        ],
        0.32,
        metal("#3d2f2b"),
        10,
        0.34,
      );
    }
    m.fine = false;
  }
  STRUNG.forEach((p) => {
    if (!offDrives(p, 1.1)) return;
    glow(m, p, STRINGS, 1.1);
    // Rods of light stand round every trunk.
    m.fine = true;
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + p[0];
      const [x, z] = [p[0] + Math.cos(a) * 1.05, p[1] + Math.sin(a) * 1.05];
      const y = groundAt(x, z) + 0.2;
      m.bar(
        [
          [x, y, z],
          [x, y + 4.4 + (i % 3), z],
        ],
        0.018,
        lamp("#f2ecd8", 0.7),
        4,
      );
    }
    m.fine = false;
  });
}

/** Setts, beds and tall palms between the boulevard and the basins. */
function apron(m: Model) {
  // biome-ignore format: a list of places
  const west: Point[] = [[-240, -128], [-229, -134], [-222, -131], [-214, -139], [-205.6, -128], [-208.6, -112], [-207.6, -101], [-203, -90], [-195, -80.6], [-188, -76], [-189, -62], [-200, -48], [-204, -28], [-219, -53.7], [-227.5, -100], [-228, -112]];
  lay(m, west, 0.12, SETTS);
  // biome-ignore format: a list of places
  const junction: Point[] = [[-233.4, -143.2], [-229, -134], [-222, -131], [-214, -139], [-203, -128.5], [-194.6, -139], [-186, -146], [-176, -153.2], [-186, -170], [-196, -164], [-200, -162.7], [-206.4, -159.4], [-210.7, -157.1], [-218.9, -152.5], [-224.7, -148.8], [-227.9, -146.8]];
  lay(m, junction, 0.12, SETTS);
  // biome-ignore format: a list of places
  const north: Point[] = [[-196, -164], [-186, -170], [-160.5, -175.5], [-130, -186], [-98, -194.5], [-96.5, -180], [-101, -170.4], [-114.6, -160.4], [-126, -156], [-137.5, -143], [-149.2, -151.4], [-162, -154.4], [-176, -153.2]];
  lay(m, north, 0.12, SETTS);
  band(
    m,
    [
      [-191, -164.5],
      [-160, -170],
      [-130, -180],
      [-101, -188],
    ],
    1.2,
    0.16,
    BAND,
  );
  band(
    m,
    [
      [-214, -128],
      [-215.8, -112],
      [-211, -92],
      [-199, -73],
    ],
    1.2,
    0.16,
    BAND,
  );
  // biome-ignore format: a list of places
  const beds: [Point[], number, Finish][] = [
    [[[-223, -118], [-218.6, -119.6], [-216.8, -108.6], [-221.4, -107.4]], 0.9, HEDGE],
    [[[-220.6, -101], [-215.4, -102.4], [-211.8, -90.6], [-216.8, -88.8]], 0.5, clipped("#6d6a2c", "#8a4a2a")],
    [[[-210.8, -84.6], [-206.6, -87.4], [-198.6, -76], [-202.4, -72.8]], 0.9, HEDGE],
    [[[-178, -159.6], [-163.5, -160.4], [-163.5, -164], [-178, -163.6]], 0.45, HEDGE],
    [[[-158, -160.8], [-144.6, -158], [-143.4, -161.4], [-157.4, -164.6]], 0.9, HEDGE],
    [[[-160, -168.4], [-138, -174.6], [-137, -172], [-159.6, -166]], 0.4, PETALS],
    [[[-133.7, -152.6], [-131.5, -155.8], [-127.3, -160.3], [-129, -161.6], [-135.8, -154.4]], 1.2, HEDGE],
    [[[-121.4, -165.5], [-113.2, -170.8], [-110, -173.4], [-106.5, -178.2], [-108.7, -179.7], [-112.1, -175.2], [-114.8, -172.9], [-123, -167.6]], 0.95, HEDGE],
  ];
  for (const [outline, h, finish] of beds)
    bed(m, outline, h, finish, { edge: DARK });
  for (const p of TALL) {
    glow(m, p, UPLIT, 1.15);
    collar(m, p, 0.4, 1, 0.28);
  }
  for (const p of [
    [-231, -110],
    [-225.4, -92],
    [-214.6, -72],
    [-205, -58],
    [-226, -74],
  ] as Point[])
    wand(m, p);
  for (const [p, turn] of [
    [[-207.8, -128.6], 1.2],
    [[-183, -153.6], 0.2],
    [[-148.4, -153.6], -0.35],
    [[-124.6, -129], -1.3],
    [[-196, -80], 2.4],
  ] as [Point, number][])
    mast(m, p, turn, 9.5);
  m.fine = true;
  // Posts that keep cars off the square with the stepped fountain.
  for (const { at } of along(
    [
      [-234.4, -121.4],
      [-222.5, -124.6],
      [-211.5, -121],
    ],
    1.9,
    1,
  ))
    bollard(m, at, 1.15, 0.2);
  // biome-ignore format: a list of places
  for (const [x, z, a] of [[-212, -104, 1.35], [-186, -157, 0.1], [-152, -156.6, -0.3], [-214, -132, 0.5]])
    m.box([x, groundAt(x, z) + 0.1, z], [3.4, 0.55, 0.9], GRANITE, a);
  m.fine = false;
}

/**
 * Long low house of steel panels between the boulevard and the drive that leaves the
 * basins, and the wall with the name.
 */
function pavilion(m: Model) {
  const y = groundAt(-84, -186) + 0.1;
  const skin = panels("#b9b1a6", 2.2, 1.6, 0, 0.55);
  // biome-ignore format: a list of places
  const plan: Point[] = [[-94, -187], [-92.4, -191.8], [-89.8, -192.7], [-75.5, -188.2], [-72.6, -184.6], [-73.8, -181.4], [-88, -180.5], [-94.6, -182]];
  const loop = smooth(plan, 4, true).reverse();
  m.solid(loop, y, y + 4.4, skin, paint("#a59f95"));
  m.box(
    [-85.6, y + 0.4, -191.2],
    [11, 2.3, 0.6],
    finned("#7c3d22", "#2a1a12", 0.5, 2.6),
    -0.3,
  );
  m.box(
    [-85.2, y + 0.4, -181],
    [9, 2.2, 0.5],
    finned("#7c3d22", "#4a2a18", 0.6, 2.4),
    0.05,
  );
  // The name between the two drives from the boulevard, white letters on stone.
  const at: Point = [-197.7, -157.7];
  const g = groundAt(...at) + 0.1;
  const turn = 0.62;
  m.box([at[0], g, at[1]], [11, 1.5, 0.7], stone("#b3aa9b", 0.3), turn);
  bed(
    m,
    [
      [-203, -155.9],
      [-200.9, -153.5],
      [-193.2, -159],
      [-193.2, -162.4],
    ],
    0.35,
    HEDGE,
  );
  m.at(at[0], g, at[1], turn, () =>
    inscription(m, "burjKhalifa", [0, 0.42, 0.37], 0.75, lamp("#fff4e0", 1)),
  );
}

/** The covered walk from the metro, in its net of steel tubes. */
// biome-ignore format: a list of places
const LINK: Point[] = [[180.2, -213.6], [135, -255.6], [89.9, -297.6], [83.6, -303.5], [32, -290.2], [-18, -277.3], [-68, -264.4], [-119.9, -251], [-172, -269.1], [-224.6, -287.4], [-277.4, -305.7], [-337.3, -325.9]];
function link(m: Model) {
  const y0 = groundAt(-100, -255) + 5.6;
  const path = LINK.map(([x, z]): Vec => [x, y0, z]);
  const net = weave("#b9bec1", "#46555c", 1.7, 0.3);
  const [w, h] = [2.9, 5.2];
  for (const s of [1, -1]) {
    const side: Point[] = [
      [w - 0.7, 0],
      [w + 0.2, 1.1],
      [w + 0.2, h - 1.5],
      [w - 0.9, h],
    ];
    m.run(
      path,
      s > 0 ? side : side.map(([x, y]): Point => [-x, y]).reverse(),
      net,
    );
    // The lit gallery shows through the middle of the net.
    const strip: Point[] = [
      [w + 0.24, 1.5],
      [w + 0.24, 3],
    ];
    m.run(
      path,
      s > 0 ? strip : strip.map(([x, y]): Point => [-x, y]).reverse(),
      finned("#a9b0b2", "#cfd6c8", 2.1, 1.5),
    );
    for (const y of [0.4, 1.3, 3.4, 4.2, 5]) {
      const x = s * (w + (y > 4.4 ? -0.6 : 0.3));
      m.run(
        path,
        [
          [x, y],
          [x, y + 0.07],
        ],
        led("#e6f2ff", 1.1),
      );
    }
  }
  m.run(
    path,
    [
      [w - 0.7, h],
      [0, h + 0.35],
      [-w + 0.7, h],
    ],
    metal("#9da2a5"),
  );
  m.run(
    path,
    [
      [-w + 0.5, 0],
      [w - 0.5, 0],
    ],
    paint("#cfc6b6", 0.55),
  );
  // Piers every 21 m, but beside the lanes of the boulevard and of the drives, and on
  // their medians.
  const inLanes = (x: number) =>
    (x > 101 && x < 134.5) || (x > -224 && x < -156);
  for (const {
    at: [x, z],
    turn,
  } of [
    ...along(LINK, 21, 14).filter(({ at: [x] }) => !inLanes(x)),
    { at: [117.5, -272] as Point, turn: 1.867 },
    { at: [-172.2, -269.2] as Point, turn: 2.807 },
    { at: [-200.2, -278.9] as Point, turn: 2.807 },
  ]) {
    const g = groundAt(x, z);
    m.box([x, g, z], [1.1, y0 - g, 1.5], stone("#c9c0b0", 0.3), turn);
  }
  m.fine = true;
  const tube = metal("#cfd3d5", 0.25);
  const side = beside(LINK.slice(2), -w - 0.12);
  const spots = along(side, 2.6, 0.2).map(({ at }) => at);
  spots.forEach((p, i) => {
    const q = spots[i + 1];
    if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) > 4) return;
    const [a, b] = i % 2 ? [y0 + 0.5, y0 + h - 0.5] : [y0 + h - 0.5, y0 + 0.5];
    m.bar(
      [
        [p[0], a, p[1]],
        [q[0], b, q[1]],
      ],
      0.09,
      tube,
      4,
    );
  });
  m.run(
    over(side).map(([x, , z]): Vec => [x, y0 + 0.4, z]),
    [
      [-0.1, 0],
      [0.1, 0],
      [0.1, 0.18],
      [-0.1, 0.18],
      [-0.1, 0],
    ],
    tube,
  );
  m.run(
    over(side).map(([x, , z]): Vec => [x, y0 + h - 0.5, z]),
    [
      [-0.1, 0],
      [0.1, 0],
      [0.1, 0.18],
      [-0.1, 0.18],
      [-0.1, 0],
    ],
    tube,
  );
  m.run(
    over(side).map(([x, , z]): Vec => [x, y0 + 0.15, z]),
    [
      [0, 0],
      [0, 0.1],
    ],
    led("#dff0ff", 1.1),
  );
  m.fine = false;
}

export const forecourt = () =>
  place(COURT, 450, (m) => {
    basins(m);
    circle(m);
    steps(m);
    apron(m);
    pavilion(m);
  });
export const boulevard = () => place(ROAD, 450, pavement);
export const metroWalk = () => place(WALKWAY, 420, link);
export const COURT: Point = [-180, -115];
export const ROAD: Point = [-90, -190];
export const WALKWAY: Point = [-100, -255];
