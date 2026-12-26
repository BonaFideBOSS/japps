// Street parts of Dubai Marina that its bridges and its tram share: steel
// railings, black and white kerbs, concrete barriers and lamps, after photos.
import { type Finish, lamp, type Model, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";

export const STEEL = metal("#a7a9a8", 0.15);
export const DARK = metal("#4a4d4f", 0.1);
export const PALE = paint("#d9d5ca", 0.22);
export const CONCRETE = paint("#c4c0b5", 0.15);
export const PAVERS = paint("#a07c70", 0.12);
const WHITE = paint("#e6e4dc", 0.1);
const BLACK = paint("#2b2c2d");
const JOINT = paint("#5d5b56");
const FENCE = metal("#2f3334");
const GLOW = lamp("#ffe9c4", 1);

/** Turn that lays local x along the way from a to b. */
export const heading = (a: Point, b: Point) =>
  Math.atan2(a[1] - b[1], b[0] - a[0]);

/** Places along a line in even steps, with the turn of the line there. */
export function walk(line: Vec[], step: number, from = 0): [Vec, number][] {
  const out: [Vec, number][] = [];
  let next = from;
  let far = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const turn = heading([a[0], a[2]], [b[0], b[2]]);
    for (; next <= far + l; next += step) {
      const t = (next - far) / (l || 1);
      out.push([
        [
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t,
          a[2] + (b[2] - a[2]) * t,
        ],
        turn,
      ]);
    }
    far += l;
  }
  return out;
}

