// Shops of Marina First and what stands beside them: a beauty studio, a car hire,
// a hairdresser and a laundry under their boards, and the fence of split bamboo
// along the footpath before the blank wall next door. Same frame as the house,
// see kg-marina-first.ts; words as on photographs of December 2026, telephone
// numbers left out.
import { lamp, louvres, metal, paint, turned, type Vec } from "./coat";
import { HALL } from "./kg-carryfood";
import { count } from "./kg-kit";
import { ROOMS, roomPane } from "./shop-front";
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
/** Glass with a lit room behind it. */
const room = (
  m: Street,
  [x0, x1]: [number, number],
  [y0, y1]: [number, number],
  trade: keyof typeof ROOMS,
  out = 0,
) => {
  const w = x1 - x0;
  m.at((x0 + x1) / 2, y0, GLASS + out, 0, () =>
    roomPane(
      m,
      [
        [-w / 2, 0],
        [w / 2, 0],
        [w / 2, y1 - y0],
        [-w / 2, y1 - y0],
      ],
      {
        room: trade === "lobby" ? HALL : ROOMS[trade],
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
  picture(m, [14.05, 1.75, GLASS + 0.03], 0, {
    w: 2.5,
    h: 2.4,
    seed: 2,
    colors: ["#33466b", "#cbb98c"],
  });
  sheet(m, [12.8, 15.3], [2.38, 2.95], "#3a3c42", 0.05, 0.14);
  sheet(m, [12.8, 15.3], [T, 0.98], "#232427", 0.05, 0.06);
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
  const dark = paint("#2c2e31", 0.04);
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
    put("scissors", [0, 0.06], 0.52, pale, 2);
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

/** Turning pole of a barber: red, white and blue under dark caps. */
function pole(m: Street, [x, y, z]: Vec, high: number, r: number) {
  const n = 9;
  for (const k of count(0, n - 1))
    turned(
      m,
      [x, y + (high * k) / n, z],
      [
        [r, 0],
        [r, high / n],
      ],
      lamp(["#c8d3f2", "#c22b3a", "#2d49c4"][k % 3], 0.7),
      9,
    );
  for (const up of [-0.1, high])
    turned(
      m,
      [x, y + up, z],
      [
        [r + 0.02, 0],
        [r + 0.02, 0.1],
        [0, 0.1],
      ],
      paint("#2a2b2d", 0.04),
      9,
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
  room(m, [23.7, 25], [T, 2.8], "salon", 0.02);
  sheet(m, [23.7, 25], [2.84, 3.28], "#d8d8d2", 0.03, 0.2);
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
        k % 2 ? "scissors" : "person",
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
  room(m, [25.45, 26.4], [T, 2.8], "clothes", 0.02);
  room(m, [26.5, 28.9], [1.35, 2.8], "clothes", 0.02);
  bars(m, [25.42, 26.45, 28.95], [T, 2.82, 3.3]);
  for (const [y0, y1, seed] of [
    [2.86, 3.28, 4],
    [0.78, 1.32, 9],
  ])
    for (const k of count(0, 4))
      picture(m, [26.74 + k * 0.48, (y0 + y1) / 2, GLASS + 0.05], 0, {
        w: 0.44,
        h: y1 - y0 - 0.04,
        seed: seed + k,
        colors: ["#e7e5da", k % 2 ? "#5e86a8" : "#4f6b3f"],
      });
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
  // The hairdresser: black, with four lamps below its edge.
  m.at(22.15, 4.24, F, 0, () => {
    m.box([0, 0, 0.17], [5, 1.32, 0.34], paint(BLACK, 0.06));
    emblem(m, [-1.35, 0.76, 0.352], 0.98);
    const look = { color: "#dfe1e2", side: "#6b6e70", deep: 0.06 };
    letters(m, "هيركت صالون", [1.25, 1.1, 0.345], 0, {
      ...look,
      high: 0.2,
      wide: 2.1,
    });
    letters(m, "Hair Cut", [1.05, 0.62, 0.345], 0, {
      ...look,
      high: 0.46,
      wide: 2.6,
      font: "round",
    });
    letters(m, "BY. ALA'A", [0.15, 0.19, 0.345], 0, {
      ...look,
      deep: 0,
      high: 0.11,
    });
    letters(m, "GENTS SALON", [2, 0.14, 0.345], 0, {
      ...look,
      deep: 0,
      high: 0.09,
    });
    letters(m, "ALA'A BARBER SHOP", [-1.35, 0.11, 0.345], 0, {
      ...look,
      deep: 0,
      high: 0.08,
      font: "serif",
    });
    for (const x of [-1.9, -0.7, 0.6, 1.8])
      m.box([x, -0.03, 0.18], [0.26, 0.03, 0.2], paint("#8a8c8c", 0.2));
  });
  pole(m, [19.45, 4.35, F + 0.42], 1.05, 0.17);
  // The laundry: black between white ends, gold and white letters.
  m.at(27.3, 4.22, F, 0, () => {
    m.box([0, 0, 0.17], [4.6, 1.36, 0.34], paint("#dcdcd8", 0.2));
    m.box([0, 0.05, 0.345], [4.5, 1.26, 0.02], paint("#1b1b1c", 0.06));
    const gold = { color: "#c9ac4a", layer: 1 };
    letters(m, "AR", [-1.7, 0.86, 0.36], 0, {
      ...gold,
      high: 0.46,
      font: "serif",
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
  for (const x of [25.5, 28.2])
    m.at(x, 4.12, F + 0.5, 0, () => {
      m.box([0, 0, 0], [0.32, 0.22, 0.06], paint("#5b5e60", 0.04), 0, 0.5);
      m.box([0, 0.02, 0.04], [0.26, 0.17, 0.02], lamp("#fff3d8", 0.8), 0, 0.5);
    });
}

/** Fence of split bamboo, reddish, on a low wall of black stone. */
function fence(m: Street) {
  const slats = paint("#7a4a37", 0.05);
  const pale = paint("#95604a", 0.05);
  const stone = paint("#232426", 0.05);
  const run = (
    [x0, z0]: [number, number],
    [x1, z1]: [number, number],
    base: number,
    high: number,
  ) => {
    const l = Math.hypot(x1 - x0, z1 - z0);
    const turn = Math.atan2(z0 - z1, x1 - x0);
    m.at(x0, 0, z0, turn, () => {
      m.box([l / 2, -0.2, 0], [l, base + 0.2, 0.34], stone);
      m.box([l / 2, base, 0], [l, 0.05, 0.38], paint("#b3aca0", 0.05));
      m.box(
        [l / 2, base + 0.05, -0.06],
        [l, high, 0.03],
        paint("#4a2b20", 0.02),
      );
      // Canes of uneven width stand close together, most of them alike.
      const w = 0.135;
      const n = Math.floor(l / w);
      near(m, () => {
        for (const k of count(0, n - 1)) {
          const tall = high + Math.sin(k * 7.3) * 0.02;
          m.box(
            [(k + 0.5) * w, base + 0.05, -0.02 + (k % 3) * 0.008],
            [w - 0.012, tall, 0.045],
            k % 4 ? slats : pale,
          );
        }
      });
      for (const y of [0.35, high - 0.25])
        m.box([l / 2, base + y, 0.02], [l, 0.05, 0.02], paint("#5b3729", 0.03));
    });
  };
  run([29.75, -1.9], [29.35, 2.9], 0.78, 1.95);
  run([29.35, 2.9], [60, 4.15], 0.55, 1.95);
}

export function shops(m: Street) {
  west(m);
  salon(m);
  hire(m);
  hall(m);
  barber(m);
  laundry(m);
  boards(m);
  fence(m);
  // The wall of the house next door, without a window towards the street.
  const wall = paint("#c3bbac", 0.08);
  const joint = paint("#9b9283", 0.03);
  const z = -1.6;
  m.box([38.4, 0, z - 6], [17.6, 7.1, 12], wall);
  m.box([55.6, 0, z - 6.2], [16.8, 5.2, 12], wall);
  m.box([60.5, 5.2, z - 6.2], [6.8, 2.1, 12], wall);
  m.box([51.5, 3.6, z - 0.19], [7.5, 1.1, 0.02], paint("#4b5558", 0.12));
  m.box([49, 0, -14.8], [18, 3.4, 7.5], paint("#d8d2c4", 0.05));
  m.fine = true;
  for (const k of count(0, 4))
    m.box([32.6 + k * 3.2, 0.8, z + 0.005], [0.03, 6.3, 0.012], joint);
  for (const y of [2.5, 4.8])
    m.box([38.4, y, z + 0.005], [17.6, 0.03, 0.012], joint);
  m.fine = false;
}
