// Vida Dubai Marina & Yacht Club, Emerald Residence, Millennium Place, Yacht
// Bay, Horizon Tower, Azure, Marina Residence and The Cascades.
import {
  dome,
  finned,
  louvres,
  metal,
  oval,
  paint,
  turned,
  weave,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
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
  frame,
  House,
  loggia,
  pool,
  STEEL,
  shops,
  slats,
  TEAL,
  WARM,
  windows,
} from "./marina-east-kit";
import { PLANS } from "./marina-east-plans";
import type { Place, Slab } from "./marina-west-kit";

/** Vida: a thin slab of 57 storeys over two long decks of white bands. */
function vida(p: Place) {
  const white = "#e6e8e7";
  const skin = paint(white, 0.18);
  const F = 3.55;
  const hall: Point[] = [
    [-411.6, 651.8],
    [-384.8, 673.9],
    [-316.6, 595.6],
    [-337, 577.7],
    [-344.3, 587.7],
    [-364.3, 610.3],
    [-388.4, 632],
  ];
  const club: Point[] = [
    [-337, 577.7],
    [-316.6, 595.6],
    [-281.2, 554.8],
    [-309.4, 528.6],
    [-321.1, 551.4],
    [-331.9, 570.6],
  ];
  const dark = curtain("#3a4146", "#2a3c40", { pane: 1.8, band: 0.05 });
  const a = new House(p, hall, 5.2, skin);
  a.body(-2, 21, dark(40, 5.2), skin, -1.2);
  // Restaurant floor lit under the lowest deck, a dark mesh band half-way up.
  for (const [y, h, out] of [
    [5, 1.2, 2.6],
    [10.2, 1, 1.6],
    [15, 0.9, 1.2],
    [19.9, 1.3, 2.2],
  ])
    a.belt(y, y + h, out, skin);
  a.on(6, (m, l) => {
    m.box([0, 11.2, 0.4], [l - 2, 3.8, 0.3], weave("#3c4042", "#17191a", 0.5));
    m.box([0, 4.86, 1.2], [l - 3, 0.1, 0.4], WARM);
  });
  a.on(5, (m, l) => m.box([0, 4.86, 1.2], [l - 3, 0.1, 0.4], WARM));
  // White end walls frame the long decks towards the street.
  a.on(0, (m, l) => {
    m.box([l / 2 - 5, -2, 0.3], [10, 23, 1.6], skin);
    door(m, -6, 12, 4.4, skin, 6);
  });
  const c = new House(p, club, 4.6, skin);
  c.body(
    -2,
    15,
    curtain("#cfdad6", "#7fae9f", { pane: 2, band: 0.1 })(30, 4.6),
    skin,
    -1,
  );
  c.belt(14.6, 16.2, 2.4, skin).belt(4.6, 5.5, 1.4, skin);
  c.on(2, (m, l) => {
    // The end wall is a white slab with an opening of tilted green glass.
    m.box([-l / 2 + 7, -2, 0.4], [13, 20, 1.8], skin);
    m.sheet(
      1,
      1,
      (u, v) => [-l / 2 + 14 + u * (l - 15), 5 + v * 9.6, 3 - v * 3.2],
      finned("#e6e8e7", "#7fae9f", 3, 0.7),
      [l - 15, 9.6],
    );
  });
  c.sign(2, -12, 9.5, "VIDA", 2.4, "#3a3f42", false, 1.4);
  c.sign(4, 0, 15.1, "DUBAI MARINA YACHT CLUB", 0.8, "#3a3f42", false, 2.6);
  const b = new House(p, PLANS.vidaMid, 3.7, skin);
  b.wrap(21, 36, curtain("#aebcc2", "#2c4a5c", { pane: 2.2, band: 0.12 }));
  for (let y = 24.7; y < 36; y += 3.7) b.belt(y, y + 0.6, 1.5, skin);
  b.on(5, (m, l) => frame(m, [-l / 2, l / 2], [21, 36.8], 1.4, 1.8, skin));
  // Pool terrace with parasols' posts left out; a flat white canopy by the tower.
  const wet: Point[] = [
    [-404, 648],
    [-392, 658],
    [-384, 649],
    [-396, 639],
  ];
  pool(p, wet, 35.2);
  const top = 36 + F * 52;
  const slab: Slab = { out: 1.5, edge: skin, rail: CLEAR, thick: 0.35 };
  const h = new House(p, PLANS.vida, F, skin, {
    g: { look: curtain("#a9bac4", "#26506e", { pane: 1.6, band: 0.12 }), slab },
    s: {
      look: curtain("#39454c", "#2c4656", { pane: 1.4, band: 0.24 }),
      out: -1.2,
    },
    p: { look: blank(white), out: 1.6 },
  });
  h.walls(["p7 s4 p7", "g1", "g1", "p9 s5 p9", "g1"], 36, top);
  h.on(3, (m) => {
    m.box([0, 41, 7], [30, 1, 14], skin);
    for (const x of [-12, 12]) m.box([x, 36, 12], [0.6, 5, 0.6], skin);
  });
  // The fins run past the roof; three thin slabs spread between them.
  for (const k of [0, 3])
    h.on(k, (m, l) => {
      const w = l * 0.38;
      for (const s of [-1, 1])
        m.box(
          [s * (l / 2 - w / 2), top - 1, 0.6],
          [w, s > 0 ? 9.5 : 6.5, 2],
          skin,
        );
    });
  h.body(top, top + 5, dark(60, 5), skin, -2);
  for (const [i, out] of [2.2, 2.9, 3.6].entries())
    h.belt(top + 0.4 + i * 2.2, top + 1.2 + i * 2.2, out, skin);
}

