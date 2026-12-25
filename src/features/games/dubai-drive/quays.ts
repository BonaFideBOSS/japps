// Promenades along the Marina, the canal and the Creek: bands of paving, a wall
// down to the water, a railing with a fat handrail, lamps and benches.
// The banks come from scripts/dubai-map/quays.py; the water lies on their left.
import { drape, type Ground, offsets } from "./mesh";
import {
  LAMP,
  type Look,
  METAL,
  PLAIN,
  RAIL_BARS,
  SLABS,
  type Solid,
  sweep,
} from "./solid";

type Band = readonly [width: number, look: Look];
interface Walk {
  bands: readonly Band[];
  rail: Look;
  hand: Look;
  /** Height of the railing. */
  tall: number;
  /** Posts bent like a bow, as at the Marina, or straight and leaning. */
  bow: boolean;
  /** Where lamps and benches stand; 0 leaves them out. */
  row: number;
}

const slabs = (r: number, g: number, b: number): Look => [r, g, b, SLABS];
// Cool stone and steel are lit violet at night, see street-material.ts.
const VIOLET = slabs(180, 183, 191);
const marina = {
  rail: [168, 173, 182, RAIL_BARS] as Look,
  hand: [176, 178, 180, METAL] as Look,
  tall: 1.18,
  bow: true,
};
const canal = {
  rail: [150, 150, 148, RAIL_BARS] as Look,
  hand: [168, 168, 166, METAL] as Look,
  tall: 1.12,
  bow: false,
};
const creek = {
  rail: [70, 66, 62, RAIL_BARS] as Look,
  hand: [62, 58, 54, METAL] as Look,
  tall: 1.05,
  bow: false,
};
// Grey tubes between bowed flat posts, after photographs of December 2026.
const lake = {
  rail: [112, 110, 111, RAIL_BARS] as Look,
  hand: [112, 110, 111, METAL] as Look,
  tall: 1.08,
  bow: false,
};
const ASH = slabs(146, 144, 146);
const DARK = slabs(112, 107, 111);
const BUFF = slabs(170, 163, 152);
const GRANITE = slabs(182, 181, 176);
const BRICK = slabs(136, 106, 96);
const GREY = slabs(160, 157, 151);
const SAND = slabs(184, 172, 152);

const WALKS: Record<number, Walk> = {
  7: {
    ...marina,
    bands: [
      [1, VIOLET],
      [0.55, DARK],
      [3.45, BUFF],
      [0.6, GRANITE],
      [4.8, BRICK],
    ],
    row: 5.3,
  },
  8: {
    ...marina,
    bands: [
      [1, VIOLET],
      [0.55, DARK],
      [3.45, BUFF],
      [0.6, GRANITE],
    ],
    row: 5.2,
  },
  9: { ...marina, bands: [[1, VIOLET]], row: 0 },
  10: {
    ...canal,
    bands: [
      [0.6, GRANITE],
      [3.8, GREY],
      [0.4, DARK],
      [2.2, GRANITE],
    ],
    row: 4.6,
  },
  11: {
    ...canal,
    bands: [
      [0.6, GRANITE],
      [3.4, GREY],
    ],
    row: 3.6,
  },
  12: { ...canal, bands: [[1, GRANITE]], row: 0 },
  13: {
    ...creek,
    bands: [
      [0.7, SAND],
      [5.7, GREY],
      [0.6, SAND],
    ],
    row: 6.5,
  },
  14: {
    ...creek,
    bands: [
      [0.7, SAND],
      [3.3, GREY],
    ],
    row: 3.6,
  },
  15: { ...creek, bands: [[1, SAND]], row: 0 },
  // Round the lakes of Jumeirah Lakes Towers, with the line of the cycle lane.
  16: {
    ...lake,
    bands: [
      [0.5, GRANITE],
      [1.5, ASH],
      [0.1, slabs(217, 169, 46)],
      [1.9, ASH],
    ],
    row: 3.5,
  },
  17: { ...lake, bands: [[1, GRANITE]], row: 0 },
};

const STEEL: Look = [172, 174, 176, METAL];
const DARK_STEEL: Look = [64, 60, 56, METAL];
const GLOW: Look = [250, 246, 238, LAMP];
const POST: Look = [128, 129, 133, METAL];
const DISC: Look = [226, 226, 222, PLAIN];
const TIMBER: Look = [146, 82, 54, PLAIN];
const DARK_TIMBER: Look = [78, 54, 46, PLAIN];
const CONCRETE: Look = [180, 184, 186, PLAIN];

