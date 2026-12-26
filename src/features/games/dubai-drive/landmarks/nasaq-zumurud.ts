// Zumurud Tower: grooved beige stone, blue balconies in the middle of both long
// sides, dark windows under slats at the narrow ends, and a low block with folded
// balconies beside it. Laid flat from photographs from the street of December 2026
// and read off in metres; the back follows the front (a guess).
import { type Finish, louvres, metal, paint } from "./coat";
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
  on,
  pane,
  pierced,
  rod,
  type Street,
  spot,
} from "./nasaq-kit";
import { shade } from "./street-kit";
import { letters } from "./street-signs";

/** Long and narrow side of the tower, storeys, top of the stone. */
export const LONG = 33;
export const WIDE = 23.4;
const F = 3.33;
export const TOP = 100.3;
/** Floors above the ground floor; the ninth one is a high one for machines. */
const FLOORS = [
  ...count(0, 8).map((k) => 4.75 + F * k),
  ...count(0, 18).map((k) => 36.98 + F * k),
];
const HIGH = 8;

const STONE = paint("#b99c7c", 0.13);
const PALE = paint("#c4ab8d", 0.13);
const GROOVE = paint("#85765f");
const SOFFIT = paint("#b3a690", 0.08);
const _DARK = paint("#2f3230");
const STEEL = metal("#aab0b2", 0.06);
const BLUE = { hex: "#3a6f9f", body: 0.78 };
const WINDOW = { frame: "#3a4146", glass: "#2d5f95", bar: 0.05, depth: 0.05 };
const ROOM = { frame: "#8f8a80", glass: "#39444a", bar: 0.07, depth: 0.06 };
const SLATS = louvres("#b9ad99", 3, 0.2);

/** A flat strip on a wall at z: from x to x and from y to y. */
const strip = (f: Faces, [a, b]: Point, [p, q]: Point, z: number) =>
  f.quad([a, p, z], [b, p, z], [b, q, z], [a, q, z]);

/** Grooves between the courses of stone, four to a storey, and at the windows. */
function grooves(
  m: Street,
  [a, b]: Point,
  windows: Point[],
  floors: number[],
  z = 0.006,
) {
  near(m, () => {
    const f = new Faces();
    const line = (span: Point, y: number) => {
      if (span[1] - span[0] > 0.05) strip(f, span, [y - 0.02, y + 0.02], z);
    };
    // They fade out of sight above the eighth floor.
    for (const y of floors.slice(0, 8)) {
      for (const k of [0, 2, 3]) line([a, b], y + 0.35 + (F * k) / 4);
      let x = a;
      for (const [p, q] of windows) {
        line([x, p], y + 0.35 + F / 4);
        x = q;
        for (const s of [p, q])
          strip(f, [s - 0.013, s + 0.013], [y + 2.04, y + F + 0.35], z);
      }
      line([x, b], y + 0.35 + F / 4);
    }
    f.into(m, GROOVE);
  });
}

/** Stone with columns of windows between x and x, from y0 up to the roof. */
function stonePier(
  m: Street,
  span: Point,
  windows: Point[],
  y0: number,
  extra: Hole[] = [],
) {
  const holes = windows.flatMap(([a, b]) =>
    FLOORS.map((y): Hole => [a, b, y + 0.35, y + 2.02]),
  );
  const f = new Faces();
  pierced(f, [...span, y0, TOP], [...holes, ...extra]);
  f.into(m, STONE);
  const cheeks = new Faces();
  for (const h of holes) {
    if (h[2] < 24) lining(cheeks, h, 0, -0.16);
    glazed(m, h, -0.16, [1, 2], WINDOW);
  }
  near(m, () => cheeks.into(m, PALE));
  grooves(m, span, windows, FLOORS);
}

/** Edge of the balconies before the middle of a long side, slightly bowed. */
const bow = (out = 0, n = 6): Point[] =>
  count(0, n).map((i) => {
    const t = (i * 2) / n - 1;
    return [16.5 + t * 8.1, 0.25 + out + 0.32 * (1 - t * t)];
  });