/** Emerald Residence: two-storey bays between steel columns and louvres. */
function emerald(p: Place) {
  const sand = "#d8c2a2";
  const skin = paint(sand, 0.14);
  const F = 3.5;
  const slab = { out: 1.1, edge: skin, rail: BLUE };
  const h = new House(p, PLANS.emerald, F, skin, {
    l: {
      look: loggia(sand, { band: 0.12, inside: "#4f4a42", pier: 0.12 }),
      slab,
    },
    w: {
      look: windows(sand, "#26508a", 3.4, 0.3, 0.3),
      slab: { ...slab, out: 0.4 },
    },
    t: { look: windows("#d9d2c0", "#223f52", 1.7, 0.1, 0.12, 0.3), out: -0.4 },
    p: { look: blank(sand) },
    r: { look: blank("#cdb594") },
  });
  const foot = 4.2;
  const top = foot + F * 6;
  h.body(0, foot, shops(sand, foot));
  const house = "l3 t6 w4";
  const long = [house, house, house, house, house].join(" ");
  h.walls([long, "p14 r1", long, "p1 w3 p6 w3 p1"], foot, top);
  h.body(top, top + 1, skin);
  const steel = metal("#a5adb3", 0.1);
  for (const k of [0, 2])
    h.on(k, (m, l) => {
      const w = l / 5;
      for (let i = 0; i < 5; i++) {
        // One curved balcony on every second floor in front of the tall panes.
        const [x0, x1] = [-l / 2 + i * w + w * 0.23, -l / 2 + i * w + w * 0.69];
        for (const x of [x0 + 0.4, x1 - 0.4])
          m.bar(
            [
              [x, 0, 1.9],
              [x, top + 0.4, 1.9],
            ],
            0.24,
            steel,
            8,
          );
        const f = new Faces();
        const g = new Faces();
        const path = Array.from({ length: 9 }, (_, j): Point => {
          const t = j / 8;
          return [
            x0 - 0.3 + (x1 - x0 + 0.6) * t,
            1.5 + Math.sin(t * Math.PI) * 0.9,
          ];
        });
        for (const y of [foot, foot + F * 2, foot + F * 4]) {
          f.slab(path, y - 0.5, y, true);
          g.band(path, y, y + 1.05);
        }
        f.slab(path, top + 0.2, top + 0.9, true).into(m, skin);
        g.into(m, BLUE);
        m.fine = true;
        slats(m, [x0, x1], top, [-1, 1.4], 0.5, paint("#e6d9c2"));
        for (const x of [x0 - 0.1, x1 + 0.1])
          m.box(
            [x, foot, 0.7],
            [0.12, top - foot, 1.3],
            louvres("#d9c8ab", 3, 0.24),
          );
        m.fine = false;
      }
    });
  // Open stair of folded steel on the end wall.
  h.on(1, (m, l) => {
    const x = l / 2 - 4;
    m.fine = true;
    const stair = paint("#a39285", 0.1);
    for (let y = 1; y < top; y += F) {
      m.box([x - 1.6, y, 1.2], [1.6, 1.3, 2.4], stair);
      m.box([x + 1.6, y + F / 2, 1.2], [1.6, 1.3, 2.4], stair);
      for (const [a, b, z] of [
        [y, y + F / 2, 0.7],
        [y + F, y + F / 2, 1.8],
      ])
        m.sheet(
          1,
          1,
          (u, v) => [x - 0.9 + u * 1.8, a + (b - a) * u + v * 1.2, z + 0.5],
          stair,
        );
    }
    m.fine = false;
  });
  h.sign(1, -4, 10.6, "EMERALD", 0.95, "#5c4c3c", false).sign(
    1,
    -4,
    9.2,
    "RESIDENCE",
    0.95,
    "#5c4c3c",
    false,
  );
  h.sign(0, 0, 3.4, "EMERALD RESIDENCE", 0.7, "#5c4c3c", false, 0.3);
}

