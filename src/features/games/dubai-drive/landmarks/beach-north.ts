// The northern houses of The Beach, one by one: Buffalo Wild Wings in grey stone,
// Aprons & Hammers behind timber slats, Bombay Bungalow below roofs like blades,
// Chipotle under sloping eaves, the shops of the covered lane, the louvred box of
// Morelli's, Shake Shack behind upright fins. Outlines are mapped; fronts, heights and
// names follow walks past them by day and by night. Backs that no picture shows are
// plain.

import {
  darkRoof,
  glass,
  lit,
  relief,
  roof,
  shell,
  stoneWall,
} from "./beach-fronts";
import {
  bank,
  bed,
  deckBoards,
  graphite,
  greyBoards,
  ink,
  oak,
  slats,
  steel,
  stepsOf,
  strip,
  terraceOf,
  umber,
} from "./beach-kit";
import { between, green, lane, morellis, shake } from "./beach-lanes";
import { lamp, louvres, paint, paved } from "./coat";
import { field, Stage, spread } from "./jbr-stage";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { planter, potted } from "./street-green";
import { bulbs, near, parasol, terrace } from "./street-kit";
import {
  blade,
  board,
  letters,
  namedParasol,
  picture,
  shape,
} from "./street-signs";

const MIDDLE: Point = [-735, 70];

/** Grey stone block with two tall panes, a wing with ribbon glass beside it. */
function wings(s: Stage) {
  const { m } = s;
  const [A, B, C, D, E, F, G]: Point[] = [
    [-650.3, -1.4],
    [-666.7, -13],
    [-671, -7.3],
    [-695.9, 7.9],
    [-677.2, 23.4],
    [-666.4, 11],
    [-663.6, 13.3],
  ];
  const wall = stoneWall("#9c9a95", 1.3, 1.3);
  shell(s, [A, B, C, D, E, F, G], 7.4, wall);
  const portal = (x0: number) => {
    // Thick frame with bolts round a pane over both floors.
    m.box([x0 + 1.9, 0, 0.45], [3.8, 9.2, 0.9], wall);
    m.box([x0 + 11, 0, 0.45], [4, 9.2, 0.9], wall);
    m.box([x0 + 6.4, 7.3, 0.45], [5.4, 1.9, 0.9], wall);
    panel(m, x0 + 3.8, x0 + 9, 0.1, 7.3, 0.2, paint("#5a2f22", 0.75));
    for (const x of [3.8, 5.1, 6.4, 7.7, 9])
      m.box([x0 + x, 0.1, 0.26], [0.08, 7.2, 0.08], ink);
    for (const y of [2.6, 5])
      m.box([x0 + 6.4, y, 0.26], [5.2, 0.08, 0.08], ink);
    m.box([x0 + 4.3, 7.85, 0.95], [0.02, 0.02, 0.02], ink);
    shape(m, "disc", [x0 + 4.4, 8.25, 0.93], 0, {
      size: 1.15,
      color: "#f4cf1c",
    });
    lit(m, "BUFFALO", [x0 + 7, 8.5, 0.93], 0.5, { font: "heavy" });
    lit(m, "WILD WINGS", [x0 + 7, 7.92, 0.93], 0.42, { font: "heavy" });
  };
  s.on(A, B, (l) => {
    portal(0);
    panel(m, 13.4, l - 0.3, 4.6, 7, 0.05, paint("#30383c", 0.7));
    for (const x of spread(13.4, l - 0.3, 5))
      m.box([x, 4.6, 0.1], [0.07, 2.4, 0.07], ink);
    glass(m, [14, 18.4], 3, { bay: 1.45, doors: [1], seed: 3 });
    shape(m, "disc", [16.2, 3.75, 0.16], 0, { size: 0.7, color: "#f4cf1c" });
    roof(m, [13, l + 2.4], [-3, 3], 7.5, { thick: 0.26 });
  });
  s.on(G, A, (l) => {
    m.at(l - 13, 0, 0, 0, () => portal(0));
    slats(m, [0.4, l - 13.2], [0.4, 7.2], {
      look: graphite,
      step: 0.3,
      high: 0.2,
    });
  });
  s.on(C, D, (l) => {
    // To the lane of the sea: doors below, ribbon glass above, two thin roofs.
    glass(m, [1.2, 13], 3.2, { doors: [2, 5], open: [2], seed: 5 });
    glass(m, [15, l - 1], 3.2, { trade: "cafe", doors: [3], seed: 8 });
    panel(m, 0.6, l - 0.6, 4.7, 7, 0.05, paint("#39434a", 0.75));
    for (const x of spread(0.6, l - 0.6, 15))
      m.box([x, 4.7, 0.1], [0.07, 2.3, 0.07], ink);
    roof(m, [-0.6, l + 0.8], [0, 3.4], 3.75, { thick: 0.24, under: oak });
    roof(m, [-0.6, l + 1.4], [-2, 2.8], 7.5, { thick: 0.26 });
    for (const x of spread(1, l - 1, 6))
      m.box([x, 0, 3], [0.14, 3.75, 0.14], ink);
    lit(m, "BUFFALO WILD WINGS", [7, 4.25, 0.12], 0.32, { font: "heavy" });
    terrace(m, field(14.6, l - 0.6, 3.6, 7.2), {
      seed: 91,
      sets: [
        {
          seats: 4,
          chair: { kind: "wood", color: "#4a3528", pad: "#b8ab98" },
          table: { shape: "square", size: 0.8, color: "#5b4030", laid: 3 },
        },
      ],
      parasol: { wide: 3, color: "#6d1822", closed: true, foot: "plate" },
      shaded: 0.7,
    });
    for (const x of spread(15.6, l - 1.6, 4))
      planter(m, [x, 0, 7.8], 0, {
        long: 3,
        deep: 0.7,
        high: 0.5,
        color: "#b9b4a9",
        made: "stone",
        hedge: 0.6,
        green: "ficus",
      });
  });
  s.on(D, E, (l) => {
    glass(m, [2, l - 3], 3.2, { trade: "cafe", doors: [3], seed: 14 });
    lit(m, "LEOPOLD'S OF LONDON", [l / 2, 4, 0.1], 0.42, { font: "roman" });
    slats(m, [2, l - 2], [4.8, 7.2], { look: graphite, step: 0.3, high: 0.2 });
  });
  s.on(E, F, (l) => {
    m.box([l / 2, 0, 0.06], [2.2, 2.6, 0.1], graphite);
  });
}

