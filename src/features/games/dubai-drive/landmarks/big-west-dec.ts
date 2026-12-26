// Dubai Exhibition Centre in Expo City as enlarged in January 2026: a kilometre
// of halls under grey sheet roofs, the white portal on the plaza between them,
// the tents of the event pavilions along Exhibition Boulevard, the Connect
// Conference Centre under its stacked grids and the mall behind the metro.
// After the aerial picture of the operator (November 2025) and photographs of
// 2021 and 2025. Plan metres run along the halls to the north-east (x) and
// towards the plaza of the dome (z).

import {
  DARK,
  DEEP,
  entrance,
  Front,
  hall,
  type Land,
  machines,
  mast,
  PALE_ROOF,
  type Place,
  place,
  quad,
  type Rise,
  rect,
  STEEL,
  shopGlass,
  WHITE,
  words,
} from "./big-west-kit";
import { fabric, facade, metal, paint, panels, type Vec, weave } from "./coat";
import { sloped } from "./emirates-mall-kit";
import type { Point } from "./kit";
import type { Street } from "./street-core";

/** Sheet metal with seams across the hall. */
const SEAMS = panels("#a3abb1", 1.7, 40, 0, 0.05);
const BRONZE = panels("#8d7f70", 3.2, 4.2, 0, 0.16);
const STONE = panels("#b3a591", 2.8, 1.4, 0, 0.2);
const EDGE = metal("#5d6367", 0.02);
const PLASTER = paint("#ecebe6", 0.4);
const LOBBY = facade("#c9ccca", "#2f4a50", {
  pane: 3.2,
  storey: 4.55,
  band: 0.05,
  pier: 0.05,
  depth: 0.05,
});
const TENT = fabric("#f1f1ee", 0.35);
const GRID = weave("#eeeeea", "#9ba0a2", 2.6, 0.15);
const NIGHT = paint("#3b3532", 0.05);
const DUNE = paint("#bda988", 0.03);

// biome-ignore format: corners of the mapped outlines
const HALLS: { ring: Point[]; top: number }[] = [
  { ring: [[229.6,-54.6],[650.6,-51.2],[653.9,41.9],[334.4,37.9],[334,28],[229.6,28]], top: 16.4 },
  { ring: [[85.4,-94.9],[107.9,-95],[107.8,-103.4],[132.8,-103.5],[132.8,-95.4],[166.8,-95.6],[167.1,-106.6],[193.5,-106.6],[193.2,-95.7],[229.9,-95.7],[229.6,28],[85.7,28]], top: 19.6 },
  { ring: [[-23,-93.3],[-23.1,28],[-263,28],[-263.1,-94.5],[-227.6,-94.4],[-227.7,-106.9],[-202.5,-106.7],[-202.6,-95],[-180.2,-94.9],[-180.2,-107.4],[-154.4,-107.3],[-154.5,-94.2],[-131.2,-94.1],[-131.2,-106.7],[-106.9,-106.6],[-106.9,-94.3],[-72.2,-94.2],[-72.3,-103.8],[-46.5,-103.6],[-46.5,-93.4]], top: 19.6 },
  { ring: [[-263,28.6],[-531.7,28.2],[-528.8,-98.4],[-263.1,-94.6]], top: 16.4 },
];

