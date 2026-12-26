// Round Atlantis The Palm: convention centre and arcade with their pink roofs, the
// Royal Pool with its sunbeds, green pavilions in the garden, and the stepped
// towers of Aquaventure. After dubai360.com (terrace of the bridge suite, about
// 2016) and videos of 2023 to 2025. Local x runs along the front of the hotel.
import {
  facade,
  grow,
  Model,
  metal,
  oval,
  paint,
  paved,
  rect,
  stone,
  tile,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

const ring = (flat: number[]) =>
  Array.from(
    { length: flat.length / 2 },
    (_, i): Point => [flat[i * 2], flat[i * 2 + 1]],
  );

// biome-ignore format: a table of coordinates
const HALL = ring([-189.4, -31.5, -131.5, -17.6, -101.6, -31.9, -93.7, -63.9, -102.9, -66.2, -98.3, -87.1, -120.9, -94.3, -123.2, -100.9, -141, -105.5, -145.6, -101.3, -167.6, -107.7, -200.4, -105.2, -200.2, -88.8, -230, -85.6, -236.6, -92.1, -242.8, -83.1, -256.4, -81.7, -254.1, -47.4, -255.5, -41.4, -258.7, -37.7, -242.6, -23.2, -237.3, -29.1, -231.5, -24, -224.6, -30.7]);
// biome-ignore format: a table of coordinates
const ARCADE = ring([109.5, 20.5, 126.8, 50.1, 126.4, 80.7, 185.1, 80.8, 185.3, 74.7, 236, 73.9, 240.8, 79.7, 247.4, 72.9, 241.7, 67, 244.9, 64.1, 237, 56.6, 242.3, 49.1, 236.2, 45.4, 237.4, 32.7, 242.5, 28.2, 235.7, 19.9, 241.5, 13.9, 235.1, 7, 252.1, -11.2, 231.8, -31.1, 233.2, -61.7, 228.4, -61.5, 229.6, -74.8, 157.1, -74.3, 156.6, -68.5, 129.8, -68.9, 131.8, -43.8, 108.9, -1.6]);
// biome-ignore format: a table of coordinates
export const POOL = ring([34.4, 72.3, 31.6, 70.9, 28.6, 70.5, 25.6, 71.2, 23, 72.7, 21, 75, 19.8, 77.8, 11.2, 83.6, 7.2, 85.1, -15.3, 85.7, -24.6, 81, -29.8, 77.2, -31.2, 74.3, -33.4, 72, -36.4, 70.7, -39.4, 70.3, -42.4, 71, -44.9, 72.5, -46.9, 74.7, -48.1, 77.6, -48.3, 80.6, -47.5, 83.6, -45.8, 86.1, -43.3, 88, -38.4, 90.5, -38.3, 99.8, -29.1, 104.8, -18.5, 108.3, -8.4, 109.6, 0.7, 109.5, 9.4, 108.7, 26.7, 101.4, 27, 95.5, 28.6, 90.9, 30.4, 89.3, 33.4, 88.3, 35.9, 86.4, 37.6, 83.7, 38.4, 80.6, 38.1, 77.5, 36.7, 74.6]);
export const POOL_TURN = 0.879;

const CORAL = "#cc8a6f";
const wall = facade(CORAL, "#e0bd86", {
  pane: 7.6,
  storey: 13,
  band: 0.42,
  pier: 0.5,
  depth: 0.4,
});
const plain = paint(CORAL, 0.14);
const pale = paint("#e8cba2", 0.3);
const roof = paint("#c9917a", 0.03);
const ridge = paint("#bd846c", 0.03);
const green = metal("#4e8575", 0.25);

/** Copper cupola on a square pavilion at a corner of a roof. */
const cupola = (m: Model, x: number, z: number, y: number, r: number) =>
  m.at(x, 0, z, 0.4, () => {
    m.solid(rect(r * 2, r * 2), 0, y + 3, plain, pale);
    m.solid(rect(r * 2.4, r * 2.4), y + 3, y + 3.7, pale, pale);
    m.tower(
      [
        { y: y + 3.7, p: rect(r * 2.5, r * 2.5) },
        { y: y + 3.7 + r * 0.4, p: rect(r * 1.4, r * 1.4) },
        { y: y + 3.7 + r, p: rect(r * 0.5, r * 0.5) },
        { y: y + 3.7 + r * 1.9, p: rect(0.06, 0.06) },
      ],
      green,
      null,
    );
  });

export function atlantisGrounds() {
  const m = new Model(600);
  const body = (p: Point[], high: number) => {
    m.solid(p, 0, high, wall, roof);
    m.tower(
      [
        { y: high - 1, p },
        { y: high - 0.4, p: grow(p, 0.6) },
        { y: high + 1, p: grow(p, 0.6) },
        { y: high + 1.02, p: grow(p, -0.2) },
        { y: high, p: grow(p, -0.2) },
      ],
      pale,
      null,
    );
  };
  body(HALL, 13.5);
  body(ARCADE, 11.5);
  // The great halls rise above the roofs, ribbed from side to side.
  for (const [x, z, w, d, turn, y, h] of [
    [-142, -61, 74, 56, 0.24, 13.5, 5.5],
    [-212, -58, 44, 40, 0.24, 13.5, 2.6],
    [176, 34, 62, 46, 0, 11.5, 4],
    [196, -34, 48, 52, 0, 11.5, 6.5],
    [222, 34, 20, 40, 0, 11.5, 6],
  ])
    m.at(x, 0, z, turn, () => {
      m.solid(rect(w, d), y, y + h, plain, ridge);
      m.solid(
        rect(w + 1.2, d + 1.2),
        y + h - 0.7,
        y + h + 0.5,
        pale,
        null as never,
      );
      m.plate({ y: y + h + 0.42, p: rect(w + 1.2, d + 1.2) }, roof);
      m.fine = true;
      for (let i = 1; i < 9; i++)
        m.box([-w / 2 + (w * i) / 9, y + h + 0.42, 0], [0.5, 0.35, d], ridge);
      m.fine = false;
    });
  for (const [x, z, r] of [
    [-103, -64, 3.6],
    [-131, -20, 4.2],
    [-190, -34, 3.4],
    [-141, -103, 3.2],
    [-121, -97, 3],
    [-232, -88, 3.4],
  ])
    cupola(m, x, z, 13.5, r);
  for (const [x, z, r] of [
    [131, -66, 3.4],
    [230, -72, 3.4],
    [250, -11, 3],
    [128, 78, 3.2],
    [184, 78, 3.2],
    [240, 77, 3],
  ])
    cupola(m, x, z, 11.5, r);
  // Two round restaurants under ribbed copper hoods beside the pool.
  for (const [x, z] of [
    [78.8, 90.8],
    [-87.1, 90.7],
  ]) {
    m.solid(
      oval(8, 8, 20).map(([u, v]): Point => [u + x, v + z]),
      0,
      4.2,
      facade("#e2ba98", "#4a5a50", {
        pane: 2.5,
        storey: 4.2,
        band: 0.12,
        pier: 0.2,
        depth: 0.7,
      }),
      pale,
    );
    turned(
      m,
      [x, 4.2, z],
      [
        [9.6, 0],
        [9.6, 0.3],
        [5, 2.2],
        [1.6, 3.2],
        [1.6, 4],
        [0.05, 5.6],
      ],
      green,
      16,
    );
    m.fine = true;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      m.bar(
        [
          [x + Math.cos(a) * 9.6, 4.6, z + Math.sin(a) * 9.6],
          [x + Math.cos(a) * 1.6, 7.5, z + Math.sin(a) * 1.6],
        ],
        0.12,
        paint("#a9d0c4", 0.1),
        4,
      );
    }
    m.fine = false;
  }
  // Paving of the deck between the hotel and the beach walk.
  m.plate(
    {
      y: 0.3,
      p: ring([
        -62, 45, -40, 33, 32, 33, 54, 45, 52, 80, 44, 95, 28, 106, 8, 112, -18,
        112, -40, 107, -56, 92, -60, 75,
      ]),
    },
    paved("#a3917c", 1.2, 0.6),
  );
  // The Royal Pool: deep blue, dark at the rim, with a round island in it.
  m.tower(
    [
      { y: 0, p: grow(POOL, 1.1) },
      { y: 0.62, p: grow(POOL, 1.1) },
      { y: 0.63, p: grow(POOL, 0.5) },
    ],
    stone("#6d5d50"),
    null,
  );
  m.plate({ y: 0.52, p: grow(POOL, 0.55) }, tile("#1b5fb0", 0.35));
  m.solid(
    oval(9.6, 9.6, 24).map(([u, v]): Point => [u - 4.6, v + 88]),
    0,
    0.8,
    pale,
    tile("#6488c4", 0.3),
  );
  m.solid(
    oval(4, 4, 14).map(([u, v]): Point => [u - 4.6, v + 88]),
    0.8,
    1.4,
    paint("#8a5a48"),
    paint("#5f7a3a"),
  );
  // Sunbeds in rows that fan out from the pool.
  m.fine = true;
  const bed = paint("#f0ede4", 0.05);
  const beds = (x: number, z: number, turn: number, rows: number, n: number) =>
    m.at(x, 0, z, turn, () => {
      for (let r = 0; r < rows; r++)
        for (let i = 0; i < n; i++) {
          const u = (i - (n - 1) / 2) * 1.35;
          const v = r * 3.4;
          m.sheet(
            1,
            2,
            (a, b): Vec => [
              u + (a - 0.5) * 0.7,
              0.62 + Math.max(b - 0.6, 0) * 1.3,
              v + b * 2,
            ],
            bed,
          );
        }
    });
  beds(-4.6, 58, 0, 6, 13);
  beds(-29, 52, -0.35, 6, 11);
  beds(20, 52, 0.35, 6, 11);
  beds(-60, 66, -0.9, 8, 9);
  beds(50, 66, 0.9, 8, 9);
  beds(-34, 40, 0, 3, 16);
  beds(26, 40, 0, 3, 16);
  m.fine = false;
  const g = m.build();
  g.rotation.y = POOL_TURN;
  return g;
}

