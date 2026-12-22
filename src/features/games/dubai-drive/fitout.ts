// What stands out from a facade when you stand in front of it: balconies,
// canopies, sills, air conditioners, porches and garden walls. Built for one
// square of the map at a time, only near the camera. The shader paints the
// same things flat on the wall further away, on the grid of layout.ts.
import { Boards, type Busy, boardColor, type Front, frontOf } from "./boards";
import type { Packed } from "./format";
import { Base, Look, rand, zoneOf } from "./layout";
import {
  BAND,
  box,
  type Ground,
  hash,
  METAL,
  Mesh,
  type MeshData,
  PLANT,
  PLASTER,
  SOFFIT,
  TIMBER,
} from "./mesh";
import { mast } from "./roofs";
import {
  along,
  type Run,
  type Solid,
  solids,
  stepAt,
  type Volume,
} from "./solids";

/** Side of a square, in metres. */
export const PLOT = 250;

export interface Fitout {
  solid: MeshData | null;
  glass: MeshData | null;
  /** Light of the shops on the pavement, seen after dark. */
  spill: MeshData | null;
}

type P2 = number[];

/** The hash of the shader, near enough to agree on almost every window. */
function hash12(x: number, y: number) {
  const f = (v: number) => v - Math.floor(v);
  let [a, b, c] = [f(x * 0.1031), f(y * 0.1031), f(x * 0.1031)];
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
  a += d;
  b += d;
  c += d;
  return f((a + b) * c);
}

/** A box that also has an underside. */
function raised(...a: Parameters<typeof box>) {
  const [mesh, x, y, z, w, d, , tone, seed, ca = 1, sa = 0] = a;
  box(...a);
  const q = mesh.count;
  for (const [u, v] of [
    [-w, -d],
    [w, -d],
    [w, d],
    [-w, d],
  ])
    mesh.vertex(
      x + u * ca - v * sa,
      y,
      z + v * ca + u * sa,
      [u + w, v + d, 1, seed],
      tone,
    );
  mesh.quad(q, q + 1, q + 2, q + 3);
}

class Fitter {
  mesh = new Mesh();
  glass = new Mesh();
  spill = new Mesh();
  busy: Busy;
  constructor(busy: Busy) {
    this.busy = busy;
  }

  /** A flat face; corners run counter-clockwise seen from its front. */
  face(
    mesh: Mesh,
    p: number[][],
    uv: [number, number, number, number],
    tone: number[],
    both = false,
  ) {
    const [u0, v0, u1, v1] = uv;
    const q = mesh.vertex(p[0][0], p[0][1], p[0][2], [u0, v0, 1, 0], tone);
    mesh.vertex(p[1][0], p[1][1], p[1][2], [u1, v0, 1, 0], tone);
    mesh.vertex(p[2][0], p[2][1], p[2][2], [u1, v1, 1, 0], tone);
    mesh.vertex(p[3][0], p[3][1], p[3][2], [u0, v1, 1, 0], tone);
    mesh.quad(q, q + 1, q + 2, q + 3);
    if (!both) return;
    const r = mesh.vertex(p[1][0], p[1][1], p[1][2], [u1, v0, 1, 0], tone);
    mesh.vertex(p[0][0], p[0][1], p[0][2], [u0, v0, 1, 0], tone);
    mesh.vertex(p[3][0], p[3][1], p[3][2], [u0, v1, 1, 0], tone);
    mesh.vertex(p[2][0], p[2][1], p[2][2], [u1, v1, 1, 0], tone);
    mesh.quad(r, r + 1, r + 2, r + 3);
  }

