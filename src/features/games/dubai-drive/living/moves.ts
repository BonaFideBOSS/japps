// How the machines of building sites move: worked out from the clock alone, by
// the graphics card for the picture and once more here for sounds and tests.
//
// A trip of a tower crane: a load is tied on in the yard, goes up, swings over
// while the hook runs along the jib, is set down on the top floor, and the crane
// comes back for the next one. Speeds are those of real cranes of 250 to 400
// metre-tons: up 1.15 m/s, down 1.7 m/s, half a turn a minute, trolley 0.7 m/s.
// At night, in rain and in a dust storm nobody works: the brake of the turntable is
// open and all jibs point down the wind like weather vanes.

/** Seconds: loading, setting down, the last metres to the floor, the slew. */
export const TRIP = { load: 24, set: 46, drop: 13, way: 60, pause: 10 };
/** Metres per second of the hook with and without a load. */
const [UP, DOWN] = [1.15, 1.7];
/** Degrees per second at full speed; three make half a turn a minute. */
const TURNING = 3;
/** Metres per second along the jib. */
const TROLLEY = 0.7;
/** Metres of the slings between the hook and what hangs on it. */
export const SLING = 4.4;

/** Whether all sites rest: one rule for cranes, hoists, welders and their sounds. */
export const rests = (night: boolean, rain: number, dust: number) =>
  night || rain > 0.3 || dust > 0.5;

const fract = (v: number) => v - Math.floor(v);
const clamp = (v: number, low: number, high: number) =>
  Math.min(Math.max(v, low), high);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** From 0 to 1 within so many seconds, gathering way and slowing down. */
export function ride(t: number, long: number, soft = 6) {
  const u = clamp(t / long, 0, 1);
  const a = Math.min(soft / long, 0.5);
  const v = Math.min(u, 1 - u);
  const e = (v < a ? (0.5 * v * v) / a : v - 0.5 * a) / (1 - a);
  return u < 0.5 ? e : 1 - e;
}
/** Four random numbers of one trip. */
const chance = (k: number, seed: number) =>
  [0.754877, 0.569841, 0.438579, 0.330598].map((s, i) =>
    fract(Math.sin((k + 1) * (12.9898 + i * 7.13) + seed * 78.233) * 437.5 + s),
  );

/** A number between 0 and 1 that belongs to a place. */
export const seedOf = ([x, z]: readonly [number, number]) =>
  fract(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453);

/** Whether the arc of a welder burns at a moment, as in flashes.ts. */
export function burning(x: number, z: number, seconds: number) {
  const some = (n: number) => fract(Math.sin(n) * 43758.5453);
  const own = seedOf([x, z]);
  const turn = seconds / (15 + 13 * own) + own * 9;
  const k = Math.floor(turn);
  return (
    some(k * 7.1 + own * 91) > 0.2 &&
    fract(turn) < mix(0.08, 0.3, some(k * 3.3 + own * 17))
  );
}

export interface Crane {
  /** Lengths in metres; heights are counted from the foot of the mast. */
  high: number;
  jib: number;
  /** Where loads are picked up, as a compass bearing in radians. */
  yard: number;
  /** Heights of the floor that is being built and of the yard. */
  roof: number;
  ground: number;
  luffs: boolean;
  /** 0 to 1, different for every crane. */
  seed: number;
}

/** Where a crane is and what it does after so many seconds. */
export function craneAt(c: Crane, seconds: number) {
  const travel = c.luffs ? c.roof + 14 : Math.min(c.roof + 14, c.high - 4);
  const low = c.ground + SLING + 1.4;
  const lift = Math.max(travel - low, 6);
  const rise = lift / UP + 5;
  const fall = lift / DOWN + 5;
  const { load, set, drop, way, pause } = TRIP;
  const t1 = load + rise;
  const t2 = t1 + way;
  const t3 = t2 + drop;
  const t4 = t3 + set;
  const t5 = t4 + drop;
  const t6 = t5 + way;
  const all = t6 + fall + pause;
  const turns = seconds / all + c.seed * 7;
  const t = fract(turns) * all;
  const [a, b, d, e] = chance(Math.floor(turns), c.seed);
  const swing = (a < 0.5 ? -1 : 1) * mix(42, 150, b);
  const slew = Math.abs(swing) / TURNING + 6;
  const there = ride(t - t1 + 4, slew) - ride(t - t5 + 2, slew);
  const [from, to] = [0.62, mix(0.34, 0.82, d)];
  const along = (Math.abs(to - from) * c.jib) / TROLLEY + 5;
  const out = ride(t - t1 - 2, along) - ride(t - t5 - 2, along);
  const up = ride(t - load, rise, 4) - ride(t - t6, fall, 4);
  const down = ride(t - t2, drop, 3) - ride(t - t4, drop, 3);
  return {
    /** Bearing of the jib in radians, and metres from the mast to the hook. */
    turn: c.yard + (swing * there * Math.PI) / 180,
    out: mix(from, to, out) * c.jib,
    /** Height of the hook above the foot. */
    hook: low + lift * up - (travel - c.roof - SLING - 1.2) * down,
    /** 0 nothing on the hook, 1 a bundle of steel, 2 a skip, 3 formwork. */
    load: t > 13 && t < t3 + 14 ? Math.floor(e * 3.99 + 0.15) : 0,
    /** Motors at work: winch and turntable. */
    hoisting: (t > load && t < t1) || t > t6,
    slewing: Math.abs(there - Math.round(there)) > 0.002,
    /** Seconds of a whole trip. */
    all,
  };
}

