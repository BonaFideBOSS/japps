// Towers on the western bank of the northern basin, from Iris Blue down to
// Marina Shores by the bridge.
import {
  facade,
  grow,
  lamp,
  leaf,
  louvres,
  metal,
  paint,
  panels,
  type Vec,
  weave,
} from "./coat";
import { boxy, Faces, panel, wall } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  body,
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
  plot,
  type Strip,
  shop,
  sides,
  sized,
  swell,
  type Tower,
} from "./marina-north-kit";

const IRIS: Point[] = [
  [533.9, -850],
  [511.5, -827.7],
  [524.6, -814.6],
  [547.1, -836.9],
];
const IRIS_BASE: Point[] = [
  [489.7, -808.7],
  [532.8, -770.2],
  [542.5, -773.7],
  [558.5, -833.2],
  [532.7, -856.3],
];

/** Iris Blue, 148 m: rows of balconies in a frame of tan stone. */
export const irisBlue: Tower = (m, signs) => {
  const F = 3.55;
  const foot = 16;
  const top = 139;
  const tan = paint("#c0b19c", 0.16);
  const { glass, deep } = looks(F);
  const navy = glass("#1f3a58", "#5d6670", 1.6, 0.08);
  const open = deep("#beb09a", "#1d2b38", 0.24, 4.6, 0.05);
  const rows = facade("#c0b19c", "#27435c", {
    pane: 4.4,
    storey: F,
    band: 0.36,
    pier: 0.12,
    depth: 0.5,
  });
  const broad: Strip[] = [
    { w: 0.05, f: tan, z: 0.6 },
    { w: 0.05, f: navy, z: -0.3 },
    { w: 0.4, f: open },
    { w: 0.04, f: tan, z: 0.4 },
    { w: 0.36, f: open },
    { w: 0.05, f: navy, z: -0.3 },
    { w: 0.05, f: tan, z: 0.6 },
  ];
  const narrow: Strip[] = [
    { w: 0.14, f: tan, z: 0.4 },
    { w: 0.22, f: navy, z: -0.4 },
    { w: 0.12, f: tan, z: 0.4 },
    { w: 0.22, f: rows, z: -0.2 },
    { w: 0.08, f: navy, z: -0.8 },
    { w: 0.22, f: tan, z: 0.4 },
  ];
  body(m, IRIS, foot, top, [broad, narrow], tan, tan, 315);
  for (const s of [from(IRIS, 315)[0], from(IRIS, 135)[0]])
    decked(
      m,
      s,
      broad,
      [2, 4],
      floors(foot, F, 34, 1),
      1.2,
      paint("#cbbda4"),
      metal("#7f97a3", 0.05),
    );
  // A blue storey and a pale box with one raised edge close the top.
  m.solid(grow(IRIS, -0.4), top, top + 3.6, navy, tan);
  const [s] = from(IRIS, 135);
  on(m, s, () => {
    const f = new Faces();
    const h = s.w / 2;
    const d = 18.6;
    const side = (x: number): Vec[] => [
      [x, top + 3.6, 0.6],
      [x, top + 6, 0.6],
      [x, top + 8.6, -d],
      [x, top + 3.6, -d],
    ];
    for (const x of [-h - 0.3, h + 0.3]) {
      const [a, b, c, e] = side(x);
      f.quad(a, b, c, e);
    }
    f.quad(
      [-h - 0.3, top + 3.6, 0.6],
      [h + 0.3, top + 3.6, 0.6],
      [h + 0.3, top + 6, 0.6],
      [-h - 0.3, top + 6, 0.6],
    );
    f.quad(
      [-h - 0.3, top + 3.6, -d],
      [h + 0.3, top + 3.6, -d],
      [h + 0.3, top + 8.6, -d],
      [-h - 0.3, top + 8.6, -d],
    );
    f.quad(
      [-h - 0.3, top + 6, 0.6],
      [h + 0.3, top + 6, 0.6],
      [h + 0.3, top + 8.6, -d],
      [-h - 0.3, top + 8.6, -d],
    );
    f.into(m, paint("#cfc0a4", 0.2));
  });
  // Parking decks over the shops of the walk; a pergola and palms on the roof.
  const stone = paint("#c9c3b6", 0.2);
  for (const [k, w] of from(IRIS_BASE, 222).entries())
    on(m, w, () => {
      const h = w.w / 2;
      const f = new Faces();
      panel(m, -h, h, 5.6, foot, 0, stone);
      panel(m, -h, h, 0, 5.6, -1.4, shop("#3f4448", "#4f707c"));
      for (const y of [7.2, 10.2, 13.2])
        panel(
          m,
          -h + 1.2,
          h - 1.2,
          y,
          y + 1.7,
          0.05,
          fit(
            facade("#c9c3b6", "#2b2e30", {
              pane: 5.6,
              storey: 1.7,
              band: 0,
              pier: 0.16,
              depth: 1.2,
            }),
            w.w,
          ),
        );
      const n = Math.max(1, Math.round(w.w / 8));
      for (let i = 0; i <= n; i++)
        block(
          f,
          [-h + (i * w.w) / n - 0.4, -h + (i * w.w) / n + 0.4],
          [0, 5.6],
          [-1.4, 0.05],
        );
      block(f, [-h, h], [5, 5.9], [-1.4, 1.2]);
      f.into(m, stone);
      m.fine = true;
      block(f, [-h, h], [foot + 0.95, foot + 1.05], [-0.4, -0.3]);
      f.into(m, metal("#a9b3b5"));
      m.fine = false;
      if (k === 0) signs.push(["IRIS BLUE", 9, "#2b4a78", w, 10, 15.2, 0.3]);
      if (k === 2) signs.push(["IRIS BLUE", 11, "#2b4a78", w, 0, 15.2, 0.3]);
    });
  m.plate({ y: foot, p: IRIS_BASE }, paint("#b5ab98"));
};

