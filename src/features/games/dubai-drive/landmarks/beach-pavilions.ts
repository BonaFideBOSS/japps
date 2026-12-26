// The middle of The Beach: the sports shop in screens at the roundabout, the basin of
// still water with olive trees, and the high roofs of slats over the lanes between the
// houses. The houses themselves are in beach-north.ts and beach-south.ts.

import { glass, lit, shell } from "./beach-fronts";
import { ink, slats, umber } from "./beach-kit";
import { washed } from "./blue-skin";
import { grow, louvres, paint, type Vec } from "./coat";
import { outward, PLAN } from "./jbr-kit";
import { Stage } from "./jbr-stage";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { pool, ribs } from "./marina-walk-skin";
import { tree } from "./street-green";
import { letters, picture, rows, shape } from "./street-signs";

const MIDDLE: Point = [-690, 80];
export const THE_BEACH: Point = [MIDDLE[0] + PLAN[0], MIDDLE[1] + PLAN[1]];

/** Shop under two long screens, a slatted half with steel shutters to the street. */
function sports(s: Stage) {
  const { m } = s;
  const R: Point[] = [
    [-599, 29.7],
    [-624.5, 15],
    [-643.5, 36.4],
    [-622, 55.1],
  ];
  shell(s, R, 11, paint("#2c2a2b", 0.3), { rim: 0.4, edge: ink });
  const wide = (
    x0: number,
    x1: number,
    colors: [string, string],
    words: string,
    seed: number,
  ) => {
    m.box([(x0 + x1) / 2, 5, 0.35], [x1 - x0 + 0.5, 6, 0.7], ink);
    picture(m, [(x0 + x1) / 2, 8, 0.72], 0, {
      w: x1 - x0,
      h: 5.4,
      seed,
      colors,
      glow: 1,
    });
    rows(
      m,
      [(x0 + x1) / 2 + 2, 8, 0.76],
      0,
      [(x1 - x0) * 0.5, 2.6],
      [{ words, high: 1.1, light: "front", color: "#ffffff" }],
    );
  };
  const names = (x: number) => {
    lit(m, "ADVENTURE", [x - 3.4, 4.5, 0.6], 0.5, { font: "heavy" });
    m.box([x, 4.24, 0.58], [0.9, 0.55, 0.05], paint("#d42a2a", 0.8));
    letters(m, "HQ", [x, 4.51, 0.62], 0, {
      high: 0.36,
      color: "#ffffff",
      font: "heavy",
    });
    lit(m, "مغامرات", [x + 2.8, 4.5, 0.6], 0.56);
  };
  s.on(R[0], R[1], (l) => {
    wide(0.6, 24.4, ["#7a1230", "#f0b04a"], "SPICY FESTIVAL", 2);
    // Lime panel with shadows of plants at the end towards the sea.
    panel(m, 24.8, l - 0.2, 5.2, 10.6, 0.4, paint("#7fc41c", 0.8));
    shape(m, "leaf", [27, 7.6, 0.43], 0, { size: 3.4, color: "#4d8a12" });
    m.box([l / 2, 4, 0.3], [l, 1, 0.5], ink);
    names(14);
    glass(m, [1, 9.4], 3.7, { trade: "clothes", doors: [], seed: 401, bay: 2 });
    glass(m, [10, 18], 3.7, {
      trade: "clothes",
      doors: [1, 2],
      open: [1, 2],
      seed: 402,
      bay: 2,
    });
    glass(m, [18.6, l - 0.6], 3.7, {
      trade: "clothes",
      doors: [],
      seed: 403,
      bay: 2,
    });
  });
  s.on(R[3], R[0], (l) => {
    wide(l - 22, l - 0.4, ["#2a1f5a", "#f07ab0"], "HOMECENTRE", 5);
    m.box([l - 11, 4, 0.3], [22, 1, 0.5], ink);
    names(l - 6);
    glass(m, [l - 9, l - 0.6], 3.7, {
      trade: "clothes",
      doors: [2],
      seed: 404,
      bay: 2,
    });
    // Glass front in green patina with golden letters.
    m.box([l - 15.4, 0, 0.2], [11.6, 4, 0.4], paint("#5f8a7a", 0.3));
    m.at(0, 0, 0.36, 0, () =>
      glass(m, [l - 20.8, l - 10], 3.3, {
        doors: [2],
        seed: 405,
        frame: "#5f8a7a",
        room: { tone: 0 },
      }),
    );
    letters(m, "Carmen", [l - 15.4, 3.66, 0.52], 0, {
      high: 0.42,
      color: "#e0b04a",
      font: "script",
      light: "front",
      deep: 0.05,
    });
    // Half with 28 brown slats over a steel shutter wall.
    slats(m, [0.2, l - 22.4], [4.2, 10.8], {
      look: paint("#70412f", 0.35),
      step: 0.235,
      high: 0.14,
      z: 0.5,
      thick: 0.1,
    });
    m.box(
      [(l - 22.4) / 2, 0, 0.1],
      [l - 22.6, 4, 0.2],
      ribs("#8d9092", 0.24, "#6b6e70"),
    );
    m.box([4, 0, 0.3], [3.4, 3.4, 0.4], louvres("#3a2620", 3.4, 0.16));
    lit(m, "TATTOO", [3.4, 2.9, 0.53], 0.4, { color: "#ff3a30" });
    lit(m, "تاتو", [5.1, 2.9, 0.53], 0.36, { color: "#ff3a30" });
  });
  s.on(R[1], R[2], (l) => {
    m.box([l / 2, 4.4, 0.2], [l - 1, 5.8, 0.4], louvres("#45423f", 3.2, 0.2));
    glass(m, [2, l - 2], 3.7, {
      trade: "clothes",
      doors: [4],
      seed: 407,
      bay: 2,
    });
  });
  s.on(R[2], R[3], (l) => {
    m.box([l / 2, 0, 0.1], [l - 1, 4, 0.2], ribs("#8d9092", 0.24, "#6b6e70"));
    slats(m, [0.4, l - 0.4], [4.4, 10.6], {
      look: paint("#70412f", 0.35),
      step: 0.36,
      high: 0.2,
      z: 0.4,
    });
  });
}

