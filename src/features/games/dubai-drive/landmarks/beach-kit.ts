// Parts that the houses and grounds of The Beach share: places along the promenade,
// raised terraces with broad steps, planted beds in kerbs of stone, walls of slats,
// roofs like blades. Lengths along the promenade run from its northern end.
import { type Finish, louvres, metal, paint, paved, stone, tile } from "./coat";
import { outward } from "./jbr-kit";
import { PAVE, type Stage } from "./jbr-stage";
import { PROMENADE } from "./jbr-walk-data";
import type { Point } from "./kit";
import { flowerBed, hedge } from "./street-green";
import type { Street } from "./street-kit";

export const graphite = paint("#4a4744", 0.15);
export const ink = paint("#1c1c1d", 0.15);
export const steel = metal("#8f9192", 0.2);
export const umber = paint("#4a3428", 0.3);
export const rust = paint("#7a4a33", 0.3);
export const oak = louvres("#9b8266", 2.6, 0.13);
export const greyBoards = louvres("#8d8579", 2.6, 0.13);
export const travertine = tile("#cdbfa8", 0.35);
export const slabStone = paved("#b5ab9d", 1.2, 0.6, 0.35);
export const kerbStone = stone("#b9b4a9", 0.25);
export const stepStone = paved("#a5a29b", 1.2, 0.4, 0.3);
export const deckBoards = louvres("#8a5f45", 3, 0.14);

/** Height of the cubes that pave the promenade. */
export const WALK = 0.262;

