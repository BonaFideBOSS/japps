// The two sandstone fronts of the Dubai Mall on the lake, each in three steps:
// shops under canopies, a terrace, a second terrace, and the wall with the name
// boards. Places along them were read from pictures taken across the water;
// `u` runs along the mapped line of the front, `d` out from it.
import { fabric, type Model, paint, type Vec } from "./coat";
import { EAST, WEST } from "./dubai-mall-lines";
import {
  type Board,
  boardWords,
  EAST_SHOPS,
  FIRST_FLOOR,
  type Sign,
  say,
  shopSign,
  TALL_SHOPS,
  WEST_SHOPS,
} from "./dubai-mall-names";
import {
  around,
  board,
  canopy,
  cones,
  DIM,
  EVEN,
  GREEN,
  GREY,
  greens,
  lining,
  MINT,
  OCHRE,
  PALE,
  PANES,
  RIM,
  rail,
  room,
  SHADE,
  shade,
} from "./dubai-mall-parts";
import type { Point } from "./kit";
import {
  between,
  curtain,
  halo,
  type Plane,
  panel,
  placedRich,
  slab,
  type Way,
} from "./lake-kit";
import type { Street } from "./street-kit";

/** Levels above the zero of the map, solved from five pictures at once. */
const FOOT = 0.6;
const [ONE, TWO, TOP] = [15.4, 21.9, 34.2];
/** How far the three walls stand out from the mapped line. */
const [LOW, MID, HIGH] = [1.6, -1.9, -7.1];

const CORAL = fabric("#cf8f80", 0.3);
const CREAM = fabric("#eee6d6", 0.3);
const SAND = fabric("#c9b195", 0.3);
const DOOR = paint("#1d3f5c", 0.25);
const STRIP = paint("#a9bcc4", 0.15);

type Look = Parameters<typeof shade>[4];

/** Row of parasols on a terrace, the same distance from its edge. */
function parasols(
  m: Model,
  w: Way,
  [u0, u1]: Point,
  d: number,
  y: number,
  count: number,
  look: Look,
  r = 1.7,
) {
  for (let i = 0; i < count; i++) {
    const u = u0 + ((i + 0.5) / count) * (u1 - u0);
    const [x, z] = w.at(u, d);
    const [tx, tz] = w.along(u);
    shade(m, [x, y, z], r, Math.atan2(-tz, tx), look);
  }
}

/** Floor of a terrace with its coping and rail along the outer edge. */
function terrace(
  m: Model,
  w: Way,
  [u0, u1]: Point,
  y: number,
  [back, edge]: Point,
) {
  const n = Math.max(Math.round((u1 - u0) / 3), 1);
  const step = (u1 - u0) / n;
  between(
    m,
    w.beside(back, u0, u1, step),
    w.beside(edge, u0, u1, step),
    y,
    PAVING,
  );
  for (let i = 0; i < n; i++) {
    const f = w.face(u0 + i * step, u0 + (i + 1) * step);
    slab(m, f, [0, f.l, y - 0.02, y + 0.34, edge - 0.3, edge + 0.05], EVEN);
    rail(m, f, [0, f.l], y + 0.34, edge - 0.14);
  }
}
const PAVING = paint("#b3a28a", 0.4);

/** One shop: a tall grey frame with the name board of the mall over it. */
function shop(
  m: Street,
  w: Way,
  [a, b]: Point,
  c: number,
  wide: number,
  seed: number,
  words: Board,
  sign?: Sign | null,
) {
  const f = w.face(a, b, LOW);
  // Middle of the opening on this flat piece of the bent wall.
  const u = ((c - a) / (b - a)) * f.l;
  const [u0, u1] = [u - wide / 2, u + wide / 2];
  const head = 13.3;
  around(m, f, [0, f.l, FOOT, ONE], [u0, u1, FOOT, head], 0);
  lining(m, f, [u0, u1, FOOT, head], 0.42, 0.06, -1.1);
  halo(m, f, [u0, u1, FOOT + 1.4, head], 0.02);
  const [i0, i1] = [u0 + 0.42, u1 - 0.42];
  panel(m, f, [i0, i1, 6.6, head - 0.42], -0.42, GREY);
  board(m, f, [i0 + 0.12, i1 - 0.12, 8.7, head - 0.55], -0.36);
  boardWords(m, f, [u, 10.75, -0.355], words);
  slab(m, f, [i0, i1, 5.7, 6.65, -0.95, -0.35], SHADE);
  if (sign) shopSign(m, f, [u, 6.14, -0.33], sign);
  canopy(m, f, [u0 - 0.5, u1 + 0.5, 6.55, -0.3, 2]);
  room(m, f, [i0, i1, 2.7, 5.7], -1.05, seed);
}

