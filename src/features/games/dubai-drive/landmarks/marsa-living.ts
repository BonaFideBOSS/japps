// Marina Living behind Marina Diamond 2: a slab of dark stone with black letters at
// its top, before it a box of blue glass between black floors with timbered
// undersides; a stone podium with its name, a terrace with palms on it. After
// photographs from the street, December 2026. They show the eastern corner; the
// rest of the long fronts and the two sides away from the junction repeat it.
import { facade, metal, paint } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { curtain } from "./lake-kit";
import { clipped } from "./marsa-front";
import { before, clearRail, hung, sheet } from "./marsa-kit";
import { palm } from "./street-green";
import { pane, type Street } from "./street-kit";
import { letters } from "./street-signs";

const BASE: Point[] = [
  [-479.5, 988.1],
  [-524.5, 945.7],
  [-550.9, 973.5],
  [-511.4, 1010.6],
  [-495.8, 1009.6],
  [-480, 992.9],
];
/** The tower stands three metres nearer to Al Marsa Street than on the map. */
const SLAB: Point[] = [
  [-499.4, 991.7],
  [-531.6, 961],
  [-547, 977],
  [-515.1, 1007.5],
];

/** Storey, roof of the podium, top floor, roof of the glass box, top of the stone. */
const [F, DECK, HIGH, BOX, TOP] = [3.5, 16, 88.4, 92.4, 95.5];
/** How far floors and balconies stand before the stone. */
const OUT = 2.6;
const STONE = "#6b6b6f";
const stone = hung(STONE, 2.4, 2.65, 0.98, 0.07);
const black = paint("#232427", 0.04);
const timber = paint("#8a5636", 0.14);
const blue = facade("#23272d", "#2f5f98", {
  pane: 1.4,
  storey: F,
  band: 0.05,
  pier: 0.035,
  depth: 0.04,
});

/** Floors from the top one down to the terrace. */
const FLOORS = Array.from({ length: 22 }, (_, k) => HIGH - k * F);

/** Long front; balconies stand at the given places, glass between them. */
function long(m: Street, l: number, bays: Point[]) {
  const [x0, x1] = [2.8, l - 2.8];
  const [edge, soffit, rail] = [new Faces(), new Faces(), new Faces()];
  const wall = (a: number, b: number, z: number, y0: number, y1: number) =>
    curtain(
      m,
      [
        [a, z],
        [b, z],
      ],
      y0,
      y1,
      blue,
      HIGH,
    );
  // The box at the top is all glass, two rows high.
  m.box(
    [(x0 + x1) / 2, HIGH + 0.02, OUT / 2],
    [x1 - x0, BOX - HIGH, OUT - 0.1],
    paint("#2b3340", 0.05),
  );
  wall(x0, x1, OUT - 0.02, HIGH + 0.3, BOX - 0.15);
  for (const x of [x0 - 0.01, x1 + 0.01])
    m.box(
      [x, HIGH + 0.3, OUT / 2],
      [0.04, BOX - HIGH - 0.5, OUT],
      paint("#3a4a60", 0.06),
    );
  m.box(
    [(x0 + x1) / 2, BOX - 0.15, OUT / 2],
    [x1 - x0 + 0.2, 0.25, OUT + 0.2],
    black,
  );
  for (const y of FLOORS) {
    edge.slab(
      [
        [x0, 0],
        [x0, OUT + 0.1],
        [x1, OUT + 0.1],
        [x1, 0],
      ],
      y - 0.45,
      y + 0.05,
      true,
    );
    for (const [a, b] of bays) {
      soffit.quad(
        [a + 0.15, y - 0.47, 0.1],
        [b - 0.1, y - 0.47, 0.1],
        [b - 0.1, y - 0.47, OUT - 0.1],
        [a + 0.15, y - 0.47, OUT - 0.1],
      );
      if (y >= HIGH) continue;
      const path: Point[] =
        a < x0 + 0.1
          ? [
              [a + 0.05, 0],
              [a + 0.05, OUT],
              [b, OUT],
            ]
          : b > x1 - 0.1
            ? [
                [a, OUT],
                [b - 0.05, OUT],
                [b - 0.05, 0],
              ]
            : [
                [a, OUT],
                [b, OUT],
              ];
      clearRail(m, rail, path, [y], [0.05, 1.12], {
        hex: "#8c9aa4",
        body: 0.38,
      });
    }
  }
  // Glass between the balconies, and at their back.
  let x = x0;
  for (const [a, b] of [...bays, [x1, x1] as Point]) {
    if (a > x + 0.05) {
      wall(x, a, OUT - 0.25, DECK, HIGH);
      for (const s of [x, a])
        m.box(
          [s, DECK, OUT / 2 - 0.2],
          [0.08, HIGH - DECK, OUT - 0.2],
          paint("#2e3947", 0.05),
        );
    }
    if (b > a) wall(a, b, 0.12, DECK, HIGH);
    x = b;
  }
  edge.into(m, black);
  soffit.into(m, timber);
  rail.into(m, paint("#8d9294", 0.06));
}

