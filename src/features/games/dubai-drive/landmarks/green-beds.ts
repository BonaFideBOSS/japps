// Clipped blocks and hedges, beds of flowers, climbers and vines.

import * as THREE from "three";
import { seeded } from "../leaf-atlas";
import {
  grow,
  leaf,
  louvres,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import type { Sprigs } from "./garden-atlas";
import {
  hedge as grown,
  type HedgeLook,
  LOW_HEDGE,
  TALL_HEDGE,
} from "./garden-hedges";
import { blend, drift, Sprays, shaded, type Tint } from "./garden-sprays";
import {
  dim,
  drawn,
  GREENS,
  type Green,
  type Greens,
  hueOf,
  round5,
  sprout,
  TURN,
  tint,
  v3,
} from "./green-leaves";
import {
  earth,
  madeOf,
  type PotLook,
  type Potted,
  petalsOf,
  plant,
  TALL,
  tub,
} from "./green-pots";
import type { Point } from "./kit";
import { Street, shade } from "./street-core";
import { block, dice, paced, rod } from "./street-shapes";

export interface PlanterLook {
  long?: number;
  deep?: number;
  high?: number;
  color?: string;
  made?: PotLook["made"] | "laths";
  /** Height of steel legs, or of a set-back dark foot below the box. */
  legs?: number;
  foot?: number;
  /** What grows in it, from left to right and again. */
  plants?: Potted[];
  /** Or one clipped hedge from end to end, this high. */
  hedge?: number;
  /** Height and width of each plant; by default they stand close. */
  tall?: number;
  wide?: number;
  green?: Green;
  petals?: string[];
  /** Hanging plants along the front. */
  trails?: boolean;
  seed?: number;
}

/** A long tub that looks to +z, filled with a hedge or a row of plants. */
export function planter(m: Model, at: Vec, turn = 0, look: PlanterLook = {}) {
  const {
    long = 2,
    deep = 0.5,
    high = 0.6,
    color = "#eceae4",
    made = "paint",
    legs = 0,
    foot = 0,
  } = look;
  const { plants = ["bush"], seed = Math.round(dice(at[0], at[2]) * 997) } =
    look;
  m.at(...at, turn, () => {
    const y = legs || foot;
    const f = made === "laths" ? louvres(color, 3, 0.1) : madeOf(made, color);
    if (legs)
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        block(
          m,
          [a * (long / 2 - 0.06), 0, b * (deep / 2 - 0.06)],
          [0.045, legs, 0.045],
          metal("#2a2b2d", 0.08),
        );
    if (foot)
      block(m, [0, 0, 0], [long - 0.08, foot, deep - 0.08], paint("#2b2a29"));
    tub(m, [long, high - y, deep], f, earth(), 1, y);
    shade(m, [0, 0, 0], long, deep, 0, { dark: legs ? 0.35 : 0.55 });
    const soil = high - 0.07;
    const room = long - 0.12;
    if (look.hedge)
      clipped(m, [0, soil, 0], 0, {
        long: room,
        wide: deep - 0.1,
        high: look.hedge,
        green: look.green,
        seed,
      });
    else {
      const wide = look.wide ?? Math.max(deep * 1.05, 0.34);
      const n = Math.max(Math.round(room / (wide * 0.86)), 1);
      for (let i = 0; i < n; i++) {
        const kind = plants[i % plants.length];
        const s = seed + i * 7;
        const k = 0.88 + 0.24 * dice(s, 3);
        plant(
          m,
          [
            ((i + 0.5) / n - 0.5) * room,
            soil,
            (dice(s, 5) - 0.5) * deep * 0.12,
          ],
          kind,
          {
            wide: wide * k,
            high: (look.tall ?? wide * TALL[kind]) * (0.86 + 0.28 * dice(s, 4)),
            green: look.green,
            petals: look.petals,
            seed: s,
          },
        );
      }
    }
    if (look.trails)
      for (let i = 0; i < Math.round(long / 0.45); i++)
        plant(
          m,
          [
            ((i + 0.5) / Math.round(long / 0.45) - 0.5) * room,
            soil + 0.02,
            deep / 2 - 0.12,
          ],
          "trailing",
          {
            wide: 0.42,
            green: look.green,
            petals: look.petals,
            seed: seed + i * 3,
          },
        );
  });
}

/** A clipped block of leaves with sharp edges, for planters and short rows. */
export function clipped(
  m: Model,
  at: Vec,
  turn = 0,
  {
    long = 1,
    wide = 0.5,
    high = 0.6,
    green = "box" as Green,
    seed = 1,
    twigs = 0,
    petals = [] as string[],
    bloom = 0.3,
  } = {},
) {
  const greens = GREENS[green] as Greens;
  const lights = petalsOf(petals).map(tint);
  m.at(...at, turn, () => {
    block(
      m,
      [0, 0, 0],
      [long - 0.08, high - 0.045, wide - 0.08],
      leaf(dim(greens[2], 0.72)),
      { r: 0.05 },
    );
    if (!(m instanceof Street)) return;
    // Pieces of at most 1.2 m, drawn once for each size and shared.
    const n = Math.max(Math.ceil(long / 1.2), 1);
    const [l, w, h] = [round5(long / n), round5(wide), round5(high)];
    for (let i = 0; i < n; i++) {
      const [first, last] = [i === 0, i === n - 1];
      const shape = drawn(
        `block ${l} ${w} ${h} ${green} ${twigs} ${first} ${last} ${petals} ${bloom}`,
        (seed + i) % 3,
        (s, next) => {
          const [a, b] = [l / 2, w / 2];
          const size = 0.25;
          const put = (
            area: number,
            spot: (u: number, v: number) => [Vec, Vec],
            top = false,
          ) => {
            const count = Math.round((area * 2.5) / size ** 2);
            for (let k = 0; k < count; k++) {
              const [p, o] = spot(
                (((k * 0.618034) % 1) * 2 - 1) * 0.98,
                (k + next()) / count,
              );
              const t = p[1] / h;
              const light =
                (top ? 0.95 : 0.55 + 0.35 * t) * (0.82 + 0.36 * next());
              const out = v3(o).normalize();
              if (!top && t < twigs * (0.7 + 0.6 * next()))
                s.shingle(
                  p,
                  out,
                  size,
                  "twigs",
                  shaded([0.3, 0.23, 0.15], 0.5 + 0.6 * next()),
                  next,
                  0.25,
                );
              else if (lights.length && next() < bloom)
                s.shingle(
                  p,
                  out,
                  0.17,
                  "dense",
                  shaded(lights[Math.floor(next() * lights.length)], light),
                  next,
                  0.4,
                );
              else
                s.shingle(
                  p,
                  out,
                  size,
                  "dense",
                  shaded(blend(greens[0], greens[1], next()), light),
                  next,
                  0.25,
                );
            }
          };
          // Leaves near an edge lean over it, or the block would look cut from board.
          const over = (v: number) => (v > 0.86 ? 0.8 : 0.06);
          put(
            l * w,
            (u, v) => [
              [u * a, h, (v * 2 - 1) * b],
              [0, 1, Math.abs(v * 2 - 1) > 0.8 ? Math.sign(v - 0.5) * 0.7 : 0],
            ],
            true,
          );
          for (const e of [-1, 1])
            put(l * h, (u, v) => [
              [u * a, v * h, e * b],
              [0, over(v), e],
            ]);
          if (first)
            put(w * h, (u, v) => [
              [-a, v * h, u * b],
              [-1, over(v), 0],
            ]);
          if (last)
            put(w * h, (u, v) => [
              [a, v * h, u * b],
              [1, over(v), 0],
            ]);
        },
      );
      sprout(
        m,
        shape,
        [((i + 0.5) / n - 0.5) * long, 0, 0],
        0,
        [long / n / l, high / h, wide / w],
        hueOf(seed),
      );
    }
    shade(m, [0, 0, 0], long, wide, 0, { dark: 0.55, rim: 0.18 });
  });
}

/** The same path with its corners cut round, or leaves would leave gaps there. */
function rounded(path: Point[], r: number) {
  return path.flatMap((p, i): Point[] => {
    const [a, b] = [path[i - 1], path[i + 1]];
    if (!a || !b) return [p];
    const toward = (q: Point): Point => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const k = Math.min(r / l, 0.45);
      return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    };
    const [from, to] = [toward(a), toward(b)];
    return [0, 0.25, 0.5, 0.75, 1].map((t): Point => {
      const [u, v, w] = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
      return [
        from[0] * u + p[0] * v + to[0] * w,
        from[1] * u + p[1] * v + to[1] * w,
      ];
    });
  });
}