const TERRACE: Point[] = [
  [510.2, -750.4],
  [517.9, -710.1],
  [525, -711.1],
  [531.3, -714.4],
  [535.9, -719.2],
  [538.8, -725.3],
  [539.6, -732],
  [538.2, -738.6],
  [534.8, -744.4],
  [529.7, -748.8],
  [523.5, -751.5],
  [516.8, -752],
];
const TERRACE_BASE: Point[] = [
  [463, -750],
  [463, -711],
  [487, -706],
  [542, -706],
  [547, -722],
  [546, -752],
  [512, -757],
];

/** Marina Terrace, 183 m: a half-round of blue glass against a white wall, cut on a slant. */
export const marinaTerrace: Tower = (m, signs) => {
  const F = 3.75;
  const foot = 13;
  const top = 157;
  const white = paint("#e2e4e3", 0.18);
  const { glass, deep, punch } = looks(F);
  const sea = glass("#2a6590", "#7fa0b4", 1.6, 0.09);
  const open = deep("#a9bcc6", "#1d3c55", 0.24, 5, 0.03);
  const window = facade("#e2e4e3", "#2f5a7a", {
    pane: 2.7,
    storey: F,
    band: 0.56,
    pier: 0.42,
    depth: 0.2,
  });
  const small = punch("#e2e4e3", "#3b5f78", 3.4, 0.7, 0.6);
  const all = from(TERRACE, 259);
  // The flat wall: two white slabs, a blue groove, balconies near the top.
  on(m, all[0], () => {
    const w = all[0].w;
    front(m, w, foot, top, [
      { w: 0.13, f: small },
      { w: 0.28, f: window, z: 0.5 },
      { w: 0.14, f: sea, z: -0.4 },
      { w: 0.28, f: window, z: 0.5 },
      { w: 0.13, f: small },
    ]);
    const slab = new Faces();
    for (const x of [-w * 0.21, w * 0.21])
      for (const y of floors(128, F, 7, 0))
        slab.slab(
          [
            [x - 4.6, 0.5],
            ...swell(x - 4.6, x + 4.6, 1.3, 1.6, 6),
            [x + 4.6, 0.5],
          ],
          y - 0.2,
          y + 0.9,
          true,
        );
    slab.into(m, white);
  });
  function front(
    model: typeof m,
    w: number,
    y0: number,
    y1: number,
    strips: Strip[],
  ) {
    let x = -w / 2;
    const f = new Faces();
    const total = strips.reduce((a, b) => a + b.w, 0);
    for (const { w: share, f: look, z = 0 } of strips) {
      const e = x + (share / total) * w;
      panel(model, x, e, y0, y1, z, fit(look, e - x));
      if (z > 0)
        for (const v of [x, e])
          f.quad([v, y0, 0], [v, y0, z], [v, y1, z], [v, y1, 0]);
      x = e;
    }
    f.into(model, white);
  }
  // The round side: glass by the walls, balconies between.
  const round = [...TERRACE.slice(1), TERRACE[0]];
  wall(m, round.slice(0, 4), foot, top, sea);
  wall(m, round.slice(3, 9), foot, top, open);
  wall(m, round.slice(8), foot, top, sea);
  m.fine = true;
  const slab = new Faces();
  const rail = new Faces();
  const c: Point = [517, -731];
  const bow = round.slice(3, 9).map(([x, z]): Point => {
    const l = Math.hypot(x - c[0], z - c[1]);
    return [x + ((x - c[0]) / l) * 1.1, z + ((z - c[1]) / l) * 1.1];
  });
  for (const y of floors(foot, F, 38, 1)) {
    slab.slab([round[3], ...bow, round[8]], y - 0.25, y, true);
    rail.band(bow, y + 0.05, y + 1);
  }
  slab.into(m, paint("#c3cfd4"));
  rail.into(m, metal("#6f97ae", 0.05));
  m.fine = false;
  m.plate({ y: top, p: TERRACE }, white);
  // The slanted top rises towards the south behind the same glass.
  const lift = (z: number) => {
    const t = Math.min(1, Math.max(0, (z + 752) / 42));
    return top + 7 + 19 * t ** 1.5;
  };
  const loop = [...round, round[0]];
  m.sheet(
    loop.length - 1,
    1,
    (u, v) => {
      const [x, z] = loop[Math.round(u * (loop.length - 1))];
      return [x, top + v * (lift(z) - top), z];
    },
    sea,
    [110, 22],
  );
  const lid = new Faces();
  const at = (i: number): Vec => [round[i][0], lift(round[i][1]), round[i][1]];
  for (let i = 1; i + 1 < round.length; i++)
    lid.quad(at(0), at(i), at(i + 1), at(i + 1));
  lid.into(m, louvres("#c5d0d4", 3, 0.7));
  m.bar([at(0), at(4), at(7), at(10)], 0.45, paint("#dfe5e7", 0.5), 5);
  // A line of blue light climbs the northern edge at night.
  m.box([510.6, foot, -751], [0.5, top - foot, 0.5], lamp("#2f55ff", 0.8));
  signs.push(["DAMAC", 17, "#f2f5f6", all[0], 0, 165, 0.5]);
  signs.push(["MARINA TERRACE", 9, "#6b7780", all[0], -9.5, 124, 0.9]);
  signs.push(["MARINA TERRACE", 9, "#6b7780", all[0], 9.5, 124, 0.9]);
  // Parking house with long openings and a garden; glass halls on the water side.
  const stone = paint("#c8bfae", 0.18);
  m.solid(TERRACE_BASE, 0, foot, stone, paint("#a9a293"));
  for (const s of from(TERRACE_BASE, 270))
    on(m, s, () => {
      const h = s.w / 2;
      const f = new Faces();
      const water = s.heading > 20 && s.heading < 200;
      if (water) {
        panel(
          m,
          -h,
          h,
          0.1,
          foot - 1.6,
          0.12,
          facade("#8fa3a8", "#2f6f74", {
            pane: 2,
            storey: 5.4,
            band: 0.09,
            pier: 0.05,
            depth: 0.1,
          }),
        );
        block(f, [-h, h], [5.2, 5.8], [0, 2.4]);
        f.into(m, paint("#d5dadb", 0.3));
        return;
      }
      if (s.w < 12) return;
      for (const [y, x0, x1] of [
        [8.4, -0.62, 0.05],
        [8.4, 0.16, 0.8],
        [5, -0.62, 0.05],
        [5, 0.16, 0.8],
      ])
        panel(m, x0 * h, x1 * h, y, y + 1.7, 0.05, paint("#23211e"));
      panel(m, h * 0.2, h * 0.75, 0.2, 3.4, 0.05, paint("#1d1c1a"));
      panel(m, -h * 0.5, -h * 0.1, 0.2, 3.2, 0.05, shop());
      m.box([0, foot, -1.4], [s.w * 0.9, 1.1, 1.2], leaf("#3f6b2c"));
      m.fine = true;
      panel(
        m,
        -h,
        h,
        foot + 0.2,
        foot + 2.6,
        -0.4,
        weave("#5fa58c", "#7f9f92", 0.3),
      );
      m.fine = false;
      if (s.heading > 255)
        signs.push(["MARINA TERRACE", 12, "#6f6a60", s, 2, 11.6, 0.35]);
      f.into(m, stone);
    });
};

