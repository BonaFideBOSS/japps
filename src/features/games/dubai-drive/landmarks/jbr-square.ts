// The squares of The Beach at the roundabout: solid letters that shine, the glass
// pavilion behind them, the cinema with its screens and its skin of golden scales, a
// black cab that sells coffee, picnic tables under palms, the coffee house with round
// windows and the forecourt of the Hilton. Places come from a walk across.

import { glass, lit, shell } from "./beach-fronts";
import { ink } from "./beach-kit";
import { diamonds } from "./blue-skin";
import { fabric, lamp, louvres, metal, paint, paved, type Vec } from "./coat";
import { field, Stage, spread } from "./jbr-stage";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { ribs } from "./marina-walk-skin";
import { clipped, planter, potted } from "./street-green";
import {
  bollard,
  bulbs,
  kiosk,
  lampPost,
  parasol,
  picnicTable,
  terrace,
} from "./street-kit";
import {
  letters,
  notice,
  picture,
  rows,
  shape,
  standingLetters,
  totem,
} from "./street-signs";

const MIDDLE: Point = [-608, -14];
const RING: Point = [-571.4, 7.6];

/** Letters taller than people on a black platform, and the glass box behind them. */
function name(s: Stage) {
  const { m } = s;
  s.at([-611, 2.4], 133, () => {
    m.box([0, 0, 0], [16.6, 0.5, 1.7], ink);
    // Fronts are screens: green and white move over them, the sides are dark.
    m.at(0, 0.5, 0.2, 0, () =>
      standingLetters(m, "THE BEACH", [0, 0, 0], 0, {
        high: 1.95,
        deep: 0.36,
        plinth: 0.01,
        color: "#46d868",
        side: "#17181a",
        light: "front",
        font: "sans",
        base: "#1c1c1d",
      }),
    );
    m.at(-2.6, 0.2, -5.4, 0, () => {
      const [w, h, d] = [7.6, 3.3, 5];
      m.box([0, 0, 0], [w, 0.12, d], ink);
      m.box([0, h - 0.24, 0], [w, 0.24, d], ink);
      m.box(
        [0, 0.12, 0],
        [w - 0.24, h - 0.36, d - 0.24],
        paint("#20262a", 0.7),
      );
      m.box(
        [0, 0.12, 0.1],
        [w - 1.4, h - 0.96, d - 0.2],
        paint("#e7e3dc", 0.8),
      );
      // Line of green-white light round the front, with round corners.
      const r = 0.4;
      const line: Vec[] = [];
      for (const [cx, cy, a0] of [
        [w / 2 - r, h - r, 0],
        [-w / 2 + r, h - r, 1],
        [-w / 2 + r, r + 0.1, 2],
        [w / 2 - r, r + 0.1, 3],
      ])
        for (let i = 0; i <= 4; i++) {
          const a = ((a0 + i / 4) * Math.PI) / 2;
          line.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, d / 2 + 0.06]);
        }
      m.bar([...line, line[0]], 0.05, lamp("#c9ffd8", 1), 5);
      // On the dark band below the edge: no names above roofs.
      letters(m, "MODON", [0.4, h - 0.52, d / 2 - 0.09], 0, {
        high: 0.4,
        color: "#f4f6f4",
        light: "front",
        space: 0.1,
      });
      m.at(-w / 2 - 0.01, 0, 0, -Math.PI / 2, () =>
        picture(m, [0, 1.65, 0.02], 0, {
          w: 3.6,
          h: 2.2,
          seed: 6,
          colors: ["#1f6fae", "#9fd4ee"],
          glow: 1,
        }),
      );
    });
  });
  // Darker arcs swing round the roundabout over the slabs of the square.
  for (const [r, a0, a1] of [
    [25, 3.2, 4.35],
    [32, 3.05, 4.2],
    [40, 2.95, 4.05],
  ]) {
    const arc = (k: number): Point[] =>
      Array.from({ length: 15 }, (_, i): Point => {
        const a = a0 + ((a1 - a0) * i) / 14;
        return [RING[0] + Math.cos(a) * k, RING[1] + Math.sin(a) * k];
      });
    s.pave(
      [...arc(r), ...arc(r + 1.6).reverse()],
      paved("#565459", 1.2, 0.6, 0.4),
      0.246,
    );
  }
  for (const [p, turn] of [
    [[-603.4, 14.6], 0.4],
    [[-599.4, 20], 0.5],
    [[-614, 14], 0.3],
  ] as [Point, number][])
    sail(s, p, turn, "#8a7450", "THE BEACH JBR");
}

