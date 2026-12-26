// Builds one mesh from walls, slabs, beams and curved sheets of many finishes.
import * as THREE from "three";
import type { Point } from "./kit";
import type { Finish } from "./skin";

type Height = number | ((x: number, z: number) => number);
const level = (y: Height, [x, z]: Point) =>
  typeof y === "number" ? y : y(x, z);

const area = (ring: Point[]) => {
  let sum = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    sum += x * v - u * z;
  });
  return sum / 2;
};

export class Solid {
  private position: number[] = [];
  private normal: number[] = [];
  private face: number[] = [];
  private one: number[] = [];
  private two: number[] = [];
  private index: number[] = [];
  private paint: number[] = [];
  private size = [0, 0];
  /** Applied to everything added while set. */
  place = new THREE.Matrix4();

  finish({ kind, a, b = a, w = 0, h = 0, fw = 0, fh = 0 }: Finish) {
    const rgb = (hex: string) =>
      [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
    const share = (v: number) => Math.min(Math.max(Math.round(v * 15), 0), 15);
    this.paint = [...rgb(a), kind, ...rgb(b), share(fw) * 16 + share(fh)];
    this.size = [w, h];
    return this;
  }

  private vertex(p: THREE.Vector3, n: THREE.Vector3, u: number, v: number) {
    const at = p.clone().applyMatrix4(this.place);
    const to = n.clone().transformDirection(this.place);
    this.position.push(at.x, at.y, at.z);
    this.normal.push(to.x * 127, to.y * 127, to.z * 127);
    this.face.push(u, v, this.size[0], this.size[1]);
    this.one.push(...this.paint.slice(0, 4));
    this.two.push(...this.paint.slice(4));
    return this.position.length / 3 - 1;
  }

  /** Flat polygon, counter-clockwise seen from its front. */
  polygon(points: THREE.Vector3[], uv?: [number, number][]) {
    const n = new THREE.Vector3()
      .subVectors(points[1], points[0])
      .cross(new THREE.Vector3().subVectors(points[2], points[0]))
      .normalize();
    const flat = Math.abs(n.y) > 0.7;
    const along = flat
      ? new THREE.Vector3(1, 0, 0)
      : new THREE.Vector3(n.z, 0, -n.x).normalize();
    const first = this.position.length / 3;
    points.forEach((p, i) => {
      const [u, v] = uv?.[i] ?? [p.dot(along), flat ? p.z : p.y];
      this.vertex(p, n, u, v);
    });
    for (let i = 2; i < points.length; i++)
      this.index.push(first, first + i - 1, first + i);
    return this;
  }

  /** Upright walls around a ring; corners flatter than `smooth` look round. */
  wall(ring: Point[], from: Height, to: Height, smooth = 0.9, top?: Point[]) {
    const out = area(ring) < 0;
    const loop = out ? ring : [...ring].reverse();
    return this.run(
      loop,
      from,
      to,
      smooth,
      top && !out ? [...top].reverse() : top,
      true,
    );
  }

  /** Wall along an open path with its front on the right-hand side. */
  strip(path: Point[], from: Height, to: Height, smooth = 0.9) {
    return this.run(path, from, to, smooth, undefined, false);
  }

  private run(
    loop: Point[],
    from: Height,
    to: Height,
    smooth: number,
    cap: Point[] | undefined,
    closed: boolean,
  ) {
    const n = loop.length;
    const normal = (i: number) => {
      const [a, b] = [loop[(i + n) % n], loop[(i + 1) % n]];
      return new THREE.Vector3(a[1] - b[1], 0, b[0] - a[0]).normalize();
    };
    let u = 0;
    const count = closed ? n : n - 1;
    for (let i = 0; i < count; i++) {
      const [a, b] = [loop[i], loop[(i + 1) % n]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 1e-3) continue;
      const m = normal(i);
      const blend = (k: number) => {
        if (!closed && (k < 0 || k >= count)) return m;
        const other = normal(k);
        return m.dot(other) > smooth ? m.clone().add(other).normalize() : m;
      };
      const [na, nb] = [blend(i - 1), blend(i + 1)];
      const [c, d] = cap ? [cap[(i + 1) % n], cap[i]] : [b, a];
      const p = this.vertex(
        new THREE.Vector3(a[0], level(from, a), a[1]),
        na,
        u,
        level(from, a),
      );
      this.vertex(
        new THREE.Vector3(b[0], level(from, b), b[1]),
        nb,
        u + l,
        level(from, b),
      );
      this.vertex(
        new THREE.Vector3(c[0], level(to, c), c[1]),
        nb,
        u + l,
        level(to, c),
      );
      this.vertex(
        new THREE.Vector3(d[0], level(to, d), d[1]),
        na,
        u,
        level(to, d),
      );
      this.index.push(p, p + 1, p + 2, p, p + 2, p + 3);
      u += l;
    }
    return this;
  }

  /** Close a ring from above, or from below with `down`. */
  cap(ring: Point[], y: Height, down = false, holes: Point[][] = []) {
    const v2 = (r: Point[]) => r.map(([x, z]) => new THREE.Vector2(x, z));
    const all = [ring, ...holes].flat();
    const tri = THREE.ShapeUtils.triangulateShape(v2(ring), holes.map(v2));
    const p3 = all.map((q) => new THREE.Vector3(q[0], level(y, q), q[1]));
    const first = this.position.length / 3;
    const n = new THREE.Vector3(0, 1, 0);
    if (tri.length) {
      const [a, b, c] = tri[0].map((k) => p3[k]);
      n.subVectors(b, a)
        .cross(new THREE.Vector3().subVectors(c, a))
        .normalize();
      if (n.y < 0) n.negate();
    }
    if (down) n.negate();
    for (const p of p3) this.vertex(p, n, p.x, p.z);
    for (const [a, b, c] of tri) {
      const up =
        (p3[b].z - p3[a].z) * (p3[c].x - p3[a].x) -
          (p3[b].x - p3[a].x) * (p3[c].z - p3[a].z) >
        0;
      if (up !== down) this.index.push(first + a, first + b, first + c);
      else this.index.push(first + a, first + c, first + b);
    }
    return this;
  }

  /** Flat figure with openings, drawn in its own plane and moved by `at`. */
  figure(
    outline: [number, number][],
    holes: [number, number][][],
    at: (u: number, v: number) => THREE.Vector3,
  ) {
    const v2 = (r: [number, number][]) => r.map((p) => new THREE.Vector2(...p));
    // Triangulation wants the outside one way round and openings the other.
    const turned = (r: [number, number][], ccw: boolean) =>
      THREE.ShapeUtils.isClockWise(v2(r)) === ccw ? [...r].reverse() : r;
    const out = turned(outline, true);
    const inner = holes.map((h) => turned(h, false));
    const all = [out, ...inner].flat();
    const o = at(0, 0);
    const n = at(1, 0).sub(o).cross(at(0, 1).sub(o)).normalize();
    const first = this.position.length / 3;
    for (const [u, v] of all) this.vertex(at(u, v), n, u, v);
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(
      v2(out),
      inner.map(v2),
    ))
      this.index.push(first + a, first + b, first + c);
    return this;
  }

