// The room behind a shop window. It is worked out for every point of the pane by
// following the view into it, so it has real depth when one walks past, needs no
// hole in the building, and is two triangles for each bay.

import * as THREE from "three";
import { mirror } from "../facade";
import { patch } from "../shaders";
import type { Model } from "./coat";
import type { Point } from "./kit";
import { type Maker, nested, quadMesh, rgb, Street } from "./street-core";

const MIDDLE = { none: 0, tables: 1, islands: 2, racks: 3, gondolas: 4 };

const WINDOW = {
  none: 0,
  dolls: 1,
  plinths: 2,
  plants: 3,
  seats: 4,
  posters: 5,
};

const LAMPS = { spots: 0, globes: 1, tubes: 2, cones: 3, ring: 4 };

/** What one sees behind the glass. */
export interface Room {
  wall: string;
  floor: string;
  ceiling: string;
  /** Counters, tables and shelves. */
  wood: string;
  /** Main colour of the goods, and 0 to 1 how much others mix in. */
  goods: string;
  mixed: number;
  /** Width and height of one thing on the shelves; more than 0.8 m is cloth. */
  cell: Point;
  /** Share of the back wall with shelves, and their height. */
  shelves: Point;
  middle: keyof typeof MIDDLE;
  window: keyof typeof WINDOW;
  lamps: keyof typeof LAMPS;
  /** A counter along the back with lit boards or a lit wall above it. */
  counter: "none" | "plain" | "menus" | "mirrors";
  /** 0 candle light, 0.5 warm white, 1 daylight. */
  tone: number;
  bright: number;
  deep: number;
}

const BASE: Room = {
  wall: "#d9d3c8",
  floor: "#a38a6b",
  ceiling: "#e8e5de",
  wood: "#8a6a4a",
  goods: "#b98d5a",
  mixed: 0.6,
  cell: [0.12, 0.34],
  shelves: [0.6, 2.2],
  middle: "tables",
  window: "none",
  lamps: "spots",
  counter: "none",
  tone: 0.5,
  bright: 0.8,
  deep: 6,
};

