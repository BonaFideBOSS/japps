// Marina Pinnacle, Marina 101, Sulafa Tower, MAG 218 and the clock tower
// Aeternitas, between Al Marsa Street and the two carriageways of Al Shorta Street.
import {
  facade,
  grow,
  lamp,
  louvres,
  metal,
  paint,
  type Vec,
  weave,
} from "./coat";
import { boxy, Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  body,
  clipped,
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
  type Tower,
} from "./marina-north-kit";

const TIGER: Point[] = [
  [876.8, -1159.2],
  [903.4, -1189],
  [872.8, -1215.9],
  [846.3, -1186.2],
];
const TIGER_BASE: Point[] = [
  [840.2, -1196.8],
  [838.3, -1189.7],
  [838.6, -1181.7],
  [841.2, -1175.7],
  [876.9, -1144.1],
  [916, -1187.8],
  [870.7, -1227.7],
];

/** Marina Pinnacle, 280 m: white and green bands round stacks of waving balconies. */
export const pinnacle: Tower = (m, signs) => {
  const F = 3.62;
  const pale = paint("#cfd1c6", 0.14);
  const { ribbon, glass, deep, punch } = looks(F);
  const band = ribbon("#d3d5ca", "#2f6b5f", 0.52, 3.2);
  const green = glass("#2f7466", "#7d9a8e", 1.6, 0.1);
  const open = deep("#cbccc0", "#28332f", 0.34, 5, 0.06);
  const small = punch("#cfd1c6", "#335a55", 2.6, 0.5, 0.42);
  const foot = 21;
  const face: Strip[] = [
    { w: 0.13, f: band, z: -1.6 },
    { w: 0.05, f: green, z: -2 },
    { w: 0.13, f: open, z: -0.4 },
    { w: 0.07, f: small, z: 0.3 },
    { w: 0.05, f: green, z: -0.2 },
    { w: 0.14, f: open, z: 0.2, bow: 0.9 },
    { w: 0.05, f: green, z: -0.2 },
    { w: 0.07, f: small, z: 0.3 },
    { w: 0.13, f: open, z: -0.4 },
    { w: 0.05, f: green, z: -2 },
    { w: 0.13, f: band, z: -1.6 },
  ];
  body(m, TIGER, foot, 176, [face], pale, null, 312);
  m.solid(grow(TIGER, -2.4), 176, 179.6, louvres("#8b9189", 3, 0.5), pale);
  body(m, TIGER, 179.6, 262, [face], pale, pale, 312);
  // The middle of each front goes on; one shaft carries the lifts higher.
  const upper: Strip[] = [
    { w: 0.2, f: open, z: -0.4 },
    { w: 0.14, f: small, z: 0.4 },
    { w: 0.32, f: green, z: 0.2, bow: 1 },
    { w: 0.14, f: small, z: 0.4 },
    { w: 0.2, f: open, z: -0.4 },
  ];
  body(
    m,
    clipped(sized(TIGER, 0.84), 5),
    262,
    272,
    [upper, [{ w: 1, f: band }]],
    pale,
    pale,
    312,
  );
  ledge(m, sized(TIGER, 0.84), 272, 0.8, 0.6, pale);
  m.solid(sized(TIGER, 0.42), 272, 280, pale, pale);
  ledge(m, sized(TIGER, 0.42), 279.4, 0.8, 0.7, pale);
  const ys = floors(foot, F, 67, 1).filter((y) => y < 174 || y > 181);
  for (const s of from(TIGER, 312))
    decked(m, s, face, [2, 5, 8], ys, 1.3, pale, null);
  // Podium in blue-grey granite with pierced screens; a tall green porch by the road.
  const granite = paint("#4f5a64", 0.1);
  const wall = paint("#474f57", 0.1);
  m.solid(TIGER_BASE, 0, foot, granite, paint("#8f938c"));
  ledge(m, TIGER_BASE, 5, 0.5, 0.25, paint("#9aa1a4"));
  ledge(m, TIGER_BASE, foot - 0.6, 0.7, 0.3, wall);
  each(m, from(TIGER_BASE, 222), (s, k) => {
    const h = s.w / 2;
    const f = new Faces();
    if (s.w < 12) {
      panel(m, -h, h, 0.2, 4.8, 0.05, shop());
      panel(
        m,
        -h,
        h,
        6,
        foot - 1,
        0.05,
        facade("#4f5a64", "#2f6b5f", {
          pane: 3,
          storey: 3.6,
          band: 0.3,
          pier: 0.2,
          depth: 0.2,
        }),
      );
      return;
    }
    const n = Math.round(s.w / 7.5);
    const wide = s.w / n;
    for (let i = 0; i < n; i++) {
      const x = -h + (i + 0.5) * wide;
      panel(
        m,
        x - wide * 0.4,
        x + wide * 0.4,
        0.2,
        4.7,
        0.06,
        shop("#22272b", "#56676c"),
      );
      for (const y of [6.6, 10.2, 13.8, 17.2])
        panel(
          m,
          x - wide * 0.38,
          x + wide * 0.38,
          y,
          y + 2.1,
          0.08,
          weave("#c9ccc4", "#23282b", 1.1, 0.4),
        );
    }
    if (k === 0) {
      // Green glass over the way in, framed in white.
      panel(
        m,
        -7,
        3,
        5.6,
        foot + 1,
        0.9,
        looks(3.6).glass("#2f7f6a", "#b9c4bd", 2, 0.06),
      );
      panel(m, -6.4, 2.4, 0, 5, -0.2, shop("#6b6f6a", "#a69c83"));
      hoop(f, [-8, 4], [0, foot + 2], [0, 1.7], 1);
      f.into(m, paint("#c9cdc6", 0.3));
    }
  });
  signs.push([
    "MARINA PINNACLE",
    12,
    "#dfe2e0",
    from(TIGER_BASE, 222)[0],
    13,
    19.2,
    0.4,
  ]);
  signs.push([
    "MARINA PINNACLE",
    13,
    "#dfe2e0",
    from(TIGER_BASE, 132)[0],
    0,
    19.2,
    0.4,
  ]);
  signs.push(["TIGER", 7, "#eceeec", from(TIGER_BASE, 222)[0], -2, 9.5, 1.2]);
};

