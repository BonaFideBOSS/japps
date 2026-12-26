// Outlines of the parts of a described tower: corners, sides, and how the fields
// of a side divide it. The outside lies on the left of the way round, so every
// side runs from left to right for somebody who looks at it.
import type { P2, Part, Placed, Sides, Tower } from "./words";

export interface Side {
  /** Names it answers to, the most exact first. */
  names: string[];
  /** Number of its first corner and of its walls. */
  from: number;
  count: number;
  /** Metres from its left end to each of its corners. */
  at: number[];
  length: number;
  curved: boolean;
}

export interface Ring {
  p: P2[];
  /** Outward direction of the wall that begins at each corner. */
  f: P2[];
  /** The same at the corner: moved along it, both walls still meet. */
  m: P2[];
  sides: Side[];
}

type Edge = { names: string[]; p: P2[] };
const { PI, abs, atan2, ceil, cos, hypot, max, min, sin, sqrt } = Math;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Steps that keep a curve of radius r within 6 cm. */
const steps = (r: number, angle: number) =>
  max(ceil(abs(angle) / (2 * Math.acos(1 - 0.06 / max(r, 0.4)))), 2);

/** Points on a circle from one angle to another; 0 lies behind the tower. */
function circle(rx: number, rz: number, from: number, to: number, n: number) {
  return Array.from({ length: n + 1 }, (_, i): P2 => {
    const t = lerp(from, to, i / n);
    return [-rx * sin(t), -rz * cos(t)];
  });
}

/** Rounds or cuts the corner between two edges. */
function corner(a: Edge, b: Edge, size: number, round: boolean): Edge | null {
  const c = a.p[a.p.length - 1];
  const [p, q] = [a.p[a.p.length - 2], b.p[1]];
  const [la, lb] = [
    hypot(c[0] - p[0], c[1] - p[1]),
    hypot(q[0] - c[0], q[1] - c[1]),
  ];
  const [ax, az] = [(c[0] - p[0]) / la, (c[1] - p[1]) / la];
  const [bx, bz] = [(q[0] - c[0]) / lb, (q[1] - c[1]) / lb];
  // Turning to the right is an outer corner.
  const turn = atan2(ax * bz - az * bx, ax * bx + az * bz);
  if (turn > -0.2) return null;
  const t = round
    ? min(size * Math.tan(-turn / 2), la * 0.49, lb * 0.49)
    : size;
  const start: P2 = [c[0] - ax * t, c[1] - az * t];
  const end: P2 = [c[0] + bx * t, c[1] + bz * t];
  a.p[a.p.length - 1] = start;
  b.p[0] = end;
  const names = ["corners", "all"];
  if (!round) return { names, p: [start, end] };
  const r = t / Math.tan(-turn / 2);
  const [mx, mz] = [start[0] + az * r, start[1] - ax * r];
  const n = steps(r, turn);
  const between = Array.from({ length: n - 1 }, (_, i): P2 => {
    // The way out of the wall turns with it, from one side to the next.
    const k = ((i + 1) / n) * -turn;
    const [u, v] = [sin(-turn - k) / sin(-turn), sin(k) / sin(-turn)];
    return [mx - (az * u + bz * v) * r, mz + (ax * u + bx * v) * r];
  });
  return { names, p: [start, ...between, end] };
}

/** A side that swells out by `d` metres in the middle. */
function bowed(edge: Edge, d: number): Edge {
  const [a, b] = edge.p;
  const long = hypot(b[0] - a[0], b[1] - a[1]);
  const [tx, tz] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  const r = (long * long) / 4 / 2 / abs(d) + abs(d) / 2;
  const half = 2 * Math.atan((2 * abs(d)) / long);
  const n = max(steps(r, half * 2), 6);
  return {
    names: edge.names,
    p: Array.from({ length: n + 1 }, (_, i): P2 => {
      const w = lerp(-half, half, i / n);
      const u = long / 2 + r * sin(w);
      const h = Math.sign(d) * (r * cos(w) - r + abs(d));
      return [a[0] + tx * u - tz * h, a[1] + tz * u + tx * h];
    }),
  };
}

