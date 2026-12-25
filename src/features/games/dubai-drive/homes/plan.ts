// Right-angled ground plans. Nearly every house in the map has only square
// corners, so its plan becomes a grid of cells: cutting, joining and tracing
// cells cannot produce slivers or self-crossing outlines.

/** Turns plan coordinates into tile coordinates: u along the front, v out of it. */
export interface Frame {
  c: number;
  s: number;
}

export const toTile = (f: Frame, u: number, v: number): [number, number] => [
  u * f.c - v * f.s,
  v * f.c + u * f.s,
];

/** Direction all walls agree on best, as an angle within a quarter turn. */
export function axisOf(p: ArrayLike<number>) {
  const n = p.length / 2;
  let [x, y] = [0, 0];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const [dx, dz] = [p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]];
    const a = Math.atan2(dz, dx) * 4;
    const l = Math.hypot(dx, dz);
    x += Math.cos(a) * l;
    y += Math.sin(a) * l;
  }
  return Math.atan2(y, x) / 4;
}

/** Frame along the walls whose v axis looks towards the street. */
export function frameOf(p: ArrayLike<number>, street: number | null): Frame {
  let a = axisOf(p);
  // Outwards is v = (-sin a, cos a).
  const want = street ?? a + Math.PI / 2;
  a += Math.round((want - a - Math.PI / 2) / (Math.PI / 2)) * (Math.PI / 2);
  return { c: Math.cos(a), s: Math.sin(a) };
}

/** How far a corner may move for a wall to become straight, in metres. */
const SLACK = 0.45;

/**
 * The outline with exactly square corners in the coordinates of `f`, wound as
 * it came, or null when it is not that kind of outline.
 */
export function squared(p: ArrayLike<number>, f: Frame): number[] | null {
  const n = p.length / 2;
  const q: number[] = [];
  for (let i = 0; i < n; i++)
    q.push(
      p[i * 2] * f.c + p[i * 2 + 1] * f.s,
      p[i * 2 + 1] * f.c - p[i * 2] * f.s,
    );
  // Walls as lines: 0 runs along u and keeps v, 1 the other way round.
  const lines: { way: number; at: number; l: number; dir: number }[] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const [du, dv] = [q[j * 2] - q[i * 2], q[j * 2 + 1] - q[i * 2 + 1]];
    const way = Math.abs(du) >= Math.abs(dv) ? 0 : 1;
    const l = Math.abs(way ? dv : du);
    const off = Math.abs(way ? du : dv);
    if (l < 1e-6) continue;
    if (off > SLACK * 1.6 || off > l * 0.7) return null;
    const at = (q[i * 2 + 1 - way] + q[j * 2 + 1 - way]) / 2;
    lines.push({ way, at, l, dir: Math.sign(way ? dv : du) });
  }
  // Two walls in a row that run the same way are one wall with a small bend.
  for (let i = 0; i < lines.length && lines.length > 4; ) {
    const [a, b] = [lines[i], lines[(i + 1) % lines.length]];
    if (a.way !== b.way) {
      i++;
      continue;
    }
    if (a.dir !== b.dir || Math.abs(a.at - b.at) > SLACK) return null;
    a.at = (a.at * a.l + b.at * b.l) / (a.l + b.l);
    a.l += b.l;
    lines.splice((i + 1) % lines.length, 1);
    if (i >= lines.length) i = 0;
  }
  if (lines.length < 4 || lines.length % 2) return null;
  const out: number[] = [];
  for (let i = 0; i < lines.length; i++) {
    const [a, b] = [lines[(i + lines.length - 1) % lines.length], lines[i]];
    if (a.way === b.way) return null;
    out.push(a.way ? a.at : b.at, a.way ? b.at : a.at);
  }
  // Every wall must still run the way it did.
  for (let i = 0; i < lines.length; i++) {
    const j = (i + 1) % lines.length;
    const d = lines[i].way
      ? out[j * 2 + 1] - out[i * 2 + 1]
      : out[j * 2] - out[i * 2];
    if (d * lines[i].dir < 0.05) return null;
  }
  return out;
}

