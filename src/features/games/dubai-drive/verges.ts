// What stands beside and above the main roads, after street photographs: barriers,
// lamps, gantries, and the paint of junctions. The map stages roadsides.py, verges.py
// and gantries.py decide where; the codes here are theirs.
import type { Packed } from "./format";
import { decodeLines } from "./format";
import { type Ground, offsets } from "./mesh";
import {
  CONCRETE,
  CREST,
  crease,
  HATCH,
  LAMP,
  type Look,
  METAL,
  PAINT,
  PLAIN,
  POSTER,
  RAILING,
  ROAD,
  SIGN_BACK,
  type Solid,
  sweep,
  WAVES,
  YELLOW_BOX,
} from "./solid";

const steel: Look = [178, 182, 184, METAL];
const tube: Look = [116, 120, 124, METAL];
const pale: Look = [200, 201, 200, CONCRETE];
const white: Look = [238, 239, 236, SIGN_BACK];

// ----- barriers -----

type Section = [out: number, up: number][];
/** The corrugated beam, 31 cm high, bulging towards the traffic. */
const BEAM: Section = [
  [0.03, 0.44],
  [0.11, 0.5],
  [0.04, 0.595],
  [0.11, 0.69],
  [0.03, 0.75],
];
/** New Jersey form: a steep foot that turns wheels away. */
const JERSEY: Section = [
  [0.3, -0.05],
  [0.3, 0.08],
  [0.16, 0.34],
  [0.09, 1],
  [-0.09, 1],
  [-0.16, 0.34],
  [-0.3, 0.08],
  [-0.3, -0.05],
];
const PARAPET: Section = [
  [0.2, -0.05],
  [0.2, 1.08],
  [-0.2, 1.08],
  [-0.2, -0.05],
];

type Posts = (
  line: number[][],
  gap: number,
  visit: (x: number, y: number, z: number, angle: number) => void,
) => void;

/** Barrier `kind` along a line that has the traffic on its left; false for kinds built elsewhere. */
export function barrier(
  kind: number,
  line: number[][],
  solid: Solid,
  trim: Solid,
  posts: Posts,
) {
  const n = offsets(line);
  if (kind === 1) {
    sweep(solid, line, n, BEAM, steel, -1);
    posts(line, 3, (x, y, z, a) => {
      trim.place(x, y, z, a);
      // Three sides of a channel, open where nobody looks.
      const [u, v, w] = [-0.13, 0.03, 0.04];
      for (const [p, q, r, t] of [
        [v, w, v, -w],
        [u, w, v, w],
        [v, -w, u, -w],
      ])
        trim.face(
          [
            [p, -0.25, q],
            [r, -0.25, t],
            [r, 0.71, t],
            [p, 0.71, q],
          ],
          steel,
        );
    });
  } else if (kind === 2) sweep(solid, line, n, JERSEY, pale);
  else if (kind === 5)
    sweep(solid, line, n, PARAPET, (k) =>
      k === 2 ? pale : [200, 201, 200, CREST],
    );
  else if (kind >= 6 && kind <= 8) {
    const look: Look =
      kind === 6
        ? [26, 26, 28, RAILING]
        : kind === 7
          ? [217, 207, 174, WAVES]
          : [176, 180, 182, RAILING];
    sweep(
      solid,
      line,
      n,
      [
        [0, 0.02],
        [0, 1.2],
      ],
      look,
    );
  } else return false;
  return true;
}

// ----- lamps -----

type Head = readonly [y: number, reach: number, side?: number];
/** Heights at which the lamps below are drawn; every one is stretched to its own. */
const TALL = [17, 12, 12.5, 15, 11, 14, 14];
/** T, single arm, crescent, twin arms, twin lanterns, long curve, leaning spots. */
export const vergeHeads: readonly (readonly Head[])[] = [
  [
    [16.95, 1.45],
    [16.95, -1.45],
  ],
  [[11.9, 1.35]],
  [
    [12.1, 2.1],
    [8.2, -0.8],
  ],
  [
    [14.8, 2.2],
    [14.8, -2.2],
  ],
  [
    [9.6, 1.25],
    [9.6, -1.25],
  ],
  [[13.7, 2.6]],
  [
    [13.2, 1.7],
    [12.6, 1.5],
  ],
];
/** Width of the pool of light at that height, and how far out it lies. */
export const vergePools: readonly (readonly [number, number])[] = [
  [108, 0],
  [58, 3.2],
  [50, 3],
  [70, 0],
  [38, 0],
  [54, 3.6],
  [54, 3],
];
/**
 * Those with white light, as numbers behind the ten lamps of street.ts. The
 * highways have golden light.
 */
