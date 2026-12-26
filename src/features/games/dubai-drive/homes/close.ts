// What makes a house worth standing in front of: porches, columns, balconies,
// pillars and lamps of the garden wall, sails over the cars. Built with the
// other near details of a map square, see fitout.ts.
import type { Busy } from "../boards";
import {
  BALUSTERS,
  BARS,
  box,
  CONCRETE,
  FLAT_TILES,
  type Ground,
  HEDGE,
  hash,
  LAMP,
  METAL,
  type Mesh,
  PLANT,
  PLASTER,
  SAIL,
  SHEET,
  SHINGLES,
  TILES,
  TIMBER,
} from "../mesh";
import { mast } from "../roofs";
import type { Solid } from "../solids";
import {
  dice,
  GARAGE_WIDTHS,
  type House,
  type P2,
  type Piece,
  type Rim,
} from "./massing";
import {
  type Around,
  gateTone,
  type Plot,
  plotOf,
  steps,
  type Wall,
  wallTone,
} from "./plot";
import { accent, cap, face, fence, trimmings, upright } from "./shell";

export interface Near {
  /** Neighbours and streets around the garden of a house. */
  around: (s: Solid) => Around;
  solid: Mesh;
  glass: Mesh;
  busy: Busy;
  ground: Ground;
}

/** A box seen from all sides: middle, half sizes along and across `d`. */
function beam(
  mesh: Mesh,
  c: P2,
  y: number,
  d: P2,
  half: number,
  deep: number,
  h: number,
  tone: number[],
  /** False where something covers its top and its bottom. */
  ends = true,
) {
  const at = (u: number, v: number): P2 => [
    c[0] + d[0] * u - d[1] * v,
    c[1] + d[1] * u + d[0] * v,
  ];
  const p = [
    at(-half, -deep),
    at(half, -deep),
    at(half, deep),
    at(-half, deep),
  ];
  for (let i = 0; i < 4; i++) upright(mesh, p[(i + 1) % 4], p[i], y, h, tone);
  if (!ends) return;
  const [t, l] = [y + h, half * 2];
  face(mesh, [p[3], p[2], p[1], p[0]], [t, t, t, t], l, deep * 2, tone);
  face(mesh, p, [y, y, y, y], l, deep * 2, tone);
}

/** A column with foot and head; slim round shafts and square ones. */
function column(
  mesh: Mesh,
  [x, z]: P2,
  y: number,
  h: number,
  r: number,
  tone: number[],
  round: boolean,
  d: P2,
) {
  const c = d[0];
  const s = d[1];
  if (round) mast(mesh, x, y + r, z, r, r * 0.86, h - r * 2, tone, 0, 9);
  else box(mesh, x, y, z, r * 0.9, r * 0.9, h, tone, 0, c, s);
  box(mesh, x, y, z, r * 1.35, r * 1.35, r * 1.1, tone, 0, c, s);
  box(mesh, x, y + h - r * 1.1, z, r * 1.35, r * 1.35, r * 1.1, tone, 0, c, s);
}

export function closeUp(out: Near, s: Solid, house: House) {
  const { style } = house;
  if (style.hut === "car roof") {
    posts(out, s, house);
    return;
  }
  const plot = plotOf(s, house, out.around(s));
  if (plot) boundary(out, s, house, plot);
  trimmings(out.solid, house, s);
  roofThings(out.solid, house, s.low, s.wall);
  if (style.hut) {
    yardSide(out, s, house);
    return;
  }
  const trim = [...accent(style, s.wall), PLASTER];
  const door = house.pieces.find((w) => w.ground?.door && w.ground.kind < 2);
  /** Metres from a wall to the garden wall before it. */
  const depth = (w: Piece) => {
    const k = plot?.ways.findIndex((v) => v[0] * w.n[0] + v[1] * w.n[1] > 0.7);
    if (!plot || k === undefined || k < 0 || !plot.room[0]) return 1.6;
    const [x, z] = [w.a[0] - plot.middle[0], w.a[1] - plot.middle[1]];
    const at = x * plot.ways[k][0] + z * plot.ways[k][1];
    return plot.half[k] + plot.room[k] - at - 0.45;
  };
  const porch = door ? entrance(out, s, house, door, trim, depth(door)) : 0;
  if (s.sunk > 0.14) descend(out, s, house, door ?? null, porch);
  balconies(out, s, house, door ?? null, trim);
  if (style.garage === "carport on posts" || style.garage === "pergola")
    carport(out, s, house, trim, depth);
  cooling(out, s, house);
}

/** The rim, the underside and the steel posts of a roof for cars. */
function posts({ solid: mesh, ground }: Near, s: Solid, house: House) {
  const [part] = house.parts;
  const p = part.loops[0];
  const n = p.length / 2;
  const steel = [150, 148, 142, METAL];
  const { roofColor } = house.style;
  // Lower edge of the rim.
  const top = s.low + part.top - 0.22;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const [dx, dz] = [p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]];
    const l = Math.hypot(dx, dz);
    const [a, b]: P2[] = [
      [p[i * 2], p[i * 2 + 1]],
      [p[j * 2], p[j * 2 + 1]],
    ];
    upright(mesh, a, b, top, 0.22, [...roofColor, METAL]);
    const count = Math.max(Math.round(l / 5), 1);
    for (let k = 0; k < count; k++) {
      // A little inside the edge, a corner only once.
      const u = (k * l) / count + 0.25;
      const x = p[i * 2] + (dx * u) / l + (dz / l) * 0.25;
      const z = p[i * 2 + 1] + (dz * u) / l - (dx / l) * 0.25;
      const y = ground(x, z);
      mast(mesh, x, y - 0.3, z, 0.06, 0.06, top - y + 0.3, steel, 0, 5);
    }
  }
  // The underside; from above the sheet is part of the distant shell.
  cap(mesh, [p], top, house.frame, [...roofColor, CONCRETE], 1, 0, true);
}

