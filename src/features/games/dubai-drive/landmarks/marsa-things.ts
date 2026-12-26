// What stands on the pavements and islands at Al Marsa Street and the junction
// with Al Sayorah Street: black fences whose bars cross in diamonds, red posts that
// bend, signals, signs of the tram, ribbed lamp posts, bins. Sizes from photographs
// from the street, December 2026.
import {
  type Finish,
  lamp,
  louvres,
  metal,
  paint,
  turned,
  type Vec,
} from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { lens } from "./marsa-lights";
import { shade } from "./street-core";
import { near, pool, rod, type Street } from "./street-kit";
import { letters, rows, shape, trafficSign } from "./street-signs";

const BLACK = paint("#3f464d", 0.08);
export const GREY = metal("#8f9496", 0.05);
/** Galvanised steel that has gone dull. */
const PALE = paint("#a29f93", 0.06);
const DARK = "#1c1d1f";

/** A bar of four sides between two points, `r` metres from its middle to an edge. */
const stick = (m: Street, a: Vec, b: Vec, r: number, f: Finish) =>
  m.bar([a, b], r, f, 4);

/** Places every `step` metres along a line with the turn that lays x along it. */
function steps(path: Point[], step: number): [Point, number, number][] {
  const out: [Point, number, number][] = [];
  for (let i = 1; i < path.length; i++) {
    const [[ax, az], [bx, bz]] = [path[i - 1], path[i]];
    const l = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.round(l / step));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      out.push([
        [ax + (bx - ax) * t, az + (bz - az) * t],
        Math.atan2(az - bz, bx - ax),
        l / n,
      ]);
    }
  }
  return out;
}

/**
 * Fence round islands and medians: lengths of two metres, each between two posts
 * of its own; seven diamonds on top, every second one on an arch of two bars.
 */
export function diamondFence(m: Street, path: Point[], y: number) {
  const [top, mid, low] = [1.12, 0.97, 0.83];
  for (const [[x, z], turn, long] of steps(path, 2.12))
    m.at(x, y, z, turn, () => {
      const w = long - 0.12;
      const p = (w - 0.09) / 7;
      const h = w / 2;
      for (const e of [-1, 1]) {
        m.box([e * h, 0, 0], [0.075, 1.13, 0.075], BLACK);
        m.bar(
          [
            [e * h, 1.13, 0],
            [e * h, 1.18, 0],
          ],
          0.05,
          BLACK,
          4,
          0.004,
        );
      }
      m.box([0, 0.08, 0], [w - 0.06, 0.05, 0.05], BLACK);
      near(m, () => {
        for (const e of [-1, 1])
          m.box([e * h, 0, 0], [0.13, 0.014, 0.13], BLACK);
        // Two posts share a pad of concrete.
        m.box([h + 0.06, -0.02, 0], [0.4, 0.028, 0.3], paint("#a19f98", 0.05));
        const at = (i: number) => -h + 0.045 + (i + 0.5) * p;
        const r = 0.0105;
        for (let i = 0; i < 7; i++) {
          // From each tip down both sides to the foot of the next diamond.
          for (const e of [-1, 1]) {
            const next = i + e;
            const end = next < 0 || next > 6;
            const arch = !end && next % 2 === 1;
            const to: Vec = end
              ? [e * (h - 0.04), mid, 0]
              : arch
                ? [at(next) + (e * p) / 3, low - 0.095, 0]
                : [at(next), low, 0];
            stick(m, [at(i), top, 0], to, r, BLACK);
            if (arch)
              stick(m, [to[0], to[1] + 0.005, 0], [to[0], 0.12, 0], r, BLACK);
            if (end)
              stick(m, [e * (h - 0.04), mid, 0], [at(i), low, 0], r, BLACK);
          }
          if (i % 2 === 0)
            stick(m, [at(i), low + 0.01, 0], [at(i), 0.12, 0], r, BLACK);
        }
      });
    });
}

