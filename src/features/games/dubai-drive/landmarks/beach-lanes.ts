// Houses along the covered lane of The Beach and round its basin: the shops with their
// flat roof and louvred box, Morelli's and Urban, the long house of Shake Shack and
// Catch 22, a lime wall with leaves. Fronts follow walks past them in December.

import {
  glass,
  lit,
  louvreBox,
  relief,
  roof,
  shell,
  stoneWall,
} from "./beach-fronts";
import {
  bank,
  bed,
  fins,
  graphite,
  ink,
  oak,
  slats,
  steel,
  stepsOf,
  strip,
  terraceOf,
  WALK,
} from "./beach-kit";
import { lamp, louvres, paint, type Vec } from "./coat";
import { field, type Stage, spread } from "./jbr-stage";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { clipped, planter, potted, tree } from "./street-green";
import {
  bench,
  fence,
  kiosk,
  near,
  parasol,
  type Street,
  terrace,
  uplight,
} from "./street-kit";
import {
  aBoard,
  blade,
  letters,
  namedParasol,
  picture,
  shape,
} from "./street-signs";

/** Shops of the lane: flat roof at the north, louvred box towards the street. */
export function lane(s: Stage) {
  const { m } = s;
  const [E, N, W, V, U, S]: Point[] = [
    [-679.1, 86.8],
    [-700.7, 69.2],
    [-724, 96.3],
    [-715.1, 103.5],
    [-721.9, 112.3],
    [-709.4, 122.6],
  ];
  shell(s, [E, N, W, V, U, S], 5.8, stoneWall("#8f8a82"), { rim: 0 });
  const names = (x: number, w: number) => {
    m.box([x, 3.3, 0.25], [w, 1, 0.4], louvres("#1d1d1e", w, 0.1));
    lit(m, "all:day", [x - w * 0.24, 4, 0.47], 0.34, { font: "script" });
    lit(m, "اوول داي", [x + w * 0.24, 4, 0.47], 0.36);
    lit(m, "mini market", [x - w * 0.24, 3.6, 0.47], 0.22, {
      color: "#f3d23a",
      font: "script",
    });
    lit(m, "ميني ماركت", [x + w * 0.24, 3.6, 0.47], 0.24, { color: "#f3d23a" });
  };
  s.on(E, N, (l) => {
    glass(m, [l - 6.6, l - 0.8], 3.2, {
      trade: "supermarket",
      doors: [1],
      seed: 61,
    });
    names(l - 3.7, 5.4);
    glass(m, [l - 11, l - 8], 3.6, { trade: "clothes", seed: 62 });
    glass(m, [3, l - 13], 3.6, { trade: "clothes", doors: [2], seed: 63 });
    // Deep metal roof with an opening where slats let the sky through.
    const y = 5.8;
    roof(m, [-1, l + 4.4], [-1.4, 0.4], y, { thick: 0.5 });
    roof(m, [-1, l - 7.4], [0.4, 4.6], y, { thick: 0.5 });
    roof(m, [l - 7.4, l + 4.4], [3.8, 4.6], y, { thick: 0.5 });
    roof(m, [l + 3.4, l + 4.4], [0.4, 3.8], y, { thick: 0.5 });
    for (const x of spread(l - 7, l + 3, 13))
      m.box([x, y + 0.12, 2.1], [0.1, 0.26, 3.4], graphite, 0, 0);
    m.box([l + 1.6, 0, 3.8], [0.42, 5.85, 0.3], steel, 0, 0.1);
    lit(m, "أتيليه", [6, 4.5, 0.12], 0.6);
  });
  s.on(N, W, (l) => {
    glass(m, [0.8, 6.4], 3.2, { trade: "supermarket", doors: [2], seed: 64 });
    names(3.6, 5.2);
    panel(m, 6.8, l - 13.4, 0, 5.7, 0.05, relief);
    // Golden-brown field over a tall entrance framed in dark stone.
    m.box([12.4, 0, 0.18], [6, 5.6, 0.36], graphite);
    m.box([12.4, 3.9, 0.4], [5, 1.5, 0.12], paint("#a9854a", 0.7));
    glass(m, [10.2, 14.6], 3.8, {
      trade: "phones",
      doors: [1],
      open: [1],
      seed: 65,
    });
    m.at(0, 0, 0.36, 0, () => {
      letters(m, "SUN OO EYE", [12.4, 4.75, 0.11], 0, {
        high: 0.42,
        color: "#3a2c1c",
        deep: 0.05,
        font: "deco",
      });
      letters(m, "OPTICS", [12.4, 4.25, 0.11], 0, {
        high: 0.2,
        color: "#3a2c1c",
      });
    });
    glass(m, [l - 13, l - 0.6], 4.2, {
      trade: "cafe",
      doors: [2, 5],
      open: [2],
      seed: 66,
      board: {
        high: 0.7,
        color: "#2a2623",
        rows: [
          {
            words: "COMMON GROUNDS",
            high: 0.36,
            light: "front",
            color: "#e9e2d0",
          },
        ],
      },
    });
    blade(m, [l - 13.6, 3.2, 0.1], 0, {
      w: 1,
      h: 0.7,
      color: "#4a3a2c",
      rows: [
        { words: "COMMON GROUNDS", high: 0.08 },
        { words: "TAKE AWAY COFFEE", high: 0.06 },
      ],
    });
    roof(m, [-4.4, l + 0.6], [-1, 1.4], 5.8, {
      thick: 0.5,
      look: paint("#b5aea2", 0.2),
    });
    for (const x of spread(l - 12, l - 1, 4))
      planter(m, [x, 0, 3.6], 0, {
        long: 2,
        deep: 0.6,
        high: 0.8,
        color: "#f1efea",
        made: "paint",
        plants: ["bush", "grass"],
        seed: Math.round(x),
      });
    terrace(m, field(l - 13, l - 0.6, 0.8, 3.3), {
      seed: 67,
      sets: [
        {
          seats: 2,
          chair: { kind: "tub", color: "#7f8385", pad: "#cfcac0" },
          table: { shape: "round", size: 0.7, color: "#e9e5dc", laid: 3 },
        },
      ],
      parasol: { wide: 2.8, color: "#12a5a0", closed: true, foot: "plate" },
      shaded: 0.8,
    });
    for (const x of [7.6, 9, 15.8, 19])
      potted(m, [x, 0, 1], {
        shape: "tall",
        wide: 0.55,
        high: 1.1,
        color: "#5b4034",
        made: "metal",
        plant: "bush",
      });
  });
  // Towards the street the box of slats, its lower edge rises.
  louvreBox(s, S, E, { from: 0, to: 30, frame: [30, 32.6] });
  louvreBox(s, U, S, { from: 2.6, to: 16, frame: [0, 2.6] });
  s.on(S, E, (l) => {
    m.box([13, 0, 0.7], [25, 3.2, 0.12], paint("#231d1a", 0.25));
    for (const x of [6, 18]) {
      m.box([x, 1, 0.8], [4.6, 1.3, 0.06], paint("#efece6", 0.5));
      letters(m, "Foot Locker", [x, 1.85, 0.84], 0, {
        high: 0.42,
        color: "#b3202c",
        font: "heavy",
      });
      letters(m, "THE HEART OF SNEAKERS", [x, 1.3, 0.84], 0, {
        high: 0.16,
        color: "#1d1d1e",
      });
    }
    letters(m, "WWW.FOOTLOCKER.AE", [12, 0.6, 0.77], 0, {
      high: 0.16,
      color: "#f1ede6",
    });
    glass(m, [33, l - 1], 3.6, { trade: "clothes", doors: [2], seed: 68 });
  });
  s.on(U, S, (l) => {
    m.box([l / 2 + 1.4, 0, 0.7], [l - 3, 3.2, 0.12], paint("#231d1a", 0.25));
    letters(m, "Foot Locker", [l / 2 + 1, 1.7, 0.77], 0, {
      high: 0.5,
      color: "#f1ede6",
      font: "heavy",
    });
  });
}

