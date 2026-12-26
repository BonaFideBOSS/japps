// Dubai Hills Mall: cream houses under white roofs with long roof lights, the
// high car park with brown screens on two sides, the store behind its lattice
// and the round house of the Storm Coaster. After street pictures of 2021 to
// 2023 and the aerial picture of the design; plan metres run south-east along
// the front (x) and away from the boulevard (z).

import {
  carport,
  chance,
  DARK,
  DEEP,
  disk,
  entrance,
  Front,
  hall,
  type Land,
  Marks,
  machines,
  mast,
  PALE_ROOF,
  type Place,
  place,
  quad,
  type Rise,
  rect,
  roofGlass,
  SLAB,
  shopGlass,
  WHITE,
  words,
} from "./big-west-kit";
import { facade, metal, paint, panels, type Vec, weave } from "./coat";
import type { Point } from "./kit";
import type { Street } from "./street-core";

const CREAM = paint("#d9cdb8", 0.24);
const PALE = paint("#dfdbd2", 0.24);
const SAND = paint("#d2bf98", 0.2);
const BRONZE = metal("#3a2a28", 0.05);
const GREY = panels("#858b91", 4, 1, 0, 0.1);
const LATTICE = weave("#4d372b", "#1b1613", 1.6, 0.05);
const FINS = facade("#7a4a34", "#4a2a1e", {
  pane: 0.9,
  storey: 40,
  band: 0,
  pier: 0.5,
  depth: 0.4,
});
const RHOMB = weave("#e6e4de", "#6b6e70", 1.9, 0.1);
const TOP = 13.6;

// biome-ignore format: corners of the mapped outline
const MALL: Point[] = [[-222.2,-59.6],[-266.1,-58.2],[-261,141.4],[105.9,130.4],[107,172.6],[214.9,169.3],[214.2,139.3],[258.6,138],[276,137.5],[274.9,96.9],[262.7,97.3],[258.2,-84.1],[236.6,-83.4],[236,-107.8],[199.8,-106.6],[199.4,-120.7],[125.7,-118.6],[125.6,-125.5],[95.4,-124.5],[95.6,-115.9],[64.5,-115.1],[64.3,-125.7],[40.1,-124.9],[39.9,-132.7],[25.5,-132.3],[25.9,-115.5],[-13.8,-114.3],[-14,-120.6],[-10.7,-120.7],[-11,-129.2],[-34.3,-128.5],[-34.1,-124.2],[-44.2,-123.8],[-43.9,-113.6],[-64,-113],[-64.2,-119.9],[-82.3,-123.1],[-82.4,-126.8],[-111.5,-125.8],[-111.1,-110.9],[-153.5,-109.7],[-153.8,-118.5],[-161.4,-122],[-181.6,-121.4],[-184.6,-119.8],[-191.5,-113.3],[-204.1,-112.9],[-204.2,-119.3],[-223.6,-118.7]];

/** Houses of the front: from and to along it, how far out, height. */
// biome-ignore format: one row a line
const HOUSES: [number, number, number, number, "windows" | "blind" | "terrace"][] = [
  [-223, -205, -120.4, 15.4, "windows"], [-190, -162, -123.4, 14.2, "terrace"], [-160, -154, -119.4, 16.4, "blind"],
  [-111, -96, -127.6, 16.8, "windows"], [-95, -66, -125.4, 13.6, "terrace"], [-43, -35, -125, 13.8, "windows"],
  [-34, -12, -130.2, 16.2, "windows"], [26, 40, -133.8, 17, "windows"], [41, 64, -126.6, 13.8, "terrace"],
  [96, 104, -126.4, 16.6, "blind"], [105, 125, -126.4, 13.8, "terrace"], [127, 160, -120.6, 14.6, "blind"],
  [161, 199, -121.6, 14.6, "windows"], [201, 235, -108.8, 13.8, "windows"],
];