const TALL: Point[] = [
  [913, -1259.8],
  [886.2, -1228.5],
  [915.2, -1203.9],
  [942, -1235.1],
];
const TALL_BASE: Point[] = [
  [955, -1227.9],
  [908.1, -1269],
  [870.7, -1227.7],
  [916, -1187.8],
];

/** Marina 101, 425 m: stone uprights under a crown of folded white blades. */
export const marina101: Tower = (m, signs) => {
  const F = 3.78;
  const cream = paint("#d2cbba", 0.16);
  const { punch, glass, ribbon } = looks(F);
  const slot = facade("#cfc8b7", "#3a4350", {
    pane: 3.1,
    storey: F,
    band: 0.2,
    pier: 0.46,
    depth: 0.5,
  });
  const blue = ribbon("#aeb5b8", "#3b5876", 0.32, 2.4);
  const spine = glass("#7fa79f", "#b6c6c0", 1.4, 0.05);
  const window = punch("#cfc8b7", "#3a4350", 3, 0.5, 0.42);
  const foot = 19;
  const plain: Strip[] = [
    { w: 0.12, f: window },
    { w: 0.76, f: slot, z: 0.5 },
    { w: 0.12, f: window },
  ];
  const street: Strip[] = [
    { w: 0.12, f: window },
    { w: 0.28, f: slot, z: 0.5 },
    { w: 0.13, f: spine, z: 1.2 },
    { w: 0.35, f: slot, z: 0.5 },
    { w: 0.12, f: window },
  ];
  const high = (centre: Strip[]): Strip[] => [
    { w: 0.2, f: blue, z: -1.4 },
    ...centre,
    { w: 0.2, f: blue, z: -1.4 },
  ];
  // Three stages, each a little slimmer, with the piers flaring at the joints.
  body(m, TALL, foot, 74, [street, plain, street, plain], cream, cream, 311);
  body(
    m,
    sized(TALL, 0.94),
    74,
    292,
    [street, plain, street, plain],
    cream,
    cream,
    311,
  );
  body(
    m,
    sized(TALL, 0.91),
    292,
    383,
    [
      high([
        { w: 0.23, f: slot, z: 0.4 },
        { w: 0.13, f: spine, z: 1 },
        { w: 0.24, f: slot, z: 0.4 },
      ]),
      high([{ w: 0.6, f: slot, z: 0.4 }]),
    ],
    cream,
    cream,
    311,
  );
  const wide = from(TALL, 311)[0].w;
  each(m, from(TALL, 311), (_s, k) => {
    const f = new Faces();
    for (let i = -4; i <= 4; i++) {
      const x = (i * wide) / 10.6;
      block(f, [x - 0.8, x + 0.8], [66, 77], [-1.6, 0.9]);
      block(f, [x - 0.7, x + 0.7], [286, 295], [-2.4, 0]);
    }
    f.into(m, cream);
    // A sheet of black glass beside the green one marks the lobby floors.
    if (k === 0)
      panel(m, 1.4, 9, foot, 44, 1.3, ribbon("#5a5f63", "#15191d", 0.06, 4));
  });
  // The crown: on every side four blades of white slats, one behind the other.
  const slats = louvres("#eceff1", 3, 0.42, 0);
  const edge = paint("#f4f6f7", 0.7);
  const c = middle(TALL);
  m.at(c[0], 0, c[1], from(TALL, 311)[0].turn, () => {
    const body_ = 17;
    m.box([0, 383, 0], [body_ * 1.5, 14, body_ * 1.5], slats);
    m.box([0, 397, 0], [body_, 12, body_], slats);
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      const [cs, sn] = [Math.cos(a), Math.sin(a)];
      const to = (x: number, y: number, z: number): Vec => [
        x * cs + z * sn,
        y,
        z * cs - x * sn,
      ];
      const f = new Faces();
      const g = new Faces();
      [
        [16.4, 398, 14.6],
        [12.8, 408, 11.4],
        [8.8, 417, 7.6],
        [4.6, 425, 3.6],
      ].forEach(([half, y1, z], i) => {
        const y0 = 383;
        // Each blade narrows upwards and folds to a point beside its middle.
        const narrow = half * 0.72;
        const tip = i === 3 ? 0 : narrow * 0.3;
        const y = y1 - 5;
        const lean = z - 1.6;
        f.quad(
          to(-half, y0, z),
          to(half, y0, z),
          to(narrow, y, lean),
          to(-narrow, y, lean),
        );
        g.quad(
          to(-narrow, y, lean),
          to(narrow, y, lean),
          to(tip, y1, lean - 0.6),
          to(-tip, y1, lean - 0.6),
        );
        for (const s of [-1, 1])
          g.quad(
            to(s * half, y0, z),
            to(s * half, y0, z - 5),
            to(s * narrow, y, lean - 4),
            to(s * narrow, y, lean),
          );
      });
      f.into(m, slats);
      g.into(m, edge);
    }
    mast(m, [0, 0], 409, 424.6, 0.4);
  });
  // Podium of pink-white marble, a wide dark window over the drive.
  const marble = paint("#d3c3b2", 0.2);
  const ink = shop("#1b1e21", "#2d3438");
  m.solid(TALL_BASE, 0, foot, marble, paint("#b3a899"));
  each(m, from(TALL_BASE, 312), (s, k) => {
    const h = s.w / 2;
    const f = new Faces();
    if (k === 2) {
      for (const y of [6, 10, 14])
        panel(m, -h + 3, h - 3, y, y + 2.2, 0.06, louvres("#8d8577", 4, 0.4));
      panel(m, -h + 3, h - 3, 0.2, 4.6, 0.06, shop());
      return;
    }
    panel(
      m,
      -8,
      h,
      7.6,
      14.6,
      0.35,
      facade("#22262a", "#1c2329", {
        pane: 2.6,
        storey: 7,
        band: 0.03,
        pier: 0.03,
        depth: 0.06,
      }),
    );
    panel(m, -h + 1, -h + 13, 8, 15, 0.2, louvres("#6b665f", 3, 0.34, 0.2));
    hoop(f, [-h + 0.6, -h + 13.4], [7.6, 17.4], [0, 0.7], 0.5);
    f.into(m, paint("#8f8a82"));
    for (const x of [-15, -12.4, -9.8])
      panel(m, x - 0.35, x + 0.35, 0.6, 14.8, 0.07, paint("#23201f"));
    panel(m, -7.6, h - 1, 0, 6.4, 0.08, ink);
    for (const x of [-7.6, 1, 9.6, 18.2])
      if (x < h) block(f, [x - 0.7, x + 0.7], [0, 6.6], [0, 0.9]);
    block(f, [-h, h], [16.6, 17.4], [0, 0.5]);
    block(f, [-8.4, h], [6.5, 7.5], [0, 1.2]);
    f.into(m, marble);
    panel(m, -h + 1.6, -h + 12, 0, 6.4, 0.08, shop("#2a2826", "#3d3b38"));
  });
  signs.push([
    "MARINA 101",
    11,
    "#ece6dc",
    from(TALL_BASE, 312)[0],
    8,
    12.6,
    0.8,
  ]);
};

