// Sloping roofs over any simple outline. The walls move inwards at one speed,
// as if the roof were flooded from its eaves: where two of them meet runs a
// ridge, a hip or a valley. Every wall gets exactly one flat slope.

/** One slope, or what closes the roof where there is none. */
export interface Face {
  /** Wall below the slope, counted from the first point, or DECK or STEP. */
  edge: number;
  /** x, y and height, walked with the outside on the left as the outline. */
  p: number[];
  /** Direction of the wall, with the outside on the left. */
  way: [number, number];
}
/** The flat top left over when the roof was cut off. */
export const DECK = -1;
/** An upright end of a slope that has passed the end of an upright wall. */
export const STEP = -2;

interface Corner {
  /** Walls before and after the corner. */
  a: number;
  b: number;
  x: number;
  y: number;
  /** When it started from there, and how it moves. */
  t: number;
  vx: number;
  vy: number;
}

interface Wall {
  /** Along the wall, and into the house. */
  dx: number;
  dy: number;
  nx: number;
  ny: number;
  c: number;
  /** 1 for a slope, 0 for a gable that stays upright. */
  w: number;
}

const EPS = 1e-6;

/**
 * Slopes over an outline that is walked with the outside on its left. `still`
 * tells walls that stay upright, `top` the height where the roof is cut off,
 * both with slopes of 45 degrees: the caller scales the heights. Returns null
 * when the outline defeats it.
 */
export function slopes(
  outline: number[],
  still: (edge: number) => boolean = () => false,
  top = Infinity,
): Face[] | null {
  for (let attempt = 0; attempt < 3; attempt++) {
    const faces = flood(outline, still, top, attempt);
    if (faces) return faces;
  }
  return null;
}

