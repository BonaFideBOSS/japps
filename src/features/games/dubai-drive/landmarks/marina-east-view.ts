// Marina View Towers, La Verda, City Premiere, Radisson Blu Residence, Sukoon
// Tower, Marina View Hotel Apartments and Marina Diamond 1 and 4.
import { louvres, metal, paint, weave } from "./coat";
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
  loggia,
  pool,
  shops,
  slats,
  TEAL,
  WARM,
  windows,
} from "./marina-east-kit";
import { PLANS } from "./marina-east-plans";
import type { Place, Slab } from "./marina-west-kit";

/** Marina View Towers: white grids, dark glass stripes, curved sails on top. */
function views(p: Place) {
  const white = "#dedbd0";
  const skin = paint(white, 0.18);
  const F = 3.35;
  const slab: Slab = {
    out: 0.9,
    edge: skin,
    rail: "solid",
    high: 0.5,
    thick: 0.45,
  };
  const kinds = {
    p: { look: blank(white) },
    s: {
      look: loggia(white, {
        band: 0.2,
        inside: "#4f5650",
        pane: 3.4,
        pier: 0.14,
        depth: 1.3,
      }),
      rail: CLEAR,
    },
    g: {
      look: curtain("#3a5a60", "#1f3f48", { band: 0.16, pane: 1.3 }),
      out: 0.3,
    },
    b: { look: loggia(white, { band: 0.12, inside: "#4f5650" }), slab },
    w: { look: windows(white, "#2c4a50", 3, 0.42, 0.4) },
    // Wide bowed balconies of the lower tower, to the water and to the road.
    r: {
      look: loggia(white, { band: 0.12, inside: "#4f5650", pane: 4 }),
      slab: { ...slab, swell: 1.6, rail: CLEAR, high: 1 },
    },
  };
  const base = new House(p, PLANS.viewBase, 4.2, skin, {
    p: { look: blank(white) },
    g: { look: curtain(white, "#2f4f58", { band: 0.42, pane: 1.8 }) },
    l: { look: loggia(white, { band: 0.36, inside: "#4f5650", pane: 6 }) },
    s: { look: windows(white, "#4f5650", 5, 0.12, 0.14, 1.6) },
  });
  base.body(
    -2,
    4.8,
    windows("#c9c1ae", "#4a463c", 5, 0.1, 0.16, 1.4)(100, 4.8),
    skin,
  );
  const land: Point[] = [
    [268, -122.6],
    [292.9, -101.5],
    [299.4, -102.7],
    [327.4, -129.5],
    [292, -157],
  ];
  const block = new House(p, land, 4.2, skin, kinds);
  block.walls(["w3 g8 w3", "w1", "w2 g14 w2", "w3 g6 b5 w5", ""], 4.8, 13.2);
  block.body(13.2, 14, skin);
  pool(
    p,
    [
      [264.3, -162.1],
      [276.7, -151],
      [282.9, -157.2],
      [268.1, -170.7],
    ],
    4.7,
  );
  for (const [ring, floors, foot] of [
    [PLANS.viewA, 20, 13.8],
    [PLANS.viewB, 10, 9],
  ] as const) {
    const h = new House(p, ring, F, skin, kinds);
    const top = foot + F * floors;
    h.body(0, foot, windows(white, "#2f4f58", 3.4, 0.36, 0.3)(60, 4.2));
    const a = "b2 s10 g5 s10 b2";
    const b = floors > 10 ? "b2 s6 g6 s6 b2" : "b4 r12 b4";
    h.walls([a, b, a, b], foot, top);
    h.body(top, top + 3.2, skin);
    // Sails sweep up along the two long sides.
    const sail = (k: number, up: 1 | -1, high: number) =>
      h.on(k, (m, l) =>
        m.sheet(
          12,
          1,
          (u, v) => [
            -l / 2 + u * l,
            top + 3 + v * (0.6 + high * (up > 0 ? u : 1 - u) ** 2.6),
            0.15,
          ],
          skin,
        ),
      );
    // One over the eastern corner, one over the western.
    sail(0, -1, 8.6);
    sail(2, -1, 8.6);
    for (const k of [0, 1, 2, 3])
      h.on(k, (m) => {
        // Panel with an anchor above the dark stripe.
        m.box([0, top - 0.6, 0.5], [7, 5, 0.6], skin);
        m.bar(
          [
            [0, top + 0.6, 0.9],
            [0, top + 3.2, 0.9],
          ],
          0.12,
          DARK,
          4,
        );
        m.bar(
          [
            [-1.3, top + 1.4, 0.9],
            [0, top + 0.6, 0.9],
            [1.3, top + 1.4, 0.9],
          ],
          0.12,
          DARK,
          4,
        );
      });
  }
  // Tower 2 steps down to the water in three terraces.
  for (const [out, y] of [
    [9, 13.4],
    [14, 9.4],
  ]) {
    const step: Point[] = [
      [222.5, -210.5],
      [222.5 - out * 0.7, -210.5 - out * 0.7],
      [203.7 - out * 0.7, -193.5 - out * 0.7],
      [203.7, -193.5],
    ];
    const s = new House(p, step, 4.2, skin, kinds);
    s.walls(["w1", "b3 g8 b3", "w1", ""], y - 4.4, y);
    s.body(y, y + 1, skin);
  }
  // Striped awnings and steel posts of the restaurants on the promenade.
  base.on(0, (m, l) => {
    const stripes = weave("#e6e2d6", "#4a4a44", 1, 0.2);
    m.sheet(
      1,
      1,
      (u, v) => [-l / 2 + 8 + u * 36, 4.6 - v * 1.2, 0.4 + v * 4],
      stripes,
      [36, 4],
    );
  });
  base.on(7, (m, l) =>
    m.sheet(
      1,
      1,
      (u, v) => [-l / 2 + 1 + u * (l - 2), 4.6 - v * 1.2, 0.4 + v * 4],
      weave("#e6e2d6", "#4a4a44", 1, 0.2),
      [l - 2, 4],
    ),
  );
}

