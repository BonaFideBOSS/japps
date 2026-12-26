// The Walk at Bahar from the entrance of the Hilton to the bend and beyond: folded gold
// of the sunglass shop, the exchange behind a star lattice, the bank with upright lines
// of light, The Noodle House, red horseshoe arches.
import type { Site } from "./blue-kit";
import { shop } from "./blue-skin";
import { lamp, metal, paint, stone, type Vec, weave } from "./coat";
import {
  at,
  BEND,
  black,
  circle,
  claret,
  FIRST,
  facadeOf,
  LAST,
} from "./jbr-bahar";
import {
  type Arch,
  blueGlass,
  body,
  cream,
  eaves,
  loggia,
  mould,
  ochre,
  pale,
  pane,
  pierce,
  pierceWindow,
  plinth,
  shapeOn,
  teal,
} from "./jbr-front-kit";
import { DECK } from "./jbr-kit";
import { panel } from "./jlt-kit";
import { ribs } from "./marina-walk-skin";

/** Way into the Hilton: a stone arch behind a canopy with a lit edge. */
export function hotelDoor(s: Site) {
  const { m } = s;
  const [a, b] = [BEND, FIRST];
  const sandstone = stone("#d9c29a", 0.5);
  s.on(a, b, () => {
    const [x0, x1] = [at(73.4), at(62)];
    const c = (x0 + x1) / 2;
    pierce(
      m,
      [x0, x1],
      [-0.4, 8.6],
      [
        {
          x: c,
          w: 5,
          top: 5.9,
          back: shop("#3b3128", "#ffd9a0", 1.25, 5.9, 90),
          deep: 1.2,
          rim: [mould, 0.35, 0.12],
        },
      ],
      sandstone,
      0.3,
    );
    for (const x of [x0, x1]) m.box([x, -0.4, 0.1], [0.05, 9, 0.44], sandstone);
    m.box([c, 8.6, -0.8], [x1 - x0 + 0.6, 0.35, 2.8], mould);
    m.box([c, 8.95, -0.8], [x1 - x0 - 0.6, 0.6, 2], sandstone);
    // Canopy of glass on black slanting struts.
    m.box([c, 3.35, 2.6], [9.4, 0.1, 4.3], metal("#5f7f86", 0.3));
    m.box([c, 3.2, 4.78], [9.6, 0.5, 0.1], lamp("#eef6fb", 0.9));
    for (const e of [-1, 1])
      m.box([c + e * 4.75, 3.2, 2.6], [0.1, 0.5, 4.3], lamp("#eef6fb", 0.8));
    for (const x of [-4.2, -1.4, 1.4, 4.2])
      m.bar(
        [
          [c + x, 3.3, 4.4],
          [c + x * 0.96, 5.2, 0.35],
        ],
        0.06,
        black,
        5,
      );
    for (const x of [-4.4, 4.4])
      m.bar(
        [
          [c + x, 0, 3.4],
          [c + x, 3.3, 4.5],
        ],
        0.07,
        black,
        5,
      );
  });
  const c = at(67.7);
  s.sign(a, b, c - 2, 3.46, "Hilton", {
    high: 0.36,
    color: "#1b62b5",
    out: 4.86,
  });
  s.sign(a, b, c + 2, 3.46, "هيلتون", {
    high: 0.36,
    color: "#1b62b5",
    out: 4.86,
  });
  s.sign(a, b, c, 7.25, "Hilton  هيلتون", {
    high: 0.72,
    color: "#7e93ad",
    out: 0.42,
  });
}

