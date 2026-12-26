// What stands beside Al Seba Street, place by place: lamps, signs, bins, garden wall,
// plinth, fence of the hotel, flags and clipped trees. Places along the street as in
// seba-lines.ts, after photographs from the street, December 2026.
import { lamp, metal, paint, tile } from "./coat";
import type { Point } from "./kit";
import {
  at,
  level,
  NORTH_BACK,
  SOUTH_BACK,
  SOUTH_KERB,
  STAR_BACK,
  trace,
  WEST_KERB,
  way,
} from "./seba-lines";
import { paving } from "./seba-plan";
import {
  clothesBox,
  coneLamp,
  crossingPost,
  dogBin,
  drapedFlag,
  drumBin,
  fencePier,
  gateArm,
  glassWall,
  lilyFence,
  parkingPlate,
  stub,
} from "./seba-things";
import { plant, potted } from "./street-green";
import { type Street, shade } from "./street-kit";
import { block, lathe, near, post, rod } from "./street-shapes";
import { letters, shape } from "./street-signs";

type To = (p: Point) => Point;
const STEEL_HOOD = metal("#a5a29d", 0.05);
/** Turn of a thing beside the street that looks along it to the east or west. */
const eastward = (s: number) => -way(s) + Math.PI / 2 + Math.PI;
const westward = (s: number) => -way(s) + Math.PI / 2;
/** Turn of a thing that looks from the north side at the street, or back. */
const southward = (s: number) => -way(s) + Math.PI;
const northward = (s: number) => -way(s);

/** Puts something at a place beside the street, on the pavement. */
function put(to: To, s: number, n: number, up = 0) {
  const p = at(s, n);
  const [x, z] = to(p);
  return [x, paving(...p) + up, z] as [number, number, number];
}

/** A low wall along a line, its foot below the paving, with a coping. */
function wall(
  m: Street,
  to: To,
  path: Point[],
  high: number,
  hex: string,
  { deep = 0.25, cap = 0.06, out = 0.04, foot = "" } = {},
) {
  const f = paint(hex, 0.04);
  const line = path.map((p): [number, number, number] => {
    const [x, z] = to(p);
    return [x, paving(...p), z];
  });
  // Its face lies on the line, its body to the right of it.
  m.run(
    line,
    [
      [deep, -0.3],
      [0, -0.3],
      [0, high],
      [deep, high],
      [deep, -0.3],
    ].reverse() as Point[],
    f,
  );
  if (cap)
    m.run(
      line,
      [
        [deep + out, high],
        [-out, high],
        [-out, high + cap],
        [deep + out, high + cap],
        [deep + out, high],
      ].reverse() as Point[],
      paint(hex, 0.05),
    );
  if (foot)
    m.run(
      line,
      [
        [0.02, -0.1],
        [-0.025, -0.1],
        [-0.025, 0.16],
        [0.02, 0.16],
      ].reverse() as Point[],
      tile(foot, 0),
    );
}

