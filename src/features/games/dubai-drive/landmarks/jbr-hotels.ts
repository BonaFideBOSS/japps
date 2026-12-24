// The towers and hotels between The Walk and the beach. Outlines are mapped;
// heights are published or measured on photos taken from the beach and from
// the water, and so are the steps, the balconies and the colours.
import * as THREE from "three";
import {
  type Finish,
  facade,
  grow,
  lamp,
  Model,
  metal,
  oval,
  paint,
  rect,
  type Vec,
  weave,
} from "./coat";
import { around, PLAN, windows } from "./jbr-kit";
import { finish as done, Faces, name, panel, side } from "./jlt-kit";
import type { Point } from "./kit";

const at = ([x, z]: Point): Point => [x + PLAN[0], z + PLAN[1]];
const white = paint("#e9e9e4", 0.25);
const pale = paint("#d9d8d2", 0.2);

/** Balcony slabs with glass rails on some sides of a box, floor by floor. */
function terraces(
  m: Model,
  [w, d]: Point,
  sides: number[],
  [y0, y1]: Point,
  storey: number,
  out: number,
  slab: Finish,
  skip: (y: number) => boolean = () => false,
) {
  for (const k of sides) {
    const turn = (k * Math.PI) / 2;
    const [wide, off] = k % 2 ? [d, w / 2] : [w, d / 2];
    side(m, turn, off, () => {
      const f = new Faces();
      for (let y = y0; y < y1; y += storey) {
        if (skip(y)) continue;
        f.slab(
          [
            [-wide / 2, 0],
            [-wide / 2, out],
            [wide / 2, out],
            [wide / 2, 0],
          ],
          y - 0.25,
          y + 0.12,
          true,
        );
      }
      f.into(m, slab);
    });
  }
}

/** Glass rails of the same balconies, seen from close by. */
function rails(
  m: Model,
  [w, d]: Point,
  sides: number[],
  [y0, y1]: Point,
  storey: number,
  out: number,
) {
  for (const k of sides) {
    const [wide, off] = k % 2 ? [d, w / 2] : [w, d / 2];
    side(m, (k * Math.PI) / 2, off, () => {
      const f = new Faces();
      for (let y = y0; y < y1; y += storey)
        f.band(
          [
            [-wide / 2, out - 0.05],
            [wide / 2, out - 0.05],
          ],
          y + 0.12,
          y + 1.15,
        );
      f.into(m, metal("#8fa9ae", 0.1));
    });
  }
}

// ----- FIVE Luxe and Sensoria -----

const FIVE: Point = [-262.7, -346];

