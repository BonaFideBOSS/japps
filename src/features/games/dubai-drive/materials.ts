// Shared materials. Facades, asphalt, water and sand are drawn procedurally
// so the city needs no texture downloads beyond the satellite photo.
import * as THREE from "three";

/** Uniforms shared by every material and updated once per frame. */
export const shared = {
  uTime: { value: 0 },
  /** 0 by day, 1 at night. */
  uNight: { value: 0 },
  uSun: { value: new THREE.Vector3(0, 1, 0) },
  uSky: { value: new THREE.Color("#8fb8d8") },
  uHorizon: { value: new THREE.Color("#dcd6c8") },
};

const noise = /* glsl */ `
float hash12(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x),
             mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y);
}
// Box-filtered stripe: 1 inside [0, duty] of each unit cell.
float stripe(float x, float duty, float w) {
  w = max(w, 1e-4);
  float a = x - .5 * w, b = x + .5 * w;
  float ia = floor(a) * duty + min(fract(a), duty);
  float ib = floor(b) * duty + min(fract(b), duty);
  return (ib - ia) / w;
}
`;

function patch(
  material: THREE.MeshStandardMaterial,
  key: string,
  edits: {
    vertexHead: string;
    vertexMain: string;
    fragmentHead: string;
    color: string;
    rough?: string;
    normal?: string;
    emissive?: string;
    uniforms?: Record<string, THREE.IUniform>;
  },
) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, edits.uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${edits.vertexHead}`)
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\n${edits.vertexMain}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uTime, uNight;
uniform vec3 uSun, uSky, uHorizon;
${noise}
${edits.fragmentHead}`,
      )
      .replace(
        "#include <color_fragment>",
        `float gRough = 1., gMetal = 0.; vec3 gGlow = vec3(0.);\n${edits.color}`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `float roughnessFactor = gRough;\n${edits.rough ?? ""}`,
      )
      .replace(
        "#include <metalnessmap_fragment>",
        "float metalnessFactor = gMetal;",
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>\n${edits.normal ?? ""}`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `totalEmissiveRadiance += gGlow;\n${edits.emissive ?? ""}`,
      );
  };
  material.customProgramCacheKey = () => key;
  return material;
}

const facadeFragment = /* glsl */ `
float style = floor(vColorB.a * 255. + .5);
bool isRoof = style > 127.;
if (isRoof) style -= 128.;
vec3 base = pow(vColorB.rgb, vec3(2.2));
// Interpolation leaves tiny errors that a hash would amplify into noise.
float seed = floor(vWall.w + .5), H = floor(vWall.z * 10. + .5) / 10.;
vec2 fw = fwidth(vWall.xy);
gRough = .88;
if (style > 39.) {
  // Concrete, walls and piers.
  float n = vnoise(vWorldP.xz * .8 + vWorldP.y) * .5 + vnoise(vWorldP.xz * 6. + vWorldP.y * 5.) * .5;
  base *= .84 + .22 * n;
  if (style > 40.5) {
    float bars = stripe(vWall.x * 8., .25, fw.x * 8.);
    if (bars < .3 && fw.x < .1 && vWall.y < 1.9) discard;
  }
} else if (isRoof) {
  float n = vnoise(vWorldP.xz * .35 + seed) * .6 + vnoise(vWorldP.xz * 2.7) * .4;
  base *= .8 + .32 * n;
  if (style == 2. || style == 12.) base *= .85;
  if (style == 6.) gRough = .6;
} else {
  float u = vWall.x, v = vWall.y;
  float bay = 3.6, floorH = 3.35, wide = .46, tall = .5, sill = .28;
  vec3 glass = mix(vec3(.05, .075, .095), vec3(.09, .13, .15), hash12(vec2(seed, 3.)));
  float glassRough = .12, coverage = 1.;
  if (style == 0.) { bay = 4.1; wide = .32; tall = .44; }
  else if (style == 1.) { bay = 3.4; wide = mix(.5, .78, hash12(vec2(seed, 1.))); tall = .62; sill = .2; }
  else if (style == 2.) { bay = mix(1.4, 2.2, hash12(vec2(seed, 2.))); wide = .9; tall = mix(.7, .9, hash12(vec2(seed, 5.))); sill = .06; floorH = 3.7;
    glass = mix(vec3(.05, .09, .12), base * .55, .55); glassRough = .06; }
  else if (style == 3.) { bay = 9.; wide = .3; tall = .2; sill = .7; floorH = max(H, 4.); coverage = .7; }
  else if (style == 4.) { bay = 4.4; wide = .22; tall = .5; floorH = 5.5; }
  else if (style == 5.) { bay = 5.; wide = .72; tall = .6; floorH = 4.4; sill = .12; }
  else if (style == 10.) { bay = 3.6; wide = .6; tall = .46; }
  else if (style == 11.) { bay = 2.; wide = .94; tall = .95; sill = 0.; glass = vec3(.55, .62, .58); glassRough = .35; }
  else if (style == 12.) { bay = 1.6; wide = .1; tall = .1; coverage = 0.; }
  else { coverage = 0.; }
  float grime = vnoise(vec2(u * .22 + seed, v * .1)) * .16 + vnoise(vec2(u * 1.7, v * 1.9 + seed)) * .06;
  vec3 wall = base * (.9 + grime);
  if (style == 3.) wall *= .88 + .16 * stripe(u * 3., .5, fw.x * 3.);
  if (style == 8.) wall *= .55 + .9 * vnoise(vWorldP.xz * .8 + vWorldP.y);
  if (style == 9.) { gRough = .45; gMetal = .25; }
  if (style == 12.) { gRough = .24; gMetal = .9; wall = base * (.8 + .5 * stripe(u / 3. + v / 3., .6, (fw.x + fw.y) / 3.) * stripe(u / 3. - v / 3. + 40., .6, (fw.x + fw.y) / 3.)); }
  vec2 cell = vec2(u / bay, v / floorH);
  vec2 cw = fw / vec2(bay, floorH);
  float top = smoothstep(H - .5, H - .7, v) * step(.3, v);
  float win = stripe(cell.x + wide * .5, wide, cw.x) * stripe(cell.y - sill + 10., tall, cw.y) * coverage * top;
  vec2 id = floor(vec2(cell.x + wide * .5, cell.y - sill + 10.));
  float far = smoothstep(.12, .6, max(cw.x, cw.y));
  // Beyond a few pixels per window, settle on the average to avoid shimmer.
  float r = mix(hash12(id + seed * 7.1), .5, far);
  // Balcony slabs give apartment blocks their horizontal rhythm.
  if (style == 1. && H > 14.) {
    float deck = stripe(cell.y + .04 + 10., .09, cw.y) * step(.35, hash12(vec2(seed, 9.)));
    wall = mix(wall, vec3(.72, .69, .63), deck * .7);
    win *= 1. - deck;
  }
  if (style == 2.) {
    float band = stripe(v / (floorH * 12.) + hash12(vec2(seed, 4.)), .035, fw.y / (floorH * 12.));
    win *= 1. - band; wall = mix(wall * .8, vec3(.2), band * .5);
  }
  // Ground floor shop fronts.
  if ((style == 1. || style == 2.) && H > 18. && v < 4.6) {
    float shop = stripe(u / 6., .84, fw.x / 6.) * step(.5, v) * step(v, 4.);
    win = max(win * 0., shop); r = mix(hash12(vec2(floor(u / 6.), seed)), .5, far);
  }
  vec3 V = normalize(vWorldP - cameraPosition);
  vec3 N = normalize(cross(dFdx(vWorldP), dFdy(vWorldP)));
  vec3 R = reflect(V, N);
  float fres = .22 + .78 * pow(1. - abs(dot(V, N)), 4.);
  vec3 sky = mix(uHorizon, uSky, smoothstep(0., .45, R.y));
  sky = mix(uHorizon * .45, sky, smoothstep(-.12, .02, R.y));
  vec3 pane = glass * (.7 + .6 * r) + sky * fres * (style == 2. ? .62 : .4);
  base = mix(wall, pane, win);
  gRough = mix(gRough, glassRough + .12 * r, win);
  // Lights come on after sunset, room by room.
  float on = step(style == 2. ? .66 : .74, hash12(id * 1.3 + seed * 3.7));
  vec3 lamp = mix(vec3(1., .66, .34), vec3(.86, .92, 1.), step(.8, hash12(id * 1.7 + seed)));
  gGlow = lamp * win * mix(on, .26, far) * uNight * (.2 + .6 * hash12(id + 5.));
  if (v < 4.6 && H > 18.) gGlow *= 1.6;
}
diffuseColor.rgb = base;
`;

const vertexWorld = /* glsl */ `
attribute vec4 aWall;
attribute vec4 aColor;
varying vec4 vWall;
varying vec4 vColorB;
varying vec3 vWorldP;
`;

export function buildingMaterial() {
  return patch(
    new THREE.MeshStandardMaterial({
      flatShading: true,
      envMapIntensity: 0.55,
    }),
    "dubai-building",
    {
      vertexHead: vertexWorld,
      vertexMain: `vWall = aWall; vColorB = aColor;
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: `varying vec4 vWall; varying vec4 vColorB; varying vec3 vWorldP;`,
      color: facadeFragment,
    },
  );
}