/** Ice cream and lobster rolls below the louvred box, a long wall to the lane. */
export function morellis(s: Stage) {
  const { m } = s;
  const [E, N, W, S]: Point[] = [
    [-714.4, 128.5],
    [-727.3, 117.7],
    [-758.5, 154.6],
    [-745.6, 165.4],
  ];
  shell(s, [E, N, W, S], 6.4, stoneWall("#a59d92"), { rim: 0.3 });
  louvreBox(s, E, N, { from: 0, to: 13.9, frame: [13.9, 17], low: 5.4 });
  s.on(E, N, () => {
    glass(m, [0.3, 13.6], 4.1, {
      trade: "cafe",
      doors: [3, 6],
      open: [3],
      bay: 1.5,
      seed: 71,
      room: { bright: 1, wall: "#ece6f2", ceiling: "#f4f1ee", tone: 0.7 },
    });
    m.box([7, 4.2, 0.4], [13.8, 1.05, 0.5], paint("#3d2a22", 0.3));
    shape(m, "bag", [0.9, 4.75, 0.67], 0, { size: 0.5, color: "#d4322c" });
    lit(m, "URBAN", [2.4, 4.82, 0.67], 0.46);
    lit(m, "Lobster Rolls and Fish & Chips", [2.2, 4.4, 0.67], 0.15, {
      font: "script",
    });
    lit(m, "اوربان", [4.9, 4.72, 0.67], 0.5);
    lit(m, "MORELLI'S", [8.2, 4.9, 0.67], 0.42, { font: "deco" });
    lit(m, "GELATO dal 1907", [8.2, 4.42, 0.67], 0.26, { font: "deco" });
    lit(m, "موريليز جيلاتو", [11.8, 4.72, 0.67], 0.46);
    terrace(m, field(0, 15.4, 1.2, 7), {
      seed: 72,
      sets: [
        {
          seats: 4,
          share: 2,
          chair: { kind: "cane", color: "#efece6" },
          table: { shape: "square", size: 0.8, color: "#f1efea", laid: 3 },
        },
        {
          seats: 2,
          chair: { kind: "shell", color: "#9a9ea2" },
          table: { shape: "square", size: 0.7, color: "#f1efea", laid: 6 },
        },
      ],
      parasol: { wide: 3, color: "#efece5", closed: true, foot: "plate" },
      shaded: 0.18,
    });
  });
  s.on(N, W, (l) => {
    // Pillar, a tall hall behind brown slats, a pale wall with a screen, low shops.
    m.box([0.7, 0, -1.6], [2, 9.6, 5], relief);
    m.box([5.6, 6, -2], [8, 3.4, 4], paint("#5b3a26", 0.5));
    glass(m, [1.8, 9.4], 5.8, {
      trade: "lobby",
      doors: [2],
      seed: 73,
      bay: 1.9,
    });
    slats(m, [1.8, 9.4], [5.9, 9.3], {
      look: paint("#70412f", 0.35),
      back: null,
      step: 0.34,
      high: 0.18,
      z: 0.4,
    });
    m.box([5.6, 9.4, -1.4], [12, 0.26, 5], paint("#8f867b", 0.25));
    m.box([13.4, 0, 0.1], [7.8, 7.6, 0.2], stoneWall("#b8b0a4"));
    picture(m, [13.4, 5.6, 0.22], 0, {
      w: 5,
      h: 2.8,
      seed: 5,
      colors: ["#23262b", "#3f4650"],
      glow: 0.5,
    });
    glass(m, [17.6, 27], 3, {
      trade: "food",
      doors: [2],
      open: [2],
      seed: 74,
      board: {
        high: 0.75,
        color: "#1c1c1d",
        rows: [{ words: "OPERATION FALAFEL", high: 0.36, light: "front" }],
      },
    });
    roof(m, [16.8, 27.8], [0, 2.6], 3.95, {
      thick: 0.26,
      under: lamp("#ffd98a", 0.8),
    });
    blade(m, [27.6, 3, 0.1], 0, {
      w: 0.8,
      h: 0.8,
      color: "#1c1c1d",
      lit: true,
      rows: [{ words: "OF", high: 0.36 }],
    });
    glass(m, [28.8, 35], 3, { trade: "food", doors: [1], seed: 75 });
    for (let k = 0; k < 24; k++)
      m.box(
        [38, k * 0.2, 0.2 + ((k * 5) % 4) * 0.03],
        [4.6, 0.17, 0.5],
        paint(k % 3 ? "#c9bda6" : "#b7a98f", 0.3),
      );
    slats(m, [41, l - 0.6], [0.3, 6], { look: graphite, step: 0.3, high: 0.2 });
    for (const x of [18, 20.6, 23.2, 25.8])
      potted(m, [x, 0, 4.2], {
        shape: "cube",
        wide: 0.7,
        high: 0.7,
        color: "#4a525c",
        made: "metal",
        plant: "ball",
      });
    for (const x of [19.4, 22, 24.6])
      parasol(m, [x, 0, 3.4], 0.3, {
        wide: 3,
        color: "#1d1e20",
        closed: true,
        foot: "plate",
      });
    aBoard(m, [28.6, 0, 3], 0.2, { art: 2, colors: ["#7a2f1a", "#e0a63a"] });
  });
  louvreBox(s, S, E, { from: 8, to: 45, frame: [45, 48.4] });
  s.on(S, E, () => {
    glass(m, [8.4, 20], 3.9, { trade: "clothes", doors: [2, 5], seed: 76 });
    glass(m, [21, 33], 3.9, { trade: "clothes", doors: [3], seed: 77 });
    glass(m, [34, 44.6], 3.9, { trade: "cafe", doors: [2], seed: 78 });
    glass(m, [0.6, 7.4], 3.4, { trade: "salon", doors: [1], seed: 79 });
  });
  s.on(W, S, (l) => {
    m.box([l / 2, 0.1, 0.06], [l - 1, 6, 0.1], louvres("#5c5650", 4, 0.16));
    m.box([l / 2, 0.1, 0.14], [2, 2.5, 0.06], graphite);
  });
}

