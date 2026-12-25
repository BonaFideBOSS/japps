// Around the roundabout of Al Seba Street: Stella Maris, Orra Marina, Zumurud,
// Westside Marina, Jannah Place, Marina Pearl, Marina Living.
import { grow, louvres, paint } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import {
  BLUE,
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

/** Stella Maris, 209 m: white slabs that break like waves over dark glass. */
function maris(p: Place) {
  const F = 3.65;
  const white = paint("#e8e8e4", 0.16);
  const h = new House(p, PLANS.maris, F, white);
  const foot = 9;
  const top = foot + F * 52;
  h.body(
    0,
    foot,
    curtain("#4a4e52", "#2c3a44", { pane: 2.2, band: 0.06 })(30, 4.5),
  );
  h.wrap(foot, top, windows("#e8e8e4", "#22303c", 2.9, 0.15, 0.05, 1.1));
  h.belt(foot - 0.4, foot + 0.6, 2, white);
  const ring = p.ring(PLANS.maris);
  const n = ring.length;
  // Points along the outline, each with the direction away from the tower.
  const outer = grow(ring, 1);
  const spots: { at: Point; to: Point }[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [
      ring[i],
      ring[(i + 1) % n],
      outer[i],
      outer[(i + 1) % n],
    ];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(1, Math.round(l / 11));
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const at: Point = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const o: Point = [c[0] + (d[0] - c[0]) * t, c[1] + (d[1] - c[1]) * t];
      spots.push({ at, to: [o[0] - at[0], o[1] - at[1]] });
    }
  }
  const m = p.m;
  m.fine = true;
  const f = new Faces();
  for (let i = 1; i < 52; i++) {
    const y = foot + F * i;
    const path = spots.map(({ at, to }, k): Point => {
      const out =
        1.35 + 0.75 * Math.sin(k * 1.9 + i * 0.42) * Math.sin(i * 0.23 + k);
      return [at[0] + to[0] * out, at[1] + to[1] * out];
    });
    for (let k = 0; k < path.length; k++) {
      const [a, b] = [path[k], path[(k + 1) % path.length]];
      const [c, d] = [spots[k].at, spots[(k + 1) % path.length].at];
      f.quad(
        [a[0], y - 0.3, a[1]],
        [b[0], y - 0.3, b[1]],
        [b[0], y + 0.35, b[1]],
        [a[0], y + 0.35, a[1]],
      );
      f.quad(
        [d[0], y - 0.3, d[1]],
        [b[0], y - 0.3, b[1]],
        [a[0], y - 0.3, a[1]],
        [c[0], y - 0.3, c[1]],
      );
      f.quad(
        [c[0], y + 0.3, c[1]],
        [a[0], y + 0.3, a[1]],
        [b[0], y + 0.3, b[1]],
        [d[0], y + 0.3, d[1]],
      );
    }
  }
  f.into(m, white);
  m.fine = false;
  // White line up the groove on the landward side and a slanted glass crown.
  h.on(0, (g, l) =>
    g.box([l * 0.12, foot, 0.7], [0.7, top - foot + 4, 1.4], white),
  );
  h.on(4, (g) => g.box([0, foot, 0.7], [0.7, top - foot + 4, 1.4], white));
  const crown = curtain("#1c222a", "#1f2c3c", { pane: 1.4, band: 0.06 })(20, F);
  for (const [k, hi] of [
    [0, 13],
    [4, 10],
  ])
    h.on(k, (g, l) => {
      for (const s of [-1, 1])
        g.sheet(
          1,
          1,
          (u, v) => {
            const x =
              s < 0 ? -l / 2 + u * (l * 0.6) : l * 0.14 + u * (l * 0.36);
            const lift = s < 0 ? 0.45 + 0.55 * u : 1 - 0.5 * u;
            return [x, top - 0.5 + v * hi * lift, -0.3 - v * 1.4];
          },
          crown,
        );
    });
  h.body(top, top + 8, crown, paint("#3a3f45"), -1.2);
}

