// Building skins. Every wall is a single flat polygon; windows, balconies,
// mullions and their depth are ray-traced against the wall plane in the shader,
// so detail costs no geometry or textures and never shimmers in the distance.
import * as THREE from "three";
import { hallFace, homeOpenings, homeParts, homeWalls } from "./homes/paint";
import { gridOf, lookOf, TRIMS, zoneGlsl } from "./layout";
import { patch } from "./shaders";
import { towerBay, towerParts, towerSurface, towerWall } from "./towers/paint";

/** What glass sees: the sky, a broken skyline and the ground. */
export const mirror = /* glsl */ `
uniform highp samplerCube uCity; uniform vec4 uCityAt;
vec3 cityMirror(vec3 R, vec3 P) {
  if (uCityAt.w > .5) {
    // The live view was taken elsewhere: look at it as if painted on a dome.
    vec3 o = P - uCityAt.xyz;
    float b = dot(o, R), rr = max(dot(o, o) * 1.15, 90000.);
    vec3 live = textureLod(uCity, o + R * (sqrt(max(b * b - dot(o, o) + rr, 0.)) - b), 0.).rgb;
    // Far from there the small picture would stretch into blots: only sky above
    // and pale ground below are certain.
    float gone = .8 * smoothstep(9e4, 1.4e6, dot(o, o));
    if (gone > 0.) live = mix(live, mix(vec3(.24, .23, .21) * uDay, skyColor(R), smoothstep(-.14, .06, R.y)), gone);
    return live;
  }
  vec2 d = R.xz / max(length(R.xz), 1e-3);
  float a = atan(d.y, d.x) * 6.5 + dot(P.xz, vec2(-d.y, d.x)) * .011;
  float k = floor(a);
  float r = hash12(vec2(k, 7.));
  float h = .03 + .42 * r * r - P.y * .0011;
  vec3 tower = mix(vec3(.38, .33, .26), vec3(.1, .14, .17), hash12(vec2(k, 3.)));
  tower *= (.45 + .5 * hash12(vec2(k, 11.))) * uDay;
  // Looking down, glass shows the streets and roofs below.
  vec2 g = P.xz + R.xz * min(max(P.y, 0.) / max(-R.y, .05), 1500.);
  float block_ = mix(.5, textureLod(uNoise, g * .021 * .00390625, 1.).r * .6 + textureLod(uNoise, (g * .07 + 5.) * .00390625, 2.).g * .4, smoothstep(420., 60., distance(g, P.xz)));
  vec3 floor_ = mix(vec3(.16, .157, .15), vec3(.27, .255, .225), smoothstep(.2, .8, block_)) * uDay;
  vec3 low = mix(tower, floor_, smoothstep(.0, -.12, R.y + P.y * .0004));
  return mix(low, skyColor(R), smoothstep(h - .03, h + .03, R.y));
}
`;

const lin = (c: number[]) =>
  c.map((v) => ((v / 255) ** 2.2).toFixed(4)).join(", ");

/** `far` leaves out what the boxes of the skyline never have, here and below. */
const parts = (far = false) => /* glsl */ `
const vec3 TRIM[16] = vec3[16](${TRIMS.map((c) => `vec3(${lin(c)})`).join(", ")});
${zoneGlsl}${far ? "" : homeParts}${far ? "" : towerParts}
// Ray-traced opening in cell space: x coverage, y visible side wall, z sunlight
// on the back. "wide" openings run on from bay to bay without side walls.
vec3 hole(vec2 p, vec2 size, vec2 lo, vec2 hi, float depth, float wide, vec3 Vt, vec3 Lt, vec2 fw, float near, out vec2 q) {
  vec2 w = hi - lo;
  float open = mix(stripe((p.x - lo.x) / size.x, w.x / size.x, fw.x / size.x), 1., wide)
             * stripe((p.y - lo.y) / size.y, w.y / size.y, fw.y / size.y);
  q = p - floor(p / size) * size;
  q += Vt.xy * depth / max(-Vt.z, .12) * near;
  vec2 aa = max(fw, vec2(.012));
  vec2 in_ = smoothstep(lo - aa, lo + aa, q) * (1. - smoothstep(hi - aa, hi + aa, q));
  in_.x = mix(in_.x, 1., wide);
  float side = (1. - in_.x * in_.y) * near;
  vec2 cast_ = Lt.xy * depth / max(Lt.z, .08);
  vec2 s = q + cast_;
  vec2 sun = smoothstep(lo - .05, lo + .05, s) * (1. - smoothstep(hi - .05, hi + .05, s));
  vec2 mean = clamp(1. - abs(cast_) / w, 0., 1.);
  sun.x = mix(sun.x, 1., wide); mean.x = mix(mean.x, 1., wide);
  float lit = mix(mean.x * mean.y, sun.x * sun.y, near) * step(.0, Lt.z);
  return vec3(open, side, lit);
}
// The room behind a window: walls, floor and ceiling of one bay.
//   rgb: colour, a: how deep the eye looks into it
vec4 room(vec2 q, vec2 size, vec3 Vt, float r) {
  vec3 d = vec3(Vt.xy, max(-Vt.z, .05));
  q = clamp(q, vec2(.02), size - .02);
  float deep = 3.2 + 3. * r;
  float tx = (d.x > 0. ? size.x - q.x : q.x) / max(abs(d.x), 1e-3);
  float ty = (d.y > 0. ? size.y - q.y : q.y) / max(abs(d.y), 1e-3);
  float tz = deep / d.z;
  float t = min(tx, min(ty, tz));
  vec3 p = vec3(q, 0.) + d * t;
  vec3 c = mix(vec3(.42, .37, .3), vec3(.5, .5, .47), step(.5, fract(r * 7.3)));
  if (t == ty) c = d.y > 0. ? vec3(.6) : vec3(.2, .15, .1);
  else if (t == tz) {
    // Something against the back wall: a cupboard, a door, a picture.
    vec2 f = p.xy / size;
    float thing = step(abs(f.x - .3 - .4 * fract(r * 13.)), .16) * step(f.y, .35 + .3 * fract(r * 5.));
    c = mix(c, vec3(.16, .12, .09), thing * .7);
  }
  return vec4(c, clamp(p.z / deep, 0., 1.));
}
// Arched opening: 1 inside. "point" sharpens the top.
float arch(vec2 q, float cx, float w, float spring, float point, float aa) {
  float x = abs(q.x - cx) / w;
  float rise = mix(sqrt(max(1. - x * x, 0.)), 1.25 * sqrt(max(1. - x, 0.)), point) * w;
  return smoothstep(aa, -aa, abs(q.x - cx) - w) * smoothstep(aa, -aa, q.y - spring - rise);
}
// The low core of a breakwater. Nearby it lies in the gaps between boulders, further
// away it has to look like them: a grain of pale stones and their shadows.
vec3 rubble(vec2 p) {
  float stones = noise4(p * .8).r, patch_ = noise4(p * .09 + 5.).g;
  return mix(vec3(.6, .53, .43), vec3(.43, .4, .36), patch_) * (.2 + 1.2 * stones);
}
void glassOf(float g, out vec3 body, out vec3 coat, out float f0) {
  body = vec3(.03, .034, .035); coat = vec3(1.); f0 = .1;
  if (g == 2.) { body = vec3(.014, .035, .06); coat = vec3(.62, .82, 1.); f0 = .24; }
  else if (g == 3.) { body = vec3(.016, .042, .034); coat = vec3(.72, .97, .86); f0 = .22; }
  else if (g == 4.) { body = vec3(.012, .045, .055); coat = vec3(.6, .95, .98); f0 = .24; }
  else if (g == 5.) { body = vec3(.045, .03, .018); coat = vec3(1., .82, .62); f0 = .22; }
  else if (g == 6.) { body = vec3(.09, .058, .016); coat = vec3(1.1, .82, .42); f0 = .4; }
  else if (g == 7.) { body = vec3(.055, .062, .068); coat = vec3(.94, .98, 1.); f0 = .4; }
  else if (g == 8.) { body = vec3(.008, .009, .011); coat = vec3(.86, .9, .96); f0 = .13; }
}
`;

