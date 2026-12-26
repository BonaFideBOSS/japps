// What is fixed to the walls of described towers: frames, fins, strips, boxes and
// upright slabs cut to a shape.
import type { Body, Site } from "./body";
import { skinOf } from "./body";
import type { Builder, Stop } from "./build";
import { type Coat, coatOf, plain } from "./paint";
import { type Side, spots } from "./plan";
import type { Box, Fins, Frame, Lines, P2, Plate } from "./words";

/** The sides that answer to a name, the longest first. */
export function sidesOf({ ring, part }: Body, name = "all"): Side[] {
  const list = ring.sides.filter((s) => s.names.includes(name));
  if (!list.length)
    throw new Error(
      `no side "${name}", there are ${ring.sides.map((s) => s.names[0]).join(", ")} on ${JSON.stringify(part.plan)}`,
    );
  return list.sort((a, b) => b.length - a.length);
}

/** What is fixed to a wall keeps clear of the plane of the wall round the corner. */
const EDGE = 0.015;

export const stops = (body: Body, side: Side, a: number, b: number): Stop[] =>
  spots(body.ring, side, a, b).map((s) => ({
    p: s.p,
    m: s.m,
    n: side.curved ? s.n : undefined,
    u: s.u,
  }));

/** Metres along a side; below 0 they count from its right end. */
const along = (side: Side, u: number) =>
  Math.min(Math.max(u < 0 ? side.length + u : u, 0), side.length);

/** The whole way round a part. */
export function around({ ring }: Body): Stop[] {
  let u = 0;
  const line = ring.p.map((p, i): Stop => {
    const q = ring.p[(i + 1) % ring.p.length];
    const stop = { p, m: ring.m[i], u };
    u += Math.hypot(q[0] - p[0], q[1] - p[1]);
    return stop;
  });
  return [...line, { ...line[0], u }];
}

function coatFor(
  site: Site,
  { color, skin }: { color?: string; skin?: string },
  wide: number,
  from: number,
): Coat {
  if (!skin) return plain(color ?? "#e8e6e0", { tall: site.tall });
  return coatOf(skinOf(site, skin), {
    storey: site.levels.storey(from),
    tall: site.tall,
    below: from,
    seed: site.seed + Math.round(wide * 7 + from * 3),
    wide,
  });
}

function frame(b: Builder, site: Site, body: Body, f: Frame) {
  const [side] = sidesOf(body, f.side ?? "front");
  const { bar = 1, out = 0.6, over = 0 } = f;
  const { deep = out + 0.05 } = f;
  const u0 = Math.max(along(side, f.u?.[0] ?? 0), EDGE);
  const u1 = Math.min(along(side, f.u?.[1] || side.length), side.length - EDGE);
  const y0 = f.from === undefined ? body.y0 : site.levels.at(f.from);
  const y1 = (f.to === undefined ? body.y1 : site.levels.at(f.to)) + over;
  const coat = coatFor(site, f, bar, 0);
  const d: P2 = [out - deep, out];
  // Above the roof and in front of open floors it shows its back as well.
  const back = over > 0;
  const post = (a: number) =>
    b.slab(stops(body, side, a, a + bar), d, [y0, y1], coat, {
      back,
      down: f.from !== undefined,
    });
  post(u0);
  post(u1 - bar);
  const beam = (y: number) =>
    b.slab(stops(body, side, u0 + bar, u1 - bar), d, [y, y + bar], coat, {
      back,
      ends: false,
    });
  beam(y1 - bar);
  if (f.closed) beam(y0);
}

function fins(b: Builder, site: Site, body: Body, f: Fins) {
  const { wide = 0.25, out = 0.45, over = 0 } = f;
  const coat = coatFor(site, f, wide, 0);
  const y0 = f.from === undefined ? body.y0 : site.levels.at(f.from);
  const y1 = (f.to === undefined ? body.y1 : site.levels.at(f.to)) + over;
  for (const side of sidesOf(body, f.side ?? "all")) {
    const n = Math.max(Math.round(side.length / (f.each ?? 3)), 1);
    const places =
      f.u?.map((u) => along(side, u)) ??
      Array.from({ length: n + 1 }, (_, i) => (side.length * i) / n);
    for (const u of places) {
      const a = Math.min(
        Math.max(u - wide / 2, EDGE),
        side.length - wide - EDGE,
      );
      b.slab(stops(body, side, a, a + wide), [-0.02, out], [y0, y1], coat, {
        back: over > 0,
        down: f.from !== undefined,
      });
    }
  }
}

