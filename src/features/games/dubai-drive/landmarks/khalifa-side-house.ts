// The sickle-shaped club house between the Burj Khalifa and the tennis courts:
// three glazed storeys over a base of black stone, a roof terrace behind clear
// screens with its pool, sails and steel drum, a tall porch towards the pools
// and the glass link to the tower. Plan as mapped, heights measured on an
// aerial view, fronts after street views of 2013 and walks of 2026.
import {
  type Finish,
  fabric,
  facade,
  lamp,
  type Model,
  metal,
  paint,
  panels,
  type Vec,
} from "./coat";
import { smooth } from "./downtown-kit";
import {
  BLACK,
  EAVE,
  GREY,
  SILVER,
  Sides,
  type Span,
  WHITE,
} from "./khalifa-side-kit";
import type { Point } from "./kit";
import { curtain, plane, quads, shine, slab } from "./lake-kit";
import { boards, flags } from "./marina-walk-skin";
import {
  bench,
  near,
  pane,
  parasol,
  pool,
  type Street,
  sunbed,
  table,
  wash,
} from "./street-kit";

/** Corners by the lake, by the tower and by the ring road. */
const LAKE: Point = [3.5, 122.2];
const TOWER: Point = [-17.5, 89.9];
const ROAD: Point = [-80.9, 107.2];
const HOUSE = new Sides([
  [ROAD, [-66.8, 113.6], [-51.4, 118.8], [-33.1, 122.7], [-14.2, 124.2], LAKE],
  [LAKE, [-2.8, 114.8], [-8.8, 106.3], [-13.6, 98], TOWER],
  [
    TOWER,
    [-23.5, 93],
    [-29.1, 95.8],
    [-37.1, 99],
    [-49.6, 101.9],
    [-64.7, 105.4],
    ROAD,
  ],
]);
const [SOUTH, EAST, NORTH] = [0, 1, 2];

/** Metres above the lake: foot in the ground, top of the base, eaves, roof. */
const FOOT = 1.2;
const LIFT = 1.05;
const STONE = 7.4 + LIFT;
const EAVES = [13.25, 17.2, 21.1, 25];
const DECK = 22.25;
const RAIL = 26;
/** Level of the plaza before the porch. */
const DOOR = 4.65;
/** Ceiling of the porch. */
const HEAD = 12.3;

/** Glass lies this far behind the base, uprights end flush with it. */
const PANE = -0.35;
const OUT: Span = [PANE, 0];
const glazed = (storey: number) =>
  facade("#7c8485", "#43524f", { storey, band: 0, pier: 0.03, depth: 0.05 });
const LOWER = glazed(4.8);
const UPPER = glazed(3.92);
const WARM = lamp("#ffd49a", 1);
/** Thin line of light along every eave after dark. */
const EDGE = lamp("#ffe9c4", 0.55);
const LOBBY = facade("#7f8587", "#5c5a55", {
  // Glass of this height is lit all evening, see coat.ts.
  storey: 4.55,
  band: 0,
  pier: 0.04,
  depth: 0.06,
});
const BRONZE = paint("#8d6c48", 0.3);
const TIMBER = boards("#5d443a", 0.14, "#3a2a24");
const DRUM = panels("#bdc3c5", 1.25, 7, 0, 0.35);
const GRAVEL = paint("#d9c6ab", 0.1);
const POOL = paint("#17aebf", 0.8);
const SAIL = fabric("#ecdcc0", 0.25);

/** Panes of the porch, and of the two glazed halls on the lake side. */
const PORCH: Span = [8, 18];
const HALLS: Span[] = [
  [15, 19],
  [21, 25],
];

/** A side of the plan without some of its panes. */
const between = (n: number, gaps: Span[]): Span[] => {
  const list: Span[] = [];
  let from = 0;
  for (const [a, b] of [...gaps, [n, n] as Span]) {
    if (a > from) list.push([from, a]);
    from = b;
  }
  return list;
};

