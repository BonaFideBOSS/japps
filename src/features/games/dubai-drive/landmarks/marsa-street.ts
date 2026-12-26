// What stands on the pavements and islands of the junction of Al Marsa and Al
// Sayorah Street: fences, red posts, signals, signs of the tram, lamps, bins and
// cabinets. After photographs from the street, December 2026.
import { lamp, metal, paint, turned } from "./coat";
import type { Point } from "./kit";
import { clipped } from "./marsa-front";
import { lie } from "./marsa-line";
import { POSTS } from "./marsa-paint";
import {
  noWalking,
  posterColumn,
  roofedPost,
  solarPost,
  streetName,
  tramWay,
  walkersAhead,
} from "./marsa-plates";
import {
  diamondFence,
  flexPost,
  markerPlate,
  meshFence,
  noStopOnTracks,
  ribbedLamp,
  signal,
  slotBin,
  steelPost,
  tramOnly,
} from "./marsa-things";
import { tramEnd, tramSides } from "./marsa-tram";
import { dense } from "./street-ground";
import { cabinet, near as close, pool, type Street } from "./street-kit";
import { letters, shape, trafficSign } from "./street-signs";

/** Turn of something that looks from one place to another. */
const facing = (from: Point, to: Point) =>
  Math.atan2(to[0] - from[0], to[1] - from[1]);

/** Asphalt of the map, seen from the paving. */
const ROAD = -0.185;
type To = (p: Point) => Point;
type At = (p: Point, up?: number) => [number, number, number];
const placed =
  (near: To): At =>
  (p, up = 0) => {
    const [x, z] = near(p);
    return [x, lie(p[0], p[1]) + up, z];
  };

/** Fence of wire mesh on the narrow island before Marina Diamond 2. */
const MESH: Point[] = [
  [-466.4, 913.3],
  [-463.4, 915.9],
  [-459, 919.9],
  [-454.5, 924],
  [-451.7, 926.8],
  [-449.6, 929],
  [-448.1, 930.9],
];

/** Fences: round the lawns of the big island, and mesh on the narrow one. */
function fences(m: Street, near: To) {
  for (const line of [
    [
      [-414.9, 928.4],
      [-417.1, 928.5],
      [-419.4, 928.6],
      [-419.2, 930.3],
      [-419, 932.5],
      [-418.7, 935.6],
      [-418.4, 938.2],
    ],
    [
      [-410.6, 927.9],
      [-414.6, 933.2],
    ],
    [
      [-427.4, 942.3],
      [-434.7, 944.2],
      [-440.7, 942.9],
    ],
    [
      [-419.4, 942.5],
      [-438.2, 964],
    ],
  ] as Point[][])
    diamondFence(m, line.map(near), 0);
  meshFence(m, dense(MESH, 1.5).map(near), 0.02);
}

/** Red posts on the line that parts the two ways; two were run over. */
function redPosts(m: Street, at: At) {
  POSTS.forEach((p, i) => {
    flexPost(m, at(p, ROAD), i === 5 || i === 9 ? 0.17 : 0, i * 1.7);
  });
}

/** Signals: each approach has a way of its own in the round of the junction. */
function signals(m: Street, at: At) {
  const [marsa, sayorah]: Point[] = [
    [-340, 852],
    [-500, 886],
  ];
  for (const [p, way, look] of [
    // From Al Marsa Street, at both sides of the lanes and beyond them.
    [[-410.2, 928.3], 0, { walk: -1.7 }],
    [[-395, 931], 0, {}],
    [[-412.3, 950.5], 0, { arm: 5.2 }],
    // From Al Sayorah Street, before the track.
    [[-442, 941.7], 1, { walk: 1.5 }],
    [[-446.6, 951.2], 1, {}],
    [[-447.7, 931.9], 1, {}],
    [[-441.4, 930.5], 1, {}],
    [[-443.5, 928], 1, {}],
    [[-460.2, 919], 1, {}],
    [[-427.8, 942.1], 1, { heads: 2 }],
  ] as [Point, number, Parameters<typeof signal>[3]][])
    signal(m, at(p), facing(p, way ? sayorah : marsa), { way, ...look });
}

/** Backs of large signs on a pole: plates on rails, no more is seen of them. */
function plates(
  m: Street,
  [x, y, z]: [number, number, number],
  turn: number,
  list: [number, number, number, string?][],
  disc = 0,
) {
  const steel = metal("#a9adae", 0.05);
  const back = paint("#b9bbb9", 0.08);
  m.at(x, y, z, turn, () => {
    const top = Math.max(...list.map(([y0, , h]) => y0 + h), disc);
    steelPost(m, [0, 0, 0], top + 0.03, 0.055);
    for (const [y0, w, h, hue] of list) {
      m.box([0, y0, 0.1], [w, h, 0.012], hue ? paint(hue, 0.08) : back);
      for (const k of [0.16, 0.84])
        m.box([0, y0 + h * k - 0.02, 0.078], [w * 0.92, 0.04, 0.03], steel);
    }
    if (disc)
      shape(m, "disc", [0, disc - 0.38, 0.09], Math.PI, {
        size: 0.76,
        color: "#b9bbb9",
      });
  });
}

