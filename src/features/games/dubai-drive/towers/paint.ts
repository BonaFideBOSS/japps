// How the walls of described towers look: the numbers a skin leaves at every
// corner of a wall, and the parts of the building shader that read them.
//
// Walls with windows are drawn like those of all other buildings, with the look
// OWN and sizes of their own. Everything else (screens, panels, open decks, raw
// floors, plain paint) has the style SURFACE and a pattern.
import type { Skin } from "./words";

/** Number of the look of walls with windows, after those in layout.ts. */
export const OWN = 30;
/** Style of all other surfaces, after the codes in mesh.ts. */
export const SURFACE = 70;

const PATTERN = {
  plain: 0,
  joints: 1,
  level: 2,
  upright: 3,
  waves: 4,
  square: 5,
  round: 6,
  diamond: 7,
  hex: 8,
  checks: 9,
  decks: 10,
  raw: 11,
  net: 12,
  green: 13,
  truss: 14,
} as const;

/** What every corner of a wall carries, see `Mesh` in mesh.ts. */
export interface Coat {
  color: number[];
  look: number[];
  fit: number[];
  /** Third and fourth number of the wall. */
  tall: number;
  seed: number;
  /** Added to the metres along the wall and above the floor. */
  shift: [number, number];
}

const clamp = (v: number, a: number, b: number) =>
  Math.min(Math.max(Math.round(v), a), b);

const bytes = (hex: string): [number, number, number] => {
  const v = Number.parseInt(hex.slice(1), 16);
  return [v >> 16, (v >> 8) & 255, v & 255];
};
/**
 * Colours are read off photographs in the sun. Its warm light is added again in
 * the picture, so walls are painted a little darker and bluer than they look.
 * Measured on walls that face south and west at noon.
 */
export function rgb(hex: string): [number, number, number] {
  const c = bytes(hex);
  const pale = (c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1) / 255;
  const less = (v: number, by: number) =>
    Math.round(v * (1 - by * (1 - pale ** 3 * 0.8)));
  return [less(c[0], 0.062), less(c[1], 0.042), c[2]];
}
/** A colour in 16 bits. */
const short = (hex: string) => {
  const [r, g, b] = rgb(hex);
  return ((r >> 3) << 11) + ((g >> 2) << 5) + (b >> 3);
};

const RAILS = ["", "solid", "glass", "bars"];

export interface Place {
  /** Height of a storey here, and of the whole tower, in metres. */
  storey: number;
  tall: number;
  /** Storeys below this wall. */
  below: number;
  seed: number;
  /** Width of the field, so that whole windows fit in. */
  wide: number;
}

/** A plain surface; `sheen` 0 to 15 makes it gloss, `glow` shine at night. */
export function plain(
  hex: string,
  { tall = 100, seed = 0, sheen = 0, glow = 0 } = {},
): Coat {
  return {
    color: [...rgb(hex), SURFACE],
    look: [PATTERN.plain, 0, 0, 0],
    fit: [100, 100, sheen * 256 + glow * 4096, 0],
    tall,
    seed,
    shift: [0, 0],
  };
}

/** Metres that stay solid below or above a window, in sixteen steps. */
const solidAt = (c: number) => 0.045 * c + 0.0095 * c * c;
const solid = (metres: number) => {
  let best = 0;
  for (let c = 1; c < 16; c++)
    if (Math.abs(solidAt(c) - metres) < Math.abs(solidAt(best) - metres))
      best = c;
  return best;
};

/** Whole pieces of about `each` metres over a width. */
const whole = (wide: number, each: number) =>
  wide / Math.max(Math.round(wide / each), 1);

