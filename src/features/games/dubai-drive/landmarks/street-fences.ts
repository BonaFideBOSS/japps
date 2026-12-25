// Edges of terraces and of building sites: low fences, boardings, barriers, cones.
import {
  fabric,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  stone,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { net, pane, shade, wash } from "./street-core";
import {
  BLACK,
  block,
  faces,
  frontOf,
  lathe,
  near,
  paced,
  post,
  rod,
  TEAK,
} from "./street-shapes";

export interface FenceLook {
  /**
   * `glass`: clear screens between posts; `mesh`: wire mesh in a frame, for
   * climbing plants; `cloth`: stretched fabric for a name; `slats`: timber;
   * `rope`: posts with a sagging rope; `rail`: two tubes; `cross`: crossed bars.
   */
  kind?: "glass" | "mesh" | "cloth" | "slats" | "rope" | "rail" | "cross";
  high?: number;
  /** Metres from post to post. */
  step?: number;
  color?: string;
  /** Of the glass, cloth, rope or slats. */
  fill?: string;
}

/** A low fence along a path of the plan, listed left to right from its front. */
export function fence(m: Model, path: Point[], y = 0, look: FenceLook = {}) {
  const { kind = "glass", color = BLACK } = look;
  const high =
    look.high ??
    {
      glass: 1.1,
      mesh: 1.5,
      cloth: 0.9,
      slats: 1,
      rope: 0.95,
      rail: 1,
      cross: 1,
    }[kind];
  const step =
    look.step ??
    {
      glass: 1.5,
      mesh: 1.8,
      cloth: 1.6,
      slats: 1.8,
      rope: 1.6,
      rail: 1.8,
      cross: 1.4,
    }[kind];
  const f = kind === "rope" ? metal(color, 0.1) : paint(color, 0.08);
  const list = paced(path, step);
  const fill =
    look.fill ??
    {
      glass: "#a9c9c2",
      mesh: "#17191a",
      cloth: "#1d1f22",
      slats: TEAK,
      rope: "#7a1f26",
      rail: color,
      cross: color,
    }[kind];
  list.forEach(({ a, turn, long }, i) => {
    m.at(a[0], y, a[1], turn, () => {
      const put = (x: number) => {
        if (kind === "rope") {
          lathe(
            m,
            [x, 0, 0],
            [
              [0.15, 0],
              [0.14, 0.03],
              [0.025, 0.04],
              [0.025, high],
              [0.045, high + 0.03],
              [0, high + 0.06],
            ],
            f,
            7,
          );
          shade(m, [x, 0, 0], 0.3, 0.3, 0, { round: true, rim: 0.08 });
        } else {
          post(m, [x, 0, 0], kind === "glass" ? 0.04 : 0.045, high, f);
          if (kind !== "rail") block(m, [x, 0, 0], [0.13, 0.012, 0.13], f);
        }
      };
      put(0);
      // At a corner the next stretch brings the post.
      if (i === list.length - 1) put(long);
      const [l, r] = [0.035, long - 0.035];
      const wide = r - l;
      if (kind === "glass") {
        pane(m, frontOf(wide, 0.1, high - 0.13, 0, long / 2), { hex: fill });
        // The cut edge of the glass is what one sees first.
        faces(
          m,
          frontOf(wide, high - 0.034, 0.008, 0.002, long / 2),
          metal("#cfe3dd", 0.2),
        );
      } else if (kind === "mesh") {
        for (const v of [0.06, high - 0.03])
          block(m, [long / 2, v, 0], [wide, 0.03, 0.03], f);
        net(m, frontOf(wide, 0.09, high - 0.12, 0, long / 2), { hex: fill });
      } else if (kind === "cloth") {
        faces(
          m,
          frontOf(wide, 0.14, high - 0.18, 0, long / 2),
          fabric(fill, 0.2),
        );
        rod(m, [0, high - 0.02, 0, long, high - 0.02, 0], 0.014, f, 3);
      } else if (kind === "slats")
        faces(
          m,
          frontOf(wide, 0.08, high - 0.1, 0, long / 2),
          louvres(fill, 3, 0.11),
        );
      else if (kind === "rope")
        rod(
          m,
          [0, 0.2, 0.4, 0.6, 0.8, 1].map(
            (t): Vec => [
              long * t,
              high - 0.06 - 0.22 * Math.sin(t * Math.PI),
              0,
            ],
          ),
          0.018,
          paint(fill, 0.1),
          4,
        );
      else if (kind === "rail")
        for (const v of [high, high * 0.55])
          rod(m, [0, v, 0, long, v, 0], 0.021, f, 5);
      else {
        for (const v of [0.08, high - 0.02])
          block(m, [long / 2, v, 0], [wide, 0.03, 0.03], f);
        for (const [p, q] of [
          [0.11, high - 0.02],
          [high - 0.02, 0.11],
        ])
          rod(m, [l, p, 0, r, q, 0], 0.012, f, 4);
      }
    });
  });
}

/**
 * Boarding round a building site along a path of the plan, seen from its right.
 * Returns the panels, so that street-signs.ts can print on them.
 */
export function hoarding(
  m: Model,
  path: Point[],
  y = 0,
  {
    high = 2.4,
    step = 2.44,
    color = "#eceae5",
    cap = "#d5d2ca",
    lamps = false,
  } = {},
) {
  const f = paint(color, 0.12);
  const list = paced(path, step);
  list.forEach(({ a, turn, long }, i) => {
    m.at(a[0], y, a[1], turn, () => {
      faces(m, frontOf(long, 0.06, high - 0.06, 0, long / 2), f);
      faces(
        m,
        frontOf(long, 0.06, high - 0.06, 0, long / 2).map(
          ([u, v]): Vec => [long - u, v, -0.05],
        ),
        paint("#a5916f"),
      );
      block(m, [long / 2, 0, -0.02], [long, 0.06, 0.09], paint("#7e7a72"));
      block(m, [long / 2, high, -0.025], [long, 0.04, 0.09], paint(cap, 0.12));
      near(m, () => {
        faces(
          m,
          frontOf(0.012, 0.06, high - 0.06, 0.012, 0.004),
          paint("#8e8b85"),
        );
        // Props behind it stand on blocks.
        rod(m, [0, high * 0.8, -0.05, 0, 0, -1], 0.025, metal("#8b8f91"), 4);
      });
      if (lamps && i % 3 === 1) {
        rod(
          m,
          [0, high, 0, 0, high + 0.2, 0.05, 0, high + 0.22, 0.4],
          0.014,
          paint(BLACK),
          4,
        );
        block(
          m,
          [0, high + 0.16, 0.46],
          [0.24, 0.05, 0.12],
          lamp("#fff0d2", 1),
        );
        wash(m, [0, high, 0], 0, { high: -high });
      }
      shade(m, [long / 2, 0, 0], long, 0.1, 0, { dark: 0.45, rim: 0.16 });
    });
  });
  return list;
}

/** Barriers along a path: cast concrete, plastic filled with water, or steel hurdles. */
export function barrier(
  m: Model,
  path: Point[],
  y = 0,
  { kind = "plastic" as "concrete" | "plastic" | "hurdle", color = "" } = {},
) {
  const step = { concrete: 3, plastic: 1.5, hurdle: 2.3 }[kind];
  paced(path, step).forEach(({ a, turn, long }, i) => {
    m.at(a[0], y, a[1], turn, () => {
      if (kind === "hurdle") {
        const f = metal(color || "#b7babc", 0.08);
        const [l, r] = [0.05, long - 0.05];
        rod(m, [l, 0.03, 0, l, 1.05, 0, r, 1.05, 0, r, 0.03, 0], 0.02, f, 4);
        rod(m, [l, 0.2, 0, r, 0.2, 0], 0.016, f, 3);
        near(m, () => {
          const n = Math.round(long / 0.13);
          for (let k = 1; k < n; k++)
            m.blade([(long * k) / n, 0.2, 0], 0.016, 0.85, 0.4, f);
        });
        for (const x of [l + 0.2, r - 0.2])
          rod(m, [x, 0.02, -0.3, x, 0.2, 0, x, 0.02, 0.3], 0.016, f, 3);
        shade(m, [long / 2, 0, 0], long, 0.06, 0, { dark: 0.3 });
        return;
      }
      const plastic = kind === "plastic";
      const f = plastic
        ? paint(color || (i % 2 ? "#e9e7e2" : "#d2322a"), 0.14)
        : stone(color || "#b9b5ab", 0.08);
      const h = plastic ? 0.95 : 0.85;
      const l = long - 0.04;
      m.run(
        [
          [0.02, 0, 0],
          [l, 0, 0],
        ],
        [
          [0.27, 0],
          [0.27, 0.12],
          [0.1, 0.36],
          [0.07, h],
          [-0.07, h],
          [-0.1, 0.36],
          [-0.27, 0.12],
          [-0.27, 0],
        ],
        f,
      );
      for (const [x, s] of [
        [0.02, -1],
        [l, 1],
      ]) {
        const p = (z: number, v: number): Vec => [x, v, z];
        const wide: Vec[] = [
          p(0.27 * s, 0),
          p(-0.27 * s, 0),
          p(-0.27 * s, 0.12),
          p(0.27 * s, 0.12),
        ];
        const mid: Vec[] = [
          p(0.27 * s, 0.12),
          p(-0.27 * s, 0.12),
          p(-0.1 * s, 0.36),
          p(0.1 * s, 0.36),
        ];
        const thin: Vec[] = [
          p(0.1 * s, 0.36),
          p(-0.1 * s, 0.36),
          p(-0.07 * s, h),
          p(0.07 * s, h),
        ];
        faces(m, [...wide, ...mid, ...thin], f);
      }
      if (plastic)
        near(m, () => {
          // Holes for the fork, and grooves that stiffen the sides.
          const dark = paint("#241a18");
          for (const s of [-1, 1])
            for (const k of [0.27, 0.73]) {
              const x = long * k;
              const on = (u: number, v: number, z: number): Vec => [
                x + u * s,
                v,
                z * s,
              ];
              faces(
                m,
                [
                  on(-0.12, 0.02, 0.283),
                  on(0.12, 0.02, 0.283),
                  on(0.12, 0.09, 0.283),
                  on(-0.12, 0.09, 0.283),
                ],
                dark,
              );
              const [z0, z1] = [0.107, 0.084];
              faces(
                m,
                [
                  on(-0.2, 0.48, z0),
                  on(0.2, 0.48, z0),
                  on(0.2, 0.52, z0 - 0.002),
                  on(-0.2, 0.52, z0 - 0.002),
                  on(-0.2, 0.84, z1 + 0.004),
                  on(0.2, 0.84, z1 + 0.004),
                  on(0.2, 0.88, z1),
                  on(-0.2, 0.88, z1),
                ],
                paint(i % 2 ? "#b9b7b2" : "#8f1f1a", 0.1),
              );
            }
        });
      shade(m, [long / 2, 0, 0], l, 0.54);
    });
  });
}

/** Traffic cone. */
export function cone(
  m: Model,
  at: Vec,
  { high = 0.72, color = "#e8541c" } = {},
) {
  m.at(...at, 0, () => {
    block(m, [0, 0, 0], [0.38, 0.03, 0.38], paint("#26282a"));
    const r = (t: number) => 0.135 - 0.11 * t;
    lathe(
      m,
      [0, 0, 0],
      [r(0), 0.03, r(0.42), high * 0.42],
      paint(color, 0.3),
      8,
    );
    lathe(
      m,
      [0, 0, 0],
      [r(0.42), high * 0.42, r(0.66), high * 0.66],
      paint("#f0efec", 0.4),
      8,
    );
    lathe(
      m,
      [0, 0, 0],
      [r(0.66), high * 0.66, r(1), high],
      paint(color, 0.3),
      8,
    );
    shade(m, [0, 0, 0], 0.38, 0.38, 0, { rim: 0.08 });
  });
}
