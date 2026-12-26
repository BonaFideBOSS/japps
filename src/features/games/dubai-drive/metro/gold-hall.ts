// Halls over the stairs of the underground stations of Route 2020: a box of
// dark blue glass in a golden ribbon. The ribbon is the roof; at each end it
// folds down on one side and stands on the ground, on the other side of the
// hall than at the opposite end. From there its edge climbs back to the roof
// in a slanting curve, and rounded windows are cut into it. Drawn after
// photographs of Jumeirah Golf Estates and Dubai Investment Park.

import * as THREE from "three";
import {
  type Finish,
  facade,
  finned,
  lamp,
  Model,
  metal,
  paint,
  panels,
  paved,
  rect,
  type Vec,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";

export const SKIN = panels("#97804f", 3, 1.9, 0, 0.55);
export const RIM = metal("#a08350", 0.5);
export const SOFFIT = panels("#7d6239", 3, 2.4, 0, 0.8);
export const GLASS = finned("#77838c", "#152f50", 3, 1.55);
export const FINE_GLASS = finned("#77838c", "#102238", 3, 0.56);
export const BLADE = metal("#9aa3a8", 0.2);
export const RAILING = metal("#8fa3a1");
const PLINTH = paint("#aca79d", 0.2);
const STEP = paved("#b5b0a6", 1.2, 0.4, 0.3);
const LID = paint("#c9c6be");
const STEEL = metal("#c6cacb", 0.3);
const DOORS = facade("#aab0b2", "#3f5a60", {
  pane: 1.45,
  storey: 3,
  band: 0.06,
  pier: 0.06,
  depth: 0.15,
});
const BOARD = lamp("#14244f", 0.7);
const LETTERS = lamp("#f3f5f8", 1);

export interface Ribbon {
  length: number;
  width: number;
  height: number;
  /** Metres of the golden side on the ground, and from there up to the roof. */
  foot: number;
  run: number;
  /** Radius of the folds, and how far the ends reach out over their feet. */
  fold: number;
  reach: number;
  /** Rounded windows: corners in metres from the end and shares of the height. */
  windows?: Point[][];
  /** The other way round: the fold at +x stands on the +z side. */
  flip?: boolean;
}

/** Straight lines between points in rising order of their first number. */
const between = (points: Point[]) => (x: number) => {
  let i = 1;
  while (i < points.length - 1 && points[i][0] < x) i++;
  const [[a, b], [c, d]] = [points[i - 1], points[i]];
  return b + (d - b) * Math.min(Math.max((x - a) / (c - a), 0), 1);
};

/** Share of the way from the foot to the roof, by share of the height. */
const CLIMB: Point[] = [
  [0, 0],
  [0.2, 0.05],
  [0.45, 0.14],
  [0.64, 0.24],
  [0.78, 0.36],
  [0.88, 0.51],
  [0.95, 0.71],
  [1, 1],
];
const climb = between(CLIMB);
const climbed = between(CLIMB.map(([a, b]): Point => [b, a]));
/** How far an end stands back from its tip, by share of the height. */
const stand = between([
  [0, 1],
  [0.5, 0.78],
  [0.75, 0.55],
  [0.9, 0.25],
  [1, 0],
]);

/** Corners of a shape rounded off by r metres. */
function rounded(path: THREE.Path, corners: Point[], r: number) {
  corners.forEach((b, i) => {
    const a = corners[(i + corners.length - 1) % corners.length];
    const c = corners[(i + 1) % corners.length];
    const near = (p: Point): Point => {
      const l = Math.hypot(p[0] - b[0], p[1] - b[1]);
      const t = Math.min(r / l, 0.48);
      return [b[0] + (p[0] - b[0]) * t, b[1] + (p[1] - b[1]) * t];
    };
    const [p, q] = [near(a), near(c)];
    if (i) path.lineTo(...p);
    else path.moveTo(...p);
    path.quadraticCurveTo(...b, ...q);
  });
  path.closePath();
  return path;
}

/** The golden ribbon around a hall that is `length` along x. */
export function ribbon(
  m: Model,
  {
    length,
    width,
    height: h,
    foot,
    run,
    fold: r,
    reach,
    windows = [],
    flip = false,
  }: Ribbon,
) {
  const half = length / 2;
  const w = width / 2;
  const shoulder = h - r;
  const brow = h - r * 0.55;
  const thick = 0.42;
  const back = (y: number) => -half + reach * stand(y / h);
  const slant = (y: number) => -half + reach + foot + run * climb(y / brow);
  const lean = (y: number) => 1.1 * (1 - y / shoulder);

  for (const s of [1, -1]) {
    // One half of the ribbon, from the ridge down one side; the other half is
    // the same after half a turn.
    const place = ([x, y, z]: Vec): Vec => [s * x, y, s * z * (flip ? -1 : 1)];
    const mesh = (
      points: Vec[],
      index: number[],
      finish: Finish,
      at?: Point[],
    ) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(points.flatMap(place), 3),
      );
      const turned = index.slice();
      if (flip)
        for (let i = 0; i < turned.length; i += 3)
          [turned[i + 1], turned[i + 2]] = [turned[i + 2], turned[i + 1]];
      g.setIndex(turned);
      g.computeVertexNormals();
      if (at)
        g.setAttribute("uv", new THREE.Float32BufferAttribute(at.flat(), 2));
      m.add(g, finish);
    };
    const pipe = (points: Vec[], radius: number, steps = points.length * 2) =>
      m.add(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(
            points.map((p) => new THREE.Vector3(...place(p))),
          ),
          steps,
          radius,
          6,
        ),
        RIM,
      );

    const [x0, x1] = [back(shoulder), slant(shoulder)];
    const columns = [
      ...Array.from({ length: 9 }, (_, i) => x0 + ((x1 - x0) * i) / 8),
      ...Array.from(
        { length: 10 },
        (_, i) => x1 + ((half - x1) * (i + 1)) / 10,
      ),
    ];
    const rows = 7;
    /** Row 0 is the ridge, row 1 the start of the fold. */
    const skin = (x: number, j: number, d: number): Vec => {
      const y =
        x <= x1
          ? shoulder
          : Math.max(
              brow * climbed(Math.min((x - slant(0)) / run, 1)),
              shoulder,
            );
      const low = Math.asin(Math.min((y - shoulder) / r, 1));
      const a =
        Math.PI / 2 - ((Math.PI / 2 - low) * Math.max(j - 1, 0)) / (rows - 1);
      const top = shoulder + r * Math.sin(a);
      const f = Math.max(1 - (x - x0) / (x1 - x0), 0);
      return [
        x - f * (x0 - back(top)),
        shoulder + (r - d) * Math.sin(a),
        j ? w - r + (r - d) * Math.cos(a) : 0,
      ];
    };
    const n = columns.length;
    for (const d of [0, thick]) {
      const points: Vec[] = [];
      const index: number[] = [];
      for (let j = 0; j <= rows; j++)
        for (let i = 0; i < n; i++) {
          points.push(skin(columns[i], j, d));
          if (!i || !j) continue;
          const k = j * n + i;
          index.push(
            ...(d
              ? [k - n - 1, k - n, k, k - n - 1, k, k - 1]
              : [k - n - 1, k, k - n, k - n - 1, k - 1, k]),
          );
        }
      mesh(points, index, d ? SOFFIT : SKIN);
    }

    // The side below the fold is flat and may have windows.
    const wall = new THREE.Shape();
    const steps = 8;
    const heights = Array.from(
      { length: steps + 1 },
      (_, i) => (shoulder * i) / steps,
    );
    wall.moveTo(back(0), 0);
    for (const y of heights) wall.lineTo(slant(y), y);
    for (const y of [...heights].reverse()) wall.lineTo(back(y), y);
    const holes = windows.map((q) =>
      rounded(
        new THREE.Path(),
        q.map(([x, y]): Point => [back(y * h) + x, y * h]),
        2.1,
      ),
    );
    wall.holes.push(...holes);
    const flat = new THREE.ShapeGeometry(wall, 5);
    const at = flat.getAttribute("position").array;
    const faces = Array.from(flat.index?.array ?? []);
    for (const d of [0, thick]) {
      const points: Vec[] = [];
      for (let i = 0; i < at.length; i += 3)
        points.push([at[i], at[i + 1], w - lean(at[i + 1]) - d]);
      const index = d
        ? faces.map((_, i) => faces[i - (i % 3) + [0, 2, 1][i % 3]])
        : faces;
      mesh(points, index, d ? SOFFIT : SKIN);
    }

    // Rounded edges all the way round.
    const mid = thick / 2;
    const edge = thick * 0.62;
    const side = (x: number, y: number): Vec => [x, y, w - lean(y) - mid];
    pipe(
      Array.from({ length: rows + 1 }, (_, j) => skin(half, j, mid)),
      edge,
    );
    const [cx, cy, cz] = place(skin(half, rows, mid));
    m.add(
      new THREE.SphereGeometry(edge * 1.05, 8, 6).translate(cx, cy, cz),
      RIM,
    );
    pipe(
      [
        ...columns
          .slice(8)
          .reverse()
          .map((x) => skin(x, rows, mid)),
        ...heights
          .slice(0, -1)
          .reverse()
          .map((y) => side(slant(y), y)),
      ],
      edge,
    );
    pipe(
      [
        ...Array.from({ length: rows + 1 }, (_, j) => skin(x0, j, mid)),
        ...heights
          .slice(0, -1)
          .reverse()
          .map((y) => side(back(y), y)),
      ],
      edge,
    );
    for (const q of holes) {
      const line = q.getPoints(4).map((p) => side(p.x, p.y));
      pipe(line, edge * 0.8, line.length);
    }
  }
}

