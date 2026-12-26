// The side of KG Tower to the street: two upright piers with a pair of panes on every
// storey, deep loggias whose parapets swing back to a column of round balconies, two
// columns of white boxes between the piers, and long balconies on the arc. Measured
// on one photograph laid flat on this side, December 2026. Places are metres along
// (u) and across (v) the tower, see kg-kit.ts.
import { facade, metal, paint, type Vec } from "./coat";
import { at, count, floor, Skin, STEEL, STOREY, slabs } from "./kg-kit";
import type { Point } from "./kit";
import { pane, type Street } from "./street-kit";
import { faces, near } from "./street-shapes";

/** Pale metal panels: one joint at the sill of the windows, one at their head. */
const SPLIT = 0.397;
const PANEL = slabs("#e4dfd5", SPLIT, 0.05);
const ALONG = 0.76;
/** Walls and ceilings in the depth of the loggias never see the sun. */
const INNER = slabs("#645c50", SPLIT, 0.06);
const SOFFIT = paint("#544d43", 0.07);
/** Undersides that stand out in the open are paler than the ceilings within. */
const UNDER = paint("#988e7e", 0.08);
const SHADY = paint("#787063", 0.07);
const FLOOR = paint("#7a7265", 0.04);
const CLEAR = { hex: "#b7ccd6", body: 0.22 };
const WHITE = paint("#e9e7e1", 0.08);

const mix = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
const apart = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const v3 = ([x, z]: Point, y: number): Vec => [x, y, z];
const places = (list: Point[]) => list.map(([u, v]) => at(u, v));

/** Panels from a to b, left to right from outside, upright joints `joints` metres from a. */
function clad(
  s: Skin,
  a: Point,
  b: Point,
  y0: number,
  y1: number,
  joints?: number[],
) {
  const l = apart(a, b);
  const n = Math.max(Math.round(l / 1.1), 1);
  const stops = [0, ...(joints ?? count(1, n - 1).map((i) => (i * l) / n)), l];
  const [t0, t1] = [y0 - ALONG, y1 - ALONG];
  for (let i = 1; i < stops.length; i++) {
    const [p, q] = [mix(a, b, stops[i - 1] / l), mix(a, b, stops[i] / l)];
    const x0 = i === 1 ? 0.3 : 0;
    const x1 = i === stops.length - 1 ? 0.7 : 1;
    s.quad(
      [v3(p, y0), v3(q, y0), v3(q, y1), v3(p, y1)],
      [x0, t0, x1, t0, x1, t1, x0, t1],
    );
  }
}

/** Parapet, glass and rail of every balcony against its floor. */
const [LOW, HIGH, RAIL] = [0.96, 0.15, 0.73];

class Balconies {
  readonly front = new Skin();
  private m: Street;
  private below: Vec[] = [];
  private open: Vec[] = [];
  private above: Vec[] = [];
  private rails: Vec[] = [];
  private spots: Vec[] = [];

  constructor(m: Street) {
    this.m = m;
  }

  /**
   * One balcony: its rim from left to right, and as many points behind it where its
   * floor ends. `glass` is left out where the parapet stands alone.
   */
  put(rim: Point[], back: Point[], k: number, glass = true, open = false) {
    const y = floor(k);
    const [y0, y1, top] = [y - LOW, y + HIGH, y + RAIL];
    this.front.sides(rim, y0, y1);
    for (let i = 1; i < rim.length; i++) {
      const [a, b, c, d] = [rim[i - 1], rim[i], back[i], back[i - 1]];
      (open ? this.open : this.below).push(
        v3(d, y0),
        v3(c, y0),
        v3(b, y0),
        v3(a, y0),
      );
      this.above.push(
        v3(a, y - 0.3),
        v3(b, y - 0.3),
        v3(c, y - 0.3),
        v3(d, y - 0.3),
      );
      const e = 0.09 / Math.max(apart(a, d), 0.1);
      const [p, q] = [mix(a, d, e), mix(b, c, e)];
      // The upper side of the parapet.
      this.above.push(v3(a, y1), v3(b, y1), v3(q, y1), v3(p, y1));
      if (!glass) continue;
      pane(this.m, [v3(p, y1), v3(q, y1), v3(q, top), v3(p, top)], CLEAR);
      this.rails.push(
        v3(p, top),
        v3(q, top),
        v3(q, top + 0.06),
        v3(p, top + 0.06),
      );
    }
    const h = Math.floor(rim.length / 2);
    const [a, b] = [
      mix(rim[h - 1], rim[h], 0.5),
      mix(back[h - 1], back[h], 0.5),
    ];
    const [x, z] = mix(a, b, 0.45);
    const r = 0.1;
    this.spots.push(
      [x - r, y0 - 0.01, z - r],
      [x + r, y0 - 0.01, z - r],
      [x + r, y0 - 0.01, z + r],
      [x - r, y0 - 0.01, z + r],
    );
  }

