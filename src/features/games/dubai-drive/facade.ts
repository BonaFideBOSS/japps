// Building skins. Every wall is a single flat polygon; windows, balconies,
// mullions and their depth are ray-traced against the wall plane in the shader,
// so detail costs no geometry or textures and never shimmers in the distance.
import * as THREE from "three";
import { patch } from "./shaders";

/** What glass sees: the sky, a broken skyline and the ground. */
export const mirror = /* glsl */ `
vec3 cityMirror(vec3 R, vec3 P) {
  vec2 d = R.xz / max(length(R.xz), 1e-3);
  float a = atan(d.y, d.x) * 6.5 + dot(P.xz, vec2(-d.y, d.x)) * .011;
  float k = floor(a);
  float r = hash12(vec2(k, 7.));
  float h = .03 + .42 * r * r - P.y * .0011;
  vec3 tower = mix(vec3(.38, .33, .26), vec3(.1, .14, .17), hash12(vec2(k, 3.)));
  tower *= (.45 + .5 * hash12(vec2(k, 11.))) * uDay;
  // Looking down, glass shows the streets and roofs below.
  vec2 g = P.xz + R.xz * min(max(P.y, 0.) / max(-R.y, .05), 1500.);
  float block_ = mix(.5, noise4(g * .021).r * .6 + noise4(g * .07 + 5.).g * .4, smoothstep(420., 60., distance(g, P.xz)));
  vec3 floor_ = mix(vec3(.13, .13, .125), vec3(.36, .33, .28), smoothstep(.3, .7, block_)) * uDay;
  vec3 low = mix(tower, floor_, smoothstep(.0, -.12, R.y + P.y * .0004));
  return mix(low, skyColor(R), smoothstep(h - .03, h + .03, R.y));
}
`;

const holes = /* glsl */ `
// One opening per cell, cut "depth" metres into the wall.
//   x: opening coverage, y: visible side wall, z: sunlight reaching the back
vec3 hole(vec2 p, vec2 size, vec2 lo, vec2 hi, float depth, vec3 Vt, vec3 Lt, vec2 fw, float near, out vec2 q) {
  vec2 w = hi - lo;
  float open = stripe((p.x - lo.x) / size.x, w.x / size.x, fw.x / size.x)
             * stripe((p.y - lo.y) / size.y, w.y / size.y, fw.y / size.y);
  q = p - floor(p / size) * size;
  q += Vt.xy * depth / max(-Vt.z, .12) * near;
  vec2 aa = max(fw, vec2(.012));
  vec2 in_ = smoothstep(lo - aa, lo + aa, q) * (1. - smoothstep(hi - aa, hi + aa, q));
  float side = (1. - in_.x * in_.y) * near;
  vec2 cast_ = Lt.xy * depth / max(Lt.z, .08);
  vec2 s = q + cast_;
  vec2 sun = smoothstep(lo - .05, lo + .05, s) * (1. - smoothstep(hi - .05, hi + .05, s));
  vec2 mean = clamp(1. - abs(cast_) / w, 0., 1.);
  float lit = mix(mean.x * mean.y, sun.x * sun.y, near) * step(.0, Lt.z);
  return vec3(open, side, lit);
}
`;

