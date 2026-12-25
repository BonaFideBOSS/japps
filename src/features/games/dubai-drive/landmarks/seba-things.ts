// What stands along Al Seba Street in Dubai Marina besides its houses: lamps with a
// glass cone, crossing signs with a flasher, bins, barriers, fences and boxes. Shapes
// and words after photographs from the street, December 2026.
import { fabric, lamp, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { pane, pool, type Street, shade } from "./street-kit";
import {
  block,
  dice,
  faces,
  frontOf,
  lathe,
  near,
  paced,
  post,
  rod,
} from "./street-shapes";
import { letters, notice, rows, shape, trafficSign } from "./street-signs";

const STEEL = metal("#a8a9a6", 0.06);
const GREY = paint("#8d9190", 0.05);
const CREAM = paint("#cfcab8", 0.08);
const BLACK = paint("#191a1b", 0.04);

/** The street lamp of the Marina: a steel tube with a cone of frosted glass. */
export function coneLamp(m: Street, at: Vec, high = 5.4) {
  m.at(...at, 0, () => {
    lathe(m, [0, 0, 0], [0.19, 0, 0.19, 0.03, 0.085, 0.05], GREY, 10);
    lathe(m, [0, 0, 0], [0.083, 0.03, 0.075, high], STEEL, 10);
    lathe(
      m,
      [0, high, 0],
      [0.075, 0, 0.1, 0.02, 0.1, 0.09, 0.065, 0.12, 0.12, 0.2],
      GREY,
      10,
    );
    lathe(m, [0, high, 0], [0.12, 0.2, 0.4, 0.55], lamp("#f3e3c2", 0.75), 14);
    lathe(
      m,
      [0, high, 0],
      [0.4, 0.55, 0.42, 0.56, 0.41, 0.6, 0.2, 0.655, 0, 0.66],
      GREY,
      14,
    );
    near(m, () => {
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.4;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        const line: Vec[] = [
          [c * 0.125, high + 0.2, s * 0.125],
          [c * 0.41, high + 0.55, s * 0.41],
        ];
        rod(m, line, 0.011, GREY, 3);
      }
    });
    pool(m, [0, 0, 0], 13, "#ffd9a6", 0.55);
    shade(m, [0, 0, 0], 0.4, 0.4, 0, { round: true });
  });
}

/** Give way to walkers: flasher with its solar panel, triangle and red plate. */
export function crossingPost(m: Street, at: Vec, turn: number) {
  trafficSign(m, "yield", at, turn, { high: 3.02, size: 0.66 });
  m.at(...at, turn, () => {
    m.box([0, 1.84, 0.036], [0.42, 0.44, 0.014], GREY);
    shape(m, "tile", [0, 2.06, 0.05], 0, { size: 0.42, color: "#f1efe9" });
    shape(m, "tile", [0, 2.06, 0.052], 0, {
      size: 0.39,
      color: "#b3262b",
      layer: 1,
    });
    shape(m, "walker", [0, 2.06, 0.054], 0, {
      size: 0.3,
      color: "#f4f3ee",
      layer: 2,
    });
    block(m, [0, 3.06, 0], [0.3, 0.34, 0.16], BLACK, { r: 0.02 });
    m.at(0, 3.23, 0.09, 0, () => {
      const disc = Array.from({ length: 14 }, (_, i): Point => {
        const a = (i / 14) * Math.PI * 2;
        return [Math.cos(a) * 0.115, Math.sin(a) * 0.115];
      });
      disc.forEach(([u, v], i) => {
        const [p, q] = disc[(i + 1) % 14];
        faces(
          m,
          [
            [0, 0, 0],
            [u, v, 0],
            [p, q, 0],
            [0, 0, 0],
          ],
          lamp("#f08a16", 1),
        );
      });
      near(m, () =>
        rod(
          m,
          [-0.13, 0, 0.02, -0.1, 0.1, 0.13, 0, 0.145, 0.16, 0.1, 0.1, 0.13],
          0.012,
          BLACK,
          3,
        ),
      );
    });
    rod(m, [0, 3.38, 0, 0, 3.52, 0], 0.02, GREY, 4);
    block(m, [0, 3.52, 0], [0.42, 0.025, 0.3], paint("#23262c", 0.1), {
      tilt: 0.42,
    });
  });
}

