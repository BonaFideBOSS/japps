// What stands on the ground of the corner at KG Tower: the green sign and the
// mast of the island, plaza lamps, traffic signs, crash barrier, barriers along
// the building pit, the stone trough and pots before the car park. Places are in
// the plan of the marina, heights from photographs of December 2026.
import { lamp, metal, oval, paint, paved, turned, type Vec } from "./coat";
import { ISLE, KERB, plan, rise } from "./kg-ground";
import { count, soft } from "./kg-kit";
import { amber, kgWorks, spot } from "./kg-works";
import type { Point } from "./kit";
import { hedge, potted } from "./street-green";
import { cone, near, pool, rod, type Street } from "./street-kit";
import { letters, shape, trafficSign } from "./street-signs";

const STEEL = metal("#a5a8a8", 0.05);
const GREY = paint("#8f9191", 0.03);
const GREEN = "#0d7a50";
const WHITE = "#f1f2ef";
const STONE = paved("#2b2c2f", 1.1, 0.6);

/** Direction boards of the island: each points to one side with a white tip. */
function islandSign(m: Street) {
  const [a, b] = [spot(-1259.12, 888.79, ISLE), spot(-1259.44, 887.11, ISLE)];
  const turn = Math.atan2(a[2] - b[2], b[0] - a[0]);
  // The post under the lower board alone ends with it.
  for (const [i, [x, y, z]] of [a, b].entries())
    m.at(x, y, z, turn, () => {
      m.box([0, -0.1, 0], [0.42, 0.17, 0.42], GREY);
      m.box([0, 0.07, 0], [0.34, 0.03, 0.34], STEEL);
      m.box([0, 0.1, 0], [0.115, i ? 1.55 : 2.3, 0.055], STEEL);
      near(m, () => {
        for (const [u, w] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ])
          m.box([u * 0.13, 0.1, w * 0.13], [0.03, 0.08, 0.03], GREY);
      });
    });
  const plate = (s0: number, s1: number, y0: number, tip: 1 | -1) => {
    const [w, h] = [s1 - s0, 0.68];
    const k = [
      [0, 0],
      [w - 0.3, 0],
      [w, h * 0.42],
      [w - 0.13, h],
      [0, h],
    ].map(([u, v]): Point => [tip > 0 ? s0 + u : s1 - u, y0 + v]);
    const put = (z: number) => k.map(([u, v]): Vec => [u, v, z]);
    const front = (
      inner: number,
      z: number,
      look: ReturnType<typeof paint>,
      back = false,
    ) => {
      const [cu, cv] = [(s0 + s1) / 2, y0 + h / 2];
      const c = put(z).map(
        ([u, v]): Vec => [
          u +
            Math.sign(cu - u) *
              inner *
              (Math.abs(cu - u) > w / 2 - 0.05 ? 1.2 : 1),
          v + Math.sign(cv - v) * inner,
          z,
        ],
      );
      const [p, q, r, s, t] = c;
      const faces: Vec[][] =
        tip > 0
          ? [
              [p, q, s, t],
              [q, r, s, s],
            ]
          : [
              [q, p, t, s],
              [r, q, s, s],
            ];
      for (const [d, e, f, g] of faces)
        m.sheet(
          1,
          1,
          (u, v) =>
            back ? (v ? (u ? g : f) : u ? d : e) : v ? (u ? f : g) : u ? e : d,
          look,
        );
    };
    front(0, 0.055, GREY, true);
    front(0, 0.075, paint(WHITE, 0.25));
    front(0.022, 0.088, paint(GREEN, 0.3));
    // The white band across the tip.
    const at = (u: number, v: number): Vec => [
      tip > 0 ? s0 + u : s1 - u,
      y0 + v,
      0.101,
    ];
    const band: Vec[][] = [
      [
        at(w - 0.42, 0.05),
        at(w - 0.31, 0.05),
        at(w - 0.08, h * 0.42),
        at(w - 0.2, h * 0.42),
      ],
      [
        at(w - 0.2, h * 0.42),
        at(w - 0.08, h * 0.42),
        at(w - 0.17, h - 0.05),
        at(w - 0.29, h - 0.05),
      ],
    ];
    for (const [d, e, f, g] of band)
      m.sheet(
        1,
        1,
        (u, v) =>
          tip > 0 ? (v ? (u ? f : g) : u ? e : d) : v ? (u ? g : f) : u ? d : e,
        paint(WHITE, 0.3),
      );
  };
  m.at(...a, turn, () => {
    plate(-0.92, 0.88, 1.76, -1);
    plate(-0.7, 2.43, 1, 1);
    const look = { color: WHITE, light: "front" as const, weight: 600 };
    letters(m, "مرسى دبي", [0.12, 2.26, 0.102], 0, {
      ...look,
      high: 0.17,
      wide: 1.05,
    });
    letters(m, "Dubai Marina", [0.12, 1.96, 0.102], 0, {
      ...look,
      high: 0.17,
      wide: 1.3,
    });
    letters(m, "إلى شارع الشيخ زايد", [0.98, 1.5, 0.102], 0, {
      ...look,
      high: 0.17,
      wide: 1.75,
    });
    letters(m, "To Sheikh Zayed Rd", [0.98, 1.2, 0.102], 0, {
      ...look,
      high: 0.17,
      wide: 1.85,
    });
    // Plate of the route: E 11 on a blue shield with round shoulders.
    m.box([-0.42, 1.09, 0.088], [0.37, 0.5, 0.012], paint(WHITE, 0.25));
    const blue = paint("#243a9c", 0.3);
    m.box([-0.42, 1.13, 0.101], [0.3, 0.33, 0.012], blue);
    m.box([-0.42, 1.12, 0.101], [0.2, 0.42, 0.011], blue);
    const gold = { color: "#f2a72c", light: "front" as const, weight: 700 };
    letters(m, "E إ", [-0.42, 1.42, 0.116], 0, { ...gold, high: 0.085 });
    letters(m, "11", [-0.42, 1.25, 0.116], 0, { ...gold, high: 0.15 });
  });
}

