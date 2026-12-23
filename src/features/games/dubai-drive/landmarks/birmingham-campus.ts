// University of Birmingham Dubai with the research centre at its north-east
// end, built to one mirrored plan: a glazed hall in the middle, two wings on
// each side of a courtyard under a white membrane, and cream stair towers at
// the corners. Lines follow the mapped plot and an aerial view, heights are
// counted in storeys from photographs of 2022 to 2025.
import * as THREE from "three";
import {
  ATTIC,
  along,
  BRICK,
  BRONZE,
  BROWN,
  CREAM,
  doors,
  FLOOR,
  FLUTED,
  front,
  glass,
  LIT,
  type Look,
  rail,
  SHADE,
  type Sign,
  shield,
  signs,
  upright,
} from "./birmingham-fronts";
import {
  bench,
  forecourt,
  GRASS,
  grounds,
  pots,
  REED,
  SOIL,
  tuft,
} from "./birmingham-grounds";
import {
  type Finish,
  fabric,
  facade,
  lamp,
  louvres,
  Model,
  metal,
  oval,
  paint,
  type Vec,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";

/** Middle of the entrance front and its turn; +z looks at the park. */
const DOOR: Point = [-66.1, -74.6];
const TURN = (37 * Math.PI) / 180;

/** The mapped plot of the campus in site metres. */
const PLOT: Point[] = [
  [-143.4, 24.3],
  [-97, 44],
  [-76.6, 19.4],
  [-58.7, -0.7],
  [-37.1, -20],
  [-18.4, -35.1],
  [-6.6, -43.9],
  [8.2, -53.1],
  [45, -73],
  [55.7, -78.1],
  [46.5, -109.1],
  [44.3, -125.4],
  [-20.5, -103.5],
  [-66.4, -74.3],
  [-96.9, -47.4],
  [-122.4, -12.2],
];

const ROOF = paint("#b3a899");
const PLANT = paint("#99928a");
const DUCT = metal("#b7b5af");
const WHITE = paint("#d6d2c9", 0.3);
/** Pale bronze of the hall. */
const RIM = metal("#a89c8b");
const DARK = metal("#3b3f42");
const MEMBRANE = fabric("#e2d9c9", 0.7);

const GROOVE = paint("#a99d8d");
/** Grooved concrete from the ground up on the wall in hand. */
function grooved(m: Model, [x0, x1]: Point, [y0, y1]: Point) {
  panel(m, x0, x1, y0, y1, 0, FLUTED);
  const n = Math.round((x1 - x0) / 0.5);
  if (n < 2) return;
  const f = new Faces();
  const xs = Array.from(
    { length: n - 1 },
    (_, i) => x0 + ((x1 - x0) * (i + 1)) / n,
  );
  m.fine = true;
  f.posts(xs, y0, y1, 0.05, 0.09).into(m, GROOVE);
  m.fine = false;
}

/** Straight axis with metres along it and metres to its inner side. */
const axis =
  ([u, v]: Point, degrees: number, inner: 1 | -1) =>
  (e: number, f: number): Point => {
    const a = (degrees * Math.PI) / 180;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return [u + e * c - f * s * inner, v + e * s + f * c * inner];
  };

/** Same numbers in the same order every time. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

class Campus {
  readonly signs: Sign[] = [];
  private roll = dice(7);
  readonly m: Model;
  private side: 1 | -1;
  constructor(
    m: Model,
    /** 1 for the research centre's half, -1 for the mirrored half. */
    side: 1 | -1 = 1,
  ) {
    this.m = m;
    this.side = side;
  }

  half(side: 1 | -1, build: () => void) {
    this.side = side;
    build();
    this.side = 1;
  }

  /** Mirrors points of the eastern half where needed. */
  p([u, v]: Point): Point {
    return [u * this.side, v];
  }

  /** Works on a wall given left to right as seen on the eastern half. */
  wall(a: Point, b: Point, build: (long: number) => void) {
    const [p, q] = [this.p(a), this.p(b)];
    if (this.side > 0) along(this.m, p, q, build);
    else along(this.m, q, p, build);
  }

  front(
    a: Point,
    b: Point,
    bays: number,
    floors: number,
    look: Look,
    walk?: number,
  ) {
    this.wall(a, b, (long) =>
      front(this.m, long, { bays, floors, look, walk }),
    );
  }

  /** Plain walls through any number of corners. */
  walls(
    corners: Point[],
    y0: number,
    y1: number,
    finish: Finish,
    stand = false,
  ) {
    for (let i = 1; i < corners.length; i++)
      this.wall(corners[i - 1], corners[i], (long) =>
        finish === FLUTED
          ? grooved(this.m, [0, long], [y0, y1])
          : stand
            ? upright(this.m, [0, long], [y0, y1], 0, finish)
            : panel(this.m, 0, long, y0, y1, 0, finish),
      );
  }

  roof(corners: Point[], y: number, finish = ROOF) {
    this.m.plate({ y, p: corners.map((q) => this.p(q)) }, finish);
  }

  /** Louvred screen around machines on a roof. */
  attic(corners: Point[], y0: number, y1: number, rows = 2, step = 6) {
    this.walls([...corners, corners[0]], y0, y1, ATTIC);
    const [a, b, , d] = corners;
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const wide = Math.hypot(d[0] - a[0], d[1] - a[1]);
    this.roof(corners, y0 + 0.25, PLANT);
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]) * this.side;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < Math.floor(long / step); i++) {
        const s = ((i + 0.5) * step + this.roll() * 1.5) / long;
        const t = (j + 0.5) / rows;
        const [u, v] = this.p([
          a[0] + (b[0] - a[0]) * s + (d[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * s + (d[1] - a[1]) * t,
        ]);
        const size = 0.45 + this.roll() * 0.35;
        this.m.box(
          [u, y0 + 0.25, v],
          [
            step * size,
            (y1 - y0) * (0.4 + this.roll() * 0.4),
            (wide / rows) * 0.6,
          ],
          this.roll() < 0.4 ? DUCT : PLANT,
          turn,
        );
      }
  }

  sign(
    words: Sign["words"],
    a: Point,
    b: Point,
    y: number,
    out: number,
    wide: number,
    shift = 0,
  ) {
    const [p, q] = this.side > 0 ? [a, b] : [this.p(b), this.p(a)];
    const turn = Math.atan2(p[1] - q[1], q[0] - p[0]);
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    this.signs.push({
      words,
      wide,
      at: [
        (p[0] + q[0]) / 2 + s * out + c * shift,
        y,
        (p[1] + q[1]) / 2 + c * out - s * shift,
      ],
      turn,
    });
  }
}