/** The narrow, tall halls beside the main road of Dubai Investment Park. */
const SLIM: HallOptions = {
  height: 11.4,
  fold: 3,
  flip: true,
  foot: 0.56,
  forecourt: 2.5,
  windows: [
    [
      [3.4, 0.2],
      [9, 0.2],
      [10.6, 0.66],
      [2.8, 0.66],
    ],
    [
      [12.4, 0.2],
      [17.6, 0.2],
      [19.4, 0.66],
      [13.6, 0.66],
    ],
  ],
};

export interface HallOptions {
  /** Top of the roof above the floor. */
  height?: number;
  /** Radius of the folds of the roof. */
  fold?: number;
  flip?: boolean;
  windows?: Point[][];
  /** Shares of the length that the golden side takes on the ground. */
  foot?: number;
  /** Metres from the glass to the tip of the roof. */
  reach?: number;
  /** Metres of paving in front of the doors before the steps begin. */
  forecourt?: number;
}

/**
 * A hall with its doors at +x; both sides are alike after half a turn. `l` and
 * `w` are the size of the roof; steps and platform reach further at +x.
 */
export function goldHall(
  l: number,
  w: number,
  options: HallOptions = w < 14 ? SLIM : {},
) {
  const {
    height: h = 10.6,
    fold = 2,
    flip = false,
    reach = 4,
    foot = 0.36,
    forecourt = 4.5,
    windows = [
      [
        [3.4, 0.2],
        [9.2, 0.2],
        [11.2, 0.62],
        [2.8, 0.62],
      ],
    ],
  } = options;
  const m = new Model(700);
  const floor = 0.75;
  const [a, b] = [l / 2 - reach, w / 2 - 1.5];
  const eaves = h - 2;
  m.at(0, floor, 0, 0, () => {
    ribbon(m, {
      length: l,
      width: w,
      height: h,
      foot: l * foot,
      run: l - reach - l * foot - 1,
      fold,
      reach,
      windows,
      flip,
    });
    const split = eaves * 0.6;
    m.solid(rect(a * 2, b * 2), 0, split, GLASS, LID);
    m.solid(rect(a * 2, b * 2), split, eaves + 0.9, FINE_GLASS, LID);
    // Below the tips of the roof its underside slopes to the glass.
    for (const s of [1, -1])
      m.sheet(
        16,
        1,
        (p, q) => {
          // Points crowd towards the folds, whose inside they follow.
          const z = Math.sin((p - 0.5) * Math.PI) * (w / 2 - 0.5);
          const out = Math.max(Math.abs(z) - (w / 2 - fold), 0);
          const y = h - fold + Math.sqrt((fold - 0.3) ** 2 - out ** 2 || 0);
          return [
            s * (l / 2 - 0.15 - q * (reach - 0.1)),
            y + (Math.min(eaves, y) - y) * q,
            s * z,
          ];
        },
        SOFFIT,
        [w, reach],
      );
    m.box([a + 0.05, 0, 0], [0.3, 2.9, 4.3], DOORS);
    m.box([a + 0.3, 2.9, 0], [0.9, 0.18, 4.8], STEEL);
    m.box([a + 0.45, 3.1, 0], [0.3, 0.5, 4.4], BOARD);
    m.fine = true;
    m.box([a + 0.62, 3.24, 0], [0.04, 0.22, 2.6], LETTERS);
    for (const z of [-2.2, 2.2])
      m.box([a + 0.2, 0, z], [0.5, 2.9, 0.16], STEEL);
    const rows = [0.22, 0.4, ...[0.6, 0.67, 0.74, 0.81, 0.88, 0.95]];
    for (const t of rows)
      for (const s of [1, -1]) {
        const y = eaves * t;
        m.box([s * (a + 0.16), y, 0], [0.34, 0.07, b * 2 + 0.7], BLADE);
        m.box([0, y, s * (b + 0.16)], [a * 2, 0.07, 0.34], BLADE);
      }
    m.fine = false;
  });
  // The hall stands on a low platform with steps along its whole front.
  m.solid(rect(l + 0.6, w + 1.2), -1.2, floor, PLINTH, STEP);
  const front = l / 2 + 0.3;
  const deep = Math.max(forecourt - 0.3, 0);
  const slab = (from: number, to: number, half: number, y: number) =>
    m.solid(
      [
        [from, -half],
        [to, -half],
        [to, half],
        [from, half],
      ],
      -1.2,
      y,
      PLINTH,
      STEP,
    );
  if (deep) slab(front, front + deep, w / 2 + 0.6, floor);
  // More of them than level ground would need.
  for (let i = 1; i < 10; i++)
    slab(
      front + deep + (i - 1) * 0.42,
      front + deep + i * 0.42,
      w / 2 - 0.4,
      floor - i * 0.15,
    );
  m.fine = true;
  for (const s of [1, -1]) {
    const z = s * (w / 2 + 0.45);
    m.box(
      [l * 0.25 + deep / 2, floor, z],
      [l * 0.5 + deep, 1.1, 0.06],
      RAILING,
    );
  }
  m.fine = false;
  return m;
}
