// Shops of Marina First and what stands beside them: a beauty studio, a car hire,
// a hairdresser and a laundry under their boards, and the fence of split bamboo
// along the footpath before the blank wall next door. Same frame as the house,
// see kg-marina-first.ts; words as on photographs of December 2026, telephone
// numbers left out.
import { lamp, louvres, metal, paint, turned, type Vec } from "./coat";
import { HALL } from "./kg-carryfood";
import { count } from "./kg-kit";
import { nextDoor } from "./kg-next-door";
import { cars } from "./kg-prints";
import { hung } from "./seba-walls";
import { ROOMS, roomPane } from "./shop-front";
import type { Room } from "./shop-room";
import { potted } from "./street-green";
import { near, rod, type Street } from "./street-kit";
import { letters, picture, shape } from "./street-signs";

const T = 0.5;
/** Glass of the shops, and the front of the pillars between them. */
const [GLASS, PILLAR] = [-1.95, -1.4];
const TOP = 3.9;
const STONE = paint("#cfc9bc", 0.14);
const FRAME = paint("#8f9190", 0.1);
const BLACK = "#17181a";
const WHITE = "#f2f2ee";
const RED = "#c3202c";

const pillar = (m: Street, x0: number, x1: number) =>
  m.box(
    [(x0 + x1) / 2, 0, (PILLAR - 3) / 2],
    [x1 - x0, TOP, PILLAR + 3],
    STONE,
  );
/** A flat sheet on the plane of the shops. */
const sheet = (
  m: Street,
  [x0, x1]: [number, number],
  [y0, y1]: [number, number],
  hex: string,
  out = 0.02,
  glow = 0.2,
) =>
  m.box(
    [(x0 + x1) / 2, y0, GLASS + out],
    [x1 - x0, y1 - y0, 0.03],
    paint(hex, glow),
  );
/** A dark salon behind black glass, and a laundry full of shirts under foil. */
const DARK: Room = {
  ...ROOMS.lobby,
  wall: "#211e1c",
  floor: "#4b4640",
  ceiling: "#2b2927",
  wood: "#3a332c",
  window: "none",
  lamps: "spots",
  bright: 0.24,
};
const SHIRTS: Room = {
  ...ROOMS.clothes,
  wall: "#cfcbc2",
  goods: "#d5dde4",
  mixed: 0.28,
  cell: [0.07, 1.1],
  shelves: [1, 2.3],
  middle: "racks",
  window: "none",
  bright: 0.72,
  deep: 3.4,
};
/** Glass with a lit room behind it. */
const room = (
  m: Street,
  [x0, x1]: [number, number],
  [y0, y1]: [number, number],
  trade: keyof typeof ROOMS | "dark" | "shirts",
  out = 0,
) => {
  const w = x1 - x0;
  // A room counts from its own left foot.
  m.at(x0, y0, GLASS + out, 0, () =>
    roomPane(
      m,
      [
        [0, 0],
        [w, 0],
        [w, y1 - y0],
        [0, y1 - y0],
      ],
      {
        room:
          trade === "dark"
            ? DARK
            : trade === "shirts"
              ? SHIRTS
              : trade === "lobby"
                ? HALL
                : ROOMS[trade],
        wide: w,
        high: y1 - y0,
      },
    ),
  );
};
/** Bars of aluminium round openings: x of the uprights, y of the level ones. */
function bars(m: Street, xs: number[], ys: number[]) {
  const [a, b] = [xs[0], xs[xs.length - 1]];
  const [c, d] = [ys[0], ys[ys.length - 1]];
  for (const x of xs) m.box([x, c, GLASS + 0.05], [0.07, d - c, 0.08], FRAME);
  for (const y of ys)
    m.box([(a + b) / 2, y - 0.03, GLASS + 0.05], [b - a, 0.06, 0.08], FRAME);
}

