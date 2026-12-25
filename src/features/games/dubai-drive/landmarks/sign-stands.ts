// Menu stands, folding boards, bins with words, posters, screens and signposts.
import { lamp, louvres, type Model, metal, paint, type Vec } from "./coat";
import {
  letters,
  picture,
  type Row,
  rows,
  shape,
  WHITE,
  widthOf,
} from "./sign-letters";
import type { Shape } from "./sign-shapes";
import { pool, shade } from "./street-core";
import { block, faces, lathe, near, post } from "./street-shapes";

/** Board of a menu on a foot of its own, leaning back a little. */
export function menuStand(
  m: Model,
  at: Vec,
  turn = 0,
  {
    w = 0.45,
    h = 0.62,
    high = 1.25,
    color = "#2a2622",
    paper = "#efe8d8",
    lit = false,
    rows: list = MENU,
  }: {
    w?: number;
    h?: number;
    high?: number;
    color?: string;
    paper?: string;
    lit?: boolean;
    rows?: Row[];
  } = {},
) {
  const f = paint(color, 0.1);
  m.at(...at, turn, () => {
    block(m, [0, 0, 0], [w * 0.9, 0.025, 0.36], f);
    post(m, [0, 0.025, -0.04], 0.045, high - h * 0.6, f);
    m.box([0, high - h, 0], [w + 0.05, h + 0.05, 0.035], f);
    m.box(
      [0, high - h + 0.025, 0.02],
      [w, h, 0.022],
      lit ? lamp(paper, 0.8) : paint(paper, 0.14),
    );
    rows(m, [0, high - h / 2 + 0.025, 0.031], 0, [w, h], list);
    shade(m, [0, 0, 0], w * 0.9, 0.36);
  });
}

/** One opening of a group of bins. */
export interface Waste {
  color: string;
  words?: string;
  arabic?: string;
  sign?: Shape;
}

const WASTE: Waste[] = [
  {
    color: "#6b4a35",
    words: "General waste",
    arabic: "نفايات عامة",
    sign: "cup",
  },
  {
    color: "#2e8f4d",
    words: "Recyclables",
    arabic: "قابل للتدوير",
    sign: "recycle",
  },
];

/** Bins side by side in one box: an opening, a colour, a sign and words for each. */
export function binGroup(
  m: Model,
  at: Vec,
  turn = 0,
  {
    parts = WASTE,
    wide = 0.52,
    high = 1.15,
    deep = 0.55,
    body = "#474b4e",
    name = "",
    ink = WHITE,
  } = {},
) {
  const w = parts.length * wide + 0.08;
  m.at(...at, turn, () => {
    const head = name ? 0.3 : 0.1;
    block(m, [0, 0, 0], [w - 0.08, 0.08, deep - 0.08], paint("#1d1e1f"));
    block(m, [0, 0.08, 0], [w, high - 0.08, deep], paint(body, 0.1), {
      r: 0.012,
    });
    parts.forEach(({ color, words, arabic, sign }, i) => {
      const x = ((i + 0.5) / parts.length - 0.5) * (w - 0.08);
      const z = deep / 2;
      const top = high - head;
      m.box(
        [x, 0.16, z + 0.006],
        [wide - 0.06, top - 0.18, 0.024],
        paint(color, 0.12),
      );
      m.box(
        [x, top - 0.24, z + 0.022],
        [wide * 0.62, 0.15, 0.03],
        paint("#0c0d0d"),
      );
      if (sign)
        shape(m, sign, [x, 0.16 + (top - 0.42) * 0.62, z + 0.019], 0, {
          size: 0.2,
          color: ink,
        });
      rows(
        m,
        [x, 0.16 + (top - 0.42) * 0.18, z + 0.019],
        0,
        [wide - 0.1, 0.13],
        [
          ...(arabic ? [{ words: arabic, high: 0.034, color: ink }] : []),
          ...(words ? [{ words, high: 0.03, color: ink }] : []),
        ],
      );
    });
    if (name)
      letters(m, name, [0, high - 0.16, deep / 2], 0, {
        high: 0.09,
        color: ink,
        wide: Math.min(widthOf(name, { high: 0.09 }), w * 0.86),
      });
    shade(m, [0, 0, 0], w, deep, 0, { dark: 0.55 });
  });
}

/** A menu without the name of a house. */
const menu = (head: string, ink: string): Row[] => [
  { words: "Menu", high: 0.06, font: "script", color: head },
  { rule: true, color: head },
  ...[
    "Mezze",
    "Salads",
    "From the grill",
    "Pasta",
    "Desserts",
    "Juices & coffee",
  ].map(
    (words): Row => ({
      words,
      high: 0.022,
      font: "roman",
      weight: 400,
      color: ink,
    }),
  ),
];

const MENU = menu("#5a2a1a", "#3a2a20");

const CHALK = menu("#f0d9a0", "#efece2");