const facadeFragment = (far = false) => /* glsl */ `
float style = floor(vColorB.a * 255. + .5);
bool isRoof = style > 127.;
if (isRoof) style -= 128.;
// Colours are given as seen in warm daylight, which the sun adds again here.
vec3 paintTone = pow(vColorB.rgb, vec3(2.2));
paintTone = mix(vec3(dot(paintTone, vec3(.27, .62, .11))), paintTone, .64);
vec3 base = paintTone;
float seed = floor(vWall.w + .5), H = floor(vWall.z * 10. + .5) / 10.;
vec2 fw = max(fwidth(vWall.xy) * .72, vec2(1e-4));
vec3 toEye = vWorldP - cameraPosition;
float away = length(toEye);
vec3 V = toEye / away;
vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1. : -1.);
// All noise is read here, outside the branches, where mip levels are defined.
vec2 pw = vWall.xy;
vec4 g1 = noise4(vec2(pw.x * .16, pw.y * .06) + seed), g2 = noise4(vec2(pw.x * 1.9, pw.y * .5) + seed);
vec4 g3 = noise4(vec2(vWorldP.x + vWorldP.z, vWorldP.y * 2. + vWorldP.z * .3) * .9);
vec4 g4 = noise4(pw * 7.);
gRough = .9;
// Set by glass; the reflection itself is added once at the end.
float gm = 0., f0 = .1; vec3 coat = vec3(1.), Ng = N, glint = vec3(0.);
${
  far
    ? ""
    : /* glsl */ `if (style > 69.5) {
${towerSurface}
} else if (style > 39.) {
  // Concrete, walls and piers.
  base *= .76 + .3 * g3.r + .14 * g4.g;
  if (style == 45.) {
    // Glazed vault: panes between white ribs.
    vec2 p = vWall.xy;
    float rib = max(stripe(p.x / 6., .12, fw.x / 6.), stripe(p.y / 3.2, .1, fw.y / 3.2));
    float skin = step(.38, hash12(vec2(seed, floor(p.x / 24.))));
    base = mix(vec3(.05, .065, .07), vec3(.58, .57, .54), max(rib, skin * .85));
    glint = (1. - max(rib, skin)) * (.1 + .9 * pow(1. - min(abs(dot(V, N)), 1.), 5.)) * skyColor(reflect(V, N) * vec3(1., sign(N.y), 1.));
    glint += (1. - max(rib, skin)) * vec3(1., .74, .46) * uNight * .5;
    gRough = .5;
  } else if (style == 46. || style == 52. || style == 53.) {
    base = roofTiles(style, paintTone, vWall.xy, fw, seed, N, g1, g3);
  } else if (style > 53.5) {
    vec4 c = homeStuff(style, paintTone, vWall.xy, vWall.z, fw, seed, N, g3, g4);
    if (c.a < .5) discard;
    base = c.rgb;
    if (style == 58.) glint = base * uDay * .3 * step(N.y, -.1);
    if (style > 58.5 && style < 60.5) { gRough = .5; gMetal = .25; }
    if (style == 63.) glint = vec3(1., .72, .4) * uNight * 5.;
  } else if (style == 47.) {
    base = paintTone * (.86 + .16 * g3.r); gRough = .38; gMetal = .45;
  } else if (style == 48.) {
    // Timber boards of gates, doors and screens.
    base = paintTone * (.7 + .5 * g4.r) * (.75 + .25 * stripe(vWall.x / .16, .92, fw.x / .16)); gRough = .7;
  } else if (style == 50.) {
    // Sign band: white edge of the canopy, then the panel of each shop.
    vec2 p = vWall.xy;
    float edge = 1. - smoothstep(.12 - fw.y, .12 + fw.y, p.y);
    vec3 panel = pow(vColorB.rgb, vec3(2.2)) * (.9 + .08 * g3.r);
    float ends = min(p.x, vWall.z - p.x);
    panel *= 1. - .6 * smoothstep(.05 + fw.x, .05, ends);
    base = mix(panel, vec3(.62, .62, .6), edge);
    glint = panel * uNight * .85 + edge * vec3(.8, .9, 1.) * uNight * 1.1;
    gRough = .5;
  } else if (style == 51.) {
    // White canopy ceiling with a grid of round lamps, about 60 cm apart.
    vec2 c = fract(vWall.xy / vec2(.62, .45) + vec2(0., .25)) - .5;
    float lamp_ = smoothstep(.115 + fw.x, .115, length(c * vec2(.62, .45)));
    lamp_ = mix(lamp_, .15, smoothstep(.12, .4, fw.x));
    base = vec3(.68, .68, .66) * (.85 + .1 * g3.r);
    glint = vec3(.82, .91, 1.) * (uNight * (lamp_ * 5. + .5) + uDay * lamp_ * .5);
  } else if (style == 49.) {
    base = paintTone * (.9 + .1 * g3.r + .08 * g4.g);
  } else if (style > 41.5 && style < 44.) {
    // Rooftop plant: louvred casings with fans on top.
    vec2 p = vWall.xy;
    if (N.y > .5) {
      vec2 c = fract(p / 1.3) - .5;
      float fan = smoothstep(.42 + fw.x, .42, length(c));
      base *= mix(1., mix(.35, .55, step(.5, fract(atan(c.y, c.x) * .955))), fan * step(style, 42.5) * step(fw.x, .5));
      if (fw.x >= .5 && style < 42.5) base *= .8;
    } else {
      base *= .72 + .28 * stripe(p.y / .22, .6, fw.y / .22);
      base *= .75 + .25 * smoothstep(0., .5, p.y);
    }
    gRough = .55;
  } else if (style > 40.5 && style < 41.5) {
    // Railings: slim uprights between two rails, a grey veil far away.
    float bars = stripe(vWall.x / .13, .17, fw.x / .13);
    float rails = max(stripe((vWall.y - .12) / 1.72, .03, fw.y / 1.72), step(1.93, vWall.y));
    float post = stripe(vWall.x / 2.4, .035, fw.x / 2.4);
    float mask = max(max(bars, rails), post);
    if (mask < mix(.35, .12 + .88 * fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711, .00584)))), smoothstep(.02, .05, fw.x))) discard;
    base = vec3(.075, .078, .08);
  }
  // Undersides of slabs only see the shaded ground.
  if (N.y < -.7 && style != 51.) base *= .62;
} else `
}if (isRoof) {
  vec2 p = vWall.xy;
  float kind = hash12(vec2(seed, 21.));
  // Dubai roofs: white membrane, grey pavers, gravel or old bitumen, laid in
  // fields that aged differently, and streaked by dust.
  vec3 tone = kind < .3 ? vec3(.6, .585, .55) : kind < .62 ? vec3(.38, .37, .355) : kind < .87 ? vec3(.46, .415, .35) : vec3(.21, .205, .2);
  base = mix(base, tone, .6) * (.66 + .34 * g1.r + .22 * g3.g + .1 * g2.b);
  base *= mix(1., .8 + .36 * mix(hash12(floor(p / vec2(11., 8.)) + seed), .5, smoothstep(1.2, 4., fw.x)), step(style, 14.));
  float seam = stripe(p.x / 2.4, .02, fw.x / 2.4) + stripe(p.y / 2.4, .02, fw.y / 2.4);
  base *= 1. - .3 * clamp(seam, 0., 1.) * step(.35, kind);
  base *= 1. - .3 * smoothstep(.62, .86, g1.g * .7 + g2.r * .3);
  if (style == 3. || style == 9.) {
    // Profiled metal sheet with rooflights.
    float rib = stripe(p.x / .9, .5, fw.x / .9);
    base = mix(vec3(.55, .54, .5), base, .5) * (.86 + .14 * rib) * (.85 + .25 * g1.r);
    float light_ = stripe(p.y / 9., .1, fw.y / 9.) * stripe(p.x / 14., .72, fw.x / 14.);
    base = mix(base, vec3(.62, .68, .7), light_ * .7);
    gRough = .6;
  }
  // Chillers, tanks and ducts stand there nearby, see roofs.ts. Further away they
  // are painted, each with the shadow it throws.
  float afar = smoothstep(115., 165., away) * smoothstep(1.7, .7, fw.x) * step(5.55, H);
  if (afar > 0. && uMotion > .5 && style < 14.5 && style != 3. && style != 4. && style != 12.) {
    vec2 field = vec2(6.4, 5.2), spot = p / field, id = floor(spot);
    float r1 = hash12(id + seed), r2 = hash12(id * 1.7 + seed + 9.);
    // The way to the sun, turned as the roof is.
    vec2 wx = dFdx(vWorldP.xz), wy = dFdy(vWorldP.xz), px_ = dFdx(p), py_ = dFdy(p);
    float turned = wx.x * wy.y - wx.y * wy.x;
    vec2 sun_ = uLight.xz / max(uLight.y, .25), k = vec2(sun_.x * wy.y - sun_.y * wy.x, wx.x * sun_.y - wx.y * sun_.x) / (abs(turned) > 1e-9 ? turned : 1e-9);
    vec2 cast_ = (px_ * k.x + py_ * k.y) * (1.2 + r2), at = (fract(spot) - .5) * field;
    vec2 size = vec2(.6 + 1.7 * fract(r1 * 37.), .5 + 1.1 * fract(r2 * 53.));
    vec2 unit = abs(at) - size, dark = abs(at + clamp(cast_, -2.4, 2.4) * .5) - size - abs(clamp(cast_, -2.4, 2.4)) * .4;
    float here = step(r1, H > 25.05 ? .5 : .3) * afar;
    base *= 1. - .62 * here * smoothstep(fw.x, -fw.x, max(dark.x, dark.y)) * (1. - uNight);
    base = mix(base, vec3(.44, .44, .43) * (.55 + .8 * r2), here * smoothstep(fw.x, -fw.x, max(unit.x, unit.y)));
  }
  if (style == 6.) { gRough = .65; base = paintTone * (.8 + .25 * g1.r); }
  if (style == 2. || style == 13. || style == 14.) base *= .72;
  if (style == 8.) base = rubble(vWorldP.xz);
  if (style == 12.) { base = vec3(.62, .43, .13); gMetal = .7; gRough = .35; }
  if (style == 15.) { // retail deck: plant yards, walkways, white membrane
    float zone = hash12(floor(p / vec2(38., 26.)) + seed);
    base = mix(vec3(.62, .6, .55), vec3(.4, .38, .35), step(.62, zone)) * (.75 + .3 * g1.r + .12 * g3.g);
    float glassy = step(.86, zone);
    float bars = stripe(p.x / 3., .9, fw.x / 3.) * stripe(p.y / 3., .9, fw.y / 3.);
    vec2 z = abs(fract(p / vec2(38., 26.)) - .5);
    glassy *= step(z.x, .3) * step(z.y, .22);
    base = mix(base, vec3(.05, .07, .08), glassy * bars);
    glint = glassy * bars * skyColor(reflect(V, N)) * .2;
  }
} else {
  vec3 T = normalize(vec3(N.z, 0., -N.x) + vec3(1e-5, 0., 0.));
  vec3 Vt = vec3(dot(V, T), V.y, min(dot(V, N), -.02));
  vec3 Lt = vec3(dot(uSun, T), uSun.y, dot(uSun, N));
  // --- the wall's own grid, see layout.ts --------------------------------------
  float look = floor(vLook.x * 255. + .5), gt = floor(vLook.y * 255. + .5);
  float ways = floor(vLook.z * 255. + .5), kind = floor(vLook.w * 255. + .5);
  float gcode = mod(gt, 16.), rail = mod(ways, 4.), scheme = floor(ways / 4.);
  vec3 trim_ = TRIM[int(gt / 16.)];
  vec4 fit = floor(vFit * 65535. + .5);
  float L = fit.x * .02, B = max(fit.y * .001, .1), S = max(fit.z * .001, .5);
  float type = floor(fit.w / 8192.), odd = floor(mod(fit.w, 8192.) / 4096.), G = mod(fit.w, 4096.) * .01;
  bool home = look == 28.;
  if (home || look == 29.) type = odd = G = 0.;
  if (look == 29.) S = 100.;
  float n = home ? floor((L - .7) / B + .1) : floor(L / B + .01), P = .5 * (L - n * B);
  bool own = look == 30.;
  float extra = 0., tall_ = H, gaps = 0., across_ = 1., lights_ = 1.;
  ${far ? "" : `if (own) {${towerWall}  }`}
  float u = vWall.x, v = vWall.y;
  vec2 p = vec2(u - P, v - G), size = vec2(B, S);
  float c = clamp(floor(p.x / B), 0., max(n - 1., 0.)), s = floor(p.y / S);
  vec2 cell = vec2(c + odd * 37. + floor(L * 3.), s), q0 = p - vec2(c * B, s * S);
  float px = max(fw.x, fw.y);
  float near = 1. - smoothstep(.08, .5, px);
  vec4 r = fract(seed * vec4(.618034, .754877, .56984, .819173) + vec4(0., .13, .26, .39));
  float hc = hash12(cell + seed * 1.7), hd = hash12(cell * 1.3 + seed), he = hash12(vec2(c + odd * 5., seed));
  float body = n < .5 ? 0. : smoothstep(-fw.x, fw.x, p.x) * smoothstep(-fw.x, fw.x, n * B - p.x)
    * smoothstep(-fw.y, fw.y, p.y) * smoothstep(H - .12 + fw.y, H - .12 - fw.y, v);
  // Balconies are painted only where fitout.ts has not built them.
  float painted = smoothstep(uFitRange * .8, uFitRange, away);
  vec3 gbody; glassOf(gcode, gbody, coat, f0);
  f0 *= .8 + .4 * r.w;

  // Full-height strips of one or two bays, each in its own colour.
  bool patch_ = look == 27.;
  float strip_ = 0.;
  if (patch_) {
    float q = mod(c, 7.);
    strip_ = floor(c / 7.) * 5. + (q < .5 ? 0. : q < 2.5 ? 1. : q < 3.5 ? 2. : q < 4.5 ? 3. : 4.);
    float t = hash12(vec2(strip_ + odd * 19., seed + 4.));
    if (n > 4.5) base = t < .27 ? trim_ : t < .46 ? base * vec3(.93, .74, .42) : t < .64 ? base * vec3(.62, .55, .48) : base;
    trim_ = vec3(.72, .7, .66);
    look = zoneOf(27., c, n, odd) > .5 ? 8. : 1.;
  }

  // --- describe the bay ----------------------------------------------------------
  float w0 = min(B * .58, 1.5 + r.x * .6);
  vec2 lo = vec2(.5 * (B - w0), .95), hi = vec2(.5 * (B + w0), 2.5);
  float depth = .2, wide = 0., mull = .9, zone = 0., curtain = 1., arched = 0., frameW = .055;
  float roomy = 1., keep = 1., slab = 0.;
  vec3 wall = base, frameC = mix(vec3(.05), vec3(.5), step(.6, r.w));
  if (scheme == 3.) frameC = vec3(.14, .09, .06);
  float joint = home ? 0. : stripe(v / S, .012, fw.y / S);
  // Windows repeat in cells of this size.
  vec2 pp = p, ss = size;
  if (look < 17.5 && n > .5) {
    zone = patch_ ? step(2., look) : zoneOf(look, c, n, odd);
    // Accent colour, laid on the way architects do: bands, panels, window heads.
    bool light = dot(trim_, vec3(.33)) > dot(base, vec3(.33));
    if (look == 1. || look == 16.) {
      // No frame where a bay has no window.
      float has = step(.1, he);
      if (scheme < 2.) wall = mix(wall, trim_, has * stripe((p.x - lo.x + .16) / B, (w0 + .32) / B, fw.x / B) * step(q0.y, hi.y + .16) * step(lo.y - .16, q0.y) * step(G + s * S + hi.y + .2, H));
      else if (scheme < 4.) wall = mix(wall, trim_, has * stripe((p.x - lo.x) / B, w0 / B, fw.x / B) * .9);
      else if (H > 30.) {
        // Tall blocks: darker panels tie the windows into upright strips.
        wall = mix(wall, mix(wall, trim_, .25) * .72, stripe((p.x - lo.x) / B, w0 / B, fw.x / B) * step(S * 2., H - v));
      }
      if (look == 16.) {
        // Running bond, one colour from afar.
        vec2 b = vec2(u / .24, v / .075); b.x += .5 * step(.5, fract(b.y * .5));
        float mortar = stripe(b.x, .94, fw.x / .24) * stripe(b.y, .84, fw.y / .075);
        wall *= mix(1., .72 + .5 * hash12(floor(b)), smoothstep(.12, .03, px));
        wall = mix(vec3(.42, .38, .33), wall, mix(.86, mortar, smoothstep(.12, .03, px)));
      }
    } else if (look == 2.) {
      lo = vec2(0., .95); hi = vec2(B, 2.75); wide = 1.; mull = 1.5; depth = .25;
      wall = mix(wall, trim_, step(1.5, scheme) * smoothstep(.05, .02, abs(q0.y - .85)));
    } else if (look == 4.) {
      lo = vec2(.28, .32); hi = vec2(B - .28, S - .28); depth = .65; mull = 1.2;
      if (scheme > 5.) wall = mix(wall, trim_, step(.5, mod(c, 2.)) * .0 + step(q0.y, .32));
    } else if (look >= 6. && look <= 8.) {
      if (zone == 1.) {
        lo = vec2(.35, .06); hi = vec2(B - .35, 2.45); depth = .14; mull = 1.1; slab = 1.;
        if (scheme > 2.) wall = mix(wall, trim_, .85);
      } else if (zone == 2.) {
        lo = vec2(0., .5); hi = vec2(B, S - .12); wide = 1.; mull = 1.15; depth = .08; frameC = vec3(.42);
        wall = look == 7. ? mix(vec3(.5), base, .3) : wall;
      } else {
        float w = min(1.25 + r.x * .7, B * .5); lo.x = .5 * (B - w); hi.x = .5 * (B + w);
      }
    } else if (look == 9.) {
      lo = vec2(mod(c, 2.) < .5 ? .35 : 0., .8); hi = vec2(mod(c, 2.) < .5 ? B : B - .35, 2.6); depth = .16; mull = 1.25; frameC = vec3(.12);
      if (n < 2.) { lo.x = .35; hi.x = B - .35; }
      if (scheme > 4.) wall = mix(wall, trim_, step(.5, mod(floor(c * .5), 2.)));
    } else if (look == 10.) {
      float w = min(B * .4, 1.3); lo = vec2(.5 * (B - w), .85); hi = vec2(.5 * (B + w), 2.75); arched = 1.; depth = .35; frameC = vec3(.12, .075, .045);
      wall = mix(wall, trim_, .7 * smoothstep(.14, .1, abs(v - H + .9)));
    } else if (look == 11.) {
      float w = min(.72, B * .44); lo = vec2(.32, .35); hi = vec2(.32 + w, S - .45); depth = .16; mull = 2.; frameC = vec3(.1);
      // Blocks of grey and white; coloured strips beside some windows.
      vec3 other = dot(base, vec3(.33)) > .35 ? vec3(.17, .175, .18) : vec3(.72, .7, .66);
      float block_ = step(.44, hash12(vec2(floor(c / 7.) + odd * 3., floor(s / 3.) + seed)));
      wall = mix(wall, other, block_);
      float lane = step(.62, hash12(vec2(c, floor(s / 2.) + seed * 3.)));
      wall = mix(wall, trim_, lane * stripe((p.x - .32 - w - .12) / B, .34 / B, fw.x / B) * step(q0.y, S - .3));
      if (zone == 2.) { lo = vec2(0., .4); hi = vec2(B, S - .06); wide = 1.; depth = .05; mull = B; wall = vec3(.2, .22, .24); frameC = vec3(.1); }
    } else if (look == 12.) {
      lo = vec2(.5, .3); hi = vec2(B - .5, S - .5); arched = 2.; depth = 1.3; mull = 1.2;
    } else if (look == 13.) {
      // Open decks behind upstands, or a screen of vertical blades.
      lo = vec2(0., 1.15); hi = vec2(B, S - .35); wide = 1.; depth = .5; curtain = 0.; roomy = 0.;
      if (scheme > 3.) wall = mix(wall, trim_, stripe(u / .4, .3, fw.x / .4) * .8);
    } else if (look == 14.) {
      lo = vec2(.12, S * .8); hi = vec2(B - .12, min(S * .8 + 1.3, S - .5)); depth = .05; curtain = 0.; roomy = 0.; mull = 1.; keep = step(.35, r.y);
      wall *= mix(.88, .78 + .3 * stripe(u / .3, .5, fw.x / .3), smoothstep(.3, .1, px));
      wall = mix(wall, trim_, step(H - .8, v) * step(3., scheme));
      wall = mix(wall, trim_, step(v, 1.1) * step(5., scheme) * .8);
    } else if (look == 15.) {
      lo = vec2(.3, 1.); hi = vec2(B - .3, 2.9); depth = .3; mull = 1.35;
      wall = mix(wall, trim_, step(.55, hash12(vec2(c, seed + s))) * step(q0.y, .95) * step(.1, q0.y) * step(.3, q0.x) * step(q0.x, B - .3));
      wall = mix(wall, vec3(.7, .68, .63), step(q0.x, .2) + step(B - .2, q0.x));
    }
    if (patch_) {
      // White surrounds and cornices; round arches over some strips.
      if (zone < .5) { wall = mix(base, trim_, stripe((p.x - lo.x + .14) / B, (w0 + .28) / B, fw.x / B) * step(q0.y, hi.y + .14) * step(lo.y - .14, q0.y) * step(4.5, n)); arched = hash12(vec2(strip_, seed + 9.)) > .55 ? 2. : 0.; frameC = vec3(.62); }
      wall = mix(wall, trim_, max(smoothstep(.16 + fw.y, .16, abs(v - H + .4)), smoothstep(.09 + fw.y, .09, abs(v - G - S))));
    }
  } else if (home) {
${far ? "" : homeWalls}
  } else if (own) {
${far ? "" : towerBay}
  } else if (look == 19.) {
    lo = vec2(.5 * B - .65, 1.2); hi = vec2(.5 * B + .65, min(4.8, H - 1.)); depth = .45; arched = 1.; frameC = vec3(.12, .08, .05);
    wall = mix(wall, vec3(.75, .7, .6), smoothstep(.25, .2, abs(v - H + .6)));
  } else if (look == 20.) {
    lo = vec2(.04); hi = vec2(1.96); depth = .02; gbody = vec3(.4, .46, .42); curtain = 0.; roomy = 0.;
  } else if (look == 18.) {
    // Shopping centre: stone panels, tall arcades at ground level.
    lo = vec2(2., .3); hi = vec2(7., min(6.4, S - .4)); depth = .8; curtain = 0.; mull = 1.7; roomy = 0.;
    wall = mix(wall, vec3(.56, .46, .33), .45);
  } else body = 0.;

  // --- weathering ------------------------------------------------------------------
  float dust = .82 + .18 * g1.r + .08 * g2.g + .06 * g4.g * near;
  wall *= dust;
  if (look == 9. || (look == 7. && dot(base, vec3(.333)) > .45 && max(base.r - base.b, 0.) < .08) || (style == 2. && look != 3. && look != 5. && look != 17.) || look == 18.) {
    // Composite panels: thin dark joints, faint differences, a satin sheen.
    vec2 k = vec2(u - P, p.y) / vec2(B * .5, S * .5);
    wall *= 1. - .55 * clamp(stripe(k.x + .01, .012, fw.x / B * 2.) + stripe(k.y + .01, .016, fw.y / S * 2.), 0., 1.);
    wall *= .95 + .1 * hash12(floor(k)) * near; gRough = .5; gMetal = .12;
  } else wall *= 1. - .2 * joint;
  vec3 face = wall;

  if (look == 3. || look == 5. || look == 17.) {
    // Curtain wall: panes, spandrels at each slab, fins, or a metal veil.
    float solid = look == 5. ? .16 : (r.z < .4 ? .3 : .2);
    float sp = stripe(p.y / S, solid, fw.y / S) * body;
    float mv = stripe((p.x + .03) / B, .06 / B, fw.x / B), mh = stripe(p.y / S, .02, fw.y / S);
    float fin = 0., shade = 1.;
    if (look == 5. || (look == 3. && r.z > .72)) {
      // Projecting fins shade and hide the glass beside them.
      float every = look == 5. ? B : B * 4., deep = look == 5. ? .42 : .3;
      float x = mod(p.x, every);
      float slide = abs(Vt.x) / -Vt.z * deep, cast_ = Lt.z > 0. ? abs(Lt.x) / max(Lt.z, .1) * deep : 0.;
      float a = Vt.x > 0. ? every - x : x, b = Lt.x > 0. ? every - x : x;
      fin = mix(clamp((slide + .1) / every, 0., 1.), 1. - smoothstep(slide + .08, slide + .11, a), near);
      shade = 1. - .5 * mix(clamp(cast_ / every, 0., 1.), 1. - smoothstep(cast_, cast_ + .08, b), near);
    }
    float plant = stripe(v / (S * 15.) + r.y, .06, fw.y / (S * 15.)) * step(70., H);
    float bright = mix(1., .6 + .8 * hc, near);
    vec4 in_ = near > .3 ? room(q0, vec2(B, S), Vt, he) : vec4(.3, .28, .25, .6);
    vec3 glassy = (gbody * 1.2 + base * .05) * bright * shade + in_.rgb * .045 * (1. - in_.a * .7) * near;
    glassy = mix(glassy, vec3(.22, .205, .18) * shade, mix(.1, step(.84, hd), near) * .5);
    vec3 metal = mix(trim_, vec3(.42, .42, .41), .35);
    vec3 cap = mix(gbody * 1.6 + base * .16, metal * .7, step(.62, r.x)) * shade;
    face = mix(glassy, cap, sp);
    face = mix(face, metal * .6 * shade, clamp(mv + mh, 0., 1.) * mix(.6, 1., near));
    face = mix(face, metal * .35 * (.6 + .6 * stripe(v / .5, .5, fw.y / .5)), plant);
    face = mix(face, trim_ * .95, fin);
    // Corner posts and the screen above the roof.
    float post = 1. - smoothstep(-fw.x, fw.x, p.x) * smoothstep(-fw.x, fw.x, n * B - p.x);
    if (n < .5) post = 1.;
    float cap_ = smoothstep(H + .1, H + .3, v);
    vec3 cap3 = r.x > .6 ? metal * .6 * (.5 + stripe(u / .6, .5, fw.x / .6)) : metal * .8;
    face = mix(face, metal * .8, post); face = mix(face, cap3, cap_);
    gm = (1. - fin) * (1. - plant) * (1. - cap_) * (1. - post) * (1. - .75 * clamp(mv + mh, 0., 1.)) * (1. - sp * .35);
    if (look == 17.) {
      // Perforated screen of triangles in front of the glass.
      vec2 t = vec2(u, v) / 1.5; float da = (fw.x + fw.y) / 1.5;
      float web = max(stripe(t.x + t.y * .577, .16, da), max(stripe(t.x - t.y * .577 + 50., .16, da), stripe(t.y * 1.1547, .13, da)));
      float solid_ = max(web, step(.55, hash12(floor(vec2(t.x + t.y * .577, t.y * 1.1547)) + seed)) * .8);
      face = mix(face * .6, mix(trim_, base, .5) * dust, solid_); gm *= 1. - solid_;
    }
    Ng = normalize(N + (T * (hash12(cell + 3.) - .5) + vec3(0., hash12(cell + 9.) - .5, 0.)) * .012 * near + T * (g1.b - .5) * .02);
    glint += gm * uSunColor * pow(max(dot(reflect(V, Ng), uSun), 0.), 900.) * 14. * GLINT;
    gRough = mix(.5, .3, gm);
    // Whole office floors go dark; a few stay lit.
    float busy = step(uDusk.r > 0. ? .74 : .86, hash12(vec2(s, seed * 1.7)));
    vec2 desk = floor(cell * vec2(.34, 1.)) + seed * 3.7;
    float on = step(uDusk.r > 0. ? mix(.95, .42, busy) : mix(.966, .5, busy), hash12(desk));
    vec3 lamp = mix(vec3(1., .7, .42), vec3(.82, .9, 1.), step(.55, hd));
    if (uDusk.r > 0.) glint += early(lamp) * gm * (1. - sp) * mix((.02 + .22 * busy) * EARLY, awake(on, hash12(cell * 2.3 + 5.)), near * .7 + .3) * uNight * (.3 + 1.5 * hc) * mix(1., .5 + in_.r, near);
    else if (uNight > 0.) {
      // From the street one sees the lamps under the ceilings, so the upper part shines.
      float crisp = 1. - smoothstep(1.1, 3., px), high = mix(1., mix(.3, 1.45, smoothstep(.45, .75, fract(p.y / S))) * (.7 + .6 * stripe(p.x / 1.25, .45, fw.x / 1.25)), 1. - smoothstep(.7, 1.6, px));
      vec3 few = roomsLight(1.) * (.03 + .5 * busy) * (.4 + 1.2 * hash12(floor(cell * .25) + seed));
      glint += gm * (1. - sp) * mix(few, on * roomLight(hash12(desk * 1.7 + 3.), hash12(desk * 2.3 + 5.), 1.) * high * 1.3, crisp) * uNight;
    }
  } else if (look < 21. || home || own) {
    // --- windows and balconies ---------------------------------------------------
    vec2 q;
    vec3 h = hole(pp, ss, lo, hi, depth, wide, Vt, Lt, fw, near, q);
    vec2 cc = pp - floor(pp / ss) * ss;
    // Leave a few bays blank, as bathrooms and stairs do.
    if (look == 1. || look == 16. || look == 10.) keep = step(.1, he) * step(q0.y, S);
    if (style == 0. && !home) keep *= step(.22, hash12(cell + 7.7));
    if (patch_) keep = step(4.5, n);
    float open = h.x * body * keep * step(G + s * S + (home ? hi.y + .25 : min(hi.y, 1.6)), H);
    if (arched > 0. && near > 0.) {
      float a = arch(q, .5 * ss.x, .5 * (hi.x - lo.x), hi.y - .5 * (hi.x - lo.x), 2. - arched, max(px, .01));
      open *= mix(1., arch(cc, .5 * ss.x, .5 * (hi.x - lo.x), hi.y - .5 * (hi.x - lo.x), 2. - arched, max(px, .01)), near);
      h.y = max(h.y, (1. - a) * near);
    }
    vec2 e = min(q - lo, hi - q); if (wide > .5) e.x = 9.;
    float x = q.x - lo.x;
    float frame = 1. - smoothstep(frameW, frameW + fw.x + .008, min(e.x, e.y));
    frame = max(frame, stripe(x / mull + .025 / mull, .05 / mull, fw.x / mull));
    if (zone == 1.) frame = max(frame, smoothstep(.04, .03, abs(q.y - 2.05)) * .0);
    frame *= near * (1. - h.y);
    // Curtains drawn from the sides, blinds from the top.
    float drape = step(.35, hc) * curtain;
    float cw = (hi.x - lo.x) * .42 * hd;
    float cover = max(step(x, cw), step(hi.x - lo.x - cw, x)) * step(.5, hash12(cell + 2.2));
    cover = max(cover, step(lo.y + (hi.y - lo.y) * (1. - hd * .8), q.y) * step(.62, hash12(cell + 6.1)));
    cover = mix(.3 * curtain, cover * drape, near);
    vec4 in_ = roomy * near > .2 ? room(q0 + Vt.xy * depth / max(-Vt.z, .12), vec2(B, S), Vt, hd) : vec4(.3, .27, .23, .75);
    vec3 cloth = mix(vec3(.55, .5, .42), vec3(.36, .34, .32), step(.6, hc)) * (.8 + .2 * stripe(x / .11, .5, fw.x / .11));
    vec3 inside = gbody + in_.rgb * mix(.2, .035, in_.a) * near;
    if (look == 13.) inside = vec3(.035, .034, .032) * (1. + 2. * in_.a) + vec3(.05) * smoothstep(.12, .05, abs(q.y - hi.y + .1));
    if (look == 14.) inside = vec3(.4, .46, .48);
    inside = mix(inside, cloth * .42, cover) * mix(.55, 1., h.z);
    inside = mix(inside, frameC * mix(.5, 1., h.z), frame);
    inside = mix(inside, wall * .62, h.y);
    face = mix(face, inside, open);
    gm = open * (1. - h.y) * (1. - frame) * (1. - cover * .2);
    if (look == 13.) gm = 0.;
    if (look == 20.) gm *= .5;
    // Mashrabiya: a lattice of turned wood over some windows.
    if (look == 10. && zone == 0. && hash12(cell + 11.) > .62) {
      float da = (fw.x + fw.y) / .16;
      float lattice = max(stripe((q0.x + q0.y) / .16, .4, da), stripe((q0.x - q0.y) / .16 + 60., .4, da));
      face = mix(face, frameC * 1.5, open * lattice); gm *= 1. - lattice;
    }
    if (wide < .5 && depth < .5 && zone == 0. && look != 11. && !home) {
      // Sills catch dust and throw a thin shadow.
      float sill = stripe((p.y - lo.y + .1) / S, .1 / S, fw.y / S) * stripe((p.x - lo.x + .1) / B, (hi.x - lo.x + .2) / B, fw.x / B);
      face = mix(face, wall * 1.15, sill * body * keep * .6);
    }
    if (slab > 0.) {
      // The slab above shades the wall; from afar the balcony itself is painted.
      float drop = Lt.z > 0. ? 1.5 * max(Lt.y, .1) / max(Lt.z, .15) : 1.;
      float under = smoothstep(S - .25 - drop, S - .1 - drop, q0.y);
      face *= mix(1., .55, under * painted * body); face *= 1. - .3 * smoothstep(S - 1.4, S, q0.y) * body;
      vec3 rim = own ? trim_ * dust : rail < .5 ? (dot(trim_, vec3(.33)) > .5 ? trim_ : mix(base, vec3(.75), .35)) * dust : base * dust;
      float across = own ? across_ : look == 6. ? 1. : stripe((p.x - .1) / B, 1. - .2 / B, fw.x / B);
      float tray = stripe((p.y + .22) / S, .24 / S, fw.y / S) * across * body * painted;
      float guard = stripe(p.y / S, 1.05 / S, fw.y / S) * across * body * painted;
      if (rail < .5) face = mix(face, rim, guard);
      else if (rail < 1.5) { face = mix(face, face * .7 + vec3(.05, .065, .065), guard); gm = max(gm * (1. - guard), guard * .7); }
      else face = mix(face, vec3(.12), guard * mix(.35, stripe(u / .14, .3, fw.x / .14), near));
      face = mix(face, rim, tray);
      if (rail < .5) gm *= 1. - guard;
      gm *= 1. - tray;
    }
    Ng = normalize(N + (T * (hash12(cell + 3.) - .5) + vec3(0., hash12(cell + 9.) - .5, 0.)) * .03 * near);
    gRough = mix(gRough, .5, gm);
    // Lights come on after sunset, room by room.
    float home = mix(.74, .95, hash12(vec2(seed, 8.3)));
    float on = step(home, hash12(cell * 1.3 + seed * 3.7)) * step(.35, curtain);
    if (look == 13.) { on = .3; }
    vec3 lamp = mix(vec3(1., .66, .34), vec3(.92, .96, .94), look == 13. ? .6 : step(.55, hash12(cell * 1.7 + seed)));
    float glow = look == 13. ? open * (1. - h.y) * .6 : gm;
    // In one home of twenty a television is all the light there is.
    vec3 screen = vec3(1.);
    if (uNight > .5 && home * near > .3 && hd > .95) screen = vec3(.45, .66, 1.1) * (.75 + .35 * noise4(vec2(uTime * .3, he * 200.)).r);
    if (uDusk.r > 0. || look == 13.) glint += lights_ * screen * early(lamp) * glow * mix((1. - home) * .3 * EARLY, look == 13. ? on : awake(on, hash12(cell * 2.3 + 5.)), near * .6 + .4) * uNight * (look == 13. ? .8 : .4 + 1.5 * hc) * mix(vec3(1.), mix(in_.rgb * 1.7 * (1.1 - in_.a * .5), cloth * 1.6, cover), near);
    else if (uNight > 0.) {
      // Far off, where a pixel holds many rooms, groups of them keep their own brightness.
      float crisp = 1. - smoothstep(1.1, 3., px);
      vec3 few = roomsLight(0.) * (1. - home) * .65 * (.3 + 1.4 * hash12(floor(cell * .5) + seed)), lamp_ = roomLight(hash12(cell * 1.7 + seed), hc, 0.);
      glint += lights_ * screen * glow * mix(few, on * lamp_ * mix(vec3(1.), mix(in_.rgb * 2.4 * (1.1 - in_.a * .5), cloth * 2.2, cover), near), crisp) * uNight;
    }
    if (look == 18.) glint += gm * vec3(1., .74, .46) * uNight * .4;
  } else if (look == 26.) face = rubble(vec2(vWorldP.x + vWorldP.z, vWorldP.y * 2.));
  else if (look == 25.) { gRough = .42; gMetal = .35; face *= .8 + .3 * stripe(v / 2.4, .94, fw.y / 2.4); }
  else if (look == 24.) {
    float da = (fw.x + fw.y) / 2.6;
    float lace = stripe((u + v) / 2.6, .72, da) * stripe((u - v) / 2.6 + 90., .72, da);
    face = mix(vec3(.2, .12, .03), vec3(.72, .5, .15), 1. - lace * .7); gMetal = .75; gRough = .3;
  } else if (look == 22.) {
    // Burj Khalifa: silver reflective glazing, polished steel fins and the
    // louvred mechanical floors that ring the tower.
    float pane = 1.4, storey = 3.7;
    float ub = u + 400.; cell = floor(vec2(ub, v) / vec2(pane, storey));
    float x = mod(ub, pane);
    float slide = abs(Vt.x) / -Vt.z * .28;
    float fin = mix(clamp((slide + .16) / pane, 0., .85), 1. - smoothstep(slide + .14, slide + .18, Vt.x > 0. ? pane - x : x), near);
    float solid = stripe(v / storey, .2, fw.y / storey);
    float tier = stripe(ub / 11.2, .09, fw.x / 11.2);
    float w = vWorldP.y;
    float band = 1. - smoothstep(4., 4.6, min(abs(w - 78.), abs(w - 590.)));
    band = max(band, 1. - smoothstep(4.6, 5.2, min(min(abs(w - 160.), abs(w - 278.)), min(abs(w - 402.), abs(w - 504.)))));
    float top = smoothstep(624., 640., w);
    vec3 steel_ = vec3(.74, .76, .77);
    face = mix(vec3(.4, .485, .51), vec3(.58, .61, .61), solid);
    // A fine golden line runs round every storey.
    face = mix(face, vec3(.62, .5, .34), .8 * stripe(v / storey + .62, .045, fw.y / storey));
    fin = max(fin, tier);
    face = mix(face, steel_ * .9, fin * .8);
    vec3 louvre = vec3(.6, .53, .43) * (.55 + .6 * stripe(v / .55, .55, fw.y / .55));
    face = mix(face, louvre, band * (1. - fin * .4));
    face = mix(face, steel_ * (.6 + .4 * stripe(v / 3.7, .8, fw.y / 3.7)), top);
    // Silver by day; after dark only its own lights show.
    face *= mix(1., .13, uNight);
    gm = (1. - fin * .6) * (1. - band * .9) * (1. - solid * .45) * (1. - top * .5);
    Ng = normalize(N + (T * (hash12(cell + 3.) - .5) + vec3(0., hash12(cell + 9.) - .5, 0.)) * .02 * near);
    f0 = .32; coat = vec3(.9, .97, 1.);
    glint += (gm + fin) * uSunColor * pow(max(dot(reflect(V, Ng), uSun), 0.), 260.) * 5. * GLINT;
    gRough = .38; gMetal = fin * .5;
    float on = step(.8, hash12(cell * vec2(.37, 1.3) + seed * 3.7));
    glint += early(vec3(1., .78, .5)) * gm * (1. - solid) * mix(.12 * EARLY, awake(on, hash12(cell * 2.3 + 5.)), near) * uNight * .6;
    glint += vec3(.8, .88, 1.) * (band * .05 + fin * smoothstep(120., 640., w) * .1 + top * .35) * uNight;
  } else if (look == 23.) {
    // Glazed pavilions behind stacked silver louvres.
    float blade = stripe(v / .55, .42, fw.y / .55), edge = stripe(v / 4.4, .12, fw.y / 4.4), post = stripe(u / 4.5, .035, fw.x / 4.5);
    vec3 silver = vec3(.55, .55, .54);
    face = mix(vec3(.05, .06, .065), silver * (.45 + .45 * g1.r), clamp(blade * .75 + edge + post, 0., 1.));
    gm = 1. - clamp(blade * .7 + edge + post, 0., 1.);
    f0 = .16; gRough = .4; gMetal = .3 * blade;
    glint += vec3(1., .75, .48) * gm * uNight * .55;
  }

  // --- pavement level -----------------------------------------------------------------
  ${
    far
      ? ""
      : /* glsl */ `if (type > .5 && v < G) {
    glint = vec3(0.); gm = 0.; gRough = .85; gMetal = 0.; Ng = N;
    float count = max(floor(L / 5.6 + .5), 1.), M = L / count;
    float m = clamp(floor(u / M), 0., count - 1.), x = u - m * M;
    vec2 id = vec2(m + odd * 11. + floor(L), seed);
    float m1 = hash12(id), m2 = hash12(id + 3.3);
    vec3 stone = mix(base, mix(vec3(.3, .28, .25), mix(base, trim_, .55), step(.5, r.x)), .55 * step(style, 5.5)) * dust;
    // Large stone tiles.
    stone *= 1. - .3 * clamp(stripe(u / 1.2, .012, fw.x / 1.2) + stripe(v / .75, .02, fw.y / .75), 0., 1.) * near;
    face = stone;
    float wideOpen = L < 2.4 ? 0. : 1.;
    vec2 size_ = vec2(M, 50.);
    if (type == 1.) {
      // Shop fronts: glass between piers, a door, and a fascia for the sign.
      float top = min(G - .95, 3.05);
      vec2 a = vec2(.22, .12), b = vec2(M - .22, top); vec2 q;
      vec3 h = hole(vec2(u, v), size_, a, b, .22, 0., Vt, Lt, fw, near, q);
      float o = h.x * wideOpen;
      vec4 in_ = room(q, vec2(M, top + .3), Vt, m1);
      // Shelves and goods make shops colourful inside.
      vec2 gp = vec2(q.x * 7., q.y * 2.6) + in_.a * vec2(5., 0.), g = floor(gp);
      vec3 goods = mix(in_.rgb, mix(vec3(hash12(g + id + 6.)), vec3(hash12(g + id), hash12(g + id + 4.), hash12(g + id + 8.)), .3) * .6, .85 * step(.45, hash12(id + 7.1)) * step(q.y, 1.9) * step(.35, hash12(vec2(floor(g.x * .25), 1.7) + id)) * near);
      goods *= mix(1., .45, step(.45, hash12(id + 7.1)) * step(q.y, 1.9) * step(.84, fract(gp.y)) * near);
      vec3 shop = gbody * .5 + goods * mix(.22, .07, in_.a);
      float door = abs(x - M * (.3 + .4 * m2));
      float bars = max(smoothstep(.05, .035, abs(door - .95)), step(door, .95) * smoothstep(.05, .035, abs(q.y - 2.25)));
      bars = max(bars, max(stripe(q.x / 1.9 + .3, .03, fw.x / 1.9) * step(.95, door), smoothstep(.06, .04, min(min(q.x - a.x, b.x - q.x), min(q.y - a.y, b.y - q.y)))));
      vec3 metal = m1 > .5 ? vec3(.06) : vec3(.4);
      shop = mix(shop, metal, bars * near);
      // A few units are shut behind roller shutters.
      float shut = step(.88, m2);
      shop = mix(shop, vec3(.42, .42, .4) * (.7 + .3 * stripe(v / .11, .6, fw.y / .11)), shut);
      shop = mix(shop, stone * .5, h.y);
      face = mix(stone, shop, o);
      float fascia = step(top + .04, v) * step(v, top + .84) * step(.12, x) * step(x, M - .12) * wideOpen;
      vec3 board = mix(vec3(.05), vec3(hash12(id + 1.), hash12(id + 2.), hash12(id + 4.)), .5) * .45;
      face = mix(face, board, fascia * .85);
      gm = o * (1. - h.y) * (1. - bars * near) * (1. - shut);
      f0 = .06; coat = vec3(1.);
      glint += gm * goods * vec3(.9, .95, 1.) * uNight * (.95 - .45 * in_.a) * (.55 + .8 * m2) * step(.06, m1);
      glint += gm * (goods * .12 + vec3(.05, .042, .03) * (1. - .6 * in_.a)) * uDay;
      glint += fascia * board * uNight * .8;
    } else if (type == 2.) {
      // Lobby: double-height glass between stone columns.
      vec2 a = vec2(.45, .08), b = vec2(M - .45, G - .7); vec2 q;
      vec3 h = hole(vec2(u, v), size_, a, b, .6, 0., Vt, Lt, fw, near, q);
      float o = h.x * wideOpen;
      vec4 in_ = room(q, vec2(M, G - .4), Vt, r.y);
      float bars = max(stripe((q.x - a.x) / 1.55, .035, fw.x / 1.55), smoothstep(.05, .035, abs(q.y - 2.6)));
      vec3 lobby = gbody * .7 + in_.rgb * mix(.24, .1, in_.a);
      lobby = mix(mix(lobby, vec3(.1), bars * near), stone * .6, h.y);
      face = mix(stone, lobby * mix(.7, 1., h.z), o);
      gm = o * (1. - h.y) * (1. - bars * near); f0 = .1;
      glint += gm * in_.rgb * vec3(1., .78, .5) * uNight * .6;
    } else if (type == 4.) {
      // Arcade: deep shade behind a row of arches.
      vec2 a = vec2(.55, 0.), b = vec2(M - .55, G - .35); vec2 q;
      vec3 h = hole(vec2(u, v), size_, a, b, 1.6, 0., Vt, Lt, fw, near, q);
      float w = min(.5 * M - .55, G - 1.6), point = look == 10. ? 1. : 0.;
      float o = arch(vec2(x, v), .5 * M, w, G - .55 - w * 1.05, point, max(px, .01)) * wideOpen;
      float back = arch(vec2(q.x, q.y), .5 * M, w, G - .55 - w * 1.05, point, .02);
      vec3 deep = mix(stone * .55, vec3(.05, .045, .04), step(abs(q.x - .5 * M), 1.) * step(q.y, 2.5));
      face = mix(mix(base * dust, stone, .4), mix(wall * .7, deep * mix(.45, .9, h.z), back), o);
      glint += o * back * vec3(1., .7, .4) * uNight * .2 * exp(-.45 * length(vec2(q.x - .5 * M, q.y - G + 1.)));
    } else if (type == 3.) {
      // Car park and service side: louvres, a ramp door, a steel door.
      float ramp = step(abs(x - .5 * M), 2.1) * step(v, 2.9) * step(abs(m - floor(count * r.x)), .5);
      vec3 slats = vec3(.3, .3, .29) * (.45 + .55 * stripe(v / .16, .6, fw.y / .16));
      face = mix(face, slats, step(1.1, v) * step(v, G - .8) * step(.35, x) * step(x, M - .35) * step(m1, .7));
      face = mix(face, mix(vec3(.03, .028, .026) * (1. + 2. * smoothstep(1.4, 0., v)), vec3(.4) * (.7 + .3 * stripe(v / .3, .8, fw.y / .3)), step(.4, m1)), ramp);
    } else if (wideOpen > .5) {
      // Plain side: high vents and now and then a door.
      float vent = step(2.5, v) * step(v, 3.2) * step(abs(x - .5 * M), .7);
      face = mix(face, vec3(.09), vent * (.5 + .5 * stripe(v / .12, .5, fw.y / .12)) * step(.3, m1));
      face = mix(face, vec3(.12, .11, .1), step(abs(x - .5 * M), .55) * step(v, 2.2) * step(.72, m2));
    }
    // A string course closes the base.
    float ledge = smoothstep(G - .22 - fw.y, G - .22 + fw.y, v);
    face = mix(face, mix(base, trim_, .3) * dust, ledge); gm *= 1. - ledge; glint *= 1. - ledge;
  } else `
  }if (look == 14. && v < 5.2 && n > .5) {
    // Roller doors and loading bays of warehouses, one in two or three bays.
    float door = step(.52, he), hh = min(4.6, H * .7), x = p.x - c * B - .5 * B;
    float o = door * step(abs(x), 2.1) * step(v, hh);
    vec3 shutter = mix(vec3(.5, .5, .48), trim_, step(3., scheme) * .8) * (.72 + .28 * stripe(v / .14, .6, fw.y / .14));
    shutter = mix(shutter, vec3(.03), step(.86, he) * step(v, hh * .75));
    face = mix(face, shutter * dust, o);
    face = mix(face, vec3(.12), door * max(step(abs(abs(x) - 2.15), .06) * step(v, hh), step(abs(x), 2.2) * step(abs(v - hh), .08)));
    float man = (1. - door) * step(abs(x - 1.), .5) * step(v, 2.15);
    face = mix(face, vec3(.16, .2, .24), man);
  }
${
  far
    ? ""
    : `if (home) {
${homeOpenings}
  } else if (look == 29.) {
${hallFace}
  }`
}
  gDim = mix(1., .34, smoothstep(4., 42., v) * GLOOM);
  if (uNight > 0.) {
    // Street lamps reach the lowest floors; the rest of a tower stays dark.
    glint += face * vec3(1., .6, .27) * uNight * uNight * (.22 * gFar * exp(-v * .13) + .008) * (1. - gm);
    // Some towers wear a lit crown or lines of light down their corners.
    float show = hash12(vec2(seed, 5.5)), hue = hash12(vec2(seed, 9.1));
    vec3 neon = hue < .45 ? vec3(1., .74, .42) : hue < .75 ? vec3(.8, .9, 1.) : hue < .9 ? vec3(.2, .38, 1.) : vec3(.55, .22, 1.);
    float tall = step(75., H) * step(8., L);
    float crown_ = tall * step(show, .16) * smoothstep(H - 7., H - 6.6, v);
    float line_ = tall * step(.16, show) * step(show, .23) * (1. - smoothstep(.16, .16 + fw.x, min(u, L - u)));
    glint += neon * uNight * uNight * (crown_ * (.35 + .4 * smoothstep(H - 7., H, v)) + line_ * 1.3);
  }
  // Streaks below ledges, splash marks at the base, sky light fading in canyons.
  face *= 1. - .25 * smoothstep(1.6, 0., v) * (.3 + .7 * g2.b);
  if (!home) face *= mix(.86, 1., smoothstep(0., 20., v));
  if (look != 3. && look != 5.) face *= 1. - .16 * smoothstep(.55, .95, g2.r) * smoothstep(H - 9., H, v);
  // Shops and lobbies of these towers are lit all evening.
  if (own) { face *= mix(1., mix(.6, .36, smoothstep(5., 45., v)), uNight - LATE); glint += gm * step(15.5, extra) * vec3(1., .8, .54) * (uNight * .55 + uDay * .02); H = tall_; }
  base = face;
}
if (gm > .01) {
  // The rollers that glass is made on leave faint waves in every pane.
  float along_ = dot(vWorldP.xz, vec2(N.z, -N.x)), fine_ = 1. - smoothstep(.04, .2, max(fw.x, fw.y));
  if (fine_ > 0.) Ng = normalize(Ng + (vec3(N.z, 0., -N.x) * .0016 * sin(along_ * 5.9) + vec3(0., .0028 * sin(vWorldP.y * 7.1 + 1.7 * sin(along_ * 2.3)), 0.)) * fine_);
  float fr = f0 + (1. - f0) * pow(1. + clamp(dot(V, Ng), -1., 0.), 5.);
  vec3 seen = cityMirror(reflect(V, Ng), vWorldP);
  glint += gm * fr * coat * mix(vec3(dot(seen, vec3(.3, .5, .2))), seen, .7);
}
// Pale walls, sand and paving light each other from all sides: near the ground
// shade is never as dark as the open sky alone would make it.
float among = isRoof ? 0. : style > 39.5 && style < 69.5 ? 1. : smoothstep(60., 20., H);
glint += base * vec3(.105, .125, .155) * uDay * among * (1. - gm) * (1. - .55 * max(dot(N, uSun), 0.));
gGlow += glint;
diffuseColor.rgb = base;
`;