/** Room for the electricity behind louvred doors, a white board on a stand. */
function west(m: Street) {
  m.box([4.8, 0, -1.9], [5.2, TOP, 1], STONE);
  const white = louvres("#d9dbd8", 2, 0.07);
  m.box([4.75, 0.78, -1.39], [3.1, 2.24, 0.03], paint("#b9bcb9", 0.06));
  for (const k of count(0, 3)) {
    const x = 3.27 + k * 0.77;
    m.sheet(
      1,
      1,
      (u, v) => [x + 0.68 * u, 0.86 + 2.08 * v, -1.36],
      white,
      [0.68, 2.08],
    );
  }
  near(m, () => {
    m.box([4.72, 1.72, -1.34], [0.2, 0.28, 0.05], paint(BLACK, 0.03));
    m.box([6.4, 1.6, -1.37], [0.16, 0.24, 0.01], paint("#d9d36a", 0.1));
    m.box([2.6, 1.6, -1.37], [0.12, 0.4, 0.01], paint("#e2c84a", 0.1));
  });
  m.at(7.7, T, -0.5, 0.35, () => {
    m.box([0, 0.75, 0], [0.85, 1.15, 0.03], paint("#eef0ee", 0.12), 0, -0.12);
    const leg = paint(BLACK, 0.03);
    rod(m, [-0.4, 0, 0.12, -0.36, 1.95, -0.12], 0.018, leg, 4);
    rod(m, [0.4, 0, 0.12, 0.36, 1.95, -0.12], 0.018, leg, 4);
    rod(m, [0, 0, -0.55, 0, 1.9, -0.13], 0.018, leg, 4);
  });
}

/** Glass doors of the ladies' salon, its name in bronze over them. */
function salon(m: Street) {
  room(m, [7.4, 11.1], [T, 3.25], "salon");
  const bronze = paint("#5d564c", 0.1);
  for (const x of [7.45, 8.05, 8.8, 9.45, 10.1, 11.05])
    m.box([x, T, GLASS + 0.05], [0.09, 2.75, 0.09], bronze);
  for (const y of [T, 2.72, 3.2])
    m.box([9.25, y, GLASS + 0.05], [3.7, 0.08, 0.09], bronze);
  m.box([9.25, 3.27, GLASS + 0.1], [3.7, 0.6, 0.14], paint("#c9c2b4", 0.2));
  const look = { color: "#6b5b3a", deep: 0.05, side: "#3f3524" };
  letters(m, "PINK PEARL", [8.75, 3.57, GLASS + 0.18], 0, {
    ...look,
    high: 0.24,
    wide: 1.5,
    weight: 800,
    italic: true,
  });
  letters(m, "LADIES SALON", [10.15, 3.53, GLASS + 0.18], 0, {
    ...look,
    high: 0.15,
    wide: 1.1,
    weight: 700,
    italic: true,
  });
}