/** Golden triangles folded into a front, some with rows of lit holes. */
export function sunglasses(s: Site) {
  const { m } = s;
  const [a, b] = [BEND, FIRST];
  const gold = [
    metal("#b08a3a", 0.5),
    metal("#caa34a", 0.6),
    metal("#92702c", 0.5),
  ];
  const dots = weave("#c49a40", "#ffe08a", 0.2, 0.9);
  s.on(a, b, () => {
    const [x0, x1] = [at(84.4), at(73.6)];
    panel(m, x0, x1, -0.4, 6.4, 0.02, gold[2]);
    const w = (x1 - x0) / 4;
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 4; i++) {
        if (row === 0 && i > 1) continue;
        const [l, r] = [x0 + i * w, x0 + (i + 1) * w];
        const [y0, y1] = [0.1 + row * 2.1, 2.2 + row * 2.1];
        const k = (i + row) % 2;
        const tip: Vec = [k ? r : l, k ? y0 : y1, 0.42];
        const g = (p: Vec, q: Vec, t: Vec, look: (typeof gold)[0]) =>
          m.sheet(
            1,
            1,
            (u, v): Vec =>
              v
                ? t
                : [
                    p[0] + (q[0] - p[0]) * u,
                    p[1] + (q[1] - p[1]) * u,
                    p[2] + (q[2] - p[2]) * u,
                  ],
            look,
            [2.4, 1.8],
          );
        const [bl, br, tr, tl]: Vec[] = [
          [l, y0, 0.05],
          [r, y0, 0.05],
          [r, y1, 0.05],
          [l, y1, 0.05],
        ];
        if (k) {
          g(tl, tr, tip, gold[0]);
          g(bl, tl, tip, (i + row) % 3 ? gold[1] : dots);
        } else {
          g(bl, br, tip, (i * 2 + row) % 3 ? gold[1] : dots);
          g(br, tr, tip, gold[2]);
        }
      }
    // Bright doorway and window of the shop.
    panel(
      m,
      at(78),
      at(74.2),
      0.05,
      2.5,
      0.3,
      shop("#6b5222", "#ffe6a4", 1.25, 2.45, 92, 1.2),
    );
    m.box([at(76.1), 2.5, 0.35], [4.2, 0.62, 0.3], gold[2]);
    for (const t of [82, 74.6])
      m.at(at(t), 2.82, 0.55, 0, () =>
        shapeOn(m, circle(0, 0, 0.22, 12), 0, lamp("#ffe79a", 1), 0.06),
      );
    body(m, [at(99), at(73.4)], DECK, 0.3, cream, -0.1);
  });
  s.sign(a, b, at(80.6), 2.82, "sunglass hut", {
    high: 0.34,
    color: "#fff1c4",
    out: 0.6,
  });
  s.sign(a, b, at(76.4), 2.82, "سن جلاس هت", {
    high: 0.34,
    color: "#fff1c4",
    out: 0.56,
  });
}

/** Money exchange between panels of stars, and arches still to let. */
export function exchange(s: Site) {
  const { m } = s;
  const [a, b] = [BEND, FIRST];
  const night = paint("#17223f", 0.5);
  s.on(a, b, () => {
    const [x0, x1] = [at(90.2), at(84.4)];
    const c = (x0 + x1) / 2;
    pierce(
      m,
      [x0, x1],
      [-0.4, 6.4],
      [
        {
          x: c,
          w: 2.8,
          top: 5.5,
          back: shop("#2c2a28", "#fff0c8", 1.4, 5.5, 93, 1),
          deep: 0.6,
        },
      ],
      weave("#c79a45", "#1b2747", 0.5, 0.5),
      0.08,
    );
    m.box([c, 2.5, 0.05], [2.8, 1.5, 0.14], paint("#3a1012", 0.6));
    m.box([c, 4, 0.05], [2.8, 0.55, 0.16], lamp("#f3f1ec", 0.7));
    for (const e of [-1, 1])
      m.box([c + e * 2.15, 0.5, 0.18], [0.72, 2.9, 0.12], night);
    m.fine = true;
    for (let i = 0; i < 7; i++)
      m.box(
        [c, 2.62 + i * 0.19, 0.13],
        [2.3, 0.06, 0.02],
        lamp(i % 2 ? "#ff4a3a" : "#ffb03a", 1),
      );
    m.box([x0 - 0.1, 3, 0.7], [0.1, 0.8, 0.9], paint("#c02a2a", 0.8));
    m.fine = false;
    // Cream arches with claret glass above and large photographs below.
    pierce(
      m,
      [at(99.2), at(90.2)],
      [-0.4, 6.4],
      [96.4, 92.6].map((t, i) => ({
        x: at(t),
        w: i ? 2.2 : 3.4,
        top: 5.6,
        back: claret,
        deep: 0.4,
      })),
      cream,
    );
    for (const [t, w] of [
      [96.4, 3.4],
      [92.6, 2.2],
    ]) {
      m.box([at(t), 3.35, -0.3], [w, 0.75, 0.2], cream);
      panel(m, at(t) - w / 2, at(t) + w / 2, 0.05, 3.35, -0.28, facadeOf(t));
    }
    for (const t of [98.7, 94.2, 90.8])
      m.box([at(t), -0.4, 0.06], [0.8, 1.2, 0.2], plinth);
  });
  s.sign(a, b, at(87.3), 4.27, "MONEY EXCHANGE", {
    high: 0.24,
    color: "#b3202c",
    out: 0.16,
  });
  s.sign(a, b, at(96.4), 4.75, "JBR", {
    high: 0.42,
    color: "#e6bcc4",
    out: -0.36,
  });
  s.sign(a, b, at(92.6), 4.75, "JBR", {
    high: 0.36,
    color: "#e6bcc4",
    out: -0.36,
  });
}

