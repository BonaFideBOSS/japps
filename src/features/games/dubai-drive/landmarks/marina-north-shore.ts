// The eastern shore below Dubai Marina Towers: Marinascape with its three
// towers, Ariyana, Bunyan, the northern Diamonds, the Marina hotel apartments,
// Trident Bayside and Time Place.
import {
  facade,
  grow,
  lamp,
  louvres,
  metal,
  oval,
  paint,
  type Vec,
} from "./coat";
import { boxy, Faces, panel, wall } from "./jlt-kit";
import type { Point } from "./kit";
import {
  arch,
  balconies,
  block,
  body,
  decked,
  fit,
  floors,
  from,
  ledge,
  looks,
  mast,
  middle,
  on,
  place,
  plot,
  type Side,
  type Strip,
  shop,
  sides,
  swell,
  type Tower,
} from "./marina-north-kit";

const HABTOOR: Point[] = [
  [786.4, -605.7],
  [801.2, -570.1],
  [823.1, -579.1],
  [808.3, -614.7],
];

/** Al Habtoor Tower: tan piers with blue panes and a quarter round of glass. */
export const habtoor: Tower = (m) => {
  const F = 3.5;
  const foot = 19;
  const top = 126;
  const tan = paint("#c5ad8c", 0.18);
  const { glass, deep } = looks(F);
  const blue = glass("#2a62a0", "#b5a184", 1.6, 0.14);
  const open = deep("#c5ad8c", "#2b2c2c", 0.32, 3.6, 0.1);
  const broad: Strip[] = [
    { w: 0.08, f: tan, z: 0.3 },
    { w: 0.1, f: blue, z: -0.2 },
    { w: 0.07, f: tan, z: 0.3 },
    { w: 0.12, f: open, z: -0.5 },
    { w: 0.05, f: tan, z: 0.3 },
    { w: 0.1, f: blue, z: -0.2 },
    { w: 0.05, f: tan, z: 0.3 },
    { w: 0.12, f: open, z: -0.5 },
    { w: 0.05, f: tan, z: 0.3 },
    { w: 0.1, f: blue, z: -0.2 },
    { w: 0.16, f: tan, z: 0.3 },
  ];
  const narrow: Strip[] = [
    { w: 0.14, f: tan },
    { w: 0.2, f: blue, z: -0.2 },
    { w: 0.32, f: open, z: -0.5 },
    { w: 0.2, f: blue, z: -0.2 },
    { w: 0.14, f: tan },
  ];
  body(m, HABTOOR, foot, top - 9, [broad, narrow], tan, tan, 247);
  for (const [k, s] of from(HABTOOR, 247).entries())
    decked(
      m,
      s,
      k % 2 ? narrow : broad,
      k % 2 ? [2] : [3, 7],
      floors(foot, F, 28, 1),
      1.4,
      tan,
      metal("#8aa4b4", 0.05),
    );
  // Steps on the roof, highest beside the round corner to the street.
  const [s] = from(HABTOOR, 247);
  for (const [a, b, y] of [
    [-0.3, 0.5, top - 5],
    [0.05, 0.5, top - 1],
  ])
    m.solid(plot(s, [a * s.w, b * s.w], [-22, -0.4]), top - 9, y, tan, tan);
  const c = HABTOOR[1];
  const round = oval(4.4, 4.4, 20).map(
    ([x, z]): Point => [c[0] + 1.9 + x, c[1] - 2.4 + z],
  );
  m.solid(
    round,
    0,
    top + 3,
    glass("#214f96", "#3e6590", 1.6, 0.1),
    paint("#9fb2c2"),
  );
};

const AVANT: Point[] = [
  [702.4, -597.5],
  [705.6, -589.6],
  [710.3, -581.4],
  [716.5, -573.6],
  [727.4, -565.6],
  [743, -580.8],
  [736.6, -591.1],
  [731.6, -597.5],
  [724.8, -603.1],
  [717, -607.9],
];

/** Avant Tower: two fans of balconies with a seam of glass between them. */
export const avant: Tower = (m) => {
  const F = 3.45;
  const foot = 21;
  const top = 101;
  const white = paint("#dcd8cc", 0.18);
  const { glass, deep } = looks(F);
  const seam = glass("#3a93b8", "#c3ccd0", 1.6, 0.08);
  const open = deep("#dcd8cc", "#2c3439", 0.32, 4.4, 0.03);
  const n = AVANT.length;
  // The narrow ends look north and south; both long sides are curved.
  const strip = (a: number, b: number, f: typeof open) =>
    wall(
      m,
      Array.from({ length: b - a + 1 }, (_, i) => AVANT[(a + i) % n]),
      foot,
      top,
      f,
    );
  strip(0, 4, open);
  strip(4, 5, seam);
  strip(5, 9, open);
  strip(9, 10, seam);
  for (const i of [4, 9]) {
    const s = sides(AVANT)[i];
    decked(
      m,
      s,
      [
        { w: 0.32, f: open },
        { w: 0.36, f: seam },
        { w: 0.32, f: open },
      ],
      [0, 2],
      floors(foot, F, 23, 0),
      1.9,
      white,
      null,
    );
    on(m, s, () => {
      for (const x of [-1, 1])
        panel(
          m,
          x > 0 ? s.w * 0.18 : -s.w / 2,
          x > 0 ? s.w / 2 : -s.w * 0.18,
          foot,
          top,
          0.08,
          open,
        );
      m.box([0, foot, 0.5], [0.4, top - foot + 4, 0.8], white);
    });
  }
  m.fine = true;
  const slab = new Faces();
  const out = grow(AVANT, 1.3);
  for (const y of floors(foot, F, 23, 0))
    for (const [a, b] of [
      [0, 4],
      [5, 9],
    ])
      slab.slab(
        [AVANT[a], ...out.slice(a, b + 1), AVANT[b]],
        y - 0.3,
        y + 0.8,
        true,
        y,
      );
  slab.into(m, white);
  m.fine = false;
  m.plate({ y: top, p: AVANT }, white);
  ledge(m, AVANT, top - 0.4, 1.4, 1.3, white);
  const c = middle(AVANT);
  m.box([c[0], top, c[1]], [9, 3.6, 15], louvres("#b9b7ae", 3, 0.4), 0.7);
  // The tower stands on round columns over the garden deck.
  for (const [x, z] of grow(AVANT, -2.4))
    m.bar(
      [
        [x, 11, z],
        [x, foot, z],
      ],
      1.05,
      paint("#cdb48c", 0.2),
      10,
    );
  m.solid(
    grow(AVANT, -4.5),
    11,
    foot,
    glass("#24323a", "#6f777b", 2, 0.06),
    white,
  );
};

