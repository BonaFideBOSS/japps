// The seven black pools between the Burj Khalifa and the lake. Towards the lake
// each is held by a wall of brown granite over which its water runs; elsewhere it
// lies flush with the stone or the grass beside it.
import type * as THREE from "three";
import { fading } from "../layers";
import { type Terrace, terraces } from "../terraces";
import type { Model, Vec } from "./coat";
import { lay, outside, pieces, ringOf } from "./khalifa-garden-lines";
import { granite, slabs } from "./khalifa-garden-skin";
import { SINK } from "./khalifa-pool-levels";
import { type Sheet, waters } from "./khalifa-pool-water";
import type { Point } from "./kit";
import { quads } from "./lake-kit";

/** Width of the smooth stone on top of the walls. */
const COPE = 0.14;
/** Walls over which water runs, and the drier ones of the small upper pool. */
const WET = granite(1);
const DRY = granite(0.12, "#5d5a58", "#2e2c2c");
const LIP = granite(0.85, "#7a675a", "#33291f");
const PALE = granite(0, "#9a9591", "#6e6965");
/** What a pool shows until its water is there, and in the mirror of others. */
const FLOOR = slabs("#2f2a28", 0.75, 0.75, { joint: 4, gloss: 1 });

/** How sheltered the water of each pool lies: 1 is a mirror. */
const CALM: Record<string, number> = {
  "pool W1": 0.97,
  "pool W2": 0.84,
  "pool W3": 0.42,
  "pool U": 0.35,
  "pool P5": 0.2,
  "pool P6": 0.12,
  "pool P7": 0.8,
};

/** Metres that the wall of a pool stands out of the ground at every corner. */
const heights = (ring: Vec[]) =>
  ring.map((p, i) => {
    const n = ring.length;
    return p[1] - outside(ring[(i + n - 1) % n], p, ring[(i + 1) % n], 0.12);
  });

/** Moves every side of a ring inwards by its own distance. */
function inset(ring: Vec[], by: number[]): Point[] {
  const n = ring.length;
  return ring.map((p, i): Point => {
    const [a, b] = [ring[(i + n - 1) % n], ring[(i + 1) % n]];
    const way = (q: Vec, r: Vec): Point => {
      const l = Math.hypot(r[0] - q[0], r[2] - q[2]) || 1;
      return [(r[0] - q[0]) / l, (r[2] - q[2]) / l];
    };
    const [t, u] = [way(a, p), way(p, b)];
    // Inwards is to the left of the way round.
    const [m, o]: Point[] = [
      [t[1], -t[0]],
      [u[1], -u[0]],
    ];
    const [d, e] = [by[(i + n - 1) % n], by[i]];
    const det = m[0] * o[1] - m[1] * o[0];
    if (Math.abs(det) < 0.12) {
      const k = (d + e) / 2;
      return [p[0] + ((m[0] + o[0]) / 2) * k, p[2] + ((m[1] + o[1]) / 2) * k];
    }
    const [x, z] = [(d * o[1] - e * m[1]) / det, (e * m[0] - d * o[0]) / det];
    // The tips of the narrow pools are cut off before they get endless.
    const far = Math.min(1, 1.1 / (Math.hypot(x, z) || 1));
    return [p[0] + x * far, p[2] + z * far];
  });
}

/** Walls, copes and rims of one pool; hands back its water. */
function basin(m: Model, pool: Terrace): Sheet {
  const ring = ringOf(pool);
  const n = ring.length;
  const high = heights(ring);
  const walled = ring.map(
    (_, i) => Math.max(high[i], high[(i + 1) % n]) > 0.07,
  );
  const inner = inset(
    ring,
    walled.map((w) => (w ? COPE : 0)),
  );
  const top = ring[0][1];
  lay(m, pieces(pool), FLOOR, -0.2);
  const small = pool.id === "pool W1";
  const [faces, faceAt]: [Vec[], Point[]] = [[], []];
  const [copes, copeAt]: [Vec[], Point[]] = [[], []];
  const [rims, rimAt]: [Vec[], Point[]] = [[], []];
  let s = 0;
  ring.forEach((a, i) => {
    const j = (i + 1) % n;
    const b = ring[j];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const [p, q] = [inner[i], inner[j]];
    if (walled[i]) {
      const [low, next] = [high[i], high[j]].map((h) => Math.max(h, 0) + 0.06);
      faces.push([a[0], top - low, a[2]], [b[0], top - next, b[2]], b, a);
      faceAt.push([s, low], [s + l, next], [s + l, 0], [s, 0]);
      copes.push(a, b, [q[0], top, q[1]], [p[0], top, p[1]]);
      copeAt.push([s, 0], [s + l, 0], [s + l, COPE], [s, COPE]);
    }
    // The few centimetres down to the water, seen from the other side.
    rims.push(
      [q[0], top - 0.1, q[1]],
      [p[0], top - 0.1, p[1]],
      [p[0], top, p[1]],
      [q[0], top, q[1]],
    );
    rimAt.push([s + l, 0.03], [s, 0.03], [s, 0.01], [s + l, 0.01]);
    s += l;
  });
  quads(m, faces, faceAt, small ? DRY : WET);
  quads(m, copes, copeAt, small ? PALE : LIP, [0, 1, 0]);
  quads(m, rims, rimAt, small ? DRY : LIP);
  return {
    ring: inner,
    y: top - SINK,
    deep: 0.26,
    calm: CALM[pool.id] ?? 0.4,
  };
}

export const pools = () => terraces().filter((t) => t.kind === "water");

/** Draws the stone of all pools. */
export const basins = (m: Model) => pools().map((pool) => basin(m, pool));

/** Metres up to which the water is drawn. */
const FAR = 9000;
/**
 * The water stays out of the picture that it mirrors itself, as nothing can be
 * drawn into a picture that is read at the same time, see `mirrored`.
 */
export function addWater(group: THREE.Group, sheets: Sheet[], at: Point) {
  const mesh = waters(sheets);
  mesh.position.set(-at[0], 0, -at[1]);
  group.add(fading(mesh, FAR));
}