  prism(ring: Point[], from: Height, to: Height, roof?: Finish) {
    this.wall(ring, from, to);
    if (roof) this.finish(roof);
    return this.cap(ring, to);
  }

  /** Box standing on (x, y, z), turned by `angle` about the vertical. */
  box(w: number, h: number, d: number, x = 0, y = 0, z = 0, angle = 0) {
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const ring = (
      [
        [-w / 2, -d / 2],
        [-w / 2, d / 2],
        [w / 2, d / 2],
        [w / 2, -d / 2],
      ] as Point[]
    ).map(([u, v]): Point => [x + u * c - v * s, z + v * c + u * s]);
    return this.wall(ring, y, y + h, 2)
      .cap(ring, y + h)
      .cap(ring, y, true);
  }

  /** Round bar between two points, tapering from r0 to r1. */
  beam(a: THREE.Vector3, b: THREE.Vector3, r0: number, sides = 6, r1 = r0) {
    return this.tube([a, b], (t) => r0 + (r1 - r0) * t, sides);
  }

  /** Round bar along a path. */
  tube(
    path: THREE.Vector3[],
    radius: number | ((t: number) => number),
    sides = 6,
  ) {
    const last = path.length - 1;
    let along = 0;
    const first = this.position.length / 3;
    let side: THREE.Vector3 | null = null;
    path.forEach((p, i) => {
      const dir = path[Math.min(i + 1, last)]
        .clone()
        .sub(path[Math.max(i - 1, 0)])
        .normalize();
      const x: THREE.Vector3 = side ?? new THREE.Vector3(1, 0, 0);
      if (!side && Math.abs(dir.x) > 0.9) x.set(0, 0, 1);
      side = x.clone().addScaledVector(dir, -x.dot(dir)).normalize();
      const up = dir.clone().cross(side);
      const r = typeof radius === "number" ? radius : radius(i / last);
      if (i) along += p.distanceTo(path[i - 1]);
      for (let k = 0; k <= sides; k++) {
        const a = (k / sides) * Math.PI * 2;
        const n = side
          .clone()
          .multiplyScalar(Math.cos(a))
          .addScaledVector(up, Math.sin(a));
        this.vertex(
          p.clone().addScaledVector(n, r),
          n,
          (k / sides) * Math.PI * 2 * r,
          along,
        );
        if (!i || !k) continue;
        const q = first + i * (sides + 1) + k;
        this.index.push(
          q - 1,
          q - sides - 2,
          q,
          q,
          q - sides - 2,
          q - sides - 1,
        );
      }
    });
    return this;
  }

