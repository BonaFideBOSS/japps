// The two round halls of the Dubai Mall on the lake: the one by the bridge with
// a glass hall behind a golden net hung in front of it, and the one on the
// square with two lens-shaped decks and a broad terrace round its foot. Angles
// are degrees from the east over the south, so 90 looks to the south.

import { shop, washed } from "./blue-skin";
import {
  fabric,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { EAST } from "./dubai-mall-lines";
import { say, shopSign } from "./dubai-mall-names";
import {
  BLACK,
  EVEN,
  GREEN,
  GREY,
  PANES,
  RAIL,
  RIM,
  SHADE,
  shrub,
} from "./dubai-mall-parts";
import type { Point } from "./kit";
import {
  between,
  curtain,
  placedRich,
  plane,
  pool,
  quads,
  shine,
} from "./lake-kit";
import { flags } from "./marina-walk-skin";
import type { Street } from "./street-kit";
import type { LetterLook } from "./street-signs";

/** Panels of sandstone in level rows, as both drums are clad. */
const ROWS = flags("#daa26c", "#a97a4a", 3.2, 0.48, 0.16);
/** The same near the ground, where lamps at its foot wash it at night. */
const WASHED = washed("#dba371", "#ffb84a", 0.75, {
  at: 3,
  fall: 11,
  foot: true,
  w: 3.2,
  h: 0.48,
});
const CREAM = paint("#e6d99c", 0.4);
const EAVES = metal("#a9ab6c", 0.3);
const COPPER = paint("#b98d6c", 0.55);
const ROOF = metal("#b4bcc3", 0.2);
const STRIP = paint("#9fb4bb", 0.15);
/** Golden net of flat bars that cross at a slant. */
const NET = flags("#8f8a55", "#cfc58c", 0.2, 0.2, 0.7);
const POST = metal("#ddd4a2", 0.6);

const rad = (deg: number) => (deg * Math.PI) / 180;
/** A round building: places on it by angle and by distance from its wall. */
class Drum {
  readonly x: number;
  readonly z: number;
  readonly r: number;
  constructor(x: number, z: number, r: number) {
    [this.x, this.z, this.r] = [x, z, r];
  }
  at(deg: number, d = 0): Point {
    const a = rad(deg);
    return [
      this.x + Math.cos(a) * (this.r + d),
      this.z + Math.sin(a) * (this.r + d),
    ];
  }
  /** Points from one angle down to another, so the outside is on the right. */
  arc(from: number, to: number, d: number | ((t: number) => number) = 0) {
    const n = Math.max(Math.ceil(Math.abs(to - from) / 4), 1);
    return Array.from({ length: n + 1 }, (_, i) =>
      this.at(
        from + ((to - from) * i) / n,
        typeof d === "number" ? d : d(i / n),
      ),
    );
  }
  up(deg: number, y: number, d = 0): Vec {
    const [x, z] = this.at(deg, d);
    return [x, y, z];
  }
  /** Flat piece from one angle down to another. */
  face = (from: number, to: number, d = 0) =>
    plane(this.at(from, d), this.at(to, d));
  /** Degrees that so many metres of the wall take up. */
  wide(metres: number) {
    return (metres / this.r / Math.PI) * 180;
  }
}

/**
 * Wall of level rows from one angle to another with deep upright grooves in it:
 * glass from the ground up that ends in a long dark point.
 */
function grooved(
  m: Model,
  o: Drum,
  [from, to]: Point,
  spots: number[],
  [foot, head, top]: [number, number, number],
) {
  const half = o.wide(1);
  let at = from;
  const wall = (a: number, b: number) => {
    if (a - b < 0.05) return;
    curtain(m, o.arc(a, b), foot, 14, WASHED);
    curtain(m, o.arc(a, b), 14, head, ROWS);
  };
  for (const c of spots) {
    wall(at, c + half);
    at = c - half;
    const [a, b] = [c + half, c - half];
    const deep = -0.7;
    curtain(m, [o.at(a), o.at(a, deep)], foot, head, EVEN);
    curtain(m, [o.at(b, deep), o.at(b)], foot, head, EVEN);
    curtain(m, [o.at(a, deep), o.at(b, deep)], foot, head, EVEN);
    // Glass up to two thirds of the height, then the point.
    const g = half * 0.66;
    const [low, tip, d] = [head * 0.62, head - 0.9, deep + 0.05];
    curtain(m, [o.at(c + g, d), o.at(c - g, d)], foot, low, PANES);
    const point = (w: number, y0: number, y1: number, z: number) =>
      quads(
        m,
        [
          o.up(c + w, y0, z),
          o.up(c - w, y0, z),
          o.up(c - w * 0.06, y1, z),
          o.up(c + w * 0.06, y1, z),
        ],
        [
          [0, y0],
          [1.3, y0],
          [0.7, y1],
          [0.6, y1],
        ],
        PANES,
      );
    point(g, low, tip, d);
    between(
      m,
      [o.at(a, deep), o.at(b, deep)],
      [o.at(a), o.at(b)],
      head,
      EVEN,
      true,
    );
    m.fine = true;
    for (const y of [5.6, 10.6])
      curtain(
        m,
        [o.at(c + g, d + 0.03), o.at(c - g, d + 0.03)],
        y,
        y + 1.1,
        STRIP,
      );
    m.fine = false;
    // Lamps at the foot of the piers.
    const lit = o.up(c + half * 1.6, foot + 1.8, 0.03);
    shine(
      m,
      [
        lit,
        o.up(c + half * 1.6 - o.wide(0.5), foot + 1.8, 0.03),
        o.up(c + half * 1.6 - o.wide(0.4), foot + 6, 0.03),
        o.up(c + half * 1.6 - o.wide(0.1), foot + 6, 0.03),
      ],
      "#ffbe55",
      0.35,
    );
  }
  wall(at, to);
  curtain(m, o.arc(from, to), head, top, ROWS);
}

/** Metal roof set back behind the parapet, gently domed. */
function lid(m: Model, o: Drum, top: number, back: number) {
  const ring = (d: number) => o.arc(360, 0, d);
  between(m, ring(-0.8), ring(0.05), top, EVEN);
  curtain(m, ring(0.05).reverse(), top - 0.6, top, EVEN);
  curtain(m, ring(-0.8).reverse(), top - 0.8, top, EVEN);
  between(m, ring(-back), ring(-0.8), top - 0.8, SHADE);
  curtain(m, ring(-back), top - 0.8, top + 2.4, ROOF);
  const [x, z] = [o.x, o.z];
  m.sheet(
    36,
    3,
    (u, v) => {
      const a = -u * Math.PI * 2;
      const r = (o.r - back) * (1 - v * 0.92);
      return [
        x + Math.cos(a) * r,
        top + 2.4 + 2.6 * Math.sin((v * Math.PI) / 2),
        z + Math.sin(a) * r,
      ];
    },
    ROOF,
  );
}

/** The hall by the bridge. */
const BRIDGE = new Drum(339.2, 125.2, 30.6);
const HALL_AT: Point = [336, 132];
export function bridgeHall() {
  return placedRich(HALL_AT, 130, (m) => {
    const o = BRIDGE;
    const [foot, top] = [0.6, 33.3];
    const [a, b] = [172, 69];
    grooved(m, o, [236, a], [210.5, 203, 195.5, 188, 180.5], [foot, 25, top]);
    const last = 34;
    grooved(m, o, [b, last], [61, 53.5, 46, 38.5], [foot, 25, top]);
    curtain(m, o.arc(last, -124), foot + 17, top, ROWS);
    // Plain wall on to the front that begins beside it.
    curtain(m, [o.at(last), EAST.at(-2, -0.6)], foot, top - 1.2, EVEN);
    curtain(m, o.arc(a, b), 28.2, top, ROWS);
    // Slats before a dark gallery over the glass hall.
    const [low, high] = [21.4, 28.2];
    curtain(m, o.arc(a, b, -1.6), low - 1, high, BLACK);
    for (let y = low + 0.9; y < high - 0.4; y += 1.05) {
      curtain(m, o.arc(a, b, 0.1), y, y + 0.42, EVEN);
      between(m, o.arc(a, b, -0.5), o.arc(a, b, 0.1), y + 0.42, EVEN);
      between(m, o.arc(a, b, -0.5), o.arc(a, b, 0.1), y, EVEN, true);
    }
    curtain(m, [o.at(a), o.at(a, -1.6)], low, high, EVEN);
    curtain(m, [o.at(b, -1.6), o.at(b)], low, high, EVEN);
    lid(m, o, top, 3.4);
    glassHall(m, o, [a, b]);
    under(m, o, [a, b]);
    for (const [words, deg, look] of [
      ["FIVE GUYS", 153, { color: "#ffffff", weight: 800 }],
      ["FIVE GUYS", 137, { color: "#ffffff", weight: 800 }],
      ["Tim Hortons", 101, { color: "#ff4a45", font: "script", light: "neon" }],
      ["Tim Hortons", 85, { color: "#ff4a45", font: "script", light: "neon" }],
    ] as [string, number, LetterLook][]) {
      const f = o.face(deg + 4, deg - 4, -3.12);
      say(m, f, words, [f.l / 2, 5.1, 0.05], { high: 0.72, ...look });
    }
  });
}

/** Two floors of glass behind a net that hangs down in a point at every post. */
function glassHall(m: Model, o: Drum, [a, b]: Point) {
  const [y0, y1] = [8.2, 19.6];
  const [out, back] = [6.2, 0.4];
  const face = o.arc(a - 1, b + 1, out - 1.1);
  // White rooms with round trees behind the glass.
  curtain(m, face, y0, y1, HALL, y0);
  const n = 18;
  const step = (a - b - 1) / n;
  for (let i = 0; i < n; i++) {
    const [u, v] = [a - 0.5 - i * step, a - 0.5 - (i + 1) * step];
    const mid = (u + v) / 2;
    const [sag, half] = [y0 + 0.35, y0 + 5.2];
    const w = (rad(step) * (o.r + out)) / 2;
    const cloth = (p: number, q: number, l: number, r: number) =>
      quads(
        m,
        [o.up(p, l, out), o.up(q, r, out), o.up(q, y1, out), o.up(p, y1, out)],
        // The net runs at a slant: both ways count along its bars.
        [
          [p === u ? 0 : w, l],
          [p === u ? w : w * 2, r],
          [p === u ? w : w * 2, y1],
          [p === u ? 0 : w, y1],
        ].map(
          ([s, y]): Point => [(s + y) * Math.SQRT1_2, (y - s) * Math.SQRT1_2],
        ),
        NET,
      );
    cloth(u, mid, sag, half);
    cloth(mid, v, half, sag);
    // Edge bars of the point and a second pair that crosses higher up.
    const bar = (p: Vec, q: Vec, r: number) => m.bar([p, q], r, POST, 3);
    bar(o.up(u, sag, out + 0.06), o.up(mid, half, out + 0.06), 0.06);
    bar(o.up(mid, half, out + 0.06), o.up(v, sag, out + 0.06), 0.06);
    // From every foot a tube runs on to the eaves, so that tall diamonds cross.
    for (const [p, q] of [
      [u, mid],
      [v, mid],
      [mid, u],
      [mid, v],
    ])
      bar(
        o.up(p, p === mid ? half : sag, out + 0.09),
        o.up(q, y1, out + 0.09),
        0.045,
      );
    bar(o.up(u, y0, out + 0.1), o.up(u, y1, out + 0.1), 0.09);
    if (i % 3 === 1) {
      const [x, z] = o.at(mid, out - 2.4);
      m.bar(
        [
          [x, y0, z],
          [x, y0 + 1.9, z],
        ],
        0.07,
        SHADE,
        5,
      );
      shrub(m, [x, y0 + 1.5, z], 1.2, 2.3, GREEN);
    }
  }
  const sill = o.arc(a, b, out - 0.35);
  curtain(m, sill, y0, y0 + 1.1, RAIL);
  // Lip below, eaves above, and the smooth ends of the box.
  const [low, high] = [y0 - 1.15, y1 + 1.25];
  curtain(m, o.arc(a, b, out + 0.9), low, y0, CREAM);
  between(m, o.arc(a, b, out - 1.1), o.arc(a, b, out + 0.9), y0, CREAM);
  curtain(m, o.arc(a, b, out + 0.7), y1, high, EAVES);
  between(m, o.arc(a, b, out - 1.1), o.arc(a, b, out + 0.7), y1, EAVES, true);
  between(m, o.arc(a, b, -1.6), o.arc(a, b, out + 0.7), high, CREAM);
  for (const [deg, order] of [
    [a, 1],
    [b, -1],
  ]) {
    const line: Point[] = [o.at(deg, 0), o.at(deg, out + 0.8)];
    curtain(m, order > 0 ? line : line.reverse(), low, high, SIDE);
  }
  // Copper ceiling with small lamps over the way to the doors.
  between(m, o.arc(a, b, -6), o.arc(a, b, out + 0.9), low, COPPER, true);
  for (let i = 0; i < 13; i++) {
    const deg = a - 4 - (i * (a - b - 8)) / 12;
    for (const d of [out - 1.4, back])
      pool(m, o.up(deg, low, d), 0.95, "#fff0d6", 0.75);
  }
}
/** One pane 2.2 m wide; the room behind it is white and lit all evening. */
const HALL = shop("#7d8468", "#fff4dc", 2.2, 11.4, 7, 0.55);
const SIDE = flags("#dcc58e", "#b9a267", 3.4, 1.7, 0.45);

/** Ground floor below the glass hall: columns, glass, the doors of the mall. */
function under(m: Model, o: Drum, [a, b]: Point) {
  const [foot, high] = [0.6, 7.05];
  const [d0, d1] = [126, 113];
  const deep = -3.2;
  const glass = shop("#33393b", "#ffe2b4", 2.6, high - foot, 3, 0.34);
  curtain(m, o.arc(a + 4, d0, deep), foot, high, glass, foot);
  curtain(m, o.arc(d1, b - 4, deep), foot, high, glass, foot);
  // The doors stand in a white frame, deeper than the shops beside them.
  curtain(m, o.arc(d0, d1, deep - 1.4), foot, high, DOORS, foot);
  for (const deg of [d0, (d0 + d1) / 2, d1])
    m.bar(
      [o.up(deg, foot, deep - 0.4), o.up(deg, high, deep - 0.4)],
      0.16,
      lamp("#e9ecec", 0.5),
      4,
    );
  curtain(m, [o.at(d0, deep), o.at(d0, deep - 1.4)], foot, high, GREY);
  curtain(m, [o.at(d1, deep - 1.4), o.at(d1, deep)], foot, high, GREY);
  curtain(m, [o.at(a, 0), o.at(a, deep)], foot, high, ROWS);
  curtain(m, [o.at(b, deep), o.at(b, 0)], foot, high, ROWS);
  for (let i = 0; i < 10; i++) {
    const deg = a - 5 - (i * (a - b - 10)) / 9;
    for (const [d, r] of [
      [4.8, 0.45],
      [-0.4, 0.45],
    ]) {
      if (d < 0 && i % 2) continue;
      m.bar([o.up(deg, foot, d), o.up(deg, high, d)], r, RIM, 12);
    }
  }
}
const DOORS = shop("#c9cfd0", "#fff0d0", 2, 6.4, 9, 0.5);

/** The hall on the square. */
const SQUARE = new Drum(487.2, 207.8, 37.5);
const SQUARE_AT: Point = [482, 214];
export function squareHall() {
  return placedRich(SQUARE_AT, 130, (m) => {
    const o = SQUARE;
    const [foot, top] = [0.8, 31];
    const [d0, d1] = [168, 112];
    // Three grooves towards the front, nine towards the footbridge.
    grooved(m, o, [214, 177.5], [193.5, 187.7, 181.9], [foot, 24, top]);
    curtain(m, o.arc(177.5, 173, -0.35), foot, top - 0.6, STRIP);
    curtain(m, o.arc(173, d0), foot, top, EVEN);
    curtain(m, o.arc(d0, d1), 26, top, EVEN);
    curtain(m, o.arc(d1, 107), foot, top, EVEN);
    curtain(m, o.arc(107, 102.5, -0.35), foot, top - 0.6, STRIP);
    const south = Array.from({ length: 9 }, (_, i) => 97 - i * 6.2);
    grooved(m, o, [102.5, 20], south, [foot, 23, top]);
    curtain(m, o.arc(20, -146), 12, top, ROWS);
    lid(m, o, top, 3);
    // Rooms behind the opening, one per floor.
    const floors = [7.5, 14.4, 20.5];
    floors.forEach((y, i) => {
      const high = (floors[i + 1] ?? 26) - y;
      curtain(
        m,
        o.arc(d0, d1, -2.4),
        y,
        y + high,
        shop("#2c383b", "#ffe0b0", 2.6, high, 15 + i, 0.32),
        y,
      );
    });
    curtain(m, [o.at(d0), o.at(d0, -2.4)], 7, 26, EVEN);
    curtain(m, [o.at(d1, -2.4), o.at(d1)], 7, 26, EVEN);
    for (const y of floors.slice(1)) lens(m, o, [d0 + 1, d1 - 1], y);
    // Slatted visor over the upper deck.
    const visor = (d: number) => o.arc(d0 + 2, d1 + 4, (t) => swell(t) * d);
    between(m, visor(-0.5), visor(5.2), 25.9, SLATS);
    between(m, visor(-0.5), visor(5.2), 25.72, SLATS, true);
    curtain(m, visor(5.2), 25.6, 25.95, RIM);
    terrace(m, o);
    signs(m, o);
  });
}

/** Words on the hall and on the strips that hang under its terrace. */
function signs(m: Street, o: Drum) {
  const upper = o.face(156, 148, -2.34);
  say(m, upper, "AL HALLAB  الحلاب", [upper.l / 2, 24.4, 0.03], { high: 0.7 });
  for (const [deg, words, ground, look] of [
    [160, "STARBUCKS  ستاربكس", "#1f2321", {}],
    [143, "Café Bateel | بتيل", "#2b2622", { color: "#dcb26a", font: "serif" }],
  ] as [number, string, string, LetterLook][]) {
    const f = o.face(deg + 5, deg - 5, 7.3);
    shopSign(m, f, [f.l / 2, 6.05, 0], { words, ground, wide: 6, look });
  }
  const wall = o.face(80, 66, 0.06);
  say(m, wall, "EMAAR", [wall.l / 2, 27.4, 0], {
    high: 1.5,
    font: "roman",
    color: "#3c3a38",
    light: "none",
    deep: 0.1,
  });
}
const SLATS = louvres("#e4e7e7", 9, 0.5, 0);
const swell = (t: number) =>
  Math.sin(Math.PI * Math.min(Math.max(t, 0), 1)) ** 0.55;

/** Deck shaped like a lens, with a rail and lights under its belly. */
function lens(m: Model, o: Drum, [from, to]: Point, y: number) {
  const out = (d: number) =>
    o.arc(from, to, (t) => -0.4 + (4.8 + d) * swell(t));
  const inner = o.arc(from, to, -2.4);
  between(m, inner, out(0), y + 0.35, SHADE);
  // The belly curves down to the wall.
  const low = o.arc(from, to, -0.2);
  const corners: Vec[] = [];
  const edge = out(-0.25);
  for (let i = 1; i < edge.length; i++) {
    const p = ([x, z]: Point, h: number): Vec => [x, h, z];
    corners.push(
      p(low[i - 1], y - 0.95),
      p(low[i], y - 0.95),
      p(edge[i], y - 0.25),
      p(edge[i - 1], y - 0.25),
    );
  }
  quads(
    m,
    corners,
    corners.map(([x, , z]): Point => [x, z]),
    GREY,
  );
  curtain(m, out(0), y - 0.25, y + 0.35, RIM);
  curtain(m, out(-0.15), y + 0.35, y + 1.45, RAIL, y + 1.35);
  const line = out(0.03);
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]];
    shine(
      m,
      [
        [p[0], y - 0.12, p[1]],
        [q[0], y - 0.12, q[1]],
        [q[0], y - 0.02, q[1]],
        [p[0], y - 0.02, p[1]],
      ],
      "#fff3da",
      0.9,
    );
  }
}

