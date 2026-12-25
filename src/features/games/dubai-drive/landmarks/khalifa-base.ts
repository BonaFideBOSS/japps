// The podium of the Burj Khalifa: three wings of silver glazing, each in three
// terraces one above the other. Its fins run on above every roof as an open steel
// screen; portals of black stone lead in at the foot, and large openings like
// picture frames lie in the wall. Heights and places after street views of 2013
// with solved cameras; walks of December 2026 show the same fronts.
import type * as THREE from "three";
import {
  type Finish,
  facade,
  louvres,
  type Model,
  paint,
  type Vec,
} from "./coat";
import {
  BLACK,
  BRONZE,
  balustrade,
  bands,
  count,
  DULL,
  fins,
  type Hole,
  ledge,
  PANE,
  rail,
  type Span,
  STEEL,
  sheet,
  standing,
  storeys,
} from "./khalifa-kit";
import {
  FLOOR,
  Front,
  HIGH,
  type Leaf,
  LOW,
  MIDDLE,
  sideOf,
  type Wing,
  wingAt,
} from "./khalifa-plan";
import { airy, steel } from "./khalifa-skin";
import type { Point } from "./kit";
import { shine } from "./lake-kit";
import { flags } from "./marina-walk-skin";
import type { Street } from "./street-kit";

/** Upper edges of the bright bands, one storey or half of one each. */
const LOW_TOPS = [
  7, 8.1, 9.25, 10.55, 11.85, 13.2, 14.55, 15.85, 17.2, 18.95, 20.9, 23,
];
/** Lower ones, seen where the ground lies deeper than the plaza. */
const DEEP_TOPS = [3.7, 4.8, 5.9];
const MIDDLE_TOPS = [24.9, 26.8, 28.7, 30.6];
const HIGH_TOPS = [32.5, 34.4, 36.3, 38.2];
/** The steel screen above a terrace: parapet, middle and upper rail. */
const [PARAPET, HALF, SCREEN] = [1.1, 2.05, 3.7];

/** How far the fins stand out. */
const FIN = 0.36;

/** Openings of one side, metres from the point of the wing. */
interface Opening {
  from: number;
  to: number;
  /** Lower and upper edge; a portal starts at the ground. */
  high: number;
  low?: number;
  /** Round columns, metres from the point. */
  columns?: number[];
}
type Sides = Record<"left" | "right", Opening[]>;
const FRAME = { low: 14.55, high: 20.9 };

// The lake lies on the left of the south wing and on the right of the north one,
// the hotel court between south and west. The side of the town is a guess after
// the others.
const FOOT: Record<Wing, Sides & { floors: Record<"left" | "right", number> }> =
  {
    south: {
      left: [
        { from: 20, to: 33.8, high: 9.25, columns: [30.3] },
        { from: 44.4, to: 56.6, high: 9.25, columns: [48] },
        { from: 49.9, to: 55.4, ...FRAME },
      ],
      right: [
        { from: 47.7, to: 57.4, high: 7, columns: [52.5] },
        { from: 13.5, to: 20.4, low: 15.85, high: 20.9 },
      ],
      floors: { left: FLOOR.lake, right: FLOOR.hotel },
    },
    west: {
      left: [
        { from: 11.4, to: 23.6, high: 7, columns: [17.5] },
        { from: 46, to: 55.8, high: 7, columns: [49.2] },
      ],
      right: [
        { from: 24, to: 38, high: 7, columns: [31] },
        { from: 46, to: 52.8, low: 15.85, high: 20.9 },
      ],
      floors: { left: FLOOR.hotel, right: FLOOR.town },
    },
    north: {
      left: [
        { from: 24, to: 38, high: 7, columns: [31] },
        { from: 46, to: 52.8, low: 15.85, high: 20.9 },
      ],
      right: [
        { from: 22.4, to: 44, high: 9.25, columns: [32, 38] },
        { from: 26.2, to: 39.4, columns: [33.6], ...FRAME },
      ],
      floors: { left: FLOOR.town, right: FLOOR.lake },
    },
  };
const LOGGIAS: Record<Wing, Sides> = {
  south: { left: [], right: [{ from: 11.6, to: 20.6, low: 23, high: 28.7 }] },
  west: { left: [{ from: 11.3, to: 14.8, low: 23, high: 26.8 }], right: [] },
  north: { left: [], right: [] },
};