const within = (p: ArrayLike<number>, x: number, y: number) => {
  const n = p.length / 2;
  let hit = false;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [yi, yj] = [p[i * 2 + 1], p[j * 2 + 1]];
    if (
      yi > y !== yj > y &&
      x < ((p[j * 2] - p[i * 2]) * (y - yi)) / (yj - yi) + p[i * 2]
    )
      hit = !hit;
  }
  return hit;
};

/**
 * The part of an outline on one side of a line: where the first (`way` 0) or
 * second of its coordinates is at least `at`, or with `sign` -1 at most.
 */
export function half(p: number[], at: number, sign: number, way = 1) {
  const out: number[] = [];
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length;
    const [a, b] = [(p[i + way] - at) * sign, (p[j + way] - at) * sign];
    if (a >= 0) out.push(p[i], p[i + 1]);
    if (a * b >= 0) continue;
    const t = a / (a - b);
    const other = p[i + 1 - way] + (p[j + 1 - way] - p[i + 1 - way]) * t;
    out.push(way ? other : at, way ? at : other);
  }
  return out;
}

/** Sorted values without near doubles. */
function levels(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const out: number[] = [];
  for (const v of sorted)
    if (!out.length || v - out[out.length - 1] > 0.12) out.push(v);
  return out;
}

export interface Rect {
  u0: number;
  u1: number;
  v0: number;
  v1: number;
}

/** A piece of the edge of a set of cells; walls face away from the set. */
export interface Edge {
  /** 0 runs along u at a fixed v, 1 runs along v at a fixed u. */
  way: 0 | 1;
  at: number;
  /** Walked from `a` to `b` with the outside on the left. */
  a: number;
  b: number;
}

export class Grid {
  us: number[];
  vs: number[];
  /** Cells per row. */
  n: number;
  m: number;

  constructor(us: number[], vs: number[]) {
    this.us = levels(us);
    this.vs = levels(vs);
    this.n = this.us.length - 1;
    this.m = this.vs.length - 1;
  }

  /** Grid through all corners of the outlines and extra cuts. */
  static of(loops: number[][], us: number[] = [], vs: number[] = []) {
    // Corners come first, so that cuts next to a wall snap to the wall.
    const corners = [[] as number[], [] as number[]];
    for (const p of loops)
      for (let i = 0; i < p.length; i++) corners[i & 1].push(p[i]);
    const add = (base: number[], more: number[]) => [
      ...base,
      ...more.filter((v) => base.every((w) => Math.abs(v - w) > 0.3)),
    ];
    return new Grid(add(corners[0], us), add(corners[1], vs));
  }

  get size() {
    return this.n * this.m;
  }

  /** The cells inside outlines; every further outline is a hole. */
  fill(loops: number[][]) {
    const on = new Uint8Array(this.size);
    for (let j = 0; j < this.m; j++)
      for (let i = 0; i < this.n; i++) {
        const u = (this.us[i] + this.us[i + 1]) / 2;
        const v = (this.vs[j] + this.vs[j + 1]) / 2;
        let hit = 0;
        for (const p of loops) if (within(p, u, v)) hit ^= 1;
        on[j * this.n + i] = hit;
      }
    return on;
  }

  /** The cells whose middle lies in a rectangle. */
  rect(r: Rect) {
    const on = new Uint8Array(this.size);
    for (let j = 0; j < this.m; j++)
      for (let i = 0; i < this.n; i++) {
        const u = (this.us[i] + this.us[i + 1]) / 2;
        const v = (this.vs[j] + this.vs[j + 1]) / 2;
        if (u > r.u0 && u < r.u1 && v > r.v0 && v < r.v1)
          on[j * this.n + i] = 1;
      }
    return on;
  }

  area(on: Uint8Array) {
    let sum = 0;
    for (let j = 0; j < this.m; j++)
      for (let i = 0; i < this.n; i++)
        if (on[j * this.n + i])
          sum += (this.us[i + 1] - this.us[i]) * (this.vs[j + 1] - this.vs[j]);
    return sum;
  }