const SULAFA: Point[] = [
  [951.3, -1296.5],
  [924.3, -1265],
  [951.9, -1241.6],
  [979, -1273.1],
];
const SULAFA_BASE: Point[] = [
  [945.4, -1311],
  [908.1, -1269],
  [955, -1227.9],
  [992.2, -1269.8],
];

/** Sulafa Tower, 288 m: striped sandstone, blue strips and open frames on top. */
export const sulafa: Tower = (m, signs) => {
  const F = 3.6;
  const cream = paint("#d8cba9", 0.18);
  const stripes = facade("#d8cba9", "#b79f71", {
    pane: 12,
    storey: F,
    band: 0.5,
    pier: 0,
    depth: 0.02,
  });
  const { deep, glass, punch } = looks(F);
  const blue = glass("#24608c", "#b6a885", 1.3, 0.05);
  const navy = glass("#1d3f5c", "#6d8596", 1.1, 0.05);
  const open = deep("#d3c6a4", "#352f28", 0.36, 4.6, 0.05);
  const window = punch("#d8cba9", "#3a5468", 2.8, 0.56, 0.5);
  const foot = 19;
  const front: Strip[] = [
    { w: 0.06, f: stripes },
    { w: 0.12, f: open, z: -0.4 },
    { w: 0.1, f: stripes, z: 0.2 },
    { w: 0.05, f: blue, z: 0.1 },
    { w: 0.07, f: window, z: 0.2 },
    { w: 0.2, f: navy, z: -0.4 },
    { w: 0.07, f: window, z: 0.2 },
    { w: 0.05, f: blue, z: 0.1 },
    { w: 0.1, f: stripes, z: 0.2 },
    { w: 0.12, f: open, z: -0.4 },
    { w: 0.06, f: stripes },
  ];
  const flank: Strip[] = [
    { w: 0.12, f: stripes },
    { w: 0.13, f: open, z: -0.4 },
    { w: 0.05, f: blue, z: 0.1 },
    { w: 0.12, f: window, z: 0.2 },
    { w: 0.16, f: deep("#bcae8b", "#241f1a", 0.3, 5, 0.1), z: -3 },
    { w: 0.12, f: window, z: 0.2 },
    { w: 0.05, f: blue, z: 0.1 },
    { w: 0.13, f: open, z: -0.4 },
    { w: 0.12, f: stripes },
  ];
  const fronts = [front, flank, front, flank];
  body(m, SULAFA, foot, 141, fronts, cream, null, 311);
  body(m, SULAFA, 145, 254, fronts, cream, null, 311);
  body(m, SULAFA, 258, 281, fronts, cream, cream, 311);
  // Plant floors are open frames; the same frames stand on the roof.
  for (const y of [141, 254]) {
    m.solid(grow(SULAFA, -1.6), y, y + 4, louvres("#6f6551", 3, 0.6), cream);
    ledge(m, SULAFA, y - 0.6, 0.9, 0.3, cream);
    ledge(m, SULAFA, y + 3.6, 0.8, 0.3, cream);
  }
  from(SULAFA, 311).forEach((s, k) => {
    on(m, s, () => {
      const f = new Faces();
      const h = s.w / 2;
      for (const y of [141, 254])
        for (let i = 0; i < 9; i++)
          block(
            f,
            [-h + (i * s.w) / 8 - 0.4, -h + (i * s.w) / 8 + 0.4],
            [y, y + 4],
            [-1.6, 0],
          );
      hoop(f, [-h * 0.62, -h * 0.18], [281, 287.6], [-2, 0.2], 1.1);
      hoop(f, [h * 0.18, h * 0.62], [281, 287.6], [-2, 0.2], 1.1);
      if (k % 2 === 0) block(f, [-h * 0.62, h * 0.62], [287.2, 288], [-2, 0.4]);
      // Fine uprights cover the dark glass in the middle.
      if (k % 2 === 0) {
        m.fine = true;
        const g = new Faces();
        for (let i = -3; i <= 3; i++)
          block(g, [i * 1.1 - 0.12, i * 1.1 + 0.12], [foot, 270], [-0.4, 0.2]);
        g.into(m, metal("#5a7486"));
        m.fine = false;
      }
      f.into(m, cream);
    });
    decked(
      m,
      s,
      fronts[k],
      k % 2 ? [1, 7] : [1, 9],
      floors(foot, F, 72, 1).filter(
        (y) => Math.abs(y - 143) > 4 && Math.abs(y - 256) > 4,
      ),
      1.3,
      paint("#dfd4b8"),
      metal("#9fb3b8", 0.05),
    );
  });
  // Podium: upright slats over the shops; the porch is a frame of brown granite.
  const sand = paint("#cfc0a0", 0.18);
  m.solid(SULAFA_BASE, 0, foot, sand, paint("#b5a98d"));
  each(m, from(SULAFA_BASE, 312), (s, k) => {
    const h = s.w / 2;
    const f = new Faces();
    if (k === 2) return;
    const fins = facade("#d6cab0", "#4e473c", {
      pane: 0.6,
      storey: 9,
      band: 0.02,
      pier: 0.5,
      depth: 0.35,
    });
    panel(m, -h + 1, h - 1, 6.4, 15.4, 0.08, fit(fins, s.w));
    panel(m, -h + 1, h - 1, 0.2, 5, 0.06, shop("#4b463d", "#6c7674"));
    block(f, [-h, h], [15.4, 16.4], [0, 0.6]);
    block(f, [-h, h], [5.2, 6.2], [0, 0.7]);
    f.into(m, sand);
    m.fine = true;
    const colours = ["#b7332d", "#2d6f4a", "#3a3f46", "#c59a2e", "#29568a"];
    for (let i = 0; i < 6; i++) {
      const x = -h + ((i + 0.5) * s.w) / 6;
      if (Math.abs(x) < 9 && k === 0) continue;
      panel(
        m,
        x - 3.4,
        x + 3.4,
        5.05,
        6.3,
        0.75,
        lamp(colours[(i + k) % 5], 0.35),
      );
    }
    m.fine = false;
    if (k !== 0) return;
    const brown = paint("#6d5d57", 0.12);
    for (const x of [-1, 1])
      block(f, x > 0 ? [4.6, 8.4] : [-8.4, -4.6], [0, 13.2], [0, 1.6]);
    block(f, [-4.6, 4.6], [11, 13.2], [0, 1.6]);
    f.quad(
      [-3.4, 13.2, 1.7],
      [3.4, 13.2, 1.7],
      [4.8, 16.4, 1.7],
      [-4.8, 16.4, 1.7],
    );
    f.into(m, brown);
    panel(
      m,
      -4.6,
      4.6,
      4.8,
      11,
      0.7,
      looks(3).glass("#4f7a63", "#9aa38f", 1.8, 0.05),
    );
    panel(m, -4.6, 4.6, 0, 4.6, 0.3, shop("#3b3530", "#8c7a55"));
  });
  signs.push([
    "SULAFA TOWER",
    6,
    "#e6dccb",
    from(SULAFA_BASE, 312)[0],
    0,
    14.6,
    1.8,
  ]);
};