/** Two storeys: glass below, closed to the sea by timber slats above. */
function aprons(s: Stage) {
  const { m } = s;
  const [N, W, S, E]: Point[] = [
    [-708.2, 9.6],
    [-725.5, 29.2],
    [-707.4, 44.6],
    [-690.1, 24.4],
  ];
  const T = 0.85;
  shell(s, [N, W, S, E], 9, stoneWall("#a9a298"), { rim: 0 });
  terraceOf(
    s,
    [120, 163.5],
    6.3,
    [
      [-725.9, 28.4],
      [-708, 9],
      [-699, -1],
      [-694, 8.6],
      [-690, 0],
    ],
    T,
  );
  stepsOf(s, [129, 148], 6.3, T, 5, 0.37, [129.4, 138.5, 147.6]);
  strip(s, [120, 128.6], [4.6, 8], {
    petals: ["yellow"],
    bloom: 0.35,
    seed: 3,
    high: 0.7,
  });
  strip(s, [148.4, 163], [4.6, 7.4], {
    green: "lime",
    petals: ["yellow"],
    bloom: 0.2,
    seed: 4,
  });
  s.on(
    N,
    W,
    (l) => {
      // Yellow tiles shine behind the first third, over both floors.
      panel(m, 0.5, 7.4, 0, 8, 0.03, paved("#c8941e", 0.3, 0.15, 1.6));
      for (const x of spread(0.5, 7.4, 6))
        m.box([x, 0, 0.14], [0.08, 8, 0.08], ink);
      m.box([4, 3.2, 0.14], [7, 0.36, 0.12], ink);
      board(m, [6.4, 2.75, 0.2], 0, {
        w: 0.9,
        h: 0.5,
        color: "#d8477f",
        lit: true,
        rows: [{ words: "OPEN", high: 0.2 }],
      });
      glass(m, [8, l - 0.4], 3.1, {
        doors: [2, 7],
        open: [2],
        seed: 21,
        bay: 1.7,
      });
      m.box([l / 2, 3.2, 0.3], [l + 0.3, 0.4, 0.7], darkRoof);
      slats(m, [7.8, l], [3.75, 7.9], { step: 0.36, high: 0.19, z: 0.32 });
      m.at(l - 5, 6.3, 0.42, 0, () => {
        for (const [q, y, h] of [
          ["SEAFOOD", 0.72, 0.2],
          ["APRONS &", 0.36, 0.42],
          ["HAMMERS", -0.18, 0.42],
          ["CRAB SHACK", -0.66, 0.3],
        ] as [string, number, number][])
          letters(m, q, [0, y, 0], 0, {
            high: h,
            color: "#ff3b26",
            light: "front",
            deep: 0.05,
            font: "heavy",
            free: true,
          });
      });
      // One thin flat roof lies over all.
      roof(m, [-2.6, l + 1.6], [-23, 2.6], 8.3, { thick: 0.3 });
      for (const x of spread(0.4, l - 0.6, 5))
        m.box([x, 0, 2.2], [0.16, 8.3, 0.16], steel);
      terrace(m, field(8, l - 0.4, 1, 3.7), {
        seed: 23,
        sets: [
          {
            seats: 4,
            chair: { kind: "wood", color: "#3f2f26", pad: "#2c3e62" },
            table: { shape: "square", size: 0.8, color: "#5c4333", laid: 4 },
          },
        ],
        parasol: { wide: 3, color: "#efece5", closed: true, foot: "plate" },
        shaded: 0.6,
        margin: 0.15,
      });
    },
    T,
  );
  s.on(E, N, (l) => {
    // Black box with red letters on the upper floor, a pale pillar at the corner.
    glass(m, [2, l - 10], 3.2, { doors: [2], seed: 25 });
    slats(m, [1, l - 10.4], [4, 8.2], { step: 0.36, high: 0.19 });
    m.box([l - 7.4, 3.9, 0.9], [5.4, 4.3, 2.2], ink);
    lit(m, "APRONS &", [l - 7.4, 6.7, 2.03], 0.6, {
      color: "#ff3b26",
      font: "heavy",
    });
    lit(m, "HAMMERS", [l - 7.4, 5.8, 2.03], 0.6, {
      color: "#ff3b26",
      font: "heavy",
    });
    m.box([l - 1, 0, 0.5], [2, 8.9, 1.4], stoneWall("#c5bcae", 1, 0.6));
    glass(m, [l - 9.6, l - 2.4], 3.2, { trade: "lobby", doors: [2], seed: 26 });
    parasol(m, [l - 12, 0, 4], 0.4, {
      wide: 3,
      color: "#6d1822",
      closed: true,
    });
    parasol(m, [l - 8, 0, 5], 0.2, { wide: 3, color: "#6d1822", closed: true });
  });
  s.on(W, S, (l) => {
    m.box([l / 2, 0.2, 0.05], [l - 1, 3.6, 0.08], greyBoards);
    slats(m, [0.8, l - 0.8], [4.2, 8.2], { step: 0.4, high: 0.2 });
  });
  s.on(S, E, (l) => {
    glass(m, [2, 9], 3, { trade: "cafe", doors: [1], seed: 28 });
    glass(m, [13, 22], 3, { trade: "clothes", doors: [2], seed: 29 });
    slats(m, [1, l - 1], [4.2, 8.2], { step: 0.4, high: 0.2 });
  });
}

