// The two tennis courts below the club house, sunk between walls of dark stone,
// and the small steel house with the folded roof at their corner. Courts as
// mapped, the rest after an aerial view and walks of 2026.
import { lamp, metal, paint, paved, stone, type Vec } from "./coat";
import { BLACK, bow, SILVER, WHITE } from "./khalifa-side-kit";
import type { Point } from "./kit";
import { curtain, plane, quads, slab, Way } from "./lake-kit";
import { clipped } from "./marina-walk-skin";
import { near, net, pool, type Street, shade } from "./street-kit";

/** Metres above the lake: the courts, the walls round them, the path behind. */
const [FOOT, COURT, WALL] = [0.6, 1.78, 4.6];
// biome-ignore format: a list of places
const EDGE: Point[] = [[-82.2, 157.1], [-74.2, 160], [-66, 162.4], [-57.6, 164.1], [-49.1, 165.2], [-40.5, 165.7]];
// biome-ignore format: a list of places
const BACK: Point[] = [[-37, 128.6], [-43.4, 128.2], [-49.8, 127.3], [-56, 126], [-62.2, 124.2], [-68.1, 121.8]];
/** North-western corner of each court, and the way its long side runs. */
const FIELDS: [Point, Point][] = [
  [
    [-67.3, 130.4],
    [-73.9, 153.2],
  ],
  [
    [-52.5, 134.2],
    [-56.3, 157.7],
  ],
];
const [LONG, WIDE] = [23.77, 10.97];

const FLOOR = paint("#4f6f5f", 0.2);
const FIELD = paint("#5d9e68", 0.2);
const LINES = paint("#eef0e8", 0.2);
const DARK = paved("#38352f", 2.4, 0.8, 0.1);
const COPE = paved("#a8a297", 1.5, 0.6, 0.2);
const POST = metal("#2c302e", 0.05);

function fields(m: Street) {
  m.solid([...EDGE, ...BACK], FOOT, COURT, DARK, FLOOR);
  for (const [a, b] of FIELDS) {
    // `u` runs along the court from the net's far end, `v` across it.
    const f = plane(a, b);
    const y = COURT + 0.013;
    const field = (
      [u0, u1, v0, v1]: number[],
      h: number,
      look = LINES,
      list: Vec[] = [],
    ) => {
      list.push(
        f.at(u0, h, -v0),
        f.at(u1, h, -v0),
        f.at(u1, h, -v1),
        f.at(u0, h, -v1),
      );
      quads(
        m,
        list,
        list.map(([x, , z]): Point => [x, z]),
        look,
        [0, 1, 0],
      );
    };
    field([0, LONG, 0, WIDE], y, FIELD);
    const [h, w] = [y + 0.013, 0.09];
    const side = 1.37;
    const mid = LONG / 2;
    for (const v of [0, side, WIDE - side - w, WIDE - w])
      field([0, LONG, v, v + w], h);
    for (const u of [0, LONG - w]) field([u, u + w, 0, WIDE], h + 0.002);
    for (const u of [mid - 6.4, mid + 6.4 - w])
      field([u, u + w, side, WIDE - side], h + 0.002);
    field([mid - 6.4, mid + 6.4, WIDE / 2 - w / 2, WIDE / 2 + w / 2], h);
    // Net with its white band, a little lower in the middle.
    const p = (v: number, up: number) => f.at(mid, COURT + up, -v);
    const ends = [-0.91, WIDE / 2, WIDE + 0.91];
    near(m, () => {
      for (let k = 1; k < 3; k++) {
        const [q, r] = [ends[k - 1], ends[k]];
        const [hq, hr] = [k === 1 ? 1.07 : 0.91, k === 1 ? 0.91 : 1.07];
        net(m, [p(q, 0.04), p(r, 0.04), p(r, hr), p(q, hq)], {
          size: 0.05,
          body: 0.75,
        });
        m.bar([p(q, hq), p(r, hr)], 0.03, WHITE, 4);
      }
      for (const v of [ends[0], ends[2]])
        m.bar([p(v, 0), p(v, 1.1)], 0.045, POST, 6);
      m.bar([p(WIDE / 2, 0), p(WIDE / 2, 0.92)], 0.025, WHITE, 4);
    });
  }
}