/** The car hire: a printed window, a door with its list. */
function hire(m: Street) {
  pillar(m, 11.1, 11.5);
  sheet(m, [11.5, 15.3], [2.98, 3.85], "#c6c4bd", 0.05, 0.25);
  const z = GLASS + 0.08;
  m.at(13.4, 3.6, z, 0, () => {
    m.box([-0.32, -0.13, 0.02], [0.52, 0.28, 0.05], lamp("#7f86ff", 0.9));
    m.box([0.34, -0.13, 0.02], [0.84, 0.28, 0.05], paint(RED, 0.4));
    const look = { high: 0.18, weight: 800, italic: true, layer: 1 };
    letters(m, "AL", [-0.32, 0.01, 0.046], 0, { ...look, color: "#16181f" });
    letters(m, "EMAD", [0.34, 0.01, 0.046], 0, {
      ...look,
      color: WHITE,
      light: "front",
    });
  });
  const red = { color: RED, deep: 0.05, weight: 800, light: "front" as const };
  letters(m, "Al Emad Car & Bus Rental", [12.55, 3.17, z], 0, {
    ...red,
    high: 0.15,
    wide: 1.75,
  });
  letters(m, "العماد لتأجير السيارات والباصات", [14.35, 3.19, z], 0, {
    ...red,
    high: 0.15,
    wide: 1.75,
  });
  // Door of dark film with its list, then the window with cars and a skyline.
  sheet(m, [11.5, 12.75], [T, 2.95], "#2b2a28", 0.02, 0.06);
  const small = { color: "#d7d4cb", high: 0.07, layer: 1 };
  near(m, () => {
    for (const [i, words] of [
      "Economy Cars",
      "Mid Size Cars",
      "SUV Cars",
      "Luxury Cars",
      "Sanitised Cars",
      "Hassle Free",
      "Car Rental",
    ].entries())
      letters(m, words, [12.2, 2.72 - i * 0.2, GLASS + 0.037], 0, small);
    m.box([12.2, 0.95, GLASS + 0.04], [0.42, 0.42, 0.006], paint(RED, 0.2));
    letters(m, "Free Delivery", [12.2, 1.16, GLASS + 0.05], 0, {
      ...small,
      high: 0.05,
    });
  });
  rod(m, [12.62, 1.2, z + 0.03, 12.62, 1.85, z + 0.03], 0.018, FRAME, 5);
  cars(m, [14.05, 1.72, GLASS + 0.055]);
  m.box([13.6, 2.5, z], [0.8, 0.32, 0.01], paint("#c8cacb", 0.25));
  m.box([14.45, 2.5, z], [1, 0.32, 0.012], paint(RED, 0.3));
  const big = { high: 0.2, weight: 800, italic: true, layer: 1 };
  letters(m, "AL", [13.65, 2.66, z + 0.012], 0, { ...big, color: "#1a1b1d" });
  letters(m, "EMAD", [14.45, 2.66, z + 0.014], 0, { ...big, color: WHITE });
  const line = { color: WHITE, high: 0.08, weight: 600, layer: 1 };
  letters(m, "Drive Brand New 2023 Model", [14.05, 2.28, z], 0, line);
  letters(m, "Cars with us Now", [14.05, 2.13, z], 0, line);
  near(m, () => {
    const hours = { color: "#d7d4cb", high: 0.055, layer: 1 };
    letters(m, "Monday-Saturday: 9 am to 8 pm", [13.6, 0.86, z], 0, hours);
    letters(
      m,
      "Friday Prayer Break: 12:15 pm to 2 pm",
      [13.65, 0.72, z],
      0,
      hours,
    );
    letters(m, "Sunday: 10 am to 8 pm", [14.85, 0.8, z], 0, hours);
  });
  m.box([14.05, T, z], [2.5, 0.05, 0.04], lamp("#ffe08a", 0.7));
  pillar(m, 15.3, 15.9);
  m.box([15.6, 2.32, PILLAR + 0.01], [0.2, 0.2, 0.012], paint("#1f2f8c", 0.2));
  letters(m, "44", [15.6, 2.42, PILLAR + 0.02], 0, { high: 0.1, color: WHITE });
}

/** Way in to the flats, back in a dark recess. */
function hall(m: Street) {
  const back = -3.7;
  const dark = hung("#55585b", 1.2, 0.95, 0.05);
  m.box([17.9, 0, back - 0.1], [4.1, TOP, 0.12], dark);
  m.box([15.92, 0, -2.8], [0.08, TOP, 1.9], dark);
  m.box([19.88, 0, -2.8], [0.08, TOP, 1.9], dark);
  m.at(0, 0, back - GLASS, 0, () => {
    room(m, [16.2, 19.3], [T, 2.95], "lobby");
    bars(m, [16.2, 17.05, 17.95, 18.6, 19.3], [T + 0.03, 2.55, 2.95]);
  });
  for (const s of [-0.1, 0.1])
    rod(
      m,
      [17.95 + s, 1.35, back + 0.14, 17.95 + s, 1.85, back + 0.14],
      0.02,
      metal("#c9cac8", 0.1),
      5,
    );
}