const [P1, P2, P3, P4, P5, P6, P7]: Point[] = [
  [-737.6, 80.6],
  [-754.2, 88.2],
  [-778.7, 74],
  [-755.5, 45.9],
  [-745, 52.7],
  [-726.9, 46.6],
  [-716.7, 59.1],
];

/** The Indian house under two thin roofs, with a deck of boards before it. */
function bungalow(s: Stage) {
  const { m } = s;
  const T = 0.95;
  // Lower deck of boards, then four steps up to the doors.
  terraceOf(
    s,
    [172.6, 191],
    5.2,
    [
      [-746, 50],
      [-727.4, 45],
    ],
    0.42,
    deckBoards,
  );
  terraceOf(
    s,
    [173.4, 188],
    11,
    [
      [-745.4, 53],
      [-726.6, 47],
    ],
    T,
  );
  stepsOf(s, [173.6, 187.6], 11, T, 4, 0.36, [174.2, 181, 187]);
  strip(s, [172.8, 190], [4.6, 5.2], {
    kerb: 0.24,
    green: "straw",
    high: 0.45,
    seed: 6,
  });
  s.on(
    P6,
    P5,
    (l) => {
      m.box([l / 2, 0, 0.05], [l - 0.4, 4, 0.1], greyBoards);
      glass(m, [6.4, 13.6], 2.7, { doors: [2], open: [2], seed: 33, bay: 1.7 });
      const band = (x: number, w: number) =>
        m.box([x, 2.75, 0.2], [w, 0.95, 0.4], ink);
      band(10, 7.6);
      lit(m, "BOMBAY", [10, 3.42, 0.42], 0.3, {
        color: "#e23b2c",
        font: "deco",
      });
      lit(m, "BUNGALOW", [10, 2.98, 0.42], 0.34, {
        color: "#f6e6c4",
        font: "deco",
      });
      glass(m, [14.6, 18.6], 2.7, { doors: [1], seed: 34, bay: 1.6 });
      band(16.6, 4.2);
      lit(m, "بومباي", [17.5, 3.2, 0.42], 0.36, { color: "#e23b2c" });
      lit(m, "بنغلو", [15.8, 3.2, 0.42], 0.36, { color: "#f6e6c4" });
      // Roofs like blades on four steel posts.
      roof(m, [-6, 14.6], [-4, 5.4], 4.1, {
        thick: 0.3,
        under: paint("#6b6864", 0.5),
      });
      roof(m, [11.4, 20], [-4, 3], 4.62, { thick: 0.3 });
      for (const [x, _t] of [
        [-4.4, 0.05],
        [0.6, 0.03],
        [6, 0],
        [12, 0],
      ])
        m.box([x, 0, 4.4], [0.34, 4.12, 0.3], steel, 0, 0);
      near(m, () => {
        for (const x of spread(-4, 13, 6))
          m.box([x, 4.06, 2.4], [0.16, 0.03, 0.16], lamp("#ffe6bd", 1));
      });
      terrace(m, field(-1, l - 1, 1, 4), {
        seed: 35,
        keep: [field(8.4, 11.4, 0, 9)],
        sets: [
          {
            seats: 4,
            share: 2,
            chair: { kind: "tub", color: "#1f5a68", pad: "#2a6f7f" },
            table: {
              shape: "round",
              size: 0.9,
              color: "#a5795a",
              cloth: "#f1ede4",
              laid: 5,
            },
          },
          {
            seats: 2,
            chair: { kind: "tub", color: "#1f5a68", pad: "#2a6f7f" },
            table: { shape: "round", size: 0.7, color: "#a5795a", laid: 7 },
          },
        ],
        parasol: { wide: 3, color: "#efece5", closed: true, foot: "plate" },
        shaded: 0.5,
      });
      for (const x of [5.4, 14.2, 18.8])
        potted(m, [x, 0, 1.2], {
          shape: "round",
          wide: 0.75,
          high: 0.65,
          color: "#efece6",
          plant: "ball",
          grows: { wide: 1.1, high: 1.1 },
        });
    },
    T,
  );
  // Plain pale wall with the black box of the name, then a wall of grey panels.
  s.on(P5, P4, (l) => {
    m.box([l / 2 - 1.6, 0, 0.12], [l - 3, 6.4, 0.24], paint("#c9c4ba", 0.35));
    m.box([l - 1.8, 0, 0.2], [3.6, 6.9, 0.4], paved("#8f867a", 1.2, 0.6, 0.3));
    board(m, [6.2, 5.5, 0.26], 0, {
      w: 2.3,
      h: 1.2,
      color: "#17181a",
      lit: true,
      rows: [
        { words: "BOMBAY", high: 0.3, color: "#e23b2c", font: "deco" },
        { words: "BUNGALOW", high: 0.36, color: "#f7f1e4", font: "deco" },
      ],
    });
  });
  // Cart with street food on two wheels.
  s.at(
    bank(190, 6.4),
    300,
    () => {
      m.box([0, 0.7, 0], [1.8, 0.75, 1], paint("#1f8f94", 0.4));
      picture(m, [0, 1.07, 0.51], 0, {
        w: 1.6,
        h: 0.6,
        seed: 3,
        colors: ["#e0862c", "#1c5f70"],
      });
      m.box([0, 2, 0], [2, 0.08, 1.2], paint("#c5442f", 0.4));
      for (const x of [-0.85, 0.85])
        m.box([x, 1.45, 0], [0.05, 0.6, 0.9], steel);
    },
    0.42,
  );
}

