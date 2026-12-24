// Both sides of Al Seba Street at the southern end: DEC Towers, Al Sheebani,
// Jannah, Signature, Marina Star, The Belvedere, The Zen, Trident Waterfront.
import { louvres, metal, paint, turned } from "./coat";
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
  slats,
  TEAL,
  windows,
} from "./marina-east-kit";
import { PLANS } from "./marina-east-plans";
import type { Place } from "./marina-west-kit";

/** DEC Towers: twin white slabs over a long curved block with shops. */
function dec(p: Place) {
  const white = "#e4e2da";
  const skin = paint(white, 0.14);
  const front = paint("#8d8f90", 0.12);
  const F = 3.3;
  const slab = { out: 1.2, edge: front, rail: CLEAR };
  const kinds = {
    p: { look: blank(white) },
    g: { look: windows(white, "#2f6f86", 2.4, 0.2, 0.18) },
    b: { look: loggia(white, { band: 0.1, inside: "#6d655a" }), slab },
    w: { look: windows(white, "#2c4a58", 2.6, 0.36, 0.42) },
    s: { look: loggia("#a8a9a8", { band: 0.3, pane: 2, inside: "#4a4c4d" }) },
    c: {
      look: loggia(white, { band: 0.1, inside: "#6d655a" }),
      slab: { out: 1.2, edge: skin, rail: CLEAR },
    },
  };
  for (const [ring, floors] of [
    [PLANS.dec1, 21],
    [PLANS.dec2, 26],
  ] as const) {
    const h = new House(p, ring, F, skin, kinds);
    const foot = 5;
    const top = foot + F * floors;
    const long = "c4 w5 s2 w5 c4 w5 s2 w5 c4 w5 s2 w5 c4";
    h.body(0, foot, shops(white, foot));
    h.walls([long, "g3 b5 b5 g3", long, "g3 b5 b5 g3"], foot, top);
    h.body(top, top + 1.1, skin);
    // Plant room behind slats under an open frame.
    h.on(1, (m) => {
      m.box([0, top, -22], [13, 4.6, 26], louvres("#a9aba9", 2, 0.35));
      frame(m, [-8, 8], [top, top + 5.8], 0.9, -5, skin, -6);
      frame(m, [-8, 8], [top, top + 5.8], 0.9, -38, skin, -39);
      m.box([0, top + 5, -22], [16, 0.8, 33], skin);
    });
  }
  const b = new House(p, PLANS.decBase, 3.5, skin, {
    p: { look: blank(white) },
    w: { look: windows(white, "#27557c", 4.2, 0.42, 0.55) },
    l: {
      look: loggia(white, { band: 0.12, pane: 6.2, pier: 0.12, depth: 1.1 }),
      rail: metal("#4e7fa0"),
    },
  });
  const street = "w2 l3 w2 l3 w2 l3";
  b.body(0, 4.8, shops(white, 4.8)).walls(
    [
      "w2 l3 w2",
      street,
      "w1",
      "w1",
      "w1",
      "w1",
      "w1",
      "w1",
      "w1",
      "w1",
      street,
      "w1",
      "w1",
      "w2 l3 w2 l3",
      street,
      "w2 l3 w2",
      street,
      street,
    ],
    4.8,
    18.8,
  );
  b.body(18.8, 19.9, skin);
  const boards = ["#8fae3c", "#2f8f8a", "#e9e6df", "#3d5fa0", "#d9b23a"];
  for (const k of [0, 16, 17]) b.shopfront(k, 4.8, white, boards);
  b.on(13, (m) => door(m, 0, 8, 4, TEAL, 5));
  b.sign(13, 0, 8, "DEC TOWERS", 1.1, "#8a6d3a", false, 0.5);
}

