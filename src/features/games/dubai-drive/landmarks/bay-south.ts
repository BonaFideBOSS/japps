// South of the canal, from DG1 to Hilton Garden Inn: O-14 and its neighbours,
// the office drums, and the concrete frames of what was being built in 2026.
import {
  base,
  cage,
  hoop,
  look,
  outlines,
  shaft,
  shrunk,
  skeleton,
  slope,
  wedge,
} from "./bay-build";
import {
  boxes,
  chance,
  cloth,
  even,
  fins,
  flanks,
  length,
  porch,
  portal,
  pushed,
  sign,
  spot,
  towards,
} from "./bay-kit";
import { LOWER, SOUTH } from "./bay-sites";
import {
  every,
  facade,
  grow,
  louvres,
  Model,
  metal,
  paint,
  panels,
} from "./coat";
import { DEEP, Faces, finish, name } from "./jlt-kit";
import type { Point } from "./kit";
import { cutOut, lined, type Way } from "./passage";

const WHITE = paint("#d6d6d2", 0.14);
const CREAM = paint("#d3c6ac", 0.14);
const GREY = paint("#a9aaa7", 0.12);
const POOLS = [342, 330];
/** Lanes below the podiums: along Ivory 1, before the Hyde, into the car park of the Bayz. */
const LANES: Way[] = [
  [
    [-170.9, 137],
    [-223.4, 93.5],
  ],
  [
    [553, -85.5],
    [508, -82.4],
  ],
  [
    [521.9, -16],
    [522.3, 9.1],
  ],
].map((line) => ({ line: line as Point[], half: 3.55, high: 4.9 }));

/** O-14, 106 m: a white shell with some thousand round holes. */
function o14(m: Model, plot: Point[], ring: Point[]) {
  base(m, plot, {
    top: 7,
    shops: 5,
    body: look("#7d8a90", "#2f4653", 3, 2, 0.1, 0.05, 0.1),
    trim: metal("#a7adaf"),
    back: 2,
    doors: [336, 157],
  });
  const line = even([...ring, ring[0]], 44);
  const loop = line.slice(0, -1);
  const shell = paint("#dcddd9", 0.2);
  // The parapet dips and rises around the edge.
  const rim = (i: number) => 101 + 4.7 * Math.cos((i / 44) * Math.PI * 4 + 0.6);
  m.sheet(
    44,
    1,
    (u, v) => {
      const i = Math.round(u * 44);
      const [x, z] = line[i];
      return [x, DEEP + (rim(i) - DEEP) * v, z];
    },
    shell,
  );
  m.sheet(
    44,
    1,
    (u, v) => {
      const i = Math.round((1 - u) * 44);
      const [x, z] = grow(loop, -0.9)[i % 44];
      return [x, 96 + (rim(i) - 96) * v, z];
    },
    shell,
  );
  m.plate({ y: 97, p: loop }, GREY);
  const holes = new Faces();
  const closed = [...ring, ring[0]];
  const long = length(closed);
  const step = 2.75;
  const n = Math.round(long / step);
  for (let r = 0; r * 2.35 < 96; r++)
    for (let k = 0; k < n; k++) {
      const y = 3.5 + r * 2.35;
      const d = ((k + (r % 2) / 2) * long) / n;
      const big = chance(k * 3 + 1, r) < 0.05;
      const size = big ? 1.75 : 0.55 + 0.75 * chance(k, r * 1.7) ** 0.8;
      if (!big && chance(r, k + 40) < 0.12) continue;
      const s = spot(closed, d);
      const t: Point = [s.n[1], -s.n[0]];
      const at = (a: number, q: number): [number, number, number] => {
        const x = Math.cos(a) * size * q;
        return [
          s.p[0] + t[0] * x + s.n[0] * 0.07,
          y + Math.sin(a) * size * 1.12 * q,
          s.p[1] + t[1] * x + s.n[1] * 0.07,
        ];
      };
      const c = (i: number) => at((i * Math.PI) / 4 + 0.39, 1);
      holes.quad(c(0), c(1), c(2), c(3));
      holes.quad(c(0), c(3), c(4), c(7));
      holes.quad(c(4), c(5), c(6), c(7));
    }
  holes.into(
    m,
    facade("#1b2228", "#23323d", {
      pane: 4,
      storey: 3.7,
      band: 0.02,
      pier: 0.02,
      depth: 0.02,
    }),
  );
}