/** Slide that winds down a tower and runs out beside it. */
const chute = (
  m: Model,
  [x, y, z]: Vec,
  r: number,
  turns: number,
  way: number,
  out: Point,
  colour: string,
) => {
  const n = 22;
  const start = Math.atan2(out[1] - z, out[0] - x) - way * turns * Math.PI * 2;
  m.bar(
    Array.from({ length: n + 1 }, (_, i): Vec => {
      const t = i / n;
      const k = Math.min(t / 0.8, 1);
      const a = start + way * k * turns * Math.PI * 2;
      const wide = r * (1 + 0.5 * k);
      const f = Math.max((t - 0.8) / 0.2, 0);
      const [px, pz] = [x + Math.cos(a) * wide, z + Math.sin(a) * wide];
      return [
        px + (out[0] - px) * f,
        y * (1 - t) ** 1.15 + 1,
        pz + (out[1] - pz) * f,
      ];
    }),
    1.1,
    paint(colour, 0.12),
    6,
  );
};

/** Middle of Aquaventure in world metres. */
export const AQUA: [number, number] = [-15400, 6900];

/**
 * Aquaventure: the ziggurat of Neptune, the Tower of Poseidon and the Trident
 * Tower of 2021 with their slides. Outlines are mapped; steps and colours after
 * dubai360 and videos, the slides are a sketch.
 */