/** Folding board on the pavement with the same or other rows on its back. */
export function aBoard(
  m: Model,
  at: Vec,
  turn = 0,
  {
    w = 0.6,
    h = 0.95,
    color = "#1f2022",
    frame = "#5b4030",
    rows: list = CHALK,
    back = list,
    art = 0,
    colors = ["#7a2f1a", "#e0a63a"] as [string, string],
  }: {
    w?: number;
    h?: number;
    color?: string;
    frame?: string;
    rows?: Row[];
    back?: Row[];
    art?: number;
    colors?: [string, string];
  } = {},
) {
  const lean = 0.16;
  m.at(...at, turn, () => {
    for (const s of [0, 1])
      m.at(0, 0, 0, s * Math.PI, () => {
        const y = h / 2 + 0.06;
        const z = 0.2 - Math.tan(lean) * y + 0.02;
        block(
          m,
          [0, 0.05, 0.19],
          [w + 0.05, h + 0.02, 0.03],
          paint(frame, 0.12),
          { tilt: -lean },
        );
        // Prints lean with their board: they are set on a wall that leans.
        leaning(m, [0, y, z], lean, (up) => {
          m.box(
            [0, -h / 2 + 0.03, 0],
            [w - 0.04, h - 0.06, 0.014],
            paint(color, 0.14),
          );
          if (art)
            picture(up, [0, h * 0.18, 0.007], 0, {
              w: w - 0.1,
              h: h * 0.42,
              seed: art + s,
              colors,
              glow: 0.25,
            });
          rows(
            up,
            [0, art ? -h * 0.24 : 0, 0.007],
            0,
            [w - 0.08, art ? h * 0.42 : h - 0.1],
            s ? back : list,
          );
        });
      });
    shade(m, [0, 0, 0], w, 0.42);
  });
}

/** Leans everything that `build` puts on a wall at `at` back by `lean`. */
function leaning(m: Model, at: Vec, lean: number, build: (m: Model) => void) {
  const from = m as unknown as {
    far: { position: ArrayLike<number>; normal: ArrayLike<number> }[];
    close: { position: ArrayLike<number>; normal: ArrayLike<number> }[];
  };
  const [a, b] = [from.far.length, from.close.length];
  build(m);
  const [c, s] = [Math.cos(lean), Math.sin(lean)];
  for (const piece of [...from.far.slice(a), ...from.close.slice(b)]) {
    const p = Float32Array.from(piece.position);
    const n = Float32Array.from(piece.normal);
    for (let i = 0; i < p.length; i += 3) {
      const [y, z, ny, nz] = [p[i + 1], p[i + 2], n[i + 1], n[i + 2]];
      p[i] += at[0];
      p[i + 1] = at[1] + y * c + z * s;
      p[i + 2] = at[2] - y * s + z * c;
      n[i + 1] = ny * c + nz * s;
      n[i + 2] = nz * c - ny * s;
    }
    piece.position = p;
    piece.normal = n;
  }
}

export interface PosterLook {
  w?: number;
  h?: number;
  /** Number of its picture, and the two colours it is made of. */
  seed?: number;
  colors?: [string, string];
  frame?: string;
  /** Strength of its own light: posters 0.15, light boxes 0.6, screens 1. */
  glow?: number;
  rows?: Row[];
  /** Where the words stand: a share of the height from its middle. */
  low?: number;
}

/** A framed picture on a wall. */
export function poster(m: Model, at: Vec, turn = 0, look: PosterLook = {}) {
  const {
    w = 0.8,
    h = 1.2,
    seed = 1,
    colors = ["#143a6b", "#e8b04a"],
    frame = "#26272a",
    glow = 0.15,
    low = -0.3,
  } = look;
  m.at(...at, turn, () => {
    if (frame)
      m.box(
        [0, -h / 2 - 0.03, 0.015],
        [w + 0.06, h + 0.06, 0.03],
        paint(frame, 0.08),
      );
    picture(m, [0, 0, frame ? 0.03 : 0.006], 0, {
      w,
      h,
      seed,
      colors,
      glow,
      layer: 0,
    });
    if (look.rows)
      rows(
        m,
        [0, h * low, frame ? 0.034 : 0.01],
        0,
        [w * 0.94, h * 0.4],
        look.rows.map((r) => ({
          light: glow > 0.4 ? ("front" as const) : ("none" as const),
          ...r,
        })),
      );
  });
}

export interface ScreenLook extends PosterLook {
  /** Metres from the ground to the foot of the picture. */
  foot?: number;
  deep?: number;
  color?: string;
  /** A picture on its back as well; else ribs for cooling. */
  twice?: boolean;
}

