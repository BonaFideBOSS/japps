// Mall of the Emirates, the long car park front towards Al Barsha and the two
// parking decks on its roof. Arches, bays and heights after MOE-017, 028, 029,
// 030, 034, 035 and 037; the added upper storey after a drive of 2025. Aisles
// as mapped; the solar roofs after MOE-048 and 049.
import { lamp, type Model, metal, paint, tile, weave } from "./coat";
import {
  type Arch,
  CREAM,
  DEEP,
  Front,
  type Lights,
  logo,
  mallName,
  part,
  plot,
  swell,
  TAN,
  WHITE,
} from "./emirates-mall-kit";
import type { Point } from "./kit";

/** Parapets of the older western half and of the raised eastern half. */
const [LOW, HIGH] = [18, 22.5];
const [DECK, DECK_EAST] = [LOW - 1.4, HIGH - 1.5];
const SLAB = paint("#a99478", 0.3);
const FLOOR = paint("#77736b");
const BLUE = paint("#3d5f8c", 0.3);
const LATTICE = weave("#b3a288", "#574b3f", 0.34, 0.12);
const NIGHT = "#5d6757";
const DAY = "#2e2c29";

/** Parking floors behind an open front, from s0 to s1 along it. */
function floors(
  f: Front,
  lights: Lights,
  s0: number,
  s1: number,
  top: number,
  { d = 0, back = -5.5, rails = true } = {},
) {
  const [a, b] = [f.at(s0, 0, back), f.at(s1, 0, back)];
  const levels = [0, 6.2, 11.6, ...(top > 20 ? [17.4] : [])];
  levels.forEach((y, i) => {
    const up = (levels[i + 1] ?? top - 1.2) - 1;
    lights.wall([a[0], a[2]], [b[0], b[2]], i ? y : DEEP, up, NIGHT, DAY);
    // Tubes of light under the ceiling and the columns before the back wall.
    const [c, e] = [f.at(s0, 0, back + 0.3), f.at(s1, 0, back + 0.3)];
    lights.wall(
      [c[0], c[2]],
      [e[0], e[2]],
      up - 0.75,
      up - 0.55,
      "#eef3e2",
      "#5c5a55",
    );
    for (let s = s0 + 4.4; s < s1; s += 8.9) {
      f.flat(FLOOR, s - 0.4, s + 0.4, y + 1.6, up, back + 0.7);
      f.flat(BLUE, s - 0.4, s + 0.4, i ? y : DEEP, y + 1.6, back + 0.7);
    }
    if (!i) return;
    f.flat(SLAB, s0, s1, y - 1, y, d - 0.35);
    f.quad(
      FLOOR,
      [s0, y, d - 0.35],
      [s1, y, d - 0.35],
      [s1, y, back],
      [s0, y, back],
    );
    f.quad(
      SLAB,
      [s0, y - 1, back],
      [s1, y - 1, back],
      [s1, y - 1, d - 0.35],
      [s0, y - 1, d - 0.35],
    );
    if (rails) f.railing(s0, s1, y, d - 0.3);
  });
}

/** Two small arches over a big one: the bay repeated along the whole front. */
function bay(f: Front, s: number, w: number, top: number) {
  const depth = 0.9;
  f.arch(TAN, [s, s + w, DEEP, 10.7], {
    half: w / 2 - 1.05,
    spring: 6.7,
    tall: 3.3,
    depth,
  });
  f.block(CREAM, s, s + w, 10.7, 11.15, 0.22);
  const n = Math.max(Math.round(w / 4.4), 1);
  const q = w / n;
  for (let i = 0; i < n; i++)
    f.arch(CREAM, [s + i * q, s + (i + 1) * q, 11.15, 17], {
      half: q / 2 - 0.62,
      sill: 11.6,
      spring: 14.1,
      depth,
      steps: 6,
    });
  if (top > 20) {
    f.block(CREAM, s, s + w, 17, 17.4, 0.22);
    for (let i = 0; i < n; i++) {
      const [a, b] = [s + i * q, s + (i + 1) * q];
      f.flat(CREAM, a, b, 17.4, 18.5);
      f.flat(CREAM, a, a + 0.5, 18.5, 20.7);
      f.flat(CREAM, b - 0.5, b, 18.5, 20.7);
      f.quad(
        CREAM,
        [a + 0.5, 18.5, 0],
        [a + 0.5, 18.5, -0.8],
        [a + 0.5, 20.7, -0.8],
        [a + 0.5, 20.7, 0],
      );
    }
    f.flat(CREAM, s, s + w, 20.7, top);
  } else f.flat(CREAM, s, s + w, 17, top);
}

