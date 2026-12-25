// The promenade of The Beach: small grey cubes with wide arcs that dissolve like
// pixels, lamps with a tilted white disc, masts with cameras, palms in steel grates,
// blocks to sit on, guide slabs and tall screens; hedges, tropical plants and a white
// beach house on the side of the sea; at the southern end the painted wall below the
// Pavilion. Order and sizes come from two walks along it, at sunset and by night.
import {
  bank,
  facing,
  ink,
  kerbStone,
  row,
  shore,
  strip,
  WALK,
} from "./beach-kit";
import { diamonds, washed } from "./blue-skin";
import { lamp, louvres, metal, paint, stone, type Vec } from "./coat";
import { rubble } from "./jbr-front-kit";
import { outward, PLAN } from "./jbr-kit";
import { Stage } from "./jbr-stage";
import type { Point } from "./kit";
import { plant, potted, tree } from "./street-green";
import {
  bench,
  bin,
  cameraPost,
  type KioskLook,
  kiosk,
  lampPost,
  parasol,
} from "./street-kit";
import {
  binGroup,
  board,
  letters,
  notice,
  screen,
  shape,
  totem,
} from "./street-signs";

/** Palms between the walk and the track, in metres along the promenade. */
const PALMS = [
  88, 101, 116, 128, 139, 150.5, 163, 176, 189, 202, 213, 224, 235, 246, 257,
  269, 282, 295, 308, 321, 333, 345, 357, 368.5, 380, 392, 403, 414, 425, 437,
  449, 462, 475, 487, 500, 512.5, 525, 536, 547, 557.5, 569,
];
/** Tall screens: along, inland, colours of what they show. */
const SCREENS: [number, number, [string, string]][] = [
  [169, 5.6, ["#0f4a7a", "#e7b35a"]],
  [297, 11, ["#8f1f24", "#f0b32c"]],
  [345.5, 6, ["#1f8fae", "#f2e3c0"]],
  [394, 8.2, ["#1c7fb8", "#f4d9a0"]],
  [429, 7.6, ["#7a2f6a", "#f0a04a"]],
  [560, -14, ["#2aa3a8", "#f3ead2"]],
];
const GUIDES: [number, string][] = [
  [132, "North 1"],
  [221, "North 2"],
  [304.5, "Central"],
  [351, "Central"],
  [389, "Central"],
  [471, "South 1"],
  [552, "South 2"],
  [588, "South 2"],
];
/** Masts with cameras, in gaps between two palms that have no bench. */
const CAMERAS = [98, 156.5, 182, 217, 263, 314.5, 376, 419.5, 481, 530.5, 578];
/** Ends of the four stretches it is built in. */
const CUTS = [62, 200, 330, 462, 596];

const between = (list: number[], a: number, b: number) =>
  list.filter((x) => x >= a && x < b);

/** Cubes over the whole width, and arcs that swing from the steps to the track. */
function floor(s: Stage, s0: number, s1: number) {
  const { m } = s;
  const ring = [...shore(s0, s1, -3.5), ...shore(s1, s0, 4.8)];
  s.pave(ring, diamonds("#737a88", "#8f97a5", 0.1, 0.32), WALK);
  for (let k = Math.ceil(s0 / 9.4); k * 9.4 < s1 - 9; k++) {
    const from = k * 9.4 + ((k * 7) % 4) * 0.6;
    const wide = 1.1 + ((k * 5) % 3) * 0.6;
    const side = (e: number) =>
      Array.from({ length: 10 }, (_, i): Point => {
        const t = i / 9;
        const w = wide * (0.5 + 0.7 * Math.sin(t * Math.PI));
        return bank(from + 8 * t ** 1.7 + e * w, 4.7 - 8.1 * t);
      });
    s.pave(
      [...side(-0.5), ...side(0.5).reverse()],
      diamonds(k % 3 ? "#565d6c" : "#a7adb8", "#858d9c", 0.1, 0.42),
      WALK + 0.013,
    );
  }
  // Steel grates round the palms, with a white floor light in one corner.
  for (const at of between(PALMS, s0, s1)) {
    const [x, z] = s.p(bank(at, -2.6));
    m.at(x, WALK + 0.013, z, facing(at), () => {
      for (const [u, v, w, d] of [
        [0, 0.72, 2.1, 0.62],
        [0, -0.72, 2.1, 0.62],
        [0.72, 0, 0.62, 0.84],
        [-0.72, 0, 0.62, 0.84],
      ])
        m.box([u, 0, v], [w, 0.012, d], louvres("#3b3d40", 2, 0.09, 0.4));
      m.box([0.82, 0.012, 0.82], [0.22, 0.02, 0.22], lamp("#fff4dc", 0.9));
    });
  }
}

