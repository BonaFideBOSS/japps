// Three raw towers of Uptown Dubai as they stood on 24 December 2026, seen from
// Cluster M: Mercer House north with its blue climbing form, and the two office
// blocks behind the plaza. Heights come from storeys counted in photographs.
import { chrome, every, grow, lamp, Model, paint, rect } from "./coat";
import { crane, hammerhead } from "./jlt-corner-crane";
import { chance, Glazing, steps } from "./jlt-corner-kit";
import { DEEP, Faces, finish } from "./jlt-kit";
import { centred, slat } from "./jlt-towers-kit";
import type { Point } from "./kit";

/** World metres of the middle, and the same in the plan of the area. */
export const UPTOWN_RAW: Point = [-13540, 15100];
const here = (list: Point[]) =>
  list.map(([x, z]): Point => [x - 13100 + 13540, z + 13500 - 15100]);

const RAW = paint("#7f7870");
const DARK = paint("#4f4a45");
const GLOOM = paint("#1c1a19");
const STEEL = paint("#5b5f62");
const NET = paint("#a58a62");
const YELLOW = paint("#b39a2c");

const turnOf = (a: Point, b: Point) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
const far = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Slabs on columns; `spikes` are the trays that stand out at the corners. */
function frame(
  m: Model,
  ring: Point[],
  ys: number[],
  { apart = 7, deep = 6, spikes = 0, out = 0, seed = 1 } = {},
) {
  const f = new Faces();
  const top = ys[ys.length - 1];
  m.solid(grow(ring, -deep), ys[0], top, GLOOM, DARK);
  const edge = out ? grow(ring, out) : ring;
  for (const y of ys) {
    f.band([...edge, edge[0]], y - 0.45, y);
    m.plate({ y: y - 0.45, p: edge }, DARK);
  }
  m.plate({ y: top, p: edge }, RAW);
  f.into(m, RAW);
  const [columns, trays, lights] = [new Faces(), new Faces(), new Faces()];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const l = far(a, b);
    const n = Math.max(Math.round(l / apart), 1);
    m.at(a[0], 0, a[1], turnOf(a, b), () => {
      for (let k = 0; k < n; k++) {
        const x = Math.max((l * k) / n, 0.6);
        slat(columns, [x - 0.55, x + 0.55], [ys[0], top], [-2.4, -0.6]);
        // Block walls and shutters close a bay here and there.
        ys.slice(0, -1).forEach((y, j) => {
          const h = ys[j + 1] - y - 0.45;
          if (chance(k, j, seed + i) > 0.74)
            columns.quad(
              [x + 0.6, y, -1.8],
              [x + (l / n) * 0.8, y, -1.8],
              [x + (l / n) * 0.8, y + h, -1.8],
              [x + 0.6, y + h, -1.8],
            );
          if (j % 3 && chance(j, k, seed + i + 9) > 0.8)
            lights.quad(
              [x + 2, y + h - 0.5, -3],
              [x + 3.6, y + h - 0.5, -3],
              [x + 3.6, y + h - 0.36, -3],
              [x + 2, y + h - 0.36, -3],
            );
        });
      }
      columns.into(m, RAW);
      lights.into(m, lamp("#f2f5ff", 0.9));
      if (spikes)
        for (const y of ys.slice(1, -spikes))
          for (const [x0, x1] of [
            [0.4, 5],
            [l - 5, l - 0.4],
          ])
            trays.quad(
              [x0, y + 0.1, 0],
              [x0, y + 0.5, 2.4],
              [x1, y + 0.5, 2.4],
              [x1, y + 0.1, 0],
            );
      trays.into(m, STEEL);
      m.fine = true;
      for (const y of ys.slice(1, -1))
        trays.band(
          [
            [0, 0.02],
            [l, 0.02],
          ],
          y + 0.95,
          y + 1.05,
        );
      trays.into(m, NET);
      m.fine = false;
    });
  });
}

