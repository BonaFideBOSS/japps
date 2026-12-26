// The ground floor of Central 1 Dubai, block B, with its outlet, the green tea
// kiosk before it, and on the other side of the car park the kiosks and the wall
// of louvred doors at block A. Words and colours after photographs from the
// street, December 2026.
import { goods, lamp, metal, paint, weave } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { FOOT, RING_B, UMBER } from "./marsa-central";
import { before, hung } from "./marsa-kit";
import { ROOMS, roomPane } from "./shop-room";
import { potted } from "./street-green";
import { bulbs, near as close, pool, type Street, shade } from "./street-kit";
import { letters, rows, shape } from "./street-signs";

const ORANGE = "#f0502a";
const PALE = "#f4f3ee";
const GREEN = "#0f7f4f";

const field = (
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  look: ReturnType<typeof paint>,
  deep = 0.08,
) => m.box([(x0 + x1) / 2, y0, z + deep / 2], [x1 - x0, y1 - y0, deep], look);

/** Name of the outlet over `wide` metres round x: orange, a white K between. */
function outletName(
  m: Street,
  x: number,
  wide: number,
  z: number,
  lit: boolean,
) {
  const look = {
    color: ORANGE,
    side: "#a5341c",
    deep: 0.06,
    font: "round",
    weight: 700,
    light: lit ? "front" : "none",
    strong: 0.6,
  } as const;
  const k = wide / 11;
  letters(m, "Karakeeb", [x - 3.6 * k, 5.48, z], 0, {
    ...look,
    high: 0.62,
    wide: 3.7 * k,
  });
  letters(m, "Outlet", [x - 2.9 * k, 4.78, z], 0, {
    ...look,
    high: 0.46,
    wide: 2.3 * k,
  });
  letters(m, "كراكيب", [x + 3.8 * k, 5.45, z], 0, {
    ...look,
    high: 0.6,
    wide: 3.5 * k,
  });
  letters(m, "أوتليت", [x + 3.2 * k, 4.78, z], 0, {
    ...look,
    high: 0.4,
    wide: 2.2 * k,
  });
  // K and a one with a stroke through both.
  letters(m, "K", [x - 0.16 * k, 5.2, z], 0, {
    high: 0.72,
    font: "bold",
    color: PALE,
    deep: 0.04,
  });
  letters(m, "1", [x + 0.32 * k, 5.22, z], 0, {
    high: 0.72,
    font: "bold",
    color: PALE,
    deep: 0.04,
  });
  shape(m, "slash", [x + 0.05 * k, 5.2, z + 0.045], 0, {
    size: 0.74,
    color: PALE,
  });
}

/** Panes with white film between stone piers, two rows of them. */
function filmed(m: Street, [x0, x1]: Point) {
  const [low, bar, high] = [0.3, 2.3, 4.05];
  const n = Math.max(1, Math.round((x1 - x0) / 1.55));
  field(m, [x0, x1], [0, low], 0, hung("#b9b1a3", 1.5, 1, 0.5), 0.12);
  field(m, [x0, x1], [low, high], 0, lamp("#dfe6e2", 0.35), 0.05);
  const frame = paint("#b9bdb9", 0.1);
  for (let i = 0; i <= n; i++)
    field(
      m,
      [x0 + (i * (x1 - x0)) / n - 0.03, x0 + (i * (x1 - x0)) / n + 0.03],
      [low, high],
      0.05,
      frame,
      0.05,
    );
  for (const y of [low, bar, high - 0.06])
    field(m, [x0, x1], [y, y + 0.06], 0.05, frame, 0.05);
}