const facadeFragment = /* glsl */ `
float style = floor(vColorB.a * 255. + .5);
bool isRoof = style > 127.;
if (isRoof) style -= 128.;
vec3 base = pow(vColorB.rgb, vec3(2.2));
float seed = floor(vWall.w + .5), H = floor(vWall.z * 10. + .5) / 10.;
vec2 fw = max(fwidth(vWall.xy) * .72, vec2(1e-4));
vec3 V = normalize(vWorldP - cameraPosition);
vec3 N = normalize(vNormalW) * (gl_FrontFacing ? 1. : -1.);
gRough = .9;
if (style > 39.) {
  // Concrete, walls and piers.
  vec4 n = noise4(vec2(vWorldP.x + vWorldP.z, vWorldP.y * 2.) * .9);
  base *= .74 + .3 * n.r + .16 * noise4(vWorldP.xz * 7. + vWorldP.y * 5.).g;
  if (style > 44.5) {
    // Glazed vault: panes between white ribs.
    vec2 p = vWall.xy;
    float rib = max(stripe(p.x / 6., .12, fw.x / 6.), stripe(p.y / 3.2, .1, fw.y / 3.2));
    float skin = step(.38, hash12(vec2(seed, floor(p.x / 24.))));
    base = mix(vec3(.05, .065, .07), vec3(.58, .57, .54), max(rib, skin * .85));
    vec3 V = normalize(vWorldP - cameraPosition);
    gGlow = (1. - max(rib, skin)) * (.1 + .9 * pow(1. - abs(dot(V, N)), 5.)) * skyColor(reflect(V, N) * vec3(1., sign(N.y), 1.));
    gGlow += (1. - max(rib, skin)) * vec3(1., .74, .46) * uNight * .5;
    gRough = .5;
  } else if (style > 41.5) {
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
  } else if (style > 40.5) {
    // Railings: slim uprights between two rails, a grey veil far away.
    float bars = stripe(vWall.x / .13, .17, fw.x / .13);
    float rails = max(stripe((vWall.y - .12) / 1.72, .03, fw.y / 1.72), step(1.93, vWall.y));
    float post = stripe(vWall.x / 2.4, .035, fw.x / 2.4);
    float mask = max(max(bars, rails), post);
    if (mask < mix(.35, .12 + .88 * fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711, .00584)))), smoothstep(.02, .05, fw.x))) discard;
    base = vec3(.075, .078, .08);
  }
} else if (isRoof) {
  vec2 p = vWall.xy;
  vec4 a = noise4(p * .11 + seed), b = noise4(p * 1.9 + seed * 3.), c = noise4(p * .7 + 9.);
  float kind = hash12(vec2(seed, 21.));
  // Dubai roofs: pale membrane, pavers or gravel, streaked by dust.
  vec3 tone = mix(base, mix(vec3(.5, .47, .42), vec3(.36, .35, .33), kind), .5);
  base = tone * (.66 + .34 * a.r + .22 * c.g + .1 * b.b);
  float seam = stripe(p.x / 2.4, .02, fw.x / 2.4) + stripe(p.y / 2.4, .02, fw.y / 2.4);
  base *= 1. - .3 * clamp(seam, 0., 1.) * step(.35, kind);
  base *= 1. - .3 * smoothstep(.62, .86, a.g * .7 + b.r * .3);
  if (style == 3. || style == 9.) {
    // Profiled metal sheet with rooflights.
    float rib = stripe(p.x / .9, .5, fw.x / .9);
    base = mix(vec3(.55, .54, .5), base, .5) * (.86 + .14 * rib) * (.85 + .25 * a.r);
    float light_ = stripe(p.y / 9., .1, fw.y / 9.) * stripe(p.x / 14., .72, fw.x / 14.);
    base = mix(base, vec3(.62, .68, .7), light_ * .7);
    gRough = .6;
  }
  if (style == 6.) { gRough = .65; base = pow(vColorB.rgb, vec3(2.2)) * (.8 + .25 * a.r); }
  if (style == 2. || style == 13. || style == 14.) base *= .72;
  if (style == 12.) { base = vec3(.62, .43, .13); gMetal = .7; gRough = .35; }
  if (style == 15.) { // retail deck: plant yards, walkways, white membrane
    float zone = hash12(floor(p / vec2(38., 26.)) + seed);
    base = mix(vec3(.62, .6, .55), vec3(.4, .38, .35), step(.62, zone)) * (.75 + .3 * a.r + .12 * c.g);
    float glassy = step(.86, zone);
    float bars = stripe(p.x / 3., .9, fw.x / 3.) * stripe(p.y / 3., .9, fw.y / 3.);
    vec2 z = abs(fract(p / vec2(38., 26.)) - .5);
    glassy *= step(z.x, .3) * step(z.y, .22);
    base = mix(base, vec3(.05, .07, .08), glassy * bars);
    gGlow += glassy * bars * skyColor(reflect(V, N)) * .2;
  }
} else {
  vec3 T = normalize(vec3(N.z, 0., -N.x) + vec3(1e-5, 0., 0.));
  vec3 Vt = vec3(dot(V, T), V.y, min(dot(V, N), -.02));
  vec3 Lt = vec3(dot(uSun, T), uSun.y, dot(uSun, N));
  float u = vWall.x + 400., v = vWall.y;
  vec2 p = vec2(u, v);
  float px = max(fw.x, fw.y);
  float near = 1. - smoothstep(.1, .55, px);
  float r1 = hash12(vec2(seed, 1.)), r2 = hash12(vec2(seed, 2.)), r3 = hash12(vec2(seed, 3.)), r4 = hash12(vec2(seed, 4.));

  // --- describe the facade ---------------------------------------------------
  vec2 size = vec2(3.6, 3.3);          // bay and storey
  vec2 lo = vec2(1., .9), hi = vec2(2.6, 2.5);
  float depth = .22, shine = .07, mull = 1.2;
  vec3 tint = vec3(.03, .04, .045);
  vec3 trim_ = base * .8;
  float loggia = 0.;                   // share of bays that are balconies
  float curtain = 1.;
  bool windows = true;
  if (style == 0.) {
    size = vec2(mix(3.4, 5., r1), 3.6); lo = vec2(size.x * .32, .85); hi = vec2(size.x * mix(.6, .78, r2), 2.65);
    trim_ = mix(base * .7, vec3(.08, .06, .045), step(.5, r3));
  } else if (style == 1.) {
    size = vec2(mix(3.2, 4.4, r1), 3.25); lo = vec2(.5, .55); hi = vec2(size.x - .5, 2.75);
    loggia = r2 < .45 ? .5 : (r2 < .7 ? 1. : 0.);
    if (loggia == 0.) { lo = vec2(size.x * .2, .8); hi = vec2(size.x * .8, 2.55); }
    tint = mix(vec3(.02, .035, .04), vec3(.035, .045, .05), r3); shine = .1;
    trim_ = mix(vec3(.07, .07, .07), vec3(.55, .54, .52), step(.45, r4));
  } else if (style == 2. || style == 13. || style == 14.) {
    windows = false;
  } else if (style == 3.) {
    size = vec2(8., max(H, 4.)); lo = vec2(2., size.y * .72); hi = vec2(6., size.y * .9); depth = .08; curtain = 0.;
  } else if (style == 4.) {
    size = vec2(4.2, 6.); lo = vec2(1.45, 1.2); hi = vec2(2.75, 4.8); depth = .45;
  } else if (style == 5.) {
    size = vec2(mix(5., 7.5, r1), 4.4); lo = vec2(.35, .5); hi = vec2(size.x - .35, 3.5); depth = .3; shine = .1; mull = 1.6; curtain = .4;
  } else if (style == 10.) {
    size = vec2(3.8, 3.7); lo = vec2(.5, .95); hi = vec2(3.3, 2.75); depth = .3; shine = .09;
  } else if (style == 15.) {
    // Shopping centre: stone panels, tall arcades at ground level.
    size = vec2(9., 9.); lo = vec2(2., .3); hi = vec2(7., 6.4); depth = .8; shine = .1; curtain = 0.; mull = 1.7;
    base = mix(base, vec3(.56, .46, .33), .6);
  } else if (style == 11.) {
    size = vec2(2., 2.); lo = vec2(.04); hi = vec2(1.96); depth = .02; tint = vec3(.4, .46, .42); curtain = 0.;
  } else { size = vec2(5.); lo = vec2(6.); hi = vec2(6.1); }

  // --- weathering --------------------------------------------------------------
  vec4 g1 = noise4(vec2(u * .16, v * .05) + seed), g2 = noise4(vec2(u * 1.9, v * .4) + seed);
  float dust = .8 + .2 * g1.r + .1 * g2.g;
  vec3 wall = base * dust;
  // Slab joints and panel seams.
  wall *= 1. - .16 * stripe(v / size.y, .035, fw.y / size.y) * step(.5, v);
  if (style == 3.) wall *= .82 + .22 * stripe(u / .45, .5, fw.x / .45);
  if (style == 8.) wall *= .5 + .9 * noise4(vWorldP.xz * .8 + vWorldP.y).r;
  if (style == 9.) { gRough = .42; gMetal = .35; wall *= .8 + .3 * stripe(v / 2.4, .94, fw.y / 2.4); }
  if (style == 12.) {
    float da = (fw.x + fw.y) / 2.6;
    float lace = stripe((u + v) / 2.6, .72, da) * stripe((u - v) / 2.6 + 90., .72, da);
    wall = mix(vec3(.2, .12, .03), vec3(.72, .5, .15), 1. - lace * .7); gMetal = .75; gRough = .3;
  }
  vec3 face = wall;
  float glassMask = 0.;
  vec3 glint = vec3(0.);

  if (windows) {
    float body = smoothstep(H + .1, H - .1, v + (H > 9. ? .9 : .5)) * step(0., v);
    vec2 cell = floor(p / size);
    float pick = hash12(vec2(cell.x, seed));
    float balcony = loggia > .75 ? 1. : loggia * 2. * step(.5, fract((cell.x + floor(r3 * 2.)) * .5)) ;
    balcony *= step(H, 400.) * step(9., H);
    vec2 q; vec3 h;
    vec3 back = wall;
    float under = 1.;
    vec2 pw = p; vec3 vt = Vt;
    vec2 wlo = lo, whi = hi;
    if (balcony > .5) {
      // A 1.5 m deep loggia between slabs, then the glazing at its back.
      vec2 blo = vec2(.12, .16), bhi = vec2(size.x - .12, size.y - .02);
      h = hole(p, size, blo, bhi, 1.4, Vt, Lt, fw, near, q);
      float open = h.x * body;
      vec3 inner = wall * mix(.34, .95, h.z);
      vec2 aa = max(fw, vec2(.015));
      vec2 door = smoothstep(vec2(.45, .2) - aa, vec2(.45, .2) + aa, q) * (1. - smoothstep(vec2(size.x - .5, 2.55) - aa, vec2(size.x - .5, 2.55) + aa, q));
      float d = mix(.62, door.x * door.y, near);
      vec3 pane = mix(tint * 1.4, vec3(.3, .27, .22), step(.62, hash12(cell + seed)) * .55 * curtain) * mix(.5, 1., h.z);
      inner = mix(inner, pane, d);
      inner = mix(inner, wall * .5, h.y);
      // Balustrade in the plane of the facade.
      float y = v - cell.y * size.y;
      float rail = (1. - smoothstep(1.12 - fw.y, 1.12 + fw.y, y)) * step(.0, y);
      float handrail = smoothstep(fw.y + .035, fw.y * .5, abs(y - 1.13));
      vec3 R = reflect(V, N);
      bool glassRail = r4 > .4;
      vec3 railing = glassRail ? inner * .72 + vec3(.02, .03, .03) : mix(inner, wall * .95, stripe(u / .14, .4, fw.x / .14));
      if (r4 < .16) railing = wall * .98;
      inner = mix(inner, railing, rail);
      inner = mix(inner, vec3(.45), handrail * .7 * near);
      face = mix(wall, inner, open);
      float fr = .05 + .95 * pow(1. + min(dot(V, N), 0.), 5.);
      if (glassRail && open * rail > .01) glint += open * rail * .8 * fr * cityMirror(R, vWorldP);
      glassMask = open * d * (1. - rail) * (1. - h.y) * .6;
      cell += 40.;
    } else {
      h = hole(p, size, lo, hi, depth, Vt, Lt, fw, near, q);
      glassMask = h.x * body * step(.03 + .1 * step(1., style), pick + step(4., style));
      if (style == 4.) glassMask *= step(length(vec2((q.x - 2.1) * 1.6, max(q.y - 3.7, 0.))), 1.06);
      float frame = 1. - smoothstep(.05, .05 + fw.x + .01, min(min(q.x - lo.x, hi.x - q.x), min(q.y - lo.y, hi.y - q.y)));
      float bars = stripe((q.x - lo.x) / mull + .02, .05, fw.x / mull);
      frame = max(frame, bars) * near * (1. - h.y);
      float blind = hash12(cell + seed * 1.7);
      float drop = lo.y + (hi.y - lo.y) * blind * .7;
      float cover = step(.42, hash12(cell * 1.3 + seed)) * smoothstep(-.02, .02, (hi.y + lo.y - q.y) * -1. + drop + (hi.y - lo.y) * .5) * curtain;
      cover = mix(.22 * curtain, cover, near);
      vec3 inside = mix(tint, vec3(.3, .275, .23), cover * .6) * mix(.55, 1., h.z);
      inside = mix(inside, trim_ * mix(.5, 1., h.z), frame);
      inside = mix(inside, wall * .62, h.y);
      face = mix(wall, inside, glassMask);
      // Sills catch dust and throw a thin shadow.
      float sill = stripe((v - lo.y + .1) / size.y, .1 / size.y, fw.y / size.y) * stripe((u - lo.x + .1) / size.x, (hi.x - lo.x + .2) / size.x, fw.x / size.x);
      face = mix(face, wall * 1.12, sill * body * .6 * step(style, 1.5));
      glassMask *= (1. - h.y) * (1. - frame) * (1. - cover * .3);
    }
    vec3 n2 = normalize(N + (T * (hash12(cell + 3.) - .5) + vec3(0., hash12(cell + 9.) - .5, 0.)) * .03 * near);
    vec3 R = reflect(V, n2);
    float fr = shine + (1. - shine) * pow(1. + min(dot(V, n2), 0.), 5.);
    if (glassMask > .01) glint += glassMask * fr * cityMirror(R, vWorldP);
    gRough = mix(gRough, .5, glassMask);
    // Lights come on after sunset, room by room.
    float on = step(.76, hash12(cell * 1.3 + seed * 3.7));
    vec3 lamp = mix(vec3(1., .62, .3), vec3(.86, .92, 1.), step(.82, hash12(cell * 1.7 + seed)));
    glint += lamp * glassMask * mix(.13, on, near * .7 + .3) * uNight * (.2 + .9 * hash12(cell + 5.));
  } else if (style == 2.) {
    // Curtain wall: glass panes, spandrels at each slab, fins or bands.
    float storey = mix(3.6, 4.1, r1), pane = mix(1.35, 1.8, r2);
    vec2 s = vec2(pane, storey);
    vec2 cell = floor(p / s);
    float type = r3;
    float spandrel = type < .3 ? .32 : (type < .75 ? .22 : .1);
    float solid = stripe(v / storey, spandrel, fw.y / storey);
    float mv = stripe(u / pane, .06, fw.x / pane);
    float mh = stripe(v / storey, .03, fw.y / storey);
    // Projecting fins shade and hide the glass beside them.
    float fin = 0., shade = 1.;
    if (type > .55) {
      float every = type > .8 ? pane : pane * 3.;
      float deep = .45;
      float f0 = fract(u / every) * every;
      float slide = abs(Vt.x) / -Vt.z * deep, cast_ = Lt.z > 0. ? abs(Lt.x) / max(Lt.z, .1) * deep : 0.;
      float a = Vt.x > 0. ? every - f0 : f0;
      float b = Lt.x > 0. ? every - f0 : f0;
      fin = mix(clamp((slide + .12) / every, 0., 1.), 1. - smoothstep(slide + .1, slide + .14, a), near);
      shade = 1. - .5 * mix(clamp(cast_ / every, 0., 1.), 1. - smoothstep(cast_, cast_ + .08, b), near);
    }
    vec3 metal = mix(vec3(.5, .5, .49), vec3(.12, .12, .125), step(.45, r4));
    float plant = stripe(v / (storey * 14.) + r2, .05, fw.y / (storey * 14.)) * step(60., H);
    float bright = .55 + .9 * hash12(cell + seed);
    vec3 glassy = base * (.16 + .1 * mix(1., bright, near)) * shade;
    float cover = mix(.12, step(.86, hash12(cell * 1.9 + seed)), near);
    glassy = mix(glassy, vec3(.2, .185, .16) * shade, cover * .5);
    vec3 slab = mix(base * .5, metal, .35) * shade;
    face = mix(glassy, slab, solid * (type < .75 ? .85 : .6));
    face = mix(face, metal * .55 * shade, clamp(mv + mh, 0., 1.) * mix(.55, 1., near));
    face = mix(face, metal * .3 * (.6 + .6 * stripe(v / .5, .5, fw.y / .5)), plant);
    face = mix(face, metal * .9, fin);
    float lobby = step(v, 6.) * step(18., H);
    // Crowns: louvred, plain, or glass carried up past the roof.
    float crown_ = hash12(vec2(seed, 9.));
    float cap_ = smoothstep(H + .2, H + .4, v) * step(30., H) * step(.4, crown_);
    vec3 cap3 = crown_ > .7 ? metal * .5 * (.5 + stripe(u / .6, .5, fw.x / .6)) : mix(metal, base, .5) * .75;
    face = mix(face, cap3, cap_);
    glassMask = (1. - fin) * (1. - plant) * (1. - cap_) * (1. - .75 * clamp(mv + mh, 0., 1.)) * (1. - .7 * solid);
    vec3 n2 = normalize(N + (T * (hash12(cell + 3.) - .5) + vec3(0., hash12(cell + 9.) - .5, 0.)) * .011 * near
      + T * (noise4(p * .05).r - .5) * .03);
    vec3 R = reflect(V, n2);
    float f0 = mix(.2, .34, r4);
    float fr = f0 + (1. - f0) * pow(1. + min(dot(V, n2), 0.), 5.);
    // Coated glass colours what it reflects.
    vec3 coat = mix(vec3(1.), base / max(max(base.r, base.g), max(base.b, .02)), .45);
    glint += glassMask * fr * coat * cityMirror(R, vWorldP);
    glint += glassMask * uSunColor * pow(max(dot(R, uSun), 0.), 900.) * 14. * (1. - uNight);
    gRough = mix(.5, .3, glassMask);
    // Whole office floors go dark; a few stay lit.
    float busy = step(.55, hash12(vec2(cell.y, seed * 1.7)));
    float on = step(mix(.93, .5, busy), hash12(cell * vec2(.37, 1.3) + seed * 3.7));
    vec3 lamp = mix(vec3(1., .7, .42), vec3(.82, .9, 1.), step(.55, hash12(cell * 1.7 + seed)));
    glint += lamp * glassMask * (1. - solid) * mix(.13, on, near * .7 + .3) * uNight * (.15 + .7 * hash12(cell + 5.));
    glint += lobby * glassMask * vec3(1., .74, .46) * uNight * .8;
  } else if (style == 13.) {
    // Burj Khalifa: silver reflective glazing, polished steel fins and the
    // louvred mechanical floors that ring the tower.
    float pane = 1.4, storey = 3.7;
    vec2 cell = floor(p / vec2(pane, storey));
    float f0 = fract(u / pane) * pane;
    float slide = abs(Vt.x) / -Vt.z * .28;
    float fin = mix(clamp((slide + .16) / pane, 0., .85), 1. - smoothstep(slide + .14, slide + .18, Vt.x > 0. ? pane - f0 : f0), near);
    float solid = stripe(v / storey, .2, fw.y / storey);
    float tier = stripe(u / 11.2, .09, fw.x / 11.2);
    float w = vWorldP.y;
    float band = 0.;
    band = max(band, 1. - smoothstep(5.5, 6.2, abs(w - 78.)));
    band = max(band, 1. - smoothstep(6.5, 7.2, abs(w - 160.)));
    band = max(band, 1. - smoothstep(6.5, 7.2, abs(w - 278.)));
    band = max(band, 1. - smoothstep(6.5, 7.2, abs(w - 402.)));
    band = max(band, 1. - smoothstep(6.5, 7.2, abs(w - 504.)));
    band = max(band, 1. - smoothstep(5.5, 6.2, abs(w - 590.)));
    float crown = smoothstep(624., 640., w);
    vec3 steel_ = vec3(.36, .385, .41);
    face = mix(vec3(.028, .038, .046), vec3(.1, .11, .118), solid);
    fin = max(fin, tier);
    face = mix(face, steel_ * .85, fin * .8);
    vec3 louvre = vec3(.17, .145, .115) * (.5 + .7 * stripe(v / .55, .55, fw.y / .55));
    face = mix(face, louvre, band * (1. - fin * .4));
    face = mix(face, steel_ * (.6 + .4 * stripe(v / 3.7, .8, fw.y / 3.7)), crown);
    glassMask = (1. - fin * .6) * (1. - band * .9) * (1. - solid * .45) * (1. - crown * .5);
    vec3 n2 = normalize(N + (T * (hash12(cell + 3.) - .5) + vec3(0., hash12(cell + 9.) - .5, 0.)) * .02 * near);
    vec3 R = reflect(V, n2);
    float fr = .24 + .76 * pow(1. + min(dot(V, n2), 0.), 5.);
    glint += glassMask * fr * vec3(.9, .97, 1.) * cityMirror(R, vWorldP);
    glint += (glassMask + fin) * uSunColor * pow(max(dot(R, uSun), 0.), 260.) * 5. * (1. - uNight);
    gRough = .38; gMetal = fin * .5;
    float on = step(.8, hash12(cell * vec2(.37, 1.3) + seed * 3.7));
    glint += vec3(1., .78, .5) * glassMask * (1. - solid) * mix(.16, on, near) * uNight * .5;
    glint += vec3(.8, .88, 1.) * band * uNight * .07;
  } else {
    // Style 14: glazed pavilions behind stacked silver louvres.
    float storey = 4.4;
    float y = fract(v / storey) * storey;
    vec2 cell = floor(p / vec2(1.5, storey));
    float blade = stripe(v / .55, .42, fw.y / .55);
    float edge = stripe(v / storey, .12, fw.y / storey);
    vec3 silver = vec3(.55, .55, .54);
    float post = stripe(u / 4.5, .035, fw.x / 4.5);
    face = mix(vec3(.05, .06, .065), silver * (.45 + .45 * noise4(p * .4).r), clamp(blade * .75 + edge + post, 0., 1.));
    glassMask = (1. - clamp(blade * .7 + edge + post, 0., 1.));
    vec3 R = reflect(V, N);
    float fr = .16 + .84 * pow(1. + min(dot(V, N), 0.), 5.);
    glint += glassMask * fr * cityMirror(R, vWorldP);
    gRough = .4; gMetal = .3 * blade;
    glint += vec3(1., .75, .48) * glassMask * uNight * .55;
  }
  // Shop fronts along the pavement.
  if ((style == 1. || style == 2.) && H > 16. && v < 5. && v > 0.) {
    vec2 q; vec3 h = hole(p, vec2(6.4, 5.), vec2(.3, .15), vec2(6.1, 4.), .5, Vt, Lt, fw, near, q);
    vec2 cell = floor(p / vec2(6.4, 5.));
    float bars = stripe(q.x / 1.45, .04, fw.x / 1.45) + step(3.1, q.y) * step(q.y, 3.2);
    vec3 shop = mix(vec3(.03, .034, .036), vec3(.24, .2, .15), .5 * noise4(q * 9. + cell * 31.).r);
    shop = mix(shop, vec3(.1), clamp(bars, 0., 1.) * near);
    vec3 sign_ = mix(wall * .8, vec3(hash12(cell + 1.), hash12(cell + 2.), hash12(cell + 4.)) * .4, .45);
    vec3 front = mix(shop, sign_, step(3.35, q.y) * near);
    front = mix(front, wall * .5, h.y);
    face = mix(style == 2. ? vec3(.3, .29, .27) * dust : wall, front, h.x);
    float gm = h.x * (1. - h.y) * (1. - step(3.3, q.y));
    float fr = .08 + .92 * pow(1. + min(dot(V, N), 0.), 5.);
    glint = gm * fr * cityMirror(reflect(V, N), vWorldP) + gm * vec3(1., .74, .46) * uNight * .7;
  }
  // Streaks below ledges, splash marks at the base, sky light fading in canyons.
  face *= 1. - .28 * smoothstep(2.2, 0., v) * (.4 + .6 * g2.b);
  face *= mix(.84, 1., smoothstep(0., 20., v));
  face *= 1. - .14 * smoothstep(.55, .95, g2.r) * smoothstep(H - 9., H, v);
  base = face;
  gGlow += glint;
}
diffuseColor.rgb = base;
`;

