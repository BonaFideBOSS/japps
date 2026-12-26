// The mosque between Clusters A, M and N of Jumeirah Lakes Towers: beige stone
// with level joints, a horseshoe portal under a small golden dome, two minarets
// with lattice fields and lanterns, the large dome with its net of lines on a
// white drum. Mapped outline (48 x 35 m, the portal looks east); heights and
// parts read off photographs of December 2026.
import * as THREE from "three";
import {
  dome,
  type Finish,
  lamp,
  Model,
  metal,
  oval,
  paint,
  rect,
  turned,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";

/** World metres of the middle, and the turn that lets the portal look east. */
export const JLT_MOSQUE: Point = [-13827.5, 14748];
const TURN = 1.751;

const STONE = paint("#b4a48d", 0.22);
const JOINT = paint("#7d7060");
const TRIM = paint("#dbd4c5", 0.25);
const WHITE = paint("#e6e1d6", 0.3);
const LATTICE = weave("#ded7c8", "#8b7e6c", 0.34, 0.25);
const NET = weave("#e4decf", "#5e564b", 0.26, 0.25);
const DARK = paint("#2f2a25");
const GOLD = metal("#b08d45", 0.35);
const LINE = metal("#d8bd7c", 0.3);
const BRASS = metal("#9a7334", 0.2);
const ROOF = paint("#a99c88");
const WARM = lamp("#ffb867", 0.9);

/** Outline of a horseshoe arch: middle, foot, half width, height of the tip. */
function arch(x: number, y: number, half: number, top: number): Point[] {
  const list: Point[] = [[x - half * 0.86, y]];
  const spring = top - half * 1.5;
  list.push([x - half * 0.86, spring - half * 0.3]);
  for (let i = 0; i <= 12; i++) {
    const t = i / 6 - 1;
    list.push([
      x + half * Math.sign(t) * Math.abs(t) ** 0.8,
      spring + (top - spring) * (1 - Math.abs(t) ** 1.9) ** 0.72,
    ]);
  }
  list.push([x + half * 0.86, spring - half * 0.3], [x + half * 0.86, y]);
  return list;
}
const shape = (p: Point[]) =>
  new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y)));

/** A thin panel of an outline before a wall that looks along +z. */
function panel(
  m: Model,
  p: Point[],
  z: number,
  finish: Finish,
  hole?: Point[],
) {
  const s = shape(p);
  if (hole) s.holes.push(new THREE.Path(shape(hole).getPoints()));
  m.add(new THREE.ShapeGeometry(s, 3).translate(0, 0, z), finish);
}
const field = (x0: number, x1: number, y0: number, y1: number): Point[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

/** Block of stone with level joints, a pale cornice and, where asked, crenels. */
function block(
  m: Model,
  [x0, z0, x1, z1]: [number, number, number, number],
  high: number,
  crown = false,
) {
  const ring: Point[] = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  m.solid(ring, -0.6, high, STONE, ROOF);
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const [w, d] = [x1 - x0, z1 - z0];
  m.box([cx, high - 0.5, cz], [w + 0.5, 0.34, d + 0.5], TRIM);
  m.box([cx, high - 0.16, cz], [w + 0.8, 0.3, d + 0.8], TRIM);
  const was = m.fine;
  m.fine = true;
  for (let y = 1.3; y < high - 1; y += 1.3)
    m.box([cx, y, cz], [w + 0.03, 0.05, d + 0.03], JOINT);
  if (crown)
    for (const [a, b, turn] of [
      [ring[0], ring[1], 0],
      [ring[1], ring[2], Math.PI / 2],
      [ring[2], ring[3], 0],
      [ring[3], ring[0], Math.PI / 2],
    ] as [Point, Point, number][]) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.round(l / 0.95);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        m.box([x, high + 0.12, z], [0.62, 0.62, 0.22], TRIM, turn);
        m.box([x, high + 0.74, z], [0.3, 0.26, 0.2], TRIM, turn);
      }
    }
  m.fine = was;
}

/** Golden dome with its net of crossing lines and a crescent on a ball. */
function cupola(m: Model, [x, y, z]: Vec, r: number, h: number) {
  turned(m, [x, y, z], dome(r, h, 9, 0.05), GOLD, 28);
  const was = m.fine;
  m.fine = true;
  const n = 14;
  for (let i = 0; i < n; i++)
    for (const s of [-1, 1]) {
      const line = Array.from({ length: 9 }, (_, k): Vec => {
        const t = (k / 8) * 1.42;
        const a = (i / n) * Math.PI * 2 + s * t * 0.62;
        const q =
          (r + 0.03) *
          Math.cos(t) *
          (1 + 0.1 * Math.sin(t * 2) * (1 - t / 1.57));
        return [x + Math.cos(a) * q, y + h * Math.sin(t), z + Math.sin(a) * q];
      });
      m.bar(line, 0.035, LINE, 3);
    }
  m.fine = was;
  finial(m, [x, y + h - 0.1, z], r * 0.11);
}
function finial(m: Model, [x, y, z]: Vec, s: number) {
  turned(
    m,
    [x, y, z],
    [
      [s * 0.5, 0],
      [s * 0.35, s],
      [s * 0.9, s * 1.8],
      [s * 0.9, s * 2.4],
      [s * 0.3, s * 3.2],
      [s * 0.45, s * 4],
      [s * 0.12, s * 6.4],
      [s * 0.1, s * 7.4],
    ],
    BRASS,
    8,
  );
  m.add(
    new THREE.TorusGeometry(s * 0.72, s * 0.17, 5, 12, Math.PI * 1.7)
      .rotateZ(Math.PI * 0.65)
      .translate(x, y + s * 8.1, z),
    BRASS,
  );
}