function halls(m: Street, land: Land) {
  for (const { ring, top } of HALLS) {
    m.tower(
      [
        { y: DEEP - 6, p: ring },
        { y: top, p: ring },
      ],
      BRONZE,
      null,
    );
    m.tower(
      [
        { y: top - 0.9, p: ring },
        { y: top + 0.03, p: ring },
      ],
      EDGE,
      null,
    );
    m.plate({ y: top - 0.5, p: ring }, SEAMS);
  }
  // Two lines of cooling units, each a long box with a slanted hood.
  const units = (x0: number, x1: number, rows: number[], y: number) => {
    const n = Math.round((x1 - x0) / 30);
    for (let i = 0; i < n; i++)
      rows.forEach((z, k) => {
        const x = x0 + (i + 0.5 + (k % 2) * 0.35) * ((x1 - x0) / n);
        m.box([x, y, z], [4.6, 2, 3], WHITE);
        m.box([x + 4.4, y, z], [4.4, 1.2, 2.2], DARK);
        m.box([x + 4.6, y + 1.2, z], [4, 0.6, 2.4], WHITE);
      });
  };
  units(240, 640, [-26, 10], 15.9);
  units(92, 226, [-78, -48, -18, 12], 19.1);
  units(-258, -30, [-78, -48, -18, 12], 19.1);
  units(-520, -272, [-66, -30, 6], 15.9);
  machines(m, [90, 14, 224, 26], 19.1, 5, 0.5, 3);
  machines(m, [-258, 14, -30, 26], 19.1, 7, 0.5, 3);
  // Rows of doors and dark plinths along both sides.
  const side = (a: Point, b: Point, step: number) => {
    const f = new Front(m, a, b);
    const n = Math.round(f.long / step);
    const w = f.long / n;
    for (let i = 0; i < n; i++) {
      const s = i * w;
      const p = f.at(s + w / 2, 0, 3);
      const y = land.y(p[0], p[2]);
      f.flat(NIGHT, s, s + w, y - 3, y + 1.3, 0.05);
      f.block(EDGE, s + w / 2 - 4, s + w / 2 + 4, y - 2, y + 4.8, 0.3);
      f.windows(
        shopGlass(),
        s + w / 2 - 3.6,
        s + w / 2 + 3.6,
        y - 2,
        y + 4.4,
        0.33,
      );
    }
    f.done();
  };
  side([334.4, 37.9], [653.9, 41.9], 40);
  side([-531.7, 28.2], [-263, 28.6], 40);
  side([650.6, -51.2], [229.6, -54.6], 32);
  side([-263.1, -94.6], [-528.8, -98.4], 32);
  // Loading house and the emblem at the northern end.
  const end = new Front(m, [653.9, 41.9], [650.6, -51.2]);
  end.block(BRONZE, 10, 34, DEEP - 6, 8.4, 14);
  end.block(BRONZE, 46, 72, DEEP - 6, 8.4, 14);
  end.done();
  const look = { color: "#f3f3f0", light: "front" } as const;
  const name = new Front(m, [334.4, 37.9], [653.9, 41.9]);
  name.block(STONE, name.long - 19, name.long - 0.3, 3, 15.2, 0.35);
  words(
    m,
    name,
    "DEC",
    name.long - 9.6,
    9.6,
    { ...look, high: 3, bold: 0.08, space: 0.1 },
    0.42,
  );
  words(
    m,
    name,
    "DUBAI EXHIBITION CENTRE",
    name.long - 9.6,
    7.4,
    { ...look, high: 0.75 },
    0.42,
  );
  words(
    m,
    name,
    "مركز دبي للمعارض",
    name.long - 9.6,
    5.6,
    { ...look, high: 1 },
    0.42,
  );
  name.done();
}