/** Sail of cloth on a white pole in a black cube. */
function sail(s: Stage, p: Point, turn: number, hex: string, words: string) {
  const { m } = s;
  const [x, z] = s.p(p);
  m.at(x, 0.23, z, turn, () => {
    m.box([0, 0, 0], [1, 0.7, 1], ink);
    m.bar(
      [
        [0, 0.7, 0],
        [0, 6.8, 0],
        [0.2, 7, 0],
        [0.9, 7.05, 0],
      ],
      0.045,
      paint("#efeee9", 0.2),
      6,
    );
    m.sheet(
      2,
      8,
      (u, v): Vec => [
        0.05 + u * (1.05 - 0.25 * (1 - v)),
        2.6 + v * 4.35 + u * 0.1 * v,
        0.08 * Math.sin(v * 5 + u * 2),
      ],
      fabric(hex, 0.4),
    );
    for (const e of [1, -1])
      letters(m, words, [0.52, 4.7, e * 0.13], e > 0 ? 0 : Math.PI, {
        high: 0.34,
        color: "#f4f1ea",
        up: 1,
        free: true,
      });
  });
}

/** The cinema: screens at the corner, golden scales, smooth warm panels, fins. */
function cinema(s: Stage) {
  const { m } = s;
  const R: Point[] = [
    [-601.8, -62.7],
    [-641.9, -95.6],
    [-684.7, -47.7],
    [-666.1, -31.7],
    [-649.7, -18.5],
    [-597.8, -9.3],
    [-584, -23.4],
    [-613.1, -48.7],
  ];
  const tin = ribs("#c3c5c3", 0.32, "#8f9290");
  shell(s, R, 15, ribs("#8a857c", 0.5, "#5c574f"), { rim: 0.4, edge: ink });
  const wide = (
    x0: number,
    x1: number,
    colors: [string, string],
    seed: number,
    words: string[],
  ) => {
    const x = (x0 + x1) / 2;
    m.box([x, 4.9, 0.4], [x1 - x0, 10.2, 0.8], ink);
    picture(m, [x, 10.2, 0.82], 0, {
      w: x1 - x0 - 1,
      h: 7.8,
      seed,
      colors,
      glow: 1,
    });
    m.box([x, 5.2, 0.81], [x1 - x0 - 1, 0.95, 0.03], paint("#1f1f24", 0.6));
    lit(m, "ROXY CINEMAS", [x1 - 3, 5.7, 0.84], 0.36);
    rows(
      m,
      [x, 10.6, 0.86],
      0,
      [(x1 - x0) * 0.6, 3.4],
      words.map((q, i) => ({
        words: q,
        high: i ? 0.8 : 1.1,
        light: "front" as const,
        color: "#ffffff",
      })),
    );
  };
  // To the square: glass hall below, screen and smooth warm panel above.
  s.on(R[4], R[5], (l) => {
    wide(26.4, l + 0.4, ["#0f5f86", "#7fd0d8"], 4, [
      "PALM JEBEL ALI",
      "CREATED TO INSPIRE",
    ]);
    m.box([13, 4.9, 0.3], [25.6, 10, 0.6], ink);
    panel(m, 0.8, 25.2, 5.6, 14.4, 0.63, paint("#c79a5e", 0.75));
    lit(m, "REEF", [18, 10, 0.68], 1, {
      color: "#e8c48e",
      light: "none",
      deep: 0,
    });
    // Panes on steel spiders, words on every second one, posters between.
    const n = Math.round((l - 27) / 2.45);
    glass(m, [27, l - 0.3], 4.6, {
      trade: "lobby",
      bay: 2.45,
      transom: 0,
      frame: "#2b2d2f",
      doors: [3, 4],
      seed: 301,
    });
    for (let i = 0; i < n; i++) {
      const x = 27 + ((i + 0.5) * (l - 27.3)) / n;
      if (i % 2 === 0)
        letters(m, "ROXY", [x, 1.7, 0.2], 0, {
          high: 0.5,
          color: "#f2f1ec",
          free: true,
          space: 0.1,
        });
      else if (i % 4 === 1)
        m.box([x, 0.6, 0.18], [1.2, 2.4, 0.04], paint("#1f2024", 0.4));
    }
    for (const x of [26.6, l - 0.1])
      m.box([x, 0, 0.3], [0.9, 4.9, 0.8], paint("#5b4a3c", 0.3));
    m.box([l / 2 + 13, 4.55, 0.3], [l - 27, 0.05, 0.06], lamp("#f3c94f", 0.9));
    // Below the warm panel: a deep dark canopy over cafés.
    m.box([13, 4.4, 1.5], [26, 0.5, 3], ink);
    for (const [a, b, q] of [
      [1, 8.6, 303],
      [9.4, 16.6, 304],
      [17.4, 25.4, 305],
    ])
      glass(m, [a, b], 3.6, {
        trade: "cafe",
        doors: [2],
        open: [2],
        seed: q,
        room: { tone: 0.1 },
      });
    cab(s, 18.4);
    for (const x of spread(2, 25, 7)) m.box([x, 14.9, 1], [0.12, 0.12, 2], ink);
  });
  // To the roundabout: a screen over light corrugated metal.
  s.on(R[5], R[6], (l) => {
    wide(-0.4, l + 0.4, ["#6d1240", "#ff9a4a"], 3, ["HUGE NEWS!"]);
    m.box([l / 2, 0, 0.08], [l, 4.9, 0.16], tin);
    for (const x of [4, 13])
      m.box([x, 0, 0.18], [1.1, 2.3, 0.05], paint("#a9acaa", 0.1));
  });
  // To the drive of the hotel: scales, then dark ribs, then plain metal.
  s.on(R[6], R[7], (l) => {
    m.box([11.2, 5.4, 0.3], [22.4, 9.8, 0.6], ink);
    panel(
      m,
      0.6,
      21.8,
      5.9,
      14.7,
      0.63,
      diamonds("#b9a076", "#8f7650", 1, 0.3),
    );
    m.box(
      [(22.4 + l) / 2, 5.4, 0.2],
      [l - 22.4, 9.6, 0.4],
      ribs("#4a3a30", 0.4, "#241c17"),
    );
    m.box([l / 2, 0, 0.08], [l, 5.4, 0.16], tin);
    for (const x of [3, 9, 24, 33])
      m.box([x, 0, 0.18], [1.1, 2.3, 0.05], paint("#a9acaa", 0.1));
  });
  // West part: smooth panel over the pizza terrace, tall fins in black and white.
  s.on(R[3], R[4], (l) => {
    m.box([l / 2, 4.9, 0.3], [l, 10, 0.6], ink);
    panel(m, 0.6, l - 0.2, 5.6, 14.4, 0.63, paint("#c79a80", 0.7));
    m.box([l / 2, 4.4, 1.5], [l, 0.5, 3], ink);
    for (const [a, b, q] of [
      [0.8, 9.8, 311],
      [10.8, l - 0.6, 312],
    ])
      glass(m, [a, b], 3.6, {
        doors: [2],
        open: [2],
        seed: q,
        room: { tone: 0 },
      });
    terrace(m, field(0.6, l + 9, 3.4, 8), {
      seed: 313,
      sets: [
        {
          seats: 4,
          chair: { kind: "wood", color: "#8a6a4c", pad: "#d9d0c0" },
          table: { shape: "square", size: 0.8, color: "#9a7650", laid: 4 },
        },
      ],
      parasol: {
        wide: 3.2,
        high: 2.5,
        color: "#b7a78c",
        closed: true,
        foot: "plate",
      },
      shaded: 0.9,
    });
    for (const x of spread(1.6, l + 8, 8))
      planter(m, [x, 0, 8.6], 0, {
        long: 3,
        deep: 0.6,
        high: 0.95,
        color: "#9b7046",
        made: "laths",
        hedge: 0.4,
        green: "lime",
      });
  });
  s.on(R[2], R[3], (l) => {
    m.box([l / 2, 4.9, 0.1], [l, 10, 0.4], ink);
    for (let i = 0; i * 0.62 < l; i++)
      m.box(
        [0.3 + i * 0.62, 5.1, 0.55],
        [0.16, 9.7, 0.6],
        paint(i % 3 ? "#e9e7e2" : "#1c1c1d", 0.4),
      );
    m.box([l / 2, 4.3, 1.2], [l, 0.7, 2.4], paint("#efece6", 0.5));
    for (const [x, words, c] of [
      [5, "menchie's", "#ff5fa8"],
      [13, "أ", "#f3efe6"],
      [20, "LEOPOLD'S", "#f3e2b8"],
    ] as [number, string, string][]) {
      glass(m, [x - 3.4, x + 3.4], 3.6, {
        trade: "food",
        doors: [2],
        seed: 320 + x,
      });
      lit(m, words, [x, 4.65, 2.44], 0.44, { color: c });
    }
  });
  // Machines and louvres on the roof.
  for (const [p, w, d] of [
    [[-640, -50], 14, 7],
    [[-618, -34], 9, 6],
    [[-645, -72], 10, 8],
  ] as [Point, number, number][]) {
    const [x, z] = s.p(p);
    m.box([x, 15, z], [w, 2.4, d], louvres("#8f9290", 3, 0.2), 0.75);
  }
}