function minaret(m: Model, x: number, z: number) {
  const eight = (r: number) =>
    oval(r, r, 8).map(([a, b]): Point => [a + x, b + z]);
  const four = (w: number) => rect(w, w).map(([a, b]): Point => [a + x, b + z]);
  m.solid(four(4.4), -0.6, 9, STONE, TRIM);
  m.box([x, 8.75, z], [4.9, 0.4, 4.9], TRIM);
  m.solid(four(3.5), 9, 14.2, STONE, TRIM);
  m.tower(
    [
      { y: 14.2, p: four(3.6) },
      { y: 14.9, p: four(4.6) },
      { y: 15.2, p: four(4.7) },
    ],
    TRIM,
    TRIM,
  );
  for (const [y, w] of [
    [15.2, 4.6],
    [31.2, 3.9],
  ]) {
    // Low lattice round both galleries.
    m.tower(
      [
        { y, p: y > 20 ? eight(w / 2) : four(w) },
        { y: y + 1.05, p: y > 20 ? eight(w / 2) : four(w) },
      ],
      NET,
      null,
    );
  }
  m.solid(eight(1.52), 15.2, 29, STONE, TRIM);
  m.solid(eight(1.62), 27.6, 27.9, TRIM, TRIM);
  m.tower(
    [
      { y: 29, p: eight(1.52) },
      { y: 30, p: eight(1.75) },
      { y: 31, p: eight(2.08) },
      { y: 31.2, p: eight(2.08) },
    ],
    TRIM,
    TRIM,
  );
  for (const [a, b] of oval(1.12, 1.12, 8))
    m.bar(
      [
        [x + a, 31.2, z + b],
        [x + a, 35, z + b],
      ],
      0.15,
      WHITE,
      6,
    );
  m.solid(eight(0.45), 31.2, 35, DARK, DARK);
  m.tower(
    [
      { y: 34.7, p: eight(1.35) },
      { y: 35.6, p: eight(1.4) },
      { y: 36.8, p: eight(1.85) },
      { y: 37.3, p: eight(1.85) },
      { y: 37.4, p: eight(1.2) },
    ],
    TRIM,
    TRIM,
  );
  turned(
    m,
    [x, 37.3, z],
    [
      [1.15, 0],
      [0.72, 1],
      [0.62, 1.9],
      [0.95, 2.6],
      [1, 2.8],
      [0.5, 2.9],
    ],
    WHITE,
    12,
  );
  turned(m, [x, 40.1, z], dome(0.82, 0.8, 5, 0.1), GOLD, 12);
  turned(
    m,
    [x, 39.7, z],
    [
      [0.5, 0],
      [0.82, 0.42],
    ],
    GOLD,
    12,
  );
  finial(m, [x, 40.8, z], 0.26);
  const was = m.fine;
  m.fine = true;
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2 + Math.PI / 8;
    m.at(x, 0, z, a, () => {
      const d = 1.52 * Math.cos(Math.PI / 8) + 0.03;
      panel(m, arch(0, 18.2, 0.46, 27), d, TRIM, arch(0, 18.4, 0.32, 26.7));
      panel(m, arch(0, 18.4, 0.32, 26.7), d - 0.015, NET);
      panel(m, field(-0.28, 0.28, 15.6, 17.3), d, DARK);
    });
    if (i % 2) continue;
    m.at(x, 0, z, (i / 8) * Math.PI * 2, () => {
      panel(
        m,
        field(-1.3, 1.3, 9.5, 13.7),
        1.765,
        TRIM,
        field(-1.12, 1.12, 9.7, 13.5),
      );
      panel(m, field(-1.12, 1.12, 9.7, 13.5), 1.758, LATTICE);
      panel(m, arch(0, 2.6, 0.62, 7.6), 2.215, TRIM, arch(0, 2.7, 0.42, 7.2));
      panel(m, arch(0, 2.7, 0.42, 7.2), 2.208, NET);
    });
  }
  m.fine = was;
}

