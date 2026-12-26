// Bricks, blocks, kerbs and lines of Nasaq Street and how they are laid. See
// nasaq-ground.ts.
import * as THREE from "three";
import type { Point } from "./kit";
import { long, off } from "./nasaq-kit";
import { even, rightward } from "./nasaq-plan";
import type { Laid, Look, Pavement } from "./street-ground";

/** Heights below the pavement: the street, and the bays along it. */
export const ROAD = -0.145;
export const BAY = -0.12;

/** Bricks of the pavements: dull rose under dust, wine-red ones before the mosque. */
export const BRICK: Look = { worn: 0.55, hue: "#776863" };
export const WINE: Look = { worn: 0.26, hue: "#7a5953" };
/** Before the restaurant at Jannah Place they are red-brown and warmer. */
export const BROWN: Look = { worn: 0.5, hue: "#7f6757" };
export const GREY: Look = { worn: 0.8, hue: "#827c74" };
/** Bays beside the lanes: the same blocks, dark with tyres and oil. */
export const BAYS: Look = { worn: 0.95, hue: "#645d55" };
/** The same by Jannah Place, greyer. */
export const SOUTH_BRICK: Look = { worn: 0.28, hue: "#7c6c65" };
export const EDGE = "#5e636a";
/** Kerb stones: their top lies a finger above the bricks, tyres have greyed them. */
export const KERB = { up: ROAD, high: 0.157, hue: "#7d786f", worn: 0.8 };

/** What all parts of this ground are laid with; places are those of the plan. */
export function tools(g: Pavement, to: (p: Point) => Point) {
  const line = (list: Point[]) => list.map(to);
  /**
   * A large flat piece in triangles of at most 13 m: the terrain below it is not
   * level, and one that spans the whole street would cover its paint.
   */
  const sheet = (
    ring: Point[],
    laid: Laid,
    look: Look & { along?: number; holes?: Point[][] },
  ) => {
    const { holes = [], ...rest } = look;
    const all = [ring, ...holes].map(line);
    const [outer, ...inner] = all.map((r) =>
      r.map(([x, z]) => new THREE.Vector2(x, z)),
    );
    const spots = all.flat();
    const put = (a: Point, b: Point, c: Point) => {
      const sides = [long(a, b), long(b, c), long(c, a)];
      const most = Math.max(...sides);
      if (most <= 13) {
        g.lay([a, b, c], laid, rest);
        return;
      }
      const half = (p: Point, q: Point): Point => [
        (p[0] + q[0]) / 2,
        (p[1] + q[1]) / 2,
      ];
      const k = sides.indexOf(most);
      const [p, q, r] = k === 0 ? [a, b, c] : k === 1 ? [b, c, a] : [c, a, b];
      const m = half(p, q);
      put(p, m, r);
      put(m, q, r);
    };
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(outer, inner))
      put(spots[i], spots[j], spots[k]);
  };
  /** Paving between two lines, whichever of them lies to the right. */
  const fill = (a: Point[], b: Point[], laid: Laid, look: Look, n = 34) => {
    const [p, q] = [even(a, n), even(b, n)];
    if (rightward(p, q)) g.between(line(p), line(q), laid, look);
    else g.between(line(q), line(p), laid, look);
  };
  /** A pavement: bricks, a row of green-grey blocks along the kerb, the kerb. */
  const walkway = (
    [kerb, wall]: [Point[], Point[]],
    look: Look,
    blocks = 0,
    laid: Laid | null = "across",
    rim: Point = [0.15, 0.5],
  ) => {
    const n = Math.max(Math.round(kerb.length * 0.75), 30);
    if (laid) fill(kerb, wall, laid, look, n);
    let p = even(kerb, n);
    if (!rightward(p, even(wall, n))) p = [...p].reverse();
    g.kerb(line(p), KERB);
    g.strip(line(p), "border", rim, { up: 0.012, hue: EDGE });
    if (blocks)
      g.strip(line(p), "zigzag", [0.4, blocks], {
        ...GREY,
        up: 0.012,
        hue: "#8c857b",
      });
  };
  const paint = (
    list: Point[],
    wide: number,
    hex: "white" | "yellow",
    up = ROAD,
    on: Laid = "asphalt",
  ) => g.stroke(line(list), wide, hex, on, { up });
  const dashes = (list: Point[], step = 7.4, size = 2.9) => {
    for (let i = 1; i < list.length; i++) {
      const l = long(list[i - 1], list[i]);
      for (let s = 1; s + size < l; s += step)
        paint(
          [off(list[i - 1], list[i], s), off(list[i - 1], list[i], s + size)],
          0.12,
          "yellow",
        );
    }
  };

  return { g, to, line, sheet, fill, walkway, paint, dashes };
}
export type Tools = ReturnType<typeof tools>;
