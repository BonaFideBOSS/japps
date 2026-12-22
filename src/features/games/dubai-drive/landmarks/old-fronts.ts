// Two buildings of the old shopping streets that people know by their fronts:
// the arcades of Naif Market and the oval openings over Al Fahidi Street.
import * as THREE from "three";
import {
  type Finish,
  goods,
  grow,
  lamp,
  Model,
  paint,
  paved,
  weave,
} from "./coat";
import { NAIF_RISE, settle } from "./ground-rise";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { type Board, boardMesh, TRADES } from "./market-signs";

/** Outline of Naif Market in the map, left to right as seen from outside. */
// biome-ignore format: a table of coordinates
const NAIF: Point[] = [[3064.5,-8251.1],[3095.1,-8197],[3105.3,-8202.7],[3102.2,-8208.3],[3122.8,-8219.9],[3125.7,-8214.8],[3131.9,-8218.2],[3130,-8221.7],[3137.4,-8225.8],[3100.3,-8291.4],[3093.9,-8287.9],[3092.9,-8289.8],[3086.2,-8286.1],[3087.5,-8283.9],[3067.1,-8272.5],[3064.8,-8276.4],[3058.6,-8272.9],[3059.8,-8270.8],[3053.1,-8267.1],[3062.8,-8250.1]];
export const NAIF_AT: Point = [3095, -8244];

/** Wall over an arch of `span` metres whose edge runs in small round lobes. */
function scallop(bay: number, span: number, y0: number, y1: number) {
  const s = new THREE.Shape();
  s.moveTo(-bay / 2, y1)
    .lineTo(-bay / 2, y0)
    .lineTo(-span / 2, y0);
  const lobes = 7;
  for (let i = 1; i < lobes * 4; i++) {
    const t = i / (lobes * 4);
    const a = Math.PI * (1 - t);
    const k = 0.88 + 0.12 * Math.abs(Math.sin(t * lobes * Math.PI));
    s.lineTo((Math.cos(a) * span * k) / 2, y0 + Math.sin(a) * 1.15 * k);
  }
  s.lineTo(span / 2, y0)
    .lineTo(bay / 2, y0)
    .lineTo(bay / 2, y1);
  return new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false });
}

/** Naif Market: two sand storeys, shops behind a row of scalloped arches. */
export function naifMarket() {
  const m = new Model(300);
  const ring = NAIF.map(([x, z]): Point => [x - NAIF_AT[0], z - NAIF_AT[1]]);
  const wall = paint("#d8c09a", 0.75);
  const shade = paint("#c3a77d", 0.6);
  const deep = paint("#a88d66", 0.4);
  const white = paint("#f2f0ea", 0.8);
  const lattice = weave("#f2f0ea", "#9d8c6d", 0.3, 0.7);
  const [FLOOR, ROOF, TOP, IN] = [4.7, 9.1, 10.3, 2.7];
  const boards: Board[] = [];
  const [first, count] = TRADES.dresses;
  m.tower(
    [
      { y: FLOOR, p: ring },
      { y: ROOF, p: ring },
    ],
    wall,
    paint("#bfae90"),
  );
  m.plate({ y: FLOOR, p: ring }, paint("#e9dfc8", 1));
  m.plate({ y: 0.2, p: grow(ring, 0.4) }, paved("#a08f86", 0.4, 0.2, 0.7));
  m.solid(grow(ring, -IN), 0, FLOOR, wall, wall);
  let shop = 0;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    m.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, turn, () => {
      const open = l > 9;
      const n = open ? Math.max(Math.round(l / 4.3), 1) : 1;
      const bay = l / n;
      // Moulding between the storeys and under the roof.
      m.box([0, FLOOR - 0.05, 0.02], [l + 0.2, 0.22, 0.24], shade);
      m.box([0, ROOF - 0.1, 0.02], [l + 0.2, 0.2, 0.24], shade);
      for (let k = 0; k <= n; k++) {
        const x = (k - n / 2) * bay;
        m.box([x, ROOF, -0.16], [0.55, TOP - ROOF + 0.15, 0.4], wall);
      }
      for (let k = 0; k < n; k++) {
        const x = (k - (n - 1) / 2) * bay;
        const w = bay - 0.5;
        panel(m, x - w / 2, x + w / 2, ROOF + 0.12, TOP - 0.12, -0.08, lattice);
        for (const y of [ROOF, TOP - 0.12])
          m.box([x, y, -0.14], [w, 0.14, 0.2], white);
        if (l < 3) continue;
        // Blank panels: a broad one above two tall ones, with a shaded head.
        const field = (u0: number, u1: number, y0: number, y1: number) => {
          panel(m, x + u0, x + u1, y0, y1, 0.02, shade);
          panel(m, x + u0, x + u1, y1 - 0.12, y1, 0.035, deep);
          panel(m, x + u0, x + u0 + 0.07, y0, y1, 0.035, deep);
        };
        const f = Math.min(bay * 0.36, 1.6);
        field(-f, f, 8.05, 8.65);
        field(-f, -0.18, 5.6, 7.8);
        field(0.18, f, 5.6, 7.8);
        if (!open) {
          // Corner pavilions are closed, with one tall carved niche.
          const span = Math.min(bay - 1.4, 2.6);
          const side = (bay - span) / 2;
          panel(m, x - bay / 2, x + bay / 2, 0, FLOOR, 0.01, wall);
          m.add(
            scallop(bay, span, 2.4, FLOOR - 0.05).translate(x, 0, -0.28),
            wall,
          );
          for (const s of [-1, 1])
            m.box(
              [x + (s * (span + side)) / 2, 0, -0.08],
              [side, 2.4, 0.4],
              wall,
            );
          panel(m, x - span / 2, x + span / 2, 0.2, 3.5, 0.03, deep);
          panel(
            m,
            x - span / 2 + 0.2,
            x + span / 2 - 0.2,
            0.4,
            3.2,
            0.05,
            weave("#e6d3ae", "#8d7450", 0.34, 0.7),
          );
          continue;
        }
        m.add(scallop(bay, bay - 0.9, 3.05, FLOOR).translate(x, 0, -0.4), wall);
        for (const s of [-1, 1]) {
          const u = x + s * (bay / 2 - 0.12);
          m.box([u, 0, -0.2], [0.5, 3.05, 0.42], wall);
          m.box([u, 0, -0.2], [0.66, 0.7, 0.56], shade);
          m.box([u, 2.85, -0.2], [0.66, 0.2, 0.56], shade);
        }
        // Clothes shops at the back of the arcade.
        const z = -IN + 0.08;
        panel(
          m,
          x - bay / 2 + 0.15,
          x + bay / 2 - 0.15,
          0.25,
          2.85,
          z,
          goods("#e7d6b4", "#a34a62", 0.45, 1.1, 0.85, 0.9),
        );
        boards.push({
          name: first + (shop++ % count),
          at: [
            (a[0] + b[0]) / 2 +
              x * Math.cos(turn) +
              (z + 0.12) * Math.sin(turn),
            3.4,
            (a[1] + b[1]) / 2 +
              (z + 0.12) * Math.cos(turn) -
              x * Math.sin(turn),
          ],
          turn,
          w: bay - 0.3,
          h: 0.85,
        });
        m.fine = true;
        // A rail of dresses between the piers and lamps under the ceiling.
        if (k % 2) {
          m.sheet(
            1,
            1,
            (u, v) => [x + (u - 0.5) * 2.2, 0.75 + 1.15 * v, -1.5],
            goods("#7a6248", "#b0503c", 0.32, 1.15, 1, 0.7),
            [2.2, 1.15],
          );
          for (const s of [-1.1, 1.1])
            m.box([x + s, 0, -1.5], [0.04, 1.95, 0.04], paint("#8d9092"));
        }
        m.box([x, FLOOR - 0.12, -1.4], [1.1, 0.06, 0.14], lamp("#fff4de", 1));
        m.box([x + bay / 2, 3.2, 0.1], [0.18, 0.3, 0.18], lamp("#ffb95a", 1));
        m.fine = false;
      }
    });
  });
  const group = m.build();
  group.add(boardMesh(boards));
  return settle(group, NAIF_AT, NAIF_RISE);
}

