export type Ctx = CanvasRenderingContext2D;

const ARABIC =
  "'Geeza Pro', 'Noto Kufi Arabic', 'Segoe UI', 'Noto Sans Arabic', Tahoma, 'DejaVu Sans', sans-serif";

/** Usual weight of each kind of letter, and what common systems have of it. */
const FONTS = {
  sans: [600, "'Helvetica Neue', Helvetica, Arial, sans-serif"],
  light: [300, "'Helvetica Neue', 'Segoe UI', Inter, Arial, sans-serif"],
  bold: [800, "'Helvetica Neue', Inter, Arial, sans-serif"],
  heavy: [900, "'Arial Black', 'Helvetica Neue', Inter, Arial, sans-serif"],
  narrow: [
    700,
    "'Arial Narrow', 'Roboto Condensed', Impact, Arial, sans-serif",
  ],
  round: [
    700,
    "'Arial Rounded MT Bold', 'SF Pro Rounded', 'Varela Round', 'Trebuchet MS', Verdana, sans-serif",
  ],
  deco: [
    500,
    "Futura, 'Century Gothic', 'Avenir Next', 'Trebuchet MS', Inter, sans-serif",
  ],
  serif: [600, "Didot, 'Bodoni 72', 'Bodoni MT', 'Times New Roman', serif"],
  roman: [700, "Georgia, 'Times New Roman', serif"],
  slab: [700, "Rockwell, 'Roboto Slab', 'Bookman Old Style', Georgia, serif"],
  script: [
    500,
    "'Snell Roundhand', 'Segoe Script', 'Brush Script MT', 'Apple Chancery', 'URW Chancery L', cursive",
  ],
  hand: [
    700,
    "'Marker Felt', 'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive",
  ],
} as const;

export type Font = keyof typeof FONTS;

const isArabic = (words: string) => /[\u0600-\u06ff\ufb50-\ufefc]/.test(words);

/** One drawing of the picture, with a rim of `rim` points around it. */
export interface Mark {
  key: string;
  w: number;
  h: number;
  rim: number;
  draw: (ctx: Ctx) => void;
}

let scratch: Ctx | null = null;

/** A canvas to measure and draw on, at least so large. */
export function sketch(w = 1, h = 1): Ctx | null {
  scratch ??= document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true });
  if (!scratch) return null;
  const { canvas } = scratch;
  if (canvas.width < w || canvas.height < h) {
    canvas.width = Math.max(canvas.width, Math.ceil(w));
    canvas.height = Math.max(canvas.height, Math.ceil(h));
  }
  return scratch;
}

interface Written extends Mark {
  /** Points from the top of the drawing to the foot of the letters. */
  foot: number;
  /** Points of a capital's height. */
  cap: number;
}

const written = new Map<string, Written>();

/** Measures a line of text whose capitals are `cap` points high. */
export function write(
  words: string,
  font: Font,
  cap: number,
  rim: number,
  {
    weight,
    italic = false,
    space = 0,
  }: { weight?: number; italic?: boolean; space?: number },
): Written {
  const key = [words, font, cap, rim, weight, italic, space].join("|");
  const known = written.get(key);
  if (known) return known;
  const arabic = isArabic(words);
  const [usual, family] = FONTS[font];
  const style = (em: number) =>
    `${italic && !arabic ? "italic " : ""}${weight ?? usual} ${em}px ${arabic ? ARABIC : family}`;
  const pen = sketch();
  const ready = (ctx: Ctx, em: number) => {
    ctx.font = style(em);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.direction = arabic ? "rtl" : "ltr";
    ctx.fillStyle = "#fff";
  };
  // Arabic is as high as its upright alif, everything else as its capitals.
  if (pen) ready(pen, 100);
  const tall = pen?.measureText(arabic ? "ا" : "H").actualBoundingBoxAscent;
  const em = (cap * 100) / (tall || 72);
  if (pen) ready(pen, em);
  const spaced = space && !arabic ? [...words] : null;
  const gap = space * em;
  const steps = spaced?.map(
    (c) => (pen?.measureText(c).width ?? em * 0.6) + gap,
  );
  const all = pen?.measureText(words);
  const usualWidth = words.length * em * 0.55;
  const left = all?.actualBoundingBoxLeft ?? 0;
  const right =
    steps?.reduce((sum, w) => sum + w, -gap) ??
    all?.actualBoundingBoxRight ??
    usualWidth;
  const up = Math.max(all?.actualBoundingBoxAscent ?? cap, 1);
  const down = Math.max(all?.actualBoundingBoxDescent ?? 0, 0);
  const mark: Written = {
    key,
    w: Math.ceil(left + right + rim * 2) + 1,
    h: Math.ceil(up + down + rim * 2) + 1,
    rim,
    foot: up + rim,
    cap,
    draw: (ctx) => {
      ready(ctx, em);
      let x = rim + left;
      if (!spaced || !steps) ctx.fillText(words, x, rim + up);
      else
        for (const [i, c] of spaced.entries()) {
          ctx.fillText(c, x, rim + up);
          x += steps[i];
        }
    },
  };
  written.set(key, mark);
  return mark;
}

