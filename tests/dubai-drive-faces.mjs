// Builds tiles of Dubai Drive the way the game does and looks at the triangles that
// come out: which lie in one plane, what is on top, whose garden is where. For
// dubai-drive-city.test.mjs.
import {
  boxOf,
  dot,
  game,
  holds,
  mix,
  Squares,
  Tile,
  total,
} from "./dubai-drive-tiles.mjs";

const { buildings } = await import(`${game}/buildings.ts`);
const { solids } = await import(`${game}/solids.ts`);
const { Mesh } = await import(`${game}/mesh.ts`);
const { occupied } = await import(`${game}/planting.ts`);
const { closeUp } = await import(`${game}/homes/close.ts`);
const { plotOf } = await import(`${game}/homes/plot.ts`);
const { aroundOf, houseOf } = await import(`${game}/homes/tile.ts`);

/** Codes of surfaces in the last byte of a colour, see mesh.ts. */
export const [PLASTER, METAL, BALUSTERS, BARS] = [49, 47, 54, 62];
export const TILES = [46, 52, 53];
export const bodyOf = (mesh) => mesh?.build("aWall", 4, "aColor") ?? null;

const opened = new Map();
/** A tile with the shells of its buildings, and the houses among them. */
export function built(name) {
  let place = opened.get(name);
  if (!place) {
    const tile = new Tile(name);
    const busy = occupied(tile.packed);
    const { mesh, tops, ...rest } = buildings(tile.packed, tile.land, busy);
    const walls = bodyOf(mesh);
    place = { tile, busy, walls, tops: tops.map(bodyOf), ...rest };
    opened.set(name, place);
  }
  // Each takes a hundred megabytes: only the last few stay.
  if (opened.size > 4) opened.delete(opened.keys().next().value);
  return place;
}

/** A tile with one of its buildings and nothing else, perhaps with its name on it. */
export function alone({ arrays, meta }, k, name = null) {
  const { b_n, b_rings, b_xy, b_y } = arrays;
  const ring = total([...b_rings.subarray(0, k)]);
  const own = b_n.slice(ring, ring + b_rings[k]);
  const from = total([...b_n.subarray(0, ring)]) * 2;
  const only = { ...arrays, b_n: own, w: [0] };
  only.b_xy = b_xy.slice(from, from + total([...own]) * 2);
  only.b_y = Uint8Array.from([0, 1, 2, 3], (i) => b_y[i * b_rings.length + k]);
  const sizes = { b_rings: 1, b_z: 2, b_s: 1, b_c: 3, b_r: 3, b_l: 4, b_f: 2 };
  for (const [key, n] of Object.entries(sizes))
    only[key] = arrays[key].slice(k * n, k * n + n);
  // Towers with a description of their own stand in every tile they belong to.
  const none = { towers: [], gone: [] };
  return { arrays: only, meta: { ...meta, ...none, big: name ? [name] : [] } };
}

/** Triangles: corners, the way they face, their area, code of surface and colour. */
export function faces(mesh) {
  if (!mesh) return [];
  const { position: p, index, extra } = mesh;
  const color = extra.aColor?.[0];
  return Array.from({ length: index.length / 3 }, (_, i) => {
    const at = index.subarray(i * 3, i * 3 + 3);
    const c = Array.from(at, (k) => [...p.subarray(k * 3, k * 3 + 3)]);
    const [u, v] = [1, 2].map((k) => c[k].map((q, e) => q - c[0][e]));
    const n = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    const twice = Math.hypot(...n) || 1;
    const [r, g, b, code] = color?.subarray(at[0] * 4, at[0] * 4 + 4) ?? [];
    return {
      ...{ c, n: n.map((q) => q / twice), area: twice / 2 },
      ...{ code, tone: `${r},${g},${b}` },
    };
  });
}
/** Upright triangles only, with their direction along the wall. */
export const upright = (mesh, from = "") =>
  faces(mesh)
    .filter(({ n, area }) => area > 0.02 && Math.abs(n[1]) < 0.02)
    .map((f) => ({ ...f, from, way: [f.n[2], -f.n[0]] }));

