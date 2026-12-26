// Al Seef on the Bur Dubai bank of the creek: tan sails, bulb strings and
// timber awnings over the lane of the heritage part, and the lantern masts of
// the modern part, behind the walk that quays.ts lays. Places follow the
// outlines and the shore in the map; sizes are judged from street frames.
import * as THREE from "three";
import {
  type Finish,
  fabric,
  lamp,
  Model,
  metal,
  oval,
  paint,
  type Vec,
} from "./coat";
import { SEEF_RISE, SHORE_RISE, settle } from "./ground-rise";
import type { Point } from "./kit";

/** Middle of the lane every few metres, with the free width left and right. */
// biome-ignore format: a table of coordinates
const LANE: [number, number, number, number][] = [[2822.2,-7475.5,3.7,3.5],[2831.3,-7476.6,3.9,4.1],[2840.3,-7477,4.2,4.2],[2849.3,-7477.8,4.4,4.4],[2858.3,-7478.6,4.6,4.7],[2867.4,-7478.7,4.9,4.2],[2876.2,-7479.9,4.2,4.7],[2884.6,-7482.2,7,6.7],[2893.6,-7479.9,7,6.8],[2903.2,-7481.4,5.9,7],[2911.6,-7477.1,7,7],[2920.1,-7474.2,5.7,7],[2928.4,-7470.6,6.5,7],[2937.5,-7471.2,7,7],[2946.5,-7469.8,7,5.1],[2955,-7467.6,3.9,7],[2962.3,-7462.6,5.7,3.8],[2971.7,-7462.1,3.7,4.8],[2980.9,-7461.1,7,6.2],[2990.1,-7459.5,7,6.8],[2998.7,-7456,7,7],[3007.2,-7452.6,7,7],[3014.6,-7447.1,7,5.4],[3022,-7441.5,1.6,4.4],[3028.9,-7435.3,4,3.3],[3037.5,-7432.1,4,3.6],[3046.4,-7430,3.2,4.6],[3054.8,-7426.4,7,5],[3063.3,-7423.5,3.5,4.8],[3071.1,-7418.8,4.1,3.3],[3079.5,-7415.3,3.2,3.3],[3088.1,-7412.3,2.9,3.4],[3096.6,-7409.4,4.2,3.7]];
/** House walls along it, left to right as seen from the lane. */
// biome-ignore format: a table of coordinates
const WALLS: [number, number, number, number][] = [[3102.5,-7403.1,3051.5,-7422.4],[3044.1,-7425.7,3018.2,-7435.1],[3019.5,-7438.9,2996,-7447.4],[3063.2,-7427.4,3086.5,-7415.7],[3021.1,-7443.7,3045.1,-7433.6],[2986.9,-7470.6,3017.2,-7456.6],[2992.2,-7451.8,2955.9,-7460.4],[2936.5,-7459.2,2921,-7462.8],[2895,-7471.2,2886,-7475.4],[2886,-7475.4,2845.5,-7473.1],[2845.5,-7473.1,2822.4,-7471.8],[2799.2,-7477.3,2853.4,-7482.6],[2954.8,-7472.1,2974.2,-7464.9],[2918.3,-7480.8,2928.8,-7476.6],[2856.8,-7483,2878.2,-7484.3],[2896.5,-7490.5,2904.1,-7490.5]];
/** Shore of the modern part, from north to south; the land is on the west. */
// biome-ignore format: a table of coordinates
const SHORE: Point[] = [[3489.8,-7092.1],[3507.8,-7066.7],[3523.4,-7038.1],[3529.5,-7025.4],[3539.3,-7011.4],[3560,-6972.7],[3572.4,-6959.2],[3582.5,-6933.5],[3587.3,-6923.7],[3594.3,-6912.8],[3614.9,-6891.8],[3641.7,-6854.3],[3653.1,-6841.3],[3678.5,-6817.7],[3691.8,-6800.8],[3702.7,-6782.4],[3714.2,-6769.2],[3733,-6752.1],[3742.3,-6741.3],[3762.4,-6709.4]];

export const SEEF_LANE: Point = [2960, -7450];
export const SEEF_SHORE: Point = [3622, -6900];

