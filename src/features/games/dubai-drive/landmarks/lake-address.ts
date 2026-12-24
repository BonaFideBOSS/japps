// The foot of Address Downtown on the fountain lake: two round volumes of white
// terraces with slanting fins between them, a stone wall with a poem cut into
// it, and the curved restaurant pavilion under a roof full of umbrellas.
import { along } from "./address-downtown";
import {
  finned,
  lamp,
  leaf,
  louvres,
  type Model,
  metal,
  paint,
  panels,
  paved,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { flat, GLOW, PANES, placed, plane, railing, slab } from "./lake-kit";

export const BASE_AT: Point = [402, 300];
const WHITE = metal("#dfe4e6", 0.45);
const STONE = paved("#cfcfc9", 2.4, 1.2, 0.35);
const POEM = panels("#d3d3ce", 0.55, 1.9, 0.16, 0.35);
const SILVER = panels("#c9d0d4", 1.5, 1.7, 0, 0.35);
const GLASSY = finned("#dde2e4", "#2f4a55", 3, 3.4);
const EDGE = lamp("#fff0cf", 0.7);
const GREEN = leaf("#5d7a3a");
const DECK = paved("#a58f78", 1.2, 0.6, 0.35);

/** Round stack of terraces that widens downwards: bands of white and glass. */
function drum(
  m: Model,
  [cx, cz]: Point,
  levels: [number, number, number, number][],
) {
  const n = 28;
  const ring = (r: number, dx: number, dz: number) =>
    Array.from({ length: n }, (_, i): Point => {
      const a = (i / n) * Math.PI * 2;
      return [cx + dx + Math.cos(a) * r, cz + dz + Math.sin(a) * r];
    });
  levels.forEach(([y, r, dx, dz], i) => {
    const next = levels[i + 1]?.[0] ?? y + 2.4;
    const [wall, lip] = [ring(r - 1, dx, dz), ring(r + 0.6, dx, dz)];
    m.tower(
      [
        { y, p: wall },
        { y: next, p: wall },
      ],
      GLASSY,
      i === levels.length - 1 ? WHITE : null,
    );
    // Upstand of white metal, leaning out a little; light along its foot.
    m.tower(
      [
        { y: y - 0.35, p: ring(r - 1, dx, dz) },
        { y: y - 0.3, p: ring(r + 0.2, dx, dz) },
        { y: y + 1.05, p: lip },
        { y: y + 1.06, p: ring(r - 0.1, dx, dz) },
        { y: y + 0.1, p: ring(r - 1, dx, dz) },
      ],
      WHITE,
      null,
    );
    const at = ring(r + 0.24, dx, dz);
    m.tower(
      [
        { y: y - 0.3, p: at },
        { y: y - 0.12, p: at },
      ],
      EDGE,
      null,
    );
  });
}

/** Large umbrella of timber slats on one leg. */
export function parasol(m: Model, [x, y, z]: Vec, r: number, h: number) {
  turned(
    m,
    [x, y + h - 0.7, z],
    [
      [r, 0],
      [r * 0.55, 0.42],
      [0.1, 0.72],
    ],
    paint("#a97a45", 0.5),
    8,
  );
  m.bar(
    [
      [x, y, z],
      [x, y + h, z],
    ],
    0.07,
    paint("#6d5138"),
    5,
  );
}

/** Edge of the pavilion from the notch by the wall round to Old Town. */
const FRONT: Point[] = [
  [393.4, 250.5],
  [393.1, 244.4],
  [385, 244.4],
  [377.4, 245.3],
  [371, 248.4],
  [365.4, 252.6],
  [358.1, 259.8],
  [354.2, 266],
  [351.9, 272.1],
  [351, 283.7],
  [354.1, 293.6],
  [358.4, 300.2],
];
const BACK: Point[] = [
  [378, 306],
  [382, 283],
  [396, 268],
  [402, 262],
];

export function addressBase() {
  return placed(BASE_AT, 420, (m) => {
    const g = 2.4;
    const [low, top] = [7.6, 10.4];
    const inner = FRONT.map(([x, z]): Point => {
      const [cx, cz] = [386, 278];
      const l = Math.hypot(x - cx, z - cz);
      return [x + ((cx - x) / l) * 4.2, z + ((cz - z) / l) * 4.2];
    });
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
    // Glass front in the shade of the roof, louvres, white band, glass rail.
    strip(inner, g - 1, low, finned("#39444a", "#233a44", 2.6, 5.3));
    strip(FRONT, low, low + 1.25, louvres("#9da4a6", 6, 0.42));
    strip(FRONT, low + 1.25, top, SILVER);
    strip(FRONT, low - 0.14, low, EDGE);
    m.plate({ y: top, p: [...FRONT, ...BACK] }, DECK);
    flat(
      m,
      [...FRONT, ...[...inner].reverse()]
        .reverse()
        .map(([x, z]): Vec => [x, low, z]),
      paint("#cdbfa6", 0.75),
    );
    railing(
      m,
      FRONT.map(([x, z]): Vec => [x, top, z]),
      metal("#9fb6b8"),
      { bars: 1.4, step: 1.4 },
    );
    // Terrace garden in front of it: low glass wall, hedge and clipped trees.
    m.fine = true;
    const garden = FRONT.slice(2, 11).map(([x, z]): Point => {
      const l = Math.hypot(x - 386, z - 278);
      return [x + ((x - 386) / l) * 6.5, z + ((z - 278) / l) * 6.5];
    });
    garden.slice(1).forEach((b, i) => {
      const f = plane(b, garden[i]);
      slab(m, f, [0, f.l, g - 0.6, g + 0.75, -0.9, 0.5], GREEN);
      slab(
        m,
        f,
        [0, f.l, g + 0.75, g + 1.6, -1.3, -1.24],
        metal("#a9c4c4", 0.3),
      );
    });
    for (let i = 1; i < 9; i++) {
      const [x, z] = garden[i % garden.length];
      const p: Point = [x + (386 - x) * 0.09, z + (278 - z) * 0.09];
      m.bar(
        [
          [p[0], g - 0.4, p[1]],
          [p[0], g + 1.5, p[1]],
        ],
        0.09,
        paint("#6a5138"),
        5,
      );
      turned(
        m,
        [p[0], g + 1.4, p[1]],
        [
          [0.2, 0],
          [0.95, 0.3],
          [0.8, 0.75],
          [0.1, 1],
        ],
        GREEN,
        8,
      );
    }
    m.fine = false;

    // Roof terrace: a bronze glass house, umbrellas, white shells and the pool.
    const house = plane([389, 253], [368, 259]);
    slab(
      m,
      house,
      [0, house.l, top, top + 3.6, -5, 0],
      finned("#7a6238", "#8a7340", 2.4, 3.6),
    );
    slab(
      m,
      house,
      [-0.6, house.l + 0.6, top + 3.6, top + 3.9, -5.4, 1],
      paint("#b79b62", 0.6),
    );
    FRONT.slice(3).forEach(([x, z], i) => {
      const k = i % 2 ? 0.17 : 0.3;
      if (i === 0) return;
      parasol(m, [x + (386 - x) * k, top, z + (278 - z) * k], 2.9, 3.1);
    });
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

    // The podium behind: stone wall with cut letters, then the pool garden.
    const wall: Point[] = [
      [466.7, 286.7],
      [445.8, 271],
      [413.8, 258.6],
      [393.8, 256.9],
      [393.4, 250.5],
    ];
    for (let i = 1; i < wall.length; i++) {
      const [a, b] = [wall[i - 1], wall[i]];
      flat(
        m,
        [
          [a[0], g - 1, a[1]],
          [b[0], g - 1, b[1]],
          [b[0], g + 3.2, b[1]],
          [a[0], g + 3.2, a[1]],
        ],
        STONE,
      );
      flat(
        m,
        [
          [a[0], g + 3.2, a[1]],
          [b[0], g + 3.2, b[1]],
          [b[0], top + 1.4, b[1]],
          [a[0], top + 1.4, a[1]],
        ],
        POEM,
      );
    }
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

    // Two round volumes against the tower and the slanting fins between them.
    const [n, s] = [along(16, 12), along(75, 9)];
    drum(m, n, [
      [17.5, 28, -3, -1],
      [21.6, 27.4, -2.4, -0.8],
      [25.7, 26.4, -1.8, -0.6],
      [29.8, 25, -1.2, -0.4],
      [33.9, 23.4, -0.6, -0.2],
      [38, 21.8, 0, 0],
      [42, 20, 0.6, 0.2],
    ]);
    drum(m, s, [
      [12, 17.4, 0, 0],
      [16.2, 17.4, 0, 0],
      [20.4, 17, 0, 0],
      [24.6, 16.6, 0, 0],
      [28.8, 16, 0, 0],
      [33, 15.4, 0, 0],
    ]);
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
    const [u0, u1] = [36, 66];
    for (let i = 0; i <= 10; i++) {
      const u = u0 + ((u1 - u0) * i) / 10;
      const [a, b, c] = [along(u, 14), along(u - 2.5, 20), along(u - 5, 25)];
      m.bar(
        [
          [a[0], 45, a[1]],
          [b[0], 27, b[1]],
          [c[0], top, c[1]],
        ],
        0.5,
        WHITE,
        4,
      );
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
    m.fine = true;
    for (const [x, z] of [
      [408, 262],
      [402, 266],
    ])
      m.box([x, g, z], [0.1, 0.1, 0.1], GLOW);
    m.fine = false;
  });
}
const POOL = lamp("#1d6fae", 0.25);
