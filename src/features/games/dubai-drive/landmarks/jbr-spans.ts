// Two footbridges of sand-coloured stone over The Walk between the plazas of
// Bahar and the hotels at the beach. The map does not know them; their places
// and sizes are read off a walk below them in December.
import { facade, lamp, Model, paint, type Vec } from "./coat";
import { DECK, PLAN, plate } from "./jbr-kit";
import type { Point } from "./kit";
import { boards, dress } from "./marina-walk-skin";

/** Where they cross the middle of the street, and how far the plaza is. */
const SPANS: { at: Point; plaza: number; sea: number }[] = [
  { at: [-505, -57.5], plaza: -22, sea: 10 },
  { at: [-432, -144.5], plaza: -26.4, sea: 11 },
];
/** Lays local x from the plaza towards the sea. */
const TURN = 2.443;

function span({ plaza, sea }: (typeof SPANS)[number]) {
  const m = new Model(320);
  const sand = paint("#dccbb0", 0.5);
  const trim = paint("#cbb08e", 0.5);
  const half = 3.2;
  const mid = (plaza + sea) / 2;
  const long = sea - plaza;
  m.box([mid, DECK - 1.35, 0], [long, 1.3, half * 2], sand);
  m.box(
    [mid, DECK - 1.38, 0],
    [long, 0.04, half * 2 - 0.6],
    boards("#a58f76", 0.5, "#7d6a55"),
  );
  m.box(
    [mid, DECK - 0.05, 0],
    [long, 0.06, half * 2 - 0.5],
    paint("#b9ab95", 0.2),
  );
  const rail = facade("#e4d6be", "#a3927a", {
    pane: 0.4,
    storey: 0.95,
    band: 0.12,
    pier: 0.5,
    depth: 0.2,
  });
  for (const s of [-1, 1]) {
    const z = s * half;
    m.box([mid, DECK - 0.2, z], [long, 0.3, 0.5], trim);
    m.box([mid, DECK - 1.4, z], [long, 0.22, 0.4], trim);
    for (const e of [-0.07, 0.07])
      m.sheet(
        1,
        1,
        (u, v): Vec => [plaza + long * u, DECK + 0.1 + v * 0.95, z + e],
        rail,
      );
    m.box([mid, DECK + 1.05, z], [long, 0.16, 0.36], sand);
    for (let x = plaza + 0.4; x <= sea; x += (long - 0.8) / 6)
      m.box([x, DECK + 0.1, z], [0.5, 1.2, 0.46], sand);
    // Lanterns of black iron on the pillars.
    m.fine = true;
    for (const x of [
      plaza + 0.4 + (long - 0.8) / 6,
      sea - 0.4 - (long - 0.8) / 6,
    ]) {
      m.box([x, DECK + 1.3, z], [0.07, 0.8, 0.07], paint("#1f1f20"));
      m.box([x, DECK + 2.05, z], [0.32, 0.42, 0.32], lamp("#ffcf8a", 1));
    }
    m.fine = false;
  }
  // A square tower with pointed arches carries the end at the sea.
  m.box([sea + 2.4, -0.4, 0], [5.6, 10.6, 7], sand);
  m.box([sea + 2.4, 10.2, 0], [6.4, 0.45, 7.8], trim);
  m.box([sea + 2.4, 10.65, 0], [5, 0.5, 6.4], sand);
  const dark = paint("#4a4036", 0.15);
  for (let k = 0; k < 4; k++)
    m.at(sea + 2.4, 0, 0, (k * Math.PI) / 2, () => {
      const out = k % 2 ? 2.83 : 3.53;
      plate(m, 0, 3.3, [0, 2.6, 1.9], out, trim);
      plate(m, 0, 2.7, [0, 2.5, 1.6], out + 0.03, dark);
      for (const x of [-1.2, 0, 1.2])
        plate(m, x, 0.75, [7.6, 9, 0.5], out + 0.02, dark);
    });
  const group = dress(m.build());
  group.rotation.y = TURN;
  return group;
}

export const WALK_SPANS = SPANS.map((q) => ({
  name: "Crossing over The Walk",
  at: [q.at[0] + PLAN[0], q.at[1] + PLAN[1]] as Point,
  build: () => span(q),
}));