/** Black counter like an old cab, gold words, a stepped bench of green grass. */
function cab(s: Stage, x: number) {
  const { m } = s;
  m.at(x, 0, 5.2, 0, () => {
    const black = paint("#151617", 0.4);
    m.box([0, 0.35, 0], [4.6, 0.85, 1.7], black);
    m.box([-0.3, 1.2, 0], [2.7, 0.85, 1.5], black);
    m.box([-0.3, 1.3, 0.76], [2.3, 0.6, 0.03], paint("#3a4046", 0.6));
    m.box([-0.3, 2.05, 0], [0.9, 0.22, 0.3], lamp("#ffcf4a", 1));
    for (const e of [-1.5, 1.5])
      shape(m, "disc", [e, 0.42, 0.87], 0, { size: 0.8, color: "#0d0d0e" });
    shape(m, "ring", [2.9, 3.3, 0.4], 0, { size: 0.9, color: "#e3b04a" });
    letters(m, "BLK CAB", [0.4, 3.5, -2.1], 0, {
      high: 0.5,
      color: "#e3b04a",
      light: "front",
      deep: 0.05,
      font: "heavy",
    });
    letters(m, "COFFEE", [0.4, 2.95, -2.1], 0, {
      high: 0.34,
      color: "#e3b04a",
      light: "front",
      deep: 0.05,
      font: "heavy",
    });
  });
  for (const [h, d] of [
    [0.45, 2.6],
    [0.8, 1.7],
    [1.1, 0.8],
  ])
    m.box([x - 10, 0, 4 + d / 2], [13.6, h, d], paint("#3fae3a", 0.3));
  for (const e of [-3.4, 3.4]) {
    const [u, z] = [x + e, 7.4];
    lampPost(m, [u, 0, z], 0, "iron", { high: 3.6, heads: 1 });
  }
}

