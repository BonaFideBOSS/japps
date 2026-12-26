// The ground that belongs to a house: garden walls, fences and hedges, gates
// for cars and people, and where paving and lawn lie.
import {
  BARS,
  type Ground,
  hash,
  inside,
  type Mesh,
  ORNAMENT,
  PLASTER,
  SHEET,
  TIMBER,
} from "../mesh";
import type { Solid } from "../solids";
import { GARAGE_WIDTHS, type House, type P2 } from "./massing";
import { paverAt } from "./style";

export interface Plot {
  /** Outwards directions, the street first, then clockwise on the map. */
  ways: P2[];
  /** Middle of the house's rectangle and its half sizes along `ways`. */
  middle: P2;
  half: number[];
  /** Metres to the wall on every side. */
  room: number[];
  walls: Wall[];
  gates: Gate[];
}

export interface Wall {
  a: P2;
  b: P2;
  /** Away from the garden. */
  n: P2;
  height: number;
  kind: "wall" | "railing" | "hedge";
  /** Height of the solid foot below a railing. */
  foot: number;
  /** Faces the street, so it carries pillars and lamps. */
  front: boolean;
  /** A small steel door somewhere along it, in metres from `a`, 0 for none. */
  door: number;
}

export interface Gate {
  a: P2;
  b: P2;
  n: P2;
  /** For cars, or a door for people. */
  car: boolean;
  height: number;
}

/** The smallest rectangle around an outline: its axis, middle and half sizes. */
export function boxOf(p: number[]) {
  const n = p.length / 2;
  let best: number[] | null = null;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const [dx, dz] = [p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]];
    const l = Math.hypot(dx, dz);
    if (l < 0.5) continue;
    const [c, d] = [dx / l, dz / l];
    let [x0, x1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (let k = 0; k < n; k++) {
      const a = p[k * 2] * c + p[k * 2 + 1] * d;
      const b = p[k * 2 + 1] * c - p[k * 2] * d;
      [x0, x1] = [Math.min(x0, a), Math.max(x1, a)];
      [z0, z1] = [Math.min(z0, b), Math.max(z1, b)];
    }
    const size = (x1 - x0) * (z1 - z0);
    if (!best || size < best[0]) best = [size, c, d, x0, x1, z0, z1];
  }
  if (!best) return null;
  const [, c, d, x0, x1, z0, z1] = best;
  const [u, v] = [(x0 + x1) / 2, (z0 + z1) / 2];
  return {
    c,
    d,
    middle: [u * c - v * d, v * c + u * d] as P2,
    half: [(x1 - x0) / 2, (z1 - z0) / 2],
  };
}

const plots = new WeakMap<Solid, Plot | null>();

/** What a garden may run into. */
export interface Around {
  /** Is there a building of somebody else, or an outbuilding, at this place? */
  built: (x: number, z: number) => boolean;
  /** Could one reach into this rectangle? Quick to ask. */
  beside: (x0: number, x1: number, z0: number, z1: number) => boolean;
  /** Is there a road or path? */
  road: (x: number, z: number) => boolean;
}

export function plotOf(s: Solid, house: House, around: Around): Plot | null {
  let plot = plots.get(s);
  if (plot === undefined) {
    plot = lay(s, house, around);
    plots.set(s, plot);
  }
  return plot;
}

