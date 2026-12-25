// The southern tip of Dubai Marina: Studio One. KG Tower, Marina First, Panoramic
// and the hotels are in kg-corner.ts, Al Husn and Pearl Marina in seba.ts.
import { finned, paint } from "./coat";
import {
  blank,
  CLEAR,
  curtain,
  frame,
  House,
  loggia,
  windows,
} from "./marina-east-kit";
import { PLANS } from "./marina-east-plans";
import type { Place } from "./marina-west-kit";

/**
 * Studio One: a white frame, blue glass corners and three stacks of balconies
 * on the narrow fronts; the side to the DEC Towers is mostly blank. Walls:
 * 0 First Collection, 1 Sheikh Zayed Road, 2 DEC Towers, 3 Al Seba Street.
 */
function studioOne(p: Place) {
  const white = "#e6e5e1";
  const skin = paint(white, 0.14);
  const F = 3.25;
  const slab = { out: 1.3, edge: skin, rail: CLEAR };
  const h = new House(p, PLANS.studioOne, F, skin, {
    p: { look: blank(white) },
    g: { look: windows(white, "#1f4f8e", 1.6, 0.2, 0.08) },
    b: { look: loggia(white, { band: 0.1 }), slab },
    w: { look: windows(white, "#2b4a6e", 3.4, 0.36, 0.5) },
    r: { look: loggia(white, { band: 0.12 }), rail: CLEAR },
  });
  const foot = 6;
  const top = foot + F * 30;
  h.body(0, foot, curtain("#8a8d8f", "#3b4a55", { pane: 2.4 })(20, 3));
  h.walls(
    [
      "p1 w3 r4 w3 r4 w3 r4 w3 r4 w3 p1",
      "p1 g3 b4 b4 b4 g3 p1",
      "p5 b20 g4 p13",
      "p1 g3 b4 b4 b4 g3 p1",
    ],
    foot,
    top,
  );
  for (const k of [1, 3])
    h.on(k, (m, l) => {
      frame(m, [-l / 2, l / 2], [foot, top + 5.5], 1.1, 1.7, skin, -0.4);
      m.box(
        [0, top, 0],
        [l - 2, 4, 0.3],
        finned("#c9cbcb", "#55585a", 2.4, 0.5),
      );
      // White fins part the three stacks.
      for (const x of [-0.1, 0.1])
        m.box([x * l, foot, 0.8], [0.5, top - foot, 1.6], skin);
    });
  for (const k of [0, 2])
    h.on(k, (m, l) => m.box([0, top - 1, -0.3], [l, 6.5, 0.6], skin));
}

export function tip(p: Place) {
  studioOne(p);
}