/** Mast of the island, 13 m, three flood lights on top. */
function mast(m: Street) {
  const [x, y, z] = spot(-1262.8, 888.7, ISLE + 0.05);
  m.box([x, y, z], [0.78, 0.12, 0.78], paint("#a9a59b", 0.03), 0.3);
  m.box([x, y + 0.12, z], [0.46, 0.03, 0.46], paint("#2b2c2d", 0.02), 0.3);
  turned(
    m,
    [x, y, z],
    [
      [0.118, 0.15],
      [0.115, 0.55],
    ],
    paint("#232425", 0.02),
    8,
  );
  turned(
    m,
    [x, y, z],
    [
      [0.115, 0.55],
      [0.06, 12.7],
      [0, 12.75],
    ],
    STEEL,
    8,
  );
  for (const k of [0, 1, 2]) {
    const a = 0.5 + (k * Math.PI * 2) / 3;
    const at: Vec = [x + Math.cos(a) * 0.6, y + 12.45, z - Math.sin(a) * 0.6];
    rod(m, [x, y + 12.4, z, at[0], at[1] + 0.08, at[2]], 0.035, STEEL, 5);
    m.box(at, [0.85, 0.2, 0.4], paint("#d9d9d4", 0.1), a);
    m.box(
      [at[0], at[1] - 0.02, at[2]],
      [0.8, 0.02, 0.34],
      lamp("#fff1d6", 1),
      a,
    );
  }
  pool(m, [x, y, z], 26, "#ffe6bd", 1.1);
}

/** Lamp of the plaza: a steel post with a clear cone under a flat lid. */
function lampCone(m: Street, x: number, z: number) {
  const at = spot(x, z);
  turned(
    m,
    at,
    [
      [0.28, 0],
      [0.28, 0.035],
      [0.13, 0.04],
      [0.1, 0.07],
      [0.088, 0.08],
      [0.085, 5.95],
      [0, 5.96],
    ],
    metal("#a39d92", 0.05),
    12,
  );
  near(m, () => {
    for (const k of count(0, 3)) {
      const a = 0.6 + (k * Math.PI) / 2;
      m.box(
        [at[0] + Math.cos(a) * 0.2, at[1] + 0.03, at[2] + Math.sin(a) * 0.2],
        [0.035, 0.09, 0.035],
        GREY,
      );
    }
  });
  turned(
    m,
    at,
    [
      [0.075, 5.93],
      [0.1, 6.02],
      [0.4, 6.42],
    ],
    lamp("#cfc6b6", 0.95),
    18,
  );
  turned(
    m,
    at,
    [
      [0.4, 6.42],
      [0.425, 6.43],
      [0.42, 6.46],
      [0.2, 6.52],
      [0, 6.53],
    ],
    metal("#b9b3a8", 0.08),
    18,
  );
  pool(m, at, 15, "#ffe9c6", 0.9);
}

