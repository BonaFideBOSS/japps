// Between Al Seba Street and the ramps to Sheikh Zayed Road: Manchester Tower,
// Opal, Escan, Marina Suites, Marina Park and Stella di Mare.
import { louvres, metal, paint, turned } from "./coat";
import type { Point } from "./kit";
import {
  BLUE,
  blank,
  CLEAR,
  curtain,
  DARK,
  door,
  frame,
  House,
  loggia,
  shops,
  TEAL,
  windows,
} from "./marina-east-kit";
import { PLANS } from "./marina-east-plans";
import type { Place } from "./marina-west-kit";

/** Manchester Tower: tan, bowed balconies in a tall groove, glass corners. */
function manchester(p: Place) {
  const tan = "#c3a586";
  const skin = paint(tan, 0.14);
  const F = 3.3;
  const h = new House(p, PLANS.manchester, F, skin, {
    p: { look: blank(tan) },
    w: { look: windows(tan, "#3f6660", 3, 0.4, 0.48) },
    l: { look: loggia(tan, { band: 0.36, inside: "#4b4037", pier: 0.24 }) },
    g: { look: curtain(tan, "#3d6a66", { band: 0.2, pane: 1.3 }), out: 0.4 },
    r: {
      look: loggia("#b39678", { band: 0.1, inside: "#4b4037" }),
      out: -0.6,
      slab: { out: 1, swell: 0.7, edge: skin, rail: TEAL },
    },
    b: {
      look: loggia(tan, { band: 0.1, inside: "#4b4037" }),
      slab: { out: 0.8, edge: skin, rail: TEAL },
    },
  });
  const foot = 5.4;
  const steps = [
    foot,
    foot + F * 5,
    foot + F * 13,
    foot + F * 21,
    foot + F * 29,
  ];
  h.body(0, foot, shops(tan, foot));
  // The glass corners move in and out from one stack of floors to the next.
  const long = [
    "l3 w3 l3 w3 l3 l3 w3 l3 w3 l3",
    "g3 w3 b4 w2 r6 w2 r6 w2 b4 w3 g3",
    "l3 w3 b4 w2 r6 w2 r6 w2 b4 w3 l3",
    "g3 w3 b4 w2 r6 w2 r6 w2 b4 w3 g3",
  ];
  const short = [
    "l3 w3 l3 l3 w3 l3",
    "b3 w3 r8 w3 b3",
    "l3 w3 r8 w3 l3",
    "b3 w3 r8 w3 b3",
  ];
  for (let i = 0; i < 4; i++)
    h.walls(
      [long[i], short[i], long[i], short[i]],
      steps[i],
      steps[i + 1],
      i === 3 ? undefined : null,
    );
  h.body(steps[4], steps[4] + 1.6, skin).belt(
    steps[4] + 1.4,
    steps[4] + 2,
    0.9,
  );
  h.belt(steps[1] - 0.3, steps[1] + 0.5, 0.35);
  h.shopfront(3, 5.4, tan, ["#1f7a4a", "#2b2f33"]);
  h.shopfront(2, 5.4, tan, ["#2b2f33", "", "#6a2c33", ""]);
}

/** Opal Tower: white ribs, blue glass, two tilted wings on the roof. */
function opal(p: Place) {
  const white = "#dfe2e4";
  const skin = paint(white, 0.14);
  const F = 3.3;
  const slab = { out: 1.5, edge: skin, rail: BLUE };
  const h = new House(p, PLANS.opal, F, skin, {
    p: { look: blank(white), out: 0.5 },
    g: { look: curtain("#bfcdd6", "#1f5a92", { band: 0.12, pane: 1.4 }) },
    b: { look: loggia(white, { band: 0.1, inside: "#2f4454" }), slab },
    w: { look: windows(white, "#2f6190", 2.6, 0.38, 0.12) },
  });
  const foot = 9.6;
  const top = foot + F * 28;
  const base = new House(p, PLANS.opal, 4.8, skin);
  base.body(0, 5, shops(white, 5), skin, 2.6);
  base.body(
    5,
    foot,
    loggia(white, { band: 0.16, pane: 5, pier: 0.16, depth: 2 })(24, 4.6),
    skin,
    2.6,
  );
  const long = "b5 w3 p1 g3 b6 g4 b6 g3 p1 w3 b5";
  h.walls(
    ["b4 w3 p1 g3 p1 w3 b4", long, "b4 w3 p1 g3 p1 w3 b4", long],
    foot,
    top,
  );
  h.body(top, top + 1, skin);
  h.on(0, (m) => {
    m.box(
      [0, top, -18.5],
      [13, 6.4, 26],
      windows(white, "#2f6190", 3, 0.3, 0.3)(13, F),
    );
    for (const [z, s] of [
      [-7, 1],
      [-30, -1],
    ]) {
      m.box([0, top + 6, z], [3.5, 3, 5], skin);
      m.sheet(
        1,
        1,
        (u, v) => [
          -9 + u * 18,
          top + 8 + (s > 0 ? v : 1 - v) * 4.6,
          z - 5.5 + v * 11,
        ],
        skin,
      );
      m.sheet(
        1,
        1,
        (u, v) => [
          9 - u * 18,
          top + 7.6 + (s > 0 ? v : 1 - v) * 4.6,
          z - 5.5 + v * 11,
        ],
        skin,
      );
    }
  });
  h.sign(3, 0, 8.2, "OPAL TOWER", 0.9, "#2b4f8a", false, 3);
}

