// Concrete, paving, metal, signs and road paint: everything built by solid.ts.
import * as THREE from "three";
import { asphalt } from "./road-material";
import { patch } from "./shaders";
import { drawAtlas } from "./street";

const paving = /* glsl */ `
/** Distance to the nearest joint, and the number of the block. */
vec3 herringbone(vec2 p) {
  // Blocks of 20 x 10 cm in a running bond, turned by 45 degrees.
  p = vec2(p.x + p.y, p.y - p.x) * .7071;
  float row = floor(p.y / .1);
  float x = p.x / .2 + .5 * mod(row, 2.);
  vec2 e = vec2(min(fract(x), 1. - fract(x)) * .2, min(fract(p.y / .1), 1. - fract(p.y / .1)) * .1);
  return vec3(min(e.x, e.y), floor(x), row);
}
/** True herringbone of 20 x 10 cm blocks: joint distance and block number. */
vec3 zigzag(vec2 p) {
  p /= .1;
  vec2 i = floor(p), f = p - i, size = vec2(2., 1.);
  float m = mod(i.x - i.y, 4.);
  if (m < 1.5) { f.x += m; i.x -= m; }
  else { m = 3. - m; f.y += m; i.y -= m; size = size.yx; }
  vec2 e = min(f, size - f) * .1;
  return vec3(min(e.x, e.y), i);
}
vec3 bond(vec2 p, vec2 size) {
  float row = floor(p.y / size.y);
  float x = p.x / size.x + .5 * mod(row, 2.);
  vec2 e = vec2(min(fract(x), 1. - fract(x)) * size.x, min(fract(p.y / size.y), 1. - fract(p.y / size.y)) * size.y);
  return vec3(min(e.x, e.y), floor(x), row);
}
`;