/** Balconies over the whole middle of a long side behind two bands of blue glass. */
function blueBand(m: Street) {
  const back = -1.5;
  const wall = new Faces();
  const doors = FLOORS.flatMap((y) =>
    (
      [
        [9.4, 11.9],
        [13.6, 15.2],
        [17.8, 19.4],
        [21.1, 23.6],
      ] as Point[]
    ).map(([a, b]): Hole => [a, b, y + 0.05, y + 2.3]),
  );
  pierced(wall, [8.4, 24.6, 4.2, TOP], doors, back);
  wall.into(m, STONE);
  for (const h of doors) glazed(m, h, back + 0.01, [2, 1], ROOM);
  const [slabs, bars] = [new Faces(), new Faces()];
  for (const [i, y] of FLOORS.entries()) {
    const n = i < 7 ? 6 : 2;
    slabs.slab(
      [[8.4, back], ...bow(-0.03, n), [24.6, back]],
      y - 0.24,
      y,
      i < 6,
    );
    const line = bow(0, n);
    for (const [p, q] of i < 7
      ? [
          [y - 0.55, y + 0.24],
          [y + 0.27, y + 1.1],
        ]
      : [[y - 0.55, y + 1.1]])
      for (const k of count(1, n)) {
        const [a, b] = [line[k - 1], line[k]];
        pane(
          m,
          [
            [a[0], p, a[1]],
            [b[0], p, b[1]],
            [b[0], q, b[1]],
            [a[0], q, a[1]],
          ],
          BLUE,
        );
      }
    for (const h of [y - 0.58, y + 0.23, y + 1.09])
      bars.band(bow(0.02, n), h, h + 0.05);
    near(m, () => {
      if (i > 5) return;
      const f = new Faces();
      for (const k of count(1, 23)) {
        const x = 8.4 + (k * 16.2) / 24;
        const t = (x - 16.5) / 8.1;
        const z = 0.262 + 0.32 * (1 - t * t);
        strip(f, [x - 0.012, x + 0.012], [y - 0.55, y + 1.1], z);
      }
      f.into(m, STEEL);
      for (const x of [10.6, 14.4, 18.6, 22.4])
        spot(m, [x, y - 0.26, -0.4], 0.12, paint("#d9d6cc", 0.5));
    });
  }
  slabs.into(m, SOFFIT, SOFFIT);
  bars.into(m, STEEL);
  // The wall between two flats, seen edge on behind the glass.
  chest(m, [16.35, 16.65], [4.2, TOP], [back, 0.1], PALE);
  for (const [x, turn] of [
    [8.4, 1],
    [24.6, -1],
  ]) {
    const f = new Faces();
    const path: Point[] = [
      [x, back],
      [x, 0],
    ];
    f.band(turn > 0 ? path : path.reverse(), 4.2, TOP);
    f.into(m, STONE);
  }
}

/**
 * Canopy over a door: seven broad steel blades side by side with a gap between them,
 * high at the wall and drawn out to a thin tip that rises over the drive.
 */
function blades(m: Street, x0: number, step: number) {
  const [steel, under] = [new Faces(), new Faces()];
  const low: Point[] = [
    [0, 3.42],
    [0.9, 3.55],
    [1.8, 3.86],
    [2.75, 4.4],
  ];
  const high: Point[] = [
    [0, 4.14],
    [0.9, 4.06],
    [1.8, 4.14],
    [2.75, 4.46],
  ];
  for (const i of count(0, 6)) {
    const [a, b] = [x0 + i * step, x0 + i * step + step * 0.82];
    for (const k of count(1, 3)) {
      const [[z0, p0], [z1, p1]] = [low[k - 1], low[k]];
      const [q0, q1] = [high[k - 1][1], high[k][1]];
      under.quad([a, p0, z0], [b, p0, z0], [b, p1, z1], [a, p1, z1]);
      steel.quad([a, q1, z1], [b, q1, z1], [b, q0, z0], [a, q0, z0]);
      steel.quad([b, p1, z1], [b, p0, z0], [b, q0, z0], [b, q1, z1]);
      steel.quad([a, p0, z0], [a, p1, z1], [a, q1, z1], [a, q0, z0]);
    }
    const [z, p, q] = [low[3][0], low[3][1], high[3][1]];
    steel.quad([a, p, z], [b, p, z], [b, q, z], [a, q, z]);
  }
  steel.into(m, metal("#a4a8aa", 0.12));
  under.into(m, paint("#4d5254", 0.06));
}

