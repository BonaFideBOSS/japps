// The Walk between The Bridge and the roundabout: terraces of Allo Beirut, The Food
// Square and Five Guys, posts and bulbs along the kerb, the green island of the
// roundabout with its iron lamps, and the lanterns of Al Gharbi Street.
import { leaf, paint, stone, weave } from "./coat";
import { field, Stage } from "./jbr-stage";
import { flag, post } from "./jbr-street";
import type { Point } from "./kit";
import { flowerBed, hedge, plant, planter } from "./street-green";
import {
  bin,
  bulbs,
  desk,
  fence,
  lampPost,
  near,
  parasol,
  terrace,
} from "./street-kit";
import {
  aBoard,
  board,
  letters,
  menuStand,
  namedParasol,
  totem,
} from "./street-signs";

const MIDDLE: Point = [-580, 40];
/** Corners of Rimal's podium, see jbr-rimal-north.ts. */
const CORNER: Point = [-574.2, 42];
const BRIDGE: Point = [-625.8, 98.4];
const EAST: Point = [-540.2, 42.8];
const SOUTH: Point = [-478, 97];
const ROUND: Point = [-535.7, 22.6];
const INLAND: Point = [-418.5, 127.5];
/** Middle of the roundabout and radius of its island. */
const RING: Point = [-571.4, 7.6];

/** Low screens of turquoise frames with golden honeycomb, flowers on top. */
function combs(s: Stage, xs: number[], z: number) {
  const { m } = s;
  for (const x of xs)
    m.at(x, 0, z, 0, () => {
      m.box([0, 0, 0], [1.5, 0.95, 0.34], paint("#1f8f94", 0.2));
      for (const e of [-1, 1])
        m.box(
          [0, 0.12, e * 0.18],
          [1.3, 0.68, 0.02],
          weave("#c99a45", "#4a3a1e", 0.12, 0.3),
        );
      plant(m, [-0.35, 0.95, 0], "flowers", {
        wide: 0.7,
        high: 0.32,
        petals: ["white", "yellow"],
      });
      plant(m, [0.35, 0.95, 0], "flowers", {
        wide: 0.7,
        high: 0.3,
        petals: ["yellow", "white"],
      });
    });
}