/** Black round emblem of the hairdresser: rings, ribbons and barber poles. */
function emblem(m: Street, at: Vec, k: number) {
  m.at(...at, 0, () => {
    const pale = "#e8e6e0";
    const put = (
      name: Parameters<typeof shape>[1],
      [x, y]: [number, number],
      size: number,
      color: string,
      layer = 0,
    ) => shape(m, name, [x * k, y * k, 0], 0, { size: size * k, color, layer });
    put("disc", [0, 0], 1, pale);
    put("disc", [0, 0], 0.9, "#23262a", 1);
    // A head with swept back hair and a full beard, without a face.
    const head: [number, number, number, number, string][] = [
      [0.01, 0.06, 0.4, 0.52, pale],
      [-0.03, 0.27, 0.46, 0.22, "#8f8d88"],
      [0.03, 0.31, 0.4, 0.13, "#3a3d41"],
      [0.02, -0.12, 0.34, 0.3, "#3a3d41"],
      [0.04, -0.02, 0.2, 0.05, "#5d5f62"],
      [0, -0.33, 0.62, 0.16, "#4a4d51"],
    ];
    for (const [i, [x, y, w, h, color]] of head.entries())
      shape(m, "disc", [x * k, y * k, 0.003 + i * 0.0012], 0, {
        size: w * k,
        tall: h * k,
        color,
        layer: 2,
      });
    // Poles with stripes behind the ribbons on both sides.
    for (const x of [-0.6, 0.6]) {
      m.box(
        [x * k, -0.44 * k, 0.002],
        [0.15 * k, 0.86 * k, 0.008],
        paint(pale, 0.3),
      );
      for (const [i, y] of [-0.36, -0.24, 0.16, 0.28].entries())
        m.box(
          [x * k, y * k, 0.008],
          [0.13 * k, 0.07 * k, 0.006],
          paint(i % 2 ? "#b93038" : "#7fa6cf", 0.3),
          0,
        );
    }
    const ribbon = (
      words: string,
      y: number,
      w: number,
      hex: string,
      ink: string,
    ) => {
      m.box(
        [0, (y - 0.09) * k, 0.012],
        [w * k, 0.18 * k, 0.008],
        paint(hex, 0.3),
      );
      letters(m, words, [0, y * k, 0.022], 0, {
        high: 0.11 * k,
        color: ink,
        weight: 700,
        layer: 4,
      });
    };
    ribbon("ALAA", 0.5, 0.95, "#b93038", pale);
    ribbon("MEN'S ONLY", -0.46, 0.8, "#b93038", pale);
    for (const [words, x] of [
      ["HAIR", -0.62],
      ["CUTS", 0.62],
    ] as [string, number][]) {
      m.box(
        [x * k, -0.12 * k, 0.012],
        [0.42 * k, 0.24 * k, 0.008],
        paint(pale, 0.3),
      );
      letters(m, words, [x * k, 0, 0.022], 0, {
        high: 0.12 * k,
        color: "#1d1f22",
        weight: 700,
        layer: 4,
      });
    }
  });
}

/** Turning pole of a barber: stripes climb round it, dark caps at both ends. */
function pole(m: Street, [x, y, z]: Vec, high: number, r: number) {
  const inks = ["#dfe4ee", "#c22b3a", "#dfe4ee", "#2d49c4"];
  const twist = (high / r) * 0.9;
  for (const k of count(0, 7))
    m.sheet(
      14,
      1,
      (u, v) => {
        const a = ((k + v) / 8) * Math.PI * 2 + u * twist;
        return [x + Math.sin(a) * r, y + u * high, z + Math.cos(a) * r];
      },
      lamp(inks[k % 4], 0.5),
    );
  for (const [up, lid] of [
    [-0.12, false],
    [high, true],
  ] as [number, boolean][])
    turned(
      m,
      [x, y + up, z],
      lid
        ? [
            [r + 0.03, 0],
            [r + 0.03, 0.09],
            [r * 0.6, 0.15],
            [0, 0.16],
          ]
        : [
            [0, -0.05],
            [r * 0.6, -0.04],
            [r + 0.03, 0.02],
            [r + 0.03, 0.12],
          ],
      paint("#232426", 0.05),
      14,
    );
}

