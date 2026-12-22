// JW Marriott Hotel Marina: a tan slab with a square gateway, 123 m, and a
// lower hollow-fronted wing beside it. Sizes besides the height are estimates.
import {
  type Finish,
  facade,
  grow,
  lamp,
  Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { name } from "./jlt-kit";
import type { Point } from "./kit";

export const JW_MARRIOTT: Point = [-13573.6, 13219.9];
const WING: Point[] = [
  [-13520.1, 13262.2],
  [-13515.5, 13254.6],
  [-13505.3, 13257.7],
  [-13491.9, 13258.9],
  [-13484.3, 13257.9],
  [-13472.2, 13253.5],
  [-13458.9, 13263.7],
  [-13452.6, 13271],
  [-13463.6, 13276.3],
  [-13474.9, 13278.9],
  [-13490.3, 13280.1],
  [-13498.4, 13279.4],
];
const F = 3.25;

export function jwMarriott() {
  const m = new Model(900);
  const tan = paint("#c4a582", 0.3);
  const wall = facade("#c4a582", "#4c6474", {
    pane: 4.1,
    storey: F,
    band: 0.42,
    pier: 0.52,
    depth: 0.4,
  });
  const blue = facade("#a5b3ba", "#4a7898", {
    pane: 1.1,
    storey: F,
    band: 0.1,
    pier: 0.07,
    depth: 0.08,
  });
  const frame = paint("#d8d3c8", 0.5);
  const rail = metal("#8c7a62", 0.1);
  // Local x runs along the slab from its marina end, z towards the mall.
  const turn = Math.atan2(13219.9 - 13279.4, -13498.4 + 13573.6);
  const D = 17;
  const [g0, g1, high] = [23, 40, 28];
  const top = 121;
  m.at(0, 0, 0, turn, () => {
    const slab = (
      [x0, x1]: Point,
      [y0, y1]: Point,
      [z0, z1]: Point,
      finish: Finish,
    ) =>
      m.box(
        [(x0 + x1) / 2, y0, (z0 + z1) / 2],
        [x1 - x0, y1 - y0, z1 - z0],
        finish,
      );
    slab([0, g0], [-1, high], [0, D], wall);
    slab([g1, 65], [-1, high], [0, D], wall);
    slab([0, 65], [high, top], [0, D], wall);
    // Dark glass joint, then the second, slightly lower slab.
    slab([65, 69.5], [-1, top - 5], [2.5, D - 2.5], blue);
    slab([69.5, 95.5], [-1, top - 9], [1.5, D], wall);
    slab([0, 65], [top, top + 2], [0, 0.8], tan);
    slab([0, 65], [top, top + 2], [D - 0.8, D], tan);
    slab([0, 0.8], [top, top + 2], [0, D], tan);
    slab([18, 48], [top - 0.2, top + 2.6], [5, 12], tan);
    // Gateway: plain stone round a pale frame, eight storeys high.
    for (const [z, s] of [
      [0, -1],
      [D, 1],
    ]) {
      const face = (
        x0: number,
        x1: number,
        y0: number,
        y1: number,
        out: number,
        finish: Finish,
      ) =>
        slab(
          [x0, x1],
          [y0, y1],
          s < 0 ? [z - out, z + 0.3] : [z - 0.3, z + out],
          finish,
        );
      face(g0 - 3.4, g0 - 1.2, -1, high + 11, 0.5, tan);
      face(g1 + 1.2, g1 + 3.4, -1, high + 11, 0.5, tan);
      face(g0 - 1.2, g1 + 1.2, high + 1.2, high + 11, 0.5, tan);
      face(g0 - 1.2, g0, -1, high + 1.2, 1, frame);
      face(g1, g1 + 1.2, -1, high + 1.2, 1, frame);
      face(g0, g1, high, high + 1.2, 1, frame);
      // Narrow blue strips run from the ground to the roof.
      for (const x of [2.4, 11.2, 52.6, 61.4])
        face(x - 1.3, x + 1.3, 0, top + 1, 0.45, blue);
      for (const x of [27.4, 35.6])
        face(x - 1.1, x + 1.1, high + 11.5, top + 1, 0.45, blue);
      for (const x of [75.5, 88.5])
        slab(
          [x - 1.3, x + 1.3],
          [0, top - 8],
          s < 0 ? [1, 1.8] : [D - 0.3, D + 0.45],
          blue,
        );
      m.fine = true;
      // Small balconies between the strips.
      for (const x of [6.8, 15.6, 19.8, 31.5, 44.2, 48.4, 57, 72.5, 82, 92])
        for (let y = F * 3 + 0.9; y < top - F * 3; y += F) {
          if (x > g0 - 4 && x < g1 + 4 && y < high + 12) continue;
          const at = x > 69 && s < 0 ? 1.5 : z;
          m.box([x, y, at + s * 0.55], [2.5, 0.22, 1.2], tan);
          m.box([x, y + 0.22, at + s * 1.1], [2.5, 0.85, 0.07], rail);
        }
      m.fine = false;
    }
    // The way through: warm soffit with a few lamps.
    slab([g0, g1], [high - 0.08, high], [0.4, D - 0.4], paint("#e3cfae", 0.9));
    for (const x of [26, 31.5, 37])
      for (const z of [3.5, 8.5, 13.5])
        m.box([x, high - 0.16, z], [0.7, 0.08, 0.7], lamp("#ffe2b4", 1));
  });
  // Lower wing, hollow towards the street.
  const ring = WING.map(
    ([x, z]): Point => [x - JW_MARRIOTT[0], z - JW_MARRIOTT[1]],
  );
  const H = 62;
  // Its south side stands on columns: the hotel's drive passes below.
  m.solid(ring, 7, H, wall, tan);
  m.plate({ y: 7, p: ring }, paint("#e3cfae", 0.9));
  const lobby = [
    [-13515, 13256],
    [-13505, 13258.5],
    [-13492, 13259.7],
    [-13484, 13258.7],
    [-13473, 13255],
    [-13468, 13262],
    [-13476, 13268.5],
    [-13508, 13268],
  ].map(([x, z]): Point => [x - JW_MARRIOTT[0], z - JW_MARRIOTT[1]]);
  m.solid(
    lobby,
    -1,
    7,
    facade("#c4a582", "#6d8288", {
      pane: 2.6,
      storey: 6.6,
      band: 0.08,
      pier: 0.12,
      depth: 0.3,
    }),
    tan,
  );
  for (const [x, z] of [
    [-13460, 13271.5],
    [-13466, 13267.5],
    [-13484, 13279],
    [-13508.5, 13272],
  ])
    m.box([x - JW_MARRIOTT[0], -1, z - JW_MARRIOTT[1]], [1.4, 8, 1.4], tan);
  m.solid(grow(ring, 0.4), H, H + 1.6, tan, tan);
  for (let k = 1; k < 5; k++) {
    const [a, b] = [ring[k], ring[k + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n: Point = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    const face = Math.atan2(n[0], n[1]);
    const put = (t: number, out: number, y: number): Vec => [
      a[0] + (b[0] - a[0]) * t + n[0] * out,
      y,
      a[1] + (b[1] - a[1]) * t + n[1] * out,
    ];
    m.box(put(0.5, 0.1, 7), [1.9, H - 6.4, 0.7], blue, face);
    m.fine = true;
    for (const t of [0.22, 0.78])
      for (let y = F * 2 + 0.9; y < H - F; y += F) {
        m.box(put(t, 0.55, y), [2.3, 0.22, 1.2], tan, face);
        m.box(put(t, 1.1, y + 0.22), [2.3, 0.85, 0.07], rail, face);
      }
    m.fine = false;
  }
  const group = m.build();
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const at = (x: number, y: number, z: number): Vec => [
    x * c + z * s,
    y,
    z * c - x * s,
  ];
  const mid = (g0 + g1) / 2;
  group.add(
    name("EMAAR", 14, "#4a4540", [
      [at(mid, high + 6, -0.58), turn + Math.PI],
      [at(mid, high + 6, D + 0.58), turn],
    ]),
  );
  return group;
}