/** Al Sheebani Building: white rounded balconies and strips of green glass. */
function sheebani(p: Place) {
  const white = "#e9e6dc";
  const skin = paint(white, 0.14);
  const F = 3.35;
  const slab = {
    out: 1.4,
    swell: 0.6,
    edge: skin,
    rail: "solid" as const,
    high: 0.6,
  };
  const h = new House(p, PLANS.sheebani, F, skin, {
    p: { look: blank(white) },
    b: { look: loggia("#cdb48c", { band: 0.08, inside: "#5a5348" }), slab },
    g: { look: curtain(white, "#3a6b66", { band: 0.24 }) },
  });
  const top = 4.6 + F * 7;
  h.body(0, 4.6, shops(white, 4.6));
  const side = "g3 p1 b5 p1 b5 p1 b5 p1 b5 p1 g3";
  h.walls([side, "b7 g6 b9 g1", side, "b6 g3 b6", "g1"], 4.6, top);
  h.body(top, top + 1.3, skin);
  h.shopfront(1, 4.6, white, ["#e8e4da", "#d8d6d0", "#e6eef4", "#2f7fa8"]);
  h.sign(1, -3, 5.2, "AL SHEEBANI", 0.7, "#c89b3a", false, 0.5);
  // Clinic and pergola in terracotta next to it.
  const clay = paint("#c79a72", 0.2);
  new House(p, PLANS.dental, 3.6, clay)
    .body(0, 4.6, shops("#c79a72", 4.6), clay)
    .belt(4.2, 4.8, 0.3)
    .on(8, (m, l) =>
      slats(m, [-l / 2, l / 2], 4, [0, 4], 0.7, paint("#7c5a3e")),
    );
}

/** Jannah Marina Bay Suites: a tall portal of white panels before blue glass. */
function jannah(p: Place) {
  const white = "#e2e0d9";
  const skin = paint(white, 0.14);
  const F = 3.4;
  const h = new House(p, PLANS.jannah, F, skin, {
    p: { look: blank(white) },
    w: { look: windows(white, "#2d4a66", 3.4, 0.36, 0.5) },
    g: { look: curtain("#27466e", "#1f4474", { band: 0.08 }) },
    b: {
      look: curtain("#27466e", "#1f4474", { band: 0.08 }),
      slab: { out: 1.3, free: [0.2, 0.2], edge: skin, rail: CLEAR },
    },
    l: { look: loggia(white, { band: 0.12 }), rail: CLEAR },
  });
  const foot = 4.8;
  const top = foot + F * 8;
  h.body(0, foot, shops(white, foot));
  h.walls(
    [
      "g3 b8 g3",
      "p2 w20 p1 w18",
      "p1 w8 p1",
      "w1",
      "l6 w3 l6",
      "w1",
      "l6 w3 l6",
      "p1",
    ],
    foot,
    top,
  );
  h.on(0, (m, l) => {
    frame(m, [-l / 2 - 0.4, l / 2 + 0.4], [0, top + 5], 1.5, 1.9, skin, -2.5);
    m.box([-l / 2 - 3.4, 0, -1.5], [0.9, top + 5, 9], skin);
    door(m, 0, 9, 3.8, skin, 1.8);
  });
  h.body(top, top + 1.2, skin);
}

/** Signature Hotel Apartments: a drum of grey metal rings, dark top band. */
function signature(p: Place) {
  const grey = "#a3a1a0";
  const F = 3.4;
  const h = new House(p, PLANS.signature, F, paint(grey, 0.14));
  const foot = 4.6;
  const top = foot + F * 7;
  h.body(0, foot, shops("#54504e", foot));
  h.wrap(foot, top, windows(grey, "#28333b", 3.2, 0.36, 0.1, 0.9));
  h.body(top, top + 4.6, paint("#4e4744", 0.12));
  h.edges(foot + F, top, 0.55, 0.22, STEEL);
  // Dark glass strips divide the rings of balconies.
  for (const k of [2, 6, 9, 12])
    h.on(k, (m, l) =>
      m.box(
        [0, foot, 0.2],
        [l * 0.7, top - foot, 0.6],
        curtain("#4e5a62", "#2c3e4a")(l, F),
      ),
    );
  h.sign(8, 0, top + 2.8, "SIGNATURE", 1.5, "#5c86d8", true, 0.4);
  // White lounge towards the street.
  const front: Point[] = [
    [-884, 1034],
    [-879, 1048],
    [-862, 1052],
    [-857, 1045],
    [-872, 1041],
  ];
  const pale = paint("#e6e4de", 0.2);
  new House(p, front, 4, pale)
    .body(0, 5.4, pale, pale)
    .belt(5.4, 6.4, 0, CLEAR);
}