/** Pavilions on the lane to the sea, and the guides beside them. */
function lane(s: Stage) {
  const { m } = s;
  s.at([-647, 3.4], 60, () => {
    // White box with round corners, open and golden inside.
    m.box([0, 0, 0], [8, 0.16, 5], paint("#dad7d0", 0.3));
    m.box([0, 2.5, 0], [8, 0.75, 5], paint("#f3f1ec", 0.6));
    m.box([0, 0.16, -1.2], [7.6, 2.34, 2.4], paint("#d9a35a", 1));
    for (const [x, z] of [
      [-3.8, 2.2],
      [3.8, 2.2],
      [-3.8, -2.2],
      [3.8, -2.2],
    ])
      m.bar(
        [
          [x, 0, z],
          [x, 2.6, z],
        ],
        0.24,
        paint("#f3f1ec", 0.5),
        8,
      );
    letters(m, "DRIVEN", [-1.8, 2.9, 2.52], 0, {
      high: 0.36,
      color: "#2a2622",
      space: 0.12,
    });
    letters(m, "Forbes", [2, 3, 2.52], 0, {
      high: 0.3,
      color: "#2a2622",
      font: "roman",
    });
    letters(m, "GLOBAL PROPERTIES", [2, 2.66, 2.52], 0, {
      high: 0.12,
      color: "#2a2622",
    });
    picture(m, [3.2, 1.35, 2.3], 0, {
      w: 1.1,
      h: 2,
      seed: 2,
      colors: ["#6f8fd0", "#f0d8c0"],
      glow: 1,
    });
  });
  s.at([-631, 8.6], 40, () =>
    kiosk(m, [0, 0, 0], 0, {
      size: [5, 3, 3],
      wall: "panels",
      color: "#d49a9c",
      edge: "#e7b9b6",
      rim: 0.6,
      cases: [
        { w: 4.4, h: 1.7, y: 0.7, goods: ["#c98a5a", 0.2, 0.2, 0.7] },
        { side: 1, w: 2.4, h: 1.7, y: 0.7, goods: ["#c98a5a", 0.2, 0.2, 0.7] },
        { side: 2, w: 4.4, h: 1.7, y: 0.7, goods: ["#c98a5a", 0.2, 0.2, 0.7] },
        { side: 3, w: 2.4, h: 1.7, y: 0.7, goods: ["#c98a5a", 0.2, 0.2, 0.7] },
      ],
    }),
  );
  for (const [p, to] of [
    [[-640, -7], 120],
    [[-574.6, -19.6], 60],
    [[-700, -52], 130],
  ] as [Point, number][])
    s.at(p, to, () =>
      totem(m, [0, 0, 0], 0, {
        w: 1.1,
        h: 2.6,
        deep: 0.45,
        color: "#15284a",
        side: "thebeach.ae",
        rows: [
          { words: "THE BEACH    North 1", high: 0.07 },
          { rule: true },
          { words: "Buffalo Wild Wings", high: 0.055 },
          { words: "Roxy Cinemas", high: 0.055 },
          { words: "Adventure HQ", high: 0.055 },
          { rule: true },
          { words: "Toilets & Baby Changing Room", high: 0.045 },
          { words: "Parking", high: 0.045 },
        ],
      }),
    );
  // Cable with small lamps over the square.
  const [a, b, c] = [
    [-600, -8.4],
    [-606, 22],
    [-641, -15],
  ].map((q) => s.p(q as Point));
  for (const [p, q] of [
    [a, b],
    [c, b],
  ])
    bulbs(
      m,
      [
        [p[0], 8.6, p[1]],
        [(p[0] + q[0]) / 2, 8, (p[1] + q[1]) / 2],
        [q[0], 8.6, q[1]],
      ],
      { gap: 2.2 },
    );
}

