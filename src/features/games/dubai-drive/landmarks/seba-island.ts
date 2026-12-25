// Small things round the brick island at the eastern end of Al Seba Street: the white
// pillar of Stratum with the gate house behind it, the way in that is closed to cars, the
// louvres with the tower's name over the garage ramp, frangipani behind the wall of the
// mosque. After photographs from the street, December 2026.
import { louvres, paint, tile } from "./coat";
import type { Point } from "./kit";
import { CORNER } from "./seba-ground";
import { paving } from "./seba-plan";
import { louvreDoors } from "./seba-things";
import { onWall } from "./seba-walls";
import { palm, plant, tree } from "./street-green";
import { type Street, shade } from "./street-kit";
import { block, near, rod } from "./street-shapes";
import { letters, trafficSign } from "./street-signs";

type To = (p: Point) => Point;

const WHITE = paint("#d9d6cd", 0.05);
const INK = "#27506b";

export function islandThings(m: Street, to: To) {
  const foot = (x: number, z: number, up = -0.1): [number, number, number] => {
    const [u, w] = to([x, z]);
    return [u, paving(x, z) + up, w];
  };
  // Pillar with the sign like two waves; the number below it is left out.
  m.at(...foot(-795.9, 1087), Math.PI - 0.06, () => {
    block(m, [0, 0, 0], [2.3, 1.35, 0.7], WHITE, { r: 0.05 });
    m.box([0, 1.35, 0], [2.1, 0.42, 0.5], tile("#24282b", 0.02));
    block(m, [0, 1.77, 0], [2.4, 2.05, 0.6], WHITE, { r: 0.06 });
    m.box([0, 3.5, 0.31], [2, 0.18, 0.02], paint("#2a2e31", 0.03));
    for (const s of [0, Math.PI])
      m.at(0, 0, 0, s, () => {
        letters(m, "STRATUM", [0, 2.12, 0.305], 0, {
          high: 0.3,
          font: "deco",
          color: INK,
          wide: 1.45,
        });
        near(m, () => {
          for (const [y, k] of [
            [2.98, 1],
            [2.74, -1],
          ])
            for (let i = 0; i < 7; i++) {
              const t = i / 6;
              m.box(
                [-0.48 + t * 0.96, y + k * Math.sin(t * 5.4) * 0.09, 0.31],
                [
                  0.17,
                  0.16 * Math.sin(Math.min(t + 0.1, 0.99) * Math.PI) + 0.03,
                  0.02,
                ],
                paint(INK, 0.05),
              );
            }
        });
      });
    shade(m, [0, 0.02, 0], 2.5, 0.9);
  });
  // Gate house with a grey double door, white wall beside it.
  onWall(
    m,
    to([-800.8, 1090.9]),
    to([-797.2, 1091]),
    (f) => {
      const w = f.wide;
      f.box([0, -0.3, w, 3.55], [-3, 0], WHITE);
      f.box([-0.12, 3.55, w + 0.12, 3.75], [-3.1, 0.12], WHITE);
      louvreDoors(m, [1.6, 0.05, 0.02], 0, [2.1, 2.5], 2, "#a9aaa7");
    },
    paving(-799, 1091) - 0.1,
  );
  palm(m, foot(-793.4, 1096.6), "washingtonia", { high: 3.4 });
  for (const [x, z] of [
    [-792.6, 1088.4],
    [-791, 1090.4],
  ])
    plant(m, foot(x, z), "bush", { wide: 2, high: 1.6 });
  // No entry, on the corner of the garden wall; a dark cabinet on that wall.
  const [sx, sy, sz] = foot(-819.7, 1077.4, 0);
  trafficSign(m, "no-entry", [sx, sy, sz], 2.9, { high: 2.5, size: 0.6 });
  // Posts of parking signs on the brick island.
  for (const [x, z] of [
    [-806.4, 1066.4],
    [-816.6, 1064],
  ]) {
    const [u, y, w] = foot(x, z, 0);
    rod(m, [u, y, w, u, y + 2.9, w], 0.035, paint("#8d9193", 0.05), 6);
    near(m, () => {
      m.box([u, y + 2.2, w], [0.5, 0.68, 0.03], paint("#1f4a94", 0.1));
      for (const s of [0, Math.PI])
        m.at(u, y, w, s, () =>
          letters(m, "P", [0, 2.62, 0.02], 0, { high: 0.32, font: "bold" }),
        );
    });
  }
  // Mouth of the garage: louvres over a dark opening, letters of steel.
  onWall(
    m,
    to([-814, 1016]),
    to([-801.4, 1015.6]),
    (f) => {
      const w = f.wide;
      const skin = paint("#6f7275", 0.03);
      f.box([0, -0.3, 1, 3.5], [-0.4, 0], skin);
      f.box([w - 0.8, -0.3, w, 3.5], [-0.4, 0], skin);
      f.wall([1, 0, w - 0.8, 2.1], tile("#121314", 0), [], -2.4);
      f.box([1, 2.05, w - 0.8, 3.5], [-0.4, -0.02], skin);
      f.wall([1, 2.12, w - 0.8, 3.42], louvres("#83878a", 0.16, 0.42), [], 0);
      letters(m, "CONDOR", [w * 0.42, 2.8, 0.05], 0, {
        high: 0.62,
        font: "bold",
        color: "#c3c6c7",
        side: "#8a8d8f",
        metal: true,
        deep: 0.08,
        wide: 4,
      });
      near(m, () => {
        m.box(
          [w * 0.72, 2.95, 0.03],
          [0.5, 0.34, 0.02],
          paint("#c5352b", 0.08),
        );
        m.box(
          [w * 0.77, 2.95, 0.03],
          [0.4, 0.34, 0.02],
          paint("#d8b422", 0.08),
        );
      });
    },
    paving(-808, 1016) - 0.12,
  );
  // Frangipani behind the wall of the mosque, leaning over it.
  const wall = CORNER.wall;
  const at = (z: number) => {
    let i = 1;
    while (i < wall.length - 1 && wall[i][1] > z) i++;
    const [[a, p], [b, q]] = [wall[i - 1], wall[i]];
    return a + ((b - a) * (z - p)) / (q - p);
  };
  for (const [z, high, wide, seed] of [
    [1045.4, 4.6, 3.6, 2],
    [1041.4, 5, 4.2, 5],
    [1036.6, 4.4, 3.8, 9],
    [1031.4, 4.7, 4, 12],
    [1026, 4.3, 3.6, 17],
    [1020.4, 4.6, 4, 23],
    [1014, 4.4, 3.8, 31],
    [1007, 4.5, 3.8, 37],
  ])
    tree(m, foot(at(z) + 1.7, z), "frangipani", { high, wide, seed });
}
