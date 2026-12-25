// Puts a house together on its mapped outline: which part stands higher, where
// the garage and the door go, what carries tiles. Everything follows from the
// outline, the style of the community and a number that never changes, so the
// distant shell and the parts built near the viewer always agree.
import { hash } from "../mesh";
import {
  axisOf,
  type Frame,
  frameOf,
  Grid,
  type Rect,
  squared,
  toTile,
} from "./plan";
import type { Style } from "./style";

export type P2 = [number, number];

export type Cover = "flat" | "slope" | "gable" | "barrel" | "edge";

/** A piece of the house with one roof. */
export interface Part {
  /** Outline in tile metres, wound like the walls of the map; then holes. */
  loops: number[][];
  /** Height of the roof, or of the eaves, above the ground. */
  top: number;
  cover: Cover;
  /** What the part is: its walls, roof edge and colour follow from it. */
  role: "main" | "tower" | "front" | "wing" | "room";
  /** Height of the wall above a flat roof. */
  parapet: number;
  /** Free edges of the roof, in tile metres. */
  rims: Rim[];
  /**
   * For each side of the first loop the higher walls of the house that stand on
   * it: from, to in metres along it, and how high they reach.
   */
  above: [number, number, number][][];
}

export interface Rim {
  p: P2[];
  closed: boolean;
  /** Ends right at the wall of a neighbour, so nothing may stick out there. */
  party: boolean[];
}

/** Openings of a wall at ground level, in shares of its length. */
export interface Ground {
  /** Middle of the garage in 1/16, 0 for none. */
  garage: number;
  /** Number in GARAGE_WIDTHS. */
  size: number;
  open: boolean;
  /** Middle of the door in 1/32, 0 for none. */
  door: number;
  /** 0 door with side lights, 1 double door under a fanlight, 2 open arch, 3 glass doors to the garden. */
  kind: number;
}

/** One flat stretch of wall. */
export interface Piece {
  a: P2;
  b: P2;
  /** Outwards. */
  n: P2;
  l: number;
  y0: number;
  y1: number;
  part: number;
  /** 0 towards the street, 1 the sides, 2 the garden. */
  side: number;
  /** The part whose roof it stands on, -1 for the ground. */
  over: number;
  /** A neighbour's house touches it. */
  party: boolean;
  /** How high neighbours stand along all of it, 0 where some of it is free. */
  beside: number;
  ground: Ground | null;
  /** Windows across, their distance and the blank strip at each end. */
  count: number;
  bay: number;
}

export interface House {
  style: Style;
  seed: number;
  /** Direction of the front wall. */
  frame: Frame;
  storey: number;
  floors: number;
  parts: Part[];
  pieces: Piece[];
  /** Size across and along the street. */
  width: number;
  depth: number;
}

export const GARAGE_WIDTHS = [2.7, 3.3, 5, 5.8];

/** Height of the building a hand's width beyond a wall, 0 for none. */
export type Touches = (x: number, z: number) => number;

/** Widths and heights of the windows; the shader has the same table. */
export const WINDOWS = [
  [1.35, 0.9, 2.35],
  [1.25, 0.6, 2.55],
  [2.2, 0.95, 2.35],
  [1.4, 0.7, 2.75],
  [9, 0.95, 2.4],
  [0.45, 0.5, 2.7],
  [2.3, 0.08, 2.65],
  [2.1, 0.95, 2.35],
];
/** Narrow windows standing in twos or threes. */
export const GROUPED = 7;

export function massing(
  outline: number[],
  height: number,
  style: Style,
  street: number | null,
  seed: number,
  touches: Touches = () => 0,
  /** Metres to the garden wall before the front. */
  ahead = Infinity,
): House {
  const frame = frameOf(outline, street);
  // Staff rooms and garages are plain boxes: nothing to cut up.
  const q = style.hut ? null : squared(outline, frame);
  const floors = Math.max(
    1,
    Math.min(style.floors, Math.round(height / 2.7) || 1),
  );
  const house: House = {
    style,
    seed,
    frame,
    floors,
    storey: height / floors,
    parts: [],
    pieces: [],
    width: 0,
    depth: 0,
  };
  if (style.hut) shed(house, outline, height);
  else if (q) onGrid(house, q, height, ahead > 1.8);
  else freely(house, outline, height);
  finish(house, touches);
  return house;
}

