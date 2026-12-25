// What stands on the pontoons of the northern basins: the kiosk of the charter
// company on its deck, white cabins, a floating office, upright flags, boards,
// bins and life rings. Metres from the middle of the site, heights above the water.
import {
  type Finish,
  facade,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { quads, round } from "./marina-walk-kit";
import { boards, led } from "./marina-walk-skin";

/** Top of the floating decks. */
const DECK = 0.56;
const white = paint("#e9ebe8", 0.25);
const blue = paint("#2355a4", 0.25);
const navy = paint("#23365e", 0.15);
const steel = metal("#aeb3b5", 0.15);
const glass = facade("#dfe3e2", "#5d7f8a", {
  pane: 1.1,
  storey: 1.5,
  band: 0.04,
  pier: 0.06,
  depth: 0.05,
});

/** A mast with an upright cloth that bends a little in the wind. */
export function flag(
  m: Model,
  [x, z]: Point,
  y: number,
  {
    high = 6.4,
    long = 5,
    wide = 1.1,
    color = "#5a3f9c",
    turn = 0,
  }: {
    high?: number;
    long?: number;
    wide?: number;
    color?: string;
    turn?: number;
  },
) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [0.55, 0.08, 0.55], paint("#3c3f42"));
    m.bar(
      [
        [0, 0.05, 0],
        [0, high, 0],
      ],
      0.035,
      steel,
      6,
      0.02,
    );
    const cloth = paint(color, 0.3);
    for (const side of [1, -1])
      m.sheet(
        3,
        6,
        (u, v): Vec => {
          const t = side > 0 ? u : 1 - u;
          return [
            0.06 + t * wide * (1 - 0.12 * v * v),
            high - long + v * long - 0.06,
            Math.sin(t * 2.6 + v * 2) * 0.09 * t + side * 0.006,
          ];
        },
        cloth,
      );
  });
}

/** Red ring on a stand that leans on the deck. */
export function ringStand(m: Model, [x, z]: Point, y: number, turn: number) {
  m.at(x, y, z, turn, () => {
    m.bar(
      [
        [-0.2, 0, 0.1],
        [0, 1, 0],
        [0.2, 0, 0.1],
      ],
      0.022,
      steel,
      5,
    );
    m.sheet(
      14,
      6,
      (u, v) => {
        const [a, b] = [u * Math.PI * 2, v * Math.PI * 2];
        const r = 0.29 + Math.cos(b) * 0.06;
        return [
          Math.cos(a) * r,
          0.68 + Math.sin(a) * r,
          0.13 + Math.sin(b) * 0.06,
        ];
      },
      paint("#d8362a", 0.2),
      [1, 1],
    );
  });
}

/** Wheeled bin with a lid. */
function wheeled(
  m: Model,
  [x, z]: Point,
  y: number,
  turn: number,
  hex: string,
) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0.1, 0], [0.5, 0.82, 0.5], paint(hex, 0.12));
    m.box([0, 0.92, 0.02], [0.56, 0.08, 0.6], paint(hex, 0.2));
    for (const e of [-0.2, 0.2])
      m.box([e, 0, -0.24], [0.06, 0.2, 0.2], paint("#1c1d1f"));
  });
}

/** Float of its own below a cabin. */
function raft(m: Model, long: number, wide: number) {
  m.box([0, -0.9, 0], [long, 0.68, wide], paint("#2f2f2d"));
  m.box([0, -0.22, 0], [long + 0.1, 0.23, wide + 0.1], steel);
}

/** Cabin of white boards with blue frames and a dark roof of solar panels. */
function cabin(m: Model, long: number, wide: number, high: number) {
  const [h, d] = [long / 2, wide / 2];
  m.box([0, 0, 0], [long, high, wide], white);
  m.box([0, high, 0], [long + 0.5, 0.14, wide + 0.5], white);
  m.box([0, high + 0.14, 0], [long - 0.3, 0.06, wide - 0.2], navy);
  m.box([0, high * 0.86, 0], [long + 0.02, 0.16, wide + 0.02], blue);
  m.fine = true;
  for (const e of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = -h + ((i + 0.5) * long) / 4;
      m.box([x, 0.95, e * d], [long / 4 - 0.5, 1.3, 0.08], blue);
      m.box([x, 1.03, e * (d + 0.02)], [long / 4 - 0.68, 1.12, 0.07], glass);
    }
    m.box([e * h, 0.03, 0], [0.06, 2.05, 0.95], blue);
  }
  for (let y = 0.25; y < 0.9; y += 0.2)
    m.box([0, y, 0], [long + 0.012, 0.012, wide + 0.012], paint("#c9cdca"));
  m.fine = false;
}