/** Portal in a wall that looks along +z: lattice field, horseshoe arch, words. */
function portal(m: Model, z: number) {
  const open = arch(0, 0, 2.35, 7.3);
  panel(m, field(-3.7, 3.7, 0, 8.9), z + 0.05, TRIM, field(-3.4, 3.4, 0, 8.6));
  panel(m, field(-3.4, 3.4, 0, 8.6), z + 0.035, LATTICE, arch(0, 0, 2.8, 7.9));
  panel(m, arch(0, 0, 2.8, 7.9), z + 0.09, WHITE, open);
  panel(m, open, z + 0.02, DARK);
  panel(m, field(-3.5, 3.5, 9.4, 10.3), z + 0.06, BRASS);
  m.box([0, 6.4, z + 0.1], [0.5, 0.7, 0.3], WARM);
  const was = m.fine;
  m.fine = true;
  // A band of raised strokes stands for the writing over the arch.
  for (let i = 0; i < 26; i++) {
    const x = -3.3 + (i / 25) * 6.6;
    const h = 0.2 + ((i * 7) % 5) * 0.09;
    m.box([x, 9.5 + ((i * 3) % 4) * 0.05, z + 0.075], [0.11, h, 0.03], LINE);
    if (i % 3) m.box([x + 0.1, 9.55, z + 0.075], [0.24, 0.07, 0.03], LINE);
  }
  m.fine = was;
}

/** Row of lattice arches in a wall. */
function arcade(
  m: Model,
  x: number,
  z: number,
  turn: number,
  n: number,
  wide: number,
) {
  m.at(x, 0, z, turn, () => {
    const half = (n * wide) / 2;
    panel(m, field(-half, half, 0, 6.6), 0.05, TRIM);
    for (let i = 0; i < n; i++) {
      const c = -half + (i + 0.5) * wide;
      const own = arch(c, 0, wide * 0.36, 5);
      panel(
        m,
        field(c - wide / 2 + 0.12, c + wide / 2 - 0.12, 0, 5.8),
        0.066,
        LATTICE,
        arch(c, 0, wide * 0.42, 5.4),
      );
      panel(m, arch(c, 0, wide * 0.42, 5.4), 0.085, WHITE, own);
      panel(m, own, 0.066, DARK);
    }
  });
}

export function jltMosque() {
  const m = new Model(420);
  // Hall towards the west, lower wings along its sides, gate block in the east.
  block(m, [-13, -23.6, 13, 6], 13.6, true);
  block(m, [-17.4, -20.5, -13, 4.5], 8.4, true);
  block(m, [13, -20.5, 17.4, 4.5], 8.4, true);
  block(m, [-15.6, 4.5, 15.6, 13], 8.8);
  block(m, [-6.4, 6, 6.4, 22.6], 11.4);
  block(m, [-5, 8.6, 5, 19], 12.9);
  block(m, [-10.6, 13, 10.6, 18], 7.4);
  // Drum with small windows, and the domes.
  turned(
    m,
    [0, 13.4, -9.4],
    [
      [7.4, 0],
      [7.4, 1.1],
      [6.5, 1.15],
      [6.5, 4.4],
      [6.75, 4.6],
      [6.75, 4.9],
      [6.2, 4.95],
    ],
    WHITE,
    28,
  );
  cupola(m, [0, 18.3, -9.4], 6.45, 7.6);
  turned(
    m,
    [0, 12.8, 13.8],
    [
      [4.4, 0],
      [4.4, 0.5],
      [4, 0.55],
    ],
    TRIM,
    24,
  );
  cupola(m, [0, 13.3, 13.8], 4.05, 4.4);
  portal(m, 22.6);
  for (const s of [-1, 1]) {
    minaret(m, s * 12.6, 15.8);
    // Doors beside the gate, arches along both sides of the hall.
    m.at(s * 6.4, 0, 20.4, (s * Math.PI) / 2, () => {
      panel(m, arch(0, 0, 1.25, 4.6), 0.05, WHITE, arch(0, 0, 0.98, 4.2));
      panel(m, arch(0, 0, 0.98, 4.2), 0.035, DARK);
    });
    m.at(s * 8.6, 0, 18, 0, () => {
      panel(m, field(-1.7, 1.7, 0, 6), 0.05, TRIM);
      panel(m, arch(0, 0, 1.25, 4.9), 0.066, LATTICE);
      panel(m, arch(0, 0, 0.7, 2.9), 0.08, DARK);
    });
    arcade(m, s * 17.4, -3, (s * Math.PI) / 2, 3, 3.3);
    arcade(m, s * 17.4, -14.5, (s * Math.PI) / 2, 3, 3.3);
  }
  const was = m.fine;
  m.fine = true;
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * Math.PI * 2;
    m.at(0, 0, -9.4, a, () => {
      panel(m, arch(0, 14.9, 0.42, 16.9), 6.53, TRIM);
      panel(m, arch(0, 15, 0.3, 16.7), 6.55, DARK);
    });
  }
  // Lanterns beside the arches.
  for (const [x, z] of [
    [-4.4, 22.75],
    [4.4, 22.75],
    [-10.4, 18.15],
    [10.4, 18.15],
  ]) {
    m.box([x, 3.1, z], [0.26, 0.75, 0.2], BRASS);
    m.box([x, 3.2, z + 0.02], [0.18, 0.5, 0.2], WARM);
  }
  m.fine = was;
  const group = m.build();
  group.rotation.y = TURN;
  return group;
}
