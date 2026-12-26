// The Block, the park by the canal in Dubai Design District: promenade and quay,
// paths, lawns and planting. Courts, stones and buildings lie in the files next
// to this one; palms, shrubs and lamps come with the map (sites/block.json).
//
// The park is level and stands above the falling terrain of the map, so its
// quay is as high over the water as the real one.
import * as THREE from "three";
import {
  type Finish,
  grow,
  lamp,
  leaf,
  louvres,
  Model,
  metal,
  paint,
  paved,
  rect,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { BEDS, MOUNDS } from "./the-block-beds";
import {
  courtGround,
  floods,
  hoopStand,
  ledge,
  skateBowl,
  stage,
  TIMBER,
} from "./the-block-court";
import { haiVillage } from "./the-block-hai";
import { Nets, PLUM, TEAL } from "./the-block-nets";
import {
  beach,
  boards,
  gym,
  hall,
  PEBBLES,
  playground,
  ravine,
  table,
  totem,
  toys,
} from "./the-block-places";
import { dice, stones } from "./the-block-stones";

const GRAVEL = paint("#a3937b", 0.08);
const SAND = paint("#c6b190", 0.12);
const PATH = paved("#8f9092", 0.4, 0.2, 0.2);
const BAND = paved("#74767a", 0.4, 0.2, 0.18);
const SLABS = paved("#bdbab3", 1.2, 0.4, 0.25);
const DASH = paint("#77746e", 0.1);
const COPING = paved("#adaba4", 1.5, 0.6, 0.2);
const QUAY = paved("#a9a79f", 2.4, 0.8, 0.1);
const TURF = leaf("#4b7030");
const COVER = leaf("#646d3a");
const STRAP = leaf("#48602f");
const PLUME = leaf("#6c4f45");
const GOLD = paint("#eeb02f", 0.3);
const GLOW = lamp("#ffe7b8", 1);
const DECKING = paved("#8d8984", 2.4, 0.16, 0.12);
const GALVANISED = metal("#a7abad", 0.05);
const RAIL = metal("#2d3032");
const SHADE = paint("#2a4a4f");

const TOP = 0.09;
/** Edge of the quay from west to east; it meets the mapped quay at both ends. */
const EDGE: Vec[] = [
  [-495.6, -0.5, -603.8],
  [-480, TOP, -594.4],
  [-464.7, TOP, -585.2],
  [-434, TOP, -566.5],
  [-387.5, TOP, -537.6],
  [-364.4, TOP, -523.6],
  [-335.2, TOP, -507],
  [-320.6, TOP, -498.2],
  [-278, TOP, -480.6],
  [-235.6, TOP, -462.4],
  [-194, TOP, -444.7],
  [-149.2, TOP, -426.9],
  [-128, TOP, -418.5],
  [-112, -0.36, -412.5],
];

/** Points every `step` metres along a path, with the heading there. */
function along(path: Vec[], step: number, first = step / 2) {
  const out: { p: Vec; turn: number; n: Point }[] = [];
  let next = first;
  path.slice(1).forEach((b, i) => {
    const a = path[i];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const turn = Math.atan2(a[2] - b[2], b[0] - a[0]);
    for (; next < l; next += step) {
      const t = next / l;
      out.push({
        p: [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t) as Vec,
        turn,
        n: [(a[2] - b[2]) / l, (b[0] - a[0]) / l],
      });
    }
    next -= l;
  });
  return out;
}

function promenade(m: Model) {
  const wide = 11;
  m.run(
    EDGE,
    [
      [wide, 0],
      [0.7, 0],
    ],
    SLABS,
  );
  m.run(
    EDGE,
    [
      [0.7, 0],
      [0.7, 0.12],
      [-0.12, 0.12],
      [-0.12, -0.2],
    ],
    COPING,
  );
  m.run(
    EDGE,
    [
      [0, -0.2],
      [0, -3],
    ],
    QUAY,
  );
  // Lines of dark slabs across the walk, broken like dashes.
  m.fine = true;
  let k = 0;
  for (const { p, turn, n } of along(EDGE, 1.9)) {
    for (const [from, l] of [
      [1.4, 1.5],
      [4.1, 1.1],
      [6.3, 1.8],
      [9, 1.3],
    ]) {
      const d = from + ((k * 7) % 5) * 0.28;
      const [ex, ez] = [Math.cos(turn) * 0.08, -Math.sin(turn) * 0.08];
      const at = (s: number, far: number): Point => [
        p[0] + n[0] * far + ex * s,
        p[2] + n[1] * far + ez * s,
      ];
      m.plate(
        {
          y: p[1] + 0.012,
          p: [at(-1, d), at(1, d), at(1, d + l), at(-1, d + l)],
        },
        DASH,
      );
    }
    k++;
  }
  m.fine = false;
  // Railing: posts leaning inwards, close bars and a round handrail.
  const rail = (d: number, y: number, r: number) =>
    m.run(
      EDGE,
      [
        [d + r, y - r],
        [d + r, y + r],
        [d - r, y + r],
        [d - r, y - r],
        [d + r, y - r],
      ],
      RAIL,
    );
  rail(0.42, 1.2, 0.035);
  rail(0.36, 0.95, 0.018);
  rail(0.3, 0.26, 0.018);
  m.fine = true;
  for (const { p, turn, n } of along(EDGE, 1.98))
    m.box(
      [p[0] + n[0] * 0.3, p[1] + 0.1, p[2] + n[1] * 0.3],
      [0.07, 1.1, 0.1],
      RAIL,
      turn,
      0.1,
    );
  for (const { p, turn, n } of along(EDGE, 0.2))
    m.blade(
      [p[0] + n[0] * 0.33, p[1] + 0.26, p[2] + n[1] * 0.33],
      0.018,
      0.69,
      turn,
      RAIL,
    );
  m.fine = false;
}

/** Tall dark lanterns of pierced steel behind the railing. */
const LANTERNS = (() => {
  // One stands at x -442.5; the others follow every 19.8 m.
  const from = Math.hypot(-442.5 + 495.6, -571.6 + 603.8);
  return along(EDGE, 19.8, from % 19.8).slice(1, -1);
})();
function lanterns(m: Model) {
  for (const { p, turn, n } of LANTERNS)
    m.at(p[0] + n[0] * 1.15, p[1], p[2] + n[1] * 1.15, turn, () => {
      m.box([0, 0, 0], [0.52, 1.1, 0.42], RAIL);
      for (const s of [-1, 1])
        m.box([s * 0.22, 1.1, 0], [0.08, 3.6, 0.42], RAIL);
      m.box([0, 4.62, 0], [0.52, 0.1, 0.42], RAIL);
      m.box([0, 2.9, 0], [0.36, 1.7, 0.34], RAIL);
      m.box([0, 1.2, 0], [0.3, 1.6, 0.1], GLOW);
      m.fine = true;
      for (const s of [-1, 1])
        for (let k = 0; k < 4; k++)
          m.box([0, 3.02 + k * 0.4, s * 0.175], [0.26, 0.2, 0.01], GLOW);
      m.fine = false;
    });
}

/** Floating landing stage of the water bus, its gangway and ticket office. */
function station(m: Model) {
  m.at(-347.6, -0.78, -518.2, -0.546, () => {
    m.box([0, -0.7, 0], [33, 0.85, 6.6], GALVANISED);
    m.box([0, 0.15, 0], [32.8, 0.05, 6.4], DECKING);
    for (const x of [-15.4, 15.4]) {
      m.bar(
        [
          [x, -2, 3.6],
          [x, 2.6, 3.6],
        ],
        0.3,
        GALVANISED,
        8,
      );
      m.bar(
        [
          [x * 0.4, -2, 3.6],
          [x * 0.4, 2.6, 3.6],
        ],
        0.3,
        GALVANISED,
        8,
      );
    }
    for (const x of [-9, 9]) {
      for (const y of [0.6, 1.1])
        m.box([x, 0.2 + y - 0.02, -0.9], [11, 0.05, 0.05], GALVANISED);
      for (let k = 0; k < 6; k++)
        m.box([x - 5.4 + k * 2.16, 0.2, -0.9], [0.06, 1.1, 0.06], GALVANISED);
    }
    m.fine = true;
    for (let k = 0; k < 12; k++)
      m.box([-15 + k * 2.7, -0.6, -3.42], [0.3, 0.8, 0.16], paint("#222426"));
    m.fine = false;
  });
  // Water in the shade between the wall and the stage, where the map has land.
  m.plate(
    {
      y: -0.62,
      p: [
        [-378.4, -532],
        [-335.4, -506.8],
        [-331.4, -504.4],
        [-329.4, -507.6],
        [-335.6, -511.6],
        [-361.6, -527.2],
        [-364, -527.6],
      ],
    },
    SHADE,
  );
  // Gangway along the wall, down to the stage.
  const [a, b]: [Vec, Vec] = [
    [-337.2, TOP + 0.02, -506.6],
    [-355.6, -0.55, -518.4],
  ];
  const turn = Math.atan2(a[2] - b[2], b[0] - a[0]);
  const side: Point = [Math.sin(turn), Math.cos(turn)];
  const deck = (s: number, y: number, w: number, h: number, f: Finish) =>
    m.sheet(
      1,
      1,
      (u, v) => [
        a[0] + (b[0] - a[0]) * u + side[0] * (s + (h ? 0 : (v - 0.5) * w)),
        a[1] + (b[1] - a[1]) * u + y + (h ? v * h : 0),
        a[2] + (b[2] - a[2]) * u + side[1] * (s + (h ? 0 : (v - 0.5) * w)),
      ],
      f,
      [22, w],
    );
  deck(0, 0.03, 2, 0, DECKING);
  for (const s of [-1, 1]) {
    deck(s, -0.2, 0, 0.3, GALVANISED);
    for (const y of [0.6, 1.1])
      m.bar(
        [
          [a[0] + side[0] * s, a[1] + y, a[2] + side[1] * s],
          [b[0] + side[0] * s, b[1] + y, b[2] + side[1] * s],
        ],
        0.04,
        GALVANISED,
        4,
      );
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      m.box(
        [
          a[0] + (b[0] - a[0]) * t + side[0] * s,
          a[1] + (b[1] - a[1]) * t,
          a[2] + (b[2] - a[2]) * t + side[1] * s,
        ],
        [0.05, 1.1, 0.05],
        GALVANISED,
        turn,
      );
    }
  }
  m.at(-337.6, 0.05, -497.4, -0.53, () => {
    m.box([1.4, 0, 0], [3.4, 3.1, 2.7], louvres("#8f979b", 0.6, 3.2));
    m.box([1.4, 1, -1.37], [2, 1.2, 0.05], GLOW);
    m.box([-3.4, 2.7, 0], [6.2, 0.16, 3], GALVANISED);
    for (const x of [-6.2, -0.6])
      m.box([x, 0, 1.2], [0.14, 2.7, 0.14], GALVANISED);
    m.box([-3.4, 0.05, 0.9], [4.4, 0.45, 0.5], TIMBER);
  });
}

