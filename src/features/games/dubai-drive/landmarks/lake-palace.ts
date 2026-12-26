// Palace Downtown and the edge of Old Town on the lake: sand coloured houses
// with arcades of pointed arches, dark timber loggias and wide hipped roofs, the
// round corner pavilion with its garden roof, and the restaurant on the water.
import {
  type Finish,
  facade,
  leaf,
  type Model,
  oval,
  paint,
  paved,
  rect,
  stone,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import {
  bulbs,
  flat,
  GLOW,
  hipped,
  type Opening,
  PANES,
  panel,
  pergola,
  pierced,
  placed,
  plane,
  railing,
  row,
  SCREEN,
  slab,
  TIMBER,
  TRIM,
  WOOD,
} from "./lake-kit";

const WALL = paint("#dcc7a0", 0.5);
const LIGHT = paint("#e4d8bd", 0.5);
/** Sides away from the water: the same windows, drawn on the wall. */
const PLAIN = facade("#dcc7a0", "#3f5c60", {
  pane: 3.9,
  storey: 3.3,
  band: 0.42,
  pier: 0.52,
  depth: 0.35,
});
const ROOFS = paved("#cbb892", 2.5, 2.5, 0.15);
const LAWN = leaf("#6d8a40");
const BASE = 2.1;
const S = 3.35;

const side = (ring: Point[]) =>
  ring.reduce((s, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return s + x * v - u * z;
  }, 0);
/** The ring in the order in which its outside lies on the right. */
const outwards = (ring: Point[]) =>
  side(ring) < 0 ? ring : [...ring].reverse();

/** Wing of four storeys with arches under a cornice, two more set back above. */
function wing(
  m: Model,
  corners: Point[],
  {
    seen,
    rows = 4,
    above = 2,
    lid = ROOFS,
    wall = WALL,
  }: {
    /** Which sides are looked at from the lake. */
    seen: (x: number, z: number, out: Point) => boolean;
    rows?: number;
    above?: number;
    lid?: Finish;
    wall?: Finish;
  },
) {
  const ring = outwards(corners);
  const top = BASE + rows * S + 0.5;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const f = plane(a, b);
    const c = f.at(f.l / 2, 0);
    if (f.l < 3.6 || !seen(c[0], c[2], f.out)) {
      flat(
        m,
        [f.at(0, 0), f.at(f.l, 0), f.at(f.l, top), f.at(0, top)],
        f.l < 7 ? wall : PLAIN,
      );
    } else {
      const n = Math.max(Math.round(f.l / 4.5), 1);
      const holes: Opening[] = [
        ...row(0.4, f.l - 0.4, n, {
          y: BASE + 0.2,
          w: 3.1,
          h: 2.5,
          deep: 1,
          back: GLOW,
        }),
      ];
      const tall = rows > 3;
      for (let k = 1; k < rows; k++) {
        const last = k === rows - 1;
        if (tall && last) continue;
        const arched = tall ? k === rows - 2 : last;
        holes.push(
          ...row(0.4, f.l - 0.4, n, {
            y: BASE + k * S + 0.25,
            w: tall && !arched ? 2.7 : 2.9,
            h: tall && arched ? S * 2 - 0.9 : 2.6,
            top: arched ? "pointed" : tall ? "round" : "flat",
            deep: 1.2,
            back: PANES,
          }),
        );
      }
      pierced(m, f, [0, f.l, 0, top], holes, wall, { steps: 3, upTo: 4 });
      m.fine = true;
      for (const h of holes)
        if (h.y > BASE + 1) {
          panel(
            m,
            f,
            [h.u - h.w / 2, h.u + h.w / 2, h.y - 0.05, h.y + 0.95],
            -0.12,
            SCREEN,
          );
          if (h.h > S)
            slab(
              m,
              f,
              [
                h.u - h.w / 2,
                h.u + h.w / 2,
                h.y + S - 0.5,
                h.y + S - 0.1,
                -1.2,
                -0.25,
              ],
              TRIM,
            );
        }
      m.fine = false;
      slab(m, f, [0, f.l, BASE + S - 0.12, BASE + S + 0.12, -0.1, 0.14], TRIM);
    }
    slab(m, f, [-0.1, f.l + 0.1, top - 0.35, top + 0.5, -0.4, 0.24], TRIM);
  });
  m.plate({ y: top, p: ring }, lid);
  if (!above) return top;
  // Two quieter storeys behind the cornice, with loggias of dark timber.
  const [cx, cz] = [0, 1].map(
    (k) => ring.reduce((s, p) => s + p[k], 0) / ring.length,
  );
  const high = top + above * S + 0.4;
  const back = ring.map(([x, z]): Point => {
    const l = Math.hypot(cx - x, cz - z);
    const t = Math.min(2.6 / l, 0.4);
    return [x + (cx - x) * t, z + (cz - z) * t];
  });
  back.forEach((a, i) => {
    const b = back[(i + 1) % back.length];
    const f = plane(a, b);
    const c = f.at(f.l / 2, 0);
    if (f.l < 5 || !seen(c[0], c[2], f.out)) {
      flat(
        m,
        [f.at(0, top), f.at(f.l, top), f.at(f.l, high), f.at(0, high)],
        f.l < 6 ? wall : PLAIN,
      );
      return;
    }
    const n = Math.max(Math.round(f.l / 4.6), 1);
    const holes = [0, 1].flatMap((k) =>
      row(0.3, f.l - 0.3, n, {
        y: top + k * S + 0.9,
        w: 1.9,
        h: 1.9,
        back: PANES,
      }),
    );
    pierced(m, f, [0, f.l, top, high], holes, wall);
    slab(m, f, [0, f.l, high - 0.3, high + 0.4, -0.3, 0.16], TRIM);
    // Every other bay carries a balcony house of timber.
    for (let k = 0; k < n; k++) {
      if (k % 3 !== 1 && n > 2) continue;
      const u = 0.3 + ((k + 0.5) / n) * (f.l - 0.6);
      const w = 1.9;
      slab(m, f, [u - w, u + w, top + 0.3, high - 0.5, 0.1, 1.35], PANES);
      for (const y of [top + 0.2, top + S + 0.1, high - 0.6])
        slab(
          m,
          f,
          [
            u - w - 0.2,
            u + w + 0.2,
            y,
            y + (y > high - 1 ? 0.3 : 0.95),
            0,
            1.6,
          ],
          WOOD,
        );
      m.fine = true;
      for (const s of [-1, 0, 1])
        slab(
          m,
          f,
          [u + s * w - 0.09, u + s * w + 0.09, top + 0.3, high - 0.5, 1.3, 1.5],
          WOOD,
        );
      m.fine = false;
    }
  });
  m.plate({ y: high, p: back }, lid);
  return high;
}

