// Pots, tubs and long planters, and the plants that grow in them.

import * as THREE from "three";
import {
  type Finish,
  leaf,
  type Model,
  metal,
  paint,
  paved,
  stone,
  type Vec,
  weave,
} from "./coat";
import { blend, shaded, upperSide } from "./garden-sprays";
import { grassTuft } from "./garden-trees";
import {
  blob,
  blossoms,
  bristle,
  clothe,
  dim,
  drawn,
  feathers,
  GREENS,
  type Green,
  type Greens,
  heart,
  hueOf,
  PETALS,
  type Petal,
  round5,
  sprout,
  straps,
  TURN,
  v3,
} from "./green-leaves";
import type { Point } from "./kit";
import { shade } from "./street-core";
import { curve, dice, faces, lathe, near, rod } from "./street-shapes";

const POTS = {
  /** Profiles as shares of half the width and of the height; the last is the lip. */
  round: [
    [0.72, 0],
    [1, 1],
  ],
  drum: [
    [1, 0],
    [1, 1],
  ],
  bowl: [
    [0.45, 0],
    [0.8, 0.22],
    [0.97, 0.62],
    [1, 1],
  ],
  jar: [
    [0.55, 0],
    [0.9, 0.3],
    [1, 0.52],
    [0.86, 0.78],
    [0.56, 0.9],
    [0.64, 1],
  ],
  egg: [
    [0.62, 0],
    [0.95, 0.35],
    [1, 0.62],
    [0.88, 1],
  ],
} satisfies Record<string, Point[]>;

export interface PotLook {
  /** `cube` and `tall` are square, the rest turned; a jar has a narrow neck. */
  shape?: keyof typeof POTS | "cube" | "tall";
  wide?: number;
  high?: number;
  color?: string;
  made?: "stone" | "paint" | "clay" | "metal" | "weave";
  /** Pebbles instead of soil. */
  pebbles?: string;
}

export const madeOf = (made: PotLook["made"], color: string): Finish =>
  made === "metal"
    ? metal(color, 0.08)
    : made === "weave"
      ? weave(color, "#2e2822", 0.05, 0.15)
      : made === "clay"
        ? stone(color, 0.35)
        : made === "stone"
          ? stone(color, 0.18)
          : paint(color, 0.13);

export const earth = (pebbles?: string) =>
  pebbles ? stone(pebbles, 0.9) : paved("#4a3b2c", 0.08, 0.02, 0.4);

/** An empty pot; returns the height of the soil in it and its half width. */
export function pot(m: Model, at: Vec, look: PotLook = {}, turn = 0): Point {
  const {
    shape = "round",
    wide = 0.5,
    high = 0.5,
    color = "#d9d4c8",
    made = "stone",
  } = look;
  const f = madeOf(made, color);
  const w = wide / 2;
  const lip = Math.min(0.045, w * 0.16);
  const soil = high - Math.min(0.06, high * 0.15);
  let inner = w - lip;
  m.at(...at, turn, () => {
    if (shape === "cube" || shape === "tall") {
      const foot = shape === "tall" ? 0.72 : 0.96;
      inner = tub(m, [wide, high, wide], f, earth(look.pebbles), foot);
    } else {
      const line = POTS[shape].map(([r, y]): Point => [r * w, y * high]);
      const top = line[line.length - 1][0];
      inner = top - lip;
      const soft = shape === "round" || shape === "drum";
      const sides = wide > 0.9 ? 18 : wide > 0.3 ? 14 : 10;
      lathe(m, [0, 0, 0], line, f, sides, !soft);
      lathe(m, [0, 0, 0], [top, high, inner, high], f, sides);
      // The inside is one hollow: a wall of its own would hardly be seen.
      lathe(
        m,
        [0, 0, 0],
        [inner, high, inner * 0.93, soil, 0, soil + 0.01],
        earth(look.pebbles),
        sides,
      );
    }
    const base =
      shape === "cube"
        ? wide
        : shape === "tall"
          ? wide * 0.72
          : POTS[shape][0][0] * wide;
    shade(m, [0, 0, 0], base, base, 0, {
      round: !(shape === "cube" || shape === "tall"),
      dark: 0.55,
      rim: 0.12 + wide * 0.08,
    });
  });
  return [soil, inner];
}

