// Dubai Marina Towers, the first six towers of the Marina by the north basin:
// two with a lantern under white ribs, two with a pointed arch, two with a
// screen of stars, and the houses on the arcades round their gardens.
import {
  dome,
  facade,
  lamp,
  metal,
  oval,
  paint,
  turned,
  type Vec,
  weave,
} from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import {
  type Bay,
  blank,
  boxOf,
  clad,
  type Place,
  type Slab,
  shopGlass,
  type Tower,
  windows,
} from "./marina-west-kit";
import { PLANS } from "./marina-west-plans";

const SAND = "#c9b392";
const sand = paint(SAND, 0.18);
const pale = paint("#d5c4a8", 0.18);
const lid = paint("#a8977c");
const RAILING = metal("#9db3a8");
/** Bands of green glass between pale panels, the front of every tower. */
const bands = windows("#c5d3cc", "#4f8f8b", 2.1, 0.36, 0.05, 0.08);
const holes = windows(SAND, "#3a6a68", 3.1, 0.46, 0.52, 0.3);
const doors = windows("#a8957a", "#2d5554", 2.6, 0.14, 0.1, 0.9);
const plain = blank(SAND);
const tub = (free: Point = [0, 0], solid = true): Slab => ({
  out: 1.5,
  free,
  edge: pale,
  rail: solid ? "solid" : RAILING,
  high: 0.75,
});
const lattice = weave("#dcdcd8", "#4a6491", 1.15, 0.3);
const pierced = weave("#dedcd5", "#a9a498", 0.9, 0.35);
const steel = metal("#d3d8da", 0.5);

type Crown = "ribs" | "arch" | "stars";
const F = 3.55;