/** La Verda: white panels, teal glass, a belt of terraces, a roof frame. */
function verda(p: Place) {
  const white = "#e3e3de";
  const skin = paint(white, 0.18);
  const F = 3.78;
  const slab: Slab = { out: 1.4, edge: skin, rail: BLUE, thick: 0.4 };
  const h = new House(p, PLANS.verda, F, skin, {
    p: { look: blank(white) },
    g: {
      look: curtain("#7fa9b4", "#1f6f8c", { band: 0.08, pane: 1.3 }),
      out: 0.3,
    },
    w: { look: windows(white, "#2a6a84", 2.6, 0.4, 0.4) },
    b: { look: loggia(white, { band: 0.12, inside: "#44525a" }), slab },
  });
  const foot = 12;
  const belt = foot + F * 18;
  const top = belt + 4 + F * 6;
  h.body(0, foot, windows(white, "#33454c", 3.4, 0.2, 0.3)(28, 4));
  const rows = [
    "b5 g5 w4 g3 b5",
    "b6 g3 w3 b6",
    "b5 g3 w4 g5 b5",
    "b6 w3 g3 b6",
  ];
  h.walls(rows, foot, belt, null).walls(rows, belt + 4, top);
  h.body(
    belt,
    belt + 4,
    loggia(white, {
      band: 0.1,
      inside: "#4c5a60",
      pane: 5,
      pier: 0.16,
      depth: 2,
    })(28, 4),
    undefined,
    -0.8,
  );
  h.belt(belt - 0.4, belt + 0.6, 0.9)
    .belt(belt + 3.6, belt + 4.4, 0.9)
    .belt(foot - 0.4, foot + 0.6, 1.6);
  h.body(top, top + 1, skin);
  h.on(0, (m) => {
    m.box(
      [0, top, -14],
      [16, 4, 14],
      windows(white, "#2a6a84", 3, 0.4, 0.4)(16, F),
    );
    for (const x of [-9, -3, 3, 9])
      for (const z of [-6, -22]) m.box([x, top, z], [0.7, 9, 0.7], skin);
    for (const z of [-6, -22]) m.box([0, top + 8.6, z], [19, 0.7, 0.7], skin);
    slats(m, [-9, 9], top + 9, [-22, -6], 1.6, skin);
  });
  // Villas of three storeys towards the water, with timber screens.
  const villas: Point[] = [
    [356, -271.5],
    [326, -241.5],
    [332.5, -235],
    [361.2, -264.1],
  ];
  const v = new House(p, villas, 3.6, skin, {
    l: {
      look: loggia(white, { band: 0.16, inside: "#3f4a4e", depth: 1.8 }),
      rail: BLUE,
    },
    t: { look: () => louvres("#a5683c", 3, 0.24) },
    p: { look: blank(white), out: 0.5 },
  });
  v.walls(
    ["p1 l6 t2 p1 l6 t2 p1 l6 t2 p1 l6 t2 p1", "p1 l5 p1", "", "p1 l5 p1"],
    -2,
    10.8,
  );
  v.body(10.8, 11.6, skin);
  // Entrance on the land side: a white box with blue slots over the drive.
  h.on(3, (m) => {
    m.box([3, 5.6, 7], [18, 2.6, 13], skin);
    m.box([3, 8.2, 9], [9, 5, 8], skin);
    for (const x of [0.4, 3, 5.6])
      m.box([x, 9.4, 13.05], [1.1, 3, 0.1], paint("#4a5cff", 1));
    for (const x of [-4, 10])
      for (const z of [4, 12]) m.box([x, 0, z], [0.8, 5.6, 0.8], skin);
    m.box([3, 5.5, 7], [14, 0.1, 9], WARM);
    door(m, 3, 8, 4, skin, 0.4);
  });
  for (const ring of [PLANS.verdaHut1, PLANS.verdaHut2])
    new House(p, ring, 4, skin)
      .body(0, 4.4, windows(white, "#7a7d78", 4, 0.4, 0.6)(20, 4.4), skin)
      .belt(4.1, 4.8, 0.2);
}

