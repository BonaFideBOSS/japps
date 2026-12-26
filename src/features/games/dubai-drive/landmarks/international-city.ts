// International City: the lantern-lined lane and ribbed halls of Dragon Mart,
// the blue portals of the Persia blocks and the corner towers of the China
// blocks. Places come from the mapped outlines, shapes from street frames.
import * as THREE from "three";
import {
  type Finish,
  lamp,
  louvres,
  Model,
  metal,
  paint,
  stone,
  tile,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

/** World metres of each group. */
export const PERSIA_AT: Point = [13480, 4175];
export const CHINA_AT: Point = [14036.7, 3264.9];
export const DRAGON_AT: Point = [14545, 2489];

// x, z and ground height from the group's place, the way it faces, its width and, where
// a lane leaves no room for a porch, how deep it is.
// biome-ignore format: a table of places
const PORTALS = [[189.9,140.4,0.52,3.08,13.8],[21.3,132.5,0.53,2.95,12.7],[51.3,115.1,0.46,-1.51,14.0],[-14.9,82.6,0.26,2.81,10.0],[-63.3,74.7,0.2,-3.0,13.4],[-72.1,55.1,0.12,1.45,11.1],[-67.8,6.4,-0.07,1.71,11.9],[-50.7,-7.0,-0.11,-0.4,12.4],[-0.2,-0.3,0.0,0.02,12.2],[73.2,-22.1,-0.09,-1.75,14.0],[143.9,-107.3,-0.32,1.23,11.0,1],[238.9,68.8,0.18,1.18,10.5],[244.7,95.0,0.24,-3.09,11.6],[293.9,100.1,0.25,2.75,12.0],[89.2,-164.6,-0.48,2.99,14.0],[-9.4,-241.8,-0.79,1.12,13.9],[4.2,-222.4,-0.73,-3.1,13.8],[57.7,-215.6,-0.61,2.67,11.2],[-3.2,-285.7,-0.94,1.19,13.9]];
// The same with the storeys of the block instead of the width. Streets pass close to
// some corners: there the last number tells how far the porch reaches, 0 for none. The
// shafts stand far enough out of the blocks to take in the ends of their balconies.
// biome-ignore format: a table of places
const TOWERS = [[19.9,125.5,0.35,2.86,5,4],[38.9,112.8,0.36,-1.57,5],[195.9,125.7,0.78,3.14,4],[336.5,138.7,1.29,2.85,4],[248.3,87.1,0.89,-3.04,4,4.6],[301.8,95.0,1.1,2.74,4],[242.9,13.9,0.83,1.74,4],[178.4,108.7,0.71,1.04,4],[-9.7,112.2,0.26,-0.02,5],[-79.2,53.6,0,1.18,5,4.8],[7.8,15.0,0.1,-2.09,5,0],[-137.7,97.0,-0.03,0.92,5],[-251.1,-183.1,-0.81,-2.03,5,0],[-33.7,-22.4,-0.06,2.18,5],[-1.3,-2.8,0.04,0.43,5,4.2],[-108.3,-46.6,-0.25,1.61,5,4],[-90.5,-57.4,-0.24,-0.31,5],[64.3,-24.8,0.15,-1.91,5],[115.5,-197.5,0.09,-1.61,5],[66.8,-171.7,-0.05,-2.26,5,0],[-27.2,-150.4,-0.28,-0.01,5,0],[-57.8,-217.5,-0.44,1.32,5],[-171.2,-346.7,-0.98,-1.84,5],[16.1,-379.1,-0.57,1.25,5,4],[-27.7,-355.2,-0.61,1.59,5,0],[113.8,-388.9,-0.15,-2.87,5],[161.0,-303.3,0.14,0.3,5],[165.9,-457.8,0.07,1.57,5],[-16.8,-464.0,-0.77,-1.65,5],[-185.6,-366.9,-1.05,0.06,5]];
// Where a lane leaves no room at the corner, the shaft begins at a height above a foot
// that stands further back: at the end of a row how far, and that height, and 1 where
// balconies of the block meet its sides, which have no windows then.
// biome-ignore format: a table of places
const LEANING = [[-65.1,70.3,0.06,-2.97,5,1,2.95,0],[51.8,-37.9,0.1,0.08,5,1.7,4.25,1],[209.1,-34.2,0.63,1.6,4,0.9,3.6,1]];
/** A slim one between two balconies above a narrow lane. */
const SLIM = [-1.2, 70, 0.19, -1.31, 5];
// x, z and direction of the lane.
// biome-ignore format: a table of places
const LAMPS = [[167.4,95.5,2.65],[162.8,104.1,2.65],[146.2,84.2,2.65],[141.6,92.9,2.65],[125.0,73.0,2.65],[120.4,81.6,2.65],[104.2,61.4,2.62],[99.2,69.8,2.62],[83.5,49.2,2.62],[78.5,57.7,2.62],[62.8,37.1,2.62],[57.8,45.6,2.62],[42.1,25.0,2.62],[37.1,33.4,2.62],[21.4,12.8,2.62],[16.4,21.3,2.62],[0.4,0.5,2.67],[-4.0,9.3,2.67],[-21.2,-10.4,2.71],[-25.3,-1.4,2.71],[-45.0,-18.3,2.95],[-46.9,-8.7,2.95],[-70.8,-17.2,-2.91],[-68.7,-7.6,-2.91],[-94.1,-9.9,-2.83],[-91.1,-0.6,-2.83],[-115.6,-7.5,3.02],[-116.8,2.2,3.02],[-138.5,-11.9,2.88],[-162.2,-18.0,2.98]];

const ORANGE = paint("#dd9a63", 0.4);
const SHADE = paint("#b87849", 0.2);
const BLUE = paint("#2b78ad", 0.3);

/** A pointed arch from its left foot over the top to the right foot. */
function pointed(w: number, high: number, n = 5): Point[] {
  // Each side is an arc drawn round the foot of the other.
  const side = Array.from({ length: n + 1 }, (_, i): Point => {
    const t = ((i / n) * Math.PI) / 3;
    return [w / 2 - w * Math.cos(t), high - w * (0.866 - Math.sin(t))];
  });
  return [
    [-w / 2, 0],
    ...side,
    ...side
      .slice(0, -1)
      .reverse()
      .map(([x, y]): Point => [-x, y]),
    [w / 2, 0],
  ];
}

/** A wall `long` wide from x = 0, with arches cut into it. */
function arcade(
  m: Model,
  long: number,
  high: number,
  arches: { x: number; w: number; high: number }[],
  wall: Finish,
  edge: Finish,
) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  // Feet reach the ground, so the outline steps around every arch.
  for (const a of arches)
    for (const [x, y] of pointed(a.w, a.high)) shape.lineTo(a.x + x, y);
  shape.lineTo(long, 0);
  shape.lineTo(long, high);
  shape.lineTo(0, high);
  shape.closePath();
  m.add(
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.45,
      bevelEnabled: false,
    }).translate(0, 0, -0.45),
    wall,
  );
  for (const a of arches) trimmed(m, a.x, 0, a.w, a.high, 0.24, edge);
}

