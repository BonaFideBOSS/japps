// The Walk and The Beach: bands of dark setts, black lanterns, kiosks and
// flags along the street; running track, lamps, huts and umbrellas by the sea.
import * as THREE from "three";
import { planks } from "./blue-skin";
import {
  type Finish,
  fabric,
  facade,
  lamp,
  Model,
  oval,
  paint,
  paved,
  turned,
  type Vec,
} from "./coat";
import { around, outward, PLAN, square } from "./jbr-kit";
import { JBR_PLACES } from "./jbr-places";
import { PLAZA, PROMENADE, SAND, TRACK, WALK } from "./jbr-walk-data";
import type { Point } from "./kit";
import { clipped, dress } from "./marina-walk-skin";

const place = ([x, z]: Point): Point => [x + PLAN[0], z + PLAN[1]];

/** Spots every `step` metres along a line, with the way's direction there. */
function spots(line: Point[], step: number, start = step / 2) {
  const out: { at: Point; dir: Point }[] = [];
  let next = start;
  let run = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!l) continue;
    const dir: Point = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    while (next <= run + l) {
      const t = next - run;
      out.push({ at: [a[0] + dir[0] * t, a[1] + dir[1] * t], dir });
      next += step;
    }
    run += l;
  }
  return out;
}

/**
 * Where the ground falls along a stretch: z in the plan, and metres above the
 * ground at the middle of that stretch. The others are level.
 */
const FALLS: Record<string, Point[] | undefined> = {
  // biome-ignore format: a line of heights
  Shams: [[475, -0.54], [487, -0.46], [505, -0.33], [532, -0.27], [550, -0.16], [577, -0.09], [596, 0], [612, 0.08], [620, 0.1]],
};
function fall(line: Point[] | undefined, z: number) {
  if (!line) return 0;
  let i = 1;
  while (i < line.length - 1 && z > line[i][0]) i++;
  const [a, b] = [line[i - 1], line[i]];
  const t = Math.min(Math.max((z - a[0]) / (b[0] - a[0]), 0), 1);
  return a[1] + (b[1] - a[1]) * t;
}

/** Strip between two distances to the right of a line, on ground of height `up`. */
const strip = (
  m: Model,
  line: Point[],
  x0: number,
  x1: number,
  y: number,
  look: Finish,
  up: (p: Point) => number = () => 0,
  /** Which way its end runs, if that is not square. */
  way?: Point,
) =>
  m.run(
    line.map(([x, z]): Vec => [x, y + up([x, z]), z]),
    [
      [x1, 0],
      [x0, 0],
    ],
    look,
    way && [undefined, behind(line, way)],
  );

/** A line and the way of the street on which it ends, both in the plan. */
interface End {
  line: Point[];
  way: Point;
}
/**
 * Where a stretch meets another street, its carriageway ends along the kerb of
 * that street, and the wide footway at the back of the pavement there.
 */
const MOUTHS: Record<string, { lane: End; walk: End } | undefined> = {
  Shams: {
    lane: {
      // biome-ignore format: a line of places
      line: [[-968.6, 468.5], [-1081.7, 600.1], [-1110, 631.2], [-1116.36, 636.31]],
      way: [-0.9991, 0.0434],
    },
    walk: {
      line: [
        [-968.6, 468.5],
        [-1081.7, 600.1],
        [-1112.03, 633.43],
      ],
      way: [-0.9938, -0.1112],
    },
  },
};
/** One metre to the right of the last piece of a line. */
function rightOf(line: Point[]): Point {
  const [p, q] = line.slice(-2);
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [(p[1] - q[1]) / l, (q[0] - p[0]) / l];
}
/** A point behind a line from which the mitre at its end runs along `way`. */
function behind(line: Point[], [u, v]: Point): Vec {
  const [x, z] = line[line.length - 1];
  const [rx, rz] = rightOf(line);
  const k = 2 * (rx * u + rz * v);
  return [x + k * v - rz, 0, z - k * u + rx];
}
/** Places on the slanted end of a line, so many metres to its right. */
function onEnd(line: Point[], [u, v]: Point) {
  const [x, z] = line[line.length - 1];
  const [rx, rz] = rightOf(line);
  const l = 1 / (rx * u + rz * v);
  return (off: number): Point => [x + u * l * off, z + v * l * off];
}
/** Metres that a place lies before the street on which a line ends. */
const before = ({ line, way: [u, v] }: End, [x, z]: Point) => {
  const [a, b] = line[line.length - 1];
  return (z - b) * u - (x - a) * v;
};