/** One wide pointed arch under a field of lattice, two floors high. */
function wide(f: Front, s: number, w: number, top: number) {
  const pier = 0.95;
  for (const a of [s, s + w - pier]) f.flat(TAN, a, a + pier, DEEP, 16.6);
  const opening: Arch = {
    half: w / 2 - pier - 0.1,
    sill: DEEP,
    spring: 8.8,
    tall: 6.4,
    depth: 0.9,
    steps: 12,
    reveal: CREAM,
  };
  f.arch(LATTICE, [s + pier, s + w - pier, DEEP, 16.6], opening);
  f.hood(CREAM, { ...opening, mid: s + w / 2, sill: 8.8 }, 0.35, 0.14);
  f.flat(CREAM, s, s + w, 16.6, top > 20 ? 17.4 : top);
  if (top > 20) {
    f.flat(CREAM, s, s + w, 20.7, top);
    f.flat(CREAM, s, s + w, 17.4, 18.5);
    const n = 3;
    for (let i = 0; i <= n; i++) {
      const c = s + (w * i) / n;
      f.flat(CREAM, Math.max(c - 0.5, s), Math.min(c + 0.5, s + w), 18.5, 20.7);
    }
  }
}

/** Coping along the top of a front. */
const coping = (f: Front, s0: number, s1: number, y: number, d = 0) => {
  f.block(CREAM, s0, s1, y - 0.45, y, d + 0.25, d);
  f.quad(CREAM, [s0, y, d], [s1, y, d], [s1, y, d - 0.45], [s0, y, d - 0.45]);
  f.quad(
    CREAM,
    [s1, y - 1.5, d - 0.45],
    [s0, y - 1.5, d - 0.45],
    [s0, y, d - 0.45],
    [s1, y, d - 0.45],
  );
};

/** Wing of an entrance: a horseshoe opening three floors high. */
function wing(f: Front, s: number, w: number, d: number) {
  const top = 19.2;
  f.block(CREAM, s, s + w, top - 0.6, top, d + 0.2, d - 1);
  f.arch(CREAM, [s, s + w, DEEP, top - 0.6], {
    half: 3.35,
    bulge: 0.75,
    spring: 11.9,
    tall: 3.35,
    depth: 1.1,
    d,
    steps: 14,
  });
  f.hood(
    paint("#cbb48f", 0.3),
    { mid: s + w / 2, half: 4.15, sill: 10.3, spring: 11.9, tall: 4.15, d },
    0.55,
    0.16,
  );
  for (const [a, b] of [
    [s, d],
    [s + w, d],
  ])
    f.quad(
      CREAM,
      ...(a === s
        ? ([
            [a, DEEP, -1],
            [a, DEEP, b],
            [a, top, b],
            [a, top, -1],
          ] as const)
        : ([
            [a, DEEP, b],
            [a, DEEP, -1],
            [a, top, -1],
            [a, top, b],
          ] as const)
      ).map((q): [number, number, number] => [...q]),
    );
  f.crown(s, s + w, top, d + 0.15);
  f.flat(CREAM, s, s + w, top - 4, top + 1.5, -1);
}

