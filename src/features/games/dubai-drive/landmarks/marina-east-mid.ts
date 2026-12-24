// Al Majara, Marina Mansions, La Riviera, West Avenue, the two Silverene
// towers, Crowne Plaza and Marina Plaza, on both sides of the road bridge.
import { louvres, metal, paint, weave } from "./coat";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  BLUE,
  blank,
  CLEAR,
  curtain,
  curved,
  DARK,
  door,
  evenly,
  House,
  hoarding,
  loggia,
  STEEL,
  shops,
  slats,
  TEAL,
  WARM,
  windows,
} from "./marina-east-kit";
import { PLANS } from "./marina-east-plans";
import type { Place, Slab } from "./marina-west-kit";

const SAND = "#d3bf9f";

/** Al Majara: green glass in sand frames, small balconies, thin flat roofs. */
function majara(p: Place) {
  const skin = paint(SAND, 0.14);
  const roof = paint("#6f665a", 0.1);
  const F = 3.35;
  const slab = {
    out: 1.2,
    edge: skin,
    rail: "solid" as const,
    high: 0.6,
    thick: 0.35,
  };
  const long: Slab = { out: 1.3, edge: skin, rail: TEAL };
  const kinds = {
    p: { look: blank(SAND) },
    g: { look: curtain(SAND, "#2f7a72", { band: 0.2, pane: 1.5 }) },
    f: {
      look: curtain(SAND, "#2f7a72", { band: 0.14, pane: 1.5, pier: 0.1 }),
      out: 0.5,
    },
    b: { look: curtain("#b9a88c", "#2a5f5a", { band: 0.14, pane: 1.5 }), slab },
    l: {
      look: loggia(SAND, { band: 0.1, inside: "#4c5f58", pane: 6 }),
      slab: long,
    },
    s: {
      look: loggia(SAND, {
        band: 0.26,
        inside: "#6a5e4c",
        pane: 5,
        pier: 0.08,
        depth: 1.8,
      }),
    },
    v: { look: windows(SAND, "#2a4f4c", 4, 0.3, 0.74) },
  };
  const eaves = (h: House, y: number, out: number, high = 3) => {
    h.body(
      y,
      y + high,
      curtain("#a99a80", "#2f6a66", { band: 0.1 })(40, high),
      roof,
      -1.6,
    );
    h.belt(y + high, y + high + 0.5, out, roof);
  };
  const m1 = new House(p, PLANS.majara1, F, skin, kinds);
  m1.body(0, 5, windows(SAND, "#7a7264", 5, 0.4, 0.7)(40, 5));
  m1.walls(
    [
      "p1 g5 b3 f4 b3 g5 p1",
      "p2 f6 b3 f7 b3 f7 b3 f6 p2",
      "p1 g8 p1",
      "p1",
      "p1 f5 b3 g3 b3 f5 p1",
      "p2 f6 b3 f7 b3 f7 b3 f6 p2",
      "p1 g8 p1",
      "p1",
    ],
    5,
    5 + F * 30,
  );
  eaves(m1, 5 + F * 30, 1.8);
  const m2 = new House(p, PLANS.majara2, F, skin, kinds);
  m2.body(0, 5, windows(SAND, "#7a7264", 5, 0.4, 0.7)(40, 5));
  m2.walls(
    [
      "p1 g6 b3 f5 b3 g6 p1",
      "p2 f6 b3 f7 b3 f6 p2",
      "p1 g8 p1",
      "p1 f5 b3 g5 p1",
      "p1",
      "p1 g5 b3 f5 p1",
      "p2 f6 b3 f7 b3 f7 b3 p2",
    ],
    5,
    5 + F * 33,
  );
  eaves(m2, 5 + F * 33, 1.8);
  for (const h of [m1, m2])
    h.on(1, (m, l) => {
      // The stair core stands above the roof beside the open terrace.
      const y = h === m1 ? 5 + F * 30 : 5 + F * 33;
      m.box([-l / 2 + 3, y, -4], [6, 5.6, 8], skin);
    });
  // Three lower blocks between the towers and the water.
  const m3 = new House(p, PLANS.majara3, F, skin, kinds);
  const y3 = 5 + F * 9;
  m3.body(0, 5, windows(SAND, "#4c5f58", 5, 0.2, 0.3)(40, 5));
  m3.walls(
    ["g8 p1 g8 p1", "g4 l12 p2 l14 g5", "p1 g8 p1 g8", "p8 s22 p9 v2 p1"],
    5,
    y3,
  );
  eaves(m3, y3, 1.6);
  m3.on(3, (m, l) => {
    m.box([l / 2 - 5, 0, 0.5], [9, y3 + 4, 3], skin);
    m.box([-l / 2 + 5, 0, 0.5], [9, y3 + 1.4, 3], skin);
  });
  const m4 = new House(p, PLANS.majara4, F, skin, kinds);
  m4.body(0, 5, curtain(SAND, "#3a5f5a", { pane: 2, band: 0.1 })(40, 5));
  m4.walls(
    ["p1 g8 p1 g8", "g5 l14 p2 l14 g6", "g8 p1 g8 p1", "p7 l12 p3 l12 p7"],
    5,
    y3,
  );
  eaves(m4, y3, 1.6);
  m4.on(3, (m, l) => m.box([l / 2 - 5, 0, 0.4], [10, y3 + 4.4, 2], skin));
  m4.sign(3, 14, y3 + 1.6, "NURAN", 1.6, "#a5762f", false, 1.7);
  const m5 = new House(p, PLANS.majara5, F, skin, kinds);
  const y5 = 5 + F * 7;
  m5.body(0, 5, curtain(SAND, "#3a5f5a", { pane: 2, band: 0.1 })(40, 5));
  m5.walls(
    ["b5 p3 l24 p5 b6", "f5 b3 f5 b3", "p1", "g5 l14 p2", "p1 g6 p1 b6"],
    5,
    y5,
  );
  eaves(m5, y5, 1.6);
  m5.on(0, (m, l) =>
    m.box([l / 2 - 14, 5, 0.6], [0.7, y5 - 5, 1.6], paint("#8a5f3c", 0.1)),
  );
  const hut = new House(p, PLANS.majaraHut, 4, skin);
  hut
    .body(0, 4.4, windows(SAND, "#4c5f58", 5, 0.3, 0.4)(20, 4.4))
    .belt(4.2, 4.8, 0.8, roof);
}

