// Dubai Digital Park: twin office blocks A with white frames and dark glass on
// both sides of a paved street, smaller blocks B round a square with two still
// pools, and the hotel between them. Outlines are the mapped ones; fronts
// follow SILICON-004 to -010.
import {
  type Finish,
  fabric,
  facade,
  finned,
  grow,
  lamp,
  louvres,
  Model,
  metal,
  oval,
  paint,
  paved,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import {
  before,
  block,
  DARK,
  drape,
  draped,
  LAWN,
  Land,
  Lettering,
  mix,
  outward,
  panel,
  STEEL,
  shifted,
  span,
  turnOf,
} from "./silicon-hub-kit";
import { type Mirrored, slabs, stillPools } from "./silicon-hub-pool";

export const DIGITAL: Point = [-310, 480];
const LAND = new Land(
  [-660, 330],
  14,
  [
    202, 203, 204, 205, 207, 208, 209, 211, 212, 213, 214, 215, 216, 218, 202,
    203, 205, 207, 208, 210, 211, 213, 215, 216, 218, 219, 221, 223, 203, 205,
    206, 208, 210, 212, 214, 216, 218, 220, 222, 224, 226, 229, 204, 206, 208,
    210, 213, 215, 217, 220, 222, 225, 227, 230, 233, 236, 206, 208, 211, 213,
    216, 219, 221, 224, 227, 230, 233, 236, 240, 244, 209, 211, 214, 217, 220,
    223, 226, 229, 233, 236, 240, 244, 248, 252, 212, 214, 217, 221, 224, 228,
    231, 235, 239, 244, 248, 252, 257, 262, 215, 218, 222, 225, 229, 233, 238,
    242, 247, 252, 257, 262, 267, 272,
  ],
);

const STONE = paved("#cdc2ae", 1.8, 0.9, 0.35);
const PLASTER = paint("#c8c1b4", 0.3);
const WALL = paint("#c6b18c", 0.2);
const SLAB = paved("#8c8272", 1.2, 0.6, 0.2);
const SLATE = paved("#6d6a66", 1.2, 0.6, 0.25);
const ROOF = paint("#9f998e");
/** Storeys of the glass, each of a tall and a low row of panes (-005). */
const ROW = 4.1;
const GLASS = facade("#1c2826", "#35625a", {
  pane: 1.5,
  storey: ROW,
  band: 0.02,
  pier: 0.04,
  depth: 0.05,
});
const SLITS = facade("#cdc2ae", "#1d2b30", {
  pane: 3.2,
  storey: 9.2,
  band: 0.09,
  pier: 0.62,
  depth: 0.5,
});
const SHOP = finned("#3c4144", "#51676a", 2.4, 4.6);
const PATCH = facade("#1e302e", "#33625c", {
  pane: 1.5,
  storey: 1.98,
  band: 0.04,
  pier: 0.04,
  depth: 0.05,
});
const NIGHT = finned("#2a363b", "#39525a", 3, 30);
const POOL = paint("#14211f");
const RIM = paint("#5a544d");

/** Same numbers in the same order every time. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** Lighter and darker panes strewn over a glass wall from a to b. */
function mosaic(
  m: Model,
  a: Point,
  b: Point,
  [y0, y1]: Point,
  share: number,
  tones: Finish[],
  seed: number,
  w = 1.5,
  h = 1.98,
) {
  const roll = dice(seed);
  const l = span(a, b);
  m.fine = true;
  for (let y = y0; y + h <= y1 + 0.01; y += h)
    for (let x = 0; x + w <= l + 0.01; x += w)
      if (roll() < share)
        panel(
          m,
          before(a, b, x + 0.05),
          before(a, b, Math.min(x + w * (roll() < 0.3 ? 2 : 1), l) - 0.05),
          y + 0.06,
          y + h - 0.06,
          tones[Math.floor(roll() * tones.length)],
          0.05,
        );
  m.fine = false;
}
const TONES = [paint("#3c524f"), paint("#6f827d"), paint("#243531")];

interface Office {
  /** Letters on the glass: A1 and A4 from -005, others from mapped addresses. */
  name: string;
  /** Corners of the two halves: outer corner, inner corner, and the far ends. */
  halves: [Point, Point, Point, Point][];
  /** Which halves wear a white frame. */
  framed: boolean[];
  high: number;
}

/** Corners run anticlockwise from the left end of the northern front. */
const OFFICES: Office[] = [
  {
    name: "A1",
    halves: [
      [
        [-297.3, 402.9],
        [-311.5, 407.6],
        [-292.9, 463],
        [-278.7, 458.3],
      ],
      [
        [-313.2, 402.6],
        [-326, 406.9],
        [-308.3, 459.6],
        [-293.9, 454.8],
      ],
    ],
    framed: [true, false],
    high: 23.6,
  },
  {
    name: "A4",
    halves: [
      [
        [-356.7, 394.2],
        [-369.4, 398.3],
        [-349.3, 460.1],
        [-336.6, 456],
      ],
      [
        [-370.1, 398.5],
        [-382.8, 402.6],
        [-362.7, 464.4],
        [-350, 460.3],
      ],
    ],
    framed: [false, false],
    high: 23.6,
  },
  {
    name: "",
    halves: [
      [
        [-411.1, 401.4],
        [-423.8, 405.9],
        [-401.7, 468],
        [-389, 463.5],
      ],
      [
        [-424.5, 406.1],
        [-437.2, 410.6],
        [-415.1, 472.7],
        [-402.4, 468.2],
      ],
    ],
    framed: [true, false],
    high: 23.6,
  },
  {
    name: "A5",
    halves: [
      [
        [-453.5, 401.1],
        [-466.3, 405.3],
        [-445.9, 467.3],
        [-433.1, 463.1],
      ],
      [
        [-467, 405.5],
        [-479.7, 409.7],
        [-459.3, 471.7],
        [-446.6, 467.5],
      ],
    ],
    framed: [false, true],
    high: 23.6,
  },
  {
    name: "D3",
    halves: [
      [
        [-495.8, 439.9],
        [-508.1, 443.5],
        [-485.6, 518.4],
        [-473.3, 514.8],
      ],
      [
        [-508.8, 443.7],
        [-521, 447.4],
        [-498.5, 522.2],
        [-486.3, 518.6],
      ],
    ],
    framed: [false, true],
    high: 21.6,
  },
  {
    name: "",
    halves: [
      [
        [-506, 389.7],
        [-544.6, 403.1],
        [-535.1, 429.9],
        [-496.6, 416.5],
      ],
      [
        [-545.3, 403.4],
        [-584.5, 416.9],
        [-575.1, 443.7],
        [-535.8, 430.1],
      ],
    ],
    framed: [false, true],
    high: 17.6,
  },
  {
    name: "D1",
    halves: [
      [
        [-566.6, 460.3],
        [-594.7, 469.2],
        [-582.7, 507],
        [-554.6, 498.1],
      ],
      [
        [-554.4, 498.8],
        [-582.5, 507.7],
        [-569.9, 547.3],
        [-541.8, 538.4],
      ],
    ],
    framed: [true, false],
    high: 19.6,
  },
  {
    name: "",
    halves: [
      [
        [-517.4, 556.9],
        [-550.6, 557.8],
        [-546.6, 570],
        [-511, 576.4],
      ],
      [
        [-517.7, 578.6],
        [-563.6, 570.3],
        [-540.3, 640.6],
        [-490.9, 624.4],
      ],
    ],
    framed: [false, true],
    high: 17.6,
  },
  {
    name: "",
    halves: [
      [
        [-476.1, 547.6],
        [-490.6, 552.9],
        [-471.4, 604.9],
        [-456.9, 599.7],
      ],
      [
        [-492.9, 547.7],
        [-506.5, 552.7],
        [-489.1, 599.7],
        [-475, 594.5],
      ],
    ],
    framed: [false, true],
    high: 23.6,
  },
  {
    name: "A2",
    halves: [
      [
        [-434.4, 532.9],
        [-447.3, 537.4],
        [-428.8, 589.6],
        [-415.9, 585.1],
      ],
      [
        [-450.9, 528.1],
        [-464.3, 532.9],
        [-445.6, 585.5],
        [-431.8, 580.6],
      ],
    ],
    framed: [true, false],
    high: 23.6,
  },
  {
    name: "A3",
    halves: [
      [
        [-384.7, 535.1],
        [-399, 540.1],
        [-380.3, 593.2],
        [-366, 588.2],
      ],
      [
        [-403, 529.5],
        [-416.2, 534.1],
        [-397.1, 588.7],
        [-382.6, 583.6],
      ],
    ],
    framed: [false, true],
    high: 23.6,
  },
  {
    name: "",
    halves: [
      [
        [-349, 503.6],
        [-361.9, 508],
        [-340.4, 569.6],
        [-327.5, 565.2],
      ],
      [
        [-362.6, 508.3],
        [-375.5, 512.7],
        [-354, 574.3],
        [-341.1, 569.9],
      ],
    ],
    framed: [true, false],
    high: 23.6,
  },
  {
    name: "",
    halves: [
      [
        [-276.5, 507.4],
        [-289.6, 511.4],
        [-271.3, 570.6],
        [-258.3, 566.6],
      ],
      [
        [-290.2, 511.6],
        [-303.3, 515.6],
        [-285, 574.8],
        [-272, 570.8],
      ],
    ],
    framed: [false, true],
    high: 19.8,
  },
];

/** Single-storey shops that join the offices. */
const LINKS: Point[][] = [
  [
    [-471.3, 476],
    [-459.3, 471.7],
    [-465.6, 452.5],
    [-489.9, 459.7],
    [-483.9, 479.8],
  ],
  [
    [-385.4, 455.9],
    [-367.2, 450.6],
    [-373.5, 431.3],
    [-397.9, 438.5],
    [-391.1, 457.6],
  ],
  [
    [-433.1, 463.1],
    [-420.1, 458.7],
    [-426.7, 440.1],
    [-439.3, 444.4],
  ],
  [
    [-342.5, 437.8],
    [-338.1, 451.4],
    [-314, 442.8],
    [-318.3, 430],
  ],
  [
    [-299.2, 528.7],
    [-302.5, 518.1],
    [-340.2, 528.7],
    [-336.6, 539.1],
  ],
  [
    [-551.2, 508.8],
    [-545.5, 526.6],
    [-501.2, 513.2],
    [-506.6, 495.3],
  ],
  [
    [-470.2, 563.6],
    [-468, 569.6],
    [-453, 564.7],
    [-455.2, 558.7],
  ],
  [
    [-430.7, 543.4],
    [-427.3, 553],
    [-411.3, 548.3],
    [-414.8, 538.2],
  ],
  [
    [-379.1, 551],
    [-376.1, 559.7],
    [-360.9, 555],
    [-363.7, 546.2],
  ],
];

/** One half of an office block: stone with slits in a frame, or plain glass. */
function half(
  m: Model,
  p: [Point, Point, Point, Point],
  framed: boolean,
  g: number,
  high: number,
  words: Lettering,
  name: string,
  /** Where the letters stand, as a share of the front. */
  at: number,
) {
  // p runs anticlockwise: front from p0 (left, seen from the north) to p1.
  const [a, b, c, d] = p;
  const top = g + high;
  // White shops under both halves line the street in the middle.
  const [u0, v0] =
    Math.abs(a[1] - 490) < Math.abs(c[1] - 490) ? [a, b] : [c, d];
  if (Math.abs(u0[1] - 490) < 50) {
    const l = span(u0, v0);
    block(m, u0, v0, [0, l], [g - 1.2, g + 5.2], [0, 3.4], PLASTER);
    panel(
      m,
      before(u0, v0, 1.2),
      before(u0, v0, l - 1.2),
      g + 0.1,
      g + 3.9,
      SHOP,
      3.46,
    );
    if (!framed) {
      for (const r of [l * 0.5 - 2.6, l * 0.5 + 1.8])
        block(m, u0, v0, [r, r + 0.8], [g - 0.5, g + 6.4], [3.4, 5], PLASTER);
      block(
        m,
        u0,
        v0,
        [l * 0.5 - 2.6, l * 0.5 + 2.6],
        [g + 5.5, g + 6.4],
        [3.4, 5],
        PLASTER,
      );
    }
  }
  if (!framed) {
    m.solid(p, g - 1.5, top, GLASS, ROOF);
    m.fine = true;
    const line = grow(p, 0.03);
    for (let y = Math.ceil(g / ROW) * ROW + 1.25; y < top - 0.5; y += ROW)
      m.tower(
        [
          { y, p: line },
          { y: y + 0.08, p: line },
        ],
        DARK,
        null,
      );
    m.fine = false;
    for (const [u, v] of [
      [a, b],
      [c, d],
    ] as [Point, Point][]) {
      const l = span(u, v);
      // A line of metal below the parapet, seen on -005 and -008.
      block(m, u, v, [0, l], [top - 3.1, top - 2.9], [-0.05, 0.12], STEEL);
      block(m, u, v, [0, l], [top - 0.2, top + 0.15], [-0.1, 0.12], DARK);
      if (name)
        words.on(u, v, l * at, top - 1.9, name, 1.7, "#d8cba8", true, 0.2);
    }
    // A boxed window stands out of the glass.
    const l = span(a, b);
    block(m, a, b, [l * 0.62, l * 0.62 + 4.6], [g + 8, g + 12], [0, 1.1], DARK);
    block(
      m,
      a,
      b,
      [l * 0.62 + 0.4, l * 0.62 + 4.2],
      [g + 8.4, g + 11.6],
      [1.1, 1.14],
      SHOP,
    );
    return;
  }
  const t = 1.5;
  // Long stone sides with tall slits; glass set back at both ends.
  const inset = 2.6;
  const spot = (q: Point, r: Point, k: number): Point =>
    mix(q, r, k / span(q, r));
  const core: Point[] = [
    spot(a, d, inset),
    spot(b, c, inset),
    spot(c, b, inset),
    spot(d, a, inset),
  ];
  m.solid(core, g - 1.5, top - 0.8, GLASS, ROOF);
  for (const [u, v] of [
    [b, c],
    [d, a],
  ] as [Point, Point][]) {
    const l = span(u, v);
    const w: Point[] = [
      before(u, v, 0, 0.35),
      before(u, v, l, 0.35),
      before(u, v, l, -t),
      before(u, v, 0, -t),
    ];
    m.solid(w, g - 1.5, top, STONE, STONE);
    panel(
      m,
      before(u, v, 6),
      before(u, v, l - 6),
      g + 4.4,
      top - 1.4,
      SLITS,
      0.4,
    );
    panel(m, before(u, v, 7), before(u, v, l - 7), g + 0.1, g + 3.6, SHOP, 0.4);
  }
  for (const [u, v] of [
    [a, b],
    [c, d],
  ] as [Point, Point][]) {
    const l = span(u, v);
    block(m, u, v, [0, l], [top - 1.7, top], [-inset, 0], STONE);
    // Louvres shade the glass below the frame.
    block(
      m,
      u,
      v,
      [t, l - t],
      [top - 2, top - 1.7],
      [-inset, -0.3],
      louvres("#b9b2a4", 3, 0.3),
    );
    m.fine = true;
    for (let x = t + 0.5; x < l - t; x += 0.9)
      block(
        m,
        u,
        v,
        [x, x + 0.14],
        [top - 2.3, top - 1.7],
        [-inset, -0.2],
        STONE,
      );
    m.fine = false;
    block(m, u, v, [t, l - t], [g + 4, g + 4.4], [-inset, -1.4], DARK);
  }
  m.solid(
    [mix(a, d, 0.35), mix(b, c, 0.35), mix(b, c, 0.65), mix(a, d, 0.65)].map(
      (q, i, all): Point => mix(q, all[(i + 2) % 4], 0.2),
    ),
    top - 0.8,
    top + 1.8,
    PLASTER,
    ROOF,
  );
}

/** Blocks B round the square: white walls with slits, glass and a slate bay. */
const BLOCKS: {
  name: string;
  /** Corners anticlockwise, beginning left of the side that looks at the square. */
  p: [Point, Point, Point, Point];
  high: number;
  bay: boolean;
  flip?: boolean;
}[] = [
  // From the hotel round to the north.
  {
    name: "B1",
    p: [
      [-221.4, 478.4],
      [-210.4, 457.5],
      [-233.7, 445.4],
      [-244.7, 466.4],
    ],
    high: 18,
    bay: true,
  },
  {
    name: "B2",
    p: [
      [-219.3, 414.4],
      [-194.5, 426.6],
      [-184.6, 406.6],
      [-209.3, 394.4],
    ],
    high: 18,
    bay: true,
    flip: true,
  },
  {
    name: "B3",
    p: [
      [-248, 446.3],
      [-237.8, 426.4],
      [-261.9, 414.1],
      [-272.1, 434],
    ],
    high: 10.4,
    bay: false,
  },
  {
    name: "B4",
    p: [
      [-269.5, 404.8],
      [-257.8, 381],
      [-279, 370.7],
      [-290.7, 394.4],
    ],
    high: 18,
    bay: false,
  },
  {
    name: "B5",
    p: [
      [-248.5, 373.8],
      [-225, 385.6],
      [-214.9, 365.8],
      [-238.4, 354],
    ],
    high: 18,
    bay: false,
  },
  {
    name: "B6",
    p: [
      [-132, 489.4],
      [-154.1, 479.7],
      [-165.2, 504.8],
      [-143.1, 514.5],
    ],
    high: 18,
    bay: false,
    flip: true,
  },
  {
    name: "B7",
    p: [
      [-101, 505.5],
      [-122.2, 493.8],
      [-135.8, 518.2],
      [-114.6, 529.8],
    ],
    high: 18,
    bay: true,
  },
  {
    name: "B8",
    p: [
      [-71.4, 523],
      [-92.4, 512.6],
      [-104.8, 537.3],
      [-83.8, 547.7],
    ],
    high: 18,
    bay: false,
  },
];

function villa(
  m: Model,
  words: Lettering,
  boxes: Mirrored[],
  { name, p, high, bay, flip }: (typeof BLOCKS)[number],
  seed: number,
) {
  const g = LAND.top(p) + 0.05;
  const [a, b, c] = p;
  const l = span(a, b);
  const deep = span(b, c);
  const cut = bay ? l * 0.5 : l * 0.46;
  // Glass half on the left as seen from the square, stone on the right, or
  // the other way round.
  const line = (r: number, out: number) => before(a, b, r, out);
  const [g0, g1] = flip ? [l - cut, l - 0.3] : [0.3, cut];
  const [s0, s1] = flip ? [0, l - cut] : [cut, l];
  const glass: Point[] = [
    line(g0, -0.5),
    line(g1, -0.5),
    line(g1, -deep + 0.5),
    line(g0, -deep + 0.5),
  ];
  m.solid(glass, g - 1.5, g + high - 1.2, PATCH, ROOF);
  const stone: Point[] = [
    line(s0, 0),
    line(s1, 0),
    line(s1, -deep),
    line(s0, -deep),
  ];
  m.solid(stone, g - 1.5, g + high, PLASTER, ROOF);
  boxes.push(
    {
      a: glass[0],
      b: glass[1],
      deep: deep - 1,
      foot: g,
      top: g + high - 1.2,
      look: 1,
    },
    { a: stone[0], b: stone[1], deep, foot: g, top: g + high, look: 0 },
  );
  // Canopy on slanting rods over the ground floor.
  for (const [u, v] of [
    [glass[0], glass[1]],
    [glass[2], glass[3]],
    flip ? [glass[1], glass[2]] : [glass[3], glass[0]],
  ] as [Point, Point][]) {
    const w = span(u, v);
    block(m, u, v, [0, w], [g + 4.1, g + 4.35], [0, 2.4], STEEL);
    mosaic(m, u, v, [g + 5, g + high - 1.4], 0.24, TONES, seed + w * 7);
  }
  // Slits step sideways from floor to floor.
  const roll = dice(seed);
  const floors = Math.round(high / 4.4);
  for (const [u, v, from] of [
    [stone[0], stone[1], 0.6],
    flip ? [stone[3], stone[0], 1] : [stone[1], stone[2], 1],
    [stone[2], stone[3], 0.6],
  ] as [Point, Point, number][]) {
    const w = span(u, v);
    const n = Math.max(Math.floor(w / 3.3), 2);
    for (let f = 0; f < floors; f++)
      for (let i = 0; i < n; i++) {
        if (roll() < 0.16) continue;
        const x = from + ((i + (f % 2 ? 0.62 : 0.3)) * (w - from)) / n;
        const y = g + 0.9 + f * 4.3;
        panel(
          m,
          before(u, v, x),
          before(u, v, x + 0.95),
          y,
          y + 2.7,
          NIGHT,
          0.04,
        );
      }
  }
  if (bay) {
    const mid = flip ? l - cut : cut;
    block(
      m,
      a,
      b,
      [mid - 4.4, mid + 4.4],
      [g - 1, g + high + 1.2],
      [-6, 1],
      SLATE,
    );
    block(m, a, b, [mid - 3, mid + 3], [g + 5, g + high - 2], [1, 1.5], NIGHT);
    block(
      m,
      a,
      b,
      [mid - 3.4, mid + 3.4],
      [g + high - 2, g + high - 1.5],
      [1, 2.3],
      PLASTER,
    );
    block(m, a, b, [mid - 5, mid + 5], [g + 4.2, g + 4.6], [0, 4], DARK);
    panel(
      m,
      before(a, b, mid - 2.2),
      before(a, b, mid + 2.2),
      g + 0.1,
      g + 3.6,
      SHOP,
      1.06,
    );
    words.on(a, b, mid - 3, g + high, name, 1.5, "#d9d6ce", true, 1.12);
  } else
    words.on(a, b, s0 + 1.8, g + high - 1.9, name, 1.6, "#3a3c3e", false, 0.08);
  const [u, v] = [mix(a, c, 0.5), 0];
  m.box(
    [u[0], g + high, u[1] + v],
    [6, 1.8, 4.6],
    PLASTER,
    turnOf(outward(a, b)),
  );
}

/** The hotel: glass in two tones inside a white frame, a garden on the roof. */
function hotel(m: Model, words: Lettering) {
  const a: Point = [-178.1, 529.6];
  const b: Point = [-231.3, 505.4];
  const l = span(a, b);
  const deep = 27.4;
  const g = LAND.top([a, b, before(a, b, 0, -deep), before(a, b, l, -deep)]);
  const line = (r: number, out: number) => before(a, b, r, out);
  const H = 24.4;
  m.solid(
    [
      line(0.8, -1.6),
      line(l - 0.8, -1.6),
      line(l - 0.8, 1.6 - deep),
      line(0.8, 1.6 - deep),
    ],
    g - 1.5,
    g + H - 0.8,
    PATCH,
    ROOF,
  );
  // Both long fronts wear a frame; the glass runs on past one of its ends.
  const back: [Point, Point] = [line(l, -deep), line(0, -deep)];
  for (const [u, v] of [[a, b], back] as [Point, Point][]) {
    const w = span(u, v);
    block(m, u, v, [5, 6.4], [g - 1, g + H + 0.6], [-4, 0.5], PLASTER);
    block(m, u, v, [w - 1.4, w], [g - 1, g + H + 0.6], [-4, 0.5], PLASTER);
    block(m, u, v, [5, w], [g + H - 0.8, g + H + 0.6], [-4, 0.5], PLASTER);
    // A thread of light along the frame.
    block(
      m,
      u,
      v,
      [6.4, w - 1.4],
      [g + H - 0.98, g + H - 0.8],
      [0.1, 0.3],
      lamp("#f5f3ea", 0.8),
    );
    const q: [Point, Point] = [
      before(u, v, 6.6, -1.6),
      before(u, v, w - 1.6, -1.6),
    ];
    mosaic(m, ...q, [g + 4.95, g + H - 1.4], 0.3, TONES, 40 + w);
    panel(m, ...q, g + 0.1, g + 4.4, SHOP, 0.08);
    block(m, u, v, [8, w - 3], [g + 4.4, g + 4.8], [-1.6, 0.2], SLATE);
    m.fine = true;
    const roll = dice(9);
    for (let i = 0; i < 16; i++) {
      const x = 8 + Math.floor((roll() * (w - 13)) / 1.5) * 1.5;
      const y = g + 5 + Math.floor(roll() * 8) * 1.98;
      block(
        m,
        u,
        v,
        [x, x + 0.1],
        [y, y + 1.9],
        [-1.55, -1.45],
        lamp("#fff6df", 0.9),
      );
    }
    m.fine = false;
    words.on(
      u,
      v,
      w * 0.52,
      g + H - 2.3,
      "RED",
      1.5,
      "#ffffff",
      true,
      0.12 - 1.5,
    );
    block(
      m,
      u,
      v,
      [w * 0.52 - 1.6, w * 0.52 + 1.6],
      [g + H - 3.3, g + H - 0.9],
      [-1.6, -1.45],
      paint("#c21f2c", 0.7),
    );
  }
  // The red doorway on the side of the drive.
  const [u, v] = back;
  block(
    m,
    u,
    v,
    [l * 0.56 - 3.4, l * 0.56 + 3.4],
    [g - 0.5, g + 5.4],
    [-1.5, 2.6],
    lamp("#c41e26", 0.55),
  );
  block(
    m,
    u,
    v,
    [l * 0.56 - 2.2, l * 0.56 + 2.2],
    [g, g + 4.4],
    [2.6, 2.65],
    SHOP,
  );
  block(m, u, v, [-3, l + 2], [g - 0.5, g + 5.1], [-1.4, 0.45], PLASTER);
  for (let x = 1; x < l - 4; x += 9)
    if (Math.abs(x + 3 - l * 0.56) > 6.5)
      panel(
        m,
        before(u, v, x),
        before(u, v, x + 6),
        g + 0.2,
        g + 3.9,
        SHOP,
        0.5,
      );
  // Roof garden with a pergola.
  const roof = g + H - 0.8;
  block(m, a, b, [14, 38], [roof, roof + 3.4], [-19, -9], PLASTER);
  m.fine = true;
  block(m, a, b, [3, l - 3], [roof + 1.1, roof + 1.16], [-1.8, -1.74], STEEL);
  for (const x of [42, 47])
    for (const o of [-3, -7])
      block(m, a, b, [x, x + 0.14], [roof, roof + 3], [o - 0.14, o], DARK);
  for (let x = 42; x < 47.2; x += 0.75)
    block(m, a, b, [x, x + 0.12], [roof + 3, roof + 3.12], [-7.2, -2.8], DARK);
  m.fine = false;
  words.on(u, v, l * 0.56, g + 5.9, "RED HOTEL", 0.55, "#2b2d30", false, 2.7);
}

/** The meeting hall beside it: steel frames filled with mesh or left open. */
function hall(m: Model) {
  const p: Point[] = [
    [-125, 575.7],
    [-163.1, 544.5],
    [-180.6, 565.7],
    [-142.6, 596.9],
  ];
  const g = LAND.top(p);
  const H = 18.6;
  const core = p.map((q, i): Point => mix(q, p[(i + 2) % 4], 0.03));
  m.solid(
    core,
    g - 1.5,
    g + 15,
    facade("#2a3a40", "#1f7480", {
      pane: 2,
      storey: 3.6,
      band: 0.05,
      pier: 0.04,
      depth: 0.08,
    }),
    ROOF,
  );
  const mesh = weave("#6d6c6b", "#3f4344", 0.18, 0.12);
  const roll = dice(5);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [p[i], p[(i + 1) % 4]];
    const l = span(a, b);
    const n = Math.round(l / 3.5);
    const w = l / n;
    for (let f = 0; f < 4; f++)
      for (let k = 0; k < n; k++)
        if (f < 3 && (k + f * 2 + Math.floor(roll() * 1.4)) % 3 !== 0)
          panel(
            m,
            before(a, b, k * w + 0.1),
            before(a, b, (k + 1) * w - 0.1),
            g + 4.4 + f * 3.6,
            g + 7.9 + f * 3.6,
            mesh,
            0.25,
          );
    for (let f = 0; f <= 4; f++)
      block(
        m,
        a,
        b,
        [0, l],
        [g + 4.2 + f * 3.6, g + 4.4 + f * 3.6],
        [0.1, 0.4],
        STEEL,
      );
    m.fine = true;
    for (let k = 0; k <= n; k++)
      block(
        m,
        a,
        b,
        [k * w - 0.07, k * w + 0.07],
        [g + 4.2, g + H],
        [0.12, 0.38],
        STEEL,
      );
    m.fine = false;
  }
}

