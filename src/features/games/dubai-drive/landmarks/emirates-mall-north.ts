// Mall of the Emirates, everything but the car park front: plain cinema and
// supermarket boxes along the basin, the terracotta entrance with its glass
// pyramids, the arcade under Ski Dubai, the wing at the eastern street and the
// roofs with vault, domes and plant. After MOE-025, 032, 033, 034, 037, 042 to
// 047, 050 and 061. Roof heights solved from MOE-034, 037, 045 and 050; what
// stands between the domes is guessed from the mapped shopping streets.
import * as THREE from "three";
import {
  type Finish,
  facade,
  lamp,
  type Model,
  metal,
  paint,
  type Vec,
  weave,
} from "./coat";
import {
  type Arch,
  CREAM,
  DEEP,
  domed,
  Front,
  GRAVEL,
  hip,
  INK,
  type Lights,
  logo,
  mallName,
  many,
  mass,
  part,
  plot,
  ROOF,
  SAND,
  swell,
  TAN,
  WHITE,
} from "./emirates-mall-kit";
import { name } from "./jlt-kit";
import type { Point } from "./kit";

const PALE = paint("#c2b9a8", 0.32);
const GOLD = paint("#bba47c", 0.26);
const TERRA = paint("#ae654a", 0.42);
const TRIM = paint("#e0d2b6", 0.45);
const TILES = paint("#9c7560", 0.12);
const GLASS = facade("#d3d8d9", "#3d6076", {
  pane: 2.1,
  storey: 2.1,
  band: 0.07,
  pier: 0.07,
  depth: 0.06,
});
const DARK = paint("#2d2b29");
const PLANT = metal("#aab0b1");
/** Direction of the shopping streets: a little north of east. */
const TILT = 0.083;

/** Roofs of the retail part, from the lowest up. */
const BASE: Point[] = [
  [-202.5, -112],
  [-95, -112],
  [-92, -160],
  [-5.4, -170.4],
  [29.5, -173.3],
  [27.5, -198.6],
  [43.2, -199.9],
  [46, -150],
  [150, -159],
  [227.5, -159.1],
  [299.6, -165],
  [331, -165],
  [325.7, -64.6],
  [327.5, -42.7],
  [290, -40],
  [276.5, -19],
  [272.5, -22.4],
  [224.8, -19],
  [103.7, -9.3],
  [65.3, -5.8],
  [55.9, 2],
  [31.3, 36.4],
  [33, 56.4],
  [26.3, 57],
  [28.1, 75.2],
  [-84.8, 86.2],
  [-94, 54.2],
  [-159.2, 60.5],
  [-179.3, 74.8],
  [-202.8, 40.8],
  [-203.8, 19.4],
  [-247.8, -40.5],
  [-237.8, -49.9],
  [-196.8, -80.6],
];

function boxes(m: Model) {
  mass(m, BASE, DEEP, 20.8, PALE, ROOF, { edge: 1.1 });
  // Along the basin, west to east: metro link, cinema, the great box with the
  // name, its lower neighbour and the supermarket.
  const list: [Point[], number, Finish?][] = [
    [
      [
        [42, -214.4],
        [65.8, -216.3],
        [69, -176],
        [45.5, -174],
      ],
      22.6,
    ],
    [
      [
        [45, -196],
        [74, -198],
        [78, -146],
        [49, -143.5],
      ],
      27.6,
    ],
    [
      [
        [66.7, -205.4],
        [116, -206.8],
        [121, -146],
        [71, -142],
      ],
      28,
    ],
    [
      [
        [115.7, -228.2],
        [149.6, -231.1],
        [156.6, -147.5],
        [122.7, -144.6],
      ],
      34,
    ],
    [
      [
        [149, -213.4],
        [174, -215.4],
        [178.5, -160],
        [153, -158],
      ],
      26.7,
    ],
    [
      [
        [172, -219.9],
        [222.4, -219.4],
        [227.2, -161.5],
        [177, -157],
      ],
      26,
    ],
  ];
  for (const [ring, top, wall = PALE] of list)
    mass(m, ring, DEEP, top, wall, GRAVEL, { edge: 0.9 });
}

