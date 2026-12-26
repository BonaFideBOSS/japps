// Garden walls round the block of Dream Tower: pale concrete with a figure of two
// lying hearts and fish tails sunk into every panel, the raised bed before them,
// date palms and a garden lamp behind, old kerbs left in the paving, and the tent
// roof at the end of the passage. After photographs from the street, December 2026.
import * as THREE from "three";
import { fabric, lamp, paint, paved, turned, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { before } from "./marsa-kit";
import { palm } from "./street-green";
import { near as close, pool, rod, type Street } from "./street-kit";

type To = (p: Point) => Point;

const STONE = paint("#dedcd4", 0.14);
/** Bottom of a groove, its edge in the shade and its edge in the light. */
const SUNK = paint("#bdbab1", 0.1);
const DARK = paint("#77746c", 0.03);
const LIGHT = paint("#f0eee7", 0.18);

/**
 * Outline of the groove from the middle of the top to the middle of the bottom,
 * right half; metres from the middle of a panel. The left half mirrors it.
 */
const FIGURE: Point[] = [
  [0, 0.248],
  [0.044, 0.327],
  [0.126, 0.38],
  [0.204, 0.391],
  [0.292, 0.362],
  [0.36, 0.289],
  [0.412, 0.184],
  [0.459, 0.108],
  [0.511, 0.058],
  [0.575, 0.038],
  [0.628, 0.058],
  [0.64, 0.108],
  [0.607, 0.158],
  [0.552, 0.164],
  [0.549, 0.196],
  [0.599, 0.222],
  [0.672, 0.207],
  [0.721, 0.152],
  [0.733, 0.085],
  [0.704, 0.015],
  [0.745, -0.055],
  [0.73, -0.155],
  [0.672, -0.219],
  [0.599, -0.234],
  [0.54, -0.201],
  [0.531, -0.149],
  [0.575, -0.164],
  [0.631, -0.14],
  [0.651, -0.088],
  [0.616, -0.047],
  [0.555, -0.038],
  [0.494, -0.061],
  [0.453, -0.114],
  [0.409, -0.201],
  [0.35, -0.301],
  [0.277, -0.374],
  [0.19, -0.403],
  [0.102, -0.383],
  [0.038, -0.324],
  [0, -0.248],
];

/** One heart that stands at the height of the wall within the groove. */
const HEART: Point[] = [
  [0.242, 0.085],
  [0.19, 0.041],
  [0.131, 0.035],
  [0.073, 0.079],
  [0.053, 0.152],
  [0.067, 0.248],
  [0.131, 0.304],
  [0.204, 0.312],
  [0.283, 0.274],
  [0.336, 0.181],
  [0.388, 0.085],
  [0.461, -0.023],
  [0.388, -0.12],
  [0.342, -0.219],
  [0.277, -0.292],
  [0.19, -0.321],
  [0.102, -0.301],
  [0.044, -0.242],
  [0.023, -0.169],
  [0.044, -0.091],
  [0.102, -0.044],
  [0.175, -0.044],
  [0.222, -0.073],
  [0.24, -0.111],
  [0.219, -0.023],
];

const STAR: Point[] = [
  [0, 0.062],
  [0.016, 0.014],
  [0.05, 0],
  [0.016, -0.014],
  [0, -0.062],
  [-0.016, -0.014],
  [-0.05, 0],
  [-0.016, 0.014],
];

const mirrored = (line: Point[]) =>
  line.map(([x, y]): Point => [-x, y]).reverse();

/** A flat piece of any outline on a wall, in triangles. */
export function piece(f: Faces, outline: Point[], [x, y, z]: Vec, k: number) {
  const ring = outline.map(([u, v]) => new THREE.Vector2(u, v));
  if (!THREE.ShapeUtils.isClockWise(ring)) ring.reverse();
  ring.reverse();
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(ring, [])) {
    const [p, q, r] = [a, b, c].map(
      (i): Vec => [x + ring[i].x * k, y + ring[i].y * k, z],
    );
    f.quad(p, q, r, r);
  }
}

/**
 * The edges of a groove: dark where the wall above throws its shade into it, light
 * where the edge looks up. `out` is the side of the outline that lies deeper.
 */
