// The two mosques of Dubai Marina. The one with golden domes stands above an
// arcade of shops on the promenade of the north-western bank (Mohammed Bin Ahmed
// Al Mulla Mosque); Al Rahim Mosque, pale stone with one dome, stands behind the
// southern basin. Sizes are read off photographs against the mapped outlines.
import * as THREE from "three";
import {
  dome,
  type Finish,
  grow,
  lamp,
  Model,
  metal,
  oval,
  paint,
  panels,
  rect,
  stone,
  tile,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { LEVEL } from "./marina-walk-kit";
import { dress, flags, steel } from "./marina-walk-skin";

/** An opening: middle, foot, half width and height to the tip of the arch. */
type Arch = [x: number, y: number, half: number, top: number, round?: boolean];

const curve = ([x, y, h, top, round]: Arch, more = 0): Point[] => {
  const r = h + more;
  const spring = top + more - r * (round ? 1 : 1.35);
  const list: Point[] = [
    [x - r, y],
    [x - r, spring],
  ];
  const n = 5;
  for (let i = 1; i < 2 * n; i++) {
    const t = i / n - 1;
    const k = round
      ? Math.sqrt(1 - t * t)
      : (1 - Math.abs(t)) ** 0.62 *
        (1 - 0.12 * Math.abs(t) * (1 - Math.abs(t)));
    list.push([x + r * t, spring + (top + more - spring) * k]);
  }
  list.push([x + r, spring], [x + r, y]);
  return list;
};
const shape = (p: Point[]) =>
  new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y)));