const MT: Point[] = [
  [527.6, -681.6],
  [520.8, -659.3],
  [556, -648.8],
  [562.7, -671.1],
];
const MT_BASE: Point[] = [
  [486, -699],
  [487, -677],
  [498, -676],
  [508, -667],
  [508, -654],
  [557, -639],
  [567, -656],
  [549, -704],
];

/** Marina Tower, 145 m: tan uprights over black glass, an open cage on top. */
export const marinaTower: Tower = (m, signs) => {
  const F = 3.5;
  const foot = 18;
  const tan = paint("#c4b294", 0.18);
  const { deep, glass } = looks(F);
  const strip = glass("#25333f", "#6d6353", 1.4, 0.12);
  const open = deep("#c4b294", "#22252a", 0.3, 3.2, 0.12);
  const ribs = (n: number): Strip[] =>
    Array.from(
      { length: n * 2 + 1 },
      (_, i): Strip =>
        i % 2
          ? { w: 1.5, f: i % 4 === 1 ? open : strip, z: -0.6 }
          : { w: 1, f: tan, z: 0.2 },
    );
  const [s] = from(MT, 107);
  const [w, d] = [s.w, from(MT, 197)[0].w];
  const stages: [Point[], number, number][] = [
    [plot(s, [-w / 2, w / 2], [-d, 0]), foot, 102],
    [plot(s, [-w * 0.42, w * 0.5], [-d * 0.92, -d * 0.06]), 102, 122],
    [plot(s, [-w * 0.36, w * 0.4], [-d * 0.84, -d * 0.16]), 122, 132],
  ];
  for (const [plan, y0, y1] of stages) {
    body(m, plan, y0, y1, [ribs(4), ribs(6)], tan, tan, 107);
    for (const [k, q] of from(plan, 107).entries())
      decked(
        m,
        q,
        ribs(k % 2 ? 6 : 4),
        k % 2 ? [1, 5, 9] : [1, 5],
        floors(y0, F, Math.round((y1 - y0) / F), 1),
        1.1,
        paint("#cbb999"),
        metal("#8f9da0", 0.05),
      );
  }
  // The cage: posts and rails of white steel, lit from inside.
  const cage = plot(s, [-w * 0.3, w * 0.34], [-d * 0.78, -d * 0.22]);
  const white = paint("#e4e2da", 0.9);
  m.solid(sized(cage, 0.72), 132, 138, strip, tan);
  for (const q of from(cage, 107))
    on(m, q, () => {
      const f = new Faces();
      const n = Math.round(q.w / 3);
      for (let i = 0; i <= n; i++) {
        const x = -q.w / 2 + (i * q.w) / n;
        block(f, [x - 0.22, x + 0.22], [131, 145 - (i % 2)], [-0.45, 0]);
      }
      for (const y of [134.5, 137.4, 140.3, 143])
        block(f, [-q.w / 2, q.w / 2], [y, y + 0.45], [-0.4, 0.05]);
      f.into(m, white);
    });
  // Podium: pale stone, parking behind slots, flats with terraces to the walk.
  const stone = paint("#c9beab", 0.2);
  m.solid(MT_BASE, 0, foot, stone, paint("#aba291"));
  for (const q of from(MT_BASE, 107))
    on(m, q, () => {
      const h = q.w / 2;
      const f = new Faces();
      const water = q.heading > 20 && q.heading < 150;
      panel(m, -h + 0.6, h - 0.6, 0.1, 4.6, 0.05, shop("#23272a", "#4c5d63"));
      if (water) {
        const n = Math.max(1, Math.round(q.w / 7));
        for (let i = 0; i < n; i++) {
          const [x0, x1] = [-h + (i * q.w) / n, -h + ((i + 1) * q.w) / n];
          for (const y of [6.6, 10.2, 13.8]) {
            panel(
              m,
              x0 + 0.8,
              x1 - 0.8,
              y,
              y + 2.7,
              0.05,
              facade("#c9beab", "#2c6474", {
                pane: 1.8,
                storey: 2.7,
                band: 0.02,
                pier: 0.05,
                depth: 0.12,
              }),
            );
            f.slab(
              boxy(x0 + 0.6, x1 - (i % 2 ? 2.4 : 0.6), 1.9),
              y - 0.35,
              y,
              true,
            );
            m.fine = true;
            f.into(m, stone);
            new Faces()
              .band(boxy(x0 + 0.6, x1 - (i % 2 ? 2.4 : 0.6), 1.85), y, y + 1)
              .into(m, metal("#88a3a8", 0.05));
            m.fine = false;
          }
          // Steel awnings and brass lamps over the terraces.
          panel(m, x0 + 1, x1 - 1, 4.8, 5.8, 0.4, paint("#1d1c1b", 0.2));
          m.sheet(
            1,
            1,
            (u, v): Vec => [
              x0 + 0.7 + (x1 - x0 - 1.4) * u,
              4.3 + 0.7 * v,
              3.2 - 3.2 * v,
            ],
            louvres("#a9b1b3", 2, 0.3),
          );
          m.box([x0, 2.2, 0.2], [0.4, 0.9, 0.35], lamp("#d9a35c", 0.8));
        }
      } else {
        for (const y of [6.6, 10.4, 14.2])
          panel(
            m,
            -h * 0.84,
            h * 0.84,
            y,
            y + 1.6,
            0.05,
            fit(
              facade("#c9beab", "#26282a", {
                pane: 5,
                storey: 1.6,
                band: 0,
                pier: 0.2,
                depth: 1,
              }),
              q.w,
            ),
          );
      }
      block(f, [-h, h], [foot - 0.7, foot + 0.3], [0, 0.4]);
      f.into(m, stone);
    });
  signs.push([
    "MARINA TOWER",
    10,
    "#5b5143",
    from(MT_BASE, 107)[0],
    12,
    16.6,
    0.5,
  ]);
};