/** What stands before the doors of staff rooms: coolers on the ground. */
function yardSide({ solid: mesh }: Near, s: Solid, house: House) {
  if (house.style.hut !== "rooms" && house.style.hut !== "majlis") return;
  house.pieces.forEach((w, i) => {
    if (!w.ground?.door || w.l < 2.6 || dice(house, 80 + i) > 0.7) return;
    const at = spotOf(w);
    const d = along(w);
    const [x, z] = at(w.l - 0.7, 0.3);
    box(
      mesh,
      x,
      s.low + 0.05,
      z,
      0.42,
      0.17,
      0.6,
      [214, 212, 204, PLANT],
      0,
      d[0],
      d[1],
    );
  });
}

type Spot = (u: number, d: number) => P2;
const spotOf = (w: Piece): Spot => {
  const [dx, dz] = [(w.b[0] - w.a[0]) / w.l, (w.b[1] - w.a[1]) / w.l];
  return (u, d) => [w.a[0] + dx * u + w.n[0] * d, w.a[1] + dz * u + w.n[1] * d];
};
const along = (w: Piece): P2 => [
  (w.b[0] - w.a[0]) / w.l,
  (w.b[1] - w.a[1]) / w.l,
];

const TILED = {
  none: TILES,
  "roman tile": TILES,
  "flat tile": FLAT_TILES,
  shingle: SHINGLES,
};

const STONE = [198, 190, 174, CONCRETE];

/** Where the plot falls away: steps down from the doors, ramps from garages. */
function descend(
  { solid: mesh, ground }: Near,
  s: Solid,
  house: House,
  door: Piece | null,
  porch: number,
) {
  for (const w of house.pieces) {
    const g = w.ground;
    if (!g) continue;
    const at = spotOf(w);
    const d = along(w);
    const under = (u: number, deep: number) => s.low - ground(...at(u, deep));
    if (g.garage) {
      const u = (g.garage / 16) * w.l;
      const half = GARAGE_WIDTHS[g.size] / 2 + 0.15;
      const long = Math.min(Math.max(under(u, 1) * 7, 1.2), 5);
      const fall = under(u, long) - 0.03;
      if (fall > 0.12) {
        const [a, b, c, e] = [
          at(u - half, long),
          at(u + half, long),
          at(u + half, 0),
          at(u - half, 0),
        ];
        const [y, z] = [s.low - fall, s.low - 0.01];
        const deep = y - 0.4;
        face(mesh, [a, b, c, e], [y, y, z, z], half * 2, long, STONE);
        face(mesh, [e, a, a, e], [deep, deep, y, z], long, 1, STONE);
        face(mesh, [b, c, c, b], [deep, deep, z, y], long, 1, STONE);
      }
    }
    if (!g.door || (g.kind === 2 && !g.garage)) continue;
    const u = (g.door / 32) * w.l;
    const from = (w === door && porch) || 0.9;
    let n = Math.ceil(under(u, from) / 0.17);
    // Further out the ground may lie lower still.
    n = Math.min(Math.ceil(under(u, from + n * 0.3) / 0.17), 16);
    if (n < 1 || under(u, from) < 0.14) continue;
    const fall = under(u, from + n * 0.3);
    const half = [1, 1.25, 0.9, 1.6][g.kind];
    const slab = (v: number, deep: number, down: number) =>
      beam(
        mesh,
        at(u, v + deep / 2),
        s.low - fall - 0.4,
        d,
        half,
        deep / 2,
        fall + 0.38 - down,
        STONE,
      );
    if (w !== door || !porch) slab(0, from, 0);
    for (let i = 1; i < n; i++) slab(from + (i - 1) * 0.3, 0.3, (fall * i) / n);
  }
}

/**
 * The way in: what stands in front of the painted door. Returns how far its
 * floor reaches out, 0 where there is none.
 */