/** A number from 0 to 1 that belongs to the house for good. */
export const dice = (house: { seed: number }, k: number) =>
  hash(house.seed * 0.37 + 3.1, k * 7.7 + 1.3);

function coverOf(style: Style, role: Part["role"]): Cover {
  const main: Cover =
    style.roof === "hip" || style.roof === "mansard"
      ? "slope"
      : style.roof === "gable"
        ? "gable"
        : style.roof === "barrel"
          ? "barrel"
          : style.roof === "tiled edge"
            ? "edge"
            : "flat";
  switch (role) {
    case "main":
      return main;
    case "tower":
      return style.roof === "mixed" ? "slope" : main;
    case "front":
      return style.front.roof === "tiled" ? "slope" : "flat";
    case "wing":
      return main === "slope" || main === "gable" ? "slope" : "flat";
    default:
      return "flat";
  }
}

const solidRim = (style: Style) =>
  style.coping === "balusters" || style.coping === "pierced"
    ? 0.14
    : style.coping === "merlons" || style.coping === "stepped"
      ? Math.max(style.parapet - 0.5, 0.2)
      : style.parapet;

function parapetOf(style: Style, role: Part["role"]) {
  if (role === "front")
    return style.front.roof === "balcony" || style.front.roof === "slats"
      ? 0.12
      : 0.42;
  if (role === "wing")
    return style.balcony === "terrace over ground floor" ? 0.14 : 0.5;
  if (role === "room") return 0.3;
  return solidRim(style);
}

/** Does the front run in one line from u0 to u1? */
function straight(
  plan: Grid,
  on: Uint8Array,
  u0: number,
  u1: number,
  v: number,
) {
  const j = plan.vs.indexOf(v) - 1;
  if (j < 0) return false;
  for (let i = 0; i < plan.n; i++)
    if (plan.us[i + 1] > u0 && plan.us[i] < u1 && !on[j * plan.n + i])
      return false;
  return true;
}

const ROLES = ["main", "tower", "front", "wing", "room"] as const;

