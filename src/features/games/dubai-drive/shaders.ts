// Shader building blocks shared by every material: noise, sky, haze, tone
// mapping and the two-cascade sun shadow.
import * as THREE from "three";

/** Uniforms shared by every material and updated once per frame. */
export const shared = {
  uTime: { value: 0 },
  /** 0 by day, 1 at night. */
  uNight: { value: 0 },
  uSun: { value: new THREE.Vector3(0, 1, 0) },
  uSunColor: { value: new THREE.Color("#fff1dc") },
  uSky: { value: new THREE.Color("#8fb8d8") },
  uHorizon: { value: new THREE.Color("#dcd6c8") },
  /** Brightness of sunlit surroundings, used by reflections. */
  uDay: { value: 1 },
  uNoise: { value: null as THREE.Texture | null },
  uWaves: { value: null as THREE.Texture | null },
  /** The city as still water shows it, see still-water.ts. */
  uMirror: { value: null as THREE.Texture | null },
  uMirrorView: { value: new THREE.Matrix4() },
  uMirrorOn: { value: 0 },
  /** Close-up surface textures, see detail.ts. */
  uDetail: { value: null as THREE.Texture | null },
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

/** Tileable water: slopes in red and green, height in blue. */
export function waveTexture() {
  const size = 128;
  const trains: number[][] = [];
  let s = 77;
  const random = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
  for (let i = 0; i < 46; i++) {
    // Mostly downwind, with energy falling for shorter waves.
    const a = (random() - 0.5) * 2.4 + 0.6;
    const k = 2 + random() ** 1.6 * 26;
    const [kx, ky] = [Math.round(Math.cos(a) * k), Math.round(Math.sin(a) * k)];
    const n = Math.hypot(kx, ky) || 1;
    trains.push([kx, ky, random() * 6.28, 1 / n ** 1.25]);
  }
  const data = new Uint8Array(size * size * 4);
  const turn = (Math.PI * 2) / size;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      let [dx, dy, h] = [0, 0, 0];
      for (const [kx, ky, p, a] of trains) {
        const t = (kx * x + ky * y) * turn + p;
        const c = Math.cos(t) * a;
        dx += c * kx;
        dy += c * ky;
        h += Math.sin(t) * a;
      }
      data.set(
        [128 + dx * 26, 128 + dy * 26, 128 + h * 60, 255].map((v) =>
          Math.min(Math.max(v, 0), 255),
        ),
        (y * size + x) * 4,
      );
    }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export const uniformsHead = /* glsl */ `
uniform float uTime, uNight, uDay;
uniform vec3 uSun, uSunColor, uSky, uHorizon;
uniform highp sampler2D uNoise;
`;

export const noise = /* glsl */ `
float hash12(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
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
  // Dust keeps the lowest few degrees pale; the blue deepens slowly above.
  vec3 c = mix(uHorizon, uSky, 1. - exp(-h * 3.4 - h * h * 3.));
  c *= 1. - .3 * smoothstep(.25, 1., h);
  float s = max(dot(d, uSun), 0.);
  float up = smoothstep(-.12, .02, uSun.y);
  float low = 1. - smoothstep(.1, .5, uSun.y);
  c += uSunColor * (pow(s, 5.) * .09 + pow(s, 24.) * .16 + pow(s, 220.) * .5) * up * (1. - uNight * .8);
  // At dusk the glow hugs the horizon around the sun.
  float side = max(dot(normalize(d.xz + 1e-4), normalize(uSun.xz + 1e-4)), 0.);
  c += uSunColor * low * up * side * side * exp(-h * 7.) * .34 * (1. - step(.99, uNight));
  // City light caught by the dust at night.
  return c + (vec3(.017, .012, .008) * exp(-h * 14.) + vec3(.006, .006, .007) * exp(-h * 2.5)) * step(.99, uNight);
}
`;

/** Film response: straight in the mid-tones, soft in toe and highlights. */
export const grade = /* glsl */ `
#ifdef TONE_MAPPING
vec3 grade(vec3 c) {
  c = max(c, 0.) * toneMappingExposure;
  float l = dot(c, vec3(.27, .62, .11));
  c = mix(vec3(l), c, 1.05 - .4 * smoothstep(.8, 4., l));
  c *= mix(vec3(.95, .985, 1.05), vec3(1.015, 1., .975), smoothstep(.02, .45, l));
  vec3 toe = .22 * pow(max(c, 1e-5) / .22, vec3(1.22));
  vec3 high = 1. - .468 * exp(-2.137 * (c - .532));
  c = mix(toe, c, smoothstep(0., .22, c));
  return mix(c, high, step(.532, c));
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

/** Distance haze: takes the colour of the sky behind it, brighter sunwards. */
const hazeVertex = /* glsl */ `
#ifdef USE_FOG
  varying vec3 vHaze;
#endif
`;
const hazeFragment = /* glsl */ `
#ifdef USE_FOG
{
  float hd = length(vHaze);
  vec3 hv = vHaze / max(hd, 1e-3);
  float hs = pow(max(dot(hv, uHazeDir), 0.), 6.);
  // Near haze scatters blue; the far distance fades into the horizon.
  vec3 hf = 1. - exp(-hd * fogDensity * vec3(.72, .86, 1.08));
  vec3 hc = mix(uHazeSky, fogColor, smoothstep(.1, .85, hf.g)) + uHazeSun * hs;
  gl_FragColor.rgb = mix(gl_FragColor.rgb, hc, hf);
}
#endif
`;
/** Two cascades: light 0 is sharp, light 1 only lends its wider shadow map. */
const cascade = /* glsl */ `
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
float cascadeShadow() {
  vec3 n = vDirectionalShadowCoord[0].xyz, f = vDirectionalShadowCoord[1].xyz;
  float w = smoothstep(.44, .49, max(abs(n.x - .5), abs(n.y - .5)));
  float s = 1.;
  if (w < 1.) s = getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, 1., directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]);
  if (w > 0.) {
    float gone = smoothstep(.42, .495, max(abs(f.x - .5), abs(f.y - .5)));
    float g = getShadow(directionalShadowMap[1], directionalLightShadows[1].shadowMapSize, 1., directionalLightShadows[1].shadowBias, directionalLightShadows[1].shadowRadius, vDirectionalShadowCoord[1]);
    s = mix(s, mix(g, 1., gone), w);
  }
  return s;
}
#endif
`;
const lights = THREE.ShaderChunk.lights_fragment_begin
  .replace("i < NUM_DIR_LIGHTS;", "i < 1;")
  .replace(
    /directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^;]*;/,
    `#if NUM_DIR_LIGHT_SHADOWS > 1
      directLight.color *= receiveShadow ? cascadeShadow() : 1.;
    #endif`,
  );

