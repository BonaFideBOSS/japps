// The works beyond the crash barrier under the ramp at KG Tower: bare sand with
// heaps, striped concrete barriers, pipes, rubble and the fence with barbed wire of
// the power station; and the green before the podium of 52|42 with its hedges, a
// sign and the board of a noodle shop. After photographs from the street, December
// 2026; places from two standpoints.
import { metal, paint, type Vec } from "./coat";
import { plan, rise } from "./kg-ground";
import { count } from "./kg-kit";
import type { Point } from "./kit";
import { hedge } from "./street-green";
import { Pavement } from "./street-ground";
import { near, net, rod, type Street } from "./street-kit";
import { letters } from "./street-signs";
import { umbrellaTrees } from "./umbrella-trees";

const SAND = "#b38d59";
const at = (x: number, z: number, up = 0): Vec => {
  const [[u, w]] = plan([[x, z]]);
  return [u, rise(u, w) + up, w];
};

/** The bare ground, a hand above that of the map. */
export function pitGround() {
  const g = new Pavement(rise);
  g.lay(
    plan([
      [-1285, 874],
      [-1282, 880],
      [-1280.4, 887],
      [-1278.8, 893],
      [-1278.6, 900],
      [-1284, 910],
      [-1297, 916],
      [-1314, 914],
      [-1318, 903],
      [-1314, 889],
      [-1306, 875],
      [-1295, 869],
    ]),
    "soil",
    { up: 0.02, hue: SAND, worn: 0.8 },
  );
  return g.build();
}

/** A heap of sand: steep, with a crest that is not quite in the middle. */
function heap(
  m: Street,
  [x, y, z]: Vec,
  [long, wide, high]: Vec,
  turn: number,
  seed: number,
  hex = SAND,
) {
  const [nu, nv] = [22, 7];
  m.at(x, y - 0.1, z, turn, () =>
    m.sheet(
      nu,
      nv,
      (u, v): Vec => {
        const a = u * Math.PI * 2;
        const r = 1 - v;
        const lump =
          1 +
          0.11 * Math.sin(a * 3 + seed) +
          0.07 * Math.sin(a * 7 + seed * 2.3) +
          0.05 * Math.sin(a * 11 + v * 9 + seed);
        const lift =
          Math.min(1.12 * v ** 0.86, 1) +
          0.05 * Math.sin(a * 5 + v * 14 + seed) * (1 - v);
        return [
          (Math.cos(a) * r * lump + 0.12 * v) * (long / 2),
          high * lift,
          -Math.sin(a) * r * lump * (wide / 2),
        ];
      },
      paint(hex, 0.05),
    ),
  );
}

/** A row of concrete barriers from one place to another, painted in turns. */
function barriers(
  m: Street,
  [a, b]: [Point, Point],
  [one, other]: [string, string],
) {
  const [p, q] = plan([a, b]);
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const n = Math.max(Math.round(l / 1.05), 1);
  const turn = Math.atan2(p[1] - q[1], q[0] - p[0]);
  for (const k of count(0, n - 1)) {
    const t = (k + 0.5) / n;
    const [x, z] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const ring = (w: number, d: number): Point[] => [
      [-w, d],
      [w, d],
      [w, -d],
      [-w, -d],
    ];
    const w = l / n / 2 - 0.01;
    m.at(x, rise(x, z), z, turn, () =>
      m.tower(
        [
          { y: 0, p: ring(w, 0.29) },
          { y: 0.12, p: ring(w, 0.28) },
          { y: 0.34, p: ring(w, 0.13) },
          { y: 0.82, p: ring(w, 0.09) },
        ],
        paint(k % 2 ? one : other, 0.06),
        paint(k % 2 ? one : other, 0.06),
      ),
    );
  }
}

