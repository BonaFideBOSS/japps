// Tower cranes and other machines of the building sites round Cluster M. The
// lattices are flat strips, so a crane of sixty metres stays under 400 triangles.
import { type Finish, type Model, metal, paint, type Vec } from "./coat";
import { Faces } from "./jlt-kit";

const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: Vec, b: Vec, k = 1): Vec => [
  a[0] + b[0] * k,
  a[1] + b[1] * k,
  a[2] + b[2] * k,
];
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: Vec): Vec => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** A flat strip from a to b, `wide` metres wide, turned to face `out`. */
export function strip(f: Faces, a: Vec, b: Vec, wide: number, out: Vec) {
  const s = unit(cross(sub(b, a), out));
  const k = wide / 2;
  f.quad(add(a, s, k), add(b, s, k), add(b, s, -k), add(a, s, -k));
}

/**
 * A lattice beam from a to b: four corner posts `wide` apart with diagonals on
 * every side. `up` says where its upper side looks; `slim` tapers the far end.
 */
export function lattice(
  f: Faces,
  a: Vec,
  b: Vec,
  wide: number,
  { up = [0, 0, 1] as Vec, post = 0.2, step = wide * 1.35, slim = 1 } = {},
) {
  const along = sub(b, a);
  const l = Math.hypot(...along);
  const d = unit(along);
  const side = unit(cross(d, up));
  const top = unit(cross(side, d));
  const at = (t: number, i: number): Vec => {
    const k = (wide / 2) * (1 + (slim - 1) * t);
    const [u, v] = [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ][i % 4];
    return add(add(add(a, along, t), side, u * k), top, v * k);
  };
  const outs = [
    top,
    side.map((v) => -v) as Vec,
    top.map((v) => -v) as Vec,
    side,
  ];
  for (let i = 0; i < 4; i++) {
    strip(f, at(0, i), at(1, i), post, outs[i]);
    strip(f, at(0, i), at(1, i), post, outs[(i + 3) % 4]);
  }
  const n = Math.max(Math.round(l / step), 1);
  for (let k = 0; k < n; k++)
    for (let i = 0; i < 4; i++) {
      const [p, q] = (k + i) % 2 ? [i, i + 1] : [i + 1, i];
      strip(f, at(k / n, p), at((k + 1) / n, q), post * 0.55, outs[i]);
    }
}

export interface Crane {
  /** Foot of the mast, height of its cab, compass heading of the jib. */
  at: Vec;
  high: number;
  heading: number;
  /** Length of the jib and how far it is raised, in degrees. */
  jib: number;
  raise: number;
  mast?: Finish;
  head?: Finish;
  arm?: Finish;
  /** Metres of rope down to the hook; none leaves the hook at the jib. */
  rope?: number;
}

const YELLOW = paint("#c98a1c", 0.05);
const GREY = paint("#a9adaf", 0.05);
const ROPE = paint("#34363a");

/** A luffing crane, standing still. */
export function crane(
  m: Model,
  {
    at: [x, y, z],
    high,
    heading,
    jib,
    raise,
    mast = GREY,
    head = YELLOW,
    arm = GREY,
    rope = 0,
  }: Crane,
) {
  const h = (heading * Math.PI) / 180;
  const way = (r: number, up: number): Vec => [
    x + Math.sin(h) * r,
    y + up,
    z - Math.cos(h) * r,
  ];
  const f = new Faces();
  lattice(f, [x, y, z], [x, y + high, z], 2.2, { post: 0.36 });
  f.into(m, mast);
  // Slewing platform with cab, winches and counterweights.
  m.box(way(-2.6, high), [2.6, 0.5, 9.5], head, -h);
  m.box(way(-0.4, high - 0.9), [2.5, 0.9, 2.5], head, -h);
  m.box(way(-6.2, high - 0.7), [2.9, 2.6, 1.7], paint("#8f8c86"), -h);
  m.box(way(-3.6, high + 0.5), [2, 1.5, 2.2], head, -h);
  m.box(
    add(way(1.2, high - 1.4), [Math.cos(h) * 1.9, 0, Math.sin(h) * 1.9]),
    [1.3, 2, 1.7],
    paint("#d9d9d4"),
    -h,
  );
  const pitch = (raise * Math.PI) / 180;
  const root = way(1.3, high + 0.9);
  const tip = way(
    1.3 + Math.cos(pitch) * jib,
    high + 0.9 + Math.sin(pitch) * jib,
  );
  lattice(f, root, tip, 1.9, {
    up: [0, 1, 0],
    post: 0.34,
    step: 2.8,
    slim: 0.6,
  });
  f.into(m, arm);
  // The frame behind the jib, its guy ropes and the hook.
  const peak = way(-4.2, high + 10);
  const out: Vec = [Math.cos(h), 0, Math.sin(h)];
  for (const s of [-1, 1]) {
    const foot = (r: number) => add(way(r, high + 0.5), out, s * 0.9);
    strip(f, foot(0.6), peak, 0.34, out);
    strip(f, foot(-5.4), peak, 0.34, out);
  }
  f.into(m, head);
  const neck = add(root, sub(tip, root), 0.86);
  strip(f, peak, neck, 0.12, [0, 1, 0]);
  strip(f, peak, neck, 0.12, out);
  if (rope) {
    const hook = add(tip, [0, -rope, 0]);
    strip(f, tip, hook, 0.07, out);
    strip(f, tip, hook, 0.07, [Math.sin(h), 0, -Math.cos(h)]);
  }
  f.into(m, ROPE);
  if (rope) m.box(add(tip, [0, -rope - 1.4, 0]), [0.9, 1.5, 0.5], YELLOW, -h);
  return m;
}

/** A crane with a level jib and a short tail under a peak. */
export function hammerhead(
  m: Model,
  {
    at: [x, y, z],
    high,
    heading,
    jib,
    mast = GREY,
    arm = GREY,
  }: Pick<Crane, "at" | "high" | "heading" | "jib" | "mast" | "arm">,
) {
  const h = (heading * Math.PI) / 180;
  const way = (r: number, up: number): Vec => [
    x + Math.sin(h) * r,
    y + up,
    z - Math.cos(h) * r,
  ];
  const f = new Faces();
  lattice(f, [x, y, z], [x, y + high, z], 2, { post: 0.34 });
  f.into(m, mast);
  lattice(f, way(0, high + 0.8), way(jib, high + 0.8), 1.5, {
    up: [0, 1, 0],
    post: 0.3,
    step: 2.8,
    slim: 0.7,
  });
  lattice(f, way(0, high + 0.8), way(-13, high + 0.8), 1.3, { up: [0, 1, 0] });
  lattice(f, way(0, high), way(0, high + 8), 1.2, { slim: 0.3 });
  f.into(m, arm);
  const out: Vec = [Math.cos(h), 0, Math.sin(h)];
  strip(f, way(0, high + 8), way(jib * 0.7, high + 1.5), 0.08, out);
  strip(f, way(0, high + 8), way(-12, high + 1.5), 0.08, out);
  f.into(m, ROPE);
  m.box(way(-11.4, high - 1.6), [1.6, 2.6, 2.6], paint("#8f8c86"), -h);
  m.box(way(1.4, high - 1.6), [1.4, 2, 1.5], metal("#d9d9d4"), -h);
  return m;
}