export const vergeCold = [12, 13, 16];

/** A lamp of the map: its kind, and how much taller it is than drawn. */
export function lampOf(code: number): [kind: number, stretch: number] {
  const kind = code & 255;
  return [kind, code > 255 ? (code >> 8) / 4 / TALL[kind - 10] : 1];
}

const flat = (
  s: Solid,
  y: number,
  z: number,
  long: number,
  far: boolean,
  metal: Look,
) => {
  s.box(far ? 0.34 : 0.32, far ? 0.16 : 0.1, long, 0, y, z, metal);
  if (!far)
    s.box(0.24, 0.02, long * 0.8, 0, y - 0.022, z, [255, 250, 240, LAMP]);
};

/** `kind` counts from the T; `box` hangs an advertising box on the pole. */
export function vergeLamp(
  s: Solid,
  kind: number,
  far: boolean,
  stretch = 1,
  box = 0,
) {
  const h = TALL[kind] * stretch;
  const metal: Look =
    kind === 3
      ? [85, 82, 77, METAL]
      : kind === 4
        ? [46, 46, 48, METAL]
        : kind === 5
          ? [140, 122, 94, METAL]
          : kind === 6
            ? [226, 226, 222, METAL]
            : kind === 0
              ? [111, 114, 117, METAL]
              : [142, 145, 147, METAL];
  const r = 0.05 + 0.0062 * h;
  const sides = far ? 3 : 9;
  if (kind === 5) {
    // Bent over in one long curve towards the road.
    const steps = far ? 4 : 9;
    let last: [number, number, number] = [0, -0.2, 0];
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const next: typeof last = [0, h * t ** 0.86, 2.3 * t ** 3.4];
      s.tube(
        last,
        next,
        r * (1.25 - t * 0.7),
        r * (1.18 - t * 0.7),
        sides,
        metal,
      );
      last = next;
    }
    flat(s, h - 0.22, 2.6, 1, far, metal);
    return;
  }
  if (kind === 6) {
    s.tube([0, -0.2, -0.4], [0, h, 1.5], r * 1.7, r * 0.6, sides, metal);
    for (const [y, z] of vergeHeads[6])
      s.box(0.42, 0.24, 0.5, 0, y * stretch - 0.1, z, metal);
    return;
  }
  if (far) s.tube([0, 0, 0], [0, h, 0], r, r * 0.55, 3, metal);
  else {
    s.turned(
      [
        [r * 1.9, -0.2],
        [r * 1.9, 0.05],
        [r * 1.12, 0.08],
        [r * 0.5, h],
      ],
      9,
      metal,
    );
    if (kind === 3)
      s.turned(
        [
          [r * 1.3, 0.06],
          [r * 1.28, 3],
          [r * 0.9, 3.05],
        ],
        9,
        [206, 156, 62, PLAIN],
      );
  }
  if (kind === 0) {
    s.box(0.1, 0.1, 2.2, 0, h - 0.08, 0, metal);
    for (const e of [-1.45, 1.45]) flat(s, h - 0.07, e, 1.1, far, metal);
  } else if (kind === 1) {
    s.box(0.08, 0.08, 1, 0, h - 0.1, 0.5, metal);
    flat(s, h - 0.09, 1.35, 0.9, far, metal);
  } else if (kind === 2) {
    // A crescent that dips and rises again at its tips.
    const low = 8.2 * stretch;
    let last: [number, number, number] = [0, h - 1.5, 0];
    for (let i = 1; i <= (far ? 2 : 5); i++) {
      const t = i / (far ? 2 : 5);
      const next: typeof last = [
        0,
        h - 1.5 + 1.1 * Math.sin(t * 1.5),
        1.75 * t,
      ];
      s.tube(last, next, 0.06, 0.05, far ? 3 : 6, metal);
      last = next;
    }
    flat(s, h - 0.42, 2.1, 0.9, far, metal);
    s.tube([0, low - 0.3, 0], [0, low, -0.6], 0.045, 0.035, far ? 3 : 6, metal);
    flat(s, low - 0.02, -0.8, 0.55, far, metal);
  } else if (kind === 3) {
    for (const e of [-1, 1]) {
      s.tube(
        [0, h - 1.1, 0],
        [0, h - 0.35, 0.9 * e],
        0.06,
        0.05,
        far ? 3 : 6,
        metal,
      );
      s.tube(
        [0, h - 0.35, 0.9 * e],
        [0, h - 0.16, 1.9 * e],
        0.05,
        0.045,
        far ? 3 : 6,
        metal,
      );
      flat(s, h - 0.2, 2.2 * e, 0.85, far, metal);
    }
    if (!far)
      for (const y of [h - 1.6, h - 2])
        s.turned(
          [
            [r * 0.6, y],
            [r * 1.7, y + 0.04],
            [r * 0.6, y + 0.08],
          ],
          9,
          metal,
        );
  } else if (kind === 4) {
    const arm = h * 0.88;
    for (const e of [-1, 1]) {
      s.tube(
        [0, arm - 0.5, 0],
        [0, arm + 0.5, 0.7 * e],
        0.05,
        0.045,
        far ? 3 : 6,
        metal,
      );
      s.tube(
        [0, arm + 0.5, 0.7 * e],
        [0, arm + 0.28, 1.25 * e],
        0.045,
        0.035,
        far ? 3 : 6,
        metal,
      );
      s.turned(
        [
          [0.05, arm + 0.3],
          [0.17, arm + 0.12],
          [0.26, arm - 0.16],
        ],
        far ? 4 : 9,
        metal,
        0,
        1.25 * e,
      );
      if (!far)
        s.turned(
          [
            [0.24, arm - 0.15],
            [0.02, arm - 0.24],
          ],
          9,
          [255, 236, 204, LAMP],
          0,
          1.25 * e,
        );
    }
  }
  if (box && !far) poster(s, box === 2 ? 2.1 : 1.2, box === 2 ? 4.1 : 1.8);
}