/** Three storeys of the upper wall behind the terraces: ribs from end to end. */
function ribbed(m: Model, w: Way, [u0, u1]: Point, [y0, y1]: Point, d: number) {
  const n = Math.max(Math.round((u1 - u0) / 8), 1);
  for (let i = 0; i < n; i++) {
    const f = w.face(
      u0 + ((u1 - u0) * i) / n,
      u0 + ((u1 - u0) * (i + 1)) / n,
      d,
    );
    const count = Math.round(f.l / 1.55);
    const pitch = f.l / count;
    panel(m, f, [0, f.l, y0, y1], 0, PALE);
    const spots: number[] = [];
    for (let k = 0; k < count; k++) {
      const u = (k + 0.5) * pitch;
      slab(m, f, [u - pitch * 0.33, u + pitch * 0.33, y0, y1, 0, 0.22], PALE);
      if (k) spots.push(k * pitch);
    }
    cones(m, f, spots, [y0 + 0.1, 5], pitch * 0.16, 0.05);
    slab(m, f, [0, f.l, y1, y1 + 0.35, -0.5, 0.3], PALE);
  }
}

/** Wide windows of a restaurant on a terrace. */
function windows(
  m: Model,
  w: Way,
  spots: Point[],
  d: number,
  [y0, y1]: Point,
  seed: number,
) {
  for (const [i, [a, b]] of spots.entries()) {
    const f = w.face(a, b, d);
    lining(m, f, [0, f.l, y0, y1], 0.3, 0.12, -0.2);
    room(m, f, [0.3, f.l - 0.3, y0, y1 - 0.3], 0.05, seed + i, "#ffe0b4", 0.3);
  }
}

/** Wall with openings from u0 to u1, bent like the line, in pieces. */
function wall(
  m: Model,
  w: Way,
  [u0, u1]: Point,
  d: number,
  y0: number,
  y1: number,
  look = OCHRE,
) {
  curtain(m, w.beside(d, u0, u1, 3), y0, y1, look);
}

/** Coping on top of a wall. */
function coping(m: Model, w: Way, [u0, u1]: Point, d: number, y: number) {
  const n = Math.max(Math.round((u1 - u0) / 8), 1);
  for (let i = 0; i < n; i++) {
    const f = w.face(
      u0 + ((u1 - u0) * i) / n,
      u0 + ((u1 - u0) * (i + 1)) / n,
      d,
    );
    slab(m, f, [0, f.l, y - 0.02, y + 0.3, -0.7, 0.12], EVEN);
  }
}

/** Side of a block where it ends, from depth `d1` out to `d0`. */
function end(
  m: Model,
  w: Way,
  u: number,
  [d0, d1]: Point,
  [y0, y1]: Point,
  look = OCHRE,
) {
  curtain(m, [w.at(u, d0), w.at(u, d1)], y0, y1, look);
}

/** Tall name board of the upper wall over its own strip of light. */
function poster(
  m: Street,
  f: Plane,
  [u0, u1, y0, y1]: number[],
  words: Board,
  sides = "lrt",
) {
  lining(
    m,
    f,
    [u0 - 0.5, u1 + 0.5, y0 - 0.5, y1 + 0.5],
    0.42,
    0.1,
    -0.02,
    false,
  );
  board(m, f, [u0, u1, y0, y1], 0.04);
  boardWords(m, f, [(u0 + u1) / 2, (y0 + y1) / 2, 0.045], words);
  halo(m, f, [u0 - 0.5, u1 + 0.5, y0 - 0.5, y1 + 0.5], 0.02, sides);
}