/** Mercer House north: 26 storeys on tall columns over a broad base. */
function mercer(m: Model) {
  const ring = here([
    [-509.5, 1489.5],
    [-530.4, 1516.3],
    [-495.9, 1542.4],
    [-475, 1515.6],
  ]);
  const base = here([
    [-509.2, 1488.3],
    [-544, 1534],
    [-544, 1589],
    [-497, 1572],
    [-490, 1556.7],
    [-464.3, 1522.5],
  ]);
  frame(m, base, every(0, 13, 4.1), { apart: 9, seed: 3 });
  frame(m, ring, [12.4, 27], { apart: 10, deep: 12, seed: 5 });
  const ys = every(27, 114, 3.84);
  frame(m, grow(ring, -0.8), ys, { apart: 7.6, spikes: 4, out: 0.8, seed: 7 });
  const top = ys[ys.length - 1];
  // Netting hangs round the corners of the youngest storeys.
  ring.forEach((b, i) => {
    const a = ring[(i + 3) % 4];
    const c = ring[(i + 1) % 4];
    for (const [p, q, back] of [
      [b, c, false],
      [a, b, true],
    ] as const) {
      const l = far(p, q);
      m.at(p[0], 0, p[1], turnOf(p, q), () => {
        const f = new Faces();
        const low = i % 2 ? top - 19 : top - 12;
        slat(
          f,
          back ? [l - 6, l + 0.6] : [-0.6, 6],
          [low, top + 4],
          [0.7, 0.8],
        );
        f.into(m, NET);
      });
    }
  });
  const [mid] = centred(ring);
  const t = turnOf(ring[0], ring[1]);
  const blue = paint("#3a7fb4", 0.04);
  const put = (w: number, d: number, dx: number, y0: number, y1: number) =>
    m.solid(
      rect(w, d, t).map(
        ([x, z]): Point => [
          x + mid[0] + Math.cos(t) * dx,
          z + mid[1] - Math.sin(t) * dx,
        ],
      ),
      y0,
      y1,
      blue,
      DARK,
    );
  put(30, 21, 0, top, top + 8.4);
  put(18, 21.6, -5, top + 8.4, top + 14);
  m.at(mid[0], 0, mid[1], t, () => {
    for (const s of [0, Math.PI])
      m.at(0, 0, 0, s, () => {
        const f = new Faces();
        slat(f, [-15.2, 15.2], [top + 3.9, top + 4.4], [10.4, 11]);
        f.into(m, paint("#2b5f8c"));
      });
  });
  crane(m, {
    at: [mid[0] + 8, top, mid[1] - 4],
    high: 27,
    heading: 232,
    jib: 56,
    raise: 74,
    rope: 30,
  });
  crane(m, {
    at: [mid[0] - 13, 13, mid[1] - 15],
    high: top + 6 - 13,
    heading: 262,
    jib: 60,
    raise: 48,
    rope: 62,
  });
}

/** Office block behind the tower: raw storeys round a sheet of new glass. */
function east(m: Model) {
  const ring = here([
    [-395, 1652],
    [-398, 1688],
    [-346, 1694],
    [-342, 1656],
  ]);
  const ys = every(0, 77, 5.1);
  frame(m, ring, ys, { apart: 8.6, spikes: 2, seed: 11 });
  const top = ys[ys.length - 1];
  const [a, b] = [ring[3], ring[0]];
  const l = far(a, b);
  m.at(a[0], 0, a[1], turnOf(a, b), () => {
    const g = new Glazing();
    const pick = [chrome("#8aa6b4"), chrome("#7d99a8"), chrome("#a9c0c9")];
    g.field(steps(l * 0.2, l * 0.76, 12), every(12, 44, 2.55), 0.7, (i, j) =>
      chance(i, j, 21) > 0.96 || (i > 9 && j > 9) || (i < 2 && j > 10)
        ? null
        : pick[Math.floor(chance(i, j) * 3)],
    );
    g.into(m);
  });
  m.solid(grow(ring, -7), top, top + 3, YELLOW, DARK);
  m.solid(grow(ring, -12), top + 3, top + 7, YELLOW, DARK);
  const [mid] = centred(ring);
  hammerhead(m, {
    at: [mid[0] + 6, top, mid[1] - 6],
    high: 22,
    heading: 100,
    jib: 34,
  });
  crane(m, {
    at: [ring[0][0] - 10, 0, ring[0][1] - 4],
    high: 88,
    heading: 118,
    jib: 48,
    raise: 74,
    arm: paint("#b9b39f"),
    mast: paint("#b9a56a"),
  });
}

/** The lower block between the two others. */
function middle(m: Model) {
  const ring = here([
    [-433, 1640],
    [-470, 1646],
    [-474, 1680],
    [-428, 1690],
  ]);
  const ys = every(0, 52, 4.7);
  frame(m, ring, ys, { apart: 8, spikes: 1, seed: 17 });
  const top = ys[ys.length - 1];
  m.solid(grow(ring, -6), top, top + 2.4, YELLOW, DARK);
  m.solid(grow(ring, -11), top + 2.4, top + 6, YELLOW, DARK);
  const [mid] = centred(ring);
  crane(m, {
    at: [mid[0] + 4, top, mid[1]],
    high: 14,
    heading: 62,
    jib: 50,
    raise: 48,
    head: paint("#8d3a34"),
  });
}

export function uptownRaw() {
  const m = new Model(420);
  mercer(m);
  east(m);
  middle(m);
  // Hoarding towards the street, with a gate of mesh.
  const line = here([
    [-459, 1512],
    [-507, 1482],
    [-548, 1531],
    [-552, 1592],
  ]);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i + 1], line[i]];
    m.at(a[0], 0, a[1], turnOf(a, b), () =>
      m.box(
        [far(a, b) / 2, DEEP, 0],
        [far(a, b), 4.4 - DEEP, 0.14],
        paint(i ? "#a39a86" : "#6f7468"),
      ),
    );
  }
  return finish(m, 0);
}