const NINE: Point[] = [
  [528.7, -625.7],
  [513.5, -609.2],
  [531.9, -592.5],
  [547.1, -608.9],
];

/** No.9, 123 m: black glass pinstriped with silver, balconies at the corners. */
export const numberNine: Tower = (m, signs) => {
  const F = 3.3;
  const foot = 12;
  const top = 120;
  const silver = metal("#c9cccd", 0.25);
  const { glass, deep } = looks(F);
  const black = glass("#1d2933", "#30363b", 1.5, 0.05);
  const open = deep("#a9a598", "#1a1d20", 0.26, 4, 0.03);
  const face: Strip[] = [
    { w: 0.19, f: open, z: -0.6 },
    { w: 0.17, f: black },
    { w: 0.28, f: black, z: 0.9 },
    { w: 0.17, f: black },
    { w: 0.19, f: open, z: -0.6 },
  ];
  body(m, NINE, foot, top, [face], black, silver, 313);
  for (const s of from(NINE, 313)) {
    decked(
      m,
      s,
      face,
      [0, 4],
      floors(foot, F, 33, 1),
      1.2,
      paint("#c2beb0"),
      metal("#6f7d83", 0.05),
    );
    on(m, s, () => {
      const f = new Faces();
      for (const [x, z, y] of [
        [-0.31, 0.5, 122],
        [-0.22, 0.5, 121],
        [-0.14, 1.4, 123],
        [-0.05, 1.4, 124],
        [0.05, 1.4, 124],
        [0.14, 1.4, 123],
        [0.22, 0.5, 121],
        [0.31, 0.5, 122],
      ])
        block(f, [x * s.w - 0.22, x * s.w + 0.22], [foot, y], [0, z]);
      f.into(m, silver);
      panel(m, -s.w * 0.31, s.w * 0.31, top, top + 2.4, 0.3, black);
    });
  }
  m.box(
    [middle(NINE)[0], top, middle(NINE)[1]],
    [9, 3.4, 9],
    paint("#53585b"),
    from(NINE, 313)[0].turn,
  );
  // Two low wings of stone and glass by the water, terraces on top.
  const [s] = from(NINE, 133);
  const stone = paint("#cfc6b4", 0.2);
  for (const [x, y] of [
    [[-27, -13], 8.6],
    [[-13, 13], foot],
    [[13, 25], 9.8],
  ] as [Point, number][]) {
    const plan = plot(s, x, [-16, x[0] === -13 ? 3 : 7]);
    m.solid(plan, 0, y, stone, paint("#b3aa98"));
    for (const q of from(plan, 133).slice(0, 4))
      on(m, q, () => {
        const h = q.w / 2;
        panel(
          m,
          -h + 0.5,
          h - 0.5,
          0.1,
          y - 1.6,
          0.05,
          facade("#3a3f42", "#2c4650", {
            pane: 2.2,
            storey: 3.9,
            band: 0.12,
            pier: 0.06,
            depth: 0.2,
          }),
        );
        const f = new Faces();
        block(f, [-h, h], [3.7, 4.4], [0, 1.4]);
        block(f, [-h - 0.2, h + 0.2], [y - 1.4, y], [0, 0.5]);
        f.into(m, stone);
      });
  }
  signs.push(["No.9", 6, "#e4e6e6", s, 0, 9, 3.4]);
};

