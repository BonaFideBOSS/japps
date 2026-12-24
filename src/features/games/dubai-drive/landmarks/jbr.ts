// Jumeirah Beach Residence: the towers, the portal and the bridges that The
// Walk runs under. All places are world metres of the mapped outlines; sizes
// above the ground are read off people and cars, so they are estimates.
import {
  type Finish,
  facade,
  grow,
  lamp,
  leaf,
  Model,
  metal,
  oval,
  paint,
  rect,
  stone,
  type Vec,
} from "./coat";
import { grille } from "./grille";
import { name, panel } from "./jlt-kit";
import type { Point } from "./kit";

/** Turn that lays local x along the way from a to b. */
const heading = (a: Point, b: Point) => Math.atan2(a[1] - b[1], b[0] - a[0]);
/** The same outline around another origin. */
const from = (ring: Point[], [x, z]: Point) =>
  ring.map(([a, b]): Point => [a - x, b - z]);
/** World place of a spot given along and across a turned frame. */
const spot = (turn: number, x: number, y: number, z: number): Vec => [
  x * Math.cos(turn) + z * Math.sin(turn),
  y,
  z * Math.cos(turn) - x * Math.sin(turn),
];
/** A block between two corners. */
const slab = (
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  [z0, z1]: Point,
  finish: Finish,
) =>
  m.box(
    [(x0 + x1) / 2, y0, (z0 + z1) / 2],
    [x1 - x0, y1 - y0, z1 - z0],
    finish,
  );
const sofitelScreen = {
  step: 0.6,
  bar: 0.27,
  finish: paint("#d0ae92", 0.6),
  back: "#6b4936",
};

/** Row of short posts under a rail along x. */
function balustrade(
  m: Model,
  x0: number,
  x1: number,
  y: number,
  z: number,
  finish: Finish,
) {
  slab(m, [x0, x1], [y + 0.85, y + 1.05], [z - 0.15, z + 0.15], finish);
  slab(m, [x0, x1], [y, y + 0.15], [z - 0.15, z + 0.15], finish);
  const n = Math.round((x1 - x0) / 0.45);
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    slab(m, [x - 0.08, x + 0.08], [y, y + 0.9], [z - 0.08, z + 0.08], finish);
  }
}
const downlight = lamp("#ffe9c6", 1);

// ----- Al Fattan Marine Towers -----

export const FATTAN: Point = [-13920, 13037];

const BASE: Point[] = [
  [-13908, 12994.6],
  [-13917.2, 12999.6],
  [-13919.1, 13009.6],
  [-13919, 13014.6],
  [-13925.7, 13019.8],
  [-13932.3, 13020.9],
  [-13940.9, 13019.8],
  [-13950.1, 13020.9],
  [-13958.6, 13023.2],
  [-13964.8, 13026],
  [-13972.2, 13023.2],
  [-13982, 13031.7],
  [-13920.1, 13086],
  [-13863, 13021.4],
  [-13899.9, 12992],
  [-13910, 12988],
];