  /** Upright strip from a to b, facing left of the direction of travel. */
  wall(
    mesh: Mesh,
    a: P2,
    b: P2,
    y0: number,
    y1: number,
    tone: number[],
    both = false,
    v = y1 - y0,
  ) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    this.face(
      mesh,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      [0, 0, l, v],
      tone,
      both,
    );
  }

  flat(a: P2, b: P2, c: P2, d: P2, y: number, tone: number[], down: boolean) {
    const p = [a, b, c, d].map(([x, z]) => [x, y, z]);
    this.face(
      this.mesh,
      down ? p : p.reverse(),
      [0, 0, Math.hypot(b[0] - a[0], b[1] - a[1]), 1.4],
      tone,
    );
  }

  /** A slab along a wall: `inner` lies on the wall, `outer` in front of it. */
  slab(
    inner: P2[],
    outer: P2[],
    y0: number,
    y1: number,
    tone: number[],
    ends = true,
  ) {
    const n = inner.length;
    for (let i = 1; i < n; i++) {
      this.wall(this.mesh, outer[i - 1], outer[i], y0, y1, tone);
      this.flat(
        inner[i - 1],
        inner[i],
        outer[i],
        outer[i - 1],
        y1,
        tone,
        false,
      );
      this.flat(inner[i - 1], inner[i], outer[i], outer[i - 1], y0, tone, true);
    }
    if (!ends) return;
    this.wall(this.mesh, inner[0], outer[0], y0, y1, tone);
    this.wall(this.mesh, outer[n - 1], inner[n - 1], y0, y1, tone);
  }

  /** One balcony with its rail. */
  balcony(
    inner: P2[],
    outer: P2[],
    y: number,
    rail: number,
    tone: number[],
    ends: boolean,
    plain: boolean,
  ) {
    const n = inner.length;
    const { mesh, glass } = this;
    const edge: [P2, P2][] = [];
    if (ends) edge.push([inner[0], outer[0]]);
    for (let i = 1; i < n; i++) edge.push([outer[i - 1], outer[i]]);
    if (ends) edge.push([outer[n - 1], inner[n - 1]]);
    const solid = rail === 0;
    const [low, high] = [y - 0.22, solid ? y + 1.05 : y + 0.03];
    for (const [a, b] of edge) this.wall(mesh, a, b, low, high, tone);
    for (let i = 1; i < n; i++) {
      this.flat(
        inner[i - 1],
        inner[i],
        outer[i],
        outer[i - 1],
        low,
        tone,
        true,
      );
      if (!plain)
        this.flat(
          inner[i - 1],
          inner[i],
          outer[i],
          outer[i - 1],
          y + 0.02,
          [186, 178, 164, PLASTER],
          false,
        );
    }
    if (solid) {
      if (plain) return;
      // The inside of the parapet and its top.
      const thin = (p: P2, q: P2, t: number): P2 => {
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        return [p[0] + ((q[0] - p[0]) * t) / l, p[1] + ((q[1] - p[1]) * t) / l];
      };
      const back = outer.map((p, i) => thin(p, inner[i], 0.14));
      for (let i = 1; i < n; i++) {
        this.wall(mesh, back[i], back[i - 1], y, high, tone);
        this.flat(
          back[i - 1],
          back[i],
          outer[i],
          outer[i - 1],
          high,
          tone,
          false,
        );
      }
      if (ends) {
        const [f, g] = [back[0], back[n - 1]];
        this.wall(mesh, f, thin(inner[0], inner[1], 0.02), y, high, tone);
        this.wall(
          mesh,
          thin(inner[n - 1], inner[n - 2], 0.02),
          g,
          y,
          high,
          tone,
        );
      }
      return;
    }
    const metal = [70, 72, 74, METAL];
    for (const [a, b] of edge) {
      if (rail === 1)
        this.wall(glass, a, b, high, y + 1.02, [255, 255, 255, 0]);
      else this.wall(glass, a, b, high, y + 1.02, [0, 0, 0, 0]);
      if (!plain) this.wall(mesh, a, b, y + 1.02, y + 1.08, metal, true);
    }
  }

  clear(run: Run, u: number, d: number, mask = 1) {
    const [x, z] = along(run, u, d);
    return !(this.busy(x, z) & mask);
  }

  /** A box standing against a wall: centre u, bottom y, half width w, depth d. */
  block(
    run: Run,
    u: number,
    y: number,
    w: number,
    d: number,
    h: number,
    tone: number[],
    off = 0,
  ) {
    const [x, z, s] = along(run, u, off + d / 2);
    raised(this.mesh, x, y, z, w, d / 2, h, tone, 0, run.nz[s], -run.nx[s]);
  }

  /** Points along a wall between two distances, `d` in front of it. */
  strip(run: Run, a: number, b: number, d: number): P2[] {
    const out: P2[] = [along(run, a, d).slice(0, 2)];
    let u = 0;
    for (let i = 0; i < run.nx.length - 1; i++) {
      u += Math.hypot(
        run.p[i * 2 + 2] - run.p[i * 2],
        run.p[i * 2 + 3] - run.p[i * 2 + 1],
      );
      if (u <= a + 0.05 || u >= b - 0.05) continue;
      const [nx, nz] = [run.nx[i] + run.nx[i + 1], run.nz[i] + run.nz[i + 1]];
      const k = (2 * d) / (nx * nx + nz * nz || 1);
      out.push([run.p[i * 2 + 2] + nx * k, run.p[i * 2 + 3] + nz * k]);
    }
    out.push(along(run, b, d).slice(0, 2));
    return out;
  }
}