const NAMES = ["front", "right", "back", "left"];
/** Names of a side that looks in a direction. */
function facing([x, z]: P2) {
  const k = Math.round(atan2(x, z) / (PI / 2)) & 3;
  return [NAMES[k], k % 2 ? "ends" : "long", "all"];
}

const areaOf = (p: P2[]) =>
  p.reduce((sum, [x, z], i) => {
    const [u, v] = p[(i + 1) % p.length];
    return sum + x * v - u * z;
  }, 0) / 2;

/** Edges of any outline; short walls with gentle bends make one curved side. */
function edgesOf(points: P2[]): Edge[] {
  let p = areaOf(points) > 0 ? [...points].reverse() : [...points];
  p = p.filter(([x, z], i) => {
    const [u, v] = p[(i + p.length - 1) % p.length];
    return hypot(x - u, z - v) > 0.15;
  });
  // Corners in the middle of a straight wall say nothing.
  p = p.filter((b, i) => {
    const [a, c] = [p[(i + p.length - 1) % p.length], p[(i + 1) % p.length]];
    const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    return abs(cross) > 0.02 * far(a, b) * far(b, c);
  });
  const n = p.length;
  const way = (i: number) => {
    const [a, b] = [p[i % n], p[(i + 1) % n]];
    const l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { x: (b[0] - a[0]) / l, z: (b[1] - a[1]) / l, l };
  };
  const joined = (i: number) => {
    const [a, b] = [way((i + n - 1) % n), way(i)];
    const bend = a.x * b.x + a.z * b.z;
    return bend > 0.86 && a.l < 16 && b.l < 16;
  };
  let first = p.findIndex((_, i) => !joined(i));
  if (first < 0) first = 0;
  const out: Edge[] = [];
  for (let k = 0; k < n; k++) {
    const i = (first + k) % n;
    if (!k || !joined(i)) out.push({ names: [], p: [p[i]] });
    out[out.length - 1].p.push(p[(i + 1) % n]);
  }
  // Numbered from the longest side that looks to the front.
  const front = (e: Edge) => {
    const [a, b] = [e.p[0], e.p[e.p.length - 1]];
    const l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return (b[0] - a[0]) / l > 0.7 ? l : 0;
  };
  const start = out.reduce((k, e, i) => (front(e) > front(out[k]) ? i : k), 0);
  return out.map((_, k) => {
    const e = out[(start + k) % out.length];
    const [a, b] = [e.p[0], e.p[e.p.length - 1]];
    const names = facing([-(b[1] - a[1]), b[0] - a[0]]);
    const bend = e.p.length > 2 ? ["corners"] : [];
    return { names: [String(k + 1), ...bend, ...names], p: e.p };
  });
}

function edges(part: Part, map: P2[]): Edge[] {
  const { plan } = part;
  if (Array.isArray(plan)) return corners(part, plan);
  if (typeof plan === "number" || "oval" in plan) {
    const [w, d] = typeof plan === "number" ? [plan, plan] : plan.oval;
    const n = steps(max(w, d) / 2, PI * 2);
    return [
      {
        names: ["around", "all"],
        p: circle(w / 2, d / 2, 0, PI * 2, ceil(n / 4) * 4),
      },
    ];
  }
  if ("gear" in plan) {
    const [out, inner, teeth, share] = plan.gear;
    const each = (PI * 2) / teeth;
    return Array.from({ length: teeth }, (_, k) => {
      const [a, b, c] = [k * each, (k + share) * each, (k + 1) * each];
      // Many storeys of them: a few long walls do for each curve.
      const front = circle(out, out, a, b, max(ceil((b - a) / 0.25), 3));
      const back = circle(inner, inner, b, c, 2);
      const [next] = circle(out, out, c, c, 1);
      return [
        { names: ["tooth", "all"], p: front },
        { names: ["flank", "all"], p: [front[front.length - 1], back[0]] },
        { names: ["valley", "all"], p: back },
        { names: ["flank", "all"], p: [back[back.length - 1], next] },
      ];
    }).flat();
  }
  if ("arc" in plan) {
    const [inner, outer, degrees] = plan.arc;
    const half = (degrees * PI) / 360;
    const mid = (inner + outer) / 2;
    const curve = (r: number, a: number, b: number) => {
      const n = steps(r, b - a);
      return Array.from({ length: n + 1 }, (_, i): P2 => {
        const w = lerp(a, b, i / n);
        return [r * sin(w), r * cos(w) - mid];
      });
    };
    const front = curve(outer, -half, half);
    const back = curve(inner, half, -half);
    return [
      { names: ["front", "long", "all"], p: front },
      {
        names: ["right", "ends", "all"],
        p: [front[front.length - 1], back[0]],
      },
      { names: ["back", "long", "all"], p: back },
      { names: ["left", "ends", "all"], p: [back[back.length - 1], front[0]] },
    ];
  }
  if ("points" in plan) return edgesOf(plan.points);
  return edgesOf(plan.map ? wider(map, plan.map) : map);
}