function lines(b: Builder, site: Site, body: Body, l: Lines) {
  const { high = 0.3, out = 0.15, every = 1 } = l;
  const from = l.from ?? (body.part.from ?? 0) + every;
  const to = l.to ?? body.part.to ?? site.levels.count;
  const heights = [...(l.at ?? [])];
  if (!l.at) for (let k = from; k <= to + 1e-6; k += every) heights.push(k);
  const coat = coatFor(site, l, high, 0);
  const paths = l.side
    ? sidesOf(body, l.side).map((s) => stops(body, s, 0, s.length))
    : [around(body)];
  for (const k of heights) {
    const y = site.levels.at(k);
    for (const path of paths)
      b.slab(path, [-0.02, out], [y - high / 2, y + high / 2], coat, {
        ends: !!l.side,
      });
  }
}

function box(b: Builder, site: Site, body: Body, f: Box) {
  const [side] = sidesOf(body, f.side ?? "front");
  const line = stops(
    body,
    side,
    along(side, f.u[0]),
    along(side, f.u[1] || side.length),
  );
  const y: P2 = [site.levels.at(f.from), site.levels.at(f.to)];
  const wide = line[line.length - 1].u - line[0].u;
  const coat = coatFor(site, f, wide, f.from);
  const cap = f.skin
    ? plain(f.color ?? skinOf(site, f.skin).color ?? "#d8d4cb", site)
    : coat;
  const from = line[0].u;
  const front = line.map((s) => ({ ...s, u: s.u - from }));
  // The pattern counts from the lower edge, the paint of the lids does not.
  const v = coat.shift[1] ? 0 : y[0];
  const at = (s: Stop, d: number): P2 => [
    s.p[0] + s.m[0] * d,
    s.p[1] + s.m[1] * d,
  ];
  for (let i = 1; i < front.length; i++) {
    const [p, q] = [front[i - 1], front[i]];
    const soft = p.n && q.n ? ([p.n, q.n] as [P2, P2]) : undefined;
    b.face(at(p, f.out), at(q, f.out), y, [p.u, q.u], v, coat, soft);
  }
  const last = front[front.length - 1];
  b.face(at(front[0], 0), at(front[0], f.out), y, [0, f.out], v, coat);
  b.face(at(last, f.out), at(last, 0), y, [0, f.out], v, coat);
  b.slab(front, [0, f.out], [y[0], y[0]], cap, { ends: false, up: false });
  b.slab(front, [0, f.out], [y[1], y[1]], cap, { ends: false, down: false });
}

/** Points of a circle in the plane of a plate. */
const hole = ([u, y, r]: [number, number, number]) =>
  Array.from({ length: 24 }, (_, i): P2 => {
    const a = (i / 24) * Math.PI * 2;
    return [u + Math.cos(a) * r, y + Math.sin(a) * r];
  });

function plate(b: Builder, site: Site, body: Body, f: Plate) {
  const [side] = sidesOf(body, f.side ?? "front");
  const { out = 0, thick = 0.6, across } = f;
  const [s] = stops(body, side, 0, side.length);
  const n = body.ring.f[side.from];
  const way: P2 = [n[1], -n[0]];
  const start = s.p;
  const lift = (p: P2[]) => p.map(([u, h]): P2 => [u, body.y1 + h]);
  const points = lift(f.points);
  const holes = (f.holes ?? []).map((h) => lift(hole(h)));
  const coat = coatFor(site, f, 4, 0);
  if (across === undefined)
    b.plate(start, way, n, points, holes, [out - thick, out], coat);
  else {
    const u = along(side, across);
    const foot: P2 = [start[0] + way[0] * u, start[1] + way[1] * u];
    const d: P2 = [-thick / 2, thick / 2];
    b.plate(foot, n, [-way[0], -way[1]], points, holes, d, coat);
  }
}

/** Everything fixed to a part; `near` takes what is lost from sight early. */
export function dress(far: Builder, near: Builder, site: Site, body: Body) {
  const { part, put } = body;
  const [b, close] = [far.with(put), near.with(put)];
  for (const f of part.frames ?? []) frame(b, site, body, f);
  for (const f of part.fins ?? [])
    fins((f.far ?? (f.wide ?? 0.25) >= 0.8) ? b : close, site, body, f);
  for (const l of part.lines ?? [])
    lines((l.far ?? (l.high ?? 0.3) >= 1) ? b : close, site, body, l);
  for (const f of part.boxes ?? []) box(b, site, body, f);
  for (const f of part.plates ?? []) plate(b, site, body, f);
}
