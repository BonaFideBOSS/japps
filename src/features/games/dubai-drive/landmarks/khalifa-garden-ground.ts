// The ground of the terraces between the Burj Khalifa and the lake: paths of long
// stones that follow the pools in curves, strips of slabs at the walls, setts,
// lawns, and the faces between two levels. Which stone lies where was read off
// street views and an aerial view, see scripts/dubai-map/README.md.
import { type Terrace, terraces } from "../terraces";
import type { Finish, Model, Vec } from "./coat";
import {
  beyond,
  Guide,
  laid,
  lay,
  outside,
  parted,
  pieces,
  rim,
  ringOf,
  type Spot,
  surface,
  type Tri,
} from "./khalifa-garden-lines";
import {
  granite,
  KERB,
  pebbles,
  plazaStone,
  STRIP,
  setts,
  slabs,
  soil,
  stones,
  turf,
} from "./khalifa-garden-skin";
import type { Point } from "./kit";
import { quads } from "./lake-kit";

const LONG = stones();
const SETTS = setts(0.103, 0.6);
const SMALL = setts(0.056);
/** Broader stones of the walk that comes down from the house to the lake. */
const WALK = slabs("#7c7e82", 0.9, 0.225, { bond: 0.5, joint: 4 });
/** Slabs before the house and behind the pavilion. */
const COURT = slabs("#7a7b7e", 0.9, 0.45, { bond: 0.5, joint: 4 });
/** The terrace in the upper pool: light and dark slabs like a chess board. */
const DECK = slabs("#7e8285", 0.55, 1.3, { bond: 1, joint: 4 });

/** Edge of a surface between two places, its courses counted from there. */
interface Edge {
  /** Another surface whose edge it is. */
  of?: string;
  from: Point;
  to: Point;
  /** Width of the strip of slabs along it, and what it is made of. */
  wide?: number;
  strip?: Finish;
}
interface Path {
  id: string;
  look: Finish;
  /** The stones follow this edge; the other one may have a strip as well. */
  main: Edge;
  other?: Edge;
  /** Middle line of a hedge: bare soil below it. */
  hedge?: Point[];
}

/** Lines of the hedges, see khalifa-garden-hedges.ts. */
// biome-ignore format: a list of places
export const HEDGES = {
  X: [[45.4, 36.2], [43.2, 40.6], [41.1, 45], [39, 49.4], [37, 53.9], [35, 58.4], [33.1, 62.9], [31.3, 67.5], [30.4, 69.8]],
  C: [[44.8, 100.8], [48.1, 97.5], [51.3, 94.2], [54.5, 90.8], [57.6, 87.3], [60.6, 83.8], [63.6, 80.3], [66.5, 76.7], [69.4, 73], [72.2, 69.3], [75, 65.6], [77.7, 61.8], [80.3, 58], [83, 54.1], [85.8, 50.4], [88.7, 46.8], [91.8, 43.4], [95.1, 40.6], [96.8, 39.9]],
  B: [[57.9, 123.3], [61.1, 120.8], [64.2, 118.2], [67.2, 115.5], [70.1, 112.8], [72.9, 110], [75.6, 107.1], [78, 104.6], [79.1, 103.4]],
  D: [[76.8, 100.7], [71.9, 102.2], [67.1, 103.8], [62.3, 105.4], [57.5, 107.2], [52.8, 108.9], [48.1, 110.7], [43.4, 112.6], [38.7, 114.5], [34.1, 116.4], [30.1, 118.2]],
  A2: [[34.2, 141.8], [39.1, 140.2], [43.9, 138.5], [48.6, 136.6], [53.3, 134.7], [58, 132.6], [62.6, 130.4], [67.1, 128], [71.5, 125.6], [76, 123.1], [80.6, 120.6]],
} satisfies Record<string, Point[]>;
/** Half the width of the soil below a hedge. */
const SOIL = 0.29;

