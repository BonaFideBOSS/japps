// The two watchtowers at the mouth of the creek and the wind tower that closes
// the view up Al Hisn Street. Heights and details are judged by eye.
import * as THREE from "three";
import {
  type Finish,
  lamp,
  Model,
  metal,
  oval,
  paint,
  paved,
  rect,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

/** Pointed teeth along the top of a wall, every one facing `turn`. */
function tooth(
  m: Model,
  [x, y, z]: Vec,
  turn: number,
  w: number,
  look: Finish,
) {
  const ring = (h: number, k: number) => ({ y: h, p: rect(w * k, 0.32) });
  m.at(x, y, z, turn, () =>
    m.tower(
      [ring(-0.1, 1), ring(0.42, 1), ring(0.68, 0.66), ring(0.8, 0.2)],
      look,
      look,
    ),
  );
}

/** A plaster beak from which the guards could look straight down. */
function beak(m: Model, z: number, y: number, look: Finish) {
  m.bar(
    [
      [0, y, z - 0.02],
      [0, y - 1.35, z + 0.34],
    ],
    0.04,
    look,
    10,
    0.42,
  );
  m.box([0, y - 1.5, z + 0.3], [0.95, 0.12, 0.34], paint("#6b4c33", 0.6));
}

/** Al Shindagha watchtower: rough coral stone on a smooth foot. */
export function squareTower() {
  const m = new Model(500);
  const smooth = paint("#b8986f", 0.95);
  const rubble = paved("#ad8c66", 0.34, 0.17, 0.75);
  const dark = paint("#2c2119");
  const pole = paint("#5a4130", 0.4);
  const [W, D, H] = [6.5, 4.9, 11.7];
  const size = (y: number): Point => {
    const k = 1 - 0.17 * (y / H);
    return [W * k, D * k];
  };
  const ring = (y: number) => ({ y, p: rect(...size(y)) });
  m.at(0, 0, 0, -0.03, () => {
    m.tower([ring(-0.5), ring(3.4)], smooth, null);
    m.tower([ring(3.4), ring(H)], rubble, null);
    m.plate({ y: H - 0.7, p: rect(...size(H)) }, smooth);
    for (const k of [0, 1, 2, 3]) {
      const turn = (k * Math.PI) / 2;
      const [a, b] = k % 2 ? [1, 0] : [0, 1];
      const out = (y: number) => size(y)[b] / 2;
      const wide = size(H)[a];
      m.at(0, 0, 0, turn, () => {
        const count = Math.round(wide / 0.66);
        for (let i = 0; i < count; i++)
          tooth(
            m,
            [((i + 0.5) / count - 0.5) * wide, H, out(H) - 0.18],
            0,
            0.6,
            rubble,
          );
        beak(m, out(10), 10.4, smooth);
        // Look-out under a timber lintel, slits and holes of old scaffolding.
        m.box([0.1, 6.5, out(6.7) - 0.09], [0.75, 0.42, 0.24], dark);
        m.box([0.1, 6.38, out(6.6) - 0.1], [0.9, 0.1, 0.24], pole);
        m.fine = true;
        for (const x of [-1.6, -0.9, 0.9, 1.6]) {
          if (Math.abs(x) > wide / 2 - 0.4) continue;
          m.box([x, 9.5, out(9.7) - 0.09], [0.13, 0.55, 0.23], dark);
          for (const y of [4.6, 5.9, 7.6, 8.5])
            m.box(
              [x * (y > 7 ? 1.1 : 0.75), y, out(y) - 0.09],
              [0.13, 0.13, 0.22],
              dark,
            );
        }
        for (const x of [-0.35, 0.35])
          m.bar(
            [
              [x * wide, 9, out(9) - 0.3],
              [x * wide, 9, out(9) + 0.55],
            ],
            0.06,
            pole,
            5,
          );
        // Gold light from the foot of the wall.
        m.box(
          [0, 0.02, out(0) + 0.35],
          [wide * 0.8, 0.08, 0.12],
          lamp("#ffb648", 0.9),
        );
        m.fine = false;
      });
    }
    // Look-out shaded with palm leaves on one corner.
    const [w, d] = size(H);
    for (const x of [-w / 2 + 0.25, -0.3])
      m.box([x, H - 0.7, d / 2 - 0.25], [0.5, 2.6, 0.5], smooth);
    for (const x of [-w / 2 + 0.25, -0.3])
      m.box([x, H - 0.7, -d / 2 + 0.4], [0.3, 2.2, 0.3], smooth);
    m.box(
      [-w / 4 - 0.05, H + 1.5, 0.1],
      [w / 2, 0.12, d - 0.5],
      paint("#4a3a2a", 0.2),
      0,
      0.05,
    );
    m.fine = true;
    // Low ring wall: rubble posts with two dark rails between them.
    const [a, b] = [W / 2 + 2.3, D / 2 + 2.3];
    const wall = paved("#b7a284", 0.3, 0.2, 0.5);
    const corners: Point[] = [
      [-a, -b],
      [a, -b],
      [a, b],
      [-a, b],
    ];
    corners.forEach((p, i) => {
      const q = corners[(i + 1) % 4];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const n = Math.round(l / 2.9);
      const turn = Math.atan2(p[1] - q[1], q[0] - p[0]);
      m.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, turn, () => {
        m.box([0, 0, 0], [l, 0.42, 0.42], wall);
        for (let k = 0; k < n; k++) {
          const x = (k / n - 0.5) * l;
          m.tower(
            [
              { y: 0, p: oval(0.36, 0.36, 8, 0, 3) },
              { y: 1.05, p: oval(0.33, 0.33, 8, 0, 3) },
              { y: 1.25, p: oval(0.18, 0.18, 8, 0, 3) },
            ].map(({ y, p }) => ({
              y,
              p: p.map(([u, v]): Point => [u + x, v]),
            })),
            wall,
            wall,
          );
          for (const y of [0.65, 0.95])
            m.bar(
              [
                [x, y, 0],
                [x + l / n, y, 0],
              ],
              0.055,
              pole,
              6,
            );
        }
      });
    });
    m.fine = false;
  });
  return m.build();
}