// Outlines from the straightened pictures and from OpenStreetMap.
/** All of the park; terrain falls away below its northern half. */
const GROUND: Point[] = [
  [-552, -464],
  [-512.8, -458],
  [-479, -451.6],
  [-457, -447.6],
  [-440.4, -442.6],
  [-424, -437.8],
  [-408, -432],
  [-392.7, -425.2],
  [-379.7, -418.6],
  [-367, -411.6],
  [-354.8, -404],
  [-326.7, -385.6],
  [-313, -376.6],
  [-297, -366.6],
  [-284, -358],
  [-262, -360.4],
  [-248, -361.8],
  [-222.8, -371.4],
  [-195.2, -386.4],
  [-182.9, -387.6],
  [-166.6, -377.4],
  [-146, -365.2],
  [-142.6, -365.4],
  [-113, -394],
  [-116, -402],
  [-122, -412.4],
  [-149, -423],
  [-194, -440.6],
  [-235, -458.2],
  [-278, -476.4],
  [-320, -494],
  [-335, -503],
  [-364, -519.4],
  [-387, -533.4],
  [-434, -562.4],
  [-463, -580],
  [-480, -590],
  [-489, -576],
  [-499, -560],
  [-506, -540],
  [-508, -516],
  [-512, -497],
  [-520, -489.5],
  [-528, -485.5],
  [-535, -474.5],
  [-552, -471.6],
];
/** Hard ground between the beds, sand and courts. */
const PAVING: Point[] = [
  [-554.8, -466.4],
  [-536, -466.4],
  [-530.6, -469.4],
  [-524.4, -480],
  [-519, -482.6],
  [-499.6, -483],
  [-494, -485.2],
  [-483, -492.6],
  [-474, -491.6],
  [-446, -496.6],
  [-441, -496.4],
  [-436.8, -493.6],
  [-427, -484.6],
  [-420, -482.4],
  [-403, -482.8],
  [-398, -480.6],
  [-393, -473],
  [-389, -465.8],
  [-384, -462],
  [-377, -460.4],
  [-368.6, -459.8],
  [-348.4, -444.4],
  [-334, -433.4],
  [-325, -430.6],
  [-310, -431],
  [-304.8, -427.6],
  [-289, -408.6],
  [-281.6, -405.6],
  [-262, -407],
  [-254.6, -404.4],
  [-243.6, -407.6],
  [-233.6, -400.4],
  [-224.8, -394],
  [-218, -394.6],
  [-186, -397.4],
  [-178, -397.4],
  [-170.6, -393.6],
  [-168.6, -391.4],
  [-144.8, -375.8],
  [-141, -375.2],
  [-123.6, -389],
  [-122.2, -393],
  [-123, -406],
  [-126, -411],
  [-128, -414.4],
  [-149, -421],
  [-194, -438.6],
  [-235, -456.2],
  [-278, -474.4],
  [-320, -492],
  [-335, -501],
  [-364, -517.4],
  [-387, -531.4],
  [-431, -558.6],
  [-440, -563],
  [-448, -563.8],
  [-456.4, -561.6],
  [-481.6, -548.4],
  [-486, -542.6],
  [-487, -536],
  [-485.8, -531],
  [-479, -514.8],
  [-478.4, -508],
  [-481, -503],
  [-485, -498],
  [-496.4, -490],
  [-501, -488.2],
  [-519.4, -488],
  [-525.6, -485.4],
  [-530, -479.4],
  [-534.4, -472.4],
  [-554.8, -470.6],
];
const LAWN: Point[] = [
  [-353, -466],
  [-350, -473.4],
  [-341, -474.4],
  [-337.6, -479.9],
  [-334, -479.3],
  [-321, -475.4],
  [-316.6, -471.6],
  [-317, -465],
  [-314, -459],
  [-318, -453.6],
  [-327, -456.6],
  [-334, -450.8],
  [-341.3, -451.9],
  [-349, -456.5],
];
const LAWN_SAND: Point[] = [
  [-353.3, -459],
  [-352, -465.6],
  [-353.8, -473.6],
  [-351, -476.3],
  [-344.4, -477.1],
  [-339, -480],
  [-334, -479.3],
  [-321.2, -475.4],
  [-315.4, -470.8],
  [-312, -462.6],
  [-313.8, -457.3],
  [-318.3, -452.8],
  [-326.8, -452],
  [-334, -450.6],
  [-341.3, -451.8],
];
const EAST_LAWN: Point[] = [
  [-210.1, -437.2],
  [-208.2, -425],
  [-209.6, -414.2],
  [-213.5, -404.9],
  [-216.4, -400.7],
  [-182.9, -403.2],
  [-179, -406.6],
  [-179.9, -411.4],
  [-193.3, -430.4],
  [-197.7, -434.4],
  [-200.7, -435.8],
];
const PLAY_SAND: Point[] = [
  [-210.1, -437.6],
  [-222, -441],
  [-231, -438.8],
  [-235.4, -434],
  [-235.6, -426],
  [-235, -418],
  [-232.6, -411.6],
  [-228, -406.6],
  [-216.6, -400.9],
  [-212, -409],
  [-209, -420],
];
const BEACH: Point[] = [
  [-144.4, -380],
  [-166.6, -394],
  [-167.8, -399.6],
  [-166, -407],
  [-160.8, -413],
  [-156.2, -413.8],
  [-129.6, -407.6],
  [-126.8, -404],
  [-126.4, -393.4],
  [-128, -390],
  [-139.8, -380.4],
];
const SANDS: Point[][] = [
  // Round the climbing stones, the cube and the wedge by the promenade.
  [
    [-427.5, -537.4],
    [-423, -541.2],
    [-415.5, -544],
    [-409, -540.7],
    [-404.4, -535.6],
    [-405, -532.6],
    [-408, -530.4],
    [-413, -530],
    [-421.8, -533.8],
    [-427, -536],
  ],
  [
    [-400.8, -525],
    [-396, -528.6],
    [-391, -529],
    [-384, -525.4],
    [-376.6, -517.6],
    [-378, -515],
    [-386, -518.4],
    [-394, -521.4],
  ],
  [
    [-337.4, -490],
    [-331, -491.4],
    [-319, -485.8],
    [-309.6, -480.4],
    [-316, -479.4],
    [-326, -483],
    [-334, -486.4],
  ],
  // Two islands with palms and stools beside the court.
  [
    [-444.2, -540.6],
    [-443.4, -541.4],
    [-441, -540.8],
    [-435.6, -534],
    [-436.4, -532.6],
    [-440, -532.4],
    [-443, -533.6],
    [-444.4, -537],
  ],
  [
    [-469.2, -530.4],
    [-464.8, -531],
    [-463.6, -520.4],
    [-465.6, -520],
    [-467.4, -523],
  ],
  // In front of the stones on the south side.
  [
    [-402, -470.8],
    [-394, -470.4],
    [-392.8, -463.6],
    [-400, -462],
    [-406, -466],
  ],
  [
    [-440, -489.6],
    [-437, -490.8],
    [-427, -481.6],
    [-428.6, -479.6],
    [-434, -481],
  ],
  [
    [-477, -492],
    [-468, -493],
    [-467, -489],
    [-477, -488.6],
  ],
  // The gym.
  [
    [-223.4, -396.6],
    [-216, -398.4],
    [-186, -398.6],
    [-180, -397.6],
    [-179, -392],
    [-223.4, -391.4],
  ],
];

