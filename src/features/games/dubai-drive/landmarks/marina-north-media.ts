// Along Sheikh Zayed Road north of the Marina: Landmark Group, Media One,
// Shatha, both Al Thuraya towers, Cavalli Tower, Vanguard, and the hotels of
// Mina Seyahi.
import {
  facade,
  grow,
  louvres,
  metal,
  oval,
  paint,
  turned,
  weave,
} from "./coat";
import { Faces, panel, wall } from "./jlt-kit";
import type { Point } from "./kit";
import { crane, rising } from "./marina-north-harbour";
import {
  block,
  body,
  each,
  floors,
  from,
  ledge,
  looks,
  mast,
  on,
  plot,
  type Strip,
  shop,
  sides,
  sized,
  type Tower,
} from "./marina-north-kit";

const white = paint("#dcdedd", 0.18);

/** Landmark Group, 131 m: a slim blue slab through a broader one, between patterned boxes. */
export const landmarkGroup: Tower = (m, signs) => {
  const { glass } = looks(4.2);
  const blue = glass("#1d5596", "#35699f", 1.6, 0.04);
  const deepBlue = glass("#174a80", "#2b5a8c", 1.6, 0.04);
  const base: Point[] = [
    [1120.6, -1029.2],
    [1157, -997.1],
    [1219.9, -1067.5],
    [1183.5, -1099.7],
  ];
  const [s] = from(base, 131);
  const long = s.w;
  const deep = from(base, 41)[0].w;
  m.solid(
    plot(s, [-long * 0.39, long * 0.39], [-deep * 0.64, -deep * 0.3]),
    0,
    131.5,
    blue,
    white,
  );
  m.solid(
    plot(s, [-long * 0.28, long * 0.28], [-deep * 0.92, -deep * 0.06]),
    0,
    118,
    deepBlue,
    white,
  );
  // Corner boxes: cream stone cut with long wavering grooves.
  const stone = weave("#d9d2c4", "#a79f91", 1.1, 0.25);
  const cream = paint("#d9d2c4", 0.2);
  for (const x of [
    [-0.5, -0.24],
    [0.24, 0.5],
  ]) {
    const box = plot(s, [x[0] * long, x[1] * long], [-deep, 0]);
    m.solid(box, 6, 32, stone, cream);
    m.solid(grow(box, -1.4), 0, 6, shop(), cream);
    ledge(m, box, 31, 1.4, 0.2, cream);
  }
  for (const h of [311, 131]) {
    const [q] = from(base, h);
    on(m, q, () => {
      // A square opening in glass and the seam beside it.
      const z = h === 131 ? -deep * 0.06 : -deep * 0.08;
      panel(m, 2, 14, 84, 98, z + 0.15, paint("#0f2238"));
      m.box([-16.5, 32, z], [0.7, 86, 0.3], paint("#13304f"));
    });
    signs.push([
      "LANDMARK GROUP",
      26,
      "#f3f0e4",
      q,
      -4,
      126,
      h === 131 ? -deep * 0.3 + 0.4 : -deep * 0.36 + 0.4,
    ]);
  }
};

const MEDIA: Point[] = [
  [1337.1, -1326.2],
  [1334.5, -1332.5],
  [1310.4, -1345.6],
  [1301.6, -1337.4],
  [1296.2, -1322.6],
  [1293.3, -1308.7],
  [1292.8, -1298.4],
  [1296.5, -1294.1],
  [1310.1, -1300.2],
  [1322.7, -1311.3],
];
const MEDIA_BASE: Point[] = [
  [1272.7, -1307.5],
  [1270.4, -1299.3],
  [1296, -1277.2],
  [1353.2, -1337.8],
  [1317.9, -1369.2],
  [1292.7, -1342],
  [1280, -1321.6],
];

/** Media One, 175 m: a glass oval in a silver grid, louvred boxes at its foot. */
export const mediaOne: Tower = (m, signs) => {
  const grid = facade("#aeb6b9", "#33536a", {
    pane: 3,
    storey: 4,
    band: 0.08,
    pier: 0.06,
    depth: 0.12,
  });
  m.solid(MEDIA, 20, 160, grid, white);
  // Upright blades rise in an arc over the roof.
  const n = MEDIA.length;
  each(m, sides(MEDIA), (s, i) => {
    const f = new Faces();
    const k = Math.max(1, Math.round(s.w / 1.6));
    for (let j = 0; j < k; j++) {
      const x = -s.w / 2 + ((j + 0.5) * s.w) / k;
      const high = 164 + 11 * Math.sin((((i + j / k) % n) / n) * Math.PI);
      block(f, [x - 0.12, x + 0.12], [160, high], [-0.6, 0.1]);
    }
    f.into(m, metal("#c6ccce", 0.4));
  });
  m.solid(
    grow(MEDIA_BASE, -4),
    0,
    20,
    looks(5).glass("#3d5660", "#8c979b", 2, 0.06),
    white,
  );
  m.solid(MEDIA_BASE, 9, 17, white, paint("#a8aaa6"));
  const [a] = from(MEDIA_BASE, 137);
  for (const [x, y, w] of [
    [-22, 7, 26],
    [26, 5, 24],
  ])
    on(m, a, () => m.box([x, y, -6], [w, 17, 20], louvres("#82776a", 4, 0.6)));
  signs.push(["MEDIA ONE", 11, "#25282b", a, 4, 13.6, 0.4]);
};