  /** Curved sheet; the normal points along (d/du) x (d/dv). */
  sheet(
    cols: number,
    rows: number,
    at: (u: number, v: number) => THREE.Vector3,
    uv: (u: number, v: number) => [number, number],
    flip = false,
  ) {
    const first = this.position.length / 3;
    const e = 1e-3;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const [u, v] = [i / cols, j / rows];
        const du = at(Math.min(u + e, 1), v).sub(at(Math.max(u - e, 0), v));
        const dv = at(u, Math.min(v + e, 1)).sub(at(u, Math.max(v - e, 0)));
        const n = du.cross(dv).normalize();
        if (flip) n.negate();
        this.vertex(at(u, v), n, ...uv(u, v));
        if (!i || !j) continue;
        const q = first + j * (cols + 1) + i;
        const [a, b, c, d] = [q - cols - 2, q - cols - 1, q, q - 1];
        if (flip) this.index.push(a, c, b, a, d, c);
        else this.index.push(a, b, c, a, c, d);
      }
    return this;
  }

  build(skin: THREE.Material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.position, 3),
    );
    g.setAttribute(
      "normal",
      new THREE.BufferAttribute(new Int8Array(this.normal), 3, true),
    );
    g.setAttribute("aFace", new THREE.Float32BufferAttribute(this.face, 4));
    g.setAttribute(
      "aOne",
      new THREE.BufferAttribute(new Uint8Array(this.one), 4, true),
    );
    g.setAttribute(
      "aTwo",
      new THREE.BufferAttribute(new Uint8Array(this.two), 4, true),
    );
    g.setIndex(this.index);
    return new THREE.Mesh(g, skin);
  }
}

export const circle = (r: number, sides: number, x = 0, z = 0, turn = 0) =>
  Array.from({ length: sides }, (_, i): Point => {
    const a = turn - (i / sides) * Math.PI * 2;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r];
  });

/** Ring moved outwards by `d` metres, mitred. */
export function grow(ring: Point[], d: number): Point[] {
  const s = area(ring) < 0 ? 1 : -1;
  const n = ring.length;
  return ring.map((p, i): Point => {
    const [a, b] = [ring[(i + n - 1) % n], ring[(i + 1) % n]];
    const unit = (u: Point, v: Point) => {
      const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
      return [((u[1] - v[1]) / l) * s, ((v[0] - u[0]) / l) * s];
    };
    const [p0, p1] = [unit(a, p), unit(p, b)];
    const k = d / Math.max(1 + p0[0] * p1[0] + p0[1] * p1[1], 0.35);
    return [p[0] + (p0[0] + p1[0]) * k, p[1] + (p0[1] + p1[1]) * k];
  });
}

/** Rectangle through a four-cornered footprint: size and turn of its sides. */
export function oblong(ring: Point[]) {
  const [a, b, c] = ring;
  return {
    w: Math.hypot(b[0] - a[0], b[1] - a[1]),
    d: Math.hypot(c[0] - b[0], c[1] - b[1]),
    /** Turns local x onto the first side. */
    angle: -Math.atan2(b[1] - a[1], b[0] - a[0]),
  };
}

export const rect = (w: number, d: number, x = 0, z = 0): Point[] => [
  [x - w / 2, z - d / 2],
  [x - w / 2, z + d / 2],
  [x + w / 2, z + d / 2],
  [x + w / 2, z - d / 2],
];

/** Rectangle with cut corners. */
export const chamfer = (w: number, d: number, c: number): Point[] => [
  [-w / 2, -d / 2 + c],
  [-w / 2, d / 2 - c],
  [-w / 2 + c, d / 2],
  [w / 2 - c, d / 2],
  [w / 2, d / 2 - c],
  [w / 2, -d / 2 + c],
  [w / 2 - c, -d / 2],
  [-w / 2 + c, -d / 2],
];
