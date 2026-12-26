// District 8, the restaurant house on the headland of the northern basin: walls
// of charcoal sheets with tall pictures of flowers, a copper gate towards the
// promenade, and three open floors of terraces to the west.
import { grow, lamp, type Model, metal, paint, panels, weave } from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  on,
  place,
  type Sign,
  sides,
  type Tower,
} from "./marina-north-kit";

const PIER: Point[] = [
  [798.7, -850.8],
  [797.8, -839.9],
  [805.2, -831.9],
  [804.9, -827.7],
  [815.5, -826.8],
  [815.8, -830.9],
  [823.7, -837.8],
  [824.6, -848.7],
  [818, -856.5],
  [818.3, -860.6],
  [807.7, -861.5],
  [807.3, -857.3],
];
const TOP = 10.6;
/** Storeys of the open side. */
const DECKS = [0.4, 3.9, 7.3];

const sheet = panels("#373b41", 0.62, 3.5, 0, 0.1);
const dark = paint("#2a2d31", 0.1);
const petals = ["#c2185b", "#d8352c", "#ee7a1c", "#8a2a8f", "#e2417e"];

/** Blossoms, leaves and golden scrolls on black, w metres wide round x. */
function flowers(
  m: Model,
  x: number,
  w: number,
  y0: number,
  y1: number,
  seed: number,
) {
  let roll = seed * 7919;
  const dice = () => {
    roll = (roll * 48271) % 2147483647;
    return roll / 2147483647;
  };
  panel(m, x - w / 2, x + w / 2, y0, y1, 0.06, paint("#15171a", 0.25));
  const by = new Map<string, Faces>();
  const leaf = (
    hex: string,
    [u, y]: Point,
    long: number,
    wide: number,
    turn: number,
    z: number,
  ) => {
    const f = by.get(hex) ?? new Faces();
    by.set(hex, f);
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const at = (a: number, b: number): [number, number, number] => [
      Math.min(Math.max(u + c * a - s * b, x - w / 2), x + w / 2),
      Math.min(Math.max(y + s * a + c * b, y0), y1),
      z,
    ];
    f.quad(at(0, 0), at(long * 0.6, -wide), at(long, 0), at(long * 0.6, wide));
  };
  const n = Math.round((y1 - y0) / 1.5);
  for (let i = 0; i < n; i++) {
    const at: Point = [
      x + (i % 2 ? 0.24 : -0.24) * w,
      y0 + ((i + 0.5) * (y1 - y0)) / n,
    ];
    const r = 0.62 + dice() * 0.35;
    for (let k = 0; k < 4; k++)
      leaf("#2f7d46", at, r * 1.7, 0.2, dice() * 6.3, 0.08);
    // A scroll curls round every blossom.
    const from = dice() * 6.3;
    for (let k = 0; k < 7; k++) {
      const a = from + k * 0.42;
      const d = r * (1.75 - k * 0.09);
      leaf(
        "#d6a132",
        [at[0] + Math.cos(a) * d, at[1] + Math.sin(a) * d],
        0.62,
        0.09,
        a + 1.75,
        0.1,
      );
    }
    const hue = petals[Math.floor(dice() * petals.length)];
    for (let k = 0; k < 8; k++)
      leaf(hue, at, r, r * 0.33, (k * Math.PI) / 4 + from, 0.12);
    for (let k = 0; k < 6; k++)
      leaf("#f3b63a", at, r * 0.4, r * 0.14, (k * Math.PI) / 3, 0.14);
  }
  m.fine = true;
  for (const [hex, f] of by) f.into(m, paint(hex, 0.4));
  m.fine = false;
}

