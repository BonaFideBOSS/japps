// Exact words on walls and plates: raised, lit, printed, neon, or cut from solid
// material. `rows` sets several lines in a field.

import * as THREE from "three";
import { type Finish, lamp, type Model, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { fieldOf, KIND, type Print, put } from "./sign-ink";
import {
  type Ctx,
  type Font,
  type Mark,
  type Shape,
  shapeMark,
  write,
} from "./sign-shapes";
import { frontOf } from "./street-shapes";

/** Paints of signs. */
export const RED = "#c4221c";

export const BLACK = "#191a1c";

export const WHITE = "#f4f3ee";

/** Which edges of a square of four points an outline joins, by the points inside. */
const JOINS: string[] = [
  "",
  "LB",
  "BR",
  "LR",
  "RT",
  "LBRT",
  "BT",
  "LT",
  "TL",
  "TB",
  "TLBR",
  "TR",
  "RL",
  "RB",
  "BL",
  "",
];

/** Outlines of a drawing in its points: shapes one way round, holes the other. */
function outlinesOf(mark: Mark): Point[][] {
  const field = fieldOf(mark);
  const { w, h } = mark;
  const next = new Map<number, number>();
  const at = (x: number, y: number) => field[y * w + x] - 127.5;
  for (let y = 0; y + 1 < h; y++)
    for (let x = 0; x + 1 < w; x++) {
      const code = [
        at(x, y),
        at(x + 1, y),
        at(x + 1, y + 1),
        at(x, y + 1),
      ].reduce((sum, v) => sum * 2 + (v > 0 ? 1 : 0), 0);
      const joins = JOINS[code];
      const k = (y * w + x) * 2;
      const edge = { T: k, L: k + 1, R: k + 3, B: k + w * 2 } as Record<
        string,
        number
      >;
      for (let i = 0; i < joins.length; i += 2)
        next.set(edge[joins[i]], edge[joins[i + 1]]);
    }
  const spot = (k: number): Point => {
    const [x, y] = [(k >> 1) % w, Math.floor((k >> 1) / w)];
    const [a, b] = [at(x, y), k & 1 ? at(x, y + 1) : at(x + 1, y)];
    const t = a / (a - b || 1);
    return k & 1 ? [x + 0.5, y + 0.5 + t] : [x + 0.5 + t, y + 0.5];
  };
  const loops: Point[][] = [];
  for (const [start] of next) {
    if (!next.has(start)) continue;
    const loop: Point[] = [];
    for (let k: number | undefined = start; k !== undefined && next.has(k); ) {
      loop.push(spot(k));
      const to: number | undefined = next.get(k);
      next.delete(k);
      k = to;
    }
    if (loop.length > 8) loops.push(plainer(loop, 0.16));
  }
  return loops;
}

/** Leaves out the points of a closed line that lie less than `off` beside it. */
function plainer(loop: Point[], off: number): Point[] {
  const far = loop.reduce(
    (best, p, i) =>
      Math.hypot(p[0] - loop[0][0], p[1] - loop[0][1]) >
      Math.hypot(loop[best][0] - loop[0][0], loop[best][1] - loop[0][1])
        ? i
        : best,
    0,
  );
  const thin = (a: number, b: number): number[] => {
    const [p, q] = [loop[a], loop[b % loop.length]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    let [most, at] = [off, -1];
    for (let i = a + 1; i < b; i++) {
      const d =
        Math.abs(
          (loop[i][0] - p[0]) * (q[1] - p[1]) -
            (loop[i][1] - p[1]) * (q[0] - p[0]),
        ) / l;
      if (d > most) [most, at] = [d, i];
    }
    return at < 0 ? [a] : [...thin(a, at), ...thin(at, b)];
  };
  return [...thin(0, far), ...thin(far, loop.length)].map((i) => loop[i]);
}

export const sum = (p: Point[]) =>
  p.reduce(
    (s, [x, y], i) =>
      s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y,
    0,
  );

const inside = ([x, y]: Point, ring: Point[]) => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[ax, ay], [bx, by]] = [ring[i], ring[j]];
    if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax))
      odd = !odd;
  }
  return odd;
};

