// The track of the Dubai Tram in the middle of King Salman Street, between Al
// Sayorah and Braih Street: rails in a bed of yellow blocks, pale strips to walk
// on, steel railings on black and white kerbs, black fences at the stops and
// striped crossings (photos MARINA-052, -098, -122, -154, clip 35790809).
import * as THREE from "three";
import { Model, metal, paint, paved, type Vec } from "./coat";
import type { Point } from "./kit";
import { TRACK } from "./marina-street-data";
import {
  archFence,
  CONCRETE,
  heading,
  kerb,
  near,
  tramRail,
} from "./marina-street-kit";
import { crossing, crossingWords } from "./tram-crossing";

const SITE: Point = [-13600, 13200];
/** Top of the paving: just over the island that the map draws there. */
const TOP = 0.225;

const BLOCKS = paved("#bb9c66", 0.4, 0.2);
const RAIL = metal("#6f7274");
const GROOVE = paint("#2e2d2c");
const _YELLOW = paint("#d8c13a", 0.15);
const DARK = paint("#4b4a48");
const _RED = paint("#b4322d", 0.1);
const _WHITE = paint("#e8e6df", 0.1);

/** What stands on both kerbs from one distance to the next. */
type Edge = "rail" | "fence" | "open";
const EDGES: [number, number, Edge, Edge][] = [
  [24, 118, "rail", "rail"],
  [118, 126, "fence", "fence"],
  [126, 130, "open", "open"],
  [130, 184, "fence", "fence"],
  [184, 188, "open", "open"],
  [188, 196, "fence", "fence"],
  [196, 602, "rail", "rail"],
  [602, 612, "fence", "fence"],
  [696, 706, "fence", "fence"],
  [706, 1084, "rail", "rail"],
  [1084, 1092, "fence", "fence"],
  [1092, 1096, "open", "open"],
  [1096, 1133, "fence", "fence"],
  [1133, 1137, "open", "open"],
  [1137, 1145, "fence", "fence"],
  [1145, 1240, "rail", "rail"],
];
/** Crossings for people on foot, and platforms that stand in the bed. */
const CROSSINGS = [128, 186, 614, 693, 1094, 1135];
const PLATFORMS: Point[] = [
  [131, 183],
  [1097, 1132],
];

/** Place, heading and room beside the track at a distance. */
function place(d: number) {
  let i = 1;
  while (i < TRACK.length - 1 && d > TRACK[i][0]) i++;
  const [a, b] = [TRACK[i - 1], TRACK[i]];
  const t = (d - a[0]) / (b[0] - a[0]);
  const mix = (k: number) => a[k] + (b[k] - a[k]) * t;
  const [p, q] = [TRACK[Math.max(i - 2, 0)], TRACK[i + 1] ?? b];
  const l = Math.hypot(q[1] - p[1], q[2] - p[2]);
  return {
    x: mix(1),
    z: mix(2),
    side: [-(q[2] - p[2]) / l, (q[1] - p[1]) / l],
    right: mix(3),
    left: mix(4),
  };
}

const steps = (a: number, b: number, size: number) => {
  const n = Math.max(Math.round((b - a) / size), 1);
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};

function stretch(p: number, q: number) {
  const m = new Model(260);
  const mid = place((p + q) / 2);
  const line = (
    a: number,
    b: number,
    by: (at: ReturnType<typeof place>) => number,
    y = 0,
  ) =>
    steps(a, b, 8).map((d): Vec => {
      const at = place(d);
      const u = by(at);
      return [at.x - mid.x + at.side[0] * u, y, at.z - mid.z + at.side[1] * u];
    });
  const middle = line(p, q, () => 0, TOP);
  const strip = (
    from: (at: ReturnType<typeof place>) => number,
    to: (at: ReturnType<typeof place>) => number,
    y: number,
    finish: typeof BLOCKS,
  ) => {
    const [a, b] = [line(p, q, from, y), line(p, q, to, y)];
    m.sheet(
      a.length - 1,
      1,
      (u, v): Vec => (v ? b : a)[Math.round(u * (a.length - 1))],
      finish,
    );
  };
  // Yellow blocks round the track, pale strips along the kerbs.
  strip(
    (at) => at.right - 1.25,
    (at) => 1.25 - at.left,
    TOP,
    BLOCKS,
  );
  strip(
    (at) => at.right - 0.3,
    (at) => at.right - 1.25,
    TOP,
    CONCRETE,
  );
  strip(
    (at) => 1.25 - at.left,
    (at) => 0.3 - at.left,
    TOP,
    CONCRETE,
  );
  // Two rails in their grooves, and the rail that feeds the tram between them.
  for (const [u, w, finish] of [
    [-0.75, 0.13, GROOVE],
    [0.69, 0.13, GROOVE],
    [-0.79, 0.07, RAIL],
    [0.72, 0.07, RAIL],
    [-0.18, 0.36, DARK],
  ] as const)
    m.run(
      middle,
      [
        [u + w, finish === RAIL ? 0.012 : 0.006],
        [u, finish === RAIL ? 0.012 : 0.006],
      ],
      finish,
    );
  for (const s of [1, -1] as const) {
    const room = (at: ReturnType<typeof place>) => (s > 0 ? at.right : at.left);
    kerb(
      m,
      line(p, q, (at) => s * room(at), 0.05),
      s,
    );
    for (const [a, b, right, left] of EDGES) {
      const [from, to] = [Math.max(a, p), Math.min(b, q)];
      const what = s > 0 ? right : left;
      if (to - from < 1 || what === "open") continue;
      const on = line(from, to, (at) => s * (room(at) - 0.17), 0.05);
      if (what === "rail") tramRail(m, on, s);
      else near(m, () => archFence(m, on));
    }
  }
  let words = new THREE.Group();
  near(m, () => {
    words = crossings(
      m,
      CROSSINGS.filter((d) => d >= p && d < q),
      mid,
    );
  });
  const group = m.build();
  group.add(words);
  return group;
}

/** The crossings of a stretch with their words, which lie on the ground. */
function crossings(m: Model, ds: number[], mid: ReturnType<typeof place>) {
  const words = new THREE.Group();
  for (const d of ds) {
    const at = place(d);
    const next = place(d + 1);
    const turn = heading([at.x, at.z], [next.x, next.z]);
    const platform = PLATFORMS.some(([a, b]) => d > a - 6 && d < b + 6);
    const left = platform ? -Math.min(at.left - 0.4, 5.5) : 0.4 - at.left;
    const across: Point = [left + 0.75, at.right - 1.15];
    m.at(at.x - mid.x, 0, at.z - mid.z, turn, () =>
      crossing(m, 0, across, TOP),
    );
    for (const round of [0, Math.PI]) {
      const [a, b] = across;
      const side = new THREE.Group();
      side.add(crossingWords([0], round ? [-b, -a] : across, TOP));
      side.position.set(at.x - mid.x, 0, at.z - mid.z);
      side.rotation.y = turn + round;
      words.add(side);
    }
  }
  return words;
}

/** All of it, in lengths of some 120 metres that are built one by one. */
export const tramTrack = [
  [24, 616],
  [691, 1240],
].flatMap(([a, b]) => {
  const cuts = steps(a, b, 120);
  return cuts.slice(1).map((q, i) => {
    const p = cuts[i];
    const { x, z } = place((p + q) / 2);
    return {
      name: "Tram on King Salman Street",
      at: [SITE[0] + x, SITE[1] + z] as Point,
      build: () => stretch(p, q),
    };
  });
});
