// The China Court of Ibn Battuta Mall: red walls below roofs of golden tiles,
// the gate tower, the corner house with the clinic, the cinema, and the car
// deck beside it. After street pictures of 2022 and 2023, in the plan of the mall.

import {
  carport,
  DEEP,
  deckBays,
  Front,
  hall,
  type Land,
  machines,
  PALE_ROOF,
  quad,
  rect,
  SLAB,
  shopGlass,
  words,
} from "./big-west-kit";
import { type Finish, fabric, facade, paint, tile } from "./coat";
import { sloped } from "./emirates-mall-kit";
import type { Point } from "./kit";
import type { Street } from "./street-core";

const RED = paint("#7a2628", 0.3);
const DEEP_RED = paint("#5d1c1f", 0.25);
const GOLD = tile("#b6913f", 0.25);

/** A roof with two slopes, the upper one steeper, as in the China Court. */
function pagoda(
  m: Street,
  [x0, z0, x1, z1]: [number, number, number, number],
  y: number,
  out: number,
  rise: number,
  inset: number,
  roof: Finish = GOLD,
) {
  const ring = (k: number) => rect(x0 - k, z0 - k, x1 + k, z1 + k);
  const mid = out * 0.35 - inset * 0.35;
  sloped(m, ring(out), y, ring(mid), y + rise * 0.36, roof);
  sloped(m, ring(mid), y + rise * 0.36, ring(-inset), y + rise, roof);
  m.plate({ y: y + rise, p: ring(-inset) }, roof);
  m.tower(
    [
      { y: y - 0.45, p: ring(out - 0.15) },
      { y: y, p: ring(out) },
    ],
    DEEP_RED,
    null,
  );
}

/** The second deck, north of Premier Inn, with plain roofs over the bays. */
export function northDeck(m: Street) {
  const [x0, z0, x1, z1] = [355.8, -89.3, 460, 10];
  const [floor, top] = [4.8, 6.3];
  hall(m, rect(x0, z0, x1, z1), top, RED, {
    roof: SLAB,
    lip: top - floor,
    trim: DEEP_RED,
  });
  const f = new Front(m, [x1, z0], [x0, z0]);
  const open = paint("#1f1b1b", 0.5);
  for (let s = 3; s < f.long - 6; s += 8.2)
    f.flat(open, s, s + 6.6, 0.8, 3.7, 0.05);
  f.done();
  const g = new Front(m, [x0, z0], [x0, z1]);
  for (let s = 3; s < g.long - 6; s += 8.2)
    g.flat(open, s, s + 6.6, 0.8, 3.7, 0.05);
  g.done();
  deckBays(m, [x0 + 4, z0 + 3, x1 - 4, z1 - 3], floor + 0.03);
  for (let z = z0 + 11; z < z1 - 12; z += 16.2)
    carport(m, [x0 + 8, z], [x1 - 8, z], floor, 5);
}