/** Two curved blue glass towers, 245 m, over a shared base with a tall door. */
export function alFattan() {
  const m = new Model(900);
  const ring = from(BASE, FATTAN);
  const pale = paint("#d8d2c6", 0.2);
  const bands = facade("#cfd4d2", "#2f6a78", {
    pane: 3.1,
    storey: 4.35,
    band: 0.3,
    pier: 0.04,
    depth: 0.9,
  });
  const smooth = facade("#7da0a8", "#2f7086", {
    pane: 1.55,
    storey: 4.35,
    band: 0.05,
    pier: 0.04,
    depth: 0.05,
  });
  const sail = paint("#dcdedb", 0.4);
  const dark = facade("#5e676c", "#35566c", {
    pane: 1.55,
    storey: 5.2,
    band: 0.1,
    pier: 0.05,
    depth: 0.12,
  });
  // Shared base with shops all round.
  m.solid(ring, -1, 13.5, dark, pale);
  m.solid(grow(ring, 0.7), 12.6, 14.2, pale, pale);
  m.solid(grow(ring, 0.55), 5, 6.5, paint("#cfe0ea", 0.5), pale);
  for (const [x, z, a, b, turn] of [
    [28.5, -18, 22.5, 15.5, heading([-13899.9, 12992], [-13863, 13021.4])],
    [-29.5, 3, 22.5, 15, heading([-13982, 13031.7], [-13920.1, 13086])],
  ]) {
    const plan = (k: number) => oval(a * k, b * k, 40, turn, 2.7);
    m.at(x, 0, z, 0, () => {
      m.solid(plan(1), 13, 30, dark, pale);
      // Slatted plant floors above the base.
      m.solid(
        plan(1.012),
        30,
        38,
        facade("#8d9698", "#4a5a64", {
          pane: 30,
          storey: 0.8,
          band: 0.55,
          pier: 0,
          depth: 0.2,
        }),
        pale,
      );
      // Balconies up to two thirds, smooth glass above, a white belt between.
      m.solid(plan(1), 38, 158, bands, pale);
      m.solid(plan(1), 158, 203, smooth, pale);
      m.solid(plan(1.012), 157.4, 159, pale, pale);
      m.solid(plan(0.72), 203, 209, dark, pale);
      // White sail over the glass: high towards the sea, low towards the land,
      // thickest where it is highest.
      const top = plan(1);
      const reach = Math.max(
        ...top.map(([px, pz]) => -px * 0.744 - pz * 0.668),
      );
      const lift = (i: number) => {
        const [px, pz] = top[i % 40];
        return (-px * 0.744 - pz * 0.668) / reach;
      };
      for (const [k, look] of [
        [0, smooth],
        [1, sail],
      ] as const)
        m.sheet(
          40,
          1,
          (u, v) => {
            const i = 40 - Math.round(u * 40);
            const t = lift(i);
            const [px, pz] = top[i % 40];
            const crest = 216 + 14 * t + 3 * t * t;
            const edge = crest - 7 - 7 * Math.max(t + 0.4, 0);
            const y = k ? edge + (crest - edge) * v : 203 + (edge - 203) * v;
            return [px, y, pz];
          },
          look,
        );
      // Bright frames run up the narrow ends on the side of the land.
      for (const s of [-1, 1]) {
        const [ex, ez] = [Math.cos(turn) * a * s, -Math.sin(turn) * a * s];
        m.box([ex * 0.99, 13, ez * 0.99], [2.2, 192, 5.4], pale, turn);
      }
      // Mast at the outer end of each tower, towards the sea: a blade that
      // tapers to both ends.
      const end = x > 0 ? 1 : -1;
      const [mx, mz] = [0.68 * end - 0.42, -0.733 * end - 0.38];
      const ml = Math.hypot(mx, mz);
      const off = Math.max(...top.map(([px, pz]) => (px * mx + pz * mz) / ml));
      const foot: Vec = [(mx / ml) * off, 0, (mz / ml) * off];
      const blade = (y: number, w: number) => ({
        y,
        p: rect(w * 0.55, w, Math.atan2(-mz, mx)).map(
          ([u, v]): Point => [u + foot[0], v + foot[2]],
        ),
      });
      m.tower(
        [blade(150, 0.4), blade(176, 1.7), blade(212, 2), blade(245, 0.25)],
        paint("#dfe2e2", 0.5),
        pale,
      );
      m.fine = true;
      for (let y = 38 + 4.35; y < 157; y += 4.35) {
        const [inner, outer] = [plan(1), grow(plan(1), 0.7)];
        m.tower(
          [
            { y, p: inner },
            { y: y + 0.01, p: outer },
            { y: y + 0.5, p: outer },
            { y: y + 0.51, p: inner },
          ],
          pale,
          null,
        );
      }
      m.fine = false;
    });
  }
  // Entrance: a hollow curve of pale stone, five storeys high, facing the sea.
  const middle: Point = [-20, -41];
  const [a0, a1] = [0.63, 1.53];
  const arc = (r: number, u: number): Point => {
    const a = a1 + (a0 - a1) * u;
    return [middle[0] + Math.cos(a) * r, middle[1] + Math.sin(a) * r];
  };
  const face = (
    r: number,
    u0: number,
    u1: number,
    y0: number,
    y1: number,
    finish: Finish,
  ) =>
    m.sheet(
      10,
      1,
      (u, v): Vec => {
        const [x, z] = arc(r, u0 + (u1 - u0) * u);
        return [x, y0 + (y1 - y0) * v, z];
      },
      finish,
      [(u1 - u0) * r * (a1 - a0), y1 - y0],
    );
  const block = stone("#d9d0bf", 0.7);
  const R = 22.4;
  face(R, 0, 0.13, -1, 22, block);
  face(R, 0.87, 1, -1, 22, block);
  face(R, 0.13, 0.87, 14.5, 22, block);
  // Sides, back and top close the block.
  const body = (r0: number, r1: number): Point[] => [
    ...Array.from({ length: 11 }, (_, i) => arc(r0, i / 10)),
    ...Array.from({ length: 11 }, (_, i) => arc(r1, 1 - i / 10)),
  ];
  m.solid(body(R + 1.6, R + 11), -1, 22, block, pale);
  m.plate({ y: 22, p: body(R, R + 2) }, pale);
  for (const u of [0, 0.13, 0.87, 1])
    m.sheet(
      1,
      1,
      (k, v): Vec => {
        const [x, z] = arc(R + 1.6 * k, u);
        return [x, -1 + v * (u % 1 ? 15.5 : 23), z];
      },
      block,
    );
  face(
    R + 1.5,
    0.13,
    0.87,
    0,
    14.5,
    facade("#aeb7b8", "#8fb0ae", {
      pane: 1.7,
      storey: 2.4,
      band: 0.05,
      pier: 0.06,
      depth: 0.1,
    }),
  );
  // Glass canopy on steel arms, with a row of lamps under its edge.
  m.sheet(
    10,
    1,
    (u, v): Vec => {
      const [x, z] = arc(R + 1.4 - v * 5, 0.11 + u * 0.78);
      return [x, 14 + v * 0.9, z];
    },
    metal("#aebfc4", 0.6),
  );
  for (let i = 0; i <= 8; i++) {
    const u = 0.12 + (i / 8) * 0.76;
    const [p, q] = [arc(R + 1.4, u), arc(R - 3.4, u)];
    m.bar(
      [
        [p[0], 13.2, p[1]],
        [q[0], 14.7, q[1]],
      ],
      0.13,
      metal("#d8dcdc", 0.8),
      5,
    );
    m.box([q[0], 14.35, q[1]], [0.35, 0.18, 0.35], downlight);
  }
  const mid = (a0 + a1) / 2;
  const at = arc(R - 0.35, 0.5);
  const group = m.build();
  group.add(
    name(
      "Al Fattan Marine Towers",
      14,
      "#8a7a55",
      [[[at[0], 18, at[1]], Math.atan2(-Math.cos(mid), -Math.sin(mid))]],
      { bend: (x) => R - 0.35 - Math.sqrt((R - 0.35) ** 2 - x * x) },
    ),
  );
  return group;
}