/** Glass fronts of the lobbies under a roof that leans out over the plaza. */
function lobbies(m: Street, land: Land) {
  for (const [x0, x1] of [
    [96, 218],
    [-256, -32],
  ] as Point[]) {
    const glass: Point[] = [
      [x0 + 5, 28],
      [x1 - 5, 28],
      [x1 - 5, 66],
      [x0 + 5, 66],
    ];
    m.tower(
      [
        { y: DEEP - 3, p: glass },
        { y: 13.4, p: glass },
      ],
      LOBBY,
      null,
    );
    const [low, high] = [
      rect(x0 + 1, 27, x1 - 1, 68),
      rect(x0 - 2, 27, x1 + 2, 72),
    ];
    m.tower(
      [
        { y: 13, p: low },
        { y: 15.6, p: high },
        { y: 17.4, p: high },
      ],
      PLASTER,
      null,
    );
    m.plate({ y: 13.02, p: low }, PLASTER);
    m.plate({ y: 17.2, p: high }, SEAMS);
    const f = new Front(m, [x0 + 5, 66], [x1 - 5, 66]);
    const y = land.y((x0 + x1) / 2, 72);
    for (const k of [0.2, 0.5, 0.8]) {
      entrance(f, f.long * k - 6, f.long * k + 6, y, 3.6, { d: 0.1 });
      f.block(PLASTER, f.long * k - 8, f.long * k + 8, y + 3.9, y + 4.7, 4);
    }
    // White piers lean against the roof.
    for (let s = 14; s < f.long; s += 22)
      m.bar([f.at(s, y - 1, 2), f.at(s, 13.4, 6)], 0.5, PLASTER, 5);
    f.done();
    // Stone wall with the name beside the portal.
    const near = x0 > 0;
    const w = near
      ? new Front(m, [x0 + 4, 24], [x0 + 4, 66])
      : new Front(m, [x1 - 4, 66], [x1 - 4, 24]);
    w.block(STONE, 0, w.long, DEEP - 3, 15, 0.6);
    const ink = { color: "#33383c", light: "back" } as const;
    words(m, w, "DEC", w.long / 2, 8.6, { ...ink, high: 2.4, bold: 0.08 }, 0.7);
    words(
      m,
      w,
      "مركز دبي للمعارض",
      w.long / 2,
      6.6,
      { ...ink, high: 0.9 },
      0.7,
    );
    words(
      m,
      w,
      "DUBAI EXHIBITION CENTRE",
      w.long / 2,
      5.2,
      { ...ink, high: 0.7 },
      0.7,
    );
    words(
      m,
      w,
      near ? "North Halls" : "South Halls",
      w.long / 2,
      4,
      { ...ink, high: 0.55 },
      0.7,
    );
    w.done();
  }
}

/** The portal: one white beam over the plaza with stairs in its slanted legs. */
function portal(m: Street, land: Land) {
  const [x0, x1, z0, z1] = [-26, 90, 60, 86];
  const [low, top] = [14.2, 20.4];
  const profile: Point[] = [
    [x0 - 46, 1.2],
    [x0 - 38, 1.2],
    [x0 + 2, low],
    [x1 - 2, low],
    [x1 + 38, 1.2],
    [x1 + 46, 1.2],
    [x1 + 40, 6.4],
    [x1 + 4, top],
    [x0 - 4, top],
    [x0 - 40, 6.4],
  ];
  const n = profile.length;
  // Its front leans out a little; both faces are cut into five plates.
  for (const [z, s] of [
    [z1, 1],
    [z0 + 12, -1],
  ] as Point[]) {
    const p = (i: number): Vec => [
      profile[i][0],
      profile[i][1],
      z + (s * (profile[i][1] - 8)) / 9,
    ];
    for (const [a, b, c, d] of [
      [0, 1, 8, 9],
      [9, 8, 8, 9],
      [1, 2, 7, 8],
      [2, 3, 7, 8],
      [3, 4, 6, 7],
      [4, 5, 6, 6],
    ])
      if (new Set([a, b, c, d]).size > 2)
        quad(m, [p(a), p(b), p(c), p(d)], PLASTER);
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = [profile[i], profile[(i + 1) % n]];
    quad(
      m,
      [
        [a[0], a[1], z1 + (a[1] - 8) / 9],
        [b[0], b[1], z1 + (b[1] - 8) / 9],
        [b[0], b[1], z0 + 12 - (b[1] - 8) / 9],
        [a[0], a[1], z0 + 12 - (a[1] - 8) / 9],
      ],
      i === n - 3 ? SEAMS : PLASTER,
    );
  }
  // Four white trees of steel carry it.
  for (const x of [2, 22, 42, 62]) {
    const y = land.y(x, 79);
    m.box([x, y - 1, 79], [1.8, 9, 1.8], PLASTER);
    for (const s of [-1, 1])
      m.bar(
        [
          [x, y + 7.6, 79],
          [x + s * 5.4, low + 0.2, 79],
        ],
        0.8,
        PLASTER,
        5,
      );
  }
  const f = new Front(m, [x0, z1 + 1.1], [x1, z1 + 1.1]);
  const ink = { color: "#2b3034", light: "back" } as const;
  words(
    m,
    f,
    "DEC",
    f.long / 2,
    16.2,
    { ...ink, high: 2.7, bold: 0.08, space: 0.1 },
    0.25,
  );
  words(
    m,
    f,
    "DUBAI EXHIBITION CENTRE",
    f.long / 2 - 27,
    16.6,
    { ...ink, high: 1.5 },
    0.25,
  );
  words(
    m,
    f,
    "مركز دبي للمعارض",
    f.long / 2 + 25,
    16.6,
    { ...ink, high: 1.9 },
    0.25,
  );
  f.done();
  hall(m, rect(x0 + 2, 28.4, x1 - 2, 73), 18, PLASTER, {
    foot: 14.6,
    roof: PALE_ROOF,
  });
  // Net of coloured discs over the court behind it, on a white frame.
  const court = rect(-9.5, -33, 75, 28);
  const tones = ["#c9cfe6", "#b7a9d8", "#8fa4d6", "#d9c3d8"];
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const [a, b] = [-9 + i * 14, -32.5 + j * 15];
      m.plate(
        {
          y: 14 + 0.05 * ((i + j) % 2),
          p: rect(a + 0.3, b + 0.3, a + 13.7, b + 14.7),
        },
        weave(tones[(i * 3 + j) % 4], "#eef0f4", 1.6, 0.5),
      );
    }
  m.tower(
    [
      { y: 13.4, p: court },
      { y: 14.7, p: court },
    ],
    STEEL,
    null,
  );
  for (const [x, z] of court) m.box([x, DEEP, z], [1.1, 18.6, 1.1], PLASTER);
}