interface Bed {
  p: Point[];
  h: number;
  f: Finish;
}
const PLANTED: Bed[] = [
  // Dark grasses round the court.
  {
    p: [
      [-476.2, -548.4],
      [-480.6, -545],
      [-483, -541],
      [-483.4, -536],
      [-482, -531.4],
      [-480.8, -530.2],
      [-481.8, -536.4],
      [-481.5, -540.2],
      [-479.6, -543.5],
      [-475, -547.3],
    ],
    h: 0.75,
    f: PLUME,
  },
  {
    p: [
      [-476.4, -508.8],
      [-476.6, -504.6],
      [-478.8, -499.4],
      [-475, -497.4],
      [-466, -498.2],
      [-456, -499.4],
      [-453.4, -500.8],
      [-456, -500.8],
      [-462, -501.2],
      [-468.2, -503.2],
      [-472.2, -506.4],
      [-474.4, -510.6],
    ],
    h: 0.8,
    f: PLUME,
  },
  {
    p: [
      [-467.2, -516.2],
      [-466.4, -512],
      [-463, -508.6],
      [-457, -506.6],
      [-453, -507.2],
      [-454, -508.2],
      [-460, -509.6],
      [-463.8, -512.4],
    ],
    h: 0.6,
    f: PLUME,
  },
  {
    p: [
      [-456.4, -555.6],
      [-452, -556.9],
      [-447, -556.6],
      [-442.4, -554],
      [-439.8, -550.4],
      [-444.6, -552.2],
      [-449.6, -553.8],
    ],
    h: 0.6,
    f: COVER,
  },
  // Grass on the island by the climbing stones and beside the cube.
  {
    p: [
      [-415.4, -543.8],
      [-409, -540.5],
      [-404.6, -535.6],
      [-405.2, -532.8],
      [-408, -530.6],
      [-411.6, -530.6],
      [-411.8, -536],
      [-413.8, -541],
    ],
    h: 0.7,
    f: STRAP,
  },
  {
    p: [
      [-400.6, -525],
      [-396, -528.4],
      [-391.4, -528.8],
      [-392.6, -526],
      [-396.4, -522.6],
    ],
    h: 0.7,
    f: STRAP,
  },
  {
    p: [
      [-331, -491.2],
      [-319, -485.6],
      [-309.8, -480.6],
      [-318, -482.8],
      [-326, -488],
    ],
    h: 0.6,
    f: COVER,
  },
  // South side, below the stones.
  {
    p: [
      [-467, -493.6],
      [-455, -496.2],
      [-444.6, -497.6],
      [-439.4, -496],
      [-437.4, -493],
      [-440, -491.4],
      [-451, -492.6],
      [-459, -492.4],
      [-466.4, -490.6],
    ],
    h: 0.8,
    f: STRAP,
  },
  {
    p: [
      [-425.6, -483.6],
      [-418, -481.4],
      [-405, -481.6],
      [-399, -479.4],
      [-395.8, -474.6],
      [-402, -471.2],
      [-409, -472.8],
      [-420, -474.4],
      [-426, -477.4],
    ],
    h: 0.7,
    f: COVER,
  },
  {
    p: [
      [-391.4, -468.4],
      [-387.6, -463.8],
      [-380, -461.2],
      [-371, -459.6],
      [-367, -457],
      [-376, -452.8],
      [-385, -455],
      [-392, -459.8],
    ],
    h: 0.8,
    f: STRAP,
  },
  {
    p: [
      [-366, -456.6],
      [-352, -445.6],
      [-341, -437.2],
      [-343, -437.4],
      [-350, -440.8],
      [-358, -446.4],
      [-369, -448.8],
      [-373, -450.6],
    ],
    h: 0.7,
    f: COVER,
  },
  {
    p: [
      [-332.4, -431.4],
      [-324, -429.4],
      [-311, -429.6],
      [-306, -426.8],
      [-309, -425.6],
      [-322, -428.4],
      [-332, -429.6],
    ],
    h: 0.7,
    f: STRAP,
  },
  // West side, between the path and the stones.
  {
    p: [
      [-455.8, -562.4],
      [-453.6, -564.8],
      [-454.4, -568],
      [-457, -569.4],
      [-459.6, -566],
      [-459.8, -563.6],
      [-470, -559.4],
      [-476, -555],
      [-481.6, -550.8],
      [-481.8, -549.4],
      [-470, -555.4],
    ],
    h: 0.7,
    f: COVER,
  },
  {
    p: [
      [-486.4, -545.4],
      [-488.8, -541],
      [-488.8, -533.8],
      [-488, -528],
      [-485.8, -523.6],
      [-484, -524.8],
      [-486.8, -531.6],
      [-487.6, -537],
      [-487, -541.6],
      [-485.4, -544.4],
    ],
    h: 0.8,
    f: STRAP,
  },
  {
    p: [
      [-479.4, -511.8],
      [-482, -511.6],
      [-488, -505.4],
      [-498, -496],
      [-501, -491],
      [-497, -491.4],
      [-486, -499.6],
      [-481.4, -505],
      [-479.6, -508.6],
    ],
    h: 0.7,
    f: COVER,
  },
  // Maroon leaves round the lawn.
  {
    p: [
      [-337, -443.6],
      [-330, -441.6],
      [-320, -440.6],
      [-312, -443],
      [-308.6, -446],
      [-306, -443.6],
      [-307, -438.6],
      [-313, -436.6],
      [-325, -437.2],
      [-334, -440],
    ],
    h: 0.7,
    f: PLUME,
  },
  {
    p: [
      [-313, -474.4],
      [-304, -471.4],
      [-297, -467],
      [-294, -461],
      [-297, -452.6],
      [-302, -449.6],
      [-304, -452],
      [-300.6, -459],
      [-304, -464],
      [-311, -471],
    ],
    h: 0.7,
    f: PLUME,
  },
  {
    p: [
      [-299.6, -437.6],
      [-294, -439.6],
      [-289, -436.4],
      [-288.6, -431.6],
      [-294, -430],
      [-299, -432.6],
    ],
    h: 0.7,
    f: STRAP,
  },
  // At both ends of the ravine.
  {
    p: [
      [-356.4, -488.6],
      [-359.6, -495.4],
      [-364.4, -494.6],
      [-366.4, -490.4],
      [-363, -486.6],
      [-359, -485.4],
    ],
    h: 1.9,
    f: STRAP,
  },
  {
    p: [
      [-351.8, -484],
      [-352.8, -491],
      [-356.6, -497.4],
      [-361.6, -500.4],
      [-362, -495],
      [-358.6, -489],
      [-356.4, -482],
      [-354, -480],
    ],
    h: 1,
    f: STRAP,
  },
  {
    p: [
      [-376, -506],
      [-384, -508.6],
      [-392, -512.4],
      [-396.8, -513.2],
      [-396.4, -510.2],
      [-390.6, -505.8],
      [-380, -504.6],
    ],
    h: 0.7,
    f: COVER,
  },
  {
    p: [
      [-397.6, -513.8],
      [-404.4, -511.8],
      [-407.2, -507],
      [-408, -500.8],
      [-404.8, -498.6],
      [-403.6, -503],
      [-400, -509.4],
    ],
    h: 0.7,
    f: COVER,
  },
  {
    p: [
      [-404, -492.4],
      [-407.4, -495.6],
      [-409.4, -491.4],
      [-407, -486.6],
      [-400, -486.4],
      [-396.6, -485],
      [-398, -488],
    ],
    h: 0.8,
    f: STRAP,
  },
  {
    p: [
      [-394, -481.6],
      [-389.6, -472.6],
      [-386, -468],
      [-380.6, -465.4],
      [-374, -465],
      [-378, -468.6],
      [-385, -473.6],
      [-388.6, -477.4],
      [-391, -482.6],
    ],
    h: 0.7,
    f: STRAP,
  },
  // Between the gym and the beach, and below the stones round the sand.
  {
    p: [
      [-230.6, -399.6],
      [-226, -396],
      [-225, -391.6],
      [-229, -390],
      [-233, -395],
    ],
    h: 1,
    f: STRAP,
  },
  {
    p: [
      [-170, -392.4],
      [-144.6, -374.6],
      [-145, -371],
      [-153.6, -376.6],
      [-168.4, -384.4],
      [-177.4, -392.6],
      [-178, -396],
    ],
    h: 0.65,
    f: STRAP,
  },
  {
    p: [
      [-141.4, -373.8],
      [-122.4, -388.4],
      [-120.8, -393],
      [-121.8, -404],
      [-120.6, -399],
      [-120.8, -391.6],
      [-134.4, -378],
      [-143, -370.4],
    ],
    h: 0.65,
    f: STRAP,
  },
  // Island with table tennis beside the entrance.
  {
    p: [
      [-277, -384],
      [-268, -388],
      [-263.8, -386],
      [-263.2, -373],
      [-265.8, -368.1],
      [-271.3, -367.5],
      [-279, -375.4],
      [-279.5, -380],
    ],
    h: 0.5,
    f: STRAP,
  },
];
/** The mound at the crossing, under the park's name. */
const HILL: Point[] = [
  [-541, -463.4],
  [-528, -461.4],
  [-515, -460.6],
  [-511.4, -464.4],
  [-514, -471.6],
  [-518.6, -480],
  [-523, -479],
  [-528, -469.6],
  [-534, -465.8],
];

