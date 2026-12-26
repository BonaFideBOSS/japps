// Marina Star: a slim white and silver tower, round balconies at its four corners and in
// the southern front, strips of blue glass between trays on the long sides, a curved
// crown. After photographs from the street, December 2026; the northern end is a guess.
import { facade, louvres, metal, paint } from "./coat";
import type { Point } from "./kit";
import { arc, type DeckLook, deck } from "./seba-balcony";
import { paving } from "./seba-plan";
import { type Bay, bays, type TowerLook } from "./seba-tower";
import { hung, onWall } from "./seba-walls";
import type { Street } from "./street-kit";
import { letters } from "./street-signs";

type To = (p: Point) => Point;

const HEX = "#b6b9bb";
const SKIN = hung(HEX, 1.6, 1.65, 0.04);
const WHITE = paint(HEX, 0.05);
const UNDER = paint("#8d8a84", 0.03);
const F = 3.3;
const [FOOT, N] = [6.3, 25];
const LOOK: TowerLook = {
  skin: SKIN,
  hex: HEX,
  glass: "#3f7cb0",
  inside: "#75857d",
  storey: F,
  edge: WHITE,
  under: UNDER,
  out: 1.5,
};
const ROUND: DeckLook = {
  front: WHITE,
  under: UNDER,
  floor: paint("#a5a49f"),
  high: 0.42,
  glass: 0.95,
  hex: "#a9c9c6",
  body: 0.38,
};

