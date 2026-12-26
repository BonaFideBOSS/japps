// The walls of one part of a described tower: every side of it in fields, every
// field with its skin, some of them standing out of the wall or lying back in it.
import { inside } from "../mesh";
import { type Builder, off, openOf, type Put, type Stop } from "./build";
import { type Coat, coatOf, plain, rgb } from "./paint";
import {
  degrees,
  type Field,
  fieldsOn,
  type levelsOf,
  pick,
  type Ring,
  ringOf,
  type Side,
  spots,
} from "./plan";
import type { P2, Part, Placed, Sides, Skin } from "./words";

/** One field between two heights. */
export interface Run {
  side: Side;
  field: Field;
  skin: Skin;
  /** Metres it stands out of the line of the wall. */
  out: number;
  line: Stop[];
  coat: Coat;
}

/** Storeys of one height with the same fields all the way up. */
export interface Band {
  from: number;
  to: number;
  y0: number;
  y1: number;
  storey: number;
  runs: Run[];
}

export interface Body {
  part: Part;
  ring: Ring;
  put: Put;
  bands: Band[];
  /** Street to roof, and the lowest floor, in metres. */
  y0: number;
  y1: number;
  /** Corners of the topmost storey with all that stands out. */
  top: P2[];
  /** Outlines in the tile of other parts that stand on its roof. */
  covers: number[][];
}

export interface Site {
  tower: Placed;
  levels: ReturnType<typeof levelsOf>;
  /** Outline on the map in the axes of the tower. */
  map: P2[];
  /** From the axes of the tower to its tile. */
  put: Put;
  /** Height of the highest roof. */
  tall: number;
  seed: number;
}

/** A small number that stays the same for the same place. */
const roll = (...v: number[]) => {
  const x =
    Math.sin(v.reduce((s, a, i) => s + a * (12.9898 + i * 65.17), 1)) *
    43758.5453;
  return x - Math.floor(x);
};

export function skinOf(site: Site, name: string): Skin {
  const skin = site.tower.skins[name];
  if (!skin) throw new Error(`${site.tower.name}: no skin "${name}"`);
  return skin;
}

/** Where a part lies at each height: its middle, turn, and what leans or twists. */
function putOf(site: Site, part: Part, y0: number, y1: number): Put {
  const [ax, az] = part.at ?? [0, 0];
  const { turn = 0, taper = 1, twist = 0, lean = [0, 0] } = part;
  const [tx, tz] = Array.isArray(taper) ? taper : [taper, taper];
  const still = !twist && tx === 1 && tz === 1 && !lean[0] && !lean[1];
  const [c0, s0] = [Math.cos(degrees(turn)), Math.sin(degrees(turn))];
  return ([x, z], y) => {
    let [u, w] = [x, z];
    let [c, s] = [c0, s0];
    if (!still) {
      const t = Math.min(Math.max((y - y0) / (y1 - y0 || 1), 0), 1.1);
      [u, w] = [x * (1 + (tx - 1) * t), z * (1 + (tz - 1) * t)];
      if (twist) {
        const a = degrees(turn + twist * t);
        [c, s] = [Math.cos(a), Math.sin(a)];
      }
      const [lx, lz] = [ax + lean[0] * t, az + lean[1] * t];
      return site.put([lx + u * c + w * s, lz + w * c - u * s], y);
    }
    return site.put([ax + u * c + w * s, az + w * c - u * s], y);
  };
}

/** Outlines of the parts that rise from a roof, or beside it, higher than it lies. */
function coversOf(site: Site, part: Part, y: number) {
  const { levels, tower, map } = site;
  return tower.parts.flatMap((other) => {
    const from = levels.at(other.from ?? 0);
    const to = other.high
      ? from + other.high
      : levels.at(other.to ?? levels.count);
    if (other === part || from > y + 0.05 || to < y + 0.3) return [];
    const put = putOf(site, other, from, to);
    return [ringOf(other, map).p.flatMap((p) => put(p, y))];
  });
}

/** Heights in storeys between which a part keeps its fields. */
function cutsOf(site: Site, part: Part, from: number, to: number) {
  const cuts = new Set([from, to]);
  const inside = (k: number) => k > from + 1e-6 && k < to - 1e-6;
  for (const k of site.levels.turns) if (inside(k)) cuts.add(k);
  for (const { from: a, to: b } of part.levels ?? [])
    for (const k of [a, b]) if (inside(k)) cuts.add(k);
  // Walls that twist or lean are built storey by storey, or nearly so.
  if (part.twist)
    for (let k = Math.ceil(from + 0.5); k < to; k += 2) cuts.add(k);
  return [...cuts].sort((a, b) => a - b);
}