/** Houses with square corners are cut up on a grid. */
function onGrid(house: House, q: number[], height: number, roomy: boolean) {
  const { style, floors, storey, frame } = house;
  const plan = Grid.of([q]);
  const all = plan.fill([q]);
  const box = plan.bounds(all) as Rect;
  const main = plan.largest(all) as Rect;
  const [wide, deep] = [box.u1 - box.u0, box.v1 - box.v0];
  house.width = wide;
  house.depth = deep;
  const whole = plan.area(all);
  const tall = floors > 1;
  // The garage side is where the outline comes forward, otherwise by chance.
  const ahead = plan.rect({ ...box, v0: main.v1 });
  for (let k = 0; k < ahead.length; k++) ahead[k] &= all[k];
  const nose = plan.bounds(ahead);
  const right = nose
    ? nose.u0 + nose.u1 > box.u0 + box.u1
    : dice(house, 1) < 0.5;
  const span = (width: number, onRight: boolean): [number, number] =>
    onRight ? [box.u1 - width, box.u1 + 1] : [box.u0 - 1, box.u0 + width];

  const cutU: number[] = [];
  const cutV: number[] = [];
  /** Shallow steps in front of the mapped outline. */
  const steps: Rect[] = [];
  const zones: { rect: Rect; role: Part["role"]; top: number }[] = [];
  let frontLine = box.v1;
  if (tall && style.front.depth > 0 && style.front.low) {
    const sticks =
      nose && nose.v1 - nose.v0 > 2.2 && plan.area(ahead) > 8 ? nose : null;
    if (sticks && plan.area(ahead) < whole * 0.45) {
      zones.push({
        rect: { u0: -1e6, u1: 1e6, v0: main.v1, v1: 1e6 },
        role: "front",
        top: storey,
      });
      frontLine = main.v1;
    } else {
      const d = Math.min(style.front.depth, deep * 0.42);
      const line = box.v1 - d;
      const part = wide > 11.5 ? span(Math.min(6.6, wide * 0.5), right) : null;
      zones.push({
        rect: {
          u0: part ? part[0] : -1e6,
          u1: part ? part[1] : 1e6,
          v0: line,
          v1: 1e6,
        },
        role: "front",
        top: storey,
      });
      cutV.push(line);
      if (part) cutU.push(right ? part[0] : part[1]);
      else frontLine = line;
    }
  }
  const raised = style.raised > 0 ? Math.max(style.raised, 0.3) : 0;
  const towered =
    raised > 0 ||
    style.roof === "mixed" ||
    style.second === "tower part" ||
    style.extras.has("corner tower");
  if (towered && wide > 5.5 && whole > 70) {
    const corner = style.extras.has("corner tower");
    const w = corner
      ? 3.8
      : Math.min(Math.max(wide * (0.4 + dice(house, 2) * 0.12), 2.8), 6.2);
    const d = corner
      ? 3.8
      : Math.min(Math.max((frontLine - box.v0) * 0.55, 3), 7);
    // Private villas raise their middle, estates one side.
    const middle = !style.series && !corner && wide > 9.5 && !zones.length;
    const half = Math.min(w, 5.4) / 2;
    const c = (box.u0 + box.u1) / 2;
    const side: [number, number] = middle
      ? [c - half, c + half]
      : span(w, zones.length && wide > 11.5 ? !right : right);
    const line = frontLine - d;
    if (roomy && middle && straight(plan, all, side[0], side[1], box.v1)) {
      const out = 0.5 + dice(house, 5) * 0.4;
      steps.push({ u0: side[0], u1: side[1], v0: box.v1, v1: box.v1 + out });
      frontLine += out;
    }
    zones.push({
      rect: { u0: side[0], u1: side[1], v0: line, v1: frontLine },
      role: "tower",
      top: height + (corner ? Math.max(raised, 1.2) : raised),
    });
    cutV.push(line, frontLine);
    if (middle) cutU.push(side[0], side[1]);
    else cutU.push(side[0] < box.u0 ? side[1] : side[0]);
  }
  if (roomy && style.extras.has("bow window") && tall && wide > 10) {
    // One or two bays beside the entrance, over both storeys.
    const w = 2.9;
    const from = steps[0]?.u0 ?? (box.u0 + box.u1) / 2 - 1.6;
    const to = steps[0]?.u1 ?? (box.u0 + box.u1) / 2 + 1.6;
    const both = dice(house, 6) < 0.6;
    for (const [c, on] of [
      [(box.u0 + from) / 2, true],
      [(to + box.u1) / 2, both],
    ] as const) {
      const [a, b] = [c - w / 2, c + w / 2];
      if (!on || a < box.u0 + 0.5 || b > box.u1 - 0.5) continue;
      if (a < to + 0.3 && b > from - 0.3) continue;
      if (!straight(plan, all, a, b, box.v1)) continue;
      steps.push({ u0: a, u1: b, v0: box.v1, v1: box.v1 + 0.9 });
      cutU.push(a, b);
      cutV.push(box.v1 + 0.9);
    }
  }
  const flat = coverOf(style, "main") === "flat";
  if (
    flat &&
    whole > 95 &&
    (style.extras.has("roof room") || (!style.series && dice(house, 3) < 0.62))
  ) {
    // The stairs come out on the roof, away from the street.
    const [w, d] = [3.3, 4.2];
    const u =
      main.u0 + (main.u1 - main.u0 - w) * (dice(house, 4) < 0.5 ? 0.12 : 0.88);
    const v = main.v0 + (main.v1 - main.v0 - d) * 0.22;
    if (main.u1 - main.u0 > w + 2.4 && main.v1 - main.v0 > d + 3) {
      zones.push({
        rect: { u0: u, u1: u + w, v0: v, v1: v + d },
        role: "room",
        top: height + 2.55,
      });
      cutU.push(u, u + w);
      cutV.push(v, v + d);
    }
  }

  const simple = !cutU.length && !cutV.length;
  const grid = simple ? plan : Grid.of([q], cutU, cutV);
  const on = simple ? all : grid.fill([q]);
  for (const step of steps)
    grid.rect(step).forEach((v, k) => {
      if (v) on[k] = 1;
    });
  const role: (Part["role"] | "")[] = Array.from(on, (v) => (v ? "main" : ""));
  const top = Array.from(on, (v) => (v ? height : 0));
  // Wings beside the main body often have one storey less.
  if (tall) {
    const beside = grid.rect({ ...main, v1: main.v1 + 1 });
    for (let k = 0; k < on.length; k++) beside[k] = on[k] && !beside[k] ? 1 : 0;
    const chance =
      style.balcony === "terrace over ground floor"
        ? 0.9
        : style.series
          ? 0.35
          : 0.5;
    grid.groups(beside).forEach((group, i) => {
      const a = grid.area(group);
      if (a < 7 || a > whole * 0.38 || dice(house, 10 + i) > chance) return;
      for (let k = 0; k < on.length; k++)
        if (group[k]) [role[k], top[k]] = ["wing", height - storey];
    });
  }
  for (const zone of zones) {
    const cells = grid.rect(zone.rect);
    if (zone.role === "tower" || zone.role === "room") {
      // Only on the full height of the house, and only as one block.
      let fits = true;
      for (let k = 0; k < on.length; k++)
        if (cells[k] && on[k] && role[k] !== "main") fits = false;
      const a = grid.area(cells.map((v, k) => (v && on[k] ? 1 : 0)));
      if (!fits || a < 6) continue;
    }
    for (let k = 0; k < on.length; k++)
      if (cells[k] && on[k]) [role[k], top[k]] = [zone.role, zone.top];
  }

  // --- one part for each group of cells with the same roof
  const owner = new Int16Array(on.length).fill(-1);
  const inTile = (p: number[]) => {
    const out: number[] = [];
    for (let i = 0; i < p.length; i += 2)
      out.push(...toTile(frame, p[i], p[i + 1]));
    return out;
  };
  const marks = Uint8Array.from(role, (r) => (r ? ROLES.indexOf(r) + 1 : 0));
  const regions = grid.regions(marks).sort((a, b) => a.mark - b.mark);
  for (const { mark, cells } of regions) {
    const kind = ROLES[mark - 1];
    const index = house.parts.length;
    for (let k = 0; k < on.length; k++) if (cells[k]) owner[k] = index;
    const loops = grid.trace(cells);
    // Tiles do not climb around a courtyard.
    const cover = loops.length > 1 ? "flat" : coverOf(style, kind);
    house.parts.push({
      loops: loops.map(inTile),
      top: top[cells.indexOf(1)],
      cover,
      role: kind,
      parapet: cover === "flat" ? parapetOf(style, kind) : 0,
      rims: [],
      above: [],
    });
  }
  // --- walls stand wherever a cell is higher than the next one
  const pieces = grid.edges(on, (inside, outside) => {
    const low = outside < 0 ? 0 : top[outside];
    if (low > top[inside] - 0.05) return null;
    return owner[inside] * 1000 + (low > 0 ? owner[outside] + 1 : 0);
  });
  for (const e of pieces) {
    const index = Math.floor(e.kind / 1000);
    const beyond = (e.kind % 1000) - 1;
    const part = house.parts[index];
    const [pa, pb]: [P2, P2] = e.way
      ? [
          [e.at, e.a],
          [e.at, e.b],
        ]
      : [
          [e.a, e.at],
          [e.b, e.at],
        ];
    // Facing: +v is the street.
    const side = e.way ? 1 : e.b > e.a ? 0 : 2;
    house.pieces.push(
      piece(
        toTile(frame, ...pa),
        toTile(frame, ...pb),
        beyond < 0 ? 0 : house.parts[beyond].top,
        part,
        index,
        side,
        beyond,
      ),
    );
  }
  // --- which sides of a roof run against something higher
  for (const [index, part] of house.parts.entries()) {
    const p = part.loops[0];
    const above = house.pieces.filter((w) => w.over === index);
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length;
      const [dx, dz] = [p[j] - p[i], p[j + 1] - p[i + 1]];
      const l = Math.hypot(dx, dz) || 1;
      const side: Part["above"][number] = [];
      for (const w of above) {
        const off = ((w.a[0] - p[i]) * dz - (w.a[1] - p[i + 1]) * dx) / l;
        const t = ((w.a[0] - p[i]) * dx + (w.a[1] - p[i + 1]) * dz) / l;
        const u = ((w.b[0] - p[i]) * dx + (w.b[1] - p[i + 1]) * dz) / l;
        if (Math.abs(off) > 0.05) continue;
        const [from, to] = [
          Math.max(Math.min(t, u), 0),
          Math.min(Math.max(t, u), l),
        ];
        if (to - from > 0.1) side.push([from, to, w.y1]);
      }
      part.above.push(side);
    }
  }
}

