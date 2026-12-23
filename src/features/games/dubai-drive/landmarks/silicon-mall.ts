// Silicon Central Mall: four shells of cream metal mesh round streets under
// glass, with waves of glass and steel over the entrances. The long block
// with the hypermarket faces the street; the block at the corner carries the
// big name. Plan and heights are taken from an aerial view that was matched to
// the mapped streets.
import { Model, metal, paint, panels, type Vec } from "./coat";
import type { Point } from "./kit";
import {
  type Corner,
  type Cut,
  face,
  frame,
  nearest,
  outline,
  shell,
} from "./silicon-mall-blocks";
import { canopy } from "./silicon-mall-canopy";
import { grounds } from "./silicon-mall-grounds";
import { dice, ground, spot } from "./silicon-mall-kit";
import { type Sign, signs } from "./silicon-mall-signs";
import { type Knot, Skin } from "./silicon-mall-skin";

// biome-ignore format: one corner a line
const LONG: Corner[] = [
  { at: spot(88, -65), r: 12, top: 23.5, crease: 9.5, foot: 4, rim: 9.5, red: 0.35 },
  { at: spot(88, 43.5), r: 17, top: 20.5, crease: 8, foot: 4, rim: 9.5, red: 0.1 },
  { at: spot(49, 45), r: 14, top: 20.5, crease: 13, foot: 2, rim: 5 },
  { at: spot(49, -81), r: 13, top: 24, crease: 13, foot: 2, rim: 5 },
];
// biome-ignore format: one corner a line
const MIDDLE: Corner[] = [
  { at: spot(37, -67), r: 13, top: 22.5, crease: 14, foot: 2, rim: 5 },
  { at: spot(37, 34), r: 14, top: 21.5, crease: 14, foot: 2, rim: 5 },
  { at: spot(-10, 34), r: 13, top: 21.5, crease: 14, foot: 2, rim: 5 },
  { at: spot(-10, -67), r: 13, top: 22.5, crease: 14, foot: 2, rim: 5 },
];
// biome-ignore format: one corner a line
const CORNER: Corner[] = [
  { at: [1.5, -110.5], r: 10, top: 24.5, crease: 7, foot: 3, rim: 7, red: 0.1 },
  { at: [-46, -161.5], r: 17, top: 21.8, crease: 4.5, foot: 1.4, rim: 9, red: 1 },
  { at: [-118, -112], r: 18, top: 23, crease: 6, foot: 2, rim: 7, red: 0.3 },
  { at: [-148.5, -23], r: 13, top: 24.5, crease: 6, foot: 1.2, rim: 4.5, red: 0.2 },
  { at: [-42, 124], r: 13, top: 26, crease: 6, foot: 1.2, rim: 4.5, red: 0.6 },
  { at: [-8, 98], r: 5, top: 26, crease: 6, foot: 1, rim: 3 },
  { at: [-32, 60], r: 5, top: 26, crease: 14, foot: 1, rim: 3 },
  { at: [-94, -38], r: 7, top: 25.5, crease: 14, foot: 1, rim: 4 },
];
// biome-ignore format: one corner a line
const EAST: Corner[] = [
  { at: [97.5, 5], r: 11, top: 21.5, crease: 8.5, foot: 4, rim: 7, red: 0.3 },
  { at: [150, 121], r: 15, top: 22.3, crease: 7, foot: 3, rim: 10, red: 0.9 },
  { at: [90, 165], r: 13, top: 21.2, crease: 13, foot: 4.6, rim: 9, red: 0.9 },
  { at: [30, 87], r: 5, top: 22, crease: 7, foot: 1.5, rim: 4, red: 0.4 },
  { at: [-16, 90], r: 5, top: 24, crease: 9, foot: 1, rim: 3 },
  { at: [-28, 68], r: 8, top: 26, crease: 13, foot: 1, rim: 5 },
];
/** Metres the mesh stands above the wall behind it. */
const FREE = 6.2;

