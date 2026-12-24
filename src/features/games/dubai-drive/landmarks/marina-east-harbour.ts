// Behind the hotel of the mall: The Atlantic, Orra Harbour, Moon Tower and the
// white tower beside them that maps still call Dolce Vita.
import { louvres, metal, paint } from "./coat";
import type { Point } from "./kit";
import {
  BLUE,
  blank,
  CLEAR,
  curtain,
  curved,
  evenly,
  frame,
  House,
  hoarding,
  loggia,
  shops,
  slats,
  windows,
} from "./marina-east-kit";
import { PLANS } from "./marina-east-plans";
import type { Place, Slab } from "./marina-west-kit";

/** The Atlantic: a round white tower, stacks of green panes, a stepped top. */
function atlantic(p: Place) {
  const white = "#e6e7e3";
  const skin = paint(white, 0.18);
  const F = 3.45;
  const h = new House(p, PLANS.atlantic, F, skin);
  const foot = 9.2;
  const top = foot + F * 18;
  h.body(
    -2,
    foot,
    curtain("#2f3335", "#39464a", { pane: 2.2, band: 0.08 })(40, 4.6),
    skin,
    0.6,
  );
  h.belt(4.4, 5.2, 1.2, paint("#3a3d3f")).belt(
    foot - 0.5,
    foot + 0.9,
    1.4,
    CLEAR,
  );
  const loop = evenly(h.path(0, 0), 38);
  const slab: Slab = { out: 1.5, edge: skin, rail: CLEAR, thick: 0.55 };
  const rooms = loggia(white, {
    band: 0.12,
    inside: "#5a635f",
    pane: 4.4,
    pier: 0.05,
  });
  const green = curtain(white, "#1f6a55", { band: 0.3, pane: 1.8, pier: 0.2 });
  // Balconies curve round three sides; green windows climb between them.
  for (const [i, j, look, s] of [
    [0, 4, green, undefined],
    [4, 13, rooms, slab],
    [13, 16, green, undefined],
    [16, 26, rooms, slab],
    [26, 29, green, undefined],
    [29, 38, rooms, slab],
  ] as const)
    curved(p, loop.slice(i, j + 1), foot, top, F, look, s);
  h.m.plate({ y: top - 0.6, p: p.ring(h.ring) }, paint("#c4c2ba"));
  const scale = (k: number): Point[] =>
    h.ring.map(([x, z]) => [78.6 + (x - 78.6) * k, -65.8 + (z + 65.8) * k]);
  const crown = new House(p, scale(0.9), F, skin);
  crown.wrap(
    top,
    top + F * 2,
    curtain(white, "#1f6a55", { band: 0.24, pane: 2.2 }),
  );
  crown.belt(top + F * 2, top + F * 2 + 1.4, 0.8, skin);
  const lid = new House(p, scale(0.42), F, skin);
  lid.body(top + F * 2, top + F * 2 + 3.4, louvres("#d9dad6", 1.4, 0.4), skin);
  const low = new House(p, PLANS.atlanticLow, 4.6, skin);
  low.body(
    -2,
    8.6,
    curtain("#3a3d3f", "#39464a", { pane: 2.2, band: 0.1 })(20, 4.6),
    skin,
  );
  low.belt(8.2, 9.6, 0.4, skin);
  h.on(10, (m) => {
    // Outside stair from the promenade to the terrace.
    for (let i = 0; i < 9; i++)
      m.box([-4 + i * 0.9, 0, 3], [0.9, 0.55 * (i + 1), 2.4], skin);
  });
}

