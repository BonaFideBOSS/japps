// Finds the exact spot on the walls for every shop board and for the large
// letters on towers. Runs in the worker; signs.ts draws the result.
import type { Packed } from "./format";
import { Base } from "./layout";
import { along, type Run, type Solid, stepAt } from "./solids";

/** Numbers per sign: x, y, z, facing, width, height, trade. */
export const SIGN = 7;
/** Trade number of large letters that stand free, without a board. */
export const LETTERS = 100;

const cell = (x: number, z: number) =>
  Math.floor(x / 3 + 5000) * 10000 + Math.floor(z / 3 + 5000);

export class Boards {
  place: number[] = [];
  names: string[] = [];
  private spots = new Map<number, number[]>();
  private words = new Map<number, string>();
  private q: ArrayLike<number>;
  private text: string[];

  constructor({ arrays, meta }: Packed) {
    this.q = arrays.sg ?? [];
    this.text = (meta.signs as string[]) ?? [];
    for (let i = 0; i < this.q.length; i += 5) {
      const key = cell(this.q[i] / 10, this.q[i + 1] / 10);
      const list = this.spots.get(key);
      if (list) list.push(i);
      else this.spots.set(key, [i]);
    }
    const big = (meta.big as string[]) ?? [];
    big.forEach((name, i) => {
      this.words.set(arrays.w[i], name);
    });
  }

  /** Boards on one wall: [index, distance along it]. */
  on(run: Run): [number, number][] {
    const out: [number, number][] = [];
    const seen = new Set<number>();
    let u = 0;
    for (let s = 0; s < run.nx.length; s++) {
      const [ax, az] = [run.p[s * 2], run.p[s * 2 + 1]];
      const l = Math.hypot(run.p[s * 2 + 2] - ax, run.p[s * 2 + 3] - az);
      for (let t = 0; t <= l; t += 1.4) {
        const x = ax + run.nz[s] * t;
        const z = az - run.nx[s] * t;
        for (const key of [cell(x, z)])
          for (const i of this.spots.get(key) ?? []) {
            if (seen.has(i)) continue;
            const [dx, dz] = [this.q[i] / 10 - ax, this.q[i + 1] / 10 - az];
            const off = dx * run.nx[s] + dz * run.nz[s];
            const v = dx * run.nz[s] - dz * run.nx[s];
            if (Math.abs(off) > 0.7 || v < 0 || v > l) continue;
            seen.add(i);
            out.push([i, u + v]);
          }
      }
      u += l;
    }
    return out;
  }

  /** Hang the boards and letters of one finished building. */
  hang(s: Solid) {
    const { place, names, q } = this;
    const v = s.volumes[0];
    if (this.spots.size && s.base < 0.5)
      for (const run of v.runs[0]) {
        const lift = v.lift || Math.min(v.to, 5);
        const top = Math.min(lift - 0.95, 3.05);
        if (top < 1.9) continue;
        for (const [i, u] of this.on(run)) {
          const w = Math.min(q[i + 3] / 10, run.length - 0.4);
          const at = Math.min(
            Math.max(u, w / 2 + 0.2),
            run.length - w / 2 - 0.2,
          );
          const deep = run.base === Base.shops ? 0.1 : 0.02;
          const [x, z, k] = along(
            run,
            at,
            deep + (v.lift ? 0 : stepAt(run, at)),
          );
          place.push(
            x,
            s.low + top + 0.44,
            z,
            Math.atan2(run.nx[k], run.nz[k]),
            w,
            0.76,
            q[i + 4],
          );
          names.push(this.text[i / 5]);
        }
      }
    const word = this.words.get(s.index);
    if (!word) return;
    // Letters on the wall that faces the street, or simply the longest one.
    const last = s.volumes[s.volumes.length - 1];
    const wall = [...last.runs[0]].sort(
      (a, b) => b.length * (b.front ? 2.2 : 1) - a.length * (a.front ? 2.2 : 1),
    )[0];
    const roof = last.to < 42;
    let h = Math.min(Math.max(last.to * 0.05, 2), 6);
    const long = word.length * 0.78 + 0.6;
    h = Math.min(h, (wall.length * 0.86) / long);
    if (h < 0.5) return;
    const [x, z, k] = along(
      wall,
      wall.length / 2,
      roof ? -0.35 : 0.35 + Math.max(stepAt(wall, wall.length / 2), 0),
    );
    const y = roof
      ? s.low + last.to + 2.4 + h * 0.62
      : s.low + last.to - h * 0.9;
    place.push(
      x,
      y,
      z,
      Math.atan2(wall.nx[k], wall.nz[k]),
      long * h,
      h * 1.25,
      LETTERS,
    );
    names.push(word);
  }
}