/** A door set back into the foot of a shell (SILICON-040, -046). */
const door = (at: Point): Cut => ({ at, wide: 3.6, high: 3.4, climb: 0.5 });
/** Openings in the shells beside and under the canopies. */
const NOTCH: Record<string, Cut[]> = {
  long: [
    { at: spot(74, -76), wide: 34, high: 6.5, climb: 7 },
    { at: spot(72, 45), wide: 38, high: 6.2, climb: 9 },
    ...[17, 10.5, -14, -34].map((s) => door(spot(88, s))),
  ],
  corner: [{ at: [-9, -104], wide: 22, high: 7, climb: 7 }],
  east: [
    { at: [86, 14], wide: 28, high: 7, climb: 8 },
    { at: [112.6, 148.4], wide: 10.4, high: 10.4, climb: 0.7 },
    door([138.7, 129.3]),
  ],
};

export function siliconMall() {
  const m = new Model(1100);
  const skin = new Skin();
  const glass = new Skin();
  const long = outline(LONG, NOTCH.long);
  const middle = outline(MIDDLE, []);
  const corner = outline(CORNER, NOTCH.corner);
  const east = outline(EAST, NOTCH.east);
  const blocks = [long, middle, corner, east];
  for (const b of blocks) shell(skin, b, FREE);

  // White decks behind the mesh, with the machines of the mall on them.
  const deck = paint("#dcdad3", 0.03);
  const wall = panels("#d9d7d0", 1, 6);
  for (const b of [long, middle, east]) {
    const ring = b
      .slice(0, -1)
      .filter((_, i) => i % 2 === 0)
      .map((s): Point => {
        const [x, , z] = face(s, s.top, -1.8);
        return [x, z];
      });
    const y = Math.min(...b.map((s) => s.top)) - FREE + 1.2;
    m.solid(ring, y - 5, y, wall, deck);
  }
  m.fine = true;
  frame(m, long, FREE, false);
  frame(m, corner, FREE, true);
  frame(m, east, FREE, true);
  m.fine = false;
  machines(m);
  halls(m);

  // Glass over the streets between the blocks.
  const cols = 26;
  glass.sheet(
    Array.from({ length: 19 }, (_, j) =>
      Array.from({ length: cols + 1 }, (_, i): Knot => {
        const [s, d] = [-89 + (i / cols) * 153, -33 + (j / 18) * 101];
        const [x, z] = spot(d, s);
        const y =
          11.6 + 0.9 * Math.sin(d * 0.09) + 0.7 * Math.sin(s * 0.06 + 1);
        return { at: [x, y, z], skin: [d, s, 0.9, 0.5] };
      }),
    ),
    true,
  );
  // The street through the east block runs under a glass vault of its own.
  glass.sheet(
    Array.from({ length: 7 }, (_, j) =>
      Array.from({ length: 13 }, (_, i): Knot => {
        const [t, v] = [i / 12, j / 3 - 1];
        const x = 62 + 58 * t + 0.79 * 5.5 * v;
        const z = 46 + 75 * t - 0.61 * 5.5 * v;
        const y = 16.1 + 2 * Math.sqrt(Math.max(1 - v * v, 0));
        return { at: [x, y, z], skin: [t * 95, v * 6.5, 0.9, 0.5] };
      }),
    ),
    true,
  );
  canopies(m, glass);
  // What lies behind the doors in the shells.
  const recess = paint("#6d6a63", 0.1);
  const leaf_ = paint("#3b3f42", 0.05);
  for (const [cuts, on, turn] of [
    [NOTCH.long, long, -Math.atan2(0.8, 0.6)],
    [NOTCH.east, east, Math.atan2(0.59, 0.807)],
  ] as const)
    for (const cut of cuts) {
      if (cut.high !== 3.4) continue;
      const s = nearest(on, cut.at);
      const [x, , z] = face(s, 0.5, -1.6);
      const y = ground(x, z);
      m.box([x, y - 1, z], [5, 5.6, 0.3], recess, turn);
      m.box(
        [x + s.n[0] * 0.2, y, z + s.n[1] * 0.2],
        [1.9, 2.3, 0.2],
        leaf_,
        turn,
      );
    }
  grounds(m);

  const group = m.build();
  group.add(...skin.build(), ...glass.build(true));
  const words = names(corner, long, east);
  words.userData.ghost = true;
  group.add(words);
  return group;
}