const light = (c: number[]) => c[0] + c[1] + c[2] > 420;

function balconies(
  f: Fitter,
  s: Solid,
  v: Volume,
  ring: Run[],
  zones: (c: number, run: Run) => boolean,
) {
  const { low } = s;
  const first = v.from < 0.5 ? (v.lift ? v.lift : v.storey) : v.from;
  const deep = v.look === Look.bands ? 1.6 : 1.45;
  const rim =
    s.rail === 0
      ? light(s.trim)
        ? s.trim
        : s.wall.slice(0, 3).map((c) => c * 0.65 + 78)
      : s.wall.slice(0, 3);
  const tone = [...rim.map(Math.round), PLASTER];
  ring.forEach((run, r) => {
    if (!run.n || run.length < 2.4) return;
    const parts: { a: P2[]; b: P2[]; ends: boolean }[] = [];
    if (v.look === Look.bands) {
      // Slabs run right around the corners.
      const [a, b] = [
        f.strip(run, 0, run.length, 0),
        f.strip(run, 0, run.length, deep),
      ];
      const corner = (other: Run, k: number, i: number, at: number) => {
        const [mx, mz] = [run.nx[i], run.nz[i]];
        const [ox, oz] = [other.nx[k], other.nz[k]];
        const dot = mx * ox + mz * oz;
        const t = deep / Math.max(1 + dot, 0.6);
        b[at] = [a[at][0] + (mx + ox) * t, a[at][1] + (mz + oz) * t];
      };
      const before = ring[(r + ring.length - 1) % ring.length];
      const after = ring[(r + 1) % ring.length];
      corner(before, before.nx.length - 1, 0, 0);
      corner(after, 0, run.nx.length - 1, a.length - 1);
      const free = [0.2, 0.5, 0.8].every((t) =>
        f.clear(run, run.length * t, 4.5),
      );
      if (free) parts.push({ a, b, ends: false });
    } else
      for (let c = 0; c < run.n; c++) {
        if (!zones(c, run)) continue;
        const u = run.pier + c * run.bay;
        if (!f.clear(run, u + run.bay / 2, 4.5)) continue;
        const d = stepAt(run, u + run.bay / 2);
        parts.push({
          a: f.strip(run, u + 0.1, u + run.bay - 0.1, d),
          b: f.strip(run, u + 0.1, u + run.bay - 0.1, d + deep),
          ends: true,
        });
      }
    for (const part of parts)
      for (let y = first; y < v.to - 1.6; y += v.storey)
        f.balcony(part.a, part.b, low + y, s.rail, tone, part.ends, y > 48);
  });
}

const rgb = (hex: string) => {
  const c = Number.parseInt(hex.slice(1), 16);
  return [c >> 16, (c >> 8) & 255, c & 255];
};

/** Cold white light from the shops, fading out over the pavement. */
function spill(f: Fitter, run: Run, ground: Ground) {
  const steps = [
    [0, 0.55],
    [1.6, 0.42],
    [3.2, 0.14],
    [4.8, 0],
  ];
  const { spill: mesh } = f;
  const n = Math.max(Math.ceil(run.length / 8), 1);
  let last = -1;
  for (let i = 0; i <= n; i++) {
    const u = (run.length * i) / n;
    // The light also thins out beyond the first and last shop.
    const end = i && i < n ? 1 : 0.55;
    const first = mesh.count;
    for (const [d, glow] of steps) {
      const [x, z] = along(run, u, d);
      const c = glow * end;
      mesh.vertex(x, ground(x, z) + 0.24, z, [c * 0.8, c * 0.9, c], []);
    }
    if (last >= 0)
      for (let k = 0; k < steps.length - 1; k++)
        mesh.quad(last + k, first + k, first + k + 1, last + k + 1);
    last = first;
  }
}