/** Base of polished black stone with thin lines of light let into it. */
function base(m: Model) {
  for (const i of [SOUTH, EAST, NORTH]) {
    const gaps = i === EAST ? [PORCH] : i === SOUTH ? HALLS : [];
    for (const [from, to] of between(HOUSE.count[i], gaps))
      HOUSE.wall(m, i, 0, [FOOT, STONE], BLACK, { from, to });
    HOUSE.strip(m, i, [PANE - 0.1, 0], STONE, GREY);
  }
  // Three rows, each line four to five panes long and none above another.
  const rows: [number, number, number, number][] = [
    [SOUTH, 6.7, 2, 5],
    [SOUTH, 6.7, 26, 31],
    [SOUTH, 6.7, 41, 46],
    [SOUTH, 6.9, 53, 57],
    [SOUTH, 5.65, 10, 15],
    [SOUTH, 5.65, 28, 33],
    [SOUTH, 5.65, 49, 54],
    [SOUTH, 4.6, 12, 15],
    [SOUTH, 4.6, 32, 37],
    [SOUTH, 4.6, 53, 57],
    [EAST, 5.6, 2, 6],
    [EAST, 4.7, 4, 8],
    [EAST, 6.4, 19, 23],
    [EAST, 5.6, 21, 25],
    [EAST, 4.7, 19, 22],
    [NORTH, 6.7, 14, 19],
    [NORTH, 5.65, 22, 27],
    [NORTH, 6.7, 31, 36],
  ];
  HOUSE.lines(
    m,
    rows.map(([i, y, from, to]) => [i, y + LIFT, from, to]),
  );
}

/** Glazed halls in the base, their glass a little behind the stone. */
function halls(m: Model) {
  for (const [from, to] of HALLS) {
    HOUSE.wall(m, SOUTH, PANE, [FOOT + 1, STONE], LOBBY, {
      from,
      to,
      zero: STONE - 4.55,
    });
    m.fine = true;
    HOUSE.fins(m, SOUTH, [PANE, -0.05], [4.3, STONE], 0.07, GREY, {
      from,
      to: to + 1,
    });
    HOUSE.wall(m, SOUTH, PANE + 0.04, [6.85, 7], GREY, { from, to });
    m.fine = false;
  }
}

/** Three storeys of glass, their white sills, uprights and eaves. */
function storeys(m: Street) {
  for (const i of [SOUTH, EAST, NORTH]) {
    const n = HOUSE.count[i];
    const parts = i === EAST ? between(n, [PORCH]) : [[0, n] as Span];
    for (const [from, to] of parts)
      HOUSE.wall(m, i, PANE, [STONE, EAVES[0]], LOWER, { from, to });
    if (i === EAST) {
      const [from, to] = PORCH;
      const top: Span = [HEAD, EAVES[0]];
      HOUSE.wall(m, i, PANE, top, LOWER, { from, to, zero: STONE });
    }
    for (const k of [0, 1])
      HOUSE.wall(m, i, PANE, [EAVES[k], EAVES[k + 1]], UPPER, {
        zero: EAVES[0],
      });
    // The roof terrace lies behind a closed sill and clear glass.
    HOUSE.wall(m, i, PANE, [EAVES[2], DECK], UPPER, { zero: EAVES[0] });
    const inner = [...HOUSE.line(i, PANE - 0.2)].reverse();
    curtain(m, inner, DECK, DECK + 0.25, GREY);
    const glass = HOUSE.line(i, PANE, 4);
    for (let k = 1; k < glass.length; k++) {
      const [[a, b], [c, d]] = [glass[k - 1], glass[k]];
      pane(
        m,
        [
          [a, DECK, b],
          [c, DECK, d],
          [c, EAVES[3], d],
          [a, EAVES[3], b],
        ],
        { hex: "#a9bcc0", body: 0.16 },
      );
    }
    for (const [k, y] of EAVES.entries()) {
      HOUSE.eave(m, i, [PANE, 1.3], y, EAVE);
      HOUSE.wall(m, i, 1.312, [y + 0.03, y + 0.075], EDGE);
      // White sills: a narrow and a broad strip above every eave.
      if (k === 3) continue;
      HOUSE.wall(m, i, PANE + 0.05, [y + 0.44, y + 0.64], WHITE);
      HOUSE.wall(m, i, PANE + 0.05, [y + 0.8, y + 1.15], WHITE);
    }
    // The tall lowest storey has its strips further apart.
    for (const [from, to] of parts) {
      HOUSE.wall(m, i, PANE + 0.05, [STONE, STONE + 0.42], WHITE, { from, to });
      HOUSE.wall(m, i, PANE + 0.05, [9.98, 10.38], WHITE, { from, to });
    }
    uprights(m, i);
  }
}

