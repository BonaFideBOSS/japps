// The sides of Marina Pearl that look to the junction: the rear with its balconies,
// two of them running round the corner, and the low storey at the northern end with
// its terrace, after photographs from the street, December 2026. What a neighbour
// hides of the rear repeats the bay one sees (a guess).
import { paint, weave } from "./coat";
import type { Point } from "./kit";
import { chest, count, Faces, glassRail, on, type Street } from "./nasaq-kit";
import {
  balcony,
  DEEP,
  EAVES,
  F,
  FIRST,
  FLOORS,
  GREY,
  LACE,
  RAIL,
  SAND,
  TUBE,
  windowWall,
} from "./nasaq-pearl-kit";
import { rod } from "./street-shapes";

/** Lattice of the terrace: darker, for it is seen from across the junction. */
const FIELD = weave("#b9ab88", "#5d5442", 0.14);

/** Where the low storey ends in the north: its corners, front first. */
const NORTH: Point[] = [
  [-37.6, 0.05],
  [-37.6, -14],
  [-30.6, -DEEP - 0.05],
];

/** Side away from the street: balconies with dark glass, grey strips between them. */
export function rear(m: Street) {
  const bay = 61.2 / 7;
  m.at(30.6, 0, -DEEP, Math.PI, () => {
    const [grey, wall] = [new Faces(), new Faces()];
    for (const i of count(0, 6)) {
      const x = 61.2 - i * bay;
      grey.quad(
        [x - bay + 0.1, FIRST, 0.06],
        [x - bay + 1, FIRST, 0.06],
        [x - bay + 1, EAVES, 0.06],
        [x - bay + 0.1, EAVES, 0.06],
      );
      for (const k of count(0, FLOORS - 1)) {
        const y = FIRST + F * k;
        windowWall(m, [x - 6.7, x - 1.9], y, 0.04, 6);
        m.box([x - bay + 0.55, y + 0.3, 0.05], [0.5, 1, 0.06], LACE);
        if (!i && k > 2) continue;
        const [a, b] = [x - 7.55, x - 1.25];
        balcony(
          m,
          [
            [a, 0],
            [a, 1.35],
            [b, 1.35],
            [b, 0],
          ],
          y,
          SAND,
        );
        // Their right end is solid up to the rail.
        chest(m, [b - 0.75, b + 0.01], [y, y + 1.72], [1.22, 1.37], SAND);
      }
    }
    grey.into(m, GREY);
    wall.into(m, SAND);
  });
  // Round the northern corner the two upper balconies are one with those of the end.
  const [x, z, r] = [-30.6, -DEEP, 1.35];
  const round = count(0, 6).map((i): Point => {
    const t = (i / 6) * (Math.PI / 2);
    return [
      x + 0.6 - (r + 0.6) * Math.sin(t),
      z + 0.6 - (r + 0.6) * Math.cos(t),
    ];
  });
  for (const k of [3, 4])
    balcony(
      m,
      [
        [x + 7.55, z],
        [x + 7.55, z - r],
        ...round,
        [x - r, z + 8.7],
        [x, z + 8.7],
      ],
      FIRST + F * k,
      SAND,
    );
}

/** Low storey at the northern end: a terrace on walls with fields of lattice. */
export function terrace(m: Street) {
  const [a, b, c] = NORTH;
  const f = new Faces();
  // Seen from outside its walls run from the house to the street.
  f.band([c, b, a, [-30.3, 0.05]], -1.2, FIRST + 0.95);
  f.quad(
    [a[0], FIRST, a[1]],
    [-30.5, FIRST, 0.05],
    [c[0], FIRST, c[1]],
    [b[0], FIRST, b[1]],
  );
  f.into(m, SAND);
  glassRail(m, [c, b, a], FIRST + 0.92, {
    high: 0.95,
    tone: { hex: "#5f5a4a", body: 0.72 },
    rail: RAIL,
  });
  for (const [p, q, n] of [
    [c, b, 3],
    [b, a, 4],
  ] as [Point, Point, number][])
    on(m, p, q, 0, (w) => {
      const step = (w - 0.3) / n;
      for (const i of count(0, n - 1))
        m.box(
          [0.15 + (i + 0.5) * step, 1.35, 0.02],
          [step - 0.35, 2.35, 0.06],
          FIELD,
        );
    });
  m.box([b[0], FIRST, b[1]], [0.45, 1.95, 0.45], SAND);
  // Shades of white cloth on bent tubes for the cars in the yard.
  for (const i of [0, 1])
    m.at(-27 + i * 7.4, 0, -DEEP - 5.4, 0.35, () => {
      for (const u of [-2.9, 2.9])
        rod(m, [u, 0, 2, u, 3.6, 2, u * 0.9, 4.1, 0.6], 0.07, TUBE, 5);
      const cloth = new Faces();
      for (const j of count(0, 7)) {
        const h = (v: number) => 2.45 + 0.85 * Math.sin((v / 8) * Math.PI);
        const [p, q] = [-2.8 + j * 0.7, -2.8 + (j + 1) * 0.7];
        cloth.quad(
          [p, h(j), 1.8],
          [q, h(j + 1), 1.8],
          [q, h(j + 1) + 0.15, -2.6],
          [p, h(j) + 0.15, -2.6],
        );
        cloth.quad(
          [q, h(j + 1) - 0.02, 1.8],
          [p, h(j) - 0.02, 1.8],
          [p, h(j) + 0.13, -2.6],
          [q, h(j + 1) + 0.13, -2.6],
        );
      }
      cloth.into(m, paint("#d9d7cf", 0.1));
    });
}
