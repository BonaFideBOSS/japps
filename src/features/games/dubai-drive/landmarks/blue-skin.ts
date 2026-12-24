// Surfaces of Bluewaters and The Beach: steel lattices one can look through,
// walls washed by a line of light, paving in three tones, pierced metal and
// shop windows with a room behind them. marina-walk-skin.ts puts
// `blueSurfaces` into the one material that all hand-made models share.
import type { Finish } from "./coat";

const KIND = {
  lattice: 123,
  washed: 124,
  planks: 125,
  diamonds: 126,
  pierced: 127,
  shop: 128,
};

const byte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
const rgb = (hex: string) => {
  const v = Number.parseInt(hex.slice(1), 16);
  return [v >> 16, (v >> 8) & 255, v & 255];
};
const make = (
  kind: number,
  hex: string,
  tint: string,
  glow: number,
  grid: [number, number, number, number],
): Finish => ({
  color: [...rgb(hex), kind],
  tint: [...rgb(tint), byte(glow * 255)],
  grid: grid.map(byte),
});

/**
 * Triangles of thin steel with nothing between them. The sheet counts cells
 * across and along; bars fill `share` of one, and far away the cells grow so
 * that a bar never gets thinner than a point of the picture. At night they
 * shine in the second colour, most of all at the start of the sheet.
 */
export const lattice = (hex: string, night: string, share = 0.07, glow = 1) =>
  make(KIND.lattice, hex, night, glow, [0, share * 255, 3, 0]);
/** Wire mesh of a railing: diamonds only, and nothing at all from afar. */
export const mesh = (hex: string, night: string, share = 0.09, glow = 0.3) =>
  make(KIND.lattice, hex, night, glow, [0, share * 255, 1, 255]);
/**
 * Panels of w by h metres lit by a line of lamps `at` metres above the ground
 * of the model; the light is spent `fall` metres below it, or above it if the
 * lamps lie at the foot.
 */
export const washed = (
  hex: string,
  light: string,
  glow: number,
  {
    at,
    fall = 3,
    foot = false,
    w = 1.2,
    h = 0.6,
  }: {
    at: number;
    fall?: number;
    foot?: boolean;
    w?: number;
    h?: number;
  },
) =>
  make(KIND.washed, hex, light, glow, [
    at * 5,
    Math.min(fall, 12) * 10 + (foot ? 128 : 0),
    w * 20,
    h * 20,
  ]);
/**
 * Long slabs in two colours and the tone between them, in rows turned by
 * `turn`; `spill` is how much red light of the canopies falls on them.
 */
export const planks = (
  hex: string,
  other: string,
  w: number,
  h: number,
  { turn = 0, glow = 0.35, spill = 0 } = {},
) =>
  make(KIND.planks, hex, other, glow, [
    w * 50,
    h * 50,
    ((((turn / Math.PI) % 1) + 1) % 1) * 255,
    spill * 255,
  ]);
/** Square tiles standing on their corners, `share` of them in the second colour. */
export const diamonds = (
  hex: string,
  other: string,
  size: number,
  share = 0.5,
) => make(KIND.diamonds, hex, other, 0.4, [size * 100, share * 255, 0, 0]);
/** Sheet metal with round holes of changing size, lit from behind at night. */
export const pierced = (hex: string, light: string, size: number, glow = 0.6) =>
  make(KIND.pierced, hex, light, glow, [size * 200, 0, 0, 0]);
/**
 * A shop window `h` metres high with bars every `w` metres. One looks into a
 * room with shelves, tables and lamps. Give the sheet its size in metres.
 */
export const shop = (
  frame: string,
  light: string,
  w: number,
  h: number,
  seed = 0,
  glow = 0.8,
) => make(KIND.shop, frame, light, glow, [w * 20, h * 20, seed, 0]);