  at(on: Uint8Array, i: number, j: number) {
    return i >= 0 && j >= 0 && i < this.n && j < this.m
      ? on[j * this.n + i]
      : 0;
  }

  /** The rectangle around some cells, or null if there are none. */
  bounds(on: Uint8Array): Rect | null {
    let [i0, i1, j0, j1] = [1e9, -1, 1e9, -1];
    for (let j = 0; j < this.m; j++)
      for (let i = 0; i < this.n; i++)
        if (on[j * this.n + i]) {
          i0 = Math.min(i0, i);
          i1 = Math.max(i1, i);
          j0 = Math.min(j0, j);
          j1 = Math.max(j1, j);
        }
    if (i1 < 0) return null;
    return {
      u0: this.us[i0],
      u1: this.us[i1 + 1],
      v0: this.vs[j0],
      v1: this.vs[j1 + 1],
    };
  }

  /** The biggest rectangle of cells. */
  largest(on: Uint8Array): Rect | null {
    let best: Rect | null = null;
    let most = 0;
    for (let j0 = 0; j0 < this.m; j0++)
      for (let i0 = 0; i0 < this.n; i0++) {
        if (!on[j0 * this.n + i0]) continue;
        let i1 = this.n;
        for (let j1 = j0; j1 < this.m; j1++) {
          let i = i0;
          while (i < i1 && on[j1 * this.n + i]) i++;
          i1 = i;
          if (i1 === i0) break;
          const a =
            (this.us[i1] - this.us[i0]) * (this.vs[j1 + 1] - this.vs[j0]);
          if (a <= most) continue;
          most = a;
          best = {
            u0: this.us[i0],
            u1: this.us[i1],
            v0: this.vs[j0],
            v1: this.vs[j1 + 1],
          };
        }
      }
    return best;
  }

  /** Connected groups of cells, largest first. */
  groups(on: Uint8Array) {
    return this.regions(on)
      .map(({ cells }) => cells)
      .sort((a, b) => this.area(b) - this.area(a));
  }

  /** Connected cells of the same mark; cells marked 0 belong to none. */
  regions(marks: Uint8Array) {
    const { n, m, size } = this;
    const seen = new Uint8Array(size);
    const out: { mark: number; cells: Uint8Array }[] = [];
    const queue: number[] = [];
    for (let k = 0; k < size; k++) {
      const mark = marks[k];
      if (!mark || seen[k]) continue;
      const cells = new Uint8Array(size);
      const visit = (c: number) => {
        if (marks[c] !== mark || seen[c]) return;
        seen[c] = 1;
        queue.push(c);
      };
      visit(k);
      for (let c = queue.pop(); c !== undefined; c = queue.pop()) {
        cells[c] = 1;
        const i = c % n;
        if (i) visit(c - 1);
        if (i < n - 1) visit(c + 1);
        if (c >= n) visit(c - n);
        if (c < n * (m - 1)) visit(c + n);
      }
      out.push({ mark, cells });
    }
    return out;
  }

