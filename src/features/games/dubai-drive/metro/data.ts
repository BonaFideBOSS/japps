// The Dubai Metro as measured lines and places, built by scripts/dubai-map/metro.py.

export interface MetroLine {
  line: string;
  /** One track of a siding, two on a viaduct, or the two beams of a monorail. */
  twin: 0 | 1 | 2;
  /** x, z, top of rail and ground, four numbers per point. */
  p: number[];
}

export type Strip = [number, number, number, number];

export interface MetroStation {
  name: string;
  code: number;
  line: string;
  kind: "leaf" | "wide" | "long" | "hall" | "expo" | "inter" | "mono" | "under";
  /** x, z, top of rail, ground, heading. */
  at: [number, number, number, number, number];
  size?: [number, number];
  /** Height of the footbridges' floor. */
  floor?: number;
  /**
   * Streets below the station, in its own axes: from and to along the track,
   * then from and to on its right.
   */
  clear?: Strip[];
  /** Footbridges as x, z pairs. */
  tubes?: number[][];
  /** Their supports: x, z, ground, heading. */
  posts?: number[];
}

/** Kind, station, x, z, ground, heading, length, width, bridge floor or 0. */
export type Pod = [
  string,
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

export interface MetroMap {
  lines: MetroLine[];
  /** x, z, top of rail, ground, heading into the tunnel. */
  portals: [number, number, number, number, number][];
  stations: MetroStation[];
  pods: Pod[];
  /**
   * x, z, top of rail, ground, heading, how far two columns stand aside (or 0),
   * and 1 under a monorail.
   */
  piers: [number, number, number, number, number, number, number, number][];
}

/**
 * What is left of a floor plan between the streets that cross it, as blocks
 * that run from wall to wall. Gaps narrower than `least` stay empty.
 */
export function around(
  clear: Strip[],
  [x0, x1, z0, z1]: Strip,
  least = 2.4,
  edge = 0.6,
): Strip[] {
  const cuts = [x0, x1];
  for (const [a, b] of clear)
    for (const x of [a - edge, b + edge]) if (x > x0 && x < x1) cuts.push(x);
  cuts.sort((a, b) => a - b);
  const out: Strip[] = [];
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1], cuts[i]];
    if (b - a < 0.05) continue;
    const mid = (a + b) / 2;
    const busy = clear
      .filter((s) => s[0] - edge < mid && s[1] + edge > mid)
      .map((s) => [s[2] - edge, s[3] + edge])
      .sort((p, q) => p[0] - q[0]);
    let from = z0;
    for (const [p, q] of [...busy, [z1, z1]]) {
      const to = Math.min(p, z1);
      if (to - from >= least) {
        // One block as long as its sides run on.
        const last = out.find(
          (s) =>
            Math.abs(s[1] - a) < 0.06 &&
            Math.abs(s[2] - from) < 0.6 &&
            Math.abs(s[3] - to) < 0.6,
        );
        if (last) {
          last[1] = b;
          last[2] = Math.max(last[2], from);
          last[3] = Math.min(last[3], to);
        } else out.push([a, b, from, to]);
      }
      from = Math.max(from, q);
    }
  }
  return out;
}

/** Part of a line, with the points next to it so that parts meet flush. */
export interface Stretch {
  points: number[][];
  before?: number[];
  after?: number[];
}

/** Stretches of a line about `most` metres long that share their end points. */
export function pieces(p: number[], most: number): Stretch[] {
  const out: Stretch[] = [];
  let points: number[][] = [];
  let along = 0;
  for (let i = 0; i < p.length; i += 4) {
    const q = p.slice(i, i + 4);
    const last = points[points.length - 1];
    if (last) along += Math.hypot(q[0] - last[0], q[1] - last[1]);
    points.push(q);
    if (along >= most && i + 4 < p.length) {
      out.push({ points });
      points = [q];
      along = 0;
    }
  }
  if (points.length > 1) out.push({ points });
  out.forEach((o, i) => {
    o.before = out[i - 1]?.points.at(-2);
    o.after = out[i + 1]?.points[1];
  });
  return out;
}