/** Every building in the emirate as one box each, for the distant skyline. */
export function skylineMaterial() {
  return patch(
    new THREE.MeshStandardMaterial({ flatShading: true, envMapIntensity: 0.5 }),
    "dubai-skyline",
    {
      vertexHead: `
attribute vec4 aBox;   // x, z, half width, half depth
attribute vec4 aLift;  // base, top, angle, ground
attribute vec4 aColor;
varying vec4 vWall; varying vec4 vColorB; varying vec3 vWorldP;`,
      vertexMain: `
float ca = cos(aLift.z), sa = sin(aLift.z);
vec2 q = position.xz * aBox.zw;
float y = aLift.w + mix(aLift.x - 1.5, aLift.y, position.y);
transformed = vec3(aBox.x + q.x * ca - q.y * sa, y, aBox.y + q.x * sa + q.y * ca);
float alongWall = abs(normal.x) > .5 ? q.y : q.x;
vWall = vec4(alongWall + 40., y - aLift.w, aLift.y, fract(aBox.x * .37 + aBox.y * .71) * 255.);
vColorB = aColor;
if (normal.y > .5) vColorB.a += 128. / 255.;
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: `varying vec4 vWall; varying vec4 vColorB; varying vec3 vWorldP;`,
      color: facadeFragment,
    },
  );
}

export function roadMaterial() {
  return patch(
    new THREE.MeshStandardMaterial({
      polygonOffset: true,
      polygonOffsetFactor: -1.5,
      polygonOffsetUnits: -6,
      envMapIntensity: 0.3,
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
float n = vnoise(vWorldP.xz * .6) * .5 + vnoise(vWorldP.xz * 9.) * .35 + vnoise(vWorldP.xz * .05) * .3;
vec3 c = vec3(.062, .063, .067) * (.75 + .5 * n);
gRough = .93;
float mark = step(0., min(vTrim.x, vTrim.y));
if (kind < 4.5) c *= 1.; else if (kind < 8.5) c = vec3(.095, .092, .088) * (.75 + .5 * n);
if (bit(flags, 4.) > .5 && kind < 9.) { c = vec3(.36, .28, .19) * (.7 + .5 * n); mark = 0.; }
else if (kind < 8.5) {
  // Tyre-polished wheel tracks.
  float lanes = max(1., floor(hw * 2. / 3.45 + .25));
  float laneW = hw * 2. / lanes;
  float inLane = abs(fract((x + hw) / laneW) - .5);
  c *= 1. - .1 * smoothstep(.12, 0., abs(inLane - .24)) * step(wx, .5);
  vec3 white = vec3(.62), yellow = vec3(.62, .42, .07);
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
  c = vec3(.4, .36, .3) * (.72 + .35 * n) * (.82 + .18 * slab);
  if (bit(flags, 8.) > .5) c = mix(vec3(.07), vec3(.66), stripe(s / 1.1, .5, ws / 1.1));
  if (bit(flags, 16.) > .5) c *= .7 + .3 * stripe(s / .34, .7, ws / .34);
  gGlow = vec3(1., .74, .46) * c * uNight * .25;
} else if (kind < 11.5) {
  c = mix(vec3(.27, .11, .08) * (.8 + .4 * n), vec3(.6), line(x, .05, wx) * stripe(s / 3., .4, ws / 3.));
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
vec2 wave(vec2 p, float t) {
  float e = .35;
  float a = vnoise(p + t), b = vnoise(p + vec2(e, 0.) + t), c = vnoise(p + vec2(0., e) + t);
  return vec2(a - b, a - c) / e;
}
// Each wave train fades out before it becomes smaller than a pixel.
vec3 waves(vec2 p, float t, float px) {
  vec2 w = wave(p * .06 + 3., t * .22) * .6 * smoothstep(9., 2., px)
         + wave(p * .27, -t * .45) * .32 * smoothstep(2., .5, px)
         + wave(p * 1.1, t * .9) * .2 * smoothstep(.5, .1, px);
  return normalize(vec3(w.x * .24, 1., w.y * .24));
}
vec3 seaColor(vec3 photo, float deep) {
  return mix(photo * .85 + vec3(.012, .055, .06), photo * .5 + vec3(.004, .026, .034), deep);
}
vec3 seaLight(vec3 sea, vec3 V, vec3 n, float dist) {
  vec3 R = reflect(V, n); R.y = abs(R.y);
  float fres = .02 + .98 * pow(1. - max(dot(-V, n), 0.), 5.);
  // Unresolved waves tilt towards the viewer and soften the mirror.
  fres *= mix(.8, .42, smoothstep(200., 6000., dist));
  vec3 sky = mix(uHorizon, uSky, smoothstep(0., .32, R.y));
  sea = mix(sea * (1. - uNight * .85), sky, fres);
  float glint = pow(max(dot(R, uSun), 0.), 420.) * 5. + pow(max(dot(R, uSun), 0.), 40.) * .1;
  return vec3(1., .88, .68) * glint * (1. - uNight) + sea * .55;
}
`;

/** Low-resolution photo of the whole emirate, continued to the horizon. */
export function horizonMaterial(photo: THREE.Texture) {
  return patch(
    new THREE.MeshStandardMaterial({ envMapIntensity: 0.35 }),
    "dubai-horizon",
    {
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
diffuseColor.rgb = mix(photo, sea * .45, wet);`,
    },
  );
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
  const material = patch(
    new THREE.MeshStandardMaterial({ envMapIntensity: 0.35 }),
    "dubai-ground",
    {
      uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
      vertexHead: `
attribute vec4 aGround; // block uv, tile uv
varying vec4 vGround; varying vec3 vWorldP;`,
      vertexMain: `vGround = aGround; vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: `
varying vec4 vGround; varying vec3 vWorldP;
uniform sampler2D uPhoto, uShore, uPaint;
uniform float uWet, uHasPaint;
float wet = 0.; vec3 waveN = vec3(0., 1., 0.);
${water}`,
      color: /* glsl */ `
vec3 photo = pow(texture2D(uPhoto, vGround.xy).rgb, vec3(2.2));
float dist = length(vWorldP - cameraPosition);
vec2 gp = vGround.zw * 2000.;
float px = max(fwidth(gp.x), fwidth(gp.y));
float shore = uWet > 1.5 ? (texture2D(uShore, vGround.xy).r - .502) * 80.5 : (uWet > .5 ? 40. : -40.);
float aa = max(fwidth(shore), .15);
wet = smoothstep(-aa, aa, shore);
// Close up, sand grain and wind ripples replace the 10 m photo pixels.
float near = smoothstep(2.2, .15, px);
float grain = vnoise(gp * 1.3) * .5 + vnoise(gp * 7.) * .3 + vnoise(gp * .23) * .4 - .6;
float ripple = sin((gp.x * .8 + gp.y * .5 + vnoise(gp * .12) * 9.) * 2.6);
vec3 land = photo * (1. + near * (grain * .42 + ripple * .035));
vec4 paint = uHasPaint > .5 ? texture2D(uPaint, vGround.zw) : vec4(0.);
vec3 tint = pow(paint.rgb / max(paint.a, .001), vec3(2.2));
land = mix(land, tint * (1. + near * grain * .55), paint.a);
// Damp sand and shallows at the water's edge.
land *= 1. - .3 * smoothstep(-5., 0., shore);
float deep = smoothstep(0., 40., shore);
vec3 sea = seaColor(photo, deep);
float t = uTime;
if (wet > 0. && dist < 9000.) waveN = waves(gp, t, px);
float foam = smoothstep(3.2, 0., shore) * smoothstep(.45, .75, vnoise(gp * .5 + t * .25) + .25 * sin(shore * 2.2 - t * 1.1));
sea = mix(sea, vec3(.6), foam * .5 * near);
gGlow = wet * seaLight(sea, normalize(vWorldP - cameraPosition), waveN, dist);
diffuseColor.rgb = mix(land, sea * .45, wet);
gRough = 1.;
gGlow += (1. - wet) * land * vec3(1., .72, .45) * uNight * .3;`,
      normal: `normal = normalize(mix(normal, (viewMatrix * vec4(waveN, 0.)).xyz, wet));`,
    },
  );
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
    depthTest: false,
    uniforms: shared,
    vertexShader: `varying vec3 vDir;
void main() { vDir = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 vDir;
uniform vec3 uSun, uSky, uHorizon; uniform float uNight, uTime;
${noise}
void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.);
  vec3 c = mix(uHorizon, uSky, 1. - exp(-h * 5.5));
  c = mix(c, uSky * .72, smoothstep(.25, 1., h));
  float s = max(dot(d, uSun), 0.);
  float up = smoothstep(-.12, .02, uSun.y);
  c += vec3(1., .72, .42) * pow(s, 9.) * .24 * up;
  c += vec3(1., .86, .66) * pow(s, 90.) * .4 * up;
  c += vec3(1., .93, .8) * smoothstep(.99965, .9998, s) * 9. * up;
  vec2 q = d.xz / (h + .12);
  float cirrus = smoothstep(.52, .95, vnoise(q * vec2(1.1, 3.) + 4.) * .6 + vnoise(q * vec2(3., 9.)) * .4) * smoothstep(.04, .3, h);
  c = mix(c, uHorizon * 1.12, cirrus * .32 * (1. - uNight));
  vec2 st = d.xz / (abs(d.y) + .3) * 190.;
  c += step(.9975, hash12(floor(st))) * uNight * .55 * smoothstep(.08, .35, h) * smoothstep(.5, .1, length(fract(st) - .5));
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
}
