// Marina Terrace: half a drum of blue-green glass towards the basin, cut open on
// a slant at the top, with a flat white wall on its back.
import { facade, lamp, leaf, type Model, metal, paint, type Vec } from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  fit,
  floors,
  from,
  on,
  type Side,
  shop,
  type Tower,
} from "./marina-north-kit";

const STOREY = 3.62;
const FOOT = 13;
/** Top of the white shell, and of the glass drum on its back. */
const SHELL = 129;
const TOP = 163;
/** Middle of the flat wall; the drum bulges towards the basin. */
const HEADING = (79 * Math.PI) / 180;
const AT: Side = {
  x: 514.05,
  z: -730.25,
  turn: Math.atan2(Math.sin(HEADING), -Math.cos(HEADING)),
  w: 41,
  heading: 79,
};
/** Half axes of the shell and of the glass drum inside it. */
const OUT: Point = [20.5, 25.2];
const DRUM: Point = [17.6, 23.6];

const white = paint("#cdd3d5", 0.18);
const teal = facade("#6f9aa3", "#5fa3ab", {
  pane: 1.5,
  storey: STOREY,
  band: 0.08,
  pier: 0.05,
  depth: 0.06,
});
const rooms = facade("#cdd3d5", "#38525a", {
  pane: 4.6,
  storey: STOREY,
  band: 0.4,
  pier: 0.04,
  depth: 1.3,
});
const windows = facade("#cdd3d5", "#3b555f", {
  pane: 4.7,
  storey: STOREY,
  band: 0.62,
  pier: 0.66,
  depth: 0.25,
});

/** Points of an oval from one angle to another; 90 degrees is the front. */
const bend = ([a, b]: Point, from: number, to: number, steps: number) =>
  Array.from({ length: steps + 1 }, (_, i): Point => {
    const t = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [a * Math.cos(t), b * Math.sin(t)];
  });
/** Upright wall along a path, its pattern counted from the ground. */
const upright = (
  m: Model,
  path: Point[],
  y0: number,
  y1: number | ((p: Point) => number),
  finish: Parameters<Model["sheet"]>[3],
) =>
  m.sheet(
    path.length - 1,
    1,
    (u, v): Vec => {
      const p = path[Math.round(u * (path.length - 1))];
      const top = typeof y1 === "number" ? y1 : y1(p);
      return [p[0], y0 + (top - y0) * v, p[1]];
    },
    finish,
  );

/** The slant that cuts the drum: low at the front, level with the back wall. */
const LOW = SHELL + 1.5;
const slant = (z: number) => {
  const t = (DRUM[1] - z) / (DRUM[1] - 2);
  return LOW + (TOP - LOW) * Math.min(1, Math.max(0, t));
};

