// The Walk at the foot of the Bahar towers: escalators between two swelling walls
// at the roundabout, a wall of light over carved doors, then shop beside shop up to
// the second footbridge. Order and widths follow a walk along the street; what is
// round the corner in Al Gharbi Street was only seen from its end.
import { Site } from "./blue-kit";
import { shop } from "./blue-skin";
import { lamp, metal, paint, type Vec, weave } from "./coat";
import {
  bank,
  exchange,
  hotelDoor,
  noodles,
  overhang,
  sunglasses,
} from "./jbr-bahar-shops";
import {
  type Arch,
  body,
  cream,
  flight,
  mould,
  neon,
  pale,
  pane,
  pierce,
  pierceWindow,
  plinth,
  shapeOn,
  soot,
} from "./jbr-front-kit";
import { DECK, PLAN } from "./jbr-kit";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";

/** Corners of the podium from the roundabout along the street. */
export const FIRST: Point = [-538.7, 9.8];

export const BEND: Point = [-457.2, -76.8];

export const LAST: Point = [-390.5, -152.6];

const ROUND: Point = [-535.7, 22.6];

const INLAND: Point = [-418.5, 127.5];

const MIDDLE: Point = [-490, -30];

export const BAHAR_FRONT: Point = [MIDDLE[0] + PLAN[0], MIDDLE[1] + PLAN[1]];

/** Metres of the street front from the roundabout to the bend. */
const LONG = Math.hypot(BEND[0] - FIRST[0], BEND[1] - FIRST[1]);

/** Along the wall as seen from the street, for metres from the roundabout. */
export const at = (t: number) => LONG - t;

export const black = paint("#17181a", 0.2);

export const claret = paint("#7d1431", 0.7);

const wood = weave("#5a2c22", "#2a120e", 0.42, 0.25);

export const circle = (x: number, y: number, r: number, n = 18): Point[] =>
  Array.from({ length: n }, (_, i): Point => {
    const a = (i / n) * Math.PI * 2;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });

/** A wall that follows a line of points, listed left to right from outside. */
function swell(s: Site, line: Point[], y0: number, y1: number, look = pale) {
  const list = line.map((p) => s.p(p));
  s.m.sheet(
    list.length - 1,
    1,
    (u, v): Vec => {
      const [x, z] = list[Math.round(u * (list.length - 1))];
      return [x, y0 + (y1 - y0) * v, z];
    },
    look,
  );
}

/** Big title, a red arrow of slats with bulbs and small dark plates on one flat piece of a swelling wall. */
function adventure(
  s: Site,
  a: Point,
  b: Point,
  flip: number,
  title: [string, number][],
) {
  const x = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
  s.on(a, b, () => {
    const k = (u: number, v: number): Point => [x + u * flip, 5.55 + v];
    shapeOn(
      s.m,
      [
        k(-1, -0.45),
        k(0.35, 0.08),
        k(0.2, 0.42),
        k(1.05, 0.3),
        k(0.72, -0.5),
        k(0.55, -0.2),
        k(-0.85, -0.8),
      ],
      0.06,
      paint("#a8332f", 0.7),
      0.08,
    );
    s.m.fine = true;
    for (let i = 0; i < 6; i++) {
      const [u, v] = k(-0.7 + i * 0.24, -0.5 + i * 0.1);
      s.m.box([u, v, 0.15], [0.07, 0.07, 0.04], lamp("#ffd9c0", 1));
    }
    s.m.fine = false;
  });
  for (const [text, y] of title)
    s.sign(a, b, x, y, text, { high: 0.46, color: "#c2502e", out: 0.08 });
  for (const [text, y] of [
    ["3D BLACKLIGHT MINIGOLF", 4.35],
    ["TEPfactor", 3.7],
    ["DOPAMINE", 3.1],
  ] as const) {
    s.on(a, b, () => s.m.box([x, y - 0.22, 0.05], [2, 0.44, 0.06], soot));
    s.sign(a, b, x, y, text, { high: 0.17, color: "#e9e6de", out: 0.1 });
  }
}

