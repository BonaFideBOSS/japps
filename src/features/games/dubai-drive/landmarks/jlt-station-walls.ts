// The low buildings beside the plaza at the metro station DMCC: the technical
// building of pierced blocks, painted in broad curved fields, and the pavilion of a
// coffee shop in black steel, glass and grey panels.
import * as THREE from "three";
import {
  facade,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  rect,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { signBoard, signPart } from "./lit-sign";
import type { Street } from "./street-core";
import { board, letters } from "./street-signs";

type Ctx = CanvasRenderingContext2D;

const C = {
  yellow: "#f0d92f",
  butter: "#f3ec86",
  lime: "#c6e86a",
  green: "#6fbf62",
  teal: "#1f9a94",
  aqua: "#43c4bd",
  violet: "#9a7cc6",
  lilac: "#c3b0dd",
  navy: "#4a4183",
  red: "#ee5640",
  coral: "#f39a86",
  peach: "#f8c79f",
  orange: "#f07f3c",
  white: "#f5f3ee",
  black: "#1c1b1d",
};
type Hue = keyof typeof C;
/** Pixels per metre of the painting. */
const FINE = 56;

/** A field from x0 to x1 and y0 to y1 (metres, y up) with corners of its own. */
type Field = [
  hue: Hue,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  /** Radius at the upper left and right, and at the lower right and left. */
  round?: [number, number, number, number],
];

/** The end wall towards the street, 7.2 m long, from its left end. */
const END: Field[] = [
  ["yellow", 0, 0, 1.6, 4.3],
  ["white", 0.95, 3.3, 2.2, 4.3, [0, 0, 0.35, 0]],
  ["red", 2.2, 3.2, 3.1, 4.3],
  ["coral", 3.05, 1.4, 4.6, 4.3, [0, 0, 1.1, 0]],
  ["lilac", 4.55, 1.05, 7.2, 4.3],
  ["yellow", 5.1, 2.35, 6.3, 3.35, [0.5, 0.5, 0.5, 0.5]],
  ["yellow", 6.3, 3.7, 7.2, 4.3, [0, 0, 0, 0.5]],
  ["red", 6.1, 2.1, 7.2, 3.45, [0.9, 0, 0, 0]],
  ["peach", 5.6, 0.6, 7.2, 2.1, [0.7, 0, 0, 0]],
  ["lilac", 3.7, 1, 5.7, 2.3],
  ["violet", 3.7, 0.72, 5.75, 1.35],
  ["navy", 3.6, 0, 5.8, 0.85, [0, 0, 0, 0]],
  ["teal", 5.7, 0, 7.2, 1.15, [0, 1.1, 0, 0]],
  ["red", 3.55, 0, 4.75, 0.72, [0, 0.7, 0, 0]],
  ["lime", 0.05, 0.45, 2.3, 3.45, [0.75, 0, 0, 0]],
  ["butter", 1.55, 1.4, 2.75, 3.75, [0, 0, 0, 0.9]],
  ["yellow", 2.7, 0.75, 3.75, 3.7, [0, 1.05, 0, 0]],
  ["lime", 1.4, 0, 3.75, 1.1, [0, 0, 0, 0]],
  ["lilac", 0, 1.45, 0.75, 2.3, [0, 0.55, 0, 0]],
  ["coral", 0, 0.8, 0.7, 1.55],
  ["peach", 0, 0, 0.75, 0.95],
  ["violet", 0.7, 0, 1.6, 1.35, [0, 0.85, 0, 0]],
];
/** The long wall towards the plaza, 17.2 m, from the end by the pavilion. */
const LONG: Field[] = [
  ["lilac", 0, 0, 13.4, 4.3],
  ["coral", 0, 2.2, 0.7, 4.3],
  ["teal", 0, 0, 1.6, 1.3],
  ["lime", 0.5, 1.1, 1.8, 2.1, [0.4, 0, 0, 0]],
  ["green", 1.1, 0.5, 2.2, 3.1, [0, 0.8, 0, 0]],
  ["navy", 1.7, 1.2, 2.6, 2.6, [0.6, 0, 0, 0]],
  ["violet", 2.6, 1.9, 4, 3.4, [0, 0, 0, 0.7]],
  ["red", 2.7, 0.6, 4.2, 1.9],
  ["yellow", 3.9, 2.6, 5, 4.1, [0.5, 0.5, 0, 0]],
  ["navy", 3.8, 0, 5.6, 0.9, [0.9, 0.9, 0, 0]],
  ["teal", 5, 1.7, 5.9, 4],
  ["lime", 4.6, 1.5, 5.4, 2.2],
  ["coral", 5.8, 1.1, 7.3, 2.3, [0, 0.6, 0, 0]],
  ["white", 5.7, 0.35, 7, 1.5, [0, 0, 0, 0.6]],
  ["black", 6.3, 0, 7.4, 0.72],
  ["green", 6.7, 2.6, 9.6, 4.05],
  ["aqua", 7.9, 1.5, 10.3, 3.4, [1.7, 0, 0, 0]],
  ["teal", 7.3, 0, 9.4, 1.9, [0, 0, 0, 0]],
  ["lilac", 6.9, 1.3, 7.8, 2.4],
  ["aqua", 9.4, 0, 11, 2.1, [0, 0, 0, 0]],
  ["yellow", 10.4, 0, 12, 2.35, [0.2, 0.6, 0, 0]],
  ["coral", 11.6, 0.4, 12.9, 1.9, [0, 0, 0, 0]],
  ["black", 11.8, 0, 12.8, 0.9],
  ["yellow", 11.6, 2.4, 17.2, 4.3],
  ["red", 11.9, 1.5, 16.2, 3.75, [0, 1.2, 0, 0]],
  ["violet", 11.6, 1.5, 13.2, 2.9, [0, 0.8, 0, 0]],
  ["red", 12.7, 0, 13.7, 2.6],
  ["navy", 13.6, 0, 15.9, 2.9, [1.1, 0.2, 0, 0]],
  ["coral", 15.8, 0.5, 16.6, 2.6],
  ["red", 15.9, 0, 17.2, 1.2, [0.2, 0, 0, 0]],
  ["yellow", 16.5, 1.1, 17.2, 4.3],
];

function paintWall(
  ctx: Ctx,
  fields: Field[],
  [x, y]: Point,
  [wide, high]: Point,
  /** Pierced blocks: from and to along the wall, and their height. */
  [p0, p1, low, top]: number[],
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, wide * FINE, high * FINE);
  ctx.clip();
  ctx.fillStyle = C[fields[0][0]];
  ctx.fillRect(0, 0, wide * FINE, high * FINE);
  for (const [hue, x0, y0, x1, y1, round = [0, 0, 0, 0]] of fields) {
    ctx.fillStyle = C[hue];
    ctx.beginPath();
    ctx.roundRect(
      x0 * FINE,
      (high - y1) * FINE,
      (x1 - x0) * FINE,
      (y1 - y0) * FINE,
      round.map((r) => r * FINE),
    );
    ctx.fill();
  }
  // Every block of twenty centimetres has a hole on its point and four notches.
  const step = 0.2 * FINE;
  const [i1, j1] = [Math.floor((p1 - p0) / 0.2), Math.floor((top - low) / 0.2)];
  for (let j = 0; j < j1; j++)
    for (let i = 0; i < i1; i++) {
      const [u, v] = [
        p0 * FINE + (i + 0.5) * step,
        (high - low) * FINE - (j + 0.5) * step,
      ];
      const r = step * 0.3;
      ctx.fillStyle = "rgba(18,16,20,.78)";
      ctx.beginPath();
      ctx.moveTo(u - r, v);
      ctx.lineTo(u, v - r);
      ctx.lineTo(u + r, v);
      ctx.lineTo(u, v + r);
      ctx.fill();
      ctx.fillStyle = "rgba(20,18,22,.3)";
      for (const [a, b] of [
        [-0.5, -0.5],
        [0.5, -0.5],
      ])
        ctx.fillRect(u + a * step - 1.5, v + b * step - 1.5, 3, 3);
    }
  // The joint of the beam over the blocks.
  ctx.fillStyle = "rgba(30,25,30,.3)";
  ctx.fillRect(0, (high - 3.32) * FINE, wide * FINE, 1.5);
  ctx.restore();
}

