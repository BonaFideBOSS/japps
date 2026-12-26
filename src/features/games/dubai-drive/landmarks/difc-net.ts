// Curtain walls that need more than the shared coat: the net of triangles round
// the Park Towers, whose panes are flat and catch the city each at its own
// angle, the pale squares of Central Park Towers and the plain mirror of ICD.
import * as THREE from "three";
import { mirror } from "../facade";
import { patch } from "../shaders";
import type { Vec } from "./coat";
import type { Point } from "./kit";

const NET = "varying vec3 vNet; varying vec3 vWorldP; varying vec3 vNormalW;";
let shared: THREE.MeshStandardMaterial | null = null;

/**
 * Third number of `aNet`: 0 triangles, 1 pale squares, 2 plain panes, 3 the
 * long stone slabs of Gate Avenue, light greys with charcoal between them.
 */
function glass() {
  shared ??= patch(
    new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }),
    "dubai-net",
    {
      vertexHead: `attribute vec3 aNet; ${NET}`,
      vertexMain: `vNet = aNet;
vNormalW = mat3(modelMatrix) * objectNormal;
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: `${NET}${mirror}`,
      color: /* glsl */ `
vec3 V = normalize(vWorldP - cameraPosition);
vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1. : -1.);
vec3 T = normalize(vec3(N.z, 0., -N.x) + vec3(1e-5, 0., 0.));
if (dot(dFdx(vWorldP), T) * dFdx(vNet.x) + dot(dFdy(vWorldP), T) * dFdy(vNet.x) < 0.) T = -T;
vec3 F = N, pane, frame;
float bars, h, near, pale = 0.;
if (vNet.z < .5) {
  vec3 q = vec3(vNet.x + vNet.y * .5, vNet.x - vNet.y * .5, vNet.y);
  vec3 fw = max(fwidth(q) * .75, vec3(1e-4)), cell = floor(q), f = q - cell;
  near = 1. - smoothstep(.25, .9, max(fw.x, max(fw.y, fw.z)));
  // Which triangle of the cell this is, and where its middle lies.
  float up = step(f.y, f.x), off = (f.x + f.y - 1.) * .5, row = f.z - mix(.667, .333, up);
  h = hash12(cell.xy + up * 17.);
  F = normalize(N + (-T * off * .17 + vec3(0., row * .05, 0.) + (T * (h - .5) + vec3(0., fract(h * 7.) - .5, 0.)) * .02) * near);
  bars = max(max(stripe(q.x + .025, .05, fw.x), stripe(q.y + .025, .05, fw.y)), stripe(q.z + .015, .03, fw.z) * .7);
  pane = vec3(.010, .034, .085); frame = vec3(.4, .42, .43);
} else {
  vec2 fw = max(fwidth(vNet.xy) * .75, vec2(1e-4)), cell = floor(vNet.xy);
  near = 1. - smoothstep(.2, .8, max(fw.x, fw.y));
  h = hash12(cell + 5.);
  bars = max(stripe(vNet.x + .02, .04, fw.x) * .7, stripe(vNet.y + .025, .05, fw.y));
  F = normalize(N + (T * (h - .5) + vec3(0., fract(h * 7.) - .5, 0.)) * .012 * near);
  pane = vec3(.03, .075, .12); frame = vec3(.05, .075, .1);
  if (vNet.z < 1.5) pale = stripe(vNet.x * .5 - .08, .34, fw.x * .5) * stripe(vNet.y - .3, .5, fw.y);
}
float fr = mix(.17, .4, step(.5, vNet.z)) + .6 * pow(1. + clamp(dot(V, F), -1., 0.), 5.);
vec3 R = reflect(V, F);
vec3 tone = mix(vec3(.55, .76, 1.), vec3(.8, .93, 1.), step(.5, vNet.z));
gGlow += (1. - bars) * (1. - pale * .8) * fr * tone * cityMirror(R, vWorldP);
gGlow += (1. - bars) * (1. - pale) * uSunColor * pow(max(dot(R, uSun), 0.), 700.) * 8. * GLINT;
// Rooms behind the glass are a few panes wide and one storey high.
vec2 room = floor(vec2(vNet.x / mix(1.6, 2., step(.5, vNet.z)), vNet.y));
float lit = step(.78, hash12(room + 4.));
gGlow += (1. - bars) * early(mix(vec3(1., .72, .42), vec3(.85, .92, 1.), step(.5, hash12(room + 9.)))) * mix(.06 * EARLY, awake(lit, hash12(room + 31.)), near * .7 + .3) * uNight * .8;
gRough = mix(.3, .6, max(bars, pale));
diffuseColor.rgb = mix(mix(pane * (.6 + .7 * h), vec3(.44, .5, .52), pale), frame, bars);
if (vNet.z > 2.5) {
  // Rows 45 cm wide, every one of them shifted by its own share of a slab.
  float line = floor(vNet.y / .45), x = vNet.x / 1.9 + hash12(vec2(line, 3.)) * 7.;
  vec2 aa = max(fwidth(vec2(vNet.x / 1.9, vNet.y / .45)) * .75, vec2(1e-4)), slab_ = vec2(floor(x), line);
  float close = 1. - smoothstep(.2, .8, aa.y), g = hash12(slab_ + 11.), k = hash12(slab_ * 1.3 + 2.);
  vec3 stone_ = g < .15 ? vec3(.03, .032, .037) : mix(vec3(.15, .15, .147), vec3(.25, .247, .238), k);
  stone_ *= 1. - .3 * max(stripe(x, .012, aa.x), stripe(vNet.y / .45, .04, aa.y));
  diffuseColor.rgb = mix(vec3(.175, .175, .172), stone_, close) * (.86 + .28 * noise4(vNet.xy * .13).r);
  gRough = .55;
  gGlow = diffuseColor.rgb * uNight * vec3(1., .88, .72) * (.2 + .5 * noise4(vNet.xy * .021).g);
}`,
    },
  );
  return shared;
}
export type Kind = "net" | "squares" | "panes" | "slabs";
const KINDS: Kind[] = ["net", "squares", "panes", "slabs"];

/** Collects such glass; one mesh for everything of a group of towers. */
export class Glazing {
  private position: number[] = [];
  private at: number[] = [];
  private index: number[] = [];

  /**
   * A curved sheet. `at` maps the unit square to space, `cells` panes stand
   * side by side and `rows` above each other.
   */
  sheet(
    cols: number,
    steps: number,
    at: (u: number, v: number) => Vec,
    cells: number,
    rows: number,
    kind: Kind = "net",
  ) {
    const first = this.position.length / 3;
    for (let j = 0; j <= steps; j++)
      for (let i = 0; i <= cols; i++) {
        this.position.push(...at(i / cols, j / steps));
        this.at.push(
          (i / cols) * cells,
          (j / steps) * rows,
          KINDS.indexOf(kind),
        );
        if (!i || !j) continue;
        const k = first + j * (cols + 1) + i;
        this.index.push(k - cols - 2, k - cols - 1, k);
        this.index.push(k - cols - 2, k, k - 1);
      }
    return this;
  }

  /** A flat face of any outline; panes are `wide` by `high` metres. */
  face(points: Vec[], wide: number, high: number, kind: Kind) {
    const [a, b] = points;
    const long = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const [cx, cz] = [(b[0] - a[0]) / long, (b[2] - a[2]) / long];
    const n = Math.max(Math.round(long / wide), 1);
    const first = this.position.length / 3;
    for (const [x, y, z] of points) {
      this.position.push(x, y, z);
      this.at.push(
        (((x - a[0]) * cx + (z - a[2]) * cz) / long) * n,
        y / high,
        KINDS.indexOf(kind),
      );
    }
    for (let i = 2; i < points.length; i++)
      this.index.push(first, first + i - 1, first + i);
    return this;
  }

  /** Upright walls round a ring whose top may slope. */
  walls(
    ring: Point[],
    y0: number,
    top: (x: number, z: number) => number,
    wide: number,
    high: number,
    kind: Kind,
  ) {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.05) return;
      this.face(
        [
          [a[0], y0, a[1]],
          [b[0], y0, b[1]],
          [b[0], top(...b), b[1]],
          [a[0], top(...a), a[1]],
        ],
        wide,
        high,
        kind,
      );
    });
    return this;
  }

  /** Ground of the long slabs; they lie across the way `turn` points. */
  paving(ring: Point[], y: number, turn: number) {
    const flat = ring.map(([x, z]) => new THREE.Vector2(x, z));
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const first = this.position.length / 3;
    for (const [x, z] of ring) {
      this.position.push(x, y, z);
      this.at.push(x * c + z * s, z * c - x * s, KINDS.indexOf("slabs"));
    }
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(flat, [])) {
      const up =
        (ring[j][0] - ring[i][0]) * (ring[k][1] - ring[i][1]) <
        (ring[j][1] - ring[i][1]) * (ring[k][0] - ring[i][0]);
      this.index.push(first + i, first + (up ? j : k), first + (up ? k : j));
    }
    return this;
  }

  build(x = 0, z = 0) {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.position, 3),
    );
    g.setAttribute("aNet", new THREE.Float32BufferAttribute(this.at, 3));
    g.setIndex(this.index);
    g.translate(-x, 0, -z);
    g.computeVertexNormals();
    return new THREE.Mesh(g, glass());
  }
}