/** Round tower at the abra station, with the small police post beside it. */
export function roundTower() {
  const m = new Model(500);
  const plaster = paint("#cbb594", 0.9);
  const dark = paint("#2c2119");
  const wood = paint("#5a3d28", 0.3);
  const H = 10.2;
  const r = (y: number) => 2.95 - 0.62 * (y / H);
  const ring = (y: number) => ({ y, p: oval(r(y), r(y), 28) });
  m.tower([ring(-0.5), ring(H)], plaster, null);
  m.plate({ y: H - 0.8, p: oval(r(H), r(H), 28) }, plaster);
  /** Work on the outside of the wall at an angle: x along it, z outwards. */
  const on = (a: number, y: number, build: () => void) =>
    m.at(Math.sin(a) * r(y), y, Math.cos(a) * r(y), a, build);
  for (let i = 0; i < 22; i++)
    on((i / 22) * Math.PI * 2, H, () =>
      tooth(m, [0, 0, -0.17], 0, 0.56, plaster),
    );
  for (let i = 0; i < 4; i++) {
    const a = 0.35 + (i * Math.PI) / 2;
    on(a, 5.6, () => {
      m.box([0, 0, -0.08], [0.75, 0.42, 0.24], dark);
      m.box([0, -0.14, 0], [0.95, 0.12, 0.36], wood);
    });
    m.at(0, 0, 0, a + 0.8, () => beak(m, r(8.4), 8.6, plaster));
  }
  m.fine = true;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    on(a, 8.9, () => m.box([0, 0, -0.07], [0.12, 0.6, 0.2], dark));
    on(a + 0.15, 7.6, () => m.box([0, 0, -0.07], [0.13, 0.13, 0.2], dark));
    on(a + 0.05, 4.5, () =>
      m.box([0, 0, -0.07], [0.12, i % 2 ? 0.45 : 0.13, 0.2], dark),
    );
  }
  m.fine = false;
  // Smart police post: a sand cube with dark timber doors. No outline in the
  // map; it stands right of the tower as seen from the lane.
  m.at(9.6, -0.05, -3.6, 0.1, () => {
    const [w, d, h] = [6.4, 5, 4.1];
    // The bank falls away behind it.
    m.box([0, -0.6, 0], [w, h + 0.6, d], paint("#b9a184", 0.6));
    m.box([0, h, 0], [w + 0.16, 0.14, d + 0.16], paint("#8f7a62", 0.4));
    for (const x of [-1.7, 1.5]) {
      m.box([x, 0.1, d / 2 + 0.02], [2.1, 2.9, 0.14], wood);
      m.box([x, 0.3, d / 2 + 0.06], [0.7, 1.9, 0.14], paint("#20262a", 0.2));
      for (const s of [-0.75, 0.75])
        m.box(
          [x + s, 0.9, d / 2 + 0.06],
          [0.4, 1.2, 0.14],
          paint("#3f6d72", 0.5),
        );
    }
    // Little wind tower and the green box sign on the roof.
    m.box([0.4, h, -0.6], [1.5, 0.5, 1.5], paint("#a8927a", 0.5));
    for (const [x, z] of [
      [-0.6, -0.6],
      [0.6, -0.6],
      [0.6, 0.6],
      [-0.6, 0.6],
      [0, 0],
    ])
      m.box(
        [0.4 + x, h + 0.5, z - 0.6],
        [0.22, 1, 0.22],
        paint("#a8927a", 0.5),
      );
    m.box([0.4, h + 1.5, -0.6], [1.7, 0.2, 1.7], paint("#a8927a", 0.5));
    m.box(
      [-1.6, h + 0.5, d / 2 - 0.4],
      [1, 1.1, 0.22],
      lamp("#1f7a46", 0.7),
      0.3,
    );
    m.box([-1.6, h, d / 2 - 0.4], [0.1, 0.5, 0.1], metal("#777777"));
    m.fine = true;
    for (const x of [-2.6, 0, 2.6])
      m.bar(
        [
          [x, 3.4, d / 2 - 0.2],
          [x, 3.4, d / 2 + 0.5],
        ],
        0.05,
        wood,
        5,
      );
    m.fine = false;
  });
  return m.build();
}