/** Marina Star: round balconies at both ends, tall glass between white ribs. */
function star(p: Place) {
  const white = "#dfe0df";
  const skin = paint(white, 0.14);
  const F = 3.35;
  const ring: Point[] = [
    [-795.4, 1002.5],
    [-821, 1003.5],
    [-822.5, 1050.5],
    [-795, 1051.5],
  ];
  const foot = 5.2;
  const top = foot + F * 25;
  const slab = { out: 1.5, swell: 1.1, edge: skin, rail: CLEAR };
  const h = new House(p, ring, F, skin, {
    p: { look: blank(white) },
    g: {
      look: curtain(white, "#2f5d78", { pane: 3.1, band: 0.2, pier: 0.08 }),
    },
    r: { look: loggia("#c9cbcb", { band: 0.1, inside: "#3c4a52" }), slab },
  });
  h.body(0, foot, shops("#b9a78c", foot));
  h.walls(["r6 p1 r6 p1 r6", "r5 p1", "r6 p1 r6 p1 r6", "p1"], foot, top);
  for (const k of [1, 3])
    h.on(k, (m, l) => {
      const path = [
        ...Array.from({ length: 11 }, (_, i): Point => {
          const t = i / 10;
          return [-l * 0.31 + l * 0.62 * t, 0.3 + Math.sin(t * Math.PI) * 1.8];
        }),
      ];
      const long = l * 0.63;
      m.sheet(
        10,
        1,
        (u, v) => {
          const [x, z] = path[Math.round(u * 10)];
          return [x, foot + v * (top - foot), z];
        },
        curtain(white, "#2f5d78", { pane: 3.1, band: 0.2, pier: 0.1 })(long, F),
        [long, top - foot],
      );
      for (const s of [-1, 1]) {
        m.box([s * l * 0.33, foot, 0.3], [2, top - foot + 3, 0.8], skin);
        m.box([s * l * 0.36, foot, 0.2], [0.5, top - foot, 0.9], skin);
      }
    });
  for (const [k, plan] of [
    [1, 0.4],
    [3, 0.4],
  ])
    for (const s of [-1, 1])
      h.wall(k, "r1", foot, top, {
        at: s < 0 ? [0.02, 0.5 - plan + 0.02] : [0.5 + plan - 0.02, 0.98],
        out: 0.05,
      });
  h.body(top, top + 1, skin).belt(top + 3, top + 6.4, 0.6);
  h.on(3, (m, l) => {
    for (let x = -l / 2 + 1; x < l / 2; x += 6)
      m.box([x, top, 0], [0.7, 3.2, 0.7], skin);
  }).on(1, (m, l) => {
    for (let x = -l / 2 + 1; x < l / 2; x += 6)
      m.box([x, top, 0], [0.7, 3.2, 0.7], skin);
  });
  h.sign(3, -8, top + 4.7, "CONDOR", 2, "#e0a02c", true, 1);
  h.sign(2, 2, 4.4, "800 CONDOR", 0.7, "#e6d2a2", true, 0.5);
  // Terraced block of four storeys towards Signature.
  const low = new House(p, PLANS.star, 3.7, skin, {
    p: { look: blank("#c9cac9") },
    g: { look: curtain("#d2d3d2", "#33505e", { pane: 2.6, band: 0.26 }) },
    l: { look: loggia("#c9cac9", { band: 0.1 }), rail: CLEAR },
  });
  low.body(0, 4.8, shops("#c9cac9", 4.8));
  low.walls(
    ["g8 l3", "l4 g8 l4 g8 l4", "g1", "l4 g6 l4", "", "", "g1", "g1"],
    4.8,
    16,
  );
  low.belt(16, 17, 0, CLEAR);
}

