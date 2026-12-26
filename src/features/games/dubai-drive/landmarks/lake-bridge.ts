// The footbridge from the old promenade to Burj Park: one long flat hump of
// dark tiles between steel railings, lit from the posts.
import { lamp, type Model, metal, paint, paved, type Vec } from "./coat";
import type { Point } from "./kit";
import { groundAt, IRON, placed, railing } from "./lake-kit";

const [A, B]: Point[] = [
  [-6.4, 417],
  [46, 492.2],
];
export const PARK_BRIDGE_AT: Point = [20, 455];
const WIDE = 2.9;

const STEEL = metal("#a4abad", 0.3);
const TILES = paved("#3f414d", 0.32, 0.32, 0.5);
const PALE = paint("#b9b7b0", 0.3);

function draw(m: Model) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const t: Point = [(B[0] - A[0]) / l, (B[1] - A[1]) / l];
  const ends = [groundAt(...A) + 0.12, groundAt(...B) + 0.12];
  const n = 16;
  const at = (k: number, side = 0, up = 0): Vec => {
    const s = k / n;
    const y = ends[0] + (ends[1] - ends[0]) * s + 2.1 * Math.sin(Math.PI * s);
    return [
      A[0] + t[0] * l * s - t[1] * side,
      y + up,
      A[1] + t[1] * l * s + t[0] * side,
    ];
  };
  const line = (side: number, up = 0) =>
    Array.from({ length: n + 1 }, (_, k) => at(k, side, up));
  m.run(
    line(0),
    [
      [-WIDE, 0],
      [-WIDE, -0.55],
      [-1.6, -0.8],
      [1.6, -0.8],
      [WIDE, -0.55],
      [WIDE, 0],
    ],
    PALE,
  );
  m.run(
    line(0, 0.02),
    [
      [WIDE - 0.35, 0],
      [0.35 - WIDE, 0],
    ],
    TILES,
  );
  for (const s of [-1, 1]) {
    m.run(
      line(s * (WIDE - 0.18)),
      [
        [0.18, 0],
        [0.18, 0.16],
        [-0.18, 0.16],
        [-0.18, 0],
      ],
      PALE,
    );
    railing(m, line(s * (WIDE - 0.18), 0.12), STEEL, {
      high: 1.15,
      step: 2.4,
      bars: 0.25,
      rail: 0.05,
    });
    m.fine = true;
    for (let k = 1; k < n; k++)
      m.box(
        at(k, s * (WIDE - 0.36), 0.2),
        [0.07, 0.22, 0.07],
        lamp("#ffd9a0", 0.9),
      );
    m.fine = false;
  }
  // Slim poles on one side carry a string of bulbs.
  for (const k of [2, 6, 10, 14]) {
    const foot = at(k, -WIDE - 0.1, -0.4);
    m.bar([foot, [foot[0], foot[1] + 6.4, foot[2]]], 0.06, IRON, 5);
  }
  m.fine = true;
  for (let k = 2; k < 14; k += 0.25) {
    const sag = 0.7 * Math.sin((((k + 2) % 4) / 4) * Math.PI);
    const p = at(k, -WIDE - 0.1, 5.85 - sag);
    m.blade([p[0], p[1], p[2]], 0.12, 0.14, 0.4, lamp("#ffe0a0", 1));
  }
  m.fine = false;
  for (const k of [4, 8, 12]) {
    const [x, y, z] = at(k);
    m.box([x, -1, z], [1, y - 0.6 + 1, 3.4], PALE, Math.atan2(-t[1], t[0]));
  }
}

export const parkBridge = () => placed(PARK_BRIDGE_AT, 200, draw);
