// The southern tip of Dubai Marina: Marina First, Panoramic, Al Husn, Pearl
// Marina and Studio One. KG Tower and the hotels beside it are in kg-corner.ts.
import { finned, louvres, metal, paint, panels, turned } from "./coat";
import type { Point } from "./kit";
import {
  blank,
  CLEAR,
  curtain,
  DARK,
  door,
  frame,
  House,
  loggia,
  STEEL,
  shops,
  windows,
} from "./marina-east-kit";
import { PLANS } from "./marina-east-plans";
import { type Place, same } from "./marina-west-kit";

/**
 * Marina First, seven floors over shops: silver panels, bowed bands of blue
 * glass between two uprights and deep balconies at the corners, after a street
 * picture of the project owner. Walls: 0 bridge, 1 street, 2 neighbour, 3 canal.
 */
function marinaFirst(p: Place) {
  const grey = "#babec2";
  const F = 3.55;
  const cladding = panels(grey, 1.25, F / 4, 0, 0.35);
  const trim = paint(grey, 0.2);
  const blue = "#2f6a92";
  const h = new House(p, PLANS.marinaFirst, F, trim, {
    p: { look: same(cladding) },
    g: { look: curtain(grey, blue, { pane: 1.15, band: 0.3 }), bow: 0.55 },
    b: {
      look: loggia(grey, { band: 0.06, inside: "#6d7072", depth: 2 }),
      slab: {
        out: 0.7,
        edge: trim,
        rail: CLEAR,
        high: 0.6,
        thick: 0.85,
        from: 0,
      },
    },
    w: { look: windows(grey, blue, 1.3, 0.62, 0.06, 0.12) },
    s: { look: windows(grey, "#3a3f45", 1.1, 0.12, 0.5, 0.6) },
  });
  const top = 4.4 + F * 7;
  h.body(0, 4.4, paint("#b4b7ba", 0.2));
  h.wall(0, "s2 p1 w1 p1 g4 b4 p1 w1 p1 g3", 4.4, top)
    .wall(1, "b2.8 p1.8 w1.3 p1.5 g5.8 p1.6 w1.3 p2.6 b4.4", 4.4, top)
    .wall(2, "g3 p1 w1 p1 b4 g4 p1 w1 p1 s2", 4.4, top)
    .wall(3, "b3 g12 b4", 4.4, top);
  h.body(top, top + 1.6, cladding);
  // Uprights on both sides of the glass run up over the parapet.
  h.on(1, (m) => {
    for (const x of [-4.4, 1.7])
      m.box([x, 4.4, 0.2], [0.45, top - 1.9, 0.5], trim);
    // Marble steps along the shops.
    m.box([0, -0.6, 1.1], [23, 0.86, 2.2], paint("#8f918f", 0.35));
    m.box([0, -0.6, 1.5], [23.6, 0.72, 3], paint("#7f817f", 0.35));
  });
  // The parapet climbs to a point over the corner between bridge and canal.
  h.on(0, (m, l) =>
    m.box([-l / 2 + 3.4, top, -1.2], [6.8, 3.4, 2.4], cladding),
  ).on(3, (m, l) => m.box([l / 2 - 5, top, -1.2], [10, 3.4, 2.4], cladding));
  const black = "#17181b";
  h.shopfront(1, 4.4, grey, ["", black, "", black, ""]);
  // The last board hangs before the balcony over it.
  h.on(1, (m) => m.box([8.6, 3.1, 0.84], [3.9, 1.05, 0.2], paint(black, 0.55)));
  h.sign(1, -4.3, 3.67, "PINK PEARL", 0.42, "#f4f4f2", true, 0.3);
  h.sign(1, 4.3, 3.67, "HAIR CUT", 0.42, "#f4f4f2", true, 0.3);
  h.sign(1, 8.6, 3.62, "COLLINEAR", 0.42, "#d9c08c", true, 1);
  h.shopfront(3, 4.4, grey, ["#d9d4cc", "#b5452f", "#ece9e2", "#2f6fa8"]);
  const low = new House(p, PLANS.barLow, 3.6, paint("#e4e0d6"));
  low.body(0, 4.6, shops("#e4e0d6", 4.6)).belt(4.3, 5, 0.3);
  new House(p, PLANS.barHut, 3.2, paint("#d8d2c4")).body(
    0,
    3.4,
    paint("#d8d2c4"),
  );
}

