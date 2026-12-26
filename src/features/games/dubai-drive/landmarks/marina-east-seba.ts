// The substation between Al Seba Street and the ramps; the houses are in seba.ts.
import { paint } from "./coat";
import { House } from "./marina-east-kit";
import { PLANS } from "./marina-east-plans";
import type { Place } from "./marina-west-kit";

/** Substation: sand walls with panels, low blocks behind a garden wall. */
function substation(p: Place) {
  const sand = paint("#dcc9a2", 0.12);
  const h = new House(p, PLANS.substation, 4, sand);
  h.body(0, 9.6, sand).belt(9.1, 9.9, 0.4).belt(6.2, 6.5, 0.15);
  h.on(1, (m) => {
    m.box([-6, 0, -8], [12, 13.4, 12], sand);
    m.box([-6, 13.2, -8], [13, 0.8, 13], sand);
    m.box([9, 0, -14], [16, 11.6, 20], sand);
  });
  const lattice = paint("#c79f66", 0.12);
  for (const k of [1, 2, 5, 6])
    h.on(k, (m, l) => {
      for (let x = -l / 2 + 4; x < l / 2 - 2; x += 7)
        m.box([x, 6.9, 0.05], [2.2, 1.5, 0.12], lattice);
    });
}

export function seba(p: Place) {
  substation(p);
}
