// The quay stones of The Block in Dubai Design District: concrete blocks left
// over from the canal, stacked up to three high and painted in large shapes.
import * as THREE from "three";
import { type Finish, type Model, paint } from "./coat";
import type { Point } from "./kit";

export const CONCRETE = paint("#a8a499", 0.16);
export const COLOURS: Record<string, Finish> = {
  c: CONCRETE,
  n: paint("#2b3753", 0.3),
  b: paint("#4a93bb", 0.3),
  g: paint("#3c8154", 0.3),
  m: paint("#92c8a5", 0.3),
  o: paint("#dc6a35", 0.3),
  r: paint("#cc472a", 0.3),
  y: paint("#e7a322", 0.3),
  t: paint("#338490", 0.3),
  p: paint("#d08272", 0.3),
};
const HIGH = 2.25;

/** Faces given as [corner, corner, corner, ...] with one normal each. */
function faces(m: Model, list: number[][][], finish: Finish) {
  const position: number[] = [];
  const index: number[] = [];
  for (const f of list) {
    const base = position.length / 3;
    position.push(...f.flat());
    for (let i = 2; i < f.length; i++) index.push(base, base + i - 1, base + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(position), 3),
  );
  g.setIndex(index);
  g.computeVertexNormals();
  m.add(g, finish);
}

export interface Stone {
  /** Middle of the foot, heading of its length, and height of the foot. */
  x: number;
  z: number;
  turn: number;
  y?: number;
  l?: number;
  d?: number;
  h?: number;
  /** Colour of the painted part and of the rest. */
  a: string;
  b?: string;
  /** Which way the edge of the paint runs, and which end overhangs. */
  flip?: boolean;
  back?: boolean;
  /** Stones with nothing on them show the ridge that locks the next one. */
  top?: boolean;
}

/** One stone: a box with one lower end cut away, painted corner to corner. */
export function stone(m: Model, s: Stone) {
  const { l = 3.8, d = 2.1, h = HIGH, y = 0, a, b = a } = s;
  const e = s.back ? -1 : 1;
  const cut = Math.min(0.5, h * 0.3);
  m.at(s.x, y, s.z, s.turn, () => {
    const [u, w] = [l / 2, d / 2];
    const parts: Record<string, number[][][]> = {};
    const face = (c: string, corners: number[][]) => {
      parts[c] ??= [];
      parts[c].push(e > 0 ? corners : [...corners].reverse());
    };
    const p = (x: number, yy: number, z: number) => [x * e, yy, z];
    for (const side of [1, -1]) {
      const z = w * side;
      const put = (c: string, q: number[][]) =>
        face(c, side > 0 ? q : [...q].reverse());
      if (s.flip) {
        put(a, [p(u - cut, 0, z), p(u, cut, z), p(u, h, z), p(-u, h, z)]);
        put(b, [p(-u, 0, z), p(u - cut, 0, z), p(-u, h, z)]);
      } else {
        put(a, [p(-u, 0, z), p(u - cut, 0, z), p(u, cut, z), p(u, h, z)]);
        put(b, [p(-u, 0, z), p(u, h, z), p(-u, h, z)]);
      }
    }
    face(a, [p(u, cut, w), p(u, cut, -w), p(u, h, -w), p(u, h, w)]);
    face("c", [
      p(u - cut, 0, w),
      p(u - cut, 0, -w),
      p(u, cut, -w),
      p(u, cut, w),
    ]);
    face(s.flip ? a : b, [
      p(-u, 0, -w),
      p(-u, 0, w),
      p(-u, h, w),
      p(-u, h, -w),
    ]);
    face(h < 1.8 ? a : "c", [
      p(-u, h, w),
      p(u, h, w),
      p(u, h, -w),
      p(-u, h, -w),
    ]);
    for (const [c, list] of Object.entries(parts)) faces(m, list, COLOURS[c]);
    if (!s.top) return;
    const fine = m.fine;
    m.fine = true;
    m.box(
      [0, h - 0.01, 0],
      [l * 0.36, 0.17, d * 0.98],
      h < 1.8 ? COLOURS[a] : CONCRETE,
    );
    m.fine = fine;
  });
}