/** Edges of a rectangle, with a notch at any of its corners. */
function corners({ notch }: Part, [w, d]: P2): Edge[] {
  const cuts = Array.isArray(notch)
    ? { fl: notch, fr: notch, br: notch, bl: notch }
    : (notch ?? {});
  const out: Edge[] = [];
  const signs: [keyof typeof cuts, number, number][] = [
    ["fl", -1, 1],
    ["fr", 1, 1],
    ["br", 1, -1],
    ["bl", -1, -1],
  ];
  const at = signs.map(([key, sx, sz]) => {
    const c: P2 = [(sx * w) / 2, (sz * d) / 2];
    const cut = cuts[key];
    if (!cut) return [c];
    const [a, b] = cut;
    const across: P2 = [c[0] - sx * a, c[1]];
    const along: P2 = [c[0], c[1] - sz * b];
    const deep: P2 = [c[0] - sx * a, c[1] - sz * b];
    // From left to right: over the front corners first along the front.
    return sx === sz ? [across, deep, along] : [along, deep, across];
  });
  for (let k = 0; k < 4; k++) {
    const next = at[(k + 1) % 4];
    const names = [NAMES[k], k % 2 ? "ends" : "long", "all"];
    out.push({ names, p: [at[k][at[k].length - 1], next[0]] });
    for (let i = 1; i < next.length; i++) {
      const [a, b] = [next[i - 1], next[i]];
      const way = facing([-(b[1] - a[1]), b[0] - a[0]]);
      out.push({ names: ["notch", ...way], p: [a, b] });
    }
  }
  return out;
}

/** An outline moved outwards by `d` metres. */
export function wider(p: P2[], d: number): P2[] {
  const n = p.length;
  const side = areaOf(p) > 0 ? -1 : 1;
  return p.map(([x, z], i): P2 => {
    const [a, c] = [p[(i + n - 1) % n], p[(i + 1) % n]];
    const [la, lc] = [
      hypot(x - a[0], z - a[1]) || 1,
      hypot(c[0] - x, c[1] - z) || 1,
    ];
    const u: P2 = [-(z - a[1]) / la, (x - a[0]) / la];
    const v: P2 = [-(c[1] - z) / lc, (c[0] - x) / lc];
    const k = (side * d) / max(1 + u[0] * v[0] + u[1] * v[1], 0.4);
    return [x + (u[0] + v[0]) * k, z + (u[1] + v[1]) * k];
  });
}