/** Everything that stands in rows along the walk. */
function rows(s: Stage, s0: number, s1: number) {
  const { m } = s;
  const at = (
    a: number,
    d: number,
    build: () => void,
    sea = true,
    turn = 0,
  ) => {
    const [x, z] = s.p(bank(a, d));
    m.at(x, WALK, z, facing(a, sea) + turn, build);
  };
  for (let a = Math.ceil(s0 / 16) * 16; a < s1; a += 16)
    at(a, 4.95, () => lampPost(m, [0, 0, 0], 0, "disc", { high: 4.3 }));
  between(CAMERAS, s0, s1).forEach((a, i) => {
    at(a, -2.9, () => {
      cameraPost(m, [0, 0, 0], 0, { high: 5.5, cams: 3 });
      if (i % 2) m.box([0, 0, 0.22], [0.5, 0.7, 0.3], paint("#8f9396", 0.1));
    });
  });
  for (const a of between([135.5, 238.5], s0, s1))
    at(a, -2.9, () => {
      m.box([0, 0, 0], [0.09, 3.9, 0.09], metal("#a4a8ab", 0.1));
      for (const e of [0, Math.PI])
        m.at(0, 3.1, 0, Math.PI / 2 + e, () =>
          notice(m, "assembly", [0, 0, 0.06], 0, { scale: 1.1 }),
        );
    });
  between(PALMS, s0, s1).forEach((a, i) => {
    if (i % 2) return;
    at(a + 4.6, -2.7, () => {
      bench(m, [0, 0, 0], 0, {
        kind: "ledge",
        long: 2.4,
        deep: 0.5,
        color: "#6d6f73",
        foot: "#5f6165",
      });
      bin(m, [1.9, 0, 0], 0, { kind: "box", color: "#4c5257" });
    });
  });
  for (const a of between([242, 372, 508, 573], s0, s1))
    at(a, -3, () => binGroup(m, [0, 0, 0], 0, { wide: 0.44, body: "#46525a" }));
  // Low lamps on the side of the sea.
  for (let a = Math.ceil(s0 / 12) * 12 + 5; a < s1; a += 12)
    if (a > 300)
      at(a, -7.7, () => lampPost(m, [0, 0, 0], 0, "low", { color: "#4b3830" }));
  for (const [a, name] of GUIDES)
    if (a >= s0 && a < s1)
      at(
        a,
        -2.9,
        () =>
          totem(m, [0, 0, 0], 0, {
            w: 1.1,
            h: 2.6,
            deep: 0.45,
            color: "#15284a",
            side: "thebeach.ae",
            rows: [
              { words: `THE BEACH    ${name}`, high: 0.07 },
              { rule: true },
              { words: "ذا بيتش", high: 0.08 },
              { words: "The Cheesecake Factory", high: 0.055 },
              { words: "Pavilion at The Beach", high: 0.055 },
              { words: "Roxy Cinemas", high: 0.055 },
              { rule: true },
              { words: "Toilets & Baby Changing Room", high: 0.045 },
              { words: "Parking", high: 0.045 },
            ],
          }),
        true,
        Math.PI / 2,
      );
  for (const [a, d, colors] of SCREENS)
    if (a >= s0 && a < s1)
      at(
        a,
        d,
        () => {
          m.box([0, 0, 0], [2.6, 0.16, 1.7], kerbStone);
          m.box([0, 0.16, 0], [2, 0.16, 1.1], kerbStone);
          tallScreen(s, [0, 0.32, 0], colors, Math.round(a));
        },
        true,
        -Math.PI / 2,
      );
}

/** Black case with a picture on its front, ribs on its sides, the name below. */
export function tallScreen(
  s: Stage,
  at: Vec,
  colors: [string, string],
  seed: number,
) {
  screen(s.m, at, 0, {
    w: 1.5,
    h: 3.3,
    foot: 0.75,
    deep: 0.5,
    color: "#1d1e20",
    seed,
    colors,
    glow: 1,
  });
  letters(s.m, "THE BEACH", [at[0], at[1] + 0.42, at[2] + 0.27], 0, {
    high: 0.1,
    color: "#e9e9e6",
  });
}

