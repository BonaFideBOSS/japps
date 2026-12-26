// Ways for lanes that lead through, under or into a building: cuts them out of a
// finished model and lines them with walls, a ceiling and, where they end inside, a
// shutter. The lanes of the map keep to their width, whatever was built over them.
import * as THREE from "three";
import { type Finish, type Model, paint, panels } from "./coat";
import type { Point } from "./kit";

/** The free room above a lane, in the metres of the model. */
export interface Way {
  /** Its middle line. */
  line: Point[];
  /** Half of its width with the kerbs. */
  half: number;
  /** Heights between which nothing may stand. */
  low?: number;
  high: number;
}

const CEILING = paint("#8f8c85", 0.12);
const LINING = paint("#a29e95", 0.12);
const SHUTTER = panels("#6f7274", 0.25, 6);

/** The convex pieces of a way, anticlockwise from above: one for every bend. */
function pieces({ line, half }: Way): Point[][] {
  const way = (i: number): Point => {
    const [a, b] = [line[i], line[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  /** Corners to the right and left of a point of the line. */
  const sides = line.map((p, i): [Point, Point] => {
    const [a, b] = [way(Math.max(i - 1, 0)), way(Math.min(i, line.length - 2))];
    const k = half / (1 + a[0] * b[0] + a[1] * b[1]);
    const [x, z] = [-(a[1] + b[1]) * k, (a[0] + b[0]) * k];
    return [
      [p[0] + x, p[1] + z],
      [p[0] - x, p[1] - z],
    ];
  });
  return sides.slice(1).map((s, i) => [sides[i][1], sides[i][0], s[0], s[1]]);
}

/** What of an outline lies inside of a convex piece. */
function within(ring: Point[], quad: Point[]): Point[] {
  return quad.reduce((rest, a, i) => {
    const b = quad[(i + 1) % quad.length];
    const side = ([x, z]: Point) =>
      (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]);
    return rest.flatMap((p, k): Point[] => {
      const q = rest[(k + 1) % rest.length];
      const [u, v] = [side(p), side(q)];
      const t = u / (u - v);
      const cut: Point = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      if (u <= 0) return v <= 0 ? [p] : [p, cut];
      return v <= 0 ? [cut] : [];
    });
  }, ring);
}

/** The stretches of a line that lie inside of an outline. */
function inside(ring: Point[], a: Point, b: Point): [Point, Point][] {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const cuts = ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length];
    const [ex, ez] = [q[0] - p[0], q[1] - p[1]];
    const turn = dx * ez - dz * ex;
    if (Math.abs(turn) < 1e-9) return [];
    const t = ((p[0] - a[0]) * ez - (p[1] - a[1]) * ex) / turn;
    const s = ((p[0] - a[0]) * dz - (p[1] - a[1]) * dx) / turn;
    return s >= 0 && s < 1 && t > 0 && t < 1 ? [t] : [];
  });
  const at = [0, ...cuts.sort((p, q) => p - q), 1];
  const spot = (t: number): Point => [a[0] + dx * t, a[1] + dz * t];
  const holds = ([x, z]: Point) =>
    ring.reduce((odd, [px, pz], i) => {
      const [qx, qz] = ring[(i + 1) % ring.length];
      const hit =
        pz > z !== qz > z && x < px + ((z - pz) * (qx - px)) / (qz - pz);
      return hit ? !odd : odd;
    }, false);
  return at.slice(1).flatMap((t, i): [Point, Point][] => {
    if (t - at[i] < 1e-3 || !holds(spot((t + at[i]) / 2))) return [];
    return [[spot(at[i]), spot(t)]];
  });
}

/**
 * Walls and ceiling of a way as far as it runs inside of a building with this outline.
 * Where its line ends in there, a shutter closes it.
 */
export function lined(
  m: Model,
  ring: Point[],
  way: Way,
  wall: Finish = LINING,
) {
  const { low = -0.5, high } = way;
  // A little outside of what gets cut out.
  const quads = pieces({ ...way, half: way.half + 0.02 });
  const sheet = (a: Point, b: Point, finish: Finish) =>
    m.sheet(
      1,
      1,
      (u, v) => [
        a[0] + (b[0] - a[0]) * u,
        low + (high + 0.03 - low) * v,
        a[1] + (b[1] - a[1]) * u,
      ],
      finish,
      [Math.hypot(b[0] - a[0], b[1] - a[1]), high - low],
    );
  quads.forEach((quad, i) => {
    const p = within(ring, quad);
    if (p.length > 2) m.plate({ y: high + 0.02, p }, CEILING);
    const [a, b, c, d] = quad;
    for (const [p, q] of inside(ring, c, b)) sheet(p, q, wall);
    for (const [p, q] of inside(ring, a, d)) sheet(p, q, wall);
    if (i === quads.length - 1)
      for (const [p, q] of inside(ring, d, c)) sheet(p, q, SHUTTER);
    if (!i) for (const [p, q] of inside(ring, b, a)) sheet(p, q, SHUTTER);
  });
}

