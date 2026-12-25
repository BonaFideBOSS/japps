// Parts of the street houses at the foot of Jumeirah Beach Residence: walls with
// arches cut into them, loggias, bays on the wall, roofs and shop boards. Each part
// works in the frame of its wall: x to the right as seen from the street, y up from
// the footway, z out of the wall.
import * as THREE from "three";
import type { Site } from "./blue-kit";
import {
  type Finish,
  facade,
  lamp,
  type Model,
  metal,
  paint,
  stone,
  type Vec,
} from "./coat";
import { arch, DECK } from "./jbr-kit";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import { boards } from "./marina-walk-skin";

/** Plaster in the four tones of the street, and what goes with it. */
export const cream = paint("#dccbab", 0.35);
export const pale = paint("#e6dccb", 0.4);
export const ochre = paint("#d7ba86", 0.35);
export const rose = paint("#cfa285", 0.35);
export const mould = paint("#e3c892", 0.4);
export const plinth = stone("#cdbfa6", 0.35);
export const tiles = boards("#a9573d", 0.24, "#7d3d2b");
export const dark = paint("#26211c", 0.05);
export const soot = paint("#2a2b2d", 0.12);
export const glazed = metal("#8fb0ae", 0.2);
export const teal = facade("#3b4a4c", "#1f7f86", {
  pane: 1.45,
  storey: 6,
  band: 0.02,
  pier: 0.05,
  depth: 0.06,
});
export const blueGlass = facade("#4a5660", "#1f5a78", {
  pane: 1.2,
  storey: 4,
  band: 0.02,
  pier: 0.06,
  depth: 0.05,
});
/** Broken stones of 20 to 40 cm round some of the arches. */
export const rubble = (glow = 0.35) => stone("#b49c80", glow);

export interface Arch {
  /** Middle, width and height of the crown over the footway. */
  x: number;
  w: number;
  top: number;
  foot?: number;
  /** 0 is a round arch, 1 a pointed one; `flat` has no arch at all. */
  point?: number;
  flat?: boolean;
  /** What stands at the back, and how far behind the wall. */
  back: Finish | null;
  deep?: number;
  /** A ring of another look: its finish, width and how far it stands out. */
  rim?: [Finish, number, number?];
  reveal?: Finish;
}

/** The line of an opening from its left foot over the crown to the right. */
function outline(o: Arch, more = 0, n = 12): Point[] {
  const w = o.w + more * 2;
  const top = o.top + more;
  const foot = o.foot ?? 0;
  if (o.flat)
    return [
      [-w / 2, foot],
      [-w / 2, top],
      [w / 2, top],
      [w / 2, foot],
    ].map(([x, y]): Point => [x + o.x, y]);
  const rise = Math.min(w * (o.point ? 0.62 : 0.5), top - foot - 0.2);
  return [
    [-w / 2, foot],
    ...arch(w, top - rise, rise, n, o.point ?? 0),
    [w / 2, foot],
  ].map(([x, y]): Point => [x + o.x, y]);
}

/** A wall with openings cut out, listed from left to right. */
export function pierce(
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  list: Arch[],
  look: Finish,
  z = 0,
) {
  const front = new Faces();
  const plate = (a: number, b: number, c: number, d: number) => {
    if (b - a > 1e-3 && d - c > 1e-3)
      front.quad([a, c, z], [b, c, z], [b, d, z], [a, d, z]);
  };
  let x = x0;
  for (const o of list) {
    const line = outline(o);
    const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
    const foot = o.foot ?? 0;
    plate(x, l, y0, y1);
    plate(l, r, y0, foot);
    const deep = z - (o.deep ?? 0.45);
    const inner = new Faces();
    for (let i = 1; i < line.length; i++) {
      const [p, q] = [line[i - 1], line[i]];
      if (q[0] - p[0] > 1e-4)
        front.quad(
          [p[0], p[1], z],
          [q[0], q[1], z],
          [q[0], y1, z],
          [p[0], y1, z],
        );
      inner.quad(
        [q[0], q[1], z],
        [p[0], p[1], z],
        [p[0], p[1], deep],
        [q[0], q[1], deep],
      );
    }
    inner.quad([l, foot, z], [r, foot, z], [r, foot, deep], [l, foot, deep]);
    inner.into(m, o.reveal ?? look);
    if (o.back) panel(m, l, r, foot, o.top, deep, o.back);
    if (o.rim) ring(m, o, o.rim[1], z + (o.rim[2] ?? 0.06), o.rim[0], z);
    x = r;
  }
  plate(x, x1, y0, y1);
  front.into(m, look);
}