/** Escan Tower: white balcony fronts over graphite, black glass corner. */
function escan(p: Place) {
  const white = "#e2e2df";
  const skin = paint(white, 0.14);
  const F = 3.3;
  const front = {
    out: 0.9,
    edge: skin,
    rail: "solid" as const,
    high: 0.8,
    thick: 0.75,
  };
  const inside = loggia("#5c5e60", {
    band: 0.12,
    inside: "#25282b",
    pane: 3.6,
    pier: 0.08,
  });
  const h = new House(p, PLANS.escan, F, skin, {
    k: {
      look: curtain("#2a2d31", "#33373d", { band: 0.06, pane: 1.2 }),
      out: 0.5,
    },
    b: {
      look: loggia(white, {
        band: 0.5,
        inside: "#25282b",
        pane: 3.6,
        pier: 0.04,
      }),
      slab: front,
    },
    c: {
      look: loggia(white, {
        band: 0.5,
        inside: "#25282b",
        pane: 3.6,
        pier: 0.04,
      }),
      out: 0.7,
      slab: front,
    },
    w: { look: windows(white, "#2f3a42", 2.6, 0.42, 0.3) },
    d: { look: inside },
  });
  const foot = 6;
  const belt = foot + F * 21;
  const top = belt + 3.6 + F * 8;
  h.body(0, foot, shops("#d6d6d2", foot));
  const long = "b11 c9 b11 k3";
  const other = "k3 b11 c9 b11";
  const rows = ["w3 b6 k3 b6 w3", long, "w3 b6 k3 b6 w3", other];
  h.walls(rows, foot, belt, null).walls(rows, belt + 3.6, top);
  h.body(belt, belt + 3.6, louvres("#3b3d40", 1.4, 0.5), DARK);
  h.body(top, top + 1, skin);
  // A dark frame bends over the roof.
  const bars = metal("#4a4d50");
  h.on(3, (m, l) => {
    for (const z of [0.4, -20]) {
      const path = Array.from(
        { length: 9 },
        (_, i): [number, number, number] => {
          const t = i / 8;
          return [-l / 2 + l * t, top + 1.4 + Math.sin(t * Math.PI) * 3.4, z];
        },
      );
      m.bar(path, 0.28, bars, 5);
    }
    m.fine = true;
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const y = top + 1.4 + Math.sin(t * Math.PI) * 3.4;
      m.bar(
        [
          [-l / 2 + l * t, y, 0.4],
          [-l / 2 + l * t, y, -20],
        ],
        0.1,
        bars,
        4,
      );
    }
    m.fine = false;
    m.box([0, top, -10], [18, 3.4, 12], skin);
  });
}

/** Marina Suites: rounded white balconies, green glass, brown lower floors. */
function suites(p: Place) {
  const white = "#e0dacb";
  const brown = "#a88a72";
  const skin = paint(white, 0.14);
  const F = 3.3;
  const slab = { out: 1.4, swell: 0.6, edge: skin, rail: CLEAR };
  const h = new House(p, PLANS.suites, F, skin, {
    p: { look: blank(white) },
    g: {
      look: curtain("#4c7f76", "#2c6a60", { band: 0.08, pane: 1.4 }),
      out: 0.4,
    },
    b: { look: loggia(white, { band: 0.1, inside: "#4a4842" }), slab },
    w: { look: windows(white, "#2f6158", 3, 0.4, 0.45) },
    q: { look: windows(brown, "#2f6158", 3, 0.34, 0.4) },
    d: { look: loggia(brown, { band: 0.1, inside: "#4a4038" }), slab },
  });
  const foot = 4.8;
  const mid = foot + F * 4;
  const top = foot + F * 16;
  h.body(0, foot, shops(brown, foot));
  h.walls(
    [
      "q1",
      "q3 d5 q2 d5 q3",
      "q1",
      "d1",
      "d1",
      "d1",
      "d1",
      "d1",
      "q3 d5 q2 d5 q3",
      "q1",
      "q1",
      "q1",
    ],
    foot,
    mid,
    null,
  );
  h.walls(
    [
      "g1",
      "g2 b5 g2 b5 g2",
      "g1",
      "b1",
      "b1",
      "b1",
      "b1",
      "g1",
      "g2 b5 w2 g2 b5 g2",
      "g1",
      "b1",
      "g1",
    ],
    mid,
    top,
  );
  h.body(top, top + 1.4, skin);
  for (const k of [0, 2, 7, 9])
    h.on(k, (m, l) =>
      m.box(
        [0, top, -1.5],
        [l, 4.6, 3],
        curtain("#d9d5c8", "#2c6a60", { pane: 1.4 })(l, F),
      ),
    );
  h.on(4, (m) => {
    m.box([0, top, -9], [9, 3.8, 9], skin);
    m.bar(
      [
        [0, top + 3, -4],
        [0, top + 14, -4],
      ],
      0.5,
      skin,
      6,
      0.05,
    );
  });
}