function lay(s: Solid, house: House, around: Around): Plot | null {
  const { built, beside, road } = around;
  if (house.style.hut) return null;
  const { wall, gate } = house.style;
  const room = s.yard;
  if (s.street === null || !room.some((v) => v > 0)) return null;
  const box = boxOf(s.outline);
  if (!box) return null;
  const ways: P2[] = [
    [box.c, box.d],
    [-box.d, box.c],
    [-box.c, -box.d],
    [box.d, -box.c],
  ];
  const [sx, sz] = [Math.cos(s.street), Math.sin(s.street)];
  let first = 0;
  for (let k = 1; k < 4; k++)
    if (
      ways[k][0] * sx + ways[k][1] * sz >
      ways[first][0] * sx + ways[first][1] * sz
    )
      first = k;
  const order = [0, 1, 2, 3].map((k) => (first + k) % 4);
  const plot: Plot = {
    ways: order.map((k) => ways[k]),
    middle: box.middle,
    half: order.map((k) => box.half[k % 2]),
    room: [...room],
    walls: [],
    gates: [],
  };
  const { middle, half, walls, gates } = plot;
  const [out, right, back, left] = plot.ways;
  /** `u` clockwise beside the house, `v` towards the street. */
  const at = (u: number, v: number): P2 => [
    middle[0] + right[0] * u + out[0] * v,
    middle[1] + right[1] * u + out[1] * v,
  ];
  const [u0, u1] = [-half[1] - room[3], half[1] + room[1]];
  const [v0, v1] = [-half[2] - room[2], half[0] + room[0]];
  const own = (x: number, z: number) =>
    inside(s.outline, s.outline.length / 2, x, z);
  /** The backs of rooms and garages stand in for the wall where they touch it. */
  const put = (a: P2, b: P2, n: P2, front: boolean, street: boolean) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.5) return;
    const m = Math.ceil(l / 1.1);
    const spot = (k: number): P2 => [
      a[0] + ((b[0] - a[0]) * k) / m,
      a[1] + ((b[1] - a[1]) * k) / m,
    ];
    const side = plot.ways.indexOf(n);
    // A wall in line with the house may reach into a bend of the street.
    const tight = room[side] < 0.3;
    const close = 0.4;
    if (
      room[side] > 0.6 &&
      !beside(
        Math.min(a[0], b[0]) - close,
        Math.max(a[0], b[0]) + close,
        Math.min(a[1], b[1]) - close,
        Math.max(a[1], b[1]) + close,
      )
    ) {
      stand(a, b, n, front, street);
      return;
    }
    let from = -1;
    for (let k = 0; k <= m; k++) {
      const [x, z] = spot(Math.min(k + 0.5, m));
      const free =
        k < m &&
        !built(x - n[0] * 0.2, z - n[1] * 0.2) &&
        !built(x + n[0] * 0.2, z + n[1] * 0.2) &&
        !(tight && road(x, z)) &&
        !(room[side] < 0.6 && own(x - n[0] * 0.55, z - n[1] * 0.55));
      if (free && from < 0) from = k;
      if (free || from < 0) continue;
      stand(spot(from), spot(k), n, front, street);
      from = -1;
    }
  };
  const stand = (a: P2, b: P2, n: P2, front: boolean, street: boolean) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.5) return;
    if (!street) {
      if (wall.back > 0.3)
        walls.push({
          a,
          b,
          n,
          height: wall.back,
          kind: "wall",
          foot: 0,
          front,
          // Long walls of private plots have doors to lanes and side streets.
          door:
            wall.back > 1.7 && l > 8 && hash(s.seed + walls.length, 63) < 0.5
              ? l * (0.25 + 0.5 * hash(s.seed + walls.length, 64))
              : 0,
        });
      return;
    }
    if (wall.kind === "none") return;
    const { height } = wall;
    walls.push({
      a,
      b,
      n,
      height,
      kind:
        wall.kind === "hedge"
          ? "hedge"
          : wall.kind === "railing" || wall.kind === "wall with railing"
            ? "railing"
            : "wall",
      foot:
        wall.kind === "railing"
          ? 0.12
          : wall.kind === "wall with railing"
            ? height * 0.45
            : 0,
      front,
      door: 0,
    });
  };
  // The street side, with openings for cars and people.
  if (room[0] > 0 && wall.kind !== "none") {
    const holes: { u: number; w: number; car: boolean }[] = [];
    const across = (x: number, z: number) =>
      (x - middle[0]) * right[0] + (z - middle[1]) * right[1];
    for (const w of house.pieces) {
      const g = w.ground;
      if (!g || w.side !== 0) continue;
      const spot = (t: number) =>
        across(w.a[0] + (w.b[0] - w.a[0]) * t, w.a[1] + (w.b[1] - w.a[1]) * t);
      if (g.garage)
        holes.push({
          u: spot(g.garage / 16),
          w: GARAGE_WIDTHS[g.size] + 0.7,
          car: true,
        });
      if (g.door && g.kind < 2)
        holes.push({ u: spot(g.door / 32), w: 1.3, car: false });
    }
    // Gates lie where no room stands in the line of the wall.
    const ends = [at(u0, v1), at(u1, v1), at(u0, v1 - 1.7), at(u1, v1 - 1.7)];
    const [xs, zs] = [ends.map((p) => p[0]), ends.map((p) => p[1])];
    const full = beside(
      Math.min(...xs),
      Math.max(...xs),
      Math.min(...zs),
      Math.max(...zs),
    );
    const taken = (u: number) =>
      built(...at(u, v1 - 0.4)) || built(...at(u, v1 - 1.6));
    const clear = (u: number, w: number) =>
      holes.every((h) => Math.abs(h.u - u) > (h.w + w) / 2 + 0.5) &&
      !(full && (taken(u) || taken(u - w / 2) || taken(u + w / 2)));
    const choose = (w: number, car: boolean, places: number[]) => {
      const t = places.find((q) => clear(u0 + (u1 - u0) * q, w));
      if (t !== undefined) holes.push({ u: u0 + (u1 - u0) * t, w, car });
    };
    const early = hash(s.seed, 41) < 0.5;
    if (!holes.some((h) => h.car) && u1 - u0 > 9)
      choose(
        3.9,
        true,
        early ? [0.2, 0.8, 0.5, 0.35, 0.65] : [0.8, 0.2, 0.5, 0.65, 0.35],
      );
    // Wide plots have a second drive.
    if (u1 - u0 > 25 && !house.style.series)
      choose(3.6, true, early ? [0.8, 0.6, 0.9] : [0.2, 0.4, 0.1]);
    if (!holes.some((h) => !h.car))
      choose(1.3, false, [0.5, 0.42, 0.58, 0.3, 0.7, 0.9, 0.1]);
    for (let i = holes.length - 1; full && i >= 0; i--)
      if (built(...at(holes[i].u, v1 - 0.4))) holes.splice(i, 1);
    holes.sort((a, b) => a.u - b.u);
    let from = u0;
    for (const h of holes) {
      const [a, b] = [
        Math.max(h.u - h.w / 2, from + 0.3),
        Math.min(h.u + h.w / 2, u1 - 0.3),
      ];
      if (b - a < 0.9) continue;
      put(at(a, v1), at(from, v1), out, true, true);
      if (gate.kind !== "open" && gate.kind !== "none")
        gates.push({
          a: at(b, v1),
          b: at(a, v1),
          n: out,
          car: h.car,
          height: Math.max(wall.height + (h.car ? 0.1 : 0.05), 1),
        });
      from = b;
    }
    put(at(u1, v1), at(from, v1), out, true, true);
  }
  // Beside the house the garden is closed by the higher wall.
  const line = Math.min(half[0] - 0.6, v1);
  const sides: [number, number, P2][] = [
    [1, u1, right],
    [3, u0, left],
  ];
  for (const [k, u, n] of sides) {
    const flip = k === 1;
    if (!room[k]) {
      // Houses in a row share the wall between their gardens.
      if (flip && room[2] > 1.2)
        put(at(u, v0), at(u, -half[2]), n, false, false);
      continue;
    }
    if (room[0] > 0.8)
      put(at(u, flip ? line : v1), at(u, flip ? v1 : line), n, false, true);
    put(at(u, flip ? v0 : line), at(u, flip ? line : v0), n, false, false);
  }
  if (room[2]) put(at(u0, v0), at(u1, v0), back, false, false);
  return plot;
}