/** Deep porch with a glass door behind the blades; `x0` and `x1` are its sides. */
function porch(m: Street, [x0, x1]: Point, door: Point) {
  const back = -1.35;
  const f = new Faces();
  const hole: Hole = [x0, x1, 0, 3.42];
  lining(f, hole, 0, back);
  pierced(f, hole, [[...door, 0, 3.05]], back);
  f.into(m, STONE, SOFFIT);
  // Dark panes: lights above, fixed glass at the sides, the door in the middle.
  const dark = { frame: "#5b6062", glass: "#171d1f", bar: 0.07, depth: 0.05 };
  glazed(m, [...door, 2.35, 3.05], back - 0.06, [4, 1], dark);
  glazed(m, [...door, 0.02, 2.35], back - 0.06, [4, 2], dark);
  near(m, () => {
    for (const x of [x0 + 0.8, x1 - 0.8])
      m.box([x, 3.36, -1], [0.22, 0.05, 0.22], paint("#fff1d6", 0.8));
  });
}

/** Foot and front of a long side; the one to Nasaq Street carries the name. */
export function longFront(m: Street, named: boolean) {
  const porches: Point[] = [
    [1.65, 7.3],
    [25.7, 31.35],
  ];
  const columns: Point[] = [
    [1.6, 3.05],
    [4.9, 6.27],
  ];
  const open = porches.map(([a, b]): Hole => [a, b, 0, 3.42]);
  stonePier(m, [0, 8.4], columns, -0.6, open);
  stonePier(
    m,
    [24.6, LONG],
    columns.map(([a, b]): Point => [LONG - b, LONG - a]).reverse(),
    -0.6,
    open,
  );
  blueBand(m);
  // Wall with the name between both porches.
  const low: Hole[] = [
    [13.4, 14.7, 1.2, 2.35],
    [18.6, 19.7, 1.2, 2.35],
  ];
  const f = new Faces();
  pierced(f, [8.4, 24.6, -0.6, 4.2], low);
  f.quad([8.4, 4.2, 0], [24.6, 4.2, 0], [24.6, 4.2, -1.5], [8.4, 4.2, -1.5]);
  f.into(m, STONE);
  for (const h of low) glazed(m, h, -0.05, [2, 1], WINDOW);
  near(m, () => {
    const g = new Faces();
    for (const y of [0.85, 2.5]) {
      strip(g, [7.3, 25.7], [y - 0.02, y + 0.02], 0.006);
      for (const s of [0, 1])
        strip(g, s ? [31.35, LONG] : [0, 1.65], [y - 0.02, y + 0.02], 0.006);
    }
    for (const x of [8.4, 12.4, 16.5, 20.6, 24.6])
      strip(g, [x - 0.013, x + 0.013], [0, 4.2], 0.007);
    strip(g, [0, LONG], [4.2, 4.24], 0.008);
    g.into(m, GROOVE);
    for (const x of [0.8, 7.85, 15.9, 25.2, 32.2])
      m.box([x, 3, 0.09], [0.34, 0.2, 0.17], paint("#d8d6cf", 0.7));
  });
  porch(m, porches[0], [2.3, 6.8]);
  porch(m, porches[1], [26.2, 30.7]);
  blades(m, 1.5, 0.86);
  blades(m, 25.6, 0.86);
  if (!named) return;
  const look = {
    font: "bold",
    color: "#a59a83",
    metal: true,
    side: "#5d5648",
    deep: 0.12,
    free: true,
    light: "back",
    glow: "#ffe2b0",
  } as const;
  letters(m, "ZUMURUD TOWER", [11.8, 3.62, 0.12], 0, {
    ...look,
    high: 0.62,
    wide: 6.4,
  });
  letters(m, "برج زمـــرد", [20.5, 3.6, 0.12], 0, {
    ...look,
    high: 0.78,
    wide: 6.6,
  });
  rod(m, [8.6, 3.95, 0.05, 24.2, 3.95, 0.05], 0.02, STEEL, 4);
}