const { PI } = Math;

/** Lines from point to point; a second list starts a new line. */
const lines = (c: Ctx, ...lists: number[][]) => {
  c.beginPath();
  for (const list of lists)
    for (let i = 0; i < list.length; i += 2)
      if (i) c.lineTo(list[i], list[i + 1]);
      else c.moveTo(list[i], list[i + 1]);
};

const fill = (c: Ctx, ...lists: number[][]) => {
  lines(c, ...lists);
  c.closePath();
  c.fill();
};

const stroke = (c: Ctx, w: number, ...lists: number[][]) => {
  c.lineWidth = w;
  c.lineCap = c.lineJoin = "round";
  lines(c, ...lists);
  c.stroke();
};

const dot = (c: Ctx, x: number, y: number, r: number) => {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
};

const hoop = (
  c: Ctx,
  x: number,
  y: number,
  r: number,
  w: number,
  a = 0,
  b = PI * 2,
) => {
  c.lineWidth = w;
  c.lineCap = "round";
  c.beginPath();
  c.arc(x, y, r, a, b);
  c.stroke();
};

/** Closed curve through control points: four at a time after the first. */
const blob = (c: Ctx, x: number, y: number, ...q: number[][]) => {
  c.beginPath();
  c.moveTo(x, y);
  for (const [a, b, d, e, f, g] of q) c.bezierCurveTo(a, b, d, e, f, g);
  c.closePath();
  c.fill();
};

export const corners = (n: number, r: number, turn = 0, r1 = r) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * PI * 2 - PI / 2 + turn;
    const k = i % 2 ? r1 : r;
    return [50 + Math.cos(a) * k, 50 + Math.sin(a) * k];
  }).flat();

