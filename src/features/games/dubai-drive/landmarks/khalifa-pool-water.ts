// Water of the shallow pools below the Burj Khalifa: a hand deep over polished
// slabs of black-brown granite. Seen steeply it shows the floor, seen flatly the
// tower; breezes draw trains of small ripples over it.
import * as THREE from "three";
import { mirror } from "../facade";
import { patch } from "../shaders";
import { stillWater } from "../still-water";

const skinHead = /* glsl */ `
varying vec3 vWorldP; varying vec2 vPool;
#ifndef HAS_WAVES
#define HAS_WAVES
uniform highp sampler2D uWaves;
#endif
${mirror}${stillWater}
/** What the water shows in direction R; \`blur\` widens it in the distance. */
vec3 shown(vec3 P, vec3 R, float blur) {
  vec4 q = uMirrorView * vec4(P + R * 60., 1.);
  vec2 uv = q.xy / q.w, rim_ = smoothstep(vec2(0.), vec2(.03), uv) * smoothstep(vec2(1.), vec2(.97), uv);
  float on = uMirrorOn * rim_.x * rim_.y;
  vec3 c = on < 1. ? cityMirror(R, P) : vec3(0.);
  return on > 0. ? mix(c, texture2D(uMirror, clamp(uv, .002, .998), blur).rgb, on) : c;
}
/**
 * Slopes of the ripples at p; z is what is too fine for the picture. Three breezes
 * cross, each with waves of its own length; each comes and goes over the pool in
 * patches, so that no crest runs on for more than a step.
 */
vec3 ripples(vec2 p, float t, float strong) {
  float far = length(vec2(length(dFdx(p)), length(dFdy(p))));
  vec2 bent = p + (noise4(p * 1.6 + t * .06).rg - .5) * .34 + (noise4(p * .31).ba - .5) * 1.2;
  vec3 sum = vec3(0.);
  for (float i = 0.; i < 3.; i++) {
    float a = .62 + i * 1.93, f = 1.36 + i * .71;
    mat2 m = mat2(cos(a), sin(a), -sin(a), cos(a));
    float here = noise4(p * (.33 + .21 * i) + i * 23. + t * vec2(.05, -.04)).r * .6 + noise4(p * (1.1 + .4 * i) + i * 7.).g * .4;
    float high = strong * (.2 + 1.3 * smoothstep(.28, .72, here)) * (1. - .2 * i);
    sum.xy += ((texture2D(uWaves, m * bent * f + t * vec2(.1 + .03 * i, .045)).rg - .502) * m) * high;
    sum.z += high * high * .045 * smoothstep(.01, .05 / f, far);
  }
  return sum;
}`;