export function junctionThings(m: Street, near: To) {
  const at = placed(near);
  fences(m, near);
  redPosts(m, at);
  signals(m, at);
  tramEnd(m, near);

  // Tram only: at the near end of the ribbed box, and beyond the track.
  for (const only of [
    [-429.3, 933.2],
    [-435.6, 936.7],
  ] as Point[])
    tramOnly(m, at(only), facing(only, [-416, 934]));
  // Signs for those who come from the north, seen here from behind.
  const north: Point = [-470, 900];
  plates(m, at([-419, 933.2]), facing([-419, 933.2], north), [
    [1.27, 0.3, 0.7],
  ]);
  const mast: Point = [-418.9, 937];
  plates(
    m,
    at(mast),
    facing(mast, north),
    [
      [0.82, 1.2, 0.8, "#dcd9cd"],
      [1.62, 1.28, 0.74, "#7b7f81"],
      [2.36, 1.2, 0.78, "#aba596"],
    ],
    3.86,
  );
  const [bx, by, bz] = at(mast);
  m.at(bx, by, bz, facing(mast, north), () =>
    m.box([-0.32, 1.06, 0.03], [0.36, 0.31, 0.13], paint("#cfc7ae", 0.06)),
  );

  // Corner of Al Raiha Street: marker at the tip, lamp, warning of the tracks.
  const comes: Point = [-352, 858];
  markerPlate(m, at([-385.3, 897.4]), facing([-385.3, 897.4], comes));
  noStopOnTracks(m, at([-394.4, 907.6]), facing([-394.4, 907.6], comes));
  noStopOnTracks(m, at([-384.3, 918.1]), facing([-384.3, 918.1], comes));
  ribbedLamp(m, at([-388.5, 899.8]), facing([-388.5, 899.8], [-381, 906]), {
    ribs: 3.3,
    drum: true,
  });
  const gives: Point = [-402.5, 911];
  trafficSign(m, "yield", at(gives), facing(gives, comes), { high: 3.1 });
  noWalking(m, at(gives), facing(gives, comes), 2.3);
  roofedPost(m, at([-408.6, 918.4]), facing([-408.6, 918.4], comes));
  // Nose of the big island, and the plates behind its fences.
  markerPlate(m, at([-409.8, 927.5]), facing([-409.8, 927.5], comes));
  streetName(m, at([-418.4, 940.9]), facing([-418.4, 940.9], comes), [
    "شارع السابورة",
    "Al Sayora St",
  ]);
  streetName(
    m,
    at([-424.4, 942.9]),
    facing([-424.4, 942.9], comes),
    ["شارع خدمات", "Service Rd"],
    { arrow: true, way: true },
  );
  walkersAhead(m, at([-420.2, 942.7]), facing([-420.2, 942.7], comes));
  tramWay(m, at([-425.6, 946.4]), facing([-425.6, 946.4], comes));
  tramOnly(m, at([-422.6, 944.6]), facing([-422.6, 944.6], comes));
  for (const p of [
    [-423.8, 946.6],
    [-426.4, 944.6],
  ] as Point[])
    solarPost(m, at(p), 0.4);
  cameras(m, at([-377.1, 909.1]), facing([-377.1, 909.1], [-400, 936]));

  funnelLamp(m, at([-400.3, 887.2]));
  // Pavement of Central 1 Dubai: lamp 141 with the speed limit, bin, cabinets.
  const big: Point = [-419.9, 920.8];
  ribbedLamp(m, at(big), facing(big, [-421, 929]), { number: "141" });
  const [lx, ly, lz] = at(big);
  m.at(lx, ly, lz, facing(big, [-410.8, 924.9]), () =>
    trafficSign(m, 60, [0, 0, 0.17], 0, { high: 3.35, size: 0.74, bare: true }),
  );
  ribbedLamp(m, at([-444.2, 909.1]), facing([-444.2, 909.1], [-448.6, 914]));
  close(m, () => {
    slotBin(m, at([-432.8, 913.2]), true);
    slotBin(m, at([-331.6, 827.2]));
    for (const [x, z, h] of [
      [-435.8, 911.4, 1.6],
      [-437, 910.6, 1.66],
    ])
      cabinet(m, at([x, z]), 0.72, { size: [0.95, h, 0.5], color: "#9f9e96" });
    const [sx, sy, sz] = at([-435.1, 910.4]);
    m.box([sx, sy, sz], [1.2, 0.45, 0.5], paint("#b5b3ac", 0.03), -0.72);
  });
  // Lamps before Marina Diamond 2.
  for (const p of [
    [-461.2, 926.2],
    [-481.2, 908.6],
  ] as Point[])
    ribbedLamp(m, at(p), facing(p, [p[0] + 7, p[1] - 7.2]), {
      ribs: 2.2,
      high: 9.7,
      reach: 2.1,
    });
  // Two warnings one above the other on the kerb of the block beyond, seen from
  // behind.
  const [wx, wy, wz] = at([-475.4, 891.8]);
  m.at(wx, wy, wz, facing([-475.4, 891.8], [-486, 880]), () => {
    steelPost(m, [0, 0, 0], 4.5, 0.045);
    for (const up of [3.15, 3.95])
      shape(m, "triangle", [0, up, 0.07], Math.PI, {
        size: 0.86,
        color: "#a9adae",
      });
  });
  // Clipped hedge between the carriageways beyond the track, and the concrete
  // block at its head.
  clipped(
    m,
    (
      [
        [-414.2, 954],
        [-424.9, 967.3],
        [-439.9, 986],
        [-453, 1002.4],
      ] as Point[]
    ).map(near),
    -0.15,
    { wide: 2.6, high: 1.45, hue: "#8b9145" },
  );
  const [hx, hy, hz] = at([-412.2, 951.4]);
  m.at(hx, hy, hz, Math.atan2(-0.624, 0.781), () =>
    m.box([0, -0.2, 0], [0.55, 1.05, 2.2], paint("#b9b2a4", 0.05)),
  );
  // Cameras over the track.
  cameras(m, at([-446.8, 924]), facing([-446.8, 924], [-420, 940]));
}

