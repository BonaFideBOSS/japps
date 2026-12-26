// The ground of a street in one mesh, whatever it is paved with: asphalt, blocks,
// bricks, slabs, kerbs and the paint on them, after photographs from the streets of
// Dubai Marina, December 2026. What a surface is made of travels with its corners,
// its pattern follows the street round every bend.
import * as THREE from "three";
import { mirror } from "../facade";
import { asphalt } from "../road-material";
import { patch } from "../shaders";
import type { Point } from "./kit";

/** Numbers of the surfaces in the shader. */
const LAID = {
  asphalt: 0,
  /** Blocks of 20 by 10 cm, herringbone, half of them along the street. */
  zigzag: 1,
  /** The same turned by 45 degrees. */
  slant: 2,
  /** Bricks of 20 by 10 cm in running bond along the street. */
  bricks: 3,
  /** One row of blocks laid across the street. */
  border: 4,
  /** Kerb stones a metre long, plain, and black and white by turns. */
  kerb: 5,
  painted: 6,
  /** Polished slabs of 60 cm, a red strip after every fourth. */
  granite: 7,
  /** Rough sandstone, 30 cm wide and as long as it comes. */
  flags: 8,
  concrete: 9,
  /** Cast covers of shafts, square and round. */
  cover: 10,
  lid: 11,
  turf: 12,
  soil: 13,
  /** Tiles of 60 cm with fine joints. */
  tiles: 14,
  /** Blocks of 20 by 10 cm in running bond across the street. */
  courses: 15,
  /** Red and grey blocks of 20 by 10 cm in pairs, crosswise like a basket. */
  basket: 16,
  /** Riven slate, slabs of 41 cm in fields of two shades. */
  slate: 17,
  /** Polished dark marble with pale veins that mirrors the sky. */
  marble: 18,
  /** Fired bricks of 20 by 10 cm in running bond, pale sand in their joints. */
  clay: 19,
  /** Small tiles of 10 cm, each a shade of its own. */
  mosaic: 20,
  /** Lawn of low succulents: dense cushions of small thick leaves. */
  succulents: 21,
  /** Granite setts split by hand, with open joints. */
  setts: 22,
  /** Yellow slabs with knobs before a crossing. */
  studs: 23,
  /** Cement slabs of 40 by 20 cm in running bond, two greys, trodden smooth. */
  cycleway: 24,
  /** Bricks like `clay`, laid across the way as on most pavements here. */
  across: 25,
  /** Bricks like `clay`, all of one tone, grey dirt in their joints. */
  plum: 26,
} as const;
export type Laid = keyof typeof LAID;

/** Usual colours, in the tone the photographs show in even light. */
const HUES: Record<Laid, string> = {
  asphalt: "#454647",
  zigzag: "#69676a",
  slant: "#756b60",
  bricks: "#765f5b",
  border: "#6a6d6b",
  kerb: "#918e87",
  painted: "#c9c7c1",
  granite: "#666a6e",
  flags: "#8f867c",
  concrete: "#96938c",
  cover: "#6d6b68",
  lid: "#625f5c",
  turf: "#4d7a34",
  soil: "#8c7a63",
  tiles: "#a8a5a0",
  courses: "#6e6863",
  basket: "#74797a",
  slate: "#5f6668",
  marble: "#5a6064",
  clay: "#7d4a41",
  mosaic: "#b3b1aa",
  succulents: "#474a2b",
  setts: "#6b665f",
  studs: "#c2a35a",
  cycleway: "#5a5e61",
  across: "#776863",
  plum: "#473d40",
};

export interface Look {
  /** Metres above the height of the place, or a slope told for each point. */
  up?: number | ((x: number, z: number) => number);
  hue?: string;
  /** 0 clean and new to 1 worn, stained, with patches of other stones. */
  worn?: number;
  /** Road paint; what lies below shows through it. */
  paint?: "white" | "yellow";
}
interface Flat extends Look {
  /** Which way the pattern runs, radians from east towards south. */
  along?: number;
  /** Where the pattern begins. */
  from?: Point;
  holes?: Point[][];
}

