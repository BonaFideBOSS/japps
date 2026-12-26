// Souk Al Bahar on the fountain lake: a sand-coloured market with arcades, white
// towers and a round portal, on quays between two basins.
import { paved, stone } from "./coat";
import type { Point } from "./kit";
import {
  flat,
  GLOW,
  PANES,
  type Plane,
  pergola,
  pierced,
  placedRich,
  plane,
  row,
  SAND,
  SLABS,
  slab,
  TRIM,
  thread,
  YELLOW,
} from "./lake-kit";
import { canal, paving, roofs } from "./lake-souk-court";
import {
  colonnade,
  gate,
  type Part,
  portal,
  SQUARE_TOP,
  signed,
  upper,
} from "./lake-souk-fronts";
import {
  archBoard,
  BACK,
  BLOOM,
  CARVED,
  DECK,
  E,
  FLOOR,
  HEDGE,
  MOSAIC,
  N,
  QUAY,
  ROOF,
  S,
  S2,
  SE,
  STRIPES,
  SW,
  timberRail,
  W,
} from "./lake-souk-kit";
import type { Street } from "./street-kit";
import { type LetterLook, letters } from "./street-signs";

/** The whole market with its quay. */
export const SOUK_AT: Point = [226, 262];
export function soukAlBahar() {
  return placedRich(SOUK_AT, 170, (m) => {
    const ne = plane(E, N);
    const nw = plane(N, W);
    const we = plane(W, SW);
    const so = plane(S, S2);
    const se = plane(S2, SE);
    const ea = plane(SE, E);
    // Quay along the water, its wall down into the lake.
    m.solid(QUAY_RING, -1.5, QUAY, stone("#b5ab9c", 0.25), PAVING);

    // Towards the bridge.
    signed(m, ne, [4, 16.6]);
    portal(m, ne, 23);
    signed(m, ne, [29.4, 42]);
    const shops: Point = [42, 60];
    pierced(
      m,
      ne,
      [...shops, FLOOR, DECK],
      row(...shops, 4, {
        y: FLOOR,
        w: 3.5,
        h: 4,
        top: "pointed",
        deep: 0.7,
        back: GLOW,
      }),
      SAND,
      { d: -2.2, steps: 4, solid: true },
    );
    slab(m, ne, [...shops, 0, FLOOR, -BACK, -0.4], SAND);
    slab(m, ne, [...shops, DECK - 0.3, DECK, -BACK, -1.9], TRIM);
    slab(m, ne, [...shops, DECK - 1.5, DECK - 0.4, -2.2, -2.13], CARVED);
    timberRail(m, [ne.at(42, FLOOR, -0.6), ne.at(60, FLOOR, -0.6)]);
    thread(m, ne.at(42, DECK, -1.85), ne.at(60, DECK, -1.85));
    colonnade(m, ne, [60, ne.l], 3);
    upper(
      m,
      ne,
      2,
      [
        { to: 8, kind: "tower", top: 24.6 },
        { to: 16, kind: "plain" },
        { to: 30, kind: "oriel", top: 23 },
        { to: 34, kind: "plain" },
        { to: 40.4, kind: "tower", top: 24.6 },
        { to: 48, kind: "plain" },
        { to: 54, kind: "tower", top: 23.4 },
        { to: 60, kind: "plain", top: 22.6 },
        { to: ne.l - BACK, kind: "arches", top: 18.9 },
      ],
      -BACK,
    );

    // Towards the lake.
    colonnade(m, nw, [0, 34], 8);
    gate(m, nw, 44.5);
    colonnade(m, nw, [55, nw.l], 8);
    upper(
      m,
      nw,
      BACK,
      [
        { to: 13, kind: "arches", top: 18.9 },
        { to: 21, kind: "plain" },
        { to: 27, kind: "tower", top: 24.2 },
        { to: 36, kind: "oriel" },
        { to: 37.6, kind: "plain", top: 22.8 },
        { to: 51.4, kind: "plain", top: 22.8, low: 18.4 },
        { to: 53, kind: "plain", top: 22.8 },
        { to: 59, kind: "tower", top: 24.6 },
        { to: 68, kind: "plain" },
        { to: 75, kind: "oriel" },
        { to: nw.l - BACK, kind: "arches", top: 20 },
      ],
      -BACK,
    );

    // Towards the Palace: half of it arcade, then planters and the back stairs.
    colonnade(m, we, [0, 34], 8);
    upper(
      m,
      we,
      BACK,
      [
        { to: 13, kind: "arches", top: 20 },
        { to: 22, kind: "plain" },
        { to: 28, kind: "tower", top: 24.2 },
        { to: 40, kind: "oriel" },
        { to: 52, kind: "plain" },
        { to: 58, kind: "tower", top: 23.8 },
        { to: we.l, kind: "arches", top: 20.6 },
      ],
      -BACK,
    );
    pierced(
      m,
      we,
      [34, we.l, 0, DECK],
      [
        { u: 55, y: 4.6, w: 4.4, h: 4, back: PANES, deep: 1.6 },
        ...row(35, 50, 4, {
          y: 4.4,
          w: 1.8,
          h: 3,
          top: "pointed",
          back: PANES,
        }),
        ...row(60, 71, 2, {
          y: 4.4,
          w: 1.8,
          h: 3,
          top: "pointed",
          back: PANES,
        }),
      ],
      SAND,
      { d: -BACK + 1.5, solid: true },
    );
    flat(
      m,
      [
        we.at(34, DECK, -BACK + 1.5),
        we.at(we.l, DECK, -BACK + 1.5),
        we.at(we.l, DECK, -BACK - 0.5),
        we.at(34, DECK, -BACK - 0.5),
      ],
      SLABS,
    );
    for (const u of [52.2, 57.8])
      slab(
        m,
        we,
        [u - 0.5, u + 0.5, 4.5, 8.8, -BACK + 1.5, -BACK + 1.58],
        STRIPES,
      );
    for (let k = 0; k < 12; k++)
      slab(
        m,
        we,
        [
          50.4,
          59.6,
          1,
          4.5 - k * 0.19,
          -BACK + 1.6 + k * 0.36,
          -BACK + 1.96 + k * 0.36,
        ],
        MOSAIC,
      );
    slab(m, we, [50.4, 59.6, 1, 4.52, -BACK + 1.4, -BACK + 1.7], YELLOW);
    for (const [a, b] of [
      [36, 49.8],
      [60.2, we.l],
    ]) {
      slab(m, we, [a, b, 0, 3.4, -BACK + 1.4, 0.4], SAND);
      slab(m, we, [a, b, 3.4, 3.56, -BACK + 1.4, 0.5], TRIM);
      slab(m, we, [a + 0.15, b - 0.15, 3.5, 4.5, -1.6, 0.2], HEDGE);
      m.fine = true;
      for (let u = a + 0.4; u < b; u += 1.3)
        slab(
          m,
          we,
          [u, u + 0.7, 3.7 + ((u * 7) % 5) * 0.1, 4.6, -0.6, 0.3],
          BLOOM,
        );
      m.fine = false;
    }

    // The two quiet sides towards Old Town and the restaurants.
    const quiet = (f: Plane, parts: Part[], arched: number) => {
      pierced(
        m,
        f,
        [0, f.l, 0, DECK],
        row(1, f.l - 1, arched, {
          y: 3.4,
          w: 2.6,
          h: 4.6,
          top: "pointed",
          back: PANES,
          deep: 0.5,
        }),
        SAND,
        { solid: false },
      );
      slab(m, f, [0, f.l, DECK - 0.2, DECK + 0.1, -0.4, 0.2], TRIM);
      upper(m, f, 0, parts, 0);
    };
    quiet(
      so,
      [
        { to: 16, kind: "arches", top: 21 },
        { to: 25, kind: "oriel" },
        { to: 31, kind: "tower", top: 24.4 },
        { to: 45, kind: "plain" },
        { to: 53, kind: "oriel" },
        { to: 59, kind: "tower", top: 23.8 },
        { to: 73, kind: "plain" },
        { to: 80, kind: "oriel" },
        { to: 90, kind: "arches" },
        { to: so.l, kind: "plain" },
      ],
      15,
    );
    quiet(
      se,
      [
        { to: 9, kind: "plain" },
        { to: 15, kind: "tower", top: 24 },
        { to: se.l, kind: "plain" },
      ],
      4,
    );
    quiet(
      ea,
      [
        { to: 8, kind: "oriel" },
        { to: ea.l, kind: "arches" },
      ],
      4,
    );
    // The corner by the raised canal, and the ends where the house steps back.
    quiet(plane(SW, S), [{ to: 17, kind: "arches", top: 20.6 }], 2);
    slab(m, we, [we.l - 0.3, we.l, 0, 20.5, -BACK, 0], SAND);
    slab(m, ne, [0, 2, 0, ROOF - 0.15, -BACK, -0.2], SAND);
    canal(m);
    // Lower walls that close the ring where the upper house steps back.
    flat(
      m,
      [
        ne.at(0, DECK + 0.1, 0),
        ne.at(4, DECK + 0.1, 0),
        ne.at(4, DECK + 0.1, -BACK),
        ne.at(0, DECK + 0.1, -BACK),
      ],
      SLABS,
    );
    slab(m, ne, [0, 4, 0, DECK, -BACK, -0.2], SAND);

    // The square between the bridge and the portal, one step above the quay.
    m.solid(SQUARE, 0, SQUARE_TOP, SAND, SLABS);
    slab(
      m,
      plane([300.4, 241.4], [293.2, 245.4]),
      [0, 8.2, 0, 2.36, -0.9, 0.45],
      YELLOW,
    );
    // Tables under a pergola on the side of the Address.
    m.solid(
      [
        ea.at(0, 0, 0),
        ea.at(ea.l - 3, 0, 0),
        ea.at(ea.l - 3, 0, 7),
        ea.at(0, 0, 7),
      ].map(([x, , z]): Point => [x, z]),
      0,
      2.4,
      SAND,
      SLABS,
    );
    pergola(m, ea, [2, ea.l - 5, 2.4, 5.6, 0.2, 6]);
    timberRail(m, [
      ea.at(0, 2.4, 0.3),
      ea.at(0, 2.4, 6.8),
      ea.at(ea.l - 3, 2.4, 6.8),
    ]);
    roofs(m);
    paving(m);
    words(m);
  });
}