const PELAGOS: Point[] = [
  [461.5, -640.6],
  [446.2, -626],
  [467.2, -604.1],
  [482.4, -618.9],
];
const PELAGOS_BASE: Point[] = [
  [461.5, -640.6],
  [446.2, -626],
  [441.5, -617.6],
  [446.7, -601.3],
  [466, -602.8],
  [482.4, -618.9],
  [488.2, -629.8],
  [487.3, -637.5],
  [474.8, -648.3],
  [467, -648.9],
];

/** Pelagos, 126 m: white ladders of balconies between plain grey walls. */
export const pelagos: Tower = (m, signs) => {
  const F = 3.4;
  const foot = 18;
  const top = 120;
  const grey = panels("#c9cbc9", 2.4, 1.1, 0, 0.16);
  const white = paint("#dcdedc", 0.18);
  const { deep } = looks(F);
  const open = deep("#d5d7d5", "#2c3237", 0.32, 3.6, 0.09);
  const broad: Strip[] = [
    { w: 0.16, f: grey },
    { w: 0.68, f: open, z: -0.5 },
    { w: 0.16, f: grey },
  ];
  const narrow: Strip[] = [
    { w: 0.26, f: grey },
    { w: 0.48, f: open, z: -0.5 },
    { w: 0.26, f: grey },
  ];
  body(m, PELAGOS, foot, top, [narrow, broad], white, white, 316);
  for (const [k, s] of from(PELAGOS, 316).entries()) {
    decked(
      m,
      s,
      k % 2 ? broad : narrow,
      [1],
      floors(foot, F, 30, 1),
      0.7,
      white,
      metal("#93a3a9", 0.05),
    );
    on(m, s, () => {
      const f = new Faces();
      hoop(f, [-s.w / 2, s.w / 2], [top - 0.6, top + 6], [-0.6, 0.15], 1.2);
      block(f, [-s.w * 0.24, s.w * 0.24], [68, 71.4], [-0.5, 0.2]);
      f.into(m, white);
    });
  }
  m.solid(grow(PELAGOS, -2.4), top, top + 5, louvres("#a9adad", 3, 0.5), white);
  // Podium of travertine blocks with slots; the lobby is dark carved stone.
  const stone = panels("#a9a7a2", 3, 1.5, 0, 0.16);
  m.solid(PELAGOS_BASE, 0, foot + 1, stone, paint("#8e8c86"));
  for (const s of from(PELAGOS_BASE, 316))
    on(m, s, () => {
      const h = s.w / 2;
      const door = s.heading > 280;
      if (door && s.w > 15) {
        panel(m, -h * 0.8, h * 0.8, 6, 13.6, 0.12, panels("#4b4540", 1.6, 0.8));
        panel(m, -h * 0.8, h * 0.8, 0, 6, 0.1, shop("#1d1d1d", "#3f4a4c"));
        signs.push(["PELAGOS", 9, "#c3b9a5", s, 0, 9.8, 0.3]);
        return;
      }
      if (s.w < 8) return;
      panel(m, -h * 0.8, h * 0.8, 0.1, 4, 0.05, shop());
      for (const y of [6.4, 10.4, 14.2])
        panel(
          m,
          -h * 0.7,
          h * (y > 10 ? 0.1 : 0.6),
          y,
          y + 1.4,
          0.05,
          louvres("#55534f", 2, 0.24),
        );
      m.box([0, foot + 1, -1.2], [s.w * 0.8, 1.2, 1.4], leaf("#3d6a30"));
    });
};