/** A lit box with a picture on both sides, read along the road. */
function poster(s: Solid, w: number, h: number, y = 2.5, deep = 0.32) {
  s.box(deep, h, w, 0, y, 0, [98, 101, 104, METAL]);
  const [a, b] = [w / 2 - 0.09, 0.09];
  // Each picture is a play of colours that follows from its number.
  const seed = (s.count * 37) % 251;
  for (const e of [1, -1]) {
    // Far enough in front of the box for boards that are seen from half a kilometre.
    const x = (deep / 2 + (deep > 0.5 ? 0.08 : 0.03)) * e;
    s.face(
      [
        [x, y + b, a * e],
        [x, y + b, -a * e],
        [x, y + h - b, -a * e],
        [x, y + h - b, a * e],
      ],
      [(seed + (e > 0 ? 0 : 97)) % 256, 255, 255, POSTER],
      [
        [0, 1],
        [1, 1],
        [1, 0],
        [0, 0],
      ],
    );
  }
}

/** A big board on one stout post, set back from a highway. */
function unipole(s: Solid) {
  s.tube([0, -0.5, 0], [0, 9.4, 0], 0.5, 0.45, 8, [150, 153, 155, METAL]);
  poster(s, 12, 4.2, 9, 0.9);
}

/** Red posts at the tip where two roads part, in those of three rows that stand clear of the lanes: 1, 2 and 4. */
export function spikes(s: Solid, gap: number, rows: number) {
  const red: Look = [196, 40, 32, PLAIN];
  const n = Math.min(Math.max(Math.round(gap / 0.7), 2), 5);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.62;
    for (const [row, z] of [0.5, 3.2, 5.9].entries()) {
      if (!(rows & (1 << row)) || (z > 3 && i % 2)) continue;
      s.turned(
        [
          [0.055, -0.1],
          [0.055, 0.78],
          [0.01, 0.8],
        ],
        6,
        red,
        x * (1 - z * 0.09),
        z,
      );
    }
  }
}