type Plane = [x: number, y: number, z: number, d: number];
type Vec3 = [number, number, number];
/** Does something of a triangle lie inside of a room? */
function reaches(corners: Vec3[], planes: Plane[]) {
  let rest = corners;
  for (const [x, y, z, d] of planes) {
    const off = rest.map((p) => p[0] * x + p[1] * y + p[2] * z - d + 1e-3);
    rest = rest.flatMap((p, i): Vec3[] => {
      const n = (i + 1) % rest.length;
      const [u, v] = [off[i], off[n]];
      const f = u / (u - v);
      const cut = p.map((c, e) => c + (rest[n][e] - c) * f) as Vec3;
      if (u < 0) return v < 0 ? [p] : [p, cut];
      return v < 0 ? [cut] : [];
    });
    if (rest.length < 3) return false;
  }
  return true;
}
/** A corner by its shares of the three corners of its triangle. */
type Share = [number, number, number];

/** The convex outline round some points, anticlockwise with x to the right, z up. */
function hull(points: Point[]): Point[] {
  const all = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Point[]) => {
    const line: Point[] = [];
    for (const p of list) {
      for (; line.length > 1; line.pop()) {
        const [a, b] = line.slice(-2);
        const turn =
          (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
        if (turn > 1e-6) break;
      }
      line.push(p);
    }
    return line.slice(0, -1);
  };
  return [...half(all), ...half(all.reverse())];
}

/** How narrow and how long such an outline is. */
function girth(ring: Point[]): [number, number] {
  let [narrow, wide] = [Number.POSITIVE_INFINITY, 0];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-3) return;
    const far = ring.map(
      (p) =>
        ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / l,
    );
    narrow = Math.min(narrow, Math.max(...far));
    for (const p of ring)
      wide = Math.max(wide, Math.hypot(p[0] - a[0], p[1] - a[1]));
  });
  return [narrow, wide];
}

/** Columns and piers near a lane are no wider and no longer than this. */
const PIER = [0.2, 2.6, 11];
/** What would be left of a column above a lane goes too if it is no longer than this. */
const STUB = 1.6;

/**
 * The columns and piers of a mesh near some lanes: for each of their triangles the
 * number of the pier it belongs to.
 */
function piers(p: Float32Array, corners: number[], boxes: number[][]) {
  const reach = PIER[2];
  const root = new Map<number, number>();
  const find = (k: number): number => {
    let r = k;
    for (let n = root.get(r); n !== undefined && n !== r; n = root.get(r))
      r = n;
    root.set(k, r);
    return r;
  };
  /** One number for a corner, exact to a centimetre within 1.3 km. */
  const key = (i: number) => {
    const [x, y, z] = [0, 1, 2].map((e) => Math.round(p[i * 3 + e] * 100));
    return ((x + 2 ** 17) * 2 ** 18 + z + 2 ** 17) * 2 ** 16 + y + 2 ** 12;
  };
  const mine: [t: number, key: number][] = [];
  for (let t = 0; t < corners.length; t += 3) {
    const tri = [corners[t], corners[t + 1], corners[t + 2]];
    const [xs, ys, zs] = [0, 1, 2].map((e) => tri.map((i) => p[i * 3 + e]));
    const low = Math.min(...ys);
    const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
    const [z0, z1] = [Math.min(...zs), Math.max(...zs)];
    if (Math.max(x1 - x0, z1 - z0) > reach) continue;
    if (
      !boxes.some(
        (b) =>
          low < b[4] + STUB &&
          x1 > b[0] - reach &&
          x0 < b[3] + reach &&
          z1 > b[2] - reach &&
          z0 < b[5] + reach,
      )
    )
      continue;
    const [a, b, c] = tri.map((i) => find(key(i)));
    root.set(b, a);
    root.set(find(c), find(a));
    mine.push([t, a]);
  }
  const parts = new Map<number, number[]>();
  for (const [t, k] of mine) {
    const r = find(k);
    const list = parts.get(r);
    if (list) list.push(t);
    else parts.set(r, [t]);
  }
  return [...parts.values()].flatMap((list) => {
    const all = list.flatMap((t) => [0, 1, 2].map((e) => corners[t + e] * 3));
    const ys = all.map((i) => p[i + 1]);
    const [y0, top] = [Math.min(...ys), Math.max(...ys)];
    if (list.length < 6 || top - y0 < 2) return [];
    const [narrow, wide] = girth(hull(all.map((i): Point => [p[i], p[i + 2]])));
    if (narrow < PIER[0] || narrow > PIER[1] || wide > PIER[2]) return [];
    return [{ list, top, wide }];
  });
}