export const blueSurfaces = /* glsl */ `
    if (kind_ < 123.5) {
      float wide = max(vGrid.y, .004), c = max(fw.x, fw.y) * 1.34;
      float grown = exp2(ceil(log2(max(1., 1.3 * c / wide)))), most = exp2(floor(vGrid.z * 255. + .5)), net = step(.5, vGrid.w);
      if (net > .5 && grown > most) discard;
      float s = min(grown, most);
      vec2 p = vAt / s + wide * .5, w = fw / s;
      float bar_ = max(stripe(p.x + p.y, wide * 1.3, w.x + w.y), stripe(p.x - p.y, wide * 1.3, w.x + w.y));
      if (net < .5) bar_ = max(bar_, max(stripe(p.x, wide, w.x), stripe(p.y, wide * 1.2, w.y)));
      // Too far for bars: a veil of single points.
      float veil = grown > most ? step(hash12(floor(gl_FragCoord.xy)), .34) : step(.45, bar_);
      if (veil < .5) discard;
      base *= .84 + .18 * g0.r;
      gRough = .42; gMetal = .35;
      gGlow += base * cityMirror(reflect(V, N), vWorldP) * .22;
      gGlow += tint * vTint.a * uNight * mix(1.9 * exp(-max(vAt.y, 0.) * .13) + .6, .5, net);
      base *= mix(1., .55, uNight);
    } else if (kind_ < 124.5) {
      vec2 size = max(vGrid.zw * 12.75, vec2(.05)), q = vAt / size; q.x += .5 * mod(floor(q.y), 2.);
      vec2 w = fw / size; float flat_ = smoothstep(.35, 1.1, max(w.x, w.y));
      float joint = max(stripe(q.x, .008 / size.x, w.x), stripe(q.y, .008 / size.y, w.y));
      base *= 1. + (mix(hash12(floor(q)), .5, flat_) - .5) * .13;
      base *= (1. - .45 * joint) * (.88 + .14 * g0.r + .06 * g1.g) * (.94 + .12 * fine);
      float fall = floor(vGrid.y * 255. + .5), foot = step(127.5, fall), at = vGrid.x * 51.;
      fall = max((fall - 128. * foot) * .1, .1);
      float d = mix(at - vUp, vUp - at, foot);
      float beam = .92 + .16 * noise4(vWorldP.xz * .7).r;
      gGlow += base * tint * vTint.a * uNight * (2.6 * beam * exp(-max(d, 0.) / fall * 1.7) * smoothstep(-.3, 0., d) + .05);
    } else if (kind_ < 125.5) {
      float a = vGrid.z * 3.14159265, ca = cos(a), sa = sin(a);
      vec2 size = max(vGrid.xy * 5.1, vec2(.05)), p = vec2(ca * vAt.x + sa * vAt.y, ca * vAt.y - sa * vAt.x), q = p / size;
      vec2 w = (abs(vec2(ca, sa)) * fw.x + abs(vec2(sa, ca)) * fw.y) / size;
      q.x += hash12(vec2(floor(q.y), 7.)) * .9 + .5 * mod(floor(q.y), 2.);
      float flat_ = smoothstep(.3, 1., max(w.x, w.y)), h1 = hash12(floor(q) + 3.);
      float joint = max(stripe(q.x, .007 / size.x, w.x), stripe(q.y, .007 / size.y, w.y));
      vec3 mean = mix(base, tint, .45), one = h1 < .4 ? base : h1 < .72 ? mean : tint;
      base = mix(one, mean, flat_) * (1. - .5 * joint) * (.86 + .16 * g0.r + .06 * g1.g) * (.94 + .12 * fine);
      gRough = .55;
      float pool_ = smoothstep(.25, .8, noise4(vWorldP.xz * .045).g);
      gGlow += base * uNight * (WARM * vTint.a * (.4 + .9 * pool_) + vGrid.w * vec3(1.25, .14, .5) * (.3 + 1.1 * smoothstep(.35, .75, noise4(vWorldP.xz * .031 + 5.).r)));
      // Polished stone in the evening: the lights of the fronts lie on it.
      gGlow += uNight * vTint.a * .5 * pow(1. + clamp(dot(V, N), -1., 0.), 4.) * cityMirror(reflect(V, normalize(N + vec3(g2.r - .5, 0., g2.g - .5) * .06)), vWorldP);
    } else if (kind_ < 126.5) {
      float size = max(vGrid.x * 2.55, .05);
      vec2 q = vec2(vAt.x + vAt.y, vAt.y - vAt.x) * .7071 / size; float w = max(fw.x, fw.y) / size;
      float flat_ = smoothstep(.4, 1.2, w), h1 = hash12(floor(q)), wander = noise4(floor(q) * .17).r;
      float other = step(1. - vGrid.y, h1 * .6 + wander * .7 - .15), joint = max(stripe(q.x, .03, w), stripe(q.y, .03, w));
      base = mix(base, tint, mix(other, vGrid.y, flat_)) * (.9 + .16 * hash12(floor(q) + 9.)) * (1. - .5 * joint);
      gRough = .3;
      gGlow += base * cityMirror(reflect(V, N), vWorldP) * .2 + base * WARM * vTint.a * uNight * .55;
    } else if (kind_ < 127.5) {
      float size = max(vGrid.x * 1.275, .01); vec2 q = vAt / size; q.x += .5 * mod(floor(q.y), 2.);
      vec2 f = fract(q) - .5; float w = max(fw.x, fw.y) / size, big = .06 + .42 * smoothstep(.2, .8, noise4(floor(q) * .06).r);
      float hole = mix(smoothstep(big + w, big - w, length(f)), 3.14 * big * big, smoothstep(.3, .9, w));
      base *= .85 + .22 * g0.r + .1 * g1.r;
      gGlow += base * cityMirror(reflect(V, N), vWorldP) * .2 * (1. - hole);
      gGlow += uNight * (tint * vTint.a * hole * 1.6 + base * WARM * .4);
      base = mix(base, base * .16, hole);
      gRough = .5; gMetal = .3;
    } else {
      float H = max(vGrid.y * 12.75, .5), W = max(vGrid.x * 12.75, .3), seed = floor(vGrid.z * 255. + .5);
      vec3 T_ = normalize(vec3(N.z, 0., -N.x) + vec3(1e-5, 0., 0.));
      if (dot(dFdx(vWorldP), T_) * dFdx(vAt.x) + dot(dFdy(vWorldP), T_) * dFdy(vAt.x) < 0.) T_ = -T_;
      vec3 Vt = vec3(dot(V, T_), V.y, max(-dot(V, N), .05));
      vec2 p = vAt; float clear_ = 1. - smoothstep(.05, .3, px);
      float back = 4.6 / Vt.z, low = Vt.y < -1e-3 ? p.y / -Vt.y : 1e3, high = Vt.y > 1e-3 ? (H - p.y) / Vt.y : 1e3, t_ = min(back, min(low, high));
      vec3 at = vec3(p + Vt.xy * t_, Vt.z * t_);
      vec3 room;
      if (t_ == low) room = vec3(.3, .26, .22) * (.75 + .25 * step(.5, fract(at.x * .6 + floor(at.z * 1.7) * .5)));
      else if (t_ == high) room = vec3(.09) + 2.6 * smoothstep(.15, .04, length(fract(at.xz / vec2(1.5, 1.2)) - .5));
      else {
        float part_ = hash12(vec2(floor(at.x / 3.3 + .3), seed + 1.));
        room = mix(vec3(.62, .56, .48), vec3(part_, fract(part_ * 7.), fract(part_ * 13.)), .22) * (.75 + .3 * smoothstep(0., H, at.y));
        // Shelves in groups; what lies on one shelf is of one kind.
        vec2 q = vec2(at.x / .19, at.y / .44), c = floor(q), f = fract(q); float shelf_ = hash12(vec2(floor(at.x / 1.1), c.y) + seed);
        vec3 thing = mix(vec3(.75, .7, .62), .25 + .6 * vec3(shelf_, fract(shelf_ * 5.3), fract(shelf_ * 11.7)), .5) * (.45 + .75 * hash12(c + 2.));
        float stock = step(fract(at.x / 1.1), .9) * step(at.y, min(2.6, H * .58)) * step(.35, at.y) * step(part_, .62);
        float on = step(.12, f.x) * step(f.y, .35 + .45 * hash12(c + 21.)) * step(.16, hash12(c + 40.)) * stock;
        room = mix(room, vec3(.3, .25, .2), stock * step(.88, f.y));
        room = mix(room, thing * thing, on * .8);
        room *= 1. + .5 * smoothstep(.5, .1, abs(fract(at.x / 1.5) - .5)) * smoothstep(H * .3, H, at.y);
      }
      float half_ = 1.9 / Vt.z; vec2 mid = p + Vt.xy * half_;
      float k_ = floor(mid.x / 1.7), h2 = hash12(vec2(k_, seed + 5.)), u_ = abs(fract(mid.x / 1.7) - .5);
      if (half_ < t_ && h2 > .4 && mid.y > 0. && mid.y < .55 + 1.1 * h2 * h2 && u_ < .2 + .18 * h2) room = mix(vec3(.42, .36, .3), vec3(fract(h2 * 5.), fract(h2 * 11.), fract(h2 * 17.)), .35) * (.4 + .5 * mid.y);
      room = mix(vec3(.34, .3, .25), room, clear_);
      float bars = max(stripe(p.x / W + .025 / W, .05 / W, fw.x / W), max(stripe(clamp(p.y / H - .78, -.4, .5), .05 / H, fw.y / H), step(p.y, .12) + step(H - .08, p.y)));
      bars = clamp(bars, 0., 1.);
      float fr = .06 + .94 * pow(1. - clamp(Vt.z, 0., 1.), 5.);
      gGlow += (1. - bars) * (room * tint * vTint.a * (.42 * uDay + 1.75 * uNight) + fr * cityMirror(reflect(V, N), vWorldP) * mix(1., .5, uNight));
      base = mix(room * tint * .12, base, bars);
      gRough = mix(.2, .5, bars);
    }`;

/**
 * Facades of coat.ts in the light of the streets and plazas below them: warm
 * and strongest near the ground; towards the footbridge of Bluewaters some of
 * the towers are lit violet and white. Only here: other places keep their own.
 */
export const evening = /* glsl */ `
if (floor(vCoat.a * 255. + .5) == 2. && vWorldP.x < -13330. && vWorldP.x > -15700. && vWorldP.z > 12450. && vWorldP.z < 13960.) {
  float violet = step(vWorldP.x, -14330.) * step(-15000., vWorldP.x) * step(13250., vWorldP.z) * smoothstep(.5, .62, noise4(floor(vWorldP.xz / 58.) * 3.7).g) * smoothstep(12., 40., vUp) * step(vCoat.b + .03, vCoat.r);
  gGlow += diffuseColor.rgb * uNight * mix(vec3(.5, .43, .36), vec3(.48, .42, 1.), violet) * (.45 + .5 * exp(-vUp * .012));
}`;
