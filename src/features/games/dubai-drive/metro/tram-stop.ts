// Shelters of the Dubai Tram. All eleven stops share one design: a hall of dark
// glass on black stone under a thin leaf of metal that rises towards the track
// and ends in a flat lens filled with crossing bars.

import * as THREE from "three";
import {
  type Finish,
  facade,
  lamp,
  Model,
  metal,
  paint,
  panels,
  rect,
  stone,
  type Vec,
  weave,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";
import { keptAs } from "../layers";
import type { Pod } from "./data";
import type { Snug } from "./mend";

const { abs, hypot, max, min, sign } = Math;

/** Which side the doors are on: +z, -z, or both where tracks pass on both. */
export type Faces = 1 | -1 | 0;

const FRAME = metal("#9a9387", 0.25);
const TOP = panels("#adb1b0", 2.4, 1.3, 0, 0.3);
const UNDER = paint("#aea69b", 0.35);
const FACET = paint("#857d74", 0.3);
const TUBE = metal("#b9babb", 0.2);
const BLACK = stone("#26272a");
const FLOOR = paint("#b9b3a7", 0.25);
const NAVY = lamp("#232c44", 0.5);
const WHITE = lamp("#f1f3f5", 0.9);
const PLAN = lamp("#d9dcdc", 0.3);
const ORANGE = lamp("#e79a2c", 0.9);
const CREAM = paint("#e4e2db", 0.4);
const LENS = weave("#b9b4a9", "#3a3c3d", 0.5, 0.2);
const BARS = metal("#c9c5bb", 0.3);
const DOORS = (bay: number) =>
  facade("#8d867a", "#39454b", {
    pane: bay,
    storey: 2.5,
    band: 0.05,
    pier: 0.14,
    depth: 0.12,
  });
const ENTRY = facade("#8d867a", "#3d4a50", {
  pane: 1.2,
  storey: 2.5,
  band: 0.05,
  pier: 0.08,
  depth: 0.1,
});
const PANES = facade("#8d867a", "#33434b", {
  pane: 2.2,
  storey: 6,
  band: 0,
  pier: 0.07,
  depth: 0.08,
});

/** Bays along the track. */
const BAYS = 20;
/** Height of the doors and of the dark band above them, over the floor. */
const [DOOR, BAND] = [2.45, 2.95];

/** The roof across the hall: `s` runs from its back edge to the track. */
interface Roof {
  back: number;
  front: number;
  under: (s: number) => number;
  top: (s: number) => number;
  /** How far it reaches beyond the hall at each end. */
  out: (s: number) => number;
}

const roofOf = (deep: number, both: boolean, behind: number): Roof =>
  both
    ? {
        back: -deep - 1.9,
        front: deep + 1.9,
        under: (s) => 3.72 + 0.24 * (2 * s - 1) ** 2,
        top: (s) => 4.02 + 0.68 * (1 - (2 * s - 1) ** 2),
        out: () => 3.3,
      }
    : {
        back: -deep - behind,
        front: deep + 1.35,
        under: (s) => 3 + 1.72 * s ** 2.3,
        top: (s) => 3.12 + 1.68 * (1 - (1 - s) ** 1.35),
        out: (s) => 1.6 + 3.6 * s,
      };

/**
 * One shelter with its doors at +z unless `faces` says otherwise. `deck` is
 * the height of its floor above the street.
 */
export function tramStop(
  l: number,
  w: number,
  faces: Faces = 1,
  deck = 0.45,
  snug?: Snug,
) {
  const m = new Model(420);
  const turn = faces < 0 ? Math.PI : 0;
  const z = (snug?.shift ?? 0) * (faces || 1);
  m.at(0, 0, z, turn, () => shelter(m, l, w, !faces, deck, snug));
  return m;
}

function shelter(
  m: Model,
  l: number,
  w: number,
  both: boolean,
  deck: number,
  snug?: Snug,
) {
  const long = min(max(l, 43), 46);
  const deep = snug?.deep ?? min(max(w / 2 - 0.15, 2.1), 2.6);
  const roof = roofOf(deep, both, snug?.behind ?? 1.3);
  const wide = roof.front - roof.back;
  const across = (z: number) => (z - roof.back) / wide;
  /** Underside of the roof above a place in the hall. */
  const ceiling = (z: number) => deck + roof.under(across(z));

  // Black plinth with a floor of pale stone, and a ramp at each end.
  const ground = long + 7.6;
  m.solid(rect(ground, 2 * deep + 0.3), -0.5, deck, BLACK, FLOOR);
  for (const s of [1, -1]) {
    const x = (s * ground) / 2;
    const slope = (u: number, v: number): Vec => [
      x + s * 4.6 * (s > 0 ? u : 1 - u),
      deck * (s > 0 ? 1 - u : u) + 0.03,
      (0.5 - v) * 2 * (deep - 0.2),
    ];
    m.sheet(1, 1, slope, FLOOR);
    for (const side of [1, -1])
      m.sheet(
        1,
        1,
        (u, v) => {
          const [a, b, c] = slope(side > 0 ? u : 1 - u, side > 0 ? 0 : 1);
          return [a, v ? b : -0.4, c];
        },
        BLACK,
      );
  }

  /** Height of the floor and of the ramps beyond it. */
  const floor = (px: number) =>
    deck * min(1, max(0, 1 - (abs(px) - ground / 2) / 4.6));

  // Walls that end under the roof.
  const wall = (
    from: Point,
    to: Point,
    y0: number,
    y1: number | null,
    finish: Finish,
    cols = 1,
  ) =>
    m.sheet(
      cols,
      1,
      (u, v) => {
        const [x, z] = [
          from[0] + (to[0] - from[0]) * u,
          from[1] + (to[1] - from[1]) * u,
        ];
        return [x, v ? (y1 === null ? ceiling(z) : deck + y1) : deck + y0, z];
      },
      finish,
    );
  const x = long / 2;
  const doors = DOORS(long / BAYS);
  const sides: [Point, Point, Finish, number][] = [
    [[-x, deep], [x, deep], doors, 1],
    [[x, -deep], [-x, -deep], doors, 1],
    [[x, deep], [x, -deep], ENTRY, 4],
    [[-x, -deep], [-x, deep], ENTRY, 4],
  ];
  for (const [a, b, finish, cols] of sides) {
    wall(a, b, 0, DOOR, finish);
    wall(a, b, BAND, null, PANES, cols);
    // The band stands a little proud of the glass.
    const flat = a[1] === b[1];
    m.box(
      [(a[0] + b[0]) / 2, deck + DOOR, (a[1] + b[1]) / 2],
      [flat ? long + 0.24 : 0.24, BAND - DOOR, flat ? 0.24 : 2 * deep],
      NAVY,
    );
  }
  for (const sx of [1, -1])
    for (const sz of [1, -1]) {
      const h = ceiling(sz * deep) - deck;
      m.box([sx * (x + 0.02), deck, sz * (deep + 0.02)], [0.5, h, 0.4], FRAME);
    }

  // The leaf.
  const at = (u: number, s: number, high: boolean): Vec => [
    (2 * u - 1) * (x + roof.out(s)),
    deck + (high ? roof.top(s) : roof.under(s)),
    roof.back + wide * s,
  ];
  const rows = 8;
  m.sheet(1, rows, (u, v) => at(u, 1 - v, true), TOP, [long + 8, wide]);
  m.sheet(1, rows, (u, v) => at(u, v, false), UNDER);
  for (const s of [0, 1])
    m.sheet(1, 1, (u, v) => at(s ? u : 1 - u, s, v > 0), FRAME);
  for (const e of [1, -1]) {
    const face = (s: number, v: number, off = 0): Vec => {
      const [px, y0, z] = at(e > 0 ? 1 : 0, s, false);
      return [px + e * off, y0 + (roof.top(s) - roof.under(s)) * v, z];
    };
    m.sheet(rows, 1, (u, v) => face(e > 0 ? 1 - u : u, v), FRAME);
    // Crossing bars over a dark mesh.
    const inner = (u: number, v: number, off: number) =>
      face(0.11 + 0.78 * u, 0.2 + 0.6 * v, off);
    m.sheet(rows, 1, (u, v) => inner(e > 0 ? 1 - u : u, v, 0.03), LENS);
    m.fine = true;
    const n = 14;
    for (let k = 0; k < n; k++)
      for (const [a, b] of [
        [k, k + 1.15],
        [k + 1, k - 0.15],
      ])
        m.bar(
          [
            inner(min(max(a / n, 0), 1), 0, 0.06),
            inner(min(max(b / n, 0), 1), 1, 0.06),
          ],
          0.06,
          BARS,
          3,
        );
    m.fine = false;
  }
  const post = deep - 0.35;
  for (const e of [1, -1])
    for (const z of both ? [post, -post] : [post])
      m.bar(
        [
          [e * (x + 2.4), deck, z],
          [e * (x + 2.4), ceiling(z), z],
        ],
        0.2,
        FRAME,
        10,
      );

  m.fine = true;
  // Metal sheets under the roof, folded into dark and light triangles.
  const folds: number[] = [];
  const steps = 18;
  const spots = both ? [0.2, 0.8] : [0.8];
  for (const s of spots)
    for (let k = 0; k < steps; k++) {
      const p = (i: number, off: number) => {
        const q = at((i + 0.7) / (steps + 1.4), s + off, false);
        return [q[0], q[1] - 0.025, q[2]];
      };
      folds.push(...p(k + 1, 0.1), ...p(k, 0.1), ...p(k + 0.5, -0.12));
    }
  const facets = new THREE.BufferGeometry();
  facets.setAttribute("position", new THREE.Float32BufferAttribute(folds, 3));
  facets.computeVertexNormals();
  m.add(facets, FACET);
  // Posts between the doors, each on a small slanted foot.
  for (const s of both ? [1, -1] : [1])
    for (let k = 1; k < BAYS; k++) {
      const px = -x + (k * long) / BAYS;
      m.box([px, deck, s * (deep + 0.06)], [0.16, DOOR, 0.14], FRAME);
      if (k % 2)
        m.box(
          [px, deck - 0.02, s * (deep + 0.16)],
          [0.5, 0.3, 0.1],
          FRAME,
          0,
          -s * 0.5,
        );
    }
  // Name over the doors at both ends and along the track.
  for (const e of [1, -1]) {
    m.box([e * (x + 0.13), deck + 2.6, 0], [0.03, 0.17, 1.9], WHITE);
    m.box([e * (x + 0.13), deck + 2.56, deep - 0.6], [0.03, 0.26, 0.24], WHITE);
  }
  // Rails around the open ends, with a gap towards the ramp.
  for (const e of [1, -1]) {
    const a = e * (x + 0.3);
    const b = e * (ground / 2 + 4.4);
    for (const s of [1, -1]) {
      const z = s * (deep - 0.02);
      const line = [a, e * (ground / 2), b];
      for (const up of [1.08, 0.12])
        m.bar(
          line.map((px): Vec => [px, floor(px) + up, z]),
          0.03,
          TUBE,
          4,
        );
      for (let k = 0; k <= 5; k++) {
        const px = a + ((b - a) * k) / 5;
        m.blade([px, floor(px), z], 0.07, 1.08, 0, TUBE);
      }
    }
    // Black squares set into the floor before the doors.
    for (const px of [x + 1.9, ground / 2 + 2.2])
      m.sheet(
        1,
        1,
        (u, v) => {
          const q = e * (px + (e * u - e / 2) * 1.7);
          return [q, floor(q) + 0.045, (0.5 - v) * 2.4];
        },
        BLACK,
      );
    for (const z of [-0.9, 0.9])
      m.box([b + e * 0.8, -0.05, z * 1.3], [0.2, 1, 0.2], TUBE);
  }
  m.fine = false;
  // Beside a lane it stands beyond the ramp instead of behind the shelter.
  if (snug) stele(m, x + 12, 1.1 - (snug.shift ?? 0));
  else if (!both) stele(m, x + 6.4, -deep - 0.75);
}

/** Slim board seven metres tall beside the stop. */
function stele(m: Model, x: number, z: number) {
  m.sheet(1, 5, (u, v) => bow(x, z, u, v, 0.14), CREAM);
  m.sheet(1, 5, (u, v) => bow(x, z, 1 - u, v, -0.14), CREAM);
  for (const s of [1, -1])
    m.sheet(
      1,
      5,
      (u, v) => bow(x, z, s > 0 ? 1 : 0, v, s * (0.14 - 0.28 * u)),
      CREAM,
    );
  m.fine = true;
  for (const s of [1, -1]) {
    m.add(
      new THREE.CylinderGeometry(0.38, 0.38, 0.03, 16)
        .rotateX(Math.PI / 2)
        .translate(x, 5.75, z + s * 0.16),
      ORANGE,
    );
    m.box([x, 5.55, z + s * 0.18], [0.28, 0.4, 0.02], WHITE);
    m.box([x, 3.5, z + s * 0.15], [0.86, 1.15, 0.03], NAVY);
    m.box([x, 4.1, z + s * 0.17], [0.6, 0.13, 0.02], WHITE);
    m.box([x, 1.7, z + s * 0.15], [0.86, 1.6, 0.03], PLAN);
  }
  m.box([x, 0, z], [0.98, 0.45, 0.3], NAVY);
  m.fine = false;
}

/** Its sides swell a little in the middle. */
const bow = (x: number, z: number, u: number, v: number, off: number): Vec => [
  x + (u - 0.5) * (0.9 + 0.12 * Math.sin(v * Math.PI)),
  6.9 * v - 0.2,
  z + off,
];

/**
 * Where the tracks of a stop are. Two shelters of one stop face each other;
 * the sides of those that stand alone were read off the map of the tracks.
 */
export function facing(q: Pod, pods: Pod[]): Faces {
  const [, name, x, z, , turn] = q;
  // Tracks run on both sides of these, and their roofs meet in a valley.
  if (name === "Palm Jumeirah") return 0;
  const right = (p: Pod) =>
    (p[2] - x) * Math.sin(turn) + (p[3] - z) * Math.cos(turn);
  const other = pods.find(
    (p) => p !== q && p[0] === "tram" && hypot(p[2] - x, p[3] - z) < 16,
  );
  if (other) return sign(right(other)) as Faces;
  return /Residence 1|Marina Mall/.test(name) || !name ? -1 : 1;
}

const built = new Map<string, THREE.Group>();

/** A shelter in its place; stops of the same size share their geometry. */
export function tramPod(q: Pod, pods: Pod[], snug?: Snug) {
  const [, , x, z, ground, turn, l, w] = q;
  const faces = facing(q, pods);
  const size = [min(max(Math.round(l), 43), 46), Math.round(w * 2) / 2];
  const key = keptAs([...size, faces, ...Object.values(snug ?? {})].join());
  let model = built.get(key);
  if (!model) {
    model = tramStop(size[0], size[1], faces, undefined, snug).build();
    built.set(key, model);
  }
  const group = model.clone();
  group.position.set(x, ground, z);
  group.rotation.y = turn;
  return group;
}