/** One canopy from corner to corner with lamps below and a band of signs. */
function parade(
  f: Fitter,
  s: Solid,
  run: Run,
  front: Front,
  boards: Boards,
  ground: Ground,
) {
  spill(f, run, ground);
  const { mesh } = f;
  const L = run.length;
  const [y0, y1] = [s.low + front.low, s.low + front.high];
  const d = front.deep;
  const tall = y1 - y0;
  const white = [236, 236, 230, SOFFIT];
  // The ceiling in short pieces, so that its lamps keep to a grid.
  const [inner, outer] = [f.strip(run, 0, L, 0), f.strip(run, 0, L, d)];
  let u = 0;
  for (let i = 1; i < inner.length; i++) {
    const [a, b, c, e] = [inner[i - 1], inner[i], outer[i], outer[i - 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    f.face(
      mesh,
      [a, b, c, e].map(([x, z]) => [x, y0, z]),
      [u, 0, u + l, d],
      white,
    );
    f.flat(a, b, c, e, y1, [150, 146, 138, PLASTER], false);
    u += l;
  }
  const units = boards.units(run, s.seed);
  for (const unit of units) {
    const tone = [...rgb(boardColor(unit.name, unit.trade)), BAND];
    const p = f.strip(run, unit.a, unit.b, d);
    let at = 0;
    const wide = unit.b - unit.a;
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const q = mesh.vertex(a[0], y0, a[1], [at, 0, wide, 0], tone);
      mesh.vertex(b[0], y0, b[1], [at + l, 0, wide, 0], tone);
      mesh.vertex(b[0], y1, b[1], [at + l, tall, wide, 0], tone);
      mesh.vertex(a[0], y1, a[1], [at, tall, wide, 0], tone);
      mesh.quad(q, q + 1, q + 2, q + 3);
      at += l;
    }
  }
  const cap = (unit: (typeof units)[0]) => [
    ...rgb(boardColor(unit.name, unit.trade)),
    BAND,
  ];
  const n = inner.length - 1;
  f.wall(mesh, inner[0], outer[0], y0, y1, cap(units[0]));
  f.wall(mesh, outer[n], inner[n], y0, y1, cap(units[units.length - 1]));
}

function pavement(
  f: Fitter,
  s: Solid,
  v: Volume,
  run: Run,
  boards: Boards,
  ground: Ground,
) {
  const { low, seed } = s;
  const L = run.length;
  const G = v.lift;
  if (!G || L < 2.4) return;
  const y = low + G;
  const stone = [
    ...s.wall
      .slice(0, 3)
      .map((c, i) => Math.round(c * 0.72 + s.trim[i] * 0.28)),
    PLASTER,
  ];
  // String course that closes the base.
  if (v.to > G + 1 && !run.profile)
    f.slab(
      f.strip(run, 0, L, 0),
      f.strip(run, 0, L, 0.14),
      y - 0.24,
      y,
      stone,
      true,
    );
  if (!f.clear(run, L / 2, 4.5)) return;
  const count = Math.max(Math.floor(L / 5.6 + 0.5), 1);
  const M = L / count;
  if (run.base === Base.shops) {
    const top = Math.min(G - 0.95, 3.05);
    for (let i = 0; i <= count; i++) {
      const u = Math.min(Math.max(i * M, 0.13), L - 0.13);
      f.block(
        run,
        u,
        low - 0.4,
        i % count ? 0.2 : 0.12,
        0.16,
        top + 0.4,
        stone,
      );
    }
    const front = frontOf(s, run, G, f.busy);
    if (front) {
      parade(f, s, run, front, boards, ground);
      return;
    }
    const way = hash(seed, 31);
    if (way < 0.45 && f.clear(run, L / 2, 2.4, 2)) {
      // A concrete canopy over the pavement.
      f.slab(
        f.strip(run, 0, L, 0),
        f.strip(run, 0, L, 1.5),
        y - 0.02,
        y + 0.16,
        stone,
        true,
      );
    } else if (way < 0.7)
      // Fabric awnings over some of the shops.
      for (let i = 0; i < count; i++) {
        if (hash(seed + i, 7) < 0.5) continue;
        const tone = [
          [142, 40, 34],
          [36, 84, 60],
          [38, 66, 104],
          [196, 178, 140],
          [120, 58, 34],
        ][Math.floor(hash(seed, i + 3) * 5)];
        const [a, b] = [i * M + 0.3, (i + 1) * M - 0.3];
        const [p, q, m, n] = [
          along(run, a, 0.1),
          along(run, b, 0.1),
          along(run, b, 1.3),
          along(run, a, 1.3),
        ];
        const [h0, h1] = [low + top - 0.1, low + top - 0.62];
        const color = [...tone, PLASTER];
        const w = b - a;
        f.face(
          f.mesh,
          [
            [n[0], h1, n[1]],
            [m[0], h1, m[1]],
            [q[0], h0, q[1]],
            [p[0], h0, p[1]],
          ],
          [0, 0, w, 1.3],
          color,
          true,
        );
        f.wall(f.mesh, [n[0], n[1]], [m[0], m[1]], h1 - 0.2, h1, color, true);
      }
  } else if (run.base === Base.lobby && L > 7) {
    // Entrance canopy on two posts.
    const u = (Math.floor(count / 2) + 0.5) * M;
    const w = Math.min(M / 2 - 0.2, 2.6);
    const d = f.clear(run, u, 3.4, 2) ? 2.8 : 1.4;
    const tone = [...s.trim, METAL];
    f.block(run, u, low + 3.05, w, d, 0.28, tone);
    if (d > 2)
      for (const side of [-1, 1]) {
        const [x, z] = along(run, u + side * (w - 0.25), d - 0.3);
        mast(
          f.mesh,
          x,
          low - 0.3,
          z,
          0.11,
          0.11,
          3.4,
          [150, 152, 154, METAL],
          seed,
          8,
        );
      }
    f.block(run, u, low - 0.3, w, d + 0.2, 0.36, [190, 184, 172, PLASTER]);
  } else if (
    run.base === Base.plinth &&
    L > 6 &&
    hash(seed, run.length) < 0.4
  ) {
    // Meter cabinets and pipes on the quiet side.
    f.block(run, L * 0.3, low, 0.6, 0.35, 1.5, [168, 170, 166, METAL]);
    f.block(run, L * 0.72, low, 0.08, 0.16, v.to - 0.5, [172, 168, 160, METAL]);
  }
}

/** Sills, air conditioners and other small things window by window. */
function windows(f: Fitter, s: Solid, v: Volume, run: Run) {
  const { look } = v;
  const { low, seed, style } = s;
  if (!run.n || !f.clear(run, run.length / 2, 4.5)) return;
  const B = run.bay;
  const punched = look === Look.punched || look === Look.brick;
  const cooled =
    style === 1 &&
    s.kind === 0 &&
    v.to < 27 &&
    rand(seed, 1) < 0.5 &&
    look !== Look.curtain &&
    look !== Look.arabic &&
    s.glass === 1;
  if (!punched && !cooled && look !== Look.corners) return;
  const w = Math.min(B * 0.58, 1.5 + rand(seed, 0) * 0.6);
  const stone = [
    ...(light(s.trim)
      ? s.trim
      : s.wall.slice(0, 3).map((c) => Math.min(c + 14, 250))),
    PLASTER,
  ];
  const first = v.from < 0.5 ? v.lift : v.from;
  const cap = Math.min(v.to - 1.5, 24);
  let k = 0;
  for (let y = first; y < cap; y += v.storey, k++)
    for (let c = 0; c < run.n; c++) {
      if (look === Look.corners && s.volumes.length && zonesOf(v)(c, run))
        continue;
      const he = hash12(c + run.odd * 5, seed);
      if (punched && he < 0.1) continue;
      const cx = c + run.odd * 37 + Math.floor(run.length * 3);
      if (style === 0 && hash12(cx + 7.7, k + 7.7) < 0.22) continue;
      const u = run.pier + (c + 0.5) * B;
      const d = stepAt(run, u);
      if (punched)
        f.block(run, u, low + y + 0.86, w / 2 + 0.12, 0.13, 0.09, stone, d);
      if (
        cooled &&
        zoneAt(look, c, run) === 0 &&
        y > 2 &&
        hash(seed + c, k * 7 + run.length) < 0.4
      )
        f.block(
          run,
          u + (he - 0.5) * 0.6,
          low + y + 0.22,
          0.42,
          0.36,
          0.58,
          [214, 212, 204, PLANT],
          d + 0.05,
        );
    }
}

const zonesOf = (v: Volume) => {
  const { look } = v;
  return (c: number, run: Run) => zoneAt(look, c, run) === 1;
};
const zoneAt = (look: number, c: number, run: Run) =>
  zoneOf(look, c, run.n, run.odd);

/** Garden wall around a villa: four corners and where its gate is. */
export function yardOf(s: Solid) {
  if (!s.yard) return null;
  const p = s.volumes[0].loops[0];
  const n = p.length / 2;
  let best: number[] | null = null;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const [dx, dz] = [p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]];
    const l = Math.hypot(dx, dz);
    if (l < 0.5) continue;
    const [c, d] = [dx / l, dz / l];
    let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (let k = 0; k < n; k++) {
      const a = p[k * 2] * c + p[k * 2 + 1] * d;
      const b = p[k * 2 + 1] * c - p[k * 2] * d;
      [x0, x1, z0, z1] = [
        Math.min(x0, a),
        Math.max(x1, a),
        Math.min(z0, b),
        Math.max(z1, b),
      ];
    }
    const size = (x1 - x0) * (z1 - z0);
    if (!best || size < best[0]) best = [size, c, d, x0, x1, z0, z1];
  }
  if (!best) return null;
  const [, c, d, x0, x1, z0, z1] = best;
  const e = s.yard;
  const at = (a: number, b: number): P2 => [a * c - b * d, b * c + a * d];
  // Wound like a building: walls face outwards.
  const corners = [
    at(x0 - e, z0 - e),
    at(x0 - e, z1 + e),
    at(x1 + e, z1 + e),
    at(x1 + e, z0 - e),
  ];
  let gate = 0;
  if (s.street !== null) {
    let most = -2;
    for (let i = 0; i < 4; i++) {
      const [a, b] = [corners[i], corners[(i + 1) % 4]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const face =
        (-(b[1] - a[1]) / l) * Math.cos(s.street) +
        ((b[0] - a[0]) / l) * Math.sin(s.street);
      if (face > most) {
        most = face;
        gate = i;
      }
    }
  }
  const side = hash(s.seed, 41) < 0.5 ? 0.24 : 0.76;
  return { corners, gate, side, high: 1.9 + hash(s.seed, 42) * 0.7 };
}

