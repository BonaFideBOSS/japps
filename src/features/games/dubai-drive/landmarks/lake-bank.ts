// Below the Burj Khalifa: the tunnel of lights over the promenade, the floating
// boardwalk from the bank to Burj Park with its two ticket houses, and the
// slatted fence with a hedge at its foot along the gardens.
import { nozzlePoints } from "../lake-show";
import { lamp, type Model, metal, paint, turned, type Vec } from "./coat";
import type { Point } from "./kit";
import {
  between,
  curtain,
  flat,
  groundAt,
  placed,
  placedRich,
  quads,
  Way,
} from "./lake-kit";
import { LIFT } from "./lake-shore";
import { clipped, flags, led, nightLines, ribs } from "./marina-walk-skin";
import { bench, bin, near, pool, type Street, shade } from "./street-kit";
import { letters } from "./street-signs";

export const BANK_AT: Point = [0, 185];

const FLOAT = flags("#d6d3c8", "#a9a69c", 0.5, 0.5, 0.35);
const SIDE = flags("#b9bab4", "#8f918c", 0.5, 0.5, 0.3);
const TUBE = metal("#a3b0a9", 0.25);
const STEEL = metal("#8b8f8c", 0.2);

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
  const rail: Vec[][] = [];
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
        flat(m, [up(a, h), up(b, h), up(c, h), up(d, h)], FLOAT);
        flat(m, [up(b, h), up(a, h), up(a, -0.4), up(b, -0.4)], SIDE);
        flat(m, [up(d, h), up(c, h), up(c, -0.4), up(d, -0.4)], SIDE);
        for (const [p, q] of [
          [a, b],
          [d, c],
        ])
          rail.push([up(p, h), up(q, h)]);
      }
    }
  // Posts and a rope along both sides.
  m.fine = true;
  for (const [a, b] of rail) {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const n = Math.max(Math.round(l / 2.2), 1);
    const at = (t: number, h: number): Vec => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t + h,
      a[2] + (b[2] - a[2]) * t,
    ];
    for (let i = 0; i < n; i++)
      m.bar([at(i / n, 0), at(i / n, 1)], 0.022, STEEL, 4);
    m.bar([at(0, 0.98), at(1, 0.98)], 0.014, TUBE, 3);
    m.bar([at(0, 0.55), at(1, 0.55)], 0.01, TUBE, 3);
  }
  m.fine = false;
}

/** Middle of the tunnel from the mall end to the west. */
const TUNNEL = new Way([
  [55.6, 153.3],
  [41.5, 162],
  [25, 169],
  [10, 174],
  [-5, 177.5],
]);
const CORD = led("#fff0d6", 0.13);
const COOL = led("#cfd8ff", 0.16);

/**
 * Hoops of steel tube, tied by five long tubes; from every hoop a tube slopes
 * down to a row of posts on both sides. Cords with small lamps run lengthwise
 * over the vault and over the wings.
 */
