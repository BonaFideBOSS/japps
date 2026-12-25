// The body of a house for every distance: walls, sloping and flat roofs. Roof
// edges, eaves and what stands on the roof go into a second mesh that is only
// drawn nearer by.
import earcut from "earcut";
import {
  BALUSTERS,
  BARS,
  CONCRETE,
  FLAT_TILES,
  LATTICE,
  MERLONS,
  type Mesh,
  PLASTER,
  SHEET,
  SHINGLES,
  SLATS,
  TILES,
} from "../mesh";
import {
  GROUPED,
  type House,
  type P2,
  type Part,
  type Piece,
  type Rim,
} from "./massing";
import { half } from "./plan";
import { DECK, type Face, STEP, slopes } from "./skeleton";
import { type Style, trimOf } from "./style";

/** Code of house walls in the shader, see layout.ts. */
export const HOUSE = 28;

export interface Paint {
  wall: number[];
  roof: number[];
  seed: number;
  /** Height of the floor, and how far below it the ground may lie. */
  low: number;
  sunk: number;
}

const PLAIN = [0, 0, 0, 0];
const light = (c: ArrayLike<number>) => c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1;

/** Window frames come in four colours: white, black, brown and grey. */
const frameOf = (c: number[]) =>
  light(c) > 170
    ? 0
    : light(c) < 70 && c[0] - c[2] < 24
      ? 1
      : c[0] - c[2] > 30
        ? 2
        : 3;

/** The colour of cornices and window surrounds. */
export function accent(style: Style, wall: number[]) {
  const { second, secondColor: c } = style;
  // Weathered plaster of one house never differs as much as its paint names.
  if (c[0] + c[1] + c[2] && (second === "band" || second === "frame"))
    return c.map((v, i) => Math.round(v * 0.72 + wall[i] * 0.28));
  // Otherwise a little lighter, or darker on white houses.
  const k = light(wall) > 215 ? 0.93 : 1.07;
  return wall.slice(0, 3).map((v) => Math.min(Math.round(v * k), 248));
}

export function lookOfHouse(style: Style, wall: number[]) {
  const shape =
    style.group > 1 && style.shape < 2 ? GROUPED : Math.min(style.shape, 6);
  const where =
    style.second === "ground floor"
      ? 1
      : style.coping === "cornice" || style.second === "band"
        ? 2
        : style.second === "frame"
          ? 3
          : 0;
  const tone = where === 1 ? style.secondColor : accent(style, wall);
  return [
    HOUSE,
    style.glass + frameOf(style.frame) * 16 + style.front.openings * 64,
    shape + Math.min(style.surround, 5) * 8 + where * 64,
    trimOf(tone) +
      Math.min(style.second === "ground floor" ? style.material : 0, 4) * 16 +
      (style.mashrabiya ? 128 : 0),
  ];
}

const doorTone = (c: number[]) =>
  light(c) > 165 ? 2 : light(c) < 58 ? 3 : light(c) > 105 ? 1 : 0;

/** Everything about a wall that the shader needs, in four short numbers. */
export function fitOf(house: House, w: Piece) {
  const g = w.ground;
  return [
    Math.min(Math.round(w.l * 50), 65535),
    w.count ? Math.round(w.bay * 1000) : 65000,
    Math.min(Math.round(house.storey * 1000), 65535),
    g
      ? g.garage +
        g.size * 16 +
        (g.open ? 64 : 0) +
        g.door * 128 +
        g.kind * 4096 +
        doorTone(house.style.door) * 16384
      : 0,
  ];
}

const sizeOf = (p: number[]) => {
  let sum = 0;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
    sum += p[j] * p[i + 1] - p[i] * p[j + 1];
  return Math.abs(sum / 2);
};

export function toneOf(house: House, part: Part, wall: number[]) {
  const { style } = house;
  const c = style.secondColor;
  return part.role === "tower" &&
    style.second === "tower part" &&
    c[0] + c[1] + c[2]
    ? c
    : wall;
}

export function shell(mesh: Mesh, tops: Mesh, house: House, paint: Paint) {
  const { style, parts, pieces } = house;
  const { low, seed, wall, sunk } = paint;
  if (style.hut === "car roof") {
    canopy(mesh, house, paint);
    return;
  }
  const look = lookOfHouse(style, wall);
  mesh.look = look;
  const main = parts.find((p) => p.role === "main") ?? parts[0];
  const rim = main.top + main.parapet;
  // What only rises a little above the roof is lost from sight with the roof
  // edges: from afar its walls end where the others do.
  const small = parts.map(
    (p) =>
      p.role === "room" ||
      (p.role === "tower" &&
        p.cover === "flat" &&
        main.cover === "flat" &&
        toneOf(house, p, wall) === wall),
  );
  tops.look = look;
  for (const w of pieces) {
    const part = parts[w.part];
    const tone = [...toneOf(house, part, wall).slice(0, 3), 0];
    // Walls reach into the ground, or below the tiles of the roof they stand on.
    const tiled = w.over < 0 ? 0 : tiledTo(house, w);
    const y0 = w.over < 0 ? -1 - sunk : Math.min(w.y0, tiled);
    // No window looks out into them.
    const sill = Math.floor(w.y0 / house.storey + 0.1) * house.storey + 1;
    const fit = fitOf(house, tiled > sill ? { ...w, count: 0 } : w);
    const cut = !small[w.part]
      ? w.y1
      : y0 > main.top - 0.1
        ? y0
        : Math.min(rim, w.y1);
    if (cut > y0) strip(mesh, w, low, y0, cut, fit, tone, seed);
    if (cut < w.y1) strip(tops, w, low, cut, w.y1, fit, tone, seed);
  }
  mesh.fit = tops.fit = PLAIN;
  parts.forEach((part, i) => {
    const y = low + part.top;
    const tone = [...toneOf(house, part, wall).slice(0, 3)];
    if (part.cover === "barrel" && barrel(mesh, house, part, y, seed, tone))
      return;
    if (part.cover !== "flat" && part.cover !== "barrel") {
      if (tiles(mesh, house, part, y, seed, tone)) return;
    }
    if (small[i]) {
      flat(tops, house, part, y, paint);
      if (part.role === "tower") flat(mesh, house, part, low + main.top, paint);
    } else flat(mesh, house, part, y, paint);
  });
}