/** Wire on posts whose tops fork to both sides for the barbed wire. */
function fence(m: Street, line: Point[]) {
  const post = paint("#7c756a", 0.04);
  const path = plan(line);
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.round(l / 3);
    const [u, w] = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    for (const k of count(0, n)) {
      const [x, z] = [
        a[0] + ((b[0] - a[0]) * k) / n,
        a[1] + ((b[1] - a[1]) * k) / n,
      ];
      const y = rise(x, z);
      rod(m, [x, y, z, x, y + 2.5, z], 0.045, post, 5);
      for (const e of [-1, 1])
        rod(
          m,
          [x, y + 2.5, z, x + u * 0.42 * e, y + 2.95, z + w * 0.42 * e],
          0.03,
          post,
          4,
        );
    }
    const y = rise(...a);
    net(
      m,
      [
        [a[0], y, a[1]],
        [b[0], y, b[1]],
        [b[0], y + 2.45, b[1]],
        [a[0], y + 2.45, a[1]],
      ],
      { hex: "#6b6456", size: 0.06 },
    );
    near(m, () => {
      for (const [e, h] of [
        [-0.38, 2.9],
        [0.38, 2.9],
        [-0.2, 2.7],
        [0.2, 2.7],
      ])
        rod(
          m,
          [
            a[0] + u * e,
            y + h,
            a[1] + w * e,
            b[0] + u * e,
            y + h,
            b[1] + w * e,
          ],
          0.012,
          post,
          3,
        );
    });
  }
}

export function kgPit(m: Street) {
  heap(m, at(-1291.2, 905.6), [6.2, 4.4, 1.05], 1.5, 0.4);
  heap(m, at(-1291.6, 900.4), [8.4, 5, 1.45], 1.75, 2.1);
  heap(m, at(-1290.6, 895.6), [4.2, 3.4, 0.85], 1.2, 4.2);
  heap(m, at(-1295.4, 902.8), [5, 3.6, 0.8], 0.6, 5.5);
  heap(m, at(-1299, 887), [4.4, 3, 0.55], 0.3, 1.3, "#8e8375");
  barriers(
    m,
    [
      [-1314.6, 910.8],
      [-1307.2, 903.4],
    ],
    ["#b23a34", "#d8d5cb"],
  );
  barriers(
    m,
    [
      [-1302, 911.6],
      [-1296.8, 909.4],
    ],
    ["#c08a2c", "#2c2b29"],
  );
  // Red and white tanks of plastic towards the lane.
  for (const [i, [x, z]] of (
    [
      [-1287.2, 881.6],
      [-1288.5, 880.3],
      [-1289.9, 879.1],
      [-1291.4, 877.6],
      [-1293, 876.6],
    ] as Point[]
  ).entries())
    m.box(
      at(x, z),
      [1.35, 0.78, 0.42],
      paint(i % 3 === 2 ? "#d9d6cd" : "#b5342f", 0.12),
      0.75 + i * 0.05,
    );
  // Black pipes in a stack.
  const [p, q] = [at(-1309.2, 903.4), at(-1304.6, 896.4)];
  for (const [k, h] of [
    [0, 0.2],
    [0.42, 0.2],
    [0.84, 0.2],
    [0.21, 0.55],
    [0.63, 0.55],
  ])
    rod(
      m,
      [
        p[0] - k * 0.84,
        p[1] + h,
        p[2] + k * 0.55,
        q[0] - k * 0.84,
        q[1] + h,
        q[2] + k * 0.55,
      ],
      0.2,
      paint("#1c1c1d", 0.05),
      8,
    );
  // Lumps of broken concrete.
  for (const k of count(0, 17)) {
    const [a, r] = [k * 2.4, 0.5 + (k % 6) * 0.42];
    const s = 0.28 + ((k * 7) % 5) * 0.1;
    m.box(
      at(-1306.5 + Math.cos(a) * r * 1.5, 882.5 + Math.sin(a) * r, -0.05),
      [s * 1.5, s, s * 1.1],
      paint(k % 3 ? "#9d968a" : "#857d71", 0.05),
      a,
      0.3,
    );
  }
  // Blue board of the works on two posts; its words cannot be read.
  m.at(...at(-1287.6, 883.4), 2.3, () => {
    for (const x of [-0.55, 0.55])
      m.box([x, 0, -0.05], [0.06, 1.9, 0.06], paint("#8c9094", 0.05));
    m.box([0, 0.75, 0], [1.4, 1.1, 0.04], paint("#2f6d9c", 0.12));
    m.box([-0.32, 1.12, 0.024], [0.5, 0.5, 0.008], paint("#d9e0e2", 0.15));
  });
  fence(m, [
    [-1346, 931],
    [-1356, 927],
    [-1366, 914.8],
    [-1377, 898.8],
    [-1386, 886],
  ]);
  green(m);
}