/** The front to the boulevard: small houses in a row, some with terraces. */
function boulevard(m: Street, land: Land) {
  for (const [x0, x1, z, top, kind] of HOUSES) {
    const wall = kind === "blind" ? PALE : CREAM;
    hall(m, rect(x0, z, x1, z + 9), top, wall);
    const f = new Front(m, [x1, z], [x0, z]);
    const l = f.long;
    const y = land.y((x0 + x1) / 2, z);
    if (kind === "blind") {
      f.block(BRONZE, l / 2 - 1.8, l / 2 + 1.8, 2, 11, 0.1).flat(
        LATTICE,
        l / 2 - 1.5,
        l / 2 + 1.5,
        2.4,
        10.6,
        0.13,
      );
    } else {
      const n = Math.max(Math.round((l - 1.6) / 5.6), 1);
      const w = (l - 1.6) / n;
      for (let i = 0; i < n; i++) {
        const [a, b] = [0.8 + i * w + 0.7, 0.8 + (i + 1) * w - 0.7];
        f.block(BRONZE, a - 0.12, b + 0.12, y, 5.2, 0.12);
        f.windows(
          shopGlass("#3a2a28", "#2b363c", 1.6),
          a,
          b,
          y + 0.1,
          5.1,
          0.15,
        );
        if (kind === "windows") {
          f.block(BRONZE, a - 0.12, b + 0.12, 7.2, 11.6, 0.12);
          f.windows(
            shopGlass("#3a2a28", "#33444c", 1.6),
            a,
            b,
            7.3,
            11.5,
            0.15,
          );
        }
      }
      if (kind === "terrace") {
        // Upper floor set back behind a rail, a dark pergola over it.
        f.flat(paint("#4a4641", 0.4), 0.8, l - 0.8, 7, 10.6, 0.06);
        f.windows(
          shopGlass("#3a2a28", "#33444c", 2.2),
          1.4,
          l - 1.4,
          7,
          10.4,
          0.09,
        );
        f.block(BRONZE, 0.4, l - 0.4, 10.9, 11.4, 3.4);
        for (let s = 0.7; s < l; s += Math.max((l - 1.2) / 3, 5))
          f.block(BRONZE, s, s + 0.35, y, 10.9, 3.3, 3);
        f.block(CREAM, 0, l, 5.6, 6.6, 3.2);
      }
    }
    f.done();
  }
}

/** A tall canopy of dark steel over the doors, on legs that lean out. */
function porch(m: Street, land: Land, x: number, z: number, name: string) {
  const [w, d, top] = [19, 17, 13.8];
  const y = land.y(x, z - 8);
  const f = new Front(m, [x + 16, z], [x - 16, z]);
  const mid = 16;
  f.windows(shopGlass("#2b2422", "#26363a", 2), mid - 9, mid + 9, y, 12.2, 0.3);
  entrance(f, mid - 4.5, mid + 4.5, y, 5, { d: 0.4, frame: BRONZE });
  words(
    m,
    f,
    "DUBAI HILLS",
    mid,
    10.4,
    { high: 0.75, color: "#efe9dd", light: "front" },
    0.45,
  );
  words(
    m,
    f,
    "دبي هيلز مول",
    mid,
    8.9,
    { high: 0.8, color: "#efe9dd", light: "front" },
    0.45,
  );
  words(
    m,
    f,
    name,
    mid,
    6.2,
    { high: 1.1, color: "#dfe6e4", light: "back" },
    0.7,
  );
  f.done();
  m.box([x, top, z - d / 2], [w, 0.5, d], paint("#cfc7ae", 0.5));
  for (const s of [-1, 1])
    m.box([x + (s * w) / 2, top - 0.1, z - d / 2], [0.7, 0.9, d + 0.7], BRONZE);
  for (let k = 0; k <= 4; k++)
    m.box([x, top - 0.35, z - (k * d) / 4], [w, 0.8, 0.5], BRONZE);
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++) {
      const c = z - 1.4 - (k * (d - 2.4)) / 3;
      m.bar(
        [
          [x + s * (w / 2 - 1.6), y - 0.4, c],
          [x + s * (w / 2 - 0.2), top, c],
        ],
        0.34,
        BRONZE,
        4,
      );
    }
}