function entrance(
  { solid: mesh, busy }: Near,
  s: Solid,
  house: House,
  w: Piece,
  trim: number[],
  depth: number,
) {
  const { style, storey } = house;
  const g = w.ground;
  if (!g || w.side === 2) return 0;
  const at = spotOf(w);
  const d = along(w);
  const u = (g.door / 32) * w.l;
  const y = s.low;
  const tall = w.y1 > storey * 1.6;
  const free = (far: number) => {
    const [x, z] = at(u, far);
    return !(busy(x, z) & 3);
  };
  const reach = Math.min(depth, 2.6);
  const room = Math.min(u, w.l - u) - 0.1;
  const stone = [...trim.slice(0, 3), PLASTER];
  // Everything reaches down to the ground on a slope as well.
  const foot = s.sunk + 0.5;
  const kind = style.entrance;
  if (style.extras.has("portal") && tall && room > 1.3) {
    // A frame round door and stair window, up to the roof.
    const [half, top] = [
      Math.min(1.75, room),
      Math.min(w.y1 - 0.5, storey * 2 - 0.2),
    ];
    for (const k of [-1, 1])
      beam(
        mesh,
        at(u + k * half, 0.22),
        y - foot,
        d,
        0.28,
        0.24,
        top + foot,
        stone,
      );
    beam(mesh, at(u, 0.26), y + top, d, half + 0.36, 0.3, 0.42, stone);
  }
  if (kind === "recess" || kind === "plain door" || reach < 0.7) {
    if (kind === "plain door" && room > 0.8)
      beam(mesh, at(u, 0.35), y + 2.72, d, 0.95, 0.38, 0.12, stone);
    return 0;
  }
  if (kind === "canopy") {
    beam(mesh, at(u, 0.7), y + 2.75, d, Math.min(1.3, room), 0.72, 0.16, stone);
    return 0;
  }
  if (!free(reach + 0.5)) return 0;
  const big = kind === "double-height portico" && tall;
  const half = Math.min(big ? 2.9 : 1.75, room);
  if (half < 0.9) return 0;
  const h = big ? storey * 2 - 0.55 : Math.min(storey - 0.35, 3.15);
  const round = kind !== "arched porch";
  beam(
    mesh,
    at(u, reach / 2),
    y - foot,
    d,
    half + 0.1,
    reach / 2,
    foot + 0.08,
    STONE,
  );
  const r = big ? 0.24 : 0.16;
  const posts = big && half > 2.2 ? [-1, -0.42, 0.42, 1] : [-1, 1];
  for (const k of posts)
    column(
      mesh,
      at(u + k * (half - r), reach - r - 0.06),
      y + 0.08,
      h,
      r,
      stone,
      round,
      d,
    );
  if (big && half > 2.2)
    for (const k of [-1, 1])
      column(
        mesh,
        at(u + k * (half - r), 0.2),
        y + 0.08,
        h,
        r * 0.9,
        stone,
        round,
        d,
      );
  if (kind === "arched porch") {
    // The arch between the pillars, front and sides.
    const inner = half - r * 2;
    const rise = Math.min(inner, 1.1);
    arch(mesh, at, u, inner, reach - 0.1, y + h - rise + 0.05, rise, stone);
  }
  // Entablature, then a roof of its own or a balcony.
  beam(
    mesh,
    at(u, reach / 2 + 0.05),
    y + h + 0.08,
    d,
    half + 0.12,
    reach / 2 + 0.07,
    0.36,
    stone,
  );
  const top = y + h + 0.44;
  const slab: P2[] = [
    at(u - half - 0.3, 0),
    at(u + half + 0.3, 0),
    at(u + half + 0.3, reach + 0.32),
    at(u - half - 0.3, reach + 0.32),
  ];
  const tiles = style.cover !== "none" && style.roof !== "flat";
  const peak = style.extras.has("pediment") || (big && tiles);
  if (peak || (tiles && !big))
    beam(
      mesh,
      at(u, reach / 2 + 0.16),
      top,
      d,
      half + 0.3,
      reach / 2 + 0.16,
      0.14,
      stone,
    );
  if (peak) {
    const rise = (half + 0.3) * 0.42;
    const cover = tiles
      ? [...style.roofColor, TILED[style.cover]]
      : [...trim.slice(0, 3), CONCRETE];
    gable(mesh, slab, top + 0.13, rise, cover, stone);
  } else if (tiles && !big) {
    // A small lean-to of tiles.
    const [a, b, c, e] = slab;
    const lift = 0.75;
    face(
      mesh,
      [e, c, b, a],
      [top + 0.13, top + 0.13, top + lift, top + lift],
      half * 2 + 0.6,
      reach + 0.4,
      [...style.roofColor, TILED[style.cover]],
    );
    // Its ends are closed by small walls.
    for (const [p, q] of [
      [a, e],
      [c, b],
    ] as [P2, P2][]) {
      const first = mesh.count;
      const high = p === a ? p : q;
      for (const [v, k] of [
        [p, 0.13],
        [q, 0.13],
        [high, lift],
      ] as [P2, number][])
        mesh.vertex(v[0], top + k, v[1], [0, k, 1, 0], stone);
      mesh.index.push(first, first + 1, first + 2);
    }
  } else if (tall && !big && w.y0 === 0) {
    const own = [...s.wall.slice(0, 3), PLASTER];
    if (style.balcony !== "none")
      fence(
        mesh,
        around(at, u, half + 0.12, reach + 0.12),
        top,
        0.92,
        railCode(style.balcony),
        stone,
        own,
        0,
      );
  }
  return reach;
}

/** The three free edges of a slab before a wall, from left to right. */
const around = (at: Spot, u: number, half: number, deep: number): Rim => ({
  p: [at(u - half, 0), at(u - half, deep), at(u + half, deep), at(u + half, 0)],
  closed: false,
  party: [false, false, false],
});

const railCode = (balcony: string) =>
  balcony === "solid" ? 0 : balcony === "steel rail" ? BARS : BALUSTERS;

/** A flat plate with an arch cut into it, facing out, and its underside. */
function arch(
  mesh: Mesh,
  at: Spot,
  u: number,
  half: number,
  d: number,
  y: number,
  rise: number,
  tone: number[],
) {
  const n = 7;
  const top = y + rise + 0.12;
  const p = (i: number) => {
    const t = (i / n) * Math.PI;
    return [u - Math.cos(t) * half, y + Math.sin(t) * rise];
  };
  for (let i = 0; i < n; i++) {
    const [a, b] = [p(i), p(i + 1)];
    const [q, r] = [at(a[0], d), at(b[0], d)];
    const [k, m] = [at(a[0], d - 0.3), at(b[0], d - 0.3)];
    const w = b[0] - a[0];
    // Seen from the street u runs to the left.
    face(mesh, [q, r, r, q], [a[1], b[1], top, top], w, top - a[1], tone);
    face(mesh, [m, k, k, m], [b[1], a[1], top, top], w, top - a[1], tone);
    face(mesh, [k, m, r, q], [a[1], b[1], b[1], a[1]], w, 0.3, tone);
  }
}

