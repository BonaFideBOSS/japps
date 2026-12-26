// Millennium Place on Al Marsa Street: a dark glass tower whose north-eastern
// front wears a leaning white frame with open galleries, a black portal under
// it. Its foot is in marsa-millennium-foot.ts. After photographs from the street,
// December 2026; what stands behind Yacht Bay Tower in all of them, the right half
// of that front, and the two sides away from the street are drawn on.
import { facade, lamp, metal, paint } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { curtain } from "./lake-kit";
import { before, boxed, clearRail, hung, strips } from "./marsa-kit";
import { near as close, type Street } from "./street-kit";
import { letters } from "./street-signs";

export const EAST: Point = [-304.8, 785.3];
export const SOUTH: Point = [-316.9, 799];
const WEST: Point = [-354.4, 766.4];
const NORTH: Point = [-342.3, 752.6];

/** Height of a storey, foot of the lowest window seen, roof of the glass bay. */
const [F, ROW, ROOF] = [3.567, 8.9, 82.4];
/** A window is two panes high, the band over it as much as one pane. */
const PANE = F / 3;
const MAUVE = "#58525a";
const WHITE = hung("#dde1e6", 0.95, F, 0.5, 0.1);
const glass = facade("#3c383e", "#4f739f", {
  pane: 0.95,
  storey: PANE,
  band: 0.045,
  pier: 0.05,
  depth: 0.03,
});
const dark = facade(MAUVE, "#3c5878", {
  pane: 1.9,
  storey: F,
  band: 0.33,
  pier: 0.03,
  depth: 0.06,
});
const black = paint("#17181a", 0.03);

/** The white frame leans: its left edge and its inner edge at a height. */
const outer = (y: number) => 5.2 - (y - 23) * 0.0525;
const inner = (y: number) => outer(y) + 3.5;
/** How far the frame stands before the glass. */
const OUT = 1.4;
/** Right end of the galleries, end of the white wall. */
const [G, END] = [28, 31];
const crown = (x: number) => 93.5 - 0.158 * (x - 1.4);

/** Bands of dark panels between the windows from x0 to x1. */
function bands(m: Street, x0: number, x1: number, from: number) {
  for (let k = from; k < 20; k++) {
    const y = ROW + k * F + 2 * PANE;
    m.box(
      [(x0 + x1) / 2, y, 0.09],
      [x1 - x0, k === 19 ? ROOF - y : PANE, 0.1],
      paint(MAUVE, 0.05),
    );
  }
}