/** Upright fins, timber boards and the canopy with the name round the corner. */
export function shake(s: Stage) {
  const { m } = s;
  const R: Point[] = [
    [-763.8, 115.2],
    [-756.7, 106.7],
    [-776, 90.9],
    [-780, 95.2],
    [-784.5, 90.4],
    [-792.4, 101.6],
    [-789, 105],
    [-793, 114.3],
    [-789.6, 116.9],
    [-798.1, 127.8],
    [-779.7, 143.1],
    [-774.6, 137.2],
    [-772.5, 138.8],
    [-758.2, 121.3],
  ];
  const T = 0.5;
  shell(s, R, 5.2, stoneWall("#a89f92"), {
    rim: 0.36,
    edge: paint("#a39d94", 0.2),
  });
  terraceOf(
    s,
    [259, 291],
    8.4,
    [
      [-797.4, 126.8],
      [-789, 116.4],
      [-788.4, 105],
      [-791.6, 101.4],
      [-784, 90],
    ],
    T,
  );
  stepsOf(s, [276, 290], 8.4, T, 3, 0.4);
  strip(s, [259, 275.6], [4.9, 8.4], {
    green: "straw",
    high: 0.85,
    petals: ["magenta"],
    bloom: 0.1,
    seed: 12,
  });
  const word = (m_: Street, x: number, z: number) => {
    shape(m_, "burger", [x - 2.9, 3.62, z], 0, { size: 0.5, color: "#5fbf4a" });
    lit(m_, "SHAKE SHACK", [x + 0.4, 3.62, z], 0.5);
  };
  s.on(R[1], R[2], (l) => {
    // From the basin: red neon round a door, a black board, dark slats, then boards.
    glass(m, [0.6, 7.6], 3, {
      doors: [2],
      open: [2],
      seed: 81,
      frame: "#a81e26",
    });
    m.box([4.1, 3.05, 0.25], [7.4, 0.8, 0.4], paint("#b3202c", 0.9));
    lit(m, "Kababji", [3, 3.45, 0.47], 0.46, {
      color: "#ffd23a",
      font: "script",
    });
    lit(m, "AUTHENTIC LEBANESE", [5.8, 3.4, 0.47], 0.16, { color: "#ffd23a" });
    for (let k = 0; k < 18; k++)
      m.box(
        [8.7, k * 0.21, 0.24 + ((k * 5) % 4) * 0.03],
        [1.7, 0.18, 0.5],
        paint(k % 3 ? "#c9bda6" : "#b7a98f", 0.3),
      );
    glass(m, [9.8, 16.4], 3, { doors: [2], seed: 82, room: { tone: 0.1 } });
    m.box([13.1, 3.05, 0.25], [6.6, 0.8, 0.4], ink);
    lit(m, "ROSA'S THAI", [13.1, 3.45, 0.47], 0.4, {
      color: "#f0a04a",
      font: "roman",
    });
    slats(m, [8, 16.4], [4, 5.1], { step: 0.26, high: 0.15 });
    m.box([(17 + l) / 2, 0, 0.1], [l - 17, 3.3, 0.2], oak);
    m.box([(17 + l) / 2, 3.35, 0.9], [l - 16.6, 0.55, 1.8], ink);
    m.at(0, 0, 1.83, 0, () => word(m, (17 + l) / 2 + 0.6, 0));
    m.box(
      [(17 + l) / 2, 3.95, 0.1],
      [l - 17, 1.7, 0.24],
      louvres("#5a2f26", 3, 0.16),
    );
    for (const [x, c] of [
      [2.5, "#d8174b"],
      [6, "#d8174b"],
      [11, "#d8174b"],
    ] as [number, string][])
      namedParasol(
        m,
        [x, 0, 3.6],
        0,
        { wide: 3, color: c, foot: "drum" },
        "ROSA'S THAI",
      );
    terrace(m, field(0.6, 16, 1.2, 5.4), {
      seed: 83,
      sets: [
        {
          seats: 4,
          chair: { kind: "wood", color: "#6b4a34", pad: "#c22a3a" },
          table: { shape: "square", size: 0.8, color: "#7a583e", laid: 4 },
        },
      ],
    });
    for (const x of spread(1.6, 15, 5))
      planter(m, [x, 0, 6], 0, {
        long: 1.8,
        deep: 0.45,
        high: 0.5,
        color: "#8a5f42",
        made: "laths",
        hedge: 0.4,
      });
  });
  s.on(
    R[4],
    R[5],
    (l) => {
      // Higher flat roof far over the terrace, twelve metres of fins below it.
      glass(m, [0.4, l - 0.4], 4.4, {
        doors: [2, 5],
        seed: 84,
        bay: 1.8,
        room: { tone: 0.3 },
      });
      fins(m, [1.4, l - 0.6], [0, 5.3], { step: 0.46, z: 0.8, lean: 0.05 });
      roof(m, [-1.6, l + 1.8], [-4, 5], 5.75, {
        thick: 0.34,
        look: paint("#a39d94", 0.2),
        under: paint("#cfc9be", 0.6),
      });
      m.box([l / 2, 4.5, 0.2], [l, 1.3, 0.3], paint("#efe9dc", 0.4));
      for (const x of [1, l / 2, l - 1]) {
        m.box([x, 6.2, 4.2], [0.2, 0.16, 0.3], lamp("#ffe2b0", 1));
        uplight(m, [x, 0, 1.4], 0, { high: 5 });
      }
      for (const x of [2.6, 6.4, 10.2])
        namedParasol(
          m,
          [x, 0, 4.4],
          0,
          { wide: 3, color: "#1c1d1f", closed: true, foot: "plate" },
          "SHAKE SHACK",
        );
      near(m, () => {
        for (const x of spread(1.6, l - 2, 5))
          for (const z of [2.2, 5.2])
            m.at(x, 0, z, 0, () => {
              m.box([0, 0.7, 0], [1.5, 0.06, 0.7], oak);
              for (const e of [-0.62, 0.62]) {
                m.box([0, 0.42, e], [1.5, 0.05, 0.3], oak);
                m.box(
                  [e * 1.05, 0, 0],
                  [0.05, 0.7, 1.4],
                  paint("#4f8f3f", 0.2),
                );
              }
            });
      });
    },
    T,
  );
  s.on(
    R[5],
    R[7],
    (l) => {
      glass(m, [0.6, l - 0.6], 3.4, {
        doors: [2],
        seed: 85,
        room: { tone: 0.2 },
      });
    },
    T,
  );
  s.on(
    R[8],
    R[9],
    (l) => {
      // Neon handwriting on a black band, brick and boards above it.
      glass(m, [0.4, l - 0.4], 3, {
        doors: [1, 4],
        open: [1],
        seed: 86,
        room: { tone: 0, wall: "#7a3a2c" },
      });
      m.box([l / 2, 3.05, 0.35], [l + 0.2, 0.75, 0.6], ink);
      for (const x of [3.4, l - 3])
        letters(m, "Catch 22", [x, 3.42, 0.68], 0, {
          high: 0.62,
          color: "#ff2f2a",
          font: "script",
          light: "neon",
          deep: 0.04,
        });
      m.box(
        [l / 2, 3.9, 0.15],
        [l - 0.4, 1.2, 0.3],
        louvres("#6b4a35", 3, 0.16),
      );
      terrace(m, field(0, l, 1.2, 6), {
        seed: 87,
        sets: [
          {
            seats: 4,
            chair: { kind: "wood", color: "#3d2e26", pad: "#7a2a2a" },
            table: { shape: "square", size: 0.8, color: "#4a382c", laid: 5 },
          },
        ],
        parasol: { wide: 3, color: "#1f4a34", closed: true, foot: "plate" },
        shaded: 0.9,
      });
      for (const x of spread(0.6, l - 0.6, 6))
        potted(m, [x, 0, 6.6], {
          shape: "cube",
          wide: 0.7,
          high: 0.6,
          color: "#6b4a35",
          made: "weave",
          plant: "paradise",
          grows: { high: 1.8, wide: 1.4 },
        });
    },
    T,
  );
  s.on(R[9], R[10], (l) => {
    m.box([l / 2, 0, 0.1], [l - 0.4, 5, 0.2], oak);
    m.box([4, 3, 0.35], [7.4, 0.8, 0.4], paint("#5a1418", 0.6));
    letters(m, "Catch 22", [4, 3.4, 0.57], 0, {
      high: 0.6,
      color: "#ff2f2a",
      font: "script",
      light: "neon",
      deep: 0.04,
    });
    for (const x of [5, 11, 17])
      parasol(m, [x, 0, 2.6], 0.2, { wide: 3, color: "#1f4a34", closed: true });
    bench(m, [14, 0, 5], 0, { kind: "slats", long: 3, color: "#a86a3c" });
    clipped(m, [l / 2, 0, 3.6], 0, {
      long: l - 4,
      wide: 1.2,
      high: 0.9,
      green: "ficus",
    });
  });
  s.on(R[12], R[13], (l) => {
    glass(m, [1, l - 1], 3, { trade: "restaurant", doors: [3, 8], seed: 88 });
    lit(m, "SUSHI ART", [l / 2, 3.7, 0.1], 0.46);
  });
}