/** Millennium Place: black glass, a white frame of open galleries. */
function millennium(p: Place) {
  const black = "#3a3f45";
  const skin = paint("#4a4e52", 0.1);
  const white = paint("#dcdedd", 0.18);
  const F = 3.4;
  const h = new House(p, PLANS.millennium, F, skin, {
    g: { look: curtain(black, "#27364a", { band: 0.28, pane: 1.4 }) },
    d: { look: curtain("#23272d", "#22304a", { band: 0.06, pane: 1.4 }) },
    w: {
      look: loggia("#dcdedd", {
        band: 0.5,
        inside: "#23282c",
        pane: 5,
        pier: 0.05,
      }),
      out: 1.4,
    },
    n: { look: windows("#dcdedd", "#2a3238", 5, 0.5, 0.2), out: 0.5 },
    b: {
      look: loggia("#3a3f45", { band: 0.1, inside: "#2a2e33" }),
      slab: { out: 1.4, edge: paint("#a7a99f"), rail: CLEAR },
    },
    p: { look: blank("#dcdedd"), out: 1.4 },
  });
  const foot = 6.4;
  const top = foot + F * 22;
  h.body(0, foot, curtain("#3a3632", "#33383c", { pane: 2.4 })(40, 3.2));
  h.walls(
    ["d5 g6", "g12 n14 g4 b8 g4", "d8 n7", "g4 p2 w22 p2 b8 g8"],
    foot,
    top,
  );
  h.body(top, top + 1, skin);
  h.on(3, (m, l) => {
    // White frame with the name; the roof corner stands open.
    const [x0, x1] = [-l / 2 + l * 0.087, -l / 2 + l * 0.65];
    m.box([(x0 + x1) / 2, top - 0.4, -1], [x1 - x0, 5.6, 4.8], white);
    m.box([-l / 2 - 0.2, top + 4, -9], [1, 1.2, 18], white);
    m.box([-l / 2 + 2, top + 4, -17.6], [5, 1.2, 1], white);
    m.box([-l / 2 - 0.2, foot, -17.6], [1, top - foot + 5, 1.2], white);
  });
  h.sign(3, -6.5, top + 2.6, "MILLENNIUM PLACE", 1.9, "#2f3336", true, 1.7);
  // Three-storey block with a roof bar towards the tram.
  const low: Point[] = [
    [-304.8, 785.3],
    [-288.4, 766.4],
    [-314.6, 743.6],
    [-331, 762.5],
  ];
  const stone = paint("#c9cccc", 0.2);
  const b = new House(p, low, 4.4, skin);
  b.body(-1, 4.6, stone, stone, 0.6);
  b.body(
    4.6,
    13.4,
    curtain("#2a2e33", "#2f3a42", { pane: 1.7, band: 0.05 })(26, 4.4),
    paint("#8f8a80"),
  );
  b.belt(4.3, 5.9, 0.7, CLEAR).belt(13.4, 14.6, 0.3, CLEAR);
  b.on(0, (m, l) => {
    m.box([-l / 2 + 7, 0.4, 0.8], [12, 3, 0.2], louvres("#a5673c", 6, 0.35));
    panel(
      m,
      2,
      l / 2 - 1,
      0,
      3.9,
      0.75,
      curtain("#33383a", "#4a5458", { pane: 1.6 })(9, 3.9),
    );
    m.fine = true;
    slats(m, [-l / 2 + 2, l / 2 - 2], 17.6, [-9, 0], 0.7, paint("#e3e1dc"));
    for (const x of [-l / 2 + 3, 0, l / 2 - 3])
      m.box([x, 13.4, -1], [0.2, 4.2, 0.2], paint("#e3e1dc"));
    m.fine = false;
  });
  b.sign(0, 0, 12.4, "MILLENNIUM PLACE", 0.7, "#7fd0e0", true, 0.4);
}

