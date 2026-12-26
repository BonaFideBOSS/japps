// Balconies of described towers up close: slabs, parapets and glass along the
// wall, round corners, with gaps, waves and rounded ends. From afar the shader
// paints them on the wall in the same places, see paint.ts.
import type { Band, Body, Run } from "./body";
import { type Builder, off, type Stop } from "./build";
import { type Coat, plain, rgb } from "./paint";
import type { P2, Skin } from "./words";

/** Above this many metres nobody looks over a parapet from the street. */
const HIGH = 46;

/** Fields next to each other with one skin, also round a corner. */
function chains(runs: Run[], is: Skin["is"]) {
  const fits = (r: Run) => r.skin.is === is;
  const joined = (r: Run, next: Run) =>
    fits(r) &&
    fits(next) &&
    r.field.skin === next.field.skin &&
    (r.side === next.side || r.skin.join !== false);
  const n = runs.length;
  let first = runs.findIndex((r, i) => !joined(runs[(i + n - 1) % n], r));
  const closed = first < 0;
  if (closed) first = 0;
  const out: { runs: Run[]; closed: boolean }[] = [];
  for (let k = 0; k < n; k++) {
    const r = runs[(first + k) % n];
    if (!fits(r)) continue;
    const before = runs[(first + k + n - 1) % n];
    if (k && joined(before, r) && out.length) out[out.length - 1].runs.push(r);
    else out.push({ runs: [r], closed });
  }
  return out;
}

/** One line along neighbouring fields. */
function lineOf(runs: Run[], closed: boolean): Stop[] {
  const line: Stop[] = [];
  let u = 0;
  runs.forEach((r, i) => {
    r.line.forEach((s, k) => {
      const last = line[line.length - 1];
      const moved = { ...s, p: off(s, r.out), u: u + s.u };
      // Two walls meet in one point, which moves outwards along both.
      if (i && !k && last) line[line.length - 1] = { ...moved, m: s.m };
      else line.push(moved);
    });
    u = line[line.length - 1].u;
  });
  const ends = [runs[0], runs[runs.length - 1]];
  if (!closed && line.length > 1) {
    // Open ends stand square to their wall, not along the mitre of a corner.
    const square = (a: Stop, b: Stop): P2 => {
      const l = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]) || 1;
      return [-(b.p[1] - a.p[1]) / l, (b.p[0] - a.p[0]) / l];
    };
    if (!ends[0].side.curved) line[0].m = square(line[0], line[1]);
    const n = line.length;
    if (!ends[1].side.curved) line[n - 1].m = square(line[n - 2], line[n - 1]);
  }
  return line;
}

/** The part of a line between two places, with a stop at least every `most` m. */
export function cut(line: Stop[], a: number, b: number, most = 1e9): Stop[] {
  const at = (u: number): Stop => {
    let k = 1;
    while (k < line.length - 1 && line[k].u < u - 1e-6) k++;
    const [p, q] = [line[k - 1], line[k]];
    if (Math.abs(u - p.u) < 1e-6) return p;
    if (Math.abs(u - q.u) < 1e-6) return q;
    const t = (u - p.u) / (q.u - p.u || 1);
    const mix = (v: P2, w: P2): P2 => [
      v[0] + (w[0] - v[0]) * t,
      v[1] + (w[1] - v[1]) * t,
    ];
    if (p.n && q.n) {
      const n = mix(p.n, q.n);
      const l = Math.hypot(...n) || 1;
      const m: P2 = [n[0] / l, n[1] / l];
      return { p: mix(p.p, q.p), m, n: m, u };
    }
    const l = Math.hypot(q.p[0] - p.p[0], q.p[1] - p.p[1]) || 1;
    const m: P2 = [-(q.p[1] - p.p[1]) / l, (q.p[0] - p.p[0]) / l];
    return { p: mix(p.p, q.p), m, u };
  };
  const marks = [a, ...line.map((s) => s.u).filter((u) => u > a && u < b), b];
  const out: Stop[] = [];
  for (let i = 0; i < marks.length; i++) {
    out.push(at(marks[i]));
    if (i === marks.length - 1) break;
    const n = Math.ceil((marks[i + 1] - marks[i]) / most - 1e-6);
    for (let k = 1; k < n; k++)
      out.push(at(marks[i] + ((marks[i + 1] - marks[i]) * k) / n));
  }
  return out;
}

const GLASS: Coat = {
  color: [255, 255, 255, 0],
  look: [0, 0, 0, 0],
  fit: [0, 0, 0, 0],
  tall: 1,
  seed: 0,
  shift: [0, 0],
};
/** Glass of a rail in its own colour, or steel bars. */
export function railCoat(skin: Skin): Coat {
  if (skin.rail === "bars") return { ...GLASS, color: [0, 0, 0, 0] };
  const tint = skin.tint ?? skin.glass;
  return tint ? { ...GLASS, color: [...rgb(tint), 255] } : GLASS;
}