/** Beds in the lane between Chipotle and Shake Shack, trees with flat crowns. */
export function between(s: Stage) {
  const { m } = s;
  for (const [a, d, h] of [
    [267, 6.8, 4.6],
    [238, 8, 3.4],
    [250, 8, 4.4],
  ])
    tree(m, [...lift(s.p(bank(a, d)))], "olive", { high: h, wide: h * 0.95 });
  for (const [x, z, seed] of [
    [-787, 80, 1],
    [-776, 84, 2],
  ])
    bed(
      s,
      [
        [x - 4.4, z - 1.2],
        [x + 3.4, z - 4.6],
        [x + 4.4, z - 2.4],
        [x - 3, z + 1.6],
      ],
      { green: "lime", high: 0.7, seed },
    );
}

export const lift = ([x, z]: Point): Vec => [x, WALK, z];

/** Lime wall with leaves under a flat black roof, and the kiosk before it. */
export function green(s: Stage) {
  const { m } = s;
  s.on([-677, 52], [-691, 46.6], (l) => {
    roof(m, [-1, l + 1], [-7, 2.6], 4.4, { thick: 0.4, look: ink });
    m.box([l / 2, 0, 0], [l, 4.3, 0.16], paint("#8cbf12", 0.8));
    for (let k = 0; k < 7; k++)
      shape(m, "leaf", [1.4 + k * 2, 1.2 + ((k * 5) % 4) * 0.6, 0.1], 0, {
        size: 1.1 + ((k * 3) % 3) * 0.3,
        color: "#4d7a14",
        roll: k * 0.9,
      });
    m.box([l + 0.6, 0, 0], [1.2, 4.3, 0.2], paint("#a8643a", 0.4));
    m.box([-0.4, 0, 2], [0.4, 4.4, 0.4], ink);
    tree(m, [l * 0.4, 0, 1.7], "olive", { high: 2.6, wide: 1.9 });
  });
  s.at([-688, 58], 320, () => {
    kiosk(m, [0, 0, 0], 0, {
      size: [3.6, 2.9, 2.2],
      wall: "panels",
      color: "#dcdcd9",
      edge: "#3a4046",
      rim: 0.62,
      cases: [
        { w: 2.8, h: 1.2, y: 1.05, goods: ["#7a4030", 0.16, 0.14, 0.8] },
        { side: 1, w: 1.5, h: 1.2, y: 1.05 },
        { side: 3, w: 1.5, h: 1.2, y: 1.05 },
      ],
    });
    letters(m, "Chocolate Covered Berries", [0, 2.52, 1.16], 0, {
      high: 0.16,
      color: "#1d1d1e",
      ground: "#eceae5",
      field: 0.1,
    });
  });
  s.at([-681, 60], 300, () =>
    fence(
      m,
      [
        [-4, 0],
        [4, 0],
      ],
      0,
      { kind: "rail", high: 1.1, color: "#a8abad" },
    ),
  );
}
