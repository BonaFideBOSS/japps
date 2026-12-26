// Towers that frame the views round the Opera and the forecourt: Burj Vista,
// Address Residences Dubai Opera, Il Primo and Boulevard Plaza. Outlines as
// mapped, heights as published, fronts after pictures of 2026.
import {
  type Finish,
  facade,
  finned,
  grow,
  lamp,
  type Model,
  metal,
  paint,
  stone,
  type Vec,
} from "./coat";
import {
  along,
  beside,
  COOL,
  groundAt,
  HEDGE,
  lay,
  over,
  PALE,
  place,
  ROCK,
  smooth,
  WARM,
} from "./downtown-kit";
import { capitals, inscription } from "./downtown-words";
import type { Point } from "./kit";
import { led } from "./marina-walk-skin";

const span = (line: Point[]) =>
  line.reduce(
    (s, p, i) =>
      i ? s + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0,
    0,
  );

/**
 * Walls in courses of `each` storeys whose windows are half a window further
 * along in every other one, like bricks. The outside is on the right.
 */
function bond(
  m: Model,
  line: Point[],
  [from, to]: [number, number],
  each: number,
  {
    pane,
    storey,
    ...rest
  }: {
    pane: number;
    storey: number;
    band: number;
    pier: number;
    depth: number;
  },
  wall: string,
  glass: string,
) {
  // Drawn from the other end, a wall of so many and a half windows is shifted.
  // Finishes know widths in steps of 5 cm, so take the one that comes closest.
  const l = span(line);
  let fit = pane;
  let best = 1;
  for (let k = Math.ceil(pane * 17); k <= pane * 23; k++) {
    const off = Math.abs(((l / (k / 20)) % 1) - 0.5);
    if (off < best) [best, fit] = [off, k / 20];
  }
  const finish = facade(wall, glass, { pane: fit, storey, ...rest });
  const n = line.length - 1;
  for (let k = from, row = 0; k < to; k += each, row++) {
    const [y0, y1] = [k * storey, Math.min(k + each, to) * storey];
    m.sheet(
      n,
      1,
      (u, v) => {
        const [a, b] = row % 2 ? [1 - u, 1 - v] : [u, v];
        const [x, z] = line[Math.round(a * n)];
        return [x, y0 + (y1 - y0) * b, z];
      },
      finish,
    );
  }
}

/** The outline with its outside on the right and its first corner again. */
function outside(ring: Point[]) {
  let sum = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    sum += x * v - u * z;
  });
  const way = sum > 0 ? [...ring].reverse() : [...ring];
  return [...way, way[0]];
}

// biome-ignore format: a list of places
const VISTA1: Point[] = [[-325.4, -158.2], [-319, -150.9], [-311.2, -155.7], [-306, -159.4], [-297, -166.9], [-290.2, -175.3], [-285, -183.5], [-280.3, -194.5], [-276.9, -205.9], [-283.8, -210.8], [-289.3, -212.7], [-296.6, -214], [-303.7, -213.3], [-307, -210.6], [-309.3, -207.3], [-311.4, -199.2], [-314.1, -192], [-322, -186], [-328.6, -182.4], [-331.8, -176.8], [-331.3, -169.3], [-328.3, -161.5]];
// biome-ignore format: a list of places
const VISTA2: Point[] = [[-375.2, -94.5], [-369.4, -98.8], [-362.4, -110.4], [-358.3, -122], [-354.6, -137.7], [-354.6, -151.9], [-361.2, -154.3], [-369.4, -152.5], [-374.6, -146.9], [-380.8, -131.9], [-383.4, -116.4], [-383.2, -106.5], [-380.5, -99.9]];