/** The numbers of a skin at one place. */
export function coatOf(skin: Skin, at: Place): Coat {
  const { storey, tall, below, seed, wide } = at;
  const color = skin.color ?? "#d8d4cb";
  const back = skin.back ?? "#2a2c2e";
  const pair = Array.isArray(skin.size) ? skin.size : undefined;
  const one = typeof skin.size === "number" ? skin.size : undefined;
  const sheen = skin.metal ? 9 : 0;
  const surface = (
    pattern: keyof typeof PATTERN,
    [w, h]: [number, number],
    share: number,
    second = back,
    extra = 0,
  ): Coat => ({
    color: [...rgb(color), SURFACE],
    look: [PATTERN[pattern], ...rgb(second)],
    fit: [
      clamp(w * 100, 2, 65535),
      clamp(h * 100, 2, 65535),
      clamp(share * 255, 0, 255) + sheen * 256,
      extra,
    ],
    tall,
    seed,
    // Counted in storeys, so that open decks meet their floors.
    shift: [0, below ? storey * Math.max(Math.round(below), 1) : 0],
  });
  switch (skin.is) {
    case "wall":
      return skin.joints
        ? surface(
            "joints",
            [whole(wide, skin.joints[0]), whole(storey, skin.joints[1])],
            1,
          )
        : surface("plain", [1, 1], 1);
    case "slats": {
      const size = one ?? 0.5;
      const share = skin.share ?? 0.5;
      return surface(skin.way ?? "level", [size, size], share);
    }
    case "holes": {
      const [w, h] = pair ?? [one ?? 0.6, one ?? 0.6];
      return surface(skin.form ?? "square", [w, h], skin.share ?? 0.6);
    }
    case "checks": {
      const [w, h] = pair ?? [one ?? 3, one ?? 3];
      return surface("checks", [whole(wide, w), h], 1);
    }
    case "decks":
      return surface(
        "decks",
        [whole(wide, skin.each ?? 8), storey],
        (skin.band ?? 1.1) / storey,
      );
    case "raw":
      return surface(
        "raw",
        [whole(wide, skin.each ?? 5), storey],
        skin.share ?? 0.3,
        skin.back ?? "#8d8a84",
      );
    case "net":
      return surface("net", [2, storey], 1);
    case "green":
      return surface("green", [1, 1], 1);
    case "lit": {
      const glow = clamp((skin.share ?? 0.6) * 15, 1, 15);
      return plain(color, { tall, seed, glow });
    }
    default:
      return windows(skin, at);
  }
}

/** Walls with windows, glass from floor to floor, and the doors of balconies. */
function windows(skin: Skin, at: Place): Coat {
  const { storey, tall, below, seed, wide } = at;
  const joined = skin.tall ?? 1;
  const high = storey * joined;
  const color = skin.color ?? "#d8d4cb";
  let each = whole(wide, skin.each ?? 3.4);
  // What stays solid: beside a window, below and above it.
  let [side, sill, head] = [0, 0, 0];
  let [deep, mirror] = [skin.deep ?? 0.2, skin.mirror ?? 0];
  let rail = 0;
  const { size } = skin;
  if (skin.is === "windows") {
    const [w, h] = Array.isArray(size) ? size : [size ?? 1.5, 1.6];
    side = 1 - w / each;
    sill = skin.sill ?? 0.9;
    head = high - sill - h;
  } else if (skin.is === "glass") {
    each = whole(wide, skin.each ?? 1.5);
    sill = skin.band ?? 0.3;
    deep = skin.deep ?? 0.05;
    mirror = skin.mirror ?? 1;
  } else if (skin.is === "balcony") {
    each = whole(wide, skin.each ?? 1.8);
    const share = skin.share ?? 1;
    side = 1 - share;
    head = skin.band ?? 0.5;
    rail =
      skin.every && skin.every > 1 ? 0 : RAILS.indexOf(skin.rail ?? "glass");
  } else if (skin.is === "loggia") {
    // Behind the line of the wall: the rail is the solid part below.
    side = 1 - (Array.isArray(size) ? size[0] : each - 0.4) / each;
    sill = (skin.rail ?? "solid") === "solid" ? (skin.sill ?? 1.05) : 0.12;
    head = skin.band ?? 0.35;
    deep = skin.deep ?? 1.4;
  } else {
    // Shops and lobbies: high panes from the ground, lit in the evening.
    each = whole(wide, skin.each ?? 4.5);
    side = 0.3 / each;
    head = skin.band ?? 0.9;
    deep = 0.35;
  }
  let gap = 0;
  if (skin.gap) {
    const { each: long, wide: open, shift = 0 } = skin.gap;
    // Gaps come every so many doors, so that they close a round tower.
    const n = clamp(long / each, 1, 15);
    each = whole(wide, long) / n;
    gap =
      n +
      16 * clamp((open / long) * 8, 0, 7) +
      128 * clamp((shift / long) * 8, 0, 7);
  }
  const code =
    clamp(side * 32, 0, 31) +
    32 * solid(sill) +
    512 * solid(head) +
    8192 * clamp(Math.sqrt(deep / 0.05), 0, 7);
  const lit = skin.is === "shops" || skin.is === "lobby" ? 1 : 0;
  return {
    // Metal walls are drawn as panels with joints, see facade.ts.
    color: [...rgb(color), skin.metal ? 2 : 1],
    look: [OWN, ...bytes(skin.glass ?? "#46525c")],
    fit: [
      short(skin.edge ?? color),
      clamp(each * 1000, 100, 65535),
      clamp(high * 1000, 500, 65535),
      code,
    ],
    tall: clamp(tall * 10, 0, 4095) + 4096 * (rail + 4 * mirror + 16 * lit),
    seed: (seed & 255) + 256 * gap,
    // Clear of the edges, where the pattern would fade out.
    shift: [
      each * 10,
      high * (below ? Math.max(Math.round(below / joined), 1) : 0),
    ],
  };
}

