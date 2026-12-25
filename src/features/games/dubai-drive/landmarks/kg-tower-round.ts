// The round tower of KG Tower: bands of mirror glass between white panels, a
// strip of polished steel under every pane, and the salmon drum with its rings,
// neck and mast above the roof.
import { chrome, type Finish, facade, metal, paint, turned } from "./coat";
import { Faces } from "./jlt-kit";
import { count, floor, Skin } from "./kg-kit";
import type { Point } from "./kit";
import type { Street } from "./street-kit";

const [U, V] = [-0.35, 3.72];
/** Fifteen flat panels go round from the first pier to the one at the back. */
const FACETS = 15;
const corner = (i: number, r: number): Point => {
  const t = ((95 - (212 * i) / FACETS) * Math.PI) / 180;
  return [U - r * Math.cos(t), -(V + r * Math.sin(t))];
};
const ring = (r: number) => count(0, FACETS).map((i) => corner(i, r));

/** Foot and head of the glass on every floor. */
const GLASS: Point[] = [
  [7.4, 10.05],
  ...count(2, 15).map((k): Point => [floor(k) + 0.95, floor(k) + 3.45]),
  [62.2, 64],
  [65, 67.4],
  [68.6, 71],
  [72.3, 74.8],
];
const HEAD = 76.9;

const steel = chrome("#d4d6d6");
const dark = metal("#3f444a");
const gold = metal("#a8925a", 0.1);

export function roundTower(m: Street, skin: Finish) {
  const [panels, glass, strips] = [new Skin(), new Skin(), new Faces()];
  const [ledges, bars] = [new Faces(), new Faces()];
  const [outer, inner, edge] = [ring(4.55), ring(4.42), ring(4.57)];
  GLASS.forEach(([y0, y1], k) => {
    const from = k ? GLASS[k - 1][1] : 5.4;
    const up = GLASS[k + 1] ? 0 : HEAD;
    for (let i = 0; i < FACETS; i++) {
      const [a, b] = [outer[i], outer[i + 1]];
      const band = (lo: number, hi: number) =>
        panels.quad(
          [
            [a[0], lo, a[1]],
            [b[0], lo, b[1]],
            [b[0], hi, b[1]],
            [a[0], hi, a[1]],
          ],
          [i, 0.4, i + 1, 0.4, i + 1, 1.3, i, 1.3],
        );
      band(from, y0 - 0.14);
      if (up) band(y1, up);
      const [c, d] = [inner[i], inner[i + 1]];
      const [s, t] = [i * 1.1, k * 2.5];
      glass.quad(
        [
          [c[0], y0, c[1]],
          [d[0], y0, d[1]],
          [d[0], y1, d[1]],
          [c[0], y1, c[1]],
        ],
        [s, t + 0.004, s + 1.099, t + 0.004, s + 1.099, t + 2.49, s, t + 2.49],
      );
      // Upper and lower side of the panels, where they stand before the glass.
      for (const y of [y0 - 0.14, y1])
        ledges.quad(
          [a[0], y, a[1]],
          [b[0], y, b[1]],
          [d[0], y, d[1]],
          [c[0], y, c[1]],
        );
    }
    strips.band(edge, y0 - 0.15, y0 - 0.01);
    bars.band(ring(4.44), y1 - 0.66, y1 - 0.61);
  });
  panels.into(m, skin);
  glass.into(
    m,
    facade("#454c54", "#3d4a5a", {
      pane: 1.1,
      storey: 2.5,
      band: 0,
      pier: 0.018,
      depth: 0.03,
    }),
  );
  strips.into(m, steel);
  ledges.into(m, paint("#bfb9ad", 0.05));
  m.fine = true;
  bars.into(m, dark);
  // Windows that open on the top floor have yellow frames.
  for (const i of [1, 4, 8]) {
    const [a, b] = [corner(i, 4.46), corner(i + 1, 4.46)];
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    m.at((a[0] + b[0]) / 2, 73.2, (a[1] + b[1]) / 2, turn, () => {
      for (const [x, y, w, h] of [
        [-0.47, 0, 0.09, 1.5],
        [0.47, 0, 0.09, 1.5],
        [0, 0, 1.03, 0.09],
        [0, 1.41, 1.03, 0.09],
      ])
        m.box([x, y, 0.02], [w, h, 0.07], gold);
    });
  }
  m.fine = false;
}

const SALMON = "#c18f79";
/** Drum, neck and mast; every part stands on the axis of the round tower. */
export function drum(m: Street) {
  const at: [number, number, number] = [U, 0, -V];
  const salmon = paint(SALMON, 0.12);
  const grey = paint("#98989a", 0.12);
  const deep = paint("#574741", 0.05);
  const shade = paint("#4a4d50", 0.05);
  const tube = (r: number, y0: number, y1: number, f: Finish, sides = 30) =>
    turned(
      m,
      at,
      [
        [r, y0],
        [r, y1],
      ],
      f,
      sides,
    );
  /** A flat hoop that stands `out` before the wall behind it. */
  const hoop = (r: number, y0: number, high = 0.33, out = 0.24) =>
    turned(
      m,
      at,
      [
        [r - out, y0],
        [r, y0],
        [r, y0 + high],
        [r - out, y0 + high],
      ],
      grey,
      30,
    );
  hoop(4.64, HEAD, 0.4, 0.5);
  tube(4.2, HEAD + 0.4, 78, salmon);
  tube(4.2, 78, 79.47, deep);
  for (const y of [78, 78.56, 79.14]) hoop(4.42, y);
  tube(4.2, 79.47, 83, salmon);
  tube(4.16, 83, 86.2, shade);
  for (const [y, r] of [
    [83.3, 4.42],
    [84.07, 4.42],
    [84.9, 4.38],
    [85.77, 4.28],
  ])
    hoop(r, y);
  turned(
    m,
    at,
    [
      [4.05, 86.1],
      [3.4, 86.5],
      [2.3, 86.7],
    ],
    paint("#8d8f8f", 0.05),
    30,
  );
  tube(2.25, 86.6, 90.2, shade, 24);
  for (const [y, r] of [
    [87.3, 2.55],
    [88.15, 2.55],
    [89, 2.5],
    [89.85, 2.38],
  ])
    hoop(r, y, 0.3);
  turned(
    m,
    at,
    [
      [2.35, 90.15],
      [1.5, 90.45],
      [0.78, 90.6],
      [0.78, 93.9],
      [0.42, 94],
      [0.42, 96.8],
      [0.3, 97],
      [0, 97.05],
    ],
    salmon,
    18,
  );
  m.bar(
    [
      [U, 97, -V],
      [U, 100.6, -V],
    ],
    0.09,
    metal("#c9c5bd"),
    6,
    0.05,
  );
  // Pale joints of its panels, and one dark hole for the machinery.
  const place = (deg: number, r: number): [Point, number] => {
    const t = (deg * Math.PI) / 180;
    return [
      [U - r * Math.cos(t), -(V + r * Math.sin(t))],
      Math.atan2(-Math.cos(t), -Math.sin(t)),
    ];
  };
  m.fine = true;
  for (const deg of count(0, 23).map((i) => i * 15 + 4)) {
    const [[x, z], turn] = place(deg, 4.19);
    for (const [y, h] of [
      [HEAD + 0.4, 0.7],
      [79.47, 3.53],
    ])
      m.box([x, y, z], [0.045, h, 0.04], paint("#e2c4b2", 0.1), turn);
  }
  m.fine = false;
  const [[x, z], turn] = place(11, 4.15);
  m.box([x, 79.95, z], [1.2, 1.7, 0.2], paint("#15181c"), turn);
}