/** Slab of the plaza that hangs over the footway, cut slantwise below. */
export function overhang(s: Site) {
  const { m } = s;
  s.on(BEND, FIRST, () => {
    const [x0, x1] = [at(99.4), at(73.4)];
    const c = (x0 + x1) / 2;
    m.box([c, 7, 1.5], [x1 - x0, 1.7, 3], cream);
    m.sheet(
      1,
      1,
      (u, v): Vec => [x0 + (x1 - x0) * u, 6.4 + 0.6 * v, 0.05 + 2.95 * v],
      cream,
    );
    pane(m, [x0, x1], 8.7, 2.8);
  });
}

/** Dark blue box of the bank with its curtain of light. */
export function bank(s: Site) {
  const { m } = s;
  const [a, b] = [BEND, FIRST];
  const blue = paint("#101e4a", 0.45);
  s.on(a, b, () => {
    const [x0, x1] = [at(118.4), at(99.4)];
    const c = (x0 + x1) / 2;
    const w = x1 - x0;
    m.box([c, 3.3, 0.2], [w, 1.6, 1.3], blue);
    m.box([c, 9.9, 0.2], [w, 0.7, 1.3], blue);
    for (const x of [x0 + 0.2, x1 - 0.2])
      m.box([x, 3.3, 0.2], [0.4, 7.3, 1.3], blue);
    panel(m, x0, x1, 4.8, 10, 0.1, ribs("#8d7f4a", 0.42, "#2b2c22"));
    for (let i = 0; i < 44; i++)
      m.box(
        [x0 + 0.62 + (i * (w - 1.24)) / 43, 4.95, 0.3],
        [0.07, 4.9, 0.12],
        lamp("#fff0bd", 0.95),
      );
    // Glass between blue piers with pale posters behind it.
    for (let i = 0; i < 5; i++) {
      const l = x0 + 0.4 + (i * (w - 0.8)) / 5;
      const r = l + (w - 0.8) / 5;
      m.box([l, -0.4, 0.05], [0.7, 3.7, 0.5], paint("#8f949b", 0.3));
      panel(m, l + 0.35, r - 0.35, 0.05, 3.3, -0.05, teal);
      m.box(
        [(l + r) / 2 + 0.3, 0.5, 0.02],
        [1.7, 2.3, 0.05],
        paint("#dfe4e8", 0.6),
      );
    }
    m.box([x1 - 0.4, -0.4, 0.05], [0.7, 3.7, 0.5], paint("#8f949b", 0.3));
    m.box([at(108.9), 3.62, 0.9], [0.78, 0.9, 0.08], lamp("#f0c24a", 0.8));
    m.box([at(108.9), 3.8, 0.95], [0.4, 0.5, 0.04], blue);
    body(m, [x0, x1], 10.5, 5, cream, -0.4);
    // Yellow tower with an open room on columns at the bend.
    const [t0, t1] = [at(121), at(113)];
    m.at(0, 0, -2.4, 0, () => {
      m.box([(t0 + t1) / 2, DECK, -4], [t1 - t0, 4.3, 7.8], ochre);
      loggia(m, [t0, t1], [11.5, 14.2], {
        bays: 4,
        post: 0.34,
        deep: 3,
        look: ochre,
      });
      m.box([(t0 + t1) / 2, 11.5, -5.6], [t1 - t0, 2.7, 4.6], ochre);
      eaves(m, [t0, t1], 14.6, { back: 8, out: 0.8 });
      panel(m, t0, t1, 14.2, 14.6, 0, ochre);
    });
  });
  s.sign(a, b, at(112.7), 4.08, "Emirates NBD", {
    high: 0.62,
    color: "#ffffff",
    out: 0.93,
  });
  s.sign(a, b, at(105), 4.1, "بنك الإمارات دبي الوطني", {
    high: 0.62,
    color: "#ffffff",
    out: 0.93,
  });
}

