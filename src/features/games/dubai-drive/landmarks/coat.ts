// One material for every hand-made model that needs more than a single paint.
// Colour, finish and window pattern travel with the vertices, so a landmark is
// one or two draw calls whatever it is made of.

import * as THREE from "three";
import { mirror } from "../facade";
import { FLAG, flagPictures, flagShader } from "../flags";
import { fading, stage } from "../layers";
import { patch } from "../shaders";
import { sprayShader } from "../spray";
import { windShader } from "../wind";
import type { Point } from "./kit";

/** How a surface answers light; the number travels in the colour's alpha. */
const KIND = {
  paint: 0,
  metal: 1,
  facade: 2,
  fabric: 3,
  lamp: 4,
  tile: 5,
  stone: 6,
  leaf: 7,
  weave: 8,
  goods: 9,
  shell: 10,
  louvre: 11,
  track: 12,
  fins: 13,
  chrome: 14,
  /** Cloth on a pole; the wind turns and folds it, see `Model.flag`. */
  flag: 16,
  /** Falling water, up along the surface or, with a grid, across it. */
  spray: 17,
} as const;

export interface Finish {
  color: number[];
  tint: number[];
  grid: number[];
}

const rgb = (hex: string) => {
  const v = Number.parseInt(hex.slice(1), 16);
  return [v >> 16, (v >> 8) & 255, v & 255];
};
const plain =
  (kind: keyof typeof KIND) =>
  (hex: string, glow = 0): Finish => ({
    color: [...rgb(hex), KIND[kind]],
    tint: [...rgb(hex), Math.round(glow * 255)],
    grid: [0, 0, 0, 0],
  });
/** Matt paint, plaster or concrete; `glow` floods it with light at night. */
export const paint = plain("paint");
export const metal = plain("metal");
/** Polished steel that shows the city around it. */
export const chrome = plain("chrome");
/** Stretched fabric: lets a little light through and shines at night. */
export const fabric = plain("fabric");
/** Light fittings and signs. */
export const lamp = plain("lamp");
/** Glazed tiles and domes with fine seams. */
export const tile = plain("tile");
export const stone = plain("stone");
export const leaf = plain("leaf");
/** Jets of a fountain; the water rises and falls along them. */
export const spray = plain("spray");
/** Water that runs down a sheet along its first direction. */
export const falls = (hex: string, glow = 0) => sized(spray(hex, glow), 1, 1);

const sized = (f: Finish, w: number, h: number, c = 0, d = 0): Finish => ({
  ...f,
  grid: [w * 20, h * 20, c * 255, d * 255].map(Math.round),
});
/** Stone slabs of w by h metres in half bond, lit by the shops at night. */
export const paved = (hex: string, w: number, h: number, glow = 0) =>
  sized(stone(hex, glow), w, h);
/** Woven cane or lattice: strips of one colour over dark gaps. */
export const weave = (hex: string, gap: string, size: number, glow = 0) =>
  sized(
    {
      ...plain("weave")(hex),
      tint: [...rgb(gap), Math.round(glow * 255)],
    },
    size,
    size,
  );
/** Goods on lit shelves; `mixed` runs from one colour to all of them. */
export const goods = (
  back: string,
  item: string,
  w: number,
  h: number,
  mixed = 0,
  glow = 0.8,
) =>
  sized(
    {
      ...plain("goods")(back),
      tint: [...rgb(item), Math.round(glow * 255)],
    },
    w,
    h,
    mixed,
  );

/**
 * Metal panels of w by h metres on a curved roof; `slits` is the share of them
 * that are narrow windows.
 */
export const panels = (
  hex: string,
  w: number,
  h: number,
  slits = 0,
  glow = 0.4,
) => sized(plain("shell")(hex, glow), w, h, slits);
/** Aluminium slats h metres apart in lengths of w, some of them dark. */
export const louvres = (hex: string, w: number, h: number, dark = 0) =>
  sized({ ...plain("louvre")(hex), tint: [...rgb("#33383d"), 0] }, w, h, dark);
/** Concrete track bed; `apart` metres between the middle and each track. */
export const trackBed = (hex: string, apart: number) =>
  sized(plain("track")(hex), apart, 1);
/** Dark glass behind white fins h metres apart, with posts every w metres. */
export const finned = (fin: string, glass: string, w: number, h: number) =>
  sized({ ...plain("fins")(fin), tint: [...rgb(glass), 0] }, w, h);

/**
 * Windows between slabs and piers. `pane` and `storey` are metres, `band` and
 * `pier` the solid shares of each, `depth` how far the glass sits back.
 */
export const facade = (
  wall: string,
  glass: string,
  {
    pane = 3.6,
    storey = 3.4,
    band = 0.25,
    pier = 0.15,
    depth = 0.3,
  }: {
    pane?: number;
    storey?: number;
    band?: number;
    pier?: number;
    depth?: number;
  } = {},
): Finish => ({
  color: [...rgb(wall), KIND.facade],
  tint: [...rgb(glass), Math.round(depth * 80)],
  grid: [pane * 20, storey * 20, band * 255, pier * 255].map(Math.round),
});

const varyings = /* glsl */ `
varying vec4 vCoat; varying vec4 vTint; varying vec4 vGrid; varying vec2 vAt; varying vec3 vWorldP; varying vec3 vNormalW; varying vec3 vLocal;
#define vUp vLocal.y`;

/** A wheel in the plane of x and y, turned by the graphics card alone. */
interface Wheel {
  /** Height of its middle and radians per second. */
  hub: number;
  rate: number;
  /** Cabins that keep level: their number and distance from the middle. */
  cabins?: number;
  rim?: number;
}
const wheelShader = /* glsl */ `
uniform float uHub, uRate, uCabins, uRim;
mat2 wheel() { float a = uTime * uRate, c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec3 ridden(vec3 p) {
  vec2 q = p.xy - vec2(0., uHub);
  if (uCabins < .5) return vec3(wheel() * q + vec2(0., uHub), p.z);
  float part = 6.2831853 / uCabins, a = (floor(atan(q.y, q.x) / part) + .5) * part;
  vec2 at = vec2(cos(a), sin(a)) * uRim;
  return p + vec3(wheel() * at - at, 0.);
}`;

let shared: THREE.MeshStandardMaterial | null = null;
export function coat() {
  shared ??= coating("dubai-coat");
  return shared;
}
/** The same coat for things that ride on a wheel. */
export const onWheel = (wheel: Wheel) => coating("dubai-coat-wheel", wheel);