const WOOD = paint("#6b4a32", 0.4);
const POLE = paint("#8a6a48", 0.4);
const BULB = lamp("#ffd08a", 1);

/** A cable with bulbs from a to b, sagging in the middle. */
function bulbs(m: Model, a: Vec, b: Vec, sag: number) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const at = (t: number): Vec => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t),
    a[2] + (b[2] - a[2]) * t,
  ];
  const wire = paint("#231d18");
  m.bar(
    Array.from({ length: 7 }, (_, i) => at(i / 6)),
    0.012,
    wire,
    3,
  );
  const n = Math.max(Math.round(l / 1), 2);
  for (let i = 1; i < n; i++) {
    const [x, y, z] = at(i / n);
    m.add(new THREE.OctahedronGeometry(0.055).translate(x, y - 0.09, z), BULB);
  }
}

/** Tan sail between four corners, slack in the middle. */
function sail(m: Model, [a, b, c, d]: Vec[], look: Finish) {
  m.sheet(
    8,
    8,
    (u, v): Vec => {
      // The edges hang in as well, so the outline looks like cut cloth.
      const e = (t: number) => 4 * t * (1 - t);
      const p = u + (0.5 - u) * 0.14 * e(v);
      const q = v + (0.5 - v) * 0.14 * e(u);
      const mix = (k: 0 | 1 | 2) =>
        (a[k] * (1 - p) + b[k] * p) * (1 - q) + (d[k] * (1 - p) + c[k] * p) * q;
      return [mix(0), mix(1) - 0.75 * e(u) * e(v) - 0.12 * e(u), mix(2)];
    },
    look,
  );
}