/** Signs, bands, doors and canopies along the basin. */
function basinSide(m: Model, lights: Lights, at: Point, drop: number) {
  const box = new Front(m, [149.6, -231.1], [115.7, -228.2]);
  // The grid of large panels on the walls, the red arch and both names.
  const mid = box.long * 0.5;
  logo(box, mid, 22.8, 9.6, 0.25);
  const names = mallName(box, mid, 17.6, 21, 0.3, at, drop);
  box.block(PALE, 0, box.long, 33.2, 34.05, 0.45, 0);
  box.block(paint("#c3b8a4"), 1, 22, 5.6, 9.2, 3.4, 0);
  const [p, q] = [box.at(2, 0, 0.06), box.at(21, 0, 0.06)];
  lights.wall([p[0], p[2]], [q[0], q[2]], DEEP, 5.4, "#8b8064", "#2d2b28");
  box.block(TERRA, 23.4, 28.6, DEEP, 7.2, 3.2, 0);
  box.done();
  const vox = new Front(m, [112, -206.7], [66.7, -205.4]);
  const c = vox.long * 0.63;
  vox.block(paint("#a98f6d", 0.2), 0, vox.long, 14.8, 17, 0.5, 0);
  vox.flat(paint("#c0b39c"), 0, vox.long, DEEP, 14.8, 0.2);
  vox.flat(paint("#cfc6b4", 0.3), c - 6.6, c + 6.6, 17.6, 26.6, 0.1);
  logo(vox, c, 21.4, 5, 0.2, paint("#2769ad", 1));
  vox.flat(DARK, 3, vox.long - 3, DEEP, 6.4, 0.25);
  vox.done();
  const market = new Front(m, [222.4, -219.4], [172, -219.9]);
  logo(market, 21, 17.4, 4.6, 0.2, paint("#2a4f96", 1));
  market.block(TERRA, 8, 47, DEEP, 6.6, 1.2, 0);
  for (let s = 10; s < 46; s += 6)
    market.pane(DARK, {
      mid: s,
      half: 1.9,
      sill: DEEP,
      spring: 3,
      d: 1.26,
      steps: 6,
    });
  market.done();
  const sign = (
    f: Front,
    text: string,
    w: number,
    s: number,
    y: number,
    k = INK,
  ) => {
    const [x, v, z] = f.at(s, y, 0.3);
    return name(text, w, k, [[[x - at[0], v + drop, z - at[1]], f.turn]], {
      reach: 1000,
    });
  };
  return [
    ...names,
    sign(vox, "VOX", 9.4, c, 19.6, "#27507f"),
    sign(vox, "CINEMAS", 5, c, 18.3, "#27507f"),
    sign(market, "كارفور", 8, 29.5, 21),
    sign(market, "Carrefour", 8.4, 29.5, 18.7, "#27437c"),
  ];
}

/** Square window with a frame, as in the upper storeys of the entrance. */
function pane(
  f: Front,
  s: number,
  y: number,
  w: number,
  h: number,
  arched = false,
) {
  const blue = paint("#2d4a63", 0.25);
  if (arched) {
    const a: Arch = {
      mid: s,
      half: w / 2,
      sill: y,
      spring: y + h - w / 2,
      d: 0.05,
    };
    f.pane(blue, { ...a, steps: 8 });
    f.hood(TRIM, { ...a, steps: 8 }, 0.42, 0.2);
  } else {
    f.flat(blue, s - w / 2, s + w / 2, y, y + h, 0.05);
    f.block(TRIM, s - w / 2 - 0.4, s - w / 2, y - 0.3, y + h + 0.4, 0.22);
    f.block(TRIM, s + w / 2, s + w / 2 + 0.4, y - 0.3, y + h + 0.4, 0.22);
    f.block(TRIM, s - w / 2, s + w / 2, y + h, y + h + 0.4, 0.22);
  }
  f.block(TRIM, s - w / 2 - 0.6, s + w / 2 + 0.6, y - 0.45, y, 0.4);
  const bar = 0.07;
  f.flat(TRIM, s - bar, s + bar, y, y + h - (arched ? 0.1 : 0), 0.09);
  for (let v = 1.1; v < h - 0.5; v += 1.1)
    f.flat(TRIM, s - w / 2, s + w / 2, y + v, y + v + 0.1, 0.09);
}

/** Glass pyramid in white frames on a tiled roof. */
function pyramid(m: Model, ring: Point[], y: number, rise: number) {
  const top = hip(m, ring, y, rise, GLASS, { out: 0, to: 0.02 });
  for (const [i, [x, z]] of ring.entries())
    m.bar(
      [
        [x, y, z],
        [top[i][0], y + rise, top[i][1]],
      ],
      0.13,
      WHITE,
      4,
    );
}