/** Windows in five panes under slats, between two piers, floor by floor. */
function slatted(m: Street, [a, b]: Point, from: number) {
  const [f, stones] = [new Faces(), new Faces()];
  for (const [i, y] of FLOORS.entries()) {
    if (y < from) continue;
    const tall = i === HIGH ? 5.59 - F : 0;
    const [sill, mid, head] = [y + 0.15, y + 1.8 + tall * 0.45, y + 2.6 + tall];
    glazed(m, [a, b, sill, mid], -0.22, [5, 2], WINDOW);
    strip(f, [a, b], [mid, head], -0.18);
    stones.quad(
      [a, head, 0],
      [b, head, 0],
      [b, y + F + tall + 0.15, 0],
      [a, y + F + tall + 0.15, 0],
    );
    stones.quad([a, head, -0.22], [b, head, -0.22], [b, head, 0], [a, head, 0]);
    stones.quad(
      [a, y + F + tall + 0.15, 0],
      [b, y + F + tall + 0.15, 0],
      [b, y + F + tall + 0.15, -0.22],
      [a, y + F + tall + 0.15, -0.22],
    );
    // Single slats up to the fifth floor, a pattern of the finish above it.
    if (i > 4) continue;
    near(m, () => {
      const g = new Faces();
      for (const k of count(0, 3)) {
        const h = mid + 0.05 + ((head - mid) * k) / 4;
        g.quad(
          [a, h, -0.02],
          [b, h, -0.02],
          [b, h + 0.09, -0.12],
          [a, h + 0.09, -0.12],
        );
      }
      g.into(m, PALE);
    });
  }
  f.into(m, SLATS);
  stones.into(m, STONE);
}

/** Stone balcony with a glass rail before a corner of the tower. */
function cornerBalcony(
  m: Street,
  [a, b]: Point,
  y: number,
  out: number,
  flip: boolean,
) {
  const path: Point[] = [
    [a, -1.4],
    [a, out],
    [b, out],
    [b, -1.4],
  ];
  const f = new Faces();
  f.slab(path, y - 0.62, y + 0.25, true, y);
  f.band(
    [
      [a - 0.05, out + 0.05],
      [b + 0.05, out + 0.05],
    ],
    y - 0.62,
    y - 0.45,
  );
  f.into(m, PALE, SOFFIT);
  glassRail(
    m,
    [
      [a + 0.06, flip ? out - 0.07 : 0.05],
      [a + 0.06, out - 0.07],
      [b - 0.06, out - 0.07],
      [b - 0.06, flip ? 0.05 : out - 0.07],
    ].filter(
      (p, i, all) => !i || p[1] !== all[i - 1][1] || p[0] !== all[i - 1][0],
    ) as Point[],
    y + 0.25,
    { high: 0.75, gap: 0, tone: BLUE, rail: STEEL, posts: 0 },
  );
}