const POOLS: { ring: Point[]; level: number }[] = [
  {
    level: 22.72,
    ring: [
      [-190, 432.7],
      [-139.9, 457],
      [-122.2, 449.2],
      [-127.2, 437.5],
      [-134.7, 429.5],
      [-149.3, 417.3],
      [-163.6, 408.7],
      [-176.6, 404],
    ],
  },
  {
    level: 23.42,
    ring: [
      [-150, 480.1],
      [-94.2, 508.1],
      [-91.2, 500.1],
      [-91, 492.7],
      [-93.7, 483.4],
      [-99.4, 475.4],
      [-108.7, 469.1],
      [-115.6, 464],
      [-119.8, 458],
      [-121.8, 453],
      [-140.3, 461.7],
    ],
  },
];

/** Edges of the paving, west to east: where it begins and ends. */
const NORTH: Point[] = [
  [-598, 470],
  [-585, 440],
  [-560, 418],
  [-500, 388],
  [-488, 392],
  [-420, 392],
  [-334, 392],
  [-328, 382],
  [-316, 373],
  [-304, 369],
  [-290, 362],
  [-280, 357],
  [-262, 349],
  [-250, 344],
  [-238, 343],
  [-228, 348],
  [-217, 356],
  [-195, 375],
  [-171, 394.5],
  [-148, 411],
  [-132, 422],
  [-125, 430],
  [-117, 438.5],
  [-108, 446.5],
  [-92, 462],
  [-79, 485],
  [-73.5, 505],
];
const SOUTH: Point[] = [
  [-598, 500],
  [-585, 548],
  [-560, 572],
  [-540, 643],
  [-490, 628],
  [-470, 606],
  [-400, 600],
  [-330, 592],
  [-300, 590],
  [-270, 582],
  [-262, 560],
  [-205, 560],
  [-190, 598],
  [-128, 592],
  [-120, 578],
  [-110, 566],
  [-92, 552],
  [-80, 535],
  [-73.5, 522],
];
const edge = (line: Point[], x: number) => {
  const i = Math.max(
    line.findIndex(([u]) => u >= x),
    1,
  );
  const [[x0, z0], [x1, z1]] = [line[i - 1], line[i]];
  return z0 + ((z1 - z0) * Math.min(Math.max(x - x0, 0), x1 - x0)) / (x1 - x0);
};