/** Boards of the upper wall from left to right. */
const UPPER: Board[] = ["en", "shop", "dine", "play", "reward", "ar"];
const WEST_AT: Point = [268, 72];
export function westFront() {
  return placedRich(WEST_AT, 130, (m) => {
    const w = WEST;
    // Shops: five on the left, three below tall posters, four on the right.
    const left = [0.5, 9.8, 19.1, 28.5, 37.8];
    left.forEach((c, i) => {
      const a = i ? (left[i - 1] + c) / 2 : -5;
      const b = i < 4 ? (c + left[i + 1]) / 2 : 42.6;
      shop(m, w, [a, b], c, 6.5, 3 + i, i % 2 ? "ar" : "en", WEST_SHOPS[i]);
    });
    const right = [75.6, 85.8, 96, 106.2];
    right.forEach((c, i) => {
      const a = i ? (right[i - 1] + c) / 2 : 71.2;
      const b = i < 3 ? (c + right[i + 1]) / 2 : 111.4;
      shop(m, w, [a, b], c, 6.9, 11 + i, i % 2 ? "ar" : "en");
    });
    end(m, w, 42.6, [LOW, MID], [FOOT, ONE]);
    curtain(m, [w.at(71.2, MID), w.at(71.2, LOW)], FOOT, ONE, OCHRE);
    end(m, w, 111.4, [LOW, HIGH], [FOOT, ONE]);
    // Both ends of the front, back to where the roof of the mall begins.
    const far = HIGH - 16;
    end(m, w, 111.4, [MID, far], [ONE, TWO]);
    end(m, w, 105, [HIGH - 1.4, far], [TWO, 31.8]);
    end(m, w, 0.2, [far, HIGH], [TWO, 34]);
    end(m, w, -5, [far, LOW], [FOOT, ONE]);
    end(m, w, -5, [far, MID], [ONE, TWO]);
    terrace(m, w, [-5, 42.6], ONE, [MID, LOW]);
    terrace(m, w, [71.2, 111.4], ONE, [MID, LOW]);
    // The wall in the middle runs from the ground to the second terrace.
    const tall = [47.6, 57, 66.4];
    tall.forEach((c, i) => {
      const a = i ? (tall[i - 1] + c) / 2 : 42.4;
      const b = i < 2 ? (c + tall[i + 1]) / 2 : 71.4;
      const f = w.face(a, b, MID);
      const u = ((c - a) / (b - a)) * f.l;
      const [u0, u1] = [u - 3.6, u + 3.6];
      around(m, f, [0, f.l, FOOT, TWO], [u0, u1, FOOT, 7.4], 0);
      poster(
        m,
        f,
        [u - 2.85, u + 2.85, 9.4, 19],
        (["ar", "app", "en"] as const)[i],
      );
      lining(m, f, [u0, u1, FOOT, 7.4], 0.42, 0.06, -1.1);
      halo(m, f, [u0, u1, FOOT + 1.4, 8.4], 0.02, "lr");
      slab(m, f, [u0 + 0.42, u1 - 0.42, 5.7, 7, -0.95, -0.35], SHADE);
      const sign = TALL_SHOPS[i];
      if (sign) shopSign(m, f, [u, 6.22, -0.33], sign);
      canopy(m, f, [u0 - 0.5, u1 + 0.5, 6.7, -0.3, 2.4]);
      room(m, f, [u0 + 0.42, u1 - 0.42, 2.7, 5.7], -1.05, 21 + i);
    });
    // First terrace: restaurants behind coral and sand-coloured parasols.
    wall(m, w, [-5, 42.4], MID, ONE, TWO);
    wall(m, w, [71.4, 111.4], MID, ONE, TWO);
    windows(
      m,
      w,
      [
        [-1.4, 5],
        [7.6, 14.2],
        [16.6, 24.4],
        [26.4, 32.8],
        [34.8, 41.6],
        [73, 80.2],
        [83, 90.2],
        [93, 100.2],
        [103, 109],
      ],
      MID,
      [ONE + 0.1, 19.2],
      31,
    );
    parasols(m, w, [16, 40], -0.4, ONE, 7, CORAL, 1.5);
    parasols(m, w, [74, 92], -0.4, ONE, 5, SAND, 1.5);
    greens(m, w, [-4, 14], 0.8, ONE, 2.2);
    greens(m, w, [92, 110], 0.8, ONE, 2.4);
    // Second terrace, all along below the wall with the six boards.
    terrace(m, w, [4, 105], TWO, [HIGH, MID]);
    parasols(m, w, [22, 100], -3.8, TWO, 16, CREAM, 1.6);
    greens(m, w, [5, 104], -2.6, TWO, 2.6, 0.9);
    const names = [28.7, 38.2, 47.7, 57.2, 66.7, 76.2];
    const [from, to] = [23.7, 82.4];
    names.forEach((c, i) => {
      const a = i ? (names[i - 1] + c) / 2 : from;
      const b = i < 5 ? (c + names[i + 1]) / 2 : to;
      const f = w.face(a, b, HIGH);
      panel(m, f, [0, f.l, TWO, TOP], 0, OCHRE);
      const u = ((c - a) / (b - a)) * f.l;
      poster(m, f, [u - 2.85, u + 2.85, 23.4, 31.8], UPPER[i]);
    });
    const ribs = HIGH - 1.4;
    end(m, w, from, [ribs, HIGH], [TWO, TOP]);
    end(m, w, to, [HIGH, ribs], [TWO, TOP]);
    coping(m, w, [from, to], HIGH, TOP);
    ribbed(m, w, [4.2, from], [TWO, 32.4], ribs);
    ribbed(m, w, [to, 101], [TWO, 31.8], ribs);
    // Grey glass between the fluted wall and the plain one beside the box.
    const strip = w.face(2, 4.2, HIGH - 1);
    panel(m, strip, [0, strip.l, ONE - 1, 31], 0, STRIP);
    slab(m, strip, [0, strip.l, 31, 34.4, -0.3, 0.05], EVEN);
    // Cyan words on the wall over the third shop.
    const third = w.face(16.6, 24.4, MID);
    say(m, third, "3RD AVENUE", [third.l / 2, 20.6, 0.02], {
      high: 0.5,
      color: "#9fe6ee",
      space: 0.1,
    });
    // Grey-blue strip of glass before the round hall begins.
    curtain(m, w.beside(ribs, 101, 105, 2), TWO - 6, 31, PANES);
    // Roof behind the walls.
    between(
      m,
      w.beside(HIGH - 15, 0, 104, 9),
      w.beside(HIGH - 0.6, 0, 104, 9),
      31,
      ROOF,
    );
  });
}
const ROOF = paint("#a9a59c", 0.1);

