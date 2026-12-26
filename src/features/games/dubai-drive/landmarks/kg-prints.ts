// What is printed on the windows of the shops below KG Tower and Marina First: a
// paper bag full of food, a trolley, cars before a skyline, and the soft toys that
// hang behind one of the panes. Simple shapes after photographs of December 2026.
import { lamp, paint } from "./coat";
import { count } from "./kg-kit";
import { near, type Street } from "./street-kit";
import { letters, shape } from "./street-signs";

type Name = Parameters<typeof shape>[1];
/** Shape, place from the middle, width, height, roll, colour. */
type Mark = [Name, number, number, number, number, number, string];

/** Shapes one over the other on a wall that faces local z. */
function print(m: Street, [x, y, z]: number[], k: number, list: Mark[]) {
  for (const [i, [name, u, v, w, h, roll, color]] of list.entries())
    shape(m, name, [x + u * k, y + v * k, z + i * 0.0011], 0, {
      size: w * k,
      tall: h * k,
      roll,
      color,
      layer: 1 + Math.floor((i * 6) / list.length),
    });
}

/** Bread, fruit and greens that stand out of a paper bag. */
export function groceries(m: Street, at: number[], k = 1) {
  print(m, at, k, [
    ["disc", -0.36, 0.26, 0.18, 0.56, -0.16, "#c98d4b"],
    ["disc", -0.36, 0.28, 0.1, 0.44, -0.16, "#ecc588"],
    ["square", -0.16, 0.4, 0.2, 0.3, -0.12, "#c99b5c"],
    ["square", -0.16, 0.4, 0.16, 0.25, -0.12, "#f2dfb4"],
    ["disc", 0.05, 0.5, 0.17, 0.3, -0.5, "#6d8f2e"],
    ["disc", 0.05, 0.5, 0.13, 0.25, -0.5, "#e2e694"],
    ["disc", 0.04, 0.47, 0.08, 0.1, 0, "#7b4a26"],
    ["disc", 0.23, 0.6, 0.15, 0.27, -0.5, "#a9bd3e"],
    ["disc", 0.23, 0.6, 0.11, 0.22, -0.5, "#f0f0ae"],
    ["moon", 0.27, 0.37, 0.24, 0.24, 0.6, "#f2bd4c"],
    ["leaf", 0.42, 0.14, 0.12, 0.46, -0.55, "#c9a45c"],
    ["leaf", 0.34, 0.17, 0.1, 0.44, -0.35, "#96aa3f"],
    ["leaf", 0.5, 0.08, 0.1, 0.42, -0.75, "#b98f4a"],
    ["disc", 0, 0.24, 0.32, 0.28, 0.2, "#d8873a"],
    ["disc", 0.02, 0.26, 0.2, 0.15, 0.2, "#f3c478"],
    ["disc", -0.2, 0.1, 0.22, 0.22, 0, "#c52f45"],
    ["disc", -0.24, 0.14, 0.08, 0.08, 0, "#ea7f86"],
    ["disc", 0.14, 0.08, 0.2, 0.2, 0, "#d4452f"],
    ["disc", -0.13, -0.08, 0.22, 0.22, 0, "#ef8a2c"],
    ["disc", -0.56, -0.02, 0.15, 0.15, 0, "#f09a34"],
    ["disc", 0.55, 0.44, 0.11, 0.11, 0, "#d9cfc0"],
    ["bottle", 0.04, -0.06, 0.15, 0.36, 0.14, "#f4f5ef"],
    ["disc", 0.16, -0.14, 0.21, 0.21, 0, "#f4d23c"],
    ["disc", 0.16, -0.14, 0.15, 0.15, 0, "#fbf0a2"],
    ["disc", 0.41, -0.18, 0.23, 0.23, 0, "#b92f4e"],
    ["disc", 0.36, -0.13, 0.07, 0.07, 0, "#e88b98"],
    ["leaf", -0.52, -0.2, 0.24, 0.32, 0.9, "#4d8335"],
    ["leaf", -0.38, -0.2, 0.26, 0.3, 0.3, "#7db548"],
    ["leaf", -0.46, -0.34, 0.22, 0.26, 1.3, "#5f9a3c"],
    ["disc", -0.24, -0.26, 0.23, 0.3, 0, "#f3f2ea"],
    ["disc", 0.02, -0.32, 0.2, 0.2, 0, "#c3283c"],
    ["disc", 0.23, -0.31, 0.21, 0.21, 0, "#dd5a44"],
    ["square", 0, -0.55, 0.88, 0.34, 0, "#8d4c29"],
    ["square", 0, -0.4, 0.86, 0.035, 0, "#6a371d"],
  ]);
}

