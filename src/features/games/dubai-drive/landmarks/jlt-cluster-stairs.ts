// The winding stairs from the decks of Jumeirah Lakes Towers down to the lake:
// half a turn of dark granite treads between white cheeks, grey tubes on both
// sides, reached over a small balcony of the deck; hedges in an oval bed below.
// Measured in photographs of Cluster M of December 2026.
import { DECK } from "../decks";
import {
  lamp,
  leaf,
  type Model,
  metal,
  oval,
  paint,
  stone,
  type Vec,
} from "./coat";
import { BEAM, column, FROM_GROUND, railing, rim } from "./jlt-rim";
import type { Point } from "./kit";

const CHEEK = paint("#d6d2c8", 0.08);
const SOFFIT = paint("#b9b5ab", 0.08);
const TREAD = paint("#4a494a");
const FACE = paint("#3c3b3c");
const LINE = paint("#a5a4a1");
const DISC = lamp("#e6e8e6", 0.9);
const BOLT = metal("#6d6b6b");
const KERB = stone("#767c81");
const SOIL = paint("#54473a");
const HEDGE = leaf("#4c6330");
const LOW_HEDGE = leaf("#5b7436");

const [NEAR, FAR] = [1.75, 3.4];
/** Treads, and the angle of a common one and of the wide one half way. */
const STEPS = 26;
const TURN = 0.108;
const REST = 0.28;
const HALF = 12;
/** Height of the paving on the deck. */
const FLOOR = 0.12;

export interface Flight {
  /** Middle of the turn. */
  at: Point;
  /** Direction from there to the first step, as in (sin, cos), and the way round. */
  from: number;
  hand: 1 | -1;
}

const angle = (i: number) => TURN * i + (i > HALF ? REST - TURN : 0);

/** `near` takes what may vanish early: nosings, lamps, railings and the bed. */
export function windingStair(
  m: Model,
  { at: [x, z], from, hand }: Flight,
  near = m,
) {
  const rise = (DECK + FLOOR - 0.06) / STEPS;
  const spot = (r: number, i: number): Point => {
    const a = from + hand * angle(i);
    return [x + Math.sin(a) * r, z + Math.cos(a) * r];
  };
  const up = (i: number) => FLOOR - i * rise;
  /** A sheet along the turn between two radii or heights. */
  const cheek = (r: number) => {
    for (let i = 0; i < STEPS - 1; i++) {
      const top = up(i + 1) - 0.035;
      m.sheet(
        1,
        1,
        (u, v): Vec => {
          const [a, b] = spot(r, i + u);
          const low = Math.max(up(i + u) - 0.46, -DECK - 0.2);
          return [a, low + (top - low) * v, b];
        },
        CHEEK,
        [1, 1],
      );
    }
  };
  cheek(NEAR);
  cheek(FAR);
  m.sheet(
    STEPS,
    1,
    (u, v): Vec => {
      const i = u * (STEPS - 1);
      const [a, b] = spot(v ? FAR : NEAR, i);
      return [a, Math.max(up(i) - 0.46, -DECK - 0.2), b];
    },
    SOFFIT,
    [8, 1.6],
  );
  for (let i = 0; i < STEPS - 1; i++) {
    const y = up(i + 1);
    // The tread oversails the riser below it by a finger.
    m.solid(
      [
        spot(NEAR - 0.02, i - 0.06),
        spot(FAR + 0.04, i - 0.06),
        spot(FAR + 0.04, i + 1),
        spot(NEAR - 0.02, i + 1),
      ],
      y - 0.045,
      y,
      TREAD,
      TREAD,
    );
    m.sheet(
      1,
      1,
      (u, v): Vec => {
        const [a, b] = spot(NEAR + (FAR - NEAR) * u, i);
        return [a, y + (rise - 0.04) * v, b];
      },
      FACE,
      [1, 1],
    );
  }
  const was = near.fine;
  near.fine = true;
  for (let i = 0; i < STEPS; i++) {
    const y = up(i) + 0.004;
    // Two pale lines on the nosing of every step and a lamp near its outer end.
    for (const e of [0.13, 0.27])
      near.sheet(
        1,
        1,
        (u, v): Vec => {
          const [a, b] = spot(
            NEAR + 0.04 + (FAR - NEAR - 0.08) * u,
            i - e + v * 0.05,
          );
          return [a, y, b];
        },
        LINE,
        [1, 1],
      );
    if (!i) continue;
    const [a, b] = spot(FAR - 0.24, i - 0.55);
    near.plate(
      { y: y + 0.004, p: oval(0.05, 0.05, 8).map(([u, v]) => [a + u, b + v]) },
      DISC,
    );
  }
  // Rails on both sides, their posts bolted to the cheeks.
  const path = (r: number, ends: [number, number]): Vec[] =>
    Array.from({ length: 19 }, (_, k): Vec => {
      const i = ends[0] + ((ends[1] - ends[0]) * k) / 18;
      const [a, b] = spot(r, i);
      return [a, up(i) - rise * 0.5, b];
    });
  const outer = path(FAR + 0.03, [0.1, STEPS - 0.7]);
  const inner = path(NEAR - 0.03, [0.1, STEPS - 0.7]);
  const long = {
    ...FROM_GROUND,
    post: [[0.02, -0.34, 0.09], ...FROM_GROUND.post] as typeof FROM_GROUND.post,
    gap: 1.15,
  };
  // People stand to the right of each line.
  railing(near, hand > 0 ? [...outer].reverse() : outer, long);
  railing(near, hand > 0 ? inner : [...inner].reverse(), { ...long, gap: 0.9 });
  for (let i = 1.5; i < STEPS - 1; i += 3.4) {
    const [a, b] = spot(FAR + 0.05, i);
    near.box(
      [a, up(i) - 0.42, b],
      [0.09, 0.03, 0.09],
      BOLT,
      from + hand * angle(i),
    );
  }
  bed(near, [x, z], from, hand);
  near.fine = was;
}

