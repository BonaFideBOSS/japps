// Railing along Burj Lake: a thick bronze-grey tube to lean on, a thin rail
// under it, flat bars, and posts of two flat plates.

import { mesh } from "./blue-skin";
import { type Model, metal, type Vec } from "./coat";
import type { Point } from "./kit";
import { groundAt, quads } from "./lake-kit";
import { LIFT, SHORE } from "./lake-shore";

const TUBE = metal("#8f887b", 0.3);
const FLAT = metal("#a7a49b", 0.25);
/** Two bars to each cell; from afar they are not drawn at all. */
const BARS = mesh("#a9a69e", "#a9a69e", 0.075, 0);
/** Metres from the edge of the water. */
const BACK = -0.34;

export function shoreRail(m: Model, [u0, u1]: Point) {
  const n = Math.max(Math.round((u1 - u0) / 3), 1);
  const spots = Array.from({ length: n + 1 }, (_, i) => {
    const u = u0 + ((u1 - u0) * i) / n;
    const [x, z] = SHORE.at(u, BACK);
    return { x, z, y: groundAt(x, z) + LIFT + 0.07, t: SHORE.along(u) };
  });
  const line = (h: number) => spots.map(({ x, y, z }): Vec => [x, y + h, z]);
  m.bar(line(1.08), 0.045, TUBE, 6);
  m.bar(line(0.97), 0.012, FLAT, 4);
  m.bar(line(0.1), 0.016, FLAT, 4);
  const corners: Vec[] = [];
  const at: Point[] = [];
  const [low, high] = [line(0.1), line(0.97)];
  for (let i = 1; i <= n; i++) {
    corners.push(low[i - 1], low[i], high[i], high[i - 1]);
    const cells = Math.round(
      Math.hypot(low[i][0] - low[i - 1][0], low[i][2] - low[i - 1][2]) / 0.24,
    );
    at.push([0, 0.25], [cells, 0.25], [cells, 0.25], [0, 0.25]);
  }
  quads(m, corners, at, BARS);
  m.fine = true;
  for (const { x, y, z, t } of spots) {
    const turn = Math.atan2(-t[1], t[0]);
    for (const s of [-0.035, 0.035])
      m.box([x + t[0] * s, y, z + t[1] * s], [0.012, 1.05, 0.09], FLAT, turn);
    m.box([x, y, z], [0.2, 0.015, 0.16], FLAT, turn);
  }
  m.fine = false;
}