/** Dark walls on three sides, a mesh fence towards the promenade. */
function walls(m: Street) {
  const north = [...BACK];
  curtain(m, north, COURT, WALL, DARK);
  const [sw, nw, ne, se] = [EDGE[0], BACK[5], BACK[0], EDGE[5]];
  // The western wall is a broad one of pale stone, dark towards the court.
  const west = plane(nw, sw);
  curtain(m, [nw, sw], COURT, WALL, DARK);
  slab(m, west, [-3, west.l, FOOT, WALL, -1.1, -0.02], COPE);
  slab(m, west, [-3.1, west.l + 0.1, WALL, WALL + 0.12, -1.2, 0.05], COPE);
  const east = plane(se, ne);
  slab(m, east, [0, east.l - 13, FOOT, WALL - 0.6, -0.5, 0], DARK);
  slab(
    m,
    east,
    [-0.1, east.l - 13, WALL - 0.6, WALL - 0.48, -0.55, 0.05],
    COPE,
  );
  slab(m, east, [east.l - 13, east.l, FOOT, WALL, -0.5, 0], DARK);
  // Railing on the path above the northern wall.
  const path = new Way(north, false);
  const rail = path.beside(-0.3, 0, path.l, 2);
  m.bar(
    rail.map(([x, z]): Vec => [x, WALL + 1.1, z]),
    0.035,
    POST,
    5,
  );
  near(m, () => {
    for (const [x, z] of rail)
      m.bar(
        [
          [x, WALL, z],
          [x, WALL + 1.1, z],
        ],
        0.03,
        POST,
        4,
      );
    for (let k = 1; k < rail.length; k++) {
      const [a, b] = [rail[k - 1], rail[k]];
      net(
        m,
        [
          [a[0], WALL + 0.1, a[1]],
          [b[0], WALL + 0.1, b[1]],
          [b[0], WALL + 1.05, b[1]],
          [a[0], WALL + 1.05, a[1]],
        ],
        { hex: "#3a3e3b", size: 0.12, body: 0.5 },
      );
    }
  });
  const fence = new Way(EDGE, false).beside(0, 0, undefined, 3);
  for (const h of [0.08, 3])
    m.bar(
      fence.map(([x, z]): Vec => [x, COURT + h, z]),
      0.035,
      POST,
      5,
    );
  for (const [k, [x, z]] of fence.entries()) {
    m.bar(
      [
        [x, FOOT, z],
        [x, COURT + 3, z],
      ],
      0.045,
      POST,
      5,
    );
    const q = fence[k + 1];
    if (q)
      net(
        m,
        [
          [x, COURT + 0.08, z],
          [q[0], COURT + 0.08, q[1]],
          [q[0], COURT + 3, q[1]],
          [x, COURT + 3, z],
        ],
        { hex: "#3f5a4c", size: 0.09, body: 0.5 },
      );
  }
}

/** Masts with white flat lamps on short arms. */
function masts(m: Street) {
  // biome-ignore format: a list of places
  const list: [number, number, number, number][] = [[-67.4, 124.4, 2, -1.2], [-53.2, 128.4, 2, -1.35], [-38.6, 130.6, 2, -1.6], [-58.4, 147.2, 4, 0], [-75.6, 146.6, 2, 0.3], [-41.2, 149.6, 2, 3.3], [-57.6, 162.6, 2, 1.7]];
  const head = lamp("#f4f4ee", 0.6);
  for (const [x, z, n, turn] of list) {
    const top = COURT + 10.2;
    m.bar(
      [
        [x, COURT, z],
        [x, top, z],
      ],
      0.075,
      SILVER,
      8,
      0.05,
    );
    for (let k = 0; k < n; k++) {
      const a = turn + (n === 4 ? k * 1.57 + 0.6 : k * 0.9 - 0.45);
      const [c, s] = [Math.cos(a), -Math.sin(a)];
      m.box(
        [x + c * 0.75, top - 0.1, z + s * 0.75],
        [0.85, 0.12, 0.5],
        head,
        a,
      );
      m.bar(
        [
          [x, top - 0.05, z],
          [x + c * 0.5, top - 0.05, z + s * 0.5],
        ],
        0.03,
        SILVER,
        4,
      );
    }
    pool(m, [x, COURT, z], 24, "#eaf1ff", 0.45);
  }
}

/** Corners of the small house: by the wall, by the courts, by the plaza. */
const [A, B, C]: Point[] = [
  [-35.5, 129.8],
  [-36.9, 147.5],
  [-11.4, 130.7],
];
const STEEL = metal("#8b867c", 0.3);
const ROOF = paint("#c8b093", 0.12);
const PANES = paint("#2f3431", 0.15);
const POSTS = metal("#5d5a53", 0.1);