  into() {
    this.front.into(this.m, PANEL);
    faces(this.m, this.below, SHADY);
    faces(this.m, this.open, UNDER);
    faces(this.m, this.above, FLOOR);
    faces(this.m, this.rails, STEEL);
    near(this.m, () => faces(this.m, this.spots, paint("#2b2925", 0.02)));
  }
}

/** Windows and glass doors in a wall, `list` metres from its left end. */
function glaze(
  s: Skin,
  a: Point,
  b: Point,
  list: Point[],
  [y0, y1]: Point,
  seed: number,
) {
  for (const [i, x] of list.entries())
    s.hole(a, b, x, [y0, y1], seed + i * 7, [1, y1 - y0]);
}
const dark = (pane_: number, storey: number, glass = "#2a3947") =>
  facade("#b9b6ae", glass, {
    pane: pane_,
    storey,
    band: 0,
    pier: 0.07,
    depth: 0.12,
  });

// The two piers.
const PIERS: [number, number, number][] = [
  [21.9, 17.35, 14.4],
  [35.4, 30.9, 13.6],
];
const ROOF = 61.4;
const FOOT = 5.4;

function piers(m: Street) {
  const s = new Skin();
  const w = new Skin();
  for (const [i, [u0, u1, v]] of PIERS.entries()) {
    const [a, b] = [at(u0, v), at(u1, v)];
    clad(s, a, b, FOOT, ROOF, [1.35, 2.35, 3.35]);
    clad(s, at(u1, v), at(u1, 11), FOOT, ROOF);
    clad(s, at(u0, 11), at(u0, v), FOOT, ROOF);
    for (const k of count(2, 15)) {
      const y = floor(k) + 1.65;
      w.hole(a, b, [1.35, 3.35], [y, y + 1.45], k * 5 + i * 3, [1, 1.45]);
    }
  }
  s.into(m, PANEL);
  w.into(
    m,
    facade("#8f9294", "#4d8fd2", {
      pane: 1,
      storey: 1.45,
      band: 0,
      pier: 0.02,
      depth: 0.22,
    }),
  );
}

// Loggias between the first pier with windows and the round balconies.
const RIGHT: Point[] = [
  [17.35, 14.25],
  [15.3, 14.15],
  [13.2, 13.92],
  [11.7, 13.62],
  [10.45, 13.25],
];
const DEEP = 11.6;

function rightLoggias(m: Street, b: Balconies, inner: Skin, glass: Skin) {
  const rim = places(RIGHT);
  const back = places(RIGHT.map(([u]) => [u, DEEP]));
  for (const k of count(4, 16)) b.put(rim, back, k);
  // The lowest one runs on to the corner of the house.
  b.put(
    places([
      [17.35, 14.5],
      [11, 14.8],
      [4.7, 15],
    ]),
    places([
      [17.35, DEEP],
      [11, DEEP],
      [4.7, 12.5],
    ]),
    3,
  );
  const top = floor(16) + 2;
  const [p, q] = [at(17.35, DEEP), at(10.45, DEEP)];
  clad(inner, p, q, FOOT, top);
  for (const k of count(3, 16)) {
    const y = floor(k) - 0.3;
    glaze(
      glass,
      p,
      q,
      [
        [0.5, 1.5],
        [1.5, 2.5],
        [2.5, 3.4],
        [4.6, 5.6],
        [5.6, 6.6],
      ],
      [y, y + 2.45],
      k * 11,
    );
  }
  // White wall between the two bays, its head flush with the parapets.
  const s = new Skin();
  s.walls(
    places([
      [13.4, DEEP],
      [13.4, 13.86],
      [13.05, 13.8],
      [13.05, DEEP],
    ]),
    floor(3) - 0.9,
    top,
  );
  s.into(m, PANEL);
  // Curtain of blue glass behind the round balconies.
  const g = new Skin();
  const [c, d] = [at(10.45, 12.6), at(4.6, 12.6)];
  const l = apart(c, d);
  g.quad(
    [v3(c, FOOT), v3(d, FOOT), v3(d, 64), v3(c, 64)],
    [0, FOOT, l, FOOT, l, 64, 0, 64],
  );
  g.into(
    m,
    facade("#1b2430", "#3f7fc0", {
      pane: 1.15,
      storey: STOREY / 2,
      band: 0.045,
      pier: 0.03,
      depth: 0.03,
    }),
  );
  clad(inner, at(10.45, DEEP), at(10.45, 12.6), FOOT, top);
}