/** The terracotta entrance towards the metro. */
function entrance(m: Model, lights: Lights, at: Point, drop: number) {
  const heart: Point[] = [
    [-30.9, -194.1],
    [-41.9, -203.4],
    [-61.9, -201.8],
    [-70.4, -191.1],
    [-74, -172],
    [-66, -158],
    [-34, -160.5],
    [-27, -176],
  ];
  const [one, two] = [15.2, 22];
  const upper = swell(heart, -1.2);
  m.tower(
    [
      { y: one, p: upper },
      { y: two, p: upper },
    ],
    TERRA,
    null,
  );
  // The front stands on piers above a covered drive.
  m.tower(
    [
      { y: 13, p: heart },
      { y: one, p: heart },
    ],
    TERRA,
    TILES,
  );
  const cornice = (ring: Point[], y: number, out = 0.8) => {
    const lip = swell(ring, out);
    m.tower(
      [
        { y: y - 0.9, p: ring },
        { y: y - 0.75, p: swell(ring, out * 0.4) },
        { y: y - 0.15, p: lip },
        { y: y + 0.12, p: lip },
        { y: y + 0.14, p: swell(ring, -0.3) },
      ],
      TRIM,
      null,
    );
  };
  cornice(heart, one);
  cornice(upper, two);
  const rim = hip(m, upper, two, 4.2, TILES, { out: 0.8, to: 0.46 });
  pyramid(m, rim, two + 4.2, 5.6);

  const front = new Front(m, heart[1], heart[2]);
  const f = front;
  const w = f.long;
  const mid = w / 2;
  const big: Arch = { mid, half: 8.1, sill: DEEP, spring: 5.2, tall: 7.4 };
  f.arch(TERRA, [0, w, DEEP, 13], { ...big, depth: 1.6, steps: 16 });
  f.hood(TRIM, { ...big, steps: 18 }, 0.75, 0.28);
  // White field in the upper half of the arch, a gilded beam below it.
  f.pane(paint("#f0e8d8", 0.8), {
    ...big,
    sill: 5.2,
    d: -0.35,
    steps: 18,
  });
  f.block(GOLD, mid - 8, mid + 8, 4.2, 5.4, 0.1, -0.6);
  logo(f, mid, 8.5, 3.9, -0.22);
  const names = mallName(f, mid, 6.35, 10.2, -0.16, at, drop);
  for (const s of [-1, 0, 1]) pane(f, mid + s * 5.6, 16.6, 2, 3.4, true);
  // Under it a lit ceiling, piers and the glass of the lobby.
  lights.wall([-26, -176.4], [-75, -172], DEEP, 5, "#c79d66", "#43392f");
  m.plate({ y: 4.95, p: swell(heart, -0.3) }, paint("#bfa88a", 0.6));
  for (const [x, z] of [
    [-44.5, -188.6],
    [-60.8, -187.2],
    [-36.5, -183],
    [-67.6, -180.2],
  ])
    m.box([x, DEEP, z], [1.3, 5 - DEEP, 1.3], TERRA, TILT);
  f.done();
  for (const [a, b] of [
    [heart[0], heart[1]],
    [heart[2], heart[3]],
  ]) {
    const g = new Front(m, a, b);
    const c = g.long / 2;
    g.flat(TERRA, 0, g.long, 6.2, 13);
    g.flat(TERRA, 0, 1.6, DEEP, 6.2);
    g.flat(TERRA, g.long - 1.6, g.long, DEEP, 6.2);
    g.block(TRIM, 1.6, g.long - 1.6, 4, 5, 0.2, -0.6);
    g.windows(
      facade("#d9c39a", "#2d4a63", {
        pane: 1.8,
        storey: 1.9,
        band: 0.06,
        pier: 0.08,
        depth: 0.1,
      }),
      1.6,
      g.long - 1.6,
      5,
      8.6,
      0.06,
    );
    for (const e of [-1, 1]) {
      pane(g, c + e * 2.8, 10, 1.7, 2.6);
      pane(g, c + e * 2.6, 16.6, 1.8, 3.4, true);
    }
    g.done();
  }
  // Lower pavilions on both sides, each with a wide arch of gilded lattice.
  const sides: [Point[], number][] = [
    [
      [
        [-5.1, -179.2],
        [-5.9, -189.5],
        [-15.4, -198.2],
        [-28.8, -196.6],
        [-31.5, -192],
        [-29, -172],
        [-6, -170.5],
      ],
      2,
    ],
    [
      [
        [-71.2, -190.6],
        [-71.6, -192.1],
        [-87.5, -191],
        [-97.3, -179.2],
        [-95.6, -162.3],
        [-72, -164],
        [-73, -178],
      ],
      1,
    ],
  ];
  for (const [ring, main] of sides) {
    const top = 16.6;
    m.tower(
      [
        { y: DEEP, p: ring },
        { y: top, p: ring },
      ],
      TERRA,
      null,
    );
    cornice(ring, top);
    cornice(ring, 9.8, 0.4);
    const eave = hip(m, ring, top, 3.6, TILES, { out: 0.8, to: 0.42 });
    pyramid(m, eave, top + 3.6, 3.8);
    ring.slice(0, 4).forEach((a, i) => {
      const g = new Front(m, a, ring[i + 1]);
      if (g.long < 7) return;
      const n = i === main ? 3 : 2;
      for (let k = 0; k < n; k++)
        pane(g, (g.long * (k + 0.5)) / n, 11.6, 1.8, 2.6);
      const arch: Arch = {
        mid: g.long / 2,
        half: Math.min(g.long / 2 - 1.2, 5.2),
        sill: DEEP,
        spring: 3.6,
        tall: 5,
        d: 0.05,
        steps: 12,
      };
      g.pane(DARK, arch);
      g.pane(weave("#e0bd77", "#6a4a34", 0.9, 0.3), {
        ...arch,
        sill: 3.4,
        d: 0.1,
      });
      g.hood(TRIM, arch, 0.55, 0.24);
      g.done();
    });
  }
  // Iron lanterns, clipped trees in clay pots and the round sign by the drive.
  m.fine = true;
  const iron = metal("#2b2c2d");
  const lantern = ([x, y, z]: Vec) => {
    m.box([x, y, z], [0.34, 0.55, 0.34], lamp("#ffd79a", 0.9));
    m.box([x, y + 0.55, z], [0.5, 0.12, 0.5], iron);
    m.box([x, y - 0.1, z], [0.42, 0.1, 0.42], iron);
  };
  for (const s of [-1.1, 1.1]) {
    lantern(front.at(s < 0 ? 0.8 : w - 0.8, 3.4, 0.7));
    m.bar(
      [
        front.at(s < 0 ? 0.8 : w - 0.8, 3.2, 0.7),
        front.at(s < 0 ? 0.8 : w - 0.8, 3.2, 0),
      ],
      0.05,
      iron,
      4,
    );
  }
  for (const [x, z] of [
    [-66.5, -206.4],
    [-36.2, -206],
    [-24, -203.4],
  ]) {
    m.bar(
      [
        [x, -0.4, z],
        [x, 4.2, z],
      ],
      0.09,
      iron,
      6,
      0.06,
    );
    for (const [a, b] of [
      [-0.55, 0],
      [0.55, 0],
      [0, 0.3],
    ])
      lantern([x + a, 3.9 + b * 2, z]);
  }
  for (const [x, z] of [
    [-39, -206.6],
    [-37.4, -205.2],
    [-65.2, -203.2],
    [-66.8, -201.2],
  ]) {
    m.add(
      new THREE.CylinderGeometry(0.62, 0.42, 0.9, 10).translate(x, 0.6, z),
      paint("#b5603e"),
    );
    m.add(
      new THREE.SphereGeometry(0.85, 10, 7).translate(x, 1.75, z),
      paint("#5f7a35"),
    );
  }
  const [sx, sz] = [-68.5, -209.5];
  const curb = many([sx, sz], 3.2, 20);
  m.tower(
    [
      { y: -0.6, p: curb },
      { y: 1, p: curb },
      { y: 1.02, p: swell(curb, -0.4) },
    ],
    TERRA,
    paint("#5a7038"),
  );
  const pillar = many([sx, sz], 1.05, 8);
  m.tower(
    [
      { y: 0.6, p: pillar },
      { y: 3.3, p: pillar },
      { y: 3.35, p: swell(pillar, 0.25) },
      { y: 3.6, p: swell(pillar, 0.25) },
    ],
    TERRA,
    TRIM,
  );
  domed(m, [sx, 3.6, sz], 0.95, 0.95, metal("#c7ccce", 0.2), null, {
    sides: 12,
  });
  m.fine = false;
  const [nx, nz] = [sx + 1.9, sz - 2.75];
  const low = name(
    "Mall of the Emirates",
    3.6,
    "#e9e2d2",
    [[[nx - at[0], 0.62 + drop, nz - at[1]], Math.atan2(1.9, -2.75)]],
    { reach: 250 },
  );
  return [...names, low];
}