/** Points along a garden wall where the ground bends enough to matter. */
export function steps(a: P2, b: P2, ground: Ground) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ya, yb] = [ground(a[0], a[1]), ground(b[0], b[1])];
  const m = ground((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  const n = Math.abs(m - (ya + yb) / 2) > 0.08 ? Math.ceil(l / 8) : 1;
  return Array.from({ length: n + 1 }, (_, i): P2 => {
    const t = i / n;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
}

export const wallTone = (s: Solid, house: House) =>
  house.style.wall.color ?? s.wall.slice(0, 3);

export function gateTone(s: Solid, house: House) {
  const { colors, kind } = house.style.gate;
  return colors.length
    ? colors[Math.floor(hash(s.seed, 45) * colors.length)]
    : kind === "wood look"
      ? [104, 70, 44]
      : [70, 58, 46];
}

/** Garden walls and gates as thin faces, part of every tile. */
export function plotWalls(mesh: Mesh, s: Solid, house: House, ground: Ground) {
  const plot = plots.get(s);
  if (!plot) return;
  const strip = (a: P2, b: P2, from: number, to: number, tone: number[]) => {
    const p = steps(a, b, ground);
    let u = 0;
    for (let i = 1; i < p.length; i++) {
      const [c, d] = [p[i - 1], p[i]];
      const l = Math.hypot(d[0] - c[0], d[1] - c[1]);
      const [y0, y1] = [ground(c[0], c[1]), ground(d[0], d[1])];
      const q = mesh.vertex(c[0], y0 + from, c[1], [u, from, to, s.seed], tone);
      mesh.vertex(d[0], y1 + from, d[1], [u + l, from, to, s.seed], tone);
      mesh.vertex(d[0], y1 + to, d[1], [u + l, to, to, s.seed], tone);
      mesh.vertex(c[0], y0 + to, c[1], [u, to, to, s.seed], tone);
      mesh.quad(q, q + 1, q + 2, q + 3);
      u += l;
    }
  };
  const base = wallTone(s, house);
  for (const w of plot.walls) {
    if (w.kind === "hedge") continue;
    const tone = [...base, PLASTER];
    if (w.kind === "railing") {
      strip(w.a, w.b, -0.4, w.foot, tone);
      strip(w.a, w.b, w.foot, w.height, [40, 38, 36, BARS]);
    } else strip(w.a, w.b, -0.5, w.height, tone);
    if (!w.door) continue;
    const l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
    const at = (u: number): P2 => [
      w.a[0] + ((w.b[0] - w.a[0]) * u) / l + w.n[0] * 0.05,
      w.a[1] + ((w.b[1] - w.a[1]) * u) / l + w.n[1] * 0.05,
    ];
    const steel = [...gateTone(s, house), SHEET];
    const high = Math.min(w.height - 0.1, 2);
    strip(at(w.door - 0.5), at(w.door + 0.5), 0.05, high, steel);
  }
  const { kind } = house.style.gate;
  const code =
    kind === "cast ornament" ? ORNAMENT : kind === "wood look" ? TIMBER : SHEET;
  for (const g of plot.gates)
    strip(g.a, g.b, 0.04, g.height, [...gateTone(s, house), code]);
}

/** Numbers per piece of garden ground: what it is, its colour, four corners. */
export const YARD = 10;
export const SURFACE_OF = {
  paved: 0,
  lawn: 1,
  planting: 2,
  gravel: 3,
  sand: 4,
};

/** What lies between the walls: driveways, lawns, beds. */
export function plotGround(s: Solid, house: House, out: number[]) {
  const plot = plots.get(s);
  const { style } = house;
  if (!plot) return;
  const { middle, half, room, ways } = plot;
  const [front, right] = ways;
  const paving =
    style.paver < 0
      ? 0
      : Number.parseInt(paverAt(style.paver).tone.slice(1), 16);
  const put = (
    kind: number,
    u0: number,
    u1: number,
    v0: number,
    v1: number,
  ) => {
    if (u1 - u0 < 0.8 || v1 - v0 < 0.8) return;
    out.push(kind, kind ? 0 : paving);
    for (const [u, v] of [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ])
      out.push(
        middle[0] + right[0] * u + front[0] * v,
        middle[1] + right[1] * u + front[1] * v,
      );
  };
  const [u0, u1] = [-half[1] - room[3], half[1] + room[1]];
  const kind = SURFACE_OF[style.ground];
  // Paths run all around the house; lawns lie behind and before it.
  put(
    0,
    u0,
    u1,
    -half[2] - Math.min(room[2], 1.4),
    half[0] + Math.min(room[0], 1.4),
  );
  if (room[2] > 1.4)
    put(
      style.ground === "sand" ? 4 : hash(s.seed, 47) < 0.6 ? 1 : 0,
      u0,
      u1,
      -half[2] - room[2],
      -half[2] - 1.4,
    );
  // The pavement before the plot belongs to it as far as its paving is known.
  if (paving && room[0] > 0) {
    const deep = style.wall.kind === "high wall" ? 4.4 : 2.3;
    put(0, u0, u1, half[0] + room[0] - 0.2, half[0] + room[0] + deep);
  }
  if (room[0] <= 1.4) return;
  const [v0, v1] = [half[0] + 1.4, half[0] + room[0]];
  put(kind, u0, u1, v0, v1);
  // Driveways and paths lead from every gate to the house.
  if (kind)
    for (const g of plot.gates) {
      const x = (g.a[0] + g.b[0]) / 2 - middle[0];
      const z = (g.a[1] + g.b[1]) / 2 - middle[1];
      const u = x * right[0] + z * right[1];
      const w = Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]) / 2;
      put(0, u - w, u + w, v0, v1);
    }
}

/** Plants of a garden: kind of foliage.ts, x, z and size. */
export function plotPlants(
  s: Solid,
  house: House,
  busy: (x: number, z: number) => number,
  put: (kind: number, x: number, z: number, size: number) => void,
) {
  const plot = plots.get(s);
  if (!plot) return;
  const { middle, half, room, ways } = plot;
  const [front, right] = ways;
  const spots: [number, number, boolean][] = [];
  const [u0, u1] = [-half[1] - room[3], half[1] + room[1]];
  // Corners of the front garden, then along the back wall.
  if (room[0] > 2.4)
    for (const u of [u0 + 1.3, u1 - 1.3])
      spots.push([u, half[0] + room[0] - 1.3, room[0] > 4]);
  if (room[2] > 2.4) {
    const v = -half[2] - room[2] + 1.4;
    const n = Math.max(Math.round((u1 - u0) / 7), 1);
    for (let i = 0; i < n; i++)
      spots.push([u0 + ((i + 0.5) / n) * (u1 - u0), v, room[2] > 4.5]);
  }
  const { trees, wall } = house.style;
  if (trees && room[0] > 1.6 && (wall.kind === "none" || room[0] > 3)) {
    // Young trees at the kerb, in small squares between the driveways.
    const every = Math.max(trees / Math.max(u1 - u0, 4), 1);
    if (hash(s.seed, 46) < 1 / every) {
      const [u, v] = [u1 - 0.4, half[0] + room[0] - 0.6];
      const x = middle[0] + right[0] * u + front[0] * v;
      const z = middle[1] + right[1] * u + front[1] * v;
      if (!(busy(x, z) & 1)) {
        const roll = hash(s.seed, 45);
        put(roll < 0.6 ? 0 : roll < 0.85 ? 40 : 41, x, z, 0.42 + roll * 0.2);
      }
    }
  }
  if (wall.kind === "high wall" && room[0] > 1.5) {
    const v = half[0] + room[0];
    const spot = (u: number, d: number): P2 => [
      middle[0] + right[0] * u + front[0] * (v + d),
      middle[1] + right[1] * u + front[1] * (v + d),
    ];
    const roll = hash(s.seed, 44);
    const near = (u: number) =>
      plot.gates.some((g) => {
        const [x, z] = spot(u, 0);
        const [a, b] = [(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2];
        return Math.hypot(a - x, b - z) < (g.car ? 3.2 : 1.6);
      });
    // Bougainvillea hangs over every fifth wall, before others stand palms.
    if (roll < 0.22)
      for (const t of [0.3, 0.55, 0.8]) {
        const u = u0 + (u1 - u0) * t;
        const [x, z] = spot(u, -0.5);
        if (!near(u) && !(busy(x, z) & 1)) put(46, x, z, 1.05 + roll);
      }
    else if (roll > 0.72)
      for (let u = u0 + 2; u < u1 - 1; u += 4.6) {
        const [x, z] = spot(u, roll > 0.88 ? 0.9 : -1);
        if (!near(u) && !(busy(x, z) & 3)) put(1, x, z, 0.5 + roll * 0.25);
      }
  }
  const green =
    house.style.ground === "lawn" || house.style.ground === "planting";
  spots.forEach(([u, v, wide], i) => {
    const roll = hash(s.seed + i * 3.1, 48);
    // Every tree near the viewer costs more than a house.
    if (roll > (green ? 0.6 : 0.42)) return;
    const x = middle[0] + right[0] * u + front[0] * v;
    const z = middle[1] + right[1] * u + front[1] * v;
    if (busy(x, z)) return;
    const pick = hash(s.seed, 49 + i);
    const kind = !wide
      ? pick < 0.5
        ? 46
        : 13
      : pick < 0.26
        ? 1
        : pick < 0.44
          ? 0
          : pick < 0.92
            ? 46
            : 41;
    put(
      kind,
      x,
      z,
      kind === 46 || kind === 13 ? 0.75 + roll * 0.7 : 0.5 + roll * 0.65,
    );
  });
}
