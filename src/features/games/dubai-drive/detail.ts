// Close-up surface textures, drawn once on the graphics card at start-up.
// Every layer tiles and holds its slope in red and green, height in blue and
// tone in alpha. Mip-maps flatten them long before they could shimmer.
import * as THREE from "three";
import { shared } from "./shaders";

/** Layers of the array, with the width in metres each one covers. */
export const GRAVEL = 0; // 3 m of packed sand with stones
export const RIPPLES = 1; // 3 m of wind-blown sand
export const LAWN = 2; // 1.6 m of clipped grass
export const ROCK = 3; // 8 m of broken rock
export const CONCRETE = 4; // 3 m of worn concrete or asphalt
const LAYERS = 5;

const bake = /* glsl */ `
precision highp float;
varying vec2 vUv; uniform float uLayer, uTexel;
vec2 hash22(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy);
}
float vn(vec2 p, float per) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  #define H(o) hash22(mod(i + o, per) + 7.).x
  return mix(mix(H(vec2(0., 0.)), H(vec2(1., 0.)), f.x), mix(H(vec2(0., 1.)), H(vec2(1., 1.)), f.x), f.y);
}
float fbm(vec2 u, float per) {
  float s = 0., a = .5;
  for (int i = 0; i < 5; i++) { s += a * vn(u * per, per); per *= 2.; a *= .5; }
  return s;
}
// Stones: height and tone of the nearest one that fills its cell.
vec2 stones(vec2 u, float per, float share, float size) {
  vec2 p = u * per, i = floor(p), f = fract(p), best = vec2(0., .5);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y), c = mod(i + g, per), r = hash22(c + per), k = hash22(c + per * 3.);
    if (k.x > share) continue;
    vec2 d = g + .2 + .6 * r - f;
    float a = k.y * 6.28;
    d = vec2(cos(a) * d.x + sin(a) * d.y, (cos(a) * d.y - sin(a) * d.x) * (1. + r.x));
    // Uneven outlines and domed tops, so none of them reads as a ring.
    float turn = atan(d.y, d.x), w = size * (.45 + .55 * r.y) * (1. + .13 * sin(turn * 3. + k.y * 21.) + .08 * sin(turn * 5. + r.x * 17.));
    float h = max(1. - dot(d, d) / (w * w), 0.) * w * .75;
    if (h > best.x) best = vec2(h, k.y);
  }
  return best;
}
// Blades of grass lying at random over one another.
vec2 blades(vec2 u, float per, float seed) {
  vec2 p = u * per, i = floor(p), f = fract(p), best = vec2(0., .5);
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 g = vec2(x, y), c = mod(i + g, per), r = hash22(c + seed), k = hash22(c + seed + 91.);
    float a = k.x * 6.28;
    vec2 d = f - g - r, dir = vec2(cos(a), sin(a));
    float t = clamp(dot(d, dir), 0., 1.5);
    vec2 q = d - dir * t + vec2(-dir.y, dir.x) * t * t * (k.y - .5) * .3;
    float w = .13 * (1. - t * .5), l = 1. - length(q) / w;
    if (l > 0.) { float h = .35 + .5 * k.y + .3 * t * (1. - t * .4) + .15 * l; if (h > best.x) best = vec2(h, fract(k.y * 7.3 + k.x)); }
  }
  return best;
}
// Height in metres and tone.
vec2 surface(vec2 u) {
  if (uLayer < .5) {
    vec2 a = stones(u, 14., .13, .3), b = stones(u + .31, 46., .34, .4), c = stones(u + .77, 128., .6, .45);
    float s = fbm(u, 6.), g = vn(u * 512., 512.);
    float h = s * .012 + g * .0012 + a.x * .1 + b.x * .042 + c.x * .015;
    float tone = .5 + (s - .5) * .35 + (g - .5) * .22;
    if (c.x > 0.) tone = mix(tone, .3 + .5 * c.y, .55);
    if (b.x > 0.) tone = mix(tone, .22 + .62 * b.y, .8);
    if (a.x > 0.) tone = mix(tone, .28 + .5 * a.y + (g - .5) * .2, .9);
    return vec2(h, tone);
  }
  if (uLayer < 1.5) {
    float w = vn(u * 5., 5.) * 1.5 + vn(u * 13. + 3., 13.) * .5;
    float t = fract(u.y * 26. + w + .35 * sin(u.x * 12.566 + w * 3.));
    float r = t < .7 ? smoothstep(0., .7, t) : 1. - smoothstep(.7, 1., t);
    float g = vn(u * 512., 512.), s = vn(u * 230., 230.);
    float fade = .55 + .45 * smoothstep(.25, .7, vn(u * 4. + 9., 4.));
    return vec2(r * .0085 * fade + g * .0008 + fbm(u + .3, 3.) * .01, .5 + (r - .5) * .16 * fade + (g - .5) * .16 + (s - .5) * .1);
  }
  if (uLayer < 2.5) {
    vec2 a = blades(u, 34., 3.), b = blades(u + .37, 46., 41.), c = blades(u + .71, 60., 77.);
    vec2 m = a.x > b.x ? a : b; m = m.x > c.x ? m : c;
    float s = fbm(u, 5.);
    return vec2(m.x * .016 + s * .012, m.x > 0. ? .16 + m.x * .42 + (m.y - .5) * .3 + (s - .5) * .2 : .1);
  }
  if (uLayer < 3.5) {
    float s = fbm(u, 4.), k = 1. - abs(2. * fbm(u + .4, 7.) - 1.), q = vn(u * 256., 256.);
    vec2 a = stones(u, 9., .55, .62), b = stones(u + .43, 27., .6, .55);
    return vec2(s * .3 + k * .14 + a.x * .16 + b.x * .05 + q * .003, .28 + s * .32 + (a.x > 0. ? (a.y - .5) * .24 : -.06) + (b.y - .5) * .16 + (q - .5) * .14);
  }
  vec2 a = stones(u, 170., .75, .5), b = stones(u + .5, 330., .8, .5);
  float s = fbm(u, 5.), g = vn(u * 512., 512.);
  return vec2(a.x * .004 + b.x * .002 + g * .0006, .5 + (s - .5) * .4 + (a.x > 0. ? (a.y - .5) * .3 : -.05) + (b.y - .5) * .18 + (g - .5) * .12);
}
void main() {
  float metres = uLayer < 1.5 ? 3. : uLayer < 2.5 ? 1.6 : uLayer < 3.5 ? 8. : 3.;
  vec2 c = surface(vUv);
  vec2 slope = (vec2(surface(vUv + vec2(uTexel, 0.)).x, surface(vUv + vec2(0., uTexel)).x) - c.x) / (uTexel * metres);
  float low = uLayer < 2.5 && uLayer > 1.5 ? .03 : uLayer > 2.5 && uLayer < 3.5 ? .6 : .03;
  gl_FragColor = vec4(clamp(slope * .4 + .5, 0., 1.), clamp(c.x / low, 0., 1.), clamp(c.y, 0., 1.));
}`;