/** The band that frames an opening, standing out from the wall. */
export function ring(
  m: Model,
  o: Arch,
  wide: number,
  out: number,
  finish: Finish,
  z = 0,
) {
  const [a, b] = [outline(o), outline(o, wide)];
  const f = new Faces();
  const at = ([x, y]: Point, d: number): Vec => [x, y, d];
  for (let i = 1; i < a.length; i++) {
    f.quad(at(a[i - 1], out), at(a[i], out), at(b[i], out), at(b[i - 1], out));
    f.quad(at(b[i - 1], out), at(b[i], out), at(b[i], z), at(b[i - 1], z));
    f.quad(at(a[i], out), at(a[i - 1], out), at(a[i - 1], z), at(a[i], z));
  }
  f.into(m, finish);
}

/** Moulding along the top of a wall under a thin roof that stands out. */
export function eaves(
  m: Model,
  [x0, x1]: Point,
  y: number,
  { out = 0.55, back = 4, look = mould, z = 0 } = {},
) {
  const [c, w] = [(x0 + x1) / 2, x1 - x0];
  for (const [dy, h, d] of [
    [-0.42, 0.18, 0.32],
    [-0.24, 0.24, 0.62],
  ])
    m.box([c, y + dy, z], [w + d * out, h, d * out * 2], look);
  m.box([c, y, z + out / 2 - back / 2], [w + out * 2, 0.16, back + out], look);
}

/** Roof of red tiles that rises from the eaves towards the plaza. */
export function tiled(
  m: Model,
  [x0, x1]: Point,
  y: number,
  { deep = 3.2, rise = 1.25, out = 0.7, z = 0 } = {},
) {
  m.sheet(
    1,
    1,
    (u, v): Vec => [
      x0 - 0.1 + (x1 - x0 + 0.2) * u,
      y + rise * v,
      z + out - (deep + out) * v,
    ],
    tiles,
    [x1 - x0, deep + out],
  );
  // Ends under the slope, and the board along its foot.
  const f = new Faces();
  for (const [x, s] of [
    [x0, -1],
    [x1, 1],
  ]) {
    const q: Vec[] = [
      [x, y - 0.02, z + out - 0.1],
      [x, y - 0.02, z - deep],
      [x, y + rise, z - deep],
    ];
    const [a, b, c] = s > 0 ? q : [q[1], q[0], q[2]];
    f.quad(a, b, c, c);
  }
  f.into(m, cream);
  m.box(
    [(x0 + x1) / 2, y - 0.16, z + out - 0.06],
    [x1 - x0 + 0.3, 0.16, 0.1],
    mould,
  );
}

/** Hipped roof of shallow pitch over a tower of w by d metres. */
export function hipped(
  m: Model,
  [x, y, z]: Vec,
  [w, d]: Point,
  { rise = 1.3, out = 0.75, look = tiles } = {},
) {
  const [a, b] = [w / 2 + out, d / 2 + out];
  const ridge = Math.max(a - b, 0);
  const square = (p: number, q: number): Point[] => [
    [x - p, z - q],
    [x + p, z - q],
    [x + p, z + q],
    [x - p, z + q],
  ];
  m.box([x, y - 0.34, z], [w + 0.5, 0.2, d + 0.5], mould);
  m.box([x, y - 0.14, z], [w + out * 1.7, 0.2, d + out * 1.7], mould);
  m.tower(
    [
      { y: y + 0.06, p: square(a, b) },
      { y: y + rise, p: square(ridge + 0.1, 0.1) },
    ],
    look,
    look,
  );
}