/** City Premiere: grey stone in steps, bowed balconies, an arch at the foot. */
function premiere(p: Place) {
  const grey = "#bfc0c0";
  const skin = paint(grey, 0.16);
  const slate = paint("#7d8086", 0.14);
  const F = 3.35;
  const round: Slab = {
    out: 1.2,
    swell: 1,
    edge: slate,
    rail: "solid",
    high: 0.6,
    thick: 0.45,
  };
  const kinds = {
    p: { look: blank(grey) },
    w: { look: windows(grey, "#2c5c66", 2.6, 0.44, 0.5) },
    g: {
      look: curtain("#7fa3a8", "#1f6570", { band: 0.08, pane: 1.3 }),
      out: 0.35,
    },
    r: { look: loggia(grey, { band: 0.12, inside: "#4c5256" }), slab: round },
    b: {
      look: loggia(grey, { band: 0.12, inside: "#4c5256" }),
      slab: { ...round, swell: 0 },
    },
  };
  const c: Point = [347.6, -179.1];
  const inset = (kx: number, kz: number): Point[] =>
    PLANS.premiere.map(([x, z]) => {
      // Along and across the long axis of the plan.
      const [ux, uz] = [-0.694, -0.72];
      const [dx, dz] = [x - c[0], z - c[1]];
      const [a, b] = [dx * ux + dz * uz, dx * -uz + dz * ux];
      return [
        c[0] + a * kx * ux - b * kz * uz,
        c[1] + a * kx * uz + b * kz * ux,
      ];
    });
  const y = [0, 14, 14 + F * 16, 14 + F * 24, 14 + F * 29, 14 + F * 32];
  const long = "b4 w3 g3 w4 r5 w4 g3 r5 w4 g3 w3 b4";
  const rows = [long, "b3 g3 r7 g3 b3", long, "b3 g3 r7 g3 b3"];
  new House(p, PLANS.premiere, 4.6, skin).body(
    0,
    y[1],
    windows(grey, "#2c5c66", 3.6, 0.3, 0.36)(42, 4.6),
  );
  new House(p, PLANS.premiere, F, skin, kinds).walls(rows, y[1], y[2]);
  new House(p, inset(0.9, 0.92), F, skin, kinds).walls(rows, y[2], y[3]);
  new House(p, inset(0.74, 0.8), F, skin, kinds).walls(
    [
      "w4 r5 w3 g4 w3 r5 w4",
      "w3 g3 r5 g3 w3",
      "w4 r5 w3 g4 w3 r5 w4",
      "w3 g3 r5 g3 w3",
    ],
    y[3],
    y[4],
  );
  new House(p, inset(0.52, 0.62), F, skin, kinds).walls(
    ["w3 g5 w3", "w2 g5 w2"],
    y[4],
    y[5],
  );
  for (const [k, i] of [
    [1, 2],
    [0.9, 3],
    [0.74, 4],
    [0.52, 5],
  ])
    new House(p, inset(k, k === 1 ? 1 : k + 0.06), F, skin).belt(
      y[i],
      y[i] + 1.3,
      0.35,
    );
  // Lantern on four posts at the very top.
  const lamp = new House(p, inset(0.24, 0.4), F, skin);
  lamp
    .body(y[5], y[5] + 2.6, louvres("#7d8086", 1.2, 0.3), skin)
    .body(
      y[5] + 2.6,
      y[5] + 6.4,
      curtain(grey, "#1f6570", { band: 0.3 })(10, 3.8),
      skin,
      0.6,
    );
  const h = new House(p, PLANS.premiere, F, skin);
  h.on(3, (m) => {
    // Round arch of teal glass between two piers over the door.
    m.box([0, 0, 0.6], [9.6, y[1] + 2, 1.2], skin);
    m.sheet(
      12,
      1,
      (u, v) => [
        Math.cos(Math.PI * (1 - u)) * 3.2 * (0.02 + v),
        y[1] - 2.6 + Math.sin(Math.PI * u) * 3.2 * v,
        1.26,
      ],
      metal("#2f6f78"),
    );
    for (const at of [2, 6, 9.4])
      m.box(
        [0, at, 1.1],
        [6.4, 2, 0.3],
        curtain("#7fa3a8", "#1f6570", { pane: 1.4 })(6.4, 2),
      );
    door(m, 0, 5, 3.4, skin, 3);
  });
  h.sign(3, 0, y[1] + 1.4, "CITY PREMIERE", 0.9, "#5a5d60", false, 1.4);
}