/** Square tower room under a wide hipped roof. */
function lookout(
  m: Model,
  x: number,
  z: number,
  w: number,
  d: number,
  turn: number,
  y0: number,
  y1: number,
) {
  const ring = outwards(
    rect(w, d, turn).map(([u, v]): Point => [x + u, z + v]),
  );
  ring.forEach((a, i) => {
    const f = plane(a, ring[(i + 1) % 4]);
    const holes = row(0.5, f.l - 0.5, Math.max(Math.round(f.l / 4), 1), {
      y: y1 - 2.7,
      w: 2,
      h: 1.9,
      back: PANES,
    });
    pierced(m, f, [0, f.l, y0, y1], holes, LIGHT);
  });
  hipped(
    m,
    rect(w + 2.6, d + 2.6, turn).map(([u, v]): Point => [x + u, z + v]),
    y1,
    2.3,
  );
}

/** Pavilion of the restaurant: arches between piers, a tiled roof above. */
function hall(
  m: Model,
  x: number,
  z: number,
  w: number,
  d: number,
  turn: number,
) {
  const ring = outwards(
    rect(w, d, turn).map(([u, v]): Point => [x + u, z + v]),
  );
  const y = 2.3;
  ring.forEach((a, i) => {
    const f = plane(a, ring[(i + 1) % 4]);
    pierced(
      m,
      f,
      [0, f.l, 0, 6.6],
      row(0.7, f.l - 0.7, 2, {
        y,
        w: f.l / 2 - 2,
        h: 3.6,
        top: "pointed",
        deep: 0.5,
        back: PANES,
      }),
      LIGHT,
      { steps: 4 },
    );
    slab(m, f, [-0.5, f.l + 0.5, 0.4, y, -0.2, 0.5], stone("#a89f92"));
  });
  const wide = (k: number) =>
    rect(w + k, d + k, turn).map(([u, v]): Point => [x + u, z + v]);
  hipped(m, wide(3), 6.6, 1.9);
  hipped(m, wide(-5), 8.4, 1.5);
}