/** Square wind tower of the low sand building at the top of Al Hisn Street. */
export function hisnTower() {
  const m = new Model(600);
  const wall = paint("#d2b78e", 0.7);
  const trim = paint("#dfc8a2", 0.75);
  const dark = paint("#241a12");
  const [W, H] = [4, 20];
  m.at(0, 0, 0, -0.07, () => {
    m.box([0, 0, 0], [W, 13.6, W], wall);
    m.box([0, 13.6, 0], [W * 0.86, 4.9, W * 0.86], dark);
    m.box([0, 18.2, 0], [W, 1.2, W], wall);
    m.box([0, 19.4, 0], [W + 0.3, 0.22, W + 0.3], trim);
    m.box([0, 13.3, 0], [W + 0.24, 0.3, W + 0.24], trim);
    m.box([0, 0, 0], [W + 0.12, 1.1, W + 0.12], trim);
    for (let k = 0; k < 4; k++)
      m.at(0, 0, 0, (k * Math.PI) / 2, () => {
        // Four tall slots a side, each closed by a little round arch.
        const bay = (W - 0.5) / 4;
        for (let i = 0; i <= 4; i++) {
          const x = -W / 2 + 0.25 + i * bay;
          const wide = i % 4 ? 0.26 : 0.5;
          m.box([x, 13.6, W / 2 - 0.16], [wide, 4.7, 0.32], wall);
          if (i === 4) break;
          const shape = new THREE.Shape();
          const [r, c] = [bay / 2 - 0.13, x + bay / 2];
          shape.moveTo(c - bay / 2, 18.3).lineTo(c - bay / 2, 17.4);
          shape.lineTo(c - r, 17.4);
          shape.absarc(c, 17.4, r, Math.PI, 0, true);
          shape.lineTo(c + bay / 2, 17.4).lineTo(c + bay / 2, 18.3);
          m.add(
            new THREE.ExtrudeGeometry(shape, {
              depth: 0.3,
              bevelEnabled: false,
              curveSegments: 4,
            }).translate(0, 0, W / 2 - 0.31),
            wall,
          );
        }
        for (let i = 0; i < 6; i++)
          tooth(
            m,
            [((i + 0.5) / 6 - 0.5) * W, H - 0.4, W / 2 - 0.1],
            0,
            0.56,
            trim,
          );
        m.fine = true;
        // A row of teeth under the slots and two tall flat panels below.
        for (let i = 0; i < 7; i++)
          m.box(
            [((i + 0.5) / 7 - 0.5) * W, 12.95, W / 2 + 0.03],
            [0.3, 0.36, 0.14],
            trim,
          );
        for (const x of [-0.95, 0.95])
          for (const [y, h] of [
            [2, 4.4],
            [7.4, 4.6],
          ]) {
            m.box([x - 0.7, y, W / 2], [0.1, h, 0.1], trim);
            m.box([x + 0.7, y, W / 2], [0.1, h, 0.1], trim);
            m.box([x, y + h, W / 2], [1.5, 0.1, 0.1], trim);
          }
        m.fine = false;
      });
  });
  return m.build();
}
