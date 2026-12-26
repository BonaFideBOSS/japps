// Small things round the brick island at the eastern end of Al Seba Street: the white
// pillar of Stratum with the gate house behind it, the way in that is closed to cars, the
// louvres with the tower's name over the garage ramp, frangipani behind the wall of the
// mosque. After photographs from the street, December 2026.
import { lamp, louvres, metal, paint, tile } from "./coat";
import { planted } from "./garden-sprays";
import { heartTree } from "./garden-trees";
import type { Point } from "./kit";
import { CORNER } from "./seba-ground";
import { paving } from "./seba-plan";
import { louvreDoors } from "./seba-things";
import { onWall, type Rect } from "./seba-walls";
import { palm, plant } from "./street-green";
import { type Street, shade } from "./street-kit";
import { block, lathe, near, rod } from "./street-shapes";
import { letters, shape, trafficSign } from "./street-signs";

type To = (p: Point) => Point;

const WHITE = paint("#d9d6cd", 0.05);
const INK = "#27506b";

export function islandThings(m: Street, to: To) {
  const foot = (x: number, z: number, up = -0.1): [number, number, number] => {
    const [u, w] = to([x, z]);
    return [u, paving(x, z) + up, w];
  };
  // Pillar with the sign like two waves; the number below it is left out.
  m.at(...foot(-791.6, 1090.6), Math.PI - 0.06, () => {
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
    to([-796.6, 1094.6]),
    to([-793, 1094.7]),
    (f) => {
      const w = f.wide;
      f.box([0, -0.3, w, 3.55], [-3, 0], WHITE);
      f.box([-0.12, 3.55, w + 0.12, 3.75], [-3.1, 0.12], WHITE);
      louvreDoors(m, [1.6, 0.05, 0.02], 0, [2.1, 2.5], 2, "#a9aaa7");
    },
    paving(-795, 1094) - 0.1,
  );
  palm(m, foot(-789.2, 1100.2), "washingtonia", { high: 3.4 });
  for (const [x, z] of [
    [-788.2, 1092],
    [-786.6, 1094],
  ])
    plant(m, foot(x, z), "bush", { wide: 2, high: 1.6 });
  // No entry, on the corner of the garden wall; a dark cabinet on that wall.
  const [sx, sy, sz] = foot(-818.4, 1083, 0);
  trafficSign(m, "no-entry", [sx, sy, sz], 2.9, { high: 2.5, size: 0.6 });
  // Posts of parking signs on the brick island.
  for (const [x, z] of [
    [-801, 1070.6],
    [-808.8, 1068.6],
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
  // Pole at the edge of the forecourt with two cameras in white housings.
  {
    const [u, y, w] = foot(-797.2, 1051.6, 0);
    lathe(
      m,
      [u, y, w],
      [0.125, 0, 0.12, 3.85, 0, 3.88],
      paint("#c9c3b6", 0.05),
      12,
    );
    near(m, () => {
      m.box([u, y + 3.42, w], [0.3, 0.3, 0.24], paint("#8d8a82", 0.04));
      for (const [turn, high] of [
        [0.5, 3.52],
        [2.5, 3.2],
      ])
        m.at(u, y + high, w, turn, () => {
          rod(m, [0, 0, 0, 0, 0.02, 0.24], 0.022, paint("#8d8a82"), 5);
          block(
            m,
            [0, -0.02, 0.36],
            [0.13, 0.13, 0.3],
            paint("#d8d5cc", 0.07),
            {
              r: 0.02,
            },
          );
          m.box([0, 0.02, 0.515], [0.08, 0.08, 0.01], tile("#17191b", 0));
        });
    });
    shade(m, [u, y, w], 0.3, 0.3, 0, { round: true });
  }
  // Mouth of the garage: louvres over a dark opening, letters of steel.
  onWall(
    m,
    to([-804.6, 1020.6]),
    to([-795.6, 1020.5]),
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
        wide: 3.4,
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
    paving(-800, 1020) - 0.12,
  );
  mosqueWall(m, to);
  // Broad-leaved trees behind that wall, their crowns over it.
  const wall = CORNER.wall;
  const at = (z: number) => {
    let i = 1;
    while (i < wall.length - 1 && wall[i][1] > z) i++;
    const [[a, p], [b, q]] = [wall[i - 1], wall[i]];
    return a + ((b - a) * (z - p)) / (q - p);
  };
  const crowns = [
    [1048.4, 1.18, 0.3, 1.7],
    [1045.4, 1.3, 2.1, 2.3],
    [1042.6, 1.2, 4, 1.8],
    [1039, 1.3, 1.2, 2.2],
    [1035.6, 1.18, 5.2, 1.7],
    [1031.4, 1.3, 3.1, 2.2],
    [1027, 1.22, 0.8, 1.8],
    [1022, 1.3, 2.7, 2.2],
    [1016.4, 1.24, 4.6, 1.8],
    [1010, 1.28, 1.6, 2],
    [1003, 1.2, 3.6, 1.8],
    [995, 1.24, 2.4, 2],
  ];
  return [
    planted(
      heartTree,
      crowns.map(([z, size, turn, back]) => ({
        at: foot(at(z) + back + 0.7, z),
        size,
        turn,
        // Fresh green of leaves in the low sun.
        hue: [1.9, 1.75, 1.1] as [number, number, number],
      })),
      260,
    ),
  ];
}

const LIME = "#cabda2";
const STONE = paint(LIME, 0.05);
const EDGE = paint("#d8ccb2", 0.06);
const CUT = paint("#b39f78", 0.03);

/**
 * Wall of pale stone along the lane: smooth above, long blocks below, in turn a round
 * and a square field with carved rings, piers with a lantern on a stepped cap.
 */
function mosqueWall(m: Street, to: To) {
  const HIGH = 2.12;
  const path = [...CORNER.wall].reverse();
  for (let k = 1; k < path.length; k++) {
    const [a, b] = [path[k - 1], path[k]];
    onWall(
      m,
      to(a),
      to(b),
      (f) => {
        const w = f.wide;
        const n = Math.max(1, Math.round(w / 4.8));
        const step = w / n;
        const squares: Rect[] = [];
        if (w > 4)
          for (let i = 0; i < n; i++)
            squares.push([i * step + 2.7, 0.32, i * step + 3.9, 1.5]);
        f.wall([0, -0.3, w, HIGH], STONE, squares);
        f.box([0, HIGH, w, HIGH + 0.07], [-0.32, 0.03], EDGE);
        f.box([0, -0.3, w, 0.2], [0, 0.03], paint("#b8a787", 0.03));
        f.wall([0, -0.3, w, HIGH], STONE, [], -0.3);
        near(m, () => {
          for (const y of [0.52, 0.94, 1.36])
            f.box([0, y, w, y + 0.014], [0, 0.004], CUT);
          for (let x = 1.6; x < w; x += 1.93)
            for (const [i, y] of [0.2, 0.52, 0.94].entries())
              f.box(
                [x + (i % 2) * 0.9, y, x + (i % 2) * 0.9 + 0.014, y + 0.4],
                [0, 0.004],
                CUT,
              );
        });
        for (const [i, r] of squares.entries()) {
          f.reveal(r, 0.07, CUT);
          f.wall(r, paint("#c2b395", 0.04), [], -0.07);
          medal(m, [(r[0] + r[2]) / 2, 0.91, -0.06], 0.98);
          medal(m, [i * step + 1.25, 0.98, 0.006], 0.68);
          near(m, () => {
            for (const [u, v] of [
              [0.12, 0.12],
              [1.08, 0.12],
              [0.12, 1.06],
              [1.08, 1.06],
            ])
              shape(m, "ring", [r[0] + u, r[1] + v, -0.064], 0, {
                size: 0.13,
                color: "#b39f78",
              });
          });
          pier(m, i * step + 0.12, HIGH);
        }
      },
      paving(...b) - 0.1,
    );
  }
}

/** Rings and a star of eight points, cut into the stone. */
function medal(m: Street, [x, y, z]: [number, number, number], size: number) {
  shape(m, "disc", [x, y, z], 0, { size, color: "#c6b188" });
  near(m, () => {
    shape(m, "thinRing", [x, y, z + 0.002], 0, {
      size: size * 0.98,
      color: "#a8936b",
      layer: 1,
    });
    shape(m, "rosette", [x, y, z + 0.004], 0, {
      size: size * 0.72,
      color: "#d6c49d",
      layer: 2,
    });
    shape(m, "thinRing", [x, y, z + 0.006], 0, {
      size: size * 0.46,
      color: "#a8936b",
      layer: 3,
    });
  });
}

/** Stepped cap on the wall with a black lantern. */
function pier(m: Street, x: number, high: number) {
  m.box([x, 0, -0.12], [0.5, high + 0.1, 0.5], STONE);
  m.box([x, high + 0.1, -0.12], [0.66, 0.1, 0.66], EDGE);
  m.box([x, high + 0.2, -0.12], [0.46, 0.12, 0.46], EDGE);
  near(m, () => {
    const iron = metal("#26231f", 0.03);
    lathe(
      m,
      [x, high + 0.32, -0.12],
      [0.07, 0, 0.05, 0.08, 0.13, 0.12],
      iron,
      8,
    );
    m.box([x, high + 0.44, -0.12], [0.2, 0.26, 0.2], lamp("#f3e3bd", 0.6));
    lathe(m, [x, high + 0.7, -0.12], [0.17, 0, 0.05, 0.12, 0, 0.18], iron, 8);
  });
}