/** The sandy department store west of the entrance. */
function store(m: Model, lights: Lights, at: Point, drop: number) {
  const low: Point[] = [
    [-92, -160],
    [-95.6, -162.3],
    [-146, -157.5],
    [-145.9, -151.7],
    [-177.7, -148.4],
    [-182, -108],
    [-90, -108],
  ];
  mass(m, low, DEEP, 16.4, SAND, ROOF, { trim: GOLD });
  const high: Point[] = [
    [-99, -154],
    [-141, -150],
    [-171, -141],
    [-172, -98],
    [-95, -98],
  ];
  mass(m, high, 15, 24, paint("#d0c3a4", 0.25), ROOF, { edge: 1 });
  const f = new Front(m, [-95.6, -162.3], [-146, -157.5]);
  f.block(paint("#a9815a", 0.3), 0, f.long, 14, 15.3, 0.4);
  for (let s = 1.2; s < f.long - 1; s += 2.1)
    f.pane(DARK, {
      mid: s,
      half: 0.55,
      sill: 14.2,
      spring: 14.6,
      d: 0.45,
      steps: 4,
    });
  for (let s = 4; s < f.long - 6; s += 9)
    f.block(paint("#cbb487", 0.3), s, s + 6.4, 4.6, 10.8, 0.25);
  const [p, q] = [f.at(8, 0, 0.06), f.at(f.long - 8, 0, 0.06)];
  lights.wall([p[0], p[2]], [q[0], q[2]], DEEP, 4, "#d8b887", "#37322c");
  f.done();
  const g = new Front(m, [-99, -154], [-141, -150]);
  for (let s = 3; s < g.long - 6; s += 9.6)
    g.block(paint("#d7d5c8", 0.3), s, s + 7.6, 17.4, 22.6, 0.2);
  g.done();
  // Gate between the store and the hotel.
  mass(
    m,
    [
      [-185.7, -168.5],
      [-196.9, -164],
      [-221.9, -141.8],
      [-203.3, -112],
      [-180, -108],
      [-177.7, -148.4],
    ],
    DEEP,
    14.6,
    SAND,
    ROOF,
    { trim: GOLD },
  );
  const h = new Front(m, [-185.7, -168.5], [-196.9, -164]);
  h.pane(DARK, { mid: h.long / 2, half: 4, sill: DEEP, spring: 5, d: 0.06 });
  h.hood(
    TRIM,
    { mid: h.long / 2, half: 4, sill: DEEP, spring: 5, d: 0.02 },
    0.6,
  );
  h.done();
  const put = (text: string, w: number, s: number) => {
    const [x, v, z] = f.at(s, 12.6, 0.3);
    return name(text, w, INK, [[[x - at[0], v + drop, z - at[1]], f.turn]], {
      reach: 900,
    });
  };
  return [put("HARVEY NICHOLS", 17, 14), put("هارفي نيكلز", 11, 36)];
}

