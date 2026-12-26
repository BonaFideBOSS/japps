// Small trees: olives, frangipani, clouds and balls on stems.
import * as THREE from "three";
import { seeded } from "../leaf-atlas";
import { type Finish, leaf, type Model, stone, type Vec } from "./coat";
import { blend, planted, shaded, type Tint, upperSide } from "./garden-sprays";
import {
  blob,
  bristle,
  dim,
  drawn,
  GREENS,
  type Green,
  type Greens,
  hueOf,
  type Three,
  TREES,
  TURN,
  tint,
  v3,
} from "./green-leaves";
import { PLOTS, petalsOf, plant } from "./green-pots";
import type { Point } from "./kit";
import { type Maker, type Placed, Street, shade } from "./street-core";
import { uplight } from "./street-lights";
import { curve, dice, lathe, near, rod } from "./street-shapes";

interface Tree {
  kind: string;
  shape: () => THREE.BufferGeometry;
  hue: Tint;
}

/** Many trees of one kind are one mesh; three points tell where each stands. */
const woods: Maker<Tree> = (list, reach) => {
  const kinds = new Map<string, Placed<Tree>[]>();
  for (const one of list)
    kinds.set(one.data.kind, [...(kinds.get(one.data.kind) ?? []), one]);
  const group = new THREE.Group();
  for (const some of kinds.values())
    group.add(
      planted(
        some[0].data.shape,
        some.map(({ position: p, data }) => ({
          at: [p[0], p[1], p[2]] as Vec,
          turn: Math.atan2(p[2] - p[5], p[3] - p[0]),
          size: Math.hypot(p[3] - p[0], p[5] - p[2]),
          tall: (p[7] - p[1]) / Math.hypot(p[3] - p[0], p[5] - p[2]),
          hue: data.hue,
        })),
        Math.max(reach, TREES),
        "leaves",
      ),
    );
  return group;
};

export const wood = (
  m: Model,
  kind: string,
  shape: () => THREE.BufferGeometry,
  [x, y, z]: Vec,
  turn: number,
  wide: number,
  tall: number,
  hue: Tint,
) => {
  if (!(m instanceof Street)) return;
  const [c, s] = [Math.cos(turn) * wide, Math.sin(turn) * wide];
  m.own(
    woods,
    [x, y, z, x + c, y, z - s, x, y + tall, z],
    [0, 1, 0, 0, 1, 0, 0, 1, 0],
    { kind, shape, hue },
  );
};

/** Limbs as the tree grew them, each from its fork to its end. */
interface Limb {
  from: Vec;
  to: Vec;
  r: Point;
  thin: boolean;
}

/** An old olive as it stands beside Dubai's terraces, 3.2 m high: short and round. */
function oliveLimbs(seed: number) {
  const next = seeded(seed * 41 + 17);
  const list: Limb[] = [];
  const ends: Vec[] = [];
  const fork: Vec = [
    0.06 * (next() - 0.5),
    0.68 + 0.25 * next(),
    0.08 * (next() - 0.5),
  ];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TURN + next() * 0.8;
    const far = 0.26 + 0.16 * next();
    const mid: Vec = [
      fork[0] + Math.cos(a) * far,
      fork[1] + 0.36 + 0.2 * next(),
      fork[2] + Math.sin(a) * far,
    ];
    list.push({ from: fork, to: mid, r: [0.075, 0.045], thin: false });
    for (let k = 0; k < 2; k++) {
      const b = a + (k ? 0.6 : -0.6) + (next() - 0.5) * 0.4;
      const out = 0.38 + 0.26 * next();
      const to: Vec = [
        mid[0] + Math.cos(b) * out,
        mid[1] + 0.42 + 0.42 * next(),
        mid[2] + Math.sin(b) * out,
      ];
      list.push({ from: mid, to, r: [0.036, 0.014], thin: true });
      ends.push(to);
    }
  }
  return { fork, list, ends };
}

/**
 * Grey fingers that fork in twos and threes, a rosette of leaves on each tip. In
 * winter it is bare: then all its fine twigs show.
 */