/** Copper steps up on both sides of a black lattice, golden on the inside. */
function gate(m: Model) {
  const [copper, gold, f] = [
    paint("#b9722b", 0.35),
    paint("#d29a35", 0.45),
    new Faces(),
  ];
  for (const e of [-1, 1]) {
    const across = (a: number, b: number): Point => (e > 0 ? [a, b] : [-b, -a]);
    block(f, across(2.35, 3.25), [0, 8], [0, 0.9]);
    block(f, across(3.25, 3.7), [0, 6.6], [0, 0.6]);
    // Low wings lean outwards.
    const v = (x: number, y: number): [number, number, number] => [
      x * e,
      y,
      0.75,
    ];
    const wing = [v(3.6, 0), v(4.1, 0), v(4.9, 3.5), v(3.6, 3.5)];
    if (e < 0) wing.reverse();
    f.quad(wing[0], wing[1], wing[2], wing[3]);
  }
  block(f, [-3.25, 3.25], [7.2, 8], [0, 0.92]);
  block(f, [-2.35, 2.35], [8, 8.5], [0, 0.6]);
  f.into(m, copper);
  for (const e of [-1, 1])
    block(f, e > 0 ? [2, 2.35] : [-2.35, -2], [0, 7.2], [0, 0.7]);
  block(f, [-2, 2], [6.9, 7.2], [0, 0.7]);
  f.into(m, gold);
  panel(m, -2, 2, 0.05, 6.9, 0.3, weave("#17191c", "#07080a", 0.4, 0.1));
}

/** Open floors with rails of green glass and strings of warm bulbs. */
function terraces(m: Model, wide: number) {
  const h = wide / 2;
  const [slab, rail, bulbs] = [new Faces(), new Faces(), new Faces()];
  for (const y of DECKS) {
    block(slab, [-h - 0.4, h + 0.4], [y, y + 0.35], [-3.6, 0.5]);
    rail.band(
      [
        [-h - 0.3, 0.42],
        [h + 0.3, 0.42],
      ],
      y + 0.4,
      y + 1.45,
    );
    for (let x = -h + 0.5; x < h; x += 1.2)
      block(bulbs, [x, x + 0.14], [y + 2.9, y + 3.04], [-1, -0.86]);
  }
  for (const x of [-h, 0, h])
    block(slab, [x - 0.12, x + 0.12], [0, TOP], [0.1, 0.34]);
  slab.into(m, dark);
  // The awning frame over the lowest floor is red-brown.
  block(slab, [-h, h], [3.55, 3.75], [0.5, 2.6]);
  slab.into(m, paint("#74402f", 0.12));
  m.fine = true;
  rail.into(m, metal("#6f9c92", 0.05));
  bulbs.into(m, lamp("#ffd59a", 1));
  m.fine = false;
}

export const districtEight: Tower = (m, signs: Sign[]) => {
  const all = sides(PIER);
  // The body lies behind the terraces on the western side.
  const body = PIER.map((p, i): Point => {
    if (i > 2 && i < 11) return p;
    const [x, z] = p;
    return [x + (811.3 - x) * 0.3, z + (-844.1 - z) * 0.3];
  });
  m.solid(body, 0, TOP, sheet, dark);
  m.solid(grow(body, 0.12), TOP, TOP + 0.35, dark, dark);
  m.solid(grow(body, -2.2), TOP + 0.35, TOP + 1.8, sheet, dark);
  // Steps and a deck of dark timber all round.
  m.solid(
    grow(PIER, 1.3),
    0,
    0.36,
    paint("#4a4238", 0.12),
    paint("#4a4238", 0.12),
  );
  for (const i of [11, 0, 1]) on(m, all[i], () => terraces(m, all[i].w));
  for (const i of [3, 9]) {
    const s = all[i];
    on(m, s, () => {
      flowers(m, -s.w / 2 + 1.7, 3, 0.5, 10.2, i);
      flowers(m, s.w / 2 - 1.7, 3, 0.5, 10.2, i + 5);
    });
    signs.push(["DISTRICT 8", 3.6, "#efece4", s, 0, 8.6, 0.12]);
  }
  const [x, z] = place(all[5], [0, 0]);
  m.at(x, 0.36, z, all[5].turn, () => gate(m));
  signs.push(["DISTRICT 8", 2.9, "#efece4", all[5], 0, 6.2, 0.45]);
};
