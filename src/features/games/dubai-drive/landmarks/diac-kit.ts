// Parts used all over the park in Dubai International Academic City: mesh
// fences, floodlights, hoops, nets and the shelters with tiers of seats.
import * as THREE from "three";
import { fading } from "../layers";
import { patch } from "../shaders";
import {
  type Finish,
  fabric,
  lamp,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

export const BLUE = metal("#2766ab", 0.1);
export const DARK = metal("#43464a");
export const CONCRETE = paint("#aaa599", 0.12);
export const WHITE = paint("#d6d4ce", 0.12);
const HEAD = lamp("#f4f1e6", 0.9);

let wire: THREE.MeshStandardMaterial | null = null;
/** Chain link in two colours: blue wire (0) and white netting (1). */
function wires() {
  wire ??= patch(
    new THREE.MeshStandardMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    "dubai-wire",
    {
      vertexHead:
        "attribute vec3 aMesh; varying vec3 vMesh; varying vec3 vAtW; varying vec3 vNormalW;",
      vertexMain:
        "vMesh = aMesh; vNormalW = mat3(modelMatrix) * objectNormal; vAtW = (modelMatrix * vec4(transformed, 1.)).xyz;",
      fragmentHead:
        "varying vec3 vMesh; varying vec3 vAtW; varying vec3 vNormalW;",
      color: /* glsl */ `
float net = step(.5, vMesh.z), size = mix(.075, .13, net), duty = mix(.12, .1, net);
vec2 q = mix(vec2(vMesh.x + vMesh.y, vMesh.x - vMesh.y) * .707, vMesh.xy, net) / size;
vec2 aa = fwidth(q);
float a = max(stripe(q.x, duty, aa.x), stripe(q.y, duty, aa.y));
// Seen at a slant, wires close up.
float slant = abs(dot(normalize(vAtW - cameraPosition), normalize(vNormalW)));
a = 1. - pow(1. - min(a, .96), clamp(.75 / max(slant, .05), .75, 3.));
diffuseColor = vec4(mix(vec3(.03, .15, .42), vec3(.78), net), a);
gRough = .6;`,
    },
  );
  return wire;
}

/** Upright netting; posts and rails go to the model. */
export class Netting {
  private position: number[] = [];
  private normal: number[] = [];
  private mesh: number[] = [];
  private index: number[] = [];
  /** Where the points of a place that is turned end up on the site. */
  put = (p: Point): Point => p;

  /** A sheet between two points on the ground, from y0 to y1. */
  sheet(from: Point, to: Point, y0: number, y1: number, kind = 0, lean = 0) {
    const [a, b] = [this.put(from), this.put(to)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    const base = this.position.length / 3;
    for (const [p, u] of [
      [a, 0],
      [b, l],
    ] as [Point, number][])
      for (const y of [y0, y1]) {
        const out = y === y1 ? lean : 0;
        this.position.push(p[0] + n[0] * out, y, p[1] + n[1] * out);
        this.normal.push(n[0], 0, n[1]);
        this.mesh.push(u, y, kind);
      }
    this.index.push(base, base + 2, base + 3, base, base + 3, base + 1);
  }

  build() {
    const g = new THREE.BufferGeometry();
    const put = (name: string, v: number[]) =>
      g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(v), 3));
    put("position", this.position);
    put("normal", this.normal);
    put("aMesh", this.mesh);
    g.setIndex(this.index);
    const mesh = new THREE.Mesh(g, wires());
    mesh.userData.ghost = true;
    return fading(mesh, 900);
  }
}

/** `Model.at` for a place that has netting as well. */
export function place(
  m: Model,
  net: Netting,
  [x, y, z]: Vec,
  turn: number,
  build: () => void,
) {
  const outer = net.put;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  net.put = ([u, v]) => outer([x + u * c + v * s, z - u * s + v * c]);
  m.at(x, y, z, turn, build);
  net.put = outer;
}

const span = (a: Point, b: Point) => ({
  length: Math.hypot(b[0] - a[0], b[1] - a[1]),
  turn: Math.atan2(a[1] - b[1], b[0] - a[0]),
});