/** Rooms by trade; every value can be given anew. */
export const ROOMS = {
  clothes: {
    ...BASE,
    wall: "#ece9e3",
    floor: "#b9a588",
    cell: [0.09, 1.25],
    shelves: [0.72, 2.5],
    mixed: 0.55,
    middle: "racks",
    window: "dolls",
    tone: 0.55,
    bright: 0.95,
  },
  food: {
    ...BASE,
    wall: "#4a3a2e",
    floor: "#5b4d40",
    ceiling: "#26221f",
    wood: "#a5763f",
    shelves: [0, 0],
    middle: "tables",
    window: "seats",
    lamps: "cones",
    counter: "menus",
    tone: 0.35,
    bright: 0.8,
  },
  cafe: {
    ...BASE,
    wall: "#6b5241",
    floor: "#8d7356",
    ceiling: "#3a322c",
    wood: "#7a5434",
    cell: [0.13, 0.42],
    shelves: [0.45, 2.3],
    goods: "#c79a5b",
    mixed: 0.3,
    middle: "tables",
    window: "seats",
    lamps: "globes",
    counter: "menus",
    tone: 0.3,
    bright: 0.75,
  },
  supermarket: {
    ...BASE,
    wall: "#eef0ec",
    floor: "#dcdcd6",
    wood: "#e2e2dc",
    cell: [0.1, 0.3],
    shelves: [1, 2.1],
    mixed: 1,
    middle: "gondolas",
    window: "posters",
    lamps: "tubes",
    tone: 0.85,
    bright: 1,
    deep: 9,
  },
  pharmacy: {
    ...BASE,
    wall: "#eef3f0",
    floor: "#e0e2de",
    wood: "#dfe9e4",
    goods: "#7fb59a",
    cell: [0.09, 0.26],
    shelves: [0.95, 2.4],
    mixed: 0.7,
    middle: "gondolas",
    window: "posters",
    lamps: "tubes",
    counter: "plain",
    tone: 0.9,
    bright: 1,
  },
  bank: {
    ...BASE,
    wall: "#dfe2e4",
    floor: "#b7b3ab",
    wood: "#9fa7ad",
    shelves: [0, 0],
    middle: "none",
    window: "plants",
    counter: "plain",
    tone: 0.7,
    bright: 0.8,
  },
  phones: {
    ...BASE,
    wall: "#e9eaec",
    floor: "#c9c6bf",
    wood: "#c2a37c",
    goods: "#30343a",
    cell: [0.16, 0.42],
    shelves: [0.5, 1.9],
    mixed: 0.25,
    middle: "islands",
    lamps: "tubes",
    tone: 0.85,
    bright: 0.95,
  },
  jeweller: {
    ...BASE,
    wall: "#3b2a2c",
    floor: "#6d5a48",
    ceiling: "#2c2422",
    wood: "#54382a",
    goods: "#e2b458",
    cell: [0.2, 0.4],
    shelves: [0.8, 2],
    mixed: 0.05,
    middle: "islands",
    window: "plinths",
    lamps: "ring",
    tone: 0.35,
    bright: 0.9,
    deep: 4.5,
  },
  salon: {
    ...BASE,
    wall: "#efe3df",
    floor: "#cfc6bc",
    wood: "#d8b9b0",
    goods: "#d98fa2",
    shelves: [0, 0],
    middle: "tables",
    window: "plants",
    lamps: "globes",
    counter: "mirrors",
    tone: 0.55,
    bright: 0.9,
  },
  perfumery: {
    ...BASE,
    wall: "#2f241f",
    floor: "#4b3a2f",
    ceiling: "#231c19",
    wood: "#6b4a2c",
    goods: "#d7a24a",
    cell: [0.1, 0.32],
    shelves: [0.95, 2.6],
    mixed: 0.18,
    middle: "islands",
    window: "plinths",
    lamps: "ring",
    tone: 0.3,
    bright: 0.85,
    deep: 4.5,
  },
  souvenirs: {
    ...BASE,
    wall: "#c9b48f",
    floor: "#8d7356",
    goods: "#c06a2c",
    cell: [0.14, 0.24],
    shelves: [1, 2.5],
    mixed: 0.95,
    middle: "gondolas",
    window: "plinths",
    tone: 0.45,
    bright: 0.85,
    deep: 4.5,
  },
  restaurant: {
    ...BASE,
    wall: "#59483b",
    floor: "#5a4a3c",
    ceiling: "#2a2421",
    wood: "#4a3426",
    shelves: [0.2, 2.2],
    goods: "#a9762f",
    mixed: 0.2,
    middle: "tables",
    window: "seats",
    lamps: "cones",
    counter: "plain",
    tone: 0.25,
    bright: 0.8,
    deep: 9,
  },
  lobby: {
    ...BASE,
    wall: "#d8cdbb",
    floor: "#cbbfae",
    wood: "#7b5a3e",
    shelves: [0, 0],
    middle: "none",
    window: "plants",
    lamps: "ring",
    counter: "plain",
    tone: 0.45,
    bright: 0.7,
    deep: 8,
  },
  empty: {
    ...BASE,
    wall: "#a9a59d",
    floor: "#8d8981",
    shelves: [0, 0],
    middle: "none",
    tone: 0.8,
    bright: 0.12,
  },
} satisfies Record<string, Room>;

export type Trade = keyof typeof ROOMS;

const varyings = /* glsl */ `
varying vec2 vAt; varying vec4 vRoom; varying vec4 vWall; varying vec4 vFloor; varying vec4 vCeil; varying vec4 vWood; varying vec4 vGoods; varying vec4 vShelf; varying vec4 vPlan; varying vec4 vMood; varying vec3 vWay;`;

