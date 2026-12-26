// Stone, turf and water-worn granite of the terraces below the Burj Khalifa.
// Sizes and tones were read off street views laid flat with solved cameras.
// marina-walk-skin.ts puts `gardenSurfaces` into the material all models share;
// the water itself is in khalifa-pool-water.ts.
import type { Finish } from "./coat";
import { AXIS } from "./khalifa-plan";

const KIND = {
  stones: 130,
  setts: 131,
  plaza: 132,
  granite: 133,
  turf: 134,
  soil: 135,
  pebbles: 136,
  slabs: 137,
  crown: 138,
  spark: 139,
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
  own = 0,
  grid = [0, 0, 0, 0],
): Finish => ({
  color: [...rgb(hex), kind],
  tint: [...rgb(tint), byte(own * 255)],
  grid: grid.map(byte),
});

/**
 * Long stones in half bond that follow a line: places are metres along it and
 * beside it. Every fifth row is of a browner stone.
 */
export const stones = (wet = 0) =>
  make(KIND.stones, "#7c7e82", "#77757a", wet, [26, 189, 0, 0]);
/** Small square setts in wandering rows, `size` metres from joint to joint. */
export const setts = (size: number, wet = 0) =>
  make(KIND.setts, "#6d676d", "#837d82", wet, [size * 1000, 0, 0, 0]);
/** The plaza: rings of slabs about the tower, with pale rings and zigzags. */
export const plazaStone = make(KIND.plaza, "#6d6e6e", "#969694");
/**
 * Upright granite over which water runs; places are metres along the wall and
 * below its upper edge. `wet` is how much of it the water covers.
 */
export const granite = (wet = 1, hex = "#7a6354", other = "#33271f") =>
  make(KIND.granite, hex, other, wet);
/** A lawn cut every week. */
export const turf = make(KIND.turf, "#536030", "#66713a");
export const soil = make(KIND.soil, "#7a604a", "#4d3a2c");
/** Round dark pebbles of 4 to 8 cm. */
export const pebbles = make(KIND.pebbles, "#565a5e", "#2a2c2f");
/**
 * Sawn slabs of w by h metres with joints of `joint` millimetres. `bond` shifts
 * every second row by that share of a slab, `gloss` runs from flamed to polished,
 * and `wet` darkens slabs in the splash of a wall that stands at 0.
 */
export const slabs = (
  hex: string,
  w: number,
  h: number,
  { joint = 5, bond = 0, gloss = 0, wet = 0, seam = "#4c4845" } = {},
) =>
  make(KIND.slabs, hex, seam, wet, [
    w * 100,
    h * 100,
    Math.round(bond * 15) * 16 + Math.min(joint, 15),
    gloss * 255,
  ]);

/**
 * The crown of a tree for the view from afar: it opens where its leaves stand
 * close by. `thin` is the share of gaps, `tint` shows in dots.
 */
export const crown = (hex: string, tint: string, thin: number) =>
  make(KIND.crown, hex, tint, thin);

/** The light of a small lamp by night; places count from its middle. */
export const spark = (hex: string, strong: number) =>
  make(KIND.spark, hex, hex, strong);

/** Wide band at the foot of the pool walls, and the rims without a wall. */
export const STRIP = slabs("#74777b", 0.51, 0.52, { wet: 1 });
export const KERB = slabs("#858287", 0.88, 2, { joint: 6 });

const vec = ([x, z]: readonly number[]) =>
  `vec2(${x.toFixed(2)}, ${z.toFixed(2)})`;

