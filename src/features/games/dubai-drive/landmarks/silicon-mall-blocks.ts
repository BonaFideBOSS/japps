// The cream shells of Silicon Central: rounded blocks that lean out over the
// ground, turn back at a crease and end in an open edge that rises and falls.
import type { Model } from "./coat";
import { type Finish, metal, type Vec } from "./coat";
import type { Point } from "./kit";
import type { Knot, Skin } from "./silicon-mall-skin";

/** A corner of the widest outline of a block. */
export interface Corner {
  at: Point;
  /** How round it is. */
  r: number;
  /** Height of the open edge at the top, and of the crease. */
  top: number;
  crease: number;
  /** Metres the foot and the top stand behind the crease. */
  foot: number;
  rim: number;
  /** How red the floodlight is. */
  red?: number;
}
/** An opening at the foot: around a point, `wide` metres, `high` metres. */
export interface Cut {
  at: Point;
  wide: number;
  high: number;
  /** Metres over which the lower edge climbs to that height. */
  climb: number;
}
interface Station extends Omit<Corner, "r" | "red"> {
  /** Outwards. */
  n: Point;
  red: number;
  along: number;
  low: number;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const k = Math.min(Math.max(t, 0), 1);
  return k * k * (3 - 2 * k);
};

/** Points round a block, closer together where it turns or is cut. */
export function outline(corners: Corner[], cuts: Cut[]): Station[] {
  const n = corners.length;
  const list: Omit<Station, "n" | "along" | "low">[] = [];
  const between = (a: Corner, b: Corner, t: number, at: Point) => {
    // Heights and slopes change along the walls, not at their corners.
    const k = smooth(t);
    list.push({
      at,
      top: mix(a.top, b.top, k),
      crease: mix(a.crease, b.crease, k),
      foot: mix(a.foot, b.foot, k),
      rim: mix(a.rim, b.rim, k),
      red: mix(a.red ?? 0, b.red ?? 0, k),
    });
  };
  corners.forEach((b, i) => {
    const [a, c] = [corners[(i + n - 1) % n], corners[(i + 1) % n]];
    const span = (p: Corner, q: Corner) =>
      Math.hypot(q.at[0] - p.at[0], q.at[1] - p.at[1]);
    const cut = (p: Corner): Point => {
      const k = Math.min(b.r / span(p, b), 0.48);
      return [mix(b.at[0], p.at[0], k), mix(b.at[1], p.at[1], k)];
    };
    const [p, q] = [cut(a), cut(c)];
    const steps = Math.max(Math.round(b.r / 2.3), 3);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const on = (j: 0 | 1) =>
        p[j] * (1 - t) ** 2 + 2 * b.at[j] * t * (1 - t) + q[j] * t * t;
      between(b, b, 0, [on(0), on(1)]);
    }
    const l = span(b, c);
    const from = Math.min(b.r / l, 0.48);
    const to = 1 - Math.min(c.r / l, 0.48);
    const parts = Math.max(Math.round((l * (to - from)) / 6.5), 2);
    for (let k = 1; k < parts; k++) {
      const t = k / parts;
      const u = mix(from, to, t);
      between(b, c, t, [mix(b.at[0], c.at[0], u), mix(b.at[1], c.at[1], u)]);
    }
  });
  // Which way round the corners run decides what is outside.
  let turn = 0;
  list.forEach(({ at: [x, z] }, i) => {
    const [u, v] = list[(i + 1) % list.length].at;
    turn += x * v - u * z;
  });
  const side = turn > 0 ? 1 : -1;
  // Extra points at the edges of the openings.
  const all: typeof list = [];
  list.forEach((a, i) => {
    const b = list[(i + 1) % list.length];
    all.push(a);
    const l = Math.hypot(b.at[0] - a.at[0], b.at[1] - a.at[1]);
    const marks: number[] = [];
    for (const c of cuts) {
      const t =
        ((c.at[0] - a.at[0]) * (b.at[0] - a.at[0]) +
          (c.at[1] - a.at[1]) * (b.at[1] - a.at[1])) /
        l;
      const off = Math.hypot(
        a.at[0] + ((b.at[0] - a.at[0]) * t) / l - c.at[0],
        a.at[1] + ((b.at[1] - a.at[1]) * t) / l - c.at[1],
      );
      if (off > 6 || c.climb > 1) continue;
      for (const e of [
        -c.wide / 2 - c.climb,
        -c.wide / 2,
        c.wide / 2,
        c.wide / 2 + c.climb,
      ])
        if (t + e > 0.05 && t + e < l - 0.05) marks.push((t + e) / l);
    }
    for (const t of marks.sort((p, q) => p - q))
      all.push({
        ...a,
        at: [mix(a.at[0], b.at[0], t), mix(a.at[1], b.at[1], t)],
        top: mix(a.top, b.top, t),
        crease: mix(a.crease, b.crease, t),
      });
  });
  all.push(all[0]);
  let along = 0;
  return all.map((s, i) => {
    const m = all.length - 1;
    const [a, b] = [all[(i + m - 1) % m].at, all[(i + 1) % m].at];
    if (i)
      along += Math.hypot(
        s.at[0] - all[i - 1].at[0],
        s.at[1] - all[i - 1].at[1],
      );
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let low = -3;
    for (const c of cuts) {
      const d = Math.hypot(s.at[0] - c.at[0], s.at[1] - c.at[1]) - c.wide / 2;
      low = Math.max(low, mix(c.high, -3, smooth(d / c.climb - 0.01)));
    }
    return {
      ...s,
      along,
      low,
      n: [((b[1] - a[1]) / l) * side, ((a[0] - b[0]) / l) * side],
    };
  });
}