const OCEANIC: Point[] = [
  [719.9, -519.9],
  [712.9, -523.1],
  [704.6, -524.9],
  [702.8, -515.4],
  [693.4, -513.7],
  [696.3, -505.9],
  [703.7, -493.8],
  [709.7, -488],
  [716.5, -484.2],
  [724.3, -482],
  [726.7, -493.6],
  [737.8, -498.7],
  [733.6, -505.6],
  [726.3, -514.2],
];

/** Oceanic Tower: green glass, thin round balconies, a silver drum with a mast. */
export const oceanic: Tower = (m) => {
  const F = 3.4;
  const foot = 20;
  const top = 112;
  const pale = paint("#c4cbc9", 0.16);
  const { glass, deep } = looks(F);
  const green = glass("#2f7f86", "#7da5a6", 1.6, 0.08);
  const open = deep("#b9c1bf", "#23343a", 0.2, 5, 0.02);
  const n = OCEANIC.length;
  const strip = (a: number, b: number, f: typeof open) =>
    wall(
      m,
      Array.from({ length: b - a + 1 }, (_, i) => OCEANIC[(a + i) % n]),
      foot,
      top,
      f,
    );
  strip(0, 2, open);
  strip(2, 5, green);
  strip(5, 9, open);
  strip(9, 11, green);
  strip(11, 14, open);
  m.fine = true;
  const slab = new Faces();
  const rail = new Faces();
  const out = grow(OCEANIC, 1.2);
  for (const y of floors(foot, F, 27, 1))
    for (const [a, b] of [
      [0, 2],
      [5, 9],
      [11, 14],
    ]) {
      const edge = Array.from(
        { length: b - a + 1 },
        (_, i) => out[(a + i) % n],
      );
      slab.slab([OCEANIC[a % n], ...edge, OCEANIC[b % n]], y - 0.25, y, true);
      rail.band(edge, y + 0.05, y + 1);
    }
  slab.into(m, pale);
  rail.into(m, metal("#6f9599", 0.05));
  m.fine = false;
  m.plate({ y: top, p: OCEANIC }, pale);
  ledge(m, OCEANIC, top - 0.4, 1, 1.3, pale);
  const c = middle(OCEANIC);
  const silver = metal("#cfd5d6", 0.5);
  m.solid(
    oval(9.4, 9.4, 28).map(([x, z]): Point => [c[0] + x, c[1] + z]),
    top,
    top + 6,
    green,
    silver,
  );
  m.solid(
    oval(7.4, 7.4, 28).map(([x, z]): Point => [c[0] + 1 + x, c[1] + z]),
    top + 6,
    top + 12,
    facade("#d7dcdd", "#4d6770", {
      pane: 1.4,
      storey: 6,
      band: 0.12,
      pier: 0.4,
      depth: 0.5,
    }),
    silver,
  );
  m.box([c[0] - 6, top, c[1]], [1.4, 15, 5], silver, 0.6);
  mast(m, [c[0] - 6, c[1]], top + 14, 138, 0.45);
  for (const [x, z] of grow(OCEANIC, -1.4))
    m.bar(
      [
        [x, 10, z],
        [x, foot, z],
      ],
      0.7,
      pale,
      8,
    );
  m.solid(
    grow(OCEANIC, -4),
    10,
    foot,
    glass("#23343a", "#6b7a7d", 2, 0.06),
    pale,
  );
};