/** One tower: a deep middle block with lower wings on both flanks. */
function tower(
  place: Place,
  ring: Point[],
  heading: number,
  floors: number,
  tip: number,
  crown: Crown,
  s: 1 | -1,
) {
  const t = place.tower(ring, heading);
  const { w, d } = t;
  const base = 9;
  const top = base + floors * F;
  const core = w * 0.68;
  const x0 = core / 2;
  t.draw((m) => {
    const front: Bay[] = [
      { w: 1.4, look: plain, out: 0.3 },
      { w: 4.6, look: doors, slab: tub([-0.8, 0], false) },
      { w: core - 12, look: bands, out: 1 },
      { w: 4.6, look: doors, slab: tub([0, -0.8], false) },
      { w: 1.4, look: plain, out: 0.3 },
    ];
    const flank: Bay[] = [
      { w: 5, look: holes },
      { w: 3.4, look: doors, slab: tub() },
      { w: d - 21, look: holes },
      {
        w: 3.4,
        look: windows("#c5d3cc", "#4f8f8b", 1.7, 0.2, 0.06, 0.1),
        out: 0.4,
      },
      { w: 3, look: doors, slab: tub() },
      { w: 3.2, look: holes },
      { w: 3, look: doors, slab: tub([0, -0.6], false) },
    ];
    t.walls(
      { front, right: [...flank].reverse(), back: front, left: flank },
      base - 0.5,
      top,
      F,
      pale,
      core,
      d,
    );
    // Wings: each side in two steps, the rear one higher.
    const step = (
      k: 1 | -1,
      z0: number,
      z1: number,
      less: number,
      out: number,
    ) => {
      const y1 = top - less * F;
      const x1 = x0 + (w / 2 - x0) * out;
      const p =
        k > 0 ? boxOf(x0 - 0.5, x1, z0, z1) : boxOf(-x1, -x0 + 0.5, z0, z1);
      m.solid(
        p,
        base,
        y1,
        facade(SAND, "#3a6a68", {
          pane: 3.1,
          storey: F,
          band: 0.4,
          pier: 0.46,
          depth: 0.3,
        }),
        lid,
      );
      m.solid(
        p.map(([x, z]): Point => [x + k * 0.35, z]),
        y1 - 0.5,
        y1 + 1,
        pale,
        lid,
      );
      const wide = z1 - z0;
      m.at(k * x1, 0, (z0 + z1) / 2, (k * Math.PI) / 2, () =>
        cladding(t, wide, base, y1 - 0.6, [
          { w: 2.6, look: doors, slab: tub([-0.8, 0]) },
          { w: wide - 9, look: holes },
          { w: 3.4, look: doors, slab: tub([0, 0]) },
          { w: 3, look: holes },
        ]),
      );
      for (const e of [z1, z0]) {
        const span = x1 - x0;
        m.at(k * (x0 + span / 2), 0, e, e === z1 ? 0 : Math.PI, () =>
          cladding(t, span, base, y1 - 0.6, [
            { w: 1, look: doors, slab: tub([0, 0], false) },
          ]),
        );
      }
    };
    step(s, -d * 0.42, d * 0.24, 6, 1);
    step(-s as 1 | -1, -d * 0.3, d * 0.36, 3, 0.86);
    step(-s as 1 | -1, -d * 0.44, -d * 0.02, 9, 1);
    m.solid(
      boxOf(-w / 2, w / 2, -d / 2, d / 2),
      -2.5,
      base,
      facade(SAND, "#3b4a48", {
        pane: 4,
        storey: 4.4,
        band: 0.3,
        pier: 0.34,
        depth: 0.6,
      }),
      lid,
    );
    m.solid(
      boxOf(-x0 - 0.5, x0 + 0.5, -d / 2 - 0.5, d / 2 + 0.5),
      top - 0.3,
      top + 0.7,
      pale,
      lid,
    );

    if (crown === "stars") {
      // A set-back floor of stone posts and the upright box of white stars.
      m.solid(
        boxOf(-x0 + 1.4, x0 - 1.4, -d / 2 + 2, d / 2 - 1.4),
        top + 0.5,
        top + 6.4,
        facade(SAND, "#30383a", {
          pane: 5.4,
          storey: 5.9,
          band: 0.26,
          pier: 0.34,
          depth: 1,
        }),
        lid,
      );
      m.solid(
        boxOf(-2.3, 2.3, -4, d / 2 - 0.4),
        top + 0.6,
        tip,
        lattice,
        steel,
      );
      for (const x of [-2.4, 2.4])
        for (const z of [-4, d / 2 - 0.3])
          m.box([x, top + 0.6, z], [0.4, tip - top - 0.4, 0.4], steel);
      m.solid(boxOf(-5.4, 5.4, -3, d / 2 - 4), top + 6.2, top + 9, pale, lid);
    } else if (crown === "arch") {
      const h = tip - 5;
      const half = x0 * 0.72;
      // The frame before the roof with its pointed opening, and screens back.
      const f = new Faces();
      const z = d / 2 - 0.4;
      const r = 2.3;
      const y0 = top + 0.6;
      const spring = y0 + (h - y0) * 0.5;
      const edge = Array.from({ length: 9 }, (_, i): Point => {
        const a = (i / 8) * 2 - 1;
        return [a * r, spring + (1 - Math.abs(a) ** 1.7) * 3.9];
      });
      f.quad([-half, y0, z], [-r, y0, z], [-r, h, z], [-half, h, z]);
      f.quad([r, y0, z], [half, y0, z], [half, h, z], [r, h, z]);
      for (let i = 0; i < 8; i++)
        f.quad(
          [edge[i][0], edge[i][1], z],
          [edge[i + 1][0], edge[i + 1][1], z],
          [edge[i + 1][0], h, z],
          [edge[i][0], h, z],
        );
      f.into(m, pierced);
      m.box([0, y0, z - 2.4], [r * 2 + 1, h - y0 - 1, 0.3], paint("#5a5146"));
      for (const x of [-half, half]) {
        m.box([x, y0, z - 6.4], [0.35, h - y0, 12.6], pierced);
        m.box([x, y0, z], [0.6, h - y0 + 0.3, 0.6], pale);
      }
      m.box([0, h - 0.2, z - 0.1], [half * 2, 0.6, 0.6], pale);
      m.solid(
        boxOf(-half + 1, half - 1, -d / 2 + 6, z - 3),
        top + 0.6,
        top + 5.6,
        facade(SAND, "#3a6a68", {
          pane: 3.1,
          storey: 5,
          band: 0.5,
          pier: 0.5,
          depth: 0.3,
        }),
        lid,
      );
      m.bar(
        [
          [0, top + 5, -4],
          [0, tip + 4, -4],
        ],
        0.16,
        steel,
        5,
        0.05,
      );
      turned(m, [0, top + 5.6, -6], dome(3.4, 2.6, 5), paint("#dfddd6"), 14);
    } else {
      // Glass lantern in three steps under twelve bent ribs and a spire.
      const y1 = top + 13;
      const g = facade("#c5d3cc", "#4f8f8b", {
        pane: 2,
        storey: 3.4,
        band: 0.24,
        pier: 0.08,
        depth: 0.1,
      });
      m.solid(oval(x0 + 0.6, x0 + 0.6, 8, 0), top + 0.5, top + 7, g, lid);
      m.solid(oval(x0 - 1.4, x0 - 1.4, 8, 0), top + 7, y1, g, lid);
      m.solid(boxOf(-3.6, 3.6, -3.6, 3.6), y1, y1 + 4, pale, lid);
      const roof = tip - 10;
      const curve: Point[] = [
        [1, top - 7],
        [1, top + 9],
        [0.97, y1],
        [0.86, y1 + (roof - y1) * 0.34],
        [0.62, y1 + (roof - y1) * 0.64],
        [0.3, y1 + (roof - y1) * 0.88],
        [0.08, roof + 1],
      ];
      for (let i = 0; i < 12; i++) {
        const a = ((i + 0.5) / 12) * Math.PI * 2;
        m.bar(
          curve.map(
            ([r, y]): Vec => [
              Math.cos(a) * r * (x0 + 1.2),
              y,
              Math.sin(a) * r * (x0 + 1.2),
            ],
          ),
          0.66,
          steel,
          4,
          0.5,
        );
      }
      turned(
        m,
        [0, top + 7, 0],
        [
          [x0 + 1.1, 0],
          [x0 + 1.1, 0.5],
          [x0 + 0.7, 0.5],
        ],
        steel,
        24,
      );
      turned(
        m,
        [0, roof - 1, 0],
        [
          [1, 0],
          [1.3, 1.4],
          [0.6, 3],
        ],
        steel,
        10,
      );
      m.bar(
        [
          [0, roof, 0],
          [0, tip, 0],
        ],
        0.3,
        steel,
        6,
        0.06,
      );
      m.box([0, y1 + 4, 0], [5, 0.5, 5], lamp("#fff0d2", 0.7));
    }
  });
}

