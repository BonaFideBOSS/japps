// Where every corner of a machine is at the moment, and how it looks. All cranes
// and hoists of the city are drawn from one shape; the graphics card turns, raises
// and stretches it for each of them, see moves.ts for the clock.
import * as THREE from "three";
import { patch, shared } from "../shaders";
import { windShader } from "../wind";
import { BAYS } from "./crane-shape";
import { movesShader } from "./moves";
import { ALONE, MAST, PART } from "./parts";

/** 2 / height of the picture in pixels, set before each drawing. */
export const pixel = { value: 0.002 };

const is = (part: keyof typeof PART) => `part == ${PART[part]}.`;

/** 1 while the sites rest, set by index.ts after the rule in moves.ts. */
export const rest = { value: 0 };

/** Nothing drawn by a mesh is thinner than a pixel, whichever picture it is for. */
export function keepPixel(mesh: THREE.Mesh) {
  const size = new THREE.Vector2();
  mesh.onBeforeRender = (renderer) => {
    const target = renderer.getRenderTarget();
    pixel.value = 2 / (target?.height ?? renderer.getDrawingBufferSize(size).y);
  };
}

/** `partAt(part, p)` is the place in the world of a corner `p` of a part. */
const placing = /* glsl */ `
attribute vec3 aMast, aHead, aArm;
${windShader}${movesShader}
vec2 gAhead, gSide, gLuff, gPivot;
float gCage, gTwin;
vec3 slewed(vec3 p) { return aPlace.xyz + vec3(gAhead.x * p.x + gSide.x * p.z, p.y, gAhead.y * p.x + gSide.y * p.z); }
vec3 jibbed(vec3 p) {
  float s = p.x * (aShape.x - gPivot.x);
  return slewed(vec3(gPivot.x + s * gLuff.x - p.y * gLuff.y, aPlace.w + gPivot.y + s * gLuff.y + p.y * gLuff.x, p.z));
}
/** Turned as the machine was put up, not with its jib. */
vec3 fixed_(vec3 p) {
  vec2 a = vec2(sin(aShape.y), -cos(aShape.y));
  return aPlace.xyz + vec3(a.x * p.x - a.y * p.z, p.y, a.y * p.x + a.x * p.z);
}
void stand() {
  if (HOIST) { gCage = cageAt(aShape.z); gTwin = cageAt(fract(aShape.z + .37)); gAhead = gSide = gLuff = gPivot = vec2(0.); return; }
  work();
  gAhead = vec2(sin(gTurn), -cos(gTurn)); gSide = vec2(-gAhead.y, gAhead.x);
  gPivot = LUFFS ? vec2(1.2, 1.35) : vec2(1., .15);
  // A level jib rises a little towards its end; a luffing one stands as steep as
  // the way out to its hook asks for.
  float c = LUFFS ? clamp((gOut - 1.2) / (aShape.x - 1.2), .1, .97) : .99988;
  gLuff = vec2(c, sqrt(1. - c * c));
}
vec3 partAt(float part, vec3 p) {
  if (${is("mast")}) return fixed_(p);
  if (${is("top")}) return slewed(vec3(p.x, aPlace.w + p.y, p.z));
  if (${is("jib")}) return jibbed(p);
  if (${is("trolley")}) return slewed(vec3(gOut + p.x, aPlace.w + .15 + p.y, p.z));
  if (${is("hook")}) return slewed(vec3(gOut + p.x, gHook + p.y, p.z + gSwing));
  if (${is("head")}) return jibbed(vec3(1., 0., p.z)) + vec3(gAhead.x * p.x, p.y, gAhead.y * p.x);
  if (${is("block")}) {
    // The stays from the block to the head of the jib never change their length.
    vec3 from = jibbed(vec3(.965, .8, 0.)), to = slewed(vec3(-3.3, aPlace.w + 10.5, 0.)), way = normalize(to - from);
    return from + way * (min(aShape.x * .66, distance(from, to) - 2.) + p.x) + vec3(gSide.x * p.z, p.y, gSide.y * p.z);
  }
  if (${is("load")}) {
    // What hangs free keeps its own bearing and turns slowly on its rope.
    float a = aShape.z * 40. + sin(uTime * .13 + aShape.z * 9.) * .3, c = cos(a), s = sin(a);
    vec3 q = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
    return slewed(vec3(gOut, gHook, gSwing)) + vec3(q.x, q.y - 4.4, q.z) * vec3(gGrow, 1., gGrow);
  }
  return fixed_(vec3(p.x, p.y + (${is("cage")} ? gCage : gTwin), p.z));
}
/** Whether this machine has the corner: by its kind, and by the load on the hook. */
bool owns(float who, float load) {
  if (mod(floor(who / exp2(aShape.w)), 2.) < .5) return false;
  return load < .5 || (load > ${ALONE - 0.5} ? aWork.w > .5 : load == gLoad);
}
vec3 hueOf(float k) {
  vec3 c = k == 0. ? aMast : k == 1. ? aHead : k == 2. ? aArm : k == 3. ? vec3(.6, .59, .56) : k == 4. ? vec3(.86, .865, .84)
    : k == 5. ? vec3(.12, .16, .19) : k == 6. ? vec3(.19, .19, .2) : k == 7. ? vec3(.86, .62, .1) : k == 8. ? vec3(.4, .28, .22)
    : k == 9. ? vec3(.72, .5, .16) : k == 10. ? vec3(.76, .6, .3) : vec3(.21, .22, .23);
  return pow(c, vec3(2.2));
}`;