/** Terraced hotel in the shape of a U, open to the sea, with two towers. */
function five() {
  const m = new Model(900);
  const turn = Math.atan2(-0.7356, -0.678);
  const glassy = facade("#e4e4df", "#23414a", {
    pane: 4.1,
    storey: 3.9,
    band: 0.3,
    pier: 0.05,
    depth: 1.7,
  });
  const night = facade("#1b2a3c", "#1d3a5c", {
    pane: 1.6,
    storey: 4.1,
    band: 0.08,
    pier: 0.05,
    depth: 0.08,
  });
  // x runs along The Walk towards the south-west, z towards the sea.
  const part = (
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    y0: number,
    y1: number,
    look = glassy,
  ) => {
    m.box(
      [(x0 + x1) / 2, y0, (z0 + z1) / 2],
      [x1 - x0, y1 - y0, z1 - z0],
      look,
    );
    m.box(
      [(x0 + x1) / 2, y1, (z0 + z1) / 2],
      [x1 - x0 + 0.8, 0.35, z1 - z0 + 0.8],
      white,
    );
  };
  m.at(0, 0, 0, turn, () => {
    part(0, 90.4, 0, 52, -0.5, 31.2);
    part(8, 82, 6, 44, 31.2, 35.2);
    // Portal of the lobby in the court.
    m.box([45, 0, 52], [30, 20, 2.4], paint("#b89f80", 0.5));
    panel(
      m,
      33,
      57,
      0.2,
      17,
      53.3,
      facade("#6d5a45", "#c79a5a", {
        pane: 2.4,
        storey: 5.6,
        band: 0.05,
        pier: 0.08,
        depth: 0.3,
      }),
    );
    // Both wings go down to the beach in steps of one storey.
    for (const [x0, x1] of [
      [0, 22],
      [69.4, 90.4],
    ])
      for (let i = 0; i < 8; i++) {
        const z1 = 160 - i * 13.5;
        part(x0, x1, 50, z1, i ? i * 3.9 : -0.5, (i + 1) * 3.9);
      }
    // Scales of white panels on the outer wall of the north-eastern wing.
    side(m, -Math.PI / 2, 0.15, () => {
      for (let i = 0; i < 6; i++)
        panel(
          m,
          54,
          152 - i * 13.5,
          i * 3.9,
          (i + 1) * 3.9,
          0,
          weave("#e8e8e3", "#b9bab8", 2.6, 0.2),
        );
    });
    // Pool court.
    m.box([45.6, 0, 106], [46, 0.35, 104], paint("#d6cfc0", 0.4));
    m.box([45.6, 0.35, 98], [30, 0.06, 62], paint("#3aa3c4", 0.8));
    m.box([45.6, 0.35, 98], [12, 0.5, 20], white);
  });
  // Tower of the hotel, 259 m.
  const five1: Point = [-294.5 - FIVE[0], -337.6 - FIVE[1]];
  const a = (-44.5 * Math.PI) / 180;
  const band = [118, 128];
  m.at(five1[0], 0, five1[1], a, () => {
    const [w, d] = [25, 24.6];
    m.box([0, 30, 0], [w, 214, d], night);
    m.box([0, 244, 0], [w * 0.8, 15, d * 0.8], night);
    m.box([w * 0.18, 238, 0], [w * 0.5, 20.8, d * 0.7], white);
    terraces(
      m,
      [w, d],
      [2, 3],
      [40, 240],
      4.1,
      1.9,
      white,
      (y) => y > band[0] && y < band[1],
    );
    // A darker storey with the name, framed by a brown panel.
    m.box([0, band[0], 0], [w + 1.2, 8, d + 1.2], paint("#1a2431", 0.1));
    m.box(
      [-w * 0.24, band[0] + 0.6, -d / 2 - 0.7],
      [w * 0.5, 6.6, 0.3],
      paint("#6d5644", 0.4),
    );
    // Bright glass edge that runs up one corner.
    m.box(
      [w / 2 - 1.4, 30, -d / 2 - 0.3],
      [2.6, 214, 1.2],
      paint("#c9d2d6", 0.5),
    );
    m.fine = true;
    rails(m, [w, d], [2, 3], [40, 116], 4.1, 1.9);
    m.fine = false;
  });
  // Sensoria: a blue slab with a white frame, balconies and a large screen.
  const sens: Point = [-360.6 - FIVE[0], -423.1 - FIVE[1]];
  m.at(sens[0], 0, sens[1], (137.5 * Math.PI) / 180, () => {
    const [w, d] = [30, 24];
    m.box([-w * 0.24, 0, 0], [w * 0.52, 200, d], night);
    m.box([w * 0.25, 0, 0], [w * 0.5, 194, d - 1], night);
    for (const x of [-w / 2, 0.4]) m.box([x, 0, 0], [0.9, 201, d + 0.8], pale);
    m.box([-w * 0.24, 199.5, 0], [w * 0.52, 1.6, d + 0.8], pale);
    // Bright line up the wall and a lozenge pattern on the narrow side.
    for (const z of [-d / 2 - 0.45, d / 2 + 0.45])
      m.box([-w * 0.36, 0, z], [0.5, 199, 0.2], lamp("#ffd48a", 0.9));
    side(m, -Math.PI / 2, w / 2 + 0.5, () =>
      panel(
        m,
        -d / 2 + 1,
        d / 2 - 1,
        4,
        199,
        0,
        weave("#3a6286", "#16283c", 3.2, 0.1),
      ),
    );
    const dark = (y: number) => y > 108 && y < 115;
    for (const [k, off] of [
      [0, d / 2 - 0.5],
      [1, w / 2],
      [2, d / 2 - 0.5],
    ]) {
      const wide = k % 2 ? d - 1 : w * 0.5;
      side(
        m,
        (k * Math.PI) / 2,
        off,
        () => {
          const f = new Faces();
          for (let y = 47; y < 192; y += 4.1) {
            if (dark(y)) continue;
            f.slab(
              [
                [-wide / 2, 0],
                [-wide / 2, 1.8],
                [wide / 2, 1.8],
                [wide / 2, 0],
              ],
              y - 0.25,
              y + 0.15,
              true,
            );
          }
          f.into(m, white);
        },
        k % 2 ? 0 : (k ? -1 : 1) * w * 0.25,
      );
    }
    side(m, Math.PI / 2, w / 2 + 1.5, () => {
      m.box([0, 7, -0.6], [13, 38, 0.6], paint("#1d1d20"));
      const views = ["#ff7a2e", "#ff4f8a", "#c04fe0", "#7d6cf0"];
      views.forEach((c, i) => {
        panel(m, -6, 6, 8 + i * 9, 17 + i * 9, -0.25, lamp(c, 0.8));
      });
    });
  });
  const names = [
    name("FIVE", 9.5, "#f4f4f2", [
      [
        [
          five1[0] - Math.sin(a) * 13.4 + Math.cos(a) * 6.5,
          122,
          five1[1] - Math.cos(a) * 13.4 - Math.sin(a) * 6.5,
        ],
        a + Math.PI,
      ],
    ]),
    name("FIVE", 8, "#f4f4f2", [
      [
        [
          sens[0] - Math.sin(a) * 12.8 - Math.cos(a) * 7,
          190,
          sens[1] - Math.cos(a) * 12.8 + Math.sin(a) * 7,
        ],
        a + Math.PI,
      ],
    ]),
  ];
  return done(m, 0, ...names);
}

