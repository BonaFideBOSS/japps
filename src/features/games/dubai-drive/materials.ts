// Ground, roads, water and sky. Buildings live in facade.ts.
import * as THREE from "three";
import { mirror } from "./facade";
import { noise, patch, shared, sky, uniformsHead } from "./shaders";

export { buildingMaterial, skylineMaterial } from "./facade";
export { shared } from "./shaders";

export function roadMaterial() {
  return patch(
    new THREE.MeshStandardMaterial({
      polygonOffset: true,
      polygonOffsetFactor: -1.5,
      polygonOffsetUnits: -6,
      side: THREE.DoubleSide,
    }),
    "dubai-road",
    {
      vertexHead: `
attribute vec3 aRoad; attribute vec2 aTrim; attribute vec4 aCode;
varying vec3 vRoad; varying vec2 vTrim; varying vec2 vCode; varying vec3 vWorldP;`,
      vertexMain: `vRoad = aRoad; vTrim = aTrim; vCode = floor(aCode.xy * 255. + .5);
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: `varying vec3 vRoad; varying vec2 vTrim; varying vec2 vCode; varying vec3 vWorldP;
float bit(float f, float b) { return mod(floor(f / b), 2.); }
float line(float x, float half_, float w) { return clamp((half_ - abs(x)) / max(w, 1e-3) + .5, 0., 1.) * min(1., half_ * 2. / max(w, 1e-3)); }`,
      color: /* glsl */ `
float kind = floor(vCode.x + .5), flags = floor(vCode.y + .5);
float x = vRoad.x, s = vRoad.y, hw = vRoad.z;
float wx = fwidth(x), ws = fwidth(s);
vec4 broad = noise4(vWorldP.xz * .06), fine = noise4(vWorldP.xz * 1.1), grit = noise4(vWorldP.xz * 17.);
float n = broad.r * .45 + fine.r * .35 + grit.r * .35;
vec3 c = vec3(.118, .114, .108) * (.72 + .5 * n);
c *= 1. - .16 * smoothstep(.6, .8, noise4(vec2(x * .4, s * .012) + 40.).g);   // repairs
c = mix(c, vec3(.3, .25, .18), .22 * smoothstep(hw - 1.6, hw, abs(x)) * broad.g); // blown sand
gRough = .88;
float mark = step(0., min(vTrim.x, vTrim.y));
if (kind < 4.5) c *= 1.; else if (kind < 8.5) c = vec3(.15, .143, .132) * (.72 + .5 * n);
if (bit(flags, 4.) > .5 && kind < 9.) { c = vec3(.36, .28, .19) * (.7 + .5 * n); mark = 0.; }
else if (kind < 8.5) {
  // Tyre-polished wheel tracks.
  float lanes = max(1., floor(hw * 2. / 3.45 + .25));
  float laneW = hw * 2. / lanes;
  float inLane = abs(fract((x + hw) / laneW) - .5);
  c *= 1. - .17 * smoothstep(.12, 0., abs(inLane - .24)) * step(wx, .5);
  vec3 white = vec3(.7) * (.75 + .35 * fine.g), yellow = vec3(.62, .42, .07);
  float oneway = bit(flags, 1.);
  if (kind < 4.5) {
    float edge = line(abs(x) - (hw - .45), .08, wx);
    c = mix(c, kind < 2.5 ? yellow : white, edge * mark * .85);
    float dash = stripe(s / 9., .36, ws / 9.);
    float k = (x + hw) / laneW;
    float d = (k - floor(k + .5)) * laneW;
    float inner = step(.5, k) * step(k, lanes - .5);
    float middle = (1. - oneway) * step(abs(x), laneW * .4);
    c = mix(c, white, line(d, .075, wx) * inner * dash * mark * .85 * (1. - middle));
    c = mix(c, white, (line(x - .14, .06, wx) + line(x + .14, .06, wx)) * (1. - oneway) * mark * step(1.5, lanes) * .85);
  } else if (kind < 6.5 && hw > 2.8) {
    c = mix(c, white, line(x, .06, wx) * stripe(s / 7., .4, ws / 7.) * mark * (1. - oneway) * .7);
  }
  if (kind < 4.5) {
    // Pools of light under the street lamps.
    float pool = exp(-pow((mod(s + 1., 42.) - 21.) / 11., 2.)) * exp(-pow((x - hw * .4) / 9., 2.));
    gGlow = vec3(1., .72, .42) * c * uNight * (1.2 + 5. * pool);
  } else gGlow = vec3(1., .74, .46) * c * uNight * .9;
} else if (kind < 9.5) c = vec3(.42, .32, .21) * (.72 + .45 * n);
else if (kind < 10.5) {
  float slab = stripe(s / .8, .96, ws / .8) * stripe((x + 8.) / .8, .96, wx / .8);
  c = mix(vec3(.4, .36, .3), vec3(.33, .3, .27), hash12(floor(vec2(s, x + 8.) / .8)) * step(ws, .4)) * (.72 + .35 * n) * (.82 + .18 * slab);
  if (bit(flags, 8.) > .5) c = mix(vec3(.07), vec3(.66), stripe(s / 1.1, .5, ws / 1.1));
  if (bit(flags, 16.) > .5) c *= .7 + .3 * stripe(s / .34, .7, ws / .34);
  gGlow = vec3(1., .74, .46) * c * uNight * .25;
} else if (kind < 11.5) {
  c = mix(vec3(.29, .12, .085) * (.8 + .4 * n), vec3(.6), line(x, .05, wx) * stripe(s / 3., .4, ws / 3.));
} else if (kind < 12.5) c = vec3(.46, .35, .22) * (.75 + .4 * n);
else {
  // Railway: two steel rails on concrete.
  c = vec3(.3, .29, .27) * (.75 + .4 * n);
  c *= 1. - .3 * stripe(s / .7, .35, ws / .7) * step(abs(x), 1.25) * step(ws, .5);
  float rail = line(abs(x) - .72, .045, wx);
  c = mix(c, vec3(.32, .33, .35), rail); gRough = mix(.9, .35, rail);
}
diffuseColor.rgb = c;`,
    },
  );
}

const water = /* glsl */ `
uniform highp sampler2D uWaves;
// Three wave trains; mip-maps flatten each before it could shimmer.
vec3 waves(vec2 p, float t, float dist) {
  vec2 q = mat2(.82, .57, -.57, .82) * p, r = mat2(.36, -.93, .93, .36) * p;
  vec2 a = texture2D(uWaves, p * .0037 + vec2(t * .0021, t * .0013)).rg;
  vec2 b = texture2D(uWaves, q * .0191 + vec2(-t * .0061, t * .0043)).rg;
  vec2 c = texture2D(uWaves, r * .087 + vec2(t * .021, -t * .017)).rg;
  // Gusts roughen patches; far out only a gentle swell remains visible.
  float gust = .55 + .9 * noise4(p * .0061 + t * .01).r;
  vec2 w = (a - .502) * .17 * smoothstep(5000., 900., dist) + ((b - .502) * .2 * smoothstep(2200., 250., dist) + (c - .502) * .24 * smoothstep(420., 60., dist)) * gust;
  w += (noise4(p * .19 + t * .3).rg - .5) * .1 * smoothstep(3000., 400., dist);
  return normalize(vec3(w.x, 1., w.y));
}
vec3 seaColor(vec3 photo, float deep) {
  // The satellite sees sun glint and haze; keep its patterns, restore the hue.
  float l = dot(photo, vec3(.3, .5, .2));
  vec3 shallow = vec3(.045, .235, .25) + photo * .35;
  vec3 open = vec3(.007, .092, .15) * (.7 + l * 3.6);
  return mix(shallow, open, deep);
}
vec3 seaLight(vec3 sea, vec3 V, vec3 n, float dist) {
  vec3 R = reflect(V, n); R.y = abs(R.y) + .015;
  float fres = .02 + .98 * pow(1. - max(dot(-V, n), 0.), 5.);
  // Unresolved waves tilt towards the viewer and soften the mirror.
  fres *= mix(.85, .5, smoothstep(150., 5000., dist));
  vec3 s = skyColor(normalize(R));
  vec3 c = sea * (.35 + .55 * max(uSun.y, 0.)) * uDay + s * fres;
  float glint = pow(max(dot(normalize(R), uSun), 0.), 340.) * 7.;
  return c + uSunColor * glint * (1. - uNight);
}
`;

/** Low-resolution photo of the whole emirate, continued to the horizon. */
export function horizonMaterial(photo: THREE.Texture) {
  return patch(new THREE.MeshStandardMaterial(), "dubai-horizon", {
    uniforms: { uPhoto: { value: photo } },
    vertexHead: "varying vec2 vMap; varying vec3 vWorldP;",
    vertexMain:
      "vMap = uv; vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;",
    fragmentHead: `varying vec2 vMap; varying vec3 vWorldP; uniform sampler2D uPhoto;\n${water}`,
    color: /* glsl */ `
vec3 photo = pow(texture2D(uPhoto, vMap).rgb, vec3(2.2));
float dist = length(vWorldP - cameraPosition);
float wet = smoothstep(.0, .03, photo.b - photo.r);
vec3 sea = seaColor(photo, 1.);
gGlow = wet * seaLight(sea, normalize(vWorldP - cameraPosition), vec3(0., 1., 0.), dist);
photo = mix(vec3(dot(photo, vec3(.33))) * vec3(1.02, 1., .97), photo, .82) * .95;
diffuseColor.rgb = mix(photo, vec3(0.), wet);`,
  });
}

export interface GroundUniforms {
  uPhoto: THREE.IUniform<THREE.Texture | null>;
  uShore: THREE.IUniform<THREE.Texture | null>;
  uPaint: THREE.IUniform<THREE.Texture | null>;
  /** 0 = land, 1 = sea, 2 = read the shoreline texture. */
  uWet: THREE.IUniform<number>;
  uHasPaint: THREE.IUniform<number>;
}

export function groundMaterial(uniforms: GroundUniforms) {
  const material = patch(new THREE.MeshStandardMaterial(), "dubai-ground", {
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    vertexHead: `
attribute vec4 aGround; // block uv, tile uv
varying vec4 vGround; varying vec3 vWorldP;`,
    vertexMain: `vGround = aGround; vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
    fragmentHead: `
varying vec4 vGround; varying vec3 vWorldP;
uniform sampler2D uPhoto, uShore, uPaint;
uniform float uWet, uHasPaint;
float wet = 0.; vec3 waveN = vec3(0., 1., 0.); vec2 bump = vec2(0.);
${water}${mirror}`,
    color: /* glsl */ `
vec3 photo = pow(texture2D(uPhoto, vGround.xy).rgb, vec3(2.2));
photo = mix(vec3(dot(photo, vec3(.33))) * vec3(1.02, 1., .97), photo, .82) * .95;
// Shadows caught by the satellite would darken the street a second time.
float light_ = dot(photo, vec3(.33));
float leafy = smoothstep(.0, .02, photo.g - photo.r);
photo = mix(photo * max(1., .2 / max(light_, .02)), photo, max(leafy, smoothstep(.0, .03, photo.b - photo.r) * uWet * .5));
float dist = length(vWorldP - cameraPosition);
vec2 gp = vWorldP.xz;
float px = max(fwidth(gp.x), fwidth(gp.y));
float shore = uWet > 1.5 ? (texture2D(uShore, vGround.xy).r - .502) * 80.5 : (uWet > .5 ? 40. : -40.);
wet = smoothstep(-1., 1., shore / max(fwidth(shore), .2));
// Close up, sand grain and wind ripples replace the 10 m photo pixels.
float near = smoothstep(3., .15, px);
vec4 g0 = noise4(gp * .045), g1 = noise4(gp * .21), g2 = noise4(gp * 1.3), g3 = noise4(gp * 9.);
float grain = (g1.r - .5) * .3 + (g2.g - .5) * .3 + (g3.r - .5) * .35;
float ripple = sin((gp.x * .8 + gp.y * .5 + g0.g * 14.) * 2.6) * smoothstep(.45, .7, g0.r);
vec3 land = photo * (1. + near * (grain + ripple * .05) + (g0.b - .5) * .18);
// Scattered desert scrub and stones on open ground.
float scrub = smoothstep(.74, .82, g1.g * .55 + g2.r * .45) * near;
land = mix(land, vec3(.12, .115, .06), scrub * .5 * (1. - uHasPaint * .5));
vec4 paint = uHasPaint > .5 ? texture2D(uPaint, vGround.zw) : vec4(0.);
vec3 tint = pow(paint.rgb / max(paint.a, .001), vec3(2.2));
float green = smoothstep(.0, .05, tint.g - max(tint.r, tint.b)) * paint.a;
float pool = smoothstep(.08, .2, tint.b - tint.r) * smoothstep(.95, .99, paint.a);
float blades = mix(.5, noise4(gp * vec2(31., 23.)).r * .4 + noise4(gp * vec2(83., 97.)).g * .4 + g3.g * .2, near);
vec3 lawn = mix(vec3(.5, .56, .42), vec3(1.25, 1.06, .85), clamp(g2.g * .45 + blades * .75 - .1, 0., 1.)) * (.8 + .4 * g0.r);
// Paving stones where the map has pavements and squares.
float stone = smoothstep(.55, .72, paint.a) * (1. - green) * (1. - pool) * smoothstep(.06, .02, abs(tint.r - tint.b - .13)) * near;
vec2 slab = gp / vec2(.9, .6); slab.x += .5 * step(.5, fract(slab.y * .5));
float joint = stripe(slab.x, .97, px / .9) * stripe(slab.y, .955, px / .6);
tint *= 1. + stone * ((joint - 1.) * .45 + (hash12(floor(slab)) - .5) * .22 * smoothstep(.4, .1, px));
land = mix(land, tint * (1. + near * grain * .6) * mix(vec3(1.), lawn, green), paint.a);
bump = (vec2(g3.r, g3.g) - .5) * near * .3;
// Damp sand and shallows at the water's edge.
land *= 1. - .35 * smoothstep(-4., 0., shore);
float deep = smoothstep(4., 38., shore);
// The lake below the Burj Khalifa has a painted turquoise floor.
float lagoon = 1. - smoothstep(330., 420., distance(gp, vec2(170., 170.)));
vec3 sea = mix(seaColor(photo, deep), mix(vec3(.035, .27, .3), vec3(.02, .2, .255), g0.r), lagoon);
float t = uTime;
if ((wet > 0. || pool > 0.) && dist < 9000.) waveN = waves(gp * (1. + pool), t, dist);
// Thin lapping edges, not blobs.
float lap = sin(shore * 1.7 - t * .9 + g0.r * 9.);
sea *= mix(.86 + .28 * noise4(gp * .0043 + 3.).g, 1., lagoon);
// The Dubai Fountain: five rings and two long arcs of nozzles under the water.
if (lagoon > .9 && wet > .5) {
  vec2 f = mat2(.94, .34, -.34, .94) * (gp - vec2(178., 180.));
  float ring = abs(length(f) - 17.);
  ring = min(ring, abs(length(f) - 9.));
  ring = min(ring, abs(length(f - vec2(39., -7.)) - 10.));
  ring = min(ring, abs(length(f - vec2(-39., -7.)) - 10.));
  ring = min(ring, abs(length(f - vec2(62., -17.)) - 6.));
  ring = min(ring, abs(length(f - vec2(-62., -17.)) - 6.));
  vec2 bow = f - vec2(0., -96.);
  if (bow.y > abs(bow.x) * .62) ring = min(ring, min(abs(length(bow) - 88.), abs(length(bow) - 118.)));
  float soft = .5 + fwidth(gp.x);
  sea = mix(sea, vec3(.012, .07, .085), (1. - smoothstep(.8, .8 + soft, ring)) * .85);
}
float foam = smoothstep(2.6, .2, shore) * smoothstep(.35, .95, lap) * smoothstep(.35, .6, g2.r * .6 + g1.b * .4) * near;
sea = mix(sea, vec3(.55), foam * .45 * (1. - lagoon));
vec3 V = normalize(vWorldP - cameraPosition);
gGlow = wet * seaLight(sea, V, waveN, dist);
if (lagoon * wet > 0.) {
  // Still water between towers mirrors them, not the open sky.
  vec3 R = reflect(V, normalize(vec3(waveN.x * .6, 1., waveN.z * .6)));
  float fres = .02 + .8 * pow(1. - max(-V.y, 0.), 5.);
  vec3 calm = sea * (.4 + .5 * max(uSun.y, 0.)) * uDay + fres * cityMirror(vec3(R.x, abs(R.y) + .01, R.z), vWorldP);
  gGlow = mix(gGlow, calm + sea * uNight * .12, lagoon * wet);
}
gGlow += (1. - wet) * land * vec3(1., .72, .45) * uNight * .13 * (1. - pool);
vec3 basin = mix(vec3(.02, .22, .27), vec3(.07, .4, .43), g1.r * .4 + waveN.x * 1.6 + .3);
gGlow += (1. - wet) * pool * seaLight(basin, V, waveN, dist);
wet = max(wet, pool);
diffuseColor.rgb = mix(land, vec3(.0), wet);
gRough = 1.;`,
    normal: `normal = normalize(mix(normal + (viewMatrix * vec4(bump.x, 0., bump.y, 0.)).xyz, (viewMatrix * vec4(waveN, 0.)).xyz, wet));`,
  });
  // Trenches and tunnel ramps punch holes in the ground (see lids).
  material.stencilWrite = true;
  material.stencilRef = 1;
  material.stencilFunc = THREE.NotEqualStencilFunc;
  return material;
}

