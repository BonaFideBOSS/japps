// The shaft of the Burj Khalifa: in each wing four bays, the outer ones ending at
// setbacks that climb round the tower like a stair. Bays bow out between dark
// recesses, plant floors are wrapped in bronze blades, and an open steel ring
// crowns every setback. Lower storeys and setbacks are measured on pictures, what
// lies above 160 m follows the map.
import { type Finish, lamp, type Model, paint, type Vec } from "./coat";
import {
  BRONZE,
  count,
  DULL,
  fins,
  floodlit,
  ledge,
  rail,
  type Span,
  STEEL,
  sheet,
  wall,
} from "./khalifa-kit";
import {
  AXIS,
  BAY,
  Front,
  panes,
  VALLEYS,
  WINGS,
  type Wing,
  wingAt,
} from "./khalifa-plan";
import { belt, front, grille, steel } from "./khalifa-skin";
import type { Point } from "./kit";
import { quads } from "./lake-kit";

const PANE = 1.3;
/** Blades of the belts, pale from below, where the light of the ground meets them. */
const bronze = (flood: number) =>
  steel("#8b7f6c", 0.4 + flood * 0.6, 0.15, 1.5);
const BOX = paint("#2c2f31");
const BULB = lamp("#fffaf0", 1);
/** Where the outermost bay of each wing ends, then the next one, and so on. */
const TOPS: Record<Wing, number[]> = {
  west: [85.5, 162.3, 271.1, 405.5],
  north: [104.7, 200.7, 315.9, 459.9],
  south: [130.3, 235.9, 360.7, 520.7],
};
interface Stretch {
  to: number;
  storey: number;
  belt?: boolean;
  /** Share of its rooms that is lit in turquoise at night. */
  lounge?: number;
}
/** Upper end of each stretch of equal storeys, their height, and the belts. */
const STRETCHES: Stretch[] = [
  { to: 38.2, storey: 1.9 },
  { to: 45.7, storey: 3.75, lounge: 0.35 },
  { to: 52.1, storey: 3.2, lounge: 0.3 },
  { to: 68.1, storey: 3.2 },
  { to: 72.7, storey: 4.6 },
  { to: 82.3, storey: 0.96, belt: true },
  { to: 149.5, storey: 3.2 },
  { to: 152.7, storey: 3.2, lounge: 0.85 },
  { to: 162.3, storey: 0.96, belt: true },
  { to: 274.3, storey: 3.2 },
  { to: 283.9, storey: 0.96, belt: true },
  { to: 395.9, storey: 3.2 },
  { to: 405.5, storey: 0.96, belt: true },
  { to: 498.3, storey: 3.2 },
  { to: 507.9, storey: 0.96, belt: true },
  { to: 587.9, storey: 3.2 },
  { to: 594.3, storey: 0.96, belt: true },
  { to: 720, storey: 3.2 },
];
export const SHAFT_FOOT = 30.6;
/** Up to this height the shaft has real fins and blades. */
export const CLOSE = 162.3;
/** Half the width of the recess between two bays, and its depth. */
const DENT = [0.38, 0.62];

const up = ([x, z]: Point, y: number): Vec => [x, y, z];

/** The stretches between two heights, with their storeys numbered through. */
function stretches([y0, y1]: Span) {
  let [low, number] = [SHAFT_FOOT, 0];
  const list: {
    y: Span;
    v: Span;
    storey: number;
    belt?: boolean;
    lounge?: number;
  }[] = [];
  for (const { to, storey, belt: louvred, lounge } of STRETCHES) {
    const [a, b] = [Math.max(low, y0), Math.min(to, y1)];
    if (b - a > 0.02)
      list.push({
        y: [a, b],
        v: [number + (a - low) / storey, number + (b - low) / storey],
        storey,
        belt: louvred,
        lounge,
      });
    number += Math.round((to - low) / storey);
    low = to;
  }
  return list;
}

/** A bay of the shaft: its glass, and the dark recess at either end. */
export interface Lobe {
  glass: Front;
  recess: Front[];
  y: Span;
  /** Half of the point of a wing, which carries a crown where it ends. */
  crown?: string;
  /** The point is its first joint, not its last one. */
  first?: boolean;
}