/** White tents in rows of points along the boulevard, bent with the road. */
function tents(m: Street, land: Land) {
  const cell = 15;
  const field = (o: Point, turn: number, long: number, wide: number) => {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const at = (p: number, q: number): Point => [
      o[0] + p * c - q * s,
      o[1] + p * s + q * c,
    ];
    const y = land.y(...at((long * cell) / 2, 30)) - 0.2;
    const ring = [
      at(0, 0),
      at(long * cell, 0),
      at(long * cell, wide * cell),
      at(0, wide * cell),
    ];
    m.tower(
      [
        { y: y - 2, p: ring },
        { y: y + 6.2, p: ring },
      ],
      TENT,
      null,
    );
    for (let i = 0; i < long; i++)
      for (let j = 0; j < wide; j++) {
        const p = [
          at(i * cell, j * cell),
          at((i + 1) * cell, j * cell),
          at((i + 1) * cell, (j + 1) * cell),
          at(i * cell, (j + 1) * cell),
        ];
        const mid = at((i + 0.5) * cell, (j + 0.5) * cell);
        const half = p.map(
          ([a, b]): Point => [
            mid[0] + (a - mid[0]) * 0.34,
            mid[1] + (b - mid[1]) * 0.34,
          ],
        );
        const tip = p.map(
          ([a, b]): Point => [
            mid[0] + (a - mid[0]) * 0.02,
            mid[1] + (b - mid[1]) * 0.02,
          ],
        );
        sloped(m, p, y + 6.2, half, y + 7.7, TENT);
        sloped(m, half, y + 7.7, tip, y + 11, TENT);
      }
    const f = new Front(m, ring[0], ring[1]);
    const g = f.at(4, 0, 4);
    const road =
      Math.hypot(g[0] - o[0], g[2] - o[1]) > 0 && g[2] < o[1] + 30
        ? f
        : new Front(m, ring[1], ring[0]);
    for (let q = 9; q < road.long; q += cell * 2)
      road.block(DARK, q, q + 2.4, y - 1, y + 2.6, 0.08);
    road.done();
  };
  field([252, 106], 0, 14, 4);
  field([463, 106.5], 0.2, 11, 4);
}

