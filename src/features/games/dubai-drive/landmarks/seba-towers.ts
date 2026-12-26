// Towers behind the first row of Al Seba Street, bay by bay after photographs from the
// street, December 2026: both DEC Towers and Studio One. Sides that no picture shows
// repeat the seen ones.
import { facade, finned, metal, paint, weave } from "./coat";
import type { Point } from "./kit";
import { paving } from "./seba-plan";
import { type Bay, bays, type TowerLook } from "./seba-tower";
import { type Front, hung, onWall } from "./seba-walls";
import type { Street } from "./street-kit";
import { letters } from "./street-signs";

type To = (p: Point) => Point;

const CREAM = "#d3cab7";
const DEC: TowerLook = {
  skin: paint(CREAM, 0.04),
  hex: CREAM,
  glass: "#4d7f92",
  inside: "#8a7a5e",
  band: 0.36,
  storey: 3.3,
  edge: paint("#dad3c4", 0.05),
  under: paint("#8f887b", 0.03),
  out: 1.3,
  high: 0.35,
  rail: 0.95,
  railHex: "#bcd0d2",
};

/** Narrow front: open loggias in a grid between two strips of windows. */
const ENDS: Bay[] = [
  ["pier", 0.8],
  ["glass", 2.6],
  ["pier", 0.5],
  ["open", 6],
  ["pier", 0.5],
  ["open", 6],
  ["pier", 0.5],
  ["glass", 2.8],
  ["pier", 0.9],
];
/** Long front: trays at both ends, windows in three widths, loggias beside a fin. */
const HALF: Bay[] = [
  ["tray", 4.8],
  ["pier", 0.5],
  ["glass", 2.6],
  ["pier", 0.7],
  ["slim", 2.4],
  ["pier", 0.7],
  ["open", 3.6],
  ["slim", 1.7],
  ["pier", 0.6],
  ["glass", 2.6],
  ["pier", 0.9],
];
const SIDES: Bay[] = [...HALF, ...[...HALF].reverse()];

/** Corners clockwise as seen from above, from the end at the street. */
type Four = [Point, Point, Point, Point];

function dec(m: Street, to: To, [a, b, c, d]: Four, n: number) {
  const base = paving(-1010, 1040);
  const foot = 11;
  const top = foot + n * 3.3;
  const fin = metal("#c9c9c6", 0.05);
  const side = (f: Front) => {
    bays(f, SIDES, foot, n, DEC, (k) => k > n - 2);
    // Thin fins beside the loggias, over the whole height.
    for (const x of [0.29, 0.71])
      f.box([x * f.wide - 0.12, foot, x * f.wide + 0.12, top], [0, 0.75], fin);
  };
  const end = (f: Front) => bays(f, ENDS, foot, n, DEC);
  onWall(m, to(a), to(b), end, base);
  onWall(m, to(b), to(c), side, base);
  onWall(m, to(c), to(d), end, base);
  onWall(m, to(d), to(a), side, base);
  const ring = [a, b, c, d];
  const mid: Point = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
  const scaled = (k: number) =>
    ring.map(([x, z]) =>
      to([mid[0] + (x - mid[0]) * k, mid[1] + (z - mid[1]) * k]),
    );
  const skin = DEC.skin;
  const roof = paint("#aaa597");
  m.solid(ring.map(to), base - 0.4, base + foot, skin, skin);
  m.solid(ring.map(to), base + top, base + top + 1, skin, roof);
  // Set-back floor behind brown fins under a flat frame that reaches over the end.
  m.solid(
    scaled(0.86),
    base + top + 1,
    base + top + 4.4,
    finned("#8a7455", "#4a3f33", 0.7, 3.4),
    skin,
  );
  m.solid(scaled(0.95), base + top + 4.4, base + top + 5.2, skin, roof);
  const [e, w] = [to(a), to(b)];
  onWall(
    m,
    e,
    w,
    (f) => {
      for (const x of [1.4, f.wide - 1.4])
        f.box([x - 0.3, top + 1, x + 0.3, top + 4.4], [-1.6, -1], skin);
      f.rail([0.6, f.wide - 0.6], top + 5.2, { high: 0.9, z: -1.2 });
    },
    base,
  );
}

const WHITE = "#d9d6cf";
const ONE: TowerLook = {
  skin: paint(WHITE, 0.04),
  hex: WHITE,
  glass: "#2f6fc0",
  inside: "#91897a",
  storey: 3.57,
  edge: paint("#cfcdc8", 0.05),
  under: paint("#77746e", 0.03),
  out: 1.4,
  high: 0.35,
  rail: 0.95,
  railHex: "#b3cdd3",
  panes: 3,
};