/** Black fence of wire mesh between round posts on a kerb island. */
export function meshFence(m: Street, path: Point[], y: number) {
  const net: Finish = { ...louvres("#2c2f33", 9, 0.06) };
  for (const [[x, z], turn, long] of steps(path, 2.5))
    m.at(x, y, z, turn, () => {
      m.bar(
        [
          [-long / 2, 0, 0],
          [-long / 2, 1.28, 0],
        ],
        0.038,
        BLACK,
        7,
      );
      m.box([-long / 2, 0, 0], [0.16, 0.014, 0.16], BLACK);
      near(m, () => {
        for (let i = 0; i <= 5; i++)
          m.box([0, 0.12 + i * 0.2, 0], [long, 0.008, 0.008], net);
        const n = Math.round(long / 0.1);
        for (let i = 1; i < n; i++)
          m.blade([-long / 2 + (i * long) / n, 0.1, 0], 0.007, 1.06, 0, net);
        // The wires end in a wave of small bows.
        for (let i = 0; i < 8; i++) {
          const [a, b] = [
            -long / 2 + (i * long) / 8,
            -long / 2 + ((i + 1) * long) / 8,
          ];
          stick(m, [a, 1.12, 0], [(a + b) / 2, 1.2, 0], 0.005, BLACK);
          stick(m, [(a + b) / 2, 1.2, 0], [b, 1.12, 0], 0.005, BLACK);
        }
      });
    });
}

/** Red post of plastic with three white bands; some were run over and lean. */
export function flexPost(m: Street, [x, y, z]: Vec, lean = 0, way = 0) {
  const red = paint("#b8452f", 0.1);
  const white = paint("#e8e6df", 0.2);
  const [dx, dz] = [Math.sin(way) * lean, Math.cos(way) * lean];
  const at = (h: number): Vec => [x + dx * h, y + h, z + dz * h];
  turned(
    m,
    [x, y, z],
    [
      [0.1, 0],
      [0.09, 0.025],
      [0.045, 0.06],
    ],
    red,
    10,
  );
  m.bar([at(0.04), at(0.76)], 0.041, red, 8, 0.037);
  near(m, () => {
    for (const h of [0.44, 0.56, 0.67])
      m.bar([at(h), at(h + 0.055)], 0.042, white, 8);
  });
}

const COLORS = ["red", "amber", "green"] as const;

/** Housing with three lenses and their hoods; `way` is the approach it belongs to. */
export function signalHead(
  m: Street,
  [px, py, pz]: Vec,
  t: number,
  way: number,
) {
  const box = paint("#141516");
  m.at(px, py, pz, t, () => {
    m.box([0, 0, 0.1], [0.3, 0.92, 0.16], box);
    // Pale board behind the head: a border from the front, a cream back.
    m.box([0, -0.06, 0.01], [0.44, 1.04, 0.05], paint("#dcd7c6", 0.1));
    for (const i of [0, 1, 2]) {
      const h = 0.76 - i * 0.29;
      m.bar(
        [
          [0, h, 0.18],
          [0, h, 0.19],
        ],
        0.1,
        paint("#2a2c2b"),
        12,
      );
      lens(m, [0, h, 0.196], 0.094, COLORS[i], way);
      near(m, () =>
        m.sheet(
          6,
          1,
          (u, v): Vec => {
            const a = (u - 0.5) * Math.PI * 1.15;
            return [
              Math.sin(a) * 0.125,
              h + Math.cos(a) * 0.125 - v * 0.03,
              0.18 + v * 0.2 * (0.55 + 0.45 * Math.cos(a)),
            ];
          },
          box,
        ),
      );
    }
  });
}

/** Signal with three lights under black visors, on a grey post. */
export function signal(
  m: Street,
  [x, y, z]: Vec,
  turn: number,
  {
    high = 3.7,
    way = 0,
    heads = 1,
    arm = 0,
    walk = 0,
    color = GREY,
  }: {
    high?: number;
    /** The approach it belongs to, 0 to 3: they get green one after the other. */
    way?: number;
    /** Turn of a small head for people on foot, seen from the signal itself. */
    walk?: number;
    /** One head, or a second one that looks the other way. */
    heads?: 1 | 2;
    /** Metres of a mast arm over the lanes with two more heads. */
    arm?: number;
    color?: Finish;
  } = {},
) {
  const box = paint("#141516");
  const head = (px: number, py: number, pz: number, t: number) =>
    signalHead(m, [px, py, pz], t, way);
  m.at(x, y, z, turn, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, high, 0],
      ],
      0.06,
      color,
      10,
    );
    m.box([0, 0, 0], [0.26, 0.02, 0.26], color);
    shade(m, [0, 0, 0], 0.2, 0.2, 0, { round: true });
    head(0.02, high - 1.05, 0.06, 0);
    if (heads === 2) head(-0.02, high - 1.05, -0.06, Math.PI);
    if (walk)
      m.at(0, high - 1.5, 0, walk, () => {
        m.box([0, 0, 0.13], [0.27, 0.56, 0.14], box);
        lens(m, [0, 0.41, 0.202], 0.105, "stop");
        lens(m, [0, 0.15, 0.202], 0.105, "walk");
      });
    if (arm) {
      m.bar(
        [
          [0, high, 0],
          [0, 6.1, 0],
          [0, 6.3, 0],
        ],
        0.075,
        color,
        8,
      );
      m.bar(
        [
          [0, 5.6, 0],
          [arm, 5.9, 0],
        ],
        0.055,
        color,
        7,
      );
      for (const t of [0.55, 0.96]) head(arm * t, 5.05 + t * 0.35, 0.06, 0);
    }
  });
}