/** The paving between all blocks, from one bank to the other. */
const floor = () =>
  draped(
    LAND,
    [52, 24],
    (u, v) => {
      const x = -598 + 524.5 * u;
      const [a, b] = [edge(NORTH, x), edge(SOUTH, x)];
      return [x, b + (a - b) * v];
    },
    0.09,
  );

function squares(m: Model) {
  // Lawns slope down to the ring road behind low walls of sandstone.
  for (const [line, x0, x1, out] of [
    [NORTH, -585, -500, -7],
    [NORTH, -424, -334, -9],
    [NORTH, -297, -128, -6],
    [SOUTH, -190, -128, 6],
  ] as [Point[], number, number, number][]) {
    drape(
      m,
      LAND,
      [28, 1],
      (u, v) => {
        const x = x0 + (x1 - x0) * u;
        const z = edge(line, x);
        const [near, far] = [z, z + out];
        return [x, out < 0 ? near + (far - near) * v : far + (near - far) * v];
      },
      0.07,
      LAWN,
    );
    const n = Math.round((x1 - x0) / 9);
    m.run(
      Array.from({ length: n + 1 }, (_, i) => {
        const x = x0 + ((x1 - x0) * i) / n;
        const z = edge(line, x);
        return [x, LAND.at(x, z), z];
      }),
      [
        [0.25, -0.4],
        [0.25, 0.62],
        [-0.25, 0.62],
        [-0.25, -0.4],
      ],
      WALL,
    );
  }
  // Dark bands cross the street slantwise.
  const band = paint("#55524e");
  const street: Point[] = [
    [-560, 502],
    [-522, 486],
    [-470, 497],
    [-420, 484],
    [-385, 506],
    [-350, 482],
    [-312, 498],
    [-262, 480],
    [-226, 492],
    [-196, 470],
  ];
  for (const [k, shift] of [
    [0, 0],
    [1, 7],
  ]) {
    const path = street.flatMap(([x, z], i) => {
      const next = street[i + 1];
      if (!next) return [[x, z + shift] as Point];
      return [0, 0.25, 0.5, 0.75].map((t) => {
        const q = mix([x, z], next, t);
        return [q[0] + k * 4, q[1] + shift] as Point;
      });
    });
    m.run(
      path.map(([x, z]) => [x, LAND.at(x, z) + 0.13, z]),
      [
        [0.45, 0],
        [-0.45, 0],
      ],
      band,
    );
  }
  // Round stage with steps before the pools.
  const [cx, cz]: Point = [-172.6, 459.3];
  for (const [r, y, look] of [
    [14.6, 22.62, SLAB],
    [14, 22.78, SLATE],
    [13.4, 22.8, SLAB],
    [9.4, 22.83, SLATE],
    [8.9, 22.86, SLAB],
  ] as [number, number, Finish][])
    m.solid(
      oval(r, r, 32).map(([x, z]): Point => [cx + x, cz + z]),
      21.4,
      y,
      look,
      look,
    );
  for (const { ring, level } of POOLS) {
    m.solid(ring, 21, level - 0.05, RIM, POOL);
    m.run(
      [...ring, ring[0], ring[1]].map(([x, z]) => [x, level, z]),
      [
        [0.55, -2],
        [0.55, 0.14],
        [-0.55, 0.14],
        [-0.55, -0.4],
      ],
      RIM,
    );
  }
  // Bridge with glass sides between the pools.
  const [a, b]: Point[] = [
    [-157.6, 462],
    [-117, 449.6],
  ];
  const w = span(a, b);
  block(m, a, b, [0, w], [22.4, 23.55], [-2, 2], RIM);
  block(m, a, b, [0, w], [23.55, 23.6], [-1.9, 1.9], STONE);
  for (const o of [-1.95, 1.9])
    block(
      m,
      a,
      b,
      [0, w],
      [23.6, 24.65],
      [o, o + 0.05],
      finned("#c9d2d2", "#5f7f80", 1.6, 1.4),
    );
  // Poles of light along the water, as on -006.
  for (const [x, z] of [
    [-197, 447],
    [-192, 470],
    [-186, 482],
    [-172, 488],
    [-160, 484],
    [-200, 436],
    [-154, 492],
  ] as Point[]) {
    const y = LAND.at(x, z);
    m.bar(
      [
        [x, y, z],
        [x, y + 8.4, z],
      ],
      0.14,
      metal("#a89878"),
      6,
      0.1,
    );
    m.fine = true;
    m.box([x, y + 7.5, z], [0.3, 0.8, 0.3], lamp("#d9c6a0", 1));
    m.fine = false;
  }
  // Water walls in stone gates before the hotel.
  const turn: Point = outward([-178.1, 529.6], [-231.3, 505.4]);
  for (const [i, h] of [6.4, 5.2, 4.2].entries()) {
    const c: Point = [
      -186 + i * 5.2 + turn[0] * (17 + i * 1.6),
      505 + i * 2.4 + turn[1] * (6 + i * 1.6),
    ];
    const y = LAND.at(...c);
    m.at(c[0], y, c[1], turnOf(turn), () => {
      for (const s of [-1, 1])
        m.box([s * 2.6, -0.5, 0], [0.7, h + 0.5, 1.4], PLASTER);
      m.box([0, h - 0.7, 0], [5.9, 0.7, 1.4], PLASTER);
      m.box(
        [0, 0.5, 0],
        [4.4, h - 1.6, 0.1],
        finned("#b9c9ca", "#7d999d", 0.5, 9),
      );
    });
  }
}