/** Bars: always at least a pixel wide, and paler instead of thinner beyond that. */
export function barSkin() {
  const material = new THREE.MeshStandardMaterial({
    transparent: true,
    depthWrite: false,
  });
  return patch(material, "dubai-bars", {
    uniforms: { uPixel: pixel, uRest: rest },
    vertexHead: /* glsl */ `
attribute vec3 aOther, aEnds; attribute vec4 aBar;
uniform float uPixel;
varying vec4 vBar; varying vec3 vTone; varying float vThin;
${placing}
/** Heights on a mast: codes below zero, bays of the near lattice from zero on. */
vec3 onMast(vec3 p, float bay) {
  float top = aPlace.w - (HOIST ? 0. : 1.9);
  float from = 2. * bay * floor(clamp(cameraPosition.y - aPlace.y - ${(BAYS / 2).toFixed(1)} * bay, 0., max(top - ${BAYS.toFixed(1)} * bay, 0.)) / (2. * bay));
  float to = min(from + ${BAYS.toFixed(1)} * bay, top);
  if (HOIST) from = to = 0.;
  float y = p.y == ${MAST.foot.toFixed(1)} ? 0. : p.y == ${MAST.from.toFixed(1)} ? from : p.y == ${MAST.to.toFixed(1)} ? to : p.y == ${MAST.top.toFixed(1)} ? top : min(from + p.y * bay, to);
  return vec3(p.x * aWork.z * .5, y, p.z * aWork.z * .5);
}`,
    vertexNormal: /* glsl */ `
vec3 spot = vec3(0.); float bay = aWork.z * 1.25;
vBar = vec4(0.); vThin = 0.; stand();
if (owns(mod(aEnds.z, 16.), floor(aEnds.z / 16.)) && aPlace.y > -90.) {
  vec3 p = position, q = aOther; float wide = aBar.y;
  if (aEnds.x == 0.) { p = onMast(p, bay); q = onMast(q, bay); wide *= aWork.z; }
  vec3 here = partAt(aEnds.x, p), there = partAt(aEnds.y, q);
  float end = floor(aBar.x * .5), long_ = distance(here, there);
  if (long_ > .001) {
    vec3 along = (there - here) / long_ * (1. - 2. * end), eye = cameraPosition - here;
    vec3 side = normalize(cross(along, eye) + 1e-6), face = cross(side, along);
    float s = mod(aBar.x, 2.) * 2. - 1.;
    // One pixel there, in metres.
    float px = max(-(viewMatrix * vec4(here, 1.)).z, .1) * uPixel / projectionMatrix[1][1];
    float drawn = max(wide, px * 1.2);
    vThin = wide / drawn;
    spot = here + side * s * drawn * .5;
    // Lit like a round bar.
    objectNormal = normalize(face * .6 + side * s * .8);
    vBar = vec4(s * drawn / wide, end * long_, aBar.z, bay);
    // Metres are counted from the foot, so that a mast stays as it is while it is cut.
    if (aEnds.x == 0.) vBar.y = here.y - aPlace.y;
    vTone = hueOf(aBar.w);
  }
}`,
    vertexMain: "transformed = spot;",
    fragmentHead: /* glsl */ `
varying vec4 vBar; varying vec3 vTone; varying float vThin;
/** How much of a pixel a line covers that runs d metres beside its middle. */
float line_(float d, float wide, float px) { return clamp((.5 * (wide + px) - abs(d)) / min(wide, px), 0., 1.) * min(wide / px, 1.); }`,
    color: /* glsl */ `
diffuseColor.rgb = vTone * (.86 + .2 * noise4((vRay.xz + cameraPosition.xz + vRay.y) * .9).r);
float cover = vThin; gRough = .6; gMetal = .1;
if (vBar.z > .5) {
  // A lattice as it looks from afar: posts, bars across and from corner to corner,
  // each with the share of the pixel that it fills.
  bool mast = vBar.z < 1.5;
  float bay = mast ? vBar.w : 2.6, half_ = mast ? bay * .464 : .74, u = vBar.x * half_, v = vBar.y / bay;
  float pu = max(fwidth(u), 1e-3), pv = max(fwidth(vBar.y), 1e-3), px = max(pu, pv);
  float post = mast ? .2 * bay * .4 : .16, thin = mast ? .11 * bay * .4 : .085, slope = bay / length(vec2(bay, 2. * half_));
  float z = (abs(fract(v * .5) * 2. - 1.) * 2. - 1.) * half_, open = 1.;
  open *= 1. - line_(abs(u) - half_ + post * .5, post, pu);
  if (mast) open *= 1. - line_(abs(u) - half_ * .38, post, pu) * .9;
  open *= (1. - line_((u - z) * slope, thin, px)) * (1. - line_((u + z) * slope, thin, px) * .9);
  open *= 1. - line_((fract(v + .5) - .5) * bay, thin * .8, pv);
  cover *= mix(1. - open, mast ? .5 : .42, smoothstep(.3, .75, px / bay)) * step(abs(vBar.x), 1.02);
}
diffuseColor.a = cover;
if (cover < .004) discard;`,
  });
}

