// The elevated stations of Route 2020: The Gardens, Discovery Gardens and
// Al Furjan. A belly of grey metal like the hull of a boat on a row of
// concrete columns, dark louvred walls along its rim, and one golden roof that
// hangs low in the middle and rises to a pointed visor at both ends. Heights
// and curves were measured in photographs of Al Furjan; the outlines of all
// three stations come from the map.

import * as THREE from "three";
import {
  finned,
  leaf,
  louvres,
  Model,
  metal,
  paint,
  panels,
  type Vec,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";
import type { MetroStation, Strip } from "./data";
import {
  type Gate,
  GOLD,
  gate,
  PALE,
  RIM,
  SOFFIT,
  STEEL,
  through,
} from "./route2020-gate";

const HULL = panels("#4b453b", 6.6, 1.45, 0, 0.5);
const BAND = panels("#857f72", 1.45, 1.3, 0, 0.35);
const FIN = panels("#736e64", 1.9, 1.55, 0, 0.3);
const SLATS = louvres("#54504a", 12, 0.22);
const SCREEN = louvres("#55534f", 3.4, 0.26);
const PLANT = louvres("#7d7566", 7, 0.24);
const GLASS = finned("#4d5558", "#0e171c", 2.9, 2.2);
const BLUE = finned("#4b5a63", "#24485f", 2, 2.2);
const LINK = finned("#737e82", "#1c2a30", 2.6, 0.62);
const LIGHT = metal("#a9a9a5", 0.35);
const ARCH = metal("#a3a19a", 0.3);
const PIER = paint("#c6bfb2", 0.3);
const DECK = paint("#8b8882", 0.2);
const DARK = paint("#14181a");
const POST = paint("#454d50");
const SHADE = panels("#221f1b", 1.45, 6);
const SEAM = paint("#3a2c17");
const PERFORATED = panels("#a0875c", 2.4, 1.1, 0, 0.7);
const STRIPE = metal("#b08d3a", 0.2);
const SOIL = paint("#6d5a43");
const REEDS = leaf("#8d9455");
const CROWN = leaf("#4f5f35");
const TRUNK = paint("#77644c");

interface Place {
  /** Middle of the hall along the track and half its length. */
  mid: number;
  half: number;
  /** Outline of the hall as [along, right] pairs, left and right side. */
  left: Point[];
  right: Point[];
  gates: Gate[];
  /** Centre lines of the glazed bridges as [along, right] pairs. */
  bridges: { path: Point[]; width: number }[];
  /** Concrete barriers: metres to the right, from and to along the track. */
  barriers: number[][];
  /** Stretches of the median that hold plant rooms. */
  rooms: [number, number][];
}

const PLACES: Record<number, Place> = {
  70: {
    mid: 5.8,
    half: 87,
    left: [
      [-81.5, -11.4],
      [-60, -15.4],
      [-28.5, -19.6],
      [-16.5, -19.2],
      [26.3, -17.3],
      [63.3, -15.4],
      [92.5, -13.2],
    ],
    right: [
      [-81.5, 13.4],
      [-70.6, 14.9],
      [-37.2, 18.7],
      [3.3, 19.1],
      [41.5, 18.5],
      [82.5, 13.8],
      [93, 12.3],
    ],
    gates: [
      {
        at: [-34, -29.2, 0],
        length: 46.5,
        width: 7,
        gold: -1,
        front: 1,
        yard: [],
      },
      {
        at: [-16.4, 30, 0],
        length: 41,
        width: 8.4,
        gold: 1,
        front: -1,
        yard: [],
      },
    ],
    bridges: [
      {
        path: [
          [-22.6, -26.4],
          [-22.6, -18],
        ],
        width: 7,
      },
      {
        path: [
          [-24, 17.4],
          [-24, 26.6],
        ],
        width: 7,
      },
    ],
    barriers: [
      [-2.6, -80, 91],
      [8.4, -80, 91],
    ],
    rooms: [
      [-81, -70],
      [-45, -31],
      [44, 58],
      [81.5, 92],
    ],
  },
  // The map only traced the roof here; the hull is as long as the others.
  71: {
    mid: 0,
    half: 84,
    left: [
      [-84, -7.4],
      [-66, -10.4],
      [-40.5, -14.6],
      [36, -14.4],
      [54, -11.8],
      [84, -6.8],
    ],
    right: [
      [-84, 10.2],
      [-36, 18.8],
      [-22.2, 19.6],
      [32.7, 19.6],
      [44, 18.2],
      [84, 11],
    ],
    gates: [
      {
        at: [-3.6, 77.6, 0.204],
        length: 52,
        width: 8.2,
        gold: 1,
        front: -1,
        yard: [-1, 1],
        racks: true,
      },
    ],
    bridges: [
      {
        path: [
          [-19.2, 18],
          [-19.6, 33.6],
          [-11, 74.6],
        ],
        width: 6.6,
      },
    ],
    barriers: [],
    rooms: [
      [-82, -72],
      [-50, -36],
      [36, 50],
      [72, 82],
    ],
  },
  72: {
    mid: 3.6,
    half: 84,
    left: [
      [-81.5, -8.4],
      [-63.4, -11.3],
      [-35.7, -16],
      [-17.9, -15.8],
      [34.4, -14.9],
      [50.1, -12.4],
      [81.2, -7.5],
      [89, -6.4],
    ],
    right: [
      [-81.8, 10.3],
      [-32.2, 18.6],
      [35.9, 18.7],
      [44.8, 17.9],
      [88.9, 13],
    ],
    gates: [
      {
        at: [-10.7, -26.4, 0],
        length: 42.4,
        width: 8.4,
        gold: -1,
        front: 1,
        yard: [-1],
      },
      {
        at: [-11.8, 37.5, 0],
        length: 42.6,
        width: 8.4,
        gold: 1,
        front: -1,
        yard: [1, -1],
        racks: true,
      },
    ],
    bridges: [
      {
        path: [
          [-21.3, -22.6],
          [-21.3, -14.4],
        ],
        width: 7,
      },
      {
        path: [
          [-21.9, 17.2],
          [-21.9, 33.7],
        ],
        width: 7,
      },
    ],
    barriers: [
      [-2.2, -82, 88],
      [8.9, -82, 88],
    ],
    rooms: [
      [-79, -69],
      [-47.5, -33],
      [41, 55],
      [76, 86.5],
    ],
  },
};

/** Heights over the ground. */
const RIMS = 10.3;
const SOLE = 7.1;
const FLOOR = 9.9;
/** All curves are drawn for a hall of this half length and then stretched. */
const HALF = 84;
/** Edge of the roof, by metres from the middle. */
const eaves = through([
  [0, 14],
  [8, 14.1],
  [20, 16],
  [30, 18.2],
  [40, 21.2],
  [50, 23.6],
  [58, 25.4],
  [64, 27.6],
  [69, 30.1],
  [72, 32.4],
]);
const crest = through([
  [0, 26.4],
  [20, 26.9],
  [40, 28.8],
  [56, 31],
  [66, 32.3],
  [72, 32.5],
]);
const TIP = 72;
const TUCK = 0.42;
/** Upper edge of the louvred walls. */
const parapet = through([
  [33, 15.4],
  [38, 16.2],
  [48, 17],
  [62, 17.7],
  [84, 18.5],
]);
/** The arch band that closes the louvres towards the glass: metres by height. */
const arch = through([
  [RIMS, 31.2],
  [11.6, 31.4],
  [14, 32.4],
  [16.4, 34.2],
  [18.4, 36.8],
  [20, 40],
  [20.9, 43.5],
]);
/** Hull from its upper lip inwards: metres in from the rim, height. */
const NOSE: Point[] = [
  [0.75, RIMS],
  [0.3, RIMS - 0.08],
  [0.05, RIMS - 0.42],
  [0, RIMS - 0.9],
  [0.2, RIMS - 1.42],
  [0.75, RIMS - 1.9],
];
const flank = through([
  [0.75, RIMS - 1.9],
  [2.2, RIMS - 2.45],
  [4.6, RIMS - 2.85],
  [7.6, RIMS - 3.1],
  [10.5, SOLE],
]);

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Hall, roof and columns; along the track is x, to its right is z. */
function hall(
  { mid, half, left, right, rooms }: Place,
  rail: number,
  free: (area: Strip) => boolean,
) {
  const m = new Model(1000);
  const k = half / HALF;
  const [l, r] = [through(left), through(right)];
  const side = (x: number, s: number) => (s < 0 ? l(x) : r(x));
  const centre = (x: number) => (l(x) + r(x)) / 2;
  const broad = (r(mid) - l(mid)) / 2;
  const [x0, x1] = [mid - half + 0.5, mid + half - 0.5];

  // Hull: a rounded nose along each rim and the wide belly between them.
  const cols = 34;
  for (const s of [1, -1])
    m.sheet(
      cols,
      NOSE.length - 1,
      (u, v) => {
        const x = mix(x0, x1, u);
        const [d, y] = NOSE[Math.round(v * (NOSE.length - 1))];
        return [x, y, side(x, s) - s * d];
      },
      HULL,
      [x1 - x0, 2.9],
    );
  const under = (x: number, v: number): Vec => {
    const [a, b] = [l(x) + 0.75, r(x) - 0.75];
    const z = mix(a, b, v);
    return [x, flank(Math.min(z - a, b - z) + 0.75), z];
  };
  m.sheet(cols, 16, (u, v) => under(mix(x0, x1, u), v), HULL, [
    x1 - x0,
    broad * 2 - 1.5,
  ]);
  for (const s of [1, -1])
    m.sheet(
      cols,
      1,
      (u, v) => {
        const x = mix(x0, x1, u);
        return [x, RIMS + v * 0.22, side(x, s) - s * mix(0.6, 0.75, v)];
      },
      LIGHT,
    );

  // Roof: outer skin, golden underside and the edge between them.
  const reach = (t: number) =>
    broad *
    0.935 *
    (t < 44 ? 1 : Math.max(1 - ((t - 44) / 28.05) ** 2.5, 0) ** 0.4);
  const thick = through([
    [50, 1],
    [TIP, 0],
  ]);
  /** Height of the widest line of the roof and the rise above it. */
  const arc = (a: number) => {
    const tall = Math.max(crest(a) - eaves(a), 0.1) / (1 + Math.sin(TUCK));
    return [crest(a) - tall, tall];
  };
  const vault = (t: number, q: number, drop = 0): Vec => {
    const a = Math.abs(t);
    const x = mid + t * k;
    const [low, tall] = arc(a);
    // The skin turns in again below its widest line, like the rim of a bowl.
    const f = mix(-TUCK, Math.PI + TUCK, q / Math.PI);
    const wide = Math.max(reach(a) - drop * 0.6, 0);
    // The visor is a lens: thin at its edge and thick inside.
    const deep = drop * (Math.sin(f) + 3.4 * Math.sin(q) ** 2 * thick(a));
    return [x, low + tall * Math.sin(f) - deep, centre(x) - wide * Math.cos(f)];
  };
  /** From tip to tip, evenly round the blunt ends. */
  const along = (u: number) => {
    const a = Math.abs(u * 2 - 1);
    const t =
      a < 0.54
        ? (a / 0.54) * 44
        : 44 + 28 * Math.sin(((a - 0.54) / 0.46) * (Math.PI / 2)) ** 0.8;
    return u < 0.5 ? -t : t;
  };
  m.sheet(48, 14, (u, v) => vault(along(u), v * Math.PI), GOLD, [
    2 * TIP * k,
    42,
  ]);
  for (const s of [1, -1]) {
    // Only the visors show their underside; glass closes the middle.
    m.sheet(
      18,
      10,
      (u, v) => vault(s * along(0.66 + 0.34 * u), v * Math.PI, 0.55),
      SOFFIT,
      [48, 40],
    );
    m.sheet(
      48,
      1,
      (u, v) => vault(along(u), s > 0 ? 0 : Math.PI, v * 0.6),
      RIM,
    );
  }

  // Glass between hull and roof, closed by a round end under each visor.
  const pane = (t: number) => reach(t) * 0.9 - 0.7;
  const high = (x: number, z: number) => {
    const a = Math.min(Math.abs(x - mid) / k, TIP);
    const w = Math.min(Math.abs(z - centre(x)) / reach(a), 0.995);
    const [low, tall] = arc(a);
    return low + tall * Math.sqrt(1 - w * w) - 2 + 1.6 * w * w;
  };
  for (const s of [1, -1])
    m.sheet(
      26,
      1,
      (u, v) => {
        const t = mix(-44, 44, u);
        const x = mid + t * k;
        const z = centre(x) + s * (broad * 0.855 - 0.3);
        return [
          x,
          v ? eaves(Math.abs(t)) + 0.1 : FLOOR,
          v ? z : side(x, s) - s * 1.1,
        ];
      },
      GLASS,
    );
  for (const s of [1, -1]) {
    // Blue panes climb like stairs towards the middle between dark ones.
    const n = 22;
    for (let i = 0; i < n; i++) {
      const at = (u: number, v: number): Vec => {
        const q = ((i + u) / n - 0.5) * Math.PI * s;
        const x = mid + s * (44 + 8.5 * Math.cos(q)) * k;
        const z = centre(x) + pane(44) * Math.sin(q);
        return [x, mix(FLOOR, high(x, z), v), z];
      };
      const off = Math.abs(at(0.5, 0)[2] - centre(at(0.5, 0)[0]));
      const step =
        Math.round(9 * Math.max(1 - off / (pane(44) * 0.92), 0.2)) / 9;
      m.sheet(1, 1, (u, v) => at(u, v * step), BLUE);
      if (step < 1) m.sheet(1, 2, (u, v) => at(u, mix(step, 1, v)), SHADE);
    }
    // The mouth for the trains: a short barrel in front of the glass.
    const x = mid + s * 51.6 * k;
    const spring = rail + 2.8;
    const mouth = (q: number): Point => {
      const f = q * 4;
      if (f < 1) return [-5.1, mix(FLOOR, spring, f)];
      if (f > 3) return [5.1, mix(spring, FLOOR, f - 3)];
      const a = ((f - 1) / 2) * Math.PI;
      return [-5.1 * Math.cos(a), spring + 3.5 * Math.sin(a)];
    };
    m.sheet(
      24,
      1,
      (u, v) => {
        const [z, y] = mouth(u);
        return [x + s * 4.4 * v, y, z];
      },
      BAND,
    );
    m.sheet(
      24,
      1,
      (u, v) => {
        const [z, y] = mouth(u);
        const inner = 1 - 0.09 * v;
        return [x + s * 4.4, FLOOR + (y - FLOOR) * inner, z * inner];
      },
      LIGHT,
    );
    m.sheet(
      24,
      1,
      (u, v) => {
        const [z, y] = mouth(u);
        return [x + s * 1.2, mix(FLOOR, y, v), z];
      },
      DARK,
    );
  }

  // Louvred walls with their light edge, and the arches that end them.
  const last = HALF - 0.5;
  for (const e of [1, -1])
    for (const s of [1, -1]) {
      const wall = (t: number, y: number, d: number): Vec => {
        const x = mid + e * t * k;
        return [x, y, side(x, s) - s * d];
      };
      const slope = (y: number) => arch(y) + 1.5;
      let top = 14;
      for (let i = 0; i < 12; i++) top = parapet(slope(top));
      const louvred = (u: number, v: number, d: number) => {
        const y = mix(RIMS + 0.2, top, v);
        const t = mix(slope(y), last - 0.9, u);
        return wall(t, mix(RIMS + 0.2, parapet(t), v), d);
      };
      m.sheet(16, 6, (u, v) => louvred(u, v, 0.75), SLATS);
      m.sheet(10, 1, (u, v) => louvred(u, v, 1.2), SLATS);
      const [from, to] = [slope(top), last + 2.6];
      const cap: [number, number][] = [
        [0.65, -0.12],
        [0.65, 0.16],
        [1.3, 0.16],
        [1.3, -0.12],
      ];
      m.sheet(
        16,
        3,
        (u, v) => {
          const [d, h] = cap[Math.round(v * 3)];
          const t = mix(from, to, u);
          return wall(t, parapet(t) + h, d);
        },
        LIGHT,
      );
      // Arch band: outer face and its inner side.
      const strip: [number, number][] = [
        [2.1, 0.95],
        [2, 0.12],
        [0, 0.12],
        [-0.1, 1.5],
      ];
      m.sheet(
        12,
        3,
        (u, v) => {
          const y = mix(RIMS, 20.9, 1 - (1 - u) ** 1.3);
          const [dt, d] = strip[Math.round(v * 3)];
          return wall(arch(y) + dt * (1 - 0.35 * u), y, d + 0.6 * u * u);
        },
        ARCH,
      );
      // Grey fin that ends the wall, leaning out over the cut of the hull.
      const tail = (y: number) => last + 0.2 + (2.7 * (y - FLOOR)) / 8.6;
      const flat = (d: number, inner: number) =>
        m.sheet(
          3,
          3,
          (u, v) => {
            const t = (y: number) => mix(inner, tail(y), u);
            const y = mix(FLOOR, parapet(t(17)) + 0.1, v);
            return wall(t(y), y, d);
          },
          FIN,
        );
      flat(1.35, last - 9);
      flat(0.6, last - 1.1);
      m.sheet(
        1,
        3,
        (u, v) => {
          const y = mix(FLOOR, parapet(last + 2.5) + 0.1, v);
          return wall(tail(y), y, mix(0.6, 1.35, u));
        },
        FIN,
      );
      // Louvred screen across the open bay.
      m.sheet(
        2,
        1,
        (u, v) => {
          const x = mid + e * (last - 3.6) * k;
          const z = mix(s * 5.1, side(x, s) - s * 1.5, u);
          return [x, mix(FLOOR, 16.9, v), z];
        },
        SCREEN,
      );
    }
  for (const e of [1, -1]) {
    // Floor of the open bay, and the cut edge of the hull with its gap.
    const end = e > 0 ? x1 : x0;
    m.sheet(
      8,
      1,
      (u, v) => {
        const x = mix(mid + e * 44 * k, end, u);
        return [x, FLOOR, mix(l(x) + 1, r(x) - 1, v)];
      },
      DECK,
    );
    for (const s of [1, -1]) {
      const outer = side(end, s) - centre(end);
      m.sheet(
        14,
        1,
        (u, v) => {
          const d = Math.max(Math.abs(outer) - 2.3, 1) * (1 - (1 - u) ** 1.7);
          const z = side(end, s) - s * d;
          const low =
            d < 0.75
              ? through([
                  [0, RIMS - 0.9],
                  [0.2, RIMS - 1.42],
                  [0.75, RIMS - 1.9],
                ])(d)
              : flank(d);
          const up = RIMS - 0.9 * Math.max(1 - d / 0.75, 0) ** 2;
          return [end + e * 0.02, mix(low, up, v), z];
        },
        BAND,
      );
      const z = centre(end) + s * 2.3;
      m.sheet(1, 1, (u, v) => [end - e * 3 * u, mix(SOLE, RIMS, v), z], BAND);
    }
  }

  // Columns on the median, louvred plant rooms between some of them.
  const row = (x: number) => centre(x) + 0.1;
  for (const [a, b] of rooms) {
    const z = row((a + b) / 2) - 0.5;
    if (!free([a, b, z - 2.3, z + 2.3])) continue;
    const tall = a < mid - half * 0.8 || b > mid + half * 0.8;
    m.box([(a + b) / 2, 0.9, z], [b - a, SOLE - 0.75, 5.2], PLANT);
    m.box([(a + b) / 2, -0.6, z], [b - a + 0.3, 1.55, 5.5], PALE);
    if (tall) {
      const x = a < mid ? a + 1.4 : b - 1.4;
      m.box([x, 0.9, z], [3.4, Math.min(rail - 1.5, 12.6) - 0.9, 3.2], PLANT);
    }
  }
  for (let i = -8; i <= 8; i++) {
    const x = mid + (i * 11 - 5.6 * Math.sign(mid + 1)) * 1;
    if (x < x0 + 9 || x > x1 - 9) continue;
    if (rooms.some(([a, b]) => x > a - 0.6 && x < b + 0.6)) continue;
    if (!free([x - 0.7, x + 0.7, row(x) - 1.4, row(x) + 1.4])) continue;
    m.box([x, -0.8, row(x)], [1.5, SOLE + 1, 3.3], PIER);
  }

  m.fine = true;
  // Dark joints that cut the panels of the visor into triangles.
  for (const s of [1, -1])
    for (const lean of [1, -1])
      for (let i = 0; i < 15; i++) {
        const line = (f: number): Point => [
          mix(40, 78, i / 14) + lean * mix(-14, 14, f),
          f * Math.PI,
        ];
        const run: Vec[][] = [];
        let part: Vec[] = [];
        for (let j = 0; j <= 16; j++) {
          const [t, q] = line(j / 16);
          if (t > 34 && t < TIP - 0.6) part.push(vault(s * t, q, 0.62));
          else if (part.length) {
            run.push(part);
            part = [];
          }
        }
        run.push(part);
        for (const p of run)
          if (p.length > 1)
            m.sheet(
              p.length - 1,
              1,
              (u, v) => {
                const [x, y, z] = p[Math.round(u * (p.length - 1))];
                return [x + (v - 0.5) * 0.09, y, z];
              },
              SEAM,
            );
      }
  // Posts in front of the glass.
  for (const s of [1, -1])
    for (let t = -30; t <= 30; t += 2.9) {
      const x = mid + t * k;
      const z = centre(x) + s * (broad * 0.855 - 0.2);
      m.bar(
        [
          [x, RIMS, side(x, s) - s * 1],
          [x, eaves(Math.abs(t)), z],
        ],
        0.06,
        POST,
        4,
      );
    }
  m.fine = false;
  return m;
}

/** Glazed bridge between two golden bands, along [along, right] points. */
function bridge(m: Model, { path, width }: Place["bridges"][number]) {
  for (let i = 1; i < path.length; i++) {
    const [[a, b], [c, d]] = [path[i - 1], path[i]];
    const long = Math.hypot(c - a, d - b);
    // Overlap a little at a bend.
    const deep = long + (path.length > 2 ? 0.9 : 0);
    m.at((a + c) / 2, 0, (b + d) / 2, Math.atan2(c - a, d - b), () => {
      m.box([0, 8.35, 0], [width - 0.6, 0.5, deep], BAND);
      m.box([0, 13.9, 0], [width - 0.6, 0.4, deep], BAND);
      for (const s of [1, -1]) {
        const face = s * (width / 2);
        m.sheet(
          1,
          1,
          (u, v) => [face - s * 0.3, mix(9.6, 13.4, v), s * (0.5 - u) * deep],
          LINK,
        );
        // Rounded bands of perforated gold.
        for (const [y, h] of [
          [8.3, 1.6],
          [13.2, 1.35],
        ])
          m.sheet(
            1,
            6,
            (u, v) => {
              const q = (v - 0.5) * Math.PI;
              return [
                face - s * 0.45 + s * 0.55 * Math.cos(q),
                y + h * (0.5 + 0.5 * Math.sin(q)),
                s * (0.5 - u) * deep,
              ];
            },
            PERFORATED,
            [deep, 2.2],
          );
      }
    });
  }
}

/** Precast concrete barriers that part the road from the columns. */
function barrier(
  m: Model,
  [right, from, to]: number[],
  free: (area: Strip) => boolean,
) {
  for (let x = from; x < to; x += 6) {
    if (!free([x, x + 6, right - 0.2, right + 0.2])) continue;
    m.run(
      [
        [x, 0, right],
        [Math.min(x + 5.96, to), 0, right],
      ],
      [
        [0.32, -0.3],
        [0.32, 0.12],
        [0.13, 0.4],
        [0.1, 0.95],
        [-0.1, 0.95],
        [-0.13, 0.4],
        [-0.32, 0.12],
        [-0.32, -0.3],
      ],
      PALE,
    );
  }
}

/** Planters, grass, trees and street furniture in front of an entrance. */
function forecourt(m: Model, g: Gate) {
  const out = g.front;
  const half = g.length / 2;
  m.at(g.at[0], 0, g.at[1], g.at[2], () => {
    for (const s of g.yard) {
      const x = s * (half + 9.5);
      // Two steps of pale planters, a bench and a tree or two.
      planter(m, [x, 0, out * 2.8], [9, 0.75, 3.6], s * 2);
      planter(m, [x - s * 1.2, 0, -out * 1.4], [6.5, 1.1, 3.4], 0);
      m.box([x + s * 5.4, 0, out * 3], [0.9, 0.48, 3], PALE);
      m.box([x + s * 5.75, 0.48, out * 3], [0.25, 0.4, 3], PALE);
    }
    m.fine = true;
    // A row of bollards along the kerb, from the doors outwards.
    const gold = -g.gold * out;
    for (let i = 0; i < 9; i++)
      bollard(m, gold * (half + 8.6 - i * 1.7), out * 9.6);
    if (g.racks)
      // Flat canopies on bent frames over the bicycle stands.
      for (let i = 0; i < 3; i++) {
        const x = -gold * (half + 4.4 + i * 4.2);
        const z = -out * 5.6;
        m.box([x, 2.86, z], [3.3, 0.14, 3.4], STEEL);
        for (const a of [1.5, -1.5]) {
          m.box([x + a, 0, z - out * 1.6], [0.13, 2.95, 0.16], STEEL);
          m.box([x + a, 2.74, z], [0.13, 0.13, 3.3], STEEL);
        }
        for (const a of [-1.1, 0, 1.1])
          m.add(
            new THREE.TorusGeometry(0.38, 0.035, 4, 10)
              .rotateY(Math.PI / 2)
              .translate(x + a, 0.4, z + out * 0.4),
            STEEL,
          );
      }
    m.fine = false;
  });
}

function bollard(m: Model, x: number, z: number) {
  const ring = (r: number, h: number, y: number, open: boolean) =>
    new THREE.CylinderGeometry(r, r, h, 7, 1, open).translate(x, y, z);
  m.add(ring(0.15, 1.05, 0.5, false), PALE);
  for (const y of [0.35, 0.75]) m.add(ring(0.16, 0.13, y, true), STRIPE);
}

/** Repeatable scatter between -1 and 1. */
const spin = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5;
  return (v - Math.floor(v)) * 2 - 1;
};

