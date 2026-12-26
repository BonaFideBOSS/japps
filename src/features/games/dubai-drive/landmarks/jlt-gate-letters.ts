// The heavy round letters on the signs of Jumeirah Lakes Towers, drawn as shapes:
// no device has their font. A letter is one high; strokes are a quarter as thick.

type Ctx = CanvasRenderingContext2D;
/** Corners of a filled shape, or a line drawn with a broad pen. */
type Part = number[][] | ((ctx: Ctx) => void);

const PEN = 0.255;
const HALF = PEN / 2;
const PI = Math.PI;

const pen =
  (draw: (ctx: Ctx) => void, wide = PEN): Part =>
  (ctx) => {
    ctx.beginPath();
    draw(ctx);
    ctx.lineWidth = wide;
    ctx.stroke();
  };
const box = (x: number, y: number, w: number, h: number): Part => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
const stem = box(0, 0, PEN, 1);
/** Bowl of B, P and R: a bar out, half a round, and a bar back. */
const bowl = (top: number, foot: number, out: number, wide: number) =>
  pen((c) => {
    const r = (foot - top - wide) / 2;
    const y = (top + foot) / 2;
    c.moveTo(HALF, y - r);
    c.lineTo(out - r - wide / 2, y - r);
    c.arc(out - r - wide / 2, y, r, -PI / 2, PI / 2);
    c.lineTo(HALF, y + r);
  }, wide);
const ring = (from: number, to: number) =>
  pen((c) => c.arc(0.5, 0.5, 0.5 - HALF, from, to));