// ----- Rixos Premium and the Al Fattan Crystal Towers -----

const RIXOS: Point = [-425, -285];

/** Triangles between a ring on the ground and one above, in several heights. */
function facets(
  m: Model,
  low: Vec[],
  high: Vec[],
  cut: boolean[],
  look: Finish,
) {
  const n = low.length;
  const mx = low.reduce((s, p) => s + p[0], 0) / n;
  const mz = low.reduce((s, p) => s + p[2], 0) / n;
  const p: number[] = [];
  const q: number[] = [];
  const add = (a: Vec, b: Vec, c: Vec) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let k = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    const l = Math.hypot(...k) || 1;
    k = k.map((e) => e / l);
    const flip = k[0] * (a[0] - mx) + k[2] * (a[2] - mz) < 0;
    for (const e of flip ? [a, c, b] : [a, b, c]) {
      p.push(...e);
      q.push(...k.map((e) => (flip ? -e : e)));
    }
  };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (cut[i]) {
      add(low[i], low[j], high[j]);
      add(low[i], high[j], high[i]);
    } else {
      add(low[i], low[j], high[i]);
      add(low[j], high[j], high[i]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(q, 3));
  m.add(g, look);
}

/** Two folded glass prisms on a dark hall with bronze fins. */
function rixos() {
  const m = new Model(800);
  const ring = around(
    [
      [-518.4, -300.4],
      [-402.9, -198.3],
      [-375.7, -223.9],
      [-376.1, -230.6],
      [-365.7, -242.7],
      [-359.9, -242.2],
      [-333.2, -273.1],
      [-454.8, -377.3],
    ],
    RIXOS,
  );
  const dark = paint("#2b2826", 0.15);
  const shops = facade("#26231f", "#6d6250", {
    pane: 2.6,
    storey: 6,
    band: 0.1,
    pier: 0.08,
    depth: 0.3,
  });
  m.solid(ring, -0.5, 5.8, shops, dark);
  m.solid(grow(ring, 0.6), 5.8, 6.4, dark, dark);
  m.solid(
    ring,
    6.4,
    19,
    facade("#84694f", "#1b1c1d", {
      pane: 1.15,
      storey: 12.6,
      band: 0.02,
      pier: 0.42,
      depth: 0.9,
    }),
    paint("#8d8980"),
  );
  m.solid(grow(ring, 0.4), 19, 20.4, dark, paint("#96928a"));
  const glass = facade("#9fb4bd", "#2c5f86", {
    pane: 1.6,
    storey: 4,
    band: 0.05,
    pier: 0.05,
    depth: 0.05,
  });
  const prism = (list: Point[], top: number, lean: number, rises: number[]) => {
    const low = around(list, RIXOS);
    const n = low.length;
    const cx = low.reduce((s, p) => s + p[0], 0) / n;
    const cz = low.reduce((s, p) => s + p[1], 0) / n;
    const lift = (
      y: number,
      k: (i: number) => number,
      dy: (i: number) => number,
    ) =>
      low.map(
        ([x, z], i): Vec => [
          cx + (x - cx) * k(i),
          y + dy(i),
          cz + (z - cz) * k(i),
        ],
      );
    const a = lift(
      20,
      () => 1,
      () => 0,
    );
    const b = lift(
      20 + (top - 20) * 0.45,
      (i) => (i % 2 ? 1.06 : 0.9),
      () => 0,
    );
    const c = lift(
      top,
      (i) => (i % 2 ? lean : 0.98),
      (i) => rises[i],
    );
    facets(
      m,
      a,
      b,
      low.map((_, i) => i % 2 === 0),
      glass,
    );
    facets(
      m,
      b,
      c,
      low.map((_, i) => i % 2 === 1),
      glass,
    );
    // Roof set down behind the raised edges.
    m.plate(
      {
        y: top - 9,
        p: c.map(
          ([x, , z]): Point => [cx + (x - cx) * 0.97, cz + (z - cz) * 0.97],
        ),
      },
      paint("#7e888c"),
    );
  };
  prism(
    [
      [-454.9, -268.9],
      [-463.6, -255.1],
      [-421.1, -216.6],
      [-398.6, -225.3],
      [-401.9, -252.9],
    ],
    160,
    0.86,
    [5, -6, -2, 4, 0],
  );
  prism(
    [
      [-373.8, -287.5],
      [-420.8, -320.4],
      [-432.5, -308.9],
      [-405.2, -261],
      [-377.4, -263.8],
    ],
    134,
    0.86,
    [4, -3, 0, -4, 5],
  );
  return done(
    m,
    0,
    name("RIXOS", 11, "#efe6d2", [
      [[-24.4, 14, -63.6], Math.atan2(-0.65, -0.76)],
      [[61.6, 13, 25.5], Math.atan2(0.76, 0.65)],
    ]),
  );
}