function uprights(m: Street, i: number) {
  const porch = (k: number) => i === EAST && k > PORCH[0] && k < PORCH[1];
  m.fine = true;
  const n = HOUSE.count[i];
  const lows = [STONE, ...EAVES.map((y) => y + 0.13)];
  for (const [k, top] of EAVES.entries()) {
    const span: Span = [lows[k], top];
    if (!k) {
      const skipped = (q: number) => porch(q) || q === 0 || q === n;
      HOUSE.fins(m, i, OUT, span, 0.12, SILVER, { skipped });
      if (i === EAST)
        HOUSE.fins(m, i, OUT, [HEAD, top], 0.12, SILVER, {
          from: PORCH[0] + 1,
          to: PORCH[1],
        });
    } else HOUSE.fins(m, i, OUT, span, 0.12, SILVER, { from: 1, to: n });
    // One stout post stands at the corner itself.
    const [x, z] = HOUSE.line(i, PANE + 0.1)[0];
    m.box([x, span[0], z], [0.24, top - span[0], 0.24], SILVER, 0.6);
    HOUSE.arms(m, i, [-0.05, 1.42], top, SILVER);
  }
  for (const [from, to] of i === EAST
    ? between(HOUSE.count[i], [PORCH])
    : [[0, HOUSE.count[i]] as Span])
    HOUSE.wall(m, i, PANE + 0.05, [11.05, 11.11], WHITE, { from, to });
  // Low screen over the top eave: two bands of glass and a round rail.
  HOUSE.fins(m, i, [-0.1, 0], [EAVES[3], RAIL], 0.06, SILVER);
  for (const [y, h] of [
    [25.35, 0.3],
    [25.8, 0.13],
  ])
    HOUSE.wall(m, i, -0.05, [y, y + h], WHITE);
  m.fine = false;
  const rail = HOUSE.line(i, -0.05, 2).map(([x, z]): Vec => [x, RAIL, z]);
  m.bar(rail, 0.07, SILVER, 6);
  // A row of warm lamps along the screen of the roof terrace.
  HOUSE.wall(m, i, PANE - 0.26, [DECK + 0.32, DECK + 0.4], WARM);
  // Lamps under the top eave light the uprights from above.
  m.fine = true;
  const spots: Vec[] = [];
  const [a, b] = [HOUSE.line(i, 0.12), HOUSE.line(i, 0.34)];
  for (let k = 0; k + 1 < a.length; k++) {
    const p = (q: Point[], t: number): Vec => [
      q[k][0] + (q[k + 1][0] - q[k][0]) * t,
      EAVES[3] - 0.02,
      q[k][1] + (q[k + 1][1] - q[k][1]) * t,
    ];
    spots.push(p(a, 0.62), p(b, 0.62), p(b, 0.38), p(a, 0.38));
  }
  const at = spots.map((): Point => [0, 0]);
  quads(m, spots, at, WARM, [0, -1, 0]);
  m.fine = false;
}