/** A raised band around an arch, `wide` metres broad. */
function trimmed(
  m: Model,
  x: number,
  y: number,
  w: number,
  high: number,
  wide: number,
  finish: Finish,
) {
  const [inner, outer] = [pointed(w, high), pointed(w + wide * 2, high + wide)];
  m.sheet(
    inner.length - 1,
    1,
    (u, v) => {
      const [a, b] = (v ? outer : inner)[Math.round(u * (inner.length - 1))];
      return [x + a, y + b, 0.06];
    },
    finish,
  );
}

/** The bevelled corner of a Persia block, about five storeys tall. */
function portal(m: Model, wide: number, deep = 3.3) {
  const half = wide / 2;
  const [front, high] = [wide * 0.29, 7.6];
  // The porch: three arches ahead, a broader one on either side.
  const step = (front * 2) / 3;
  m.at(-front, 0, deep, 0, () =>
    arcade(
      m,
      front * 2,
      high,
      [0.5, 1.5, 2.5].map((k) => ({ x: step * k, w: step - 0.5, high: 6.4 })),
      ORANGE,
      BLUE,
    ),
  );
  const long = Math.hypot(half - front, deep);
  const lean = Math.atan2(deep, half - front);
  const side = [{ x: long / 2, w: long - 1, high: 6.8 }];
  m.at(-half, 0, 0, -lean, () => arcade(m, long, high, side, ORANGE, BLUE));
  m.at(front, 0, deep, lean, () => arcade(m, long, high, side, ORANGE, BLUE));
  const lid: Point[] = [
    [-half, 0],
    [-front, deep],
    [front, deep],
    [half, 0],
  ];
  m.plate({ y: high, p: lid }, SHADE);
  m.plate({ y: 0.12, p: lid }, stone("#b9a58c"));
  // Doors in the shade of the porch, or right behind its arches.
  const back = deep > 2 ? 0.12 : deep - 0.55;
  m.sheet(
    1,
    1,
    (u, v) => [(u - 0.5) * 3.4, 0.12 + v * 3.6, back],
    paint("#23323c"),
  );
  // The wall above, a little proud of the block and higher than its roof.
  m.box([0, high, 0.2], [wide * 0.9, 11.9, 1.4], ORANGE);
  m.box([0, high + 11.9, 0.2], [wide * 0.94, 0.4, 1.7], SHADE);
  for (const [k, w, top] of [
    [-1, 1.9, 9.6],
    [0, 1.3, 9.3],
    [1, 1.9, 9.6],
  ]) {
    const x = k * wide * 0.23;
    m.at(x, high + 0.6, 0.95, 0, () => {
      const p = pointed(w, top);
      m.sheet(
        p.length - 1,
        1,
        (u, v) => {
          const [a, b] = p[Math.round(u * (p.length - 1))];
          return [a, v ? b : 0, 0];
        },
        SHADE,
      );
      if (k === 0) return;
      trimmed(m, 0, 0, w, top, 0.16, BLUE);
      for (const y of [0, 3.1, 6.2])
        m.box([0, y + 1.5, -0.02], [w * 0.92, 1.5, 0.1], ORANGE);
    });
  }
  // The number of the block on a round badge.
  m.bar(
    [
      [0, high + 10.9, 0.8],
      [0, high + 10.9, 1.05],
    ],
    0.62,
    BLUE,
    8,
  );
  // A ribbed blue dome looks over the top.
  turned(
    m,
    [0, 19.3, -4],
    [
      [3.7, -4.2],
      [3.9, 0],
      [3.95, 1.2],
      [3.6, 2.4],
      [2.7, 3.5],
      [1.4, 4.2],
      [0, 4.5],
    ],
    tile("#3f93bb"),
    16,
  );
  m.fine = true;
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    m.bar(
      [
        [4, 0.4],
        [3.7, 2.4],
        [2.75, 3.6],
        [0.4, 4.6],
      ].map(([r, y]): Vec => [Math.cos(a) * r, 19.3 + y, -4 + Math.sin(a) * r]),
      0.13,
      tile("#2a6f99"),
      3,
    );
  }
  m.fine = false;
}