/** Yacht Bay: sand walls, stacked glass strips, a wide blue pane, a turret. */
function yachtBay(p: Place) {
  const sand = "#e0cfa9";
  const skin = paint(sand, 0.14);
  const F = 3.3;
  const slab = { out: 1.4, swell: 0.6, edge: skin, rail: TEAL };
  const h = new House(p, PLANS.yachtBay, F, skin, {
    p: { look: blank(sand) },
    w: { look: windows(sand, "#2a5c80", 2.8, 0.42, 0.45) },
    b: { look: loggia("#cbb68d", { band: 0.1, inside: "#6a5c48" }), slab },
    g: {
      look: curtain("#5f93a8", "#1f6a92", { band: 0.05, pane: 1.1 }),
      out: 0.5,
    },
    f: {
      look: curtain("#3f688a", "#1f4470", { band: 0.06, pane: 1.7 }),
      bow: 1.2,
    },
  });
  const foot = 4.8;
  const low = foot + F * 3;
  const top = foot + F * 16;
  h.body(0, foot, windows(sand, "#c9b891", 4, 0.3, 0.5)(50, foot));
  const end = "p1 b4 p1 g2 p1 g2 p1 b4 p1";
  h.walls([end, "b4 w4 w22 w4 b4", end, "b4 w4 w22 w4 b4"], foot, low, null);
  h.walls([end, "b4 w3 f24 w3 b4", end, "b4 w3 f24 w3 b4"], low, top);
  h.body(top, top + 1.6, skin);
  for (const k of [1, 3])
    h.on(k, (m) => {
      for (let i = -4; i <= 4; i++)
        m.box([i * 2.6, top - 0.6, 1], [0.5, 2.8, 0.8], skin);
      m.box([0, low, 1.3], [1, top - low, 0.6], skin);
    });
  // Turrets with stepped shoulders over both narrow ends.
  for (const k of [0, 2])
    h.on(k, (m) => {
      m.box([0, top, -3], [9.4, 4, 7], skin);
      m.box([0, top + 4, -3], [7.4, 4.4, 5.4], skin);
      m.box([0, top + 8.4, -3], [8.4, 0.7, 6.2], skin);
      for (const x of [-1.5, 1.5])
        m.box(
          [x, top, 0.4],
          [1.7, 7.6, 0.5],
          curtain("#5f93a8", "#1f6a92", { band: 0.05 })(1.7, F),
        );
    });
  h.sign(2, -5, 3.4, "YACHT BAY", 0.8, "#6a5a3c", false, 0.3);
}

