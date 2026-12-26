// The ground floor of Central 1 Dubai, block A: its name on the brown band, the
// shops towards Al Sayorah Street and the corner restaurant with its terrace.
// Words, places and colours after photographs from the street, December 2026.
import { grow, louvres, metal, paint, paved } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { BROWN, FOOT, RING_A } from "./marsa-central";
import { hedges, restaurant, terrace } from "./marsa-grill";
import { before, clearRail, hung } from "./marsa-kit";
import { shopFront } from "./shop-front";
import { climber, potted } from "./street-green";
import { near as close, type Street } from "./street-kit";
import { letters, poster, roundSign, rows, shape } from "./street-signs";

/** The brown band over the shops: its foot, its top and the glass on it. */
const [LOW, HIGH, TOP] = [4.46, 6, 6.55];
/** Shops stand so far behind the band. */
const BACK = -0.35;
const SLATE = paved("#393b3e", 0.6, 0.16);
const GREY = "#55575b";

/** Upright ribs `step` metres apart. */
function ribbed(
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  hex: string,
  step = 0.11,
) {
  const [w, h] = [x1 - x0, y1 - y0];
  m.sheet(1, 1, (u, v) => [x0 + v * w, y1 - u * h, z], louvres(hex, 9, step), [
    h,
    w,
  ]);
}

/** A field of a wall from x0 to x1, `deep` thick, before the plane z. */
function field(
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  look: ReturnType<typeof paint>,
  deep = 0.1,
) {
  m.box([(x0 + x1) / 2, y0, z + deep / 2], [x1 - x0, y1 - y0, deep], look);
}

/** The round badge of the restaurant. */
const badge = (m: Street, x: number, y: number, z: number, r: number) =>
  roundSign(m, [x, y, z], 0, {
    r,
    color: "#1b1b1d",
    rim: "#f3f1ec",
    lit: true,
    rows: [
      { words: "Grill", high: r * 0.42, font: "script", weight: 700 },
      { words: "&", high: r * 0.16, color: "#f3f1ec", air: 0 },
      { words: "Chill", high: r * 0.46, font: "script", weight: 700 },
      { words: "RESTAURANT", high: r * 0.1, color: "#f3f1ec" },
    ],
  });

