// Weather and seasons. Dubai knows five kinds that matter: clear winter days, a few
// mornings on which fog lies between the towers, some days of rain, storms that bring
// dust out of the desert, and the white haze of a summer with the sun overhead.
import * as THREE from "three";
import type { Weather } from "./weathers";
import { windUniforms } from "./wind";

export const weatherUniforms = {
  /** Fog on the ground: strength per metre, height of its top, depth of its rim, 1 if any. */
  uFog: { value: new THREE.Vector4(0, 100, 16, 0) },
  /** Light that the fog sends to the eye. */
  uFogColor: { value: new THREE.Color(0) },
  /** Wetness of the ground, cover of rain clouds, light of a flash, strength of the rain. */
  uRain: { value: new THREE.Vector4(0, 0, 0, 0) },
};

/** What the weather changes about the light of a time of day, see `suns` in world.ts. */
interface Light {
  elevation: number;
  azimuth: number;
  sun: string;
  power: number;
  sky: string;
  horizon: string;
  seaward: string;
  dusk?: [number, number, number];
  ambient: number;
  shade: string;
  bounce: string;
  night: number;
  exposure: number;
  haze: number;
}

/** The same at noon; other times keep their own mood and are tinted by it. */
const noon: Record<
  Exclude<Weather, "clear">,
  Omit<Light, "night" | "dusk"> & {
    /** Strength of ground fog per metre, and how much of the sky is covered. */
    fog?: number;
    cover?: number;
  }
> = {
  // The sun is up for an hour; it reaches the street only as white light from all sides.
  fog: {
    ...{ elevation: 17, azimuth: 127, sun: "#ffe2bd", power: 5 },
    ...{ sky: "#6f9bc9", horizon: "#ece5db", seaward: "#dcdfe0" },
    ...{ ambient: 1.05, shade: "#f1f2f2", bounce: "#a39c92" },
    ...{ exposure: 0.88, haze: 2.4e-4, fog: 0.016 },
  },
  rain: {
    ...{ elevation: 41, azimuth: 222, sun: "#dde4ec", power: 0.42 },
    ...{ sky: "#77828c", horizon: "#a3aaaf", seaward: "#98a2a9" },
    ...{ ambient: 1.12, shade: "#dde4ea", bounce: "#6a6966" },
    ...{ exposure: 0.95, haze: 1.5e-3, cover: 1 },
  },
  dust: {
    ...{ elevation: 41, azimuth: 222, sun: "#ffd3a0", power: 1.5 },
    ...{ sky: "#bfa27a", horizon: "#cbad86", seaward: "#c6aa84" },
    ...{ ambient: 1.2, shade: "#e4ccaa", bounce: "#ac875c" },
    ...{ exposure: 0.88, haze: 1.25e-2 },
  },
  summer: {
    ...{ elevation: 76, azimuth: 205, sun: "#fff3e2", power: 6.7 },
    ...{ sky: "#6f9fca", horizon: "#dcd8d0", seaward: "#cdd5da" },
    ...{ ambient: 0.86, shade: "#f0f2f5", bounce: "#ab9a80" },
    ...{ exposure: 0.86, haze: 5.2e-4 },
  },
};

const [mine, theirs] = [new THREE.Color(), new THREE.Color()];
const bright = (c: THREE.Color) => c.r * 0.27 + c.g * 0.62 + c.b * 0.11;

/** A colour of this hour in the tint of the weather, as bright as the hour is. */
function tinted(hour: string, clear: string, weather: string, share: number) {
  mine.set(hour);
  theirs.set(clear);
  const level = bright(mine) / Math.max(bright(theirs), 1e-4);
  theirs.set(weather).multiplyScalar(level);
  return `#${mine.lerp(theirs, share).getHexString()}`;
}

