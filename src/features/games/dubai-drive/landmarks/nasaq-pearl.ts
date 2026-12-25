// Marina Pearl on Al Seba Street: sand-coloured wings with bowed balconies, folded
// panes of glass, a middle in grey slabs round a glazed hall, shops below. Its
// front was laid flat from photographs of December 2026 and read off in metres:
// x runs from its middle, y from the pavement, z out from the front of the wings.
import { type Finish, lamp, metal, paint, type Vec, weave } from "./coat";
import { slabs } from "./kg-kit";
import type { Point } from "./kit";
import {
  chest,
  count,
  Faces,
  glassRail,
  glazed,
  type Hole,
  lining,
  near,
  pierced,
  type Street,
} from "./nasaq-kit";
import { rod } from "./street-shapes";

/** Foot of the first floor, storeys, and the underside of the roof slab. */
const FIRST = 4.55;
const F = 3.45;
const FLOORS = 5;
const EAVES = FIRST + F * FLOORS - 0.35;
export const PEARL_LONG = 69.2;
const DEEP = 19.6;

const SAND = paint("#ddd0ad", 0.14);
const SHADE = paint("#c9bb98", 0.1);
const PINK = paint("#cfa489", 0.12);
const SLAB = slabs("#b9bdbd", 0.5, 0.08, F);
const GREY = paint("#bfc3c4", 0.1);
const TUBE = metal("#dcdcd6", 0.12);
const LACE = weave("#e6dcc0", "#6d6350", 0.11);
const LID = paint("#b3ada0");
const RAIL = metal("#d5d8d8", 0.08);
const LOOK = { frame: "#dedcd3", glass: "#46545a" };

/** Works on one half of the house: `x` puts a stretch on its side. */
type Side = 1 | -1;
const stretch = (s: Side, a: number, b: number): Point =>
  s > 0 ? [a, b] : [-b, -a];
/** A line of the plan on its side, listed left to right as seen from outside. */
const mirrored = (s: Side, path: Point[]): Point[] =>
  s > 0 ? path : path.map(([x, z]): Point => [-x, z]).reverse();

/** Balcony along a path: solid front, clear panes on it, slab below. */
function balcony(
  m: Street,
  path: Point[],
  y: number,
  look: Finish,
  front = 0.88,
) {
  const f = new Faces();
  f.slab(path, y, y + front, true, y + 0.14);
  // The inner side of the front.
  const back = path.map(([x, z]): Point => [x, z - 0.12]).reverse();
  f.band(back, y + 0.14, y + front);
  f.into(m, look, SHADE);
  glassRail(m, path, y + front - 0.03, {
    high: 0.85,
    gap: 0.06,
    tone: { hex: "#5d6d70", body: 0.5 },
    rail: RAIL,
  });
}

/** Three windows and a door behind a balcony, white frames in small panes. */
function windowWall(
  m: Street,
  [a, b]: Point,
  y: number,
  z: number,
  cols: number,
) {
  glazed(m, [a, b, y + 0.14, y + 2.35], z, [cols, 1], { ...LOOK, bar: 0.07 });
  glazed(m, [a, b, y + 2.35, y + 2.95], z, [cols, 1], { ...LOOK, bar: 0.07 });
}