/** Upright slab in its own plane, its face at z, thick towards the back. */
function slab(
  m: Model,
  outline: Point[],
  z: number,
  thick: number,
  finish: Finish,
  holes: Point[][] = [],
) {
  const s = shape(outline);
  s.holes.push(...holes.map((h) => new THREE.Path(shape(h).getPoints())));
  const g = new THREE.ExtrudeGeometry(s, {
    depth: thick,
    bevelEnabled: false,
    curveSegments: 1,
  });
  g.deleteAttribute("uv");
  m.add(g.translate(0, 0, z - thick), finish);
}
const box = (x0: number, x1: number, y0: number, y1: number): Point[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

const CREAM = paint("#e6d3b4", 0.95);
const WHITE = paint("#f0e6d3", 1);
const PALE = stone("#d9c7a8", 0.7);
const GOLD = tile("#e09a2c", 1);
const TIP = metal("#d9a43c", 1);
const DARK = paint("#3b3a37");
const PANE = metal("#5d6f6e", 0.1);
const LIT = lamp("#ffd9a0", 0.55);
const STEEL = steel("#b9bdc0", 0.05);

function cupola(
  m: Model,
  [x, y, z]: Vec,
  r: number,
  drum: number,
  windows = 0,
) {
  const sides = windows > 20 ? 48 : windows ? 28 : 16;
  m.tower(
    [
      { y, p: around(x, z, r * 1.04, sides) },
      { y: y + drum, p: around(x, z, r * 1.04, sides) },
      { y: y + drum + 0.02, p: around(x, z, r * 1.14, sides) },
      { y: y + drum + r * 0.08, p: around(x, z, r * 1.12, sides) },
    ],
    CREAM,
    WHITE,
  );
  for (let i = 0; i < windows; i++) {
    const a = (i / windows) * Math.PI * 2;
    m.at(x, y + drum * 0.2, z, a, () =>
      slab(
        m,
        curve([0, 0, r * 0.075, drum * 0.68, true]),
        r * 1.05,
        0.04,
        DARK,
      ),
    );
  }
  turned(
    m,
    [x, y + drum + r * 0.08, z],
    dome(r, r * 0.86, windows > 20 ? 11 : 7, 0.04),
    GOLD,
    sides,
  );
  const top = y + drum + r * 0.94;
  turned(
    m,
    [x, top - 0.04, z],
    [
      [0.1 + r * 0.02, 0],
      [0.05, r * 0.1],
      [0.09 + r * 0.02, r * 0.17],
      [0.02, r * 0.3],
      [0.001, r * 0.5],
    ],
    TIP,
    6,
  );
}
const around = (x: number, z: number, r: number, n: number) =>
  oval(r, r, n).map(([u, v]): Point => [u + x, v + z]);

/** Flutes round a shaft. */
const star = (x: number, z: number, r: number, n = 14) =>
  Array.from({ length: n * 2 }, (_, i): Point => {
    const a = (i / n) * Math.PI;
    const q = i % 2 ? r : r * 0.9;
    return [x + Math.cos(a) * q, z + Math.sin(a) * q];
  });

/** Square foot, fluted shaft, two galleries on brackets and a pointed cap. */
function minaret(m: Model, x: number, z: number, y0: number) {
  const sq = (w: number) => rect(w, w).map(([u, v]): Point => [u + x, v + z]);
  const eight = (r: number) => around(x, z, r, 8);
  m.solid(sq(4), y0, 17, CREAM, CREAM);
  m.solid(sq(4.3), 16.6, 17.1, WHITE, WHITE);
  m.tower(
    [
      { y: 17.1, p: eight(2.45) },
      { y: 22.4, p: eight(1.42) },
    ],
    CREAM,
    null,
  );
  const ring = (r: number, y: number) => {
    m.tower(
      [
        { y: y - 1, p: around(x, z, r * 0.98, 20) },
        { y: y - 0.35, p: around(x, z, r + 0.42, 20) },
        { y: y - 0.05, p: around(x, z, r + 0.55, 20) },
        { y, p: around(x, z, r + 0.55, 20) },
      ],
      WHITE,
      WHITE,
    );
    m.tower(
      [
        { y, p: around(x, z, r + 0.5, 20) },
        { y: y + 0.95, p: around(x, z, r + 0.5, 20) },
      ],
      PALE,
      null,
    );
  };
  m.tower(
    [
      { y: 22.4, p: star(x, z, 1.35) },
      { y: 32.6, p: star(x, z, 1.24) },
    ],
    WHITE,
    null,
  );
  ring(1.24, 32.8);
  m.tower(
    [
      { y: 32.8, p: star(x, z, 1.02) },
      { y: 38.9, p: star(x, z, 0.94) },
    ],
    WHITE,
    null,
  );
  ring(0.94, 39);
  m.tower(
    [
      { y: 39, p: around(x, z, 0.74, 12) },
      { y: 42.6, p: around(x, z, 0.7, 12) },
      { y: 42.7, p: around(x, z, 0.88, 12) },
      { y: 42.95, p: around(x, z, 0.88, 12) },
      { y: 46.8, p: around(x, z, 0.12, 12) },
      { y: 48.4, p: around(x, z, 0.02, 12) },
    ],
    WHITE,
    null,
  );
  for (let i = 0; i < 6; i++)
    m.at(x, 39.7, z, (i / 6) * Math.PI * 2, () =>
      slab(m, curve([0, 0, 0.17, 2]), 0.76, 0.04, DARK),
    );
}

/** A shop behind a pointed arch: frame of blocks, glass, light inside. */
function shop(m: Model, arch: Arch, z: number) {
  slab(m, curve(arch, 0.42), z + 0.1, 0.12, PALE, [curve(arch)]);
  slab(m, curve(arch), z + 0.02, 0.03, PANE);
  m.fine = true;
  const [x, y, h, top] = arch;
  for (const d of [-h / 3, h / 3])
    m.box([x + d, y, z + 0.05], [0.07, top - y - h * 0.7, 0.05], WHITE);
  m.box([x, y + 2.35, z + 0.05], [h * 2, 0.07, 0.05], WHITE);
  m.box([x, y + 0.05, z + 0.045], [h * 1.9, 0.12, 0.03], LIT);
  m.fine = false;
}

/** Middle of the outline and the turn of its walls. */
export const GOLDEN: Point = [315, -556];
const GOLDEN_TURN = 0.234;

/** Local x runs along the promenade to the east, z to the water. */
export function goldenMosque() {
  const m = new Model(420);
  const F = 11.6;
  const G = LEVEL;
  const T = G + 6.5;
  m.at(0, 0, 0, GOLDEN_TURN, () => {
    // Arcade along the promenade; its roof is the forecourt of the mosque.
    const ring: Point[] = [
      [-31, F - 0.4],
      [26, F - 0.4],
      [24.5, -19.5],
      [-22.8, -19],
      [-23, -1],
      [-31.5, 1],
    ];
    m.solid(ring, 0, T, CREAM, flags("#cdbb9d", "#8c7d68", 0.8, 0.8, 0.5));
    const shops = [-28.3, -23.3, -18.3, -13.3, -8.3, -3.3, 17.4, 22.2];
    const list = shops.map((x): Arch => [x, G, 1.65, G + 4.5]);
    const open: Arch = [1.6, G, 1.55, G + 4.6];
    slab(m, box(-31, 26, 0, T + 0.9), F, 0.45, CREAM, [
      ...list.map((a) => curve(a)),
      curve(open),
    ]);
    slab(m, box(-31, 26, T + 0.9, T + 1.1), F + 0.14, 0.7, WHITE);
    slab(m, box(-31, 26, T - 0.75, T - 0.6), F + 0.08, 0.1, WHITE);
    for (const a of list) shop(m, a, F - 0.2);
    // The passage between the shops, with a column and steps.
    slab(m, curve(open, 0.42), F + 0.1, 0.12, PALE, [curve(open)]);
    m.box([1.6, G, F - 0.38], [3.6, 5.6, 0.05], DARK);
    m.bar(
      [
        [1.6, G, F - 0.1],
        [1.6, G + 3.6, F - 0.1],
      ],
      0.26,
      WHITE,
      12,
    );
    // Entrance block with three arches, a little forward and higher.
    const doors = [6.3, 9.7, 13.1].map((x): Arch => [x, G, 1.25, G + 4.4]);
    m.solid(
      [
        [4.2, F],
        [15.2, F],
        [15.2, F + 0.3],
        [4.2, F + 0.3],
      ],
      T,
      T + 1.5,
      CREAM,
      WHITE,
    );
    slab(
      m,
      box(4.2, 15.2, 0, T + 1.5),
      F + 1.5,
      0.5,
      CREAM,
      doors.map((a) => curve(a)),
    );
    for (const x of [4.2, 15.2])
      m.box([x, 0, F + 0.7], [0.4, T + 1.5, 1.6], CREAM);
    m.box([9.7, T + 1.1, F + 0.7], [11.4, 0.5, 1.9], WHITE);
    m.box([9.7, G, F - 0.32], [10.6, 6, 0.06], DARK);
    for (const a of doors) {
      slab(
        m,
        box(a[0] - 1.5, a[0] + 1.5, G + 4.65, G + 6),
        F + 1.56,
        0.1,
        PALE,
      );
      slab(m, curve(a, 0.2), F + 1.56, 0.08, WHITE, [curve(a)]);
    }
    // Main hall.
    const H = 19.4;
    m.solid(
      [
        [-13, 4],
        [8, 4],
        [8, -18.6],
        [-13, -18.6],
      ],
      T,
      H,
      CREAM,
      PALE,
    );
    m.solid(
      grow(
        rect(21.4, 23, 0).map(([x, z]): Point => [x - 2.5, z - 7.3]),
        0.12,
      ),
      H - 0.4,
      H + 0.35,
      WHITE,
      PALE,
    );
    m.solid(
      rect(12, 1.2).map(([x, z]): Point => [x + 1.6, z + 4.4]),
      T,
      H - 1.6,
      CREAM,
      WHITE,
    );
    // Tall window beside the porch, small ones above.
    for (const [x, y, h, top] of [
      [5.6, T + 0.4, 0.75, T + 7.6],
      [-11.4, T + 6, 0.55, T + 8.4],
    ] as Arch[]) {
      slab(m, box(x - 1.15, x + 1.15, y, top + 1.6), 5.06, 0.08, PALE);
      slab(m, curve([x, y, h, top]), 5.1, 0.04, PANE);
    }
    // The porch: three tall arches below three small domes.
    const P = T + 7.6;
    const arches = [-6.3, -2.4, 1.5].map(
      (x, i): Arch => [
        x,
        T + 0.1,
        i === 1 ? 1.28 : 1.12,
        T + (i === 1 ? 5.9 : 5.2),
      ],
    );
    slab(
      m,
      box(-8.6, 3.8, T, P),
      9.3,
      0.45,
      CREAM,
      arches.map((a) => curve(a)),
    );
    slab(m, box(-4.4, -0.4, T, P + 0.75), 9.6, 0.75, CREAM, [curve(arches[1])]);
    slab(m, box(-4.55, -0.25, P + 0.55, P + 0.85), 9.75, 0.9, WHITE);
    for (const a of arches)
      slab(m, curve(a, 0.28), a[0] === -2.4 ? 9.66 : 9.36, 0.08, WHITE, [
        curve(a),
      ]);
    for (const x of [-8.5, 3.7]) m.box([x, T, 7], [0.4, 7.6, 4.8], CREAM);
    m.box([-2.4, P - 0.35, 7], [12.6, 0.45, 5], WHITE);
    slab(m, box(-8.4, 3.6, T, P - 0.3), 5.2, 0.2, PALE);
    for (const [x, , , top] of arches)
      slab(m, curve([x, T, 0.72, top - 2]), 5.26, 0.04, DARK);
    for (const [x, , , top] of arches) {
      m.box([x, top - 1.4, 7.2], [0.34, 0.6, 0.34], lamp("#ffd08a", 1));
    }
    for (const x of [-6.3, -2.4, 1.5])
      cupola(
        m,
        [x, P + (x === -2.4 ? 0.5 : 0.1), 7],
        x === -2.4 ? 1.5 : 1.15,
        0.3,
      );
    // Lower wing towards the east with a white parapet.
    const W = T + 8.4;
    m.solid(
      [
        [6.4, 7.4],
        [18.4, 7.4],
        [18.4, -15],
        [6.4, -15],
      ],
      T,
      W - 1,
      CREAM,
      PALE,
    );
    m.solid(
      rect(12.3, 0.3).map(([x, z]): Point => [x + 12.4, z + 7.4]),
      W - 1,
      W,
      WHITE,
      WHITE,
    );
    m.solid(
      rect(0.3, 22.6).map(([x, z]): Point => [x + 18.4, z - 3.8]),
      W - 1,
      W,
      WHITE,
      WHITE,
    );
    m.solid(
      rect(12.5, 0.4).map(([x, z]): Point => [x + 12.4, z + 7.5]),
      W - 1.35,
      W - 1.05,
      WHITE,
      WHITE,
    );
    for (const x of [8.8, 12.4, 16])
      for (const [y, h, top] of [[T + 2.6, 0.55, T + 5]] as const) {
        slab(m, curve([x, y, h, top], 0.18), 7.5, 0.1, WHITE);
        slab(m, curve([x, y, h, top]), 7.53, 0.05, DARK);
      }
    m.at(18.4, 0, -3.8, Math.PI / 2, () => {
      for (const x of [-8, -4, 0, 4, 8]) {
        slab(m, curve([x, T + 2.6, 0.55, T + 5], 0.18), 0.1, 0.1, WHITE);
        slab(m, curve([x, T + 2.6, 0.55, T + 5]), 0.13, 0.05, DARK);
      }
    });
    // The great dome on two drums, half domes and turrets round it.
    const [cx, cz] = [-3.6, -7.4];
    m.solid(around(cx, cz, 7.4, 8), H, H + 1.9, CREAM, CREAM);
    cupola(m, [cx, H + 1.9, cz], 5.2, 1.7, 24);
    m.solid(around(cx, cz, 6, 48), H + 1.7, H + 2.1, WHITE, WHITE);
    for (const [x, z] of [
      [cx, cz + 6.6],
      [cx + 6.6, cz],
      [cx - 6.6, cz],
      [cx, cz - 6.6],
    ])
      cupola(m, [x, H + 0.1, z], 3.1, 1, 14);
    for (const [x, z] of [
      [cx + 5.4, cz + 5.4],
      [cx - 5.4, cz + 5.4],
      [cx + 5.4, cz - 5.4],
      [cx - 5.4, cz - 5.4],
    ])
      cupola(m, [x, H, z], 0.95, 3.4);
    for (const [x, z] of [
      [-11, 2],
      [-11, -16.6],
      [16, -10],
      [16, -13],
      [13, -13.2],
    ])
      cupola(m, [x, x > 10 ? W - 1 : H + 0.2, z], x > 10 ? 1.2 : 1.6, 0.35);
    minaret(m, 11.2, 0.4, T);
    minaret(m, 11.2, -12.2, T);
    // Handrails of the ramp at the entrance.
    m.fine = true;
    for (const y of [0.5, 0.95])
      m.bar(
        [
          [4.6, G + y, F + 3.2],
          [15, G + y, F + 3.2],
        ],
        0.025,
        STEEL,
        5,
      );
    for (let x = 4.6; x < 15.1; x += 1.3)
      m.bar(
        [
          [x, G, F + 3.2],
          [x, G + 0.95, F + 3.2],
        ],
        0.02,
        STEEL,
        5,
      );
    for (const x of [4.4, 15]) {
      m.box([x - 0.35, G, F + 2.1], [0.7, 0.6, 0.7], WHITE);
      turned(
        m,
        [x - 0.35, G + 0.6, F + 2.1],
        [
          [0.12, 0],
          [0.42, 0.6],
          [0.3, 1.9],
          [0.01, 2.6],
        ],
        paint("#4f6b2c"),
        8,
      );
    }
  });
  return dress(m.build());
}

export const RAHIM: Point = [-759, 996.5];
const RAHIM_TURN = 0.201;
const LIME = flags("#d8cab6", "#a99a86", 1.1, 0.42, 0.42);
const CARVED = panels("#d9cab6", 0.6, 0.6, 0, 0.6);
const TRIM = paint("#e2d6c4", 0.45);

/** Three bays, each a carved panel over a pair of round-headed windows. */
function bays(m: Model, x: number[], y: number, z: number) {
  for (const c of x) {
    slab(m, box(c - 1.9, c + 1.9, y, y + 7), z + 0.06, 0.08, TRIM);
    slab(m, box(c - 1.6, c + 1.6, y + 5.1, y + 6.6), z + 0.09, 0.05, CARVED);
    slab(m, curve([c, y + 0.2, 1.55, y + 4.8, true]), z + 0.09, 0.05, LIME);
    for (const d of [-0.78, 0.78])
      slab(
        m,
        curve([c + d, y + 0.3, 0.52, y + 3.4, true]),
        z + 0.12,
        0.05,
        DARK,
      );
    m.fine = true;
    turned(
      m,
      [c, y + 4, z + 0.1],
      [
        [0.3, 0],
        [0.3, 0.02],
        [0.001, 0.03],
      ],
      CARVED,
      10,
    );
    m.fine = false;
  }
}

/** Pale coursed stone, one carved dome and one minaret; opened in 2013. */
export function rahimMosque() {
  const m = new Model(420);
  const G = LEVEL;
  m.at(0, 0, 0, RAHIM_TURN, () => {
    const block = (
      x0: number,
      x1: number,
      z0: number,
      z1: number,
      top: number,
    ) => {
      const p: Point[] = [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ];
      m.solid(p, 0, top, LIME, flags("#cfc2ae", "#9c8f7c", 1, 1, 0.1));
      m.solid(grow(p, 0.28), top - 0.55, top - 0.2, TRIM, TRIM);
      m.solid(grow(p, 0.16), top - 0.2, top + 0.1, TRIM, TRIM);
    };
    const H = G + 10.4;
    block(-17, 7, -11.6, 11.6, H);
    block(-21, -17, -6.4, 6.4, G + 8.6);
    block(-11, 6, -15.4, -11.6, G + 7.6);
    block(-11, 6, 11.6, 15.4, G + 7.6);
    block(7, 19, -9.5, 9.5, G + 7.2);
    block(19, 22.5, -4.2, 4.2, G + 6);
    m.at(-2.5, 0, 15.4, 0, () => bays(m, [-5.6, 0, 5.6], G + 0.4, 0));
    m.at(-2.5, 0, -15.4, Math.PI, () => bays(m, [-5.6, 0, 5.6], G + 0.4, 0));
    m.at(-21, 0, 0, -Math.PI / 2, () => bays(m, [-3.4, 3.4], G + 0.4, 0));
    m.at(22.5, 0, 0, Math.PI / 2, () => {
      slab(m, curve([0, G, 1.7, G + 4.9, true], 0.3), 0.1, 0.1, TRIM);
      slab(
        m,
        curve([0, G, 1.6, G + 4.8, true]),
        0.14,
        0.05,
        paint("#5a2f22", 0.3),
      );
    });
    for (const s of [-1, 1])
      m.at(13, 0, 9.5 * s, s > 0 ? 0 : Math.PI, () => {
        for (const x of [-3.6, 0, 3.6]) {
          slab(m, box(x - 0.55, x + 0.55, G + 4.6, G + 5.8), 0.05, 0.06, DARK);
          slab(m, curve([x, G + 0.4, 0.6, G + 3.2, true]), 0.05, 0.06, DARK);
        }
      });
    // Dome on a low ring of small windows.
    const [cx, cz] = [-5, 0];
    m.solid(around(cx, cz, 6.6, 8), H, H + 0.9, LIME, TRIM);
    m.tower(
      [
        { y: H + 0.9, p: around(cx, cz, 5.7, 32) },
        { y: H + 2.3, p: around(cx, cz, 5.7, 32) },
        { y: H + 2.35, p: around(cx, cz, 5.95, 32) },
        { y: H + 2.7, p: around(cx, cz, 5.9, 32) },
      ],
      TRIM,
      null,
    );
    for (let i = 0; i < 20; i++)
      m.at(cx, H + 1.1, cz, (i / 20) * Math.PI * 2, () =>
        slab(m, curve([0, 0, 0.34, 1, true]), 5.75, 0.05, DARK),
      );
    turned(m, [cx, H + 2.7, cz], dome(5.8, 5.4, 9, 0.05), CARVED, 32);
    turned(
      m,
      [cx, H + 8, cz],
      [
        [0.2, 0],
        [0.1, 0.5],
        [0.22, 0.8],
        [0.04, 1.3],
        [0.001, 2.2],
      ],
      metal("#b9a98d", 0.3),
      8,
    );
    // Minaret: square, then eight-sided, then a lantern below an onion.
    const [x, z] = [7.6, -13.4];
    const sq = (w: number) => rect(w, w).map(([u, v]): Point => [u + x, v + z]);
    m.solid(sq(4.2), 0, G + 13.6, LIME, TRIM);
    m.solid(sq(4.5), G + 13.2, G + 13.6, TRIM, TRIM);
    for (let i = 0; i < 4; i++)
      m.at(x, G + 3, z, (i / 4) * Math.PI * 2, () => {
        slab(m, curve([0, 0, 0.62, 7.4]), 2.14, 0.06, CARVED);
      });
    const ring = (r: number, y: number) =>
      m.tower(
        [
          { y: y - 1, p: around(x, z, r, 16) },
          { y: y - 0.1, p: around(x, z, r + 0.7, 16) },
          { y: y + 0.9, p: around(x, z, r + 0.7, 16) },
        ],
        CARVED,
        TRIM,
      );
    m.tower(
      [
        { y: G + 13.6, p: around(x, z, 2.1, 8) },
        { y: G + 15, p: around(x, z, 1.75, 8) },
        { y: G + 22.4, p: around(x, z, 1.7, 8) },
      ],
      LIME,
      null,
    );
    for (let i = 0; i < 8; i++)
      m.at(x, G + 16, z, ((i + 0.5) / 8) * Math.PI * 2, () =>
        slab(m, curve([0, 0, 0.26, 5, true]), 1.64, 0.05, DARK),
      );
    ring(1.7, G + 23.4);
    m.tower(
      [
        { y: G + 23.4, p: around(x, z, 1.15, 12) },
        { y: G + 28.6, p: around(x, z, 1.1, 12) },
      ],
      TRIM,
      null,
    );
    ring(1.1, G + 29.4);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const [u, v] = [x + Math.cos(a) * 0.8, z + Math.sin(a) * 0.8];
      m.bar(
        [
          [u, G + 29.4, v],
          [u, G + 32.6, v],
        ],
        0.14,
        TRIM,
        6,
      );
    }
    turned(
      m,
      [x, G + 32.5, z],
      [
        [1.1, 0],
        [1.1, 0.3],
        [0.6, 0.5],
        [0.95, 1.4],
        [0.8, 2.2],
        [0.25, 3],
        [0.06, 3.6],
        [0.001, 4.8],
      ],
      CARVED,
      14,
    );
    // Fence with stone piers towards the street.
    m.fine = true;
    for (let i = 0; i < 7; i++) {
      const u = -18 + i * 6;
      m.box([u, 0, 19], [0.7, G + 2, 0.7], LIME);
      m.box([u, G + 2, 19], [0.9, 0.16, 0.9], TRIM);
      if (i < 6) {
        m.box([u + 3, 0, 19], [5.3, G + 0.7, 0.3], LIME);
        for (let k = 0; k < 20; k++)
          m.box([u + 0.5 + k * 0.265, G + 0.7, 19], [0.03, 1.1, 0.03], DARK);
        m.box([u + 3, G + 1.6, 19], [5.3, 0.05, 0.05], DARK);
      }
    }
  });
  return dress(m.build());
}
