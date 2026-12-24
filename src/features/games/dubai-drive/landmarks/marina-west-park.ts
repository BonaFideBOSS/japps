// Park Island: two lens-shaped towers with a blue stripe at the tip, two
// slimmer ones with twin fins, white terraces between them; and Marina Shores.
import { type Finish, facade, louvres, paint, type Vec } from "./coat";
import { Faces, wall } from "./jlt-kit";
import type { Point } from "./kit";
import {
  type Bay,
  blank,
  boxOf,
  decks,
  facingOut,
  mirrored,
  type Place,
  RAIL,
  type Slab,
  shopGlass,
  type Walls,
  windows,
} from "./marina-west-kit";
import { PLANS } from "./marina-west-plans";
import { smooth } from "./silicon-hub-kit";

const STONE = "#cfc2ac";
const stone = paint(STONE, 0.2);
const pale = paint("#dbd4c5", 0.16);
/** The blank tops are flooded with white light at night. */
const top_ = paint(STONE, 0.85);
const lid = paint("#a59c8c");
const fine = louvres("#8f8d88", 4, 0.3);
const plain = blank(STONE);
const holes = windows(STONE, "#2b4a55", 2.5, 0.36, 0.42, 0.35);
const doors = windows("#b0a48f", "#24404b", 2.8, 0.12, 0.1, 0.9);
const blue = windows("#34596c", "#1f5f86", 1.5, 0.12, 0.05, 0.08);
const deck = (free: Point = [0, 0], out = 1.4): Slab => ({
  out,
  free,
  edge: pale,
  rail: RAIL,
});