let shared: THREE.MeshStandardMaterial | null = null;
/** One material for all of it; `vOn` is where on its surface a point lies. */
function material() {
  shared ??= patch(new THREE.MeshStandardMaterial(), "dubai-street-ground", {
    vertexHead:
      "attribute vec3 aOn; attribute vec4 aHue; varying vec3 vOn; varying vec4 vHue; varying vec3 vGroundN;",
    vertexMain:
      "vOn = aOn; vHue = aHue; vGroundN = mat3(modelMatrix) * objectNormal;",
    fragmentHead: /* glsl */ `
varying vec3 vOn; varying vec4 vHue; varying vec3 vGroundN;
vec3 groundN;
${mirror}
${asphalt}
// How much of a pixel a joint takes, w metres wide and d metres away.
// Where a stone is no larger than a few pixels only the mean of it is left, or else
// the ground breaks up into dots and arcs that crawl with every step.
float gUnit;
float seam(float d, float w, float px) {
  float line = smoothstep(w * .5 + px, w * .5 - min(px, w * .4), d) * min(w * 1.3 / px, 1.);
  return mix(line, min(w * 2. / gUnit, 1.), smoothstep(.16, .4, px / gUnit));
}`,
    color: /* glsl */ `
float code = floor(vOn.z + .5), coat_ = floor(code / 32.), kind = code - coat_ * 32.;
vec2 at = vOn.xy; float px = max(max(fwidth(at.x), fwidth(at.y)) * .7, 1e-4);
vec4 n1 = noise4(at * .33 + 3.), n2 = noise4(at * 2.3 + 11.);
// Size of one stone in metres.
gUnit = kind < 4.5 ? .133 : kind < 6.5 ? 1. : kind < 7.5 ? .6 : kind < 8.5 ? .45 : kind < 13.5 ? .3 : kind < 14.5 ? .6
  : kind > 16.5 && kind < 17.5 ? .41 : kind > 17.5 && kind < 18.5 ? .8 : kind > 19.5 && kind < 20.5 ? .1
  : kind > 22.5 && kind < 23.5 ? .4 : kind > 23.5 && kind < 24.5 ? .267 : .133;
float close = 1. - smoothstep(.0012, .012, px), mid = 1. - smoothstep(.12, .38, px / gUnit), worn = vHue.a;
float grain = (hash12(floor(at * 420.)) - .5) * close + (noise4(at * 55.).r - .5) * .4 * (1. - smoothstep(.006, .03, px));
vec3 own = vHue.rgb * vHue.rgb, c = own; vec2 lean = vec2(0.); gRough = .86;
float gap = 0.;
if (kind < .5) {
  vec2 grit; c = asphalt(at, px, grit);
  c = mix(c * .74, c * 1.5 + vec3(.012, .011, .009), .5) * (own / .0735);
  // Fine cracks and darker patches of repairs.
  c *= 1. - .2 * worn * smoothstep(.62, .7, noise4(floor(at / vec2(2.2, 5.)) * 7.3).g);
  lean = grit; gRough = .93;
} else if (kind > 15.5 && kind < 16.5) {
  // Two blocks side by side, the next two across them; sand in the joints.
  vec2 tile = floor(at / .2), q = mod(at, .2); bool red = mod(tile.x + tile.y, 2.) > .5;
  if (!red) q = q.yx;
  vec2 cell = tile * 2. + vec2(floor(q.x / .1), 0.), f = vec2(mod(q.x, .1), q.y), e = min(f, vec2(.1, .2) - f);
  float d = min(e.x, e.y), h1 = hash12(cell + 9.), h2 = hash12(cell + 71.);
  if (red) c = own * vec3(1.26, .74, .71);
  c *= (1. + (h1 - .5) * mix(.2, .36, worn) * mid) * (.84 + .28 * n1.g + .1 * (n2.r - .5)) * (1. + grain * .35);
  c *= 1. - worn * .25 * smoothstep(.68, .86, noise4(at * .55 + 17.).b);
  c = mix(c, vec3(.21, .195, .175) * (.75 + .5 * n2.g), seam(d, .006, px) * (.45 + .3 * n2.b));
  lean = ((step(vec2(.05, .1), f) * 2. - 1.) * step(e, e.yx) * smoothstep(.013, .003, d) * .45 + (vec2(h1, h2) - .5) * .05) * mix(.2 * mid, 1., close);
  if (!red) lean = lean.yx;
  gRough = .82;
} else if (kind > 16.5 && kind < 17.5) {
  vec2 cell = floor(at / .41), f = mod(at, .41), e = min(f, .41 - f); float h1 = hash12(cell + 9.), h2 = hash12(cell + 71.);
  float pale = mod(floor(cell.x * .5) + floor(cell.y * .5), 2.);
  // The stone splits in thin layers, whose edges run across each slab.
  vec2 w = at * (h1 > .5 ? vec2(3., 9.) : vec2(8., 3.5)) + h2 * 30.; vec4 layer = noise4(w), thin = noise4(w * 2.7 + 5.);
  c *= mix(.52, 1.75, clamp(.1 + pale * .62 + (h2 - .5) * .4, 0., 1.)) * (.62 + .48 * layer.r + .3 * thin.g);
  c *= 1. - .3 * smoothstep(.04, 0., abs(layer.g - .5)) * mid;
  c = mix(c, vec3(.2, .17, .13), .3 * smoothstep(.6, .85, n2.b) * worn) * (1. + grain * .3);
  c = mix(c, c * .35, seam(min(e.x, e.y), .008, px) * .85);
  lean = (layer.ba - .5) * .3 * mid; gRough = .66;
} else if (kind > 17.5 && kind < 18.5) {
  vec2 size = vec2(.6, 1.2), cell = floor(at / size), f = mod(at, size), e = min(f, size - f); float h1 = hash12(cell + 9.);
  // Veins flow through all slabs in one direction, folded and torn on the way.
  vec2 w = at + (noise4(at * .7 + 3.).rg - .5) * .34 + (noise4(at * 2.7).rg - .5) * .2 + (noise4(at * 11.).rg - .5) * .09 + (noise4(at * 31.).rg - .5) * .03; float run = w.x * .8 + w.y * 1.2, across = w.y - w.x;
  float wide = noise4(vec2(run * 7., across * .9)).r, slim = noise4(vec2(run * 43., across * 2.6) + 9.).g, hair = mix(.5, noise4(vec2(run * 130., across * 6.) + 31.).b, 1. - smoothstep(.004, .02, px));
  float vein = smoothstep(.36, .72, wide * .26 + slim * .36 + hair * .24 + noise4(w * vec2(1.3, 2.1) + 40.).b * .14);
  vec3 way = normalize(vRay), up_ = normalize(vGroundN); float flat_ = smoothstep(.5, .9, up_.y);
  c = mix(own * .2, own * 1.05, vein * vein * (.45 + .55 * slim)) * (1. + (h1 - .5) * .24) * vec3(1.02, 1., .97);
  // Faces of the steps show more of the pale and rusty layers.
  c = mix((c * 1.5 + vec3(.045) * wide) * vec3(.95, .99, 1.03), c, flat_);
  c = mix(c, vec3(.19, .175, .15), .08 * smoothstep(.62, .8, n1.b)); c = mix(c, c * .4, seam(min(e.x, e.y), .004, px) * .7);
  // Polish: the shop front behind the terrace stands upside down in the floor, white
  // pillars between dark glass; further up the ceiling hides most of the sky.
  vec3 q_ = vRay + cameraPosition, back = reflect(way, up_), seen = cityMirror(back, q_) * mix(.5, .22, flat_);
  // The front of the house in metres: along it, and out of it.
  const mat2 turn_ = mat2(.96136, -.2753, .2753, .96136); vec2 l_ = turn_ * (q_.xz - vec2(-14868.6, 14067.7)), d_ = turn_ * back.xz;
  if (up_.y > .9 && d_.y < -1e-3) {
    float t = (-1.4 - l_.y) / d_.y, x = l_.x + d_.x * t, y = back.y * t, soft_ = .02 + .012 * t;
    float pillar = 0.; vec2 at_[5]; at_[0] = vec2(11.3, .2); at_[1] = vec2(15.6, .3); at_[2] = vec2(20.15, .25); at_[3] = vec2(25.25, .15); at_[4] = vec2(29.17, .22);
    for (int i = 0; i < 5; i++) pillar = max(pillar, smoothstep(at_[i].y + soft_, at_[i].y - soft_, abs(x - at_[i].x)));
    vec3 front = mix(vec3(.05, .055, .06) + .06 * noise4(vec2(x * .6, y * .4)).r, vec3(.55, .57, .59), pillar) * mix(vec3(1.), vec3(.5, .45, .36), uNight);
    front = mix(front, vec3(.3, .31, .32) * mix(1., .4, uNight), smoothstep(3.3, 3.5, y));
    seen = mix(seen, front, step(0., t) * smoothstep(3.6, 4.6, x) * smoothstep(30.6, 29.6, x));
  }
  float fr = .075 + .925 * pow(1. + clamp(dot(way, up_), -1., 0.), 5.), dull = worn * .4 * smoothstep(.45, .75, noise4(at * .45 + 23.).g);
  gGlow += fr * seen * (1. - dull);
  // The light of the sky itself is left to the picture above.
  gRough = .9;
} else if ((kind > 18.5 && kind < 19.5) || kind > 24.5) {
  bool plain = kind > 25.5, over = kind > 24.5 && !plain; vec2 size = vec2(.1, .2), p = over ? at.yx : at; float row = floor(p.x / size.x); p.y += mod(row, 2.) * .1;
  vec2 cell = vec2(row, floor(p.y / size.y)), f = mod(p, size), e = min(f, size - f);
  float d = min(e.x, e.y), h1 = hash12(cell + 9.), h2 = hash12(cell + 71.);
  c *= 1. + (h1 - .5) * mix(.24, .9, worn) * mid;
  // Dark grey ones among them, in some places a whole patch.
  c = mix(c, own.ggg * vec3(.68, .6, .59), step(.95 - .3 * smoothstep(.56, .74, noise4(at * .31 + 7.).r) * worn, h2) * (plain ? 0. : .85) * mid);
  c *= .84 + .3 * n1.g + .12 * (n2.r - .5);
  c *= 1. - worn * .5 * smoothstep(.58, .86, noise4(at * .55 + 17.).b);
  // Dust dulls all of it, thicker by patches; pale sand in thin joints.
  c = mix(c, vec3(.27, .25, .247), worn * (.12 + .4 * smoothstep(.35, .8, n1.r)));
  c *= 1. + grain * .34;
  c = mix(c, (plain ? vec3(.125, .117, .128) : vec3(.37, .335, .305)) * (.75 + .5 * n2.g), seam(d, .0065, px) * (.55 + .3 * n2.b));
  if (plain) c *= 1. - .5 * smoothstep(.925, .95, noise4(at * 3.7 + 5.).a) * close;
  lean = ((step(size * .5, f) * 2. - 1.) * step(e, e.yx) * smoothstep(.013, .003, d) * .45 + (vec2(h1, h2) - .5) * .05) * mix(.2 * mid, 1., close);
  if (over) lean = lean.yx;
  gRough = .86;
} else if (kind > 19.5 && kind < 20.5) {
  vec2 cell = floor(at / .1), f = mod(at, .1), e = min(f, .1 - f); float h1 = hash12(cell + 9.), h2 = hash12(cell + 71.);
  c *= (1. + (h1 - .5) * .2 * mid) * (.85 + .24 * n1.g + .1 * (n2.r - .5));
  c = mix(c, c * vec3(.86, .87, .92), step(.9, h2) * .6 * mid);
  c *= 1. - worn * .3 * smoothstep(.62, .84, noise4(at * .55 + 17.).b);
  c = mix(c, c * .3, seam(min(e.x, e.y), .0085, px) * .9) * (1. + grain * .25);
  lean = (vec2(h1, h2) - .5) * .02 * close; gRough = .5 + .25 * n2.g;
} else if (kind > 20.5 && kind < 21.5) {
  vec4 clump = noise4(at * 17.), twig = noise4(at * 118. + clump.rg * 3.);
  float tip = smoothstep(.45, .85, twig.r) * (1. - smoothstep(.003, .02, px));
  c *= .55 + .7 * clump.r * (.65 + .5 * n1.g) + .5 * tip;
  // Earth shows where the cushions have not closed.
  c = mix(c, vec3(.075, .055, .035), smoothstep(.62, .8, noise4(at * 2.1 + 40.).g) * .55 * worn);
  lean = (twig.gb - .5) * .9 * close + (clump.gb - .5) * .35 * mid; gRough = .95;
} else if (kind > 21.5 && kind < 22.5) {
  // Granite setts split by hand, in rows that wander a little, grit in open joints.
  vec2 w = at + (noise4(at * 1.1).rg - .5) * .05 + (noise4(at * 6.3).rg - .5) * .026; float row = floor(w.x / .1);
  float y = w.y + hash12(vec2(row, 5.)) * .31, i = floor(y / .125); vec2 size = vec2(.1, .125), cell = vec2(row, i);
  vec2 f = vec2(w.x - row * .1, y - i * .125), e = min(f, size - f); float d = min(e.x, e.y), h1 = hash12(cell + 9.), h2 = hash12(cell + 71.);
  vec4 rough = noise4(at * 29. + h1 * 9.);
  c *= (1. + (h1 - .5) * mix(.28, .46, worn) * mid) * (.8 + .34 * n1.g + .12 * (n2.r - .5)) * (1. + (rough.r - .5) * .4 * close + grain * .45);
  c = mix(c, c * vec3(1.14, 1.02, .86), step(.62, h2) * .7 * mid);
  // Tyres and grease have blackened it in broad patches.
  c *= 1. - worn * (.42 * smoothstep(.52, .8, noise4(at * .42 + 17.).b) + .4 * smoothstep(.92, .955, noise4(at * 2.9 + 5.).a) * close);
  c = mix(c, own * .42, seam(d, .011, px) * .8);
  lean = ((step(size * .5, f) * 2. - 1.) * step(e, e.yx) * smoothstep(.034, .005, d) * .75 + (vec2(h1, h2) - .5) * .15 + (rough.gb - .5) * .3 * close) * mix(.2, 1., mid);
  gRough = .8;
} else if (kind > 22.5 && kind < 23.5) {
  // Slabs of 40 cm with rows of round knobs that a foot can feel.
  vec2 cell = floor(at / .4), f = mod(at, .4), e = min(f, .4 - f), q = mod(at, .0667) - .0333; float r = length(q), h1 = hash12(cell + 9.);
  c *= (1. + (h1 - .5) * .18 * mid) * (.8 + .3 * n1.g + .16 * (n2.r - .5)) * (1. - .34 * worn * smoothstep(.5, .8, noise4(at * 1.7 + 17.).b)) * (1. + grain * .3);
  c *= mix(.94, 1.1, smoothstep(.014, .01, r) * close); c = mix(c, c * .42, seam(min(e.x, e.y), .006, px));
  lean = q / .0135 * smoothstep(.018, .0125, r) * smoothstep(.006, .012, r) * .8 * close; gRough = .8;
} else if (kind > 23.5 && kind < 24.5) {
  vec2 size = vec2(.2, .4), p = at; float row = floor(p.x / size.x); p.y += mod(row, 2.) * .2;
  vec2 cell = vec2(row, floor(p.y / size.y)), f = mod(p, size), e = min(f, size - f);
  float d = min(e.x, e.y), h1 = hash12(cell + 9.), h2 = hash12(cell + 71.);
  c *= mix(1., mix(.84, 1.2, step(.56, h1)) + (h2 - .5) * .12, mid) * (.88 + .22 * n1.g + .08 * (n2.r - .5));
  c *= 1. - worn * .25 * smoothstep(.62, .84, noise4(at * .5 + 17.).b);
  c = mix(c, c * .42, seam(d, .006, px) * .85) * (1. + grain * .22);
  lean = (vec2(h1, h2) - .5) * .03 * close; gRough = .52 + .3 * n2.g;
} else if (kind < 4.5 || kind > 14.5) {
  // Blocks and bricks: which one, and where on it.
  vec2 size = vec2(.1, .2), cell, f, p = at;
  if (kind > 14.5) p = p.yx;
  if (kind < 2.5) {
    if (kind > 1.5) p = mat2(.7071, .7071, -.7071, .7071) * at;
    vec2 q = p / .1, k0 = floor(q); float k = mod(k0.x - k0.y, 4.); bool flat_ = k < 1.5;
    cell = flat_ ? vec2(k0.x - k, k0.y) : vec2(k0.x, k0.y + k - 3.);
    f = (q - cell) * .1; size = flat_ ? size.yx : size;
  } else if (kind < 3.5 || kind > 14.5) {
    float row = floor(p.x / size.x); p.y += mod(row, 2.) * .1;
    cell = vec2(row, floor(p.y / size.y)); f = mod(p, size);
  } else {
    size = vec2(.21, .1); cell = vec2(0., floor(p.y / .1)); f = vec2(p.x, mod(p.y, .1));
  }
  vec2 e = min(f, size - f); float d = min(e.x, e.y), h1 = hash12(cell + 9.), h2 = hash12(cell + 71.);
  // Sand fills the joints and lies on the worn edges, so they are paler than the stones.
  gap = seam(d, .0035, px);
  float rim = seam(d, .017, px);
  if (kind > 2.5 && kind < 3.5) {
    // Repaired fields of redder bricks, straight along the courses.
    float other = step(.8, hash12(floor(vec2(at.x / .8, at.y / 2.6)) + 17.)) * worn;
    c = mix(c, c * vec3(1., .86, .9), other);
    c = mix(c, c * vec3(1.08, 1.12, 1.02), step(.82, h2) * .6 * mid);
  }
  c *= 1. + (h1 - .5) * mix(.2, .34, worn) * mid;
  c *= .86 + .26 * n1.g + .1 * (n2.r - .5);
  // Rubber, oil and chewing gum.
  c *= 1. - worn * (.24 * smoothstep(.68, .86, noise4(at * .55 + 17.).b) + .3 * smoothstep(.93, .96, noise4(at * 3.7 + 5.).a) * close);
  c *= 1. + grain * .36;
  lean = ((step(size * .5, f) * 2. - 1.) * step(e, e.yx) * smoothstep(.013, .003, d) * .5 + (vec2(h1, h2) - .5) * .05) * mix(.2 * mid, 1., close);
  if (kind < 1.5 || kind > 2.5) {} else lean = mat2(.7071, -.7071, .7071, .7071) * lean;
  if (kind > 14.5) lean = lean.yx;
  c = mix(c, own * 1.42 + .02, rim * .5);
  c = mix(c, own * .5, gap * .7);
  gRough = .8;
} else if (kind < 6.5) {
  float along = at.y, part = floor(along), d = min(fract(along), 1. - fract(along));
  if (kind > 5.5) c = mix(c, vec3(.022), stripe(along * .5, .5, px * .5));
  c = mix(c, vec3(.3, .285, .26), smoothstep(.6, .8, noise4(at * 6. + part).r) * .5 * worn);
  c *= (.84 + .3 * n1.g * n2.r) * (1. + (hash12(vec2(part, 3.)) - .5) * .12) * (1. + grain * .3);
  c *= (1. - .6 * seam(d, .01, px)) * mix(.62, 1., smoothstep(0., .08, at.x));
} else if (kind < 7.5) {
  // Fields of four slabs between strips of red stone, as wet as polish looks.
  const float F = 2.52; vec2 q = mod(at, F), on = step(q, vec2(.12)); float red = max(on.x, on.y);
  vec2 s = q - .12, cell = floor(s / 1.2) + floor(at / F) * 5., f = mod(s, 1.2), e = min(f, 1.2 - f);
  float d = red > .5 ? 9. : min(e.x, e.y), h1 = hash12(cell + 3.);
  vec2 k = min(abs(q - .12), min(q, F - q)); d = min(d, min(k.x, k.y));
  vec4 vein = noise4(at * vec2(1.7, 5.3) + h1 * 31.), fleck = noise4(at * 23. + h1 * 7.);
  c = mix(own * (.72 + .5 * h1), own * vec3(1.32, .9, .84), red);
  c *= .74 + .3 * vein.r + .26 * (fleck.g - .5) + .2 * (n1.r - .5); c *= 1. + grain * .3;
  c = mix(c, c * .45 + .006, seam(d, .006, px));
  // Dust dulls the polish in patches.
  float dull = smoothstep(.35, .75, noise4(at * .45 + 23.).g * .7 + n2.b * .3) * worn;
  c = mix(c, vec3(.24, .235, .225), dull * .45);
  lean = (n2.rg - .5) * .012 + (vec2(h1, hash12(cell + 51.)) - .5) * .008;
  // Flamed slabs lie between the polished ones and mirror nothing.
  gRough = mix(mix(.26, .74, step(.42, h1) * (1. - red)), .7, dull);
} else if (kind < 8.5) {
  float row = floor(at.x / .4), y = at.y + hash12(vec2(row, 5.)) * 9., i = floor(y / 1.9), t = mod(y, 1.9);
  float cut = .55 + .8 * hash12(vec2(row, i + 40.)); bool second = t > cut; vec2 cell = vec2(row, i * 2. + (second ? 1. : 0.));
  float dy = second ? min(t - cut, 1.9 - t) : min(t, cut - t), dx = min(mod(at.x, .4), .4 - mod(at.x, .4)), h1 = hash12(cell + 9.);
  c *= mix(vec3(.86, .82, .8), vec3(1.2, 1.2, 1.18), h1 * h1) * (.8 + .22 * n1.r + .3 * (n2.g - .5) + .3 * (noise4(at * 7. + h1 * 50.).r - .5));
  c = mix(c, c * vec3(1.02, .9, .85), step(.8, hash12(cell + 77.)) * .7);
  c *= 1. + grain * .5; c = mix(c, c * .5, seam(min(dx, dy), .008, px) * .8);
  lean = (noise4(at * 9.).rg - .5) * .16 * mid; gRough = .82;
} else if (kind < 9.5) {
  c *= (.8 + .3 * n2.g + .16 * n1.r) * (1. + grain * .4) * (1. - .3 * worn * smoothstep(.6, .8, noise4(at * .8 + 31.).r));
} else if (kind < 11.5) {
  // Rows of raised pads; round covers have straight bars.
  float bars = step(10.5, kind); vec2 q = at / vec2(.075, .045), g = floor(q);
  q = vec2(fract(q.x + mod(g.y, 2.) * .5), fract(q.y)) - .5;
  float pad = mix(smoothstep(.44, .34, abs(q.x)) * smoothstep(.4, .26, abs(q.y)), smoothstep(.02, .012, abs(mod(at.x, .05) - .025)), bars);
  c *= mix(.3, 1., mix(.55, pad, 1. - smoothstep(.01, .05, px))) * (.75 + .5 * n2.r);
  lean = -q * (1. - pad) * .5 * close; gRough = .6; gMetal = .3;
} else if (kind < 12.5) {
  float blade = noise4(at * vec2(64., 9.)).r * (1. - smoothstep(.004, .03, px)); c *= .72 + .3 * n1.r + .5 * blade; gRough = 1.;
} else if (kind < 13.5) {
  c *= (.75 + .25 * n1.r + .3 * n2.g) * (1. + grain * .9); gRough = 1.;
} else {
  vec2 cell = floor(at / .6), f = mod(at, .6), e = min(f, .6 - f); float h1 = hash12(cell + 3.);
  c *= (1. + (h1 - .5) * .1) * (.86 + .22 * n1.g + .1 * (noise4(at * 19.).r - .5)) * (1. - .55 * seam(min(e.x, e.y), .006, px));
  lean = (vec2(h1, hash12(cell + 51.)) - .5) * .008; gRough = .32 + .3 * worn * n2.g;
}
if (coat_ > .5) {
  // Thick paint wears off the edges of the stones first.
  float left_ = smoothstep(.78, .3, noise4(at * 3.1 + 5.).r + .55 * (noise4(at * 19.).g - .5)) * (1. - .5 * gap);
  vec3 tone = coat_ < 1.5 ? vec3(.66, .66, .64) : vec3(.72, .44, .06);
  c = mix(c, tone * (.84 + .24 * n2.g) * (1. + grain * .25), mix(.5, .94, left_) * mix(1., .82, worn));
}
diffuseColor.rgb = max(c, 0.);
// Which way the pattern runs in the world tells where its edges lean.
vec3 p_ = vRay + cameraPosition, px_ = dFdx(p_), py_ = dFdy(p_); vec2 ax_ = dFdx(at), ay_ = dFdy(at);
float det_ = ax_.x * ay_.y - ay_.x * ax_.y;
vec3 ng = normalize(vGroundN);
groundN = abs(det_) < 1e-12 ? ng : normalize(ng + ((px_ * ay_.y - py_ * ax_.y) * lean.x + (py_ * ax_.x - px_ * ay_.x) * lean.y) / det_ * step(.6, ng.y));`,
    normal: "normal = normalize((viewMatrix * vec4(groundN, 0.)).xyz);",
  });
  return shared;
}