const helpers = /* glsl */ `
float hit_, id_; vec3 side_;
/** Nearest wall of a box on the way from p along d. */
void boxAt(vec3 p, vec3 d, vec3 lo, vec3 hi, float id) {
  vec3 a = (lo - p) / d, b = (hi - p) / d, m = min(a, b), M = max(a, b);
  float t = max(m.x, max(m.y, m.z)), e = min(M.x, min(M.y, M.z));
  if (t > 0. && t < e && t < hit_) { hit_ = t; id_ = id; side_ = step(m.yzx, m.xyz) * step(m.zxy, m.xyz); }
}
float round_(vec2 p, vec2 c, vec2 r) { return length((p - c) / r) - 1.; }
/** Things side by side on a shelf, or clothes on a rail when the cell is high. */
vec3 wares(vec2 p, vec2 cell, vec3 goods, float mixed, vec3 back, float px, float seed) {
  vec2 q = p / cell, c = floor(q), f = fract(q);
  float close_ = 1. - smoothstep(.12, .55, px / cell.x), group = floor(p.x / 1.05 + seed);
  float kind = hash12(vec2(group, c.y + seed)), h1 = hash12(c + seed), h2 = hash12(c * 1.7 + 31. + seed);
  vec3 any = clamp(vec3(.52, .45, .38) + vec3(.4, .33, .3) * cos(6.283 * (kind * vec3(1., 1.1, 1.3) + vec3(0., .2, .42))), 0., 1.);
  any *= any; any = mix(any, vec3(dot(any, vec3(.35, .5, .15))), .3);
  // A third of all packs are white or nearly so.
  vec3 tone = mix(goods, mix(any, vec3(.66, .64, .6), step(.66, fract(kind * 13.7))), mixed);
  if (cell.y > .8) {
    // Half of all cloth is black, white or sand; its folds hang from the rail.
    tone = mix(tone, mix(vec3(.02), vec3(.62, .56, .47), h2), step(hash12(vec2(group, 4. + seed)), .5) * mixed);
    float sleeve = smoothstep(1., .9, f.y) * smoothstep(.18 + .3 * hash12(vec2(group, c.y)), .2 + .3 * hash12(vec2(group, c.y)), f.y);
    vec3 cloth = tone * (.5 + .6 * h1) * (.72 + .4 * sin(f.x * 6.28 + h2 * 6.)) * (.8 + .35 * f.y);
    vec3 rail = mix(back * .8, vec3(.5), step(.965, f.y));
    return mix(mix(back * .75, tone * .55, .6), mix(rail, cloth, sleeve * step(.06, f.x)), close_);
  }
  float tall = .42 + .46 * hash12(vec2(group * 3. + seed, c.y + 5.)), on = step(.1, f.x) * step(f.x, .93) * step(f.y, tall) * step(.06, h2);
  vec3 thing = tone * (.55 + .75 * h1) * (.62 + .55 * sin(f.x * 3.14)) * mix(1., .6, step(tall * .72, f.y) * step(.5, kind));
  thing = mix(thing, vec3(.85), .7 * step(abs(f.y - tall * .4), .07) * step(.3, kind));
  vec3 plank = vec3(.0);
  vec3 seen = mix(back * (.45 + .3 * f.y), thing, on);
  seen = mix(seen, back * .9, step(.95, f.y));
  return mix(mix(back * .5, tone * .55, .5), seen, close_);
}
/** Dressed figure 1.75 m high, standing at x = 0: colour and cover. */
vec4 doll(vec2 p, float h1, float h2) {
  float w = p.y > 1.42 ? .0 : p.y > 1.02 ? mix(.13, .2, smoothstep(1.02, 1.4, p.y)) : p.y > .42 ? mix(.13 + .16 * h1, .13, smoothstep(.42, 1.02, p.y)) : 0.;
  float legs = step(p.y, .45) * step(abs(abs(p.x) - .06), .035), head = step(length((p - vec2(0., 1.63)) * vec2(1.25, 1.)), .115), neck = step(abs(p.x), .035) * step(abs(p.y - 1.47), .07);
  float arm = step(.62, p.y) * step(p.y, 1.4) * step(abs(abs(p.x) - (.245 - .05 * smoothstep(.7, 1.4, p.y))), .032);
  float body = step(abs(p.x), w), skin = max(max(head, neck), max(legs, arm * (1. - body)));
  vec3 dress = h2 < .3 ? vec3(.02) : h2 < .5 ? vec3(.7, .66, .58) : pow(clamp(vec3(.5) + .45 * cos(6.283 * (h2 * 3. + vec3(0., .3, .6))), 0., 1.), vec3(2.));
  dress = mix(dress, dress * .45 + .02, step(p.y, .98) * step(.5, fract(h1 * 7.)));
  float shade = .55 + .5 * sqrt(max(1. - pow(p.x / max(w, .12), 2.), 0.));
  return vec4(body > .5 ? dress * shade : vec3(.62, .58, .54) * shade, max(body, skin));
}`;