export const PALACE_AT: Point = [118, 372];
export function palaceDowntown() {
  return placed(PALACE_AT, 480, (m) => {
    const quay = stone("#b9ae9d", 0.2);
    const lakeside = (_x: number, z: number, out: Point) =>
      z < 425 || out[0] < -0.4;
    // Low wing with lawns on its roof, ending in the round corner pavilion.
    wing(
      m,
      [
        [113.4, 275],
        [131.4, 271.2],
        [137.4, 290.7],
        [141.6, 293.9],
        [137, 308],
        [107.9, 308],
        [113.4, 292.4],
        [109.5, 275.5],
      ],
      { seen: () => true, rows: 3, above: 0, lid: LAWN },
    );
    const [tx, tz] = [120.4, 268.8];
    const round = oval(7.7, 7.7, 20).map(([x, z]): Point => [x + tx, z + tz]);
    const shell = outwards(round);
    shell.forEach((a, i) => {
      const f = plane(a, shell[(i + 1) % 20]);
      pierced(
        m,
        f,
        [0, f.l, 0, 12.9],
        i % 2
          ? []
          : [0, 1, 2].map((k) => ({
              u: f.l / 2,
              y: BASE + 0.9 + k * S,
              w: 1.3,
              h: 1.7,
              back: PANES,
            })),
        LIGHT,
      );
    });
    m.plate({ y: 12.75, p: round }, ROOFS);
    for (const y of [5.3, 12.2])
      m.tower(
        [
          {
            y,
            p: oval(7.95, 7.95, 20).map(([x, z]): Point => [x + tx, z + tz]),
          },
          {
            y: y + 0.4,
            p: oval(7.95, 7.95, 20).map(([x, z]): Point => [x + tx, z + tz]),
          },
        ],
        TRIM,
        TRIM,
      );
    m.bar(
      [
        [tx, 12.6, tz],
        [tx, 15.4, tz],
      ],
      3.9,
      WOOD,
      12,
    );
    turned(
      m,
      [tx, 15.2, tz],
      [
        [5.6, 0],
        [3.6, 0.9],
        [1.6, 2.1],
        [0.1, 3.2],
      ],
      paint("#6b5247"),
      16,
    );

    // The main house, wing by wing.
    const seen = lakeside;
    wing(
      m,
      [
        [107.9, 308],
        [137, 308],
        [143.9, 337.2],
        [137, 352],
        [114.3, 350],
        [109.3, 331],
        [105.9, 320.5],
      ],
      { seen },
    );
    wing(
      m,
      [
        [143.9, 337.2],
        [171.4, 348.7],
        [167.3, 366.6],
        [160.3, 384.4],
        [147.8, 374.7],
        [152.6, 360.8],
        [137, 352],
      ],
      { seen },
    );
    wing(
      m,
      [
        [160.3, 384.4],
        [151.8, 410.3],
        [177.1, 417.9],
        [186.7, 425.2],
        [179, 436],
        [162.1, 450],
        [139.7, 444],
        [142.4, 435.3],
        [127.8, 430.3],
        [120, 396],
        [129, 380],
        [147.8, 374.7],
      ],
      { seen: (x, _z, out) => out[0] < -0.3 && x < 150, rows: 3 },
    );
    wing(
      m,
      [
        [127.8, 430.3],
        [103.2, 451.4],
        [111.7, 455.7],
        [114.2, 483.1],
        [118.9, 491],
        [103.1, 510.1],
        [88.9, 500.9],
        [92, 486.3],
        [86.7, 441.7],
        [80.5, 433],
        [98, 423.2],
        [108.8, 415],
      ],
      { seen: (_x, _z, out) => out[0] < -0.2, rows: 3 },
    );
    const t = -0.32;
    for (const [x, z, w, d, y] of [
      [119, 316, 14.1, 14.1, 25.2],
      [121, 340, 15.4, 14.1, 25.6],
      [154, 377, 11.5, 11.5, 25],
      [157, 395, 11.5, 11.5, 24.6],
      [142, 405, 16.6, 15.4, 24],
      [150, 421, 14.1, 14.1, 22.4],
      [136, 437, 11.5, 11.5, 21.8],
      [92, 440, 14.1, 14.1, 22],
      [108, 430, 12.8, 11.5, 21.6],
      [101, 499, 12.8, 12.8, 22],
    ])
      lookout(m, x, z, w, d, t, 12, y);

    // Terraces in front: quay wall, decks over the water, the restaurant.
    m.solid(
      [
        [139.2, 288.9],
        [147.4, 295.7],
        [139.8, 314.8],
        [144.7, 336.5],
        [176.5, 350.1],
        [202.1, 340],
        [204, 352],
        [176, 362],
        [150, 348],
        [139.5, 338],
        [135, 308],
        [139.5, 296],
      ],
      -1,
      BASE + 0.05,
      quay,
      paved("#b7a48e", 1.2, 0.6, 0.45),
    );
    const deck = paint("#5b4638", 0.25);
    for (const ring of [
      [
        [147.6, 296.5],
        [151.6, 298.4],
        [145.4, 315.6],
        [140.8, 313.9],
      ],
      [
        [56.5, 370.6],
        [60.2, 353.6],
        [69.9, 355.2],
        [65.1, 372.1],
      ],
      [
        [83.1, 319.8],
        [85.1, 314.3],
        [93.5, 316.7],
        [91.2, 322.2],
      ],
    ] as Point[][]) {
      m.solid(ring, 1, 1.75, deck, deck);
      railing(
        m,
        [...ring, ring[0]].map(([x, z]): Vec => [x, 1.75, z]),
        TIMBER,
      );
    }
    m.solid(
      [
        [87.6, 326.4],
        [83, 341],
        [80, 350.2],
        [66.4, 357],
        [48.4, 351],
        [49.6, 329],
        [54.4, 314.4],
        [63.4, 304.2],
        [77.1, 308.8],
        [78.8, 322],
      ],
      1,
      2.1,
      deck,
      paved("#b7a48e", 1.2, 0.6, 0.45),
    );
    for (const [x, z, w, d] of [
      [68.6, 313.6, 10.5, 10.5],
      [58.6, 325, 10.5, 13],
      [58.8, 346, 13.5, 9.5],
      [77.6, 329.8, 10.5, 11.5],
      [73.4, 341.6, 9.5, 9.5],
    ])
      hall(m, x, z, w, d, t);
    // Entrance drum with its small blue-grey dome.
    const small = oval(3.4, 3.4, 8).map(
      ([x, z]): Point => [x + 63.6, z + 335.6],
    );
    m.solid(small, 2, 9.4, LIGHT, TRIM);
    turned(
      m,
      [63.6, 9.4, 335.6],
      [
        [3.1, 0],
        [2.8, 1.1],
        [1.8, 2.1],
        [0.1, 2.8],
      ],
      paint("#66707c", 0.4),
      12,
    );
    m.fine = true;
    bulbs(m, [
      [145.6, 6, 300],
      [150, 5.4, 322],
      [172, 6, 346],
    ]);
    m.fine = false;
  });
}