/** The light of an hour under a certain weather; `clear` is the light of a clear noon. */
export function under<L extends Light>(hour: L, clear: L, weather: Weather): L {
  const { uFog, uFogColor, uRain } = weatherUniforms;
  const change = weather === "clear" ? null : noon[weather];
  uFog.value.set(change?.fog ?? 0, 100, 16, change?.fog ? 1 : 0);
  uRain.value.set(
    change?.cover ?? 0,
    change?.cover ?? 0,
    0,
    change?.cover ?? 0,
  );
  if (!change) return hour;
  const day = hour === clear;
  const { fog, cover = 0, ...light } = change;
  const share = weather === "summer" ? 0.4 : 0.8;
  const tint = (key: "sky" | "horizon" | "seaward" | "shade" | "bounce") =>
    tinted(hour[key], clear[key], light[key], share);
  const made = day
    ? { ...hour, ...light }
    : {
        ...hour,
        sky: tint("sky"),
        horizon: tint("horizon"),
        seaward: tint("seaward"),
        shade: tint("shade"),
        bounce: tint("bounce"),
        power: (hour.power * light.power) / clear.power,
        ambient: hour.ambient * Math.min(light.ambient / clear.ambient, 1.35),
        haze: Math.max(hour.haze, light.haze * 0.8),
        ...(hour.dusk && {
          dusk: hour.dusk.map(
            (v, k) =>
              v *
              (1 - 0.86 * cover) *
              (weather === "dust" ? [1, 0.8, 0.5][k] : 1),
          ) as [number, number, number],
        }),
      };
  if (fog) {
    uFogColor.value.set(made.horizon);
    // By night only the lamps light it, see `fogLight`.
    if (hour.night === 1) uFogColor.value.multiplyScalar(1.1);
  }
  return made;
}

/** Ground fog and wet ground, for all materials and the sky. */
export const weatherShader = /* glsl */ `
uniform vec4 uFog; uniform vec3 uFogColor;
/** Height of the top of the fog, which rolls slowly over the city. */
float fogTop(vec2 p) {
  vec2 q = (p - uCloud.xy * .3) * .0021;
  return uFog.y + (noise4(q).r - .5) * 95. + (noise4(q * 3.7 + 5.).g - .5) * 26.;
}
/** Fog between its top and a height; below the top it is even, above it thins out. */
float fogUpTo(float y, float top) {
  return y < top ? y - top : uFog.z * (1. - exp((top - y) / uFog.z));
}
/** Share of the light that comes through the fog along a ray from the eye. */
float fogLeft(vec3 ray) {
  float y = cameraPosition.y, top = fogTop(cameraPosition.xz + ray.xz);
  float thick = abs(ray.y) > .4
    ? (fogUpTo(y + ray.y, top) - fogUpTo(y, top)) / ray.y
    : y < top ? 1. : exp((top - y) / uFog.z);
  return exp(-uFog.x * length(ray) * thick);
}
/** The same for the sky, which has no end. */
float fogBefore(vec3 d) {
  float top = fogTop(cameraPosition.xz + d.xz * 900.);
  return exp(-uFog.x * (uFog.z - fogUpTo(cameraPosition.y, top)) / max(d.y, .0012));
}
/** Share of the sun that still gets down to a height. */
float fogSun(vec3 p) {
  return exp(-uFog.x * (uFog.z - fogUpTo(p.y, fogTop(p.xz))) / max(uLight.y, .12));
}
/** What the fog sends back: brightest at its top and towards the sun. */
vec3 fogLight(vec3 ray) {
  vec3 v = normalize(ray);
  float high = clamp(cameraPosition.y / uFog.y, 0., 1.);
  float sunward = uSun.y > 0. ? pow(max(dot(v, uSun), 0.), 5.) : 0.;
  vec2 far = cameraPosition.xz + v.xz * min(length(ray), 4000.);
  // From above its rolling top is lit on one side and shaded on the other.
  float swell = 1.;
  if (high > .9) {
    vec2 q = (far - uCloud.xy * .3) * .0021;
    swell = .93 + 2.2 * (noise4(q * 1.7).r - noise4(q * 1.7 + normalize(uLight.xz + 1e-4) * .09).r) + .14 * (noise4(q * 6.).g - .5);
  }
  return uFogColor * (mix(.7, 1.04, high * high) * swell + .55 * sunward * (1. - uNight));
}
`;

