// The side of Cluster A that looks over the inlet to Cluster M: the wine-red
// front of the French brasserie under the edge of the deck, the words of the
// restaurant and the supermarket on the white podiums above, and the grey wall
// with white pointed arches beside them. In the axes of the deck, after
// photographs of December 2026.
import * as THREE from "three";
import { DECK, type Deck, streetBelow } from "../decks";
import { facade, lamp, type Model, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { Street } from "./street-core";
import { parasol } from "./street-kit";
import { letters } from "./street-signs";

const RED = paint("#84162a", 0.1);
const DEEP = paint("#5d0e1d", 0.08);
const EDGE = paint("#6e1122", 0.08);
const GILT = paint("#d9b3a4", 0.25);
const PANE = paint("#1b1a1c");
const CURTAIN = paint("#d8dadb", 0.35);
const CARD = paint("#dfe0dc", 0.3);
const IRON = metal("#1f2022");
const LIGHT = lamp("#fff1d8", 1.2);
const WHITE = paint("#e4e1d9", 0.12);
const SEAM = paint("#a9a69e");
const SLATE = paint("#5b5e61");
const TIMBER = paint("#4a4d49");
const SAIL = paint("#8fa58f", 0.05);
const GLASS = facade("#d9d7d0", "#2c3336", {
  pane: 1.2,
  storey: 2.1,
  band: 0.03,
  pier: 0.05,
  depth: 0.08,
});

/** One field of the red front: its windows, its words and how they are written. */
interface Bay {
  panes: number;
  words?: string;
  script?: boolean;
  /** Windows covered from top to bottom. */
  shut?: boolean;
  door?: boolean;
}
/** From the stairs beside the car park round the corner, as seen from the lake. */
const FRONT: { from: Point; to: Point; bays: Bay[] }[] = [
  {
    from: [43.5, -60.2],
    to: [43.5, -76],
    bays: [
      { panes: 4, words: "CQ FRENCH BRASSERIE", shut: true },
      { panes: 6, words: "LA BRASSERIE" },
      { panes: 6, words: "Lunch · Apéritif · Dinner", script: true },
      { panes: 2 },
    ],
  },
  {
    from: [43.5, -76],
    to: [38, -81.5],
    bays: [
      { panes: 4, words: "CQ FRENCH BRASSERIE" },
      { panes: 4, words: "BAR À VINS" },
    ],
  },
  {
    from: [38, -81.5],
    to: [16.2, -81.5],
    bays: [
      { panes: 6, words: "Recettes Françaises Traditionnelles", script: true },
      { panes: 6, words: "RENDEZ-VOUS À CQ" },
      { panes: 5, words: "LA FRANCE" },
      { panes: 2, words: "CQ FRENCH BRASSERIE", door: true },
      { panes: 0 },
    ],
  },
];
const TALL = DECK - 0.74;

/** Runs `draw` in the plane of a wall: x along it, z out of it. */
function on(
  m: Model,
  [ax, az]: Point,
  [bx, bz]: Point,
  y: number,
  draw: (long: number) => void,
) {
  const l = Math.hypot(bx - ax, bz - az);
  m.at(ax, y, az, Math.atan2(az - bz, bx - ax), () => draw(l));
}

/** A point of a line of the edge, moved in behind it. */
function inset([ax, az]: Point, [bx, bz]: Point, s = 1): Point {
  const l = Math.hypot(bx - ax, bz - az);
  return [ax - (s * (az - bz) * 0.22) / l, az - (s * (bx - ax) * 0.22) / l];
}

/** Window with a rounded head, its lower half behind a white curtain. */
function pane(m: Model, x: number, shut: boolean) {
  const [w, y0, y1] = [0.21, 1.46, 2.56];
  const s = new THREE.Shape();
  s.moveTo(x - w, y0);
  s.lineTo(x + w, y0);
  s.lineTo(x + w, y1 - 0.16);
  s.quadraticCurveTo(x + w, y1, x, y1);
  s.quadraticCurveTo(x - w, y1, x - w, y1 - 0.16);
  m.add(
    new THREE.ShapeGeometry(s, 4).translate(0, 0, 0.075),
    shut ? CURTAIN : PANE,
  );
  if (!shut) m.box([x, y0 + 0.01, 0.08], [w * 2 - 0.02, 0.58, 0.012], CURTAIN);
}

function lantern(m: Model, x: number) {
  m.box([x, 3.42, 0.2], [0.05, 0.05, 0.26], IRON);
  m.box([x, 2.92, 0.3], [0.2, 0.36, 0.2], LIGHT);
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      m.box([x + s * 0.1, 2.92, 0.3 + t * 0.1], [0.022, 0.38, 0.022], IRON);
  m.box([x, 3.28, 0.3], [0.26, 0.1, 0.26], IRON);
  m.box([x, 2.86, 0.3], [0.16, 0.06, 0.16], IRON);
}

function brasserie(m: Street, y: number) {
  // A hand's breadth behind the edge of the deck above it.
  for (const { from, to, bays } of FRONT)
    on(m, inset(from, to), inset(to, from, -1), y, (long) => {
      // A pier stands on both sides of every field.
      const PIER = 0.5;
      const share = bays.map((b) => (b.panes ? b.panes * 0.6 + 0.5 : 1.4));
      const sum = share.reduce((a, b) => a + b, 0);
      const free = long - PIER * (bays.length + 1);
      m.box([long / 2, 0, -0.16], [long, TALL, 0.32], RED);
      m.box([long / 2, 0, 0.03], [long, 0.3, 0.1], EDGE);
      m.box([long / 2, TALL - 0.14, 0.06], [long, 0.12, 0.18], EDGE);
      let x = 0;
      const stop = (at: number, last: boolean) => {
        m.box([at + PIER / 2, 0, 0.07], [PIER, TALL - 0.14, 0.14], RED);
        const was = m.fine;
        m.fine = true;
        m.box([at + PIER / 2, 2.7, 0.09], [PIER + 0.08, 0.09, 0.16], EDGE);
        lantern(m, at + PIER / 2);
        if (!last || bays.length < 5)
          m.box([at + PIER / 2, 1.5, 0.146], [0.4, 0.66, 0.02], CARD);
        m.fine = was;
      };
      stop(0, false);
      bays.forEach((bay, i) => {
        const wide = (free * share[i]) / sum;
        x += PIER;
        const mid = x + wide / 2;
        // Fascia with rounded golden line and words.
        m.box([mid, 2.82, 0.02], [wide, 0.72, 0.05], DEEP);
        const was = m.fine;
        m.fine = true;
        if (bay.words) {
          const w = wide - 0.24;
          m.box([mid, 2.9, 0.052], [w, 0.028, 0.016], GILT);
          m.box([mid, 3.44, 0.052], [w - 0.3, 0.028, 0.016], GILT);
          for (const s of [-1, 1]) {
            m.box([mid + (s * w) / 2, 2.9, 0.052], [0.028, 0.4, 0.016], GILT);
            m.bar(
              [
                [mid + (s * w) / 2, 3.29, 0.056],
                [mid + s * (w / 2 - 0.05), 3.4, 0.056],
                [mid + s * (w / 2 - 0.16), 3.455, 0.056],
              ],
              0.014,
              GILT,
              4,
            );
          }
          letters(m, bay.words, [mid, 3.17, 0.047], 0, {
            high: bay.script ? 0.2 : 0.17,
            font: bay.script ? "script" : "deco",
            color: "#ecd5cb",
            wide: Math.min(bay.words.length * 0.135, w * 0.74),
          });
        } else
          for (let k = -4; k <= 4; k++)
            m.box([mid + k * 0.13, 2.9, 0.05], [0.05, 0.5, 0.02], EDGE);
        m.box([mid, 2.68, 0.05], [wide, 0.06, 0.1], EDGE);
        m.box([mid, 1.36, 0.05], [wide, 0.06, 0.1], EDGE);
        // Raised frames below the windows.
        const n = Math.max(Math.round(wide / 1.3), 1);
        for (let k = 0; k < n; k++) {
          const c = x + ((k + 0.5) * wide) / n;
          const half = wide / n / 2 - 0.1;
          for (const [u, v, a, b] of [
            [c, 0.44, half * 2, 0.03],
            [c, 1.2, half * 2, 0.03],
            [c - half, 0.44, 0.03, 0.79],
            [c + half, 0.44, 0.03, 0.79],
          ])
            m.box([u, v, 0.012], [a, b, 0.02], EDGE);
        }
        for (let k = 0; k < bay.panes; k++) {
          const c = mid + (k - (bay.panes - 1) / 2) * 0.6;
          if (bay.door && !k) {
            m.box([c, 0.06, 0.02], [0.95, 2.5, 0.05], DEEP);
            m.box([c, 1.3, 0.05], [0.6, 1.05, 0.012], PANE);
          } else pane(m, bay.door ? c + 0.5 : c, bay.shut === true);
        }
        m.fine = was;
        x += wide;
        stop(x, i === bays.length - 1);
      });
    });
}

/** White panels, tall windows and the Arabic name of the supermarket. */
function supermarket(m: Street) {
  on(m, [74.4, -25.5], [54.6, -25.5], 0.12, (long) => {
    const high = 6.6;
    m.box([long / 2, 0, 0.12], [long, high, 0.24], WHITE);
    for (const [x, w] of [
      [3.4, 4.7],
      [9.5, 5.6],
      [15.8, 3.8],
    ]) {
      m.box([x, 0.02, 0.2], [w, 4.35, 0.12], GLASS);
      m.box([x, 4.36, 0.2], [w + 0.16, 0.09, 0.16], SEAM);
    }
    const was = m.fine;
    m.fine = true;
    for (let y = 0.75; y < high; y += 0.75)
      for (const [a, b] of y < 4.3
        ? [
            [0, 1],
            [5.8, 6.6],
            [12.4, 13.8],
            [17.8, long],
          ]
        : [[0, long]])
        m.box([(a + b) / 2, y, 0.241], [b - a, 0.016, 0.006], SEAM);
    for (let x = 0.7; x < long; x += 1.24)
      m.box([x, 4.5, 0.241], [0.016, high - 4.5, 0.006], SEAM);
    m.fine = was;
    letters(m, "جرانديوس سوبرماركت", [9.4, 5.55, 0.25], 0, {
      high: 0.72,
      wide: 9.4,
      font: "bold",
      color: "#8d9092",
      deep: 0.07,
      side: "#6f7274",
      light: "back",
    });
    letters(m, "ENTRANCE", [4.1, 2.5, 0.27], 0, {
      high: 0.24,
      font: "bold",
      color: "#f2f3f1",
    });
    m.fine = true;
    for (const [x, z] of [
      [3, 2.4],
      [7.4, 2.6],
      [11.6, 2.4],
    ])
      parasol(m, [x, 0, z], 0, { wide: 2.8, color: "#e9e0cb" });
    m.fine = was;
  });
  // The next shops on the lower stretch of wall.
  on(m, [54.4, -25.5], [33, -25.5], 0.12, () => {
    for (const [x, w] of [
      [2.4, 2.6],
      [6.6, 4.4],
      [15.4, 4.8],
    ])
      m.box([x, 0.02, 0.04], [w, 2.9, 0.1], GLASS);
    letters(m, "beauty", [6.6, 3.4, 0.02], 0, {
      high: 0.42,
      font: "round",
      color: "#6d3327",
    });
    m.box([15.4, 3.05, 0.14], [5, 1.15, 0.1], paint("#1f7f78", 0.25));
    letters(m, "Eatzone", [15.4, 3.74, 0.2], 0, {
      high: 0.42,
      font: "round",
      color: "#f3f6f3",
    });
    letters(m, "restaurant", [15.4, 3.27, 0.2], 0, {
      high: 0.2,
      font: "round",
      color: "#e9b03b",
    });
  });
}

/** Grey wall of the garden under the deck, white pointed arches drawn on it. */
function garden(m: Street, y: number) {
  on(m, [66, -53.5], [50.8, -53.5], y, (long) => {
    m.box([long / 2, 0, -0.15], [long, 2.9, 0.3], SLATE);
    for (let i = 0; i < 4; i++) {
      const x = 2 + i * 3.9;
      const line = (w: number, top: number): Vec[] =>
        [
          [-w, 0.25],
          [-w, 1.35],
          [-w * 1.04, 1.6],
          [-w * 0.8, 1.95],
          [-w * 0.35, 2.15],
          [0, top],
          [w * 0.35, 2.15],
          [w * 0.8, 1.95],
          [w * 1.04, 1.6],
          [w, 1.35],
          [w, 0.25],
        ].map(([u, v]): Vec => [x + u, v, 0.03]);
      m.bar(line(0.95, 2.42), 0.075, WHITE, 5);
    }
    // Slanting beams with cloth over the garden behind the wall.
    const was = m.fine;
    m.fine = true;
    for (let i = 0; i <= 9; i++)
      m.bar(
        [
          [(i / 9) * long, 2.95, 0],
          [(i / 9) * long - 1.4, 3.25, -3.4],
        ],
        0.05,
        TIMBER,
        4,
      );
    m.sheet(
      6,
      1,
      (u, v): Vec => [
        u * long - v * 1.4,
        3.02 + v * 0.25 + Math.sin(u * 18) * 0.05,
        -0.2 - v * 3.1,
      ],
      SAIL,
      [long, 3.2],
    );
    m.fine = was;
  });
}

export function lakeFrontA(deck: Deck): THREE.Object3D[] {
  const m = new Street(230);
  const ground = -DECK + streetBelow(deck, 40, -78) + 0.13;
  brasserie(m, ground);
  garden(m, ground);
  supermarket(m);
  // Over the windows of the podium, at its end towards the car park.
  on(m, [39.5, -51.2], [39.5, -74], 0.12, () =>
    letters(m, "Rohini", [3.7, 4.2, 0.02], 0, {
      high: 0.92,
      wide: 2.3,
      font: "slab",
      color: "#2ea39d",
      deep: 0.06,
      light: "back",
    }),
  );
  return m.build().children.slice();
}