function frangipaniLimbs(seed: number, bare: boolean) {
  const next = seeded(seed * 53 + 29);
  const list: Limb[] = [];
  const ends: { at: Vec; way: Three }[] = [];
  const grow = (
    from: Three,
    way: Three,
    l: number,
    r: number,
    left: number,
  ) => {
    const to = from.clone().addScaledVector(way, l);
    // It starts inside the bough it grows from, so that no gap shows at the fork.
    list.push({
      from: from
        .clone()
        .addScaledVector(way, -r * 0.8)
        .toArray() as Vec,
      to: to.toArray() as Vec,
      r: [r, r * 0.84],
      thin: left < 2,
    });
    if (!left) {
      ends.push({ at: to.toArray() as Vec, way });
      return;
    }
    const n = left > 2 ? 3 : 2 + Math.round(next() * 0.8);
    const start = next() * TURN;
    const side = new THREE.Vector3(way.z, way.x, way.y).cross(way).normalize();
    const other = side.clone().cross(way);
    for (let i = 0; i < n; i++) {
      const a = start + ((i + 0.4 * next()) / n) * TURN;
      const spread = 0.62 + 0.25 * next();
      const on = way
        .clone()
        .addScaledVector(side, Math.cos(a) * spread)
        .addScaledVector(other, Math.sin(a) * spread)
        .add(new THREE.Vector3(0, 0.2, 0))
        .normalize();
      grow(to, on, l * (0.62 + 0.26 * next()), r * 0.76, left - 1);
    }
  };
  const lean = new THREE.Vector3(
    (next() - 0.5) * 0.3,
    1,
    (next() - 0.5) * 0.3,
  ).normalize();
  grow(new THREE.Vector3(0, -0.05, 0), lean, 0.8, 0.095, bare ? 4 : 3);
  return { list, ends };
}

export interface TreeLook {
  /** Height over the ground, and width of the crown. */
  high?: number;
  wide?: number;
  green?: Green;
  petals?: string[];
  /** A frangipani without its leaves, as in winter. */
  bare?: boolean;
  /** Lamps at its foot, in this colour. */
  lit?: string;
  seed?: number;
}

const limbsOf = (
  m: Model,
  list: Limb[],
  [x, y, z]: Vec,
  turn: number,
  [w, h]: Point,
  bark: Finish,
) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const p = ([a, b, d]: Vec): Vec => [
    x + (a * c + d * s) * w,
    y + b * h,
    z + (d * c - a * s) * w,
  ];
  for (const { from, to, r, thin } of list) {
    const draw = () =>
      rod(m, [p(from), p(to)], r[0] * w, bark, thin ? 4 : 6, r[1] * w);
    if (thin) near(m, draw);
    else draw();
  }
};

