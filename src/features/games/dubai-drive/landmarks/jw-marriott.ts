// JW Marriott Hotel Marina: a tan slab with a square gateway, 165 m, and a
// lower hollow-fronted wing beside it. The height is measured on two photographs
// against the mapped length of the slab; columns are read off the same pictures.
import * as THREE from "three";
import {
  type Finish,
  facade,
  grow,
  lamp,
  metal,
  paint,
  type Vec,
} from "./coat";
import { glowSkin, lit } from "./glow";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { Solid } from "./solid";
import { Street } from "./street-kit";
import { letters } from "./street-signs";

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
const F = 3.3;

/**
 * Columns of the long sides, in metres from the marina end: blue glass strips
 * and stacks of balconies, above and below the change at about 68 m.
 */
const STRIPS: Point[] = [
  [9.6, 12.4],
  [14, 17.4],
  [23.4, 26.3],
  [27.6, 31.2],
  [41.6, 44.2],
  [45.9, 48.8],
  [59.4, 61.8],
  [63.2, 66],
  [75.5, 78.2],
  [80.3, 83],
];
const STACKS: Point[] = [
  [5.4, 9.2],
  [18.7, 22.8],
  [32.6, 36.6],
  [37, 41],
  [50, 53.9],
  [54.4, 58.2],
  [67.7, 71],
  [71.4, 74.8],
  [84.5, 88.4],
  [88.8, 92.6],
];

export function jwMarriott() {
  const m = new Street(1000);
  const tan = paint("#c9a87e", 0.45);
  const wall = facade("#c9a87e", "#4c6474", {
    pane: 4.1,
    storey: F,
    band: 0.42,
    pier: 0.52,
    depth: 0.4,
  });
  const blue = facade("#8fa3ad", "#33576e", {
    pane: 1.4,
    storey: F,
    band: 0.1,
    pier: 0.06,
    depth: 0.08,
  });
  // Storeys of this height are nearly all lit after dark, as hotel rooms are.
  const strip = facade("#8fa3ad", "#33576e", {
    pane: 1.4,
    storey: 4.55,
    band: 0.1,
    pier: 0.06,
    depth: 0.08,
  });
  const crown = facade("#a9b8bc", "#6f93a0", {
    pane: 1.4,
    storey: 2.5,
    band: 0.06,
    pier: 0.05,
    depth: 0.05,
  });
  const frame = paint("#d8d3c8", 0.5);
  const rail = metal("#8c7a62", 0.1);
  const door = facade("#c9a87e", "#38474f", {
    pane: 2,
    storey: F,
    band: 0.12,
    pier: 0.1,
    depth: 0.3,
  });
  // Local x runs along the slab from its marina end, z towards the mall.
  const turn = Math.atan2(13219.9 - 13279.4, -13498.4 + 13573.6);
  const D = 17;
  const L = 95.9;
  const [g0, g1, high] = [21, 42, 36];
  const block = 47;
  const change = 68;
  const top = 157;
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
    slab([0.6, g0], [-2, high], [0.3, D - 0.3], tan);
    slab([g1, L - 0.4], [-1, high], [0.3, D - 0.3], tan);
    slab([0.6, L - 0.4], [high, top], [0.3, D - 0.3], tan);
    // Glass wraps the marina end with a pale fin, and stands over the roof.
    slab([-0.4, 0.8], [14, top], [0, D], blue);
    slab([-1.4, -0.2], [14, top + 8], [D / 2 - 0.5, D / 2 + 0.5], frame);
    slab([L - 0.8, L + 0.2], [-1, top], [0, D], blue);
    slab([-0.4, L + 0.2], [top + 0.2, top + 8], [-0.1, 0.5], crown);
    slab([-0.4, L + 0.2], [top + 0.2, top + 8], [D - 0.5, D + 0.1], crown);
    slab([-0.4, 0.2], [top + 0.2, top + 8], [0, D], crown);
    slab([L - 0.4, L + 0.2], [top + 0.2, top + 8], [0, D], crown);
    slab([12, 60], [top - 0.2, top + 5], [5, 12], tan);
    // Two sides: s points away from the middle of the slab.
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
          s < 0 ? [z - out, z + 0.4] : [z - 0.4, z + out],
          finish,
        );
      face(-0.4, 3.8, 14, top, 0.1, blue);
      face(93.2, L + 0.2, -1, top, 0.1, blue);
      face(3.8, 93.2, top - 3.4, top + 0.2, 0.5, tan);
      for (const [a, b] of STRIPS) {
        const foot = a < 45 ? change : 3;
        face(a, b, foot, top - 3.4, 0.05, strip);
      }
      // Dark rooms behind the balconies.
      for (const [a, b] of STACKS) face(a, b, change, top - 3.4, 0.02, door);
      for (const [a, b] of STACKS)
        if (a > 45) face(a, b, 6, change, 0.02, door);
      // Below the change the balconies stand where the strips were.
      for (const [a, b] of STRIPS)
        if (a < 40) face(a, b, block + 1, change - 3, 0.02, door);
      // Plain block round the gateway, with three narrow stacks beside it.
      face(3.8, g0, -2, block, 0.6, tan);
      face(g0, g1 + 3.4, high + 1.2, block, 0.6, tan);
      face(g1 + 1.4, g1 + 3.4, -1, block, 0.6, tan);
      for (const x of [5.8, 9.9, 14.8]) face(x, x + 2.4, 15, 38, 0.65, door);
      face(g0 - 0.1, g0 + 1.3, -1, high + 1.2, 1.1, frame);
      face(g1 - 1.3, g1 + 0.1, -1, high + 1.2, 1.1, frame);
      face(g0, g1, high - 0.2, high + 1.2, 1.1, frame);
      if (s < 0) {
        // Towards the road a dark joint parts the slab in two.
        face(61.5, 66, -1, top + 2, 0.8, blue);
        face(66, 93.2, top - 5.4, top + 0.4, 0.9, tan);
      }
      m.fine = true;
      const slabs = new Faces();
      const bars = new Faces();
      const balcony = (x0: number, x1: number, y: number) => {
        // Listed left to right as seen from outside on either side.
        const [a, b] = s > 0 ? [x0, x1] : [x1, x0];
        const path: Point[] = [
          [a, z],
          [a, z + s * 1.2],
          [b, z + s * 1.2],
          [b, z],
        ];
        slabs.slab(path, y - 0.25, y, true);
        bars.band(path, y + 0.05, y + 1);
      };
      for (let y = F; y < top - 5; y += F) {
        if (y > change - 1 || y < block)
          for (const [a, b] of STACKS) {
            if (y < block && a < 45) continue;
            balcony(a, b, y);
          }
        else if (y > block + 1) {
          for (const [a, b] of STRIPS) if (a < 40) balcony(a, b, y);
          for (const [a, b] of STACKS) if (a > 45) balcony(a, b, y);
        }
        if (y > 15 && y < 37)
          for (const x of [5.8, 9.9, 14.8]) balcony(x, x + 2.4, y);
      }
      slabs.into(m, tan);
      bars.into(m, rail);
      m.fine = false;
    }
    // The way through: warm soffit with a few lamps.
    slab([g0, g1], [high - 0.08, high], [0.4, D - 0.4], paint("#e3cfae", 0.9));
    for (const x of [25, 31.5, 38])
      for (const z of [3.5, 8.5, 13.5])
        m.box([x, high - 0.16, z], [0.7, 0.08, 0.7], lamp("#ffe2b4", 1));
  });
  // Lower wing, hollow towards the street.
  const ring = WING.map(
    ([x, z]): Point => [x - JW_MARRIOTT[0], z - JW_MARRIOTT[1]],
  );
  const H = 70;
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
  // Two long balconies over the drive, and a low block with three tall panes.
  const hollow = ring.slice(1, 7);
  const ledge = grow(ring, 1.5).slice(1, 7);
  for (const y of [11.5, 16.4]) {
    const path: Point[] = [hollow[5], ...[...ledge].reverse(), hollow[0]];
    new Faces().slab(path, y - 0.5, y, true).into(m, tan);
    new Faces().band(path, y + 0.05, y + 1.05).into(m, rail);
  }
  m.at(0, 0, 0, turn, () =>
    letters(m, "EMAAR", [(g0 + g1) / 2, 41, D - 0.28], 0, {
      high: 3.6,
      wide: 17,
      font: "bold",
      color: "#1f1e1d",
      deep: 0.3,
      light: "back",
      glow: "#ffffff",
      strong: 1,
    }),
  );
  const group = m.build();
  group.add(evening(turn, L, D, [g0, g1, high], [change, top]));
  return group;
}