export const isQuay = (kind: number) => kind in WALKS;

export function quay(
  solid: Solid,
  path: number[][],
  kind: number,
  ground: Ground,
  /** Takes the posts and benches, which only show from nearby. */
  trim = solid,
  /** Takes the place of every lamp as x, y, z of its light. */
  lights: number[] = [],
) {
  const { bands, rail, hand, tall, bow, row } = WALKS[kind];
  const wide = bands.reduce((s, [w]) => s + w, 0);
  const line = drape(path, ground);
  const sides = offsets(line);
  // Level from the water to the houses: as high as the highest ground below.
  line.forEach((p, i) => {
    const [nx, nz] = sides[i];
    let y = -9;
    for (let d = 0; d <= wide + 1; d += 2.5)
      y = Math.max(y, ground(p[0] + nx * d, p[2] + nz * d));
    p[1] = y + 0.09;
  });
  for (let round = 0; round < 2; round++)
    for (let i = 1; i < line.length - 1; i++)
      line[i][1] = Math.max(
        line[i][1],
        (line[i - 1][1] + line[i + 1][1]) / 2 - 0.02,
      );
  // From the houses to the water, and down the wall.
  const section: [number, number][] = [
    [wide, -0.5],
    [wide, 0],
  ];
  const looks: Look[] = [CONCRETE];
  let at = wide;
  for (const [w, look] of [...bands].reverse()) {
    at -= w;
    section.push([Math.max(at, 0), 0]);
    looks.push(look);
  }
  section.push([0, -2.8]);
  looks.push([190, 187, 180, PLAIN]);
  sweep(solid, line, sides, section, (k) => looks[k - 1]);
  // Distance from the edge and height of the posts, foot first.
  const post: [number, number][] = bow
    ? [
        [0.42, 0],
        [0.19, 0.38],
        [0.15, 0.82],
        [0.31, tall],
      ]
    : kind > 15
      ? [
          [0.24, 0],
          [0.15, 0.36],
          [0.17, 0.74],
          [0.31, tall],
        ]
      : [
          [0.1, 0],
          [0.17, tall * 0.4],
          [0.3, tall],
        ];
  // The bars between them are drawn by the shader.
  const veil = post.map(([d, y]) => [d - 0.03, y] as [number, number]);
  sweep(solid, line, sides, veil, rail);
  sweep(
    solid,
    line,
    sides,
    [
      [0.35, tall - 0.05],
      [0.36, tall + 0.02],
      [0.31, tall + 0.05],
      [0.26, tall + 0.02],
      [0.26, tall - 0.05],
      [0.35, tall - 0.05],
    ],
    hand,
  );
  along(line, 1.8, (x, y, z, turn) => {
    trim.place(x, y, z, turn);
    fin(trim, post, rail);
  });
  if (!row) return;
  let n = 0;
  along(line, 13, (x, y, z, turn) => {
    // Local z looks at the water.
    const out = n % 2 ? trim : solid;
    out.place(x - Math.sin(turn) * row, y, z - Math.cos(turn) * row, turn);
    if (n % 2 === 0)
      lights.push(
        x - Math.sin(turn) * row,
        y + (kind < 10 ? 5.3 : kind > 15 ? 3.95 : kind < 13 ? 4.75 : 4.2),
        z - Math.cos(turn) * row,
      );
    if (n++ % 2) bench(out, kind > 15);
    else if (kind < 10) coneLamp(solid);
    else if (kind > 15) tiltedLamp(solid);
    else if (kind < 13) discLamp(solid);
    else drumLamp(solid);
  });
}

/** Calls `put` every `step` metres, with the heading that faces the water. */
function along(
  line: number[][],
  step: number,
  put: (x: number, y: number, z: number, turn: number) => void,
) {
  let gone = step / 2;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const turn = Math.atan2(b[2] - a[2], a[0] - b[0]);
    for (; gone < l; gone += step) {
      const t = gone / l;
      put(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        turn,
      );
    }
    gone -= l;
  }
}