/** Name board at the corner of the ring road. */
function board(m: Model, words: Lettering) {
  const [x, z] = [-101, 432];
  const y = LAND.at(x, z);
  m.at(x, y, z, 0.86, () => {
    m.box([0, -0.5, 0], [3.4, 9.6, 1], paved("#a9a7a2", 3.4, 1.4, 0.4));
    m.box([0, 1, 0.52], [2.6, 3.6, 0.06], lamp("#8fc6e8", 0.6));
    m.box([0, 6.6, 0.52], [1.1, 1.1, 0.06], paint("#2c77b8", 0.8));
  });
  const [s, c] = [Math.sin(0.86), Math.cos(0.86)];
  for (const [i, t] of ["DUBAI", "DIGITAL", "PARK"].entries())
    words.add(
      t,
      0.42,
      [x + s * 0.56, y + 6 - i * 0.6, z + c * 0.56],
      0.86,
      "#2c5f96",
      true,
    );
}

/** Tan sails on dark steel over parked cars, with bays along a line. */
function sails(m: Model, a: Point, b: Point) {
  const l = span(a, b);
  const n = Math.max(Math.round(l / 5.2), 1);
  const cloth = fabric("#c89c63", 0.25);
  m.fine = true;
  for (let i = 0; i < n; i++) {
    const [r0, r1] = [(l * i) / n, (l * (i + 1)) / n];
    m.sheet(
      2,
      6,
      (u, v) => {
        const [x, z] = before(a, b, r0 + (r1 - r0) * u, (v - 0.5) * 5.4);
        return [
          x,
          LAND.at(x, z) +
            2.55 +
            Math.sin(v * Math.PI) * 0.75 -
            (u === 0.5 ? 0.22 : 0),
          z,
        ];
      },
      cloth,
    );
    const [x, z] = before(a, b, r0, 0);
    const y = LAND.at(x, z);
    m.box([x, y, z], [0.14, 3.2, 0.14], DARK);
    for (const o of [-2.6, 2.6]) {
      const [u, w] = before(a, b, r0, o);
      m.bar(
        [
          [x, y + 1.9, z],
          [u, y + 2.55, w],
        ],
        0.05,
        DARK,
        4,
      );
    }
  }
  m.fine = false;
}