const raised = (up: NonNullable<Look["up"]>, by: number) =>
  typeof up === "number" ? up + by : (x: number, z: number) => up(x, z) + by;

/** One metre to the right of a line at each of its points, mitred. */
export function rightOf(path: Point[], round = false): Point[] {
  const n = path.length;
  const of = (p: Point, q: Point): Point => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    // With z to the south the right hand of (x, z) is (-z, x).
    return [(p[1] - q[1]) / l, (q[0] - p[0]) / l];
  };
  return path.map((p, i): Point => {
    const before = path[i - 1] ?? (round ? path[n - 2] : undefined);
    const after = path[i + 1] ?? (round ? path[1] : undefined);
    const u = before ? of(before, p) : of(p, after as Point);
    const v = after ? of(p, after) : u;
    const k = 1 / Math.max(1 + u[0] * v[0] + u[1] * v[1], 0.6);
    return [(u[0] + v[0]) * k, (u[1] + v[1]) * k];
  });
}

/** The same line, so many metres to its right. */
export const beside = (path: Point[], by: number): Point[] => {
  const right = rightOf(path);
  return path.map(
    ([x, z], i): Point => [x + right[i][0] * by, z + right[i][1] * by],
  );
};

/** Points added so that no piece of a line is longer than `step`. */
export function dense(line: Point[], step: number): Point[] {
  const out: Point[] = [line[0]];
  for (let i = 1; i < line.length; i++) {
    const [[x0, z0], [x1, z1]] = [line[i - 1], line[i]];
    const n = Math.max(Math.ceil(Math.hypot(x1 - x0, z1 - z0) / step), 1);
    for (let k = 1; k <= n; k++)
      out.push([x0 + ((x1 - x0) * k) / n, z0 + ((z1 - z0) * k) / n]);
  }
  return out;
}