export function aquaventure() {
  const m = new Model(700);
  const rock = stone("#c79d74", 0.35);
  const step = paint("#d8b28a", 0.2);
  const ziggurat = (
    x: number,
    z: number,
    w: number,
    d: number,
    turn: number,
    top: number,
    steps: number,
  ) =>
    m.at(x, 0, z, turn, () => {
      for (let i = 0; i < steps; i++) {
        const k = 1 - (i / steps) * 0.72;
        const y = (top * i) / steps;
        m.tower(
          [
            { y, p: rect(w * k, d * k) },
            { y: y + (top / steps) * 0.8, p: rect(w * k - 1.6, d * k - 1.6) },
            { y: y + (top / steps) * 0.82, p: rect(w * k + 0.4, d * k + 0.4) },
            { y: y + top / steps, p: rect(w * k + 0.4, d * k + 0.4) },
          ],
          i % 2 ? step : rock,
          step,
        );
      }
      const k = 0.24;
      m.solid(
        rect(w * k, d * k),
        top,
        top + 5,
        facade("#cfa57c", "#3a2f28", {
          pane: 3,
          storey: 5,
          band: 0.25,
          pier: 0.4,
          depth: 1,
        }),
        step,
      );
      m.solid(rect(w * k + 2, d * k + 2), top + 5, top + 6, step, step);
      // The flight of steps up the front.
      m.sheet(
        1,
        1,
        (u, v): Vec => [
          (u - 0.5) * w * 0.2,
          0.2 + v * top,
          d / 2 + 1.5 - v * d * 0.36,
        ],
        paint("#b78a66", 0.1),
      );
    });
  // Neptune (2008), Poseidon (2013), Trident (2021).
  ziggurat(-128, 46, 44, 46, 0, 25, 6);
  ziggurat(103, -17, 38, 34, 0.8, 27, 6);
  ziggurat(291, -86, 28, 26, 0.45, 38, 7);
  chute(m, [-128, 27, 46], 13, 1.2, 1, [-126, 98], "#5aa7b0");
  chute(m, [-128, 24, 46], 15, 0.9, -1, [-160, 92], "#d9c49a");
  chute(m, [103, 28, -17], 12, 1.4, 1, [152, 30], "#e0a63c");
  chute(m, [103, 26, -17], 14, 1.1, -1, [70, 30], "#3f8f9e");
  chute(m, [103, 22, -17], 16, 0.8, 1, [140, 44], "#b9563c");
  chute(m, [291, 38, -86], 11, 1.8, 1, [262, -40], "#4aa3c8");
  chute(m, [291, 34, -86], 13, 1.5, -1, [330, -40], "#e3b23f");
  chute(m, [291, 30, -86], 15, 1.2, 1, [300, -30], "#6bb36a");
  chute(m, [291, 24, -86], 17, 1, -1, [340, -70], "#d8d4c6");
  return m.build();
}