function piece(
  a: P2,
  b: P2,
  y0: number,
  part: Part,
  index: number,
  side: number,
  over = -1,
): Piece {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dz) || 1;
  return {
    a,
    b,
    n: [-dz / l, dx / l],
    l,
    y0,
    y1: part.top + part.parapet,
    part: index,
    side,
    over,
    party: false,
    beside: 0,
    ground: null,
    count: 0,
    bay: 0,
  };
}

/**
 * Rooms beside a house: a door every few metres towards it, a blank back. Its
 * walls come in stretches of one room each.
 */
function shed(house: House, p: number[], height: number) {
  freely(house, p, height);
  const { style, pieces } = house;
  if (style.hut !== "rooms" && style.hut !== "sheet shed") return;
  house.pieces = pieces.flatMap((w) => {
    const n = w.side === 0 ? Math.max(Math.round(w.l / 4.4), 1) : 1;
    if (n < 2) return [w];
    const at = (t: number): P2 => [
      w.a[0] + (w.b[0] - w.a[0]) * t,
      w.a[1] + (w.b[1] - w.a[1]) * t,
    ];
    return Array.from({ length: n }, (_, i) => ({
      ...w,
      a: at(i / n),
      b: at((i + 1) / n),
      l: w.l / n,
    }));
  });
}