/** Marina Mansions, 136 m: a bowed front of tan balconies, white open wings. */
function mansions(p: Place) {
  const tan = "#cba97c";
  const skin = paint(tan, 0.14);
  const white = paint("#e9e8e2", 0.3);
  const F = 3.9;
  const slab: Slab = { out: 1.1, edge: skin, rail: TEAL, thick: 0.9 };
  const h = new House(p, PLANS.mansions, F, skin, {
    w: { look: windows(tan, "#3f7a80", 3, 0.42, 0.44) },
    p: { look: blank(tan) },
    b: {
      look: loggia(tan, { band: 0.1, inside: "#5f4c36" }),
      slab: { ...slab, out: 0.9, swell: 0.4 },
    },
  });
  const foot = 12;
  const top = foot + F * 29;
  const base = new House(p, PLANS.mansionsBase, 5, skin, {
    p: { look: blank("#c2a37c") },
    s: { look: windows("#c2a37c", "#5b4a3a", 4.4, 0.3, 0.3) },
  });
  base.body(-1, 4.6, windows("#c2a37c", "#5b4a3a", 4.4, 0.24, 0.3)(60, 4.6));
  base
    .body(4.6, 9.8, paint("#cdb089", 0.14))
    .belt(4.4, 5, 0.3, paint("#8f4a34"));
  base.belt(9.4, 10.2, 0.25, paint("#8f4a34"));
  h.wrap(9, foot, blank(tan), null);
  curved(
    p,
    evenly(h.path(6, 3), 12),
    foot,
    top,
    F,
    loggia(tan, { band: 0.1, inside: "#5f4c36", pane: 15, pier: 0.05 }),
    slab,
  );
  h.wall(3, "w4 b5 w4 b5 w4", foot, top)
    .wall(4, "w4 b7 w3 b7 w4", foot, top)
    .wall(5, "w4 b5 w4 b5 w4", foot, top);
  h.m.plate({ y: top - 0.6, p: p.ring(h.ring) }, paint("#b9b3a6"));
  h.belt(top, top + 1.4, 0.5);
  h.on(4, (m) => {
    const z = -30.6;
    // Core between two pairs of white wings that rise towards the corners.
    m.box([0, top, z + 1], [3.4, 10, 4], white);
    for (const s of [-1, 1]) {
      for (const y of [0, 2.2])
        m.sheet(
          1,
          1,
          (u, v) => [
            s * (2 + u * 17),
            top + 2.4 + y + u * 5.4,
            z - 2 + v * (12 + u * 4),
          ],
          white,
        );
      m.bar(
        [
          [s * 2.4, top, z + 1],
          [s * 2.4, top + 6, z + 1],
        ],
        0.5,
        white,
        4,
      );
      m.bar(
        [
          [s * 12, top, z + 5],
          [s * 12, top + 6.6, z + 5],
        ],
        0.5,
        white,
        4,
      );
    }
    m.box([0, top, -14], [16, 5, 12], skin);
  });
  base
    .sign(4, 0, 7.6, "MARINA", 1, "#6a4a30", false)
    .sign(4, 0, 6.2, "MANSIONS", 1, "#6a4a30", false);
  base.sign(6, 0, 7, "MARINA MANSIONS", 1, "#6a4a30", false);
  new House(p, PLANS.mansionsHut, 4, skin).body(0, 4, skin, skin);
}