function studioOne(m: Street, to: To) {
  const F = 3.57;
  const [foot, n] = [6.5, 30];
  const top = foot + n * F;
  const base = paving(-1088, 1030);
  // Corners at the street east, at the street west, then the far end.
  const a: Point = [-1069.6, 1014.8];
  const b: Point = [-1090.2, 1008.5];
  const c: Point = [-1102.5, 1048.7];
  const d: Point = [-1081.9, 1054.9];
  const stone = hung(WHITE, 1.4, F / 3, 0.04);
  const white = paint(WHITE, 0.05);
  const end = (f: Front) => {
    bays(
      f,
      [
        ["hole", 1.2],
        ["glass", 2.7],
        ["tray", 3.2],
        ["pier", 0.9],
        ["open", 6.4],
        ["pier", 0.9],
        ["tray", 3.7],
        ["glass", 2.7],
        ["hole", 1.2],
      ],
      foot,
      n,
      ONE,
      (k, bay) => bay === 2 && k % 14 === 9,
    );
    // White frame round the whole front, a pierced screen under its head.
    for (const [x0, x1] of [
      [0, 1.2],
      [f.wide - 1.2, f.wide],
    ])
      f.box([x0, foot - 2, x1, top + 5], [-0.6, 0.9], white);
    f.box([0, top + 4, f.wide, top + 5], [-0.6, 0.9], white);
    f.wall(
      [1.2, top, f.wide - 1.2, top + 4],
      weave("#d3cfc6", "#5e6064", 0.5, 0.05),
    );
    // Glass between the piers of the double bay.
    f.rail([9, 14.6], foot + 0.4, { high: 0.9 });
    const rails: Point[] = [];
    for (let k = 0; k < n; k++) rails.push([8.9, foot + k * F]);
    f.box([11.2, foot, 11.36, top], [-1.4, 0], white);
  };
  const long = (f: Front, blank: Point, plan: Bay[]) => {
    bays(f, plan, foot, n, ONE);
    f.wall([blank[0], 0, blank[1], top + 5], stone, [], 0.02);
  };
  // West: tiles at the street end, then long balconies between thin walls.
  onWall(
    m,
    to(b),
    to(c),
    (f) => {
      long(
        f,
        [0, 15],
        [
          ["hole", 15],
          ["tray", 6.2],
          ["pier", 0.4],
          ["tray", 6.2],
          ["pier", 0.4],
          ["tray", 6.2],
          ["pier", 0.4],
          ["tray", 5.6],
          ["pier", 1.6],
        ],
      );
      name(f, 7.6, top + 2.6);
    },
    base,
  );
  // East: glass, trays, glass and the blank end towards the street.
  onWall(
    m,
    to(d),
    to(a),
    (f) => {
      const w = f.wide;
      long(
        f,
        [w - 10, w],
        [
          ["pier", 1.5],
          ["tray", 5.4],
          ["pier", 0.5],
          ["tray", 5.4],
          ["pier", 0.8],
          ["glass", 3],
          ["tray", 4.6],
          ["pier", 0.3],
          ["tray", 4.6],
          ["glass", 3],
          ["pier", 2.8],
          ["hole", 10],
        ],
      );
      f.wall([0, top, w, top + 5], stone);
      f.box([w - 25, top - 1.2, w - 9, top + 0.6], [0, 0.08], paint("#a9a59b"));
      name(f, w - 17, top + 2.8);
    },
    base,
  );
  onWall(m, to(a), to(b), end, base);
  onWall(m, to(c), to(d), end, base);
  const ring = [a, b, c, d].map(to);
  m.solid(
    ring,
    base - 0.4,
    base + foot,
    facade("#8a8d8f", "#3b4a55", {
      pane: 2.4,
      storey: 3.2,
      band: 0.2,
      pier: 0.1,
    }),
    white,
  );
  m.plate({ y: base + top + 1.2, p: ring }, paint("#a8a59d"));
  onWall(
    m,
    to(b),
    to(c),
    (f) => {
      f.wall([15, top, f.wide, top + 1.6], stone);
    },
    base,
  );
}

/** The builder's name high on the blank wall. */
function name(f: Front, x: number, y: number) {
  letters(f.m, "SELECT GROUP", [x, y, 0.05], 0, {
    high: 1.35,
    font: "round",
    color: "#7f8386",
    deep: 0.1,
    side: "#6a6e71",
    wide: 13.5,
  });
}

export function backTowers(m: Street, to: To) {
  dec(
    m,
    to,
    [
      [-1027.2, 1036.5],
      [-1047, 1030.5],
      [-1060.1, 1073.3],
      [-1040.3, 1079.3],
    ],
    20,
  );
  dec(
    m,
    to,
    [
      [-979.7, 1052.8],
      [-999.5, 1046.8],
      [-1012.6, 1089.6],
      [-992.8, 1095.6],
    ],
    23,
  );
  studioOne(m, to);
}
