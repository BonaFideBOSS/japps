// The low steel house on the plaza between the Burj Khalifa and the offices: a
// long bowed wall of satin steel, and at its northern end a deep open hall
// whose back wall is brown wood. Its doors stand closed.
import { lamp, metal, paint, type Vec } from "./coat";
import { bow, GREY, SILVER } from "./khalifa-side-kit";
import type { Point } from "./kit";
import { curtain, type Plane, plane, quads, slab, Way } from "./lake-kit";
import { flags } from "./marina-walk-skin";
import { dice, near, pane, pool, type Street, wash } from "./street-kit";

/** Ends of the front towards the pools, and the corner behind the hall. */
const HEAD: Point = [59.6, 3];
const TAIL: Point = [84.4, 32.9];
const BACK: Point = [66.6, -20.5];
const FRONT = new Way(bow(HEAD, TAIL, -1.7, 20), false);
/** Width of the open hall, and how far behind the front its wood stands. */
const WIDE = 15.3;
const DEEP = 6;
/** Metres above the lake. */
const [FOOT, FLOOR, LINTEL, TOP] = [1.2, 4.95, 9.5, 11.7];

/** Brushed steel in six tones, from the palest sheet to the darkest. */
const TONES = [
  "#8f8d83",
  "#86847a",
  "#7d7b71",
  "#747268",
  "#6b6960",
  "#626057",
];
const STEEL = TONES.map((hex) => metal(hex, 0.32));
const JOINT = paint("#46443f");
const EDGE = metal("#a29d92", 0.3);
const GRAVEL = paint("#b7a68e", 0.1);
/** Matt brown timber, no two boards quite alike. */
const BOARDS = ["#9c683d", "#8d5c34", "#a87348", "#946239"].map((hex) =>
  paint(hex, 0.1),
);
const DARK = paint("#2c2a28", 0.12);

/**
 * Sheets of brushed steel between two heights of the front. The sheen wanders
 * from pale to dark along the wall and changes a little with every sheet.
 */
function sheets(m: Street, [u0, u1]: Point, [y0, y1]: Point) {
  const n = Math.round((u1 - u0) / 1.42);
  const at = (k: number) => FRONT.at(u0 + ((u1 - u0) * k) / n);
  for (let k = 0; k < n; k++) {
    const u = u0 + ((k + 0.5) / n) * (u1 - u0);
    const wave =
      0.5 + 0.34 * Math.sin(u * 0.36 + 0.9) + 0.1 * Math.sin(u * 1.1);
    const tone = wave + 0.26 * (dice(k, 5) - 0.5);
    const i = Math.min(Math.max(Math.floor(tone * TONES.length), 0), 5);
    const [a, b] = [at(k), at(k + 1)];
    curtain(m, [a, b], y0, y1, STEEL[i]);
    // The sky slides over the sheets, most of all where one looks along them.
    pane(
      m,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ].map(([x, y, z]): Vec => [x - 0.02, y, z + 0.02]),
      { hex: "#d8dad4", body: 0.02 },
    );
  }
  near(m, () => {
    const f = plane(at(0), at(n));
    for (let k = 1; k < n; k++) {
      const [x, z] = at(k);
      m.box(
        [x + f.out[0] * 0.005, y0, z + f.out[1] * 0.005],
        [0.014, y1 - y0, 0.014],
        JOINT,
        f.turn,
      );
    }
    for (const y of [6.6, 8.35, 10.1])
      if (y > y0 && y < y1)
        m.run(
          FRONT.beside(0, u0, u1, 1.6).map(([x, z]): Vec => [x, y, z]),
          [
            [0.012, 0],
            [0.012, 0.014],
          ],
          JOINT,
        );
  });
}

/** Upright boards with dark joints between them, on a wall as wide as `u`. */
export function timber(m: Street, f: Plane, [u0, u1]: Point, [y0, y1]: Point) {
  slab(m, f, [u0, u1, y0, y1, -0.2, -0.025], DARK);
  const n = Math.round((u1 - u0) / 0.2);
  const at = (k: number) => u0 + ((u1 - u0) * k) / n;
  BOARDS.forEach((look, tone) => {
    const corners: Vec[] = [];
    for (let k = 0; k < n; k++)
      if (Math.floor(dice(k, 7) * BOARDS.length) === tone) {
        const [a, b] = [at(k) + 0.007, at(k + 1) - 0.007];
        corners.push(f.at(a, y0), f.at(b, y0), f.at(b, y1), f.at(a, y1));
      }
    const uv = corners.map(([x, y, z]): Point => [x + z, y]);
    quads(m, corners, uv, look, [f.out[0], 0, f.out[1]]);
  });
}