const unpack = /* glsl */ `
vec3 short_(float c) {
  vec3 v = vec3(floor(c / 2048.), mod(floor(c / 32.), 64.), mod(c, 32.)) / vec3(31., 63., 31.);
  return pow(v, vec3(2.2));
}
`;

/** Beside the other functions of the building shader. */
export const towerParts = /* glsl */ `
uniform float uTowers;
${unpack}
// How much of a screen with holes is there at a point; w is the size of a pixel.
float pierced(float way, vec2 q, float share, float w) {
  vec2 f = abs(fract(q) - .5);
  float open = 1. - share, d;
  if (way == 5.) d = max(f.x, f.y) - .5 * sqrt(open);
  else if (way == 6.) d = length(f) - sqrt(open / 3.1416);
  else if (way == 7.) d = (f.x + f.y) - sqrt(open * .5);
  else {
    // Hexagons: the nearer of two shifted grids.
    vec2 s = vec2(1., 1.732), a = mod(q, s) - s * .5, b = mod(q + s * .5, s) - s * .5;
    vec2 g = abs(dot(a, a) < dot(b, b) ? a : b);
    d = max(g.x, dot(g, vec2(.5, .866))) - .5 * sqrt(open);
  }
  return mix(smoothstep(-w, w, d), share, smoothstep(.25, .6, w));
}
`;

/**
 * The part of the shader for everything but windows. It has the colours tone and
 * other, the size of a piece in metres and the share of it that is solid.
 */
