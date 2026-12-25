// Kiosks with lit cases, market stalls and vendors' carts.
import {
  fabric,
  goods,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { pane, pool, shade, square } from "./street-core";
import {
  block,
  dice,
  faces,
  frontOf,
  near,
  post,
  rod,
  TEAK,
} from "./street-shapes";

/** An opening in the wall of a kiosk, from the left end of its side. */
export interface Case {
  /** 0 front, 1 right, 2 back, 3 left, as its own customer sees them. */
  side?: 0 | 1 | 2 | 3;
  /** Middle along the side from its middle, foot, width and height. */
  x?: number;
  y?: number;
  w: number;
  h: number;
  /** Shelves behind glass, a counter one can lean on, or a door. */
  fill?: "shelves" | "counter" | "door";
  /** Colour of the goods, their width and height, and how mixed they are. */
  goods?: [item: string, w: number, h: number, mixed: number];
}

export interface KioskLook {
  /** Width, height and depth. */
  size?: Vec;
  /** `panels`: smooth sheet; `laths`: upright ribs; `boards`: level timber. */
  wall?: "panels" | "laths" | "boards";
  color?: string;
  /** Roof edge that carries the name, and its height. */
  edge?: string;
  rim?: number;
  /** Line of light under the roof edge. */
  glow?: string;
  cases?: Case[];
}

/** A small shop of one room; the name goes on its roof edge, see `edgeOf`. */
export function kiosk(m: Model, at: Vec, turn = 0, look: KioskLook = {}) {
  const {
    size = [3, 2.8, 2.5] as Vec,
    wall = "laths",
    color = "#a08055",
  } = look;
  const { edge = "#8b7550", rim = 0.36, glow = "#ffd08a" } = look;
  const {
    cases = [
      { w: 1.8, h: 1.1, y: 0.95 },
      { side: 1, w: 1.2, h: 1.1, y: 0.95 },
    ],
  } = look;
  const [w, h, d] = size;
  const top = h - rim;
  const skin =
    wall === "boards" ? louvres(color, 2.4, 0.14) : paint(color, 0.14);
  m.at(...at, turn, () => {
    block(m, [0, 0, 0], [w - 0.1, 0.1, d - 0.1], paint("#2b2c2d"));
    block(m, [0, top, 0], [w + 0.08, rim, d + 0.08], paint(edge, 0.16), {
      r: 0.01,
    });
    if (glow)
      block(m, [0, top - 0.025, 0], [w + 0.03, 0.025, d + 0.03], lamp(glow, 1));
    for (const side of [0, 1, 2, 3] as const) {
      const [wide, out] = side % 2 ? [d, w / 2] : [w, d / 2];
      const a = (side * Math.PI) / 2;
      m.at(Math.sin(a) * out, 0, Math.cos(a) * out, a, () => {
        const mine = cases
          .filter((c) => (c.side ?? 0) === side)
          .sort((p, q) => (p.x ?? 0) - (q.x ?? 0));
        const solid: Vec[] = [];
        const flat = (x0: number, x1: number, y0: number, y1: number) => {
          if (x1 - x0 > 0.01 && y1 - y0 > 0.01)
            solid.push(...frontOf(x1 - x0, y0, y1 - y0, 0, (x0 + x1) / 2));
        };
        let from = -wide / 2;
        for (const c of mine) {
          const { x = 0, y = 0.9, w: cw, h: ch } = c;
          flat(from, x - cw / 2, 0.1, top);
          flat(x - cw / 2, x + cw / 2, 0.1, y);
          flat(x - cw / 2, x + cw / 2, y + ch, top);
          from = x + cw / 2;
          m.at(x, y, 0, 0, () => niche(m, c, color));
        }
        flat(from, wide / 2, 0.1, top);
        faces(m, solid, skin);
        if (wall !== "laths") return;
        near(m, () => {
          // Ribs beside the openings, a finger deep.
          const ribs: Vec[] = [];
          const n = Math.round(wide / 0.14);
          for (let i = 0; i < n; i++) {
            const x = ((i + 0.5) / n - 0.5) * wide;
            const over = mine.find(
              (c) => Math.abs(x - (c.x ?? 0)) < c.w / 2 + 0.07,
            );
            const spans = over
              ? [
                  [0.12, (over.y ?? 0.9) - 0.05],
                  [(over.y ?? 0.9) + over.h + 0.05, top - 0.03],
                ]
              : [[0.12, top - 0.03]];
            for (const [y0, y1] of spans) {
              if (y1 - y0 < 0.05) continue;
              const p = (u: number, z: number, y: number): Vec => [x + u, y, z];
              ribs.push(
                p(-0.03, 0.035, y0),
                p(0.03, 0.035, y0),
                p(0.03, 0.035, y1),
                p(-0.03, 0.035, y1),
              );
              ribs.push(
                p(-0.03, 0, y0),
                p(-0.03, 0.035, y0),
                p(-0.03, 0.035, y1),
                p(-0.03, 0, y1),
              );
              ribs.push(
                p(0.03, 0.035, y0),
                p(0.03, 0, y0),
                p(0.03, 0, y1),
                p(0.03, 0.035, y1),
              );
            }
          }
          faces(m, ribs, skin);
        });
      });
    }
    shade(m, [0, 0, 0], w, d, 0, { dark: 0.6, rim: 0.25 });
    pool(m, [0, 0, d / 2 + 0.8], w + 4, "#ffdcae", 0.4);
  });
}

/** Middle of the roof edge on each side: place, turn and room for the name. */
export function edgeOf(
  { size = [3, 2.8, 2.5] as Vec, rim = 0.36 }: KioskLook,
  side: 0 | 1 | 2 | 3 = 0,
) {
  const [w, h, d] = size;
  const a = (side * Math.PI) / 2;
  const [wide, out] = side % 2 ? [d, w / 2] : [w, d / 2];
  return {
    at: [
      Math.sin(a) * (out + 0.04),
      h - rim / 2,
      Math.cos(a) * (out + 0.04),
    ] as Vec,
    turn: a,
    wide,
    high: rim,
  };
}

/** A lit recess: shelves with goods behind glass, a counter or a door. */
export function niche(
  m: Model,
  { w, h, fill = "shelves", goods: g }: Case,
  frame = "#2a2b2c",
  deep = 0.42,
) {
  const [item, gw, gh, mixed] = g ?? ["#b8893f", 0.16, 0.2, 0.75];
  const inner = lamp(fill === "door" ? "#4d4338" : "#8f8371", 0.55);
  const x = w / 2;
  const back = -deep;
  const wallOf = (a: Vec, b: Vec, c: Vec, d: Vec) => [a, b, c, d];
  faces(
    m,
    [
      ...wallOf([-x, 0, 0], [-x, 0, back], [-x, h, back], [-x, h, 0]),
      ...wallOf([x, 0, back], [x, 0, 0], [x, h, 0], [x, h, back]),
      ...wallOf([-x, h, back], [x, h, back], [x, h, 0], [-x, h, 0]),
      ...wallOf([-x, 0, 0], [x, 0, 0], [x, 0, back], [-x, 0, back]),
    ],
    inner,
  );
  faces(m, frontOf(w * 0.8, h - 0.04, 0.02, back + 0.08), lamp("#fff3d6", 1));
  const wares = goodsOf(item, gw, gh, mixed);
  if (fill === "shelves") {
    faces(m, frontOf(w, 0, h, back + 0.012), wares);
    const n = Math.max(Math.round(h / 0.36), 1);
    near(m, () => {
      for (let i = 1; i < n; i++) {
        const y = (h * i) / n;
        faces(
          m,
          [
            [-x, y, back + 0.24],
            [x, y, back + 0.24],
            [x, y, back],
            [-x, y, back],
          ],
          lamp("#cfc4ad", 0.6),
        );
        faces(
          m,
          frontOf(w - 0.06, y + 0.004, (h / n) * 0.62, back + 0.15),
          wares,
        );
      }
    });
    pane(m, frontOf(w, 0, h, -0.02), { body: 0.06 });
  } else if (fill === "counter") {
    faces(m, frontOf(w, h * 0.3, h * 0.7, back + 0.012), wares);
    block(m, [0, -0.035, 0.05], [w + 0.12, 0.05, 0.4], paint("#d8d2c6", 0.16));
    near(m, () => {
      for (const s of [-0.28, 0.2])
        block(m, [s * w, 0, -0.12], [0.3, 0.26, 0.24], lamp("#b9b3a6", 0.5), {
          r: 0.02,
        });
    });
  } else {
    faces(m, frontOf(w, 0, h, -0.06), paint(frame, 0.1));
    faces(
      m,
      frontOf(0.03, h * 0.42, 0.2, -0.02, w * 0.36),
      metal("#c9cccd", 0.1),
    );
  }
  // Frame round the opening.
  const bar = paint("#232425", 0.08);
  for (const s of [-1, 1])
    block(m, [s * x, -0.03, 0], [0.05, h + 0.06, 0.07], bar);
  for (const y of [-0.058, h])
    block(m, [0, y, 0], [w - 0.05, 0.045, 0.07], bar);
}

const goodsOf = (item: string, w: number, h: number, mixed: number) =>
  goods("#6d6251", item, w, h, mixed, 0.5);

/** A stall open on all sides: posts, a roof and counters full of goods. */
export function stall(
  m: Model,
  at: Vec,
  turn = 0,
  {
    size = [3, 2.7, 2] as Vec,
    color = "#6b4630",
    cloth = "",
    goods: g = ["#b3572c", 0.14, 0.12, 0.8] as [string, number, number, number],
  } = {},
) {
  const [w, h, d] = size;
  const f = paint(color, 0.12);
  const wares = goodsOf(...g);
  m.at(...at, turn, () => {
    // Under a cloth the posts end where it slopes past them.
    const tall = cloth
      ? h + 0.18 - (0.57 * (d / 2 - 0.05)) / (d / 2 + 0.35)
      : h - 0.1;
    for (const [x, z] of square(w / 2 - 0.05, d / 2 - 0.05))
      post(m, [x, 0, z], 0.09, tall, f);
    if (cloth) {
      const out = 0.35;
      const [a, b] = [w / 2 + out, d / 2 + out];
      const p = (x: number, y: number, z: number): Vec => [x, y, z];
      const c = fabric(cloth, 0.3);
      for (const s of [-1, 1]) {
        const slope = [
          p(-a * s, h - 0.32, b * s),
          p(a * s, h - 0.32, b * s),
          p(a * s, h + 0.25, 0),
          p(-a * s, h + 0.25, 0),
        ];
        faces(
          m,
          [
            ...slope,
            p(-a * s, h - 0.5, b * s),
            p(a * s, h - 0.5, b * s),
            p(a * s, h - 0.32, b * s),
            p(-a * s, h - 0.32, b * s),
          ],
          c,
        );
      }
    } else
      block(m, [0, h - 0.12, 0], [w + 0.5, 0.14, d + 0.5], f, { r: 0.012 });
    // Counters in front and at both ends, stepped up towards the middle.
    for (const [x, z, cw, cd] of [
      [0, d / 2 - 0.3, w - 0.2, 0.6],
      [-w / 2 + 0.3, -0.3, 0.5, d - 0.7],
      [w / 2 - 0.3, -0.3, 0.5, d - 0.7],
    ]) {
      block(m, [x, 0, z], [cw, 0.78, cd], louvres(color, 2, 0.12));
      block(m, [x, 0.78, z], [cw, 0.14, cd], wares);
    }
    near(m, () => {
      block(m, [0, 0.92, d / 2 - 0.42], [w - 0.4, 0.16, 0.3], wares);
      // Things hang from the beam.
      for (let i = 0; i < 7; i++) {
        const x = ((i + 0.5) / 7 - 0.5) * (w - 0.3);
        const long = 0.25 + 0.3 * dice(i, w);
        faces(m, frontOf(0.2, h - 0.16 - long, long, d / 2 - 0.12, x), wares);
      }
    });
    block(m, [0, h - 0.17, 0], [w * 0.6, 0.03, 0.1], lamp("#fff0d2", 1));
    shade(m, [0, 0, 0], w, d, 0, { dark: 0.5, rim: 0.3 });
    pool(m, [0, 0, 0], w + 3, "#ffdcae", 0.4);
  });
}

/** A vendor's cart on two wheels below a cloth, `long` metres. */
export function cart(
  m: Model,
  at: Vec,
  turn = 0,
  {
    long = 1.7,
    color = "#a3231f",
    cloth = "#f2efe8",
    stripe = "#a3231f",
    wood = TEAK,
    glass = true,
  } = {},
) {
  const f = paint(color, 0.14);
  const dark = metal("#2a2b2d", 0.06);
  m.at(...at, turn, () => {
    block(m, [0, 0.42, 0], [long, 0.5, 0.75], f, { r: 0.01 });
    block(m, [0, 0.92, 0], [long + 0.12, 0.05, 0.86], paint(wood, 0.12));
    for (const s of [-1, 1]) {
      const z = s * 0.44;
      const ring = Array.from({ length: 11 }, (_, i): Vec => {
        const a = (i / 10) * Math.PI * 2;
        return [
          -long * 0.18 + Math.cos(a) * 0.36,
          0.38 + Math.sin(a) * 0.36,
          z,
        ];
      });
      rod(m, ring, 0.022, dark, 4);
      near(m, () => {
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI;
          const [c, q] = [Math.cos(a) * 0.35, Math.sin(a) * 0.35];
          rod(
            m,
            [
              [-long * 0.18 - c, 0.38 - q, z],
              [-long * 0.18 + c, 0.38 + q, z],
            ],
            0.01,
            dark,
            3,
          );
        }
      });
      rod(
        m,
        [long * 0.42, 0.42, s * 0.3, long * 0.42, 0, s * 0.3],
        0.025,
        dark,
        4,
      );
      rod(
        m,
        [long / 2, 0.8, s * 0.3, long / 2 + 0.45, 0.9, s * 0.3],
        0.018,
        dark,
        4,
      );
      for (const x of [-1, 1])
        rod(
          m,
          [
            [x * (long / 2 - 0.06), 0.95, s * 0.34],
            [x * (long / 2 - 0.06), 2.02, s * 0.34],
          ],
          0.014,
          dark,
          4,
        );
    }
    const n = 8;
    const strips: [Vec[], Vec[]] = [[], []];
    for (let i = 0; i < n; i++) {
      const x = (k: number) => (k / n - 0.5) * (long + 0.24);
      const hem = (z: number, y: number, k: number): Vec => [x(k), y, z];
      const to = strips[i % 2];
      for (const [z0, y0, z1, y1] of [
        [0.52, 1.82, 0.52, 2],
        [0.52, 2, 0.2, 2.22],
        [0.2, 2.22, -0.2, 2.22],
        [-0.2, 2.22, -0.52, 2],
        [-0.52, 2, -0.52, 1.82],
      ])
        to.push(
          hem(z0, y0, i),
          hem(z0, y0, i + 1),
          hem(z1, y1, i + 1),
          hem(z1, y1, i),
        );
    }
    faces(m, strips[0], fabric(cloth, 0.3));
    faces(m, strips[1], fabric(stripe, 0.3));
    if (glass) {
      block(
        m,
        [0, 0.97, -0.02],
        [long - 0.3, 0.2, 0.55],
        goodsOf("#d08a3a", 0.12, 0.12, 0.8),
      );
      pane(m, frontOf(long - 0.24, 0.97, 0.42, 0.32));
    }
    shade(m, [0, 0, 0], long, 0.8, 0, { dark: 0.5 });
  });
}
