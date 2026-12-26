// Lattices of hoists and booms on the building sites round Cluster M, of flat strips
// that cost little. The tower cranes work and stand in living/.
import type { Vec } from "./coat";
import type { Faces } from "./jlt-kit";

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
