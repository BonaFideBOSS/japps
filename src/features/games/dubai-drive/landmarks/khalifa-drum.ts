// The three entry drums of the Burj Khalifa: tall halls behind clear glass on
// cables, wrapped in level steel rods. A thin crescent of a canopy shades the
// doors, lattice masts hold the glass at both ends, a flat disc closes the top.
// Measured on the drum towards the lake; the others are alike on their storeys.
import type * as THREE from "three";
import { facade, louvres, type Model, paint, type Vec } from "./coat";
import {
  BLACK,
  count,
  DULL,
  fins,
  ledge,
  type Span,
  STEEL,
  sheet,
  standing,
  wall,
} from "./khalifa-kit";
import { bow, drumAt, FLOOR, Front, type Wing, wingAt } from "./khalifa-plan";
import { airy, front, rods, steel } from "./khalifa-skin";
import type { Point } from "./kit";
import { quads, shine } from "./lake-kit";
import { flags } from "./marina-walk-skin";
import { pane, type Street } from "./street-kit";

interface Drum {
  name: string;
  /** Way out from the axis in degrees, between the wings `left` and `right`. */
  way: number;
  left: Wing;
  right: Wing;
  floor: number;
  /** Upper edge of its roof. */
  rim: number;
}
const DRUMS: Drum[] = [
  {
    name: "lake",
    way: 36.6,
    left: "south",
    right: "north",
    floor: FLOOR.lake,
    rim: 28,
  },
  {
    name: "hotel",
    way: 156.6,
    left: "west",
    right: "south",
    floor: FLOOR.hotel,
    rim: 29,
  },
  {
    name: "town",
    way: 276.6,
    left: "north",
    right: "west",
    floor: FLOOR.town,
    rim: 28.5,
  },
];

/** The glass is part of a circle round a place this far from the axis. */
const [MIDDLE, RADIUS] = [19.5, 20.7];
/** Half of its opening, of the doors, and of the lattice masts, in degrees. */
const [WIDE, DOORS, MAST] = [50, 28, 55];
/** Cables stand 1.1 m apart and carry a node every 2.1 m. */
const [CABLE, NODE] = [1.1, 2.1];
const PANES = 33;

const ROOF = paint("#cbbda3");
const EDGE = steel("#b9b9b4", 0.3);
const DARK = steel("#3f4446", 0.12);
const UNDER = louvres("#5f6465", 1.2, 0.34);
const PORTAL = steel("#777872", 0.3, 0.26);
/** Doors are clearer than other glass, or three layers of them would look white. */
const CLEAR = { hex: "#6f857f", body: 0.04 };
const ROD = steel("#adb1ae", 0.2);
const STONE = flags("#9a9893", "#74726e", 1.2, 0.6, 0.4);
const HALL = facade("#969a99", "#262c2e", {
  pane: 1.1,
  storey: 4.55,
  band: 0.03,
  pier: 0.05,
  depth: 0.1,
});
const SIDE = { glass: "#4d5b5f", warm: 0.35 };

const up = ([x, z]: Point, y: number): Vec => [x, y, z];