/** All bays of the three wings. */
function bays(): Lobe[] {
  const list: Lobe[] = [];
  for (const wing of WINGS)
    for (const side of [1, -1] as const) {
      const cusp = (k: number, d = 0) =>
        wingAt(wing, VALLEYS[k][0], (VALLEYS[k][1] + d) * side);
      const line = (a: Point, b: Point, sag: number) =>
        side > 0 ? panes(b, a, sag, PANE) : panes(a, b, sag, PANE);
      const toward = (a: Point, b: Point, d: number): Point => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l];
      };
      const dent = (k: number, to: Point) =>
        new Front([
          side > 0 ? [to, cusp(k, -DENT[1])] : [cusp(k, -DENT[1]), to],
        ]);
      for (let k = 0; k < 3; k++) {
        const [p, q] = [cusp(k), cusp(k + 1)];
        const [a, b] = [toward(p, q, DENT[0]), toward(q, p, DENT[0])];
        list.push({
          glass: new Front([line(a, b, BAY.sag)]),
          recess: [
            dent(k, a),
            new Front([
              side > 0
                ? [cusp(k + 1, -DENT[1]), b]
                : [b, cusp(k + 1, -DENT[1])],
            ]),
          ],
          y: [SHAFT_FOOT, TOPS[wing][2 - k]],
        });
      }
      for (let k = 3; k >= 0; k--) {
        const tip = wingAt(wing, VALLEYS[k][0] + BAY.tip, 0);
        const a = toward(cusp(k), tip, DENT[0]);
        list.push({
          glass: new Front([line(a, tip, BAY.round)]),
          recess: [dent(k, a)],
          y: [k === 3 ? SHAFT_FOOT : TOPS[wing][2 - k], TOPS[wing][3 - k]],
          crown: `${wing} ${k}`,
          first: side > 0,
        });
      }
    }
  return list;
}

/** The narrow bay with an edge in its middle where two wings meet. */
function cores(): Lobe[] {
  const pairs: [Wing, Wing, number][] = [
    ["south", "north", 459.9],
    ["north", "west", 405.5],
    ["west", "south", 405.5],
  ];
  return pairs.map(([a, b, top]) => {
    const [a0, w0] = VALLEYS[0];
    const [p, q] = [wingAt(a, a0, w0), wingAt(b, a0, -w0)];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const [dx, dz] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    const at = (u: number, d: number): Point => [
      p[0] + dx * u * l - dz * d,
      p[1] + dz * u * l + dx * d,
    ];
    // Two panes on either side of the edge, dark louvres beside them.
    const half = [at(0.21, 0.05), at(0.355, 0.5), at(0.5, 0.95)];
    const other = [at(0.645, 0.5), at(0.79, 0.05)];
    return {
      glass: new Front([[...half, ...other]]),
      recess: [
        new Front([[at(0.02, -0.55), at(0.06, -0.8), at(0.2, -0.8), half[0]]]),
        new Front([[other[1], at(0.8, -0.8), at(0.94, -0.8), at(0.98, -0.55)]]),
      ],
      y: [SHAFT_FOOT, top],
    };
  });
}

/** A ring with its outside on the right, as all walls here run. */
function facing(ring: Point[]) {
  let area = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    area += x * v - u * z;
  });
  return area > 0 ? ring.toReversed() : ring;
}

/** Slim bodies round the pinnacle: tops, then outlines as mapped. */
export function upper(tiers: [number, number[]][]): Lobe[] {
  return tiers.map(([top, flat]) => {
    const mapped: Point[] = [];
    for (let i = 0; i < flat.length; i += 2)
      mapped.push([AXIS[0] + flat[i], AXIS[1] + flat[i + 1]]);
    const ring = facing(mapped);
    const line = ring.flatMap((a, i) =>
      panes(a, ring[(i + 1) % ring.length], 0, 1.5).slice(0, -1),
    );
    return {
      glass: new Front([[...line, line[0]]]),
      recess: [],
      y: [390, top],
    };
  });
}

/** All bays from the podium up. */
export const lobesOf = () => [...bays(), ...cores()];

/**
 * Floodlights stand on every setback, before the points of the wings: their light
 * is strongest just above the roof, fades inwards along the bay and upwards as
 * far as the first belt, which shines, and leaves the storeys above it dark.
 * Stretches of a bay, by its panes and heights, each with its share of the light.
 */