const GATES = [
  [92, 62, 40],
  [58, 60, 62],
  [120, 84, 52],
  [206, 200, 188],
];

/** The garden wall as thin faces, part of every tile. */
export function yardWalls(data: Packed, ground: Ground, mesh: Mesh) {
  const f = new Fitter(() => 0);
  f.mesh = mesh;
  for (const s of solids(data, ground)) {
    const yard = yardOf(s);
    if (!yard) continue;
    const { corners, gate, side, high } = yard;
    const tone = [...s.wall.slice(0, 3), PLASTER];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [corners[i], corners[(i + 1) % 4]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const lerp = (t: number): P2 => [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
      ];
      const put = (t0: number, t1: number, h: number, color: number[]) => {
        const [p, q] = [lerp(t0), lerp(t1)];
        const [y0, y1] = [ground(p[0], p[1]), ground(q[0], q[1])];
        f.face(
          mesh,
          [
            [p[0], y0 - 0.5, p[1]],
            [q[0], y1 - 0.5, q[1]],
            [q[0], y1 + h, q[1]],
            [p[0], y0 + h, p[1]],
          ],
          [0, 0, l * (t1 - t0), h],
          color,
        );
      };
      if (i !== gate || l < 8) {
        put(0, 1, high, tone);
        continue;
      }
      const g = 1.9 / l;
      put(0, side - g, high, tone);
      put(side - g, side + g, high - 0.15, [
        ...GATES[s.seed % 4],
        s.seed % 4 === 0 ? TIMBER : METAL,
      ]);
      put(side + g, 1, high, tone);
    }
  }
}