/** Hedges, reeds and restaurants on the sand, from north to south. */
function seaside(s: Stage, s0: number, s1: number) {
  const { m } = s;
  const has = (a: number) => a >= s0 && a < s1;
  if (has(212)) {
    row(
      s,
      [216, 256],
      -8.4,
      { wide: 1.4, high: 0.6, green: "ficus", seed: 3 },
      0.1,
    );
    row(
      s,
      [218, 252],
      -11.4,
      { wide: 1.4, high: 0.6, green: "ficus", seed: 4 },
      0.1,
    );
  }
  // Banana leaves, canna and strelitzia, taller than people.
  const belt = (a: number, b: number, high: number) => {
    for (let x = Math.max(a, s0), i = 0; x < Math.min(b, s1); x += 1.5, i++) {
      const [u, v] = s.p(bank(x, -8.6 - (i % 2) * 1.1));
      const y = 0.1;
      plant(m, [u, y, v], (["paradise", "areca", "flowers"] as const)[i % 3], {
        wide: 1.5,
        high: high * (0.85 + ((i * 7) % 5) * 0.07),
        petals: ["yellow", "orange"],
        green: "ficus",
        seed: i,
      });
    }
  };
  belt(322, 332, 2);
  belt(341, 384, 2);
  belt(428, 460, 1.4);
  if (has(337)) smoky(s);
  if (has(390)) mehzcla(s);
  if (has(506)) {
    for (const [a, b] of [
      [508, 520],
      [521, 533],
    ])
      strip(s, [a, b], [-8.3, -10.6], {
        kerb: 0.2,
        high: 0.95,
        green: "straw",
        petals: ["pink"],
        bloom: 0.12,
        seed: a,
      });
    row(s, [507, 534], -11.4, { wide: 0.8, high: 0.5, green: "ficus" }, 0.1);
    strip(s, [535, 552], [-8, -10], {
      kerb: 0.3,
      high: 0.4,
      petals: ["white"],
      green: "ficus",
      seed: 8,
    });
  }
}

/** A white band that turns over itself like a ribbon, the gate of a beach bar. */
function smoky(s: Stage) {
  const { m } = s;
  const shell = washed("#f0efeb", "#b9a2ff", 0.9, {
    at: 0,
    foot: true,
    fall: 6,
    w: 9,
    h: 9,
  });
  const rock = rubble();
  const [x, z] = s.p(bank(337, -10.2));
  m.at(x, 0.1, z, facing(337), () => {
    // From the rock at the track up to a sharp crest, then level to the sea.
    const path: Vec[] = [
      [2.6, 0.7, 0],
      [2.35, 1.8, -0.1],
      [2.5, 3, -0.3],
      [1.7, 4, -0.5],
      [0.2, 3.75, -0.6],
      [-1.8, 3.2, -0.8],
      [-3.4, 2.3, -1],
      [-4.4, 1, -1.1],
    ];
    const n = path.length - 1;
    m.sheet(
      28,
      6,
      (u, v): Vec => {
        const t = u * n;
        const i = Math.min(Math.floor(t), n - 1);
        const f = t - i;
        const p = [0, 1, 2].map((k) => {
          const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map(
            (q) => path[Math.min(Math.max(q, 0), n)][k],
          );
          return (
            0.5 *
            (2 * b +
              (c - a) * f +
              (2 * a - 5 * b + 4 * c - d) * f * f +
              (3 * b - a - 3 * c + d) * f ** 3)
          );
        });
        const [q, w] = [path[i], path[i + 1]];
        const l = Math.hypot(w[0] - q[0], w[1] - q[1]) || 1;
        const [nx, ny] = [-(w[1] - q[1]) / l, (w[0] - q[0]) / l];
        // The band is wide and thin, and turns by half on its way.
        const twist = 0.4 + u * 2.6;
        const a = v * Math.PI * 2;
        const [g, h] = [Math.cos(a) * 0.62, Math.sin(a) * 0.16];
        const [e, o] = [
          g * Math.cos(twist) - h * Math.sin(twist),
          g * Math.sin(twist) + h * Math.cos(twist),
        ];
        return [p[0] + nx * o, p[1] + ny * o, p[2] + e];
      },
      shell,
    );
    for (const [u, v, w] of [
      [2.6, 0, 1.5],
      [-4.4, -1.1, 1.3],
    ])
      m.tower(
        [
          {
            y: 0,
            p: [
              [u - w / 2, v - 0.55],
              [u + w / 2, v - 0.5],
              [u + w / 2, v + 0.5],
              [u - w / 2, v + 0.6],
            ],
          },
          {
            y: 0.85,
            p: [
              [u - w / 3, v - 0.35],
              [u + w / 3, v - 0.4],
              [u + w / 3, v + 0.35],
              [u - w / 3, v + 0.4],
            ],
          },
        ],
        rock,
        rock,
      );
    for (const [f, off] of [
      [0, 0.1],
      [Math.PI, -1.05],
    ] as Point[]) {
      letters(m, "SMOKY", [0.5, 3.45, off + (f ? 0 : 0.1)], f, {
        high: 0.62,
        color: "#f4f1ec",
        deep: 0.14,
        side: "#6a4aa0",
        light: "front",
        font: "heavy",
      });
      letters(m, "beach", [0.9, 2.72, off + (f ? 0 : 0.1)], f, {
        high: 0.42,
        color: "#f4f1ec",
        font: "script",
        light: "front",
      });
    }
    board(m, [5, 1, 0.6], 0.3, {
      w: 1,
      h: 1.5,
      color: "#2c4f6e",
      rows: [
        { words: "SMOKY", high: 0.2 },
        { words: "beach", high: 0.14, font: "script" },
      ],
    });
  });
}

