// What stands on the pavements and islands of the junction of Al Marsa and Al
// Sayorah Street: fences, red posts, signals, signs of the tram, lamps, bins and
// cabinets. After photographs from the street, December 2026.
import { metal, paint } from "./coat";
import type { Point } from "./kit";
import { POSTS } from "./marsa-ground";
import { AREAS } from "./marsa-ground-data";
import { lie, long, part } from "./marsa-line";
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
import { beside, dense } from "./street-ground";
import { cabinet, near as close, type Street } from "./street-kit";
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

/** Fences: round the lawns of the big island, and mesh on the narrow one. */
function fences(m: Street, near: To) {
  for (const line of [
    [
      [-414.2, 925.3],
      [-418.4, 925.5],
      [-422.7, 925.7],
      [-422.2, 929.8],
      [-422, 932.2],
      [-422.1, 934.2],
      [-423.1, 936.5],
    ],
    [
      [-406.4, 924.9],
      [-416, 937],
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
  const run = beside(dense(AREAS.diamond.kerbs[0], 1.5), -5.95);
  meshFence(m, part(run, 14, long(run) - 20).map(near), 0.02);
}

/** Red posts on the line that parts the two ways; two were run over. */
function redPosts(m: Street, at: At) {
  const all = long(POSTS);
  for (let i = 0; i < 13; i++) {
    const d = (all * (i + 0.5)) / 13;
    const [p] = part(POSTS, d, d + 0.01);
    if (p) flexPost(m, at(p, ROAD), i === 3 || i === 8 ? 0.17 : 0, i * 1.7);
  }
}

/** Signals: each approach has a way of its own in the round of the junction. */
function signals(m: Street, at: At) {
  const [marsa, sayorah]: Point[] = [
    [-340, 852],
    [-500, 886],
  ];
  for (const [p, way, look] of [
    // From Al Marsa Street, at both sides of the lanes and beyond them.
    [[-406.5, 923.9], 0, { walk: -1.7 }],
    [[-396.4, 928.4], 0, {}],
    [[-414.6, 947.4], 0, { arm: 5.2 }],
    // From Al Sayorah Street, before the track.
    [[-443.2, 939.6], 1, { walk: 1.5 }],
    [[-446.6, 951.2], 1, {}],
    [[-427.8, 942.1], 1, { heads: 2 }],
  ] as [Point, number, Parameters<typeof signal>[3]][])
    signal(m, at(p), facing(p, way ? sayorah : marsa), { way, ...look });
}

/** Backs of large signs on a pole: plates on rails, no more is seen of them. */
function plates(
  m: Street,
  [x, y, z]: [number, number, number],
  turn: number,
  list: [number, number, number][],
  disc = 0,
) {
  const steel = metal("#a9adae", 0.05);
  const back = paint("#b9bbb9", 0.08);
  m.at(x, y, z, turn, () => {
    const top = Math.max(...list.map(([y0, , h]) => y0 + h), disc);
    steelPost(m, [0, 0, 0], top + 0.15, 0.055);
    for (const [y0, w, h] of list) {
      m.box([0, y0, 0.1], [w, h, 0.012], back);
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

  // Tram only: a sign on either side of the track, seen by who turns.
  const eye: Point = [-419, 934];
  for (const p of [
    [-433.4, 931.2],
    [-436.9, 936.5],
  ] as Point[])
    tramOnly(m, at(p), facing(p, eye));
  const north: Point = [-470, 900];
  plates(m, at([-422.9, 931.9]), facing([-422.9, 931.9], north), [
    [1.2, 0.6, 0.68],
  ]);
  plates(
    m,
    at([-423.75, 936.15], ROAD),
    facing([-423.75, 936.15], north),
    [
      [0.98, 1.15, 0.75],
      [1.85, 1.25, 0.5],
      [2.52, 1.25, 0.6],
    ],
    4.03,
  );

  // Corner of Al Raiha Street: marker at the tip, lamp, warning of the tracks.
  const comes: Point = [-352, 858];
  markerPlate(m, at([-382.6, 895]), facing([-382.6, 895], comes));
  noStopOnTracks(m, at([-384.6, 897.4]), facing([-384.6, 897.4], comes));
  noStopOnTracks(m, at([-381.5, 908.3]), facing([-381.5, 908.3], comes));
  ribbedLamp(m, at([-387.4, 900.6]), facing([-387.4, 900.6], [-380, 907]), {
    ribs: 1.1,
  });
  trafficSign(m, "yield", at([-396.2, 906.6]), facing([-396.2, 906.6], comes), {
    high: 3.1,
  });
  cameras(m, at([-376, 902.5]), facing([-376, 902.5], [-400, 930]));

  // Pavement of Central 1 Dubai: lamp 141 with the speed limit, bin, cabinets.
  const lamp: Point = [-424.4, 916.9];
  ribbedLamp(m, at(lamp), facing(lamp, [-425.4, 926]), { number: "141" });
  const [lx, ly, lz] = at(lamp);
  m.at(lx, ly, lz, facing(lamp, [-404, 921]), () =>
    trafficSign(m, 60, [0, 0, 0.17], 0, { high: 3.35, size: 0.74, bare: true }),
  );
  ribbedLamp(m, at([-461.6, 894]), facing([-461.6, 894], [-466, 899]));
  close(m, () => {
    slotBin(m, at([-444.9, 905]));
    slotBin(m, at([-331.6, 827.2]));
    for (const [x, z, h] of [
      [-449.4, 901.3, 1.75],
      [-447.3, 902.9, 1.85],
    ])
      cabinet(m, at([x, z]), 0.72, { size: [0.95, h, 0.5], color: "#c9cbc4" });
    const [sx, sy, sz] = at([-446, 904.1]);
    m.box([sx, sy, sz], [1.2, 0.45, 0.5], paint("#b5b3ac", 0.03), -0.72);
  });
  // Lamps before Marina Diamond 2.
  for (const p of [
    [-459.4, 931.3],
    [-479.7, 913.6],
  ] as Point[])
    ribbedLamp(m, at(p), facing(p, [p[0] + 7, p[1] - 7.2]), { ribs: 1.9 });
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
  trafficSign(m, "no-walkers", at(give), facing(give, comes), {
    high: 2.3,
    size: 0.62,
    bare: true,
  });
  warnings(m, at([-329.4, 834.4]), facing([-329.4, 834.4], comes));
  // Column with posters that change; it shows waves of two plain colours.
  const [x, z] = near([-331.2, 832.8]);
  m.at(x, 0, z, facing([-331.2, 832.8], comes), () => {
    m.box([0, 0, 0], [0.9, 0.75, 0.32], metal("#9ea3a5", 0.04));
    m.box([0, 0.75, 0], [1.36, 1.95, 0.24], paint("#3a3d40", 0.05));
    for (const e of [0, Math.PI])
      m.at(0, 0, 0, e, () =>
        m.box([0, 0.83, 0.115], [1.2, 1.78, 0.02], paint("#6d2f24", 0.5)),
      );
  });
}