let drawn: THREE.MeshStandardMaterial | null = null;
const PAINT = () => {
  drawn ??= signBoard(
    1024,
    512,
    (ctx) => {
      ctx.fillStyle = "#e9e6de";
      ctx.fillRect(0, 0, 1024, 512);
      paintWall(ctx, LONG, [0, 0], [17.2, 4.3], [4.9, 16.4, 0.95, 3.2]);
      paintWall(ctx, END, [0, 256], [7.2, 4.3], [0.4, 6.9, 0.85, 3.25]);
    },
    [0, 0.03],
  );
  return drawn;
};

/**
 * The painted building: b0 to b1 across, a0 to a1 along the lattice. Returns its
 * two walls, which belong into the same group.
 */
export function paintedBlock(
  m: Model,
  { b0, b1, a0, a1, high }: Record<"b0" | "b1" | "a0" | "a1" | "high", number>,
  y: number,
) {
  const [b, a] = [(b0 + b1) / 2, (a0 + a1) / 2];
  const [w, d] = [b1 - b0, a1 - a0];
  const plain = paint("#e6e2d8", 0.12);
  m.box([b, -0.2, -a], [w - 0.02, high + 0.2 + y, d - 0.02], plain);
  m.box([b, y + high, -a], [w + 0.1, 0.09, d + 0.1], paint("#dcd7cb", 0.1));
  m.fine = true;
  // Rain pipes, painted like the wall, and two units of the cooling.
  for (const [at, hue] of [
    [6.6, "#d9cfe9"],
    [12.3, "#d9cfe9"],
  ] as [number, string][]) {
    const pipe = paint(hue, 0.1);
    m.bar(
      [
        [b0 - 0.09, y + 0.05, -(a1 - at)],
        [b0 - 0.09, y + 3.5, -(a1 - at)],
        [b0 - 0.02, y + 3.7, -(a1 - at)],
      ],
      0.055,
      pipe,
      6,
    );
  }
  for (const [at, up] of [
    [2.1, 0.75],
    [4.3, 0.75],
  ])
    m.box(
      [b0 - 0.18, y + up, -(a1 - at)],
      [0.34, 1.75, 0.95],
      louvres("#b9b3cf", 0.95, 0.09),
    );
  m.fine = false;
  const sheet = PAINT();
  const long = signPart(sheet, [0, 0, d * FINE, 4.3 * FINE], d, high)
    .rotateY(-Math.PI / 2)
    .translate(b0 - 0.012, y + high / 2, -a);
  const end = signPart(
    sheet,
    [0, 256, w * FINE, 4.3 * FINE],
    w,
    high,
  ).translate(b, y + high / 2, -a0 + 0.012);
  return [long, end].map((g) => {
    const mesh = new THREE.Mesh(g, sheet);
    mesh.receiveShadow = true;
    return mesh;
  });
}