/** Parking plate of the road authority with the number of its zone. */
export function parkingPlate(m: Street, at: Vec, turn: number, zone: string) {
  m.at(...at, turn, () => {
    block(m, [0, 0.16, 0], [0.62, 0.92, 0.02], GREY);
    m.at(0, 0, 0.012, 0, () => {
      rows(
        m,
        [0, 0.62, 0],
        0,
        [0.6, 0.9],
        [
          { words: "P", high: 0.24, font: "bold", color: "#f4f3ee" },
          { air: 0.05 } as never,
          { words: "مواقف", high: 0.07, color: "#1b1c22" },
          { words: "خاضعة للرسوم", high: 0.07, color: "#1b1c22" },
          { words: "Paid Parking", high: 0.062, color: "#1b1c22" },
          { words: "Zone", high: 0.062, color: "#1b1c22" },
        ],
      );
    });
    block(m, [0, -0.08, 0], [0.58, 0.2, 0.02], paint("#efeee9", 0.1));
    letters(m, zone, [0, 0.02, 0.013], 0, { high: 0.1, color: "#1b1c22" });
  });
}

/** Drum of upright steel strips on four feet; `ash` hangs a tray at its rim. */
export function drumBin(
  m: Street,
  at: Vec,
  turn = 0,
  { color = "#7c8180", ash = false, feet = true } = {},
) {
  const f = metal(color, 0.05);
  const n = 22;
  m.at(...at, turn, () => {
    const y = feet ? 0.12 : 0;
    const [a, b] = [0.31, 0.23];
    const oval = (k: number, by = 0): Point => {
      const t = (k / n) * Math.PI * 2;
      return [Math.cos(t) * (a + by), Math.sin(t) * (b + by)];
    };
    const hoop = (y0: number, y1: number, by: number) =>
      faces(
        m,
        Array.from({ length: n }, (_, k): Vec[] => {
          const [p, q] = [oval(k + 1, by), oval(k, by)];
          return [
            [p[0], y0, p[1]],
            [q[0], y0, q[1]],
            [q[0], y1, q[1]],
            [p[0], y1, p[1]],
          ];
        }).flat(),
        f,
      );
    hoop(y, y + 0.13, 0.01);
    hoop(y + 0.72, y + 0.86, 0.01);
    m.solid(
      Array.from({ length: n }, (_, k) => oval(k, -0.03)),
      y + 0.02,
      y + 0.8,
      paint("#1a1b1c"),
      paint("#1a1b1c"),
    );
    near(m, () => {
      const strips: Vec[] = [];
      for (let k = 0; k < n; k++) {
        const [p, q] = [oval(k + 0.78), oval(k + 0.22)];
        strips.push(
          [p[0], y + 0.12, p[1]],
          [q[0], y + 0.12, q[1]],
          [q[0], y + 0.73, q[1]],
          [p[0], y + 0.73, p[1]],
        );
      }
      faces(m, strips, f);
      if (feet)
        for (const k of [2, 9, 13, 20]) {
          const [x, z] = oval(k, -0.03);
          rod(m, [x, 0, z, x, y + 0.02, z], 0.02, CREAM, 4);
        }
    });
    // The lid is worn round and has a slot on both sides.
    for (const [by, y0, y1] of [
      [0.03, 0.85, 0.9],
      [0, 0.9, 0.935],
    ])
      m.solid(
        Array.from({ length: n }, (_, k) => oval(k, by)),
        y + y0,
        y + y1,
        f,
        f,
      );
    block(m, [0, y + 0.932, 0], [0.34, 0.008, 0.16], paint("#121313"));
    if (ash) {
      lathe(
        m,
        [a + 0.17, y + 0.68, 0],
        [0.03, 0, 0.13, 0.05, 0.15, 0.09, 0.12, 0.09, 0, 0.07],
        f,
        10,
      );
      rod(m, [a, y + 0.74, 0, a + 0.05, y + 0.74, 0], 0.02, f, 4);
    }
    shade(m, [0, 0, 0], 0.62, 0.46, 0, { round: true });
  });
}

