// What stands about on building sites: cabins, stacks of steel and panels, heaps,
// pumps, lamps on trailers, scaffolds.
import * as THREE from "three";
import {
  type Finish,
  lamp,
  type Model,
  paint,
  rect,
  turned,
  type Vec,
  weave,
} from "../landmarks/coat";
import { Faces } from "../landmarks/jlt-kit";
import type { Point } from "../landmarks/kit";
import {
  chance,
  DARK,
  far,
  loose,
  PLY,
  quad,
  RUST,
  TUBE,
  WHITE,
} from "./site-kit";

/** Site offices: white cabins in a row, two storeys high with a stair at the end. */
export function cabins(
  m: Model,
  [x, z]: Point,
  turn: number,
  n: number,
  storeys = 2,
  hex = "#dcdbd3",
) {
  m.at(x, 0, z, turn, () => {
    const wall = paint(hex, 0.05);
    const trim = paint("#5f6f7c");
    for (let j = 0; j < storeys; j++) {
      const y = 0.25 + j * 2.75;
      m.box([0, y, 0], [n * 3.05, 2.55, 6], wall);
      m.box([0, y + 2.55, 0], [n * 3.05 + 0.24, 0.12, 6.24], trim);
      m.box([0, y - 0.1, 0], [n * 3.05 + 0.1, 0.16, 6.1], trim);
      for (let k = 0; k < n; k++) {
        const u = (k - (n - 1) / 2) * 3.05;
        const lit = chance(k, j, x) > 0.6;
        m.box([u - 0.7, y + 0.05, 3.02], [0.86, 2.02, 0.05], trim);
        for (const [v, on] of [
          [3.02, lit],
          [-3.02, !lit && k % 2],
        ] as const)
          m.box(
            [u + 0.65, y + 0.95, v],
            [1.1, 1, 0.05],
            on ? lamp("#fff1d2", 0.7) : DARK,
          );
        m.fine = true;
        for (const v of [-3.2, 3.2])
          m.box([u + 0.65, y + 0.35, v], [0.8, 0.55, 0.32], WHITE);
        for (const v of [-3.01, 3.01])
          for (let q = -1.45; q < 1.5; q += 0.28)
            m.box([u + q, y + 0.05, v], [0.03, 2.45, 0.02], paint("#c9c8c0"));
        m.fine = false;
      }
      for (const s of [-1, 1])
        m.box([s * n * 1.525, y + 0.95, 1.2], [0.05, 0.9, 1], DARK);
      if (!j) continue;
      m.box([0, y - 0.1, 3.7], [n * 3.05, 0.08, 1.3], TUBE);
      m.fine = true;
      for (const v of [0.5, 1.05])
        m.box([0, y + v, 4.32], [n * 3.05, 0.05, 0.05], TUBE);
      for (let u = -n * 1.52; u <= n * 1.53; u += 1.525)
        m.box([u, 0, 4.32], [0.06, y + 1.05, 0.06], TUBE);
      for (let k = 0; k < 13; k++)
        m.box(
          [n * 1.525 + 0.15 + k * 0.27, y - 0.2 - k * 0.21, 3.7],
          [0.3, 0.05, 1.1],
          TUBE,
        );
      m.fine = false;
    }
  });
}

/** Steel boxes for tools and stores, in the colours of shipping lines. */
export function boxes(m: Model, [x, z]: Point, turn: number, n = 3, seed = 1) {
  m.at(x, 0.05, z, turn, () => {
    for (let k = 0; k < n; k++) {
      const hex = ["#2f5d8c", "#a8452f", "#6d7479", "#3c7a5b"][
        Math.floor(chance(k, 2, seed) * 4)
      ];
      const u = (k - (n - 1) / 2) * 2.7;
      m.box([u, 0, 0], [2.44, 2.59, 6.06], paint(hex));
      m.fine = true;
      for (let v = -2.9; v < 3; v += 0.36)
        m.box([u, 0.15, v], [2.5, 2.3, 0.1], paint(hex));
      for (const s of [-0.55, 0.55])
        m.box([u + s, 0.2, 3.05], [0.05, 2.2, 0.05], TUBE);
      m.fine = false;
    }
  });
}