/** Letters on the stone, cut off by the roof of the glass box below them. */
function crown(m: Street) {
  const dark = paint("#1f2023", 0.05);
  m.box([1.05, TOP - 6.7, 0.16], [0.85, 5.4, 0.3], dark);
  m.box([1.9, TOP - 6.7, 0.16], [1, 0.75, 0.3], dark);
  const f = new Faces();
  for (const x of [5, 8.9, 13]) {
    const [y0, y1, z] = [BOX, TOP - 0.8, 0.32];
    f.quad(
      [x - 1.35, y0, z],
      [x + 1.35, y0, z],
      [x + 0.75, y1, z],
      [x - 0.75, y1, z],
    );
  }
  for (const x of [17, 21.2]) {
    f.quad(
      [x - 1, BOX, 0.32],
      [x - 0.2, BOX, 0.32],
      [x - 0.2, TOP - 0.8, 0.32],
      [x - 1, TOP - 0.8, 0.32],
    );
    f.quad(
      [x - 0.2, TOP - 1.6, 0.32],
      [x + 1, TOP - 1.6, 0.32],
      [x + 1, TOP - 0.8, 0.32],
      [x - 0.2, TOP - 0.8, 0.32],
    );
  }
  f.into(m, dark);
}

/** Narrow end: black floors with glass rails, pale walls between the flats. */
function end(m: Street, l: number) {
  const [edge, rail] = [new Faces(), new Faces()];
  const [a, b] = [1.9, l - 1.9];
  curtain(
    m,
    [
      [a, 0.08],
      [b, 0.08],
    ],
    DECK,
    HIGH - 4.4,
    blue,
    HIGH,
  );
  for (const y of FLOORS.slice(1)) {
    const path: Point[] = [
      [a, 0],
      [a, 1.9],
      [b, 1.9],
      [b, 0],
    ];
    edge.slab(path, y - 0.45, y + 0.05, true);
    clearRail(m, rail, path, [y], [0.05, 1.12], { hex: "#7f98a4", body: 0.3 });
  }
  edge.into(m, black, paint("#5d4130", 0.06));
  rail.into(m, paint("#8d9294", 0.06));
  for (const x of [a + 0.4, l / 2, b - 0.4])
    m.box(
      [x, DECK, 0.75],
      [0.18, HIGH - 4.4 - DECK, 1.5],
      paint("#d8d6cf", 0.08),
    );
  // Black panels close the two highest storeys.
  m.box([l / 2, HIGH - 4, 0.6], [l - 1.4, TOP - HIGH + 4, 1.2], black);
}

/** Podium towards the junction: stone in broad courses, the name, dark louvres. */
function podium(m: Street, l: number) {
  m.box([2.35, DECK - 0.1, -1.6], [4.7, 1.7, 3.2], stone);
  letters(m, "MARINA", [5.3, 13.75, 0.02], 0, {
    color: "#1d1e20",
    high: 1.05,
    wide: 4.9,
    deep: 0.1,
    off: 0.02,
  });
  letters(m, "LIVING", [5.3, 12.4, 0.02], 0, {
    color: "#1d1e20",
    high: 1.05,
    wide: 4.3,
    deep: 0.1,
    off: 0.02,
  });
  // Openings with black louvres, one above the other, to the end of the wall.
  for (const y of [0.6, 5.6, 10.5])
    for (let x = 11.2; x + 4 < l; x += 6.4) {
      const high = y < 2 ? 4.2 : 4.4;
      m.box([x + 2, y, 0.01], [4, high, 0.1], paint("#1c1e22", 0.03));
      m.fine = true;
      for (let k = 0.3; k < high; k += 0.32)
        m.box([x + 2, y + k, 0.08], [3.9, 0.05, 0.05], paint("#34373c", 0.04));
      m.fine = false;
    }
  // Low wall, black fence with bowed gates, hedge.
  clipped(
    m,
    [
      [7, 2.2],
      [15, 2.2],
    ],
    0,
    { wide: 1, high: 1.5, hue: "#2f4a26" },
  );
  const iron = paint("#1b1c1e");
  m.fine = true;
  for (let x = -6; x < 6; x += 0.16)
    m.box(
      [x, 0, 2.4],
      [0.025, 1.7 + 0.5 * Math.abs(Math.sin((x * Math.PI) / 3)), 0.025],
      iron,
    );
  m.fine = false;
  for (const y of [0.2, 1.5]) m.box([0, y, 2.4], [12, 0.05, 0.05], iron);
}