// ----- La Vie -----

const LA_VIE: Point = [-525.4, -200.7];

/** White apartments: a grid of windows, round balconies, a floating roof. */
function laVie() {
  const m = new Model(700);
  const wall = "#e6e5df";
  const plaster = paint(wall, 0.25);
  const [W, D] = [56.4, 23.6];
  const grid = (b: number, s: number) =>
    facade(wall, "#31393d", {
      pane: b,
      storey: s,
      band: 0.34,
      pier: 0.34,
      depth: 0.35,
    });
  const deep = (b: number, s: number) =>
    facade(wall, "#2b3336", {
      pane: b,
      storey: s,
      band: 0.34,
      pier: 0.08,
      depth: 1.6,
    });
  m.at(0, 0, 0, (48.6 * Math.PI) / 180, () => {
    m.box([0, -0.5, 0], [W, 5, D], paint("#d5d0c4", 0.4));
    m.box([0, 124, 0], [W, 8, D], plaster);
    m.box([0, 132, 0], [W * 0.62, 5, D * 0.7], plaster);
    for (const k of [0, 1, 2, 3]) {
      const long = k % 2 === 0;
      const wide = long ? W : D;
      side(m, (k * Math.PI) / 2, (long ? D : W) / 2, () => {
        if (!long) {
          windows(m, [-wide / 2, wide / 2], [4.5, 124], 0, [5, 34], deep);
          return;
        }
        for (const s of [-1, 1]) {
          const [x0, x1] = s < 0 ? [-wide / 2, -6] : [6, wide / 2];
          const middle = (x0 + x1) / 2;
          windows(m, [x0, middle - 4], [4.5, 124], 0, [3, 34], grid);
          windows(m, [middle - 4, middle + 4], [4.5, 124], 0, [2, 34], deep);
          windows(m, [middle + 4, x1], [4.5, 124], 0, [3, 34], grid);
        }
        windows(m, [-6, 6], [4.5, 124], 0, [3, 34], deep);
        // The rounded middle bay stands out from top to bottom.
        const bow = Array.from({ length: 9 }, (_, i): Point => {
          const t = -1 + i / 4;
          return [t * 6, Math.sqrt(1 - t * t * 0.96) * 2.6];
        });
        const f = new Faces();
        for (let y = 4.6; y < 126; y += 3.515)
          f.slab(bow, y - 0.2, y + 0.95, true, y);
        f.into(m, plaster);
      });
    }
    // Flat wing of a roof on short posts, wider than the tower.
    m.tower(
      [
        { y: 138.4, p: rect(W + 3, D + 3) },
        { y: 142.4, p: rect(W + 12, D + 11) },
        { y: 143, p: rect(W + 12, D + 11) },
      ],
      white,
      white,
    );
    m.plate({ y: 138.4, p: rect(W + 3, D + 3) }, paint("#7aa3c9", 0.9));
    for (const x of [-22, -8, 8, 22])
      for (const z of [-8, 8]) m.box([x, 132, z], [0.7, 7, 0.7], plaster);
    m.fine = true;
    for (const k of [0, 2])
      side(m, (k * Math.PI) / 2, D / 2, () => {
        const f = new Faces();
        for (const c of [-17.1, 17.1])
          for (let y = 4.6; y < 70; y += 3.515)
            f.slab(
              [
                [c - 4, 0],
                [c - 4, 1.2],
                [c + 4, 1.2],
                [c + 4, 0],
              ],
              y - 0.2,
              y + 0.9,
              true,
              y,
            );
        f.into(m, plaster);
      });
    m.fine = false;
  });
  return m.build();
}