/** Middle in grey slabs: a slanting front with one wide opening to a storey. */
function middle(m: Street, s: Side) {
  const inner: Point = [3.73, -1.3];
  const outer: Point = [10.37, -0.62];
  const back: Point = [15.05, -2.55];
  const top = FIRST + F * FLOORS;
  const face = (
    [p, q]: [Point, Point],
    openings: Point,
    storeys: Point,
    roof: Point,
  ) => {
    const [a, b] =
      s > 0
        ? [p, q]
        : ([
            [-q[0], q[1]],
            [-p[0], p[1]],
          ] as Point[]);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, v] = s > 0 ? openings : [l - openings[1], l - openings[0]];
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    m.at(a[0], 0, a[1], turn, () => {
      const holes = count(0, storeys[1] - 1).map(
        (k): Hole => [u, v, FIRST + F * k + 0.9, FIRST + F * (k + 1) - 0.02],
      );
      pierced(new Faces(), [0, l, FIRST, roof[0]], holes).into(m, SLAB);
      const rim = new Faces();
      const rear = new Faces();
      for (const h of holes) {
        lining(rim, h, 0, -0.35);
        const [x0, x1, y0, y1] = h;
        const y = y0 - 0.9;
        // The room of the balcony behind the wall.
        lining(rear, [x0 - 0.25, x1 + 0.25, y + 0.14, y1], -0.35, -1.7);
        windowWall(
          m,
          [x0 - 0.2, x1 + 0.2],
          y,
          -1.7,
          Math.max(Math.round((x1 - x0) / 0.8), 2),
        );
        rear.quad(
          [x0 - 0.25, y + 3.05, -1.69],
          [x1 + 0.25, y + 3.05, -1.69],
          [x1 + 0.25, y1, -1.69],
          [x0 - 0.25, y1, -1.69],
        );
        glassRail(
          m,
          [
            [x0, -0.12],
            [x1, -0.12],
          ],
          y0 - 0.02,
          {
            high: 0.82,
            gap: 0.05,
            tone: { hex: "#6d7d84", body: 0.42 },
            rail: RAIL,
            thick: 0.07,
          },
        );
      }
      rim.into(m, GREY);
      rear.into(m, SAND);
      // Back of the parapet.
      m.box([l / 2, top, -0.3], [l, roof[0] - top, 0.5], GREY);
    });
  };
  face([inner, outer], [0.85, 5.72], [0, FLOORS], [25.2, 25.2]);
  face([outer, back], [0.78, 3.6], [0, FLOORS], [25.2, 25.2]);
  // The block's flank beside the hall of glass.
  const [x0, x1] = stretch(s, 3.4, 3.73);
  chest(m, [x0, x1], [FIRST, 25.2], [-4, -1.32], SLAB);
}

/** Folded panes of glass that stand out between two balconies, from bottom to top. */
function prow(m: Street, s: Side) {
  const line = mirrored(s, [
    [18.6, -2.4],
    [19.05, -0.95],
    [19.75, -0.55],
    [19.85, -2.4],
  ]);
  for (const k of count(0, FLOORS - 1)) {
    const y = FIRST + F * k;
    for (let i = 1; i < line.length; i++) {
      const [a, b] = [line[i - 1], line[i]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      m.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
        glazed(m, [0, l, y, y + F], 0, [Math.max(Math.round(l / 0.8), 1), 3], {
          frame: "#d9dcdb",
          glass: "#5b7482",
          bar: 0.05,
        }),
      );
    }
  }
  const lid = new Faces();
  lid.slab(line, FIRST - 0.02, FIRST, true);
  lid.into(m, GREY);
}

/** The recess with its two rows of small balconies beside the prow. */
function recess(m: Street, s: Side) {
  const z = -2.5;
  const wall = new Faces();
  const [a, b] = stretch(s, 14.9, 22.3);
  const windows = (
    [
      [15.35, 18.55],
      [20.0, 22.0],
    ] as Point[]
  ).map(([p, q]) => stretch(s, p, q));
  const holes = count(0, FLOORS - 1).flatMap((k) =>
    windows.map(
      ([p, q]): Hole => [p, q, FIRST + F * k + 0.14, FIRST + F * k + 3.05],
    ),
  );
  pierced(wall, [a, b, FIRST, EAVES + 0.4], holes, z);
  // The slanting cheek to the front of the wing.
  const cheek = mirrored(s, [
    [22.3, z],
    [24, 0],
  ]);
  wall.band(cheek, FIRST, EAVES + 0.4);
  wall.into(m, SAND);
  for (const k of count(0, FLOORS - 1)) {
    const y = FIRST + F * k;
    for (const w of windows)
      windowWall(m, w, y, z - 0.06, w[1] - w[0] > 2.5 ? 5 : 3);
    balcony(
      m,
      mirrored(s, [
        [15.2, z],
        [15.95, -0.85],
        [18.65, -0.85],
        [18.65, z],
      ]),
      y,
      SAND,
    );
    balcony(
      m,
      mirrored(s, [
        [19.95, z],
        [19.95, -0.85],
        [22.3, -0.85],
        [22.3, z],
      ]),
      y,
      SAND,
    );
  }
}

