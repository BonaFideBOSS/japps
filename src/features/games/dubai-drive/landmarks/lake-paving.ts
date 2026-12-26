// The ground of the promenade round Burj Lake. Bricks, setts and slabs run along
// the shore in long curves with bands of other stone between them, as on
// pictures taken from straight above; distances are counted from the water.

import { planks } from "./blue-skin";
import type { Finish, Model, Vec } from "./coat";
import { EAST, EAST_EDGE, WEST, WEST_EDGE } from "./dubai-mall-lines";
import type { Point } from "./kit";
import { curtain, groundAt, placedRich, quads } from "./lake-kit";
import { shoreRail } from "./lake-rail";
import { LANDING, LIFT, over, SHORE, U } from "./lake-shore";
import { flags } from "./marina-walk-skin";

/** Plum-red and brown bricks, and the smooth pale stone between them. */
const BRICK = planks("#8f5f55", "#745a53", 0.24, 0.1, { glow: 0.26 });
const PALE = flags("#b7b8ad", "#92948b", 0.9, 0.42, 0.42);
/** Setts in greyish rose and dark slabs, below the restaurant decks. */
const ROSE = planks("#c3aea2", "#a8958b", 0.3, 0.1, { glow: 0.24 });
const SLATE = flags("#6c7170", "#525756", 0.9, 0.45, 0.36);
const INK = flags("#434849", "#333738", 0.9, 0.6, 0.42);
/** Small charcoal setts before the hall by the bridge. */
const SETTS = flags("#4d4e51", "#37383b", 0.2, 0.1, 0.42);
/** Long slabs laid at a slant below the tower, and the bands among them. */
const PLANK = planks("#c4b8aa", "#b3a699", 1.2, 0.3, { glow: 0.2 });
const REED = flags("#999e95", "#7d827a", 0.9, 0.45, 0.36);
const QUAY = flags("#a8a59b", "#86837a", 2.4, 1.2, 0.2);
const KERB = flags("#b9b7ab", "#99968b", 1.2, 0.7, 0.4);

const arc = (x: number, z: number, r: number, a: number, b: number) =>
  Array.from({ length: 13 }, (_, i): Point => {
    const t = ((a + ((b - a) * i) / 12) * Math.PI) / 180;
    return [x + Math.cos(t) * r, z + Math.sin(t) * r];
  });
/** The round field of dark slabs before the way into the mall. */
const FIELD = { x: 185, z: 41, r: 23 };
/** Where the paving ends inland: walls, steps of the terraces, garden edges. */
const INLAND: Point[][] = [
  [
    [-100, 150],
    [-90, 152],
    [-58, 169],
    [-27, 173],
    [4, 171.5],
    [34, 161],
    [70, 135.5],
    [91, 115],
    [103, 103],
    [107, 92],
    [115, 64],
    [117, 52],
  ],
  [
    [117, 52],
    [126, 54],
    [138, 54],
    [146, 51],
    [154, 44],
    [160, 36],
  ],
  arc(FIELD.x, FIELD.z, FIELD.r, 200, -20),
  [
    [205, 33],
    [213, 38],
    [224, 43],
    [240, 47.6],
  ],
  WEST.beside(WEST_EDGE, 2, 110, 5),
  arc(339.2, 125.2, 27.4, 200, 40),
  EAST.beside(EAST_EDGE, 3, 82, 5),
  arc(487.2, 207.8, 37.5, 190, 100),
  [
    [462, 248],
    [451, 245.3],
    [445.7, 254.2],
    [441, 267.5],
    [413, 256.6],
    [396, 254.9],
    [394.6, 238.6],
    [383, 236.4],
    [368.6, 240.5],
    [358, 247.5],
    [351, 255.4],
    [345.5, 266],
    [343.6, 283],
    [336, 290],
    [318, 291.5],
    [303, 286],
    [293, 273],
    [290, 258],
    [296, 247],
  ],
];

/** Metres from the shore to where the paving ends, straight inland. */
function depth(u: number) {
  const [x, z] = SHORE.at(u);
  const [ex, ez] = SHORE.at(u, -1);
  const [dx, dz] = [ex - x, ez - z];
  let best = 70;
  for (const line of INLAND)
    for (let i = 1; i < line.length; i++) {
      const [[ax, az], [bx, bz]] = [line[i - 1], line[i]];
      const [sx, sz] = [bx - ax, bz - az];
      const det = dx * sz - dz * sx;
      if (Math.abs(det) < 1e-9) continue;
      const t = ((ax - x) * sz - (az - z) * sx) / det;
      const s = ((ax - x) * dz - (az - z) * dx) / det;
      if (t > 2 && t < best && s >= 0 && s <= 1) best = t;
    }
  return best;
}

type Strip = [from: number, to: number, look: Finish];
const GAP = 2.4;

/**
 * Strips along the shore from u0 to u1, cut off where the paving ends. The ends
 * may run at a slant: `lean` metres along the shore for each metre inland.
 */