function runsOf(
  site: Site,
  part: Part,
  ring: Ring,
  extra: { from: number; storey: number; sides: Sides[] },
): Run[] {
  const { tall } = site;
  const runs: Run[] = [];
  ring.sides.forEach((side, k) => {
    let text: string | undefined;
    for (const sides of [...extra.sides, part.sides])
      text ??= pick(sides, side);
    if (!text)
      throw new Error(
        `${site.tower.name}: no fields for the side ${side.names.join("/")}`,
      );
    for (const field of fieldsOn(text, side.length)) {
      const skin = skinOf(site, field.skin);
      const seed = Math.floor(roll(site.seed, k, field.a, extra.from) * 255);
      runs.push({
        side,
        field,
        skin,
        out: skin.out ?? 0,
        line: spots(ring, side, field.a, field.b).map((s) => ({
          p: s.p,
          m: s.m,
          n: side.curved ? s.n : undefined,
          u: s.u - field.a,
        })),
        coat: coatOf(skin, {
          storey: extra.storey,
          tall,
          below: extra.from,
          seed,
          wide: field.b - field.a,
        }),
      });
    }
  });
  // Where two fields that stand out equally far meet at a corner, both go round.
  runs.forEach((run, i) => {
    const next = runs[(i + 1) % runs.length];
    if (run.side === next.side && runs.length > 1 && next.field.a > 0) return;
    if (run.out !== next.out) return;
    const m = ring.m[next.side.from];
    run.line[run.line.length - 1].m = m;
    next.line[0].m = m;
  });
  return runs;
}

/** Corner points of a storey, with the steps between fields. */
function outline(runs: Run[]) {
  const p: P2[] = [];
  const add = (q: P2) => {
    const last = p[p.length - 1];
    if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > 0.02) p.push(q);
  };
  runs.forEach((run, i) => {
    for (const stop of run.line) add(off(stop, run.out));
    const next = runs[(i + 1) % runs.length];
    if (next.side !== run.side && next.out !== run.out) add(next.line[0].p);
  });
  const [a, b] = [p[0], p[p.length - 1]];
  if (p.length > 1 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.02) p.pop();
  return p;
}

/** Sides of what stands out, between neighbouring fields. */
function returns(
  b: Builder,
  runs: Run[],
  y: [number, number],
  tall: number,
  over?: string,
  covers: number[][] = [],
) {
  runs.forEach((run, i) => {
    const next = runs[(i + 1) % runs.length];
    if (runs.length < 2 || run.out === next.out) return;
    const proud = run.out > next.out ? run : next;
    const coat = plain(over ?? proud.skin.color ?? "#d8d4cb", { tall });
    const [p, q] = [
      off(run.line[run.line.length - 1], run.out),
      off(next.line[0], next.out),
    ];
    const way: P2[] = next.side === run.side ? [p, q] : [p, next.line[0].p, q];
    for (let k = 1; k < way.length; k++) {
      const [a, z] = [way[k - 1], way[k]];
      const l = Math.hypot(z[0] - a[0], z[1] - a[1]);
      const [x, w] = b.put([(a[0] + z[0]) / 2, (a[1] + z[1]) / 2], y[0]);
      if (covers.some((r) => inside(r, r.length / 2, x, w))) continue;
      if (l > 0.02) b.face(a, z, y, [0, l], y[0], coat);
    }
  });
}

/** Level faces where a field stands further out than the one above or below. */
function ledges(b: Builder, ring: Ring, low: Run[], high: Run[], y: number) {
  for (const side of ring.sides) {
    const [below, above] = [low, high].map((runs) =>
      runs.filter((r) => r.side.from === side.from),
    );
    const cuts = [...below, ...above].flatMap(({ field }) => [
      field.a,
      field.b,
    ]);
    const marks = [...new Set(cuts.map((c) => Math.round(c * 1000)))].sort(
      (p, q) => p - q,
    );
    for (let k = 1; k < marks.length; k++) {
      const [u, v] = [marks[k - 1] / 1000, marks[k] / 1000];
      if (v - u < 0.05) continue;
      const at = (runs: Run[]) =>
        runs.find(({ field }) => field.a < u + 0.02 && field.b > v - 0.02);
      const [p, q] = [at(below), at(above)];
      if (!p || !q || Math.abs(p.out - q.out) < 0.01) continue;
      const [near, wide] = [Math.min(p.out, q.out), Math.max(p.out, q.out)];
      const proud = p.out > q.out ? p : q;
      const coat = plain(proud.skin.color ?? "#d8d4cb", { sheen: 0 });
      const line = spots(ring, side, u, v);
      for (let i = 1; i < line.length; i++)
        b.flat(
          [
            off(line[i - 1], wide),
            off(line[i], wide),
            off(line[i], near),
            off(line[i - 1], near),
          ],
          y,
          coat,
          q.out > p.out,
        );
    }
  }
}