/** Rail of clear panes in a steel frame along x. */
export function pane(
  m: Model,
  [x0, x1]: Point,
  y: number,
  z: number,
  high = 1.05,
) {
  panel(m, x0, x1, y + 0.1, y + high - 0.06, z, glazed);
  m.box([(x0 + x1) / 2, y + high - 0.06, z], [x1 - x0, 0.06, 0.06], steel);
  const n = Math.max(Math.round((x1 - x0) / 1.6), 1);
  const wasFine = m.fine;
  m.fine = true;
  for (let i = 0; i <= n; i++)
    m.box([x0 + ((x1 - x0) * i) / n, y, z], [0.05, high, 0.05], steel);
  m.fine = wasFine;
}
const steel = metal("#9aa3a4", 0.2);

/**
 * An open room upstairs: pillars, or slim columns under arches, a pane of glass
 * between them and the dark wall behind.
 */
export function loggia(
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  {
    bays = 3,
    deep = 3,
    post = 0.55,
    arched = false,
    look = cream,
    inside = paint("#6d5a42", 0.5),
    z = 0,
  } = {},
) {
  const w = (x1 - x0) / bays;
  const c = (x0 + x1) / 2;
  panel(m, x0, x1, y0, y1, z - deep, inside);
  m.box([c, y0 - 0.2, z - deep / 2], [x1 - x0, 0.2, deep], look);
  const roof = new Faces();
  roof.slab(
    [
      [x0, z - deep],
      [x0, z],
      [x1, z],
      [x1, z - deep],
    ],
    y1,
    y1 + 0.02,
  );
  roof.into(m, paint("#8a7355", 0.4));
  if (arched)
    pierce(
      m,
      [x0, x1],
      [y0, y1],
      Array.from({ length: bays }, (_, i) => ({
        x: x0 + (i + 0.5) * w,
        w: w - 0.36,
        foot: y0,
        top: y1 - 0.45,
        back: null,
        deep: 0.36,
      })),
      look,
      z,
    );
  else
    for (let i = 0; i <= bays; i++) {
      const x = x0 + i * w;
      const inner = i === 0 ? post / 2 : i === bays ? -post / 2 : 0;
      m.box([x + inner, y0, z - 0.25], [post, y1 - y0, 0.5], look);
    }
  for (const x of [x0 + 0.12, x1 - 0.12])
    m.box([x, y0, z - deep / 2], [0.24, y1 - y0, deep], look);
  for (let i = 0; i < bays; i++)
    pane(m, [x0 + i * w + 0.2, x0 + (i + 1) * w - 0.2], y0, z - 0.12);
}

/**
 * The body of a house behind its street wall, up from the plaza. It keeps clear
 * of the windows, and its ends reach forward to the wall.
 */
export function body(
  m: Model,
  [x0, x1]: Point,
  top: number,
  deep: number,
  look: Finish,
  z = 0,
) {
  const [y, h, gap] = [DECK - 0.2, top - DECK + 0.2, 0.72];
  m.box(
    [(x0 + x1) / 2, y, z - (deep + gap) / 2],
    [x1 - x0, h, Math.max(deep - gap, 0.1)],
    look,
  );
  for (const x of [x0 + 0.03, x1 - 0.03])
    m.box([x, y, z - gap / 2 - 0.01], [0.06, h, gap], look);
  m.box([(x0 + x1) / 2, top - 0.06, z - gap / 2], [x1 - x0, 0.06, gap], look);
}

/** A window set into the wall, with bars in front of it if it has a grille. */
export function pierceWindow(
  x: number,
  w: number,
  y0: number,
  y1: number,
  arched?: number,
): Arch {
  return {
    x,
    w,
    foot: y0,
    top: y1,
    flat: arched === undefined,
    point: arched,
    back: blueGlass,
    deep: 0.28,
  };
}
export function grille(
  m: Model,
  x: number,
  w: number,
  y0: number,
  y1: number,
  z = 0.03,
) {
  m.fine = true;
  for (const u of [-1, 0, 1])
    m.box([x + (u * w) / 3.2, y0, z], [0.05, y1 - y0, 0.05], soot);
  for (let y = y0 + 0.3; y < y1; y += (y1 - y0) / 3)
    m.box([x, y, z], [w, 0.05, 0.05], soot);
  m.fine = false;
}