/** North of the roundabout: tables under palms, a tall black guide, coffee. */
function picnic(s: Stage) {
  const { m } = s;
  s.at([-566, -28.4], 128, () => {
    for (let i = 0; i < 5; i++)
      for (const z of [-2.7, 2.7])
        picnicTable(m, [-7.6 + i * 3.8, 0, z + (i % 2) * 0.5], 0, {
          long: 2,
          frame: "#f1f0ec",
          wood: "#c39a63",
        });
    for (const [x, z] of [
      [-5.7, 0],
      [-1.9, 0.4],
      [1.9, 0],
      [5.7, 0.4],
    ])
      parasol(m, [x, 0, z], 0.3, {
        wide: 3,
        color: "#efece5",
        closed: true,
        foot: "plate",
      });
    bulbs(
      m,
      [
        [-9, 6.4, -4.6],
        [0, 5.8, 0],
        [9, 6.4, 4.6],
      ],
      { gap: 0.8 },
    );
    bulbs(
      m,
      [
        [-9, 6.4, 4.6],
        [0, 5.8, 0],
        [9, 6.4, -4.6],
      ],
      { gap: 0.8 },
    );
  });
  s.at([-557.6, -19.6], 45, () => {
    m.box([0, 0, 0], [1.1, 3.8, 0.3], ink);
    for (const t of [0, Math.PI])
      m.at(0, 0, 0, t, () =>
        rows(
          m,
          [0, 2.25, 0.152],
          0,
          [0.92, 2.9],
          [
            { words: "THE BEACH JBR", high: 0.1 },
            { shapes: ["arrow"], high: 0.18 },
            { words: "The Beach", high: 0.075 },
            { words: "North Parking", high: 0.075 },
            { words: "Roxy Cinema Parking", high: 0.075 },
            { shapes: ["arrow"], high: 0.18 },
            { words: "Drop Off", high: 0.075 },
            { words: "Valet Parking", high: 0.075 },
            { words: "Bla Bla Valet Parking", high: 0.075 },
            { words: "The Beach South Parking", high: 0.075 },
            { words: "Pavilion at The Beach", high: 0.075 },
          ],
        ),
      );
  });
  s.at([-571.6, -38.6], 140, () => {
    // White box with round windows in golden rings.
    const white = paint("#efece6", 0.5);
    m.box([0, 0, 0], [9, 3.1, 4], white);
    m.box([0, 3.1, 0], [9.2, 0.3, 4.2], paint("#f6f4ef", 0.5));
    for (const x of [-3, 0, 3]) {
      shape(m, "disc", [x, 1.75, 2.03], 0, { size: 1.9, color: "#c9a051" });
      shape(m, "disc", [x, 1.75, 2.05], 0, {
        size: 1.66,
        color: "#3a2f28",
        layer: 1,
      });
    }
    letters(m, "% ARABICA", [0, 3.25, 2.12], 0, {
      high: 0.2,
      color: "#2a2826",
    });
    m.at(4.51, 0, 0, Math.PI / 2, () =>
      letters(m, "%", [0, 1.8, 0.02], 0, { high: 1.1, color: "#2a2826" }),
    );
    m.box([-6.4, 0, 0], [2.6, 2.4, 2.6], louvres("#d9d6cd", 2.6, 0.14));
  });
  for (const p of [
    [-552.4, -15.4],
    [-554.8, -13.4],
    [-557.4, -11.8],
    [-560.2, -10.6],
  ] as Point[]) {
    const [x, z] = s.p(p);
    bollard(m, [x, 0.21, z], { kind: "steel", ring: "#f0c419" });
  }
  sail(s, [-570.8, -15.2], 0.6, "#d2502a", "BABUSHKA Pavilion");
}