/** The Belvedere: sand plaster, loggias, a rounded eastern end. */
function belvedere(p: Place) {
  const sand = "#d8bd93";
  const skin = paint(sand, 0.14);
  const F = 3.3;
  const h = new House(p, PLANS.belvedere, F, skin, {
    p: { look: blank(sand) },
    w: { look: windows(sand, "#2f4c5c", 3.4, 0.36, 0.5) },
    b: {
      look: loggia(sand, { band: 0.1, inside: "#5f5142", depth: 1.2 }),
      slab: { out: 0.7, edge: skin, rail: metal("#38627a"), high: 1.1 },
    },
    r: { look: loggia(sand, { band: 0.34, depth: 1 }) },
  });
  const foot = 4;
  const top = foot + F * 6;
  h.body(0, foot, windows("#b98a6c", "#3b3632", 3.6, 0.4, 0.6)(40, foot));
  h.walls(
    [
      "w1",
      "b5 w3 b6 w3 w3 b5 w3 b6 w3",
      "r1",
      "r1",
      "r1",
      "r1",
      "w3 b5 w3 b6 w3 w3 b5 w3 b6 w3",
      "w3 b5 w3",
      "w1",
    ],
    foot,
    top,
  );
  h.belt(top, top + 1.3, 1);
  h.sign(1, -4, top + 1.6, "THE BELVEDERE", 1.1, "#3c4a5a", false, 1);
}

/** The Zen: round corners of blue glass and balconies, two fins on the roof. */
function theZen(p: Place) {
  const pale = "#d4d3cc";
  const skin = paint(pale, 0.14);
  const F = 3.35;
  const round = {
    out: 1.7,
    swell: 1,
    edge: skin,
    rail: "solid" as const,
    high: 0.35,
    thick: 0.75,
  };
  const h = new House(p, PLANS.zen, F, skin, {
    p: { look: blank(pale) },
    c: { look: curtain(pale, "#1f587a", { band: 0.34, pane: 1.3 }) },
    g: {
      look: curtain("#b9c0c4", "#2a5f86", { band: 0.2, pane: 1.3 }),
      out: 0.25,
    },
    r: { look: loggia(pale, { band: 0.1, inside: "#39434a" }), slab: round },
    d: {
      look: loggia("#a3a7ab", { band: 0.3, inside: "#34383b", depth: 2.2 }),
    },
  });
  const foot = 7.2;
  const top = foot + F * 17;
  h.body(0, foot, shops("#57504c", 3.6), skin, 0.4);
  const side = "r3 g5 d4 p1 d4 g5 c3";
  h.walls(["r1", "c4 d7 c5", side, "c1", "c4 d7 c5", "r1", side], foot, top);
  h.body(top, top + 1.2, skin);
  for (const [k, x] of [
    [1, -6.5],
    [1, 7],
    [4, -6],
    [4, 6],
  ])
    h.on(k, (m) => m.box([x, foot, -0.6], [0.6, top - foot + 6.5, 3], skin));
  h.on(1, (m) => {
    slats(m, [-6, 6], top + 3.6, [-10, -1], 0.8, skin);
    m.box([0, top, -18], [12, 4, 14], skin);
  });
  h.on(1, (m, l) => {
    const w = l / 3;
    ["#a02028", "#1d1c1c", "#2b3f8a"].forEach((c, i) => {
      m.box(
        [-l / 2 + w * (i + 0.5), 4.4, 0.6],
        [w - 0.3, 2.4, 0.3],
        paint(c, 0.4),
      );
    });
  });
  h.sign(1, 0, 3.4, "THE ZEN", 0.8, "#c9a24a", false, 0.7);
}

