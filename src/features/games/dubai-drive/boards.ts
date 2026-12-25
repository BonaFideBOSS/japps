// Finds the exact spot on the walls for every shop board and for the
// names of buildings. Runs in the worker; signs.ts draws the result.
import type { Packed } from "./format";
import { OFFICE, officeOf } from "./homes/halls";
import { Base, Look } from "./layout";
import { CANOPY, type Ground, hash } from "./mesh";
import { along, type Run, type Solid, stepAt } from "./solids";

/** Numbers per sign: x, y, z, facing, width, height, trade. */
export const SIGN = 7;
/** Trade number of single letters on a wall, without a board; one more for dark ones. */
export const LETTERS = 100;
/** Added to the trade of signs that stand out from the wall and read upwards. */
export const BLADE = 50;
/** Trade number of units whose shop is unknown. */
export const ANY = 20;

/** What lies on the ground: 1 and 4 near houses, 2 roads; see planting.ts. */
export type Busy = (x: number, z: number) => number;

/** Usual board colours by trade number, see signs.py. */
const TRADES: Record<number, string[]> = {
  0: ["#1f3b57", "#6b2f22", "#24452f"],
  1: ["#9c1f1a", "#7a3b12", "#1d4d33", "#c4660f", "#2a2422", "#8a1538"],
  2: ["#3b2a20", "#24402f", "#1f1f1f", "#6b4a2c", "#efe8da"],
  3: ["#0f7a43", "#f3f5f2", "#13603a"],
  4: ["#c2201c", "#0f6b36", "#e8b714", "#1b4c94"],
  5: ["#8a2a5c", "#1e1e20", "#5b2a6e", "#f2ecea", "#a37a2c"],
  6: ["#123a6b", "#0e5a4a", "#7a1420", "#f1f1ee"],
  7: ["#1c1f24", "#b3231b", "#0f3f78", "#e2a80f"],
  8: ["#1767a6", "#f0f3f5", "#1a7d86", "#c24d16"],
  9: ["#103b7a", "#d9480f", "#1b1c1f", "#f4f4f4"],
  10: ["#1a1a1a", "#f3efe8", "#7b2036", "#a5803b"],
  11: ["#f4f7f8", "#0d6f7e", "#1f5fa3"],
  12: ["#b8210f", "#19407a", "#d98e04", "#2c3033"],
  13: ["#161718", "#c1121f", "#1c4e80"],
  14: ["#1f6f5c", "#a3324b", "#e6dfd1", "#24477a"],
  15: ["#0f5d93", "#ec8a16", "#f3f4f4", "#8b1d2c"],
  // Shares counted by eye along Naif Road, Al Rigga and Al Fahidi Street.
  [ANY]: [
    "#1b1b1d",
    "#f2f1ec",
    "#9e1b20",
    "#174a94",
    "#232427",
    "#ebe9e2",
    "#7a1730",
    "#0f3a78",
    "#d9a514",
    "#12683f",
    "#b3271e",
    "#4d2467",
  ],
};
/** Words for units whose shop is unknown: a trade, never the name of a firm. */
const WORDS = [
  "Textiles",
  "Perfumes",
  "Watches",
  "Shoes & Bags",
  "Mobile Phones",
  "Cafeteria",
  "Tailoring",
  "Ready-made Garments",
  "Gifts & Toys",
  "Cosmetics",
  "Travel Bags",
  "Grocery",
  "Gents Salon",
  "Electronics",
  "Jewellery",
  "Laundry",
];