function lit(
  { glass, crown, first, y }: Lobe,
  [low, high]: Span,
  louvred = false,
) {
  const n = glass.count;
  const list: { panes: Span; y: Span; flood: number }[] = [];
  const dark = STRETCHES.find(({ to, belt: b }) => b && to > y[0])?.to ?? 0;
  const rows = crown && !louvred ? Math.ceil((high - low) / 16) : 1;
  const ends = crown ? [0, 3, 6, 9, n] : [0, n];
  for (let k = 0; k < rows; k++) {
    const part: Span = [
      low + ((high - low) * k) / rows,
      low + ((high - low) * (k + 1)) / rows,
    ];
    const middle = (part[0] + part[1]) / 2;
    const fade = Math.exp((y[0] - middle) / 70) * (middle > dark ? 0.3 : 1);
    ends.slice(1).forEach((to, i) => {
      list.push({
        panes: first ? [ends[i], to] : [n - to, n - ends[i]],
        y: part,
        flood: crown ? [1, 0.7, 0.36, 0.1][i] * (louvred ? 1 : fade) : 0,
      });
    });
  }
  return list;
}

/** Glass, recesses and belts; what always shows. */
export function drawLobes(m: Model, lobes: Lobe[]) {
  for (const lobe of lobes) {
    const { glass, recess, y } = lobe;
    const all: Span = [0, glass.count];
    for (const { y: h, v, storey, belt: louvred, lounge } of stretches(y)) {
      const row = (height: number) => v[0] + (height - h[0]) / storey;
      if (louvred) {
        for (const { panes: p, flood } of lit(lobe, h, true))
          wall(m, glass, p, h, v, belt(PANE, storey, 0.4 + flood * 0.6), 0.2);
        // Higher up nobody sees the edges of a belt.
        if (h[0] < CLOSE) {
          ledge(m, glass, all, [0, 0.2], h[0], BRONZE, true);
          ledge(m, glass, all, [0, 0.2], h[1], BRONZE);
        }
      } else
        for (const { panes: p, y: part, flood } of lit(lobe, h)) {
          const look = front(PANE, storey, {
            ...(flood > 0.15 || !lounge ? { warm: 0.02, flood } : { lounge }),
          });
          wall(m, glass, p, part, [row(part[0]), row(part[1])], look);
        }
      for (const f of recess)
        sheet(m, f, [0, f.count], h, louvred ? BRONZE : grille);
    }
  }
}

/** The roof of each setback, one for both halves of the point of a wing. */
export function drawRoofs(m: Model, lobes: Lobe[]) {
  const halves = new Map<string, Lobe[]>();
  for (const lobe of lobes)
    if (lobe.crown)
      halves.set(lobe.crown, [...(halves.get(lobe.crown) ?? []), lobe]);
  // The left half runs from the point inwards.
  for (const [left, right] of halves.values())
    m.plate(
      { y: left.y[1], p: [...right.glass.p, ...left.glass.p.slice(1)] },
      DULL,
    );
}

/** The steel rings that crown the setbacks, held by slim posts. */
export function drawRings(m: Model, lobes: Lobe[]) {
  for (const { glass, y, crown } of lobes) {
    if (!crown) continue;
    const top = y[1];
    const all: Span = [0, glass.count];
    rail(m, glass, all, 0.12, top + 3.65, 0.16, STEEL, 2);
    fins(
      m,
      glass,
      [0, ...count(2, glass.count, 3)],
      [0.04, 0.2],
      [top - 0.3, top + 3.6],
      0.1,
      STEEL,
      true,
    );
    ledge(m, glass, all, [-0.6, 0], top + 0.01, STEEL);
  }
}

/** What shows of the lowest crowns from the ground: more rails, and lamps. */
export function drawLamps(m: Model, lobes: Lobe[]) {
  for (const { glass, y, crown } of lobes) {
    if (!crown) continue;
    const top = y[1];
    const all: Span = [0, glass.count];
    rail(m, glass, all, 0.12, top + 3.35, 0.07, STEEL);
    rail(m, glass, all, -0.5, top + 3.65, 0.1, STEEL);
    rail(m, glass, all, 0.05, top + 1.1, 0.06, STEEL);
    const high: Span = [top - 0.4, top + 1.1];
    fins(m, glass, count(0, glass.count), [0.02, 0.36], high, 0.09, STEEL);
    // A small lamp hangs at every fin below the edge, a large one at each fifth.
    for (const i of count(1, glass.count - 1)) {
      const [x, z] = glass.at(i, 0.58);
      const [nx, nz] = glass.out[i];
      const size: Vec = i % 5 ? [0.12, 0.2, 0.26] : [0.3, 0.55, 0.4];
      m.box([x, top - 0.15 - size[1], z], size, BOX, Math.atan2(nx, nz));
    }
  }
}