/** Ends of the two street fronts, left to right as seen from the street. */
const FRONTS: [Point, Point][] = [
  [
    [2068.7, -7255.2],
    [2117.7, -7248.8],
  ],
  [
    [2117.7, -7248.8],
    [2119.3, -7271.7],
  ],
];
export const OVALS_AT: Point = [2100, -7258];

/** Concrete screen of tall ovals, floor above floor, over the shops. */
export function ovalScreen() {
  const m = new Model(700);
  const cream: Finish = paint("#c8bfb0", 0.45);
  const edge = paint("#b3a998", 0.35);
  const [LOW, STOREY, FLOORS, OUT] = [5.6, 3.3, 5, 0.75];
  for (const [a, b] of FRONTS) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    const n = Math.round(l / 1.3);
    const w = l / n;
    // One opening: the plate round it and its rim, as deep as the wall.
    const [r, half] = [w * 0.4, STOREY / 2 - 0.2];
    const hole = Array.from({ length: 14 }, (_, i): Point => {
      const t = ((i + 0.5) / 14) * Math.PI * 2;
      return [
        Math.cos(t) * r,
        Math.sin(t) * r + Math.sign(Math.sin(t)) * (half - r),
      ];
    });
    const plate = new THREE.Shape([
      new THREE.Vector2(-w / 2, -STOREY / 2),
      new THREE.Vector2(w / 2, -STOREY / 2),
      new THREE.Vector2(w / 2, STOREY / 2),
      new THREE.Vector2(-w / 2, STOREY / 2),
    ]);
    plate.holes.push(
      new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y))),
    );
    m.at(
      (a[0] + b[0]) / 2 - OVALS_AT[0],
      0,
      (a[1] + b[1]) / 2 - OVALS_AT[1],
      turn,
      () => {
        for (let f = 0; f < FLOORS; f++)
          for (let i = 0; i < n; i++) {
            const [x, y] = [(i - (n - 1) / 2) * w, LOW + (f + 0.5) * STOREY];
            m.add(new THREE.ShapeGeometry(plate).translate(x, y, OUT), cream);
            m.sheet(
              14,
              1,
              (u, v) => {
                const [p, q] = hole[Math.round(u * 14) % 14];
                return [x + p, y + q, OUT - 0.5 * v];
              },
              edge,
            );
          }
        // Frame round the field, closed at the sides and from below.
        const top = LOW + FLOORS * STOREY;
        m.box([0, top, OUT / 2], [l + OUT * 2, 0.7, OUT + 0.04], cream);
        m.box([0, LOW - 0.35, OUT / 2], [l + OUT * 2, 0.36, OUT + 0.04], cream);
        for (const s of [-1, 1])
          m.box(
            [s * (l / 2 + OUT / 2), LOW, OUT / 2],
            [OUT, top - LOW, OUT],
            cream,
          );
      },
    );
  }
  return m.build();
}