export const gardenSurfaces = /* glsl */ `
    vec2 at = vAt, xz = vWorldP.xz;
    bool level_ = N.y > .7;
    // Crystals of 3 mm, clouds as wide as a hand, and years of dust and rain.
    vec2 fc = (level_ ? xz : vec2(vAt.x, vWorldP.y));
    float grain = mix(.5, noise4(fc * 330.).g * .65 + noise4(fc * 131.).b * .35, smoothstep(.007, .0015, px));
    float cloud = noise4(fc * 7.3).r, age = g0.g * .6 + g1.b * .4, wet = 0.;
    vec3 tilt = vec3(0.);
    if (kind_ < 130.5) {
      vec2 size = vec2(.756, .1045), q = at / size, w = fw / size;
      float row = floor(q.y); q.x += .5 * mod(row, 2.) + (hash12(vec2(row, 3.)) - .5) * .07;
      float thin = 1. - smoothstep(.3, 1., w.y), alone = 1. - smoothstep(.3, 1., max(w.x, w.y));
      float brown = mix(.2, step(3.5, mod(row, 5.)), 1. - smoothstep(.25, .8, w.y * .4));
      float h1 = hash12(vec2(floor(q.x), row) + 7.), h2 = hash12(vec2(floor(q.x), row) * 1.7 + 31.);
      float joint = max(stripe(q.x + .0035, .007, w.x), stripe(q.y + .022, .044, w.y));
      base = mix(base, tint, brown) * (1. + ((h1 - .5) * .13 + (h2 - .5) * .05) * alone);
      base *= mix(vec3(1.), mix(vec3(.98, 1., 1.03), vec3(1.03, 1., .95), h2), .4 * alone);
      base *= (.8 + .4 * grain) * (.93 + .12 * cloud) * (.86 + .24 * age);
      base *= 1. - .55 * joint;
      wet = vTint.a * smoothstep(.42, .6, noise4(xz * .23 + 3.).g * .7 + h1 * .3);
    } else if (kind_ < 131.5) {
      // Rows wander, no two setts are alike, and the joints between are paler.
      float size = max(vGrid.x * .255, .02);
      vec2 p = at / size + (noise4(at * 1.7).rg - .5) * 1.5 + (noise4(at / size * .9).gb - .5) * .34;
      float row = floor(p.y), wide = .86 + .3 * hash12(vec2(row, 5.));
      p.x = p.x / wide + hash12(vec2(row, 11.)) * 7.;
      vec2 f = fract(p), id = vec2(floor(p.x), row); vec2 w = vec2(fw.x / wide, fw.y) / size;
      float flat_ = smoothstep(.22, .8, max(w.x, w.y)), h1 = hash12(id + 3.), h2 = hash12(id * 1.9 + 17.);
      vec2 r = min(f, 1. - f) * vec2(wide, 1.);
      float corner = length(max(.2 - r, 0.)), stone_ = smoothstep(.215, .15, corner) * smoothstep(.03, .07, min(r.x, r.y));
      stone_ = mix(stone_, .74, flat_);
      vec3 own = base * (.78 + .42 * h1) * mix(vec3(1.06, .98, .95), vec3(.96, 1., 1.05), h2);
      base = mix(tint * (.75 + .3 * cloud), mix(own, base, flat_), stone_);
      base *= (.8 + .4 * grain) * (.88 + .22 * age);
      // Every head is a little rounded: one side of it faces the sun.
      vec2 lean = (f - .5) * (1. - flat_) * stone_;
      tilt = vec3(lean.x, 0., lean.y) * .55 + vec3(h1 - .5, 0., h2 - .5) * .12 * (1. - flat_);
      wet = vTint.a * smoothstep(.35, .6, noise4(xz * .31).r);
    } else if (kind_ < 132.5) {
      vec2 o = xz - ${vec(AXIS)}; float r = length(o), a = degrees(atan(o.y, o.x)) - 36.6, m = r * .0174533;
      vec2 e = vec2(length(vec2(dFdx(a), dFdy(a))) * .75, max(length(vec2(dFdx(r), dFdy(r))) * .75, 1e-4)); e.x = clamp(e.x, 1e-5, 3.);
      float k = (76.45 - r) / 7.65, ring = floor(k), u = k - ring;
      // Pale rings 7.65 m apart; zigzags run from one to the next.
      float half_ = .275 / 7.65, pale = clamp(stripe(k + half_, half_ * 2., e.y / 7.65), 0., 1.);
      float t = (a - mod(ring, 2.) * 3.) / 6., v = abs(abs(fract(t + .5) - .5) - u * .5) * 6. * m * .9;
      float zig = smoothstep(.15 + e.y, .15 - e.y, v) * step(k, 5.);
      // A thin dark course every three degrees, three slabs between two of them.
      float third = a / 3. + .5, sector = fract(third) - .5, thin = smoothstep(.095 + e.y, .095 - e.y, abs(sector) * 3. * m);
      float rows = 12., row = floor((u - half_) / (1. - 2. * half_) * rows), q = (u - half_) / (1. - 2. * half_) * rows, n = r > 52. ? 3. : 2.;
      float col = fract(third) * n, wr = e.y / 7.65 * rows, wa = e.x / 3. * n;
      if (r > 76.725) {
        // Beyond the last ring long stones lie along it, up to the pools.
        vec2 size = vec2(.756, .1045), p = vec2(a * .0174533 * 76.7, r - 76.725) / size; float line_ = floor(p.y);
        vec2 w = vec2(e.x * .0174533 * 76.7, e.y) / size; p.x += .5 * mod(line_, 2.);
        float alone = 1. - smoothstep(.3, 1., max(w.x, w.y)), h1 = hash12(vec2(floor(p.x), line_) + 7.);
        float joint = max(stripe(p.x, .007, w.x), stripe(p.y, .044, w.y));
        base = vec3(.202, .209, .223) * mix(1., .9, step(3.5, mod(line_, 5.)) * alone) * (1. + (h1 - .5) * .26 * alone) * (1. - .5 * joint);
      } else {
        vec2 id = vec2(floor(col) + floor(third) * n, row + ring * 20.); float alone = 1. - smoothstep(.3, 1., max(wr, wa));
        float h1 = hash12(id + 5.), h2 = hash12(id * 1.3 + 41.);
        float joint = max(stripe(q + .005, .01, wr), stripe(col + .004, .008, wa));
        vec3 slab = base * (1. + (h1 - .5) * .17 * alone) * mix(vec3(1.), mix(vec3(.97, 1., 1.02), vec3(1.03, 1., .96), h2), alone);
        slab *= 1. - .5 * joint;
        vec3 light_ = tint * (.95 + .1 * noise4(vec2(floor(r / .9), floor(a * m / .9)) * 9.).r);
        base = mix(mix(slab, base * vec3(.8, .78, .74), thin * .75), light_ * (1. - .3 * stripe(a * m / .9, .006, fwidth(a * m) / .9)), max(pale * (1. - thin * .85), zig * (1. - thin)));
      }
      base *= (.8 + .4 * grain) * (.93 + .12 * cloud) * (.84 + .28 * age);
      gRough = .75;
    } else if (kind_ < 133.5) {
      // The wall: a smooth lip, a groove below it, then ribs of one centimetre.
      float s = vAt.x, d = vAt.y, rib = fract(d / .0105), wr = fw.y / .0105, ribbed = level_ ? 0. : smoothstep(.082, .088, d);
      float show = 1. - smoothstep(.2, .55, wr);
      vec2 cp = level_ ? xz : vec2(s, d);
      float crystal = mix(.5, noise4(cp * 210.).r * .55 + noise4(cp * 88.).g * .45, smoothstep(.011, .002, px));
      vec3 stone_ = mix(tint, base, smoothstep(.3, .72, crystal * .94 + cloud * .06)) * (.9 + .22 * noise4(cp * vec2(.9, 2.3)).g);
      stone_ *= mix(vec3(1.), vec3(1.25, 1., .85), step(.62, noise4(cp * 140. + 9.).b) * smoothstep(.006, .002, px));
      float seam = level_ ? 0. : max(stripe(s / 1.5 + .002, .003, fw.x / 1.5), smoothstep(.0035 + fw.y, .0035, abs(d - .085)));
      // The film breaks up into broad veils, here and there the stone is dry.
      float veil = noise4(vec2(s * .55, d * .12 + 3.)).r * .85 + noise4(vec2(s * 3.1, d * .3 - uTime * .05)).g * .15;
      wet = vTint.a * smoothstep(.12, .34, veil);
      stone_ *= 1. - .35 * ribbed * show * smoothstep(.35, .95, rib);
      base = mix(stone_ * 1.1, stone_ * .56, wet) * (1. - .8 * seam);
      // Water creeps down over the ribs in many small lenses, some bright, some
      // dark. The mirror itself is read along one even tilt, or it would flicker.
      vec2 cell = vec2(s / .014 + hash12(vec2(floor(d / .0105), 2.)), d / .0105); vec2 id = floor(cell);
      float h1 = hash12(id + 13.), h2 = hash12(id * 1.7 + 71.), sharp = 1. - smoothstep(.15, .6, max(fw.x / .014, wr));
      float flow = noise4(vec2(s * 23., d * 9. - uTime * 1.9)).b, bow = mix(.5, rib, show * ribbed);
      vec3 T_ = normalize(vec3(N.z, 0., -N.x) + vec3(1e-5, 0., 0.));
      vec3 n_ = normalize(N + vec3(0., .24, 0.)), R = reflect(V, n_);
      float fr = .025 + .975 * pow(1. - clamp(dot(-V, n_), 0., 1.), 5.);
      float lens = (.93 + .14 * flow) * (1. + (h1 - .5) * 1.3 * sharp) * (1. + (bow - .5) * .7);
      // What it shows below the horizon is the paving before it.
      vec3 seen = mix(vec3(.2, .185, .17) * uDay, cityMirror(vec3(R.x, max(R.y, .03), R.z), vWorldP), smoothstep(-.12, .1, R.y));
      gGlow += wet * (fr * 1.2 + .02) * lens * mix(vec3(dot(seen, vec3(.27, .62, .11))), seen, .6);
      vec3 H = normalize(uSun - V); float face = max(dot(N, uSun), 0.);
      float flash = pow(max(dot(normalize(N + vec3(0., .1, 0.) + T_ * (h1 - .5) * .9 + vec3(0., h2 - .5, 0.) * .9), H), 0.), 90.) * step(.72, hash12(id * 1.1 + floor(uTime * 3. + h2 * 6.)));
      gGlow += uSunColor * wet * face * gSunny * GLINT * mix(.05, 5. * flash, sharp) * smoothstep(.45, .75, noise4(vec2(s * 1.3, 5.)).g);
      gRough = mix(.6, .4, wet);
    } else if (kind_ < 134.5) {
      // Turf: tufts, blades and the lanes of the mower.
      vec2 p = xz; float tuft = noise4(p * 13.).g * .3 + noise4(p * 37.).r * .4 + noise4(p * 61.).b * .3;
      float blade = mix(.5, noise4(p * 140.).r * .6 + noise4(p * 320.).g * .4, smoothstep(.014, .003, px));
      float patch_ = noise4(p * .37).b * .6 + noise4(p * 1.3 + 9.).r * .4;
      vec3 hue = mix(base, tint, .75 * smoothstep(.2, .8, patch_ * .5 + tuft * .5));
      hue = mix(hue, vec3(.3, .26, .1), .3 * smoothstep(.66, .8, noise4(p * 2.7 + 21.).g) * tuft);
      base = hue * (.4 + .62 * tuft + .6 * blade) * (.92 + .13 * g0.r);
      gRough = 1.;
      tilt = vec3(noise4(p * 31.).r - .5, 0., noise4(p * 31. + 9.).g - .5) * .5 * smoothstep(.03, .008, px);
    } else if (kind_ < 135.5) {
      float crumb = mix(.5, noise4(xz * 63.).r * .5 + noise4(xz * 170.).g * .5, smoothstep(.016, .003, px));
      base = mix(tint, base, smoothstep(.2, .8, crumb * .6 + cloud * .4)) * (.7 + .6 * crumb) * (.85 + .3 * age);
      gRough = 1.;
    } else if (kind_ < 136.5) {
      vec2 q = xz / .062 + (noise4(xz * 5.).rg - .5) * 1.2, c = floor(q), f = fract(q); float best = 9., h1 = 0.; vec2 off = vec2(0.);
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(i, j), h = vec2(hash12(c + g + 3.), hash12(c + g + 57.)), v = g + .15 + .7 * h - f;
        float turn = h.x * 6.28, dd = length(mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * v * vec2(.8, 1.25));
        if (dd < best) { best = dd; h1 = h.y; off = v; }
      }
      float show = 1. - smoothstep(.2, .7, px / .062), body = smoothstep(.62, .45, best);
      base = mix(mix(tint, base, .45), mix(tint * .25, mix(tint, base * 1.5, h1) * (.85 + .3 * grain), body), show);
      tilt = -vec3(off.x, 0., off.y) * 1.3 * show * body;
      gRough = .5;
    } else if (kind_ > 138.5) {
      // Close by as small as the lamp is, from afar never finer than the picture.
      float r = clamp(length(vWorldP - cameraPosition) * length(dFdx(V)), .034, .3);
      if (uNight < .05 || length(vAt) > r) discard;
      gGlow += tint * uNight * vTint.a * 6. * pow(.034 / r, .7);
    } else if (kind_ > 137.5) {
      vec3 P = vWorldP; vec2 lp = abs(N.y) > .6 ? P.xz : abs(N.x) > abs(N.z) ? P.zy : P.xy;
      float clump = noise4(lp * .9).g * .45 + noise4(lp * 2.3).r * .55, speck = hash12(floor(lp / .17)), edge = 1. - abs(dot(V, N));
      if (length(P - cameraPosition) < 48. + 18. * speck || clump < vTint.a + .3 * edge * edge) discard;
      base = mix(base, tint, step(.88, speck)) * (.3 + 1.2 * clump) * mix(.55, 1.1, smoothstep(-.6, .7, N.y));
      gRough = 1.;
    } else {
      float kinds = floor(vGrid.z * 255. + .5), joint_ = mod(kinds, 16.) * .001, bond = floor(kinds / 16.) / 15.;
      vec2 size = max(vGrid.xy * 2.55, vec2(.02)), q = at / size, w = fw / size; q.x += bond * mod(floor(q.y), 2.);
      float alone = 1. - smoothstep(.3, 1., max(w.x, w.y)), h1 = hash12(floor(q) + 3.), h2 = hash12(floor(q) * 1.3 + 19.);
      float joint = max(stripe(q.x + .5 * joint_ / size.x, joint_ / size.x, w.x), stripe(q.y + .5 * joint_ / size.y, joint_ / size.y, w.y));
      base *= (1. + (h1 - .5) * .14 * alone) * mix(vec3(1.), mix(vec3(.98, 1., 1.02), vec3(1.03, 1., .96), h2), alone);
      base *= (.8 + .4 * grain) * (.92 + .14 * cloud) * (.86 + .24 * age);
      base = mix(base, tint * .7, joint * .85);
      // Splashes dry at different speed, slab by slab.
      wet = vTint.a * smoothstep(.52, .72, noise4(vec2(at.x * .9, at.y * 1.6)).r * .42 + h1 * .34 * alone + .17 * (1. - alone) + .36 * smoothstep(.5, .0, at.y));
      gRough = mix(.75, .3, vGrid.w);
      float fr = .03 + .9 * pow(1. - clamp(dot(-V, N), 0., 1.), 5.);
      if (vGrid.w > .02) gGlow += vGrid.w * fr * cityMirror(reflect(V, N), vWorldP);
    }
    // Sunlit paving throws light back onto whatever stands upright on it.
    if (!level_) gGlow += base * .13 * uDay * gSunny;
    // One side of whatever is not quite flat gets more sun than the other.
    if (level_) base *= clamp(1. + dot(tilt, uSun) * 1.6 * uDay, .35, 1.7);
    if (wet > .01 && level_ && kind_ != 133.) {
      base *= mix(1., .5, wet);
      vec3 n_ = normalize(N + vec3(g2.r - .5, 0., g2.g - .5) * .1), R = reflect(V, n_); R.y = abs(R.y) + .01;
      gGlow += wet * (.02 + .8 * pow(1. - clamp(dot(-V, n_), 0., 1.), 5.)) * cityMirror(R, vWorldP) * .8;
      gRough = mix(gRough, .35, wet);
    }`;
