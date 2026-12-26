// What the parts of the raised decks of Jumeirah Lakes Towers share: colours,
// walls between two points of the plan and sums on rings.
import type { Deck } from "../decks";
import { type Finish, type Model, metal, paint } from "./coat";
import type { Point } from "./kit";

/** Walls of the deck in hand; every cluster has its own white. */
export let CONCRETE = paint("#d8cebd", 0.12);
export function wallsOf(deck: Deck) {
  CONCRETE = paint(deck.look.wall, 0.12);
}

export const SHADE = paint("#a79d8d");
export const KERB = paint("#b6b0a4");
/** Inside of the storeys below, where little light falls. */
export const GLOOM = paint("#4a4640");
export const STEEL = metal("#a9a59b");
export const BLACK = metal("#33322f");
export const POT = paint("#cbc8bf");

/** The part of a ring inside a rectangle (Sutherland-Hodgman). */
export function clip(
  ring: Point[],
  x0: number,
  z0: number,
  x1: number,
  z1: number,
) {
  let out = ring;
  for (const [axis, limit, sign] of [
    [0, x0, 1],
    [0, x1, -1],
    [1, z0, 1],
    [1, z1, -1],
  ] as const) {
    const input = out;
    out = [];
    input.forEach((b, i) => {
      const a = input[(i + input.length - 1) % input.length];
      const da = (a[axis] - limit) * sign;
      const db = (b[axis] - limit) * sign;
      if (da >= 0 !== db >= 0) {
        const t = da / (da - db);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
      if (db >= 0) out.push(b);
    });
  }
  return out.filter((p, i) => {
    const q = out[(i + 1) % out.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05;
  });
}

export const pairs = (flat: readonly number[]) => {
  const out: Point[] = [];
  for (let i = 0; i < flat.length; i += 2) out.push([flat[i], flat[i + 1]]);
  return out;
};

export const size = (ring: Point[]) =>
  Math.abs(
    ring.reduce((sum, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return sum + x * v - u * z;
    }, 0) / 2,
  );

/** Whether a place lies inside a ring. */
export const within = (ring: Point[], x: number, z: number) => {
  let hit = false;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + ring.length - 1) % ring.length];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax)
      hit = !hit;
  });
  return hit;
};

/** A wall between two points of the plan, from `low` to `high`. */
export function wall(
  m: Model,
  a: Point,
  b: Point,
  low: number,
  high: number,
  thick: number,
  finish: Finish,
) {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  m.box(
    [(a[0] + b[0]) / 2, low, (a[1] + b[1]) / 2],
    [Math.hypot(dx, dz) + thick, high - low, thick],
    finish,
    Math.atan2(-dz, dx),
  );
}

/** How far the hall on one side reaches towards the street. */
export const front = (deck: Deck, s: number) =>
  deck.halls.find((q) => (q[0] + q[2]) * s > 0)?.[3] ?? deck.foot;

/** Black and white kerbstones along a line of the plan, one metre each. */
export function kerbstones(m: Model, a: Point, b: Point, y: number) {
  const n = Math.max(Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])), 1);
  const at = (t: number): Point => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
  ];
  for (let i = 0; i < n; i++)
    wall(
      m,
      at((i + 0.07) / n),
      at((i + 0.93) / n),
      y - 0.3,
      y + 0.16,
      0.16,
      i % 2 ? BLACK : POT,
    );
}