/** Entrance of the car park below A1: wall, kiosk and name post (-005, -007). */
function gate(m: Model) {
  const at = (x: number, z: number, turn: number, build: () => void) =>
    m.at(x, LAND.at(x, z), z, turn, build);
  at(-317.5, 387.5, 0.32, () => {
    m.box([0, -0.5, 0], [8.6, 5.3, 3.4], paved("#d3c1a0", 2.1, 1.05, 0.4));
  });
  at(-305.7, 370.4, 0.3, () => {
    m.box([0, 0, 0], [2.3, 0.9, 3.4], PLASTER);
    m.box([0, 0.9, 0], [2.2, 1.2, 3.3], SHOP);
    m.box([0, 2.1, 0], [2.4, 1.1, 3.5], louvres("#dedbd4", 3, 0.2));
  });
  at(-311.6, 379.5, 0.3, () => {
    m.box([0, -0.3, 0], [1.5, 5.8, 0.55], paint("#3b3a39", 0.2));
    m.box([0, 4.9, 0.29], [1, 0.3, 0.03], lamp("#e8e6df", 0.7));
    m.fine = true;
    for (let i = 0; i < 4; i++)
      m.box([0, 1.2 + i * 0.7, 0.29], [1.1, 0.45, 0.03], paint("#57585a"));
    m.fine = false;
  });
  for (const [x, z] of [
    [-420.9, 392.6],
    [-488.2, 386.6],
  ])
    at(x, z, 0.05, () => {
      m.box([0, -0.5, 0], [6.4, 4.4, 6], paved("#d3c1a0", 2.1, 1.05, 0.35));
    });
  sails(m, [-300, 397], [-293, 377]);
  sails(m, [-456, 626], [-401, 609]);
}

