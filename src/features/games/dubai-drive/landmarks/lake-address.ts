// The foot of Address Downtown on the fountain lake: two stacks of white oval
// terraces with broad slanting fins between them, over a podium with a pool.
// The restaurants in front of it stand in lake-pavilion.ts.
import { along } from "./address-downtown";
import {
  finned,
  lamp,
  leaf,
  type Model,
  metal,
  paint,
  panels,
  paved,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { flat, PANES, placedRich } from "./lake-kit";
import { FRONT, lakePavilion, TOP } from "./lake-pavilion";

export const BASE_AT: Point = [402, 300];
const WHITE = metal("#dfe4e6", 0.45);
const STONE = paved("#cfcfc9", 2.4, 1.2, 0.35);
const SILVER = panels("#c9d0d4", 1.5, 1.7, 0, 0.35);
const GLASSY = finned("#dde2e4", "#2f4a55", 3, 3.4);
const EDGE = lamp("#fff0cf", 0.7);
const GREEN = leaf("#5d7a3a");

/** Terrace: its height, half axes along and across the tower, and its shift. */
type Petal = [y: number, a: number, b: number, du: number, dv: number];
/** Stack of oval terraces that overlap like petals: white bands and glass. */
function drum(m: Model, [u0, v0]: Point, levels: Petal[]) {
  const n = 32;
  levels.forEach(([y, a, b, du, dv], i) => {
    const ring = (d: number) =>
      Array.from({ length: n }, (_, k): Point => {
        const t = (k / n) * Math.PI * 2;
        return along(
          u0 + du + Math.cos(t) * (a + d),
          v0 + dv + Math.sin(t) * (b + d),
        );
      });
    const next = levels[i + 1]?.[0] ?? y + 3.4;
    m.tower(
      [
        { y: y + 0.1, p: ring(-1.6) },
        { y: next - 0.2, p: ring(-1.6) },
      ],
      GLASSY,
      i === levels.length - 1 ? WHITE : null,
    );
    // Upstand of white metal, leaning out a little; light along its foot.
    m.tower(
      [
        { y: y - 0.45, p: ring(-1.7) },
        { y: y - 0.35, p: ring(0.1) },
        { y: y + 0.95, p: ring(0.55) },
        { y: y + 0.96, p: ring(0.1) },
        { y: y + 0.12, p: ring(-1.6) },
      ],
      WHITE,
      null,
    );
    const at = ring(0.17);
    m.tower(
      [
        { y: y - 0.34, p: at },
        { y: y - 0.12, p: at },
      ],
      EDGE,
      null,
    );
    // Shrubs behind the rail of every other terrace.
    if (i % 2) return;
    m.fine = true;
    const [p, q] = [ring(-0.2), ring(-1)];
    for (let k = i; k < n; k += 3) {
      const j = (k + 1) % n;
      const h = y + 1.35 + (k % 4) * 0.12;
      const v = ([x, z]: Point, up: number): Vec => [x, up, z];
      flat(
        m,
        [v(p[k], y + 0.9), v(p[j], y + 0.9), v(p[j], h), v(p[k], h)],
        GREEN,
      );
      flat(m, [v(p[k], h), v(p[j], h), v(q[j], h), v(q[k], h)], GREEN);
    }
    m.fine = false;
  });
}

export function addressBase() {
  return placedRich(BASE_AT, 260, (m) => {
    const g = 2.4;
    const top = TOP;
    const strip = (
      path: Point[],
      y0: number,
      y1: number,
      look: typeof WHITE,
    ) => {
      for (let i = 1; i < path.length; i++) {
        const [a, b] = [path[i - 1], path[i]];
        flat(
          m,
          [
            [b[0], y0, b[1]],
            [a[0], y0, a[1]],
            [a[0], y1, a[1]],
            [b[0], y1, b[1]],
          ],
          look,
        );
      }
    };
    lakePavilion(m);
    // White shells over the roof garden.
    for (const [x, z, a, b, t] of [
      [362, 273, 6, 2.6, 1.2],
      [372, 262, 6, 2.6, 0.5],
      [383, 267, 8.5, 3.4, 0.7],
    ]) {
      const shell = Array.from({ length: 16 }, (_, i): Point => {
        const q = (i / 16) * Math.PI * 2;
        const [u, v] = [Math.cos(q) * a, Math.sin(q) * b];
        return [
          x + u * Math.cos(t) - v * Math.sin(t),
          z + u * Math.sin(t) + v * Math.cos(t),
        ];
      });
      m.solid(shell, top + 2.9, top + 3.2, WHITE, WHITE);
      m.bar(
        [
          [x, top, z],
          [x, top + 2.9, z],
        ],
        0.25,
        WHITE,
        6,
      );
    }

    // The podium behind, then the pool garden.
    const wall: Point[] = [
      [466.7, 286.7],
      [445.8, 271],
      [413.8, 258.6],
      [393.8, 256.9],
      [393.4, 250.5],
    ];
    const rest: Point[] = [
      [358.4, 300.2],
      [368.4, 315.8],
      [390.9, 339.2],
      [438.2, 388.6],
      [449.3, 392.8],
      [463.2, 393.7],
      [474.3, 387.5],
      [485.4, 372.3],
      [492.2, 351.8],
      [494.8, 343.3],
      [491, 320],
      [480.3, 303.8],
      [466.7, 286.7],
    ];
    strip(rest, g - 1, top, STONE);
    m.plate(
      {
        y: top - 0.3,
        p: [
          ...FRONT.slice(-1),
          ...rest.slice(1),
          ...wall.slice(1),
          ...FRONT.slice(1, -1),
        ],
      },
      paved("#bdb39f", 2, 2, 0.2),
    );
    const pool: Point[] = [
      [380, 328],
      [371, 319],
      [367.4, 305.4],
      [369, 291],
      [375, 277],
      [380, 282],
      [380.3, 298],
      [385, 312],
      [392, 322],
      [399, 335],
      [404, 341],
      [400, 347],
      [390, 338],
    ];
    m.solid(pool, top - 0.5, top + 0.2, WHITE, POOL);
    m.solid(
      [
        [388, 297],
        [412, 283],
        [430, 300],
        [428, 330],
        [414, 342],
        [398, 322],
      ],
      top - 0.5,
      top + 0.25,
      STONE,
      paint("#66803f"),
    );

    // Two stacks of terraces against the tower.
    drum(
      m,
      [16, 12],
      [
        [17.5, 28, 27, -4.5, 1.5],
        [21.6, 28.4, 25.4, -4.8, 0],
        [25.7, 25.6, 26, -1.6, 1.8],
        [29.8, 26, 23, -3, -0.6],
        [33.9, 22.6, 23.4, 0, 1],
        [38, 22.4, 20, 0.8, -0.8],
        [42, 18.6, 18.6, 3, 0],
      ],
    );
    drum(
      m,
      [75, 9],
      [
        [12, 17.4, 17.4, 0, 0],
        [16.2, 17.6, 17, 0.4, 0],
        [20.4, 17, 17, 0, 0.3],
        [24.6, 17, 16.4, 0.3, 0],
        [28.8, 16.2, 16, 0, 0],
        [33, 15.6, 15.2, 0, 0],
      ],
    );
    // Metal volume of the ballroom under the northern drum, with its bay window.
    const ball = Array.from({ length: 26 }, (_, i): Point => {
      const a = (i / 26) * Math.PI * 2;
      return along(16 + Math.cos(a) * 29, 14 + Math.sin(a) * 29);
    });
    m.solid(ball, top, 17.4, SILVER, WHITE);
    const bay = Array.from({ length: 9 }, (_, i): Point => {
      const a = (0.24 + (i / 8) * 0.3) * Math.PI;
      return along(16 + Math.cos(a) * 29.3, 14 + Math.sin(a) * 29.3);
    });
    strip([...bay].reverse(), 11.6, 16.4, PANES);
    // Six broad white fins sweep down between them.
    const [u0, u1] = [36, 66];
    for (let i = 0; i < 6; i++) {
      const u = u0 + 1 + i * 4.6;
      const line = Array.from({ length: 7 }, (_, k) => {
        const t = k / 6;
        return {
          u: u + 6.5 * t ** 1.4,
          v: 13 + 12.6 * t ** 0.8,
          y: 45.4 - 28 * t,
        };
      });
      const p = (k: number, du: number, dv: number): Vec => {
        const q = line[k];
        const [x, z] = along(q.u + du, q.v + dv);
        return [x, q.y, z];
      };
      for (let k = 1; k < line.length; k++) {
        const w = 0.8;
        // Front, and the two sides that show between the fins.
        flat(
          m,
          [p(k, w, 0.9), p(k, -w, 0.9), p(k - 1, -w, 0.9), p(k - 1, w, 0.9)],
          WHITE,
        );
        flat(
          m,
          [p(k, -w, 0.9), p(k, -w, -1), p(k - 1, -w, -1), p(k - 1, -w, 0.9)],
          WHITE,
        );
        flat(
          m,
          [p(k, w, -1), p(k, w, 0.9), p(k - 1, w, 0.9), p(k - 1, w, -1)],
          WHITE,
        );
      }
    }
    const back = (u: number, v: number, y: number): Vec => {
      const [x, z] = along(u, v);
      return [x, y, z];
    };
    m.sheet(
      1,
      2,
      (p, q) =>
        back(
          u1 + 6 - (u1 - u0 + 12) * p - q * 0,
          [23, 18, 12][Math.round(q * 2)],
          top + (45 - top) * q,
        ),
      GLASSY,
    );
  });
}
const POOL = lamp("#1d6fae", 0.25);