/** From the mosque to the drives of Signature. */
export function easternThings(m: Street, to: To) {
  const south = (s: number, n: number) => put(to, s, n);
  // Porch: glass on a kerb, lamp, the striped post at the end of the hatching.
  const rim: Point[] = [
    [-805.9, 1047.4],
    [-804.6, 1054.7],
    ...trace(STAR_BACK, 15, 42, 6),
  ];
  glassWall(m, rim.map(to), paving(-812, 1053), { high: 1.25 });
  coneLamp(m, south(24.4, 7.4));
  {
    const [x, y, z] = south(14.1, 4.8);
    const low = y - 0.13;
    m.box([x, low, z], [0.5, 0.09, 0.34], paint("#1c1c1d"), way(14));
    const red = paint("#b3342c", 0.1);
    const white = paint("#e6e2d8", 0.1);
    for (let i = 0; i < 6; i++)
      lathe(
        m,
        [x, low + 0.09 + i * 0.16, z],
        [0.055, 0, 0.055, 0.16],
        i % 2 ? white : red,
        8,
      );
    lathe(m, [x, low + 1.05, z], [0.055, 0, 0.04, 0.04, 0, 0.05], red, 8);
    shade(m, [x, low, z], 0.5, 0.34);
  }
  // Ramp of Marina Star: barriers, camera post, walkway with its railings.
  const y = paving(-799, 1048);
  const [bx, bz] = to([-795.5, 1047.8]);
  gateArm(m, [bx, y, bz], Math.PI - 0.02, 3.6);
  const [cx, cz] = to([-803.1, 1048.4]);
  gateArm(m, [cx, y, cz], 0, 3.6);
  const [px, pz] = to([-797.7, 1047.2]);
  lathe(
    m,
    [px, y - 0.1, pz],
    [0.15, 0, 0.15, 2.33, 0, 2.35],
    paint("#d6d3ca", 0.05),
    10,
  );
  const white = paint("#d9d7ce", 0.05);
  for (const x0 of [-795.15, -794.3]) {
    // The walkway climbs a little and leans to the west like the lane.
    const line = [1048.3, 1046.4, 1044.4, 1040.4, 1036, 1030, 1024, 1018, 1012];
    const at_ = (z: number) => x0 - (1048.3 - z) * 0.053;
    const h = (z: number) =>
      paving(x0, z) + Math.min(Math.max((1048 - z) * 0.03, 0), 0.9);
    for (const v of [0.45, 0.75, 1.05])
      rod(
        m,
        line.map((z): [number, number, number] => {
          const [a, b] = to([at_(z), z]);
          return [a, h(z) + v, b];
        }),
        0.028,
        white,
        5,
      );
    for (let z = 1048.3; z > 1012; z -= 1.86) {
      const [a, b] = to([at_(z), z]);
      post(m, [a, h(z), b], 0.05, 1.05, white);
    }
  }
  {
    const [a, b] = to([-795.7, 1030.2]);
    m.at(a, y - 0.4, b, 0.053, () =>
      m.box([0, 0, 0], [1.05, 0.44, 36], paint("#a9a59b", 0.03)),
    );
  }
  // Box for clothes and the bin before the mosque's wall.
  const [ox, oz] = to([-787.1, 1045.5]);
  clothesBox(m, [ox, paving(-787, 1045), oz], 0.06);
  const [dx, dz] = to([-786.3, 1048]);
  drumBin(m, [dx, paving(-793, 1046), dz], 0.2, { ash: true });
  // Garden wall of The Belvedere with a globe on every pier.
  const garden = trace(SOUTH_BACK, 25.5, 143, 4);
  wall(m, to, garden, 2.35, "#cfc9ba", { deep: 0.22, cap: 0.07 });
  const [e, f] = [at(25.5, level(SOUTH_BACK, 25.5)), at(23.5, -18)];
  wall(m, to, [f, e], 2.35, "#cfc9ba", { deep: 0.22, cap: 0.07 });
  for (let s = 28; s < 143; s += 8.6) {
    const p = put(to, s, level(SOUTH_BACK, s) - 0.1, 2.42);
    block(m, p, [0.34, 0.1, 0.34], paint("#cfc9ba", 0.05), { turn: -way(s) });
    lathe(
      m,
      [p[0], p[1] + 0.1, p[2]],
      [0.07, 0, 0.05, 0.08, 0.15, 0.14, 0.2, 0.28, 0.15, 0.42, 0, 0.48],
      lamp("#efeadc", 0.8),
      10,
    );
  }
  for (const s of [55, 119])
    coneLamp(m, put(to, s, level(SOUTH_KERB, s) - 0.65));
  // Fence of Signature: blue bars with golden lilies between grey piers.
  const h = (x: number, z: number) => {
    const [a, b] = to([0, 0]);
    return paving(x - a, z - b);
  };
  const row = (path: Point[]) => {
    // Left to right as seen from the street: from west to east.
    const list = path.map(([s, n]) => to(at(s, n)));
    lilyFence(m, list.reverse(), h);
  };
  row([
    [55.9, 12.5],
    [63.3, 12.7],
  ]);
  row([
    [63.7, 12.7],
    [70, 12.75],
    [75.6, 12.4],
  ]);
  row([
    [76, 12.35],
    [82, 10.9],
  ]);
  row([
    [90.4, 10.2],
    [98, 10.1],
    [105, 10],
    [111.6, 10],
  ]);
  for (const [s, n] of [
    [55.7, 12.5],
    [63.5, 12.7],
    [75.8, 12.4],
    [82.2, 10.8],
    [90.2, 10.2],
    [111.8, 10],
  ])
    fencePier(m, put(to, s, n), -way(s));
  // Box of the dry riser and the steel hood of its inlets behind the bars.
  {
    const p = put(to, 78.6, 13.4);
    m.at(p[0], p[1], p[2], southward(79), () => {
      const grey = paint("#8f8a86", 0.04);
      m.box([0, -0.1, 0], [1.3, 1.22, 0.6], grey);
      near(m, () => {
        m.box([0, 0.62, 0.28], [0.62, 0.34, 0.02], paint("#a49f99", 0.05));
        letters(m, "Breeching Inlet", [0, 0.82, 0.292], 0, {
          high: 0.05,
          color: "#3a3a3a",
        });
        letters(m, "Dry Riser", [0, 0.72, 0.292], 0, {
          high: 0.05,
          color: "#3a3a3a",
        });
      });
      m.box([1.75, -0.1, -0.1], [1.6, 0.5, 0.7], grey);
      lathe(
        m,
        [1.75, 0.42, -0.1],
        [0.8, 0, 0.78, 0.12, 0.55, 0.3, 0, 0.38],
        STEEL_HOOD,
        14,
      );
    });
  }
  {
    const p = put(to, 90.2, 10.2);
    m.at(p[0], p[1], p[2], eastward(90), () => {
      shape(m, "disc", [0, 0.98, 0.215], 0, { size: 0.42, color: "#f0eee8" });
      shape(m, "disc", [0, 0.98, 0.218], 0, {
        size: 0.39,
        color: "#1f55a5",
        layer: 1,
      });
      letters(m, "دخول", [0, 1.05, 0.22], 0, { high: 0.09, layer: 2 });
      letters(m, "ENTRY", [0, 0.92, 0.22], 0, { high: 0.075, layer: 2 });
    });
  }
  // House number on the last pier before the drive.
  {
    const p = put(to, 82.2, 10.8);
    m.at(p[0], p[1], p[2], southward(82), () => {
      m.box([0, 0.72, 0.22], [0.34, 0.24, 0.02], paint("#1f4a94", 0.12));
      letters(m, "16", [0, 0.84, 0.232], 0, { high: 0.13, font: "bold" });
    });
  }
  for (const [s, hex] of [
    [99.4, ["#1e7a45", "#e9e6de", "#1b1b1c"]],
    [101.4, ["#1b1b1c", "#1e7a45"]],
    [103.4, ["#b3202c", "#e9e6de"]],
  ] as [number, string[]][])
    drapedFlag(m, put(to, s, 11.4), 0.6, { high: 8.4, colors: hex });
  // Clipped ficus trees behind it in flat domes, oleander at the pier, a hedge between.
  for (const [s, n, wide, high] of [
    [94.8, 12.2, 3.1, 3.2],
    [103.8, 12.4, 3.6, 3.4],
    [107.4, 12.2, 3, 3.1],
  ])
    plant(m, put(to, s, n), "lollipop", { wide, high, green: "olive" });
  for (const [s, n, wide, high] of [
    [91.3, 11.2, 1.7, 2.5],
    [92.8, 11.4, 1.9, 2.1],
    [98.4, 11, 1.8, 1.5],
    [100, 11, 1.8, 1.6],
    [101.6, 11, 1.8, 1.5],
    [105.4, 11, 1.8, 1.5],
    [109, 11, 1.8, 1.6],
    [110.4, 11, 1.7, 1.5],
  ])
    plant(m, put(to, s, n), "bush", { wide, high });
}