// ----- Hilton Dubai Jumeirah -----

const HILTON: Point = [-546, -94];

/** Ten storeys of deep white balconies like a honeycomb, with a glass end. */
function hilton() {
  const m = new Model(650);
  const cream = "#e7e6dd";
  const comb = facade(cream, "#3c7f7c", {
    pane: 3.9,
    storey: 3.9,
    band: 0.3,
    pier: 0.13,
    depth: 1.7,
  });
  const glass = facade("#dfe3df", "#2f7f7c", {
    pane: 2,
    storey: 3.9,
    band: 0.16,
    pier: 0.05,
    depth: 0.2,
  });
  const roof = paint("#cfccc2");
  const a = (-40.8 * Math.PI) / 180;
  // x runs along the hotel from the beach to The Walk.
  m.at(-9.1, 0, 7.6, a, () => {
    const [L, D] = [72, 22];
    m.box(
      [0, -0.5, 0],
      [L + 6, 6.5, D + 10],
      facade("#d9d6cb", "#5b8f8d", {
        pane: 4,
        storey: 5.6,
        band: 0.12,
        pier: 0.1,
        depth: 0.5,
      }),
    );
    m.box([0, 6, 0], [L + 7, 0.7, D + 11], white);
    m.box([0, 6.7, 0], [L, 39, D], comb);
    m.box([0, 45.7, 0], [L + 1, 1.2, D + 1], white);
    m.box([4, 46.9, 0], [L * 0.6, 3.2, D * 0.6], roof);
    // Glass bow at the seaward end, a white slab on every floor.
    const bow = oval(8, 11, 20).filter(([x]) => x < 0.5);
    m.at(-L / 2, 0, 0, 0, () => {
      const ring: Point[] = [...bow, [1, 11], [1, -11]];
      m.solid(ring, 6.7, 45.7, glass, white);
      for (let y = 6.7; y < 46.5; y += 3.9)
        m.solid(grow(ring, 0.9), y - 0.2, y + 0.35, white, white);
    });
    m.fine = true;
    // Slanting side walls between the balconies.
    for (const k of [0, 2])
      side(m, (k * Math.PI) / 2, D / 2, () => {
        const f = new Faces();
        const n = Math.round(L / 3.9);
        const w = L / n;
        for (let i = 0; i < n; i++)
          for (let j = 0; j < 10; j++) {
            const [x, y] = [-L / 2 + i * w, 6.7 + j * 3.9];
            f.slab(
              [
                [x, 0],
                [x + w * 0.3, 1.1],
                [x + w, 0.1],
              ],
              y,
              y + 1.15,
              true,
              y + 0.1,
            );
          }
        f.into(m, white);
      });
    m.fine = false;
  });
  // Lower wing along the drive.
  m.at(26, 0, -7, a, () => {
    m.box([0, -0.5, 0], [20, 13, 26], comb);
    m.box([0, 12.5, 0], [21, 0.8, 27], white);
  });
  return done(
    m,
    0,
    name("Hilton", 15, "#2f62c8", [
      [
        [
          -9.1 + 12 * Math.cos(a) + 5 * Math.sin(a),
          51.6,
          7.6 - 12 * Math.sin(a) + 5 * Math.cos(a),
        ],
        a,
      ],
      [
        [
          -9.1 + 12 * Math.cos(a) - 5 * Math.sin(a),
          51.6,
          7.6 - 12 * Math.sin(a) - 5 * Math.cos(a),
        ],
        a + Math.PI,
      ],
    ]),
  );
}