// ----- Sofitel portal -----

export const SOFITEL: Point = [-14386, 13423.4];

/** Terracotta gate block; The Walk runs through its one opening. */
export function sofitelPortal() {
  const m = new Model(700);
  const wall = stone("#cc9c79", 0.45);
  const plain = paint("#cf9f7c", 0.4);
  const cream = paint("#dcd0b4", 0.45);
  const [W, D] = [48, 28];
  // The road is 7 m wide and bends inside: 18 m keep both kerbs clear.
  const [a, b] = [21, 39];
  const lift = 6.4;
  slab(m, [0, a], [-1, 11.6], [0, D], wall);
  slab(m, [b, W], [-1, 11.6], [0, D], wall);
  slab(m, [a, b], [lift, 12.6], [0.4, D - 0.4], plain);
  slab(m, [a - 1, b + 1], [12.6, 13], [0, D], cream);
  // Roofs behind low walls.
  const ends: [number, number][] = [
    [0, 0],
    [D, Math.PI],
  ];
  for (const [z, turn] of ends) {
    // Every face is built as seen from outside, x to the right.
    m.at(turn ? 0 : W, 0, z, turn ? 0 : Math.PI, () => {
      const span = (x0: number, x1: number): Point =>
        turn ? [x0, x1] : [W - x1, W - x0];
      const [l, r] = span(a, b);
      // Raised frame round the opening, a step in front of the wings.
      slab(m, [l - 4, l], [-1, 13.6], [-0.4, 0.9], wall);
      slab(m, [r, r + 4], [-1, 13.6], [-0.4, 0.9], wall);
      slab(m, [l, r], [lift, 7.3], [-0.4, 0.9], wall);
      slab(m, [l, r], [10.9, 13.6], [-0.4, 0.9], wall);
      slab(m, [l - 4.3, r + 4.3], [13.6, 14], [-0.6, 1.2], cream);
      grille(m, [l, r], [7.3, 10.9], 0.12, sofitelScreen);
      for (const [x0, x1] of [
        [0.8, l - 4.8],
        [r + 4.8, W - 0.8],
      ]) {
        if (x1 - x0 < 4) continue;
        const n = Math.max(Math.round((x1 - x0) / 7.5), 1);
        const w = (x1 - x0) / n;
        for (let i = 0; i < n; i++) {
          const x = x0 + (i + 0.5) * w;
          const half = w / 2 - 1.2;
          slab(
            m,
            [x - half - 0.25, x + half + 0.25],
            [5, 5.25],
            [0, 0.22],
            cream,
          );
          slab(
            m,
            [x - half - 0.25, x + half + 0.25],
            [9.4, 9.65],
            [0, 0.22],
            cream,
          );
          grille(m, [x - half, x + half], [5.25, 9.4], 0.06, sofitelScreen);
        }
        slab(m, [x0 - 0.8, x1 + 0.8], [-1, 0.9], [0, 0.15], stone("#a97f63"));
        balustrade(m, x0, x1, 11.6, -0.3, cream);
        // Uplights at the foot of the wall.
        for (let i = 0; i < n * 2; i++)
          m.box(
            [x0 + ((i + 0.5) * (x1 - x0)) / n / 2, 0.02, 0.45],
            [0.3, 0.12, 0.18],
            downlight,
          );
      }
    });
  }
  // Pale soffit with round lamps, and lit niches along the way through.
  slab(m, [a, b], [lift - 0.06, lift], [0.4, D - 0.4], paint("#e6dcc6", 0.8));
  for (let z = 3.5; z < D; z += 5.2)
    for (const x of [24.5, 30, 35.5])
      m.box([x, lift - 0.12, z], [0.55, 0.06, 0.55], downlight);
  for (const x of [a + 0.06, b - 0.06])
    for (const z of [5, 11, 17, 23])
      m.box(
        [x, 0.4, z],
        [0.16, 3.6, 2.6],
        facade("#e1d3b6", "#4d5a5c", {
          pane: 1.3,
          storey: 3.6,
          band: 0.06,
          pier: 0.1,
          depth: 0.1,
        }),
      );
  const turn = heading(SOFITEL, [-14349.2, 13454.1]);
  const group = m.build();
  group.add(
    name("سوفيتل", 5.5, "#e8f4ff", [[[30, 12.4, -0.45], Math.PI]]),
    name("SOFITEL", 7, "#e8f4ff", [[[30, 12.4, D + 0.45], 0]]),
  );
  group.rotation.y = turn;
  return group;
}