export function bakeDetail(renderer: THREE.WebGLRenderer, size: number) {
  const target = new THREE.WebGLArrayRenderTarget(size, size, LAYERS, {
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    anisotropy: 8,
    depthBuffer: false,
  });
  const material = new THREE.ShaderMaterial({
    vertexShader:
      "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: bake,
    uniforms: { uLayer: { value: 0 }, uTexel: { value: 1 / size } },
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const plane = new THREE.PlaneGeometry(2, 2);
  const mesh = new THREE.Mesh(plane, material);
  mesh.frustumCulled = false;
  const camera = new THREE.Camera();
  const before = renderer.getRenderTarget();
  for (let layer = 0; layer < LAYERS; layer++) {
    material.uniforms.uLayer.value = layer;
    // Only the last pass needs to build the smaller sizes.
    target.texture.generateMipmaps = layer === LAYERS - 1;
    renderer.setRenderTarget(target, layer);
    renderer.render(mesh, camera);
  }
  renderer.setRenderTarget(before);
  plane.dispose();
  material.dispose();
  shared.uDetail.value = target.texture;
  return target;
}

/** Mean tone of each layer, all that is left of it once a pixel holds a third. */
const MEANS = [0.489, 0.5, 0.327, 0.358, 0.439];

/** `detail(layer, position, width)`: an endless surface without a visible tile. */
export const detailShader = /* glsl */ `
uniform mediump sampler2DArray uDetail;
const float MEANS[${LAYERS}] = float[${LAYERS}](${MEANS.map((v) => v.toFixed(3)).join()});
vec2 detailDx, detailDy;
vec4 detail(float layer, vec2 p, float size) {
  // From afar six reads of a large texture would all give the same grey.
  float across = abs(detailDx.x * detailDy.y - detailDx.y * detailDy.x) / max(sqrt(max(dot(detailDx, detailDx), dot(detailDy, detailDy))), 1e-6);
  if (across > .3 * size) return vec4(0., 0., .5, MEANS[int(layer + .5)]);
  vec2 uv = p / size;
  float k = textureLod(uNoise, (uv * .63 + layer * 17.) * .00390625, 0.).r * 9., i = floor(k), f = k - i;
  vec4 a = textureGrad(uDetail, vec3(uv + sin(vec2(3., 7.) * i), layer), detailDx / size, detailDy / size);
  vec4 b = textureGrad(uDetail, vec3(uv + sin(vec2(3., 7.) * (i + 1.)), layer), detailDx / size, detailDy / size);
  vec4 c = mix(a, b, smoothstep(.25, .75, f + (b.b - a.b) * .4));
  c.rg = (c.rg - .5) * 2.5;
  return c;
}
`;