/** Bays on a wall that `at` has already put in place. */
function cladding(t: Tower, wide: number, y0: number, y1: number, bays: Bay[]) {
  clad(t.m, wide, y0, y1, F, bays, pale);
}

/** Corners from north to south as seen from the promenade. */
const ARCADES: { front: Point[]; back: Point[] }[] = [
  {
    front: [
      [901, -922],
      [887, -909],
      [871, -889],
      [856, -868],
      [844, -850],
      [841.5, -838],
      [845, -826],
      [853, -806],
      [864, -790],
      [884, -779.5],
      [905, -778],
      [932, -780],
      [955, -784],
    ],
    back: [
      [960, -812],
      [905, -808],
      [890, -803],
      [874, -822],
      [868, -842],
      [886, -872],
      [908, -905],
    ],
  },
  {
    front: [
      [893, -743],
      [877, -741],
      [862, -716],
      [840, -686],
      [835, -676],
      [833, -660],
      [834, -640],
      [837, -625],
      [861, -625],
    ],
    back: [
      [862, -678],
      [866, -682],
      [898, -732],
    ],
  },
];

/** Shops behind tall arches; the houses stand on their roof. */
function arcade(place: Place, front: Point[], back: Point[]) {
  const H = 8.6;
  const m = place.m;
  const all = [...front, ...back];
  m.plate({ y: H, p: place.ring(all) }, paint("#b5a78d"));
  for (let i = front.length - 1; i < all.length; i++)
    place.wall(
      all[i],
      all[(i + 1) % all.length],
      -2.5,
      H + 1,
      5,
      [{ w: 1, look: plain }],
      pale,
    );
  const dark = facade("#8d8168", "#33454a", {
    pane: 0.62,
    storey: 0.62,
    band: 0.16,
    pier: 0.16,
    depth: 0.05,
  });
  const f = new Faces();
  for (let i = 0; i + 1 < front.length; i++) {
    const [a, b] = [front[i], front[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(Math.round(l / 5.6), 1);
    const step = l / n;
    place.wall(a, b, -2.5, H + 1.1, 4, [{ w: 1, look: plain }], pale);
    const [p, q] = place.ring([a, b]);
    const e: Point = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    const at = (r: number, o: number, y: number): Vec => [
      p[0] + e[0] * r - e[1] * o,
      y,
      p[1] + e[1] * r + e[0] * o,
    ];
    const turn = Math.atan2(-e[1], e[0]);
    for (let k = 0; k <= n; k++)
      m.box(at(k * step, 0.35, -2.5), [0.95, H + 3.2, 0.9], sand, turn);
    m.fine = true;
    for (let k = 0; k < n; k++) {
      const c = (k + 0.5) * step;
      const half = step * 0.36;
      m.box(
        at(c, 0.02, 0.1),
        [half * 2, 3.7, 0.16],
        shopGlass(half * 2, 3.7),
        turn,
      );
      m.box(at(c, 0.4, 3.75), [half * 2 + 0.3, 0.45, 0.9], pale, turn);
      // Round window with its lattice above the shop front.
      let last = at(c - half, 0.14, 5.4);
      const foot0 = at(c - half, 0.14, 4.3);
      const foot1 = at(c + half, 0.14, 4.3);
      f.quad(foot0, foot1, at(c + half, 0.14, 5.4), last);
      for (let j = 1; j <= 8; j++) {
        const w = Math.PI - (j / 8) * Math.PI;
        const next = at(
          c + Math.cos(w) * half,
          0.14,
          5.4 + Math.sin(w) * half * 1.05,
        );
        f.quad(at(c, 0.14, 5.4), next, next, last);
        last = next;
      }
    }
    m.fine = false;
  }
  m.fine = true;
  f.into(m, dark);
  m.fine = false;
}

const HOUSE = facade("#d0bd9f", "#3c5556", {
  pane: 3,
  storey: 3.6,
  band: 0.36,
  pier: 0.42,
  depth: 0.5,
});
const WOOD = paint("#8a5a3c");

/** A town house: flat roof with a cornice, a terrace under a pergola. */
function house(
  place: Place,
  ring: Point[],
  y0: number,
  high: number,
  k: number,
) {
  place.solid(ring, y0, y0 + high, HOUSE, lid);
  const p = place.ring(ring);
  const m = place.m;
  const mid = [0, 1].map((j) =>
    p.reduce((s, q) => s + q[j] / p.length, 0),
  ) as Point;
  const small = p.map(
    ([x, z]): Point => [
      mid[0] + (x - mid[0]) * 0.56,
      mid[1] + (z - mid[1]) * 0.6,
    ],
  );
  if (k % 3)
    m.tower(
      [
        { y: y0 + high - 0.8, p: small },
        { y: y0 + high + 2.6, p: small },
      ],
      HOUSE,
      lid,
    );
  m.fine = true;
  place.rim(ring, y0 + high - 0.5, y0 + high + 0.5, 0.35, pale);
  if (k % 2 === 0) {
    const [a, b] = longestSide(p);
    const turn = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6;
      m.box(
        [a[0] + (b[0] - a[0]) * t, y0 + high + 2.7, a[1] + (b[1] - a[1]) * t],
        [0.22, 0.2, 5],
        WOOD,
        turn,
      );
    }
  }
  m.fine = false;
}

function longestSide(p: Point[]): [Point, Point] {
  let best: [Point, Point] = [p[0], p[1]];
  let most = 0;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l > most) [most, best] = [l, [a, b]];
  });
  return best;
}