export function lowerBank() {
  const at = outlines(LOWER);
  const m = new Model(800);
  o14(m, at("o14"), at("o14", 1));

  // XL Tower and DAMAC Business Tower: beige rings around green glass.
  const ring = look("#d0c6b0", "#22616b", 1.8, 3.9, 0.46, 0.02, 0.15);
  const seam = look("#5f9296", "#1f5f68", 1.6, 3.9, 0.06, 0.04, 0.05);
  for (const [k, y] of [
    ["xl", 113],
    ["damacBusiness", 114],
  ] as const) {
    base(m, at(k), {
      top: 17,
      shops: 5.5,
      body: look("#d0c6b0", "#6a6252", 7, 5.7, 0.62, 0.3, 0.4),
      trim: CREAM,
      back: 2.5,
      doors: [180, 350],
    });
    shaft(m, {
      ring: at(k, 1),
      y0: 17,
      y1: y,
      walls: (f) =>
        k === "damacBusiness"
          ? [
              {
                look:
                  f.long > 30
                    ? look("#d0c6b0", "#6d7f7e", 8, 3.9, 0.72, 0.7, 0.2)
                    : ring,
              },
            ]
          : [{ look: f.path.length > 4 ? ring : seam }],
      trim: CREAM,
      plant: 4,
      rim: 2,
    });
  }

  // Bay View Tower: a bowed blade of blue-green glass, white behind.
  base(m, at("bayView"), {
    top: 18,
    shops: 6,
    body: look("#d3d4d0", "#3a4a52", 7, 5.8, 0.6, 0.5, 0.3),
    trim: WHITE,
    back: 3,
    doors: POOLS,
  });
  const view = at("bayView", 1);
  const deep = look("#557f8c", "#1c4a5c", 1.6, 3.9, 0.07, 0.03, 0.05);
  shaft(m, {
    ring: view,
    y0: 18,
    y1: 98,
    walls: (f) => [
      {
        look:
          f.path.length > 3
            ? deep
            : look("#d3d4d0", "#2a5566", 5, 3.9, 0.3, 0.3, 0.2),
      },
    ],
    trim: WHITE,
    plant: 0,
    rim: 0,
  });
  wedge(m, view, 98, slope(view, 60, 99, 106), cloth(deep));

  // InterContinental Residences: blue bars between dark side walls.
  base(m, at("interconti"), {
    top: 13.4,
    shops: 5,
    body: look("#d3d2cc", "#4d5b63", 2.4, 8, 0.1, 0.4, 0.6),
    trim: WHITE,
    back: 3,
    doors: [150, 330],
  });
  shaft(m, {
    ring: at("interconti", 1),
    y0: 13.4,
    y1: 86,
    walls: (f) =>
      f.long > 28
        ? [
            {
              to: 0.12,
              look: look("#4c5156", "#454a50", 3, 3.5, 0.05, 0.05, 0.03),
            },
            {
              to: 0.88,
              look: look("#cfd2d1", "#2a4a72", 3.8, 3.5, 0.3, 0.1, 0.9),
              odd: look("#cfd2d1", "#3b5b80", 3.8, 3.5, 0.3, 0.2, 0.9),
            },
            { look: look("#4c5156", "#454a50", 3, 3.5, 0.05, 0.05, 0.03) },
          ]
        : [{ look: look("#565b60", "#2c3a48", 2.6, 3.5, 0.3, 0.6, 0.2) }],
    trim: WHITE,
  });

  // Millennium Binghatti: a relief of beige boxes with orange lines.
  base(m, at("binghatti"), {
    top: 21,
    shops: 6,
    body: louvres("#8f9294", 0.35, 3, 0.3),
    trim: GREY,
    back: 3,
    doors: [160, 337],
  });
  const box = look("#d3c7b2", "#57493c", 3.9, 3.35, 0.36, 0.28, 1.1);
  const bing = at("binghatti", 1);
  shaft(m, {
    ring: bing,
    y0: 21,
    y1: 95,
    walls: (f) =>
      f.long > 30
        ? [{ look: box, odd: box, deck: 1.1, up: 0.5 }]
        : [
            { to: 0.36, look: box },
            {
              to: 0.64,
              look: look("#dcdad4", "#cfccc5", 6, 10, 0.01, 0.01, 0.02),
              out: 0.6,
            },
            { look: box },
          ],
    trim: CREAM,
  });
  const stripes = new Faces();
  for (const f of flanks(bing))
    if (f.long < 30)
      for (const y of every(31, 90, 10))
        boxes(
          stripes,
          f.path,
          f.long * 0.36,
          f.long * 0.64,
          y,
          y + 0.7,
          0.7,
          false,
        );
  stripes.into(m, paint("#d9793a", 0.3));

  // DG1 Living: white waves, floor by floor.
  const plot = at("dg1");
  m.solid(
    plot,
    DEEP,
    6,
    facade("#77756f", "#4a565a", {
      pane: 3.2,
      storey: 4.55,
      band: 0.1,
      pier: 0.06,
      depth: 0.6,
    }),
    GREY,
  );
  for (const y of every(6, 22, 3.8))
    hoop(m, plot, y, 0.8 + 0.5 * Math.sin(y), 1.5, WHITE);
  m.solid(
    grow(plot, -1.5),
    6,
    25,
    facade("#8d8b86", "#33383a", {
      pane: 5,
      storey: 3.8,
      band: 0.1,
      pier: 0.05,
      depth: 1,
    }),
    paint("#c4c0b6"),
  );
  for (const [i, top, turn] of [
    [1, 80, 0],
    [2, 84, 2],
  ]) {
    const p = at("dg1", i);
    if (i === 1) {
      shaft(m, {
        ring: grow(p, -1.2),
        y0: 25,
        y1: top,
        walls: [{ look: look("#8a5f49", "#3b4348", 3, 3.4, 0.05, 0.1, 0.3) }],
        trim: WHITE,
        plant: 4,
      });
      for (const [r, y] of every(28, top, 3.4).entries())
        hoop(m, p, y, 0.6 + 0.8 * Math.sin(r * 0.55 + turn), 0.95, WHITE);
    }
  }
  for (const [k, i, top] of [
    [0, 5, 82],
    [1, 3, 74],
  ]) {
    const p = at("dg1", i);
    shaft(m, {
      ring: grow(p, -1),
      y0: 25,
      y1: top,
      walls: [{ look: look("#8a5f49", "#3b4348", 3, 3.4, 0.05, 0.1, 0.3) }],
      trim: WHITE,
      plant: 0,
    });
    for (const [r, y] of every(28, top, 3.4).entries())
      hoop(m, p, y, 1 + 0.9 * Math.sin(r * 0.5 + k * 2), 0.95, WHITE);
  }

  // West Wharf: navy glass in white frames, balconies wrap the corners.
  base(m, at("wharfP"), {
    top: 13.5,
    shops: 6,
    body: look("#cfd1d0", "#26415f", 7.5, 6.8, 0.2, 0.14, 1),
    trim: WHITE,
    back: 3,
    piers: 7.5,
    doors: [190, 12],
  });
  const wharf = at("wharf", 1);
  shaft(m, {
    ring: wharf,
    y0: 13.5,
    y1: 68,
    walls: (f) =>
      f.long > 20
        ? [
            {
              to: 0.4,
              look: look("#4f6a8a", "#1c365c", 1.8, 3.4, 0.06, 0.04, 0.06),
            },
            {
              look: look("#d0d2d1", "#2b3f58", 3.6, 3.4, 0.24, 0.05, 1.2),
              deck: 1.6,
              up: 0.6,
            },
          ]
        : [{ look: look("#4f6a8a", "#1c365c", 1.8, 3.4, 0.06, 0.04, 0.06) }],
    trim: WHITE,
    plant: 0,
  });
  hoop(m, wharf, 68, 1.6, 1.6, WHITE);
  shaft(m, {
    ring: shrunk(wharf, 0.66),
    y0: 69,
    y1: 73,
    walls: [{ look: look("#d0d2d1", "#2b3f58", 2, 4, 0.1, 0.1, 0.1) }],
    trim: WHITE,
    plant: 0,
  });
  hoop(m, shrunk(wharf, 0.66), 73, 2.2, 0.8, WHITE);

  // The Quayside, still a frame in August 2026.
  skeleton(m, at("quayside"), 0, 16, 4);
  skeleton(m, at("quayside", 1), 16, 72, 3.5, {
    until: 40,
    look: look("#b9b2a5", "#4d5254", 3.4, 3.5, 0.3, 0.2, 0.6),
  });

  // Waterfall Tower: violet glass and a white screen of scrolls at its foot.
  base(m, at("waterfall"), {
    top: 15,
    shops: 6,
    body: look("#d0ccc2", "#77736b", 1.4, 4.4, 0.2, 0.42, 0.4),
    trim: WHITE,
    back: 3,
    doors: [190, 12],
  });
  shaft(m, {
    ring: at("waterfall", 1),
    y0: 15,
    y1: 90,
    walls: (f) => {
      const dusk = look("#6a7088", "#333c5c", 1.6, 3.5, 0.08, 0.05, 0.08);
      return f.long > 24
        ? [
            { to: 0.36, look: dusk },
            {
              to: 0.64,
              look: look("#c9cbcb", "#3c4456", 3, 3.5, 0.3, 0.1, 1),
              deck: 1.2,
              up: 0.4,
            },
            { look: dusk },
          ]
        : [{ look: dusk }];
    },
    trim: metal("#7d8397"),
  });

  // Elite Business Bay: a broad stack of white decks over a white car park.
  base(m, at("elite"), {
    top: 19,
    body: look("#d3d4d1", "#3c4245", 7, 4, 0.55, 0.56, 0.5),
    trim: WHITE,
    back: 3,
    doors: [10, 190],
  });
  shaft(m, {
    ring: at("elite", 1),
    y0: 19,
    y1: 111,
    walls: (f) =>
      f.long > 24
        ? [
            {
              look: look("#d3d4d1", "#4b7180", 3.6, 3.4, 0.34, 0.05, 1.3),
              deck: 1.5,
              up: 0.45,
            },
          ]
        : [{ look: look("#d3d4d1", "#4b7180", 3, 3.4, 0.4, 0.5, 0.3) }],
    trim: WHITE,
  });

  // International Business Tower: a sail of blue glass over white ribbons.
  const ibt = at("ibt", 1);
  base(m, at("ibt"), {
    top: 17,
    shops: 5,
    body: look("#c9ccce", "#3a6480", 3, 6, 0.24, 0.08, 0.15),
    trim: WHITE,
    back: 3,
    doors: [165, 345],
  });
  shaft(m, {
    ring: ibt,
    y0: 17,
    y1: 74,
    walls: [{ look: look("#d3d6d8", "#2a5585", 4, 3.7, 0.42, 0.03, 0.15) }],
    trim: WHITE,
  });
  const sail = towards(flanks(ibt, 0.8), 183);
  const sheet = even(pushed(sail.path, 1.2), 12);
  m.sheet(
    12,
    1,
    (u, v) => {
      const i = Math.round(u * 12);
      const [x, z] = sheet[i];
      const top = 72 + 11 * (1 - i / 12) ** 1.4;
      return [x, 26 + (top - 26) * v, z];
    },
    cloth(look("#4f78ad", "#1d4a90", 1.6, 3.7, 0.05, 0.03, 0.04)),
  );
  return finish(
    m,
    0,
    name("DAMAC", 14, "#5c564a", [
      sign(towards(flanks(at("xl")), 182), 16, 14.5, 0.5),
      sign(towards(flanks(at("damacBusiness")), 160), 14, 14.5, 0.5),
    ]),
    name("O-14", 5, "#eef0ee", [
      sign(towards(flanks(at("o14")), 157), 10, 5.6, 0.7),
    ]),
  );
}

