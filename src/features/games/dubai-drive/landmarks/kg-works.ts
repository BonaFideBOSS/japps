// Works beside the corner of KG Tower in December 2026: warning triangles in
// sandbags, the yellow board of the excavation, lamps on the plastic barriers,
// the marker on the tip of the island, trolleys behind the supermarket.
import { metal, paint, turned, type Vec } from "./coat";
import { ISLE, KERB, plan, rise } from "./kg-ground";
import { count } from "./kg-kit";
import { near, rod, type Street } from "./street-kit";
import { letters, shape, trafficSign } from "./street-signs";

const YELLOW = "#f3c62a";
const BLACK = "#1a1b1c";
const WHITE = "#eceae4";
const STEEL = metal("#8d9193", 0.05);
const WOOD = paint("#8a715a", 0.03);

export const spot = (x: number, z: number, up = KERB): Vec => {
  const [[u, w]] = plan([[x, z]]);
  return [u, rise(u, w) + up, w];
};

/** White bags of sand that hold a wooden foot. */
function bags(m: Street, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [0.75, 0.07, 0.1], WOOD);
    m.box([0, 0.005, 0], [0.1, 0.07, 0.7], WOOD);
    for (const [u, w, r, s] of [
      [0.2, 0.12, 0.2, 1],
      [-0.12, 0.2, 0.16, 0.8],
    ])
      turned(
        m,
        [u, 0.02, w],
        [
          [r, 0],
          [r * 1.12, 0.09 * s],
          [r * 0.8, 0.2 * s],
          [r * 0.25, 0.25 * s],
          [0, 0.24 * s],
        ],
        paint("#d5d0c8", 0.05),
        9,
      );
  });
}

/** Grey back of a triangle; `tip` 1 has its point above, -1 below. */
export function triangleBack(
  m: Street,
  mid: number,
  size: number,
  tip: 1 | -1,
) {
  const h = 0.44 * size;
  const [a, b, c]: Vec[] = [
    [-0.51 * size, mid - h * tip, 0.034],
    [0.51 * size, mid - h * tip, 0.034],
    [0, mid + h * tip, 0.034],
  ];
  const plate = paint("#8d9193", 0.05);
  m.sheet(1, 1, (u, v) => (v ? c : u ? b : a), plate);
  m.sheet(1, 1, (u, v) => (v ? c : u ? a : b), plate);
}

/** Digging worker on a yellow triangle, on a wooden post in sandbags. */
export function digging(m: Street, at: Vec, turn: number, high = 1.75) {
  const size = 0.85;
  bags(m, at, turn);
  m.at(...at, turn, () => {
    m.box([0, 0, 0], [0.07, high - 0.2, 0.05], WOOD);
    const y = high - size / 2;
    m.sheet(
      1,
      1,
      (u, v) => [
        (0.5 - u) * size * 1.02 * (1 - v),
        y - size * 0.44 + v * size * 0.88,
        0.03,
      ],
      STEEL,
    );
    const put = (
      name: Parameters<typeof shape>[1],
      [u, v]: [number, number],
      k: number,
      color: string,
      layer: number,
      roll = 0,
    ) =>
      shape(m, name, [u * size, y + v * size, 0.045 + layer * 0.0015], 0, {
        size: k * size,
        color,
        layer,
        roll,
      });
    put("triangle", [0, 0], 1.06, "#b0232c", 0);
    put("triangle", [0, -0.05], 0.78, YELLOW, 1);
    put("walker", [-0.02, -0.09], 0.36, BLACK, 2, 0.35);
    put("triangle", [0.16, -0.2], 0.17, BLACK, 2);
    put("bar", [0.07, -0.12], 0.26, BLACK, 2, -0.9);
  });
}

/** Back of such a triangle on its wooden post: bare rusty steel. */
export function rusty(m: Street, at: Vec, turn: number, high = 1.62) {
  const [w, h] = [0.95, 0.82];
  bags(m, at, turn);
  m.at(...at, turn, () => {
    m.box([0, 0, 0.05], [0.09, high - 0.22, 0.06], WOOD);
    m.sheet(
      1,
      1,
      (u, v) => [(u - 0.5) * w * (1 - v), high - h + v * h, 0.015],
      paint("#6e4a38", 0.02),
    );
  });
}

/** Marker where the lanes part: white arrows up and down on dark red. */
export function marker(m: Street, at: Vec, turn: number) {
  const [w, h, y] = [0.37, 0.72, 0.4];
  m.at(...at, turn, () => {
    m.box([0, 0, 0.026], [0.05, y + h + 0.05, 0.03], STEEL);
    m.box([0, y, 0], [w, h, 0.016], paint("#8e2028", 0.25));
    for (const s of [1, -1]) {
      const at = (u: number, v: number): Vec => [
        u * w,
        y + h / 2 + s * v * h,
        0.022,
      ];
      for (const e of [1, -1]) {
        const a = at(0, 0.24);
        const b = at(0.49 * e, 0);
        const c = at(0.49 * e, 0.27);
        const d = at(0, 0.49);
        const q = s * e > 0 ? [b, a, d, c] : [a, b, c, d];
        const [i, j, k, l] = q;
        m.sheet(
          1,
          1,
          (u, v) => (v ? (u ? k : l) : u ? j : i),
          paint(WHITE, 0.25),
        );
      }
    }
  });
}

