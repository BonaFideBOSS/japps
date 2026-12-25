// The parts of the building shader that only houses need: roof tiles, railings
// and gates, and how windows, doors and garages lie on their walls. The bytes
// they read are packed in shell.ts.
import { WINDOWS } from "./massing";
import { TRIM } from "./style";

/** Muted like the walls themselves, see facade.ts. */
const lin = (c: number[]) => {
  const [r, g, b] = c.map((v) => (v / 255) ** 2.2);
  const grey = r * 0.27 + g * 0.62 + b * 0.11;
  return [r, g, b].map((v) => (grey + (v - grey) * 0.74).toFixed(4)).join(", ");
};

export const homeParts = /* glsl */ `
const vec3 HOME[16] = vec3[16](${TRIM.map((c) => `vec3(${lin(c)})`).join(", ")});
const vec3 PANE[8] = vec3[8](${WINDOWS.map((w) => `vec3(${w.map((v) => v.toFixed(2)).join(", ")})`).join(", ")});
// Tiles in courses: every one has its own tint, rounded ones their own shade.
vec3 roofTiles(float code, vec3 tone, vec2 p, vec2 fw, float seed, vec3 N, vec4 slow, vec4 fine) {
  vec2 size = code == 46. ? vec2(.22, .36) : code == 52. ? vec2(.32, .34) : vec2(.24, .15);
  float fade = smoothstep(.5, .12, max(fw.x / size.x, fw.y / size.y) * .5);
  float row = floor(p.y / size.y);
  vec2 q = vec2(p.x / size.x + (code == 46. ? 0. : .5 * mod(row, 2.)), p.y / size.y);
  float one = hash12(floor(q) + seed);
  // A house mixes three firings of clay; dust and rain leave long streaks.
  vec3 c = tone * mix(vec3(1.), one < .2 ? vec3(.8, .74, .7) : one > .82 ? vec3(1.16, 1.12, 1.05) : vec3(.94 + .12 * one), fade);
  c = mix(c, vec3(dot(c, vec3(.33))) * vec3(1.05, 1., .92), .12 + .25 * smoothstep(.45, .8, slow.r));
  c *= .74 + .34 * fine.r + .1 * slow.g;
  float under = stripe(q.y, .84, fw.y / size.y);
  c *= mix(.9, .58 + .42 * under, fade);
  if (code == 46.) {
    float x = fract(q.x) * 3.1416;
    float sun = dot(normalize(vec3(N.z, 0., -N.x) + 1e-4), uSun) * cos(x);
    c *= mix(.84, .5 + .5 * sin(x) - .28 * sun, fade);
  } else c *= mix(.96, stripe(q.x, .965, fw.x / size.x), fade * .5);
  return c;
}
// Railings, gates, cloth and stone; a tells whether there is anything.
vec4 homeStuff(float code, vec3 tone, vec2 p, float high, vec2 fw, float seed, vec3 N, vec4 fine, vec4 grain) {
  vec3 c = tone * (.84 + .18 * fine.r + .06 * grain.r);
  float a = 1.;
  if (code == 54.) {
    // Turned balusters: a belly below, a slim neck above.
    float x = (fract(p.x / .24) - .5) * .24, t = clamp(p.y / max(high, .1), 0., 1.);
    float r = .034 + .042 * smoothstep(.02, .2, t) * smoothstep(.62, .3, t) + .02 * smoothstep(.08, .02, abs(t - .7)) + .03 * step(t, .08) + .03 * step(.94, t);
    a = mix(step(abs(x), r), step(.62, fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711, .00584))))) + step(abs(x), r) * .3, smoothstep(.06, .14, fw.x));
    c *= .55 + .45 * sqrt(max(1. - pow(x / r, 2.), 0.));
  } else if (code == 55.) {
    // Pierced panels with eight-pointed stars between slim posts.
    vec2 k = p / .42, q = abs(fract(k) - .5);
    float star = min(max(q.x, q.y) - .27, (q.x + q.y) * .7071 - .27), frame = min(p.y, high - p.y), post = abs(fract(p.x / 1.68) - .5) * 1.68;
    a = max(step(0., star), max(step(frame, .05), step(.8, post)));
    a = mix(a, step(.45, fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711, .00584))))), smoothstep(.07, .16, fw.x) * step(.05, frame));
    c *= .8 + .2 * step(.02, abs(star));
  } else if (code == 56.) a = step(fract(p.x / 1.04), .56);
  else if (code == 57.) {
    // Beams over a carport; between them the shaded ground.
    float beam = stripe(p.x / .42, .3, fw.x / .42);
    c = mix(tone * .13, c, beam);
  } else if (code == 58.) {
    c = tone * (.8 + .25 * fine.r) * (1. - .16 * stripe(p.x / 1.5, .03, fw.x / 1.5));
  } else if (code == 59.) {
    // Gates of sheet steel: every owner picked another pattern for his leaves.
    float leafW = high > 1.6 ? 1.95 : 1.3, x = (fract(p.x / leafW) - .5) * leafW, y = p.y - high * .52;
    float fade = smoothstep(.07, .02, fw.x), t = .02 + fw.x * .5, way = floor(hash12(vec2(seed, 4.3)) * 5.);
    float rim = max(max(step(high - p.y, .07), step(p.y, .1)), step(leafW * .5 - abs(x), .045));
    vec3 gold = mix(tone * 2.2 + vec3(.02), vec3(.4, .26, .09), way == 3. ? 0. : .5);
    float raised = 0., cast_ = 0.;
    if (way < .5) {
      // A medallion with petals, scrolls in the corners.
      vec2 q = vec2(abs(x), y); float r = length(q), turn = atan(q.y, q.x);
      cast_ = smoothstep(t, 0., abs(r - .42)) + smoothstep(t, 0., abs(r - .34)) + step(r, .34) * smoothstep(t, 0., abs(r - .2 - .07 * cos(turn * 8.)));
      vec2 e = q - vec2(leafW * .5 - .3, sign(y) * (high * .5 - .42));
      cast_ += smoothstep(t, 0., abs(length(e) - .1 - .035 * atan(e.y, e.x))) * step(length(e), .3);
      raised = stripe(p.x / .13, .16, fw.x / .13) * step(.44, r);
    } else if (way < 1.5) {
      // Bars that end in spears above a closed lower half.
      float bar = abs(fract(p.x / .15) - .5) * .15, up = p.y - high * .45;
      raised = step(bar, .018) * step(0., up);
      cast_ = step(bar, .045 * smoothstep(.3, .12, high - p.y)) * step(high - p.y, .3) + smoothstep(t, 0., abs(up)) + smoothstep(t, 0., abs(length(vec2(bar * 2. - .06, up - .16)) - .05));
      tone *= up > 0. ? .72 : 1.;
    } else if (way < 2.5) {
      // Diamonds with a rosette on every crossing.
      vec2 k = vec2(x + y, x - y) / .46, f = abs(fract(k) - .5) * .46;
      raised = step(.23 - max(f.x, f.y), .016);
      cast_ = smoothstep(.055 + fw.x, .055, length(vec2(.23) - f));
    } else if (way < 3.5) {
      // Plain level slats of new houses.
      raised = stripe(p.y / .14, .8, fw.y / .14) * .7;
    } else {
      // Cut stars in rows.
      vec2 f = fract(vec2(x, y) / .34) - .5; float r = length(f), turn = atan(f.y, f.x);
      cast_ = smoothstep(.07, .03, abs(r - .3 - .07 * cos(turn * 8.))) * .8 + smoothstep(.05, .02, abs(max(abs(f.x), abs(f.y)) - .47)) * .5;
    }
    c = mix(tone * (.72 + .2 * fine.r), tone * 1.5 + vec3(.012), clamp(raised, 0., 1.) * .6);
    c = mix(c, gold, mix(.14, clamp(cast_, 0., 1.) * .9, fade));
    c = mix(c, tone * 1.4 + vec3(.015), rim);
  } else if (code == 60.) {
    c *= .72 + .28 * stripe(p.x / .16, .78, fw.x / .16);
    c = mix(c, tone * 1.12, clamp(step(high - p.y, .08) + step(p.y, .12) + step(abs(p.y - high * .5), .04), 0., 1.));
  } else if (code == 61.) {
    float row = floor(p.y / .3); vec2 q = vec2(p.x / .62 + .5 * mod(row, 2.), p.y / .3);
    float near_ = smoothstep(.3, .06, fw.x);
    c *= mix(1., .8 + .36 * hash12(floor(q) + seed), near_) * (1. - .35 * near_ * (1. - stripe(q.x, .97, fw.x / .62) * stripe(q.y, .94, fw.y / .3)));
  } else if (code == 62.) {
    float bar = stripe(p.x / .13, .15, fw.x / .13);
    float rail = max(step(high - p.y, .05), step(p.y, .06)), post = stripe(p.x / 2.2, .03, fw.x / 2.2);
    a = max(max(bar, rail), post);
    a = step(mix(.35, .12 + .88 * fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711, .00584)))), smoothstep(.02, .05, fw.x)), a);
  } else if (code == 64.) {
    vec4 leaf = noise4(p * 22. + N.xz * 9.);
    c = tone * (.35 + 1.1 * leaf.r * fine.g + .35 * step(.6, leaf.g)) * mix(.5, 1., smoothstep(0., .7, p.y));
  }
  return vec4(c, a);
}
// Upper edge of a wide opening at x (-1 to 1): straight, flat arch, round or pointed.
float lintel(float kind, float x, float w) {
  float t = min(abs(x), 1.);
  if (kind < .5) return 0.;
  if (kind < 1.5) return .13 * w * t * t;
  float rise = min(.5 * w, 1.25);
  if (kind < 2.5) return rise * (1. - sqrt(1. - t * t));
  return rise * (.75 * t + .25 * t * t);
}
`;