/** Glass and a long flag at the corner towards Al Marsa Street. */
function corner(m: Street, l: number) {
  sheet(
    m,
    [0.8, l - 0.8],
    [4.4, 15.2],
    0.03,
    facade("#cfd0cc", "#4e6a78", {
      pane: 2.7,
      storey: 5,
      band: 0.12,
      pier: 0.1,
      depth: 0.25,
    }),
  );
  sheet(
    m,
    [0.8, l - 0.8],
    [0, 4],
    0.03,
    facade("#2a2c2f", "#3c4a52", {
      pane: 2.4,
      storey: 4,
      band: 0.03,
      pier: 0.05,
      depth: 0.05,
    }),
  );
  m.box([l / 2, 4, 0.9], [l, 0.35, 1.9], black);
  // The flag hangs from its hoist: red above, three stripes below.
  const [x, y, h] = [l - 1.6, 6.4, 8.6];
  m.box([x, y + h - 2.4, 0.4], [2.7, 2.4, 0.03], paint("#c1272d", 0.12));
  for (const [i, hue] of ["#101113", "#ecebe6", "#0c7a3e"].entries())
    m.box([x + (i - 1) * 0.9, y, 0.4], [0.9, h - 2.4, 0.03], paint(hue, 0.12));
  m.box([x, y + h, 0.4], [3, 0.06, 0.06], metal("#b9bcbc"));
}

export function marinaLiving(m: Street, place: (p: Point) => Point) {
  // Seen from three places at the junction the house stands so much further south.
  const near = ([x, z]: Point) => place([x + 3.1, z + 3.5]);
  const base = BASE.map(near);
  const slab = SLAB.map(near);
  m.solid(base, -0.4, DECK, stone, paint("#a7a49c", 0.05));
  m.solid(slab, DECK - 0.5, TOP, stone, paint("#6f6f72"));
  const n = slab.length;
  const side = (k: number, build: (l: number) => void) =>
    before(m, slab[k % n], slab[(k + 1) % n], build);
  side(0, (l) => {
    long(m, l, [
      [2.8, 5.5],
      [17.6, 21.2],
      [23.2, 26.8],
      [l - 5.5, l - 2.8],
    ]);
    crown(m);
  });
  side(2, (l) =>
    long(m, l, [
      [2.8, 5.5],
      [15, 21],
      [27, 33],
      [l - 5.5, l - 2.8],
    ]),
  );
  side(1, (l) => end(m, l));
  side(3, (l) => end(m, l));
  before(m, base[0], base[1], (l) => podium(m, l));
  before(m, base[4], base[5], (l) => corner(m, l));
  before(m, base[2], base[3], (l) => {
    sheet(
      m,
      [2, l - 2],
      [0, 4.4],
      0.03,
      facade("#2a2c2f", "#46545c", {
        pane: 3.2,
        storey: 4.4,
        band: 0.08,
        pier: 0.06,
        depth: 0.1,
      }),
    );
    for (const y of [5.4, 10.6])
      m.box([l / 2, y, 0.02], [l - 6, 4, 0.08], paint("#26282c", 0.04));
  });
  // Glass round the terrace, palms and shrubs behind it.
  const post = metal("#aeb2b2", 0.05);
  for (let k = 0; k < base.length; k++) {
    const [a, b] = [base[k], base[(k + 1) % base.length]];
    before(m, a, b, (l) => {
      const from = k === 0 ? 4.8 : 0.2;
      pane(
        m,
        [
          [from, DECK + 0.05, -0.25],
          [l - 0.2, DECK + 0.05, -0.25],
          [l - 0.2, DECK + 1.35, -0.25],
          [from, DECK + 1.35, -0.25],
        ],
        { hex: "#a9c9c2", body: 0.22 },
      );
      m.box([(from + l) / 2, DECK + 1.35, -0.25], [l - from, 0.05, 0.06], post);
    });
  }
  for (const [x, z, high] of [
    [-482.4, 991.8, 3.4],
    [-484.4, 994.4, 2.2],
    [-486.8, 997.2, 2.8],
  ]) {
    const [px, pz] = near([x, z]);
    palm(m, [px, DECK, pz], "washingtonia", { high });
  }
  before(m, base[0], base[1], (l) => {
    for (const x of [7, 10.6, 15, 19.5])
      m.box([x, DECK, -1.6], [1.5, 0.55, 0.8], paint("#4a4b4e", 0.05));
    clipped(
      m,
      [
        [6.4, -1.6],
        [l * 0.4, -1.6],
      ],
      DECK + 0.4,
      { wide: 0.6, high: 0.7, hue: "#5c7040" },
    );
  });
}