/** Points at even distances along a smooth line through `points`. */
export function smooth(points: Point[], step = 2.5): Point[] {
  const line = new THREE.CatmullRomCurve3(
    points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    "centripetal",
  );
  const n = Math.max(Math.round(line.getLength() / step), 2);
  return line.getSpacedPoints(n).map((p): Point => [p.x, p.z]);
}

/**
 * Pieces of ground in x to the east and z to the south. `lie` is the height of
 * the place; what a street has besides it is given as `up`.
 */
export class Pavement {
  private position: number[] = [];
  private normal: number[] = [];
  private on: number[] = [];
  private hue: number[] = [];
  private index: number[] = [];
  private lie: (x: number, z: number) => number;

  constructor(lie: (x: number, z: number) => number) {
    this.lie = lie;
  }

  private corner(
    [x, z]: Point,
    up: NonNullable<Look["up"]>,
    normal: number[],
    [u, v]: Point,
    code: number,
    hue: number[],
  ) {
    const high = typeof up === "number" ? up : up(x, z);
    this.position.push(x, this.lie(x, z) + high, z);
    this.normal.push(...normal);
    this.on.push(u, v, code);
    this.hue.push(...hue);
    return this.position.length / 3 - 1;
  }

  private made(laid: Laid, { hue, worn = 0.5, paint }: Look) {
    const v = Number.parseInt((hue ?? HUES[laid]).slice(1), 16);
    const code =
      LAID[laid] + (paint === "white" ? 32 : paint === "yellow" ? 64 : 0);
    const tone = [v >> 16, (v >> 8) & 255, v & 255, Math.round(worn * 255)];
    return [code, tone] as const;
  }

