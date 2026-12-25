// The glass row beside Studio One on Al Seba Street: two storeys in grey cladding,
// five shops below a thin canopy, broad panes in a white frame above. Measured on a
// photograph from across the street, December 2026: metres from its left corner.
import { lamp, paint } from "./coat";
import type { Point } from "./kit";
import { at } from "./seba-lines";
import { paving } from "./seba-plan";
import { ROW_SHOPS, TALL } from "./seba-row-shops";
import { Front, hung, onWall, type Rect, TUBE } from "./seba-walls";
import { pane, type Street } from "./street-kit";
import { block, faces, near, rod } from "./street-shapes";
import { letters, shape } from "./street-signs";

type To = (p: Point) => Point;

/** Posts of the white frame, from the left corner of the row. */
const POSTS = [1.9, 6.85, 12.05, 17.3, 22.4, 26.3];
const [HIGH, DEEP] = [8.1, 21];
const GREY = hung("#6f6d69", 1.6, 1.32, 0.03);
const PALE = paint("#d2cfc6", 0.05);

export const ROW: [Point, Point] = [at(271.8, -10.6), at(299.4, -10.6)];

export function glassRow(m: Street, to: To) {
  const [a, b] = ROW;
  const y = paving((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const back = ([x, z]: Point): Point => [x + uz * DEEP, z - ux * DEEP];
  onWall(m, to(a), to(b), front, y);
  onWall(m, to(back(a)), to(a), side, y);
  onWall(m, to(b), to(back(b)), (f) => plain(f), y);
  onWall(m, to(back(b)), to(back(a)), (f) => plain(f), y);
  const ring = [a, b, back(b), back(a)].map(to);
  m.plate({ y: y + HIGH - 0.12, p: ring }, paint("#8f8c86"));
  // Clear screens round the terrace on the roof.
  for (const [p, q] of [
    [a, b],
    [back(a), a],
    [b, back(b)],
  ])
    onWall(m, to(p), to(q), (f) => screen(f), y + HIGH);
}

const plain = (f: Front) => f.wall([0, -0.4, f.wide, HIGH], GREY);

function screen(f: Front) {
  const n = Math.round(f.wide / 2.2);
  for (let i = 0; i < n; i++) {
    const [p, q] = [(f.wide * i) / n + 0.02, (f.wide * (i + 1)) / n - 0.02];
    pane(
      f.m,
      [
        [p, 0, -0.14],
        [q, 0, -0.14],
        [q, 1.2, -0.14],
        [p, 1.2, -0.14],
      ],
      { hex: "#b5cfc9", body: 0.16 },
    );
  }
  near(f.m, () =>
    rod(f.m, [0, 1.22, -0.14, f.wide, 1.22, -0.14], 0.02, TUBE, 4),
  );
}

function front(f: Front) {
  const { m } = f;
  const [x0, x1] = [POSTS[0], POSTS[POSTS.length - 1]];
  const upper: Rect = [x0 - 0.1, 4.18, x1 + 0.1, 7.3];
  const lower: Rect = [x0 - 0.1, 0, x1 + 0.1, TALL];
  f.wall([0, -0.4, f.wide, HIGH], GREY, [upper, lower]);
  // White frame round the upper glass and down between the shops.
  f.box([x0 - 0.32, 7.12, x1 + 0.32, 7.42], [-0.3, 0.1], PALE);
  for (const x of POSTS) {
    f.box([x - 0.16, 4.1, x + 0.16, 7.2], [-0.3, 0.1], PALE);
    f.box([x - 0.17, -0.3, x + 0.17, 4], [-0.4, 0.08], PALE);
  }
  for (let i = 1; i < POSTS.length; i++) {
    const [p, q] = [POSTS[i - 1] + 0.16, POSTS[i] - 0.16];
    const n = i === 5 ? 3 : 4;
    const w = (q - p) / n;
    for (let k = 0; k < n; k++)
      for (const [lo, hi] of [
        [4.2, 5.68],
        [5.72, 7.14],
      ])
        f.glass(
          [p + k * w + 0.02, lo, p + (k + 1) * w - 0.02, hi],
          -0.12,
          i === 3 ? "#93a9a4" : "#34474c",
          "#2a2c2d",
        );
    const bar = paint("#2a2c2d", 0.03);
    for (let k = 1; k < n; k++)
      f.box(
        [p + k * w - 0.03, 4.2, p + k * w + 0.03, 7.14],
        [-0.12, -0.05],
        bar,
      );
    f.box([p, 5.67, q, 5.73], [-0.12, -0.05], bar);
    // Rods that hold the canopy, from the posts down to its edge.
    near(m, () => {
      for (const [from, end] of [
        [p, p + 1.35],
        [q, q - 1.35],
      ])
        rod(m, [from, 5.8, 0.12, end, 4.22, 1.1], 0.016, TUBE, 4);
    });
    m.at(p, 0, 0, 0, () => ROW_SHOPS[i - 1](new Front(m, q - p), q - p));
  }
  // The canopy: a thin grey blade with a pointed eastern end.
  const top = 4.12;
  m.solid(
    [
      [1, 0.02],
      [1.6, 1.25],
      [28.4, 1.25],
      [28.4, 0.02],
    ],
    top - 0.17,
    top,
    paint("#7d7f80", 0.05),
    paint("#7d7f80"),
  );
  faces(
    m,
    [
      [1, top - 0.17, 0.02],
      [28.4, top - 0.17, 0.02],
      [28.4, top - 0.17, 1.25],
      [1.6, top - 0.17, 1.25],
    ],
    paint("#8d8f90", 0.05),
  );
  near(m, () => {
    for (let x = 3; x < 28; x += 2.4)
      block(m, [x, top - 0.21, 0.7], [0.16, 0.03, 0.16], lamp("#ffe6bf", 0.9));
  });
}

/** The eastern side with the names of the builder and of the tower. */
function side(f: Front) {
  const { m } = f;
  const w = f.wide;
  f.wall([0, 1.55, w, HIGH], GREY);
  f.wall([0, -0.4, w, 1.55], hung("#c8c5bd", 1.6, 0.9, 0.03));
  const steel = { color: "#c9c6be", side: "#4b4a48", deep: 0.07 } as const;
  const x = w - 6.2;
  letters(m, "SELECT", [x + 1.85, 6.55, 0], 0, {
    high: 0.42,
    font: "deco",
    ...steel,
  });
  letters(m, "GROUP", [x + 1.75, 5.88, 0], 0, {
    high: 0.42,
    font: "deco",
    ...steel,
  });
  letters(m, "سيلكت", [x - 1.9, 6.6, 0], 0, { high: 0.36, ...steel });
  letters(m, "جروب", [x - 1.9, 6.0, 0], 0, { high: 0.36, ...steel });
  // The flame between both names: two curved leaves of blue metal.
  for (const s of [-1, 1])
    m.sheet(
      2,
      10,
      (u, v) => {
        const bend = Math.sin(v * Math.PI * 2 - 0.4) * 0.16 * s;
        const half = 0.2 * Math.sin(v * Math.PI) ** 0.7;
        return [
          x - 0.1 + s * 0.14 + bend * 0.6 + (u - 0.5) * 2 * half,
          5.35 + v * 1.75 + s * 0.05,
          0.06,
        ];
      },
      paint(s > 0 ? "#6d8aa6" : "#8fa9bd", 0.15),
    );
  m.box([x - 0.15, 4.0, 0.05], [0.62, 1.1, 0.1], paint("#151516", 0.05));
  shape(m, "bend", [x - 0.15, 4.55, 0.104], 0, {
    size: 0.6,
    tall: 0.9,
    color: "#e9e6de",
  });
  letters(m, "STUDIO", [x + 1.6, 4.82, 0], 0, {
    high: 0.38,
    font: "deco",
    ...steel,
  });
  letters(m, "ONE", [x + 1.15, 4.2, 0], 0, {
    high: 0.38,
    font: "deco",
    ...steel,
  });
  letters(m, "ستوديو", [x - 1.7, 4.8, 0], 0, { high: 0.32, ...steel });
  letters(m, "ون", [x - 1.35, 4.25, 0], 0, { high: 0.32, ...steel });
  // Grille of the air plant.
  const white = paint("#d9d7d0", 0.04);
  f.box([x + 0.4, 1.75, x + 3.7, 3.15], [0, 0.06], white);
  near(m, () => {
    for (let i = 0; i < 10; i++)
      m.box(
        [x + 2.05, 1.8 + i * 0.13, 0.07],
        [3.1, 0.07, 0.05],
        paint("#bab8b1"),
      );
  });
}