/** Horizon Tower, 190 m: a cylinder of white rings with a disc on top. */
function horizon(p: Place) {
  const white = "#dfe3e4";
  const skin = paint(white, 0.16);
  const F = 4;
  const deck = 6;
  const wall = paint("#c9c6be", 0.14);
  const base = new House(p, PLANS.horizonBase, 6, wall);
  base.body(-1, deck, wall, paint("#cdbfa3"));
  base.belt(deck - 0.6, deck + 1, 0.15, wall);
  base.on(5, (m, l) => {
    m.box([0, -1, 0.6], [l + 4, 10, 3], paint("#c6cacb", 0.14));
    m.box([0, 0, 2.2], [l - 1.4, 4, 0.2], DARK);
  });
  base.sign(5, 0, 6.6, "HORIZON TOWER", 0.8, "#5b6064", false, 2.3);
  const lagoon: Point[] = [
    [-284.8, 673.2],
    [-280.1, 679.1],
    [-276.5, 683.5],
    [-270.8, 679.6],
    [-271.1, 670.4],
    [-276, 670],
    [-280.7, 660.8],
    [-289.5, 664.8],
    [-298.4, 658.9],
    [-298.4, 667.4],
    [-289.5, 675],
  ];
  pool(p, lagoon, deck - 0.7);
  pool(
    p,
    oval(3.1, 3.1, 14).map(([x, z]): Point => [x - 269.4, z + 661.6]),
    deck - 0.7,
  );
  pool(
    p,
    [
      [-274.3, 695.6],
      [-256.3, 712],
      [-249.9, 705],
      [-267.9, 688.6],
    ],
    deck - 0.7,
  );
  const h = new House(p, PLANS.horizon, F, skin);
  const top = deck + F * 44.5;
  const loop = evenly(h.path(0, 0), 44);
  const glass = curtain(white, "#1f4d66", {
    band: 0.36,
    pane: 1.5,
    pier: 0.03,
  });
  const open = loggia(white, {
    band: 0.14,
    inside: "#2f383d",
    pane: 5,
    pier: 0.05,
  });
  const rail: Slab = { out: 0.6, edge: skin, rail: BLUE, thick: 0.4 };
  const ring: Slab = {
    out: 0.45,
    edge: skin,
    rail: "solid",
    high: 0.12,
    thick: 0.16,
  };
  for (const [i, j, look, slab] of [
    [0, 4, blank(white), undefined],
    [4, 9, open, rail],
    [9, 17, glass, ring],
    [17, 23, open, rail],
    [23, 36, glass, ring],
    [36, 44, open, rail],
  ] as const)
    curved(p, loop.slice(i, j + 1), deck - 0.5, top, F, look, slab);
  h.m.plate({ y: top - 0.6, p: p.ring(h.ring) }, paint("#b9b3a6"));
  // Upright steel lines and a disc on short posts above the roof.
  for (const k of [9, 19])
    h.on(k, (m) => m.box([0, 0, 1], [0.6, top + 3, 1.2], STEEL));
  const [cx, cz] = p.ring([[-250.6, 680]])[0];
  const m = p.m;
  m.solid(
    oval(12, 12, 24).map(([x, z]): Point => [x + cx, z + cz]),
    top - 1,
    top + 3.6,
    louvres("#c9cdce", 2, 0.4),
    skin,
  );
  m.tower(
    [
      {
        y: top + 3.4,
        p: oval(14, 14, 32).map(([x, z]): Point => [x + cx, z + cz]),
      },
      {
        y: top + 3.6,
        p: oval(17.4, 17.4, 32).map(([x, z]): Point => [x + cx, z + cz]),
      },
      {
        y: top + 5.6,
        p: oval(17.4, 17.4, 32).map(([x, z]): Point => [x + cx, z + cz]),
      },
      {
        y: top + 5.7,
        p: oval(15.6, 15.6, 32).map(([x, z]): Point => [x + cx, z + cz]),
      },
    ],
    skin,
    paint("#c9ccca"),
  );
}

