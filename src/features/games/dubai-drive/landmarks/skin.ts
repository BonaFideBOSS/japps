// One material for the hand-made buildings. Every face carries its own finish,
// so a whole landmark is a single draw call however many parts it has.
import * as THREE from "three";
import { mirror } from "../facade";
import { patch } from "../shaders";

export const STONE = 0;
export const METAL = 1;
/** Flush curtain wall: glass between thin frames. */
export const GLASS = 2;
/** Openings set back into a wall. */
export const WINDOWS = 3;
/** Open balconies between white slabs, glazing behind. */
export const BALCONY = 4;
export const GRASS = 5;
/** Etched gold plates of the Dubai Frame. */
export const GOLD = 6;
/** Bright by night in its second colour. */
export const LAMP = 7;
/** Shop windows and foyers: glass over a room that is lit all evening. */
export const SHOP = 8;

export interface Finish {
  kind: number;
  /** Main colour: wall, metal or glass. */
  a: string;
  /** Second colour: frames, slabs, or the light of a lamp. */
  b?: string;
  /** Bay and storey, or panel size, in metres. */
  w?: number;
  h?: number;
  /** Share of a bay and of a storey taken by the frame, 0 to 1. */
  fw?: number;
  fh?: number;
}

const fragment = /* glsl */ `
float kind = floor(vOne.a * 255. + .5);
vec3 colA = pow(vOne.rgb, vec3(2.2)), colB = pow(vTwo.rgb, vec3(2.2));
float pack_ = floor(vTwo.a * 255. + .5);
vec2 bar = vec2(floor(pack_ / 16.), mod(pack_, 16.)) / 15.;
vec2 p = vFace.xy, s = max(vFace.zw, vec2(.01));
vec2 fw = max(fwidth(p) * .75, vec2(1e-4));
float px = max(fw.x, fw.y);
float near = 1. - smoothstep(.1, .6, px);
vec3 V = normalize(vWorldP - cameraPosition);
vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1. : -1.);
vec3 T = normalize(vec3(N.z, 0., -N.x) + vec3(1e-4, 0., 0.));
vec3 B = cross(N, T);
vec2 cell = floor(p / s);
vec4 n0 = noise4(p * .05 + vOne.rg * 90.), n1 = noise4(p * vec2(1.7, .5));
vec3 base = colA;
bool shop = kind > 7.5;
if (shop) kind = 2.;
gRough = .85;
if (kind < .5) {
  // Stone, render and concrete with fine joints and a little dust.
  base *= .82 + .2 * n0.r + .12 * n1.g;
  if (vFace.z > 0.) {
    float joint = max(stripe(p.x / s.x, min(.03 / s.x, .1), fw.x / s.x), stripe(p.y / s.y, min(.03 / s.y, .1), fw.y / s.y));
    base *= 1. - .35 * joint;
    base *= .94 + .12 * hash12(cell) * near;
  }
  gGlow += colA * vec3(1., .78, .5) * uNight * .16 * exp(-max(p.y, 0.) * .03) * step(abs(N.y), .5);
  // Paving in the light of lamps and shop windows; roofs higher up stay dark.
  float pool = smoothstep(.3, .75, noise4(vWorldP.xz * .021).r);
  gGlow += colA * vec3(1., .8, .58) * uNight * step(.5, N.y) * (.09 + .3 * pool) * mix(.35, 1., gFar) * smoothstep(26., 12., vWorldP.y);
} else if (kind < 1.5) {
  float seam = vFace.z > 0. ? max(stripe(p.x / s.x, .02 / s.x, fw.x / s.x), stripe(p.y / s.y, .02 / s.y, fw.y / s.y)) : 0.;
  vec3 n2 = normalize(N + (T * (hash12(cell) - .5) + B * (hash12(cell + 7.) - .5)) * .02 * near);
  vec3 R = reflect(V, n2);
  vec3 env = (cityMirror(R, vWorldP) + cityMirror(normalize(R + T * .09 + vec3(0., .05, 0.)), vWorldP) + cityMirror(normalize(R - T * .09 - vec3(0., .05, 0.)), vWorldP)) / 3.;
  float fr = .5 + .5 * pow(1. + clamp(dot(V, N), -1., 0.), 5.);
  base *= (.62 + .1 * n0.r) * (1. - .5 * seam);
  gGlow += colA * env * fr * .62 * (1. - .5 * seam);
  gGlow += colA * vec3(1., .88, .7) * uNight * .06;
  gRough = .42; gMetal = .45;
} else if (kind < 2.5) {
  float frame = max(stripe(p.x / s.x + bar.x * .5, bar.x, fw.x / s.x), stripe(p.y / s.y, bar.y, fw.y / s.y));
  if (bar.x + bar.y < .001) frame = 0.;
  // Thin joints between panes, only where they can be resolved.
  float joint = stripe(p.x / s.x, .05 / s.x, fw.x / s.x) * (1. - frame);
  vec3 n2 = normalize(N + (T * (hash12(cell + 3.) - .5) + B * (hash12(cell + 9.) - .5)) * .014 * near + T * (n0.g - .5) * .02);
  vec3 R = reflect(V, n2);
  float fr = .22 + .78 * pow(1. + clamp(dot(V, n2), -1., 0.), 5.);
  vec3 coat = mix(vec3(1.), colA / max(max(colA.r, colA.g), max(colA.b, .02)), .5);
  float blind = step(.84, hash12(cell * 1.9)) * near + .16 * (1. - near);
  vec3 pane = mix(colA * (.2 + .16 * mix(.5, hash12(cell), near)), vec3(.2, .185, .16), blind * .45);
  base = mix(pane, colB * (.86 + .16 * n1.r), frame);
  base = mix(base, base * .4, joint * .6);
  float open = (1. - frame) * (1. - joint * .5);
  gGlow += open * fr * coat * cityMirror(R, vWorldP);
  gGlow += open * uSunColor * pow(max(dot(R, uSun), 0.), 900.) * 12. * GLINT;
  gRough = mix(.5, .3, open);
  float busy = step(.72, hash12(vec2(cell.y, vOne.r * 50.)));
  float on = step(mix(.95, .5, busy), hash12(cell * vec2(.37, 1.3)));
  vec3 lamp = mix(vec3(1., .72, .42), vec3(.85, .92, 1.), step(.55, hash12(cell * 1.7)));
  if (shop) gGlow += open * vec3(1., .74, .44) * uNight * (.32 + .3 * n0.b + .16 * hash12(cell));
  else if (uDusk.r <= 0.) gGlow += lamp * open * mix(.03 + .16 * busy, on, near * .6 + .4) * uNight * (.3 + 1.2 * hash12(cell + 5.));
  gGlow += colB * frame * uNight * .05;
} else if (kind < 4.5) {
  // Openings and balconies are traced back into the wall.
  bool deep = kind > 3.5;
  float d = deep ? 1.5 : .35;
  vec3 Vt = vec3(dot(V, T), V.y, min(dot(V, N), -.02));
  vec3 Lt = vec3(dot(uSun, T), uSun.y, dot(uSun, N));
  vec2 lo = bar * .5 * s, hi = s - lo;
  if (deep) { lo.y = bar.y * s.y; hi.y = s.y - .02; }
  vec2 w = hi - lo;
  float open = stripe((p.x - lo.x) / s.x, w.x / s.x, fw.x / s.x) * stripe((p.y - lo.y) / s.y, w.y / s.y, fw.y / s.y);
  vec2 q = p - cell * s, q0 = q;
  q += Vt.xy * d / max(-Vt.z, .12) * near;
  vec2 aa = max(fw, vec2(.012));
  vec2 in_ = smoothstep(lo - aa, lo + aa, q) * (1. - smoothstep(hi - aa, hi + aa, q));
  float side = (1. - in_.x * in_.y) * near;
  vec2 cast_ = Lt.xy * d / max(Lt.z, .08);
  vec2 sun = smoothstep(lo - .05, lo + .05, q + cast_) * (1. - smoothstep(hi - .05, hi + .05, q + cast_));
  vec2 mean = clamp(1. - abs(cast_) / w, 0., 1.);
  float lit = mix(mean.x * mean.y, sun.x * sun.y, near) * step(0., Lt.z);
  vec3 wall = colB * (.84 + .16 * n0.r + .1 * n1.g);
  float mull = stripe((q.x - lo.x) / 1.3, .05, fw.x / 1.3) * near;
  vec3 R = reflect(V, N);
  float fr = .1 + .9 * pow(1. + clamp(dot(V, N), -1., 0.), 5.);
  float curtain = step(.55, hash12(cell * 1.3)) * near + .4 * (1. - near);
  vec3 pane = mix(colA * .35, vec3(.3, .275, .23), curtain * .4) * mix(.45, 1., lit);
  pane = mix(pane, vec3(.08), mull);
  vec3 inside = mix(pane, wall * mix(.4, .8, lit), side);
  float pane_ = open * (1. - side) * (1. - mull);
  vec3 glint = fr * cityMirror(R, vWorldP) * pane_ * (deep ? .4 : 1.);
  if (deep) {
    // Glass balustrade with a handrail at the edge of the slab.
    float y = q0.y - lo.y;
    float rail = (1. - smoothstep(1.05 - fw.y, 1.05 + fw.y, y)) * step(0., y);
    inside = mix(inside, inside * .7 + vec3(.025, .035, .035), rail);
    glint += open * rail * fr * .6 * cityMirror(R, vWorldP);
    inside = mix(inside, vec3(.4), smoothstep(fw.y + .035, fw.y * .5, abs(y - 1.06)) * .6 * near);
  }
  base = mix(wall, inside, open);
  gGlow += glint;
  float on = awake(step(.85, hash12(cell * 1.31 + 3.)), hash12(cell * 2.3 + 5.));
  gGlow += early(mix(vec3(1., .66, .36), vec3(.9, .93, 1.), step(.6, hash12(cell + 11.)))) * pane_ * mix(.05 * EARLY, on, near * .6 + .4) * uNight * (.35 + 1.4 * hash12(cell + 5.));
  gGlow += wall * vec3(1., .7, .4) * uNight * (.015 + .1 * exp(-max(p.y, 0.) * .06)) * (1. - open);
} else if (kind < 5.5) {
  // Lawn: mown blades up close, uneven growth from afar.
  vec2 g = vWorldP.xz;
  vec4 g0 = noise4(g * .045), g1 = noise4(g * .21), g2 = noise4(g * 1.3), g3 = noise4(g * 9.);
  float close_ = smoothstep(3., .15, px);
  float blades = mix(.5, noise4(g * vec2(31., 23.)).r * .4 + noise4(g * vec2(83., 97.)).g * .4 + g3.g * .2, close_);
  base = colA * mix(vec3(.6, .66, .5), vec3(1.25, 1.1, .8), clamp(g2.g * .4 + blades * .7 - .05, 0., 1.)) * (.72 + .35 * g0.r + .2 * g1.g);
  gRough = 1.;
  gGlow += colA * vec3(1., .85, .5) * uNight * .1;
} else if (kind < 6.5) {
  // Gold plates pierced by a lattice of linked rings.
  vec2 c = p / s.x;
  float line = 0.;
  float w = .045, soft = .012 + px / s.x;
  for (int k = 0; k < 2; k++) {
    vec2 q = fract(c + float(k) * .5) - .5;
    float r = length(q);
    line = max(line, 1. - smoothstep(w, w + soft, abs(r - .44)));
    line = max(line, 1. - smoothstep(w * .8, w * .8 + soft, abs(r - .235)));
    float a = atan(q.y, q.x);
    float petal = abs(r - .235 - .2 * abs(cos(a * 4.)));
    line = max(line, (1. - smoothstep(w * .6, w * .6 + soft * 1.4, petal)) * step(.235, r) * step(r, .44));
  }
  line = mix(line, .52, smoothstep(.05, .28, px / s.x));
  vec3 n2 = normalize(N + (T * (n0.r - .5) + B * (n0.g - .5)) * .1);
  vec3 R = reflect(V, n2);
  vec3 env = (cityMirror(R, vWorldP) + cityMirror(normalize(R + T * .12 + vec3(0., .1, 0.)), vWorldP) + skyColor(normalize(vec3(R.x, abs(R.y) + .2, R.z)))) / 3.;
  float seam = max(stripe(p.x / s.y, .06 / s.y, fw.x / s.y), stripe(p.y / s.y, .06 / s.y, fw.y / s.y));
  float relief = mix(.34, 1., line) * (1. - .5 * seam);
  base = colA * relief * .8;
  gGlow += colA * env * relief * .8;
  gGlow += colA * vec3(1., .85, .6) * relief * uNight * (.35 + .4 * exp(-p.y * .02));
  gRough = .4; gMetal = .5;
} else {
  gGlow += colB * (uNight * 1.6 + .02);
  gRough = .5;
}
diffuseColor.rgb = base;
`;

const varyings = `
varying vec4 vFace; varying vec4 vOne; varying vec4 vTwo; varying vec3 vWorldP; varying vec3 vNormalW;`;

export function landmarkSkin() {
  return patch(
    new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }),
    "dubai-landmark-skin",
    {
      vertexHead: `attribute vec4 aFace; attribute vec4 aOne; attribute vec4 aTwo;${varyings}`,
      vertexMain: `vFace = aFace; vOne = aOne; vTwo = aTwo;
vNormalW = mat3(modelMatrix) * objectNormal;
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: `${varyings}${mirror}`,
      color: fragment,
    },
  );
}