const roomShader = /* glsl */ `
vec3 N = normalize(vWay), V = normalize(vRay), T = normalize(vec3(N.z, 0., -N.x) + vec3(1e-5, 0., 0.));
vec3 d = vec3(dot(V, T), V.y, max(-dot(V, N), .05)); d.xy += vec2(lessThan(abs(d.xy), vec2(1e-4))) * 2e-4;
float W = vRoom.x, H = vRoom.y, D = vRoom.z, seed = vRoom.w, away = length(vRay);
vec3 p = vec3(vAt, 0.);
vec2 fw = fwidth(vAt); float px0 = max(fw.x, fw.y);
vec3 wall = pow(vWall.rgb, vec3(2.2)), floor_ = pow(vFloor.rgb, vec3(2.2)), ceil_ = pow(vCeil.rgb, vec3(2.2)), wood = pow(vWood.rgb, vec3(2.2)), goods = pow(vGoods.rgb, vec3(2.2));
float mixed = vGoods.a, bright = vMood.x, tone = vMood.y, tall = vShelf.w * 5.1, share = vShelf.z;
vec2 cell = vShelf.xy * vec2(1.02, 2.55);
int middle = int(vPlan.x * 255. + .5), window_ = int(vPlan.y * 255. + .5), lamps = int(vPlan.z * 255. + .5), counter = int(vPlan.w * 255. + .5);
vec3 light = mix(mix(vec3(1.06, .62, .3), vec3(1.02, .86, .66), min(tone * 2., 1.)), vec3(.9, .98, 1.08), max(tone * 2. - 1., 0.));
// The bare room first.
hit_ = D / d.z; id_ = 1.; side_ = vec3(0., 0., 1.);
if (d.y < 0.) { float t = -p.y / d.y; if (t < hit_) { hit_ = t; id_ = 2.; } } else { float t = (H - p.y) / d.y; if (t < hit_) { hit_ = t; id_ = 3.; } }
{ float t = ((d.x > 0. ? W : 0.) - p.x) / d.x; if (t < hit_) { hit_ = t; id_ = 4.; } }
if (counter > 0) boxAt(p, d, vec3(.5, 0., D - 1.7), vec3(max(W * .82, 1.4), 1.06, D - 1.1), 5.);
if (middle > 0) {
  float step_ = middle == 1 ? 1.9 : middle == 3 ? 2.2 : 2.6, start = middle == 4 ? 1.9 : 1.7;
  for (int row = 0; row < 2; row++) {
    float z0 = start + float(row) * 1.75; if (z0 > D - 2.) break;
    float x0 = p.x + d.x / d.z * z0, c0 = floor(x0 / step_);
    for (int k = 0; k < 2; k++) {
      float c = c0 + float(k) * sign(d.x), h1 = hash12(vec2(c, seed + float(row) * 7.)), mid = (c + .5) * step_ + (h1 - .5) * .5;
      if (mid < .9 || mid > W - .9 || h1 < .12) continue;
      if (middle == 1) {
        boxAt(p, d, vec3(mid - .4, .71, z0), vec3(mid + .4, .75, z0 + .7), 6.);
        boxAt(p, d, vec3(mid - .05, 0., z0 + .3), vec3(mid + .05, .71, z0 + .4), 7.);
        for (float e = -1.; e < 2.; e += 2.) { boxAt(p, d, vec3(mid + e * .62 - .2, .42, z0 + .14), vec3(mid + e * .62 + .2, .47, z0 + .56), 8.); boxAt(p, d, vec3(mid + e * .81 - .02, .1, z0 + .14), vec3(mid + e * .81 + .02, .86, z0 + .56), 8.); }
      } else if (middle == 2) boxAt(p, d, vec3(mid - .85, 0., z0), vec3(mid + .85, .92, z0 + .75), 9.);
      else if (middle == 3) { boxAt(p, d, vec3(mid - .6, .35 + .3 * h1, z0 + .1), vec3(mid + .6, 1.32, z0 + .5), 10.); boxAt(p, d, vec3(mid - .66, 1.34, z0 + .28), vec3(mid + .66, 1.37, z0 + .32), 7.); }
      else boxAt(p, d, vec3(mid - .95, 0., z0), vec3(mid + .95, 1.5, z0 + .6), 11.);
    }
  }
}
if (window_ == 4) {
  float x0 = p.x + d.x / d.z * .5, c0 = floor(x0 / 1.7);
  for (int k = 0; k < 2; k++) {
    float c = c0 + float(k) * sign(d.x), mid = (c + .5) * 1.7; if (mid < .7 || mid > W - .7) continue;
    boxAt(p, d, vec3(mid - .35, .71, .45), vec3(mid + .35, .75, 1.05), 6.); boxAt(p, d, vec3(mid - .04, 0., .7), vec3(mid + .04, .71, .78), 7.);
    for (float e = -1.; e < 2.; e += 2.) { boxAt(p, d, vec3(mid + e * .55 - .19, .42, .55), vec3(mid + e * .55 + .19, .47, .95), 8.); boxAt(p, d, vec3(mid + e * .73 - .02, .05, .55), vec3(mid + e * .73 + .02, .88, .95), 8.); }
  }
}
if (window_ == 2) {
  float x0 = p.x + d.x / d.z * .4, c0 = floor(x0 / .62);
  for (int k = 0; k < 2; k++) {
    float c = c0 + float(k) * sign(d.x), h1 = hash12(vec2(c, seed + 3.)), mid = (c + .5) * .62; if (mid < .3 || mid > W - .3) continue;
    boxAt(p, d, vec3(mid - .15, 0., .35), vec3(mid + .15, .62 + .45 * h1, .65), 12.);
  }
}
vec3 q = p + d * hit_; float px = px0 * (1. + hit_ / max(away, .5));
vec3 base; float lit = 1., own = 0.;
float gleam = .55 + .45 * smoothstep(0., H, q.y);
if (id_ < 1.5) {
  base = wall;
  float some = hash12(vec2(floor(q.x / 2.1), seed + 11.));
  if (some < share && q.y < tall && q.y > .12) base = wares(vec2(q.x, q.y - .12), cell, goods, mixed, mix(wood, wall, .35), px, seed) * 1.15;
  if (counter == 2 && q.y > 1.75 && q.y < 2.5) {
    // Lit menus: a dark board with pictures and lines of prices.
    vec2 m = vec2(q.x / 1.15, (q.y - 1.75) / .75), f = fract(m); float c = floor(m.x);
    float in_ = step(.04, f.x) * step(f.x, .96), dish = smoothstep(.2, .17, length((fract(f * vec2(3., 2.)) - .5) * vec2(1., .8)));
    vec3 menu = mix(vec3(.05, .045, .04), mix(vec3(.75, .4, .13), vec3(.8, .16, .06), hash12(vec2(c, floor(f.x * 3.) + floor(f.y * 2.) * 3.))), dish);
    menu = mix(menu, vec3(.8), .7 * step(.86, f.y) * step(.15, f.x) * step(f.x, .7));
    base = mix(base, menu, in_); own = in_ * .9;
  } else if (counter == 3) {
    vec2 f = vec2(fract(q.x / 1.5) - .5, q.y - 1.55); float glass = step(abs(f.x), .34) * step(abs(f.y), .62), rim = step(abs(f.x), .4) * step(abs(f.y), .68) - glass;
    base = mix(base, mix(wall, vec3(.75, .8, .82), .5) * (.7 + .3 * q.y), glass); base = mix(base, vec3(1., .9, .75), rim); own = rim;
  } else if (counter == 1 && q.y > 1.5 && q.y < 2.35) { base = mix(base, wood * 1.3, step(abs(q.x - W * .42), W * .3)); own = .15 * step(abs(q.x - W * .42), W * .3); }
  lit = gleam * (.75 + .5 * smoothstep(.5, .1, abs(fract(q.x / 1.5) - .5)) * smoothstep(H * .35, H, q.y));
  lit *= .6 + .4 * smoothstep(0., .5, min(min(q.x, W - q.x), min(q.y, H - q.y)));
} else if (id_ < 2.5) {
  vec2 f = q.xz * vec2(1.4, 1.1); float plank = hash12(floor(vec2(f.x * 1.2 + .5 * step(.5, fract(f.y * .5)), f.y * 4.)));
  base = floor_ * mix(1., .82 + .3 * plank, 1. - smoothstep(.05, .3, px));
  lit = .72 + .25 * noise4(q.xz * 1.7).r; lit *= .55 + .45 * smoothstep(0., .6, min(min(q.x, W - q.x), D - q.z));
  base += (wall * .16 + light * .05) * (1. - smoothstep(.2, 1., -d.y * 1.6));
} else if (id_ < 3.5) {
  base = ceil_; lit = .62;
  if (lamps == 0) { vec2 f = fract(q.xz / vec2(1.5, 1.35)) - .5; own = smoothstep(.055 + px, .045, length(f) * 1.4) * 5.; base = mix(base, vec3(1.), min(own, 1.)); }
  else if (lamps == 2) { float f = abs(fract(q.z / 1.8 + .2) - .5) * 1.8; own = smoothstep(.09 + px, .07, f) * 3.4; base = mix(base, vec3(1.), min(own, 1.)); }
  else if (lamps == 4) { float r = length((q.xz - vec2((floor(q.x / 3.2) + .5) * 3.2, D * .5)) * vec2(1., 1.)); own = smoothstep(.06 + px, .03, abs(r - .75)) * 4.; base = mix(base, vec3(1.), min(own, 1.)); }
} else if (id_ < 4.5) { base = wall; lit = .8 * gleam; if (share > .3 && q.y < tall && q.y > .15) base = wares(vec2(q.z, q.y - .12), cell, goods, mixed, mix(wood, wall, .35), px, seed + 5.); }
else if (id_ < 5.5) { base = side_.y > .5 ? vec3(.62, .58, .52) : wood * (.75 + .3 * step(.5, fract(q.x * 1.4))); lit = side_.y > .5 ? 1.1 : .7 + .3 * q.y; if (counter == 2 && side_.z > .5 && q.x < W * .45 && q.y > .5) { base = wares(vec2(q.x, q.y - .5), vec2(.13, .27), vec3(.6, .3, .1), .2, vec3(.5, .45, .38), px, seed); own = .35; } }
else if (id_ < 6.5) { base = side_.y > .5 ? wood * 1.25 + .05 : wood * .7; float cup = smoothstep(.05, .04, length(fract(q.xz * 3.) - .5)); base = mix(base, vec3(.8), cup * step(.5, side_.y)); }
else if (id_ < 7.5) { base = vec3(.05); lit = .8; }
else if (id_ < 8.5) { base = mix(wood * .5, goods * .6, .5); lit = .8; }
else if (id_ < 9.5) { base = wood; lit = side_.y > .5 ? 1.15 : .65 + .3 * q.y; if (side_.y > .5) base = mix(vec3(.8), goods, step(.45, hash12(floor(q.xz * vec2(5.5, 4.))))); else if (q.y > .62) { base = wares(vec2(q.x, q.y - .62), vec2(.2, .3), goods, mixed, vec3(.7), px, seed); own = .5; } }
else if (id_ < 10.5) { base = wares(vec2(side_.x > .5 ? q.z : q.x, q.y + .3), vec2(.07, 1.65), goods, mixed, wall * .5, px, seed + floor(q.x / 2.2)); lit = side_.y > .5 ? .9 : .85; }
else if (id_ < 11.5) { base = side_.y > .5 ? wood : wares(vec2(side_.x > .5 ? q.z : q.x, q.y), cell, goods, mixed, wood, px, seed + 2.); lit = .7 + .25 * q.y; }
else { base = mix(wall, vec3(.75), .5); lit = side_.y > .5 ? 1.1 : .5 + .5 * q.y; }
// Flat things that stand upright in the room: figures, plants, lamps on wires.
vec4 over = vec4(0.); float at_ = 1e3, glow_ = 0.;
if (window_ == 1 || window_ == 2 || window_ == 3) {
  float z = window_ == 2 ? .5 : .62, t = z / d.z; vec2 u = p.xy + d.xy * t; float pitch = window_ == 1 ? .95 : window_ == 2 ? .62 : 2.4, c = floor(u.x / pitch), h1 = hash12(vec2(c, seed + 3.)), h2 = hash12(vec2(c, seed + 17.));
  vec2 v = vec2(u.x - (c + .5) * pitch, u.y);
  if (t < hit_ + .3 && u.x > .1 && u.x < W - .1) {
    if (window_ == 1 && h1 > .3) over = doll(v - vec2((h2 - .5) * .2, .12), h1, h2);
    else if (window_ == 2) {
      float top = .62 + .45 * h1; vec2 b = v - vec2(0., top);
      float bust = step(round_(b, vec2(0., .13), vec2(.1, .15)), 0.) * step(0., b.y), chain = step(abs(length((b - vec2(0., .2)) * vec2(1.2, 1.)) - .085), .012) * step(b.y, .2);
      over = vec4(mix(vec3(.13, .11, .1), goods * 2.2, chain), bust); if (mixed > .1) over = vec4(goods * (.6 + h2) * (.6 + .5 * sin((b.x + .06) * 26.)), step(abs(b.x), .05 + .03 * h1) * step(0., b.y) * step(b.y, .16 + .1 * h2));
    } else if (window_ == 3 && h1 > .25) {
      float pot = step(abs(v.x), .19 - .06 * (1. - v.y / .45)) * step(v.y, .45), leaf_ = noise4(v * vec2(23., 17.) + c * 7.).r * .7 + noise4(v * 51. + c).g * .5, crown_ = 1. - length((v - vec2(0., 1.1)) / vec2(.42, .72));
      float green = step(.42, leaf_ * .55 + crown_ * .75) * step(.4, v.y);
      over = vec4(green > .5 ? vec3(.035, .085, .022) * (.5 + 1.5 * leaf_) : vec3(.55, .53, .5) * (.7 + .3 * v.x / .19), max(pot, green));
    }
    at_ = t;
  }
}
if (over.a > .5) { base = over.rgb; hit_ = at_; q = p + d * hit_; lit = .95; own = 0.; }
if (lamps == 1 || lamps == 3) for (int k = 0; k < 3; k++) {
  float z = 1.1 + float(k) * 1.5, t = z / d.z; if (t > hit_ || z > D) break;
  vec2 u = p.xy + d.xy * t; float c = floor(u.x / 1.3), drop = H - .75 - .25 * hash12(vec2(c, float(k) + seed)); vec2 v = vec2(u.x - (c + .5) * 1.3, u.y - drop);
  if (u.x < .2 || u.x > W - .2) continue;
  float cord = step(abs(v.x), .006 + px0) * step(0., v.y);
  if (cord > .5) { base = vec3(.03); own = 0.; lit = .7; }
  if (lamps == 1 && length(v) < .13) { base = vec3(1.); own = 2.2 * (.6 + .4 * sqrt(1. - length(v) / .13)); }
  if (lamps == 3 && v.y > -.08 && v.y < .16 && abs(v.x) < mix(.17, .03, (v.y + .08) / .24)) { base = v.y < -.045 ? vec3(1.) : vec3(.04); own = v.y < -.045 ? 3. : 0.; lit = .8; }
  glow_ += .35 * exp(-length(v) * 5.);
}
if (window_ == 5) {
  float t = .16 / d.z; vec2 u = p.xy + d.xy * t; float c = floor(u.x / 1.6), h1 = hash12(vec2(c, seed + 23.)); vec2 v = vec2(fract(u.x / 1.6) - .5, u.y);
  if (h1 > .45 && abs(v.x) < .27 && v.y > .75 && v.y < 2.1) { vec3 one = mix(goods, vec3(.75, .12, .08), step(.6, h1)); base = mix(one, vec3(.85), step(1.75, v.y) * step(abs(v.x), .2) * step(fract(v.y * 9.), .55)); base = mix(base, one * 1.6 + .1, step(length((v - vec2(0., 1.25)) * vec2(1.6, 1.)), .3)); lit = .8; own = 0.; }
}
vec3 room = base * light * (lit * (.35 + .75 * bright) + own) + light * glow_ * bright * .12;
// Daylight falls in through the window and is soon spent.
vec3 day = base * vec3(1., 1.02, 1.05) * .34 * uDay * exp(-q.z * .6) * (.4 + .6 * gSunny);
// By day the sunlit street in the glass is about as bright as the room behind it.
float dirt = .9 + .1 * noise4(vAt * 3.).r, fr = .1 + .9 * pow(1. - clamp(d.z, 0., 1.), 5.);
// The lamps are on all day; at dusk they are already brighter than the street.
vec3 inside = room * bright * mix(.36, vMood.z * .8, min(uNight * 2.2, 1.)) + day;
gGlow += inside * .94 * dirt * (1. - fr) + fr * cityMirror(reflect(V, N), vRay + cameraPosition) * mix(1., .55, uNight) * vMood.w;
gGlow += uSunColor * pow(max(dot(reflect(V, N), uSun), 0.), 900.) * 8. * GLINT * vMood.w;
diffuseColor.rgb = vec3(.012);
gRough = .25;`;