/** Stairs and two escalators that climb between swelling walls. */
function climb(s: Site) {
  const { m } = s;
  const left: Point[] = [
    [-531.4, 2],
    [-533.7, 4.4],
    [-535, 6.2],
    [-534.8, 7.9],
    [-533, 9.1],
    [-530, 9.6],
    [-513, 9.6],
  ];
  const right: Point[] = [
    [-513, 15.2],
    [-529, 15.2],
    [-531.8, 15.8],
    [-533.9, 17.2],
    [-535.2, 19.4],
    ROUND,
  ];
  swell(s, left, -0.4, 9.4);
  swell(s, right, -0.4, 10.6);
  for (const [line, y] of [
    [left, 9.4],
    [right, 10.6],
  ] as const) {
    swell(s, line, y + 0.08, y + 1.05, metal("#8fb0ae", 0.2));
    m.run(
      line.map((p): Vec => {
        const [x, z] = s.p(p);
        return [x, y, z];
      }),
      [
        [0.12, -0.14],
        [0.12, 0.08],
        [-0.12, 0.08],
        [-0.12, -0.14],
      ],
      mould,
    );
  }
  // x runs into the cut, from the street to the plaza.
  const [ox, oz] = s.p([-533.4, 12.4]);
  m.at(ox, 0, oz, -Math.PI / 2, () => {
    // Here z points back to the street and x to the south.
    flight(m, [-2.8, -0.2], [-0.4, -15], [0, DECK], paint("#cdbda2", 0.4));
    const dim = metal("#3a4046", 0.2);
    for (const x of [0.75, 2.05]) {
      // The belt below the steps, which move: see living/escalators.ts.
      m.sheet(
        1,
        1,
        (u, v): Vec => [
          x - 0.42 + 0.84 * u,
          DECK - (DECK - 0.05) * v - 0.14,
          -16 + 14.4 * v,
        ],
        metal("#3c4044"),
      );
      for (const e of [-0.6, 0.6])
        m.run(
          [
            [x + e, 0, 1],
            [x + e, 0, -1.8],
            [x + e, DECK, -16],
            [x + e, DECK, -17.5],
          ],
          [
            [0.08, -0.4],
            [0.08, 1],
            [-0.08, 1],
            [-0.08, -0.4],
          ],
          dim,
        );
    }
    m.bar(
      [
        [-1.5, 0.95, -0.4],
        [-1.5, DECK + 0.95, -15],
      ],
      0.035,
      metal("#aab0b2"),
      5,
    );
    m.fine = true;
    // Steel posts with yellow bands before the escalators.
    for (const x of [-0.1, 1.4, 2.8]) {
      m.bar(
        [
          [x, 0, 1.9],
          [x, 0.95, 1.9],
        ],
        0.07,
        metal("#a9adae"),
        8,
      );
      for (const y of [0.55, 0.75])
        m.box([x, y, 1.9], [0.15, 0.09, 0.15], paint("#e6b41e", 0.4));
    }
    m.fine = false;
  });
  adventure(s, left[3], left[4], 1, [
    ["ADVENTURE", 7.4],
    ["ZONE", 6.8],
  ]);
  adventure(s, right[3], right[4], -1, [
    ["NEW LEVEL OF", 7.9],
    ["ADVENTURE", 7.3],
    ["AWAITS", 6.7],
  ]);
}

/** Colours of the sky on the large screen from the top, and its towers from the right. */
const EVENING = [
  "#22346a",
  "#4b4384",
  "#8d4c83",
  "#cf6166",
  "#ef8f52",
  "#f8c26e",
];
const TOWERS: Point[] = [
  [0.9, 6.3],
  [0.5, 7.5],
  [0.7, 6.8],
  [0.35, 8.6],
  [0.8, 6.5],
  [0.6, 7.8],
  [0.9, 6.9],
  [0.45, 9.1],
  [0.2, 11.4],
  [0.45, 8.8],
  [0.8, 7.2],
  [0.6, 8.2],
  [0.7, 6.6],
  [1.4, 5.9],
  [0.6, 6.7],
  [0.8, 7.3],
  [0.9, 6.2],
];