/** A pitched roof over four points, its ridge running out from the wall. */
function gable(
  mesh: Mesh,
  [a, b, c, e]: P2[],
  y: number,
  rise: number,
  cover: number[],
  wall: number[],
) {
  const mid = (p: P2, q: P2): P2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const [back, front] = [mid(a, b), mid(e, c)];
  const long = Math.hypot(e[0] - a[0], e[1] - a[1]);
  const wide = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const slant = Math.hypot(wide / 2, rise);
  face(
    mesh,
    [a, e, front, back],
    [y, y, y + rise, y + rise],
    long,
    slant,
    cover,
  );
  face(
    mesh,
    [c, b, back, front],
    [y, y, y + rise, y + rise],
    long,
    slant,
    cover,
  );
  const first = mesh.count;
  for (const [p, h] of [
    [c, 0],
    [front, rise],
    [e, 0],
  ] as [P2, number][])
    mesh.vertex(p[0], y + h, p[1], [0, h, rise, 0], wall);
  mesh.index.push(first, first + 1, first + 2, first, first + 2, first + 1);
}

/** Balconies on the first floor, most often over the door. */
function balconies(
  { solid: mesh, glass, busy }: Near,
  s: Solid,
  house: House,
  door: Piece | null,
  trim: number[],
) {
  const { style, storey, floors, parts } = house;
  const { balcony } = style;
  if (
    floors < 2 ||
    balcony === "none" ||
    balcony === "terrace over ground floor" ||
    balcony === "loggia"
  )
    return;
  const upper = house.pieces
    .filter(
      (w) =>
        w.side !== 1 &&
        !w.party &&
        w.count &&
        w.l > 3.4 &&
        w.y1 > storey * 1.7 &&
        parts[w.part].role !== "front",
    )
    .sort((a, b) => a.side - b.side || b.l - a.l);
  let left = 2;
  for (const w of upper) {
    if (!left) break;
    const at = spotOf(w);
    // Over a porch that has a balcony of its own there is none.
    const taken =
      w === door &&
      (style.entrance === "porch with two columns" ||
        style.entrance === "arched porch" ||
        style.entrance === "double-height portico" ||
        style.extras.has("portal"));
    const cell =
      w.count > 2 && taken
        ? dice(house, 30) < 0.5
          ? 0
          : w.count - 1
        : Math.floor(w.count / 2);
    if (taken && w.count < 3) continue;
    // Not over the roof of the garage.
    if (w.y0 > 0) continue;
    const u = 0.35 + (cell + 0.5) * w.bay;
    const half = Math.min(w.bay * 0.62, 1.9, u - 0.1, w.l - u - 0.1);
    if (half < 0.8) continue;
    const deep = 1.15;
    const [x, z] = at(u, deep + 1);
    if (busy(x, z) & 3) continue;
    left--;
    const y = s.low + storey - 0.12;
    const d = along(w);
    beam(mesh, at(u, deep / 2), y, d, half, deep / 2, 0.2, trim);
    const rim = around(at, u, half, deep);
    if (balcony === "glass") {
      const { p } = rim;
      for (let i = 0; i < 3; i++) {
        const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]);
        face(
          glass,
          [p[i], p[i + 1], p[i + 1], p[i]],
          [y + 0.2, y + 0.2, y + 1.25, y + 1.25],
          l,
          1.05,
          [255, 255, 255, 0],
        );
      }
      continue;
    }
    const own = [...s.wall.slice(0, 3), PLASTER];
    fence(
      mesh,
      rim,
      y + 0.2,
      0.95,
      railCode(balcony),
      balcony === "steel rail" ? [44, 42, 40, METAL] : trim,
      own,
      0,
    );
    if (balcony === "balusters" || balcony === "solid")
      for (const k of [-0.7, 0.7]) {
        // Curved brackets below.
        const [bx, bz] = at(u + k * half, 0.28);
        box(mesh, bx, y - 0.34, bz, 0.09, 0.3, 0.34, trim, 0, d[0], d[1]);
      }
  }
}

/** A roof on posts in front of the house, closed or of open beams. */
function carport(
  { solid: mesh, busy }: Near,
  s: Solid,
  house: House,
  trim: number[],
  depth: (w: Piece) => number,
) {
  const w = house.pieces
    .filter((q) => q.side === 0 && !q.party && q.y0 === 0 && q.l > 4)
    .sort((a, b) => b.l - a.l)[0];
  if (!w || depth(w) < 2.6) return;
  const at = spotOf(w);
  const d = along(w);
  const deep = Math.min(depth(w) - 0.2, 5.2);
  const half = Math.min(w.l / 2 - 0.2, 2.8);
  const u = dice(house, 33) < 0.5 ? half + 0.2 : w.l - half - 0.2;
  const [x, z] = at(u, deep);
  if (busy(x, z) & 2) return;
  const y = s.low;
  const open = house.style.garage === "pergola";
  const tone = open ? [112, 78, 50, TIMBER] : trim;
  for (const i of [-1, 1])
    for (const j of [0.25, deep - 0.2]) {
      const [px, pz] = at(u + i * (half - 0.15), j);
      const foot = s.sunk + 0.5;
      box(mesh, px, y - foot, pz, 0.13, 0.13, 2.7 + foot, tone, 0, d[0], d[1]);
    }
  if (!open) {
    beam(mesh, at(u, deep / 2), y + 2.7, d, half, deep / 2, 0.24, trim);
    return;
  }
  for (const i of [-1, 1])
    beam(
      mesh,
      at(u + i * (half - 0.15), deep / 2),
      y + 2.62,
      [-d[1], d[0]],
      deep / 2,
      0.07,
      0.18,
      tone,
    );
  const n = Math.floor(deep / 0.55);
  for (let i = 0; i <= n; i++)
    beam(
      mesh,
      at(u, (deep * i) / n),
      y + 2.8,
      d,
      half + 0.15,
      0.04,
      0.14,
      tone,
    );
}