/** La Riviera: white tiles, corner windows, pergola frames on the roof. */
function riviera(p: Place) {
  const white = "#e8e8e4";
  const skin = paint(white, 0.16);
  const F = 3.2;
  const slab = { out: 1.1, edge: skin, rail: STEEL };
  const h = new House(p, PLANS.riviera, F, skin, {
    p: { look: blank(white) },
    w: { look: windows(white, "#2f5f58", 3.2, 0.42, 0.62) },
    c: { look: windows(white, "#23484a", 4, 0.4, 0.06) },
    b: { look: loggia(white, { band: 0.1, inside: "#4c5350" }), slab },
    n: {
      look: loggia("#b9b8b2", { band: 0.1, inside: "#4c5350" }),
      out: -0.9,
      slab,
    },
    g: { look: curtain("#3c4a4a", "#1f3f42", { band: 0.16, pane: 1.5 }) },
  });
  const foot = 8;
  const top = foot + F * 35;
  h.body(0, foot, windows("#77706a", "#33302e", 4.4, 0.16, 0.3)(60, foot));
  h.walls(
    [
      "b4 g8 b4",
      "c3 w6",
      "w1",
      "w4 b5 w4",
      "p1",
      "b5 w4 c3",
      "c3 p3 w3 p3 c4",
      "c1",
      "n5 w5",
      "w1",
      "w5 b4 w5 b4 w5 b4",
    ],
    foot,
    top,
  );
  h.body(top, top + 1, skin);
  for (const [k, x, y, w] of [
    [6, -3, 5.4, 8],
    [10, 8, 2.4, 9],
    [0, 0, 5, 10],
  ])
    h.on(k, (m) => {
      m.box(
        [x, top, -4.6],
        [w, y, 8],
        windows(white, "#2f5f58", 3, 0.4, 0.5)(w, F),
      );
      const t = top + y;
      for (const [a, z] of [
        [-w / 2, 0],
        [w / 2, 0],
        [-w / 2, -8],
        [w / 2, -8],
      ])
        m.box([x + a, t - 0.4, z], [0.6, 5, 0.6], skin);
      for (const z of [0, -8]) m.box([x, t + 4.2, z], [w + 1, 0.6, 0.6], skin);
      for (const a of [-1, 1])
        m.box([x + (a * w) / 2, t + 4.2, -4], [0.6, 0.6, 8.6], skin);
      slats(
        m,
        [x - w / 2, x + w / 2],
        t + 4.3,
        [-7.6, -0.4],
        0.8,
        paint("#b9a48c"),
      );
    });
  h.on(6, (m) => {
    door(m, 0, 9, 5, DARK, 6);
    m.box([0, 5.6, 6], [16, 1, 0.8], skin);
    for (const x of [-7.4, 7.4]) m.box([x, 0, 6], [0.9, 5.8, 0.9], skin);
  });
  h.sign(6, 0, 7.1, "LA RIVIERA TOWER", 0.9, "#e7e2d6", true, 0.4);
  const low = new House(p, PLANS.rivieraHut, 4, paint("#c9a98a", 0.2));
  low.body(0, 5, shops("#c9a98a", 5)).belt(4.6, 5.4, 0.4);
}