/** Round balconies in a column before the blue glass. */
function cups(b: Balconies) {
  const [u, v, r] = [8.6, 14.45, 1.85];
  const n = 10;
  const rim: Point[] = [at(u + r, 12.6)];
  const back: Point[] = [at(u + r, 12.6)];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI;
    rim.push(at(u + Math.cos(t) * r, v + Math.sin(t) * r));
    back.push(at(u + Math.cos(t) * r, 12.6));
  }
  rim.push(at(u - r, 12.6));
  back.push(at(u - r, 12.6));
  for (const k of [2, ...count(4, 16)]) b.put(rim, back, k, true, true);
}

/** Two columns of boxes in the recess between the piers, and the frame over them. */
function boxes(m: Street, b: Balconies, inner: Skin, glass: Skin) {
  const [left, right, wall] = [30.9, 21.9, 11.7];
  const [p, q] = [at(left, wall), at(right, wall)];
  const cap = 49.8;
  const metalWall = new Skin();
  clad(metalWall, p, q, FOOT, cap);
  metalWall.into(m, slabs("#96918a", SPLIT, 0.05));
  for (const k of count(2, 12)) {
    for (const [u0, u1] of [
      [30.17, 26.85],
      [25.75, 22.46],
    ])
      b.put(
        places([
          [u0, wall],
          [u0, 13.7],
          [u1, 13.7],
          [u1, wall],
        ]),
        places([
          [u0, wall],
          [u0, wall],
          [u1, wall],
          [u1, wall],
        ]),
        k,
      );
    const y = floor(k) - 0.3;
    glaze(
      glass,
      p,
      q,
      [
        [1.2, 2.2],
        [2.2, 3.2],
        [5.7, 6.7],
        [6.7, 7.7],
      ],
      [y, y + 2.4],
      k * 13 + 4,
    );
  }
  // Two beams with an open storey between them, and the terrace over both.
  const s = new Skin();
  const [f, g] = [at(left, 13.75), at(right, 13.75)];
  s.sides([f, g], cap, 51.8);
  s.sides([f, g], 53.5, 55.4);
  const post = (y0: number, y1: number) =>
    s.sides(
      places([
        [26.9, 12.6],
        [26.9, 13.82],
        [26.5, 13.82],
        [26.5, 12.6],
      ]),
      y0,
      y1,
    );
  post(51.8, 53.5);
  post(55.4, 58);
  for (const [u0, u1] of [
    [30.3, 27.1],
    [26.1, 22.8],
  ])
    s.sides(
      places([
        [u0, 12.6],
        [u0, 13.9],
        [u1, 13.9],
        [u1, 12.6],
      ]),
      55.5,
      57.2,
    );
  s.into(m, PANEL);
  clad(inner, at(left, 9.6), at(right, 9.6), cap, ROOF);
  const flat = (y: number, up: boolean, finish: typeof SOFFIT, to = 9.6) => {
    const quad = [
      v3(at(left, to), y),
      v3(at(right, to), y),
      v3(g, y),
      v3(f, y),
    ];
    faces(m, up ? quad.reverse() : quad, finish);
  };
  flat(cap, false, SOFFIT, wall);
  flat(51.8, true, FLOOR);
  flat(53.5, false, SOFFIT);
  flat(55.4, true, FLOOR);
}

// Long balconies on the arc, left to right.
const SHORT: Point[] = [
  [44.1, 12],
  [43.2, 12.3],
  [41.4, 12.85],
  [39.3, 13.3],
  [37.3, 13.52],
  [35.4, 13.6],
];
const LONG: Point[] = [
  [47.25, 9.8],
  [47.05, 10.45],
  [46.4, 11],
  [45.3, 11.55],
  ...SHORT,
];
const swells = new Set([3, 4, 8, 9, 13]);
/** The wall behind them, at the same metres along the tower. */
const behind = (u: number) => 11.2 - Math.max(u - 39, 0) ** 1.6 * 0.095;