/** A drawing as a solid body from z = 0 to `deep`, part of the model itself. */
function carve(
  m: Model,
  mark: Mark,
  [x0, y0, sx, sy]: number[],
  deep: number,
  face: Finish,
  side: Finish,
) {
  const metres = ([x, y]: Point): Point => [
    x0 + x * sx,
    y0 + (mark.h - y) * sy,
  ];
  const loops = outlinesOf(mark).map((loop) => loop.map(metres));
  if (!loops.length) return;
  // Largest first: it has to be a shape, whatever way round it runs.
  loops.sort((a, b) => Math.abs(sum(b)) - Math.abs(sum(a)));
  const way = Math.sign(sum(loops[0]));
  const shapes = loops.filter((l) => Math.sign(sum(l)) === way);
  const v2 = (l: Point[]) => l.map(([x, y]) => new THREE.Vector2(x, y));
  const attach = (
    position: number[],
    normal: number[],
    index: number[],
    finish: Finish,
  ) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
    g.setIndex(index);
    m.add(g, finish);
  };
  const [front, back]: [number[], number[]] = [[], []];
  const [ink, ways]: [number[], number[]] = [[], []];
  for (const outer of shapes) {
    const holes = loops.filter(
      (l) => Math.sign(sum(l)) !== way && inside(l[0], outer),
    );
    const all = [outer, ...holes].flat();
    const first = ink.length / 3;
    for (const z of [deep, 0])
      for (const [x, y] of all) {
        ink.push(x, y, z);
        ways.push(0, 0, z ? 1 : -1);
      }
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(
      v2(outer),
      holes.map(v2),
    )) {
      const turn =
        (all[b][0] - all[a][0]) * (all[c][1] - all[a][1]) -
          (all[b][1] - all[a][1]) * (all[c][0] - all[a][0]) >
        0;
      const [p, q] = turn ? [b, c] : [c, b];
      front.push(first + a, first + p, first + q);
      back.push(
        first + all.length + a,
        first + all.length + q,
        first + all.length + p,
      );
    }
  }
  attach(ink, ways, front, face);
  attach(ink, ways, back, side);
  const [position, normal, index]: [number[], number[], number[]] = [
    [],
    [],
    [],
  ];
  for (const loop of loops) {
    const n = loop.length;
    const out = (i: number): Point => {
      const [a, b] = [loop[(i + n) % n], loop[(i + 1) % n]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [((b[1] - a[1]) / l) * way, ((a[0] - b[0]) / l) * way];
    };
    for (let i = 0; i < n; i++) {
      const [own, before, after] = [out(i), out(i - 1), out(i + 1)];
      const soft = (o: Point): Point => {
        if (own[0] * o[0] + own[1] * o[1] < 0.8) return own;
        const l = Math.hypot(own[0] + o[0], own[1] + o[1]) || 1;
        return [(own[0] + o[0]) / l, (own[1] + o[1]) / l];
      };
      const k = position.length / 3;
      for (const [p, w] of [
        [loop[i], soft(before)],
        [loop[(i + 1) % n], soft(after)],
      ] as [Point, Point][])
        for (const z of [0, deep]) {
          position.push(p[0], p[1], z);
          normal.push(w[0], w[1], 0);
        }
      if (way > 0) index.push(k, k + 2, k + 3, k, k + 3, k + 1);
      else index.push(k, k + 3, k + 2, k, k + 1, k + 3);
    }
  }
  attach(position, normal, index, side);
}

export interface LetterLook {
  /** Height of a capital, or of an upright Arabic letter, in metres. */
  high?: number;
  font?: Font;
  weight?: number;
  italic?: boolean;
  color?: string;
  /**
   * `front`: acrylic that shines itself; `back`: dark or metal letters with light
   * behind them; `neon`: glass tubes; `bulbs`: rows of bulbs in the letters.
   */
  light?: "none" | "front" | "back" | "neon" | "bulbs";
  /** Colour of the light behind, and how strong all light is. */
  glow?: string;
  strong?: number;
  /** Polished or brushed metal instead of paint. */
  metal?: boolean;
  /** Metres they stand out; 0 for paint and film. */
  deep?: number;
  side?: string;
  /** Total width in metres: the letters are stretched or squeezed to fit. */
  wide?: number;
  /** Air between letters, in shares of their size; not for Arabic. */
  space?: number;
  /** Strokes thicker (0.1) or thinner (-0.1) than the font has them. */
  bold?: number;
  align?: "middle" | "left" | "right";
  /** The line runs up the wall (1) or down (-1). */
  up?: 1 | -1;
  /** Upright letters one below the other. */
  stack?: boolean;
  /** Prints them on a field of this colour, which reaches `field` metres further. */
  ground?: string;
  field?: number;
  /** Which part of such a field shines. */
  lit?: "letters" | "ground" | "both";
  /** Metres in front of the wall, for film on glass or letters on rails. */
  off?: number;
  /** Nothing stands behind them: they show their backs, and no wall their light. */
  free?: boolean;
  /** Radius of a wall that is round to the viewer; negative for a hollow one. */
  bend?: number;
  /** Counts what lies over other prints on the same plate. */
  layer?: number;
}