/** West Avenue: cream frames that zigzag up the front, blue glass corners. */
function avenue(p: Place) {
  const cream = "#e7ddc6";
  const skin = paint(cream, 0.16);
  const F = 3.2;
  // The shops lie beside the tower; the tower itself comes down to the street.
  const beside: Point[] = [
    [-82.7, 413.6],
    [-47.6, 444.2],
    [-24.8, 416.6],
    [-57.1, 384.1],
  ];
  const b = new House(p, beside, 5, skin);
  b.body(-1, 4.6, shops(cream, 4.6))
    .body(4.6, 15.4, skin)
    .belt(4.4, 5, 0.4)
    .belt(15, 16, 0.2);
  for (const k of [0, 1, 2])
    b.on(k, (m, l) => {
      const n = Math.floor((l - 4) / 3.5);
      const step = (l - 3) / n;
      for (let i = 0; i < n; i++) {
        const x = -l / 2 + 1.5 + (i + 0.5) * step;
        for (const y of [6, 10.6])
          m.sheet(
            1,
            1,
            (u, v) => [x - 0.95 + u * 1.9, y + v * 3.4, 0.05],
            weave("#a5764c", "#3a2a1f", 0.75, 0.5),
            [1.9, 3.4],
          );
      }
    });
  b.sign(1, 6, 14.75, "WEST AVENUE", 0.95, "#5c4a36", true).sign(
    2,
    0,
    14.5,
    "SELECT GROUP",
    0.8,
    "#5c4a36",
    true,
  );
  b.shopfront(0, 4.6, cream, ["#c9202c", "#2f7f4f", "#e6e2d6", "#7a2f5f"]);
  const slab = { out: 1.4, edge: skin, rail: BLUE };
  const h = new House(p, PLANS.avenue, F, skin, {
    p: { look: blank(cream) },
    g: { look: windows(cream, "#23456e", 2.2, 0.12, 0.1) },
    k: {
      look: curtain("#2a3550", "#1f3a66", { band: 0.1, pane: 1.2 }),
      out: -0.6,
    },
    b: { look: loggia(cream, { band: 0.12, inside: "#4a5058" }), slab },
    s: {
      look: loggia(cream, {
        band: 0.12,
        inside: "#5f5644",
        pane: 5,
        pier: 0.12,
        depth: 1.8,
      }),
      rail: BLUE,
    },
  });
  const foot = 4;
  const top = foot + F * 34;
  h.body(-1, foot, windows(cream, "#3a3f42", 3.4, 0.1, 0.3)(36, foot));
  h.walls(
    [
      "g3 s5 s5 s5 s5 g3",
      "g4 b8 k2 b8 g3",
      "g3 s5 s5 s5 s5 g3",
      "g4 b8 k2 b8 g3",
    ],
    foot,
    top,
  );
  h.body(top, top + 2.2, skin, undefined, 0);
  for (const k of [1, 3])
    h.on(k, (m, l) => {
      m.fine = true;
      // White frames join two floors at a time, left and right in turn.
      for (let i = 1; i < 33; i++) {
        const s = i % 4 < 2 ? -1 : 1;
        const y = foot + F * i;
        const w = l * 0.33;
        const x = s * l * (i % 2 ? 0.27 : 0.2);
        m.box([x, y - 0.35, 1.5], [w, 0.5, 0.35], skin);
        m.box([x - (s * w) / 2, y - 0.35, 1.5], [0.4, F, 0.35], skin);
      }
      m.fine = false;
      door(m, -l / 2 + 7, 9, 4, skin, 6);
    });
}