// ----- Sheraton Jumeirah Beach -----

const SHERATON: Point = [-1066, 507];

/** White terraces that rise in rounded steps from both ends to the middle. */
function sheraton() {
  const m = new Model(650);
  const wall = "#ebebe6";
  const rooms = facade(wall, "#4f86ad", {
    pane: 4,
    storey: 3.7,
    band: 0.34,
    pier: 0.12,
    depth: 1.3,
  });
  const hall = facade("#77787a", "#4a5a62", {
    pane: 5,
    storey: 5,
    band: 0.2,
    pier: 0.12,
    depth: 0.4,
  });
  m.solid(
    around(
      [
        [-1118.3, 472],
        [-1144.4, 498.3],
        [-1070.4, 566.5],
        [-1068.3, 563.9],
        [-1044.5, 534.4],
        [-1017.4, 503.1],
        [-1037.4, 485.9],
        [-1050.7, 501.2],
        [-1068.3, 499.8],
        [-1081.4, 503.8],
        [-1102.4, 485.4],
      ],
      SHERATON,
    ),
    -0.5,
    7,
    hall,
    paint("#c9c6bd"),
  );
  // Two wings meet at a blunt angle; each storey is shorter than the last.
  for (const [turn, dir] of [
    [(-41 * Math.PI) / 180, -1],
    [(48.5 * Math.PI) / 180, 1],
  ])
    m.at(dir * 6, 0, 14, turn, () => {
      for (let i = 0; i < 9; i++) {
        const l = 46 - Math.max(i - 2, 0) * 4.6;
        const y = 7 + i * 3.7;
        const c = (dir * l) / 2;
        m.box([c, y, 0], [l, 3.7, 20], rooms);
        m.solid(
          oval(3.6, 10, 12).map(([x, z]): Point => [x + dir * l, z]),
          y,
          y + 1.2,
          white,
          white,
        );
        m.box([c, y + 3.5, 0], [l + 0.6, 0.4, 20.8], white);
      }
    });
  m.box([0, 7, 14], [15, 41, 17], paint(wall, 0.3));
  m.box([0, 48, 14], [16, 0.8, 18], white);
  return done(
    m,
    0,
    name("Sheraton", 9, "#2b3440", [
      [[0, 44, 22.7], 0],
      [[0, 44, 5.3], Math.PI],
    ]),
  );
}