const CREAM = paint("#e6d6b4", 0.35);
const TAN = paint("#cf9f7c", 0.3);
const TILES = tile("#a9705c");

/**
 * Eight-sided stairs with eight-sided openings and a hat of tiles: `r` metres from the
 * middle to an edge, the foot `back` metres behind the shaft, which is whole from the
 * height `lift`. A `blind` one has no windows in its sides.
 */
function tower(
  m: Model,
  storeys: number,
  out = 5.4,
  { r = 3.5, back = 0, lift = 0, blind = false } = {},
) {
  const [y0, storey] = [4.1, storeys === 4 ? 3.35 : 3.4];
  const ring = (radius: number, z = 0): Point[] =>
    Array.from({ length: 8 }, (_, i): Point => {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      return [Math.sin(a) * radius, Math.cos(a) * radius + z];
    });
  const top = y0 + storey * storeys;
  const foot = [
    { y: 0, p: ring(r, -back) },
    { y: lift - 0.65, p: ring(r, -back) },
    { y: lift, p: ring(r) },
  ];
  m.tower(
    [...(back ? foot : [{ y: 0, p: ring(r) }]), { y: top, p: ring(r) }],
    CREAM,
    null,
  );
  const brim = r * 1.314;
  m.tower(
    [
      { y: top - 0.2, p: ring(brim) },
      { y: top + 0.1, p: ring(brim) },
      { y: top + 1.7, p: ring(r * 0.314) },
    ],
    TILES,
    TILES,
  );
  m.plate({ y: top - 0.2, p: ring(brim) }, TAN);
  const flat = r * Math.cos(Math.PI / 8);
  const wide = 2 * r * Math.sin(Math.PI / 8);
  for (const k of [-2, -1, 0, 1, 2])
    m.at(0, 0, 0, (k * Math.PI) / 4, () => {
      for (let s = 0; s < storeys; s++) {
        const y = y0 + s * storey;
        const hole = (w: number, h: number, z: number, finish: Finish) =>
          m.sheet(
            3,
            1,
            (u, v) => {
              const i = Math.round(u * 3);
              const x = ([-1, -0.45, 0.45, 1][i] * w) / 2;
              const b =
                (i === 0 || i === 3 ? h * 0.27 : h * 0.5) * (v ? 1 : -1);
              return [x, y + 1.75 + b, z];
            },
            finish,
          );
        if (!blind || Math.abs(k) < 2) {
          hole(wide * 0.68, 2.45, flat + 0.03, paint("#f0e6cf", 0.3));
          hole(wide * 0.58, 2.2, flat + 0.05, paint("#2b2724"));
        }
        const [low, high] = [Math.max(y - 0.35, lift), y + 0.35];
        m.sheet(
          1,
          1,
          (u, v) => [
            (u - 0.5) * wide * 0.96,
            low + v * (high - low),
            flat + 0.02,
          ],
          TAN,
        );
      }
      if (Math.abs(k) === 2) return;
      const door = () =>
        m.sheet(
          1,
          1,
          (u, v) => [
            (u - 0.5) * Math.min(1.8, wide * 0.8),
            v * 2.6,
            flat + 0.04,
          ],
          paint("#2f3a40"),
        );
      // Straight below the shaft, or with the foot behind it.
      if (!back) door();
      else {
        const a = (k * Math.PI) / 4;
        m.at(Math.sin(a) * back, 0, -Math.cos(a) * back, 0, door);
      }
      if (back || r < 3.5) return;
      // The round porch: an apron of tiles over arches between square posts. Without
      // a porch the apron is a short one over the door.
      const [edge, low, rise] = out
        ? [out + 0.6, 3.3, 1.1]
        : [flat + 0.3, 3.9, 0.5];
      const w = 2 * (out || flat) * Math.tan(Math.PI / 8);
      m.sheet(
        1,
        1,
        (u, v) => [
          (u - 0.5) * (v ? wide : w * 1.12),
          low + v * rise,
          v ? flat : edge,
        ],
        TILES,
      );
      if (out)
        m.at(-w / 2, 0, out, 0, () =>
          arcade(m, w, 3.4, [{ x: w / 2, w: w - 1.1, high: 2.9 }], CREAM, TAN),
        );
    });
}