/** A bowed line round the corner of the house for its two upper balconies. */
const ROUND: Point[] = [
  [25.4, 0],
  [30.2, 0],
  [31, -0.12],
  [31.7, -0.5],
  [32.15, -1.1],
  [32.3, -1.9],
  [32.3, -9.2],
];

function wing(m: Street, s: Side) {
  // Pink strip with one square opening to a storey, lace below it.
  const [p0, p1] = stretch(s, 24, 25.4);
  const holes = count(0, FLOORS - 1).map((k): Hole => {
    const y = FIRST + F * k;
    return [p0 + 0.2, p1 - 0.14, y + 0.88, y + 3.05];
  });
  pierced(new Faces(), [p0, p1, FIRST, EAVES], holes).into(m, PINK);
  const niche = new Faces();
  for (const h of holes) lining(niche, h, 0, -1.1);
  niche.into(m, SAND);
  for (const [a, b, y, top] of holes) {
    m.box([(a + b) / 2, y, -1.12], [b - a, top - y, 0.05], SHADE);
    m.box([(a + b) / 2, y, -0.1], [b - a, 0.88, 0.05], LACE);
  }
  // Wall behind the wide balconies, its windows, and the cheek to the strip.
  const [w0, w1] = stretch(s, 25.4, 30.6);
  const rooms = count(0, FLOORS - 1).map((k): Hole => {
    const [a, b] = stretch(s, 25.75, 29.2);
    return [a, b, FIRST + F * k + 0.14, FIRST + F * k + 3.05];
  });
  pierced(new Faces(), [w0, w1, FIRST, EAVES + 0.4], rooms, -1.75).into(
    m,
    SAND,
  );
  const x = s * 25.42;
  m.box([x, FIRST, -0.88], [0.06, F * FLOORS, 1.74], SAND);
  for (const [a, b, y] of rooms) windowWall(m, [a, b], y - 0.14, -1.81, 5);
  for (const k of count(0, FLOORS - 1)) {
    const y = FIRST + F * k;
    if (k > 2) {
      balcony(m, mirrored(s, ROUND), y, SAND);
      continue;
    }
    // The three lower ones end in a solid piece that turns up.
    balcony(
      m,
      mirrored(s, [
        [25.4, 0],
        [29.5, 0],
      ]),
      y,
      SAND,
    );
    const end = new Faces();
    const line = mirrored(s, [
      [29.5, 0],
      [30.25, 0],
      [30.25, -1.75],
    ]);
    end.slab(line, y, y + 1.72, true);
    end.into(m, SAND, SHADE);
  }
}

/** Roof slabs over the wings with their broad fascia, and the roof itself. */
function roofs(m: Street) {
  for (const s of [1, -1] as Side[]) {
    const ring: Point[] = mirrored(s, [
      [15.1, -2.4],
      [16.5, 0.75],
      [33.2, 0.75],
      [33.2, -DEEP - 0.8],
      [15.1, -DEEP - 0.8],
    ]);
    m.tower(
      [
        { y: EAVES, p: ring },
        { y: EAVES + 2.05, p: ring },
      ],
      SLAB,
      LID,
    );
    m.plate({ y: EAVES, p: [...ring].reverse() }, SHADE);
  }
  m.box([0, EAVES + 0.35, -DEEP / 2 - 1.5], [31, 2.6, DEEP - 3.4], GREY);
  for (const [x, z, w, d, h] of [
    [-24, -9, 6, 5, 2.6],
    [21, -11, 7, 5, 2.4],
    [6, -12, 5, 4, 3],
  ])
    m.box([x, EAVES + 2, z], [w, h, d], GREY);
}

