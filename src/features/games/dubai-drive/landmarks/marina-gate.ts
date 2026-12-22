// The copper frames and blue glass strips on the towers of Marina Gate. They
// stand in front of the mapped walls, which keep their open balcony bands.
import * as THREE from "three";
import { facade, Model, metal } from "./coat";
import { glowSkin, lit } from "./glow";
import type { Point } from "./kit";
import { Solid } from "./solid";

export const GATE: Point = [-12840, 12200];

/** Outline in world metres, height, and where the glass strips stand. */
const TOWERS: [Point[], number, number][] = [
  [
    [
      [-12782.3, 12261.7],
      [-12757.1, 12229.7],
      [-12788.3, 12205.4],
      [-12813.5, 12237.4],
    ],
    206,
    1,
  ],
  [
    [
      [-12855.5, 12201.9],
      [-12879.4, 12230.2],
      [-12850.8, 12254.1],
      [-12826.8, 12225.9],
    ],
    256,
    2,
  ],
  [
    [
      [-12868.2, 12190.5],
      [-12843.3, 12160.1],
      [-12874.2, 12135.1],
      [-12899.1, 12165.4],
    ],
    224,
    3,
  ],
];
const FLOOR = 3.9;
/** The podium ends here; frames start above it. */
const FOOT = 27;

/**
 * Rectangular lines of copper that step across the balconies and carry a strip
 * of orange light. The true path of every frame is not known, so they follow
 * a fixed random walk over the grid of floors and rooms.
 */
export function marinaGate() {
  const m = new Model(1500);
  const copper = metal("#8a4b32", 0.25);
  // Orange lines on the front of the copper; plain copper by day.
  const lines = new Solid().finish(lit("#ff7a24", "#8f5237"));
  const glass = facade("#8fa6b4", "#3f76a6", {
    pane: 1.5,
    storey: FLOOR,
    band: 0.1,
    pier: 0.05,
    depth: 0.08,
  });
  const dark = metal("#4d555b", 0.05);
  for (const [ring, top, seed] of TOWERS) {
    let state = seed * 7919;
    const dice = () => {
      state = (state * 48271) % 2147483647;
      return state / 2147483647;
    };
    const cx = ring.reduce((s, p) => s + p[0], 0) / 4;
    const cz = ring.reduce((s, p) => s + p[1], 0) / 4;
    ring.forEach((a, side) => {
      const b = ring[(side + 1) % 4];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let n: Point = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
      const [mx, mz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (n[0] * (mx - cx) + n[1] * (mz - cz) < 0) n = [-n[0], -n[1]];
      const turn = Math.atan2(n[0], n[1]);
      lines.place
        .makeRotationY(turn)
        .setPosition(mx - GATE[0], 0, mz - GATE[1]);
      m.at(mx - GATE[0], 0, mz - GATE[1], turn, () => {
        // A broad glass strip by one corner and a slim one further along.
        const flip = side % 2 ? -1 : 1;
        for (const [x, w, y1] of [
          [flip * (l / 2 - 4.6), 9, top + 5],
          [flip * (-l * 0.17), 3.6, top - 9],
        ]) {
          m.box([x, FOOT - 3, 0.8], [w, y1 - FOOT + 3, 1.7], glass);
          for (const s of [-1, 1])
            m.box(
              [x + (s * w) / 2, FOOT - 3, 0.85],
              [0.22, y1 - FOOT + 3.4, 1.85],
              dark,
            );
        }
        const cols = Math.round(l / 5);
        const step = l / cols;
        const at = (c: number) => -l / 2 + c * step;
        const bar = (c0: number, r0: number, c1: number, r1: number) => {
          const [x0, x1] = [at(Math.min(c0, c1)), at(Math.max(c0, c1))];
          const [y0, y1] = [Math.min(r0, r1), Math.max(r0, r1)].map(
            (r) => FOOT + r * FLOOR,
          );
          const T = 0.78;
          m.box(
            [(x0 + x1) / 2, y0 - T / 2, 1.95],
            [x1 - x0 + T, y1 - y0 + T, 0.7],
            copper,
          );
          const [w, h] = [x1 - x0 + 0.34, y1 - y0 + 0.34];
          const o = new THREE.Vector3((x0 + x1) / 2, y0 - 0.17, 2.32);
          lines.polygon(
            [
              [-w / 2, 0],
              [w / 2, 0],
              [w / 2, h],
              [-w / 2, h],
            ].map(([x, y]) => new THREE.Vector3(o.x + x, o.y + y, o.z)),
          );
        };
        const rows = Math.floor((top - FOOT) / FLOOR) - 1;
        const paths = Math.round(rows / 3.1);
        for (let k = 0; k < paths; k++) {
          let r = Math.round(((k + dice() * 0.8) * rows) / paths);
          let c = Math.floor(dice() * (cols - 1));
          let way = c < cols / 2 ? 1 : -1;
          const legs = 3 + Math.floor(dice() * 3);
          for (let j = 0; j < legs; j++) {
            if (j % 2 === 0) {
              const to = c + way * (1 + Math.floor(dice() * 2.4));
              const next = Math.min(Math.max(to, 0), cols);
              if (next !== c) bar(c, r, next, r);
              c = next;
              if (dice() < 0.3) way = -way;
            } else {
              const to =
                r + (dice() < 0.72 ? -1 : 1) * (2 + Math.floor(dice() * 4));
              const next = Math.min(Math.max(to, 0), rows);
              if (next !== r) bar(c, r, c, next);
              r = next;
            }
          }
        }
      });
    });
  }
  const group = m.build();
  group.add(lines.build(glowSkin()));
  return group;
}
