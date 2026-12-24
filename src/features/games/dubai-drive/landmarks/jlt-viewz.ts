// Viewz by Danube in Jumeirah Lakes Towers, two towers under construction, in
// the state of 24 December 2026: homes glazed up to the plant storeys, white
// cladding on two strips, pink film where its panels are still to come, raw
// slabs under scaffolding on top. The nearer tower is measured from photographs
// taken at Cluster M; the farther one stands behind it and is a copy (a guess).
import {
  chrome,
  every,
  facade,
  louvres,
  Model,
  metal,
  paint,
  rect,
} from "./coat";
import { crane, lattice } from "./jlt-corner-crane";
import {
  balconies,
  chance,
  clad,
  front,
  Glazing,
  JOINT,
  joints,
  rooms,
  SLAB,
  steps,
} from "./jlt-corner-kit";
import { around, boxy, DEEP, Faces, finish, name, side } from "./jlt-kit";
import { pane, ROOF, slat } from "./jlt-towers-kit";
import type { Point } from "./kit";

const FOOT = 33;
const STOREY = 3.75;
/** Twenty storeys of homes, two of plant, nineteen more, all raw above. */
const LOW = 37;
const PLANT = LOW + STOREY * 20;
const HIGH = PLANT + 6.9;
const ROOF_AT = HIGH + STOREY * 19;
const CLAD = 165;

const WHITE = clad("#c1c2c1");
const FILM = clad("#c6b6bc");
const RAW = paint("#8d8882");
const PLASTER = paint("#a6998b");
const UNDER = paint("#5d5a56");
const GLOOM = paint("#2b2927");
const MESH = metal("#73797d");
const LOGGIA = rooms("#a9aaa8", "#33475a", 1.8, STOREY);
const WALLS = {
  /** Block walls between raw slabs, with holes for doors and windows. */
  raw: paint("#a39e97"),
};
const BLUE = [chrome("#94b2d6"), chrome("#87a6cc"), chrome("#a0bcdd")];

const lower = Array.from({ length: 21 }, (_, i) => LOW + STOREY * i);
const upper = Array.from({ length: 20 }, (_, i) => HIGH + STOREY * i);

/** Raw floors between x0 and x1: slab edges, block walls and dark holes. */
function rawFloors(m: Model, [x0, x1]: Point, ys: number[], seed: number) {
  const slabs = new Faces();
  const walls = new Faces();
  const n = Math.max(Math.round((x1 - x0) / 3.4), 1);
  const w = (x1 - x0) / n;
  ys.forEach((y, k) => {
    // The slabs do not end in one line, some carry a trestle.
    const out = 1.1 + (chance(k >> 2, seed, 4) > 0.5 ? 0.35 : 0);
    slabs.slab(boxy(x0, x1, out), y - 0.3, y);
    for (let i = 0; i < n; i++) {
      const a = x0 + w * i;
      const wide = w * (0.42 + 0.2 * chance(i, k >> 1, seed));
      walls.quad(
        [a, y, -0.5],
        [a + wide, y, -0.5],
        [a + wide, y + STOREY - 0.3, -0.5],
        [a, y + STOREY - 0.3, -0.5],
      );
      walls.quad(
        [a + wide, y, -0.5],
        [a + w, y, -0.5],
        [a + w, y + 0.95, -0.5],
        [a + wide, y + 0.95, -0.5],
      );
    }
  });
  slabs.into(m, RAW, UNDER);
  walls.into(m, WALLS.raw);
}

/** Finished homes with a glass balustrade between white walls. */
function homes(m: Model, [x0, x1]: Point, ys: number[]) {
  for (const y of ys) pane(m, x0, x1, y, y + STOREY, -0.6, LOGGIA);
  balconies(m, ys, front(x0, x1, 0.7, -0.6), {
    edge: SLAB,
    down: 0.3,
    up: 0.12,
    high: 1.25,
  });
}

