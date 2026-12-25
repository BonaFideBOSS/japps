// Around the roundabout of Al Seba Street: Stella Maris, Orra Marina, Zumurud,
// Westside Marina, Jannah Place, Marina Pearl, Marina Living.
import { louvres, paint } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import {
  blank,
  CLEAR,
  curtain,
  door,
  frame,
  House,
  loggia,
  shops,
  slats,
  TEAL,
  windows,
} from "./marina-east-kit";
import { PLANS } from "./marina-east-plans";
import type { Place } from "./marina-west-kit";

/** Row of low houses behind Orra Marina, rounded ribs between them. */
function orraRow(p: Place) {
  const skin = paint("#dcdddb", 0.14);
  const row: Point[] = [
    [-662.1, 769.5],
    [-698.3, 812.2],
    [-689.9, 819.3],
    [-653.7, 776.6],
  ];
  const grey = "#b4b6b8";
  const low = new House(p, row, 3.5, paint(grey, 0.14), {
    l: {
      look: loggia(grey, { band: 0.12, inside: "#33424a", depth: 1.4 }),
      rail: TEAL,
    },
    d: { look: curtain("#5a5f63", "#2f4650", { pane: 1.6 }) },
  });
  low.body(-2, 4.6, shops("#c8c9c8", 4.6), skin);
  low.walls(["l5 l5 l5 d4 l5 l5 l5 l5", "l1", "l1", "l1"], 4.6, 11.6);
  low.on(0, (g2, l) => {
    // Rounded ribs between the houses.
    const step = (l - 1) / 8;
    for (let i = 0; i <= 8; i++) {
      const x = -l / 2 + 0.5 + i * step;
      g2.box([x, 4.6, 0.7], [0.8, 7.4, 2], paint(grey, 0.14));
      g2.bar(
        [
          [x, 12, 1.6],
          [x, 12.8, 0.6],
          [x, 13, -1.2],
        ],
        0.5,
        paint(grey, 0.14),
        5,
      );
    }
    g2.box([0, 4.4, 1.6], [l + 1, 0.8, 3.4], skin);
  });
}

/** Jannah Place: two offset blocks, ribbons of blue glass, slanted corners. */
function jannahPlace(p: Place) {
  const white = "#e3e2de";
  const skin = paint(white, 0.14);
  const F = 3.25;
  const h = new House(p, PLANS.jannahPlace, F, skin, {
    g: { look: curtain(white, "#1f6286", { band: 0.24, pane: 1.5 }), out: 0.4 },
    c: {
      look: loggia(white, { band: 0.12, inside: "#3c4a52" }),
      slab: { out: 1.3, edge: skin, rail: TEAL, thick: 0.6 },
    },
    k: { look: curtain("#20364e", "#1c3c5c", { band: 0.08, pane: 1.4 }) },
    w: { look: windows(white, "#2a4a5e", 3.6, 0.3, 0.42) },
    p: { look: blank(white) },
  });
  const foot = 4;
  const top = foot + F * 7;
  h.body(0, foot, windows("#d9d7d1", "#6c6a66", 5, 0.2, 0.5)(30, foot));
  const end = "c3 g16 c3";
  h.walls(
    [
      "w9 k5",
      end,
      "k4 w16 k4",
      "k1",
      "k1",
      "k1",
      "w12 k5",
      end,
      "k5 w12",
      "k1",
      "k1",
      "k1",
    ],
    foot,
    top,
  );
  h.body(top, top + 1, skin);
  for (const k of [1, 7])
    h.on(k, (m, l) => {
      const n = 10;
      const roof = new Faces();
      const path = Array.from({ length: n + 1 }, (_, i): Point => {
        const t = i / n;
        return [-l / 2 - 1 + (l + 2) * t, 1.2 + Math.sin(t * Math.PI) * 1.4];
      });
      roof.slab(path, top + 2, top + 2.8, true).into(m, skin);
      m.box([0, top, -1.4], [l - 3, 2.2, 1], louvres("#c9c9c4", 1.2, 0.4));
    });
  for (const k of [0, 8, 2, 6])
    h.on(k, (m, l) =>
      slats(m, [-l / 2 + 1, l / 2 - 1], top + 2.2, [-3, 1], 1, skin),
    );
  h.on(8, (m) => door(m, -2, 6, 3.4, skin, 5));
  h.sign(8, -2, 4.3, "JANNAH PLACE", 0.6, "#4a4038", false, 5.1);
}

