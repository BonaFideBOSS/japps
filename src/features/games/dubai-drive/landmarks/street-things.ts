// Things on the pavement: benches, bins, bollards, racks, cabinets, cameras.

import * as THREE from "three";
import {
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  stone,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { pool, shade, square } from "./street-core";
import {
  BLACK,
  block,
  faces,
  frontOf,
  lathe,
  near,
  post,
  rod,
  STEEL,
  TEAK,
} from "./street-shapes";

export interface BenchLook {
  /**
   * `stone`: a block, lit below if `glow`; `slats`: timber on steel feet, with a
   * back if `back`; `plinth`: slats on a stone foot; `ledge`: slab on two feet.
   */
  kind?: "stone" | "slats" | "plinth" | "ledge";
  long?: number;
  deep?: number;
  high?: number;
  color?: string;
  foot?: string;
  back?: boolean;
  /** Colour of a line of light under the seat. */
  glow?: string;
}

/** A bench that looks to +z. For the orange one of Marina Walk see its kit. */
export function bench(m: Model, at: Vec, turn = 0, look: BenchLook = {}) {
  const { kind = "slats", long = 1.8, deep = 0.45, high = 0.45 } = look;
  const wood = kind === "slats" || kind === "plinth";
  const { color = wood ? TEAK : "#b9b2a5", foot = wood ? BLACK : color } = look;
  m.at(...at, turn, () => {
    const under = kind === "slats" ? metal(foot, 0.06) : stone(foot, 0.15);
    if (kind === "stone")
      block(
        m,
        [0, look.glow ? 0.09 : 0, 0],
        [long, high - (look.glow ? 0.09 : 0), deep],
        under,
        { r: 0.012 },
      );
    else if (kind === "ledge") {
      block(m, [0, high - 0.12, 0], [long, 0.12, deep], under, { r: 0.01 });
      for (const s of [-1, 1])
        block(
          m,
          [s * long * 0.34, 0, 0],
          [0.22, high - 0.12, deep * 0.8],
          under,
        );
    } else {
      block(
        m,
        [0, high - 0.045, 0],
        [long, 0.045, deep],
        louvres(color, 6, 0.09),
      );
      if (kind === "plinth")
        block(m, [0, 0, 0], [long - 0.12, high - 0.06, deep - 0.1], under);
      else
        for (const s of [-1, 1]) {
          const x = s * (long / 2 - 0.22);
          for (const z of [-deep / 2 + 0.04, deep / 2 - 0.04])
            post(m, [x, 0, z], 0.05, high - 0.09, under, 0.03);
          block(m, [x, high - 0.09, 0], [0.05, 0.045, deep - 0.05], under);
        }
    }
    if (look.back) {
      const z = -deep / 2 + 0.01;
      faces(
        m,
        [
          [-long / 2, high + 0.12, z],
          [long / 2, high + 0.12, z],
          [long / 2, high + 0.42, z - 0.08],
          [-long / 2, high + 0.42, z - 0.08],
        ],
        louvres(color, 6, 0.1),
      );
      for (const s of [-1, 1])
        rod(
          m,
          [
            [s * (long / 2 - 0.22), high - 0.06, z],
            [s * (long / 2 - 0.22), high + 0.44, z - 0.1],
          ],
          0.02,
          under,
          4,
        );
    }
    if (look.glow) {
      if (kind === "stone")
        block(
          m,
          [0, 0, 0],
          [long - 0.12, 0.085, deep - 0.12],
          lamp(look.glow, 0.9),
        );
      else
        faces(
          m,
          frontOf(long - 0.1, high - 0.075, 0.025, deep / 2 - 0.02),
          lamp(look.glow, 0.9),
        );
    }
    shade(m, [0, 0, 0], long, deep, 0, { dark: 0.5 });
  });
}

/** A bench round a tree or a mast: `r` is its inner radius. */
export function ringBench(
  m: Model,
  [x, y, z]: Vec,
  r: number,
  {
    deep = 0.45,
    high = 0.45,
    color = TEAK,
    foot = "#b9b2a5",
    wood = true,
    from = 0,
    to = 1,
  } = {},
) {
  const n = Math.max(Math.round(20 * (to - from)), 3);
  const p = (i: number, q: number, h: number): Vec => {
    const a = (from + ((to - from) * i) / n) * Math.PI * 2;
    return [x + Math.sin(a) * q, y + h, z + Math.cos(a) * q];
  };
  const seat: Vec[] = [];
  const side: Vec[] = [];
  const low: Vec[] = [];
  const thick = 0.06;
  for (let i = 0; i < n; i++) {
    seat.push(
      p(i, r + deep, high),
      p(i + 1, r + deep, high),
      p(i + 1, r, high),
      p(i, r, high),
    );
    side.push(
      p(i, r + deep, high - thick),
      p(i + 1, r + deep, high - thick),
      p(i + 1, r + deep, high),
      p(i, r + deep, high),
    );
    side.push(
      p(i + 1, r, high - thick),
      p(i, r, high - thick),
      p(i, r, high),
      p(i + 1, r, high),
    );
    low.push(
      p(i, r + deep - 0.07, 0),
      p(i + 1, r + deep - 0.07, 0),
      p(i + 1, r + deep - 0.07, high),
      p(i, r + deep - 0.07, high),
    );
  }
  faces(m, seat, wood ? louvres(color, 0.1, 6) : stone(color, 0.15));
  faces(m, side, wood ? paint(color, 0.1) : stone(color, 0.15));
  faces(m, low, stone(foot, 0.15));
  if (to - from > 0.99)
    shade(m, [x, y, z], (r + deep) * 2, (r + deep) * 2, 0, {
      round: true,
      dark: 0.45,
    });
}

/** A litter bin; `lid` is the colour of its cover. */
export function bin(
  m: Model,
  at: Vec,
  turn = 0,
  {
    kind = "box",
    color = "#3f4244",
    lid = "#2a2c2d",
  }: {
    /** `slats`: square with timber laths; `box`: steel with a slot; `round`: drum; `wheels`: rolled out by hand. */
    kind?: "slats" | "box" | "round" | "wheels";
    color?: string;
    lid?: string;
  } = {},
) {
  const top = paint(lid, 0.08);
  m.at(...at, turn, () => {
    if (kind === "round") {
      lathe(
        m,
        [0, 0, 0],
        [0.2, 0.02, 0.23, 0.06, 0.23, 0.86],
        paint(color, 0.08),
        12,
      );
      lathe(m, [0, 0, 0], [0.2, 0.86, 0.2, 0.97], paint("#141516"), 12);
      lathe(
        m,
        [0, 0, 0],
        [0.245, 0.96, 0.245, 1.03, 0.14, 1.1, 0, 1.11],
        top,
        12,
      );
      shade(m, [0, 0, 0], 0.46, 0.46, 0, { round: true });
      return;
    }
    if (kind === "wheels") {
      const f = paint(color, 0.08);
      block(m, [0, 0.08, 0], [0.5, 0.9, 0.52], f, { r: 0.02 });
      block(m, [0, 0.98, 0.02], [0.56, 0.06, 0.6], top, {
        r: 0.02,
        tilt: 0.05,
      });
      for (const s of [-1, 1])
        m.add(
          new THREE.CylinderGeometry(0.1, 0.1, 0.05, 9)
            .rotateZ(Math.PI / 2)
            .translate(s * 0.28, 0.1, -0.24),
          paint("#1a1b1c"),
        );
      rod(m, [-0.24, 0.98, -0.32, 0.24, 0.98, -0.32], 0.016, f, 4);
      shade(m, [0, 0, 0], 0.5, 0.54);
      return;
    }
    const slats = kind === "slats";
    const w = slats ? 0.62 : 0.55;
    block(m, [0, 0.04, 0], [w - 0.05, 0.84, w - 0.05], paint("#1c1d1e"));
    if (slats) {
      // Upright laths with dark gaps between them.
      const lath = paint(color, 0.12);
      const list: Vec[] = [];
      for (let k = 0; k < 4; k++)
        for (let i = 0; i < 6; i++) {
          const x = ((i + 0.5) / 6 - 0.5) * w;
          const face = frontOf(w / 6 - 0.028, 0.05, 0.83, w / 2, x);
          const [c, s] = [
            Math.cos((k * Math.PI) / 2),
            Math.sin((k * Math.PI) / 2),
          ];
          list.push(
            ...face.map(([a, b, q]): Vec => [a * c + q * s, b, q * c - a * s]),
          );
        }
      faces(m, list, lath);
    } else block(m, [0, 0.05, 0], [w, 0.7, w], paint(color, 0.1), { r: 0.006 });
    block(m, [0, 0.88, 0], [w + 0.03, 0.06, w + 0.03], top, { r: 0.015 });
    if (!slats)
      for (const [a, b] of square(w / 2 - 0.03, w / 2 - 0.03))
        post(m, [a, 0.74, b], 0.045, 0.15, top);
    shade(m, [0, 0, 0], w, w);
  });
}

export interface BollardLook {
  /** `steel`, `stone` and `iron` stand still; `lamp` shines from its head. */
  kind?: "steel" | "stone" | "iron" | "lamp" | "ball" | "marker";
  high?: number;
  r?: number;
  color?: string;
  /** Colour of a ring near the top. */
  ring?: string;
  light?: string;
}

export function bollard(m: Model, at: Vec, look: BollardLook = {}) {
  const { kind = "steel" } = look;
  const [h, r, hex] = {
    steel: [1, 0.11, "#b4b7b8"] as const,
    stone: [0.6, 0.16, "#c2bbad"] as const,
    iron: [0.9, 0.075, BLACK] as const,
    lamp: [0.9, 0.08, "#8f9496"] as const,
    ball: [0.5, 0.25, "#c2bbad"] as const,
    marker: [0.8, 0.045, "#eceae5"] as const,
  }[kind];
  const { high = h, r: wide = r, color = hex } = look;
  const f =
    kind === "steel" || kind === "lamp"
      ? metal(color, 0.1)
      : kind === "stone" || kind === "ball"
        ? stone(color, 0.15)
        : paint(color, 0.1);
  m.at(...at, 0, () => {
    if (kind === "ball")
      lathe(
        m,
        [0, 0, 0],
        [
          [wide * 0.5, 0],
          [wide * 0.95, high * 0.28],
          [wide, high * 0.5],
          [wide * 0.8, high * 0.82],
          [0, high],
        ],
        f,
        12,
        true,
      );
    else if (kind === "iron")
      lathe(
        m,
        [0, 0, 0],
        [
          [wide * 1.7, 0],
          [wide * 1.5, 0.1],
          [wide, 0.16],
          [wide * 0.8, high - 0.2],
          [wide * 1.25, high - 0.16],
          [wide * 1.1, high - 0.05],
          [0, high],
        ],
        f,
        8,
      );
    else if (kind === "lamp") {
      const glass = look.light ?? "#fff0d2";
      lathe(m, [0, 0, 0], [wide, 0, wide, high - 0.16], f, 10);
      lathe(
        m,
        [0, 0, 0],
        [wide * 0.86, high - 0.16, wide * 0.86, high - 0.05],
        lamp(glass, 1),
        10,
      );
      lathe(
        m,
        [0, 0, 0],
        [
          [wide * 1.04, high - 0.05],
          [wide * 1.04, high - 0.012],
          [0, high],
        ],
        f,
        10,
      );
      pool(m, [0, 0, 0], 6, glass, 0.35);
    } else
      lathe(
        m,
        [0, 0, 0],
        [wide, 0, wide, high - 0.02, wide - 0.02, high, 0, high],
        f,
        12,
      );
    if (look.ring)
      lathe(
        m,
        [0, 0, 0],
        [wide + 0.014, high * 0.78, wide + 0.014, high * 0.88],
        paint(look.ring, 0.3),
        kind === "lamp" ? 10 : 12,
      );
    shade(m, [0, 0, 0], wide * 2, wide * 2, 0, { round: true, rim: 0.12 });
  });
}

/** Steel hoops for bicycles in a row along x. */
export function bikeRack(
  m: Model,
  at: Vec,
  turn = 0,
  { count = 5, gap = 0.8, color = STEEL } = {},
) {
  const f = metal(color, 0.08);
  m.at(...at, turn, () => {
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * gap;
      rod(
        m,
        [
          [x, 0, -0.36],
          [x, 0.66, -0.36],
          [x, 0.8, -0.24],
          [x, 0.8, 0.24],
          [x, 0.66, 0.36],
          [x, 0, 0.36],
        ],
        0.024,
        f,
        5,
      );
      shade(m, [x, 0, 0], 0.05, 0.75, 0, { dark: 0.3, rim: 0.1 });
    }
  });
}