/** Outdoor units of air conditioners on the side walls, with their pipes. */
function cooling({ solid: mesh }: Near, s: Solid, house: House) {
  if (!house.style.things.has("ac units")) return;
  const tone = [214, 212, 204, PLANT];
  // Private houses cool room by room, estates keep their units out of sight.
  let left = house.style.series ? 3 : 7;
  house.pieces.forEach((w, k) => {
    if (w.party || w.y0 || w.l < 4) return;
    if (house.style.series ? w.side !== 1 : w.side === 0 && w.ground) return;
    const at = spotOf(w);
    const d = along(w);
    const n = Math.min(Math.round(w.l / 6), left, 3);
    const spots: number[] = [];
    for (let i = 0; i < n; i++) {
      left--;
      // Between two windows, on the ground or under the first floor.
      const c = Math.floor(dice(house, 40 + k * 3 + i) * (w.count + 1));
      const u = w.count
        ? Math.min(Math.max(0.35 + c * w.bay, 0.6), w.l - 0.6)
        : 0.9 + dice(house, 44 + k + i) * (w.l - 1.8);
      if (spots.some((v) => Math.abs(v - u) < 1)) continue;
      spots.push(u);
      if (w.ground?.door && Math.abs((w.ground.door / 32) * w.l - u) < 1.6)
        continue;
      const up = dice(house, 48 + k * 5 + i) < 0.4 ? 0.05 : 2.65;
      beam(mesh, at(u, 0.24), s.low + up, d, 0.44, 0.17, 0.62, tone);
    }
  });
}

const SAILS = [
  [226, 216, 194],
  [206, 188, 154],
  [236, 232, 222],
  [118, 104, 84],
];

/** Pillars, coping, lamps and gate posts, and the shade over the cars. */
function boundary(
  { solid: mesh, busy, ground }: Near,
  s: Solid,
  house: House,
  plot: Plot,
) {
  const { style } = house;
  const base = wallTone(s, house);
  const stone = [...base.map((c) => Math.min(c + 10, 250)), PLASTER];
  const cope = [...base.map((c) => Math.min(c + 16, 252)), PLASTER];
  const tiled = style.wall.cap === "tiles";
  const lamps =
    style.wall.cap === "lamps" || style.wall.top === "lamps on posts";
  const height = (c: P2) => ground(c[0], c[1]);
  const post = (c: P2, d: P2, h: number, r: number, lamp: boolean) => {
    const y = height(c);
    beam(mesh, c, y - 0.5, d, r, r, h + 0.5, stone, false);
    if (tiled) hood(mesh, c, y + h, d, r + 0.12, style.roofColor);
    else beam(mesh, c, y + h, d, r + 0.06, r + 0.06, 0.09, cope);
    if (!lamp) return;
    // A lantern: dark frame around a bright body.
    const dark = [36, 34, 32, METAL];
    beam(mesh, c, y + h + 0.09, d, 0.07, 0.07, 0.05, dark, false);
    const light = [232, 214, 178, LAMP];
    beam(mesh, c, y + h + 0.14, d, 0.08, 0.08, 0.2, light, false);
    hood(mesh, c, y + h + 0.34, d, 0.12, [36, 34, 32], METAL);
  };
  /** Up to which height does something else close a wall that ends there? */
  const closed = (w: Wall, c: P2) => {
    const at = (o: { a: P2; b: P2 }) =>
      [o.a, o.b].some((p) => Math.hypot(p[0] - c[0], p[1] - c[1]) < 0.25);
    if (plot.gates.some(at)) return Infinity;
    const beside = plot.walls.filter((o) => o !== w && at(o));
    return Math.max(-0.4, ...beside.map(solid));
  };
  for (const w of plot.walls) {
    if (w.kind === "hedge") {
      hedge(mesh, w.a, w.b, w.height, ground);
      continue;
    }
    const l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
    const d: P2 = [(w.b[0] - w.a[0]) / l, (w.b[1] - w.a[1]) / l];
    const level = Math.abs(height(w.a) - height(w.b)) < 0.12;
    const tiles = w.front && tiled && w.kind === "wall";
    // Copings that meet, or run beside those of a neighbour, must not lie in
    // one plane: they differ by house and by direction.
    const lift = ((s.index % 3) * 2 + (plot.ways.indexOf(w.n) % 2)) * 0.015;
    const roof = tiles && style.roofColor;
    thicken(mesh, w, ground, lift, base, cope, roof, closed);
    if (!w.front) continue;
    if (w.kind === "wall" && level && w.height > 1.5) {
      // A foot that stands out makes the fields above it look set back.
      const o = (c: P2, d: number): P2 => [
        c[0] + w.n[0] * d,
        c[1] + w.n[1] * d,
      ];
      const y = height(w.a);
      const foot = [...base.map((c) => Math.round(c * 0.9)), PLASTER];
      upright(mesh, o(w.a, 0.05), o(w.b, 0.05), y - 0.3, 0.72, foot);
      const t = y + 0.42;
      face(
        mesh,
        [o(w.a, 0.05), o(w.b, 0.05), w.b, w.a],
        [t, t, t, t],
        l,
        0.05,
        foot,
      );
    }
    const every = style.wall.piers || (w.kind === "railing" ? 3.4 : 0);
    const n = every ? Math.max(Math.round(l / every), 1) : 1;
    const inside = (t: number): P2 => [
      w.a[0] + (w.b[0] - w.a[0]) * t - w.n[0] * 0.1,
      w.a[1] + (w.b[1] - w.a[1]) * t - w.n[1] * 0.1,
    ];
    if (every)
      for (let i = 1; i < n; i++)
        post(inside(i / n), d, w.height + 0.1, 0.17, lamps && i % 2 === 0);
    if (style.wall.panel && w.kind === "wall" && every)
      for (let i = 0; i < n; i++) {
        const [p, q] = [
          inside((i + 0.12 / n) / n),
          inside((i + 1 - 0.12 / n) / n),
        ];
        const push = 0.115;
        const o = (c: P2): P2 => [c[0] + w.n[0] * push, c[1] + w.n[1] * push];
        const m = Math.hypot(q[0] - p[0], q[1] - p[1]) - 0.6;
        if (m < 0.6) continue;
        const e: P2 = [d[0] * 0.3, d[1] * 0.3];
        const y = height(p);
        upright(
          mesh,
          o([p[0] + e[0], p[1] + e[1]]),
          o([q[0] - e[0], q[1] - e[1]]),
          y + 0.35,
          w.height - 0.6,
          [...style.wall.panel, PLASTER],
        );
      }
  }
  const tone = gateTone(s, house);
  for (const g of plot.gates) {
    const l = Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]);
    const d: P2 = [(g.b[0] - g.a[0]) / l, (g.b[1] - g.a[1]) / l];
    for (const c of [g.a, g.b])
      post(
        c,
        d,
        g.height + (g.car ? 0.35 : 0.2),
        g.car ? 0.24 : 0.18,
        g.car || lamps,
      );
    if (g.car && l > 3) {
      // A curved crest of steel over the double gate, seen from the street and
      // from the garden.
      const [ya, yb] = [height(g.a) + g.height, height(g.b) + g.height];
      const n = 6;
      for (const back of [false, true]) {
        const first = mesh.count;
        for (let i = 0; i <= n; i++) {
          const k = back ? 1 - i / n : i / n;
          const up = Math.sin(k * Math.PI) * 0.32;
          mesh.vertex(
            g.a[0] + d[0] * l * k,
            ya + (yb - ya) * k + up,
            g.a[1] + d[1] * l * k,
            [l * k, up, 0.3, 0],
            [...tone, METAL],
          );
          if (i > 1) mesh.index.push(first, first + i, first + i - 1);
        }
      }
    }
  }
  shade(mesh, s, house, plot, busy, ground);
  atGate(mesh, s, plot, ground);
}