/** Silverene: blue glass folded along a slanting slit, balconies between. */
function silverene(p: Place) {
  const F = 3.6;
  const white = paint("#e1e3e2", 0.16);
  const blue = "#1f4f8c";
  for (const [ring, floors, corners, slit] of [
    // Heights of the crown at each corner, in the order of the outline, and
    // for both narrow ends where the slit starts and how far it leans.
    [
      PLANS.silverA,
      35,
      [141, 137, 146, 153],
      { 1: [0.15, -0.57], 3: [-0.05, 0.5] },
    ],
    [
      PLANS.silverB,
      27,
      [121.3, 111, 106, 112],
      { 1: [-0.15, 1.15], 3: [0.15, -1.15] },
    ],
  ] as const) {
    const roof = 5 + F * floors;
    const h = new House(p, ring, F, white, {
      g: { look: curtain("#3a5f8a", blue, { band: 0.06, pane: 1.5 }) },
      b: {
        look: loggia("#4a5560", {
          band: 0.1,
          inside: "#26333c",
          pane: 5.6,
          pier: 0.03,
        }),
        out: -0.3,
        slab: { out: 1.8, edge: white, rail: CLEAR, thick: 0.75 },
      },
    });
    const glass = curtain("#3a5f8a", blue, { band: 0.06, pane: 1.5 })(24, F);
    const gap = 5 + F * Math.round(floors * 0.42);
    for (const k of [0, 2]) {
      h.wall(k, "g4 b30 g3", 5, gap, {}).wall(k, "g4 b30 g3", gap + F, roof);
      h.wall(k, "g1", 0, 5);
      h.on(k, (m, l) =>
        m.box([0, gap, -0.8], [l - 4, F, 1.4], louvres("#4a4f52", 1.4, 0.5)),
      );
    }
    for (const k of [1, 3] as const)
      h.on(k, (m, l) => {
        const top = roof + 6;
        // Two panes of glass meet along the slit; the left one leans out.
        const [at, by] = slit[k];
        const cut = (v: number) =>
          l * Math.min(Math.max(at + by * v, -0.49), 0.49);
        m.sheet(
          1,
          16,
          (u, v) => [-l / 2 + u * (cut(v) + l / 2), v * top, 0.1 + u * 1.5],
          glass,
        );
        m.sheet(
          1,
          16,
          (u, v) => [l / 2 - u * (l / 2 - cut(v)), v * top, 0.1],
          glass,
        );
        m.sheet(1, 16, (u, v) => [cut(v), v * top, 0.1 + u * 1.5], DARK);
        m.fine = true;
        for (let i = 1; i < floors; i += 3) {
          const y = 5 + F * i;
          m.box([cut(y / top) + 0.9, y - 0.3, 0.7], [1.8, 0.6, 1.2], DARK);
        }
        m.fine = false;
      });
    // Crown: glass walls cut on a slant over the balconies, open in the middle.
    const local = p.ring([...ring]);
    const m = p.m;
    for (let k = 0; k < 4; k++) {
      const [a, b] = [local[k], local[(k + 1) % 4]];
      const [ha, hb] = [corners[k], corners[(k + 1) % 4]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n: Point = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      const o = k % 2 ? 0.3 : 1.7;
      m.sheet(
        1,
        1,
        (u, v) => [
          a[0] + (b[0] - a[0]) * u + n[0] * o,
          roof + 0.4 + v * (ha + (hb - ha) * u - roof),
          a[1] + (b[1] - a[1]) * u + n[1] * o,
        ],
        glass,
      );
    }
    const lid = (k: number, t: number): [number, number, number] => {
      const c = [0, 1].map((j) => local.reduce((s, q) => s + q[j] / 4, 0));
      return [
        local[k][0] + (c[0] - local[k][0]) * t,
        corners[k] - 0.2,
        local[k][1] + (c[1] - local[k][1]) * t,
      ];
    };
    for (let k = 0; k < 4; k++) {
      const [a, b, c, d] = [
        lid(k, 0),
        lid((k + 1) % 4, 0),
        lid((k + 1) % 4, 0.45),
        lid(k, 0.45),
      ];
      m.sheet(
        1,
        1,
        (u, v) =>
          [0, 1, 2].map(
            (j) =>
              (a[j] * (1 - u) + b[j] * u) * (1 - v) +
              (d[j] * (1 - u) + c[j] * u) * v,
          ) as [number, number, number],
        glass,
      );
    }
    h.m.plate({ y: roof, p: local }, paint("#8f9498"));
  }
  // Podium with a supermarket: sand stone with thin random slits.
  const stone = paint("#d6c7a8", 0.3);
  const base: Point[] = [
    [-152, 331],
    [-128, 361],
    [-107, 361],
    [-81, 334],
    [-100, 314],
    [-121, 324],
  ];
  const b = new House(p, base, 4, stone);
  b.body(-1, 10.6, stone, paint("#b9ac92"));
  b.belt(10.4, 11, 0, stone);
  for (const k of [0, 1, 2])
    b.on(k, (m, l) => {
      for (let i = 0; i < l / 3; i++) {
        const x = ((i * 7.31) % (l - 4)) - l / 2 + 2;
        m.box([x, 1.8 + ((i * 2.77) % 7), 0.02], [2.4, 0.3, 0.08], DARK);
      }
    });
  b.sign(2, -4, 8.6, "CARREFOUR", 1.1, "#2850b0", true).sign(
    2,
    -4,
    7.2,
    "MARKET",
    0.8,
    "#c9202c",
    true,
  );
  b.on(1, (m) => m.box([0, 6.6, 0.1], [12, 2.6, 0.2], paint("#5f9fb8", 0.5)));
  // Low restaurants on the promenade between the towers; outline estimated.
  const row: Point[] = [
    [-180, 284],
    [-157, 300],
    [-146, 292],
    [-128, 294],
    [-131, 263],
    [-172, 272],
  ];
  const r = new House(p, row, 4.4, white);
  r.body(
    -2,
    4.6,
    curtain("#4a4d50", "#4c5a5c", { pane: 2, band: 0.06 })(40, 4.6),
    paint("#c9c2b4"),
  );
  r.belt(4.3, 6.2, 0.7, paint("#26282b", 0.2));
}

/** Crowne Plaza: two offset slabs of blue glass over white lattice boxes. */
function crowne(p: Place) {
  const slate = "#5a606a";
  const skin = paint(slate, 0.1);
  const pale = paint("#d9dbdb", 0.14);
  const white = paint("#eceded", 0.3);
  const F = 3.35;
  const h = new House(p, PLANS.crowne, F, skin, {
    p: { look: blank(slate) },
    g: {
      look: curtain("#4a5a7a", "#2a4a86", { band: 0.05, pane: 1.4 }),
      out: 0.7,
    },
    c: { look: blank("#d9dbdb") },
    d: { look: windows(slate, "#28303a", 3, 0.6, 0.8) },
  });
  const foot = 21;
  const top = foot + F * 22;
  h.body(
    0,
    foot,
    curtain("#3f454c", "#2c3a48", { pane: 1.8, band: 0.05 })(40, 5),
  );
  h.walls(
    [
      "p5 d2 p5",
      "p2 g30 p2",
      "p5 d2 p5",
      "p4 c6",
      "c1",
      "c1",
      "p5 d2 p5",
      "p2 g30 p2",
      "p5 d2 p5",
      "c1",
      "c1",
      "p4 c6",
    ],
    foot,
    top,
  );
  h.body(top, top + 3.4, skin);
  const lace = (
    m: Parameters<typeof panel>[0],
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    z: number,
  ) =>
    m.sheet(
      1,
      1,
      (u, v) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z],
      weave("#e9ebea", "#6f7478", 1.5, 0.3),
      [x1 - x0, y1 - y0],
    );
  // Glass bays with balconies in the upper corners of the water side.
  h.on(1, (m, l) => {
    m.fine = true;
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const y = top - 5 - i * F * 1.15;
        m.box([s * l * 0.3, y, 0.9], [7.4, F * 0.8, 0.5], DARK);
        m.box([s * l * 0.3, y, 1.3], [7.4, 1, 0.08], CLEAR);
        m.box(
          [s * l * (i % 2 ? 0.36 : 0.26), y, 1.3],
          [1.8, F * 0.8, 0.12],
          pale,
        );
      }
    m.fine = false;
  });
  // White framed boxes hang under both slabs, pierced screens beside glass.
  for (const k of [1, 7])
    h.on(k, (m, l) => {
      m.box([0, 5.6, 3.4], [l + 3, 13.6, 7.4], white);
      const s = k === 1 ? 1 : -1;
      lace(m, -l / 2 - 0.4, l / 2 + 0.4, 7, 17.8, 7.16);
      const x = s * (k === 1 ? 2 : -1.4);
      panel(
        m,
        x - 8,
        x + 8,
        7,
        17.8,
        7.24,
        windows("#33383f", "#22303e", 2.2, 0.14, 0.3)(16, 3.6),
      );
      m.box([0, 19.2, 3], [l * 0.3, 2, 4], white);
    });
  h.sign(1, 0, top + 1.6, "CROWNE PLAZA", 1.5, "#dfe3e8", true, 0.9);
  h.sign(7, 0, top + 1.6, "CROWNE PLAZA", 1.5, "#dfe3e8", true, 0.9);
  // Ballroom block with a leaning lattice tower at its end.
  const hall: Point[] = [
    [-43.6, 274.5],
    [-37.5, 291.2],
    [-17, 282.6],
    [-23.6, 266],
  ];
  const b = new House(p, hall, 5, white);
  b.body(
    -1,
    18,
    windows("#3a4048", "#2a3440", 2.4, 0.1, 0.34)(20, 5),
    paint("#c9ccca"),
  ).belt(17.4, 18.8, 0.4, white);
  b.on(2, (m, l) => {
    for (const s of [-1, 1])
      m.sheet(
        1,
        1,
        (u, v) => [-l / 2 + u * l, v * 25, s > 0 ? 3.6 - v * 2 : -3 + v * 1.4],
        weave("#e9ebea", "#6f7478", 1.5, 0.3),
        [l, 25],
      );
    for (const x of [-l / 2, l / 2])
      m.sheet(
        1,
        1,
        (u, v) => [x, v * 25, -3 + v * 1.4 + u * (6.6 - v * 3.4)],
        white,
      );
    m.box([0, 24.9, 0], [l, 0.4, 3.4], white);
  });
  b.on(1, (m, l) => {
    m.box([0, 4.6, 4], [l + 6, 1, 9], DARK);
    m.box([0, 4.5, 6], [l + 2, 0.1, 0.6], WARM);
  });
  b.sign(2, 0, 9, "CROWNE PLAZA", 0.7, "#6a2f58", true, 3.4);
  // Low white shops towards the promenade.
  const shore: Point[] = [
    [-84, 272],
    [-50, 259],
    [-26, 264],
    [-28, 258.5],
    [-52, 253.6],
    [-86, 262],
  ];
  new House(p, shore, 5, white).body(
    -2,
    5,
    curtain("#e2e3e1", "#3a4650", { pane: 4, band: 0.1, pier: 0.1 })(30, 5),
    white,
  );
}