/** Azure: white frames, blue louvres, brick-red walls under a steel pergola. */
function azure(p: Place) {
  const white = "#e6e5de";
  const skin = paint(white, 0.2);
  const red = paint("#b0603f", 0.14);
  const F = 3.4;
  const slab = { out: 1.2, edge: skin, rail: TEAL };
  const h = new House(p, PLANS.azure, F, skin, {
    r: {
      look: loggia("#b0603f", {
        band: 0.08,
        inside: "#5a4038",
        pane: 4.4,
        pier: 0.1,
        depth: 1.8,
      }),
    },
    e: { look: loggia("#b0603f", { band: 0.1, inside: "#5a4038" }), slab },
    c: {
      look: curtain("#34383a", "#3a4a50", { pane: 1.1, band: 0.05 }),
      out: 0.4,
    },
    b: { look: blank("#a9bfd2") },
    g: {
      look: curtain("#a9bfd2", "#27343e", { pane: 2, band: 0.2 }),
      out: 0.2,
    },
    w: { look: windows(white, "#33444c", 3, 0.36, 0.3) },
  });
  const foot = 3.4;
  const top = foot + F * 5;
  h.body(-1, foot, windows("#8f7f74", "#3a3834", 4, 0.2, 0.3)(60, foot));
  const front = "e10 r38 c9 r38 e8 b14";
  h.walls([front, "g1", "b1", "b1", "w14 e8 r38 c9 r38 e10", "w1"], foot, top);
  h.body(top, top + 0.9, skin);
  const blue = paint("#2f6ab0", 0.12);
  for (const k of [0, 4])
    h.on(k, (m, l) => {
      const sum = 117;
      const at = (v: number) => (k === 0 ? 1 : -1) * (-l / 2 + (v / sum) * l);
      for (const [a, b] of [
        [10, 48],
        [57, 95],
      ]) {
        const [x0, x1] = [at(a), at(b)].sort((u, v) => u - v);
        frame(m, [x0 + 0.3, x1 - 0.3], [foot, top + 0.4], 2.6, 1.3, skin);
        m.box([(x0 + x1) / 2, foot, 0.65], [x1 - x0 - 0.6, 2, 1.3], skin);
        m.fine = true;
        for (let i = 1; i < 8; i++) {
          const x = x0 + 2.8 + (i * (x1 - x0 - 5.6)) / 8;
          const odd = i % 3 === 0;
          m.box(
            [x, foot + 2 + (odd ? 0 : F), 0.75],
            [0.9, F * (odd ? 3.6 : 2.6), 0.25],
            blue,
          );
        }
        for (const y of [foot + F, foot + F * 2, foot + F * 3, foot + F * 4])
          m.box(
            [(x0 + x1) / 2, y - 0.2, 0.5],
            [x1 - x0 - 5.4, 0.45, 0.9],
            skin,
          );
        m.fine = false;
        // Pergola of steel slats over the roof terrace.
        slats(m, [x0, x1], top + 3.8, [-6, 2.4], 0.9, paint("#8d837a"));
        for (let x = x0 + 1; x < x1; x += 7)
          m.box([x, top, -3.4], [0.3, 3.6, 0.3], DARK);
        m.box([(x0 + x1) / 2, top, -5.4], [x1 - x0, 3, 0.4], red);
      }
      const x = (at(48) + at(57)) / 2;
      m.box([x, top, -4], [8, 4.6, 7], curtain("#34383a", "#3a4a50")(8, 4.6));
      m.box([x, top + 4.6, -1.4], [11, 1, 14], paint("#8f8b86", 0.1));
      door(m, x, 6, 3.2, DARK, 3);
    });
  // The end towards the yacht club is a pale round wall with the name.
  h.sign(1, 0, top - 4, "AZURE", 0.9, "#3c4650", false, 0.4);
  h.sign(0, -30, 4.6, "AZURE", 0.8, "#3c4650", false, 1.5);
}

/** Marina Residence: blue-grey bays, a tan portal and a round steel roof. */
function residence(p: Place) {
  const grey = "#93a5b5";
  const tan = "#cfae88";
  const skin = paint(grey, 0.14);
  const clay = paint(tan, 0.14);
  const F = 3.4;
  const slab = {
    out: 0.9,
    edge: skin,
    rail: "solid" as const,
    high: 0.35,
    thick: 0.5,
  };
  const h = new House(p, PLANS.residence, F, skin, {
    w: { look: windows(grey, "#2f4a68", 2.6, 0.36, 0.3) },
    b: { look: loggia(grey, { band: 0.12, inside: "#33424e", pane: 6 }), slab },
    g: { look: curtain(grey, "#35587a", { band: 0.24, pane: 1.3 }), out: 0.3 },
  });
  const foot = 6;
  const top = foot + F * 16;
  h.body(0, foot, windows(tan, "#4a3f36", 4, 0.2, 0.4)(40, foot));
  h.walls(
    [
      "w3 g4 w3",
      "w3 b8 w3",
      "w3 g4 w3",
      "w1",
      "w1",
      "g1",
      "g1",
      "w1",
      "w3 b5 w3",
      "w3 b8 w3",
      "w3 g4 w3",
      "w1",
      "w3 b5 w3",
      "g1",
      "w3 b5 w3",
      "w1",
    ],
    foot,
    top,
  );
  h.body(top, top + 1, skin);
  // Tan portal over the middle of both broad sides.
  for (const k of [1, 9])
    h.on(k, (m, l) => {
      const w = l * 0.62;
      const y = top - F * 3;
      for (const s of [-1, 1]) m.box([(s * w) / 2, 0, 0.9], [2, y, 1.8], clay);
      for (let i = 0; i < 4; i++)
        m.box([0, y - i * F, 0.9], [w + 2, 1.3, 1.8], clay);
    });
  const [cx, cz] = p.ring([[-194, 604]])[0];
  const m = p.m;
  m.solid(
    oval(12, 12, 20).map(([x, z]): Point => [x + cx, z + cz]),
    top,
    top + 3,
    louvres("#a9b4bd", 2, 0.4),
    skin,
  );
  turned(m, [cx, top + 3, cz], dome(17, 4.6, 6), metal("#9fa9b0", 0.12), 28);
}