/** Thickness of garden walls, to the inside. */
const DEEP = 0.2;
/** How high a garden wall is before its railing begins. */
const solid = (w: Wall) =>
  w.kind === "railing" ? w.foot : w.kind === "hedge" ? 0 : w.height;

/**
 * From afar a garden wall is a single face. Close by it gets its other side,
 * its ends and a coping of stone or tiles.
 */
function thicken(
  mesh: Mesh,
  w: Wall,
  ground: Ground,
  lift: number,
  base: number[],
  cope: number[],
  tiles: number[] | false,
  closed: (w: Wall, c: P2) => number,
) {
  const tone = [...base, PLASTER];
  const inwards = (c: P2, d: number): P2 => [
    c[0] - w.n[0] * d,
    c[1] - w.n[1] * d,
  ];
  const top = solid(w);
  const [low, high] = [top - 0.02, top + 0.05 + lift];
  const p = steps(w.a, w.b, ground);
  const y = p.map((c) => ground(c[0], c[1]));
  for (let i = 1; i < p.length; i++) {
    const [a, b, ya, yb] = [p[i - 1], p[i], y[i - 1], y[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const side = (d: number, from: number, to: number, t: number[]) => {
      const [q, r] = [inwards(a, d), inwards(b, d)];
      const h = [ya + from, yb + from, yb + to, ya + to];
      if (d < 0) face(mesh, [q, r, r, q], h, l, to - from, t);
      else face(mesh, [r, q, q, r], [h[1], h[0], h[3], h[2]], l, to - from, t);
    };
    side(DEEP, -0.4, top, tone);
    if (tiles) {
      const [q, r] = [inwards(a, 0.1), inwards(b, 0.1)];
      tileRow(mesh, q, r, ya + top, yb + top, tiles);
      continue;
    }
    side(-0.05, low, high, cope);
    side(DEEP + 0.02, low, high, cope);
    face(
      mesh,
      [
        inwards(a, -0.05),
        inwards(b, -0.05),
        inwards(b, 0.22),
        inwards(a, 0.22),
      ],
      [ya + high, yb + high, yb + high, ya + high],
      l,
      DEEP,
      cope,
    );
  }
  for (const [c, h, first] of [
    [p[0], y[0], true],
    [p[p.length - 1], y[p.length - 1], false],
  ] as const) {
    const from = closed(w, c);
    if (from > top - 0.05) continue;
    const close = (
      d: number,
      e: number,
      from: number,
      to: number,
      t: number[],
    ) =>
      upright(
        mesh,
        inwards(c, first ? d : e),
        inwards(c, first ? e : d),
        h + from,
        to - from,
        t,
      );
    close(DEEP, 0, from, low, tone);
    if (!tiles) close(DEEP + 0.02, -0.05, low, high, cope);
  }
}

/** Meter cabinet and bins, which stand beside almost every gate. */
function atGate(mesh: Mesh, s: Solid, plot: Plot, ground: Ground) {
  const gate = plot.gates.find((g) => g.car);
  if (!gate) return;
  const l = Math.hypot(gate.b[0] - gate.a[0], gate.b[1] - gate.a[1]);
  const d: P2 = [(gate.b[0] - gate.a[0]) / l, (gate.b[1] - gate.a[1]) / l];
  const put = (
    u: number,
    out: number,
    half: number,
    deep: number,
    h: number,
    tone: number[],
  ) => {
    const x = gate.a[0] + d[0] * u + gate.n[0] * out;
    const z = gate.a[1] + d[1] * u + gate.n[1] * out;
    box(mesh, x, ground(x, z) - 0.05, z, half, deep, h, tone, 0, d[0], d[1]);
  };
  if (hash(s.seed, 61) < 0.7)
    put(-1.15, 0.24, 0.42, 0.2, 1.45, [176, 178, 176, METAL]);
  if (hash(s.seed, 62) > 0.6) return;
  const at = l + 0.75;
  for (const [k, tone] of [
    [0, [44, 92, 58]],
    [1, [40, 41, 44]],
  ] as [number, number[]][]) {
    put(at + k * 0.68, 0.5, 0.28, 0.34, 1.02, [...tone, METAL]);
  }
}

/** A small pyramid of tiles on a gate post or a tower. */
export function hood(
  mesh: Mesh,
  c: P2,
  y: number,
  d: P2,
  r: number,
  tone: number[],
  code = TILES,
) {
  const p: P2[] = [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
  ].map(([i, j]) => [
    c[0] + (d[0] * i - d[1] * j) * r,
    c[1] + (d[1] * i + d[0] * j) * r,
  ]);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [p[i], p[(i + 1) % 4]];
    const first = mesh.vertex(a[0], y, a[1], [0, 0, 1, 0], [...tone, code]);
    mesh.vertex(b[0], y, b[1], [r * 2, 0, 1, 0], [...tone, code]);
    mesh.vertex(c[0], y + r * 0.8, c[1], [r, r, 1, 0], [...tone, code]);
    mesh.index.push(first, first + 1, first + 2);
  }
}

/** A row of tiles on top of a wall, sloping to both sides. */
function tileRow(
  mesh: Mesh,
  a: P2,
  b: P2,
  ya: number,
  yb: number,
  tone: number[],
) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const beside = (c: P2, v: number): P2 => [c[0] - dz * v, c[1] + dx * v];
  const t = [...tone, TILES];
  const r = 0.27;
  for (const [p, q, yp, yq, v] of [
    [b, a, yb, ya, -r],
    [a, b, ya, yb, r],
  ] as const) {
    const [e, f] = [beside(p, v), beside(q, v)];
    face(mesh, [e, f, q, p], [yp, yq, yq + 0.2, yp + 0.2], l, 0.33, t);
    // The boards below them.
    const under = [yp, yq, yq - 0.02, yp - 0.02];
    face(mesh, [beside(p, v * 0.3), beside(q, v * 0.3), f, e], under, l, r, t);
  }
}

