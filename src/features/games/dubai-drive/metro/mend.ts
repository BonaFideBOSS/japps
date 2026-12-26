// Where the surveyed metro has to give way to the streets. metro.json was
// measured before the lanes of the streets were known; scripts/dubai-map/onroad.mjs
// finds what stands in them. Only the places below differ from the survey: lines
// climb over a street with room for a lorry, columns, entrances and parapets keep
// off its lanes, and footbridges rise over it. A row counts for the place it names
// and does nothing once the survey puts that thing somewhere else.

import {
  type MetroMap,
  type MetroStation,
  type Pod,
  pieces,
  type Stretch,
  type Strip,
} from "./data";

/** Whether something at x, z is the thing that a row means. */
const near = (x: number, z: number, a: number, b: number) =>
  Math.abs(x - a) < 1 && Math.abs(z - b) < 1;

// ----- lines -----

interface Climb {
  /** Numbers of the lines in the survey. */
  lines: number[];
  /** x, z and top of rail over the street; from its ends the line comes down. */
  way: [number, number, number][];
  slope: number;
  /** Metres along the line, and how far to the right it runs there. */
  aside?: [number, number][];
}

const CLIMBS: Climb[] = [
  // Khalid Bin Waleed Road grows from three lanes to six beside the ramp.
  {
    lines: [6],
    way: [
      [3420.5, -6176.8, 9.1],
      [3474.3, -6158.3, 8.95],
    ],
    slope: 0.0585,
    // First the lanes on its left are close, then those on its right.
    aside: [
      [70, 0],
      [92, 0.55],
      [132, 0.55],
      [158, 0],
      [174, -0.45],
      [208, -0.45],
      [236, 0],
    ],
  },
  // The crossing with Abu Baker Al Siddique Road.
  {
    lines: [5],
    way: [
      [5637.5, -8129.3, 10.72],
      [5617.5, -8126.1, 10.72],
    ],
    slope: 0.0505,
  },
  // Slip road of Al Ittihad Road at Deira City Centre.
  {
    lines: [0],
    way: [
      [6210, -5750.4, 9.62],
      [6191, -5750.1, 9.6],
    ],
    slope: 0.048,
  },
  // Beam over the ramp before Expo City.
  {
    lines: [10],
    way: [
      [-13417, 26447, 40.1],
      [-13426, 26462, 40.1],
    ],
    slope: 0.044,
  },
  // The two tracks beyond Expo City run on viaducts to their end; the streets
  // and car parks below them have signs for 5.5 metres.
  {
    lines: [9, 10],
    way: [
      [-13402, 26428, 36.4],
      [-13445, 26500, 36.9],
      [-13495, 26584, 37.5],
      [-13522, 26634, 38.2],
      [-13547, 26712, 39.1],
      [-13556, 26765, 39.2],
      [-13557, 26815, 39],
      [-13549, 26872, 38.6],
      [-13524, 26960, 38.1],
      [-13460, 27134, 37.15],
      [-13392, 27322, 35.9],
    ],
    slope: 0.044,
  },
];

/**
 * The siding at Centrepoint comes down to the ground of its depot. A road runs
 * through that place, so the track ends before it: line, first point.
 */
const ENDS: [number, number, number][] = [[29, 12245.4, -3595.3]];

/** Tracks that end in the open, where a wall closes the trough. */
const STOPS: [number, number][] = [
  [-13390.4, 27318],
  [-13395.5, 27320.1],
  [12245.4, -3595.3],
  [12243.03, -3600.9],
  [12242.06, -3604.48],
  [12241.25, -3608.49],
];
export const stopsAt = (x: number, z: number) =>
  STOPS.some(([a, b]) => near(x, z, a, b));

/** Metres between the points of a line that climbs. */
const STEP = 6;

/** Top of rail that the streets ask for at a place. */
function wanted({ way, slope }: Climb, x: number, z: number) {
  let best = Number.NEGATIVE_INFINITY;
  for (let i = 1; i < way.length; i++) {
    const [[ax, az, ay], [bx, bz, by]] = [way[i - 1], way[i]];
    const [dx, dz] = [bx - ax, bz - az];
    const l = Math.hypot(dx, dz);
    const on = ((x - ax) * dx + (z - az) * dz) / l;
    const t = Math.min(Math.max(on / l, 0), 1);
    const beyond = Math.max(-on, on - l, 0);
    best = Math.max(best, ay + (by - ay) * t - slope * beyond);
  }
  return best;
}

