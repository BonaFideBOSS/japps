// The footbridge from Jumeirah Beach to Bluewaters Island: a white beam with
// a deck of brown boards, steel posts with wires and a lit handrail, after a
// clip taken on it and one from the water. The way is mapped, the height of
// the deck (about 13 m over the sea at most) is read off the clip.
import { lamp, Model, metal, paint, paved, turned, type Vec } from "./coat";
import { PLAN } from "./jbr-kit";
import type { Point } from "./kit";

const FOOT: Point = [-1510, 196];
export const LINK: Point = [FOOT[0] + PLAN[0], FOOT[1] + PLAN[1]];
/** Ground at the origin, metres above the sea. */
const GROUND = 1.28;

const WAY: Point[] = [
  [-1541.6, 117.5],
  [-1534, 152],
  [-1526.4, 187],
  [-1522.5, 189.9],
  [-1489.3, 212.9],
  [-1444, 244.8],
  [-1406, 271.6],
  [-1397, 278.4],
  [-1392.2, 284.9],
  [-1389.8, 292.6],
  [-1390, 300.7],
  [-1398.4, 340.1],
  [-1409.1, 388.3],
  [-1416, 416],
  [-1422.9, 443.8],
];

/** Deck above the sea by the share of the way from the island. */
function level(t: number) {
  const list: Point[] = [
    [0, 7],
    [0.18, 9],
    [0.45, 13],
    [0.62, 12.6],
    [0.85, 6.5],
    [1, 2],
  ];
  let i = 1;
  while (i < list.length - 1 && t > list[i][0]) i++;
  const [a, b] = [list[i - 1], list[i]];
  const k = Math.min(Math.max((t - a[0]) / (b[0] - a[0]), 0), 1);
  return a[1] + (b[1] - a[1]) * k * k * (3 - 2 * k) - GROUND;
}

export function wharfLink() {
  const m = new Model(520);
  const cuts = [0];
  for (let i = 1; i < WAY.length; i++)
    cuts.push(
      cuts[i - 1] +
        Math.hypot(WAY[i][0] - WAY[i - 1][0], WAY[i][1] - WAY[i - 1][1]),
    );
  const long = cuts[cuts.length - 1];
  const at = (d: number): Vec => {
    let i = 1;
    while (i < WAY.length - 1 && d > cuts[i]) i++;
    const k = (d - cuts[i - 1]) / (cuts[i] - cuts[i - 1]);
    const [a, b] = [WAY[i - 1], WAY[i]];
    return [
      a[0] + (b[0] - a[0]) * k - FOOT[0],
      level(d / long),
      a[1] + (b[1] - a[1]) * k - FOOT[1],
    ];
  };
  const n = Math.round(long / 7);
  const line = Array.from({ length: n + 1 }, (_, i) => at((i / n) * long));
  const half = 5.4;
  const white = paint("#eceae4", 0.6);
  m.run(
    line,
    [
      [half, 0.02],
      [-half, 0.02],
    ],
    paved("#5d4c43", 2.4, 0.14, 0.25),
  );
  // White edge beams and a shallow hull below.
  m.run(
    line,
    [
      [half - 2.6, -1.9],
      [half + 0.5, -0.9],
      [half + 0.5, 0.18],
      [half, 0.18],
      [half, -0.1],
    ],
    white,
  );
  m.run(
    line,
    [
      [-half, -0.1],
      [-half, 0.18],
      [-half - 0.5, 0.18],
      [-half - 0.5, -0.9],
      [-half + 2.6, -1.9],
      [half - 2.6, -1.9],
    ],
    white,
  );
  // Yellow lines mark the lane for bicycles and buggies.
  for (const x of [1.4, 3.3])
    m.run(
      line,
      [
        [x + 0.05, 0.045],
        [x - 0.05, 0.045],
      ],
      paint("#d9a62b", 0.3),
    );
  // Handrails, lit from below, on polished posts.
  const steel = metal("#b9bdbd", 0.4);
  const tops: Vec[][] = [-1, 1].map((s) =>
    line.map((p, i): Vec => {
      const [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, n)]];
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const off = s * (half + 0.12);
      return [
        p[0] - ((b[2] - a[2]) / l) * off,
        p[1],
        p[2] + ((b[0] - a[0]) / l) * off,
      ];
    }),
  );
  for (const row of tops)
    m.bar(
      row.map(([x, y, z]): Vec => [x, y + 1.22, z]),
      0.045,
      steel,
      5,
    );
  m.fine = true;
  for (const row of tops) {
    for (const y of [0.35, 0.56, 0.77, 0.98])
      m.bar(
        row.map(([x, h, z]): Vec => [x, h + y, z]),
        0.012,
        steel,
        3,
      );
    m.bar(
      row.map(([x, h, z]): Vec => [x, h + 1.14, z]),
      0.02,
      lamp("#ffe7bd", 1),
      3,
    );
    row.forEach((p, i) => {
      if (!i) return;
      const q = row[i - 1];
      for (const k of [0, 1 / 3, 2 / 3])
        m.box(
          [
            q[0] + (p[0] - q[0]) * k,
            q[1] + (p[1] - q[1]) * k,
            q[2] + (p[2] - q[2]) * k,
          ],
          [0.2, 1.25, 0.06],
          steel,
          Math.atan2(q[2] - p[2], p[0] - q[0]),
        );
    });
  }
  m.fine = false;
  // Piers in the water on round fenders.
  for (const t of [0.2, 0.36, 0.52, 0.68, 0.84]) {
    const [x, y, z] = at(t * long);
    turned(
      m,
      [x, -3, z],
      [
        [1.5, 0],
        [1.3, y - 1],
        [3, y + 1.2],
      ],
      white,
      14,
    );
    turned(
      m,
      [x, -2, z],
      [
        [3.6, 0],
        [3.6, 1.9],
        [0, 1.9],
      ],
      paint("#d9d6cd", 0.3),
      14,
    );
  }
  return m.build();
}