function crown(m: Model) {
  const ring = bend(DRUM, 180, 0, 36);
  upright(m, ring, SHELL - 3, ([, z]) => slant(z), teal);
  // The cut itself, spread between both halves of the rim.
  const half = bend(DRUM, 90, 4.86, 18);
  const lift = 0.02;
  m.sheet(
    1,
    half.length - 1,
    (u, v): Vec => {
      const [x, z] = half[Math.round(v * (half.length - 1))];
      return [x * (u * 2 - 1), slant(z) + lift, z];
    },
    facade("#8fb0ba", "#a5ccd6", {
      pane: 2.2,
      storey: 1.6,
      band: 0.06,
      pier: 0.03,
      depth: 0.04,
    }),
  );
  // A white rim along the cut, broad below and slender above.
  const f = new Faces();
  const rise = (TOP - LOW) / (DRUM[1] - 2);
  const n: Point = [1 / Math.hypot(1, rise), rise / Math.hypot(1, rise)];
  const on = ([x, z]: Point, up: number): Vec => [
    x,
    slant(z) + up * n[0],
    z + up * n[1],
  ];
  for (const s of [-1, 1])
    for (let i = 4; i < half.length; i++) {
      const [a, b] = [half[i - 1], half[i]];
      const inner = ([x, z]: Point, k: number): Point => {
        const wide = 2.6 - (1.5 * k) / half.length;
        const l = Math.hypot(x / DRUM[0] ** 2, z / DRUM[1] ** 2);
        return [
          x - (wide * x) / DRUM[0] ** 2 / l,
          z - (wide * z) / DRUM[1] ** 2 / l,
        ];
      };
      const [c, d] = [inner(a, i - 1), inner(b, i)];
      const m_ = ([x, z]: Point): Point => [x * s, z];
      const q = [a, b, d, c].map((p) => on(m_(p), 0.35));
      const w = [a, b].map((p) => on(m_([p[0] * 1.02, p[1] * 1.02]), -1.1));
      if (s > 0) {
        f.quad(q[0], q[1], q[2], q[3]);
        f.quad(w[0], w[1], q[1], q[0]);
      } else {
        f.quad(q[1], q[0], q[3], q[2]);
        f.quad(w[1], w[0], q[0], q[1]);
      }
    }
  const e = DRUM[0];
  f.quad(
    [-e, TOP - 1.4, 3.2],
    [e, TOP - 1.4, 3.2],
    [e, TOP + 0.4, 1.7],
    [-e, TOP + 0.4, 1.7],
  );
  f.quad(
    [-e, TOP + 0.4, 1.7],
    [e, TOP + 0.4, 1.7],
    [e, TOP + 0.4, -0.4],
    [-e, TOP + 0.4, -0.4],
  );
  f.into(m, paint("#dbe0e1", 0.35));
  for (const x of [-e, e]) m.box([x, TOP, 1], [0.35, 2.2, 0.35], white);
  // Dark louvres high up on the cut.
  const back = (y: number) =>
    DRUM[1] - ((y - LOW) / (TOP - LOW)) * (DRUM[1] - 2);
  m.sheet(
    1,
    1,
    (u, v): Vec => {
      const y = LOW + (TOP - LOW) * (0.54 + 0.28 * v);
      return [(u * 2 - 1) * 11.2, y + 0.3, back(y) + 0.3];
    },
    facade("#7c8e98", "#33424c", {
      pane: 1.24,
      storey: 9.2,
      band: 0.02,
      pier: 0.22,
      depth: 0.3,
    }),
    [22.4, 9.2],
  );
}

/** White shell on both flanks: a wall with small windows, then balconies. */
function flank(m: Model, s: 1 | -1) {
  const wall = bend(OUT, 56, 44, 3);
  const open = bend(OUT, 44, 0, 10);
  const put = (path: Point[]): Point[] => {
    const list = path.map(([x, z]): Point => [x * s, z]);
    return s > 0 ? list : list.reverse();
  };
  upright(m, put(wall), FOOT, SHELL, windows);
  upright(
    m,
    put(bend([OUT[0] - 1.1, OUT[1] - 1.3], 44, 0, 10)),
    FOOT,
    SHELL,
    rooms,
  );
  const f = new Faces();
  // The edges of the shell where it stands out from the glass.
  const [w0] = wall;
  const inside = bend(DRUM, 58, 58, 1)[0];
  const [a, b]: Point[] = [
    [w0[0] * s, w0[1]],
    [inside[0] * s, inside[1] - 0.6],
  ];
  f.band(s > 0 ? [b, a] : [a, b], FOOT, SHELL);
  const lid = [...wall, ...open].map(([x, z]): Point => [x * s, z]);
  const plate = [...lid, [0, 0] as Point];
  m.plate({ y: SHELL - 0.6, p: plate }, paint("#a9b0b2"));
  const path = put(open);
  f.band(put([...wall, ...open]), SHELL - 1.6, SHELL);
  f.into(m, white);
  // Solid parapets; one storey is closed and carries the name of the owner.
  const slab = new Faces();
  const [end, start] = [path[0], path[path.length - 1]];
  const back = ([x, z]: Point): Point => [x * 0.93, z * 0.93];
  for (const y of floors(FOOT, STOREY, 31, 1))
    slab.slab([back(end), ...path, back(start)], y - 0.3, y + 1, true, y);
  m.fine = true;
  slab.into(m, white);
  m.fine = false;
  const [y0, y1] = [FOOT + STOREY * 22 + 1, FOOT + STOREY * 23 + 1.2];
  const blank = put(bend([OUT[0] + 0.06, OUT[1] + 0.06], 53, 4, 12));
  f.slab(blank, y0, y1, true).into(m, white);
}