/** Straight between knots of place and value, and level beyond the last. */
function between(knots: [number, number][], at: number) {
  let i = 1;
  while (i < knots.length - 1 && knots[i][0] < at) i++;
  const [[a, p], [b, q]] = [knots[i - 1], knots[i]];
  return p + (q - p) * Math.min(Math.max((at - a) / (b - a || 1), 0), 1);
}

/** Whether a line comes within a few metres of a place. */
function passes(p: number[], x: number, z: number) {
  for (let i = 4; i < p.length; i += 4) {
    const [ax, az] = [p[i - 4], p[i - 3]];
    const [dx, dz] = [p[i] - ax, p[i + 1] - az];
    const l = dx * dx + dz * dz || 1;
    const t = Math.min(Math.max(((x - ax) * dx + (z - az) * dz) / l, 0), 1);
    if (Math.hypot(x - ax - dx * t, z - az - dz * t) < 9) return true;
  }
  return false;
}

/** A line as rows of x, z, top of rail and ground, and where its surveyed points are. */
export interface Course {
  rows: number[][];
  at: number[];
}

/**
 * The course of line number `k`. If it climbs, its points are closer together
 * there, and three more numbers keep the surveyed height of the rail, x and z.
 */
export function courseOf(k: number, p: number[]): Course {
  const climbs = CLIMBS.filter(
    ({ lines, way: [[x, z]] }) => lines.includes(k) && passes(p, x, z),
  );
  const fine: number[][] = [];
  const at: number[] = [];
  for (let i = 0; i < p.length; i += 4) {
    const b = p.slice(i, i + 4);
    const a = fine.at(-1);
    if (a && climbs.length) {
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP);
      for (let j = 1; j < n; j++)
        fine.push(b.map((v, c) => a[c] + ((v - a[c]) * j) / n));
    }
    at.push(fine.push(b) - 1);
  }
  const start = ENDS.find(([line]) => line === k);
  if (start) {
    const cut = fine.findIndex(([x, z]) => near(x, z, start[1], start[2]));
    if (cut > 0)
      return { rows: fine.slice(cut), at: at.map((i) => Math.max(i - cut, 0)) };
  }
  if (!climbs.length) return { rows: fine, at };

  const along = [0];
  for (let i = 1; i < fine.length; i++) {
    const [a, b] = [fine[i - 1], fine[i]];
    along.push(along[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const long = along[along.length - 1];
  /** Rounds corners; both ends of the line stay where they are. */
  const soft = (values: number[]) =>
    values.map((v, i) => {
      const d = Math.min(STEP, along[i], long - along[i]);
      let sum = 2 * v;
      for (const step of [-1, 1]) {
        const want = along[i] + step * d;
        let k = i;
        while ((along[k] - want) * step < 0) k += step;
        const back = k === i ? i : k - step;
        const t = (want - along[back]) / (along[k] - along[back] || 1);
        sum += values[back] + (values[k] - values[back]) * t;
      }
      return sum / 4;
    });
  let high = fine.map(([x, z, y]) =>
    Math.max(y, ...climbs.map((c) => wanted(c, x, z))),
  );
  let right = along.map((s) =>
    climbs.reduce((sum, { aside }) => sum + (aside ? between(aside, s) : 0), 0),
  );
  for (let n = 0; n < 3; n++) [high, right] = [soft(high), soft(right)];

  const rows: number[][] = [];
  const kept: number[] = [];
  const surveyed = new Set(at);
  fine.forEach(([x, z, y, ground], i) => {
    const same = high[i] - y < 0.01 && Math.abs(right[i]) < 0.01;
    if (same && !surveyed.has(i)) return;
    const [a, b] = [fine[i - 1] ?? fine[i], fine[i + 1] ?? fine[i]];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const out = right[i] / (Math.hypot(dx, dz) || 1);
    rows.push([x - dz * out, z + dx * out, high[i], ground, y, x, z]);
    if (surveyed.has(i)) kept.push(rows.length - 1);
  });
  return { rows, at: kept };
}

/** A line in stretches of about `most` metres, cut where `pieces` cuts the survey. */
export function stretches({ rows, at }: Course, p: number[], most: number) {
  let from = 0;
  return pieces(p, most).map(({ points }): Stretch => {
    const a = at[from];
    from += points.length - 1;
    const b = at[from];
    return {
      points: rows.slice(a, b + 1),
      before: rows[a - 1],
      after: rows[b + 1],
    };
  });
}

// ----- columns -----

/** As in `MetroMap.piers`, and how far left of the line a single column stands. */
type Pier = number[];

/**
 * Columns that stood in a lane: x and z in the survey, then the middle of the
 * line above the new place. One more number is how far to the left of the line
 * the column stands under a crosshead; two are for a pair, left and right.
 */
const MOVED: [number, number, number, number, number?, number?][] = [
  [9279.5, -4823.7, 9276.6, -4825.7],
  [7939.5, -5637.3, 7943.3, -5635],
  [6209.9, -5750.4, 6210.3, -5750.4],
  [2501.9, -5433.9, 2499.9, -5432.7],
  [2230.9, -4931.3, 2233.6, -4936.6],
  [2181.8, -4800.2, 2180.4, -4796.5],
  [-548, -399.1, -543.6, -402.6],
  [-608.3, -324.4, -606.1, -328.5],
  [-8046.3, 8843, -8036.1, 8835.8],
  [-10632.4, 10965.3, -10631.6, 10966.1, -1.5],
  [-10657.5, 10989.6, -10656.7, 10990.5, -1.5],
  [-11222.3, 11527.1, -11221.5, 11528.1, -2.5],
  [-13805, 17216.4, -13805.7, 17217.3, 1.9],
  [-13150.9, 26127.1, -13154.3, 26129.2],
  [7052, -8571.3, 7052, -8571.3, 6.4, 7.1],
  [7003.9, -8546.6, 7003.4, -8547.7, 3.3],
  [6971.9, -8532.4, 6972.1, -8531.9],
  [6875.3, -8491.5, 6875.7, -8490.4, -1.8],
  [6845.5, -8479.7, 6846, -8478.6, -2.4],
  [6799, -8461.3, 6799.5, -8460.2, -2],
  [6763.7, -8447.3, 6764.2, -8446.2, -1.5],
  [6514.6, -8348.3, 6515.1, -8347.2, -1.7],
  [6484.9, -8336.5, 6485.4, -8335.3, -1.7],
  [5752.2, -8147.2, 5752, -8148.4, 2.6],
  [5734.4, -8144.1, 5734.2, -8145.3, 3.7],
  [5680.8, -8137.5, 5681, -8136.4, -3.5],
  [5640.4, -8130.6, 5640.9, -8130.7],
  [3733.1, -5971.6, 3728.6, -5977.9],
  [3751.6, -5950.6, 3743.9, -5959.1],
  [3772.9, -5926.7, 3773.8, -5927.5, -2.8],
  [3794.2, -5902.8, 3795.1, -5903.6, -3.2],
  [3815.5, -5878.9, 3816.4, -5879.7, -3.4],
  [3851.4, -5838.6, 3852.3, -5839.4, -2.7],
  [-13422.3, 26455.7, -13422.3, 26455.7, 4.4, 14],
  [-13105.4, 26087.1, -13102.9, 26085.4],
  [-13136.5, 26118.4, -13143.6, 26124],
];
/** Columns below what the survey has on the ground: line, x, z. */
const ADDED: [number, number, number][] = [
  [6, 3423.3, -6175.8],
  [9, -13539.8, 26691.9],
  [9, -13546.7, 26723.2],
  [9, -13551.8, 26754.8],
  [9, -13554, 26786.7],
  [9, -13553.9, 26818.7],
  [9, -13550.8, 26850.5],
  [9, -13545.3, 26882],
  [9, -13536.2, 26912.7],
  [9, -13526.1, 26943.1],
  [9, -13515.7, 26973.3],
  [9, -13504.9, 27003.4],
  [9, -13492.5, 27037.2],
  [9, -13481.5, 27067.3],
  [9, -13470.4, 27097.3],
  [9, -13459.4, 27127.4],
  [9, -13448.5, 27157.4],
  [9, -13437.5, 27187.5],
  [9, -13426.1, 27219],
  [9, -13415.1, 27249],
  [9, -13404.2, 27279.1],
  [9, -13393.1, 27309.1],
  [10, -13546.3, 26688.9],
  [10, -13553.3, 26720.1],
  [10, -13558.7, 26751.7],
  [10, -13561, 26783.6],
  [10, -13560.9, 26815.6],
  [10, -13558.1, 26847.4],
  [10, -13551.7, 26882.8],
  [10, -13542.7, 26913.6],
  [10, -13532.5, 26943.9],
  [10, -13521.9, 26974.1],
  [10, -13511, 27004.2],
  [10, -13499.2, 27036.1],
  [10, -13488.2, 27066.1],
  [10, -13477.1, 27096.1],
  [10, -13466.1, 27126.2],
  [10, -13455.2, 27156.2],
  [10, -13444.3, 27186.3],
  [10, -13434.3, 27214.1],
  [10, -13423.4, 27244.2],
  [10, -13412.5, 27274.3],
  [10, -13401.1, 27304.2],
];
/** Beams above a raised street, which leave more room if they are flat. */
const FLAT: [number, number][] = [
  [2217.1, -4899.1],
  [7711.3, -8748.7],
  [-13422.3, 26455.7],
];

/** Rows of a line and the box around them. */
interface Part {
  rows: number[][];
  box: [number, number, number, number];
}

function part(rows: number[][]): Part {
  const box: Part["box"] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const q of rows) {
    box[0] = Math.min(box[0], q[0]);
    box[1] = Math.max(box[1], q[0]);
    box[2] = Math.min(box[2], q[1]);
    box[3] = Math.max(box[3], q[1]);
  }
  return { rows, box };
}

/** Rail, ground, heading and climb of the line that passes a place, at a surveyed height. */
function seat(parts: Part[], x: number, z: number, top?: number) {
  let best = 3;
  let found: [number, number, number, number] | undefined;
  for (const { rows, box } of parts) {
    if (x < box[0] - best || x > box[1] + best) continue;
    if (z < box[2] - best || z > box[3] + best) continue;
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1];
      if (Math.abs(a[0] - x) > 90 || Math.abs(a[1] - z) > 90) continue;
      const b = rows[i];
      const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
      const l = dx * dx + dz * dz || 1;
      const t = ((x - a[0]) * dx + (z - a[1]) * dz) / l;
      const k = Math.min(Math.max(t, 0), 1);
      const far = Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k);
      if (far >= best) continue;
      const mix = (u: number, v: number) => u + (v - u) * k;
      const old = mix(a[4] ?? a[2], b[4] ?? b[2]);
      if (top !== undefined && Math.abs(old - top) > 0.3) continue;
      best = far;
      const rail = mix(a[2], b[2]);
      found = [rail, mix(a[3], b[3]), Math.atan2(-dz, dx), rail - old];
    }
  }
  return found;
}

