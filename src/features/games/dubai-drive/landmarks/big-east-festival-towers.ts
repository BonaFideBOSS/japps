// The towers of Dubai Festival City: InterContinental, Festival Tower, Crowne
// Plaza and Holiday Inn. Shapes after photographs of 2018 to 2023, heights
// after the length of their shades on the satellite picture of 13 December 2026.
import { FESTIVAL, FESTIVAL_GROUND, festivalMall } from "./big-east-festival";
import {
  arc,
  DARK,
  Front,
  mass,
  PALE,
  type Place,
  place,
  shopGlass,
  UNIT,
  WHITE,
  words,
} from "./big-east-kit";
import {
  type Finish,
  facade,
  louvres,
  type Model,
  paint,
  paved,
  type Vec,
} from "./coat";
import { swell } from "./emirates-mall-kit";
import type { Point } from "./kit";
import type { Street } from "./street-core";
import { near } from "./street-kit";

const RING_WHITE = paint("#d6d8d4", 0.12);
const STONE = paved("#cbbfae", 1.6, 0.8);
const BROWN = louvres("#5a463c", 3, 0.5);
const GREEN_GLASS = facade("#a9bcba", "#3390a6", {
  pane: 1.6,
  storey: 4.1,
  band: 0.06,
  pier: 0.05,
  depth: 0,
});
const PUNCHED = facade("#e3e1d9", "#2b454e", {
  pane: 2.9,
  storey: 3.6,
  band: 0.46,
  pier: 0.46,
  depth: 0.25,
});

/** A band that stands out all round a body. */
const ledge = (
  m: Model,
  ring: Point[],
  y: number,
  high: number,
  out: number,
  finish: Finish,
) => {
  const p = swell(ring, out);
  m.tower(
    [
      { y, p: ring },
      { y: y + 0.01, p },
      { y: y + high, p },
      { y: y + high + 0.01, p: ring },
    ],
    finish,
    null,
  );
};

/** White slab under an arched top with a drum of glass round its western end. */
function interContinental(m: Street) {
  // Along the slab from west to east, and out of its northern face.
  const [ax, az] = [0.961, -0.276];
  const at = (s: number, d: number): Point => [
    -185 + ax * s + az * d,
    -127 + az * s - ax * d,
  ];
  const [half, thick] = [30, 6.5];
  const high = (s: number) => {
    const t = (s + half) / (2 * half);
    return t < 0.16
      ? 146 - (0.16 - t) * 14
      : 117 + 29 * Math.sqrt(Math.max(1 - ((t - 0.16) / 0.9) ** 2, 0));
  };
  const n = 14;
  const face = (d: number, back: boolean) =>
    m.sheet(
      n,
      1,
      (u, v) => {
        const s = (back ? 1 - 2 * u : 2 * u - 1) * half;
        const [x, z] = at(s, d);
        return [x, -2 + (high(s) + 2) * v, z];
      },
      PUNCHED,
    );
  face(thick, true);
  face(-thick, false);
  m.sheet(
    n,
    1,
    (u, v) => {
      const s = (2 * u - 1) * half;
      const [x, z] = at(s, (1 - 2 * v) * thick);
      return [x, high(s), z];
    },
    RING_WHITE,
    [60, 13],
  );
  const west = new Front(m, at(-half, thick), at(-half, -thick));
  west.flat(RING_WHITE, 0, 13, -2, high(-half));
  west.done();
  // Lifts behind glass at the eastern end.
  const east = [
    at(half - 1, 7.4),
    at(half + 7, 7.4),
    at(half + 7, -7.4),
    at(half - 1, -7.4),
  ];
  m.tower(
    [
      { y: -2, p: east },
      { y: 105, p: east },
    ],
    GREEN_GLASS,
    UNIT,
  );
  // Three quarters of a drum: the slab stands free where the fourth is missing.
  const mid = at(-14, -2);
  const drum = [...arc(mid, 27, 254, -16, 30), mid];
  m.tower(
    [
      { y: 18, p: drum },
      { y: 111, p: drum },
    ],
    GREEN_GLASS,
    UNIT,
  );
  // Terrace of the restaurants: a ring on white columns above the garden.
  mass(m, arc([-192, -134], 38.5, 0, 345, 23), -4, 6.6, STONE, PALE);
  mass(m, arc(mid, 23.5, 0, 345, 23), 6, 18.2, shopGlass("#cfd2cf"), PALE);
  ledge(m, arc(mid, 27, 0, 345, 23), 15.8, 2.4, 0.8, WHITE);
  near(m, () => {
    for (let y = 30.3; y < 111; y += 12.3)
      m.run(
        arc(mid, 27, 254, -16, 24).map(([x, z]): Vec => [x, y, z]),
        [
          [0, 0.7],
          [0.7, 0.7],
          [0.7, 0],
          [0, 0],
        ],
        RING_WHITE,
      );
    for (let i = 0; i < 12; i++) {
      const [x, z] = arc(mid, 26.4, i * 30, 360, 1)[0];
      m.box([x, 6, z], [1.9, 10, 1.9], WHITE, (-i * Math.PI) / 6);
    }
    // Dark strip of windows in the narrow end of the slab.
    west.flat(BROWN, 4, 9, 22, 138, 0.05);
    west.done();
    const north = new Front(m, at(half, thick), at(-half, thick));
    const south = new Front(m, at(-half, -thick), at(half, -thick));
    const look = { color: "#5a4a3a", light: "back", high: 1.7 } as const;
    words(m, north, "INTERCONTINENTAL", 50.5, 137.3, look);
    words(m, north, "إنتركونتيننتال", 50.5, 140.4, look);
    words(m, south, "INTERCONTINENTAL", 9.5, 137.3, look);
    words(m, south, "إنتركونتيننتال", 9.5, 140.4, look);
  });
}