/** Podium of Marinascape: the curved arcade of shops along the walk. */
const SCAPE: Point[] = [
  [693.4, -513.7],
  [696.3, -505.9],
  [703.7, -493.8],
  [709.7, -488],
  [716.5, -484.2],
  [724.3, -482],
  [726.7, -493.6],
  [737.8, -498.7],
  [733.6, -505.6],
  [726.3, -514.2],
  [719.9, -519.9],
  [712.9, -523.1],
  [709.5, -525.8],
  [709.5, -533],
  [712.6, -544.8],
  [749, -580.8],
  [783.3, -546.3],
  [804.2, -565],
  [801.2, -570.1],
  [823.1, -579.1],
  [808.3, -614.7],
  [797.5, -610.5],
  [775.3, -621.6],
  [752.4, -621.9],
  [724.6, -616.6],
  [702.7, -603.9],
  [688.3, -582.5],
  [678.9, -552],
  [673.2, -538.3],
  [679.5, -521.8],
];
export const marinascape: Tower = (m, signs) => {
  const stone = paint("#d6cebd", 0.22);
  const F = 10.6;
  m.solid(SCAPE, 0, F, stone, paint("#b8b09f"));
  ledge(m, SCAPE, F - 1, 1.2, 0.5, stone);
  const colours = [
    "#8d2a2a",
    "#2c5d3a",
    "#23282c",
    "#b0842c",
    "#234a78",
    "#3b3b3b",
  ];
  let n = 0;
  for (const s of sides(SCAPE)) {
    if (s.w < 5) continue;
    on(m, s, () => {
      const k = Math.max(1, Math.round(s.w / 6.5));
      const f = new Faces();
      for (let i = 0; i < k; i++) {
        const [x0, x1] = [
          -s.w / 2 + (i * s.w) / k,
          -s.w / 2 + ((i + 1) * s.w) / k,
        ];
        n++;
        panel(m, x0 + 0.6, x1 - 0.6, 0.1, 4, 0.05, shop("#4d4a42", "#4f6c6a"));
        panel(
          m,
          x0 + 1,
          x1 - 1,
          6,
          8.8,
          0.05,
          facade("#d6cebd", "#2f5f66", {
            pane: 1.6,
            storey: 2.8,
            band: 0.02,
            pier: 0.08,
            depth: 0.2,
          }),
        );
        block(f, [x0 - 0.45, x0 + 0.45], [0, F - 1], [0, 0.45]);
        if (n % 3) f.slab(boxy(x0 + 0.8, x1 - 0.8, 1.4), 5.5, 5.9, true);
        m.fine = true;
        panel(
          m,
          x0 + 0.9,
          x1 - 0.9,
          4.15,
          5.3,
          0.3,
          n % 4 ? paint(colours[n % 6], 0.6) : lamp(colours[n % 6], 0.4),
        );
        // Folding awnings over the terraces of the walk.
        if (s.heading > 200 || s.heading < 20)
          m.sheet(
            1,
            1,
            (u, v): Vec => [
              x0 + 0.8 + (x1 - x0 - 1.6) * u,
              3.3 + 0.8 * v,
              3 - 3 * v,
            ],
            paint(n % 2 ? "#e6dcc6" : "#7b2f2b", 0.2),
          );
        m.fine = false;
      }
      f.into(m, stone);
      // Terraces of the upper floor with hedges and glass balustrades.
      m.fine = true;
      new Faces()
        .band(
          [
            [-s.w / 2, -0.3],
            [s.w / 2, -0.3],
          ],
          F + 0.2,
          F + 1.2,
        )
        .into(m, metal("#9cb3b1", 0.05));
      m.fine = false;
    });
  }
  // Two storeys of flats step back over the shops, stone boxes with loggias.
  const upper: Point[] = [
    [752, -616],
    [728, -611],
    [735, -601],
    [748, -588],
    [768, -592],
    [785, -606],
    [775, -616],
  ];
  m.solid(
    upper,
    F,
    F + 7.6,
    facade("#d6cebd", "#3c5a60", {
      pane: 4.2,
      storey: 3.8,
      band: 0.3,
      pier: 0.34,
      depth: 1.1,
    }),
    stone,
  );
  signs.push(["MARINASCAPE", 13, "#7a5a34", sides(SCAPE)[22], 0, 9.2, 0.6]);
};

const ARIYANA_BASE: Point[] = [
  [860.5, -524.7],
  [842, -504.4],
  [857.3, -490.7],
  [883.4, -519.4],
];

/**
 * Ariyana Tower: a tan portal round blue glass towards the south-west, and
 * behind it a lower bow of glass and balconies towards Sheikh Zayed Road.
 */
export const ariyana: Tower = (m, signs) => {
  const F = 3.55;
  const top = 124;
  const tan = paint("#c7ad85", 0.18);
  const { glass, deep, punch } = looks(F);
  const navy = glass("#22395c", "#4c5b70", 1.6, 0.07);
  const open = deep("#c7ad85", "#2a2723", 0.3, 4.4, 0.05);
  const window = punch("#c7ad85", "#31455a", 3.1, 0.42, 0.52);
  const frame: Point[] = [
    [887.6, -528],
    [859, -553.6],
    [843.9, -539.6],
    [874, -512.6],
  ];
  const broad: Strip[] = [
    { w: 0.1, f: open, z: -0.4 },
    { w: 0.17, f: window },
    { w: 0.4, f: navy, z: -1.6, bow: 1.9 },
    { w: 0.17, f: window },
    { w: 0.1, f: open, z: -0.4 },
  ];
  const narrow: Strip[] = [
    { w: 0.1, f: tan },
    { w: 0.8, f: open, z: -0.4 },
    { w: 0.1, f: tan },
  ];
  // The portal fills the front nine metres, the bow the rest of the plan.
  const [p, q]: Point[] = [
    [880, -519.4],
    [850.5, -545.8],
  ];
  const portal: Point[] = [p, q, frame[2], frame[3]];
  body(
    m,
    portal,
    0,
    top - 8,
    [[{ w: 1, f: tan }], narrow, broad, narrow],
    tan,
    tan,
    42,
  );
  const bow = Array.from({ length: 13 }, (_, i): Point => {
    const t = i / 12;
    const out = 11.6 * (1 - Math.abs(2 * t - 1) ** 3);
    return [
      p[0] + (q[0] - p[0]) * t + 0.667 * out,
      p[1] + (q[1] - p[1]) * t - 0.745 * out,
    ];
  });
  const roof = top - 11;
  wall(m, bow.slice(0, 5), 5, roof, open);
  wall(m, bow.slice(4, 9), 5, roof + 1.4, navy);
  wall(m, bow.slice(8), 5, roof, open);
  m.plate({ y: roof, p: bow }, tan);
  m.fine = true;
  const [slabs, rails] = [new Faces(), new Faces()];
  for (const part of [bow.slice(0, 5), bow.slice(8)])
    balconies(
      slabs,
      rails,
      [part[0], ...part.map(([x, z]): Point => [x + 1, z - 1.1]), part[4]],
      floors(6, F, 30, 0),
    );
  slabs.into(m, tan);
  rails.into(m, metal("#8c979c", 0.05));
  m.fine = false;
  for (const [k, s] of from(portal, 42).entries()) {
    if (!k) continue;
    decked(
      m,
      s,
      k % 2 ? narrow : broad,
      k % 2 ? [1] : [0, 4],
      floors(6, F, 31, 0),
      1.3,
      tan,
      metal("#8c979c", 0.05),
    );
    if (k === 2)
      on(m, s, () => {
        // The portal closes above the glass.
        m.box([0, top - 8, -4.4], [s.w, 9, 8.8], tan);
        const f = new Faces();
        block(f, [-s.w * 0.24, s.w * 0.24], [top - 11, top - 8], [-1.4, 0.05]);
        f.into(m, tan);
      });
  }
  const [north] = from(portal, 310);
  on(m, north, () => m.box([0.4, top, -4], [7, 4.4, 7], tan));
  // Showrooms at street level and a two-storey hall behind.
  m.solid(grow(frame, 1), 0, 5.6, shop("#3a3732", "#4a5a60"), tan);
  ledge(m, grow(frame, 1), 5.4, 0.9, 0.4, tan);
  const hall = paint("#a5835c", 0.2);
  m.solid(ARIYANA_BASE, 0, 12, hall, paint("#9c8a70"));
  for (const s of from(ARIYANA_BASE, 222))
    on(m, s, () => {
      panel(m, -s.w / 2 + 1, s.w / 2 - 1, 0.1, 4.6, 0.05, shop());
      panel(
        m,
        -s.w / 2 + 2,
        s.w / 2 - 2,
        6.6,
        10.4,
        0.05,
        facade("#a5835c", "#3a3129", {
          pane: 3.4,
          storey: 3.8,
          band: 0.06,
          pier: 0.4,
          depth: 0.5,
        }),
      );
    });
  signs.push(["ARIYANA TOWER", 9, "#5d4a30", from(frame, 222)[0], 0, 6.4, 1.3]);
};