export function digitalPark() {
  const m = new Model(420);
  const words = new Lettering();
  const boxes: Mirrored[] = [
    {
      a: [-178.1, 529.6],
      b: [-231.3, 505.4],
      deep: 27.4,
      foot: 23.4,
      top: 48.4,
      look: 2,
    },
  ];
  const ground = LAND.at(...DIGITAL);
  m.at(-DIGITAL[0], -ground, -DIGITAL[1], 0, () => {
    for (const o of OFFICES) {
      const g = LAND.top(o.halves.flat());
      o.halves.forEach((p, i) => {
        half(
          m,
          p,
          o.framed[i],
          g,
          o.high - i * 0.6,
          words,
          i === o.framed.indexOf(false) ? o.name : "",
          i ? 0.72 : 0.2,
        );
      });
    }
    for (const p of LINKS) {
      const g = LAND.top(p);
      m.solid(p, g - 1.5, g + 5.2, PLASTER, ROOF);
      p.forEach((a, i) => {
        const b = p[(i + 1) % p.length];
        const l = span(a, b);
        if (l > 7) {
          const out = outward(a, b);
          const inside = mix(a, b, 0.5);
          const mid = p.reduce(
            (q, r) => [q[0] + r[0] / p.length, q[1] + r[1] / p.length],
            [0, 0],
          );
          const away =
            out[0] * (inside[0] - mid[0]) + out[1] * (inside[1] - mid[1]) > 0;
          const [u, v] = away ? [a, b] : [b, a];
          panel(
            m,
            before(u, v, 1),
            before(u, v, l - 1),
            g + 0.1,
            g + 4,
            SHOP,
            0.06,
          );
        }
      });
    }
    BLOCKS.forEach((b, i) => {
      villa(m, words, boxes, b, 11 + i * 3);
    });
    hotel(m, words);
    hall(m);
    squares(m);
    board(m, words);
    gate(m);
  });
  const group = m.build();
  const shift: Vec = [-DIGITAL[0], -ground, -DIGITAL[1]];
  group.add(
    shifted(words.build(700), shift),
    stillPools(POOLS, boxes, shift),
    slabs(floor().translate(...shift), "#7d766a"),
  );
  return group;
}