/** The shop and the band with its names round block B. */
export function outlet(m: Street, near: (p: Point) => Point) {
  const ring = RING_B.map(near);
  const brown = hung(UMBER, 1.2, 12, 0.9);
  m.solid(ring, -0.5, 4.2, hung("#ddcdb0", 1.2, 1.4, 0.5), paint("#a9a196"));
  const f = new Faces();
  const out = ring.map((p, k) => {
    const [a, b] = [ring[(k + 5) % 6], ring[(k + 1) % 6]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [
      p[0] - ((b[1] - a[1]) / l) * 0.35,
      p[1] + ((b[0] - a[0]) / l) * 0.35,
    ] as Point;
  });
  f.band([...out, out[0]], 4.2, 6).into(m, brown);
  m.plate({ y: 6, p: out }, paint("#a9a196"));
  m.plate({ y: FOOT, p: ring }, paint("#a9a196"));
  // West and south-west: film on the glass, doors in the middle.
  before(m, ring[2], ring[3], (l) => {
    outletName(m, l / 2, l * 0.94, 0.37, false);
    filmed(m, [0.4, l - 0.3]);
  });
  before(m, ring[3], ring[4], (l) => {
    outletName(m, l * 0.42, 13.6, 0.37, true);
    filmed(m, [0.5, 1.6]);
    filmed(m, [5.6, l - 1.6]);
    roomPane(
      m,
      [
        [1.9, 0.05],
        [5.3, 0.05],
        [5.3, 3.2],
        [1.9, 3.2],
      ],
      {
        room: { ...ROOMS.clothes, bright: 1.3 },
        wide: 3.4,
        high: 3.2,
        seed: 4,
        z: 0.06,
      },
    );
    for (const x of [1.85, 3.6, 5.35])
      field(m, [x - 0.05, x + 0.05], [0, 3.3], 0.04, paint("#3b3d3f"), 0.09);
    close(m, () => {
      // Clothes on rails stand out on the pavement by day.
      for (const [x, z, s] of [
        [2.3, 0.9, 3],
        [4.9, 1.1, 8],
      ]) {
        m.box(
          [x, 0.35, z],
          [1.15, 1.05, 0.34],
          goods("#26262a", "#8f8a86", 0.07, 1.05, 1, 0.1),
          0.1 * s,
        );
        m.bar(
          [
            [x - 0.62, 0, z],
            [x - 0.62, 1.52, z],
            [x + 0.62, 1.52, z],
            [x + 0.62, 0, z],
          ],
          0.016,
          metal("#b9bcbd", 0.1),
          5,
        );
      }
    });
  });
  // Towards Al Marsa Street: the outlet once more, then the name of the house.
  before(m, ring[4], ring[5], (l) => {
    const look = {
      color: ORANGE,
      side: "#a5341c",
      deep: 0.06,
      font: "round",
      weight: 700,
    } as const;
    letters(m, "Karakeeb", [3.6, 5.45, 0.37], 0, {
      ...look,
      high: 0.62,
      wide: 3.7,
    });
    letters(m, "Outlet", [4.3, 4.75, 0.37], 0, {
      ...look,
      high: 0.46,
      wide: 2.3,
    });
    letters(m, "CENTRAL 1 DUBAI", [l - 16.4, 5.15, 0.37], 0, {
      high: 0.6,
      wide: 9.2,
      font: "serif",
      weight: 700,
      deep: 0.06,
      color: "#eceae6",
      side: "#b9b7b3",
    });
    // Two boards of the car park over a dark opening.
    for (const [a, words] of [
      [3.4, "PARKING"],
      [5.9, "PAID PARKING"],
    ] as const) {
      field(m, [a, a + 2.4], [2.55, 3.95], 0.1, paint("#d9d2bd", 0.2), 0.06);
      rows(
        m,
        [a + 1.2, 3.25, 0.17],
        0,
        [2.3, 1.3],
        [
          { words, high: 0.3, font: "narrow", weight: 700, color: "#4b4a3f" },
          {
            words: "For information, please call",
            high: 0.09,
            color: "#6d6a5c",
          },
          { words: "Valet & monthly parking", high: 0.09, color: "#6d6a5c" },
        ],
      );
    }
    field(m, [3.4, 8.3], [0, 2.5], 0.02, paint("#1c1d1f"), 0.06);
  });
}

/** Hexagonal badge of the tea kiosk. */
function hexagon(m: Street, x: number, y: number, z: number, size: number) {
  for (const [k, c, d] of [
    [1, "#f3f1ec", 0],
    [0.9, "#8e8a86", 0.006],
    [0.8, "#f3f1ec", 0.012],
  ] as const)
    m.at(x, y, z + d, 0, () => {
      const r = (size / 2) * k;
      m.sheet(
        6,
        1,
        (u, v) => [
          Math.sin(u * Math.PI * 2) * r * v,
          Math.cos(u * Math.PI * 2) * r * v,
          0.004,
        ],
        paint(c, 0.3),
      );
    });
  field(
    m,
    [x - size * 0.62, x + size * 0.62],
    [y - size * 0.12, y + size * 0.12],
    z + 0.02,
    paint("#7b1f3f", 0.3),
    0.012,
  );
  letters(m, "KP CHAI", [x, y, z + 0.036], 0, {
    high: size * 0.13,
    font: "bold",
    color: PALE,
    space: 0.2,
  });
  shape(m, "cup", [x, y + size * 0.27, z + 0.024], 0, {
    size: size * 0.18,
    color: "#7b1f3f",
  });
}

/** Orange letters with bulbs on a beam. */
const glowing = (
  m: Street,
  words: string,
  x: number,
  y: number,
  z: number,
  wide: number,
) =>
  letters(m, words, [x, y, z], 0, {
    high: 0.46,
    wide,
    font: "bold",
    color: "#ff7a3a",
    light: "bulbs",
    deep: 0.05,
    free: true,
  });

/** Green tea kiosk with its terrace under a black frame; +z is Al Sayorah Street. */
export function teaKiosk(m: Street) {
  const green = paint(GREEN, 0.25);
  // Black room under a green box that is wider than it.
  m.box([0, 0, -0.2], [5.8, 2.5, 3.8], paint("#1d2a24"));
  m.box([0, 2.5, 0], [6.2, 1.45, 4.3], green);
  hexagon(m, 1.4, 3.3, 2.16, 0.95);
  m.at(3.11, 0, 0, Math.PI / 2, () => hexagon(m, 0, 3.3, 0, 0.95));
  glowing(m, "KP CHAI", 0.4, 2.62, 2.19, 3);
  // Counter with trellis, the hatch above it, plants on the sill.
  field(m, [-0.6, 2.8], [0, 1.05], 1.68, green, 0.35);
  close(m, () => {
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1])
        m.bar(
          [
            [0.32 + i * 0.95 - 0.42, 0.08 + (s > 0 ? 0 : 0.84), 2.05],
            [0.32 + i * 0.95 + 0.42, 0.08 + (s > 0 ? 0.84 : 0), 2.05],
          ],
          0.014,
          paint("#0b5f3a", 0.2),
          4,
        );
    for (let i = 0; i < 7; i++)
      potted(m, [-0.3 + i * 0.53, 1.05, 1.86], {
        shape: "round",
        wide: 0.13,
        high: 0.12,
        color: "#e8e5dc",
        plant: "snake",
        grows: { wide: 0.18, high: 0.3 },
      });
  });
  field(m, [-2.8, 2.8], [1.15, 2.4], 1.68, paint("#0c3b28", 0.1), 0.06);
  letters(m, "YOU GONNA", [1.2, 2.05, 1.75], 0, {
    high: 0.22,
    wide: 2,
    font: "bold",
    color: "#145a3d",
    deep: 0.03,
  });
  letters(m, "LOVE IT", [1.2, 1.68, 1.75], 0, {
    high: 0.22,
    wide: 1.4,
    font: "bold",
    color: "#145a3d",
    deep: 0.03,
  });
  // The frame of the terrace, bulbs under its beams.
  const black = metal("#1d1e20");
  const [a, b, c, d] = [-9.4, -3.1, -1.9, 2.1];
  for (const [x, z] of [
    [a, c],
    [a, d],
    [-6.5, d],
    [b, d],
  ])
    m.box([x, 0, z], [0.12, 2.75, 0.12], black);
  for (const z of [c, d])
    m.box([(a + b) / 2, 2.6, z], [b - a, 0.16, 0.12], black);
  for (const x of [a, -6.5, b])
    m.box([x, 2.6, (c + d) / 2], [0.12, 0.16, d - c], black);
  close(m, () => {
    for (let i = 1; i < 9; i++)
      m.box(
        [a + ((b - a) * i) / 9, 2.72, (c + d) / 2],
        [0.05, 0.05, d - c],
        black,
      );
    // Low fence of laths round it.
    for (const [x0, z0, x1, z1] of [
      [a, d, -6.9, d],
      [a, c, a, d],
    ]) {
      const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.16);
      for (let i = 0; i <= n; i++)
        m.box(
          [x0 + ((x1 - x0) * i) / n, 0.05, z0 + ((z1 - z0) * i) / n],
          [0.03, 0.9, 0.03],
          black,
        );
    }
  });
  bulbs(
    m,
    [
      [a, 2.5, d],
      [-6.5, 2.42, d],
      [b, 2.5, d],
    ],
    { gap: 0.5 },
  );
  bulbs(
    m,
    [
      [a, 2.5, c],
      [a, 2.42, 0.4],
      [a, 2.5, d],
    ],
    { gap: 0.5 },
  );
  glowing(m, "KP CHAI", -5.4, 3, d, 2.7);
  glowing(m, "شاي", -8.3, 3, d, 1.2);
  shade(m, [0, 0, -0.2], 5.8, 3.8);
  pool(m, [-5, 0.03, 1.4], 8, "#ffd7a0");
}

