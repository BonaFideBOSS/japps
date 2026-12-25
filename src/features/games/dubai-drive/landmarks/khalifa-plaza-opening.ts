// The round opening in the plaza before the Burj Khalifa: a rim of dark granite,
// a balustrade of glass that leans outwards, and a storey below it a court with a
// red basin, in which two tall slabs stand back to back. Measured on street views
// of 2013; no newer picture shows it.
import * as THREE from "three";
import { fading } from "../layers";
import { FIRST, openingSkin } from "../openings";
import { planks } from "./blue-skin";
import {
  chrome,
  type Finish,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { granite, slabs } from "./khalifa-garden-skin";
import type { Point } from "./kit";
import { quads } from "./lake-kit";
import { mosaic, pool as shallow } from "./marina-walk-skin";
import { near, pane, pool, type Street, wash } from "./street-kit";

const MIDDLE: Point = [24.2, 32];
const PLAZA = 4.87;
/** Inner edge of the rim, its outer edge, its top. */
const [EDGE, OUTER, TOP] = [9.95, 11.4, 5.02];
/** The court below: its floor, its ceiling, and how wide it is. */
const [FLOOR, CEILING, COURT] = [-0.6, 3.98, 12.8];

const RIM = slabs("#5b5d61", 1.6, 1.45, { joint: 6 });
const LIP = slabs("#696b6f", 1.6, 1, { joint: 6 });
const PAVING = slabs("#73736f", 0.9, 0.6, { bond: 0.5, joint: 4 });
const BLACK = granite(0.5, "#4a4846", "#1a1918");
/** Brushed steel, bright even in its own shade. */
const FASCIA = chrome("#a5abae");
const WALL = slabs("#b39c7c", 1.2, 0.6, { bond: 0.5, joint: 3 });
const SOFFIT = louvres("#4b4a48", 1.2, 0.3);
const POST = metal("#6e6a62", 0.12);
const RAIL = metal("#c9cccb", 0.2);
const CLIP = metal("#d6d8d6", 0.2);

const on = (r: number, a: number, y: number): Vec => [
  MIDDLE[0] + Math.cos(a) * r,
  y,
  MIDDLE[1] + Math.sin(a) * r,
];
const SIDES = 96;
const turns = Array.from(
  { length: SIDES + 1 },
  (_, i) => (i / SIDES) * Math.PI * 2,
);

/** Level ring between two distances; its pattern runs round the middle. */
function disc(
  m: Model,
  [r0, r1]: Point,
  y: number,
  look: Finish,
  { down = false, mean = r1, from = 0, to = SIDES } = {},
) {
  const corners: Vec[] = [];
  const at: Point[] = [];
  for (let i = from + 1; i <= to; i++) {
    const [a, b] = [turns[i - 1], turns[i]];
    const q = [on(r0, a, y), on(r0, b, y), on(r1, b, y), on(r1, a, y)];
    const w: Point[] = [
      [a * mean, r0],
      [b * mean, r0],
      [b * mean, r1],
      [a * mean, r1],
    ];
    corners.push(...(down ? q : q.reverse()));
    at.push(...(down ? w : w.reverse()));
  }
  quads(m, corners, at, look, [0, down ? -1 : 1, 0]);
}
/** Upright or leaning band from one ring to another, seen from outside or in. */
function drum(
  m: Model,
  [r0, y0]: Point,
  [r1, y1]: Point,
  look: Finish,
  { inside = false, from = 0, to = SIDES } = {},
) {
  const corners: Vec[] = [];
  const at: Point[] = [];
  const high = Math.hypot(r1 - r0, y1 - y0);
  for (let i = from + 1; i <= to; i++) {
    const [a, b] = inside ? [turns[i - 1], turns[i]] : [turns[i], turns[i - 1]];
    corners.push(on(r0, a, y0), on(r0, b, y0), on(r1, b, y1), on(r1, a, y1));
    const s = (t: number) => t * r0;
    at.push([s(a), high], [s(b), high], [s(b), 0], [s(a), 0]);
  }
  quads(m, corners, at, look);
}

function rim(m: Model) {
  disc(m, [EDGE, OUTER - 0.05], TOP, RIM);
  // The edge is cut twice, so that it seems to float a little.
  drum(m, [OUTER, PLAZA + 0.07], [OUTER - 0.05, TOP], LIP);
  drum(m, [OUTER + 0.035, PLAZA - 0.1], [OUTER + 0.035, PLAZA + 0.07], LIP);
  disc(m, [OUTER, OUTER + 0.035], PLAZA + 0.07, LIP);
  drum(m, [EDGE, TOP - 0.95], [EDGE, TOP], FASCIA, { inside: true });
  disc(m, [EDGE, EDGE + 0.45], TOP - 0.95, FASCIA, { down: true });
}

function balustrade(m: Street) {
  const [foot, head] = [
    [10.12, TOP],
    [11.02, 6.03],
  ] as Point[];
  const n = 52;
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => (k / n) * Math.PI * 2);
    const gap = 0.0016;
    pane(m, [
      on(foot[0] + 0.1, a + gap, foot[1] + 0.03),
      on(foot[0] + 0.1, b - gap, foot[1] + 0.03),
      on(head[0] + 0.1, b - gap, head[1] + 0.02),
      on(head[0] + 0.1, a + gap, head[1] + 0.02),
    ]);
  }
  const rail = turns.map((a) => on(10.93, a, 5.9));
  m.bar(rail, 0.03, RAIL, 8);
  near(m, () => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      // Flat bars, broad at the foot and slim at the head.
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const side = (r: number, y: number, k: number): Vec => [
        MIDDLE[0] + c * r - s * k * 0.011,
        y,
        MIDDLE[1] + s * r + c * k * 0.011,
      ];
      const corners: Vec[] = [];
      for (const k of [-1, 1]) {
        const q = [
          side(foot[0] - 0.09, TOP, k),
          side(foot[0] + 0.07, TOP, k),
          side(head[0] - 0.02, head[1] - 0.12, k),
          side(head[0] - 0.09, head[1] - 0.12, k),
        ];
        corners.push(...(k > 0 ? q : q.reverse()));
      }
      corners.push(
        side(foot[0] - 0.09, TOP, 1),
        side(foot[0] - 0.09, TOP, -1),
        side(head[0] - 0.09, head[1] - 0.12, -1),
        side(head[0] - 0.09, head[1] - 0.12, 1),
        side(foot[0] + 0.07, TOP, -1),
        side(foot[0] + 0.07, TOP, 1),
        side(head[0] - 0.02, head[1] - 0.12, 1),
        side(head[0] - 0.02, head[1] - 0.12, -1),
      );
      quads(
        m,
        corners,
        corners.map(([x, y, z]): Point => [x + z, y]),
        POST,
      );
      // Two arms hold the pane, a third the rail.
      for (const t of [0.2, 0.82]) {
        const r = foot[0] + (head[0] - foot[0]) * t;
        const y = foot[1] + (head[1] - foot[1]) * t;
        for (const k of [-1, 1])
          m.bar(
            [side(r, y, 0), side(r + 0.09, y - 0.01, k * 9)],
            0.009,
            CLIP,
            4,
          );
      }
    }
  });
}