/** Yellow stripes on the paths where they meet the lawn and the ravine. */
const STRIPES: { at: Point; step: Point; bar: Point; n: number }[] = [
  { at: [-366, -460.4], step: [1.55, 0.95], bar: [2.2, -3.6], n: 7 },
  { at: [-351.4, -485.6], step: [1.5, 0.35], bar: [0.6, 5.6], n: 7 },
  { at: [-333.6, -479.6], step: [1.75, 0.6], bar: [-0.7, -3.2], n: 5 },
  { at: [-346.4, -452.2], step: [1.6, 0.75], bar: [1.9, 3.4], n: 4 },
  { at: [-371.6, -507.4], step: [1.6, 0.6], bar: [-0.4, 3.6], n: 6 },
  { at: [-399.6, -483.6], step: [1.5, 0.7], bar: [1, -3], n: 4 },
];

function bed(m: Model, { p, h, f }: Bed) {
  m.tower(
    [
      { y: 0.05, p },
      { y: 0.05 + h * 0.4, p: grow(p, -0.12) },
      { y: 0.05 + h * 0.7, p: grow(p, -0.65) },
    ],
    f,
    f,
  );
}

/** Tufts of long leaves all over a bed, denser along its edge. */
function tufts(m: Model, { p, h, f }: Bed, seed: number) {
  const inside = (x: number, z: number) =>
    p.reduce((c, [a, b], i) => {
      const [u, v] = p[(i + 1) % p.length];
      return b > z !== v > z && x < ((u - a) * (z - b)) / (v - b) + a ? !c : c;
    }, false);
  const spot = (x: number, z: number, k: number) => {
    const r = dice(seed + k);
    const high = h * (0.55 + 0.5 * dice(seed + k + 0.4));
    const leaves = 6;
    const position: number[] = [];
    const normal: number[] = [];
    for (let i = 0; i < leaves; i++) {
      const t = (i / leaves + r) * Math.PI * 2;
      const [c, s] = [Math.cos(t), Math.sin(t)];
      const far = 0.45 + 0.3 * dice(seed + k + i);
      position.push(
        ...[x - s * 0.09, h * 0.55, z + c * 0.09],
        ...[x + s * 0.09, h * 0.55, z - c * 0.09],
        ...[x + c * far, h * 0.5 + high * 0.8, z + s * far],
      );
      for (let j = 0; j < 3; j++) normal.push(c * 0.5, 0.8, s * 0.5);
    }
    const g = new THREE.BufferGeometry();
    for (const [name, v] of [
      ["position", position],
      ["normal", normal],
    ] as const)
      g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(v), 3));
    m.add(g, f);
  };
  const [xs, zs] = [p.map((q) => q[0]), p.map((q) => q[1])];
  const [x0, z0] = [Math.min(...xs), Math.min(...zs)];
  const [w, d] = [Math.max(...xs) - x0, Math.max(...zs) - z0];
  for (let k = 0; k < (w * d) / 1.5; k++) {
    const x = x0 + dice(seed + k * 1.37) * w;
    const z = z0 + dice(seed + k * 2.11 + 0.5) * d;
    if (inside(x, z)) spot(x, z, k);
  }
}