/** Rail with locks for rented scooters, `count` places along x. */
export function scooterDock(
  m: Model,
  at: Vec,
  turn = 0,
  { count = 5, color = "#1fa38b" } = {},
) {
  const long = count * 0.42;
  m.at(...at, turn, () => {
    block(m, [0, 0, 0], [long + 0.2, 0.05, 0.36], paint("#55595c"), {
      r: 0.01,
    });
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * 0.42;
      block(m, [x, 0.05, -0.04], [0.07, 0.42, 0.1], paint("#3a3d40", 0.08), {
        r: 0.01,
      });
      faces(m, frontOf(0.045, 0.32, 0.1, 0.024, x), paint(color, 0.4));
    }
    shade(m, [0, 0, 0], long + 0.2, 0.36);
  });
}

/** Hydrant with its two mouths, 0.85 m high. */
export function hydrant(m: Model, at: Vec, turn = 0, color = "#c4221c") {
  const f = paint(color, 0.12);
  m.at(...at, turn, () => {
    lathe(
      m,
      [0, 0, 0],
      [
        0.15, 0, 0.15, 0.06, 0.1, 0.08, 0.1, 0.62, 0.13, 0.64, 0.12, 0.76, 0,
        0.85,
      ],
      f,
      10,
    );
    rod(m, [-0.21, 0.5, 0, 0.21, 0.5, 0], 0.055, f, 6);
    rod(m, [0, 0.5, 0, 0, 0.5, 0.2], 0.07, f, 6);
    shade(m, [0, 0, 0], 0.3, 0.3, 0, { round: true });
  });
}