/** A red arrow on white outside of a sharp bend. */
export function arrowBoard(s: Solid, right: boolean, deck: boolean) {
  const foot = deck ? 0.25 : 1.35;
  s.tube([0, -0.1, 0], [0, foot + 0.7, 0], 0.035, 0.035, 5, steel);
  s.box(0.82, 0.82, 0.03, 0, foot, 0.04, white);
  const d = right ? 1 : -1;
  const y = foot + 0.41;
  for (const [a, b] of [
    [0.36, 0],
    [-0.36, 0],
  ]) {
    // One half of the arrow: a band from the tip to a corner of the board.
    const band: [number, number, number][] = [
      [-0.3 * d, y + a, 0.076],
      [-0.02 * d, y + a, 0.076],
      [0.32 * d, y + b, 0.076],
      [0.04 * d, y + b, 0.076],
    ];
    s.face(a * d > 0 ? band.reverse() : band, [190, 28, 34, PLAIN]);
  }
}

// ----- gantries -----

const COLOURS: Look[] = [
  [24, 62, 142, PLAIN],
  [8, 108, 74, PLAIN],
  [110, 52, 30, PLAIN],
  [236, 236, 232, PLAIN],
];
export const boardPaint = ["#183e8e", "#086c4a", "#6e341e", "#ecece8"];

/** Bent tubes over the lanes and their plates; the lettering comes with the near detail. */
export function gantries(
  { gf, gp }: Packed["arrays"],
  ground: Ground,
  solid: Solid,
  trim: Solid,
) {
  if (!gf) return;
  // A tile may hold nothing but big advertising boards, which have no plates.
  const count = gp ? gp.length : 0;
  const R = 2.6;
  const at = (g: ArrayLike<number>, k: number) => {
    const [x, z] = [g[k] * 0.04, g[k + 1] * 0.04];
    return [
      x,
      ground(x, z) + ROAD + g[k + 2] / 100,
      z,
      g[k + 3] / 5000,
    ] as const;
  };
  for (let k = 0; k < gf.length; k += 7) {
    const [west, east] = [gf[k + 4] / 100, gf[k + 5] / 100];
    const type = gf[k + 6];
    solid.place(...at(gf, k));
    if (type === 3) {
      unipole(solid);
      continue;
    }
    trim.place(...at(gf, k));
    const plates: number[] = [];
    for (let i = 0; i < count; i += 12)
      if (gp[i] === gf[k] && gp[i + 1] === gf[k + 1]) plates.push(i);
    if (!plates.length) continue;
    const foot = Math.min(...plates.map((i) => gp[i + 6])) / 100;
    const beam = foot + 2;
    const reach = plates.map((i) => [
      (gp[i + 4] - gp[i + 5] / 2) / 100,
      (gp[i + 4] + gp[i + 5] / 2) / 100,
    ]);
    const lo = Math.min(...reach.map((q) => q[0]));
    const hi = Math.max(...reach.map((q) => q[1]));
    const z = -0.42;
    const r = 0.225;
    /** Post, bend and half of the beam, from the foot at x to the far end. */
    const half = (x: number, end: number) => {
      const way = Math.sign(end - x);
      const path: [number, number, number][] = [
        [x, -0.4, z],
        [x, beam - R, z],
      ];
      for (let i = 1; i <= 5; i++) {
        const a = (i / 5) * (Math.PI / 2);
        path.push([
          x + way * R * (1 - Math.cos(a)),
          beam - R + R * Math.sin(a),
          z,
        ]);
      }
      path.push([end, beam, z]);
      for (let i = 1; i < path.length; i++)
        solid.tube(path[i - 1], path[i], r, r, 8, tube);
      trim.turned(
        [
          [0.42, -0.1],
          [0.42, 0.06],
          [0.24, 0.1],
        ],
        8,
        tube,
        x,
        z,
      );
    };
    if (!type) {
      const middle = (west + east) / 2;
      half(west, middle);
      half(east, middle);
    } else if (type === 1) half(east, lo + 0.4);
    else half(west, hi - 0.4);
    for (const i of plates) {
      const [x, w] = [gp[i + 4] / 100, gp[i + 5] / 100];
      const [y, h] = [gp[i + 6] / 100, gp[i + 7] / 100];
      const [colour, kind] = [gp[i + 8] & 3, gp[i + 8] >> 2];
      solid.box(w, h, 0.07, x, y, -0.02, COLOURS[colour]);
      if (kind === 2) continue;
      const n = Math.max(Math.round(w / 3.6), 2);
      for (let q = 0; q < n; q++) {
        const u = x + (w * (q + 0.5)) / n - w / 2;
        trim.box(0.09, h * 0.92, 0.12, u, y + h * 0.04, -0.14, tube);
        // Brackets of the lights that shine up at the plates.
        trim.tube([u, y - 0.04, -0.1], [u, y - 0.2, 0.85], 0.03, 0.03, 4, tube);
        trim.box(0.5, 0.07, 0.16, u, y - 0.24, 0.85, tube);
      }
      trim.box(w, 0.06, 0.06, x, y - 0.22, 0.6, tube);
      border(trim, x, y, w, h);
      const arrows = gp[i + 9];
      const [first, lane] = [gp[i + 10] / 100, gp[i + 11] / 100];
      for (let q = 0; q < arrows; q++)
        down(trim, x + first + q * lane, y + 0.16);
    }
  }
}

