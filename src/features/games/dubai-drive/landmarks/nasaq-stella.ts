// Stella Maris: blue glass from top to bottom, on every floor thin white slabs that
// run out to points and back, with solid wedges in their rails, a white fin at one
// corner and a dark glass crown; before it a white house of three storeys with a
// garden on its roof. Read off photographs from the street, December 2026; the
// sides towards the harbour follow the front (a guess).
import { leaf, metal, paint } from "./coat";
import type { Point } from "./kit";
import {
  CLEAR,
  chest,
  count,
  Faces,
  glassRail,
  glazed,
  long,
  off,
  on,
  pane,
  rod,
  type Street,
} from "./nasaq-kit";
import { plant } from "./street-green";
import { shade } from "./street-kit";

type Place = (p: Point) => Point;

/** Corners of the tower, left to right as seen from outside. */
const RING: Point[] = [
  [-702.5, 906],
  [-697.2, 894.3],
  [-725.1, 867.9],
  [-738.6, 873.6],
  [-742.8, 888.2],
  [-743.2, 898.5],
  [-716, 918.8],
];
const F = 3.75;
const FIRST = 20.8;
const LAST = 42;
const TOP = 199.4;

/** Edge of a slab along a side: metres along it, out from the glass, solid rail. */
type Edge = [s: number, out: number, solid: number][];
const FRONT: Edge = [
  [0, 1.9, 0],
  [3, 1.75, 0],
  [6.8, 1.36, 0],
  [7.7, 1.26, 0.95],
  [14.7, 0.3, 0],
  [19, 0.3, 0],
  [25.7, 1.35, 0.95],
  [27.2, 1.6, 0],
  [30.6, 2, 0],
  [30.7, 0.35, 0],
  [31.3, 0.45, 0],
  [34.9, 1.25, 0.9],
  [36.1, 1.5, 0],
  [38.3, 1.9, 0],
  [38.4, 0.3, 0],
];
const PROW: Edge = [
  [0, 0.2, 0],
  [3, 0.25, 0],
  [9.5, 1.5, 0.95],
  [10.4, 1.65, 0],
  [12.84, 1.9, 0],
];
const SUNNY: Edge = [
  [0, 0.3, 0],
  [5, 1.4, 0.95],
  [6.4, 1.8, 0],
  [9, 2.4, 0],
  [11.5, 1.9, 0],
  [12.6, 1.6, 0.95],
  [18.4, 0.2, 0],
];
const small = (l: number): Edge => [
  [0, 0.3, 0],
  [l * 0.6, 1.7, 0.9],
  [l, 0.3, 0],
];

const WHITE = paint("#e9e7e1", 0.15);
const UNDER = paint("#cfc9bd", 0.12);
const GLASS = { frame: "#1f3a63", glass: "#24508a", bar: 0.06, depth: 0.03 };
const CROWN = { frame: "#1c2d47", glass: "#223f66", bar: 0.05, depth: 0.03 };
const SMOOTH = paint("#e2dfd8", 0.13);
const STEEL = metal("#b6babc", 0.05);

/** Slabs of one side with their solid wedges and clear rails. */
function slabs(m: Street, edge: Edge) {
  const [white, under] = [new Faces(), new Faces()];
  for (const k of count(0, LAST)) {
    const y = FIRST + F * k;
    for (let i = 1; i < edge.length; i++) {
      const [[a, p, h], [b, q, g]] = [edge[i - 1], edge[i]];
      white.quad(
        [a, y - 0.3, p],
        [b, y - 0.3, q],
        [b, y + g, q],
        [a, y + h, p],
      );
      if (b - a < 0.2) continue;
      if ((h || g) && k < 12)
        white.quad(
          [b, y, q - 0.12],
          [a, y, p - 0.12],
          [a, y + h, p - 0.12],
          [b, y + g, q - 0.12],
        );
      under.quad(
        [a, y - 0.3, 0],
        [b, y - 0.3, 0],
        [b, y - 0.3, q],
        [a, y - 0.3, p],
      );
      if (Math.max(p, q) < 0.5 || k > 26) continue;
      white.quad([a, y, p], [b, y, q], [b, y, 0], [a, y, 0]);
      pane(
        m,
        [
          [a, y + 0.02, p - 0.05],
          [b, y + 0.02, q - 0.05],
          [b, y + 1.06, q - 0.05],
          [a, y + 1.06, p - 0.05],
        ],
        CLEAR,
      );
    }
  }
  white.into(m, WHITE);
  under.into(m, UNDER);
}