const varyings = `
varying vec4 vWall; varying vec4 vColorB; varying vec4 vLook; varying vec4 vFit; varying vec3 vWorldP; varying vec3 vNormalW;`;
const fragmentHead = (far = false) =>
  `uniform float uFitRange;${varyings}${mirror}${parts(far)}`;

/** Trowelled plaster and concrete: uneven from afar, sandy from close by. */
const plaster = /* glsl */ `
float close_ = smoothstep(.024, .006, max(fw.x, fw.y)) * (1. - gm);
if (close_ > 0. && !isRoof && abs(N.y) < .5) {
  vec2 rough_ = (g4.ba - .5) * .16 + (g2.ba - .5) * .06;
  if (uMotion > 1.5) rough_ += (noise4(pw * 61.).rg - .5) * .34 * smoothstep(.008, .002, max(fw.x, fw.y));
  normal = normalize(normal + (viewMatrix * vec4(vec3(N.z, 0., -N.x) * rough_.x + vec3(0., rough_.y, 0.), 0.)).xyz * close_);
}`;

/** Within this many metres balconies and other details are real geometry. */
export const fitRange = { value: 200 };
/** The same for towers with a description of their own. */
export const towerRange = { value: 500 };

export function buildingMaterial(side: THREE.Side = THREE.FrontSide) {
  return patch(
    new THREE.MeshStandardMaterial({ envMapIntensity: 0.6, side }),
    `dubai-building-${side}`,
    {
      vertexHead: `attribute vec4 aWall; attribute vec4 aColor; attribute vec4 aLook; attribute vec4 aFit;${varyings}`,
      vertexMain: `vWall = aWall; vColorB = aColor; vLook = aLook; vFit = aFit;
vNormalW = mat3(modelMatrix) * objectNormal;
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: fragmentHead(),
      uniforms: { uFitRange: fitRange, uTowers: towerRange },
      color: facadeFragment(),
      normal: plaster,
    },
  );
}

const families = Array.from({ length: 16 }, (_, style) => {
  const look = lookOf(0, style);
  const { bay, storey } = gridOf(look, style, 128);
  return `vec3(${[look, bay, storey].map((v) => v.toFixed(2)).join(", ")})`;
});

/** Balcony rails: thin sheets of glass, or steel bars where the red channel is dark. */
export function railMaterial() {
  return patch(
    new THREE.MeshStandardMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      envMapIntensity: 0.4,
    }),
    "dubai-rail",
    {
      vertexHead: `attribute vec4 aWall; attribute vec4 aColor; varying vec3 vWorldP; varying vec3 vNormalW; varying vec3 vRail; varying vec4 vTint;`,
      vertexMain: `vRail = vec3(aWall.xy, aColor.r + aColor.a); vTint = aColor; vNormalW = mat3(modelMatrix) * objectNormal;
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: `varying vec3 vWorldP; varying vec3 vNormalW; varying vec3 vRail; varying vec4 vTint;${mirror}`,
      color: /* glsl */ `
vec3 V = normalize(vWorldP - cameraPosition), N = normalize(vNormalW);
if (dot(V, N) > 0.) N = -N;
float fr = .07 + .93 * pow(1. + clamp(dot(V, N), -1., 0.), 5.);
gRough = .4;
vec2 fw = fwidth(vRail.xy);
if (vRail.z > .5) {
  gGlow = fr * cityMirror(reflect(V, N), vWorldP);
  diffuseColor = vec4(.1, .15, .15, .3 + .6 * fr);
  if (vTint.a > .5) diffuseColor = vec4(pow(vTint.rgb, vec3(2.2)) * .55, .5 + .45 * fr);
} else {
  // Steel uprights; blending turns them into a grey veil further away.
  float bar = max(stripe(vRail.x / .13, .16, fw.x / .13), stripe(vRail.y - .06, .04, fw.y));
  diffuseColor = vec4(.06, .063, .066, bar);
}`,
    },
  );
}