function ground(m: Model) {
  m.solid(GROUND, -2.4, 0.05, GRAVEL, GRAVEL);
  // Gravel runs down to the terrain where the park ends on open land.
  const slope = (inner: Point[], outer: [number, number, number][]) =>
    m.sheet(
      inner.length - 1,
      1,
      (u, v) => {
        const k = Math.round(u * (inner.length - 1));
        return v
          ? [outer[k][0], outer[k][2], outer[k][1]]
          : [inner[k][0], 0.05, inner[k][1]];
      },
      GRAVEL,
      [30, 12],
    );
  slope(
    [
      [-478, -588.8],
      [-489, -576],
      [-499, -560],
      [-506, -540],
      [-508, -516],
    ],
    [
      [-491, -596.4, -0.6],
      [-504, -582, -0.25],
      [-512, -564, -0.05],
      [-514, -540, -0.05],
      [-513, -516, -0.05],
    ],
  );
  slope(
    [
      [-113, -394],
      [-116, -402],
      [-124, -413.2],
    ],
    [
      [-103, -388, -0.6],
      [-104, -398, -0.7],
      [-106, -406.4, -0.55],
    ],
  );
  m.plate({ y: 0.075, p: PAVING }, PATH);
  for (const p of SANDS) m.plate({ y: 0.105, p }, SAND);
  m.plate({ y: 0.105, p: LAWN_SAND }, SAND);
  m.plate({ y: 0.105, p: PLAY_SAND }, SAND);
  m.plate({ y: 0.105, p: BEACH }, SAND);
  for (const p of [LAWN, EAST_LAWN]) {
    m.solid(p, 0.05, 0.15, TURF, TURF);
  }
  // Pebbles and slabs at the entrance from the car park.
  m.plate(
    {
      y: 0.085,
      p: [
        [-256, -386],
        [-231, -399],
        [-225, -388],
        [-222.4, -372],
        [-248, -362.4],
        [-256, -372],
      ],
    },
    PEBBLES,
  );
  for (let k = 0; k < 7; k++)
    m.box(
      [-240.6 - k * 0.6 + (k % 2) * 0.5, 0.08, -371 - k * 4.2],
      [2.6, 0.05, 3.9],
      paint("#b5b3ac", 0.12),
      0.14,
    );
  // Bands of darker stone across the paths.
  for (const path of WALKS)
    for (const { p, turn } of along(
      path.map(([x, z]): Vec => [x, 0.09, z]),
      4.6,
    ))
      m.plate(
        {
          y: 0.096,
          p: rect(1.5, 5, turn).map(([x, z]): Point => [x + p[0], z + p[2]]),
        },
        BAND,
      );
  for (const { at, step, bar, n } of STRIPES)
    for (let k = 0; k < n; k++) {
      const [x, z] = [at[0] + step[0] * k, at[1] + step[1] * k];
      const w = 0.42;
      m.plate(
        {
          y: 0.112,
          p: [
            [x, z],
            [x + step[0] * w * 1.2, z + step[1] * w * 1.2],
            [x + step[0] * w * 1.2 + bar[0], z + step[1] * w * 1.2 + bar[1]],
            [x + bar[0], z + bar[1]],
          ],
        },
        GOLD,
      );
    }
  // Blue ground with two tables under a net.
  m.plate(
    {
      y: 0.107,
      p: [
        [-430.6, -550],
        [-432.4, -548],
        [-428, -542.4],
        [-426, -541.6],
        [-419.4, -544.8],
      ],
    },
    paint("#2f86cc", 0.2),
  );
}
const WALKS: Point[][] = [
  [
    [-484.4, -537],
    [-483.4, -532.8],
    [-476.4, -515.4],
    [-475.8, -510],
  ],
  [
    [-456, -559.4],
    [-478, -548],
  ],
  [
    [-436.4, -553.6],
    [-430.4, -541],
  ],
  [
    [-423, -532.8],
    [-404, -524.6],
    [-356, -504.8],
    [-345, -494.8],
    [-340, -489.4],
    [-320.2, -482.4],
    [-306, -478.2],
  ],
  [
    [-478, -494.6],
    [-445.5, -498.6],
    [-438.2, -497.2],
    [-426.4, -486.6],
    [-402.9, -484.6],
  ],
  [
    [-393.6, -478.8],
    [-386.4, -466.4],
    [-374.8, -462.4],
    [-347, -446.8],
    [-333, -435.6],
  ],
  [
    [-300, -426],
    [-287.3, -410.4],
    [-262, -409.6],
    [-244, -411],
  ],
];