function tray(
  b: Builder,
  glass: Builder,
  line: Stop[],
  deep: number[],
  y: number,
  skin: Skin,
  edge: Coat,
  ends: boolean,
) {
  const solid = skin.rail === "solid";
  const wall = line.map(() => 0);
  // A rail of glass or bars stands on the edge of the slab, which may be thick.
  const lip = skin.band ?? 0.25;
  const [low, high] = solid
    ? [y - 0.2, y + (skin.band ?? 1.05)]
    : [y + 0.05 - lip, y + 0.05];
  const near = y < HIGH;
  b.slab(line, [wall, deep], [low, high], edge, { up: false, ends });
  // The floor, and up close what the parapet shows to those who stand behind it.
  const floor = plain("#b9b2a6", { tall: edge.tall });
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]];
    const [d, e] = [deep[i - 1], deep[i]];
    b.flat(
      [off(p, d), off(q, e), off(q, 0), off(p, 0)],
      y + (solid ? 0.02 : 0.05),
      floor,
    );
    if (!solid) continue;
    const [d2, e2] = [Math.max(d - 0.14, 0), Math.max(e - 0.14, 0)];
    b.flat([off(p, d), off(q, e), off(q, e2), off(p, d2)], high, edge);
    if (near) b.face(off(q, e2), off(p, d2), [y, high], [q.u, p.u], y, edge);
  }
  if (solid) return;
  const rail = railCoat(skin);
  const top = y + 1.08;
  const inside = deep.map((d) => Math.max(d - 0.06, 0));
  const span = (p: P2, q: P2, u: [number, number]) =>
    glass.face(p, q, [high, top], u, 0, rail);
  for (let i = 1; i < line.length; i++) {
    const [p, q] = [line[i - 1], line[i]];
    span(off(p, inside[i - 1]), off(q, inside[i]), [p.u, q.u]);
  }
  const n = line.length - 1;
  if (ends) {
    if (inside[0] > 0.3)
      span(off(line[0], 0), off(line[0], inside[0]), [0, inside[0]]);
    if (inside[n] > 0.3)
      span(off(line[n], inside[n]), off(line[n], 0), [0, inside[n]]);
  }
}

/** Balconies of one band of storeys. */
export function balconies(
  b: Builder,
  glass: Builder,
  body: Body,
  band: Band,
  tall: number,
) {
  const lowest = band === body.bands[0];
  const n = Math.round((band.y1 - band.y0) / band.storey);
  for (const { runs, closed } of chains(band.runs, "balcony")) {
    const { skin, coat } = runs[0];
    const { deep = 1.5, gap, wave, round = 0, every = 1 } = skin;
    const line = lineOf(runs, closed);
    const long = line[line.length - 1].u;
    const edge = plain(skin.edge ?? skin.color ?? "#e8e6e0", { tall });
    const below = Math.max(Math.round(coat.shift[1] / band.storey), 0);
    const each = (coat.fit[1] / 1000) * ((coat.seed >> 8) & 15);
    const share = 1 - ((coat.seed >> 12) & 7) / 8;
    const shift = ((coat.seed >> 15) & 7) / 8;
    // A step where the line bends in or out by a few centimetres is enough.
    const step = wave ? Math.max(wave[1] / 6, 0.8) : round ? round / 2 : 1e9;
    for (let k = 0; k < n; k++) {
      if (lowest && !k && (body.part.from ?? 0) >= 0) continue;
      if ((below + k) % every) continue;
      const y = band.y0 + k * band.storey;
      const spans: [number, number][] = [];
      if (gap && each) {
        // The same places as in the shader, see `towerBay`.
        const phase = (below + k) * shift;
        for (
          let i = Math.floor(phase) - 1;
          i * each < long + phase * each;
          i++
        ) {
          const a = Math.max((i - phase) * each, 0);
          const e = Math.min((i - phase + share) * each, long);
          if (e - a > 0.6) spans.push([a, e]);
        }
      } else spans.push([0, long]);
      for (const [u0, u1] of spans) {
        const part = cut(line, u0, u1, step);
        const whole = closed && u1 - u0 > long - 0.01;
        const depth = part.map(({ u }) => {
          let d = deep;
          if (wave) {
            const [out, len, moved = 0] = wave;
            d += out * Math.sin((u / len + k * moved) * Math.PI * 2);
          }
          if (round && !whole) {
            const s = Math.min(u - u0, u1 - u, round) / round;
            d *= Math.sqrt(Math.max(1 - (1 - s) ** 2, 0));
          }
          return Math.max(d, 0.02);
        });
        tray(b, glass, part, depth, y, skin, edge, !whole);
      }
    }
    // The roof goes over the topmost balcony.
    if (band === body.bands[body.bands.length - 1] && !gap && every === 1) {
      const over = cut(line, 0, long);
      b.slab(over, [0, deep], [band.y1 - 0.2, band.y1 + 0.05], edge, {
        ends: !closed,
      });
    }
  }
  // Rails of loggias stand in the line of the wall.
  for (const { runs, closed } of chains(band.runs, "loggia")) {
    const { skin } = runs[0];
    if ((skin.rail ?? "solid") === "solid") continue;
    const line = lineOf(runs, closed);
    const rail = railCoat(skin);
    for (let k = 0; k < n; k++) {
      const y = band.y0 + k * band.storey;
      for (let i = 1; i < line.length; i++)
        glass.face(
          off(line[i - 1], 0.02),
          off(line[i], 0.02),
          [y + 0.14, y + 1.1],
          [line[i - 1].u, line[i].u],
          0,
          rail,
        );
    }
  }
}