const EAST_AT: Point = [410, 178];
export function eastFront() {
  return placedRich(EAST_AT, 130, (m) => {
    const w = EAST;
    const [one, two, top] = [15, 20.8, 32.2];
    const [low, mid, high] = [3.6, 0.2, -5];
    // Ten bays: a shop below, a deep balcony with plants above it.
    const [start, count, pitch] = [-2, 10, 8.25];
    for (let i = 0; i < count; i++) {
      const [a, b] = [start + i * pitch, start + (i + 1) * pitch];
      const f = w.face(a, b, low);
      const u = f.l / 2;
      const [u0, u1, head] = [u - 3.2, u + 3.2, 13.2];
      around(m, f, [0, f.l, FOOT, one], [u0, u1, FOOT, head], 0);
      lining(m, f, [u0, u1, FOOT, head], 0.5, 0.06, -2.2);
      halo(m, f, [u0, u1, FOOT + 1.4, head], 0.02);
      const [i0, i1] = [u0 + 0.5, u1 - 0.5];
      // The balcony: floor, panels below the rail, a room at its back.
      slab(m, f, [i0, i1, 6.2, 6.7, -2.2, -0.05], DIM);
      slab(m, f, [i0, i1, 6.6, 7.7, -0.24, -0.1], MINT);
      rail(m, f, [i0, i1], 7.7, -0.16);
      room(m, f, [i0, i1, 6.7, head - 0.5], -2.15, 41 + i, "#ffdca8", 0.32);
      m.fine = true;
      if (i % 4 !== 3)
        for (let k = 0; k < 7; k++)
          slab(
            m,
            f,
            [
              i0 + 0.1 + k * 0.76,
              i0 + 0.74 + k * 0.76,
              6.7,
              8.35 + ((k * 7 + i * 3) % 5) * 0.09,
              -0.8,
              -0.4,
            ],
            GREEN,
          );
      m.fine = false;
      if (i % 4 === 3)
        parasols(m, w, [a + 1.4, b - 1.4], low - 1.3, 6.5, 2, CREAM, 1.2);
      slab(m, f, [i0, i1, 5.3, 6.3, -0.95, -0.35], SHADE);
      const sign = EAST_SHOPS[i];
      if (sign) shopSign(m, f, [u, 5.78, -0.33], sign);
      canopy(m, f, [u0 - 0.7, u1 + 0.7, 6.15, -0.3, 2.3]);
      room(m, f, [i0, i1, 2.7, 5.3], -1.9, 61 + i, "#ffcf98", 0.3);
      const hung = FIRST_FLOOR[i];
      if (hung)
        say(m, f, hung, [u, 11.4, -0.6], {
          high: hung === "alo" ? 0.95 : 0.7,
          font: hung === "alo" ? "round" : "serif",
          free: true,
          deep: 0.08,
        });
    }
    const last = start + count * pitch;
    end(m, w, last, [low, high], [FOOT, one]);
    terrace(m, w, [start, last], one, [mid, low]);
    // Second step: boards over the shops, and in the middle a loggia under the
    // long balcony of a restaurant.
    const [l0, l1] = [14.6, 44.8];
    wall(m, w, [start, l0], mid, one, two);
    wall(m, w, [l1, last], mid, one, two);
    end(m, w, last, [mid, high], [one, two]);
    for (const [i, c] of [10.4, 51.6, 59.9, 68.1, 76.4].entries()) {
      const f = w.face(c - 2.8, c + 2.8, mid);
      poster(m, f, [0.1, f.l - 0.1, 15.9, 18.7], i % 2 ? "ar" : "en");
    }
    const loggia = mid - 2.4;
    wall(m, w, [l0, l1], loggia, one, two, PANES);
    for (const [k, u] of [16.8, 21.4, 26, 31, 36.4, 41.4].entries()) {
      const f = w.face(u, u + 1.9, loggia);
      panel(m, f, [0, f.l, one, one + 2.7], 0.08, k % 3 === 1 ? CORAL : DOOR);
    }
    for (const u of [21, 29, 37, 44]) {
      const [x, z] = w.at(u, low - 0.6);
      m.bar(
        [
          [x, one, z],
          [x, two - 1.6, z],
        ],
        0.42,
        RIM,
        10,
      );
    }
    const lip = low + 0.5;
    const deck = (d: number) => w.beside(d, l0, l1, 4);
    between(m, deck(loggia), deck(lip), two - 1.6, SHADE, true);
    between(m, deck(high), deck(lip), two, PAVING);
    curtain(m, deck(lip), two - 1.6, two + 0.15, MINT);
    curtain(m, [w.at(l0, mid), w.at(l0, lip)], two - 1.6, two + 0.15, MINT);
    curtain(m, [w.at(l1, lip), w.at(l1, mid)], two - 1.6, two + 0.15, MINT);
    for (let i = 0; i < 7; i++) {
      const long = (l1 - l0) / 7;
      const f = w.face(l0 + i * long, l0 + (i + 1) * long, lip - 0.1);
      rail(m, f, [0, f.l], two + 0.15, 0);
    }
    for (const [words, u] of [
      ["@ana", 19.5],
      ["أنا", 32],
    ] as [string, number][]) {
      const f = w.face(u - 1.5, u + 1.5, lip - 0.5);
      say(m, f, words, [f.l / 2, two - 2.25, 0], { high: 0.7, free: true });
    }
    parasols(m, w, [18, 44], 1, two, 7, CREAM, 1.8);
    greens(m, w, [l0 + 0.5, l1 - 0.5], lip - 0.9, two, 1.7, 1.1);
    greens(m, w, [0, 13], mid - 0.7, two, 2.2);
    greens(m, w, [47, 64], mid - 0.7, two, 2.4);
    terrace(m, w, [start, l0], two, [high, mid]);
    terrace(m, w, [l1, last], two, [high, mid]);
    // The upper wall with its seven boards over glass doors.
    const names = [10.4, 18.4, 26.3, 34.2, 42.1, 50.2, 59.2];
    const stop = 64;
    names.forEach((c, i) => {
      const a = i ? (names[i - 1] + c) / 2 : start;
      const b = i < 6 ? (c + names[i + 1]) / 2 : stop;
      const f = w.face(a, b, high);
      const u = ((c - a) / (b - a)) * f.l;
      const [u0, u1, head] = [u - 3.1, u + 3.1, 29.9];
      around(m, f, [0, f.l, two, top], [u0, u1, two, head], 0);
      lining(m, f, [u0, u1, two, head], 0.4, 0.1, -0.6);
      halo(m, f, [u0, u1, two + 0.4, head], 0.02);
      board(m, f, [u0 + 0.5, u1 - 0.5, 26.3, head - 0.5], -0.12);
      boardWords(m, f, [u, 27.85, -0.115], i % 2 ? "ar" : "en");
      slab(m, f, [u0 + 0.2, u1 - 0.2, 25.6, 25.85, -0.6, 0.7], GREY);
      room(
        m,
        f,
        [u0 + 0.4, u1 - 0.4, two, 25.6],
        -0.55,
        81 + i,
        "#cfe6d2",
        0.5,
      );
    });
    end(m, w, stop, [high, high - 1.4], [two, top]);
    coping(m, w, [start, stop], high, top);
    // The front steps back before it meets the round hall on the square.
    const meet = w.l + 1.4;
    ribbed(m, w, [stop, meet], [two, 30.4], high - 1.4);
    const far = high - 17;
    end(m, w, start, [far, low], [FOOT, one]);
    end(m, w, start, [far, mid], [one, two]);
    end(m, w, start, [far, high], [two, top]);
    end(m, w, meet, [high - 1.4, far], [two, 30.4]);
    curtain(m, w.beside(mid, last, meet, 3), FOOT, two, OCHRE);
    terrace(m, w, [last, meet], two, [high, mid]);
    const by = w.face(last + 0.6, meet - 0.6, mid);
    for (const [i, u] of [2.6, by.l - 2.6].entries()) {
      poster(m, by, [u - 1.7, u + 1.7, 8.2, 17.4], i ? "app" : "ar");
      halo(m, by, [u - 2.2, u + 2.2, 7.7, 17.9], 0.024, "b");
    }
    lining(m, by, [by.l / 2 - 3, by.l / 2 + 3, FOOT, 6.4], 0.4, 0.3, 0);
    room(m, by, [by.l / 2 - 2.6, by.l / 2 + 2.6, 2.7, 6], 0.03, 77, "#fff0d0");
    between(
      m,
      w.beside(high - 16, start, meet, 8),
      w.beside(high - 0.6, start, meet, 8),
      29.8,
      ROOF,
    );
    vault(m);
  });
}

/** Barrel roof of grey metal behind the wall, seen end on from the bridge. */
function vault(m: Model) {
  const [x0, z0] = [448, 170];
  const [r, foot] = [22, 27];
  const n = 14;
  const arc = (t: number, x: number): Vec => {
    const a = Math.PI * (0.06 + 0.88 * t);
    return [x, foot + Math.sin(a) * 13, z0 - Math.cos(a) * r];
  };
  m.sheet(n, 1, (t, v) => arc(1 - t, x0 + v * 62), LID, [58, 62]);
  const ring = Array.from({ length: n + 1 }, (_, i) => arc(i / n, x0));
  for (let i = 1; i < n; i++) {
    const [a, b, c] = [ring[0], ring[i], ring[i + 1]];
    m.sheet(1, 1, (u, v) => (v ? (u ? c : b) : a), LID);
  }
}
const LID = paint("#8f979d", 0.12);

/** Models of this file with their places. */
export const FRONTS: [string, () => ReturnType<typeof westFront>, Point][] = [
  ["Dubai Mall, western front", westFront, WEST_AT],
  ["Dubai Mall, eastern front", eastFront, EAST_AT],
];