/** Black glass doors between piers of boards under a deep roof edge that climbs. */
function chipotle(s: Stage) {
  const { m } = s;
  const T = 0.95;
  shell(s, [P1, P2, P3, P4, P5, P6, P7], 5.8, stoneWall("#9d9488"), { rim: 0 });
  terraceOf(
    s,
    [197, 236],
    6.8,
    [
      [-780.4, 75.4],
      [-770, 64],
      [-757.6, 48],
    ],
    T,
  );
  stepsOf(s, [198, 233], 6.8, T, 6, 0.36, [206, 215, 224, 232]);
  s.on(
    P4,
    P3,
    (l) => {
      for (const [x0, x1] of [
        [0, 3],
        [11.6, 15.6],
        [24, 28],
        [34.4, l],
      ])
        m.box([(x0 + x1) / 2, 0, 0.3], [x1 - x0, 5.6, 0.6], oak);
      for (const [x0, x1, seed] of [
        [3.2, 11.4, 41],
        [15.8, 23.8, 42],
        [28.2, 34.2, 43],
      ])
        glass(m, [x0, x1], 3.7, {
          doors: [1, 3],
          open: [1],
          seed,
          bay: 1.9,
          room: { tone: 0.2 },
        });
      m.box([19.8, 3.75, 0.3], [8.2, 1.2, 0.5], paint("#4a3a2e", 0.3));
      // Name in an oval of light.
      m.at(18.6, 4.36, 0.57, 0, () => {
        board(m, [0, 0, 0], 0, {
          w: 3.5,
          h: 0.78,
          color: "#221c19",
          rim: "#efe6d4",
          lit: true,
          rows: [{ words: "CHIPOTLE", high: 0.36, bold: 0.06 }],
        });
        lit(m, "MEXICAN", [2.6, 0.17, 0.02], 0.2);
        lit(m, "GRILL", [2.45, -0.17, 0.02], 0.2);
      });
      // Eaves in three steps, warm timber below, higher to the south-west.
      const rise = (y: number) => y + 0.02;
      const slope = 0.052;
      for (const [k, out] of [0, 1, 2].map((q) => [q, 3.4 - q * 0.35]))
        m.run(
          [
            [-1.4, rise(5.55) + k * 0.28, 0],
            [l + 2.6, rise(5.55) + k * 0.28 + (l + 4) * slope, 0],
          ],
          [
            [-out, 0],
            [-out, 0.27],
            [6, 0.27],
            [6, 0],
          ],
          k ? darkRoof : graphite,
        );
      m.run(
        [
          [-1.2, 5.5, 0],
          [l + 2.4, 5.5 + (l + 3.6) * slope, 0],
        ],
        [
          [-3.2, 0],
          [-3.2, 0.03],
          [0, 0.03],
          [0, 0],
        ],
        louvres("#8a5f3e", 4, 0.14),
      );
      m.box([l / 2, 5.6, -0.2], [l, 1.6, 0.3], oak);
      // White pagodas first, then black cloths with the name round the edge.
      for (const x of [4.6, 8.6]) {
        parasol(m, [x, 0, 4.2], 0, {
          wide: 3,
          color: "#f2efe8",
          shape: "pagoda",
          foot: "plate",
        });
      }
      for (const x of spread(14, 34, 6))
        namedParasol(
          m,
          [x, 0, 2.6 + x * 0.05],
          0,
          { wide: 3, color: "#1d1e20", stand: "arm", foot: "cross" },
          "CHIPOTLE MEXICAN GRILL",
        );
      terrace(m, field(3, l - 1, 1.2, 4), {
        seed: 44,
        keep: [field(17, 20, 0, 9)],
        sets: [
          {
            seats: 4,
            chair: { kind: "shell", color: "#efece6" },
            table: { shape: "square", size: 0.8, color: "#8a6a4c", laid: 2 },
          },
          {
            seats: 2,
            chair: { kind: "metal", color: "#2b2c2e" },
            table: { shape: "round", size: 0.7, color: "#4a3a2e" },
          },
        ],
        margin: 0.2,
      });
      for (const x of spread(13, 33, 6))
        planter(m, [x, 0, 5.4 + (x - 13) * 0.06], 0, {
          long: 1.5,
          deep: 0.5,
          high: 0.65,
          color: "#1f2022",
          made: "metal",
          hedge: 0.45,
          green: "lime",
        });
      for (const k of [0, 1, 2, 3]) {
        const x = 4 + k * 9;
        m.box([x, 0, 5.4], [0.1, 4.6, 0.1], umber);
        bulbs(
          m,
          [
            [x, 4.5, 5.4],
            [x + 4.5, 5.4 + x * slope, 2.9],
            [x + 9, 4.5, 5.4],
          ],
          { gap: 0.7 },
        );
      }
    },
    T,
  );
  bed(s, [bank(234, 4.8), bank(240, 4.8), bank(241, 9), bank(236, 12)], {
    green: "ficus",
    high: 0.8,
    seed: 9,
  });
  strip(s, [241.6, 256], [5, 10], {
    green: "straw",
    high: 0.8,
    petals: ["magenta"],
    bloom: 0.08,
    seed: 10,
  });
  // End wall of level slats with the name in white light.
  s.on(P3, P2, (l) => {
    m.box([l / 2, 0.1, 0.06], [l - 0.6, 6.4, 0.12], greyBoards);
    lit(m, "CHIPOTLE MEXICAN GRILL", [7, 4.6, 0.14], 0.46, { bold: 0.05 });
    roof(m, [6, l + 5], [-1, 4.6], 5.7, {
      thick: 0.4,
      under: louvres("#8a5f3e", 4, 0.14),
    });
    glass(m, [12, l - 1], 3.4, {
      doors: [2, 6],
      seed: 46,
      room: { tone: 0.2 },
    });
    for (const x of spread(10, l + 3, 4))
      m.box([x, 0, 4], [0.2, 5.7, 0.2], steel, 0, 0.05);
    bulbs(
      m,
      [
        [8, 4.8, 3.6],
        [15, 4.9, 3.8],
        [l + 3, 4.8, 3.6],
      ],
      { gap: 0.7 },
    );
  });
  s.on(P2, P1, (l) => {
    roof(m, [-5, l + 2.4], [-1, 5.4], 5.7, {
      thick: 0.4,
      under: louvres("#8a5f3e", 4, 0.14),
    });
    glass(m, [0.6, l - 6.4], 3.4, {
      doors: [2, 5],
      seed: 47,
      room: { tone: 0.2 },
    });
    m.box([5.6, 3.5, 0.3], [9, 0.8, 0.4], ink);
    lit(m, "CHIPOTLE", [4.4, 3.9, 0.52], 0.4, { bold: 0.06 });
    lit(m, "MEXICAN GRILL", [8, 3.9, 0.52], 0.22);
    for (const x of spread(0, l, 4))
      m.box([x, 0, 4.8], [0.2, 5.7, 0.2], steel, 0, 0.06);
    bulbs(
      m,
      [
        [-1, 4.9, 4.6],
        [6, 5, 4.6],
        [13, 4.9, 4.6],
      ],
      { gap: 0.6 },
    );
    for (const x of spread(0.6, 11, 6))
      potted(m, [x, 0, 5.8], {
        shape: "cube",
        wide: 0.62,
        high: 0.62,
        color: "#1d1e20",
        made: "metal",
        plant: "ball",
        grows: { green: "lime" },
      });
    glass(m, [l - 5.6, l - 0.2], 3.7, {
      trade: "clothes",
      doors: [1],
      seed: 48,
      room: { goods: "#c9d92e" },
    });
  });
  // The covered lane: relief stone, a niche of rough slabs, green and gold panes.
  s.on(P1, P7, (l) => {
    m.box([3, 3.8, 0.25], [6, 1.5, 0.5], louvres("#2b2a29", 6, 0.12));
    for (const [y, x] of [
      [4.75, 1.4],
      [4.5, 1.4],
      [4.25, 1.4],
    ])
      shape(m, "wave", [x, y, 0.52], 0, { size: 0.5, color: "#45c9b8" });
    lit(m, "REBEL", [3.6, 4.82, 0.52], 0.5, { font: "heavy" });
    lit(m, "SWELL", [3.6, 4.2, 0.52], 0.5, { font: "heavy" });
    glass(m, [0.2, 6], 3.7, {
      trade: "clothes",
      doors: [2],
      seed: 49,
      room: { goods: "#c9d92e" },
    });
    panel(m, 6.2, 16.6, 0, 5.6, 0.06, relief);
    m.box([19.6, 0, -0.02], [5.6, 5.2, 0.1], paint("#5c4a3c", 0.3));
    for (let k = 0; k < 26; k++)
      m.box(
        [17.2 + ((k * 7) % 3) * 0.03, k * 0.2, 0.3 + ((k * 5) % 4) * 0.03],
        [1.3, 0.17, 0.6],
        paint(k % 3 ? "#c9bda6" : "#b7a98f", 0.35),
      );
    blade(m, [18.4, 2.7, 0.5], 0, {
      w: 0.7,
      h: 1.1,
      color: "#17181a",
      rim: "#f0c419",
      lit: true,
      rows: [
        { words: "الموقف", high: 0.13 },
        { words: "PARKING", high: 0.11 },
        { shapes: ["lift"], high: 0.34 },
      ],
    });
    glass(m, [22.6, l - 0.4], 3.9, {
      trade: "clothes",
      doors: [2],
      seed: 50,
      room: { wall: "#d9c25a" },
    });
    slats(m, [22.6, l - 0.4], [4.2, 5.6], {
      look: greyBoards,
      step: 0.26,
      high: 0.14,
    });
    for (const x of [6.8, 16, 22])
      potted(m, [x, 0, 1], {
        shape: "tall",
        wide: 0.55,
        high: 1.1,
        color: "#5b4034",
        made: "metal",
        plant: "bush",
      });
  });
  s.on(P7, P6, (l) => {
    glass(m, [1, l - 1], 3, { trade: "restaurant", doors: [3], seed: 51 });
    roof(m, [-1, l + 5], [-3, 4.6], 4.1, { thick: 0.3 });
    for (const x of spread(1, l, 3)) m.box([x, 0, 4], [0.3, 4.1, 0.26], steel);
  });
}

export const northHouses = new Stage(MIDDLE).place;

export function beachNorth() {
  const s = new Stage(MIDDLE);
  wings(s);
  aprons(s);
  bungalow(s);
  chipotle(s);
  lane(s);
  morellis(s);
  shake(s);
  between(s);
  green(s);
  return s.build();
}