function shell(m: Street) {
  sheets(m, [WIDE, FRONT.l], [FOOT, TOP]);
  sheets(m, [0, WIDE], [LINTEL, TOP]);
  const behind: Point[] = [
    TAIL,
    [83.6, 24],
    [82.3, 16],
    [80.7, 8.2],
    [78.3, 0.5],
    [75.2, -6.9],
    [71.3, -13.9],
    BACK,
    HEAD,
  ];
  // The northern end stands open for a stretch, right behind the corner.
  const k = 3.4 / Math.hypot(BACK[0] - HEAD[0], BACK[1] - HEAD[1]);
  const [ax, az] = [
    HEAD[0] + (BACK[0] - HEAD[0]) * k,
    HEAD[1] + (BACK[1] - HEAD[1]) * k,
  ];
  curtain(m, [...behind.slice(0, -1), [ax, az]], FOOT, TOP, STEEL[3]);
  curtain(m, [[ax, az], HEAD], LINTEL, TOP, STEEL[2]);
  const ring = [...FRONT.beside(0, 0, FRONT.l, 1.6), ...behind.slice(1, -1)];
  m.plate({ y: TOP - 0.3, p: ring }, GRAVEL);
  // Thin bright rim that stands a little above the roof.
  m.run(
    [...ring, ring[0]].map(([x, z]): Vec => [x, TOP, z]),
    [
      [0.04, -0.12],
      [0.04, 0.05],
      [-0.22, 0.05],
      [-0.22, -0.3],
    ],
    EDGE,
  );
}

/** Hall open to the plaza: stone floor, dark ceiling, wall of wood. */
function hall(m: Street) {
  const [a, b] = [FRONT.at(0), FRONT.at(WIDE)];
  const c = FRONT.at(WIDE + 0.6, -DEEP);
  // The northern wall is not square to the front.
  const k = DEEP / 0.83;
  const l = Math.hypot(BACK[0] - HEAD[0], BACK[1] - HEAD[1]);
  const d: Point = [
    HEAD[0] + ((BACK[0] - HEAD[0]) / l) * k,
    HEAD[1] + ((BACK[1] - HEAD[1]) / l) * k,
  ];
  const floor = [a, b, c, d];
  m.solid(
    floor,
    FOOT,
    FLOOR + 0.02,
    DARK,
    flags("#8b8a86", "#5e5d59", 1.2, 0.6),
  );
  m.plate({ y: LINTEL + 0.1, p: [...floor].reverse() }, DARK);
  const wood = plane(d, c);
  const y1 = LINTEL + 0.1;
  timber(m, wood, [1.9, wood.l], [FLOOR, y1]);
  slab(m, wood, [0, 1.9, FLOOR, y1, -0.3, -0.2], DARK);
  slab(m, wood, [6.05, 6.15, FLOOR, y1, 0, 0.03], DARK);
  const side = plane(c, b);
  timber(m, side, [0, side.l], [FLOOR, y1]);
  const north = plane(a, d);
  slab(m, north, [0, 0.42, FLOOR, y1, 0.02, 0.24], SILVER);
  slab(m, north, [3.4, north.l, FLOOR, y1, 0.02, 0.2], GREY);
  near(m, () => {
    for (let i = 1; i < 6; i++)
      for (const t of [0.3, 0.72]) {
        const [x, z] = FRONT.at((i / 6) * WIDE, -DEEP * t);
        m.box([x, LINTEL + 0.06, z], [0.22, 0.03, 0.22], lamp("#ffe0b0", 1));
      }
  });
  const [x, z] = FRONT.at(WIDE / 2, -2.4);
  pool(m, [x, FLOOR, z], 15, "#ffd7a0", 0.8);
}

export const PAVILION_AT: Point = [73, 8];
/** Draws the pavilion in world metres. */
export function pavilion(m: Street) {
  shell(m);
  hall(m);
  // Lamps in the paving throw light up the long wall.
  for (let u = WIDE + 2.5; u < FRONT.l; u += 4.2) {
    const [x, z] = FRONT.at(u, 0.02);
    const [tx, tz] = FRONT.along(u);
    wash(m, [x, FLOOR + 0.2, z], Math.atan2(-tz, tx), {
      wide: 2.6,
      high: 5.6,
      hex: "#ffd9a6",
      strong: 0.5,
    });
  }
}