/** Top and inside of a parapet: `sweep` for the one edge every house has. */
function inner(
  mesh: Mesh,
  rim: Rim,
  y: number,
  height: number,
  tone: number[],
  seed: number,
) {
  const { p } = rim;
  const lip = offset(rim, THICK);
  const top = y + height;
  const uv = [0, 0, height, seed];
  for (let i = 0; i < rim.party.length; i++) {
    const j = (i + 1) % p.length;
    const [a, b, c, d] = [p[i], p[j], lip[j], lip[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const q = mesh.vertex(a[0], top, a[1], uv, tone);
    mesh.vertex(b[0], top, b[1], uv, tone);
    mesh.vertex(c[0], top, c[1], uv, tone);
    mesh.vertex(d[0], top, d[1], uv, tone);
    mesh.quad(q, q + 1, q + 2, q + 3);
    const r = mesh.vertex(d[0], top, d[1], uv, tone);
    mesh.vertex(c[0], top, c[1], [l, 0, height, seed], tone);
    mesh.vertex(c[0], y, c[1], [l, height, height, seed], tone);
    mesh.vertex(d[0], y, d[1], [0, height, height, seed], tone);
    mesh.quad(r, r + 1, r + 2, r + 3);
  }
}

/** Thickness of a parapet, to the inside. */
const THICK = -0.17;

/** Cornices, eaves, balustrades: the edges of all roofs, seen from close by. */
export function trimmings(mesh: Mesh, house: House, paint: Paint) {
  const { low, seed, wall } = paint;
  for (const part of house.parts) {
    const y = low + part.top;
    const tone = [...toneOf(house, part, wall).slice(0, 3)];
    if (eavesOf(mesh, house, part, y, seed, tone) || part.cover === "barrel")
      continue;
    if (part.parapet > 0)
      for (const r of part.rims)
        inner(mesh, r, y, part.parapet, [...tone, CONCRETE], seed);
    edgeOf(mesh, house, part, y + part.parapet, tone, wall);
  }
}

/** A flat roof over parked cars; its rim and posts come with the near details. */
function canopy(mesh: Mesh, house: House, { low, seed }: Paint) {
  const [part] = house.parts;
  mesh.look = mesh.fit = PLAIN;
  const tone = [...house.style.roofColor, SHEET];
  cap(mesh, part.loops, low + part.top, house.frame, tone, part.top, seed);
}

/** One upright piece of wall between two heights. */
function strip(
  mesh: Mesh,
  w: Piece,
  low: number,
  y0: number,
  y1: number,
  fit: number[],
  tone: number[],
  seed: number,
) {
  const { a, b, l, y1: H } = w;
  mesh.fit = fit;
  const p = mesh.vertex(a[0], low + y0, a[1], [0, y0, H, seed], tone);
  mesh.vertex(b[0], low + y0, b[1], [l, y0, H, seed], tone);
  mesh.vertex(b[0], low + y1, b[1], [l, y1, H, seed], tone);
  mesh.vertex(a[0], low + y1, a[1], [0, y1, H, seed], tone);
  mesh.quad(p, p + 1, p + 2, p + 3);
}

/** A flat roof with its colour from the satellite, or slats over cars. */
function flat(mesh: Mesh, house: House, part: Part, y: number, paint: Paint) {
  const slats =
    part.role === "front" &&
    house.style.front.roof === "slats" &&
    part.loops.length === 1;
  const tone = slats ? [...accent(house.style, paint.wall), SLATS] : paint.roof;
  cap(mesh, part.loops, y, house.frame, tone, part.top, paint.seed);
}

/** A level surface inside outlines, seen from above. */
export function cap(
  mesh: Mesh,
  loops: number[][],
  y: number,
  frame: { c: number; s: number },
  tone: number[],
  height: number,
  seed: number,
  /** Seen from below instead. */
  down = false,
) {
  const points = loops.flat();
  const holes: number[] = [];
  let total = 0;
  for (const p of loops) {
    if (total) holes.push(total);
    total += p.length / 2;
  }
  const first = mesh.count;
  for (let i = 0; i < points.length; i += 2) {
    const [x, z] = [points[i], points[i + 1]];
    mesh.vertex(
      x,
      y,
      z,
      [x * frame.c + z * frame.s, z * frame.c - x * frame.s, height, seed],
      tone,
    );
  }
  const t = earcut(points, holes.length ? holes : null);
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i], t[i + 1], t[i + 2]];
    const cross =
      (points[b * 2] - points[a * 2]) *
        (points[c * 2 + 1] - points[a * 2 + 1]) -
      (points[b * 2 + 1] - points[a * 2 + 1]) * (points[c * 2] - points[a * 2]);
    if (Math.abs(cross) < 0.03) continue;
    if (cross > 0 !== down) mesh.index.push(first + a, first + c, first + b);
    else mesh.index.push(first + a, first + b, first + c);
  }
}

export const COVER: Record<Style["cover"], number> = {
  none: TILES,
  "roman tile": TILES,
  "flat tile": FLAT_TILES,
  shingle: SHINGLES,
};
/** Broad roofs end in a flat top, where the cooling units stand. */
const HIGHEST = 3.1;