/** Grids of white steel stacked over dark halls. */
function conference(m: Street, land: Land) {
  m.at(545, land.y(545, 285), 285, 0.293, () => {
    // biome-ignore format: middle, size and height of each grid
    const grids: [number, number, number, number, number][] = [
      [-26, 26, 60, 44, 15.2], [-10, -4, 24, 104, 19], [-36, -14, 34, 30, 13.4], [22, -10, 46, 40, 14.4],
      [8, -36, 38, 30, 16.4], [40, -36, 52, 24, 12.6], [24, 22, 30, 26, 12.8],
    ];
    for (const [x, z, w, d, y] of grids) {
      const p = rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2);
      m.plate({ y: y + 0.6, p }, GRID);
      m.tower(
        [
          { y, p },
          { y: y + 0.62, p },
        ],
        WHITE,
        null,
      );
      m.plate({ y: y + 0.01, p }, PALE_ROOF);
      const inner = rect(
        x - w / 2 + 5,
        z - d / 2 + 5,
        x + w / 2 - 5,
        z + d / 2 - 5,
      );
      m.tower(
        [
          { y: -4, p: inner },
          { y, p: inner },
        ],
        (x + z) % 4 ? NIGHT : shopGlass("#3b3532", "#22282b", 3),
        null,
      );
      for (const [a, b] of p)
        m.box(
          [a - Math.sign(a - x) * 1.4, -3, b - Math.sign(b - z) * 1.4],
          [0.5, y + 3, 0.5],
          WHITE,
        );
    }
  });
}

const RIBS = facade("#cbbda4", "#b3a48a", {
  pane: 5.2,
  storey: 7,
  band: 0.06,
  pier: 0.1,
  depth: 0.3,
});
const SLATS = facade("#8d7a66", "#5c4d41", {
  pane: 1.4,
  storey: 30,
  band: 0,
  pier: 0.5,
  depth: 0.3,
});

/** The mall in its long curve: built, but not open yet, so without names. */
function expoMall(m: Street) {
  // biome-ignore format: corners of the mapped outline
  const parts: { ring: Point[]; top: number; look: typeof RIBS }[] = [
    { ring: [[9.5,-226.2],[85.8,-225.6],[85.5,-216.9],[146.1,-216.6],[157.6,-245.8],[167.6,-288.4],[151.4,-293.1],[106,-309.4],[79.4,-265.7],[12.7,-266.5]], top: 20, look: RIBS },
    { ring: [[106,-309.4],[151.4,-293.1],[162.7,-329.1],[179.9,-359.8],[187,-366.7],[193,-410.9],[125,-409.2],[116.7,-386.3],[97.9,-312.4]], top: 17, look: SLATS },
    { ring: [[125,-409.2],[193,-410.9],[180,-411.3],[179.1,-452.1],[189.1,-452.3],[188.2,-478.2],[177.9,-477.7],[176.4,-515.3],[123.5,-516.3]], top: 15.4, look: SLATS },
    { ring: [[110.5,-513.2],[123.5,-516.3],[187.8,-517.8],[180.4,-549.5],[185.6,-559.6],[170.1,-621.7],[93.7,-603.1],[104.7,-561.5]], top: 17.6, look: RIBS },
  ];
  for (const { ring, top, look } of parts) {
    m.tower(
      [
        { y: DEEP - 3, p: ring },
        { y: top, p: ring },
      ],
      look,
      null,
    );
    m.tower(
      [
        { y: top - 1.2, p: ring },
        { y: top + 0.03, p: ring },
      ],
      paint("#c3b59b", 0.1),
      null,
    );
    m.plate({ y: top - 0.8, p: ring }, PALE_ROOF);
  }
  hall(
    m,
    [
      [40, -258],
      [140, -258],
      [132, -226],
      [40, -226],
    ],
    22.4,
    paint("#d5ccba"),
    { foot: 19, roof: PALE_ROOF },
  );
  // White barrel roofs over the stores in the middle and at the far end.
  const barrel = (
    a: Point,
    b: Point,
    wide: number,
    y: number,
    rise: number,
  ) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    m.sheet(
      8,
      2,
      (p, q): Vec => {
        const t = Math.PI * p;
        const d = -Math.cos(t) * (wide / 2);
        return [
          a[0] + u * l * q - v * d,
          y + Math.sin(t) * rise,
          a[1] + v * l * q + u * d,
        ];
      },
      WHITE,
    );
  };
  barrel([132, -604], [146, -528], 58, 17.4, 5);
  barrel([152, -500], [152, -424], 40, 15.2, 4.4);
  barrel([152, -396], [138, -320], 40, 16.8, 4.4);
  machines(m, [44, -254, 130, -230], 21.4, 61, 0.5);
}