/** Eight-sided kiosk with big windows, a blue foot and a rail on its flat roof. */
function kiosk(m: Model) {
  const cream = paint("#efe9d6", 0.35);
  const ring = (r: number): Point[] =>
    Array.from({ length: 8 }, (_, i): Point => {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      return [Math.cos(a) * r, Math.sin(a) * r];
    });
  m.solid(ring(2.75), 0, 0.42, blue, blue);
  m.solid(ring(2.7), 0.42, 1, cream, cream);
  m.solid(ring(2.62), 1, 2.75, glass, cream);
  m.solid(ring(3.05), 2.75, 3.12, cream, cream);
  m.solid(ring(3.09), 3.12, 3.26, blue, blue);
  m.solid(ring(3.05), 3.26, 3.44, cream, cream);
  for (const [x, z] of ring(2.68))
    m.box([x, 1, z], [0.2, 1.75, 0.2], cream, -Math.atan2(z, x));
  m.fine = true;
  const path = [...ring(2.8), ring(2.8)[0]];
  for (const y of [3.75, 4.05, 4.35])
    m.bar(
      path.map(([x, z]): Vec => [x, y, z]),
      0.022,
      steel,
      5,
    );
  for (const [x, z] of ring(2.8))
    m.bar(
      [
        [x, 3.44, z],
        [x, 4.35, z],
      ],
      0.025,
      steel,
      5,
    );
  m.fine = false;
}

/** The kiosk on a timber deck that stands on two dark piles beside the walk. */
export const KIOSK: Point = [647.6, -485.6];
export function charterDeck(m: Model) {
  const y = 1.66;
  const planks = boards("#b98f66", 0.14, "#6d5038");
  const [w, d] = [9.4, 7.4];
  m.sheet(1, 1, (u, v): Vec => [(u - 0.5) * w, y, (0.5 - v) * d], planks, [
    w,
    d,
  ]);
  m.box([0, y - 0.5, 0], [w, 0.48, d], paint("#7d5f45", 0.1));
  for (const x of [-2.8, 2.8])
    round(
      m,
      [x, 0, 0.6],
      [
        [0.42, -2],
        [0.42, y - 0.4],
      ],
      paint("#2c2e30"),
      12,
    );
  m.at(0.5, y, -0.5, 0.2, () => kiosk(m));
  m.fine = true;
  // Rails of plain flat bars on three sides.
  const corners: Point[] = [
    [w / 2, -d / 2],
    [w / 2, d / 2],
    [-w / 2, d / 2],
    [-w / 2, -d / 2],
  ];
  const bars: Vec[] = [];
  for (let i = 1; i < corners.length; i++) {
    const [[ax, az], [bx, bz]] = [corners[i - 1], corners[i]];
    const n = Math.round(Math.hypot(bx - ax, bz - az) / 0.16);
    const [dx, dz] = [(bx - ax) / n, (bz - az) / n];
    for (let k = 0; k < n; k++) {
      const [x, z] = [ax + dx * k, az + dz * k];
      const [u, v] = [x + dx * 0.3, z + dz * 0.3];
      bars.push([x, y, z], [u, y, v], [u, y + 1.05, v], [x, y + 1.05, z]);
    }
    m.bar(
      [
        [ax, y + 1.08, az],
        [bx, y + 1.08, bz],
      ],
      0.035,
      steel,
      6,
    );
  }
  quads(m, bars, steel);
  m.fine = false;
}

/** Office that floats: white above, turquoise towards the water, dark windows. */
function office(m: Model) {
  const [l, w, h, cut] = [9, 4, 3, 0.7];
  const ring: Point[] = [
    [-l / 2 + cut, w / 2],
    [l / 2 - cut, w / 2],
    [l / 2, w / 2 - cut],
    [l / 2, -w / 2 + cut],
    [l / 2 - cut, -w / 2],
    [-l / 2 + cut, -w / 2],
    [-l / 2, -w / 2 + cut],
    [-l / 2, w / 2 - cut],
  ];
  for (const [y0, y1, hex] of [
    [0, 0.5, "#1d8f96"],
    [0.5, 1, "#4fb0b2"],
    [1, 1.5, "#a3d3d1"],
    [1.5, h, "#eef1ef"],
  ] as const)
    m.solid(ring, y0, y1, paint(hex, 0.25), paint("#dfe4e2", 0.2));
  const dark = facade("#d9dedd", "#24323a", {
    pane: 1.5,
    storey: 1.4,
    band: 0.03,
    pier: 0.03,
    depth: 0.04,
  });
  for (const e of [-1, 1])
    m.at(0, 0, (e * w) / 2, e > 0 ? 0 : Math.PI, () =>
      panel(m, -l / 2 + 1.1, l / 2 - 1.1, 1.1, 2.5, 0.03, dark),
    );
}