/** Shops from the west corner to the cut south corner; x runs along the wall. */
function sayorah(m: Street, l: number) {
  const z = BACK;
  // The name of the house on the band.
  letters(m, "CENTRAL 1 DUBAI", [13.3, 5.25, 0.02], 0, {
    high: 0.62,
    wide: 9.2,
    font: "serif",
    weight: 700,
    deep: 0.06,
    color: "#eceae6",
    side: "#b9b7b3",
  });
  letters(m, "BLOCK A", [21.9, 5.28, 0.02], 0, {
    high: 0.45,
    wide: 2.86,
    font: "serif",
    weight: 700,
    deep: 0.06,
    color: "#eceae6",
    side: "#b9b7b3",
  });

  // Karakeeb Outlet: grey board, a deep corner, a tiled wall with an iron door.
  field(m, [0, 7.05], [3.56, LOW - 0.02], 0, paint(GREY, 0.06), 0.09);
  const red = { color: "#e04a2b", deep: 0.05, side: "#a5341c" };
  letters(m, "Karakeeb", [1.66, 4.17, 0.09], 0, {
    ...red,
    high: 0.5,
    wide: 3,
    font: "round",
    weight: 700,
  });
  letters(m, "Outlet", [2.2, 3.74, 0.09], 0, {
    ...red,
    high: 0.27,
    wide: 1.75,
    font: "round",
    weight: 700,
  });
  letters(m, "K", [3.62, 4.13, 0.09], 0, {
    high: 0.5,
    font: "bold",
    color: "#f1f0ed",
    deep: 0.03,
  });
  shape(m, "slash", [3.62, 4.13, 0.125], 0, { size: 0.5, color: "#f1f0ed" });
  letters(m, "كراكيب", [5.45, 4.2, 0.09], 0, { ...red, high: 0.5, wide: 2.5 });
  letters(m, "أوتليت", [4.95, 3.76, 0.09], 0, {
    ...red,
    high: 0.28,
    wide: 1.5,
  });
  field(m, [2.85, 5], [0, 3.56], z - 0.1, hung("#8a8883", 0.6, 1.2, 0.5));
  close(m, () => {
    field(m, [3.45, 4.45], [0, 2.35], z + 0.02, metal("#8f918f"), 0.05);
    for (const y of [0.35, 1.35])
      field(m, [3.62, 4.28], [y, y + 0.75], z + 0.07, metal("#9fa19f"), 0.03);
    m.box([4.36, 1.15, z + 0.1], [0.05, 0.22, 0.06], metal("#5d5f5f"));
  });
  shopFront(m, [5.96, 0, z], 0, 1.92, {
    trade: "clothes",
    high: 3.3,
    bay: 0.96,
    doors: [],
    frame: "#2a2b2d",
    late: true,
  });
  close(m, () => {
    for (const [x, y, w, h, c] of [
      [5.35, 2.5, 0.34, 0.42, "#e9e7e0"],
      [5.8, 2.62, 0.3, 0.3, "#c9c5bb"],
      [5.42, 1.86, 0.4, 0.3, "#e9e7e0"],
      [5.9, 1.5, 0.26, 0.4, "#b7b2a7"],
    ] as const)
      poster(m, [x, y, z + 0.12], 0, {
        w,
        h,
        seed: Math.round(x * 9),
        colors: [c, "#55575b"],
      });
  });

  // Entrance of the house between two piers of slate with ivy.
  field(m, [6.94, 7.52], [0, LOW], z, SLATE, 0.32);
  field(m, [14.16, 14.46], [0, LOW], z, SLATE, 0.32);
  field(m, [7.52, 14.16], [3.88, LOW], z, paint("#e8e6e0", 0.35), 0.22);
  shopFront(m, [11.32, 0, z - 0.02], 0, 5.6, {
    trade: "lobby",
    high: 3.8,
    bay: 1.4,
    doors: [1, 2],
    frame: "#4d2f28",
    transom: 0,
    room: { tone: 0.35 },
  });
  climber(m, [7.95, 0, z + 0.2], 0, {
    wide: 1.1,
    high: 4.2,
    full: 0.55,
    green: "dark",
  });
  climber(m, [9.3, 4.4, z + 0.24], 0, {
    wide: 1.5,
    high: 0.9,
    full: 0.35,
    hangs: true,
    green: "dark",
  });
  for (const [x, s] of [
    [8.1, 1],
    [13.5, 1.15],
  ])
    potted(m, [x, 0, 0.25], {
      shape: "round",
      wide: 0.62 * s,
      high: 0.62,
      color: "#6d6f70",
      made: "stone",
      plant: "ball",
      grows: { wide: 0.95 * s, high: 0.95 * s, green: "ficus" },
    });

  // TORNADO, a salon for men: black slats, shining white letters.
  m.box([18.18, 3.22, 0], [7.44, 1.22, 0.12], paint("#141516"));
  new Faces()
    .quad(
      [14.46, 3.22, 0.07],
      [21.9, 3.22, 0.07],
      [21.9, 4.44, 0.07],
      [14.46, 4.44, 0.07],
    )
    .into(m, louvres("#1e1f21", 8, 0.11));
  const shine = {
    light: "front",
    color: "#fbffe2",
    glow: "#f6ffc9",
    strong: 0.95,
  } as const;
  letters(m, "TORNADO", [15.73, 4.04, 0.08], 0, {
    ...shine,
    high: 0.34,
    wide: 2.2,
    font: "heavy",
    italic: true,
    deep: 0.04,
  });
  letters(m, "TORNADO", [18.16, 3.95, 0.08], 0, {
    ...shine,
    high: 0.23,
    wide: 1.2,
    font: "heavy",
    italic: true,
    deep: 0.03,
  });
  letters(m, "تورنيدو", [20.5, 4.02, 0.08], 0, {
    ...shine,
    high: 0.42,
    wide: 2.1,
    deep: 0.04,
  });
  close(m, () => {
    // Two sprays of laurel round the badge and five stars below it.
    for (let i = 0; i < 9; i++)
      for (const e of [-1, 1]) {
        const a = 0.35 + (i / 8) * 2.1;
        shape(
          m,
          "leaf",
          [18.16 + e * Math.sin(a) * 0.82, 3.88 - Math.cos(a) * 0.4, 0.085],
          e * (a - 1.2),
          {
            size: 0.17,
            color: "#fbffe2",
            light: "front",
          },
        );
      }
    for (let i = -2; i <= 2; i++)
      shape(m, "star", [18.16 + i * 0.13, 3.7, 0.085], 0, {
        size: 0.09,
        color: "#fbffe2",
      });
    for (const [x, w, words] of [
      [15.72, 1.5, "GENTS SALON L.L.C"],
      [20.35, 1.7, "جنتس صالون ش.ذ.م.م"],
    ] as const)
      letters(m, words, [x, 3.6, 0.085], 0, {
        high: 0.12,
        wide: w,
        font: "bold",
        color: "#f4f3ee",
        ground: "#060606",
        field: 0.06,
      });
  });
  shopFront(m, [15.92, 0, z], 0, 2.84, {
    trade: "empty",
    high: 3.15,
    bay: 1.42,
    doors: [],
    frame: "#9aa0a0",
    room: { bright: 0.35 },
  });
  // Frosted film behind its glass.
  new Faces()
    .quad(
      [14.56, 0.1, z + 0.09],
      [17.3, 0.1, z + 0.09],
      [17.3, 3.05, z + 0.09],
      [14.56, 3.05, z + 0.09],
    )
    .into(m, metal("#a9b9b6", 0.18));
  shopFront(m, [19.4, 0, z], 0, 4.1, {
    trade: "salon",
    high: 3.15,
    bay: 1.36,
    doors: [0],
    frame: "#1b1c1e",
  });
  close(m, () => {
    field(m, [21.22, 21.52], [1.25, 2.85], z + 0.14, paint("#111213"), 0.05);
    for (const y of [2.6, 2.07, 1.54])
      letters(m, "T", [21.37, y, z + 0.195], 0, {
        high: 0.36,
        font: "heavy",
        color: "#ff9a2e",
        light: "front",
      });
    // The barber's pole: white with bent bands in red and blue.
    const pole = [21.78, 1.9, 0.02] as const;
    for (let i = 0; i < 9; i++)
      m.box(
        [pole[0], pole[1] + i * 0.1, pole[2]],
        [0.13, 0.1, 0.13],
        paint(["#efeeea", "#2c4b9a", "#efeeea", "#c2282b"][i % 4], 0.5),
        0.78,
      );
    for (const y of [pole[1] - 0.09, pole[1] + 0.9])
      m.box([pole[0], y, pole[2]], [0.18, 0.09, 0.18], metal("#c9cbcb"), 0.78);
  });

  // Carry Cart MARKET: green ribs in a thin white frame.
  const [a, b] = [21.98, 31.58];
  field(m, [a, b], [3.18, 4.44], 0, paint("#3f6e4e"), 0.1);
  ribbed(m, [a + 0.04, b - 0.04], [3.2, 4.42], 0.115, "#639b72");
  for (const y of [3.15, 4.41])
    m.box(
      [(a + b) / 2, y, 0.08],
      [b - a + 0.06, 0.05, 0.12],
      paint("#e9ebe6", 0.2),
    );
  for (const x of [a, b])
    m.box([x, 3.15, 0.08], [0.05, 1.31, 0.12], paint("#e9ebe6", 0.2));
  letters(m, "Carry Cart", [25.45, 3.86, 0.125], 0, {
    high: 0.62,
    wide: 4.05,
    font: "round",
    weight: 600,
    deep: 0.07,
    color: "#e9d6a4",
    side: "#b79d62",
    light: "back",
    glow: "#ffe9b0",
  });
  letters(m, "MARKET", [28.9, 3.74, 0.125], 0, {
    high: 0.46,
    wide: 2.35,
    font: "bold",
    deep: 0.06,
    color: "#f3f4f0",
    light: "back",
    glow: "#ffffff",
  });
  for (const x of [23.72, 25.7])
    shape(m, "chevron", [x, 3.86, 0.2], Math.PI, {
      size: 0.24,
      color: "#4c5a4c",
      free: true,
    });
  field(m, [a, 23.1], [0, 3.15], z, paint("#9a9c98", 0.1), 0.26);
  rows(
    m,
    [22.55, 2.3, z + 0.27],
    0,
    [1, 0.8],
    [
      {
        words: "“Your",
        high: 0.14,
        color: "#e9d6a4",
        font: "slab",
        align: "left",
      },
      {
        words: "Basket,",
        high: 0.14,
        color: "#e9d6a4",
        font: "slab",
        align: "left",
      },
      {
        words: "Our Joy.”",
        high: 0.14,
        color: "#e9d6a4",
        font: "slab",
        align: "left",
      },
    ],
  );
  close(m, () =>
    m.box([22.3, 0.5, 0.05], [0.55, 1.15, 0.3], paint("#a7aaa8", 0.05)),
  );
  shopFront(m, [27.32, 0, z], 0, 8.4, {
    trade: "supermarket",
    high: 3.12,
    bay: 1.68,
    doors: [2],
    open: [2],
    frame: "#2a2c2b",
    transom: 0,
    // Shelves up to the glass in warm light, no posters.
    room: {
      bright: 1.35,
      tone: 0.4,
      window: "none",
      wood: "#c9b48c",
      goods: "#c98a3a",
      cell: [0.09, 0.26],
    },
  });
  hedges(m);
  // A white counter at the corner towards the tea kiosk.
  m.box([-1.7, 0, 0.9], [2.7, 1.12, 1.1], paint("#eceae5", 0.15));

  // Grey ribs up to the restaurant at the corner.
  field(m, [31.6, 33.35], [0, LOW], z, paint("#3c3e42"), 0.3);
  ribbed(m, [31.62, 33.33], [0, LOW - 0.02], -0.035, "#5b5e63", 0.16);
  badge(m, 32.6, 3.15, -0.02, 0.52);
  restaurant(m, [33.37, l], 0);
}