/** An outline moved outwards, each side by its own distance. */
export function widened(p: number[], by: (side: number) => number) {
  const n = p.length / 2;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const h = (i + n - 1) % n;
    const j = (i + 1) % n;
    const side = (a: number, b: number) => {
      const [dx, dz] = [p[b * 2] - p[a * 2], p[b * 2 + 1] - p[a * 2 + 1]];
      const l = Math.hypot(dx, dz) || 1;
      return [-dz / l, dx / l];
    };
    const [a, b] = [side(h, i), side(i, j)];
    const [d, e] = [by(h), by(i)];
    const det = a[0] * b[1] - a[1] * b[0];
    if (Math.abs(det) < 0.05) {
      const k = Math.max(d, e);
      out.push(p[i * 2] + b[0] * k, p[i * 2 + 1] + b[1] * k);
    } else
      out.push(
        p[i * 2] + (d * b[1] - e * a[1]) / det,
        p[i * 2 + 1] + (e * a[0] - d * b[0]) / det,
      );
  }
  // A notch narrower than its eaves would turn inside out.
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const dot =
      (p[j * 2] - p[i * 2]) * (out[j * 2] - out[i * 2]) +
      (p[j * 2 + 1] - p[i * 2 + 1]) * (out[j * 2 + 1] - out[i * 2 + 1]);
    if (dot <= 0.01) return null;
  }
  return out;
}

/**
 * A sloping strip of tiles around a flat roof, for blocks of flats. Returns how
 * high its inner edge lies, or 0 when the outline does not allow it.
 */
export function tiledRim(
  mesh: Mesh,
  p: number[],
  y: number,
  pitch: number,
  tone: number[],
  frame: { c: number; s: number },
  roof: number[],
  seed: number,
) {
  const overhang = 0.6;
  const eaves = widened(p, () => overhang);
  const rise = Math.min(Math.max(pitch, 0.3), 1);
  const faces = eaves && slopes(eaves, () => false, 1.9);
  if (!faces) return 0;
  for (const { edge, p: f } of faces) {
    const m = f.length / 3;
    if (edge < 0) {
      const loop: number[] = [];
      for (let i = 0; i < m; i++) loop.push(f[i * 3], f[i * 3 + 1]);
      cap(mesh, [loop], y + f[2] * rise, frame, roof, 9, seed);
    } else if (m === 4) {
      const at = (i: number): P2 => [f[i * 3], f[i * 3 + 1]];
      const h = [0, 1, 2, 3].map((i) => y + f[i * 3 + 2] * rise);
      const l = Math.hypot(at(1)[0] - at(0)[0], at(1)[1] - at(0)[1]);
      face(
        mesh,
        [at(0), at(1), at(2), at(3)],
        h,
        l,
        1.9 * Math.hypot(1, rise),
        tone,
        seed,
      );
    }
  }
  return 1.9 * rise;
}

interface Pitched {
  faces: Face[];
  /** The outline at the eaves, and what each of its sides is. */
  eaves: number[];
  ends: End[];
  rise: number;
  overhang: number;
  /** Height of the eaves against the top of the wall. */
  drop: number;
}
/**
 * A side of a sloping roof: eaves, a gable, an upright end at something higher,
 * or the foot of a slope that falls towards a slightly higher wall.
 */
type End = "eaves" | "gable" | "upright" | "foot";

const pitches = new WeakMap<Part, Pitched | null>();

/** The slopes of a part, or null when its roof has to stay flat. */
function pitched(house: House, part: Part) {
  if (part.cover === "flat" || part.cover === "barrel") return null;
  const old = pitches.get(part);
  if (old !== undefined) return old;
  const roof = pitch(house, part);
  pitches.set(part, roof);
  return roof;
}

function pitch(house: House, part: Part): Pitched | null {
  const { style } = house;
  const p = part.loops[0];
  const n = p.length / 2;
  if (part.loops.length > 1 || sizeOf(p) < 5) return null;
  const steep = style.roof === "mansard" && part.role === "main";
  const rise = Math.min(Math.max(style.pitch, 0.16), steep ? 2.2 : 1);
  const overhang = Math.min(style.overhang, 1.4);
  const drop = 0.03 - overhang * rise;
  const beside = neighbours(p, house, part);
  const ends = Array.from({ length: n }, (_, i): End => {
    // Over a neighbour that ends below them the eaves stand out as elsewhere.
    if (beside[i] > part.top - 0.5) return "upright";
    const walls = part.above[i];
    const long = walls.reduce((sum, [from, to]) => sum + to - from, 0);
    if (long * 2 < lengthOf(p, i)) return "eaves";
    return Math.max(...walls.map(([, , top]) => top)) > part.top + 2
      ? "upright"
      : "foot";
  });
  if (part.cover === "gable")
    for (const i of gables(p, (k) => ends[k] !== "eaves")) ends[i] = "gable";
  const upright = (i: number) => ends[i] === "gable" || ends[i] === "upright";
  // Shut in on both long sides it would only be a wedge between blank walls.
  const long = (some: (i: number) => boolean) =>
    ends.reduce((sum, _, i) => sum + (some(i) ? lengthOf(p, i) : 0), 0);
  if (long((i) => !upright(i)) < long(() => true) * 0.2) return null;
  const free = (i: number) => ends[i] === "eaves" || ends[i] === "gable";
  const eaves =
    widened(p, (i) =>
      free(i) ? (ends[i] === "gable" ? overhang * 0.5 : overhang) : 0,
    ) ??
    widened(p, (i) => (free(i) ? 0.08 : 0)) ??
    p;
  const strip =
    part.cover === "edge"
      ? 1.15 + overhang
      : steep
        ? 1.5 / rise + overhang
        : Infinity;
  const top = Math.min(strip, HIGHEST / rise + overhang);
  const faces = slopes(eaves, upright, top);
  return faces && { faces, eaves, ends, rise, overhang, drop };
}