/** Red plate with a white walker, below the triangle of a crossing. */
function crossingSign(m: Street, x: number, z: number, turn: number) {
  const at = spot(x, z);
  trafficSign(m, "yield", at, turn, { high: 3.36, size: 0.78 });
  m.at(...at, turn, () => {
    m.box([0, 2.1, 0.05], [0.52, 0.52, 0.014], paint(WHITE, 0.2));
    m.box([0, 2.1, 0.036], [0.5, 0.52, 0.012], paint("#4a4e51", 0.04));
    m.box([0, 2.125, 0.062], [0.47, 0.47, 0.012], paint("#a51d2d", 0.25));
    shape(m, "walker", [0, 2.36, 0.076], 0, { size: 0.36, color: WHITE });
  });
}

/** White plate over the bays for taxis: a car from the front, only. */
function carsOnly(m: Street, x: number, z: number) {
  const ink = paint("#1d1f21", 0.03);
  m.at(...spot(x, z), 2.84, () => {
    turned(
      m,
      [0, 0, 0],
      [
        [0.032, 0],
        [0.032, 3.1],
        [0, 3.11],
      ],
      metal("#6d7275", 0.05),
      8,
    );
    m.box([0, 2.18, 0.04], [0.46, 0.92, 0.014], paint("#8d9193", 0.05));
    m.box([0, 2.19, 0.05], [0.44, 0.9, 0.012], paint("#f0f1ee", 0.2));
    m.fine = true;
    m.box([0, 2.74, 0.058], [0.3, 0.12, 0.008], ink);
    m.box([0, 2.86, 0.058], [0.22, 0.09, 0.008], ink);
    m.box([0, 2.875, 0.063], [0.18, 0.055, 0.006], paint("#f0f1ee", 0.2));
    for (const e of [-1, 1]) {
      m.box([e * 0.115, 2.69, 0.058], [0.05, 0.06, 0.008], ink);
      m.box(
        [e * 0.11, 2.78, 0.063],
        [0.045, 0.03, 0.006],
        paint("#f0f1ee", 0.2),
      );
    }
    m.fine = false;
    letters(m, "فقط", [0, 2.48, 0.058], 0, { high: 0.13, color: "#1d1f21" });
    letters(m, "ONLY", [0, 2.29, 0.058], 0, {
      high: 0.085,
      wide: 0.3,
      color: "#1d1f21",
      weight: 700,
    });
  });
}

function signs(m: Street) {
  crossingSign(m, -1255.53, 925.69, -2.6);
  crossingSign(m, -1259.63, 931.66, -2.6);
  trafficSign(m, "stop", spot(-1274.3, 905.4, 0), -2.9, {
    high: 2.63,
    size: 0.66,
  });
  carsOnly(m, -1196.8, 909.7);
  carsOnly(m, -1203, 907.6);
  // Pale posts on both sides of the crossing.
  for (const [x, z] of [
    [-1253.55, 936.41],
    [-1254.52, 935.47],
    [-1255.52, 934.64],
    [-1248.75, 931.75],
    [-1249.75, 930.95],
    [-1250.75, 930.05],
  ])
    turned(
      m,
      spot(x, z),
      [
        [0.085, 0],
        [0.085, 0.41],
        [0.07, 0.42],
        [0.07, 0.44],
        [0.085, 0.45],
        [0.085, 0.55],
        [0.06, 0.58],
        [0, 0.585],
      ],
      paint("#d9cba4", 0.06),
      12,
    );
}

/** Litter bin of steel bars with two round openings on top. */
function litter(m: Street, x: number, z: number, hex: string) {
  const at = spot(x, z);
  const steel = metal(hex, 0.05);
  turned(
    m,
    at,
    [
      [0.24, 0.04],
      [0.24, 0.82],
    ],
    paint("#4b4e50"),
    14,
  );
  for (const y of [0.06, 0.44, 0.8])
    turned(
      m,
      at,
      [
        [0.25, y],
        [0.29, y],
        [0.29, y + 0.05],
        [0.25, y + 0.05],
      ],
      steel,
      16,
    );
  near(m, () => {
    for (const k of count(0, 23)) {
      const a = (k / 24) * Math.PI * 2;
      m.blade(
        [at[0] + Math.cos(a) * 0.28, at[1] + 0.06, at[2] + Math.sin(a) * 0.28],
        0.03,
        0.78,
        a,
        steel,
      );
    }
  });
  turned(
    m,
    at,
    [
      [0.29, 0.86],
      [0.27, 1.08],
      [0.1, 1.15],
      [0, 1.15],
    ],
    steel,
    16,
  );
  near(m, () => {
    for (const s of [-1, 1])
      m.plate(
        {
          y: at[1] + 1.12,
          p: oval(0.08, 0.08, 10).map(
            ([u, w]): Point => [at[0] + u + 0.12 * s, at[2] + w],
          ),
        },
        paint("#1c1d1e"),
      );
  });
}

