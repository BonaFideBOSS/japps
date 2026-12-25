// Wide flights of steps round the forecourt of the house beside the Burj Khalifa.
// Four of them lead down to the walk at its northern end; as the walk falls
// towards the lake, more and more steps come out of it. To the south the forecourt
// goes down in tiers as high as a seat.
import type { Model, Vec } from "./coat";
import { Guide, laid, lay, pieces, rim, surface } from "./khalifa-garden-lines";
import { slabs } from "./khalifa-garden-skin";
import type { Point } from "./kit";
import { groundAt } from "./lake-ground";
import { quads } from "./lake-kit";

const [RISE, TREAD] = [0.17, 0.35];
/** Level of the forecourt. */
const TOP = 4.65;
const STONE = slabs("#7f8184", 0.95, 0.35, { joint: 4 });
/** Upright faces lie in their own shade, with a dark line below each nosing. */
const RISER = slabs("#b9b6b2", 0.95, 0.5, { joint: 4 });
const SHADOW = slabs("#2c2927", 2, 2, { joint: 1 });

/** One flight: from its upper edge out to the right of the way. */
interface Flight {
  line: Point[];
  steps: number;
  rise?: number;
  tread?: number;
}

function flight(m: Model, { line, steps, rise = RISE, tread = TREAD }: Flight) {
  const n = line.length;
  const out = line.map((_, i): Point => {
    const way = (a: Point, b: Point): Point => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
    };
    const [p, q] = [
      way(line[Math.max(i - 1, 0)], line[Math.max(i, 1)]),
      way(line[Math.min(i, n - 2)], line[Math.min(i + 1, n - 1)]),
    ];
    const k = 1 / (1 + p[0] * q[0] + p[1] * q[1]);
    return [(p[0] + q[0]) * k, (p[1] + q[1]) * k];
  });
  const s = line.reduce<number[]>((list, p, i) => {
    const l = i ? Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0;
    list.push((list[i - 1] ?? 0) + l);
    return list;
  }, []);
  const at = (i: number, d: number, y: number): Vec => [
    line[i][0] + out[i][0] * d,
    y,
    line[i][1] + out[i][1] * d,
  ];
  const [flat, flatAt, up, upAt, dark, darkAt]: [
    Vec[],
    Point[],
    Vec[],
    Point[],
    Vec[],
    Point[],
  ] = [[], [], [], [], [], []];
  let d = 0;
  for (let k = 1; k <= steps; k++) {
    const y = TOP - k * rise;
    for (let i = 1; i < n; i++) {
      const [a, b] = [i - 1, i];
      up.push(at(a, d, y), at(b, d, y), at(b, d, y + rise), at(a, d, y + rise));
      upAt.push([s[a], 0], [s[b], 0], [s[b], rise], [s[a], rise]);
      // The nosing stands out by two centimetres and throws this line of shade.
      const h = y + rise - 0.028;
      dark.push(
        at(a, d + 0.014, h - 0.022),
        at(b, d + 0.014, h - 0.022),
        at(b, d + 0.014, h),
        at(a, d + 0.014, h),
      );
      darkAt.push([0.5, 0.5], [0.6, 0.5], [0.6, 0.6], [0.5, 0.6]);
      flat.push(
        at(a, d + tread, y),
        at(b, d + tread, y),
        at(b, d, y),
        at(a, d, y),
      );
      flatAt.push([s[a], tread], [s[b], tread], [s[b], 0], [s[a], 0]);
    }
    d += tread;
  }
  // The lowest one ends in the ground.
  const last = TOP - steps * rise;
  const deep = (i: number) =>
    Math.min(groundAt(at(i, d, 0)[0], at(i, d, 0)[2]) - 0.3, last);
  for (let i = 1; i < n; i++) {
    const [a, b] = [i - 1, i];
    up.push(
      at(a, d, deep(a)),
      at(b, d, deep(b)),
      at(b, d, last),
      at(a, d, last),
    );
    upAt.push([s[a], 0], [s[b], 0], [s[b], 0.4], [s[a], 0.4]);
  }
  quads(m, up, upAt, RISER);
  quads(m, dark, darkAt, SHADOW);
  quads(m, flat, flatAt, STONE, [0, 1, 0]);
  // Both ends are closed down to the ground.
  const cheeks: Vec[] = [];
  for (const i of [0, n - 1]) {
    let e = 0;
    for (let k = 1; k <= steps; k++) {
      const y = TOP - k * rise;
      const foot = Math.min(groundAt(line[i][0], line[i][1]) - 0.3, y);
      const q = [
        at(i, e, foot),
        at(i, e + tread, foot),
        at(i, e + tread, y),
        at(i, e, y),
      ];
      cheeks.push(...(i ? q.reverse() : q));
      e += tread;
    }
  }
  quads(
    m,
    cheeks,
    cheeks.map(([x, y, z]): Point => [x + z, y]),
    RISER,
  );
}

/** Upper edge of the steps beside the walk, north to south, a point every metre. */
const WEST = () => {
  const edge = new Guide([
    ...rim("steps west of the main walk", [10.4, 97], [22, 148.6]),
  ]);
  return edge.p;
};

// biome-ignore format: a list of places
const CORNER: Point[] = [[10.4, 97], [11.3, 95.9], [13.5, 92.8], [15, 90.4]];

export function steps(m: Model) {
  const walk = surface("main walk");
  // The walk goes on below the steps, as high as it lies beside them.
  const side = new Guide(rim("main walk", [11.6, 97.2], [28, 150]));
  const high = (x: number, z: number) => {
    const [u] = side.place(x, z);
    let [y, best] = [0, Number.POSITIVE_INFINITY];
    const c = walk.corners;
    for (let i = 0; i < c.length; i += 3) {
      const j = (i + 3) % c.length;
      const [a, b] = [side.place(c[i], c[i + 2]), side.place(c[j], c[j + 2])];
      if (Math.abs(a[1]) > 0.05 || Math.abs(b[1]) > 0.05) continue;
      const t = (u - a[0]) / (b[0] - a[0] || 1);
      const off = Math.abs(Math.min(Math.max(t, 0), 1) - t);
      if (off < best) [y, best] = [c[i + 1] + (c[j + 1] - c[i + 1]) * t, off];
    }
    return y;
  };
  const below = pieces(surface("steps west of the main walk"), 2.5).map(
    (t) =>
      t.map(({ p, at }) => ({
        p: [p[0], high(p[0], p[2]), p[2]] as Vec,
        at,
      })) as typeof t,
  );
  const a = (-38 * Math.PI) / 180;
  const courses = new Guide([
    [12, 97],
    [12 + Math.cos(a) * 9, 97 + Math.sin(a) * 9],
  ]);
  lay(
    m,
    laid(below, courses),
    slabs("#7c7e82", 0.9, 0.225, { bond: 0.5, joint: 4 }),
  );
  flight(m, { line: WEST().reverse(), steps: 18 });
  // Round the corner a short flight comes up from the crossing of the paths.
  flight(m, { line: CORNER, steps: 4 });
  flight(m, {
    line: rim("forecourt", [-27.6, 148.6], [22, 148.6]),
    steps: 5,
    rise: 0.58,
    tread: 1.22,
  });
}