/** Runs in the part of the shader that describes one bay of a wall. */
export const homeWalls = /* glsl */ `
    float hz = ways, shape = mod(hz, 8.), sur = mod(floor(hz / 8.), 8.), where_ = floor(hz / 64.);
    float framed = mod(floor(gt / 16.), 4.), stuff = mod(floor(kind / 16.), 8.);
    trim_ = HOME[int(mod(kind, 16.))];
    frameC = framed < .5 ? vec3(.6) : framed < 1.5 ? vec3(.018) : framed < 2.5 ? vec3(.1, .055, .03) : vec3(.28, .27, .25);
    float cu = (c + .5) * B + P, hb = hash12(vec2(floor(cu * 3.) + floor(L * 7.), s * 5. + seed));
    vec3 pane = PANE[int(shape)];
    float w = min(pane.x, B - .5);
    depth = .17; mull = .8;
    // Baths and stairs have small windows, some walls none.
    bool small_ = shape < 3.5 && hb < .24;
    if (small_) { w = .62; pane.yz = vec2(1.35, 2.25); }
    lo = vec2(.5 * (B - w), pane.y); hi = vec2(.5 * (B + w), min(pane.z, S - .35));
    float many = 1.;
    if (shape == 7.) {
      many = hash12(vec2(floor(L * 5.), seed)) < .5 ? 2. : 3.;
      float pitch = many < 2.5 ? .94 : .72, all_ = many * pitch;
      ss = vec2(pitch, S); pp = vec2(q0.x - .5 * (B - all_) , p.y);
      lo.x = .09; hi.x = pitch - .09; w = all_ - .18; mull = 2.;
      keep = stripe((q0.x - .5 * (B - all_)) / B, all_ / B, fw.x / B);
      pp.x = mix(pp.x, clamp(pp.x, .001, all_ - .001), near);
    } else if (shape == 3.) arched = 2.;
    else if (shape == 4.) { lo.x = 0.; hi.x = B; wide = 1.; mull = 1.5; w = B; }
    else if (shape == 6.) { mull = 1.15; depth = .24; }
    if (sur == 2. && shape < 3.) arched = 2.;
    keep *= step(.09, hb) * step(.5, n);
    // Doors and garages take the place of windows on the ground.
    if (s < .5 && fit.w > .5) {
      float gx = mod(fit.w, 16.) / 16. * L, gs = mod(floor(fit.w / 16.), 4.), dx = mod(floor(fit.w / 128.), 32.) / 32. * L, dk = mod(floor(fit.w / 4096.), 4.);
      float gw = gs < .5 ? 2.7 : gs < 1.5 ? 3.3 : gs < 2.5 ? 5. : 5.8, dw = dk == 3. ? 2.8 : dk == 1. ? 2. : 1.5;
      if (gx > 0. && abs(cu - gx) < .5 * (gw + w) + .2) keep = 0.;
      if (dx > 0. && abs(cu - dx) < .5 * (dw + w) + .25) keep = 0.;
    }
    // The stair window runs on through the first floor.
    if (s < 1.5 && fit.w > 8191.5 && mod(fit.w, 16.) < .5 && mod(floor(fit.w / 4096.), 4.) == 2. && abs(cu - mod(floor(fit.w / 128.), 32.) / 32. * L) < .5 * w + 1.) keep = 0.;
    float seen = keep * body * step(s * S + hi.y + .25, H) * step(shape, 6.5 + 1.);
    vec2 mid = vec2(.5 * B, .5 * (lo.y + hi.y)), out_ = abs(q0 - mid) - vec2(.5 * w, .5 * (hi.y - lo.y));
    float detail_ = smoothstep(.16, .05, px);
    if (where_ == 1.) {
      // Another material up to the first floor.
      float up = smoothstep(S + fw.y, S - fw.y, v);
      vec3 other = trim_;
      if (stuff == 1.) { vec2 k = vec2(u / .7 + .5 * mod(floor(v / .35), 2.), v / .35); other *= mix(1., (.86 + .24 * hash12(floor(k))) * (.7 + .3 * stripe(k.x, .975, fw.x / .7) * stripe(k.y, .95, fw.y / .35)), detail_); }
      else if (stuff == 3.) { vec2 k = vec2(u / .24 + .5 * mod(floor(v / .075), 2.), v / .075); other *= mix(.9, (.75 + .4 * hash12(floor(k))) * (.75 + .25 * stripe(k.x, .94, fw.x / .24) * stripe(k.y, .84, fw.y / .075)), smoothstep(.12, .03, px)); }
      else if (stuff == 2.) other *= mix(.9, .7 + .3 * stripe(v / .14, .9, fw.y / .14), detail_);
      wall = mix(wall, other, up);
      wall = mix(wall, mix(base, vec3(.7), .3), smoothstep(.09 + fw.y, .09, abs(v - S)));
    } else if (where_ == 2.) {
      // Cornice and string course.
      wall = mix(wall, trim_, smoothstep(H - .42 - fw.y, H - .42 + fw.y, v));
      wall = mix(wall, wall * .72, smoothstep(.07 + fw.y, .0, abs(v - H + .47)) * detail_);
      wall = mix(wall, trim_, .8 * smoothstep(.1 + fw.y, .1, abs(v - S - .1)) * step(S * 1.5, H));
    }
    vec3 rimC = where_ == 3. || where_ == 2. ? trim_ : mix(trim_, base, where_ == 1. ? 1. : 0.);
    if (sur > .5 && !small_ && seen > .5) {
      float ring = max(out_.x, out_.y), broad = sur == 5. ? .26 : .15;
      if (sur == 4.) {
        // A thin slab over the window and its shadow.
        float slab_ = step(abs(q0.x - mid.x), .5 * w + .22) * smoothstep(.09 + fw.y, .09, abs(q0.y - hi.y - .2));
        wall = mix(wall, rimC * 1.06, slab_);
        wall *= 1. - .42 * step(abs(q0.x - mid.x), .5 * w + .2) * smoothstep(hi.y + .11, hi.y + .02, q0.y) * step(hi.y - .35, q0.y) * uDay * detail_;
      } else if (sur == 3.) {
        float leaf = step(0., out_.x) * step(out_.x, .46) * step(out_.y, .02);
        wall = mix(wall, trim_ * mix(.85, .6 + .4 * stripe(q0.y / .09, .62, fw.y / .09), detail_), leaf);
      } else if (arched > 1.5) {
        // Bands follow the arch.
        float hw = .5 * w, sp = hi.y - (many > 1.5 ? .5 * (hi.x - lo.x) : hw);
        float a = many > 1.5 ? step(ring, broad) : arch(q0, mid.x, hw + broad, sp, 0., max(px, .01)) * step(lo.y - broad, q0.y);
        wall = mix(wall, rimC, a);
      } else {
        float a = smoothstep(broad + fw.x, broad, ring);
        // Light catches the upper edge of the frame, shade lies below it.
        float edge_ = smoothstep(broad, broad - .05, ring);
        wall = mix(wall, rimC * mix(1., mix(q0.y > mid.y ? 1.1 : .72, 1., edge_), detail_), a);
        if (sur < 1.5) wall = mix(wall, rimC * 1.05, step(abs(q0.x - mid.x), .5 * w + .22) * smoothstep(.06 + fw.y, .06, abs(q0.y - lo.y + broad)));
      }
    }
    wall *= mix(.86, 1., smoothstep(.28, .34, v));`;