/** In front of the lettering, which hangs a little before the plate. */
const FRONT = 0.082;

function border(s: Solid, x: number, y: number, w: number, h: number) {
  const [e, t] = [0.07, 0.055];
  const [x0, x1] = [x - w / 2 + e, x + w / 2 - e];
  const [y0, y1] = [y + e, y + h - e];
  for (const [a, b, c, d] of [
    [x0, y0, x1, y0 + t],
    [x0, y1 - t, x1, y1],
    [x0, y0 + t, x0 + t, y1 - t],
    [x1 - t, y0 + t, x1, y1 - t],
  ])
    s.face(
      [
        [a, b, FRONT],
        [c, b, FRONT],
        [c, d, FRONT],
        [a, d, FRONT],
      ],
      white,
    );
}

/** The squat arrow that stands over every lane. */
function down(s: Solid, x: number, y: number) {
  s.face(
    [
      [x - 0.09, y + 0.3, FRONT],
      [x + 0.09, y + 0.3, FRONT],
      [x + 0.09, y + 0.56, FRONT],
      [x - 0.09, y + 0.56, FRONT],
    ],
    white,
  );
  s.face(
    [
      [x, y, FRONT],
      [x + 0.48, y + 0.44, FRONT],
      [x, y + 0.3, FRONT],
      [x - 0.48, y + 0.44, FRONT],
    ],
    white,
  );
}

type Write = (
  text: string,
  x: number,
  y: number,
  room: number,
  size: number,
  align: CanvasTextAlign,
  rtl: boolean,
) => void;

/** How wide the lettering of a plate is; the rest of a long plate stays plain. */
export const boardWidth = (text: string, width: number) =>
  text[1] === "0" ? Math.min(width, 9.5) : width;

