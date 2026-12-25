// Iris Blue at the mouth of the basin: tan stone frames round fields of
// blue-green glass, on a cream car park with restaurants at its foot.
import {
  fabric,
  facade,
  grow,
  lamp,
  leaf,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  body,
  decked,
  floors,
  from,
  on,
  type Side,
  type Strip,
  shop,
  type Tower,
} from "./marina-north-kit";

const PLAN: Point[] = [
  [533.9, -850],
  [511.5, -827.7],
  [524.6, -814.6],
  [547.1, -836.9],
];
const BASE: Point[] = [
  [489.7, -808.7],
  [532.8, -770.2],
  [542.5, -773.7],
  [558.5, -833.2],
  [532.7, -856.3],
];
const STOREY = 3.42;
const FOOT = 13.3;
const TOP = 124;

const TAN = "#c9a582";
const tan = paint(TAN, 0.16);
const sea = facade("#7fa3a3", "#2f8288", {
  pane: 1.5,
  storey: STOREY,
  band: 0.12,
  pier: 0.03,
  depth: 0.06,
});
const open = facade(TAN, "#21484d", {
  pane: 4,
  storey: STOREY,
  band: 0.3,
  pier: 0.06,
  depth: 1.2,
});
const window = facade(TAN, "#2c656b", {
  pane: 2.6,
  storey: STOREY,
  band: 0.32,
  pier: 0.2,
  depth: 0.3,
});

/** Towards the basin and the street: glass and balconies in a stone frame. */
const broad: Strip[] = [
  { w: 1.5, f: tan, z: 0.7 },
  { w: 3, f: open, z: -0.2 },
  { w: 8.4, f: sea },
  { w: 3.4, f: open, z: -0.2 },
  { w: 6.4, f: sea },
  { w: 4, f: open, z: -0.2 },
  { w: 1.8, f: tan, z: 0.7 },
];
const back: Strip[] = [
  { w: 1.6, f: tan, z: 0.5 },
  { w: 5, f: open, z: -0.3 },
  { w: 2.2, f: window },
  { w: 5, f: open, z: -0.3 },
  { w: 1.2, f: tan, z: 0.3 },
  { w: 5, f: open, z: -0.3 },
  { w: 2.2, f: window },
  { w: 5, f: open, z: -0.3 },
  { w: 1.6, f: tan, z: 0.5 },
];
const narrow: Strip[] = [
  { w: 1.5, f: tan, z: 0.5 },
  { w: 3.5, f: sea, z: -0.3 },
  { w: 0.7, f: tan, z: 0.4 },
  { w: 2.5, f: window, z: 0.2 },
  { w: 0.7, f: tan, z: 0.4 },
  { w: 2.5, f: open, z: -0.4 },
  { w: 0.7, f: tan, z: 0.4 },
  { w: 4.3, f: sea, z: -0.3 },
  { w: 2.2, f: tan, z: 0.5 },
];

function shaft(m: Model) {
  body(m, PLAN, FOOT, TOP, [broad, narrow, back, narrow], tan, tan, 135);
  const ys = floors(FOOT, STOREY, 32, 1);
  const slab = paint("#d3b496", 0.12);
  const rail = metal("#8fb3b1", 0.05);
  const [front, , rear] = from(PLAN, 135);
  decked(m, front, broad, [1, 3, 5], ys, 1.1, slab, rail);
  decked(m, rear, back, [1, 3, 5, 7], ys, 1.3, slab, rail, { bow: 0.4 });
  for (const s of [from(PLAN, 45)[0], from(PLAN, 225)[0]])
    decked(m, s, narrow, [5], ys, 0.5, slab, rail);
  // White sills run through the glass, three thicker ones close the top.
  on(m, front, () => {
    const f = new Faces();
    const h = front.w / 2 - 2;
    m.fine = true;
    for (const y of ys) block(f, [-h, h], [y - 0.12, y + 0.06], [-0.05, 0.22]);
    f.into(m, paint("#dcd6c8", 0.12));
    m.fine = false;
    for (const y of [TOP - 6.6, TOP - 3.4, TOP - 0.4])
      block(f, [-h, h], [y, y + 0.7], [-0.1, 0.9]);
    f.into(m, paint("#dccab4", 0.14));
  });
  // A storey of glass below a cap of stone that rises towards the street.
  m.solid(grow(PLAN, -0.2), TOP, TOP + 4.6, sea, tan);
  on(m, front, () => {
    const f = new Faces();
    const h = front.w / 2 + 0.3;
    const [y0, y1, y2] = [TOP + 4.6, TOP + 7.4, TOP + 10.4];
    const d = 18.9;
    const q = (x: number, y: number, z: number): Vec => [x, y, z];
    f.quad(q(-h, y0, 0.7), q(h, y0, 0.7), q(h, y1, 0.7), q(-h, y1, 0.7));
    f.quad(q(h, y0, -d), q(-h, y0, -d), q(-h, y2, -d), q(h, y2, -d));
    f.quad(q(-h, y1, 0.7), q(h, y1, 0.7), q(h, y2, -d), q(-h, y2, -d));
    f.quad(q(h, y0, 0.7), q(h, y0, -d), q(h, y2, -d), q(h, y1, 0.7));
    f.quad(q(-h, y0, -d), q(-h, y0, 0.7), q(-h, y1, 0.7), q(-h, y2, -d));
    f.quad(q(-h, y0, -d), q(h, y0, -d), q(h, y0, 0.7), q(-h, y0, 0.7));
    f.into(m, paint("#d0ae8d", 0.18));
  });
}