/** Fairfield and Bonaire: round stone walls that meet in a blue tip. */
function lens(
  place: Place,
  ring: Point[],
  tip: Point,
  sign: Point,
  /** Metres the crown climbs towards the tip. */
  climb: number,
) {
  const F = 3.25;
  const base = 8.6;
  const top = base + 32 * F;
  const crest = top + (15.6 - climb) * (climb > 5 ? 1 : 0.56) + climb;
  const p = facingOut(place.ring(ring));
  const n = p.length;
  const mid = [0, 1].map((k) => p.reduce((s, q) => s + q[k] / n, 0)) as Point;
  const own: Point = [tip[0] - place.at[0], tip[1] - place.at[1]];
  // The side closest to the tip is the stripe; the rest is one round wall.
  let cut = 0;
  let best = Number.POSITIVE_INFINITY;
  p.forEach((a, i) => {
    const b = p[(i + 1) % n];
    const d = Math.hypot(
      (a[0] + b[0]) / 2 - own[0],
      (a[1] + b[1]) / 2 - own[1],
    );
    if (d < best) [best, cut] = [d, i];
  });
  const open = Array.from({ length: n }, (_, i) => p[(cut + 1 + i) % n]);
  const path = smooth(open, 3);
  const m = place.m;
  const skin = facade(STONE, "#2f5764", {
    pane: 2.45,
    storey: F,
    band: 0.3,
    pier: 0.24,
    depth: 0.4,
  });
  wall(m, path, base, top, skin);
  // Crown: a plain wall that climbs towards the tip and ends in a point.
  const far = Math.max(
    ...path.map((q) => Math.hypot(q[0] - own[0], q[1] - own[1])),
  );
  const rise = (q: Point) => {
    const k = 1 - Math.hypot(q[0] - own[0], q[1] - own[1]) / far;
    return (
      top +
      (15.6 - climb) * (climb > 5 ? 1 : 0.56) +
      climb * Math.max(k, 0) ** 1.6
    );
  };
  const steps = path.length - 1;
  const out = (q: Point, by: number): Point => {
    const l = Math.hypot(q[0] - mid[0], q[1] - mid[1]) || 1;
    return [
      q[0] + ((q[0] - mid[0]) / l) * by,
      q[1] + ((q[1] - mid[1]) / l) * by,
    ];
  };
  for (const by of [0.35, -0.4])
    m.sheet(
      steps,
      1,
      (u, v): Vec => {
        const q = path[Math.round(u * steps)];
        const [x, z] = out(q, by);
        return [x, top + (rise(q) - top) * v, z];
      },
      top_,
    );
  m.sheet(
    steps,
    1,
    (u, v): Vec => {
      const q = path[Math.round(u * steps)];
      const [x, z] = out(q, 0.35 - v * 0.75);
      return [x, rise(q), z];
    },
    top_,
  );
  m.plate({ y: top + 1.2, p: path }, lid);
  // The stripe of blue glass between two stone piers, louvres above it.
  const [a, b] = [open[n - 1], open[0]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const world = (q: Point): Point => [q[0] + place.at[0], q[1] + place.at[1]];
  place.wall(
    world(a),
    world(b),
    base - 0.4,
    top + 3,
    F,
    [
      { w: 1.1, look: plain, out: 0.6 },
      { w: l - 2.2, look: blue, out: 0.35 },
      { w: 1.1, look: plain, out: 0.6 },
    ],
    stone,
  );
  place.wall(
    world(a),
    world(b),
    top + 3,
    crest - 2,
    3,
    [
      { w: 1.1, look: plain, out: 0.6 },
      { w: l - 2.2, look: () => fine, out: 0.2 },
      { w: 1.1, look: plain, out: 0.6, y: [undefined, crest + 0.8] },
    ],
    stone,
  );
  const back = out([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], -4.5);
  m.solid([a, b, back], top, crest - 2.2, fine, lid);
  // Balconies in columns on the round wall, two bays apart.
  m.fine = true;
  const heights = Array.from({ length: 31 }, (_, i) => base + (i + 1) * F);
  for (let i = 1; i + 1 < path.length; i += 3) {
    const [q, r] = [path[i], path[i + 1]];
    decks(m, [q, out(q, 1.25), out(r, 1.25), r], heights, deck());
  }
  m.fine = false;
  // Lower floors under the shaft.
  m.tower(
    [
      { y: -2.5, p: path },
      { y: base, p: path },
    ],
    facade(STONE, "#2b3d43", {
      pane: 3.4,
      storey: 4.2,
      band: 0.2,
      pier: 0.2,
      depth: 0.7,
    }),
    null,
  );
  const s: Point = [sign[0] - place.at[0], sign[1] - place.at[1]];
  const d: Point = [s[0] - mid[0], s[1] - mid[1]];
  const far_ = 1 + 1.5 / Math.hypot(d[0], d[1]);
  place.words.add(
    "EMAAR",
    2.4,
    [mid[0] + d[0] * far_, top + 4.6, mid[1] + d[1] * far_],
    Math.atan2(d[0], d[1]),
    "#2b2c2d",
    false,
  );
}

/** Sanibel and Blakely, 115 m: blue ends with two stone fins to the canal. */
function finTower(place: Place, ring: Point[], heading: number, s: 1 | -1) {
  const t = place.tower(ring, heading, [18.4, 29.6]);
  const { w, d } = t;
  const F = 3.3;
  const base = 8.4;
  const top = base + 28 * F;
  const long: Bay[] = [
    { w: 3.2, look: doors, slab: deck([-1.3, 0]) },
    { w: 2.5, look: holes, out: 0.5 },
    { w: 3.2, look: doors, slab: deck() },
    { w: 2.5, look: holes, out: 0.5 },
    { w: 3.2, look: doors, slab: deck() },
    { w: 2.5, look: holes, out: 0.5 },
    { w: 3.2, look: doors, slab: deck() },
    { w: 2.5, look: holes, out: 0.5 },
    { w: 3.6, look: doors, slab: deck([0, -1.3]) },
  ];
  const walls: Walls = {
    front: [
      { w: 2, look: doors, slab: deck([-1.3, 0]) },
      { w: 4, look: blue, out: 0.3 },
      { w: 0.9, look: plain, out: 1 },
      { w: 1.3, look: blue, out: 0.3 },
      { w: 0.9, look: plain, out: 1 },
      { w: 3.2, look: blue, out: 0.3 },
      { w: 3.2, look: doors, slab: deck([0, 0]) },
      { w: 2.9, look: blue, out: 0.3 },
    ],
    right: long,
    back: [
      { w: 3, look: doors, slab: deck([-1.3, 0]) },
      { w: 3.4, look: holes },
      { w: 5.6, look: blue, out: 0.3 },
      { w: 3.4, look: holes },
      { w: 3, look: doors, slab: deck([0, -1.3]) },
    ],
    left: [...long]
      .reverse()
      .map(
        (b): Bay =>
          b.slab?.free
            ? { ...b, slab: deck([b.slab.free[1], b.slab.free[0]]) }
            : b,
      ),
  };
  t.draw((m) => {
    t.walls(s > 0 ? walls : mirrored(walls), base - 0.4, top, F, stone);
    // Blank top, scooped in along the sides with the names.
    const dip = (z: number) => 7.4 + 4.2 * Math.abs(z / (d / 2)) ** 2;
    for (const k of [-1, 1]) {
      m.sheet(
        10,
        1,
        (u, v): Vec => {
          const z = (k > 0 ? 0.5 - u : u - 0.5) * d;
          return [
            k * (w / 2 + 0.4 - 1.1 * Math.cos((z / d) * Math.PI)),
            top - 0.2 + dip(z) * v,
            z,
          ];
        },
        top_,
      );
    }
    for (const k of [-1, 1]) {
      m.solid(
        boxOf(
          -w / 2 - 0.4,
          -2.2,
          k > 0 ? d / 2 - 3 : -d / 2 - 0.3,
          k > 0 ? d / 2 + 0.3 : -d / 2 + 3,
        ),
        top - 0.2,
        top + 9,
        top_,
        lid,
      );
      m.solid(
        boxOf(
          0.6,
          w / 2 + 0.4,
          k > 0 ? d / 2 - 3 : -d / 2 - 0.3,
          k > 0 ? d / 2 + 0.3 : -d / 2 + 3,
        ),
        top - 0.2,
        top + 7.6,
        top_,
        lid,
      );
    }
    for (const x of [-1.9, 0.3])
      m.box([s * x, top - 0.4, d / 2 - 1.4], [0.9, 14.2, 4.8], top_);
    m.solid(
      boxOf(-w / 2 + 2, w / 2 - 2, -d / 2 + 4, d / 2 - 3),
      top + 1,
      top + 7,
      fine,
      lid,
    );
    m.solid(
      boxOf(-w / 2, w / 2, -d / 2, d / 2),
      -2.5,
      base,
      facade(STONE, "#2b3d43", {
        pane: 3.6,
        storey: 4.1,
        band: 0.24,
        pier: 0.24,
        depth: 0.7,
      }),
      lid,
    );
  });
  for (const k of [1, 3])
    t.sign("EMAAR", 2.5, k, 0, top + 4.6, 0.55, "#2b2c2d", false);
}

/** White rows of flats in frames over double-height shops. */
function terrace(place: Place, ring: Point[], fronts: number, high = 14.8) {
  const white = paint("#e2ddd2", 0.18);
  const p = facingOut(ring);
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(Math.round(l / 4.6), 1);
    if (i >= fronts) {
      place.wall(
        a,
        b,
        -2.5,
        high,
        3.7,
        [{ w: 1, look: windows("#e2ddd2", "#33464a", 3.2, 0.4, 0.5, 0.3) }],
        white,
      );
      return;
    }
    const up = windows("#d9d4c9", "#2c4a50", 2.2, 0.16, 0.08, 0.9);
    place.wall(
      a,
      b,
      6.6,
      high,
      4.1,
      Array.from(
        { length: n * 2 + 1 },
        (_, k): Bay =>
          k % 2
            ? {
                w: 4,
                look: up,
                slab: {
                  out: 1,
                  edge: white,
                  rail: k % 4 === 1 ? RAIL : "solid",
                },
              }
            : { w: 0.6, look: blank("#e2ddd2"), out: 1 },
      ),
      white,
    );
    place.wall(
      a,
      b,
      -2.5,
      6.6,
      6.2,
      Array.from(
        { length: n * 2 + 1 },
        (_, k): Bay =>
          k % 2
            ? { w: 4, look: shopGlass }
            : { w: 0.5, look: blank("#e2ddd2"), out: 0.9 },
      ),
      white,
    );
    place.wall(
      a,
      b,
      5.9,
      7.1,
      1.2,
      [{ w: 1, look: blank("#e2ddd2") }],
      white,
      1.3,
    );
    place.wall(
      a,
      b,
      high - 0.8,
      high + 0.5,
      1.2,
      [{ w: 1, look: blank("#e2ddd2") }],
      white,
      1.2,
    );
  });
  place.m.plate({ y: high - 0.2, p: place.ring(ring) }, paint("#c4bcab"));
}

