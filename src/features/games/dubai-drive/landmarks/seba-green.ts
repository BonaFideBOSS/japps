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
        [-893.4, 1069.4, 2.1, 0.4],
        [-897.6, 1069, 1.8, 2.6],
        [-902.6, 1065.8, 2.5, 1.3],
        [-907.8, 1063.4, 2.1, 4.4],
        [-912.6, 1060.4, 2, 3.1],
        [-918, 1057.4, 1.9, 0.8],
        [-923.4, 1053.8, 1.8, 5],
        [-886, 1072.4, 1.5, 3.4],
        // Closed dark belt at the eastern end of that garden, up to the third floor.
        [-834, 1079.6, 1.9, 2.2],
        [-840.6, 1082, 2.1, 0.7],
        [-846.8, 1080.2, 2, 4.1],
        [-853.2, 1082.6, 2.3, 1.7],
        [-859.6, 1081, 2.1, 5.3],
        [-865.6, 1083.4, 2, 2.9],
        // By the shade roofs of the car park further west.
        [-1081.6, 959, 1.1, 2],
      ]),
      320,
    ),
    planted(stemTree, copies([[-899.8, 1071, 1.3, 0.9]]), 320),
  ];
  palm(m, foot([-883.6, 1070.2]), "washingtonia", { high: 2.6 });
  palm(m, foot([-869.4, 1074.6]), "date", { high: 5.6 });
  for (const [x, z, wide, high] of [
    [-873, 1071.6, 2.6, 2.4],
    [-876, 1071.4, 2.4, 2.1],
    [-869, 1071.4, 2.6, 2.2],
    [-879.6, 1070.8, 1.8, 1.5],
    [-888, 1068.4, 1.8, 1.4],
    [-865.2, 1071.8, 2.2, 1.8],
  ])
    plant(m, foot([x, z]), "flax", { wide, high });
  for (const [x, z] of [
    [-861, 1072.4],
    [-857.4, 1072.8],
    [-853.6, 1073.6],
    [-849.8, 1073.8],
    [-846, 1074.2],
    [-842.2, 1074.4],
    [-838.4, 1074.8],
    [-834.6, 1075.2],
    [-830.8, 1075.6],
    [-891.4, 1067.2],
    [-895, 1065.6],
    [-900, 1063],
    [-905, 1060.4],
    [-910.4, 1057.4],
    [-915.6, 1054.6],
  ])
    plant(m, foot([x, z]), "bush", { wide: 2.8, high: 2.1 });
  // Big date palm in the corner of that garden, seen against the evening sun.
  palm(m, foot([-829.2, 1080.6]), "date", { high: 4.4 });
  palm(m, foot([-824.6, 1079.4]), "date", { high: 3.4 });
  palm(m, foot([-835.6, 1077.4]), "date", { high: 3 });
  palm(m, foot([-841.8, 1078.6]), "date", { high: 3.6 });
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