/** All columns: the surveyed ones, those that made way for a street, and new ones. */
export function piersOf(map: MetroMap, courses: Course[]): Pier[] {
  const lines = courses.map(({ rows }) => part(rows));
  const climbs = courses
    .map(({ rows }) => rows.filter((q) => q[2] - (q[4] ?? q[2]) > 0.01))
    .filter((rows) => rows.length)
    .map(part);
  const piers = map.piers.map((q): Pier => {
    const [x, z, top, ground, turn, right, left, beams] = q;
    const row = MOVED.find((m) => near(x, z, m[0], m[1]));
    if (row) {
      const [, , u, v, r = 0, l = 0] = row;
      const old = seat(lines, x, z, top);
      const at = old && seat(lines, u, v, old[0] - old[3]);
      if (at) return [u, v, at[0], at[1], at[2], l && r, l, beams, l ? 0 : r];
    }
    const more = seat(climbs, x, z, top)?.[3] ?? 0;
    return more ? [x, z, top + more, ground, turn, right, left, beams] : q;
  });
  for (const [k, x, z] of ADDED) {
    const at = lines[k] && seat([lines[k]], x, z);
    if (at) piers.push([x, z, at[0], at[1], at[2], 0, 0, 0]);
  }
  return piers;
}

/** Height of the beam between two columns. */
export const beamAt = (x: number, z: number) =>
  FLAT.some(([a, b]) => near(x, z, a, b)) ? 1.5 : 2.1;