function flood(
  outline: number[],
  still: (edge: number) => boolean,
  top: number,
  attempt: number,
): Face[] | null {
  const n = outline.length / 2;
  if (n < 3) return null;
  const walls: Wall[] = [];
  let whole = 0;
  let size = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const [ax, ay] = [outline[i * 2], outline[i * 2 + 1]];
    const [bx, by] = [outline[j * 2], outline[j * 2 + 1]];
    const l = Math.hypot(bx - ax, by - ay);
    if (l < 1e-4) return null;
    const [dx, dy] = [(bx - ax) / l, (by - ay) / l];
    // The house lies right of the wall. A few millimetres of play keep equal
    // wings from meeting at the very same moment.
    const play = 0.002 * (((i * 7 + attempt * 3) % 11) / 11) * (attempt + 1);
    walls.push({
      dx,
      dy,
      nx: dy,
      ny: -dx,
      c: ax * dy - ay * dx + play,
      w: still(i) ? 0 : 1,
    });
    whole += ax * by - bx * ay;
    size = Math.max(size, l);
  }
  whole = -whole / 2;
  if (whole < 0.5) return null;

  const at = (v: Corner, t: number): [number, number] => [
    v.x + v.vx * (t - v.t),
    v.y + v.vy * (t - v.t),
  ];
  const corner = (
    a: number,
    b: number,
    x: number,
    y: number,
    t: number,
  ): Corner => {
    const [p, q] = [walls[a], walls[b]];
    const det = p.nx * q.ny - p.ny * q.nx;
    if (Math.abs(det) > 1e-5)
      return {
        a,
        b,
        x,
        y,
        t,
        vx: (p.w * q.ny - q.w * p.ny) / det,
        vy: (q.w * p.nx - p.w * q.nx) / det,
      };
    // Two walls in one line: the seam between their slopes runs straight up.
    if (p.nx * q.nx + p.ny * q.ny < 0) return { a, b, x, y, t, vx: 0, vy: 0 };
    return { a, b, x, y, t, vx: p.nx * p.w, vy: p.ny * p.w };
  };
  /** Where the steps begin: the first is wall `n`. */
  const steps: { x: number; y: number; t: number }[] = [];
  /**
   * The corner of two walls. Where a slope leaves an upright wall in the same
   * line behind, a step grows between them: one more upright wall, across.
   */
  const join = (a: number, b: number, x: number, y: number, t: number) => {
    const [p, q] = [walls[a], walls[b]];
    const bend = Math.abs(p.nx * q.ny - p.ny * q.nx);
    if (p.w === q.w || bend > 0.2 || p.nx * q.nx + p.ny * q.ny < 0)
      return [corner(a, b, x, y, t)];
    const [dx, dy] = p.w ? [-p.nx, -p.ny] : [q.nx, q.ny];
    const [nx, ny] = [dy, -dx];
    walls.push({ dx, dy, nx, ny, c: x * nx + y * ny, w: 0 });
    ridge.push([]);
    steps.push({ x, y, t });
    const k = walls.length - 1;
    return [corner(a, k, x, y, t), corner(k, b, x, y, t)];
  };
  /** Points of the slope above each wall. */
  const ridge: number[][] = Array.from({ length: n }, () => []);
  const nodes: number[] = [];
  const node = (x: number, y: number, h: number) => {
    for (let i = 0; i < nodes.length; i += 3)
      if (
        Math.abs(nodes[i] - x) < 0.02 &&
        Math.abs(nodes[i + 1] - y) < 0.02 &&
        Math.abs(nodes[i + 2] - h) < 0.02
      )
        return i / 3;
    nodes.push(x, y, h);
    return nodes.length / 3 - 1;
  };
  const line = (
    p: [number, number],
    h: number,
    q: [number, number],
    k: number,
    ...edges: number[]
  ) => {
    const [a, b] = [node(p[0], p[1], h), node(q[0], q[1], k)];
    if (a === b) return;
    for (const e of edges) {
      // A way there and back again encloses nothing.
      const r = ridge[e];
      let i = r.length - 2;
      while (
        i >= 0 &&
        (r[i] === a ? r[i + 1] !== b : r[i] !== b || r[i + 1] !== a)
      )
        i -= 2;
      if (i < 0) r.push(a, b);
      else r.splice(i, 2);
    }
  };
  const end = (v: Corner, t: number) => {
    const p = at(v, t);
    line([v.x, v.y], v.t, p, t, v.a, v.b);
    return p;
  };

  // The first corners sit where neighbouring walls cross.
  const first: Corner[] = [];
  const foot: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i + n - 1) % n;
    const [p, q] = [walls[a], walls[i]];
    const det = p.nx * q.ny - p.ny * q.nx;
    let [x, y] = [outline[i * 2], outline[i * 2 + 1]];
    if (Math.abs(det) > 0.03) {
      x = (p.c * q.ny - q.c * p.ny) / det;
      y = (q.c * p.nx - p.c * q.nx) / det;
    }
    foot.push([x, y]);
    first.push(...join(a, i, x, y, 0));
  }
  const decks: { p: number[]; h: number }[] = [];
  /** Closes what is left of a ring with a flat top. */
  const cover = (ring: Corner[], h: number) => {
    const p: number[] = [];
    ring.forEach((v, i) => {
      const [a, b] = [end(v, h), at(ring[(i + 1) % ring.length], h)];
      line(a, h, b, h, v.b);
      p.push(...a);
    });
    decks.push({ p, h });
  };
  const queue: { ring: Corner[]; t: number }[] = [{ ring: first, t: 0 }];
  let turns = 0;
  while (queue.length) {
    const { ring, t: now } = queue.pop() as { ring: Corner[]; t: number };
    if (++turns > n * 12 + 40) return null;
    // --- walls that have met face to face form a ridge
    let k = -1;
    for (let i = 0; i < ring.length; i++) {
      const [p, q] = [walls[ring[i].a], walls[ring[i].b]];
      if (p.nx * q.nx + p.ny * q.ny < -1 + 1e-6) k = i;
    }
    if (ring.length < 3) {
      if (ring.length === 2) {
        const [v, u] = ring;
        line(end(v, now), now, end(u, now), now, v.a, v.b);
      }
      continue;
    }
    // Between upright walls nothing slopes any more.
    if (ring.every((v) => !walls[v.b].w)) {
      cover(ring, now);
      continue;
    }
    if (k >= 0) {
      const m = ring.length;
      const v = ring[k];
      const [before, after] = [ring[(k + m - 1) % m], ring[(k + 1) % m]];
      const [p, a, b] = [at(v, now), at(before, now), at(after, now)];
      // `a` ends the wall before the corner, `b` the one after it.
      const [da, db] = [
        Math.hypot(a[0] - p[0], a[1] - p[1]),
        Math.hypot(b[0] - p[0], b[1] - p[1]),
      ];
      const w = walls[v.a];
      const ahead =
        ((a[0] - p[0]) * w.dx + (a[1] - p[1]) * w.dy) *
        ((b[0] - p[0]) * w.dx + (b[1] - p[1]) * w.dy);
      if (da > 0.02 && db > 0.02 && ahead < 0) return null;
      const near = da < db ? a : b;
      line(p, now, near, now, v.a, v.b);
      let rest: Corner[];
      const [x, y] = near;
      if (Math.abs(da - db) < 0.01) {
        // Both end here, against the wall that closed the gable.
        line(end(before, now), now, near, now, before.a, before.b);
        line(end(after, now), now, near, now, after.a, after.b);
        if (m <= 3) continue;
        const c = join(before.a, after.b, x, y, now);
        rest = around(ring, [before, v, after], c);
      } else if (da < db) {
        end(before, now);
        rest = around(ring, [before, v], join(before.a, v.b, x, y, now));
      } else {
        end(after, now);
        rest = around(ring, [v, after], join(v.a, after.b, x, y, now));
      }
      queue.push({ ring: rest, t: now });
      continue;
    }
    // --- the next thing that happens
    let next = Infinity;
    let what: { i: number; e: number } | null = null;
    const m = ring.length;
    for (let i = 0; i < m; i++) {
      const [v, u] = [ring[i], ring[(i + 1) % m]];
      const w = walls[v.b];
      const [p, q] = [at(v, now), at(u, now)];
      const l = (q[0] - p[0]) * w.dx + (q[1] - p[1]) * w.dy;
      const r = (u.vx - v.vx) * w.dx + (u.vy - v.vy) * w.dy;
      if (l < EPS && r <= EPS) {
        if (next > now) {
          next = now;
          what = { i, e: -1 };
        }
      } else if (r < -EPS) {
        const t = now + Math.max(l, 0) / -r;
        if (t < next) {
          next = t;
          what = { i, e: -1 };
        }
      }
    }
    for (let i = 0; i < m; i++) {
      const v = ring[i];
      const [p, q] = [walls[v.a], walls[v.b]];
      // Only corners that point into the house can cut it in two.
      if (p.dx * q.dy - p.dy * q.dx < 1e-6) continue;
      const [x, y] = at(v, now);
      for (let k = 0; k < m; k++) {
        const c = ring[k];
        const d = ring[(k + 1) % m];
        if (c === v || d === v) continue;
        const w = walls[c.b];
        const gap = w.nx * x + w.ny * y - w.c - w.w * now;
        const rate = w.nx * v.vx + w.ny * v.vy - w.w;
        if (rate > -EPS || gap < -0.01) continue;
        const t = now + Math.max(gap, 0) / -rate;
        if (t >= next - 1e-7) continue;
        const [hx, hy] = at(v, t);
        const [cx, cy] = at(c, t);
        const [ex, ey] = at(d, t);
        const s = (hx - cx) * w.dx + (hy - cy) * w.dy;
        const l = (ex - cx) * w.dx + (ey - cy) * w.dy;
        if (s < -1e-4 || s > l + 1e-4) continue;
        next = t;
        what = { i, e: k };
      }
    }
    if (!what || next > size * 2 + 50) {
      if (top === Infinity) return null;
      next = Infinity;
    }
    if (next >= top) {
      cover(ring, top);
      continue;
    }
    if (!what) return null;
    if (what.e < 0) {
      // A wall has shrunk to nothing.
      const [v, u] = [ring[what.i], ring[(what.i + 1) % m]];
      const p = end(v, next);
      const q = end(u, next);
      const [x, y] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05) return null;
      line(p, next, [x, y], next, v.a, v.b);
      line(q, next, [x, y], next, u.a, u.b);
      if (m === 3) {
        // A pyramid: the third corner comes along.
        const o = ring[(what.i + 2) % m];
        line(end(o, next), next, [x, y], next, o.a, o.b);
        continue;
      }
      queue.push({
        ring: around(ring, [v, u], join(v.a, u.b, x, y, next)),
        t: next,
      });
      continue;
    }
    // A corner has reached the wall across: two roofs from here on.
    const v = ring[what.i];
    const [x, y] = end(v, next);
    const e = ring[what.e].b;
    const left: Corner[] = join(e, v.b, x, y, next);
    for (let k = (what.i + 1) % m; ; k = (k + 1) % m) {
      left.push(ring[k]);
      if (k === what.e) break;
    }
    const right: Corner[] = join(v.a, e, x, y, next);
    for (let k = (what.e + 1) % m; k !== what.i; k = (k + 1) % m)
      right.push(ring[k]);
    queue.push({ ring: left, t: next }, { ring: right, t: next });
  }

  // --- from ridges and hips to faces
  const faces: Face[] = [];
  let covered = 0;
  for (let e = 0; e < walls.length; e++) {
    const w = walls[e];
    const step = steps[e - n];
    const a = step ? node(step.x, step.y, step.t) : node(...foot[e], 0);
    const b = step ? a : node(...foot[(e + 1) % n], 0);
    if (step && !ridge[e].length) continue;
    const line = trace(ridge[e], b, a);
    if (!line) return null;
    const p: number[] = [];
    for (const k of step ? line.slice(1) : [a, ...line.slice(0, -1)])
      p.push(nodes[k * 3], nodes[k * 3 + 1], nodes[k * 3 + 2]);
    const m = p.length / 3;
    if (m < 3) {
      if (step || !w.w) continue;
      return null;
    }
    if (w.w) {
      let area = 0;
      for (let i = 0, j = m - 1; i < m; j = i++) {
        area += p[j * 3] * p[i * 3 + 1] - p[i * 3] * p[j * 3 + 1];
        // Every corner lies as high above the wall as it is away from it.
        const off = p[i * 3] * w.nx + p[i * 3 + 1] * w.ny - w.c;
        if (Math.abs(off - p[i * 3 + 2]) > 0.08) return null;
      }
      if (area > 1e-3) return null;
      covered -= area / 2;
    }
    faces.push({ edge: step ? STEP : e, p, way: [w.dx, w.dy] });
  }
  for (const { p: q, h } of decks) {
    const m = q.length / 2;
    let area = 0;
    for (let i = 0, j = m - 1; i < m; j = i++)
      area += q[j * 2] * q[i * 2 + 1] - q[i * 2] * q[j * 2 + 1];
    if (area > -0.02) continue;
    covered -= area / 2;
    const p: number[] = [];
    for (let i = 0; i < m; i++) p.push(q[i * 2], q[i * 2 + 1], h);
    faces.push({ edge: DECK, p, way: [1, 0] });
  }
  return Math.abs(covered / whole - 1) < 0.012 ? faces : null;
}

/**
 * The way from one point to another, or around and back to the first, over all
 * the given pairs of points. Null when they do not form a single line.
 */
function trace(pairs: number[], from: number, to: number) {
  const left = pairs.slice();
  const way = [from];
  let at = from;
  do {
    const k = left.indexOf(at);
    // A ring may set out either way, but nowhere else may the line fork.
    if (k < 0 || (left.lastIndexOf(at) !== k && at !== to)) return null;
    at = left[k ^ 1];
    left.splice(k & ~1, 2);
    way.push(at);
  } while (at !== to);
  return left.length ? null : way;
}

/** The ring with some neighbouring corners replaced by others. */
function around(ring: Corner[], gone: Corner[], by: Corner[]) {
  const out: Corner[] = [];
  const m = ring.length;
  let start = 0;
  // Begin right after the corners that go.
  while (
    gone.includes(ring[start]) ||
    !gone.includes(ring[(start + m - 1) % m])
  )
    if (++start >= m) break;
  for (let i = 0; i < m; i++) {
    const c = ring[(start + i) % m];
    if (!gone.includes(c)) out.push(c);
  }
  out.push(...by);
  return out;
}