// ----- 1/JBR -----

const ONE: Point = [-92.8, -682.3];

/** Slim slab of white balconies towards the sea, a ribbed wall inland. */
function oneJbr() {
  const m = new Model(800);
  const [W, D] = [65.6, 19.2];
  const sea = facade("#e6e8e8", "#3f6f8f", {
    pane: 4.4,
    storey: 3.85,
    band: 0.32,
    pier: 0.05,
    depth: 1.6,
  });
  const end = facade("#3a4c5c", "#2f5673", {
    pane: 2,
    storey: 3.85,
    band: 0.12,
    pier: 0.06,
    depth: 0.1,
  });
  const blue = facade("#5fa3cf", "#3f86b8", {
    pane: 1.1,
    storey: 12,
    band: 0.02,
    pier: 0.12,
    depth: 0.1,
  });
  m.solid(
    around(
      [
        [-127, -663.2],
        [-58.5, -602.3],
        [-43.8, -600.3],
        [-14.8, -636.3],
        [-19.6, -651.9],
        [-49.9, -692.9],
        [-76.9, -716.4],
      ],
      ONE,
    ),
    -0.5,
    9,
    facade("#cfc8ba", "#4c5b60", {
      pane: 5,
      storey: 4.7,
      band: 0.2,
      pier: 0.16,
      depth: 0.6,
    }),
    paint("#bdb6a6"),
  );
  // x runs along the slab; its long side towards the sea is at -z.
  m.at(0, 0, 0, (47.9 * Math.PI) / 180, () => {
    m.box([0, 9, 0], [W, 195, D], end);
    side(m, Math.PI, D / 2 + 0.05, () => {
      windows(m, [-W / 2 + 1, -7], [9, 204], 0, [6, 50], () => sea);
      windows(m, [7, W / 2 - 1], [9, 204], 0, [6, 50], () => sea);
    });
    side(m, 0, D / 2 + 0.05, () => {
      windows(m, [-W / 2 + 1, -W * 0.3], [9, 204], 0, [3, 50], () => sea);
      windows(m, [W * 0.3, W / 2 - 1], [9, 204], 0, [3, 50], () => sea);
      // Hollow wall of pale ribs with a line of light in the middle.
      const n = 14;
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5 - n / 2) * ((W * 0.6) / n);
        const z = 1.9 * ((2 * x) / (W * 0.6)) ** 2;
        m.box(
          [x, 9, z + 0.2],
          [(W * 0.6) / n - 0.35, 198, 1],
          paint("#d6d3ca", 0.5),
        );
      }
      m.box([0, 12, 0.3], [0.7, 190, 1], lamp("#ffe2a4", 0.9));
    });
    // Crown of blue glass blades in three heights.
    m.box([0, 200, 0], [W * 0.46, 20, D * 0.8], blue);
    for (const s of [-1, 1])
      m.box([s * W * 0.36, 200, 0], [W * 0.26, 12, D * 0.9], blue);
    m.fine = true;
    side(m, Math.PI, D / 2, () => {
      const f = new Faces();
      for (let y = 9; y < 110; y += 3.9)
        for (const [x0, x1] of [
          [-W / 2 + 1, -7],
          [7, W / 2 - 1],
        ])
          f.slab(
            [
              [x0, 0],
              [x0, 1.3],
              [x1, 1.3],
              [x1, 0],
            ],
            y - 0.15,
            y + 0.2,
            true,
          );
      f.into(m, white);
    });
    m.fine = false;
  });
  return m.build();
}

// ----- Al Bateen: residences and DoubleTree by Hilton -----