export function southBank() {
  const at = outlines(SOUTH);
  const m = new Model(800);

  // Volante: beige ribbons to the street, violet glass to the water.
  const tan = look("#cdbfa6", "#2d333b", 5, 3.95, 0.56, 0.03, 0.2);
  const violet = look("#565470", "#2e2b4c", 1.7, 3.95, 0.06, 0.03, 0.05);
  base(m, at("volante"), {
    top: 22,
    body: look("#bcae95", "#5a5244", 12, 5.3, 0.6, 0.3, 0.6),
    trim: CREAM,
    back: 2,
    doors: [140, 160],
  });
  for (const i of [1, 2])
    shaft(m, {
      ring: at("volante", i),
      y0: 22,
      y1: 145,
      walls: (f) => {
        const h = f.heading;
        if (f.long > 9 && (h > 250 || h < 70))
          return [
            { to: 0.4, look: violet },
            { to: 0.6, look: look("#c6c8c6", "#3b434a", 3, 3.95, 0.3, 0.1, 1) },
            { look: violet },
          ];
        return [{ look: tan }];
      },
      trim: CREAM,
      plant: 4,
    });

  // Volante 3: frame at full height, glass two thirds up on the front.
  skeleton(m, at("volante3"), 0, 16, 4);
  skeleton(m, at("volante3", 1), 16, 142, 3.7, {
    until: 86,
    look: look("#3a4148", "#22303d", 1.7, 3.7, 0.08, 0.05, 0.1),
  });
  // Eywa, Canal Heights 1 and 2, Canal Crown: bare floors in autumn 2026.
  skeleton(m, at("eywa"), 0, 20, 4);
  skeleton(m, at("eywa", 1), 20, 92, 3.6);
  for (const [k, i, y0, y1] of [
    ["canal1", 0, 0, 16],
    ["canal1", 1, 16, 95],
    ["canal2", 0, 0, 16],
    ["canal2", 1, 16, 95],
    ["canal2", 2, 16, 48],
    ["canalCrown", 0, 0, 16],
    ["canalCrown", 1, 16, 32],
    ["canalCrown", 2, 32, 88],
  ] as [Parameters<typeof at>[0], number, number, number][])
    skeleton(m, at(k, i), y0, y1, 3.6);
  // Binghatti Skyrise: three curved frames, some thirty floors each.
  for (const i of [2, 3, 4]) skeleton(m, at("skyrise", i), 0, 20.4, 3.4);
  for (const i of [5, 6, 7]) {
    const p = at("skyrise", i);
    skeleton(m, p, 20.4, 122.4, 3.4);
    m.solid(shrunk(p, 0.26, 0.5), 122.4, 134, paint("#8f887c"), GREY);
  }

  // Renaissance: brown louvres between grey stone, pale lines on the front.
  const ren = at("renaissance", 1);
  base(m, at("renaissance"), {
    top: 14,
    shops: 6,
    body: look("#8f9090", "#4b5357", 3, 4, 0.4, 0.3, 0.4),
    trim: GREY,
    back: 3,
    doors: [207, 131],
  });
  shaft(m, {
    ring: ren,
    y0: 10,
    y1: 88,
    walls: (f) =>
      f.long > 14
        ? [
            {
              to: 0.08,
              look: look("#9b9c9b", "#39434a", 2, 3.8, 0.3, 0.5, 0.2),
            },
            {
              to: 0.92,
              look: look("#7a5644", "#3c4850", 3.4, 3.8, 0.16, 0.4, 0.25),
              odd: look("#8a8b8a", "#3c4850", 3.4, 3.8, 0.16, 0.34, 0.25),
            },
            { look: look("#9b9c9b", "#39434a", 2, 3.8, 0.3, 0.5, 0.2) },
          ]
        : [{ look: look("#9b9c9b", "#39434a", 2.4, 3.8, 0.34, 0.5, 0.2) }],
    trim: GREY,
  });
  const lines = new Faces();
  for (const f of flanks(ren))
    if (f.long > 26)
      fins(
        lines,
        f.path,
        [0.44, 0.48, 0.52, 0.56].map((k) => k * f.long),
        7,
        91,
        0.7,
        0.35,
      );
  lines.into(m, WHITE);

  // Hilton Garden Inn and Holiday Inn: bowed bronze glass under tilted crowns.
  const bronze = look("#b9ab8d", "#5f6a6c", 1.6, 3.7, 0.16, 0.05, 0.08);
  const pale = look("#c9c0aa", "#4c585d", 3.2, 3.7, 0.24, 0.2, 0.4);
  for (const [k, tilt] of [
    ["hilton", 60],
    ["holiday", 270],
  ] as const) {
    const p = at(k, 1);
    base(m, at(k), {
      top: 13,
      shops: 6,
      body: look("#5b5f5f", "#3b4a50", 2.6, 6.6, 0.08, 0.05, 0.1),
      trim: metal("#b39a68"),
      back: 4,
      doors: [180, 0],
    });
    shaft(m, {
      ring: p,
      y0: 13,
      y1: 106,
      walls: (f) => [{ look: f.path.length > 3 ? bronze : pale }],
      trim: metal("#bfae88"),
      plant: 0,
      rim: 0,
    });
    hoop(m, p, 84, 0.35, 3.2, metal("#d0c5a8"));
    wedge(
      m,
      p,
      106,
      slope(p, tilt, 109, 121),
      panels("#8d7a58", 1.2, 6, 0),
      GREY,
      7,
    );
  }

  // Bayz: a pale grid folded around a tall white shaft.
  const bayz = at("bayz", 1);
  base(m, at("bayz"), {
    top: 19,
    body: look("#b9bab6", "#55595a", 5, 4.4, 0.5, 0.2, 0.4),
    trim: WHITE,
    back: 3,
    doors: [167],
  });
  // The canopy stands beside the way into the car park.
  const front = towards(flanks(at("bayz")), 347);
  porch(m, front, WHITE, {
    along: front.path[0][0] > 525 ? 7 : front.long - 7,
  });
  lined(m, grow(at("bayz"), -3), LANES[2]);
  shaft(m, {
    ring: bayz,
    y0: 19,
    y1: 112,
    walls: (f) => [
      {
        look:
          f.long > 16
            ? look("#cbccc8", "#454e54", 2.9, 3.45, 0.3, 0.26, 0.7)
            : look("#d0d1cd", "#59646a", 2.4, 3.45, 0.42, 0.6, 0.3),
      },
    ],
    trim: WHITE,
  });
  m.solid(shrunk(bayz, 0.24, 0.9), 112, 122, WHITE, GREY);

  // Sol Avenue: a white maze of frames, two storeys to a mesh.
  const sol = at("solAvenue", 1);
  const maze = look("#d8d8d3", "#4a4f52", 3.7, 3.4, 0.2, 0.24, 1.2);
  base(m, at("solAvenue"), {
    top: 11,
    shops: 5,
    body: look("#cfcfca", "#4c5356", 4, 5.6, 0.3, 0.12, 0.8),
    trim: WHITE,
    back: 3,
    doors: [222, 42],
  });
  shaft(m, {
    ring: sol,
    y0: 11,
    y1: 65.4,
    walls: (f) =>
      f.long > 24
        ? [{ look: maze, odd: { ...maze, pier: 0.5 } }]
        : [{ look: look("#d8d8d3", "#4a6d78", 3, 3.4, 0.4, 0.6, 0.3) }],
    trim: WHITE,
  });
  cage(m, sol, 65.4, 4.5, WHITE, 4, 0.6);

  // Sobha Ivory 1 and 2: stone with a hollow front of banded glass.
  for (const [k, y] of [
    ["ivory1", 66],
    ["ivory2", 66],
  ] as const) {
    const p = at(k, 1);
    base(m, at(k), {
      top: 13,
      body: look("#cbbfa8", "#7c7766", 4.4, 4, 0.5, 0.4, 0.3),
      trim: CREAM,
      back: 1.5,
      // A lane takes the room for a canopy on the other side of the first one.
      doors: k === "ivory1" ? [220] : [40, 220],
    });
    if (k === "ivory1") lined(m, grow(at(k), -1.5), LANES[0]);
    shaft(m, {
      ring: p,
      y0: 0,
      y1: y - 4,
      walls: (f) =>
        f.heading > 20 && f.heading < 60
          ? [
              {
                to: 0.2,
                look: look("#cfc5b0", "#2e4a58", 3, 3.9, 0.4, 0.44, 0.3),
              },
              {
                to: 0.8,
                look: look("#cfc5b0", "#1f4356", 1.8, 3.9, 0.3, 0.03, 0.1),
                out: -0.8,
              },
              { look: look("#cfc5b0", "#2e4a58", 3, 3.9, 0.4, 0.44, 0.3) },
            ]
          : [{ look: look("#cfc5b0", "#2e4a58", 3.6, 3.9, 0.52, 0.5, 0.3) }],
      trim: CREAM,
      plant: 4,
    });
    cage(m, p, y - 4, 5, CREAM, 4.4, 0.9);
  }

  // Hyde: blue glass and jagged white lines that glow at night.
  const hyde = at("hyde", 1);
  base(m, at("hyde"), {
    top: 19,
    body: look("#cfd0cc", "#59636a", 1.7, 6, 0.24, 0.55, 0.4),
    trim: WHITE,
    back: 3,
    doors: [352],
  });
  // Its canopy reaches over the drive before the doors.
  porch(m, towards(flanks(at("hyde")), 172), WHITE, { high: 5.05 });
  lined(m, grow(at("hyde"), -3), LANES[1]);
  shaft(m, {
    ring: hyde,
    y0: 19,
    y1: 95,
    walls: [{ look: look("#58769c", "#1f4478", 1.6, 3.6, 0.06, 0.03, 0.05) }],
    trim: WHITE,
    plant: 0,
  });
  const jag = new Faces();
  for (const f of flanks(hyde)) {
    if (f.long < 10) continue;
    for (const s of [0, 1])
      for (const [r, y] of every(22, 90, 7.2).entries()) {
        const w = f.long * (0.12 + 0.1 * chance(r, s + f.long));
        const [a, b] = s ? [f.long - w, f.long] : [0, w];
        portal(jag, f.path, [a, b], [y, y + 7.2], 0.5, 0.5);
      }
  }
  jag.into(m, paint("#dedfdc", 0.9));
  cage(m, hyde, 95, 6, WHITE, 6, 0.7);
  const row = finish(
    m,
    0,
    name("VOLANTE", 10, "#efe9da", [
      sign(towards(flanks(at("volante")), 150), 14, 14, 0.5),
    ]),
  );
  return cutOut(row, LANES, { whole: true });
}