/** Terracotta arcade and the yellow block at the western street. */
function westSide(m: Model) {
  const f = new Front(m, [-338.2, -2.1], [-269.6, 93.4]);
  const top = 13.4;
  f.flat(TERRA, 0, f.long, DEEP - 1, top);
  f.block(TRIM, 0, f.long, top - 0.7, top, 0.35);
  // Start, end and height of every blind arch; three of them are gates.
  for (const [a, b, open] of [
    [0.6, 12.4, 0],
    [13.6, 21, 0],
    [22.4, 30.6, 1],
    [32.8, 45.2, 0],
    [47.2, 60, 0],
    [62.6, 75.6, 0],
    [78, 86.8, 0],
    [88.4, 97, 1],
    [99.8, 115.6, 0],
  ]) {
    const half = (b - a) / 2 - 0.5;
    const arch: Arch = {
      mid: (a + b) / 2,
      half,
      sill: DEEP,
      spring: 11.4 - half * 0.96,
      tall: half * 0.96,
      d: 0.05,
      steps: 14,
    };
    f.pane(open ? DARK : SAND, arch);
    f.hood(TRIM, arch, 0.6, 0.25);
    if (!open)
      f.block(
        paint("#c9b48d", 0.2),
        (arch.mid as number) - half * 0.55,
        (arch.mid as number) + half * 0.55,
        DEEP,
        3.6,
        0.2,
      );
  }
  f.done();
  const strip: Point[] = [
    [-338.2, -2.1],
    [-269.6, 93.4],
    [-261.9, 87.9],
    [-270, 68],
    [-325, -9.5],
  ];
  m.plate({ y: top, p: strip }, ROOF);
  const end = new Front(m, [-325, -9.5], [-338.2, -2.1]);
  end.flat(TERRA, 0, end.long, DEEP - 1, top);
  end.done();
  for (const [s, w] of [
    [44, 7],
    [55, 5],
    [70, 8],
    [83, 6],
    [95, 5],
  ]) {
    const [x, , z] = f.at(s, 0, -5.6);
    m.box([x, top, z], [2.6, 1.9, w], PLANT, 0.62);
  }
  const ring: Point[] = [
    [-262.4, 88.2],
    [-237, 124],
    [-229, 118.4],
    [-254.5, 82.6],
  ];
  mass(m, ring, DEEP - 1, 23.4, GOLD, ROOF, { trim: GOLD });
  const g = new Front(m, ring[0], ring[1]);
  for (const s of [7.6, 22, 36.4]) {
    const r = 5.4;
    const wheel: Vec[] = Array.from({ length: 24 }, (_, i): Vec => {
      const a = (i / 24) * Math.PI * 2;
      return [s + Math.cos(a) * r, 15 + Math.sin(a) * r, 0.05];
    });
    g.quad(weave("#efe6cf", "#a48a5c", 1.1, 0.35), ...wheel);
    for (let i = 0; i < 24; i++) {
      const [a, b] = [i, i + 1].map((k) => (k / 24) * Math.PI * 2);
      const at = (k: number, q: number, d: number): Vec => [
        s + Math.cos(q) * k,
        15 + Math.sin(q) * k,
        d,
      ];
      g.quad(
        TRIM,
        at(r, a, 0.2),
        at(r + 0.55, a, 0.2),
        at(r + 0.55, b, 0.2),
        at(r, b, 0.2),
      );
    }
  }
  g.block(WHITE, 0, g.long, 5.6, 7.6, 2.4);
  g.flat(DARK, 3, g.long - 3, DEEP, 5.4, 0.06);
  const n = 24;
  for (let i = 0; i < n; i++) {
    const s = ((i + 0.5) * g.long) / n;
    g.quad(TRIM, [s - 0.75, 23.4, 0.3], [s + 0.75, 23.4, 0.3], [s, 24.6, 0.3]);
  }
  g.done();
}

