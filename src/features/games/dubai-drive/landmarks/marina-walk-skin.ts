// Surfaces of Marina Walk: its paving, the quay wall with the wave in it, steel
// that shines violet after dark, decks of the pontoons. Everything else is made
// of the finishes in coat.ts, so one material does for the whole promenade.
import * as THREE from "three";
import { patch, recipes } from "../shaders";
import { blueSurfaces, evening } from "./blue-skin";
import { coat, type Finish } from "./coat";
import { gardenSurfaces } from "./khalifa-garden-skin";
import { khalifaSurfaces } from "./khalifa-skin";
import { oldSurfaces } from "./old-skin";

const KIND = { deck: 100, wall: 101, rail: 102, boards: 103, ribs: 104 };
const LED = 105;
const FLAGS = 106;
const TILES = 107;
const [LEAVES, MURAL, WRAP, POOL] = [108, 109, 110, 111];
const LINES = 112;

const rgb = (hex: string) => {
  const v = Number.parseInt(hex.slice(1), 16);
  return [v >> 16, (v >> 8) & 255, v & 255];
};
const make = (
  kind: number,
  hex: string,
  tint: string,
  glow = 0,
  grid = [0, 0, 0, 0],
): Finish => ({
  color: [...rgb(hex), kind],
  tint: [...rgb(tint), Math.round(glow * 255)],
  grid,
});

/**
 * Bands of paving, read off by the distance from the water: 1 long pale planks,
 * 2 with granite instead of the violet band, 3 grey blocks throughout.
 */
export const deck = (style: 0 | 1 | 2 | 3 = 0) =>
  make(KIND.deck, "#ad9d80", "#a07468", 0, [style, 0, 0, 0]);
/** Panels of dark pebbles with a pale wave and a ring, below a smooth cope. */
export const wall = make(KIND.wall, "#b9b1a0", "#5a5148");
/** Brushed steel; `violet` is how strongly the light at the handrail hits it. */
export const steel = (hex = "#b3b7ba", violet = 0) =>
  make(KIND.rail, hex, hex, violet);
/** Planks of `wide` metres that lie across the way a deck runs. */
export const boards = (hex: string, wide = 0.145, edge = "#8c8d8b") =>
  make(KIND.boards, hex, edge, 0, [Math.round(wide * 200), 0, 0, 0]);
/** Narrow slats with dark gaps; `every` metres. */
export const ribs = (hex: string, every: number, gap = "#2b2623") =>
  make(KIND.ribs, hex, gap, 0, [Math.round(every * 1000), 0, 0, 0]);
/** A dotted line of light. */
export const led = (hex = "#4326ff", every = 0.45) =>
  make(LED, "#c3c7cb", hex, 1, [Math.round(every * 100), 0, 0, 0]);
/** Large slabs, w by h metres, wet or dry, lit by what stands around. */
export const flags = (
  hex: string,
  joint: string,
  w: number,
  h: number,
  glow = 0.3,
) =>
  make(FLAGS, hex, joint, glow, [Math.round(w * 50), Math.round(h * 50), 0, 0]);
/** Concrete with ribbons of bright paint that wander along it. */
export const mural = make(MURAL, "#b9ab94", "#6f6250");
/** A lawn cut short. */
export const mown = make(116, "#5f7d36", "#7f9443");
/** String lights wound round a trunk; nothing by day. */
export const wrapped = make(WRAP, "#ffc06a", "#ffc06a", 1);
/** The same in white. */
export const frosted = make(WRAP, "#eef2ff", "#eef2ff", 1);
/** Level lines of light, one every `every` metres (2.5 at most) or `floors` times that; nothing by day. */
export const nightLines = (hex: string, every: number, floors = 1, glow = 1) =>
  make(LINES, hex, hex, glow, [Math.round(every * 100), floors, 0, 0]);
/** Shallow water over a floor of this colour, lit from below at night. */
export const pool = (hex: string, light = "#58d8c0") =>
  make(POOL, hex, light, 0.5);
/** A clipped hedge: small leaves up close, lit from above. */
export const clipped = (hex: string, flower = hex) =>
  make(LEAVES, hex, flower, 0);