function vista(m: Model) {
  const box = { pane: 3.3, storey: 3.72, band: 0.17, pier: 0.13, depth: 0.75 };
  const frame = stone("#b5aea0", 0.3);
  for (const [ring, floors] of [
    [VISTA1, 66],
    [VISTA2, 24],
  ] as [Point[], number][]) {
    const loop = outside(ring);
    bond(m, loop, [5, floors], 2, box, "#9f9a8c", "#2c544c");
    // Two tall storeys of clear glass under the boxes.
    m.sheet(
      loop.length - 1,
      1,
      (u, v) => {
        const [x, z] = loop[Math.round(u * (loop.length - 1))];
        return [x, v * 18.6, z];
      },
      facade("#a9a396", "#39605a", {
        pane: 6.6,
        storey: 9.3,
        band: 0.1,
        pier: 0.08,
        depth: 0.5,
      }),
    );
    const top = floors * 3.72;
    const rim = (y: number) => loop.map(([x, z]): Vec => [x, y, z]);
    m.run(
      rim(top),
      [
        [0.5, 0],
        [0.5, 1.4],
        [-0.5, 1.4],
        [-0.5, 0],
      ],
      frame,
    );
    m.plate({ y: top + 0.2, p: ring }, paint("#8f8b82"));
    // Pale edges at the two narrow ends run the whole height.
    const sharp = floors > 30 ? [1, 8, 9] : [0, 5];
    for (const k of sharp) {
      const [x, z] = ring[k];
      m.box([x, 0, z], [0.8, top + 1.4, 0.8], frame, 0.6);
    }
    m.solid(
      ring.map(([x, z]): Point => {
        const [cx, cz] = middle(ring);
        return [cx + (x - cx) * 0.6, cz + (z - cz) * 0.6];
      }),
      top,
      top + 4.5,
      metal("#8c8f8d"),
      paint("#8f8b82"),
    );
  }
}

const middle = (ring: Point[]): Point => [
  ring.reduce((s, p) => s + p[0], 0) / ring.length,
  ring.reduce((s, p) => s + p[1], 0) / ring.length,
];

/** One of the two slabs: broad fronts like brickwork, ends with balconies. */
function slab(m: Model, ring: Point[], floors: number, low: number) {
  const storey = 3.72;
  const loop = outside(ring);
  const [y0, y1] = [4, floors - low];
  // The roof is highest over the north-east corner, where a line of light runs
  // up between the two kinds of front, and falls away from it on both sides.
  const corner = ring.reduce((a, b) => (b[0] - b[1] > a[0] - a[1] ? b : a));
  const reach = Math.max(
    ...ring.map((p) => Math.hypot(p[0] - corner[0], p[1] - corner[1])),
  );
  const peak = (p: Point) => {
    const s = 1 - Math.hypot(p[0] - corner[0], p[1] - corner[1]) / reach;
    return (y1 + low * Math.max(s, 0.03)) * storey;
  };
  const stone = "#b9c0c4";
  for (let i = 0; i < 4; i++) {
    const [a, b] = [loop[i], loop[i + 1]];
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // Outwards is right of the way: x to the east, z to the south.
    const [nx, nz] = [-(b[1] - a[1]) / w, (b[0] - a[0]) / w];
    const brick = nx + nz > 0.2;
    const n = w > 30 ? 6 : 3;
    const line = Array.from({ length: n + 1 }, (_, k): Point => {
      const t = k / n;
      const out = (w > 30 ? 2.2 : 0.8) * 4 * t * (1 - t);
      return [
        a[0] + (b[0] - a[0]) * t + nx * out,
        a[1] + (b[1] - a[1]) * t + nz * out,
      ];
    });
    const part = (from: number, to: (p: Point) => number, finish: Finish) =>
      m.sheet(
        n,
        1,
        (u, v) => {
          const p = line[Math.round(u * n)];
          return [p[0], from + (to(p) - from) * v, p[1]];
        },
        finish,
      );
    // Bricks of glass to the east and south, long balconies north and west.
    if (brick)
      bond(
        m,
        line,
        [y0, y1],
        1,
        { pane: 5.6, storey, band: 0.12, pier: 0.045, depth: 0.45 },
        stone,
        "#17222f",
      );
    const flat = facade(brick ? stone : "#8b8f93", "#141c26", {
      pane: brick ? 5.6 : 7.5,
      storey,
      band: brick ? 0.12 : 0.2,
      pier: brick ? 0.05 : 0.07,
      depth: brick ? 0.45 : 1,
    });
    part((brick ? y1 : y0) * storey, peak, flat);
    m.run(
      line.map((p): Vec => [p[0], peak(p), p[1]]),
      [
        [0.15, -0.6],
        [0.15, 0.5],
        [-0.4, 0.5],
      ],
      metal("#9aa0a4", 0.1),
    );
  }
  const p = loop.slice(0, 4);
  m.sheet(
    1,
    1,
    (u, v) => {
      const q = p[v ? (u ? 2 : 3) : u ? 1 : 0];
      return [q[0], peak(q) - 0.4, q[1]];
    },
    paint("#6f7376"),
  );
  m.box(
    [corner[0], y0 * storey, corner[1]],
    [0.4, peak(corner) - y0 * storey, 0.4],
    led("#ffdca0", 0.1),
    0.4,
  );
}