/** Tram seen from the front, white on blue. */
const tram = (m: Street, y: number, z: number, size: number, color: string) => {
  shape(m, "tile", [0, y + size * 0.05, z], 0, {
    size: size * 0.62,
    tall: size,
    color,
    layer: 1,
  });
  shape(m, "tile", [0, y + size * 0.08, z + 0.002], 0, {
    size: size * 0.44,
    tall: size * 0.68,
    color: color === "#ffffff" ? "#1c5fae" : "#ffffff",
    layer: 2,
  });
  shape(m, "bar", [0, y - size * 0.55, z], 0, {
    size: size * 0.72,
    tall: size * 0.09,
    color,
    layer: 1,
  });
};

const RED = "#c4262c";

/** Where the tram leaves the street: tram only, keep off, no entry, chevrons. */
export function tramOnly(
  m: Street,
  [x, y, z]: Vec,
  turn: number,
  { high = 3.65 } = {},
) {
  m.at(x, y, z, turn, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, high - 0.1, 0],
      ],
      0.045,
      GREY,
      8,
    );
    shade(m, [0, 0, 0], 0.16, 0.16, 0, { round: true });
    const f = 0.055;
    // Blue disc, white plate, red plate and no entry touch each other.
    const [disc, wide] = [high - 0.35, 0.68];
    shape(m, "disc", [0, disc, f], 0, { size: 0.7, color: "#eef1f3" });
    shape(m, "disc", [0, disc, f + 0.002], 0, {
      size: 0.655,
      color: "#1766b8",
      layer: 1,
    });
    tram(m, disc + 0.02, f + 0.004, 0.36, "#ffffff");
    const [a, b] = [high - 1.26, high - 1.82];
    m.box([0, a, f - 0.014], [wide, 0.54, 0.014], paint("#26282a", 0.1));
    m.box(
      [0, a + 0.014, f - 0.006],
      [wide - 0.028, 0.512, 0.01],
      paint("#f1f0ec", 0.25),
    );
    letters(m, "الترام فقط", [0, a + 0.38, f + 0.006], 0, {
      high: 0.14,
      wide: 0.55,
      color: DARK,
    });
    letters(m, "Tram Only", [0, a + 0.16, f + 0.006], 0, {
      high: 0.115,
      wide: 0.57,
      color: DARK,
    });
    m.box([0, b, f - 0.014], [wide, 0.54, 0.014], paint("#e9e6df", 0.2));
    m.box(
      [0, b + 0.012, f - 0.006],
      [wide - 0.024, 0.516, 0.01],
      paint(RED, 0.25),
    );
    shape(m, "disc", [0, b + 0.41, f + 0.006], 0, {
      size: 0.18,
      color: "#f4f3ee",
    });
    shape(m, "walker", [0, b + 0.41, f + 0.008], 0, {
      size: 0.14,
      color: "#2a2b2d",
      layer: 1,
    });
    const white = "#f4f3ee";
    rows(
      m,
      [0, b + 0.165, f + 0.006],
      0,
      [0.62, 0.27],
      [
        { words: "ممنوع دخول منطقة الترام", high: 0.036, color: white },
        { words: "غرامة المخالفين 1000 درهم", high: 0.036, color: white },
        { words: "Keep Off Tramway - Violators", high: 0.034, color: white },
        { words: "will be Fined AED 1,000", high: 0.034, color: white },
      ],
    );
    trafficSign(m, "no-entry", [0, high - 2.48, 0.01], 0, {
      high: 0.66,
      size: 0.6,
      bare: true,
    });
  });
}

