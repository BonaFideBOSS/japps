// The empty plot beside the deck of Cluster M, where two towers were planned:
// grey sand with a few weeds and one large bush at the white wall, boarded off
// with corrugated sheets; and the printed boards on the far side of the walk.
// Drawn in the axes of the deck, after photographs of December 2026.
import type * as THREE from "three";
import { DECK, type Deck, streetBelow } from "../decks";
import { leaf, type Model, metal, oval, paint, stone, type Vec } from "./coat";
import { type DeckTop, TOP } from "./deck-paint";
import type { Point } from "./kit";
import { Street } from "./street-core";
import { plant } from "./street-green";
import { raw } from "./street-shapes";
import { letters } from "./street-signs";

const SHEET = paint("#c3c6c7", 0.08);
const RUST = paint("#7d6146");
const STEEL = metal("#73797d");
const FOOT = stone("#7f7d78");
const LEAVES = leaf("#b9ba7c");
const WEED = leaf("#7d8458");
const DRY = leaf("#a89264");
const MAROON = paint("#4a2327");
const COVER = paint("#b9b7b0");
const VIOLET = "#4a2c6b";
const DEEP = "#2f1f4f";
const RED = "#b8404a";
const YELLOW = "#e6d322";

/** The boarding, from the balcony of the deck round to its far car park. */
const BOARDED: Point[] = [
  [18.4, -53.9],
  [23.8, -60.9],
  [24, -79.6],
  [21.6, -85.2],
  [17.2, -88],
  [12.9, -88.8],
  [-11.2, -88.1],
  [-21.8, -86.6],
  [-31.9, -83.1],
  [-41.2, -78],
  [-49.4, -71.4],
  [-56.2, -63.4],
  [-59.8, -53],
];
/** Before the parking level of the far car park. */
const FAR: Point[] = [
  [-24.1, -52],
  [-24.1, -29.4],
];
/** Outline of the sand; the deck and its wall close it on the other sides. */
const SAND: Point[] = [
  ...BOARDED,
  [-25.4, -52.6],
  [-25.6, -28.4],
  [7.6, -28.1],
  [7.6, -53.4],
];
/** The printed boards, along the outer side of the walk. */
const PRINTED: Point[] = [
  [36.8, -116.5],
  [28.9, -105.4],
  [21.8, -97.8],
  [13, -96],
  [-11.6, -95.2],
  [-23.6, -93.6],
  [-35, -89.8],
];
const HIGH = 2.25;

const dice = (i: number, k = 0) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Pieces of about `step` metres along a path, straight between the bends. */
function pieces(path: Point[], step: number) {
  return path.slice(1).flatMap((b, i) => {
    const a = path[i];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(Math.round(l / step), 1);
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    return Array.from({ length: n }, (_, k) => ({
      at: [
        a[0] + ((b[0] - a[0]) * k) / n,
        a[1] + ((b[1] - a[1]) * k) / n,
      ] as Point,
      turn,
      long: l / n,
    }));
  });
}

/** Trapezoid ribs of a sheet of steel, `long` metres wide. */
function ribbed(m: Model, long: number, finish: typeof SHEET) {
  const position: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  const n = Math.max(Math.round(long / 0.2), 2);
  const wave = [
    [0, 0],
    [0.36, 0],
    [0.5, 0.034],
    [0.86, 0.034],
  ];
  const line = Array.from({ length: n * 4 + 1 }, (_, i) => {
    const [x, z] = wave[i % 4];
    return [((Math.floor(i / 4) + x) * long) / n, z];
  });
  for (let i = 1; i < line.length; i++) {
    const [[a, p], [b, q]] = [line[i - 1], line[i]];
    const l = Math.hypot(b - a, q - p);
    const first = position.length / 3;
    position.push(a, 0.08, p, b, 0.08, q, b, HIGH, q, a, HIGH, p);
    for (let k = 0; k < 4; k++) normal.push((p - q) / l, 0, (b - a) / l);
    index.push(first, first + 1, first + 2, first, first + 2, first + 3);
  }
  const at = position.flatMap((v, i) =>
    i % 3 === 0 ? [v, position[i + 1]] : [],
  );
  raw(m, { position, normal, at, index, finish });
}