/** A narrow side above its ground floor: x runs from corner to corner. */
export function shortFront(m: Street, from = 0) {
  const strips: Point[] = [
    [4.4, 10.4],
    [13, 19],
  ];
  const f = new Faces();
  for (const span of [
    [3.6, 4.4],
    [10.4, 13],
    [19, 19.8],
  ] as Point[]) {
    strip(f, span, [Math.max(from, 0) - 0.6, TOP], 0);
    grooves(
      m,
      span,
      [],
      FLOORS.filter((y) => y >= from - 1),
    );
  }
  for (const s of strips) slatted(m, s, from - 1);
  // Both corners are open: the wall lies back, a slim pier stands at the edge.
  for (const s of [0, 1]) {
    const x = (v: number) => (s ? WIDE - v : v);
    const span = (p: number, q: number): Point =>
      s ? [WIDE - q, WIDE - p] : [p, q];
    strip(f, span(0, 0.45), [from - 0.6, TOP], 0);
    // The high storey for machines has a blank wall here.
    const doors = FLOORS.filter((y, i) => y >= from - 1 && i !== HIGH).map(
      (y): Hole => [...span(1.1, 3), y + 0.05, y + 2.25],
    );
    pierced(f, [...span(0.45, 3.6), Math.max(from, 0) - 0.6, TOP], doors, -1.4);
    for (const h of doors) glazed(m, h, -1.45, [2, 1], ROOM);
    for (const [p, turn] of [
      [0.45, 1],
      [3.6, -1],
    ]) {
      const path: Point[] = [
        [x(p), -1.4],
        [x(p), 0],
      ];
      f.band(turn > 0 === !s ? path : path.reverse(), from - 0.6, TOP);
    }
    for (const [i, y] of FLOORS.entries())
      if (y >= from - 1 && i !== HIGH)
        cornerBalcony(m, span(0.3, 3.6), y, i > HIGH ? 1.15 : 0.7, !s);
  }
  f.into(m, STONE);
}

/** Glass storey set back on the roof and the dark turret between two fins. */
export function crown(m: Street) {
  const [L, W] = [LONG, WIDE];
  m.plate(
    {
      y: TOP,
      p: [
        [0, 0],
        [L, 0],
        [L, -W],
        [0, -W],
      ],
    },
    SOFFIT,
  );
  const blue = { frame: "#7f95ab", glass: "#2c62a6", bar: 0.05, depth: 0.03 };
  // Two storeys of blue mirror glass over the stone, a pale band between them.
  const walls: [Point, Point][] = [
    [
      [0.4, -0.4],
      [L - 0.4, -0.4],
    ],
    [
      [L - 0.4, -0.4],
      [L - 0.4, -W + 0.4],
    ],
    [
      [L - 0.4, -W + 0.4],
      [0.4, -W + 0.4],
    ],
    [
      [0.4, -W + 0.4],
      [0.4, -0.4],
    ],
  ];
  const [pale, cap] = [paint("#a9aca2", 0.1), paint("#6d7f92", 0.06)];
  for (const [i, [a, b]] of walls.entries())
    on(m, a, b, TOP, (w) => {
      const n = i % 2 ? 14 : 20;
      glazed(m, [0, w, 0, 5], 0, [n, 4], blue);
      glazed(m, [0, w, 5.9, 8.6], 0, [n, 2], blue);
      const f = new Faces();
      strip(f, [0, w], [5, 5.9], 0.01);
      f.into(m, pale);
    });
  m.plate({ y: TOP + 8.6, p: walls.map(([a]) => a) }, cap);
  // The middle rises on, a long wall of stone with glass between two fins at its ends.
  const [z0, z1, high] = [-W / 2 - 4.6, -W / 2 + 4.6, TOP + 18];
  chest(m, [0.7, L - 0.7], [TOP, high - 0.7], [z0 + 0.2, z1 - 0.2], STONE);
  for (const [a, b] of [
    [
      [L - 0.35, z1],
      [L - 0.35, z0],
    ],
    [
      [0.35, z0],
      [0.35, z1],
    ],
  ] as [Point, Point][])
    on(m, a, b, TOP, (w) => {
      glazed(m, [1.2, w - 1.2, 0, 17.2], 0.02, [6, 14], blue);
      for (const [p, q] of [
        [0, 1.2],
        [w - 1.2, w],
      ] as Point[])
        chest(m, [p, q], [-0.4, 18], [-3, 0.4], STONE);
    });
}

/** Bodies that fill the house behind its fronts, and its shade on the ground. */
export function core(m: Street, wall: Finish = SOFFIT) {
  m.solid(
    [
      [1.6, -1.7],
      [LONG - 1.6, -1.7],
      [LONG - 1.6, -WIDE + 1.7],
      [1.6, -WIDE + 1.7],
    ],
    3.6,
    TOP - 0.05,
    wall,
    wall,
  );
  shade(m, [LONG / 2, 0, -WIDE / 2], LONG * 1.1, WIDE * 1.2, 0, {
    dark: 0.5,
    rim: 1.2,
  });
}