export function sixTowersNorth(place: Place) {
  const P = PLANS;
  tower(place, P.mass, 248, 33, 138, "stars", 1);
  tower(place, P.fairooz, 246, 20, 94, "arch", -1);
  tower(place, P.murjan, 246, 38, 185, "ribs", 1);
  arcade(place, ARCADES[0].front, ARCADES[0].back);
  houses(place, /^villa(E\d$|E1[0-3]$|W)/);
  house(place, P.dmtCourt, 8.6, 5.4, 1);
  place.shops(
    ARCADES[0].front,
    4.3,
    [
      [868, -884, "Spinneys", "#2f7a3b"],
      [849, -816, "Costa Coffee", "#6d1f35"],
      [895, -778.5, "Al Ansari Exchange", "#f2f2ee", "#1c4f94"],
    ],
    0.95,
  );
  // The little tower with a round hole beside the fountain.
  const [[x, z]] = place.ring([[901, -786]]);
  place.m.box([x, 0, z], [5.4, 18, 5.4], sand, 0.1);
  place.m.box([x, 18, z], [6.4, 0.8, 6.4], pale, 0.1);
  place.m.box(
    [x, 18.8, z],
    [4.6, 4, 4.6],
    facade(SAND, "#4a4338", {
      pane: 4.6,
      storey: 4,
      band: 0.3,
      pier: 0.5,
      depth: 1,
    }),
    0.1,
  );
  place.m.box([x, 22.8, z], [6, 0.7, 6], pale, 0.1);
  garden(place, [
    [1012, -958],
    [1026, -915],
    [1041, -880],
    [1048, -842],
    [1049, -800],
  ]);
  place.solid(P.lodgeN, 0, 4.4, HOUSE, lid);
}