function edges(
  [dark, light]: [Faces, Faces],
  outline: Point[],
  [x, y, z]: Vec,
  k: number,
  deeper: "inside" | "outside",
) {
  const area = outline.reduce((sum, [ax, ay], i) => {
    const [bx, by] = outline[(i + 1) % outline.length];
    return sum + ax * by - bx * ay;
  }, 0);
  const turn = (area > 0 ? 1 : -1) * (deeper === "inside" ? 1 : -1);
  outline.forEach(([ax, ay], i) => {
    const [bx, by] = outline[(i + 1) % outline.length];
    const l = Math.hypot(bx - ax, by - ay);
    if (l < 1e-4) return;
    // Into the groove from this edge.
    const [nx, ny] = [(-(by - ay) / l) * turn, ((bx - ax) / l) * turn];
    const wide = 0.007 + 0.011 * Math.abs(ny);
    const at = (px: number, py: number, d: number): Vec => [
      x + (px + nx * d) * k,
      y + (py + ny * d) * k,
      z,
    ];
    const four: [Vec, Vec, Vec, Vec] = [
      at(ax, ay, 0),
      at(bx, by, 0),
      at(bx, by, wide),
      at(ax, ay, wide),
    ];
    const into = ny < 0.15 ? dark : light;
    if (turn > 0) into.quad(...four);
    else into.quad(four[1], four[0], four[3], four[2]);
  });
}

/** Garden wall seen from its right side, in panels of about `panel` metres. */
export function reliefWall(
  m: Street,
  a: Point,
  b: Point,
  panel = 2.33,
  [foot, high]: Point = [0, 1.7],
) {
  before(m, a, b, (l) => {
    m.box([l / 2, foot - 0.4, -0.13], [l, high - foot + 0.4, 0.26], STONE);
    close(m, () => {
      const n = Math.max(1, Math.round(l / panel));
      const w = l / n;
      const sunk = new Faces();
      const flat = new Faces();
      const lines: [Faces, Faces] = [new Faces(), new Faces()];
      const middle = foot + (high - foot) * 0.52;
      const figure = [...FIGURE, ...mirrored(FIGURE)];
      for (let i = 0; i < n; i++) {
        const c = (i + 0.5) * w;
        const k = Math.min((w * 0.76) / 1.49, 1.02);
        // A shallow step runs round every panel.
        const [h, y0, y1] = [w / 2 - 0.13, foot + 0.17, high - 0.13];
        const frame: Point[] = [
          [c - h, y0],
          [c + h, y0],
          [c + h, y1],
          [c - h, y1],
        ];
        edges(lines, frame, [0, 0, 0.003], 1, "inside");
        const at: Vec = [c, middle, 0.002];
        piece(sunk, figure, at, k);
        const up: Vec = [c, middle, 0.0035];
        for (const part of [HEART, mirrored(HEART), STAR])
          piece(flat, part, up, k);
        const top: Vec = [c, middle, 0.005];
        edges(lines, figure, top, k, "inside");
        for (const part of [HEART, mirrored(HEART), STAR])
          edges(lines, part, top, k, "outside");
      }
      sunk.into(m, SUNK);
      flat.into(m, STONE);
      lines[0].into(m, DARK);
      lines[1].into(m, LIGHT);
    });
  });
}

/** Garden lamp: a brown disc over stepped rings and a cream ball, on a cream mast. */
export function hatLamp(m: Street, [x, y, z]: Vec, high = 4.4) {
  const cream = paint("#ddd6c4", 0.1);
  const brown = paint("#54473c", 0.08);
  rod(m, [x, y, z, x, y + high, z], 0.05, cream, 8);
  const lathe = (up: number, line: Point[], look: typeof cream) =>
    turned(m, [x, y + high + up, z], line, look, 16);
  lathe(
    0,
    [
      [0.05, -0.08],
      [0.12, 0],
      [0.1, 0.04],
    ],
    cream,
  );
  lathe(
    0.04,
    [
      [0.1, 0],
      [0.17, 0.07],
      [0.19, 0.16],
      [0.15, 0.25],
    ],
    lamp("#ffe3b4", 0.9),
  );
  lathe(
    0.29,
    [
      [0.14, 0],
      [0.2, 0.02],
      [0.2, 0.05],
      [0.29, 0.07],
      [0.29, 0.1],
      [0.42, 0.13],
      [0.44, 0.17],
      [0.1, 0.25],
      [0, 0.26],
    ],
    brown,
  );
  pool(m, [x, y + 0.03, z], 7, "#ffdfae");
}