function court(m: Street) {
  disc(m, [7.2, COURT], FLOOR, PAVING, { mean: 10 });
  // Pale stone in warm light round the west; glass doors towards the tower.
  const [from, to] = [Math.round(SIDES * 0.5), Math.round(SIDES * 0.72)];
  drum(m, [COURT, FLOOR], [COURT, CEILING], WALL, { inside: true, to: from });
  drum(m, [COURT, FLOOR], [COURT, CEILING], WALL, { inside: true, from: to });
  const doors = paint("#2b2f30", 0.35);
  drum(m, [COURT, FLOOR], [COURT, CEILING], doors, { inside: true, from, to });
  disc(m, [EDGE + 0.44, COURT], CEILING, SOFFIT, { down: true });
  drum(m, [EDGE + 0.45, CEILING], [EDGE + 0.45, TOP - 0.95], SOFFIT);
  for (let i = 0; i < 30; i++) {
    if (i >= 15 && i < 22) continue;
    const a = ((i + 0.5) / 30) * Math.PI * 2;
    wash(m, on(COURT - 0.03, a, FLOOR + 0.05), -a - Math.PI / 2, {
      wide: 2.6,
      high: 4.2,
      hex: "#ffab4a",
      strong: 1.15,
    });
  }
  pool(m, on(0, 0, FLOOR), 30, "#ffb460", 0.55);
}