/** Solid pieces. */
export function blockSkin() {
  const material = new THREE.MeshStandardMaterial();
  return patch(material, "dubai-blocks", {
    uniforms: { uRest: rest },
    vertexHead: /* glsl */ `
attribute vec4 aBit;
varying vec3 vTone, vOwn; varying vec2 vHue;
${placing}`,
    vertexNormal: /* glsl */ `
vec3 spot = vec3(0.); stand();
vHue = vec2(aBit.y, aBit.x); vOwn = position;
if (owns(aBit.z, aBit.w) && aPlace.y > -90.) {
  spot = partAt(aBit.x, position);
  // Normals follow their part; two points a step apart tell which way.
  objectNormal = normalize(partAt(aBit.x, position + normal * (aBit.x == 2. ? .01 : .5)) - spot + 1e-6);
  vTone = hueOf(aBit.y);
}`,
    vertexMain: "transformed = spot;",
    fragmentHead: "varying vec3 vTone, vOwn; varying vec2 vHue;",
    color: /* glsl */ `
vec3 at_ = vRay + cameraPosition;
diffuseColor.rgb = vTone * (.84 + .24 * noise4(vOwn.xz * .8 + vOwn.y * 1.3 + vOwn.z).r);
gRough = .6; gMetal = .1;
if (abs(vHue.x - 3.) < .4) { gRough = .95; gMetal = 0.; diffuseColor.rgb *= .85 + .3 * noise4(vOwn.zy * 6.).g; }
if (abs(vHue.x - 5.) < .4) {
  // Panes of the cab mirror the sky.
  vec3 v = normalize(vRay), n = normalize(cross(dFdx(at_), dFdy(at_)));
  gRough = .12; gMetal = 0.; gGlow += skyColor(reflect(v, n)) * (.1 + .8 * pow(1. - abs(dot(v, n)), 4.));
}
if (vHue.y > 7.5 && abs(vHue.x - 1.) < .4) {
  // Cages: a sheet of ribs below, mesh above it in a frame, dark behind it.
  float along = abs(vOwn.x - .2) > .74 ? vOwn.z : vOwn.x * 1.03, post = step(.45, abs(fract(along / 1.03) - .5));
  float mesh_ = (1. - post) * step(1.15, vOwn.y) * step(vOwn.y, 2.3);
  diffuseColor.rgb *= mix(.86 + .14 * step(.5, fract(along * 7.)), .34, mesh_);
}
gGlow += diffuseColor.rgb * uNight * .02;`,
  });
}
/** Uniforms of the clock that the light of lamps reads as well. */
export const clock = {
  uTime: shared.uTime,
  uNight: shared.uNight,
  uMotion: shared.uMotion,
  uWind: shared.uWind,
  uGust: shared.uGust,
  uAir: shared.uAir,
  uRest: rest,
  uPixel: pixel,
};
export { placing };