/** Panes of the hall between white tubes, and the open steel arch over it. */
function hall(m: Street) {
  const top = FIRST + F * FLOORS;
  glazed(m, [-3.45, 3.45, FIRST + 0.9, top - 0.9], -2.1, [6, 11], {
    frame: "#aab4b8",
    glass: "#4a6474",
    bar: 0.045,
  });
  m.box([0, top - 0.95, -3], [7, 3.4, 1.6], SLAB);
  for (const k of count(0, 33)) {
    const y = FIRST + 1.05 + k * 0.45;
    if (y > top - 1) break;
    if (k % 2 && k % 4 !== 1) continue;
    m.box([0, y, -1.72], [7.1, 0.075, 0.075], TUBE);
  }
  rod(
    m,
    [
      -3.7,
      top - 1.2,
      -1.7,
      -3.4,
      top - 0.85,
      -1.6,
      0,
      top - 0.75,
      -1.5,
      3.4,
      top - 0.85,
      -1.6,
      3.7,
      top - 1.2,
      -1.7,
    ],
    0.07,
    TUBE,
    6,
  );
  // The arch: two chords in front of each other, and struts between them.
  const at = (t: number, r: number, drop: number, z: number): Vec => [
    t * r,
    top + 2.35 + 2.1 * (1 - t * t) - drop,
    z,
  ];
  const n = 10;
  const chord = (r: number, drop: number, z: number) =>
    count(0, n).map((i) => at((i / n) * 2 - 1, r, drop, z));
  const [front, rear, low] = [
    chord(8.6, 0, 0.9),
    chord(7.2, 0.35, -2.4),
    chord(5.6, 1.6, -0.8),
  ];
  for (const [line, r] of [
    [front, 0.05],
    [rear, 0.045],
    [low, 0.045],
  ] as [Vec[], number][])
    rod(m, line, r, TUBE, 4);
  near(m, () => {
    for (const i of count(0, n)) {
      rod(m, [front[i], low[i]], 0.032, TUBE, 4);
      rod(m, [rear[i], low[i]], 0.032, TUBE, 4);
      if (i < n) {
        rod(m, [front[i], low[i + 1]], 0.028, TUBE, 4);
        rod(m, [low[i], rear[i + 1]], 0.028, TUBE, 4);
        rod(m, [front[i + 1], rear[i]], 0.026, TUBE, 4);
      }
    }
  });
}

/** Zigzag girders of white tubes over the entrance. */
function girders(m: Street) {
  const [x0, x1, y0, y1] = [-5.7, 6.0, FIRST + 0.05, FIRST + 1.75];
  const n = 8;
  const step = (x1 - x0) / n;
  for (const z of [1.7, 0.4]) {
    rod(m, [x0, y1, z, x1, y1, z], 0.045, TUBE, 4);
    rod(m, [x0 + step / 2, y0, z, x1 - step / 2, y0, z], 0.045, TUBE, 4);
    near(m, () => {
      for (const i of count(0, n - 1)) {
        const x = x0 + i * step;
        for (const d of [-0.05, 0.05]) {
          rod(m, [x, y1, z + d, x + step / 2, y0, z + d], 0.026, TUBE, 4);
          rod(
            m,
            [x + step / 2, y0, z + d, x + step, y1, z + d],
            0.026,
            TUBE,
            4,
          );
        }
      }
    });
  }
  near(m, () => {
    for (const i of count(0, n))
      rod(m, [x0 + i * step, y1, 0.4, x0 + i * step, y1, 1.7], 0.03, TUBE, 4);
  });
}