/**
 * Slopes of sand and dry grass between the lane along the halls and Exhibition
 * Boulevard: x and both feet, first the one at the lane, at either end.
 */
const BANKS: [Vec, Vec][] = [
  [
    [304, 61, 76],
    [428, 61, 76],
  ],
  [
    [438, 61, 76],
    [485, 61, 76],
  ],
  [
    [496, 59, 77.5],
    [552, 71, 89.5],
  ],
  [
    [572, 76, 94],
    [597, 76, 99.5],
  ],
];
function slopes(m: Street, land: Land) {
  const foot = (x: number, z: number): Vec => [x, land.y(x, z) - 0.1, z];
  const crest = ([x, back, front]: Vec): Vec => {
    const z = back + (front - back) * 0.25;
    return [x, land.y(x, z) + 1.3, z];
  };
  for (const [a, b] of BANKS) {
    const [p, q] = [crest(a), crest(b)];
    const [near, far] = [foot(a[0], a[2]), foot(b[0], b[2])];
    const [from, to] = [foot(a[0], a[1]), foot(b[0], b[1])];
    quad(m, [near, far, q, p], DUNE);
    quad(m, [to, from, p, q], DUNE);
    quad(m, [from, near, p, p], DUNE);
    quad(m, [far, to, q, q], DUNE);
  }
}