/** Pillars, coping and a car porch for the garden, and the front door. */
function garden(f: Fitter, s: Solid, ground: Ground) {
  const { seed } = s;
  const stone = [
    ...s.wall.slice(0, 3).map((c) => Math.min(c + 12, 250)),
    PLASTER,
  ];
  const yard = yardOf(s);
  if (yard) {
    const { corners, gate, side, high } = yard;
    for (let i = 0; i < 4; i++) {
      const [a, b] = [corners[i], corners[(i + 1) % 4]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [c, d] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const at = (u: number): P2 => [a[0] + c * u, a[1] + d * u];
      const cope = (u0: number, u1: number) => {
        const [x, z] = at((u0 + u1) / 2);
        const slope =
          ground(...(at(u0) as [number, number])) -
          ground(...(at(u1) as [number, number]));
        if (u1 - u0 > 0.4 && Math.abs(slope) < 0.12)
          box(
            f.mesh,
            x,
            ground(x, z) + high - 0.05,
            z,
            (u1 - u0) / 2,
            0.15,
            0.14,
            stone,
            seed,
            c,
            d,
          );
      };
      const post = (u: number, w: number, h: number) => {
        const [x, z] = at(u);
        const y = ground(x, z);
        box(f.mesh, x, y - 0.4, z, w, w, h + 0.4, stone, seed, c, d);
        box(f.mesh, x, y + h, z, w + 0.07, w + 0.07, 0.1, stone, seed, c, d);
      };
      post(0, 0.2, high + 0.15);
      if (i !== gate || l < 8) {
        cope(0.2, l - 0.2);
        continue;
      }
      const u = side * l;
      cope(0.2, u - 2.1);
      cope(u + 2.1, l - 0.2);
      post(u - 2.1, 0.24, high + 0.5);
      post(u + 2.1, 0.24, high + 0.5);
      if (s.yard >= 3.4) {
        // Shade for the car behind the gate.
        const [nx, nz] = [-d, c];
        const deep = s.yard / 2 - 0.35;
        const [x, z] = at(u);
        const [mx, mz] = [x - nx * (s.yard / 2), z - nz * (s.yard / 2)];
        const y = ground(mx, mz);
        raised(
          f.mesh,
          mx,
          y + 2.65,
          mz,
          1.75,
          deep,
          0.12,
          hash(seed, 43) < 0.5
            ? [214, 206, 188, PLASTER]
            : [120, 92, 64, TIMBER],
          seed,
          c,
          d,
        );
        for (const k of [-1.6, 1.6]) {
          const [px, pz] = [x + c * k - nx * 0.45, z + d * k - nz * 0.45];
          mast(
            f.mesh,
            px,
            y - 0.3,
            pz,
            0.06,
            0.06,
            2.96,
            [110, 112, 114, METAL],
            seed,
          );
        }
      }
    }
  }
  // Porch and timber door on the side that faces the street.
  const run = s.volumes[0].runs[0]
    .filter((r) => r.front && r.nx.length === 1 && r.length > 3.6)
    .sort((a, b) => b.length - a.length)[0];
  if (!run || s.height < 3.4 || s.area < 80) return;
  const u = run.length * (hash(seed, 44) < 0.5 ? 0.5 : 0.36);
  const y = ground(...(along(run, u, 0.5).slice(0, 2) as [number, number]));
  const d = Math.min(Math.max(s.yard - 1.2, 1.1), 2.2);
  if (!f.clear(run, u, d + 1.4, 2)) return;
  const w = Math.min(1.9, run.length / 2 - 0.2);
  const h = s.height > 6 ? 3.1 : 2.75;
  f.block(run, u, y - 0.3, w, d, 0.42, [206, 198, 182, PLASTER]);
  f.block(run, u, y + h, w, d, 0.42, stone);
  for (const k of [-1, 1]) {
    const [x, z] = along(run, u + k * (w - 0.22), d - 0.24);
    if (seed % 3 === 0) mast(f.mesh, x, y, z, 0.17, 0.14, h, stone, seed, 10);
    else
      box(f.mesh, x, y, z, 0.18, 0.18, h, stone, seed, run.nz[0], -run.nx[0]);
  }
  f.block(run, u, y + 0.12, 0.8, 0.1, 2.45, stone);
  f.block(run, u, y + 0.12, 0.65, 0.05, 2.3, [104, 66, 40, TIMBER], 0.1);
}

function extras(f: Fitter, s: Solid, v: Volume, run: Run) {
  const { low, seed } = s;
  if (v.look === Look.warehouse && run.n && f.clear(run, run.length / 2, 4.5)) {
    // Rain hoods over the roller doors, and wall lights.
    const h = Math.min(4.6, v.to * 0.7);
    for (let c = 0; c < run.n; c++) {
      if (hash12(c + run.odd * 5, seed) < 0.52) continue;
      const u = run.pier + (c + 0.5) * run.bay;
      f.block(run, u, low + h + 0.25, 2.5, 1.1, 0.12, [...s.trim, METAL]);
    }
  }
  if (v.look === Look.arabic && v.to < 30 && run.length > 3) {
    // Rows of pole ends under the parapet, as in the old mud-brick houses.
    for (let u = 0.6; u < run.length - 0.3; u += 0.85)
      f.block(run, u, low + v.to - 0.75, 0.06, 0.42, 0.12, [
        96,
        66,
        42,
        TIMBER,
      ]);
  }
}

/** Satellite dishes and aerials on the edges of older blocks. */
function dishes(f: Fitter, s: Solid) {
  if (s.style !== 1 || s.height > 32 || s.glass !== 1) return;
  const v = s.volumes[s.volumes.length - 1];
  const p = v.loops[0];
  const n = p.length / 2;
  const y = s.low + v.to;
  for (let i = 0; i < Math.min(n, 9); i++) {
    if (hash(s.seed + i, 51) > 0.4) continue;
    const j = (i + 1) % n;
    const t = 0.2 + 0.6 * hash(s.seed + i, 52);
    const l = Math.hypot(p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]);
    if (l < 3) continue;
    const [nx, nz] = [
      -(p[j * 2 + 1] - p[i * 2 + 1]) / l,
      (p[j * 2] - p[i * 2]) / l,
    ];
    const x = p[i * 2] + (p[j * 2] - p[i * 2]) * t - nx * 1.4;
    const z = p[i * 2 + 1] + (p[j * 2 + 1] - p[i * 2 + 1]) * t - nz * 1.4;
    mast(f.mesh, x, y, z, 0.04, 0.04, 1.9, [150, 152, 152, METAL], s.seed, 4);
    // Dubai's dishes look south and up.
    const sides = 10;
    const [cy, r] = [y + 1.95, 0.55];
    const tone = [226, 226, 222, METAL];
    for (const turn of [1, -1]) {
      const m = f.mesh.vertex(x, cy - 0.06, z + 0.02, [0, 0, 1, 0], tone);
      for (let k = 0; k <= sides; k++) {
        const a = (turn * k * Math.PI * 2) / sides;
        f.mesh.vertex(
          x + Math.cos(a) * r,
          cy + Math.sin(a) * r * 0.8 + 0.1,
          z + 0.2 - Math.sin(a) * r * 0.6,
          [0, 1, 1, 0],
          tone,
        );
        if (k) f.mesh.index.push(m, m + k, m + k + 1);
      }
    }
  }
}