/** Grey arches of the noodle house on both sides of the bend. */
export function noodles(s: Site) {
  const { m } = s;
  const grey = paint("#8e949a", 0.4);
  const rim = paint("#a4a9ad", 0.4);
  const wide = (x: number, seed: number): Arch => ({
    x,
    w: 4.2,
    top: 5.5,
    back: shop("#17181a", "#ffc98c", 1.4, 5.5, seed),
    deep: 1,
    rim: [rim, 0.3, 0.1],
    reveal: rim,
  });
  const l = Math.hypot(BEND[0] - LAST[0], BEND[1] - LAST[1]);
  s.on(LAST, BEND, () => {
    pierce(m, [l - 9.5, l], [-0.4, 6.8], [wide(l - 5.4, 95)], grey, 0.1);
    m.box([l - 4.75, 6.8, 0.1], [9.6, 0.24, 0.5], mould);
    m.at(l - 1.4, 3.3, 0.7, Math.PI / 2, () => {
      for (const t of [0, Math.PI])
        m.at(0, 0, 0, t, () =>
          shapeOn(m, circle(0, 0, 0.62), 0.05, paint("#d3d6d8", 0.8), 0.05),
        );
      m.box([0.75, -0.04, 0], [0.5, 0.08, 0.08], black);
    });
    m.box([l - 5.4, 3, -0.8], [4.2, 0.85, 0.12], black);
    // White house with trees of plaster that grow between its arches.
    const white = paint("#eceae4", 0.5);
    const [x0, x1] = [l - 22.5, l - 9.5];
    pierce(
      m,
      [x0, x1],
      [-0.4, 6],
      [x0 + 2.4, x0 + 6.5, x0 + 10.6].map((x, i) => ({
        x,
        w: 2.7,
        top: 4.8,
        point: 0.7,
        back: shop("#22201e", "#ffd8a4", 1.35, 4.8, 96 + i),
        deep: 0.6,
      })),
      white,
    );
    pierce(
      m,
      [x0, x1],
      [6, 9.4],
      [x0 + 2, x0 + 5, x0 + 8, x0 + 11].map((x) =>
        pierceWindow(x, 0.8, 6.7, 8.3, 1),
      ),
      white,
    );
    for (const x of [x0 + 0.3, x0 + 4.45, x0 + 8.55, x1 - 0.4]) {
      const trunk: Vec[] = [
        [x, 0, 0.14],
        [x + 0.05, 2.4, 0.16],
        [x - 0.05, 4.4, 0.16],
      ];
      m.bar(trunk, 0.2, white, 6, 0.13);
      for (const [u, v] of [
        [-0.95, 7.6],
        [-0.4, 8.2],
        [0.35, 8.3],
        [0.95, 7.4],
      ])
        m.bar(
          [
            [x - 0.05, 4.3, 0.16],
            [x + u * 0.45, 5.9, 0.16],
            [x + u, v, 0.14],
          ],
          0.11,
          white,
          5,
          0.04,
        );
    }
    m.box([(x0 + x1) / 2, 9.4, -0.1], [x1 - x0, 0.26, 0.6], white);
    body(m, [x0, l], 9.4, 5, white, -0.3);
    // Red horseshoe arches edged with lace, then a plain pale house.
    const [y0, y1] = [l - 36, l - 22.5];
    const brick = paint("#a9302a", 0.6);
    pierce(
      m,
      [y0, y1],
      [-0.4, 6],
      [y0 + 2.4, y0 + 6.7, y0 + 11].map((x, i) => ({
        x,
        w: 2.6,
        top: 4.9,
        point: 0.45,
        back: shop("#2a1512", "#ffc07c", 1.3, 4.9, 99 + i),
        deep: 0.7,
        rim: [
          weave("#f3ece0", "#a9302a", 0.24, 0.6),
          0.55,
          0.08,
        ] as Arch["rim"],
        reveal: brick,
      })),
      pale,
    );
    for (const x of [y0 + 4.55, y0 + 8.85])
      m.box([x, 2.6, 0.12], [1.3, 0.75, 0.14], brick);
    // Upper rooms stand out over the footway as one white slab.
    m.box([(y0 + y1) / 2, 6.6, 0.4], [y1 - y0, 3, 2.8], pale);
    m.box([(y0 + y1) / 2, 9.6, 0], [y1 - y0 + 0.4, 0.24, 3.8], mould);
    for (const k of [0.2, 0.5, 0.8])
      panel(
        m,
        y0 + (y1 - y0) * k - 0.5,
        y0 + (y1 - y0) * k + 0.5,
        7.4,
        8.8,
        1.82,
        blueGlass,
      );
    pierce(m, [l - 39.6, y0], [-0.4, DECK + 1.2], [], pale);
  });
  s.on(BEND, FIRST, () => {
    pierce(m, [0, at(118.4)], [-0.4, 6.8], [], grey, 0.1);
  });
  const x0 = l - 22.5;
  s.sign(LAST, BEND, l - 5.4, 3.42, "the noodle house", {
    high: 0.46,
    color: "#ffffff",
    out: -0.68,
  });
  s.sign(LAST, BEND, x0 + 6.5, 5.3, "BRUNCH & CAKE", {
    high: 0.34,
    color: "#c99a3a",
    out: 0.1,
  });
  for (const x of [l - 36 + 4.55, l - 36 + 8.85])
    s.sign(LAST, BEND, x, 2.97, "قرطبة", {
      high: 0.42,
      color: "#fff2e2",
      out: 0.22,
    });
}