/** Parking and service wing at the eastern street, with the covered bridge. */
function eastSide(m: Model, lights: Lights, at: Point, drop: number) {
  const holes = facade("#ab9678", "#322e29", {
    pane: 3.4,
    storey: 3.7,
    band: 0.55,
    pier: 0.5,
    depth: 0.5,
  });
  const corner: Point[] = [
    [345.1, -166],
    [347.5, -178.9],
    [369.3, -168.3],
    [373.3, -156.3],
    [348.5, -66.5],
    [325.7, -64.6],
    [331, -165],
  ];
  const wall = paint("#ab9678", 0.3);
  mass(m, corner, DEEP, 16.6, wall, GRAVEL, { trim: GOLD });
  const long: [Point, Point][] = [
    [
      [348.5, -66.5],
      [373.3, -156.3],
    ],
    [
      [369.3, -168.3],
      [347.5, -178.9],
    ],
  ];
  for (const [a, b] of long) {
    const f = new Front(m, a, b);
    const room = f.long > 40 ? 16 : 2;
    f.windows(holes, room, f.long - 2, 4.2, 15.3, 0.08);
    f.block(GOLD, 0, f.long, 15.6, 16.6, 0.5);
    f.done();
  }
  const ends: [Point[], number][] = [
    [
      [
        [327.5, -42.7],
        [332.3, -43.1],
        [333.3, -30.3],
        [321, -28.8],
        [318, -42],
      ],
      13.4,
    ],
  ];
  for (const [ring, top] of ends)
    mass(m, ring, DEEP, top, paint("#a68f70", 0.3), GRAVEL);
  // Round corner of the parking floors.
  const [cx, cz] = [306, -30];
  const bow: Point[] = Array.from({ length: 13 }, (_, i): Point => {
    const a = Math.PI * (1 - i / 12);
    return [cx + Math.cos(a) * 17.4, cz + Math.sin(a) * 17];
  });
  for (let i = 1; i < bow.length; i++) {
    const f = new Front(m, bow[i - 1], bow[i]);
    for (const y of [5.2, 9.8, 14.2]) {
      f.flat(CREAM, 0, f.long, y, y + 2, 0);
      f.quad(TAN, [0, y, -4], [f.long, y, -4], [f.long, y, 0], [0, y, 0]);
    }
    f.flat(CREAM, 0, 0.7, DEEP, 16.2, 0.05);
    const [p, q] = [f.at(0, 0, -4), f.at(f.long, 0, -4)];
    lights.wall([p[0], p[2]], [q[0], q[2]], DEEP, 14.2, "#5d6757", "#2e2c29");
    f.done();
  }
  m.plate({ y: 15.2, p: [...bow, [323.4, -44], [288.6, -44]] }, GRAVEL);
  // Covered bridge over the taxi kerb: steel trusses behind cream mesh.
  const b = new Front(m, [332.6, -43.4], [343.6, -66.2]);
  const mesh = weave("#e2d3ad", "#b7a37a", 0.24, 0.5);
  const brown = metal("#7c5c41");
  b.flat(mesh, 0, b.long, 8.1, 12.2, 0);
  b.quad(
    mesh,
    [b.long, 8.1, -4.4],
    [0, 8.1, -4.4],
    [0, 12.2, -4.4],
    [b.long, 12.2, -4.4],
  );
  b.block(brown, 0, b.long, 12.1, 12.55, 0.15, -4.5);
  b.block(brown, 0, b.long, 7.5, 8.2, 0.15, -4.5);
  for (let i = 0; i <= 7; i++)
    b.block(
      WHITE,
      (i * (b.long - 0.2)) / 7,
      (i * (b.long - 0.2)) / 7 + 0.2,
      8.1,
      12.2,
      0.08,
    );
  b.block(paint("#a68f70", 0.3), 10.4, 17.6, DEEP, 7.5, 0.3, -4.2);
  logo(b, 13.2, 9.3, 2.2, 0.2);
  b.done();
  const put = (text: string, w: number, s: number) => {
    const [x, v, z] = b.at(s, 10.1, 0.24);
    return name(text, w, INK, [[[x - at[0], v + drop, z - at[1]], b.turn]], {
      reach: 600,
    });
  };
  return [put("Mall of the Emirates", 7.4, 8), put("مول الإمارات", 5.6, 18)];
}