/** Broad deck round the foot, on columns, with parasols and plants. */
function terrace(m: Model, o: Drum) {
  const [from, to] = [184, 62];
  const y = 6.7;
  const wide = 7.6;
  const edge = (d: number) => o.arc(from, to, wide + d);
  between(m, o.arc(from, to, -2.4), edge(0), y + 0.5, PALE_DECK);
  between(m, o.arc(from, to, 0.2), edge(0), y - 0.1, GREY, true);
  curtain(m, edge(0), y - 0.1, y + 0.5, GREY);
  curtain(m, edge(-0.2), y + 0.5, y + 1.6, RAIL, y + 1.5);
  curtain(m, [o.at(from, 0), o.at(from, wide)], y - 0.1, y + 0.5, GREY);
  curtain(m, [o.at(to, wide), o.at(to, 0)], y - 0.1, y + 0.5, GREY);
  const line = edge(0.03);
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]];
    shine(
      m,
      [
        [p[0], y, p[1]],
        [q[0], y, q[1]],
        [q[0], y + 0.1, q[1]],
        [p[0], y + 0.1, p[1]],
      ],
      "#fff1cf",
      0.9,
    );
  }
  for (let deg = from - 5; deg > to; deg -= 9.4) {
    m.bar([o.up(deg, 0.8, 6.2), o.up(deg, y - 0.1, 6.2)], 0.45, RIM, 12);
    pool(m, o.up(deg - 4, y - 0.1, 4.4), 1.1, "#ffdca6", 0.6);
  }
  // Glass of the restaurants below, set back under the deck.
  const glass = shop("#33393b", "#ffdcaa", 2.6, y - 0.9, 27, 0.34);
  curtain(m, o.arc(171, 104, 0.06), 0.8, y - 0.1, glass, 0.8);
  for (let i = 0; i < 13; i++) {
    const [x, z] = o.at(178 - i * 8.6, 4.6);
    if (i % 4 === 3) shrub(m, [x, y + 0.5, z], 0.8, 1.6);
    else round(m, [x, y + 0.5, z]);
  }
  for (let deg = from - 2; deg > to; deg -= 3.4) {
    m.fine = true;
    const [x, z] = o.at(deg, wide - 0.8);
    shrub(m, [x, y + 0.5, z], 0.5, 0.9);
    m.fine = false;
  }
}
const PALE_DECK = paint("#b9a98e", 0.35);

/** Round cream parasol with a flat top. */
function round(m: Model, [x, y, z]: Vec) {
  m.bar(
    [
      [x, y, z],
      [x, y + 2.5, z],
    ],
    0.05,
    SHADE,
    4,
  );
  m.bar(
    [
      [x, y + 2.3, z],
      [x, y + 2.42, z],
      [x, y + 2.62, z],
    ],
    1.35,
    PARASOL,
    10,
    0.3,
  );
}
const PARASOL = fabric("#efe3cc", 0.35);

/** Models of this file with their places. */
export const HALLS: [string, () => ReturnType<typeof bridgeHall>, Point][] = [
  ["Dubai Mall, hall by the bridge", bridgeHall, HALL_AT],
  ["Dubai Mall, hall on the square", squareHall, SQUARE_AT],
];