  /** A flat piece over an outline. */
  lay(ring: Point[], laid: Laid, look: Flat = {}) {
    const { up = 0, along = 0, from = [0, 0], holes = [] } = look;
    const [code, tone] = this.made(laid, look);
    const all = [ring, ...holes];
    const first = this.position.length / 3;
    const spots = all.flat();
    const [c, s] = [Math.cos(along), Math.sin(along)];
    for (const p of spots) {
      const [x, z] = [p[0] - from[0], p[1] - from[1]];
      // v runs along the street, u to its right.
      this.corner(p, up, [0, 1, 0], [z * c - x * s, x * c + z * s], code, tone);
    }
    const [outer, ...inner] = all.map((r) =>
      r.map(([x, z]) => new THREE.Vector2(x, z)),
    );
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(outer, inner)) {
      const [p, q, r] = [spots[i], spots[j], spots[k]];
      const area =
        (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      const [a, b] = area < 0 ? [j, k] : [k, j];
      this.index.push(first + i, first + a, first + b);
    }
    return this;
  }

  /**
   * What lies between two lines with as many points each, `left` first; the
   * pattern follows the left one.
   */
  between(left: Point[], right: Point[], laid: Laid, look: Look = {}) {
    const [code, tone] = this.made(laid, look);
    const { up = 0 } = look;
    let along = 0;
    left.forEach((p, i) => {
      const q = right[i];
      if (i) along += Math.hypot(p[0] - left[i - 1][0], p[1] - left[i - 1][1]);
      const wide = Math.hypot(q[0] - p[0], q[1] - p[1]);
      this.corner(p, up, [0, 1, 0], [0, along], code, tone);
      const k = this.corner(q, up, [0, 1, 0], [wide, along], code, tone);
      if (i) this.index.push(k - 3, k - 2, k, k - 3, k, k - 1);
    });
    return this;
  }