// ----- open cuts -----

interface Rim {
  /** The tunnel's mouth in the survey. */
  mouth: [number, number];
  /**
   * Metres from the mouth, and from the middle of the line to its parapet, on
   * the left and right along the course.
   */
  left?: [number, number][];
  right?: [number, number][];
  /** Ends of the beam over the mouth, right of the way into the tunnel. */
  beam: [number, number];
}

/** From the middle of a line to the inside of the parapets along its cut. */
const PARAPET = 5.25;

/** Mouths beside which a carriageway lies over the edge of the cut. */
const RIMS: Rim[] = [
  {
    mouth: [2740.57, -5880.74],
    left: [
      [0, 4.95],
      [12, 5.2],
      [18, PARAPET],
    ],
    beam: [-6.2, 5.3],
  },
  {
    mouth: [5352.75, -8101.86],
    left: [
      [0, -2.35],
      [12, -1.55],
      [18, -1],
      [24, -0.4],
      [36, 1],
      [47, 2.5],
      [59, 3.65],
      [71, 4.7],
      [78, PARAPET],
    ],
    beam: [2, 6.2],
  },
  {
    mouth: [3241.57, -6263.65],
    left: [
      [0, 2.9],
      [24, 3.15],
      [47, 3.35],
      [59, 3.6],
      [76, 3.75],
      [82, 4.1],
      [94, 4.6],
      [106, 5.05],
      [113, 5.2],
      [116, 4.87],
      [129, 4.95],
      [141, 5.2],
    ],
    right: [
      [124, PARAPET],
      [131, 5.1],
      [141, 4.87],
    ],
    beam: [-6.2, 3.25],
  },
];