/** Any other outline stays one block. */
function freely(house: House, p: number[], height: number) {
  const { style, frame } = house;
  const n = p.length / 2;
  const a = axisOf(p);
  const [c, s] = [Math.cos(a), Math.sin(a)];
  let [u0, u1, v0, v1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < n; i++) {
    const u = p[i * 2] * c + p[i * 2 + 1] * s;
    const v = p[i * 2 + 1] * c - p[i * 2] * s;
    [u0, u1] = [Math.min(u0, u), Math.max(u1, u)];
    [v0, v1] = [Math.min(v0, v), Math.max(v1, v)];
  }
  [house.width, house.depth] = [u1 - u0, v1 - v0];
  const cover = coverOf(style, "main");
  const part: Part = {
    loops: [p],
    top: height,
    cover: cover === "barrel" ? "flat" : cover,
    role: "main",
    parapet: cover === "flat" || cover === "barrel" ? solidRim(style) : 0,
    rims: [],
    above: Array.from({ length: n }, () => []),
  };
  house.parts.push(part);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const w = piece(
      [p[i * 2], p[i * 2 + 1]],
      [p[j * 2], p[j * 2 + 1]],
      0,
      part,
      0,
      1,
    );
    // The street lies along the v axis of the frame.
    const face = -w.n[0] * frame.s + w.n[1] * frame.c;
    w.side = face > 0.7 ? 0 : face < -0.7 ? 2 : 1;
    house.pieces.push(w);
  }
}

const near = (a: P2, b: P2) =>
  Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 0.02;

