// Lines and heights of the streets round the junction of Al Marsa and Al Sayorah
// Street, in the plan of Dubai Marina.
import type { Point } from "./kit";

/** Rise of the ground towards the south, on the triangles of the terrain. */
const NODES = [
  [0, 0, 0, 0, 0],
  [0.1, 0.1, 0.1, 0, 0],
  [0.3, 0.3, 0.2, 0.1, 0],
];
export function lie(x: number, z: number) {
  const u = Math.min(Math.max((x + 550) / 50, 0), 3.999);
  const v = Math.min(Math.max((z - 900) / 50, 0), 1.999);
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const [a, b] = [u - i, v - j];
  const h = (p: number, q: number) => NODES[q][p];
  return a > b
    ? h(i, j) +
        a * (h(i + 1, j) - h(i, j)) +
        b * (h(i + 1, j + 1) - h(i + 1, j))
    : h(i, j) +
        b * (h(i, j + 1) - h(i, j)) +
        a * (h(i + 1, j + 1) - h(i, j + 1));
}

/** Metres `from` to `to` of a line. */
export function part(line: Point[], from: number, to: number): Point[] {
  const out: Point[] = [];
  let far = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
    const at = (d: number): Point => [
      a[0] + ((b[0] - a[0]) * (d - far)) / l,
      a[1] + ((b[1] - a[1]) * (d - far)) / l,
    ];
    if (far + l > from && far < to) {
      if (!out.length) out.push(at(Math.max(from, far)));
      out.push(at(Math.min(to, far + l)));
    }
    far += l;
  }
  return out;
}

export const long = (line: Point[]) =>
  line.reduce(
    (s, p, i) =>
      i ? s + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0,
    0,
  );