/** China: red walls below roofs of golden tiles, the gate tower, the cinema. */
export function china(m: Street, land: Land) {
  // biome-ignore format: corners of the mapped outline
  const ring: Point[] = [[462, -18.7], [531, -18.7], [531, 58.6], [604.5, 61.7], [604.5, 108.7], [587.8, 110.8], [594.4, 133], [632.9, 138.6], [632.5, 174], [627, 188.3], [605, 204.9], [595.1, 214.6], [518.8, 242.6], [491.4, 229.9], [460.6, 214], [443.5, 165.7], [462, 146]];
  hall(m, ring, 8.6, RED, { trim: DEEP_RED, roof: PALE_ROOF });
  // Corner house with two storeys: shops, a clinic above, and a roof for each.
  const [x0, z0, x1, z1] = [462, -18.7, 531, 22];
  pagoda(m, [x0, z0 - 0.2, x1 + 0.2, z1], 5.6, 3.4, 3, 1.2);
  m.solid(rect(x0 + 2, z0 + 2.2, x1 - 2, z1 - 2), 8.4, 15, RED, RED);
  pagoda(m, [x0 + 2, z0 + 2.2, x1 - 2, z1 - 2], 15, 2.6, 3.6, 8);
  const upper = facade("#7d2a2b", "#c79b91", {
    pane: 6.4,
    storey: 3.6,
    band: 0.2,
    pier: 0.16,
    depth: 0.25,
  });
  const front = new Front(m, [x1 - 2, z0 + 2.2], [x0 + 2, z0 + 2.2]);
  front.windows(upper, 0, front.long, 9.6, 13.2, 0.06);
  words(
    m,
    front,
    "MEDICLINIC",
    23,
    12.9,
    { high: 0.72, color: "#f4f0ea", light: "front" },
    0.3,
  );
  words(
    m,
    front,
    "ميديكلينيك",
    34,
    12.9,
    { high: 0.8, color: "#f4f0ea", light: "front" },
    0.3,
  );
  front.done();
  const side = new Front(m, [x1 - 2, z1 - 2], [x1 - 2, z0 + 2.2]);
  side.windows(upper, 0, side.long, 9.6, 13.2, 0.06);
  side.done();
  const shops = new Front(m, [x1, z0], [x0, z0]);
  const y = land.y(500, -20);
  shops.windows(
    shopGlass("#4d1a1c", "#33383a", 3.2),
    2,
    shops.long - 2,
    y + 0.3,
    y + 3.9,
    0.06,
  );
  const green = fabric("#7da32c", 0.2);
  for (const s of [4, 11, 18, 25])
    quad(
      m,
      [
        shops.at(s, y + 3.4, 2.6),
        shops.at(s + 6, y + 3.4, 2.6),
        shops.at(s + 6, y + 4.2, 0.1),
        shops.at(s, y + 4.2, 0.1),
      ],
      green,
    );
  shops.done();
  // The long side with its low roof, down to the entrance.
  pagoda(m, [526, 22, 531, 58.6], 5.2, 2.6, 2.6, 0.5);
  const long = new Front(m, [531, 58], [531, 22]);
  const cell = facade("#6b2022", "#2d3436", {
    pane: 4.2,
    storey: 4.55,
    band: 0.3,
    pier: 0.4,
    depth: 0.2,
  });
  long.windows(cell, 0, long.long, 0, 4.55, 0.06);
  long.done();
  // The gate tower at the north-east corner.
  const gate: [number, number, number, number] = [586, 62.5, 604, 108];
  m.solid(rect(585, 61.6, 604.6, 108.8), DEEP, 9.4, RED, SLAB);
  pagoda(m, [586, 62.6, 604, 108], 4.6, 2.8, 2.2, 0.6);
  m.solid(rect(588.5, 67, 601.5, 104), 9.4, 13.2, DEEP_RED, RED);
  for (let z = 65; z <= 106; z += 6.8)
    for (const x of [587, 603]) m.box([x, 9.4, z], [0.7, 3.8, 0.7], RED);
  pagoda(m, gate, 13, 3, 5.4, 7);
  // The cinema: a tall plain box with the arcade of the ticket hall before it.
  m.solid(
    [
      [556, 118],
      [588, 112],
      [594.4, 134],
      [630, 140],
      [629, 186],
      [594, 211],
      [540, 232],
      [520, 190],
    ],
    8,
    17,
    paint("#83282b", 0.3),
    PALE_ROOF,
  );
  machines(m, [552, 140, 612, 192], 17, 41, 0.4, 2.6);
  const arcade = new Front(m, [632.6, 173], [632.9, 138.8]);
  arcade.windows(cell, 0, arcade.long, 0, 4.55, 0.06);
  arcade.done();
  pagoda(m, [620, 138.6, 632.6, 174], 5, 2.8, 2.6, 3);
  pagoda(m, [596, 176, 622, 202], 5, 2.4, 2.4, 6);
  pagoda(m, [462, 128, 500, 160], 8.6, 2.2, 3.6, 9);
  // The court with its painted ceiling lies under a wide double roof.
  m.solid(rect(478, 66, 524, 108), 8, 12.6, RED, RED);
  pagoda(m, [478, 66, 524, 108], 12.6, 2.4, 4.6, 14);
  machines(m, [536, 66, 580, 104], 7.8, 43, 0.5);
  machines(m, [470, 176, 520, 220], 7.8, 47, 0.45);
}