/** Green box for what dogs leave, with the notice of the city over it. */
export function dogBin(m: Street, at: Vec, turn = 0) {
  const green = paint("#7f9f3c", 0.08);
  m.at(...at, turn, () => {
    lathe(m, [0, 0, 0], [0.05, 0, 0.05, 0.72], GREY, 8);
    lathe(m, [0, 0, 0], [0.19, 0.7, 0.24, 1.3, 0.26, 1.32, 0.26, 1.36], green);
    lathe(
      m,
      [0, 0, 0],
      [
        [0.26, 1.36],
        [0.25, 1.48],
        [0.17, 1.6],
        [0, 1.65],
      ],
      green,
      12,
      true,
    );
    faces(m, frontOf(0.28, 1.38, 0.12, 0.262), paint("#10110f"));
    shape(m, "disc", [0, 1.08, 0.222], 0, { size: 0.2, color: "#efe9d9" });
    shape(m, "dog", [0, 1.07, 0.226], 0, {
      size: 0.13,
      color: "#6d5a35",
      layer: 1,
    });
    rod(m, [0, 0, -0.32, 0, 2.35, -0.32], 0.025, GREY, 6);
    block(m, [0, 1.62, -0.29], [0.46, 0.7, 0.014], paint("#23356f", 0.08));
    rows(
      m,
      [0, 1.98, -0.27],
      0,
      [0.42, 0.62],
      [
        { words: "عزيزي مالك الحيوان", high: 0.035 },
        { words: "احرص على النظافة", high: 0.035 },
        { words: "Pet owner towards Cleaner Dubai,", high: 0.028 },
        { words: "Clean up after your pet,", high: 0.028 },
        { words: "Thank you.", high: 0.028 },
        { shapes: ["walker", "dog"], high: 0.17 } as never,
      ],
    );
    shade(m, [0, 0, 0], 0.4, 0.4, 0, { round: true });
  });
}

/** Low concrete posts that keep cars off a crossing. */
export function stub(m: Street, at: Vec) {
  lathe(
    m,
    at,
    [
      0.115, 0, 0.115, 0.4, 0.1, 0.42, 0.1, 0.45, 0.115, 0.47, 0.115, 0.56,
      0.09, 0.6, 0, 0.61,
    ],
    CREAM,
    10,
  );
  shade(m, at, 0.24, 0.24, 0, { round: true });
}

/**
 * A barrier at a drive: its arm runs `long` metres to +x. `orange` is the square
 * box with a yellow lamp, `grey` the rounded one.
 */
export function gateArm(
  m: Street,
  at: Vec,
  turn: number,
  long: number,
  { kind = "orange" as "orange" | "grey", up = 0, tail = 0.4 } = {},
) {
  m.at(...at, turn, () => {
    const y = 0.92;
    if (kind === "orange") {
      const f = paint("#d9571f", 0.08);
      block(m, [0, 0, 0], [0.36, 1.04, 0.3], f, { r: 0.02 });
      m.box([0, 0.02, 0], [0.4, 0.05, 0.34], BLACK);
      lathe(m, [0, 1.04, 0], [0.06, 0, 0.06, 0.02], BLACK, 8);
      lathe(
        m,
        [0, 1.06, 0],
        [0.06, 0, 0.065, 0.12, 0, 0.17],
        lamp("#f3a41c", 0.8),
        8,
      );
    } else {
      const f = paint("#77797c", 0.06);
      block(m, [0, 0, 0], [0.34, 0.86, 0.3], f, { r: 0.02 });
      m.sheet(
        8,
        1,
        (u, v) => {
          const a = Math.PI * (1 - u);
          return [
            Math.cos(a) * 0.17,
            0.86 + Math.sin(a) * 0.17,
            0.15 - v * 0.3,
          ];
        },
        f,
      );
      shape(m, "disc", [0, 0.86, 0.155], 0, { size: 0.26, color: "#8e2f3a" });
    }
    m.at(0, y, kind === "orange" ? 0.2 : 0.21, 0, () => {
      const [c, s] = [Math.cos(up), Math.sin(up)];
      const white = paint("#e8e6df", 0.14);
      const red = paint("#b8242a", 0.14);
      const n = Math.max(Math.round(long / 0.62), 2);
      const arm = (x0: number, x1: number, hex: typeof red, r: number) =>
        rod(m, [x0 * c, x0 * s, 0, x1 * c, x1 * s, 0], r, hex, 4);
      arm(-tail, long, white, 0.045);
      near(m, () => {
        for (let k = 1; k < n; k++) {
          const x = (long * k) / n;
          arm(x - 0.11, x + 0.11, red, 0.048);
        }
      });
    });
    shade(m, [0, 0, 0], 0.36, 0.3);
  });
}

