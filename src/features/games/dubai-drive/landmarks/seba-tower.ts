// Fronts of tall houses told bay by bay: strips of glass, piers, open bays with trays
// that stand out on every floor. x runs along a wall from its left end, y up.
import { type Finish, facade, metal, type Vec } from "./coat";
import type { Point } from "./kit";
import { cells } from "./seba-balcony";
import type { Front } from "./seba-walls";
import { pane } from "./street-kit";
import { faces, near, rod } from "./street-shapes";

/** What stands side by side in a front, with its width in metres. */
export type Bay = [
  kind: "pier" | "glass" | "slim" | "tray" | "open" | "hole",
  wide: number,
];

export interface TowerLook {
  /** Finish and colour of the walls. */
  skin: Finish;
  hex: string;
  glass: string;
  /** Colour in the depth of open bays and behind trays; that of the glass if left out. */
  inside?: string;
  /** Height of a floor. */
  storey: number;
  /** Trays: metres they stand out, height of their edge and of their glass. */
  out?: number;
  edge?: Finish;
  high?: number;
  rail?: number;
  railHex?: string;
  under: Finish;
  /** Panes side by side in a strip of glass, share of the floor that is slab. */
  panes?: number;
  band?: number;
}

/** Trays on the floors `ys`, their glass and their undersides. */
export function trays(
  f: Front,
  [x0, x1]: Point,
  ys: number[],
  {
    out = 1.5,
    edge,
    skin,
    high = 0.4,
    rail = 0.95,
    railHex = "#a9c9c6",
    under,
  }: TowerLook,
  back = 0,
) {
  const { m } = f;
  const [front, floor, below]: Vec[][] = [[], [], []];
  for (const y of ys) {
    const t = y + high;
    front.push(
      [x0, y, out],
      [x1, y, out],
      [x1, t, out],
      [x0, t, out],
      [x0, y, back],
      [x0, y, out],
      [x0, t, out],
      [x0, t, back],
      [x1, y, out],
      [x1, y, back],
      [x1, t, back],
      [x1, t, out],
    );
    floor.push([x0, t, out], [x1, t, out], [x1, t, back], [x0, t, back]);
    below.push([x0, y, back], [x1, y, back], [x1, y, out], [x0, y, out]);
    const h = t + rail;
    for (const [a, p, b, q] of [
      [x0 + 0.05, out - 0.06, x1 - 0.05, out - 0.06],
      [x0 + 0.05, back, x0 + 0.05, out - 0.06],
      [x1 - 0.05, out - 0.06, x1 - 0.05, back],
    ])
      pane(
        m,
        [
          [a, t, p],
          [b, t, q],
          [b, h, q],
          [a, h, p],
        ],
        { hex: railHex, body: 0.38 },
      );
  }
  faces(m, front, edge ?? skin);
  faces(m, floor, under);
  faces(m, below, under);
  near(m, () => {
    for (const y of ys.slice(0, 5))
      rod(
        m,
        [
          [x0 + 0.05, y + high + rail, back],
          [x0 + 0.05, y + high + rail, out - 0.06],
          [x1 - 0.05, y + high + rail, out - 0.06],
          [x1 - 0.05, y + high + rail, back],
        ],
        0.026,
        metal("#c4c7c7", 0.06),
        4,
      );
  });
}

/**
 * A front of `n` floors from `foot` up, its bays stretched to the length of the wall.
 * `skip` leaves trays out where the wall is flat: floor and number of the bay.
 */
export function bays(
  f: Front,
  list: Bay[],
  foot: number,
  n: number,
  look: TowerLook,
  skip: (floor: number, bay: number) => boolean = () => false,
) {
  const { skin, hex, glass, storey, panes = 2, band = 0.16 } = look;
  const inside = look.inside ?? glass;
  const long = list.reduce((s, [, w]) => s + w, 0);
  const top = foot + n * storey;
  let x = 0;
  for (const [i, [kind, w]] of list.entries()) {
    const [a, b] = [x, x + (w * f.wide) / long];
    x = b;
    const wide = b - a;
    if (kind === "hole") continue;
    if (kind === "pier") {
      f.wall([a, foot, b, top], skin);
      continue;
    }
    if (kind === "slim") {
      cells(f, [a, b], foot + band * storey, n, {
        storey,
        open: [wide * 0.28, storey * (1 - band)],
        wall: hex,
        glass,
        deep: 0.12,
        across: 2,
      });
      continue;
    }
    if (kind === "glass") {
      f.wall(
        [a, foot, b, top],
        facade(hex, glass, {
          pane: wide / panes,
          storey,
          band,
          pier: 0.05,
          depth: 0.1,
        }),
        [],
        -0.02,
        [a, foot],
      );
      continue;
    }
    // Open bays: doors behind a deep recess, a tray before them on most floors.
    cells(f, [a, b], foot + 0.12 * storey, n, {
      storey,
      open:
        kind === "open"
          ? [wide * 0.92, storey * 0.84]
          : [wide * 0.6, storey * 0.7],
      wall: hex,
      glass: inside,
      deep: kind === "open" ? 1.5 : 0.3,
    });
    if (kind === "open") continue;
    trays(
      f,
      [a + 0.1, b - 0.1],
      Array.from({ length: n }, (_, k) => k)
        .filter((k) => !skip(k, i))
        .map((k) => foot + k * storey - 0.12),
      look,
    );
  }
  return [foot, top] as Point;
}
