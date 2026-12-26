// Car park of The First Collection beside Al Seba Street: shade roofs of dark cloth,
// lamps, pale paving with kerbs, the black totem and the guard house at its entrance.
// After photographs from the street, December 2026.
import { lamp, metal, paint, tile, type Vec } from "./coat";
import type { Point } from "./kit";
import { paving } from "./seba-plan";
import { coneLamp } from "./seba-things";
import { onWall } from "./seba-walls";
import { plant } from "./street-green";
import { type Street, shade } from "./street-kit";
import { block, faces, near, rod } from "./street-shapes";
import { letters } from "./street-signs";

type To = (p: Point) => Point;

const BLACK = paint("#151517", 0.03);
const COPPER = "#c07a45";
const WHITE = paint("#dcdad3", 0.06);

export function hotelYard(m: Street, to: To) {
  const foot = (p: Point, up = 0): Vec => {
    const [x, z] = to(p);
    return [x, paving(...p) + up, z];
  };
  for (const p of [
    [-1113.3, 968],
    [-1109.4, 957],
    [-1119.1, 955.8],
    [-1098.3, 960.6],
  ] as Point[])
    coneLamp(m, foot(p, -0.1), 4.6);
  tents(m, foot);
  totem(m, foot([-1133.7, 935.8], -0.1));
  guard(m, to);
}

/** Two shade roofs over parked cars: cloth between white arms. */
function tents(m: Street, foot: (p: Point, up?: number) => Vec) {
  const cloth = paint("#4b4139", 0.03);
  const below = paint("#3a322c", 0.02);
  const white = paint("#dedcd5", 0.07);
  for (const [x, z] of [
    [-1084.3, 966.2],
    [-1091.9, 968],
  ] as Point[]) {
    const p = foot([x, z], -0.1);
    m.at(...p, 0.24, () => {
      const [w, d] = [3.6, 2.7];
      const [low, high] = [3.1, 4.5];
      const edge = (i: number): Vec => {
        const t = (i % 16) / 16;
        const k = t * 4;
        const c = Math.floor(k);
        const s = k - c;
        const P: Point[] = [
          [-w, d],
          [w, d],
          [w, -d],
          [-w, -d],
        ];
        const [a, b] = [P[c], P[(c + 1) % 4]];
        const sag = Math.sin(s * Math.PI);
        return [
          (a[0] + (b[0] - a[0]) * s) * (1 - sag * 0.07),
          low + sag * 0.3,
          (a[1] + (b[1] - a[1]) * s) * (1 - sag * 0.07),
        ];
      };
      const [up, down]: Vec[][] = [[], []];
      for (let i = 0; i < 16; i++) {
        const [a, b] = [edge(i), edge(i + 1)];
        const mid = (q: Vec): Vec => [q[0] * 0.4, low + 0.75, q[2] * 0.4];
        up.push(a, b, mid(b), mid(a));
        up.push(mid(a), mid(b), [0, high, 0], [0, high, 0]);
        down.push(b, a, [0, high - 0.05, 0], [0, high - 0.05, 0]);
      }
      faces(m, up, cloth);
      faces(m, down, below);
      for (const s of [-1, 1]) {
        rod(m, [s * w, 0, -d - 0.4, s * w, 3.5, -d - 0.4], 0.09, white, 8);
        rod(m, [s * w, 3.5, -d - 0.4, 0, high + 0.1, 0], 0.05, white, 6);
        rod(m, [s * w, 3.4, -d - 0.4, s * w, low, d], 0.05, white, 6);
      }
      shade(m, [0, 0.02, 0], w * 2, d * 2);
    });
  }
}

/** Black slab with the copper sign and the way in, the same on both sides. */
function totem(m: Street, p: Vec) {
  m.at(...p, 1.31, () => {
    block(m, [0, 0, 0], [1.45, 4.75, 0.34], BLACK, { r: 0.02 });
    for (const s of [0, Math.PI])
      m.at(0, 0, 0, s, () => {
        m.box([0, 3.35, 0.17], [1.1, 1.1, 0.02], lamp(COPPER, 0.35));
        const ink = { color: "#17171a" } as const;
        letters(m, "T", [-0.13, 3.93, 0.192], 0, {
          ...ink,
          high: 0.72,
          font: "serif",
        });
        letters(m, "F", [0.2, 3.78, 0.193], 0, {
          ...ink,
          high: 0.6,
          font: "serif",
          layer: 1,
        });
        for (const [words, y, high, color] of [
          ["THE FIRST", 3.1, 0.15, COPPER],
          ["COLLECTION", 2.9, 0.13, COPPER],
          ["MARINA", 2.74, 0.07, COPPER],
          ["أهلا وسهلا", 2.12, 0.15, "#f1efe9"],
          ["WELCOME", 1.9, 0.12, "#f1efe9"],
          ["< مدخل ENTRANCE", 1.4, 0.1, "#f1efe9"],
          ["موقف السيارات PARKING", 1.1, 0.08, "#f1efe9"],
        ] as const)
          letters(m, words, [0, y, 0.175], 0, {
            high,
            color,
            font: high > 0.12 ? "serif" : "bold",
            light: "front",
            strong: 0.3,
          });
      });
    shade(m, [0, 0.02, 0], 1.6, 0.6);
  });
}

/** White guard house with its window, a grey wall with the hotel's name beside it. */
function guard(m: Street, to: To) {
  const [x, z] = to([-1137.2, 931.8]);
  const y = paving(-1134, 930) - 0.1;
  m.at(x, y, z, 0.27, () => {
    m.box([0, -0.1, 0], [2.5, 3.05, 2.5], WHITE);
    m.box([0, 2.95, 0], [3.3, 0.22, 3.3], WHITE);
    for (const [w, s] of [
      [0, Math.PI / 2],
      [0, 0],
    ])
      m.at(w, 0, 0, s, () => {
        m.box([-0.35, 1.05, 1.24], [1.3, 1.25, 0.06], paint("#4a4d50", 0.03));
        m.box([-0.35, 1.12, 1.275], [1.16, 1.1, 0.02], tile("#1f2a30", 0));
        near(m, () =>
          m.box([-0.35, 1.12, 1.29], [0.05, 1.1, 0.02], paint("#5c6063")),
        );
      });
    shade(m, [0, 0.02, 0], 2.6, 2.6);
  });
  onWall(
    m,
    to([-1135.4, 929.9]),
    to([-1142.6, 927.9]),
    (f) => {
      f.box([0, -0.2, f.wide, 2.2], [-0.3, 0], paint("#8c8a86", 0.04));
      f.box(
        [-0.04, 2.2, f.wide + 0.04, 2.28],
        [-0.34, 0.04],
        paint("#7f7d79", 0.04),
      );
      const ink = { color: "#2a2a2b", deep: 0.05 } as const;
      letters(m, "روڤ", [1.1, 1.5, 0], 0, { ...ink, high: 0.34 });
      letters(m, "ROVE", [1.1, 1.02, 0], 0, {
        ...ink,
        high: 0.24,
        font: "deco",
      });
      for (let i = 0; i < 5; i++)
        plant(m, [1.2 + i * 1.3, 2.2, -0.9], "bush", { wide: 1.2, high: 1.1 });
      // Barrier across the way in.
      m.box([-1.6, 0, 3.2], [0.3, 1.05, 0.3], paint("#c9c6bd", 0.05));
      rod(
        m,
        [-1.6, 0.95, 3.2, -1.5, 1.15, 7],
        0.045,
        metal("#c9b9a4", 0.05),
        6,
      );
    },
    y,
  );
}