/** The hairdresser: a window under dark film, a door beside it. */
function barber(m: Street) {
  pillar(m, 19.9, 20.4);
  pole(m, [20.15, 2.5, PILLAR + 0.16], 0.55, 0.1);
  const [a, b] = [20.4, 25.1];
  sheet(m, [a, b], [3.32, TOP], "#8f8d88", 0.04, 0.12);
  sheet(m, [20.5, 23.55], [0.78, 3.28], "#1d1b1a", 0.02, 0.05);
  sheet(m, [20.5, 23.55], [T, 0.76], "#c9c7c0", 0.04, 0.1);
  room(m, [23.7, 25], [T, 2.8], "dark", 0.02);
  sheet(m, [23.7, 25], [2.84, 3.28], "#e9e9e4", 0.03, 0.25);
  // White print on the black door: a barber's pole over crossed scissors.
  const print = [24.35, 1.95, GLASS + 0.05] as Vec;
  shape(m, "scissors", print, 0, { size: 0.42, color: "#eceae4", layer: 1 });
  m.box([24.35, 1.84, GLASS + 0.056], [0.1, 0.34, 0.006], paint(WHITE, 0.2));
  m.box([24.35, 2.18, GLASS + 0.056], [0.14, 0.05, 0.006], paint(WHITE, 0.2));
  bars(m, [20.45, 23.62, 25.05], [T, 2.82, 3.3]);
  emblem(m, [21.9, 2.05, GLASS + 0.045], 1);
  const pale = { color: "#dcd9d2", layer: 1 };
  letters(m, "ALA'A BARBERSHOP", [21.9, 1.36, GLASS + 0.045], 0, {
    ...pale,
    high: 0.09,
    weight: 700,
  });
  letters(m, "GENTS SALON", [24.35, 1.5, GLASS + 0.05], 0, {
    ...pale,
    high: 0.09,
    weight: 700,
  });
  near(m, () => {
    for (const k of count(0, 5))
      shape(
        m,
        k % 3 ? "scissors" : "disc",
        [20.85 + k * 0.48, 3.06, GLASS + 0.045],
        0,
        { size: 0.26, color: "#dcd9d2", layer: 1 },
      );
    for (const k of count(0, 3))
      picture(m, [20.9 + k * 0.72, 1.02, GLASS + 0.045], 0, {
        w: 0.6,
        h: 0.42,
        seed: k + 1,
        colors: ["#6d5a45", "#c9b79a"],
      });
  });
  for (const [x, w] of [
    [20.75, 0.3],
    [23.45, 0.24],
  ])
    potted(m, [x, T, GLASS + 0.45], {
      wide: w,
      high: w,
      color: x < 21 ? "#b5582f" : "#c9b6a4",
      plant: "snake",
    });
}