// biome-ignore format: a list of places
const PODIUM: Point[] = [[-247.2, -32.6], [-239.8, -39.1], [-244.9, -47.9], [-250.3, -56.6], [-255.9, -65], [-261.8, -73.3], [-258, -75.9], [-255.1, -77.9], [-268.9, -96.3], [-307.5, -63.9], [-317.2, -31.6], [-303.5, -26.8], [-307.2, -16.6], [-271.7, -4], [-284.5, 23.4], [-269.4, 52.3], [-218.6, 44.5], [-221.9, 31.2], [-225.8, 18], [-230.3, 5], [-235.4, -7.8], [-241, -20.3]];

/** Restaurants under a folded pale canopy, below the two slabs. */
function restaurants(m: Model) {
  const g = groundAt(-245, 0);
  const pale = metal("#c9beab", 0.42);
  const at = (y: number, line: Point[]) => line.map(([x, z]): Vec => [x, y, z]);
  // Core of dark glass, three storeys tall.
  m.tower(
    [
      { y: g - 1, p: PODIUM },
      { y: g + 13.4, p: PODIUM },
    ],
    facade("#54524f", "#2e3438", {
      pane: 1.5,
      storey: 4.6,
      band: 0.08,
      pier: 0.05,
      depth: 0.3,
    }),
    paint("#8f8c84"),
  );
  // biome-ignore format: a list of places
  const south: Point[] = [[-247.2, -32.6], [-241, -20.3], [-235.4, -7.8], [-230.3, 5], [-225.8, 18], [-221.9, 31.2], [-218.6, 44.5], [-233, 46.8]];
  const street = [...south].reverse();
  // Balcony over the shops, glass above it and the canopy with its lit soffit.
  m.run(
    at(g + 4.9, street),
    [
      [-0.3, 0],
      [3.4, 0],
      [3.7, 1.1],
      [3.4, 1.1],
      [3.2, 0.35],
      [-0.3, 0.35],
    ],
    pale,
  );
  m.run(
    at(g + 6, beside(street, 3.4)),
    [
      [0.02, 0],
      [0.02, 0.85],
    ],
    paint("#565d5c"),
  );
  m.run(
    at(g + 6, beside(street, 1.2)),
    [
      [0, -0.6],
      [0, 5.6],
    ],
    facade("#3b3835", "#33383a", {
      pane: 2.4,
      storey: 5.6,
      band: 0.05,
      pier: 0.05,
      depth: 0.2,
    }),
  );
  m.run(
    at(g + 11.6, street),
    [
      [-0.4, 0],
      [5.2, 0.5],
      [5.6, 1.7],
      [0.6, 2.5],
      [-0.4, 2.5],
    ],
    pale,
  );
  m.run(
    at(g + 11.52, street),
    [
      [1, 0.1],
      [4.6, 0.44],
    ],
    paint("#d8bf94", 1),
  );
  // The shops shine on the ground floor.
  m.run(
    at(g, beside(street, 0.25)),
    [
      [0, 0.1],
      [0, 4.8],
    ],
    facade("#4a4643", "#3d4344", {
      pane: 1.6,
      storey: 4.8,
      band: 0.05,
      pier: 0.05,
      depth: 0.2,
    }),
  );
  for (const {
    at: [x, z],
    turn,
  } of along(beside(street, 3), 9, 5))
    m.box([x, g, z], [0.5, 4.9, 0.5], pale, turn);
  m.at(-227.9, g + 5.1, 9.6, 1.9, () => {
    capitals(m, "ARROGANTE", [-9, 0, 3.8], 0.62, COOL);
  });
  m.at(-223.6, g + 7.6, 26, 1.85, () =>
    capitals(m, "SALVAJE", [0, 0, 1.75], 0.8, COOL),
  );
  // Red wall with its name in one stroke, on a base of stone behind a hedge.
  const red: Point[] = [
    [-239.8, -39.1],
    [-244.9, -47.9],
    [-250.3, -56.6],
    [-255.9, -65],
    [-261.8, -73.3],
  ];
  const side = red;
  m.run(
    at(g, beside(side, 0.9)),
    [
      [0, 0],
      [0, 2],
      [-1, 2],
    ],
    ROCK,
  );
  m.run(
    at(g + 2, beside(side, 0.6)),
    [
      [0, 0],
      [0, 5.4],
    ],
    paint("#74403a", 0.4),
  );
  m.run(
    at(g + 7.4, side),
    [
      [-0.4, 0],
      [4.8, 0.5],
      [5.2, 1.9],
      [0.4, 2.6],
      [-0.4, 2.6],
    ],
    pale,
  );
  m.run(
    at(g + 7.3, side),
    [
      [1, 0.16],
      [4.2, 0.45],
    ],
    paint("#d8bf94", 1),
  );
  const [a, b] = [red[3], red[1]];
  m.at((a[0] + b[0]) / 2, g + 3.1, (a[1] + b[1]) / 2, 2.13, () =>
    inscription(m, "oltremare", [0, 0, 0.85], 1.9, lamp("#f6dcc8", 1)),
  );
  m.run(
    over(beside(side, 3.4), 0.1),
    [
      [0.7, 0],
      [0.7, 1],
      [-0.7, 1],
      [-0.7, 0],
    ],
    HEDGE,
  );
  // Beds and low walls between the terrace and the promenade.
  for (const part of [
    street.slice(1, 3),
    street.slice(3, 5),
    street.slice(5, 7),
  ])
    m.run(
      over(beside(part, 7.2), 0.1),
      [
        [0.75, 0],
        [0.75, 0.75],
        [-0.75, 0.75],
        [-0.75, 0],
      ],
      HEDGE,
    );
  m.fine = true;
  const lit = paint("#e9b56a", 1);
  for (const {
    at: [x, z],
  } of along(beside(street, 3.2), 3.2))
    m.box([x, g + 11.72, z], [0.3, 0.04, 0.3], WARM);
  for (const {
    at: [x, z],
  } of along(beside(street, 2.6), 4.4))
    m.box([x, g + 7.4, z], [0.5, 0.5, 0.5], lit, 0.7);
  m.fine = false;
}

