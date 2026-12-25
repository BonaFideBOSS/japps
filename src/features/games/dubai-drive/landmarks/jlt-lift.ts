// The lift houses beside the stairs of Jumeirah Lakes Towers: a shaft of dark
// blue glass from the walk up through the deck, on top a head of cobalt panels
// with the three yellow letters. Photographs of Clusters M and J, December 2026.
import { DECK } from "../decks";
import { facade, type Model, metal, paint, type Vec } from "./coat";

const HEAD = paint("#2c3192", 0.35);
const SEAM = paint("#1d2169", 0.2);
const LETTER = paint("#ecd91f", 0.6);
const FRAME = metal("#2f3740");
const SLAB = paint("#b9b5aa");
const GLASS = facade("#26303a", "#16456a", {
  pane: 1.2,
  storey: 2.3,
  band: 0.03,
  pier: 0.05,
  depth: 0.04,
});
const DOOR = metal("#8d9499");

const WIDE = 2.5;
/** Where the glass ends and how high the head is, over the paving of the deck. */
const [TOP, HIGH] = [2.35, 1.7];

/**
 * `at` is the middle at the height of the deck's paving; the letters look along
 * `turn` and to both sides of it.
 */
export function liftHouse(m: Model, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    const half = WIDE / 2;
    m.box([0, -DECK - 0.4, 0], [WIDE + 0.3, 0.55, WIDE + 0.3], SLAB);
    m.box([0, -DECK, 0], [WIDE, DECK + TOP, WIDE], GLASS);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        m.box([a * half, -DECK, b * half], [0.09, DECK + TOP, 0.09], FRAME);
    m.box([0, TOP, 0], [WIDE + 0.12, HIGH, WIDE + 0.12], HEAD);
    const was = m.fine;
    m.fine = true;
    // Panels of the head, doors on the deck and at the walk.
    for (const s of [0, 1, 2, 3])
      m.at(0, 0, 0, (s * Math.PI) / 2, () => {
        const d = half + 0.066;
        m.box([0, TOP, d], [0.025, HIGH, 0.012], SEAM);
        m.box([0, TOP + HIGH / 2, d], [WIDE + 0.12, 0.025, 0.012], SEAM);
        if (s % 2) return;
        for (const low of [-DECK + 0.16, 0.02]) {
          m.box([0, low, half + 0.015], [1.15, 2.1, 0.03], FRAME);
          for (const e of [-1, 1])
            m.box([e * 0.26, low + 0.04, half + 0.034], [0.5, 2, 0.02], DOOR);
        }
      });
    m.fine = was;
    // J, L and T of plain bars on all four sides.
    const bar = (u: number, v: number, w: number, h: number, s: number) =>
      m.at(0, 0, 0, (s * Math.PI) / 2, () =>
        m.box([u, TOP + v, half + 0.085], [w, h, 0.03], LETTER),
      );
    for (const s of [0, 1, 3]) {
      bar(-0.5, 0.62, 0.17, 0.55, s);
      bar(-0.68, 0.62, 0.22, 0.17, s);
      bar(-0.2, 0.62, 0.17, 0.55, s);
      bar(0, 0.62, 0.26, 0.17, s);
      bar(0.42, 1, 0.62, 0.17, s);
      bar(0.42, 0.62, 0.17, 0.4, s);
    }
  });
}