const rimAt = (x: number, z: number) =>
  RIMS.find(({ mouth: [a, b] }) => near(x, z, a, b));

/** Ends of the beam over a tunnel's mouth, if a street cuts it short. */
export const beamOver = (x: number, z: number) => rimAt(x, z)?.beam;

/** Metres from the middle of a line to the parapet right (1) or left (-1) of it. */
export function parapetAt(mouth: number[], side: 1 | -1, x: number, z: number) {
  const rim = rimAt(mouth[0], mouth[1])?.[side > 0 ? "right" : "left"];
  return rim ? between(rim, Math.hypot(x - mouth[0], z - mouth[1])) : PARAPET;
}

// ----- footbridges -----

/**
 * Footbridges that rise over a street: x, z and height of the floor on the way
 * across. To both sides they come down by one in sixteen.
 */
const RISES: Record<string, [number, number, number][][]> = {
  // Marrakech Street.
  red12: [
    [
      [9340, -4766, 10.85],
      [9363, -4737.5, 10.85],
    ],
  ],
  // Sheikh Mohammed bin Rashid Boulevard and the way round the mall's car park.
  red25: [
    [
      [137, -253.7, 9.15],
      [99, -289, 9.2],
    ],
    [
      [-144, -259.4, 9.1],
      [-217.5, -285, 9.05],
    ],
  ],
  // The ramp beside Sheikh Zayed Road; from there it goes level to the platform.
  red42: [
    [
      [-18549.5, 24329.5, 12.5],
      [-18527, 24337.6, 12.5],
    ],
  ],
  // King Salman bin Abdulaziz Al Saud Street and the two roads behind it.
  palm1: [
    [
      [-11926.8, 10893.6, 8.9],
      [-11938.66, 10864.3, 8.9],
      [-11979.52, 10826.89, 8.95],
      [-11962.5, 10795.5, 8.95],
    ],
  ],
};
const FALL = 1 / 16;