/** Low white restaurant on the sand behind a wall with a wavy top. */
function mehzcla(s: Stage) {
  const { m } = s;
  const white = paint("#efece4", 0.4);
  const [a, b] = [387, 424];
  const n = 24;
  const line = shore(a, b, -11.2, (b - a) / n).map((q) => s.p(q));
  m.sheet(
    n,
    1,
    (u, v): Vec => {
      const [x, z] = line[Math.round(u * n)];
      return [x, 0.1 + v * (1 + 0.16 * Math.sin(u * 17)), z];
    },
    white,
  );
  m.sheet(
    n,
    1,
    (u, v): Vec => {
      const [x, z] = s.p(bank(b - (b - a) * u, -11.55));
      return [x, 0.1 + v * (1 + 0.16 * Math.sin((1 - u) * 17)), z];
    },
    white,
  );
  strip(s, [a, b], [-11.5, -12.6], {
    kerb: 0.72,
    high: 0.75,
    petals: ["magenta"],
    green: "ficus",
    bloom: 0.25,
    seed: 5,
  });
  const [x, z] = s.p(bank(395, -11.17));
  m.at(x, 0.1, z, facing(395, false), () =>
    letters(m, "MEHZCLA", [0, 0.5, 0], 0, {
      high: 0.34,
      color: "#4a4038",
      deep: 0.03,
    }),
  );
  // The house: dark windows under a flat white roof, a pergola with reeds.
  const [cx, cz] = s.p(bank(404, -20));
  m.at(cx, 0.1, cz, facing(404, false), () => {
    m.box([-6, 0, 0], [16, 2.7, 6], paint("#e9e5db", 0.35));
    m.box([-6, 1, 3.02], [15, 1.2, 0.05], paint("#262a2c", 0.6));
    m.box([-6, 2.7, 0], [17.6, 0.3, 7.6], white);
    for (let k = 0; k < 4; k++)
      for (const e of [-2.4, 2.4])
        m.box([4.4 + k * 3.6, 0, e], [0.14, 2.9, 0.14], ink);
    m.box([9.8, 2.9, 0], [12, 0.1, 6], louvres("#a88f62", 3, 0.11, 0.5));
    for (const k of [0, 1, 2, 3])
      parasol(m, [4 + k * 3.8, 0, -7], 0.3, {
        wide: 3,
        color: "#efeadf",
        shape: "round",
      });
  });
  // Dark clay jars with olives at the gate.
  for (const k of [0, 1.7, 3.4]) {
    const [u, v] = s.p(bank(426.4 + k, -10.6));
    potted(m, [u, 0.1, v], {
      shape: "jar",
      wide: 1,
      high: 0.9,
      color: "#26262a",
      made: "clay",
    });
    tree(m, [u, 0.9, v], "olive", {
      high: 1.9,
      wide: 1.5,
      seed: Math.round(k),
    });
  }
}