/** Lettering on the shells; the emblem stands before the name. */
function names(
  corner: ReturnType<typeof outline>,
  long: ReturnType<typeof outline>,
  east: ReturnType<typeof outline>,
) {
  const list: Sign[] = [];
  /** Lays a sign on a shell between two points, `y` metres up at each end. */
  const lay = (
    shellOf: ReturnType<typeof outline>,
    what: Sign["what"],
    [from, to]: [Point, Point],
    [y0, y1]: [number, number],
    high: number,
    out = 0.7,
  ) => {
    list.push({
      what,
      wide: Math.hypot(to[0] - from[0], to[1] - from[1]),
      high,
      at: (u, v): Vec => {
        const t = u + 0.5;
        const p: Point = [
          from[0] + (to[0] - from[0]) * t,
          from[1] + (to[1] - from[1]) * t,
        ];
        return face(nearest(shellOf, p), y0 + (y1 - y0) * t + v * 0.93, out);
      },
    });
  };
  const line =
    (a: Point, b: Point) =>
    (s: number, t: number): [Point, Point] => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const at = (k: number): Point => [
        a[0] + ((b[0] - a[0]) * k) / l,
        a[1] + ((b[1] - a[1]) * k) / l,
      ];
      return [at(s), at(t)];
    };
  const whole = (
    on: ReturnType<typeof outline>,
    along: ReturnType<typeof line>,
    at: number,
    size: number,
    [y0, y1]: [number, number],
  ) => {
    const rise = (y1 - y0) / 40;
    const y = (k: number) => y0 + k * rise;
    lay(
      on,
      "flower",
      along(at, at + 6.4 * size),
      [y(0) - 0.5, y(6) - 0.5],
      6.4 * size,
    );
    lay(
      on,
      "name",
      along(at + 8 * size, at + 40 * size),
      [y(8), y(40)],
      2.15 * size,
    );
    lay(
      on,
      "arabic",
      along(at + 8 * size, at + 40 * size),
      [y(8) + 2.9 * size, y(40) + 2.9 * size],
      2.9 * size,
    );
  };
  whole(corner, line([1.5, -110.5], [-46, -161.5]), 9, 1, [17.2, 16.2]);
  whole(corner, line([-148.5, -23], [-42, 124]), 20, 1.15, [16, 15.6]);
  whole(east, line([150, 121], [97.5, 5]), 17, 1, [16.2, 14.2]);
  const front = line(spot(88, 43.5), spot(88, -65));
  lay(long, "lulu", front(23.5, 33.5), [12.8, 13.1], 3.5);
  lay(long, "market", front(23.2, 34), [11.5, 11.8], 0.95);
  lay(long, "arch", front(36.3, 41.4), [12, 12.2], 4.8);
  lay(long, "luluArabic", front(46, 55.6), [13.2, 13.5], 3.8);
  lay(long, "marketArabic", front(45.6, 56), [11.6, 11.9], 1.5);
  // Two restaurants over the shops beside the north doors (SILICON-031).
  const flat = (
    what: Sign["what"],
    a: Point,
    b: Point,
    y: number,
    high: number,
  ) =>
    list.push({
      what,
      wide: Math.hypot(b[0] - a[0], b[1] - a[1]),
      high,
      at: (u, v) => [
        a[0] + (b[0] - a[0]) * (u + 0.5),
        y + v,
        a[1] + (b[1] - a[1]) * (u + 0.5),
      ],
    });
  flat("barbeque", [31.1, -92.9], [25.9, -89.9], 7, 0.75);
  flat("bosporus", [21.4, -88.5], [17, -88.7], 7, 0.85);
  return signs(list);
}

