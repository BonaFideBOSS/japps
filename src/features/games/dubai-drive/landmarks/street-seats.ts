// Chairs, tables, sofas and sunbeds of terraces in real sizes.
import {
  type Finish,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { shade, square } from "./street-core";
import {
  BLACK,
  band,
  block,
  dice,
  faces,
  lathe,
  near,
  post,
  rod,
  TEAK,
} from "./street-shapes";

/** Four legs that spread from half sizes `top` at height `h` to `foot`. */
function legs(
  m: Model,
  h: number,
  top: Point,
  foot: Point,
  r: number,
  finish: Finish,
  r1 = r,
) {
  for (const [a, b] of square(1, 1))
    rod(
      m,
      [a * top[0], h, b * top[1], a * foot[0], 0, b * foot[1]],
      r,
      finish,
      3,
      r1,
    );
}

export interface ChairLook {
  /**
   * `cane`: rattan bistro chair; `shell`: moulded seat on timber legs; `metal`:
   * pressed sheet; `wood`: teak with arms; `bentwood`: round seat, hoop back;
   * `tub`: woven armchair; `bar`: high stool; `cube`: stone or black block.
   */
  kind?:
    | "cane"
    | "shell"
    | "metal"
    | "wood"
    | "bentwood"
    | "tub"
    | "bar"
    | "cube"
    | "beanbag";
  color?: string;
  legs?: string;
  /** Colour of a cushion on the seat. */
  pad?: string;
}

/** A chair whose sitter would look along +z; `at` lies on the ground below it. */
export function chair(m: Model, at: Vec, turn = 0, look: ChairLook = {}) {
  const { kind = "cane" } = look;
  m.at(...at, turn, () => {
    CHAIRS[kind](m, look);
    const wide = kind === "tub" || kind === "beanbag" ? 0.66 : 0.46;
    shade(m, [0, 0, 0], wide, wide, 0, { dark: 0.42, rim: 0.12 });
  });
}

/**
 * A hoop that leaves a seat on one side and comes back on the other: half its
 * width, height of both feet and of its top, depth at the feet and at the top.
 */
const hoop = (
  w: number,
  [low, top]: Point,
  [z0, z1]: Point,
  n = 7,
  full = 0.62,
): Vec[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * Math.PI;
    const rise = Math.sin(a) ** full;
    return [
      -Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** full * w,
      low + (top - low) * rise,
      z0 + (z1 - z0) * rise,
    ];
  });

const cushion = (m: Model, y: number, w: number, d: number, hex: string) =>
  block(m, [0, y, 0.01], [w, 0.07, d], paint(hex, 0.12), { r: 0.03 });

const CHAIRS: Record<
  NonNullable<ChairLook["kind"]>,
  (m: Model, look: ChairLook) => void