  /**
   * Outlines of a set of cells in the winding of the map: walls face left of
   * the way they are walked. The first is the outer one of the first group.
   */
  trace(on: Uint8Array): number[][] {
    const { n } = this;
    const w = n + 1;
    // Directed cell sides, by the corner they start from: at most two each.
    const next = new Int32Array(w * (this.m + 1) * 2).fill(-1);
    const starts: number[] = [];
    const put = (a: number, b: number) => {
      next[next[a * 2] < 0 ? a * 2 : a * 2 + 1] = b;
      starts.push(a);
    };
    for (let j = 0; j < this.m; j++)
      for (let i = 0; i < n; i++) {
        if (!on[j * n + i]) continue;
        const a = j * w + i;
        const d = a + w;
        // Clockwise with v up: the outside is on the left.
        if (!this.at(on, i, j - 1)) put(a + 1, a);
        if (!this.at(on, i - 1, j)) put(a, d);
        if (!this.at(on, i, j + 1)) put(d, d + 1);
        if (!this.at(on, i + 1, j)) put(d + 1, a + 1);
      }
    const loops: number[][] = [];
    const x = (k: number) => this.us[k % w];
    const y = (k: number) => this.vs[Math.floor(k / w)];
    for (const start of starts) {
      if (next[start * 2] < 0) continue;
      const path = [start];
      let at = start;
      let before = -1;
      do {
        let slot = at * 2;
        if (next[slot + 1] >= 0) {
          // Two cells meet at a corner only: turn so that they stay apart.
          const from = before < 0 ? at : before;
          const turn = (k: number) =>
            (x(at) - x(from)) * (y(k) - y(at)) -
            (y(at) - y(from)) * (x(k) - x(at));
          if (turn(next[slot + 1]) < turn(next[slot])) slot++;
        }
        const to = next[slot];
        if (slot % 2 === 0) next[slot] = next[slot + 1];
        next[at * 2 + 1] = -1;
        before = at;
        at = to;
        path.push(at);
      } while (at !== start && next[at * 2] >= 0);
      path.pop();
      const loop: number[] = [];
      const size = path.length;
      for (let i = 0; i < size; i++) {
        const a = path[(i + size - 1) % size];
        const b = path[(i + 1) % size];
        const [u, v] = [x(path[i]), y(path[i])];
        if ((x(a) === u && x(b) === u) || (y(a) === v && y(b) === v)) continue;
        loop.push(u, v);
      }
      if (loop.length >= 8) loops.push(loop);
    }
    // Outer outlines first: walked clockwise their area counts negative.
    const area = (p: number[]) => {
      let sum = 0;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
        sum += p[j] * p[i + 1] - p[i] * p[j + 1];
      return sum / 2;
    };
    return loops.sort((a, b) => area(a) - area(b));
  }

  /**
   * Straight pieces of the border between cells, each as long as `kind` gives
   * the same answer. It gets the cell inside and the one outside, or -1.
   */
  edges<T>(
    on: Uint8Array,
    kind: (inside: number, outside: number) => T | null,
    same: (a: T, b: T) => boolean = (a, b) => a === b,
  ): (Edge & { kind: T })[] {
    const out: (Edge & { kind: T })[] = [];
    const cell = (i: number, j: number) =>
      i >= 0 && j >= 0 && i < this.n && j < this.m ? j * this.n + i : -1;
    const walk = (
      way: 0 | 1,
      side: -1 | 1,
      count: number,
      marks: number[],
      at: number,
      inner: (k: number) => number,
      outer: (k: number) => number,
    ) => {
      let run: { from: number; kind: T } | null = null;
      const close = (k: number) => {
        if (!run) return;
        // Outside on the left: along u a wall that faces +v is walked with u.
        const forward = way === 0 ? side > 0 : side < 0;
        const [a, b] = [marks[run.from], marks[k]];
        out.push({
          way,
          at,
          a: forward ? a : b,
          b: forward ? b : a,
          kind: run.kind,
        });
        run = null;
      };
      for (let k = 0; k < count; k++) {
        const a = inner(k);
        const kd = a >= 0 && on[a] ? kind(a, outer(k)) : null;
        if (run && (kd === null || !same((run as { kind: T }).kind, kd)))
          close(k);
        if (!run && kd !== null) run = { from: k, kind: kd };
      }
      close(count);
    };
    for (let j = 0; j <= this.m; j++) {
      walk(
        0,
        1,
        this.n,
        this.us,
        this.vs[j],
        (i) => cell(i, j - 1),
        (i) => cell(i, j),
      );
      walk(
        0,
        -1,
        this.n,
        this.us,
        this.vs[j],
        (i) => cell(i, j),
        (i) => cell(i, j - 1),
      );
    }
    for (let i = 0; i <= this.n; i++) {
      walk(
        1,
        1,
        this.m,
        this.vs,
        this.us[i],
        (j) => cell(i - 1, j),
        (j) => cell(i, j),
      );
      walk(
        1,
        -1,
        this.m,
        this.vs,
        this.us[i],
        (j) => cell(i, j),
        (j) => cell(i - 1, j),
      );
    }
    return out;
  }
}