/**
 * Front of a tram as on the warning signs of Dubai: a line around the body, round at
 * the shoulders and drawn in at the chin, six small lamps, two feet and a rail.
 * `y` is the lower edge of the rail, `high` the height up to the roof.
 */
function tramFront(m: Street, y: number, z: number, high: number) {
  const f = new Faces();
  const line = high * 0.062;
  const curve = (x: number, v: number, r: number, from: number): Point[] =>
    Array.from({ length: 7 }, (_, k) => {
      const t = from + (k / 6) * (Math.PI / 2);
      return [x + Math.cos(t) * r, v + Math.sin(t) * r];
    });
  /** The right half of the outline from the chin to the roof, so far inside of it. */
  const half = (by: number): Point[] => {
    const [w, top, low] = [high * 0.33 - by, high - by, high * 0.13 + by];
    const [chin, shoulder] = [high * 0.21 - by, high * 0.17 - by];
    return [
      [0, low],
      ...curve(w * 0.93 - chin, low + chin, chin, -Math.PI / 2),
      ...curve(w - shoulder, top - shoulder, shoulder, 0),
      [0, top],
    ];
  };
  const quad = (points: Point[], side: number) => {
    const [a, b, c, d] = points.map(([u, v]): Vec => [u * side, y + v, z]);
    if (side > 0) f.quad(a, b, c, d);
    else f.quad(d, c, b, a);
  };
  const [outer, inner] = [half(0), half(line)];
  const dot = high * 0.016;
  for (const side of [1, -1]) {
    for (let i = 1; i < outer.length; i++)
      quad([outer[i - 1], outer[i], inner[i], inner[i - 1]], side);
    for (const [u, v] of [
      [0.19, 0.42],
      [0.12, 0.35],
      [0.21, 0.33],
    ].map((p) => p.map((q) => q * high)))
      quad(
        [
          [u - dot, v - dot],
          [u + dot, v - dot],
          [u + dot, v + dot],
          [u - dot, v + dot],
        ],
        side,
      );
    // The feet spread down to the rail.
    quad(
      [
        [high * 0.22, high * 0.04],
        [high * 0.31, high * 0.04],
        [high * 0.25, high * 0.17],
        [high * 0.17, high * 0.15],
      ],
      side,
    );
    quad(
      [
        [0, 0],
        [high * 0.36, 0],
        [high * 0.36, high * 0.045],
        [0, high * 0.045],
      ],
      side,
    );
  }
  f.into(m, paint(DARK, 0.1));
}

/**
 * Triangle with a tram, "Do Not Stop on Tracks", an amber warning lamp and its panel.
 * The lamp is a field of small points in a dark case: it warns, but lights no street.
 */
export function noStopOnTracks(m: Street, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 4.4, 0],
      ],
      0.045,
      GREY,
      8,
    );
    shade(m, [0, 0, 0], 0.16, 0.16, 0, { round: true });
    shape(m, "triangle", [0, 3.35, 0.05], 0, { size: 0.86, color: RED });
    shape(m, "triangle", [0, 3.31, 0.052], 0, {
      size: 0.6,
      color: "#f4f3ee",
      layer: 1,
    });
    tramFront(m, 3.18, 0.066, 0.295);
    // The plate has round corners and a thin black line around it.
    m.box([0, 2.025, 0.034], [0.8, 0.96, 0.012], paint("#8b9094", 0.3));
    shape(m, "tile", [0, 2.505, 0.05], 0, {
      size: 0.905,
      tall: 0.985,
      color: "#1b1c1e",
    });
    shape(m, "tile", [0, 2.505, 0.052], 0, {
      size: 0.875,
      tall: 0.955,
      color: "#f1f0ec",
      layer: 1,
    });
    rows(
      m,
      [0, 2.505, 0.054],
      0,
      [0.86, 0.94],
      [
        { words: "ممنوع", high: 0.088, color: DARK, air: 0.042, layer: 2 },
        { words: "الوقوف", high: 0.088, color: DARK, air: 0.042, layer: 2 },
        { words: "على السكة", high: 0.088, color: DARK, air: 0.05, layer: 2 },
        { words: "Do Not Stop", high: 0.097, color: DARK, air: 0.03, layer: 2 },
        { words: "on Tracks", high: 0.097, color: DARK, air: 0.03, layer: 2 },
      ],
    );
    const eye = 4.14;
    const black = paint("#1d1e20", 0.2);
    m.box([0, eye - 0.18, 0.03], [0.36, 0.36, 0.11], black);
    m.bar(
      [
        [0, eye, 0.08],
        [0, eye, 0.094],
      ],
      0.152,
      paint("#2c1a08", 0.35),
      24,
    );
    // Points in rings, brighter than the dark glass they sit in.
    // Any stronger, and lights.ts would hang a flare as wide as the case over it.
    const glow = lamp("#ff9d1c", 0.5);
    const f = new Faces();
    const r = 0.0095;
    for (let ring = 0; ring < 6; ring++)
      for (let k = 0; k < Math.max(ring * 6, 1); k++) {
        const t = (k / Math.max(ring * 6, 1)) * Math.PI * 2;
        const [u, v] = [Math.sin(t), Math.cos(t)].map((q) => q * ring * 0.0265);
        f.quad(
          [u - r, eye + v - r, 0.107],
          [u + r, eye + v - r, 0.107],
          [u + r, eye + v + r, 0.107],
          [u - r, eye + v + r, 0.107],
        );
      }
    f.into(m, glow);
    // Solar panel above it, tilted to the sky.
    m.box([0, 4.47, -0.02], [0.3, 0.025, 0.24], paint("#20252d"), 0, 0.5);
  });
}

