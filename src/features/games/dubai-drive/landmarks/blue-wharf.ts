// The shopping lane of Bluewaters Island below its lattice funnels, building by
// building, after two walks through it at dusk and by night and a flight past
// it. Outlines are mapped; heights are read off people and storeys. What faces
// the street behind the lane was not seen and is plain.
import {
  black,
  bronze,
  CORTEN,
  CREAM,
  corten,
  type Front,
  GOLDEN,
  LANE,
  LIFT,
  line,
  lit,
  Site,
  soot,
  TRAVERTINE,
  timber,
  UPPER,
  upstairs,
  WHARF,
  WHITE,
} from "./blue-kit";
import { diamonds, pierced, planks, shop, washed } from "./blue-skin";
import {
  chrome,
  type Finish,
  fabric,
  lamp,
  leaf,
  louvres,
  oval,
  paint,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { boards, clipped, ribs } from "./marina-walk-skin";

const T = LANE;
const concrete = paint("#a8a39a", 0.2);
const slab = planks("#aaa29a", "#7b7571", 1.2, 0.3, {
  turn: 1.41,
  spill: 0.17,
});
const dark = planks("#4a484a", "#37363a", 0.3, 0.15, { spill: 0.25 });
const deck = boards("#6a4d3c", 0.16, "#3a2b22");
const slats = louvres("#26282b", 3, 0.2);
const violet = lamp("#5a3bff", 0.8);

/** Ground of the lane and the terraces, one level above the sea walk. */
const GROUND: Point[] = [
  [-1499, 107],
  [-1490.8, 33],
  [-1486.9, 0],
  [-1483.2, -33],
  [-1479, -68.6],
  [-1484, -77],
  [-1494, -88],
  [-1507.5, -98],
  [-1513, -128],
  [-1521, -146.6],
  [-1533.4, -139],
  [-1545.3, -134.2],
  [-1555.6, -131.4],
  [-1552.5, -104],
  [-1577, -104],
  [-1588, -60],
  [-1586, -20],
  [-1588, 14],
  [-1579, 30],
  [-1570, 60],
  [-1562, 80],
  [-1562, 107],
];

function ground(s: Site) {
  const { m } = s;
  m.solid(s.ring(GROUND), -1 - LIFT, T, concrete, slab);
  // Broad steps come up from the street beside the first shops.
  s.steps([-1589.5, 27.4], Math.PI / 2 + 0.16, 5, [0.1 - LIFT, T], 7, concrete);
  // Ground below the deck where the footbridge arrives.
  m.solid(
    s.ring([
      [-1514, 103],
      [-1522, 187],
      [-1536, 190],
      [-1553, 178],
      [-1562, 118],
      [-1562, 103],
    ]),
    -1 - LIFT,
    0.03,
    concrete,
    slab,
  );
  // Down to the square around the wheel.
  const at = (u: number, v: number): Vec => {
    const [x0, x1] = [-1578 - 5.5 * v, -1552 - 6 * v];
    const [x, z] = s.p([x0 + (x1 - x0) * u, -103.9 - 37 * v]);
    return [x, T + 0.01 - (T - 0.09) * v, z];
  };
  m.sheet(1, 1, at, slab, [26, 37]);
  // Dark bands sweep across the lane and round the columns.
  // Every band has a height of its own: they cross, and must not flicker.
  let nth = 0;
  const arc = (c: Point, r: number, wide: number, a0: number, a1: number) => {
    nth += 1;
    const y = T + 0.005 + 0.015 * nth;
    m.sheet(
      18,
      1,
      (u, v): Vec => {
        const a = a0 + (a1 - a0) * u;
        const [x, z] = s.p([
          c[0] + Math.cos(a) * (r + wide * v),
          c[1] + Math.sin(a) * (r + wide * v),
        ]);
        return [x, y, z];
      },
      dark,
      [r * Math.abs(a1 - a0), wide],
    );
  };
  arc([-1524, 92], 6, 1.3, 1.6, 4.9);
  arc([-1551, 64], 5, 1.2, 0, 6.283);
  arc([-1531, 1.5], 5.4, 1.2, 1.2, 5);
  arc([-1548, -40], 5.4, 1.2, 0, 6.283);
  arc([-1553, -62], 4.6, 1.2, 2.4, 6.1);
  arc([-1600, 60], 46, 1.4, -0.5, 0.5);
  arc([-1502, -12], 46, 1.4, 2.7, 3.7);
  arc([-1604, -60], 44, 1.4, -0.45, 0.5);
  arc([-1512, -84], 48, 1.4, 2.8, 3.5);
}

/** Air handling on the roofs, seen from the bridge, the wheel and the air. */
function plant(s: Site, spots: [number, number, number][]) {
  const grey = paint("#c9c8c4", 0.05);
  for (const [x, z, y] of spots) {
    const [u, v] = s.p([x, z]);
    s.m.box([u, y, v], [3.4, 1.5, 2.1], grey, 0.12);
    s.m.box([u + 0.4, y, v + 4], [2, 1, 2], soot, 0.12);
  }
}

/** West of the lane, from the arrival to the wheel. */
function west(s: Site) {
  const { m } = s;
  // Electra: pale stone over black shop fronts.
  const e: Point[] = [
    [-1576.7, 27.3],
    [-1591.9, 29.9],
    [-1575.9, 73.8],
    [-1563.8, 71],
    [-1568.1, 53.4],
    [-1572.2, 53.6],
  ];
  s.block(e, 0, T + 7.6, lit(CREAM, T + 7.5));
  s.front(e[3], e[4], { h: 4.3, seed: 3, light: "#ffe6c0" })
    .sign(e[3], e[4], 9, T + 5.45, "Electra", { high: 0.8 })
    .front(e[5], e[0], { h: 4.3, seed: 9, light: "#ffd98a" })
    .sign(e[5], e[0], 13, T + 5.4, "Superdry", { color: "#ffd24a" })
    .front(e[2], e[3], { h: 4.3, seed: 5 });
  // McDonald's: gilded sheet full of holes over black glass.
  const c: Point[] = [
    [-1564.4, 26.4],
    [-1569.5, 27],
    [-1567.1, 46.1],
    [-1563.1, 45.6],
    [-1562.1, 53.3],
    [-1551.6, 52],
    [-1554.6, 27.5],
    [-1564.1, 28.7],
  ];
  s.block(c, 0, T + 9.6, pierced("#a8762b", "#ffae2a", 0.16, 0.34));
  for (const [a, b, seed] of [
    [c[5], c[6], 2],
    [c[4], c[5], 6],
    [c[6], c[7], 8],
  ] as const)
    s.band(a, b, T, T + 4.7, soot, { out: 0.05 }).front(a, b, {
      h: 3.6,
      seed,
      light: "#ffe2a8",
      out: 0.12,
    });
  s.sign(c[5], c[6], 9, T + 4.3, "McDonald's", { high: 0.62 }).sign(
    c[4],
    c[5],
    5,
    T + 4.3,
    "McDonald's",
    { high: 0.62 },
  );
  // Graziella Braccialini: a tall white shop under grey boards.
  const g: Point[] = [
    [-1572.9, 2.1],
    [-1596.5, 7.3],
    [-1588.3, 25.7],
    [-1553.7, 20],
    [-1555.9, 3.7],
    [-1571.9, 6.4],
  ];
  s.block(g, 0, T + 8.4, boards("#7f7770", 0.3, "#55504b"));
  s.front(g[3], g[4], { h: 5, seed: 4, light: "#fff6e6", glow: 1, bay: 2.3 })
    .band(g[3], g[4], T + 5.6, T + 6.5, lamp("#e2652a", 0.5), {
      from: 9,
      out: 0.1,
    })
    .sign(g[3], g[4], 5, T + 6, "Graziella Braccialini", { high: 0.55 })
    .front(g[2], g[3], { h: 4, seed: 14, from: 24, light: "#ffe0b0" })
    .sign(g[2], g[3], 29.5, T + 5.4, "Scoopi", { high: 0.8 })
    .front(g[4], g[5], { h: 4.4, seed: 7 });
  // Offices beside the street.
  const o: Point[] = [
    [-1586.6, -5.4],
    [-1590, -19.7],
    [-1599.2, -18.6],
    [-1609.6, -12.7],
    [-1599.9, 6.8],
    [-1593.3, 3.6],
    [-1583.6, 3.2],
    [-1584.5, -5.4],
  ];
  s.block(o, 0, T + 7, lit(TRAVERTINE, T + 6.9, 0.5));
  // Pitaya: an orange gate, white boards and a dark box that leans out.
  const p: Point[] = [
    [-1561.6, -22.8],
    [-1582.1, -19.7],
    [-1579.3, -1],
    [-1567.6, -2.7],
    [-1568.3, -7.2],
    [-1559.5, -8.5],
  ];
  s.block(p, 0, T + 5.8, lit(WHITE, T + 5.7, 0.8, 2.4));
  const orange = paint("#d9622b", 0.7);
  s.front(p[5], p[0], { h: 3.6, seed: 11, light: "#d6e6ff", from: 1.2, to: 13 })
    .band(p[5], p[0], T, T + 4.2, orange, {
      from: 0.2,
      to: 0.75,
      out: 0.35,
      deep: 0.8,
    })
    .band(p[5], p[0], T, T + 4.2, orange, {
      from: 13.5,
      to: 14.05,
      out: 0.35,
      deep: 0.8,
    })
    .band(p[5], p[0], T + 4, T + 4.5, orange, {
      from: 0.2,
      to: 14.05,
      out: 0.35,
      deep: 0.8,
    })
    .sign(p[5], p[0], 6, T + 5.2, "PITAYA", { color: "#2a2422", out: 0.2 })
    .front(p[4], p[5], { h: 3.6, seed: 12, light: "#d6e6ff" });
  s.block(
    [
      [-1558.6, -23.8],
      [-1580, -20.6],
      [-1577.8, -7],
      [-1556.6, -10.4],
    ],
    T + 5.6,
    T + 10.2,
    washed("#4a4b49", "#ff9a9a", 0.5, { at: T + 5.6, foot: true, fall: 4 }),
  );
  // Pastamamma: long travertine wall over glass, an orange line between.
  const q: Point[] = [
    [-1566, -50.8],
    [-1587.5, -47.1],
    [-1584, -26.9],
    [-1562.5, -30.6],
  ];
  s.block(
    q,
    0,
    T + 9,
    washed(TRAVERTINE, "#ffd2a0", 0.8, {
      at: T + 8.9,
      fall: 4,
      w: 2.4,
      h: 0.4,
    }),
  );
  s.front(q[3], q[0], { h: 4, seed: 15, light: "#ffd49a" })
    .band(q[3], q[0], T + 4.5, T + 4.72, orange, { out: 0.3, deep: 0.7 })
    .sign(q[3], q[0], 8, T + 5.4, "PASTAMAMMA", { high: 0.62 })
    .front(q[2], q[3], { h: 4, seed: 16, light: "#ffd49a" })
    .front(q[0], q[1], { h: 4, seed: 17, light: "#ffe6c0", to: 12 });
  // The long block: five fronts side by side up to the restaurant Clay.
  const long: Point[] = [
    [-1594.7, -51.9],
    [-1566.8, -55.9],
    [-1576, -106.3],
    [-1580.5, -105.7],
    [-1577.3, -127.7],
    [-1610.5, -123.6],
    [-1619.4, -125.9],
    [-1625.3, -127.9],
    [-1624.5, -119.9],
    [-1604.2, -115],
    [-1606.3, -103],
    [-1615.3, -104.8],
    [-1626, -52.6],
    [-1609.6, -34.1],
    [-1605.1, -16.9],
    [-1594.3, -24.1],
    [-1591.2, -32.3],
  ];
  s.block(long, 0, T + 7.4, soot);
  const [a, b] = [long[1], long[2]];
  const parts: [
    number,
    number,
    number,
    Parameters<Site["band"]>[4],
    Front,
    string,
  ][] = [
    [
      0,
      13.6,
      9.4,
      washed("#d8c8a6", "#ffd38a", 0.9, {
        at: T + 9.3,
        fall: 5,
        w: 0.4,
        h: 0.4,
      }),
      { h: 4.6, light: "#e8ffd8" },
      "ZOOP",
    ],
    [
      13.6,
      21,
      9.4,
      lit("#8f8a84", T + 9.3, 0.7),
      { h: 4.6, light: "#ffe0b0" },
      "ZANETTI",
    ],
    [
      21,
      31,
      10.2,
      ribs("#8c8b86", 0.24, "#4a4a48"),
      { h: 4.3, light: "#ffe9c4" },
      "ROCK SHOP",
    ],
    [
      31,
      40.5,
      10.6,
      corten(T + 10.5),
      { h: 4.8, light: "#fff2c8", bay: 2.4 },
      "STAY",
    ],
    [
      40.5,
      51,
      9.4,
      lit(CREAM, T + 9.3),
      { h: 4.4, light: "#ffd9a0" },
      "INFORMATION",
    ],
  ];
  parts.forEach(([x0, x1, top, wall, front, name], i) => {
    s.on(a, b, () => {
      m.box([(x0 + x1) / 2, T, -1.2], [x1 - x0 - 0.12, top, 2.9], wall);
      m.box([(x0 + x1) / 2, T + top, -1.2], [x1 - x0 + 0.1, 0.3, 3.1], black);
    });
    s.front(a, b, {
      ...front,
      from: x0 + 0.6,
      to: x1 - 0.6,
      out: 0.34,
      seed: 20 + i,
    }).sign(a, b, (x0 + x1) / 2, T + (front.h ?? 4) + 0.95, name, {
      high: 0.7,
      out: 0.62,
    });
  });
  // Clay: corten below, a box of pierced metal above, lit blue at night.
  const [c0, c1] = [long[3], long[4]];
  s.on(c0, c1, (l) => {
    m.box([l / 2 + 1, T - 1.6, 0.6], [l - 2, 6.5, 2], corten(T + 4.8));
    m.box(
      [l / 2, T + 5, 1.4],
      [l + 1, 4.6, 7],
      pierced("#454a4f", "#3c62ff", 0.2, 0.9),
    );
    m.box([l / 2, T + 9.6, 1.4], [l + 1.2, 0.3, 7.2], black);
    m.box([l / 2, T + 4.95, 1.4], [l + 0.6, 0.06, 6.6], lamp("#ffb35a", 0.9));
    // Stairs with light under every step lead up to it.
    for (let i = 0; i < 22; i++)
      m.box(
        [l - 1.2 - i * 0.55, T - 1.4 + i * 0.26, 5.8],
        [0.6, 0.12, 2.2],
        i % 2 ? timber : line,
      );
    m.bar(
      [
        [l - 1.2, T - 0.3, 6.9],
        [l - 13, T + 5.3, 6.9],
      ],
      0.05,
      bronze,
      5,
    );
  });
  s.sign(c0, c1, 8, T + 2.4, "CLAY", { high: 0.9, color: GOLDEN, out: 1.8 });
  s.front(long[4], long[5], { h: 5, seed: 31, light: "#ffd49a", y: 0.4 });
  s.front(long[0], long[1], { h: 4, seed: 33, from: 12 });
  plant(s, [
    [-1580, 45, T + 7.6],
    [-1560, 38, T + 9.6],
    [-1572, 14, T + 8.4],
    [-1572, -14, T + 10.2],
    [-1576, -38, T + 9],
    [-1598, -70, T + 7.4],
    [-1592, -92, T + 7.4],
    [-1606, -60, T + 7.4],
    [-1596, -114, T + 7.4],
  ]);
}

/** East of the lane: buildings that open to the lane and to the sea. */
function east(s: Site) {
  const { m } = s;
  // Zor: tall corten corner, a dark plain wall towards the lane.
  const z: Point[] = [
    [-1526.8, 40.1],
    [-1526.7, 58.8],
    [-1513.7, 58.7],
    [-1513.9, 40.4],
    [-1510.2, 40.3],
    [-1510.3, 32.6],
    [-1523.9, 32.7],
    [-1523.8, 40.1],
  ];
  s.block(
    z,
    0,
    T + 9.6,
    washed("#6e6153", "#ffce96", 0.5, {
      at: T + 9.5,
      fall: 5,
      w: 0.25,
      h: 0.08,
    }),
  );
  s.band(z[1], z[2], T, T + 10, corten(T + 9.9), {
    from: 0,
    to: 13.1,
    out: -0.6,
    deep: 1.8,
  });
  s.band(z[0], z[1], T, T + 10, corten(T + 9.9), {
    from: 15,
    to: 18.7,
    out: -0.6,
    deep: 1.6,
  });
  s.front(z[1], z[2], {
    h: 3.4,
    seed: 40,
    from: 2,
    to: 7,
    light: "#ffb95a",
    out: 0.4,
  }).sign(z[1], z[2], 6.5, T + 4.5, "ZOR", {
    high: 1.1,
    color: GOLDEN,
    out: 0.5,
  });
  s.band(z[0], z[1], T, T + 2.6, soot, {
    from: 6,
    to: 7.4,
    out: 0.05,
    deep: 0.12,
  });
  // White shop with tall windows, then a dark glass corner behind battens.
  const w: Point[] = [
    [-1509.8, 29.1],
    [-1506.7, 1.3],
    [-1520.3, -1.3],
    [-1520.3, 1.7],
    [-1532.6, 3],
    [-1529.7, 29.3],
    [-1514.3, 28.5],
  ];
  s.block(w, 0, T + 8.6, lit(WHITE, T + 8.5, 0.7, 4.5));
  s.front(w[4], w[5], {
    h: 4.6,
    seed: 42,
    from: 11.6,
    to: 26,
    light: "#fff0c8",
    glow: 1,
  })
    .sign(w[4], w[5], 19, T + 5.6, "TERRANOVA", { high: 0.7 })
    .band(w[4], w[5], T, T + 9.4, upstairs("#2c3338"), {
      from: 0,
      to: 10.6,
      out: 0.3,
      deep: 0.5,
    })
    .front(w[4], w[5], {
      h: 4.4,
      seed: 43,
      from: 0.6,
      to: 10,
      light: "#ffcf90",
      out: 0.62,
    })
    .sign(w[4], w[5], 5.4, T + 4.66, "BLOSSOM", { out: 0.8, color: GOLDEN })
    .front(w[3], w[4], { h: 4.2, seed: 44, light: "#ffcf90" })
    .band(w[2], w[3], T, T + 5.4, lamp("#c9441f", 0.35), { out: 0.1 });
  s.band(w[4], w[5], T + 4.9, T + 9.3, ribs(CORTEN, 0.5, "#1c2024"), {
    from: 0.3,
    to: 10.3,
    out: 0.58,
  });
  // Frank: black below, a pale box above, golden stairs at its side.
  const f: Point[] = [
    [-1508.6, -3.3],
    [-1505.1, -29.2],
    [-1537.5, -24.2],
    [-1534.2, -7],
    [-1527.4, -7.9],
    [-1526.4, -4],
    [-1518, -5.2],
  ];
  s.block(f, 0, T + 5.2, black);
  s.block(
    [
      [-1509, -6],
      [-1505.6, -29.6],
      [-1539, -24.4],
      [-1536.4, -10.6],
    ],
    T + 5.2,
    T + 9.8,
    lit("#cfc5b1", T + 9.7, 1, 3),
  );
  s.front(f[2], f[3], { h: 3.4, seed: 46, from: 1, to: 9, light: "#ffce80" })
    .sign(f[2], f[3], 12, T + 4.3, "FRANK", { high: 0.8 })

    .front(f[3], f[4], { h: 3.6, seed: 47, light: "#ffc24a", glow: 1.1 })
    .band(f[3], f[4], T + 3.7, T + 4.3, lamp("#ffb43a", 0.6), { out: 0.3 })
    .front(f[1], f[2], { h: 3.8, seed: 48, from: 16 });
  s.steps([-1527, -5.4], -1.72, 2, [T, T + 4.8], 8.5, soot);
  // Mad Kicks: pale upright fins over white frames.
  const k: Point[] = [
    [-1521.5, -34.1],
    [-1515, -43.3],
    [-1522.1, -48.6],
    [-1541.6, -45.6],
    [-1539, -30.9],
  ];
  s.block(k, 0, T + 8.4, ribs("#cfc8bb", 0.42, "#6d6963"));
  for (const [i, j, seed] of [
    [3, 4, 50],
    [4, 0, 51],
    [2, 3, 52],
  ] as const)
    s.band(k[i], k[j], T, T + 4.9, paint(WHITE, 0.3), { out: 0.05 }).front(
      k[i],
      k[j],
      {
        h: 4,
        seed,
        frame: "#e4e2dc",
        light: "#eaf4ff",
        glow: 1,
        out: 0.12,
        fascia: paint(WHITE, 0.4),
      },
    );
  s.sign(k[3], k[4], 7.4, T + 5.4, "MAD KICKS", { high: 0.8 }).sign(
    k[4],
    k[0],
    9,
    T + 5.4,
    "MAD KICKS",
    { high: 0.9 },
  );
  // Ikra: diamonds in black and white round a folded white gate.
  const i: Point[] = [
    [-1535.2, -55.2],
    [-1509.4, -59.4],
    [-1498.1, -74.6],
    [-1506.9, -81.1],
    [-1505.4, -83.2],
    [-1510.2, -86.7],
    [-1530.7, -83.4],
    [-1530.7, -70],
    [-1544, -51.9],
    [-1534.9, -53.3],
  ];
  s.block(
    [
      [-1530, -54],
      [-1544, -51.9],
      [-1547, -70.3],
      [-1530, -73],
    ],
    0,
    T + 9.8,
    diamonds("#e9e7e2", "#141518", 1.05, 0.5),
  );
  s.front([-1547, -70.3], [-1544, -51.9], {
    h: 3.4,
    seed: 54,
    from: 10.4,
    to: 14,
    light: "#ff9ab8",
  });
  s.on([-1547, -70.3], [-1544, -51.9], () => {
    const gate = washed("#f0eeea", "#fff0dc", 0.8, {
      at: T,
      foot: true,
      fall: 5,
    });
    m.box([9.3, T, 0.6], [2, 5.4, 1.5], gate, 0.22);
    m.box([15.1, T, 0.6], [2, 5.4, 1.5], gate, -0.22);
    m.box([12.2, T + 4.4, 0.6], [6.4, 1.6, 1.5], gate);
  }).sign([-1547, -70.3], [-1544, -51.9], 12.2, T + 5.2, "IKRA", {
    high: 0.9,
    out: 1.5,
  });
  // Metal fins over two small shops.
  s.block(
    [
      [-1530, -73],
      [-1549.5, -69.9],
      [-1551.2, -80.1],
      [-1530.7, -83.4],
    ],
    0,
    T + 8.8,
    ribs("#b4b6b6", 0.36, "#5b5f61"),
  );
  s.front([-1551.2, -80.1], [-1549.5, -69.9], {
    h: 4.2,
    seed: 56,
    light: "#ffe9b8",
  });
  // Shi: a black box towards the sea with golden lamps on its loggia.
  s.block(
    [[-1530, -56], i[1], i[2], i[5], [-1530.7, -83.4]],
    0,
    T + 4.8,
    black,
  );
  s.block(
    [
      [-1530, -56],
      [-1508.6, -58.6],
      [-1496.4, -74.8],
      [-1510, -87.8],
      [-1530.7, -84.4],
    ],
    T + 8.9,
    T + 9.3,
    soot,
  );
  s.block(
    [
      [-1530, -58],
      [-1511.4, -61],
      [-1501.6, -74.4],
      [-1510.4, -84.4],
      [-1530.7, -81.4],
    ],
    T + 4.8,
    T + 8.9,
    upstairs("#3a3026", "#17181a", 2.4),
    { rim: 0 },
  );
  for (const [a, b, seed] of [
    [i[1], i[2], 57],
    [i[2], i[5], 58],
  ] as const)
    s.front(a, b, { h: 3.6, seed, light: "#ffcf90" }).band(
      a,
      b,
      T + 4.7,
      T + 4.86,
      line,
      { out: 0.35, deep: 0.08 },
    );
  s.sign(i[2], i[5], 10, T + 4.35, "SHI", { high: 0.6 }).sign(
    i[1],
    i[2],
    12,
    T + 4.35,
    "SHI",
    { high: 0.6 },
  );
  m.fine = true;
  for (let n = 0; n < 26; n++) {
    const t = ((n * 0.618) % 1) * 0.86 + 0.07;
    const [x, y] = s.p([
      -1500.4 - 8.6 * t + (n % 3) * -0.9,
      -75.4 + 13.6 * t - (n % 3) * 0.6,
    ]);
    m.box(
      [x, T + 6.6 + ((n * 37) % 11) * 0.12, y],
      [0.26, 0.34, 0.26],
      lamp("#ffc050", 1),
    );
  }
  m.fine = false;
  sea(s);
  plant(s, [
    [-1518, 45, T + 9.6],
    [-1518, 14, T + 8.6],
    [-1520, -16, T + 9.8],
    [-1528, -40, T + 8.4],
    [-1538, -62, T + 9.8],
    [-1538, -76, T + 8.8],
    [-1516, -72, T + 9.3],
    [-1494, -14, T + 9],
    [-1496, 16, T + 9],
    [-1501, 48, T + 9],
    [-1536, -118, T + 9],
  ]);
}

/** Rooms with a black pergola round their balcony; the frame reaches `out`. */
function loggia(
  s: Site,
  a: Point,
  b: Point,
  [x0, x1]: Point,
  y: number,
  high: number,
  out: number,
  wood = false,
) {
  const { m } = s;
  s.on(a, b, () => {
    const w = x1 - x0;
    const mid = (x0 + x1) / 2;
    m.box([mid, y - 0.35, out / 2], [w, 0.5, out], soot);
    m.box(
      [mid, y - 0.4, out / 2],
      [w - 0.4, 0.05, out - 0.4],
      washed("#cdbb9c", "#ffc878", 1, {
        at: y - 0.4,
        foot: true,
        fall: 9,
        w: 9,
        h: 9,
      }),
    );
    m.box([mid, y + high, out / 2], [w, 0.35, out], black);
    m.sheet(
      1,
      1,
      (u, v): Vec => [x0 + w * u, y + v * high, 0.1],
      upstairs("#5a4a36", "#1a1b1d", 2.2),
      [w, high],
    );
    for (const x of [x0 + 0.18, x1 - 0.18])
      m.box(
        [x, y, out / 2 - 0.03],
        [0.3, high, out - 0.06],
        wood ? timber : slats,
      );
    m.fine = true;
    for (let k = 1; k * 2.2 < w; k++)
      m.box([x0 + k * 2.2, y, out - 0.12], [0.14, high, 0.2], black);
    m.sheet(
      1,
      1,
      (u, v): Vec => [
        x0 + 0.3 + (w - 0.6) * u,
        y + 0.15 + v * 0.95,
        out - 0.05,
      ],
      paint("#8fa3a8", 0.2),
    );
    m.fine = false;
  });
}

/** The row along the sea walk, north to south. */
function sea(s: Site) {
  const { m } = s;
  // A block of white render with one large window at the corner.
  const n: Point[] = [
    [-1486.6, -70.6],
    [-1491, -75],
    [-1510.9, -50.2],
    [-1508.2, -34.3],
    [-1497, -36.5],
    [-1488, -33],
    [-1486, -46],
    [-1486, -64.7],
  ];
  s.block(n, 0, T + 4.6, black);
  s.block(
    [
      [-1485.2, -67.9],
      [-1491, -76],
      [-1503.6, -60],
      [-1496, -53.6],
      [-1484, -56],
    ],
    T - 1,
    T + 9.8,
    washed("#ddd6c8", "#ffdca6", 0.95, {
      at: T,
      foot: true,
      fall: 7,
      w: 9,
      h: 9,
    }),
  );
  s.band(
    [-1484, -56],
    [-1485.2, -67.9],
    T + 5,
    T + 8.6,
    upstairs("#2f4654", "#17181a", 1.7),
    { from: 4.6, to: 10.4, out: 0.1, deep: 0.3 },
  );
  s.band(
    [-1485.2, -67.9],
    [-1491, -76],
    T + 5,
    T + 8.6,
    upstairs("#2f4654", "#17181a", 1.7),
    { from: 1, to: 5, out: 0.1, deep: 0.3 },
  );
  loggia(s, [-1486, -34], [-1485.4, -55.6], [0.4, 21], T + 4.9, 3.9, 3.4);
  s.block(
    [
      [-1487, -34],
      [-1486, -55],
      [-1500, -54],
      [-1507, -36],
    ],
    T + 4.6,
    T + 8.8,
    soot,
  );
  s.front([-1488, -33], [-1486, -46], {
    h: 3.6,
    seed: 60,
    light: "#ffd49a",
  }).front([-1486, -46], [-1486, -55.4], {
    h: 3.6,
    seed: 59,
    light: "#ffd49a",
  });
  s.sign([-1488, -33], [-1486, -46], 7, T + 4.2, "PUERTO 99", {
    high: 0.5,
  });
  s.front([-1510.9, -50.2], [-1508.2, -34.3], {
    h: 3.6,
    seed: 61,
    light: "#ffd49a",
  });
  // Dark glass with a red glow, then Miya with its pale tower.
  const [d0, d1]: Point[] = [
    [-1488.9, -14.4],
    [-1486.7, -29.6],
  ];
  s.block(
    [
      [-1486.7, -29.6],
      [-1497.2, -31.3],
      [-1499.6, -16],
      [-1488.9, -14.4],
    ],
    0,
    T + 9,
    upstairs("#3a1a1c", "#1a1b1d", 2.6),
  );
  s.front(d0, d1, { h: 3.6, seed: 62, light: "#ff8a70" })
    .band(d0, d1, T + 5.2, T + 8.6, ribs("#5a1f1c", 0.5, "#16181a"), {
      from: 7,
      to: 12,
      out: 0.3,
    })
    .sign(d0, d1, 4, T + 4.6, "SHEVEEREN", { high: 0.6 });
  s.block(
    [
      [-1484.6, -10],
      [-1485.2, -14.8],
      [-1490.4, -14.2],
      [-1489.8, -9.4],
    ],
    0,
    T + 11.4,
    lit("#d3c8b3", T + 11.2, 1, 7),
  );
  s.sign([-1484.6, -10], [-1485.2, -14.8], 2.2, T + 5.6, "MIYA", {
    high: 0.85,
    color: "#3a3229",
  });
  s.block(
    [
      [-1490.2, -13.8],
      [-1499.4, -15],
      [-1501.8, -2.7],
      [-1491.4, -1.2],
    ],
    0,
    T + 4.6,
    black,
  );
  s.block(
    [
      [-1488.6, -10],
      [-1498.8, -11.4],
      [-1500.8, -2.7],
      [-1489.2, -1],
    ],
    T + 4.6,
    T + 8.8,
    upstairs("#6a5636", "#1a1b1d", 2.3),
  );
  s.front([-1491.4, -1.2], [-1490.2, -13.8], {
    h: 3.6,
    seed: 63,
    light: "#ffcf90",
  });
  s.on([-1489.2, -1], [-1488.6, -10], (l) => {
    m.box([l / 2, T + 8.8, 1.2], [l + 0.6, 0.25, 3.6], soot);
    m.box([l / 2, T + 4.5, 1], [l + 0.6, 0.3, 3], black);
  });
  // Besar: a corten tower over the corner, a black pergola, a pale shop.
  const [b0, b1]: Point[] = [
    [-1493.4, 30.8],
    [-1490, 2.6],
  ];
  s.block(
    [
      [-1493.2, 3],
      [-1501, 1.6],
      [-1504.9, 29.6],
      [-1495.6, 31],
    ],
    0,
    T + 4.4,
    black,
  );
  s.block(
    [
      [-1488.4, 1.8],
      [-1493.8, 1.2],
      [-1494.8, 7.8],
      [-1489.4, 8.6],
    ],
    T + 4,
    T + 11.6,
    corten(T + 11.5, 1.1),
    { edge: soot },
  );
  s.on(b0, b1, (l) => {
    m.box(
      [l - 3.2, T + 4.9, 1.1],
      [4.2, 2.6, 0.5],
      upstairs("#ffb46a", CORTEN, 2.1),
    );
  });
  s.sign([-1489.4, 8.6], [-1488.4, 1.8], 3.4, T + 4.7, "BESAR", {
    high: 0.72,
    color: GOLDEN,
    out: 0.2,
  });
  s.sign([-1494.8, 7.8], [-1489.4, 8.6], 2.7, T + 4.7, "BESAR", {
    high: 0.72,
    color: GOLDEN,
    out: 0.2,
  });
  loggia(s, b0, b1, [9.6, 22], T + 4.7, 3.7, 3.2);
  s.block(
    [
      [-1493, 9],
      [-1502, 8],
      [-1504.6, 28],
      [-1495, 30],
    ],
    T + 4.4,
    T + 8.4,
    soot,
  );
  s.block(
    [
      [-1489.9, 21.4],
      [-1498, 20.4],
      [-1499.4, 30.4],
      [-1491.2, 31.6],
    ],
    T + 4.3,
    T + 9,
    washed("#cfc6b6", "#fff0d6", 0.9, { at: T + 8.9, fall: 5, w: 3, h: 9 }),
  );
  s.sign(
    [-1491.2, 31.6],
    [-1489.9, 21.4],
    4.6,
    T + 4.58,
    "UN DIMANCHE A PARIS",
    {
      high: 0.36,
      color: "#bfe4ff",
    },
  );
  s.band(
    [-1491.2, 31.6],
    [-1489.9, 21.4],
    T + 4.9,
    T + 7.9,
    upstairs("#4a4a48", "#d3cbbb", 1.4),
    { from: 5.6, to: 9.4, out: 0.1 },
  );
  // The glass stands back below the rooms upstairs.
  const inner: [Point, Point] = [
    [-1495.6, 31],
    [-1493.2, 3],
  ];
  s.front(...inner, { h: 3.6, seed: 65, light: "#ffe2a8" });
  s.band(...inner, T + 4.12, T + 4.28, lamp("#7fc4ff", 0.9), {
    out: 0.36,
    deep: 0.06,
    from: 1,
    to: 20,
  });
  // A pale frame round brown slats, and a dark box with timber cheeks.
  const [e0, e1]: Point[] = [
    [-1499, 62.2],
    [-1496, 36.4],
  ];
  s.block(
    [
      [-1496, 36.4],
      [-1507.4, 35.1],
      [-1510.1, 60.7],
      [-1499, 62.2],
    ],
    0,
    T + 8.6,
    lit("#cbbfa9", T + 8.5, 0.8),
  );
  s.band(e0, e1, T + 4.8, T + 8, ribs("#6e4630", 0.45, "#2a2320"), {
    from: 15.4,
    to: 25,
    out: 0.12,
    deep: 0.3,
  });
  loggia(s, e0, e1, [0.6, 13.6], T + 4.8, 3.8, 3.8, true);
  s.front(e0, e1, { h: 3.6, seed: 67, light: "#ffd49a" }).sign(
    e0,
    e1,
    7,
    T + 4.2,
    "SEVEN YOLKS",
    { high: 0.5 },
  );
  s.front([-1507.4, 35.1], [-1510.1, 60.7], {
    h: 3.6,
    seed: 68,
    light: "#ffd49a",
  });
  // Black louvres, a pale column; corten and deep blue towards the plaza.
  const [g0, g1]: Point[] = [
    [-1504.2, 100],
    [-1500.4, 69.4],
  ];
  s.block(
    [
      [-1500.4, 69.4],
      [-1510.1, 67.4],
      [-1514.2, 98.6],
      [-1504.2, 100],
    ],
    0,
    T + 8.8,
    corten(T + 8.7, 0.7),
  );
  s.band([-1510.1, 67.4], [-1514.2, 98.6], T, T + 8.8, paint("#1f2a55", 0.9), {
    from: 11,
    to: 31,
    out: 0.12,
  });
  loggia(s, g0, g1, [17.6, 27], T + 4.7, 3.9, 4);
  s.band(g0, g1, 0, T + 9.4, lit("#d6cbb5", T + 9.2, 1, 7), {
    from: 14.6,
    to: 17.2,
    out: 0.4,
    deep: 1.2,
  });
  s.band(g0, g1, T + 4.8, T + 8.4, ribs("#5d3b2b", 0.3, "#221d1b"), {
    from: 1,
    to: 14.2,
    out: 0.2,
    deep: 0.3,
  });
  s.front(g0, g1, { h: 3.7, seed: 70, light: "#dfeaff" });
  north(s);
}

/** The corner block at the square: Mumuso, High Joint, BrewDog and Vinyl. */
function north(s: Site) {
  const { m } = s;
  const d: Point[] = [
    [-1516, -108],
    [-1524, -145.4],
    [-1533.3, -138.7],
    [-1545.2, -134],
    [-1555.5, -131.2],
    [-1553.6, -118.1],
    [-1550.8, -118.5],
    [-1549.5, -105.5],
    [-1553.2, -105.3],
    [-1550, -88.1],
    [-1522, -96.1],
    [-1523, -105.7],
  ];
  s.block(d, 0, T + 4.7, black);
  s.block(
    [
      [-1521, -98],
      [-1523.6, -124],
      [-1551.8, -118.5],
      [-1550.4, -105.5],
      [-1554, -105.3],
      [-1550.8, -87.8],
    ],
    T + 4.7,
    T + 9.4,
    ribs("#8a5848", 0.62, "#39302d"),
  );
  s.front(d[8], d[9], {
    h: 4,
    seed: 71,
    from: 1,
    to: 17,
    light: "#fff2dc",
    glow: 1,
  }).sign(d[8], d[9], 9, T + 5.4, "MUMUSO", { high: 0.9, out: 0.4 });
  s.front(d[9], d[10], {
    h: 4,
    seed: 72,
    to: 20,
    light: "#fff2dc",
    glow: 1,
  }).sign(d[9], d[10], 7, T + 5.6, "MUMUSO", {
    high: 0.8,
    out: 1.6,
    color: "#fff4de",
  });
  s.band(d[9], d[10], T + 4.3, T + 6.4, paint(WHITE, 0.5), {
    from: 0,
    to: 16,
    out: 0.8,
    deep: 1.2,
  });
  s.front(d[7], d[8], { h: 4, seed: 73 });
  // High Joint: violet sheet metal over a balcony of glass.
  const [h0, h1] = [d[4], d[5]];
  s.on(h0, h1, (l) => {
    m.box([l / 2, T + 3.9, 0.4], [l + 3, 0.5, 6.4], paint("#d9b98a", 0.8));
    m.box(
      [l / 2, T + 4.4, 0.4],
      [l + 3, 1.4, 6],
      upstairs("#5a7a80", "#1d1f22", 2),
    );
    m.box(
      [l / 2, T + 5.8, 0.4],
      [l + 3, 3.9, 6.4],
      pierced("#4b3f63", "#8a3dff", 0.26, 0.8),
    );
    m.box([l / 2, T + 9.7, 0.4], [l + 3.2, 0.3, 6.6], black);
    m.box([l / 2, -1, 0.2], [l, 5, 0.5], corten(T + 3.8));
  });
  s.front(d[3], d[4], { h: 3.8, seed: 74, y: 0.3, light: "#d9ffd0" }).sign(
    d[3],
    d[4],
    5,
    4.35,
    "HIGH JOINT",
    { high: 0.42 },
  );
  // BrewDog: two bands of pale ribs with a lit loggia between them.
  const rib = ribs("#8e9091", 0.55, "#2a2c2e");
  const box: Point[] = [
    [-1513.6, -126],
    [-1521.2, -147.4],
    [-1534, -139.8],
    [-1545.4, -135],
    [-1543, -126],
  ];
  s.block(box, T + 4.5, T + 6, rib, { rim: 0 });
  s.block(box, T + 8.4, T + 10.4, rib);
  s.block(
    [
      [-1517, -126],
      [-1523.6, -143.6],
      [-1534, -137.4],
      [-1543, -133.4],
      [-1542, -126],
    ],
    T + 6,
    T + 8.4,
    upstairs("#7a8f8c", "#2a2c2e", 2.1),
    { rim: 0 },
  );
  s.block(
    [
      [-1514.4, -126],
      [-1521.6, -146.4],
      [-1534, -139],
      [-1544, -134.6],
      [-1543, -126],
    ],
    T + 8.36,
    T + 8.4,
    lamp("#ffc56a", 0.9),
    { rim: 0 },
  );
  s.front(d[0], d[1], {
    h: 3.9,
    seed: 76,
    from: 18.6,
    to: 37,
    light: "#b8e4dc",
  }).sign(d[0], d[1], 28, T + 1.6, "BREWDOG", { high: 1.1 });
  s.front(d[1], d[2], { h: 3.9, seed: 77, light: "#b8e4dc" });
  // Vinyl: dark balconies beside a white frame round a tall window.
  loggia(s, [-1514.8, -112], [-1517.6, -126], [0, 14], T + 4.8, 4, 2.4);
  s.front(d[0], d[1], {
    h: 3.6,
    seed: 78,
    from: 5.4,
    to: 17.8,
    light: "#ff9a62",
  }).sign(d[0], d[1], 12, T + 4.2, "VINYL", { high: 0.8, color: "#ff3a24" });
  s.band(d[0], d[1], T - 1.5, T + 9.9, lit(WHITE, T + 9.8, 0.8, 8), {
    from: 0.4,
    to: 5,
    out: 0.5,
    deep: 1.6,
  });
  s.band(d[0], d[1], T, T + 9, upstairs("#46535c", "#1b1c1e", 1.2), {
    from: 1.1,
    to: 4.3,
    out: 1.36,
  });
  loggia(s, [-1518.6, -97.6], [-1515.4, -108], [0, 10.6], T + 4.8, 3.9, 3);
  s.block(
    [
      [-1518.7, -97.7],
      [-1515.6, -107.8],
      [-1522.6, -107],
      [-1521.4, -98.2],
    ],
    T + 4.4,
    T + 8.6,
    soot,
    { rim: 0 },
  );
  s.front([-1522, -96.1], [-1523, -105.7], {
    h: 3.6,
    seed: 79,
    light: "#ffcf90",
  });
}

/** The upper deck where the footbridge ends, and the way down to the lane. */
function arrival(s: Site) {
  const { m } = s;
  const U = UPPER;
  // The deck lies on dark columns; shops and ways to the car park are below.
  const floor: Point[] = [
    [-1533.4, 187.6],
    [-1522.2, 186.8],
    [-1521.9, 158],
    [-1513.6, 104],
    [-1513.4, 98],
    [-1548.6, 98],
    [-1548.6, 104],
    [-1537.8, 158],
  ];
  m.solid(s.ring(floor), U - 0.9, U, paint("#e2dfd8", 0.3), deck);
  m.plate(
    { y: U - 0.95, p: s.ring(floor) },
    washed("#dcd8d0", "#b7a6ff", 0.25, { at: U - 0.95, foot: true }),
  );
  for (const [x, z] of [
    [-1546, 100],
    [-1537, 100],
    [-1528, 100],
    [-1518, 100],
    [-1545, 112],
    [-1520, 118],
    [-1524, 140],
    [-1536, 150],
    [-1525, 158],
    [-1534, 170],
    [-1525, 176],
  ])
    m.bar(
      [[...s.p([x, z]), 0]]
        .map(([u, v]): Vec => [u, 0, v])
        .concat([[s.p([x, z])[0], U - 0.9, s.p([x, z])[1]]]),
      0.36,
      black,
      10,
    );
  // Dark blocks under the deck: lifts, washrooms and the food hall.
  s.block(
    [
      [-1551, 124],
      [-1543, 124],
      [-1536.6, 160],
      [-1536.6, 172],
      [-1549, 176],
    ],
    0,
    U - 0.9,
    lit("#6b6660", U - 1, 0.5, 2),
    { rim: 0 },
  );
  s.front([-1534.6, 107], [-1548.8, 107], {
    h: 3.2,
    y: T,
    seed: 80,
    light: "#c6ff9a",
  });
  s.block(
    [
      [-1534.6, 107],
      [-1548.8, 107],
      [-1548.8, 112],
      [-1534.6, 112],
    ],
    0,
    U - 0.9,
    soot,
    { rim: 0 },
  );
  // Block with lifts: walls of light, a violet ceiling before them.
  const c: Point[] = [
    [-1553.3, 77.2],
    [-1558.5, 78],
    [-1557.5, 84.4],
    [-1569.3, 87.2],
    [-1563.4, 118.5],
    [-1551.5, 118.5],
    [-1551.5, 87],
  ];
  const glow = washed("#efe6d4", "#ffe6b4", 1.1, {
    at: T,
    foot: true,
    fall: 9,
    w: 1.6,
    h: 3.2,
  });
  s.block(c, 0, T + 9.2, glow);
  const eave: Point[] = [
    [-1548.4, 76.6],
    [-1558.6, 76.4],
    [-1558, 84.4],
    [-1551.4, 98],
    [-1547, 98],
  ];
  s.block(eave, T + 5, T + 5.8, paint("#cfc8bc", 0.4), { rim: 0 });
  m.plate(
    { y: T + 4.98, p: s.ring(eave) },
    washed("#cdc6ba", "#4a2cff", 2, {
      at: T,
      foot: true,
      fall: 12,
      w: 9,
      h: 9,
    }),
  );
  for (const [x, z] of [
    [-1549.6, 78],
    [-1548.6, 86],
  ]) {
    const [u, v] = s.p([x, z]);
    m.bar(
      [
        [u, T, v],
        [u, T + 5, v],
      ],
      0.32,
      black,
      10,
    );
  }
  // Big stairs with violet light on every step, black on their side.
  s.on([-1546.2, 104], [-1548.6, 86], (l) => {
    const n = 26;
    for (let k = 0; k < n; k++) {
      const x = l - 1 - (k * 14) / n;
      const y = T + ((U - 0.03 - T) * (k + 1)) / n;
      m.box([x, y - 0.16, -2.2], [14 / n + 0.02, 0.16, 3.6], soot);
      m.box([x + 7 / n, y - 0.12, -2.2], [0.07, 0.05, 3.5], violet);
    }
    for (const z of [-0.3, -4.1])
      m.sheet(
        1,
        1,
        (u, v): Vec => [
          l - 1 - 14.4 * u,
          T - 0.2 + (U - T) * u + v * (0.7 + 0.5 * u),
          z,
        ],
        black,
      );
  });
  // This Is Hot Dog: a tall pale block with a screen towards the bridge.
  const h: Point[] = [
    [-1550.9, 179.2],
    [-1534.6, 176],
    [-1538.6, 156],
    [-1541, 147],
    [-1558, 148.5],
    [-1554.3, 150],
    [-1551.3, 162.4],
    [-1554.2, 163],
  ];
  s.block(h, 0, U + 6.6, lit("#e2d6bd", U + 6.5, 1, 4.6));
  s.band(h[0], h[1], U + 1.4, U + 6.2, lamp("#d8404a", 0.55), {
    from: 2,
    to: 15.4,
    out: 0.12,
    deep: 0.25,
  });
  s.front(h[1], h[2], {
    h: 3,
    y: U,
    seed: 82,
    from: 4,
    to: 19,
    light: "#ffd49a",
  }).sign(h[1], h[2], 8, U + 3.9, "THIS IS HOT DOG", { high: 0.62 });
  // Low black glass under a deep eave, then the hall with the escalators.
  s.block(
    [
      [-1541, 147],
      [-1558.6, 148.5],
      [-1564, 117],
      [-1547.6, 117],
    ],
    0,
    U + 4,
    black,
  );
  s.front([-1541.4, 145], [-1547.4, 118], {
    h: 3.2,
    y: U,
    seed: 83,
    light: "#9fb4c8",
    glow: 0.6,
    bay: 2.6,
  });
  m.solid(
    s.ring([
      [-1538.6, 147.6],
      [-1559, 149],
      [-1564.4, 116],
      [-1545, 116],
    ]),
    U + 3.7,
    U + 4.2,
    black,
    soot,
  );
  const hall: Point[] = [
    [-1534, 121],
    [-1543.6, 121],
    [-1545.4, 106],
    [-1536, 106],
  ];
  s.block(hall, U, U + 5.7, paint("#1b2320", 0.2));
  s.front(hall[1], hall[0], {
    h: 3.9,
    y: U,
    seed: 84,
    light: "#c8ff8a",
    glow: 1.1,
    bay: 3.2,
  })
    .sign(hall[1], hall[0], 4.8, U + 4.3, "Welcome to BLUEWATERS", {
      high: 0.42,
      out: 0.45,
    })
    .front(hall[2], hall[1], { h: 3.9, y: U, seed: 85, light: "#b6e86a" })
    .front(hall[0], hall[3], { h: 3.9, y: U, seed: 86, light: "#ffb45a" });
  // The restaurant between the deck and the sea: a white frame round glass.
  const r: Point[] = [
    [-1508.2, 141.3],
    [-1502.5, 105.6],
    [-1508, 104.8],
    [-1513.5, 103.9],
    [-1521.8, 156],
    [-1506.3, 153.6],
  ];
  s.block(r, 0, U - 0.2, lit("#8d867c", U - 0.3, 0.4, 2), { rim: 0 });
  s.front(r[5], r[0], { h: 3.6, y: 0.2, seed: 88, light: "#ffcf90" });
  const up: Point[] = [
    [-1508.8, 152],
    [-1505.2, 106],
    [-1520.4, 104.6],
    [-1527.6, 152.6],
  ];
  s.block(up, U - 0.2, U + 3.4, black, { rim: 0 });
  s.front(up[2], up[3], { h: 3.1, y: U, seed: 89, light: "#ffd9a0", bay: 2.6 })
    .front(up[0], up[1], { h: 3.1, y: U, seed: 90, light: "#ffd9a0", bay: 2.6 })
    .front(up[3], up[0], { h: 3.1, y: U, seed: 91, from: 3, light: "#ffd9a0" });
  s.block(
    [
      [-1506.6, 155.8],
      [-1503.4, 104.4],
      [-1522, 103.6],
      [-1529.8, 155.6],
    ],
    U + 3.4,
    U + 5,
    lit("#ece6da", U + 4.9, 1.1, 1.6),
  );
  s.on([-1529.8, 155.6], [-1506.6, 155.8], (l) => {
    m.box(
      [l - 1.6, 0, -1.4],
      [3.2, U + 3.6, 2.6],
      lit("#ece6da", U + 3.6, 1, 6),
    );
  });
  // Railings of the deck, steel with wires.
  const steel = chrome("#c3c6c6");
  const rail = (list: Point[]) => {
    const path = list.map((q): Vec => {
      const [u, v] = s.p(q);
      return [u, U, v];
    });
    m.bar(
      path.map(([x, y, z]): Vec => [x, y + 1.15, z]),
      0.05,
      steel,
      5,
    );
    m.fine = true;
    for (const y of [0.3, 0.55, 0.8])
      m.bar(
        path.map(([x, h_, z]): Vec => [x, h_ + y, z]),
        0.012,
        steel,
        3,
      );
    m.bar(
      path.map(([x, y, z]): Vec => [x, y + 1.08, z]),
      0.02,
      line,
      3,
    );
    m.fine = false;
  };
  rail([
    [-1533.4, 187.6],
    [-1535.4, 178],
  ]);
  rail([
    [-1522.2, 186.8],
    [-1522.4, 156.4],
  ]);
  rail([
    [-1513.4, 98.1],
    [-1534.4, 98.1],
  ]);
}

/** Beds, planters, benches, boards and stalls that stand in the lane. */
function furniture(s: Site) {
  const { m } = s;
  const green = clipped("#56763c");
  const bloom = clipped("#5b7a3c", "#c8325c");
  const put = ([x, z]: Point, turn: number, build: () => void, y = T) => {
    const [u, v] = s.p([x, z]);
    m.at(u, y, v, turn, build);
  };
  m.fine = true;
  // Low beds with soft outlines round the trees and palms.
  const beds: [number, number, number, number, number][] = [
    [-1541, 65, 3.2, 2, 0.4],
    [-1536.5, 59.6, 2.6, 1.7, 1.2],
    [-1544.4, 50, 3.6, 2, 0.9],
    [-1546, 12, 2, 1.4, 0],
    [-1549.5, -1, 1.9, 1.3, 0.6],
    [-1552, -15, 2.4, 1.5, 0.3],
    [-1543.5, -22, 2.2, 1.5, 1.4],
    [-1556, -26, 2.8, 1.6, 0.2],
    [-1541.6, -32.4, 2.2, 1.4, 1.2],
    [-1556.6, -48, 2.4, 1.5, 0.7],
  ];
  for (const [x, z, a, b, turn] of beds)
    put([x, z], turn, () => {
      m.solid(oval(a, b, 14, 0, 2.4), 0, 0.16, soot, green);
      m.solid(oval(a * 0.78, b * 0.72, 10, 0.4), 0.1, 0.5, green, green);
      m.box([a * 0.5, 0.14, 0], [0.3, 0.26, 0.3], line);
    });
  // Boxes of corten and timber round the tables at McDonald's.
  const rust = washed(CORTEN, "#ffb060", 0.4, {
    at: 0,
    foot: true,
    fall: 2,
    w: 2,
    h: 2,
  });
  for (const [x, z, turn] of [
    [-1549.3, 50, 1.5],
    [-1549.8, 45.6, 1.5],
    [-1550.5, 40.4, 1.5],
    [-1551.1, 35.8, 1.5],
    [-1551.7, 31, 1.5],
  ])
    put([x, z], turn, () => {
      m.box([0, 0, 0], [2.2, 0.8, 0.8], rust);
      m.box([0, 0.78, 0], [2, 0.5, 0.66], green);
      m.box([1.7, 0, 0.1], [0.24, 2.7, 0.24], black);
    });
  const table = (x: number, z: number, turn: number, y = T) =>
    put(
      [x, z],
      turn,
      () => {
        m.box([0, 0.72, 0], [1.8, 0.07, 0.8], timber);
        for (const e of [-0.72, 0.72]) {
          m.box([0, 0.42, e], [1.8, 0.06, 0.3], timber);
          m.box([e, 0, 0], [0.09, 0.74, 1.3], timber);
        }
      },
      y,
    );
  for (const [x, z] of [
    [-1546.6, 47],
    [-1547.4, 42.4],
    [-1548, 37.6],
    [-1548.4, 33],
  ])
    table(x, z, 1.5);
  // White boxes with roses along Pastamamma, pale ones at Ikra.
  for (let i = 0; i < 10; i++)
    put([-1559.2 - i * 0.3, -31.6 - i * 1.95], 1.42, () => {
      m.box([0, 0, 0], [1.35, 0.72, 0.62], paint("#dcd8cf", 0.35));
      m.box([0, 0.7, 0], [1.25, 0.72, 0.6], i % 3 ? bloom : green);
    });
  for (let i = 0; i < 6; i++)
    put([-1548.6 - i * 0.36, -56 - i * 2.4], 1.42, () => {
      m.box([0, 0, 0], [0.7, 0.62, 0.7], paint("#d0ccc4", 0.35));
      m.box([0, 0.6, 0], [0.85, 0.75, 0.85], green);
    });
  // Bollards of steel where the lane opens to the square.
  for (let i = 0; i < 6; i++)
    put([-1574 + i * 4.1, -101.4 + i * 0.4], 0, () => {
      m.box([0, 0, 0], [0.2, 0.95, 0.2], paint("#5c6064", 0.4));
      m.box([0, 0.72, 0], [0.21, 0.08, 0.21], line);
    });
  // Plans of the island, lit screens and stalls.
  for (const [x, z, turn] of [
    [-1557.6, -86, 0.6],
    [-1549.6, 57, -0.4],
    [-1541.5, 97, 0.2],
    [-1556, -112, 0.4],
  ])
    put([x, z], turn, () => {
      m.box([0, 0, 0], [1.05, 2.4, 0.22], paint("#23413a", 0.4));
      m.box([0, 0.6, 0.12], [0.8, 1.5, 0.02], lamp("#e8e2d6", 0.4));
    });
  for (const [x, z, turn, hue] of [
    [-1557, -30.4, 0.1, "#58b8ff"],
    [-1546, -26.4, -0.2, "#ff5a7a"],
    [-1545.4, 22, 0.1, "#8fd0ff"],
    [-1558.8, -66, 0.3, "#ffd9a0"],
  ] as const)
    put([x, z], turn, () => {
      m.box([0, 0, 0], [1.1, 2.6, 0.3], black);
      m.box([0, 0.45, 0.16], [0.92, 1.95, 0.02], lamp(hue, 0.8));
    });
  const stall = (
    [x, z]: Point,
    turn: number,
    foot: Finish,
    head: string,
    name: string,
  ) => {
    put([x, z], turn, () => {
      m.box([0, 0, 0], [3, 1.05, 2.1], foot);
      m.box(
        [0, 1.05, 0],
        [2.8, 1.35, 1.9],
        shop("#2a2c2e", "#fff2dc", 1.4, 1.35, 9, 1),
      );
      m.box([0, 2.4, 0], [3.3, 0.55, 2.4], paint(head, 0.8));
    });
    const [u, v] = s.p([x, z]);
    s.names.push({
      text: name,
      at: [
        u + Math.sin(turn) * 1.24,
        T + 2.68,
        v + Math.cos(turn) * 1.24,
        turn,
      ],
      high: 0.26,
      color: "#ffffff",
    });
  };
  stall(
    [-1530, 83],
    -0.5,
    boards("#a5713f", 0.12, "#5a3a1e"),
    "#a02a6a",
    "ICE CREAM",
  );
  stall(
    [-1557.4, -1.4],
    1.1,
    boards("#9a6a42", 0.12, "#5a3a1e"),
    "#1f4f86",
    "INFORMATION",
  );
  stall([-1556.8, -22.6], 0.9, black, "#8c1f26", "DATES & COFFEE");
  // Benches with light below them and a bed of agaves towards the wheel.
  for (const [x, z, turn] of [
    [-1557.4, -122, 1.35],
    [-1559.4, -133, 1.35],
    [-1537.4, 52, 1.2],
    [-1557.8, -96, 1.4],
  ])
    put(
      [x, z],
      turn,
      () => {
        m.box([0, 0.12, 0], [3, 0.36, 0.6], ribs("#7d3a26", 0.07, "#2a1410"));
        m.box([0, 0.02, 0], [2.7, 0.08, 0.4], line);
      },
      z < -110 ? 0.6 : T,
    );
  put(
    [-1561, -128],
    0.2,
    () => {
      m.box([0, 0, 0], [2.4, 0.4, 5], soot);
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4;
        const r = 0.25 + (i % 5) * 0.18;
        const [c, d] = [Math.cos(a), Math.sin(a)];
        const [x, z] = [c * r, ((i % 9) - 4) * 0.5];
        m.sheet(
          1,
          2,
          (u, v): Vec => [
            x + c * v * 0.8 - d * (u - 0.5) * 0.12 * (1.05 - v),
            0.35 + 1.25 * v - 0.5 * v * v,
            z + d * v * 0.8 + c * (u - 0.5) * 0.12 * (1.05 - v),
          ],
          leaf("#5f8a45"),
        );
      }
    },
    0.5,
  );
  // The deck above: tables of rough timber, a closed parasol, a grey board.
  for (const z of [166, 162.4, 158.8])
    table(-1533.2 - (166 - z) * 0.2, z, 1.4, UPPER);
  put(
    [-1531.4, 152],
    0,
    () => {
      m.box([0, 0, 0], [0.7, 0.3, 0.7], soot);
      m.box([0, 0.3, 0], [0.09, 2.9, 0.09], timber);
      m.box([0, 1.2, 0], [0.42, 1.9, 0.42], fabric("#d9a72c", 0.4));
    },
    UPPER,
  );
  put(
    [-1533.6, 124.6],
    0.1,
    () => {
      m.box([0, 0, 0], [1.25, 2.7, 0.3], paint("#44494c", 0.4));
      m.box([0, 0.9, 0.16], [1, 1.5, 0.02], lamp("#f0c9bc", 0.5));
    },
    UPPER,
  );
  m.fine = false;
}

/** Everything the lane is made of, around WHARF. */
export function blueWharf() {
  const s = new Site(WHARF, 420, LIFT);
  ground(s);
  arrival(s);
  west(s);
  east(s);
  furniture(s);
  return s.build(300);
}