let shared: THREE.MeshStandardMaterial | null = null;

function roomSkin() {
  shared ??= patch(new THREE.MeshStandardMaterial(), "dubai-shop-room", {
    vertexHead: `attribute vec2 aAt; attribute vec4 aRoom; attribute vec4 aWall; attribute vec4 aFloor; attribute vec4 aCeil; attribute vec4 aWood; attribute vec4 aGoods; attribute vec4 aShelf; attribute vec4 aPlan; attribute vec4 aMood;${varyings}`,
    vertexMain:
      "vAt = aAt; vRoom = aRoom; vWall = aWall; vFloor = aFloor; vCeil = aCeil; vWood = aWood; vGoods = aGoods; vShelf = aShelf; vPlan = aPlan; vMood = aMood; vWay = mat3(modelMatrix) * objectNormal;",
    fragmentHead: `${mirror}${varyings}${helpers}`,
    color: roomShader,
  });
  return shared;
}

interface Pane {
  /** Metres along the front and up at each corner. */
  spots: Point[];
  /** Width, height, depth and seed of the whole room. */
  size: number[];
  room: Room;
  /** Light after the shops have closed, and how much the glass mirrors. */
  late: number;
  glass: number;
}

const COUNTERS = { none: 0, plain: 1, menus: 2, mirrors: 3 };