/** Orra Harbour: zigzag balconies on blue glass and a row of raking ribs. */
function harbour(p: Place) {
  const cream = "#d9cdb4";
  const skin = paint(cream, 0.16);
  const F = 3.35;
  const navy = curtain("#2f4d74", "#1f4a8c", { band: 0.05, pane: 1.4 });
  const slab: Slab = { out: 1.7, edge: skin, rail: BLUE, thick: 0.45 };
  const kinds = {
    g: { look: navy },
    e: { look: navy, out: 0.8 },
    b: {
      look: loggia("#2c4468", { band: 0.1, inside: "#253648", pane: 4 }),
      slab,
    },
    c: {
      look: loggia("#2c4468", { band: 0.1, inside: "#253648", pane: 4 }),
      slab: { ...slab, out: 0.7, swell: 2 },
    },
  };
  const base = new House(p, PLANS.harbour, 4.4, skin);
  base.body(-2, 9, navy(40, 4.4), paint("#cfc3a8"), 0.8);
  base.belt(8.6, 9.6, 1.2, skin).belt(4.2, 4.7, 1.1, skin);
  const ring: Point[] = [
    [157, -146],
    [142.9, -133.2],
    [164.5, -110.5],
    [184.4, -124.5],
  ];
  const foot = 9.6;
  const top = foot + F * 18;
  const h = new House(p, ring, F, skin, kinds);
  h.walls(["e4 b8 e5", "e3 c12 e4 b9", "b8 e4 b8", "c14 e5 c14"], foot, top);
  h.body(top, top + 2, navy(30, 2), skin);
  // Glass screens stand up over the roof; the tallest carries the name.
  const glass = curtain("#3f62a0", "#2450a0", { band: 0.05, pane: 1.4 })(20, 3);
  h.on(3, (m, l) => {
    m.box([-l / 2 + 7, top + 1, 0.5], [14, 8, 0.4], glass);
    m.box([-l / 2 + 7, top - 2.6, 0.8], [14, 3.4, 0.4], paint("#d9d4c6", 0.2));
  });
  h.on(0, (m, l) =>
    m.sheet(
      1,
      1,
      (u, v) => [-l / 2 + u * l, top + 1 + v * (4 + 4 * (1 - u)), 0.5],
      glass,
    ),
  );
  h.on(1, (m, l) =>
    m.sheet(
      1,
      1,
      (u, v) => [-l / 2 + u * 8, top + 1 + v * (4 + 3 * (1 - u)), 0.6],
      glass,
    ),
  );
  h.on(2, (m) => m.box([0, top, -10], [9, 6, 9], skin));
  h.sign(3, -10, top + 5, "ORRA HARBOUR", 1.5, "#f0eee6", true, 0.9);
  const wing: Point[] = [
    [145.4, -130.7],
    [124.1, -106.7],
    [135.8, -96.4],
    [157.1, -120.4],
  ];
  const w = new House(p, wing, F, skin, kinds);
  const high = foot + F * 9;
  w.walls(
    ["b5 g1 b5 g1 b5 g1 b5 g1 b5", "c8 g2", "b5 g1 b5 g1 b5 g1 b5 g1 b5", "g1"],
    foot,
    high,
  );
  w.body(high, high + 2.6, navy(30, 2.6), undefined, -1.6);
  w.on(0, (m, l) => {
    for (let i = 0; i < 5; i++) {
      const x = -l / 2 + 2.2 + (i * (l - 4)) / 4.4;
      // Ribs lean back from the promenade and end above the roof.
      m.bar(
        [
          [x, 5, 6],
          [x, foot + 3, 3.2],
          [x, high - 6, 2],
          [x, high + 7.5, 1.2],
        ],
        0.55,
        skin,
        4,
        0.4,
      );
      m.fine = true;
      if (i < 4)
        slats(m, [x + 1, x + 6], high + 2.2, [-0.4, 2], 0.5, paint("#7a4a34"));
      m.fine = false;
    }
    m.box([0, high, -8], [10, 5, 7], skin);
  });
}

