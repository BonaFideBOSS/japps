// Water and paving of the square in Dubai Digital Park.
// The dark still pools (SILICON-004, -006) mirror the blocks round them: each is known to the water as a plain box, and
// the shader follows the reflected ray to the nearest of them.
import * as THREE from "three";
import { patch } from "../shaders";
import type { Vec } from "./coat";
import type { Point } from "./kit";

export interface Mirrored {
  /** Front from left to right as seen from outside, and what lies behind it. */
  a: Point;
  b: Point;
  deep: number;
  foot: number;
  top: number;
  /** Plaster with slits, panes of glass, or glass in a white frame. */
  look: 0 | 1 | 2;
}

const MOST = 20;

export function stillPools(
  pools: { ring: Point[]; level: number }[],
  blocks: Mirrored[],
  [dx, dy, dz]: Vec,
) {
  const position: number[] = [];
  const index: number[] = [];
  for (const { ring, level } of pools) {
    const from = position.length / 3;
    for (const [x, z] of ring) position.push(x + dx, level + dy, z + dz);
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(
      ring.map(([x, z]) => new THREE.Vector2(x, z)),
      [],
    )) {
      const [p, q, r] = [ring[a], ring[b], ring[c]];
      const up =
        (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) < 0;
      index.push(from + a, from + (up ? b : c), from + (up ? c : b));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      position.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  g.setIndex(index);

  // Middle and direction of the front; half sizes, top and look; foot. They
  // never change, so they are constants of the shader and travel with it.
  const vec4 = (...v: number[]) => `vec4(${v.map((n) => n.toFixed(4))})`;
  const where: string[] = [];
  const size: string[] = [];
  const foot: string[] = [];
  for (const q of blocks.slice(0, MOST)) {
    const l = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) || 1;
    const u = [(q.b[0] - q.a[0]) / l, (q.b[1] - q.a[1]) / l];
    where.push(
      vec4(
        (q.a[0] + q.b[0]) / 2 + (u[1] * q.deep) / 2 + dx,
        (q.a[1] + q.b[1]) / 2 - (u[0] * q.deep) / 2 + dz,
        u[0],
        u[1],
      ),
    );
    size.push(vec4(l / 2, q.deep / 2, q.top + dy, q.look));
    foot.push((q.foot + dy).toFixed(4));
  }
  const count = where.length;
  return new THREE.Mesh(
    g,
    patch(
      new THREE.MeshStandardMaterial({ color: "#0b1719", envMapIntensity: 0 }),
      "dubai-pool",
      {
        vertexHead: "varying vec3 vSpot; varying vec3 vWorldP;",
        vertexMain:
          "vSpot = position; vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;",
        fragmentHead: /* glsl */ `
varying vec3 vSpot; varying vec3 vWorldP;
const vec4 WHERE[${count}] = vec4[${count}](${where});
const vec4 SIZE[${count}] = vec4[${count}](${size});
const float FOOT[${count}] = float[${count}](${foot});`,
        color: /* glsl */ `
vec3 V = normalize(vWorldP - cameraPosition);
vec2 wave = noise4(vSpot.xz * 3.1 + uTime * .35).rg + noise4(vSpot.zx * 7.3 - uTime * .5).gb - 1.;
vec3 N = normalize(vec3(wave.x * .006, 1., wave.y * .006)), R = reflect(V, N);
R.y = max(R.y, .004);
// The sky as deep as it looks in dark water, never the pale horizon.
vec3 seen = skyColor(normalize(vec3(R.x, R.y * 1.4 + .16, R.z))) * vec3(.5, .66, .7);
float near = 1e5;
for (int i = 0; i < ${count}; i++) {
  vec4 w = WHERE[i], s = SIZE[i];
  vec2 q = vSpot.xz - w.xy, o = vec2(dot(q, w.zw), dot(q, vec2(-w.w, w.z)));
  vec2 d = vec2(dot(R.xz, w.zw), dot(R.xz, vec2(-w.w, w.z)));
  d = mix(vec2(1e-5), d, step(1e-5, abs(d)));
  vec2 lo = (-sign(d) * s.xy - o) / d, hi = (sign(d) * s.xy - o) / d;
  float t = max(lo.x, lo.y), h = vSpot.y + t * R.y;
  if (t < 0. || t > min(hi.x, hi.y) || t > near || h > s.z) continue;
  near = t;
  vec2 at = o + d * t;
  bool side = lo.x > lo.y;
  float along = side ? at.y : at.x, half_ = side ? s.y : s.x, up = h - FOOT[i];
  vec2 n = side ? w.zw * -sign(d.x) : vec2(-w.w, w.z) * -sign(d.y);
  float sun = max(dot(vec3(n.x, 0., n.y), uSun), 0.);
  vec3 wall = vec3(.6, .56, .48) * ((.3 + .9 * sun) * uDay + .03 * uNight);
  vec2 cell = floor(vec2(along / 1.5, up / 1.98));
  float h1 = hash12(cell + float(i) * 7.);
  vec3 glass = mix(vec3(.018, .045, .044), vec3(.07, .11, .105), step(.76, h1)) * (.6 + .5 * sun) * uDay + vec3(.022, .042, .05) * uDay;
  glass *= 1. - .5 * max(step(fract(along / 1.5), .05), step(fract(up / 1.98), .04));
  glass += vec3(1., .74, .42) * step(.86, h1) * .7 * uNight;
  if (s.w < .5) {
    float row = floor(up / 4.3), col = fract(along / 3.3 + mod(row, 2.) * .32);
    float slit = step(.3, col) * step(col, .59) * step(.2, fract(up / 4.3)) * step(fract(up / 4.3), .84);
    seen = mix(wall, vec3(.03, .06, .065) * uDay + vec3(.5, .4, .25) * uNight * step(.7, hash12(vec2(row, floor(along / 3.3)))), slit);
  } else {
    float rim = s.w > 1.5 ? max(step(half_ - 1.5, abs(along)), step(s.z - 1.5, h)) : 0.;
    seen = mix(glass, wall, rim);
  }
}
float fresnel = .05 + .95 * pow(1. - max(dot(-V, N), 0.), 4.);
gGlow += seen * fresnel * vec3(.66, .76, .78);
// Every reflection is worked out above; the lights add no haze of their own.
gRough = 1.;`,
      },
    ),
  );
}

/** Matt slabs in half bond, ground of the whole park; no glare against the sun. */
export function slabs(ground: THREE.BufferGeometry, hex: string) {
  return new THREE.Mesh(
    ground,
    patch(
      new THREE.MeshStandardMaterial({ color: hex, envMapIntensity: 0 }),
      "dubai-slabs",
      {
        vertexHead: "varying vec2 vSlab;",
        vertexMain: "vSlab = position.xz;",
        fragmentHead: "varying vec2 vSlab;",
        color: /* glsl */ `
vec2 size = vec2(1.2, .6), q = vSlab / size;
q.x += .5 * step(.5, fract(q.y * .5));
vec2 aa = fwidth(vSlab) / size;
float near = 1. - smoothstep(.1, .5, max(aa.x, aa.y));
float joint = max(stripe(q.x, .02, aa.x), stripe(q.y, .035, aa.y));
vec4 broad = noise4(vSlab * .13);
vec3 c = diffuseColor.rgb * (.88 + .2 * broad.r) * (1. + (hash12(floor(q)) - .5) * .2 * near) * (1. - .28 * joint);
diffuseColor.rgb = c * (.95 + .1 * noise4(vSlab * 6.).r);
gGlow += c * uNight * .12 * vec3(1., .85, .65);
gRough = 1.;`,
      },
    ),
  );
}
