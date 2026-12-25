// The two hotels at the arm of Ibn Battuta Mall: Avani, a cream slab with brown
// framed glass, and Premier Inn, white tiles with small dark windows. After
// pictures from the street of 2019 and 2023. Plan metres as in the mall itself.

import {
  DEEP,
  entrance,
  Front,
  hall,
  type Land,
  machines,
  PALE_ROOF,
  rect,
  shopGlass,
  WHITE,
  words,
} from "./big-west-kit";
import { type Finish, facade, lamp, paint, weave } from "./coat";
import type { Street } from "./street-core";

const CREAM = paint("#d6c6a4", 0.14);
const FRAME = paint("#8a4b34", 0.1);
const BLUE = facade("#c9b48c", "#3f6284", {
  pane: 2.2,
  storey: 3.35,
  band: 0.16,
  pier: 0.05,
  depth: 0.05,
});
const SHADE = paint("#4d4a45", 0.05);
const SCREEN = weave("#dccdae", "#8d8068", 1.4, 0.1);

/** Eighteen storeys of rooms on a deck behind pierced screens. */
export function avani(m: Street, land: Land) {
  const [x0, z0, x1, z1, top] = [44, -119.4, 67, -77, 66];
  hall(m, rect(x0, z0, x1, z1), top, CREAM, { roof: PALE_ROOF });
  // Upright fins split the narrow sides into two.
  for (const [a, b, n] of [
    [[x0, z0], [x0, z1], -1],
    [[x1, z1], [x1, z0], 1],
  ] as const) {
    const f = new Front(m, [...a], [...b]);
    const [s0, s1] = [6.6, f.long - 6.6];
    f.block(FRAME, s0, s1, 15, 60.6, 0.35);
    f.windows(BLUE, s0 + 0.6, s1 - 0.6, 15.6, 60, 0.38);
    const w = (s1 - s0) / 5;
    for (let i = 1; i < 5; i++)
      f.block(FRAME, s0 + i * w - 0.35, s0 + i * w + 0.35, 15.6, 60, 0.75, 0.3);
    const look = { color: "#4a4038", light: "front", glow: "#ffe2b0" } as const;
    words(m, f, "AVANI  أفاني", f.long / 2, 62.8, { ...look, high: 1.7 }, 0.2);
    if (n < 0)
      words(m, f, "AVANI  أفاني", 5, 12.4, { ...look, high: 0.8 }, 0.2);
    f.done();
  }
  for (const [a, b] of [
    [
      [x1, z0],
      [x0, z0],
    ],
    [
      [x0, z1],
      [x1, z1],
    ],
  ] as const) {
    const f = new Front(m, [...a], [...b]);
    f.flat(SHADE, 2.6, 4.4, 14, 64, 0.03);
    f.flat(SHADE, f.long - 4.4, f.long - 2.6, 14, 64, 0.03);
    f.windows(BLUE, 5.6, f.long - 5.6, 14, 63, 0.06);
    f.done();
  }
  m.box([55, top, -98], [7, 3.4, 12], CREAM);
  // The deck: three storeys, the parapets are screens of pierced panels.
  const deck = rect(37, -111, 98, -73.4);
  hall(m, deck, 11.4, CREAM, { roof: PALE_ROOF, foot: DEEP });
  const [f, g, h] = [
    new Front(m, [37, -111], [37, -73.4]),
    new Front(m, [37, -73.4], [98, -73.4]),
    new Front(m, [98, -73.4], [98, -111]),
  ];
  const open = paint("#2b2a28", 0.4);
  for (const q of [f, g, h]) {
    for (const y of [4.1, 7.7])
      q.block(SCREEN, 5, q.long - 0.4, y + 1.2, y + 3.2, 0.12).flat(
        open,
        5,
        q.long - 0.4,
        y - 0.1,
        y + 1.2,
        0.03,
      );
    q.windows(shopGlass(), 6, q.long - 1, land.y(37, -90) + 0.1, 3.4, 0.05);
    q.done();
  }
  machines(m, [70, -108, 96, -78], 10.5, 61, 0.7);
  const drive = new Front(m, [67, -119.4], [44, -119.4]);
  entrance(drive, 6, 17, land.y(55, -121), 3.9, { d: 0.1 });
  drive.block(CREAM, 4, 19, 4.6, 5.2, 7);
  drive.done();
}

const TILES = paint("#e8ebee", 0.12);
const NAVY = paint("#1d2338", 0.3);
const SPOTS = facade("#e6e9ec", "#20242b", {
  pane: 2.9,
  storey: 3.2,
  band: 0.52,
  pier: 0.58,
  depth: 0.12,
});
const BANDS = facade("#e6e9ec", "#1f242c", {
  pane: 6.8,
  storey: 3.2,
  band: 0.4,
  pier: 0.22,
  depth: 0.15,
});