/** A raised roof light: glass on all sides under a flat grid of beams. */
function lantern(
  m: Street,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  high = 4.2,
) {
  const y = TOP - 1;
  const glass = roofGlass("#eeeeea", "#7d9aa6", 3);
  m.tower(
    [
      { y, p: rect(x0, z0, x1, z1) },
      { y: y + high, p: rect(x0, z0, x1, z1) },
    ],
    glass,
    null,
  );
  const eave = rect(x0 - 0.9, z0 - 0.9, x1 + 0.9, z1 + 0.9);
  m.tower(
    [
      { y: y + high, p: eave },
      { y: y + high + 0.5, p: eave },
    ],
    WHITE,
    null,
  );
  m.plate({ y: y + high + 0.5, p: eave }, WHITE);
  const top = roofGlass("#f0f0ec", "#6f8d9b", 2.4);
  m.plate(
    { y: y + high + 0.53, p: rect(x0 + 0.8, z0 + 0.8, x1 - 0.8, z1 - 0.8) },
    top,
  );
}

/** The long glass vault across the middle of the mall. */
function vault(
  m: Street,
  x: number,
  z0: number,
  z1: number,
  r: number,
  rise: number,
) {
  const y = TOP + 1.6;
  const n = 10;
  const at = (u: number, v: number): Vec => {
    const a = Math.PI * u;
    // It widens towards the middle court.
    const k = 0.72 + 0.28 * Math.sin(v * Math.PI);
    return [
      x - Math.cos(a) * r * k,
      y + Math.sin(a) * rise * k,
      z0 + (z1 - z0) * v,
    ];
  };
  m.sheet(n, 14, at, roofGlass("#eceeec", "#6e909f", 3), [r * 3, z1 - z0]);
  for (const v of [0, 1])
    m.sheet(
      n,
      1,
      (u, t) => {
        const p = at(u, v);
        return [p[0], y - 2 + (p[1] - y + 2) * t, p[2]];
      },
      shopGlass("#e4e6e4", "#4d6a77", 3),
    );
  for (const s of [-1, 1])
    m.box(
      [x + s * r * 0.98, TOP - 1, (z0 + z1) / 2],
      [1.4, 3, (z1 - z0) * 0.94],
      WHITE,
    );
}

