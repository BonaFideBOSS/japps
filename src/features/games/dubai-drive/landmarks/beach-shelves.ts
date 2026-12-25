import { glass } from "./beach-fronts";
import { guard, rust, travertine } from "./beach-kit";
import { washed } from "./blue-skin";
import { type Finish, lamp, paint, panels } from "./coat";
import { type Stage, spread } from "./jbr-stage";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { planter } from "./street-green";
import type { Street } from "./street-kit";
import { letters } from "./street-signs";

export const band = washed("#d3c8b6", "#ffe0ae", 1, {
  at: 5.7,
  fall: 2,
  w: 2.4,
  h: 1.1,
});

export const golden = "#e9c06a";

/** Polished steel in lapped upright shingles that mirrors every light. */
export const shingles = panels("#8f9499", 0.32, 1.2, 0.04, 0.3);

export const petrol = "#0f7f86";

/** Pale band that carries the terrace upstairs, a line of light below it. */
export function shelf(
  m: Street,
  [x0, x1]: Point,
  { y = 4.6, high = 1.1, out = 0.9, rail = true } = {},
) {
  m.box([(x0 + x1) / 2, y, out / 2 - 1.2], [x1 - x0, high, out + 2.4], band);
  m.box(
    [(x0 + x1) / 2, y - 0.04, out - 0.25],
    [x1 - x0 - 0.4, 0.04, 0.12],
    lamp("#ffdba0", 0.9),
  );
  if (rail) guard(m, x0 + 0.1, x1 - 0.1, y + high, out - 0.25);
}

/** Dark piers on the ground floor. */
export function piers(
  m: Street,
  xs: number[],
  h: number,
  look: Finish,
  w = 0.9,
) {
  for (const x of xs) m.box([x, 0, 0.3], [w, h, 0.7], look);
}

/** Tall posts and level slats before a front of the plaza, awnings over doors. */
export function plazaFront(
  s: Stage,
  a: Point,
  b: Point,
  {
    names = [] as { x: number; words: string; high?: number }[],
    awnings = [] as { x: number; rows: string[] }[],
    seed = 1,
    top = 9.8,
  } = {},
) {
  const { m } = s;
  s.on(a, b, (l) => {
    const n = Math.max(Math.round(l / 5.4), 1);
    m.box([l / 2, 0, -0.6], [l, top - 0.3, 1.1], travertine);
    for (let i = 0; i < n; i++) {
      const [x0, x1] = [(l * i) / n, (l * (i + 1)) / n];
      glass(m, [x0 + 0.7, x1 - 0.7], 4.6, {
        doors: i % 2 ? [1] : [],
        bay: 1.3,
        seed: seed + i,
        room: { tone: 0.15 },
      });
      panel(m, x0 + 0.9, x1 - 0.9, 5.5, top - 0.8, 0.03, paint("#5e4a34", 0.6));
    }
    for (let i = 0; i <= n; i++)
      m.box([(l * i) / n, 0, 1.5], [0.35, top, 0.7], paint("#a89a84", 0.4));
    const count = Math.floor((top - 5.6) / 0.27);
    for (let i = 0; i < count; i++)
      m.box([l / 2, 5.6 + i * 0.27, 1.4], [l, 0.13, 0.08], rust);
    m.box([l / 2, top - 0.05, 0.6], [l + 0.4, 0.2, 2.4], paint("#a89a84", 0.3));
    for (const { x, words, high = 0.5 } of names)
      letters(m, words, [x, 7.1, 1.5], 0, {
        high,
        color: "#fdf6e4",
        light: "front",
        deep: 0.05,
        free: true,
      });
    for (const { x, rows } of awnings) {
      m.run(
        [
          [x - 1.3, 3, 0.2],
          [x + 1.3, 3, 0.2],
        ],
        [
          [0, 2.3],
          [-1.7, 0.3],
          [-1.7, 0],
          [-1.62, 0],
          [-1.62, 0.28],
          [0, 2.2],
        ],
        paint("#1c1c1d", 0.25),
      );
      m.at(x, 4.1, 1.18, 0, () =>
        m.at(0, 0, 0, 0, () =>
          rows.forEach((words, i) => {
            letters(m, words, [0, 0.05 - i * 0.32, i * 0.26], 0, {
              high: i ? 0.13 : 0.24,
              color: "#efeae0",
              off: 0.12,
            });
          }),
        ),
      );
    }
    for (const x of spread(1.6, l - 1.6, n * 2))
      planter(m, [x, 0, 2.5], 0, {
        long: 1.2,
        deep: 0.6,
        high: 0.6,
        color: "#77787a",
        made: "stone",
        hedge: 0.45,
        seed: Math.round(x * 3),
      });
  });
}