/** Entrance front towards the car park with its two lower side blocks. */
function entrance(c: Campus) {
  const { m } = c;
  const [a, b]: Point[] = [
    [22.5, 0],
    [-22.5, 0],
  ];
  c.wall(a, b, (long) => {
    const top = front(m, long, { bays: 5, floors: 4, look: "hall" });
    // The dark band with the name stands on the roof.
    panel(m, 2.2, long - 2.2, top, top + 4.6, -1.6, ATTIC);
    m.box([long / 2, top + 4.6, -1.7], [long - 4.4, 0.16, 0.3], BRONZE);
    for (const s of [-1, 1])
      shield(m, long / 2 + s * 18.6, top + 2.9, -1.4, 2.1);
    // Timber canopies on both sides of the way in and over it.
    const wood = louvres("#7a4a35", 6, 0.34);
    for (const k of [-1, 0, 1]) {
      const [x, y] = [long / 2 + k * 9, k ? 5.35 : 5.15];
      m.box([x, y, 1.9], [k ? 9 : 8.4, 0.3, 4.6], paint("#7d4d37", 0.35));
      m.sheet(
        1,
        1,
        (u, v) => [x - 4.2 + 8.4 * v, y - 0.02, -0.3 + 4.4 * u],
        wood,
        [4.4, 8.4],
      );
    }
    m.box([long / 2, 0, -0.7], [4.4, 4.2, 0.5], metal("#8a7a66"));
    doors(m, long / 2, -0.42, 3.2, 3.5);
  });
  c.sign("line", a, b, 4 * FLOOR + 0.5 + 2.75, -1.45, 31);
  c.roof(
    [
      [22.5, -0.1],
      [22.5, 15],
      [-22.5, 15],
      [-22.5, -0.1],
    ],
    4 * FLOOR + 0.5,
  );
  c.attic(
    [
      [20.3, 1.7],
      [-20.3, 1.7],
      [-20.3, 14],
      [20.3, 14],
    ],
    4 * FLOOR + 0.5,
    23,
  );
}