/** A shop board: a dark box with a name in lit letters. */
export function board(
  s: Site,
  a: Point,
  b: Point,
  [x, y, z]: Vec,
  [w, h]: Point,
  look: Finish,
  rows: [text: string, high: number, color?: string][] = [],
) {
  s.on(a, b, () => s.m.box([x, y, z], [w, h, 0.14], look));
  let top = y + h / 2 + rows.reduce((n, r) => n + r[1] * 1.5, 0) / 2;
  for (const [text, high, color = "#f4efe4"] of rows) {
    top -= high * 0.75;
    s.sign(a, b, x, top, text, { high, color, out: z + 0.09 });
    top -= high * 0.75;
  }
}

/** Awning of cloth that slopes from the wall, in stripes if two colours come. */
export function awning(
  m: Model,
  x: number,
  w: number,
  y: number,
  {
    out = 1.1,
    drop = 0.95,
    looks,
  }: { out?: number; drop?: number; looks: Finish[] },
  z = 0.05,
) {
  const n = looks.length > 1 ? Math.max(Math.round(w / 0.24), 2) : 1;
  for (let i = 0; i < n; i++) {
    const [a, b] = [x - w / 2 + (w * i) / n, x - w / 2 + (w * (i + 1)) / n];
    m.sheet(
      1,
      1,
      (u, v): Vec => [a + (b - a) * u, y - drop * v, z + out * v],
      looks[i % looks.length],
    );
    m.sheet(
      1,
      1,
      (u, v): Vec => [a + (b - a) * u, y - drop - 0.22 * v, z + out],
      looks[i % looks.length],
    );
  }
  const f = new Faces();
  for (const e of [-1, 1]) {
    const u = x + (e * w) / 2;
    const [p, q, r]: Vec[] = [
      [u, y, z],
      [u, y - drop, z],
      [u, y - drop, z + out],
    ];
    if (e > 0) f.quad(p, r, q, q);
    else f.quad(p, q, r, r);
  }
  f.into(m, looks[0]);
}

/** A thin tube of light along a line. */
export const neon = (m: Model, path: Vec[], hex: string, r = 0.045) =>
  m.bar(path, r, lamp(hex, 1), 4);

/** Steps along x that rise towards the back, with a landing on top. */
export function flight(
  m: Model,
  [x0, x1]: Point,
  [z0, z1]: Point,
  [y0, y1]: Point,
  look: Finish,
) {
  const n = Math.max(Math.round((y1 - y0) / 0.165), 1);
  const f = new Faces();
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n];
    const [p, q] = [z0 + ((z1 - z0) * i) / n, z0 + ((z1 - z0) * (i + 1)) / n];
    f.quad([x0, a, p], [x1, a, p], [x1, b, p], [x0, b, p]);
    f.quad([x0, b, p], [x1, b, p], [x1, b, q], [x0, b, q]);
  }
  f.into(m, look);
}

/** Any flat shape given by its corners, standing before the wall. */
export function shapeOn(
  m: Model,
  corners: Point[],
  z: number,
  finish: Finish,
  thick = 0,
) {
  const flat = THREE.ShapeUtils.triangulateShape(
    corners.map(([x, y]) => new THREE.Vector2(x, y)),
    [],
  );
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      corners.flatMap(([x, y]) => [x, y, z + thick]),
      3,
    ),
  );
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      corners.flatMap(() => [0, 0, 1]),
      3,
    ),
  );
  const turn = THREE.ShapeUtils.isClockWise(
    corners.map(([x, y]) => new THREE.Vector2(x, y)),
  );
  g.setIndex(flat.flatMap(([a, b, c]) => (turn ? [a, c, b] : [a, b, c])));
  m.add(g, finish);
  if (!thick) return;
  const f = new Faces();
  const list = turn ? [...corners].reverse() : corners;
  list.forEach(([x, y], i) => {
    const [u, v] = list[(i + 1) % list.length];
    f.quad([x, y, z + thick], [x, y, z], [u, v, z], [u, v, z + thick]);
  });
  f.into(m, finish);
}