/** Streaks of falling rain around the eye: one draw call, placed by the shader. */
export class Rain {
  readonly mesh: THREE.Mesh<
    THREE.InstancedBufferGeometry,
    THREE.ShaderMaterial
  >;
  private strike = 0;
  private wait = 6;

  constructor(drops = 9000) {
    const shape = new THREE.InstancedBufferGeometry();
    shape.setAttribute(
      "position",
      new THREE.BufferAttribute(
        new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]),
        3,
      ),
    );
    shape.setIndex([0, 1, 2, 0, 2, 3]);
    const seeds = new Float32Array(drops * 4);
    // Spread by a small generator of its own, the same in every session.
    let state = 20261225;
    for (let i = 0; i < seeds.length; i++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      seeds[i] = state / 4294967296;
    }
    shape.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 4));
    shape.instanceCount = drops;
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color("#cfd8e0") },
        uShare: { value: 0.5 },
        uPixel: { value: 0.0012 },
        uWind: windUniforms.uWind,
      },
      vertexShader: /* glsl */ `
attribute vec4 aSeed; uniform float uTime, uPixel; uniform vec4 uWind;
varying float vShare; varying float vAlong;
void main() {
  const vec3 BOX = vec3(34., 22., 34.);
  vec3 fall = vec3(uWind.x * uWind.z * 2.6, -8.6 - 1.8 * aSeed.w, uWind.y * uWind.z * 2.6);
  vec3 at = mod(aSeed.xyz * BOX + fall * uTime - cameraPosition, BOX) - BOX * .5 + cameraPosition;
  vec3 way = normalize(fall), eye = cameraPosition - at;
  vec3 side = normalize(cross(way, eye));
  float far = length(eye), wide = max(.0028, far * uPixel * .62);
  vShare = min(.0035 / wide * 2., .7) * smoothstep(17., 11., far) * smoothstep(.35, 1.2, far);
  vAlong = position.y;
  gl_Position = projectionMatrix * viewMatrix * vec4(at + side * position.x * wide - way * position.y * (.24 + .2 * aSeed.w), 1.);
}`,
      fragmentShader: /* glsl */ `
uniform vec3 uColor; uniform float uShare; varying float vShare; varying float vAlong;
void main() {
  gl_FragColor = vec4(uColor, uShare * vShare * smoothstep(0., .3, vAlong) * smoothstep(1., .6, vAlong));
  #include <colorspace_fragment>
}`,
    });
    this.mesh = new THREE.Mesh(shape, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 20;
    this.mesh.visible = false;
  }

  /** `light` is the brightness of the drops against the sky or the lamps. */
  set(on: boolean, light: number) {
    this.mesh.visible = on;
    const { uniforms } = this.mesh.material;
    uniforms.uColor.value.set("#cfd8e0").multiplyScalar(light);
  }

  /** Called for every frame; returns the light of a flash, 0 to 1. */
  update(clock: number, dt: number, pixel: number, still: boolean) {
    if (!this.mesh.visible) return 0;
    const { uniforms } = this.mesh.material;
    uniforms.uTime.value = still ? 0 : clock;
    uniforms.uPixel.value = pixel;
    if (still) return 0;
    // Now and then lightning, two or three beats long, far away.
    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait = 14 + 26 * Math.random();
      this.strike = 0.55;
    }
    this.strike = Math.max(this.strike - dt, 0);
    const t = 0.55 - this.strike;
    return this.strike > 0
      ? Math.max(Math.exp(-t * 16), 0.7 * Math.exp(-Math.abs(t - 0.22) * 22))
      : 0;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