/** Steel in bundles on timbers, `n` of them, and a cage for a column on top. */
export function steel(m: Model, [x, z]: Point, turn: number, n = 5, y = 0.05) {
  m.at(x, y, z, turn, () => {
    for (const u of [-4, 0, 4]) m.box([u, 0, 0], [0.12, 0.12, n * 0.62], PLY);
    for (let k = 0; k < n; k++) {
      const v = (k - (n - 1) / 2) * 0.62;
      m.box(
        [chance(k, 1, x) - 0.5, 0.12, v],
        [11.4, 0.2, 0.42],
        RUST,
        0.015 * (chance(k, 2, z) - 0.5),
      );
      if (k % 2)
        m.box(
          [chance(k, 3, x) * 1.5, 0.32, v],
          [10.2, 0.14, 0.34],
          paint("#855c45"),
        );
    }
  });
}

/** Round cages of steel as they are lowered into the holes of piles. */
export function cages(m: Model, [x, z]: Point, turn: number, n = 3, y = 0.05) {
  m.at(x, y, z, turn, () => {
    for (let k = 0; k < n; k++) {
      const v = (k - (n - 1) / 2) * 1.35;
      m.add(
        new THREE.CylinderGeometry(0.5, 0.5, 11, 10, 1, true)
          .rotateZ(Math.PI / 2)
          .translate(0, 0.58, v),
        weave("#7a523d", "#3c322b", 0.34),
      );
      m.fine = true;
      for (let u = -5.2; u < 5.4; u += 1.3)
        m.add(
          new THREE.TorusGeometry(0.5, 0.025, 4, 10)
            .rotateY(Math.PI / 2)
            .translate(u, 0.58, v),
          RUST,
        );
      m.fine = false;
    }
  });
}

/** Panels, beams and props for the next floor, in tidy piles. */
export function forms(
  m: Model,
  [x, z]: Point,
  turn: number,
  y = 0.05,
  seed = 1,
) {
  m.at(x, y, z, turn, () => {
    for (let k = 0; k < 4; k++) {
      const h = 0.5 + 0.9 * chance(k, 1, seed);
      const u = (k - 1.5) * 3;
      m.box([u, 0, 0], [2.5, 0.14, 1.1], RUST);
      m.box(
        [u, 0.14, 0],
        [2.44, h, 1.22],
        k % 3 === 2 ? paint("#d3a637") : PLY,
      );
      m.fine = true;
      for (let v = 0.14; v < h; v += 0.16)
        m.box([u, 0.14 + v, 0], [2.46, 0.02, 1.24], DARK);
      m.fine = false;
    }
  });
}

/** A heap of sand or of what was dug out, steep below and round at the top. */
export function heap(
  m: Model,
  [x, z]: Point,
  r: number,
  high: number,
  hex = "#a8967a",
) {
  const n = 22;
  m.sheet(
    n,
    7,
    (u, v): Vec => {
      const k = Math.round(u * n) % n;
      const a = -u * Math.PI * 2;
      const own =
        0.88 + 0.16 * Math.sin(a * 2 + x) + 0.1 * (chance(k, 2, x) - 0.5);
      const q = 1 - v;
      const up = (1 - q ** 1.45) * (1 + 0.1 * Math.sin(a * 3 + z) * q);
      return [
        x + Math.cos(a) * q * r * own * 1.25,
        0.03 + high * up,
        z + Math.sin(a) * q * r * own,
      ];
    },
    loose(hex, "#8d7c62", 3),
    [r * 6, r * 1.4],
  );
}

/** Mobile mast with four lamps on a trailer beside its generator. */
export function lightMast(
  m: Model,
  [x, z]: Point,
  turn: number,
  y = 0.05,
  high = 8.5,
) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0.35, 0], [2.1, 1.25, 1.1], paint("#d9a52b"));
    m.box([0, 0, 0], [2.4, 0.35, 0.3], DARK);
    for (const s of [-1, 1]) m.box([0, 0, s * 0.95], [0.16, 0.12, 0.9], TUBE);
    m.bar(
      [
        [-0.8, 1.2, 0],
        [-0.8, high, 0],
      ],
      0.07,
      TUBE,
      6,
      0.04,
    );
    m.box([-0.8, high - 0.05, 0], [0.08, 0.08, 1.7], TUBE);
    for (const v of [-0.7, -0.25, 0.25, 0.7])
      m.box(
        [-0.62, high - 0.1, v],
        [0.2, 0.34, 0.36],
        lamp("#fbfbf2", 1.3),
        0,
        0.3,
      );
  });
}