/** The side to the street, 59.5 m wide, x from its far end. */
function street(m: Model, wide: number) {
  const top = ROOF_AT;
  const f = new Faces();
  rawFloors(m, [-0.6, 10.5], [...lower.slice(0, 20), ...upper], 1);
  homes(m, [10.5, 19], [...lower.slice(0, 20), ...upper.slice(0, 11)]);
  rawFloors(m, [10.5, 19], upper.slice(11), 2);
  slat(f, [19, 19.8], [FOOT, 181], [-1, 0.1]);
  f.into(m, paint("#6f6a64"));
  // First strip of cladding: white below, film above, the raw core on top.
  slat(f, [19.8, 31], [FOOT, 109], [-1, 0.3]);
  f.into(m, WHITE);
  slat(f, [19.8, 31], [109, 160.5], [-1, 0.32]);
  slat(f, [19.8, 24.6], [62, 77], [0.2, 0.33]);
  f.into(m, FILM);
  slat(f, [19.6, 31], [160.5, 181], [-1, 0.1]);
  f.into(m, PLASTER);
  slat(f, [25.6, 31], [160.5, 180.6], [0, 0.35]);
  f.into(m, paint("#94866f"));
  slat(f, [26, 31.2], [172, 174.2], [0.4, 1.8]);
  f.into(m, metal("#7c8288"));
  homes(m, [31, 38.3], [...lower.slice(0, 20), ...upper.slice(0, 13)]);
  rawFloors(m, [31, 38.3], upper.slice(13), 3);
  // Blue glass in white bands, with a few storeys still open above.
  const g = new Glazing();
  const blue = (ys: number[], open: (k: number) => boolean) => {
    ys.forEach((y, k) => {
      pane(m, 38.3, 46, y - 0.25, y + 0.2, 0.14, SLAB);
      if (open(k)) {
        f.posts(steps(39.4, 45.4, 4), y + 0.2, y + STOREY - 0.25, 0.1, 0.12);
        return;
      }
      g.field(
        steps(38.3, 46, 5),
        [y + 0.2, y + STOREY - 0.25],
        0.1,
        (i) => BLUE[Math.floor(chance(i, k, 2) * 3)],
        { lean: 0.02 },
      );
    });
  };
  blue(lower.slice(0, 20), () => false);
  blue(upper.slice(0, 12), (k) => k === 2 || k > 6);
  g.into(m);
  f.into(m, MESH);
  // Small windows beside it, as far as the plant storeys.
  for (const y of lower.slice(0, 20)) {
    pane(m, 46.4, 48.7, y + 0.5, y + STOREY - 0.3, 0.1, LOGGIA);
    f.quad(
      [46, y - 0.25, 0.16],
      [49, y - 0.25, 0.16],
      [49, y + 0.5, 0.16],
      [46, y + 0.5, 0.16],
    );
  }
  f.posts([46.2, 48.85], LOW, PLANT, 0.16, 0.4);
  f.into(m, SLAB);
  slat(f, [49, wide], [FOOT, PLANT], [-1, 0.3]);
  slat(f, [46, wide], [PLANT, CLAD], [-1, 0.3]);
  f.into(m, WHITE);
  joints(m, [49, wide], [FOOT, CLAD], 0.36, { wide: 1.3, high: STOREY });
  joints(m, [19.8, 31], [FOOT, 109], 0.36, { wide: 1.3, high: STOREY });
  slat(f, [46, wide - 2.6], [CLAD, 168.6], [-1, 0.2]);
  f.into(m, FILM);
  // Plant storeys behind slats, cream where they are finished.
  const slats = louvres("#cfc9b4", 4, 1.2, 0);
  const rough = louvres("#8c8371", 3, 1.1, 0.25);
  pane(m, 38.3, 46, PLANT, HIGH - 0.3, 0.12, slats);
  for (const [a, b] of [
    [-0.6, 10.5],
    [10.5, 19],
    [31, 38.3],
  ])
    pane(m, a, b, PLANT, HIGH - 0.3, 0.05, rough);
  // The top storeys stand out over the glass, some behind smooth panels.
  const slabs = new Faces();
  for (const y of every(168.6, top, STOREY))
    slabs.slab(boxy(38.3, wide - 2, 1.5, -1), y - 0.35, y, true);
  slabs.into(m, RAW, UNDER);
  slat(f, [38.3, 57], [168.7, 171.4], [0, 0.6]);
  slat(f, [38.3, 57], [175.4, 177], [0, 0.6]);
  f.into(m, paint("#a7a6a3"));
  pane(m, 38.3, wide - 2, 168.6, top, -1.4, GLOOM);
  // Props under the two youngest slabs and tables at their edge.
  for (const y of [top - STOREY * 2, top - STOREY])
    f.posts(every(12, wide - 2, 1.5), y, y + STOREY - 0.3, 0.45, 0.13);
  f.into(m, paint("#9b8f7e"));
  slat(f, [38.3, wide - 1], [top - 0.4, top + 0.7], [0, 1.1]);
  f.into(m, paint("#9f8f78"));
  slat(f, [20, 24.5], [top, top + 4.6], [-6, -2]);
  slat(f, [29.7, 32.6], [top, top + 4.2], [-6, -2]);
  f.into(m, PLASTER);
  // A gondola on ropes, a board of the builder, the hoist at the left.
  m.box([53.6, 125.6, 0.9], [6.4, 2.5, 1], metal("#8f9382"));
  m.box([54.8, 50.6, 0.42], [8.6, 3.9, 0.2], paint("#a58c5a", 0.2));
  slat(f, [51.2, 58.4], [51.4, 53.4], [0.5, 0.56]);
  f.into(m, paint("#5f4d2c"));
  lattice(f, [1.8, FOOT, 1.9], [1.8, top, 1.9], 0.8, { post: 0.14, step: 3 });
  f.into(m, paint("#4a4b4c"));
  m.fine = true;
  // Rows of small print on the film.
  for (const y of every(110, 160, 1.25))
    for (let i = 0; i < 8; i++)
      f.quad(
        [20.5 + i * 1.32, y, 0.35],
        [21.4 + i * 1.32, y, 0.35],
        [21.4 + i * 1.32, y + 0.3, 0.35],
        [20.5 + i * 1.32, y + 0.3, 0.35],
      );
  f.into(m, paint("#b9626c"));
  f.posts([51, 56.2], 128, CLAD, 0.6, 0.05);
  f.into(m, JOINT);
  m.fine = false;
}