/** Red mosaic under moving water, a black ring round it, a black plinth in it. */
function basin(m: Street) {
  disc(m, [5.6, 7.2], FLOOR + 0.07, BLACK, { mean: 6.4 });
  drum(m, [7.2, FLOOR - 0.02], [7.2, FLOOR + 0.07], BLACK);
  disc(m, [3.05, 5.6], FLOOR + 0.02, shallow("#6d2320", "#c2452c"), {
    mean: 1,
  });
  drum(m, [3.1, FLOOR - 0.02], [3.1, FLOOR + 0.2], BLACK);
  disc(m, [0, 3.1], FLOOR + 0.2, BLACK);
  // Small round lamps lie in the plinth in rows.
  near(m, () => {
    const dot = lamp("#ffe0a8", 1.5);
    for (const [r, n] of [
      [2.2, 22],
      [2.5, 26],
      [2.8, 30],
    ])
      for (let i = 0; i < n; i++) {
        const [x, y, z] = on(r, ((i + r * 2) / n) * Math.PI * 2, FLOOR + 0.2);
        m.box([x, y, z], [0.075, 0.014, 0.075], dot, i);
      }
  });
}

/** Two upright slabs with a red seam between them; their broad faces are hollow. */
function slabsUpright(m: Street) {
  const [w, thick, gap] = [3.4, 0.62, 0.42];
  const [low, high] = [FLOOR + 0.18, 10.4];
  const HONEY = planks("#c4b08a", "#b09d7a", 0.6, 0.4, { glow: 0.25 });
  const DARK = granite(0.35, "#4b4d4a", "#1f2120");
  const RED = mosaic("#8f1d15", "#5b0f0b", 0.03, 0.9);
  m.at(23.8, 0, 32.3, 0.768, () => {
    const n = 12;
    const at = (x: number, z: number, y: number): Vec => [x, y, z];
    for (const side of [1, -1]) {
      const inner = (gap / 2) * side;
      const face = (x: number) =>
        inner + side * (thick - 0.34 * (1 - ((2 * x) / w) ** 2));
      const [broad, broadAt, lid]: [Vec[], Point[], Vec[]] = [[], [], []];
      for (let i = 0; i < n; i++) {
        const [a, b] = [i, i + 1].map((k) => (k / n - 0.5) * w);
        const [p, q] = side > 0 ? [a, b] : [b, a];
        broad.push(
          at(p, face(p), low),
          at(q, face(q), low),
          at(q, face(q), high),
          at(p, face(p), high),
        );
        broadAt.push([p, 0], [q, 0], [q, high - low], [p, high - low]);
        lid.push(
          at(p, face(p), high),
          at(q, face(q), high),
          at(q, inner, high),
          at(p, inner, high),
        );
      }
      quads(m, broad, broadAt, side > 0 ? HONEY : DARK);
      quads(
        m,
        lid,
        lid.map(([x, , z]): Point => [x, z]),
        DARK,
        [0, 1, 0],
      );
      // Ends of black stone, and the red of the seam.
      const ends: Vec[] = [];
      for (const x of [-w / 2, w / 2]) {
        const q = [
          at(x, inner, low),
          at(x, face(x), low),
          at(x, face(x), high),
          at(x, inner, high),
        ];
        ends.push(...(x * side > 0 ? q.reverse() : q));
      }
      quads(
        m,
        ends,
        ends.map(([, y, z]): Point => [z, high - y]),
        DARK,
      );
      const seam = [
        at(w / 2 - 0.06, inner, low),
        at(-w / 2 + 0.06, inner, low),
        at(-w / 2 + 0.06, inner, high - 0.35),
        at(w / 2 - 0.06, inner, high - 0.35),
      ];
      quads(
        m,
        side > 0 ? seam : seam.reverse(),
        seam.map(([x, y]): Point => [x, y]),
        RED,
      );
      for (const x of [-0.9, 0.9])
        wash(
          m,
          [x, low + 0.05, face(x) + side * 0.03],
          side > 0 ? 0 : Math.PI,
          { wide: 2, high: 8, hex: "#ffb04e", strong: 1.2 },
        );
    }
    m.box([0, low, 0], [w - 0.5, high - low - 0.5, 0.05], RED);
  });
}

export function opening(m: Street) {
  rim(m);
  balustrade(m);
  court(m);
  basin(m);
  slabsUpright(m);
}

/** Marks where the ground of the map is left out, see openings.ts. */
export function lid([x, z]: Point) {
  const g = new THREE.CircleGeometry(EDGE + 0.02, 64).rotateX(-Math.PI / 2);
  g.translate(MIDDLE[0] - x, PLAZA, MIDDLE[1] - z);
  const mesh = new THREE.Mesh(g, openingSkin());
  mesh.renderOrder = FIRST;
  mesh.userData.ghost = true;
  return fading(mesh, 1200);
}
export const OPENING_AT = MIDDLE;