/** Letters of one plate, `m` pixels to the metre. Its text: see street_tiles.py. */
export function drawBoard(
  c: OffscreenCanvasRenderingContext2D,
  text: string,
  [x, y, w, h]: readonly [number, number, number, number],
  m: number,
  write: Write,
) {
  const [kind, colour] = [text[1], Number(text[2])];
  // The third field holds "a" for the airport and "l", "s" or "r": the way to turn. Numbers of exits have none.
  const [refs, away, way = "", ...names] = text.slice(4).split("|");
  const flight = way.includes("a");
  c.fillStyle = boardPaint[colour] ?? boardPaint[0];
  c.fillRect(x, y, w, h);
  if (kind === "2") {
    c.fillStyle = "#16181b";
    write("مخرج", x + w * 0.03, y + h * 0.3, w * 0.5, h * 0.42, "left", true);
    write(
      "EXIT",
      x + w * 0.05,
      y + h * 0.76,
      w * 0.42,
      h * 0.34,
      "left",
      false,
    );
    write(refs, x + w * 0.95, y + h * 0.54, w * 0.46, h * 0.88, "right", false);
    return;
  }
  const signs = refs ? refs.split(",") : [];
  c.fillStyle = "#f4f5f3";
  const lines = names.length / 2;
  if (kind === "0") {
    // English on the left, Arabic on the right, route numbers between.
    const rows = Math.max(lines, 1);
    const size = Math.min(0.62 * m, ((h - 1.15 * m) / rows) * 0.6);
    const mid = signs.length * 1.25 * m;
    const room = (w - mid) / 2 - 0.5 * m;
    for (let i = 0; i < lines; i++) {
      const cy = y + 0.3 * m + ((h - 1.4 * m) * (i + 0.5)) / rows;
      write(names[i * 2 + 1], x + 0.25 * m, cy, room, size, "left", false);
      write(
        names[i * 2],
        x + w - 0.25 * m,
        cy,
        room,
        size * 1.08,
        "right",
        true,
      );
    }
    signs.forEach((ref, i) => {
      shield(
        c,
        write,
        ref,
        x + w / 2 + (i - (signs.length - 1) / 2) * 1.25 * m,
        y + 1.25 * m,
        1.1 * m,
      );
    });
    return;
  }
  const left = signs.length || flight ? 1.45 * m : 0.3 * m;
  signs.forEach((ref, i) => {
    shield(c, write, ref, x + 0.8 * m, y + (0.9 + i * 1.2) * m, 1.05 * m);
  });
  if (flight) plane(c, x + 0.8 * m, y + (0.9 + signs.length * 1.2) * m, m);
  const room = w - left - 0.3 * m;
  const all = names.filter(Boolean).length || 1;
  const step = (h - 1.25 * m) / all;
  const size = Math.min(0.56 * m, step * 0.72);
  let row = 0;
  for (const rtl of [true, false])
    for (let i = 0; i < lines; i++) {
      const t = names[i * 2 + (rtl ? 0 : 1)];
      if (!t) continue;
      const cy = y + 0.24 * m + step * (row + 0.5);
      row++;
      if (rtl) write(t, x + w - 0.3 * m, cy, room, size * 1.06, "right", true);
      else write(t, x + left, cy, room, size, "left", false);
    }
  const base = y + h - 0.62 * m;
  c.fillStyle = "#f4f5f3";
  if (away)
    write(`${away} m`, x + 0.32 * m, base, w * 0.45, 0.52 * m, "left", false);
  c.save();
  c.translate(x + (away ? w * 0.68 : w * 0.5), base);
  // Down where the turning is still ahead, else the way it goes.
  c.rotate(
    away
      ? Math.PI
      : way.includes("l")
        ? -Math.PI / 4
        : way.includes("s")
          ? 0
          : Math.PI / 4,
  );
  c.scale(m / 60, m / 60);
  c.beginPath();
  for (const [u, v] of [
    [-6, 26],
    [-6, -2],
    [-24, 10],
    [-24, 0],
    [0, -24],
    [24, 0],
    [24, 10],
    [6, -2],
    [6, 26],
  ])
    c.lineTo(u, v);
  c.fill();
  c.restore();
}

/** Route numbers: white plaques for the roads of the Emirates, green ones edged in yellow for those of Dubai. */
function shield(
  c: OffscreenCanvasRenderingContext2D,
  write: Write,
  ref: string,
  cx: number,
  cy: number,
  size: number,
) {
  const e = ref[0] === "E";
  c.fillStyle = e ? "#f4f5f3" : "#f2cf2e";
  c.beginPath();
  c.roundRect(cx - size / 2, cy - size / 2, size, size, size * 0.14);
  c.fill();
  c.fillStyle = e ? "#183e8e" : "#0a7a4e";
  c.beginPath();
  c.roundRect(
    cx - size * 0.44,
    cy - size * 0.44,
    size * 0.88,
    size * 0.88,
    size * 0.1,
  );
  c.fill();
  c.fillStyle = e ? "#f4f5f3" : "#f2cf2e";
  write(ref[0], cx, cy - size * 0.2, size * 0.8, size * 0.36, "center", false);
  write(
    ref.slice(1),
    cx,
    cy + size * 0.2,
    size * 0.82,
    size * 0.5,
    "center",
    false,
  );
  c.fillStyle = "#f4f5f3";
}