export function streetMaterial() {
  const canvas = document.createElement("canvas");
  drawAtlas(canvas, window.matchMedia("(pointer: coarse)").matches ? 128 : 256);
  const atlas = new THREE.CanvasTexture(canvas);
  atlas.flipY = false;
  atlas.colorSpace = THREE.NoColorSpace;
  atlas.anisotropy = 8;
  const material = patch(
    new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      alphaToCoverage: true,
    }),
    "dubai-street",
    {
      uniforms: { uAtlas: { value: atlas } },
      // Paint lies on asphalt, whatever the order of its road: pictures, bay lines, hatching and yellow boxes.
      nearer:
        "1.8e-6 * float(abs(vMat.a - 21.) < .5 || abs(vMat.a - 26.) < .5 || abs(vMat.a - 50.5) < .8)",
      vertexHead: `
attribute vec4 aMat; attribute vec2 aUv;
varying vec4 vMat; varying vec2 vPlace; varying vec3 vSpot, vEye;`,
      vertexMain: `vMat = vec4(aMat.rgb, floor(aMat.a * 255. + .5)); vPlace = aUv; vSpot = position; vEye = cameraPosition - modelMatrix[3].xyz;`,
      fragmentHead: `varying vec4 vMat; varying vec2 vPlace; varying vec3 vSpot, vEye;
uniform sampler2D uAtlas;
vec2 grainN = vec2(0.); float bump = 0.;
${asphalt}${paving}
/** Whether this lamp of a signal is lit now, see cycle in street.ts. */
float signalOn(float code) {
  float start = floor(code / 16.), side = floor(mod(code, 16.) / 8.), lens = mod(code, 8.);
  float s = fract(uTime / 52. + start / 16. + side * .5) * 52., flash = step(.5, fract(s));
  // Green for 19 seconds, flashing for the last three as in all of the Emirates.
  if (lens < .5) return s < 16. ? 1. : s < 19. ? flash : 0.;
  if (lens < 1.5) return step(19., s) * step(s, 22.);
  if (lens < 2.5) return step(22., s);
  float walk = s < 25. ? 0. : s < 38. ? 1. : s < 44. ? flash : 0.;
  return lens < 3.5 ? step(s, 25.) + step(44., s) : walk;
}
float joint(float d, float half_, float w) { return clamp((half_ - d) / max(w, 1e-4) + .5, 0., 1.) * min(1., half_ * 2. / max(w, 1e-4)); }`,
      color: /* glsl */ `
float code = floor(vMat.a + .5);
vec3 c = vMat.rgb * vMat.rgb; // close enough to linear
vec2 q = vPlace, lp = vSpot.xz;
vec2 dq = max(fwidth(q), vec2(1e-5));
float px = max(length(dFdx(vSpot)), length(dFdy(vSpot)));
float alpha = 1.;
gRough = .85;
vec4 broad = noise4(lp * .11 + vSpot.y * .13), mid = noise4(lp * 1.3 + vSpot.yy * vec2(1.1, .7));
float fineOn = smoothstep(.02, .004, px);
vec4 fine = noise4(lp * 60. + vSpot.yy * 47.);
if (code > 29.5 && code < 30.5) {
  // District paving; colours as judged from street frames in daylight.
  float kind = floor(vMat.r * 255. + .5);
  float show = smoothstep(.035, .01, px), lines_ = smoothstep(.03, .008, px), gap = .004;
  vec2 d45 = vec2(q.x + q.y, q.y - q.x) * .7071;
  vec3 h = kind < 1.5 ? zigzag(d45) : kind < 3.5 ? zigzag(q) : kind < 4.5 ? bond(q, vec2(.2, .1))
    : kind < 5.5 ? bond(q, vec2(.18)) : kind < 6.5 ? bond(q, vec2(.9, .45)) : bond(q, vec2(.2, .1));
  float tone = mix(.5, hash12(h.yz + 17.), show), odd = hash12(h.yz + 71.);
  float worn = smoothstep(.4, .75, broad.r * .6 + mid.b * .4);
  gRough = .78;
  if (kind < 1.5) { // Naif and Deira: grey-mauve brown, polished by feet
    c = mix(vec3(.305, .213, .198), vec3(.368, .288, .274), worn * .7 + .3 * odd * show);
    gRough = .58;
  } else if (kind < 2.5) { // Bur Dubai: red-brown with repairs in grey
    vec2 cell = floor(q / vec2(3.4, 1.8));
    float fix_ = step(.86, hash12(cell + 5.)) + step(.9, odd) * show;
    c = mix(mix(vec3(.225, .115, .1), vec3(.3, .18, .158), worn), vec3(.27, .25, .225), clamp(fix_, 0., 1.));
    gRough = .66;
  } else if (kind < 3.5) { // Sheikh Zayed Road service roads
    c = mix(vec3(.262, .193, .194), vec3(.3, .275, .252), worn);
  } else if (kind < 4.5) { // Karama and Satwa: worn grey, with whole stretches in dull brick
    float band = step(.62, hash12(floor(q / vec2(19., 11.)) + 3.));
    c = mix(mix(vec3(.3, .275, .24), vec3(.37, .345, .31), worn), vec3(.315, .165, .135) * (.85 + .3 * worn), band);
    gRough = .64;
  } else if (kind < 5.5) { // The Walk: stone setts with near-black bands
    float band = max(stripe(q.x / 6.4, .15, dq.x / 6.4), 0.);
    c = mix(vec3(.3, .282, .246), vec3(.36, .34, .3), odd * show);
    c = mix(c, vec3(.064, .067, .073), band);
    gap = .009; gRough = .72;
  } else if (kind < 6.5) { // Downtown: beige-pink stone slabs, dark bands
    float band = stripe(q.x / 5.4, .074, dq.x / 5.4);
    c = mix(vec3(.37, .315, .28), vec3(.43, .37, .328), odd * show);
    c = mix(c, vec3(.105, .105, .108), band);
    gap = .0035; gRough = .55;
  } else if (kind > 7.5) { // Barsha Heights: dusty red-mauve
    c = mix(vec3(.245, .14, .15), vec3(.32, .215, .222), worn);
  } else c = mix(vec3(.235, .23, .23), vec3(.29, .286, .28), worn); // the band behind the kerb
  if (kind < 7.5 && vMat.g > .5) c *= vMat.b * 2.;
  c *= .84 + .32 * tone;
  c *= 1. - .55 * joint(h.x, gap, px) * lines_;
  c *= 1. - .1 * (1. - show);
  c *= .84 + .26 * broad.g;
  // Trodden gum, oil and blown sand.
  c *= 1. - .22 * smoothstep(.68, .86, mid.g * .6 + broad.a * .4);
  c = mix(c, vec3(.4, .33, .24), .16 * smoothstep(.55, .9, broad.b * .6 + mid.a * .4));
  c *= 1. + (fine.g - .5) * .2 * fineOn;
} else if (code > 56.5 && code < 58.5) {
  // Lamp poles catch a little of their own light: below the head and at the foot.
  gRough = .42; gMetal = .55; c *= .9 + .16 * mid.r;
  vec3 tone = code < 57.5 ? vec3(1., .95, .88) : vec3(1., .6, .24);
  gGlow = tone * (.12 + c) * uNight * (.62 * exp(-max(q.x, 0.) * .5) + .3 * exp(-max(q.y, 0.) * .32) + .035);
} else if (code > 49.5 && code < 56.5) {
  // --- main roads after pictures, see verges.ts ---
  if (code < 50.5) {
    // Hatching where roads part: broad white chevrons that point to the tip, between two yellow lines.
    float w = vMat.r * 10.2, e = w - abs(q.x), wx = dq.x;
    float bars = stripe((q.y - abs(q.x) * .9) / 3., .42, (dq.y + dq.x) / 3.) * step(.42, e);
    float edge_ = joint(abs(e - .1), .1, wx);
    float bare = noise4(lp * 3.1).g * .5 + noise4(lp * 23.).r * .5;
    c = mix(vec3(.6, .595, .57), vec3(.66, .43, .055), step(.001, edge_)) * (.86 + .2 * mid.b);
    alpha = max(bars, edge_) * (.94 - .5 * smoothstep(.62, .82, bare));
  } else if (code < 51.5) {
    // Yellow boxes: a frame filled with crossed lines.
    vec2 half_ = vec2(vMat.r * 31.875, vMat.g * 31.875), e = half_ - abs(q);
    float w = max(dq.x, dq.y), d = min(e.x, e.y);
    vec2 k = vec2(q.x + q.y, q.x - q.y) * .7071;
    float net_ = max(joint(abs(fract(k.x / 2. + .5) - .5) * 2., .07, w), joint(abs(fract(k.y / 2. + .5) - .5) * 2., .07, w));
    float bare = noise4(lp * 3.1).g * .5 + noise4(lp * 23.).r * .5;
    c = vec3(.66, .43, .055) * (.86 + .2 * mid.b);
    alpha = max(net_ * step(.1, d), joint(abs(d - .1), .1, w)) * (.9 - .6 * smoothstep(.55, .8, bare));
  } else if (code < 52.5) {
    // Ground beside the lanes. Gravel and sand lie loose, lawn and beds are watered.
    float kind = floor(vMat.r * 255. + .5), close_ = smoothstep(.05, .01, px), mids = smoothstep(.2, .04, px);
    vec4 grit = noise4(lp * 31.), pebble = noise4(lp * 74.);
    gRough = .95;
    if (kind < 1.5 || kind > 5.5 && kind < 6.5) {
      float sand_ = step(.5, kind) * step(kind, 1.5);
      c = mix(vec3(.31, .272, .222), vec3(.44, .345, .225), sand_) * (.8 + .26 * broad.r + .14 * mid.g);
      c *= 1. + (grit.r - .5) * mix(.62, .2, sand_) * mids + (pebble.g - .5) * mix(.7, .16, sand_) * close_;
      // Pale chippings and dark ones, then blown sand over all.
      c = mix(c, vec3(.47, .44, .4), smoothstep(.7, .82, grit.b) * close_ * .5 * (1. - sand_));
      c = mix(c, vec3(.42, .325, .21), .5 * smoothstep(.5, .8, broad.b * .6 + mid.a * .4));
      // Tufts that nobody planted.
      float weed = smoothstep(.79, .86, noise4(lp * .7).b * .7 + grit.g * .3) * mids;
      c = mix(c, vec3(.13, .15, .06), weed * .7);
      grainN = (pebble.gb - .5) * close_ * .9 * (1. - sand_ * .6);
    } else if (kind < 2.5) {
      c = asphalt(lp, px, grainN) * 1.35;
    } else if (kind < 3.5) {
      vec3 h = bond(q, vec2(.2, .1));
      c = mix(vec3(.3, .285, .26), vec3(.37, .35, .32), hash12(h.yz + 5.)) * (.86 + .22 * broad.g);
      c *= 1. - .5 * joint(h.x, .004, px) * smoothstep(.03, .008, px);
    } else {
      // Lawn, mown and patchy; beds in rows of flowers.
      float bed = step(7.5, kind), wild = step(4.5, kind) * step(kind, 5.5);
      c = mix(vec3(.075, .125, .03), vec3(.15, .2, .055), .5 * broad.g + .5 * mid.b) * (.82 + .36 * mix(.5, grit.r, mids));
      c = mix(c, vec3(.26, .22, .11), .5 * smoothstep(.62, .8, broad.r * .6 + mid.g * .4) * (1. - bed));
      // Shrubs grow in clumps with dark gaps.
      c = mix(c, mix(vec3(.05, .085, .025), vec3(.12, .16, .05), grit.g) * (.55 + .8 * smoothstep(.3, .7, noise4(lp * 5.2).r)), wild * smoothstep(.36, .5, broad.r * .5 + mid.r * .5));
      float bloom = smoothstep(.45, .6, pebble.r) * bed;
      vec3 tone = mix(vec3(.62, .05, .2), vec3(.72, .5, .62), step(.5, noise4(lp * .09).b));
      c = mix(c, tone * (.7 + .5 * grit.b), mix(.3 * bed, bloom * .85, close_));
      grainN = (grit.gb - .5) * mids * .8;
    }
    c *= 1. + (fine.g - .5) * .16 * fineOn;
  } else if (code < 53.5) {
    // Parapet with crowns in relief, one every 1.6 m between raised rims.
    vec2 k = vec2(fract(q.x / 1.6) - .5, 0.) * 1.6; k.y = q.y - .5;
    float body = step(abs(k.x), .3) * step(-.2, k.y) * step(k.y, .02 + .2 * abs(sin(k.x * 10.5 + 1.57)));
    float ball = max(max(step(length(k - vec2(0., .3)), .055), step(length(k - vec2(.29, .27)), .05)), step(length(k + vec2(.29, -.27)), .05));
    float rel = max(body - step(abs(k.y + .1), .025), ball) * smoothstep(.12, .03, max(dq.x, dq.y));
    c *= (.84 + .24 * mid.r) * (1. + .16 * rel) * (1. - .34 * step(.5, rel) * joint(abs(abs(k.x) - .3), .02, dq.x));
    c *= 1. - .4 * joint(abs(q.y - .13), .012, dq.y) - .4 * joint(abs(q.y - .98), .012, dq.y);
    c *= 1. - .28 * smoothstep(.35, .0, q.y) * broad.g;
  } else if (code < 54.5) {
    // Cream steel fence of Jumeirah Street: bars in waves between straight posts.
    float wave = sin(q.x * 2.1) * .055, veil = smoothstep(.03, .1, dq.y);
    float bar = stripe((q.y - wave - .1) / .22, .2, dq.y / .22) * step(.12, q.y) * step(q.y, 1.16 + wave);
    alpha = max(mix(bar, .24, veil), joint(abs(fract(q.x / 2.4) - .5) * 2.4, .045, dq.x));
    gRough = .5;
  } else if (code < 55.5) {
    // Advertising: plain fields of colour, lit from inside at night.
    float seed_ = floor(vMat.r * 255. + .5), pick_ = hash12(vec2(seed_, 3.)), hue = hash12(vec2(seed_, 11.));
    vec3 a = .5 + .5 * cos(6.283 * (hue + vec3(0., .33, .67))), b = .5 + .5 * cos(6.283 * (hue + .45 + .2 * pick_ + vec3(0., .33, .67)));
    float split = smoothstep(.0, .01, q.y - .34 - .3 * pick_ + (q.x - .5) * (hue - .5) * 1.2);
    c = mix(mix(a, vec3(.9), .25), b * .5, split);
    c = mix(c, vec3(.92), step(length((q - vec2(.5, .34 + .2 * pick_)) * vec2(1., 1.9)), .3) * .9);
    float words = step(.2, q.x) * step(q.x, .8 - .3 * hash12(vec2(floor(q.y * 22.), pick_))) * step(.78, q.y) * step(q.y, .93) * step(.4, fract(q.y * 22.));
    c = mix(c, vec3(.92), words) * .62; gRough = .35;
    gGlow = c * uNight * 1.5;
  } else {
    // Kerbs of markets and petrol stations.
    float e = min(fract(q.x), 1. - fract(q.x));
    c = mix(vec3(.022), vec3(.62, .42, .05), stripe(q.x * .5, .5, dq.x * .5)) * (.82 + .3 * mid.r) * (1. - .65 * joint(e, .006, dq.x));
  }
} else if (code > 34.5 && code < 37.5) {
  // Blocks of a community in the colour of its card.
  float show = smoothstep(.035, .01, px), lines_ = smoothstep(.03, .008, px);
  vec3 h = code < 35.5 ? zigzag(q) : code < 36.5 ? bond(q, vec2(.2, .1)) : bond(q, vec2(.6, .4));
  float tone = mix(.5, hash12(h.yz + 17.), show), worn = smoothstep(.4, .75, broad.r * .6 + mid.b * .4);
  // Dust takes the strength out of fired colours.
  c = mix(vec3(dot(c, vec3(.3, .6, .1))), c, .68) * vec3(.74, .73, .71) * mix(vec3(1.), vec3(.9, .96, 1.), worn * .6) * (.86 + .28 * tone);
  c *= 1. - .5 * joint(h.x, .004, px) * lines_;
  c *= (1. - .08 * (1. - show)) * (.86 + .24 * broad.g);
  c *= 1. - .18 * smoothstep(.68, .86, mid.g * .6 + broad.a * .4);
  c = mix(c, vec3(.4, .33, .24), .12 * smoothstep(.55, .9, broad.b * .6 + mid.a * .4));
  c *= 1. + (fine.g - .5) * .2 * fineOn;
  gRough = .78;
} else if (code > 30.5 && code < 31.5) {
  // Brushed steel sheets, seam by seam.
  float e = min(fract(q.x), 1. - fract(q.x));
  float brush = noise4(vec2(q.x * 1.3, q.y * 46.)).r;
  c *= (.9 + .1 * hash12(vec2(floor(q.x), 3.))) * (.9 + .2 * mix(.5, brush, smoothstep(.03, .008, px)));
  c *= 1. - .45 * joint(e, .008, dq.x);
  gRough = .34; gMetal = .5;
} else if (code > 33.5 && code < 34.5) {
  // Upright bars between square posts; the top rail bows over every panel.
  float s = fract(q.x / 2.75 - .5) * 2.75, w = max(dq.x, dq.y);
  float rise = 1.62 + .3 * sin(s / 2.75 * 3.1416);
  float bar = mix(stripe(q.x / .115, .16, dq.x / .115), .2, smoothstep(.25, .6, dq.x / .115)) * step(.12, q.y) * step(q.y, rise);
  float rails = max(joint(abs(q.y - .16), .022, dq.y), max(joint(abs(q.y - rise), .024, dq.y), joint(abs(q.y - 1.4), .016, dq.y)));
  float post = joint(min(s, 2.75 - s), .035, dq.x) * step(q.y, 1.98);
  alpha = max(max(bar, rails), post);
  gRough = .45; gMetal = .5;
} else if (code > 32.5 && code < 33.5) {
  // Two rows of pointed arches that cross between a pair of rails.
  float w = max(dq.x, dq.y), veil = smoothstep(.02, .07, w);
  float x1 = abs(fract(q.x / .32) - .5) * .32, x2 = abs(fract(q.x / .32 + .5) - .5) * .32;
  float top = .88, spring = .55;
  float t = clamp((q.y - spring) / (top - spring), 0., 1.), lean = .16 * sqrt(1. - t * t * .94);
  float arcs = max(joint(abs(x1 - lean), .011, w), joint(abs(x2 - lean), .011, w)) * step(.12, q.y) * step(q.y, top);
  float rails = max(joint(abs(q.y - .1), .02, dq.y), max(joint(abs(q.y - .93), .018, dq.y), joint(abs(q.y - 1.08), .025, dq.y)));
  float post = joint(abs(fract(q.x / 2. + .5) - .5) * 2., .035, dq.x);
  alpha = max(max(mix(arcs, .2 * step(.1, q.y) * step(q.y, .95), veil), rails), post) * step(q.y, 1.12);
  c = vec3(.012); gRough = .5;
} else if (code > 27.5 && code < 28.5) { gRough = .45; gMetal = .5; c *= .9 + .16 * mid.r; }
else if (code < .5) { c *= .92 + .12 * mid.r; gRough = .55; }
else if (code < 1.5) { gRough = .42; gMetal = .55; c *= .9 + .16 * mid.r; }
else if (code < 3.5 || code > 31.5 && code < 32.5) {
  // Precast kerbs, one metre long.
  float block = floor(q.x), e = min(fract(q.x), 1. - fract(q.x));
  float gap = joint(e, .006, dq.x);
  if (code > 31.) c = mix(c, vec3(.6, .59, .56) * (.8 + .25 * mid.g), stripe(q.x * .5, .5, dq.x * .5));
  else if (code > 2.5) c = mix(vec3(.022), vec3(.62, .61, .58), stripe(q.x * .5, .5, dq.x * .5));
  else c *= .9 + .2 * hash12(vec2(block, 3.));
  c *= (.82 + .3 * mid.r) * (1. + (fine.r - .5) * .3 * fineOn);
  // Tyres and dust darken the foot.
  c *= 1. - .3 * smoothstep(.12, .2, q.y) * broad.g;
  c *= 1. - .65 * gap;
} else if (code < 5.5) {
  // Cast concrete, read along the wall and up it: cloudy tones, pores and the
  // faint lines of the boards it was poured between.
  vec4 cloud_ = noise4(q * vec2(.13, .45) + 7.), blot = noise4(q * vec2(1.1, 1.6)), pore = noise4(q * 61.);
  c *= (.82 + .3 * cloud_.r) * (.9 + .2 * blot.g) * (1. + (pore.r - .5) * .24 * fineOn);
  c *= 1. - .3 * smoothstep(.86, .97, pore.g) * fineOn;
  float e = abs(fract(q.x / 6. + .5) - .5) * 6.;
  c *= 1. - .5 * joint(e, .012, dq.x);
  // Rain washes dust down in streaks, tyres and sand darken the foot.
  c *= 1. - .2 * smoothstep(.55, .9, noise4(vec2(q.x * 2.3, q.y * .09)).r);
  c = mix(c, c * vec3(.74, .68, .6), .5 * smoothstep(.5, .0, q.y) * blot.r * step(0., q.y));
} else if (code < 6.5) {
  // Retaining walls of rough, interlocking precast blocks: every second one is
  // shifted by half its height, so that no joint runs through.
  vec2 size = vec2(1.5, 1.5), k = q / size; k.y += .5 * mod(floor(k.x), 2.);
  vec2 f = fract(k), e = min(f, 1. - f) * size;
  float d = min(e.x + .06 * sin(f.y * 12.6), e.y), show = smoothstep(.12, .03, dq.x);
  float rough = noise4(q * 2.6).r * .6 + noise4(q * 7.1).g * .4;
  c *= (.8 + .26 * hash12(floor(k))) * (1. + (rough - .5) * mix(.2, .7, show)) * (1. + (noise4(q * 58.).r - .5) * .25 * fineOn);
  c *= mix(vec3(1.), vec3(1.05, .97, .93), hash12(floor(k) + 7.));
  c *= 1. - .55 * joint(d, .022, max(dq.x, dq.y));
} else if (code < 7.5) {
  // Railings: upright bars between two rails.
  float bar = stripe(q.x / .13, .2, dq.x / .13);
  // Far away the bars blend into an even, steady veil.
  bar = mix(bar, .25, smoothstep(.25, .6, dq.x / .13));
  float post = stripe(q.x / 2.6, .025, dq.x / 2.6);
  float rail = max(joint(abs(q.y - .1), .025, dq.y), joint(abs(q.y - 1.1), .03, dq.y));
  alpha = max(max(bar, rail), post);
  gRough = .45; gMetal = .5;
} else if (code < 8.5) {
  // Promenade railings: thin bars, the posts are solid. Cool steel glows violet.
  float bar = stripe((q.y + .02) / .148, .17, dq.y / .148);
  bar = mix(bar, .2, smoothstep(.25, .6, dq.y / .148));
  alpha = bar;
  gRough = .4; gMetal = .5;
  gGlow = vec3(.07, .03, 1.) * step(c.r * 1.12, c.b) * uNight * .8;
} else if (code < 9.5) {
  float small = step(c.b * 1.9, c.r);
  vec3 h = small > .5 ? bond(q, vec2(.2, .1)) : bond(q, vec2(.6, .3));
  float show = smoothstep(.05, .012, px);
  gGlow = vec3(.07, .03, 1.) * step(c.r * 1.1, c.b) * uNight * .16 * smoothstep(1.1, .0, abs(q.y - 1.));
  c *= .86 + .24 * mix(.5, hash12(h.yz + 5.), show);
  c *= 1. - .5 * joint(h.x, .004, px) * smoothstep(.04, .01, px);
  c *= (.86 + .24 * broad.g) * (1. + (fine.g - .5) * .16 * fineOn);
  gRough = .75;
} else if (code < 19.5) {
  float style = code - 10.;
  float show = smoothstep(.035, .01, px);
  if (style < 2.5) {
    vec3 h = style < .5 ? bond(q, vec2(.2, .1)) : style < 1.5 ? herringbone(q) : bond(q.yx, vec2(.2, .1));
    float tone = hash12(h.yz + 17.);
    if (style < .5) c = mix(vec3(.36, .35, .33), vec3(.41, .4, .375), tone);
    else if (style < 1.5) {
      // Sand and terracotta bands running across at an angle.
      float band = stripe((q.x + q.y) * .7071 / 2.4, .32, (dq.x + dq.y) / 2.4);
      c = mix(vec3(.47, .4, .3), vec3(.34, .185, .13), band);
      c *= .88 + .24 * mix(.5, tone, show);
    } else {
      float edge = stripe(q.y / 1.8, .22, dq.y / 1.8);
      c = mix(vec3(.33, .2, .155), vec3(.42, .39, .34), edge) * (.88 + .24 * mix(.5, tone, show));
    }
    c *= 1. - .5 * joint(h.x, .004, px) * smoothstep(.03, .008, px);
    c *= 1. - .1 * (1. - show);
  } else if (style < 3.5) {
    vec3 h = bond(q, vec2(.9, .45));
    c = mix(vec3(.44, .42, .385), vec3(.52, .49, .445), hash12(h.yz + 3.));
    c *= 1. - .5 * joint(h.x, .004, px);
    gRough = .7;
  } else if (style < 5.5) {
    c = asphalt(lp, px, grainN) * vec3(4.2, 1.6, 1.15);
  } else {
    // Medians: gravel and low ground cover.
    // Creepers in clumps: ragged edges, dark gaps between bright small leaves.
    float close_ = smoothstep(.06, .012, px), mids = smoothstep(.2, .04, px);
    vec4 clump = noise4(lp * 5.2), leaves = noise4(lp * 27.);
    float leaf = smoothstep(.43, .5, broad.r * .42 + mid.r * .34 + mix(.5, clump.r, mids) * .16 + mix(.5, leaves.r, close_) * .1);
    vec3 soil = mix(vec3(.36, .28, .185), vec3(.28, .215, .145), mid.g) * (.8 + .4 * mix(.5, leaves.b, close_));
    vec3 green = mix(vec3(.045, .078, .022), vec3(.1, .14, .04), mid.b * .5 + .5 * mix(.5, clump.g, mids));
    float gap_ = mix(.62, smoothstep(.2, .75, leaves.g * .6 + clump.b * .4), close_);
    green *= .35 + 1.15 * gap_;
    green = mix(green, vec3(.3, .05, .14), step(.8, leaves.a) * step(.55, broad.b) * close_ * .7);
    c = mix(soil, green, leaf);
    grainN = (leaves.gb - .5) * leaf * close_ * 1.1;
    gRough = .95;
  }
  c *= .84 + .26 * broad.g;
  c = mix(c, vec3(.42, .34, .235), .3 * smoothstep(.55, .9, broad.b * .6 + mid.a * .4)); // blown sand
  c *= 1. + (fine.g - .5) * .2 * fineOn;
} else if (code < 20.5) {
  vec4 t = texture2D(uAtlas, q);
  c = pow(t.rgb, vec3(2.2));
  alpha = clamp((t.a - .5) / max(fwidth(t.a), .02) + .5, 0., 1.);
  gRough = .4;
  gGlow = c * uNight * .22;
} else if (code < 21.5) {
  vec4 t = texture2D(uAtlas, q);
  c *= pow(t.rgb / max(t.a, .02), vec3(2.2));
  alpha = clamp((t.a - .5) / max(fwidth(t.a), .02) + .5, 0., 1.);
  float bare = noise4(lp * 3.1).g * .5 + noise4(lp * 23.).r * .5;
  if (vMat.g > .7) c = mix(vec3(.08), c, .92 - .55 * smoothstep(.6, .85, bare));
  c *= .85 + .25 * mid.r;
} else if (code < 22.5) {
  // Glass panes: mostly the sky they mirror.
  vec3 r = reflect(normalize(vSpot - vEye), vec3(0., 0., 1.));
  c *= .4; gRough = .12;
  gGlow = skyColor(normalize(vec3(r.x, abs(r.y) + .2, r.z))) * .22 * uDay + vec3(1., .86, .66) * uNight * .2;
  alpha = .45;
} else if (code < 23.5) {
  gGlow = vec3(1., .82, .58) * uNight * 5.; c *= .8;
} else if (code < 24.5) {
  float on = signalOn(floor(q.x + .5));
  gGlow = c * on * (1.6 + 2.5 * uNight) * (1.1 - .5 * q.y);
  c *= .12 + .5 * on; gRough = .3;
} else if (code < 25.5) {
  // Blister tiles, 30 cm square.
  vec2 t = q / .3, f = fract(q / .06) - .5;
  float dot_ = smoothstep(.36, .24, length(f)) * smoothstep(.02, .006, px);
  vec2 e = min(fract(t), 1. - fract(t)) * .3;
  c *= (.8 + .25 * mid.r) * (.86 + .3 * dot_) * (1. - .4 * joint(min(e.x, e.y), .004, px));
} else {
  // Bay lines.
  float bare = noise4(lp * 3.1).g * .5 + noise4(lp * 23.).r * .5;
  c *= .85 + .2 * mid.r;
  alpha = 1. - .75 * smoothstep(.62, .8, bare);
}
if (alpha < .06) discard;
// Stone and concrete are sandy to the eye and to the light.
if (fineOn > 0. && (code < 19.5 && code > 1.5 && (code < 6.5 || code > 8.5) || code > 29.5 && code < 30.5) && grainN == vec2(0.)) {
  grainN = ((fine.gb - .5) * .3 + (mid.gb - .5) * .07) * fineOn;
  c *= 1. + (fine.a - .5) * .16 * fineOn;
}
diffuseColor = vec4(c, alpha);
float lit = .22 * gFar;
if (code > 8.5 && code < 9.5) {
  // Promenade lamps stand every 26 m along the walk, see quays.ts.
  float d = abs(fract((q.x - 6.5) / 26. + .5) - .5) * 26.;
  lit = max(lit, .035 + .3 * exp(-d * d * .032));
}
gGlow += code > 19.5 && code < 29.5 || code > 30.5 && code < 31.5 || code > 54.5 && code < 55.5 || code > 56.5 && code < 58.5 ? vec3(0.) : vec3(1., .8, .58) * c * uNight * lit;`,
      normal: `if (abs(grainN.x) + abs(grainN.y) > 0.) normal = normalize(normal + (viewMatrix * vec4(grainN.x, 0., grainN.y, 0.)).xyz);`,
    },
  );
  material.addEventListener("dispose", () => atlas.dispose());
  return material;
}

/** Names and directions: one picture per 250 m square. */
export function letteringMaterial(texture: THREE.Texture) {
  return patch(
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.45 }),
    "dubai-lettering",
    {
      vertexHead: "attribute vec2 aUv;",
      vertexMain: "vMapUv = aUv;",
      color: "gGlow = diffuseColor.rgb * uNight * .5;",
    },
  );
}