/** Sturdy little houses that stand on the promenade all year, and a few stalls. */
function shops(s: Stage, s0: number, s1: number) {
  const { m } = s;
  const place = (
    a: number,
    d: number,
    build: () => void,
    sea = false,
    turn = 0,
  ) => {
    if (a < s0 || a >= s1) return;
    const [x, z] = s.p(bank(a, d));
    m.at(x, 0.15, z, facing(a, sea) + turn, build);
  };
  // Container of light blue corrugated steel with hatches.
  place(211, -13, () => {
    m.box([0, 0, 0], [6, 2.6, 2.4], louvres("#7fb6cf", 6, 0.2));
    m.box([0, 1, 1.22], [4.6, 1.1, 0.06], paint("#23333c", 0.7));
    m.box([0, 2.15, 1.7], [4.8, 0.08, 1], paint("#7fb6cf", 0.2));
    m.box([0, 2.58, 1.23], [6, 0.05, 0.05], lamp("#3fe0ff", 0.9));
  });
  // White bar with a flat roof behind a hedge.
  place(226, -20, () => {
    m.box([0, 0, 0], [8, 1.1, 0.7], paint("#efece4", 0.4));
    m.box([0, 0, -2], [8, 2.5, 0.2], paint("#dcd7cb", 0.4));
    m.box([0, 2.7, -0.8], [9, 0.24, 4.4], paint("#f3f1ec", 0.4));
    for (const e of [-4.2, 4.2]) m.box([e, 0, 1.1], [0.14, 2.7, 0.14], ink);
  });
  // Glass house with dark red frames and a curved roof edge.
  place(247, -13.4, () => {
    m.box([0, 0, 0], [8, 0.12, 4], paint("#4a4a48"));
    m.box([0, 0.12, 0], [7.8, 2.9, 3.8], paint("#d9b98a", 0.8));
    for (let k = 0; k <= 5; k++)
      for (const e of [-1.92, 1.92])
        m.box(
          [-3.9 + k * 1.56, 0.1, e],
          [0.1, 2.95, 0.1],
          paint("#6d1622", 0.3),
        );
    m.box([0, 3.02, 0], [8.5, 0.42, 4.5], paint("#e3d3b4", 0.5));
  });
  // Tattoo cabin of dark boards with a black band.
  place(487, -10.6, () => {
    m.box([0, 0, 0], [7.4, 2.3, 2.8], louvres("#4b3226", 7.4, 0.16));
    m.box([0, 2.3, 0], [7.8, 0.7, 3.2], paint("#17181a", 0.2));
    m.box([1.2, 0.4, 1.42], [3.6, 1.7, 0.04], paint("#d8d2c6", 0.8));
    for (const [x, t] of [
      [0, 0],
      [0, Math.PI],
    ])
      m.at(x, 0, 0, t, () => {
        letters(m, "TATTOO", [-1.4, 2.62, 1.61], 0, {
          high: 0.32,
          color: "#ffffff",
          light: "front",
        });
        letters(m, "تاتو", [1.8, 2.62, 1.61], 0, {
          high: 0.36,
          color: "#ffffff",
          light: "front",
        });
        shape(m, "star", [0.4, 2.65, 1.61], 0, {
          size: 0.34,
          color: "#f3c51c",
        });
      });
  });
  // Stalls of the season, kept plain: round frames, boxes of glass, a red counter.
  const box = (look: KioskLook) => () => kiosk(m, [0, 0, 0], 0, look);
  const glass = (item: string): KioskLook["cases"] => [
    { w: 2.6, h: 1.7, y: 0.8, goods: [item, 0.24, 0.3, 0.9] },
    { side: 1, w: 1.9, h: 1.7, y: 0.8, goods: [item, 0.24, 0.3, 0.9] },
    { side: 2, w: 2.6, h: 1.7, y: 0.8, goods: [item, 0.24, 0.3, 0.9] },
    { side: 3, w: 1.9, h: 1.7, y: 0.8, goods: [item, 0.24, 0.3, 0.9] },
  ];
  place(
    154,
    -1.2,
    box({
      size: [4.4, 3, 2.8],
      wall: "panels",
      color: "#efece6",
      edge: "#f3f1ec",
      cases: glass("#c9ccd0"),
    }),
  );
  place(
    181,
    -1,
    box({
      size: [4, 3, 2.6],
      wall: "panels",
      color: "#b3188c",
      edge: "#b3188c",
      cases: glass("#e6c04a"),
    }),
    false,
    0.2,
  );
  place(
    196,
    -0.4,
    box({
      size: [3, 3, 2.6],
      wall: "panels",
      color: "#1f4a3c",
      edge: "#1f4a3c",
      glow: "",
      cases: glass("#d0672c"),
    }),
  );
  place(
    251,
    -0.6,
    box({
      size: [4, 2.9, 2.4],
      wall: "panels",
      color: "#b3202c",
      edge: "#a51c28",
      cases: glass("#8f5a34"),
    }),
  );
  place(
    289,
    -0.4,
    box({
      size: [4.4, 3.3, 3.4],
      wall: "panels",
      color: "#6d5b4a",
      edge: "#5d4c3d",
      cases: glass("#c9a86a"),
    }),
  );
  place(
    402,
    0.4,
    box({
      size: [3.6, 3.1, 3.4],
      wall: "panels",
      color: "#5b4a40",
      edge: "#8f8c86",
      cases: glass("#a8d0d8"),
    }),
  );
}