/**
 * A clipped hedge along a path of the plan, round at its ends and never quite
 * even: `green` like box, or `bare` with brown twigs below a green top as in
 * Jumeirah Lakes Towers. Use `clipped` for sharp blocks.
 */
export function hedge(
  m: Model,
  path: Point[],
  y = 0,
  {
    wide = 0.7,
    high = 0.8,
    bare = false,
    green = "box" as Green,
    seed = 1,
    ground = undefined as ((x: number, z: number) => number) | undefined,
  } = {},
) {
  const base = bare ? LOW_HEDGE : TALL_HEDGE;
  const [a, b, hex] = GREENS[green] as Greens;
  const look: HedgeLook = {
    ...base,
    wide,
    high,
    size: bare ? 0.23 : 0.3,
    dense: bare ? 88 : 58,
    body: base.body.map((c) => dim(c, 0.75)) as [string, string],
    ...(green === "box"
      ? {}
      : {
          tops: [a, b],
          sides: [shaded(a, 0.85), shaded(b, 0.85)],
          body: [dim(hex, 0.75), dim(hex, 0.62)] as [string, string],
        }),
  };
  const sprays = new Sprays();
  grown(m, sprays, rounded(path, wide * 0.75), look, ground ?? (() => y), seed);
  if (sprays.count) sprout(m, sprays.shape(), [0, 0, 0]);
  for (let i = 1; i < path.length; i++) {
    const [p, q] = [path[i - 1], path[i]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const mid: Point = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    shade(
      m,
      [mid[0], ground ? ground(...mid) : y, mid[1]],
      l,
      wide - 0.1,
      Math.atan2(p[1] - q[1], q[0] - p[0]),
      { dark: 0.6, rim: 0.2 },
    );
  }
}

/** A clipped ball on the ground, `wide` metres across. */
export function ball(
  m: Model,
  at: Vec,
  {
    wide = 0.9,
    green = "box" as Green,
    seed = Math.round(dice(at[0], at[2]) * 997),
  } = {},
) {
  plant(m, at, "ball", { wide, green, seed });
  shade(m, at, wide * 0.8, wide * 0.8, 0, { round: true, dark: 0.6, rim: 0.2 });
}

const inRing = ([x, y]: Point, ring: Point[]) => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[ax, ay], [bx, by]] = [ring[i], ring[j]];
    if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax))
      odd = !odd;
  }
  return odd;
};

