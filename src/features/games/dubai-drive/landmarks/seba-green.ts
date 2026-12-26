// Trees and palms along Al Seba Street that stand in the gardens behind the walls: broad
// dark trees and a fan palm before The Belvedere, date palms before the two towers
// across the southern lane. Places after photographs from the street, December 2026.
import { tile } from "./coat";
import { planted } from "./garden-sprays";
import { heartTree, stemTree } from "./garden-trees";
import type { Point } from "./kit";
import { paving } from "./seba-plan";
import { palm, plant } from "./street-green";
import type { Street } from "./street-kit";
import { lathe } from "./street-shapes";

type To = (p: Point) => Point;

export function gardenTrees(m: Street, to: To) {
  const foot = (p: Point): [number, number, number] => {
    const [x, z] = to(p);
    return [x, paving(...p) - 0.1, z];
  };
  // Behind the garden wall of The Belvedere.
  const copies = (list: [number, number, number, number][]) =>
    list.map(([x, z, size, turn]) => ({
      at: foot([x, z]),
      size,
      turn,
      hue: [1.45, 1.35, 0.95] as [number, number, number],
    }));
  const crowns = [
    planted(
      heartTree,
      copies([
        [-896, 1061.4, 2.1, 0.4],
        [-898.6, 1062.6, 1.7, 2.6],
        [-906.6, 1057.4, 2.4, 1.3],
        [-911.4, 1055.4, 1.9, 4.4],
        [-916, 1052, 1.8, 3.1],
        [-926.5, 1046.6, 1.6, 5],
        // Dark crowns at the eastern end of that garden.
        [-846, 1075, 1.75, 2.2],
        [-852.6, 1076, 1.95, 0.7],
        [-859.6, 1075.4, 1.7, 4.1],
        // By the shade roofs of the car park further west.
        [-1076.6, 960, 1.1, 2],
      ]),
      320,
    ),
    planted(stemTree, copies([[-902, 1059.4, 1.25, 0.9]]), 320),
  ];
  palm(m, foot([-888, 1065.4]), "washingtonia", { high: 2.6 });
  palm(m, foot([-874, 1072.6]), "date", { high: 7 });
  for (const [x, z, wide, high] of [
    [-877.6, 1069.2, 2.6, 2.2],
    [-880.6, 1068.4, 2.4, 1.9],
    [-873.6, 1069.8, 2.6, 2],
    [-884, 1067.2, 1.8, 1.3],
    [-891, 1063.6, 1.8, 1.2],
  ])
    plant(m, foot([x, z]), "flax", { wide, high });
  for (const [x, z] of [
    [-866, 1071.6],
    [-858, 1073],
    [-850.5, 1073.6],
    [-843, 1073.6],
  ])
    plant(m, foot([x, z]), "bush", { wide: 2.8, high: 2.1 });
  // Big date palm in the corner of that garden, seen against the evening sun.
  palm(m, foot([-828, 1077]), "date", { high: 6.4 });
  palm(m, foot([-836, 1080]), "date", { high: 5 });
  // Row before Trident Waterfront and The Zen in round stone beds.
  for (const [x, z, high] of [
    [-805.6, 1108.4, 6.4],
    [-812.5, 1108.4, 8.8],
    [-819, 1108.8, 7.6],
    [-827.2, 1108.6, 5.8],
    [-834.4, 1109.2, 5],
    [-839.2, 1108.4, 5.6],
    [-853.4, 1110, 6.6],
    [-862, 1111, 5.6],
    [-870.6, 1111.4, 5.4],
  ]) {
    const p = foot([x, z]);
    palm(m, p, "date", { high });
    lathe(m, p, [1.2, 0, 1.2, 0.3, 0, 0.3], tile("#8d877c", 0.02), 14);
    plant(m, [p[0], p[1] + 0.28, p[2]], "bush", { wide: 1.9, high: 0.5 });
  }
  return crowns;
}