export const towerSurface = /* glsl */ `
  vec4 fit = floor(vFit * 65535. + .5);
  float way = floor(vLook.x * 255. + .5), share = mod(fit.z, 256.) / 255.;
  float sheen = mod(floor(fit.z / 256.), 16.) / 15., glow_ = floor(fit.z / 4096.) / 15.;
  vec2 size = max(fit.xy * .01, vec2(.02)), p = vWall.xy, a = fw / size;
  vec3 tone = pow(vColorB.rgb, vec3(2.2)), other = pow(vLook.yzw, vec3(2.2));
  float near = 1. - smoothstep(.15, .6, max(a.x, a.y));
  tone *= .93 + .1 * g1.r + .05 * g4.g * near;
  gRough = mix(.88, .35, sheen); gMetal = .4 * sheen;
  base = tone;
  if (way == 1.) {
    // Panels: thin dark joints, and each a little different.
    vec2 k = p / size;
    base *= 1. - .5 * clamp(stripe(k.x + .5 * .03 / size.x, .03 / size.x, a.x) + stripe(k.y + .5 * .03 / size.y, .03 / size.y, a.y), 0., 1.);
    base *= .96 + .08 * hash12(floor(k) + seed) * near;
  } else if (way == 2. || way == 4.) {
    // Level bars; as waves they swing and swell.
    float y = p.y / size.y, s = share;
    if (way == 4.) {
      y += .5 * sin(p.x * .62 + 1.2 * sin(p.y * .21)) + .3 * sin(p.x * .27 + p.y * .13);
      s *= .8 + .4 * (.5 + .5 * sin(p.x * .4 + p.y * .23));
      a.y = max(fwidth(y) * .72, 1e-4);
    }
    float bar = stripe(y, s, a.y);
    base = mix(other * (.55 + .45 * smoothstep(0., .5, fract(y))), tone * mix(1., .82 + .25 * smoothstep(0., s, fract(y)), near), bar);
  } else if (way == 3.) {
    float bar = stripe(p.x / size.x, share, a.x);
    base = mix(other * .7, tone, bar);
  } else if (way > 4.5 && way < 8.5) {
    float solid_ = pierced(way, p / size, share, max(a.x, a.y));
    base = mix(other, tone, solid_);
  } else if (way == 9.) {
    vec2 k = p / size; float odd = mod(floor(k.x) + floor(k.y), 2.);
    base = mix(tone, other * (.93 + .1 * g1.r), odd);
    base *= 1. - .35 * clamp(stripe(k.x, .03 / size.x, a.x) + stripe(k.y, .03 / size.y, a.y), 0., 1.);
  } else if (way == 10. || way == 11.) {
    // Open floors behind parapets, or bare floors of a building site.
    vec3 T = normalize(vec3(N.z, 0., -N.x) + vec3(1e-5, 0., 0.));
    vec3 Vt = vec3(dot(V, T), V.y, min(dot(V, N), -.05)), Lt = vec3(dot(uSun, T), uSun.y, dot(uSun, N));
    bool raw = way == 11.;
    float deep = raw ? 3.4 : 2.2, foot = raw ? .26 : share * size.y;
    vec2 lo = vec2(raw ? 0. : .2, foot), hi = vec2(size.x - lo.x, size.y - (raw ? .02 : .3)), q, id = floor(p / size);
    vec3 h = hole(p, size, lo, hi, deep, raw ? 1. : 0., Vt, Lt, fw, near, q);
    float r1 = hash12(id + seed), r2 = hash12(id * 1.7 + seed + 4.);
    vec3 deck = vec3(.05, .048, .045) * (1. + 1.2 * r1) + tone * .16 * h.z;
    // The ceiling catches light from the street, the back lies in the dark.
    deck *= mix(1., .6 + .8 * smoothstep(hi.y - .5, hi.y, q.y), near);
    float edge_ = h.y;
    if (raw) {
      // The line of sight meets the ceiling or the floor before the back.
      float past = q.y > hi.y ? (q.y - hi.y) : q.y < foot ? foot - q.y : 0., t = clamp(past / max(abs(Vt.y) / -Vt.z * deep, .01), 0., 1.);
      deck = mix(tone * .11, tone * (q.y > hi.y ? .3 : .42), t * near);
      // Posts stand a step behind the edges of the floors.
      float x = p.x + Vt.x / -Vt.z * .9, w = .5 / size.x, post = stripe(x / size.x, w, a.x);
      float sunny = step(0., Lt.z) * step(fract(p.y / size.y) * size.y + Lt.y / max(Lt.z, .1) * .9, size.y - .1);
      deck = mix(deck, tone * mix(.34, .95, sunny), post * .9);
      // Some bays have their block walls already.
      float built = step(r1, share) * (1. - post);
      vec2 b = vec2(p.x / .4 + .5 * mod(floor(p.y / .2), 2.), p.y / .2);
      vec3 blocks = other * (.75 + .3 * hash12(floor(b)) * near + .1 * g3.r) * mix(1., .8 + .2 * stripe(b.x, .95, fw.x / .4) * stripe(b.y, .9, fw.y / .2), near);
      blocks = mix(blocks, vec3(.02), step(abs(fract(p.x / size.x) - .55), .2) * step(.3, fract(p.y / size.y)) * step(fract(p.y / size.y), .78) * step(.4, r2));
      deck = mix(deck, blocks * mix(.4, .95, sunny), built);
      base *= .82 + .3 * g3.r - .2 * smoothstep(.6, .9, g2.g);
      edge_ = 0.;
    }
    deck = mix(deck, tone * mix(.28, .7, h.z), edge_);
    float open = h.x;
    base = mix(base, deck, open);
    // Car parks have their tubes; on a building site a few lamps are left on.
    if (raw) {
      vec2 lamp = p / size - id - vec2(.5, .86); float d = length(lamp * size);
      glint += step(.975, r2) * open * uNight * vec3(1., 1.05, 1.1) * mix(.012, 9. * smoothstep(.16, .08, d) + .5 * exp(-d * 1.4), near);
    } else glint += .17 * open * (1. - edge_) * uNight * vec3(.75, .8, .8) * (.2 + .5 * smoothstep(foot, hi.y, q.y));
  } else if (way == 12.) {
    // Debris nets, sagging a little between the floors.
    vec2 k = p / size; float fold = .5 + .5 * sin(k.x * 6.283 + 2. * sin(k.y * 3.));
    base *= (.72 + .22 * fold) * (.85 + .3 * g3.r) * (1. - .3 * stripe(k.y, .05, a.y));
    gRough = .95;
  } else if (way == 13.) {
    vec4 leaf = noise4(p * 9.), clump = noise4(p * 1.3 + seed);
    base = tone * mix(.95, .3 + 1.2 * leaf.r * (.5 + clump.g), near) * (.7 + .6 * clump.r);
    gRough = 1.;
  } else if (way == 14.) {
    // Lattice of a crane: four posts and bars from corner to corner.
    vec2 k = p / size, f = fract(k); float t = .06 + .5 * max(a.x, a.y);
    float x = min(f.x, 1. - f.x), bar = max(step(x, t * 1.5), max(step(abs(f.x - f.y), t), step(abs(f.x + f.y - 1.), t)));
    if (bar < mix(.5, fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711, .00584)))) * 1.6, smoothstep(.25, .8, max(a.x, a.y)))) discard;
  }
  // Street lamps reach the lowest floors.
  glint += base * vec3(1., .6, .27) * uNight * uNight * (.22 * gFar * exp(-max(vWall.y, 0.) * .13) + .004);
  // The glow of the streets is lost further up.
  base *= mix(1., mix(.6, .3, smoothstep(5., 45., vWall.y)), uNight - LATE);
  gDim = mix(1., .34, smoothstep(4., 42., vWall.y) * GLOOM);
  glint += tone * glow_ * uNight * 4.;
  // Dust gathers at the foot of a wall.
  base *= 1. - .16 * smoothstep(1.4, 0., vWall.y) * step(abs(N.y), .5) * (.4 + .6 * g2.b);
`;