/** Wall of light in a frame of silver lace, over panels of carved wood. */
function screen(s: Site) {
  const { m } = s;
  const [a, b] = [ROUND, INLAND];
  const silver = metal("#c4c7c9", 0.4);
  s.on(a, b, () => {
    pierce(
      m,
      [0, 15.4],
      [-0.4, 5],
      [
        { x: 4.8, w: 3.4, top: 4.75, flat: true, back: wood, deep: 0.25 },
        { x: 10.8, w: 3.4, top: 4.75, flat: true, back: wood, deep: 0.25 },
      ],
      pale,
    );
    panel(m, 0, 15.4, 5, 13.2, 0, pale);
    body(m, [0, 15.4], 13.2, 5, pale);
    m.box([7.7, 13.2, -2.4], [15.6, 0.2, 5.4], mould);
    // The picture changes; here it keeps an evening sky behind a line of towers.
    m.box([7.6, 4.85, 0.45], [14.4, 8.1, 0.8], silver);
    EVENING.forEach((hex, i) => {
      const top = 12.65 - i * 1.05;
      const foot = i === EVENING.length - 1 ? 5.2 : top - 1.05;
      panel(m, 1.5, 13.7, foot, top, 0.87, lamp(hex, 0.8));
    });
    shapeOn(m, circle(5.1, 7.3, 0.62), 0.885, lamp("#fff0c4", 0.9));
    const all = TOWERS.reduce((sum, [w]) => sum + w, 0);
    const line: Point[] = [
      [1.5, 5.2],
      [13.7, 5.2],
    ];
    let x = 13.7;
    for (const [w, h] of TOWERS) {
      line.push([x, h]);
      x -= (w / all) * 12.2;
      line.push([x, h]);
    }
    shapeOn(m, line, 0.9, lamp("#1b2147", 0.7));
    const lace = weave("#e2e4e4", "#7f878b", 0.42, 0.4);
    panel(m, 13.85, 14.7, 5, 12.8, 0.88, lace);
    panel(m, 0.5, 1.35, 5, 12.8, 0.88, lace);
  });
}

/** Al Gharbi Street: tall doors of carved wood under pairs of blue windows. */
function sideStreet(s: Site) {
  const { m } = s;
  const [a, b] = [ROUND, INLAND];
  const doors = Array.from({ length: 9 }, (_, i) => 18.4 + i * 5);
  s.on(a, b, () => {
    pierce(
      m,
      [15.4, 62],
      [-0.4, 6.4],
      doors.map((x) => ({
        x,
        w: 2.2,
        top: 5.3,
        point: 1,
        back: wood,
        deep: 0.3,
      })),
      pale,
    );
    const pairs = doors
      .filter((_, i) => i % 3 !== 2)
      .flatMap((x) => [x - 0.75, x + 0.75]);
    pierce(
      m,
      [15.4, 62],
      [6.4, 10.4],
      pairs.map((x) => pierceWindow(x, 0.95, 7.1, 9.4, 1)),
      pale,
    );
    m.box([38.7, 10.4, 0], [46.8, 0.26, 0.5], mould);
    body(m, [15.4, 62], 10.4, 5, pale);
    for (const [x, w, h] of [
      [33, 6, 1.5],
      [33, 3, 2.3],
      [54, 5, 1.2],
    ])
      m.box([x, 10.5, -1.2], [w, h, 2.4], pale);
    m.box([33, 12.8, -1.2], [3.4, 0.2, 2.8], mould);
    m.box([38.7, -0.4, 0.06], [46.6, 1, 0.14], plinth);
  });
}