/** Tower on its place; `to` turns places of the plan into those of the model. */
export function stellaMaris(m: Street, to: Place) {
  const ring = RING.map(to);
  const n = ring.length;
  const edges: Edge[] = [
    PROW,
    FRONT,
    small(14.65),
    small(15.19),
    small(10.31),
    small(33.9),
    SUNNY,
  ];
  for (const i of count(0, n - 1)) {
    const [a, b] = [ring[i], ring[(i + 1) % n]];
    on(m, a, b, 0, (w) => {
      const e = edges[i];
      const wide = e[e.length - 1][0];
      slabs(
        m,
        e.map(([s, o, h]) => [(s * w) / wide, o, h]),
      );
      const panes = Math.max(Math.round(w / 1.2), 2);
      glazed(m, [0, w, 15.4, FIRST + F * (LAST + 1)], 0, [panes, 45], GLASS);
      glazed(m, [0, w, FIRST + F * (LAST + 1), TOP], 0, [panes, 5], CROWN);
      m.box([w / 2, TOP, -0.3], [w, 0.35, 0.7], paint("#39434f", 0.05));
      // White ring under the glass, pillars before the dark ground floors.
      chest(m, [-0.6, w + 0.6], [14.7, 15.4], [-3, 1], WHITE);
      glazed(m, [0, w, 0, 14.7], -2.6, [Math.round(w / 2.2), 4], {
        frame: "#5a5f63",
        glass: "#27343c",
        bar: 0.07,
      });
      for (const x of count(0, Math.round(w / 9)))
        m.box(
          [(w * x) / Math.max(Math.round(w / 9), 1), 0, -0.6],
          [1.1, 14.7, 1.1],
          WHITE,
        );
    });
  }
  m.plate({ y: TOP - 0.4, p: ring }, paint("#5c6670"));
  m.plate({ y: 15, p: ring }, WHITE);
  const [x, z] = ring[0];
  m.box([x + 0.35, 4, z + 0.3], [0.8, TOP - 5, 0.8], WHITE, 0.5);
  shade(m, [ring[1][0] - 22, 0, ring[1][1] - 6], 50, 44, 0.7, {
    dark: 0.5,
    rim: 3,
  });
}

