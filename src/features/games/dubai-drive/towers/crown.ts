// What stands on the roofs of described towers, and the gardens on their podiums.
import { slopes } from "../homes/skeleton";
import { TILES } from "../mesh";
import { type Body, type Site, skinOf } from "./body";
import type { Builder, Stop } from "./build";
import { type Coat, coatOf, plain, rgb } from "./paint";
import { degrees, ringOf, wider } from "./plan";
import { around } from "./trim";
import type { Crown, Garden, P2 } from "./words";

const CROWN = "#e8e6e0";

/** Plan of a thing on the roof: its own, or that of the part, made wider. */
function shapeOf(body: Body, c: Crown): P2[] {
  const { out = 0, at = [0, 0], turn = 0 } = c;
  if (c.plan === undefined) {
    const { p } = body.ring;
    return out ? wider(p, out) : p;
  }
  const { p } = ringOf({ plan: c.plan, sides: "" });
  const [cos, sin] = [Math.cos(degrees(turn)), Math.sin(degrees(turn))];
  return p.map(
    ([x, z]): P2 => [at[0] + x * cos + z * sin, at[1] + z * cos - x * sin],
  );
}

/** A closed line around a plan. */
export function edgeOf(p: P2[]): Stop[] {
  let u = 0;
  const n = p.length;
  const way = (i: number): P2 => {
    const [a, b] = [p[(i + n) % n], p[(i + 1) % n]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  const line = p.map((c, i): Stop => {
    const [v, w] = [way(i - 1), way(i)];
    const k = 1 / Math.max(1 + v[0] * w[0] + v[1] * w[1], 0.4);
    const stop = { p: c, m: [(v[0] + w[0]) * k, (v[1] + w[1]) * k] as P2, u };
    const next = p[(i + 1) % n];
    u += Math.hypot(next[0] - c[0], next[1] - c[1]);
    return stop;
  });
  return [...line, { ...line[0], u }];
}

/** A bar between two points with a square section. */
function rod(
  b: Builder,
  [a, ya]: [P2, number],
  [c, yc]: [P2, number],
  wide: number,
  coat: Coat,
) {
  const [dx, dz] = [c[0] - a[0], c[1] - a[1]];
  const long = Math.hypot(dx, dz, yc - ya);
  const flat = Math.hypot(dx, dz);
  const h = wide / 2;
  // Two directions across the rod.
  const side: P2 = flat > 0.01 ? [-dz / flat, dx / flat] : [1, 0];
  const up: [P2, number] =
    flat > 0.01
      ? [
          [
            (-dx / flat) * ((yc - ya) / long),
            (-dz / flat) * ((yc - ya) / long),
          ],
          flat / long,
        ]
      : [[0, 1], 0];
  const corner = ([p, y]: [P2, number], i: number, j: number): [P2, number] => [
    [
      p[0] + (side[0] * i + up[0][0] * j) * h,
      p[1] + (side[1] * i + up[0][1] * j) * h,
    ],
    y + up[1] * j * h,
  ];
  const turns = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (let k = 0; k < 4; k++) {
    const [[i, j], [u, v]] = [turns[(k + 1) % 4], turns[k]];
    b.sheet(
      [
        corner([a, ya], i, j),
        corner([a, ya], u, v),
        corner([c, yc], u, v),
        corner([c, yc], i, j),
      ],
      coat,
      coat.look[0] > 0,
      [wide, long],
    );
  }
}

function crane(b: Builder, body: Body, c: Crown, tall: number) {
  const { at = [0, 0], high = 20, arm = 45, turn = 0 } = c;
  const color = c.color ?? "#d9b02c";
  const lattice = coatOf(
    { is: "wall", color },
    { storey: 2, tall, below: 0, seed: 0, wide: 2 },
  );
  lattice.look = [14, 0, 0, 0];
  lattice.fit = [200, 200, 255, 0];
  const solid = plain(color, { tall });
  const foot = c.up === undefined ? body.y1 : c.up;
  const top = body.y1 + high;
  const way: P2 = [Math.sin(degrees(turn)), Math.cos(degrees(turn))];
  const reach = (d: number): P2 => [at[0] + way[0] * d, at[1] + way[1] * d];
  rod(b, [at, foot], [at, top], 2, lattice);
  rod(b, [reach(2), top + 0.8], [reach(arm), top + 0.8], 1.6, lattice);
  rod(b, [reach(-2), top + 0.8], [reach(-15), top + 0.8], 1.6, lattice);
  rod(b, [at, top], [at, top + 8], 1.4, lattice);
  const cable = plain("#4a4a48", { tall });
  rod(b, [reach(0), top + 8], [reach(arm * 0.62), top + 1.6], 0.12, cable);
  rod(b, [reach(0), top + 8], [reach(-14), top + 1.6], 0.12, cable);
  // Counterweight and the driver's cabin.
  rod(
    b,
    [reach(-13), top - 1.2],
    [reach(-13), top + 0.4],
    2.6,
    plain("#8d8a84"),
  );
  const beside: P2 = [at[0] + way[1] * 1.7, at[1] - way[0] * 1.7];
  rod(b, [beside, top - 2.2], [beside, top], 1.5, solid);
  rod(b, [reach(arm * 0.7), top - 14], [reach(arm * 0.7), top], 0.1, cable);
  // Red lamps warn aircraft.
  const red = plain("#e0301e", { tall, glow: 15 });
  for (const [d, y] of [
    [0, top + 8],
    [arm, top + 1.6],
    [-15, top + 1.6],
  ])
    rod(b, [reach(d), y], [reach(d), y + 0.6], 0.6, red);
}

function dome(b: Builder, at: P2, y: number, r: number, h: number, coat: Coat) {
  const [rows, sides] = [7, 20];
  const point = (i: number, k: number): [P2, number] => {
    const [a, e] = [-(i / sides) * Math.PI * 2, (k / rows) * (Math.PI / 2)];
    const c = Math.cos(e) * r;
    return [
      [at[0] + Math.cos(a) * -c, at[1] + Math.sin(a) * -c],
      y + Math.sin(e) * h,
    ];
  };
  for (let k = 0; k < rows; k++)
    for (let i = 0; i < sides; i++) {
      const start = b.mesh.count;
      b.sheet(
        [point(i, k), point(i + 1, k), point(i + 1, k + 1), point(i, k + 1)],
        coat,
      );
      for (const [n, [u, v]] of [
        [i, k],
        [i + 1, k],
        [i + 1, k + 1],
        [i, k + 1],
      ].entries()) {
        const [p] = point(u, v);
        const e = (v / rows) * (Math.PI / 2);
        const [q, w] = [b.put(at, y), b.put(p, y)];
        const l = Math.hypot(w[0] - q[0], w[1] - q[1]) || 1;
        b.mesh.smooth.set(start + n, [
          ((w[0] - q[0]) / l) * Math.cos(e) * 127,
          Math.sin(e) * 127,
          ((w[1] - q[1]) / l) * Math.cos(e) * 127,
        ]);
      }
    }
}

/** One thing on the roof of a part. */
export function crown(
  far: Builder,
  near: Builder,
  site: Site,
  body: Body,
  c: Crown,
) {
  const { tall } = site;
  const [b, close] = [far.with(body.put), near.with(body.put)];
  const { up = 0, at = [0, 0], color = CROWN } = c;
  const y = body.y1 + up;
  const paint = plain(color, { tall });
  switch (c.is) {
    case "box": {
      // Built like a part of its own that begins on this roof.
      const high = c.high ?? 4;
      const p = shapeOf(body, c);
      const line = edgeOf(p);
      const coat = c.skin
        ? coatOf(skinOf(site, c.skin), {
            storey: high / Math.max(Math.round(high / 3.5), 1),
            tall,
            below: 1,
            seed: site.seed,
            wide: 8,
          })
        : paint;
      for (let i = 1; i < line.length; i++) {
        const [q, r] = [line[i - 1], line[i]];
        const v = coat.shift[1] ? 0 : y;
        b.face(q.p, r.p, [y, y + high], [0, r.u - q.u], v, coat);
      }
      const roof = c.skin ? (skinOf(site, c.skin).color ?? CROWN) : color;
      b.lid(p, y + high, plain(roof, { tall }));
      if (up) b.lid(p, y, plain(roof, { tall }), true);
      return;
    }
    case "wedge":
      wedge(b, site, body, c, y);
      return;
    case "lid": {
      const p = shapeOf(body, c);
      const thick = c.thick ?? 0.6;
      b.slab(edgeOf(p), [0, 0], [y, y + thick], paint, {
        up: false,
        down: false,
        ends: false,
      });
      b.lid(p, y + thick, paint);
      b.lid(p, y, paint, true);
      if (c.each) posts(b, body, c, body.y1, y, paint);
      return;
    }
    case "screen": {
      const { high = 4, out = 0, thick = 0.4 } = c;
      const line =
        c.plan === undefined ? around(body) : edgeOf(shapeOf(body, c));
      const coat = c.skin
        ? coatOf(skinOf(site, c.skin), {
            storey: high,
            tall,
            below: 1,
            seed: site.seed,
            wide: line[line.length - 1].u,
          })
        : paint;
      b.slab(line, [out - thick, out], [y, y + high], coat, {
        ends: false,
        back: true,
        down: up > 0,
      });
      return;
    }
    case "posts":
      posts(b, body, c, body.y1, y + (c.high ?? 3), paint);
      return;
    case "spire": {
      const { high = 15, wide = 0.6 } = c;
      const n = 8;
      const ring = (r: number, k: number): P2 => {
        const a = (k / n) * Math.PI * 2;
        return [at[0] - Math.sin(a) * r, at[1] - Math.cos(a) * r];
      };
      for (let k = 0; k < n; k++)
        b.sheet(
          [
            [ring(wide / 2, k), y],
            [ring(wide / 2, k + 1), y],
            [ring(0.05, k + 1), y + high],
            [ring(0.05, k), y + high],
          ],
          plain(color, { tall, sheen: 8 }),
        );
      return;
    }
    case "dome":
      dome(b, at, y, (c.wide ?? 10) / 2, c.high ?? (c.wide ?? 10) / 2, paint);
      return;
    case "helipad": {
      const r = (c.wide ?? 20) / 2;
      const p = ringOf({ plan: r * 2, sides: "" }).p.map(
        ([x, z]): P2 => [at[0] + x, at[1] + z],
      );
      b.slab(edgeOf(p), [0, 0], [y, y + 0.6], paint, {
        up: false,
        down: false,
        ends: false,
      });
      b.lid(p, y + 0.6, plain("#5d6163", { tall }));
      b.lid(p, y, paint, true);
      rod(b, [at, body.y1 - 1], [at, y], 2.4, paint);
      return;
    }
    case "pergola":
      pergola(b, close, body, c, y, paint);
      return;
    case "comb":
      // Blades that stand across the roof from edge to edge.
      for (const [p, q] of across(shapeOf(body, c), c.each ?? 2))
        blade(b, p, q, [y, y + (c.high ?? 4)], c.wide ?? 0.3, paint);
      return;
    case "crane":
      crane(b, body, c, tall);
      return;
    case "hip":
      hip(b, body, c, y);
      return;
  }
}

/** A body whose four upper corners lie at heights of their own. */
function wedge(b: Builder, site: Site, body: Body, c: Crown, y: number) {
  const p = shapeOf(body, c);
  const [fl, fr, br, bl] = c.corners ?? [4, 4, 0, 0];
  // Plans begin at the front left and run on to the right.
  const tops = [fl, fr, br, bl].map((h) => y + h);
  const { tall, seed } = site;
  const cap = plain(c.color ?? CROWN, { tall });
  const wall = c.skin
    ? coatOf(skinOf(site, c.skin), {
        storey: 3.6,
        tall,
        below: 1,
        seed,
        wide: 9,
      })
    : cap;
  p.forEach((a, i) => {
    const k = (i + 1) % p.length;
    const d = p[k];
    const wide = Math.hypot(d[0] - a[0], d[1] - a[1]);
    const v = wall.shift[1] ? 0 : y;
    b.skew(a, d, [y, y], [tops[i % 4], tops[k % 4]], wide, {
      ...wall,
      shift: [wall.shift[0], wall.shift[1] + v - y],
    });
  });
  // Two triangles make a crease where the corners do not lie in one plane.
  const top = p.map((q, i): [P2, number] => [q, tops[i % 4]]);
  for (const t of [
    [top[0], top[1], top[2]],
    [top[0], top[2], top[3]],
  ])
    b.slope(
      t,
      t.map(([q]) => q),
      cap,
    );
}

function posts(
  b: Builder,
  body: Body,
  c: Crown,
  y0: number,
  y1: number,
  coat: Coat,
) {
  const p = c.plan === undefined ? body.ring.p : shapeOf(body, c);
  const line = edgeOf(wider(p, -0.6));
  const wide = c.wide ?? 0.5;
  for (let i = 1; i < line.length; i++) {
    const [a, d] = [line[i - 1], line[i]];
    const long = d.u - a.u;
    const n = Math.max(Math.round(long / (c.each ?? 6)), long > 3 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const at: P2 = [
        a.p[0] + (d.p[0] - a.p[0]) * t,
        a.p[1] + (d.p[1] - a.p[1]) * t,
      ];
      rod(b, [at, y0], [at, y1], wide, coat);
    }
  }
}

/** Slats on a frame, open to the sky. */
function pergola(
  b: Builder,
  close: Builder,
  body: Body,
  c: Crown,
  y: number,
  coat: Coat,
) {
  const p = shapeOf(body, c);
  const { thick = 0.4, each = 1.2 } = c;
  b.slab(edgeOf(p), [-0.5, 0], [y, y + thick], coat, {
    ends: false,
    back: true,
  });
  posts(b, body, { ...c, each: 6 }, body.y1, y, coat);
  const thin = Math.min(thick * 0.6, 0.25);
  for (const [q, r] of across(p, each))
    rod(close, [q, y + thick / 2], [r, y + thick / 2], thin, coat);
}

/** Lines across an outline, square to its longest side. */
function across(p: P2[], each: number): [P2, P2][] {
  let [best, way] = [0, [1, 0] as P2];
  p.forEach((a, i) => {
    const d = p[(i + 1) % p.length];
    const l = Math.hypot(d[0] - a[0], d[1] - a[1]);
    if (l > best) [best, way] = [l, [(d[0] - a[0]) / l, (d[1] - a[1]) / l]];
  });
  const side: P2 = [way[1], -way[0]];
  const dot = (v: P2, w: P2) => v[0] * w[0] + v[1] * w[1];
  const spread = p.map((v) => dot(v, way));
  const [low, high] = [Math.min(...spread), Math.max(...spread)];
  const n = Math.max(Math.round((high - low) / each), 1);
  const out: [P2, P2][] = [];
  for (let k = 0; k < n; k++) {
    const u = low + ((k + 0.5) * (high - low)) / n;
    const hits: number[] = [];
    p.forEach((a, i) => {
      const d = p[(i + 1) % p.length];
      const [s, t] = [dot(a, way) - u, dot(d, way) - u];
      if (s > 0 === t > 0) return;
      const f = s / (s - t);
      hits.push(
        dot([a[0] + (d[0] - a[0]) * f, a[1] + (d[1] - a[1]) * f], side),
      );
    });
    hits.sort((v, w) => v - w);
    const spot = (v: number): P2 => [
      way[0] * u + side[0] * v,
      way[1] * u + side[1] * v,
    ];
    for (let i = 1; i < hits.length; i += 2)
      out.push([spot(hits[i - 1]), spot(hits[i])]);
  }
  return out;
}

/** A thin upright wall between two points, seen from both sides. */
function blade(
  b: Builder,
  p: P2,
  q: P2,
  y: [number, number],
  wide: number,
  coat: Coat,
) {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  const m: P2 = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
  const line = [
    { p, m, u: 0 },
    { p: q, m, u: l },
  ];
  b.slab(line, [-wide / 2, wide / 2], y, coat, { back: true, down: false });
}

/** A tiled roof with a slope over every wall. */
function hip(b: Builder, body: Body, c: Crown, y: number) {
  const { out = 1, high = 4 } = c;
  const p = c.plan === undefined ? wider(body.top, out) : shapeOf(body, c);
  const faces = slopes(p.flat());
  const [r, g, bl] = rgb(c.color ?? "#8a6a52");
  const tiles: Coat = { ...plain("#000000"), color: [r, g, bl, TILES] };
  b.lid(p, y, plain("#d8d0c0"), true);
  if (!faces) return;
  let top = 0;
  for (const f of faces)
    for (let i = 2; i < f.p.length; i += 3) top = Math.max(top, f.p[i]);
  const steep = high / (top || 1);
  for (const { p: q, way } of faces) {
    const points: [P2, number][] = [];
    for (let i = 0; i < q.length; i += 3)
      points.push([[q[i], q[i + 1]], y + q[i + 2] * steep]);
    const uv = points.map(
      ([[u, v], h]): P2 => [
        u * way[0] + v * way[1],
        ((h - y) / steep) * Math.hypot(1, steep),
      ],
    );
    b.slope(points, uv, tiles);
  }
}

/** Pool, lawn and palms on a roof; palms come back as x, z in the tile. */
export function garden(b0: Builder, body: Body, g: Garden, tall: number) {
  const b = b0.with(body.put);
  const y = body.y1 + 0.03;
  const [ax, az] = g.at ?? [0, 0];
  const sheet = (w: number, d: number, lift: number, coat: Coat) =>
    b.slab(
      edgeOf(
        (
          [
            [-w, d],
            [w, d],
            [w, -d],
            [-w, -d],
          ] as P2[]
        ).map(([u, v]): P2 => [ax + u / 2, az + v / 2]),
      ),
      [-0.3, 0],
      [y, y + lift],
      coat,
      { ends: false },
    );
  if (g.pool) {
    const [w, d] = g.pool;
    sheet(w + 1.6, d + 1.6, 0.12, plain("#d9d3c6", { tall }));
    b.lid(
      (
        [
          [-w, d],
          [w, d],
          [w, -d],
          [-w, -d],
        ] as P2[]
      ).map(([u, v]): P2 => [ax + u / 2, az + v / 2]),
      y + 0.08,
      plain("#3fa9bd", { tall, sheen: 13, glow: 1 }),
    );
  }
  const palms: P2[] = [];
  if (g.palms) {
    // In a row behind the parapet, evenly spaced.
    const line = edgeOf(wider(body.ring.p, -2.5));
    const long = line[line.length - 1].u;
    for (let k = 0; k < g.palms; k++) {
      const u = ((k + 0.5) / g.palms) * long;
      const i = line.findIndex((s) => s.u >= u);
      const [p, q] = [line[i - 1], line[i]];
      const t = (u - p.u) / (q.u - p.u || 1);
      palms.push(
        body.put(
          [p.p[0] + (q.p[0] - p.p[0]) * t, p.p[1] + (q.p[1] - p.p[1]) * t],
          y,
        ),
      );
    }
  }
  return palms;
}