function tunnel(m: Street) {
  const [r, foot, wing] = [2.75, 2.65, 3.4];
  const w = TUNNEL;
  const count = Math.round(w.l / 4.7);
  const spots = Array.from({ length: count + 1 }, (_, i) => (w.l * i) / count);
  /** Place at `a` radians round the hoop, which stands on straight legs. */
  const at = (u: number, side: number, h: number): Vec => {
    const [cx, cz] = w.at(u);
    const [x, z] = w.at(u, side);
    return [x, groundAt(cx, cz) + LIFT + h, z];
  };
  const arch = (u: number, a: number): Vec =>
    at(u, Math.cos(a) * r, foot + Math.sin(a) * r);
  const arc = Array.from({ length: 13 }, (_, i) => (i / 12) * Math.PI);
  for (const u of spots) {
    m.bar(
      [at(u, r, 0), ...arc.map((a) => arch(u, a)), at(u, -r, 0)],
      0.085,
      TUBE,
      7,
    );
    const t = w.along(u);
    const turn = Math.atan2(-t[1], t[0]);
    for (const s of [-1, 1]) {
      const post = at(u, s * (r + wing), 0);
      m.bar([post, at(u, s * (r + wing), foot - 0.9)], 0.09, TUBE, 7);
      m.bar(
        [at(u, s * r, foot), at(u, s * (r + wing), foot - 0.95)],
        0.045,
        TUBE,
        5,
      );
      for (const side of [r, r + wing])
        m.box(at(u, s * side, 0), [0.45, 0.03, 0.45], TUBE, turn);
      near(m, () => shade(m, at(u, s * r, 0), 0.45, 0.45, turn));
    }
    pool(m, at(u, 0, 0), 12, "#ffdf9e", 0.55);
  }
  for (let i = 1; i < spots.length; i++) {
    const [p, q] = [spots[i - 1], spots[i]];
    for (const a of [0, Math.PI / 4, Math.PI / 2, Math.PI * 0.75, Math.PI])
      m.bar([arch(p, a), arch(q, a)], 0.03, TUBE, 5);
  }
  // The veil of light for the view from afar.
  const veil = (y: (k: number, u: number) => Vec, n: number, long: number) => {
    const corners: Vec[] = [];
    const marks: Point[] = [];
    for (let i = 1; i < spots.length; i++)
      for (let k = 0; k < n; k++) {
        const [p, q] = [spots[i - 1], spots[i]];
        const [a, b] = [k / n, (k + 1) / n];
        corners.push(y(a, p), y(a, q), y(b, q), y(b, p));
        marks.push([0, a * long], [1, a * long], [1, b * long], [0, b * long]);
      }
    quads(m, corners, marks, nightLines("#ffe3ae", 0.16, 1, 0.62));
  };
  veil((k, u) => arch(u, k * Math.PI), 10, Math.PI * r);
  for (const s of [-1, 1])
    veil((k, u) => at(u, s * (r + wing * k), foot - 0.95 * k - 0.04), 1, 3.5);
  // The cords themselves close by.
  m.fine = true;
  const cord = (y: (u: number) => Vec, k: number) => {
    const corners: Vec[] = [];
    const marks: Point[] = [];
    for (let i = 1; i < spots.length; i++) {
      const [p, q] = [y(spots[i - 1]), y(spots[i])];
      const e = 0.007;
      corners.push(
        [p[0], p[1] - e, p[2]],
        [q[0], q[1] - e, q[2]],
        [q[0], q[1] + e, q[2]],
        [p[0], p[1] + e, p[2]],
      );
      const [s, t] = [spots[i - 1] + k * 0.37, spots[i] + k * 0.37];
      marks.push([s, 0], [t, 0], [t, 0.01], [s, 0.01]);
    }
    quads(m, corners, marks, k % 5 === 2 ? COOL : CORD);
  };
  for (let k = 0; k <= 44; k++) cord((u) => arch(u, (k / 44) * Math.PI), k);
  for (const s of [-1, 1])
    for (let k = 1; k <= 14; k++)
      cord((u) => at(u, s * (r + (wing * k) / 14), foot - (0.95 * k) / 14), k);
  m.fine = false;
}

const WHITE = paint("#ecebe6", 0.45);
const BLACK = paint("#1b1c1e", 0.2);
const ROOM = lamp("#ffe9c8", 0.5);
/** Ticket house: a white frame round large panes, a black board on its roof. */
function ticketHouse(
  m: Street,
  [x, z]: Point,
  turn: number,
  front: string,
  side: string[],
) {
  m.at(x, groundAt(x, z) + LIFT, z, turn, () => {
    const [w, h] = [2.5, 2.9];
    m.box([0, 0, 0], [w, 0.12, w], BLACK);
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        m.box(
          [s * (w / 2 - 0.1), 0.12, t * (w / 2 - 0.1)],
          [0.2, h, 0.2],
          WHITE,
        );
    m.box([0, 2.25, 0], [w, 0.75, w], WHITE);
    m.box([0, 0.12, 0], [w - 0.1, 0.85, w - 0.1], WHITE);
    m.box([0, 0.97, 0], [w - 0.24, 1.28, w - 0.24], ROOM);
    m.box([0, 0.95, w / 2 + 0.05], [w - 0.3, 0.05, 0.4], WHITE);
    m.box([0, 3, w / 2 - 0.06], [1.6, 0.72, 0.1], BLACK);
    const words = (
      text: string,
      y: number,
      a: number,
      high: number,
      c: string,
    ) =>
      m.at(0, 0, 0, a, () =>
        letters(m, text, [0, y, w / 2 + 0.005], 0, {
          high,
          color: c,
          weight: 700,
          deep: 0.02,
        }),
      );
    letters(m, front, [0, 3.36, w / 2], 0, {
      high: 0.2,
      color: "#ffffff",
      light: "front",
      weight: 700,
    });
    side.forEach((line, i) => {
      words(line, 2.76 - i * 0.32, Math.PI / 2, 0.19, "#3b3d40");
      words(line, 2.76 - i * 0.32, -Math.PI / 2, 0.19, "#3b3d40");
    });
    shade(m, [0, 0, 0], w, w, 0, { dark: 0.5, rim: 0.3 });
    pool(m, [0, 0, 1.6], 5, "#ffe9c8", 0.5);
  });
}