/** Neighbours, doors, garages, windows and the free edges of the roofs. */
function finish(house: House, touches: Touches) {
  const { style, pieces, parts, storey } = house;
  for (const w of pieces) {
    const near = (t: number) =>
      touches(
        w.a[0] + (w.b[0] - w.a[0]) * t + w.n[0] * 0.3,
        w.a[1] + (w.b[1] - w.a[1]) * t + w.n[1] * 0.3,
      );
    const middle = near(0.5);
    if (!middle) continue;
    const ends = [near(0.2), near(0.8)];
    w.party = ends[0] + ends[1] > 0;
    w.beside = Math.min(middle, ...ends);
  }
  if (style.hut) {
    for (const w of pieces) {
      if (w.party || w.side !== 0 || w.l < 2) continue;
      const wide = style.hut === "majlis";
      const at = wide ? 0.5 : w.l < 3 ? 0.5 : 0.3;
      const door = Math.round(at * 32);
      w.ground = { garage: 0, size: 0, open: false, door, kind: wide ? 1 : 0 };
    }
  }
  const open = style.hut ? [] : pieces.filter((w) => !w.party && w.y0 === 0);
  const out = (w: Piece) => -w.a[0] * house.frame.s + w.a[1] * house.frame.c;
  const fronts = open
    .filter((w) => w.side === 0 && w.l > 1.5)
    .sort((a, b) => out(b) - out(a));
  const give = (w: Piece) => {
    w.ground ??= { garage: 0, size: 0, open: false, door: 0, kind: 0 };
    return w.ground;
  };
  // --- the garage goes into the part that comes closest to the street
  let garage: Piece | null = null;
  if (style.garage === "open bay" || style.garage === "double door") {
    garage =
      fronts.find((w) => parts[w.part].role === "front" && w.l > 3.3) ??
      fronts.find((w) => w.l > 5.5) ??
      null;
    if (garage) {
      const g = give(garage);
      const free = garage.l - 0.7;
      g.open = style.garage === "open bay";
      while (g.size < 3 && GARAGE_WIDTHS[g.size + 1] <= free) g.size++;
      if (!g.open && g.size === 3) g.size = 2;
      const w = GARAGE_WIDTHS[g.size];
      const rest = garage.l - w;
      // Room for a way in beside the cars.
      const beside = rest > 2.1;
      const right = dice(house, 20) < 0.5;
      const at = beside
        ? right
          ? garage.l - 0.45 - w / 2
          : 0.45 + w / 2
        : garage.l / 2;
      g.garage = Math.min(Math.max(Math.round((at / garage.l) * 16), 1), 15);
      if (beside && g.open) {
        const u = right ? (rest - 0.3) / 2 : garage.l - (rest - 0.3) / 2;
        g.door = Math.min(Math.max(Math.round((u / garage.l) * 32), 1), 31);
        g.kind = 2;
      }
    }
  }
  // --- the front door
  const lead = (w: Piece) =>
    parts[w.part].role === "tower" && !style.series ? 1 : 0;
  const wants = fronts
    .filter((w) => w !== garage && w.l > 2)
    // The raised middle of a private villa holds the door, otherwise the
    // longest stretch of wall.
    .sort((a, b) => lead(b) - lead(a) || b.l - a.l)[0];
  const way = wants ?? open.filter((w) => w.side === 1 && w.l > 2.4)[0];
  if (way && !(garage?.ground?.kind === 2 && !wants)) {
    const g = give(way);
    const middle =
      style.entrance === "double-height portico" ||
      style.entrance === "porch with two columns" ||
      style.extras.has("portal") ||
      way.l < 5;
    const at = middle ? 0.5 : dice(house, 21) < 0.5 ? 0.3 : 0.7;
    g.door = Math.round(at * 32);
    g.kind =
      style.entrance === "arched porch" ||
      style.entrance === "double-height portico"
        ? 1
        : 0;
  } else if (garage?.ground && !garage.ground.door && !garage.ground.open) {
    const g = garage.ground;
    if (garage.l - GARAGE_WIDTHS[g.size] > 1.9) {
      g.garage = Math.round(
        (1 - (GARAGE_WIDTHS[g.size] / 2 + 0.4) / garage.l) * 16,
      );
      g.door = Math.max(Math.round((0.95 / garage.l) * 32), 1);
    }
  }
  // --- a tall window for the stairs, beside the door or on a side
  if (style.extras.has("stair window") && house.floors > 1) {
    const w =
      fronts.find((p) => !p.ground && p.l > 1.8 && p.y1 > storey * 1.8) ??
      open.find(
        (p) => p.side === 1 && !p.ground && p.l > 5 && p.y1 > storey * 1.8,
      );
    if (w) {
      const g = give(w);
      g.door = Math.round(
        (w.l < 6 ? 0.5 : dice(house, 23) < 0.5 ? 0.3 : 0.7) * 32,
      );
      g.kind = 2;
    }
  }
  // --- glass doors to the garden
  const back = open
    .filter((w) => w.side === 2 && w.l > 4.5 && !w.ground)
    .sort((a, b) => b.l - a.l)[0];
  if (back) {
    const g = give(back);
    g.door = 16;
    g.kind = 3;
  }
  // --- windows
  const shape =
    style.group > 1 && style.shape < 2 ? GROUPED : Math.min(style.shape, 6);
  const [w0, lo, hi] = WINDOWS[shape];
  const share = Math.min(Math.max(style.share || 0.15, 0.05), 0.7);
  for (const w of pieces) {
    const role = parts[w.part].role;
    if (w.party || role === "room") continue;
    // The backs of staff rooms are the garden wall; sheds have no windows.
    if (style.hut === "sheet shed" || style.hut === "gate room") continue;
    if (style.hut === "rooms" && w.side !== 0) continue;
    if (w.y1 - w.y0 < 2 && w.y0 > 0) continue;
    // A garage front has no windows beside its doors.
    if (role === "front" && w.ground?.garage) continue;
    if (shape === 4) {
      w.count = w.l > 2.6 ? Math.max(Math.round((w.l - 0.7) / 3), 1) : 0;
      w.bay = w.count ? (w.l - 0.7) / w.count : 0;
      continue;
    }
    const wide = shape === 6 && w.side === 1 ? 1.2 : w0;
    const want = Math.min(
      Math.max((wide * (hi - lo)) / (share * storey), wide + 0.8),
      6.5,
    );
    const room = w.l - 0.7;
    if (room < wide + 0.3) continue;
    w.count = Math.max(Math.round(room / want), 1);
    if (room / w.count < wide + 0.35) w.count--;
    w.bay = w.count ? room / w.count : 0;
  }
  // --- free roof edges, joined into lines
  for (const [index, part] of parts.entries()) {
    const left = pieces.filter((w) => w.part === index);
    while (left.length) {
      // Walk back to the beginning of the line first.
      let first = left[0];
      for (let guard = left.length; guard; guard--) {
        const before = left.find((w) => near(w.b, first.a));
        if (!before || before === left[0]) break;
        first = before;
      }
      const rim: Rim = { p: [first.a], closed: false, party: [] };
      let at: Piece | undefined = first;
      while (at) {
        left.splice(left.indexOf(at), 1);
        const { b, n, party }: Piece = at;
        const k = rim.party.length;
        const last = rim.p[k];
        // Stretches of one straight wall make one edge.
        const before = k ? rim.p[k - 1] : last;
        const [dx, dz] = [last[0] - before[0], last[1] - before[1]];
        const straight = Math.abs(dx * n[0] + dz * n[1]) < 0.02;
        if (k && rim.party[k - 1] === party && straight) rim.p[k] = b;
        else {
          rim.p.push(b);
          rim.party.push(party);
        }
        at = left.find((w) => near(w.a, b));
      }
      if (rim.p.length > 2 && near(rim.p[0], rim.p[rim.p.length - 1])) {
        rim.closed = true;
        rim.p.pop();
      }
      part.rims.push(rim);
    }
  }
}
