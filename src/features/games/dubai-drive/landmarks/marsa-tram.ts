// Along the track of the tram at Al Sayorah Street: pale stone kerbs with black
// blocks, the guard rail of three tubes on bent plates, and the end of the island
// with its box and cabinet. After photographs from the street, December 2026.
import { metal, paint, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { AREAS } from "./marsa-ground-data";
import { lie, long, part } from "./marsa-line";
import { beside, dense } from "./street-ground";
import { near as close, type Street } from "./street-kit";

const STONE = paint("#c4c1b8", 0.12);
const BLACK = paint("#1c1d1f", 0.1);
const TUBE = metal("#94979a", 0.05);
const PLATE = metal("#6f7072", 0.06);
/** Along the main road the kerb is plain grey concrete. */
const GREY = paint("#8f8e89", 0.06);

type To = (p: Point) => Point;
const dirOf = (a: Point, b: Point) => Math.atan2(b[0] - a[0], b[1] - a[1]);

/** Kerb 30 cm high: pale stone with a black block every 1.1 metres, or plain. */
function stoneKerb(m: Street, line: Point[], to: To, plain = false) {
  const [left, right] = [beside(line, -0.17), beside(line, 0.17)];
  const f = new Faces();
  const at = (p: Point, up: number): Vec => {
    const [x, z] = to(p);
    return [x, lie(p[0], p[1]) + up, z];
  };
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, c, d] = [left[i], left[i + 1], right[i], right[i + 1]];
    f.quad(at(b, -0.25), at(a, -0.25), at(a, 0.1), at(b, 0.1));
    f.quad(at(c, -0.25), at(d, -0.25), at(d, 0.1), at(c, 0.1));
    f.quad(at(a, 0.1), at(c, 0.1), at(d, 0.1), at(b, 0.1));
  }
  f.into(m, plain ? GREY : STONE);
  if (plain) return;
  const all = long(line);
  close(m, () => {
    for (let d = 0.4; d + 0.55 <= all; d += 1.1) {
      const [p, q] = [
        part(line, d, d + 0.01)[0],
        part(line, d + 0.55, d + 0.56)[0],
      ];
      if (!p || !q) continue;
      const [x, y, z] = at([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], -0.22);
      m.at(x, y, z, dirOf(p, q), () =>
        m.box([0, 0, 0], [0.366, 0.333, 0.55], BLACK),
      );
    }
  });
}

/** Four tubes on plates that bend away from the lane, a plate every 2.4 metres. */
function guardRail(m: Street, line: Point[], to: To) {
  const all = long(line);
  const run = (out: number, up: number, r: number) => {
    const p = beside(line, out).map((q): Vec => {
      const [x, z] = to(q);
      return [x, lie(q[0], q[1]) + up, z];
    });
    m.bar(p, r, TUBE, 5);
  };
  run(0.03, 0.3, 0.045);
  run(0.02, 0.55, 0.05);
  run(0, 0.8, 0.05);
  run(0.02, 1.06, 0.065);
  for (let d = 1.2; d < all; d += 2.4) {
    const [p, q] = [
      part(line, d, d + 0.01)[0],
      part(line, d + 0.2, d + 0.21)[0],
    ];
    if (!p || !q) continue;
    const [x, z] = to(p);
    m.at(x, lie(p[0], p[1]), z, dirOf(p, q) - Math.PI / 2, () => {
      // Two bent plates: apart on the ground, together under the upper tube.
      for (const e of [-1, 1])
        for (const back of [0, 1])
          m.sheet(
            4,
            1,
            (u, v): Vec => {
              const y = 1.02 * (1 - u) - 0.1 * u;
              const bend = u ** 1.7;
              return [
                e * (0.03 + 0.17 * u ** 2) + (back ? 0.004 : -0.004),
                y,
                0.06 + bend * 0.42 + (v !== back ? 1 : 0) * (0.1 + 0.16 * u),
              ];
            },
            PLATE,
          );
    });
  }
}

/**
 * The part of a kerb that runs along the track. An area ends square across the
 * lanes, and may have a tooth where two pieces of it meet.
 */
function alongTrack(line: Point[]): Point[] {
  const [p, q] = [line[0], line[line.length - 1]];
  const [c, s] = [q[0] - p[0], q[1] - p[1]].map(
    (v) => v / Math.hypot(q[0] - p[0], q[1] - p[1]),
  );
  /** Does the piece that ends at point i lead on, not aside? */
  const on = (i: number) => {
    if (i < 1 || i >= line.length) return false;
    const [x, z] = [line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]];
    const l = Math.hypot(x, z);
    return l > 0.5 && x * c + z * s > l * 0.88;
  };
  return line.filter((_, i) => on(i) || on(i + 1));
}