/** Walls, ledges, floors and roofs of a part. */
export function raiseBody(all: Builder, site: Site, part: Part): Body {
  const { levels, tall } = site;
  const from = part.from ?? 0;
  const y0 = levels.at(from);
  const y1 = part.high ? y0 + part.high : levels.at(part.to ?? levels.count);
  const ring = ringOf(part, site.map);
  const put = putOf(site, part, y0, y1);
  const b = all.with(put);
  const bands: Band[] = [];
  if (part.high) {
    const storey = part.high / Math.max(Math.round(part.high / 3.6), 1);
    const runs = runsOf(site, part, ring, { from, storey, sides: [] });
    bands.push({ from, to: from + 1, y0, y1, storey, runs });
  } else {
    const cuts = cutsOf(site, part, from, part.to ?? levels.count);
    for (let k = 1; k < cuts.length; k++) {
      const [a, z] = [cuts[k - 1], cuts[k]];
      const storey = levels.storey(a);
      const sides = (part.levels ?? [])
        .filter((l) => l.from <= a + 1e-6 && l.to >= z - 1e-6)
        .map((l) => l.sides)
        .reverse();
      const runs = runsOf(site, part, ring, { from: a, storey, sides });
      bands.push({
        from: a,
        to: z,
        y0: levels.at(a),
        y1: levels.at(z),
        storey,
        runs,
      });
    }
  }
  bands.forEach((band, k) => {
    // Walls reach into the ground, which may fall away under them.
    const foot = !k && from === 0 ? -1.5 : 0;
    const y: [number, number] = [band.y0 + foot, band.y1];
    for (const { line, out, coat } of band.runs)
      for (let i = 1; i < line.length; i++) {
        const [p, q] = [line[i - 1], line[i]];
        const soft = p.n && q.n ? ([p.n, q.n] as [P2, P2]) : undefined;
        const v = coat.shift[1] ? foot : y[0];
        b.face(off(p, out), off(q, out), y, [p.u, q.u], v, coat, soft);
      }
    returns(b, band.runs, y, tall);
    if (k) ledges(b, ring, bands[k - 1].runs, band.runs, band.y0);
  });
  const last = bands[bands.length - 1];
  const top = outline(last.runs);
  if (from > 0) {
    const under = outline(bands[0].runs);
    b.lid(under, y0, plain(rimOf(site, part, bands[0])), true);
  }
  if (!part.crown?.some((c) => c.is === "hip")) {
    const [r, g, bl] = rgb(part.roof ?? "#b9b3a8");
    b.lid(top, y1, {
      ...plain("#000000", { tall, seed: site.seed & 255 }),
      color: [r, g, bl, 129],
      fit: [0, 0, 0, 0],
      look: [0, 0, 0, 0],
      // Machines are painted on roofs that somebody only sees from the air.
      tall: part.garden ? 5 : y1,
    });
  }
  const rim = part.rim ?? 1.2;
  const covers = coversOf(site, part, y1);
  if (rim > 0) {
    const y: [number, number] = [y1, y1 + rim];
    const tone = (skin: Skin) =>
      plain(part.rimColor ?? skin.color ?? rimOf(site, part, last), { tall });
    for (const { line, out, skin } of last.runs) {
      const edge = line.map((s) => ({ ...s, p: off(s, out) }));
      for (const open of openOf(edge, put, y1, covers))
        for (let i = 1; i < open.length; i++) {
          const [p, q] = [open[i - 1], open[i]];
          const soft = p.n && q.n ? ([p.n, q.n] as [P2, P2]) : undefined;
          b.face(p.p, q.p, y, [p.u, q.u], y1, tone(skin), soft);
        }
    }
    returns(b, last.runs, y, tall, part.rimColor, covers);
  }
  return { part, ring, put, bands, y0, y1, top, covers };
}

/** The colour most of the wall has. */
export function rimOf(site: Site, part: Part, band: Band) {
  if (part.rimColor) return part.rimColor;
  let [best, most] = ["#d8d4cb", 0];
  for (const { skin, field } of band.runs) {
    const wide = field.b - field.a;
    if (skin.is !== "glass" && skin.color && wide > most)
      [best, most] = [skin.color, wide];
  }
  return most ? best : (Object.values(site.tower.skins)[0].color ?? best);
}