/** The laundry: clothes on a rail behind its window. */
function laundry(m: Street) {
  pillar(m, 25.1, 25.4);
  sheet(m, [25.4, 29], [3.32, TOP], "#8f8d88", 0.04, 0.12);
  room(m, [25.45, 26.4], [T, 2.8], "shirts", 0.02);
  room(m, [26.5, 28.9], [1.35, 2.8], "shirts", 0.02);
  // Shirts in clear foil close behind the pane, all on one rail.
  rod(m, [26.52, 2.7, GLASS + 0.03, 28.88, 2.7, GLASS + 0.03], 0.012, FRAME, 4);
  for (const k of count(0, 11)) {
    const x = 26.62 + k * 0.2;
    const [w, h] = [0.2, 0.74 + (k % 3) * 0.06];
    const hex = [
      "#cfdbe6",
      "#9db9d3",
      "#eceae4",
      "#6f8fb4",
      "#e3d6c6",
      "#3f4d63",
    ][(k * 5) % 6];
    m.box(
      [x, 2.6 - h, GLASS + 0.028 + (k % 2) * 0.006],
      [w, h, 0.01],
      paint(hex, 0.32),
    );
    near(m, () => {
      m.box(
        [x, 2.48, GLASS + 0.044],
        [0.05, 0.1, 0.006],
        paint("#f4f3ee", 0.4),
      );
      m.box(
        [x + 0.05, 2.62 - h, GLASS + 0.043],
        [0.014, h - 0.06, 0.004],
        paint("#ffffff", 0.45),
      );
    });
  }
  // Counter behind the door, its top orange.
  sheet(m, [25.5, 26.0], [T, 1.38], "#d8d5cd", 0.03, 0.2);
  sheet(m, [25.5, 26.0], [1.38, 1.46], "#d9812f", 0.035, 0.3);
  bars(m, [25.42, 26.45, 28.95], [T, 2.82, 3.3]);
  // Strips of small pictures above and below: towels and shirts, folded in piles.
  for (const [y0, high] of [
    [2.87, 0.4],
    [0.79, 0.5],
  ])
    for (const k of count(0, 4)) {
      const x = 26.74 + k * 0.48;
      const back = ["#dfe6d6", "#e9e4da", "#d6dfe4", "#e8dcd2", "#dfe6d6"][k];
      m.box([x, y0, GLASS + 0.05], [0.44, high, 0.01], paint(back, 0.3));
      near(m, () => {
        for (const n of count(0, 3))
          m.box(
            [x, y0 + 0.05 + n * high * 0.17, GLASS + 0.058],
            [0.28 - (n % 2) * 0.03, high * 0.15, 0.008],
            paint(
              ["#4f86b8", "#f2f1ec", "#7fae63", "#d98a4a"][(n + k) % 4],
              0.3,
            ),
          );
      });
    }
  sheet(m, [26.5, 28.9], [T, 0.76], "#c9c7c0", 0.04, 0.1);
  const z = GLASS + 0.05;
  const pale = { color: "#eceae4", layer: 1 };
  letters(m, "1 HOUR", [26.95, 2.35, z], 0, {
    ...pale,
    high: 0.2,
    weight: 700,
  });
  letters(m, "SERVICE", [26.95, 2.08, z], 0, { ...pale, high: 0.13 });
  letters(m, "Our Services", [28.1, 2.6, z], 0, { ...pale, high: 0.11 });
  near(m, () => {
    for (const [i, words] of [
      "Laundry Services",
      "Dry Cleaning Services",
      "Soft Toy Cleaning",
      "Laundry Pickup",
    ].entries())
      letters(m, words, [28.1, 2.4 - i * 0.16, z], 0, { ...pale, high: 0.055 });
    letters(m, "FREE HOME DELIVERY", [26.95, 1.75, z], 0, {
      ...pale,
      high: 0.08,
    });
  });
  letters(m, "OPEN", [25.92, 3.12, z], 0, {
    high: 0.12,
    color: "#54d06a",
    light: "neon",
  });
  letters(m, "WELCOME", [25.92, 2.95, z], 0, {
    high: 0.08,
    color: "#ff4b3d",
    light: "neon",
  });
  pillar(m, 28.95, 29.4);
}

