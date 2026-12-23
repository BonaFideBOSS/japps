// Stops of the Palm monorail: a glazed platform hall under a white vault, on a
// stone base with the stairs.

import {
  facade,
  finned,
  lamp,
  Model,
  metal,
  paint,
  rect,
  stone,
  type Vec,
} from "../landmarks/coat";
import type { MetroStation } from "./data";

const STONE = stone("#cbb793", 0.4);
const LID = paint("#d6d2c8", 0.3);
const ROOF = metal("#e3e6e6", 0.4);
const GLASS = finned("#dfe2e2", "#2a4048", 2.6, 1.6);
const STEEL = metal("#cfd3d4", 0.3);
const LIGHT = lamp("#fff0d2", 1);
const DOORS = facade("#cbb793", "#3d4d56", {
  pane: 2.4,
  storey: 3.8,
  band: 0.12,
  pier: 0.06,
  depth: 0.2,
});

export function monorailStation(site: MetroStation) {
  const [x, z, y, ground, turn] = site.at;
  const [length, width] = site.size ?? [56, 17];
  const rail = y - ground;
  const m = new Model(900);
  const deck = rail - 0.35;
  m.solid(rect(length * 0.7, width * 0.8), -0.8, deck - 1.4, STONE, LID);
  m.solid(rect(14, width * 0.8 + 0.6), -0.8, Math.min(4, deck - 2), DOORS, LID);
  // Platforms on both sides of the beams.
  for (const s of [1, -1]) {
    m.box(
      [0, deck - 1.4, s * (width / 4 + 1.7)],
      [length, 1.4, width / 2 - 3.4],
      LID,
    );
    m.box([0, deck, s * (width / 2 - 0.1)], [length, 4.4, 0.2], GLASS);
    m.box([0, deck, s * 3.45], [length, 2.2, 0.1], GLASS);
    m.box(
      [0, deck + 4.6, s * (width / 4 + 1)],
      [length * 0.8, 0.1, 0.3],
      LIGHT,
    );
    for (let k = -2; k <= 2; k++)
      m.box(
        [(k * length) / 5, -0.8, s * (width / 2 - 1)],
        [0.8, deck, 0.8],
        LID,
      );
  }
  const vault = (u: number, v: number, lift: number): Vec => {
    const a = (v - 0.5) * 2;
    const along = (u - 0.5) * 2;
    return [
      along * (length / 2 + 3.5 - 2 * a * a),
      deck + 4.3 + lift + 2.6 * (1 - a * a) + 0.9 * along * along,
      -a * (width / 2 + 1.6),
    ];
  };
  m.sheet(16, 12, (u, v) => vault(u, v, 0.35), ROOF);
  m.sheet(16, 12, (u, v) => vault(1 - u, v, 0), LID);
  for (const u of [0, 1])
    m.bar(
      Array.from({ length: 13 }, (_, i) => vault(u, i / 12, 0.18)),
      0.24,
      STEEL,
      6,
    );
  for (const v of [0, 1])
    m.bar(
      Array.from({ length: 9 }, (_, i) => vault(i / 8, v, 0.18)),
      0.24,
      STEEL,
      6,
    );
  const group = m.build();
  for (const o of group.children) o.position.y = ground;
  group.position.set(x, 0, z);
  group.rotation.y = turn;
  return group;
}