/** A line with a point every few metres, but for the last `whole` metres. */
const bending = (line: Point[], whole = 0) =>
  line.flatMap((p, i): Point[] => {
    const q = line[i + 1];
    if (!q) return [p];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const free = Math.max(l - (i === line.length - 2 ? whole : 0), 0);
    const n = Math.max(Math.ceil(free / 6), 1);
    return Array.from({ length: n }, (_, j) => {
      const t = (free * j) / (n * l);
      return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    });
  });

const black = paint("#1c1f1e", 0.05);
const setts = paved("#4c4e52", 0.18, 0.18, 0.25);
const pale = paved("#75726b", 0.18, 0.18, 0.25);
const granite = paved("#9d9a92", 0.9, 0.4, 0.3);

/** Black cast-iron lamp with two lanterns on curved arms. */
function lantern(m: Model, [x, z]: Point, turn: number, y = 0) {
  m.at(x, y, z, turn, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 0.9, 0],
      ],
      0.17,
      black,
      6,
      0.12,
    );
    m.bar(
      [
        [0, 0.9, 0],
        [0, 4.6, 0],
      ],
      0.075,
      black,
      5,
    );
    m.box([0, 2.9, 0], [0.26, 0.22, 0.26], black);
    for (const s of [-1, 1]) {
      m.bar(
        [
          [0, 3.7, 0],
          [s * 0.42, 4.05, 0],
          [s * 0.72, 4.55, 0],
        ],
        0.04,
        black,
        4,
      );
      // Glass between a cap and a small dish.
      m.box([s * 0.72, 4.55, 0], [0.2, 0.1, 0.2], black);
      m.box([s * 0.72, 4.65, 0], [0.3, 0.52, 0.3], lamp("#ffe0a8", 1));
      m.tower(
        [
          { y: 5.17, p: square(s * 0.72, 0.46) },
          { y: 5.42, p: square(s * 0.72, 0.1) },
        ],
        black,
        black,
      );
    }
  });
}
/** Where other streets cut through the footway, which has no beds there. */
const CROSSED: Point[] = [
  [1, -619],
  [-137, -462.5],
  [-153, -444],
  [-980.4, 487.1],
];
const crossed = (x: number, z: number) =>
  CROSSED.some(([u, v]) => Math.hypot(x - u, z - v) < 4);