/** Large boards under the first floor, each a box before the wall. */
function boards(m: Street) {
  const F = 0.86;
  // The beauty studio: a pale box, its letters casting black sides.
  m.at(8.85, 4.08, F, 0, () => {
    m.box([0, 0, 0.24], [4.35, 1.16, 0.48], paint("#c3c6c8", 0.12));
    m.box([0, 0.09, 0.485], [3.95, 0.98, 0.02], paint(BLACK, 0.05));
    m.box([0.03, 0.12, 0.5], [3.8, 0.92, 0.02], paint("#e4e8ec", 0.3));
    const look = { color: "#f7f8f8", side: "#1b1c1f", deep: 0.12, layer: 1 };
    letters(m, "PINK PEARL", [-0.25, 0.68, 0.512], 0, {
      ...look,
      high: 0.42,
      wide: 2.95,
      weight: 800,
      italic: true,
    });
    letters(m, "BEAUTY STUDIO", [0.95, 0.3, 0.512], 0, {
      ...look,
      deep: 0.07,
      high: 0.18,
      wide: 1.5,
      weight: 700,
      italic: true,
    });
  });
  // The hairdresser: black, with four round lamps in its lower edge.
  m.at(22.56, 3.63, F, 0, () => {
    m.box([0, 0, 0.17], [4.02, 1.17, 0.34], paint(BLACK, 0.06));
    emblem(m, [-1.08, 0.68, 0.352], 0.86);
    const look = { color: "#dfe1e2", side: "#6b6e70", deep: 0.06 };
    letters(m, "هيركت صالون", [1, 0.98, 0.345], 0, {
      ...look,
      high: 0.18,
      wide: 1.72,
    });
    letters(m, "Hair Cut", [0.86, 0.56, 0.345], 0, {
      ...look,
      high: 0.42,
      wide: 2.1,
      font: "round",
    });
    letters(m, "BY. ALA'A", [0.12, 0.17, 0.345], 0, {
      ...look,
      deep: 0,
      high: 0.1,
    });
    letters(m, "GENTS SALON", [1.58, 0.13, 0.345], 0, {
      ...look,
      deep: 0,
      high: 0.08,
    });
    letters(m, "ALA'A BARBER SHOP", [-1.08, 0.1, 0.345], 0, {
      ...look,
      deep: 0,
      high: 0.08,
      font: "serif",
    });
    for (const x of [-1.5, -0.5, 0.5, 1.5])
      m.box([x, -0.012, 0.18], [0.24, 0.02, 0.2], paint("#a9abab", 0.3));
  });
  pole(m, [20.26, 3.68, F + 0.4], 1.05, 0.17);
  // The laundry: black between white ends, gold and white letters.
  m.at(27.22, 3.66, F, 0, () => {
    m.box([0, 0, 0.17], [4.36, 1.27, 0.34], paint("#dcdcd8", 0.2));
    m.box([0, 0.05, 0.345], [4.26, 1.17, 0.02], paint("#1b1b1c", 0.06));
    const gold = { color: "#c9ac4a", layer: 1 };
    // A and R grown into each other.
    letters(m, "R", [-1.55, 0.82, 0.36], 0, {
      ...gold,
      high: 0.72,
      font: "serif",
    });
    letters(m, "A", [-1.82, 0.72, 0.364], 0, {
      ...gold,
      high: 0.5,
      font: "serif",
    });
    m.box([1.75, 0.1, 0.358], [0.85, 0.16, 0.008], paint("#c9ac4a", 0.25));
    letters(m, "مؤسسة مغسلة الرازي", [1.75, 0.18, 0.368], 0, {
      high: 0.085,
      color: "#1b1b1c",
      layer: 2,
    });
    m.box([-1.65, 0.3, 0.358], [1.05, 0.17, 0.008], paint("#c9ac4a", 0.25));
    letters(m, "Alrazi Laundry Est", [-1.65, 0.385, 0.368], 0, {
      high: 0.075,
      color: "#1b1b1c",
      italic: true,
      layer: 2,
    });
    letters(m, "LAUNDRY", [0.65, 0.8, 0.358], 0, {
      high: 0.5,
      wide: 2.95,
      font: "serif",
      weight: 700,
      color: WHITE,
      deep: 0.05,
      side: "#8a8a86",
    });
  });
  // One black floodlight under the lower corner on the right.
  m.at(29.25, 3.5, F + 0.3, 0, () => {
    m.box([0, 0, 0], [0.34, 0.26, 0.07], paint("#17181a", 0.04), 0, 0.3);
    m.box([0, 0.03, 0.04], [0.24, 0.16, 0.02], lamp("#f4e88a", 0.9), 0, 0.3);
  });
}

export function shops(m: Street) {
  west(m);
  salon(m);
  hire(m);
  hall(m);
  barber(m);
  laundry(m);
  boards(m);
  nextDoor(m);
}