const BLACK = metal("#1d1f21");
const RED = lamp("#c81f1c", 0.75);

/** A black lamp post whose cross bar carries two red lanterns. */
function lantern(m: Model, turn: number) {
  m.box([0, -0.3, 0], [0.7, 0.42, 0.7], paint("#a7a49d"));
  m.bar(
    [
      [0, 0, 0],
      [0, 4, 0],
      [0, 8, 0],
    ],
    0.11,
    BLACK,
    7,
    0.07,
  );
  turned(
    m,
    [0, 8, 0],
    [
      [0.07, 0],
      [0.2, 0.42],
      [0.42, 0.5],
      [0, 0.56],
    ],
    BLACK,
    8,
  );
  m.at(0, 0, 0, turn + Math.PI / 2, () => {
    m.box([0, 7.05, 0], [2.7, 0.07, 0.07], BLACK);
    for (const x of [-1.15, 1.15]) {
      turned(
        m,
        [x, 5.85, 0],
        [
          [0.1, 0],
          [0.36, 0.14],
          [0.5, 0.4],
          [0.36, 0.66],
          [0.1, 0.8],
        ],
        RED,
        10,
      );
      m.fine = true;
      m.bar(
        [
          [x, 6.6, 0],
          [x, 7.06, 0],
        ],
        0.015,
        BLACK,
        3,
      );
      m.box([x, 5.78, 0], [0.18, 0.08, 0.18], lamp("#e0b04a", 0.5));
      m.box([x, 5.42, 0], [0.07, 0.36, 0.07], RED);
      m.fine = false;
    }
  });
}

/** Ground along the lane, from the height at the middle of the group. */
const slope = (x: number) => {
  const stops = [
    [-430, -2.16],
    [-278, -1.45],
    [-199, -1.04],
    [-115, -0.63],
    [-47, -0.32],
    [0, 0],
    [78, 0.6],
    [170, 1.28],
  ];
  const i = Math.max(
    1,
    Math.min(stops.length - 1, stops.findIndex(([a]) => a > x) >>> 0),
  );
  const [[a, p], [b, q]] = [stops[i - 1], stops[i]];
  return p + ((q - p) * (x - a)) / (b - a);
};

