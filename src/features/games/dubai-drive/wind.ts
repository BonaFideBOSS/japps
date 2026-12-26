// One wind for the whole city: a gentle north-westerly off the sea, whose gusts
// run over water, grass, palms and flags as the same fronts. Everything here
// follows from the clock alone, so shaders, sounds and tests agree on it.
import { Vector4 } from "three";

/** Towards the south-east: x points east and z south. */
const DOWN = [Math.SQRT1_2, Math.SQRT1_2] as const;
/** Metres per second at which gusts travel. */
export const PACE = 6.5;

/** Slow changes of speed and direction: share, radians per second, start. */
const ALONG = [
  [0.16, 0.021, 1.1],
  [0.1, 0.057, 4],
] as const;
const ACROSS = [
  [0.15, 0.0131, 0.4],
  [0.09, 0.043, 2.2],
] as const;

/**
 * Three trains of waves make up the gusts, 60 to 150 m from front to front and
 * a little askew, so that no front is straight or comes twice.
 */
const train = (length: number, askew: number, share: number) => {
  const a = Math.PI / 4 + askew;
  return [Math.cos(a) / length, Math.sin(a) / length, share] as const;
};
export const TRAINS = [
  train(97, 0.12, 0.43),
  train(61, -0.5, 0.31),
  train(152, 0.62, 0.26),
] as const;

