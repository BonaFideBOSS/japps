// Shader building blocks shared by every material: noise, sky, haze, tone
// mapping and the two-cascade sun shadow.
import * as THREE from "three";
import { cloudShader, cloudSheet, windUniforms } from "./wind";

/** Uniforms shared by every material and updated once per frame. */
export const shared = {
  uTime: { value: 0 },
  /** 0 by day, 1 at night. */
  uNight: { value: 0 },
  uSun: { value: new THREE.Vector3(0, 1, 0) },
  /** Where the light that throws shadows comes from, sun or moon. */
  uLight: { value: new THREE.Vector3(0, 1, 0) },
  uSunColor: { value: new THREE.Color("#fff1dc") },
  uSky: { value: new THREE.Color("#8fb8d8") },
  /** The lowest sky over the desert, and over the open sea. */
  uHorizon: { value: new THREE.Color("#dcd6c8") },
  uSeaward: { value: new THREE.Color("#dcd6c8") },
  /** The glow above a sun that has just set, black at other times. */
  uDusk: { value: new THREE.Color(0) },
  /** Brightness of sunlit surroundings, used by reflections. */
  uDay: { value: 1 },
  uNoise: { value: null as THREE.Texture | null },
  uWaves: { value: null as THREE.Texture | null },
  /** The city as still water shows it, see still-water.ts. */
  uStreaks: { value: null as THREE.Texture | null },
  uMirror: { value: null as THREE.Texture | null },
  uMirrorView: { value: new THREE.Matrix4() },
  uMirrorOn: { value: 0 },
  /** Close-up surface textures, see detail.ts. */
  uDetail: { value: null as THREE.Texture | null },
  /** The surroundings as glass sees them, see reflections.ts. */
  uCity: { value: null as THREE.Texture | null },
  /** 1 while that view is drawn: it also shows what stands in for tiles. */
  uWhole: { value: 0 },
  /** Where that view was taken from, and whether there is one. */
  uCityAt: { value: new THREE.Vector4(0, 0, 0, 0) },
  /** Lamp light from above, see lamp-light.ts. */
  uLamps: { value: null as THREE.Texture | null },
  /** Middle x and z of that map, 1 / its width, and whether it is on. */
  uLampBox: { value: new THREE.Vector4(0, 0, 1, 0) },
  /** Haze: density at sea level and 1 / the height at which it thins out. */
  uAir: { value: new THREE.Vector2(1e-4, 1 / 1100) },
  /** Wind, gusts and clouds, see wind.ts. */
  ...windUniforms,
};

