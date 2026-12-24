// 23 Marina, Marina Arcade, Al Seef Tower and the frame of Six Senses.
import {
  facade,
  grow,
  lamp,
  louvres,
  metal,
  oval,
  paint,
  type Vec,
  weave,
} from "./coat";
import { boxy, Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  arch,
  block,
  body,
  decked,
  each,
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

const EIGHT: Point[] = [
  [1114.5, -1327.2],
  [1104.3, -1315.5],
  [1105.7, -1298],
  [1117.5, -1288.1],
  [1134.5, -1289.3],
  [1144.6, -1301],
  [1143.3, -1318.5],
  [1131.5, -1328.5],
];
const EIGHT_BASE: Point[] = [
  [1123, -1342.5],
  [1087.3, -1301.9],
  [1130.2, -1264],
  [1159.2, -1296.4],
  [1157.7, -1314.4],
];

/** 23 Marina, 392 m: eight white-framed sides and a spire inside four glass leaves. */
export const marina23: Tower = (m, signs) => {
  const F = 3.62;
  const foot = 20;
  const white = paint("#dfe2e2", 0.18);
  const { ribbon, punch, deep } = looks(F);
  const big = facade("#dfe2e2", "#1f4a7a", {
    pane: 4.4,
    storey: F * 4,
    band: 0.07,
    pier: 0.08,
    depth: 0.25,
  });
  const grid = punch("#dfe2e2", "#2b4a68", 2.7, 0.42, 0.42);
  const bars = deep("#dfe2e2", "#26333d", 0.42, 6, 0.02);
  const nook = deep("#d5d9d9", "#1c262e", 0.3, 3, 0.1);
  const broad: Strip[] = [
    { w: 0.17, f: nook, z: -0.5 },
    { w: 0.04, f: white, z: 0.2 },
    { w: 0.58, f: big },
    { w: 0.04, f: white, z: 0.2 },
    { w: 0.17, f: nook, z: -0.5 },
  ];
  const belts = [
    [128, 141],
    [223, 236],
  ];
  const top = 326;
  const band = ribbon("#e3e6e6", "#2b4458", 0.5, 4);
  body(
    m,
    EIGHT,
    foot,
    belts[0][0],
    [broad, [{ w: 1, f: grid }]],
    white,
    null,
    311,
  );
  body(
    m,
    EIGHT,
    belts[0][1],
    belts[1][0],
    [[{ w: 1, f: big }], [{ w: 1, f: bars }]],
    white,
    null,
    311,
  );
  body(
    m,
    sized(EIGHT, 0.97),
    belts[1][1],
    top,
    [
      [{ w: 1, f: big }],
      [
        { w: 0.22, f: white },
        { w: 0.56, f: nook, z: -1.2 },
        { w: 0.22, f: white },
      ],
    ],
    white,
    white,
    311,
  );
  for (const [y0, y1] of belts) {
    m.solid(grow(EIGHT, 0.4), y0, y1, band, white);
    ledge(m, EIGHT, y0 - 0.5, 0.9, 0.9, white);
    ledge(m, EIGHT, y1 - 0.4, 0.9, 0.9, white);
  }
  const walls = from(EIGHT, 311);
  walls.forEach((s, k) => {
    // Posts at every corner.
    on(m, s, () => {
      m.box([-s.w / 2, foot, 0], [1.3, top - foot, 1.3], white, 0.39);
      if (k % 2 === 0) return;
      const f = new Faces();
      for (const x of [-1, 1])
        block(
          f,
          [x * s.w * 0.28 - 0.45, x * s.w * 0.28 + 0.45],
          [belts[1][1], top],
          [-0.4, 0.7],
        );
      f.into(m, white);
    });
    const one: Strip[] = [{ w: 1, f: bars }];
    if (k % 2) {
      decked(m, s, one, [0], floors(belts[0][1], F, 23, 0), 0.7, white, null);
      decked(
        m,
        s,
        [
          { w: 0.2, f: bars },
          { w: 0.6, f: bars },
          { w: 0.2, f: bars },
        ],
        [1],
        floors(belts[1][1], F, 25, 1),
        k % 4 === 1 ? 2.1 : 0.7,
        white,
        null,
      );
    }
  });
  ledge(m, EIGHT, top - 0.6, 1.4, 0.7, white);
  // Four leaves of glass in white frames lean together round the spire.
  const c = middle(EIGHT);
  const { glass } = looks(4);
  const pale = glass("#5e87a6", "#c9d3d8", 1.9, 0.08);
  const at = (h: number, r: number, y: number, u = 0): Vec => {
    const a = (h * Math.PI) / 180;
    return [
      c[0] + Math.sin(a) * r + Math.cos(a) * u,
      y,
      c[1] - Math.cos(a) * r + Math.sin(a) * u,
    ];
  };
  m.solid(
    sized(EIGHT, 0.86),
    top,
    top + 9,
    ribbon("#e3e6e6", "#24425e", 0.3),
    white,
  );
  for (const h of [311, 221, 131, 41]) {
    m.sheet(
      4,
      6,
      (u, v) => {
        const y = top + v * 47;
        const half = 13 * (1 - v) + 0.5;
        const r = 18.6 * (1 - v ** 1.25) + 1.8;
        return at(
          h,
          r - 5 * (1 - v) * (u * 2 - 1) ** 2,
          y,
          (1 - u * 2) * -half,
        );
      },
      pale,
      [18, 50],
    );
    for (const s of [-1, 1])
      m.bar(
        [0, 0.25, 0.5, 0.75, 1].map((v) =>
          at(
            h,
            18.6 * (1 - v ** 1.25) + 1.9 - 5 * (1 - v),
            top + v * 47,
            s * (13 * (1 - v) + 0.5),
          ),
        ),
        0.55,
        paint("#eef1f1", 0.6),
        6,
      );
    m.bar([at(h, 1.2, top + 26), at(h, 8.8, top + 26)], 0.4, white, 5);
  }
  mast(m, c, top + 9, 392.4, 1.5);
  // Plain podium of cream stone; the drive goes in from the inner street.
  const stone = paint("#d9cdb4", 0.2);
  m.solid(EIGHT_BASE, 0, foot, stone, paint("#b9b1a0"));
  ledge(m, EIGHT_BASE, foot - 0.8, 1.2, 0.4, stone);
  each(m, from(EIGHT_BASE, 311), (s, k) => {
    const h = s.w / 2;
    const n = Math.max(1, Math.round(s.w / 9));
    panel(m, -h + 1, h - 1, 0.2, 5, 0.06, shop("#54504a", "#4d6170"));
    for (let i = 0; i < n; i++) {
      const x = -h + ((i + 0.5) * s.w) / n;
      for (const y of [7, 11, 15])
        panel(
          m,
          x - s.w / n / 2 + 0.8,
          x + s.w / n / 2 - 0.8,
          y,
          y + 2.2,
          0.06,
          louvres("#a99a7d", 3, 0.32),
        );
    }
    if (k !== 1) return;
    const f = new Faces();
    f.slab(boxy(-9, 9, 6), 5.4, 6.4, true);
    for (const x of [-8, 8]) block(f, [x - 0.6, x + 0.6], [0, 5.4], [4.4, 5.6]);
    f.into(m, white);
  });
  signs.push([
    "23 MARINA",
    9,
    "#5b5346",
    from(EIGHT_BASE, 221)[0],
    0,
    18.2,
    0.4,
  ]);
};

const SEEF_BASE: Point[] = [
  [1083.5, -1375.6],
  [1042, -1410.8],
  [1031.9, -1410],
  [1001.8, -1374.4],
  [1048.9, -1335.1],
];

/** Al Seef Tower, 215 m: bowed bays of balconies between four massive corners. */
export const alSeef: Tower = (m, signs) => {
  const F = 3.95;
  const foot = 21;
  const sand = paint("#cdbd9d", 0.18);
  const { glass, deep, punch, ribbon } = looks(F);
  const navy = glass("#1f466a", "#6c7a80", 1.5, 0.06);
  const window = punch("#cdbd9d", "#33607a", 3.4, 0.5, 0.48);
  const open = deep("#cfc0a1", "#2c2c2a", 0.4, 5, 0.05);
  const bay = ribbon("#cfc0a1", "#3f7795", 0.42, 2.2);
  const c: Point = [1043.6, -1372.6];
  const turn = from(SEEF_BASE, 310)[0].turn;
  const half = 20.2;
  const [cs, sn] = [Math.cos(turn), Math.sin(turn)];
  const square: Point[] = (
    [
      [-half, half],
      [half, half],
      [half, -half],
      [-half, -half],
    ] as Point[]
  ).map(([x, z]) => [c[0] + x * cs + z * sn, c[1] - x * sn + z * cs]);
  const face = (
    corner: typeof open,
    centre: typeof open,
    bow: number,
    out: number,
  ): Strip[] => [
    { w: 0.24, f: corner, z: -1.2 + out },
    { w: 0.12, f: navy, z: -2 },
    { w: 0.28, f: centre, z: 0, bow },
    { w: 0.12, f: navy, z: -2 },
    { w: 0.24, f: corner, z: -1.2 + out },
  ];
  const low = face(window, open, 1.6, 0);
  const mid = face(open, bay, 3.4, 0.9);
  body(m, square, foot, 78, [low], sand, sand, 310);
  body(m, square, 78, 186, [mid], sand, sand, 310);
  for (const s of from(square, 310)) {
    decked(m, s, mid, [0, 4], floors(78, F, 27, 0), 0.9, sand, null);
    on(m, s, () => {
      const f = new Faces();
      f.slab(
        [[-5.6, 0], ...swell(-5.6, 5.6, 0, 3.8), [5.6, 0]],
        76.4,
        78.4,
        true,
      );
      f.slab(
        [[-5.6, 0], ...swell(-5.6, 5.6, 0, 3.8), [5.6, 0]],
        184.6,
        186.4,
        true,
      );
      f.into(m, sand);
    });
  }
  // A ring wall of deep bands crowns it, pierced by four square lift heads.
  m.at(c[0], 0, c[1], turn, () => {
    const r = 21.4;
    m.solid(oval(r, r, 32), 186, 206, louvres("#cbbb9b", 5, 1.7, 0.1), sand);
    for (const y of [186, 191, 196, 201, 205.4])
      m.solid(oval(r + 0.7, r + 0.7, 32), y, y + 1, sand, sand);
    for (const [x, z] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      m.box([x * 13.6, 180, z * 13.6], [7.4, 35, 7.4], sand, Math.PI / 4);
      m.box([x * 13.6, 206, z * 13.6], [7.6, 5.6, 2.4], navy, Math.PI / 4);
      m.box([x * 13.6, 214.2, z * 13.6], [8.4, 1, 8.4], sand, Math.PI / 4);
    }
  });
  // Podium in brown stone, arched at street level.
  const brown = paint("#9c8b78", 0.16);
  const pale = paint("#c4b498", 0.2);
  m.solid(SEEF_BASE, 0, foot - 2, brown, paint("#a89c87"));
  m.solid(square, foot - 3, foot, sand, sand);
  ledge(m, SEEF_BASE, foot - 3.2, 1.4, 0.5, pale);
  ledge(m, SEEF_BASE, 6.4, 0.8, 0.4, pale);
  each(m, from(SEEF_BASE, 310), (s) => {
    if (s.w < 15) return;
    const [f, d] = [new Faces(), new Faces()];
    const n = Math.round(s.w / 8);
    for (let i = 0; i < n; i++) {
      const x = -s.w / 2 + ((i + 0.5) * s.w) / n;
      panel(m, x - 2.9, x + 2.9, 0.2, 5.8, 0.06, shop("#3c352d", "#59656a"));
      panel(m, x - 2.6, x + 2.6, 8.4, 11.2, 0.06, louvres("#6f6253", 2, 0.3));
      if (i % 2)
        for (const u of [-1, 0, 1])
          panel(
            m,
            x + u * 0.9 - 0.28,
            x + u * 0.9 + 0.28,
            13.4,
            15.6,
            0.08,
            paint("#4b4136"),
          );
      else arch(f, d, x, 12.4, 2.4, 4, 0.05, 0.3, 6);
    }
    f.into(m, pale);
    d.into(m, paint("#4b4136"));
  });
  for (const h of [40, 220])
    signs.push([
      "AL SEEF TOWER",
      10,
      "#ede3cf",
      from(SEEF_BASE, h)[0],
      0,
      17,
      0.4,
    ]);
};

const ARCADE: Point[] = [
  [1088.7, -1365.4],
  [1062.5, -1334.7],
  [1085.1, -1315.7],
  [1111.2, -1346.4],
];
const ARCADE_BASE: Point[] = [
  [1050.8, -1333.7],
  [1084.9, -1305],
  [1120.2, -1345.8],
  [1086.1, -1374.9],
];

/** Marina Arcade, 193 m: three slipped shafts of blue glass in white frames. */
export const marinaArcade: Tower = (m, signs) => {
  const F = 3.78;
  const foot = 21;
  const top = 185;
  const white = paint("#ded9d0", 0.18);
  const { punch, deep } = looks(F);
  const window = punch("#ded9d0", "#39566e", 3, 0.6, 0.38);
  const open = deep("#d8d2c8", "#2b3238", 0.32, 5, 0.05);
  const lines = facade("#8fa3b8", "#1f4f94", {
    pane: 0.9,
    storey: F * 2,
    band: 0.03,
    pier: 0.12,
    depth: 0.1,
  });
  const nook = deep("#c9ccd0", "#22384e", 0.3, 4, 0.04);
  const side: Strip[] = [
    { w: 0.08, f: white },
    { w: 0.24, f: window },
    { w: 0.06, f: white },
    { w: 0.24, f: open, z: -0.5 },
    { w: 0.06, f: white },
    { w: 0.24, f: window },
    { w: 0.08, f: white },
  ];
  body(m, ARCADE, foot, top, [side, [{ w: 1, f: white }]], white, white, 310);
  // On both ends: tall frames filled in turn with ribbed glass and balconies.
  for (const [i, h] of [40, 220].entries())
    for (const s of from(ARCADE, h).slice(0, 1))
      on(m, s, () => {
        const f = new Faces();
        const w = s.w / 3;
        [0, 1, 2].forEach((c) => {
          const x0 = -s.w / 2 + c * w;
          const y1 = [top - 8, top + 7.6, top - 4][i ? 2 - c : c];
          const gap = [146, 0, 112][i ? 2 - c : c];
          const z = [1.8, 2.6, 1.2][i ? 2 - c : c];
          for (const [a, b] of gap
            ? [
                [foot, gap],
                [gap + 7, y1],
              ]
            : [[foot, y1]]) {
            hoop(f, [x0 + 0.1, x0 + w - 0.1], [a, b], [0, z], 0.75);
            let y = a + 0.75;
            let k = c + i;
            while (y < b - 1) {
              const e = Math.min(y + F * [6, 4, 9][k % 3], b - 0.75);
              panel(
                m,
                x0 + 0.8,
                x0 + w - 0.8,
                y,
                e,
                z - 0.5,
                k % 2 ? nook : lines,
              );
              y = e;
              k++;
            }
          }
        });
        f.into(m, paint("#e8e8e4", 0.25));
      });
  for (const h of [310, 130]) {
    const [s] = from(ARCADE, h);
    on(m, s, () => {
      // A storey of clear glass cuts the long sides, open at one end.
      const x = h === 310 ? 1 : -1;
      const y = h === 310 ? 146 : 112;
      panel(
        m,
        x > 0 ? -s.w / 2 : -s.w * 0.2,
        x > 0 ? s.w * 0.2 : s.w / 2,
        y,
        y + 7.4,
        0.15,
        facade("#a9c3d6", "#2f7db0", {
          pane: 1.6,
          storey: 7.4,
          band: 0.02,
          pier: 0.05,
          depth: 0.05,
        }),
      );
    });
    decked(
      m,
      s,
      side,
      [3],
      floors(foot, F, 43, 1),
      0.6,
      white,
      metal("#8ea6b4", 0.05),
    );
  }
  m.solid(sized(ARCADE, 0.55), top, top + 5, white, white);
  // Podium: grey frame with slatted windows, a glass hall under the tower.
  const grey = paint("#5e666c", 0.14);
  m.solid(ARCADE_BASE, 0, foot, paint("#c9bfb2", 0.18), paint("#aaa69d"));
  each(m, from(ARCADE_BASE, 310), (s, k) => {
    const h = s.w / 2;
    const f = new Faces();
    const strip = facade("#6b7378", "#3f6d8c", {
      pane: 1.5,
      storey: 3.6,
      band: 0.14,
      pier: 0.16,
      depth: 0.3,
    });
    if (k % 2) {
      panel(m, -h, h, 0, foot + 1, 0.1, grey);
      panel(m, -h + 1.4, h - 1.4, 6.4, foot - 1, 0.2, strip);
      panel(
        m,
        -6,
        6,
        0,
        foot + 1,
        0.6,
        looks(3.6).glass("#2f6da5", "#9db2c2", 1.5, 0.06),
      );
      panel(m, -h + 1, h - 1, 0.2, 5, 0.25, shop());
      f.slab(boxy(-7, 7, 5), 5, 5.7, true);
      f.into(m, paint("#d6d8d8", 0.3));
    } else {
      for (const y of [6.8, 11, 15.2]) {
        panel(m, -h + 2, h - 2, y, y + 2.9, 0.06, strip);
        block(f, [-h + 1.6, h - 1.6], [y - 0.4, y], [0, 0.35]);
      }
      panel(m, -h + 1, h - 1, 0.2, 5, 0.06, shop());
      f.into(m, paint("#d8cfc3", 0.2));
    }
  });
  signs.push([
    "MARINA ARCADE",
    10,
    "#f2f4f4",
    from(ARCADE_BASE, 40)[0],
    14,
    19.6,
    0.5,
  ]);
};

const SENSES: Point[] = [
  [1063.6, -1257.1],
  [1072.3, -1247.1],
  [1082.7, -1241.8],
  [1094.5, -1238.7],
  [1100.1, -1251.4],
  [1110.3, -1259.4],
  [1104.4, -1269.3],
  [1095.9, -1278.2],
  [1085.8, -1283.7],
  [1075, -1287.9],
  [1069.4, -1275.1],
  [1057.8, -1267.8],
];

/**
 * Six Senses Residences as it stood at the end of 2026: about thirty raw floors
 * of what is to be 517 m, screens round the top ones, the core and two cranes.
 */
export const sixSenses: Tower = (m) => {
  const F = 4.1;
  const n = 30;
  const top = n * F;
  const raw = paint("#a39d92", 0.12);
  const frame = facade("#a8a297", "#4b463f", {
    pane: 5.4,
    storey: F,
    band: 0.09,
    pier: 0.13,
    depth: 3,
  });
  m.solid(SENSES, 0, top, frame, raw);
  // Glass has begun to go in on the lowest floors.
  veil(
    m,
    () => grow(SENSES, 0.12),
    [12, 12 + F * 9],
    [0, 12],
    facade("#8a7f70", "#4a7186", {
      pane: 2,
      storey: F,
      band: 0.14,
      pier: 0.06,
      depth: 0.15,
    }),
  );
  m.fine = true;
  for (const y of floors(0, F, n, 13))
    m.tower(
      [
        { y: y - 0.3, p: grow(SENSES, 0.5) },
        { y, p: grow(SENSES, 0.5) },
      ],
      raw,
      raw,
    );
  m.fine = false;
  // Protection screens in grey and yellow climb with the work.
  m.tower(
    [
      { y: top - F * 2.6, p: grow(SENSES, 1.3) },
      { y: top + 2.4, p: grow(SENSES, 1.3) },
    ],
    weave("#8f979a", "#5d6366", 1.2),
    null,
  );
  m.tower(
    [
      { y: top - F * 2.7, p: grow(SENSES, 1.4) },
      { y: top - F * 2.5, p: grow(SENSES, 1.4) },
    ],
    paint("#d6a72a"),
    null,
  );
  m.solid(sized(SENSES, 0.42), top, top + 15, raw, raw);
  m.solid(
    grow(sized(SENSES, 0.42), 1),
    top + 9,
    top + 17,
    paint("#c79a2b"),
    paint("#7b7f80"),
  );
  const yellow = paint("#d9b13a", 0.1);
  for (const [x, z, high, a] of [
    [1053, -1254, top + 52, 0.7],
    [1111, -1276, top + 38, 3.5],
  ]) {
    m.box([x, 0, z], [2.2, high, 2.2], weave("#d9b13a", "#6d6a52", 2.2));
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    // Luffing jib, its stays and the counterweight.
    m.bar(
      [
        [x, high, z],
        [x + dx * 34, high + 30, z + dz * 34],
      ],
      0.8,
      yellow,
      4,
      0.35,
    );
    m.bar(
      [
        [x, high, z],
        [x - dx * 9, high + 2, z - dz * 9],
      ],
      1,
      yellow,
      4,
    );
    m.bar(
      [
        [x - dx * 5, high + 11, z - dz * 5],
        [x + dx * 33, high + 29, z + dz * 33],
      ],
      0.12,
      metal("#3e4142"),
      3,
    );
    m.bar(
      [
        [x, high, z],
        [x - dx * 5, high + 11, z - dz * 5],
      ],
      0.35,
      yellow,
      4,
    );
    m.box([x - dx * 9, high - 2, z - dz * 9], [3, 3.4, 3], paint("#6f7274"));
    m.box([x, high - 2.6, z], [2.8, 2.6, 2.8], paint("#e8e6de"));
    m.box(
      [x + dx * 34, high + 30, z + dz * 34],
      [0.8, 0.8, 0.8],
      lamp("#ff3b2a", 1),
    );
  }
};