function terraces(s: Stage) {
  const { m } = s;
  s.on(CORNER, BRIDGE, () => {
    // The Food Square: crossed steel in turquoise with claret fields, full of flowers.
    const [z0, z1] = [1, 5.4];
    terrace(m, field(1.2, 14.2, z0, z1 - 0.7), {
      seed: 21,
      sets: [
        {
          seats: 4,
          chair: { kind: "bentwood", color: "#8a5f3c", pad: "#7d1f35" },
          table: { shape: "square", size: 0.8, color: "#a5794f", laid: 4 },
        },
      ],
      parasol: {
        wide: 3,
        color: "#1f9fae",
        closed: true,
        foot: "plate",
      },
      shaded: 0.7,
    });
    fence(
      m,
      [
        [0.6, z0],
        [0.6, z1],
        [6.4, z1],
      ],
      0,
      { kind: "cross", high: 0.95, color: "#1c93ad", step: 1.4 },
    );
    fence(
      m,
      [
        [8.2, z1],
        [14.8, z1],
        [14.8, z0],
      ],
      0,
      { kind: "cross", high: 0.95, color: "#1c93ad", step: 1.4 },
    );
    for (const x of [1.6, 3.4, 5.2, 9.4, 11.4, 13.4]) {
      planter(m, [x, 0.45, z1 - 0.28], 0, {
        long: 1.7,
        deep: 0.32,
        high: 0.35,
        color: "#7d1f35",
        made: "paint",
        plants: ["flowers"],
        petals: ["white", "pink", "red", "yellow"],
        tall: 0.42,
        trails: true,
        seed: Math.round(x * 7),
      });
    }
    board(m, [7.3, 0.75, z1 + 0.1], 0, {
      w: 1.3,
      h: 0.5,
      color: "#17181a",
      rows: [
        { words: "THE FOOD SQUARE", high: 0.11 },
        { words: "Restaurant", high: 0.07, font: "script" },
      ],
    });
    // Before the ice cream shop.
    aBoard(m, [17.4, 0, 4.2], 0.2, { art: 1, colors: ["#d8439a", "#7ad0e6"] });
    bin(m, [23.6, 0, 1], 0, { kind: "round", color: "#2a2b2d" });
    // Racks with cards beside the doors of Discover Dubai.
    near(m, () => {
      for (const x of [33.9, 36.9, 41.2])
        m.box(
          [x, 0.15, 0.9],
          [0.5, 1.6, 0.42],
          weave("#2fa7b4", "#f0d9a0", 0.16, 0.4),
        );
    });
    // Allo Beirut: claret boxes on legs, red cloths, white and red chairs.
    terrace(m, field(45.6, 57.6, 1.2, 6), {
      seed: 31,
      sets: [
        {
          seats: 4,
          chair: { kind: "metal", color: "#efece6" },
          table: { shape: "square", size: 0.75, color: "#f1ede4", laid: 6 },
        },
        {
          seats: 2,
          chair: { kind: "metal", color: "#a8232f" },
          table: { shape: "square", size: 0.7, color: "#f1ede4", laid: 9 },
        },
      ],
      parasol: {
        wide: 3.4,
        high: 2.5,
        color: "#8c1724",
        closed: true,
        foot: "cross",
        pole: "#e8e6e1",
      },
      shaded: 0.6,
    });
    for (const x of [46.4, 48.4, 50.4, 53.6, 55.6, 57.6])
      planter(m, [x, 0, 6.5], 0, {
        long: 1.8,
        deep: 0.42,
        high: 0.45,
        legs: 0.18,
        color: "#8c1f30",
        made: "paint",
        hedge: 0.34,
        green: "ficus",
      });
    board(m, [52, 0.5, 6.5], 0, {
      w: 1.4,
      h: 0.62,
      color: "#f3efe6",
      rim: "#c9a85a",
      rows: [{ words: "ألو بيروت", high: 0.26, color: "#2a221c" }],
    });
    // Below The Bridge.
    combs(s, [60.4, 62.4, 64.4, 68.4, 70.4, 72.4], 5.4);
    terrace(m, field(59.4, 73.6, 1.4, 5), {
      seed: 41,
      sets: [
        {
          seats: 4,
          chair: { kind: "wood", color: "#4a3428", pad: "#c9b48e" },
          table: { shape: "square", size: 0.8, color: "#54392a", laid: 2 },
        },
      ],
    });
    for (const x of [61.5, 71])
      parasol(m, [x, 0, 6.6], 0, {
        wide: 3.4,
        color: "#4a2f35",
        stand: "arm",
        pole: "#8d8f90",
        foot: "cross",
      });
    desk(m, [66.4, 0, 5.3], 0, { wide: 1.2, color: "#efece7", top: "#efece7" });
    menuStand(m, [67.8, 0, 5.6], 0, { lit: true });
  });
  // Five Guys at the corner to the roundabout.
  s.on(EAST, CORNER, () => {
    terrace(m, field(0.8, 13, 1.2, 4.8), {
      seed: 51,
      sets: [
        {
          seats: 4,
          chair: { kind: "metal", color: "#c1272d" },
          table: { shape: "square", size: 0.75, color: "#f0ede7", laid: 0 },
        },
      ],
    });
    for (const x of [2.6, 6.8, 11])
      namedParasol(
        m,
        [x, 0, 3.8],
        0,
        { wide: 3, color: "#c1272d", closed: true, foot: "plate" },
        "FIVE GUYS",
      );
    for (const x of [1.8, 4, 8.6, 10.8])
      planter(m, [x, 0, 5.3], 0, {
        long: 2,
        deep: 0.45,
        high: 0.6,
        color: "#b8202a",
        made: "paint",
        hedge: 0.3,
      });
    board(m, [6.3, 0.42, 5.3], 0, {
      w: 1.9,
      h: 0.62,
      color: "#b8202a",
      rows: [{ words: "FIVE GUYS", high: 0.26, color: "#ffffff", bold: 0.05 }],
    });
  });
}

/** Posts and bulbs at the kerb, and what stands between them. */
function kerb(s: Stage) {
  const { m } = s;
  s.on(CORNER, BRIDGE, () => {
    const xs = [4, 18, 32, 46, 60];
    xs.forEach((x, i) => {
      post(s, x, 16.9, Math.PI, i);
      if (i)
        bulbs(
          m,
          [
            [xs[i - 1], 6.5, 16.9],
            [x, 6.5, 16.9],
          ],
          { gap: 1.1 },
        );
      if (i % 2 === 0 && x < 50)
        bulbs(
          m,
          [
            [x, 6.5, 16.9],
            [x + 7, 6.5, 26.4],
            [x + 14, 6.5, 16.9],
          ],
          { gap: 1.1 },
        );
      if (x < 50) post(s, x + 7, 26.4, 0, i + 1);
    });
    for (const x of [11, 39]) flag(s, x, 17);
    for (const x of [25, 53])
      bin(m, [x, 0, 16.6], 0, { kind: "slats", color: "#5f4030" });
    // Tickets for the red buses.
    m.at(29, 0, 15.4, Math.PI, () => {
      m.box([0, 0, 0], [1.5, 1.05, 0.7], paint("#c4202b", 0.3));
      for (const e of [-0.7, 0.7])
        m.box([e, 1.05, 0], [0.06, 1.25, 0.06], paint("#8e8f91", 0.1));
      m.box([0, 2.3, 0], [1.8, 0.5, 1.1], paint("#c4202b", 0.4));
      letters(m, "City Sightseeing", [0, 2.62, 0.55], 0, {
        high: 0.14,
        color: "#ffffff",
        font: "script",
      });
      letters(m, "Hop On - Hop Off", [0, 0.62, 0.35], 0, {
        high: 0.13,
        color: "#ffffff",
      });
    });
  });
  // Pillar with a map of the quarter at both crossings.
  for (const [spot, to] of [
    [[-564.6, 34.2], 330],
    [[-543.4, -4], 300],
  ] as [Point, number][])
    s.at(spot, to, () => {
      m.box([0, 0, 0], [1.1, 0.25, 0.55], stone("#a49c8e", 0.1));
      m.box([0, 0.25, 0], [0.9, 2.05, 0.32], paint("#6d655b", 0.15));
      m.box([0, 2.3, 0.05], [1.1, 0.09, 0.6], paint("#3a3633", 0.1), 0, 0.22);
      m.box([0, 0.75, 0.17], [0.72, 0.95, 0.02], paint("#e9e6da", 0.5));
      letters(m, "INFORMATION", [0, 2.1, 0.165], 0, {
        high: 0.09,
        color: "#f1eee6",
      });
      letters(m, "JBR", [0, 1.9, 0.165], 0, { high: 0.12, color: "#f1eee6" });
      letters(m, "DISCOVER MORE ON PLAZA LEVEL", [0, 0.6, 0.165], 0, {
        high: 0.05,
        color: "#f0c419",
      });
    });
  // Guide of The Beach at the side road opposite.
  s.at([-640.4, 47], 130, () =>
    totem(m, [0, 0, 0], 0, {
      w: 0.6,
      h: 3,
      deep: 0.25,
      color: "#17181a",
      rows: [
        { words: "THE BEACH", high: 0.09 },
        { rule: true },
        { words: "Ground, The Beach", high: 0.05 },
        { words: "Parking", high: 0.05 },
        { words: "Restaurants", high: 0.05 },
      ],
    }),
  );
}