/** Board of the excavation behind the crash barrier. */
export function excavation(m: Street, at: Vec, turn: number) {
  const [w, h, y] = [0.78, 0.5, 0.92];
  m.at(...at, turn, () => {
    for (const u of [-0.25, 0.25])
      rod(m, [u, 0, -0.02, u, y + h * 0.9, -0.02], 0.02, STEEL, 5);
    m.box([0, y, 0], [w, h, 0.012], paint(BLACK, 0.05));
    m.box(
      [0, y + 0.015, 0.012],
      [w - 0.03, h - 0.03, 0.012],
      paint("#c9e23a", 0.35),
    );
    const look = { color: BLACK, weight: 700 };
    letters(m, "حفريات", [0, y + 0.34, 0.032], 0, { ...look, high: 0.11 });
    letters(m, "Excavation", [0, y + 0.14, 0.032], 0, {
      ...look,
      high: 0.09,
      wide: 0.6,
    });
  });
}

/** Amber lamp on a plastic barrier; living/flashes.ts lets it blink. */
export function amber(m: Street, [x, y, z]: Vec) {
  turned(
    m,
    [x, y, z],
    [
      [0.05, 0],
      [0.05, 0.07],
    ],
    paint(BLACK, 0.03),
    8,
  );
  turned(
    m,
    [x, y + 0.07, z],
    [
      [0.09, 0],
      [0.1, 0.08],
      [0.08, 0.17],
      [0, 0.2],
    ],
    paint("#dd8a1c", 0.3),
    9,
  );
}

/** Trolley of wire for goods: a cage on four wheels, open to the front. */
export function trolley(m: Street, at: Vec, turn: number, hex = "") {
  const [w, d, h] = [0.72, 0.82, 1.75];
  const steel = metal("#8b8d8c", 0.04);
  m.at(...at, turn, () => {
    m.box([0, 0.14, 0], [w, 0.04, d], steel);
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ])
      m.box(
        [(u * (w - 0.12)) / 2, 0, (v * (d - 0.12)) / 2],
        [0.04, 0.13, 0.12],
        paint("#4a4b4c", 0.02),
      );
    near(m, () => {
      for (const [a, b] of [
        [
          [-w / 2, -d / 2],
          [w / 2, -d / 2],
        ],
        [
          [-w / 2, -d / 2],
          [-w / 2, d / 2],
        ],
        [
          [w / 2, d / 2],
          [w / 2, -d / 2],
        ],
      ]) {
        rod(
          m,
          [a[0], 0.18, a[1], a[0], h, a[1], b[0], h, b[1], b[0], 0.18, b[1]],
          0.016,
          steel,
          4,
        );
        for (const k of count(1, 6)) {
          const t = k / 7;
          rod(
            m,
            [
              a[0] + (b[0] - a[0]) * t,
              0.18,
              a[1] + (b[1] - a[1]) * t,
              a[0] + (b[0] - a[0]) * t,
              h,
              a[1] + (b[1] - a[1]) * t,
            ],
            0.006,
            steel,
            3,
          );
        }
        for (const y of [0.55, 0.95, 1.35])
          rod(m, [a[0], y, a[1], b[0], y, b[1]], 0.006, steel, 3);
      }
      // One of them carries flat crates of orange plastic.
      if (hex)
        for (const k of count(0, 4))
          m.box(
            [0, 0.2 + k * 0.31, 0],
            [w - 0.08, 0.27, d - 0.1],
            paint(hex, 0.06),
          );
    });
  });
}

/** Everything that the works have put up on the plaza and round the island. */
export function kgWorks(m: Street) {
  trafficSign(m, "crossing", spot(-1261.6, 911.2), 2.76, {
    high: 2.75,
    size: 0.85,
  });
  m.at(...spot(-1261.6, 911.2), 2.76, () => triangleBack(m, 2.325, 0.85, 1));
  m.at(...spot(-1271.7, 911.2, 0), 2.6, () => triangleBack(m, 2.2, 0.8, 1));
  digging(m, spot(-1259.8, 904.45), 2.76);
  trafficSign(m, "crossing", spot(-1271.7, 911.2, 0), 2.6, {
    high: 2.6,
    size: 0.8,
  });
  marker(m, spot(-1261.2, 890.3, ISLE), 2.36);
  excavation(m, spot(-1275.9, 897.7, -0.2), 2.2);
}
