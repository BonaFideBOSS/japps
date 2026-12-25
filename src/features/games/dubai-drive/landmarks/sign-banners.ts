// Cloth and boards with print: banners, flags, boardings, named parasols, and
// letters that stand on a plinth.
import { type Model, metal, paint, stone, type Vec } from "./coat";
import type { Point } from "./kit";
import {
  BLACK,
  type LetterLook,
  letters,
  picture,
  type Row,
  rows,
  shape,
  WHITE,
  widthOf,
} from "./sign-letters";
import type { Font } from "./sign-shapes";
import { pool, shade } from "./street-core";
import { flapAt, type ParasolLook, parasol } from "./street-parasols";
import { block, curve, rod } from "./street-shapes";

/** A banner on a lamp post: `at` is its middle, `gap` metres from the post at x = 0. */
export function banner(
  m: Model,
  at: Vec,
  turn = 0,
  {
    w = 0.75,
    h = 2.4,
    color = "#101113",
    gap = 0.12,
    side = 1 as 1 | -1,
    rows: list = [] as Row[],
    up = "",
    ink = WHITE,
    art = 0,
    colors = ["#0f3a5a", "#d8b060"] as [string, string],
  } = {},
) {
  const arm = metal("#9a9ea0");
  m.at(...at, turn, () => {
    const x = side * (gap + w / 2);
    for (const y of [-h / 2 - 0.02, h / 2])
      rod(m, [0, y + 0.01, 0, side * (gap + w), y + 0.01, 0], 0.013, arm, 4);
    m.box([x, -h / 2, 0], [w, h, 0.012], paint(color, 0.2));
    for (const [z, a] of [
      [0.006, 0],
      [-0.006, Math.PI],
    ]) {
      if (art)
        picture(m, [x, 0, z], a, {
          w: w - 0.02,
          h: h - 0.02,
          seed: art,
          colors,
          glow: 0.12,
        });
      if (up)
        letters(m, up, [x, 0, z], a, {
          high: w * 0.42,
          up: 1,
          color: ink,
          layer: 1,
          wide: Math.min(widthOf(up, { high: w * 0.42 }), h * 0.86),
        });
      if (list.length) rows(m, [x, 0, z], a, [w, h], list);
    }
  });
}

/** Advertising flag on a bent pole, 3 to 4.5 m high. */
export function featherFlag(
  m: Model,
  at: Vec,
  turn = 0,
  { high = 3.4, color = "#d8b61e", words = "", ink = BLACK } = {},
) {
  const w = 0.62;
  m.at(...at, turn, () => {
    const pole: Vec[] = [
      [0, 0, 0],
      [0, high * 0.72, 0],
      [0.12, high * 0.92, 0],
      [0.42, high, 0],
      [0.62, high * 0.955, 0],
    ];
    rod(m, curve(pole, 2), 0.014, metal("#b9bcbe"), 4);
    block(m, [0, 0, 0], [0.42, 0.05, 0.42], paint("#2a2b2d"));
    m.sheet(
      2,
      6,
      (u, v) => {
        const y = high * (0.22 + 0.77 * v);
        // Its free edge is cut round and hangs under the end of the pole.
        const from = v < 0.68 ? 0.015 : 0.015 + ((v - 0.68) / 0.32) ** 2 * 0.36;
        const to =
          v > 0.9
            ? w * (1 - ((v - 0.9) / 0.1) ** 2 * 0.12)
            : w * (v < 0.1 ? 0.7 + v * 3 : 1);
        return [from + (to - from) * u, y, Math.sin(u * 3 + v * 7) * 0.03 * u];
      },
      paint(color, 0.2),
    );
    for (const [z, a] of [
      [0.035, 0],
      [-0.035, Math.PI],
    ])
      if (words)
        letters(m, words, [w * 0.52, high * 0.56, z], a, {
          high: 0.24,
          up: 1,
          font: "bold",
          color: ink,
          wide: Math.min(
            widthOf(words, { high: 0.24, font: "bold" }),
            high * 0.55,
          ),
        });
    shade(m, [0, 0, 0], 0.42, 0.42);
  });
}

/**
 * Prints the boarding of a building site: `panels` come from `hoarding`. Words
 * repeat every `every` panels, pictures lie between them.
 */
export function printHoarding(
  m: Model,
  panels: { a: Point; turn: number; long: number }[],
  {
    y = 0,
    high = 2.4,
    color = "#0f2f4a",
    every = 4,
    rows: list = [] as Row[],
    art = true,
    colors = ["#123a5c", "#d9a85a"] as [string, string],
  } = {},
) {
  panels.forEach(({ a, turn, long }, i) => {
    const k = i % every;
    m.at(a[0], y, a[1], turn, () => {
      const at: Vec = [long / 2, high / 2 + 0.03, 0.004];
      if (art && k >= every / 2)
        picture(m, at, 0, {
          w: long - 0.02,
          h: high - 0.1,
          seed: 1 + ((i * 7) % 6) + 0.31 * (i % 5),
          colors,
          glow: 0.06,
        });
      else
        shape(m, "square", at, 0, {
          size: long - 0.02,
          tall: high - 0.1,
          color,
        });
      if (k === 0 && list.length)
        rows(
          m,
          [long / 2, high / 2, 0.006],
          0,
          [long * 0.94, high * 0.8],
          list,
        );
    });
  });
}

/** A parasol with words on the strips at its edge, on all four sides. */
export function namedParasol(
  m: Model,
  at: Vec,
  turn: number,
  look: ParasolLook,
  words: string,
  ink = WHITE,
) {
  parasol(m, at, turn, look);
  if (look.closed) return;
  const { wide = 3, flap = 0.2 } = look;
  m.at(...at, turn, () => {
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      const out = (wide / 2) * 1.006;
      letters(
        m,
        words,
        [Math.sin(a) * out, flapAt(look), Math.cos(a) * out],
        a,
        {
          high: flap * 0.52,
          color: ink,
          font: "bold",
          wide: Math.min(
            widthOf(words, { high: flap * 0.52, font: "bold" }),
            wide * 0.8,
          ),
          free: false,
        },
      );
    }
  });
}

/** Letters that stand on the ground on a plinth, such as names one takes pictures of. */
export function standingLetters(
  m: Model,
  words: string,
  at: Vec,
  turn = 0,
  {
    high = 1.6,
    deep = 0.4,
    plinth = 0.12,
    color = "#f1f0ec",
    side = "#e2e0da",
    light = "none" as LetterLook["light"],
    font = "slab" as Font,
    base = "#2a2b2d",
  } = {},
) {
  m.at(...at, turn, () => {
    const [w] = letters(m, words, [0, plinth + high / 2, -deep / 2], 0, {
      high,
      deep: Math.max(deep, 0.21),
      color,
      side,
      light,
      font,
    });
    if (plinth)
      block(m, [0, 0, 0], [w + 0.3, plinth, deep + 0.3], stone(base, 0.2), {
        r: 0.01,
      });
    shade(m, [0, 0, 0], w + 0.3, deep + 0.3, 0, { dark: 0.55, rim: 0.25 });
    if (light === "front") pool(m, [0, 0, deep], w + 3, color, 0.4);
  });
}