/** Sails, bulbs, doors and awnings of the heritage lanes. */
export function seefLane() {
  const m = new Model(420);
  const [x0, z0] = SEEF_LANE;
  const tan = fabric("#cfa970", 0.75);
  const pale = fabric("#d9bb8a", 0.75);
  const n = LANE.length;
  const left = LANE.map((_, i): Point => {
    const [a, b] = [LANE[Math.max(i - 1, 0)], LANE[Math.min(i + 1, n - 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
  });
  const corner = (i: number, t: number, across: number, y: number): Vec => {
    const [p, q] = [LANE[i], LANE[i + 1]];
    return [
      p[0] + (q[0] - p[0]) * t + left[i][0] * across - x0,
      y,
      p[1] + (q[1] - p[1]) * t + left[i][1] * across - z0,
    ];
  };
  for (let i = 0; i + 1 < n; i++) {
    const w = Math.min(LANE[i][2], LANE[i + 1][2]) - 0.15;
    const e = Math.min(LANE[i][3], LANE[i + 1][3]) - 0.15;
    // Every sixth sail is missing and lets the sun in.
    if (i % 6 === 5 || w + e < 4) continue;
    const [hi, lo] = i % 2 ? [6.3, 5.4] : [5.5, 6.4];
    const four = [
      corner(i, 0.04, w, hi),
      corner(i, 0.96, w, lo),
      corner(i, 0.96, -e, hi),
      corner(i, 0.04, -e, lo),
    ];
    sail(m, four, i % 3 ? tan : pale);
    m.fine = true;
    bulbs(m, four[0], four[3], 0.55);
    if (i % 2) bulbs(m, four[0], four[2], 0.7);
    m.fine = false;
    // Rough poles carry the corners where no wall is close.
    for (const [k, free] of [w, w, e, e].entries()) {
      if (free < 6.4 || k === 1 || k === 2) continue;
      const [x, y, z] = four[k];
      m.bar(
        [
          [x, 0, z],
          [x + 0.12, y * 0.5, z],
          [x, y + 0.7, z],
        ],
        0.13,
        POLE,
        6,
        0.09,
      );
    }
  }
  // Doors, awnings of sticks and old wall lamps along the houses.
  const doors = ["#2fa5b5", "#6b4a32", "#4f9a94", "#5a3d28", "#7a5a3c"];
  WALLS.forEach(([ax, az, bx, bz], w) => {
    const l = Math.hypot(bx - ax, bz - az);
    const turn = Math.atan2(az - bz, bx - ax);
    const count = Math.floor(l / 5.2);
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      m.at(ax + (bx - ax) * t - x0, 0, az + (bz - az) * t - z0, turn, () => {
        const k = w * 3 + i * 7;
        const look = paint(doors[k % 5], 0.5);
        const sand = paint("#d3bb92", 0.7);
        // Plaster surround with planks inside.
        m.box([0, 0, 0.06], [2.3, 2.95, 0.2], sand);
        m.box([0, 0.12, 0.1], [1.7, 2.35, 0.2], look);
        m.fine = true;
        for (const x of [-0.6, -0.3, 0, 0.3, 0.6])
          m.box([x, 0.16, 0.2], [0.025, 2.27, 0.02], paint("#2a211a"));
        for (const y of [0.45, 1.25, 2.05])
          m.box([0, y, 0.2], [1.6, 0.1, 0.03], look);
        if (k % 3 === 0) {
          // Leaning awning: poles, struts and a mat of sticks.
          const out = 1.6;
          for (const x of [-1.3, 1.3]) {
            m.bar(
              [
                [x, 2.2, 0.1],
                [x, 2.95, out],
              ],
              0.05,
              POLE,
              5,
            );
            m.bar(
              [
                [x, 3.45, 0.1],
                [x, 2.95, out],
              ],
              0.05,
              POLE,
              5,
            );
          }
          for (let s = 0; s < 9; s++) {
            const v = s / 8;
            m.bar(
              [
                [-1.7 + 0.1 * Math.sin(s * 5), 3.5 - 0.5 * v, 0.1 + out * v],
                [1.7 + 0.1 * Math.cos(s * 7), 3.5 - 0.5 * v, 0.1 + out * v],
              ],
              0.06,
              s % 2 ? POLE : WOOD,
              4,
            );
          }
        } else {
          // Black gooseneck lamp over the door.
          const ink = metal("#1f1d1b");
          m.bar(
            [
              [0, 3.3, 0.05],
              [0, 3.65, 0.3],
              [0, 3.5, 0.6],
            ],
            0.018,
            ink,
            4,
          );
          m.bar(
            [
              [0, 3.52, 0.6],
              [0, 3.32, 0.6],
            ],
            0.05,
            ink,
            8,
            0.17,
          );
          m.box([0, 3.27, 0.6], [0.14, 0.07, 0.14], BULB);
        }
        // Pole ends stick out of the wall under the roof.
        for (const x of [-2, -1, 0, 1, 2])
          m.bar(
            [
              [x, 4.75, -0.1],
              [x, 4.75, 0.45],
            ],
            0.06,
            WOOD,
            5,
          );
        // Slack black cables from house to house.
        m.bar(
          Array.from({ length: 5 }, (_, s): Vec => {
            const v = s / 4;
            return [(v - 0.5) * (l / count), 4.35 - 0.8 * v * (1 - v), 0.16];
          }),
          0.022,
          paint("#1c1816"),
          4,
        );
        m.fine = false;
      });
    }
  });
  return settle(m.build(), SEEF_LANE, SEEF_RISE);
}

/** Slim brown mast with a ribbed lantern drum. */
function mast(m: Model, x: number, z: number, h: number) {
  const brown = metal("#5a3a30", 0.4);
  m.bar(
    [
      [x, 0, z],
      [x, 1.3, z],
    ],
    0.13,
    metal("#7d7f80"),
    10,
  );
  m.bar(
    [
      [x, 1.2, z],
      [x, h - 1, z],
    ],
    0.085,
    brown,
    8,
  );
  const drum = h > 9 ? 1.5 : 1.15;
  m.bar(
    [
      [x, h - 1, z],
      [x, h - 1 + drum, z],
    ],
    0.24,
    lamp("#fff0d0", 1),
    10,
  );
  m.fine = true;
  const cage = metal("#a9a6a0", 0.6);
  for (let k = 0; k <= 5; k++)
    m.add(
      new THREE.TorusGeometry(0.36, 0.02, 4, 14)
        .rotateX(Math.PI / 2)
        .translate(x, h - 1 + (drum * k) / 5, z),
      cage,
    );
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    m.box(
      [x + Math.cos(a) * 0.36, h - 1, z + Math.sin(a) * 0.36],
      [0.025, drum, 0.025],
      cage,
    );
  }
  m.fine = false;
}

/** Masts, bollards and a kiosk of the modern part; quays.ts lays the walk. */
export function seefShore() {
  const m = new Model(480);
  const [x0, z0] = SEEF_SHORE;
  const path = SHORE.map(([x, z]): Point => [x - x0, z - z0]);
  const lengths = path
    .slice(1)
    .map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  /** A point `s` metres down the shore, `inland` metres back from it. */
  const at = (s: number, inland: number): Point => {
    let [i, rest] = [0, Math.min(Math.max(s, 0), total - 1e-3)];
    while (rest > lengths[i]) rest -= lengths[i++];
    const [a, b] = [path[i], path[i + 1]];
    const t = rest / lengths[i];
    const [ux, uz] = [(b[0] - a[0]) / lengths[i], (b[1] - a[1]) / lengths[i]];
    // Running south, the land lies on the right-hand side.
    return [
      a[0] + (b[0] - a[0]) * t - uz * inland,
      a[1] + (b[1] - a[1]) * t + ux * inland,
    ];
  };
  const brown = paint("#4b3029", 0.3);
  m.fine = true;
  // Round bollards with a louvred light on top, in pairs.
  for (let s = 66; s < total; s += 34)
    for (const d of [0, 1.3]) {
      const [x, z] = at(s + d, 8.9);
      m.tower(
        [
          {
            y: 0,
            p: oval(0.11, 0.11, 10).map(([a, b]): Point => [a + x, b + z]),
          },
          {
            y: 0.62,
            p: oval(0.11, 0.11, 10).map(([a, b]): Point => [a + x, b + z]),
          },
        ],
        brown,
        brown,
      );
      for (const y of [0.66, 0.74, 0.82])
        m.bar(
          [
            [x, y, z],
            [x, y + 0.035, z],
          ],
          0.13,
          brown,
          10,
        );
      m.bar(
        [
          [x, 0.6, z],
          [x, 0.86, z],
        ],
        0.07,
        lamp("#ffe2b0", 1),
        8,
      );
    }
  m.fine = false;
  for (let s = 8, k = 0; s < total; s += 30, k++) {
    const [x, z] = at(s, 9.2);
    mast(m, x, z, k % 4 === 2 ? 12 : 7.2);
  }
  // Ice-cream kiosk of black and timber slats; its place is an estimate.
  const [kx, kz] = at(92, 11);
  const [ka, kb] = at(94, 11);
  m.at(kx, 0, kz, Math.atan2(kz - kb, ka - kx), () => {
    const black = paint("#1b1a19", 0.2);
    const oak = paint("#a8703c", 0.6);
    m.box([0, 0, 0], [3.2, 1.15, 3.2], black);
    m.box([0, 1.15, 0], [3.3, 0.07, 3.3], oak);
    for (const [x, z] of [
      [-1.5, -1.5],
      [1.5, -1.5],
      [1.5, 1.5],
      [-1.5, 1.5],
    ])
      m.box([x, 0, z], [0.16, 2.7, 0.16], oak);
    m.box([0, 2.65, 0], [3.7, 0.5, 3.7], black);
    m.box([0, 3.15, 0], [3.8, 0.08, 3.8], oak);
    m.box([0, 2.6, 0], [3, 0.06, 3], lamp("#fff0cf", 0.8));
    m.fine = true;
    for (let k = 0; k < 4; k++)
      m.at(0, 0, 0, (k * Math.PI) / 2, () => {
        for (let i = 0; i < 14; i++)
          m.box(
            [(i / 13 - 0.5) * 3, 0.05, 1.62],
            [0.06, 1.05, 0.05],
            k % 2 ? oak : black,
          );
        m.box([0, 2.78, 1.86], [2.6, 0.24, 0.02], lamp("#f7f7f2", 0.9));
      });
    m.fine = false;
  });
  return settle(m.build(), SEEF_SHORE, SHORE_RISE);
}