  /** A strip `from` to `to` metres to the right of a line. */
  strip(line: Point[], laid: Laid, [from, to]: Point, look: Look = {}) {
    const [a, b] = [beside(line, from), beside(line, to)];
    return this.between(a, b, laid, look);
  }

  /** A painted line; the pattern of what it lies on goes on through it. */
  stroke(
    line: Point[],
    wide: number,
    paint: "white" | "yellow",
    on: Laid = "asphalt",
    look: Flat = {},
  ) {
    const [a, b] = [beside(line, -wide / 2), beside(line, wide / 2)];
    const { up = 0, along = 0, from = [0, 0] } = look;
    const [code, tone] = this.made(on, { ...look, paint });
    const [c, s] = [Math.cos(along), Math.sin(along)];
    a.forEach((p, i) => {
      for (const q of [p, b[i]]) {
        const [x, z] = [q[0] - from[0], q[1] - from[1]];
        const at: Point = [z * c - x * s, x * c + z * s];
        this.corner(q, raised(up, 0.013), [0, 1, 0], at, code, tone);
      }
      const k = this.position.length / 3;
      if (i) this.index.push(k - 4, k - 3, k - 1, k - 4, k - 1, k - 2);
    });
    return this;
  }

  /**
   * Kerb stones to the right of a line, the street on its left. `up` is the
   * street's height, `high` the top of the stones above it.
   */
  kerb(
    line: Point[],
    {
      high = 0.14,
      wide = 0.15,
      laid = "kerb" as Laid,
      ...look
    } = {} as Look & {
      high?: number;
      wide?: number;
      laid?: Laid;
    },
  ) {
    const [code, tone] = this.made(laid, look);
    const { up = 0 } = look;
    const right = rightOf(line);
    // Foot, chamfer, top and back: metres right, height, and their normals.
    const profile: [number, number, number, number][] = [
      [0, -0.12, -1, 0],
      [0, high - 0.03, -1, 0],
      [0.03, high, 0, 1],
      [wide, high, 0, 1],
      [wide, high, 1, 0],
      [wide, high - 0.3, 1, 0],
    ];
    const n = profile.length;
    let along = 0;
    line.forEach(([x, z], i) => {
      if (i) along += Math.hypot(x - line[i - 1][0], z - line[i - 1][1]);
      const [rx, rz] = right[i];
      for (const [out, h, side, top] of profile)
        this.corner(
          [x + rx * out, z + rz * out],
          raised(up, h),
          [rx * side, top, rz * side],
          [Math.max(h, 0), along],
          code,
          tone,
        );
      if (!i) return;
      const k = this.position.length / 3 - n;
      for (const j of [0, 1, 2, 4])
        this.index.push(k - n + j, k + j + 1, k + j);
      for (const j of [0, 1, 2, 4])
        this.index.push(k - n + j, k - n + j + 1, k + j + 1);
    });
    return this;
  }