const DECK = flags("#b9a88f", "#8d7f6c", 0.9, 0.9, 0.3);
const STONE = flags("#8d8d8a", "#6d6d6a", 1.2, 0.6, 0.35);
const PLINTH = paint("#2b2d2f");
const SOFFIT = airy("#5f5c55", 0.2, 0.3);
/** Doors and shop windows; panes of 4.55 m are lit all evening. */
const DOORS = facade("#8b9091", "#2b3336", {
  pane: 1.4,
  storey: 4.55,
  band: 0.03,
  pier: 0.06,
  depth: 0.08,
});
/** Rooms behind the picture frames: glass, pale curtains, warm side walls. */
const ROOM = facade("#8d8373", "#5b5445", {
  pane: 1.4,
  storey: 4.55,
  band: 0.05,
  pier: 0.05,
  depth: 0.1,
});
const CURTAIN = airy("#bdb5a2", 0.3, 0.6);
const CHEEK = airy("#8f8069", 0.3, 0.3);
const SHELL = steel("#8e8d86", 0.15);
const RIBS = louvres("#b9b3a5", 3, 0.16);
const LINE = steel("#c2c2bc", 0.35);

const number = (f: Front, side: 1 | -1, metres: number) => {
  const i = Math.round(metres / PANE);
  return side > 0 ? i : f.count - i;
};

/** Joints and storeys of an opening. */
function holeOf(
  f: Front,
  side: 1 | -1,
  tops: number[],
  { from, to, low = 0, high }: Opening,
): Hole {
  const [a, b] = [number(f, side, from), number(f, side, to)];
  const row = (y: number) => tops.findIndex((t) => t > y - 0.02) + 1;
  return {
    from: Math.min(a, b),
    to: Math.max(a, b),
    low: low > tops[0] ? row(low) : 0,
    high: row(high),
  };
}

/** Side walls of a recess, from the front to `deep` metres behind it. */
function cheeks(
  m: Model,
  f: Front,
  { from, to }: Hole,
  [y0, y1]: Span,
  deep: number,
  look: Finish,
) {
  const wall = (a: Point, b: Point) =>
    sheet(m, new Front([[a, b]]), [0, 1], [y0, y1], look);
  wall(f.at(from, 0.05), f.at(from, -deep));
  wall(f.at(to, -deep), f.at(to, 0.05));
}

const roundColumn = (m: Model, [x, z]: Point, [y0, y1]: Span, r = 0.3) =>
  m.bar(
    [
      [x, y0, z],
      [x, y1, z],
    ],
    r,
    STEEL,
    14,
  );

/** Way in at the foot: black stone round a deep recess with glass doors. */
function portal(
  m: Street,
  f: Front,
  side: 1 | -1,
  h: Hole,
  { high, columns = [] }: Opening,
  floor: number,
) {
  const [deep, lintel] = [3.4, high - 1.15];
  const span: Span = [h.from, h.to];
  sheet(m, f, span, [lintel, high], BLACK, 0.06);
  ledge(m, f, span, [0, 0.06], high, BLACK);
  ledge(m, f, span, [-deep, 0.06], lintel, SOFFIT, true);
  ledge(m, f, span, [-deep, 0.35], floor + 0.03, STONE);
  sheet(m, f, span, [floor, lintel], DOORS, -deep, floor);
  cheeks(m, f, h, [floor - 1.5, high], deep, BLACK);
  // The stone turns the corner to a flat pier at either end.
  for (const i of [h.from, h.to - 1]) {
    const [a, b] = [f.at(i, 0.06), f.at(i + 1, 0.06)];
    const t = i === h.from ? [0, 0.62] : [0.38, 1];
    const on = (k: number): Point => [
      a[0] + (b[0] - a[0]) * k,
      a[1] + (b[1] - a[1]) * k,
    ];
    const pier = new Front([[on(t[0]), on(t[1])]]);
    sheet(m, pier, [0, 1], [floor - 1.5, lintel], BLACK);
  }
  for (const s of columns)
    roundColumn(m, f.at(number(f, side, s), -1.2), [floor, lintel]);
}

/** A large opening like a picture frame, with a room and a balcony behind it. */
function picture(
  m: Street,
  f: Front,
  side: 1 | -1,
  h: Hole,
  { columns = [] }: Opening,
  [y0, y1]: Span,
) {
  const deep = 2.8;
  const span: Span = [h.from, h.to];
  const [low, top] = [y0, y1 - 0.45];
  ledge(m, f, span, [-deep, 0.22], low, STONE);
  ledge(m, f, span, [-deep, 0.22], top, SOFFIT, true);
  sheet(m, f, span, [low, top], ROOM, -deep, low);
  cheeks(m, f, h, [low, top], deep, CHEEK);
  if (top - low > 4) {
    const third = Math.max(Math.round((h.to - h.from) / 3), 1);
    for (const i of [h.from, h.to - third])
      sheet(m, f, [i, i + third], [low + 0.1, top - 0.1], CURTAIN, 0.12 - deep);
  }
  // Its frame, a slatted shade below the ceiling and the rail of the balcony.
  sheet(m, f, span, [low - 0.32, low + 0.02], BRONZE, 0.22);
  sheet(m, f, span, [top - 0.02, y1], BRONZE, 0.22);
  ledge(m, f, span, [0, 0.22], low - 0.32, BRONZE, true);
  ledge(m, f, span, [0, 0.22], y1, BRONZE);
  fins(m, f, [h.from, h.to], [-0.2, 0.24], [low - 0.3, y1], 0.2, BRONZE);
  if (top - low > 4) {
    ledge(m, f, span, [-1.2, 0.5], top - 1.35, RIBS);
    ledge(m, f, span, [-1.2, 0.5], top - 1.41, RIBS, true);
    sheet(m, f, span, [top - 1.41, top - 1.35], STEEL, 0.5);
  }
  rail(m, f, span, 0.08, low + 1.05, 0.06, STEEL, 2);
  balustrade(m, f, span, 0.05, [low, low + 1.02]);
  for (const s of columns)
    roundColumn(m, f.at(number(f, side, s), -0.9), [low, top], 0.28);
}