/** Metres outside the crease at a share of the height, foot 0 to crease 1 to top 2. */
const PROFILE: [number, number][] = [
  [0, -1],
  [0.5, -0.62],
  [0.82, -0.16],
  [1, 0],
  [1.12, 0.03],
  [1.3, 0.13],
  [1.62, 0.42],
  [1.86, 0.7],
  [1.965, 0.88],
  [2, 1],
];
function offset(s: Station, y: number) {
  const t =
    y < s.crease
      ? Math.max(y / s.crease, 0)
      : 1 + (y - s.crease) / (s.top - s.crease);
  for (let i = 1; i < PROFILE.length; i++) {
    const [a, b] = [PROFILE[i - 1], PROFILE[i]];
    if (t > b[0]) continue;
    const v = mix(a[1], b[1], (t - a[0]) / (b[0] - a[0]));
    return v < 0 ? v * s.foot : -v * s.rim;
  }
  return -s.rim;
}

/** A point of the shell, `out` metres in front of it. */
export const face = (s: Station, y: number, out = 0): Vec => {
  const d = offset(s, y) + out;
  return [s.at[0] + s.n[0] * d, y, s.at[1] + s.n[1] * d];
};

/** The station of a shell nearest to a point, and its neighbours in between. */
export function nearest(list: Station[], [x, z]: Point): Station {
  let best = list[0];
  let least = Number.POSITIVE_INFINITY;
  for (let i = 1; i < list.length; i++) {
    const [a, b] = [list[i - 1], list[i]];
    const [u, v] = [b.at[0] - a.at[0], b.at[1] - a.at[1]];
    const l = u * u + v * v || 1;
    const t = Math.min(
      Math.max(((x - a.at[0]) * u + (z - a.at[1]) * v) / l, 0),
      1,
    );
    const at: Point = [a.at[0] + u * t, a.at[1] + v * t];
    const d = Math.hypot(at[0] - x, at[1] - z);
    if (d >= least) continue;
    least = d;
    best = {
      at,
      n: [mix(a.n[0], b.n[0], t), mix(a.n[1], b.n[1], t)],
      top: mix(a.top, b.top, t),
      crease: mix(a.crease, b.crease, t),
      foot: mix(a.foot, b.foot, t),
      rim: mix(a.rim, b.rim, t),
      red: mix(a.red, b.red, t),
      along: mix(a.along, b.along, t),
      low: Math.max(a.low, b.low),
    };
  }
  return best;
}

/** The mesh over a block; `solid` metres below the top the wall behind ends. */
export function shell(skin: Skin, list: Station[], solid: number) {
  const levels = [0, 0.55, 0.82, 0.94, 1, 1.1, 1.3, 1.5, 1.68, 1.82, 1.94, 2];
  const rows = levels.map((t) =>
    list.map((s): Knot => {
      const full = t < 1 ? mix(-3, s.crease, t) : mix(s.crease, s.top, t - 1);
      const y = Math.max(full, s.low);
      return {
        at: face(s, y),
        skin: [s.along, y, y - (s.top - solid), s.red],
      };
    }),
  );
  // The edge turns inwards and down.
  for (const [back, down] of [
    [0.5, 0.02],
    [1.4, 0.35],
    [1.6, 1.5],
  ])
    rows.push(
      list.map((s): Knot => {
        const [x, , z] = face(s, s.top, -back);
        return {
          at: [x, s.top - down, z],
          skin: [s.along, s.top + back, -9, s.red],
        };
      }),
    );
  skin.sheet(rows);
}

const FRAME: Finish = metal("#c9c2b2", 0.3);
/** The steel that carries the mesh; `outer` leaves out walls between blocks. */
export function frame(
  m: Model,
  list: Station[],
  solid: number,
  outer: boolean,
) {
  const total = list[list.length - 1].along;
  const at = (u: number) => {
    let i = 1;
    while (i < list.length - 1 && list[i].along < u) i++;
    const [a, b] = [list[i - 1], list[i]];
    const t = (u - a.along) / (b.along - a.along || 1);
    return nearest(
      [a, b],
      [mix(a.at[0], b.at[0], t), mix(a.at[1], b.at[1], t)],
    );
  };
  const n = Math.round(total / 4.6);
  let last: Station | null = null;
  for (let i = 0; i <= n; i++) {
    const s = at((total * i) / n);
    if (outer && s.red < 0.02) {
      last = null;
      continue;
    }
    const low = s.top - solid - 0.4;
    const knots = [low, mix(low, s.top, 0.62), s.top - 0.7];
    m.bar(
      knots.map((y) => face(s, y, y > s.top - 1 ? -1 : -0.6)),
      0.15,
      FRAME,
      3,
    );
    if (last) {
      const [p, q] = i % 2 ? [last, s] : [s, last];
      m.bar(
        [
          face(p, p.top - solid - 0.3, -0.5),
          face(q, mix(q.top - solid, q.top, 0.72), -0.5),
        ],
        0.12,
        FRAME,
        3,
      );
      for (const k of [0.28, 0.62])
        m.bar(
          [
            face(last, mix(last.top - solid, last.top, k), -0.4),
            face(s, mix(s.top - solid, s.top, k), -0.4),
          ],
          0.1,
          FRAME,
          3,
        );
    }
    last = s;
  }
}