/** A low box of pale stone with tufts of long grass and perhaps a tree. */
function planter(
  m: Model,
  [x, y, z]: Vec,
  [w, h, d]: Vec,
  /** Where along it a tree stands, or 0 for none. */
  tree: number,
) {
  m.box([x, y - 0.4, z], [w, h + 0.4, d], PALE);
  m.box([x, y + h - 0.3, z], [w - 0.5, 0.36, d - 0.5], SOIL);
  const seed = x * 3.7 + z;
  m.fine = true;
  if (tree) sapling(m, x + tree, y + h, z, seed);
  const n = Math.round(w * d * 2.2);
  for (let i = 0; i < n; i++)
    tuft(
      m,
      x + spin(seed + i) * (w / 2 - 0.35),
      y + h,
      z + spin(seed + i + 0.4) * (d / 2 - 0.35),
      seed + i * 1.7,
    );
  m.fine = false;
}

/** A young tree: a thin stem under a loose crown of leafy sprays. */
function sapling(m: Model, x: number, y: number, z: number, seed: number) {
  const stem = (to: Vec, r: number) =>
    m.bar([[x + 0.1, y + 1.7, z], to], r, TRUNK, 4, r * 0.5);
  m.bar(
    [
      [x, y, z],
      [x + 0.1, y + 1.7, z],
    ],
    0.08,
    TRUNK,
    5,
    0.06,
  );
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + seed;
    stem([x + Math.cos(a) * 1.2, y + 3.2, z + Math.sin(a) * 1.2], 0.045);
  }
  for (let i = 0; i < 150; i++) {
    const a = i * 2.4;
    const high = (i + 0.5) / 150;
    const out = (0.55 + 0.45 * Math.abs(spin(seed + i))) * 1.95;
    const r = out * Math.sin(Math.PI * (0.12 + 0.8 * high)) ** 0.7;
    const [px, py, pz] = [
      x + Math.cos(a) * r,
      y + 1.8 + high * 2.7,
      z + Math.sin(a) * r,
    ];
    const t = a + spin(seed + i * 0.7) * 1.2;
    const l = 0.42 + 0.14 * spin(seed + i * 0.3);
    const droop = -0.25 + 0.3 * spin(seed + i * 0.9);
    const [c, s] = [Math.cos(t) * l, Math.sin(t) * l];
    m.sheet(
      1,
      1,
      (u, v) => {
        const [f, g] = [u * 2 - 1, v * 2 - 1];
        // A diamond: long along the twig, narrow across it.
        const [p, q] = [(f + g) / 2, (f - g) / 2];
        return [
          px + c * p - s * q * 0.62,
          py + droop * p + 0.12 * q,
          pz + s * p + c * q * 0.62,
        ];
      },
      CROWN,
    );
  }
}

