// What stands on the promenade of the Dubai Mall all year, placed after
// pictures: terraces, seats, carts, horses, letters, planters and bollards.
import type * as THREE from "three";
import { leaf, type Model, metal, paint, turned, type Vec } from "./coat";
import { EAST, EAST_EDGE, WEST, WEST_EDGE } from "./dubai-mall-lines";
import type { Point } from "./kit";
import { goldenHorse } from "./lake-horse";
import { groundAt, placedRich, plane, slab } from "./lake-kit";
import { lakeLetters } from "./lake-letters";
import { footbridge, pavilion, ramp } from "./lake-public";
import { eastTerrace, UP, westTerrace } from "./lake-terrace";
import {
  beside,
  graniteSeat,
  oliveSeat,
  on,
  palmLights,
  pebble,
  vendor,
} from "./lake-things";
import { planter } from "./street-green";
import { parasol, type Street, terrace } from "./street-kit";

const HEDGE = leaf("#567a38");
const STEEL = metal("#a9afb0", 0.25);
const WHITE = paint("#eceae4", 0.6);

/** The mapped palms along the mall, see also sites/lake.json. */
const PALMS: Point[] = [
  [433, 206],
  [425, 202],
  [418.2, 196.9],
  [410.7, 192.2],
  [401.9, 187],
  [394.5, 182.1],
  [386.6, 178.7],
  [378.5, 174.7],
  [371.1, 172],
  [361.5, 169.1],
  [299.3, 121.8],
  [297.8, 113.7],
  [293.8, 106.2],
  [288.3, 98.2],
  [283.7, 91.6],
  [278, 85.5],
  [272.9, 78.2],
  [266.8, 71.5],
  [259.9, 65.2],
  [252.7, 59.3],
  [197.1, 60.3],
  [176.9, 65.3],
  [165.8, 64.7],
  [149.3, 74.7],
  [140.7, 81.2],
];

const turnTo = ([ax, az]: Point, [bx, bz]: Point) =>
  Math.atan2(bx - ax, bz - az);

/** West of the bridge: from the white box to the hall with the golden net. */
function west(m: Street) {
  westTerrace(m);
  for (const p of PALMS.slice(10, 20)) palmLights(m, p);
  // Blocks of granite in the middle of the walk, 6 m before the steps.
  for (let u = 14; u < 108; u += 18) {
    const [t, n] = [WEST.along(u), WEST.at(u, WEST_EDGE(u) + 6)];
    graniteSeat(m, n, Math.atan2(-t[1], t[0]));
  }
  // Under the golden net: tables behind steel troughs of yellow flowers.
  const [cx, cz] = [339.2, 125.2];
  const at = (deg: number, r: number): Point => {
    const a = (deg * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
  };
  for (const [from, to, seed] of [
    [163, 134, 21],
    [108, 80, 22],
  ]) {
    const arc = (r: number) =>
      Array.from({ length: 7 }, (_, i) => at(from + ((to - from) * i) / 6, r));
    terrace(m, [...arc(37.6), ...arc(33).reverse()], {
      y: on(at((from + to) / 2, 35))[1],
      seed,
      sets: [
        {
          seats: 4,
          chair: { kind: "wood", color: "#3a2a22" },
          table: { shape: "square", size: 0.75 },
        },
      ],
      gap: 0.9,
    });
    const n = 7;
    for (let i = 0; i < n; i++) {
      const deg = from + ((to - from) * (i + 0.5)) / n;
      const p = at(deg, 38.6);
      planter(m, on(p), turnTo([cx, cz], p), {
        long: 2,
        deep: 0.55,
        high: 0.85,
        color: "#74797b",
        plants: ["flowers"],
        petals: ["yellow"],
        tall: 0.4,
        seed: seed + i,
      });
    }
  }
  for (const deg of [104, 95, 86]) {
    const p = at(deg, 40.4);
    parasol(m, on(p), turnTo([cx, cz], p) + Math.PI, {
      color: "#c31f2b",
      wide: 3.4,
      high: 2.5,
      stand: "arm",
    });
  }
  vendor(m, beside([226, 82], 3).p, beside([226, 82], 3).turn, {
    body: "#f0eadb",
    roof: "#f4f0e6",
    words: "TURKISH ICE CREAM",
    ink: "#ffffff",
    sign: "cone",
  });
}

/** East of the bridge, up to the hall on the square. */
function east(m: Street) {
  eastTerrace(m);
  for (const p of PALMS.slice(0, 10)) palmLights(m, p);
  for (const [u, raised] of [
    [27.5, true],
    [43.5, false],
  ] as [number, boolean][]) {
    const [x, z] = EAST.at(u, EAST_EDGE(u) - 3.4);
    const t = EAST.along(u);
    const y = groundAt(x, z) + UP;
    // Both look over the walk, a little to one side.
    goldenHorse(m, [x, y, z], Math.atan2(-t[1], t[0]) - 0.6, raised);
  }
  for (const near of [
    [352, 189],
    [366, 192],
  ] as Point[]) {
    const { p, turn } = beside(near, 3);
    vendor(m, p, turn, {
      body: "#efe2b6",
      roof: "#efe2b6",
      words: near[0] < 360 ? "ACAI & MANGO" : "FRESH JUICE",
      ink: "#fff6d8",
      sign: "cup",
      disc: "#e2a52c",
    });
  }
}

/** The dark field before the main entrance, and the walk to the west of it. */
function entrance(m: Street) {
  for (const p of PALMS.slice(20)) palmLights(m, p);
  (
    [
      [205, 58],
      [213, 62.5],
      [186, 62],
      [171, 59],
    ] as Point[]
  ).forEach((p, i) => {
    oliveSeat(m, p, i + 3);
  });
  for (let i = 0; i < PALMS.slice(20).length - 1; i++) {
    const [p, q] = PALMS.slice(20 + i, 22 + i);
    const mid: Point = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    graniteSeat(m, mid, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), true);
  }
  for (const [x, z, turn] of [
    [97, 115, 0.4],
    [94, 118, 1.7],
    [99.5, 118.6, 2.6],
  ])
    pebble(m, [x, z], turn);
  const coffee = beside([125, 101], 3);
  vendor(m, coffee.p, coffee.turn, {
    body: "#f3f1ea",
    roof: "#f3f1ea",
    words: "COFFEE",
    ink: "#ffd35a",
    sign: "cup",
  });
}

