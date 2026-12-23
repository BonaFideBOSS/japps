// Entrances of underground stations: horseshoe hoods with a golden shell, the
// copper wedges of BurJuman, low lopsided canopies and doors in a stone block.
// Shapes were read off photographs of each station. The origin is on the
// ground in the middle of the mapped outline; the doors look to +x.

import * as THREE from "three";
import {
  type Finish,
  finned,
  lamp,
  louvres,
  Model,
  metal,
  paint,
  panels,
  rect,
  stone,
  type Vec,
  weave,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";

const GOLD = panels("#b99568", 1.6, 1.1, 0, 0.45);
const EDGE = metal("#967a55", 0.3);
const RIM = panels("#8d9295", 2, 2.2, 0, 0.35);
const HOOP = paint("#80868a", 0.3);
const COPPER = panels("#9a7556", 1.05, 2.6, 0, 0.75);
const FLANK = finned("#b9bfc1", "#1c262d", 2.6, 1.5);
const ARCH = finned("#4b5256", "#2a343a", 2.2, 2.6);
const DOORS = finned("#6f777b", "#33434b", 1.45, 3);
const PORTAL = panels("#878b8d", 2.6, 1.1, 0, 0.5);
const PLINTH = paint("#c9c5bb", 0.25);
const STEEL = metal("#8f9699", 0.3);
const LID = paint("#cfcdc6", 0.1);
const SEAM = paint("#23262a");
const SLATS = louvres("#b4b7b6", 3, 0.3);
const SIGN = lamp("#1b2a4e", 0.35);
const LETTERS = lamp("#f3f5f8", 1);
const BAND = metal("#e2a83a", 0.4);
const GLASS = finned("#c3c9cb", "#2b3a42", 2.7, 1.95);
const WALL = stone("#cbb28d", 0.4);
const LATTICE = weave("#2a3238", "#6b5d4f", 0.6, 0.2);

const rad = Math.PI / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Row of steel posts that keeps cars off the doors. */
function bollards(m: Model, x: number, wide: number, n: number, z = 0) {
  m.fine = true;
  for (let k = 0; k < n; k++) {
    const at = z + ((k + 0.5) / n - 0.5) * wide;
    m.add(
      new THREE.CylinderGeometry(0.15, 0.15, 1.05, 10).translate(x, 0.5, at),
      STEEL,
    );
    for (const y of [0.35, 0.82])
      m.add(
        new THREE.CylinderGeometry(0.158, 0.158, 0.09, 10, 1, true).translate(
          x,
          y,
          at,
        ),
        BAND,
      );
  }
  m.fine = false;
}

/** Grey frame with sliding doors and the dark blue name board above them. */
function doorway(
  m: Model,
  x: number,
  w: number,
  h: number,
  z = 0,
  name = true,
) {
  const head = 1.05;
  m.box([x, 0, z], [0.5, h - head, w - 0.7], DOORS);
  for (const s of [1, -1])
    m.box([x + 0.1, 0, z + s * (w / 2 - 0.35)], [0.9, h - head, 0.7], PORTAL);
  m.box([x + 0.1, h - head, z], [0.95, head, w], PORTAL);
  if (!name) return;
  m.box([x + 0.58, h - 0.72, z], [0.06, 0.42, w * 0.84], SIGN);
  m.fine = true;
  // Two words of letters, one for each script.
  for (const [at, l] of [
    [-0.13, 0.17],
    [0.13, 0.13],
  ])
    m.box([x + 0.63, h - 0.61, z + at * w], [0.03, 0.2, l * w], LETTERS);
  m.box([x + 0.63, h - 0.6, z], [0.03, 0.18, 0.18], lamp("#2f9d57", 1));
  for (const at of [-0.24, 0, 0.24])
    m.box([x + 0.28, 0, z + at * (w - 0.7)], [0.08, h - head, 0.1], STEEL);
  m.fine = false;
}

export interface Hood {
  /** The two wide ones on the square at Union. */
  grand?: boolean;
  height?: number;
}

/**
 * A horseshoe that leans out over the doors, from which a golden shell falls
 * away to the ground behind: Sharaf DG, Al Rigga, Baniyas Square, City Centre
 * Deira and, much wider, Union.
 */
export function hoodGate(l: number, w: number, { grand, height }: Hood = {}) {
  const m = new Model(700);
  const a = grand ? w / 2 : Math.max(w, 7.2) / 2 + 0.35;
  const h = height ?? (grand ? 10.4 : Math.min(Math.max(a * 2.15, 7.6), 9));
  const low = grand ? 14 : 27;
  // Half an oval and what follows below its widest point, down to the feet.
  const rise = h / (1 + Math.sin(low * rad));
  const lift = h - rise;
  const over = Math.min(h * (grand ? 0.95 : 0.7), l * 0.34);
  const feet = l / 2 - over;
  const nose = -l / 2;
  const slope = Math.atan2(over, h);
  /** On the hoop: grown outwards, and pushed forwards square to its plane. */
  const hoop = (deg: number, grow = 0, push = 0): Vec => {
    const [c, s] = [Math.cos(deg * rad), Math.sin(deg * rad)];
    const up = lift + (rise + grow) * s;
    return [
      feet + (up / h) * over + push * Math.cos(slope),
      up - push * Math.sin(slope),
      (a + grow) * c,
    ];
  };
  const cols = grand ? 30 : 26;
  const ring = (
    [g0, p0]: Point,
    [g1, p1]: Point,
    finish: Finish,
    n = cols,
    from = -low,
    to = 180 + low,
  ) =>
    m.sheet(
      n,
      1,
      (u, v) => hoop(mix(from, to, u), mix(g0, g1, v), mix(p0, p1, v)),
      finish,
      [a * 5, Math.hypot(g1 - g0, p1 - p0)],
    );
  const face = grand ? 0.75 : 0.95;
  ring([0.08, -0.6], [0.08, 0], HOOP);
  ring([0.1, 0], [-0.42, 0.2], RIM);
  ring([-0.42, 0.2], [-0.42 - face, 0.02], HOOP);
  ring([-0.42 - face, 0.02], [-0.42 - face, -0.7], HOOP);
  const inner = 0.42 + face;

  // The door wall: a grey portal, and dark glass up to the copper vault.
  const wall = feet - 0.9;
  const door = grand ? 9 : Math.min(a * 1.36, 5.8);
  const top = grand ? 3.7 : 3.35;
  const vault: Point = grand ? [a * 0.62, 3.1] : [a * 0.74, 1.75];
  doorway(m, wall, door, top);
  m.sheet(
    14,
    1,
    (u, v) => {
      const d = u * Math.PI;
      return [
        wall - 0.1,
        top - 0.1 + vault[1] * Math.sin(d) * v,
        vault[0] * Math.cos(d),
      ];
    },
    ARCH,
  );
  // Copper lining from the hoop back to the vault over the doors.
  m.sheet(
    18,
    3,
    (u, v) => {
      const deg = mix(-4, 184, u);
      const d = Math.min(Math.max(deg, 0), 180) * rad;
      const [x, y, z] = hoop(deg, -inner, -0.6);
      const t = v ** 0.85;
      return [
        mix(x, wall, t),
        mix(y, top - 0.1 + vault[1] * Math.sin(d), t),
        mix(z, vault[0] * Math.cos(d), t),
      ];
    },
    COPPER,
    [grand ? 26 : 14.7, 7.8],
  );
  // Dark glass beside the portal.
  for (const s of [1, -1])
    m.sheet(
      1,
      1,
      (u, v) => [
        wall - 0.1,
        v * (top + 0.4),
        s * mix(door / 2, a * 0.93, s > 0 ? 1 - u : u),
      ],
      FLANK,
    );

  // The shell: arches that sink towards a round nose on the ground.
  const wide = (t: number) =>
    grand ? (1 - t ** 2.1) ** 0.72 : (1 - t ** 5) ** 0.5;
  const high = (t: number) =>
    (grand ? (1 - t) ** 0.92 * 0.93 : 1 - t * 0.8) * (1 - t ** 7) ** 0.5;
  const foot = 0.55;
  const skin = (t: number, deg: number, grow = 0): Vec => {
    const [hx, hy, hz] = hoop(deg, grow, -0.35);
    const k = (1 - t) ** 2;
    const [c, s] = [Math.cos(deg * rad), Math.sin(deg * rad)];
    // Behind the hoop the horseshoe turns into a plain arch on the plinth.
    const y = mix(foot + (h - foot + grow) * Math.max(s, 0), hy, k) - foot;
    return [
      mix(hx, nose, t),
      foot + y * high(t),
      mix((a + grow) * c, hz, k) * wide(t),
    ];
  };
  const hem = (t: number) =>
    (grand ? 40 : 52) * Math.max(1 - t / 0.72, 0) ** 1.1;
  const cover = (
    from: (t: number) => number,
    to: (t: number) => number,
    rows: number,
    finish: Finish,
    grow = 0,
    tall = a * 3.2,
  ) =>
    m.sheet(
      20,
      rows,
      (u, v) => {
        const t = Math.min(1 - (1 - u) ** 1.25, 0.9995);
        return skin(t, mix(from(t), to(t), v), grow);
      },
      finish,
      [l, tall],
    );
  cover(hem, (t) => 180 - hem(t), 14, GOLD, 0.1);
  const sill = (t: number) => (t < 0.3 ? -low * (1 - t / 0.3) : 0);
  cover(sill, (t) => hem(t) + 1.5, 4, FLANK, -0.12, 5);
  cover(
    (t) => 178.5 - hem(t),
    (t) => 180 - sill(t),
    4,
    FLANK,
    -0.12,
    5,
  );
  // The gold ends in a thin edge along the glass.
  for (const s of [1, -1])
    m.bar(
      Array.from({ length: 13 }, (_, i): Vec => {
        const t = (i / 12) * 0.74;
        const [x, y, z] = skin(t, hem(t), 0.06);
        return [x, y, s * z];
      }),
      0.09,
      EDGE,
      4,
    );
  // Low stone wall round the back.
  const kerb = Array.from({ length: 25 }, (_, i): Point => {
    const v = (i / 24) * 2 - 1;
    const t = 1 - Math.abs(v) ** 1.7;
    const [x, , z] = skin(Math.min(t, 0.9995), 0, 0.28);
    return [Math.min(x, feet - 0.7) - (t > 0.98 ? 0.3 : 0), Math.sign(v) * z];
  });
  m.solid(kerb, -0.5, foot, PLINTH, PLINTH);
  // Steel raking struts behind the glass flanks, where the hoop stands.
  m.fine = true;
  for (const s of grand ? [] : [1, -1])
    for (const k of [0.25, 0.5, 0.75]) {
      const [x, y, z] = hoop(mix(-6, 40, k), -inner + 0.1, -0.4);
      m.bar(
        [
          [x, y, s * z],
          [wall, y * 0.72, s * (door / 2 + 0.1)],
        ],
        0.07,
        STEEL,
        5,
      );
    }
  m.fine = false;
  bollards(m, feet + 1.6, a * 2.1, grand ? 9 : 5);
  return m;
}

/**
 * BurJuman: a kite of copper that rises from the doors to a sharp tip over a
 * tall glass hall. The low end with the doors is +x; the tip points to -x.
 */
export function copperWedge(l: number, w: number) {
  const m = new Model(900);
  const [tip, end] = [13, 5.1];
  /** Underside of the roof. */
  const under = (x: number) => mix(tip, end, (x / l + 0.5) ** 0.94);
  // Seen from above, by shares of the outline's length and width.
  const plan: Point[] = [
    [-0.5, -0.04],
    [-0.42, 0.2],
    [-0.29, 0.38],
    [-0.12, 0.49],
    [0.06, 0.5],
    [0.24, 0.43],
    [0.38, 0.24],
    [0.48, -0.06],
    [0.49, -0.26],
    [0.42, -0.42],
    [0.2, -0.5],
    [-0.06, -0.48],
    [-0.28, -0.36],
    [-0.42, -0.21],
  ];
  const n = plan.length;
  const rim = plan.map(([u, v]): Point => [u * l, v * w]);
  const thick = 1;
  const at = (i: number, y: number, grow = 0): Vec => {
    const [x, z] = rim[i % n];
    const k = 1 + (grow * 2) / w;
    return [x * k, under(x) + y, z * k];
  };
  // Edge: two golden strips that lean outwards with a dark gap between them.
  for (const [y0, g0, y1, g1, finish] of [
    [0, 0, 0.42, 0.22, EDGE],
    [0.42, 0.12, 0.52, 0.12, SEAM],
    [0.52, 0.24, thick, 0.1, GOLD],
  ] as [number, number, number, number, Finish][])
    for (let i = 0; i < n; i++)
      m.sheet(
        1,
        1,
        (u, v) => at(i + (1 - u), mix(y0, y1, v), mix(g0, g1, v)),
        finish,
      );
  const flat = (y: number, finish: Finish, grow: number, over: boolean) => {
    // A fan from the middle keeps the slope even.
    const g = new THREE.BufferGeometry();
    const p: number[] = [];
    for (let i = 0; i < n; i++) {
      const q = [at(i, y, grow), at(i + 1, y, grow)];
      if (over) q.reverse();
      p.push(0, under(0) + y + (over ? 0.5 : 0), 0, ...q[1], ...q[0]);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    m.add(g, finish);
  };
  flat(0, panels("#bf8d63", 3.1, 3.1, 0, 0.8), 0, false);
  flat(thick, panels("#b89a6b", 2.4, 2.4, 0, 0.4), 0.1, true);

  // The hall: glass walls that lean out to a tall corner below the tip.
  const hall: Point[] = [
    [-0.35, -0.1],
    [-0.24, 0.17],
    [0, 0.34],
    [0.26, 0.3],
    [0.35, -0.05],
    [0.28, -0.31],
  ];
  const lean = 1.07;
  const corner = (i: number, v: number): Vec => {
    const [x, z] = [hall[i % 6][0] * l, hall[i % 6][1] * w];
    const k = mix(1, lean, v);
    return [x * k, mix(-0.4, under(x * k) + 0.05, v), z * k];
  };
  for (let i = 0; i < 6; i++) {
    const [p, q] = [corner(i + 1, 0), corner(i, 0)];
    const long = Math.hypot(p[0] - q[0], p[2] - q[2]);
    m.sheet(
      6,
      4,
      (u, v) => {
        const [a, b] = [corner(i + 1, v), corner(i, v)];
        return [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
      },
      // Slats close the side towards the road.
      i === 1 || i === 2 ? SLATS : GLASS,
    );
    // Posts at the corners, and raking ones along the glass.
    const count = Math.round(long / 4);
    for (let k = 0; k < count; k++) {
      m.fine = k > 0;
      const t = k / count;
      const [a, b] = [0, 1].map((v): Vec => {
        const [c, d] = [corner(i, v), corner(i + 1, v)];
        return [mix(c[0], d[0], t), mix(c[1], d[1], t), mix(c[2], d[2], t)];
      });
      m.bar([a, b], k ? 0.1 : 0.24, STEEL, k ? 4 : 6);
    }
    m.fine = false;
    m.bar([corner(i, 0), corner(i + 1, 0)], 0.35, STEEL, 4);
  }
  // The doors stand in a leaning grey frame on the long side, near the low end.
  const [a, b] = [corner(5, 0), corner(6, 0)];
  const turn = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  const t = 0.24;
  m.at(mix(a[0], b[0], t), 0, mix(a[2], b[2], t), turn - Math.PI / 2, () => {
    doorway(m, 0.9, 7.6, 3.9);
    m.box([0, 0, 0], [1.4, 3.9, 7.6], PORTAL);
    bollards(m, 4.2, 12, 8);
  });
  // A second pair looks along the axis.
  const [c, d] = [corner(4, 0), corner(5, 0)];
  const side = Math.atan2(-(d[2] - c[2]), d[0] - c[0]);
  m.at((c[0] + d[0]) / 2, 0, (c[2] + d[2]) / 2, side - Math.PI / 2, () =>
    doorway(m, 0.4, 4.6, 3.4, 0, false),
  );
  return m;
}

/**
 * A low roof that stays flat on one side and curls down to the street on the
 * other: Salah Al Din and the mall side of City Centre Deira. The flat side is
 * +z, or -z with `side` -1.
 */
export function flatCanopy(l: number, w: number, side: 1 | -1 = 1) {
  const m = new Model(700);
  const h = 5.3;
  const reach = w / 2 + 0.9;
  // The flat lip hangs far out over the pavement.
  const lip = reach + 1.7;
  const curl = Math.min(w * 0.42, 3.6);
  const hem = 2.7;
  /** The section from the flat lip over the top and down the curl; s in 0..1. */
  const section = (s: number): Point => {
    const bend = 0.52;
    if (s < bend)
      return [
        mix(lip, curl - reach, s / bend),
        h - 0.62 + 0.62 * Math.sin((s / bend) * 90 * rad),
      ];
    const d = ((s - bend) / (1 - bend)) * 96 * rad;
    return [
      curl - reach - curl * Math.sin(d),
      h - (h - hem) * (1 - Math.cos(d)),
    ];
  };
  /** t runs from the mouth to the nose behind. */
  const skin = (s: number, t: number, drop = 0): Vec => {
    // `drop` is measured square to the section, towards the doors.
    const [p, q] = [section(Math.max(s - 0.02, 0)), section(s + 0.02)];
    const [dz, dy] = [q[0] - p[0], q[1] - p[1]];
    const k = drop / Math.hypot(dz, dy);
    const [z, y] = section(s).map((c, i) => c + (i ? dz : -dy) * k);
    const slim = (1 - t ** 3.4) ** 0.62;
    const sink = 1 - 0.74 * t ** 1.9;
    // The lip narrows to the walls soon after the mouth.
    const tuck =
      z > 0 ? 1 - (1 - w / 2 / lip) * Math.min(t / 0.34, 1) ** 1.4 : 1;
    // The curl comes lower towards the back.
    const down =
      s > 0.52 ? ((s - 0.52) / 0.48) ** 1.5 * 1.9 * Math.min(t * 2.4, 1) : 0;
    const [zz, yy] = [z * slim * tuck, Math.max((y - down) * sink, 0.5)];
    return [
      mix(l / 2 + (s > 0.6 ? (s - 0.6) * 1.6 : 0), -l / 2, t),
      yy,
      side * zz,
    ];
  };
  const strip = (
    rows: number,
    from: number,
    to: number,
    finish: Finish,
    drop: number,
    out: boolean,
    size: [number, number],
  ) =>
    m.sheet(
      24,
      rows,
      (u, v) => skin(out === side > 0 ? u : 1 - u, mix(from, to, v), drop),
      finish,
      size,
    );
  const thick = 0.78;
  strip(16, 0.012, 0.9995, GOLD, 0, false, [w * 1.5, l]);
  // Copper below, as far back as the doors.
  strip(3, 0, 0.17, panels("#a87e5e", 1.15, 4.6, 0, 0.8), thick, true, [
    w * 1.5,
    4.6,
  ]);
  // The front edge: gold, a dark gap, gold again.
  const front = (y0: number, y1: number, push: number, finish: Finish) =>
    m.sheet(
      24,
      1,
      (u, v) => {
        const [x, y, z] = skin(side > 0 ? 1 - u : u, 0, mix(y0, y1, v));
        return [x + push, y, z];
      },
      finish,
      [w * 1.5, y1 - y0],
    );
  front(thick, 0.46, 0.05, EDGE);
  front(0.5, 0.32, -0.12, SEAM);
  front(0.36, -0.04, 0.12, GOLD);
  m.sheet(
    1,
    6,
    (u, v) => {
      const [x, y, z] = skin(0, v * 0.6);
      return [x, y - u * thick, z];
    },
    EDGE,
  );

  // Dark glass with steel bars under the roof, back to the nose.
  const wall = l / 2 - 3.4;
  const from = (l / 2 - wall) / l;
  /** Glass below the point s of the section, leaning out a little. */
  const pane = (s: number, t: number, v: number): Vec => {
    const [x, y, z] = skin(s, t, thick * 0.7);
    // Walls keep to the outline, whatever hangs over them.
    const edge = (w / 2 - 0.2) * (1 - t ** 3.4) ** 0.62;
    const inset = Math.max(Math.min(z, edge), -edge) * (0.94 + 0.06 * v);
    return [t === from ? wall : x, mix(-0.4, y, v), inset];
  };
  for (const s of [0, 1])
    m.sheet(12, 3, (u, v) => pane(s, mix(from, 0.985, u), v), FLANK);
  m.sheet(20, 2, (u, v) => pane(u, from, v), FLANK);
  const [p, q] = [pane(0, from, 0), pane(1, from, 0)];
  const door = Math.min(w * 0.68, 5.6);
  const mid = (p[2] + q[2]) / 2;
  doorway(m, wall + 0.3, door, 3.3, mid);
  bollards(m, l / 2 + 0.6, w * 1.05, 5, mid);
  return m;
}

/**
 * Union: long low blocks beside the eastern hood, clad in broad grey panels
 * with round ends.
 */
export function panelBlock(l: number, w: number) {
  const m = new Model(500);
  const r = w / 2;
  const ends = Array.from({ length: 24 }, (_, i): Point => {
    const d = ((i + 0.5) / 24) * Math.PI * 2;
    return [
      Math.sign(Math.cos(d)) * (l / 2 - r) + Math.cos(d) * r,
      Math.sin(d) * r,
    ];
  });
  m.solid(ends, -0.4, 2.5, panels("#c4c6c4", 2.4, 1.25, 0, 0.35), LID);
  m.fine = true;
  m.solid(
    ends.map(([x, z]): Point => [x * 0.97, z * 0.82]),
    2.5,
    2.7,
    SLATS,
    SLATS,
  );
  m.fine = false;
  return m;
}

/**
 * Gold Souq: two pairs of doors in the ground floor of a sandstone block, with
 * a flat roof of slats and pattern screens above. Stands before the wall of
 * the building; `w` runs along it.
 */
export function stoneDoors(l: number, w: number) {
  const m = new Model(600);
  const [back, front] = [-l / 2, l / 2];
  const h = 11;
  const pier = 1.5;
  for (const s of [1, 0, -1])
    m.solid(
      rect(l, pier).map(([x, z]): Point => [x, z + s * (w / 2 - pier / 2)]),
      -0.5,
      h,
      WALL,
      WALL,
    );
  m.box([0, h, 0], [l, 1.2, w], WALL);
  const bay = (w - pier * 3) / 2;
  const face = front - 1.3;
  for (const s of [1, -1]) {
    const z = s * (bay / 2 + pier / 2);
    m.box([face - 0.3, 0, z], [0.5, 4.3, bay], ARCH);
    m.box([face - 0.3, 5.3, z], [0.5, h - 5.3, bay * 0.7], ARCH);
    for (const e of [1, -1])
      m.box(
        [face - 0.2, 4.3, z + e * bay * 0.425],
        [0.5, h - 4.3, bay * 0.15],
        LATTICE,
      );
    m.box([face - 0.1, 4.3, z], [0.5, 1, bay], ARCH);
    m.box([face, 0, z], [0.3, 2.7, bay * 0.8], DOORS);
    m.box(
      [face + 0.3, 2.75, z],
      [0.35, 0.72, bay * 0.98],
      paint("#e2e3df", 0.4),
    );
    m.box([face + 0.5, 2.92, z], [0.05, 0.38, bay * 0.96], SIGN);
    m.fine = true;
    for (const [at, k] of [
      [-0.1, 0.13],
      [0.1, 0.1],
    ])
      m.box([face + 0.54, 3.02, z + at * bay], [0.03, 0.18, k * bay], LETTERS);
    m.fine = false;
    // Brackets carry the slats.
    m.box([front + 0.4, 5.02, z + (s * bay) / 2], [3.2, 0.3, 0.14], SEAM);
    m.box([front + 0.4, 5.02, z - (s * bay) / 2], [3.2, 0.3, 0.14], SEAM);
  }
  const deck = w - pier * 0.4;
  m.box([front + 2, 5.02, 0], [0.12, 0.3, deck], SEAM);
  m.box([front - 1.1, 5.02, 0], [0.12, 0.3, deck], SEAM);
  m.box(
    [front + 0.45, 5.2, 0],
    [3, 0.05, deck],
    weave("#8a7a68", "#3a3632", 0.5, 0.15),
  );
  bollards(m, front + 3.4, w * 0.94, 9);
  m.box([back + 0.1, 0, 0], [0.2, h, w], WALL);
  return m;
}