/** The brown band round the house, its glass rail and the walls below it. */
export function centralShops(m: Street, near: (p: Point) => Point) {
  const ring = RING_A.map(near);
  const brown = hung(BROWN, 1.2, 12, 0.9);
  const f = new Faces();
  const g = new Faces();
  // At the corner the band towards Al Sayorah Street ends with a face of its own;
  // over the restaurant it begins a step behind that.
  const cut = near([-422.13, 911.66]);
  const edge = [...ring.slice(0, 4), cut, ring[4]];
  edge.forEach((a, k) => {
    const b = edge[(k + 1) % edge.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // Towards Al Marsa Street and over the restaurant the band is closed up to
    // the height of the glass; at the side street the glass begins at the bay.
    const closed = k > 3 ? l : k === 0 ? 8.5 : 0;
    const to = (d: number): Point => [
      a[0] + ((b[0] - a[0]) * d) / l,
      a[1] + ((b[1] - a[1]) * d) / l,
    ];
    if (closed) f.band([a, to(closed)], LOW, TOP);
    if (closed < l) {
      f.band([to(closed), b], LOW, HIGH);
      clearRail(m, g, [to(closed), b], [0], [HIGH, TOP - 0.04]);
    }
  });
  f.into(m, brown);
  g.into(m, paint("#c6cacb", 0.08));
  m.plate({ y: FOOT, p: edge }, paint("#a9a196"));
  // The walls stand back below the band, just behind the shops.
  m.solid(grow(ring, -0.38), -0.5, LOW, paint("#8b8781"), paint("#5a5552"));
  m.plate({ y: LOW + 0.005, p: ring }, paint("#4a4744"));
  const [, , w, s, t] = ring;
  before(m, w, s, (l) => sayorah(m, l));
  before(m, s, t, (l) => {
    restaurant(m, [0, l], 1);
    terrace(m, l);
    // Blade of wire mesh with the name in orange and green.
    m.at(9.7, 0, 0, 0, () => {
      close(m, () => {
        for (let i = 0; i <= 8; i++)
          m.box(
            [0, 3.5, 0.3 + i * 0.17],
            [0.012, 1.05, 0.012],
            paint("#2a2b2d"),
          );
        for (let i = 0; i <= 5; i++)
          m.box(
            [0, 3.5 + i * 0.21, 0.98],
            [0.012, 0.012, 1.4],
            paint("#2a2b2d"),
          );
      });
      for (const e of [-1, 1]) {
        letters(
          m,
          "Grill&",
          [e * 0.02, 3.92, 0.98 + e * 0.38],
          (e * Math.PI) / 2,
          {
            high: 0.27,
            font: "script",
            weight: 700,
            color: "#ff8a2a",
            light: "neon",
            free: true,
          },
        );
        letters(
          m,
          "Chill",
          [e * 0.02, 4.08, 0.98 - e * 0.38],
          (e * Math.PI) / 2,
          {
            high: 0.27,
            font: "script",
            weight: 700,
            color: "#4fe05a",
            light: "neon",
            free: true,
          },
        );
      }
    });
  });
}