/** The front towards the station, metres from the corner at the street. */
function front(m: Street, l: number) {
  const path: Point[] = [
    [0, 0.05],
    [l, 0.05],
  ];
  curtain(m, path, 0, ROOF, glass, ROW - 3 * F);
  bands(m, 0, l, -1);
  const f = new Faces();
  const wall = (
    x0: (y: number) => number,
    x1: (y: number) => number,
    y0: number,
    y1: number,
  ) =>
    f.quad(
      [x0(y0), y0, OUT],
      [x1(y0), y0, OUT],
      [x1(y1), y1, OUT],
      [x0(y1), y1, OUT],
    );
  const right = () => G;
  // The leaning pier, then white bands and dark galleries by turns.
  const [low, top] = [14.6, 83.5];
  wall(outer, inner, low, top);
  wall(
    () => G,
    () => END,
    low,
    top,
  );
  const hand = new Faces();
  const back = new Faces();
  for (let k = 0; k < 20; k++) {
    const [y0, y1] = [12.18 + k * F, 13.67 + k * F];
    if (k > 0) wall(inner, right, y0, y1);
    if (k === 0) wall(inner, right, 15.4, 15.8);
    const from = k ? y1 : 15.8;
    const path: Point[] = [
      [inner(from), 0],
      [inner(from), OUT],
      [G, OUT],
      [G, 0],
    ];
    f.slab(path, from - 0.02, from, true);
    hand.rails(
      [
        [inner(from), OUT - 0.1],
        [G, OUT - 0.1],
      ],
      [from + 0.18, from + 0.42, from + 0.66],
      0.05,
    );
    back.quad(
      [inner(from), from, 0.12],
      [G, from, 0.12],
      [G, y0 + F, 0.12],
      [inner(y0 + F), y0 + F, 0.12],
    );
  }
  // The house goes on behind the topmost gallery.
  m.box([16, ROOF - 2, -3], [28, 4.4, 6], black);
  back.into(
    m,
    facade("#33343a", "#26303a", {
      pane: 2.4,
      storey: F,
      band: 0.1,
      pier: 0.12,
      depth: 0.25,
    }),
  );
  // The crown: a wall with a slanting edge that stands free over the roof.
  const up = outer(crown(1.4));
  f.quad(
    [outer(top), top, OUT],
    [END, top, OUT],
    [END, crown(END), OUT],
    [up, crown(up), OUT],
  );
  f.quad(
    [END, top, OUT - 0.6],
    [outer(top), top, OUT - 0.6],
    [up, crown(up), OUT - 0.6],
    [END, crown(END), OUT - 0.6],
  );
  f.quad(
    [up, crown(up), OUT],
    [END, crown(END), OUT],
    [END, crown(END), OUT - 0.6],
    [up, crown(up), OUT - 0.6],
  );
  // Its thickness at both ends.
  f.quad(
    [outer(low), low, 0],
    [outer(low), low, OUT],
    [up, crown(up), OUT],
    [up, crown(up), 0],
  );
  f.quad(
    [END, low, OUT],
    [END, low, 0],
    [END, crown(END), 0],
    [END, crown(END), OUT],
  );
  f.into(m, WHITE, paint("#8f949a", 0.05));
  hand.into(m, paint("#232529"));
  // A line of blue light runs up the leaning edge.
  m.bar(
    [
      [outer(low) - 0.05, low, OUT + 0.02],
      [up - 0.05, crown(up), OUT + 0.02],
    ],
    0.05,
    lamp("#4a5cff", 0.9),
    4,
  );
  mark(m);
  // Rail of the window cleaners along the crown and round the corner of the bay.
  const steel = metal("#c9cccd", 0.05);
  m.fine = true;
  m.bar(
    [
      [up - 0.5, 89.4, OUT + 0.45],
      [END, 85.6, OUT + 0.45],
    ],
    0.05,
    steel,
    5,
  );
  for (const y of [ROOF + 0.3, ROOF + 0.9])
    m.bar(
      [
        [3, y, 0.5],
        [-0.6, y, 0.5],
        [-0.6, y, -6],
      ],
      0.045,
      steel,
      5,
    );
  m.fine = false;
  // Balconies further on.
  const [edge, rail] = [new Faces(), new Faces()];
  const floors = Array.from({ length: 20 }, (_, k) => 9.9 + k * F);
  const row: Point[] = boxed(33, 41, 1.4);
  strips(edge, rail, row, floors, { low: 0.3, high: 0.1, rail: 0.1 });
  clearRail(m, rail, row, floors, [0.1, 1.06]);
  edge.into(m, paint("#a7a99f", 0.08), paint("#7d7f78", 0.05));
  rail.into(m, paint("#c6cacb", 0.08));
  portal(m);
}

/** Sign of blue bars and the name on the white crown. */
function mark(m: Street) {
  const blue = paint("#45a9d9", 0.7);
  const z = OUT + 0.06;
  for (const [x, w, h] of [
    [2.72, 0.42, 2.5],
    [3.14, 0.3, 1.7],
    [3.52, 0.34, 1.35],
    [3.9, 0.3, 1.7],
    [4.34, 0.42, 2.5],
  ])
    m.box([x, 85.1, z], [w, h, 0.12], blue);
  m.box([3.53, 85.1, z], [2, 0.5, 0.12], blue);
  letters(m, "MILLENNIUM PLACE", [15.4, 86.3, OUT + 0.02], 0, {
    color: "#3d434a",
    high: 1.25,
    wide: 19.6,
    off: 0.08,
    deep: 0.12,
    light: "front",
  });
}