/** Two wings round a low house, all in white tiles under a floating roof. */
export function premierInn(m: Street) {
  const top = 57;
  const crown = (x0: number, z0: number, x1: number, z1: number, y: number) => {
    m.solid(
      rect(x0 + 1.4, z0 + 1.4, x1 - 1.4, z1 - 1.4),
      y - 1,
      y + 2.4,
      NAVY,
      PALE_ROOF,
    );
    m.solid(
      rect(x0 - 1.6, z0 - 1.6, x1 + 1.6, z1 + 1.6),
      y + 2.4,
      y + 3.1,
      WHITE,
      PALE_ROOF,
    );
    for (let x = x0 + 0.4; x <= x1; x += 4.9)
      for (const z of [z0 + 0.4, z1 - 0.4])
        m.box([x, y, z], [0.7, 2.4, 0.7], WHITE);
  };
  const wing = (
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    h: number,
    look: Finish,
  ) => {
    m.solid(rect(x0, z0, x1, z1), DEEP, h, TILES, PALE_ROOF);
    crown(x0, z0, x1, z1, h);
    for (const [a, b] of [
      [
        [x0, z0],
        [x0, z1],
      ],
      [
        [x1, z1],
        [x1, z0],
      ],
      [
        [x0, z1],
        [x1, z1],
      ],
      [
        [x1, z0],
        [x0, z0],
      ],
    ] as const) {
      const f = new Front(m, [...a], [...b]);
      if (f.long > 21) f.windows(look, 1.2, f.long - 1.2, 16, h - 6, 0.04);
      f.done();
    }
  };
  wing(157.6, -134.6, 177.6, -70.4, top, SPOTS);
  wing(177.6, -93, 201.8, -70.4, top - 2.6, SPOTS);
  wing(207, -118.2, 229.4, -77.8, top - 1, BANDS);
  // End wall on the street: navy glass at both edges, the sign below the roof.
  const end = new Front(m, [177.6, -134.6], [157.6, -134.6]);
  end.flat(NAVY, 0.1, 2.6, 12, top - 0.2, 0.05);
  end.flat(NAVY, end.long - 2.6, end.long - 0.1, 12, top - 0.2, 0.05);
  end.block(NAVY, 4.4, 15.6, top - 13, top - 5.4, 0.25);
  words(
    m,
    end,
    "Premier Inn",
    9.4,
    top - 11,
    { high: 1.15, color: "#f2f2f4", light: "front" },
    0.32,
  );
  words(
    m,
    end,
    "بريمير إن",
    10,
    top - 2.8,
    { high: 1.9, color: "#1d2338", light: "back" },
    0.12,
  );
  end.flat(MOON, 12.6, 14.4, top - 8.6, top - 6.8, 0.33);
  end.done();
  const side = new Front(m, [177.6, -93], [177.6, -134.6]);
  side.flat(NAVY, side.long - 4.2, side.long - 0.2, 12, top - 0.2, 0.06);
  words(
    m,
    side,
    "Premier Inn",
    side.long - 2.2,
    30,
    { high: 1.7, color: "#f2f2f4", light: "front", up: -1 },
    0.1,
  );
  side.done();
  const west = new Front(m, [157.6, -134.6], [157.6, -70.4]);
  west.flat(NAVY, 0.2, 4.2, 12, top - 0.2, 0.06);
  words(
    m,
    west,
    "Premier Inn",
    2.2,
    30,
    { high: 1.7, color: "#f2f2f4", light: "front", up: -1 },
    0.1,
  );
  west.done();
  // The low house in the corner: white bands between dark glass.
  hall(m, rect(177.6, -131, 204, -93), 15.4, TILES, { roof: PALE_ROOF });
  const low = new Front(m, [204, -131], [177.6, -131]);
  const pane = shopGlass("#dfe3e6", "#1f242c", 6.4);
  low.windows(pane, 1.4, low.long - 1.4, 1, 5.2, 0.06);
  low.flat(NAVY, 4, low.long - 3, 7.4, 11.2, 0.06);
  low.windows(pane, 1.4, low.long - 1.4, 12.2, 14.2, 0.06);
  words(
    m,
    low,
    "Premier Inn",
    low.long / 2,
    9.2,
    { high: 0.95, color: "#f2f2f4", light: "front" },
    0.14,
  );
  low.done();
  const flank = new Front(m, [204, -93], [204, -131]);
  for (const y of [1, 5.6, 9, 12.2])
    flank.windows(pane, 1.4, flank.long - 1.4, y, y + 2.4, 0.06);
  flank.done();
  machines(m, [180, -128, 202, -98], 14.5, 71, 0.6);
}
const MOON = lamp("#e9c64c", 0.7);