function drum({ way, left, right, floor, rim }: Drum, m: Street) {
  /** Place on the circle, `d` metres before the glass; left is positive. */
  const at = (degrees: number, d = 0): Point => {
    const a = (degrees * Math.PI) / 180;
    return drumAt(
      way,
      MIDDLE + (RADIUS + d) * Math.cos(a),
      (RADIUS + d) * Math.sin(a),
    );
  };
  const skin = new Front([
    count(0, PANES).map((i) => at(WIDE - (2 * WIDE * i) / PANES)),
  ]);
  const joint = (degrees: number) =>
    Math.round(((WIDE - degrees) / (2 * WIDE)) * PANES);
  const [d0, d1] = [joint(DOORS), joint(-DOORS)];
  const all: Span = [0, PANES];
  const [head, lintel] = [rim - 1.1, floor + 4.45];
  const middle = head - 3 * NODE;
  const row = (y: number) => (y - head) / NODE;

  // Glass: clear below the rim, wider rows of rods above and narrow ones below.
  wall(m, skin, all, [head, rim - 0.3], [0, 1], rods(CABLE, 0.8, 1));
  wall(m, skin, all, [middle, head], [-3, 0], rods(CABLE, NODE, 5));
  const low = rods(CABLE, NODE, 7);
  wall(m, skin, all, [lintel, middle], [row(lintel), -3], low);
  for (const s of [
    [0, d0],
    [d1, PANES],
  ] as Span[])
    wall(m, skin, s, [floor - 3, lintel], [row(floor - 3), row(lintel)], low);
  // Glass walls lead from its ends back to the wings.
  const back = (wing: Wing, side: 1 | -1) => wingAt(wing, 26.5, 15.3 * side);
  for (const line of [
    bow(back(left, 1), at(WIDE), 0, 4),
    bow(at(-WIDE), back(right, -1), 0, 4),
  ]) {
    const f = new Front([line]);
    const n = Math.round((rim - floor) / NODE);
    const span: Span = [rim - n * NODE - NODE, rim - 0.3];
    wall(m, f, [0, 4], span, [0, n + 1], front(1.1, NODE, SIDE));
  }

  // The roof is a flat disc with a kerb; the tower stands in its far side.
  const ring = (r: number, n = 72): Point[] =>
    Array.from({ length: n + 1 }, (_, i) => at((-i / n) * 360, r - RADIUS));
  const round = new Front([ring(RADIUS + 0.4)]);
  m.plate({ y: rim, p: round.p.slice(0, -1) }, ROOF);
  sheet(m, round, [0, 72], [rim - 0.2, rim], EDGE);
  m.plate({ y: rim - 0.2, p: round.p.slice(0, -1) }, DARK);
  const kerb = new Front([ring(RADIUS - 2.6)]);
  sheet(m, kerb, [0, 72], [rim, rim + 0.28], EDGE);
  ledge(m, kerb, [0, 72], [-0.25, 0], rim + 0.28, EDGE);

  canopy(m, way, at, floor + 5.1);
  doors(m, at, floor, lintel);
  for (const s of [1, -1]) mast(m, at, s, floor, rim);

  m.fine = true;
  // Rods stand a hand's breadth before the glass, thin brackets below the rim.
  const lines = [
    ...count(0, 14).map((k) => middle + ((k + 0.5) * NODE) / 5),
    ...count(0, 80).map((k) => middle - ((k + 0.5) * NODE) / 7),
  ].filter((y) => y > floor + 0.1);
  for (const y of lines)
    for (const s of y > lintel
      ? [all]
      : ([
          [0, d0],
          [d1, PANES],
        ] as Span[])) {
      sheet(m, skin, s, [y - 0.04, y + 0.04], ROD, 0.14);
      ledge(m, skin, s, [0.05, 0.14], y + 0.04, ROD);
    }
  const cables = count(0, PANES);
  const high = (i: number): Span =>
    i > d0 && i < d1 ? [lintel, head] : [floor, head];
  for (const i of cables) fins(m, skin, [i], [0.14, 0.19], high(i), 0.03, DULL);
  const struts: Vec[] = [];
  for (const i of count(0, PANES * 2)) {
    const a = WIDE - (WIDE * i) / PANES;
    const [p, q] = [at(a, 0.03), at(a, 0.42)];
    struts.push(up(p, rim - 0.33), up(p, rim - 1.25), up(q, rim - 0.4));
    struts.push(up(q, rim - 0.33));
  }
  quads(
    m,
    struts,
    struts.map(([x, y]): Point => [x, y]),
    DULL,
  );
  m.fine = false;
}