/** Doors, garages and the shaded space behind open arches. */
export const homeOpenings = /* glsl */ `
    float shape_ = mod(ways, 8.), code = fit.w, gx = mod(code, 16.) / 16. * L, gs = mod(floor(code / 16.), 4.), gopen = mod(floor(code / 64.), 2.);
    float dx = mod(floor(code / 128.), 32.) / 32. * L, dk = mod(floor(code / 4096.), 4.), dt = floor(code / 16384.);
    float bow = floor(gt / 64.);
    vec3 leafC = dt < .5 ? vec3(.105, .048, .024) : dt < 1.5 ? vec3(.26, .15, .075) : dt < 2.5 ? vec3(.6, .58, .53) : vec3(.03, .031, .034);
    if (mod(floor(ways / 64.), 4.) == 3.) trim_ = HOME[int(mod(kind, 16.))];
    vec3 edgeC = mix(trim_, base, .35) * dust;
    // After sunset lamps and stairs come on house by house, see awake in shaders.ts.
    float up_ = awake(1., hash12(vec2(seed, 7.7)));
    if (dk == 2. && gx == 0. && dx > 0. && H > S * 1.7) {
      // A stair window through both storeys, with bars at every half landing.
      vec2 q; float w = min(1.5, L - .8);
      vec2 a = vec2(dx - .5 * w, 1.5), b = vec2(dx + .5 * w, 2. * S - .9);
      vec3 h = hole(vec2(u, v), vec2(L, 50.), a, b, .2, 0., Vt, Lt, fw, near, q);
      float x0 = (u - dx) / (.5 * w), round_ = shape_ == 3. ? 2. : 0.;
      float o = h.x * mix(1., smoothstep(px, -px, v - b.y + lintel(round_, x0, w)), near);
      float ring = max(abs(u - dx) - .5 * w, max(a.y - v, v - b.y + lintel(round_, x0 * .92, w)));
      face = mix(face, edgeC, (1. - o) * step(ring, .16) * step(0., ring));
      float bars = max(stripe((q.x - a.x) / (w * .5) + .03, .06, fw.x / w * 2.), stripe((q.y - a.y) / 1.1 + .03, .06, fw.y / 1.1));
      vec3 in_ = mix(mix(gbody * 1.3, frameC, bars * near), wall * .55, h.y);
      face = mix(face, in_, o); gm = mix(gm, (1. - bars * near) * (1. - h.y), o);
      glint = mix(glint, early(vec3(1., .74, .46)) * up_ * uNight * .35 * (1. - bars), o); Ng = N;
    } else if (code > .5 && v < S && gx + dx > 0.) {
      vec2 q, all_ = vec2(L, 50.);
      if (gx > 0.) {
        float w = gs < .5 ? 2.7 : gs < 1.5 ? 3.3 : gs < 2.5 ? 5. : 5.8;
        float top = min(gopen > .5 ? 3.05 : 2.6, S - .5), dep = gopen > .5 ? 5. : .24;
        vec2 a = vec2(gx - .5 * w, -.02), b = vec2(gx + .5 * w, top);
        vec3 h = hole(vec2(u, v), all_, a, b, dep, 0., Vt, Lt, fw, near, q);
        float x0 = (u - gx) / (.5 * w), cut_ = top - lintel(bow, x0, w);
        float o = h.x * mix(1., smoothstep(px, -px, v - cut_), near);
        float band_ = (1. - o) * step(abs(x0) * .5 * w, .5 * w + .16) * step(v, top + .16 - lintel(bow, x0 * .94, w)) * step(v, S);
        face = mix(face, edgeC, band_ * step(.5, bow));
        vec3 in_;
        if (gopen > .5) {
          // Under the arch: paving, slatted light, the back wall with a door.
          float back_ = 1. - h.y;
          float in_deep = clamp(v * -Vt.z / max(-Vt.y, .02) / dep, 0., 1.);
          vec3 floor_ = vec3(.27, .235, .2) * (.85 + .2 * g3.r) * mix(1., .42, sqrt(in_deep)), over = wall * .34;
          vec3 far_ = wall * .5 * (.75 + .25 * smoothstep(0., 2.5, q.y));
          float leaf = step(abs(q.x - gx + .22 * w), .5) * step(q.y, 2.15);
          far_ = mix(far_, leafC * .7, leaf);
          in_ = mix(q.y < .03 ? floor_ : q.y > top - .03 ? over : wall * .42, far_, back_);
          float beam = step(.5, bow) * step(.5, fract((q.x + q.y * .6) / .42)) * back_ * step(.5, h.z);
          in_ *= mix(.62, 1.25, h.z * (1. - .5 * beam));
          glint += o * in_ * early(vec3(1., .74, .46)) * up_ * uNight * .55;
          glint += o * in_ * uDay * .1;
        } else {
          // A sectional door: four wide panels.
          vec3 leaf = dt > 1.5 && dt < 2.5 || dt < .5 && mod(floor(gt / 16.), 4.) < .5 ? vec3(.62, .6, .55) : leafC;
          float t = q.y / (top / 5.);
          in_ = leaf * (.88 + .12 * stripe(t, .93, fw.y / (top / 5.))) * (.86 + .14 * g3.r);
          in_ *= 1. - .35 * near * (1. - stripe(t + .02, .965, fw.y / (top / 5.)));
          in_ = mix(in_, wall * .55, h.y) * mix(.6, 1., h.z);
        }
        face = mix(face, in_, o); gm *= 1. - o;
        if (o > .5) { gRough = .7; gMetal = 0.; }
      }
      if (dx > 0.) {
        float w = dk == 3. ? 2.8 : dk == 1. ? 1.9 : dk == 2. ? 1.35 : 1.45;
        float top = min(dk == 1. ? 3.1 : dk == 3. ? 2.5 : dk == 2. ? 2.75 : 2.55, S - .4), dep = dk == 2. ? 5. : .22;
        vec2 a = vec2(dx - .5 * w, -.02), b = vec2(dx + .5 * w, top);
        vec3 h = hole(vec2(u, v), all_, a, b, dep, 0., Vt, Lt, fw, near, q);
        float round_ = dk == 1. || (dk == 2. && bow > .5) ? 2. : 0.;
        float x0 = (u - dx) / (.5 * w), o = h.x * mix(1., smoothstep(px, -px, v - top + lintel(round_, x0, w)), near);
        float ring = max(abs(u - dx) - .5 * w, v - top + lintel(round_, x0 * .9, w));
        if (dk < 2.5) face = mix(face, edgeC, (1. - o) * step(ring, .17) * step(.0, ring));
        vec3 in_; float g = 0.;
        float x = q.x - dx;
        if (dk == 2.) {
          in_ = mix(wall * .4, wall * .3, 1. - h.y) * mix(.7, 1.2, h.z);
          glint += o * in_ * early(vec3(1., .74, .46)) * up_ * uNight * .5;
        } else if (dk == 3.) {
          float bars = max(stripe((q.x - a.x) / 1.4 + .02, .04, fw.x / 1.4), step(min(min(q.x - a.x, b.x - q.x), b.y - q.y), .06));
          in_ = mix(gbody + vec3(.03, .026, .02), frameC, bars * near); g = 1. - bars * near;
        } else {
          // Panelled leaves; glass beside or above them.
          float half_ = dk == 1. ? .82 : .5, high = 2.15;
          float leaf = step(abs(x), half_) * step(q.y, high);
          vec2 k = vec2(dk == 1. ? abs(abs(x) - .41) : abs(x), q.y);
          vec2 f = vec2(k.x / (dk == 1. ? .29 : .36), (fract(k.y / .72) - .5) / .4);
          float panel = step(max(abs(f.x), abs(f.y)), 1.);
          vec3 wood = leafC * (.8 + .4 * g4.r) * mix(1., .78, panel * near) * (1. - .6 * near * step(abs(max(abs(f.x), abs(f.y)) - 1.), .06));
          if (dk == 1.) wood *= 1. - .6 * step(abs(x), .012) * near;
          float bars = max(step(abs(abs(x) - half_ - .03), .035), step(abs(q.y - high - .03), .035));
          in_ = mix(mix(gbody * 1.4, frameC, bars), wood, leaf); g = (1. - leaf) * (1. - bars);
          in_ = mix(in_, vec3(.5, .42, .24), near * step(length(vec2(x - half_ + .1, q.y - 1.05)), .035));
          // The lamp beside the door.
          glint += face * early(vec3(1., .7, .4)) * up_ * uNight * .8 * exp(-2.2 * length(vec2(abs(u - dx) - .5 * w - .3, v - 2.1)));
        }
        in_ = mix(in_, wall * .55, h.y) * mix(.6, 1., h.z);
        face = mix(face, in_, o);
        gm = mix(gm, g * (1. - h.y), o); Ng = N;
        glint += o * g * (1. - h.y) * early(vec3(1., .72, .42)) * uNight * .5 * awake(step(.4, hash12(vec2(seed, 3.1))), hash12(vec2(seed, 9.7)));
      }
    }`;