/** One stretch of the street: what lies on it and stands along it. */
function street(group: string) {
  const lines = WALK[group];
  const all = lines.flat();
  const [ox, oz] = [
    all.reduce((n, p) => n + p[0], 0) / all.length,
    all.reduce((n, p) => n + p[1], 0) / all.length,
  ];
  const m = new Model(420);
  const half = 3.3;
  // Old lanterns stand near the hotels at both ends of the street.
  const old = group !== "Rimal" && group !== "Bahar";
  const up = ([, z]: Point) => fall(FALLS[group], z + oz);
  lines.forEach((plan, k) => {
    let line = around(plan, [ox, oz]);
    // On falling ground the strips bend with it every few metres.
    if (FALLS[group]) line = bending(line);
    // The sea lies to the right of the way when it runs north-east.
    const [a, b] = [line[0], line[line.length - 1]];
    if (b[0] - a[0] > 0) line = [...line].reverse();
    const mouth = MOUTHS[group];
    // Its last piece is whole, or its slanted end would cross the point before.
    const lane = mouth ? bending(around(mouth.lane.line, [ox, oz]), 12) : line;
    const slant = mouth?.lane.way;
    m.fine = false;
    for (const s of [-1, 1])
      strip(
        m,
        lane,
        s < 0 ? -half : half - 0.85,
        s < 0 ? -half + 0.85 : half,
        0.17,
        setts,
        up,
        slant,
      );
    m.fine = true;
    strip(m, lane, -half + 0.85, half - 0.85, 0.12, pale, up, slant);
    if (mouth) {
      // Over the last metre the setts lean down to the asphalt.
      const spot = onEnd(lane, mouth.lane.way);
      const on = (off: number, y: number): Vec => {
        const [x, z] = spot(off);
        return [x, y + up(spot(0)), z];
      };
      for (const [p, q, y, look] of [
        [-half, -half + 0.85, 0.17, setts],
        [-half + 0.85, half - 0.85, 0.12, pale],
        [half - 0.85, half, 0.17, setts],
      ] as const)
        m.run(
          [on(q, y), on(p, y)],
          [
            [1.2, 0.02 - y],
            [0, 0],
          ],
          look,
        );
    }
    // Panels of pale setts, each in a dark frame, with a pale joint between.
    for (const { at, dir } of spots(lane, 14.5, 5))
      for (const k of [-0.62, 0.62]) {
        if (mouth && before(mouth.lane, [at[0] + ox, at[1] + oz]) < 2.7)
          continue;
        m.box(
          [at[0] + dir[0] * k, 0.13 + up(at), at[1] + dir[1] * k],
          [0.85, 0.045, half * 2 - 1.6],
          setts,
          Math.atan2(-dir[1], dir[0]),
        );
      }
    // On the side of the footway the granite ends where the pavement turns off.
    for (const s of [-1, 1])
      strip(
        m,
        s < 0 && mouth ? lane.slice(0, -1) : lane,
        s < 0 ? -half - 1.35 : half + 0.25,
        s < 0 ? -half - 0.25 : half + 1.35,
        0.2,
        granite,
        up,
        s < 0 ? undefined : slant,
      );
    const out = (p: Point, d: Point, off: number): Point => [
      p[0] - d[1] * off,
      p[1] + d[0] * off,
    ];
    if (old)
      spots(line, 24, 9 + k * 3).forEach(({ at, dir }, i) => {
        lantern(
          m,
          out(at, dir, (i % 2 ? 1 : -1) * (half + 1.9)),
          Math.atan2(-dir[1], dir[0]),
          up(at),
        );
      });
    // Between the two roundabouts see jbr-street.ts for all that stands there.
    if (!old) return;
    // Banners in the colours of the country on tall dark posts.
    spots(line, 48, 20).forEach(({ at, dir }) => {
      let [x, z] = out(at, dir, -half - 1.7);
      // Beside the drive that crosses the footway, not in it.
      if (crossed(x + ox, z + oz)) [x, z] = [x + dir[0] * 6, z + dir[1] * 6];
      m.at(x, up(at), z, Math.atan2(-dir[1], dir[0]), () => {
        m.box([0, 0, 0], [0.2, 6.8, 0.2], black);
        m.box([0.65, 6.45, 0], [1.2, 0.06, 0.06], black);
        const f = (x0: number, x1: number, y0: number, y1: number, c: string) =>
          m.box(
            [(x0 + x1) / 2, y0, 0],
            [x1 - x0, y1 - y0, 0.03],
            fabric(c, 0.4),
          );
        f(0.2, 0.52, 3.2, 5.5, "#17181a");
        f(0.52, 0.84, 3.2, 5.5, "#f1f1ee");
        f(0.84, 1.16, 3.2, 5.5, "#1f7a43");
        f(0.2, 1.16, 5.5, 6.45, "#c1272d");
      });
    });
    // Slabs of the wide footway along the arcades.
    const slabs = (turn: number) =>
      planks("#a4907c", "#626266", 0.6, 0.3, { turn, glow: 0.6 });
    const [far, near] = [-half - 11, -half - 1.35];
    const walk = mouth ? bending(around(mouth.walk.line, [ox, oz]), 12) : line;
    const most = mouth ? walk.slice(0, -1) : walk;
    strip(m, most, far, near, 0.145, slabs(k * 0.2), up);
    if (mouth) {
      // The last of them are cut along the pavement of the other street.
      const [x, z] = most[most.length - 1];
      const [rx, rz] = rightOf(walk);
      const spot = onEnd(walk, mouth.walk.way);
      const piece = new THREE.BufferGeometry();
      const corners = [
        [x + rx * near, z + rz * near],
        spot(near),
        spot(far),
        [x + rx * far, z + rz * far],
      ] as Point[];
      piece.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(
          corners.flatMap(([a, b], i) => [
            a,
            0.145 + up(i % 3 ? walk[walk.length - 1] : [x, z]),
            b,
          ]),
          3,
        ),
      );
      piece.setIndex([0, 1, 2, 0, 2, 3]);
      piece.computeVertexNormals();
      m.add(piece, slabs(Math.atan2(rz, rx)));
    }
    // Beds in clay and stone before the terraces, some with a shrub.
    spots(line, 5.4, 3).forEach(({ at, dir }, i) => {
      if ((i * 7 + k * 3) % 11 > 5) return;
      const [x, z] = out(at, dir, -half - 6.9);
      if (crossed(x + ox, z + oz)) return;
      if (mouth && before(mouth.walk, [x + ox, z + oz]) < 1.6) return;
      m.at(x, 0.15 + up(at), z, Math.atan2(-dir[1], dir[0]), () => {
        const pot = [
          paint("#a4624a", 0.35),
          paint("#d2cabb", 0.4),
          paint("#33353a", 0.3),
        ][(i >> 2) % 3];
        m.box([0, 0, 0], [2.3, 0.72, 0.7], pot);
        m.box([0, 0.7, 0], [2.1, 0.5, 0.62], clipped("#5d8a3c", "#d9c24f"));
      });
    });
  });
  m.fine = false;
  return { at: [ox, oz] as Point, group: dress(m.build()) };
}