/** The crescent over the doors: dark beams below a thin pale sheet. */
function canopy(
  m: Street,
  way: number,
  at: (degrees: number, d?: number) => Point,
  y: number,
) {
  const n = 32;
  const reach = 57;
  const inner = count(0, n).map((i) => at(reach - (2 * reach * i) / n, 0.02));
  // Its edge is part of a smaller circle further out.
  const outer = count(0, n).map((i): Point => {
    const a = ((76.7 - (153.4 * i) / n) * Math.PI) / 180;
    return drumAt(way, 26.7 + 17.9 * Math.cos(a), 17.9 * Math.sin(a));
  });
  const edge = new Front([outer]);
  const top: Vec[] = [];
  const under: Vec[] = [];
  const beams: Vec[] = [];
  const lights: Vec[] = [];
  const skylights: Vec[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [inner[i], outer[i], outer[i + 1], inner[i + 1]];
    top.push(up(a, y), up(b, y), up(c, y), up(d, y));
    under.push(
      up(d, y - 0.5),
      up(c, y - 0.12),
      up(b, y - 0.12),
      up(a, y - 0.5),
    );
    if (!i) continue;
    beams.push(
      up(a, y - 0.74),
      up(b, y - 0.16),
      up(b, y - 0.1),
      up(a, y - 0.4),
    );
    const t = 0.2;
    const on = (p: Point, q: Point, k: number): Point => [
      p[0] + (q[0] - p[0]) * k,
      p[1] + (q[1] - p[1]) * k,
    ];
    if (i < 6 || i > n - 7) continue;
    const strip = (from: number, to: number) =>
      [
        [t, from],
        [t, to],
        [1 - t, to],
        [1 - t, from],
      ].map(([u, k]) =>
        up(on(on(a, d, u), on(b, c, u), k), y - 0.515 + 0.38 * k),
      );
    skylights.push(...strip(0.04, 0.15));
    lights.push(...strip(0.25, 0.8));
  }
  const flat = (list: Vec[]) => list.map(([x, , z]): Point => [x, z]);
  quads(m, top, flat(top), EDGE, [0, 1, 0]);
  quads(m, under, flat(under), UNDER);
  sheet(m, edge, [0, n], [y - 0.13, y + 0.02], EDGE, 0.01);
  m.fine = true;
  quads(m, beams, flat(beams), DARK);
  // Between the beams the day falls in beside the glass; strips of light follow
  // after dark.
  quads(m, skylights, flat(skylights), airy("#f1f1ec", 1.1, 0.4));
  shine(m, lights, "#ffd9a6", 1);
  m.fine = false;
}