function coating(key: string, wheel?: Wheel) {
  const { hub = 0, rate = 0, cabins = 0, rim = 0 } = wheel ?? {};
  return patch(
    new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }),
    key,
    {
      uniforms: wheel && {
        uHub: { value: hub },
        uRate: { value: rate },
        uCabins: { value: cabins },
        uRim: { value: rim },
      },
      vertexHead: `attribute vec4 aCoat; attribute vec4 aTint; attribute vec4 aGrid; attribute vec2 aAt;${varyings}\n${windShader}${flagShader}${wheel ? `uniform float uTime;${wheelShader}` : ""}`,
      vertexNormal: /* glsl */ `
float kind = floor(aCoat.a * 255. + .5); vec3 blown = position;
if (kind == 16.) {
  // At rest the cloth is flat; its hoist lies as far back as aAt says.
  vec2 size = aGrid.xy * 63.75, at = aAt / size;
  vec3 hoist = position - vec3(objectNormal.z, 0., -objectNormal.x) * aAt.x - vec3(0., aAt.y, 0.);
  vec3 base = (modelMatrix * vec4(hoist, 1.)).xyz;
  float own = fract(base.x * .37 + base.z * .61) * 6.283, gust = aloft(base.xz, base.y);
  vec3 q = flagAt(at, size, gust, own), n = flagNormal(at, size, gust, own, q);
  vec3 along = vec3(uWind.x, 0., uWind.y) * mat3(modelMatrix), side = vec3(-uWind.y, 0., uWind.x) * mat3(modelMatrix);
  blown = hoist + along * q.x + vec3(0., q.y, 0.) + side * q.z;
  objectNormal = along * n.x + vec3(0., n.y, 0.) + side * n.z;
} else if (kind == 3. && uWind.w > 0.) {
  // Awnings and sails tremble by a finger's breadth. Nets and sheets belly out by as
  // many metres as their grid says, in waves that run along them.
  vec3 at = (modelMatrix * vec4(position, 1.)).xyz, along_ = vec3(.9, .62, .95);
  float gust_ = gustAt(at.xz), slack = aGrid.x * 12.75 * gust_, turn_ = uGust.w * 2.3 + dot(at, along_);
  blown += objectNormal * (gust_ * max(gust_, 1.) * .02 * sin(uGust.w * 7.3 + dot(at, vec3(1.9, 1.1, 2.3))) * sin(uGust.w * 2.1 + dot(at, vec3(.7, 0., -.5))) + slack * (.4 + .6 * sin(turn_)));
  if (slack > 0.) objectNormal = normalize(objectNormal - along_ * (slack * cos(turn_)));
}
${wheel ? "blown = ridden(blown); if (uCabins < .5) objectNormal.xy = wheel() * objectNormal.xy;" : ""}`,
      vertexMain: `transformed = blown;
vCoat = aCoat; vTint = aTint; vGrid = aGrid; vAt = aAt; vLocal = mat3(modelMatrix) * position;
vNormalW = mat3(modelMatrix) * objectNormal;
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: `${varyings}${mirror}${flagPictures}${sprayShader}`,
      color: /* glsl */ `
float kind = floor(vCoat.a * 255. + .5);
vec3 base = pow(vCoat.rgb, vec3(2.2)), tint = pow(vTint.rgb, vec3(2.2));
vec3 V = normalize(vWorldP - cameraPosition);
vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1. : -1.);
vec2 fw = max(fwidth(vAt) * .75, vec2(1e-4));
float px = max(fw.x, fw.y);
vec4 g1 = noise4(vWorldP.xz * .13 + vWorldP.y * .09), g2 = noise4(vec2(vWorldP.x + vWorldP.z, vWorldP.y * .35) * 1.7);
gRough = .75;
// Floodlights stand at the foot, to one side, and fade with height.
vec3 flood = vec3(1., .94, .85) * uNight * (.2 + .5 * max(dot(N, vec3(.62, -.37, .69)), 0.) + .35 * max(-N.y, 0.))
  * mix(1., .5, smoothstep(5., 190., vUp)) * (.85 + .3 * g1.r);