> = {
  cane(m, { color = "#e9e6df", legs: foot = color, pad }) {
    const f = paint(color, 0.12);
    block(m, [0, 0.425, 0.01], [0.45, 0.03, 0.42], f);
    if (pad) cushion(m, 0.455, 0.42, 0.4, pad);
    legs(m, 0.43, [0.19, 0.17], [0.235, 0.23], 0.014, paint(foot, 0.12));
    rod(m, hoop(0.24, [0.44, 0.87], [0.1, -0.23], 7, 0.75), 0.014, f, 3);
    near(m, () => {
      for (const x of [-0.12, -0.04, 0.04, 0.12])
        band(m, [x, 0.45, -0.19, x * 1.08, 0.86, -0.225], 0.018, [1, 0, 0], f);
      band(
        m,
        [-0.23, 0.63, -0.04, 0, 0.63, -0.215, 0.23, 0.63, -0.04],
        0.02,
        [0, 1, 0],
        f,
      );
    });
  },
  shell(m, { color = "#c9cbca", legs: foot = "#a87b4f", pad }) {
    // Middle line from the front edge to the top of the back: depth, height,
    // half width, how much the sides rise and how far they come forward.
    const line = [
      [0.22, 0.425, 0.2, 0.01, -0.02],
      [0.07, 0.41, 0.235, 0.045, 0],
      [-0.12, 0.425, 0.245, 0.09, 0.02],
      [-0.215, 0.54, 0.235, 0.05, 0.09],
      [-0.26, 0.82, 0.17, -0.02, 0.05],
    ];
    m.sheet(
      4,
      4,
      (u, v) => {
        const [z, y, w, rise, on] = line[Math.round(v * 4)];
        const k = u * 2 - 1;
        return [k * w, y + rise * k * k, z + on * k * k];
      },
      paint(color, 0.12),
    );
    if (pad) cushion(m, 0.425, 0.36, 0.34, pad);
    const f = paint(foot, 0.08);
    legs(m, 0.41, [0.12, 0.12], [0.21, 0.21], 0.016, f, 0.011);
    near(m, () => {
      for (const s of [-1, 1])
        rod(
          m,
          [-0.15 * s, 0.2, -0.16, 0.15 * s, 0.33, 0.14],
          0.005,
          metal(BLACK),
          3,
        );
    });
  },
  metal(m, { color = "#b3262b", legs: foot = color, pad }) {
    const f = paint(color, 0.12);
    block(m, [0, 0.43, 0], [0.37, 0.025, 0.36], f, { r: 0.008 });
    if (pad) cushion(m, 0.455, 0.35, 0.34, pad);
    legs(
      m,
      0.44,
      [0.165, 0.16],
      [0.21, 0.215],
      0.021,
      paint(foot, 0.12),
      0.013,
    );
    rod(m, hoop(0.18, [0.44, 0.84], [-0.16, -0.235], 7, 0.5), 0.013, f, 3);
    band(m, [0, 0.45, -0.17, 0, 0.83, -0.232], 0.1, [1, 0, 0], f);
  },
  wood(m, { color = TEAK, legs: foot = color, pad }) {
    const f = paint(color, 0.1);
    const g = paint(foot, 0.1);
    for (const x of [-0.27, 0.27]) {
      post(m, [x, 0, 0.21], 0.045, 0.63, g);
      post(m, [x, 0, -0.21], 0.045, 0.86, g);
      block(m, [x, 0.63, 0.01], [0.072, 0.028, 0.54], f);
    }
    block(m, [0, 0.4, 0], [0.52, 0.035, 0.46], louvres(color, 3, 0.075));
    if (pad) cushion(m, 0.435, 0.48, 0.46, pad);
    faces(
      m,
      [
        -0.24, 0.5, -0.2, 0.24, 0.5, -0.2, 0.24, 0.86, -0.22, -0.24, 0.86,
        -0.22,
      ],
      louvres(color, 3, 0.09),
    );
    block(m, [0, 0.86, -0.21], [0.6, 0.05, 0.05], f);
  },
  bentwood(m, { color = BLACK, legs: foot = color, pad = color }) {
    const f = paint(color, 0.08);
    lathe(
      m,
      [0, 0, 0],
      [0.205, 0.435, 0.205, 0.465, 0, 0.47],
      paint(pad, 0.1),
      8,
    );
    legs(m, 0.44, [0.13, 0.13], [0.2, 0.2], 0.014, paint(foot, 0.08), 0.011);
    rod(m, hoop(0.19, [0.45, 0.9], [-0.14, -0.24], 6), 0.012, f, 3);
    rod(m, hoop(0.105, [0.45, 0.76], [-0.17, -0.225], 4), 0.01, f, 3);
  },
  tub(m, { color = "#8b8377", legs: foot = color, pad = "#e4dfd2" }) {
    const wall = weave(color, "#3a342c", 0.05, 0.15);
    const plan: Point[] = [
      [-0.3, 0.3],
      [-0.32, 0],
      [-0.27, -0.24],
      [0, -0.32],
      [0.27, -0.24],
      [0.32, 0],
      [0.3, 0.3],
    ];
    const top = (i: number) => 0.61 + 0.17 * Math.sin((i / 6) * Math.PI) ** 2;
    m.sheet(
      6,
      1,
      (u, v) => {
        const i = Math.round(u * 6);
        const [x, z] = plan[i];
        const k = 0.88 + 0.12 * v;
        return [x * k, 0.14 + (top(i) - 0.14) * v, z * k];
      },
      wall,
      [4.8, 1.8],
    );
    rod(
      m,
      plan.map(([x, z], i): Vec => [x, top(i), z]),
      0.02,
      paint(color, 0.12),
      3,
    );
    block(m, [0, 0.16, 0.02], [0.52, 0.16, 0.54], wall, { grain: 3 });
    block(m, [0, 0.32, 0.03], [0.5, 0.11, 0.52], paint(pad, 0.14), { r: 0.04 });
    legs(m, 0.16, [0.24, 0.24], [0.25, 0.26], 0.016, paint(foot, 0.1));
  },
  bar(m, { color = BLACK, legs: foot = color, pad = color }) {
    lathe(
      m,
      [0, 0, 0],
      [0.17, 0.72, 0.18, 0.765, 0, 0.775],
      paint(pad, 0.12),
      8,
    );
    const f = metal(foot, 0.08);
    legs(m, 0.73, [0.11, 0.11], [0.2, 0.2], 0.013, f);
    const ring = square(0.172, 0.172).map(([x, z]): Vec => [x, 0.24, z]);
    rod(m, [...ring, ring[0]], 0.009, f, 3);
  },
  cube(m, { color = BLACK }) {
    block(m, [0, 0, 0], [0.45, 0.45, 0.45], paint(color, 0.1), { r: 0.02 });
  },
  beanbag(m, { color = "#b3257c" }) {
    lathe(
      m,
      [0, 0, 0],
      [0.26, 0, 0.42, 0.14, 0.4, 0.32, 0.2, 0.56, 0, 0.62],
      paint(color, 0.14),
      9,
      true,
    );
  },
};