/** Build one square whose lower corner is at x0, z0 of the tile. */
export function fitout(
  data: Packed,
  ground: Ground,
  busy: Busy,
  x0: number,
  z0: number,
): Fitout {
  const f = new Fitter(busy);
  const wanted = (x: number, z: number) =>
    x >= x0 && x < x0 + PLOT && z >= z0 && z < z0 + PLOT;
  const boards = new Boards(data, null, busy);
  const sold = (run: Run) => boards.on(run).length > 0;
  for (const s of solids(data, ground, wanted, sold)) {
    if (s.style === 0) garden(f, s, ground);
    if (s.style > 3 && s.style !== 5 && s.style !== 10) continue;
    if (s.height - s.base < 2.6 || s.area < 45) continue;
    for (const v of s.volumes) {
      const zones = zonesOf(v);
      if (v.look >= Look.bands && v.look <= Look.corners && v.to - v.from > 6)
        balconies(f, s, v, v.runs[0], zones);
      for (const run of v.runs[0]) {
        pavement(f, s, v, run, boards, ground);
        windows(f, s, v, run);
        extras(f, s, v, run);
      }
    }
    dishes(f, s);
  }
  return {
    solid: f.mesh.build("aWall", 4, "aColor"),
    glass: f.glass.build("aWall", 4, "aColor"),
    spill: f.spill.build("color", 3),
  };
}