/** Radisson Blu Residence: ribbons of blue glass and a pink stone core. */
function radisson(p: Place) {
  const stone = "#cdb5a0";
  const silver = "#a7abb0";
  const skin = paint(stone, 0.16);
  const pale = paint(silver, 0.12);
  const F = 3.6;
  const slab: Slab = { out: 1.2, edge: pale, rail: BLUE, thick: 0.6 };
  const h = new House(p, PLANS.radisson, F, skin, {
    p: { look: blank(stone) },
    g: {
      look: curtain(silver, "#1f4a8a", { band: 0.34, pane: 1.6 }),
      out: 0.4,
    },
    b: { look: loggia(silver, { band: 0.2, inside: "#22303f" }), slab },
    w: { look: windows(stone, "#2b3f5c", 5, 0.5, 0.16) },
    s: { look: windows(stone, "#8f9196", 30, 0.86, 0) },
  });
  const foot = 15;
  const top = foot + F * 20;
  h.body(0, foot, windows(stone, "#24508a", 4, 0.4, 0.2)(40, 5));
  h.walls(
    ["s8 b3 g6 b3 g5", "s1", "s5 g5 b4 g6", "g7 b8 g7", "g6 b4 g3", "b4 g6 b4"],
    foot,
    top,
  );
  h.body(top, top + 5, louvres(silver, 2, 0.5), undefined, -0.4);
  h.on(1, (m, l) => {
    // The stone core rises beside the glass and carries the name.
    m.box(
      [0, 0, -3],
      [l + 8, top + 5, 8],
      windows(stone, "#9a8472", 40, 0.88, 0)(12, F),
    );
  });
  [..."RADISSON BLU"].forEach((letter, i) => {
    if (letter !== " ")
      h.sign(1, 0, top - 2 - i * 2.6, letter, 2, "#274a8c", true, 1.3);
  });
  // Podium of three storeys on square stone columns, terraces to the west.
  const b = new House(p, PLANS.radissonBase, 4.6, skin, {
    l: {
      look: loggia(stone, {
        band: 0.3,
        inside: "#5f5a55",
        pane: 6,
        pier: 0.14,
        depth: 2,
      }),
      rail: TEAL,
    },
    w: { look: windows(stone, "#24508a", 4, 0.4, 0.2) },
  });
  b.body(0, 6, windows(stone, "#4a4640", 6, 0.08, 0.2, 2.2)(30, 6));
  b.walls(["l1", "w1", "l1", "l1"], 6, 15).body(15, 16, skin);
  pool(
    p,
    [
      [364.2, -65.6],
      [373.8, -76.5],
      [380.8, -70.4],
      [371.1, -59.5],
    ],
    15.2,
  );
  pool(
    p,
    [
      [376, -79.8],
      [380.1, -84.2],
      [387.7, -77.3],
      [383.6, -72.9],
    ],
    15.2,
  );
  h.on(3, (m, l) =>
    m.box([l / 2 - 5, 6.4, 0.6], [2.6, 3.6, 0.3], paint("#e0762f", 0.8)),
  );
  h.sign(4, 0, 13.4, "RADISSON BLU RESIDENCE", 0.7, "#274a8c", true, 0.4);
}