// biome-ignore format: a list of places
const DRUM: Point[] = [[-261.4, 107.7], [-259.4, 113.8], [-255.1, 118.3], [-249.4, 120.9], [-224.8, 127.7], [-216.9, 128], [-209.6, 124.9], [-204.3, 119], [-202.1, 111.4], [-201.8, 96], [-202.4, 83.7], [-204.8, 71.3], [-208.6, 61], [-212, 57.7], [-216.3, 55.9], [-221.1, 55.7], [-249.4, 58.8], [-257.9, 63.4], [-264.2, 70.8], [-267.3, 80], [-266.8, 89.7]];
// biome-ignore format: a list of places
const PRIMO: Point[] = [[-261.4, 107.7], [-259.4, 113.8], [-252.4, 119.9], [-242.0, 123.0], [-237.5, 121.4], [-234.3, 117.9], [-225.7, 99.3], [-217.7, 89.1], [-216.1, 84.4], [-217.1, 79.5], [-228.2, 68.6], [-234.5, 68.2], [-241.1, 74.0], [-249.9, 83.9], [-256.7, 95.3]];

function primo(m: Model) {
  const g = groundAt(-225, 95);
  const beige = stone("#cdbfaa", 0.34);
  const base = outside(DRUM);
  const at = (y: number, line: Point[]) => line.map(([x, z]): Vec => [x, y, z]);
  // Podium: shops between stone piers, a band of glass, a round upper floor.
  m.run(
    at(g, base),
    [
      [0, -0.5],
      [0, 5.6],
    ],
    facade("#c0b19c", "#2a2b33", {
      pane: 5.4,
      storey: 7,
      band: 0.14,
      pier: 0.2,
      depth: 0.6,
    }),
  );
  m.run(
    at(g + 5.6, base),
    [
      [-0.2, 0],
      [0.5, 0],
      [0.5, 0.7],
      [-2.6, 0.7],
    ],
    beige,
  );
  const upper = beside(base, -2.4, false);
  m.run(
    at(g + 6.2, upper),
    [
      [0, 0],
      [0, 7],
    ],
    facade("#7b746b", "#3c4a50", {
      pane: 2.1,
      storey: 7,
      band: 0.06,
      pier: 0.07,
      depth: 0.3,
    }),
  );
  m.run(
    at(g + 6.3, base),
    [
      [0.2, 0],
      [0.2, 1.1],
    ],
    paint("#5f6f6c"),
  );
  m.run(
    at(g + 13.2, upper),
    [
      [-0.2, 0],
      [0.9, 0.1],
      [0.9, 1.7],
      [-3, 1.7],
    ],
    beige,
  );
  const top = beside(base, -7, false);
  m.run(
    at(g + 14.6, top),
    [
      [0, 0],
      [0, 5.6],
    ],
    facade("#7b746b", "#3f5a58", {
      pane: 1.6,
      storey: 5.6,
      band: 0.06,
      pier: 0.1,
      depth: 0.3,
    }),
  );
  m.run(
    at(g + 20, top),
    [
      [-0.4, 0],
      [1.1, 0.1],
      [1.1, 1.5],
      [-0.4, 1.5],
    ],
    paint("#6b7f78", 0.3),
  );
  lay(m, top.slice(0, -1), 21.2 + g, PALE, { level: 0 });
  m.run(
    at(g + 21.2, beside(top, -1.2)),
    [
      [0.8, 0],
      [0.8, 1],
      [-0.8, 1],
      [-0.8, 0],
    ],
    HEDGE,
  );
  // The tower: tall bays of glass and of balconies between stone fins.
  const loop = outside(PRIMO);
  const [y0, y1] = [g, 330];
  const ring = smooth(loop.slice(0, -1), 2, true);
  const shell = [...ring, ring[0]];
  const pane = span(shell) / 60;
  m.run(
    at(0, shell),
    [
      [0, y0],
      [0, y1],
    ],
    facade("#d3c5b3", "#6f6a7e", {
      pane,
      storey: 3.95,
      band: 0.1,
      pier: 0.22,
      depth: 0.25,
    }),
  );
  // biome-ignore format: a list of sizes
  const crown: [number, number][] = [[y1, 0], [340, -1.2], [348, -3.4], [353, -6.4], [356, -10.5]];
  for (let i = 1; i < crown.length; i++) {
    const [[h0, d0], [h1, d1]] = [crown[i - 1], crown[i]];
    const [a, b] = [beside(shell, d0, false), beside(shell, d1, false)];
    m.sheet(
      shell.length - 1,
      1,
      (u, v) => {
        const k = Math.round(u * (shell.length - 1));
        const p = v ? b[k] : a[k];
        return [p[0], v ? h1 : h0, p[1]];
      },
      metal("#a39a92", 0.12),
    );
  }
  m.plate(
    { y: 356, p: beside(shell, -10.5, false).slice(0, -1) },
    metal("#77736e"),
  );
  const line = led("#ffdca0", 0.1);
  along(shell, pane * 2.5, pane * 0.5).forEach(({ at: [x, z], turn }, i) => {
    // Balconies fill every other pair of bays.
    if (i % 2)
      m.at(x, 0, z, turn, () => {
        const w = pane * 1.9;
        m.sheet(
          1,
          1,
          (u, v) => [(u - 0.5) * w, 30 + v * 286, 0.12],
          facade("#8d857d", "#1f262e", {
            pane: w,
            storey: 3.95,
            band: 0.3,
            pier: 0.03,
            depth: 1.2,
          }),
        );
      });
    m.box([x, y0, z], [0.5, y1 - y0 + 4, 0.7], i % 4 ? beige : line, turn);
  });
  m.at(-228.4, 318, 105, 1.04, () =>
    m.sheet(
      6,
      1,
      (u, v) => [(u - 0.5) * 17, v * 24, 1.2 + 2.4 * Math.sin(u * Math.PI)],
      finned("#5f5c5a", "#33363a", 5, 0.9),
    ),
  );
}