/** Old Town behind the market: blocks of three to seven storeys, close set. */
export const OLD_AT: Point = [318, 362];
export function oldTownEdge() {
  return placed(OLD_AT, 420, (m) => {
    const walls = [
      facade("#dcc39a", "#45626a", {
        pane: 3.6,
        storey: 3.2,
        band: 0.42,
        pier: 0.5,
        depth: 0.4,
      }),
      facade("#e4d7bd", "#45626a", {
        pane: 4.2,
        storey: 3.2,
        band: 0.4,
        pier: 0.55,
        depth: 0.45,
      }),
      facade("#d6b48a", "#3b5258", {
        pane: 3.2,
        storey: 3.2,
        band: 0.44,
        pier: 0.5,
        depth: 0.35,
      }),
    ];
    // Rows of houses along the mapped outline: middle, size, turn, height.
    const west = -0.38;
    const rows: [number, number, number, number, number, number][] = [
      [216, 340, 20, 13, west, 17],
      [231, 333.5, 13, 13, west, 21],
      [244, 328.5, 14, 13, west, 17.6],
      [258, 322.5, 13, 13, west, 22],
      [270, 318, 12, 12, west, 18],
      [283, 313, 14, 12, west, 20.4],
      [297, 311, 12, 13, west, 17],
      [281, 332, 14, 16, 0.7, 19],
      [301, 324, 13, 12, 0.7, 23.4],
      [311, 335, 14, 15, 0.7, 19],
      [322, 343, 15, 15, 0.7, 21],
      [332, 330, 12, 12, 0.7, 24.5],
      [335, 354, 16, 15, 0.7, 19],
      [346, 344, 14, 14, 0.7, 21.6],
      [351, 368, 17, 16, 0.7, 19],
      [362, 357, 12, 13, 0.7, 24],
      [368, 382, 17, 16, 0.7, 20],
      [380, 374, 13, 13, 0.7, 23],
      [386, 398, 17, 16, 0.7, 18.6],
      [398, 392, 14, 13, 0.7, 21.6],
      [410, 410, 17, 15, 0.7, 19],
      [385, 421, 12, 15, 0.7, 20],
      [306, 361, 16, 14, 0.7, 19],
      [292, 350, 12, 13, 0.7, 22],
      [266, 344, 12, 18, 0.7, 18],
      [257, 372, 16, 12, -0.9, 20],
      [272, 392, 14, 18, -0.9, 17.6],
      [232, 385, 13, 16, -0.9, 21],
      [214, 366, 14, 22, west, 18],
      [215, 397, 13, 22, -0.9, 19],
      [232, 421, 17, 14, -0.9, 20.4],
      [250, 409, 14, 14, -0.9, 17.8],
      [262, 424, 12, 12, -0.9, 22],
    ];
    rows.forEach(([x, z, w, d, turn, top], i) => {
      const ring = outwards(
        rect(w, d, -turn).map(([u, v]): Point => [x + u, z + v]),
      );
      const look = walls[i % 3];
      const solid = [
        paint("#dcc39a", 0.4),
        paint("#e4d7bd", 0.4),
        paint("#d6b48a", 0.4),
      ][i % 3];
      ring.forEach((a, k) => {
        const f = plane(a, ring[(k + 1) % 4]);
        const c = f.at(f.l / 2, 0);
        // Only the sides towards the water are built, the rest is drawn.
        const near =
          c[2] < 334 + Math.max(c[0] - 300, 0) * 0.62 && f.out[1] < -0.2;
        if (!near) {
          flat(
            m,
            [f.at(0, 0), f.at(f.l, 0), f.at(f.l, top), f.at(0, top)],
            look,
          );
          return;
        }
        const storeys = Math.floor((top - 2.6) / 3.2);
        const n = Math.max(Math.round(f.l / 4.2), 1);
        const holes = Array.from({ length: storeys }, (_, s) =>
          row(0.4, f.l - 0.4, n, {
            y: 2.9 + s * 3.2,
            w: s === storeys - 1 || (s + i) % 3 === 0 ? 2.6 : 1.7,
            h: s === storeys - 1 ? 2.5 : 2,
            top: s === storeys - 1 || (s === 0 && i % 2) ? "pointed" : "flat",
            deep: 0.9,
            back: PANES,
          }),
        ).flat();
        pierced(m, f, [0, f.l, 0, top], holes, solid, { steps: 2, upTo: 8 });
        if (i % 2)
          slab(m, f, [f.l / 2 - 1.6, f.l / 2 + 1.6, 9.4, 15.2, 0, 1], PANES);
        if (i % 2)
          for (const y of [8.9, 12, 15])
            slab(
              m,
              f,
              [f.l / 2 - 1.8, f.l / 2 + 1.8, y, y + 0.55, -0.05, 1.2],
              WOOD,
            );
      });
      m.plate({ y: top - 0.6, p: ring }, ROOFS);
      // Parapet, and on every third house a row of battlements.
      ring.forEach((a, k) => {
        const f = plane(a, ring[(k + 1) % 4]);
        slab(m, f, [0, f.l, top - 0.05, top + 0.35, -0.3, 0.12], solid);
        if (i % 3 || f.out[1] > 0.5) return;
        m.fine = true;
        for (let u = 0.5; u < f.l; u += 1.4)
          slab(
            m,
            f,
            [u - 0.35, u + 0.35, top + 0.3, top + 1, -0.25, 0.05],
            solid,
          );
        m.fine = false;
      });
      if (i % 4 === 1) {
        const f = plane(ring[0], ring[1]);
        pergola(m, f, [1, f.l - 1, top - 0.6, top + 2.4, -6, -1], TIMBER);
      }
    });
  });
}