const sideOf = (p: number[], i: number): P2 => {
  const j = (i + 1) % (p.length / 2);
  return [p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]];
};
const lengthOf = (p: number[], i: number) => Math.hypot(...sideOf(p, i));
/** Below 0 where the house has a corner between side `i` and the next one. */
const turns = (p: number[], i: number) => {
  const [a, b] = [sideOf(p, i), sideOf(p, (i + 1) % (p.length / 2))];
  return a[0] * b[1] - a[1] * b[0];
};

/** How high the tiles of a lower part reach up a wall that stands on it. */
function tiledTo(house: House, w: Piece) {
  const part = house.parts[w.over];
  const roof = part && pitched(house, part);
  if (!roof) return w.y0;
  let most = 0;
  for (const { edge, p } of roof.faces) {
    if (edge < 0 || roof.ends[edge] !== "upright") continue;
    for (let i = 0; i < p.length; i += 3) {
      const [x, z] = [p[i] - w.a[0], p[i + 1] - w.a[1]];
      const u = x * w.n[1] - z * w.n[0];
      if (Math.abs(x * w.n[0] + z * w.n[1]) < 0.1 && u > -0.1 && u < w.l + 0.1)
        most = Math.max(most, p[i + 2]);
    }
  }
  return part.top + roof.drop + most * roof.rise;
}

/** Triangles of a flat piece whose corners are given in its own plane. */
function fill(mesh: Mesh, first: number, q: number[]) {
  const t = q.length === 6 ? [0, 1, 2] : earcut(q);
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i], t[i + 1], t[i + 2]];
    const cross =
      (q[b * 2] - q[a * 2]) * (q[c * 2 + 1] - q[a * 2 + 1]) -
      (q[b * 2 + 1] - q[a * 2 + 1]) * (q[c * 2] - q[a * 2]);
    // Slivers of a centimetre or two are lost from sight.
    if (Math.abs(cross) < 0.03) continue;
    if (cross > 0) mesh.index.push(first + a, first + b, first + c);
    else mesh.index.push(first + a, first + c, first + b);
  }
}

/** Tiled slopes. False when the outline does not allow them. */
function tiles(
  mesh: Mesh,
  house: House,
  part: Part,
  y: number,
  seed: number,
  wall: number[],
) {
  const roof = pitched(house, part);
  if (!roof) return false;
  const { faces, ends, rise } = roof;
  const { style } = house;
  const y0 = y + roof.drop;
  const tone = [...style.roofColor, COVER[style.cover]];
  const slant = Math.hypot(1, rise);
  for (const face of faces) {
    const { edge, p: f, way } = face;
    const m = f.length / 3;
    if (edge === DECK) {
      const loop: number[] = [];
      for (let i = 0; i < m; i++) loop.push(f[i * 3], f[i * 3 + 1]);
      cap(
        mesh,
        [loop],
        y0 + f[2] * rise,
        house.frame,
        [176, 168, 152, 128],
        part.top,
        seed,
      );
      continue;
    }
    if (edge === STEP || ends[edge] === "gable" || ends[edge] === "upright") {
      upend(mesh, part, roof, face, y0, [...wall, PLASTER], seed);
      continue;
    }
    const l = Math.hypot(f[3] - f[0], f[4] - f[1]) || 1;
    const q: number[] = [];
    const first = mesh.count;
    for (let i = 0; i < m; i++) {
      const [x, z, h] = [f[i * 3], f[i * 3 + 1], f[i * 3 + 2]];
      const u = (x - f[0]) * way[0] + (z - f[1]) * way[1];
      q.push(u, h);
      mesh.vertex(x, y0 + h * rise, z, [u, h * slant, l, seed], tone);
    }
    fill(mesh, first, q);
  }
  return true;
}

/**
 * The upright end of a roof as a wall: only what stands above the walls of the
 * house that are there already, or a real graphics card shows both in turns.
 */
function upend(
  mesh: Mesh,
  part: Part,
  { rise, drop }: Pitched,
  { edge, p: f, way: [dx, dz] }: Face,
  y0: number,
  tone: number[],
  seed: number,
) {
  // Gables stand in the plane of the wall, not at the tips of the eaves.
  const [x, z] =
    edge === STEP
      ? [f[0], f[1]]
      : [part.loops[0][edge * 2], part.loops[0][edge * 2 + 1]];
  const whole: number[] = [];
  for (let i = 0; i < f.length; i += 3)
    whole.push((f[i] - x) * dx + (f[i + 1] - z) * dz, f[i + 2]);
  const walls = edge === STEP ? [] : part.above[edge];
  const cuts = walls.flatMap((w) => w.slice(0, 2)).sort((a, b) => a - b);
  for (let k = 0; k <= cuts.length; k++) {
    const [from, to] = [cuts[k - 1] ?? -1e6, cuts[k] ?? 1e6];
    if (to - from < 0.02) continue;
    let top = part.top;
    for (const [a, b, high] of walls)
      if (a < to - 0.01 && b > from + 0.01) top = Math.max(top, high);
    let q = whole;
    if (k) q = half(q, from, 1, 0);
    if (k < cuts.length) q = half(q, to, -1, 0);
    if (edge !== STEP) q = half(q, (top - part.top - drop) / rise, 1);
    if (q.length < 6 || sizeOf(q) < 0.05) continue;
    const first = mesh.count;
    for (let i = 0; i < q.length; i += 2)
      mesh.vertex(
        x + dx * q[i],
        y0 + q[i + 1] * rise,
        z + dz * q[i],
        [q[i], q[i + 1], 1, seed],
        tone,
      );
    fill(mesh, first, q);
  }
}