function roofs(m: Street) {
  hall(m, MALL, TOP, CREAM, { roof: PALE_ROOF, lip: 1 });
  // Two streets run along the mall, short ones join them.
  for (const [a, b] of [
    [-214, -176],
    [-168, -124],
    [-104, -60],
    [-50, -14],
    [32, 70],
    [78, 120],
    [130, 172],
    [182, 224],
  ])
    lantern(m, a, -69, b, -55);
  for (const [a, b] of [
    [-206, -160],
    [-60, -16],
    [34, 76],
    [86, 132],
    [142, 190],
  ])
    lantern(m, a, 58, b, 72);
  for (const [x, z0, z1] of [
    [-140, -46, -8],
    [-140, 6, 48],
    [156, -46, -6],
    [156, 8, 48],
  ])
    lantern(m, x - 7, z0, x + 7, z1);
  vault(m, 9, -104, 122, 14.5, 8.4);
  for (const [x, z, r] of [
    [-86, 2, 12],
    [92, 4, 14],
    [214, -20, 10],
  ]) {
    const ring = disk([x, z], r, 20);
    m.solid(ring, TOP - 1, TOP + 2.2, WHITE, WHITE);
    m.plate(
      { y: TOP + 2.24, p: disk([x, z], r - 1.2, 20) },
      roofGlass("#eceeec", "#6e909f", 2.4),
    );
  }
  // Tall houses of the cinema and the big stores, in grey sheet metal.
  const tall = rect(-258, -30, -206, 52);
  m.tower(
    [
      { y: TOP - 1.2, p: tall },
      { y: 24, p: tall },
    ],
    GREY,
    null,
  );
  quad(
    m,
    [
      [-258, 24, -30],
      [-258, 24, 52],
      [-206, 26.6, 52],
      [-206, 26.6, -30],
    ],
    PALE_ROOF,
  );
  quad(
    m,
    [
      [-206, 24, -30],
      [-206, 24, 52],
      [-206, 26.6, 52],
      [-206, 26.6, -30],
    ],
    GREY,
  );
  for (const z of [-30, 52])
    quad(
      m,
      [
        [-258, 24, z],
        [-206, 24, z],
        [-206, 26.6, z],
        [-258, 24.01, z],
      ],
      GREY,
    );
  hall(m, rect(-196, 84, -30, 128), 17.6, PALE, {
    roof: PALE_ROOF,
    foot: TOP - 1.4,
  });
  hall(m, rect(110, 92, 212, 166), 18.4, PALE, {
    roof: PALE_ROOF,
    foot: TOP - 1.4,
  });
  hall(m, rect(212, 10, 256, 78), 16.8, CREAM, {
    roof: PALE_ROOF,
    foot: TOP - 1.4,
  });
  const y = TOP - 1;
  machines(m, [-250, -110, -120, -76], y, 3, 0.34);
  machines(m, [-196, -46, -150, 50], y, 5, 0.5);
  machines(m, [-124, 20, -20, 50], y, 7, 0.5);
  machines(m, [-124, -48, -104, -8], y, 9, 0.6);
  machines(m, [30, -48, 146, -12], y, 11, 0.42);
  machines(m, [30, 24, 146, 54], y, 13, 0.5);
  machines(m, [32, -112, 196, -76], y, 15, 0.26);
  machines(m, [168, -46, 206, 46], y, 17, 0.45);
  machines(m, [-190, 90, -36, 122], 16.6, 19, 0.5);
  machines(m, [116, 98, 206, 160], 17.4, 21, 0.45);
}

type Panel = [
  "cream" | "lattice" | "fins" | "ad" | "rhomb" | "tower" | "open" | "name",
  number,
];
const ADS = ["#1f4f86", "#d8d2c6", "#8f3b2e", "#26333c", "#3d8a98"];

/** Six open decks behind screens, blank walls and lit posters by turns. */
function cladding(
  m: Street,
  a: Point,
  b: Point,
  list: Panel[],
  top: number,
  seed: number,
) {
  const f = new Front(m, a, b);
  const k = f.long / list.reduce((sum, [, w]) => sum + w, 0);
  let s = 0;
  list.forEach(([kind, w], i) => {
    const [p, q] = [s, s + w * k];
    s = q;
    if (kind === "cream" || kind === "name") f.block(SAND, p, q, 3.4, top, 0.5);
    if (kind === "tower") f.block(SAND, p, q, DEEP, top + 3.4, 1.4);
    if (kind === "lattice")
      f.flat(LATTICE, p + 0.2, q - 0.2, 3.4, top - 0.6, 0.12);
    if (kind === "fins")
      f.windows(FINS, p, q, 2.8, top + 0.6, 1).block(
        FINS_EDGE,
        p,
        q,
        2.6,
        2.8,
        1.02,
      );
    if (kind === "rhomb") f.flat(RHOMB, p + 0.2, q - 0.2, 3.4, top - 1.4, 0.3);
    if (kind === "open")
      for (let y = 3.6; y < top - 2; y += 3.3)
        f.flat(paint("#1f2022", 0.6), p, q, y + 1.1, y + 2.9, 0.06);
    if (kind === "ad") {
      f.block(DARK, p + 0.3, q - 0.3, 4.4, top + 0.8, 0.9);
      const tone = ADS[Math.floor(chance(seed, i) * ADS.length)];
      f.flat(paint(tone, 0.9), p + 0.8, q - 0.8, 5, top + 0.2, 0.94);
      f.flat(paint("#e8e2d4", 0.9), p + 1.6, q - 1.6, 6.2, 9.4, 0.96);
    }
    if (kind === "cream" && q - p > 24)
      for (const c of [0.3, 0.68])
        f.flat(
          LATTICE,
          p + (q - p) * c - 3.4,
          p + (q - p) * c + 3.4,
          5,
          14.6,
          0.53,
        );
    if (kind === "name") {
      const c = (p + q) / 2;
      const look = { color: "#5a4636", light: "back" } as const;
      words(m, f, "دبي هيلز مول", c, top - 3, { ...look, high: 2.2 }, 0.6);
      f.flat(LATTICE, p + 3, c - 6, 4.4, top - 6, 0.53);
      f.flat(LATTICE, c + 6, q - 3, 4.4, top - 6, 0.53);
      f.flat(paint("#24557d", 0.9), c - 5.4, c + 5.4, 4.4, top - 5.4, 0.56);
    }
  });
  f.done();
}
const FINS_EDGE = paint("#6b4030", 0.1);