/** One of the four stretches of the promenade. */
function stretch(k: number) {
  const [s0, s1] = [CUTS[k], CUTS[k + 1]];
  const s = new Stage(bank((s0 + s1) / 2), 100);
  floor(s, s0, s1);
  rows(s, s0, s1);
  seaside(s, s0, s1);
  shops(s, s0, s1);
  if (k === 3) lawns(s);
  return s.build();
}

/** Lawn, broad steps and paths at the southern end, before the playground. */
function lawns(s: Stage) {
  const { m } = s;
  const lawn = [...shore(555, 590, -7.6, 5)].concat([
    [-1030, 322],
    [-1036, 306],
    [-1022, 294],
    [-1004, 286],
    [-994, 284],
  ]);
  m.solid(
    outward(lawn.map((q) => s.p(q))),
    0,
    0.3,
    stone("#8d8a84", 0.1),
    paint("#6f9440", 0.2),
  );
  // Three steps with a warm line of light under each edge.
  for (let i = 0; i < 3; i++) {
    const d = -7.4 - i * 0.45;
    const ring = [...shore(538, 553, d), ...shore(553, 538, d - 0.5)];
    m.solid(
      outward(ring.map((q) => s.p(q))),
      0,
      0.3 - i * 0.09,
      lamp("#ffcf95", 0.5),
      stone("#c9c3b6", 0.3),
    );
  }
  // Oval of artificial grass on the sand, with a rim of pale stone.
  const oval = (a: number, b: number): Point[] =>
    Array.from({ length: 28 }, (_, i): Point => {
      const t = (i / 28) * Math.PI * 2;
      const [u, v] = [Math.cos(t) * a, Math.sin(t) * b];
      return s.p([-1036 + u * 0.75 - v * 0.66, 272 - u * 0.66 - v * 0.75]);
    });
  m.solid(outward(oval(19.6, 8.8)), 0, 0.32, kerbStone, kerbStone);
  m.plate({ y: 0.34, p: outward(oval(19, 8.2)) }, paint("#3fa04a", 0.3));
  // Path of large pale slabs, and one of dark bricks beside it.
  const path: Point[] = [
    [-990, 285],
    [-1002, 282],
    [-1016, 284],
    [-1030, 290],
    [-1042, 296],
  ];
  const beside = (d0: number, d1: number) => {
    const side = (d: number) =>
      path.map((q, i): Point => {
        const [a, b] = [path[Math.max(i - 1, 0)], path[Math.min(i + 1, 4)]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [q[0] - ((b[1] - a[1]) / l) * d, q[1] + ((b[0] - a[0]) / l) * d];
      });
    return [...side(d0), ...side(d1).reverse()];
  };
  s.pave(beside(0, 2.6), stone("#c4beb1", 0.3), 0.31);
  s.pave(beside(-2.6, -0.1), diamonds("#5b5e66", "#6b6f78", 0.2, 0.4), 0.31);
  const palm = s.p(bank(566, -9));
  m.box([palm[0], 6, palm[1]], [0.3, 0.4, 0.3], paint("#1b1c1d", 0.6));
}

export const PROMENADES = [0, 1, 2, 3].map((k) => {
  const [x, z] = bank((CUTS[k] + CUTS[k + 1]) / 2);
  return {
    name: `The Beach, promenade ${k + 1}`,
    at: [x + PLAN[0], z + PLAN[1]] as Point,
    build: () => stretch(k),
  };
});