/** Before the DEC Towers, the clinic and Al Sheebani, with the crossing. */
export function middleThings(m: Street, to: To) {
  // Plinth of black granite below the shops, a steel rail along its edge.
  const plinth = trace(SOUTH_BACK, 144.4, 247.5, 4);
  wall(m, to, plinth, 1.12, "#17171a", { deep: 1.5, cap: 0.05, out: 0.03 });
  const steel = paint("#a8abac", 0.06);
  for (const v of [0.42, 0.78])
    rod(
      m,
      trace(SOUTH_BACK, 144.4, 247.5, 4).map((p): [number, number, number] => {
        const [x, z] = to(p);
        return [x, paving(...p) + 1.17 + v, z];
      }),
      v > 0.5 ? 0.032 : 0.018,
      steel,
      5,
    );
  near(m, () => {
    for (let s = 145.4; s < 247.5; s += 2.4) {
      const p = put(to, s, level(SOUTH_BACK, s) - 0.02, 1.17);
      rod(m, [...p, p[0], p[1] + 0.78, p[2]], 0.02, steel, 4);
    }
  });
  for (const s of [165, 218.6])
    coneLamp(m, put(to, s, level(SOUTH_KERB, s) - 0.65));
  drumBin(m, put(to, 241, -8.4), -way(241));
  drumBin(m, put(to, 173, -8.6), -way(173));
  // Crossing: flashers on both sides, stubs at the kerb.
  crossingPost(m, put(to, 224.7, -4), eastward(224));
  crossingPost(m, put(to, 231.8, 5), eastward(231));
  for (const s of [226.6, 229, 237.6, 239.6])
    for (const n of [-3.6, 4.7]) stub(m, put(to, s, n));
  {
    // One way, white arrow on red.
    const [x, z] = to([-995.2, 961]);
    m.at(x, paving(-995, 961) + 0.64, z, eastward(242), () => {
      rod(m, [0, -0.64, 0, 0, 2.3, 0], 0.03, paint("#8a8d8e"), 6);
      block(m, [0, 1.62, 0.04], [0.56, 0.72, 0.02], paint("#e9e6e0", 0.06), {
        r: 0.01,
      });
      shape(m, "square", [0, 1.98, 0.064], 0, {
        size: 0.5,
        tall: 0.66,
        color: "#b3202c",
      });
      shape(m, "arrow", [0, 1.98, 0.067], 0, {
        size: 0.44,
        color: "#f3f1ea",
        layer: 1,
      });
      shade(m, [0, 0, 0], 0.1, 0.1, 0, { round: true });
    });
  }
  // Board of a restaurant at the first garden wall, words upright on white.
  {
    const p = put(to, 280.4, 8.5);
    m.at(...p, eastward(281), () => {
      for (const x of [-0.55, 0.55])
        m.box([x, 0, 0], [0.07, 1.8, 0.07], paint("#2a2b2c"));
      m.box([0, 1.72, 0], [1.36, 2.72, 0.14], paint("#1c1d1e", 0.03));
      m.box([0, 1.82, 0.072], [1.18, 2.52, 0.02], paint("#d9d7d0", 0.14));
      near(m, () => {
        // Lines of a script that nobody reads as words, like a comb of strokes.
        for (let i = 0; i < 14; i++)
          m.box(
            [-0.42 + (i % 7) * 0.14, 3.02 + (i > 6 ? 0.42 : 0), 0.085],
            [0.05, 0.24 + ((i * 5) % 4) * 0.045, 0.01],
            paint("#77794a", 0.04),
          );
        letters(m, "SUKARIA", [0, 2.72, 0.084], 0, {
          high: 0.13,
          font: "roman",
          color: "#4a4a46",
        });
        letters(m, ">>>>", [0, 2.22, 0.084], 0, {
          high: 0.17,
          font: "bold",
          color: "#33342f",
        });
      });
    });
  }
  // Ticket machine of the city, green with a sloping face.
  {
    const p = put(to, 160, -8.7);
    m.at(...p, northward(160), () => {
      block(m, [0, 0, 0], [0.34, 1.55, 0.3], paint("#1f8a4c", 0.08), {
        r: 0.03,
      });
      block(m, [0, 1.55, -0.03], [0.4, 0.3, 0.3], paint("#1f8a4c", 0.08), {
        tilt: -0.3,
        r: 0.02,
      });
      block(m, [0, 1.02, 0.15], [0.24, 0.3, 0.01], paint("#1c2326", 0.2));
      shade(m, [0, 0, 0], 0.34, 0.3);
    });
  }
}