/** Panoramic: green glass under a white lattice, a lantern on the front. */
function panoramic(p: Place) {
  const F = 3.55;
  const pale = paint("#dfe3df", 0.14);
  const h = new House(p, PLANS.panoramic, F, pale, {
    g: { look: curtain("#2f7a5c", "#1f6b4e", { pane: 1.6, band: 0.05 }) },
    b: {
      look: loggia("#cfd6d2", { inside: "#1c4a3a", band: 0.1 }),
      rail: CLEAR,
    },
    f: { look: () => louvres("#d9dcd9", 1.6, 0.4) },
  });
  const top = 4.2 + F * 8;
  h.body(0, 4.2, shops("#8c8f8c", 4.2)).walls(
    ["g1", "g10 f1 g8 f1 g10", "g1", "g1", "b1", "g1"],
    4.2,
    top + 1.8,
  );
  const rods = metal("#e3e8e4", 0.1);
  for (const k of [0, 1, 2])
    h.on(k, (m, l) => {
      const n = Math.max(2, Math.round(l / 5.4));
      const w = l / n;
      for (let i = 0; i < n; i++)
        for (let y = 5; y < top - 3; y += 6.4)
          for (const s of [-1, 1]) {
            if (k === 1 && Math.abs(-l / 2 + (i + 0.5) * w) < 5) continue;
            const x = -l / 2 + (i + 0.5) * w;
            m.bar(
              [
                [x - (s * w) / 2, y, 0.45],
                [x + (s * w) / 2, Math.min(y + 6.4, top + 1.6), 0.45],
              ],
              0.09,
              rods,
              4,
            );
          }
    });
  // A white drum with a sunshade like a wheel sits over the entrance.
  h.on(1, (m, l) => {
    const z = -3.4;
    turned(
      m,
      [0, top + 1, z],
      [
        [3.4, 0],
        [3.4, 4.6],
        [3.7, 4.7],
        [0.2, 5.4],
      ],
      pale,
      20,
    );
    m.fine = true;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      m.bar(
        [
          [Math.cos(a) * 3.4, top + 5.6, z + Math.sin(a) * 3.4],
          [Math.cos(a) * 6, top + 6, z + Math.sin(a) * 6],
        ],
        0.09,
        pale,
        4,
      );
    }
    m.fine = false;
    door(m, 0, 5, 3.4, pale);
    m.box([0, 3.7, 0.2], [Math.min(l, 12), 0.7, 0.3], paint("#d8d8d2", 0.5));
  });
  h.sign(1, 0, 4.05, "PANORAMIC", 0.5, "#46504b", false, 0.4);
  // Restaurant beside it, cream with dark windows; its outline is not mapped.
  const cafe: Point[] = [
    [-1162, 895],
    [-1141, 901],
    [-1136, 884],
    [-1157, 878],
  ];
  new House(p, cafe, 3.4, paint("#e6d9b8", 0.2))
    .body(0, 7, windows("#e6d9b8", "#33413f", 4, 0.4, 0.55)(8, 3.5))
    .belt(6.6, 7.4, 0.25);
}

