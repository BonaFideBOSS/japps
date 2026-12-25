// Parasols open and closed, gas heaters and the desks of waiters.
import {
  fabric,
  lamp,
  type Model,
  metal,
  paint,
  stone,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { shade, square } from "./street-core";
import {
  band,
  block,
  dice,
  faces,
  frontOf,
  lathe,
  near,
  post,
  rod,
} from "./street-shapes";

export interface ParasolLook {
  /** Metres from edge to edge, and free height below the edge. */
  wide?: number;
  high?: number;
  shape?: "square" | "round" | "pagoda";
  color?: string;
  /** Colour of the strip that hangs down at the edge, and its height. */
  rim?: string;
  flap?: number;
  /** On a post in the middle, or hung from an arm behind it (at -z). */
  stand?: "middle" | "arm";
  pole?: string;
  foot?: "plate" | "cross" | "drum" | "none";
  /** A small second roof lets the wind out. */
  twice?: boolean;
  closed?: boolean;
  /** Radians by which it leans to +z. */
  tilt?: number;
}

/** Height of the middle of the flap over the ground, for words on it. */
export const flapAt = ({ high = 2.25, flap = 0.2 }: ParasolLook = {}) =>
  high + flap / 2;

export function parasol(m: Model, at: Vec, turn = 0, look: ParasolLook = {}) {
  const { wide = 3, high = 2.25, flap = 0.2, closed, stand = "middle" } = look;
  const {
    color = "#ece5d6",
    rim = color,
    pole = "#54565a",
    foot = "plate",
  } = look;
  const w = wide / 2;
  const cloth = fabric(color, 0.3);
  const steel = paint(pole, 0.1);
  const eave = high + flap;
  const rise = wide * (look.shape === "pagoda" ? 0.24 : 0.15);
  m.at(...at, turn, () => {
    // Round and eight-cornered ones have a corner at every rib.
    const edge = Array.from({ length: 8 }, (_, i): Point => {
      const a = (i / 8) * Math.PI * 2 + (look.shape === "pagoda" ? 0.39 : 0);
      const [c, s] = [Math.sin(a), Math.cos(a)];
      if (look.shape === "round" || look.shape === "pagoda")
        return [c * w, s * w];
      const k = i % 2 ? Math.SQRT2 : 0.985;
      return [c * k * w, s * k * w];
    });
    const lean = Math.tan(look.tilt ?? 0);
    const top = eave + rise;
    if (closed) folded(m, wide, high, look);
    else {
      const p = (i: number, k: number, y: number): Vec => {
        const [x, z] = edge[i % 8];
        return [x * k, y - z * k * lean, z * k];
      };
      const mid =
        look.shape === "pagoda" ? eave + rise * 0.3 : eave + rise * 0.46;
      const hole = look.twice ? 0.13 : 0;
      const peak = top - rise * hole * 1.08;
      const sheets: Vec[] = [];
      for (let i = 0; i < 8; i++) {
        sheets.push(
          p(i, 0.5, mid),
          p(i + 1, 0.5, mid),
          p(i + 1, hole, peak),
          p(i, hole, peak),
        );
        sheets.push(
          p(i, 1, eave),
          p(i + 1, 1, eave),
          p(i + 1, 0.5, mid),
          p(i, 0.5, mid),
        );
        if (look.twice)
          sheets.push(
            p(i, 0.24, peak),
            p(i + 1, 0.24, peak),
            [0, top + 0.1, 0],
            [0, top + 0.1, 0],
          );
      }
      faces(m, sheets, cloth);
      if (flap)
        faces(
          m,
          edge.flatMap((_, i) => [
            p(i, 1.004, eave - flap),
            p(i + 1, 1.004, eave - flap),
            p(i + 1, 1, eave),
            p(i, 1, eave),
          ]),
          fabric(rim, 0.3),
        );
      near(m, () => {
        // Ribs under the cloth, and struts to a ring on the post.
        for (let i = 0; i < 8; i++) {
          const [x, z] = edge[i];
          const l = Math.hypot(x, z);
          const side: Vec = [z / l, 0, -x / l];
          band(
            m,
            [
              p(i, 0.03, top - 0.05),
              p(i, 0.5, mid - 0.025),
              p(i, 0.98, eave - 0.02),
            ],
            0.025,
            side,
            steel,
          );
          band(
            m,
            [[x * 0.03, eave - 0.28, z * 0.03], p(i, 0.52, mid - 0.03)],
            0.018,
            side,
            steel,
          );
        }
      });
    }
    const r = pole.startsWith("#8") || pole.startsWith("#7") ? 0.032 : 0.026;
    if (stand === "arm") {
      const back = closed ? -0.42 : -w - 0.16;
      const up = top + 0.22;
      post(m, [0, 0.06, back], 0.1, up - 0.06, steel);
      const reach: Vec[] = closed
        ? [
            [0, up - 0.06, back],
            [0, up, 0.03],
          ]
        : [
            [0, up - 0.5, back],
            [0, up + 0.06, back * 0.45],
            [0, up + 0.02, 0.05],
          ];
      rod(m, reach, 0.05, steel, 4);
      rod(
        m,
        [0, up, 0, 0, closed ? top - 0.1 : eave - 0.3, 0],
        0.022,
        steel,
        4,
      );
      ballast(m, [0, 0, back], foot);
      shade(m, [0, 0, back], 1, 1, 0, { dark: 0.4 });
      return;
    }
    rod(
      m,
      [
        [0, 0.04, 0],
        [0, closed ? high + 1.2 : top + (look.twice ? 0.14 : 0.05), 0],
      ],
      r,
      steel,
      6,
    );
    lathe(
      m,
      [0, closed ? high + 1.14 : top + (look.twice ? 0.08 : -0.01), 0],
      [0.035, 0, 0.028, 0.07, 0, 0.1],
      steel,
      6,
    );
    if (foot === "none") return;
    ballast(m, [0, 0, 0], foot);
    shade(m, [0, 0, 0], 0.6, 0.6, 0, { dark: 0.45, round: foot === "drum" });
  });
}

/** What keeps a parasol down: a steel plate, a cross with slabs, a drum. */
function ballast(m: Model, [x, y, z]: Vec, foot: ParasolLook["foot"]) {
  if (foot === "plate") {
    block(m, [x, y, z], [0.6, 0.05, 0.6], paint("#3f4245"), { r: 0.012 });
    post(m, [x, y + 0.05, z], 0.075, 0.28, metal("#6b6f73"));
  } else if (foot === "drum")
    lathe(
      m,
      [x, y, z],
      [0.3, 0, 0.31, 0.2, 0.27, 0.24, 0.05, 0.25],
      stone("#cfcac0"),
      12,
    );
  else if (foot === "cross") {
    const slab = paint("#a9a59c", 0.06);
    for (const [a, b] of square(0.26, 0.26))
      block(m, [x + a, y + 0.02, z + b], [0.48, 0.05, 0.48], slab, {
        r: 0.008,
      });
    for (const t of [0, 1])
      block(
        m,
        [x, y, z],
        [1.06, 0.1 - t * 0.015, 0.07],
        paint("#e2e1dc", 0.08),
        {
          turn: (t * Math.PI) / 2,
        },
      );
  }
}

/** Cloth of a closed parasol: six deep folds, tied once, loose at the hem. */
function folded(m: Model, wide: number, high: number, look: ParasolLook) {
  const { color = "#ece5d6", rim = color } = look;
  const top = high + 1.12;
  // Height, outer and inner radius of the folds.
  const long = Math.min(wide * 0.5 + 0.42, top - 0.55);
  const k = Math.sqrt(wide / 3);
  const rings = [
    [top, 0.03, 0.03],
    [top - long * 0.4, 0.12 * k, 0.07],
    [top - long * 0.68, 0.135 * k, 0.095],
    [top - long, 0.25 * k, 0.1],
  ];
  const n = 12;
  const p = (j: number, i: number, drop = 0): Vec => {
    const [y, out, into] = rings[j];
    const a = (i / n) * Math.PI * 2;
    const r = i % 2 ? into : out * (0.86 + 0.28 * dice(wide * 7 + (i % n), j));
    // Corners of the cloth hang lower than what lies between them.
    const hang = j === 3 ? (i % 2 ? 0.05 : -0.07 * dice(high, i % n)) : 0;
    return [Math.sin(a) * r, y + hang + drop, Math.cos(a) * r];
  };
  const cloth: Vec[] = [];
  const hem: Vec[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 1; j < 4; j++)
      cloth.push(p(j, i), p(j, i + 1), p(j - 1, i + 1), p(j - 1, i));
    if (rim !== color)
      hem.push(p(3, i, 0), p(3, i + 1, 0), p(3, i + 1, 0.035), p(3, i, 0.035));
  }
  faces(m, cloth, fabric(color, 0.3));
  if (hem.length)
    m.at(0, 0, 0, 0, () =>
      faces(
        m,
        hem.map(([x, y, z]): Vec => [x * 1.05, y, z * 1.05]),
        fabric(rim, 0.3),
      ),
    );
  const [y, r] = rings[2];
  lathe(
    m,
    [0, y - 0.03, 0],
    [r * 1.04, 0, r * 1.04, 0.05],
    fabric(rim, 0.3),
    8,
  );
}