/** Long blades of grass that bend outwards from one root. */
function tuft(m: Model, x: number, y: number, z: number, seed: number) {
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + spin(seed) * 3;
    const l = 0.8 + 0.3 * spin(seed + i * 0.31);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const lie = 0.8 + 0.35 * spin(seed + i * 0.77);
    m.sheet(
      1,
      2,
      (u, v) => {
        const out = [0, 0.32, 0.95][v * 2] * l * lie;
        const up = [0, 0.75, 0.95 - lie * 0.4][v * 2] * l;
        const w = (u - 0.5) * [0.16, 0.12, 0.01][v * 2];
        return [x + c * out - s * w, y + up, z + s * out + c * w];
      },
      REEDS,
    );
  }
}

export function route2020(site: MetroStation) {
  const [x, z, y, ground, turn] = site.at;
  const place = PLACES[site.code] ?? PLACES[72];
  const group = new THREE.Group();
  // Nothing of the station stands on the streets that pass below it.
  const free = ([a, b, c, d]: Strip) =>
    !site.clear?.some((s) => a < s[1] && b > s[0] && c < s[3] && d > s[2]);
  const near = new Model(420);
  for (const b of place.bridges) bridge(near, b);
  for (const b of place.barriers) barrier(near, b, free);
  for (const g of place.gates) {
    gate(near, g);
    forecourt(near, g);
  }
  group.add(
    ...hall(place, y - ground, free).build().children,
    ...near.build().children,
  );
  for (const o of group.children) o.position.y = ground;
  group.position.set(x, 0, z);
  group.rotation.y = turn;
  return group;
}