const MAG: Point[] = [
  [947.7, -1140],
  [927.6, -1116.8],
  [960.8, -1088.3],
  [980.9, -1111.4],
];
const MAG_BASE: Point[] = [
  [949.3, -1156.2],
  [913.8, -1114.6],
  [951.1, -1081.6],
  [966.8, -1082.1],
  [997.1, -1114.8],
];

/** MAG 218, 232 m: white bands, blue glass up the middle and over the top. */
export const mag218: Tower = (m, signs) => {
  const F = 3.42;
  const foot = 20;
  const white = paint("#dfe2e1", 0.16);
  const { ribbon, glass, deep } = looks(F);
  const band = ribbon("#dfe2e1", "#1b5688", 0.46, 3);
  const blue = glass("#155a92", "#3f6484", 1.6, 0.06);
  const open = deep("#dcdfdd", "#1f2f3d", 0.26, 5, 0.03);
  const broad: Strip[] = [
    { w: 0.17, f: open },
    { w: 0.22, f: band, z: 0.2 },
    { w: 0.22, f: blue, z: 0.5 },
    { w: 0.22, f: band, z: 0.2 },
    { w: 0.17, f: open },
  ];
  const slim: Strip[] = [
    { w: 0.32, f: open },
    { w: 0.36, f: blue, z: 0.5 },
    { w: 0.32, f: open },
  ];
  const fronts = [slim, broad, slim, broad];
  body(m, MAG, foot, 158, fronts, white, null, 311);
  m.solid(grow(MAG, -1.2), 158, 161, white, white);
  body(m, MAG, 161, 212, fronts, white, white, 311);
  // Glass closes the top in two steps.
  const cap = sized(MAG, 0.9);
  m.solid(cap, 212, 221, blue, white);
  m.solid(sized(MAG, 0.72), 221, 229, blue, white);
  from(MAG, 311).forEach((s, k) => {
    decked(
      m,
      s,
      fronts[k],
      k % 2 ? [0, 4] : [0, 2],
      floors(foot, F, 56, 1).filter((y) => Math.abs(y - 159.5) > 3),
      1.5,
      white,
      metal("#8fa9b8", 0.05),
    );
    on(m, s, () => {
      const f = new Faces();
      const half = s.w * (k % 2 ? 0.11 : 0.18);
      panel(m, -half, half, 150, 226, 0.7, blue);
      // Blank white boxes where the balconies pause.
      for (const x of [-1, 1])
        block(
          f,
          x > 0 ? [half + 1, s.w / 2 + 0.6] : [-s.w / 2 - 0.6, -half - 1],
          [156.6, 162.4],
          [0, 0.9],
        );
      f.into(m, white);
    });
  });
  // An open drum of lattice behind the letters.
  const c = middle(MAG);
  m.at(c[0], 229, c[1], from(MAG, 311)[0].turn, () => {
    m.box([0, 0, 0], [13, 3, 9], weave("#dfe3e4", "#7c8b94", 1.6, 0.6));
  });
  for (const h of [311, 131, 221, 41])
    signs.push(["MAG", 11, "#f6f8f9", from(cap, h)[0], 0, 217, 0.5]);
  // Parking decks in white; blank stone to the north.
  const stone = paint("#d6cfc0", 0.18);
  each(m, from(MAG_BASE, 310), (s, k) => {
    const h = s.w / 2;
    const f = new Faces();
    const busy = k === 1 || k === 2 || k === 3;
    panel(m, -h, h, busy ? 5.6 : 0, foot, 0, busy ? white : stone);
    if (!busy) return;
    panel(m, -h, h, 0, 5.6, -1, shop("#3a4247", "#5c747c"));
    for (const y of [7.4, 10.8, 14.2])
      panel(
        m,
        -h * 0.86,
        h * 0.86,
        y,
        y + 1.7,
        0.05,
        facade("#dfe2e1", "#262a2d", {
          pane: 5.4,
          storey: 1.7,
          band: 0,
          pier: 0.12,
          depth: 1,
        }),
      );
    const n = Math.max(1, Math.round(s.w / 8));
    for (let i = 0; i <= n; i++)
      block(
        f,
        [-h + (i * s.w) / n - 0.35, -h + (i * s.w) / n + 0.35],
        [0, 5.6],
        [-1, 0.1],
      );
    block(f, [-h, h], [5.2, 6], [-1, 0.6]);
    f.into(m, white);
    if (k !== 1) return;
    // A curved canopy swings out over the pavement by the entrance.
    m.sheet(
      8,
      1,
      (u, v): Vec => [
        -6 + 12 * u,
        5.4 + 2.4 * v,
        0.4 + 3.6 * Math.sin(u * Math.PI) * (0.55 + 0.45 * v),
      ],
      metal("#b9bfc2", 0.2),
    );
    f.slab(
      [
        [-6, 0],
        ...Array.from(
          { length: 9 },
          (_, i): Point => [
            -6 + 1.5 * i,
            0.4 + 1.98 * Math.sin((i / 8) * Math.PI),
          ],
        ),
        [6, 0],
      ],
      5.3,
      5.5,
    );
    f.into(m, metal("#b9bfc2", 0.2));
    m.fine = true;
    ["#c9302b", "#3f8f3a", "#2b3035", "#d0a02c"].forEach((c_, i) => {
      const x = [-h + 6, -h + 14, h - 14, h - 6][i];
      panel(m, x - 3.4, x + 3.4, 4.3, 5.6, 0.65, lamp(c_, 0.35));
    });
    m.fine = false;
  });
  m.plate({ y: foot - 0.8, p: MAG_BASE }, paint("#bdb8ab"));
  signs.push(["MAG 218", 8, "#4a5055", from(MAG_BASE, 221)[0], 0, 18, 0.4]);
};