/** Steel piers, glass doors behind them and three that turn. */
function doors(
  m: Street,
  at: (degrees: number, d?: number) => Point,
  floor: number,
  lintel: number,
) {
  const f = new Front([
    count(0, 20).map((i) => at(DOORS - (2 * DOORS * i) / 20)),
  ]);
  const span: Span = [0, 20];
  const deep = 1.7;
  sheet(m, f, span, [lintel - 0.35, lintel], PORTAL, 0.1);
  ledge(m, f, span, [0, 0.1], lintel, PORTAL);
  ledge(m, f, span, [-deep, 0.1], lintel - 0.35, DARK, true);
  ledge(m, f, span, [-deep, 0.6], floor + 0.03, STONE);
  sheet(m, f, span, [floor, lintel - 0.35], HALL, -deep, floor);
  const box = (degrees: number, wide: number, [d0, d1]: Span, high: Span) => {
    const half = ((wide / 2 / RADIUS) * 180) / Math.PI;
    const g = new Front([[at(degrees + half), at(degrees - half)]]);
    sheet(m, g, [0, 1], high, PORTAL, d1);
    for (const line of [
      [g.at(0, d0), g.at(0, d1)],
      [g.at(1, d1), g.at(1, d0)],
    ])
      sheet(m, new Front([line]), [0, 1], high, PORTAL);
  };
  for (const s of [-DOORS, -DOORS / 3, DOORS / 3, DOORS])
    box(s, 0.85, [-deep, 0.14], [floor, lintel]);
  for (const s of [-DOORS / 1.5, 0, DOORS / 1.5]) {
    const [x, z] = at(s, -1);
    const [r, h] = [1.25, 2.35];
    const turn = Array.from({ length: 17 }, (_, i): Point => {
      const a = (-i / 16) * Math.PI * 2;
      return [x + Math.cos(a) * r, z + Math.sin(a) * r];
    });
    const g = new Front([turn]);
    m.plate({ y: floor + h + 0.22, p: turn.slice(0, -1) }, PORTAL);
    sheet(m, g, [0, 16], [floor + h, floor + h + 0.22], PORTAL);
    m.fine = true;
    fins(m, g, [0, 4, 8, 12], [-0.03, 0.03], [floor, floor + h], 0.06, STEEL);
    for (let i = 0; i < 16; i += 2)
      pane(
        m,
        [
          up(g.at(i), floor),
          up(g.at(i + 2), floor),
          up(g.at(i + 2), floor + h),
          up(g.at(i), floor + h),
        ],
        CLEAR,
      );
    for (const [i, j] of [
      [2, 10],
      [6, 14],
    ])
      pane(
        m,
        [
          up(g.at(i), floor),
          up(g.at(j), floor),
          up(g.at(j), floor + h),
          up(g.at(i), floor + h),
        ],
        CLEAR,
      );
    m.fine = false;
  }
  // A bright line below the canopy, at night only.
  const line: Vec[] = [];
  for (let i = 0; i < 20; i++) {
    const [a, b] = [f.at(i, 0.13), f.at(i + 1, 0.13)];
    line.push(up(a, lintel - 0.3), up(b, lintel - 0.3));
    line.push(up(b, lintel - 0.08), up(a, lintel - 0.08));
  }
  shine(m, line, "#fff0d2", 1);
  // A low glass wall between them, with its own rail.
  sheet(m, f, span, [floor + 2.35, floor + 2.5], PORTAL, -1);
}

/** Lattice mast at an end of the glass; its front chord bends inwards. */
function mast(
  m: Model,
  at: (degrees: number, d?: number) => Point,
  side: number,
  floor: number,
  rim: number,
) {
  const n = 11;
  const high = rim - 0.35 - floor;
  const chord = (i: number) => {
    const t = i / n;
    return up(
      at(side * (MAST - 4.6 * Math.sin(Math.PI * t) ** 0.8), 0.12),
      floor + high * t,
    );
  };
  const post = (i: number, d: number, a = MAST) =>
    up(at(side * a, d), floor + (high * i) / n);
  const steps = count(0, n);
  m.bar(steps.map(chord), 0.06, STEEL, 5);
  m.bar([post(0, 0.1), post(n, 0.1)], 0.075, STEEL, 6);
  m.bar([post(0, -1.7), post(n, -1.7)], 0.075, STEEL, 6);
  m.fine = true;
  for (const i of steps.slice(1)) {
    const near = i % 2 ? post(i, 0.1) : post(i, -1.7);
    const other = i % 2 ? post(i - 1, -1.7) : post(i - 1, 0.1);
    m.bar([other, near], 0.032, STEEL, 4);
    m.bar([post(i, 0.1), post(i, -1.7)], 0.032, STEEL, 4);
    m.bar([chord(i), post(i, 0.1)], 0.028, STEEL, 4);
    m.bar(
      [i % 2 ? chord(i) : chord(i - 1), post(i % 2 ? i - 1 : i, 0.1)],
      0.028,
      STEEL,
      4,
    );
  }
  m.fine = false;
  m.box([...post(0, -0.8)] as Vec, [0.7, 0.35, 2.4], BLACK, 0);
}

export const khalifaDrums: [string, () => THREE.Group, Point][] = DRUMS.map(
  (one) => {
    const place = drumAt(one.way, 34);
    return [
      `Entry drum of the Burj Khalifa towards the ${one.name}`,
      () => standing(place, 95, (m) => drum(one, m)),
      place,
    ];
  },
);