// biome-ignore format: a list of places
const PLAZA: [Point[], number][] = [
  [[[104.3, -341.8], [105.3, -311.6], [35.1, -315.3], [34.5, -333.5]], 168.5],
  [[[-88, -317.1], [-42.1, -278], [-26.9, -306.3], [-82, -328.3]], 141],
];

/** Two leaves of dark glass whose edges bend together towards the top. */
function plaza(m: Model) {
  for (const [corners, high] of PLAZA) {
    const [cx, cz] = middle(corners);
    const wide =
      high > 150 ? [corners[2], corners[1]] : [corners[0], corners[1]];
    const w = Math.hypot(wide[1][0] - wide[0][0], wide[1][1] - wide[0][1]);
    const [ux, uz] = [
      (wide[1][0] - wide[0][0]) / w,
      (wide[1][1] - wide[0][1]) / w,
    ];
    const deep = high > 150 ? 24 : 27;
    const n = 10;
    const levels = 10;
    const half = (t: number, s: number) =>
      (w / 2) * (1 - (s > 0 ? 0.2 : 0.62) * t ** 2.4);
    const skin = facade("#4a5a68", "#16273c", {
      pane: 1.6,
      storey: 4,
      band: 0.09,
      pier: 0.05,
      depth: 0.12,
    });
    const body = high * 0.97;
    for (const face of [1, -1])
      m.sheet(
        n,
        levels,
        (u, v) => {
          const s = (u - 0.5) * 2 * face;
          const t = v;
          const x = s * half(t, s);
          // The top falls away to one side.
          const y = Math.min(
            v * body,
            body - Math.max(0.35 - s, 0) * 9 * t ** 6,
          );
          const z =
            face *
            (deep / 2) *
            (0.45 + 0.55 * Math.sqrt(Math.max(1 - s * s * 0.96, 0)));
          return [cx + ux * x - uz * z, y, cz + uz * x + ux * z];
        },
        skin,
      );
    for (const s of [-1, 1]) {
      const edge = Array.from({ length: levels + 1 }, (_, i): Vec => {
        const t = i / levels;
        const x = s * (half(t, s) + 0.4);
        return [cx + ux * x, Math.min(t * body + 2, high), cz + uz * x];
      });
      m.sheet(
        levels,
        1,
        (u, v) => {
          const [x, y, z] = edge[Math.round(u * levels)];
          const d = (v - 0.5) * deep * 0.66;
          return [x - uz * d, y, z + ux * d];
        },
        metal("#8fa0ac", 0.12),
      );
    }
  }
}