/** An open box: outside, rim, and soil a little below it. Returns its half width inside. */
export function tub(
  m: Model,
  [w, h, d]: Vec,
  f: Finish,
  ground: Finish,
  foot = 1,
  y = 0,
) {
  const lip = Math.min(0.05, w * 0.09, d * 0.09);
  const ring = (a: number, b: number, v: number): Vec[] => [
    [-a, v, b],
    [a, v, b],
    [a, v, -b],
    [-a, v, -b],
  ];
  const between = (low: Vec[], up: Vec[]) =>
    low.flatMap((p, i): Vec[] => [p, low[(i + 1) % 4], up[(i + 1) % 4], up[i]]);
  const [a, b] = [w / 2, d / 2];
  const top = ring(a, b, y + h);
  const edge = ring(a - lip, b - lip, y + h);
  const deep = ring(a - lip, b - lip, y + h - 0.06);
  faces(
    m,
    [...between(ring(a * foot, b * foot, y), top), ...between(top, edge)],
    f,
  );
  faces(m, between(edge, deep), f);
  faces(m, deep, ground);
  return Math.min(a, b) - lip;
}

interface Plot {
  /** Half width the plant may take, its height, and its seed. */
  r: number;
  h: number;
  seed: number;
  greens: Greens;
  petals: string[];
}

type Grow = (m: Model, at: Vec, plot: Plot) => void;

/** Height of each plant over the soil where nothing else is said, against its width. */
export const TALL = {
  ball: 0.92,
  cone: 1.9,
  bush: 0.95,
  grass: 1.2,
  flax: 1.25,
  snake: 1.5,
  agave: 0.62,
  areca: 2,
  paradise: 1.9,
  flowers: 0.55,
  bougainvillea: 0.9,
  trailing: 0.35,
  lollipop: 2.4,
  cypress: 3.4,
  cactus: 1.9,
  succulent: 0.4,
};

export type Potted = keyof typeof TALL;