const DUSIT: Point[] = [
  [495.5, -573.4],
  [487.3, -563.2],
  [491.6, -550.2],
  [501.7, -541.4],
  [515, -557.9],
];

/** Dusit Princess Residences, 174 m: a black flame opens between white wings. */
export const dusit: Tower = (m, signs) => {
  const F = 3.9;
  const foot = 9;
  const top = 146;
  const white = paint("#e3e4df", 0.18);
  const { ribbon, glass, deep } = looks(F);
  const band = ribbon("#e3e4df", "#27435c", 0.5, 3.2);
  const dark = glass("#1f2c38", "#39424a", 1.5, 0.05);
  const slabs = deep("#d9d9d0", "#1b242c", 0.28, 4, 0.04);
  const all = from(DUSIT, 129);
  each(m, all, (s) => {
    const h = s.w / 2;
    panel(m, -h, h, foot, top, 0, dark);
    // White wings start broad at the foot and thin out in a long curve.
    const wing = (side: number, foot_: number, head: number, power: number) =>
      m.sheet(
        1,
        16,
        (u, v): Vec => {
          const wide = foot_ + (head - foot_) * v ** power;
          const x = -h + wide * s.w * u;
          return [side > 0 ? -x : x, foot + v * (top - foot), 0.35];
        },
        band,
        [s.w * 0.6 * (side > 0 ? -1 : 1), top - foot],
      );
    const way = Math.round(s.heading);
    if (way > 100 && way < 150) {
      wing(1, 0.86, 0.3, 1.5);
      wing(-1, 0.05, 0.04, 1);
    } else if (way > 200 && way < 280) {
      wing(-1, way > 240 ? 0.62 : 0.2, 0.06, 0.8);
      wing(1, way > 240 ? 0.05 : 0.55, 0.12, 0.8);
      panel(m, -h * 0.36, h * 0.36, foot, top, 0.12, slabs);
    } else {
      panel(m, -h, -h * 0.24, foot, top - 6, 0.35, band);
      panel(m, h * 0.24, h, foot, top - 6, 0.35, band);
      panel(m, -h * 0.24, h * 0.1, foot, top, 0.2, slabs);
    }
  });
  // Balconies on the dark part of the south-western corner.
  for (const s of all.filter((q) => q.heading > 200 && q.heading < 280))
    decked(
      m,
      s,
      [
        { w: 0.32, f: dark },
        { w: 0.36, f: dark },
        { w: 0.32, f: dark },
      ],
      [1],
      floors(foot, F, 35, 1),
      1.4,
      paint("#d9d9d0"),
      metal("#7f8b90", 0.05),
    );
  // The crest: a curved blade higher on the west, and a mast.
  const c = middle(DUSIT);
  const lift = (x: number, z: number) =>
    160 -
    10 * Math.min(1, Math.max(0, (x - 487 + (z + 573) * 0.4) / 34)) ** 1.3;
  const loop = [...DUSIT, DUSIT[0]];
  const steps = loop.slice(0, -1).flatMap((a, i): Point[] => {
    const b = loop[i + 1];
    return [0, 1, 2].map((k) => [
      a[0] + ((b[0] - a[0]) * k) / 3,
      a[1] + ((b[1] - a[1]) * k) / 3,
    ]);
  });
  const ring = [...steps, steps[0]];
  m.sheet(
    ring.length - 1,
    1,
    (u, v) => {
      const [x, z] = ring[Math.round(u * (ring.length - 1))];
      return [x, top + v * (lift(x, z) - top), z];
    },
    dark,
    [75, 14],
  );
  m.plate({ y: top + 2, p: DUSIT }, paint("#8f9294"));
  m.run(
    ring.map(([x, z]): Vec => [x, lift(x, z), z]),
    [
      [-0.35, -0.6],
      [0.35, -0.6],
      [0.35, 0.3],
      [-0.35, 0.3],
      [-0.35, -0.6],
    ],
    white,
  );
  mast(m, [c[0] + 3, c[1] - 1], top, 174, 0.7);
  // White boxes by the quay carry the name of the hotel.
  const [s] = from(DUSIT, 129);
  const stone = paint("#d7d5cc", 0.22);
  for (const [x, z, y] of [
    [[-16, 22], [-6, 9], foot],
    [[-6, 26], [-10, 5], 13],
  ] as [Point, Point, number][]) {
    const plan = plot(s, x, z);
    m.solid(plan, 0, y, stone, paint("#b9b6ab"));
    for (const q of from(plan, 129))
      on(m, q, () => {
        panel(
          m,
          -q.w / 2 + 0.6,
          q.w / 2 - 0.6,
          0.1,
          y - 3.4,
          0.05,
          facade("#4a4d4e", "#2c4048", {
            pane: 2.4,
            storey: 4.2,
            band: 0.1,
            pier: 0.05,
            depth: 0.3,
          }),
        );
        const f = new Faces();
        block(f, [-q.w / 2 - 0.4, q.w / 2 + 0.4], [y - 3, y], [0, 0.6]);
        f.into(m, stone);
      });
  }
  signs.push(["dusit princess", 9, "#7a4a86", s, 14, 11.3, 5.9]);
};