/**
 * After dark the slab is all gold: a string of lamps beside every stack of
 * balconies, a line along the roof and down to the water, blue in the gateway.
 */
function evening(
  turn: number,
  long: number,
  deep: number,
  [g0, g1, high]: number[],
  [from, top]: Point,
) {
  const glow = new Solid();
  glow.place.makeRotationY(turn);
  /** A lit field on a long side; `z` is its place across the slab. */
  const field = (x0: number, x1: number, y0: number, y1: number, z: number) => {
    const [a, b] = z > 0 ? [x0, x1] : [x1, x0];
    glow.polygon([
      new THREE.Vector3(a, y0, z),
      new THREE.Vector3(b, y0, z),
      new THREE.Vector3(b, y1, z),
      new THREE.Vector3(a, y1, z),
    ]);
  };
  const end = (x: number, z0: number, z1: number, y0: number, y1: number) => {
    const [a, b] = x < long / 2 ? [z0, z1] : [z1, z0];
    glow.polygon([
      new THREE.Vector3(x, y0, a),
      new THREE.Vector3(x, y0, b),
      new THREE.Vector3(x, y1, b),
      new THREE.Vector3(x, y1, a),
    ]);
  };
  const beside = STACKS.flatMap(([a, b]) => [a - 0.45, b + 0.45]);
  glow.finish(lit("#ffae35", "#c5a47a"));
  for (const z of [-0.05, deep + 0.05]) {
    for (const x of beside)
      for (let y = from + F; y < top - 5; y += F)
        field(x - 0.22, x + 0.22, y + 0.9, y + 1.7, z + Math.sign(z) * 0.05);
  }
  glow.finish(lit("#ffc24d", "#a9b8bc"));
  for (const z of [-0.18, deep + 0.18]) {
    field(-0.4, long + 0.2, top + 7.2, top + 8.1, z);
    field(-0.5, 0.1, 14, top + 7.2, z);
  }
  for (const x of [-0.56, long + 0.34])
    end(x, -0.1, deep + 0.1, top + 7.2, top + 8.1);
  for (const [z0, z1] of [
    [-0.18, 0.4],
    [deep - 0.4, deep + 0.18],
  ])
    end(-0.56, z0, z1, 14, top + 7.2);
  glow.finish(lit("#2b5dff", "#cfb087"));
  for (const [x, s] of [
    [g0 + 0.1, 1],
    [g1 - 0.1, -1],
  ])
    for (const z of [2.4, 7, 11.6]) {
      const [a, b] = s > 0 ? [z + 2.6, z] : [z, z + 2.6];
      glow.polygon([
        new THREE.Vector3(x, 0.4, a),
        new THREE.Vector3(x, 0.4, b),
        new THREE.Vector3(x, high - 1, b),
        new THREE.Vector3(x, high - 1, a),
      ]);
    }
  return glow.build(glowSkin());
}