/** Grey picket fence with ball-topped posts beside the ticket houses. */
function pickets(m: Model, path: Point[]) {
  const look = paint("#a7abb0", 0.3);
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const turn = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    const n = Math.max(Math.round(l / 2.2), 1);
    const p = (s: number, h: number): Vec => {
      const t = s / l;
      const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      return [x, groundAt(x, z) + LIFT + h, z];
    };
    for (const h of [0.2, 1.08]) m.bar([p(0, h), p(l, h)], 0.03, look, 4);
    for (let k = 0; k <= n; k++) {
      const s = (l * k) / n;
      m.box(p(s, 0), [0.1, 1.28, 0.1], look, turn);
      turned(
        m,
        p(s, 1.27),
        [
          [0.04, 0],
          [0.075, 0.05],
          [0.055, 0.12],
          [0, 0.14],
        ],
        look,
        8,
      );
      if (k === n) break;
      m.fine = true;
      for (let j = 1; j < 14; j++)
        m.box(p(s + (l / n) * (j / 14), 0.12), [0.05, 1.05, 0.02], look, turn);
      m.fine = false;
    }
  }
}

/** Inner edge of the walk: hedge with violet flowers, and a fence behind it. */
const EDGE = new Way([
  // As far as the pools below the Burj Khalifa reach, beside their outer path.
  [96.5, 110.4],
  [93.75, 114.05],
  [91, 117.65],
  [85.4, 123.5],
  [80.75, 127.6],
  [75.9, 131.8],
  [70.8, 135.9],
  [63.4, 141.3],
  [53, 148.4],
  [34, 160.2],
  [4, 170.6],
  [-27, 172.1],
  [-58, 168.2],
  [-90, 151.4],
]);
const HEDGE = clipped("#4d7a34", "#8b74d8");
const SLATS = ribs("#8b8a80", 0.13, "#3e3f3a");
const POST = metal("#a3a59d", 0.25);

function gardenEdge(m: Street) {
  // Seen along the way the gardens lie on the right, the walk on the left.
  const [walk, back, fence] = [0, 1.05, 1.35].map((d) => EDGE.beside(d));
  const over = (path: Point[], h: number) => (i: number) =>
    groundAt(...path[i]) + LIFT + h;
  const turned = [...walk].reverse();
  curtain(m, turned, over(turned, -0.2), over(turned, 0.62), HEDGE);
  for (let i = 1; i < walk.length; i++) {
    const y = groundAt(...walk[i]) + LIFT + 0.62;
    between(m, back.slice(i - 1, i + 1), walk.slice(i - 1, i + 1), y, HEDGE);
  }
  const line = [...fence].reverse();
  curtain(m, line, over(line, 0.1), over(line, 2.1), SLATS);
  curtain(m, fence, over(fence, 0.1), over(fence, 2.1), SLATS);
  for (let u = 0; u <= EDGE.l; u += 3) {
    const [x, z] = EDGE.at(u, 1.35);
    const t = EDGE.along(u);
    const turn = Math.atan2(-t[1], t[0]);
    m.box([x, groundAt(x, z) + LIFT - 0.1, z], [0.1, 2.32, 0.2], POST, turn);
  }
  m.bar(
    fence.map(([x, z]): Vec => [x, groundAt(x, z) + LIFT + 2.12, z]),
    0.04,
    POST,
    4,
  );
  // Seats of granite and litter bins before the hedge.
  for (let u = 14; u < EDGE.l; u += 21) {
    const [x, z] = EDGE.at(u, -0.75);
    const t = EDGE.along(u);
    const y = groundAt(x, z) + LIFT;
    const turn = Math.atan2(t[1], -t[0]);
    bench(m, [x, y, z], turn, {
      kind: "stone",
      long: u % 2 ? 2 : 3,
      deep: 0.8,
      high: 0.5,
      color: "#55575a",
    });
    if (u % 42 === 14) {
      const [bx, bz] = EDGE.at(u + 4, -0.7);
      bin(m, [bx, groundAt(bx, bz) + LIFT, bz], turn, {
        kind: "slats",
        color: "#5c1f2c",
      });
    }
  }
}

export function bankWalk() {
  return placedRich(BANK_AT, 160, (m) => {
    boardwalk(m);
    tunnel(m);
    gardenEdge(m);
    ticketHouse(m, [90.5, 127.5], -0.75, "LAKE RIDE", [
      "THE DUBAI",
      "FOUNTAIN",
    ]);
    ticketHouse(m, [68.5, 147.5], -0.6, "BOARDWALK", ["THE DUBAI", "FOUNTAIN"]);
    pickets(m, [
      [88.6, 129.4],
      [82.5, 136.2],
      [77.6, 140.6],
      [71.2, 145.6],
    ]);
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