const PATHS: Path[] = [
  {
    id: "path X",
    look: LONG,
    main: { from: [31.3, 70.1], to: [46.2, 36.6], wide: 0.5 },
    other: { from: [26.6, 70.8], to: [35.9, 49.8], wide: 0.5 },
    hedge: HEDGES.X,
  },
  {
    id: "path C",
    look: LONG,
    main: { from: [40.6, 100.8], to: [95.2, 31.4], wide: 0.51 },
    other: { from: [45.5, 101.5], to: [97.5, 40.6], wide: 0.5 },
    hedge: HEDGES.C,
  },
  {
    id: "path B",
    look: LONG,
    main: { from: [52.5, 124], to: [92.7, 83.1], wide: 0.51 },
    other: { from: [58.9, 123.7], to: [79.8, 104], wide: 0.5 },
    hedge: HEDGES.B,
  },
  {
    id: "path B west",
    look: LONG,
    main: { from: [30, 139.2], to: [52.5, 124] },
  },
  {
    id: "path A",
    look: LONG,
    main: { from: [34.7, 154.8], to: [92.9, 110.7] },
    other: { from: [35.1, 152.2], to: [89.5, 112.8], wide: 0.51 },
  },
  {
    id: "path A2",
    look: LONG,
    main: { from: [34.5, 142.7], to: [74.9, 124.9], wide: 0.6 },
    hedge: HEDGES.A2,
  },
  {
    id: "path D",
    look: LONG,
    main: { from: [30.4, 119], to: [68.1, 104.6], wide: 0.5 },
    hedge: HEDGES.D,
  },
  { id: "path E", look: LONG, main: { from: [26.5, 71.9], to: [11.3, 95.9] } },
  {
    id: "path F 2",
    look: LONG,
    main: { of: "path E", from: [26.5, 71.9], to: [11.3, 95.9] },
  },
  {
    id: "path F 3",
    look: LONG,
    main: { of: "path E", from: [26.5, 71.9], to: [11.3, 95.9] },
  },
  {
    id: "path F",
    look: SETTS,
    main: { from: [33.6, 70.1], to: [95.2, 31.5], wide: 0.52 },
  },
  {
    id: "path E2",
    look: LONG,
    main: { from: [18.4, 94.8], to: [64.1, 61.3] },
  },
  {
    id: "path at pool 3",
    look: SMALL,
    main: { from: [19.1, 96], to: [40.6, 100.8], wide: 0.45 },
  },
  {
    id: "path at pool 5",
    look: SMALL,
    main: { from: [30.4, 119], to: [52.5, 124], wide: 0.45 },
  },
  {
    id: "path south of the ramp pool",
    look: LONG,
    main: { from: [45.6, 101.5], to: [64.4, 100.2], wide: 0.51 },
  },
  {
    id: "path C west",
    look: LONG,
    main: { from: [24, 116.6], to: [39.3, 102.4] },
  },
];

const middle = (list: Tri[]) => {
  let [sum, all] = [0, 0];
  for (const tri of list) {
    const [[a, b], [c, d], [e, f]] = tri.map(({ p }) => [p[0], p[2]]);
    const size = Math.abs((c - a) * (f - b) - (e - a) * (d - b));
    sum += (size * (tri[0].at[1] + tri[1].at[1] + tri[2].at[1])) / 3;
    all += size;
  }
  return sum / (all || 1);
};
/** Places along a line and into the surface beside it, whichever side that is. */
function along(list: Tri[], guide: Guide) {
  const made = laid(list, guide);
  return middle(made) < 0 ? laid(list, guide, -1) : made;
}
/** Takes the strip along one edge off a surface, as far as that edge runs. */
function strip(m: Model, list: Tri[], id: string, edge: Edge): Tri[] {
  if (!edge.wide) return list;
  const guide = new Guide(rim(id, edge.from, edge.to));
  const { wide, strip: look = STRIP } = edge;
  const [near, rest] = parted(along(list, guide), ({ at }) => at[1] - wide);
  const [before, on] = parted(near, ({ at }) => at[0]);
  const [here, after] = parted(on, ({ at }) => at[0] - guide.l);
  lay(m, here, look);
  return [...before, ...after, ...rest];
}

function path(m: Model, { id, look, main, other, hedge }: Path) {
  let list = pieces(surface(id), 1.7);
  if (other) list = strip(m, list, id, other);
  list = strip(m, list, id, main);
  if (hedge) {
    const line = new Guide(hedge);
    const [left, on] = parted(laid(list, line), ({ at }) => at[1] + SOIL);
    const [bed, right] = parted(on, ({ at }) => at[1] - SOIL);
    const [before, later] = parted(bed, ({ at }) => at[0]);
    const [here, after] = parted(later, ({ at }) => at[0] - line.l);
    lay(m, here, soil);
    list = [...left, ...right, ...before, ...after];
  }
  lay(m, along(list, new Guide(rim(main.of ?? id, main.from, main.to))), look);
}

