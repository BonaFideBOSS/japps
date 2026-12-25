// The Waves B, ARY Marina View, Marina Byblos and the Dream Towers.
import { metal, paint } from "./coat";
import type { Point } from "./kit";
import {
  blank,
  CLEAR,
  curtain,
  curved,
  door,
  evenly,
  House,
  loggia,
  shops,
  windows,
} from "./marina-east-kit";
import { PLANS } from "./marina-east-plans";
import type { Place, Slab } from "./marina-west-kit";

const mid = (a: Point, b: Point): Point => [
  (a[0] + b[0]) / 2,
  (a[1] + b[1]) / 2,
];

/** The Waves B: eleven storeys with a round nose and a tall white blade. */
function wavesB(p: Place) {
  const white = "#cfd3d6";
  const skin = paint(white, 0.14);
  const F = 3.4;
  const base = new House(p, PLANS.wavesBase, 4.6, skin, {
    p: { look: blank("#ddd2bd") },
    g: { look: curtain("#5f7f7a", "#2f5a58", { pane: 2, band: 0.05 }) },
    s: { look: windows("#ddd2bd", "#3a3f40", 5, 0.6, 0.3) },
  });
  base.walls(
    ["g1", "g1", "g1", "g1", "g1", "g1", "g4 s2", "s3 p2", "s1"],
    -2,
    9.4,
  );
  base.belt(9, 9.8, 0.3);
  base.on(6, (m) => m.box([0, 6.6, 0.3], [9, 1.6, 0.3], paint("#c22a2a", 0.7)));
  const h = new House(p, PLANS.waves2, F, skin);
  const foot = 5;
  const top = foot + F * 10;
  h.body(
    -2,
    foot,
    curtain("#4d6a68", "#2f5a58", { pane: 2, band: 0.04 })(30, foot),
  );
  const slab: Slab = { out: 1.4, edge: skin, rail: CLEAR, thick: 0.45 };
  const rooms = curtain(white, "#2c6a90", { band: 0.16, pane: 1.6 });
  const plain = windows(white, "#2f5464", 5.2, 0.44, 0.52);
  curved(p, evenly(h.path(2, 6), 10), foot, top, F, rooms, slab);
  curved(p, evenly(h.path(6, 8), 3), foot, top, F, plain);
  curved(p, evenly(h.path(8, 14), 6), foot, top, F, rooms, slab);
  curved(
    p,
    evenly(h.path(14, 18), 6),
    foot,
    top,
    F,
    loggia(white, { band: 0.12, pane: 4 }),
    slab,
  );
  curved(p, evenly(h.path(18, 2), 8), foot, top, F, rooms, slab);
  h.m.plate({ y: top - 0.6, p: p.ring(h.ring) }, paint("#b9b3a6"));
  // The roof line falls from the tip of the blade and runs out along the side.
  const edge = evenly(p.ring(h.path(2, 9)), 16);
  h.m.sheet(
    16,
    1,
    (u, v) => {
      const [x, z] = edge[Math.round(u * 16)];
      return [x, top - 0.4 + v * (2.4 + 11 * Math.max(0, 1 - u * 2.1) ** 2), z];
    },
    skin,
  );
  h.on(1, (m) => m.box([0, 0, -2], [1.2, top + 13, 6.5], skin));
  h.m.solid(
    p.ring(h.ring).map(([x, z], _, all): Point => {
      const [cx, cz] = mid(all[4], all[17]);
      return [cx + (x - cx) * 0.6 + 6, cz + (z - cz) * 0.6 + 8];
    }),
    top,
    top + 3.4,
    skin,
    skin,
  );
}