export function lidMaterial() {
  const material = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -8,
  });
  material.stencilWrite = true;
  material.stencilRef = 1;
  material.stencilZPass = THREE.ReplaceStencilOp;
  return material;
}

export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: shared,
    vertexShader: `varying vec3 vDir;
void main() { vDir = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 vDir;
${uniformsHead}${noise}${sky}
float fbm(vec2 p) {
  return noise4(p).r * .5 + noise4(p * 2.1 + 7.).g * .25 + noise4(p * 4.3 + 3.).b * .14 + noise4(p * 8.9).r * .08 + noise4(p * 18.).g * .04;
}
void main() {
  vec3 d = normalize(vDir);
  vec3 c = skyColor(d);
  float s = max(dot(d, uSun), 0.), h = max(d.y, 0.);
  float up = smoothstep(-.12, .02, uSun.y);
  c += uSunColor * smoothstep(.99965, .9998, s) * 12. * up;
  // Winter cirrus, combed by the wind.
  vec2 q = d.xz / (h + .09);
  q = mat2(.86, -.5, .5, .86) * q * vec2(1., 2.6);
  q += (noise4(q * .7 + 20.).rg - .5) * 1.3;
  float veil = smoothstep(.5, .82, fbm(q * 1.3 + uTime * .002)) * smoothstep(.02, .22, h);
  vec3 cloud = mix(uHorizon, vec3(1.), .35) * (1. - uNight * .92) + uSunColor * pow(s, 5.) * .25 * up;
  c = mix(c, cloud * 1.08, veil * .5);
  vec2 st = d.xz / (abs(d.y) + .3) * 190.;
  c += step(.9975, hash12(floor(st))) * uNight * .55 * smoothstep(.08, .35, h) * smoothstep(.5, .1, length(fract(st) - .5));
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
}