/** From the swelling wall to the trellis of Pickl. */
function firstShops(s: Site) {
  const { m } = s;
  const [a, b] = [BEND, FIRST];
  const steel = paint("#666d78", 0.4);
  s.on(a, b, () => {
    pierce(
      m,
      [at(19), at(10.2)],
      [-0.4, 9.4],
      [
        {
          x: at(13.6),
          w: 2.6,
          top: 5.6,
          back: shop("#191a1c", "#fff2dc", 1.3, 5.6, 81),
          deep: 0.5,
        },
      ],
      steel,
      0.1,
    );
    // Cream piers on stone feet, tall round arches of empty shops.
    pierce(
      m,
      [at(38), at(19)],
      [-0.4, 8.2],
      [34.8, 30.6, 24].map((t, i) => ({
        x: at(t),
        w: i === 2 ? 3.6 : 1.7,
        top: i === 2 ? 6 : 5.1,
        back: shop("#1c1b1b", "#f6d6d6", i === 2 ? 1.8 : 1.7, 6, 82 + i),
        deep: 0.75,
      })),
      cream,
    );
    for (const [t, w] of [
      [34.8, 1.7],
      [30.6, 1.7],
      [24, 3.6],
    ]) {
      m.box([at(t), 2.7, -0.35], [w, 0.95, 0.12], black);
      m.box(
        [at(t) - (w > 2 ? 1.1 : 0), 1.75, -0.35],
        [Math.min(w, 1.5), 0.9, 0.12],
        claret,
      );
    }
    for (const t of [36.6, 32.7, 27.8, 20.6])
      m.box([at(t), -0.4, 0.06], [1.1, 1.2, 0.2], plinth);
    m.box([at(28.5), 8.2, -0.05], [19, 0.3, 0.6], mould);
    pane(m, [at(38), at(10.2)], 9.4, -0.3);
    panel(m, at(38), at(19), 8.5, 9.4, -0.2, cream);
    body(m, [at(38), at(10.2)], 9.3, 0.5, cream, -0.25);
  });
  s.sign(a, b, at(13.6), 6.5, "Construct", {
    high: 0.62,
    color: "#ffffff",
    out: 0.16,
  });
  s.sign(a, b, at(23), 2.2, "JBR", {
    high: 0.34,
    color: "#f3dfe0",
    out: -0.26,
  });
  s.sign(a, b, at(30.6), 2.2, "JBR", {
    high: 0.3,
    color: "#f3dfe0",
    out: -0.26,
  });
}

