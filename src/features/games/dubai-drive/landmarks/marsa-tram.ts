// Along the track of the tram at Al Sayorah Street: pale stone kerbs with black
// blocks, the guard rail of three tubes on bent plates, and the end of the island
// with its box and cabinet. After photographs from the street, December 2026.
import { metal, paint, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { AREAS } from "./marsa-ground-data";
import { hung } from "./marsa-kit";
import { lie, long, part } from "./marsa-line";
import { beside, dense } from "./street-ground";
import { near as close, type Street } from "./street-kit";

const STONE = paint("#c4c1b8", 0.12);
const BLACK = paint("#1c1d1f", 0.1);
const TUBE = metal("#a9adad", 0.05);
const PLATE = metal("#8a8884", 0.06);

type To = (p: Point) => Point;
const dirOf = (a: Point, b: Point) => Math.atan2(b[0] - a[0], b[1] - a[1]);

/** Stone kerb, 30 cm high, with a black block of 55 cm every 1.1 metres. */
function stoneKerb(m: Street, line: Point[], to: To) {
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
  f.into(m, STONE);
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

/** Three tubes on plates that bend away from the lane, a plate every 2.4 metres. */
function guardRail(m: Street, line: Point[], to: To) {
  const all = long(line);
  const run = (out: number, up: number, r: number) => {
    const p = beside(line, out).map((q): Vec => {
      const [x, z] = to(q);
      return [x, lie(q[0], q[1]) + up, z];
    });
    m.bar(p, r, TUBE, 5);
  };
  run(0.1, 0.42, 0.05);
  run(0.16, 0.7, 0.05);
  run(0.06, 0.98, 0.062);
  for (let d = 1.2; d < all; d += 2.4) {
    const [p, q] = [
      part(line, d, d + 0.01)[0],
      part(line, d + 0.2, d + 0.21)[0],
    ];
    if (!p || !q) continue;
    const [x, z] = to(p);
    m.at(x, lie(p[0], p[1]), z, dirOf(p, q) - Math.PI / 2, () => {
      // Foot, belly and head of the plate; z points away from the lane.
      m.box([0, -0.1, 0.29], [0.07, 0.52, 0.2], PLATE);
      m.box([0, 0.42, 0.22], [0.07, 0.36, 0.17], PLATE);
      m.box([0, 0.78, 0.12], [0.07, 0.24, 0.18], PLATE);
    });
  }
}

/** Both sides of the corridor towards the bridge, and the side towards the mall. */
export function tramSides(m: Street, near: To) {
  const { tramWest, tramEast } = AREAS;
  for (const line of [...tramWest.kerbs, ...tramEast.kerbs]) {
    if (long(line) < 20) continue;
    // Kerbs run with the paving on their right: the stones stand on that side.
    stoneKerb(m, beside(dense(line, 4), 0.19), near);
    guardRail(m, beside(dense(line, 4), 0.62), near);
  }
}

/** End of the island: ribbed steel box, white cabinet, a slanted end of the rail. */
export function tramEnd(m: Street, near: To) {
  const ribs = hung("#a4a8aa", 0.12, 1.2, 0.3);
  const at = (p: Point, turn: number, build: () => void) => {
    const [x, z] = near(p);
    m.at(x, lie(p[0], p[1]), z, turn, build);
  };
  at([-435.4, 926.9], -0.73, () => {
    m.box([0, 0, 0], [2.9, 1.12, 0.72], ribs);
    m.box([0, 1.12, 0], [3, 0.05, 0.82], paint("#8f9496", 0.05));
    close(m, () => {
      for (const s of [-0.95, 0, 0.95])
        m.box([s, 0.52, 0.365], [0.05, 0.16, 0.02], paint("#3a3d40"));
    });
  });
  at([-439.7, 934], -0.73, () => {
    m.box([0, 0, 0], [1.02, 1.25, 0.5], paint("#e6e5e0", 0.06));
    m.box([0, 1.25, 0], [1.1, 0.05, 0.58], paint("#d4d3cd", 0.05));
    close(m, () => {
      m.box([0, 0.12, 0.256], [0.012, 1.05, 0.012], paint("#6d6f70"));
      m.box([0.09, 0.62, 0.262], [0.03, 0.14, 0.02], paint("#3a3d40"));
    });
  });
}