export function sixTowersSouth(place: Place) {
  const P = PLANS;
  tower(place, P.mesk, 303, 38, 185, "ribs", -1);
  tower(place, P.anbar, 299, 17, 83, "arch", 1);
  tower(place, P.yass, 300, 29, 124, "stars", -1);
  arcade(place, ARCADES[1].front, ARCADES[1].back);
  houses(place, /^villaE(1[4-9]|[23]\d)$/);
  house(place, P.dmtSouth, 8.6, 7.2, 1);
  place.shops(
    ARCADES[1].front,
    4.3,
    [
      [851, -700, "Cafe Bateel", "#5a3a24", "#ecd9ab"],
      [866, -723, "Johnny Rockets", "#b3202c"],
      [885, -742, "Starbucks", "#1d5b43"],
    ],
    0.95,
  );
  house(place, P.dmtSouth2, 8.6, 7.2, 1);
  garden(place, [
    [1043, -752],
    [1034, -700],
    [1021, -655],
  ]);
  garden(place, [
    [1001, -622],
    [972, -588],
    [938, -555],
  ]);
  place.solid(P.lodgeS, 0, 4.4, HOUSE, lid);
}

function houses(place: Place, which: RegExp) {
  Object.entries(PLANS).forEach(([key, ring], i) => {
    if (!which.test(key)) return;
    const west = key.startsWith("villaW");
    house(place, ring, west ? 8.6 : 0, west ? 6.8 : 10.4, i);
  });
}

/** Garden wall towards the street with slim slots. */
function garden(place: Place, line: Point[]) {
  const look = windows("#d3c3a6", "#4b4335", 5.4, 0.3, 0.93, 0.3);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    for (const [p, q] of [
      [a, b],
      [b, a],
    ])
      place.wall(p, q, -1.5, 3.6, 3.9, [{ w: 1, look }], pale, 0.15);
    place.wall(
      a,
      b,
      3.5,
      3.9,
      0.5,
      [{ w: 1, look: blank("#d3c3a6") }],
      pale,
      0.3,
    );
    place.wall(
      b,
      a,
      3.5,
      3.9,
      0.5,
      [{ w: 1, look: blank("#d3c3a6") }],
      pale,
      0.3,
    );
  }
}