/** Long slanting fronts of Dragon Mart: from the nose to the inner corner. */
const FRONTS: [Point, Point, Point][] = [
  [
    [14475.5, 2484],
    [14430.2, 2508.6],
    [14420.2, 2490.5],
  ],
  [
    [14391.6, 2483.3],
    [14346.8, 2507],
    [14336.4, 2489.8],
  ],
  [
    [14309.2, 2483.6],
    [14267.5, 2507.4],
    [14258, 2491],
  ],
  [
    [14227.4, 2484.1],
    [14185.1, 2508.2],
    [14173.2, 2490.1],
  ],
];

/** Silver sheet with upright ribs that curls back over the wall. */
const RIBS: Finish = {
  ...louvres("#aeb3b8", 9, 0.55, 0.2),
  tint: [158, 163, 168, 0],
};
const HALL_RED = paint("#c33a30", 0.3);

function hall(m: Model, [nose, corner, end]: [Point, Point, Point]) {
  const [x, z] = [nose[0] - DRAGON_AT[0], nose[1] - DRAGON_AT[1]];
  const long = Math.hypot(corner[0] - nose[0], corner[1] - nose[1]);
  // Local x runs along the front, z points out to the lane.
  const turn = Math.atan2(nose[1] - corner[1], corner[0] - nose[0]);
  const y = slope(x - long / 2);
  m.at(x, y, z, turn, () => {
    const profile: Point[] = [
      [0.5, -0.8],
      [0.9, 2.5],
      [1.1, 5.5],
      [0.9, 8],
      [0.1, 10],
      [-1.4, 11.4],
      [-3.4, 12],
    ];
    const n = profile.length - 1;
    const skin =
      (far: number) =>
      (u: number, v: number): Vec => {
        const [out, up] = profile[Math.round(u * n)];
        // The far end is cut back below, like the bow of a ship.
        const cut = far - 5.5 * Math.max(1 - up / 7, 0) ** 0.8;
        return [v * cut, up, out];
      };
    m.sheet(n, 14, skin(long - 0.6), RIBS, [14.5, long]);
    m.sheet(1, 1, (u, v) => [u * (long - 0.6), v ? 12 : 5, -3.4], RIBS);
    m.box([long * 0.46, 11.2, -4.4], [long * 0.86, 1.9, 1.2], HALL_RED);
    // Dark gap under the cut end, and the gable at the nose.
    m.sheet(
      1,
      1,
      (u, v) => [long - 6 + u * 5.8, -0.5 + v * 6.5, 0.35],
      paint("#4a4d50"),
    );
    const rim = (k: number): Vec => {
      const [out, up] = profile[k];
      return [0, up, out];
    };
    m.sheet(
      n,
      1,
      (u, v) =>
        v ? [0, rim(Math.round(u * n))[1], -3.4] : rim(Math.round(u * n)),
      metal("#9da2a7"),
    );
  });
  // The short return wall beyond is red.
  const [a, b] = [corner, end];
  const wide = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [cx, cz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const face = Math.atan2(a[1] - b[1], b[0] - a[0]);
  m.at(cx - DRAGON_AT[0], y, cz - DRAGON_AT[1], face, () =>
    m.box([0, -0.8, 0], [wide, 11, 0.8], HALL_RED),
  );
}

export function dragonLane() {
  const m = new Model(900);
  for (const [x, z, turn] of LAMPS)
    m.at(x, slope(x), z, 0, () => lantern(m, -turn));
  for (const front of FRONTS) hall(m, front);
  return m.build();
}

export function persiaPortals() {
  const m = new Model(600);
  for (const [x, z, y, turn, wide, deep] of PORTALS)
    m.at(x, y, z, turn, () => portal(m, wide, deep));
  return m.build();
}
export function chinaTowers() {
  const m = new Model(600);
  for (const [x, z, y, turn, size, out] of TOWERS)
    m.at(x, y, z, turn, () => tower(m, size, out));
  for (const [x, z, y, turn, size, back, lift, blind] of LEANING)
    m.at(x, y, z, turn, () =>
      tower(m, size, 0, { back, lift, blind: blind > 0 }),
    );
  const [x, z, y, turn, size] = SLIM;
  m.at(x, y, z, turn, () => tower(m, size, 0, { r: 1.9 }));
  return m.build();
}