/** Metres from a place to the rim of a ring. */
const toRim = ([x, y]: Point, ring: Point[]) => {
  let best = 1e9;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[ax, ay], [bx, by]] = [ring[j], ring[i]];
    const [dx, dy] = [bx - ax, by - ay];
    const t = Math.min(
      Math.max(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0),
      1,
    );
    best = Math.min(best, Math.hypot(ax + dx * t - x, ay + dy * t - y));
  }
  return best;
};

/** Even places in a ring, `step` metres apart and a little loose. */
function strewn(ring: Point[], step: number, seed: number, rim = 0): Point[] {
  const [xs, ys] = [ring.map(([x]) => x), ring.map(([, y]) => y)];
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
  const list: Point[] = [];
  for (let j = 0; y0 + j * step * 0.87 < Math.max(...ys); j++)
    for (let i = 0; x0 + i * step < Math.max(...xs); i++) {
      const k = j * 131 + i;
      const p: Point = [
        x0 + (i + (j % 2) * 0.5 + 0.25 + 0.4 * dice(seed, k)) * step,
        y0 + (j + 0.25 + 0.4 * dice(seed + 3, k)) * step * 0.87,
      ];
      if (inRing(p, ring) && toRim(p, ring) >= rim) list.push(p);
    }
  return list;
}