/** The entrance front with the red sign and the name in two languages. */
function portal(m: Model, lights: Lights, at: Point, drop: number) {
  const f = new Front(m, [-41, 176.4], [11, 171.7]);
  const long = f.long;
  const [a, b] = [13.4, 39.8];
  const top = 24.7;
  const mid = (a + b) / 2;
  floors(f, lights, 0, a + 1, LOW, { d: 0.6 });
  floors(f, lights, b - 1, long, LOW, { d: 0.6 });
  wing(f, 0, a, 0.6);
  wing(f, b, long - b, 0.6);
  // Middle: piers, a low arched drive below and the great panel above it.
  const d = 1.9;
  const gate = 9;
  f.arch(CREAM, [a, b, DEEP, 7.4], {
    half: gate,
    spring: 4.6,
    tall: 1.3,
    depth: 1.6,
    d,
    steps: 12,
  });
  f.block(TAN, mid - gate - 0.7, mid + gate + 0.7, 6.05, 8.3, d + 0.12, d);
  f.flat(CREAM, a, b, 7.4, top, d);
  for (const s of [a, b])
    f.quad(
      CREAM,
      ...(s === a
        ? ([
            [s, DEEP, 0],
            [s, DEEP, d],
            [s, top, d],
            [s, top, 0],
          ] as [number, number, number][])
        : ([
            [s, DEEP, d],
            [s, DEEP, 0],
            [s, top, 0],
            [s, top, d],
          ] as [number, number, number][])),
    );
  const [p, q] = [f.at(mid - gate - 1, 0, -9), f.at(mid + gate + 1, 0, -9)];
  lights.wall([p[0], p[2]], [q[0], q[2]], DEEP, 6, "#6a6858", DAY);
  // Sunk square, disc on a stepped foot, sign and names.
  f.flat(TAN, mid - 9.4, mid + 9.4, 8.8, 23, d + 0.04);
  for (const [s0, s1, y0, y1] of [
    [mid - 9.8, mid - 9.4, 8.6, 23.4],
    [mid + 9.4, mid + 9.8, 8.6, 23.4],
    [mid - 9.8, mid + 9.8, 23, 23.4],
  ])
    f.block(CREAM, s0, s1, y0, y1, d + 0.3, d);
  const face = paint("#efe7d8", 0.75);
  const r = 8.4;
  const ring: [number, number, number][] = [
    [mid - 10.4, 8.3, d + 0.2],
    [mid + 10.4, 8.3, d + 0.2],
    [mid + 10.4, 9.4, d + 0.2],
    [mid + 9, 9.9, d + 0.2],
    [mid + 7.8, 10.3, d + 0.2],
    [mid + 7.1, 10.8, d + 0.2],
  ];
  for (let i = 0; i <= 24; i++) {
    const t = -0.44 + (i / 24) * (Math.PI + 0.88);
    ring.push([mid + Math.cos(t) * r, 14.6 + Math.sin(t) * r, d + 0.2]);
  }
  ring.push(
    [mid - 7.1, 10.8, d + 0.2],
    [mid - 7.8, 10.3, d + 0.2],
    [mid - 9, 9.9, d + 0.2],
    [mid - 10.4, 9.4, d + 0.2],
  );
  const heart: [number, number, number] = [mid, 14, d + 0.2];
  for (let i = 0; i < ring.length; i++)
    f.quad(face, heart, ring[i], ring[(i + 1) % ring.length]);
  logo(f, mid, 15.6, 5.2, d + 0.32);
  f.block(CREAM, a, b, top - 0.7, top, d + 0.2, d - 1.5);
  f.crown(a, b, top, d + 0.15);
  f.flat(CREAM, a, b, LOW, top + 1.5, -1.2);
  // Height bars before the way in.
  m.fine = true;
  for (const s of [mid + 1, mid + 8.4, b + 1.4, b + 9.6]) {
    const [x, , z] = f.at(s, 0, d + 0.6);
    for (let y = -0.4; y < 4.4; y += 0.8)
      m.box(
        [x, y, z],
        [0.34, 0.8, 0.34],
        paint(Math.round(y / 0.8) % 2 ? "#e8b62a" : "#2b2b2b"),
      );
  }
  f.block(paint("#e8b62a"), mid + 1, mid + 8.4, 4.3, 4.6, d + 0.7, d + 0.5);
  f.done();
  m.fine = false;
  const names = mallName(f, mid, 11.6, 14.2, d + 0.36, at, drop);
  f.done();
  return names;
}