const DUSK = "#8d8880";
/** Marina Shores, 182 m: brown-grey slabs, long bands, louvred top. */
function shores(place: Place) {
  const t = place.tower(PLANS.shores, 134, [29.4, 30.2]);
  const { w, d } = t;
  const F = 3.4;
  const base = 21;
  const top = base + 45 * F;
  const edge = paint("#a7a199", 0.14);
  const line = windows(DUSK, "#3b4650", 2.4, 0.2, 0.1, 0.7);
  const tight = windows(DUSK, "#39444e", 1.7, 0.22, 0.2, 0.4);
  const band = (free: Point = [0, 0]): Slab => ({
    out: 1.1,
    free,
    edge,
    rail: RAIL,
  });
  const wall_ = (n: number): Bay[] => [
    { w: n * 0.42, look: line, slab: band([-1, 0]) },
    { w: 1, look: blank(DUSK), out: 1.1 },
    { w: n * 0.14, look: tight, out: 0.4 },
    { w: 1, look: blank(DUSK), out: 1.1 },
    { w: n * 0.42, look: line, slab: band([0, -1]) },
  ];
  t.draw((m) => {
    t.walls(
      {
        front: wall_(w - 2),
        right: wall_(d - 2),
        back: wall_(w - 2),
        left: wall_(d - 2),
      },
      base - 0.4,
      top,
      F,
      edge,
    );
    m.solid(
      boxOf(-w / 2 - 0.9, w / 2 + 0.9, -d / 2 - 0.9, d / 2 + 0.9),
      top - 0.2,
      top + 0.9,
      edge,
      lid,
    );
    const slats: Finish = facade("#7a746c", "#4d4a46", {
      pane: 0.8,
      storey: 9,
      band: 0.02,
      pier: 0.4,
      depth: 0.5,
    });
    m.solid(
      boxOf(-w / 2 + 0.4, w / 2 - 0.4, -d / 2 + 0.4, d / 2 - 0.4),
      top + 0.8,
      top + 7.6,
      slats,
      lid,
    );
    m.solid(
      boxOf(-w / 2 + 1, w / 2 - 1, -d / 2 + 1, d / 2 - 1),
      5,
      base,
      facade("#6f6a62", "#2f383d", {
        pane: 2.4,
        storey: 5.4,
        band: 0.12,
        pier: 0.14,
        depth: 0.8,
      }),
      lid,
    );
  });
  t.sign("EMAAR", 2.8, 0, -8, top + 4.4, 0.3, "#e9e4d8", true);
  t.sign("EMAAR", 2.8, 1, -8, top + 4.4, 0.3, "#e9e4d8", true);
  // The garage with its garden: timber-coloured slats round open floors.
  place.solid(
    PLANS.shoresBase,
    0,
    6,
    facade("#a79f92", "#35424a", {
      pane: 4.4,
      storey: 6,
      band: 0.16,
      pier: 0.12,
      depth: 0.8,
    }),
    lid,
  );
  place.solid(
    PLANS.shoresMid,
    5.8,
    21,
    louvres("#b39d80", 9, 0.55),
    paint("#7f8b5a"),
  );
  for (const y of [5.6, 13, 20])
    place.rim(PLANS.shoresMid, y, y + 0.8, 0.35, paint("#cfc9be", 0.1));
}