/** Steel crash barrier along the west road, a double rail on posts. */
function crashBarrier(m: Street) {
  const line = soft(
    plan([
      [-1288.6, 867.6],
      [-1283.4, 875.3],
      [-1280.9, 880.4],
      [-1279.3, 886],
      [-1277.6, 891.4],
      [-1276, 896],
      [-1274.6, 900.2],
      [-1273.2, 904.6],
      [-1271.4, 909.6],
      [-1269.6, 914],
    ]),
    2,
  );
  const at = line.map(([x, z]): Vec => [x, rise(x, z), z]);
  for (const y of [0.44, 0.66])
    m.run(
      at.map(([x, h, z]): Vec => [x, h + y, z]),
      [
        [0.02, -0.08],
        [-0.05, -0.03],
        [-0.05, 0.03],
        [0.02, 0.08],
      ],
      STEEL,
    );
  m.run(
    at.map(([x, h, z]): Vec => [x, h + 0.55, z]),
    [
      [0.03, -0.18],
      [0.03, 0.18],
    ],
    STEEL,
  );
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2);
    for (const k of count(0, n - 1)) {
      const [x, z] = [
        a[0] + ((b[0] - a[0]) * k) / n,
        a[1] + ((b[1] - a[1]) * k) / n,
      ];
      m.box(
        [x - 0.14, rise(x, z) - 0.4, z + 0.04],
        [0.07, 1.12, 0.12],
        STEEL,
        0.4,
      );
    }
  }
}

/** Plastic barriers in one row, colours in turns, each `long` metres. */
function blocks(m: Street, line: Point[], colors: string[], long = 0.62) {
  let k = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    const n = Math.max(Math.round(l / long), 1);
    for (const j of count(0, n - 1)) {
      const t = (j + 0.5) / n;
      const at: Vec = [
        a[0] + (b[0] - a[0]) * t,
        -0.27,
        a[1] + (b[1] - a[1]) * t,
      ];
      const look = paint(colors[k++ % colors.length], 0.08);
      m.at(...at, turn, () => {
        m.box([0, 0, 0], [l / n - 0.03, 0.22, 0.5], look);
        m.box([0, 0.22, 0], [l / n - 0.03, 0.68, 0.24], look);
      });
    }
  }
}

function pit(m: Street) {
  const [red, white] = ["#a32b32", "#e2ddd4"];
  blocks(
    m,
    plan([
      [-1277.5, 897],
      [-1279.1, 896.5],
      [-1281.2, 895.5],
      [-1282.8, 893.6],
      [-1284.5, 891.7],
      [-1286.3, 889.7],
      [-1288.4, 887],
    ]),
    [red, white],
  );
  blocks(
    m,
    plan([
      [-1276.9, 898.2],
      [-1278, 893.8],
    ]),
    ["#2a2a2b", "#c99a2e"],
    0.7,
  );
  blocks(
    m,
    plan([
      [-1274.7, 902],
      [-1275.5, 899.9],
    ]),
    ["#d0503a"],
    1.1,
  );
  m.at(0, 0.27, 0, 0, () => {
    blocks(
      m,
      plan([
        [-1270.1, 914.2],
        [-1271, 912],
      ]),
      [white],
      1.2,
    );
    blocks(
      m,
      plan([
        [-1271.6, 910.6],
        [-1272.3, 908.6],
      ]),
      [white],
      1.1,
    );
    blocks(
      m,
      plan([
        [-1272.9, 907.5],
        [-1273.6, 905.4],
      ]),
      [white],
      1.1,
    );
    blocks(
      m,
      plan([
        [-1268.9, 917.9],
        [-1269.75, 915],
      ]),
      [white, red, white, red],
      0.75,
    );
  });
  // Amber lamps on it, a cone and bags of sand at its ends.
  for (const [x, z] of [
    [-1269.1, 917.2],
    [-1269.45, 916],
  ])
    amber(m, spot(x, z, 0.88));
  cone(m, spot(-1268.6, 918.7, 0), { high: 0.75 });
  for (const [x, z] of [
    [-1268.75, 918.35],
    [-1269.95, 914.55],
  ]) {
    const [p, q, r] = spot(x, z, 0);
    m.box([p, q, r], [0.42, 0.55, 0.36], paint("#d5d0c8", 0.05), 0.4);
  }
  // The ground falls from the street into the sand of the pit.
  const edge = plan([
    [-1293.4, 860.3],
    [-1286.8, 867.4],
    [-1281.8, 875.4],
    [-1279.6, 879.9],
    [-1278.1, 886],
    [-1276.6, 891],
    [-1275.1, 896],
    [-1273.6, 900.5],
    [-1272.1, 906],
    [-1270.6, 911.5],
    [-1269.6, 915],
  ]);
  m.sheet(
    edge.length - 1,
    2,
    (u, v) => {
      const [x, z] = edge[Math.round(u * (edge.length - 1))];
      return [
        x - v * 2.6,
        rise(x, z) + [0.02, -0.08, -0.42][Math.round(v * 2)],
        z + v * 0.6,
      ];
    },
    paint("#81766a", 0),
  );
}