/** A flat steel post seen from the side; `post` runs from the foot up. */
function fin(s: Solid, post: [number, number][], look: Look) {
  for (let i = 1; i < post.length; i++) {
    const [[d0, y0], [d1, y1]] = [post[i - 1], post[i]];
    for (const x of [-0.02, 0.02]) {
      const face: [number, number, number][] = [
        [x, y0, -d0 - 0.05],
        [x, y0, -d0 + 0.05],
        [x, y1, -d1 + 0.04],
        [x, y1, -d1 - 0.04],
      ];
      s.face(x < 0 ? face : face.reverse(), look);
    }
    for (const e of [-0.05, 0.05]) {
      const face: [number, number, number][] = [
        [-0.02, y0, -d0 + e],
        [0.02, y0, -d0 + e],
        [0.02, y1, -d1 + e * 0.8],
        [-0.02, y1, -d1 + e * 0.8],
      ];
      s.face(e > 0 ? face : face.reverse(), look);
    }
  }
}

/** Marina: a steel pole that carries a glass cone, wide side up. */
function coneLamp(s: Solid) {
  s.turned(
    [
      [0.14, 0],
      [0.09, 0.4],
      [0.08, 5],
    ],
    6,
    STEEL,
  );
  s.turned(
    [
      [0.09, 5],
      [0.3, 5.55],
    ],
    8,
    GLOW,
  );
  s.turned(
    [
      [0.33, 5.55],
      [0.33, 5.62],
      [0, 5.66],
    ],
    8,
    DARK_STEEL,
  );
}

/** Lakes of Jumeirah Lakes Towers: a white disc leans on a slim grey post. */
function tiltedLamp(s: Solid) {
  s.turned(
    [
      [0.075, 0],
      [0.06, 3.55],
      [0.1, 3.62],
      [0.1, 3.9],
      [0, 3.94],
    ],
    7,
    POST,
  );
  s.turned(
    [
      [0.09, 3.905],
      [0.09, 3.96],
    ],
    7,
    GLOW,
  );
  const rim = Array.from({ length: 8 }, (_, k): [number, number, number] => {
    const a = (k / 8) * Math.PI * 2;
    return [Math.cos(a) * 0.52, 4.13 + Math.sin(a) * 0.07, Math.sin(a) * 0.52];
  });
  for (const side of [0, 1])
    for (const four of [
      [0, 1, 2, 3],
      [0, 3, 4, 7],
      [4, 5, 6, 7],
    ]) {
      const face = four.map((k): [number, number, number] => [
        rim[k][0],
        rim[k][1] - side * 0.03,
        rim[k][2],
      ]);
      s.face(side ? face : face.reverse(), DISC);
    }
  for (const k of [1, 4, 6]) {
    const [x, y, z] = rim[k];
    s.box(0.02, 0.3, 0.02, x * 0.45, y - 0.3, z * 0.45, POST);
  }
}

/** Canal: a flat disc on a pole, lit from below. */
function discLamp(s: Solid) {
  s.turned(
    [
      [0.1, 0],
      [0.06, 4.7],
    ],
    6,
    STEEL,
  );
  s.turned(
    [
      [0.06, 4.7],
      [0.32, 4.76],
    ],
    8,
    GLOW,
  );
  s.turned(
    [
      [0.36, 4.76],
      [0.36, 4.82],
      [0, 4.88],
    ],
    8,
    STEEL,
  );
}

/** Creek: a brown post with a lantern drum. */
function drumLamp(s: Solid) {
  s.turned(
    [
      [0.12, 0],
      [0.06, 0.6],
      [0.055, 3.9],
    ],
    6,
    DARK_STEEL,
  );
  s.turned(
    [
      [0.2, 3.95],
      [0.2, 4.45],
    ],
    8,
    GLOW,
  );
  s.turned(
    [
      [0.26, 4.45],
      [0.24, 4.52],
      [0, 4.7],
    ],
    8,
    DARK_STEEL,
  );
}

/** Timber slats on moulded ends; by the lakes dark and without a back. */
function bench(s: Solid, dark: boolean) {
  const wood = dark ? DARK_TIMBER : TIMBER;
  for (const z of [-0.18, -0.06, 0.06, 0.18])
    s.box(1.8, 0.05, 0.1, 0, 0.42, z, wood);
  for (const x of [-0.84, 0.84])
    s.box(0.07, 0.42, 0.5, x, 0, 0, dark ? DARK_STEEL : CONCRETE);
  if (dark) return;
  for (const y of [0.55, 0.68, 0.81])
    s.box(1.8, 0.09, 0.04, 0, y, -0.27 - (y - 0.55) * 0.3, wood);
  for (const x of [-0.84, 0.84])
    s.box(0.07, 0.5, 0.07, x, 0.42, -0.24, CONCRETE);
}