/** Square basin of still water with olive trees in boxes between the houses. */
function square(s: Stage) {
  const { m } = s;
  const dark = washed("#4a4440", "#ffcf98", 0.3, {
    at: 0,
    foot: true,
    fall: 2,
    w: 1.8,
    h: 0.3,
  });
  const edge: Point[] = [
    [-757.4, 101.6],
    [-742.3, 86.9],
    [-732.6, 98],
    [-748.5, 113.6],
  ];
  const local = outward(edge.map((q) => s.p(q)));
  m.tower(
    [
      { y: 0, p: grow(local, 0.5) },
      { y: 0.5, p: grow(local, 0.5) },
      { y: 0.5, p: grow(local, -0.1) },
      { y: 0.4, p: grow(local, -0.1) },
    ],
    dark,
    null,
  );
  m.plate({ y: 0.42, p: local }, pool("#23292c", "#ffb870"));
  for (const [x, z] of [
    [-755.6, 97],
    [-741, 90.6],
    [-737, 103.4],
    [-749, 109],
  ] as Point[]) {
    const [u, v] = s.p([x, z]);
    m.box([u, 0, v], [3.4, 0.62, 3.4], dark, 0.75);
    m.box([u, 0.58, v], [3, 0.08, 3], paint("#5b4b3a"), 0.75);
  }
  for (const [x, z] of [
    [-755.6, 97],
    [-741, 90.6],
    [-737, 103.4],
    [-749, 109],
  ] as Point[]) {
    const [u, v] = s.p([x, z]);
    tree(m, [u, 0.66, v], "olive", {
      high: 3.6,
      wide: 3.4,
      lit: "#ffd9a0",
      seed: Math.round(-x) % 5,
    });
  }
}

/** High flat roofs over the lanes: cross beams with tilted slats, sky between. */
function roofs(s: Stage) {
  const { m } = s;
  const metal = paint("#4a3b3a", 0.3);
  // Along the lane first, then across it.
  const roof = ([a, b, c, d]: Point[], y: number) => {
    const p = [a, b, c, d].map((q) => s.p(q));
    const at = (u: number, v: number, h = 0): Vec => {
      const mix = (k: number) =>
        (p[0][k] * (1 - u) + p[1][k] * u) * (1 - v) +
        (p[3][k] * (1 - u) + p[2][k] * u) * v;
      return [mix(0), y + h, mix(1)];
    };
    const beam = (q: Vec, r: Vec, w: number, h: number) =>
      m.run(
        [q, r],
        [
          [w / 2, -h],
          [w / 2, 0],
          [-w / 2, 0],
          [-w / 2, -h],
        ],
        metal,
      );
    for (const v of [0, 1]) beam(at(0, v, 0.1), at(1, v, 0.1), 0.3, 0.5);
    for (let i = 0; i <= 13; i++)
      beam(at(i / 13, 0), at(i / 13, 1), 0.16, 0.34);
    for (let i = 0; i < 13; i++)
      for (const k of [0.25, 0.5, 0.75]) {
        const u = (i + k) / 13;
        const [q, r] = [at(u, 0.01), at(u, 0.99)];
        const l = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
        const [dx, dz] = [
          ((p[1][0] - p[0][0]) / l) * 0.17,
          ((p[1][1] - p[0][1]) / l) * 0.17,
        ];
        m.sheet(
          1,
          1,
          (f, g): Vec => {
            const e = f ? r : q;
            return [
              e[0] + dx * (g ? 1 : -1),
              e[1] - 0.12 - (g ? 0.16 : 0),
              e[2] + dz * (g ? 1 : -1),
            ];
          },
          metal,
        );
      }
  };
  roof(
    [
      [-697, 69.8],
      [-722, 98],
      [-738.6, 82.4],
      [-716.4, 57.4],
    ],
    7.5,
  );
  roof(
    [
      [-758.6, 156.2],
      [-744, 139],
      [-758, 122],
      [-773, 139.4],
    ],
    7,
  );
  for (const [x, z] of [
    [-760, 154],
    [-772, 141],
  ]) {
    const [u, v] = s.p([x, z]);
    m.box([u, 0, v], [0.24, 7, 0.24], umber);
  }
}

export function beachPavilions() {
  const s = new Stage(MIDDLE);
  sports(s);
  square(s);
  roofs(s);
  return s.build();
}