/** The tall hall: white roof with skylights, glass front to the park. */
function hall(c: Campus) {
  const { m } = c;
  const [back, edge, pane, high] = [15, 54.8, 49, 23.4];
  const [sill, wide] = [19.7, 19.4];
  const half = (v: number) => 25.4 - ((v - back) * 6.8) / (edge - back);
  const slab: Point[] = [
    [-half(back), back],
    [half(back), back],
    [half(edge), edge],
    [-half(edge), edge],
  ];
  m.tower(
    [
      { y: high - 0.55, p: slab },
      { y: high, p: slab },
    ],
    paint("#cfc9bd"),
    WHITE,
  );
  // Triangular skylights in a honeycomb.
  const dark = lamp("#6d7376", 0.55);
  for (const [v, us] of [
    [26, [-4, 4]],
    [32.3, [-8, 0, 8]],
    [38.6, [-4, 4]],
    [44.9, [-8, 0, 8]],
    [51.2, [-4, 4]],
  ] as const)
    for (const u of us)
      m.solid(
        [
          [u, v - 2],
          [u + 1.75, v + 1.2],
          [u - 1.75, v + 1.2],
        ],
        high,
        high + 0.3,
        BRONZE,
        dark,
      );
  // Louvred fascia leaning back from the edge of the roof to the glass.
  const w = half(edge);
  const lean = (u: number, v: number): Vec => [
    -w + 2 * w * u,
    sill + (high - 0.55 - sill) * v,
    pane + 0.35 + (edge - pane - 0.35) * v,
  ];
  m.sheet(1, 1, lean, louvres("#5f554b", 3, 0.3), [2 * w, 6.9]);
  for (let k = 0; k < 12; k++) {
    const [p, q] = [
      lean(k / 12, k % 2 ? 0.97 : 0.05),
      lean((k + 1) / 12, k % 2 ? 0.05 : 0.97),
    ];
    m.bar(
      [
        [p[0], p[1] - 0.12, p[2]],
        [q[0], q[1] - 0.12, q[2]],
      ],
      0.13,
      RIM,
      4,
    );
  }
  for (const s of [-1, 1]) {
    // Cheeks that close the fascia, and the hall's sides above its neighbours.
    const f = new Faces();
    f.quad(
      [s * w, sill, pane],
      [s * w, sill, pane + 0.35],
      [s * w, high - 0.55, edge],
      [s * w, high - 0.55, pane],
    );
    f.into(m, ATTIC);
    const line: [Point, Point] = [
      [s * half(back) * 0.985, back],
      [s * wide, pane],
    ];
    if (s < 0) line.reverse();
    along(m, line[1], line[0], (long) =>
      upright(m, [0, long], [0, high - 0.5], 0, louvres("#4d423a", 12, 0.5)),
    );
  }
  along(m, [-wide, pane], [wide, pane], (long) => {
    m.sheet(
      1,
      1,
      (u, v) => [long * u, sill * v, 0],
      facade("#5d5248", "#43525c", {
        pane: 3.3,
        storey: LIT,
        band: 0.03,
        pier: 0.045,
        depth: 0.1,
      }),
      [long, 8 * LIT],
    );
    // Ten sloping sun shades of perforated metal.
    const blade = louvres("#a39684", 3.3, 0.12);
    const from = (long - 33) / 2;
    for (let k = 0; k < 10; k++) {
      const y = 5.6 + k * 1.41;
      m.sheet(
        1,
        1,
        (u, v) => [from + 33 * u, y + 0.36 * v, 1.3 - 1.05 * v],
        blade,
        [33, 1.1],
      );
      panel(m, from, from + 33, y - 0.06, y + 0.08, 1.32, RIM);
    }
    m.fine = true;
    for (let k = 0; k <= 10; k++)
      m.box([from + 3.3 * k, 0, 0.12], [0.16, sill, 0.24], DARK);
    for (const y of [2.6, 5.2, 9.9, 14.6])
      m.box([long / 2, y, 0.08], [long, 0.12, 0.16], DARK);
    m.fine = false;
    // Lower glass in the gaps to the side blocks.
    for (const [x0, x1] of [
      [-1.9, 0],
      [long, long + 1.9],
    ])
      glass(m, [x0, x1], [0, 3 * FLOOR + 0.5], -0.3, 1, 6);
    // Two bronze porches with the doors to the park.
    for (const s of [-1, 1]) {
      const x = long / 2 + s * 12;
      m.box([x, 0, 1.3], [3.6, 3.5, 2.6], metal("#857560"));
      doors(m, x, 2.65, 2.3, 2.8);
    }
  });
}

