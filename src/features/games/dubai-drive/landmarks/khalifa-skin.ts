// Surfaces of the Burj Khalifa: silver glazing between upright fins, the bronze
// louvre belts of the plant floors, and the clear entry drums wrapped in steel
// rods. Their patterns count in panes and storeys, so a wall is cut into flat
// panes that each mirror another piece of sky, as the real ones do.
// marina-walk-skin.ts puts `khalifaSurfaces` into the material all models share.
import type { Finish } from "./coat";

const KIND = {
  front: 140,
  belt: 141,
  rods: 142,
  grille: 143,
  steel: 144,
  lounge: 145,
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
  grid: number[],
): Finish => ({
  color: [...rgb(hex), kind],
  tint: [...rgb(tint), byte(glow * 255)],
  grid: grid.map(byte),
});

const STEEL = "#aeaea8";
const GLASS = "#4f676d";

/**
 * Polished steel, which mirrors rather than shines, by the share `mirror`. At
 * night `flood` lights it; `below` is what sunlit ground throws at its underside.
 */
export const steel = (hex = STEEL, flood = 0.1, mirror = 0.42, below = 0) =>
  make(KIND.steel, hex, hex, flood, [mirror * 255, below * 100, 0, 0]);
/** What is matt and stands in an open room: light of the day by `day` gets there. */
export const airy = (hex: string, day = 0.4, night = 0.2) =>
  make(KIND.steel, hex, hex, night, [0, 0, day * 100, 0]);
/**
 * Glazing with panes `pane` metres wide; each storey ends in a band of bright
 * steel `band` metres high. At night its lines glow golden by `warm`, or white
 * from floodlights by `flood`; on some storeys a share `lounge` of the rooms is
 * lit in turquoise. Places on it are the number of the pane and of the storey.
 */
export const front = (
  pane: number,
  storey: number,
  {
    band = 0.45,
    warm = 0.3,
    flood = 0,
    lounge = 0,
    deep = 0.34,
    glass = GLASS,
  } = {},
) =>
  make(
    lounge ? KIND.lounge : KIND.front,
    STEEL,
    glass,
    lounge || (flood ? 0.5 + flood / 2 : warm / 2.05),
    [pane * 20, storey * 20, (band / storey) * 255, deep * 200],
  );
/** Bronze blades one above the other; places as above, by the blade. */
export const belt = (pane: number, blade: number, flood: number) =>
  make(KIND.belt, "#8f8473", "#2b2824", flood, [pane * 20, blade * 100, 0, 0]);
/** Clear glass on cables, `count` steel rods before each row of it. */
export const rods = (wide: number, high: number, count: number, warm = 0.8) =>
  make(KIND.rods, "#a4a9a6", "#7a918b", warm, [wide * 20, high * 20, count, 0]);
/** Dark louvres in the recesses between the bays. */
export const grille = make(KIND.grille, "#5b6061", "#262b2d", 0, [0, 0, 0, 0]);