/** The two large white halls behind, under curved roofs of standing seams. */
function halls(m: Model) {
  const white = panels("#eceae4", 0.6, 24);
  const plain = panels("#dedcd5", 1.2, 9);
  for (const [s0, s1, d0, d1, top] of [
    [-30, 60, -90, -34, 27.3],
    [-96, -32, -84, -34.4, 27],
  ]) {
    const [cols, rows] = [2, 12];
    const roof = (u: number, v: number): Vec => {
      const [x, z] = spot(d0 + (d1 - d0) * v, s0 + (s1 - s0) * u);
      const edge = Math.min(v, 1 - v) * 2;
      return [x, top + 1.5 * Math.sin((edge * Math.PI) / 2) ** 0.4, z];
    };
    m.sheet(cols, rows, roof, white, [s1 - s0, d1 - d0]);
    const ring = [spot(d0, s0), spot(d1, s0), spot(d1, s1), spot(d0, s1)];
    m.tower(
      [
        { y: 8, p: ring },
        { y: top + 0.1, p: ring },
      ],
      plain,
      null,
    );
    for (const s of [s0, s1])
      m.sheet(
        12,
        1,
        (u, v) => {
          const [x, y, z] = roof(s === s0 ? 0 : 1, u);
          return [x, top + (y - top) * v, z];
        },
        plain,
      );
  }
  // The flat roof between the halls and the mesh round them.
  const deck = paint("#c9c6bd", 0.03);
  m.plate(
    {
      y: 17.5,
      p: [
        [-8, -106],
        [-47, -150],
        [-112, -106],
        [-141, -23],
        [-40, 114],
        [-12, 90],
        [-34, 58],
        [-93, -34],
      ],
    },
    deck,
  );
}

/** Chillers, air handlers and ducts, most of them behind the mesh. */
function machines(m: Model) {
  const grey = metal("#9aa0a4");
  const pale = paint("#c9c8c2");
  const blue = paint("#5d6f8c");
  const red = paint("#7c3f38");
  const duct = metal("#a9abab");
  const roll = dice(41);
  const turn = -Math.atan2(0.8, 0.6);
  const field = (
    [d0, d1]: [number, number],
    [s0, s1]: [number, number],
    y: number,
    count: number,
  ) => {
    for (let i = 0; i < count; i++) {
      const [d, s] = [
        d0 + (d1 - d0) * roll(),
        s0 + ((i + roll()) / count) * (s1 - s0),
      ];
      const [x, z] = spot(d, s);
      const kind = roll();
      const finish =
        kind < 0.45 ? grey : kind < 0.75 ? pale : kind < 0.93 ? blue : red;
      m.box(
        [x, y, z],
        [2.5 + roll() * 5, 1.4 + roll() * 2.2, 2 + roll() * 2.5],
        finish,
        turn,
      );
      if (roll() < 0.6) {
        const [u, v] = spot(d + (roll() - 0.5) * 6, s + 5 + roll() * 9);
        m.bar(
          [
            [x, y + 1.6, z],
            [u, y + 1.6, v],
          ],
          0.55,
          roll() < 0.15 ? red : duct,
          4,
        );
      }
    }
  };
  field([57, 73], [-66, 30], 15.4, 26);
  field([0, 28], [-56, 24], 16.4, 32);
  // Cooling towers in a row, the plant room and the water tank by the corner.
  const dark = metal("#4d5358");
  for (let i = 0; i < 4; i++) {
    const [x, z] = [-113.5 - i * 0.5, -60 - i * 5.8];
    m.box([x, 17.5, z], [5, 3.1, 5.2], pale, 0.06);
    m.box([x, 20.6, z], [4.6, 0.4, 4.8], dark, 0.06);
  }
  m.box([-79, 17.5, -99], [32, 2.6, 13], blue, 2.06);
  m.box([-91, 20.1, -104], [17, 2.1, 8], grey, 2.06);
  for (let i = 0; i < 18; i++) {
    const [u, v] = [roll(), roll()];
    m.box(
      [-82 + u * 60, 17.5, -88 - u * 36 + v * 20],
      [2 + roll() * 4, 1.2 + roll() * 2, 2 + roll() * 2],
      roll() < 0.5 ? grey : pale,
      0.63,
    );
  }
  for (let i = 0; i < 30; i++) {
    const [u, v] = [roll(), roll()];
    // On both sides of the vault, never on it.
    const beside = (i % 2 ? 9 : -9 - v * 16) + (i % 2 ? v * 7 : 0);
    m.box(
      [66 + u * 52 + 0.79 * beside, 15.6, 52 + u * 67 - 0.61 * beside],
      [2 + roll() * 4, 1.4 + roll() * 2, 2 + roll() * 3],
      roll() < 0.6 ? grey : pale,
      0.95,
    );
  }
}