/** Reads what a wall with windows brings, before anything is drawn. */
export const towerWall = /* glsl */ `
    // The third and fourth numbers hold more than height and seed, see paint.ts.
    extra = floor(H / 4096.); tall_ = mod(H, 4096.) * .1; H = 1e4;
    gaps = floor(seed / 256.); seed = mod(seed, 256.);
    type = odd = G = 0.; n = 400.; P = 0.; L = 0.;
    trim_ = short_(fit.x); base = pow(vColorB.rgb, vec3(2.2));
`;

/** Describes one window of such a wall, as the looks of facade.ts do. */
export const towerBay = /* glsl */ `
    float code = fit.w, side_ = mod(code, 32.) / 32., deep_ = floor(code / 8192.);
    float shine = mod(floor(extra / 4.), 4.), lit_ = floor(extra / 16.);
    vec3 pane_ = pow(vLook.yzw, vec3(2.2));
    vec2 solid_ = mod(floor(vec2(code) / vec2(32., 512.)), 16.);
    solid_ = solid_ * .045 + solid_ * solid_ * .0095;
    lo = vec2(.5 * side_ * B, solid_.x); hi = vec2(B - lo.x, S - solid_.y);
    wide = step(side_, .001); depth = deep_ * deep_ * .05;
    mull = wide > .5 ? B : (hi.x - lo.x) / max(ceil((hi.x - lo.x) / 1.3 - .1), 1.);
    // Glass takes its colour from what it mirrors, and a little from itself.
    float most = max(max(pane_.r, pane_.g), max(pane_.b, .02));
    coat = mix(vec3(1.), pane_ / most, .85) * mix(.75, 1.15, smoothstep(.03, .4, most));
    gbody = pane_ * (shine < .5 ? .34 : shine < 1.5 ? .52 : .26); f0 = shine < .5 ? .1 : shine < 1.5 ? .15 : .36;
    frameC = mix(wall * .6, vec3(.05), step(dot(wall, vec3(.33)), .25));
    frameW = .045;
    if (shine > .5) curtain = .4;
    // Behind glass walls only the part between table and ceiling lights up.
    if (shine > .5) lights_ = mix(.5, step(.24 * S, q0.y) * step(q0.y, .8 * S) * step(.12, fract(q0.x / B)), near);
    rail = mod(extra, 4.);
    if (rail > .5) {
      // Balconies, painted from where they are no longer built.
      zone = slab = 1.; rail -= 1.;
      painted = smoothstep(uTowers * .82, uTowers, away);
      if (gaps > .5) {
        float each = mod(gaps, 16.) * B, open_ = mod(floor(gaps / 16.), 8.) / 8., shift_ = floor(gaps / 128.) / 8.;
        across_ = stripe((p.x - 10. * B) / each + s * shift_, 1. - open_, fw.x / each);
      }
    }
    joint = 0.;
`;