/** Sukoon Tower: sand stone, bands of dark glass, balconies on the corners. */
function sukoon(p: Place) {
  const sand = "#d9c5a4";
  const skin = paint(sand, 0.16);
  const F = 3.55;
  const slab: Slab = { out: 1.4, edge: skin, rail: CLEAR, thick: 0.4 };
  const h = new House(p, PLANS.sukoon, F, skin, {
    p: { look: blank(sand) },
    w: { look: windows(sand, "#23454e", 2.8, 0.42, 0.5) },
    r: { look: windows(sand, "#23454e", 2.2, 0.44, 0.06) },
    b: { look: loggia(sand, { band: 0.12, inside: "#5f5442" }), slab },
    g: {
      look: curtain("#5f8088", "#1f4a58", { band: 0.1, pane: 1.3 }),
      out: 0.5,
    },
  });
  const foot = 13;
  const top = foot + F * 20;
  h.body(0, foot, windows(sand, "#9a8a6c", 5, 0.4, 0.7)(28, 4.4));
  const side = "b3 r5 b3 w4 w4 b3 r5 b3";
  h.walls([side, "b3 r4 g7 r4 b3", side, "b3 r5 b3 w3 b3 r5 b3"], foot, top);
  h.body(
    top,
    top + 3.6,
    windows(sand, "#23454e", 2.8, 0.5, 0.5)(28, 3.6),
    undefined,
    -0.6,
  );
  h.belt(top + 3.4, top + 4.2, 0.3);
  const b = new House(p, PLANS.sukoonBase, 4.4, skin, {
    p: { look: blank(sand) },
    g: { look: curtain(sand, "#23454e", { band: 0.3, pane: 1.8 }), out: -0.6 },
    w: { look: windows(sand, "#23454e", 3, 0.4, 0.5) },
  });
  b.body(0, 5, shops(sand, 5)).walls(["w1", "", "p2 g8 p1 g6 p2", "w1"], 5, 13);
  b.body(13, 14.4, skin);
  pool(
    p,
    [
      [429.2, -120.1],
      [439.6, -130.7],
      [445.8, -125.4],
      [435.7, -114.3],
    ],
    13.6,
  );
  b.sign(2, 2, 11.4, "SUKOON TOWER", 1.1, "#7a5a3c", false, 0.3);
  b.sign(3, 0, 11.4, "SUKOON TOWER", 1.1, "#7a5a3c", false, 0.3);
  b.shopfront(2, 5, sand, ["#7a1f3c", "#e6e0d0", "#2f8a5a"]);
  h.shopfront(0, 5, sand, ["", "", ""]);
  // Medcare: pale stone, tall panes behind two storeys.
  const m = new House(p, PLANS.medcare, 5, paint("#dfd2c0", 0.16), {
    p: { look: blank("#dfd2c0") },
    g: { look: curtain("#e6e6e2", "#8fa9b4", { band: 0.04, pane: 1.6 }) },
  });
  m.body(-1, 0.2, paint("#dfd2c0"));
  m.walls(
    ["p1", "p2 g5 p2 g5 p1 g8 p2", "p2 g5 p2 g5 p1 g8 p2", "p1"],
    0,
    11.4,
  );
  m.body(11.4, 13, paint("#dfd2c0", 0.16));
  for (const k of [1, 2]) {
    m.on(k, (f, l) =>
      f.box([1, 10, 0.4], [l * 0.8, 1.9, 0.4], paint("#efeae0", 0.6)),
    );
    m.sign(k, 1, 10.95, "MEDCARE MEDICAL CENTRE", 0.95, "#8a1f4a", true, 0.65);
  }
}