const FRAME = metal("#1b1c1e", 0.05);
const PANEL = paint("#8f9294", 0.1);
const ROOF = paint("#3d3f43", 0.12);
const DARK = facade("#1f2123", "#20282c", {
  pane: 1.35,
  storey: 3.6,
  band: 0.05,
  pier: 0.05,
  depth: 0.12,
});

/** A paper cup with its lid, flat on a wall that looks along -z. */
function cup(m: Street, [x, y, z]: Vec) {
  const red = paint("#c9432f", 0.1);
  const body = new THREE.Shape();
  body.moveTo(-0.3, 0);
  body.lineTo(0.3, 0);
  body.lineTo(0.42, 1);
  body.lineTo(-0.42, 1);
  body.closePath();
  const flat = { depth: 0.03, bevelEnabled: false };
  m.at(x, y, z, Math.PI, () => {
    m.add(new THREE.ExtrudeGeometry(body, flat), red);
    m.box([0, 1.04, 0.015], [1, 0.16, 0.03], red);
    m.box([0, 1.2, 0.015], [0.74, 0.14, 0.03], red);
    m.box([-0.24, 1.34, 0.015], [0.07, 0.2, 0.03], red);
  });
}

/**
 * The pavilion: dark glass towards the plaza and grey panels behind, under a flat
 * dark roof that juts out over the terrace and carries a white board.
 */