/** White board with a slanting top that names a boat trip. */
function tripBoard(m: Model) {
  const f = paint("#eceae4", 0.3);
  const red = paint("#8d3a2a", 0.15);
  const c = (z: number): Vec[] => [
    [-0.75, 0, z],
    [0.75, 0, z],
    [0.75, 1.05, z],
    [-0.75, 1.6, z],
  ];
  quads(m, [...c(0.12), ...c(-0.12).reverse()], f);
  for (const e of [-0.75, 0.75])
    m.box([e, 0, 0], [0.07, e < 0 ? 1.66 : 1.1, 0.28], red);
}

type Place = [x: number, z: number, turn: number];
const GATE = "#2f5fb8";
/** Flags: place, colour, height of the mast. */
const FLAGS: [...Place, string, number, number?][] = [
  [638.8, -517.3, 0.4, "#e8e6f0", 7.4],
  [643.1, -511.6, 0.4, "#5b4a9e", 7.4],
  [647.7, -505.6, 0.5, "#e8e6f0", 7.4],
  [652.3, -499.6, 0.5, "#5b4a9e", 7.4],
  [664.4, -485.2, 0.7, "#e8e6f0", 7, 1.7],
  [652.2, -482.4, 0.8, "#5b4a9e", 7, 1.66],
  [816.4, -874.3, 2.4, "#e9a51e", 5.6],
  [830.3, -881, 2.4, "#e9a51e", 5.6],
  [842.1, -893, 2.6, "#e9a51e", 5.6],
  [823.4, -877.7, 2.4, "#6a4aa8", 5.2],
  [836.4, -884, 2.4, "#6a4aa8", 5.2],
  [803.4, -662.4, 1.2, GATE, 6.4],
  [803.4, -676.2, 1.2, GATE, 6.4],
  [717.6, -671, 1.1, "#6a4aa8", 6.4],
  [689.4, -914.4, 0.2, GATE, 4.6],
  [702.5, -918, 0.2, GATE, 4.6],
  [716.5, -916.6, 0.2, GATE, 4.6],
  [730.2, -916, 0.2, GATE, 4.6],
];