interface Tier {
  leaf: Leaf;
  /** Lower edge and the bands above it, by the ground before the wall. */
  foot: (floor: number) => number;
  tops: (floor: number) => number[];
  openings: Sides;
  /** It stands on the ground, with doors and a plinth. */
  ground?: boolean;
}

/** Both sides of a terrace: glass, fins, and the open screen above its roof. */
function tier(
  m: Street,
  wing: Wing,
  { leaf, foot, tops: topsOf, openings, ground }: Tier,
) {
  const edge: Point[] = [];
  let roof = 0;
  for (const side of [-1, 1] as const) {
    const name = side > 0 ? "left" : "right";
    const floor = FOOT[wing].floors[name];
    const [low, tops] = [foot(floor), topsOf(floor)];
    roof = tops[tops.length - 1];
    const f = sideOf(wing, leaf, side, PANE);
    const list = openings[name].map((o) => ({
      o,
      h: holeOf(f, side, tops, o),
    }));
    const holes = list.map(({ h }) => h);
    const doors = holes.filter((h) => h.low === 0);
    const span: Span = [0, f.count];
    storeys(m, f, low, tops, holes);
    for (const { o, h } of list)
      if (ground && o.low === undefined) portal(m, f, side, h, o, floor);
      else
        picture(m, f, side, h, o, [
          h.low ? tops[h.low - 1] : low,
          tops[h.high - 1],
        ]);
    if (ground) plinth(m, f, doors, floor);
    // Every second fin carries the upper rail.
    // Both sides share the fin at the point; the left one brings it.
    const all = count(0, side > 0 ? f.count : f.count - 1);
    const tall = all.filter((i) => i % 2 === 0 || i === f.count);
    const high: Span = [roof - 0.4, roof + SCREEN];
    fins(m, f, tall, [0.02, FIN], high, 0.1, STEEL, true);
    rail(m, f, span, 0.18, roof + SCREEN, 0.13, STEEL, 2);
    ledge(m, f, span, [-0.5, 0], roof + 0.015, STEEL);
    // Thin golden lines follow the parapet and the upper rail after dark.
    glowLine(m, f, roof - 0.02, 0.1);
    glowLine(m, f, roof + SCREEN - 0.12, 0.3);
    edge.push(...(side > 0 ? f.line().slice(1) : f.line()));

    m.fine = true;
    for (const i of all) {
      const inside = (h: Hole) => i > h.from && i < h.to;
      const door = doors.find(inside);
      const start = door ? tops[door.high - 1] : low;
      const gap = holes.find((h) => h.low > 0 && inside(h));
      const spans: Span[] = gap
        ? [
            [start, tops[gap.low - 1] - 0.3],
            [tops[gap.high - 1], roof + PARAPET],
          ]
        : [[start, roof + PARAPET]];
      for (const s of spans) fins(m, f, [i], [0.02, FIN], s, 0.09, STEEL);
    }
    bands(m, f, tops, holes, LINE);
    rail(m, f, span, 0.18, roof + SCREEN - 0.28, 0.07, STEEL, 2);
    rail(m, f, span, 0.18, roof + HALF, 0.06, DULL, 2);
    rail(m, f, span, -0.02, roof + PARAPET, 0.06, STEEL, 2);
    m.fine = false;
    balustrade(m, f, span, -0.03, [roof, roof + PARAPET - 0.04]);
  }
  m.plate({ y: roof, p: edge }, DECK);
}

function glowLine(m: Model, f: Front, y: number, d: number) {
  const corners: Vec[] = [];
  for (let i = 0; i < f.count; i += 2) {
    const [a, b] = [f.at(i, d), f.at(Math.min(i + 2, f.count), d)];
    for (const [p, h] of [
      [a, y],
      [b, y],
      [b, y + 0.05],
      [a, y + 0.05],
    ] as [Point, number][])
      corners.push([p[0], h, p[1]]);
  }
  shine(m, corners, "#ffd29a", 0.8);
}

