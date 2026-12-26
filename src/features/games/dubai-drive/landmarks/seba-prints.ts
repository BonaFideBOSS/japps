// Foils and boards on the shops of Al Seba Street: food, bottles, hair and plates as
// plain shapes in the colours of the prints, words exactly as they stand there.
import { lamp, paint } from "./coat";
import type { Point } from "./kit";
import type { Front, Rect } from "./seba-walls";
import { ROOMS, type Room, roomPane, type Trade } from "./shop-front";
import { dice, near } from "./street-shapes";
import { type LetterLook, letters, picture, shape } from "./street-signs";

/** What a foil shows: colour, number, width and height of its patches in metres. */
export type Patch = [hex: string, count: number, w: number, h: number];

/**
 * A printed foil on the glass, `z` metres before the wall: a field of one colour
 * with patches strewn over a part of it.
 */
export function foil(
  f: Front,
  [x0, y0, x1, y1]: Rect,
  hex: string,
  {
    patches = [],
    over = [0, 1],
    seed = 1,
    z = 0.02,
    glow = 0.06,
  }: {
    patches?: Patch[];
    /** The part of the width that the patches cover. */
    over?: Point;
    seed?: number;
    z?: number;
    glow?: number;
  } = {},
) {
  const { m } = f;
  const [w, h] = [x1 - x0, y1 - y0];
  f.wall([x0, y0, x1, y1], paint(hex, glow), [], z);
  near(m, () => {
    let k = 0;
    for (const [color, count, a, b] of patches)
      for (let i = 0; i < count; i++) {
        const [r, s, t] = [
          dice(seed, k * 3),
          dice(seed, k * 3 + 1),
          dice(seed, k * 3 + 2),
        ];
        const [pw, ph] = [a * (0.75 + t * 0.5), b * (0.75 + r * 0.5)];
        const from = x0 + over[0] * w + pw / 2;
        const long = (over[1] - over[0]) * w - pw;
        if (long < 0 || h < ph) continue;
        shape(
          m,
          "disc",
          [from + long * r, y0 + ph / 2 + (h - ph) * s, z + 0.004 + k * 0.0004],
          0,
          { size: pw, tall: ph, color, layer: Math.min(k % 5, 4) },
        );
        k++;
      }
  });
}

/** Lines of words with their left end, or their middle, at x. */
export function lines(
  f: Front,
  x: number,
  y: number,
  z: number,
  list: [words: string, high: number, look?: LetterLook][],
  step = 1.5,
) {
  let at = y;
  for (const [words, high, look] of list) {
    letters(f.m, words, [x, at - high / 2, z], 0, {
      high,
      color: "#f4f2ea",
      layer: 5,
      ...look,
    });
    at -= high * step;
  }
}

/** Board lit from inside, as over shops: a flat box with its words on it. */
export function lightBox(
  f: Front,
  [x0, y0, x1, y1]: Rect,
  hex: string,
  deep = 0.18,
  strong = 0.35,
) {
  return f.box([x0, y0, x1, y1], [0, deep], lamp(hex, strong));
}

/** Blade that stands out from the wall and reads from both sides. */
export function blade(
  f: Front,
  x: number,
  [y0, y1]: Point,
  wide: number,
  hex: string,
  draw: (
    at: (u: number, v: number) => [number, number, number],
    turn: number,
  ) => void,
  gap = 0.12,
) {
  const { m } = f;
  m.box([x, y0, gap + wide / 2], [0.14, y1 - y0, wide], lamp(hex, 0.35));
  m.box([x, y1 - 0.2, gap / 2], [0.05, 0.05, gap], paint("#8d8f90"));
  m.box([x, y0 + 0.15, gap / 2], [0.05, 0.05, gap], paint("#8d8f90"));
  // u runs over the width from left to right for whoever reads that side.
  draw((u, v) => [x + 0.075, y0 + v, gap + wide - u], Math.PI / 2);
  draw((u, v) => [x - 0.075, y0 + v, gap + u], -Math.PI / 2);
}

/** Two soft pictures side by side, such as screens over a door. */
export function screens(
  f: Front,
  r: Rect,
  colors: [string, string],
  n = 2,
  z = 0.03,
) {
  const [x0, y0, x1, y1] = r;
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++)
    picture(f.m, [x0 + w * (i + 0.5), (y0 + y1) / 2, z], 0, {
      w: w - 0.04,
      h: y1 - y0,
      seed: 7 + i * 6,
      colors,
      glow: 0.9,
    });
}

/**
 * The room behind a pane that fills a part of the wall. A room counts its metres from
 * its own left foot, so the pane is placed there and not along the wall.
 */
export function room(
  f: Front,
  [x0, y0, x1, y1]: Rect,
  trade: Trade,
  { seed = 1, z = -0.08, late = 1 } = {},
) {
  const [w, h] = [x1 - x0, y1 - y0];
  f.m.at(x0, y0, 0, 0, () =>
    roomPane(
      f.m,
      [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ],
      { room: ROOMS[trade] as Room, wide: w, high: h, seed, late, z },
    ),
  );
}