/** Steel cabinet for cables on its plinth: doors, handles and vents in front. */
export function cabinet(
  m: Model,
  at: Vec,
  turn = 0,
  {
    size = [1.2, 1.3, 0.45] as Vec,
    color = "#b9b9ae",
    doors = 2,
    vents = true,
  } = {},
) {
  const [w, h, d] = size;
  m.at(...at, turn, () => {
    block(m, [0, 0, 0], [w + 0.08, 0.12, d + 0.08], stone("#a7a39a", 0.05));
    block(m, [0, 0.12, 0], [w, h - 0.12, d], paint(color, 0.08), { r: 0.012 });
    block(m, [0, h, 0], [w + 0.06, 0.035, d + 0.06], paint(color, 0.08));
    near(m, () => {
      const z = d / 2 + 0.013;
      const dark = paint("#34373a");
      for (let i = 0; i <= doors; i++)
        faces(
          m,
          frontOf(0.012, 0.17, h - 0.24, z, (i / doors - 0.5) * (w - 0.08)),
          dark,
        );
      for (let i = 0; i < doors; i++) {
        const x = ((i + 0.5) / doors - 0.5) * (w - 0.08);
        faces(
          m,
          frontOf(0.03, h * 0.5, 0.14, z + 0.012, x + (w / doors) * 0.36),
          dark,
        );
        if (vents)
          faces(
            m,
            frontOf((w / doors) * 0.55, h * 0.76, h * 0.13, z, x),
            louvres(color, 2, 0.03),
          );
      }
    });
    shade(m, [0, 0, 0], w + 0.08, d + 0.08);
  });
}