const skinColor = /* glsl */ `
vec2 p = vWorldP.xz; float dist = length(vRay); vec3 V = vRay / dist;
float calm = vPool.y, depth = vPool.x;
float gust = smoothstep(.2, .8, noise4(p * .19 + uTime * vec2(.11, .07)).r * .7 + noise4(p * .061 + uTime * .03).g * .4);
vec3 s = ripples(p, uTime, mix(.34, .03, calm) * (.45 + .9 * gust));
// Every bit of it is a little uneven, the swell of the inlets.
vec2 q1 = mat2(.8, .6, -.6, .8) * p, q2 = mat2(.28, -.96, .96, .28) * p;
vec2 slow = (texture2D(uWaves, q1 * .21 + uTime * vec2(.021, -.013)).rg - .502) * .05 + (texture2D(uWaves, q2 * .73 - uTime * vec2(.05, .033)).rg - .502) * .06 * smoothstep(.05, .01, fwidth(p.x) + fwidth(p.y));
s.xy += slow * mix(1., .3, calm);
vec3 n = normalize(vec3(-s.x, 1., -s.y));
float rough = sqrt(s.z) + .0015, up = clamp(dot(-V, n), 0., 1.);
float fr = .035 + .965 * pow(1. - up, 5.) / (1. + 3.5 * rough);
// Ripples too fine to be drawn smear what is mirrored up and down.
vec3 to = normalize(vec3(V.x, 0., V.z)), seen_ = vec3(0.); float sum = 0.;
for (float i = -2.; i <= 2.; i++) {
  vec3 R = reflect(V, normalize(n + to * i * rough * .8)); R.y = abs(R.y) + .004;
  float w = exp(-i * i * .35);
  seen_ += shown(vWorldP, normalize(R), .6 + rough * 22.) * w; sum += w;
}
seen_ /= sum;
// Black water keeps little of the blue of the sky.
float bright = dot(seen_, vec3(.27, .62, .11));
// Sunlit steel in the mirror is far brighter than the picture of it can hold.
seen_ = mix(vec3(bright), seen_, .6) * (1. + (.25 + 1.6 * smoothstep(.45, 1.1, bright)) * uDay);
// The floor as the bent ray meets it: squares of .75 m set to the points of the compass.
vec3 T = refract(V, n, .752); vec2 fp = p + T.xz / max(-T.y, .25) * depth;
float px_ = max(length(dFdx(p)), length(dFdy(p))) * .75;
vec2 g = fp / .75 + .5, w2 = (abs(dFdx(p)) + abs(dFdy(p))) * .75 / .75, id = floor(g);
float joint = max(stripe(g.x, .009, w2.x), stripe(g.y, .009, w2.y)), alone = smoothstep(1., .3, max(w2.x, w2.y));
float fine_ = smoothstep(.011, .002, px_), crystal = mix(.5, noise4(fp * 190.).r * .5 + noise4(fp * 74.).g * .5, fine_);
vec3 floor_ = mix(vec3(.0125, .0115, .012), vec3(.034, .0295, .0285), smoothstep(.25, .8, crystal));
floor_ += vec3(.05, .034, .025) * smoothstep(.62, .72, noise4(fp * 126. + 5.).b) * fine_;
floor_ *= (1. + (hash12(id) - .5) * .24 * alone) * (1. - .75 * joint) * (.85 + .3 * noise4(fp * .33).r);
// Ripples gather the sun into wandering threads on the floor.
float web = min(texture2D(uWaves, fp * .83 + n.xz * .5 + uTime * vec2(.017, .011)).a, texture2D(uWaves, fp.yx * .71 + n.xz * .4 - uTime * vec2(.013, .019)).a);
floor_ *= 1. + (1. - calm) * uDay * gSunny * .8 * smoothstep(.45, .85, web) * smoothstep(.05, .008, px_);
vec3 R = reflect(V, n);
float lobe = clamp(.35 / (s.z + .00035), 40., 1000.);
gGlow = fr * seen_ + uSunColor * pow(max(dot(normalize(vec3(R.x, abs(R.y), R.z)), uSun), 0.), lobe) * lobe * .011 * gSunny * GLINT;
if (uNight > .05) gGlow += fr * streaks(V, abs(R.y), n, p) * uNight * .12 * (1. - uMirrorOn);
diffuseColor.rgb = floor_ * (1. - fr);
gRough = 1.;`;

let shared: THREE.Material | null = null;
function poolSkin() {
  shared ??= patch(new THREE.MeshStandardMaterial(), "khalifa-pool", {
    vertexHead:
      "attribute vec2 aPool; varying vec3 vWorldP; varying vec2 vPool;",
    vertexMain:
      "vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz; vPool = aPool;",
    fragmentHead: skinHead,
    color: skinColor,
    // The floor has no sheen of its own.
    leaves: "",
  });
  return shared;
}

/** One sheet of water: its outline, height, depth, and how sheltered it lies. */
export interface Sheet {
  ring: [number, number][];
  y: number;
  deep: number;
  calm: number;
}

/** All pools in one drawing. */
export function waters(list: Sheet[]) {
  const position: number[] = [];
  const pool: number[] = [];
  const index: number[] = [];
  for (const { ring, y, deep, calm } of list) {
    const first = position.length / 3;
    for (const [x, z] of ring) {
      position.push(x, y, z);
      pool.push(deep, calm);
    }
    const flat = ring.map(([x, z]) => new THREE.Vector2(x, z));
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(flat, [])) {
      const [p, q, r] = [ring[a], ring[b], ring[c]];
      const turn =
        (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      index.push(
        first + a,
        first + (turn > 0 ? c : b),
        first + (turn > 0 ? b : c),
      );
    }
  }
  const g = new THREE.BufferGeometry();
  const floats = (a: number[], size: number) =>
    new THREE.Float32BufferAttribute(a, size);
  g.setAttribute("position", floats(position, 3));
  g.setAttribute(
    "normal",
    floats(
      position.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  g.setAttribute("aPool", floats(pool, 2));
  g.setIndex(index);
  const mesh = new THREE.Mesh(g, poolSkin());
  mesh.userData.ghost = true;
  mesh.receiveShadow = true;
  return mesh;
}