/** Offices: a bow of glass to the east, white bands and a frame to the west. */
function festivalTower(m: Street) {
  const glass = facade("#b7c8cb", "#52a9c0", {
    pane: 4.9,
    storey: 12.3,
    band: 0.028,
    pier: 0.03,
    depth: 0,
  });
  const bands = facade("#dcdcd6", "#2f7d98", {
    pane: 4.6,
    storey: 4.1,
    band: 0.48,
    pier: 0.03,
    depth: 0.12,
  });
  const body: Point[] = [
    [-156.5, -204.3],
    [-154.4, -209.6],
    [-151.7, -220.6],
    [-151.2, -232],
    [-151.8, -237.7],
    [-154.7, -248.7],
    [-134.5, -256.1],
    [-130.6, -241],
    [-129.7, -233.3],
    [-129.7, -225.4],
    [-131.8, -210],
    [-137, -195.3],
  ];
  m.tower(
    [
      { y: 5, p: body },
      { y: 142, p: body },
    ],
    glass,
    UNIT,
  );
  m.tower(
    [
      { y: -2, p: swell(body, -2.4) },
      { y: 5, p: swell(body, -2.4) },
    ],
    shopGlass("#c2c5c2"),
    null,
  );
  const banded: Point[] = [
    [-158.6, -204.6],
    [-153.4, -219],
    [-152.9, -234],
    [-157.2, -249.8],
    [-150, -252.6],
    [-147, -232],
    [-150, -200.6],
  ];
  m.tower(
    [
      { y: 5, p: banded },
      { y: 126, p: banded },
    ],
    bands,
    PALE,
  );
  // A tall white frame with a hollow face stands before the lower two thirds.
  const f = new Front(m, [-160.6, -231], [-160.4, -202]);
  const high = 92;
  m.sheet(
    8,
    1,
    (u, v) =>
      f.at(
        2 + u * (f.long - 4),
        6 + v * (high - 8),
        -3.2 * Math.sin(u * Math.PI),
      ),
    bands,
    [f.long - 4, high - 8],
  );
  f.block(RING_WHITE, 0, 2, 4, high, 0.6, -6);
  f.block(RING_WHITE, f.long - 2, f.long, 4, high, 0.6, -6);
  f.block(RING_WHITE, 0, f.long, high - 2.4, high, 0.6, -6);
  f.done();
  near(m, () => {
    for (const y of [58, 116]) ledge(m, banded, y, 4, 0.25, BROWN);
    for (let i = 0; i < 9; i++) {
      const [x, z] = body[(i + 6) % 12];
      m.box([x, -2, z], [1.4, 7, 1.4], WHITE);
    }
  });
}