const areaOf = (p) =>
  total(p.map(([x, y], i) => p.at(i - 1)[0] * y - x * p.at(i - 1)[1])) / 2;
/** What two triangles in a plane share: clips the first by the sides of the second. */
function shared(p, q) {
  for (let i = 0; i < 3 && p.length; i++) {
    const [a, b] = [q[i], q[(i + 1) % 3]];
    const side = ([x, y]) =>
      (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    p = p.flatMap((c, k) => {
      const d = p[(k + 1) % p.length];
      const [s, t] = [side(c), side(d)];
      const cut = [0, 1].map((e) => mix(c[e], d[e], s / (s - t)));
      return [...(s >= 0 ? [c] : []), ...(s * t < 0 ? [cut] : [])];
    });
  }
  return p;
}

let ids = 0;
/**
 * Where two upright faces lie in one plane, less than 1.2 cm apart, and cover each
 * other: graphics cards flicker there, as neither is in front. Both have to face the
 * same way, or any way if they are seen from `both` sides.
 */
export function covered(list, { both = false, among = () => true } = {}) {
  const walls = new Squares(3);
  for (const f of list) {
    f.id ??= ids++;
    const on = f.c.map(([x, , z]) => dot([x, z], f.way));
    const [from, to] = [Math.min(...on), Math.max(...on)];
    const out = f.c[0][0] * f.n[0] + f.c[0][2] * f.n[2];
    for (let s = from; s < to + 1.5; s += 1.5) {
      const u = Math.min(s, to);
      const [x, z] = [0, 1].map((e) => f.way[e] * u + f.n[e * 2] * out);
      walls.add(f, [x, x, z, z]);
    }
  }
  const [seen, found] = [new Set(), []];
  for (const cell of walls.cells.values())
    for (const [i, f] of cell.entries())
      for (const g of cell.slice(0, i)) {
        const turn = f.n[0] * g.n[0] + f.n[2] * g.n[2];
        if ((both ? Math.abs(turn) : turn) < 0.9996 || !among(f, g)) continue;
        const [x, , z] = f.c[0];
        const gap = ([u, , v], { n }) => (u - x) * n[0] + (v - z) * n[2];
        if (Math.abs(gap(g.c[0], f)) > 0.5) continue;
        const key = f.id < g.id ? `${f.id} ${g.id}` : `${g.id} ${f.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const [p, q] = [f, g].map(({ c }) => {
          const flat = c.map(([u, y, v]) => [dot([u - x, v - z], f.way), y]);
          return areaOf(flat) < 0 ? flat.reverse() : flat;
        });
        const common = shared(p, q);
        const area = common.length > 2 ? areaOf(common) : 0;
        if (area < 0.02) continue;
        const [u, y] = [0, 1].map(
          (e) => total(common.map((c) => c[e])) / common.length,
        );
        const spot = [x + f.way[0] * u, y, z + f.way[1] * u];
        const off = total([0, 2].map((e) => (spot[e] - g.c[0][e]) * g.n[e]));
        if (Math.abs(off) < 0.012) found.push({ spot, area, f, g });
      }
  return found;
}

/** Leaves out what nobody sees: faces below the ground or inside of a building. */
export function inSight({ tile }, found) {
  const { packed, land, ground } = tile;
  const squares = new Squares(25);
  for (const s of solids(packed, land)) {
    const house = houseOf(packed, s);
    const top = house && Math.min(...house.parts.map((q) => q.top));
    const bodies = house
      ? [[s.outline, top]]
      : s.volumes.map((v) => [v.loops[0], v.to]);
    for (const [p, to] of bodies) {
      const body = { p, box: boxOf(p), top: s.low + to - 0.02 };
      squares.add(body, body.box);
    }
  }
  return found.filter(({ spot, f }) => {
    const [x, y, z] = spot.map((v, e) => v + f.n[e] * 0.08);
    if (y < ground(x, z) + 0.05) return false;
    return !squares.at(x, z).some((b) => y < b.top && holds(b, x, z));
  });
}

/**
 * Looks down on meshes: gives the highest face over a spot that lies lower than
 * `below`, its height and the code of its surface.
 */
export function fromAbove(meshes) {
  const squares = new Squares(5);
  for (const f of meshes.flatMap(faces))
    if (f.n[1] > 1e-3) squares.add(f, boxOf(f.c.flatMap(([x, , z]) => [x, z])));
  return (x, z, below = Infinity) => {
    let top = null;
    for (const { c, n, code } of squares.at(x, z)) {
      if (beyond(c, x, z) > 1e-3) continue;
      const y = c[0][1] - ((x - c[0][0]) * n[0] + (z - c[0][2]) * n[2]) / n[1];
      if (y < below && y > (top?.y ?? -Infinity)) top = { y, code };
    }
    return top;
  };
}
/** Metres from a spot to a triangle that looks up, seen from above; 0 within it. */
export const beyond = (c, x, z) =>
  Math.max(
    0,
    ...c.map((a, k) => {
      const b = c[(k + 1) % 3];
      const [dx, dz] = [b[0] - a[0], b[2] - a[2]];
      return (dx * (z - a[2]) - dz * (x - a[0])) / (Math.hypot(dx, dz) || 1);
    }),
  );

/** Tells whether a wall stands behind a place that looks towards `turn`. */
export function behind(walls) {
  const squares = new Squares(4);
  for (const f of upright(walls))
    squares.add(f, boxOf(f.c.flatMap(([x, , z]) => [x, z])), 2);
  return (x, y, z, turn) => {
    const out = [Math.sin(turn), Math.cos(turn)];
    return squares.at(x, z).some(({ c, n, way }) => {
      // Round corners turn a little away from their board.
      if (dot([n[0], n[2]], out) < 0.75) return false;
      const off = (x - c[0][0]) * n[0] + (z - c[0][2]) * n[2];
      if (off < -0.05 || off > 2.2) return false;
      // Seen from the front: does the triangle reach there, give or take 20 cm? Before
      // a round wall a board is that far from the ends of all its flat pieces.
      const flat = c.map(([u, v, w]) => [dot([u, w], way), v]);
      const at = dot([x, z], way);
      const sides = flat.map((a, k) => {
        const [dx, dy] = [0, 1].map((e) => flat[(k + 1) % 3][e] - a[e]);
        return (dx * (y - a[1]) - dy * (at - a[0])) / (Math.hypot(dx, dy) || 1);
      });
      return Math.min(...sides) > -0.2 || Math.max(...sides) < 0.2;
    });
  };
}

const streetAt = (busy) => (x, z) => (busy(x, z) & 2) > 0;
/** Gardens of a tile: their walls and gates, and the ground they take. */
export function gardensOf({ tile, busy, homes }) {
  const squares = new Squares(40);
  const list = homes.flatMap(([s, house]) => {
    const plot = plotOf(s, house, aroundOf(tile.packed, s, streetAt(busy)));
    if (!plot) return [];
    const { ways, middle, half, room } = plot;
    /** Is a spot at least `m` metres inside of the walls? */
    const has = (x, z, m) => {
      const off = [x - middle[0], z - middle[1]];
      const [v, u] = ways.map((way) => dot(off, way));
      const deep = [
        ...[half[1] + room[1] - u, half[1] + room[3] + u],
        ...[half[0] + room[0] - v, half[2] + room[2] + v],
      ];
      return Math.min(...deep) > m;
    };
    const far = Math.hypot(
      half[1] * 2 + room[1] + room[3],
      half[0] * 2 + room[0] + room[2],
    );
    const [x, z] = middle;
    const garden = { s, house, plot, has, where: tile.where(s.x, s.z) };
    squares.add(garden, [x, x, z, z], far);
    return [garden];
  });
  /** The garden of somebody else at a spot. */
  const other = (own, x, z, m) =>
    squares.at(x, z).find((g) => g !== own && g.has(x, z, m));
  return { list, other };
}

/** What is built of one house only near the viewer. */
export function closeOf({ tile, busy }, s, house) {
  const [solid, glass] = [new Mesh(), new Mesh()];
  const around = () => aroundOf(tile.packed, s, streetAt(busy));
  closeUp({ around, solid, glass, busy, ground: tile.land }, s, house);
  return bodyOf(solid);
}