/** White house before the tower, a deep loggia in it and a garden on its roof. */
export function gardenHouse(m: Street, to: Place) {
  const corner: Point = [-689.4, 853.4];
  const south: Point = [-701.7, 870.2];
  const west: Point = [-712.4, 836.6];
  const back: Point = [
    south[0] + west[0] - corner[0],
    south[1] + west[1] - corner[1],
  ];
  const HIGH = 14.6;
  const [c, s, w, b] = [corner, south, west, back].map(to);
  // Side to the south-east, seen from the street: x from its southern end. A broad
  // flat roof runs out over it; far back below lie dark glass and a plain white wall.
  const EAVE = 5.5;
  const LIP = 12.9;
  on(m, s, c, 0, (l) => {
    const deep = -EAVE;
    const f = new Faces();
    f.quad([14, -0.5, deep], [l, -0.5, deep], [l, LIP, deep], [14, LIP, deep]);
    f.quad(
      [-1.5, LIP, 1.4],
      [l + 1.4, LIP, 1.4],
      [l + 1.4, HIGH + 0.6, 1.4],
      [-1.5, HIGH + 0.6, 1.4],
    );
    for (const y of [6, 9.4])
      f.slab(
        [
          [0, deep],
          [0, deep + 1.3],
          [14, deep + 1.3],
          [14, deep],
        ],
        y,
        y + 0.62,
        true,
      );
    f.into(m, SMOOTH);
    for (const [a, b] of [
      [0, 0.5],
      [10.9, 11.35],
    ])
      chest(m, [a, b], [-0.5, LIP], [deep, 0.05], SMOOTH);
    const u = new Faces();
    u.quad(
      [-1.5, LIP, deep],
      [l + 1.4, LIP, deep],
      [l + 1.4, LIP, 1.4],
      [-1.5, LIP, 1.4],
    );
    u.into(m, UNDER);
    const panes = { frame: "#2f363b", glass: "#1f2f40", bar: 0.06 };
    for (const [y0, y1] of [
      [0, 6],
      [6.62, 9.4],
      [10.02, LIP],
    ]) {
      glazed(m, [0.5, 10.9, y0, y1], deep, [5, y0 ? 1 : 2], panes);
      glazed(m, [11.35, 14, y0, y1], deep, [2, y0 ? 1 : 2], panes);
    }
  });
  // Side to the north-east: smooth and white, one window in a deep niche, whose
  // right half is a slanting white cheek.
  on(m, c, w, 0, (l) => {
    const [n0, n1, foot] = [8.6, 14.4, 5.2];
    const f = new Faces();
    f.quad(
      [-1.4, LIP, 0],
      [l, LIP, 0],
      [l, HIGH + 0.6, 0],
      [-1.4, HIGH + 0.6, 0],
    );
    f.quad([EAVE, -0.5, 0], [n0, -0.5, 0], [n0, LIP, 0], [EAVE, LIP, 0]);
    f.quad([n1, -0.5, 0], [l, -0.5, 0], [l, LIP, 0], [n1, LIP, 0]);
    f.quad([n0, -0.5, 0], [n1, -0.5, 0], [n1, foot, 0], [n0, foot, 0]);
    f.quad(
      [n0 + 3, foot, -2.4],
      [n1, foot, 0],
      [n1, LIP, 0],
      [n0 + 3, LIP, -2.4],
    );
    f.quad([n0, LIP, -2.4], [n0, LIP, 0], [n1, LIP, 0], [n1, LIP, -2.4]);
    f.quad([n0, foot, 0], [n1, foot, 0], [n1, foot, -2.4], [n0, foot, -2.4]);
    f.into(m, SMOOTH);
    glazed(m, [n0, n0 + 3, foot, LIP], -2.4, [2, 3], {
      frame: "#2f363b",
      glass: "#161c21",
      bar: 0.06,
    });
    // A pipe runs down beside the eaves and along below the roof.
    rod(
      m,
      [EAVE + 1, 0, 0.12, EAVE + 1, LIP + 0.5, 0.12, n0 + 3.4, LIP + 0.5, 0.12],
      0.07,
      UNDER,
      4,
    );
    for (const x of [18.5, 22.5])
      glazed(m, [x, x + 1.8, 8.4, 12], 0.03, [1, 2], {
        frame: "#4d5256",
        glass: "#2c3a44",
        bar: 0.06,
      });
  });
  for (const [p, q] of [
    [w, b],
    [b, s],
  ])
    on(m, p, q, 0, (l) => {
      chest(m, [0, l], [-0.5, HIGH + 0.6], [-0.4, 0], SMOOTH);
      for (const x of count(1, Math.floor(l / 4) - 1))
        glazed(m, [x * 4 - 0.8, x * 4 + 0.8, 8.6, 11.8], 0.03, [1, 2], {
          frame: "#4d5256",
          glass: "#2c3a44",
          bar: 0.06,
        });
    });
  m.plate({ y: HIGH, p: [c, s, b, w] }, paint("#b7ada0", 0.06));
  // Garden on the roof: rail of glass, beds, a glass house, white benches.
  const rim = [s, c, w].map((p): Point => {
    const mid: Point = [(c[0] + b[0]) / 2, (c[1] + b[1]) / 2];
    return [p[0] + (mid[0] - p[0]) * 0.03, p[1] + (mid[1] - p[1]) * 0.03];
  });
  glassRail(m, rim, HIGH + 0.6, {
    high: 1.1,
    gap: 0,
    tone: { hex: "#a9cfc4", body: 0.3 },
    posts: 2,
  });
  for (const [a, d, high] of [
    [off(c, s, 2.4, 1.6), off(c, s, 17, 1.6), 0.9],
    [off(c, w, 9, -1.6), off(c, w, 25, -1.6), 1.1],
  ] as [Point, Point, number][])
    on(m, a, d, HIGH, (l) =>
      chest(m, [0, l], [0, high + 0.2], [-0.45, 0.45], leaf("#3d5527")),
    );
  for (const k of count(0, 2)) {
    const [x, z] = off(c, s, 3 + k * 5, 2.4);
    plant(m, [x, HIGH + 0.2, z], "areca", { wide: 1.8, high: 2, seed: k });
  }
  on(m, off(c, w, 6, -5), off(c, w, 13.4, -5), HIGH, (l) => {
    glazed(m, [0, l, 0.2, 2.6], 0, [6, 2], {
      frame: "#e3d9ae",
      glass: "#a9b79c",
      bar: 0.09,
    });
    m.box([l / 2, 2.6, -2], [l + 0.2, 0.14, 4.2], paint("#d9d2b4", 0.1));
  });
  for (const x of count(0, 3)) {
    const [u, v] = off(c, s, 4 + x * 2.6, 1);
    m.box(
      [u, HIGH + 0.9, v],
      [2.2, 0.08, 0.5],
      WHITE,
      Math.atan2(c[1] - s[1], s[0] - c[0]),
    );
  }
  shade(
    m,
    [(c[0] + b[0]) / 2, 0, (c[1] + b[1]) / 2],
    long(c, s) * 1.2,
    long(c, w) * 1.2,
    0.6,
    { dark: 0.5, rim: 1.5 },
  );
  m.bar(
    [
      [c[0] - 0.6, HIGH + 0.5, c[1] + 0.2],
      [c[0] - 0.6, HIGH + 2.4, c[1] + 0.2],
    ],
    0.05,
    STEEL,
    5,
  );
}