/** Blue posts, three rails and chain link along corner points. */
export function fence(m: Model, net: Netting, path: Point[], high = 4.5) {
  path.slice(1).forEach((b, i) => {
    const a = path[i];
    const { length, turn } = span(a, b);
    const [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    net.sheet(a, b, 0.05, high);
    for (const y of [0.12, high / 2, high])
      m.box([x, y - 0.03, z], [length, 0.06, 0.06], BLUE, turn);
    const n = Math.max(Math.round(length / 3), 1);
    for (let k = i ? 1 : 0; k <= n; k++) {
      const t = k / n;
      m.box(
        [a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t],
        [0.09, high, 0.09],
        BLUE,
        turn,
      );
    }
  });
}

/** A floodlight on a blue pole, its two heads turned the way of `turn`. */
export function floodlight(
  m: Model,
  x: number,
  z: number,
  turn = 0,
  high = 7.8,
) {
  m.at(x, 0, z, turn, () => {
    m.box([0, 0, 0], [0.16, high, 0.16], BLUE);
    m.box([0, high - 0.1, 0], [1.5, 0.08, 0.08], BLUE);
    for (const s of [-1, 1]) {
      m.box([s * 0.55, high, 0.15], [0.5, 0.1, 0.75], DARK);
      m.box([s * 0.55, high - 0.03, 0.15], [0.42, 0.03, 0.65], HEAD);
    }
  });
}

/** Movable basketball hoop; the ring hangs at (0, 3.05, 0), play goes to +z. */
export function hoop(m: Model, x: number, z: number, turn: number) {
  const orange = metal("#d8502c", 0.1);
  m.at(x, 0, z, turn, () => {
    m.box([0, 0.1, -2.75], [1.15, 0.85, 1.9], BLUE);
    m.bar(
      [
        [0, 0.6, -2.7],
        [0, 2.5, -1.7],
        [0, 3.2, -0.5],
      ],
      0.09,
      WHITE,
      5,
    );
    m.box([0, 2.85, -0.42], [1.8, 1.05, 0.05], paint("#dfe5e8", 0.2));
    m.box([0, 3, -0.385], [0.6, 0.45, 0.02], orange);
    m.box([0, 3.04, -0.385], [0.5, 0.36, 0.03], paint("#dfe5e8", 0.2));
    ring(m, [0, 3.05, 0], 0.23, 0.02, orange);
  });
}

export function ring(
  m: Model,
  [x, y, z]: Vec,
  r: number,
  thick: number,
  finish: Finish,
  sides = 12,
) {
  m.add(
    new THREE.TorusGeometry(r, thick, 4, sides)
      .rotateX(Math.PI / 2)
      .translate(x, y, z),
    finish,
  );
}

/** Bent pipe through points without the caps and joints of `Model.bar`. */
export function pipe(
  m: Model,
  path: Vec[],
  r: number,
  finish: Finish,
  closed = false,
  sides = 5,
) {
  const n = path.length;
  const at = (i: number) =>
    closed ? path[(i + n) % n] : path[Math.min(Math.max(i, 0), n - 1)];
  const steps = closed ? n : n - 1;
  m.sheet(
    sides,
    steps,
    (u, v) => {
      const i = Math.round(v * steps);
      const [a, p, b] = [at(i - 1), at(i), at(i + 1)];
      const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(dx, dy, dz) || 1;
      const flat = Math.hypot(dx, dz) || 1e-6;
      // Sideways and upwards as seen along the pipe.
      const side = [-dz / flat, 0, dx / flat];
      const up = [(-dx * dy) / flat / l, flat / l, (-dz * dy) / flat / l];
      const t = u * Math.PI * 2;
      const [c, s] = [Math.cos(t) * r, Math.sin(t) * r];
      return [
        p[0] + side[0] * c + up[0] * s,
        p[1] + up[1] * s,
        p[2] + side[2] * c + up[2] * s,
      ];
    },
    finish,
  );
}

/** White football goal; `s` is 1 where the pitch lies towards +z. */
export function goal(m: Model, net: Netting, x: number, z: number, s: number) {
  const [w, h, d] = [3, 2, 1];
  const p = (u: number, y: number, v: number): Vec => [x + u, y, z + v * s];
  for (const u of [-w / 2, w / 2]) {
    m.bar([p(u, 0, 0), p(u, h, 0)], 0.06, WHITE, 6);
    m.bar(
      [p(u, h, 0), p(u, h, -0.35), p(u, 0.05, -d), p(u, 0.05, 0)],
      0.025,
      WHITE,
      4,
    );
    net.sheet([x + u, z], [x + u, z - s * d * 0.7], 0.05, h, 1);
  }
  m.bar([p(-w / 2, h, 0), p(w / 2, h, 0)], 0.06, WHITE, 6);
  const back = z - s * d;
  net.sheet([x - w / 2, back], [x + w / 2, back], 0.05, h, 1, s * 0.65);
}

export interface Stand {
  length: number;
  depth: number;
  high?: number;
  /** Fabric panels from left to right, seen from below and above. */
  roof: string[];
  /** Concrete tiers: [front edge, depth, height, share of the length]. */
  tiers?: number[][];
}

/** Dark steel shelter with a fabric roof over concrete tiers, open to +z. */
export function stand(m: Model, s: Stand) {
  const { length: l, depth: d, high = 3.4, roof, tiers = [] } = s;
  for (const x of [-l / 2 + 0.1, l / 2 - 0.1])
    for (const z of [-d / 2 + 0.1, d / 2 - 0.1])
      m.box([x, 0, z], [0.2, high, 0.2], DARK);
  const inner = Math.round(l / 9);
  for (let i = 1; i < inner; i++)
    m.box(
      [-l / 2 + (l * i) / inner, 0, -d / 2 + 0.1],
      [0.16, high, 0.16],
      DARK,
    );
  for (const z of [-d / 2, d / 2])
    m.box([0, high - 0.05, z], [l + 0.2, 0.3, 0.18], DARK);
  for (const x of [-l / 2, l / 2])
    m.box([x, high - 0.05, 0], [0.18, 0.3, d], DARK);
  const w = l / roof.length;
  roof.forEach((hex, i) => {
    const x0 = -l / 2 + i * w;
    // Slanting seams, as the patchwork has.
    const slant = roof.length > 3 ? w * 0.35 : 0;
    const edge = (k: number, v: number) =>
      k === 0 || k === roof.length ? 0 : (v - 0.5) * slant * (k % 2 ? 1 : -1);
    m.sheet(
      1,
      2,
      (u, v) => [
        x0 + u * w + edge(i + u, v),
        high + 0.12 - Math.sin(v * Math.PI) * 0.16,
        -d / 2 + 0.05 + v * (d - 0.1),
      ],
      fabric(hex, 0.25),
    );
  });
  for (const [front, deep, h, share] of tiers)
    m.box([0, 0, front - deep / 2], [l * share, h, deep], CONCRETE);
}