export interface TableLook {
  shape?: "round" | "square" | "long";
  /** Diameter or depth, and length of a long one. */
  size?: number;
  long?: number;
  /** 0.74 to eat at, 1.08 to stand at, 0.4 before a sofa. */
  high?: number;
  color?: string;
  foot?: "post" | "legs" | "tulip" | "drum";
  legs?: string;
  /** Colour of a cloth that hangs over the edge. */
  cloth?: string;
  /** Menu, candle and plates by this seed. */
  laid?: number;
}

export function table(m: Model, at: Vec, turn = 0, look: TableLook = {}) {
  const { shape = "square", size = 0.7, high = 0.74 } = look;
  const { color = "#e8e6e1", foot = "post", legs: dark = BLACK } = look;
  const long = shape === "long" ? (look.long ?? 1.8) : size;
  const top = paint(color, 0.14);
  const under = paint(dark, 0.08);
  const y = high - 0.03;
  m.at(...at, turn, () => {
    if (shape === "round")
      lathe(m, [0, 0, 0], [size / 2, y, size / 2, high, 0, high], top, 10);
    else block(m, [0, y, 0], [long, 0.03, size], top);
    if (look.cloth)
      block(
        m,
        [0, high - 0.32, 0],
        [long + 0.03, 0.332, size + 0.03],
        paint(look.cloth, 0.14),
        { r: 0.012 },
      );
    if (foot === "legs")
      legs(
        m,
        y,
        [long / 2 - 0.05, size / 2 - 0.05],
        [long / 2 - 0.03, size / 2 - 0.03],
        0.018,
        under,
      );
    else if (foot === "tulip")
      lathe(
        m,
        [0, 0, 0],
        [size * 0.32, 0.015, 0.045, 0.1, 0.05, y],
        top,
        7,
        true,
      );
    else if (foot === "drum")
      lathe(m, [0, 0, 0], [size * 0.36, 0, size * 0.42, y], under, 10);
    else
      for (const x of shape === "long" ? [-long * 0.3, long * 0.3] : [0]) {
        post(m, [x, 0.012, 0], 0.07, y - 0.012, under);
        block(m, [x, 0, 0], [0.42, 0.014, size * 0.62], under);
      }
    if (look.laid !== undefined) lay(m, long, size, high, look.laid);
    shade(m, [0, 0, 0], long, size, 0, {
      dark: 0.4,
      rim: 0.2,
      round: shape === "round",
    });
  });
}

/** What stands on a table: a candle, a card, plates with napkins. */
function lay(m: Model, w: number, d: number, y: number, seed: number) {
  near(m, () => {
    const x = (dice(seed, 1) - 0.5) * 0.2;
    lathe(m, [x, y, 0.02], [0.032, 0, 0.038, 0.09], lamp("#ffc98a", 0.8), 6);
    const card = paint(dice(seed, 2) < 0.5 ? "#2a2523" : "#eee9dc", 0.1);
    const c = x + 0.13;
    faces(
      m,
      [
        [c - 0.05, y, 0.05],
        [c + 0.05, y, 0.05],
        [c + 0.05, y + 0.19, 0],
        [c - 0.05, y + 0.19, 0],
        [c + 0.05, y, -0.05],
        [c - 0.05, y, -0.05],
        [c - 0.05, y + 0.19, 0],
        [c + 0.05, y + 0.19, 0],
      ],
      card,
    );
    const n = Math.max(Math.round(w / 0.7), 1);
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1]) {
        if (dice(seed, i * 2 + s) < 0.35) continue;
        const u = ((i + 0.5) / n - 0.5) * w;
        lathe(
          m,
          [u, y, s * (d / 2 - 0.14)],
          [0.11, 0.012, 0, 0.006],
          paint("#f1efe9", 0.14),
          8,
        );
      }
  });
}