/**
 * Iron fence of the hotel: twisted blue bars between two rails, on every bar a
 * golden lily. The path runs left to right as seen from the street.
 */
export function lilyFence(
  m: Street,
  path: Point[],
  y: (x: number, z: number) => number,
) {
  const blue = metal("#2f5277", 0.06);
  const gold = metal("#a98a4a", 0.12);
  for (const { a, turn, long } of paced(path, 2.35)) {
    const [c, s] = [Math.cos(turn), -Math.sin(turn)];
    const at = (x: number): Vec => [
      a[0] + x * c,
      y(a[0] + x * c, a[1] + x * s),
      a[1] + x * s,
    ];
    m.at(...at(0), turn, () => {
      const drop = at(long)[1] - at(0)[1];
      const rail = (h: number, r: number) =>
        rod(m, [0, h, 0, long, h + drop, 0], r, blue, 4);
      rail(1.26, 0.026);
      rail(1.14, 0.02);
      rail(0.2, 0.024);
      post(m, [0, 0, 0], 0.05, 1.3, blue);
      const n = Math.round(long / 0.145);
      near(m, () => {
        for (let i = 1; i <= n; i++) {
          const x = (i / n) * long;
          const h = (drop * i) / n;
          if (i < n) m.blade([x, h + 0.06, 0], 0.02, 1.22, 0.78, blue);
          // Lily: a point with a curl on both sides.
          m.blade([x, h + 1.28, 0], 0.028, 0.17, 0, gold);
          faces(
            m,
            [
              [x - 0.045, h + 1.33, 0.004],
              [x, h + 1.3, 0.004],
              [x + 0.045, h + 1.33, 0.004],
              [x, h + 1.385, 0.004],
            ],
            gold,
          );
        }
      });
    });
  }
}

/** Grey pier of that fence under a cap like a small tent. */
export function fencePier(m: Street, at: Vec, turn = 0) {
  m.at(...at, turn, () => {
    block(m, [0, 0, 0], [0.42, 1.34, 0.42], paint("#8f8584", 0.05));
    m.box([0, 1.34, 0], [0.52, 0.05, 0.52], CREAM);
    const top: Vec = [0, 1.56, 0];
    const e = 0.25;
    const k: Vec[] = [
      [-e, 1.39, e],
      [e, 1.39, e],
      [e, 1.39, -e],
      [-e, 1.39, -e],
    ];
    faces(
      m,
      k.flatMap((p, i): Vec[] => [p, k[(i + 1) % 4], top, top]),
      CREAM,
    );
    shade(m, [0, 0, 0], 0.42, 0.42);
  });
}

/** Leaf of a black iron gate with drops of curled bars, hung at its left end. */
export function dropGate(m: Street, at: Vec, turn: number, long = 2.1) {
  const iron = metal("#1d1d1f", 0.05);
  m.at(...at, turn, () => {
    post(m, [0, 0, 0], 0.09, 1.12, iron);
    lathe(m, [0, 1.12, 0], [0.05, 0, 0.055, 0.05, 0, 0.1], iron, 7);
    post(m, [long, 0.04, 0], 0.06, 1, iron);
    for (const h of [0.14, 1])
      block(m, [long / 2, h, 0], [long, 0.04, 0.04], iron);
    const n = Math.round(long / 0.34);
    near(m, () => {
      for (let i = 1; i <= n; i++) {
        const x = (i / (n + 1)) * long;
        rod(m, [x, 0.16, 0, x, 1.01, 0], 0.009, iron, 3);
        for (const s of [-1, 1])
          rod(
            m,
            [
              [x, 0.36, 0],
              [x + s * 0.07, 0.5, 0],
              [x + s * 0.075, 0.62, 0],
              [x, 0.82, 0],
            ],
            0.009,
            iron,
            3,
          );
      }
    });
    shade(m, [0, 0, 0], 0.12, 0.12);
  });
}