const SHATHA: Point[] = [
  [1370.1, -1309.2],
  [1357.3, -1304],
  [1346.6, -1294],
  [1337.5, -1283.1],
  [1329.9, -1270.3],
  [1334.5, -1260.9],
  [1345.5, -1250.1],
  [1359.3, -1258.1],
  [1371.9, -1270],
  [1380.1, -1282],
  [1386.4, -1296],
  [1380.8, -1301.8],
];
const SHATHA_BASE: Point[] = [
  [1362.6, -1328.6],
  [1309.7, -1268.7],
  [1339.2, -1241.7],
  [1350, -1241.7],
  [1404.2, -1292.8],
];

/** Shatha Tower, 167 m: bowed blue sides with white lines, nine open parking decks. */
export const shatha: Tower = (m) => {
  const bands = facade("#d3dadd", "#1f4f8c", {
    pane: 3,
    storey: 3.8,
    band: 0.1,
    pier: 0.02,
    depth: 0.08,
  });
  m.solid(SHATHA, 28, 160, bands, white);
  m.solid(grow(SHATHA, 0.6), 160, 162, white, white);
  m.solid(sized(SHATHA, 0.72), 162, 167, bands, white);
  const stone = paint("#cfc6b4", 0.18);
  m.solid(
    SHATHA_BASE,
    0,
    26,
    facade("#cfc6b4", "#2e3032", {
      pane: 4.6,
      storey: 2.9,
      band: 0.44,
      pier: 0.24,
      depth: 1,
    }),
    stone,
  );
  m.solid(sized(SHATHA, 0.9), 26, 28, paint("#4a5054"), white);
  ledge(m, SHATHA_BASE, 25.4, 1.4, 0.4, stone);
};

const THURAYA: Point[] = [
  [1441.9, -1443.6],
  [1417, -1471.4],
  [1410.5, -1469],
  [1386.3, -1445.4],
  [1399.3, -1432.8],
  [1411.9, -1443.2],
  [1417, -1443.1],
  [1427.4, -1431.3],
];
const THURAYA_BASE: Point[] = [
  [1411.2, -1492.4],
  [1366.2, -1449.2],
  [1407.3, -1406.9],
  [1448.6, -1446],
  [1448.8, -1453.7],
];

/** Al Thuraya Tower 1, 114 m: an L of dark glass with white ribs and round lifts. */
export const thurayaOne: Tower = (m, signs) => {
  const { glass } = looks(3.8);
  const dark = glass("#22304a", "#38465c", 1.5, 0.06);
  const strips: Strip[] = Array.from(
    { length: 9 },
    (_, i): Strip =>
      i % 2 ? { w: 1, f: dark } : { w: 0.09, f: white, z: 0.6 },
  );
  body(m, THURAYA, 24, 110, [strips], white, white, 41);
  ledge(m, THURAYA, 109, 2.4, 0.7, white);
  // The lift shaft at the corner: drums of glass between white discs.
  const c: Point = [1416.4, -1469.4];
  const drum = (r: number) =>
    oval(r, r, 18).map(([x, z]): Point => [c[0] + x, c[1] + z]);
  m.solid(drum(4.4), 0, 112, dark, white);
  for (const y of [40, 55, 70, 85, 100])
    m.solid(drum(5), y, y + 1.4, white, white);
  turned(
    m,
    [c[0], 112, c[1]],
    [
      [4.6, 0],
      [8.4, 1.4],
      [8.6, 2.6],
      [6, 3.6],
      [0.2, 4.2],
    ],
    paint("#b9b1a2", 0.4),
    24,
  );
  mast(m, [1409, -1449], 110, 123, 0.3);
  m.solid(
    THURAYA_BASE,
    0,
    24,
    facade("#d5d6d4", "#2b2e31", {
      pane: 6,
      storey: 3.6,
      band: 0.46,
      pier: 0.18,
      depth: 0.9,
    }),
    white,
  );
  for (const s of from(THURAYA_BASE, 41))
    on(m, s, () => panel(m, -s.w / 2 + 1, s.w / 2 - 1, 0.1, 5, 0.06, shop()));
  signs.push([
    "AL THURAYA TOWER 1",
    13,
    "#55595c",
    from(THURAYA_BASE, 316)[0],
    6,
    6.4,
    0.4,
  ]);
};

