// What the walls of light show: seven short films without names, brands or people.
// Everything is worked out for each point from the clock, so that no picture has to
// be loaded. `q` runs over the wall, its shorter side is one long; `size` is the wall.

/** `filmAt(q, size, t, own)`; `own` tells one wall and one turn from the next. */
export const films = /* glsl */ `
float chance(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
/** Strong colours that go well together, as advertising likes them. */
vec3 tone(float n) {
  float k = floor(mod(n, 8.));
  return k < 1. ? vec3(.93, .12, .16) : k < 2. ? vec3(.02, .2, .62) : k < 3. ? vec3(1., .62, .06) : k < 4. ? vec3(.0, .5, .47)
    : k < 5. ? vec3(.5, .09, .5) : k < 6. ? vec3(1., .33, .28) : k < 7. ? vec3(.05, .07, .16) : vec3(.96, .86, .7);
}
/** Dunes that drift past each other under a low sun. */
vec3 dunes(vec2 q, vec2 size, float t, float own) {
  float y = q.y / size.y;
  vec3 c = mix(vec3(1., .5, .2), vec3(.2, .08, .32), smoothstep(.3, 1., y));
  float d = length(q - vec2(size.x * (.3 + .4 * chance(own)), size.y * .6 + .06 * sin(t * .19)));
  c = mix(c, vec3(1., .88, .55), smoothstep(.172, .165, d)) + vec3(.8, .3, .08) * exp(-d * 3.4) * .5;
  for (int i = 0; i < 5; i++) {
    float k = float(i), x = q.x * (1.1 + k * .38) + t * (.018 + .02 * k) + k * 3.1 + own;
    float edge = size.y * (.56 - .115 * k) + .07 * sin(x * 1.7) + .034 * sin(x * 3.9 + k);
    vec3 sand = mix(vec3(.96, .47, .17), vec3(.2, .05, .12), k / 4.) * (.72 + .6 * smoothstep(edge - .2, edge, q.y));
    c = mix(c, sand, smoothstep(.005, -.005, q.y - edge));
  }
  return c;
}
/** A town at night: rows of towers slide past, their windows go on and off. */
vec3 skyline(vec2 q, vec2 size, float t, float own) {
  float y = q.y / size.y;
  vec3 c = mix(vec3(.46, .13, .34), vec3(.02, .03, .13), smoothstep(.0, .75, y));
  for (int i = 0; i < 3; i++) {
    float k = float(i), wide = .13 - .025 * k, x = q.x + t * (.014 + .022 * k) + k * 7. + own * 13., id = floor(x / wide), f = fract(x / wide);
    float r = chance(id + k * 31.), high = size.y * (.24 + .56 * r * r) * (1.05 - .24 * k);
    // Some end in a needle, some step back at the top.
    float body = max(step(q.y, high) * step(.07, f) * step(f, .93), max(step(q.y, high + .07) * step(.28, f) * step(f, .72), step(.72, r) * step(q.y, high + .22) * step(abs(f - .5), .03)));
    vec2 g = vec2(f * 5., q.y / .034), cell = floor(g), h = fract(g);
    float lit = step(.52, chance(cell.x * 3.1 + cell.y * 7.7 + id * 1.3 + floor(t * .12 + r) * .7)) * step(.22, h.x) * step(h.x, .8) * step(.3, h.y) * step(q.y, high - .02);
    vec3 wall = mix(vec3(.1, .09, .3), vec3(.02, .02, .06), k * .5);
    c = mix(c, wall + lit * mix(vec3(1., .72, .32), vec3(.5, .8, 1.), step(.8, r)) * (.35 + .3 * k), body);
  }
  return c;
}
/** Folds of silk in two colours. */
vec3 silk(vec2 q, vec2 size, float t, float own) {
  float a = q.x * 1.25 + q.y * .85, w = sin(a * 1.9 + t * .33 + own * 6. + 1.3 * sin(q.y * 2.1 - t * .2)), v = sin(a * 4.6 - t * .46 + 2.2 * w + q.y * 2.7);
  vec3 c = mix(tone(own * 8.), tone(own * 8. + 3.), .5 + .5 * w) * (.32 + .75 * smoothstep(-1., 1., v));
  return c + vec3(.5, .46, .42) * pow(max(v, 0.), 14.);
}
/** Stars of eight points, laid like tiles; a gleam of gold runs over them. */
vec3 stars(vec2 q, vec2 size, float t, float own) {
  float a = .5 * own + .05 * t, c0 = cos(a), s0 = sin(a);
  vec2 g = mat2(c0, s0, -s0, c0) * (q - size * .5) * (2.7 + .35 * sin(t * .21)), f = abs(fract(g) - .5), e = .5 - f;
  float star = min(max(f.x, f.y), (f.x + f.y) * .7071), other = min(max(e.x, e.y), (e.x + e.y) * .7071);
  float px = max(fwidth(g.x), fwidth(g.y)), line = smoothstep(.016 + px, .006, abs(star - .3)) + smoothstep(.016 + px, .006, abs(other - .3)) + smoothstep(.012 + px, .004, abs(star - .17));
  vec3 ground = mix(tone(own * 8. + 1.) * .4, tone(own * 8. + 1.) * .12, smoothstep(.29, .31, star)) + tone(own * 8. + 5.) * .3 * step(star, .17);
  float gleam = pow(.5 + .5 * sin((q.x + q.y) * 1.7 - t * .8), 9.);
  return ground + min(line, 1.) * (vec3(.75, .46, .13) + vec3(1., .85, .5) * gleam * 1.1);
}
/** Clear water over sand, seen from above, and a wave that runs up. */
vec3 lagoon(vec2 q, vec2 size, float t, float own) {
  vec2 p = q * 3.4 + own * 9.; float net_ = 0.;
  for (int i = 0; i < 3; i++) {
    p += vec2(sin(p.y * 1.7 + t * .5), cos(p.x * 1.6 - t * .42)) * .45;
    net_ += abs(sin(p.x + p.y * .6)) * abs(cos(p.y - p.x * .5));
  }
  float shore = size.y * (.2 + .05 * sin(t * .55)) + .05 * sin(q.x * 2.3 + own) + .02 * sin(q.x * 6.1 + t * .3), deep = smoothstep(shore, size.y, q.y);
  vec3 c = mix(vec3(.2, .85, .76), vec3(0., .24, .5), deep) + vec3(.5, .7, .6) * pow(1. - net_ / 3., 5.) * (1. - deep * .6);
  c = mix(vec3(.96, .8, .56) * (.86 + .14 * smoothstep(shore - .2, shore, q.y)), c, smoothstep(shore - .004, shore + .03, q.y));
  return mix(c, vec3(1.), smoothstep(.035, .0, abs(q.y - shore - .012)) * .9);
}
/** A golden ring that turns in the dark while lights drift behind it. */
vec3 ring(vec2 q, vec2 size, float t, float own) {
  vec2 d = q - size * .5; vec3 c = mix(vec3(.09, .02, .07), vec3(.01, .01, .02), min(length(d), 1.));
  for (int i = 0; i < 8; i++) {
    float k = float(i) + own * 17.; vec2 at = vec2(fract(chance(k) + t * .008 * (1. + chance(k + 5.))) * (size.x + .4) - .2, chance(k + 2.) * size.y);
    c += mix(vec3(1., .5, .2), vec3(.6, .2, 1.), chance(k + 3.)) * .11 * smoothstep(.16, .145, length(q - at) * (.8 + chance(k + 4.)));
  }
  float turn = .3 + .7 * abs(cos(t * .23 + own)); d.x /= turn;
  float r = length(d), band = smoothstep(.045, .034, abs(r - .32)), ang = atan(d.y, d.x), shine = pow(.5 + .5 * cos(ang * 2. - t * .9), 10.), edge = smoothstep(.02, .042, abs(r - .32));
  return c + band * (mix(vec3(.62, .33, .07), vec3(.24, .1, .02), edge) + vec3(1.2, .95, .55) * shine) + vec3(1., .7, .35) * .25 * shine * exp(-abs(r - .32) * 9.);
}
/** Quarter circles that turn from one pattern into the next. */
vec3 tiles(vec2 q, vec2 size, float t, float own) {
  vec2 g = (q - size * .5) * 2.2 + 50., id = floor(g), f = fract(g) - .5;
  float r = chance(id.x * 7.3 + id.y * 3.1 + own), beat = t * .34 + r * 4., a = (floor(beat) + smoothstep(.0, .22, fract(beat)) + floor(r * 4.)) * 1.5708;
  f = mat2(cos(a), sin(a), -sin(a), cos(a)) * f + .5;
  float px = max(fwidth(g.x), fwidth(g.y)), round_ = smoothstep(px, -px, length(f) - .98), in_ = smoothstep(px, -px, length(f) - .5);
  float k = floor(own * 8.), n = floor(r * 3.);
  return mix(mix(tone(k + n), tone(k + 2. + n), round_), tone(k + 5. + n), in_ * step(.4, r));
}
vec3 filmAt(float film, vec2 q, vec2 size, float t, float own) {
  return film < 1. ? dunes(q, size, t, own) : film < 2. ? silk(q, size, t, own) : film < 3. ? skyline(q, size, t, own) : film < 4. ? stars(q, size, t, own)
    : film < 5. ? lagoon(q, size, t, own) : film < 6. ? ring(q, size, t, own) : tiles(q, size, t, own);
}`;