const f = (v: number) => v.toFixed(4);
/**
 * The same for shaders. `aPlace` holds the foot and the height of the turntable,
 * `aShape` jib, bearing of the yard, seed and kind, `aWork` the heights of the
 * floor and the yard and the width of the mast.
 */
export const movesShader = /* glsl */ `
attribute vec4 aPlace, aShape, aWork;
uniform float uTime, uNight, uMotion, uRest;
#define LUFFS (aShape.w == 2.)
#define HOIST (aShape.w == 3.)
float ride(float t, float long_, float soft) {
  float u = clamp(t / long_, 0., 1.), a = min(soft / long_, .5), v = min(u, 1. - u);
  float e = (v < a ? .5 * v * v / a : v - .5 * a) / (1. - a);
  return u < .5 ? e : 1. - e;
}
vec4 chance(float k, float seed) {
  return fract(sin((k + 1.) * vec4(12.9898, 20.1198, 27.2498, 34.3798) + seed * 78.233) * 437.5 + vec4(.754877, .569841, .438579, .330598));
}
/** Bearing of the jib, metres out and up to the hook, how far the load swings. */
float gTurn, gOut, gHook, gSwing;
/** What hangs on the hook, and how much of it is there already. */
float gLoad, gGrow;
void work() {
  float seed = aShape.z, jib = aShape.x, high = aPlace.w, roof = aWork.x;
  float travel = LUFFS ? roof + 14. : min(roof + 14., high - 4.), low = aWork.y + ${f(SLING + 1.4)};
  float lift = max(travel - low, 6.), rise = lift / ${f(UP)} + 5., fall = lift / ${f(DOWN)} + 5.;
  float t1 = ${f(TRIP.load)} + rise, t2 = t1 + ${f(TRIP.way)}, t3 = t2 + ${f(TRIP.drop)}, t4 = t3 + ${f(TRIP.set)}, t5 = t4 + ${f(TRIP.drop)}, t6 = t5 + ${f(TRIP.way)}, trip = t6 + fall + ${f(TRIP.pause)};
  // Whoever wants little motion sees them stop half way through a trip.
  bool still = uMotion < .5 || uWind.w < .5;
  float turns = uTime / trip + seed * 7., k = floor(turns), t = still ? t1 + 11. : (turns - k) * trip;
  vec4 c = chance(still ? 0. : k, seed);
  float swing = (c.x < .5 ? -1. : 1.) * mix(42., 150., c.y), slew = abs(swing) / ${f(TURNING)} + 6.;
  float there = ride(t - t1 + 4., slew, 6.) - ride(t - t5 + 2., slew, 6.);
  float from = .62, to = mix(.34, .82, c.z), along = abs(to - from) * jib / ${f(TROLLEY)} + 5.;
  gTurn = aShape.y + radians(swing * there);
  gOut = mix(from, to, ride(t - t1 - 2., along, 6.) - ride(t - t5 - 2., along, 6.)) * jib;
  gHook = low + lift * (ride(t - ${f(TRIP.load)}, rise, 4.) - ride(t - t6, fall, 4.)) - (travel - roof - ${f(SLING + 1.2)}) * (ride(t - t2, ${f(TRIP.drop)}, 3.) - ride(t - t4, ${f(TRIP.drop)}, 3.));
  gLoad = t > 13. && t < t3 + 15.5 ? floor(c.w * 3.99 + .15) : 0.;
  gGrow = smoothstep(13., 14.5, t) * smoothstep(t3 + 15.5, t3 + 14., t);
  // The load lags behind when the jib starts, and swings on after it has stopped.
  float free = max((LUFFS ? high + jib * .7 : high) - gHook, 4.), beat = sqrt(9.81 / free);
  float s1 = t - t1 + 4., s2 = s1 - slew, s3 = t - t5 + 2., s4 = s3 - slew;
  vec4 since = vec4(s1, s2, s3, s4), dying = exp(-max(since, 0.) / 17.) * step(0., since) * sin(since * beat);
  gSwing = still ? 0. : dot(dying, vec4(-1., 1., 1., -1.)) * .55 * sign(swing) * clamp(gOut / 30., .3, 1.4);
  if (uRest > .5) {
    float own = seed * 6.283, sway = still ? 0. : sin(uTime * .071 + own) * .11 + sin(uTime * .029 + own * 3.) * .09;
    gTurn = atan(uWind.x, -uWind.y) + (sway + (seed - .5) * .12) * (.6 + .5 * uWind.z);
    gOut = jib * (LUFFS ? .36 + .12 * seed : .16); gHook = LUFFS ? high + jib * .62 : high - 5.; gLoad = gGrow = 0.;
    gSwing = still ? 0. : .25 * sin(uTime * 1.1 + own) * uWind.z;
  }
}
/** Height of a cage of a hoist above its foot; it stops at floors of 3.6 m. */
float cageAt(float seed) {
  if (uRest > .5 || uMotion < .5 || uWind.w < .5) return .35;
  float high = aPlace.w - 5., trip = high / .85 + 34., turns = uTime / trip + seed * 9., k = floor(turns);
  // Every other stop is the ground, where people and goods come from.
  vec2 stop_ = vec2(chance(k, seed).x, chance(k + 1., seed).x) * (mod(k, 2.) < .5 ? vec2(0., 1.) : vec2(1., 0.));
  stop_ = floor(stop_ * high / 3.6) * 3.6 + .35;
  return mix(stop_.x, stop_.y, ride((turns - k) * trip - 17., abs(stop_.y - stop_.x) / .85 + 3., 2.));
}
`;