// ----- Mövenpick bridge -----

export const MOVENPICK: Point = [-13892, 12910];

/** The hotel's deck over the street: panels, round columns, a planted roof. */
export function movenpickBridge() {
  const m = new Model(700);
  const ring = from(
    [
      [-13892.1, 12886],
      [-13918, 12914],
      [-13893.4, 12934.5],
      [-13873.5, 12912.8],
      [-13868.4, 12917.4],
      [-13862.4, 12910.3],
    ],
    MOVENPICK,
  );
  const sand = paint("#cdb291", 0.4);
  const soffit = paint("#cfc6b8", 0.85);
  const cream = stone("#dccba9", 0.6);
  m.solid(ring, 6.3, 10.6, sand, sand);
  // Joints between the large panels.
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const n = Math.max(Math.round(l / 4.2), 1);
    for (let k = 1; k < n; k++)
      m.box(
        [p[0] + ((q[0] - p[0]) * k) / n, 6.5, p[1] + ((q[1] - p[1]) * k) / n],
        [0.05, 4, 0.05],
        paint("#9c8468", 0.4),
        heading(p, q),
      );
    m.box(
      [(p[0] + q[0]) / 2, 8.45, (p[1] + q[1]) / 2],
      [l, 0.05, 0.05],
      paint("#9c8468", 0.4),
      heading(p, q),
    );
  });
  m.plate({ y: 6.3, p: ring }, soffit);
  m.solid(grow(ring, 0.35), 10.5, 11.2, sand, sand);
  m.solid(grow(ring, 0.25), 6.05, 6.5, sand, sand);
  m.plate({ y: 6.05, p: grow(ring, 0.25) }, soffit);
  // Hedge along the edge of the roof garden.
  const bed = grow(ring, -0.9);
  bed.forEach((p, i) => {
    const q = bed[(i + 1) % bed.length];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    m.box(
      [(p[0] + q[0]) / 2, 11, (p[1] + q[1]) / 2],
      [l, 0.9, 1],
      leaf("#56702f"),
      heading(p, q),
    );
  });
  // The street crosses from the north-east edge to the south-west one.
  const way = heading([-13884, 12893], [-13909, 12922]);
  m.at(8, 0, -17, way, () => {
    for (const x of [3.5, 13, 22.5, 32]) {
      for (const z of [6.6, -6.6, -18.5]) {
        if (z < -10 && x > 29) continue;
        m.solid(
          oval(0.62, 0.62, 16).map(([u, v]): Point => [u + x, v + z]),
          1.5,
          6.1,
          cream,
          cream,
        );
        // Fluted stone base.
        const flute = oval(1, 1, 24).map(([u, v], i): Point => {
          const k = i % 2 ? 1 : 0.9;
          return [u * k + x, v * k + z];
        });
        m.solid(flute, -1, 1.45, stone("#bfae90", 0.5), cream);
        m.solid(
          oval(1.08, 1.08, 16).map(([u, v]): Point => [u + x, v + z]),
          1.4,
          1.65,
          cream,
          cream,
        );
        m.solid(
          oval(0.95, 0.95, 16).map(([u, v]): Point => [u + x, v + z]),
          5.6,
          6.06,
          cream,
          cream,
        );
      }
      for (const z of [-3, 0, 3, -10.5, -14.5])
        m.box([x + 3, 5.99, z], [0.5, 0.07, 0.5], downlight);
    }
  });
  const [p, q] = [ring[1], ring[2]];
  const turn = heading(p, q);
  const out: Vec = [
    (p[0] + q[0]) / 2 + Math.sin(turn) * 0.12,
    8.6,
    (p[1] + q[1]) / 2 + Math.cos(turn) * 0.12,
  ];
  const [px, , pz] = spot(turn, 7.5, 0, 0);
  const group = m.build();
  group.add(
    name("MÖVENPICK", 10.5, "#c0202a", [
      [[out[0] - px, out[1], out[2] - pz], turn],
    ]),
    name("موڤنبيك", 6.5, "#c0202a", [
      [[out[0] + px, out[1], out[2] + pz], turn],
    ]),
  );
  return group;
}