/** Al Thuraya Tower 2 beside it: tan bands under a broad flat brim. */
export const thurayaTwo: Tower = (m) => {
  const plan: Point[] = [
    [1358.8, -1434.8],
    [1321, -1380.4],
    [1347.6, -1357.1],
    [1391.3, -1406.5],
  ];
  const tan = paint("#c2a988", 0.18);
  m.solid(
    plan,
    0,
    14,
    facade("#c2a988", "#3a3d3f", {
      pane: 5,
      storey: 4.55,
      band: 0.36,
      pier: 0.2,
      depth: 0.8,
    }),
    tan,
  );
  m.solid(
    sized(plan, 0.94),
    14,
    108,
    looks(3.8).ribbon("#c2a988", "#2f3d49", 0.5, 3),
    tan,
  );
  m.solid(sized(plan, 1.06), 110, 112, tan, tan);
  m.solid(sized(plan, 0.8), 108, 110, paint("#5b5146"), tan);
};

/** Cavalli Tower, topped out in 2025: a crescent of glass with open gaps and white blades. */
export const cavalli: Tower = (m, signs) => {
  const outer: Point[] = [
    [1186.2, -1488.9],
    [1163, -1506.4],
    [1135.1, -1521.1],
    [1109.4, -1520.1],
    [1084.8, -1506.2],
    [1075.4, -1482.8],
    [1078.2, -1474.6],
  ];
  const inner: Point[] = [
    [1093.2, -1474],
    [1095, -1486.1],
    [1106.1, -1498.3],
    [1123.2, -1502.7],
    [1140.4, -1499.4],
    [1172, -1477],
  ];
  const { glass } = looks(4);
  const sea = glass("#2f5878", "#8ba1ad", 1.7, 0.08);
  const pale = paint("#dfe4e5", 0.25);
  // Both wings run through; the middle opens three times.
  const wing = (a: Point[], b: Point[]) => [...a, ...b];
  const west = wing(outer.slice(3), inner.slice(0, 3));
  const east = wing(outer.slice(0, 3), inner.slice(3));
  m.solid(west, 0, 272, sea, pale);
  m.solid(east, 0, 262, sea, pale);
  const bridge: Point[] = [outer[2], outer[3], inner[2], inner[3]];
  for (const [y0, y1] of [
    [30, 76],
    [92, 146],
    [164, 216],
  ])
    m.solid(bridge, y0, y1, sea, pale);
  const all = [...outer, ...inner];
  for (const y of [74, 144, 214]) ledge(m, all, y, 2, 2.4, pale);
  // White blades of uneven length reach out of the glass.
  m.fine = true;
  const f = new Faces();
  let state = 5;
  each(m, sides(outer).slice(0, 6), (s, i) => {
    for (const y of floors(12, 4, 63)) {
      // The middle of the front stays open where the gardens are.
      if (i === 2 && (y > 214 || (y > 74 && y < 94) || (y > 144 && y < 166)))
        continue;
      state = (state * 48271) % 2147483647;
      const r = state / 2147483647;
      const w = s.w * (0.25 + 0.4 * r);
      const x = -s.w / 2 + (s.w - w) * ((r * 7) % 1);
      block(f, [x, x + w], [y - 0.3, y + 0.5], [0, 1.4 + 1.6 * ((r * 13) % 1)]);
    }
    f.into(m, pale);
  });
  m.fine = false;
  for (const [x, z, y] of [
    [1090, -1494, 291],
    [1096, -1502, 288],
    [1150, -1505, 280],
  ])
    m.box([x, 258, z], [1.4, y - 258, 5], pale, 0.6);
  const [s] = from(all, 330);
  signs.push(["DAMAC", 26, "#f2f4f5", s, 0, 266, 1.2]);
  // Low wing of white steps with gardens towards Al Naseem Street.
  const low: Point[] = [
    [1131.4, -1469.5],
    [1188.8, -1423.2],
    [1221.3, -1459.4],
    [1172, -1477],
  ];
  for (const [k, y] of [
    [1, 0],
    [0.92, 10],
    [0.82, 20],
  ])
    m.solid(
      sized(low, k),
      y,
      y + 9.4,
      looks(4.7).ribbon("#dcdeda", "#33464f", 0.4, 4),
      paint("#6f8d57"),
    );
  crane(m, [1160, -1486], 286, 2.6, 46);
};

