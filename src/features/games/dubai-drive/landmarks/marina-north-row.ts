// The row between Al Marsa Street and Dubai Harbour: Le Rêve, Elite Residence,
// Marina Crown, Ocean Heights and the Tamani hotel.
import {
  facade,
  grow,
  lamp,
  ledges,
  louvres,
  metal,
  oval,
  paint,
  rect,
  turned,
  type Vec,
  weave,
} from "./coat";
import { Faces, panel, wall } from "./jlt-kit";
import type { Point } from "./kit";
import {
  arc,
  arch,
  balconies,
  block,
  body,
  climb,
  decked,
  each,
  fit,
  floors,
  from,
  hoop,
  ledge,
  looks,
  mast,
  middle,
  on,
  type Strip,
  shop,
  sized,
  swell,
  type Tower,
  veil,
} from "./marina-north-kit";

/** Le Rêve, 210 m: sand and glass in bands, balconies on a rounded end. */
export const leReve: Tower = (m, signs) => {
  const F = 3.9;
  const foot = 13.5;
  const top = 200;
  const { ribbon, glass, deep } = looks(F);
  const sand = paint("#cdb993", 0.16);
  const band = ribbon("#cdb993", "#2c4a68", 0.5, 2.6);
  const blue = glass("#20446e", "#3c4a58", 1.5, 0.07);
  const open = deep("#d5cbb4", "#14243a", 0.2, 5, 0.02);
  // Two flat sides, a round end to the sea and a flat one to the street.
  const [n, w, s, e]: Point[] = [
    [790.1, -1264.8],
    [772.3, -1243.9],
    [804, -1217.2],
    [821.8, -1238],
  ];
  const nose: Point[] = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8;
    const out = 7.6 * (1 - (t * 2 - 1) ** 2);
    return [
      n[0] + (w[0] - n[0]) * t - out * 0.76,
      n[1] + (w[1] - n[1]) * t - out * 0.65,
    ];
  });
  const ring = [e, ...nose, s];
  m.plate({ y: top, p: ring }, sand);
  const side: Strip[] = [
    { w: 0.8, f: band },
    { w: 0.2, f: blue, z: -0.4 },
  ];
  const walls = from([e, n, w, s], 40);
  const long = (k: number, strips: Strip[]) =>
    on(m, walls[k], () => {
      let x = -walls[k].w / 2;
      for (const { w: share, f, z = 0 } of strips) {
        const x1 = x + share * walls[k].w;
        panel(m, x, x1, foot, top, z, fit(f, x1 - x));
        x = x1;
      }
    });
  long(0, side);
  long(2, side.slice().reverse());
  on(m, walls[3], () => {
    const h = walls[3].w / 2;
    panel(m, -h, h, foot, top, 0, blue);
    panel(m, -h * 0.5, h * 0.5, foot, top - 8, 0.1, open);
  });
  wall(m, nose.slice(0, 2), foot, top, blue);
  wall(m, nose.slice(1, 8), foot, top, open);
  wall(m, nose.slice(7), foot, top, blue);
  // Slabs in two halves on either side of a white mast.
  m.fine = true;
  const slab = new Faces();
  const rim = nose.map((p, i): Point => {
    const [a, b] = [nose[Math.max(0, i - 1)], nose[Math.min(8, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [
      p[0] - ((b[1] - a[1]) / l) * -1.5,
      p[1] - ((b[0] - a[0]) / l) * 1.5,
    ].map((v, k) => 2 * p[k] - v) as Point;
  });
  balconies(
    slab,
    null,
    [nose[1], ...rim.slice(1, 8), nose[7]],
    floors(foot, F, 47, 1),
    { high: 0.4, thick: 0.35 },
  );
  slab.into(m, paint("#e1d8c4"), paint("#8f8672"));
  m.fine = false;
  const tip = rim[4];
  m.bar(
    [
      [tip[0], foot, tip[1]],
      [tip[0], top + 4, tip[1]],
    ],
    0.45,
    paint("#e9e5da", 0.2),
    8,
  );
  // An open wheel of steel crowns the round end.
  const white = metal("#c9cbc6", 0.5);
  const crown = [...rim, walls[2].x, walls[2].z].slice(0, 9) as Point[];
  for (const y of [top + 2.6, top + 6, top + 9])
    m.run(
      crown.map(([x, z]): Vec => [x, y, z]),
      [
        [-0.3, 0],
        [0.3, 0],
        [0.3, 0.6],
        [-0.3, 0.6],
        [-0.3, 0],
      ],
      white,
    );
  for (const [x, z] of crown)
    m.bar(
      [
        [x, top, z],
        [x, top + 9.4, z],
      ],
      0.22,
      white,
      5,
    );
  m.solid(sized(ring, 0.6), top, top + 5.5, blue, sand);
  m.solid(ring, top - 0.4, top + 1, sand, sand);
  // Podium: glass behind bronze slats below, slatted openings in pale stone above.
  const base: Point[] = [
    [829.5, -1241.5],
    [796, -1273.5],
    [775, -1265],
    [764, -1246],
    [800.5, -1213.5],
  ];
  const stone = paint("#d2c6ae", 0.16);
  m.solid(base, 7.2, foot, stone, paint("#b8ad98"));
  each(m, from(base, 40), (q) => {
    const h = q.w / 2;
    panel(m, -h, h, 0, 7.2, -1, shop("#33424c", "#2d6787"));
    panel(m, -h, h, 3.4, 4.9, -0.7, louvres("#6d5b4a", 3, 0.3));
    const f = new Faces();
    const bays = Math.max(1, Math.round(q.w / 9));
    for (let i = 0; i <= bays; i++) {
      const x = -h + (i * q.w) / bays;
      block(f, [x - 0.3, x + 0.3], [0, 7.2], [-1, 0.2]);
      if (i < bays)
        panel(
          m,
          x + 1.4,
          x + q.w / bays - 1.4,
          8.6,
          12,
          0.06,
          louvres("#8b7c64", 3, 0.28, 0.1),
        );
    }
    f.into(m, stone);
    // A light awning of steel rods along the whole front.
    block(f, [-h, h], [5.6, 5.8], [-1, 3.4]);
    f.into(m, louvres("#a59c8a", 2, 0.25));
  });
  signs.push(["LE RÊVE", 8, "#6d675b", from(base, 220)[0], 6, 10.4, 0.3]);
};

const ELITE: Point[] = [
  [838.5, -1312.7],
  [810.9, -1281.7],
  [843, -1253.6],
  [870.5, -1284.6],
];

/** Elite Residence, 380 m: gold stone, blue strips, and a tent of white lattice. */
export const elite: Tower = (m, signs) => {
  const F = 3.72;
  const gold = paint("#c59a63", 0.18);
  const white = paint("#ebe3d2", 0.2);
  const { punch, glass, deep } = looks(F);
  const window = punch("#c59a63", "#33506b", 2.6, 0.5, 0.45);
  const strip = glass("#1f406b", "#5c6470", 1.6, 0.08);
  const open = deep("#e6decd", "#35312b", 0.4, 2.7, 0.24);
  const face: Strip[] = [
    { w: 0.09, f: window },
    { w: 0.09, f: strip, z: -0.3 },
    { w: 0.035, f: gold, z: 0.1 },
    { w: 0.015, f: white, z: 0.3 },
    { w: 0.09, f: strip, z: -0.2 },
    { w: 0.015, f: white, z: 0.3 },
    { w: 0.09, f: window, z: 0.4 },
    { w: 0.15, f: open, z: 0.7, bow: 0.8 },
    { w: 0.09, f: window, z: 0.4 },
    { w: 0.015, f: white, z: 0.3 },
    { w: 0.09, f: strip, z: -0.2 },
    { w: 0.015, f: white, z: 0.3 },
    { w: 0.035, f: gold, z: 0.1 },
    { w: 0.09, f: strip, z: -0.3 },
    { w: 0.09, f: window },
  ];
  const foot = 24;
  const belts = [128, 230];
  body(m, ELITE, foot, belts[0], [face], gold, null, 312);
  body(m, sized(ELITE, 0.985), belts[0], belts[1], [face], gold, null, 312);
  const neck = sized(ELITE, 0.96);
  body(m, neck, belts[1], 283, [face], gold, gold, 312);
  for (const y of belts) {
    ledge(m, ELITE, y - 1, 1.4, 1.5, white);
    ledge(m, ELITE, y + 0.4, 2.6, 0.7, gold);
    ledge(m, ELITE, y + 3, 1.2, 1.4, white);
  }
  // Lighter ledges cross the corners every sixth floor.
  for (const y of floors(foot, F * 6, 13, 1))
    if (belts.every((b) => Math.abs(b - y) > 6))
      each(m, from(ELITE, 312), (s) => {
        const f = new Faces();
        for (const x of [-1, 1])
          block(
            f,
            x > 0 ? [s.w * 0.36, s.w / 2 + 0.7] : [-s.w / 2 - 0.7, -s.w * 0.36],
            [y, y + 0.8],
            [-0.6, 0.7],
          );
        f.into(m, white);
      });
  // Upper storeys: blue glass behind a stepped gable, white slabs at the corners.
  const blue = glass("#1a3a66", "#4c5f74", 1.7, 0.06);
  const lofty = sized(ELITE, 0.8);
  m.solid(lofty, 283, 323, blue, white);
  const turn = from(ELITE, 312)[0].turn;
  const c = middle(ELITE);
  m.at(c[0], 0, c[1], turn, () => {
    for (let k = 0; k < 9; k++) {
      const y = 286 + k * F * 1.05;
      // White slabs only at the corners, a little shorter with every floor.
      for (const [u, v] of [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ])
        m.box(
          [u * (13.6 - k * 0.1), y, v * (13.6 - k * 0.1)],
          [9.6, 1.1, 9.6],
          white,
        );
    }
  });
  each(m, from(neck, 312), (_s) => {
    const f = new Faces();
    for (const [half, y1] of [
      [9.2, 291],
      [7, 296.5],
      [4.8, 302],
    ]) {
      panel(m, -half, half, 283, y1, 0.6, window);
      block(f, [-half - 0.5, half + 0.5], [y1, y1 + 0.9], [-4, 1.1]);
      for (const x of [-half, half])
        block(f, [x - 0.35, x + 0.35], [283, y1], [-4, 0.9]);
    }
    f.into(m, white);
    panel(m, -2, 2, 268, 296, 0.75, strip);
    m.box([0, 302.9, 0.2], [1.2, 3, 1.2], white);
  });
  // The tent: four curved sheets of lattice between ribs that glow green at night.
  const lattice = weave("#e8ebe2", "#53706a", 3.1, 1);
  const eaves = 321;
  const top = 354;
  const half = (y: number) => 8 + 11.5 * ((top - y) / (top - eaves)) ** 2.6;
  const rib = paint("#e9efe6", 0.75);
  m.at(c[0], 0, c[1], turn, () => {
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      const [cs, sn] = [Math.cos(a), Math.sin(a)];
      const to = (x: number, y: number, z: number): Vec => [
        x * cs + z * sn,
        y,
        z * cs - x * sn,
      ];
      // The lower edge of every sheet arches up over the glass behind it.
      const low = (u: number) => eaves + 8 * (1 - (u * 2 - 1) ** 2);
      m.sheet(
        8,
        9,
        (u, v) => {
          const y = low(u) + v * (top - low(u));
          const h = half(y);
          return to((u * 2 - 1) * h, y, h);
        },
        lattice,
        [24, 33],
      );
      m.bar(
        climb(eaves, top, 3).map((y) => to(half(y), y, half(y))),
        0.6,
        rib,
        6,
      );
      m.bar(
        Array.from({ length: 9 }, (_, i) => {
          const h = half(low(i / 8));
          return to(((i / 8) * 2 - 1) * h, low(i / 8), h);
        }),
        0.5,
        rib,
        6,
      );
      m.bar([to(-8, top, 8), to(8, top, 8)], 0.7, white, 6);
    }
    m.box([0, 322, 0], [15, 27, 15], blue);
    m.box([0, top, 0], [16, 1.2, 16], white);
    m.at(0, top - 356.2, 0, 0, () => {
      turned(
        m,
        [0, 357.4, 0],
        [
          [2.4, 0],
          [2.4, 3],
          [3, 3.4],
          [1.4, 6],
          [1.7, 7],
          [0.5, 10],
        ],
        white,
        12,
      );
      mast(m, [0, 0], 366, 382.7, 0.5);
    });
  });
  for (const s of from(ELITE, 312))
    decked(m, s, face, [7], floors(foot, F, 73, 1), 0.7, white, null);
  // Parking behind flat arches of white stone, a gallery and round windows above.
  // At one corner it steps back to the tower: a lane passes close by there.
  const [north, west, , east] = grow(ELITE, 6.5);
  const base: Point[] = [
    north,
    west,
    [838.4, -1249.3],
    [843.2, -1253.3],
    [850, -1258.6],
    [859.6, -1262.6],
    east,
  ];
  const rust = paint("#b98c58", 0.16);
  m.solid(base, 0, 17, rust, paint("#b7a88d"));
  m.solid(grow(ELITE, 1.6), 17, foot, gold, gold);
  ledge(m, base, 16.4, 1.5, 0.6, white);
  ledge(m, base, 9.2, 0.7, 0.4, white);
  each(m, from(base, 312), (s) => {
    const [f, d, rim] = [new Faces(), new Faces(), new Faces()];
    const n = Math.max(Math.round(s.w / 9), 1);
    for (let i = 0; i < n; i++) {
      const x = -s.w / 2 + ((i + 0.5) * s.w) / n;
      const wide = s.w / n;
      panel(
        m,
        x - wide * 0.38,
        x + wide * 0.38,
        0.2,
        5.2,
        0.08,
        shop("#4a3828", "#4d5a5c"),
      );
      panel(
        m,
        x - wide * 0.4,
        x + wide * 0.4,
        5.9,
        8.9,
        0.08,
        paint("#2f2a24"),
      );
      panel(
        m,
        x - wide * 0.38,
        x + wide * 0.38,
        10.2,
        14.4,
        0.06,
        paint("#2b2621"),
      );
      arch(rim, d, x, 10.2, wide * 0.78, 5.4 + wide * 0.02, 0.1, 0.45, 6);
      block(f, [x - wide / 2 - 0.4, x - wide / 2 + 0.4], [0, 16.4], [0, 0.45]);
    }
    f.into(m, white);
    m.fine = true;
    rim.into(m, white);
    d.into(m, paint("#2b2621"));
    m.fine = false;
  });
  each(m, from(grow(ELITE, 1.6), 312), (s) => {
    const ring = new Faces();
    const hole = new Faces();
    for (const x of [-s.w * 0.36, s.w * 0.36])
      for (let i = 0; i < 12; i++) {
        const at = (r: number, k: number, z: number): Vec => [
          x + Math.cos((k / 12) * 6.2832) * r,
          20.5 + Math.sin((k / 12) * 6.2832) * r,
          z,
        ];
        ring.quad(
          at(1.1, i, 0.2),
          at(1.6, i, 0.2),
          at(1.6, i + 1, 0.2),
          at(1.1, i + 1, 0.2),
        );
        hole.quad(
          [x, 20.5, 0.1],
          at(1.1, i, 0.1),
          at(1.1, i + 1, 0.1),
          at(1.1, i + 1, 0.1),
        );
      }
    ring.into(m, white);
    hole.into(m, paint("#23374b"));
    panel(
      m,
      -s.w * 0.26,
      s.w * 0.26,
      18.4,
      22,
      0.1,
      shop("#c59a63", "#33506b"),
    );
  });
  signs.push([
    "ELITE RESIDENCE",
    12,
    "#5d4a33",
    from(base, 132)[0],
    0,
    15.8,
    0.8,
  ]);
};

const CROWN: Point[] = [
  [912.1, -1329.5],
  [877.6, -1357.5],
  [853.1, -1327.6],
  [887.6, -1299.6],
];

/** Marina Crown, 207 m: sandstone with round balconies at the corners. */
export const marinaCrown: Tower = (m, signs) => {
  const F = 3.62;
  const tan = paint("#c39c6b", 0.18);
  const pale = paint("#cfab7c", 0.18);
  const { punch, glass, deep } = looks(F);
  const window = punch("#c39c6b", "#2f7285", 2.9, 0.52, 0.48);
  const teal = glass("#2a6c8a", "#8d7450", 1.6, 0.1);
  const open = deep("#c39c6b", "#2f2a22", 0.38, 6, 0.06);
  const foot = 17;
  const waist = 49;
  const face = (centre: Strip): Strip[] => [
    { w: 0.12, f: window },
    { w: 0.18, f: window, z: 0.4 },
    { w: 0.08, f: window, z: 0.9 },
    centre,
    { w: 0.08, f: window, z: 0.9 },
    { w: 0.18, f: window, z: 0.4 },
    { w: 0.12, f: window },
  ];
  const loggia = { w: 0.18, f: open, z: 0.2 };
  body(m, CROWN, foot, waist, [face(loggia)], tan, tan, 309);
  body(m, CROWN, waist, 132, [face(loggia)], tan, null, 309);
  body(m, CROWN, 132, 180, [face({ w: 0.18, f: teal, z: 0.6 })], tan, tan, 309);
  ledge(m, CROWN, waist - 1, 1.6, 1.6, pale);
  ledge(m, CROWN, waist - 11, 1, 1.3, pale);
  ledge(m, CROWN, 179.5, 1.4, 1, pale);
  // The middle of each front goes higher and ends in a gable with a round window.
  const inner = sized(CROWN, 0.8);
  body(
    m,
    inner,
    180,
    193,
    [
      [
        { w: 0.3, f: window },
        { w: 0.4, f: teal, z: 0.5 },
        { w: 0.3, f: window },
      ],
    ],
    tan,
    tan,
    309,
  );
  ledge(m, inner, 193, 1.2, 0.9, pale);
  m.solid(sized(CROWN, 0.6), 194, 201, tan, tan);
  ledge(m, sized(CROWN, 0.6), 200.6, 1.2, 0.8, pale);
  each(m, from(inner, 309), (_s) => {
    const [f, d] = [new Faces(), new Faces()];
    for (const [half, y0, y1] of [
      [8, 194, 199],
      [5.6, 199, 203],
      [3, 203, 206],
    ]) {
      block(f, [-half, half], [y0, y1], [-5, 0.4]);
      block(f, [-half - 0.6, half + 0.6], [y1 - 0.7, y1], [-5, 0.9]);
    }
    f.into(m, pale);
    for (let i = 0; i < 12; i++) {
      const at = (r: number, k: number): Vec => [
        Math.cos((k / 12) * 6.2832) * r,
        198.2 + Math.sin((k / 12) * 6.2832) * r,
        0.95,
      ];
      d.quad([0, 198.2, 0.95], at(2, i), at(2, i + 1), at(2, i + 1));
    }
    d.into(m, paint("#2a3b44"));
  });
  // Round balconies up all four corners, glazed where the stone bands cross.
  const drum = deep("#cfab7c", "#1d1812", 0.3, 3, 0.03);
  CROWN.forEach(([x, z]) => {
    const [cx, cz] = middle(CROWN);
    const k = 1 - 2.4 / Math.hypot(x - cx, z - cz);
    const at: Point = [cx + (x - cx) * k, cz + (z - cz) * k];
    const round = (r: number) =>
      oval(r, r, 16).map(([u, v]): Point => [at[0] + u, at[1] + v]);
    m.solid(round(4.1), foot, waist - 2, drum, pale);
    m.solid(round(4.3), waist - 2, waist + 7, teal, pale);
    m.solid(round(4), waist + 7, 176, drum, pale);
    for (const y of [waist - 2.4, waist + 6.6, 110, 176])
      m.solid(round(5.1), y, y + 1.1, pale, pale);
    m.fine = true;
    for (const y of floors(foot, F, 44, 1))
      if (y < waist - 4 || (y > waist + 9 && y < 174))
        m.tower(
          [
            { y: y - 0.3, p: round(4.6) },
            { y: y + 0.95, p: round(4.6) },
          ],
          pale,
          pale,
        );
    m.fine = false;
  });
  // Tall windows and one great arch in the lower storeys.
  each(m, from(CROWN, 309), (_s) => {
    const [f, d] = [new Faces(), new Faces()];
    arch(f, d, 0, 24, 6.4, 13.5, 1.1, 0.9, 10);
    for (const x of [-11.8, -8.4, 8.4, 11.8]) {
      panel(m, x - 1.1, x + 1.1, 21, 35, 0.95, teal);
      hoop(f, [x - 1.5, x + 1.5], [20.6, 35.6], [0, 1.2], 0.4);
    }
    for (const y of [24, 27.8, 31.4])
      f.slab(
        [[-2.6, 1], ...swell(-2.6, 2.6, 1.6, 1.4, 6), [2.6, 1]],
        y,
        y + 1,
        true,
      );
    f.into(m, pale);
    d.into(m, paint("#24464f"));
  });
  // Podium with arched shop windows, balustrades and small gables on top.
  const base = grow(CROWN, 4);
  m.solid(base, 0, foot - 3, paint("#d3b078", 0.2), paint("#bda67f"));
  ledge(m, base, 7.6, 0.7, 0.5, pale);
  ledge(m, base, foot - 3.2, 0.7, 0.6, pale);
  each(m, from(base, 309), (s, k) => {
    const [f, d] = [new Faces(), new Faces()];
    const n = 6;
    const wide = s.w / n;
    for (let i = 0; i < n; i++) {
      const x = -s.w / 2 + (i + 0.5) * wide;
      // Tall panes of shops under flat arches.
      panel(
        m,
        x - wide * 0.36,
        x + wide * 0.36,
        0.3,
        4.6,
        0.06,
        shop("#1f6a5c", "#3c4d50"),
      );
      arch(f, d, x, 4.4, wide * 0.72, 2.2 + wide * 0.02, 0.05, 0.35, 6);
      if (i % 2 === 0) arch(f, d, x, 9.2, 2.2, 3.6, 0.05, 0.4, 6);
      else
        for (const u of [-1.6, 1.6])
          panel(m, x + u - 0.7, x + u + 0.7, 9.2, 12, 0.06, paint("#2b4a4a"));
      block(
        f,
        [x - wide / 2 - 0.55, x - wide / 2 + 0.55],
        [0, foot - 3],
        [0, 0.5],
      );
      if (i % 3 === 1) {
        block(f, [x - 2.4, x + 2.4], [foot - 3, foot + 1.6], [-1.2, 0.3]);
        block(f, [x - 2.9, x + 2.9], [foot + 1.6, foot + 2.3], [-1.6, 0.7]);
      }
    }
    // Balustrade: a rail over short posts.
    block(f, [-s.w / 2, s.w / 2], [foot - 1.6, foot - 1.3], [0, 0.35]);
    f.into(m, paint("#dcc08d", 0.2));
    d.into(m, paint("#2c4746"));
    m.fine = true;
    const posts = new Faces();
    for (let x = -s.w / 2 + 0.4; x < s.w / 2; x += 0.8)
      block(posts, [x - 0.14, x + 0.14], [foot - 2.6, foot - 1.6], [0.05, 0.3]);
    posts.into(m, paint("#dcc08d"));
    m.fine = false;
    if (k === 2)
      signs.push(["Carrefour market", 9.5, "#1c4c9a", s, -8, 7.2, 0.75]);
  });
  signs.push(["MARINA CROWN", 11, "#6d5232", from(base, 309)[0], 0, 8.6, 0.8]);
};

const OCEAN: Point[] = [
  [928.1, -1437.5],
  [902.3, -1406.7],
  [931.3, -1382.7],
  [957.1, -1413.6],
];

/** Ocean Heights, 310 m: a shaft that turns as it narrows, highest at its northern edge. */
export const oceanHeights: Tower = (m, signs) => {
  const [cx, cz] = middle(OCEAN);
  const H = 294;
  const F = 3.53;
  const foot = 13;
  const { glass, deep, ribbon } = looks(F);
  const n = 6;
  const smooth = OCEAN.flatMap((a, i): Point[] => {
    const b = OCEAN[(i + 1) % 4];
    return Array.from(
      { length: n },
      (_, k): Point => [
        a[0] + ((b[0] - a[0]) * k) / n - cx,
        a[1] + ((b[1] - a[1]) * k) / n - cz,
      ],
    );
  });
  const at = (y: number): Point[] => {
    const t = Math.max(0, (y - foot) / (H - foot));
    const a = 0.36 * t ** 1.5;
    const s = 1 - 0.17 * t ** 1.3;
    const [c, d] = [Math.cos(a) * s, Math.sin(a) * s];
    return smooth.map(([x, z]) => {
      const [u, v] = [x * c - z * d, x * d + z * c];
      // The side towards the hotel stays upright while the others turn.
      const hold = Math.min(1, Math.max(0, (x - z) / 40)) * 0.85;
      return [cx + u + (x * s - u) * hold, cz + v + (z * s - v) * hold];
    });
  };
  const stone = paint("#c3baa6", 0.14);
  const ys = climb(foot, H, 7.06);
  const band = ribbon("#bdb39f", "#2b3a5e", 0.42, 3);
  const open = deep("#aeb0aa", "#232c36", 0.26, 4.4, 0.05);
  const blue = glass("#1f3a5e", "#46596d", 1.5, 0.07);
  veil(m, at, ys, [0, n], open);
  veil(m, at, ys, [n, n + 4], band);
  veil(m, at, ys, [n + 4, n + 6], open);
  veil(m, at, ys, [2 * n, 2 * n + 2], open);
  veil(m, at, ys, [2 * n + 2, 3 * n], band);
  veil(m, at, ys, [3 * n, 4 * n], blue);
  // Screens above the roof climb to the northern corner.
  const top = at(H);
  const lift = (x: number, z: number) =>
    H + 3 + Math.max(0, 9 - (z - cz) * 0.62 - Math.abs(x - cx) * 0.18);
  m.sheet(
    4 * n,
    1,
    (u, v) => {
      const [x, z] = top[Math.round(u * 4 * n) % (4 * n)];
      return [x, H + (Math.min(310, lift(x, z)) - H) * v, z];
    },
    blue,
    [120, 14],
  );
  m.plate({ y: H, p: top }, paint("#8f908b"));
  m.fine = true;
  const slab = new Faces();
  for (const y of floors(foot, F, 79, 1)) {
    const ring = at(y);
    const out = grow(ring, 1.1);
    slab.slab(
      [ring[0], ...out.slice(0, n + 1), ring[n]],
      y - 0.25,
      y + 0.05,
      true,
    );
  }
  slab.into(m, paint("#c9c6bc"), paint("#7d7c76"));
  const thin = at;
  ledges(
    m,
    thin,
    floors(foot, F, 79, 1).filter((_, i) => i % 2 === 0),
    0.12,
    0.2,
    stone,
  );
  m.fine = false;
  // Broad base with a frieze of rings; its entrance looks to the street.
  const base = grow(OCEAN, 6);
  m.solid(base, 0, foot, paint("#c9bda4", 0.24), paint("#a89f8d"));
  ledge(m, base, foot - 1, 1.1, 0.4, stone);
  each(m, from(base, 310), (s, k) => {
    const h = s.w / 2;
    panel(m, -h + 2, h - 2, 0.2, 4.6, 0.06, shop("#4c4a44", "#3e5564"));
    panel(
      m,
      -h + 1,
      h - 1,
      9.2,
      11.6,
      0.08,
      weave("#e0d8c4", "#8a7f6a", 1.5, 0.8),
    );
    for (const x of [-0.3, 0, 0.3])
      panel(
        m,
        (x - 0.12) * s.w,
        (x + 0.12) * s.w,
        5.8,
        8.2,
        0.06,
        louvres("#8e8470", 3, 0.3),
      );
    if (k % 2 === 0)
      signs.push(["OCEAN HEIGHTS", 15, "#3d3a34", s, 0, 8.4, 0.35]);
  });
};

/** Tamani hotel, 207 m: a round tower, blue glass between white uprights. */
export const tamani: Tower = (m, signs) => {
  const c: Point = [958, -1448];
  const R = 18.6;
  const F = 3.55;
  const foot = 17;
  const top = 199;
  const white = paint("#e6e8e8", 0.16);
  const blue = facade("#d6dcdf", "#1d4270", {
    pane: 3,
    storey: F,
    band: 0.13,
    pier: 0.02,
    depth: 0.1,
  });
  const squares = facade("#e4e6e6", "#2c4560", {
    pane: 2.6,
    storey: F,
    band: 0.5,
    pier: 0.56,
    depth: 0.25,
  });
  // Glass looks along the street and out to sea; white strips part the panes.
  for (const [h0, h1, white_] of [
    [375, 270, false],
    [270, 250, true],
    [250, 215, false],
    [215, 195, true],
    [195, 75, false],
    [75, 55, true],
    [55, 35, false],
    [35, 15, true],
  ] as const) {
    const steps = Math.max(2, Math.round((h0 - h1) / 12));
    const l = ((h0 - h1) * Math.PI * R) / 180;
    wall(
      m,
      arc(c, white_ ? R + 0.5 : R, h0, h1, steps),
      foot,
      top,
      fit(white_ ? squares : blue, l),
    );
    if (white_)
      for (const h of [h0, h1]) {
        const [x, z] = arc(c, R + 0.55, h, h, 1)[0];
        m.box(
          [x, foot, z],
          [0.9, top + 3 - foot, 0.9],
          white,
          (-h * Math.PI) / 180,
        );
      }
  }
  m.at(c[0], 0, c[1], 0, () => {
    m.solid(oval(R + 0.7, R + 0.7, 36), top, top + 1.4, white, white);
    m.solid(
      oval(R - 3.5, R - 3.5, 30),
      top + 1.4,
      top + 6,
      louvres("#c9cfd2", 3, 0.5),
      white,
    );
    // The open crown of upright blades under a ring.
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      m.box(
        [Math.cos(a) * (R - 0.4), top + 1.4, Math.sin(a) * (R - 0.4)],
        [0.35, 5.2, 1.2],
        white,
        -a,
      );
    }
    turned(
      m,
      [0, top + 6.4, 0],
      [
        [R - 1.6, 0],
        [R + 0.6, 0],
        [R + 0.6, 1.2],
        [R - 1.6, 1.2],
      ],
      white,
      36,
    );
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      m.box(
        [Math.cos(a) * R, top + 7.6, Math.sin(a) * R],
        [0.5, 0.4, 0.5],
        lamp("#ffe7bd", 1),
      );
    }
  });
  // Square podium of grey stone with deep-set openings.
  const turn = (-40 * Math.PI) / 180;
  const base = rect(47, 47, turn).map(([x, z]): Point => [c[0] + x, c[1] + z]);
  const stone = paint("#cfcabd", 0.18);
  const ring = from(base.slice().reverse(), 310);
  m.solid(base, 0, foot, stone, paint("#aaa69a"));
  ledge(m, base, foot - 0.9, 1.2, 0.4, stone);
  for (const s of ring)
    on(m, s, () => {
      const h = s.w / 2;
      panel(m, -h + 1.5, h - 1.5, 0.2, 5, 0.06, shop("#4c4b47", "#4c5f69"));
      panel(
        m,
        -h + 1.5,
        h - 1.5,
        6.6,
        10.4,
        0.06,
        fit(
          facade("#cfcabd", "#252b30", {
            pane: 6,
            storey: 5,
            band: 0.1,
            pier: 0.28,
            depth: 0.7,
          }),
          s.w - 3,
        ),
      );
      panel(
        m,
        -h + 1.5,
        h - 1.5,
        12,
        15,
        0.06,
        fit(
          facade("#cfcabd", "#2d3942", {
            pane: 2.8,
            storey: 5,
            band: 0.05,
            pier: 0.62,
            depth: 0.5,
          }),
          s.w - 3,
        ),
      );
      const f = new Faces();
      block(f, [-h * 0.3, h * 0.3], [4.6, 5.3], [0, 4]);
      f.into(m, paint("#bfb9ab", 0.3));
    });
  signs.push(["TAMANI MARINA HOTEL", 15, "#7a6a4c", ring[0], 0, 11.2, 0.4]);
  signs.push(["TAMANI MARINA HOTEL", 15, "#7a6a4c", ring[2], 0, 11.2, 0.4]);
};