/** Low plate with red and white diamonds at the tip of an island. */
export function markerPlate(m: Street, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 1.45, 0],
      ],
      0.04,
      GREY,
      8,
    );
    shade(m, [0, 0, 0], 0.14, 0.14, 0, { round: true });
    const [w, h, y0] = [0.4, 0.68, 0.76];
    m.box([0, y0, 0.042], [w, h, 0.014], paint("#eeece6", 0.25));
    const mid = y0 + h / 2;
    shape(m, "diamond", [0, mid, 0.051], 0, {
      size: 0.32,
      tall: 0.36,
      color: "#cf2b26",
    });
    // Red corners, and the grey post that shows down the middle.
    const f = new Faces();
    const [cx, cy, z1] = [w * 0.44, h * 0.38, 0.0515];
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const [px, py] = [(a * w) / 2, mid + (b * h) / 2];
      const [q, r, s]: Vec[] = [
        [px - a * cx, py, z1],
        [px - (a * cx) / 2, py - (b * cy) / 2, z1],
        [px, py - b * cy, z1],
      ];
      if (a * b > 0) f.quad([px, py, z1], q, r, s);
      else f.quad([px, py, z1], s, r, q);
    }
    f.into(m, paint("#cf2b26", 0.3));
    m.box([0, y0, 0.05], [0.055, h, 0.008], GREY);
  });
}