/** Tall porch towards the pools: one column, a glass wall far behind it. */
function porch(m: Street) {
  const [from, to] = PORCH;
  const outer = HOUSE.line(EAST, 0);
  const inner = HOUSE.line(EAST, -3.6);
  const [a, b, c, d] = [outer[from], outer[to], inner[to], inner[from]];
  const f = plane(d, c);
  const top = HEAD;
  // Glass wall with two white galleries and a row of doors.
  slab(m, f, [0, f.l, DOOR - 1.5, DOOR, -0.4, 0], GREY);
  quads(
    m,
    [f.at(0, 7.3), f.at(f.l, 7.3), f.at(f.l, top), f.at(0, top)],
    [
      [0, 0],
      [f.l, 0],
      [f.l, 4.55],
      [0, 4.55],
    ],
    LOBBY,
    [f.out[0], 0, f.out[1]],
  );
  quads(
    m,
    [f.at(0, DOOR), f.at(f.l, DOOR), f.at(f.l, 7.3), f.at(0, 7.3)],
    [
      [0, 1],
      [f.l, 1],
      [f.l, 3.7],
      [0, 3.7],
    ],
    LOBBY,
    [f.out[0], 0, f.out[1]],
  );
  slab(m, f, [0, f.l, 7.12, 7.31, -0.02, 0.12], WHITE);
  slab(m, f, [0, f.l, 8.02, 8.38, -0.02, 0.16], WHITE);
  slab(m, f, [0, f.l, 9.05, 9.4, -0.02, 0.1], WHITE);
  m.fine = true;
  const doors = 14;
  for (let k = 0; k <= doors; k++) {
    const u = (k / doors) * f.l;
    slab(m, f, [u - 0.06, u + 0.06, DOOR, 7.14, -0.02, 0.1], WHITE);
  }
  for (let k = 0; k <= 9; k++) {
    const u = (k / 9) * f.l;
    slab(m, f, [u - 0.03, u + 0.03, 7.28, top, 0, 0.14], GREY);
  }
  m.fine = false;
  // Side walls, floor and the bronze ceiling.
  for (const [p, q] of [
    [a, d],
    [c, b],
  ]) {
    const g = plane(p, q);
    slab(m, g, [0, g.l, DOOR - 1.5, top + 0.2, -0.15, 0], WHITE);
  }
  const ceiling: Point[] = outer
    .slice(from, to + 1)
    .concat(inner.slice(from, to + 1).reverse());
  m.plate(
    { y: DOOR + 0.02, p: ceiling },
    flags("#7d7c78", "#56554f", 0.9, 0.9),
  );
  const low = HOUSE.line(EAST, -3.6).slice(from, to + 1);
  const high = HOUSE.line(EAST, 0.02).slice(from, to + 1);
  const corners: Vec[] = [];
  const at: Point[] = [];
  for (let k = 1; k < low.length; k++) {
    const q: Point[] = [low[k], high[k], high[k - 1], low[k - 1]];
    corners.push(...q.map(([x, z]): Vec => [x, top, z]));
    at.push(...q);
  }
  quads(m, corners, at, BRONZE, [0, -1, 0]);
  HOUSE.wall(m, EAST, 0, [top - 0.02, top + 0.34], GREY, { from, to });
  // The column stands in the middle, just inside the front.
  const [x, z] = HOUSE.line(EAST, -0.75)[(from + to) / 2];
  m.bar(
    [
      [x, DOOR - 1.5, z],
      [x, top, z],
    ],
    0.5,
    metal("#d3d5d3", 0.4),
    28,
  );
  const [mx, mz] = HOUSE.line(EAST, -1.9)[(from + to) / 2];
  pool(m, [mx, DOOR, mz], 17, "#ffe3b4", 0.75);
}

/** Outline of the steel drum over the stairs, waisted like a kidney. */
// biome-ignore format: a list of places
const DRUM_PLAN: Point[] = [[-39.5, 99], [-40.4, 102.4], [-39.1, 104.4], [-36.6, 105.9], [-33.8, 106.1], [-31.3, 105], [-28.6, 103.6], [-25.5, 101.9], [-22, 100.6], [-19.4, 99], [-18.5, 96.7], [-19, 94.1], [-21.4, 92.3], [-23.8, 92.7], [-26.6, 94], [-30, 95.8], [-34.6, 96.9], [-37.7, 97.6]];
const DRUM_ROUND = smooth(DRUM_PLAN, 3, true);
/** Water of the roof pool; one corner points to each tip of the house. */
// biome-ignore format: a list of places
const WATER: Point[] = [[-34.8, 115.6], [-34.4, 111.6], [-33.2, 108.9], [-31.5, 106.9], [-29.2, 105.2], [-26.6, 104.2], [-22, 103.8], [-12.6, 103.5], [-10.6, 106.3], [-8.5, 109.2], [-6.2, 112], [-3.2, 115.6]];

/** The sky in the water, and steps that lead down at its round end. */
function water(m: Street) {
  const [w, e] = [WATER.slice(0, 7), WATER.slice(7).reverse()];
  const y = DECK + 0.11;
  const last = e.length - 1;
  for (let k = 1; k < w.length; k++) {
    const ring = [
      w[k - 1],
      e[Math.min(k - 1, last)],
      e[Math.min(k, last)],
      w[k],
    ];
    pane(
      m,
      ring.map(([x, z]): Vec => [x, y, z]),
      { hex: "#1fbccd", body: 0.05 },
    );
    // Lamps under water turn it deep blue at night, brightest at its edge.
    shine(
      m,
      ring.map(([x, z]): Vec => [x, y + 0.02, z]),
      "#1a2cff",
      0.9,
      [0, 1, 0],
    );
  }
  near(m, () => {
    for (const d of [0.5, 0.95, 1.4]) {
      const line = WATER.slice(0, 6).map(([x, z]): Vec => {
        const l = Math.hypot(x + 19, z - 109.5);
        return [x + ((-19 - x) / l) * d, y + 0.012, z + ((109.5 - z) / l) * d];
      });
      m.run(
        line,
        [
          [0.05, 0],
          [-0.05, 0],
        ],
        WHITE,
      );
    }
  });
}