function lay(
  m: Model,
  [u0, u1]: Point,
  strips: Strip[],
  lean: [number, number] = [0, 0],
) {
  const looks = new Map<Finish, { corners: Vec[]; at: Point[] }>();
  const n = Math.max(Math.round((u1 - u0) / GAP), 1);
  for (const [d0, d1, look] of strips) {
    const middle = (d0 + d1) / 2;
    const list = looks.get(look) ?? { corners: [], at: [] };
    looks.set(look, list);
    let along = 0;
    let last: { p: Point; q: Point; far: number; mid: Point } | null = null;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const s = (d: number) =>
        u0 + lean[0] * d + (u1 + lean[1] * d - u0 - lean[0] * d) * t;
      const far = Math.min(d1, depth(s(middle)));
      const [p, q] = [
        SHORE.at(s(d0), -d0),
        SHORE.at(s(d1), -Math.max(far, d0)),
      ];
      const mid = SHORE.at(s(middle), -middle);
      if (last) {
        // Stones keep their size in bends: measured along the strip's middle.
        const step = Math.hypot(mid[0] - last.mid[0], mid[1] - last.mid[1]);
        if (far > d0 + 0.05 || last.far > d0 + 0.05) {
          list.corners.push(over(last.p), over(p), over(q), over(last.q));
          list.at.push(
            [along, d0],
            [along + step, d0],
            [along + step, Math.max(far, d0)],
            [along, Math.max(last.far, d0)],
          );
        }
        along += step;
      }
      last = { p, q, far, mid };
    }
  }
  for (const [look, { corners, at }] of looks)
    quads(m, corners, at, look, [0, 1, 0]);
}

/** Bands every so many metres with a field between them. */
function banded(
  first: Strip[],
  to: number,
  [field, band]: [Finish, Finish],
  [wide, every]: [number, number],
): Strip[] {
  const list = [...first];
  let d = first.length ? first[first.length - 1][1] : 0;
  while (d < to) {
    list.push(
      [d, d + every - wide, field],
      [d + every - wide, d + every, band],
    );
    d += every;
  }
  return list;
}

const PLUM = banded([[0, 1.3, PALE]], 64, [BRICK, PALE], [1.15, 4.5]);
const HALL: Strip[] = [
  [0, 1.3, PALE],
  [1.3, 4.65, BRICK],
  [4.65, 5.8, PALE],
  [5.8, 8.6, BRICK],
  [8.6, 10, PALE],
  [10, 15.2, SETTS],
  [15.2, 16.4, PALE],
  [16.4, 18.8, BRICK],
  [18.8, 19.8, PALE],
  [19.8, 30, BRICK],
];
const DECKS = banded(
  [
    [0, 1.2, SLATE],
    [1.2, 4.4, BRICK],
    [4.4, 5.5, SLATE],
    [5.5, 8.6, ROSE],
    [8.6, 9.5, SLATE],
    [9.5, 12.4, ROSE],
    // The palms and benches stand in this wide dark band.
    [12.4, 14.9, INK],
  ],
  46,
  [ROSE, SLATE],
  [1, 4],
);

/** Slabs at a slant to the walk with narrow bands in the same direction. */
function slanted(m: Model, [u0, u1]: Point) {
  const turn = 0.72;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const n = Math.round((u1 - u0) / GAP);
  const corners: Vec[] = [];
  const at: Point[] = [];
  const uv = (u: number, d: number): Point => [u * c + d * s, d * c - u * s];
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => u0 + ((u1 - u0) * k) / n);
    const [p, q] = [depth(a), depth(b)];
    corners.push(
      over(SHORE.at(a)),
      over(SHORE.at(b)),
      over(SHORE.at(b, -q)),
      over(SHORE.at(a, -p)),
    );
    at.push(uv(a, 0), uv(b, 0), uv(b, q), uv(a, p));
  }
  quads(m, corners, at, PLANK, [0, 1, 0]);
  const bands: Vec[] = [];
  const marks: Point[] = [];
  for (let u = u0 - 8, k = 0; u < u1; u += 1.75, k++) {
    // Some bands are wider, and some end in the middle of the walk.
    const wide = (k % 5 === 2 ? 0.75 : 0.45) / s;
    const [from, to] = [k % 4 === 1 ? 5 : 0.9, k % 3 === 1 ? 8.5 : 40];
    const lean = c / s;
    const far = Math.min(depth(Math.max(u + 8 * lean, u0)), to);
    for (let i = 0; i < 5; i++) {
      const [d0, d1] = [i, i + 1].map((j) => from + ((far - from) * j) / 5);
      const [x0, x1] = [u + d0 * lean, u + d1 * lean];
      if (x0 < u0 || x1 + wide > u1 || d1 > depth(x1)) continue;
      const up = LIFT + 0.014;
      bands.push(
        over(SHORE.at(x0, -d0), up),
        over(SHORE.at(x0 + wide, -d0), up),
        over(SHORE.at(x1 + wide, -d1), up),
        over(SHORE.at(x1, -d1), up),
      );
      marks.push(uv(x0, d0), uv(x0 + wide, d0), uv(x1 + wide, d1), uv(x1, d1));
    }
  }
  quads(m, bands, marks, REED, [0, 1, 0]);
}