// biome-ignore format: a list of places
/** Height and outline of the towers on the shore south of Burj Park. */
const RESIDENCES: [number, Point[]][] = [
  // The Residences 8
  [150, [[18.4, 623.1], [17.9, 617.3], [-8.3, 620.2], [-6.7, 638.8], [0.4, 638.2], [0.8, 642.2], [5.2, 641.9], [4.8, 638.4], [14.5, 637.4], [14.1, 633.9], [24.4, 632.7], [23.1, 622.9]]],
  // The Residences 9
  [125, [[61.4, 650.8], [57.2, 651.8], [57.2, 652.6], [57.4, 662.6], [65.1, 661.6], [65.8, 663.4], [77.7, 660.1], [78.4, 661.7], [84.6, 659.6], [79.7, 645.8], [82.0, 645.1], [80.9, 642.1], [77.8, 641.5], [74.9, 641.4], [71.9, 642.3], [67.2, 644.7], [64.0, 647.4], [65.6, 651.8], [61.8, 652.8]]],
  // The Residences 4
  [85, [[-58.9, 483.6], [-56.8, 478.9], [-66.6, 474.6], [-70.5, 477.1], [-71.9, 478.5], [-74.5, 481.7], [-75.8, 484.7], [-76.2, 486.4], [-77.0, 490.5], [-77.1, 494.5], [-77.1, 497.4], [-78.5, 500.3], [-68.9, 505.2], [-67.4, 502.4], [-66.0, 503.1], [-60.3, 491.5], [-55.3, 493.3], [-52.7, 486.3]]],
  // The Residences 5
  [122, [[-32.0, 553.4], [-28.2, 532.0], [-40.0, 530.0], [-40.7, 533.9], [-48.6, 532.5], [-50.8, 545.1], [-53.7, 544.5], [-56.2, 558.6], [-51.4, 559.5], [-51.8, 561.6], [-40.8, 563.5], [-40.4, 561.3], [-33.1, 562.6], [-32.1, 557.0], [-29.1, 557.6], [-28.5, 554.0]]],
  // The Residences 7
  [170, [[58.0, 565.6], [55.1, 561.7], [51.2, 557.9], [42.9, 562.1], [44.7, 565.2], [36.1, 569.1], [41.5, 577.2], [37.9, 579.3], [43.3, 589.0], [45.8, 587.9], [50.7, 594.0], [65.2, 585.5], [63.2, 581.0], [64.6, 580.4], [63.3, 576.9], [61.3, 571.3]]],
  // The Residences 6
  [76, [[24.4, 527.3], [30.2, 514.8], [30.3, 506.7], [23.9, 503.9], [14.9, 502.4], [7.9, 502.6], [2.7, 503.2], [0.8, 526.5]]],
  // The Residences 3
  [115, [[-120.3, 476.8], [-117.7, 478.7], [-114.7, 475.3], [-113.4, 476.3], [-109.5, 474.3], [-105.9, 471.7], [-103.1, 468.0], [-101.3, 464.1], [-100.1, 458.8], [-99.8, 456.3], [-99.8, 453.7], [-106.3, 447.7], [-111.2, 453.4], [-113.6, 451.3], [-119.9, 457.8], [-124.3, 453.9], [-130.2, 460.3], [-128.9, 461.3], [-132.9, 465.9], [-126.9, 470.3], [-127.7, 471.2]]],
  // The Residences 1
  [140, [[-177.1, 403.6], [-174.1, 409.0], [-156.8, 397.0], [-158.9, 388.9], [-161.8, 382.1], [-167.1, 372.2], [-170.8, 368.4], [-176.5, 372.0], [-175.5, 375.1], [-184.7, 381.0], [-185.2, 381.3], [-187, 387.4], [-183.6, 394.7], [-178.9, 404.6]]],
];

