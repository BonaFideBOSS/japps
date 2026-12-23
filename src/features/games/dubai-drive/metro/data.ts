// The Dubai Metro as measured lines and places, built by scripts/dubai-map/metro.py.

export interface MetroLine {
  line: string;
  /** One track of a siding, two on a viaduct, or the two beams of a monorail. */
  twin: 0 | 1 | 2;
  /** x, z, top of rail and ground, four numbers per point. */
  p: number[];
}

export interface MetroStation {
  name: string;
  code: number;
  line: string;
  kind: "leaf" | "wide" | "long" | "hall" | "expo" | "mono" | "under";
  /** x, z, top of rail, ground, heading. */
  at: [number, number, number, number, number];
  size?: [number, number];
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