/** Black portal before the lower storeys, a white band with letters on its slope. */
function portal(m: Street) {
  const z = 3.1;
  const f = new Faces();
  const ink = new Faces();
  type Two = [number, number];
  const plate = (g: Faces, [a, b, c, d]: Two[], z0 = z) => {
    g.quad([...a, z0], [...b, z0], [...c, z0], [...d, z0]);
  };
  // White band up the slope and along the top, folded back at its lower end.
  plate(f, [
    [4.3, 12],
    [5.2, 12],
    [9.4, 20.3],
    [8.6, 21.7],
  ]);
  plate(f, [
    [9.4, 20.3],
    [17, 20.3],
    [17, 21.7],
    [8.6, 21.7],
  ]);
  plate(
    f,
    [
      [4.3, 12],
      [4.9, 12],
      [6.2, 14.4],
      [5.4, 14.2],
    ],
    z - 0.5,
  );
  f.quad([8.6, 21.7, z], [17, 21.7, z], [17, 21.7, 0], [8.6, 21.7, 0]);
  f.quad([4.3, 12, 0], [4.3, 12, z], [8.6, 21.7, z], [8.6, 21.7, 0]);
  f.quad([17, 20.3, z], [17, 20.3, 0], [17, 21.7, 0], [17, 21.7, z]);
  f.into(m, hung("#e2e4e6", 1.3, 1.45, 0.98, 0.12));
  // The black slope under it, the posts and the ceiling.
  const b = z - 0.05;
  plate(
    ink,
    [
      [4.6, 12.2],
      [7.4, 12.2],
      [7.7, 16.1],
      [7.1, 16.6],
    ],
    b,
  );
  plate(
    ink,
    [
      [7.1, 16.6],
      [7.7, 16.1],
      [9.9, 19.2],
      [9.4, 20.4],
    ],
    b,
  );
  ink.quad([4.6, 12.2, 0], [7.4, 12.2, 0], [7.4, 12.2, b], [4.6, 12.2, b]);
  ink.quad([7.4, 12.2, b], [7.4, 12.2, 0], [7.7, 16.1, 0], [7.7, 16.1, b]);
  ink.quad([7.7, 16.1, b], [7.7, 16.1, 0], [9.9, 19.2, 0], [9.9, 19.2, b]);
  ink.quad([9, 20.3, 0], [17, 20.3, 0], [17, 20.3, b], [9, 20.3, b]);
  ink.into(m, black);
  for (const x of [10.45, 16.4])
    m.box([x, 5.2, z - 0.7], [1.1, 15.2, 1.3], black);
  const rod = paint("#d5d8da", 0.1);
  for (let i = 0; i < 5; i++)
    m.bar(
      [
        [7.45, 8.4 + i * 1.75, 1.9],
        [9.9, 11 + i * 1.75, 1.9],
      ],
      0.05,
      rod,
      5,
    );
  // Letters that climb with the band; seen from the side they cannot be read,
  // so the name of the house stands here.
  m.at(6.9, 16.95, z + 0.02, 0, () =>
    close(m, () => {
      const word = "MILLENNIUM PLACE";
      [...word].forEach((c, i) => {
        if (c === " ") return;
        const t = (i - (word.length - 1) / 2) * 0.42;
        letters(m, c, [t * 0.42, t * 0.905, 0], 0, {
          color: "#24272b",
          high: 0.52,
          off: 0.05,
          deep: 0.12,
        });
      });
    }),
  );
  for (const x of [12, 14.4])
    m.box([x, 20.2, 1.5], [0.3, 0.1, 0.3], lamp("#ffe9c4", 1));
}

export function millenniumTower(m: Street, near: (p: Point) => Point) {
  const [e, s, w, n] = [EAST, SOUTH, WEST, NORTH].map(near);
  m.solid([n, w, s, e], -0.3, ROOF, dark, paint("#77777a"));
  before(m, e, n, (l) => front(m, l));
  before(m, s, e, (l) => {
    // Towards the street: one skin of dark glass, level bars over the bakery.
    const path: Point[] = [
      [0, 0.05],
      [l, 0.05],
    ];
    curtain(m, path, 3, 7.8, glass, 3);
    curtain(m, path, 7.8, ROOF, glass, ROW - 3 * F);
    bands(m, 0, l, 0);
    for (let i = 0; i < 6; i++)
      m.box(
        [l / 2, 2.95 + i * 0.95, 0.1],
        [l, i ? 0.07 : 0.12, 0.12],
        paint("#1b1c1e"),
      );
  });
  // Plant room and the frame of the cradle behind the crown.
  const mid: Point = [(e[0] + w[0]) / 2, (e[1] + w[1]) / 2];
  m.at(mid[0], ROOF, mid[1], Math.atan2(e[1] - n[1], n[0] - e[0]), () => {
    m.box([2, 0, 0], [18, 3.4, 9], paint("#8d8f92", 0.05));
    m.box([-12, 0, 1], [6, 2.2, 5], metal("#a3a6a8"));
    for (const x of [-19, -14, 14, 19])
      m.box([x, 0, -6.5], [2.4, 1.5, 1.6], metal("#b2b5b6"));
  });
}