const BUNYAN: Point[] = [
  [782.3, -469.9],
  [801, -452],
  [826.8, -478.8],
  [808.1, -496.7],
];
const BUNYAN_BASE: Point[] = [
  [780.8, -437.3],
  [797.9, -455],
  [788.1, -464.3],
  [779.7, -455.5],
  [771.9, -463],
  [763.2, -454],
];

/** Bunyan Tower, 93 m: white slabs all round, a lattice roof on one corner. */
export const bunyan: Tower = (m, signs) => {
  const F = 3.7;
  const foot = 7.4;
  const top = 85;
  const cream = paint("#d5c9b2", 0.18);
  const { deep, punch } = looks(F);
  const open = deep("#dcd3c0", "#2b3136", 0.3, 4.6, 0.04);
  const window = punch("#d2c4a9", "#2f5069", 3.2, 0.5, 0.5);
  const broad: Strip[] = [
    { w: 0.2, f: window },
    { w: 0.8, f: open },
  ];
  const narrow: Strip[] = [
    { w: 0.68, f: window },
    { w: 0.32, f: open },
  ];
  body(m, BUNYAN, foot, top, [broad, narrow], cream, cream, 134);
  for (const [k, s] of from(BUNYAN, 134).entries())
    decked(
      m,
      s,
      k % 2 ? narrow : broad,
      [1],
      floors(foot, F, 21, 1),
      1.4,
      paint("#e1d9c7"),
      null,
    );
  m.solid(BUNYAN, 0, foot, shop("#5a5346", "#3f5964"), cream);
  ledge(m, BUNYAN, foot - 0.7, 1, 0.9, cream);
  // A blue box over the corner and an inclined grille along the roof edge.
  const [s] = from(BUNYAN, 134);
  on(m, s, () => {
    const h = s.w / 2;
    m.box([-h + 3.6, top, -3.6], [7.2, 7, 7.2], cream);
    panel(
      m,
      -h + 0.8,
      -h + 6.4,
      top + 1.6,
      top + 6.2,
      0.06,
      looks(2.3).glass("#24508a", "#c9c0ad", 1.4, 0.05),
    );
    const f = new Faces();
    for (let x = -h + 9; x <= h; x += 1.5) {
      m.bar(
        [
          [x, top + 0.4, 0.4],
          [x, top + 4.6, -4.4],
        ],
        0.11,
        paint("#e8e4d8", 0.3),
        4,
      );
      if (x + 1.5 > h) break;
    }
    for (const v of [0, 0.33, 0.66, 1])
      block(
        f,
        [-h + 9, h],
        [top + 0.4 + 4.2 * v, top + 0.6 + 4.2 * v],
        [0.3 - 4.8 * v, 0.5 - 4.8 * v],
      );
    f.into(m, paint("#e8e4d8", 0.3));
  });
  m.solid(BUNYAN_BASE, 0, 12.5, cream, paint("#b9ae99"));
  for (const q of sides(BUNYAN_BASE))
    if (q.w > 9)
      on(m, q, () =>
        panel(
          m,
          -q.w * 0.36,
          q.w * 0.36,
          6,
          10,
          0.05,
          facade("#d5c9b2", "#2b4d63", {
            pane: 2,
            storey: 4,
            band: 0.02,
            pier: 0.1,
            depth: 0.2,
          }),
        ),
      );
  signs.push(["BUNYAN TOWER", 8, "#574c3a", s, 0, 6.6, 1.2]);
};

const aluminium = paint("#d3d5d3", 0.18);
const sill = paint("#c2c5c4", 0.14);

/** Shop signs at the foot of the Diamonds, one board for every bay. */
function boards(m: Parameters<Tower>[0], s: Side, hue: string[], gap: number) {
  on(m, s, () => {
    const n = Math.max(2, Math.round(s.w / 7));
    const f = new Faces();
    panel(
      m,
      -s.w / 2 + 0.5,
      s.w / 2 - 0.5,
      0.1,
      3.5,
      0.1,
      shop("#3d4144", "#61777c"),
    );
    for (let i = 0; i < n; i++) {
      const x = -s.w / 2 + ((i + 0.5) * s.w) / n;
      const w = s.w / n / 2 - 0.3;
      if (Math.abs(x) > gap)
        panel(m, x - w, x + w, 3.6, 5.2, 0.3, lamp(hue[i % hue.length], 0.45));
      block(f, [x - w - 0.55, x - w - 0.05], [0, 5.6], [0, 0.35]);
    }
    f.into(m, aluminium);
  });
}