/** Everything on the roof north of the parking decks. */
function roofs(m: Model) {
  const pale = paint("#cfc2a5", 0.1);
  const top = 20;
  const lift = (x: number, z: number, w: number, d: number, h: number) =>
    mass(m, plot([x, z], w, d, TILT), top - 0.5, h, pale, ROOF, { edge: 0.6 });
  // Raised shops and halls between the mapped streets.
  for (const [x, z, w, d, h] of [
    [86, -124, 128, 28, 24],
    [90, -78.5, 128, 24, 23.4],
    [54, -28, 48, 26, 25],
    [156, -40, 88, 24, 23.6],
    [276, -128, 62, 46, 23.6],
    [290, -80, 52, 34, 24.6],
    [-118, -44, 74, 54, 24.6],
    [-116, 26, 62, 42, 26.6],
    [-150, -94, 66, 16, 22.8],
    [-6, 24, 30, 26, 24.4],
    [204, -138, 30, 26, 24.8],
  ]) {
    lift(x, z, w, d, h);
    // Vents, hatches and pipes, scattered but always the same.
    const place = (a: number, b: number): Point => [
      x + a * Math.cos(TILT) + b * Math.sin(TILT),
      z + b * Math.cos(TILT) - a * Math.sin(TILT),
    ];
    m.fine = true;
    const n = Math.round((w * d) / 170);
    for (let i = 0; i < n; i++) {
      const a = (((i * 0.618 + x * 0.013) % 1) - 0.5) * (w - 6);
      const b = (((i * 0.755 + z * 0.017) % 1) - 0.5) * (d - 5);
      const [px, pz] = place(a, Math.abs(b) > (d - 5) / 2 ? 0 : b);
      const k = i % 3;
      m.box(
        [px, h - 0.6, pz],
        k ? [1.1, 0.9 + k * 0.4, 1.1] : [2.6, 0.7, 1.6],
        k ? PLANT : paint("#8f9698"),
        TILT,
      );
    }
    for (const b of [-0.31, 0.33]) {
      const [px, pz] = place(0, b * d);
      m.box([px, h - 0.45, pz], [w * 0.8, 0.28, 0.3], metal("#9aa1a2"), TILT);
    }
    m.fine = false;
  }
  // Vault of glass over the great oval hall.
  const [vx, vz, half, l, y, rise] = [-38, -71, 23.5, 44, 22.4, 15];
  const c = [Math.cos(TILT), Math.sin(TILT)];
  const vault = (u: number, v: number): Vec => {
    const k = 2 * u - 1;
    const e = Math.sqrt(Math.max(1 - Math.abs(k) ** 5, 0));
    const a = Math.PI * v;
    const px = -Math.cos(a) * half * (0.35 + 0.65 * e);
    const pz = k * l;
    return [
      vx + px * c[0] + pz * c[1],
      y + Math.sin(a) ** 0.85 * rise * e,
      vz + pz * c[0] - px * c[1],
    ];
  };
  const oval: Point[] = [];
  for (let i = 0; i <= 14; i++) {
    const p = vault(i / 14, 0);
    oval.push([p[0], p[2]]);
  }
  for (let i = 14; i >= 0; i--) {
    const p = vault(i / 14, 1);
    oval.push([p[0], p[2]]);
  }
  m.tower(
    [
      { y: top - 1, p: swell(oval, 1) },
      { y: y + 0.6, p: swell(oval, 1) },
    ],
    pale,
    ROOF,
  );
  m.sheet(28, 16, vault, GLASS, [2 * l, half * 3]);
  for (let i = 1; i < 14; i++) {
    m.fine = i % 2 === 0;
    m.bar(
      Array.from({ length: 13 }, (_, k) => {
        const p = vault(i / 14, k / 12);
        return [p[0], p[1] + 0.1, p[2]] as Vec;
      }),
      0.2,
      WHITE,
      3,
    );
  }
  m.fine = false;
  // Two round halls under domes, and the gilded clock tower between them.
  const drum = (x: number, z: number, r: number, h: number, up: number) => {
    const ring = many([x, z], r + 1.2, 24);
    m.solid(ring, top - 1, h, pale, ROOF);
    domed(m, [x, h, z], r, up, GLASS, WHITE, {
      sides: 28,
      ribs: 16,
      wide: 0.17,
    });
    domed(m, [x, h + up - 0.6, z], r * 0.2, r * 0.16, GOLD, null, {
      sides: 12,
    });
  };
  drum(-30, 53, 19.5, 23.6, 12.6);
  drum(224.5, -115.5, 12.5, 23.2, 6.6);
  const [tx, tz] = [-52, 20];
  mass(m, plot([tx, tz], 7.4, 7.4, TILT), top, 34.4, CREAM, ROOF, {
    edge: 0.4,
  });
  for (let i = 0; i < 4; i++) {
    const p = plot([tx, tz], 7.4, 7.4, TILT);
    const f = new Front(m, p[(i + 1) % 4], p[i]);
    const s = f.long / 2;
    f.quad(
      paint("#8c7a5c"),
      ...Array.from({ length: 14 }, (_, k): Vec => {
        const a = (k / 14) * Math.PI * 2;
        return [s + Math.cos(a) * 1.7, 30.6 + Math.sin(a) * 1.7, 0.08];
      }),
    );
    f.pane(DARK, { mid: s, half: 1.5, sill: 22, spring: 25.6, d: 0.08 });
    f.done();
  }
  m.solid(many([tx, tz], 2.8, 12), 34, 36.4, CREAM, ROOF);
  domed(m, [tx, 36.4, tz], 2.9, 3, paint("#d8a937", 0.6), null, { sides: 16 });
  // Low glass ridges over the two long shopping streets.
  for (const [x, z, w] of [
    [102, -100.5, 190],
    [102, -61.5, 188],
    [92, -32, 5],
  ]) {
    const [a, b, r] = [w / 2, 4.2, 3.2];
    m.at(x, 23.4, z, TILT, () => {
      m.box([0, -3.6, 0], [w, 3.8, 2 * b + 1], pale);
      m.sheet(
        1,
        8,
        (u, v) => [
          -a + 2 * a * u,
          Math.sin(v * Math.PI) * r + 0.2,
          Math.cos(v * Math.PI) * b,
        ],
        GLASS,
        [w, 13],
      );
      for (const e of [-1, 1]) m.box([e * a, 0, 0], [0.4, 2.2, 2 * b], pale);
    });
  }
  // Chillers, air handlers and ducts.
  const spots: [number, number, number, number, number, number][] = [
    [40, -124, 12, 5, 24, 2.6],
    [70, -127, 9, 5, 24, 2.2],
    [104, -130, 14, 6, 24, 2.8],
    [130, -128, 8, 5, 24, 2.2],
    [64, -77, 10, 5, 23.4, 2.4],
    [118, -82, 12, 5, 23.4, 2.6],
    [50, -28, 8, 5, 25, 2.2],
    [150, -40, 14, 6, 23.6, 2.6],
    [180, -42, 9, 5, 23.6, 2.4],
    [268, -132, 14, 6, 23.6, 2.8],
    [292, -120, 9, 6, 23.6, 2.4],
    [288, -82, 12, 6, 24.6, 2.6],
    [-130, -48, 12, 6, 24.6, 2.8],
    [-102, -40, 9, 5, 24.6, 2.2],
    [-126, 24, 10, 6, 26.6, 2.4],
    [-104, 34, 8, 5, 26.6, 2.2],
    [140, -180, 9, 6, 34, 2.4],
    [134, -160, 8, 5, 34, 2.2],
    [92, -180, 14, 6, 28, 2.6],
    [98, -160, 9, 5, 28, 2.4],
    [200, -190, 14, 6, 26, 2.8],
    [196, -172, 9, 5, 26, 2.2],
    [162, -190, 8, 6, 26.7, 2.4],
    [60, -165, 8, 6, 27.6, 2.4],
    [-130, -126, 14, 6, 24, 2.4],
    [-112, -122, 8, 5, 24, 2.2],
    [356, -120, 7, 12, 16.6, 2.4],
    [352, -146, 7, 9, 16.6, 2.4],
  ];
  const grille = metal("#80878a");
  for (const [x, z, w, d, y0, h] of spots) {
    m.box([x, y0 - 0.8, z], [w, h, d], PLANT, TILT);
    m.fine = true;
    const n = Math.max(Math.round(w / 2.4), 2);
    for (let i = 0; i < n; i++)
      m.add(
        new THREE.CylinderGeometry(0.85, 0.85, 0.3, 10).translate(
          x + (i - (n - 1) / 2) * 2.3 * Math.cos(TILT),
          y0 + h - 0.68,
          z - (i - (n - 1) / 2) * 2.3 * Math.sin(TILT),
        ),
        grille,
      );
    m.box(
      [x, y0 - 0.8, z + d / 2 + 2],
      [w * 1.6, 0.7, 0.9],
      metal("#b9bdbd"),
      TILT,
    );
    m.fine = false;
  }
}

const NORTH_AT: Point = [60, -190];
const WEST_AT: Point = [-285, 60];
const EAST_AT: Point = [340, -70];
export const NORTH = [
  part(
    "Mall of the Emirates, basin side",
    NORTH_AT,
    3.7,
    700,
    (m, lights, drop) => {
      boxes(m);
      const signs = [
        ...basinSide(m, lights, NORTH_AT, drop),
        ...entrance(m, lights, NORTH_AT, drop),
        ...store(m, lights, NORTH_AT, drop),
      ];
      roofs(m);
      return signs;
    },
  ),
  part(
    "Mall of the Emirates, arcade under Ski Dubai",
    WEST_AT,
    3.7,
    600,
    (m) => {
      westSide(m);
      return undefined;
    },
  ),
  part(
    "Mall of the Emirates, eastern wing",
    EAST_AT,
    3.2,
    600,
    (m, lights, drop) => eastSide(m, lights, EAST_AT, drop),
  ),
];