const SHORES: Point[] = [
  [423, -476],
  [443.4, -497.5],
  [410.3, -528.7],
  [389.8, -507.1],
];
const SHORES_BASE: Point[] = [
  [434.8, -479.3],
  [448, -493],
  [410.3, -528.7],
  [394.7, -585.4],
  [371.6, -591.6],
  [349.2, -580.8],
  [389.8, -507.1],
  [390.2, -496.6],
  [408.2, -480.3],
  [423, -476],
];

/** Marina Shores, 186 m: white slabs with bronze glass, fins above the roof. */
export const marinaShores: Tower = (m, signs) => {
  const F = 3.35;
  const foot = 9;
  const top = 176;
  const white = paint("#dcdcd6", 0.2);
  const bronze = facade("#d3d2cb", "#5d5140", {
    pane: 2.6,
    storey: F,
    band: 0.17,
    pier: 0.07,
    depth: 0.4,
  });
  const { deep } = looks(F);
  const open = deep("#d9d8d1", "#40382d", 0.2, 5.2, 0.04);
  const broad: Strip[] = [
    { w: 0.22, f: open },
    { w: 0.26, f: bronze, z: -0.3 },
    { w: 0.04, f: white, z: 0.7 },
    { w: 0.26, f: bronze, z: -0.3 },
    { w: 0.22, f: open },
  ];
  const narrow: Strip[] = [
    { w: 0.32, f: open },
    { w: 0.36, f: bronze, z: -0.3 },
    { w: 0.32, f: open },
  ];
  body(m, SHORES, foot, top, [narrow, broad], white, white, 314);
  for (const [k, s] of from(SHORES, 314).entries())
    decked(
      m,
      s,
      k % 2 ? broad : narrow,
      k % 2 ? [0, 4] : [0, 2],
      floors(foot, F, 50, 1),
      1.6,
      white,
      metal("#9fa9a8", 0.05),
    );
  for (const s of from(SHORES, 314))
    on(m, s, () => {
      const f = new Faces();
      const n = Math.round(s.w / 2.6);
      for (let i = 0; i <= n; i++)
        block(
          f,
          [-s.w / 2 + (i * s.w) / n - 0.14, -s.w / 2 + (i * s.w) / n + 0.14],
          [top, top + 9.4],
          [-1.4, 0.4],
        );
      block(f, [-s.w / 2, s.w / 2], [top + 8.6, top + 9.2], [-1.4, 0.3]);
      f.into(m, white);
    });
  m.solid(grow(SHORES, -5), top, top + 6, louvres("#b5b3ab", 3, 0.5), white);
  signs.push(["EMAAR", 10, "#f3f1ea", from(SHORES, 133)[0], 0, top + 5, 0.7]);
  // Podium wrapped in upright bronze slats, a garden with pools on the roof.
  const slats = facade("#a88c64", "#5b4a34", {
    pane: 0.5,
    storey: 8,
    band: 0.02,
    pier: 0.5,
    depth: 0.3,
  });
  m.solid(SHORES_BASE, 0, foot, slats, paint("#b9ad98"));
  ledge(m, SHORES_BASE, foot - 0.7, 1.2, 0.35, paint("#cfc3ad", 0.2));
  for (const s of sides(SHORES_BASE))
    if (s.w > 9)
      on(m, s, () => {
        if (s.heading > 120 && s.heading < 300)
          panel(m, -s.w / 2 + 1, s.w / 2 - 1, 0.1, 4.4, 0.08, shop());
        m.box([0, foot, -2], [s.w * 0.86, 1.1, 1.6], leaf("#41692f"));
      });
  const water = metal("#3aa7c4", 0.5);
  m.box([388, foot + 0.35, -536], [9, 0.25, 26], water, 0.45);
  m.box([374, foot + 0.35, -566], [6, 0.25, 12], water, 0.45);
  m.box([383, foot + 0.3, -574], [16, 0.12, 14], leaf("#5d8a3a"), 0.45);
};