/** Small lamp for the pavement: a grey mast with a head like a funnel. */
function funnelLamp(m: Street, [x, y, z]: [number, number, number]) {
  const grey = paint("#8b8f91", 0.08);
  m.bar(
    [
      [x, y, z],
      [x, y + 4.85, z],
    ],
    0.055,
    grey,
    8,
  );
  m.box([x, y, z], [0.3, 0.03, 0.3], grey);
  turned(
    m,
    [x, y + 4.8, z],
    [
      [0.06, 0],
      [0.09, 0.1],
      [0.27, 0.36],
      [0.3, 0.4],
      [0.28, 0.44],
      [0, 0.47],
    ],
    grey,
    14,
  );
  turned(
    m,
    [x, y + 4.83, z],
    [
      [0.1, 0.09],
      [0.24, 0.3],
    ],
    lamp("#ffe6bd", 0.9),
    14,
  );
  pool(m, [x, y + 0.03, z], 6, "#ffe0b0");
}

/** Post of galvanised steel with two cameras. */
function cameras(m: Street, [x, y, z]: [number, number, number], turn: number) {
  m.at(x, y, z, turn, () => {
    steelPost(m, [0, 0, 0], 4.6, 0.075);
    for (const [h, t] of [
      [4.35, 0.2],
      [3.95, -0.5],
    ])
      m.at(0, h, 0, t, () => {
        m.box([0, 0, 0.22], [0.16, 0.16, 0.42], paint("#d8d9d6", 0.08));
        m.box([0, 0.02, 0.435], [0.11, 0.11, 0.02], paint("#17181a"));
      });
  });
}

/** Rails and stones along the track, a part of their own: they reach far. */
export const alongTheTram = tramSides;

/** Triangle over triangle with an amber lamp: signals ahead, a hump in 120 m. */
export function warnings(
  m: Street,
  [x, y, z]: [number, number, number],
  turn: number,
) {
  m.at(x, y, z, turn, () => {
    steelPost(m, [0, 0, 0], 3.75, 0.045);
    trafficSign(m, "hump", [0, 2.05, 0.01], 0, {
      high: 0.8,
      size: 0.8,
      bare: true,
    });
    shape(m, "triangle", [0, 3.3, 0.05], 0, { size: 0.86, color: "#c4262c" });
    shape(m, "triangle", [0, 3.26, 0.052], 0, {
      size: 0.6,
      color: "#f4f3ee",
      layer: 1,
    });
    for (const [i, c] of ["#c4262c", "#e8a72c", "#2f9a55"].entries())
      shape(m, "disc", [0, 3.39 - i * 0.13, 0.054], 0, {
        size: 0.12,
        color: c,
        layer: 2,
      });
    m.box([0, 1.72, 0.036], [0.82, 0.34, 0.014], paint("#f1f0ec", 0.25));
    letters(m, "120m م", [0, 1.89, 0.046], 0, {
      high: 0.15,
      font: "bold",
      color: "#1c1d1f",
    });
    m.box([0, 3.72, 0.02], [0.3, 0.27, 0.1], paint("#1d1e20"));
  });
}

/** Signs at the mouth of the side road between the bakery and the pharmacy. */
export function sideRoadSigns(m: Street, near: (p: Point) => Point) {
  const at = (p: Point): [number, number, number] => {
    const [x, z] = near(p);
    return [x, 0, z];
  };
  const comes: Point = [-314, 800];
  trafficSign(m, "stop", at([-328.8, 830.6]), facing([-328.8, 830.6], comes), {
    high: 2.95,
    size: 0.76,
  });
  const give: Point = [-332.6, 827.6];
  trafficSign(m, "yield", at(give), facing(give, comes), { high: 3.1 });
  noWalking(m, at(give), facing(give, comes), 2.3);
  warnings(m, at([-329.4, 834.4]), facing([-329.4, 834.4], comes));
  const column: Point = [-331.2, 832.8];
  posterColumn(m, at(column), facing(column, comes));
}