const BATEEN: Point = [-1162, 575];

function alBateen() {
  const m = new Model(700);
  const glass = facade("#7f9a9c", "#1f4a55", {
    pane: 1.7,
    storey: 3.8,
    band: 0.07,
    pier: 0.05,
    depth: 0.06,
  });
  const decks = facade("#c9cfcc", "#28525c", {
    pane: 4.2,
    storey: 3.8,
    band: 0.2,
    pier: 0.05,
    depth: 1.3,
  });
  m.solid(
    around(
      [
        [-1134.6, 545.7],
        [-1163.3, 517.9],
        [-1190.3, 546.9],
        [-1193.6, 560.2],
        [-1217.3, 573],
        [-1227.8, 584.5],
        [-1183, 622.9],
        [-1144.8, 624.1],
        [-1104, 573.6],
      ],
      BATEEN,
    ),
    -0.5,
    13,
    facade("#cfc4ae", "#4d5f63", {
      pane: 4.5,
      storey: 4.4,
      band: 0.22,
      pier: 0.16,
      depth: 0.5,
    }),
    paint("#bfb6a4"),
  );
  // Residences: a dark glass blade with a raised, slanting edge to the sea.
  m.at(7.8, 0, -19.7, (-55.4 * Math.PI) / 180, () => {
    const [w, d] = [47.3, 23.7];
    m.box([0, 13, 0], [w, 183, d], glass);
    for (const k of [0, 2])
      side(m, (k * Math.PI) / 2, d / 2 + 0.06, () => {
        windows(m, [-w * 0.18, w * 0.42], [16, 190], 0, [7, 46], () => decks);
      });
    const blade: Point[] = [
      [-w / 2, -d / 2],
      [w * 0.14, -d / 2],
      [w * 0.14, d / 2],
      [-w / 2, d / 2],
    ];
    m.solid(blade, 196, 200, glass, paint("#4a5a5e"));
    m.sheet(
      1,
      1,
      (u, v): Vec => [-w / 2, 196 + v * (10 - 4 * u), (u - 0.5) * d],
      glass,
      [d, 10],
    );
    for (const s of [-1, 1])
      m.sheet(
        1,
        1,
        (u, v): Vec => [
          -w / 2 + u * w * 0.6,
          196 + v * (10 - 7 * u),
          (s * d) / 2,
        ],
        glass,
        [w * 0.6, 10],
      );
  });
  // The hotel stands at a right angle to it.
  m.at(-10, 0, 25, (-26.4 * Math.PI) / 180, () => {
    const [w, d] = [52, 22.4];
    m.box([0, 13, 0], [w, 92, d], glass);
    for (const k of [0, 2])
      side(m, (k * Math.PI) / 2, d / 2 + 0.06, () => {
        windows(m, [-w * 0.32, w * 0.32], [16, 102], 0, [8, 23], () => decks);
      });
    m.box([0, 105, 0], [w * 0.5, 4.5, d * 0.7], glass);
  });
  return done(
    m,
    0,
    name("DoubleTree by Hilton", 20, "#e9e5da", [
      [
        [-10 + Math.sin(-0.4608) * 11.6, 103, 25 + Math.cos(-0.4608) * 11.6],
        -0.4608,
      ],
    ]),
  );
}

export const JBR_HOTELS: {
  name: string;
  at: Point;
  build: () => THREE.Group;
}[] = [
  { name: "FIVE Luxe", at: at(FIVE), build: five },
  {
    name: "Rixos Premium and Al Fattan Crystal Towers",
    at: at(RIXOS),
    build: rixos,
  },
  { name: "La Vie", at: at(LA_VIE), build: laVie },
  { name: "Hilton Dubai Jumeirah", at: at(HILTON), build: hilton },
  { name: "Sheraton Jumeirah Beach", at: at(SHERATON), build: sheraton },
  { name: "1/JBR", at: at(ONE), build: oneJbr },
  { name: "Al Bateen", at: at(BATEEN), build: alBateen },
];