/** Hotel with long white balconies, bowed towards the creek. */
function crownePlaza(m: Street) {
  const body: Point[] = [
    [-270.9, -175.4],
    [-280.3, -186.6],
    [-287.8, -200.3],
    [-292.2, -214],
    [-293.8, -230],
    [-293.2, -242],
    [-291.1, -252.8],
    [-274.6, -248.8],
    [-272.4, -236],
    [-271.3, -219.5],
    [-265.4, -203.5],
    [-258.4, -186.9],
  ];
  const [foot, top] = [13.5, 78];
  m.tower(
    [
      { y: foot, p: body },
      { y: top, p: body },
    ],
    facade("#e1e0da", "#2b6c78", {
      pane: 3.8,
      storey: 3.55,
      band: 0.36,
      pier: 0.03,
      depth: 0.4,
    }),
    null,
  );
  // Dark storey with the name below a lid that reaches far out.
  m.tower(
    [
      { y: top, p: swell(body, -0.8) },
      { y: top + 3.8, p: swell(body, -0.8) },
    ],
    DARK,
    null,
  );
  const lid = swell(body, 2.8);
  m.tower(
    [
      { y: top + 3.8, p: lid },
      { y: top + 4.7, p: swell(body, 3.2) },
    ],
    PALE,
    PALE,
  );
  m.plate({ y: top + 3.79, p: lid }, PALE);
  near(m, () => {
    // Balconies on the bow in the west and at both ends, none on the glass.
    const bow = [body[0], ...body.slice(1, 7)];
    for (let y = foot + 3.55; y < top; y += 3.55)
      m.run(
        bow.map(([x, z]): Vec => [x, y, z]),
        [
          [0, 0],
          [-1.7, 0],
          [-1.7, 1.15],
          [0, 1.15],
        ]
          .map(([a, b]): Point => [-a, b])
          .reverse(),
        WHITE,
      );
    const north = new Front(m, body[7], body[6]);
    north.flat(GREEN_GLASS, 0.4, north.long - 0.4, foot, top, 0.1);
    north.done();
    const east = new Front(m, body[10], body[8]);
    const look = {
      color: "#cdb9d6",
      light: "front",
      high: 1.5,
      strong: 0.7,
    } as const;
    words(m, east, "CROWNE PLAZA", 21, top + 1.9, look, -0.7);
    const creek = new Front(m, body[5], body[2]);
    words(m, creek, "CROWNE PLAZA", 21, top + 1.9, look, 3.4);
  });
  // Two storeys of striped stone; towards the creek a long front of glass.
  const base: Point[] = [
    [-252, -168],
    [-271, -157],
    [-292, -170],
    [-307, -192],
    [-313, -216],
    [-313, -246],
    [-304, -262],
    [-262, -262],
    [-255, -230],
    [-246, -196],
  ];
  mass(m, base, -4, 12.6, paved("#8f8178", 2.4, 1.2), PALE);
  near(m, () => {
    for (let i = 1; i < 5; i++) {
      const f = new Front(m, base[i + 1], base[i]);
      f.windows(GREEN_GLASS, 0.4, f.long - 0.4, -1, 11.6, 0.3);
      for (let s = 1.5; s < f.long; s += 3)
        f.block(WHITE, s, s + 0.16, -1, 12, 1, 0.3);
      f.done();
    }
  });
}