// ----- The Beach -----

const BEACH: Point = [-800, 40];

/** Watch post on four legs with a ramp and a red roof. */
function lifeguard(m: Model, [x, z]: Point, turn: number) {
  m.at(x, 0, z, turn, () => {
    const post = paint("#e9e6dd", 0.2);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        m.box([a * 1.1, -0.6, b * 1.1], [0.16, 2.6, 0.16], post);
    m.box([0, 1.9, 0], [3.4, 0.14, 3.4], post);
    m.box(
      [0, 2.04, -0.2],
      [2.3, 2.1, 2.2],
      facade("#e8e4d8", "#51656b", {
        pane: 1.15,
        storey: 2.1,
        band: 0.42,
        pier: 0.12,
        depth: 0.1,
      }),
    );
    m.tower(
      [
        { y: 4.14, p: square(0, 3.4) },
        { y: 5, p: square(0, 0.3) },
      ],
      paint("#c63a2c", 0.2),
      paint("#c63a2c"),
    );
    m.box([0, 0.85, 3], [1.1, 0.1, 3.2], post, 0, 0.62);
  });
}

function beach() {
  const m = new Model(620);
  const at = (p: Point): Point => [p[0] - BEACH[0], p[1] - BEACH[1]];
  const track = TRACK.map(at);
  const _prom = PROMENADE.map(at);
  // Plum-red running track with a pale edge on both sides.
  strip(m, track, -1.6, 1.6, 0.315, paint("#8c5058", 0.45));
  for (const s of [-1, 1])
    strip(m, track, s < 0 ? -1.95 : 1.6, s < 0 ? -1.6 : 1.95, 0.295, granite);
  // Pale paving on the side of the sea, then sand down to the beach.
  strip(m, track, -6.6, -1.95, 0.245, paved("#85837f", 0.9, 0.45, 0.45));
  strip(m, track, -7.1, -6.6, 0.275, granite);
  const sand = new THREE.BufferGeometry();
  sand.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(SAND.spots, 3),
  );
  sand.setIndex(SAND.faces);
  sand.computeVertexNormals();
  m.add(sand, paint("#cdb88c", 0.12));
  // Slabs between the blocks of the mall; they cover the footways of the map.
  const plaza = new THREE.BufferGeometry();
  plaza.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      PLAZA.spots.flatMap((x, i) =>
        i % 2 ? [] : [x, 0.23, PLAZA.spots[i + 1]],
      ),
      3,
    ),
  );
  plaza.setIndex(PLAZA.faces);
  plaza.computeVertexNormals();
  m.add(
    plaza,
    planks("#807f80", "#616268", 1.2, 0.3, { turn: 0.72, glow: 0.5 }),
  );
  // Cubes, lamps and all that stands along the walk: beach-ground.ts.
  const plan = (list: Point[]) => outward(list.map(at));
  // The Flying Cup: a round cabin on a column over a terrace.
  const [cx, cz] = at([-749, -66]);
  m.solid(
    oval(11, 11, 20).map(([x, z]): Point => [x + cx, z + cz]),
    -0.3,
    0.5,
    paint("#8f7a62", 0.3),
    paved("#a08a70", 0.6, 0.15, 0.3),
  );
  m.bar(
    [
      [cx, 0, cz],
      [cx, 11, cz],
    ],
    0.9,
    paint("#d9d6cf", 0.4),
    12,
  );
  // White rounded bottom and cap; between them a dark band that is a screen.
  const shell = paint("#efece4", 0.6);
  turned(
    m,
    [cx, 11, cz],
    [
      [1.1, 0],
      [4.6, 0.5],
      [6.1, 1.3],
      [6.5, 2.2],
    ],
    shell,
    28,
  );
  turned(
    m,
    [cx, 13.2, cz],
    [
      [6.5, 0],
      [6.5, 3.8],
    ],
    paint("#141416", 0.6),
    28,
  );
  for (const [y, h] of [
    [13.7, 0.12],
    [14.5, 0.9],
    [15.9, 0.24],
  ])
    turned(
      m,
      [cx, y, cz],
      [
        [6.53, 0],
        [6.53, h],
      ],
      lamp("#e2a63c", 0.8),
      28,
    );
  turned(
    m,
    [cx, 17, cz],
    [
      [6.6, 0],
      [6.4, 0.5],
      [5, 1.1],
      [0, 1.5],
    ],
    shell,
    28,
  );
  // Water playground: a soft blue floor in its mapped outline with hoops,
  // poles and buckets. Its fittings are a guess.
  const pad = plan([
    [-695.3, -66.1],
    [-703.2, -67.6],
    [-700.3, -82.4],
    [-714.6, -85.1],
    [-714.2, -87.4],
    [-727.2, -89.9],
    [-732.4, -62.4],
    [-697.3, -55.9],
  ]);
  m.solid(pad, -0.3, 0.16, paint("#3d93b8", 0.4), paint("#58b3d1", 0.5));
  m.fine = true;
  ["#e8b13a", "#d9503f", "#4aa86a", "#f0efe9", "#e07fa8"].forEach((c, i) => {
    const [x, z] = at([-726 + i * 4.6, -72 - (i % 2) * 6]);
    m.plate(
      { y: 0.19, p: oval(2, 2, 16).map(([u, v]): Point => [u + x, v + z]) },
      paint(c, 0.4),
    );
    m.bar(
      Array.from({ length: 9 }, (_, k): Vec => {
        const a = (k / 8) * Math.PI;
        return [
          x + Math.cos(a) * 1.7,
          Math.sin(a) * 3.1,
          z + Math.sin(i) * 0.6,
        ];
      }),
      0.09,
      paint(c, 0.3),
      6,
    );
  });
  m.fine = false;
  // Watch posts on the sand.
  for (const [p, t] of [
    [[-960, 160], 0.75],
    [[-850, 12], 0.75],
    [[-752, -112], 0.75],
    [[-1075, 268], 0.75],
  ] as [Point, number][])
    lifeguard(m, at(p), t);
  // Rows of sunbeds under round parasols, closest to the hotels.
  m.fine = true;
  const cream = fabric("#e9e4d6", 0.2);
  const teal = fabric("#2f8f9a", 0.2);
  for (const [x0, z0, rows, n, look] of [
    [-700, -150, 3, 9, cream],
    [-905, 70, 3, 8, teal],
    [-990, 190, 3, 8, cream],
  ] as [number, number, number, number, Finish][])
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < n; i++) {
        const [x, z] = at([x0 + i * 3.7 - r * 3.9, z0 - i * 4.1 - r * 3.4]);
        m.bar(
          [
            [x, 0, z],
            [x, 2.3, z],
          ],
          0.03,
          black,
          4,
        );
        turned(
          m,
          [x, 2.05, z],
          [
            [1.45, 0],
            [0, 0.5],
          ],
          look,
          8,
        );
        for (const s of [-0.8, 0.8])
          m.box(
            [x + s * 0.74, 0.25, z + s * 0.67],
            [0.62, 0.12, 1.9],
            paint("#dcd6c6"),
            0.75,
          );
      }
  m.fine = false;
  return dress(m.build());
}

export const JBR_WALK: { name: string; at: Point; build: () => THREE.Group }[] =
  [
    ...Object.keys(WALK).map((group) => {
      const all = WALK[group].flat();
      const middle: Point = [
        all.reduce((n, p) => n + p[0], 0) / all.length,
        all.reduce((n, p) => n + p[1], 0) / all.length,
      ];
      return {
        name: `The Walk at ${group}`,
        at: place(middle),
        build: () => street(group).group,
      };
    }),
    { name: "The Beach and its promenade", at: place(BEACH), build: beach },
    ...JBR_PLACES,
  ];