/** Random texels; bilinear sampling turns them into cheap, mip-mapped noise. */
export function noiseTexture() {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  let s = 1234567;
  for (let i = 0; i < data.length; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    data[i] = s >>> 24;
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * A net of foam that repeats every `size` pixels: 1 along the threads, falling
 * to 0 in the middle of each hole, so that a threshold makes it thick or thin.
 */
function foamNet(size: number, cells: number, random: () => number) {
  const spots = Float32Array.from({ length: cells * cells * 2 }, random);
  const net = new Float32Array(size * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const [u, v] = [(x / size) * cells, (y / size) * cells];
      const [i, j] = [Math.floor(u), Math.floor(v)];
      let [near, next] = [9, 9];
      for (let b = j - 1; b <= j + 1; b++)
        for (let a = i - 1; a <= i + 1; a++) {
          const k = ((b + cells) % cells) * cells + ((a + cells) % cells);
          const d = Math.hypot(a + spots[k * 2] - u, b + spots[k * 2 + 1] - v);
          if (d < near) [near, next] = [d, near];
          else if (d < next) next = d;
        }
      net[y * size + x] = Math.max(1 - (next - near) * 1.25, 0);
    }
  return net;
}

/** Tileable: slopes of water in red and green, clouds in blue, foam in alpha. */
export function waveTexture() {
  const size = 256;
  const trains: number[][] = [];
  let s = 77;
  const random = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
  for (let i = 0; i < 84; i++) {
    // Mostly downwind, with energy falling for shorter waves.
    const a = (random() - 0.5) * 2.4 + 0.6;
    const k = 2 + random() ** 1.7 * 44;
    const [kx, ky] = [Math.round(Math.cos(a) * k), Math.round(Math.sin(a) * k)];
    const n = Math.hypot(kx, ky) || 1;
    trains.push([kx, ky, random() * 6.28, 1 / n ** 1.25]);
  }
  const clouds = cloudSheet(size, random);
  const [wide, fine] = [foamNet(size, 9, random), foamNet(size, 23, random)];
  const data = new Uint8Array(size * size * 4);
  const turn = (Math.PI * 2) / size;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let [dx, dy] = [0, 0];
      for (const [kx, ky, p, a] of trains) {
        const c = Math.cos((kx * x + ky * y) * turn + p) * a;
        dx += c * kx;
        dy += c * ky;
      }
      data.set(
        [
          128 + dx * 20,
          128 + dy * 20,
          clouds[y * size + x] * 255,
          (wide[y * size + x] * 0.62 + fine[y * size + x] * 0.38) * 255,
        ].map((v) => Math.min(Math.max(v, 0), 255)),
        (y * size + x) * 4,
      );
    }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export const uniformsHead = /* glsl */ `
uniform float uTime, uNight, uDay;
uniform vec3 uSun, uSunColor, uSky, uHorizon, uSeaward, uDusk;
uniform highp sampler2D uNoise;
uniform vec2 uAir;
`;

export const noise = /* glsl */ `
float hash12(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
// Minutes after sunset only one room in twelve is lit of those that are at night:
// 1 to 2 % of all panes, dim and warm. EARLY is that share, for averages from afar;
// awake picks the rooms, by a random number of their own; early tints their light.
#define EARLY (uDusk.r > 0. ? .08 : 1.)
float awake(float on, float own) { return uDusk.r > 0. ? on * step(.92, own) : on; }
vec3 early(vec3 lamp) { return uDusk.r > 0. ? vec3(.74, .48, .25) : lamp; }
// Deep in the night, not at dusk.
#define LATE (uDusk.r > 0. ? 0. : uNight)
// Light of one room, measured on photographs of the lakes and Downtown: half of the
// rooms are dim, one in ten is bright. Homes shine from orange to yellow, some white
// or like a screen; offices mostly white with a touch of green or blue. "hue" and
// "power" are random numbers of the room.
vec3 roomLight(float hue, float power, float office) {
  vec3 warm = mix(vec3(1., .41, .09), vec3(1., .7, .28), fract(hue * 7.31));
  vec3 cold = mix(vec3(.82, 1., .78), vec3(.2, .68, 1.), fract(hue * 5.17));
  return mix(warm, cold, step(mix(.66, .16, office), hue)) * (.05 + .6 * power * power * power);
}
// Mean of that over many rooms.
vec3 roomsLight(float office) { return mix(vec3(.19, .12, .06), vec3(.11, .17, .18), office); }
// How strongly the disc of the sun glints in glass: not at all once it has set.
#define GLINT (uSun.y > 0. ? 1. - uNight : 0.)
vec4 noise4(vec2 p) { return texture2D(uNoise, p * .00390625); }
float vnoise(vec2 p) { return texture2D(uNoise, p * .00390625).r; }
// Box-filtered stripe: 1 inside [0, duty] of each unit cell.
float stripe(float x, float duty, float w) {
  w = max(w, 1e-4);
  float a = x - .5 * w, b = x + .5 * w;
  float ia = floor(a) * duty + min(fract(a), duty);
  float ib = floor(b) * duty + min(fract(b), duty);
  return clamp((ib - ia) / w, 0., 1.);
}
`;

/** Clear-sky radiance in a direction, without the sun disc or clouds. */
export const sky = /* glsl */ `
vec3 skyColor(vec3 d) {
  float h = max(d.y, 0.);
  // Dust keeps the lowest few degrees pale, warm over the desert in the
  // south-east and blue over the sea; above it the blue deepens fast.
  vec3 c = mix(uSeaward, uHorizon, smoothstep(-.8, .6, (d.x + d.z) * .7071));
  c = mix(c, uSky, 1. - exp(-h * 3. - h * h * 5.5));
  c *= 1. - .3 * smoothstep(.25, 1., h);
  float s = max(dot(d, uSun), 0.), s4 = s * s * s * s, s8 = s4 * s4;
  // After it has set, uDusk alone tells how the sky glows around that place.
  float up = uDusk.r > 0. ? 0. : smoothstep(-.12, .02, uSun.y);
  c += uSunColor * (s4 * s * .09 + s8 * s8 * s8 * .16 + pow(s, 220.) * .5) * up * (1. - uNight * .8);
  // Every pixel asks for the sky, so by day it does without dusk and night.
  // Over the place where the sun went down the sky is bright, cream at 10 degrees
  // and strong orange below 5, where long ways through dust swallow green and blue;
  // the last two degrees are even, or a thin stripe would glow on the horizon.
  if (uDusk.r > 0.) {
    float west = .5 + .5 * dot(normalize(d.xz + 1e-4), normalize(uSun.xz + 1e-4));
    west *= west;
    c += uDusk * exp(-h * 2.86) * west;
    c *= 1. - vec3(0., .64, .82) * exp(-max(h, .035) * 8.5) * west;
  }
  // City light caught by the dust at night.
  if (uNight > .99) c += vec3(.02, .015, .012) * exp(-h * 12.) + vec3(.008, .008, .009) * exp(-h * 2.5);
  return c;
}
`;

/**
 * Film response: deep shadows, straight in the mid-tones, soft in highlights.
 * Measured on photographs of the city at noon, see GRAPHICS.md.
 */
export const grade = /* glsl */ `
#ifdef TONE_MAPPING
vec3 grade(vec3 c) {
  c = max(c, 0.) * toneMappingExposure;
  float l = dot(c, vec3(.27, .62, .11));
  // After dark colours stay strong, in dim corners as well as in the lights: on 256
  // photographs a fifth of the picture has strong colours.
  float late = smoothstep(1.9, 2.2, toneMappingExposure);
  c = max(mix(vec3(l), c, mix(1.08 - .5 * smoothstep(.8, 4., l), 1.5 - .3 * smoothstep(2., 12., l), late)), 1e-5);
  c *= mix(vec3(.985, .99, 1.02), vec3(1.01, .995, .985), smoothstep(.02, .45, l));
  // Shade is deepened as a whole. Colour by colour it would turn sand blue-black
  // and the undersides of bridges orange; on photographs both are nearly grey.
  l = max(dot(c, vec3(.27, .62, .11)), 1e-5);
  c = mix(vec3(l), c, mix(.9 + .1 * smoothstep(.03, .22, l), 1., late));
  // At night a camera loses a little more in the dark than by day.
  float deep = mix(.5, .62, late);
  c *= mix(pow(min(l / .22, 1.), deep), 1., smoothstep(0., .22, l));
  vec3 high = .96 - .46 * exp(-2.174 * (c - .5));
  return mix(c, high, step(.5, c));
}
#endif
`;
export const graded = /* glsl */ `
  // One broken pixel would spread over a whole block of the water's mirror.
  if (!(dot(gl_FragColor.rgb, vec3(1.)) < 3000.)) gl_FragColor.rgb = vec3(0.);
#ifdef TONE_MAPPING
  gl_FragColor.rgb = grade(gl_FragColor.rgb);
#endif
`;

/**
 * Air between the eye and a point, `ray` metres away in the world: it takes
 * light out, blue first, and puts in the colour of the sky behind the point.
 * On a clear day the first two or three kilometres stay crisp, and the dust that
 * lies between closes in quickly beyond them.
 */
const air = /* glsl */ `
vec3 airLeft(vec3 ray) {
  float d = length(ray), y0 = max(cameraPosition.y, 0.) * uAir.y, dy = ray.y * uAir.y;
  float thin = abs(dy) > .002 ? (exp(-y0) - exp(-max(y0 + dy, 0.))) / dy : exp(-y0);
  // The dust comes from the desert: towards the open sea the air is cleaner.
  float dust = .8 + .25 * (ray.x + ray.z) / (d + 1.);
  return exp(-uAir.x * dust * d * d / (d + 8000.) * thin * vec3(.84, .95, 1.13));
}
vec3 airLight(vec3 ray, float left) {
  vec3 v = normalize(ray);
  // At dusk what is scattered in over a short way is cream, not yet as orange as
  // the horizon itself.
  return skyColor(normalize(vec3(v.x, max(v.y, 0.) + .012 + uDusk.g * .28 * left, v.z)));
}
`;
const airApplied = /* glsl */ `
{
  vec3 left_ = airLeft(vRay);
  // How much of this pixel is ambient light: only that is dimmed in corners.
#if defined(OPAQUE) && !defined(TONE_MAPPING)
  vec3 soft_ = reflectedLight.indirectDiffuse + reflectedLight.indirectSpecular;
  gl_FragColor.a = clamp(dot(soft_, vec3(1.)) / max(dot(gl_FragColor.rgb, vec3(1.)), 1e-4), 0., 1.) * left_.g;
#endif
  gl_FragColor.rgb = gl_FragColor.rgb * left_ + airLight(vRay, left_.g) * (1. - left_);
}
${graded}`;

/**
 * Up to three shadow maps: light 0 covers the street, light 1 the district and
 * light 2, on strong devices, the few metres around the viewer.
 */
const cascade = /* glsl */ `
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
#define SHADE(k) getShadow(directionalShadowMap[k], directionalLightShadows[k].shadowMapSize, 1., directionalLightShadows[k].shadowBias, directionalLightShadows[k].shadowRadius, vDirectionalShadowCoord[k])
float rimOf(vec3 c) { return max(abs(c.x - .5), abs(c.y - .5)); }
float cascadeShadow() {
  vec3 n = vDirectionalShadowCoord[0].xyz;
#if NUM_DIR_LIGHT_SHADOWS > 2
  vec3 c = vDirectionalShadowCoord[2].xyz;
  float q = directionalLightShadows[2].shadowIntensity > .5 ? smoothstep(.38, .48, rimOf(c)) : 1.;
  float s = q < 1. ? SHADE(2) : 1.;
  if (q <= 0.) return s;
#else
  float q = 1., s = 1.;
#endif
  float w = smoothstep(.44, .49, rimOf(n)), m = 1.;
  if (w < 1.) m = SHADE(0);
  if (w > 0.) {
    vec3 f = vDirectionalShadowCoord[1].xyz;
    float gone = smoothstep(.42, .495, rimOf(f));
    m = mix(m, mix(gone < 1. ? SHADE(1) : 1., 1., gone), w);
  }
  return mix(s, m, q);
}
#endif
`;

/**
 * Light from everywhere but the sun. The sky is brighter towards the sun and
 * along the horizon, and the ground throws back warm light from below.
 */
const ambient = /* glsl */ `
vec3 skyLight(HemisphereLight l, vec3 n) {
  vec3 w = inverseTransformDirection(n, viewMatrix);
  float up = w.y * .5 + .5, level = 1. - abs(w.y);
  vec3 c = mix(l.groundColor, l.skyColor, smoothstep(0., 1., up));
  float sunward = dot(w.xz, normalize(uSun.xz + 1e-4)) * step(0., uSun.y);
  // Sunlit paving lights up the undersides of balconies, eaves and bridges.
  c += l.groundColor * max(-w.y, 0.) * mix(1.4, .3, LATE);
  c += uSunColor * level * (.13 + .24 * sunward) * uDay * .8;
  // Ground in the shade gets light from the sunlit walls and sand around it.
  c += uSunColor * max(w.y, 0.) * .22 * uDay;
  return c * (1. + .12 * sunward * level) * gDim;
}
/** Rough surfaces still mirror the sky when seen at a flat angle. */
vec3 skySheen(vec3 n, vec3 toEye, float rough) {
  vec3 w = inverseTransformDirection(n, viewMatrix), v = inverseTransformDirection(toEye, viewMatrix);
  float flat_ = pow(1. - clamp(dot(w, v), 0., 1.), 5.);
  vec3 r = reflect(-v, w);
  float f = .02 + flat_ * mix(.55, .16, rough);
  vec3 s = mix(uHorizon, uSky, clamp(r.y * 1.6 + rough * .25, 0., 1.)) * (1. - uNight * .97) * uDay;
  // Low light lies on streets and paving that are looked at from a flat angle: the
  // mean of what skyColor shows up to 20 degrees above the horizon.
  if (uDusk.r > 0.) {
    float west = .5 + .5 * dot(normalize(r.xz + 1e-4), normalize(uSun.xz + 1e-4));
    west *= west;
    s = (mix(uHorizon, uSky, clamp(r.y * 1.6 + rough * .25, 0., 1.)) + uDusk * .65 * west) * (1. - vec3(0., .21, .27) * west);
  }
  return s * f * smoothstep(-.25, .1, r.y);
}
`;

/** Light of street lamps and shops at a point in the world with normal n. */
export const lampShader = /* glsl */ `
uniform sampler2D uLamps; uniform vec4 uLampBox;
/** Share of the city's glow that gets here: at night little of it is left high above the streets. */
float gDim = 1.;
/** Light of lamps on what they shine at, measured on pictures from moving cars. */
#define LAMPS (uDusk.r > 0. ? .8 : 1.3)
/** 1 where the lamp map tells the light, 0 beyond its rim. */
float lampReach(vec3 p) {
  if (uLampBox.w < .5) return 0.;
  vec2 l = abs(p.xz - uLampBox.xy) * uLampBox.z;
  return smoothstep(.5, .42, max(l.x, l.y));
}
vec3 lampLight(vec3 p, vec3 n) {
  float cover = lampReach(p);
  if (cover <= 0.) return vec3(0.);
  vec2 l = (p.xz - uLampBox.xy) * uLampBox.z + .5;
  l.y = 1. - l.y;
  vec4 c = textureLod(uLamps, l, 0.);
  float sum = dot(c.rgb, vec3(1.));
  if (sum < .002) return vec3(0.);
  // Lamps shine down: light ends a little above their heads.
  float h = p.y - c.a / sum;
  float below = smoothstep(13., 5., h) * smoothstep(-6., -2., h);
  float facing = max(n.y, 0.) + (1. - abs(n.y)) * .42;
#ifdef LAMP_SIDES
  vec2 e = vec2(4. * uLampBox.z, 0.);
  vec2 slope = vec2(dot(textureLod(uLamps, l + e.xy, 0.).rgb - textureLod(uLamps, l - e.xy, 0.).rgb, vec3(1.)),
                    dot(textureLod(uLamps, l - e.yx, 0.).rgb - textureLod(uLamps, l + e.yx, 0.).rgb, vec3(1.)));
  vec2 to = slope / (length(slope) + sum * .12);
  facing += (1. - abs(n.y)) * .5 * clamp(dot(n.xz, to), -.8, 1.);
#endif
  return c.rgb * facing * below * cover;
}
/**
 * What the lit ground and fronts around a place throw back at it, whichever way it
 * looks: hedges, trees, walls and the undersides of bridges keep their colours.
 */
vec3 strayLight(vec3 p) {
  float cover = lampReach(p);
  if (cover <= 0.) return vec3(0.);
  vec2 l = (p.xz - uLampBox.xy) * uLampBox.z + .5;
  l.y = 1. - l.y;
  // The mean over some twenty metres.
  vec4 c = textureLod(uLamps, l, log2(20. * uLampBox.z * float(textureSize(uLamps, 0).x)));
  float sum = dot(c.rgb, vec3(1.));
  if (sum < .002) return vec3(0.);
  float h = p.y - c.a / sum;
  return c.rgb * cover * exp(-max(h - 4., 0.) * .055) * smoothstep(-9., -3., h);
}
`;
const lights = THREE.ShaderChunk.lights_fragment_begin
  .replace("i < NUM_DIR_LIGHTS;", "i < 1;")
  .replace(
    /getDirectionalLightInfo\([^;]*;/,
    "$&\n    directLight.color *= gSunny;",
  )
  .replace(
    /directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^;]*;/,
    `#if NUM_DIR_LIGHT_SHADOWS > 1
      directLight.color *= receiveShadow ? cascadeShadow() : 1.;
    #endif`,
  )
  .replace(/getHemisphereLightIrradiance\(/g, "skyLight(");

/**
 * Meshes that are drawn in one go come and go in a grain of single pixels. Below
 * 1 so much of them is there already; above 2 so much is gone, which is just
 * where something else comes at the same time, see quarter.ts.
 */
const dissolve = /* glsl */ `
if (vColor.a != 1.) {
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  if (vColor.a < 1. ? grain >= vColor.a : grain < vColor.a - 2.) discard;
}`;

/** Set before any material is made: weak devices skip the finer points. */
export const shading = {
  /** Walls look up from which side the lamp light comes. */
  lampSides: true,
};

export interface Edits {
  vertexHead?: string;
  vertexNormal?: string;
  vertexMain?: string;
  fragmentHead?: string;
  color?: string;
  normal?: string;
  uniforms?: Record<string, THREE.IUniform>;
  /** Extra light for leaves, which have no sheen of the sky either. */
  leaves?: string;
  /** Position in the tile, for instances that place themselves. */
  place?: string;
  /**
   * Metres towards the sun at which shadows are looked up. Plants throw theirs
   * from a flat picture, which must not fall on themselves.
   */
  lift?: string;
  /**
   * How far the wind moves this point, in the coordinates of the mesh. Shadow
   * maps hold everything at rest, so shadows are looked up without it, unless
   * the slider is at its top, where the shadows of leaves move as well.
   */
  sway?: string;
  /**
   * Share of the depth range by which this point wins against faces in the
   * same plane. One step of the depth buffer is about 1.2e-7.
   */
  nearer?: string;
}

/** What each material was patched with, so that it can be made again elsewhere. */
export const recipes = new WeakMap<
  THREE.Material,
  { key: string; edits: Edits }
>();

/**
 * Extend a standard material. `color` may set diffuseColor, gRough, gMetal and
 * gGlow (light added on top, such as reflections).
 */
export function patch<T extends THREE.MeshStandardMaterial>(
  material: T,
  key: string,
  edits: Edits = {},
) {
  // Meshes drawn in one go each have a matrix of their own on top.
  const own = (code = "") => code.replaceAll("modelMatrix", "placed");
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, edits.uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <batching_vertex>",
        `#include <batching_vertex>
#ifdef USE_BATCHING
mat4 placed = modelMatrix * batchingMatrix;
#else
#define placed modelMatrix
#endif`,
      )
      .replace(
        "#include <common>",
        `#include <common>\nvarying vec3 vRay;\n${edits.vertexHead ?? ""}`,
      )
      .replace(
        "#include <beginnormal_vertex>",
        `#include <beginnormal_vertex>\n${own(edits.vertexNormal)}`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\n${own(edits.vertexMain)}`,
      )
      .replace(
        "#include <fog_vertex>",
        "vRay = mvPosition.xyz * mat3(viewMatrix);",
      );
    if (edits.lift)
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform vec3 uLight;")
        .replace(
          "#include <shadowmap_vertex>",
          `#include <shadowmap_vertex>
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
{
  vec4 lifted = vec4(worldPosition.xyz + uLight * (${edits.lift}), 1.);
  vDirectionalShadowCoord[0] = directionalShadowMatrix[0] * lifted;
  vDirectionalShadowCoord[1] = directionalShadowMatrix[1] * lifted;
}
#endif`,
        );
    if (edits.place)
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <project_vertex>",
          `vec4 mvPosition = modelViewMatrix * vec4(${edits.place}, 1.);
gl_Position = projectionMatrix * mvPosition;`,
        )
        .replace(
          "#include <worldpos_vertex>",
          `vec4 worldPosition = modelMatrix * vec4(${edits.place}, 1.);`,
        );
    if (edits.sway)
      shader.vertexShader = shader.vertexShader
        .replace(
          edits.place
            ? "vec4 mvPosition = modelViewMatrix"
            : "#include <project_vertex>",
          `vec3 sway_ = ${edits.sway}; transformed += sway_;\n$&`,
        )
        .replace(
          "#include <logdepthbuf_vertex>",
          "if (uMotion < 2.5) transformed -= sway_;\n#include <logdepthbuf_vertex>",
        );
    if (edits.nearer)
      shader.vertexShader = shader.vertexShader.replace(
        "#include <logdepthbuf_vertex>",
        `#include <logdepthbuf_vertex>
#ifdef USE_REVERSED_DEPTH_BUFFER
gl_Position.z += (${edits.nearer}) * .5 * gl_Position.w;
#else
gl_Position.z -= (${edits.nearer}) * gl_Position.w;
#endif`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\nvarying vec3 vRay;\n${shading.lampSides ? "#define LAMP_SIDES\n" : ""}${uniformsHead}${noise}${sky}${cloudShader}${air}${grade}${lampShader}${edits.fragmentHead ?? ""}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
${(shader as { batchingColor?: boolean }).batchingColor ? dissolve : ""}
float gRough = roughness, gMetal = metalness; vec3 gGlow = vec3(0.);
// Share of the lamp light that has to be made up, beyond the lamp map.
float gFar = LAMPS * uNight * (1. - lampReach(vRay + cameraPosition));
gSunny = cloudShade(vRay + cameraPosition);
${edits.color ?? ""}`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        "float roughnessFactor = gRough;",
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
        `#include <emissivemap_fragment>
totalEmissiveRadiance += gGlow;
if (uNight > .2) totalEmissiveRadiance += diffuseColor.rgb * (LAMPS * uNight * uNight) * (lampLight(vRay + cameraPosition, inverseTransformDirection(normal, viewMatrix)) + .8 * LATE * strayLight(vRay + cameraPosition));`,
      )
      .replace("#include <lights_fragment_begin>", lights)
      .replace(
        "#include <lights_fragment_end>",
        `#include <lights_fragment_end>
${edits.leaves ?? "reflectedLight.indirectSpecular += skySheen(normal, geometryViewDir, roughnessFactor);"}`,
      )
      .replace(
        "#include <shadowmap_pars_fragment>",
        `#include <shadowmap_pars_fragment>\n${cascade}${ambient}`,
      )
      .replace("#include <fog_fragment>", "")
      .replace("#include <tonemapping_fragment>", airApplied);
  };
  material.customProgramCacheKey = () => key;
  recipes.set(material, { key, edits });
  return material;
}