function carPark(m: Street) {
  // biome-ignore format: corners of the mapped outline
  const ring: Point[] = [[-278.5,-55.3],[-377.3,-50.2],[-254.9,254.1],[-235.2,262.1],[-4.3,260.9],[-8.6,151],[-168.2,156.3],[-272.6,155.6]];
  const [floor, top] = [19.8, 21.2];
  hall(m, ring, top, SAND, { roof: SLAB, lip: top - floor });
  // Decks can be looked into on the sides that face the mall.
  const inner = new Front(m, [-272.6, 155.6], [-278.5, -55.3]);
  const court = new Front(m, [-8.6, 151], [-168.2, 156.3]);
  for (const f of [inner, court]) {
    for (let y = 0.4; y < top - 3; y += 3.3)
      f.flat(paint("#232425", 0.6), 2, f.long - 2, y + 1.1, y + 2.8, 0.05);
    f.done();
  }
  // biome-ignore format: from the corner at Umm Suqeim Street to the interchange
  cladding(m, [-235.2, 262.1], [-4.3, 260.9], [["cream", 10], ["ad", 8], ["cream", 7], ["ad", 8], ["tower", 9], ["rhomb", 12], ["lattice", 10], ["name", 42], ["ad", 9], ["fins", 14], ["ad", 12], ["ad", 12], ["fins", 14], ["ad", 11], ["cream", 42], ["open", 16]], top, 3);
  // biome-ignore format: along the ramps of Al Khail Road
  cladding(m, [-377.3, -50.2], [-254.9, 254.1], [["open", 18], ["cream", 22], ["lattice", 20], ["ad", 12], ["cream", 14], ["lattice", 22], ["tower", 10], ["rhomb", 24], ["cream", 14], ["name", 50], ["fins", 18], ["ad", 12], ["lattice", 24], ["cream", 20], ["ad", 12], ["cream", 30]], top, 7);
  cladding(
    m,
    [-278.5, -55.3],
    [-377.3, -50.2],
    [
      ["lattice", 20],
      ["cream", 14],
      ["ad", 12],
      ["cream", 14],
      ["lattice", 26],
      ["open", 14],
    ],
    top,
    11,
  );
  cladding(
    m,
    [-4.3, 260.9],
    [-8.6, 151],
    [
      ["lattice", 18],
      ["cream", 20],
      ["lattice", 16],
      ["tower", 10],
      ["cream", 16],
      ["lattice", 28],
    ],
    top,
    13,
  );
  // Rows of white shades over the cars on the roof.
  const y = floor + 0.02;
  const marks = new Marks();
  const row = (a: Point, b: Point) => {
    marks.bays(a, b, 5, y + 0.02);
    marks.bays(b, a, 5, y + 0.02);
    carport(m, a, b, y, 5, WHITE);
    carport(m, b, a, y, 5, WHITE);
  };
  for (let z = -38; z < 150; z += 17)
    row([-364 + (z + 50) * 0.402 + 6, z], [-284, z]);
  for (let x = -224; x < -14; x += 17) row([x, 164], [x, 252]);
  marks.done(m);
  for (const [x, z] of [
    [-268, 170],
    [-296, 40],
    [-20, 156],
    [-150, 250],
  ])
    m.box([x, floor, z], [8, 4.4, 10], SAND);
}