/** Marina Plaza: 28 office floors behind tan piers, patterned metal car park. */
function plaza(p: Place) {
  const tan = "#c0986a";
  const skin = paint(tan, 0.16);
  const F = 4.15;
  const h = new House(p, PLANS.plaza, F, skin);
  const foot = 14;
  const top = foot + F * 28;
  const glass = curtain("#4a4f54", "#28303a", {
    band: 0.12,
    pane: 1.7,
    pier: 0.05,
  });
  h.body(0, foot, windows(tan, "#28303a", 5.2, 0.05, 0.4, 0.8)(60, foot));
  h.wrap(foot, top, glass);
  for (const k of [0, 2])
    h.on(k, (m, l) => {
      // Piers run from the street to a plain beam under the roof.
      const n = 13;
      const [x0, x1] =
        k === 0 ? [-l / 2 + 1, l / 2 - 13] : [-l / 2 + 13, l / 2 - 1];
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n;
        m.box([x, 0, 0.6], [2, top + 2, 1.4], skin);
      }
      m.box([(x0 + x1) / 2, top, 0.4], [x1 - x0 + 2, 3.6, 1.6], skin);
      const at = k === 0 ? l / 2 - 1 : -l / 2 + 1;
      m.box([at, 0, 0.6], [2.2, top + 3.6, 1.6], skin);
    });
  // Water end: two tall blades of blue glass with white fins, set apart.
  h.on(1, (m, l) => {
    for (const s of [-1, 1]) {
      m.box(
        [s * l * 0.24, 0, 1.6],
        [l * 0.42, top + 9, 3.4],
        curtain("#b9c4cc", "#2a4668", { pane: 1.5, band: 0.1 })(1.5, F),
      );
      m.box(
        [s * l * 0.24, top + 3, 1.6],
        [l * 0.43, 6.6, 3.6],
        curtain("#dfe8ea", "#8fb4bd", { pane: 1.2, band: 0.04 })(1.2, 6.6),
      );
    }
    m.box([0, 0, 0.4], [l * 0.06, top + 4, 0.8], paint("#23282e"));
  });
  h.on(3, (m, l) => {
    for (const s of [-1, 1])
      m.box(
        [s * l * 0.24, foot, 0.8],
        [l * 0.42, top - foot + 5, 1.6],
        curtain("#b9c4cc", "#2f3d4e", { pane: 1.5, band: 0.1 })(1.5, F),
      );
  });
  h.body(top, top + 4, skin, undefined, -3);
  h.sign(2, 0, top + 5.4, "EMAAR", 4, "#4a4540", false, -2);
  h.sign(0, 0, top + 5.4, "EMAAR", 4, "#4a4540", false, -2);
  // Car park: slats on one half, star-patterned panels on the other.
  const park: Point[] = [
    [13.9, 310.9],
    [49.2, 336.1],
    [76, 299],
    [40, 273],
  ];
  const b = new House(p, park, 4, skin);
  const deck = 27;
  b.body(-1, 5, shops("#d3b48a", 5)).body(
    5,
    deck - 5,
    louvres("#8f8a82", 3, 0.95, 0.12),
    paint("#8f8c86"),
  );
  const lace = weave("#8d9092", "#33363a", 1.1, 0.22);
  const grid = weave("#9aa0a2", "#22262a", 0.5, 0.22);
  for (const [k, a, b0] of [
    [0, 0.45, 1],
    [1, 0, 1],
    [2, 0, 0.5],
  ])
    b.on(k, (m, l) => {
      m.sheet(
        1,
        1,
        (u, v) => [-l / 2 + (a + (b0 - a) * u) * l, 3.6 + v * (deck - 3.6), 1],
        lace,
        [(b0 - a) * l, deck - 3.6],
      );
      m.sheet(
        1,
        1,
        (u, v) => [
          -l / 2 + (a + (b0 - a) * u) * l,
          3.6 + v * (deck - 3.6),
          0.8,
        ],
        grid,
        [(b0 - a) * l, deck - 3.6],
      );
    });
  b.on(1, (m, l) => {
    for (const x of [-l / 2, l / 2])
      m.box([x, 3, 0.9], [0.6, deck - 2.6, 0.6], metal("#d9dcdc"));
  });
  b.sign(0, 9, deck - 4, "MARINA PLAZA", 1.4, "#e9ebea", true, 1.25);
  b.on(0, (m, l) => door(m, -l / 2 + 8, 10, 4.6, skin, 5));
}

export function middle(p: Place) {
  // Site of Rove Home, with only its pit so far.
  hoarding(
    p,
    [
      [-66.6, 339.1],
      [-78.8, 355.3],
      [-11.4, 417.4],
      [29.0, 372.2],
      [26.2, 361.1],
      [-8.5, 331.7],
      [-28.3, 324.8],
      [-48.5, 328.0],
    ],
    "#27407c",
  );
  majara(p);
  mansions(p);
  riviera(p);
  avenue(p);
}
export function bend(p: Place) {
  silverene(p);
  crowne(p);
  plaza(p);
}