/**
 * Cuts ways out of a finished model; what they cross ends at their edges. With
 * `whole` no column is cut lengthwise: one in the way goes altogether, and a pier of
 * the house above ends over the lane with a face below.
 */
export function cutOut<T extends THREE.Object3D>(
  group: T,
  ways: Way[],
  { whole: tidy = false } = {},
): T {
  const rooms = ways.flatMap((way) =>
    pieces(way).map((quad) => {
      const planes = quad.map((a, i): Plane => {
        const b = quad[(i + 1) % quad.length];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const [x, z] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
        return [x, 0, z, x * a[0] + z * a[1]];
      });
      const low = way.low ?? -20;
      planes.push([0, 1, 0, way.high], [0, -1, 0, -low]);
      const [xs, zs] = [0, 1].map((k) => quad.map((p) => p[k]));
      const box = [
        ...[Math.min(...xs), low, Math.min(...zs)],
        ...[Math.max(...xs), way.high, Math.max(...zs)],
      ];
      return { planes, box };
    }),
  );
  group.updateMatrixWorld(true);
  const home = group.matrixWorld.clone().invert();
  const move = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const [room, bounding] = [new THREE.Box3(), new THREE.Box3()];
  const bounds = (b: number[]) => bounding.setFromArray(b);
  group.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh) return;
    const g: THREE.BufferGeometry = o.geometry;
    const position = g.getAttribute("position");
    if (!position) return;
    // Nothing to do for a mesh that stands apart from all lanes.
    if (!g.boundingBox) g.computeBoundingBox();
    move.multiplyMatrices(home, o.matrixWorld);
    const own = room.copy(g.boundingBox as THREE.Box3).applyMatrix4(move);
    if (!rooms.some(({ box: b }) => own.intersectsBox(bounds(b)))) return;
    const p = new Float32Array(position.count * 3);
    for (let i = 0; i < position.count; i++)
      v.fromBufferAttribute(position, i)
        .applyMatrix4(move)
        .toArray(p, i * 3);
    const count = g.index?.count ?? position.count;
    const corner = (i: number) => g.index?.getX(i) ?? i;
    const kept: number[] = [];
    const near: typeof rooms = [];
    /** New corners: the three old ones and their shares, and whether they face down. */
    const made: [number[], Share, boolean?][] = [];
    /** Triangles of piers in the way: what is above this height stays, if any. */
    const cropped = new Map<number, number>();
    /** Where the piers end, by their heights and triangles. */
    const soles: { list: Set<number>; high: number; from: number[] }[] = [];
    if (tidy) {
      const corners = Array.from({ length: count }, (_, i) => corner(i));
      for (const { list, top, wide } of piers(
        p,
        corners,
        rooms.map(({ box }) => box),
      )) {
        const hit = rooms.filter(({ planes }) =>
          list.some((t) => {
            const tri = [0, 1, 2].map((e) => corners[t + e] * 3);
            return reaches(
              tri.map((i): Vec3 => [p[i], p[i + 1], p[i + 2]]),
              planes,
            );
          }),
        );
        if (!hit.length) continue;
        const high = Math.max(...hit.map(({ box }) => box[4]));
        // Short ones end a little lower than the long ones they may touch.
        const low = wide > PIER[1] ? high : high - 0.02;
        const end = top < high + STUB ? Number.POSITIVE_INFINITY : low;
        for (const t of list) cropped.set(t, end);
        if (end === low)
          soles.push({ list: new Set(list), high: low, from: [] });
      }
    }
    for (let t = 0; t < count; t += 3) {
      const [i, j, k] = [corner(t) * 3, corner(t + 1) * 3, corner(t + 2) * 3];
      // Most triangles lie far from every lane, so they are told apart without a detour.
      near.length = 0;
      for (const room of rooms) {
        const { box } = room;
        let apart = false;
        for (let e = 0; e < 3 && !apart; e++) {
          const [u, v, w] = [p[i + e], p[j + e], p[k + e]];
          apart =
            (u <= box[e] && v <= box[e] && w <= box[e]) ||
            (u >= box[e + 3] && v >= box[e + 3] && w >= box[e + 3]);
        }
        if (!apart) near.push(room);
      }
      const crop = cropped.get(t);
      if (crop !== undefined) {
        if (Math.max(p[i + 1], p[j + 1], p[k + 1]) <= crop) continue;
        near.length = 0;
        if (Math.min(p[i + 1], p[j + 1], p[k + 1]) < crop)
          near.push({ planes: [[0, 1, 0, crop]], box: [] });
      }
      if (!near.length) {
        kept.push(i / 3, j / 3, k / 3);
        continue;
      }
      const tri = [i / 3, j / 3, k / 3];
      const first = made.length;
      let parts: Share[][] = [
        [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
      ];
      let whole = true;
      for (const { planes } of near) {
        parts = parts.flatMap((part) => {
          const outside: Share[][] = [];
          let rest = part;
          for (const [x, y, z, d] of planes) {
            const off = rest.map((s) => {
              const q = [0, 1, 2].map((k) =>
                tri.reduce((sum, i, e) => sum + p[i * 3 + k] * s[e], 0),
              );
              return q[0] * x + q[1] * y + q[2] * z - d;
            });
            const [out, inn]: [Share[], Share[]] = [[], []];
            rest.forEach((s, k) => {
              const n = (k + 1) % rest.length;
              if (off[k] >= -1e-5) out.push(s);
              if (off[k] < 1e-5) inn.push(s);
              if (off[k] * off[n] >= -1e-10) return;
              const f = off[k] / (off[k] - off[n]);
              const cut = s.map((w, e) => w + (rest[n][e] - w) * f) as Share;
              out.push(cut);
              inn.push(cut);
            });
            if (out.length > 2) outside.push(out);
            rest = inn;
            if (rest.length < 3) return [part];
          }
          whole = false;
          return outside;
        });
      }
      if (whole) kept.push(...tri);
      else
        for (const part of parts)
          for (let i = 2; i < part.length; i++)
            for (const s of [part[0], part[i - 1], part[i]]) {
              kept.push(position.count + made.length);
              made.push([tri, s]);
            }
      if (crop !== undefined)
        soles
          .find(({ list }) => list.has(t))
          ?.from.push(
            ...Array.from({ length: made.length - first }, (_, i) => first + i),
          );
    }
    // The lower ends of the piers.
    for (const { from, high } of soles) {
      const spots = new Map<string, number>();
      const edge = from.flatMap((n): Point[] => {
        const [tri, s] = made[n];
        const [x, y, z] = [0, 1, 2].map((e) =>
          tri.reduce((sum, i, k) => sum + p[i * 3 + e] * s[k], 0),
        );
        if (Math.abs(y - high) > 1e-3) return [];
        spots.set(`${x},${z}`, n);
        return [[x, z]];
      });
      const ring = hull(edge).map(([x, z]) => spots.get(`${x},${z}`) ?? 0);
      for (let i = 2; i < ring.length; i++)
        for (const n of [ring[0], ring[i - 1], ring[i]]) {
          kept.push(position.count + made.length);
          made.push([made[n][0], made[n][1], true]);
        }
    }
    if (kept.length === count && !made.length) return;
    const fresh = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(g.attributes)) {
      const { array, itemSize: n, normalized } = a as THREE.BufferAttribute;
      const list = new (array.constructor as Float32ArrayConstructor)(
        array.length + made.length * n,
      );
      list.set(array);
      const round = !(array instanceof Float32Array);
      const one = round ? 2 ** (array.BYTES_PER_ELEMENT * 8 - 1) - 1 : 1;
      made.forEach(([tri, s, down], i) => {
        if (down && name === "normal") {
          list.set([0, -one, 0], array.length + i * n);
          return;
        }
        for (let k = 0; k < n; k++) {
          const w = tri.reduce((sum, c, e) => sum + array[c * n + k] * s[e], 0);
          list[array.length + i * n + k] = round ? Math.round(w) : w;
        }
      });
      fresh.setAttribute(name, new THREE.BufferAttribute(list, n, normalized));
    }
    fresh.setIndex(new THREE.BufferAttribute(new Uint32Array(kept), 1));
    g.dispose();
    o.geometry = fresh;
  });
  return group;
}