/** Al Husn Marina: silver panels, waves of balconies, round windows. */
function husn(p: Place) {
  const silver = "#c5c7ca";
  const skin = paint(silver, 0.14);
  const F = 3.5;
  const h = new House(p, PLANS.husn, F, skin, {
    p: { look: blank(silver) },
    r: { look: windows("#dcc3b0", "#5a5550", 3.4, 0.5, 0.72) },
    b: { look: loggia(silver, { band: 0.3 }), rail: STEEL },
    d: { look: loggia(silver, { band: 0.06, inside: "#3c3b38", depth: 2.4 }) },
    g: { look: windows(silver, "#2f5a80", 3, 0.3, 0.2) },
  });
  const top = 4.6 + F * 7;
  h.body(0, 4.6, shops(silver, 4.6));
  h.wall(0, "r26 p5", 4.6, top)
    .wall(1, "p1 b8 p1 d22", 4.6, top)
    .wall(2, "p5 r20 p5", 4.6, top)
    .wall(3, "d22 p1 b8 p1", 4.6, top);
  h.body(top, top + 1.5, skin);
  h.on(1, (m, l) => m.box([-l / 2 + 5, top, -4.9], [10, 4.4, 10], skin));
  // The balconies swing in and out, each floor half a wave from the next.
  for (const k of [1, 3])
    h.on(k, (m, l) => {
      const [x0, x1] =
        k === 1 ? [-l / 2 + 10.2, l / 2] : [-l / 2, l / 2 - 10.2];
      m.fine = true;
      for (let i = 0; i < 7; i++) {
        const y = 4.6 + F * i;
        const path: Point[] = Array.from({ length: 17 }, (_, j) => {
          const t = j / 16;
          return [
            x0 + (x1 - x0) * t,
            1.6 + Math.sin(t * Math.PI * 4 + i * 0.9) * 1.3,
          ];
        });
        m.sheet(
          16,
          1,
          (u, v) => {
            const [x, z] = path[Math.round(u * 16)];
            return [x, y - 0.25 + v * 1.35, z];
          },
          skin,
        );
        m.sheet(
          16,
          1,
          (u, v) => {
            const [x, z] = path[Math.round(u * 16)];
            return [x, y - 0.25, z * v];
          },
          skin,
        );
      }
      m.fine = false;
    });
  // Portholes up the corner tower and beside the door.
  const eye = metal("#3b6f9a");
  const eyes = (k: number, x: number, ys: number[], r = 1.05) =>
    h.on(k, (m) => {
      for (const y of ys) {
        const at = m;
        at.sheet(
          16,
          1,
          (u, v) => {
            const a = u * Math.PI * 2;
            return [x + Math.cos(a) * r * v, y + Math.sin(a) * r * v, 0.06];
          },
          eye,
        );
      }
    });
  const side = 17.25 - 2.6;
  eyes(0, side, [8.6, 12.1, 15.6, 19.1, 22.6, 26.1, 30.6]);
  eyes(1, 2, [3], 1.1);
  h.on(1, (m) => {
    door(m, 7, 7, 3.8, skin, 4.4);
  });
  h.sign(1, 7, 4.3, "AL HUSN MARINA", 0.6, "#6f7378", false, 4.5);
}

/** Pearl Marina: grey with blue glass bays and pointed fins on the roof. */
function pearl(p: Place) {
  const grey = "#b7bdc2";
  const skin = paint(grey, 0.14);
  const F = 3.35;
  const h = new House(p, PLANS.pearl, F, skin, {
    p: { look: blank(grey) },
    w: { look: windows(grey, "#33414e", 5, 0.4, 0.42) },
    g: {
      look: curtain("#2b55a0", "#2350a8", { pane: 1.3, band: 0.06 }),
      out: 0.9,
    },
    b: {
      look: loggia(grey, { band: 0.12 }),
      slab: { out: 1.3, swell: 0.7, edge: skin, rail: CLEAR },
    },
  });
  const top = 4.8 + F * 7;
  h.body(0, 4.8, shops("#7a2f22", 4.8));
  h.wall(1, "w5 g3 p1 b7 p1 g3 w5", 4.8, top)
    .wall(3, "w5 g3 p1 b7 p1 g3 w5", 4.8, top)
    .wall(0, "p2 w5 b5 w5 g3 w5 b5 w5 p2", 4.8, top)
    .wall(2, "p2 w5 b5 w5 g3 w5 b5 w5 p2", 4.8, top);
  h.body(top, top + 1.4, skin);
  for (const k of [1, 3])
    h.on(k, (m) => {
      for (const [x, s] of [
        [-4.6, 1],
        [0, 1],
        [4.6, -1],
      ])
        m.sheet(
          1,
          1,
          (u, v) => [x + s * 0.2, top + v * (1.4 + u * 3.6), -3 + u * 4.4],
          skin,
        );
      for (const x of [-6.6, 6.6])
        for (let y = 4.8 + F * 3; y <= top; y += F)
          m.box([x, y - 0.3, 1.1], [3.6, 0.35, 0.5], DARK);
    });
  // The restaurant opens to the hedges and palms of the promenade.
  h.shopfront(3, 4.8, "#7a2f22", ["#7a2f22", "#7a2f22"]);
  h.sign(3, -4, 4, "THE MARKET", 0.8, "#fff0c8", true, 0.35);
}