/** Black trough with shrubs, pots at the drive, a blue cover in the paving. */
function planting(m: Street) {
  const [a, b, c, d] = plan([
    [-1208.9, 909.95],
    [-1194.9, 914.05],
    [-1194.5, 915.15],
    [-1209.2, 911.05],
  ]);
  const wall = 0.12;
  m.solid([a, b, c, d], -0.4, 0.72, STONE, paint("#33291f"));
  const line: Point[] = [a, b, c, d, a];
  for (let i = 1; i < 5; i++) {
    const [p, q] = [line[i - 1], line[i]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    m.box(
      [(p[0] + q[0]) / 2, 0.72, (p[1] + q[1]) / 2],
      [l + wall, 0.1, wall],
      STONE,
      Math.atan2(p[1] - q[1], q[0] - p[0]),
    );
  }
  const mid = (t: number): Vec => [
    (a[0] + d[0]) / 2 + ((b[0] + c[0]) / 2 - (a[0] + d[0]) / 2) * t,
    0.74,
    (a[1] + d[1]) / 2 + ((b[1] + c[1]) / 2 - (a[1] + d[1]) / 2) * t,
  ];
  // A hedge clipped low and level, slender young trees in it.
  const [from, , low] = mid(0.012);
  const [to, , far] = mid(0.988);
  hedge(
    m,
    [
      [from, low],
      [to, far],
    ],
    0.74,
    { wide: 0.86, high: 0.3, green: "dark" },
  );
  for (const [x, z, wide] of [
    [-1190.2, 916.1, 0.95],
    [-1192, 915.8, 1],
  ])
    potted(m, spot(x, z), {
      shape: "round",
      wide,
      high: 0.95,
      color: "#2e2f31",
      plant: "ball",
    });
  const [x, y, z] = spot(-1218.8, 904, KERB + 0.018);
  m.at(x, y, z, -0.29, () => {
    m.box([0, -0.05, 0], [1.75, 0.05, 1.15], paint("#8e8a83"));
    m.box([0, 0, 0], [1.25, 0.012, 0.7], paint("#6f94b4", 0.02));
  });
  for (const [u, w] of [
    [-1240.7, 894.6],
    [-1233, 898.4],
  ]) {
    const [p, q, r] = spot(u, w, KERB + 0.016);
    m.at(p, q, r, 0.1, () =>
      m.box([0, -0.05, 0], [0.75, 0.05, 0.6], paint("#5c5a57")),
    );
  }
}

export function kgStreet(m: Street) {
  islandSign(m);
  mast(m);
  lampCone(m, -1251.4, 895.5);
  lampCone(m, -1258.25, 922.88);
  lampCone(m, -1216.2, 904.05);
  trafficSign(m, "parking", spot(-1216.15, 904.15), 1.27, {
    high: 2.6,
    size: 0.5,
    bare: true,
  });
  signs(m);
  litter(m, -1254.7, 905.8, "#aeb0ae");
  litter(m, -1256.87, 935.21, "#4c4e50");
  crashBarrier(m);
  pit(m);
  planting(m);
  kgWorks(m);
}