/** End of the house towards the roundabout, and the plainer one opposite. */
function gable(m: Street, s: Side) {
  // x runs along the end, seen from outside; the street front lies at its left
  // for the southern end and at its right for the northern one.
  const face = s * 30.6;
  const flip = (a: number, b: number): Point =>
    s > 0 ? [a, b] : [DEEP - b, DEEP - a];
  m.at(face, 0, s > 0 ? 0 : -DEEP, (s * Math.PI) / 2, () => {
    const holes: Hole[] = [];
    const strip: Hole[] = [];
    const [g0, g1] = flip(9.3, 10.7);
    for (const k of count(0, FLOORS - 1)) {
      const y = FIRST + F * k;
      const [a, b] = flip(3.3, 8.6);
      const [c, d] = flip(11, 15.6);
      holes.push([a, b, y + 0.14, y + 3.05], [c, d, y + 0.14, y + 3.05]);
      strip.push([g0 + 0.16, g1 - 0.16, y + 0.88, y + 3.05]);
    }
    const f = new Faces();
    const [l0, l1] = flip(1.75, 9.3);
    pierced(
      f,
      [l0, l1, FIRST, EAVES + 0.4],
      holes.filter((_, i) => i % 2 === 0),
    );
    const [r0, r1] = flip(10.7, DEEP);
    pierced(
      f,
      [r0, r1, FIRST, EAVES + 0.4],
      holes.filter((_, i) => i % 2),
    );
    f.into(m, SAND);
    pierced(new Faces(), [g0, g1, FIRST, EAVES], strip, 1.05).into(m, PINK);
    const side = new Faces();
    for (const x of [g0, g1])
      side.quad(
        [x, FIRST, 0],
        [x, FIRST, 1.05],
        [x, EAVES, 1.05],
        [x, EAVES, 0],
      );
    for (const h of strip) lining(side, h, 1.05, 0.05);
    side.into(m, SAND);
    for (const [a, b, y] of strip)
      m.box([(a + b) / 2, y, 0.95], [b - a, 0.88, 0.05], LACE);
    for (const [i, [a, b, y]] of holes.entries())
      windowWall(m, [a, b], y - 0.14, -0.06, i % 2 ? 5 : 6);
    for (const k of count(0, FLOORS - 1)) {
      const y = FIRST + F * k;
      if (k < 3) {
        const [a, b] = flip(2.7, 9.3);
        balcony(
          m,
          [
            [a, 0],
            [a, 1.35],
            [b, 1.35],
            [b, 0],
          ],
          y,
          SAND,
        );
      }
      const [c, d] = flip(10.9, 17.4);
      balcony(
        m,
        [
          [c, 0],
          [c, 1.35],
          [d, 1.35],
          [d, 0],
        ],
        y,
        SAND,
      );
    }
  });
}

/** The low storey that runs out below the southern end, its terrace on top. */
function base(m: Street) {
  const half = PEARL_LONG / 2;
  const ring: Point[] = [
    [-half, 0.05],
    [half, 0.05],
    [half, -DEEP],
    [-half, -DEEP],
  ];
  m.tower(
    [
      { y: -1.2, p: ring },
      { y: FIRST, p: ring },
    ],
    SAND,
    LID,
  );
  // Upper storeys behind the fronts.
  m.box([0, FIRST, -DEEP / 2 - 1.3], [61.1, F * FLOORS, DEEP - 2.9], SAND);
  for (const s of [1, -1]) {
    const line: Point[] =
      s > 0
        ? [
            [30.3, 0.05],
            [half, 0.05],
            [half, -DEEP],
          ]
        : [
            [-half, -DEEP],
            [-half, 0.05],
            [-30.3, 0.05],
          ];
    const f = new Faces();
    f.band(line, FIRST, FIRST + 0.95);
    f.band(
      line.map(([x, z]): Point => [x - s * 0.16, z - 0.16]).reverse(),
      FIRST,
      FIRST + 0.95,
    );
    f.into(m, SAND);
    glassRail(m, line, FIRST + 0.92, {
      high: 0.85,
      tone: { hex: "#8c8a78", body: 0.4 },
      rail: RAIL,
    });
    for (const [x, z] of line)
      m.box([x - s * 0.2, FIRST, z - 0.15], [0.42, 1.9, 0.42], SAND);
  }
}

/** The house above its shops, which stand in nasaq-pearl-shops.ts. */
export function pearlHouse(m: Street) {
  base(m);
  hall(m);
  girders(m);
  roofs(m);
  for (const s of [1, -1] as Side[]) {
    middle(m, s);
    recess(m, s);
    prow(m, s);
    wing(m, s);
    gable(m, s);
  }
  // Cross pipes and lamps on the grey middle.
  near(m, () => {
    for (const s of [1, -1]) {
      rod(
        m,
        [
          s * 4.4,
          FIRST + F * FLOORS + 0.35,
          -1.05,
          s * 11.2,
          FIRST + F * FLOORS + 0.75,
          -0.35,
        ],
        0.045,
        TUBE,
        5,
      );
      for (const x of [6.9, 8.6])
        m.box(
          [s * x, FIRST + F * FLOORS + 0.6, -0.6],
          [0.16, 0.3, 0.2],
          lamp("#fff0d0", 0.5),
        );
    }
  });
}