/** Box of slats round machines or an air shaft. */
export function vent(
  m: Model,
  at: Vec,
  turn = 0,
  { size = [1.4, 1, 1] as Vec, color = "#8d9092", slat = 0.09 } = {},
) {
  const [w, h, d] = size;
  m.at(...at, turn, () => {
    block(m, [0, 0, 0], [w + 0.1, 0.1, d + 0.1], stone("#a7a39a", 0.05));
    block(m, [0, 0.1, 0], [w, h - 0.14, d], louvres(color, 3, slat));
    block(m, [0, h - 0.04, 0], [w + 0.04, 0.05, d + 0.04], paint(color, 0.08));
    shade(m, [0, 0, 0], w + 0.1, d + 0.1);
  });
}

/** Post with cameras under small domes, on arms along x. */
export function cameraPost(
  m: Model,
  at: Vec,
  turn = 0,
  { high = 4.5, cams = 2, color = "#b9bcbd", square: angular = false } = {},
) {
  const f = metal(color, 0.08);
  m.at(...at, turn, () => {
    if (angular) post(m, [0, 0, 0], 0.11, high, f);
    else rod(m, [0, 0, 0, 0, high, 0], 0.062, f, 7, 0.05);
    block(m, [0, 0, 0], [0.26, 0.02, 0.26], f);
    block(m, [0, 1, 0.09], [0.16, 0.26, 0.09], f, { r: 0.008 });
    for (let i = 0; i < cams; i++) {
      const s = i % 2 ? -1 : 1;
      const y = high - 0.22 - Math.floor(i / 2) * 0.45;
      rod(
        m,
        [0, y, 0, s * 0.34, y + 0.1, 0.02, s * 0.42, y, 0.02],
        0.017,
        f,
        4,
      );
      lathe(
        m,
        [s * 0.42, y - 0.17, 0.02],
        [
          [0.03, 0.17],
          [0.08, 0.15],
          [0.08, 0.07],
        ].reverse() as Point[],
        paint("#eceae6", 0.1),
        8,
      );
      lathe(
        m,
        [s * 0.42, y - 0.17, 0.02],
        [0, -0.005, 0.05, 0.02, 0.07, 0.07],
        paint("#15171a"),
        8,
        true,
      );
    }
    shade(m, [0, 0, 0], 0.24, 0.24);
  });
}