// biome-ignore format: a table of heights
const DEC_RISE: Rise = { from: [-13250, 25300], rows: [
[-11.9,-12,-11.8,-11.6,-11.4,-10.9,-10.3,-9.7,-9.4,-9.2,-9,-8.7,-8.6,-8.4,-8.4,-8.4,-8.4,-8.3,-8.1,-8,-7.9,-7.8],
[-11.5,-11.4,-11.2,-10.9,-10.5,-10.1,-9.7,-9.3,-8.9,-8.6,-8.3,-8,-7.9,-7.8,-7.7,-7.7,-7.7,-7.8,-7.8,-7.7,-7.5,-7.4],
[-11,-10.8,-10.5,-10.2,-9.9,-9.5,-9.1,-8.7,-8.3,-7.9,-7.6,-7.4,-7.2,-7.1,-7.1,-7.1,-7.1,-7.1,-7.2,-7.2,-7.2,-7],
[-10.5,-10.2,-10,-9.6,-9.3,-8.9,-8.4,-8,-7.6,-7.3,-7,-6.8,-6.6,-6.5,-6.5,-6.5,-6.5,-6.5,-6.6,-6.6,-6.6,-6.5],
[-9.9,-9.7,-9.4,-9,-8.6,-8.2,-7.8,-7.4,-7,-6.6,-6.4,-6.2,-6,-5.9,-5.9,-5.9,-5.9,-6,-6,-6,-6,-5.9],
[-9.3,-9,-8.7,-8.3,-8,-7.5,-7.1,-6.7,-6.4,-6,-5.8,-5.6,-5.5,-5.4,-5.4,-5.4,-5.4,-5.4,-5.5,-5.5,-5.4,-5.4],
[-8.7,-8.4,-8,-7.7,-7.3,-6.9,-6.5,-6.1,-5.7,-5.4,-5.2,-5,-4.9,-4.9,-4.9,-4.9,-4.9,-4.9,-5,-5,-4.9,-4.8],
[-8,-7.7,-7.3,-7,-6.6,-6.2,-5.8,-5.4,-5.1,-4.8,-4.6,-4.5,-4.4,-4.4,-4.4,-4.4,-4.4,-4.5,-4.5,-4.5,-4.4,-4.4],
[-7.3,-7,-6.6,-6.2,-5.8,-5.5,-5.1,-4.8,-4.5,-4.2,-4.1,-3.9,-3.9,-3.8,-3.9,-3.9,-3.9,-4,-4,-4,-4,-3.9],
[-6.5,-6.2,-5.9,-5.5,-5.1,-4.7,-4.4,-4.1,-3.8,-3.6,-3.4,-3.3,-3.3,-3.3,-3.3,-3.4,-3.5,-3.5,-3.6,-3.6,-3.6,-3.5],
[-5.8,-5.4,-5.1,-4.7,-4.3,-4,-3.6,-3.3,-3.1,-2.9,-2.8,-2.7,-2.7,-2.7,-2.8,-2.9,-3,-3,-3.1,-3.2,-3.2,-3.2],
[-5,-4.6,-4.3,-3.9,-3.5,-3.2,-2.9,-2.6,-2.4,-2.2,-2.1,-2,-2,-2.1,-2.2,-2.3,-2.4,-2.5,-2.6,-2.7,-2.8,-2.8],
[-4.2,-3.8,-3.4,-3.1,-2.7,-2.4,-2,-1.8,-1.6,-1.4,-1.3,-1.3,-1.3,-1.4,-1.5,-1.7,-1.8,-2,-2.2,-2.3,-2.4,-2.4],
[-3.4,-3,-2.6,-2.2,-1.9,-1.5,-1.2,-1,-0.8,-0.6,-0.5,-0.5,-0.6,-0.7,-0.8,-1,-1.2,-1.4,-1.6,-1.8,-1.9,-2],
[-2.5,-2.2,-1.8,-1.4,-1,-0.7,-0.4,-0.1,0.1,0.2,0.3,0.3,0.2,0.1,-0.1,-0.3,-0.6,-0.8,-1.1,-1.3,-1.5,-1.6],
[-1.7,-1.3,-0.9,-0.5,-0.2,0.2,0.5,0.7,0.9,1,1.1,1.1,1,0.8,0.6,0.4,0.1,-0.2,-0.5,-0.8,-1,-1.1],
[-1,-0.5,-0.1,0.3,0.7,1,1.3,1.6,1.8,1.9,1.9,1.9,1.8,1.6,1.4,1.1,0.8,0.4,0.1,-0.2,-0.4,-0.6],
[-0.2,0.2,0.6,1.1,1.4,1.8,2.1,2.3,2.5,2.7,2.7,2.7,2.6,2.4,2.1,1.8,1.4,1.1,0.7,0.4,0.1,-0.1],
[0.5,0.9,1.4,1.8,2.2,2.5,2.8,3.1,3.3,3.4,3.4,3.4,3.3,3.1,2.8,2.5,2.1,1.7,1.3,0.9,0.6,0.4],
[1.1,1.6,2,2.4,2.8,3.2,3.5,3.7,3.9,4,4,4,3.9,3.7,3.4,3.1,2.7,2.3,1.9,1.5,1.2,0.9],
[1.7,2.1,2.6,3,3.4,3.7,4,4.3,4.4,4.5,4.6,4.5,4.4,4.2,3.9,3.6,3.2,2.8,2.4,2,1.7,1.4],
[2.2,2.7,3.1,3.5,3.9,4.2,4.5,4.7,4.9,5,5,4.9,4.8,4.6,4.4,4,3.7,3.3,2.9,2.5,2.1,1.8],
[2.7,3.1,3.5,3.9,4.2,4.5,4.8,5,5.2,5.3,5.3,5.2,5.1,4.9,4.7,4.4,4,3.6,3.3,2.9,2.5,2.2],
[3.1,3.4,3.8,4.2,4.5,4.8,5.1,5.3,5.4,5.5,5.5,5.4,5.3,5.2,4.9,4.6,4.3,3.9,3.6,3.2,2.9,2.6],
[3.4,3.7,4.1,4.4,4.7,5,5.2,5.4,5.5,5.6,5.6,5.5,5.4,5.3,5.1,4.8,4.5,4.2,3.8,3.5,3.2,2.9],
] };

export const exhibition: Place[] = [
  place(
    "Dubai Exhibition Centre",
    [-12830, 25990],
    31,
    DEC_RISE,
    420,
    (m, land) => {
      halls(m, land);
      lobbies(m, land);
      portal(m, land);
      tents(m, land);
      slopes(m, land);
      for (let x = 270; x < 640; x += 46)
        mast(m, [x, land.y(x, 92), 92], 10, 0, 2);
    },
  ),
  place(
    "Connect Conference Centre",
    [-12830, 25990],
    31,
    DEC_RISE,
    420,
    conference,
  ),
  place("Expo City Mall", [-12830, 25990], 31, DEC_RISE, 420, expoMall),
];