/** Broken glazed tiles in shades between two colours. */
export const mosaic = (hex: string, other: string, size = 0.03, glow = 0.3) =>
  make(TILES, hex, other, glow, [Math.round(size * 1000), 0, 0, 0]);

const mine = /* glsl */ `
float kind_ = floor(vCoat.a * 255. + .5);
if (kind_ > 99.5) {
  vec3 base = pow(vCoat.rgb, vec3(2.2)), tint = pow(vTint.rgb, vec3(2.2));
  vec3 V = normalize(vWorldP - cameraPosition), N = normalize(vNormalW) * (gl_FrontFacing ? 1. : -1.);
  vec2 fw = max(fwidth(vAt) * .75, vec2(1e-4));
  float px = max(fw.x, fw.y), near = 1. - smoothstep(.06, .3, px);
  vec4 g0 = noise4(vWorldP.xz * .13 + vWorldP.y * .09), g1 = noise4(vWorldP.xz * 1.9 + vWorldP.y * 1.3), g2 = noise4(vWorldP.xz * 41. + vWorldP.y * 29.);
  float fine = mix(.5, g2.r * .6 + g1.b * .4, smoothstep(.03, .006, px));
  gRough = .8;
  const vec3 VIOLET = vec3(.075, .03, 1.), WARM = vec3(1., .77, .5);
  if (kind_ < 100.5) {
    // Paving. d runs inland from the water, s along the quay.
    float d = -vAt.x, s = vAt.y, style = floor(vGrid.x * 255. + .5);
    vec2 size = vec2(.4, .2); float gap = .007, tone = .13;
    vec3 c = base;
    if (d < .97) {
      c = vec3(.43, .405, .35); size = vec2(4., 9.); gap = .016; tone = .05;
      c *= .86 + .22 * g1.g; c *= 1. - .16 * smoothstep(.12, .0, d) * g0.r;
    } else if (style > 2.5) {
      c = vec3(.34, .345, .34); size = vec2(.2, .1); tone = .3; c *= .75 + .5 * g1.b;
    } else if (style > 1.5 && d < 1.96) {
      c = vec3(.44, .43, .405); size = vec2(.2, .1); tone = .26;
    } else if (d < 1.5) {
      c = vec3(.215, .175, .18); size = vec2(.1, .1); gap = .009; tone = .34;
    } else if (style > .5 && style < 1.5) {
      // Long pale planks of stone by the yacht club.
      c = vec3(.5, .475, .425); size = vec2(.9, .3); tone = .12;
      if (d < 1.95) { c = vec3(.17, .16, .155); size = vec2(.2, .1); }
    } else if (d < 4.9) {
      c = base;
    } else if (d < 5.5) {
      c = vec3(.42, .43, .43); size = vec2(.2, .2); tone = .22;
    } else if (d < 9.86) {
      size = vec2(.105, .105); tone = .5; gap = .01;
      // A pale band crosses the lane every 13 metres.
      float band = abs(fract(s / 13.) * 13. - 6.5);
      c = band < .3 ? vec3(.44, .43, .41) : tint;
    } else {
      c = vec3(.42, .43, .43); size = vec2(.2, .2); tone = .22;
    }
    vec2 q = vec2(s, d) / size; q.x += .5 * mod(floor(q.y), 2.);
    vec2 w = vec2(fw.y, fw.x) / size;
    float flat_ = smoothstep(.35, 1.1, max(w.x, w.y));
    float joint = max(stripe(q.x, gap / size.x, w.x), stripe(q.y, gap / size.y, w.y));
    float each = mix(hash12(floor(q)), .5, flat_);
    c *= 1. + (each - .5) * tone * 1.6;
    c *= 1. - .55 * joint * step(.0, d);
    c *= (.84 + .2 * g0.r + .1 * g1.r) * (.9 + .2 * fine);
    base = c * .84;
    gRough = mix(.85, .6, step(d, .97));
    // Violet from the handrail over the edge, warm pools below the lamps.
    float u = abs(fract((s - 13.) / 26. + .5) - .5) * 26., r2 = u * u + (d - 5.2) * (d - 5.2);
    gGlow += base * uNight * (WARM * (.05 + 1.25 / (1. + r2 * .16) + .16 * smoothstep(8., 14., d)) * .62 + VIOLET * 1.9 * exp(-d * d * .62));
  } else if (kind_ < 101.5) {
    // The quay wall. h is the height above the water, s runs along.
    float s = vAt.x, h = vWorldP.y, t = fract(s / 4.), x = t * 4.;
    float crack = stripe(s / 4. + .002, .0045, fw.x / 4.);
    vec3 cope = base * (.82 + .2 * g1.g + .1 * g0.r);
    // Rain washes dirt down the face.
    float drip = noise4(vec2(s * 1.7, h * .06)).r;
    cope *= 1. - .25 * smoothstep(.52, .8, drip) * smoothstep(1.7, 1.2, h);
    if (N.y < -.5) cope *= .5;
    float top_ = 1.08, crest = .5 + .34 * cos(6.2832 * (t - .8));
    float line_ = h - (.02 + crest * .98);
    float e = max(fw.y, .012);
    float pale = smoothstep(e, -e, line_), groove = smoothstep(.03 + e, .012, abs(line_ - .012));
    float ring = abs(length(vec2(x - 3.2, h - .47)) - .25);
    groove = max(groove, .75 * smoothstep(.022 + e, .008, ring));
    float pebble = mix(.5, noise4(vec2(s, h) * 37.).r, smoothstep(.04, .008, px));
    vec3 dark = tint * (.55 + .9 * pebble) * (.8 + .4 * g1.r);
    vec3 light = vec3(.36, .32, .255) * (.75 + .3 * g1.g + .12 * fine);
    // The wave stands proud of the wall and catches light on its back.
    light *= 1. + .35 * smoothstep(-.12, 0., line_) * step(line_, 0.);
    light *= 1. - .16 * step(length(vec2(x - 3.2, h - .47)), .25);
    vec3 panel = mix(dark, light, pale) * (1. - .7 * groove);
    // Weed and salt at the water line.
    float wetline = smoothstep(.42, .12, h + (g1.r - .5) * .16);
    panel = mix(panel, vec3(.045, .05, .03), wetline * .82);
    panel = mix(panel, vec3(.34, .32, .28), .35 * smoothstep(.05, 0., abs(h - .47 - (g1.b - .5) * .08)));
    base = mix(panel, cope, step(top_ + .001, h));
    base *= 1. - .7 * crack;
    gGlow += base * uNight * (VIOLET * 1.15 * smoothstep(.9, 1.7, h) + vec3(.02));
  } else if (kind_ < 102.5) {
    base *= .9 + .12 * g0.r;
    gRough = .34; gMetal = .5;
    gGlow += base * cityMirror(reflect(V, N), vWorldP) * .42;
    gGlow += base * uNight * (VIOLET * 2.6 * vTint.a + WARM * .07);
  } else if (kind_ < 103.5) {
    // Planks lie across the deck; x runs along the deck.
    float size = vGrid.x * 1.275, q = vAt.x / size, w = fw.x / size, each = mix(hash12(vec2(floor(q), 3.)), .5, smoothstep(.4, 1.2, w));
    base *= (.8 + .42 * each) * (.84 + .3 * noise4(vec2(vAt.x * 9., vAt.y * 1.1)).r);
    base *= 1. - .72 * stripe(q, .055, w);
    base *= .92 + .16 * fine;
    gGlow += base * uNight * (WARM * .05 + VIOLET * .1);
  } else if (kind_ < 104.5) {
    float size = max(vGrid.x * .255, .004), w = fw.x / size;
    float slot = mix(stripe(vAt.x / size, .3, w), .3, smoothstep(.4, 1.2, w));
    base = mix(base * (.86 + .25 * hash12(vec2(floor(vAt.x / size), 7.)) * near), tint, slot);
    gRough = .6;
    gGlow += base * uNight * WARM * .22;
  } else if (kind_ < 105.5) {
    float size = max(vGrid.x * 2.55, .02), w = fw.x / size;
    float on = stripe(vAt.x / size, .34, w);
    gGlow += tint * uNight * (.35 + 5. * on);
    base = mix(base, vec3(.7), on * .5);
  } else if (kind_ < 106.5) {
    vec2 size = max(vGrid.xy * 5.1, vec2(.05)), q = vAt / size; q.x += .5 * mod(floor(q.y), 2.);
    vec2 w = fw / size; float flat_ = smoothstep(.35, 1.1, max(w.x, w.y));
    float joint = max(stripe(q.x, .008 / size.x, w.x), stripe(q.y, .008 / size.y, w.y));
    base *= 1. + (mix(hash12(floor(q)), .5, flat_) - .5) * .2;
    base = mix(base, tint, joint * .8) * (.84 + .2 * g0.r + .1 * g1.g) * (.92 + .16 * fine);
    gGlow += base * WARM * vTint.a * uNight * (.5 + .6 * g0.g);
  } else if (kind_ > 139.5) {${khalifaSurfaces}
  } else if (kind_ > 129.5) {${gardenSurfaces}
  } else if (kind_ > 122.5) {${blueSurfaces}
  } else if (kind_ > 119.5 && kind_ < 122.5) {${oldSurfaces}
  } else if (kind_ > 115.5) {
    vec2 p = vWorldP.xz; float blades = mix(.5, noise4(p * 31.).g * .6 + g2.r * .4, smoothstep(.06, .01, px));
    base = mix(base, tint, clamp(g1.r * .6 + noise4(p * .31).g * .7 - .15, 0., 1.)) * (.42 + .85 * blades) * (.85 + .25 * g0.r);
    gRough = 1.; gGlow += base * uNight * WARM * .1;
  } else if (kind_ > 111.5) {
    if (uNight < .05) discard;
    float size = vGrid.x * 2.55 * floor(vGrid.y * 255. + .5), w = fw.y / size;
    float on = mix(stripe(vAt.y / size, .09, w), .1, smoothstep(.5, 1.5, w));
    if (on < .03) discard;
    base = tint; gGlow += tint * uNight * vTint.a * on * (2.2 + .8 * g0.r);
  } else if (kind_ > 110.5) {
    vec2 p = vWorldP.xz; float t = uTime;
    vec2 n = (noise4(p * 1.3 + vec2(t * .5, -t * .4)).rg + noise4(p * 3.1 - vec2(t * .7, t * .3)).gb - 1.) * .09;
    vec3 Nw = normalize(vec3(n.x, 1., n.y)), R = reflect(V, Nw);
    float fr = .02 + .9 * pow(1. - clamp(dot(-V, Nw), 0., 1.), 5.);
    vec2 q = (vAt + n * .5) / .12, f = fract(q);
    float line_ = mix(max(step(f.x, .08), step(f.y, .08)), .15, smoothstep(.1, .5, px / .12));
    float web = smoothstep(.12, .0, abs(noise4(p * 2.3 + n * 9. + t * .15).r - .5));
    base *= (.8 + .4 * hash12(floor(q)) * near) * (1. - .3 * line_) * (1. + .5 * web * uDay);
    gGlow += fr * cityMirror(vec3(R.x, abs(R.y) + .01, R.z), vWorldP) + tint * vTint.a * uNight * (.5 + web);
    gRough = .3;
  } else if (kind_ > 109.5) {
    if (uNight < .05) discard;
    vec2 q = vec2(atan(N.z, N.x) * .35, vWorldP.y) / vec2(.085, .075); q.x += .5 * mod(floor(q.y), 2.);
    vec2 f = fract(q) - .5; float w = px / .08;
    float dot_ = mix(smoothstep(.34, .12, length(f)), .2, smoothstep(.35, 1., w));
    if (dot_ < .03) discard;
    base = tint; gGlow += tint * uNight * dot_ * 3.4 * (.7 + .6 * hash12(floor(q)));
  } else if (kind_ > 108.5) {
    // Ribbons follow each other along the steps and change their colour.
    vec2 p = vec2(vAt.x, vWorldP.y * 1.9 + abs(vAt.y) * .2);
    float wave_ = .5 * sin(p.x * .55) + .33 * sin(p.x * 1.31 + 1.) + (noise4(p * vec2(.9, 1.4)).r - .5) * 1.7;
    float v = (p.y - 5.4 + wave_) * .68, band = floor(v * 3.2 + p.x * .11), e = max(px * 3.2, .02);
    float on = smoothstep(1.15, 1.1, abs(v)) * smoothstep(.36, .42, noise4(vec2(p.x * .55 + 3., band * 7.)).g);
    float h1 = hash12(vec2(band, floor(p.x * .23 + band * .37)));
    vec3 hue = h1 < .16 ? vec3(.86, .28, .02) : h1 < .32 ? vec3(.03, .3, .3) : h1 < .48 ? vec3(.12, .06, .28) : h1 < .62 ? vec3(.72, .1, .07) : h1 < .78 ? vec3(.9, .5, .08) : h1 < .9 ? vec3(.06, .44, .36) : vec3(.8, .28, .32);
    float lines_ = stripe(v * 11. + p.x * .4, .22, px * 11.) * step(.55, hash12(vec2(band, 4.)));
    hue = mix(hue, vec3(.02, .02, .05), lines_ * .8);
    base *= (.86 + .2 * g0.r) * (.92 + .16 * fine);
    base = mix(base, hue * (.85 + .2 * g1.r), on);
    gGlow += base * uNight * WARM * .3;
  } else if (kind_ > 107.5) {
    // Leaves of 3 cm in clumps, with dark gaps between them.
    vec3 P = vWorldP; vec2 lp = abs(N.y) > .7 ? P.xz : abs(N.x) > abs(N.z) ? P.zy : P.xy;
    vec2 q = lp / .034 + (noise4(lp * 6.).rg - .5) * 2.4, c = floor(q), f = fract(q) - .5;
    float show = smoothstep(.02, .006, px), h1 = hash12(c), a = h1 * 6.283;
    vec2 r = mat2(cos(a), sin(a), -sin(a), cos(a)) * (f - (vec2(hash12(c + 1.7), hash12(c + 5.3)) - .5) * .7);
    float blade = 1. - smoothstep(.18, .52, length(r * vec2(.85, 1.7)));
    float clump = smoothstep(.22, .78, noise4(lp * 3.1).g * .45 + noise4(lp * 9.).r * .35 + noise4(lp * 27.).b * .2);
    float leaf_ = mix(.52, blade * (.55 + .75 * hash12(c + 9.)), show);
    vec3 bloom = mix(base, tint, step(.965, hash12(floor(lp / .09) + 3.)) * show);
    base = bloom * (.26 + 1.05 * leaf_) * (.42 + .86 * clump) * (.88 + .2 * g0.r);
    base *= mix(.8, 1.12, step(.7, N.y));
    gRough = 1.;
    gGlow += base * uNight * WARM * .1;
  } else {
    float size = max(vGrid.x * .255, .008);
    vec2 q = vAt / size + (noise4(vAt * 9.).rg - .5) * .8, f = fract(q);
    float w = px / size, h1 = mix(hash12(floor(q)), .5, smoothstep(.4, 1.2, w));
    float grout = mix(max(step(f.x, .1), step(f.y, .1)), .19, smoothstep(.2, .7, w));
    base = mix(mix(base, tint, smoothstep(.25, .75, h1 * .7 + g1.r * .3)) * (.75 + .5 * h1), vec3(.5, .49, .46), grout);
    gRough = .25;
    gGlow += base * cityMirror(reflect(V, N), vWorldP) * .25 * (1. - grout) + base * vTint.a * uNight;
  }
  diffuseColor.rgb = base;
} else {`;

let shared: THREE.Material | null = null;
/** coat.ts and the surfaces above in one material. */
export function walkSkin() {
  if (shared) return shared;
  const edits = recipes.get(coat())?.edits;
  if (!edits) return coat();
  shared = patch(
    new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }),
    "marina-walk",
    {
      ...edits,
      // Posts stand in many places at once.
      vertexMain: `${edits.vertexMain}
#ifdef USE_INSTANCING
vNormalW = mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal;
vWorldP = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;
#endif`,
      // On sharp bends a strip of paving folds and shows its back; what lies
      // level is lit from above all the same.
      normal: `${edits.normal ?? ""}
if (vNormalW.y > .9 && cameraPosition.y > vWorldP.y) normal = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);`,
      color: `${mine}\n${edits.color}\n${evening}\n}`,
    },
  );
  return shared;
}

/** Gives everything in a group the material of the promenade. */
export function dress(group: THREE.Group) {
  const skin = walkSkin();
  group.traverse((o) => {
    if (o instanceof THREE.Mesh) o.material = skin;
  });
  return group;
}