/** Moon Tower: ochre walls, dark glass in rust-red frames, violet edge light. */
function moon(p: Place) {
  const ochre = "#d8ae66";
  const rust = "#8f4a33";
  const skin = paint(ochre, 0.2);
  const red = paint(rust, 0.2);
  const F = 3.45;
  const slab: Slab = {
    out: 1.1,
    edge: paint("#d9d4c8"),
    rail: CLEAR,
    thick: 0.3,
  };
  const h = new House(p, PLANS.moon, F, skin, {
    p: { look: blank(ochre) },
    k: {
      look: curtain("#1f2e33", "#2c4a50", { band: 0.05, pane: 1.3 }),
      out: 0.5,
    },
    w: { look: windows(ochre, "#26363a", 5, 0.38, 0.24) },
    b: { look: loggia("#cfc3a4", { band: 0.12, inside: "#57503f" }), slab },
  });
  const foot = 9;
  const top = foot + F * 24;
  h.wrap(0, foot, windows(ochre, "#3a3d3c", 4, 0.16, 0.16), null);
  h.walls(
    [
      "b5 w3",
      "p1",
      "p3 b5 k4 b5 p3",
      "w6 k4 p4",
      "b4 k7 b4",
      "b1 k6 b5",
      "p1",
      "b5 k3 b5",
      "p1",
    ],
    foot,
    top,
  );
  h.body(top, top + 1, skin);
  const rusty = (
    k: number,
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    open = false,
  ) =>
    h.on(k, (m, l) => {
      const [a, b] = [-l / 2 + x0 * l, -l / 2 + x1 * l];
      frame(m, [a, b], [y0, y1], 1.1, 2, red, -0.4);
      m.box([(a + b) / 2, y0, 0.8], [b - a, 1.1, 2.4], red);
      if (open) {
        m.box([(a + b) / 2, y1 - 1.1, -6], [b - a, 1.1, 12], red);
        for (const x of [a + 0.5, b - 0.5])
          m.box([x, top, -11.5], [1.1, y1 - top, 1.1], red);
      }
    });
  const mid = foot + F * 15;
  rusty(4, 0.02, 0.98, mid + F, top + 8.5, true);
  rusty(4, 0.02, 0.98, foot, mid);
  rusty(5, 0.05, 1, foot + F * 9, top + 5, true);
  rusty(5, 0.05, 1, foot + 2, foot + F * 8);
  rusty(3, 0.44, 0.74, foot, top + 8.5);
  rusty(2, 0.3, 0.7, foot + F * 4, top + 6, true);
  h.on(3, (m, l) => {
    // Violet light along the frame of the dark strip.
    const violet = paint("#6a3cff", 1);
    for (const t of [0.43, 0.75])
      m.box([-l / 2 + t * l, foot, 1.7], [0.12, top - foot + 6, 0.12], violet);
  });
  const base = new House(p, PLANS.moonBase, 4.5, skin);
  base.body(-1.6, 4.4, shops("#4a4038", 4.4), paint("#c9b48c"));
  base.belt(4.2, 5, 1.6, red).belt(8.6, 9.6, 0.2, skin);
  const terrace: Point[] = [
    [139.6, -3.3],
    [151.1, 4.2],
    [137.7, 22.7],
    [147.8, 29.9],
    [160, 13],
    [173.8, -2.5],
    [167.4, 3.9],
    [150.1, -8.6],
  ];
  const t = new House(p, terrace, 4.3, paint("#c98f4a", 0.2));
  t.body(
    4.6,
    12.4,
    windows("#c98f4a", "#4a3d2c", 5, 0.4, 0.3)(40, 4.3),
    paint("#a9894f"),
  );
  t.belt(12, 13, 0.3, paint("#c98f4a"));
  h.sign(5, 0, 6.4, "MOON TOWER", 0.8, "#f4ead2", true, 0.6);
}