/** Marina View Hotel Apartments: white panels, mirror strips, red letters. */
function hotel(p: Place) {
  const white = "#d9dad8";
  const skin = paint(white, 0.16);
  const F = 3.5;
  const h = new House(p, PLANS.viewHotel, F, skin, {
    p: { look: blank(white) },
    g: {
      look: curtain("#3f5f68", "#1f4450", { band: 0.12, pane: 1.4 }),
      out: 0.3,
    },
    r: { look: curtain(white, "#1f4450", { band: 0.4, pane: 1.4 }) },
    w: { look: windows(white, "#24505c", 3, 0.42, 0.3) },
  });
  const top = 6 + F * 11;
  h.body(0, 6, curtain(white, "#24505c", { band: 0.24, pane: 2 })(48, 3));
  const long = "r5 p4 g14 w5 p1 g9 r5";
  h.walls([long, "r4 p6 r4", "r5 g9 p1 w5 g14 p4 r5", "r4 p6 r4"], 6, top);
  h.body(top, top + 1.6, skin);
  for (const k of [1, 3])
    h.on(k, (m) => m.box([0, 6, 0.5], [5.6, top - 4.4, 1.4], skin));
  h.on(0, (m) => {
    m.fine = true;
    slats(m, [12, 23], top + 2.6, [-6, 2.4], 1.1, skin);
    m.fine = false;
  });
  // The name runs down the white pier next to the corner, on both long sides.
  const piers = [
    [0, -16.2],
    [2, 16.2],
  ] as const;
  [..."MARINA VIEW"].forEach((c, i) => {
    if (c === " ") return;
    for (const [k, x] of piers)
      h.sign(k, x, top - 4 - i * 2.4, c, 1.8, "#c9262c", true, 0.2);
  });
  for (const [k, x] of piers)
    h.sign(k, x, top - 32, "HOTEL", 0.9, "#3a3c3e", false, 0.2);
  const b = new House(p, PLANS.viewHotelLow, 4.6, paint("#a9adb0", 0.12));
  b.body(
    -1,
    10,
    curtain("#a9adb0", "#24505c", { band: 0.4, pane: 2 })(30, 4.6),
    paint("#8f9294"),
  ).belt(9.4, 11, 0.3);
  b.sign(5, 0, 5.4, "MARINAVIEW", 0.8, "#c9262c", true, 0.5);
}