/** A wave like a sine, -1 to 1 once in every turn, for far less work. */
const wave = (turn: number) => {
  const t = Math.abs((((turn % 1) + 1) % 1) * 2 - 1);
  return t * t * (6 - 4 * t) - 1;
};
const sum = (
  list: readonly (readonly [number, number, number])[],
  of: (share: number, rate: number, start: number) => number,
) => list.reduce((all, item) => all + of(...item), 0);
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(Math.max((v - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

export interface Breeze {
  /** Where the wind blows to; the two make a vector of length one. */
  x: number;
  z: number;
  /** 1 on a usual afternoon, about half of it at night. */
  strength: number;
  /** How far the gusts have travelled, in metres. */
  gone: [number, number];
}

/** The wind over the open city after so many seconds. */
export function breeze(seconds: number, night: number): Breeze {
  const along = 1 + sum(ALONG, (s, w, p) => s * Math.sin(w * seconds + p));
  const across = sum(ACROSS, (s, w, p) => s * Math.sin(w * seconds + p));
  // The same, added up over time.
  const way =
    seconds +
    sum(
      ALONG,
      (s, w, p) => (s / w) * (Math.cos(p) - Math.cos(w * seconds + p)),
    );
  const drift = sum(
    ACROSS,
    (s, w, p) => (s / w) * (Math.cos(p) - Math.cos(w * seconds + p)),
  );
  const [u, v] = DOWN;
  const length = Math.hypot(along, across);
  return {
    x: (u * along - v * across) / length,
    z: (v * along + u * across) / length,
    strength: length * (1 - 0.48 * night),
    gone: [PACE * (u * way - v * drift), PACE * (v * way + u * drift)],
  };
}

/** Wind direction, strength, and how far things may sway: 0 holds them still. */
const uWind = { value: new Vector4(...DOWN, 1, 1) };
/** Where the three trains of gusts are, and the time since the start. */
const uGust = { value: new Vector4() };
/** Metres the clouds have drifted, their cover, and 1 where they shade. */
const uCloud = { value: new Vector4(0, 0, 1, 1) };
/** How much moves, 0 to 3, see `motion` in quality.ts. */
const uMotion = { value: 2 };
/** 1 where the viewer has open desert around, 0 in the city. */
const uDust = { value: 0 };
export const windUniforms = { uWind, uGust, uCloud, uMotion, uDust };

/**
 * For people who prefer little motion: nothing sways, and the clock of water,
 * sky and fountains runs at the pace that is returned.
 */
export function rest(still: boolean) {
  uWind.value.w = still ? 0 : 1;
  return still ? 0.3 : 1;
}

/** Clouds sail with a stronger wind, 1400 m up. */
export const DECK = 1400;
const ALOFT = 1.35;

/**
 * What lies around the viewer: `built` is the mean height of the buildings on
 * each square metre, `inland` the metres from the coast. Streets are calmer
 * than the open shore, and only the desert has sand to spare.
 */
export const around = { built: 0, inland: 0 };
let shelter = 0;

/**
 * Moves the wind on; called once per frame. Clouds are only drawn from below:
 * they thin out as the viewer climbs to them, with their shadows.
 */
export function blow(seconds: number, night: number, altitude = 0) {
  const { x, z, strength, gone } = breeze(seconds, night);
  uWind.value.x = x;
  uWind.value.y = z;
  // Eased, so that nothing starts or stops at the border of a square.
  const ease = 1 - Math.exp(-Math.max(seconds - uGust.value.w, 0) * 0.5);
  const calm =
    0.36 * smooth(1, 9, around.built) * (1 - smooth(40, 180, altitude)) -
    0.16 * (1 - smooth(-500, 2500, around.inland));
  shelter += (calm - shelter) * ease;
  const sand = 1 - smooth(0.03, 0.5, around.built);
  uDust.value += (sand - uDust.value) * ease;
  uWind.value.z = strength * (1 - shelter);
  const turn = (k: number) =>
    (TRAINS[k][0] * gone[0] + TRAINS[k][1] * gone[1]) % 1;
  uGust.value.set(turn(0), turn(1), turn(2), seconds);
  uCloud.value.x = gone[0] * ALOFT;
  uCloud.value.y = gone[1] * ALOFT;
  uCloud.value.z = 1 - smooth(500, 1200, altitude);
  uCloud.value.w = night < 1 && uMotion.value ? uCloud.value.z : 0;
}

/** Strength of the wind at a place right now, gusts included; about 0.3 to 1.5. */
export function gustAt(x: number, z: number) {
  const { x: a, y: b, z: c } = uGust.value;
  const s = [a, b, c].reduce(
    (all, phase, i) =>
      all + wave(TRAINS[i][0] * x + TRAINS[i][1] * z - phase) * TRAINS[i][2],
    0,
  );
  return uWind.value.z * (0.35 + 0.9 * smooth(-0.6, 0.9, s));
}

const f = (v: number) => v.toFixed(7);
/** The same for shaders: `gustAt` with a place on the ground. */
export const windShader = /* glsl */ `
uniform vec4 uWind, uGust;
vec4 wave4(vec4 turn) { vec4 t = abs(fract(turn) * 2. - 1.); return t * t * (6. - 4. * t) - 1.; }
float gustAt(vec2 p) {
  vec3 w = wave4(vec4(${TRAINS.map(([x, z]) => `dot(p, vec2(${f(x)}, ${f(z)}))`).join()}, 0.) - vec4(uGust.xyz, 0.)).xyz;
  return uWind.z * (.35 + .9 * smoothstep(-.6, .9, dot(w, vec3(${TRAINS.map((t) => f(t[2])).join()}))));
}
`;

/**
 * Sand that runs low over the ground in a gust: long, thin, winding streaks.
 * `px` is the width of a pixel there; from afar nothing of it is left to see.
 */
export const sandShader = /* glsl */ `
uniform float uDust;
float sandAt(vec2 p, float px) {
  if (px > .4 || uMotion < .5) return 0.;
  float gust = smoothstep(.72, 1.2, gustAt(p));
  if (gust <= 0.) return 0.;
  vec2 q = vec2(p.x + p.y, p.y - p.x) * .7071;
  q.x -= uTime * 4.2;
  // Bent by soft curves: a coarse picture would fold all streaks along the same lines.
  float sway = noise4(q * vec2(.011, .007)).b * 9.;
  q.y += sin(q.x * .13 + sway) * 2.1 + sin(q.x * .31 - sway * 1.7) * .8;
  float s = noise4(q * vec2(.21, 2.1)).g * .6 + noise4(q * vec2(.63, 5.7)).r * .4;
  // Here and there a gust has sand to carry, not on every road at once.
  float patches = smoothstep(.5, .74, noise4(p * .0047 + 3.).r * .7 + noise4(p * .019).g * .3);
  return smoothstep(.56, .88, s) * gust * patches * smoothstep(.4, .08, px);
}
`;

/** Metres after which the pattern of clouds comes again. */
const SHEET = 32000;
/**
 * How dense the clouds of the sheet are, 0 to 1, as a picture that repeats:
 * clouds of half a kilometre that gather in loose groups. One look into it per
 * pixel is all that sky and ground need.
 */
export function cloudSheet(size: number, random: () => number) {
  const field = (cells: number) => {
    const knots = Float32Array.from({ length: cells * cells }, random);
    const at = (a: number, b: number) =>
      knots[((b + cells) % cells) * cells + ((a + cells) % cells)];
    return (x: number, y: number) => {
      const [u, v] = [x * cells, y * cells];
      const [i, j] = [Math.floor(u), Math.floor(v)];
      const [f, g] = [smooth(0, 1, u - i), smooth(0, 1, v - j)];
      const low = at(i, j) + (at(i + 1, j) - at(i, j)) * f;
      const high = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * f;
      return low + (high - low) * g;
    };
  };
  const [one, across, along, group] = [54, 54, 54, 13].map(field);
  const out = new Float32Array(size * size);
  for (let k = 0; k < out.length; k++) {
    const [x, y] = [(k % size) / size, Math.floor(k / size) / size];
    const [dx, dy] = [across, along].map((f) => (f(x, y) - 0.5) * 0.028);
    out[k] = group(x + dx, y + dy) * 0.52 + one(x, y) * 0.48;
  }
  return out;
}

/**
 * Small fair-weather clouds on one level sheet: few over the city, more over the
 * desert, none out at sea. The sky draws them and the ground lies in their shade.
 */
export const cloudShader = /* glsl */ `
uniform vec4 uCloud; uniform vec3 uLight; uniform float uMotion;
#ifndef HAS_WAVES
#define HAS_WAVES
uniform highp sampler2D uWaves;
#endif
/** Thickness of the clouds over a place: below 0 in the clear, 1 to 3 inside. */
float cloudAt(vec2 p) {
  float inland = smoothstep(-3500., 24000., dot(p, vec2(.7071)));
  return (textureLod(uWaves, (p - uCloud.xy) * (1. / ${SHEET}.), 0.).b - .765 + .115 * inland + .5 * uRain.y) * 9. * uCloud.z;
}
/** Share of the sun that small clouds let through to this pixel. */
float gSunny = 1.;
float cloudShade(vec3 p) {
  if (uCloud.w <= 0.) return 1.;
  vec2 at = p.xz + uLight.xz / max(uLight.y, .1) * (${DECK}. - p.y);
  return 1. - .72 * uCloud.w * smoothstep(-.1, 1.3, cloudAt(at));
}
`;