/** The store on Umm Suqeim Street: a sand box in a tall brown lattice. */
function store(m: Street) {
  const [x0, z0, x1, z1, top] = [144, 205, 268, 260, 24.6];
  hall(m, rect(x0 + 5, z0 + 5, x1 - 5, z1 - 5), 17.6, SAND, {
    roof: PALE_ROOF,
  });
  for (let i = 0; i < 5; i++)
    m.box([x0 + 24 + i * 19, 16.7, 232], [13, 5.4, 16], SAND);
  hall(m, rect(x0 - 6, z0 + 4, x0 + 7, z1 + 1.4), top + 0.6, SAND, {
    roof: PALE_ROOF,
  });
  const base = weave("#6a5442", "#9a958a", 2.4, 0.05);
  for (const [a, b] of [
    [
      [x0 + 7, z1],
      [x1, z1],
    ],
    [
      [x1, z1],
      [x1, z0],
    ],
    [
      [x1, z0],
      [x0, z0],
    ],
  ] as [Point, Point][]) {
    const f = new Front(m, a, b);
    f.block(SAND, 0, f.long, DEEP, 3.6, 0.2);
    f.flat(base, 0, f.long, 3.6, 13, 0.1);
    // Above the wall the frame stands free: posts, rails and crossed bars.
    const n = Math.round(f.long / 6.2);
    const w = f.long / n;
    for (let i = 0; i <= n; i++)
      f.block(LATHS, i * w - 0.16, i * w + 0.16, 3.6, top, 0.3);
    for (const y of [6.7, 9.8, 13, 16, 19, 22, top - 0.3])
      f.block(LATHS, 0, f.long, y, y + 0.28, 0.24);
    for (let i = 0; i < n; i++)
      for (const y of [13.2, 16.2, 19.2, 22.2])
        for (const e of [0, 1]) {
          const [p, q] = [
            f.at((i + e) * w, y, 0.12),
            f.at((i + 1 - e) * w, Math.min(y + 3, top), 0.12),
          ];
          const [r, t] = [
            f.at((i + e) * w, y + 0.24, 0.12),
            f.at((i + 1 - e) * w, Math.min(y + 3.24, top), 0.12),
          ];
          quad(m, [p, q, t, r], LATHS);
        }
    if (b[1] === z0 && a[0] === x1)
      words(
        m,
        f,
        "EMAAR",
        f.long / 2,
        20.6,
        { high: 2.7, color: "#f4f2ec", light: "front" },
        0.5,
      );
    f.done();
  }
  const name = new Front(m, [x0 - 6, z1 + 1.4], [x0 + 7, z1 + 1.4]);
  const look = { color: "#4a3a2c", light: "back" } as const;
  words(m, name, "DUBAI HILLS", 6.5, 19.6, { ...look, high: 1.25 }, 0.1);
  words(m, name, "ESTATE", 6.5, 17.8, { ...look, high: 0.8 }, 0.1);
  words(m, name, "EMAAR", 6.5, 14.4, { ...look, high: 0.9 }, 0.1);
  name.done();
}
const LATHS = paint("#5a4636", 0.06);