/** Plain shapes in a square of 100 by 100, for emblems and pictograms. */
const SHAPES = {
  disc: (c) => dot(c, 50, 50, 50),
  ring: (c) => hoop(c, 50, 50, 44, 12),
  thinRing: (c) => hoop(c, 50, 50, 47.5, 5),
  ban: (c) => {
    hoop(c, 50, 50, 44, 11);
    stroke(c, 10, [20, 20, 80, 80]);
  },
  square: (c) => c.fillRect(0, 0, 100, 100),
  tile: (c) => {
    c.beginPath();
    c.roundRect(0, 0, 100, 100, 11);
    c.fill();
  },
  frame: (c) => {
    c.lineWidth = 7;
    c.strokeRect(3.5, 3.5, 93, 93);
  },
  triangle: (c) => {
    fill(c, [50, 10, 95, 88, 5, 88]);
    stroke(c, 9, [50, 10, 95, 88, 5, 88, 50, 10]);
  },
  octagon: (c) => fill(c, corners(8, 54, PI / 8)),
  diamond: (c) => fill(c, [50, 0, 100, 50, 50, 100, 0, 50]),
  star: (c) => fill(c, corners(10, 50, 0, 20)),
  rosette: (c) => fill(c, corners(16, 50, 0, 38)),
  heart: (c) =>
    blob(
      c,
      50,
      95,
      [-20, 50, 2, 2, 28, 5],
      [40, 6, 47, 14, 50, 24],
      [53, 14, 60, 6, 72, 5],
      [98, 2, 120, 50, 50, 95],
    ),
  leaf: (c) =>
    blob(c, 50, 100, [10, 80, 5, 30, 50, 0], [95, 30, 90, 80, 50, 100]),
  drop: (c) =>
    blob(
      c,
      50,
      0,
      [62, 28, 86, 46, 86, 66],
      [86, 111, 14, 111, 14, 66],
      [14, 46, 38, 28, 50, 0],
    ),
  moon: (c) =>
    blob(c, 68, 4, [-24, -2, -24, 102, 68, 96], [22, 82, 22, 18, 68, 4]),
  sun: (c) => {
    dot(c, 50, 50, 24);
    for (let i = 0; i < 8; i++) {
      const [x, y] = [Math.cos((i * PI) / 4), Math.sin((i * PI) / 4)];
      stroke(c, 7, [50 + x * 34, 50 + y * 34, 50 + x * 46, 50 + y * 46]);
    }
  },
  arrow: (c) =>
    fill(c, [50, 2, 88, 44, 62, 44, 62, 98, 38, 98, 38, 44, 12, 44]),
  bend: (c) => {
    c.lineWidth = 16;
    lines(c, [28, 98, 28, 52]);
    c.arc(50, 52, 22, PI, PI * 1.5);
    c.lineTo(66, 30);
    c.stroke();
    fill(c, [62, 6, 98, 30, 62, 54]);
  },
  chevron: (c) => fill(c, [22, 0, 56, 0, 92, 50, 56, 100, 22, 100, 58, 50]),
  cross: (c) =>
    fill(
      c,
      [
        34, 0, 66, 0, 66, 34, 100, 34, 100, 66, 66, 66, 66, 100, 34, 100, 34,
        66, 0, 66, 0, 34, 34, 34,
      ],
    ),
  check: (c) => stroke(c, 16, [12, 54, 40, 82, 90, 20]),
  bar: (c) => c.fillRect(8, 38, 84, 24),
  slash: (c) => stroke(c, 11, [18, 18, 82, 82]),
  saltire: (c) => stroke(c, 11, [18, 18, 82, 82], [82, 18, 18, 82]),
  bolt: (c) => fill(c, [62, 0, 18, 56, 46, 56, 34, 100, 82, 38, 54, 38]),
  flame: (c) =>
    blob(
      c,
      52,
      0,
      [58, 26, 88, 40, 84, 68],
      [82, 90, 66, 100, 50, 100],
      [30, 100, 14, 86, 16, 64],
      [18, 46, 32, 40, 34, 24],
      [44, 34, 46, 40, 46, 46],
      [54, 34, 56, 18, 52, 0],
    ),
  person: (c) => {
    dot(c, 50, 13, 12);
    stroke(c, 17, [50, 36, 50, 60]);
    stroke(c, 10, [46, 58, 36, 94], [54, 58, 66, 94]);
    stroke(c, 8, [44, 34, 28, 56], [56, 34, 72, 56]);
  },
  walker: (c) => {
    dot(c, 56, 11, 11);
    stroke(c, 15, [52, 33, 48, 58]);
    stroke(c, 10, [47, 58, 62, 76, 60, 96], [48, 58, 38, 78, 20, 92]);
    stroke(c, 7.5, [54, 32, 72, 48], [48, 32, 32, 48, 32, 58]);
  },
  wheelchair: (c) => {
    dot(c, 42, 10, 9);
    stroke(c, 10, [43, 27, 47, 56, 72, 56, 82, 86]);
    stroke(c, 7, [46, 38, 66, 38]);
    hoop(c, 44, 68, 26, 8, 0.4, PI * 1.35);
  },
  bicycle: (c) => {
    for (const x of [22, 78]) hoop(c, x, 66, 19, 6);
    stroke(
      c,
      6,
      [22, 66, 38, 36, 68, 36, 48, 66, 22, 66],
      [48, 66, 34, 28, 28, 28, 42, 28],
      [78, 66, 64, 26, 74, 24],
    );
  },
  scooter: (c) => {
    for (const x of [20, 80]) hoop(c, x, 82, 9, 6);
    stroke(
      c,
      7,
      [20, 74, 30, 74, 62, 74, 72, 74],
      [80, 76, 64, 16],
      [54, 16, 74, 16],
    );
  },
  skater: (c) => {
    dot(c, 60, 12, 10);
    stroke(c, 12, [54, 32, 46, 54]);
    stroke(
      c,
      8,
      [46, 54, 60, 68, 54, 86],
      [46, 54, 32, 66, 30, 84],
      [54, 32, 76, 44],
      [52, 32, 30, 36],
    );
    stroke(c, 5, [16, 88, 72, 88]);
    for (const x of [28, 60]) dot(c, x, 95, 5);
  },
  smoke: (c) => {
    c.fillRect(6, 56, 64, 13);
    c.fillRect(74, 56, 7, 13);
    c.fillRect(85, 56, 7, 13);
    stroke(
      c,
      5,
      [78, 48, 78, 38, 66, 32, 66, 22],
      [89, 48, 89, 32, 78, 26, 78, 14],
    );
  },
  climber: (c) => {
    c.fillRect(8, 40, 84, 7);
    for (const x of [12, 32, 52, 72]) c.fillRect(x, 40, 6, 58);
    dot(c, 60, 10, 10);
    stroke(c, 10, [54, 24, 44, 44], [44, 44, 62, 58, 58, 74]);
    stroke(c, 7, [54, 24, 74, 36], [54, 24, 32, 38]);
  },
  swimmer: (c) => {
    dot(c, 74, 34, 11);
    stroke(c, 10, [18, 60, 46, 40, 34, 24, 56, 18]);
    for (const y of [74, 92]) {
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(2, y);
      for (let x = 2; x < 98; x += 24)
        c.bezierCurveTo(x + 8, y - 13, x + 16, y + 11, x + 24, y);
      c.stroke();
    }
  },
  dog: (c) => {
    fill(
      c,
      [
        10, 34, 24, 34, 30, 46, 72, 46, 88, 30, 92, 34, 80, 54, 80, 92, 70, 92,
        68, 68, 40, 68, 36, 92, 26, 92, 26, 58, 18, 52, 4, 50, 2, 42,
      ],
    );
    fill(c, [14, 36, 14, 22, 24, 34]);
  },
  camera: (c) => {
    fill(c, [6, 30, 70, 12, 78, 40, 14, 58]);
    fill(c, [78, 16, 96, 20, 90, 42, 84, 38]);
    stroke(c, 8, [38, 54, 38, 78, 10, 78], [10, 64, 10, 92]);
  },
  phone: (c) => {
    c.lineWidth = 9;
    c.beginPath();
    c.roundRect(27, 4, 46, 92, 9);
    c.stroke();
    dot(c, 50, 84, 4.5);
  },
  hand: (c) => {
    stroke(
      c,
      11,
      [30, 50, 30, 22],
      [45, 48, 45, 12],
      [60, 48, 60, 14],
      [75, 52, 75, 26],
      [24, 66, 10, 48],
    );
    blob(
      c,
      24,
      48,
      [40, 44, 66, 44, 80, 50],
      [82, 80, 72, 98, 50, 98],
      [34, 98, 24, 80, 24, 48],
    );
  },
  recycle: (c) => {
    for (let i = 0; i < 3; i++) {
      c.save();
      c.translate(50, 54);
      c.rotate((i * PI * 2) / 3);
      fill(
        c,
        [
          -20, -22, -8, -42, 10, -42, 20, -26, 28, -30, 22, -6, -2, -14, 7, -19,
          1, -29, -9, -14,
        ],
      );
      c.restore();
    }
  },
  lift: (c) => {
    fill(c, [28, 4, 44, 26, 12, 26]);
    fill(c, [72, 26, 88, 4, 56, 4]);
    c.lineWidth = 6;
    c.strokeRect(8, 36, 84, 60);
    for (const x of [32, 68]) {
      dot(c, x, 50, 7);
      stroke(c, 11, [x, 64, x, 86]);
    }
  },
  stairs: (c) =>
    fill(
      c,
      [
        4, 96, 4, 80, 27, 80, 27, 60, 50, 60, 50, 40, 73, 40, 73, 20, 97, 20,
        97, 4, 60, 4, 60, 24, 37, 24, 37, 44, 14, 44, 14, 64, 0, 64,
      ],
    ),
  cup: (c) => {
    blob(c, 14, 38, [14, 78, 22, 88, 42, 88], [64, 88, 72, 78, 72, 38]);
    hoop(c, 74, 54, 12, 7, -1.4, 1.5);
    stroke(c, 5, [32, 28, 36, 18, 30, 8], [52, 28, 56, 18, 50, 8]);
    c.fillRect(8, 92, 72, 6);
  },
  fork: (c) => {
    stroke(c, 8, [30, 40, 30, 96], [70, 52, 70, 96]);
    stroke(c, 5, [18, 4, 18, 28, 30, 40, 42, 28, 42, 4], [30, 4, 30, 36]);
    blob(c, 70, 4, [88, 14, 88, 50, 70, 56], [66, 40, 66, 20, 70, 4]);
  },
  burger: (c) => {
    blob(c, 6, 44, [8, 4, 92, 4, 94, 44]);
    c.fillRect(4, 50, 92, 9);
    c.fillRect(8, 64, 84, 10);
    blob(
      c,
      8,
      80,
      [8, 98, 20, 98, 24, 98],
      [44, 98, 60, 98, 76, 98],
      [90, 98, 92, 90, 92, 80],
    );
  },
  pizza: (c) => {
    fill(c, [50, 98, 8, 22, 92, 22]);
    stroke(c, 13, [8, 14, 30, 7, 50, 5, 70, 7, 92, 14]);
  },
  cone: (c) => {
    fill(c, [26, 52, 74, 52, 50, 100]);
    dot(c, 50, 22, 20);
    dot(c, 32, 38, 15);
    dot(c, 68, 38, 15);
  },
  fish: (c) => {
    blob(
      c,
      2,
      50,
      [22, 14, 60, 18, 76, 46],
      [84, 34, 92, 28, 98, 26],
      [92, 44, 92, 58, 98, 76],
      [90, 72, 82, 64, 76, 56],
      [58, 84, 22, 86, 2, 50],
    );
  },
  hanger: (c) => {
    stroke(c, 8, [50, 40, 94, 78, 6, 78, 50, 40, 50, 30]);
    hoop(c, 50, 20, 10, 7, PI, PI * 2.4);
  },
  bag: (c) => {
    fill(c, [12, 34, 88, 34, 94, 98, 6, 98]);
    hoop(c, 50, 30, 20, 8, PI, PI * 2);
  },
  eye: (c) => {
    c.lineWidth = 8;
    lines(c, [2, 50]);
    c.quadraticCurveTo(50, 2, 98, 50);
    c.quadraticCurveTo(50, 98, 2, 50);
    c.stroke();
    dot(c, 50, 50, 15);
  },
  tooth: (c) =>
    blob(
      c,
      50,
      14,
      [84, -8, 104, 20, 84, 56],
      [80, 70, 80, 98, 70, 98],
      [58, 98, 60, 66, 50, 66],
      [40, 66, 42, 98, 30, 98],
      [20, 98, 20, 70, 16, 56],
      [-4, 20, 16, -8, 50, 14],
    ),
  scissors: (c) => {
    for (const x of [26, 74]) hoop(c, x, 78, 14, 8);
    stroke(c, 8, [34, 66, 72, 6], [66, 66, 28, 6]);
  },
  bottle: (c) => {
    c.fillRect(40, 0, 20, 14);
    fill(c, [42, 18, 58, 18, 58, 32, 78, 48, 78, 98, 22, 98, 22, 48, 42, 32]);
  },
  wave: (c) => {
    c.lineWidth = 10;
    for (const y of [26, 52, 78]) {
      lines(c, [2, y]);
      for (let x = 2; x < 98; x += 48)
        c.bezierCurveTo(x + 16, y - 20, x + 32, y + 20, x + 48, y);
      c.stroke();
    }
  },
  palm: (c) => {
    stroke(c, 7, [48, 98, 52, 62, 50, 34]);
    for (const [x, y, k] of [
      [4, 40, 14],
      [16, 10, 0],
      [50, 0, 0],
      [84, 10, 0],
      [96, 40, 14],
    ])
      blob(
        c,
        50,
        34,
        [(x + 50) / 2, y - 12, x, y - 4, x, y + k],
        [(x + 50) / 2, y + 8, 50, 30, 50, 34],
      );
  },
  anchor: (c) => {
    hoop(c, 50, 13, 9, 7);
    stroke(c, 8, [50, 24, 50, 92], [30, 38, 70, 38]);
    hoop(c, 50, 52, 38, 8, 0.25, PI - 0.25);
  },
} satisfies Record<string, (ctx: Ctx) => void>;

export type Shape = keyof typeof SHAPES;

export const shapeMark = (name: Shape, size: number, rim: number): Mark => ({
  key: `${name}*${size}*${rim}`,
  w: size + rim * 2,
  h: size + rim * 2,
  rim,
  draw: (ctx) => {
    ctx.translate(rim, rim);
    ctx.scale(size / 100, size / 100);
    ctx.fillStyle = ctx.strokeStyle = "#fff";
    SHAPES[name](ctx);
  },
});