/** Planters and bollards that keep cars out of the heart square. */
function bollards(m: Model) {
  m.fine = true;
  const [p, q]: Point[] = [
    [440.5, 214],
    [431.5, 243],
  ];
  for (let i = 0; i <= 13; i++) {
    const t = i / 13;
    const [x, y, z] = on([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    const tube = (r: number, y0: number, y1: number, look: typeof STEEL) => {
      const line: Vec[] = [
        [x, y0, z],
        [x, y1, z],
      ];
      m.bar(line, r, look, 10);
    };
    if (i % 2) tube(0.16, y, y + 0.95, STEEL);
    else {
      turned(
        m,
        [x, y, z],
        [
          [0.42, 0],
          [0.62, 0.3],
          [0.64, 0.8],
          [0.52, 0.82],
        ],
        WHITE,
        12,
      );
      tube(0.5, y + 0.7, y + 0.98, HEDGE);
    }
  }
  m.fine = false;
}

export const SHORE_AT: Point = [385, 205];
/** The square with the letters, the pavilion behind it and the footbridge. */
export const lakeWalk = () =>
  placedRich(SHORE_AT, 200, (m) => {
    lakeLetters(m);
    bollards(m);
    // Hedges between the cove and the gardens of Old Town.
    const cove = plane([328, 291.5], [306, 288]);
    slab(m, cove, [0, cove.l, 1.6, 3, -0.4, 1.4], HEDGE);
    slab(m, plane([351, 273.5], [346, 285]), [0, 12, 2, 3.4, -0.4, 1.2], HEDGE);
    pavilion(m);
    footbridge(m);
    ramp(m);
  });

type Part = [string, () => THREE.Group, Point];
const [WEST_AT, EAST_AT, ENTRANCE_AT]: Point[] = [
  [285, 105],
  [408, 190],
  [170, 65],
];
export const walkThings: Part[] = [
  [
    "Terraces of the Dubai Mall west of the bridge",
    () => placedRich(WEST_AT, 110, west),
    WEST_AT,
  ],
  [
    "Terraces of the Dubai Mall east of the bridge",
    () => placedRich(EAST_AT, 110, east),
    EAST_AT,
  ],
  [
    "Seats before the main entrance of the Dubai Mall",
    () => placedRich(ENTRANCE_AT, 110, entrance),
    ENTRANCE_AT,
  ],
];