/** Open ground floor, the climbing ramp and the arcade behind it. */
function ramp(m: Model, lights: Lights) {
  const f = new Front(m, [-217, 192.8], [-147, 185.6]);
  const long = f.long;
  const back = -11;
  // Lower deck on thin columns.
  f.block(CREAM, 0, long + 40, 5.2, 7.1, 1.2, 0);
  f.quad(FLOOR, [0, 6.2, 0], [long, 6.2, 0], [long, 6.2, back], [0, 6.2, back]);
  for (let s = 3; s < long; s += 8.8) {
    const [x, , z] = f.at(s, 0, 0.5);
    m.box([x, DEEP, z], [0.7, 5.3 - DEEP, 0.7], CREAM);
  }
  const [a, b] = [f.at(0, 0, back - 3), f.at(long, 0, back - 3)];
  lights.wall([a[0], a[2]], [b[0], b[2]], DEEP, 5.2, "#7d6236", DAY);
  // Ramp up to the roof.
  f.quad(CREAM, [6, 6.2, -5], [long, 14, -5], [long, 16.2, -5], [6, 8, -5]);
  f.quad(FLOOR, [6, 6.9, -5], [long, 15, -5], [long, 15, back], [6, 6.9, back]);
  f.quad(
    CREAM,
    [long, 14, -5.4],
    [6, 6.2, -5.4],
    [6, 8, -5.4],
    [long, 16.2, -5.4],
  );
  // Wall with a row of small arches under the parapet.
  const n = 16;
  const w = long / n;
  for (let i = 0; i < n; i++) {
    const s = i * w;
    f.arch(CREAM, [s, s + w, 11.15, 17], {
      half: 1.5,
      sill: 11.9,
      spring: 14,
      depth: 0.8,
      d: back,
      steps: 6,
    });
  }
  f.flat(TAN, 0, long, 6.2, 11.15, back);
  for (let i = 0; i < 4; i++)
    f.pane(paint(DAY), {
      mid: 7 + i * 10.4,
      half: 3.2,
      sill: 6.2,
      spring: 7.3,
      d: back + 0.06,
    });
  f.flat(CREAM, 0, long, 17, LOW, back);
  coping(f, 0, long, LOW, back);
  const [p, q] = [f.at(0, 0, back - 3), f.at(long, 0, back - 3)];
  lights.wall([p[0], p[2]], [q[0], q[2]], 11.4, 16.6, NIGHT, DAY);
  f.done();
  // Tall white piers with two wide arches between them.
  const g = new Front(m, [-147, 185.6], [-107, 181.7]);
  floors(g, lights, 0, g.long, LOW, { rails: false });
  const bays = [
    [0, 9.2, 0],
    [9.2, 19.8, 1],
    [19.8, 30.4, 1],
    [30.4, g.long, 0],
  ];
  for (const [s0, s1, arched] of bays) {
    const box: [number, number, number, number] = [s0, s1, 7, 16.8];
    if (arched)
      g.arch(CREAM, box, {
        half: (s1 - s0) / 2 - 0.7,
        spring: 9.6,
        tall: 5.6,
        depth: 0.9,
        steps: 12,
      });
    else {
      g.flat(CREAM, s0, s0 + 0.9, 7, 16.8);
      g.flat(CREAM, s1 - 0.9, s1, 7, 16.8);
    }
    const [x, , z] = g.at(s0 + 0.5, 0, -0.2);
    m.box([x, DEEP, z], [1, 9.6, 1], CREAM);
  }
  g.railing(0, g.long, 6.2, 0.9);
  g.railing(0, g.long, 11.6, -0.2);
  g.flat(CREAM, 0, g.long, 16.8, LOW);
  coping(g, 0, g.long, LOW);
  g.done();
}

/** The gate over the ramps at the south-west corner. */
function gateway(m: Model) {
  const ring: Point[] = [
    [-227, 173],
    [-225.6, 195.4],
    [-213.8, 194.3],
    [-215, 172],
  ];
  const top = 19.6;
  ring.forEach((a, i) => {
    const f = new Front(m, a, ring[(i + 1) % 4]);
    const w = f.long;
    f.arch(CREAM, [0, w, DEEP, top], {
      half: w / 2 - (i % 2 ? 1.5 : 2.4),
      spring: 8.6,
      tall: i % 2 ? 4.7 : 6.4,
      depth: 1,
      steps: 14,
    });
    f.flat(CREAM, 0, w, 14, top + 1.4, -1);
    f.crown(0, w, top, 0.15);
    f.done();
  });
  m.plate({ y: top + 0.1, p: swell(ring, -0.6) }, SLAB);
}