/** Past the glass row, Pearl Marina and the car park of the First Collection. */
export function westernThings(m: Street, to: To) {
  for (const s of [313, 348.4, 397])
    coneLamp(m, put(to, s, level(SOUTH_KERB, s) - 0.65));
  parkingPlate(m, put(to, 348.4, -6.5, 2), northward(348), "392AP");
  // Low wall of the car park, trees in cones of concrete and flags behind it.
  wall(m, to, trace(SOUTH_BACK, 337, 377, 4), 0.86, "#b9b6ae", {
    deep: 0.2,
    cap: 0,
  });
  for (const [x, z, wide] of [
    [-1080.4, 940.4, 1.7],
    [-1096.4, 953, 2.1],
    [-1108, 949.4, 2.1],
    [-1112.6, 941, 2.1],
    [-1115.4, 939.6, 2.1],
  ]) {
    const [u, w] = to([x, z]);
    const p: [number, number, number] = [u, paving(x, z) - 0.1, w];
    lathe(
      m,
      p,
      [0.36, 0, 0.62, 0.95, 0.55, 0.95, 0.5, 0.85, 0, 0.84],
      paint("#b5b2a9", 0.04),
      12,
    );
    plant(m, [p[0], p[1] + 0.84, p[2]], "lollipop", {
      wide,
      high: 2.8,
      green: "lime",
    });
  }
  for (const [s, colors, mark] of [
    [354.6, ["#22439b"], "✶"],
    [357, ["#22352d"], undefined],
    [359.8, ["#b3202c", "#5a1f24"], undefined],
    [368, ["#2d2a2b"], undefined],
    [370.8, ["#e8e6e0"], undefined],
  ] as [number, string[], string | undefined][])
    drapedFlag(m, put(to, s, -11), 0.5, { colors, high: 7.4, mark });
  // Bins at the corner of Pearl Marina, notice of the city over the green one.
  dogBin(m, put(to, 329.6, 5), westward(329));
  drumBin(m, put(to, 331, 4.8), -way(331), {
    color: "#a5a69f",
    feet: false,
  });
  drumBin(m, put(to, 382, -5), -way(382));
  // Post with a parking plate seen from its edge.
  const p = put(to, 369, level(WEST_KERB, 369) + 0.55);
  rod(m, [...p, p[0], p[1] + 3.1, p[2]], 0.035, paint("#55595a"), 6);
  parkingPlate(m, [p[0], p[1] + 2.05, p[2]], southward(369), "392AP");
  pearlWalls(m, to);
}