/** Marina Diamond 1 and 4: metal panels, bowed glass, stepped balconies. */
function diamonds(p: Place) {
  const white = "#cfd1d2";
  const skin = paint(white, 0.14);
  const slate = "#a3a8ae";
  const F = 3.45;
  const h = new House(p, PLANS.diamond1, F, skin, {
    p: { look: blank(white) },
    q: { look: blank(slate), out: 0.3 },
    g: {
      look: curtain("#4f86a0", "#1f5a80", { band: 0.1, pane: 1.3 }),
      out: 0.3,
    },
    w: { look: windows(slate, "#2f5a7c", 2.6, 0.42, 0.45), out: 0.3 },
    l: {
      look: loggia(white, {
        band: 0.3,
        inside: "#55585a",
        pane: 4,
        pier: 0.14,
        depth: 1.3,
      }),
    },
    c: {
      look: loggia(white, { band: 0.1, inside: "#55585a" }),
      slab: { out: 1.2, swell: 0.6, edge: skin, rail: "solid", high: 0.55 },
    },
  });
  const foot = 5;
  const top = foot + F * 14;
  h.body(0, foot, shops(white, foot));
  const long = "c4 w4 g5 w4 l16 w4 g5 w3";
  h.walls(
    [long, "c4 g6 w4 c4", "w3 g5 w4 l16 w4 g5 w4 c4", "c4 w4 g6 c4"],
    foot,
    top,
  );
  h.body(top, top + 2, skin);
  h.on(0, (m) => m.box([0, top + 2, -10], [16, 3, 9], skin));
  const low = new House(p, PLANS.diamond1Low, 3.7, skin, {
    l: {
      look: loggia(white, {
        band: 0.32,
        inside: "#55585a",
        pane: 5,
        depth: 1.4,
      }),
      rail: BLUE,
    },
    w: { look: windows(slate, "#2f5a7c", 2.6, 0.42, 0.45) },
  });
  low
    .body(0, 4.4, windows(white, "#4c5458", 4, 0.3, 0.4)(30, 4.4))
    .walls(["w2 l6 w2", "", "w2 l6 w2", "w1 l3 w1"], 4.4, 15.5);
  low.body(15.5, 16.6, skin);
  // Marina Diamond 4: its street side is bowed, balconies climb both edges.
  const d = new House(p, PLANS.diamond4, F, skin, {
    p: { look: blank(white) },
    w: { look: windows(white, "#254a66", 2.8, 0.4, 0.4) },
    b: {
      look: loggia(white, { band: 0.12, inside: "#55585a" }),
      slab: { out: 1.4, edge: skin, rail: "solid", high: 0.45, thick: 0.5 },
    },
    g: { look: curtain("#3f688a", "#1f4f80", { band: 0.08, pane: 1.4 }) },
  });
  const f4 = 13;
  const t4 = f4 + F * 17;
  d.body(0, 5, shops(white, 5));
  d.wrap(5, f4, curtain(white, "#2f6f96", { band: 0.4, pane: 1.8 }), null);
  d.belt(f4 - 0.6, f4 + 1, 0.8);
  const face = evenly(d.path(2, 6), 14);
  const glass = curtain("#3f688a", "#1f4f80", { band: 0.08, pane: 1.4 });
  const stepped: Slab = {
    out: 1.1,
    edge: skin,
    rail: "solid",
    high: 0.4,
    thick: 0.45,
  };
  const rooms = loggia(white, { band: 0.14, inside: "#55585a" });
  for (const [i, j, look, s] of [
    [0, 1, windows(white, "#254a66", 2.4, 0.4, 0.4), undefined],
    [1, 3, rooms, stepped],
    [3, 6, glass, undefined],
    [6, 8, rooms, stepped],
    [8, 11, glass, undefined],
    [11, 13, rooms, stepped],
    [13, 14, windows(white, "#254a66", 2.4, 0.4, 0.4), undefined],
  ] as const)
    curved(p, face.slice(i, j + 1), f4, t4, F, look, s);
  d.wall(0, "p2 b4 w4 g5 w4 g5 w4 b4 p2", f4, t4)
    .wall(1, "w4 p1 b5 p10", f4, t4)
    .wall(6, "p10 b5 p1 w4", f4, t4);
  d.m.plate({ y: t4 - 0.6, p: p.ring(d.ring) }, paint("#b9b3a6"));
  // Curved parapet, highest over the eastern corner.
  const local = p.ring(face);
  d.m.sheet(
    14,
    1,
    (u, v) => [
      local[Math.round(u * 14)][0],
      t4 - 0.4 + v * (1.6 + 2.4 * Math.sin(u * Math.PI)),
      local[Math.round(u * 14)][1],
    ],
    skin,
  );
  d.on(6, (m, l) => m.box([-l / 2 + 3.4, t4 - 0.6, 0], [6.8, 3.6, 0.8], skin));
  d.sign(3, 3, 5.4, "MARINA DIAMOND 4", 0.8, "#2b2e31", false, 1);
  d.shopfront(4, 5, white, ["#c21f2e"])
    .shopfront(5, 5, white, ["#2b2e31"])
    .shopfront(3, 5, white, [""]);
  pool(
    p,
    [
      [544.6, -269.5],
      [555.1, -280.1],
      [561.3, -274.7],
      [551.1, -263.7],
    ],
    0.1,
  );
}

export function views2(p: Place) {
  views(p);
  verda(p);
  premiere(p);
  radisson(p);
}
export function diamonds2(p: Place) {
  sukoon(p);
  hotel(p);
  diamonds(p);
}