/** West wall between the yellow block and the gate. */
function westWall(m: Model, lights: Lights) {
  const f = new Front(m, [-237, 124], [-221.8, 147.4]);
  floors(f, lights, 0, f.long, LOW);
  const w = f.long / 3;
  for (let i = 0; i < 3; i++) bay(f, i * w, w, LOW);
  coping(f, 0, f.long, LOW);
  f.done();
  // Where the ramps come in the wall is open between piers.
  const g = new Front(m, [-221.8, 147.4], [-220.6, 173]);
  floors(g, lights, 0, g.long, LOW, { rails: false, back: -9 });
  for (let s = 0; s <= g.long; s += g.long / 3)
    g.block(CREAM, Math.max(s - 0.6, 0), s + 0.6, DEEP, 16, 0.2, -0.8);
  g.flat(CREAM, 0, g.long, 16, LOW);
  coping(g, 0, g.long, LOW);
  g.done();
}

/** The eastern end of the car park with the way in from the bridge. */
function eastWall(m: Model, lights: Lights) {
  const runs: [Point, Point, number][] = [
    [[253.3, 147.3], [291.6, 76.5], 9],
    [[290, 57.5], [282.5, -14.6], 8],
  ];
  for (const [a, b, n] of runs) {
    const f = new Front(m, a, b);
    floors(f, lights, 0, f.long, HIGH);
    for (let i = 0; i < n; i++) bay(f, (i * f.long) / n, f.long / n, HIGH);
    coping(f, 0, f.long, HIGH);
    f.done();
  }
  const g = new Front(m, [291.6, 76.5], [290, 57.5]);
  floors(g, lights, 0, g.long, HIGH, { rails: false, back: -9 });
  for (const s of [0.6, g.long / 2, g.long - 0.6])
    g.block(CREAM, s - 0.6, s + 0.6, DEEP, 16.6, 0.2, -0.8);
  g.flat(CREAM, 0, g.long, 16.6, HIGH);
  coping(g, 0, g.long, HIGH);
  g.done();
}

/** Outline of the older deck, and of the raised one east of it. */
const WEST_DECK: Point[] = [
  [-237, 124],
  [-229.8, 118.1],
  [-178, 75.9],
  [-159.2, 60.5],
  [-94, 54.2],
  [-84.8, 86.2],
  [28.1, 75.2],
  [28.6, 170.1],
  [11, 171.7],
  [-41, 176.4],
  [-107, 181.7],
  [-147, 185.6],
  [-148, 174.6],
  [-216, 181.6],
  [-221.7, 150.8],
];
const EAST_DECK: Point[] = [
  [28.1, 75.2],
  [26.3, 57],
  [33, 56.4],
  [31.3, 36.4],
  [55.9, 2],
  [65.3, -5.8],
  [103.7, -9.3],
  [224.8, -19],
  [272.5, -22.4],
  [282.5, -14.6],
  [290, 60.4],
  [291.6, 76.5],
  [255.3, 146.8],
  [253.3, 147.3],
  [133.4, 159.3],
  [28.6, 170],
];