/** Both sides of the corridor towards the bridge, and the side towards the mall. */
export function tramSides(m: Street, near: To) {
  const { tramWest, tramEast } = AREAS;
  for (const kerb of [...tramWest.kerbs, ...tramEast.kerbs]) {
    if (long(kerb) < 20) continue;
    const plain = tramEast.kerbs.includes(kerb);
    const line = alongTrack(kerb);
    // Kerbs run with the paving on their right: the stones stand on that side.
    stoneKerb(m, beside(dense(line, 4), 0.19), near, plain);
    guardRail(m, beside(dense(line, 4), 0.62), near);
  }
}

/** From the ribbed box on, the rail runs along the lane, its back to the track. */
const NORTH_RAIL: Point[] = [
  [-436.9, 927.2],
  [-433, 930.7],
];
/** On the far side of the track another one begins with slanted tubes. */
const SOUTH_RAIL: Point[] = [
  [-436.6, 936],
  [-439.2, 933.4],
  [-442.6, 929.3],
  [-446.4, 924.9],
];

/** What stands on the tram's island at its near end. */
export function tramEnd(m: Street, near: To) {
  guardRail(m, dense(NORTH_RAIL, 4), near);
  guardRail(m, dense(SOUTH_RAIL, 4), near);
  const at = (p: Point, turn: number, build: () => void) => {
    const [x, z] = near(p);
    m.at(x, lie(p[0], p[1]), z, turn, build);
  };
  // The tubes come down to the ground.
  const down = dirOf(SOUTH_RAIL[1], SOUTH_RAIL[0]);
  at(SOUTH_RAIL[0], down, () => {
    for (const [side, up, far] of [
      [0.03, 0.3, 0.35],
      [0.02, 0.55, 0.65],
      [0, 0.8, 0.95],
      [0.02, 1.06, 1.3],
    ])
      m.bar(
        [
          [side, up, 0],
          [side, 0, far],
        ],
        0.055,
        TUBE,
        5,
      );
  });
  // Box of ribbed steel, light and dark in turn, with a plate of arrows on its end.
  at([-430.9, 932.1], -0.73, () => {
    const [l, h, d] = [3.8, 1.3, 0.72];
    m.box([0, 0, 0], [l, h, d], paint("#8e9294", 0.06));
    const rib = paint("#b4b8b9", 0.08);
    for (let i = 0; i < 22; i++)
      m.box(
        [-l / 2 + 0.09 + i * 0.172, 0.02, 0],
        [0.08, h - 0.04, d + 0.05],
        rib,
      );
    m.box([0, h, 0], [l + 0.08, 0.05, d + 0.1], paint("#7d8284", 0.06));
    m.at(l / 2 + 0.03, 0, 0.12, Math.PI / 2, () => {
      m.box([0, 0.25, 0], [0.36, 1.02, 0.03], paint("#eceae4", 0.25));
      const f = new Faces();
      for (let i = 0; i < 5; i++) {
        const y = 0.3 + i * 0.19;
        const z = 0.02;
        f.quad(
          [-0.17, y, z],
          [0, y + 0.13, z],
          [0, y + 0.23, z],
          [-0.17, y + 0.1, z],
        );
        f.quad(
          [0, y + 0.13, z],
          [0.17, y, z],
          [0.17, y + 0.1, z],
          [0, y + 0.23, z],
        );
      }
      f.into(m, paint("#17181a", 0.05));
    });
  });
  // White cabinet, a thick white mast with clamps, a thin one with cameras.
  at([-434.7, 936], -0.73, () => {
    m.box([0, 0, 0], [0.98, 1.45, 0.5], paint("#d9d9d4", 0.06));
    m.box([0, 1.45, 0], [1.06, 0.05, 0.58], paint("#c9c8c2", 0.05));
    close(m, () => {
      m.box([0, 0.12, 0.256], [0.012, 1.25, 0.012], paint("#6d6f70"));
      m.box([0.09, 0.72, 0.262], [0.03, 0.14, 0.02], paint("#3a3d40"));
    });
  });
  at([-436.4, 934.9], -0.73, () => {
    const white = paint("#d6d8d8", 0.08);
    m.box([0, 0, 0], [0.4, 0.04, 0.4], white);
    m.bar(
      [
        [0, 0, 0],
        [0, 7.5, 0],
      ],
      0.13,
      white,
      12,
    );
    for (const y of [6.4, 6.75, 7.1])
      m.box([0.05, y, 0.05], [0.42, 0.14, 0.36], paint("#a9acad", 0.08));
  });
}