/** The same line some metres to its right. */
export function beside(line: Vec[], by: number): Vec[] {
  return line.map(([x, y, z], i): Vec => {
    const [a, b] = [line[Math.max(i - 1, 0)], line[i + 1] ?? line[i]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    return [x - ((b[2] - a[2]) / l) * by, y, z + ((b[0] - a[0]) / l) * by];
  });
}

const tube = (u: number, y: number, r: number, sides = 5): Point[] =>
  Array.from({ length: sides + 1 }, (_, i): Point => {
    const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
    return [u + Math.cos(a) * r, y + Math.sin(a) * r];
  });

/** What `build` adds shows only from close by. */
export function near(m: Model, build: () => void) {
  const was = m.fine;
  m.fine = true;
  build();
  m.fine = was;
}

/** Concrete barrier as cast on the bridges, 0.9 m high. */
export function barrier(m: Model, line: Vec[]) {
  m.run(
    line,
    [
      [0.25, 0],
      [0.13, 0.34],
      [0.1, 0.88],
      [-0.1, 0.88],
      [-0.13, 0.34],
      [-0.25, 0],
    ],
    PALE,
  );
  near(m, () => {
    for (const [[x, y, z], turn] of walk(line, 6, 3))
      m.box([x, y + 0.3, z], [0.03, 0.585, 0.25], JOINT, turn);
  });
}

/** Kerb painted in black and white blocks of a metre; `side` points to the road. */
export function kerb(m: Model, line: Vec[], side: 1 | -1) {
  const [a, b] = side > 0 ? [-0.34, 0] : [0, 0.34];
  m.run(
    line,
    [
      [b, -0.06],
      [b, 0.24],
      [a, 0.24],
      [a, -0.06],
    ],
    WHITE,
  );
  near(m, () => {
    const at = (a + b) / 2;
    for (const [[x, y, z], turn] of walk(line, 2, 0.5))
      m.box(
        [x + Math.sin(turn) * at, y - 0.05, z + Math.cos(turn) * at],
        [1, 0.297, 0.352],
        BLACK,
        turn,
      );
  });
}

type Put = (u: number, h: number) => Vec;

/** Posts along a railing; `u` runs from the railing towards `side`. */
function posts(
  line: Vec[],
  every: number,
  side: 1 | -1,
  build: (put: Put) => void,
) {
  for (const [[x, y, z], turn] of walk(line, every, every / 2))
    build((u, h) => [
      x + Math.sin(turn) * u * side,
      y + h,
      z + Math.cos(turn) * u * side,
    ]);
}

/**
 * Railing between the tram and the carriageways: a thick tube on bowed steel
 * plates with two thinner tubes below, on the kerb. `side` points to the road.
 */
export function tramRail(m: Model, line: Vec[], side: 1 | -1) {
  near(m, () => {
    m.run(line, tube(side * 0.1, 1.12, 0.075), STEEL);
    m.run(line, tube(side * 0.05, 0.82, 0.042, 4), STEEL);
    m.run(line, tube(0, 0.55, 0.042, 4), STEEL);
    posts(line, 2, side, (put) => {
      m.bar([put(-0.12, 0.22), put(-0.1, 0.62)], 0.1, DARK, 4, 0.075);
      m.bar([put(-0.1, 0.62), put(0.08, 1.1)], 0.075, DARK, 4, 0.055);
    });
  });
}

/** Black fence whose bars cross in pointed arches, 1.1 m high, on a kerb. */
export function archFence(m: Model, line: Vec[]) {
  for (const y of [0.3, 0.78])
    m.run(
      line,
      [
        [0.02, y],
        [0.02, y + 0.04],
        [-0.02, y + 0.04],
        [-0.02, y],
      ],
      FENCE,
    );
  for (const [[x, y, z], turn] of walk(line, 2.16, 0.05))
    m.box([x, y + 0.1, z], [0.07, 1.2, 0.07], FENCE, turn);
  for (const [[x, y, z], turn] of walk(line, 0.36, 0.2)) {
    const [c, s] = [Math.cos(turn), -Math.sin(turn)];
    m.blade([x, y + 0.3, z], 0.03, 0.5, turn, FENCE);
    // From this bar over to the tops between the next ones.
    for (const e of [0.36, -0.36])
      m.sheet(
        1,
        1,
        (u, v): Vec => [
          x + c * (e * v + (u - 0.5) * 0.035),
          y + 0.8 + v * 0.36,
          z + s * (e * v + (u - 0.5) * 0.035),
        ],
        FENCE,
      );
  }
}

/** Railing over the water, leaning out: a fat tube over six thin rods. */
export function waterRail(m: Model, line: Vec[], side: 1 | -1) {
  near(m, () => {
    m.run(line, tube(side * 0.26, 1.16, 0.085), STEEL);
    for (let i = 0; i < 6; i++) {
      const y = 0.2 + i * 0.145;
      m.run(line, tube(side * 0.21 * y, y, 0.014, 3), STEEL);
    }
    posts(line, 2, side, (put) => {
      m.bar([put(0, 0), put(0.24, 1.12)], 0.06, DARK, 4, 0.045);
    });
  });
}

/** Lamp of the walks: a straight pole under an upturned cone. */
export function coneLamp(m: Model, [x, y, z]: Vec, tall = 5) {
  const part = (y0: number, y1: number, r0: number, r1: number, f: Finish) =>
    m.bar(
      [
        [x, y + y0, z],
        [x, y + y1, z],
      ],
      r0,
      f,
      r0 > 0.1 || r1 > 0.1 ? 8 : 5,
      r1,
    );
  part(0, tall - 0.45, 0.075, 0.06, STEEL);
  part(tall - 0.46, tall, 0.08, 0.29, DARK);
  part(tall, tall + 0.05, 0.27, 0.27, GLOW);
}

/** Drawn along a line: every pair of corners of its section is one smooth strip. */
export function skin(
  m: Model,
  at: number[],
  section: (d: number) => Vec[],
  finish: Finish,
) {
  const rows = at.map(section);
  const n = at.length - 1;
  const long = at[n] - at[0];
  for (let j = 1; j < rows[0].length; j++) {
    const [a, b] = [rows[0][j - 1], rows[0][j]];
    m.sheet(
      n,
      1,
      (u, v): Vec => rows[Math.round(u * n)][j - 1 + Math.round(v)],
      finish,
      [long, Math.hypot(b[1] - a[1], b[2] - a[2])],
    );
  }
}