/** Corners cut where a street of the map passes; the walls beside them stay straight. */
const CUT: Point[] = [
  [30.2, 514.8],
  [-185.2, 381.3],
  [-187, 387.4],
];

/**
 * Sand stone with small windows on the straight sides, a curved wall of
 * sea-green glass towards the lake that rises above them.
 */
function shore(m: Model) {
  const sand = facade("#c3a585", "#456f6b", {
    pane: 3.1,
    storey: 3.3,
    band: 0.42,
    pier: 0.46,
    depth: 0.25,
  });
  const sea = facade("#8faea4", "#2c7a74", {
    pane: 1.55,
    storey: 3.3,
    band: 0.1,
    pier: 0.05,
    depth: 0.1,
  });
  const cream = stone("#cfb898", 0.3);
  const white = paint("#d9d3c6");
  for (const [high, ring] of RESIDENCES) {
    const loop = outside(ring);
    const n = loop.length - 1;
    const way = loop
      .slice(1)
      .map((p, i) => Math.atan2(p[1] - loop[i][1], p[0] - loop[i][0]));
    const long = loop
      .slice(1)
      .map((p, i) => Math.hypot(p[0] - loop[i][0], p[1] - loop[i][1]));
    const bend = (i: number) => {
      const d = way[(i + 1) % n] - way[(i + n) % n];
      return Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
    };
    const cut = (p: Point) => CUT.some(([x, z]) => p[0] === x && p[1] === z);
    const round = way.map(
      (_, i) =>
        long[i] < 12 &&
        !cut(loop[i]) &&
        !cut(loop[i + 1]) &&
        (bend(i) < 0.6 || bend(i - 1 + n) < 0.6) &&
        (bend(i) > 0.02 || bend(i - 1 + n) > 0.02),
    );
    for (let i = 0; i < n; i++) {
      const glass = round[i];
      const top = glass ? high : high - 7;
      const side = (y0: number, y1: number, finish: Finish) =>
        m.sheet(
          1,
          1,
          (u, v) => {
            const [x, z] = loop[i + u];
            return [x, y0 + (y1 - y0) * v, z];
          },
          finish,
        );
      side(0, 9.9, cream);
      side(9.9, top, glass ? sea : sand);
      if (!glass) {
        const [a, b] = [loop[i], loop[i + 1]];
        m.run(
          [
            [a[0], top, a[1]],
            [b[0], top, b[1]],
          ],
          [
            [0.5, -0.5],
            [0.5, 0.5],
            [-0.8, 0.5],
          ],
          cream,
        );
      }
      // Balconies where the glass meets the stone.
      const next = (i + 1) % n;
      if (glass !== round[next]) {
        const [x, z] = loop[i + 1];
        m.fine = true;
        for (let y = 16.5; y < high - 12; y += 6.6)
          m.box([x, y, z], [3, 0.26, 3], white, way[i]);
        m.fine = false;
      }
    }
    m.plate({ y: high - 6.6, p: ring }, paint("#a4937c"));
    const [cx, cz] = middle(ring);
    const core = ring.map(
      ([x, z]): Point => [cx + (x - cx) * 0.62, cz + (z - cz) * 0.62],
    );
    m.solid(core, high - 7, high + 2, sand, white);
    m.solid(
      core.map(([x, z]): Point => [cx + (x - cx) * 1.18, cz + (z - cz) * 1.18]),
      high + 2,
      high + 2.6,
      white,
      white,
    );
  }
}

