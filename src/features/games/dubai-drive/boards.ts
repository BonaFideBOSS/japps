// Finds the exact spot on the walls for every shop board and for the
// names of buildings. Runs in the worker; signs.ts draws the result.
import type { Packed } from "./format";
import { Base, Look } from "./layout";
import type { Ground } from "./mesh";
import { along, type Run, type Solid, stepAt } from "./solids";

/** Numbers per sign: x, y, z, facing, width, height, trade. */
export const SIGN = 7;
/** Trade number of single letters on a wall, without a board; one more for dark ones. */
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
  private ground: Ground | null;

  constructor({ arrays, meta }: Packed, ground: Ground | null = null) {
    this.ground = ground;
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
    this.name(s, word);
  }

  /** The name of a building: flat on the wall, over the main entrance. */
  private name(s: Solid, word: string) {
    const v = s.volumes[0];
    const reach = (r: Run) => r.length * (r.front ? 2.2 : 1);
    const wall = [...v.runs[0]].sort((a, b) => reach(b) - reach(a))[0];
    const mall = v.look === Look.mall;
    const long = word.length * 0.78 + 0.6;
    const h = Math.min(mall ? 1.9 : 1, (wall.length * 0.8) / long, v.to * 0.2);
    if (h < 0.3) return;
    // Lobbies have their canopy in the middle bay, see fitout.ts.
    const doors = Math.max(Math.floor(wall.length / 5.6 + 0.5), 1);
    const w = long * h;
    const u =
      wall.base === Base.lobby
        ? ((Math.floor(doors / 2) + 0.5) * wall.length) / doors
        : wall.length / 2;
    const at = Math.min(Math.max(u, w / 2 + 0.2), wall.length - w / 2 - 0.2);
    let step = 0;
    for (let k = -2; k <= 2; k++)
      step = Math.max(step, stepAt(wall, at + (k * w) / 4));
    const [x, z, k] = along(wall, at, 0.35 + step);
    const over = v.lift ? v.lift + 0.35 : mall ? 7.4 : 4.6;
    const glass = [Look.curtain, Look.fins, Look.ribbon] as number[];
    const [r, g, b] = s.wall;
    const pale = r + g + b > 480 && !glass.includes(v.look);
    // On a slope the entrance side may lie well above the lowest corner.
    const y = Math.max(s.low + v.from + over, (this.ground?.(x, z) ?? 0) + 3.6);
    this.place.push(
      x,
      Math.min(y, s.low + v.to - h * 0.7),
      z,
      Math.atan2(wall.nx[k], wall.nz[k]),
      w,
      h * 1.25,
      LETTERS + (pale ? 1 : 0),
    );
    this.names.push(word);
  }
}