/** White box for old clothes with the drop, words as on its two sides. */
export function clothesBox(m: Street, at: Vec, turn: number) {
  const white = paint("#e6e2d6", 0.1);
  const pink = paint("#b0195c", 0.1);
  const [w, d, h, low] = [1.75, 1.15, 1.92, 1.52];
  m.at(...at, turn, () => {
    // Its long side looks to +z, the flap to -x; the roof slopes to +x.
    const roof = (x: number) => h - (x + w / 2) * ((h - low) / w);
    const y0 = 0.16;
    const side = (z: number, s: number): Vec[] => {
      const list: Vec[] = [
        [-w / 2, y0, z],
        [w / 2, y0, z],
        [w / 2, low, z],
        [-w / 2, h, z],
      ];
      return s > 0 ? list : [list[1], list[0], list[3], list[2]];
    };
    faces(m, [...side(d / 2, 1), ...side(-d / 2, -1)], white);
    faces(
      m,
      [
        [-w / 2, y0, -d / 2],
        [-w / 2, y0, d / 2],
        [-w / 2, h, d / 2],
        [-w / 2, h, -d / 2],
        [w / 2, y0, d / 2],
        [w / 2, y0, -d / 2],
        [w / 2, low, -d / 2],
        [w / 2, low, d / 2],
        [-w / 2, h, d / 2],
        [w / 2, low, d / 2],
        [w / 2, low, -d / 2],
        [-w / 2, h, -d / 2],
      ],
      white,
    );
    block(m, [0, 0.12, 0], [w + 0.03, 0.16, d + 0.03], pink);
    for (const [x, z] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      post(m, [x * (w / 2 - 0.09), 0, z * (d / 2 - 0.09)], 0.12, 0.14, pink);
    rod(
      m,
      [
        [-w / 2, h, d / 2],
        [-w / 2, h, -d / 2],
      ],
      0.03,
      pink,
      4,
    );
    rod(
      m,
      [
        [-w / 2, h, d / 2],
        [w / 2, roof(w / 2), d / 2],
      ],
      0.012,
      pink,
      3,
    );
    // Words of the long side.
    const dark = "#7a1245";
    m.at(0, 0, d / 2 + 0.004, 0, () => {
      shape(m, "leaf", [-0.12, 1.36, 0], 0, { size: 0.24, color: "#a81f55" });
      letters(m, "رؤيا", [0.13, 1.3, 0], 0, { high: 0.16, color: dark });
      letters(m, "صندوق جمع الملابس", [0, 0.98, 0], 0, {
        high: 0.09,
        color: dark,
      });
      letters(m, "Clothes collection Box", [0, 0.84, 0], 0, {
        high: 0.075,
        color: dark,
      });
      for (const [x, ok] of [
        [-0.68, true],
        [0.68, false],
      ] as const) {
        shape(m, ok ? "check" : "cross", [x, 1.06, 0], 0, {
          size: 0.1,
          color: ok ? "#3f8f3a" : "#b8242a",
        });
        for (const [i, name] of (
          ["bag", "hanger", "bottle"] as const
        ).entries())
          shape(m, name, [x, 0.9 - i * 0.17, 0], 0, {
            size: 0.1,
            color: ok ? "#3f8f3a" : "#b8242a",
          });
      }
    });
    // The flap and the words beside it.
    m.at(-w / 2 - 0.004, 0, 0, -Math.PI / 2, () => {
      block(m, [0.06, 1.18, 0], [0.62, 0.42, 0.02], paint("#d3cfc4", 0.08));
      faces(m, frontOf(0.5, 1.22, 0.3, 0.024, 0.06), paint("#8d8a80", 0.04));
      letters(m, "Put Clothes", [0.06, 1.3, 0.03], 0, {
        high: 0.05,
        color: "#45423c",
      });
      letters(m, "ضع الملابس هنا", [0.06, 1.42, 0.03], 0, {
        high: 0.055,
        color: "#45423c",
      });
      shape(m, "leaf", [-0.08, 0.86, 0], 0, { size: 0.2, color: "#a81f55" });
      letters(m, "رؤيا", [0.12, 0.8, 0], 0, { high: 0.12, color: dark });
    });
    shade(m, [0, 0, 0], w, d);
  });
}

/** Flag on a white pole, hanging still in folds. */
export function drapedFlag(
  m: Street,
  at: Vec,
  turn: number,
  {
    high = 7.2,
    colors = ["#23479b"],
    mark,
    ink = "#f2f0ea",
  }: {
    high?: number;
    /** Stripes from the pole outwards. */
    colors?: string[];
    mark?: string;
    ink?: string;
  } = {},
) {
  m.at(...at, turn, () => {
    lathe(
      m,
      [0, 0, 0],
      [0.07, 0, 0.045, high, 0.06, high + 0.03, 0, high + 0.12],
      paint("#dcdad3", 0.1),
      8,
    );
    const [long, tall] = [1.25, 0.95];
    const seed = dice(at[0], at[2]);
    // Cloth that falls from its upper corner: narrow, in three folds.
    const p = (u: number, v: number): Vec => {
      const fold = Math.sin(u * 9 + seed * 6) * 0.1 * (0.3 + u);
      const x = 0.05 + u * long * 0.5 * (1 - v * 0.35);
      return [x, high - 0.08 - v * tall - u * u * 0.8 - u * 0.15, fold];
    };
    colors.forEach((hex, i) => {
      const [u0, u1] = [i / colors.length, (i + 1) / colors.length];
      m.sheet(
        Math.max(Math.round(10 / colors.length), 3),
        3,
        (u, v) => p(u0 + (u1 - u0) * u, 1 - v),
        fabric(hex, 0.12),
      );
    });
    if (mark)
      near(m, () =>
        letters(m, mark, [0.34, high - 0.95, 0.13], 0, {
          high: 0.2,
          color: ink,
          free: true,
        }),
      );
    shade(m, [0, 0, 0], 0.16, 0.16, 0, { round: true });
  });
}

/** Clear screens on a kerb, held by round steel buttons, a tube along the top. */
export function glassWall(
  m: Street,
  path: Point[],
  y: number,
  { high = 1.15, foot = 0.18 } = {},
) {
  for (const { a, turn, long } of paced(path, 1.45))
    m.at(a[0], y, a[1], turn, () => {
      block(m, [long / 2, 0, -0.06], [long, foot, 0.2], paint("#d9d7cf", 0.08));
      pane(
        m,
        [
          [0.012, 0.03, 0.05],
          [long - 0.012, 0.03, 0.05],
          [long - 0.012, high, 0.05],
          [0.012, high, 0.05],
        ],
        { hex: "#a9cbb6", body: 0.18 },
      );
      faces(
        m,
        frontOf(long - 0.024, high, 0.012, 0.05, long / 2),
        metal("#cfe3dd", 0.2),
      );
      rod(m, [0, high - 0.12, -0.03, long, high - 0.12, -0.03], 0.022, STEEL);
      near(m, () => {
        for (const x of [0.2, long - 0.2])
          for (const h of [0.06, 0.13])
            shape(m, "disc", [x, h, 0.056], 0, {
              size: 0.05,
              color: "#8b8d8c",
            });
      });
    });
}

/** Slats of painted metal in a frame, for the doors of transformer rooms. */
export function louvreDoors(
  m: Street,
  at: Vec,
  turn: number,
  [w, h]: Point,
  leaves = 2,
  hex = "#a9a6a3",
) {
  const f = paint(hex, 0.05);
  m.at(...at, turn, () => {
    m.box([0, 0, 0.02], [w, h, 0.04], f);
    for (let i = 0; i < leaves; i++) {
      const lw = w / leaves;
      const x = -w / 2 + lw * (i + 0.5);
      const list: Vec[] = [];
      const n = Math.round((h - 0.2) / 0.11);
      for (let k = 0; k < n; k++) {
        const y = 0.1 + (k * (h - 0.2)) / n;
        list.push(
          [x - lw / 2 + 0.07, y, 0.075],
          [x + lw / 2 - 0.07, y, 0.075],
          [x + lw / 2 - 0.07, y + 0.085, 0.045],
          [x - lw / 2 + 0.07, y + 0.085, 0.045],
        );
      }
      near(m, () => faces(m, list, f));
      m.box([x - lw / 2 + 0.02, 0, 0.05], [0.04, h, 0.03], f);
    }
    near(m, () => notice(m, "danger", [w * 0.2, h * 0.72, 0.09], 0));
  });
}