/** Pickl behind green wires, Tim Hortons in red and cream. */
function eateries(s: Site) {
  const { m } = s;
  const [a, b] = [BEND, FIRST];
  s.on(a, b, () => {
    const doors = [47.4, 41.4].map(
      (t, i): Arch => ({
        x: at(t),
        w: 3,
        top: 5.5,
        back: shop("#141516", "#f0ddff", 1.5, 5.5, 86 + i),
        deep: 0.5,
      }),
    );
    pierce(m, [at(50.6), at(38)], [-0.4, 9.2], doors, cream);
    // Trellis of green wires, half a metre from bar to bar.
    const wire = metal("#1f7f63", 0.3);
    m.fine = true;
    for (let t = 38.3; t < 50.6; t += 0.52)
      m.box([at(t), 0.4, 0.22], [0.035, 8.9, 0.035], wire);
    for (let y = 0.6; y < 9.2; y += 0.52)
      m.box([at(44.3), y, 0.22], [12.4, 0.035, 0.035], wire);
    m.fine = false;
    m.box([at(44.3), 9.2, 0.1], [12.8, 0.18, 0.4], paint("#15806a", 0.4));
    m.box([at(47.4), 3, -0.3], [2.9, 0.5, 0.1], black);
    m.box([at(41.4), 3, -0.3], [2.9, 0.5, 0.1], black);
    neon(
      m,
      [
        [at(48.4), 3.75, -0.25],
        [at(46.4), 3.75, -0.25],
      ],
      "#c738d8",
      0.05,
    );
    neon(
      m,
      [
        [at(42.4), 3.75, -0.25],
        [at(40.4), 3.75, -0.25],
      ],
      "#c738d8",
      0.05,
    );
    // Tim Hortons: a red field above with an edge of falling leaves.
    const [x0, x1] = [at(62), at(50.6)];
    const blush = paint("#eed8c6", 0.5);
    const field = paint("#a5333a", 0.6);
    const arches = [58.7, 53.9].map(
      (t, i): Arch => ({
        x: at(t),
        w: 2.7,
        top: 5.3,
        back: shop("#1d1718", "#ffd6a8", 1.35, 5.3, 88 + i),
        deep: 0.9,
        reveal: paint("#971f28", 0.8),
      }),
    );
    pierce(m, [x0, x1], [-0.4, 6.7], arches, blush, 0.12);
    panel(m, x0, x1, 6.7, 9, 0.12, field);
    for (const x of [x0, x1]) m.box([x, -0.4, 0], [0.04, 9.4, 0.26], field);
    m.box([(x0 + x1) / 2, 9, 0.02], [x1 - x0 + 0.1, 0.2, 0.4], field);
    const leaf = (x: number, y: number, r: number, look = field) =>
      shapeOn(
        m,
        [
          [0, 1],
          [0.22, 0.6],
          [0.46, 0.72],
          [0.42, 0.28],
          [0.92, 0.3],
          [0.6, -0.1],
          [0.7, -0.42],
          [0.12, -0.34],
          [0.05, -0.8],
          [-0.05, -0.8],
          [-0.12, -0.34],
          [-0.7, -0.42],
          [-0.6, -0.1],
          [-0.92, 0.3],
          [-0.42, 0.28],
          [-0.46, 0.72],
          [-0.22, 0.6],
        ].map(([u, v]): Point => [x + u * r, y + v * r]),
        0.135,
        look,
      );
    for (let i = 0; i < 15; i++)
      leaf(
        x0 + 0.5 + i * 0.75,
        6.62 - ((i * 7) % 5) * 0.16,
        0.26 + (i % 3) * 0.05,
      );
    m.fine = true;
    for (let i = 0; i < 13; i++)
      leaf(
        x0 + 0.5 + ((i * 3.7) % 10.6),
        1.4 + ((i * 1.31) % 4.7),
        0.2,
        i % 2 ? field : paint("#7f5a45", 0.4),
      );
    m.fine = false;
    m.at(0, 0, 0.35, 0, () => leaf(at(56.3), 4.9, 0.78, lamp("#c8202b", 0.8)));
    body(m, [at(62), at(38)], 9, 4, cream, -0.4);
    pane(m, [at(62), at(38)], 9.3, -0.5);
  });
  s.sign(a, b, at(47.4), 6.35, "Pickl.", {
    high: 0.85,
    color: "#fbfaf2",
    out: 0.42,
  });
  s.sign(a, b, at(41.4), 6.7, "بيكل", { high: 1, color: "#fbfaf2", out: 0.42 });
  s.sign(a, b, at(59.2), 7.9, "Tim Hortons", {
    high: 0.5,
    color: "#ffe9e4",
    out: 0.16,
  });
  s.sign(a, b, at(53.4), 7.95, "تيم هورتنز", {
    high: 0.62,
    color: "#ffe9e4",
    out: 0.16,
  });
  s.sign(a, b, at(56.3), 4.9, "Tims", {
    high: 0.24,
    color: "#ffffff",
    out: 0.5,
  });
}

/** Large posters in calm tones. */
export const facadeOf = (t: number) =>
  paint(t > 95 ? "#3a3a3c" : "#7a6a60", 0.6);

export function baharFront() {
  const s = new Site(MIDDLE, 420);
  climb(s);
  screen(s);
  sideStreet(s);
  firstShops(s);
  eateries(s);
  hotelDoor(s);
  sunglasses(s);
  exchange(s);
  overhang(s);
  bank(s);
  noodles(s);
  return s.build(260);
}
