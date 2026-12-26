// Al Habtoor Tower at the bend of Marina Walk: sand-coloured piers with strips of
// blue windows, a round column of blue glass down to the water, a lower white
// wing, and a base of violet-grey polished stone.
import { facade, type Model, metal, oval, paint } from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  balconies,
  block,
  body,
  cuts,
  decked,
  fit,
  floors,
  from,
  front,
  looks,
  on,
  place,
  type Side,
  type Strip,
  shop,
  sides,
  swell,
  type Tower,
} from "./marina-north-kit";
import { PODIUM } from "./marina-north-scape";

const F = 3.05;
const FOOT = 15.3;
const TOP = FOOT + 30 * F;
const LOW = FOOT + 25 * F;

const MAIN: Point[] = [
  [781.3, -603.6],
  [795.9, -568.5],
  [816.2, -576.9],
  [801.6, -612],
];
const WING: Point[] = [
  [802.2, -610.6],
  [812.2, -586.6],
  [823.7, -591.4],
  [813.7, -615.4],
];
/** Heading of the front to the water. */
const NORTH = 337;

const tan = paint("#d6c1a8", 0.18);
const white = paint("#ddd9d1", 0.18);
const stone = paint("#77707a", 0.14);
const rail = metal("#9cc0ba", 0.05);
const { glass, deep } = looks(F);
const blue = glass("#2a5f9c", "#d8d5cd", 1.3, 0.16);
const column = glass("#24599a", "#7f9cbb", 0.9, 0.08);
const open = deep("#d6c1a8", "#33404a", 0.26, 3.6, 0.06);
const pale = deep("#d9d8d2", "#3c4a52", 0.24, 4, 0.04);

/** Polished stone with bays of blue glass, balconies with rails of green glass. */
function base(m: Model, s: Side) {
  const bay = facade("#5d6a78", "#2c6ea0", {
    pane: 1.4,
    storey: 3.9,
    band: 0.06,
    pier: 0.05,
    depth: 0.1,
  });
  const n = Math.max(1, Math.round(s.w / 8.4));
  const list: Strip[] = [{ w: 2.6, f: stone }];
  for (let i = 0; i < n; i++)
    list.push({ w: 3.6, f: bay, z: 0.3, bow: 0.7 }, { w: 3.6, f: stone });
  on(m, s, () => {
    const h = s.w / 2;
    front(m, s.w, 3.9, FOOT, list, stone);
    panel(m, -h, h, 0.06, 3.5, -0.3, fit(shop("#6d6a70", "#4a6a72"), s.w));
    const [f, g] = [new Faces(), new Faces()];
    block(f, [-h, h], [3.4, 3.95], [-0.5, 0.5]);
    m.fine = true;
    cuts(s.w, list).forEach(([x0, x1], i) => {
      const [a, b] = [x0 - 0.6, x1 + 0.6];
      const path: Point[] = [[a, 0], ...swell(a, b, 0.9, 1, 6), [b, 0]];
      if (i % 2) balconies(f, g, path, [7.8, 11.7]);
    });
    f.into(m, paint("#c9c6c6", 0.16));
    g.into(m, rail);
    m.fine = false;
  });
}

export const habtoor: Tower = (m) => {
  const wet: Strip[] = [
    { w: 2.6, f: tan, z: 0.3 },
    { w: 4, f: open, z: -0.4 },
    { w: 4.4, f: tan },
    { w: 1.3, f: white, z: 0.4 },
    { w: 2.7, f: blue, z: 0 },
    { w: 1.2, f: tan, z: 0.4 },
    { w: 3.4, f: open, z: -0.4 },
    { w: 2.4, f: tan, z: 0.3 },
  ];
  const broad: Strip[] = [
    { w: 3, f: tan, z: 0.3 },
    { w: 3.4, f: blue, z: -0.1 },
    { w: 2.4, f: tan, z: 0.3 },
    { w: 4.2, f: open, z: -0.4 },
    { w: 2, f: tan, z: 0.3 },
    { w: 3.4, f: blue, z: -0.1 },
    { w: 2, f: tan, z: 0.3 },
    { w: 4.2, f: open, z: -0.4 },
    { w: 2.4, f: tan, z: 0.3 },
    { w: 3.4, f: blue, z: -0.1 },
    { w: 3, f: tan, z: 0.3 },
  ];
  const back = [wet[0], wet[4], wet[0], wet[1], wet[0], wet[4], wet[0]];
  body(m, MAIN, FOOT, TOP, [wet, broad, back, broad], tan, tan, NORTH);
  const [n, west, south, east] = from(MAIN, NORTH);
  const ys = floors(FOOT, F, 30, 1);
  decked(m, n, wet, [1, 6], ys, 1.3, white, rail, { bow: 0.3 });
  for (const s of [west, east])
    decked(m, s, broad, [3, 7], ys, 1.3, white, rail);
  decked(m, south, back, [3], ys, 1.2, white, rail);
  on(m, n, () => {
    const h = n.w / 2;
    const f = new Faces();
    // The column stands half before the wall and goes down to the walk.
    const x = -h + 8.8;
    const ring = (r: number) =>
      oval(r, r, 18).map(([u, v]): Point => [x + u, v + 0.6]);
    m.solid(ring(2.2), 0, TOP + 0.4, column, tan);
    m.solid(ring(2.9), TOP + 0.4, TOP + 6, tan, tan);
    // Piers above the western corner, each lower than the one before.
    for (let i = 0; i < 6; i++) {
      const u = h - 7.6 + i * 1.45;
      block(f, [u, u + 0.65], [TOP - 0.5, TOP + 10.4 - i * 1.7], [-5, 0.7]);
    }
    f.into(m, white);
    block(f, [-h, h - 8], [TOP, TOP + 4.6], [-20, -3.4]);
    f.into(m, tan);
  });
  // The wing beside it is white, five storeys lower and round at its corner.
  const slim: Strip[] = [
    { w: 3.2, f: pale, z: -0.4 },
    { w: 3.2, f: glass("#7d9aa6", "#d6dadb", 1.6, 0.1), z: 0.2 },
    { w: 6.1, f: pale, z: -0.4 },
  ];
  const long: Strip[] = [
    { w: 7, f: pale, z: -0.4 },
    { w: 4, f: blue },
    { w: 8, f: pale, z: -0.4 },
    { w: 4, f: blue },
    { w: 3, f: white, z: 0.2 },
  ];
  body(m, WING, FOOT, LOW, [slim, long, slim, long], white, white, NORTH);
  const [wn, , , we] = from(WING, NORTH);
  const low = floors(FOOT, F, 25, 1);
  decked(m, wn, slim, [0, 2], low, 1.3, white, rail, { bow: 0.5 });
  decked(m, we, long, [0, 2], low, 1.4, white, rail, { bow: 0.4 });
  on(m, wn, () => {
    const f = new Faces();
    const w = wn.w;
    f.slab(
      [[-w / 2, -12], ...swell(-w / 2, w / 2, 0, 1.6, 8), [w / 2, -12]],
      LOW,
      LOW + 2.6,
      true,
    );
    f.into(m, white);
  });
  for (const s of [...sides(PODIUM).slice(0, 2), wn, we]) base(m, s);
  m.plate(
    {
      y: FOOT,
      p: [
        PODIUM[0],
        PODIUM[1],
        PODIUM[2],
        place(west, [0, 0]),
        MAIN[1],
        MAIN[2],
      ],
    },
    paint("#b8b0a6"),
  );
};
