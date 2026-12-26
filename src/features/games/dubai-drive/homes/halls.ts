// Sheds, workshops and warehouses: roofs in spans, flat fronts and offices.
import earcut from "earcut";
import { Look, packFit, TRIMS } from "../layout";
import { hash, type Mesh, ringArea } from "../mesh";
import type { Run, Solid, Volume } from "../solids";
import { half } from "./plan";
import type { Hall } from "./style";

/** The accent colour nearest to one of a card. */
function nearest(rgb: readonly number[]) {
  const far = TRIMS.map((t) =>
    t.reduce((sum, v, i) => sum + (v - rgb[i]) ** 2, 0),
  );
  return far.indexOf(Math.min(...far));
}

/** What the shader reads as the look of a hall, see hallFace in paint.ts. */
export const hallLook = (hall: Hall) => [
  Look.hall,
  nearest(hall.base.color) + nearest(hall.door.color) * 16,
  hall.cladding + hall.doors * 4 + hall.windows * 16 + (hall.sign ? 128 : 0),
  nearest(hall.band.color) + hall.band.at * 16,
];

/** Do vehicles drive in through this wall? */
const opens = (s: Solid, run: Run) =>
  s.street === null ? hash(s.seed, run.length) < 0.4 : run.front;

/** Doors along one wall, in the numbers `packFit` makes for other buildings. */
export function hallFit(hall: Hall, s: Solid, run: Run) {
  const { door, base, band } = hall;
  const L = run.length;
  run.n = L > door.width + 1.2 ? Math.max(Math.round(L / door.every), 1) : 0;
  run.bay = run.n ? L / run.n : 60;
  run.pier = 0;
  const tenth = (v: number, most: number) => Math.min(Math.round(v * 10), most);
  return [
    Math.min(Math.round(L * 50), 65535),
    Math.min(Math.round(run.bay * 1000) - 1, 65535),
    tenth(door.width, 255) + tenth(door.height, 255) * 256,
    tenth(base.height, 63) +
      tenth(band.height, 31) * 64 +
      (opens(s, run) ? 2048 : 0),
  ];
}

/** Is there a door in bay `c`? The shader decides by the same rule. */
export const doorAt = (hall: Hall, s: Solid, run: Run, c: number, he: number) =>
  hall.doors > 0 && c < run.n && (opens(s, run) || he > 0.8);

/** Heights across a hall: places from 0 to 1 and metres above the eaves. */
function spans(hall: Hall, width: number): [number, number][] {
  const out: [number, number][] = [];
  if (hall.roof === "saw-tooth") {
    // Steep glass to one side, a long slope to the other.
    const n = Math.max(Math.round(width / 8), 1);
    const up = Math.min((width / n) * 0.3, 2.6);
    for (let i = 0; i < n; i++) out.push([i / n, 0], [i / n, up]);
    out.push([1, 0]);
    return out;
  }
  const arched = hall.roof === "arched";
  const n = Math.max(Math.round(width / (arched ? 34 : 28)), 1);
  const steps = arched ? 6 : 2;
  const span = width / n;
  const up = arched
    ? Math.min(span * 0.2, 6)
    : Math.min((span / 2) * hall.pitch, 5);
  for (let i = 0; i < n * steps; i++) {
    const t = (i % steps) / steps;
    const h = arched ? 1 - (2 * t - 1) ** 2 : 1 - Math.abs(2 * t - 1);
    out.push([i / (n * steps), up * h]);
  }
  out.push([1, 0]);
  return out;
}