/** An upright screen that stands on the ground, such as the columns with adverts. */
export function screen(m: Model, at: Vec, turn = 0, look: ScreenLook = {}) {
  const {
    w = 1,
    h = 1.8,
    foot = 0.62,
    deep = 0.32,
    color = "#17181a",
    glow = 1,
  } = look;
  const [wide, high] = [w + 0.14, foot + h + 0.12];
  m.at(...at, turn, () => {
    block(m, [0, 0, 0], [wide + 0.1, 0.05, deep + 0.12], metal("#4a4d50"));
    block(m, [0, 0.05, 0], [wide, high - 0.05, deep], paint(color, 0.08), {
      r: 0.012,
    });
    near(m, () => {
      for (const s of [-1, 1])
        faces(
          m,
          [
            [(s * wide) / 2 + s * 0.012, 0.3, (deep / 2 - 0.05) * s],
            [(s * wide) / 2 + s * 0.012, 0.3, (0.05 - deep / 2) * s],
            [(s * wide) / 2 + s * 0.012, high - 0.2, (0.05 - deep / 2) * s],
            [(s * wide) / 2 + s * 0.012, high - 0.2, (deep / 2 - 0.05) * s],
          ],
          louvres(color, 1, 0.05),
        );
    });
    for (const s of look.twice ? [0, Math.PI] : [0])
      poster(m, [0, foot + h / 2, s ? -deep / 2 : deep / 2], s, {
        ...look,
        w,
        h,
        frame: "",
        glow,
        seed: (look.seed ?? 1) + (s ? 1 : 0),
      });
    shade(m, [0, 0, 0], wide + 0.1, deep + 0.12, 0, { dark: 0.55 });
    pool(m, [0, 0, deep / 2 + 0.6], 5, look.colors?.[1] ?? "#dfe8ff", 0.3);
  });
}

/** A slab with names and arrows, such as the guides of The Beach. */
export function totem(
  m: Model,
  at: Vec,
  turn = 0,
  {
    w = 0.95,
    h = 2.6,
    deep = 0.25,
    color = "#15233f",
    foot = "#1b1c1e",
    rows: list,
    side = "",
    twice = true,
    lit = false,
  }: {
    w?: number;
    h?: number;
    deep?: number;
    color?: string;
    foot?: string;
    rows: Row[];
    side?: string;
    twice?: boolean;
    lit?: boolean;
  },
) {
  m.at(...at, turn, () => {
    block(m, [0, 0, 0], [w + 0.2, 0.04, deep + 0.2], metal(foot));
    block(m, [0, 0.04, 0], [w, h, deep], paint(color, 0.14), { r: 0.01 });
    for (const s of twice ? [0, Math.PI] : [0])
      rows(
        m,
        [0, h / 2 + 0.05, s ? -deep / 2 : deep / 2],
        s,
        [w, h * 0.92],
        list.map((r) => ({
          light: lit ? ("front" as const) : ("none" as const),
          ...r,
        })),
      );
    if (side)
      for (const s of [-1, 1])
        letters(m, side, [(s * w) / 2, h / 2, 0], (s * Math.PI) / 2, {
          high: deep * 0.42,
          up: 1,
          font: "round",
          light: lit ? "front" : "none",
        });
    shade(m, [0, 0, 0], w + 0.2, deep + 0.2, 0, { dark: 0.55 });
  });
}

/** Post with boards that point: `way` is the turn of each arrow, seen from above. */
export function signpost(
  m: Model,
  at: Vec,
  list: {
    words: string;
    arabic?: string;
    way: number;
    color?: string;
    ink?: string;
  }[],
  { high = 2.9, color = "#2a2622", w = 0.95, h = 0.19 } = {},
) {
  const f = paint(color, 0.1);
  m.at(...at, 0, () => {
    lathe(
      m,
      [0, 0, 0],
      [
        [0.1, 0],
        [0.09, 0.05],
        [0.045, 0.08],
        [0.042, high],
        [0.06, high + 0.02],
        [0, high + 0.09],
      ],
      f,
      8,
    );
    list.forEach(
      ({ words, arabic, way, color: back = "#2b4a3a", ink = WHITE }, i) => {
        const y = high - 0.18 - i * (h + 0.05);
        m.at(0, y, 0, way, () => {
          const long = w + 0.12;
          const p = (x: number, v: number, z: number): Vec => [x, v, z];
          const [a, b] = [0.05, 0.05 + w];
          const skin = paint(back, 0.16);
          m.box([(a + b) / 2, -h / 2, 0], [w, h, 0.024], skin);
          const tip = (z: number): Vec[] => [
            p(b, -h / 2, z),
            p(long, 0, z),
            p(long, 0, z),
            p(b, h / 2, z),
          ];
          faces(m, [...tip(0.012), ...tip(-0.012).reverse()], skin);
          for (const s of [0, Math.PI])
            rows(
              m,
              [(a + b) / 2, 0, s ? -0.012 : 0.012],
              s,
              [w, h],
              [
                ...(arabic
                  ? [
                      {
                        words: arabic,
                        high: h * 0.3,
                        color: ink,
                        air: h * 0.05,
                      },
                    ]
                  : []),
                {
                  words,
                  high: h * (arabic ? 0.27 : 0.4),
                  color: ink,
                  air: h * 0.06,
                },
              ],
            );
        });
      },
    );
    shade(m, [0, 0, 0], 0.2, 0.2, 0, { round: true });
  });
}