/** Bowed balconies in the middle of the front. */
function middle(m: Model) {
  const half = 6.4;
  const at = (x: number, out: number): Point => [
    x,
    DRUM[1] * Math.sqrt(1 - (x / DRUM[0]) ** 2) + out,
  ];
  const line = Array.from({ length: 9 }, (_, i): Point => {
    const t = i / 4 - 1;
    return at(t * half, 0.5 + 1.2 * (1 - t * t));
  });
  const dark = Array.from(
    { length: 5 },
    (_, i): Point => at((i / 2 - 1) * 3.7, 0.06),
  );
  upright(m, dark, FOOT + STOREY, SHELL, rooms);
  const slab = new Faces();
  const path = [at(-half, -0.1), ...line, at(half, -0.1)];
  for (const y of floors(FOOT, STOREY, 32, 1))
    slab.slab(path, y - 0.3, y + 1, true, y);
  slab.slab(path, SHELL + 0.9, SHELL + 1.7, true);
  m.fine = true;
  slab.into(m, paint("#d6dbdb", 0.18));
  m.fine = false;
}

/** The flat wall on the back: two white slabs with a blue groove between. */
function back(m: Model) {
  const h = AT.w / 2;
  const f = new Faces();
  const small = facade("#dfe2e3", "#31566a", {
    pane: 3.4,
    storey: STOREY,
    band: 0.6,
    pier: 0.7,
    depth: 0.2,
  });
  const large = facade("#dfe2e3", "#2f5f78", {
    pane: 3,
    storey: STOREY,
    band: 0.5,
    pier: 0.34,
    depth: 0.25,
  });
  const blue = facade("#5d8ba2", "#3d84a5", {
    pane: 1.6,
    storey: STOREY,
    band: 0.1,
    pier: 0.03,
    depth: 0.06,
  });
  for (const s of [-1, 1]) {
    const x = (a: number, b: number): Point =>
      s > 0 ? [a * h, b * h] : [-b * h, -a * h];
    const [a, b] = x(0.13, 0.3);
    const [c, d] = x(0.3, 0.72);
    const [e, g] = x(0.72, 1);
    panel(m, a, b, FOOT, SHELL - 2, 0.6, paint("#dfe2e3", 0.18));
    panel(m, c, d, FOOT, SHELL - 2, 0.6, fit(large, d - c));
    panel(m, e, g, FOOT, SHELL - 2, 0.6, fit(small, g - e));
    for (const v of [a, g])
      f.quad(
        [v, FOOT, 0],
        [v, FOOT, 0.6],
        [v, SHELL - 2, 0.6],
        [v, SHELL - 2, 0],
      );
    f.slab(
      [
        [Math.min(a, g), 0],
        [Math.min(a, g), 0.6],
        [Math.max(a, g), 0.6],
        [Math.max(a, g), 0],
      ],
      SHELL - 2.4,
      SHELL - 2,
      true,
    );
    // The upper flats have balconies that swell out.
    for (const y of floors(FOOT, STOREY, 31, 23))
      f.slab(
        [
          [c, 0.6],
          [c, 1.2],
          [(c * 3 + d) / 4, 1.9],
          [(c + d) / 2, 2.1],
          [(c + d * 3) / 4, 1.9],
          [d, 1.2],
          [d, 0.6],
        ],
        y - 0.25,
        y + 0.95,
        true,
      );
    // Open corners below the blue top.
    const [i, k] = x(0.66, 1);
    panel(m, i, k, SHELL + 0.4, SHELL + 4.4, 0.05, paint("#39454c"));
    for (const t of [0.1, 0.55, 0.96])
      block(
        f,
        [i + (k - i) * t - 0.35, i + (k - i) * t + 0.35],
        [SHELL + 0.4, SHELL + 4.4],
        [0, 0.3],
      );
  }
  panel(m, -h, h, FOOT, TOP, 0, blue);
  panel(
    m,
    -h * 0.94,
    h * 0.94,
    TOP - 10.4,
    TOP - 3.4,
    0.06,
    facade("#93a4ad", "#4b5d68", {
      pane: 1.3,
      storey: 7,
      band: 0.03,
      pier: 0.24,
      depth: 0.3,
    }),
  );
  f.into(m, paint("#dfe2e3", 0.18));
  m.box([0.13 * h, FOOT, 0.7], [0.4, SHELL - FOOT, 0.4], lamp("#2f55ff", 0.7));
}