/** Marina Diamond with a swelling front of glass between stacked balconies. */
const bowed =
  (n: number, bowSide: Point[], plan: Point[], heading: number): Tower =>
  (m, signs) => {
    const F = 3.35;
    const foot = 5.8;
    const top = 5.8 + F * 19;
    const { glass, deep, punch } = looks(F);
    const blue = glass("#1f5f86", "#9fb4bd", 1.8, 0.12);
    const open = deep("#d0d2d0", "#6b6455", 0.36, 4, 0.12);
    const window = punch("#d3d5d3", "#2a6d84", 3.3, 0.5, 0.42);
    const face: Strip[] = [
      { w: 0.1, f: open },
      { w: 0.2, f: blue, z: -0.3 },
      { w: 0.4, f: open, z: 0.6 },
      { w: 0.2, f: blue, z: -0.3 },
      { w: 0.1, f: open },
    ];
    const [s] = from(bowSide, heading);
    on(m, s, () => {
      const f = new Faces();
      const slab = new Faces();
      const rail = new Faces();
      // The front swells by three metres; every stripe follows the curve.
      const at = (x: number) => 3.1 * (1 - ((2 * x) / s.w) ** 2);
      let x0 = -s.w / 2;
      face.forEach(({ w, f: look, z = 0 }, k) => {
        const x1 = x0 + w * s.w;
        const path = [0, 1, 2, 3, 4].map((i): Point => {
          const x = x0 + ((x1 - x0) * i) / 4;
          return [x, at(x) + z];
        });
        wall(m, path, foot, top, fit(look, x1 - x0));
        for (const e of [path[0], path[4]])
          f.quad(
            [e[0], foot, e[1] - 1.2],
            [e[0], foot, e[1]],
            [e[0], top, e[1]],
            [e[0], top, e[1] - 1.2],
          );
        if (k % 2 === 0) {
          m.fine = true;
          const out = path.map(
            ([x, v]): Point => [x, v + (k === 2 ? 0.9 : 1.5)],
          );
          for (const y of floors(foot, F, 19, k === 2 ? 0 : 1)) {
            slab.slab([path[0], ...out, path[4]], y - 0.45, y + 0.35, true, y);
            rail.band(out, y + 0.35, y + 1.05);
          }
          m.fine = false;
        }
        x0 = x1;
      });
      f.into(m, aluminium);
      m.fine = true;
      slab.into(m, sill, paint("#8d8f8d"));
      rail.into(m, metal("#4f86ad", 0.05));
      m.fine = false;
      // The parapet is a segment of a circle with a rail for the gondola.
      const rim = [-0.5, -0.25, 0, 0.25, 0.5].map(
        (t): Point => [t * s.w, at(t * s.w) + 0.4],
      );
      m.sheet(
        4,
        1,
        (u, v): Vec => {
          const [x, z] = rim[Math.round(u * 4)];
          return [x, top + v * (1.2 + 2.6 * (1 - (u * 2 - 1) ** 2)), z];
        },
        aluminium,
      );
      // Entrance under a rounded grey canopy with the name on it.
      f.slab(
        [[-6.4, 2], ...swell(-6.4, 6.4, 4.4, 1.4, 6), [6.4, 2]],
        4.1,
        5.7,
        true,
      );
      f.into(m, metal("#8f9496", 0.25));
      panel(m, -5.6, 5.6, 0, 4.1, 3.2, shop("#4d3b30", "#6e6150"));
    });
    const rest: Strip[] = [
      { w: 0.16, f: open, z: -0.4 },
      { w: 0.1, f: aluminium },
      { w: 0.5, f: window },
      { w: 0.1, f: aluminium },
      { w: 0.14, f: blue, z: -0.2 },
    ];
    body(
      m,
      plan,
      foot,
      top + 1.4,
      [[{ w: 1, f: aluminium }], rest, rest, rest],
      aluminium,
      paint("#a9aba9"),
      heading,
    );
    m.solid(plan, 0, foot, aluminium, aluminium);
    m.box(
      [middle(plan)[0], top + 1.4, middle(plan)[1]],
      [9, 3.2, 7],
      aluminium,
      s.turn,
    );
    for (const q of from(plan, heading).slice(1)) {
      decked(
        m,
        q,
        rest,
        [0],
        floors(foot, F, 19, 1),
        1.2,
        sill,
        metal("#4f86ad", 0.05),
      );
      boards(m, q, ["#c2262c", "#5b3a86", "#23272a", "#2d7a4a"], 0);
    }
    boards(m, s, ["#c2447e", "#4b3a86", "#1f1f22", "#c2262c"], 7);
    signs.push([`Marina Diamond ${n}`, 9.6, "#2c2e30", s, 0, 5, 6.1]);
  };

export const diamondFive = bowed(
  5,
  [
    [668.5, -383.5],
    [650.9, -364.3],
    [678.2, -339.6],
    [695.8, -358.7],
  ],
  [
    [668.5, -383.5],
    [650.9, -364.3],
    [678.2, -339.6],
    [695.8, -358.7],
  ],
  222,
);
export const diamondSix = bowed(
  6,
  [
    [603.7, -321.5],
    [592.6, -309.4],
    [620.6, -283.7],
    [631.8, -296.1],
  ],
  [
    [603.7, -321.5],
    [592.6, -309.4],
    [620.6, -283.7],
    [631.8, -296.1],
  ],
  42,
);

const THREE: Point[] = [
  [734.2, -435.2],
  [719.2, -417],
  [747.1, -394.2],
  [762.1, -412.4],
];