/** Eaves boards, soffits and cap tiles of a sloping roof. */
function eavesOf(
  mesh: Mesh,
  house: House,
  part: Part,
  y: number,
  seed: number,
  wall: number[],
) {
  const roof = pitched(house, part);
  if (!roof) return false;
  const { style } = house;
  const { eaves, ends, faces, overhang } = roof;
  const p = part.loops[0];
  const n = p.length / 2;
  const y0 = y + roof.drop;
  const board = accent(style, wall);
  const front = [...board, PLASTER];
  const under = [...board, CONCRETE];
  const low = y0 - 0.17;
  const at = (q: number[], k: number): P2 => [q[k * 2], q[k * 2 + 1]];
  for (let i = 0; i < n; i++) {
    if (ends[i] !== "eaves") continue;
    const j = (i + 1) % n;
    const [a, b, c, d] = [at(eaves, i), at(eaves, j), at(p, i), at(p, j)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    face(mesh, [a, b, b, a], [low, low, y0, y0], l, 0.17, front, seed);
    face(mesh, [c, d, b, a], [low, low, low, low], l, overhang, under, seed);
    // Beside a neighbour or a higher wall they end in a small wall.
    const h = (i + n - 1) % n;
    if (!isFree(ends[h]) && turns(p, h) < 0)
      face(mesh, [c, a, a, c], [low, low, y0, y], overhang, 0.17, front, seed);
    if (!isFree(ends[j]) && turns(p, i) < 0)
      face(mesh, [b, d, d, b], [low, low, y, y0], overhang, 0.17, front, seed);
  }
  for (const f of faces)
    if (ends[f.edge] === "gable") verge(mesh, f, roof, y0, front, under, seed);
  const tone = [...style.roofColor, COVER[style.cover]];
  ridges(mesh, roof, y0, tone, seed);
  return true;
}

const isFree = (end: End) => end === "eaves" || end === "gable";

/** Board and underside where the tiles stand out over a gable. */
function verge(
  mesh: Mesh,
  { p, way: [dx, dz] }: Face,
  { rise, overhang }: Pitched,
  y0: number,
  front: number[],
  under: number[],
  seed: number,
) {
  const back = overhang * 0.5;
  const n = p.length / 3;
  for (let i = 1; i < n; i++) {
    const [a, b] = [i, (i + 1) % n].map((k): [P2, P2, number] => {
      const [x, z] = [p[k * 3], p[k * 3 + 1]];
      return [[x, z], [x + dz * back, z - dx * back], y0 + p[k * 3 + 2] * rise];
    });
    const l = Math.hypot(b[0][0] - a[0][0], b[0][1] - a[0][1], b[2] - a[2]);
    const [u, v] = [a[2] - 0.17, b[2] - 0.17];
    face(
      mesh,
      [b[0], a[0], a[0], b[0]],
      [v, u, a[2], b[2]],
      l,
      0.17,
      front,
      seed,
    );
    face(mesh, [a[0], b[0], b[1], a[1]], [u, v, v, u], l, back, under, seed);
  }
}

/** Height of the neighbour's house at each side of a part, 0 for none. */
function neighbours(p: number[], house: House, part: Part) {
  const n = p.length / 2;
  const index = house.parts.indexOf(part);
  return Array.from({ length: n }, (_, i) => {
    const j = (i + 1) % n;
    const [x, z] = [
      (p[i * 2] + p[j * 2]) / 2,
      (p[i * 2 + 1] + p[j * 2 + 1]) / 2,
    ];
    const wall = house.pieces.find((w) => {
      if (w.part !== index || !w.party) return false;
      const along =
        (x - w.a[0]) * (w.b[0] - w.a[0]) + (z - w.a[1]) * (w.b[1] - w.a[1]);
      const off = Math.abs((x - w.a[0]) * w.n[0] + (z - w.a[1]) * w.n[1]);
      return off < 0.05 && along > 0 && along < w.l * w.l;
    });
    return wall?.beside ?? 0;
  });
}

/** The two shortest free sides across from each other carry the gables. */
function gables(p: number[], still: (i: number) => boolean) {
  const n = p.length / 2;
  const out = new Set<number>();
  if (n !== 4) return out;
  const len = (i: number) => {
    const j = (i + 1) % n;
    return Math.hypot(p[j * 2] - p[i * 2], p[j * 2 + 1] - p[i * 2 + 1]);
  };
  const o = len(0) < len(1) ? 0 : 1;
  for (const i of [o, o + 2]) if (!still(i)) out.add(i);
  return out;
}

/** Rounded cap tiles over every ridge and hip, but not in the valleys. */
function ridges(
  tops: Mesh,
  { faces, ends, rise }: Pitched,
  y0: number,
  tone: number[],
  seed: number,
) {
  const lines = new Map<string, { f: Face; a: number; b: number }>();
  const key = (f: Face, a: number, b: number) => {
    const k = (i: number) =>
      `${Math.round(f.p[i * 3] * 20)},${Math.round(f.p[i * 3 + 1] * 20)}`;
    const [p, q] = [k(a), k(b)];
    return p < q ? `${p} ${q}` : `${q} ${p}`;
  };
  const dark = [tone[0] * 0.94, tone[1] * 0.92, tone[2] * 0.9, tone[3]];
  const stands = ({ edge }: Face) =>
    edge === STEP || ends[edge] === "gable" || ends[edge] === "upright";
  /** How much a slope rises for each metre in a direction. */
  const climb = ({ way }: Face, x: number, z: number) =>
    (x * way[1] - z * way[0]) * rise;
  const W = 0.13;
  for (const f of faces) {
    if (f.edge === DECK) continue;
    const m = f.p.length / 3;
    for (let a = f.edge === STEP ? 0 : 1; a < m; a++) {
      const b = (a + 1) % m;
      const other = lines.get(key(f, a, b));
      if (!other) {
        lines.set(key(f, a, b), { f, a, b });
        continue;
      }
      const at = (i: number) => [
        f.p[i * 3],
        y0 + f.p[i * 3 + 2] * rise,
        f.p[i * 3 + 1],
      ];
      const [p, q] = [at(a), at(b)];
      const l = Math.hypot(q[0] - p[0], q[2] - p[2]);
      if (l < 0.4) continue;
      const slope = stands(f) ? other.f : f;
      const beyond = slope === f ? other.f : f;
      if (stands(slope)) continue;
      // Across the line, down the first of the two slopes.
      let [sx, sz] = [-(q[2] - p[2]) / l, (q[0] - p[0]) / l];
      const inwards = stands(beyond)
        ? sx * beyond.way[1] - sz * beyond.way[0] > 0
        : climb(slope, sx, sz) < 0;
      if (!inwards) [sx, sz] = [-sx, -sz];
      const near = climb(slope, sx, sz);
      const far = stands(beyond) ? -1 : climb(beyond, -sx, -sz);
      if (far > -0.02 || (near > -0.02 && !stands(beyond))) continue;
      const put = (k: number, h: number) => (c: number[]) => [
        c[0] + sx * k,
        c[1] + h,
        c[2] + sz * k,
      ];
      const first = put(W, near * W + 0.02);
      const crest = put(stands(beyond) ? -0.02 : 0, 0.09);
      // Over an upright end they turn straight down.
      const last = stands(beyond) ? put(-0.02, -0.12) : put(-W, far * W + 0.02);
      const turned = (q[2] - p[2]) * sx - (q[0] - p[0]) * sz > 0;
      const [from, to] = turned ? [q, p] : [p, q];
      const strip = (u: typeof first, v: typeof first) => {
        const n = tops.count;
        [u(from), u(to), v(to), v(from)].forEach(([x, y, z], i) => {
          tops.vertex(x, y, z, [i % 3 ? l : 0, i > 1 ? 0.2 : 0, l, seed], dark);
        });
        tops.quad(n, n + 1, n + 2, n + 3);
      };
      strip(first, crest);
      strip(crest, last);
      // Hips end above the corner of the eaves, closed by one last tile.
      if (Math.min(p[1], q[1]) > y0 + 0.1) continue;
      const end = p[1] < q[1] ? p : q;
      const n = tops.count;
      for (const c of [first(end), crest(end), last(end)])
        tops.vertex(c[0], c[1], c[2], [0, 0, l, seed], dark);
      if (end === from) tops.index.push(n, n + 1, n + 2);
      else tops.index.push(n, n + 2, n + 1);
    }
  }
}

/** A flat face given by points in plan and their heights. */
export function face(
  mesh: Mesh,
  p: P2[],
  y: number[],
  l: number,
  v: number,
  tone: number[],
  seed = 0,
) {
  const q = mesh.vertex(p[0][0], y[0], p[0][1], [0, 0, v, seed], tone);
  mesh.vertex(p[1][0], y[1], p[1][1], [l, 0, v, seed], tone);
  mesh.vertex(p[2][0], y[2], p[2][1], [l, v, v, seed], tone);
  mesh.vertex(p[3][0], y[3], p[3][1], [0, v, v, seed], tone);
  mesh.quad(q, q + 1, q + 2, q + 3);
}

/** Corner points of a roof edge moved outwards by `d`. */
export function offset(rim: Rim, d: number): P2[] {
  const { p, closed, party } = rim;
  const n = p.length;
  const count = party.length;
  const normal = (i: number): P2 => {
    const [a, b] = [p[i], p[(i + 1) % n]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  // Nothing may stick out over the neighbour's roof.
  const by = (i: number) => (party[i] && d > 0 ? 0 : d);
  return p.map((c, i) => {
    const before = i ? i - 1 : closed ? count - 1 : -1;
    const after = i < count ? i : -1;
    if (before < 0 || after < 0) {
      const k = before < 0 ? after : before;
      const m = normal(k);
      return [c[0] + m[0] * by(k), c[1] + m[1] * by(k)];
    }
    const [a, b] = [normal(before), normal(after)];
    const det = a[0] * b[1] - a[1] * b[0];
    const [e, f] = [by(before), by(after)];
    if (Math.abs(det) < 0.08) {
      const k = Math.max(Math.abs(e), Math.abs(f)) * Math.sign(d);
      return [c[0] + b[0] * k, c[1] + b[1] * k];
    }
    return [
      c[0] + (e * b[1] - f * a[1]) / det,
      c[1] + (f * a[0] - e * b[0]) / det,
    ];
  });
}

/** Pulls a profile of [outwards, up] along a roof edge. */
export function sweep(
  mesh: Mesh,
  rim: Rim,
  y: number,
  profile: [number, number][],
  tone: number[],
  seed = 0,
  /** How many of the first strips are mouldings, lit like upright walls. */
  moulded = 0,
) {
  const rings = profile.map(([d]) => offset(rim, d));
  const n = rim.p.length;
  for (let k = 1; k < profile.length; k++) {
    const tall = Math.hypot(
      profile[k][0] - profile[k - 1][0],
      profile[k][1] - profile[k - 1][1],
    );
    for (let i = 0; i < rim.party.length; i++) {
      // Along a neighbour only the top and the inside are left.
      if (rim.party[i] && profile[k][0] >= 0 && profile[k - 1][0] >= 0)
        continue;
      const j = (i + 1) % n;
      const [a, b] = [rings[k - 1][i], rings[k - 1][j]];
      const [c, d] = [rings[k][j], rings[k][i]];
      const [u, v] = [y + profile[k - 1][1], y + profile[k][1]];
      face(
        mesh,
        [a, b, c, d],
        [u, u, v, v],
        Math.hypot(b[0] - a[0], b[1] - a[1]),
        tall,
        tone,
        seed,
      );
      if (k > moulded) continue;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const m = [(-(b[1] - a[1]) / l) * 122, -34, ((b[0] - a[0]) / l) * 122];
      for (let q = 1; q < 5; q++)
        mesh.smooth.set(mesh.count - q, m as [number, number, number]);
    }
  }
  // Where it stops, at a neighbour or a higher part, one would look into it.
  const count = rim.party.length;
  for (let i = 0; i < count; i++) {
    if (rim.party[i]) continue;
    const before = i || rim.closed ? rim.party[(i + count - 1) % count] : true;
    const after =
      i < count - 1 || rim.closed ? rim.party[(i + 1) % count] : true;
    for (const [open, at, one, two] of [
      [before, i, 1, 0],
      [after, (i + 1) % n, 0, 1],
    ] as const) {
      if (!open) continue;
      const first = mesh.count;
      profile.forEach(([, h], k) => {
        const [x, z] = rings[k][at];
        mesh.vertex(x, y + h, z, [0, 0, 1, seed], tone);
      });
      for (let k = 1; k < profile.length - 1; k++)
        mesh.index.push(first, first + k + two, first + k + one);
    }
  }
}

/** What closes the top of the walls around a flat roof. */
function edgeOf(
  tops: Mesh,
  house: House,
  part: Part,
  y: number,
  tone: number[],
  wall: number[],
) {
  const { style, seed } = house;
  const own = [...tone, CONCRETE];
  const trim = [...accent(style, wall), PLASTER];
  const { role } = part;
  const open =
    role === "front"
      ? style.front.roof === "balcony"
      : role === "wing"
        ? style.balcony === "terrace over ground floor"
        : role === "main" || role === "tower"
          ? style.coping === "balusters" || style.coping === "pierced"
          : false;
  const cornice = style.coping === "cornice" && role !== "room";
  const big = role === "main" || role === "tower";
  for (const rim of part.rims) {
    if (cornice)
      sweep(
        tops,
        rim,
        y,
        big
          ? [
              [0, -0.52],
              [0.27, -0.24],
              [0.3, 0],
              [0, 0],
            ]
          : [
              [0, -0.4],
              [0.24, 0],
              [0, 0],
            ],
        trim,
        seed,
        1,
      );
    else if (big)
      // A drip edge keeps the plaster below it clean.
      sweep(
        tops,
        rim,
        y,
        [
          [0.05, -0.12],
          [0.05, 0],
          [0, 0],
        ],
        own,
        seed,
      );
    if (open) {
      const code =
        style.balcony === "solid" || style.coping === "merlons"
          ? 0
          : style.coping === "pierced"
            ? LATTICE
            : BALUSTERS;
      fence(tops, rim, y, 0.86, code, trim, own, seed);
    } else if (
      style.coping === "merlons" &&
      (role === "main" || role === "tower")
    ) {
      for (const d of [0, THICK]) {
        const p = offset(rim, d);
        for (let i = 0; i < rim.party.length; i++) {
          const j = (i + 1) % p.length;
          const ends = d ? [p[j], p[i]] : [p[i], p[j]];
          upright(tops, ends[0], ends[1], y, 0.5, [...tone, MERLONS], seed);
        }
      }
    } else if (style.coping === "stepped" && role !== "room") {
      // Raised corners, as on forts and old Gulf houses.
      const n = rim.p.length;
      for (let i = 0; i < n; i++) {
        if (!rim.closed && (i === 0 || i === n - 1)) continue;
        const c = rim.p[i];
        for (const o of [(i + 1) % n, (i + n - 1) % n]) {
          const q = rim.p[o];
          const l = Math.hypot(q[0] - c[0], q[1] - c[1]);
          if (l < 2.4) continue;
          const [dx, dz] = [(q[0] - c[0]) / l, (q[1] - c[1]) / l];
          // The second one begins beside the first, not inside it.
          const from = o === (i + 1) % n ? 0 : -THICK;
          block(
            tops,
            [c[0] + dx * from, c[1] + dz * from],
            [c[0] + dx * 1.1, c[1] + dz * 1.1],
            THICK,
            y,
            0.42,
            own,
            !from,
          );
        }
      }
    }
  }
}

/** An upright strip from a to b that faces outwards. */
export function upright(
  mesh: Mesh,
  a: P2,
  b: P2,
  y: number,
  h: number,
  tone: number[],
  seed = 0,
) {
  face(
    mesh,
    [a, b, b, a],
    [y, y, y + h, y + h],
    Math.hypot(b[0] - a[0], b[1] - a[1]),
    h,
    tone,
    seed,
  );
}

/** A box on a wall between two points, `d` thick to the inside. */
function block(
  mesh: Mesh,
  a: P2,
  b: P2,
  d: number,
  y: number,
  h: number,
  tone: number[],
  forward: boolean,
) {
  const [p, q] = forward ? [a, b] : [b, a];
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  const [nx, nz] = [(-(q[1] - p[1]) / l) * d, ((q[0] - p[0]) / l) * d];
  const [r, s]: P2[] = [
    [q[0] + nx, q[1] + nz],
    [p[0] + nx, p[1] + nz],
  ];
  upright(mesh, p, q, y, h, tone);
  upright(mesh, q, r, y, h, tone);
  upright(mesh, r, s, y, h, tone);
  upright(mesh, s, p, y, h, tone);
  const t = y + h;
  face(mesh, [p, q, r, s], [t, t, t, t], l, Math.abs(d), tone);
}

/** Balusters, pierced panels or a plain upstand between piers and a rail. */
export function fence(
  mesh: Mesh,
  edge: Rim,
  y: number,
  h: number,
  code: number,
  trim: number[],
  wall: number[],
  seed: number,
) {
  // Beside a neighbour it is seen from outside just the same.
  const rim = { ...edge, party: edge.party.map(() => false) };
  const n = rim.p.length;
  if (code === BARS) {
    // Flat steel: a sheet of bars seen from both sides and a slim handrail.
    const line = offset(rim, -0.05);
    const steel = [...trim.slice(0, 3), BARS];
    for (let i = 0; i < rim.party.length; i++) {
      const j = (i + 1) % n;
      upright(mesh, line[i], line[j], y, h, steel, seed);
      upright(mesh, line[j], line[i], y, h, steel, seed);
    }
    sweep(
      mesh,
      rim,
      y + h,
      [
        [-0.02, 0],
        [-0.02, 0.05],
        [-0.08, 0.05],
        [-0.08, 0],
        [-0.02, 0],
      ],
      trim,
      seed,
    );
    return;
  }
  const [front, back] = [offset(rim, -0.05), offset(rim, -0.13)];
  for (let i = 0; i < rim.party.length; i++) {
    const j = (i + 1) % n;
    if (code) {
      upright(
        mesh,
        front[i],
        front[j],
        y,
        h - 0.1,
        [...trim.slice(0, 3), code],
        seed,
      );
      upright(
        mesh,
        back[j],
        back[i],
        y,
        h - 0.1,
        [...trim.slice(0, 3), code],
        seed,
      );
    } else {
      upright(mesh, front[i], front[j], y, h - 0.1, wall, seed);
      upright(mesh, back[j], back[i], y, h - 0.1, wall, seed);
    }
  }
  sweep(
    mesh,
    rim,
    y + h,
    [
      [0.03, -0.12],
      [0.03, 0],
      [-0.2, 0],
      [-0.2, -0.12],
      [0.03, -0.12],
    ],
    trim,
    seed,
  );
  // A pier at every corner.
  rim.p.forEach((c, i) => {
    const q = rim.p[(i + 1) % n];
    const o = rim.p[(i + n - 1) % n];
    const to = i < rim.party.length ? q : o;
    const l = Math.hypot(to[0] - c[0], to[1] - c[1]) || 1;
    const k = 0.26 / l;
    const e: P2 = [c[0] + (to[0] - c[0]) * k, c[1] + (to[1] - c[1]) * k];
    block(mesh, c, e, -0.24, y, h + 0.06, trim, to === q);
  });
}

/** A vault over the longer way of a rectangle. */
function barrel(
  mesh: Mesh,
  house: House,
  part: Part,
  y: number,
  seed: number,
  wall: number[],
) {
  const p = part.loops[0];
  if (p.length !== 8 || part.loops.length > 1) return false;
  const at = (i: number): P2 => [p[(i % 4) * 2], p[(i % 4) * 2 + 1]];
  const len = (i: number) =>
    Math.hypot(at(i + 1)[0] - at(i)[0], at(i + 1)[1] - at(i)[1]);
  const o = len(0) > len(1) ? 0 : 1;
  // Sides 0 and 2 are the long ones; the arch spans from one to the other.
  const c = [0, 1, 2, 3].map((i) => at(i + o));
  const half = len(o + 1) / 2;
  const rise = Math.min(half * 0.55, 2.6);
  const steps = 8;
  const lerp = (a: P2, b: P2, t: number): P2 => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
  ];
  const long = len(o);
  const tone =
    house.style.cover === "none"
      ? [...wall, CONCRETE]
      : [...house.style.roofColor, COVER[house.style.cover]];
  const ring = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * Math.PI;
    return [(1 - Math.cos(t)) / 2, Math.sin(t) * rise];
  });
  let v = 0;
  for (let i = 0; i < steps; i++) {
    const [[s, h], [t, k]] = [ring[i], ring[i + 1]];
    const [a, b] = [lerp(c[0], c[3], s), lerp(c[1], c[2], s)];
    const [d, e] = [lerp(c[1], c[2], t), lerp(c[0], c[3], t)];
    const tall = Math.hypot((t - s) * half * 2, k - h);
    face(
      mesh,
      [a, b, d, e],
      [y + h, y + h, y + k, y + k],
      long,
      tall,
      tone,
      seed,
    );
    const first = mesh.count - 4;
    for (let q = 0; q < 4; q++) {
      const g = q < 2 ? i / steps : (i + 1) / steps;
      const n = [c[0][0] - c[3][0], c[0][1] - c[3][1]];
      const m = Math.hypot(n[0], n[1]) || 1;
      const out = Math.cos(g * Math.PI) * 127;
      mesh.smooth.set(first + q, [
        (n[0] / m) * out,
        Math.sin(g * Math.PI) * 127,
        (n[1] / m) * out,
      ]);
    }
    v += tall;
  }
  // Both ends are walls.
  for (const [a, b] of [
    [c[1], c[2]],
    [c[3], c[0]],
  ]) {
    const first = mesh.count;
    ring.forEach(([s, h]) => {
      const q = lerp(a, b, s);
      mesh.vertex(
        q[0],
        y + h,
        q[1],
        [s * half * 2, h, rise, seed],
        [...wall, PLASTER],
      );
    });
    for (let i = 1; i < steps; i++)
      mesh.index.push(first, first + i + 1, first + i);
  }
  return v > 0;
}