/** The Cascades: two white fins over dark glass, wavy balconies, a wave roof. */
function cascades(p: Place) {
  const white = "#dedcd4";
  const skin = paint(white, 0.14);
  const F = 3.4;
  const slab = { out: 1.5, swell: 0.8, edge: skin, rail: BLUE };
  const h = new House(p, PLANS.cascades, F, skin, {
    p: { look: blank(white) },
    b: { look: loggia(white, { band: 0.1, inside: "#4a4d4c" }), slab },
    g: { look: curtain("#39444c", "#1f3a50", { band: 0.12, pane: 1.4 }) },
    w: { look: windows(white, "#2a4a68", 2.8, 0.38, 0.4) },
    n: {
      look: curtain("#7f98a8", "#235078", { band: 0.08, pane: 1.4 }),
      out: 0.3,
    },
  });
  const foot = 7;
  const top = foot + F * 15.5;
  h.body(0, foot, windows("#c9c7c0", "#33393c", 5, 0.2, 0.3)(80, foot));
  h.walls(
    [
      "b6 w3 n4 w3",
      "b5 w3 b5",
      "w3 n5 b6 w3",
      "b5 w3 b5",
      "b8 w2 p2 g7 p2 b9",
      "b7 n5 b7 n5 b7",
    ],
    foot,
    top,
  );
  h.body(top, top + 1, skin);
  h.on(4, (m, l) => {
    const at = (v: number) => -l / 2 + (v / 30) * l;
    m.box([at(11), 0, 0.4], [1.8, top + 9, 9], skin);
    m.box([at(20), 0, 1], [1.8, top + 6.5, 9], skin);
    m.bar(
      [
        [at(11), top + 8, 1],
        [at(11), top + 20, 1],
      ],
      0.22,
      skin,
      6,
      0.05,
    );
    // Wavy canopy hung from a mast by cables.
    const x0 = at(9);
    m.sheet(
      14,
      1,
      (u, v) => [
        x0 + u * 17,
        5.6 + Math.sin(u * 7) * 0.7 + u * 0.8,
        0.5 + v * 8,
      ],
      skin,
    );
    m.bar(
      [
        [x0 + 15, 0, 7],
        [x0 + 16.4, 15, 8],
      ],
      0.3,
      STEEL,
      8,
      0.12,
    );
    m.fine = true;
    for (const t of [0.15, 0.45, 0.75])
      m.bar(
        [
          [x0 + 16.4, 14.6, 8],
          [x0 + t * 17, 5.8, 7],
        ],
        0.05,
        STEEL,
        4,
      );
    m.fine = false;
    door(m, at(15.5), 7, 4, skin, 0.4);
  });
  // Flat roof edge on slats over the side with blue glass.
  h.on(5, (m, l) => {
    m.box([0, top + 3, -1], [l - 4, 0.5, 7], skin);
    slats(m, [-l / 2 + 2, l / 2 - 2], top + 3, [2.5, 4], 1, skin);
    for (const x of [-l / 3, 0, l / 3])
      m.box([x, top, -2], [0.6, 3, 0.6], skin);
  });
}

export function yacht(p: Place) {
  vida(p);
  emerald(p);
  millennium(p);
  yachtBay(p);
  horizon(p);
  azure(p);
  residence(p);
  cascades(p);
}