/** Fins and blades of the lowest storeys, seen from the ground. */
export function drawClose(m: Model, lobes: Lobe[], high: number) {
  for (const lobe of lobes) {
    const { glass, y } = lobe;
    if (y[0] > high) continue;
    const seen: Span = [y[0], Math.min(y[1], high)];
    if (lobe.crown) lamps(m, lobe, [Math.max(seen[0], 38.2), seen[1]]);
    for (const { y: h, storey, belt: louvred } of stretches(seen))
      for (const { panes: p, y: part, flood } of lit(lobe, h, louvred)) {
        const share = Math.round(flood * 9) / 9;
        const [edge, side] = floodlit(share);
        if (louvred) blades(m, glass, p, h, storey, edge, bronze(share));
        else {
          // The fin between two stretches belongs to the second one.
          const joints = count(p[0], p[1] < glass.count ? p[1] - 1 : p[1]);
          fins(m, glass, joints, [0.02, 0.36], part, 0.09, edge, false, side);
        }
      }
  }
}

/** Floodlights on short arms before the point of a wing, three storeys apart. */
function lamps(m: Model, { glass, first }: Lobe, [low, high]: Span) {
  const n = glass.count;
  for (const i of [0, 4, 8]) {
    const joint = first ? i : n - i;
    if (!first && !i) continue;
    const [p, q] = [glass.at(joint, 0.3), glass.at(joint, 1.05)];
    const [nx, nz] = glass.out[joint];
    const turn = Math.atan2(nx, nz);
    for (let y = low + 3.4; y < high; y += 9.6) {
      m.bar([up(p, y), up(q, y)], 0.05, DULL, 4);
      m.box([q[0], y, q[1]], [0.34, 0.22, 0.5], BOX, turn);
      m.box([q[0], y + 0.21, q[1]], [0.24, 0.04, 0.4], BULB, turn);
    }
  }
}

/** Blades of a belt, each leaning outwards to a bright lip. */
function blades(
  m: Model,
  glass: Front,
  span: Span,
  [low, high]: Span,
  every: number,
  lip: Finish,
  face: Finish,
) {
  const corners: Vec[] = [];
  for (let k = 0; k < Math.round((high - low) / every); k++) {
    const y = low + k * every;
    sheet(m, glass, span, [y, y + 0.1], lip, 0.62);
    for (let i = span[0]; i < span[1]; i++)
      corners.push(
        up(glass.at(i, 0.62), y + 0.1),
        up(glass.at(i + 1, 0.62), y + 0.1),
        up(glass.at(i + 1, 0.16), y + 0.62),
        up(glass.at(i, 0.16), y + 0.62),
      );
  }
  const at = corners.map(([x, , z]): Point => [x, z]);
  quads(m, corners, at, face);
}

/** What stands in for the tower far away: its steps, metres from the axis. */
export function steps() {
  const list: { foot: number; top: number; ring: Point[] }[] = [];
  const add = (foot: number, top: number, ring: Point[]) =>
    list.push({ foot, top, ring: facing(ring) });
  for (const wing of WINGS)
    TOPS[wing].forEach((top, k) => {
      const [a, w] = VALLEYS[3 - k];
      const left: Point[] = [
        [0, 5],
        VALLEYS[0],
        [a, w],
        [a + BAY.tip * 0.75, w * 0.72],
      ];
      const right = left.map(([u, v]): Point => [u, -v]).reverse();
      const line: Point[] = [...left, [a + BAY.tip, 0], ...right];
      const ring = line.map(([u, v]): Point => {
        const [x, z] = wingAt(wing, u, v);
        return [x - AXIS[0], z - AXIS[1]];
      });
      add(TOPS[wing][k - 1] ?? 0, top, ring);
    });
  // The core and the pinnacle grow thinner step by step.
  for (const [foot, top, r] of [
    [0, 560, 15],
    [560, 625, 13],
    [625, 710, 9.5],
    [710, 760, 5.5],
    [760, 804, 2.6],
    [804, 828, 0.9],
  ]) {
    const corner = (i: number): Point => {
      const turn = (i * Math.PI) / 4;
      return [Math.cos(turn) * r, Math.sin(turn) * r];
    };
    add(foot, top, count(0, 7).map(corner));
  }
  return list;
}