export function pavilion(
  m: Street,
  { b0, b1, a0, a1, high }: Record<"b0" | "b1" | "a0" | "a1" | "high", number>,
  y: number,
) {
  const [b, a] = [(b0 + b1) / 2, (a0 + a1) / 2];
  const [w, d] = [b1 - b0, a1 - a0];
  const top = y + high;
  const white = paint("#d6d5d0", 0.08);
  m.box([b - 0.1, -0.1, -a], [w + 0.8, y + 0.26, d + 0.8], paint("#8b8a86"));
  m.solid(
    rect(w, d).map(([p, q]): Point => [p + b, q - a]),
    y + 0.16,
    top,
    DARK,
    paint("#6a6c6d"),
  );
  // The roof: a dark lip, brown boards below it, and a pale box in its middle.
  const [r0, r1] = [b0 - 2, b1 + 0.6];
  m.box([(r0 + r1) / 2, top, -a], [r1 - r0, 0.36, d + 1.4], ROOF);
  m.box([b0 - 0.98, top - 0.03, -a], [1.9, 0.03, d + 1.2], paint("#8d7a63"));
  m.box([b + 0.1, top + 0.36, -a], [w - 1, 0.92, d - 1.7], paint("#a9acad"));
  for (const s of [-1, 1]) {
    // Both ends: corner posts, glass with a cross bar, panels under a louvre.
    const z = -a + s * (d / 2);
    const out = (deep: number) => z + s * deep;
    for (const p of [b0 + 0.17, b1 - 0.17])
      m.box([p, y + 0.16, out(0)], [0.36, high - 0.16, 0.14], FRAME);
    const mid = b0 + w * 0.47;
    m.box(
      [(mid + b1 - 0.35) / 2, y + 0.16, out(0.03)],
      [b1 - 0.35 - mid, high - 0.2, 0.08],
      PANEL,
    );
    m.box([(b0 + mid) / 2, y + 3.42, out(0.03)], [mid - b0, 0.07, 0.07], FRAME);
    m.box(
      [b0 + w * 0.26, y + 0.16, out(0.03)],
      [0.07, high - 0.2, 0.07],
      FRAME,
    );
    m.box(
      [(mid + b1 - 0.35) / 2, y + 3.42, out(0.075)],
      [b1 - mid - 0.75, 0.78, 0.03],
      louvres("#6d655a", 3, 0.07),
    );
    m.fine = true;
    for (const k of [1 / 3, 2 / 3])
      m.box(
        [mid + (b1 - 0.35 - mid) * k, y + 0.18, out(0.076)],
        [0.018, 3.2, 0.012],
        FRAME,
      );
    m.fine = false;
  }
  const north = -a - d / 2 - 0.09;
  board(m, [b1 - 1.05, y + 1.72, north], Math.PI, {
    w: 0.74,
    h: 1.95,
    deep: 0.03,
    color: "#f2efe9",
    rim: "#e0457b",
  });
  letters(m, "DUNKIN'", [b1 - 1.05, y + 1.72, north - 0.035], Math.PI, {
    high: 0.36,
    font: "round",
    color: "#e8762c",
    up: -1,
    wide: 1.66,
  });
  m.fine = true;
  cup(m, [b1 - 2.5, y + 1.05, north + 0.03]);
  // A meter box on two legs stands before the other end.
  const box: Vec = [b1 - 1.05, y + 0.92, -a0 + 0.42];
  m.box(box, [0.66, 1.02, 0.28], paint("#d6d3c7"));
  for (const s of [-1, 1])
    m.box([box[0] + s * 0.22, y, box[2]], [0.06, 0.92, 0.06], white);
  // Pale frames of the long glass front.
  for (let k = 0; k <= 6; k++)
    m.box(
      [b0 - 0.03, y + 0.16, -a0 - (d * k) / 6],
      [0.07, high - 0.2, 0.08],
      white,
    );
  m.box([b0 - 0.03, y + 2.72, -a], [0.06, 0.07, d], white);
  m.fine = false;
  // The front looks at the plaza.
  board(m, [r0 - 0.06, top + 0.5, -a], -Math.PI / 2, {
    w: d - 0.4,
    h: 0.86,
    deep: 0.12,
    color: "#f4f1ea",
    lit: true,
  });
  letters(m, "DUNKIN'", [r0 - 0.19, top + 0.5, -a], -Math.PI / 2, {
    high: 0.56,
    font: "round",
    color: "#e8762c",
    light: "front",
    wide: 3.7,
  });
  m.box([b0 - 0.4, top - 0.09, -a], [0.16, 0.05, d * 0.8], lamp("#ffe2b0", 1));
}