/** Width of each letter, and its parts. */
const SHAPES: Record<string, [wide: number, ...parts: Part[]]> = {
  A: [
    1.02,
    [
      [0, 1],
      [0.36, 0],
      [0.66, 0],
      [1.02, 1],
      [0.75, 1],
      [0.51, 0.27],
      [0.27, 1],
    ],
    [
      [0.3, 0.6],
      [0.72, 0.6],
      [0.78, 0.8],
      [0.24, 0.8],
    ],
  ],
  B: [0.8, stem, bowl(0, 0.58, 0.75, 0.215), bowl(0.37, 1, 0.8, 0.215)],
  C: [0.9, ring(0.27 * PI, 1.73 * PI)],
  D: [
    0.98,
    pen((c) => {
      c.moveTo(HALF, HALF);
      c.lineTo(0.48, HALF);
      c.arc(0.48, 0.5, 0.5 - HALF, -PI / 2, PI / 2);
      c.lineTo(HALF, 1 - HALF);
      c.closePath();
    }),
  ],
  E: [
    0.77,
    stem,
    box(0, 0, 0.77, 0.22),
    box(0, 0.39, 0.7, 0.22),
    box(0, 0.78, 0.77, 0.22),
  ],
  F: [0.74, stem, box(0, 0, 0.74, 0.23), box(0, 0.41, 0.67, 0.22)],
  G: [0.98, ring(0, 1.72 * PI), box(0.53, 0.44, 0.45, 0.215)],
  H: [0.94, stem, box(0.94 - PEN, 0, PEN, 1), box(0, 0.385, 0.94, 0.23)],
  I: [PEN, stem],
  J: [
    0.67,
    pen((c) => {
      c.moveTo(0.67 - HALF, 0);
      c.lineTo(0.67 - HALF, 0.63);
      c.arc(0.3, 0.63, 0.37 - HALF, 0, 0.82 * PI);
    }),
  ],
  K: [
    0.96,
    stem,
    [
      [0.62, 0],
      [0.95, 0],
      [0.38, 0.72],
      [0.2, 0.72],
      [0.2, 0.53],
    ],
    [
      [0.36, 0.42],
      [0.58, 0.36],
      [0.98, 1],
      [0.66, 1],
    ],
  ],
  L: [0.68, stem, box(0, 0.77, 0.68, 0.23)],
  M: [
    1,
    [
      [0, 0],
      [0.27, 0],
      [0.5, 0.43],
      [0.73, 0],
      [1, 0],
      [1, 1],
      [0.74, 1],
      [0.74, 0.4],
      [0.5, 0.82],
      [0.26, 0.4],
      [0.26, 1],
      [0, 1],
    ],
  ],
  N: [
    0.95,
    [
      [0, 0],
      [0.26, 0],
      [0.7, 0.57],
      [0.7, 0],
      [0.95, 0],
      [0.95, 1],
      [0.69, 1],
      [0.25, 0.43],
      [0.25, 1],
      [0, 1],
    ],
  ],
  O: [1, ring(0, 2 * PI)],
  P: [0.78, stem, bowl(0, 0.66, 0.78, 0.23)],
  Q: [
    1.02,
    ring(0, 2 * PI),
    [
      [0.52, 0.66],
      [0.72, 0.54],
      [1.04, 0.92],
      [0.84, 1.06],
    ],
  ],
  R: [
    0.83,
    stem,
    bowl(0, 0.64, 0.78, 0.22),
    [
      [0.3, 0.56],
      [0.58, 0.52],
      [0.84, 1],
      [0.55, 1],
    ],
  ],
  S: [
    0.78,
    pen((c) => {
      c.moveTo(0.68, 0.2);
      c.bezierCurveTo(0.56, 0.05, 0.13, 0.06, 0.13, 0.29);
      c.bezierCurveTo(0.13, 0.54, 0.66, 0.44, 0.66, 0.71);
      c.bezierCurveTo(0.66, 0.95, 0.2, 0.95, 0.07, 0.78);
    }, 0.235),
  ],
  T: [0.8, box(0, 0, 0.8, 0.24), box(0.4 - HALF, 0, PEN, 1)],
  U: [
    0.92,
    pen((c) => {
      c.moveTo(HALF, 0);
      c.lineTo(HALF, 0.54);
      c.arc(0.46, 0.54, 0.46 - HALF, PI, 0, true);
      c.lineTo(0.92 - HALF, 0);
    }),
  ],
  V: [
    1,
    [
      [0, 0],
      [0.28, 0],
      [0.5, 0.68],
      [0.72, 0],
      [1, 0],
      [0.64, 1],
      [0.36, 1],
    ],
  ],
  W: [
    1.4,
    [
      [0, 0],
      [0.27, 0],
      [0.42, 0.6],
      [0.58, 0],
      [0.82, 0],
      [0.98, 0.6],
      [1.13, 0],
      [1.4, 0],
      [1.11, 1],
      [0.86, 1],
      [0.7, 0.42],
      [0.54, 1],
      [0.29, 1],
    ],
  ],
  X: [
    0.98,
    [
      [0, 0],
      [0.31, 0],
      [0.49, 0.3],
      [0.67, 0],
      [0.98, 0],
      [0.65, 0.5],
      [0.98, 1],
      [0.67, 1],
      [0.49, 0.7],
      [0.31, 1],
      [0, 1],
      [0.33, 0.5],
    ],
  ],
  Y: [
    0.96,
    [
      [0, 0],
      [0.29, 0],
      [0.48, 0.35],
      [0.67, 0],
      [0.96, 0],
      [0.61, 0.6],
      [0.61, 1],
      [0.35, 1],
      [0.35, 0.6],
    ],
  ],
};

/** Air between two letters, against their height; round ones overlap. */
const GAP = 0.06;
export const lengthOf = (word: string, gap = GAP) =>
  [...word].reduce((sum, c) => sum + SHAPES[c][0] + gap, -gap);

/**
 * Sets a word in capitals: `x` is its middle, `y` its top, `high` in points; the
 * letters are squeezed or stretched to `wide` points if that is given.
 */
export function capitals(
  ctx: Ctx,
  word: string,
  x: number,
  y: number,
  high: number,
  color: string,
  gap = GAP,
  wide = lengthOf(word, gap) * high,
) {
  ctx.save();
  ctx.translate(x - wide / 2, y);
  ctx.scale(wide / lengthOf(word, gap), high);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineJoin = "miter";
  ctx.lineCap = "butt";
  for (const letter of word) {
    const [wide, ...parts] = SHAPES[letter];
    for (const part of parts) {
      if (typeof part === "function") {
        part(ctx);
        continue;
      }
      ctx.beginPath();
      for (const [u, v] of part) ctx.lineTo(u, v);
      ctx.closePath();
      ctx.fill();
    }
    ctx.translate(wide + gap, 0);
  }
  ctx.restore();
}