/** Table and two benches in one frame, for six. */
export function picnicTable(
  m: Model,
  at: Vec,
  turn = 0,
  { long = 1.8, wood = "#c09a68", frame = "#e8e8e5" } = {},
) {
  m.at(...at, turn, () => {
    const boards = louvres(wood, 4, 0.12);
    block(m, [0, 0.71, 0], [long, 0.045, 0.72], boards);
    for (const s of [-1, 1]) {
      block(m, [0, 0.41, s * 0.66], [long, 0.045, 0.28], boards);
      const x = s * (long / 2 - 0.22);
      const f = paint(frame, 0.12);
      for (const e of [-1, 1])
        rod(m, [x, 0, e * 0.74, x, 0.71, e * 0.24], 0.024, f, 4);
      rod(m, [x, 0.4, -0.76, x, 0.4, 0.76], 0.022, f, 4);
    }
    shade(m, [0, 0, 0], long, 1.6, 0, { dark: 0.36, rim: 0.2 });
  });
}

export interface SofaLook {
  long?: number;
  /** Frame and arms: woven if `cane`, else timber or paint. */
  color?: string;
  cane?: boolean;
  pad?: string;
  /** Colours of the loose cushions. */
  pillows?: string[];
}

/** A low sofa for terraces; one seat of 0.8 m makes it an armchair. */
export function sofa(m: Model, at: Vec, turn = 0, look: SofaLook = {}) {
  const { long = 1.9, color = "#6f675c", cane = true } = look;
  const { pad = "#e6e0d3", pillows = ["#2f6f78", "#c9c1b0"] } = look;
  const body = cane ? weave(color, "#38322a", 0.05, 0.15) : paint(color, 0.12);
  const grain = 3;
  const soft = paint(pad, 0.14);
  m.at(...at, turn, () => {
    block(m, [0, 0.06, 0], [long, 0.22, 0.8], body, { grain });
    block(m, [0, 0.28, -0.33], [long, 0.36, 0.13], body, { r: 0.02, grain });
    for (const s of [-1, 1])
      block(
        m,
        [s * (long / 2 - 0.06), 0.28, 0.0675],
        [0.12, 0.26, 0.665],
        body,
        {
          r: 0.02,
          grain,
        },
      );
    const inner = long - 0.26;
    const n = Math.max(Math.round(inner / 0.7), 1);
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * inner;
      const w = inner / n - 0.015;
      block(m, [x, 0.28, 0.07], [w, 0.14, 0.66], soft, { r: 0.045 });
      block(m, [x, 0.41, -0.22], [w, 0.33, 0.14], soft, {
        r: 0.05,
        tilt: -0.18,
      });
    }
    pillows.forEach((hex, i) => {
      const x = (i % 2 ? 1 : -1) * (inner / 2 - 0.24 - i * 0.06);
      block(m, [x, 0.42, -0.06], [0.4, 0.38, 0.11], paint(hex, 0.14), {
        r: 0.05,
        tilt: -0.42,
        turn: (i % 2 ? -1 : 1) * 0.35,
      });
    });
    shade(m, [0, 0, 0], long, 0.8, 0, { dark: 0.55, rim: 0.16 });
  });
}

/** Sunbed with a raised head; `pad` is its mattress. */
export function sunbed(
  m: Model,
  at: Vec,
  turn = 0,
  { color = "#e7e4dc", pad = "#f2efe6", rise = 0.45 } = {},
) {
  m.at(...at, turn, () => {
    const f = paint(color, 0.12);
    for (const s of [-1, 1]) {
      block(m, [s * 0.3, 0.24, 0], [0.05, 0.06, 1.95], f);
      for (const z of [-0.8, 0.8]) post(m, [s * 0.3, 0, z], 0.05, 0.24, f);
    }
    block(m, [0, 0.29, 0.32], [0.62, 0.08, 1.28], paint(pad, 0.14), {
      r: 0.03,
    });
    const deep = 0.7;
    block(
      m,
      [
        0,
        0.29 + (Math.sin(rise) * deep) / 2,
        -0.32 - (Math.cos(rise) * deep) / 2,
      ],
      [0.59, 0.08, deep],
      paint(pad, 0.14),
      { r: 0.03, tilt: rise },
    );
    shade(m, [0, 0, 0], 0.66, 1.95, 0, { dark: 0.5 });
  });
}