/** Marina Diamond 3: white fronts between corners of dark blue glass. */
export const diamondThree: Tower = (m, signs) => {
  const F = 3.35;
  const foot = 5.6;
  const top = 5.6 + F * 14;
  const { glass, deep, punch } = looks(F);
  const green = glass("#1f5a70", "#8d9d9c", 1.7, 0.14);
  const open = deep("#cdcfcb", "#5d5a50", 0.38, 4, 0.12);
  const window = punch("#cfd1cd", "#275a62", 3, 0.46, 0.44);
  const broad: Strip[] = [
    { w: 0.12, f: green },
    { w: 0.05, f: aluminium, z: 0.4 },
    { w: 0.12, f: green, z: 0.1 },
    { w: 0.42, f: window, z: 0.3 },
    { w: 0.12, f: green, z: 0.1 },
    { w: 0.05, f: aluminium, z: 0.4 },
    { w: 0.12, f: open, z: -0.3 },
  ];
  const narrow: Strip[] = [
    { w: 0.24, f: green },
    { w: 0.08, f: aluminium, z: 0.4 },
    { w: 0.36, f: open, z: -0.3 },
    { w: 0.08, f: aluminium, z: 0.4 },
    { w: 0.24, f: green },
  ];
  body(m, THREE, foot, top, [narrow, broad], aluminium, paint("#a4a7a4"), 309);
  for (const [k, s] of from(THREE, 309).entries()) {
    decked(
      m,
      s,
      k % 2 ? broad : narrow,
      k % 2 ? [6] : [2],
      floors(foot, F, 14, 1),
      1.1,
      sill,
      metal("#6b949a", 0.05),
    );
    on(m, s, () => {
      // The parapet rises a little along its length.
      const h = s.w / 2 + 0.3;
      const f = new Faces();
      f.quad(
        [-h, top - 0.4, 0.4],
        [h, top - 0.4, 0.4],
        [h, top + 2.8, 0.4],
        [-h, top + 1, 0.4],
      );
      f.quad(
        [-h, top - 0.4, -0.2],
        [-h, top + 1, -0.2],
        [h, top + 2.8, -0.2],
        [h, top - 0.4, -0.2],
      );
      f.quad(
        [-h, top + 1, 0.4],
        [h, top + 2.8, 0.4],
        [h, top + 2.8, -0.2],
        [-h, top + 1, -0.2],
      );
      f.into(m, aluminium);
    });
    boards(m, s, ["#23272a", "#c2262c", "#2d5f8a"], k ? 0 : 5);
  }
  m.solid(THREE, 0, foot, aluminium, aluminium);
  const [front] = from(THREE, 129);
  on(m, front, () => {
    const f = new Faces();
    f.slab(boxy(-5, 5, 3.6), 3.9, 5.5, true);
    f.into(m, metal("#8f9496", 0.25));
  });
  signs.push(["Marina Diamond 3", 9, "#2c2e30", front, 0, 4.7, 3.8]);
};

/** The low blocks beside Diamonds 3 and 5: three floors in white panels. */
export const annex: Tower = (m) => {
  const plan: Point[] = [
    [690.6, -364.2],
    [699, -373.7],
    [706.3, -367.4],
    [718.2, -381],
    [702.8, -394.3],
    [686.6, -376],
  ];
  m.solid(
    plan,
    0,
    13,
    facade("#d0d2d0", "#5c5a52", {
      pane: 4.6,
      storey: 4.2,
      band: 0.42,
      pier: 0.16,
      depth: 1.2,
    }),
    aluminium,
  );
  ledge(m, plan, 12.6, 1.2, 0.3, aluminium);
};

const SUITES: Point[] = [
  [600.3, -457.8],
  [586.9, -443.6],
  [616.6, -415.9],
  [629.5, -430.4],
];
const SUITES_BASE: Point[] = [
  [645.6, -421.8],
  [659.3, -437.3],
  [606.7, -484.2],
  [598.5, -486.6],
  [591.4, -484.2],
  [560.8, -449.7],
  [603.2, -412.4],
  [606.6, -416.2],
  [612.4, -411.2],
  [632.3, -433.5],
];

/** Marina hotel apartments, 102 m: ivory stone, two blue fins of glass, an arcade by the water. */
export const suites: Tower = (m, signs) => {
  const F = 3.6;
  const foot = 15;
  const top = 88;
  const ivory = paint("#d8cdb6", 0.2);
  const { glass, deep, punch } = looks(F);
  const blue = glass("#2a6c98", "#b8c4c4", 1.5, 0.1);
  const open = deep("#d8cdb6", "#33342f", 0.34, 4, 0.06);
  const window = punch("#d8cdb6", "#356e92", 2.9, 0.34, 0.36);
  const narrow: Strip[] = [
    { w: 0.32, f: open, z: -0.4 },
    { w: 0.12, f: blue, z: 0.3 },
    { w: 0.03, f: ivory, z: 1 },
    { w: 0.06, f: blue, z: 0.3 },
    { w: 0.03, f: ivory, z: 1 },
    { w: 0.12, f: blue, z: 0.3 },
    { w: 0.32, f: open, z: -0.4 },
  ];
  const broad: Strip[] = [
    { w: 0.14, f: open, z: -0.4 },
    { w: 0.72, f: window },
    { w: 0.14, f: open, z: -0.4 },
  ];
  body(m, SUITES, foot, top - 7, [narrow, broad], ivory, ivory, 313);
  const inner = grow(SUITES, -3);
  m.solid(
    inner,
    top - 7,
    top + 1,
    looks(4).glass("#255f86", "#6d8ea0", 1.7, 0.1),
    ivory,
  );
  ledge(m, inner, top + 0.6, 0.8, 0.5, ivory);
  for (const [k, s] of from(SUITES, 313).entries()) {
    decked(
      m,
      s,
      k % 2 ? broad : narrow,
      k % 2 ? [0, 2] : [0, 6],
      floors(foot, F, 18, 1),
      1.3,
      ivory,
      metal("#8ba8b5", 0.05),
    );
    if (k % 2 === 0)
      on(m, s, () => {
        const f = new Faces();
        for (const [x, y] of [
          [-2.6, top + 6],
          [-0.9, top + 9],
          [0.9, top + 9],
          [2.6, top + 6],
        ])
          block(f, [x - 0.4, x + 0.4], [top - 8, y], [-3, 1.1]);
        f.into(m, ivory);
      });
  }
  // The base has a colonnade by the water and a white front with square windows above.
  const white = paint("#e0dac9", 0.26);
  m.solid(SUITES_BASE, 0, foot, white, paint("#b9b2a1"));
  ledge(m, SUITES_BASE, 7, 0.8, 0.6, white);
  ledge(m, SUITES_BASE, foot - 0.8, 1.2, 0.5, white);
  for (const s of from(SUITES_BASE, 42))
    on(m, s, () => {
      if (s.w < 7) return;
      const n = Math.max(1, Math.round(s.w / 5.6));
      const [f, d] = [new Faces(), new Faces()];
      for (let i = 0; i < n; i++) {
        const x = -s.w / 2 + ((i + 0.5) * s.w) / n;
        const w = s.w / n;
        panel(
          m,
          x - w * 0.36,
          x + w * 0.36,
          0.1,
          4.4,
          0.05,
          shop("#3b3a35", "#4c6a6a"),
        );
        arch(f, d, x, 4.2, w * 0.72, 2.3, 0.04, 0.25, 6);
        for (const y of [8.6, 11.4])
          panel(m, x - 1.1, x + 1.1, y, y + 1.7, 0.05, paint("#37545c"));
        for (const u of [-0.5, 0.5])
          block(f, [x + u * w - 0.34, x + u * w + 0.34], [0, 7], [0, 0.6]);
      }
      f.into(m, white);
      d.into(m, paint("#34494a"));
      m.fine = true;
      for (let i = 0; i < n; i++) {
        const x = -s.w / 2 + ((i + 0.5) * s.w) / n;
        panel(
          m,
          x - 1.9,
          x + 1.9,
          4.5,
          5.4,
          0.32,
          i % 2 ? lamp("#a0302c", 0.4) : paint("#2f2d2a", 0.4),
        );
      }
      m.fine = false;
    });
  signs.push([
    "MARINA HOTEL APARTMENTS",
    14,
    "#6b5a3f",
    from(SUITES_BASE, 222)[0],
    8,
    13.4,
    0.6,
  ]);
};