/** Marina Park: seven storeys, repainted in white and charcoal. */
function park(p: Place) {
  const white = "#e7e5e0";
  const coal = "#4b4d52";
  const skin = paint(white, 0.14);
  const dark = paint(coal, 0.1);
  const F = 3.3;
  const h = new House(p, PLANS.park, F, skin, {
    p: { look: blank(white) },
    w: { look: windows(coal, "#5f8a86", 3.4, 0.34, 0.34), out: 0.7 },
    n: { look: loggia(coal, { band: 0.1, pier: 0.1 }), rail: TEAL, out: 0.2 },
    l: {
      look: loggia(white, { band: 0.32, inside: "#55534c", depth: 1.3 }),
      rail: TEAL,
    },
    g: {
      look: curtain("#5a5d60", "#2e3a3c", { pane: 1.1, band: 0.06 }),
      out: 0.3,
    },
    c: {
      look: loggia(white, { band: 0.1, inside: "#55534c" }),
      slab: { out: 1.8, edge: skin, rail: TEAL, thick: 0.95 },
    },
  });
  const foot = 4;
  const top = foot + F * 6;
  h.body(
    0,
    foot,
    loggia("#c9c7c2", {
      band: 0.02,
      pane: 5,
      pier: 0.18,
      inside: "#3a3835",
      depth: 2.6,
    })(40, foot),
  );
  const long = "w4 n2 w4 l6 l6 w4 w4 l6 l6 w4 n2 w4 l5";
  const back = "l5 w4 n2 w4 l6 l6 w4 w4 l6 l6 w4 n2 w4";
  h.walls([long, "c7 g3 c7", back, "c7 g3 c7"], foot, top);
  h.body(top, top + 1.3, skin);
  // The charcoal bays end in small towers with a cornice.
  const sum = 57;
  for (const k of [0, 2])
    h.on(k, (m, l) => {
      for (const [a, b] of k === 0
        ? [
            [0, 10],
            [22, 30],
            [42, 52],
          ]
        : [
            [5, 15],
            [27, 35],
            [47, 57],
          ]) {
        const [x0, x1] = [a, b].map((v) => -l / 2 + (v / sum) * l);
        m.box([(x0 + x1) / 2, top, -0.4], [x1 - x0, 2, 2.4], dark);
        m.box(
          [(x0 + x1) / 2, top + 1.8, -0.4],
          [x1 - x0 + 0.8, 0.5, 3.2],
          dark,
        );
      }
    });
  h.on(0, (m) => m.box([4, 4.1, 0.9], [15, 1.7, 0.3], paint("#d3572f", 0.5)));
  h.sign(0, 4, 5, "VLCC", 0.8, "#ffffff", true, 1.15);
  h.sign(0, -4, 6.6, "MARINA PARK", 0.7, "#e9e7e2", false, 0.9);
  // Garden wall: white panels between charcoal posts.
  const yard: Point[] = [
    [-603.6, 963.8],
    [-664.8, 1021.8],
    [-643.2, 1044.6],
    [-582, 986.6],
  ];
  const wall = new House(p, yard, 2, skin);
  for (const k of [0, 1, 3])
    wall.on(k, (m, l) => {
      for (const [x0, x1] of k === 0
        ? [
            [-l / 2, -6],
            [2, l / 2],
          ]
        : [[-l / 2, l / 2]])
        m.box([(x0 + x1) / 2, -1, 0], [x1 - x0, 2.7, 0.2], skin);
      m.fine = true;
      for (let x = -l / 2; x <= l / 2; x += 3.6)
        m.box([x, -1, 0], [0.55, 3.2, 0.5], dark);
      m.fine = false;
    });
}