/** ARY Marina View: pink granite and banded blue drums on a brown terrace. */
function ary(p: Place) {
  const pink = "#c4a09a";
  const skin = paint(pink, 0.14);
  const F = 3.35;
  const slab = { out: 1.4, swell: 0.4, edge: skin, rail: metal("#3f6f8c") };
  const h = new House(p, PLANS.ary, F, skin, {
    c: { look: curtain(pink, "#235f90", { band: 0.34, pane: 1.3 }), out: 0.7 },
    g: {
      look: curtain("#3c6a8c", "#235f90", { band: 0.1, pane: 1.3 }),
      out: 0.4,
    },
    b: { look: loggia(pink, { band: 0.1, inside: "#3f5666" }), slab },
    w: { look: windows(pink, "#28527a", 5, 0.44, 0.22) },
    p: { look: blank(pink) },
  });
  const brown = paint("#a9805f", 0.2);
  const foot = 8.6;
  const top = foot + F * 9;
  // Two storeys of terrace; the block above stands on short columns.
  const yard = new House(p, PLANS.ary, 4, brown);
  yard.body(
    -2,
    6.8,
    windows("#a9805f", "#4a3a30", 6, 0.55, 0.6)(60, 3.6),
    brown,
    2.4,
  );
  h.body(6.6, foot, paint("#5b4f4a"), undefined, -2);
  h.m.plate({ y: foot, p: p.ring(h.ring) }, skin);
  h.walls(
    [
      "c3 b5 c3",
      "c3 b6 c3 b4",
      "c4 b6 c4 p2 w8",
      "w6 p2 w6 c3",
      "c3 w6 c3",
      "w8 p2 b4 c3",
      "w7 b5 w7",
      "c3 w6 b5 w4",
    ],
    foot,
    top,
  );
  h.body(
    top,
    top + 1.4,
    curtain(pink, "#235f90", { band: 0.2 })(60, 1.4),
    undefined,
    -1.4,
  );
  h.sign(5, 0, 5.4, "ARY MARINA VIEW", 0.8, "#f0e6da", true, 2.7);
}

/** Marina Byblos: a cream grid, two floors of blue glass on top, a glass cleft. */
function byblos(p: Place) {
  const cream = "#dccbaa";
  const skin = paint(cream, 0.16);
  const F = 3.45;
  const h = new House(p, PLANS.byblos, F, skin, {
    w: { look: windows(cream, "#28465c", 3.4, 0.4, 0.44, 0.35) },
    t: { look: windows(cream, "#222e36", 3.4, 0.08, 0.4, 0.6) },
    g: { look: curtain("#8fb0bd", "#1f5a80", { band: 0.2, pane: 1.4 }) },
  });
  const foot = 8.4;
  const glass = foot + F * 6;
  const top = glass + F * 3;
  const stone = ["w1", "w1", "w1", "w1", "w1", "g1", "w1", "w1"];
  h.walls(["t1", "t1", "t1", "t1", "t1", "g1", "t1", "t1"], -1, foot, null);
  h.walls(stone, foot, glass, null);
  h.walls(["g1"], glass, top);
  h.belt(foot - 0.3, foot + 0.4, 0.5).belt(top + 0.2, top + 0.7, 1.3);
  h.on(5, (m) => {
    door(m, 0, 10, 4.4, skin, 7);
    m.box([0, 9.2, 0.4], [3.4, 2.6, 0.2], paint("#3a6fb0", 0.8));
  });
}