/** Ends of the aisles, as mapped, between their rows of bays. */
const AISLES: [Point, Point][] = [
  [
    [-140, 84],
    [-135.6, 150],
  ],
  [
    [-124, 82],
    [-119, 148],
  ],
  [
    [-107, 82],
    [-102.6, 146],
  ],
  [
    [-90.8, 92],
    [-86, 146],
  ],
  [
    [-59.4, 96],
    [-55.4, 146],
  ],
  [
    [-42.6, 96],
    [-39.6, 150],
  ],
  [
    [-25.4, 96],
    [-20.2, 150],
  ],
  [
    [-5.3, 94],
    [0.2, 150],
  ],
  [
    [21, 94],
    [26, 146],
  ],
];
/** Middles of the double rows on the upper deck: x, z and length. */
const ROWS: [number, number, number][] = [
  [88, 33, 44],
  [113, 33, 46],
  [140, 31, 52],
  [160.5, 29, 52],
  [177, 27, 52],
  [194, 26, 52],
  [211, 24, 52],
  [229.5, 23, 50],
  [248, 24, 50],
  [264.5, 24, 50],
  [64, 104, 50],
  [81, 112, 52],
  [98, 110, 52],
  [116.5, 108, 52],
  [134.8, 106, 54],
  [168, 104, 54],
  [185, 103, 54],
  [201, 101, 54],
  [217.7, 99, 54],
  [234.4, 97, 48],
];
const TILT = 0.096;

const solar = tile("#1d2c47", 0.02);
const steel = metal("#dfe3e4", 0.1);

/** A sloping solar roof over two rows of parked cars. */
function carport(m: Model, [x, z, l]: [number, number, number]) {
  const y = DECK_EAST;
  m.at(x, y, z, TILT, () => {
    const [a, b] = [-l / 2, l / 2];
    const w = 5.4;
    m.sheet(
      1,
      1,
      (u, v) => [-w + 2 * w * v, 3.1 + 2.1 * v, b + (a - b) * u],
      solar,
      [l, 2 * w],
    );
    m.sheet(
      1,
      1,
      (u, v) => [-w + 2 * w * v, 3 + 2.1 * v, a + (b - a) * u],
      paint("#8b9094"),
    );
    for (const s of [-1, 1])
      m.box([s * w, s > 0 ? 4.9 : 2.85, 0], [0.16, 0.34, l], steel);
    const n = Math.round(l / 9);
    for (let i = 0; i <= n; i++) {
      const q = a + 1.2 + ((l - 2.4) * i) / n;
      m.box([0.2, 0, q], [0.34, 4, 0.34], steel);
      m.fine = true;
      m.bar(
        [
          [0.2, 1.7, q],
          [-4.4, 3.1, q],
        ],
        0.11,
        steel,
        4,
      );
      m.bar(
        [
          [0.2, 1.7, q],
          [4.4, 4.7, q],
        ],
        0.11,
        steel,
        4,
      );
      m.fine = false;
    }
    m.fine = true;
    for (const s of [-3.4, -1.7, 1.7, 3.4])
      m.box([s, 3.62 + s * 0.194, 0], [0.12, 0.2, l], steel);
    m.fine = false;
  });
}