/** Oval bed under the stairs: hedges of two heights in a rim of dark granite. */
function bed(m: Model, [x, z]: Point, from: number, hand: number) {
  const y = -DECK;
  const middle = from + hand * 1.75;
  const [cx, cz] = [x + Math.sin(middle) * 1.7, z + Math.cos(middle) * 1.7];
  const ring = (a: number, b: number, n = 26) =>
    oval(a, b, n, middle).map(([u, v]): Point => [cx + u, cz + v]);
  m.tower(
    [
      { y: y - 0.5, p: ring(4.3, 3.2) },
      { y: y + 0.13, p: ring(4.3, 3.2) },
      { y: y + 0.135, p: ring(3.95, 2.85) },
    ],
    KERB,
    null,
  );
  m.plate({ y: y + 0.12, p: ring(3.95, 2.85) }, SOIL);
  // Clipped blocks, each a little different, with gaps of soil between them.
  const block = (
    [u, v]: Point,
    [a, b]: Point,
    high: number,
    lean: number,
    finish: typeof HEDGE,
  ) => {
    const [c, s] = [Math.cos(middle), Math.sin(middle)];
    const spot: Point = [cx + u * c + v * s, cz + v * c - u * s];
    const shape = (k: number) =>
      oval(a - k, b - k, 12, middle + lean, 3.4).map(
        ([p, q]): Point => [spot[0] + p, spot[1] + q],
      );
    m.tower(
      [
        { y: y + 0.08, p: shape(0.1) },
        { y: y + high * 0.45, p: shape(0) },
        { y: y + high - 0.09, p: shape(0.03) },
        { y: y + high, p: shape(0.2) },
      ],
      finish,
      finish,
    );
  };
  block([-0.4, -0.2], [2, 0.75], 1, 0.1, HEDGE);
  block([1.75, 0.35], [1.15, 0.8], 0.86, -0.15, HEDGE);
  block([-2.1, 1.15], [1.35, 0.55], 0.5, 0.35, LOW_HEDGE);
  block([0.15, 1.85], [1.3, 0.5], 0.46, 0, LOW_HEDGE);
  block([2.25, 1.5], [1, 0.5], 0.52, -0.5, LOW_HEDGE);
  block([-2.6, -1], [0.95, 0.6], 0.48, -0.4, LOW_HEDGE);
  block([2.6, -1.1], [0.9, 0.65], 0.55, 0.45, LOW_HEDGE);
}

/**
 * The balcony that leads from the edge of a deck to its stairs. `ring` is its
 * outline with the paving on the right hand, starting and ending on the edge of
 * the deck; the parapet leaves the mouth of the stairs open.
 */
export interface Balcony {
  ring: Point[];
  /** The two ends of the opening to the stairs, in the order of the ring. */
  mouth: [Point, Point];
  columns: Point[];
}

/** Paving is laid by the caller; this draws edge, underside and columns. */
export function balcony(m: Model, { ring, mouth, columns }: Balcony, near = m) {
  // The outline in two parts: up to the stairs and on from there.
  const apart = (p: Point, q: Point) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const after = ring.reduce(
    (best, p, i) =>
      apart(p, mouth[1]) < apart(ring[best], mouth[1]) ? i : best,
    0,
  );
  for (const part of [
    [...ring.slice(0, after), mouth[0]],
    [
      mouth[1],
      ...ring.slice(after + (apart(ring[after], mouth[1]) < 0.05 ? 1 : 0)),
    ],
  ]) {
    const line = part.filter((p, i) => !i || apart(p, part[i - 1]) > 0.05);
    if (line.length > 1) rim(m, line, { near });
  }
  m.plate({ y: BEAM, p: [...ring] }, SOFFIT);
  m.sheet(
    1,
    1,
    (u, v): Vec => [
      mouth[0][0] + (mouth[1][0] - mouth[0][0]) * u,
      BEAM + (0.1 - BEAM) * v,
      mouth[0][1] + (mouth[1][1] - mouth[0][1]) * u,
    ],
    CHEEK,
    [1.6, 1],
  );
  for (const p of columns) column(m, p, -DECK - 1, BEAM, 0.21);
}