/** Every building in the emirate as one box each, for the distant skyline. */
export function skylineMaterial() {
  return patch(
    new THREE.MeshStandardMaterial({ envMapIntensity: 0.6 }),
    "dubai-skyline",
    {
      vertexHead: `
attribute vec4 aBox;   // x, z, half width, half depth
attribute vec4 aLift;  // base, top, angle, ground
attribute vec4 aColor;
uniform float uWhole;
const vec3 FAR[16] = vec3[16](${families.join(", ")});${varyings}`,
      vertexNormal: `
float ca = cos(aLift.z), sa = sin(aLift.z);
objectNormal = vec3(normal.x * ca - normal.z * sa, normal.y, normal.x * sa + normal.z * ca);`,
      vertexMain: `
vec2 q = position.xz * aBox.zw;
float high = abs(aLift.y);
float y = aLift.w + mix(aLift.x - 1.5, high, position.y);
transformed = vec3(aBox.x + q.x * ca - q.y * sa, y, aBox.y + q.x * sa + q.y * ca);
float side = abs(normal.x) > .5 ? aBox.w * 2. : aBox.z * 2.;
float alongWall = abs(normal.x) > .5 ? q.y * -normal.x : q.x * normal.z;
vWall = vec4(normal.y > .5 ? q : vec2(alongWall + side * .5, y - aLift.w), high, floor(fract(aBox.x * .37 + aBox.y * .71) * 255.));
vColorB = aColor;
// Look, bay, storey and balcony rail typical for each material family.
int family = int(aColor.a * 255. + .5);
vec3 way = FAR[min(family, 15)];
float wide = side / max(floor(side / way.y + .5), 1.), tall = high / max(floor(high / way.z + .5), 1.);
vLook = vec4(way.x, 2. + 16., 0., 0.) / 255.;
vFit = vec4(side * 50. + 2., wide * 1000., min(tall * 1000., 65000.), 0.) / 65535.;
if (normal.y > .5) vColorB.a += 128. / 255.;
// Boxes of tiles that are shown in full only appear in reflections.
if (aLift.y < 0. && uWhole < .5) transformed *= 0.;
vNormalW = objectNormal;
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: fragmentHead(true),
      uniforms: { uFitRange: fitRange },
      color: facadeFragment(true),
    },
  );
}