/** White garden walls of Pearl Marina in short stretches with steps between. */
function pearlWalls(m: Street, to: To) {
  const white = "#cdc9bb";
  const run = (s0: number, s1: number, out: number, high: number) => {
    const path = trace(NORTH_BACK, s0, s1, 3).map((_, i, all): Point => {
      const s = s0 + ((s1 - s0) * i) / (all.length - 1);
      return at(s, level(NORTH_BACK, s) + out);
    });
    // Seen from the street its face is on the left of the way west.
    wall(m, to, path, high, white, { deep: 0.28, cap: 0.12, foot: "#5b4c48" });
    for (const s of [s0, s1]) {
      const a = put(to, s, level(NORTH_BACK, s) + out + 0.2);
      const [x, , z] = put(to, s, level(NORTH_BACK, s) + out + 1.6);
      m.run(
        [a, [x, a[1], z]],
        [
          [0.14, -0.2],
          [-0.14, -0.2],
          [-0.14, high],
          [0.14, high],
        ].reverse() as Point[],
        paint(white, 0.04),
      );
    }
  };
  run(284, 289.4, 0.95, 2.6);
  run(292.4, 295.8, 0.05, 1.32);
  run(293.4, 304, 1.7, 2.6);
  run(306.6, 313.4, 0.1, 3.1);
  run(320.8, 333, 0.1, 2.35);
  // It turns the corner beside the forecourt of the gym.
  wall(m, to, [at(333, 8.2), at(332.6, 12), at(332.2, 19.5)], 2.35, white, {
    deep: 0.28,
    cap: 0.12,
    foot: "#5b4c48",
  });
  const stone = paint("#544a45", 0.03);
  for (const [s, w, n] of [
    [289.4, 3, 1],
    [300.2, 1.9, 3],
  ])
    for (let i = 0; i < n; i++) {
      const p = put(to, s, level(NORTH_BACK, s) + 1 + i * 0.4);
      m.box(p, [w, 0.15 * (i + 1), n > 1 ? 0.5 : 1.7], stone, southward(s));
    }
  // Doors of the inlets for the fire brigade.
  near(m, () => {
    for (const s of [292.4, 293.8]) {
      const p = put(to, s, level(NORTH_BACK, s) + 0.02, 0.28);
      m.at(...p, southward(s), () => {
        block(m, [0, 0, 0], [0.62, 0.72, 0.05], tile("#1c1d1c", 0), {
          r: 0.02,
        });
        block(m, [0, 0.42, 0.05], [0.26, 0.06, 0.02], paint("#3a3b3a"));
      });
    }
  });
  // The black board of the restaurant, gold on polished stone.
  const p = put(to, 311.4, level(NORTH_BACK, 311.4) + 0.3);
  m.at(...p, southward(311.4), () => {
    m.box([0, -0.1, 0], [6.2, 2.75, 0.3], tile("#221e1c", 0.02));
    const gold = "#c3a04e";
    for (let i = 0; i < 5; i++)
      rod(
        m,
        [
          [-0.9 + i * 0.4, 1.86, 0.17],
          [-0.72 + i * 0.35, 2.36, 0.17],
          [-0.72 + (i + 1) * 0.35, 2.36, 0.17],
          [-0.9 + (i + 1) * 0.4, 1.86, 0.17],
          [-0.7 + i * 0.4, 1.77, 0.17],
          [-0.9 + i * 0.4, 1.86, 0.17],
        ],
        0.016,
        paint(gold, 0.25),
        3,
      );
    letters(m, "The Market", [0.1, 1.46, 0.155], 0, {
      high: 0.44,
      font: "script",
      color: gold,
      metal: true,
      deep: 0.02,
      light: "back",
      strong: 0.3,
    });
    letters(m, "Restaurant & Cafe", [0.1, 1.02, 0.155], 0, {
      high: 0.2,
      font: "script",
      color: gold,
    });
    near(m, () =>
      letters(m, "at Dubai Marina", [0.1, 0.74, 0.155], 0, {
        high: 0.08,
        font: "script",
        color: gold,
      }),
    );
  });
  // Yellow and blue board of the car park at the western end of the wall.
  const q = put(to, 318.4, level(NORTH_BACK, 318.4) - 0.1, 2.3);
  m.at(...q, westward(318.4), () => {
    for (const turn of [0, Math.PI])
      m.at(0, 0, 0, turn, () => {
        block(m, [0, 0, 0.02], [1.1, 1.25, 0.05], lamp("#22285f", 0.25));
        shape(m, "tile", [0, 0.96, 0.075], 0, { size: 0.42, color: "#eceaf2" });
        letters(m, "P", [0, 0.96, 0.08], 0, {
          high: 0.28,
          font: "bold",
          color: "#22285f",
          layer: 1,
        });
        letters(m, "PAID", [0, 0.58, 0.075], 0, {
          high: 0.2,
          font: "bold",
          color: "#e8d61f",
        });
        letters(m, "PARKING", [0, 0.34, 0.075], 0, {
          high: 0.13,
          font: "bold",
        });
        letters(m, "ONE HOUR 10 DHS", [0, 0.13, 0.075], 0, {
          high: 0.09,
          font: "bold",
        });
      });
  });
  potted(m, put(to, 313.5, level(NORTH_BACK, 313) + 1.2), {
    plant: "bush",
    wide: 0.7,
    high: 0.5,
  });
}