/** Podium: car park towards the street, halls of glass on the water. */
const BASE: Point[] = [
  [463, -750],
  [463, -711],
  [487, -706],
  [542, -706],
  [547, -722],
  [546, -752],
  [512, -757],
];

export const marinaTerrace: Tower = (m, signs) => {
  on(m, AT, () => {
    upright(m, bend(DRUM, 180, 0, 36), 0, SHELL, teal);
    crown(m);
    flank(m, 1);
    flank(m, -1);
    middle(m);
  });
  const rear: Side = {
    ...AT,
    turn: AT.turn + Math.PI,
    heading: 259,
  };
  on(m, rear, () => back(m));
  signs.push(["DAMAC", 30, "#f2f5f6", rear, 0, TOP - 6.9, 0.5]);
  const y = FOOT + STOREY * 22.5 + 1.2;
  signs.push(["DAMAC", 9, "#59636a", flat(-1), 0, y, 0.35]);
  signs.push(["داماك", 8, "#59636a", flat(1), 0, y, 0.35]);
  // Halls of blue glass on the water, stone and long slots to the street.
  const stone = paint("#c9ccca", 0.18);
  m.solid(BASE, 0, FOOT, stone, paint("#a9a9a4"));
  for (const s of from(BASE, 270))
    on(m, s, () => {
      const h = s.w / 2;
      const f = new Faces();
      if (s.heading > 20 && s.heading < 200) {
        panel(m, -h + 0.9, h - 0.9, 0.1, FOOT - 0.9, 0.12, hall);
        for (const y of [4.4, 7.6, 10.6])
          block(f, [-h + 0.9, h - 0.9], [y, y + 0.28], [0.1, 0.5]);
        for (const x of [-h, h - 0.9])
          block(f, [x, x + 0.9], [0, FOOT + 0.4], [0, 0.6]);
        f.into(m, paint("#d9dddd", 0.25));
        return;
      }
      if (s.w < 12) return;
      for (const [y, x0, x1] of [
        [8.4, -0.62, 0.05],
        [8.4, 0.16, 0.8],
        [5, -0.62, 0.05],
        [5, 0.16, 0.8],
      ])
        panel(m, x0 * h, x1 * h, y, y + 1.7, 0.05, paint("#23211e"));
      panel(m, h * 0.2, h * 0.75, 0.2, 3.4, 0.05, paint("#1d1c1a"));
      panel(m, -h * 0.5, -h * 0.1, 0.2, 3.2, 0.05, shop());
      // Round shrubs before a rail with green netting on the roof.
      m.fine = true;
      for (let x = -h * 0.88; x < h * 0.9; x += 4.2)
        m.box([x, FOOT, -1], [1.3, 1.3, 1.3], leaf("#4a7434"), 0.4);
      for (const y of [FOOT + 0.3, FOOT + 1.4, FOOT + 2.5])
        block(f, [-h, h], [y, y + 0.06], [-1.9, -1.84]);
      f.into(m, metal("#5fa58c"));
      m.fine = false;
      if (s.heading > 255)
        signs.push(["MARINA TERRACE", 12, "#6f6a60", s, 2, 10.9, 0.35]);
    });
};
const hall = facade("#4c7c82", "#1f6d70", {
  pane: 1.5,
  storey: 3.05,
  band: 0.05,
  pier: 0.04,
  depth: 0.06,
});
/** Place of a name on the closed storey of a flank. */
function flat(s: 1 | -1): Side {
  const t = (31 * Math.PI) / 180;
  const [x, z] = [OUT[0] * Math.cos(t) * s, OUT[1] * Math.sin(t)];
  const lean = Math.atan2((Math.cos(t) / OUT[0]) * s, Math.sin(t) / OUT[1]);
  const [c, d] = [Math.cos(AT.turn), Math.sin(AT.turn)];
  return {
    x: AT.x + x * c + z * d,
    z: AT.z - x * d + z * c,
    turn: AT.turn + lean,
    w: 12,
    heading: 0,
  };
}