const LEAVES = [58, 82, 34];

/** A clipped hedge as one soft-edged block. */
function hedge(mesh: Mesh, a: P2, b: P2, h: number, ground: Ground) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const c: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  box(
    mesh,
    c[0],
    ground(c[0], c[1]) - 0.3,
    c[1],
    l / 2,
    0.32,
    h + 0.3,
    [...LEAVES, HEDGE],
    0,
    d[0],
    d[1],
  );
}

/** Sails or steel roofs over parked cars, in the garden or on the pavement. */
function shade(
  mesh: Mesh,
  s: Solid,
  house: House,
  plot: Plot,
  busy: Busy,
  ground: Ground,
) {
  const { style } = house;
  if (style.shade === "none") return;
  if (hash(s.seed, 43) > 0.62) return;
  const gate = plot.gates.find((g) => g.car);
  if (!gate) return;
  const outside = style.shade === "fabric roof on the pavement";
  const deep = outside ? 4.6 : Math.min(plot.room[0] - 0.5, 5.2);
  if (deep < 3.2) return;
  const l = Math.hypot(gate.b[0] - gate.a[0], gate.b[1] - gate.a[1]);
  const d: P2 = [(gate.b[0] - gate.a[0]) / l, (gate.b[1] - gate.a[1]) / l];
  const way = outside ? 1 : -1;
  const wide = 5.4;
  // Beside the gate, so that nobody is shut in.
  const shift = outside
    ? (hash(s.seed, 44) < 0.5 ? -1 : 1) * (l / 2 + wide / 2 + 0.3)
    : 0;
  const mid: P2 = [
    (gate.a[0] + gate.b[0]) / 2 + d[0] * shift,
    (gate.a[1] + gate.b[1]) / 2 + d[1] * shift,
  ];
  const at = (u: number, v: number): P2 => [
    mid[0] + d[0] * u + gate.n[0] * way * v,
    mid[1] + d[1] * u + gate.n[1] * way * v,
  ];
  for (const [u, v] of [
    [-wide / 2, deep],
    [wide / 2, deep],
    [0, deep * 0.6],
  ]) {
    const [x, z] = at(u, v);
    if (busy(x, z) & 3) return;
  }
  const y = ground(...at(0, 0.3)) + 2.15;
  const steel = [92, 92, 94, METAL];
  const flat = style.shade === "steel roof";
  const cloth = flat
    ? [186, 186, 180, SHEET]
    : [...SAILS[Math.floor(hash(s.seed, 46) * SAILS.length)], SAIL];
  // Arched ribs on one row of posts, the cloth hanging a little between them.
  const ribs = 3;
  for (let i = 0; i < ribs; i++) {
    const u = (i / (ribs - 1) - 0.5) * (wide - 0.3);
    const [px, pz] = at(u, 0.25);
    mast(mesh, px, ground(px, pz) - 0.3, pz, 0.06, 0.06, 2.75, steel, 0, 6);
  }
  const rows = 4;
  const lift = (t: number) =>
    flat ? 0.4 - t * 0.35 : 0.42 + Math.sin(t * 2.2) * 0.42 - t * 0.42;
  for (let j = 0; j < rows; j++) {
    const [t, k] = [j / rows, (j + 1) / rows];
    const p = [
      at(-wide / 2, 0.1 + t * (deep - 0.1)),
      at(wide / 2, 0.1 + t * (deep - 0.1)),
      at(wide / 2, 0.1 + k * (deep - 0.1)),
      at(-wide / 2, 0.1 + k * (deep - 0.1)),
    ];
    const h = [y + lift(t), y + lift(t), y + lift(k), y + lift(k)];
    face(mesh, p, h, wide, deep / rows, cloth);
    face(
      mesh,
      [...p].reverse() as P2[],
      [...h].reverse(),
      wide,
      deep / rows,
      cloth,
    );
  }
}