const CLOCK: Point[] = [
  [964.3, -1154.9],
  [997.8, -1125.9],
  [1024.4, -1156.2],
  [990.9, -1185.3],
];

/** Franck Muller Aeternitas, 450 m: stages of dark grid under a square clock. */
export const aeternitas: Tower = (m, signs) => {
  const F = 4.2;
  const bronze = metal("#4a4441", 0.15);
  const dark = metal("#2d2c2d", 0.12);
  const low = facade("#5d534d", "#2f6c96", {
    pane: 3,
    storey: F,
    band: 0.1,
    pier: 0.3,
    depth: 0.5,
  });
  const grid = facade("#474a50", "#3c7ba6", {
    pane: 1.9,
    storey: F,
    band: 0.13,
    pier: 0.12,
    depth: 0.2,
  });
  const foot = 22;
  const stages: [number, number, number][] = [
    [foot, 116, 1],
    [120, 206, 0.965],
    [210, 296, 0.93],
    [300, 384, 0.895],
    [388, 418, 0.86],
  ];
  const ends = clipped(CLOCK, 0.01).filter((_, i) => i % 2 === 0);
  stages.forEach(([y0, y1, k], i) => {
    const ring = sized(ends, k);
    const face = (f: typeof grid): Strip[] => [
      { w: 0.47, f },
      { w: 0.06, f: dark, z: 0.3 },
      { w: 0.47, f },
    ];
    if (i === 0) {
      // Bronze uprights run out one by one towards the middle of each front.
      body(m, ring, y0, 84, [face(low)], bronze, null, 311);
      body(
        m,
        ring,
        84,
        y1,
        [
          [
            { w: 0.25, f: low },
            { w: 0.22, f: grid, z: -0.2 },
            { w: 0.06, f: dark, z: 0.3 },
            { w: 0.22, f: grid, z: -0.2 },
            { w: 0.25, f: low },
          ],
        ],
        bronze,
        bronze,
        311,
      );
    } else body(m, ring, y0, y1, [face(grid)], dark, dark, 311);
    // A belt of open beams parts the stages.
    if (y1 < 410) {
      m.solid(
        sized(ends, k - 0.04),
        y1,
        y1 + 4,
        louvres("#3a3a3c", 2, 0.5),
        dark,
      );
      ledge(m, ring, y1 - 0.4, 0.8, 0.5, dark);
      ledge(m, ring, y1 + 3.4, 0.8, 0.3, dark);
    }
    // A line of light climbs every front.
    for (const s of from(ring, 311))
      on(m, s, () =>
        m.box([0, y0, 0.45], [0.5, y1 - y0, 0.3], lamp("#f4f6ff", 0.85)),
      );
  });
  // The clock house, its roof sloping up to the front.
  const top = sized(ends, 0.86);
  const [front] = from(top, 311);
  const depth = from(top, 41)[0].w;
  on(m, front, () => {
    const h = front.w / 2;
    const f = new Faces();
    const side: Point[] = [
      [0, 418],
      [0, 450],
      [-depth * 0.55, 443],
      [-depth, 424],
      [-depth, 418],
    ];
    for (const x of [-1, 1])
      for (let i = 1; i + 1 < side.length; i++) {
        const [a, b, c] = [side[0], side[i], side[i + 1]].map(
          ([z, y]): Vec => [x * h, y, z],
        );
        f.quad(a, b, c, c);
      }
    for (let i = 1; i + 1 < side.length; i++) {
      const [[z0, y0], [z1, y1]] = [side[i], side[i + 1]];
      f.quad([-h, y0, z0], [h, y0, z0], [h, y1, z1], [-h, y1, z1]);
    }
    f.into(
      m,
      facade("#38383a", "#22303a", {
        pane: 2,
        storey: F,
        band: 0.15,
        pier: 0.12,
        depth: 0.2,
      }),
    );
    block(f, [-h - 0.8, h + 0.8], [447, 450.4], [-1, 2.4]);
    f.into(m, dark);
  });
  for (const s of [front, from(top, 131)[0]])
    on(m, s, () => {
      const y = s === front ? 432.6 : 427;
      const [w, high] = s === front ? [11.5, 13.5] : [9.5, 8.6];
      const f = new Faces();
      panel(m, -w, w, y - high, y + high, 0.25, lamp("#e9e8e2", 0.8));
      hoop(
        f,
        [-w - 1.3, w + 1.3],
        [y - high - 1.3, y + high + 1.3],
        [0, 1.4],
        1.3,
      );
      f.into(m, dark);
      const ink = paint("#1b1b1d");
      // Twelve strokes and the two hands; ten past ten.
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const k =
          1 /
          Math.max(
            Math.abs(Math.sin(a)) / (w * 0.8),
            Math.abs(Math.cos(a)) / (high * 0.8),
          );
        const p = (r: number, u: number): Vec => [
          Math.sin(a) * r + Math.cos(a) * u,
          y + Math.cos(a) * r - Math.sin(a) * u,
          0.36,
        ];
        f.quad(p(k * 0.72, -0.5), p(k * 0.72, 0.5), p(k, 0.9), p(k, -0.9));
      }
      for (const [a, r, t] of [
        [-0.95, high * 0.42, 0.5],
        [1.05, high * 0.62, 0.36],
      ]) {
        const p = (d: number, u: number): Vec => [
          Math.sin(a) * d + Math.cos(a) * u,
          y + Math.cos(a) * d - Math.sin(a) * u,
          0.42,
        ];
        f.quad(p(-1.4, -t), p(-1.4, t), p(r, t * 0.5), p(r, -t * 0.5));
      }
      f.into(m, ink);
    });
  // Dark base with a lit portal and the name in gold.
  const base = grow(ends, 7);
  m.solid(
    base,
    0,
    foot,
    facade("#2c2a2a", "#1d2226", {
      pane: 1.4,
      storey: foot,
      band: 0.02,
      pier: 0.3,
      depth: 0.3,
    }),
    dark,
  );
  ledge(m, base, foot - 1.2, 1.4, 0.4, dark);
  for (const h of [311, 131]) {
    const [s] = from(base, h);
    on(m, s, () => {
      const f = new Faces();
      panel(m, -7, 7, 0, 9, 0.5, shop("#6d5a3d", "#c79a55"));
      hoop(f, [-8.4, 8.4], [-1, 10.6], [0, 2], 1.4);
      f.slab(boxy(-11, 11, 5.5), 10.2, 11, true);
      f.into(m, dark);
      m.box([0, 9.9, 3], [18, 0.15, 0.3], lamp("#ffd9a0", 1));
    });
    signs.push(["AETERNITAS", 15, "#d9b36a", s, 0, 15.5, 0.6]);
    signs.push(["FRANCK MULLER", 9, "#d9b36a", s, 0, 18.2, 0.6]);
  }
};
