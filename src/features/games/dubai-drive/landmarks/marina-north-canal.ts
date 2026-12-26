// Ciel, DAMAC Heights and Cayan Tower at the mouth of the northern basin.
import {
  facade,
  grow,
  lamp,
  ledges,
  louvres,
  type Model,
  metal,
  oval,
  paint,
  panels,
  weave,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  balconies,
  block,
  climb,
  each,
  fit,
  floors,
  from,
  looks,
  on,
  place,
  type Sign,
  shop,
  sides,
  veil,
} from "./marina-north-kit";

/** Podium of Ciel as mapped. */
const CIEL: Point[] = [
  [478.7, -1045.1],
  [481, -1036.7],
  [496.7, -1020.4],
  [501.9, -1016],
  [508.5, -1014.9],
  [514.8, -1016.8],
  [550.9, -1048.3],
  [557.5, -1055.1],
  [559.6, -1062.1],
  [557, -1070.3],
  [549.5, -1074.6],
  [541.2, -1074.4],
  [526.8, -1069.7],
  [486.5, -1057.8],
  [480, -1053.1],
];

/**
 * Ciel, 373 m: two shells of blue glass with a slot between them that looks out
 * to sea. Garden atriums fill the slot; near the top it is open to the sky.
 */
export function ciel(m: Model, signs: Sign[] = []) {
  const turn = (-145 * Math.PI) / 180;
  const at: Point = [507.5, -1040];
  const foot = 40;
  const top = 368;
  const gap = [309, 347];
  const knots = [
    [0, 18.4, 15.2],
    [110, 20, 16],
    [215, 20.6, 16.2],
    [290, 18.6, 15],
    [340, 15.6, 13],
    [374, 13.2, 11.6],
  ];
  const size = (y: number) => {
    let i = 1;
    while (i < knots.length - 1 && y > knots[i][0]) i++;
    const [a, b] = [knots[i - 1], knots[i]];
    const t = (y - a[0]) / (b[0] - a[0]);
    const s = t * t * (3 - 2 * t);
    return [a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
  };
  const HALF = 5.6;
  /** One shell from slot to slot: x stays on the side of `s`. */
  const shell =
    (s: number) =>
    (y: number): Point[] => {
      const [a, b] = size(y);
      const start = Math.acos(Math.min(HALF / a, 1));
      return Array.from({ length: 21 }, (_, i): Point => {
        const t = start - (i / 20) * start * 2;
        const p = 2.35;
        const u = a * Math.cos(t) ** (2 / p);
        const v = b * Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** (2 / p);
        return s > 0 ? [u, v] : [-u, -v];
      });
    };
  const storey = 4.1;
  const sky = facade("#4d7f9f", "#2f6f9f", {
    pane: 1.5,
    storey: storey * 2,
    band: 0.04,
    pier: 0.04,
    depth: 0.05,
  });
  m.at(at[0], 0, at[1], turn, () => {
    for (const s of [1, -1]) {
      const ring = shell(s);
      veil(m, ring, climb(foot, top, 13), [0, 20], sky);
      // The rim rises towards the middle of each shell.
      const rim = ring(top);
      m.sheet(
        20,
        1,
        (u, v) => {
          const [x, z] = rim[Math.round(u * 20)];
          return [x, top + v * (1 + 4.6 * Math.sin(u * Math.PI)), z];
        },
        fit(sky, 30),
        [30, 5],
      );
    }
    const white = paint("#e3e8ea", 0.6);
    const f = new Faces();
    // Edges of the shells along the slot, on both ends.
    for (const end of [1, -1])
      for (const y of climb(foot, top, 13).slice(0, -1)) {
        const [y1, z0, z1] = [
          y + (top - foot) / 25,
          size(y)[1],
          size(y + 13)[1],
        ];
        for (const s of [1, -1])
          f.quad(
            [s * HALF, y, end * z0 * 0.985],
            [s * HALF, y, end * (z0 - 4)],
            [s * HALF, y1, end * (z1 - 4)],
            [s * HALF, y1, end * z1 * 0.985],
          );
      }
    // Floors of the atriums, every six storeys, with their white portals.
    const step = storey * 6;
    const [low, high] = gap;
    for (let y = foot; y < low - 2; y += step) {
      const z = size(y)[1];
      const y1 = Math.min(y + step, low);
      panel(
        m,
        -HALF,
        HALF,
        y,
        y1,
        z - 3,
        facade("#e6edf0", "#8fb3c4", {
          pane: 3.6,
          storey: 4.55,
          band: 0.12,
          pier: 0.1,
          depth: 0.4,
        }),
      );
      block(f, [-HALF, HALF], [y - 0.7, y + 0.5], [z - 3, z - 0.5]);
      for (const s of [1, -1])
        block(
          f,
          s > 0 ? [HALF - 0.7, HALF] : [-HALF, -HALF + 0.7],
          [y, y1],
          [z - 3, z - 0.4],
        );
    }
    f.into(m, white);
    // The far end of the slot is closed below the opening.
    veil(
      m,
      (y) => [
        [HALF, -size(y)[1] * 0.98],
        [-HALF, -size(y)[1] * 0.98],
      ],
      climb(foot, low, 13),
      [0, 1],
      sky,
    );
    // Terrace at the foot of the opening and the bridge above it.
    for (const [y0, y1] of [
      [low - 1, low + 0.4],
      [high, top - 2],
    ])
      m.box(
        [0, y0, 0],
        [HALF * 2 + 0.4, y1 - y0, size(y0)[1] * 1.9],
        y0 < 320 ? white : sky,
      );
    m.box([0, low + 0.4, 0], [HALF * 2, 1.4, 20], paint("#54703c"));
    m.box([0, high - 0.4, 0], [HALF * 1.9, 0.4, 24], lamp("#dcefff", 0.9));
    m.plate({ y: top - 4, p: oval(14, 12, 24) }, paint("#8b9296"));
  });
  // White bands round the podium, slit by black louvres, on leaning columns.
  const white = panels("#d8d9d6", 5, 2.6, 0, 0.35);
  const slit = paint("#1d2124");
  const wide = sides(CIEL);
  const foots = [0, 8.8];
  m.solid(
    grow(CIEL, -2.4),
    foots[0],
    foots[1],
    shop("#23282b", "#33414a"),
    slit,
  );
  m.solid(grow(CIEL, -0.5), 8.5, 39.5, slit, slit);
  const upper = 5.4;
  m.solid(CIEL, foots[1] - 1.5, foots[1] + upper, white, white);
  m.solid(CIEL, 32, 41.2, white, paint("#b8bab6"));
  for (let k = 0; k < 7; k++) {
    const y = foots[1] + upper + 0.7 + k * 2.55;
    wide.forEach((s, i) => {
      // The slits run out towards the rounded nose that carries the name.
      if (i >= 2 && i <= 4) return;
      const x1 = i === 1 ? s.w * (-0.18 + 0.1 * Math.abs(k - 3)) : s.w / 2;
      on(m, s, () => {
        panel(m, -s.w / 2, s.w / 2, y, Math.min(y + 1.85, 32.4), 0, white);
        if (i === 1) panel(m, x1, s.w / 2, y + 1.8, y + 2.6, 0, white);
      });
    });
  }
  for (const s of wide.slice(2, 5))
    on(m, s, () =>
      panel(m, -s.w / 2 - 0.1, s.w / 2 + 0.1, foots[1] + 5, 33, 0.05, white),
    );
  for (const i of [0, 1, 2, 3, 4, 5, 14]) {
    const p = grow(CIEL, -1.5)[i];
    const q = grow(CIEL, -6)[i];
    m.bar(
      [
        [q[0], -0.5, q[1]],
        [p[0], 8.4, p[1]],
      ],
      0.75,
      paint("#c9cbc8", 0.3),
      10,
    );
  }
  signs.push(["CIEL", 11, "#2a2f33", wide[1], 4, 27, 0.4]);
  signs.push(["CIEL", 11, "#2a2f33", wide[8], 0, 27, 0.4]);
}

const HEIGHTS: Point[] = [
  [610.7, -1016.1],
  [634.8, -1037.8],
  [598, -1078.3],
  [573.9, -1056.6],
];

/**
 * DAMAC Heights, 335 m: balconies sweep along the two broad sides, blue glass
 * folds over the ends, and two white blades close the top.
 */
export function damacHeights(m: Model, signs: Sign[] = []) {
  const [sea] = from(HEIGHTS, 318);
  const [cx, cz] = place(sea, [0, -26]);
  const storey = 3.55;
  const { glass, deep } = looks(storey);
  const blue = glass("#2d5b94", "#54749a", 1.7, 0.08);
  const open = deep("#94a99e", "#1e2a2f", 0.28, 5.4, 0.03);
  const white = paint("#dfe3e4", 0.2);
  const grey = paint("#c9ccca", 0.12);
  const roof = 304;
  // Balconies end lower towards the canal than on the other side.
  const shoulder = (sw: boolean) => (sw ? 254 : 286);
  // Half the length and half the width at a height.
  const long = (y: number) => 23 - 7.5 * Math.max(0, (y - 90) / 214) ** 2.1;
  const wide = (y: number, sw = true) =>
    (y > shoulder(sw) + 0.1 ? 14.4 : 17) -
    2.8 * Math.max(0, (y - 100) / 204) ** 2;
  // Local z looks out to sea; x points south-west, to the right from there.
  const N = 6;
  /** Half the width of the balconies at each end. */
  const bay = (s: number) => (s > 0 ? 3.4 : 6.2);
  const plan = (y: number): Point[] => {
    const l = long(y);
    const c = 3.2;
    const flank = (s: number) =>
      Array.from({ length: N + 1 }, (_, i): Point => {
        const t = (i / N) * 2 - 1;
        return [s * (wide(y, s > 0) - 2.6 * t * t), -s * t * (l - c)];
      });
    const end = (s: number): Point[] => [
      [-s * (wide(y, s < 0) - 4.2), s * (l - 0.7)],
      [-s * bay(s), s * l],
      [s * bay(s), s * l],
      [s * (wide(y, s > 0) - 4.2), s * (l - 0.7)],
    ];
    return [...end(1), ...flank(1), ...end(-1), ...flank(-1)];
  };
  const E = 4;
  const slab = new Faces();
  const rail = new Faces();
  m.at(cx, 0, cz, sea.turn, () => {
    for (const [y0, y1] of [
      [21, 254],
      [254, 286],
      [286, roof],
    ]) {
      const ys = climb(y0 + 0.01, y1, 14);
      for (const half of [0, E + N + 1]) {
        const p = (a: number, b: number, f = blue) =>
          veil(m, plan, ys, [half + a, half + b], f);
        p(0, 1);
        p(1, 2, open);
        p(2, 3);
        p(3, 4);
        // Glass takes over from the balconies above the shoulder.
        p(
          4,
          4 + N,
          y1 > shoulder(!half) ? glass("#33567c", "#7b93a6", 1.8, 0.08) : open,
        );
        p(4 + N, 5 + N);
      }
      m.plate({ y: y1, p: plan(y1 - 0.02) }, grey);
    }
    m.fine = true;
    for (const y of floors(21, storey, 79, 1)) {
      const ring = plan(y);
      for (const half of [0, E + N + 1]) {
        if (y < shoulder(!half))
          balconies(
            slab,
            rail,
            [0, 1, 3, 5, 6].map((i): Point => {
              const [x, z] = ring[half + 4 + i];
              const t = (i / N) * 2 - 1;
              return [x + Math.sign(x) * (1.5 - 0.7 * t * t), z];
            }),
            [y],
          );
        const s = half ? -1 : 1;
        const l = long(y);
        balconies(
          slab,
          rail,
          s > 0
            ? [
                [-3.3, l],
                [-3.3, l + 1.1],
                [3.3, l + 1.1],
                [3.3, l],
              ]
            : [
                [6.1, -l],
                [6.1, -l - 1.1],
                [-6.1, -l - 1.1],
                [-6.1, -l],
              ],
          [y],
        );
      }
    }
    slab.into(m, paint("#c3c9c4"), paint("#7d8582"));
    rail.into(m, metal("#7c968f", 0.05));
    m.fine = false;
    // Two blades with louvred hearts stand on the roof, one higher.
    const blade = new Faces();
    for (const [s, high, inner] of [
      [1, 335, "#4a5660"],
      [-1, 327, "#4a5660"],
    ] as const) {
      const w = wide(roof, s > 0) - 0.6;
      const [l, t] = [long(roof) - 0.6, 5.5];
      const at = (z: number, y: number, x: number) =>
        [s * x, y, s * z] as [number, number, number];
      for (const [x, way] of [
        [w, 1],
        [w - 1.6, -1],
      ]) {
        const q = [
          at(l, roof, x),
          at(-l, roof, x),
          at(-l + 2.5, high - 5, x),
          at(t - 6, high, x),
          at(t, high, x),
        ];
        for (let i = 1; i + 1 < q.length; i++)
          way > 0
            ? blade.quad(q[0], q[i], q[i + 1], q[i + 1])
            : blade.quad(q[0], q[i + 1], q[i], q[i]);
      }
      const rim = [
        [l, roof],
        [t, high],
        [t - 6, high],
        [-l + 2.5, high - 5],
        [-l, roof],
      ];
      for (let i = 0; i + 1 < rim.length; i++) {
        const [a, b] = [rim[i], rim[i + 1]];
        blade.quad(
          at(a[0], a[1], w),
          at(b[0], b[1], w),
          at(b[0], b[1], w - 1.6),
          at(a[0], a[1], w - 1.6),
        );
      }
      const heart = new Faces();
      heart.quad(
        at(l - 4.5, roof + 5, w + 0.08),
        at(-l + 4, roof + 5, w + 0.08),
        at(-l + 5.5, high - 8.5, w + 0.08),
        at(1, high - 4.5, w + 0.08),
      );
      heart.into(m, louvres(inner, 2, 0.5));
    }
    blade.into(m, white);
    m.box([0, roof, 0], [wide(roof) * 1.5, 9, 14], blue);
    m.box([0, roof + 9, 0], [wide(roof) * 1.5, 0.6, 14.4], white);
  });
  const deck: Side4 = from(HEIGHTS, 318);
  // Parking floors behind grey-sand stone; strips and slots of slanted lattice.
  const stone = panels("#b3aca0", 1.8, 0.9, 0, 0.12);
  const mesh = facade("#a29c90", "#3a3f41", {
    pane: 0.9,
    storey: 1.9,
    band: 0.16,
    pier: 0.3,
    depth: 0.25,
  });
  const lace = weave("#c4bdb0", "#3a3d3c", 0.55, 0.2);
  const hall = shop("#4c6a66", "#1f6a66");
  each(m, deck, (s, k) => {
    const h = s.w / 2;
    const f = new Faces();
    if (k === 2) {
      // Towards the bay: a glass hall on a plinth turns the corner to the right.
      panel(m, -h, 4.6, 0, 21, 0, stone);
      panel(m, 4.6, h, 6.6, 21, 0, stone);
      for (let i = 0; i < 7; i++)
        panel(m, -h + 0.9 + i * 1.55, -h + 2 + i * 1.55, 3.4, 20, 0.05, lace);
      for (const y of [10.4, 13.4, 16.4])
        panel(m, -3.6, 5.4, y, y + 1.5, 0.05, lace);
    } else if (k === 3) {
      panel(m, -h, -h + 11, 6.6, 21, 0, stone);
      panel(m, -h + 11, h, 0, 21, 0, stone);
      // Short dark slits lie scattered over the narrow end.
      for (let i = 0; i < 16; i++) {
        const x = -h + 2 + ((i * 7.3) % (s.w - 6));
        const y = 8.4 + ((i * 4.7) % 11);
        block(f, [x, x + 2 + (i % 3)], [y, y + 0.28], [-0.1, 0.05]);
      }
      f.into(m, paint("#3a3b3a"));
    } else {
      panel(m, -h, h, 0, 21, 0, stone);
      for (const y of [6.4, 10.6, 14.8])
        for (const [a, b] of k === 0
          ? [[-0.44, 0.44]]
          : [
              [-0.46, -0.05],
              [0.03, 0.44],
            ])
          panel(m, a * s.w, b * s.w, y, y + 2, 0.06, mesh);
    }
    if (k < 2) return;
    const [x0, x1] = k === 2 ? [4.6, h] : [-h, -h + 11];
    panel(m, x0, x1, 1.2, 6.6, -2, hall);
    block(f, [x0, x1], [0, 1.2], [-2, 0.4]);
    block(f, [x0, x1], [6.2, 6.7], [-2, 0.02]);
    if (k === 2) block(f, [x0 - 0.3, x0], [1.2, 6.6], [-2, 0]);
    else block(f, [x1, x1 + 0.3], [1.2, 6.6], [-2, 0]);
    f.into(m, paint("#d6d2c8", 0.2));
    m.fine = true;
    f.band(
      [
        [x0, 0.3],
        [x1, 0.3],
      ],
      1.25,
      2.3,
    );
    f.into(m, metal("#86ada4", 0.05));
    m.fine = false;
  });
  const [px, pz] = place(deck[2], [deck[2].w / 2 - 0.9, -0.9]);
  m.bar(
    [
      [px, 1.2, pz],
      [px, 6.4, pz],
    ],
    0.55,
    paint("#e6e4de", 0.2),
    12,
  );
  m.plate({ y: 20.8, p: HEIGHTS }, paint("#a8a99f"));
  signs.push(["DAMAC HEIGHTS", 12, "#e9edee", deck[0], -6, 18.6, 0.3]);
  signs.push(["DAMAC HEIGHTS", 11, "#eef0ef", deck[2], 5, 17, 0.3]);
  // The large letters stand on the glass at both ends.
  const [front, , back] = deck;
  for (const [s, y] of [
    [front, 118],
    [back, 120],
    [back, 214],
  ] as const) {
    const out = s === front ? -26 + long(y) + 1.6 : -28.7 + long(y) + 1.6;
    signs.push(["DAMAC", 19, "#f3f6f7", s, 0, y, out]);
  }
}
type Side4 = ReturnType<typeof from>;

const CAYAN: Point[] = [
  [563.9, -1014.3],
  [538.5, -983.6],
  [567.1, -960.2],
  [592.5, -990.9],
];

/** Cayan Tower, 306 m: turns ninety degrees from its foot to its crown. */
export function cayan(m: Model, signs: Sign[] = []) {
  const [cx, cz] = [565.5, -987.2];
  const H = 292;
  const count = 75;
  const storey = H / count;
  const base = CAYAN.flatMap(([x, z], i): Point[] => {
    const [u, v] = CAYAN[(i + 1) % 4];
    return [0, 1, 2, 3].map((k) => [
      x + ((u - x) * k) / 4 - cx,
      z + ((v - z) * k) / 4 - cz,
    ]);
  });
  const at = (y: number): Point[] => {
    const a = (y / H) * (Math.PI / 2);
    // The mapped outline covers the foot; the shaft is a little slimmer.
    const s = 0.95;
    const [c, d] = [Math.cos(a) * s, Math.sin(a) * s];
    return base.map(([x, z]) => [cx + x * c - z * d, cz + x * d + z * c]);
  };
  const white = paint("#e4e4df", 0.14);
  // Windows sit between fins that shift from floor to floor with the turn.
  const skin = facade("#dedfda", "#3c4a52", {
    pane: 1.85,
    storey,
    band: 0.26,
    pier: 0.46,
    depth: 0.6,
  });
  const ys = climb(0, H, storey * 1.5);
  for (let k = 0; k < 4; k++) veil(m, at, ys, [k * 4, k * 4 + 4], skin);
  for (let k = 0; k < 4; k++)
    m.bar(
      climb(0, H, 13).map((y) => {
        const [x, z] = at(y)[k * 4];
        return [x, y, z];
      }),
      0.85,
      white,
      6,
    );
  m.plate({ y: H - 0.5, p: at(H) }, paint("#a7a9a6"));
  // A comb of posts of uneven height stands on the roof edge.
  const edge = grow(at(H), 0.15);
  const posts = new Faces();
  let state = 77;
  edge.forEach((a, i) => {
    const b = edge[(i + 1) % edge.length];
    for (let k = 0; k < 5; k++) {
      state = (state * 48271) % 2147483647;
      const r = state / 2147483647;
      const t = k / 5;
      const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const corner = i % 4 === 0 && k === 0;
      const high = corner ? 14 : 4.5 + r * 8;
      m.box([x, H, z], [0.42, high, 0.42], white, 0.7);
    }
  });
  posts.into(m, white);
  for (const y of [H + 3.6, H + 7])
    m.tower(
      [
        { y, p: edge },
        { y: y + 0.5, p: edge },
      ],
      white,
      null,
    );
  m.fine = true;
  // Straight between the corners, so four points a floor will do.
  ledges(
    m,
    (y) => at(y).filter((_, i) => i % 4 === 0),
    floors(0, storey, count, 1),
    0.16,
    0.3,
    white,
  );
  m.fine = false;
  // Low wing along the promenade: dark louvres with the name, white upstairs.
  const wing: Point[] = [
    [574, -968],
    [588, -963],
    [603, -969],
    [613, -979],
    [620, -991],
    [624, -1003],
    [612, -1012],
    [600, -1001],
    [592.5, -990.9],
  ];
  const black = louvres("#34393c", 4, 0.28, 0.1);
  const grey = louvres("#949b9f", 4, 0.42, 0.18);
  m.solid(grow(wing, -0.6), 0, 5.2, shop(), white);
  m.solid(wing, 5.2, 14.5, grey, paint("#b0b3b0"));
  const upper: Point[] = [
    [580, -976],
    [592, -972],
    [606, -983],
    [610, -996],
    [598, -1000],
    [592.5, -990.9],
  ];
  m.solid(upper, 14.5, 20.5, louvres("#c9cbc7", 4, 0.5), paint("#b5b7b2"));
  const f = new Faces();
  for (const s of sides(wing).slice(0, 5)) {
    on(m, s, () => {
      m.fine = true;
      block(f, [-s.w / 2, s.w / 2], [4.6, 5.2], [0, 1.5]);
      for (const y of [5.8, 6.5])
        block(f, [-s.w / 2, s.w / 2], [y, y + 0.12], [0, 0.9]);
      f.into(m, metal("#8a8f92"));
      m.fine = false;
    });
  }
  // The end towards DAMAC Heights is white: two storeys of smooth panels, tall
  // dark windows, and beside each of them strips pierced with upright slots.
  const plain = paint("#e2e2dd", 0.2);
  const dark = shop("#3c4042", "#39464b");
  for (const s of sides(wing).slice(4, 7)) {
    on(m, s, () => {
      const h = s.w / 2;
      const n = Math.max(1, Math.round(s.w / 5.4));
      panel(m, -h, h, 0, 9.8, 0.12, plain);
      block(f, [-h, h], [9.8, 10.3], [0, 0.3]);
      block(f, [-h, h], [4.9, 5.15], [0.1, 0.2]);
      f.into(m, plain);
      for (let i = 0; i < n; i++) {
        const x = -h + ((i + 0.5) * s.w) / n;
        for (const y of [0.1, 5.3]) {
          panel(m, x - 1, x + 1, y, y + 4.3, 0.15, dark);
          m.fine = true;
          for (const e of [-1, 1])
            for (let c = 0; c < 4; c++)
              for (let r = 0; r < 9; r++)
                block(
                  f,
                  [
                    x + e * 1.45 + c * 0.17 - 0.3,
                    x + e * 1.45 + c * 0.17 - 0.22,
                  ],
                  [
                    y + 0.15 + r * 0.46 + (c % 2) * 0.23,
                    y + 0.45 + r * 0.46 + (c % 2) * 0.23,
                  ],
                  [0.1, 0.135],
                );
          f.into(m, paint("#33383b"));
          m.fine = false;
        }
      }
    });
  }
  const name = sides(wing)[3];
  signs.push(["CAYAN TOWER", 10, "#f4f6f6", name, 0, 10.2, 0.4]);
  signs.push(["برج كيان", 8, "#f4f6f6", name, 0, 12.3, 0.4]);
  // Dark box beside the foot that carries the name towards the bridge.
  const [west] = from(CAYAN, 310);
  on(m, west, () => {
    panel(m, -16, 14, 0, 13.5, 6, black);
    f.slab(
      [
        [-16, 0],
        [-16, 6],
        [14, 6],
        [14, 0],
      ],
      0,
      13.5,
      true,
    );
    f.into(m, paint("#33383b"));
  });
  signs.push(["CAYAN TOWER", 13, "#e6eaeb", west, 0, 7.6, 6.4]);
  signs.push(["برج كيان", 10, "#e6eaeb", west, 0, 10, 6.4]);
}