const varyings = `
varying vec4 vWall; varying vec4 vColorB; varying vec3 vWorldP; varying vec3 vNormalW;`;

export function buildingMaterial(side: THREE.Side = THREE.FrontSide) {
  return patch(
    new THREE.MeshStandardMaterial({ envMapIntensity: 0.6, side }),
    `dubai-building-${side}`,
    {
      vertexHead: `attribute vec4 aWall; attribute vec4 aColor;${varyings}`,
      vertexMain: `vWall = aWall; vColorB = aColor;
vNormalW = mat3(modelMatrix) * objectNormal;
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: `${varyings}${mirror}${holes}`,
      color: facadeFragment,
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
attribute vec4 aColor;${varyings}`,
      vertexNormal: `
float ca = cos(aLift.z), sa = sin(aLift.z);
objectNormal = vec3(normal.x * ca - normal.z * sa, normal.y, normal.x * sa + normal.z * ca);`,
      vertexMain: `
vec2 q = position.xz * aBox.zw;
float y = aLift.w + mix(aLift.x - 1.5, aLift.y, position.y);
transformed = vec3(aBox.x + q.x * ca - q.y * sa, y, aBox.y + q.x * sa + q.y * ca);
float alongWall = abs(normal.x) > .5 ? q.y * -normal.x : q.x * normal.z;
vWall = vec4(normal.y > .5 ? q : vec2(alongWall + 40., y - aLift.w), aLift.y, floor(fract(aBox.x * .37 + aBox.y * .71) * 255.));
vColorB = aColor;
if (normal.y > .5) vColorB.a += 128. / 255.;
vNormalW = objectNormal;
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
      fragmentHead: `${varyings}${mirror}${holes}`,
      color: facadeFragment,
    },
  );
}