const byte = (v: number) => Math.max(0, Math.min(255, Math.round(v)));

const rooms: Maker<Pane> = (all, reach) =>
  nested(
    all,
    Math.max(reach, 420),
    (list) => {
      const pack = (pick: (p: Pane) => number[]) =>
        new THREE.Uint8BufferAttribute(
          list.flatMap(({ data }) =>
            data.spots.flatMap(() => pick(data).map(byte)),
          ),
          4,
          true,
        );
      const mesh = quadMesh(
        list,
        {
          aAt: new THREE.Float32BufferAttribute(
            list.flatMap(({ data }) => data.spots.flat()),
            2,
          ),
          aRoom: new THREE.Float32BufferAttribute(
            list.flatMap(({ data }) => data.spots.flatMap(() => data.size)),
            4,
          ),
          aWall: pack(({ room }) => [...rgb(room.wall), 0]),
          aFloor: pack(({ room }) => [...rgb(room.floor), 0]),
          aCeil: pack(({ room }) => [...rgb(room.ceiling), 0]),
          aWood: pack(({ room }) => [...rgb(room.wood), 0]),
          aGoods: pack(({ room }) => [...rgb(room.goods), room.mixed * 255]),
          aShelf: pack(({ room }) => [
            room.cell[0] * 250,
            room.cell[1] * 100,
            room.shelves[0] * 255,
            room.shelves[1] * 50,
          ]),
          aPlan: pack(({ room }) => [
            MIDDLE[room.middle],
            WINDOW[room.window],
            LAMPS[room.lamps],
            COUNTERS[room.counter],
          ]),
          aMood: pack(({ room, late, glass }) => [
            room.bright * 255,
            room.tone * 255,
            late * 255,
            glass * 255,
          ]),
        },
        roomSkin(),
      );
      mesh.receiveShadow = true;
      return mesh;
    },
    240,
  );

/**
 * A pane through which one looks into a room. Corners lie on the wall in the
 * frame of the front, four at a time, anticlockwise from outside.
 */
export function roomPane(
  m: Model,
  corners: Point[],
  {
    room = ROOMS.clothes as Room,
    wide = 4,
    high = 3,
    seed = 1,
    late = 1,
    glass = 1,
    z = 0.05,
  } = {},
) {
  if (!(m instanceof Street))
    throw new Error("A room needs a Street, not a Model");
  m.own(
    rooms,
    corners.flatMap(([x, y]) => [x, y, z]),
    corners.flatMap(() => [0, 0, 1]),
    {
      spots: corners,
      size: [wide, high, room.deep, seed],
      room,
      late,
      glass,
    },
  );
}