/** Marina Living: black slabs between stone fins on a base of dark slats. */
function living(p: Place) {
  const stone = "#8f8a83";
  const skin = paint(stone, 0.12);
  const F = 3.05;
  const black = paint("#2e3032");
  const slab = { out: 1.3, edge: black, rail: CLEAR, thick: 0.45 };
  const base = new House(p, PLANS.livingBase, 4.6, skin, {
    p: { look: blank(stone) },
    k: { look: () => louvres("#33363a", 1.6, 0.35, 0.2) },
    g: { look: curtain("#33373b", "#3f5a68", { pane: 1.8, band: 0.08 }) },
  });
  const deck = 14.4;
  base.body(
    -1,
    4.6,
    curtain("#3a3836", "#4c4a45", { pane: 2.4, band: 0.04 })(40, 4.6),
    skin,
  );
  base.walls(
    [
      "k5 p1 k5",
      "p5 k6 p2 k6 p5",
      "",
      "",
      "p2 k3 p11 k5 p2 k12 p2 g8 p6",
      "p8 g4 k8 p2 k8",
      "k8 p2 k10 p2 g8 p12",
    ],
    4.6,
    deck,
  );
  base
    .belt(deck - 0.2, deck + 1.2, 0, CLEAR)
    .belt(9.2, 9.8, 0.2)
    .belt(deck - 0.7, deck, 0.15);
  base
    .sign(6, 23, 11.4, "MARINA", 1, "#2a2a2a", false)
    .sign(6, 23, 10, "LIVING", 1, "#2a2a2a", false);
  base
    .sign(4, -23, 11.4, "MARINA", 1, "#2a2a2a", false)
    .sign(4, -23, 10, "LIVING", 1, "#2a2a2a", false);
  base.on(5, (m) => door(m, 4, 14, 4, black, 3));
  const h = new House(p, PLANS.living, F, skin, {
    p: { look: blank(stone), out: 0.8 },
    s: { look: windows(stone, "#22262a", 3.4, 0.2, 0.86), out: 0.8 },
    g: { look: curtain("#3a4654", "#2a4a70", { band: 0.14, pane: 1.3 }) },
    b: { look: loggia("#34373a", { band: 0.14, inside: "#55504a" }), slab },
    d: {
      look: loggia("#2e3032", { band: 0.14, inside: "#1f2224", depth: 2.6 }),
      slab: { ...slab, out: 0.4 },
    },
  });
  const top = deck + F * 19;
  h.walls(
    [
      "g1",
      "g3 b6 d5 d5 p8 g3 b6",
      "b5 p1 b9 p1 b4",
      "b4 g5 b8 b8 b6 p1 s6",
      "p1 b12 p1",
      "p1",
    ],
    deck,
    top,
  );
  h.body(top, top + 0.8, black);
  // Stone fins carry open frames above the roof.
  for (const k of [2, 4])
    h.on(k, (m, l) => {
      const [x0, x1] = k === 2 ? [-l / 2 + 5, l / 2 - 4] : [-l / 2, l / 2];
      frame(m, [x0, x1], [top, top + 6], 0.8, 0.8, skin, -8);
    });
  h.on(3, (m, l) =>
    slats(m, [-l / 2 + 10, l / 2 - 10], top + 3, [-7, 0.6], 1, black),
  );
}

/** Service block at the foot of the bridge beside Orra Marina. */
function hut(p: Place) {
  const grey = paint("#c4c5c4", 0.14);
  new House(p, PLANS.orraHut, 4, grey)
    .body(-2, 5, windows("#c4c5c4", "#4a5054", 4, 0.5, 0.5)(20, 5), grey)
    .belt(4.7, 5.8, 0.15);
}

export function round(p: Place) {
  hut(p);
  orraRow(p);
  jannahPlace(p);
  living(p);
}