/** A white wire trolley, heaped with goods. */
export function trolley(m: Street, [x, y, z]: number[], k = 1) {
  print(m, [x, y, z], k, [
    ["square", -0.02, 0.1, 0.66, 0.56, 0, "#b98a62"],
    ["leaf", -0.3, 0.42, 0.22, 0.34, 0.4, "#86b34a"],
    ["leaf", 0.02, 0.4, 0.26, 0.3, -0.4, "#5f9c3e"],
    ["square", -0.16, 0.34, 0.16, 0.2, 0.15, "#2f66b4"],
    ["disc", 0.12, 0.45, 0.18, 0.18, 0, "#f0c93a"],
    ["disc", 0.24, 0.3, 0.18, 0.18, 0, "#d43a35"],
    ["square", 0.2, 0.14, 0.2, 0.24, -0.2, "#ef7a2a"],
    ["disc", 0.2, 0.15, 0.12, 0.12, 0, "#f6e04a"],
    ["square", -0.06, 0.14, 0.18, 0.26, 0.2, "#e2c79c"],
    ["square", -0.24, 0.1, 0.14, 0.24, 0, "#5a3a2a"],
    ["disc", 0, -0.08, 0.2, 0.2, 0, "#c93a3a"],
    ["square", -0.22, -0.1, 0.2, 0.18, 0.1, "#7fb04a"],
    ["square", 0.18, -0.1, 0.18, 0.18, -0.1, "#3f78bd"],
    ...count(0, 6).map(
      (i): Mark => ["square", -0.36 + i * 0.12, 0.04, 0.012, 0.5, 0, "#f0efea"],
    ),
    ...count(0, 5).map(
      (i): Mark => ["square", 0, -0.2 + i * 0.1, 0.74, 0.011, 0, "#f0efea"],
    ),
    ["square", -0.42, 0.42, 0.03, 0.5, 0.12, "#e6e5df"],
    ["square", -0.26, 0.66, 0.42, 0.05, 0.05, "#b3243f"],
    ["square", -0.02, -0.32, 0.6, 0.02, 0, "#d9d8d2"],
    ["disc", -0.26, -0.4, 0.1, 0.1, 0, "#4a4c4e"],
    ["disc", 0.24, -0.4, 0.1, 0.1, 0, "#4a4c4e"],
  ]);
}

/** The white field with a code of squares, a telephone and its delivery. */
export function order(m: Street, [x, y, z]: number[]) {
  near(m, () => {
    print(
      m,
      [x, y, z],
      1,
      count(0, 35)
        .filter((k) => (k * k * 7 + k * 3) % 5 < 3)
        .map(
          (k): Mark => [
            "square",
            -0.42 + (k % 6) * 0.034,
            0.24 + Math.floor(k / 6) * 0.034,
            0.034,
            0.034,
            0,
            "#26282b",
          ],
        ),
    );
    print(m, [x, y, z], 1, [
      ["square", 0.46, -0.12, 0.26, 0.5, 0.06, "#6fc3b4"],
      ["square", 0.46, -0.1, 0.22, 0.42, 0.06, "#e9f2ee"],
      ["disc", 0.46, 0.0, 0.15, 0.15, 0, "#c22340"],
      ["square", 0.38, -0.34, 0.24, 0.16, 0, "#eab02c"],
      ["disc", 0.31, -0.44, 0.08, 0.08, 0, "#2b2d30"],
      ["disc", 0.47, -0.44, 0.08, 0.08, 0, "#2b2d30"],
      ["ring", -0.02, 0.33, 0.24, 0.24, 0, "#3f9a5c"],
      ["square", -0.02, 0.3, 0.11, 0.22, 0, "#cf3f7c"],
    ]);
  });
}