/** Between the blocks: a low house with a band of ornament, a white garden wall. */
export function betweenBlocks(m: Street, near: (p: Point) => Point) {
  const stone = hung("#c9b19b", 1.2, 1.45, 0.5);
  const low = (
    [
      [-432.4, 869.6],
      [-456.9, 848.2],
      [-463.5, 855.9],
      [-439.1, 877.4],
    ] as Point[]
  ).map(near);
  m.solid(low, -0.5, 4.4, stone, paint("#b7a896"));
  before(m, low[2], low[3], (l) => {
    const band = weave("#d9c6b2", "#b39c86", 0.42);
    field(m, [0, l], [2.35, 2.95], 0, band, 0.03);
    field(m, [0, l], [4.4, 4.65], -0.3, paint("#d3bfaa"), 0.4);
  });
  const [a, b] = [near([-468.6, 868.4]), near([-452.6, 886.2])];
  before(m, a, b, (l) => {
    m.box([l / 2, -0.4, -0.12], [l, 2.4, 0.24], paint("#eceae5", 0.2));
    for (let i = 0; i < 8; i++)
      potted(m, [1.6 + (i * (l - 3)) / 7, 0, 0.75], {
        shape: "round",
        wide: 0.55,
        high: 0.5,
        color: "#8f9394",
        made: "stone",
        plant: i % 3 === 1 ? "areca" : "bush",
        grows: { wide: 1.1, high: i % 3 === 1 ? 1.7 : 1.35, green: "ficus" },
      });
  });
}