/** Points for a capital so that it is sharp from where one can stand. */
const sharp = (high: number) =>
  Math.round(Math.min(Math.max(22 + high * 85, 22), 100) / 2) * 2;

/** Everything a line of letters and a shape have in common. */
function show(
  m: Model,
  mark: Mark,
  at: Vec,
  turn: number,
  /** Left end and foot of the drawing from `at`, and metres for each point. */
  [x0, y0, sx, sy]: [number, number, number, number],
  look: LetterLook,
  size: number,
) {
  const {
    color = "#f5f4ef",
    light = "none",
    deep = 0,
    off = 0,
    up = 0,
    bend = 0,
    layer = 0,
  } = look;
  const {
    ground,
    strong = 0.8,
    glow = color,
    bold = 0,
    lit = "letters",
    free,
  } = look;
  const kind = ground
    ? KIND.plate
    : light === "neon"
      ? KIND.neon
      : light === "bulbs"
        ? KIND.bulbs
        : look.metal
          ? KIND.metal
          : deep
            ? KIND.solid
            : KIND.print;
  const solid = deep && kind !== KIND.plate ? deep : 0;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const place = (z: number, u: number, v: number): Vec => {
    // On a round wall x runs along its curve.
    const a = bend ? u / bend : 0;
    const [x, q] = bend
      ? [Math.sin(a) * (bend + z), Math.cos(a) * (bend + z) - bend]
      : [u, z];
    const [e, f] = up ? [-v * up, x * up] : [x, v];
    return [at[0] + e * c + q * s, at[1] + f, at[2] - e * s + q * c];
  };
  const [w, h] = [mark.w * sx, mark.h * sy];
  const quads = (z: number, print: Omit<Print, "spots">, back = false) => {
    const n = bend ? Math.max(Math.ceil((w / Math.abs(bend)) * 5), 1) : 1;
    for (let i = 0; i < n; i++) {
      const ends: Point = [i / n, (i + 1) / n];
      // From behind one sees the same letters the other way round.
      const [l, r] = back ? [ends[1], ends[0]] : ends;
      const low = (k: number) => place(z, x0 + k * w, y0);
      const top = (k: number) => place(z, x0 + k * w, y0 + h);
      put(m, [low(l), low(r), top(r), top(l)], {
        ...print,
        spots: [
          [l * mark.w, mark.h],
          [r * mark.w, mark.h],
          [r * mark.w, 0],
          [l * mark.w, 0],
        ],
      });
    }
  };
  const print: Omit<Print, "spots"> = {
    mark,
    face: color,
    side: ground ?? look.side ?? (light === "front" ? "#d9d8d4" : color),
    kind,
    glow: light === "none" || light === "back" ? 0 : strong,
    deep: solid,
    bold: bold * mark.rim,
    size,
    lit: { letters: 0, ground: 1, both: 2 }[lit],
    layer,
  };
  quads(off + (solid || 0.003), print);
  if (free)
    quads(
      off,
      {
        ...print,
        face: look.side ?? "#6d6f70",
        glow: 0,
        kind: solid ? KIND.solid : KIND.print,
      },
      true,
    );
  else if (!ground && !layer && (solid || light === "back" || light === "neon"))
    quads(0.012, {
      ...print,
      face: glow,
      glow:
        { none: 0, front: 0.3, back: 1, neon: 0.4, bulbs: 0.35 }[light] *
        strong *
        1.2,
      deep: solid + off,
      halo: true,
    });
}

/**
 * One line of words on a wall. `at` is the middle of the capitals on the wall,
 * which faces +z after `turn`. Returns its width and height in metres.
 */