/** Lamp of the junction: a ribbed shaft, a collar with its number, one long arm. */
export function ribbedLamp(
  m: Street,
  [x, y, z]: Vec,
  turn: number,
  {
    high = 9.2,
    reach = 1.9,
    number = "",
    ribs = 2.35,
    /** A steel drum round a thin post at the height of a head. */
    drum = false,
  } = {},
) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [0.62, 0.05, 0.62], paint("#858b87", 0.03));
    if (drum) {
      m.bar(
        [
          [0, 0.05, 0],
          [0, 2, 0],
        ],
        0.095,
        PALE,
        12,
      );
      turned(
        m,
        [0, 1.93, 0],
        [
          [0.1, 0],
          [0.2, 0.03],
          [0.215, 0.1],
          [0.215, 1.42],
          [0.2, 1.5],
          [0.1, 1.53],
        ],
        metal("#a9abab", 0.05),
        18,
      );
      m.box([0, 2.12, 0.205], [0.13, 0.16, 0.03], paint("#1b1c1e"));
    } else {
      // A foot of rough concrete with bolts, the fluted mast, its smooth collar.
      const foot = paint("#8f9591", 0.03);
      turned(
        m,
        [0, 0.05, 0],
        [
          [0.3, 0],
          [0.285, 0.05],
          [0.19, 0.12],
          [0.15, 0.13],
        ],
        foot,
        16,
      );
      near(m, () => {
        for (let i = 0; i < 4; i++) {
          const a = (i + 0.5) * (Math.PI / 2);
          m.box(
            [Math.sin(a) * 0.25, 0.09, Math.cos(a) * 0.25],
            [0.06, 0.035, 0.06],
            paint("#24282a", 0.05),
            a,
          );
        }
      });
      m.sheet(
        60,
        1,
        (u, v): Vec => {
          const i = Math.round(u * 60);
          const a = u * Math.PI * 2;
          const r = i % 2 ? 0.149 : 0.158;
          return [Math.sin(a) * r, 0.15 + v * (ribs - 0.13), Math.cos(a) * r];
        },
        PALE,
      );
      turned(
        m,
        [0, ribs, 0],
        [
          [0.15, 0],
          [0.166, 0.02],
          [0.166, 0.2],
          [0.158, 0.23],
          [0.1, 0.27],
        ],
        PALE,
        18,
      );
    }
    if (number)
      letters(m, number, [0, ribs + 0.12, 0.168], 0, {
        high: 0.09,
        font: "bold",
        color: DARK,
        bend: 0.168,
      });
    m.bar(
      [
        [0, ribs, 0],
        [0, high, 0],
      ],
      0.085,
      PALE,
      9,
      0.06,
    );
    m.bar(
      [
        [0, high - 0.12, 0],
        [0, high + 0.12, 0],
      ],
      0.1,
      PALE,
      9,
    );
    m.bar(
      [
        [0, high, 0],
        [0, high + 0.05, reach],
      ],
      0.035,
      PALE,
      7,
    );
    // The head hangs like a drop at the end of the arm.
    const q = 0.72;
    m.sheet(
      8,
      5,
      (u, v): Vec => {
        const a = u * Math.PI * 2;
        const s = Math.sin(v * Math.PI) ** 0.7;
        return [
          Math.sin(a) * 0.17 * s,
          high + 0.02 + Math.cos(a) * (Math.cos(a) > 0 ? 0.13 : 0.06) * s,
          reach - 0.12 + v * q,
        ];
      },
      PALE,
    );
    m.box(
      [0, high - 0.05, reach + 0.28],
      [0.2, 0.02, 0.42],
      lamp("#ffe0b0", 1),
    );
    shade(m, [0, 0.05, 0], 0.5, 0.5, 0, { round: true });
    pool(m, [0, 0.03, reach + 0.25], 13, "#ffd9a6");
  });
}

/** Round bin in a ring of upright silver laths; `cart`: on a flat trolley. */
export function slotBin(m: Street, [x, ground, z]: Vec, cart = false) {
  const silver = paint("#8f9497", 0.08);
  const y = ground + (cart ? 0.17 : 0);
  if (cart)
    m.at(x, ground, z, -0.72, () => {
      m.box([0, 0.12, 0], [1, 0.05, 0.66], paint("#7f8486", 0.06));
      for (const [a, b] of [
        [-0.4, -0.25],
        [0.4, -0.25],
        [-0.4, 0.25],
        [0.4, 0.25],
      ])
        m.bar(
          [
            [a, 0.065, b - 0.03],
            [a, 0.065, b + 0.03],
          ],
          0.065,
          paint("#1d1e20"),
          10,
        );
    });
  turned(
    m,
    [x, y, z],
    [
      [0.3, 0],
      [0.31, 0.06],
      [0.29, 0.07],
      [0.29, 0.9],
    ],
    paint("#1a1b1d"),
    18,
  );
  for (const [h, t] of [
    [0.05, 0.1],
    [0.88, 0.13],
  ])
    turned(
      m,
      [x, y, z],
      [
        [0.345, h],
        [0.36, h + 0.02],
        [0.36, h + t - 0.02],
        [0.345, h + t],
        [0.2, h + t + 0.02],
      ],
      silver,
      20,
    );
  near(m, () => {
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      m.box(
        [x + Math.sin(a) * 0.335, y + 0.12, z + Math.cos(a) * 0.335],
        [0.055, 0.8, 0.012],
        silver,
        a,
      );
    }
  });
  shade(m, [x, y, z], 0.72, 0.72, 0, { round: true });
}

/** Steel bollard, or a taller post for cameras and plates. */
export const steelPost = (m: Street, [x, y, z]: Vec, high = 1, r = 0.055) => {
  rod(m, [x, y, z, x, y + high, z], r, metal("#aeb2b3", 0.05), 9);
  shade(m, [x, y, z], r * 3, r * 3, 0, { round: true });
};