export const textHash = (text: string) => {
  let h = 7;
  for (let i = 0; i < text.length; i++)
    h = (Math.imul(h, 31) + text.charCodeAt(i)) >>> 0;
  return h;
};
/** Name, board and letters of a sign; the colours are known where frames show it. */
export const painted = (text: string) => {
  const [name, tones = ""] = text.split("\t");
  const [, board, letters] = /^(#\w{6})(#\w{6})$/.exec(tones) ?? [];
  return { name, board, letters };
};
/** Background of a board. */
export const boardColor = (name: string, trade: number) => {
  const { board } = painted(name);
  if (board) return board;
  const colors = TRADES[trade] ?? TRADES[0];
  return colors[textHash(name) % colors.length];
};

/** Canopy and sign band of one row of shops, heights above the lowest corner. */
export interface Front {
  deep: number;
  low: number;
  high: number;
}
/** One shop: from, to, name, trade, and the width its board would like. */
export interface Unit {
  a: number;
  b: number;
  name: string;
  trade: number;
  wide: number;
}

/** The unbroken canopy of a shopping street, or null for a plain front. */
export function frontOf(s: Solid, run: Run, lift: number, busy: Busy) {
  if (!s.bazaar || !lift || run.base !== Base.shops || run.length < 3.6)
    return null;
  const low = Math.min(lift - 0.95, 3.05);
  if (low < 2.3) return null;
  const free = (d: number, mask: number) =>
    [0.15, 0.5, 0.85].every((t) => {
      const [x, z] = along(run, run.length * t, d);
      return !(busy(x, z) & mask);
    });
  if (!free(4.5, 1)) return null;
  const roll = hash(s.seed, 61);
  const deep = free(2.6, 2) ? 0.9 + Math.floor(roll * 3) * 0.35 : 0.4;
  const tall = s.block?.boards || 1.02 + hash(s.seed, 62) * 0.45;
  return { deep, low, high: Math.min(low + tall, lift + 0.06) } as Front;
}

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
  private busy: Busy;

  constructor(
    { arrays, meta }: Packed,
    ground: Ground | null = null,
    busy: Busy = () => 0,
  ) {
    this.ground = ground;
    this.busy = busy;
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

  /** Divide a row of shops: known ones around their boards, others between. */
  units(run: Run, seed: number): Unit[] {
    const { length: L } = run;
    const out: Unit[] = [];
    const known = this.on(run).sort((p, q) => p[1] - q[1]);
    const fill = (a: number, b: number) => {
      const n = Math.max(Math.round((b - a) / 5.4), 1);
      for (let i = 0; i < n; i++) {
        const [u, v] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n];
        const roll = Math.floor(hash(seed + u, L) * 4096);
        const name = WORDS[roll % WORDS.length];
        out.push({ a: u, b: v, name, trade: ANY, wide: v - u });
      }
    };
    let at = 0;
    known.forEach(([i, u], k) => {
      const wide = this.q[i + 3] / 10;
      const half = Math.max(wide / 2 + 0.25, 2);
      const next = known[k + 1]?.[1];
      let a = Math.max(u - half, at);
      let b = Math.min(u + half, next === undefined ? L : (u + next) / 2);
      if (a - at < 2.4) a = at;
      else fill(at, a);
      if (next === undefined && L - b < 2.4) b = L;
      if (b - a < 0.8) return;
      const [name, trade] = [this.text[i / 5], this.q[i + 4]];
      out.push({ a, b, name, trade, wide: Math.max(wide, (b - a) * 0.72) });
      at = b;
    });
    if (L - at > 0.05) fill(at, L);
    return out;
  }

  /** Boards on the band of a shopping street, and blades above it. */
  private row(s: Solid, run: Run, front: Front, look: number, top: number) {
    const { place, names } = this;
    const y = s.low + front.low;
    const plain =
      look !== Look.bands && look !== Look.stacks && look !== Look.corners;
    for (const unit of this.units(run, s.seed)) {
      const u = (unit.a + unit.b) / 2;
      const [x, z, k] = along(run, u, front.deep + 0.01);
      const turn = Math.atan2(run.nx[k], run.nz[k]);
      const tall = front.high - front.low - 0.14;
      const w = Math.min(unit.wide, unit.b - unit.a - 0.24);
      if (w < 0.8) continue;
      const h = Math.min(tall * 0.84, w * 0.5);
      place.push(x, y + 0.14 + tall / 2, z, turn, w, h, unit.trade);
      names.push(unit.name);
      // A narrow sign across the pavement at about every other shop.
      if (!plain || top < 8.5 || hash(s.seed + u, 63) > 0.45) continue;
      const { length } = painted(unit.name).name;
      const long = Math.min(1.5 + length * 0.11, 3.2);
      const [bx, bz] = along(run, unit.b - 0.35, 0.62);
      place.push(
        bx,
        s.low + front.high + 0.45 + long / 2,
        bz,
        turn + Math.PI / 2,
        long,
        0.62,
        unit.trade + BLADE,
      );
      names.push(unit.name);
    }
  }

  /** Hang the boards and letters of one finished building. */
  hang(s: Solid) {
    // A roof on posts has no wall to carry any.
    if (s.style === CANOPY) return;
    const { place, names, q } = this;
    const v = s.volumes[0];
    // Offices before the wall of a hall carry the boards that hang there.
    const office = officeOf(s);
    if ((this.spots.size || s.bazaar) && s.base < 0.5)
      for (const run of v.runs[0]) {
        const front = frontOf(s, run, v.lift, this.busy);
        if (front) {
          this.row(s, run, front, v.look, v.to);
          continue;
        }
        const lift = v.lift || Math.min(v.to, 5);
        const top = Math.min(lift - 0.95, 3.05);
        if (top < 1.9) continue;
        for (const [i, u] of this.on(run)) {
          const w = Math.min(q[i + 3] / 10, run.length - 0.4);
          const at = Math.min(
            Math.max(u, w / 2 + 0.2),
            run.length - w / 2 - 0.2,
          );
          const ahead =
            office?.run === run &&
            at + w / 2 > office.from &&
            at - w / 2 < office.to;
          const deep =
            (run.base === Base.shops ? 0.1 : 0.02) + (ahead ? OFFICE : 0);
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
    if (!s.bazaar || !this.upright(s, word)) this.name(s, word);
  }

  /** Hotels in the shopping streets hang their name upright on a corner. */
  private upright(s: Solid, word: string) {
    if (!/hotel|\binn\b|suites|residence|palace/i.test(word)) return false;
    const v = s.volumes[0];
    const from = v.lift + 1.2;
    const long = Math.min(word.length * 0.42 + 0.8, v.to - from - 0.6, 10);
    const run = [...v.runs[0]]
      .filter((r) => r.length > 5)
      .sort(
        (a, b) => Number(b.front) - Number(a.front) || b.length - a.length,
      )[0];
    if (!run || long < 4) return false;
    const [x, z, k] = along(run, 0.45, 0.62);
    if (this.busy(x, z) & 2) return false;
    this.place.push(
      x,
      s.low + from + long / 2,
      z,
      Math.atan2(run.nx[k], run.nz[k]) + Math.PI / 2,
      long,
      0.95,
      6 + BLADE,
    );
    this.names.push(word);
    return true;
  }

  /** The name of a building: flat on the wall, over the main entrance. */
  private name(s: Solid, word: string) {
    const v = s.volumes[0];
    const reach = (r: Run) => r.length * (r.front ? 2.2 : 1);
    const office = officeOf(s);
    const wall =
      office?.run ?? [...v.runs[0]].sort((a, b) => reach(b) - reach(a))[0];
    const [from, to] = office ? [office.from, office.to] : [0, wall.length];
    const mall = v.look === Look.mall;
    const long = word.length * 0.78 + 0.6;
    const h = Math.min(mall ? 1.9 : 1, ((to - from) * 0.8) / long, v.to * 0.2);
    if (h < 0.3) return;
    // Lobbies have their canopy in the middle bay, see fitout.ts.
    const doors = Math.max(Math.floor(wall.length / 5.6 + 0.5), 1);
    const w = long * h;
    const u =
      wall.base === Base.lobby
        ? ((Math.floor(doors / 2) + 0.5) * wall.length) / doors
        : (from + to) / 2;
    const at = Math.min(Math.max(u, w / 2 + 0.2), wall.length - w / 2 - 0.2);
    let step = 0;
    for (let k = -2; k <= 2; k++)
      step = Math.max(step, stepAt(wall, at + (k * w) / 4));
    const [x, z, k] = along(wall, at, 0.35 + step + (office ? OFFICE : 0));
    // On offices above the last windows, otherwise over the entrance.
    const top = office ? office.high : v.to;
    const over = office ? top - 0.7 : v.lift ? v.lift + 0.35 : mall ? 7.4 : 4.6;
    const glass = [Look.curtain, Look.fins, Look.ribbon] as number[];
    const [r, g, b] = office && s.hall ? s.hall.officeColor : s.wall;
    const pale = r + g + b > 480 && !glass.includes(v.look);
    // On a slope the entrance side may lie well above the lowest corner.
    const y = Math.max(s.low + v.from + over, (this.ground?.(x, z) ?? 0) + 3.6);
    this.place.push(
      x,
      Math.min(y, s.low + top - h * 0.7),
      z,
      Math.atan2(wall.nx[k], wall.nz[k]),
      w,
      h * 1.25,
      LETTERS + (pale ? 1 : 0),
    );
    this.names.push(word);
  }
}