export interface BedLook {
  high?: number;
  /** Colours of the blossoms; none makes it plain ground cover. */
  petals?: string[];
  /** The colours lie in stripes of so many metres instead of mixed. */
  stripes?: number;
  green?: Green;
  /** Share of blossoms against leaves, 0 to 1. */
  bloom?: number;
  /** Bare soil or pebbles around the plants. */
  soil?: string;
  seed?: number;
}

/** A bed of low flowers or ground cover inside a ring of the plan. */
export function flowerBed(m: Model, ring: Point[], y = 0, look: BedLook = {}) {
  const {
    high = 0.24,
    petals = ["magenta", "white"],
    bloom = 0.55,
    green = "ficus",
    seed = 1,
    stripes = 0,
  } = look;
  const greens = GREENS[green] as Greens;
  const colors = petalsOf(petals).map(tint);
  // From afar the lid shows the mean of leaves and blossoms; the sides are shade.
  const share = colors.length ? bloom * 0.6 : 0;
  const mixed = tint(greens[2]).map((v, i) => {
    const mean = colors.reduce((sum, c) => sum + c[i] / colors.length, 0);
    return Math.round((v * 0.75 + (mean - v) * share) ** (1 / 2.2) * 255);
  });
  const lid = `#${mixed.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  if (look.soil) m.plate({ y: y + 0.015, p: ring }, earth(look.soil));
  const side = leaf(dim(greens[2], 0.6));
  m.tower(
    [
      { y: y - 0.02, p: grow(ring, -0.09) },
      { y: y + high * 0.42, p: grow(ring, -0.08) },
      { y: y + high * 0.66, p: grow(ring, -Math.max(high * 0.6, 0.16)) },
    ],
    side,
    leaf(lid),
  );
  if (!(m instanceof Street)) return;
  const sprays = new Sprays();
  const next = seeded(seed * 83 + 11);
  const colorAt = ([x, z]: Point) =>
    colors[
      (stripes
        ? Math.floor((x + z * 0.3) / stripes + 99 * colors.length)
        : Math.floor(next() * colors.length)) % colors.length
    ];
  const put = (
    p: Point,
    size: number,
    sprig: Sprigs,
    color: Tint,
    lift: number,
  ) => {
    const rim = Math.min(toRim(p, ring) / (high * 0.9), 1);
    const h =
      high * Math.sqrt(1 - (1 - rim) ** 2) * lift +
      high * 0.12 * drift(p[0] * 3, p[1] * 3);
    const out = new THREE.Vector3(
      (next() - 0.5) * 0.7,
      1,
      (next() - 0.5) * 0.7,
    ).normalize();
    sprays.shingle(
      [p[0], y + Math.max(h, 0.03), p[1]],
      out,
      size,
      sprig,
      color,
      next,
      0.6,
    );
  };
  const greenOf = () =>
    shaded(blend(greens[0], greens[1], next()), 0.7 + 0.5 * next());
  for (const p of strewn(ring, 0.17, seed))
    put(p, 0.25, "oval", greenOf(), 0.86);
  if (colors.length)
    for (const p of strewn(
      ring,
      0.115 / Math.sqrt(Math.max(bloom, 0.05) / 0.55),
      seed + 7,
    ))
      put(p, 0.15, "dense", shaded(colorAt(p), 0.75 + 0.45 * next()), 1.05);
  // Leaves and a few blossoms hang over the edge.
  const way =
    ring.reduce(
      (sum, [x, z], i) =>
        sum +
        x * ring[(i + 1) % ring.length][1] -
        ring[(i + 1) % ring.length][0] * z,
      0,
    ) > 0
      ? 1
      : -1;
  for (const { a, b, long } of paced(ring, 0.1, true)) {
    const out = new THREE.Vector3(
      ((b[1] - a[1]) / long) * way,
      0.35,
      ((a[0] - b[0]) / long) * way,
    ).normalize();
    for (let k = 0; k < 2; k++) {
      const t = next();
      const p: Point = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const spot: Vec = [
        p[0] - out.x * 0.03,
        y + high * (0.12 + 0.42 * (k + next() * 0.7)),
        p[1] - out.z * 0.03,
      ];
      const flowers = colors.length > 0 && k > 0 && next() < bloom * 0.7;
      sprays.shingle(
        spot,
        out,
        flowers ? 0.14 : 0.22,
        flowers ? "dense" : "oval",
        flowers ? shaded(colorAt(p), 0.9) : shaded(greenOf(), 0.6 + 0.35 * k),
        next,
        0.5,
      );
    }
  }
  sprout(m, sprays.shape(), [0, 0, 0]);
}

export interface ClimberLook {
  wide?: number;
  high?: number;
  green?: Green;
  petals?: string[];
  /** 0 a few strands, 1 the wall quite covered. */
  full?: number;
  /** It hangs from above instead of climbing up. */
  hangs?: boolean;
  seed?: number;
}

/** A climbing plant on a wall that faces +z; `at` is its foot, or its top if it hangs. */
export function climber(m: Model, at: Vec, turn = 0, look: ClimberLook = {}) {
  const {
    wide = 2,
    high = 2.6,
    green = "ficus",
    full = 0.8,
    hangs = false,
    seed = Math.round(dice(at[0], at[2]) * 997),
  } = look;
  const greens = GREENS[green] as Greens;
  const petals = petalsOf(look.petals);
  /** How far the plant reaches at so much of its width; it is never even. */
  const edge = (u: number) => {
    const side = Math.min(1, Math.min(u, 1 - u) / 0.16) ** 0.6;
    const wave =
      drift(u * wide * 2.1 + seed, seed) * 0.5 +
      drift(u * wide * 5.3 + seed, seed * 2) * 0.28;
    return (
      high *
      Math.min(1, (0.35 + 0.65 * side) * (0.72 + 0.28 * full) + 0.2 * wave)
    );
  };
  const up = (v: number) => (hangs ? -v : v);
  m.at(...at, turn, () => {
    const cols = Math.max(Math.round(wide / 0.35), 4);
    m.sheet(
      cols,
      2,
      (u, v) => {
        // Left to right must stay anticlockwise when it runs downwards.
        const t = hangs ? 1 - v : v;
        const rim = Math.min(u, 1 - u) < 0.01 || t > 0.99 ? 0 : 1;
        return [
          (u - 0.5) * wide * 0.76,
          up(t * edge(u) * 0.76),
          0.015 + 0.055 * rim,
        ];
      },
      leaf(dim(greens[2], 0.72)),
    );
    if (!(m instanceof Street)) return;
    const sprays = new Sprays();
    const next = seeded(seed * 71 + 5);
    const lights = petals.map(tint);
    const size = 0.31;
    const n = Math.round((wide * high * (1.9 + 1.4 * full)) / size ** 2);
    for (let i = 0; i < n; i++) {
      const u = (i * 0.618034) % 1;
      const v = ((i + next()) / n) * edge(u) * 1.04;
      const out = new THREE.Vector3((next() - 0.5) * 0.8, 0.25, 1).normalize();
      const p: Vec = [(u - 0.5) * wide, up(v), 0.08 + 0.09 * next()];
      const light =
        (0.6 + 0.4 * (hangs ? 1 - v / high : v / high)) *
        (0.78 + 0.44 * next());
      if (lights.length && next() < 0.42)
        sprays.shingle(
          [p[0], p[1], p[2] + 0.04],
          out,
          0.2,
          "dense",
          shaded(
            lights[Math.floor(next() * lights.length)],
            0.8 + 0.4 * next(),
          ),
          next,
          0.6,
        );
      else
        sprays.shingle(
          p,
          out,
          size,
          i % 4 ? "oval" : "heart",
          shaded(blend(greens[0], greens[1], next()), light),
          next,
          0.5,
        );
    }
    // Loose strands beyond the edge.
    for (let i = 0; i < wide * 5; i++) {
      const u = next();
      const way = new THREE.Vector3(
        (next() - 0.5) * 0.8,
        hangs ? -1 : 0.9,
        0.1,
      ).normalize();
      sprays.card(
        new THREE.Vector3((u - 0.5) * wide, up(edge(u) * 0.95), 0.05),
        way,
        new THREE.Vector3(1, 0, 0.2).normalize(),
        0.12,
        0.3 + 0.3 * next(),
        "heart",
        blend(greens[0], greens[1], next()),
        new THREE.Vector3(0, 0.3, 1).normalize(),
        0.7,
        1,
      );
    }
    sprout(m, sprays.shape(), [0, 0, 0]);
  });
}

/** Leaves along beams, arches and railings; `r` is how thick they lie. */
export function vine(
  m: Model,
  path: Vec[],
  {
    r = 0.16,
    green = "ficus" as Green,
    petals = [] as string[],
    hangs = 0.5,
    seed = 1,
  } = {},
) {
  const greens = GREENS[green] as Greens;
  const lights = petalsOf(petals).map(tint);
  const line = path.map(v3);
  rod(m, path, r * 0.4, leaf(dim(greens[2], 0.6)), 5);
  if (!(m instanceof Street)) return;
  const sprays = new Sprays();
  const next = seeded(seed * 59 + 3);
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = a.distanceTo(b);
    const way = b.clone().sub(a).normalize();
    const side = new THREE.Vector3(-way.z, 0, way.x);
    if (side.lengthSq() < 0.01) side.set(1, 0, 0);
    side.normalize();
    const other = side.clone().cross(way);
    const n = Math.round((l * (0.5 + r * 4)) / 0.034);
    for (let k = 0; k < n; k++) {
      const t = next() * TURN;
      const out = side
        .clone()
        .multiplyScalar(Math.cos(t))
        .addScaledVector(other, Math.sin(t));
      const p = a
        .clone()
        .lerp(b, (k + next()) / n)
        .addScaledVector(out, r * (0.7 + 0.5 * next()));
      const bloom = lights.length && next() < 0.45;
      const color = bloom
        ? shaded(lights[Math.floor(next() * lights.length)], 0.8 + 0.4 * next())
        : shaded(
            blend(greens[0], greens[1], next()),
            0.7 + 0.35 * out.y + 0.2 * next(),
          );
      sprays.shingle(
        p.toArray() as Vec,
        out,
        bloom ? 0.2 : 0.3,
        bloom ? "dense" : "oval",
        color,
        next,
        0.6,
      );
    }
    for (let k = 0; k < l * 5 * hangs; k++) {
      const p = a.clone().lerp(b, next());
      sprays.card(
        p,
        new THREE.Vector3(
          (next() - 0.5) * 0.3,
          -1,
          (next() - 0.5) * 0.3,
        ).normalize(),
        side,
        0.12,
        0.35 + 0.4 * next(),
        "round",
        shaded(blend(greens[0], greens[1], next()), 0.9),
        other.y > 0 ? other : other.clone().negate(),
        0.9,
        1,
      );
    }
  }
  sprout(m, sprays.shape(), [0, 0, 0]);
}