/** Straight courses at an angle, counted from a place. */
const straight = (at: Point, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return new Guide([at, [at[0] + Math.cos(a) * 9, at[1] + Math.sin(a) * 9]]);
};
const DOWN = straight([12, 97], -38);

const plain = (list: Tri[]) =>
  list.map((t) => t.map(({ p }): Spot => ({ p, at: [p[0], p[2]] })) as Tri);

/** Small joints of the plan take the stone of their neighbours. */
const JOINTS: Record<string, [Finish, Guide]> = {
  "paving between 4": [
    SETTS,
    new Guide([
      [26.5, 70.8],
      [15.7, 70.3],
    ]),
  ],
  "paving between 14": [
    SETTS,
    new Guide([
      [31.6, 70.1],
      [33.6, 70.1],
    ]),
  ],
};

function field(m: Model, t: Terrace) {
  const { id, kind } = t;
  if (kind === "lawn") lay(m, plain(pieces(t, 9)), turf);
  else if (kind === "plaza") lay(m, plain(pieces(t, 12)), plazaStone);
  else if (kind === "deck") {
    const list = pieces(t, 4);
    const edge = new Guide(rim(id, [46.2, 36.6], [79.3, 30]));
    const [near, rest] = parted(along(list, edge), ({ at }) => at[1] - 0.5);
    lay(m, near, pebbles, 0.02);
    lay(m, laid(rest, straight([45, 46.6], 13.5)), DECK);
  } else if (id === "flower strip") {
    const edge = new Guide(rim(id, [19.1, 96], [65.4, 61.9]));
    const list = along(pieces(t, 1.7), edge);
    const [near, rest] = parted(list, ({ at }) => at[1] - 0.45);
    lay(m, near, KERB);
    lay(m, rest, soil, -0.03);
  } else if (kind === "bed") lay(m, plain(pieces(t, 6)), soil);
  else if (id.startsWith("main walk")) lay(m, laid(pieces(t, 3), DOWN), WALK);
  else if (id === "paving between 2") {
    // The strip below the wall of the long pool.
    const edge = new Guide(rim("pool U", [62, 101.4], [97.5, 78.4]));
    const list = along(pieces(t, 1.7), edge);
    const [near, rest] = parted(list, ({ at }) => at[1] - 0.51);
    lay(m, near, STRIP);
    lay(m, rest, LONG);
  } else if (JOINTS[id]) {
    const [look, guide] = JOINTS[id];
    const list = along(pieces(t, 1.7), guide);
    const [near, rest] = parted(list, ({ at }) => at[1] - 0.52);
    lay(m, near, STRIP);
    lay(m, rest, look);
  } else if (id.startsWith("paving between"))
    lay(m, laid(pieces(t, 3), DOWN), LONG);
  else if (kind === "slabs")
    lay(m, laid(pieces(t, 6), straight([13, 103], 67)), COURT);
}

const FACE = granite(0, "#8f8a85", "#6a645f");

/** Upright faces where a surface ends higher than what lies beside it. */
function faces(m: Model) {
  const corners: Vec[] = [];
  const at: Point[] = [];
  for (const t of terraces()) {
    if (["water", "opening", "steps"].includes(t.kind)) continue;
    const ring = ringOf(t);
    const n = ring.length;
    let s = 0;
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % n];
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const { y, open } = beyond(a, b);
      if (l > 0.02 && (open || y < (a[1] + b[1]) / 2 - 0.02)) {
        const low = (p: Vec, q: Vec, r: Vec, own: number) =>
          Math.min(open ? y - 0.35 : outside(p, q, r) - 0.03, own);
        const y0 = low(ring[(i + n - 1) % n], a, b, a[1]);
        const y1 = low(a, b, ring[(i + 2) % n], b[1]);
        corners.push([a[0], y0, a[2]], [b[0], y1, b[2]], b, a);
        at.push([s, a[1] - y0], [s + l, b[1] - y1], [s + l, 0], [s, 0]);
      }
      s += l;
    });
  }
  quads(m, corners, at, FACE);
}

export function ground(m: Model) {
  const paths = new Set(PATHS.map((p) => p.id));
  for (const p of PATHS) path(m, p);
  for (const t of terraces()) {
    if (["water", "opening", "steps", "ramp"].includes(t.kind)) continue;
    if (!paths.has(t.id)) field(m, t);
  }
  faces(m);
}