/** Small trees for pots, bowls and beds; `at` is where the trunk leaves the soil. */
const KINDS = {
  olive(m: Model, at: Vec, look: TreeLook = {}) {
    const { high = 3.2, wide = 2.2, green = "olive" } = look;
    const seed = look.seed ?? Math.round(dice(at[0], at[2]) * 997);
    const greens = GREENS[green] as Greens;
    const turn = seed;
    const kind = seed % 3;
    const { fork, list, ends } = oliveLimbs(kind);
    const [w, h] = [wide / 2.2, high / 3.2];
    const bark = stone("#83796b", 0.5);
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const p = ([a, b, d]: Vec): Vec => [
      at[0] + (a * c + d * s) * w,
      at[1] + b * h,
      at[2] + (d * c - a * s) * w,
    ];
    // An old trunk is a twisted bundle: two stems that wind about each other.
    for (const e of [-1, 1])
      rod(
        m,
        [
          p([0.07 * e, -0.08, 0.05]),
          p([0.05 * e, 0.3, -0.05 * e]),
          p([-0.03 * e, 0.65, 0.04 * e]),
          p([fork[0], fork[1] + 0.05, fork[2]]),
        ],
        0.13 * w,
        bark,
        7,
        0.085 * w,
      );
    limbsOf(m, list, at, turn, [w, h], bark);
    const lumps: [Vec, Vec][] = [
      [
        [0, 2.02, 0],
        [0.46, 0.3, 0.46],
      ],
      [
        [0.36, 1.82, 0.2],
        [0.26, 0.2, 0.26],
      ],
      [
        [-0.36, 1.86, -0.26],
        [0.28, 0.2, 0.28],
      ],
    ];
    for (const [q, r] of lumps)
      blob(
        m,
        p(q),
        [r[0] * w, r[1] * h, r[2] * w],
        leaf(dim(greens[2], 0.72)),
        kind,
        0.22,
      );
    wood(
      m,
      `olive ${kind} ${green}`,
      () =>
        drawn(`olive ${green}`, kind, (sprays, next) => {
          const boughs: [Vec, number][] = [
            ...ends.map((q): [Vec, number] => [q, 0.45]),
            [[0.05, 2.5, 0], 0.5],
            [[0, 2.1, 0], 0.62],
            [[0.3, 2.3, 0.22], 0.46],
            [[-0.3, 2.34, -0.22], 0.46],
          ];
          for (let i = 0; i < 5; i++) {
            const a = i * 1.26 + kind;
            boughs.push([
              [Math.cos(a) * 0.62, 1.72 + 0.3 * next(), Math.sin(a) * 0.62],
              0.42,
            ]);
          }
          for (const [q, r] of boughs) {
            bristle(sprays, next, q, [r, r * 0.85], 29, {
              sprig: "paired",
              size: 0.38,
              greens,
              rise: 0.15,
            });
            bristle(sprays, next, q, [r * 1.08, r * 0.92], 7, {
              sprig: "lance",
              size: 0.3,
              greens,
              rise: -0.1,
            });
          }
        }),
      at,
      turn,
      w,
      h,
      hueOf(seed),
    );
    foot(m, at, wide * 0.5, look.lit);
  },
  frangipani(m: Model, at: Vec, look: TreeLook = {}) {
    const { high = 3.2, wide = 3, petals = ["white"], bare = false } = look;
    const seed = look.seed ?? Math.round(dice(at[0], at[2]) * 997);
    const greens: Greens = [
      [0.045, 0.092, 0.026],
      [0.115, 0.19, 0.05],
      "#33481f",
    ];
    const kind = seed % 3;
    const { list, ends } = frangipaniLimbs(kind, bare);
    const top = Math.max(...ends.map(({ at: q }) => q[1])) + (bare ? 0 : 0.25);
    const far =
      Math.max(...ends.map(({ at: q }) => Math.hypot(q[0], q[2]))) +
      (bare ? 0 : 0.3);
    const [w, h] = [wide / 2 / far, high / top];
    limbsOf(m, list, at, seed, [w, h], stone("#a39c92", 0.3));
    foot(m, at, wide * 0.35, look.lit);
    if (bare) return;
    const [c, s] = [Math.cos(seed), Math.sin(seed)];
    for (const [
      i,
      {
        at: [a, b, d],
      },
    ] of ends.entries())
      if (i % 2 === 0)
        lathe(
          m,
          [
            at[0] + (a * c + d * s) * w,
            at[1] + b * h,
            at[2] + (d * c - a * s) * w,
          ],
          [0.02, -0.02, 0.17 * w, 0.05, 0, 0.12],
          leaf(greens[2]),
          5,
          true,
        );
    const shape = () =>
      drawn(`frangipani ${petals}`, kind, (sprays, next) => {
        const lights = petalsOf(petals).map(tint);
        for (const { at: q, way } of ends) {
          const side = new THREE.Vector3(way.z, way.x, way.y)
            .cross(way)
            .normalize();
          const other = side.clone().cross(way);
          const turned = (a: number, up: number) =>
            way
              .clone()
              .multiplyScalar(up)
              .addScaledVector(side, Math.cos(a))
              .addScaledVector(other, Math.sin(a))
              .normalize();
          for (let i = 0; i < 13; i++) {
            // The young leaves stand, the old ones lie flat and hang.
            const out = turned(i * 2.39996, 0.9 - i * 0.105);
            const tone = (1.1 - i * 0.035) * (0.8 + 0.4 * next());
            sprays.leaf(
              v3(q),
              out,
              upperSide(out),
              0.24 + 0.012 * i + 0.09 * next(),
              0.088,
              shaded(blend(greens[0], greens[1], next()), tone),
              0.6,
            );
          }
          if (lights.length && next() < 0.5)
            for (let i = 0; i < 4; i++) {
              const out = turned(i * 1.6, 1.3);
              sprays.shingle(
                v3(q).addScaledVector(out, 0.15).toArray() as Vec,
                out,
                0.11,
                "dense",
                shaded(lights[i % lights.length], 1.05),
                next,
                0.5,
              );
            }
        }
      });
    wood(m, `frangipani ${kind} ${petals}`, shape, at, seed, w, h, hueOf(seed));
  },
  /** Balls of leaves on the ends of a bent stem, as pines and ficus are cut. */
  cloud(m: Model, at: Vec, look: TreeLook = {}) {
    const { high = 2.4, wide = 1.5, green = "box" } = look;
    const seed = look.seed ?? Math.round(dice(at[0], at[2]) * 997);
    const bark = stone("#6f5f4d", 0.4);
    const stem = curve(
      [
        [0, -0.05, 0],
        [0.12, 0.3, 0.05],
        [-0.08, 0.62, -0.05],
        [0.02, 0.9, 0],
      ].map(
        ([a, b, d]): Vec => [
          at[0] + a * wide * 0.5,
          at[1] + b * high,
          at[2] + d * wide * 0.5,
        ],
      ),
      2,
    );
    rod(m, stem, 0.06, bark, 6, 0.03);
    const balls: [number, number, number][] = [
      [0, 0.9, 0.24],
      [2.2, 0.66, 0.2],
      [4.6, 0.52, 0.19],
      [0.6, 0.42, 0.17],
      [3.4, 0.78, 0.16],
    ];
    for (const [i, [a, b, r]] of balls.entries()) {
      const far = i ? wide * 0.5 - r * wide * 0.7 : 0;
      const p: Vec = [
        at[0] + Math.cos(a + seed) * far,
        at[1] + b * high,
        at[2] + Math.sin(a + seed) * far,
      ];
      if (i)
        rod(
          m,
          [stem[Math.min(Math.round(b * 6), 5)], [p[0], p[1] + 0.05, p[2]]],
          0.028,
          bark,
          4,
          0.018,
        );
      const q = r * wide * 0.95;
      PLOTS.ball(m, [p[0], p[1] - q * 0.7, p[2]], {
        r: q,
        h: q * 2,
        seed: seed + i,
        greens: GREENS[green] as Greens,
        petals: [],
      });
    }
    foot(m, at, wide * 0.45, look.lit);
  },
  /** One large clipped ball on a stem. */
  round(m: Model, at: Vec, look: TreeLook = {}) {
    const { high = 3, wide = 1.8, green = "ficus", petals = [] } = look;
    const seed = look.seed ?? Math.round(dice(at[0], at[2]) * 997);
    plant(m, at, "lollipop", { wide, high, green, petals, seed });
    foot(m, at, wide * 0.5, look.lit);
  },
};

export type SmallTree = keyof typeof KINDS;

export function foot(m: Model, at: Vec, wide: number, lit?: string) {
  shade(m, at, wide, wide, 0, { round: true, dark: 0.4, rim: wide * 0.4 });
  if (lit)
    for (const a of [0.6, 2.9])
      uplight(
        m,
        [at[0] + Math.sin(a) * 0.55, at[1], at[2] + Math.cos(a) * 0.55],
        a,
        { light: lit, strong: 0 },
      );
}

/** A small tree in the ground, in a bowl or in a bed. */
export const tree = (m: Model, at: Vec, kind: SmallTree, look: TreeLook = {}) =>
  KINDS[kind](m, at, look);