// ----- The Bridge restaurant -----

export const THE_BRIDGE: Point = [-14225.8, 13298.4];

/** White restaurant across the street, with a shop on the ground at the sea. */
export function theBridge() {
  const m = new Model(700);
  const white = paint("#dcd6c9", 0.5);
  const trim = paint("#e4dfd3", 0.6);
  const [W, D, shop] = [57, 16.4, 36.5];
  slab(m, [0, W], [6.7, 11], [0, D], white);
  slab(m, [0, shop], [6.62, 6.7], [0, D], paint("#d9cba6", 0.9));
  // Beams run from the podium to the shop under the floor.
  for (let i = 0; i < 5; i++) {
    const z = 0.35 + (i * (D - 0.7)) / 4;
    slab(m, [0, shop], [6.05, 6.65], [z - 0.35, z + 0.35], white);
  }
  for (const x of [6, 14, 22, 30])
    for (const z of [2.4, 6.3, 10.2, 14])
      m.box([x, 6.55, z], [0.45, 0.07, 0.45], downlight);
  // The shop on the ground, and the stair tower beside it.
  slab(m, [shop, W], [-1, 6.7], [0, D], paint("#3a3d42", 0.25));
  slab(m, [39.3, 47.9], [-1, 11.4], [D, D + 8.5], white);
  const glass = facade("#4c4f52", "#66787c", {
    pane: 2.2,
    storey: 3.6,
    band: 0.05,
    pier: 0.05,
    depth: 0.2,
  });
  for (const back of [false, true])
    m.at(back ? W : 0, 0, back ? 0 : D, back ? Math.PI : 0, () => {
      const at = (x: number) => (back ? W - x : x);
      const span = (x0: number, x1: number): Point =>
        back ? [at(x1), at(x0)] : [x0, x1];
      const window = facade("#e9e3d6", "#2f3a3f", {
        pane: 1.5,
        storey: 2.1,
        band: 0.02,
        pier: 0.07,
        depth: 0.25,
      });
      for (const [x0, x1] of [
        [3, 13.5],
        [24.5, 35],
        [38, 46],
      ]) {
        const [l, r] = span(x0, x1);
        panel(m, l, r, 7.6, 9.7, 0.04, window);
        slab(m, [l - 0.3, r + 0.3], [7.3, 7.6], [0, 0.35], trim);
        slab(m, [l - 0.2, r + 0.2], [9.7, 9.9], [0, 0.25], trim);
      }
      // Middle bay with a small gable.
      const [l, r] = span(16.2, 21.8);
      slab(m, [l, r], [6.4, 12.6], [-1, 0.9], white);
      const c = (l + r) / 2;
      m.tower(
        [
          {
            y: 12.6,
            p: rect(r - l + 0.8, 2.6).map(([x, z]): Point => [x + c, z]),
          },
          { y: 13.7, p: rect(0.6, 2.6).map(([x, z]): Point => [x + c, z]) },
        ],
        trim,
        trim,
      );
      panel(m, c - 0.8, c + 0.8, 7.3, 9.6, 0.94, window);
      slab(m, [0, l], [11, 11.3], [-0.5, 0.35], trim);
      slab(m, [r, W], [11, 11.3], [-0.5, 0.35], trim);
      balustrade(m, 0.3, l - 0.2, 11.3, 0, trim);
      balustrade(m, r + 0.2, W - 0.3, 11.3, 0, trim);
      // Shop windows, a yellow board and white posters.
      const [s0, s1] = span(shop + 0.6, W - 0.6);
      panel(m, s0, s1, 0.2, 3.9, 0.05, glass);
      panel(m, s0, s1, 4.4, 6.2, 0.06, paint("#3a3d42", 0.3));
      const [y0, y1] = span(shop + 1, shop + 6);
      slab(m, [y0, y1], [0.4, 5.9], [0, 0.12], paint("#f2b91d", 0.9));
      const [w0, w1] = span(shop + 6.4, shop + 9);
      slab(m, [w0, w1], [0.6, 5.7], [0, 0.12], paint("#f3f2ee", 0.9));
    });
  slab(m, [W - 0.05, W + 0.05], [0.3, 3.8], [1, D - 1], glass);
  const group = m.build();
  group.add(
    name("The Bridge", 6, "#a3252b", [
      [[10.5, 7.05, D + 0.42], 0],
      [[10.5, 7.05, -0.42], Math.PI],
    ]),
  );
  group.rotation.y = heading(THE_BRIDGE, [-14268.2, 13260.3]);
  return group;
}

