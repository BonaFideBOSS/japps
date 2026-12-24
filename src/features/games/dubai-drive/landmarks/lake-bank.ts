// Below the Burj Khalifa: the floating boardwalk from the bank to Burj Park and
// the tunnel of lights over the promenade, as in pictures of the evening of 2026.
import { nozzlePoints } from "../lake-show";
import { lamp, type Model, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { flat, groundAt, placed } from "./lake-kit";

export const BANK_AT: Point = [0, 185];

const TOP = paint("#a9a2a6", 0.3);
const CUBES = paint("#c9a45a", 0.55);
const GOLD = metal("#cdb06a", 0.9);
const BEAD = lamp("#ffd77f", 1);
const LINE = lamp("#d8b567", 0.6);

/** The boardwalk in pieces between its two long edges, as mapped. */
const EDGES: [Point[], Point[]][] = [
  [
    [
      [75.4, 148.1],
      [83.9, 167.4],
    ],
    [
      [68.3, 151.2],
      [73.7, 163.6],
    ],
  ],
  [
    [
      [83.9, 167.4],
      [-25.3, 215],
    ],
    [
      [73.7, 163.6],
      [-37.6, 212.1],
    ],
  ],
  [
    [
      [-25.3, 215],
      [-18.4, 230.8],
      [-29.9, 235.8],
    ],
    [
      [-37.6, 212.1],
      [-41, 227.9],
      [-42.1, 235.1],
    ],
  ],
  [
    [
      [-29.9, 235.8],
      [-5.1, 300.1],
    ],
    [
      [-42.1, 235.1],
      [-13.4, 300.7],
    ],
  ],
];

function boardwalk(m: Model) {
  // Afloat: a hand above the water, which follows the ground of the map.
  const up = ([x, z]: Point, h: number): Vec => [
    x,
    Math.max(groundAt(x, z), 0) + h,
    z,
  ];
  for (const [left, right] of EDGES)
    for (let i = 1; i < left.length; i++) {
      const l = Math.hypot(
        left[i][0] - left[i - 1][0],
        left[i][1] - left[i - 1][1],
      );
      const n = Math.max(Math.round(l / 9), 1);
      const at = (side: Point[], t: number): Point => [
        side[i - 1][0] + (side[i][0] - side[i - 1][0]) * t,
        side[i - 1][1] + (side[i][1] - side[i - 1][1]) * t,
      ];
      for (let k = 0; k < n; k++) {
        const [a, b, c, d] = [
          at(left, k / n),
          at(left, (k + 1) / n),
          at(right, (k + 1) / n),
          at(right, k / n),
        ];
        const h = 0.5;
        flat(m, [up(a, h), up(b, h), up(c, h), up(d, h)], TOP);
        flat(m, [up(b, h), up(a, h), up(a, -0.4), up(b, -0.4)], CUBES);
        flat(m, [up(d, h), up(c, h), up(c, -0.4), up(d, -0.4)], CUBES);
      }
    }
}

/** Middle of the promenade, from west to east. */
const PATH: Point[] = [
  [-52, 174.4],
  [-36, 177.6],
  [-20, 178.8],
  [-4, 177.4],
  [12, 173.6],
  [27, 168.4],
  [39, 163],
];

/** Hoops of steel with a net of small lights between them. */
function tunnel(m: Model) {
  const [r, foot] = [3.4, 1.9];
  const hoops: { p: Point; n: Point }[] = [];
  PATH.slice(1).forEach((b, i) => {
    const a = PATH[i];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n: Point = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    const count = Math.round(l / 5.2);
    for (let k = i ? 1 : 0; k <= count; k++) {
      const t = k / count;
      hoops.push({
        p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
        n,
      });
    }
  });
  const point = ({ p, n }: (typeof hoops)[0], a: number): Vec => {
    const y = groundAt(...p) + 0.15;
    // Upright below, a half circle above.
    const [s, h] =
      a < 0
        ? [r, foot + a]
        : a > Math.PI
          ? [-r, foot - (a - Math.PI)]
          : [Math.cos(a) * r, foot + Math.sin(a) * r];
    return [p[0] + n[0] * s, y + h, p[1] + n[1] * s];
  };
  const arc = Array.from({ length: 9 }, (_, i) => (i / 8) * Math.PI);
  for (const h of hoops)
    m.bar(
      [
        point(h, -foot),
        ...arc.map((a) => point(h, a)),
        point(h, Math.PI + foot),
      ],
      0.07,
      GOLD,
      4,
    );
  hoops.slice(1).forEach((h, i) => {
    for (const a of [0.05, 0.6, 1.2, 1.94, 2.54, 3.09])
      m.bar([point(hoops[i], a), point(h, a)], 0.035, LINE, 3);
    m.fine = true;
    for (let k = 0; k < 90; k++) {
      const [t, u] = [(k * 0.618) % 1, (k + 0.5) / 90];
      const a = u * Math.PI;
      const [p, q] = [point(hoops[i], a), point(h, a)];
      const at = p.map((v, j) => v + (q[j] - v) * t) as Vec;
      const e = 0.035;
      flat(
        m,
        [
          [at[0] - e, at[1], at[2]],
          [at[0], at[1] - e, at[2] - e],
          [at[0] + e, at[1], at[2]],
          [at[0], at[1] + e, at[2] + e],
        ],
        BEAD,
      );
    }
    m.fine = false;
  });
}

export function bankWalk() {
  return placed(BANK_AT, 160, (m) => {
    boardwalk(m);
    tunnel(m);
  });
}

/** Heads of the fountain that stay above the water between the shows. */
export const HEADS_AT: Point = [140, 185];
export const fountainHeads = () =>
  placed(HEADS_AT, 260, (m) => {
    m.fine = true;
    const dark = paint("#23292c");
    for (const [x, z] of nozzlePoints(11)) {
      const y = Math.max(groundAt(x, z), 0);
      m.box([x, y - 0.3, z], [0.34, 0.7, 0.34], dark, x);
    }
    m.fine = false;
  });