/** Bed of grey bricks before a wall, a step above the paving, with its kerb. */
function bed(m: Street, wall: Point[], outer: Point[], near: To) {
  const ring = [...outer, ...[...wall].reverse()].map(near);
  m.solid(ring, -0.1, 0.15, paint("#a9a7a0", 0.06), paved("#6f7075", 0.2, 0.1));
  const f = new Faces();
  const line = outer.map(near);
  for (let i = 0; i + 1 < line.length; i++) {
    const [[ax, az], [bx, bz]] = [line[i], line[i + 1]];
    const l = Math.hypot(bx - ax, bz - az);
    const [nx, nz] = [((bz - az) / l) * 0.14, (-(bx - ax) / l) * 0.14];
    f.quad(
      [ax, 0.156, az],
      [bx, 0.156, bz],
      [bx + nx, 0.156, bz + nz],
      [ax + nx, 0.156, az + nz],
    );
  }
  f.into(m, paint("#b7b5ae", 0.06));
}

/** Kerbs of an older pavement that were left standing in the bricks. */
function oldKerbs(m: Street, near: To) {
  const grey = paint("#6f726f", 0.05);
  for (const [a, b] of [
    [
      [-379.6, 887.7],
      [-375.6, 885.8],
    ],
    [
      [-378.1, 886.9],
      [-376.5, 884.9],
    ],
  ] as [Point, Point][]) {
    const [p, q] = [near(a), near(b)];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    m.at(
      (p[0] + q[0]) / 2,
      0,
      (p[1] + q[1]) / 2,
      Math.atan2(q[0] - p[0], q[1] - p[1]),
      () => m.box([0, -0.05, 0], [0.11, 0.115, l], grey),
    );
  }
}

/** White tent roof on four posts, with a point in its middle. */
function tent(m: Street, [x, z]: Point, turn: number, wide: number) {
  const white = fabric("#f3f1ea", 0.35);
  m.at(x, 0, z, turn, () => {
    const h = wide / 2;
    const f = new Faces();
    const line = [
      [h, 2.7],
      [h * 0.55, 3.05],
      [h * 0.22, 3.6],
      [0.06, 4.5],
    ];
    for (let k = 0; k < 4; k++) {
      const [c, s] = [Math.cos((k * Math.PI) / 2), Math.sin((k * Math.PI) / 2)];
      const at = (r: number, side: number, y: number): Vec => [
        c * side * r + s * r,
        y,
        -s * side * r + c * r,
      ];
      for (let i = 0; i < 3; i++) {
        const [[r0, y0], [r1, y1]] = [line[i], line[i + 1]];
        f.quad(at(r0, -1, y0), at(r0, 1, y0), at(r1, 1, y1), at(r1, -1, y1));
        f.quad(at(r1, -1, y1), at(r1, 1, y1), at(r0, 1, y0), at(r0, -1, y0));
      }
      const [px, , pz] = at(h - 0.1, 1, 0);
      rod(m, [px, 0, pz, px, 2.75, pz], 0.04, paint("#d9d8d2", 0.05), 6);
    }
    f.into(m, white, white);
  });
}

/** Walls, bed, palms, lamp and tent, from the side road round the block. */
export function dreamGarden(m: Street, near: To) {
  const corner: Point = [-381.17, 884.4];
  const left: Point[] = [[-387.3, 884.75], corner, [-378, 880.9]];
  const right: Point[] = [
    [-378.8, 877.9],
    [-376.8, 879.65],
    [-371.1, 872.7],
  ];
  // Before the pharmacy and round the corner to the pavement.
  const south: Point[] = [
    [-334.6, 827.8],
    [-333.4, 826],
    [-364.2, 799.6],
  ];
  const walls: [Point[], number[]][] = [
    [left, [1.52, 2.33]],
    [right, [2.6, 2.33]],
    [south, [2.33, 2.33]],
  ];
  for (const [wall, panels] of walls)
    for (let i = 1; i < wall.length; i++)
      reliefWall(m, near(wall[i - 1]), near(wall[i]), panels[i - 1]);
  bed(
    m,
    left,
    [
      [-387.4, 885.38],
      [-380.93, 885.02],
      [-377.72, 881.15],
    ],
    near,
  );
  bed(
    m,
    [right[1], right[2]],
    [
      [-376.66, 880.05],
      [-370.6, 873.05],
    ],
    near,
  );
  oldKerbs(m, near);
  const at = ([x, z]: Point): Vec => {
    const [a, b] = near([x, z]);
    return [a, 0.15, b];
  };
  // Those before the pharmacy come with the map.
  for (const [x, z, high] of [
    [-386.6, 883.3, 5.4],
    [-383.9, 882.6, 8.8],
    [-381.7, 879, 9.2],
    [-376.9, 877.6, 8.2],
  ])
    palm(m, at([x, z]), "date", { high });
  hatLamp(m, at([-381.2, 881.5]));
  hatLamp(m, at([-338.8, 821.2]));
  tent(m, near([-386.6, 865.6]), 0.72, 5.6);
}