/** The outline of a part around its own middle. */
export function ringOf(part: Part, map: P2[] = []): Ring {
  let list = edges(part, map);
  const { round = 0, cut = 0, bow } = part;
  if (bow)
    list = list.map((e) => {
      const d = e.names.map((name) => bow[name]).find((v) => v !== undefined);
      return d && e.p.length === 2 ? bowed(e, d) : e;
    });
  if (round || cut) {
    const out: Edge[] = [];
    list.forEach((e, i) => {
      out.push(e);
      const bend = corner(
        e,
        list[(i + 1) % list.length],
        round || cut,
        !!round,
      );
      if (bend) out.push(bend);
    });
    list = out;
  }
  const ring: Ring = { p: [], f: [], m: [], sides: [] };
  for (const { names, p } of list) {
    const at = [0];
    for (let i = 1; i < p.length; i++)
      at.push(at[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    ring.sides.push({
      names,
      from: ring.p.length,
      count: p.length - 1,
      at,
      length: at[at.length - 1],
      curved: p.length > 2,
    });
    ring.p.push(...p.slice(0, -1));
  }
  const n = ring.p.length;
  for (let i = 0; i < n; i++) {
    const [a, b] = [ring.p[i], ring.p[(i + 1) % n]];
    const l = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    ring.f.push([-(b[1] - a[1]) / l, (b[0] - a[0]) / l]);
  }
  for (let i = 0; i < n; i++) {
    const [u, v] = [ring.f[(i + n - 1) % n], ring.f[i]];
    const k = 1 / max(1 + u[0] * v[0] + u[1] * v[1], 0.4);
    ring.m.push([(u[0] + v[0]) * k, (u[1] + v[1]) * k]);
  }
  return ring;
}

/** A place on a side: u metres from its left end, and the way out there. */
export interface Spot {
  u: number;
  p: P2;
  /** Moved along it by d, neighbouring walls still meet. */
  m: P2;
  /** For the light: turns smoothly on curves. */
  n: P2;
}

/** The corners of a side between two places on it, with both of them. */
export function spots(ring: Ring, side: Side, a: number, b: number): Spot[] {
  const n = ring.p.length;
  const point = (k: number) => ring.p[(side.from + k) % n];
  const wall = (k: number) => ring.f[(side.from + k) % n];
  const bent = (k: number): P2 => {
    if (!side.curved || k <= 0 || k >= side.count)
      return wall(min(max(k, 0), side.count - 1));
    const [u, v] = [wall(k - 1), wall(k)];
    const l = hypot(u[0] + v[0], u[1] + v[1]) || 1;
    return [(u[0] + v[0]) / l, (u[1] + v[1]) / l];
  };
  const at = (u: number): Spot => {
    let k = 0;
    while (k < side.count - 1 && side.at[k + 1] < u - 1e-6) k++;
    const t = (u - side.at[k]) / (side.at[k + 1] - side.at[k] || 1);
    const [p, q] = [point(k), point(k + 1)];
    const [v, w] = [bent(k), bent(k + 1)];
    const nx = lerp(v[0], w[0], t);
    const nz = lerp(v[1], w[1], t);
    const l = hypot(nx, nz) || 1;
    return {
      u,
      p: [lerp(p[0], q[0], t), lerp(p[1], q[1], t)],
      m: side.curved ? [nx / l, nz / l] : wall(k),
      n: side.curved ? [nx / l, nz / l] : wall(k),
    };
  };
  const out = [at(a)];
  for (let k = 1; k < side.count; k++) {
    const u = side.at[k];
    if (u <= a + 0.02 || u >= b - 0.02) continue;
    const i = (side.from + k) % n;
    out.push({ u, p: ring.p[i], m: ring.m[i], n: bent(k) });
  }
  out.push(at(b));
  return out;
}

export interface Field {
  skin: string;
  a: number;
  b: number;
}

const WORD =
  /(\*|\d+)x\(|\)|([a-zA-Z][\w-]*)(?::([\d.]+))?(?:\*([\d.]+))?|\S+/g;
interface Piece {
  skin: string;
  wide: number;
  share: number;
}
type Group = { times: number; list: (Piece | Group)[] };

/** Reads the fields of a side: "g:4 *x(w:3 b:2) wall g:4". */
export function readFields(text: string): Group {
  const root: Group = { times: 1, list: [] };
  const open = [root];
  for (const [word, times, skin, wide, share] of text.matchAll(WORD)) {
    const here = open[open.length - 1];
    if (times) {
      const group: Group = {
        times: times === "*" ? 0 : Number(times),
        list: [],
      };
      here.list.push(group);
      open.push(group);
    } else if (word === ")") {
      if (open.length < 2) throw new Error(`a bracket too many in "${text}"`);
      open.pop();
    } else if (skin)
      here.list.push({
        skin,
        wide: wide ? Number(wide) : 0,
        share: wide ? 0 : Number(share ?? 1),
      });
    else throw new Error(`cannot read "${word}" in "${text}"`);
  }
  if (open.length > 1) throw new Error(`a bracket is open in "${text}"`);
  return root;
}

/** Lays the fields of a side out over its length. */
export function fieldsOn(text: string, length: number): Field[] {
  const root = readFields(text);
  const sum = (g: Group): number =>
    g.list.reduce(
      (s, v) => s + ("list" in v ? sum(v) * (v.times || 1) : v.wide),
      0,
    );
  // Groups that fill the side repeat as often as they fit in.
  const fill = (g: Group, spare: number): Piece[] => {
    const loose = g.list.filter((v) => "list" in v && !v.times).length || 1;
    return g.list.flatMap((v) => {
      if (!("list" in v)) return [v];
      const one = sum(v);
      const times =
        v.times || max(Math.round((spare + one * loose) / loose / one), 1);
      const pieces = fill(v, 0);
      return Array.from({ length: times }, () => pieces).flat();
    });
  };
  const pieces = fill(root, length - sum(root));
  const fixed = pieces.reduce((s, v) => s + v.wide, 0);
  const shares = pieces.reduce((s, v) => s + v.share, 0);
  const left = max(length - fixed, 0);
  const scale = shares && fixed <= length ? 1 : length / (fixed || 1);
  const out: Field[] = [];
  let a = 0;
  for (const { skin, wide, share } of pieces) {
    const w = share ? (left * share) / shares : wide * scale;
    if (w < 0.02) continue;
    out.push({ skin, a, b: a + w });
    a += w;
  }
  if (out.length) out[out.length - 1].b = length;
  return out;
}

/** What a description says about a side. */
export function pick(sides: Sides, side: Side): string | undefined {
  if (typeof sides === "string") return sides;
  for (const name of side.names) if (sides[name]) return sides[name];
  return undefined;
}

/** Height in metres of the floor above `k` storeys, and that of one storey there. */
export function levelsOf({ floors }: Pick<Tower, "floors">) {
  const at = (k: number) => {
    let [y, left] = [0, k];
    for (const [count, height] of floors) {
      const n = min(left, count);
      y += n * height;
      left -= n;
      if (left <= 0) return y;
    }
    return y + left * floors[floors.length - 1][1];
  };
  /** Storeys at which the height of a storey changes. */
  const turns: number[] = [];
  let sum = 0;
  for (const [count] of floors) {
    sum += count;
    turns.push(sum);
  }
  const storey = (k: number) => {
    let n = 0;
    for (const [count, height] of floors) {
      n += count;
      if (k < n - 1e-6) return height;
    }
    return floors[floors.length - 1][1];
  };
  return { at, storey, turns, total: at(sum), count: sum };
}

/** From the axes of a tower to those of its tile. */
export function axes({ x, z, front }: Pick<Placed, "x" | "z" | "front">) {
  const [s, c] = [sin((front * PI) / 180), cos((front * PI) / 180)];
  return {
    /** Out of the front, and to the right of somebody who looks at it. */
    out: [s, -c] as P2,
    right: [-c, -s] as P2,
    at: ([u, w]: P2): P2 => [x - c * u + s * w, z - s * u - c * w],
    from: ([u, w]: P2): P2 => [
      -c * (u - x) - s * (w - z),
      s * (u - x) - c * (w - z),
    ],
  };
}

export const degrees = (a: number) => (a * PI) / 180;
export const far = (a: P2, b: P2) =>
  sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2);