export const residences = () => place(SHORE_AT, 500, shore);
export const SHORE_AT: Point = [-60, 490];
export const burjVista = () => place(VISTA_AT, 500, vista);
export const operaResidences = () =>
  place(RESIDENCES_AT, 420, (m) => {
    restaurants(m);
    // biome-ignore format: a list of places
    slab(m, [[-300.5, -28.3], [-279.1, -20.9], [-263.3, -66.7], [-284.7, -74]], 61, 5);
    // biome-ignore format: a list of places
    slab(m, [[-281.3, 22.2], [-270.9, 42.1], [-229.4, 20.2], [-239.8, 0.3]], 69, 6);
  });
// biome-ignore format: a list of places
const GRANDE: Point[] = [[-291.6, 291.8], [-260.3, 291.5], [-260.8, 228.2], [-292.1, 228.5]];

/** Grande: pale piers from top to bottom with dark balconies between them. */
export const grande = () =>
  place(GRANDE_AT, 420, (m) => {
    const loop = outside(GRANDE);
    const at = (y: number, d = 0) => {
      const line = beside(loop.slice(0, -1), d, true);
      return [...line, line[0]].map(([x, z]): Vec => [x, y, z]);
    };
    const face = facade("#c9cdca", "#46545a", {
      pane: 3.15,
      storey: 3.75,
      band: 0.16,
      pier: 0.36,
      depth: 0.8,
    });
    m.run(
      at(0),
      [
        [0, 18.75],
        [0, 262.5],
      ],
      face,
    );
    m.run(
      at(0, 2.2),
      [
        [0, 0],
        [0, 17],
      ],
      facade("#c4c6c2", "#3f5357", {
        pane: 3.15,
        storey: 5.6,
        band: 0.12,
        pier: 0.08,
        depth: 0.3,
      }),
    );
    m.run(
      at(17, 2.2),
      [
        [0, 0],
        [0.6, 0.1],
        [0.6, 1.6],
        [-4, 1.6],
      ],
      paint("#c9cdca", 0.2),
    );
    // Broader piers divide each side; the top steps back once.
    for (const {
      at: [x, z],
      turn,
    } of along(loop, 15.75, 7.9))
      m.box([x, 18, z], [1.7, 249, 1.1], paint("#d3d6d3"), turn);
    m.run(
      at(262.5),
      [
        [0.6, -1],
        [0.6, 1.6],
        [-0.6, 1.6],
      ],
      paint("#d3d6d3"),
    );
    m.plate({ y: 262.8, p: GRANDE }, paint("#8f918f"));
    m.tower(
      [
        { y: 262.8, p: grow(GRANDE, -5) },
        { y: 270, p: grow(GRANDE, -5) },
      ],
      face,
      paint("#8f918f"),
    );
  });
export const GRANDE_AT: Point = [-276, 260];
export const ilPrimo = () => place(PRIMO_AT, 420, primo);
export const boulevardPlaza = () => place(PLAZA_AT, 420, plaza);
export const VISTA_AT: Point = [-330, -160];
export const RESIDENCES_AT: Point = [-262, -5];
export const PRIMO_AT: Point = [-236, 94];
export const PLAZA_AT: Point = [10, -315];