/** Pelagos: topped out in 2026, seen only as a frame; plain bands are a guess. */
function pelagos(place: Place) {
  const ring = PLANS.pelagos;
  const white = paint("#dcdcd7", 0.16);
  place.solid(
    PLANS.pelagosBase,
    0,
    12,
    facade("#cfccc4", "#34454d", {
      pane: 4.4,
      storey: 4,
      band: 0.24,
      pier: 0.16,
      depth: 0.7,
    }),
    lid,
  );
  const F = 3.4;
  const top = 12 + 32 * F;
  place.solid(
    ring,
    11.6,
    top,
    facade("#c9ccca", "#34525e", {
      pane: 2.2,
      storey: F,
      band: 0.22,
      pier: 0.1,
      depth: 0.6,
    }),
    lid,
  );
  place.rim(ring, top - 0.4, top + 1.6, 0.8, white);
  const p = place.ring(ring);
  const mid = [0, 1].map((k) =>
    p.reduce((s, q) => s + q[k] / p.length, 0),
  ) as Point;
  place.m.solid(
    p.map(
      ([x, z]): Point => [
        mid[0] + (x - mid[0]) * 0.6,
        mid[1] + (z - mid[1]) * 0.6,
      ],
    ),
    top,
    top + 6,
    fine,
    lid,
  );
  place.m.fine = true;
  const f = new Faces();
  facingOut(p).forEach((a, i, all) => {
    const b = all[(i + 1) % all.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const o: Point = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    const at = (r: number, by: number): Point => [
      a[0] + (b[0] - a[0]) * r + o[0] * by,
      a[1] + (b[1] - a[1]) * r + o[1] * by,
    ];
    for (let k = 1; k < 32; k++)
      f.slab(
        [at(0.04, 0), at(0.04, 1.2), at(0.96, 1.2), at(0.96, 0)],
        12 + k * F - 0.3,
        12 + k * F,
        true,
      );
  });
  f.into(place.m, white);
  place.m.fine = false;
}

export function parkIsland(place: Place) {
  const P = PLANS;
  lens(place, P.fairfield, [250, -390.5], [255.8, -406.4], 1.6);
  lens(place, P.bonaire, [298.5, -457.5], [274, -451.4], 9);
  finTower(place, P.sanibel, 133, -1);
  finTower(place, P.blakely, 132, 1);
  // Terraces between the towers, missing in the map, placed after photographs.
  const south: Point[] = [
    [199, -399],
    [217, -391.5],
    [234, -393.5],
    [236, -404],
    [201, -411],
  ];
  const north: Point[] = [
    [299, -473.5],
    [299.5, -488],
    [292, -501],
    [282, -497],
    [286, -472],
  ];
  terrace(place, south, 2);
  terrace(place, north, 2);
  place.shops(
    north,
    5.1,
    [[298, -494, "Massimo's Italian Restaurant", "#26282a"]],
    0.95,
  );
  place.shops(P.parkRow1, 3.7, [
    [200.3, -470.1, "Champion Cleaners", "#c9302c"],
    [207, -470.1, "Life Pharmacy", "#2436a8"],
    [192, -460, "800 Flower", "#efe7ea", "#9b2f5a"],
    [170.4, -422.4, "Fmart", "#2f7a3b"],
  ]);
  place.shops(P.parkRow2, 3.7, [
    [235.5, -512, "Hey Sugar", "#e9b7c5", "#5a2336"],
    [226.3, -500.8, "Mom's Food", "#d9782d"],
    [218, -491.8, "Super Trim Gents Salon", "#202226"],
  ]);
  terrace(place, P.parkRow1, 0, 11.6);
  terrace(place, P.parkRow2, 0, 11.6);
}

export function marinaShores(place: Place) {
  shores(place);
  pelagos(place);
  place.solid(
    PLANS.substation,
    0,
    7,
    facade("#cdbfa6", "#6e675a", {
      pane: 4,
      storey: 7,
      band: 0.5,
      pier: 0.5,
      depth: 0.2,
    }),
    lid,
  );
}