gDim = mix(1., .34, smoothstep(4., 42., vUp) * GLOOM);
if (kind == 0.) {
  base *= .86 + .14 * g1.r + .08 * g2.g;
  gGlow += base * vTint.a * flood;
} else if (kind == 1.) {
  base *= .9 + .12 * g1.r;
  gRough = .38; gMetal = .55;
  gGlow += base * cityMirror(reflect(V, N), vWorldP) * .4 + base * vTint.a * flood;
} else if (kind == 2.) {
  vec2 size = vGrid.xy * 12.75; float band = vGrid.z, pier = vGrid.w, depth = vTint.a * 3.1875;
  // Hardly any wall between the panes: a skin of mirror glass, glued on flush.
  float skin = 1. - smoothstep(.1, .14, band + pier);
  depth = mix(depth, min(depth, .03), skin); band *= 1. - .5 * skin; pier *= 1. - .5 * skin;
  vec2 lo = vec2(pier * .5, band) * size, hi = vec2(1. - pier * .5, 1.) * size;
  vec3 T = normalize(vec3(N.z, 0., -N.x) + vec3(1e-5, 0., 0.));
  if (dot(dFdx(vWorldP), T) * dFdx(vAt.x) + dot(dFdy(vWorldP), T) * dFdy(vAt.x) < 0.) T = -T;
  vec3 Vt = vec3(dot(V, T), V.y, min(dot(V, N), -.05));
  vec3 Lt = vec3(dot(uSun, T), uSun.y, dot(uSun, N));
  float near = 1. - smoothstep(.1, .5, px);
  vec2 p = vAt, w = hi - lo, cell = floor(p / size);
  float open = stripe((p.x - lo.x) / size.x, w.x / size.x, fw.x / size.x) * stripe((p.y - lo.y) / size.y, w.y / size.y, fw.y / size.y);
  // Slide along the view ray to the glass at the back of the opening.
  vec2 q = p - cell * size + Vt.xy * depth / -Vt.z * near;
  vec2 aa = max(fw, vec2(.012));
  vec2 in_ = smoothstep(lo - aa, lo + aa, q) * (1. - smoothstep(hi - aa, hi + aa, q));
  float side = (1. - in_.x * in_.y) * near;
  vec2 cast_ = Lt.xy * depth / max(Lt.z, .08), s = q + cast_;
  vec2 sun = smoothstep(lo - .05, lo + .05, s) * (1. - smoothstep(hi - .05, hi + .05, s));
  vec2 mean = clamp(1. - abs(cast_) / w, 0., 1.);
  float lit = mix(mean.x * mean.y, sun.x * sun.y, near) * step(0., Lt.z);
  float mull = stripe(q.x / max(size.x / ceil(size.x / 1.9), .5), .05, fw.x / 1.5) * near;
  vec3 wall = base * (.86 + .14 * g1.r + .08 * g2.g) * (1. - .18 * smoothstep(1.5, 0., vUp));
  // Every window that a model sets into its wall counts its panes from its own
  // corner: that place, too, decides which room lies behind it.
  vec3 own_ = floor((vLocal - T * vAt.x - vec3(0., vAt.y, 0.)) * vec3(1.1, .9, 1.1) + .5);
  vec2 corner_ = own_.xz + own_.y * vec2(57., 113.), mine = cell + corner_;
  float h1 = hash12(mine + 3.), h2 = hash12(mine * 1.3 + 9.);
  float office = step(size.x, 2.6) * step(2.9, size.y);
  // By day: curtains half drawn, blinds let down, or a dark room.
  vec2 at_ = (q - lo) / w;
  float h3 = hash12(mine * 1.9 + 5.), h4 = hash12(mine * 2.7 + 8.);
  float drawn = step(.55, h3) * max(step(at_.x, .08 + .42 * h4), step(1.02 - .4 * fract(h4 * 7.), at_.x)) * (1. - office);
  drawn = max(drawn, step(mix(.8, .72, office), fract(h3 * 11.)) * step(1. - .2 - .65 * fract(h4 * 5.), at_.y));
  // Small panes one above the other are the skin of a tower, which only mirrors, and
  // so are high ones with hardly any wall between them.
  drawn *= step(.7, size.x) * step(1.45, size.y) * step(size.y, 6.) * max(step(.09, band + pier), step(size.y, 2.95));
  vec3 cloth = mix(vec3(.34, .29, .22), vec3(.42, .42, .4), step(.45, fract(h3 * 23.)));
  cloth *= 1. - .3 * (.5 + .5 * sin(q.x * 57. + 6. * h4)) * (1. - smoothstep(.02, .06, px));
  // Cloth is seen through the tint of the glass, in the shade of the room.
  cloth *= mix(vec3(.62), tint / max(max(tint.r, tint.g), max(tint.b, .02)) * .62, .5);
  vec3 inside = mix(tint * mix(.5, .34, skin), cloth, mix(.2 * (1. - skin), drawn, near)) * mix(.5, 1., lit);
  inside = mix(inside, base * .3, mull);
  inside = mix(inside, wall * .55, side);
  base = mix(wall, inside, open);
  float pane = open * (1. - side) * (1. - mull);
  // No two panes hang quite alike, and none is flat: each one swells or sinks a little
  // and has faint waves from the rollers it was made on.
  vec2 swell = (at_ - .5) * (.026 * h3 - .01) + vec2(.0014 * sin(q.x * 6.3 + 6. * h2), .0026 * sin(q.y * 7.4 + 6. * h1 + .8 * sin(q.x * 3.1)));
  float hung = mix(.024, .009, skin);
  vec3 n2 = normalize(N + (T * ((h1 - .5) * hung + swell.x) + vec3(0., (h2 - .5) * hung + swell.y, 0.)) * near);
  float base_ = mix(.25, .36, skin), fr = base_ + (1. - base_) * pow(1. + clamp(dot(V, n2), -1., 0.), 5.);
  vec3 coat_ = mix(vec3(1.), tint / max(max(tint.r, tint.g), max(tint.b, .02)), mix(.42, .58, skin));
  vec3 R = reflect(V, n2);
  gGlow += pane * fr * coat_ * cityMirror(R, vWorldP) * mix(.55, 1., lit);
  gGlow += pane * uSunColor * pow(max(dot(R, uSun), 0.), 700.) * 8. * GLINT;
  gRough = mix(.75, .35, pane);
  // Shops and lobbies, 4.55 m high, are lit before the flats and offices above.
  bool open_ = abs(size.y - 4.55) < .06;
  // Panes of one room, some four metres wide, are lit together.
  vec2 room_ = cell;
  if (LATE > 0.)
    room_ = floor(cell / max(floor(vec2(4.4, 3.1) / size + vec2(.3, .2)), 1.)) + corner_;
  float on = step(open_ ? .08 : uDusk.r > 0. ? .84 : mix(.86, .9, step(2.9, size.y)), hash12(room_ * vec2(1.3, 1.7) + 21.));
  if (!open_) on = awake(on, fract(h1 * 17.3 + h2 * 5.1));
  vec3 lamp = mix(vec3(1., .66, .34), vec3(.9, .93, 1.), step(.6, h2));
  if (open_ || uDusk.r > 0.) gGlow += pane * (open_ ? lamp : early(lamp)) * mix(.06 * EARLY, on, near * .6 + .4) * uNight * (.3 + 1.3 * h1);
  else if (uNight > 0.) {
    float crisp = 1. - smoothstep(1.1, 3., px);
    // Rows of lamps under the ceilings of offices; curtains, half drawn, at home.
    vec2 in2 = (q - lo) / w;
    float tubes = mix(.25, 1.5, smoothstep(.4, .72, in2.y)) * (.7 + .6 * stripe(q.x / 1.25, .45, fw.x / 1.25));
    float drapes = (.7 + .5 * in2.y) * mix(1., .5, step(.4, h1) * step(in2.x, .2 + .55 * h2));
    float high = mix(1., mix(drapes, tubes, office), near);
    vec3 few = roomsLight(office) * .1 * (.4 + 1.2 * hash12(floor(room_ * .5) + 4.));
    gGlow += pane * mix(few, on * roomLight(hash12(room_ * 1.7 + 3.), hash12(room_ * 2.3 + 5.), office) * high, crisp) * uNight;
  }
} else if (kind == 3.) {
  base *= .93 + .07 * g1.r;
  float seam = stripe(vAt.x / 6., .02, fw.x / 6.);
  base *= 1. - .16 * seam;
  gGlow += base * (.06 * uDay + vTint.a * flood);
} else if (kind == 4.) {
  gGlow += base * mix(.12 * uDay, 1.5, uNight) * vTint.a;
} else if (kind == 5.) {
  float seam = max(stripe(vAt.x / 1.2, .06, fw.x / 1.2), stripe(vAt.y / 1.2, .06, fw.y / 1.2));
  base *= (.86 + .2 * g1.r) * (1. - .3 * seam);
  gRough = .4;
  gGlow += base * (.35 * cityMirror(reflect(V, N), vWorldP) + vTint.a * flood);
} else if (kind == 6.) {
  // Coursed stone with darker joints.
  vec2 size = vGrid.x > 0. ? vGrid.xy * 12.75 : vec2(1.2, .6);
  // Slabs hung on a wall have thin straight joints, two of them to a storey.
  float hung = step(.5, vGrid.z);
  vec2 q = vAt / size; q.x += .5 * step(.5, fract(q.y * .5)) * (1. - hung);
  vec2 wide = mix(vec2(.03, .05), vec2(.024, .0085), hung);
  float joint = max(stripe(q.x, wide.x, fw.x / size.x), stripe(q.y, wide.y, fw.y / size.y));
  joint = max(joint, hung * stripe(q.y - vGrid.w, wide.y, fw.y / size.y));
  base *= (mix(.8 + .2 * g1.r, .92 + .08 * g1.r, hung) + mix(.12, .07, hung) * (hash12(floor(q)) - .5) * smoothstep(.5, .1, px)) * (1. - mix(.25, .62, hung) * joint);
  base *= mix(.92 + .14 * noise4(vAt * 6.).r, 1., hung);
  gGlow += base * vTint.a * flood * smoothstep(26., 0., vUp);
  if (vGrid.x > 0.) {
    gRough = .52;
    gGlow += base * vTint.a * uNight * vec3(1., .9, .76) * (.35 + .5 * g1.g);
  }
} else if (kind == 8.) {
  // Strips pass over and under each other; light leaks through from above.
  vec2 q = vAt / (vGrid.xy * 12.75), f = fract(q) - .5;
  float near = 1. - smoothstep(.12, .45, px / (vGrid.x * 12.75));
  float over = mod(floor(q.x) + floor(q.y), 2.);
  float a = abs(mix(f.x, f.y, over)), b = abs(mix(f.y, f.x, over));
  float strip = (1. - smoothstep(.36, .44, a)) * (.62 + .38 * (1. - 4. * b * b)) * (.85 + .3 * hash12(floor(q)));
  base = mix(tint, base * (.85 + .3 * g1.r), mix(.62, strip, near));
  gGlow += base * (.1 * uDay + vTint.a * uNight * vec3(1., .86, .66) * .5);
} else if (kind == 9.) {
  // Shelves of goods behind glass or on a stall, lit all day.
  vec2 size = vGrid.xy * 12.75, q = vAt / size, cell = floor(q), f = fract(q);
  float near = 1. - smoothstep(.1, .5, px / size.x), mixed = vGrid.z;
  float h1 = hash12(cell + 1.7), h2 = hash12(cell * 1.7 + 31.);
  // Warm reds, ochres and creams with some green and blue between them.
  vec3 any = clamp(vec3(.58, .46, .41) + vec3(.32, .28, .27) * cos(6.283 * (h1 * vec3(1., 1.1, 1.3) + vec3(0., .2, .42))), 0., 1.);
  // Close to half of all cloth is black, white or sand.
  vec3 cloth = hash12(cell + 53.) < .48
    ? mix(vec3(.018, .017, .02), vec3(.5, .45, .37), h2 * h2)
    : mix(vec3(dot(any, vec3(.3))), any * any, .8) * (.28 + .6 * h2);
  vec3 item = mix(tint * (.75 + .5 * h2), cloth, mixed);
  // Jewels: a necklace on its bust or a pair of bangles.
  vec2 g = f - vec2(.5, .55);
  float bust = 1. - smoothstep(.36, .42, length(g * vec2(1., .85)));
  float jewel = h1 < .6
    ? (1. - smoothstep(.04, .1, abs(length(g * vec2(1.25, 1.)) - .27))) * step(g.y, .12) + 1. - smoothstep(.05, .09, length(g + vec2(0., .31)))
    : 1. - smoothstep(.03, .08, min(abs(length(g - vec2(.16, -.18)) - .17), abs(length(g + vec2(.17, .16)) - .17)));
  float fold = (.8 + .2 * sin(f.x * 25. + h2 * 6.)) * step(.05, f.x) * step(.06, f.y);
  float loose = step(.3, mixed), jar = loose * step(mixed, .5);
  if (jar > .5) {
    // Glass jars of spice: turmeric, chilli, cumin, hibiscus and cardamom.
    item = h1 < .3 ? vec3(.5, .27, .04) : h1 < .5 ? vec3(.36, .06, .02) : h1 < .7 ? vec3(.26, .15, .06) : h1 < .85 ? vec3(.2, .03, .05) : vec3(.22, .24, .09);
    item *= .7 + .6 * h2 + .25 * (hash12(floor(vAt * 90.)) - .5);
    float lid = step(.72, f.y);
    item = mix(item + .16 * (1. - smoothstep(.02, .06, abs(f.x - .3))), vec3(.42, .32, .18), lid);
    fold = (1. - smoothstep(.34, .39, abs(f.x - .5) + .09 * lid)) * smoothstep(.02, .06, f.y) * (1. - smoothstep(.84, .88, f.y));
  }
  float mask = mix(mix(.3, .85, loose), mix(clamp(jewel, 0., 1.) * (.7 + .6 * hash12(floor(vAt * 60.))), fold, loose), near);
  item *= mix(1., .55 + .45 * smoothstep(1., .55, f.y), loose * near);
  base = mix(base * (.75 + .25 * f.y) * (1. - .25 * bust * near * (1. - loose)), item, mask);
  float shelf = stripe(q.y, .05, fw.y / size.y) * step(mixed, .3);
  base = mix(base, vec3(.55, .5, .42), shelf);
  gGlow += base * vTint.a * (.3 * uDay + 1.15 * uNight);
  gGlow += .16 * cityMirror(reflect(V, N), vWorldP) * step(mixed, .3) * mix(1., .4, uNight);
  gRough = .4;
} else if (kind == 10.) {
  vec2 size = vGrid.xy * 12.75, q = vAt / size, cell = floor(q), f = fract(q), aa = fw / size;
  float near = 1. - smoothstep(.15, .7, max(aa.x, aa.y));
  float h1 = hash12(cell + 7.), h2 = hash12(cell * 1.7 + 3.);
  base *= 1. + (h1 - .5) * .26 * near + .16 * (g1.r - .5);
  base *= 1. - .4 * max(stripe(q.x, .025, aa.x), stripe(q.y, .05, aa.y));
  // Slits come in loose groups that follow the panels.
  float open = step(h2 + 1e-3, vGrid.z * 2. * smoothstep(.3, .7, noise4(cell * .11).g));
  open *= mix(.45, stripe(f.y - .5, .5, aa.y) * stripe(f.x - .5, .86, aa.x), near);
  base = mix(base, vec3(.018, .026, .034), open);
  gRough = mix(.4, .2, open); gMetal = mix(.55, 0., open);
  gGlow += base * cityMirror(reflect(V, N), vWorldP) * .5 * (1. - open);
  gGlow += base * vTint.a * flood * (1. - open) + open * vec3(1., .74, .42) * uNight * .55 * (.5 + h1);
} else if (kind == 11.) {
  vec2 size = vGrid.xy * 12.75; float row = floor(vAt.y / size.y);
  float x = vAt.x / size.x + hash12(vec2(row, 5.)), aa = fw.y / size.y, near = 1. - smoothstep(.2, .7, aa);
  float h1 = hash12(vec2(floor(x), row) + 2.);
  base = mix(base * (.9 + .24 * (h1 - .5) * near + .1 * (g1.r - .5)), tint, step(h1, vGrid.z));
  float up = fract(vAt.y / size.y);
  base *= mix(.8, mix(.3, 1.08, smoothstep(.1, .1 + max(aa, .12), up)), near);
  base *= 1. - .3 * stripe(x, .02, fw.x / size.x);
  gRough = .5; gMetal = .3;
  gGlow += base * cityMirror(reflect(V, N), vWorldP) * .25;
} else if (kind == 12.) {
  float apart = vGrid.x * 12.75, side = abs(abs(vAt.x) - apart), near = 1. - smoothstep(.1, .5, px);
  // Two plinths carry the rails of each track; clips sit every 70 cm.
  float plinth = smoothstep(.34 + fw.x, .34, abs(side - .7175));
  float clip = stripe(vAt.y / .7, .3, fw.y / .7) * smoothstep(.2 + fw.x, .2, abs(side - .7175));
  float rail = smoothstep(.045 + fw.x, .045, abs(side - .7175)) * mix(.12 / max(fw.x * 2., .12), 1., near);
  base *= (.8 + .25 * g2.r) * (.86 + .14 * g1.r);
  base = mix(base * .72, base * 1.02, plinth);
  base = mix(base, vec3(.05, .042, .038), clip * .8 * near);
  base = mix(base, vec3(.2, .15, .12), rail * .7);
} else if (kind == 13.) {
  vec2 size = vGrid.xy * 12.75, aa = fw / size;
  float fin = stripe(vAt.y / size.y, .13, aa.y), post = stripe(vAt.x / size.x, .035, aa.x);
  float solid = max(fin, post * .3), h1 = hash12(floor(vAt / size) + 11.);
  float fr = .1 + .9 * pow(1. + clamp(dot(V, N), -1., 0.), 5.);
  vec3 pane = tint * (.7 + .5 * h1);
  gGlow += (1. - solid) * fr * cityMirror(reflect(V, N), vWorldP);
  gGlow += (1. - solid) * uNight * vec3(1., .8, .54) * (.16 + .22 * h1) * EARLY;
  base = mix(pane, base * (.9 + .1 * g1.r), solid);
  gRough = mix(.25, .5, solid);
} else if (kind == 14.) {
  float fr = .82 + .18 * pow(1. + clamp(dot(V, N), -1., 0.), 5.);
  vec3 R = reflect(V, N);
  gGlow += base * fr * cityMirror(R, vWorldP) + uSunColor * pow(max(dot(R, uSun), 0.), 900.) * 12. * GLINT;
  // What lies below is paving in the shade of the thing itself.
  gGlow += base * vec3(.2, .18, .15) * smoothstep(0., -.5, R.y) * uDay;
  base *= .06;
  gRough = .2;
} else if (kind == 15.) {
  // Loose rock: rough stones of one size heaped up, dark between them.
  float size = max(vGrid.x, .004) * 12.75;
  vec2 q = (vWorldP.xz + vWorldP.y * vec2(.55, -.4)) / size, c, f, id, off = vec2(0.);
  q += (noise4(q * 1.7).rg - .5) * .55 + (noise4(q * 7.).gb - .5) * .12;
  c = floor(q); f = fract(q); id = c;
  float near = 1. - smoothstep(.12, .7, max(fwidth(q.x), fwidth(q.y))), d1 = 9., d2 = 9.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(i, j), r = g + vec2(hash12(c + g + 3.), hash12(c + g + 57.)) - f;
    float d = max(abs(r.x) + .35 * abs(r.y), abs(r.y) + .2 * abs(r.x));
    if (d < d1) { d2 = d1; d1 = d; id = c + g; off = r; } else if (d < d2) d2 = d;
  }
  float h1 = hash12(id + 11.), h2 = hash12(id * 1.3 + 5.);
  vec3 lean = vec3(h1 - .5, 0., h2 - .5) * 1.1 - vec3(off.x, 0., off.y) * .9;
  float gap = smoothstep(0., .1 + .2 * h1, d2 - d1);
  base = mix(base, tint, step(.6, hash12(id + 29.)) * near + .4 * (1. - near)) * (.8 + .3 * g1.r);
  base *= mix(.78, (.72 + .5 * h2) * mix(.36, 1., gap) * clamp(1. + dot(lean, uSun) * .8, .45, 1.5), near);
  base *= .86 + .28 * mix(.5, noise4(vWorldP.xz * 5. + vWorldP.y * 3.).r, near);
  gRough = .95;
} else if (kind == 16.) {
  vec2 size = vGrid.xy * 63.75;
  base = flagColor(floor(vTint.r * 255. + .5), clamp(vAt / size, 0., 1.), size);
  // The sun behind thin cloth shines through.
  gGlow += base * (uSunColor * max(-dot(N, uSun), 0.) * .8 * uDay * gSunny * GLINT + vTint.a * uNight);
  gRough = .8;
} else if (kind == 17.) {
  float across = step(.001, vGrid.x), wet_ = spray(mix(vAt * vec2(3.1, 1.), vAt.yx * vec2(1.3, .8), across), mix(2., 5., across));
  if (px < .4 && wet_ < .03) discard;
  wet_ = mix(wet_, .5, smoothstep(.1, .4, px));
  gGlow += base * (.22 * uDay * gSunny + uNight * vTint.a) * wet_;
  gRough = .3;
} else {
  // Leaves: clumps, twigs and the light between them.
  vec2 q = vWorldP.xz + vWorldP.y * vec2(.62, -.41);
  float twigs = mix(.5, noise4(q * 31.).g, smoothstep(.09, .02, px)), spots = mix(.5, noise4(q * 74. + 7.).b, smoothstep(.04, .008, px));
  base *= .42 + .42 * noise4(q * 4.).r + .8 * twigs * (.55 + .9 * spots);
  // The sun behind a crown shines through its leaves, more yellow than green.
  gGlow += base * vec3(1.05, 1., .5) * uSunColor * (.04 + .3 * max(-dot(N, uSun), 0.)) * uDay * gSunny * GLINT;
  gRough = 1.;
}
diffuseColor.rgb = base;`,
    },
  );
}

interface Piece {
  position: ArrayLike<number>;
  normal: ArrayLike<number>;
  at: ArrayLike<number>;
  index: ArrayLike<number>;
  finish: Finish;
}

export type Vec = [number, number, number];

/** A ring of corners at one height, for `Model.tower`. */
export interface Storey {
  y: number;
  p: Point[];
}

const area = (ring: Point[]) => {
  let sum = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    sum += x * v - u * z;
  });
  return sum;
};

// The six sides of a box of one metre: the way each one faces, its corners
// counter-clockwise as seen from outside, and how they are joined.
const SIDES: number[] = [];
const CORNERS: number[] = [];
const JOINTS: number[] = [];
for (const [a, b, c] of [
  [0, 1, 2],
  [1, 2, 0],
  [2, 0, 1],
])
  for (const out of [1, -1]) {
    const first = CORNERS.length / 3;
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const [n, p] = [
        [0, 0, 0],
        [0, 0, 0],
      ];
      n[a] = out;
      p[a] = out / 2;
      p[b] = (u * out) / 2;
      p[c] = v / 2;
      SIDES.push(...n);
      CORNERS.push(p[0], p[1] + 0.5, p[2]);
    }
    JOINTS.push(...[0, 1, 2, 0, 2, 3].map((k) => first + k));
  }

/** Collects shapes and bakes them into one mesh, plus one seen only up close. */
export class Model {
  private far: Piece[] = [];
  private close: Piece[] = [];
  /** Shapes added while this is true vanish beyond `reach` metres. */
  fine = false;
  private reach: number;
  constructor(reach = 1100) {
    this.reach = reach;
  }

  /** Close-up parts are left out at first, see `stage`. */
  private get spared() {
    return this.fine && stage.early;
  }

  private push(piece: Piece) {
    if (this.spared) return this;
    (this.fine ? this.close : this.far).push(piece);
    return this;
  }

  /** Any three.js geometry; surface coordinates follow its faces. */
  add(geometry: THREE.BufferGeometry, finish: Finish) {
    if (this.spared) return this;
    const p = geometry.getAttribute("position").array;
    const n = geometry.getAttribute("normal").array;
    const count = p.length / 3;
    const at = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const nx = n[i * 3];
      const nz = n[i * 3 + 2];
      const x = p[i * 3];
      const z = p[i * 3 + 2];
      if (Math.abs(n[i * 3 + 1]) > 0.8) {
        at[i * 2] = x;
        at[i * 2 + 1] = z;
      } else {
        at[i * 2] = (x * nz - z * nx) / (Math.sqrt(nx * nx + nz * nz) || 1);
        at[i * 2 + 1] = p[i * 3 + 1];
      }
    }
    const index = geometry.index
      ? geometry.index.array
      : Array.from({ length: count }, (_, i) => i);
    return this.push({ position: p, normal: n, at, index, finish });
  }

  /**
   * A box standing on its foot, tilted about its width and then turned. Most of
   * a model is boxes, so they are written down without a detour.
   */
  box([x, y, z]: Vec, [w, h, d]: Vec, finish: Finish, turn = 0, tilt = 0) {
    if (this.spared) return this;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const [ct, st] = [Math.cos(tilt), Math.sin(tilt)];
    const position: number[] = [];
    const normal: number[] = [];
    const at: number[] = [];
    for (let f = 0; f < 72; f += 12) {
      const [nu, nv, nw] = [SIDES[f], SIDES[f + 1], SIDES[f + 2]];
      const ny = nv * ct - nw * st;
      const nt = nv * st + nw * ct;
      const [nx, nz] = [nu * c + nt * s, nt * c - nu * s];
      const flat = Math.abs(ny) > 0.8;
      const l = Math.sqrt(nx * nx + nz * nz) || 1;
      for (let k = f; k < f + 12; k += 3) {
        const u = CORNERS[k] * w;
        const v = CORNERS[k + 1] * h;
        const t = CORNERS[k + 2] * d;
        const q = v * st + t * ct;
        const px = u * c + q * s + x;
        const py = v * ct - t * st + y;
        const pz = q * c - u * s + z;
        position.push(px, py, pz);
        normal.push(nx, ny, nz);
        if (flat) at.push(px, pz);
        else at.push((px * nz - pz * nx) / l, py);
      }
    }
    return this.push({ position, normal, at, index: JOINTS, finish });
  }

  /** Round bar through points, thinning from r0 to r1. */
  bar(points: Vec[], r0: number, finish: Finish, sides = 6, r1 = r0) {
    if (this.spared) return this;
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 1; i < points.length; i++) {
      const a = new THREE.Vector3(...points[i - 1]);
      const b = new THREE.Vector3(...points[i]);
      const d = b.clone().sub(a);
      const t = (k: number) => r0 + ((r1 - r0) * k) / (points.length - 1);
      const g = new THREE.CylinderGeometry(
        t(i),
        t(i - 1),
        d.length() + (points.length > 2 ? r0 * 0.3 : 0),
        sides,
        1,
      );
      g.applyQuaternion(
        new THREE.Quaternion().setFromUnitVectors(up, d.normalize()),
      );
      const m = a.add(b).multiplyScalar(0.5);
      this.add(g.translate(m.x, m.y, m.z), finish);
    }
    return this;
  }

  /** A smooth sheet; `at` maps the unit square to space. `size` in metres. */
  sheet(
    cols: number,
    rows: number,
    at: (u: number, v: number) => Vec,
    finish: Finish,
    size?: [number, number],
  ) {
    if (this.spared) return this;
    const n = (cols + 1) * (rows + 1);
    const position = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2);
    const index: number[] = [];
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const k = j * (cols + 1) + i;
        const q = at(i / cols, j / rows);
        position.set(q, k * 3);
        if (size) uv.set([(i / cols) * size[0], (j / rows) * size[1]], k * 2);
        else {
          const l = i ? (k - 1) * 3 : -1;
          uv[k * 2] =
            l < 0
              ? 0
              : uv[k * 2 - 2] +
                Math.hypot(q[0] - position[l], q[2] - position[l + 2]);
          uv[k * 2 + 1] = q[1];
        }
        if (i < cols && j < rows)
          index.push(k, k + 1, k + cols + 2, k, k + cols + 2, k + cols + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(position, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return this.push({
      position,
      normal: g.getAttribute("normal").array,
      at: uv,
      index,
      finish,
    });
  }

  /**
   * A flag of w by h metres whose lower corner at the pole is `foot`. It is
   * built flat, blown south-eastwards in a model turned by `turn`.
   */
  flag(
    foot: Vec,
    w: number,
    h: number,
    picture: keyof typeof FLAG,
    glow = 0.2,
    turn = 0,
  ) {
    const a = Math.PI / 4 + turn;
    const n = w > 10 ? 28 : 14;
    const [x, y, z] = foot;
    return this.sheet(
      n,
      6,
      (u, v) => [x + Math.cos(a) * u * w, y + v * h, z + Math.sin(a) * u * w],
      {
        color: [255, 255, 255, KIND.flag],
        tint: [FLAG[picture], 0, 0, Math.round(glow * 255)],
        grid: [Math.round(w * 4), Math.round(h * 4), 0, 0],
      },
      [w, h],
    );
  }

  /** Thin upright bar for railings: two crossed strips. */
  blade([x, y, z]: Vec, w: number, h: number, turn: number, finish: Finish) {
    if (this.spared) return this;
    const [c, s] = [(Math.cos(turn) * w) / 2, (-Math.sin(turn) * w) / 2];
    const position: number[] = [];
    const normal: number[] = [];
    for (const [a, b] of [
      [c, s],
      [-s, c],
    ])
      for (const [i, j] of [
        [-1, 0],
        [1, 0],
        [1, 1],
        [-1, 1],
      ]) {
        position.push(x + a * i, y + h * j, z + b * i);
        normal.push((-b / w) * 2, 0, (a / w) * 2);
      }
    return this.push({
      position,
      normal,
      at: new Float32Array(16),
      index: [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7],
      finish,
    });
  }

  /**
   * A profile drawn along a path. Its points are metres to the right of the
   * path and above it, listed so that the surface lies on their right: along
   * the bottom towards the right, up, and back over the top.
   */
  run(
    path: Vec[],
    profile: Point[],
    finish: Finish,
    /** Points before and after the path, where it goes on elsewhere. */
    [lead, tail]: (Vec | undefined)[] = [],
  ) {
    if (this.spared) return this;
    const right = path.map((_, i): Point => {
      const [a, b, c] = [path[i - 1] ?? lead, path[i], path[i + 1] ?? tail];
      const n = (p: Vec, q: Vec): Point => {
        const l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1;
        return [(p[2] - q[2]) / l, (q[0] - p[0]) / l];
      };
      const before = a ? n(a, b) : n(b, c);
      const after = c ? n(b, c) : before;
      const k =
        1 / Math.max(1 + before[0] * after[0] + before[1] * after[1], 0.6);
      return [(before[0] + after[0]) * k, (before[1] + after[1]) * k];
    });
    const position: number[] = [];
    const normal: number[] = [];
    const at: number[] = [];
    const index: number[] = [];
    let along = 0;
    path.forEach(([x, y, z], i) => {
      if (i) along += Math.hypot(x - path[i - 1][0], z - path[i - 1][2]);
      const [rx, rz] = right[i];
      // The mitre lengthens `right`; a normal must stay one long.
      const m = Math.hypot(rx, rz) || 1;
      for (let k = 1; k < profile.length; k++) {
        const [p, q] = [profile[k - 1], profile[k]];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const [side, up] = [(q[1] - p[1]) / l, (p[0] - q[0]) / l];
        const v = position.length / 3;
        for (const [u, h] of [p, q]) {
          position.push(x + rx * u, y + h, z + rz * u);
          normal.push((rx / m) * side, up, (rz / m) * side);
          at.push(...(Math.abs(up) > 0.7 ? [u, along] : [along, h]));
        }
        const back = (profile.length - 1) * 2;
        if (i) index.push(v - back, v, v + 1, v - back, v + 1, v - back + 1);
      }
    });
    return this.push({ position, normal, at, index, finish });
  }

  /** Walls through a stack of rings with equal corner counts, and a lid. */
  tower(storeys: Storey[], wall: Finish, lid: Finish | null) {
    if (this.spared) return this;
    const position: number[] = [];
    const normal: number[] = [];
    const at: number[] = [];
    const index: number[] = [];
    const turn = area(storeys[0].p) > 0 ? 1 : -1;
    const n = storeys[0].p.length;
    let along = 0;
    const base = storeys[0].p;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const l = Math.hypot(base[j][0] - base[i][0], base[j][1] - base[i][1]);
      storeys.forEach((s, k) => {
        const q = position.length / 3;
        for (const [c, u] of [
          [i, along],
          [j, along + l],
        ]) {
          const [a, b, d] = [s.p[(c + n - 1) % n], s.p[c], s.p[(c + 1) % n]];
          const e = [b[0] - a[0], b[1] - a[1], d[0] - b[0], d[1] - b[1]];
          const la = Math.hypot(e[0], e[1]) || 1;
          const lb = Math.hypot(e[2], e[3]) || 1;
          const soft = (e[0] * e[2] + e[1] * e[3]) / la / lb > 0.85;
          const f = c === i ? [e[2] / lb, e[3] / lb] : [e[0] / la, e[1] / la];
          const x = soft ? e[1] / la + e[3] / lb : f[1];
          const z = soft ? -(e[0] / la + e[2] / lb) : -f[0];
          const m = (Math.hypot(x, z) || 1) * turn;
          position.push(b[0], s.y, b[1]);
          normal.push(x / m, 0, z / m);
          at.push(u, s.y);
        }
        if (k && turn > 0) index.push(q - 2, q + 1, q - 1, q - 2, q, q + 1);
        else if (k) index.push(q - 2, q - 1, q + 1, q - 2, q + 1, q);
      });
      along += l;
    }
    this.push({ position, normal, at, index, finish: wall });
    if (lid) this.plate(storeys[storeys.length - 1], lid);
    return this;
  }

  /** A flat lid over a ring. */
  plate({ y, p }: Storey, finish: Finish) {
    if (this.spared) return this;
    const t = THREE.ShapeUtils.triangulateShape(
      p.map(([x, z]) => new THREE.Vector2(x, z)),
      [],
    ).map(([a, b, c]) =>
      (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) >
      (p[b][1] - p[a][1]) * (p[c][0] - p[a][0])
        ? [a, c, b]
        : [a, b, c],
    );
    return this.push({
      position: p.flatMap(([x, z]) => [x, y, z]),
      normal: p.flatMap(() => [0, 1, 0]),
      at: p.flat(),
      index: t.flat(),
      finish,
    });
  }

  /** Straight walls, a flat roof and a parapet. */
  solid(p: Point[], y0: number, y1: number, wall: Finish, lid: Finish) {
    return this.tower(
      [
        { y: y0, p },
        { y: y1, p },
      ],
      wall,
      lid,
    );
  }

  /** Repeat everything `build` adds at another place, turned about y. */
  at(x: number, y: number, z: number, turn: number, build: () => void) {
    const from = [this.far.length, this.close.length];
    build();
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    for (const piece of [
      ...this.far.slice(from[0]),
      ...this.close.slice(from[1]),
    ]) {
      const p = Float32Array.from(piece.position);
      const n = Float32Array.from(piece.normal);
      for (let i = 0; i < p.length; i += 3) {
        const px = p[i];
        const pz = p[i + 2];
        const nx = n[i];
        const nz = n[i + 2];
        p[i] = x + px * c + pz * s;
        p[i + 1] += y;
        p[i + 2] = z - px * s + pz * c;
        n[i] = nx * c + nz * s;
        n[i + 2] = nz * c - nx * s;
      }
      piece.position = p;
      piece.normal = n;
    }
    return this;
  }

  /** Everything in one mesh that shows up to `reach` metres. */
  fineOnly(reach: number) {
    const group = new THREE.Group();
    if (stage.early) return group;
    group.add(fading(bake([...this.far, ...this.close]), reach));
    return group;
  }

  build(material = coat()) {
    const group = new THREE.Group();
    if (this.far.length) group.add(bake(this.far, material));
    if (this.close.length)
      group.add(fading(bake(this.close, material), this.reach));
    return group;
  }
}

function bake(pieces: Piece[], material = coat()) {
  let [vertices, corners] = [0, 0];
  for (const q of pieces) {
    vertices += q.position.length / 3;
    corners += q.index.length;
  }
  const position = new Float32Array(vertices * 3);
  const normal = new Int8Array(vertices * 4);
  const at = new Float32Array(vertices * 2);
  const bytes = [0, 1, 2].map(() => new Uint8Array(vertices * 4));
  const index = new Uint32Array(corners);
  let [v, c] = [0, 0];
  for (const { position: p, normal: n, at: a, index: t, finish } of pieces) {
    const count = p.length / 3;
    position.set(p, v * 3);
    at.set(a, v * 2);
    const { color, tint, grid } = finish;
    // Written one by one: small arrays here cost half of the loading time.
    for (let i = 0, o = v * 4; i < count; i++) {
      normal[o] = n[i * 3] * 127;
      normal[o + 1] = n[i * 3 + 1] * 127;
      normal[o + 2] = n[i * 3 + 2] * 127;
      for (let k = 0; k < 4; k++, o++) {
        bytes[0][o] = color[k];
        bytes[1][o] = tint[k];
        bytes[2][o] = grid[k];
      }
    }
    for (let i = 0; i < t.length; i++) index[c + i] = t[i] + v;
    v += count;
    c += t.length;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(normal, 4, true));
  g.setAttribute("aAt", new THREE.BufferAttribute(at, 2));
  g.setAttribute("aCoat", new THREE.BufferAttribute(bytes[0], 4, true));
  g.setAttribute("aTint", new THREE.BufferAttribute(bytes[1], 4, true));
  g.setAttribute("aGrid", new THREE.BufferAttribute(bytes[2], 4, true));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  return new THREE.Mesh(g, material);
}

/** Corner points of an oval, or of a rounder box as `power` grows past 2. */
export function oval(a: number, b = a, n = 32, turn = 0, power = 2): Point[] {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return Array.from({ length: n }, (_, i) => {
    const t = ((i + 0.5) / n) * Math.PI * 2;
    const [u, v] = [Math.cos(t), Math.sin(t)];
    const x = a * Math.sign(u) * Math.abs(u) ** (2 / power);
    const z = b * Math.sign(v) * Math.abs(v) ** (2 / power);
    return [x * c + z * s, z * c - x * s];
  });
}

export function rect(w: number, d: number, turn = 0): Point[] {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return [
    [-w / 2, -d / 2],
    [w / 2, -d / 2],
    [w / 2, d / 2],
    [-w / 2, d / 2],
  ].map(([x, z]): Point => [x * c + z * s, z * c - x * s]);
}

/** Move every side of a ring outwards by `d` metres. */
export function grow(p: Point[], d: number): Point[] {
  const side = area(p) > 0 ? 1 : -1;
  return p.map((b, i) => {
    const a = p[(i + p.length - 1) % p.length];
    const c = p[(i + 1) % p.length];
    const la = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const lb = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const n = [(b[1] - a[1]) / la, (a[0] - b[0]) / la];
    const m = [(c[1] - b[1]) / lb, (b[0] - c[0]) / lb];
    const k = (d * side) / Math.max(1 + n[0] * m[0] + n[1] * m[1], 0.5);
    return [b[0] + (n[0] + m[0]) * k, b[1] + (n[1] + m[1]) * k];
  });
}

/** Projecting floor edges at the given heights. */
export function ledges(
  model: Model,
  ringAt: (y: number) => Point[],
  heights: number[],
  out: number,
  thick: number,
  finish: Finish,
) {
  for (const y of heights) {
    const inner = ringAt(y);
    const outer = grow(inner, out);
    model.tower(
      [
        { y: y, p: inner },
        { y: y + 0.001, p: outer },
        { y: y + thick, p: outer },
        { y: y + thick + 0.001, p: inner },
      ],
      finish,
      null,
    );
  }
}

/** Every `step` metres from `from` up to `to`. */
export const every = (from: number, to: number, step: number) =>
  Array.from(
    { length: Math.max(Math.floor((to - from) / step) + 1, 0) },
    (_, i) => from + i * step,
  );

/** A surface of revolution: [radius, height] pairs from bottom to top. */
export function turned(
  model: Model,
  [x, y, z]: Vec,
  profile: Point[],
  finish: Finish,
  sides = 24,
) {
  let along = 0;
  const run = profile.map(([r, h], i) => {
    if (i) along += Math.hypot(r - profile[i - 1][0], h - profile[i - 1][1]);
    return along;
  });
  const wide = Math.max(...profile.map(([r]) => r));
  model.sheet(
    sides,
    profile.length - 1,
    (u, v) => {
      const [r, h] = profile[Math.round(v * (profile.length - 1))];
      const a = -u * Math.PI * 2;
      return [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r];
    },
    finish,
    [wide * 6.283, run[run.length - 1]],
  );
}

/** Profile of a dome of radius r: 0.5 is a hemisphere, more is onion-like. */
export const dome = (r: number, h: number, steps = 8, bulge = 0): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * (Math.PI / 2);
    return [
      Math.max(
        r * (Math.cos(t) + bulge * Math.sin(t * 2) * (1 - i / steps)),
        0,
      ),
      h * Math.sin(t) ** (1 + bulge),
    ];
  });