export const PLOTS: Record<Potted, Grow> = {
  ball(m, [x, y, z], { r, seed, greens }) {
    blob(
      m,
      [x, y + r * 0.86, z],
      [r * 0.84, r * 0.84, r * 0.84],
      leaf(dim(greens[2], 0.75)),
      5,
      0.02,
    );
    const k = round5(r);
    sprout(
      m,
      drawn(`ball ${k} ${greens[2]}`, seed % 3, (s, next) =>
        clothe(s, next, [0, 0, 0], [k, k, k], {
          size: 0.14 + k * 0.22,
          greens,
        }),
      ),
      [x, y + r * 0.86, z],
      seed,
      [r / k, r / k, r / k],
      hueOf(seed),
    );
  },
  cone(m, at, { r, h, seed, greens }) {
    lathe(
      m,
      at,
      [
        [r * 0.8, 0.02],
        [r * 0.86, h * 0.08],
        [r * 0.42, h * 0.55],
        [0.02, h * 0.98],
      ],
      leaf(greens[2]),
      9,
      true,
    );
    const shape = drawn(`cone ${greens[2]}`, seed % 3, (s, next) => {
      const n = 74;
      for (let i = 0; i < n; i++) {
        const t = 1 - Math.sqrt((i + 0.5) / n);
        const a = i * 2.39996;
        const out = new THREE.Vector3(
          Math.cos(a),
          0.42,
          Math.sin(a),
        ).normalize();
        const q = 0.5 * (1 - t) ** 0.9;
        s.shingle(
          [Math.cos(a) * q, 0.06 + t * 1.8, Math.sin(a) * q],
          out,
          0.3,
          "dense",
          shaded(blend(greens[0], greens[1], next()), 0.6 + 0.45 * t),
          next,
        );
      }
    });
    sprout(m, shape, at, seed, [r / 0.5, h / 1.9, r / 0.5], hueOf(seed));
  },
  bush(m, [x, y, z], { r, h, seed, greens }) {
    heart(m, [x, y, z], r, h, greens[2], seed);
    near(m, () => {
      for (let i = 0; i < 5; i++) {
        const a = seed + i * 1.26;
        rod(
          m,
          [
            [x + Math.cos(a) * 0.02, y, z + Math.sin(a) * 0.02],
            [x + Math.cos(a) * r * 0.5, y + h * 0.6, z + Math.sin(a) * r * 0.5],
          ],
          0.008,
          paint("#5d4a36"),
          3,
          0.004,
        );
      }
    });
    const shape = drawn(`bush ${greens[2]}`, seed % 4, (s, next) => {
      bristle(s, next, [0, 0.42, 0], [0.44, 0.56], 46, {
        greens,
        size: 0.34,
        sprig: "oval",
      });
      bristle(s, next, [0, 0.4, 0], [0.5, 0.62], 14, {
        greens,
        size: 0.3,
        sprig: "paired",
        rise: 0.8,
      });
    });
    sprout(m, shape, [x, y, z], seed, [r * 2, h, r * 2], hueOf(seed));
  },
  grass(m, at, { r, h, seed, greens }) {
    const old = greens === GREENS.straw ? 0.9 : 0.25;
    lathe(
      m,
      at,
      [r * 0.16, 0, r * 0.28, h * 0.5, 0, h * 0.7],
      leaf(dim(greens[2], 0.8)),
      6,
      true,
    );
    sprout(
      m,
      grassTuft(46, old)(),
      at,
      seed,
      [r / 0.36, h / 0.72, r / 0.36],
      hueOf(seed),
    );
    sprout(
      m,
      drawn("blades", 1, (s) => {
        for (let i = 0; i < 4; i++) {
          const side = new THREE.Vector3(
            Math.cos(i * 0.785),
            0,
            Math.sin(i * 0.785),
          );
          s.card(
            new THREE.Vector3(0, -0.02, 0),
            new THREE.Vector3(0, 1, 0),
            side,
            0.34,
            0.6,
            "blades",
            blend(greens[0], greens[1], 0.4),
            new THREE.Vector3(0, 1, 0),
            0.9,
            0.42,
          );
        }
      }),
      at,
      seed * 2,
      [r / 0.36, h / 0.72, r / 0.36],
      hueOf(seed),
    );
  },
  flax(m, at, { r, h, seed, greens }) {
    heart(m, at, r * 0.7, h * 0.8, greens[2], seed);
    sprout(
      m,
      drawn(`flax ${greens[2]}`, seed % 3, (s, next) =>
        straps(s, next, 34, [1.05, 0.06], [1.5, 0.55], greens),
      ),
      at,
      seed,
      [r * 2, h, r * 2],
      hueOf(seed),
    );
  },
  snake(m, at, { r, h, seed }) {
    const greens: Greens = [[0.1, 0.16, 0.07], [0.3, 0.36, 0.14], "#4b5d33"];
    heart(m, at, r * 0.8, h * 0.8, greens[2], seed);
    sprout(
      m,
      drawn("snake", seed % 3, (s, next) =>
        straps(s, next, 26, [1, 0.095], [1.55, 1.12], greens, {
          foot: 0.2,
          sag: 0.02,
        }),
      ),
      at,
      seed,
      [r * 2, h, r * 2],
      hueOf(seed),
    );
  },
  agave(m, at, { r, h, seed, greens }) {
    lathe(
      m,
      at,
      [r * 0.4, 0, r * 0.6, h * 0.4, 0, h * 0.7],
      leaf("#5d6b52"),
      7,
      true,
    );
    const own: Greens =
      greens === GREENS.box
        ? [[0.13, 0.18, 0.12], [0.3, 0.36, 0.26], "#5d6b52"]
        : greens;
    sprout(
      m,
      drawn(`agave ${own[2]}`, seed % 2, (s, next) => {
        const n = 28;
        for (let i = 0; i < n; i++) {
          const t = i / (n - 1);
          const [a, rise] = [i * 2.39996, 1.42 - 1.25 * t];
          const way = new THREE.Vector3(
            Math.cos(a) * Math.cos(rise),
            Math.sin(rise),
            Math.sin(a) * Math.cos(rise),
          );
          s.leaf(
            way.clone().multiplyScalar(0.03).setY(0.04),
            way,
            upperSide(way),
            0.4 + 0.16 * t,
            0.1,
            shaded(blend(own[0], own[1], next()), 0.8 + 0.3 * next()),
            0.1,
          );
        }
      }),
      at,
      seed,
      [r * 2, h / 0.55, r * 2],
      hueOf(seed),
    );
  },
  areca(m, at, { r, h, seed, greens }) {
    const [x, y, z] = at;
    near(m, () => {
      for (let i = 0; i < 4; i++) {
        const a = seed + i * 1.7;
        rod(
          m,
          [
            [x + Math.cos(a) * 0.04, y, z + Math.sin(a) * 0.04],
            [
              x + Math.cos(a) * r * 0.22,
              y + h * 0.42,
              z + Math.sin(a) * r * 0.22,
            ],
          ],
          0.014,
          paint("#8d8a4a"),
          3,
          0.009,
        );
      }
    });
    blob(
      m,
      [x, y + h * 0.62, z],
      [r * 0.3, h * 0.2, r * 0.3],
      leaf(dim(greens[2], 0.7)),
      seed,
      0.25,
    );
    sprout(
      m,
      drawn(`areca ${greens[2]}`, seed % 3, (s, next) => {
        feathers(s, next, 9, 1.15, 0.17, greens, [1.5, 0.95], 0.5, 0.36);
        feathers(s, next, 5, 0.95, 0.15, greens, [1.35, 0.8], 0.2, 0.32);
      }),
      at,
      seed,
      [r * 1.25, h / 1.75, r * 1.25],
      hueOf(seed),
    );
  },
  paradise(m, at, { r, h, seed, greens }) {
    heart(
      m,
      [at[0], at[1] + h * 0.3, at[2]],
      r * 0.7,
      h * 0.6,
      greens[2],
      seed,
    );
    sprout(
      m,
      drawn(`paradise ${greens[2]}`, seed % 3, (s, next) =>
        straps(s, next, 19, [1.7, 0.29], [1.5, 0.8], greens, {
          foot: 0.07,
          sag: 0.4,
          stalk: 0.55,
        }),
      ),
      at,
      seed,
      [r * 1.35, h / 1.65, r * 1.35],
      hueOf(seed),
    );
  },
  flowers(m, [x, y, z], { r, h, seed, greens, petals }) {
    heart(m, [x, y, z], r, h * 0.8, greens[2], seed);
    sprout(
      m,
      drawn(`flowers ${petals} ${greens[2]}`, seed % 4, (s, next) => {
        bristle(s, next, [0, 0.2, 0], [0.46, 0.6], 34, {
          greens,
          sprig: "oval",
          size: 0.32,
          rise: 0.25,
        });
        blossoms(s, next, [0, 0.26, 0], [0.48, 0.66], 40, petals, 0.15, 0.05);
      }),
      [x, y, z],
      seed,
      [r * 2, h, r * 2],
    );
  },
  bougainvillea(m, [x, y, z], { r, h, seed, petals }) {
    heart(m, [x, y, z], r * 1.2, h * 1.1, "#7d3a52", seed);
    sprout(
      m,
      drawn(`bougainvillea ${petals}`, seed % 4, (s, next) => {
        bristle(s, next, [0, 0.4, 0], [0.44, 0.52], 26, {
          greens: GREENS.ficus as Greens,
          sprig: "oval",
          size: 0.32,
        });
        blossoms(s, next, [0, 0.45, 0], [0.47, 0.54], 84, petals, 0.21, -0.75);
        // Long shoots reach out of it, in flower to their tips.
        for (let i = 0; i < 7; i++) {
          const a = i * 0.9 + next();
          const way = new THREE.Vector3(
            Math.cos(a),
            0.75 + 0.5 * next(),
            Math.sin(a),
          ).normalize();
          for (let k = 0; k < 4; k++)
            blossoms(
              s,
              next,
              v3([0, 0.5, 0])
                .addScaledVector(way, 0.42 + k * 0.09)
                .toArray() as Vec,
              [0.03, 0.03],
              1,
              petals,
              0.17 - k * 0.02,
            );
        }
      }),
      [x, y, z],
      seed,
      [r * 2, h, r * 2],
    );
  },
  trailing(m, at, { r, seed, greens, petals }) {
    sprout(
      m,
      drawn(`trailing ${greens[2]} ${petals}`, seed % 3, (s, next) => {
        bristle(s, next, [0, 0.02, 0], [0.5, 0.26], 26, {
          greens,
          sprig: "heart",
          size: 0.27,
          rise: 0.2,
        });
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * TURN + next() * 0.3;
          const out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
          const side = new THREE.Vector3(-out.z, 0, out.x);
          const parts = 1 + Math.round(next() * 1.6);
          for (let k = 0; k < parts; k++)
            s.card(
              new THREE.Vector3(
                out.x * (0.54 + 0.02 * k),
                0.05 - k * 0.2,
                out.z * (0.54 + 0.02 * k),
              ),
              new THREE.Vector3(out.x * 0.14, -1, out.z * 0.14).normalize(),
              side,
              0.15,
              0.3,
              k + 1 < parts || i % 2 ? "heart" : "round",
              shaded(blend(greens[0], greens[1], next()), 0.9 + 0.2 * next()),
              out,
              0.6,
              1,
            );
        }
        if (petals.length)
          blossoms(s, next, [0, 0, 0], [0.56, 0.24], 26, petals, 0.12, -0.6);
      }),
      at,
      seed,
      [r * 2, 1, r * 2],
      hueOf(seed),
    );
  },
  lollipop(m, [x, y, z], { r, h, seed, greens, petals }) {
    rod(
      m,
      curve(
        [
          [x, y - 0.03, z],
          [x + 0.02, y + (h - r * 2) * 0.5, z - 0.01],
          [x, y + h - r * 1.4, z],
        ],
        1,
      ),
      0.03,
      stone("#7b6a55", 0.4),
      5,
      0.022,
    );
    PLOTS.ball(m, [x, y + h - r * 1.86, z], {
      r,
      h: r * 2,
      seed,
      greens,
      petals,
    });
  },
  cypress(m, at, { r, h, seed }) {
    const greens = GREENS.dark as Greens;
    lathe(
      m,
      at,
      [
        [r * 0.4, 0.05],
        [r * 0.8, h * 0.2],
        [r * 0.75, h * 0.5],
        [r * 0.4, h * 0.82],
        [0, h * 0.98],
      ],
      leaf(greens[2]),
      8,
      true,
    );
    sprout(
      m,
      drawn("cypress", seed % 3, (s, next) => {
        const n = 80;
        for (let i = 0; i < n; i++) {
          const t = (i + 0.5) / n;
          const a = i * 2.39996;
          const q = 0.5 * Math.sin(Math.min(0.55 + t * 2.4, 3.05)) ** 0.7;
          const up = new THREE.Vector3(
            Math.cos(a) * 0.18,
            1,
            Math.sin(a) * 0.18,
          ).normalize();
          s.card(
            new THREE.Vector3(
              Math.cos(a) * q * 0.85,
              t * 2.9,
              Math.sin(a) * q * 0.85,
            ),
            up,
            new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)),
            0.15,
            0.42,
            "feather",
            shaded(blend(greens[0], greens[1], next()), 0.8 + 0.4 * next()),
            new THREE.Vector3(Math.cos(a), 0.35, Math.sin(a)).normalize(),
            0.4,
          );
        }
      }),
      at,
      seed,
      [r / 0.5, h / 3.3, r / 0.5],
      hueOf(seed),
    );
  },
  cactus(m, [x, y, z], { r, h, seed }) {
    const f = leaf("#5b7046");
    for (let i = 0; i < 5; i++) {
      const [a, d] = [seed + i * 1.6, i ? r * 0.55 : 0];
      const tall = h * (i ? 0.4 + 0.4 * dice(seed, i) : 1);
      const w = r * (0.19 + 0.06 * dice(seed, i + 9));
      lathe(
        m,
        [x + Math.cos(a) * d, y, z + Math.sin(a) * d],
        [
          [w * 0.85, 0],
          [w, tall * 0.5],
          [w * 0.9, tall * 0.9],
          [0, tall],
        ],
        f,
        7,
        true,
      );
    }
  },
  succulent(m, at, { r, h, seed }) {
    lathe(
      m,
      at,
      [r * 0.7, 0, r * 0.7, h * 0.3, 0, h * 0.55],
      leaf("#5d6b52"),
      7,
      true,
    );
    const greens: Greens = [[0.16, 0.22, 0.13], [0.34, 0.38, 0.24], ""];
    sprout(
      m,
      drawn("succulent", seed % 3, (s, next) => {
        for (let k = 0; k < 4; k++) {
          const [a, d] = [k * 1.7 + 0.4, k ? 0.24 : 0];
          for (let i = 0; i < 11; i++) {
            const [b, rise] = [i * 2.39996, 1.35 - (1.15 * i) / 10];
            const way = new THREE.Vector3(
              Math.cos(b) * Math.cos(rise),
              Math.sin(rise),
              Math.sin(b) * Math.cos(rise),
            );
            s.leaf(
              new THREE.Vector3(Math.cos(a) * d, 0.02, Math.sin(a) * d),
              way,
              upperSide(way),
              0.2 + 0.06 * next(),
              0.075,
              shaded(blend(greens[0], greens[1], next()), 0.8 + 0.3 * next()),
              0,
            );
          }
        }
      }),
      at,
      seed,
      [r * 2, h / 0.3, r * 2],
      hueOf(seed),
    );
  },
};