/** Sheds and workshops, see halls.ts for the numbers. */
export const hallFace = /* glsl */ `
    float clad = mod(ways, 4.), leaf = mod(floor(ways / 4.), 4.), panes = mod(floor(ways / 16.), 8.);
    vec3 footC = TRIM[int(gcode)], bandC = TRIM[int(mod(kind, 16.))];
    float bandAt = floor(kind / 16.), footH = mod(fit.w, 64.) * .1, bandH = mod(floor(fit.w / 64.), 32.) * .1, opens = floor(fit.w / 2048.);
    float dw = min(mod(fit.z, 256.) * .05, .5 * B - .3), dh = min(floor(fit.z / 256.) * .1, H - .4);
    float x = p.x - (c + .5) * B, some = n > .5 ? 1. : 0.;
    // Showrooms have their yard doors and small windows on the other sides.
    if (panes == 3. && opens < .5) { panes = 2.; leaf = 1.; dw = min(1.8, .5 * B - .3); dh = min(3.6, H - .4); }
    glassOf(clad > 2.5 ? 2. : 1., gbody, coat, f0);
    if (clad < .5) face *= mix(.92, .8 + .28 * stripe(u / .3, .5, fw.x / .3), smoothstep(.3, .1, px));
    else if (clad < 1.5) face *= 1. + .1 * some * stripe((p.x + .18) / B, .36 / B, fw.x / B) - .12 * stripe(v / 3.2, .03, fw.y / 3.2);
    else face *= 1. - .3 * max(stripe(v / 1.05, .025, fw.y / 1.05), stripe(u / 5.4, .006, fw.x / 5.4));
    face = mix(face, bandC * dust, step(.5, bandAt) * (bandAt < 1.5 ? smoothstep(-fw.y, fw.y, v - H + bandH) * step(v, H + .02) : stripe((v - (bandAt < 2.5 ? footH : H * .6)) / 60., bandH / 60., fw.y / 60.)));
    face = mix(face, footC * dust * (clad < .5 ? 1. - .12 * stripe(v / .2, .1, fw.y / .2) : 1.), smoothstep(fw.y, -fw.y, v - footH) * step(.05, footH));
    // Panes: a strip under the eaves, small squares high up, or glass fronts.
    float o = 0., bars = 0.;
    bool door = leaf > .5 && some > .5 && (opens > .5 || he > .8);
    if (clad > 2.5) { o = step(.25, v) * step(v, H - .9); bars = max(stripe(u / 1.6, .04, fw.x / 1.6), stripe(v / 2.4, .03, fw.y / 2.4)); }
    else if (panes == 1. && L > 3.) { o = step(H - 2.1, v) * step(v, H - 1.2) * step(.6, u) * step(u, L - .6); bars = stripe(u / 1.2, .06, fw.x / 1.2); }
    else if (panes == 2. && some > .5) { float a = abs(abs(x) - B * .25), m = min(H - 1.2, max(dh + 1.1, 4.)); o = step(a, .55) * step(abs(v - m), .4); bars = max(step(.5, a), step(.35, abs(v - m))); }
    else if (panes == 3. && some > .5 && opens > .5) { o = step(abs(x), .5 * B - .3) * step(.3, v) * step(v, min(4.2, H - 1.)); bars = max(stripe((x + .5 * B) / 1.5, .05, fw.x / 1.5), step(abs(v - 3.1), .05)); }
    bars *= smoothstep(.4, .1, px);
    face = mix(face, mix(gbody * 1.4, vec3(.3, .31, .31), bars), o); gm = o * (1. - bars);
    glint += gm * early(vec3(.9, .95, 1.)) * uNight * .12 * awake(step(.7, hash12(vec2(c, seed + 2.))), hash12(vec2(c, seed + 5.)));
    if (door && ways > 127.5) {
      // A board with a line of letters, every tenant in another colour.
      vec2 b = vec2(x, v - dh - .85); float w = min(dw + .5, .5 * B - .15), pick = hash12(vec2(c, seed + 21.));
      vec3 tint = pick < .2 ? vec3(.02, .09, .3) : pick < .38 ? vec3(.42, .03, .03) : pick < .5 ? vec3(.02, .2, .09) : pick < .62 ? vec3(.6, .35, .03) : pick < .8 ? vec3(.62, .62, .6) : vec3(.05);
      float on = step(abs(b.x), w) * step(abs(b.y), .42) * step(v, H + .6);
      float text_ = step(abs(b.y), .15) * step(abs(b.x), w * .72) * step(.32, hash12(vec2(floor(b.x / .13), c + seed))) * smoothstep(.1, .02, px);
      face = mix(face, mix(tint, dot(tint, vec3(.33)) > .3 ? vec3(.05, .1, .3) : vec3(.75), text_ + .12 * smoothstep(.02, .1, px)), on);
      gm *= 1. - on; glint += on * face * uNight * .8;
    }
    if (door) {
      float ax = smoothstep(fw.x, -fw.x, abs(x) - dw) * smoothstep(fw.y, -fw.y, v - dh);
      vec3 shutter = trim_ * (leaf < 1.5 ? .74 + .28 * stripe(v / .14, .6, fw.y / .14) : .9 - .3 * step(abs(x), .03));
      float up = step(.84, hash12(vec2(c + 7., seed))) * (leaf < 1.5 ? step(v, dh * .72) : step(0., x));
      shutter = mix(shutter, vec3(.028, .026, .024) * (1. + .8 * v), up);
      face = mix(face, shutter * dust, ax); gm *= 1. - ax;
      face = mix(face, vec3(.11), max(step(abs(abs(x) - dw - .05), .06) * step(v, dh), step(abs(x), dw + .1) * step(abs(v - dh), .08)));
      float man = step(abs(x - dw - 1.), .45) * step(v, 2.1) * step(dw + 1.6, .5 * B);
      face = mix(face, vec3(.16, .2, .24), man);
      glint += face * early(vec3(1., .8, .52)) * awake(1., hash12(vec2(c, seed + 8.))) * uNight * 1.6 * exp(-1.1 * length(vec2(x * .6, v - dh - .5))) + up * ax * early(vec3(1., .86, .62)) * uNight * .3;
    }
`;