// ----- Footbridge with the screen -----

export const SCREEN_BRIDGE: Point = [-14521.8, 13602.4];

/** Deck from the Amwaj plaza to the sea side, with a long screen on its edge. */
export function screenBridge() {
  const m = new Model(700);
  const sand = paint("#d8cdb8", 0.45);
  const white = paint("#e6e2d8", 0.5);
  const floor = stone("#c9bca4", 0.3);
  const D = 29;
  slab(m, [-0.2, 25.2], [6, 6.9], [0, D], sand);
  slab(m, [-0.2, 25.2], [6.9, 6.95], [0.4, D - 0.4], floor);
  slab(m, [-6.3, 0], [6, 6.9], [22, D + 1], sand);
  // Pier walls stand well clear of the kerbs.
  for (const x of [1.4, 19.4])
    for (const z of [2.2, 10.4, 18.6, 26.8]) {
      slab(
        m,
        [x - 0.5, x + 0.5],
        [-1, 6],
        [z - 0.9, z + 0.9],
        stone("#d2c2a4", 0.6),
      );
      slab(m, [x - 0.8, x + 0.8], [5.4, 6], [z - 1.2, z + 1.2], sand);
    }
  slab(m, [-6.2, -5.2], [-1, 6], [23, D], stone("#d2c2a4", 0.6));
  for (let z = 3; z < D; z += 5.6)
    for (const x of [5, 10.4, 15.8])
      m.box([x, 5.94, z], [0.5, 0.07, 0.5], downlight);
  // Deep edge beams carry the screen; it shows plain fields of colour.
  const views = [
    "#5a2ea6",
    "#d1307f",
    "#f0f3f7",
    "#2f6fd0",
    "#e8812c",
    "#7b2fc0",
  ];
  for (const [z, s] of [
    [0, -1],
    [D, 1],
  ]) {
    slab(m, [-0.3, 25.3], [5.75, 7.05], [z - 0.25, z + 0.25], sand);
    if (s < 0) {
      slab(m, [3.4, 17.4], [6.9, 10], [z - 0.3, z + 0.35], paint("#23262a"));
      for (let i = 0; i < 6; i++)
        slab(
          m,
          [3.55 + i * 2.29, 3.55 + (i + 1) * 2.29],
          [7.05, 9.85],
          [z - 0.36, z - 0.3],
          lamp(views[i], 0.55),
        );
    } else balustrade(m, 7.5, 16.5, 7, z, paint("#e6dcc8", 0.5));
    const sides =
      s < 0
        ? [
            [-0.2, 3.4],
            [17.4, 25.2],
          ]
        : [
            [-0.2, 7.5],
            [16.5, 25.2],
          ];
    for (const [x0, x1] of sides) {
      const n = Math.max(Math.round((x1 - x0) / 2.6), 1);
      for (let i = 0; i < n; i++) {
        const w = (x1 - x0) / n;
        grille(m, [x0 + i * w, x0 + (i + 1) * w], [7.1, 9.55], z - 0.06, {
          step: 0.6,
          bar: 0.22,
          finish: white,
        });
        slab(
          m,
          [x0 + i * w - 0.06, x0 + i * w + 0.06],
          [7, 9.8],
          [z - 0.14, z + 0.14],
          paint("#f3f0e9", 0.5),
        );
      }
      slab(
        m,
        [x0, x1],
        [9.6, 9.78],
        [z - 0.14, z + 0.14],
        paint("#f3f0e9", 0.5),
      );
    }
  }
  const group = m.build();
  group.rotation.y = heading(SCREEN_BRIDGE, [-14504.1, 13619.3]);
  return group;
}