export function letters(
  m: Model,
  words: string,
  at: Vec,
  turn = 0,
  look: LetterLook = {},
): Point {
  const { high = 0.3, font = "sans", light = "none", align = "middle" } = look;
  if (look.stack) {
    const step = high * 1.32;
    const list = [...words];
    list.forEach((c, i) => {
      if (c !== " ")
        letters(
          m,
          c,
          [at[0], at[1] + ((list.length - 1) / 2 - i) * step, at[2]],
          turn,
          { ...look, stack: false },
        );
    });
    return [high, step * list.length];
  }
  const wide = !look.free && (light === "back" || light === "neon");
  let cap = sharp(high);
  const rimOf = (n: number) =>
    look.ground
      ? Math.max(Math.round(((look.field ?? high * 0.35) * n) / high), 3)
      : Math.round(wide ? n * 0.42 : look.deep ? n * 0.16 + 3 : 5);
  let mark = write(words, font, cap, rimOf(cap), look);
  while (mark.w > 1900 && cap > 14) {
    cap = Math.floor(cap * 0.8);
    mark = write(words, font, cap, rimOf(cap), look);
  }
  const k = high / cap;
  const bare = (mark.w - mark.rim * 2) * k;
  const long = look.wide ?? bare;
  const kx = (k * long) / bare;
  const from = align === "left" ? 0 : align === "right" ? -long : -long / 2;
  const { deep = 0 } = look;
  if (deep > 0.2 && !look.up && !look.bend) {
    // As thick as this they are bodies of their own, seen from all sides.
    const { color = "#f5f4ef", metal: steel, strong = 0.8, off = 0 } = look;
    const skin = (hex: string, shines: boolean) =>
      shines ? lamp(hex, strong) : steel ? metal(hex, 0.1) : paint(hex, 0.18);
    m.at(...at, turn, () =>
      m.at(0, 0, off, 0, () =>
        carve(
          m,
          mark,
          [from - mark.rim * kx, -high / 2 - (mark.h - mark.foot) * k, kx, k],
          deep,
          skin(color, light === "front"),
          skin(look.side ?? color, false),
        ),
      ),
    );
    return [long, high];
  }
  show(
    m,
    mark,
    at,
    turn,
    [from - mark.rim * kx, -high / 2 - (mark.h - mark.foot) * k, kx, k],
    look,
    high,
  );
  return look.up ? [high, long] : [long, high];
}

/** A plain shape `size` metres wide; `at` is its middle. */
export function shape(
  m: Model,
  name: Shape,
  at: Vec,
  turn = 0,
  look: LetterLook & { size?: number; tall?: number; roll?: number } = {},
) {
  const { size = 0.3, tall = size, light = "none" } = look;
  if (
    name === "square" &&
    !look.roll &&
    !look.deep &&
    (light === "none" || light === "front")
  ) {
    // Fields and lines of any shape keep their edges sharp without a drawing.
    flat(m, at, turn, size, tall, {
      face: look.color ?? WHITE,
      side: "#000000",
      kind: KIND.fill,
      glow: light === "front" ? (look.strong ?? 0.8) : 0,
      layer: look.layer ?? 0,
      bold: 0,
    });
    return;
  }
  const px = Math.round(Math.min(Math.max(30 + size * 70, 32), 128) / 4) * 4;
  const wide = !look.free && (light === "back" || light === "neon");
  const mark = shapeMark(
    name,
    px,
    Math.round(wide ? px * 0.3 : look.deep ? px * 0.12 + 2 : 4),
  );
  const [sx, sy] = [size / px, tall / px];
  const turned = look.roll
    ? {
        ...mark,
        key: `${mark.key}*${look.roll}`,
        draw: rolled(mark, look.roll),
      }
    : mark;
  show(
    m,
    turned,
    at,
    turn,
    [(-mark.w * sx) / 2, (-mark.h * sy) / 2, sx, sy],
    look,
    size,
  );
}

/** The same drawing turned clockwise in its square. */
const rolled =
  ({ w, h, draw }: Mark, roll: number) =>
  (ctx: Ctx) => {
    ctx.translate(w / 2, h / 2);
    ctx.rotate(roll);
    ctx.translate(-w / 2, -h / 2);
    draw(ctx);
  };

/** A quad w by h metres round `at` that needs no drawing. */
function flat(
  m: Model,
  at: Vec,
  turn: number,
  w: number,
  h: number,
  look: Pick<Print, "face" | "side" | "kind" | "glow" | "layer" | "bold">,
) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  put(
    m,
    frontOf(w, -h / 2, h, 0.003).map(
      ([x, y, z]): Vec => [
        at[0] + x * c + z * s,
        at[1] + y,
        at[2] - x * s + z * c,
      ],
    ),
    {
      mark: null,
      spots: [
        [0, 1],
        [1, 1],
        [1, 0],
        [0, 0],
      ],
      deep: 0,
      size: look.kind === KIND.fill ? Math.max(w, h) : w / h,
      lit: 0,
      ...look,
    },
  );
}