function boarding(
  m: Street,
  line: Point[],
  ground: (x: number, z: number) => number,
) {
  pieces(line, 2.45).forEach(({ at: [x, z], turn, long }, i) => {
    // Next to the walk the sheets are brown inside and hung with leaves outside.
    const leafy = line === BOARDED && i > 1 && i < 15;
    const brown = leafy ? i % 9 !== 0 : i === 27 || i === 40;
    m.at(x, ground(x, z), z, turn, () => {
      const was = m.fine;
      if (leafy)
        m.box([long / 2, 0.12, 0.09], [long, HIGH - 0.02, 0.07], LEAVES);
      m.fine = false;
      m.box(
        [long / 2, 0.08, -0.012],
        [long, HIGH - 0.08, 0.012],
        brown ? RUST : SHEET,
      );
      m.fine = true;
      m.at(0, 0, -0.022, 0, () =>
        m.at(long, 0, 0, Math.PI, () => ribbed(m, long, brown ? RUST : SHEET)),
      );
      m.box([long / 2, HIGH, -0.02], [long, 0.05, 0.08], STEEL);
      // Slanting props on blocks of concrete behind every joint.
      m.box([0, 0, -0.09], [0.06, HIGH, 0.06], STEEL);
      const prop = (from: Vec, to: Vec) => m.bar([from, to], 0.024, STEEL, 4);
      prop([0, 1.55, -0.12], [0, 0.2, -0.95]);
      prop([0, 0.95, -0.12], [0, 0.2, -0.95]);
      m.box([0, 0, -0.98], [0.42, 0.24, 0.42], FOOT);
      m.box([0, 0, -0.16], [0.42, 0.2, 0.3], FOOT);
      m.fine = was;
    });
  });
}

/** Violet and red boards with the words of the district. */
function printed(m: Street, ground: (x: number, z: number) => number) {
  pieces(PRINTED, 3.9).forEach(({ at: [x, z], turn, long }, i) => {
    const kind = i % 4;
    const color = [VIOLET, "#5b3a86", DEEP, RED][kind];
    m.at(x, ground(x, z), z, turn, () => {
      m.box([long / 2, 0.1, 0], [long, 2.3, 0.05], paint(color, 0.12));
      m.box([long / 2, 0, -0.03], [long, 0.12, 0.1], paint("#6f6b66"));
      const lines: [string[], number, string, number][] = [
        [["JLT"], 0.85, YELLOW, 1.2],
        [["Easy-going.", "Hard-working."], 0.3, "#e9d9a8", 1.35],
        [["Full of", "soul"], 0.62, "#f1ecf6", 1.45],
        [["Jogging.", "Lunching.", "Tai Chi."], 0.3, "#f0c36a", 1.55],
      ];
      const [list, high, ink, top] = lines[kind];
      list.forEach((words, k) => {
        letters(
          m,
          words,
          [long / 2, top - (k - (list.length - 1) / 2) * high * 1.45, 0.032],
          0,
          { high, color: ink, font: kind ? "round" : "heavy" },
        );
      });
    });
  });
}

/** Sand, weeds, the bush, a cover and the plate on the wall. */
function ground(m: Street, height: (x: number, z: number) => number) {
  m.fine = true;
  for (let i = 0; i < 90; i++) {
    const [x, z] = [-46 + dice(i) * 66, -84 + dice(i, 1) * 54];
    const right = z < -54 ? 22 : 6;
    if (x > right || (x < -24 && z > -56)) continue;
    if (Math.hypot(x + 6, z + 52) > 46) continue;
    const r = 0.09 + dice(i, 2) ** 2 * 0.24;
    m.tower(
      [
        { y: height(x, z), p: tuft(x, z, r * 1.25, i) },
        { y: height(x, z) + r * 0.32, p: tuft(x, z, r * 0.5, i) },
      ],
      i % 3 ? WEED : DRY,
      i % 3 ? WEED : DRY,
    );
  }
  for (let i = 0; i < 46; i++) {
    const [x, z] = [-22 + dice(i, 5) * 27, -52 + dice(i, 6) * 22];
    const s = 0.05 + dice(i, 7) * 0.1;
    m.box([x, height(x, z), z], [s * 1.4, s * 0.6, s], FOOT, i);
  }
  m.box([-13.5, height(-13.5, -36), -36], [1.1, 0.03, 1.1], COVER, 0.4);
  m.fine = false;
  // The Sodom apple at the wall, and the plate beside it.
  for (const [x, z, wide, high] of [
    [1.6, -30.4, 2.6, 2.1],
    [0.3, -30.1, 2, 1.6],
    [2.7, -30.9, 1.7, 1.4],
  ])
    plant(m, [x, height(x, z), z], "bush", { wide, high, green: "grey" });
  m.box([-4.2, -2.1, -28.62], [1.05, 1.05, 0.03], MAROON);
}

const tuft = (x: number, z: number, r: number, i: number) =>
  oval(r, r * (0.6 + dice(i, 3) * 0.4), 7, i).map(
    ([u, v]): Point => [x + u, z + v],
  );

/** Everything on the plot; the sand itself goes to the ground of the deck. */
export function emptyPlot(top: DeckTop, deck: Deck): THREE.Object3D[] {
  const height = (x: number, z: number) =>
    -DECK + streetBelow(deck, x, z) + 0.12;
  top.add(SAND, height, TOP.sand);
  const m = new Street(190);
  boarding(m, BOARDED, height);
  boarding(m, FAR, height);
  printed(m, height);
  ground(m, height);
  return m.build().children.slice();
}