const FAR_HOMES = facade("#b9bab8", "#33475a", {
  pane: 4.5,
  storey: STOREY,
  band: 0.36,
  pier: 0.04,
  depth: 0.6,
});
const FAR_RAW = facade("#8d8882", "#2b2927", {
  pane: 3,
  storey: STOREY,
  band: 0.12,
  pier: 0.4,
  depth: 0.8,
});

/** The other three sides, plainer: nobody sees them from the corner. */
function plain(m: Model, wide: number, seed: number) {
  const f = new Faces();
  const n = Math.round(wide / 9);
  const w = wide / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = [-wide / 2 + w * i, -wide / 2 + w * (i + 1)];
    const white = (i + seed) % 3 === 1;
    const raw = white ? HIGH + STOREY * 12 : HIGH + STOREY * 9;
    if (white) {
      slat(f, [a, b], [FOOT, CLAD - 8], [-1, 0.3]);
      f.into(m, WHITE);
    } else {
      pane(m, a, b, FOOT, raw, -0.7, FAR_HOMES);
      pane(m, a, b, PLANT, HIGH - 0.3, 0.02, louvres("#8c8371", 3, 1.1, 0.2));
    }
    pane(m, a, b, raw, ROOF_AT, -0.7, FAR_RAW);
    m.fine = true;
    if (!white) homes(m, [a, b], [...lower.slice(0, 20), ...upper.slice(0, 9)]);
    rawFloors(m, [a, b], upper.slice(white ? 12 : 9), i + seed);
    m.fine = false;
  }
}

/** Grey safety screens hung before the edge of the raw storeys. */
function screens(m: Model, at: Point[], z: number) {
  const f = new Faces();
  for (const [x, y] of at)
    slat(f, [x - 3.2, x + 3.2], [y, y + 9], [z, z + 0.2]);
  f.into(m, MESH);
  for (const [x, y] of at)
    for (const k of [0, 4.4, 8.8])
      slat(f, [x - 3.4, x + 3.4], [y + k, y + k + 0.2], [z - 1.6, z + 0.4]);
  f.into(m, paint("#b9bec0"));
}