/** Lawn edges, hedges and boards between the ramp and the podium of 52|42. */
function green(m: Street) {
  for (const [line, wide] of [
    [
      [
        [-1306.5, 873],
        [-1303, 868.6],
        [-1299.6, 864.6],
      ],
      1.5,
    ],
    // Beside the lane that bends away under the ramp, and beyond the way in.
    [
      [
        [-1315.2, 857.1],
        [-1310, 856.9],
        [-1305.5, 857.7],
        [-1302, 859.3],
      ],
      1.2,
    ],
    [
      [
        [-1325.2, 868.4],
        [-1325.6, 863.5],
        [-1326.2, 859],
      ],
      1.2,
    ],
  ] as [Point[], number][])
    hedge(
      m,
      plan(line).map(([x, z]): Point => [x, z]),
      0,
      { wide, high: 0.75, green: "olive" },
    );
  // White blocks of a low rail at the bend of the lane.
  for (const k of count(0, 6)) {
    const t = k / 6;
    m.box(
      at(-1296.8 + 4.4 * t, 865.9 - 2 * t),
      [0.34, 0.62, 0.34],
      paint("#d9d5ca", 0.08),
      0.42,
    );
  }
  const [a, b] = [at(-1297.2, 866.1, 0.62), at(-1292, 863.7, 0.62)];
  rod(m, [...a, ...b], 0.09, paint("#d9d5ca", 0.08), 6);
  // Board of the noodle shop, an arrow of reddish wood.
  m.at(...at(-1296.4, 860.9), 1.05, () => {
    for (const x of [-1, 0.9])
      m.box([x, 0, -0.08], [0.09, 1.1, 0.09], paint("#4a4a4a", 0.05));
    m.sheet(
      5,
      1,
      (u, v) => {
        const x = -1.45 + 2.95 * u;
        const h = 0.86 * (x > 0.95 ? 1 - (x - 0.95) / 0.62 : 1);
        return [x, 1.45 + (v - 0.5) * 2 * Math.max(h, 0.06), 0.03];
      },
      paint("#7d3a2e", 0.12),
    );
    m.box([0, 0.62, 0], [2.6, 1.6, 0.03], paint("#5b2f27", 0.06));
    letters(m, "ICHiRYU", [-0.32, 1.55, 0.036], 0, {
      high: 0.5,
      wide: 1.55,
      color: "#e8ddd2",
      font: "hand",
    });
    letters(m, "RAMEN", [-0.5, 1.06, 0.036], 0, {
      high: 0.12,
      wide: 0.7,
      color: "#e8ddd2",
      weight: 700,
    });
  });
  // Green direction board behind it, seen too far away for its words.
  m.at(...at(-1309, 849.9), 1.05, () => {
    for (const x of [-0.95, 0.95])
      m.box([x, 0, -0.06], [0.1, 3.9, 0.1], metal("#9ba0a2", 0.06));
    m.box([0, 2.3, 0], [2.1, 1.55, 0.05], paint("#eceeea", 0.15));
    m.box([0, 2.34, 0.03], [2.02, 1.47, 0.02], paint("#12734b", 0.2));
  });
}

/** Small trees in the green and in tubs along the podium. */
export const pitTrees = () =>
  umbrellaTrees(
    (
      [
        [-1331, 855.5, 0.62],
        [-1325, 850.5, 0.66],
        [-1318.5, 846.5, 0.6],
        [-1340, 860, 0.64],
      ] as [number, number, number][]
    ).map(([x, z, size], i) => ({
      at: at(x, z) as [number, number, number],
      turn: i * 1.9,
      size,
    })),
  );