/** Roof in spans over any outline, with the walls below its gables. Gives its height. */
export function spanRoof(
  mesh: Mesh,
  hall: Hall,
  s: Solid,
  loop: number[],
  y: number,
  turn: number,
) {
  let [ca, sa] = [Math.cos(turn), Math.sin(turn)];
  const size = (cos: number, sin: number) => {
    let [lo, hi] = [Infinity, -Infinity];
    for (let i = 0; i < loop.length; i += 2) {
      const v = loop[i + 1] * cos - loop[i] * sin;
      [lo, hi] = [Math.min(lo, v), Math.max(hi, v)];
    }
    return [lo, hi - lo];
  };
  // Ridges run the long way; saw teeth stand across it.
  const long = size(-sa, ca)[1] > size(ca, sa)[1];
  if (long === (hall.roof === "saw-tooth")) [ca, sa] = [-sa, ca];
  const [from, width] = size(ca, sa);
  const p: number[] = [];
  for (let i = 0; i < loop.length; i += 2)
    p.push(loop[i] * ca + loop[i + 1] * sa, loop[i + 1] * ca - loop[i] * sa);
  const line = spans(hall, width).map(([t, h]) => [from + t * width, h]);
  const place = (
    u: number,
    v: number,
    h: number,
    wall: number[],
    tone: number[],
  ) => mesh.vertex(u * ca - v * sa, y + h, v * ca + u * sa, wall, tone);
  const H = s.volumes[0].to;
  for (let k = 1; k < line.length; k++) {
    const [v0, h0] = line[k - 1];
    const [v1, h1] = line[k];
    if (v1 - v0 < 1e-4) {
      // The upright glass of a saw tooth.
      const q = half(half(p, v0 + 0.01, 1), v0 + 0.02, -1);
      if (q.length < 6) continue;
      const u = q.filter((_, i) => i % 2 === 0);
      const [a, b] = [Math.min(...u), Math.max(...u)];
      const glass = [120, 138, 146, 47];
      const f = place(a, v0, 0, [a, 0, 1, s.seed], glass);
      place(b, v0, 0, [b, 0, 1, s.seed], glass);
      place(b, v0, h1, [b, h1, 1, s.seed], glass);
      place(a, v0, h1, [a, h1, 1, s.seed], glass);
      mesh.quad(f + 3, f + 2, f + 1, f);
      mesh.quad(f, f + 1, f + 2, f + 3);
      continue;
    }
    const q = half(half(p, v0, 1), v1, -1);
    if (q.length < 6 || Math.abs(ringArea(q, 0, q.length / 2)) < 0.05) continue;
    const first = mesh.count;
    for (let i = 0; i < q.length; i += 2) {
      const h = h0 + ((h1 - h0) * (q[i + 1] - v0)) / (v1 - v0);
      place(q[i], q[i + 1], h, [q[i], q[i + 1], H, s.seed], s.roof);
    }
    const t = earcut(q);
    for (let i = 0; i < t.length; i += 3) {
      const [a, b, c] = [t[i], t[i + 1], t[i + 2]];
      const cross =
        (q[b * 2] - q[a * 2]) * (q[c * 2 + 1] - q[a * 2 + 1]) -
        (q[b * 2 + 1] - q[a * 2 + 1]) * (q[c * 2] - q[a * 2]);
      if (Math.abs(cross) < 2e-3) continue;
      if (cross > 0) mesh.index.push(first + a, first + c, first + b);
      else mesh.index.push(first + a, first + b, first + c);
    }
  }
  // Walls between the eaves and the slopes.
  const at = (v: number, side: number) => {
    let k = 1;
    while (k < line.length - 1 && v > line[k][0] + (side > 0 ? 1e-6 : -1e-6))
      k++;
    const [v0, h0] = line[k - 1];
    const [v1, h1] = line[k];
    return v1 - v0 < 1e-4
      ? side > 0
        ? h1
        : h0
      : h0 + ((h1 - h0) * (v - v0)) / (v1 - v0);
  };
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length;
    const [a, b] = [
      [p[i], p[i + 1]],
      [p[j], p[j + 1]],
    ];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const cuts = [0, 1];
    for (const [v] of line) {
      const t = (v - a[1]) / (b[1] - a[1]);
      if (t > 1e-3 && t < 1 - 1e-3) cuts.push(t);
    }
    cuts.sort((x, z) => x - z);
    for (let k = 1; k < cuts.length; k++) {
      const [t0, t1] = [cuts[k - 1], cuts[k]];
      if (t1 - t0 < 1e-3) continue;
      const mid = a[1] + ((b[1] - a[1]) * (t0 + t1)) / 2;
      const corner = (t: number): [number, number, number] => {
        const v = a[1] + (b[1] - a[1]) * t;
        return [a[0] + (b[0] - a[0]) * t, v, at(v, mid - v)];
      };
      const [c0, c1] = [corner(t0), corner(t1)];
      if (c0[2] < 0.03 && c1[2] < 0.03) continue;
      const f = place(c0[0], c0[1], 0, [t0 * l, H, H, s.seed], s.wall);
      place(c1[0], c1[1], 0, [t1 * l, H, H, s.seed], s.wall);
      place(c1[0], c1[1], c1[2], [t1 * l, H + c1[2], H, s.seed], s.wall);
      place(c0[0], c0[1], c0[2], [t0 * l, H + c0[2], H, s.seed], s.wall);
      mesh.quad(f, f + 1, f + 2, f + 3);
    }
  }
  return Math.max(...line.map(([, h]) => h));
}