const cream = paint("#e0cdb9", 0.2);
const slots = facade("#a39791", "#3a3431", {
  pane: 1.15,
  storey: 2.4,
  band: 0.03,
  pier: 0.46,
  depth: 0.2,
});
/** Rows of lying openings in the car park. */
const ROWS = [3.6, 6.55, 9.5];

/** A side of the car park; `signs` are blank fields left and right. */
const side = (m: Model, s: Side, blank: Point) =>
  on(m, s, () => openings(m, s.w, blank));

function openings(m: Model, w: number, [left, right]: Point) {
  const h = w / 2;
  const f = new Faces();
  const [a, b] = [-h + left, h - right];
  const n = Math.max(1, Math.round((b - a) / 7.8));
  const step = (b - a) / n;
  for (let i = 0; i <= n; i++) {
    const x = a + i * step;
    block(f, [x - 0.45, x + 0.45], [0, FOOT + 0.35], [0, 0.32]);
    if (i < n)
      for (const y of ROWS) {
        panel(m, x + 0.45, x + step - 0.45, y, y + 2.4, 0.06, slots);
        block(f, [x + 0.45, x + step - 0.45], [y + 2.4, y + 2.95], [0, 0.2]);
      }
  }
  block(f, [-h, h], [FOOT - 1, FOOT + 0.1], [0, 0.24]);
  f.into(m, cream);
  m.fine = true;
  // Glass rail on the roof edge.
  panel(m, -h, h, FOOT + 0.1, FOOT + 1.2, -0.3, metal("#a5bfbd", 0.04));
  m.fine = false;
}

export const irisBlue: Tower = (m, signs) => {
  shaft(m);
  m.solid(BASE, 0, FOOT, cream, paint("#b7a48f"));
  const [canal, street, plot, corner, basin] = from(BASE, 42);
  side(m, basin, [0.6, 5.6]);
  side(m, canal, [5.6, 5.8]);
  side(m, street, [10, 0.6]);
  for (const s of [plot, corner])
    on(m, s, () => panel(m, -s.w / 2, s.w / 2, 3.4, FOOT - 1.4, 0.05, slots));
  on(m, basin, () => {
    const h = basin.w / 2;
    panel(m, -h + 0.8, h - 6, 0.1, 3.2, 0.12, shop("#4a4744", "#4d6166"));
    const f = new Faces();
    f.slab(
      [
        [-h + 1, 0],
        [-h + 1, 1.7],
        [h - 7, 1.7],
        [h - 7, 0],
      ],
      3.15,
      3.4,
      true,
    );
    f.into(m, paint("#cfc6ba", 0.3));
  });
  on(m, canal, () => {
    const h = canal.w / 2;
    // White front of one restaurant, cream awnings of the other.
    panel(m, -h, -h + 5.4, 0, 3.4, 0.14, paint("#efeeea", 0.4));
    panel(m, -h + 5.4, -2, 0.1, 3.2, 0.14, shop("#5a554e", "#566a6c"));
    panel(m, -2, h - 0.5, 0.1, 3.2, 0.14, shop("#6a5b48", "#6c6a5c"));
    m.sheet(
      1,
      1,
      (u, v): Vec => [-4 + (h + 3.4) * u, 2.75 + 0.75 * v, 3.3 - 3.1 * v],
      fabric("#e2d3b4", 0.5),
      [h + 3.4, 3.2],
    );
    const f = new Faces();
    block(f, [-4, h - 0.6], [2.6, 2.78], [3.2, 3.32]);
    for (let i = 0; i <= 5; i++) {
      const x = -3.8 + ((h + 3) * i) / 5;
      block(f, [x - 0.05, x + 0.05], [0, 2.7], [3.2, 3.3]);
    }
    f.into(m, metal("#b3aca0", 0.1));
    m.box(
      [(h - 4.4) / 2, 2.66, 1.7],
      [h + 2.6, 0.05, 0.08],
      lamp("#ffd79a", 1),
    );
  });
  for (const s of [canal, basin]) {
    // The name stands on the blank fields at the corner.
    const x = s === canal ? [-14.5, 14.4] : [27.9];
    for (const u of x) {
      signs.push(["IRIS", 1.9, "#4a4f55", s, u - 1.05, 9, 0.12]);
      signs.push(["blue", 2, "#3d93cf", s, u + 1.05, 8.9, 0.12]);
      signs.push(["بناية ايريس بلو", 3.6, "#4a4f55", s, u, 10.9, 0.12]);
    }
  }
  signs.push(["IRAN ZAMIN", 5.2, "#26221f", canal, -13.6, 4, 0.36]);
  signs.push(["مطعم ایران زمین", 4, "#26221f", canal, -8.4, 4, 0.36]);
  signs.push(["ILOLI", 2.6, "#f6f1e6", canal, 2.4, 4.1, 0.5]);
  signs.push(["إي لولي", 2.4, "#f6f1e6", canal, 9.6, 4.1, 0.5]);
  // Garden on the roof: hedges, palms are planted by the map.
  m.fine = true;
  for (const s of [canal, basin])
    on(m, s, () =>
      m.box([0, FOOT, -1.6], [s.w * 0.7, 0.9, 1.2], leaf("#4d6f35")),
    );
  // Brown slats over the terrace on the corner of the basin.
  on(m, basin, () => {
    const f = new Faces();
    const h = basin.w / 2;
    for (let i = 0; i < 14; i++)
      block(
        f,
        [h - 13 + i * 0.75, h - 12.86 + i * 0.75],
        [FOOT + 2.7, FOOT + 2.85],
        [-6.4, -1.2],
      );
    for (const x of [h - 13, h - 3])
      for (const z of [-6.2, -1.4])
        block(f, [x, x + 0.2], [FOOT, FOOT + 2.7], [z, z + 0.2]);
    f.into(m, paint("#6f4c3a"));
  });
  m.fine = false;
};
