// Marina First on Al Seba Street: white slabs, bowed bands of blue glass between
// two piers with single windows, corner balconies; below it a marble terrace with
// its shops set back under the house. x runs along the street front to the east,
// z out to the street; measured on photographs from the street, December 2026.
import * as THREE from "three";
import { type Finish, facade, lamp, metal, paint, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import { count, opening, Skin, slabs } from "./kg-kit";
import { shops } from "./kg-marina-shops";
import type { Point } from "./kit";
import { Pavement } from "./street-ground";
import { near, pane, pool, rod, Street } from "./street-kit";
import { letters } from "./street-signs";

/** West end of the front as mapped, in the world, and the turn of the house. */
export const HOUSE: Point = [-14868.6, 14067.7];
export const HOUSE_TURN = -0.2789;

const STOREY = 3.55;
const level = (k: number) => 4.7 + STOREY * k;
/** Front, back, ends, and where walls stop for the corner balconies. */
const [FRONT, BACK] = [0.86, -38.4];
const [WEST, EAST] = [2.2, 29.4];
const IN = 2.4;
const ROOF = level(7);
const WHITE = "#d3d4d1";
const SLABS = slabs(WHITE, 0.42, 0.08, STOREY);
const PLAIN = metal("#d6d8d7", 0.1);
const FLOOR = paint("#b9b2a6", 0.05);
const SOFFIT = paint("#b5aea2", 0.06);
const DARK = paint("#33373b", 0.03);

/** Panes of blue glass between white bands, bowed in the middle. */
function bay(m: Street, x0: number, x1: number, bow: number) {
  const [n, w] = [12, x1 - x0];
  const out = (u: number) => bow * (1 - (2 * u - 1) ** 2);
  const strip = (y0: number, y1: number, look: Finish, by = 0) =>
    m.sheet(
      n,
      1,
      (u, v) => [x0 + w * u, y0 + (y1 - y0) * v, FRONT + out(u) + by],
      look,
      [w, y1 - y0],
    );
  const glass = (high: number) =>
    facade("#39454d", "#275d7a", {
      pane: w / 6,
      storey: high,
      band: 0.03,
      pier: 0.045,
      depth: 0.03,
    });
  for (const k of count(0, 6)) {
    const y = level(k) + (k ? 0.72 : 0.42);
    const top = level(k + 1) - 0.3;
    strip(y, y + 0.82, glass(0.82));
    strip(y + 0.82, top, glass(top - y - 0.82));
    const next = k < 6 ? level(k + 1) + 0.72 : ROOF + 1.7;
    strip(top, next, PLAIN, 0.02);
  }
  // Sheets round the foot of the glass, up to its lowest row.
  strip(3.6, level(0) + 0.42, PLAIN, 0.02);
  m.fine = true;
  for (const u of count(1, 5))
    m.box(
      [x0 + (w * u) / 6, 3.62, FRONT + out(u / 6) + 0.02],
      [0.02, 1.5, 0.012],
      DARK,
    );
  strip(4.18, 4.2, DARK, 0.03);
  m.fine = false;
  // Two or three windows stand open on their upper hinges.
  for (const [u, k] of [
    [0.12, 1],
    [0.78, 1],
    [0.78, 2],
    [0.12, 4],
    [0.12, 0],
  ]) {
    const [x, y] = [x0 + w * u, level(k) + (k ? 1.55 : 1.3)];
    const z = FRONT + out(u);
    m.box([x, y, z + 0.02], [0.95, 1.05, 0.03], paint("#23292d", 0.02));
    m.box(
      [x, y + 0.45, z + 0.32],
      [0.98, 0.95, 0.04],
      paint("#9a917d", 0.05),
      0,
      -1.05,
    );
  }
}

/** A corner balcony: solid parapet round the corner, glass rail inside. */
function corner(m: Street, side: 1 | -1, z0: number, z1: number) {
  const outer = side < 0 ? WEST : EAST;
  const inner = side < 0 ? 6.35 : 24.8;
  const [a, b] = [Math.min(outer, inner), Math.max(outer, inner)];
  const f = new Skin();
  const flat = new Faces();
  const back = new Skin();
  for (const k of count(0, 6)) {
    const [low, high] = k ? [level(k) - 0.6, level(k) + 0.55] : [4, 5.08];
    f.quad(
      [
        [a, low, z1],
        [b, low, z1],
        [b, high, z1],
        [a, high, z1],
      ],
      [0.2, 0.4, 0.2 + (b - a) / 1.5, 0.4, 0.2 + (b - a) / 1.5, 1.3, 0.2, 1.3],
    );
    const s: Vec[] = [
      [outer, low, z0],
      [outer, low, z1],
      [outer, high, z1],
      [outer, high, z0],
    ];
    if (side > 0) s.splice(0, 4, s[1], s[0], s[3], s[2]);
    f.quad(s, [0.2, 0.4, 2, 0.4, 2, 1.3, 0.2, 1.3]);
    flat.slab(
      [
        [a, z1],
        [b, z1],
        [b, z0],
        [a, z0],
      ],
      low,
      low + 0.02,
      true,
      level(k) - 0.35,
    );
    const top = k === 6 ? ROOF : level(k + 1) - 0.6;
    back.quad(
      [
        [a, level(k) - 0.4, z0],
        [b, level(k) - 0.4, z0],
        [b, top, z0],
        [a, top, z0],
      ],
      [k * 3.1, 0, k * 3.1 + 3, 0, k * 3.1 + 3, 3.3, k * 3.1, 3.3],
    );
    pane(
      m,
      [
        [a + 0.2, high, z1 - 0.1],
        [b - 0.1, high, z1 - 0.1],
        [b - 0.1, high + 0.42, z1 - 0.1],
        [a + 0.2, high + 0.42, z1 - 0.1],
      ],
      { hex: "#b9d0cc", body: 0.22 },
    );
    rod(
      m,
      [a + 0.15, high + 0.44, z1 - 0.1, b - 0.1, high + 0.44, z1 - 0.1],
      0.03,
      metal("#c9c6bf", 0.1),
      5,
    );
  }
  f.into(m, SLABS);
  flat.into(m, FLOOR, SOFFIT);
  back.into(m, opening(3, 3.3, "#3e4a52", 0.15));
}

/** Piers with one window to a floor, and the dark groove beside the glass. */
function front(m: Street) {
  const s = new Skin();
  const wall = (x0: number, x1: number, y0: number, joints: number[]) =>
    s.wall([x0, FRONT], [x1, FRONT], y0, ROOF + 1.7, joints);
  wall(6.35, 11.55, 3.95, [0.95, 1.8, 2.65, 4, 4.75]);
  wall(11.85, 12.5, 3.6, []);
  wall(18.7, 24.8, 3.6, [0.75, 1.65, 3.15, 4.2, 5.2]);
  s.into(m, SLABS);
  m.box([11.7, 3.6, FRONT - 0.2], [0.34, ROOF - 1.9, 0.3], DARK);
  const g = new Skin();
  for (const k of count(0, 6))
    for (const [x, w] of [
      [9, 1.35],
      [20.35, 1.45],
    ])
      g.hole(
        [0, FRONT],
        [30, FRONT],
        [x, x + w],
        [level(k) + 1.2, level(k) + 2.6],
        k * 2 + (x > 15 ? 1 : 0),
        [1.45, 1.4],
      );
  g.into(m, opening(1.45, 1.4, "#22323d", 0.26));
}

/** Long sides: bands of glass between white ones, balconies at the ends. */
function sides(m: Street) {
  for (const side of [-1, 1]) {
    const x = side < 0 ? WEST + 0.4 : EAST - 0.4;
    const a: Point = side < 0 ? [x, BACK] : [x, FRONT - IN];
    const b: Point = side < 0 ? [x, FRONT - IN] : [x, BACK];
    const l = Math.abs(b[1] - a[1]);
    const s = new Skin();
    s.wall(a, b, 0, ROOF + 1.7);
    s.into(m, SLABS);
    const g = new Skin();
    // Metres from the street end: glass bands, then windows and balconies.
    const from = (d0: number, d1: number): Point =>
      side < 0 ? [l - d1, l - d0] : [d0, d1];
    for (const k of count(0, 6)) {
      const y: Point = [level(k) + 0.72, level(k + 1) - 0.3];
      g.hole(a, b, from(0.8, 7.4), y, k * 4, [6.6, 2.5], 0.03);
      g.hole(a, b, from(26, 32.6), y, k * 4 + 1, [6.6, 2.5], 0.03);
    }
    g.into(
      m,
      facade("#39454d", "#27606f", {
        pane: 1.1,
        storey: 1.25,
        band: 0.03,
        pier: 0.05,
        depth: 0.03,
      }),
    );
    for (const k of count(0, 6))
      for (const d of [9.4, 13.4, 17.4, 21.4, 34.6])
        g.hole(
          a,
          b,
          from(d, d + 1.9),
          [level(k) + 0.1, level(k) + 2.4],
          k * 7 + Math.round(d),
          [1.9, 2.3],
        );
    g.into(m, opening(1.9, 2.3, "#33414d", 0.3));
    const f = new Skin();
    const flat = new Faces();
    const out = x + side * 1.2;
    for (const k of count(0, 6))
      for (const d of [9, 17]) {
        const [z1, z0] = [FRONT - IN - d, FRONT - IN - d - 6.4];
        const y = level(k);
        const path: Point[] = [
          [x, z0],
          [out, z0],
          [out, z1],
          [x, z1],
        ];
        if (side > 0) path.reverse();
        f.sides(path, y - 0.4, y + 0.75);
        flat.slab(path, y - 0.4, y - 0.39, true, y);
      }
    f.into(m, SLABS);
    flat.into(m, FLOOR, SOFFIT);
  }
  // Towards the canal: the same balconies between plain walls.
  const s = new Skin();
  s.wall([EAST - 0.4, BACK], [WEST + 0.4, BACK], 0, ROOF + 1.7).into(m, SLABS);
  const g = new Skin();
  for (const k of count(0, 6))
    g.hole(
      [EAST - 0.4, BACK],
      [WEST + 0.4, BACK],
      [3, 23.4],
      [level(k) + 0.1, level(k + 1) - 0.4],
      k,
      [20.4, 3.05],
    );
  g.into(
    m,
    facade(WHITE, "#35505f", {
      pane: 3.4,
      storey: 3.05,
      band: 0.02,
      pier: 0.12,
      depth: 0.5,
    }),
  );
}

/** Roof with its parapet, higher rooms and machines. */
function roof(m: Street) {
  m.plate(
    {
      y: ROOF,
      p: [
        [WEST + 0.4, FRONT],
        [EAST - 0.4, FRONT],
        [EAST - 0.4, BACK],
        [WEST + 0.4, BACK],
      ],
    },
    paint("#a9a296", 0.02),
  );
  // The parapet turns the corners over the last balconies.
  const f = new Skin();
  for (const [a, b] of [
    [WEST, 6.35],
    [24.8, EAST],
  ])
    f.wall([a, FRONT], [b, FRONT], ROOF - 0.6, ROOF + 1.7);
  f.wall([WEST, FRONT - IN], [WEST, FRONT], ROOF - 0.6, ROOF + 1.7);
  f.wall([EAST, FRONT], [EAST, FRONT - IN], ROOF - 0.6, ROOF + 1.7);
  f.into(m, SLABS);
  m.box([15.8, ROOF, -19], [12, 3.4, 9], PLAIN);
  for (const [x, z] of [
    [7, -8],
    [11, -8],
    [21, -9],
    [24, -30],
    [8, -31],
  ])
    m.box([x, ROOF, z], [2.2, 1.6, 1.8], paint("#c4c1ba", 0.03));
}

/** Top of the terrace above the street of the corner. */
const TOP = 0.5;
/** Where the platform ends in the west; where the steps end, and the ramp after them. */
const WEST_END = 8.1;
const [STEPS, SLOPE] = [20.55, 22.1];
/** Terrace of polished marble: a platform, a ramp and two steps. */
function terrace(m: Street) {
  const stone = paint("#5d625f", 0.04);
  const deep = -3.8;
  const block = (x0: number, x1: number, z: number, y: number) =>
    m.solid(
      [
        [x0, z],
        [x1, z],
        [x1, deep],
        [x0, deep],
      ],
      -0.4,
      y - 0.012,
      stone,
      stone,
    );
  block(WEST_END, 13.7, 3.35, TOP);
  block(15, STEPS, 2.4, TOP);
  block(STEPS, SLOPE, 1.85, TOP);
  block(SLOPE, 29.3, 3.35, TOP);
  block(14.99, STEPS + 0.01, 3, 0.33);
  block(13.69, 15.01, 2.1, TOP);
  // A low black wall closes the west end, a little askew.
  m.box(
    [WEST_END - 0.38, 0, 1.1],
    [4.8, 0.95, 0.3],
    paint("#151617", 0.05),
    -1.433,
  );
  // Behind it the two cream walls of the way down to the garage; the farther one
  // climbs towards the house.
  const cream = paint("#d6cba9", 0.08);
  m.box([5.6, 0, 1.25], [0.3, 1.04, 5.2], cream);
  m.solid(
    [
      [4, -1.35],
      [4, 3.9],
      [4.3, 3.9],
      [4.3, -1.35],
    ],
    -0.2,
    1.08,
    cream,
    cream,
  );
  m.sheet(1, 1, (u, v) => [4.3, 1.08 + 0.32 * u * v, 3.9 - 5.25 * u], cream);
  m.sheet(
    1,
    1,
    (u, v) => [4.3 - 0.3 * v, 1.08 + 0.32 * u, 3.9 - 5.25 * u],
    cream,
  );
  // Pale grooves across the second ramp, pale nosings on the steps.
  near(m, () => {
    const groove = paint("#8f9393", 0.05);
    for (const k of count(0, 12)) {
      const z = 1.98 + k * 0.122;
      m.box(
        [(STEPS + SLOPE) / 2, 0.152 + ((3.5 - z) / 1.65) * 0.34, z],
        [SLOPE - STEPS - 0.08, 0.014, 0.018],
        groove,
      );
    }
    const nosing = paint("#86837b", 0.05);
    for (const [x0, x1, y, z] of [
      [WEST_END, 13.7, TOP, 3.35],
      [15, STEPS, TOP, 2.4],
      [15, STEPS, 0.33, 3],
      [SLOPE, 29.3, TOP, 3.35],
    ])
      m.box(
        [(x0 + x1) / 2, y - 0.02, z - 0.008],
        [x1 - x0, 0.024, 0.03],
        nosing,
      );
  });
  // Small lamps in the ceiling burn all day.
  m.fine = true;
  for (const [x, z] of [
    [6.5, -0.4],
    [9.5, -0.2],
    [16.6, -0.2],
    [17.6, -1.4],
    [18.6, -0.2],
    [19.2, -1.4],
    [22, -0.4],
    [24.4, -0.2],
    [27.4, -0.4],
  ])
    m.box([x, TOP + 3.385, z], [0.16, 0.012, 0.16], lamp("#fff4dc", 1));
  m.fine = false;
}

/** Its marble: veins run through platform, ramp and steps alike. */
function marble() {
  const g = new Pavement(() => 0);
  const field = (
    [x0, x1]: Point,
    [z0, z1]: Point,
    up: number | ((x: number, z: number) => number),
  ) =>
    g.lay(
      [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      "marble",
      { up, from: [0, 0], along: 0, worn: 0.3, hue: "#62625f" },
    );
  field([WEST_END, 13.7], [-3.8, 3.35], TOP);
  field([13.7, 15], [-3.8, 2.1], TOP);
  field([15, STEPS], [-3.8, 2.4], TOP);
  field([STEPS, SLOPE], [-3.8, 1.85], TOP);
  field([SLOPE, 29.3], [-3.8, 3.35], TOP);
  field([15, STEPS], [2.4, 3], 0.33);
  field(
    [STEPS, SLOPE],
    [1.85, 3.5],
    (_, z) => 0.16 + ((3.5 - z) / 1.65) * 0.34,
  );
  field([13.7, 15], [2.1, 3.35], (_, z) => 0.16 + ((3.35 - z) / 1.25) * 0.34);
  field([13.7, STEPS], [3, 3.5], 0.17);
  // The same stone stands before every step.
  const rise = ([x1, z1]: Point, [x0, z0]: Point, from: number, to: number) =>
    g.kerb(
      [
        [x1, z1 + 0.006],
        [x0, z0 + 0.006],
      ],
      {
        high: to - from,
        wide: 0.05,
        laid: "marble",
        up: from + 0.004,
        worn: 0.6,
        hue: "#6b6964",
      },
    );
  rise([13.7, 3.35], [WEST_END, 3.35], 0.14, TOP);
  rise([STEPS, 2.4], [15, 2.4], 0.33, TOP);
  rise([STEPS, 3], [15, 3], 0.17, 0.33);
  rise([29.3, 3.35], [SLOPE, 3.35], 0.14, TOP);
  // Both sides of the second ramp.
  rise([STEPS + 0.01, 1.85], [STEPS + 0.01, 2.4], 0.14, TOP);
  rise([STEPS + 0.01, 2.4], [STEPS + 0.01, 3], 0.14, 0.33);
  rise([SLOPE - 0.01, 3.35], [SLOPE - 0.01, 1.85], 0.14, TOP);
  rise([13.71, 2.1], [13.71, 3.35], 0.14, TOP);
  return g.build();
}

/** The name in white letters on the sheets below the glass. */
function name(m: Street) {
  const z = FRONT + 0.62;
  const look = { color: "#f3f2ee", side: "#8d8f90", deep: 0.07 };
  letters(m, "MARINA", [14.9, 4.5, z], 0, {
    ...look,
    high: 0.42,
    wide: 2.15,
    font: "serif",
  });
  letters(m, "مارينا فيرست", [14.85, 4.98, z], 0, {
    ...look,
    high: 0.17,
    wide: 1.9,
  });
  m.at(16.35, 4.64, z - 0.01, 0, () => {
    m.sheet(
      24,
      1,
      (u, v) => {
        const a = u * Math.PI * 2;
        return [Math.cos(a) * 0.38 * v, Math.sin(a) * 0.45 * v, 0.08];
      },
      paint("#f3f2ee", 0.3),
    );
    m.sheet(
      24,
      1,
      (u, v) => {
        const a = -u * Math.PI * 2;
        return [Math.cos(a) * 0.38, Math.sin(a) * 0.45, 0.08 * v];
      },
      paint("#8d8f90", 0.1),
    );
    const ink = { color: "#1c1d1f", layer: 1 };
    letters(m, "1", [-0.1, -0.02, 0.085], 0, {
      ...ink,
      high: 0.46,
      font: "serif",
      italic: true,
    });
    letters(m, "st", [0.12, 0.12, 0.085], 0, {
      ...ink,
      high: 0.16,
      font: "serif",
      italic: true,
    });
  });
  // Banner on the first white band.
  m.at(15.6, 8.4, FRONT + 0.56, 0, () => {
    m.box([0, -0.42, 0], [4.7, 0.84, 0.02], paint("#f4f3ef", 0.14));
    const red = { color: "#b3232f", weight: 700, layer: 1 };
    letters(m, "للإيجار", [-1.7, 0.16, 0.012], 0, { ...red, high: 0.2 });
    letters(m, "TO LET", [-1.7, -0.18, 0.012], 0, { ...red, high: 0.2 });
    letters(m, "SBK", [1.75, -0.02, 0.012], 0, {
      high: 0.24,
      weight: 700,
      color: "#2f3335",
      layer: 1,
    });
    letters(m, "Real Estate", [1.75, -0.25, 0.012], 0, {
      high: 0.1,
      color: "#4a4e50",
      layer: 1,
    });
  });
}

export function marinaFirst() {
  const m = new Street(110, 220);
  front(m);
  bay(m, 12.5, 18.7, 0.55);
  corner(m, -1, FRONT - IN, FRONT);
  corner(m, 1, FRONT - IN, FRONT);
  sides(m);
  roof(m);
  name(m);
  terrace(m);
  shops(m);
  // Ceiling over the terrace, with small lamps that burn all day.
  const f = new Faces();
  f.slab(
    [
      [WEST, FRONT],
      [EAST, FRONT],
      [EAST, -4],
      [WEST, -4],
    ],
    3.9,
    3.91,
  );
  f.into(m, paint("#b9b6af", 0.2));
  for (const x of [8, 14, 18, 22, 27]) pool(m, [x, 0.5, 0], 9, "#fff2dc", 0.7);
  return new THREE.Group().add(marble(), m.build());
}