const lengths = PROMENADE.reduce<number[]>((list, p, i) => {
  const q = PROMENADE[Math.max(i - 1, 0)];
  list.push((list[i - 1] ?? 0) + Math.hypot(p[0] - q[0], p[1] - q[1]));
  return list;
}, []);
function on(s: number): Point {
  let i = lengths.findIndex((l) => l >= s);
  if (i < 1) i = s <= 0 ? 1 : PROMENADE.length - 1;
  const [a, b] = [PROMENADE[i - 1], PROMENADE[i]];
  const t = (s - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
/** Way of the promenade at `s`, to the south-west; bends are rounded. */
export function way(s: number): Point {
  const [a, b] = [on(s - 3), on(s + 3)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
}
/** Place `s` metres along the promenade and `d` metres inland of its middle. */
export function bank(s: number, d = 0): Point {
  const [x, z] = on(s);
  const [u, v] = way(s);
  return [x + v * d, z - u * d];
}
/** Points along the promenade, `d` metres inland. */
export const shore = (s0: number, s1: number, d: number, step = 3): Point[] => {
  const n = Math.max(Math.ceil(Math.abs(s1 - s0) / step), 1);
  return Array.from({ length: n + 1 }, (_, i) =>
    bank(s0 + ((s1 - s0) * i) / n, d),
  );
};
/** Turn of a thing at `s` that looks to the sea, or inland. */
export const facing = (s: number, sea = true) => {
  const [u, v] = way(s);
  return sea ? Math.atan2(-v, u) : Math.atan2(v, -u);
};

/** Raised ground from a line along the promenade to the walls of a house. */
export function terraceOf(
  s: Stage,
  [from, to]: Point,
  edge: number,
  inner: Point[],
  y: number,
  top: Finish = slabStone,
) {
  const ring = [...shore(from, to, edge), ...inner].map((q) => s.p(q));
  s.m.solid(outward(ring), 0, y, kerbStone, top);
}
/** Broad steps from the promenade up to such a terrace. */
export function stepsOf(
  s: Stage,
  [from, to]: Point,
  edge: number,
  y: number,
  n: number,
  run = 0.36,
  rails: number[] = [],
) {
  const { m } = s;
  for (let i = 1; i < n; i++) {
    const ring = [
      ...shore(from, to, edge - i * run),
      ...shore(to, from, edge + 0.04),
    ].map((q) => s.p(q));
    m.solid(
      outward(ring),
      0,
      WALK + ((y - WALK) * (n - i)) / n,
      kerbStone,
      stepStone,
    );
  }
  // Square brown posts with a sloping timber rail.
  for (const at of rails) {
    const [a, b] = [bank(at, edge + 0.3), bank(at, edge - n * run - 0.1)].map(
      (q) => s.p(q),
    );
    m.box([a[0], y, a[1]], [0.12, 0.95, 0.12], umber, facing(at));
    m.box([b[0], WALK, b[1]], [0.12, 0.95, 0.12], umber, facing(at));
    m.bar(
      [
        [a[0], y + 0.95, a[1]],
        [b[0], WALK + 0.95, b[1]],
      ],
      0.05,
      umber,
      4,
    );
  }
}

export interface Bed {
  /** Height of the kerb, and what grows above it. */
  kerb?: number;
  high?: number;
  petals?: string[];
  green?: "lime" | "box" | "olive" | "grey" | "ficus" | "straw";
  bloom?: number;
  seed?: number;
}
/** Shrubs in a kerb of pale stone; the ring in metres of the plan. */
export function bed(s: Stage, ring: Point[], look: Bed = {}) {
  const { kerb = 0.42, high = 0.55, petals = [], green = "lime" } = look;
  const { m } = s;
  const local = outward(ring.map((q) => s.p(q)));
  const [cx, cz] = [0, 1].map(
    (k) => local.reduce((n, q) => n + q[k], 0) / local.length,
  );
  const inner = local.map(([x, z]): Point => {
    const l = Math.hypot(x - cx, z - cz) || 1;
    const k = Math.max(l - 0.3, 0.1) / l;
    return [cx + (x - cx) * k, cz + (z - cz) * k];
  });
  m.solid(local, 0, WALK + kerb, kerbStone, kerbStone);
  m.plate({ y: WALK + kerb + 0.013, p: inner }, paint("#5a4a38", 0.1));
  flowerBed(m, inner, WALK + kerb, {
    high,
    petals,
    green,
    bloom: look.bloom ?? (petals.length ? 0.3 : 0),
    seed: look.seed ?? 1,
  });
}
/** Bed along the promenade between two distances from it. */
export const strip = (
  s: Stage,
  [from, to]: Point,
  [d0, d1]: Point,
  look?: Bed,
) => bed(s, [...shore(from, to, d0, 4), ...shore(to, from, d1, 4)], look);
/** Clipped hedge along the promenade. */
export const row = (
  s: Stage,
  [from, to]: Point,
  d: number,
  look: Parameters<typeof hedge>[3],
  y = WALK,
) =>
  hedge(
    s.m,
    shore(from, to, d, 4).map((q) => s.p(q)),
    y,
    look,
  );

/** Level slats with air between them before a dark wall; x and y in a front. */
export function slats(
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  {
    look = umber,
    back = ink as Finish | null,
    step = 0.36,
    high = 0.17,
    z = 0.1,
    thick = 0.07,
  } = {},
) {
  if (back) m.box([(x0 + x1) / 2, y0, z - 0.4], [x1 - x0, y1 - y0, 0.1], back);
  const n = Math.floor((y1 - y0) / step);
  for (let i = 0; i < n; i++)
    m.box(
      [(x0 + x1) / 2, y0 + (i + 0.5) * step - high / 2, z],
      [x1 - x0, high, thick],
      look,
    );
  // Posts that carry them.
  const p = Math.max(Math.round((x1 - x0) / 3.4), 1);
  for (let i = 0; i <= p; i++)
    m.box([x0 + ((x1 - x0) * i) / p, y0, z - 0.09], [0.09, y1 - y0, 0.09], ink);
}
/** Upright fins before a front. */
export function fins(
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  {
    look = rust,
    step = 0.45,
    wide = 0.12,
    deep = 0.34,
    z = 0.3,
    lean = 0,
  } = {},
) {
  const n = Math.round((x1 - x0) / step);
  for (let i = 0; i <= n; i++)
    m.box(
      [x0 + ((x1 - x0) * i) / n, y0, z],
      [wide, y1 - y0, deep],
      look,
      0,
      lean * ((i * 7) % 3 ? 0 : 1),
    );
}
/** Beams on posts with slats across, over a roof terrace. */
export function pergola(
  m: Street,
  [x0, x1]: Point,
  [z0, z1]: Point,
  [y0, y1]: Point,
  { look = umber, bays = 5, slat = 0.5 } = {},
) {
  for (let i = 0; i <= bays; i++) {
    const x = x0 + ((x1 - x0) * i) / bays;
    for (const z of [z0, z1]) m.box([x, y0, z], [0.16, y1 - y0, 0.16], look);
    m.box([x, y1, (z0 + z1) / 2], [0.14, 0.26, z1 - z0 + 0.8], look);
  }
  for (const z of [z0, z1])
    m.box([(x0 + x1) / 2, y1 - 0.02, z], [x1 - x0 + 0.5, 0.22, 0.14], look);
  const n = Math.round((x1 - x0) / slat);
  for (let i = 0; i < n; i++)
    m.box(
      [x0 + ((i + 0.5) * (x1 - x0)) / n, y1 + 0.26, (z0 + z1) / 2],
      [0.07, 0.14, z1 - z0 + 0.6],
      look,
    );
}
/** Clear panes with a steel rail along the edge of a roof terrace. */
export function guard(m: Street, x0: number, x1: number, y: number, z = 0) {
  m.sheet(
    1,
    1,
    (u, v) => [x0 + (x1 - x0) * u, y + 0.04 + 0.96 * v, z],
    paint("#a9bfc2", 0.25),
  );
  m.box([(x0 + x1) / 2, y + 1, z], [x1 - x0, 0.05, 0.07], steel);
}
export { PAVE };
