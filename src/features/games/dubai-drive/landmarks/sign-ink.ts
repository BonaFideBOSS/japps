// All words of a model share one picture that holds how far each point lies from
// the edge of a letter. The shader makes sharp edges of it at any size, finds the
// sides of raised letters and the light behind them.

import * as THREE from "three";
import { mirror } from "../facade";
import { stage } from "../layers";
import { patch } from "../shaders";
import type { Model, Vec } from "./coat";
import type { Point } from "./kit";
import { type Mark, sketch } from "./sign-shapes";
import { type Maker, nested, quadMesh, rgb, Street } from "./street-core";

/** Squared distances to the nearest foot of the parabolas `f` along one line. */
function nearest(
  f: Float64Array,
  out: Float64Array,
  v: Int32Array,
  z: Float64Array,
  n: number,
) {
  let k = 0;
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s = 0;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k];
    out[q] = f[r] + (q - r) * (q - r);
  }
}

function spread(grid: Float64Array, w: number, h: number) {
  const n = Math.max(w, h);
  const [f, out, z] = [
    new Float64Array(n),
    new Float64Array(n),
    new Float64Array(n + 1),
  ];
  const v = new Int32Array(n);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = grid[y * w + x];
    nearest(f, out, v, z, h);
    for (let y = 0; y < h; y++) grid[y * w + x] = out[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = grid[y * w + x];
    nearest(f, out, v, z, w);
    for (let x = 0; x < w; x++) grid[y * w + x] = out[x];
  }
}

const fields = new Map<string, Uint8Array>();

/** How far each point of a drawing lies inside its shape: 128 on the edge. */
export function fieldOf({ key, w, h, rim, draw }: Mark) {
  const known = fields.get(key);
  if (known) return known;
  const bytes = new Uint8Array(w * h);
  const ctx = sketch(w, h);
  if (!ctx) return bytes;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  draw(ctx);
  const { data } = ctx.getImageData(0, 0, w, h);
  ctx.restore();
  const [out, into] = [new Float64Array(w * h), new Float64Array(w * h)];
  for (let i = 0; i < out.length; i++) {
    const a = data[i * 4 + 3] / 255;
    // Half covered points tell where between them the edge runs.
    out[i] = a >= 1 ? 0 : a <= 0 ? 1e20 : Math.max(0.5 - a, 0) ** 2;
    into[i] = a >= 1 ? 1e20 : a <= 0 ? 0 : Math.max(a - 0.5, 0) ** 2;
  }
  spread(out, w, h);
  spread(into, w, h);
  for (let i = 0; i < out.length; i++) {
    const d = Math.sqrt(into[i]) - Math.sqrt(out[i]);
    bytes[i] = Math.min(Math.max(127.5 + (d / rim) * 127.5, 0), 255);
  }
  if (fields.size > 900) fields.clear();
  fields.set(key, bytes);
  return bytes;
}

/** Places drawings on shelves in three layers: red, green and blue. */
function arrange(marks: Mark[]) {
  const area = marks.reduce((sum, { w, h }) => sum + w * h, 0) / 3;
  const widest = Math.max(...marks.map(({ w }) => w), 32);
  const wide = Math.min(
    Math.max(Math.ceil((Math.sqrt(area) * 1.15) / 64) * 64, widest),
    2048,
  );
  const layers = [0, 1, 2].map(() => ({ x: 0, y: 0, high: 0 }));
  const places = new Map<string, [number, number, number]>();
  for (const { key, w, h } of [...marks].sort(
    (a, b) => b.h - a.h || b.w - a.w,
  )) {
    let layer = layers.find((l) => l.high >= h && l.x + w <= wide);
    if (!layer) {
      layer = layers.reduce((a, b) => (b.y + b.high < a.y + a.high ? b : a));
      layer.y += layer.high;
      layer.x = 0;
      layer.high = h;
    }
    places.set(key, [layer.x, layer.y, layers.indexOf(layer)]);
    layer.x += w;
  }
  return {
    wide,
    high: Math.max(...layers.map((l) => l.y + l.high), 32),
    places,
  };
}