const BAYSIDE: Point[] = [
  [521.1, -400.2],
  [522.3, -391.3],
  [528.5, -382.9],
  [536.6, -373.3],
  [545.1, -367],
  [555.9, -361.5],
  [566.5, -372.6],
  [562.9, -379.4],
  [552.3, -391.9],
  [537.9, -402.6],
  [527.9, -407.5],
];

/** Trident Bayside, 120 m: a leaf of green glass, white blades and a tall mast. */
export const bayside: Tower = (m, signs) => {
  const F = 3.4;
  const foot = 17;
  const top = 88;
  const white = paint("#dfe1dd", 0.22);
  const { glass, deep } = looks(F);
  const green = glass("#2f7d80", "#88aead", 1.6, 0.1);
  const open = deep("#aebfbc", "#1f393b", 0.22, 5, 0.02);
  const n = BAYSIDE.length;
  const strip = (a: number, b: number, f: typeof open, y0 = foot, y1 = top) =>
    wall(
      m,
      Array.from({ length: b - a + 1 }, (_, i) => BAYSIDE[(a + i) % n]),
      y0,
      y1,
      f,
    );
  strip(0, 1, green);
  strip(1, 5, open);
  strip(5, 6, green);
  strip(6, 9, open);
  strip(9, 11, green);
  m.fine = true;
  const slab = new Faces();
  const rail = new Faces();
  const out = grow(BAYSIDE, 1.3);
  for (const y of floors(foot, F, 21, 1))
    for (const [a, b] of [
      [1, 5],
      [6, 9],
    ]) {
      slab.slab(
        [BAYSIDE[a], ...out.slice(a, b + 1), BAYSIDE[b]],
        y - 0.25,
        y,
        true,
      );
      rail.band(out.slice(a, b + 1), y + 0.05, y + 1);
    }
  slab.into(m, paint("#c9d1ce"));
  rail.into(m, metal("#6d9a98", 0.05));
  m.fine = false;
  m.plate({ y: top, p: BAYSIDE }, white);
  ledge(m, BAYSIDE, top - 0.4, 1.2, 0.8, white);
  // One tall white blade folds over the end that faces the bridge.
  const [end] = from(BAYSIDE, 134);
  on(m, end, () => {
    const f = new Faces();
    f.quad(
      [-1, foot, 1.2],
      [1, foot, 1.2],
      [5.4, top + 9, 1.2],
      [3.4, top + 9, 1.2],
    );
    f.quad(
      [1, foot, 1.2],
      [1, foot, -1],
      [5.4, top + 9, -1],
      [5.4, top + 9, 1.2],
    );
    f.quad(
      [3.4, top + 9, 1.2],
      [5.4, top + 9, 1.2],
      [-9, top + 5, -7],
      [-10, top + 5, -7],
    );
    f.into(m, white);
  });
  const c = middle(BAYSIDE);
  const drum = (r: number) =>
    oval(r, r, 24).map(([x, z]): Point => [c[0] - 2 + x, c[1] + z]);
  m.solid(drum(9), top, top + 9, green, white);
  m.solid(drum(7.6), top + 9, top + 14.5, paint("#e5e6e2", 0.5), white);
  // The sail over the drum narrows to the foot of the mast.
  const f = new Faces();
  const [x, z] = [c[0] - 2, c[1]];
  for (const [u, v] of [
    [1, 0.5],
    [-1, -0.5],
  ]) {
    f.quad(
      [x + u * 6, top + 14.5, z + v * 6],
      [x, top + 14.5, z],
      [x, top + 25, z],
      [x, top + 25, z],
    );
  }
  f.quad(
    [x + 6, top + 14.5, z + 3],
    [x - 6, top + 14.5, z - 3],
    [x, top + 25, z],
    [x, top + 25, z],
  );
  f.into(m, louvres("#c9cfce", 3, 0.6));
  mast(m, [x, z], top + 14, 126, 0.45);
  // White stone portals in front of the green glass base.
  const base = grow(BAYSIDE, 6);
  m.solid(
    grow(base, -1.8),
    0,
    foot,
    looks(4.2).glass("#1f5552", "#6f8c89", 1.8, 0.08),
    white,
  );
  for (const s of sides(base)) {
    if (s.w < 6) continue;
    on(m, s, () => {
      const g = new Faces();
      const k = Math.max(1, Math.round(s.w / 8.5));
      for (let i = 0; i <= k; i++)
        block(
          g,
          [-s.w / 2 + (i * s.w) / k - 0.8, -s.w / 2 + (i * s.w) / k + 0.8],
          [0, foot - 0.4 - (i % 2) * 1.6],
          [-1.8, 0],
        );
      block(g, [-s.w / 2, s.w / 2], [foot - 3.4, foot - 0.8], [-1.8, -0.2]);
      g.into(m, white);
      panel(m, -s.w / 2 + 1, s.w / 2 - 1, 0.1, 4.4, -1.7, shop());
    });
  }
  signs.push([
    "TRIDENT BAYSIDE",
    9,
    "#4c5f60",
    from(base, 134)[0],
    0,
    foot - 2.2,
    0.2,
  ]);
};

