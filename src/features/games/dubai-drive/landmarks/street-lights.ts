// Lanterns, lamps on walls, uplights, strings of bulbs and lit edges.

import * as THREE from "three";
import { type Finish, lamp, type Model, paint, type Vec } from "./coat";
import { halo, pool, SOFT, veil, wash } from "./street-core";
import { BLACK, faces, lathe, near, rod } from "./street-shapes";

const WARM = "#ffd391";

/** A lantern of `sides` panes in an iron frame; `at` is the middle of its foot. */
export function lantern(
  m: Model,
  at: Vec,
  {
    r = 0.17,
    high = 0.5,
    sides = 6,
    glass = WARM,
    color = BLACK,
    hang = 0,
  } = {},
) {
  const f = paint(color, 0.06);
  const [x, y, z] = at;
  lathe(m, at, [r * 0.72, 0, r, high * 0.72], lamp(glass, 0.95), sides);
  lathe(
    m,
    at,
    [r * 1.16, high * 0.72, r * 0.4, high * 0.95, 0, high],
    f,
    sides,
  );
  near(m, () => {
    lathe(m, at, [r * 0.8, -0.03, r * 0.8, 0.012], f, sides);
    lathe(m, at, [r * 1.16, high * 0.72, 0, high * 0.7], f, sides);
    for (let i = 0; i < sides; i++) {
      const a = -((i + 0.5) / sides) * Math.PI * 2;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      rod(
        m,
        [
          [x + c * r * 0.74, y, z + s * r * 0.74],
          [x + c * r * 1.02, y + high * 0.72, z + s * r * 1.02],
        ],
        0.009,
        f,
        3,
      );
    }
    lathe(
      m,
      [x, y + high - 0.02, z],
      [0.02, 0, 0.028, 0.04, 0, 0.1],
      f,
      5,
      true,
    );
  });
  if (hang) rod(m, [x, y + high, z, x, y + high + hang, z], 0.008, f, 3);
}

export interface WallLampLook {
  /** `box`: light up and down; `arm`: bent over a sign; `lantern` and `ship` on a bracket; `disc`: flat and round. */
  kind?: "box" | "arm" | "lantern" | "ship" | "disc";
  color?: string;
  light?: string;
  size?: number;
}

/** A lamp on a wall; `at` lies on the wall, which faces +z after `turn`. */
export function wallLamp(m: Model, at: Vec, turn = 0, look: WallLampLook = {}) {
  const { kind = "box", color = "#1b1c1e", light = "#ffcf90", size = 1 } = look;
  const f = paint(color, 0.06);
  const k = size;
  m.at(...at, turn, () => {
    if (kind === "box") {
      m.box([0, -0.13 * k, 0.07 * k], [0.11 * k, 0.26 * k, 0.12 * k], f);
      for (const s of [-1, 1]) {
        m.box(
          [0, s * 0.13 * k - (s > 0 ? 0 : 0.014), 0.07 * k],
          [0.08 * k, 0.014, 0.09 * k],
          lamp(light, 1),
        );
        wash(m, [0, s * 0.13 * k, 0], 0, {
          wide: 1.5 * k,
          high: s * 2.2 * k,
          hex: light,
          strong: 0.9,
          narrow: 0.12,
        });
      }
    } else if (kind === "arm") {
      rod(
        m,
        [
          [0, 0, 0],
          [0, 0.11 * k, 0.07 * k],
          [0, 0.17 * k, 0.2 * k],
          [0, 0.18 * k, 0.36 * k],
          [0, 0.14 * k, 0.47 * k],
          [0, 0.06 * k, 0.52 * k],
        ],
        0.013 * k,
        f,
        4,
      );
      lathe(
        m,
        [0, -0.05 * k, 0.52 * k],
        [0.13 * k, 0, 0.05 * k, 0.1 * k, 0, 0.12 * k],
        f,
        9,
      );
      lathe(
        m,
        [0, -0.045 * k, 0.52 * k],
        [0.11 * k, 0, 0, 0.004],
        lamp(light, 1),
        9,
      );
      halo(m, [0, -0.7 * k, 0], 0, {
        wide: 2.2 * k,
        high: 2.6 * k,
        hex: light,
        strong: 0.6,
      });
    } else if (kind === "disc") {
      for (const [r, z, finish] of [
        [0.16, 0.06, f],
        [0.13, 0.075, lamp(light, 1)],
      ] as [number, number, Finish][])
        m.add(
          new THREE.CircleGeometry(r * k, 12).translate(0, 0, z * k),
          finish,
        );
      halo(m, [0, -0.12 * k, 0], 0, {
        wide: 2.4 * k,
        hex: light,
        strong: 0.45,
      });
    } else {
      const ship = kind === "ship";
      rod(
        m,
        [
          [0, 0.24 * k, 0],
          [0, 0.3 * k, 0.12 * k],
          [0, 0.24 * k, 0.24 * k],
        ],
        0.012 * k,
        f,
        4,
      );
      lantern(m, [0, -0.2 * k, 0.24 * k], {
        r: (ship ? 0.1 : 0.12) * k,
        high: 0.42 * k,
        sides: ship ? 8 : 4,
        glass: light,
        color,
      });
      m.box([0, 0.06 * k, 0.012], [0.09 * k, 0.26 * k, 0.024], f);
      halo(m, [0, 0, 0], 0, {
        wide: 2.6 * k,
        high: 2.8 * k,
        hex: light,
        strong: 0.5,
      });
    }
    pool(m, [0, -1.8, 0.4], 6, light, 0.25);
  });
}