/**
 * Studio One: a white frame, blue glass corners and three stacks of balconies
 * on the narrow fronts; the side to the DEC Towers is mostly blank. Walls:
 * 0 First Collection, 1 Sheikh Zayed Road, 2 DEC Towers, 3 Al Seba Street.
 */
function studioOne(p: Place) {
  const white = "#e6e5e1";
  const skin = paint(white, 0.14);
  const F = 3.25;
  const slab = { out: 1.3, edge: skin, rail: CLEAR };
  const h = new House(p, PLANS.studioOne, F, skin, {
    p: { look: blank(white) },
    g: { look: windows(white, "#1f4f8e", 1.6, 0.2, 0.08) },
    b: { look: loggia(white, { band: 0.1 }), slab },
    w: { look: windows(white, "#2b4a6e", 3.4, 0.36, 0.5) },
    r: { look: loggia(white, { band: 0.12 }), rail: CLEAR },
  });
  const foot = 6;
  const top = foot + F * 30;
  h.body(0, foot, curtain("#8a8d8f", "#3b4a55", { pane: 2.4 })(20, 3));
  h.walls(
    [
      "p1 w3 r4 w3 r4 w3 r4 w3 r4 w3 p1",
      "p1 g3 b4 b4 b4 g3 p1",
      "p5 b20 g4 p13",
      "p1 g3 b4 b4 b4 g3 p1",
    ],
    foot,
    top,
  );
  for (const k of [1, 3])
    h.on(k, (m, l) => {
      frame(m, [-l / 2, l / 2], [foot, top + 5.5], 1.1, 1.7, skin, -0.4);
      m.box(
        [0, top, 0],
        [l - 2, 4, 0.3],
        finned("#c9cbcb", "#55585a", 2.4, 0.5),
      );
      // White fins part the three stacks.
      for (const x of [-0.1, 0.1])
        m.box([x * l, foot, 0.8], [0.5, top - foot, 1.6], skin);
    });
  for (const k of [0, 2])
    h.on(k, (m, l) => m.box([0, top - 1, -0.3], [l, 6.5, 0.6], skin));
  // Shops of the same scheme on Al Seba Street; place read off one picture.
  const row: Point[] = [
    [-1089, 940],
    [-1096, 964],
    [-1055, 976],
    [-1048, 952],
  ];
  const grey = paint("#8f8f8d", 0.12);
  const shop = new House(p, row, 4.2, grey, {
    p: { look: blank("#8f8f8d") },
    g: { look: curtain("#d5d5d2", "#4a5a66", { pane: 2.6, band: 0.05 }) },
  });
  shop.walls(["p1", "p1", "p1", "p2 g8 p1 g8 p1 g8 p1 g8 p2"], -2, 9);
  shop.belt(9, 10.2, 0.05, CLEAR);
  // Letters on the blank side, close to the corner of Al Seba Street.
  shop.sign(2, 7, 6.8, "SELECT GROUP", 0.9, "#eceae6", true);
  shop.sign(2, 7, 5, "STUDIO ONE", 0.9, "#eceae6", true);
}

export function tip(p: Place) {
  marinaFirst(p);
  panoramic(p);
  husn(p);
  pearl(p);
  studioOne(p);
}