/** Vanguard by Franck Muller: the first floors of its frame. */
export const vanguard: Tower = (m) => {
  const base: Point[] = [
    [1287, -1159.8],
    [1281.1, -1185.1],
    [1266.5, -1199],
    [1203.9, -1128],
    [1208.1, -1106.4],
    [1233.5, -1085.8],
    [1284.2, -1137.7],
  ];
  const raw = paint("#a7a196", 0.12);
  m.solid(
    base,
    0,
    12,
    facade("#a8a297", "#4b463f", {
      pane: 6,
      storey: 4,
      band: 0.1,
      pier: 0.12,
      depth: 3,
    }),
    raw,
  );
  rising(
    m,
    [
      [1225.8, -1153.3],
      [1221.4, -1134.7],
      [1224.2, -1121.3],
      [1250.4, -1120.9],
      [1277.2, -1150.4],
      [1283.8, -1173.7],
      [1281.1, -1185.1],
      [1253.6, -1184.5],
    ],
    12,
    14,
    3.8,
    0,
    raw,
    raw,
  );
  crane(m, [1236, -1168], 104, 0.9);
  crane(m, [1284, -1134], 92, 3.6);
};

const MERIDIEN: Point[] = [
  [820.6, -1587.8],
  [794, -1602.2],
  [774.2, -1580],
  [721.9, -1529.3],
  [744.3, -1503.6],
  [752.2, -1510.3],
  [758.1, -1530.1],
  [776.9, -1527.8],
  [767.1, -1540],
  [781.3, -1548.1],
  [794.9, -1556.7],
];
const W_HOTEL: Point[] = [
  [745.2, -1488.6],
  [736.8, -1508.7],
  [710.7, -1529.3],
  [706.5, -1524.5],
  [706.7, -1510.5],
  [692.3, -1511.7],
  [697.8, -1498.7],
  [709.9, -1490.3],
  [736.1, -1478.4],
];

/** Le Méridien: rose stone with a saw-tooth curtain of green glass; the W tower beside it. */
export const minaSeyahi: Tower = (m, signs) => {
  const rose = paint("#c9a78e", 0.18);
  m.solid(
    MERIDIEN,
    0,
    38,
    facade("#c9a78e", "#3b5a60", {
      pane: 4.2,
      storey: 3.6,
      band: 0.5,
      pier: 0.44,
      depth: 0.5,
    }),
    rose,
  );
  ledge(m, MERIDIEN, 37, 1.4, 0.4, rose);
  const glassy = looks(3.6).glass("#2f6668", "#8a9a94", 1.5, 0.07);
  const [s] = from(MERIDIEN, 131);
  for (const q of sides(MERIDIEN).filter((v) => v.w > 14))
    on(m, q, () => {
      const n = Math.max(3, Math.round(q.w / 6));
      const path: Point[] = [];
      for (let i = 0; i <= n * 2; i++)
        path.push([-q.w * 0.36 + (i * q.w * 0.72) / (n * 2), i % 2 ? 2 : 0.2]);
      wall(m, path, 5, 34, glassy);
      panel(m, -q.w / 2 + 1, q.w / 2 - 1, 0.1, 4.6, 0.06, shop());
    });
  signs.push(["Le MERIDIEN", 14, "#4b2f2a", s, 0, 35.6, 0.5]);
  const F = 3.55;
  const slabs = looks(F).deep("#dddcd6", "#33424a", 0.26, 5, 0.03);
  m.solid(W_HOTEL, 0, 112, slabs, white);
  m.fine = true;
  const f = new Faces();
  for (const q of sides(W_HOTEL).filter((v) => v.w > 7))
    on(m, q, () => {
      for (const y of floors(10, F, 28))
        f.slab(
          [
            [-q.w / 2, 0],
            [-q.w / 2, 1.2],
            [0, 1.6 + 0.6 * Math.sin(y)],
            [q.w / 2, 1.2],
            [q.w / 2, 0],
          ],
          y - 0.3,
          y + 0.5,
          true,
        );
      f.into(m, white);
    });
  m.fine = false;
  m.solid(sized(W_HOTEL, 0.7), 112, 115, louvres("#b9b7af", 3, 0.5), white);
  signs.push(["W", 7, "#f4f4f2", from(W_HOTEL, 131)[0], 0, 108, 1.8]);
};