/** Dream Tower 1: bands of tan balconies, two horns, a green glass lens. */
function dream(p: Place) {
  const tan = "#cbb08d";
  const skin = paint(tan, 0.14);
  const F = 3.3;
  const base = new House(p, PLANS.dreamBase, 5, skin);
  // The shops in it and its garden walls are in marsa-dream.ts.
  base.body(-1, 5.8, blank(tan)(40, 5), paint("#c6b595"));
  const h = new House(p, PLANS.dream, F, skin, {
    w: { look: windows(tan, "#3a5c52", 3, 0.4, 0.5) },
    p: { look: blank(tan) },
  });
  const foot = 5;
  const top = foot + F * 27;
  const rooms = loggia(tan, {
    band: 0.3,
    inside: "#5f4f3d",
    pane: 5.5,
    pier: 0.06,
    depth: 1.6,
  });
  const slab: Slab = {
    out: 0.9,
    edge: skin,
    rail: "solid",
    high: 0.75,
    thick: 0.35,
  };
  h.wrap(foot, foot + F, windows(tan, "#3a4a46", 3, 0.4, 0.4), null);
  const y0 = foot + F;
  curved(p, evenly(h.path(0, 6), 12), y0, top, F, rooms, slab);
  curved(p, evenly(h.path(7, 14), 12), y0, top, F, rooms, slab);
  h.wall(6, "w3 p2 w3", y0, top);
  curved(
    p,
    evenly(h.path(14, 0), 6),
    y0,
    top,
    F,
    windows(tan, "#3a5c52", 3, 0.4, 0.5),
  );
  h.body(top, top + 3.2, skin);
  // Green glass cut on a curve under the roof of the eastern side.
  const arcs = evenly(h.path(7, 14), 20);
  const local = p.ring(arcs);
  const lens = curtain("#7f9f90", "#1f6a5c", { band: 0.14, pane: 1.5 })(40, F);
  h.m.sheet(
    16,
    1,
    (u, v) => {
      const [x, z] = local[2 + Math.round(u * 16)];
      // Six floors deep at its left end, rising in an arc to the right.
      const low = top - 1.4 - F * 6 * Math.sqrt(1 - u * u);
      return [x + 1.05, low + (top - 1 - low) * v, z - 1.05];
    },
    lens,
  );
  // Piers that end half-way up, and the horns over the narrow end.
  h.on(9, (m) => m.box([0, foot, 0.8], [3, F * 16, 1], skin));
  h.on(16, (m) => {
    m.sheet(
      8,
      1,
      (u, v) => [-4 + u * 9, top + 2 + v * (12 * (1 - u) ** 2 + 0.4), 0.8],
      skin,
    );
    m.sheet(
      8,
      1,
      (u, v) => [5 - u * 9, top + 2 + v * (12 * u ** 2 + 0.4), -0.2],
      skin,
    );
    m.box([-4, foot, 0.2], [1.2, top - foot + 13, 1.4], skin);
    m.box([4.6, foot, 0.4], [1.2, top - foot + 9.5, 1.6], skin);
    m.box([0, top, -22], [10, 4.5, 14], skin);
  });
  // Dream Tower 2, seven storeys along the side street.
  const low = new House(p, PLANS.dreamLow, 3.35, skin, {
    b: {
      look: loggia(tan, {
        band: 0.3,
        inside: "#54473a",
        pane: 5,
        pier: 0.08,
        depth: 1.5,
      }),
      slab: { out: 0.8, edge: skin, rail: "solid", high: 0.8, thick: 0.4 },
    },
    w: { look: windows(tan, "#3a6a5c", 2.8, 0.4, 0.42) },
    p: { look: blank(tan) },
  });
  low.body(0, 5, shops(tan, 5));
  const plans = [
    "p1",
    "w3 b12",
    "p1",
    "b1",
    "p1",
    "b1",
    "p1",
    "b1",
    "p1",
    "w1",
    "p1",
    "w1",
    "b1",
    "w1",
    "w1",
    "w4 b9 w4 b9 w4 b9 w4 b9 w4",
    "w1",
  ];
  low.walls(plans, 5, 25);
  low.body(25, 26.2, skin);
  low.on(15, (m) =>
    m.box(
      [-6, 25, -8],
      [24, 3.6, 9],
      windows(tan, "#3a6a5c", 3, 0.3, 0.3)(24, 3.6),
    ),
  );
  low.shopfront(1, 5, tan, ["#3a2f2a", "#3a2f2a"]);
  low.shopfront(5, 5, tan, ["#8a4fa0"]).shopfront(7, 5, tan, ["#2f8f8a"]);
  low.shopfront(3, 5, tan, ["#2f8fb0"]);
}

export function dreams(p: Place) {
  wavesB(p);
  ary(p);
  byblos(p);
  dream(p);
}