/** Tanks, cooling units and wind towers on flat roofs. */
function roofThings(tops: Mesh, house: House, low: number, wall: number[]) {
  const { style, parts, frame } = house;
  const { extras, things } = style;
  const main = parts.find((p) => p.role === "main" && p.cover === "flat");
  const [c, s] = [frame.c, frame.s];
  if (!main) return;
  const spots = rooms(main.loops, c, s, house);
  const y = low + main.top;
  let k = 0;
  const next = (w: number, d: number) => {
    for (; k < spots.length; ) {
      const q = spots[k++];
      if (q[2] >= w && q[3] >= d) return q;
    }
    return null;
  };
  if (things.has("water tank")) {
    const q = next(0.9, 0.9);
    if (q) {
      const [x, z] = q;
      const white = [232, 228, 216, CONCRETE];
      mast(tops, x, y + 0.3, z, 0.6, 0.56, 1.3, white, 0, 7);
      mast(tops, x, y + 1.6, z, 0.56, 0, 0.16, white, 0, 7);
    }
  }
  if (things.has("ac units")) {
    const n = 1 + Math.floor(dice(house, 60) * 3);
    for (let i = 0; i < n; i++) {
      const q = next(0.8, 0.6);
      if (!q) break;
      box(
        tops,
        q[0],
        y + 0.12,
        q[1],
        0.48,
        0.2,
        0.92,
        [206, 205, 198, PLANT],
        0,
        c,
        s,
      );
    }
  }
  if (extras.has("wind tower")) {
    const q = next(1.7, 1.7);
    if (q) barjeel(tops, q[0], y, q[1], wall, c, s);
  }
  if (extras.has("dome")) {
    const q = next(1.8, 1.8);
    if (q) {
      const r = Math.min(q[2], q[3], 2.1);
      mast(tops, q[0], y, q[1], r, r, 1, [...wall.slice(0, 3), PLASTER], 0, 12);
      let [r0, y0] = [r, y + 1];
      for (let i = 1; i <= 5; i++) {
        const a = (i / 5) * (Math.PI / 2);
        const [r1, y1] = [Math.cos(a) * r, y + 1 + Math.sin(a) * r * 0.9];
        mast(
          tops,
          q[0],
          y0,
          q[1],
          r0,
          r1,
          y1 - y0,
          [...wall.slice(0, 3), PLASTER],
          0,
          12,
        );
        [r0, y0] = [r1, y1];
      }
    }
  }
  if (extras.has("pergola on the roof")) {
    const q = next(2, 2);
    if (q) {
      const tone = [112, 78, 50, TIMBER];
      for (const [i, j] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        box(
          tops,
          q[0] + (i * c - j * s) * 1.7,
          y,
          q[1] + (j * c + i * s) * 1.7,
          0.08,
          0.08,
          2.5,
          tone,
          0,
          c,
          s,
        );
      for (let i = -4; i <= 4; i++)
        box(
          tops,
          q[0] + i * 0.45 * c,
          y + 2.5,
          q[1] + i * 0.45 * s,
          0.05,
          1.95,
          0.12,
          tone,
          0,
          c,
          s,
        );
    }
  }
}

function barjeel(
  mesh: Mesh,
  x: number,
  y: number,
  z: number,
  wall: number[],
  c: number,
  s: number,
) {
  const clay = [...wall.slice(0, 3), PLASTER];
  const dark = [46, 34, 25, PLASTER];
  box(mesh, x, y, z, 1.35, 1.35, 5, clay, 0, c, s);
  box(mesh, x, y + 5, z, 1.5, 1.5, 0.22, clay, 0, c, s);
  for (const u of [-0.75, 0, 0.75]) {
    box(mesh, x + u * c, y + 2, z + u * s, 0.24, 1.38, 2.6, dark, 0, c, s);
    box(mesh, x - u * s, y + 2, z + u * c, 1.38, 0.24, 2.6, dark, 0, c, s);
  }
}

/** Free places on a flat roof with their half sizes, in a steady order. */
function rooms(loops: number[][], c: number, s: number, house: House) {
  const p = loops[0];
  let [u0, u1, v0, v1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 2) {
    const u = p[i] * c + p[i + 1] * s;
    const v = p[i + 1] * c - p[i] * s;
    [u0, u1] = [Math.min(u0, u), Math.max(u1, u)];
    [v0, v1] = [Math.min(v0, v), Math.max(v1, v)];
  }
  const inside = (u: number, v: number) => {
    let hit = false;
    for (const loop of loops) {
      const n = loop.length / 2;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const [ui, vi] = [
          loop[i * 2] * c + loop[i * 2 + 1] * s,
          loop[i * 2 + 1] * c - loop[i * 2] * s,
        ];
        const [uj, vj] = [
          loop[j * 2] * c + loop[j * 2 + 1] * s,
          loop[j * 2 + 1] * c - loop[j * 2] * s,
        ];
        if (vi > v !== vj > v && u < ((uj - ui) * (v - vi)) / (vj - vi) + ui)
          hit = !hit;
      }
    }
    return hit;
  };
  const out: number[][] = [];
  const step = 2.3;
  for (let v = v0 + 1.4; v < v1 - 1; v += step)
    for (let u = u0 + 1.4; u < u1 - 1; u += step) {
      let size = 0;
      for (const r of [0.95, 1.9])
        if (
          [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].every(([i, j]) => inside(u + i * r, v + j * r))
        )
          size = r;
      if (size) out.push([u * c - v * s, v * c + u * s, size, size]);
    }
  // Away from the street first, then by chance.
  const order = out.map((q, i) => ({ q, k: dice(house, 70 + i) }));
  return order.sort((a, b) => a.k - b.k).map(({ q }) => q);
}