/** Height of the floor of a station's footbridges at a place. */
export function floorOf({ line, code, at, floor = at[2] - 5 }: MetroStation) {
  const rises = RISES[line + code] ?? [];
  return (x: number, z: number) => {
    let best = floor;
    for (const way of rises)
      for (let i = 1; i < way.length; i++) {
        const [[ax, az, ay], [bx, bz, by]] = [way[i - 1], way[i]];
        const [dx, dz] = [bx - ax, bz - az];
        const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz);
        const k = Math.min(Math.max(t, 0), 1);
        const far = Math.hypot(x - ax - dx * k, z - az - dz * k);
        best = Math.max(best, ay + (by - ay) * k - far * FALL);
      }
    return best;
  };
}

// ----- stations -----

/** Sunken roads below a station, which the survey leaves out: as in `clear`. */
const SUNKEN: Record<string, Strip[]> = {
  // Emirates stands over both carriageways of the road under the airport.
  red12: [
    [-78, 78, -10, -0.8],
    [-78, 78, 1.5, 10.5],
  ],
};

/** A station with every street below it. */
export function siteOf(site: MetroStation): MetroStation {
  const more = SUNKEN[site.line + site.code];
  return more ? { ...site, clear: [...(site.clear ?? []), ...more] } : site;
}

// ----- entrances -----

/** Entrances that reached into a lane: x and z in the survey, metres to go. */
const PODS: [number, number, number, number][] = [
  // Sharaf DG, Centrepoint, Dubai Investment Park, Al Rigga, Deira City Centre.
  [2319.16, -6716.86, 1.9, 1.9],
  [2349.4, -6819.7, -0.6, 0],
  [2373.68, -6798.91, 0, 0.3],
  [11827.11, -3737.68, 0.55, -3.7],
  [-11936.69, 21188.59, -1.15, -0.3],
  [4997.12, -7310.77, -0.42, 0.8],
  [5062.54, -7298.67, 0.3, -0.57],
  [5607.01, -6384.35, -1.65, 0],
  // Canopies at Financial Centre and ADCB.
  [155.63, -1491.23, -0.28, 0.56],
  [2406.67, -5100.93, -0.28, 0.56],
];
const goes = (x: number, z: number) =>
  PODS.find(([a, b]) => near(x, z, a, b))?.slice(2) ?? [0, 0];

/** An entrance where it leaves the lanes free. */
export function podOf(q: Pod): Pod {
  const [kind, name, x, z, ...rest] = q;
  const [dx, dz] = goes(x, z);
  return dx || dz ? [kind, name, x + dx, z + dz, ...rest] : q;
}

/** The footbridges of a station; their ends go along with an entrance that moves. */
export function tubesOf(site: MetroStation, pods: Pod[]): number[][] {
  const moved = pods.filter(
    ([, name, x, z]) => name === site.name && goes(x, z).some(Boolean),
  );
  const tubes = site.tubes ?? [];
  if (!moved.length) return tubes;
  return tubes.map((tube) => {
    const out = [...tube];
    for (const i of [0, tube.length - 2])
      for (const [, , x, z, , turn, l, w] of moved) {
        const [dx, dz] = [tube[i] - x, tube[i + 1] - z];
        const [c, s] = [Math.cos(turn), Math.sin(turn)];
        if (Math.abs(dx * c - dz * s) > l / 2) continue;
        if (Math.abs(dx * s + dz * c) > w / 2) continue;
        const [mx, mz] = goes(x, z);
        out[i] += mx;
        out[i + 1] += mz;
      }
    return out;
  });
}

/** Shelters of the tram between a lane and the track. */
export interface Snug {
  /** Half the depth of the hall, and how far its roof hangs out behind it. */
  deep: number;
  behind: number;
  /** Metres that it stands closer to the track. */
  shift?: number;
}
const SNUG: [number, number, Snug][] = [
  // Jumeirah Beach Residence 2, Mina Seyahi and Marina Towers.
  [-14347.68, 13652.36, { deep: 1.85, behind: 0.1 }],
  [-12690.4, 11741.97, { deep: 1.7, behind: 0.1, shift: 0.15 }],
  [-12538.73, 12226.26, { deep: 1.45, behind: 0.05, shift: 1.2 }],
];
export const snugAt = (x: number, z: number) =>
  SNUG.find(([a, b]) => near(x, z, a, b))?.[2];