/** Pump on a skid with its hoses: the ground water of the lakes and the sea. */
export function pump(
  m: Model,
  [x, z]: Point,
  turn: number,
  to: Vec[],
  y = 0.05,
) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0.12, 0], [2.3, 1.15, 1.05], paint("#2f6fb0"));
    m.box([0, 0, 0], [2.5, 0.12, 1.2], DARK);
    m.box([1.35, 0.25, 0], [0.5, 0.6, 0.6], paint("#7d8285"));
    m.bar(
      [
        [-0.7, 1.2, 0.2],
        [-0.7, 1.75, 0.2],
      ],
      0.05,
      DARK,
      6,
    );
  });
  if (to.length > 1) m.bar(to, 0.13, paint("#3a4a63"), 7);
}

/** Drums, bags and pallets, a skip for rubble and a row of green huts. */
export function litter(m: Model, [x, z]: Point, turn: number, seed = 1) {
  m.at(x, 0.05, z, turn, () => {
    m.tower(
      [
        { y: 0, p: rect(3.2, 1.5) },
        { y: 1.35, p: rect(4.3, 1.9) },
      ],
      paint("#2d5f8f"),
      null,
    );
    m.plate({ y: 0.9, p: rect(3.7, 1.6) }, paint("#9a9184"));
    for (let k = 0; k < 3; k++) {
      m.box([5 + k * 1.25, 0, 0], [1.1, 2.25, 1.1], paint("#3d8a57"));
      m.box([5 + k * 1.25, 2.25, 0], [1.16, 0.16, 1.16], WHITE);
      m.box([5 + k * 1.25, 0.1, 0.56], [0.8, 1.95, 0.03], paint("#e4e4dd"));
    }
    m.fine = true;
    for (let k = 0; k < 5; k++)
      turned(
        m,
        [-3.4 - (k % 3) * 0.66, 0, (k > 2 ? 0.66 : 0) - 0.3],
        [
          [0.29, 0],
          [0.29, 0.88],
          [0, 0.88],
        ],
        paint(
          ["#2f5da0", "#a23b2c", "#3a3c3e"][Math.floor(chance(k, 1, seed) * 3)],
        ),
        9,
      );
    m.fine = false;
  });
}

/** Silo for dry mortar on four legs. */
export function silo(m: Model, [x, z]: Point, turn: number, y = 0.05) {
  m.at(x, y, z, turn, () => {
    for (const u of [-0.95, 0.95])
      for (const v of [-0.95, 0.95]) m.box([u, 0, v], [0.14, 2.6, 0.14], TUBE);
    turned(
      m,
      [0, 0, 0],
      [
        [0.18, 1.2],
        [1.2, 2.6],
        [1.2, 6.2],
        [0.4, 6.9],
        [0, 6.9],
      ],
      WHITE,
      14,
    );
  });
}

/** Scaffold of tubes before a side of a raw building, with its boards. */
export function scaffold(
  m: Model,
  a: Point,
  b: Point,
  [y0, y1]: Point,
  net: Finish | null = null,
) {
  const long = far(a, b);
  m.at(a[0], 0, a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => {
    const [tubes, boards] = [new Faces(), new Faces()];
    for (let y = y0; y <= y1; y += 2) {
      quad(tubes, [0, long], [y + 0.98, y + 1.03], 1.25);
      quad(boards, [0, long], [y - 0.04, y + 0.12], 1.27);
      boards.quad([0, y, 0.2], [0, y, 1.25], [long, y, 1.25], [long, y, 0.2]);
    }
    for (let x = 0; x <= long; x += 2.4)
      quad(tubes, [x - 0.03, x + 0.03], [y0, y1 + 1.1], 1.26);
    boards.into(m, PLY);
    m.fine = true;
    for (let x = 0; x + 2.4 <= long; x += 7.2)
      for (let y = y0; y + 2 <= y1; y += 4)
        tubes.quad(
          [x, y, 1.27],
          [x + 0.06, y, 1.27],
          [x + 2.46, y + 4, 1.27],
          [x + 2.4, y + 4, 1.27],
        );
    m.fine = false;
    tubes.into(m, TUBE);
    if (net)
      m.sheet(
        Math.max(Math.round(long / 6), 1),
        Math.max(Math.round((y1 - y0) / 6), 1),
        (u, v): Vec => [long * u, y0 + (y1 - y0) * v, 1.36],
        net,
        [long, y1 - y0],
      );
  });
}
