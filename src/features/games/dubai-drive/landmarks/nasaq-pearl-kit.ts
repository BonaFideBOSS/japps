// What the parts of Marina Pearl share: its measures, its colours, balconies and
// windows. See nasaq-pearl.ts.
import { type Finish, metal, paint, weave } from "./coat";
import { slabs } from "./kg-kit";
import type { Point } from "./kit";
import { Faces, glassRail, glazed, type Street } from "./nasaq-kit";

/** Foot of the first floor, storeys, and the underside of the roof slab. */
export const FIRST = 4.55;
export const F = 3.45;
export const FLOORS = 5;
export const EAVES = FIRST + F * FLOORS - 0.35;
export const PEARL_LONG = 69.2;
export const DEEP = 19.6;

export const SAND = paint("#ddd0ad", 0.14);
export const SHADE = paint("#c9bb98", 0.1);
export const PINK = paint("#cfa489", 0.12);
export const SLAB = slabs("#b9bdbd", 0.5, 0.08, F);
export const GREY = paint("#bfc3c4", 0.1);
export const TUBE = metal("#dcdcd6", 0.12);
export const LACE = weave("#e6dcc0", "#6d6350", 0.11);
export const LID = paint("#b3ada0");
export const RAIL = metal("#d5d8d8", 0.08);
export const LOOK = { frame: "#d6d3c8", glass: "#2c363b" };

/** Works on one half of the house: `x` puts a stretch on its side. */
export type Side = 1 | -1;
export const stretch = (s: Side, a: number, b: number): Point =>
  s > 0 ? [a, b] : [-b, -a];
/** A line of the plan on its side, listed left to right as seen from outside. */
export const mirrored = (s: Side, path: Point[]): Point[] =>
  s > 0 ? path : path.map(([x, z]): Point => [-x, z]).reverse();

/** Balcony along a path: solid front, clear panes on it, slab below. */
export function balcony(
  m: Street,
  path: Point[],
  y: number,
  look: Finish,
  front = 0.88,
) {
  const f = new Faces();
  f.slab(path, y, y + front, true, y + 0.14);
  // The inner side of the front.
  const back = path.map(([x, z]): Point => [x, z - 0.12]).reverse();
  f.band(back, y + 0.14, y + front);
  f.into(m, look, SHADE);
  glassRail(m, path, y + front - 0.03, {
    high: 0.85,
    gap: 0.06,
    tone: { hex: "#4b524d", body: 0.66 },
    rail: RAIL,
  });
}

/** Three windows and a door behind a balcony, white frames in small panes. */
export function windowWall(
  m: Street,
  [a, b]: Point,
  y: number,
  z: number,
  cols: number,
) {
  glazed(m, [a, b, y + 0.14, y + 2.35], z, [cols, 1], { ...LOOK, bar: 0.07 });
  glazed(m, [a, b, y + 2.35, y + 2.95], z, [cols, 1], { ...LOOK, bar: 0.07 });
}