/** The longest straight wall to the street. */
function streetWall(v: Volume) {
  let run: Run | null = null;
  for (const r of v.runs[0])
    if (r.front && r.nx.length === 1 && r.length > (run?.length ?? 5)) run = r;
  return run;
}

/** Offices stand out this far from the wall of their hall. */
export const OFFICE = 0.45;
/** Width of their bays, one window each. */
export const OFFICE_BAY = 3.1;

/** Which part of which wall the offices of a hall cover, and how high. */
export function officeOf(s: Solid) {
  const { hall, volumes, base, seed } = s;
  const run = hall?.office && !base ? streetWall(volumes[0]) : null;
  if (!hall || !run) return null;
  const { length: L, n, bay } = run;
  const high = hall.office * 3.6 + 1;
  if (L < 24)
    return { run, from: 0, to: L, high: Math.max(high, volumes[0].to + 0.3) };
  // They end between two doors, not in the middle of one.
  const wide = Math.min(L * 0.45, 26);
  const span = n > 1 ? Math.max(Math.round(wide / bay), 1) * bay : wide;
  const from = hash(seed, 71) < 0.5 ? 0 : L - span;
  return { run, from, to: from + span, high };
}

/** The wall to the street: a flat front that hides the gables, or offices. */
export function hallFront(
  mesh: Mesh,
  hall: Hall,
  s: Solid,
  v: Volume,
  rise: number,
  /** Height of another building at a place, 0 for none. */
  other: (x: number, z: number) => number,
) {
  const run = streetWall(v);
  if (!run) return;
  const { p, length: L } = run;
  const [nx, nz] = [run.nx[0], run.nz[0]];
  const point = (u: number, d: number) => [
    p[0] + nz * u + nx * d,
    p[1] - nx * u + nz * d,
  ];
  const box = (
    u0: number,
    u1: number,
    y0: number,
    y1: number,
    deep: number,
    out: number,
    tone: number[],
    fit: (l: number) => number[],
  ) => {
    const ring = [
      point(u0, out),
      point(u1, out),
      point(u1, -deep),
      point(u0, -deep),
    ];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % 4]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      mesh.fit = i ? [0, 0, 0, 0] : fit(l);
      const bottom = i ? Math.max(y0, v.to - 0.5) : y0;
      const low = i === 1 || i === 3 ? y0 : bottom;
      const q = mesh.vertex(
        a[0],
        s.low + low,
        a[1],
        [0, low, y1, s.seed],
        tone,
      );
      mesh.vertex(b[0], s.low + low, b[1], [l, low, y1, s.seed], tone);
      mesh.vertex(b[0], s.low + y1, b[1], [l, y1, y1, s.seed], tone);
      mesh.vertex(a[0], s.low + y1, a[1], [0, y1, y1, s.seed], tone);
      mesh.quad(q, q + 1, q + 2, q + 3);
    }
    mesh.fit = [0, 0, 0, 0];
    const cap = [...tone.slice(0, 3), 40];
    const q = ring.map(([x, z], k) =>
      mesh.vertex(x, s.low + y1, z, [k, 9, 1, s.seed], cap),
    );
    mesh.quad(q[0], q[1], q[2], q[3]);
  };
  const office = officeOf(s);
  if (office) {
    const { from, to } = office;
    // Across the whole front they hide the gable as well.
    const top = office.high + (L < 24 ? rise : 0);
    // At a corner their side must not lie in the wall of the hall: they stand
    // out there as well, or in a little beside a neighbour.
    const past = (u: number) => {
      const [x, z] = point(u < 1 ? u - 0.3 : u + 0.3, -1);
      return other(x, z) ? -0.03 : 0.05;
    };
    const before = mesh.look;
    mesh.look = [Look.corners, hall.glass + 16, 5 * 4, 0];
    box(
      from > 0.01 ? from : -past(0),
      to < L - 0.01 ? to : L + past(L),
      -1,
      top,
      3,
      OFFICE,
      [...hall.officeColor, 1],
      (l) => packFit(l, OFFICE_BAY, (top - 0.9) / hall.office, 0, 0, 0),
    );
    mesh.look = before;
  } else if (rise && hall.parapet) {
    const top = v.to + Math.max(hall.parapet, rise + 0.25);
    box(0, L, v.to, top, 0.25, 0.02, s.wall, () => [0, 0, 0, 0]);
  }
}