function leftLoggias(m: Street, b: Balconies, inner: Skin, glass: Skin) {
  const back = (list: Point[]) =>
    places(list.map(([u]) => [Math.min(u, 47.1), behind(u)]));
  const top = floor(15) + 3.5;
  for (const k of count(3, 15)) {
    const line = swells.has(k) ? LONG : SHORT;
    b.put(places(line), back(line), k);
    if (swells.has(k)) continue;
    // Where the long one stops, a box of its own turns round the corner.
    b.put(
      places([
        [47.35, 8.7],
        [47.15, 10.2],
        [44.3, 11.05],
        [44.3, 10],
      ]),
      places([
        [47.35, 8.7],
        [46.9, 8.8],
        [44.3, 10],
        [44.3, 10],
      ]),
      k,
    );
  }
  const wall = [47.2, 45.3, 43.2, 41.3, 39.3, 37.3, 35.4].map((u) =>
    at(u, behind(u)),
  );
  for (let i = 1; i < wall.length; i++) {
    const [p, q] = [wall[i - 1], wall[i]];
    clad(inner, p, q, floor(2), top);
    const l = apart(p, q);
    for (const k of count(3, 15)) {
      const y = floor(k) - 0.3;
      glaze(
        glass,
        p,
        q,
        [
          [0.06, l / 2],
          [l / 2, l - 0.06],
        ],
        [y, y + 2.45],
        k * 17 + i * 3,
      );
    }
  }
  const s = new Skin();
  s.walls(
    places([
      [39.5, 11.1],
      [39.5, 13.2],
      [39.12, 13.25],
      [39.12, 11.1],
    ]),
    floor(3) + HIGH,
    top,
  );
  // The lowest storey is one band of dark glass, set back under the first balcony.
  const g = new Skin();
  const low = places([
    [47.1, 9.7],
    [44.3, 11.4],
    [41.4, 12.4],
    [38.4, 13],
    [35.4, 13.2],
  ]);
  let x = 0;
  for (let i = 1; i < low.length; i++) {
    const [p, q] = [low[i - 1], low[i]];
    const to = x + apart(p, q);
    const [y0, y1] = [floor(2) - 1.3, floor(3) - LOW];
    g.quad(
      [v3(p, y0), v3(q, y0), v3(q, y1), v3(p, y1)],
      [x, 0, to, 0, to, y1 - y0, x, y1 - y0],
    );
    s.sides([p, q], y0 - 0.35, y0);
    x = to;
  }
  g.into(
    m,
    facade("#20262c", "#223445", {
      pane: 1.3,
      storey: floor(3) - LOW - floor(2) + 1.3,
      band: 0,
      pier: 0.03,
      depth: 0.04,
    }),
  );
  b.put(
    places([
      [44.6, 11],
      [44.7, 12.2],
      [42.2, 13.1],
      [42.1, 12],
    ]),
    places([
      [44.6, 11],
      [44.6, 11],
      [42.1, 12],
      [42.1, 12],
    ]),
    2,
  );
  // The pale pier between them and the small balconies at the far corner.
  s.walls(
    places([
      [49.2, 6.2],
      [49.7, 8.5],
      [47.3, 9.75],
      [46.6, 8.2],
    ]),
    FOOT,
    ROOF,
  );
  s.into(m, PANEL);
}

/** Small balconies between that pier and the corner towards the big road. */
function farBalconies(b: Balconies) {
  for (const k of count(2, 15))
    b.put(
      places([
        [53.6, 5],
        [53, 7],
        [50.1, 7.75],
        [49.7, 6.4],
      ]),
      places([
        [53.6, 5],
        [52.4, 4.6],
        [50.4, 5.4],
        [49.7, 6.4],
      ]),
      k,
    );
}

export function towerFront(m: Street) {
  piers(m);
  const b = new Balconies(m);
  const [inner, glass] = [new Skin(), new Skin()];
  rightLoggias(m, b, inner, glass);
  boxes(m, b, inner, glass);
  leftLoggias(m, b, inner, glass);
  cups(b);
  farBalconies(b);
  b.into();
  inner.into(m, INNER);
  glass.into(m, dark(1, 2.45));
  // White frames of the doors that stand in some of the loggias.
  near(m, () => {
    const list: Vec[] = [];
    for (const [i, k] of [3, 4, 5, 6, 7, 8].entries())
      for (const u of [28.6, 24.2, 16.4 - (i % 3) * 0.9]) {
        const v = u > 20 ? 11.77 : DEEP + 0.07;
        const y = floor(k) - 0.3;
        for (const [x0, x1, y0, y1] of [
          [0, 0.07, 0, 2.3],
          [0.78, 0.85, 0, 2.3],
          [0, 0.85, 2.23, 2.3],
        ])
          list.push(
            v3(at(u - x0, v), y + y0),
            v3(at(u - x1, v), y + y0),
            v3(at(u - x1, v), y + y1),
            v3(at(u - x0, v), y + y1),
          );
      }
    faces(m, list, WHITE);
  });
  m.box([26.7, 57.8, -13.4], [0.5, 0.3, 0.8], metal("#d8d6d0", 0.04));
}