  /** A square cover in a frame of concrete, `turn` radians from east to south. */
  cover([x, z]: Point, [long, wide]: Point, turn: number, up = 0, rim = 0.16) {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const ring = (a: number, b: number): Point[] =>
      [
        [-a, -b],
        [a, -b],
        [a, b],
        [-a, b],
      ].map(([p, q]): Point => [x + p * c - q * s, z + p * s + q * c]);
    const [a, b] = [long / 2, wide / 2];
    const look = { along: turn, from: [x, z] as Point };
    if (rim) this.lay(ring(a, b), "concrete", { ...look, up: up + 0.013 });
    this.lay(ring(a - rim, b - rim), "cover", { ...look, up: up + 0.026 });
    return this;
  }

  /** A round lid of `r` metres. */
  lid([x, z]: Point, r: number, up = 0, paint?: "yellow") {
    const ring = Array.from({ length: 20 }, (_, i): Point => {
      const a = (i / 20) * Math.PI * 2;
      return [x + Math.cos(a) * r, z + Math.sin(a) * r];
    });
    return this.lay(ring, "lid", { up: up + 0.026, from: [x, z], paint });
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.position, 3),
    );
    const count = this.position.length / 3;
    const normal = new Int8Array(count * 4);
    for (let i = 0; i < count; i++)
      for (let k = 0; k < 3; k++)
        normal[i * 4 + k] = Math.round(this.normal[i * 3 + k] * 127);
    g.setAttribute("normal", new THREE.BufferAttribute(normal, 4, true));
    g.setAttribute("aOn", new THREE.Float32BufferAttribute(this.on, 3));
    g.setAttribute(
      "aHue",
      new THREE.BufferAttribute(Uint8Array.from(this.hue), 4, true),
    );
    g.setIndex(this.index);
    const mesh = new THREE.Mesh(g, material());
    mesh.receiveShadow = true;
    return mesh;
  }
}