export function star(m: Street, to: To) {
  const base = paving(-822, 1040);
  const wall = (a: Point, b: Point, list: Bay[], n = N, skip?: () => boolean) =>
    onWall(m, to(a), to(b), (f) => bays(f, list, FOOT, n, LOOK, skip), base);
  // Long sides; a few floors of the lane side have no trays in their second bay.
  wall(
    [-841.8, 1017.2],
    [-835.9, 1042.5],
    [
      ["tray", 6.2],
      ["glass", 3.6],
      ["tray", 5.6],
      ["glass", 4],
      ["tray", 5],
      ["pier", 1.6],
    ],
  );
  onWall(
    m,
    to([-810.2, 1041.8]),
    to([-814.2, 1019.2]),
    (f) =>
      bays(
        f,
        [
          ["slim", 3.6],
          ["pier", 2.6],
          ["glass", 2.6],
          ["tray", 4.6],
          ["pier", 0.8],
          ["glass", 2.6],
          ["tray", 3.2],
          ["glass", 1.7],
          ["pier", 0.7],
        ],
        FOOT,
        N,
        LOOK,
        (k, bay) =>
          bay === 3 ? k > 2 && k % 11 > 6 : bay === 6 && k % 9 === 7,
      ),
    base,
  );
  wall(
    [-829.6, 1048.2],
    [-816.4, 1048.6],
    [
      ["pier", 1.6],
      ["open", 4.2],
      ["pier", 1.4],
      ["open", 4.4],
      ["slim", 2],
      ["pier", 1],
    ],
  );
  wall(
    [-820.4, 1010.6],
    [-834.6, 1011.4],
    [
      ["pier", 1.6],
      ["open", 4.2],
      ["glass", 2.6],
      ["open", 4.4],
      ["pier", 1.4],
    ],
  );
  // Round corners: inner wall of glass and piers, slabs before it on every floor.
  const corner = (
    a: Point,
    mid: Point,
    b: Point,
    out: Point,
    n: number,
    [p, q]: Point = [0, 0],
  ) => {
    const inner = arc(a, mid, b, 6);
    const edge = inner.map(([x, z], i): Point => {
      const t = i / 6;
      const s = Math.sin(
        Math.min(Math.max(p + (1 - p - q) * t, 0), 1) * Math.PI,
      );
      return [x + out[0] * s ** 0.6, z + out[1] * s ** 0.6];
    });
    const [e, w] = [edge.map(to), inner.map(to)];
    for (let i = 1; i < inner.length; i++)
      onWall(
        m,
        w[i - 1],
        w[i],
        (f) =>
          f.wall(
            [0, FOOT, f.wide, FOOT + N * F],
            facade(HEX, "#3b5563", {
              pane: f.wide,
              storey: F,
              band: 0.16,
              pier: i % 2 ? 0.1 : 0.5,
              depth: 0.12,
            }),
          ),
        base,
      );
    for (let k = 0; k < n; k++)
      deck(m, e, w, base + FOOT + F * k - 0.14, ROUND);
  };
  corner([-836, 1042.5], [-833.8, 1046.4], [-829.6, 1048.2], [-2, 1.5], N);
  corner(
    [-816.4, 1048.6],
    [-811.8, 1046.6],
    [-810.2, 1041.8],
    [2.3, 1.7],
    N + 1,
  );
  corner([-814.2, 1019.2], [-815.8, 1013.4], [-820.4, 1010.6], [2.2, -1.6], N);
  corner(
    [-834.6, 1011.4],
    [-839.8, 1013.2],
    [-841.8, 1017.2],
    [-2, -1.6],
    N - 2,
  );
  // Two stacks of half round balconies in the front towards the street.
  for (const [x0, x1] of [
    [-827.9, -823.6],
    [-822.2, -817.6],
  ]) {
    const line = arc([x0, 1048.35], [(x0 + x1) / 2, 1050.6], [x1, 1048.65], 6);
    const back = line.map((_, i): Point => [x0 + ((x1 - x0) * i) / 6, 1048.35]);
    for (let k = 0; k < N; k++)
      deck(m, line.map(to), back.map(to), base + FOOT + F * k - 0.14, ROUND);
  }
  // Foot, roof and the curved crown.
  const ring: Point[] = [
    [-841.6, 1017.4],
    [-836, 1042.3],
    [-833.6, 1046.2],
    [-829.6, 1048],
    [-816.6, 1048.4],
    [-812, 1046.4],
    [-810.4, 1041.8],
    [-814.4, 1019.2],
    [-815.7, 1013.8],
    [-820.4, 1010.9],
    [-834.6, 1011.7],
    [-839.4, 1013.5],
  ];
  const top = FOOT + N * F;
  const foot = paint("#8f9194", 0.03);
  // The house stands over the porch: its foot keeps back from the street.
  const under: Point[] = [
    [-841.6, 1017.4],
    [-836.6, 1040.4],
    [-810.6, 1040.8],
    [-814.4, 1019.2],
    [-815.7, 1013.8],
    [-820.4, 1010.9],
    [-834.6, 1011.7],
    [-839.4, 1013.5],
  ];
  m.solid(under.map(to), base - 0.4, base + FOOT, foot, foot);
  m.solid(ring.map(to), base + FOOT - 0.35, base + FOOT, WHITE, WHITE);
  const inside = (k: number) =>
    ring.map(
      ([x, z]): Point => to([-824 + (x + 824) * k, 1030 + (z - 1030) * k]),
    );
  m.solid(inside(1), base + top, base + top + 1.4, WHITE, paint("#a5a39c"));
  m.solid(
    inside(0.86),
    base + top + 1.4,
    base + top + 5.2,
    facade(HEX, "#46606d", {
      pane: 1.7,
      storey: 3.8,
      band: 0.2,
      pier: 0.4,
      depth: 0.3,
    }),
    WHITE,
  );
  m.solid(inside(0.93), base + top + 5.2, base + top + 5.7, WHITE, WHITE);
  const [x, z] = to([-822, 1034]);
  m.at(x, base + top + 5.7, z, 0.23, () => {
    m.box([0, 0, 0], [9, 3.2, 12], SKIN);
    m.box([2, 0, -11], [7, 2.2, 6], louvres("#b9bbb9", 0.3, 0.5));
  });
  // Name down the round pier at the corner towards the street.
  onWall(
    m,
    to([-833.6, 1047]),
    to([-829.4, 1049]),
    () =>
      letters(m, "CONDOR", [3.6, 74, 0.35], 0, {
        high: 1.5,
        font: "bold",
        color: "#c9a878",
        side: "#8d7650",
        metal: true,
        deep: 0.2,
        up: -1,
        wide: 10.5,
        light: "back",
        glow: "#ffe2b0",
      }),
    base,
  );
  const [u, w] = to([-829.2, 1049.1]);
  m.box([u, base + FOOT, w], [1.5, N * F, 0.5], metal("#cfd0ce", 0.06));
}