function decks(m: Model) {
  const asphalt = paint("#84817b");
  m.plate({ y: DECK, p: WEST_DECK }, asphalt);
  m.plate({ y: DECK_EAST, p: EAST_DECK }, asphalt);
  // Step between both decks and the wall of the mall behind the upper one.
  const step = new Front(m, [28.1, 75.2], [28.6, 170]);
  step.flat(CREAM, 0, step.long, DECK, HIGH);
  coping(step, 0, step.long, HIGH);
  step.done();
  const line = paint("#e6e4da", 0.1);
  const strips = new Front(m, [0, 0], [1, 0]);
  const stripe = (x: number, y: number, z: number, w: number, d: number) => {
    // Lines run square to the front of the mall.
    const [c, s] = [Math.cos(TILT), Math.sin(TILT)];
    const q = (a: number, b: number): [number, number, number] => [
      x + a * c + b * s,
      y,
      z + b * c - a * s,
    ];
    strips.quad(
      line,
      q(-w / 2, d / 2),
      q(w / 2, d / 2),
      q(w / 2, -d / 2),
      q(-w / 2, -d / 2),
    );
  };
  m.fine = true;
  for (const [[x0, z0], [x1, z1]] of AISLES) {
    const l = Math.hypot(x1 - x0, z1 - z0);
    for (let k = 0; k <= l; k += 2.6)
      for (const e of [-1, 1]) {
        const t = k / l;
        stripe(
          x0 + (x1 - x0) * t + e * 5.6,
          DECK + 0.03,
          z0 + (z1 - z0) * t,
          5,
          0.12,
        );
      }
  }
  for (const [x, z, l] of ROWS) {
    const y = DECK_EAST + 0.03;
    for (let k = -l / 2; k <= l / 2; k += 2.6)
      stripe(x + k * Math.sin(TILT), y, z + k * Math.cos(TILT), 10.2, 0.12);
    // Raised kerb in the middle, where the posts stand.
    m.box([x, DECK_EAST, z], [0.9, 0.16, l], paint("#cfcabd"), TILT);
  }
  strips.done();
  // Lamps.
  const pole = metal("#c9cccd");
  for (const [x, z, y] of [
    [-99, 120, DECK],
    [-74, 160, DECK],
    [-34, 120, DECK],
    [-12, 160, DECK],
    [12, 120, DECK],
    [46, 64, DECK_EAST],
    [89, 66, DECK_EAST],
    [126, 64, DECK_EAST],
    [152, 145, DECK_EAST],
    [168, 63, DECK_EAST],
    [202, 60, DECK_EAST],
    [236, 60, DECK_EAST],
    [262, 110, DECK_EAST],
    [272, 62, DECK_EAST],
  ]) {
    m.bar(
      [
        [x, y, z],
        [x, y + 8.4, z],
      ],
      0.11,
      pole,
      6,
      0.07,
    );
    for (const e of [-1, 1])
      m.box([x + e * 0.8, y + 8.35, z], [1.1, 0.12, 0.34], pole);
    m.box([x, y + 8.29, z], [2.4, 0.05, 0.28], lamp("#ffe9c4", 1));
  }
  m.fine = false;
  for (const row of ROWS) carport(m, row);
  // Stair houses on the decks.
  for (const [p, w, d, y] of [
    [[33, 150], 9, 6, DECK_EAST],
    [[266, 128], 8, 6, DECK_EAST],
    [[-70, 90], 10, 7, DECK],
    [[-14, 160], 12, 5, DECK],
    [[150, 66], 9, 6, DECK_EAST],
  ] as [Point, number, number, number][])
    m.solid(plot(p, w, d, TILT), y, y + 3.8, CREAM, WHITE);
}

const AT: Point = [-14, 160];
export const SOUTH = part(
  "Mall of the Emirates, car park front",
  AT,
  4.1,
  800,
  (m, lights, drop) => {
    const names = portal(m, lights, AT, drop);
    ramp(m, lights);
    gateway(m);
    westWall(m, lights);
    eastWall(m, lights);
    // West of the entrance: seven bays and one wide arch.
    const west = new Front(m, [-107, 181.7], [-41, 176.4]);
    floors(west, lights, 0, west.long, LOW);
    const w = 8.9;
    for (const s of [0, 1, 2, 3]) bay(west, s * w + 0.4, w, LOW);
    west.flat(CREAM, 0, 0.4, DEEP, LOW);
    wide(west, 4 * w + 0.4, 11.6, LOW);
    const rest = (west.long - 4 * w - 12) / 2;
    for (const k of [0, 1]) bay(west, 4 * w + 12 + k * rest, rest, LOW);
    coping(west, 0, west.long, LOW);
    west.done();
    // East of it two low bays, then the raised part with three wide arches.
    const runs: [Point, Point, string][] = [
      [[11, 171.7], [28.6, 170.1], "bb"],
      [[28.6, 170.1], [133.4, 159.3], "bbbbbbwwwb"],
      [[133.4, 159.3], [253.3, 147.3], "bbbbbbbbbbbbb"],
    ];
    runs.forEach(([a, b, plan], k) => {
      const top = k ? HIGH : LOW;
      const f = new Front(m, a, b);
      floors(f, lights, 0, f.long, top);
      const unit =
        f.long / [...plan].reduce((sum, c) => sum + (c === "w" ? 1.3 : 1), 0);
      let s = 0;
      for (const c of plan) {
        const l = unit * (c === "w" ? 1.3 : 1);
        if (c === "w") wide(f, s, l, top);
        else bay(f, s, l, top);
        s += l;
      }
      coping(f, 0, f.long, top);
      f.done();
    });
    decks(m);
    return names;
  },
);