/** White hotel tower with tall blue windows in groups. */
function holidayInn(m: Street) {
  const body: Point[] = [
    [569.5, -42.8],
    [565.5, 37],
    [589.9, 38.2],
    [593.9, -41.6],
  ];
  const [foot, top] = [9, 70];
  const wall = paint("#e6e5e0", 0.15);
  m.tower(
    [
      { y: 0, p: body },
      { y: top, p: body },
    ],
    wall,
    null,
  );
  m.tower(
    [
      { y: top, p: swell(body, -0.6) },
      { y: top + 4, p: swell(body, -0.6) },
    ],
    facade("#cfcfca", "#2d568c", {
      pane: 5,
      storey: 4,
      band: 0.1,
      pier: 0.12,
      depth: 0.1,
    }),
    null,
  );
  const lid = swell(body, 2.6);
  m.tower(
    [
      { y: top + 4, p: lid },
      { y: top + 5, p: lid },
    ],
    UNIT,
    PALE,
  );
  m.plate({ y: top + 3.99, p: lid }, UNIT);
  const blue = facade("#3d6da6", "#2b5488", {
    pane: 1.4,
    storey: 3.4,
    band: 0.05,
    pier: 0.05,
    depth: 0,
  });
  const podium: Point[] = [
    [599, -55.7],
    [565.2, -56.7],
    [561.7, -0.5],
    [553, -0.9],
    [551.7, 28.1],
    [520.8, 23.5],
    [513.2, 37.1],
    [514.3, 45.7],
    [541.3, 43.3],
    [566.2, 38.2],
    [600.2, 39.7],
    [604, -45.1],
  ];
  mass(
    m,
    podium,
    0,
    foot + 3,
    facade("#d9d7d0", "#2f5f97", {
      pane: 2,
      storey: 1.6,
      band: 0.4,
      pier: 0.02,
      depth: 0.05,
    }),
    PALE,
  );
  near(m, () => {
    const walls = [
      new Front(m, body[0], body[1]),
      new Front(m, body[2], body[3]),
    ];
    for (const f of walls) {
      const n = 26;
      const w = (f.long - 5) / n;
      for (let i = 0; i < n; i++) {
        const s = 2.5 + i * w;
        for (let k = 0; k < 5; k++) {
          // Three storeys of tall windows, then two of small square ones.
          const y = foot + 4 + k * 11.6;
          const shift = i > 8 && i < 18 && k % 2 ? 4.6 : 0;
          f.flat(blue, s + 0.8, s + 2, y + shift, y + shift + 6.6, 0.05);
          for (const h of shift ? [0.4, 2.6] : [7.6, 9.8])
            f.flat(blue, s + 0.8, s + 2, y + h, y + h + 1.2, 0.05);
        }
      }
      const look = { color: "#2fae4b", light: "front", strong: 0.9 } as const;
      words(
        m,
        f,
        "Holiday Inn",
        f.long * 0.36,
        top + 2,
        { ...look, high: 1.9, font: "round" },
        2.8,
      );
      words(
        m,
        f,
        "هوليداي إن",
        f.long * 0.66,
        top + 2,
        { ...look, high: 1.9 },
        2.8,
      );
      f.done();
    }
    for (const [a, b] of [
      [body[3], body[0]],
      [body[1], body[2]],
    ]) {
      const f = new Front(m, a, b);
      f.flat(blue, f.long / 2 - 1.4, f.long / 2 + 1.4, foot, top, 0.08);
      f.done();
    }
  });
}

export const festivalTowers: Place = place(
  "Towers of Dubai Festival City",
  FESTIVAL,
  FESTIVAL_GROUND,
  (m) => {
    interContinental(m);
    festivalTower(m);
    crownePlaza(m);
    holidayInn(m);
  },
  1300,
);
export const festivalParts: Place[] = [festivalMall, festivalTowers];