export function theBlock() {
  const m = new Model(700);
  const nets = new Nets();
  ground(m);
  promenade(m);
  lanterns(m);
  station(m);
  for (const p of BEDS) m.solid(p, 0.04, 0.3, COVER, COVER);
  for (const p of MOUNDS) bed(m, { p, h: 0.8, f: PLUME });
  PLANTED.forEach((b, i) => {
    bed(m, b);
    m.fine = true;
    tufts(m, b, i * 31);
    m.fine = false;
  });
  m.tower(
    [
      { y: 0.05, p: HILL },
      { y: 0.7, p: grow(HILL, -0.4) },
      { y: 1.5, p: grow(HILL, -2.4) },
    ],
    STRAP,
    STRAP,
  );
  totem(m, -528, -465, -1.02);
  stones(m);
  stage(m);
  skateBowl(m, STRAP);
  // Hoops at both ends of the court, floodlights at its corners.
  hoopStand(m, -455.4, -512.6 - 1.2, Math.PI);
  hoopStand(m, -454.6, -540.2, 0);
  for (const [x, z, t] of [
    [-442.6, -545.4, -0.8],
    [-467.4, -543.2, 0.9],
    [-470.4, -522, 1.5],
    [-446.6, -506.4, 3.6],
    [-409, -521, -1.2],
    [-428.6, -491.4, 2.6],
  ])
    floods(m, x, z, t);
  // Bench of timber against a concrete bank north of the court.
  m.at(-461.6, 0.12, -547, -Math.PI + 0.4, () => {
    m.box([0, 0, -1.5], [10.4, 0.95, 1.2], paint("#c4c1b9", 0.15));
    m.box([0, 0, -0.5], [9.8, 0.85, 0.9], TIMBER);
    m.box([-1.6, 0, 0.4], [7.6, 0.55, 1], TIMBER);
    m.box([1, 0, 1.2], [5.6, 0.28, 0.9], TIMBER);
  });
  ledge(m, [-475.4, -528], [-471.6, -523], 0.5, 0.4);
  ledge(m, [-437.4, -543.4], [-435, -533.6], 0.9, 0.4);
  ledge(m, [-441.6, -541.8], [-438.8, -543.4], 0.7, 0.4);
  hall(m);
  playground(m, nets);
  ravine(m, nets);
  gym(m, nets);
  beach(m, nets);
  toys(m);
  table(m, -429, -546.8, 0.5);
  table(m, -425.2, -545, -0.9);
  table(m, -271.4, -378, 0.4);
  nets.hang(
    [
      [-431.4, 4.4, -549.2],
      [-418.6, 4, -543],
      [-429.4, 3.4, -537.2],
      [-429.4, 3.4, -537.2],
    ],
    0.8,
    TEAL,
  );
  nets.hang(
    [
      [-443, 4.2, -540],
      [-441.4, 4.6, -534.4],
      [-447.4, 3.6, -530],
      [-447.4, 3.6, -530],
    ],
    0.6,
    PLUM,
  );
  // Coloured poles between the stones.
  boards(
    m,
    [
      [-452.4, -489.8],
      [-459, -491],
    ],
    2.2,
    0.42,
    true,
  );
  boards(
    m,
    [
      [-367.4, -445.4],
      [-375.4, -447.6],
    ],
    2.2,
    0.42,
    true,
  );
  boards(
    m,
    [
      [-314, -423.2],
      [-322, -425.2],
    ],
    2.2,
    0.42,
    true,
  );
  boards(
    m,
    [
      [-506, -487.6],
      [-511, -493],
    ],
    2.6,
    0.42,
    true,
  );
  const group = m.build();
  group.add(nets.build(), courtGround(0.12), haiVillage());
  return group;
}
