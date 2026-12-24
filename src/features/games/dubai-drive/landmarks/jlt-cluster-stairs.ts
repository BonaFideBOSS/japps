// The round stairs from the decks of Jumeirah Lakes Towers down to the lake: a
// white spiral with dark rails in the corner beside each car park at the back.
import { DECK } from "../decks";
import { type Model, metal, paint, stone } from "./coat";
import type { Point } from "./kit";

const WHITE = paint("#e6e2da", 0.1);
const TREAD = stone("#a9a6a1");
const RAIL = metal("#50565b");
const DRUM = paint("#cfcac0", 0.08);

/** `turn` is the direction, seen from the stairs, in which the deck lies. */
export function roundStair(m: Model, [x, z]: Point, turn: number) {
  const steps = 26;
  const sweep = Math.PI * 1.45;
  const [near, far] = [1.15, 3.35];
  const spot = (r: number, a: number): Point => [
    x + Math.sin(a) * r,
    z + Math.cos(a) * r,
  ];
  const angle = (i: number) => turn - 0.25 + (sweep * i) / steps;
  const level = (i: number) => 0.12 - ((i + 1) * (DECK + 0.05)) / steps;
  m.bar(
    [
      [x, -DECK - 1.5, z],
      [x, 0.9, z],
    ],
    near - 0.1,
    DRUM,
    12,
  );
  // Landing between the rim of the deck and the first step.
  const [a, b] = [angle(0) - 0.62, angle(0)];
  m.solid(
    [spot(near, a), spot(far + 1.6, a), spot(far + 1.6, b), spot(near, b)],
    -0.45,
    0.12,
    WHITE,
    TREAD,
  );
  for (let i = 0; i < steps; i++) {
    const y = level(i);
    m.solid(
      [
        spot(near, angle(i)),
        spot(far, angle(i)),
        spot(far, angle(i + 1)),
        spot(near, angle(i + 1)),
      ],
      Math.max(y - 0.42, -DECK - 1),
      y,
      WHITE,
      TREAD,
    );
  }
  m.fine = true;
  for (const [h, r] of [
    [1.02, 0.035],
    [0.72, 0.015],
    [0.42, 0.015],
  ])
    m.bar(
      Array.from({ length: 14 }, (_, k) => {
        const i = (k / 13) * steps;
        const [u, v] = spot(far - 0.06, angle(i));
        return [u, level(i - 1) + h, v] as [number, number, number];
      }),
      r,
      RAIL,
      5,
    );
  for (let i = 0; i <= steps; i += 3) {
    const [u, v] = spot(far - 0.06, angle(i));
    m.bar(
      [
        [u, level(i - 1) - 0.2, v],
        [u, level(i - 1) + 1.02, v],
      ],
      0.03,
      RAIL,
      4,
    );
  }
  m.fine = false;
}