/** Dark slabs in rings round one point, up to the glass of the mall. */
function field(m: Model) {
  const { x, z, r } = FIELD;
  const wall: Point[] = [
    [160, 36],
    [165, 27],
    [170, 22],
    [176, 19.6],
    [182, 19],
    [190, 20.4],
    [197, 25.5],
    [205, 33],
    [213, 38],
  ];
  const far = (a: number) => {
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    let best = r;
    for (let i = 1; i < wall.length; i++) {
      const [[ax, az], [bx, bz]] = [wall[i - 1], wall[i]];
      const [sx, sz] = [bx - ax, bz - az];
      const det = dx * sz - dz * sx;
      const t = ((ax - x) * sz - (az - z) * sx) / det;
      const s = ((ax - x) * dz - (az - z) * dx) / det;
      if (t > 0 && t < best && s >= 0 && s <= 1) best = t;
    }
    return best;
  };
  const corners: Vec[] = [];
  const at: Point[] = [];
  const n = 48;
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => (k / n) * Math.PI * 2);
    const p = (t: number, d: number) =>
      over([x + Math.cos(t) * d, z + Math.sin(t) * d]);
    let d = 0;
    for (const next of [8, 16, r]) {
      const [da, db] = [Math.min(next, far(a)), Math.min(next, far(b))];
      if (da <= d + 0.01 && db <= d + 0.01) break;
      corners.push(
        p(b, d),
        p(a, d),
        p(a, Math.max(da, d)),
        p(b, Math.max(db, d)),
      );
      const mid = (d + next) / 2;
      at.push([b * mid, d], [a * mid, d], [a * mid, da], [b * mid, db]);
      d = next;
    }
  }
  quads(m, corners, at, INK, [0, 1, 0]);
}

/** Stone edge of the walk down into the lake, with a raised kerb on it. */
function edge(m: Model, [u0, u1]: Point) {
  const [path, back] = [0, -0.62].map((d) => SHORE.beside(d, u0, u1, GAP));
  const top = (p: Point[]) => (i: number) => groundAt(...p[i]) + LIFT + 0.07;
  curtain(m, path, -1.5, top(path), QUAY);
  curtain(
    m,
    [...back].reverse(),
    (i) => top([...back].reverse())(i) - 0.09,
    top([...back].reverse()),
    KERB,
  );
  const corners: Vec[] = [];
  for (let i = 1; i < path.length; i++)
    corners.push(
      ...[path[i - 1], path[i], back[i], back[i - 1]].map((p) =>
        over(p, LIFT + 0.07),
      ),
    );
  quads(
    m,
    corners,
    corners.map(([x, , z]): Point => [x, z]),
    KERB,
    [0, 1, 0],
  );
}

export const WALK_AT: Point = [285, 90];
export const PLAZA_AT: Point = [370, 215];
export const BANK_AT: Point = [5, 172];

/** Flat ground: it takes shadows but casts none. */
const level = (at: Point, draw: (m: Model) => void) =>
  placedRich(at, 120, draw, true);

/** Models of this file with their places. */
export const PAVING: [string, () => ReturnType<typeof placedRich>, Point][] = [
  [
    "Paving below the restaurant decks",
    () =>
      level([190, 62], (m) => {
        lay(m, [U.bank, U.brick], DECKS, [0, -0.3]);
        field(m);
        edge(m, [U.bank, U.brick]);
        shoreRail(m, [U.bank, U.brick]);
      }),
    [190, 62],
  ],
  [
    "Paving along the Dubai Mall",
    () =>
      level(WALK_AT, (m) => {
        lay(m, [U.brick, U.hall], PLUM, [-0.3, 0]);
        lay(m, [U.hall, U.square], HALL);
        edge(m, [U.brick, U.square]);
        shoreRail(m, [U.brick, LANDING[0]]);
        shoreRail(m, [LANDING[1], U.square]);
      }),
    WALK_AT,
  ],
  [
    "Paving of the heart square",
    () =>
      level(PLAZA_AT, (m) => {
        lay(m, [U.square, U.cove], PLUM);
        edge(m, [U.square, U.cove]);
        shoreRail(m, [U.square, U.cove]);
      }),
    PLAZA_AT,
  ],
  [
    "Paving below the Burj Khalifa",
    () =>
      level(BANK_AT, (m) => {
        slanted(m, [0, U.bank]);
        edge(m, [0, U.bank]);
        shoreRail(m, [0, U.bank]);
      }),
    BANK_AT,
  ],
];