/** The house of the Storm Coaster: a drum of large triangles. */
function storm(m: Street) {
  const [x, z, high] = [307.9, -81.6, 45];
  const radius = (y: number) => 21.6 - 1.3 * (Math.max(y - 26, 0) / 19) ** 1.6;
  const [rows, n] = [7, 18];
  const tones = [
    paint("#8b857b", 0.14),
    paint("#a29d94", 0.14),
    paint("#746f68", 0.12),
  ];
  const glass = [
    facade("#6e6a63", "#2f7392", {
      pane: 1.6,
      storey: 1.6,
      band: 0.08,
      pier: 0.08,
      depth: 0,
    }),
    facade("#6e6a63", "#4d93ad", {
      pane: 1.6,
      storey: 1.6,
      band: 0.08,
      pier: 0.08,
      depth: 0,
    }),
  ];
  const at = (i: number, j: number): Vec => {
    const a = ((i + (j % 2) / 2) / n) * Math.PI * 2;
    const y = (j / rows) * high;
    return [x + Math.cos(a) * radius(y), y, z + Math.sin(a) * radius(y)];
  };
  const seen = (i: number, j: number) => {
    const v = chance(i * 1.7 + 3, j * 2.3);
    // Glass gathers in bands that wind round the drum.
    const wave = Math.sin((i / n) * Math.PI * 4 + j * 0.9) * 0.22;
    return v + wave > 0.62
      ? glass[v > 0.8 ? 1 : 0]
      : tones[Math.floor(v * 7) % 3];
  };
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const e = j % 2;
      const [a, b] = [at(i, j), at(i + 1, j)];
      const [c, d] = [at(i + e, j + 1), at(i + e + 1, j + 1)];
      const up = e ? c : at(i, j + 1);
      const next = e ? d : at(i + 1, j + 1);
      m.sheet(1, 1, (u, v) => (v ? up : u ? b : a), seen(i, j), [7.5, 6.4]);
      m.sheet(
        1,
        1,
        (u, v) => (v ? (u ? next : up) : b),
        seen(i + 31, j),
        [7.5, 6.4],
      );
    }
  const foot = disk([x, z], 21.7, 36);
  m.tower(
    [
      { y: DEEP, p: foot },
      { y: 0.6, p: foot },
    ],
    paint("#6d6a66", 0.1),
    null,
  );
  const lid = disk([x, z], radius(high) - 0.4, 36);
  m.tower(
    [
      { y: high, p: disk([x, z], radius(high), 36) },
      { y: high + 0.7, p: lid },
      { y: high - 0.6, p: lid },
    ],
    tones[1],
    null,
  );
  m.plate({ y: high - 0.6, p: lid }, PALE_ROOF);
  machines(m, [x - 11, z - 11, x + 11, z + 11], high - 0.6, 5, 0.6, 1.8);
  hall(
    m,
    [
      [262, -60],
      [290, -66],
      [292, -40],
      [262, -30],
    ],
    11.6,
    CREAM,
    { roof: PALE_ROOF },
  );
  // The round front turns to the crossing: a white triangle in a dark one.
  const f = new Front(m, [x + 7, z - 21.9], [x - 7, z - 21.9]);
  for (const [k, d, t] of [
    [4.6, 0.6, WHITE],
    [3.4, 0.64, paint("#3a2a5c", 0.9)],
  ] as const)
    f.quad(
      t,
      [7 - k, 36 + k * 0.62, d],
      [7, 36 - k, d],
      [7 + k, 36 + k * 0.62, d],
    );
  f.flat(WHITE, 5.4, 8.6, 35.6, 36.4, 0.7);
  f.done();
}

function forecourt(m: Street, land: Land) {
  for (let x = -230; x <= 250; x += 40)
    for (const z of [-150, -176])
      mast(m, [x + (z === -150 ? 0 : 20), land.y(x, z), z], 9, 0, 1);
  // Posters beside the drive and the tall slab with the name.
  const y = land.y(236, -150);
  m.box([236, y - 0.3, -150], [2.4, 9.6, 1], BRONZE);
}