const TIME: Point[] = [
  [473.3, -308.9],
  [454.4, -287.3],
  [481.1, -264.2],
  [500, -285.9],
];

/** Time Place, 158 m: a drum of blue glass between white walls of balconies. */
export const timePlace: Tower = (m, signs) => {
  const F = 3.95;
  const foot = 13;
  const top = 142;
  const cream = paint("#d9d5ca", 0.2);
  const { glass, deep, punch } = looks(F);
  const blue = glass("#1e4f7c", "#48718f", 1.6, 0.1);
  const open = deep("#d9d5ca", "#383833", 0.36, 4, 0.08);
  const window = punch("#d9d5ca", "#31485b", 5.2, 0.42, 0.6);
  const low: Strip[] = [
    { w: 0.12, f: cream, z: 0.3 },
    { w: 0.34, f: open, z: -0.3 },
    { w: 0.12, f: cream, z: 0.3 },
    { w: 0.3, f: open, z: -0.3 },
    { w: 0.12, f: cream, z: 0.3 },
  ];
  const high: Strip[] = [
    { w: 0.12, f: cream, z: 0.3 },
    { w: 0.34, f: blue, z: 0.1 },
    { w: 0.12, f: cream, z: 0.3 },
    { w: 0.3, f: open, z: -0.3 },
    { w: 0.12, f: cream, z: 0.3 },
  ];
  const back: Strip[] = [
    { w: 0.56, f: window },
    { w: 0.34, f: open, z: -0.3 },
    { w: 0.1, f: cream },
  ];
  body(m, TIME, 0, 104, [low, low, back, low], cream, null, 311);
  body(m, TIME, 104, top, [high, high, back, high], cream, cream, 311);
  ledge(m, TIME, 103.4, 1, 0.7, cream);
  const all = from(TIME, 311);
  for (const [k, s] of all.entries())
    if (k !== 2)
      decked(
        m,
        s,
        low,
        [1, 3],
        floors(foot, F, 23, 1),
        1.2,
        cream,
        metal("#92a5ad", 0.05),
      );
  on(m, all[0], () => {
    const f = new Faces();
    for (const [x0, x1] of [
      [-13, -6],
      [6, 13],
    ])
      block(f, [x0, x1], [top, top + 5], [-6, 0.3]);
    f.into(m, cream);
  });
  // The drum bulges from the corner over the water and ends above the roof.
  const c = place(all[0], [4.5, 0.5]);
  const drum = oval(7.4, 7.4, 28).map(([x, z]): Point => [c[0] + x, c[1] + z]);
  m.solid(drum, 5, 153, blue, cream);
  for (const y of [126, 132, 138, 144])
    m.solid(grow(drum, 0.9), y, y + 1, cream, cream);
  m.solid(
    grow(drum, 0.5),
    152.4,
    158,
    louvres("#c7ced1", 3, 0.7),
    paint("#9aa4a8"),
  );
  signs.push(["TIME PLACE", 9, "#3a3f44", all[2], -6, 12, 0.5]);
};

const PROMENADE: Point[] = [
  [372, -253.6],
  [396.4, -274.3],
  [424.6, -306],
  [440, -296.9],
  [454.4, -287.3],
  [473.3, -308.9],
  [462.1, -316.7],
  [430.2, -333.5],
  [413.3, -324.2],
  [391.7, -308],
  [377, -289.1],
  [361.2, -264.1],
];

/** White terraces of flats and shops that curve along the water beside Time Place. */
export const promenadeFlats: Tower = (m) => {
  const white = paint("#dddcd5", 0.24);
  m.solid(PROMENADE, 0, 10.4, white, paint("#b3b1a8"));
  ledge(m, PROMENADE, 5, 0.6, 0.7, white);
  ledge(m, PROMENADE, 10, 1, 0.4, white);
  for (const s of sides(PROMENADE))
    on(m, s, () => {
      if (s.w < 8) return;
      const n = Math.max(1, Math.round(s.w / 7.5));
      const f = new Faces();
      for (let i = 0; i < n; i++) {
        const x = -s.w / 2 + ((i + 0.5) * s.w) / n;
        const w = s.w / n / 2;
        panel(
          m,
          x - w + 0.6,
          x + w - 0.6,
          0.1,
          4.2,
          0.05,
          shop("#3b3d3c", "#4d666c"),
        );
        panel(
          m,
          x - w + 1,
          x + w * 0.2,
          6,
          9.4,
          0.05,
          facade("#dddcd5", "#3a5560", {
            pane: 1.7,
            storey: 3.4,
            band: 0.02,
            pier: 0.06,
            depth: 0.5,
          }),
        );
        for (const u of [0.42, 0.7])
          panel(
            m,
            x + w * u,
            x + w * (u + 0.16),
            6.6,
            8.6,
            0.05,
            paint("#3a4a50"),
          );
        f.slab(boxy(x - w + 0.7, x + w * 0.24, 1.6), 5.4, 6.8, true, 5.8);
        // A higher box on every second house.
        if (i % 2 === 0)
          block(f, [x - w + 0.8, x + w * 0.4], [10.4, 13.6], [-7, -1.2]);
      }
      f.into(m, white);
    });
};