/** Soft toys on threads and small blue lights behind a pane. */
export function toys(m: Street, [x, y, z]: number[], w: number, h: number) {
  near(m, () => {
    // A dark fir of tinsel, its lights blue.
    print(m, [x, y, z], 1, [
      ["leaf", 0.12 * w, 0, 0.5 * w, 0.9 * h, 0, "#20342a"],
      ["leaf", 0.02 * w, -0.14 * h, 0.44 * w, 0.62 * h, 0.4, "#1b2c24"],
      ["leaf", 0.24 * w, -0.14 * h, 0.44 * w, 0.62 * h, -0.4, "#243a2f"],
    ]);
    for (const k of count(0, 8))
      m.box(
        [
          x + (((k * 0.37) % 0.6) - 0.16) * w,
          y + (((k * 0.61) % 0.8) - 0.42) * h,
          z + 0.014,
        ],
        [0.018, 0.018, 0.01],
        lamp(k % 3 ? "#5f6bff" : "#c9d4ff", 1.6),
      );
    for (const [u, v] of [
      [-0.36, 0.3],
      [-0.08, 0.02],
      [-0.4, -0.06],
      [0.2, 0.26],
      [0.4, 0.32],
      [0.36, -0.02],
      [0.28, -0.3],
    ])
      print(m, [x + u * w, y + v * h, z + 0.02], 1, [
        ["square", 0, 0.2, 0.004, 0.16, 0, "#d9d4c6"],
        ["disc", 0, 0, 0.15, 0.11, 0.1, "#dba052"],
        ["disc", 0.055, 0.075, 0.05, 0.13, -0.2, "#dba052"],
        ["disc", 0.075, 0.125, 0.075, 0.055, 0, "#e2ad62"],
        ["disc", -0.045, -0.08, 0.04, 0.1, 0, "#cf9446"],
        ["disc", 0.045, -0.08, 0.04, 0.1, 0, "#cf9446"],
        ["square", 0.05, 0.045, 0.06, 0.014, 0, "#c0392f"],
      ]);
  });
}

/** Cars before towers in haze under a blue sky, the makes in a row below. */
export function cars(m: Street, [x, y, z]: number[]) {
  const sky = [
    "#2a2c31",
    "#33415a",
    "#48658f",
    "#6c8ab0",
    "#93a9bf",
    "#b3bcc0",
  ];
  for (const [i, hex] of sky.entries())
    m.box([x, y + 0.98 - i * 0.24, z], [2.5, 0.241, 0.02], paint(hex, 0.3));
  m.box([x, y - 1.2, z], [2.5, 0.98, 0.02], paint("#3a3b3e", 0.16));
  const front = z + 0.014;
  print(m, [x, y, front], 1, [
    ...count(0, 21).map((k): Mark => {
      const tall = 0.24 + ((k * 0.53) % 0.42) + (k === 6 ? 0.42 : 0);
      return [
        "square",
        -1.18 + k * 0.112,
        -0.24 + tall / 2,
        k === 6 ? 0.035 : 0.07 + (k % 3) * 0.02,
        tall,
        0,
        ["#8197b0", "#9fb0bf", "#6d86a3", "#b4bcbd"][k % 4],
      ];
    }),
    ...count(0, 9).map(
      (k): Mark => [
        "square",
        -1.12 + k * 0.25,
        -0.2,
        0.2,
        0.12 + (k % 3) * 0.05,
        0,
        ["#8a8f86", "#a3a08f", "#6f7a72"][k % 3],
      ],
    ),
  ]);
  // Three cars side by side, seen half from the front.
  for (const [u, body, glass] of [
    [-0.78, "#e8e9e8", "#3d454c"],
    [0.02, "#25272b", "#596069"],
    [0.8, "#2c2e33", "#525a63"],
  ] as [number, string, string][])
    print(m, [x + u, y - 0.42, front + 0.016], 1, [
      ["disc", 0.02, 0.11, 0.52, 0.27, 0, body],
      ["disc", 0.02, 0.12, 0.43, 0.19, 0, glass],
      ["disc", 0, -0.01, 0.8, 0.22, 0, body],
      ["square", 0, -0.05, 0.74, 0.12, 0, body],
      ["disc", 0.24, -0.1, 0.17, 0.17, 0, "#141517"],
      ["disc", 0.24, -0.1, 0.11, 0.11, 0, "#b9bcbe"],
      ["disc", -0.27, -0.11, 0.14, 0.15, 0, "#141517"],
      ["disc", -0.3, 0, 0.13, 0.045, 0.2, "#f3f4f0"],
      ["square", -0.12, -0.05, 0.2, 0.05, 0, "#17181a"],
    ]);
  near(m, () => {
    for (const [k, words] of [
      "MITSUBISHI",
      "NISSAN",
      "Audi",
      "HYUNDAI",
      "KIA",
      "mazda",
      "PEUGEOT",
    ].entries()) {
      const u = x - 1.02 + k * 0.34;
      shape(m, "ring", [u, y - 0.74, front + 0.016], 0, {
        size: 0.13,
        tall: 0.1,
        color: "#c9cbcc",
        layer: 2,
      });
      letters(m, words, [u, y - 0.85, front + 0.016], 0, {
        high: 0.045,
        wide: Math.min(0.27, words.length * 0.036),
        color: k === 2 ? "#c8413a" : "#d3d4d4",
        weight: 700,
        layer: 2,
      });
    }
  });
}