/** White tower with blue square windows and dark panels; name uncertain. */
function dolce(p: Place) {
  const white = "#dcdedb";
  const skin = paint(white, 0.14);
  const slate = "#5b6068";
  const F = 3.4;
  const slab: Slab = { out: 1.2, edge: paint("#8f9498"), rail: CLEAR };
  const h = new House(p, PLANS.dolce, F, skin, {
    w: { look: windows(white, "#254f78", 2.3, 0.3, 0.34) },
    p: { look: blank(white) },
    k: { look: curtain(slate, "#2a3a48", { band: 0.12, pane: 1.4 }), out: 0.3 },
    b: { look: loggia(slate, { band: 0.12, inside: "#2c3034" }), slab },
    l: {
      look: loggia(white, { band: 0.12, inside: "#4c5358" }),
      slab: { ...slab, edge: skin },
    },
  });
  const foot = 5;
  const step = foot + F * 9;
  const top = foot + F * 25;
  h.body(0, foot, shops(white, foot));
  h.walls(
    ["l3 w4 l3", "w6 p1 w5 l4 w6", "k6 l4 k2", "w5 l4 p1 l4 w5 k2"],
    foot,
    step,
    null,
  );
  h.walls(
    ["b3 k4 b3", "k9 b2 w9 k2", "k3 b4 w4", "w5 k1 b5 k1 p5 k1"],
    step,
    top,
  );
  h.body(top, top + 2.4, paint(slate, 0.1)).belt(
    top + 2.2,
    top + 3,
    0.5,
    paint("#4a4e54"),
  );
  h.on(1, (m) => m.box([2, top + 2.4, -10], [24, 3.6, 12], paint("#6b6864")));
  const deck: Point[] = [
    [243, -57.5],
    [229.2, -69.3],
    [205, -91.5],
    [201, -86],
    [214.8, -53.6],
    [228.5, -41.8],
  ];
  const b = new House(p, deck, 3.7, skin);
  b.body(
    -1,
    14,
    curtain(white, "#3f6a72", { band: 0.44, pane: 2 })(40, 3.7),
    paint("#b9bcb4"),
  );
  b.belt(13.6, 15, 0.2, CLEAR);
}

/** Cooling plant and service buildings by the road: sand and grey boxes. */
function plant(p: Place) {
  const sand = paint("#d5bd94", 0.12);
  const grey = paint("#c9c4b8", 0.12);
  const a = new House(p, PLANS.mallAnnex, 5, sand);
  a.body(
    -1,
    22,
    windows("#d5bd94", "#7a6a50", 3, 0.2, 0.72)(60, 14),
    paint("#b9ac92"),
  );
  a.belt(21.2, 22.8, 0.5, sand).belt(4.8, 5.4, 0.2, sand);
  // White vaulted roof over the northern half.
  a.on(7, (m, l) => {
    m.sheet(
      8,
      1,
      (u, v) => [
        -l / 2 + 6 + v * (l - 14),
        22.6 + Math.sin(u * Math.PI) * 4,
        -3 - u * 30,
      ],
      metal("#e6e8e8", 0.2),
    );
    m.box([0, 6, 0.3], [l * 0.6, 6, 0.3], louvres("#7a6a50", 4, 0.4));
  });
  // Tall panes between plain piers, towards the water and the bridge.
  const pane = curtain("#cfd2cf", "#22303a", { pane: 1.8, band: 0.05 });
  a.on(8, (m, l) => {
    for (const x of [-l / 3.2, 0, l / 3.2])
      m.box([x, 2, 0.05], [4.2, 17.6, 0.3], pane(4.2, 4.4));
  });
  a.on(7, (m, l) => {
    for (let i = 0; i < 5; i++)
      m.box([l / 2 - 5 - i * 6.4, 2, 0.05], [3.6, 17.6, 0.3], pane(3.6, 4.4));
  });
  const b = new House(p, PLANS.plant, 5, grey);
  b.body(-1, 11, grey).belt(10.6, 11.6, 0.3, sand);
  b.on(5, (m, l) => {
    m.box([0, 0, 0.2], [6, 5, 0.3], louvres("#8f8a80", 3, 0.3));
    for (const x of [-l / 3, l / 3])
      m.box([x, 5, 0.1], [8, 3.4, 0.2], louvres("#a9a294", 3, 0.3));
  });
  b.on(3, (m) => {
    for (let i = 0; i < 4; i++)
      m.box(
        [-12 + i * 8, 11, -10],
        [6, 3, 7],
        louvres("#b9b9b4", 1.5, 0.35),
        0,
      );
  });
}

export function harbours(p: Place) {
  // Site of Marina Cove, begun in 2026.
  hoarding(
    p,
    [
      [279.6, 72.8],
      [282.8, 73.2],
      [329.9, 20.8],
      [334.7, 12.8],
      [333.9, -0.9],
      [330.6, -9.8],
      [317.8, -21.6],
      [289.6, -44.5],
      [280.1, -43.3],
      [225.5, 14.3],
      [222.8, 22.0],
    ],
    "#27407c",
  );
  atlantic(p);
  harbour(p);
  moon(p);
  dolce(p);
  plant(p);
}