/** Terrace on the roof with everything that stands there. */
function roof(m: Street) {
  const deck = HOUSE.ring(PANE - 0.1);
  m.plate({ y: DECK, p: deck }, TIMBER);
  const grow = (d: number) => {
    const [cx, cz] = [-19, 109.5];
    return WATER.map(([x, z]): Point => {
      const l = Math.hypot(x - cx, z - cz);
      return [x + ((x - cx) / l) * d, z + ((z - cz) / l) * d];
    });
  };
  m.solid(grow(0.55), DECK, DECK + 0.07, WHITE, WHITE);
  m.plate({ y: DECK + 0.09, p: WATER }, POOL);
  water(m);
  // Drum, its roof of gravel behind a thin rim, and two white canopies.
  const top = DECK + 6.75;
  m.tower(
    [
      { y: DECK, p: DRUM_ROUND },
      { y: top, p: DRUM_ROUND },
    ],
    DRUM,
    null,
  );
  m.plate({ y: top - 0.25, p: DRUM_ROUND }, GRAVEL);
  const rim = [...DRUM_ROUND, DRUM_ROUND[0]];
  m.run(
    rim.map(([x, z]): Vec => [x, top, z]),
    [
      [-0.09, -0.25],
      [-0.09, 0.03],
      [0.09, 0.03],
      [0.09, -0.25],
    ].reverse() as Point[],
    SILVER,
  );
  // biome-ignore format: a list of places
  const roofs: Point[][] = [
    [[-42.7, 101.7], [-39.8, 101], [-39.2, 104.4], [-36.6, 105.9], [-33.8, 106.1], [-31.6, 105.2], [-32.7, 108.8], [-35, 109], [-38.5, 107.8], [-41.3, 104.7]],
    [[-24.4, 101.4], [-22, 100.6], [-19.4, 99], [-18.2, 98], [-17.2, 100.2], [-19.5, 102.4], [-24.1, 102.8]],
  ];
  for (const p of roofs) m.solid(p, DECK + 2.75, DECK + 2.93, SILVER, WHITE);
  m.plate({ y: DECK + 2.73, p: [...roofs[0]].reverse() }, WARM);
  for (const [x, z, turn] of [
    [-36.5, 106.05, 0.2],
    [-33.5, 106.15, -0.2],
    [-28.6, 103.65, -0.5],
    [-22, 100.65, -0.45],
  ])
    wash(m, [x, DECK + 0.1, z], turn, {
      wide: 4.5,
      high: 6.4,
      hex: "#a884ff",
      strong: 0.9,
    });
  // biome-ignore format: a list of places
  const bar: Point[] = [[-42.6, 103.2], [-41.4, 102.8], [-39.7, 105.5], [-37.4, 107.5], [-35.5, 108], [-35.8, 109.6], [-36.9, 110.6], [-39.2, 110.4], [-41.1, 109], [-42.5, 106.3]];
  m.solid(bar, DECK, DECK + 1.1, paint("#e6ece9", 0.5), WHITE);
  sails(m);
  near(m, () => furniture(m));
}

/** Four cream sails in a row along the side of the tower. */
function sails(m: Street) {
  // biome-ignore format: a list of places
  const [back, front]: Point[][] = [
    [[-64.2, 105.8], [-59.4, 104.6], [-54.6, 103.5], [-49.8, 102.6], [-45, 101.7]],
    [[-64, 108.4], [-59.6, 107.6], [-55, 106.6], [-50.4, 105.5], [-45.8, 104.2]],
  ];
  for (let k = 1; k < back.length; k++) {
    const [a, b, c, d] = [back[k - 1], back[k], front[k], front[k - 1]];
    m.sheet(
      6,
      3,
      (u, v) => {
        const p = (q: 0 | 1) =>
          (a[q] + (b[q] - a[q]) * u) * (1 - v) + (d[q] + (c[q] - d[q]) * u) * v;
        const sag = Math.sin(u * Math.PI) * 0.16 * (0.4 + v * 0.6);
        return [p(0), DECK + 2.9 - v * 0.5 - sag, p(1)];
      },
      SAIL,
    );
  }
  m.fine = true;
  for (const [line, h] of [
    [back, 2.9],
    [front, 2.42],
  ] as const)
    for (const [x, z] of line)
      m.bar(
        [
          [x, DECK, z],
          [x, DECK + h, z],
        ],
        0.04,
        SILVER,
        6,
      );
  m.fine = false;
}