function plane(
  c: OffscreenCanvasRenderingContext2D,
  cx: number,
  cy: number,
  m: number,
) {
  c.save();
  c.translate(cx, cy);
  c.scale(m / 60, m / 60);
  c.beginPath();
  for (const [u, v] of [
    [0, -30],
    [4, -22],
    [4, -8],
    [28, 8],
    [28, 14],
    [4, 6],
    [3, 20],
    [10, 26],
    [10, 30],
    [0, 27],
    [-10, 30],
    [-10, 26],
    [-3, 20],
    [-4, 6],
    [-28, 14],
    [-28, 8],
    [-4, -8],
    [-4, -22],
  ])
    c.lineTo(u, v);
  c.fill();
  c.restore();
}

// ----- paint -----

/** Hatched wedges, edge lines of ramps and yellow boxes of one square: strips of point pairs. */
export function strips(
  { h_k, h_n, h_xy }: Packed["arrays"],
  [from, to]: number[],
  ground: Ground,
  s: Solid,
) {
  if (from === to) return;
  let at = 0;
  for (let k = 0; k < from; k++) at += h_n[k];
  let size = 0;
  for (let k = from; k < to; k++) size += h_n[k];
  const xy = decodeLines(
    Array.prototype.slice.call(h_xy, at * 2, (at + size) * 2) as number[],
    Array.prototype.slice.call(h_n, from, to) as number[],
    0.04,
  );
  s.place(0, 0, 0);
  at = 0;
  for (let k = from; k < to; k++) {
    const p = (i: number): [number, number] => [
      xy[(at + i) * 2],
      xy[(at + i) * 2 + 1],
    ];
    const wide = (i: number) =>
      Math.hypot(p(i + 1)[0] - p(i)[0], p(i + 1)[1] - p(i)[1]);
    const middle = (i: number) => [
      (p(i)[0] + p(i + 1)[0]) / 2,
      (p(i)[1] + p(i + 1)[1]) / 2,
    ];
    const kind = h_k[k];
    let along = 0;
    for (let i = 0; i + 3 < h_n[k]; i += 2) {
      const [a, b] = [middle(i), middle(i + 2)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [w0, w1] = [wide(i) / 2, wide(i + 2) / 2];
      const look: Look =
        kind < 2
          ? [212, 176, 62, PAINT]
          : [
              Math.min(Math.round(w0 * 8), 255),
              Math.min(Math.round(l * 4), 255),
              0,
              YELLOW_BOX,
            ];
      const back = kind === 2 ? -l / 2 : along;
      const corners = [
        [...p(i), -w0, back, w0],
        [...p(i + 2), -w1, back + l, w1],
        [...p(i + 3), w1, back + l, w1],
        [...p(i + 1), w0, back, w0],
      ];
      along += l;
      // Two triangles each: where a wedge bends, its pieces need not be convex.
      for (const order of [
        [0, 1, 2],
        [0, 2, 3],
      ]) {
        const [a0, b0, c0] = order.map((q) => corners[q]);
        const area =
          (b0[1] - a0[1]) * (c0[0] - a0[0]) - (b0[0] - a0[0]) * (c0[1] - a0[1]);
        if (Math.abs(area) < 0.004) continue;
        crease(area > 0 ? [a0, b0, c0] : [a0, c0, b0], (piece) => {
          const first = s.count;
          for (const [x, z, u, v, w] of piece)
            s.vertex(
              [x, ground(x, z) + ROAD + 0.013, z],
              [0, 1, 0],
              kind ? look : [Math.min(Math.round(w * 25), 255), 0, 0, HATCH],
              u,
              v,
            );
          for (let c = 2; c < piece.length; c++)
            s.index.push(first, first + c - 1, first + c);
        });
      }
    }
    at += h_n[k];
  }
}