/** Lawn, clipped rings and five iron lamps with four lanterns each. */
function island(s: Stage) {
  const { m } = s;
  const [cx, cz] = s.p(RING);
  const circle = (r: number, n = 40): Point[] =>
    Array.from({ length: n }, (_, i): Point => {
      const a = (i / n) * Math.PI * 2;
      return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
    });
  const closed = (r: number, n = 40) => [...circle(r, n), circle(r, n)[0]];
  m.solid(circle(10.6), 0, 0.34, stone("#9a958b", 0.1), leaf("#6f8f42"));
  const y = 0.34;
  hedge(m, closed(8.8, 28), y, { wide: 1, high: 0.75 });
  hedge(m, closed(4.4, 18), y, { wide: 0.9, high: 0.6, green: "lime" });
  // White petunias outside the hedge.
  const ring = circle(10.2, 28);
  const inner = circle(9.4, 28);
  for (let k = 0; k < 4; k++) {
    const part = (list: Point[]) => list.slice(k * 7, k * 7 + 7);
    flowerBed(m, [...part(ring), ...part(inner).reverse()], y, {
      petals: ["white"],
      high: 0.28,
      seed: k,
    });
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    lampPost(
      m,
      [cx + Math.cos(a) * 6.7, y, cz + Math.sin(a) * 6.7],
      -a,
      "iron",
      { high: 6, heads: 4 },
    );
  }
  // Red and white arrows low in the grass, before each road that arrives.
  for (const a of [0.8, 2.3, 3.8, 5.5])
    m.at(
      cx + Math.cos(a) * 10.3,
      y,
      cz + Math.sin(a) * 10.3,
      Math.PI / 2 - a,
      () => {
        m.box([0, 0.12, 0], [1.6, 0.5, 0.04], paint("#f2f0ea", 0.3));
        for (let k = -1; k < 2; k++)
          m.box(
            [k * 0.5, 0.12, 0.03],
            [0.24, 0.5, 0.02],
            paint("#c4212b", 0.4),
          );
      },
    );
}

/** Lanterns with two lamps on both sides of the street inland. */
function lanterns(s: Stage) {
  const { m } = s;
  s.on(ROUND, INLAND, (l) => {
    // On the pavement of Bahar, a metre from the lanes.
    for (let x = 14; x < l; x += 15)
      lampPost(m, [x, 0, 3.7], 0, "iron", { high: 5, heads: 2 });
  });
  s.on(SOUTH, EAST, (l) => {
    for (let x = 9; x < l - 4; x += 15)
      lampPost(m, [x, 0, 1.3], 0, "iron", { high: 5, heads: 2 });
    // Yellow and grey seats before the smoke house.
    terrace(m, field(l - 22, l - 4, 0.3, 2.2), {
      seed: 61,
      sets: [
        {
          seats: 2,
          chair: { kind: "metal", color: "#e3b81f" },
          table: { shape: "round", size: 0.65, color: "#6d6a66" },
        },
      ],
      margin: 0.05,
    });
  });
}

export const northernStreet = new Stage(MIDDLE).place;
export function northernWalk() {
  const s = new Stage(MIDDLE);
  terraces(s);
  kerb(s);
  island(s);
  lanterns(s);
  return s.build();
}