function furniture(m: Street) {
  // Pairs of beds with a round parasol between them, along the terrace side.
  // biome-ignore format: a list of places
  const spots: [number, number][] = [[-13.4, 100.1], [-11.6, 102.9], [-9.7, 105.7], [-7.7, 108.6], [-5.6, 111.4], [-3.5, 114.2]];
  const way = Math.atan2(-(114.2 - 100.1), -3.5 + 13.4);
  const [c, s] = [Math.cos(way), -Math.sin(way)];
  for (const [x, z] of spots) {
    for (const e of [-0.62, 0.62])
      sunbed(m, [x + c * e - 0.3, DECK, z + s * e + 0.2], way + Math.PI, {
        pad: "#efece4",
      });
    parasol(m, [x + 0.5, DECK, z - 0.4], 0, {
      shape: "round",
      wide: 2.5,
      high: 2.1,
      color: "#eee9dd",
      flap: 0.05,
    });
  }
  for (let k = 0; k < 6; k++) {
    const [x, z] = [-62.5 + k * 3.1, 107.1 - k * 0.72];
    sunbed(m, [x, DECK, z], 0.2, { pad: "#efece4" });
  }
  for (const [x, z] of [
    [-55.5, 110.9],
    [-50.8, 111.8],
    [-46.2, 112.6],
    [-47.8, 109.2],
    [-43.6, 115.4],
  ])
    table(m, [x, DECK, z], 0.3, { shape: "square", size: 0.8, high: 0.42 });
  for (const [x, z] of [
    [-53.2, 113.2],
    [-48.4, 114.9],
  ])
    bench(m, [x, DECK, z], Math.PI + 0.25, { kind: "plinth", long: 2.4 });
}

/** Two glazed floors that lead over to the south wing of the tower. */
function link(m: Street) {
  const [a, b] = [
    [-23.2, 92.7],
    [-26.7, 84.2],
  ] as Point[];
  const [c, d] = [
    [-33, 90.4],
    [-30.2, 96.2],
  ] as Point[];
  const roofline = 14.8;
  const WALNUT = paint("#a3532c", 0.35);
  const DARK = facade("#5a6063", "#3b444b", {
    pane: 1.45,
    storey: 2.4,
    band: 0,
    pier: 0.03,
    depth: 0.04,
  });
  m.plate({ y: roofline, p: [a, b, c, d] }, GRAVEL);
  m.plate({ y: 10.5, p: [a, b, c, d] }, WHITE);
  m.plate({ y: 14.08, p: [d, c, b, a] }, WHITE);
  for (const [p, q] of [
    [a, b],
    [c, d],
  ]) {
    const f = plane(p, q);
    const wall = (y0: number, y1: number, look: Finish, zero = y0) =>
      quads(
        m,
        [f.at(0, y0), f.at(f.l, y0), f.at(f.l, y1), f.at(0, y1)],
        [
          [0, y0 - zero],
          [f.l, y0 - zero],
          [f.l, y1 - zero],
          [0, y1 - zero],
        ],
        look,
        [f.out[0], 0, f.out[1]],
      );
    wall(FOOT, DOOR, BLACK);
    wall(DOOR, 7.1, LOBBY, DOOR - 1.2);
    slab(m, f, [0, f.l, 7.1, 7.95, -0.1, 0.05], WHITE);
    wall(7.95, 10.35, DARK);
    slab(m, f, [0, f.l, 10.35, 10.9, -0.1, 0.07], GREY);
    slab(m, f, [0, f.l, 14.05, roofline + 0.05, -0.1, 0.09], GREY);
    pane(m, [f.at(0, 10.9), f.at(f.l, 10.9), f.at(f.l, 14.1), f.at(0, 14.1)], {
      hex: "#a9bcc0",
      body: 0.14,
    });
    m.fine = true;
    const n = Math.round(f.l / 1.45);
    for (let k = 0; k <= n; k++) {
      const u = (k / n) * f.l;
      slab(m, f, [u - 0.035, u + 0.035, DOOR, roofline, 0, 0.1], GREY);
    }
    m.fine = false;
  }
  // A wall of warm wood shows through the upper floor.
  const inner = plane([-26.4, 86.6], [-32, 91.2]);
  slab(m, inner, [0, inner.l, 10.5, 14.05, -0.1, 0.1], WALNUT);
}

export const HOUSE_AT: Point = [-30, 108];
/** Draws the house in world metres. */
export function sickle(m: Street) {
  base(m);
  halls(m);
  storeys(m);
  porch(m);
  roof(m);
  link(m);
}