export const khalifaSurfaces = /* glsl */ `
    vec2 size = max(vGrid.xy * 12.75, vec2(.1)), cell = floor(vAt), q = vAt - cell;
    vec3 T = normalize(vec3(N.z, 0., -N.x) + vec3(1e-5, 0., 0.));
    float mx = fw.x * size.x, my = fw.y * size.y, sharp = 1. - smoothstep(.05, .3, max(mx, my));
    // Satin steel spreads the sun up and down, not sideways: a bright spot stands
    // in the middle of each bay, at every storey.
    float spot = pow(max(dot(normalize(N.xz + 1e-5), normalize((uSun - V).xz + 1e-5)), 0.), 36.) * uDay;
    vec3 R0 = reflect(V, N);
    // At dusk the lamps are on and the glass mirrors the sky as it is.
    float lamps_ = smoothstep(.04, .5, uNight), noon = uDay * (1. - smoothstep(0., .3, uNight));
    if (kind_ < 140.5 || kind_ > 144.5) {
      float share = vGrid.z, edge = .06 / size.y, deep = vGrid.w * 1.275;
      float h1 = hash12(cell + 3.1), h2 = hash12(cell * 1.7 + 9.4);
      // Rooms are four panes wide.
      vec2 room_ = vec2(floor((cell.x + floor(hash12(vec2(cell.y, 7.)) * 4.)) / 4.), cell.y);
      float h3 = hash12(room_ + 21.), h4 = hash12(room_ * 1.3 + 5.);
      float band = stripe(vAt.y + share, share, fw.y);
      float line_ = min(stripe(vAt.y + share, edge, fw.y) + stripe(vAt.y + edge, edge, fw.y), 1.);
      // Fins stand before the joints: a bright edge, and a side that hides more of
      // the glass the more it is seen from aside.
      float u = q.x * size.x, slide = deep * dot(V, T) / max(-dot(V, N), .12), aa = max(mx, .004);
      float off = abs(fract((u - slide) / size.x + .5) - .5) * size.x;
      vec2 lo = vec2(min(slide, 0.)), hi = vec2(max(slide, 0.)), at = vec2(u, u - size.x);
      vec2 on = smoothstep(lo - aa, lo + aa, at) * (1. - smoothstep(hi - aa, hi + aa, at));
      float rim = mix(.09 / size.x, 1. - smoothstep(.045 - aa, .045 + aa, off), sharp);
      float side = mix(min(abs(slide) / size.x, .85), max(on.x, on.y), sharp) * (1. - rim);
      vec3 beside = T * (slide > 0. ? -1. : 1.);
      vec3 n2 = normalize(N + (T * (h1 - .5) + vec3(0., h2 - .5, 0.)) * .022 * sharp);
      vec3 R = reflect(V, n2), seen = cityMirror(R, vWorldP);
      // The coating is grey. Haze pales what comes from above, and of the city
      // little comes back: from its foot the tower is silver, from the air dark.
      float above = smoothstep(-.12, .32, R.y), fr = mix(.12, .52, above) * mix(1., .7 + .6 * h2, sharp);
      seen = mix(vec3(dot(seen, vec3(.3, .5, .2))), seen, .74) * mix(1., mix(.7, 1., above), uDay);
      seen = mix(seen, uHorizon * .8, .32 * above * noon);
      base *= mix(1., .5, lamps_);
      fr += (1. - fr) * pow(1. + clamp(dot(V, n2), -1., 0.), 5.);
      vec3 hue = mix(vec3(1.), tint / max(max(tint.r, tint.g), tint.b), .5);
      // Dark rooms, with blinds drawn behind some panes.
      vec3 body = mix(tint * (.08 + .14 * h1), vec3(.16, .165, .165), step(.92, h3) * .5 * sharp);
      float bars = max(line_, rim), open = (1. - band) * (1. - rim) * (1. - side);
      vec3 c = mix(body, base * (.16 + .75 * spot), band);
      c = mix(c, base * (.05 + .2 * clamp(dot(beside, uSun) / max(dot(N, uSun), .25), 0., 1.2) * uDay), side);
      c = mix(c, base * (.6 + .7 * spot), bars);
      // Steel spreads what it mirrors over half the sky, the pale horizon included.
      vec3 wide = mix(seen, uHorizon * .62, .5 * above * noon);
      float bright = mix(.16, .6, above);
      gGlow += mix(wide * mix(mix(bright, .2, side), bright + .06, bars), fr * hue * seen, open);
      gGlow += open * uSunColor * pow(max(dot(R, uSun), 0.), 900.) * 9. * GLINT;
      // Level lines in the light of the city, golden on the podium; steel in the
      // white of the floodlights; rooms wake one by one.
      float lounge = step(144.5, kind_), power = vTint.a * (1. - lounge);
      float flood_ = max(power * 2. - 1., 0.), warm_ = power > .5 ? 0. : power * 2.;
      gGlow += line_ * (1. - rim) * mix(vec3(1., .84, .62) * .3, vec3(1., .74, .42) * .8, warm_) * lamps_;
      gGlow += max(line_, max(band * .5, max(rim, side) * .8)) * vec3(1., .97, .92) * lamps_ * flood_ * 1.25;
      vec3 lamp_ = mix(mix(vec3(1., .7, .38), vec3(.86, .92, 1.), step(.9, h4)), vec3(.42, .92, .95), lounge);
      float on_ = awake(step(mix(.91, 1. - vTint.a, lounge), h3), fract(h3 * 37.3 + h4 * 5.1));
      gGlow += open * early(lamp_) * mix(.05 * EARLY, on_, sharp * .6 + .4) * uNight * (.35 + .5 * h4 + .3 * h1);
      base = c;
      gRough = mix(.42, .3, open); gMetal = .1 * (1. - open);
    } else if (kind_ < 141.5) {
      // Each blade: a bright lip, a bronze face and the dark gap above it.
      float lip = stripe(vAt.y, .16, fw.y), gap = stripe(vAt.y + .4, .4, fw.y), post = stripe(vAt.x + .025, .05, fw.x);
      vec3 seen = cityMirror(normalize(R0 + vec3(0., .25, 0.)), vWorldP);
      vec3 blade = base * (.62 + .16 * hash12(vec2(floor(vAt.x), cell.y)) * sharp);
      vec3 c = mix(mix(blade, base * 1.25, lip) * (.7 + .8 * spot), tint * .7, gap * .92);
      base = mix(c, base * .5, post * (1. - gap));
      gGlow += seen * mix(1., .25, gap) * mix(.3, .42, lip) * vec3(1., .92, .8);
      gGlow += vec3(1., .9, .74) * lamps_ * vTint.a * (lip * 1.1 + (1. - gap) * .42);
      gRough = .42; gMetal = .1;
    } else if (kind_ < 142.5) {
      float n = max(floor(vGrid.z * 255. + .5), 1.), r = vAt.y * n, wr = fw.y * n;
      // Close by real rods stand before these, which then only show between them.
      float thick = mix(.16, .3, smoothstep(45., 90., distance(cameraPosition, vWorldP)));
      // So many level lines would swim before the eye from far away.
      float rod = mix(stripe(r + .5 + thick * .5, thick, wr), thick, smoothstep(.22, .5, wr)), cable = stripe(vAt.x + .012, .024, fw.x);
      vec2 k = (q - step(.5, q)) * size;
      float knot = (1. - smoothstep(.045, .045 + max(mx, my) + .005, length(k))) * smoothstep(.12, .04, max(mx, my));
      float h1 = hash12(cell + 5.3), h2 = hash12(cell * 1.3 + 1.7);
      vec3 n2 = normalize(N + (T * (h1 - .5) + vec3(0., h2 - .5, 0.)) * .014 * sharp);
      vec3 R = reflect(V, n2), seen = cityMirror(R, vWorldP);
      float fr = .17 + .83 * pow(1. + clamp(dot(V, n2), -1., 0.), 5.), steel_ = clamp(rod + cable, 0., 1.);
      // Behind the glass a tall hall: pale floor, grey depth.
      vec3 inside = tint * (.2 + .16 * noise4(vec2(vAt.x * .7, vAt.y * .4)).r);
      seen = mix(vec3(dot(seen, vec3(.3, .5, .2))), seen, .6);
      gGlow += (1. - steel_) * fr * seen * vec3(.93, 1., .97) + steel_ * .3 * seen;
      gGlow += (1. - steel_) * uSunColor * pow(max(dot(R, uSun), 0.), 900.) * 9. * GLINT;
      // The hall is brightest near its floor and below the roof.
      float high = smoothstep(-9., -5., vAt.y) * (1. - smoothstep(-1.5, .3, vAt.y));
      gGlow += lamps_ * vTint.a * vec3(1., .78, .5) * mix(.18 + .2 * noise4(vec2(vAt.x * 1.1, vAt.y * .8)).g, .1, steel_) * (1. - .55 * high);
      base = mix(mix(inside, base * (.5 + .5 * spot), steel_), vec3(.6), knot);
      gRough = .35; gMetal = .2 * steel_;
    } else if (kind_ < 143.5) {
      float slat = stripe(vWorldP.y / .16, .55, fwidth(vWorldP.y) / .16);
      base = mix(tint, base, slat) * (.8 + .3 * g0.r);
      gGlow += base * cityMirror(R0, vWorldP) * .12;
      gRough = .6;
    } else {
      vec3 seen = cityMirror(normalize(R0 + vec3(0., .1, 0.)), vWorldP);
      seen = mix(vec3(dot(seen, vec3(.3, .5, .2))), seen, .5);
      base *= .9 + .1 * g0.r;
      gGlow += seen * vGrid.x + base * vTint.a * lamps_ * vec3(1., .95, .87);
      gGlow += base * (vGrid.y * step(N.y, -.2) + vGrid.z) * 2.55 * uDay;
      float matt = step(vGrid.x, .01);
      gRough = mix(.36, .9, matt); gMetal = .35 * (1. - matt);
    }`;