export interface PlantLook {
  /** Width and height of the plant itself, over the soil. */
  wide?: number;
  high?: number;
  green?: Green;
  /** Colours of its blossoms, by name or as #rrggbb. */
  petals?: string[];
  seed?: number;
}

export const petalsOf = (list: string[] = []) =>
  list.map((c) => PETALS[c as Petal] ?? c);

/** One plant in the ground at `at`, without a pot. */
export function plant(m: Model, at: Vec, kind: Potted, look: PlantLook = {}) {
  const { wide = 0.6, seed = Math.round(dice(at[0], at[2]) * 997) } = look;
  const dark: Potted[] = ["areca", "paradise", "flax", "bush"];
  const green = look.green ?? (dark.includes(kind) ? "ficus" : "box");
  const usual =
    kind === "bougainvillea"
      ? ["magenta", "pink"]
      : kind === "flowers"
        ? ["pink", "white"]
        : [];
  PLOTS[kind](m, at, {
    r: wide / 2,
    h: look.high ?? wide * TALL[kind],
    seed,
    greens: GREENS[green] as Greens,
    petals: petalsOf(look.petals ?? usual),
  });
}

/** How far plants reach beyond their pots, 1 where they do not. */
const BROAD: Partial<Record<Potted, number>> = {
  ball: 1.25,
  bush: 1.8,
  grass: 1.7,
  flax: 1.8,
  agave: 1.6,
  areca: 2.2,
  paradise: 2,
  flowers: 1.35,
  bougainvillea: 1.9,
  trailing: 1.2,
  lollipop: 1.4,
};

/**
 * A pot with a plant. `at` lies on the ground below it. Most plants are wider
 * than their pot; `grows: { wide, high }` sets them exactly.
 */
export function potted(
  m: Model,
  at: Vec,
  look: PotLook & { plant?: Potted; under?: Potted } & {
    grows?: PlantLook;
  } = {},
  turn = 0,
) {
  const { plant: kind = "ball", grows = {}, under } = look;
  const [soil, r] = pot(m, at, look, turn);
  const seed = grows.seed ?? Math.round(dice(at[0], at[2]) * 997);
  const broad = BROAD[kind] ?? 1;
  plant(m, [at[0], at[1] + soil - 0.02, at[2]], kind, {
    wide: r * 2 * broad,
    ...grows,
    seed,
  });
  // A second kind covers the soil or hangs over the rim.
  if (under)
    plant(m, [at[0], at[1] + soil, at[2]], under, {
      wide: r * 2.05,
      seed: seed + 5,
      petals: grows.petals,
      green: grows.green,
    });
}