/** The three buildings around one courtyard. */
function courtyard(c: Campus, push: number) {
  const { m } = c;
  const drive = axis([54, 5], 24, 1);
  const park = axis([43.6, 59.6 + push], 11.5, -1);
  const near = axis([19.5, 55.2 + push * 0.6], 11.5, -1);
  const [four, three] = [4 * FLOOR + 0.5, 3 * FLOOR + 0.5];

  // Side block of the entrance: two bays between deep brown slots.
  c.walls(
    [
      [26.4, 6],
      [22.5, 6],
    ],
    0,
    22.4,
    BROWN,
  );
  c.walls(
    [
      [47, 6],
      [43.6, 6],
    ],
    0,
    22.4,
    BROWN,
  );
  c.walls(
    [
      [22.5, 6],
      [22.5, 0.4],
    ],
    0,
    four,
    FLUTED,
  );
  c.front([43.6, 0.6], [26.4, 0.6], 2, 4, "drive");
  c.walls(
    [
      [26.4, 0.6],
      [26.4, 8],
    ],
    0,
    four,
    FLUTED,
  );
  c.walls(
    [
      [43.6, 8],
      [43.6, 0.6],
    ],
    0,
    four,
    FLUTED,
  );
  c.roof(
    [
      [22.5, 5.5],
      [26.4, 5.5],
      [26.4, 0.5],
      [43.6, 0.5],
      [43.6, 5.5],
      [49, 5.5],
      [46, 16.8],
      [22.5, 16.8],
    ],
    four,
  );
  c.attic(
    [
      [42, 3.2],
      [27.5, 3.2],
      [27.5, 13.5],
      [42, 13.5],
    ],
    four,
    22.4,
  );

  // Cream stair tower with the shield towards the entrance.
  for (const e of [-9, 56]) {
    const box: Point[] = [
      drive(e + 8.6, -5.9),
      drive(e, -5.9),
      drive(e, 1.7),
      drive(e + 8.6, 1.7),
    ];
    c.wall(box[0], box[1], (long) => {
      grooved(m, [0, 0.9], [0, 25.4]);
      grooved(m, [1.9, long - 1.9], [0, 25.4]);
      grooved(m, [long - 0.9, long], [0, 25.4]);
      for (const x of [0.9, long - 1.9]) {
        glass(m, [x, x + 1], [0, 21.7], -0.12, 1, 7);
        panel(m, x, x + 1, 21.7, 25.4, -0.12, ATTIC);
      }
    });
    c.wall(box[1], box[2], (long) => {
      grooved(m, [0, long], [0, 25.4]);
      shield(m, long / 2, 21.7, 0.12, 3.1);
    });
    c.sign("stack", box[1], box[2], 18.2, 0.1, 3.3);
    c.walls([box[2], box[3], box[0]], 0, 25.4, FLUTED);
    m.tower(
      [
        { y: 25.4, p: box.map((q) => c.p(q)) },
        { y: 25.8, p: box.map((q) => c.p(q)) },
      ],
      BRONZE,
      ROOF,
    );
  }

  // Wing on the side of the car park, four storeys.
  const [e0, e1] = [4.4, 51.6];
  c.walls([drive(e0, 0), drive(e0, 4), drive(-1, 4)], 0, 22.4, BROWN);
  c.walls([drive(56.5, 4), drive(e1, 4), drive(e1, 0)], 0, 22.4, BROWN);
  c.front(drive(e1, 0), drive(e0, 0), 5, 4, "drive");
  c.roof(
    [
      drive(-3, 4),
      drive(e0, 4),
      drive(e0, 0),
      drive(e1, 0),
      drive(e1, 4),
      drive(56, 4),
      drive(56, 14),
      drive(-3, 14),
    ],
    four,
  );
  c.attic(
    [
      drive(e1 - 1, 2.6),
      drive(e0 + 1, 2.6),
      drive(e0 + 1, 12.6),
      drive(e1 - 1, 12.6),
    ],
    four,
    22.6,
  );
  c.front(drive(-1, 14), drive(53, 14), 6, 4, "court");
  c.wall(drive(-1, 14), drive(53, 14), (long) => {
    m.box([long / 2, four, -0.3], [long, 0.9, 0.5], CREAM);
  });
  if (push) c.sign("line", drive(e1, 0), drive(e0, 0), four + 2.1, -2.45, 26);
  // Its brown end.
  const end = [drive(66, 1.6), drive(56, 1.6), drive(53, 14), drive(66, 14)];
  c.walls(
    [drive(53, 14.2), drive(66, 14.2), drive(66, 1.6), drive(64, 1.6)],
    0,
    21.8,
    BRICK,
    true,
  );
  c.roof(end, 21.6);
  c.wall(drive(66, 14.2), drive(66, 1.6), (long) =>
    glass(m, [long - 3.4, long - 1.8], [4.6, 17.6], 0.06, 1, 6),
  );

  // Wing on the side of the park, three storeys over an open walk.
  c.front(park(0, 0), park(45, 0), 5, 3, "park", 2.6);
  c.roof(
    [
      park(-6.5, 2.4),
      park(0, 2.4),
      park(0, -0.1),
      park(45, -0.1),
      park(45, 2.4),
      park(50, 2.4),
      park(50, 13),
      park(-6.5, 13),
    ],
    three,
  );
  c.attic([park(1, 3), park(44, 3), park(44, 12), park(1, 12)], three, 18.7);
  c.sign("line", park(0, 0), park(45, 0), three + 2.05, -2.88, 31);
  c.wall(park(0, 3), park(45, 3), (long) => {
    for (const s of [-1, 1])
      shield(m, long / 2 + s * 17.6, three + 2.1, 0.14, 1.9);
  });
  c.front(park(46, 13), park(0, 13), 5, 3, "court");
  c.wall(park(46, 13), park(0, 13), (long) => {
    m.box([long / 2, three, -0.3], [long, 0.7, 0.5], CREAM);
  });
  c.walls([park(45, 0), park(45, 2.1)], 0, three, FLUTED);
  c.walls([park(0, 2.1), park(0, 0)], 0, three, FLUTED);
  // Brown blocks with a strip of glass at both ends.
  for (const [a, b, g] of [
    [-6.5, -1.7, -1.7],
    [46.6, 53, 45],
  ]) {
    c.walls(
      [park(a, 13.2), park(a, 1.7), park(b, 1.7), park(b, 13.2), park(a, 13.2)],
      0,
      19.6,
      BRICK,
      true,
    );
    c.roof([park(a, 1.7), park(b, 1.7), park(b, 13.2), park(a, 13.2)], 19.4);
    c.wall(park(g, 2.1), park(g + 1.7, 2.1), (long) =>
      glass(m, [0, long], [0, 19.2], 0, 1, 8),
    );
  }

  // The outer corner is glazed as well.
  c.wall(park(51.4, 1.64), park(53.06, 1.64), (long) =>
    glass(m, [0, long], [0.3, 17.6], 0, 1, 8),
  );
  c.wall(park(53.06, 1.64), park(53.06, 3.4), (long) =>
    glass(m, [0, long], [0.3, 17.6], 0, 1, 8),
  );

  // Two bays beside the hall.
  c.front(near(0, 0), near(18, 0), 2, 3, "park", 2.6);
  c.wall(near(0, 8.2), near(0, 0), (long) => {
    front(m, long, { bays: 1, floors: 3, look: "court" });
    rail(m, long, three);
  });
  c.walls([near(18, 0), near(18, 4)], 0, three, FLUTED);
  c.roof(
    [
      near(0, -0.1),
      near(18, -0.1),
      near(18, 2.4),
      park(-6.4, 2.4),
      park(-6.4, 13),
      [23, 40],
    ],
    three,
  );
  c.attic(
    [near(1.5, 3), near(17, 3), near(17, 12), near(2.5, 12)],
    three,
    18.7,
  );

  // Between hall and courtyard: a flat cream roof among machines.
  const inner: Point[] = [
    [45, 46.5],
    [45.8, 16.5],
  ];
  c.front(inner[0], inner[1], 3, 3, "court");
  c.roof(
    [
      [24, 15],
      [46, 15],
      [45.2, 47],
      [20, 47],
    ],
    three + 1.4,
    ROOF,
  );
  c.walls(
    [
      [45.1, 47],
      [45.9, 15],
    ],
    three,
    three + 1.4,
    CREAM,
  );
  c.attic(
    [
      [43.5, 17],
      [25.5, 17],
      [24.5, 29.5],
      [43.5, 29.5],
    ],
    three + 1.4,
    19.6,
  );
  c.roof(
    [
      [23.5, 31],
      [43.5, 31],
      [43.2, 42],
      [22, 42],
    ],
    three + 2.2,
    paint("#ddd0bd"),
  );
  c.walls(
    [
      [22, 42],
      [43.2, 42],
      [43.5, 31],
    ],
    three + 1.3,
    three + 2.2,
    CREAM,
  );

  membrane(c, drive, park);
  stairs(c, drive, park);
  garden(c, drive, park);
}