function folded(m: Street) {
  const [ground, top] = [4.65, 9.6];
  const arc = new Way(bow(B, C, 1.5, 12), false);
  const outer = arc.beside(0, 0, arc.l, 1.8);
  const shadow = arc.beside(-0.35, 0, arc.l, 1.8);
  // Dark plinth, set back, so that the steel seems to float.
  curtain(m, shadow, FOOT, ground + 0.9, BLACK);
  curtain(m, [C, A], FOOT, top, STEEL);
  curtain(m, [A, B], FOOT, ground + 0.4, BLACK);
  // Glass with dark uprights round the southern corner, steel beyond it.
  const west = plane(A, B);
  const split = arc.l * 0.3;
  const glazed = arc.beside(-0.12, 0, split, 1.5);
  curtain(m, glazed, ground + 0.4, top - 0.35, PANES);
  curtain(
    m,
    [west.at(11.5, 0), west.at(west.l, 0)].map(([x, , z]) => [x, z]),
    ground + 0.4,
    top - 0.35,
    PANES,
  );
  curtain(
    m,
    [west.at(0, 0), west.at(11.5, 0)].map(([x, , z]) => [x, z]),
    ground + 0.4,
    top,
    STEEL,
  );
  curtain(m, arc.beside(0, split, arc.l, 1.8), ground + 0.9, top, STEEL);
  m.fine = true;
  for (let u = 0.4; u < split; u += 0.85) {
    const [x, z] = arc.at(u, 0);
    const [tx, tz] = arc.along(u);
    m.box(
      [x, ground + 0.3, z],
      [0.09, top - ground - 0.6, 0.34],
      POSTS,
      Math.atan2(-tz, tx),
    );
  }
  for (let u = 11.9; u < west.l; u += 0.85)
    slab(m, west, [u, u + 0.09, ground + 0.3, top - 0.3, -0.1, 0.2], POSTS);
  m.fine = false;
  const ring = [...outer, A];
  m.plate({ y: top - 0.25, p: ring }, ROOF);
  m.run(
    [...ring, ring[0]].map(([x, z]): Vec => [x, top, z]),
    [
      [0.05, -0.4],
      [0.05, 0.05],
      [-0.55, 0.05],
      [-0.55, -0.26],
    ],
    metal("#b4aea2", 0.2),
  );
  // One corner of the roof is folded up over the way in from the club house.
  const fold: Vec[] = [
    [-19.4, top + 0.1, 130.5],
    [-20.6, top - 0.2, 137.2],
    [-12.2, top + 0.75, 131.4],
    [-12.8, top + 1.5, 128.6],
  ];
  m.sheet(
    2,
    2,
    (u, v) => {
      const p = (k: number) =>
        (fold[0][k] * (1 - u) + fold[3][k] * u) * (1 - v) +
        (fold[1][k] * (1 - u) + fold[2][k] * u) * v;
      return [p(0), p(1), p(2)];
    },
    metal("#857d72", 0.2),
  );
  const [x, z] = arc.at(split / 2, 1.5);
  pool(m, [x, ground, z], 12, "#ffdca8", 0.6);
}

/**
 * Ficus trees clipped to long boxes on bare trunks, in a row between the courts
 * and the fence of the promenade, as they stood in December 2026: first and last
 * metre of each along the fence from its western end.
 */
// biome-ignore format: a list of places
const BOXES: Point[] = [[3.8, 8.5], [9.2, 13], [13.2, 19.3], [20.2, 26.9], [27.1, 33], [33.2, 40.5], [41.1, 46.8], [47, 51.8], [52.2, 56.2]];
// biome-ignore format: a list of places
const FENCE = new Way([[-86.7, 157.7], [-79.4, 161.1], [-67.3, 165.8], [-55.5, 169], [-44.6, 170.7], [-34, 171.8], [-22.2, 172.1]], false);
const LEAVES = clipped("#4a6b2c");
const BARK = stone("#7c6f5f", 0.4);

function boxes(m: Street) {
  const [low, high] = [4, 7.8];
  for (const [k, [u0, u1]] of BOXES.entries()) {
    const [x, z] = FENCE.at((u0 + u1) / 2, -2.6);
    const [tx, tz] = FENCE.along((u0 + u1) / 2);
    const [a, b, c] = [(u1 - u0) / 2 + 0.1, (high - low) / 2, 1.6];
    const round = (v: number, p: number) => Math.sign(v) * Math.abs(v) ** p;
    // A box with soft edges whose faces are never quite even.
    m.sheet(
      26,
      10,
      (u, v) => {
        const [s, t] = [-u * Math.PI * 2, (v - 0.5) * Math.PI];
        const r = Math.cos(t) ** 0.22;
        const e = 1 + 0.035 * Math.sin(s * 5 + k) * Math.sin(t * 7 + k * 2);
        const p = round(Math.cos(s), 0.26) * r * a * e;
        const q = round(Math.sin(s), 0.26) * r * c * e;
        return [
          x + tx * p - tz * q,
          low + b + round(Math.sin(t), 0.26) * b * e,
          z + tz * p + tx * q,
        ];
      },
      LEAVES,
    );
    for (const side of u1 - u0 > 6 ? [-0.45, 0.45] : [0]) {
      const [px, pz] = [x + tx * a * side, z + tz * a * side];
      m.bar(
        [
          [px, 1.3, pz],
          [px + 0.06, 3, pz],
          [px, low + 0.5, pz + 0.05],
        ],
        0.11,
        BARK,
        6,
      );
      shade(m, [px, 1.75, pz], 3.4, 2.6, Math.atan2(-tz, tx), {
        dark: 0.45,
        rim: 0.7,
      });
    }
  }
}

/** Draws courts, house and clipped trees in world metres. */
export function courts(m: Street) {
  fields(m);
  walls(m);
  masts(m);
  folded(m);
  boxes(m);
}