/** Black stone below the lowest band, down into the ground, but for the doors. */
function plinth(m: Model, f: Front, doors: Hole[], floor: number) {
  let i = 0;
  const gaps = [...doors].sort((a, b) => a.from - b.from);
  for (const { from, to } of [...gaps, { from: f.count, to: f.count }]) {
    if (from > i) {
      sheet(m, f, [i, from], [floor - 3, floor + 0.45], PLINTH, FIN + 0.02);
      ledge(m, f, [i, from], [0, FIN + 0.02], floor + 0.45, PLINTH);
    }
    i = Math.max(i, to);
  }
}

/** An oval roof that shades the end of a terrace, ribbed below. */
function canopy(m: Model, wing: Wing, a: number, y: number) {
  const ring = Array.from({ length: 25 }, (_, i): Point => {
    const t = (-i / 24) * Math.PI * 2;
    return wingAt(wing, a + 2.9 * Math.cos(t), 5.2 * Math.sin(t));
  });
  const f = new Front([ring]);
  const p = ring.slice(0, -1);
  m.plate({ y: y + 0.18, p }, SHELL);
  m.plate({ y, p }, RIBS);
  sheet(m, f, [0, f.count], [y, y + 0.18], SHELL);
  for (const w of [-2.6, 0, 2.6]) {
    const [x, z] = wingAt(wing, a, w);
    m.bar(
      [
        [x, y - 2.8, z],
        [x, y, z],
      ],
      0.06,
      DULL,
      6,
    );
  }
}

/**
 * Open frames of pale steel over the seats on the lowest terrace, by their corners
 * along the wing and beside its middle, as a picture from above shows them on the
 * south wing.
 */
const FRAMES: Point[][] = [
  [
    [64.5, 9.8],
    [66, 12.8],
    [77.4, 9],
    [74, 7],
  ],
  [
    [77.4, 5],
    [78.6, 8.3],
    [85.8, 4.3],
    [84.6, 2.4],
  ],
  [
    [78.2, -2.6],
    [78.2, 1.6],
    [88.6, 1.2],
    [88, -2.6],
  ],
  [
    [64, -10],
    [64.8, -12.8],
    [75, -9.8],
    [73.6, -7.4],
  ],
];
const PALE = steel("#c6c0b1", 0.3, 0.2);

function frames(m: Model, wing: Wing, deck: number) {
  const top = deck + 3.2;
  for (const ring of FRAMES) {
    const at = ([a, w]: Point, y: number): Vec => {
      const [x, z] = wingAt(wing, a, w);
      return [x, y, z];
    };
    const [p, q, r, s] = ring;
    m.bar(
      [...ring, p].map((c) => at(c, top)),
      0.075,
      PALE,
      4,
    );
    for (const c of ring) m.bar([at(c, deck), at(c, top)], 0.05, PALE, 5);
    const between = (a: Point, b: Point, t: number): Point => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
    ];
    m.fine = true;
    for (const t of [0.25, 0.5, 0.75])
      m.bar(
        [at(between(p, s, t), top), at(between(q, r, t), top)],
        0.03,
        PALE,
        4,
      );
    m.fine = false;
  }
}

/** One wing of the podium. */
const podium = (wing: Wing) => () =>
  standing(wingAt(wing, 52, 0), 140, (m) => {
    tier(m, wing, {
      leaf: LOW,
      foot: (floor) => floor - 5,
      // Where the ground lies deeper than the plaza the wall goes on below.
      tops: (floor) => (floor < 4 ? [...DEEP_TOPS, ...LOW_TOPS] : LOW_TOPS),
      openings: FOOT[wing],
      ground: true,
    });
    tier(m, wing, {
      leaf: MIDDLE,
      foot: () => 23,
      tops: () => MIDDLE_TOPS,
      openings: LOGGIAS[wing],
    });
    tier(m, wing, {
      leaf: HIGH,
      foot: () => 30.6,
      tops: () => HIGH_TOPS,
      openings: { left: [], right: [] },
    });
    frames(m, wing, LOW_TOPS[LOW_TOPS.length - 1]);
    canopy(m, wing, 67.6, 33.4);
    canopy(m, wing, 58.2, 41);
    if (wing !== "south") canopy(m, wing, 79.5, 25.8);
  });

export const khalifaPodium: [string, () => THREE.Group, Point][] = (
  ["south", "west", "north"] as const
).map((wing) => [
  `Podium of the Burj Khalifa, ${wing} wing`,
  podium(wing),
  wingAt(wing, 52, 0),
]);