function canopies(m: Model, glass: Skin) {
  canopy(m, glass, {
    at: [2, -94],
    out: [0.722, -0.692],
    front: [
      [24, 27, 8.8],
      [17, 30, 10.6],
      [9, 31, 14.2],
      [2, 30.5, 16.4],
      [-5, 28, 15.2],
      [-13, 24.5, 11.6],
      [-21, 20.5, 9.6],
      [-31, 16, 8.8],
      [-42, 12.4, 8.3],
    ],
    back: [
      [23, 15, 10],
      [16, 4, 11],
      [9, -2, 12],
      [2, -3, 12.4],
      [-6, 0, 12.2],
      [-13, 5, 11],
      [-21, 9.5, 9.4],
      [-31, 10.6, 8.7],
      [-42, 10.8, 8.2],
    ],
    arches: [
      [25.5, 10.5, 12.6],
      [21, 9.8, 12],
      [16.5, 9.1, 11.4],
      [12, 8.4, 10.8],
      [7.5, 7.7, 10.3],
    ],
    middle: 0.5,
    truss: 2.3,
    shops: [
      [
        [22.5, 21],
        [21.5, 15],
        [18.5, 10],
        [14, 6],
        [7.5, 3],
      ],
      [
        [-6.5, 3],
        [-11, 5.5],
        [-15, 7.2],
        [-21, 7.4],
        [-30, 7.5],
      ],
    ],
    hall: { from: 7, to: -6, out: 0.5, high: 11.4 },
    columns: [
      [16, 13],
      [11.5, 8.5],
      [-10, 9],
      [-14, 12.5],
    ],
  });
  canopy(m, glass, {
    at: [77, -4.5],
    out: [0.921, -0.391],
    front: [
      [-18, 16.6, 8.5],
      [-11, 19.5, 10.4],
      [-5, 21.5, 13.6],
      [1.5, 22, 15.6],
      [8, 21, 14.6],
      [15, 18.6, 11.4],
      [24, 17.4, 9.6],
      [34, 16.6, 8.9],
      [46, 15.6, 8.4],
    ],
    back: [
      [-17.5, 12, 9.4],
      [-11, 3, 11.4],
      [-5, -2, 12.4],
      [1.5, -4, 12.6],
      [8, -1, 12.2],
      [14, 6, 11],
      [23, 13.4, 9.4],
      [34, 13.9, 8.8],
      [46, 14.2, 8.3],
    ],
    arches: [
      [17.5, 10.5, 12.6],
      [13.4, 9.7, 12],
      [9.3, 8.9, 11.4],
      [5.2, 8.1, 10.9],
    ],
    middle: 1,
    truss: 2.2,
    shops: [
      [
        [-21.5, 13.5],
        [-18.5, 15],
        [-15, 15.4],
        [-12, 13],
        [-9.5, 8],
        [-6.5, 2.6],
      ],
      [
        [7.5, 2.6],
        [11, 5],
        [14, 8.5],
        [17, 11],
        [23, 11.2],
        [32, 11.1],
      ],
    ],
    hall: { from: 7, to: -6, out: 0, high: 11.2 },
    columns: [
      [-8, 9],
      [9.5, 8],
    ],
  });
  canopy(m, glass, {
    at: [112.6, 148.4],
    out: [0.591, 0.807],
    front: [
      [-17.5, 1.6, 11.6],
      [-12, 4.5, 12.4],
      [-7, 6.5, 14.8],
      [-3.5, 7, 16.2],
      [0.5, 6.8, 15.6],
      [6, 5.6, 12.8],
      [12, 4, 9.8],
      [17, 2.8, 8],
      [22, 1.6, 6.9],
    ],
    back: [
      [-17.5, -1.5, 11.5],
      [-12, -1.5, 12.2],
      [-7, -1.5, 14.4],
      [-3.5, -1.5, 15.6],
      [0.5, -1.5, 15],
      [6, -1.5, 12.4],
      [12, -1.5, 9.6],
      [17, -1.5, 7.9],
      [22, -1.5, 6.8],
    ],
    arches: [
      [6, 8.4, 14.3],
      [3, 7.6, 13.2],
    ],
    middle: -1.5,
    truss: 1.3,
    shops: [],
    hall: { from: 5.2, to: -5.2, out: -5.8, high: 10 },
  });
}