/** Orra Marina: waves of white balconies round both ends, row houses below. */
function orra(p: Place) {
  const white = "#dcdddb";
  const skin = paint(white, 0.14);
  const F = 3.35;
  const ring = PLANS.orra;
  const slab = { out: 1.4, swell: 0.7, edge: skin, rail: CLEAR };
  const h = new House(p, ring, F, skin, {
    p: { look: blank(white) },
    g: {
      look: curtain("#5c8f99", "#28606e", { band: 0.1, pane: 1.3 }),
      out: 0.2,
    },
    b: { look: loggia(white, { band: 0.12, inside: "#3a4348" }), slab },
    w: { look: windows(white, "#2f4a54", 2.6, 0.36, 0.3) },
    r: { look: windows(white, "#33434a", 2.2, 0.14, 0.1, 0.8) },
  });
  const foot = 9.5;
  const top = foot + F * 28;
  h.body(0, foot, curtain("#8d9091", "#33434a", { pane: 2.4 })(40, 4.7));
  const long = "b6 g1 w3 b7 g2 b7 w3 g1 b6";
  h.walls(
    ["r1", long, "r1", "r1", "r1", "r1", "r1", long, "r1", "r1", "r1", "r1"],
    foot,
    top,
  );
  // The balconies of both round ends swing in and out from floor to floor.
  const local = p.ring(ring);
  const ends = [
    [8, 9, 10, 11, 0, 1],
    [2, 3, 4, 5, 6, 7],
  ].map((list) => list.map((i) => local[i]));
  const far = grow(local, 1);
  const outs = [
    [8, 9, 10, 11, 0, 1],
    [2, 3, 4, 5, 6, 7],
  ].map((list) => list.map((i) => far[i]));
  const m = p.m;
  m.fine = true;
  const [f, g] = [new Faces(), new Faces()];
  ends.forEach((base, e) => {
    for (let i = 0; i <= 28; i++) {
      const y = foot + F * i;
      const path: Point[] = [];
      for (let k = 0; k + 1 < base.length; k++)
        for (let j = 0; j < 3; j++) {
          const t = j / 3;
          const mix = (q: Point[], a: number) =>
            q[k][a] + (q[k + 1][a] - q[k][a]) * t;
          const [x, z, u, v] = [
            mix(base, 0),
            mix(base, 1),
            mix(outs[e], 0),
            mix(outs[e], 1),
          ];
          const o = 1.5 + 0.7 * Math.sin((k + t) * 2.6 + i * Math.PI);
          path.push([x + (u - x) * o, z + (v - z) * o]);
        }
      f.slab(path, y - 0.45, y + 0.35);
      g.band(path, y + 0.35, y + 1.1);
    }
  });
  f.into(m, skin);
  g.into(m, CLEAR);
  m.fine = false;
  // Louvred plant floors under a thin round disc.
  h.body(top, top + 5.2, louvres("#c4c6c6", 1.2, 0.5));
  h.belt(top + 5.2, top + 6.2, 1.8, skin);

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

/** Zumurud Tower: pink stone, blue balconies in a deep bay, a glass turret. */
function zumurud(p: Place) {
  const pink = "#cfae94";
  const skin = paint(pink, 0.14);
  const F = 3.3;
  const h = new House(p, PLANS.zumurud, F, skin, {
    p: { look: blank(pink) },
    w: { look: windows(pink, "#2c4c68", 3, 0.42, 0.5) },
    l: {
      look: loggia(pink, { band: 0.1, inside: "#5a4b40", depth: 1.7 }),
      rail: BLUE,
    },
    r: { look: windows(pink, "#33505c", 2.4, 0.42, 0.12) },
    c: {
      look: loggia(pink, { band: 0.1, inside: "#5a4b40" }),
      slab: { out: 1.3, edge: skin, rail: "solid", high: 0.4, thick: 0.6 },
    },
  });
  const foot = 5;
  const mid = foot + F * 8;
  const top = foot + F * 28;
  h.body(0, foot, shops(pink, foot));
  const long = "c2 w6 l5 l5 l5 w6 c2";
  const wide = "c2 w3 l5 l5 l5 l5 l5 w3 c2";
  const ends = "c2 r15 c2";
  h.walls([wide, ends, wide, ends], foot, mid, null);
  h.walls([long, ends, long, ends], mid, top);
  const glass = curtain("#5d7f98", "#2a5a80", { pane: 1.4, band: 0.1 });
  h.body(top, top + 5, glass(37, F), undefined, -0.7);
  h.on(3, (m, l) => {
    m.box([-l / 2 + 3.2, top - F, -4], [6, 17, 8], glass(6, F));
    m.box([-l / 2 + 0.6, top - F, -4], [0.9, 17.8, 8.6], skin);
  });
  h.sign(3, 2, 4.4, "ZUMURUD TOWER", 0.7, "#5c4636", false, 0.4);
  // Nine storeys against its north-western end.
  const low: Point[] = [
    [-613.6, 837.3],
    [-600.8, 848.6],
    [-587.6, 833.9],
    [-600.5, 822.6],
  ];
  const b = new House(p, low, F, skin, {
    b: { look: loggia(pink, { band: 0.34, inside: "#4d5a60", pane: 4 }) },
    r: { look: windows(pink, "#33505c", 2.4, 0.42, 0.12) },
  });
  b.body(0, foot, shops(pink, foot)).walls(
    ["b1", "", "b1", "r1"],
    foot,
    foot + F * 8,
  );
  b.body(foot + F * 8, foot + F * 8 + 1.2, skin);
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
  maris(p);
  orra(p);
  zumurud(p);
  jannahPlace(p);
  living(p);
}