/** Spot at the foot of a wall, facing it: the wall stands `off` metres behind (-z). */
export function uplight(
  m: Model,
  at: Vec,
  turn = 0,
  { off = 0.3, high = 4, wide = 1.6, light = "#ffc98a", strong = 0.9 } = {},
) {
  m.at(...at, turn, () => {
    m.box([0, 0.02, 0], [0.14, 0.12, 0.18], paint("#26282a"), 0, -0.5);
    m.box([0, 0.125, -0.057], [0.11, 0.014, 0.13], lamp(light, 1), 0, -0.5);
    if (strong) wash(m, [0, 0, -off], 0, { high, wide, hex: light, strong });
  });
}

/** Four small spots round a trunk of radius `r`, and their light on it. */
export function trunkLight(
  m: Model,
  at: Vec,
  r = 0.24,
  { high = 5, light = "#ffc070", strong = 1, spots = 2 } = {},
) {
  m.at(...at, 0, () => {
    const sides = 12;
    const around = r + 0.014;
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2;
      // `wash` itself stands 2 cm in front of what it lights.
      const back = around - 0.02;
      wash(m, [Math.sin(a) * back, 0.05, Math.cos(a) * back], a, {
        wide: 2 * around * Math.tan(Math.PI / sides),
        high,
        hex: light,
        strong,
        trunk: true,
      });
    }
    for (let k = 0; k < spots; k++)
      m.at(0, 0, 0, (k / spots) * Math.PI * 2 + 0.6, () =>
        uplight(m, [0, 0, r + 0.45], 0, { strong: 0, light }),
      );
    pool(m, [0, 0, 0], 4, light, 0.4);
  });
}

/** Warm bulbs on a wire through points; it sags between them. */
export function bulbs(
  m: Model,
  points: Vec[],
  {
    gap = 0.6,
    sag = 0.06,
    light = "#ffd187",
    wire = "#1c1d1f",
    size = 0.045,
  } = {},
) {
  near(m, () => {
    const f = paint(wire);
    const glass = lamp(light, 1);
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const p = (t: number): Vec => [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t - long * sag * 4 * t * (1 - t),
        a[2] + (b[2] - a[2]) * t,
      ];
      const n = Math.max(Math.round(long / 1.6), 3);
      rod(
        m,
        Array.from({ length: n + 1 }, (_, k) => p(k / n)),
        0.006,
        f,
        3,
      );
      const count = Math.max(Math.round(long / gap), 1);
      for (let k = 0; k < count; k++) {
        const [x, y, z] = p((k + 0.5) / count);
        lathe(m, [x, y - 0.055, z], [0.016, 0, 0.012, 0.055], f, 4);
        lathe(
          m,
          [x, y - 0.055 - size * 2.1, z],
          [
            [0, 0],
            [size * 0.75, size * 0.3],
            [size, size * 0.95],
            [size * 0.4, size * 2.1],
          ],
          glass,
          7,
          true,
        );
      }
      const [x, y, z] = p(0.5);
      pool(m, [x, y - 3, z], Math.min(long, 14) + 5, light, 0.3);
    }
  });
}

/**
 * A line of light under an edge, such as a step or a seat, along points listed
 * left to right from its front; it shines on the ground before it.
 */
export function litEdge(
  m: Model,
  points: Vec[],
  { light = "#ffdba6", high = 0.02, spill = 0.5 } = {},
) {
  const line = lamp(light, 1);
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    faces(
      m,
      [a, b, [b[0], b[1] + high, b[2]], [a[0], a[1] + high, a[2]]],
      line,
    );
    if (!spill) continue;
    const long = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const [nx, nz] = [(a[2] - b[2]) / long, (b[0] - a[0]) / long];
    const y = Math.min(a[1], b[1]) - 0.06;
    const out = (q: Vec): Vec => [q[0] + nx * spill, y, q[2] + nz * spill];
    veil(
      m,
      [[a[0], y, a[2]], out(a), out(b), [b[0], y, b[2]]],
      [
        [-long / 2, 0],
        [-long / 2, spill],
        [long / 2, spill],
        [long / 2, 0],
      ],
      [long / 2, spill, 1, 0.5],
      light,
      SOFT.wash,
    );
  }
}