export const AFLOAT: Point = [760, -760];
/** Everything on the pontoons of the two northern basins. */
export function afloat(m: Model) {
  const at = ([x, z, turn]: Place, y: number, build: () => void) =>
    m.at(x - AFLOAT[0], y, z - AFLOAT[1], turn, build);
  m.fine = true;
  for (const [x, z, turn, color, high, y = DECK] of FLAGS)
    flag(m, [x - AFLOAT[0], z - AFLOAT[1]], y, {
      high,
      long: high - 1.4,
      wide: high > 6 ? 1.15 : 0.95,
      color,
      turn,
    });
  m.fine = false;
  at([816.4, -766, -1.5], DECK, () => {
    raft(m, 9, 4.2);
    cabin(m, 7, 3, 2.7);
  });
  at([756, -908.4, 0.2], DECK, () => {
    raft(m, 9.6, 4.6);
    office(m);
  });
  m.fine = true;
  at([820.2, -776, 1.3], DECK, () => tripBoard(m));
  at([820.4, -780.4, 1.35], DECK, () => {
    m.box([0, 0, 0], [1.5, 0.75, 0.6], white);
    m.box([1.1, 0, 0], [0.16, 0.62, 0.16], paint("#c9261f", 0.2));
  });
  for (const [x, z, hex] of [
    [821.4, -784.6, "#e2b024"],
    [821.6, -785.8, "#2a62b4"],
    [834.2, -726.6, "#c9261f"],
    [834.2, -725.6, "#e2b024"],
    [803.4, -901.8, "#2a62b4"],
  ] as const)
    wheeled(m, [x - AFLOAT[0], z - AFLOAT[1]], x > 830 ? 1.6 : DECK, 1.2, hex);
  // Coloured boxes with round signs beside the boats for hire.
  for (const [x, z, hex] of [
    [787.3, -893.6, "#c4242c"],
    [790.6, -895, "#23366e"],
    [794, -896.4, "#e6e8e6"],
    [826.4, -879.2, "#e9b01e"],
  ] as const)
    at([x, z, 0.4], DECK, () => {
      m.box([0, 0, 0], [1.05, 0.72, 0.72], paint(hex, 0.2));
      for (let i = 0; i < 3; i++)
        m.box([-0.3 + i * 0.3, 0.3, 0.366], [0.16, 0.16, 0.01], white);
    });
  for (const p of [
    [804.4, -668, 1.5],
    [775, -674.6, 0.2],
    [757, -674.6, 0.2],
    [821.6, -790.6, 1.3],
    [820, -757, 1.3],
    [778.6, -893.2, 0.4],
    [736.4, -914.4, 0.1],
    [701.6, -907.2, 0.1],
  ] as Place[])
    ringStand(m, [p[0] - AFLOAT[0], p[1] - AFLOAT[1]], DECK, p[2]);
  m.fine = false;
  // White steel platform before the gate, on two posts with rust at their feet.
  at([838.4, -728.6, 0.35], 0, () => {
    m.box([0, 1.36, 0], [5, 0.24, 4], white);
    for (const x of [-1.8, 1.8]) {
      const post = (r: number, y0: number, y1: number, f: Finish) =>
        round(
          m,
          [x, 0, 0.8],
          [
            [r, y0],
            [r, y1],
          ],
          f,
          12,
        );
      post(0.24, 0.5, 1.4, white);
      post(0.25, -1.6, 0.5, paint("#8a4e30", 0.05));
    }
    m.fine = true;
    for (const z of [-1.95, 1.95])
      for (const y of [1.95, 2.3, 2.65])
        m.bar(
          [
            [-2.45, y, z],
            [2.45, y, z],
          ],
          0.022,
          white,
          5,
        );
    m.box([1.7, 1.6, -1.2], [0.8, 1.3, 0.5], paint("#b9bdbc", 0.1));
    m.fine = false;
  });
  // Bow of white sheet over the gate to the eastern pontoon.
  at([692.8, -925.2, Math.PI], 1.7, () => {
    for (const e of [-1, 1]) {
      m.box([e * 1.25, 0, 0], [0.28, 2.5, 1.5], white);
      round(
        m,
        [e * 3.4, -1.7, -2.6],
        [
          [0.45, -1],
          [0.45, 3.1],
          [0.52, 3.12],
          [0.001, 3.42],
        ],
        white,
        14,
      );
    }
    const c: Vec[] = [];
    const arc = (i: number, r: number, z: number): Vec => {
      const a = Math.PI * (0.94 - (i / 10) * 0.88);
      return [Math.cos(a) * r, 1.9 + Math.sin(a) * r * 0.78, z];
    };
    for (let i = 0; i < 10; i++) {
      c.push(arc(i, 1.42, 0.8), arc(i + 1, 1.42, 0.8));
      c.push(arc(i + 1, 1.42, -0.8), arc(i, 1.42, -0.8));
      c.push(arc(i, 1.3, 0.8), arc(i + 1, 1.3, 0.8));
      c.push(arc(i + 1, 1.42, 0.8), arc(i, 1.42, 0.8));
      c.push(arc(i + 1, 1.3, 0.8), arc(i, 1.3, 0.8));
      c.push(arc(i, 1.3, -0.8), arc(i + 1, 1.3, -0.8));
    }
    quads(m, c, white);
  });
}

/** Cone on a ball that marks the way for ships. */
export const BUOY: Point = [490, -440];
export function buoy(m: Model) {
  round(
    m,
    [0, 0, 0],
    [
      [0.01, -0.3],
      [0.42, -0.1],
      [0.46, 0.16],
      [0.3, 0.4],
      [0.12, 1.1],
      [0.1, 1.22],
      [0.001, 1.24],
    ],
    paint("#e8702a", 0.3),
    14,
  );
  m.box([0, 0.66, 0.2], [0.2, 0.24, 0.02], white);
}

/** Blue strips of light under the edge of the walk at the berths. */
export function berthLights(m: Model, from: Point, to: Point) {
  const l = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const turn = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  for (let s = 3; s < l; s += 6)
    m.box(
      [
        from[0] + ((to[0] - from[0]) * s) / l,
        1.22,
        from[1] + ((to[1] - from[1]) * s) / l,
      ],
      [1.5, 0.1, 0.06],
      led("#1f6bff", 1),
      turn,
    );
}