/** Gas heater under a steel hood, 2.2 m high. */
export function heater(m: Model, at: Vec, { color = "#b9bdbf" } = {}) {
  const f = metal(color, 0.08);
  m.at(...at, 0, () => {
    lathe(m, [0, 0, 0], [0.23, 0, 0.23, 0.62, 0.1, 0.74], f, 10);
    rod(m, [0, 0.7, 0, 0, 1.8, 0], 0.035, f, 6);
    lathe(
      m,
      [0, 1.76, 0],
      [0.08, 0, 0.1, 0.05, 0.1, 0.3],
      weave("#8d8f90", "#2b1a12", 0.05, 0.4),
      8,
    );
    lathe(m, [0, 2.06, 0], [0.43, 0, 0.4, 0.05, 0.06, 0.16, 0, 0.17], f, 12);
    shade(m, [0, 0, 0], 0.46, 0.46, 0, { round: true });
  });
}

/** Desk of a host or waiter with a slanting top; it looks to +z. */
export function desk(
  m: Model,
  at: Vec,
  turn = 0,
  {
    wide = 0.62,
    high = 1.12,
    color = "#4a3226",
    top = "#2a2725",
    lit = "",
  } = {},
) {
  m.at(...at, turn, () => {
    block(m, [0, 0, 0], [wide * 0.92, 0.06, 0.4], paint("#26231f"));
    block(m, [0, 0.06, 0], [wide, high - 0.16, 0.46], paint(color, 0.12), {
      r: 0.008,
    });
    block(
      m,
      [0, high - 0.09, -0.01],
      [wide + 0.06, 0.035, 0.52],
      paint(top, 0.1),
      { tilt: -0.16 },
    );
    near(m, () => {
      for (const y of [0.13, high - 0.17])
        faces(m, frontOf(wide - 0.08, y, 0.012, 0.242), metal("#b39a68", 0.1));
      block(
        m,
        [0.02, high - 0.055, -0.03],
        [wide * 0.5, 0.012, 0.3],
        paint("#efe9db", 0.1),
        { tilt: -0.16 },
      );
    });
    if (lit)
      faces(m, frontOf(wide - 0.12, 0.2, high - 0.44, 0.243), lamp(lit, 0.8));
    shade(m, [0, 0, 0], wide, 0.46);
  });
}