type Axis = (e: number, f: number) => Point;

/** White membrane over a courtyard: triangles with lens-shaped gaps. */
function membrane(c: Campus, drive: Axis, park: Axis) {
  const { m } = c;
  const [cols, rows] = [11, 6];
  /** `s` runs outwards along the yard, `t` from the higher wing to the lower. */
  const at = (s: number, t: number): THREE.Vector3 => {
    const hollow = Math.sin(t * Math.PI) * 5 * s * s;
    const a = drive(-1 + 52 * s, 13.6);
    const b = park(1.5 + 43 * s, 12.6);
    const x = a[0] + (b[0] - a[0]) * t;
    const z = a[1] + (b[1] - a[1]) * t;
    const back = 1 - hollow / 48;
    const y = 19.4 - 4.5 * t + Math.sin(t * Math.PI) * 0.9;
    const [u, v] = c.p([
      46 + (x - 46) * back,
      z - (x - 46) * (1 - back) * 0.25,
    ]);
    return new THREE.Vector3(u, y, v);
  };
  const row = (j: number) => {
    const k = Array.from({ length: cols + 1 }, (_, i) => i / cols);
    if (j % 2 === 0) return k.map((s) => at(s, j / rows));
    const odd = k.slice(0, -1).map((s) => s + 0.5 / cols);
    return [0, ...odd, 1].map((s) => at(s, j / rows));
  };
  const position: number[] = [];
  const normal: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const cell = (corners: THREE.Vector3[]) => {
    const mid = corners
      .reduce((a, b) => a.clone().add(b))
      .multiplyScalar(1 / 3);
    const rim: THREE.Vector3[] = [];
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % 3];
      for (const t of [0, 1 / 3, 2 / 3]) {
        const q = a.clone().lerp(b, t);
        // Edges are pulled in between the points where the sheets are held.
        const pull = t ? 0.17 : 0.03;
        rim.push(q.lerp(mid, pull));
      }
    });
    mid.y -= 0.12;
    // All sheets face the sky, so that they take the light alike.
    const [p, q, r] = corners;
    const sky = (q.x - p.x) * (r.z - p.z) < (r.x - p.x) * (q.z - p.z);
    if (!sky) rim.reverse();
    rim.forEach((a, i) => {
      for (const v of [mid, a, rim[(i + 1) % rim.length]]) {
        position.push(v.x, v.y, v.z);
        normal.push(...up.toArray());
      }
    });
  };
  for (let j = 0; j < rows; j++) {
    const [even, odd] = j % 2 ? [row(j + 1), row(j)] : [row(j), row(j + 1)];
    for (let i = 0; i <= cols; i++) {
      cell([even[i], odd[i], odd[i + 1]]);
      if (i < cols) cell([even[i], even[i + 1], odd[i + 1]]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  m.add(g, MEMBRANE);
  m.fine = true;
  for (let j = 0; j <= rows; j++)
    for (const { x, y, z } of row(j))
      m.add(
        new THREE.CylinderGeometry(0.24, 0.24, 0.1, 6).translate(x, y, z),
        metal("#8b8780"),
      );
  m.fine = false;
}

/** Round stair behind brown bars and the glazed bridges to both wings. */
function stairs(c: Campus, drive: Axis, park: Axis) {
  const { m } = c;
  const [a, b] = [drive(50, 14), park(45, 13)];
  const mid: Point = [(a[0] + b[0]) / 2 + 1, (a[1] + b[1]) / 2];
  const [u, v] = c.p(mid);
  const rust = metal("#75523f");
  m.at(u, 0, v, 0, () => {
    m.tower(
      [
        { y: 0, p: oval(4.1, 4.1, 24) },
        { y: 10, p: oval(4.1, 4.1, 24) },
      ],
      facade("#5a3a2c", "#2b2f33", {
        pane: 1.07,
        storey: LIT,
        band: 0.3,
        pier: 0.1,
        depth: 0.1,
      }),
      WHITE,
    );
    for (const y of [3.7, 8.2])
      m.tower(
        [
          { y, p: oval(4.45, 4.45, 24) },
          { y: y + 1.6, p: oval(4.45, 4.45, 24) },
        ],
        rust,
        null,
      );
    const bars = new Faces();
    for (let k = 0; k < 44; k++) {
      const t = (k / 44) * Math.PI * 2;
      const [x, z] = [Math.cos(t), Math.sin(t)];
      const [a, b] = [x * 4.85 - z * 0.09, z * 4.85 + x * 0.09];
      const [d, e] = [x * 4.85 + z * 0.09, z * 4.85 - x * 0.09];
      bars.quad(
        [x * 4.4, 0.1, z * 4.4],
        [a, 0.1, b],
        [a, 11.4, b],
        [x * 4.4, 11.4, z * 4.4],
      );
      bars.quad([a, 0.1, b], [d, 0.1, e], [d, 11.4, e], [a, 11.4, b]);
    }
    bars.into(m, rust);
  });
  // White disc over the way in from outside.
  const out = c.p([mid[0] + 7.5, mid[1] + 2]);
  m.at(out[0], 0, out[1], 0, () => {
    m.solid(oval(4.7, 4.7, 24), 8.5, 8.95, WHITE, WHITE);
    for (let k = 0; k < 3; k++) {
      const t = k * 2.09 + 0.4;
      m.bar(
        [
          [Math.cos(t) * 3, 0, Math.sin(t) * 3],
          [Math.cos(t) * 3, 8.5, Math.sin(t) * 3],
        ],
        0.17,
        BRONZE,
        8,
      );
    }
  });
  for (const [from, s] of [
    [a, 1],
    [b, -1],
  ] as const) {
    const d = [mid[0] - from[0], mid[1] - from[1]];
    const l = Math.hypot(d[0], d[1]);
    const n = [(-d[1] / l) * 1.6 * s, (d[0] / l) * 1.6 * s];
    const to = [from[0] + d[0] * (1 - 3.6 / l), from[1] + d[1] * (1 - 3.6 / l)];
    for (const k of [1, -1]) {
      const p: Point = [from[0] + n[0] * k, from[1] + n[1] * k];
      const q: Point = [to[0] + n[0] * k, to[1] + n[1] * k];
      const face = (long: number) => {
        panel(m, 0, long, 4.1, 4.9, 0, CREAM);
        glass(m, [0, long], [4.9, 8.3], -0.05, 3, 1);
        panel(m, 0, long, 8.3, 9.2, 0, CREAM);
        m.fine = true;
        panel(m, 0, long, 10.2, 10.28, 0, BRONZE);
        for (let i = 0; i <= 8; i++)
          panel(
            m,
            (long * i) / 8 - 0.03,
            (long * i) / 8 + 0.03,
            9.2,
            10.2,
            0,
            BRONZE,
          );
        m.fine = false;
      };
      if (k * s > 0) c.wall(q, p, face);
      else c.wall(p, q, face);
    }
    const deck: Point[] = [
      [from[0] + n[0], from[1] + n[1]],
      [to[0] + n[0], to[1] + n[1]],
      [to[0] - n[0], to[1] - n[1]],
      [from[0] - n[0], from[1] - n[1]],
    ];
    c.roof(deck, 9.1);
    c.roof(deck, 4.1, SHADE);
  }
}

/** Lawns, water and planters below the membrane. */
function garden(c: Campus, drive: Axis, park: Axis) {
  const { m } = c;
  // Middle line of the yard from the hall outwards.
  const spine = (s: number, t: number): Point => {
    const [a, b] = [drive(50 * s, 14.4), park(3 + 41 * s, 13.4)];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  const patch = (
    s0: number,
    s1: number,
    t0: number,
    t1: number,
    y: number,
    look: Finish,
  ) =>
    c.roof(
      [spine(s0, t0), spine(s1, t0), spine(s1, t1), spine(s0, t1)],
      y,
      look,
    );
  const wall = (
    s0: number,
    s1: number,
    t0: number,
    t1: number,
    high: number,
    look: Finish,
    top: Finish,
  ) => {
    const ring = [
      spine(s0, t0),
      spine(s1, t0),
      spine(s1, t1),
      spine(s0, t1),
    ].map((q) => c.p(q));
    m.solid(ring, 0, high, look, top);
  };
  const tan = paint("#a8937c", 0.25);
  const stone = paint("#2c3033");
  const water = metal("#4a5a5f");
  for (const s of [0.24, 0.72]) {
    wall(s - 0.05, s + 0.05, 0.42, 0.58, 0.2, stone, water);
    wall(s - 0.022, s + 0.022, 0.455, 0.545, 0.7, stone, water);
  }
  patch(0.29, 0.67, 0.485, 0.515, 0.14, water);
  for (const [s0, s1] of [
    [0.06, 0.36],
    [0.44, 0.62],
    [0.7, 0.9],
  ])
    for (const [t0, t1] of [
      [0.1, 0.27],
      [0.73, 0.9],
    ])
      patch(s0, s1, t0, t1, 0.13, GRASS);
  const pale = paint("#c39a55");
  for (const s of [0.36, 0.54, 0.84])
    for (const t of [0.33, 0.67]) {
      wall(s - 0.055, s + 0.055, t - 0.045, t + 0.045, 0.95, tan, SOIL);
      m.fine = true;
      for (let k = 0; k < 5; k++) {
        const [u, v] = c.p(spine(s - 0.045 + k * 0.0225, t));
        tuft(m, [u, 0.9, v], 0.9, REED, k);
      }
      m.fine = false;
    }
  m.fine = true;
  for (const s of [0.45, 0.65, 0.73])
    for (const t of [0.35, 0.65]) {
      const [u, v] = c.p(spine(s, t));
      bench(m, u, v, -24 * c.p([1, 0])[0] * (Math.PI / 180), pale);
    }
  m.fine = false;
}

export function birminghamCampus() {
  const m = new Model(420);
  const c = new Campus(m);
  m.at(DOOR[0], 0, DOOR[1], TURN, () => {
    entrance(c);
    hall(c);
    c.half(1, () => courtyard(c, 0));
    c.half(-1, () => courtyard(c, 2.5));
    forecourt(m, c.signs);
    pots(m, c.signs);
  });
  grounds(m, PLOT);
  const group = m.build();
  const board = signs(c.signs);
  board.rotation.y = TURN;
  board.position.set(DOOR[0], 0, DOOR[1]);
  board.updateMatrix();
  group.add(board);
  return group;
}