function inkPicture(marks: Mark[]) {
  const { wide, high, places } = arrange(marks);
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [wide, high];
  const ctx = canvas.getContext("2d");
  if (ctx && marks.length) {
    const image = ctx.getImageData(0, 0, wide, high);
    const { data } = image;
    for (let i = 0; i < data.length; i++) data[i] = i % 4 === 3 ? 255 : 0;
    for (const mark of marks) {
      const [x0, y0, layer] = places.get(mark.key) ?? [0, 0, 0];
      const bytes = fieldOf(mark);
      for (let y = 0; y < mark.h; y++)
        for (let x = 0; x < mark.w; x++)
          data[((y0 + y) * wide + x0 + x) * 4 + layer] = bytes[y * mark.w + x];
    }
    ctx.putImageData(image, 0, 0);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.flipY = false;
  map.colorSpace = THREE.NoColorSpace;
  map.anisotropy = 8;
  return { map, places };
}

/** What a quad of a sign is. */
export const KIND = {
  print: 0,
  plate: 1,
  solid: 2,
  metal: 3,
  neon: 4,
  bulbs: 5,
  art: 6,
  /** All of the quad in one colour. */
  fill: 7,
};

export interface Print {
  mark: Mark | null;
  /** Points of the drawing under each corner. */
  spots: Point[];
  face: string;
  side: string;
  kind: number;
  /** Strength of its own light, 0 to 1. */
  glow: number;
  /** Metres it stands out of the wall, up to half a metre. */
  deep: number;
  /** Points by which strokes get thicker. */
  bold: number;
  /** Metres of its larger side: how far one can read it. */
  size: number;
  /** Which part shines: 0 the letters, 1 the ground, 2 both. */
  lit: number;
  /** Light and shadow on the wall behind it. */
  halo?: boolean;
  /** Prints over others win against them. */
  layer: number;
}

const varyings = /* glsl */ `
varying vec3 vInk; varying vec4 vCell; varying vec4 vFace; varying vec4 vSide; varying vec4 vCut; varying vec3 vPlace; varying vec3 vWay;`;

export const head = `${varyings}
uniform sampler2D uInk;
vec2 du_, dv_;
/** Points inside the edge of a letter, negative outside. */
float inkAt(vec2 p) {
  // Beyond its own field in the picture another drawing begins.
  vec2 size = vec2(textureSize(uInk, 0)), q = clamp(p, vCell.xy + .5, vCell.zw - .5);
  vec3 t = textureGrad(uInk, q / size, du_ / size, dv_ / size).rgb;
  float v = vInk.z < .5 ? t.r : vInk.z < 1.5 ? t.g : t.b;
  return (v - .498) * 510. * vCut.x + (vCut.w - .5) * 10. - length(p - q);
}`;

/**
 * Metres in the world for one point of the drawing, right and down. They are
 * taken from the way to the camera: places in the world are too coarse for it.
 */
const axes = /* glsl */ `
vec3 V = normalize(vRay), N = normalize(vWay);
du_ = dFdx(vInk.xy); dv_ = dFdy(vInk.xy);
vec3 dp1 = dFdx(vRay), dp2 = dFdy(vRay);
float det_ = du_.x * dv_.y - dv_.x * du_.y; det_ = abs(det_) < 1e-9 ? 1e-9 : det_;
vec3 T = (dp1 * dv_.y - dp2 * du_.y) / det_, B = (dp2 * du_.x - dp1 * dv_.x) / det_;
float foot_ = max(length(du_), length(dv_)), soft_ = max(foot_ * .75, .3), deep_ = vCut.y * .51;`;

export const art = /* glsl */ `
/** Pictures for screens and posters: soft shapes in the colours of a sign. */
vec3 artOf(vec2 p, float raw, vec3 a, vec3 b) {
  float seed = floor(raw * 32. + .5) / 32., t = uTime * .02, kind = mod(seed, 6.);
  vec3 third = mix(a, b, .5).gbr;
  if (kind < 1.) {
    float w = p.y + .16 * sin(p.x * 3.1 + seed + t) + .07 * sin(p.x * 7.3 - seed * 2.);
    vec3 c = mix(a, b, smoothstep(.25, .75, w));
    return mix(c, vec3(1.), .55 * smoothstep(.022, .0, abs(fract(w * 3.) - .5) - .02) * smoothstep(.2, .5, w));
  }
  if (kind < 2.) {
    vec3 c = mix(a, b, p.y);
    for (int i = 0; i < 7; i++) {
      vec2 q = vec2(hash12(vec2(float(i), seed)), hash12(vec2(seed, float(i) + 3.)));
      float r = .06 + .13 * hash12(vec2(float(i) + 9., seed));
      c = mix(c, i % 2 == 0 ? third : vec3(1.), .5 * smoothstep(r, r * .8, length((p - q) * vec2(vCut.x * 6., 1.))));
    }
    return c;
  }
  if (kind < 3.) {
    // A skyline under a large sun.
    vec3 c = mix(b, a, smoothstep(.1, .95, p.y));
    c = mix(c, vec3(1., .86, .6), smoothstep(.17, .16, length((p - vec2(.62, .52)) * vec2(vCut.x * 6., 1.))));
    float k = floor(p.x * 13. + seed), h = .16 + .34 * hash12(vec2(k, seed)) * smoothstep(.0, .3, .5 - abs(p.x - .5));
    return mix(c, a * .25, step(p.y, h));
  }
  if (kind < 4.) {
    float d = length((p - vec2(.5, .55)) * vec2(vCut.x * 6., 1.)), k = atan(p.y - .55, (p.x - .5) * vCut.x * 6.);
    vec3 c = mix(b, a, step(.5, fract(k * 1.9099 + seed)));
    c = mix(c, vec3(1., .96, .88), smoothstep(.3, .29, d));
    c = mix(c, third, smoothstep(.24, .23, d) * (.6 + .4 * step(.5, fract(k * 1.2 + d * 9.))));
    return c;
  }
  if (kind < 5.) {
    // Dunes one behind the other, paler with the distance.
    vec3 c = mix(mix(b, vec3(1.), .55), mix(a, vec3(1.), .25), smoothstep(.45, 1., p.y));
    for (int i = 0; i < 5; i++) {
      float k = float(i), x = p.x * (1.4 + k * .35) + k * 1.7 + seed, ridge = .62 - k * .13 + .055 * sin(x * 2.3) + .03 * sin(x * 5.1 + k);
      vec3 sand = mix(mix(b, vec3(1.), .45), mix(b, a, .75), k * .25);
      c = mix(c, sand * (.82 + .3 * smoothstep(ridge - .12, ridge, p.y)), smoothstep(.004, -.004, p.y - ridge));
    }
    return c;
  }
  float w = fract((p.x * vCut.x * 6. + p.y) * 2.2 + seed * .3);
  return mix(a, b, smoothstep(.48, .5, w) * smoothstep(1., .98, w));
}`;

const signShader = /* glsl */ `
${axes}
float kind_ = floor(vFace.a * 255. + .5), lit_ = floor(vCut.z * 255. + .5), shine_ = vSide.a;
vec3 face_ = pow(vFace.rgb, vec3(2.2)), side_ = pow(vSide.rgb, vec3(2.2)), base_ = face_, way_ = N;
float cover_ = 1.;
gRough = .55;
if (kind_ > 6.5) gGlow += face_ * shine_ * mix(.16 * uDay, 1.3, uNight);
else if (kind_ > 5.5) {
  // Screens shine by day as well; their points show from close by.
  vec3 c = artOf(vec2(vInk.x, 1. - vInk.y), vInk.z, face_, side_);
  base_ = c * .35; gGlow += c * shine_ * mix(.55, 1.1, uNight);
  gRough = .3;
} else {
  vec2 p = vInk.xy; float d = inkAt(p), on = clamp(d / soft_ + .5, 0., 1.);
  if (kind_ < .5) { cover_ = on; gGlow += face_ * shine_ * mix(.16 * uDay, 1.3, uNight); }
  else if (kind_ < 1.5) {
    base_ = mix(side_, face_, on);
    gGlow += base_ * shine_ * (lit_ < .5 ? on : lit_ < 1.5 ? 1. - on : 1.) * mix(.16 * uDay, 1.25, uNight);
  } else if (kind_ < 3.5) {
    // The letter is solid: look for its side along the view behind the front.
    vec3 o = V / max(-dot(V, N), .08); vec2 s = vec2(dot(o, T) / dot(T, T), dot(o, B) / dot(B, B));
    float t = 0., per = max(length(s), 1e-3), best = d, e = d; vec2 q = p;
    if (per * deep_ > foot_ * .5)
      for (int i = 0; i < 14; i++) {
        if (e >= 0. || t >= deep_) break;
        t = min(t + max(-e, .5) / per, deep_); q = p + s * t; e = inkAt(q); best = max(best, e);
        // A way that has met the letter is stopped by all of it.
        if (e >= 0.) best = soft_;
      }
    // Behind the edge of the front lies its side, unless one looks past it.
    if (d >= 0. && d < soft_) best = max(best, inkAt(p + s * min(deep_, 2. * soft_ / per)));
    cover_ = clamp(best / soft_ + .5, 0., 1.);
    vec2 g = vec2(inkAt(q + vec2(2.2, 0.)) - inkAt(q - vec2(2.2, 0.)), inkAt(q + vec2(0., 2.2)) - inkAt(q - vec2(0., 2.2)));
    vec3 out_ = -normalize(g.x * normalize(T) + g.y * normalize(B) + 1e-5 * N);
    vec3 flank = side_ * (1. - .35 * t / max(deep_, 1e-3));
    way_ = normalize(mix(out_, N, on));
    base_ = mix(flank, face_, on);
    if (kind_ > 2.5) {
      // Metal: its edges are broken and catch the light.
      vec3 bent = normalize(N + out_ * .55 * smoothstep(2.6, .2, d) * on);
      way_ = normalize(mix(out_, bent, on));
      gRough = .36; gMetal = .55;
      gGlow += base_ * cityMirror(reflect(V, way_), vPlace) * .55;
    }
    gGlow += (lit_ < .5 ? mix(side_ * .12, face_, on) : face_ * .0) * shine_ * mix(.2 * uDay, 1.35, uNight);
  } else if (kind_ < 4.5) {
    cover_ = on;
    float core = smoothstep(0., vCut.x * 255. * .15, d);
    vec3 c = mix(face_ * (.55 + .45 * core), vec3(1.), .55 * core * core * core);
    base_ = c * .3; gGlow += c * shine_ * mix(.8, 2.3, uNight);
  } else {
    // Bulbs in rows inside the letters.
    cover_ = on;
    vec2 q = p * vec2(length(T), length(B)) / .085, f = fract(q) - .5;
    float bulb = smoothstep(.33, .2, length(f)) * smoothstep(1., 2.2, d);
    bulb = mix(bulb, .3 * smoothstep(1., 2.2, d), smoothstep(.25, .8, max(fwidth(q.x), fwidth(q.y))));
    base_ = mix(side_, face_, bulb); gGlow += face_ * bulb * shine_ * mix(.9, 2.4, uNight) + side_ * .05 * uNight;
  }
}
if (cover_ < .03) discard;
diffuseColor = vec4(base_, cover_);`;

const haloShader = /* glsl */ `
${axes}
float d = inkAt(vInk.xy), k = length(T), rim_ = vCut.x * 255., most = rim_ * k * .92, away = max(-d, 0.) * k;
// Lights of neighbouring letters run into each other: further out the picture is
// read more coarsely, which rounds the seam in the middle between them.
vec2 size_ = vec2(textureSize(uInk, 0));
vec3 wide_ = textureLod(uInk, clamp(vInk.xy, vCell.xy + 4., vCell.zw - 4.) / size_, log2(max(rim_ * .3, 1.))).rgb;
float far_ = max(-((vInk.z < .5 ? wide_.r : vInk.z < 1.5 ? wide_.g : wide_.b) - .498) * 510. * vCut.x, 0.) * k;
float glow_ = mix(away, max(far_, away * .6), smoothstep(0., .4, away / most)) / most;
vec3 halo_ = pow(vFace.rgb, vec3(2.2)) * vSide.a * uNight * 1.3 * exp(-glow_ * 4.2) * pow(max(1. - glow_, 0.), 1.5) * smoothstep(1., .8, away / most);
// By day the letters throw a shadow; it lies where the way to the sun meets them.
float dark_ = 0.;
if (uDay > .2 && deep_ > .004) {
  float high = max(dot(uSun, N), .12); vec3 o = uSun / high;
  vec2 s = vec2(dot(o, T) / dot(T, T), dot(o, B) / dot(B, B));
  float t = 0., per = max(length(s), 1e-3), e = d, best = d;
  for (int i = 0; i < 9; i++) {
    if (e >= 0. || t >= deep_) break;
    t = min(t + max(-e, .8) / per, deep_); e = inkAt(vInk.xy + s * t); best = max(best, e);
  }
  dark_ = clamp((e >= 0. ? 1. : best) / max(soft_, 1.) + .5, 0., 1.) * .62 * smoothstep(.0, .12, dot(uSun, N));
}
float near_ = .32 * exp(-away / max(deep_ * .8, .004)) * step(.004, deep_) * smoothstep(most, most * .3, away);`;

/** `halo` for light and shadow on the wall behind the letters. */
function signSkin(map: THREE.Texture, halo: boolean) {
  const material = new THREE.MeshStandardMaterial(
    halo
      ? {
          transparent: true,
          depthWrite: false,
          blending: THREE.CustomBlending,
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneMinusSrcAlphaFactor,
          blendSrcAlpha: THREE.ZeroFactor,
          blendDstAlpha: THREE.OneFactor,
        }
      : // With multisampling the edges of letters are smooth, not stepped.
        { alphaToCoverage: true },
  );
  return patch(material, halo ? "dubai-street-halo" : "dubai-street-sign", {
    uniforms: { uInk: { value: map } },
    vertexHead: `attribute vec3 aInk; attribute vec4 aCell; attribute vec4 aFace; attribute vec4 aSide; attribute vec4 aCut; attribute float aOver;${varyings}`,
    vertexMain: `vInk = aInk; vCell = aCell; vFace = aFace; vSide = aSide; vCut = aCut; vWay = mat3(modelMatrix) * objectNormal;
vPlace = (modelMatrix * vec4(transformed, 1.)).xyz;`,
    fragmentHead: `${mirror}${head}${halo ? "" : art}`,
    color: halo ? haloShader : signShader,
    normal: halo
      ? undefined
      : "normal = normalize((viewMatrix * vec4(way_, 0.)).xyz);",
    leaves: halo
      ? `float open_ = clamp(dot(directLight.color, vec3(.333)) / max(dot(directionalLights[0].color, vec3(.333)), 1e-3), 0., 1.);
gl_FragColor = vec4(halo_, max(dark_ * open_, near_)); return;`
      : undefined,
    // What is printed on a plate wins against it, layer by layer.
    nearer: halo ? "2e-6" : "(aOver + 1.) * 2.5e-6",
  });
}

const bytes = (list: number[]) => new THREE.Uint8BufferAttribute(list, 4, true);

/** All words of a model: one mesh, and one more for their light on the walls. */
const printed: Maker<Print> = (list, reach) => {
  const marks = new Map<string, Mark>();
  for (const { data } of list)
    if (data.mark) marks.set(data.mark.key, data.mark);
  const { map, places } = inkPicture([...marks.values()]);
  const sheet = (some: typeof list, halo: boolean) => {
    const all = (pick: (p: Print) => number[]) =>
      some.flatMap(({ data }) => data.spots.flatMap(() => pick(data)));
    const ink = some.flatMap(({ data: { mark, spots, bold } }) => {
      const [x, y, layer] = (mark && places.get(mark.key)) ?? [0, 0, bold];
      return spots.flatMap(([u, v]) => [x + u, y + v, layer]);
    });
    const cells = all(({ mark }) => {
      const [x, y] = (mark && places.get(mark.key)) ?? [0, 0];
      return [x, y, x + (mark?.w ?? 1), y + (mark?.h ?? 1)];
    });
    const mesh = quadMesh(
      some,
      {
        aInk: new THREE.Float32BufferAttribute(ink, 3),
        aCell: new THREE.Float32BufferAttribute(cells, 4),
        aFace: bytes(all((p) => [...rgb(p.face), p.kind])),
        aSide: bytes(all((p) => [...rgb(p.side), Math.min(p.glow, 1) * 255])),
        aCut: bytes(
          all((p) => [
            // Pictures keep their shape here, height one, six wide at most.
            p.mark ? p.mark.rim : Math.min(p.size / 6, 1) * 255,
            Math.min(p.deep / 0.51, 1) * 255,
            p.lit,
            p.mark ? 127.5 + p.bold * 25.5 : 127.5,
          ]),
        ),
        aOver: new THREE.Float32BufferAttribute(
          some.flatMap(({ data }) => data.spots.map(() => data.layer)),
          1,
        ),
      },
      signSkin(map, halo),
    );
    mesh.receiveShadow = true;
    if (halo) mesh.renderOrder = 1;
    return mesh;
  };
  const group = new THREE.Group();
  for (const halo of [false, true]) {
    const some = list.filter(({ data }) => (data.halo ?? false) === halo);
    if (!some.length) continue;
    // Tall letters are read from far away, small print is not.
    const tall = Math.max(
      ...some.map(({ data }) => (data.kind === KIND.art ? 1 : data.size)),
    );
    const far = halo
      ? Math.min(reach, 130)
      : Math.min(Math.max(tall * 420, reach, 90), 1500);
    group.add(nested(some, far, (part) => sheet(part, halo), halo ? 90 : 240));
  }
  return group;
};

/** Puts a quad of a sign up: x to the right, y up, z out of the wall. */
export function put(m: Model, corners: Vec[], print: Print) {
  if (!(m instanceof Street))
    throw new Error("Words need a Street, not a Model");
  if (stage.early) return;
  const [a, b, , d] = corners.map((c) => new THREE.Vector3(...c));
  const n = b.sub(a).cross(d.sub(a)).normalize().toArray();
  m.own(
    printed,
    corners.flat(),
    corners.flatMap(() => n),
    print,
  );
}