/** Bricks, clipped blocks, the green booth and the copper sign of the hotel. */
function forecourt(s: Stage) {
  const { m } = s;
  s.pave(
    [
      [-541.6, -25],
      [-529.4, -40.4],
      [-529.2, -48.6],
      [-552, -68],
      [-566, -52.4],
    ],
    paved("#8d5a58", 0.2, 0.1, 0.35),
    0.226,
  );
  for (const [k, p] of (
    [
      [-534.4, -44.6],
      [-539, -41.4],
      [-541, -49.6],
      [-545.4, -46],
      [-546.8, -54.4],
      [-551.4, -50.8],
    ] as Point[]
  ).entries()) {
    const [x, z] = s.p(p);
    clipped(m, [x, 0.226, z], 0.86, { long: 3, wide: 2, high: 0.75, seed: k });
  }
  s.at([-538.4, -26.6], 130, () => {
    const copper = metal("#d8b79a", 0.35);
    m.box([0, 0, 0], [2, 0.4, 1.4], paint("#efece6", 0.3));
    for (let i = 0; i < 6; i++)
      m.box([0, 0.4 + i * 0.3, 0], [0.62, 0.24, 0.32], copper);
    m.box([0, 2.1, 0], [1.9, 1.7, 0.24], copper);
    m.box([0.2, 3.8, 0], [0.7, 0.55, 0.2], copper, 0, 0);
    for (const t of [0, Math.PI])
      m.at(0, 0, 0, t, () => {
        letters(m, "Hilton", [0, 3.05, 0.13], 0, {
          high: 0.42,
          color: "#1d4fa0",
          font: "roman",
          deep: 0.03,
        });
        letters(m, "DUBAI JUMEIRAH", [0, 2.68, 0.13], 0, {
          high: 0.13,
          color: "#1d4fa0",
        });
        letters(m, "هيلتون دبي جميرا", [0, 2.36, 0.13], 0, {
          high: 0.18,
          color: "#1d4fa0",
        });
      });
  });
  s.at([-556.6, -40.6], 130, () => {
    const green = paint("#2fae3f", 0.6);
    m.box([0, 0, 0], [2.4, 0.9, 2], green);
    m.box([0, 0.9, 0], [2.3, 1.3, 1.9], paint("#9fd8c0", 0.7));
    m.box([0, 2.2, 0], [2.8, 0.34, 2.4], green);
    for (const [x, z] of [
      [-1.15, 0.95],
      [1.15, 0.95],
      [-1.15, -0.95],
      [1.15, -0.95],
    ])
      m.box([x, 0.9, z], [0.1, 1.3, 0.1], green);
    letters(m, "GreenParking", [0, 2.37, 1.22], 0, {
      high: 0.17,
      color: "#ffffff",
    });
  });
  s.at([-545, -33], 130, () =>
    notice(
      m,
      {
        w: 1.3,
        h: 0.9,
        color: "#efe8da",
        rows: [
          { words: "Hilton", high: 0.16, color: "#1d4fa0", font: "roman" },
          { words: "P   Parking For Hotel", high: 0.08, color: "#1d3f80" },
          { words: "Guests Only", high: 0.08, color: "#1d3f80" },
          { words: "مواقف لنزلاء الفندق فقط", high: 0.09, color: "#1d3f80" },
        ],
      },
      [0, 3, 0],
      0,
      { post: 3, twice: true },
    ),
  );
  for (const p of [
    [-548, -58],
    [-557, -47],
  ] as Point[]) {
    const [x, z] = s.p(p);
    potted(m, [x, 0.23, z], {
      shape: "cube",
      wide: 2.4,
      high: 0.7,
      color: "#e3d9c5",
      plant: "bush",
      grows: { wide: 2.4, high: 1.2 },
    });
  }
}

export const square = new Stage(MIDDLE).place;
export function beachSquare() {
  const s = new Stage(MIDDLE);
  name(s);
  cinema(s);
  lane(s);
  picnic(s);
  forecourt(s);
  return s.build();
}