/** Names on the fronts, never above a roof. */
function words(m: Street) {
  const ne = plane(E, N);
  const nw = plane(N, W);
  const we = plane(W, SW);
  const dark: LetterLook = {
    color: "#4a4440",
    light: "back",
    glow: "#cfe2ff",
    deep: 0.12,
  };
  const line = (text: string, u: number, y: number, look: LetterLook) =>
    letters(m, text, ne.at(u, y, -0.49), ne.turn, { ...dark, ...look });
  line("DUBAI MALL", 10.3, 8.35, { high: 0.72, wide: 6.4 });
  line("SOUK AL BAHAR", 10.3, 7.55, { high: 0.42, wide: 5 });
  line("دبي مول", 35.7, 8.35, { high: 0.95, weight: 600 });
  line("سوق البحار", 35.7, 7.45, { high: 0.62, weight: 600 });
  // Boards in the heads of single arches.
  const pitch = 34 / 8;
  const right = (nw.l - 55) / 8;
  const north = (ne.l - 60) / 3;
  const maroon = "#5a1f2a";
  const spring = FLOOR + 3;
  const icarus = {
    words: "ICARUS",
    ground: "#26282a",
    look: { high: 0.34, space: 0.1 },
  };
  const boards: [Plane, number, Parameters<typeof archBoard>[4]][] = [
    [ne, 60 + north * 1.5, icarus],
    [nw, pitch * 0.5, icarus],
    [
      nw,
      pitch * 7.5,
      { words: "jovee", ground: maroon, look: { font: "script", high: 0.5 } },
    ],
    [nw, 55 + right * 0.5, { words: "جوڤي", ground: "#5d5f61", look: {} }],
    [
      nw,
      55 + right * 1.5,
      {
        words: "maison de Curry",
        ground: "#3a2620",
        look: { font: "script", high: 0.32 },
      },
    ],
    [
      we,
      pitch * 7.5,
      { words: "THE TAP HOUSE", ground: "#4a2d1f", look: { high: 0.26 } },
    ],
  ];
  for (const [f, u, board] of boards)
    archBoard(m, f, [u, spring + 0.3, -0.2], 1.62, board);
  // Brown letters on the wall over both terraces of the lake front.
  for (const [text, u] of [
    ["SOUK AL BAHAR", 27.5],
    ["سوق البحار", 63],
  ] as [string, number][])
    letters(m, text, nw.at(u, 13.4, -BACK + 0.03), nw.turn, {
      high: 0.9,
      color: "#5a3a2a",
      light: "back",
      glow: "#ffe0a8",
      deep: 0.08,
    });
}

const PAVING = paved("#a8968a", 1.6, 0.8, 0.5);
/** Edge of the quay: along the shore, then back along the house. */
const QUAY_RING: Point[] = [
  [174.3, 319.3],
  [142.6, 248.2],
  [151, 242.8],
  [229.8, 197.7],
  [265.7, 217.9],
  [270.4, 220.4],
  [264, 229],
  [229.9, 207.4],
  [154.6, 248.6],
  [182.8, 314],
  [181.9, 322.6],
];

/** The square before the portal lies between the quay and the terrace. */
const SQUARE: Point[] = [
  [265.7, 217.9],
  [281.9, 226.4],
  [286, 228.4],
  [290.2, 231],
  [296.8, 236.4],
  [300.4, 241.4],
  [293.2, 245.4],
  [291, 242],
  [262.5, 225.4],
];