/** Stella di Mare: ribbons of blue glass, a name blade, a lower front block. */
function diMare(p: Place) {
  const white = "#d9dcdc";
  const skin = paint(white, 0.14);
  const F = 3.9;
  const ribbon = curtain(white, "#1f5a96", {
    band: 0.36,
    pane: 1.5,
    pier: 0.03,
  });
  const h = new House(p, PLANS.diMare, F, skin, {
    g: { look: ribbon },
    d: {
      look: loggia("#3c4146", { band: 0.12, inside: "#1c2023", depth: 2.6 }),
    },
    p: { look: blank(white) },
  });
  const foot = 11;
  const belt = foot + F * 19;
  const top = belt + 5 + F * 8;
  h.body(
    0,
    foot,
    curtain("#3c4a50", "#1f3a42", { pane: 2, band: 0.05 })(30, 5.4),
    skin,
    1.6,
  );
  h.belt(foot - 0.6, foot + 0.6, 2, skin);
  const rows = ["g15 d3 g13", "g8 d2 g12", "g13 d3 g15", "g20"];
  h.walls(rows, foot, belt, null).walls(rows, belt + 5, top);
  h.body(belt, belt + 5, louvres("#c9b28f", 1.2, 0.45, 0.2));
  h.body(
    top,
    top + 5,
    loggia(white, {
      pane: 1.8,
      pier: 0.4,
      band: 0.3,
      inside: "#8d979c",
      depth: 0.5,
    })(30, 5),
  );
  // Lower block with a white frame round a sky terrace on the eastern corner.
  h.on(3, (m, l) => {
    const y = foot + F * 11;
    m.box([-1, foot, 1.4], [l + 2, y - foot, 2.8], ribbon(l, F));
    m.box([-1, y, 1.4], [l + 2, 0.7, 3], skin);
    frame(m, [-l / 2 - 2, l / 2 - 5], [y + 0.7, y + 6], 0.9, 2.9, skin, 0);
    // The blade with the name.
    m.box([-l / 2 + 3.4, y + 6, 0.5], [5.4, top - y - 1, 1], skin);
    door(m, 3, 8, 4, skin, 7);
  });
  h.on(0, (m, l) => {
    const y = foot + F * 10;
    m.box([l / 2 - 7, foot, 1.2], [14, y - foot, 2.4], ribbon(14, F));
    m.box(
      [l / 2 - 15, foot, 1.3],
      [2.6, y - foot + 3, 2.8],
      curtain("#a9b2b4", "#5f7f7c", { pane: 1.3 })(2.6, F),
    );
    // A lattice in a frame at the northern corner of the roof.
    frame(m, [-l / 2 - 0.4, -l / 2 + 7], [top - 12, top - 4], 0.8, 1.6, skin);
    m.box([-l / 2 + 3.3, top - 12, 1.2], [7.4, 0.8, 0.8], skin);
    m.fine = true;
    for (let i = -3; i <= 3; i++) {
      const at = -l / 2 + 3.3;
      m.bar(
        [
          [at + i, top - 11, 1.3],
          [at - i, top - 5, 1.3],
        ],
        0.1,
        skin,
        4,
      );
      m.bar(
        [
          [at - 3, top - 8 + i, 1.3],
          [at + 3, top - 8 - i, 1.3],
        ],
        0.1,
        skin,
        4,
      );
    }
    m.fine = false;
  });
  const letters = "STELLA DI MARE";
  [...letters].forEach((c, i) => {
    if (c !== " ")
      h.sign(
        3,
        -11.2 + 3.4,
        foot + F * 11 + 40 - i * 2.7,
        c,
        1.9,
        "#55595c",
        false,
        1.3,
      );
  });
  // Entrance lounge with the sign to the junction.
  const lounge: Point[] = [
    [-545, 1016],
    [-556, 1048],
    [-536, 1036],
  ];
  const l = new House(p, lounge, 5, skin);
  l.body(
    0,
    6.4,
    curtain("#2d4a50", "#1d5a62", { pane: 2, band: 0.04 })(20, 6),
    skin,
  );
  l.belt(6, 7, 0.4);
  l.on(2, (m) => {
    m.box([0, 7, 0], [11, 2.6, 0.4], paint("#eceae5", 0.6));
    turned(
      m,
      [0, 10.4, 0],
      [
        [0.3, -1],
        [1.2, 0],
        [0.2, 1],
      ],
      paint("#8a7b5c"),
      5,
    );
  });
  l.sign(2, 0, 8.3, "STELLA DI MARE HOTEL", 1, "#3c3f42", false, 0.4);
}

export function gate(p: Place) {
  manchester(p);
  opal(p);
  escan(p);
  suites(p);
  park(p);
  diMare(p);
}