/** Extra haze uniforms, merged into every fogged material. */
export const haze = {
  uHazeSun: { value: new THREE.Color(0, 0, 0) },
  uHazeDir: { value: new THREE.Vector3(0, 1, 0) },
  uHazeSky: { value: new THREE.Color("#9fb6c8") },
};

export interface Edits {
  vertexHead?: string;
  vertexNormal?: string;
  vertexMain?: string;
  fragmentHead?: string;
  color?: string;
  normal?: string;
  uniforms?: Record<string, THREE.IUniform>;
}

/**
 * Extend a standard material. `color` may set diffuseColor, gRough, gMetal and
 * gGlow (light added on top, such as reflections).
 */
export function patch<T extends THREE.MeshStandardMaterial>(
  material: T,
  key: string,
  edits: Edits = {},
) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, haze, edits.uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <fog_pars_vertex>", hazeVertex)
      .replace(
        "#include <fog_vertex>",
        `#ifdef USE_FOG
  vHaze = mvPosition.xyz * mat3(viewMatrix);
#endif`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <fog_pars_fragment>",
        `#ifdef USE_FOG
  varying vec3 vHaze; uniform vec3 fogColor, uHazeSun, uHazeDir, uHazeSky; uniform float fogDensity;
#endif`,
      )
      .replace("#include <fog_fragment>", hazeFragment)
      .replace("#include <tonemapping_fragment>", graded)
      .replace("#include <lights_fragment_begin>", lights)
      .replace(
        "#include <shadowmap_pars_fragment>",
        `#include <shadowmap_pars_fragment>\n${cascade}`,
      );
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>\n${edits.vertexHead ?? ""}`,
      )
      .replace(
        "#include <beginnormal_vertex>",
        `#include <beginnormal_vertex>\n${edits.vertexNormal ?? ""}`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\n${edits.vertexMain ?? ""}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\n${uniformsHead}${noise}${sky}${grade}${edits.fragmentHead ?? ""}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
float gRough = roughness, gMetal = metalness; vec3 gGlow = vec3(0.);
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
        "#include <emissivemap_fragment>\ntotalEmissiveRadiance += gGlow;",
      );
  };
  material.customProgramCacheKey = () => key;
  return material;
}
