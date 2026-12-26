// The eastern shore at the bridge of Al Emreef Street: Marina Hotel Apartments,
// Trident Bayside, Time Place and the flats of the promenade.
import { facade, grow, lamp, louvres, metal, oval, paint } from "./coat";
import { boxy, Faces, panel, wall } from "./jlt-kit";
import type { Point } from "./kit";
import {
  arch,
  block,
  body,
  decked,
  floors,
  from,
  ledge,
  looks,
  mast,
  middle,
  on,
  place,
  type Strip,
  shop,
  sides,
  type Tower,
} from "./marina-north-kit";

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