/** Repeatable numbers between 0 and 1. */
export const dice = (k: number) => {
  const v = Math.sin(k * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * Stones side by side along a line with their bodies on its right, one string
 * of colours for each course from the ground up.
 */
export function wall(m: Model, from: Point, to: Point, courses: string[]) {
  const [dx, dz] = [to[0] - from[0], to[1] - from[1]];
  const long = Math.hypot(dx, dz);
  const turn = Math.atan2(-dz, dx);
  const n = Math.max(Math.round(long / 3.9), 1);
  const across = n === 1 && long < 3;
  const l = across ? 3.4 : Math.max(long / n, 2.4);
  const d = across ? Math.max(long, 2.1) : 2.1;
  courses.forEach((colours, k) => {
    for (let i = 0; i < n; i++) {
      const seed = from[0] * 3.1 + from[1] * 1.7 + i * 5.3 + k * 9.1;
      const [r, q] = [dice(seed), dice(seed + 0.7)];
      const c = colours[i % colours.length];
      if (c === " ") continue;
      const t = (i + 0.5) / n + (k ? ((r - 0.5) * 0.5) / long : 0);
      const back = (across ? l : d) / 2 + (k ? (q - 0.5) * 0.35 : 0);
      stone(m, {
        x: from[0] + dx * t - (dz / long) * back,
        z: from[1] + dz * t + (dx / long) * back,
        turn: turn + (across ? Math.PI / 2 : 0) + (r - 0.5) * 0.05,
        y: k * HIGH,
        l: l - 0.06,
        d,
        a: c,
        b: c === "y" && q < 0.7 ? "y" : q < 0.62 ? "c" : c,
        flip: r > 0.5,
        back: q > 0.5,
        top: k === courses.length - 1,
      });
    }
  });
}

/** [from, to, courses]; the open ground lies on the left of each line. */
type Row = [number, number, number, number, ...string[]];
// From two pictures taken over the canal, straightened to site metres.
export const ROWS: Row[] = [
  // West of the court, from the promenade to the road.
  [-459.3, -564.2, -458.2, -561, "g", "m"],
  [-468.4, -560.6, -462.4, -562, "mg", "mm"],
  [-475, -559.6, -472.2, -557.4, "b"],
  [-481.6, -554, -477.2, -555.6, "b", "b"],
  [-480.6, -551.4, -477.4, -552, "y", "y"],
  [-478, -561, -474, -559.6, "n"],
  [-486, -559.4, -479.4, -557.4, "oo"],
  [-488.4, -553.4, -485, -551.8, "c", "o"],
  [-489.6, -546, -486.6, -548.4, "c", "r"],
  [-489.8, -547.6, -488.8, -542.8, "g", "m"],
  [-490.6, -541, -490.2, -537.2, "m"],
  [-495.6, -534.3, -489.6, -534.6, "gg", "g"],
  [-489.2, -533.2, -485.4, -533.6, "b", "b"],
  [-490.4, -526, -488.6, -521.4, "p"],
  [-490.6, -531, -489.6, -527.2, "n"],
  [-495.6, -521.8, -491.2, -522.8, "c", "m"],
  [-491, -519.4, -487.2, -518.4, "c", "o"],
  [-485, -518.8, -481.4, -518, "y", "y"],
  [-485.4, -514.4, -482, -513.6, "y", "y"],
  [-494, -505.2, -489.6, -503.8, "m", "b"],
  [-504.8, -494.6, -499.4, -491.4, "pc", "bn"],
  // South side, from the crossing towards the plaza.
  [-491.6, -485.6, -487.8, -485.8, "n", "n", "n"],
  [-485.6, -487.6, -481.4, -487.4, "n"],
  [-480.6, -488.2, -475.4, -488, "cr", "ro"],
  [-474.6, -489, -472.4, -488.9, "c", "c", "c"],
  [-471.6, -489.5, -467.6, -489.2, "p", "c"],
  [-467.4, -489, -464.6, -488.8, "g", "m"],
  [-464.2, -489, -462.4, -489, "m"],
  [-451, -491, -445.8, -489.4, "bn", "bc"],
  [-443.6, -490.4, -439.8, -489.8, "b", "b"],
  [-447.4, -480.8, -443.4, -480.2, "r", "o"],
  [-441, -485.6, -437.6, -484.4, "c", "r", "o"],
  [-435.8, -487.2, -433.2, -485.8, "y", "y"],
  [-431.8, -484, -429, -482, "y", "y"],
  [-436.8, -472, -432.6, -469.8, "b"],
  [-429.8, -475.6, -427.4, -475, "c"],
  [-427, -475.8, -423.2, -474.2, "b", "c"],
  [-423.2, -472.6, -420.6, -471.2, "t", "c"],
  [-420.2, -470.6, -416.8, -469.4, "g", "g", "m"],
  [-416, -471.4, -411, -469.6, "mm", "mc"],
  [-406.8, -469.6, -403.4, -468.6, "o", "c"],
  [-404.4, -465, -401.8, -463, "c", "o"],
  [-402.4, -461.4, -399.6, -459.8, "b", "b", "b"],
  [-398, -459.6, -394.6, -458.2, "b"],
  [-394, -458.6, -388.4, -457.2, "mm"],
  [-387.8, -451.6, -384, -450.4, "r", "o"],
  [-382.8, -451.8, -376.4, -448.2, "nb", "bn"],
  [-361.4, -445, -356.6, -443, "o", "o"],
  [-356.2, -442.2, -352.8, -440.4, "r", "o"],
  [-352.2, -439.2, -349.4, -437.4, "y", "c"],
  [-348.6, -436.8, -343.6, -435.4, "mm"],
  [-340, -434.6, -334, -432.4, "yy", "y "],
  [-341.6, -428.4, -338.4, -427.6, "t", "c"],
  [-332.6, -425.6, -327.6, -424.2, "nn", "n"],
  [-328.4, -428.2, -323.4, -427.2, "b"],
  [-312.8, -424.8, -309.4, -423.4, "m"],
  [-306.6, -424.8, -303.8, -423, "m", "g", "g"],
  [-308.4, -420.2, -305, -418.8, "t", "c"],
  [-299.8, -416.8, -295.6, -414.8, "m"],
  [-294.2, -412, -289.8, -409.2, "o"],
  [-291.2, -408, -285, -405.4, "oo"],
  [-284, -401, -279, -399.4, "c", "o"],
  // The ravine, from the lawn to the skate bowl.
  [-365.8, -499.6, -362.4, -494.4, "b", "b"],
  [-370.4, -500.8, -366.4, -497.4, "c", "b"],
  [-374.8, -502.4, -371.6, -501.4, "g", "g"],
  [-379.2, -504, -376, -503, "o", "y"],
  [-382.6, -501.4, -379.6, -500.4, "o"],
  [-389, -502.6, -383.8, -504.2, "yo", "or", "r "],
  [-401, -497.4, -393, -493.8, "cn", "cc"],
  [-406.6, -494.8, -403, -496.4, "b", "o"],
  [-372, -493.4, -366.4, -490.4, "nc", "cb", "nc"],
  [-380, -494.6, -374.2, -493.8, "cc", "nc", "cn"],
  [-388.2, -492, -381.6, -493.6, "nc", "nc"],
  [-366.4, -482.8, -361, -478.6, "ot", "to"],
  [-373.6, -485.8, -368, -484.2, "cn", "pc", "cn"],
  [-382.4, -486.8, -375.6, -485.8, "oc", "cc", "oc"],
  [-391, -486.8, -385.4, -486.4, "nb", "cn"],
  [-398.4, -490.4, -393, -487, "tc", "ct"],
  [-359.2, -477.8, -355.4, -476, "b"],
  [-366.6, -475.8, -360, -472.6, "or", "c "],
  [-371, -469, -360.8, -467.8, "ccm"],
  [-384, -475, -378, -471, "co", "o "],
  [-394.6, -482.4, -389.8, -477.4, "yo"],
  [-379.4, -498.6, -373, -497.4, "cnc", "nc "],
  [-388, -498.4, -381.4, -498.8, "co", "cr"],
  [-371.4, -496.8, -368.4, -495, "b", "c"],
  [-372.6, -480.2, -367.2, -477, "cp", "oc"],
  [-372.8, -475.4, -367.6, -472, "on", "co"],
  [-377, -469.8, -372, -469.4, "tc", "cn"],
  [-364.6, -472, -360.4, -470.6, "m", "g"],
  // Entrance from the car park and the showers.
  [-252.6, -388.4, -231.6, -398.8, "nbcbn", "nb cb"],
  [-256.8, -374.6, -252.6, -381.4, "cp", "c "],
  [-229.8, -384.4, -226, -376.4, "oc", "co"],
  // The outdoor gym on the way to the beach.
  [-222.8, -392.4, -218.4, -393, "b", "b"],
  [-217.8, -391.4, -212.4, -391.4, "n"],
  [-211.8, -393.6, -209.2, -393.6, "o", "o"],
  [-208.6, -393.2, -205, -393.2, "y"],
  [-204.6, -394.2, -200.8, -394.2, "o"],
  [-200.4, -393.2, -193, -393.2, "oo"],
  [-192.6, -395.2, -190.2, -395.2, "c", "m"],
  [-189.6, -393.4, -182, -393.4, "mg", "m "],
  // Round the beach.
  [-177.6, -391.4, -168.6, -383.2, "gmc", "mg "],
  [-168.2, -382.6, -153, -375, "ccco", "n o "],
  [-152.4, -374.6, -144.6, -369.4, "oc", "oo"],
  [-143.4, -369.4, -135.2, -376.8, "cc", "cn"],
  [-134.8, -377.2, -120.8, -391.6, "cttnb", "tnc c"],
  [-120.6, -392.4, -119.6, -397.6, "g", "g"],
  [-120.2, -399, -118.4, -404.2, "m"],
];

export function stones(m: Model) {
  for (const [a, b, c, d, ...courses] of ROWS) {
    wall(m, [a, b], [c, d], courses);
    // High stacks lean on more stones behind them.
    if (courses.length < 2) continue;
    const [dx, dz] = [c - a, d - b];
    const l = Math.hypot(dx, dz);
    const r = dice(a + d);
    const back: Point = [(-dz / l) * 2.2, (dx / l) * 2.2];
    const cut = l > 5 ? 0.25 + r * 0.2 : 0;
    wall(
      m,
      [a + back[0] + dx * cut, b + back[1] + dz * cut],
      [c + back[0], d + back[1]],
      r < 0.3 ? ["cc"] : courses.slice(0, r > 0.75 ? 2 : 1).map((q) => `${q}c`),
    );
  }
  // The two climbing blocks on the sand by the promenade.
  for (const [x, z] of [
    [-419.3, -540.9],
    [-415.9, -538],
  ])
    for (const k of [0, 1])
      stone(m, {
        x,
        z,
        turn: 0.8,
        y: k * HIGH,
        a: "y",
        back: k > 0,
        top: k > 0,
      });
}