/** Trident Waterfront: a white slab cut on a slant with a small lighthouse. */
function trident(p: Place) {
  const white = "#dddcd6";
  const skin = paint(white, 0.14);
  const F = 3.3;
  const h = new House(p, PLANS.trident, F, skin, {
    p: { look: blank(white) },
    d: {
      look: loggia(white, {
        band: 0.22,
        inside: "#3f4446",
        pier: 0.12,
        depth: 1.8,
      }),
    },
    g: {
      look: curtain("#4d8ea6", "#2f7f9e", { band: 0.12, pane: 1.4 }),
      out: 0.3,
    },
    w: { look: windows(white, "#3f7f98", 3.2, 0.44, 0.6) },
    r: {
      look: loggia(white, { band: 0.12, inside: "#47545a" }),
      slab: { out: 1.9, swell: 1.7, edge: skin, rail: CLEAR },
    },
  });
  const foot = 5;
  const top = foot + F * 18;
  h.body(0, foot, shops(white, foot));
  const side = "r3 g3 w8 g3 d3 w8 g3 r3";
  h.walls(
    ["d1", "d4 p1 r9 p1 g3", side, "g1", "g3 p1 r9 p1 d4", "d1", side],
    foot,
    top,
  );
  h.body(top, top + 2, skin);
  h.on(1, (m, l) => {
    // The slab rises above the roof, highest at the lighthouse.
    m.sheet(
      1,
      1,
      (u, v) => [-l / 2 - 4 + u * (l + 1), top - 2 + v * (13 - u * 6), 0.35],
      skin,
    );
    m.sheet(
      1,
      1,
      (u, v) => [l / 2 - 3 - u * (l + 1), top - 2 + v * (7 + u * 6), -0.6],
      skin,
    );
    for (const x of [-7, -6.2, -5.4])
      m.box([x, top + 5.6, 0.4], [0.35, 2, 0.1], DARK);
    turned(
      m,
      [-l / 2 - 3.4, top + 8, 0],
      [
        [1.3, 0],
        [1.3, 5.6],
        [2.2, 6],
        [2.2, 6.8],
        [1.2, 7.1],
        [1.2, 8],
        [1.9, 8.3],
        [1.9, 9],
        [0.9, 9.4],
        [0.9, 10.8],
        [1.2, 11],
        [0.1, 12],
      ],
      paint("#e9e2d3", 0.4),
      14,
    );
    for (const y of [top - 4, top - 1, top + 2])
      m.box([-l / 2 - 3.4, y, 0.4], [3.4, 0.6, 2.6], skin);
  });
}

/** Substation: sand walls with panels, low blocks behind a garden wall. */
function substation(p: Place) {
  const sand = paint("#dcc9a2", 0.12);
  const h = new House(p, PLANS.substation, 4, sand);
  h.body(0, 9.6, sand).belt(9.1, 9.9, 0.4).belt(6.2, 6.5, 0.15);
  h.on(1, (m) => {
    m.box([-6, 0, -8], [12, 13.4, 12], sand);
    m.box([-6, 13.2, -8], [13, 0.8, 13], sand);
    m.box([9, 0, -14], [16, 11.6, 20], sand);
  });
  const lattice = paint("#c79f66", 0.12);
  for (const k of [1, 2, 5, 6])
    h.on(k, (m, l) => {
      for (let x = -l / 2 + 4; x < l / 2 - 2; x += 7)
        m.box([x, 6.9, 0.05], [2.2, 1.5, 0.12], lattice);
    });
}

export function seba(p: Place) {
  dec(p);
  sheebani(p);
  jannah(p);
  signature(p);
  star(p);
  belvedere(p);
  theZen(p);
  trident(p);
  substation(p);
}