/** A picture for a screen or poster: soft shapes in two colours, by its seed. */
export function picture(
  m: Model,
  at: Vec,
  turn = 0,
  {
    w = 0.8,
    h = 1.2,
    seed = 1,
    colors = ["#143a6b", "#e8b04a"] as [string, string],
    glow = 0.8,
    layer = 0,
  } = {},
) {
  flat(m, at, turn, w, h, {
    face: colors[0],
    side: colors[1],
    kind: KIND.art,
    glow,
    layer,
    bold: seed,
  });
}

/** A line of a board: words, or shapes side by side. */
export interface Row extends Omit<LetterLook, "up" | "stack" | "bend" | "off"> {
  words?: string;
  shapes?: Shape[];
  /** Colour of a ring with a bar over each shape: what is not allowed. */
  ban?: string;
  /** A thin line across the board. */
  rule?: boolean;
  /** Height with its air, as a share of what is left; `high` without it. */
  air?: number;
}

/**
 * Sets rows below each other in a field w by h metres round `at`, from its top.
 * Rows too long for it are squeezed. Everything is printed, layer by layer.
 */
export function rows(
  m: Model,
  at: Vec,
  turn: number,
  [w, h]: Point,
  list: Row[],
  z = 0.002,
) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const spot = (x: number, y: number): Vec => [
    at[0] + x * c + z * s,
    at[1] + y,
    at[2] - x * s + z * c,
  ];
  const tall = (r: Row) => (r.rule ? 0.012 : (r.high ?? h * 0.12));
  const air = (r: Row) =>
    r.air ?? tall(r) * (r.shapes ? 0.18 : r.rule ? 1.2 : 0.55);
  const all = list.reduce((sum, r) => sum + tall(r) + air(r) * 2, 0);
  const k = Math.min(1, (h * 0.96) / all);
  let y = Math.min(all * k, h) / 2;
  for (const r of list) {
    const high = tall(r) * k;
    y -= air(r) * k + high / 2;
    const align = r.align ?? "middle";
    const edge =
      align === "left" ? -w * 0.44 : align === "right" ? w * 0.44 : 0;
    const look = { layer: 1, ...r, high };
    if (r.rule)
      shape(m, "square", spot(0, y), turn, {
        ...look,
        size: w * 0.88,
        tall: Math.max(high, 0.004),
      });
    else if (r.shapes) {
      const n = r.shapes.length;
      const step = Math.min(high * 1.12, (w * 0.94) / n);
      const size = step / 1.12;
      const from =
        align === "left"
          ? edge + step / 2
          : align === "right"
            ? edge - step * (n - 0.5)
            : (-(n - 1) / 2) * step;
      r.shapes.forEach((name, i) => {
        const p = spot(from + i * step, y);
        shape(m, name, p, turn, { ...look, size: r.ban ? size * 0.66 : size });
        if (r.ban)
          shape(m, "ban", p, turn, {
            ...look,
            ground: undefined,
            color: r.ban,
            size,
            layer: (look.layer ?? 1) + 1,
          });
      });
    } else if (r.words) {
      const room = align === "middle" ? w * 0.92 : w * 0.88;
      const plain = widthOf(r.words, look);
      letters(m, r.words, spot(edge, y), turn, {
        ...look,
        wide: r.wide ?? (plain > room ? room : undefined),
      });
    }
    y -= high / 2 + air(r) * k;
  }
}

/** A thin line round a field, a little inside its edge. */
export function outline(
  m: Model,
  [x, y, z]: Vec,
  [w, h]: Point,
  color: string,
  thick = 0.012,
  inset = 0.012,
) {
  const [a, b] = [w - inset * 2, h - inset * 2];
  for (const s of [-1, 1]) {
    shape(m, "square", [x, y + (s * (b - thick)) / 2, z], 0, {
      size: a,
      tall: thick,
      color,
      layer: 1,
    });
    shape(m, "square", [x + (s * (a - thick)) / 2, y, z], 0, {
      size: thick,
      tall: b,
      color,
      layer: 1,
    });
  }
}

/** Width in metres of a line of words. */
export function widthOf(words: string, look: LetterLook = {}) {
  const { high = 0.3, font = "sans" } = look;
  const mark = write(words, font, 40, 5, look);
  return ((mark.w - 10) * high) / 40;
}
