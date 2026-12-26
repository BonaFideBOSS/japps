// Shows of light on the Burj Khalifa after dark. Most of the evening floodlights
// on the setbacks light the points of its wings, see khalifa-shaft.ts, and the
// tip stands in full light; for some minutes the whole tower becomes a screen of
// upright lines that shows moving patterns.
import * as THREE from "three";
import { patch } from "../shaders";
import { AXIS } from "./khalifa-plan";
import type { Lobe } from "./khalifa-shaft";

/** Seconds from one show to the next, and how long a picture stays. */
const [ROUND, PICTURE] = [270, 24];

/** Light lies a metre before the glass of every bay. */
export function burjLight(lobes: Lobe[]) {
  const position: number[] = [];
  const spot: number[] = [];
  const index: number[] = [];
  for (const { glass, y } of lobes) {
    const [low, top] = [Math.max(y[0], y[1] - 420), y[1]];
    let u = 0;
    glass.line(1).forEach(([x, z], i, line) => {
      if (!i) return;
      const [p, q] = line[i - 1];
      const l = Math.hypot(x - p, z - q);
      const k = position.length / 3;
      for (const [a, b, h] of [
        [p, q, low],
        [x, z, low],
        [x, z, top],
        [p, q, top],
      ])
        position.push(a - AXIS[0], h, b - AXIS[1]);
      spot.push(u, top, u + l, top, u + l, top, u, top);
      index.push(k, k + 1, k + 2, k, k + 2, k + 3);
      u += l;
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("aSpot", new THREE.Float32BufferAttribute(spot, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    roughness: 1,
    side: THREE.DoubleSide,
  });
  patch(material, "burj-light", {
    vertexHead:
      "uniform float uNight; attribute vec2 aSpot; varying vec2 vSpot; varying vec3 vAt;",
    vertexMain: /* glsl */ `
vSpot = aSpot; vAt = position;
// Not there by day.
transformed *= step(.02, uNight);`,
    fragmentHead: /* glsl */ `
varying vec2 vSpot; varying vec3 vAt;
// Colour of one picture of the show at a place of the screen in metres.
vec3 show(float n, vec2 p, float t) {
  float up = p.y / 620.;
  if (n < 1.) {
    // Blue with feathers of magenta and cyan that climb the tower.
    float f = fract(p.y / 74. - t * .16 - abs(p.x) * .012);
    vec3 c = mix(vec3(.02, .1, 1.), vec3(.9, .08, .75), smoothstep(.25, .75, f) * step(f, .92));
    return mix(c, vec3(.1, .85, 1.), smoothstep(.06, .0, abs(f - .12)));
  }
  if (n < 2.) {
    // Turquoise diamonds that open and close.
    vec2 q = abs(fract(vec2(p.x / 46., p.y / 70. - t * .07)) - .5);
    float d = q.x + q.y, ring_ = fract(d * 2.2 - t * .22);
    return mix(vec3(.0, .16, .3), vec3(.12, 1., .88), smoothstep(.35, .6, ring_));
  }
  if (n < 3.) {
    // A lattice of red, white and blue.
    float a = fract((p.x + p.y * .5) / 40. - t * .12), b = fract((p.x - p.y * .5) / 40. + t * .12);
    vec3 c = mix(vec3(.04, .1, .9), vec3(1., .05, .08), step(.5, a));
    return mix(c, vec3(1.), step(.76, b) * .9);
  }
  if (n < 4.) {
    // Green columns with a golden middle.
    float w = .5 + .5 * sin(p.y * .03 - t * 1.3);
    return mix(vec3(.02, .75, .16), vec3(1., .72, .16), smoothstep(16. + 10. * w, 4., abs(p.x)));
  }
  if (n < 5.) {
    // Red with sparks of yellow running upwards.
    float s = fract(sin(floor(p.x / 3.) * 91.7) * 437.5), f = fract(p.y / 180. - t * (.12 + s * .16) + s);
    return mix(vec3(.9, .03, .05), vec3(1., .75, .1), smoothstep(.72, .98, f));
  }
  // White light that breathes from the foot to the tip.
  return vec3(.85, .92, 1.) * (.35 + .65 * smoothstep(.2, .0, abs(fract(up - t * .08) - .5)));
}`,
    color: /* glsl */ `
if (uNight < .02) discard;
float d_ = fwidth(vSpot.x) / 1.6, line_ = stripe(vSpot.x / 1.6, .34, d_);
// In the quiet hours the uppermost hundred metres stand in full light.
float rest = .85 * smoothstep(560., 690., vAt.y);
vec3 light = vec3(.93, .96, 1.) * rest;
float clock = mod(uTime, ${ROUND.toFixed(1)}), playing = smoothstep(20., 24., clock) * smoothstep(${(24 + PICTURE * 6).toFixed(1)}, ${(20 + PICTURE * 6).toFixed(1)}, clock);
if (playing > .0) {
  float at_ = max(clock - 22., 0.) / ${PICTURE.toFixed(1)}, n = floor(at_), turn_ = smoothstep(.93, 1., fract(at_));
  // The picture is meant for the walk round the lake, south-east of the tower.
  vec2 p = vec2(dot(vAt.xz, vec2(-.62, .78)), vAt.y);
  vec3 c = mix(show(min(n, 5.), p, uTime), show(min(n + 1., 5.), p, uTime), turn_);
  light = mix(light, c * 1.35, playing);
}
diffuseColor = vec4(0., 0., 0., 1.);
gGlow = light * mix(.34, 1., line_) * uNight * .8;`,
  });
  const mesh = new THREE.Mesh(g, material);
  mesh.userData.ghost = true;
  return mesh;
}
