// Porches between the drop-off zones on the decks of Jumeirah Lakes Towers and
// the doors of the towers, with the tower's name along the edge of the roof.
import type { Deck } from "../decks";
import { lamp, type Model, metal, paint, stone } from "./coat";
import type { Board } from "./jlt-shops";

const ROOF = paint("#e7e4dc", 0.12);
const POST = metal("#a4a8a9");
const FLOOR = stone("#b9b2a6");

/** Towers whose own model has a canopy over its doors. */
const OWN =
  /Center 1$|Concorde|Shera|Global Lake|Arch|Indigo|Views 1|Swiss|K1$|Platinum|Saba Tower 1|HDS Business|Icon Tower|AMCA/;
/** Names as they are used now, where the map has an older or longer one. */
const NOW: Record<string, string> = {
  "Vue de Lac K2": "MBL Residence",
  "Pullman Jumeirah Lake Towers": "Pullman",
  "The Bonnington Tower": "Bonnington",
  "Goldcrest Executive Tower": "Goldcrest Executive",
};

export function porches(m: Model, deck: Deck): Board[] {
  const boards: Board[] = [];
  for (const { name, box } of deck.towers) {
    if (!name || OWN.test(name)) continue;
    const [x0, z0, x1, z1] = box;
    const back = (z0 + z1) / 2 < -30;
    const s = x0 + x1 > 0 ? 1 : -1;
    // Middle of the porch at the wall, and the turn that looks at the island.
    const x = back ? (x0 + x1) / 2 : s > 0 ? x0 : x1;
    const z = back ? z1 : Math.max(Math.min((z0 + z1) / 2, 6), -6);
    const turn = back ? 0 : (-s * Math.PI) / 2;
    const [wide, deep, high] = [9, 3, 4.6];
    m.at(x, 0, z, turn, () => {
      m.box([0, 0.12, deep / 2], [wide + 1, 0.05, deep], FLOOR);
      m.box([0, high, deep / 2 - 0.2], [wide, 0.24, deep + 0.4], ROOF);
      m.box([0, high - 0.05, deep - 0.05], [wide, 0.95, 0.16], ROOF);
      m.box(
        [0, high - 0.05, deep / 2],
        [wide * 0.8, 0.04, 0.3],
        lamp("#ffe7bd", 1),
      );
      for (const e of [-1, 1])
        m.bar(
          [
            [e * (wide / 2 - 0.5), 0.1, deep - 0.3],
            [e * (wide / 2 - 0.5), high, deep - 0.3],
          ],
          0.13,
          POST,
          10,
        );
    });
    const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
    boards.push({
      text: (NOW[name] ?? name).toUpperCase(),
      trade: 0,
      x: x + sin * (deep + 0.05),
      y: high + 0.42,
      z: z + cos * (deep + 0.05),
      turn,
      width: 7.6,
      plain: true,
    });
  }
  return boards;
}