// biome-ignore format: a table of heights
const HILLS_RISE: Rise = { from: [-3900, 10200], rows: [
[0.5,0.5,0.4,0.3,0.2,0.1,0.1,0,-0.1,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.2,-0.2,-0.1],
[0.5,0.4,0.4,0.3,0.2,0.1,0,-0.1,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.1],
[0.5,-2.8,-2.9,0.2,0.1,0,-0.1,-0.2,-0.2,-0.3,-0.3,-0.4,-0.4,-0.4,-0.3,-0.3,-0.2,-0.1],
[-1.2,-6.1,-1.3,0.2,0.1,0,-0.1,-0.2,-0.3,-0.3,-0.4,-0.4,-0.4,-0.4,-0.3,-0.3,-0.2,-0.1],
[-6.1,-6.1,0.3,0.2,0.1,0,-0.1,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.2,-0.1,0],
[-6.1,-2.9,0.3,0.2,0.1,0,-0.1,-0.2,-0.2,-0.2,-0.3,-0.3,-0.2,-0.2,-0.1,-0.1,0,0.1],
[-6.1,0.4,0.3,0.2,0.1,0,0,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,0,0,0.1,0.2,0.3],
[0.4,0.4,0.3,0.2,0.2,0.1,0,0,0,0,0,0,0.1,0.1,0.2,0.3,0.4,0.5],
[0.5,0.4,0.4,0.3,0.3,0.2,0.2,0.1,0.1,0.1,0.2,0.2,0.3,0.3,0.4,0.5,0.6,0.7],
[0.5,0.5,0.4,0.4,0.4,0.3,0.3,0.3,0.3,0.3,0.4,0.4,0.5,0.5,0.6,0.7,0.8,1],
[0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.6,0.6,0.7,0.8,0.9,1,1.1,1.2],
[0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.7,0.7,0.7,0.8,0.8,0.9,1,1.1,1.2,1.3,1.5],
[0.7,0.7,0.7,0.7,0.8,0.8,0.8,0.9,0.9,1,1,1.1,1.2,1.3,1.4,1.5,1.6,1.8],
[0.8,0.8,0.8,0.9,0.9,1,1,1.1,1.1,1.2,1.3,1.3,1.4,1.5,1.6,1.7,1.9,2],
[0.8,0.9,1,1,1.1,1.2,1.2,1.3,1.4,1.4,1.5,1.6,1.7,1.8,1.9,2,2.1,2.3],
[0.9,1,1.1,1.2,1.3,1.4,1.4,1.5,1.6,1.7,1.8,1.8,1.9,2,2.1,2.3,2.4,2.6],
[1,1.1,1.2,1.4,1.5,1.6,1.7,1.8,1.9,1.9,2,2.1,2.2,2.3,2.4,2.5,2.7,2.8],
[1.1,1.3,1.4,1.5,1.6,1.8,1.9,2,2.1,2.2,2.3,2.4,2.5,2.6,2.7,2.8,2.9,3.1],
[1.2,1.4,1.5,1.7,1.8,2,2.1,2.3,2.4,2.5,2.6,2.7,2.8,2.9,3,3.1,3.2,3.4],
[1.3,1.5,1.7,1.8,2,2.2,2.4,2.5,2.6,2.8,2.9,3,3.1,3.2,3.3,3.4,3.5,3.7],
] };

export const hillsMall: Place[] = [
  place("Dubai Hills Mall", [-3480, 10560], 131, HILLS_RISE, 420, (m, land) => {
    roofs(m);
    boulevard(m, land);
    porch(m, land, 80, -115.4, "3");
    porch(m, land, 6, -114.8, "2");
    porch(m, land, -132, -110.2, "1");
    carPark(m);
    store(m);
    storm(m);
    forecourt(m, land);
  }),
];