/** White waves on black in front of the parking storeys. */
function waves(m: Model, wide: number, y0: number, y1: number, phase: number) {
  pane(m, -wide / 2, wide / 2, y0, y1, 0.05, paint("#17181a"));
  const f = new Faces();
  const n = Math.round(wide / 3.4);
  const rows = 13;
  const pitch = (y1 - y0) / rows;
  const lift = (x: number, row: number) =>
    Math.sin((x / 24) * Math.PI * 2 + phase + row * 0.24) *
    1.25 *
    Math.sin((Math.PI * (row + 0.5)) / rows) ** 0.35;
  const thick = (x: number, row: number) =>
    pitch *
    (0.62 + 0.2 * Math.sin((x / 17) * Math.PI * 2 + phase * 2 + row * 0.5));
  const clamp = (y: number) => Math.min(Math.max(y, y0), y1);
  for (let row = 0; row < rows; row++)
    for (let k = 0; k < n; k++) {
      const [a, b] = [k, k + 1].map((i) => -wide / 2 + (wide * i) / n);
      const y = y0 + pitch * row + 0.2;
      f.quad(
        [a, clamp(y + lift(a, row)), 0.35],
        [b, clamp(y + lift(b, row)), 0.35],
        [b, clamp(y + lift(b, row) + thick(b, row)), 0.35],
        [a, clamp(y + lift(a, row) + thick(a, row)), 0.35],
      );
    }
  return f.into(m, paint("#e6e6e4", 0.35));
}

const WIDE = 59.5;
const THICK = 25.4;

/** One tower on its base, seen from the street; `s` is its nearer corner. */
function tower(m: Model, s: Point, turn: number, luffing: number) {
  m.at(s[0], 0, s[1], turn, () => {
    m.at(-WIDE, 0, 0, 0, () => street(m, WIDE));
    m.at(-WIDE / 2, 0, -THICK / 2, 0, () => {
      m.solid(rect(WIDE - 2.4, THICK - 2.4), FOOT, ROOF_AT - 0.3, GLOOM, ROOF);
      m.plate({ y: ROOF_AT, p: rect(WIDE, THICK) }, RAW);
      for (const { turn: t, out, wide } of around(WIDE, THICK).slice(1))
        side(m, t, out - 0.4, () => plain(m, wide, Math.round(t)));
      side(m, Math.PI / 2, WIDE / 2, () =>
        screens(
          m,
          [
            [8, 170],
            [8, 160],
            [4, 151],
            [9, 130],
            [9, 121],
          ],
          2.6,
        ),
      );
      side(m, -Math.PI / 2, WIDE / 2, () =>
        screens(
          m,
          [
            [-7, 178],
            [-7, 168],
            [2, 172],
          ],
          2.2,
        ),
      );
    });
    crane(m, {
      at: [-WIDE - 1.6, FOOT, -3],
      high: ROOF_AT + 7 - FOOT,
      heading: 18 + (turn * 180) / Math.PI + luffing,
      jib: 42,
      raise: 72,
      head: paint("#a9adaf"),
    });
    // The base: waves on the parking floors, plain white at the corner.
    const [w, d] = [66, 40];
    m.at(3 - w / 2, 0, 6 - d / 2, 0, () => {
      m.solid(rect(w - 1.5, d - 1.5), DEEP, 5, GLOOM, RAW);
      m.solid(rect(w, d), 5, FOOT - 0.4, SLAB, ROOF);
      const f = new Faces();
      for (const { turn: t, out, wide } of around(w, d))
        side(m, t, out, () => {
          for (const x of every(-wide / 2 + 1, wide / 2, 8))
            slat(f, [x - 0.6, x + 0.6], [DEEP, 5], [-1.2, 0]);
          f.into(m, SLAB);
          const plainEnd = t === 0 ? 11 : 0;
          m.at(-plainEnd / 2, 0, 0, 0, () =>
            waves(m, wide - plainEnd - 1, 6.4, FOOT - 1.2, t * 2),
          );
        });
      m.solid(rect(w + 0.6, d + 0.6), FOOT - 1.3, FOOT, WHITE, ROOF);
    });
  });
}

/** Viewz by Danube, 196 m so far. The rings only give the place. */
export function viewzTowers() {
  const m = new Model(330);
  const turn = -0.713;
  tower(m, [-28.7, 65.1], turn, 0);
  tower(m, [6.2, 25.4], turn, 60);
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const [x, z] = [-17, 6.5];
  return finish(
    m,
    0,
    name(
      "DANUBE",
      13,
      "#e8e7e4",
      [[[-28.7 + x * c + z * s, 27.4, 65.1 + z * c - x * s], turn]],
      { reach: 600 },
    ),
  );
}
