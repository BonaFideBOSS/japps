// Surfaces of old Dubai: hand-spread plaster over coral stone, lanes laid with
// flagstones of every shape, beds full of petunias. marina-walk-skin.ts puts
// `oldSurfaces` into the one material that all hand-made models share.
import type { Finish } from "./coat";

const KIND = { lanes: 120, plaster: 121, bed: 122 };

const rgb = (hex: string) => {
  const v = Number.parseInt(hex.slice(1), 16);
  return [v >> 16, (v >> 8) & 255, v & 255];
};

/** Flat stones without a right angle; `size` is about how wide they are. */
export const flagstones = (
  hex: string,
  other: string,
  size = 0.42,
  glow = 0.2,
): Finish => ({
  color: [...rgb(hex), KIND.lanes],
  tint: [...rgb(other), Math.round(glow * 255)],
  grid: [Math.round(size * 100), 0, 0, 0],
});

/**
 * Plaster put on by hand. `foot` metres of coral stone show at its foot, and
 * `rough` says how coarse the coat is.
 */
export const plaster = (
  hex: string,
  { foot = 0, rough = 0.5, glow = 0.35, stones = "#b59a76" } = {},
): Finish => ({
  color: [...rgb(hex), KIND.plaster],
  tint: [...rgb(stones), Math.round(glow * 255)],
  grid: [Math.round(foot * 50), Math.round(rough * 255), 0, 0],
});

/** A bed in bloom: `share` of what shows are flowers. */
export const bed = (leaves: string, flower: string, share = 0.7): Finish => ({
  color: [...rgb(leaves), KIND.bed],
  tint: [...rgb(flower), 0],
  grid: [Math.round(share * 255), 0, 0, 0],
});

/** One more branch for the shader of marina-walk-skin.ts. */
export const oldSurfaces = /* glsl */ `
    if (kind_ < 121.5) {
      // Stones of many shapes: the nearest and second nearest of loose points.
      bool lane = kind_ < 120.5;
      vec2 at = lane ? vWorldP.xz : vAt;
      float size = lane ? max(vGrid.x * 2.55, .05) : .27, foot = vGrid.x * 5.1, show = 1. - smoothstep(.12, .6, px / size);
      float h = vAt.y + (g1.g - .5) * .5, bare = lane ? 1. : smoothstep(foot + .06, foot - .06, h) * step(.01, foot);
      vec3 stones = mix(base, tint, .5);
      if (bare > .01) {
        vec2 q = at / size + (noise4(at * 2.3).rg - .5) * .5, c = floor(q), f = fract(q), id = c;
        float d1 = 9., d2 = 9.;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          vec2 g = vec2(i, j), r = g + vec2(hash12(c + g + 3.), hash12(c + g + 57.)) * .86 - f;
          float d = lane ? length(r) : max(abs(r.x) * .8, abs(r.y) * 1.25);
          if (d < d1) { d2 = d1; d1 = d; id = c + g; } else if (d < d2) d2 = d;
        }
        float h1 = hash12(id + 11.), h2 = hash12(id * 1.3 + 5.);
        float gap = mix(.86, smoothstep(.0, lane ? .12 : .2, d2 - d1), show);
        stones = mix(base, tint, mix(.36, .85 * smoothstep(.45, 1.05, h1), show)) * mix(1., .8 + .36 * h2, show);
        stones *= (lane ? .62 : .5) + (lane ? .38 : .5) * gap;
      }
      if (lane) {
        base = stones * (.86 + .16 * g0.r + .08 * g1.r) * (.92 + .14 * fine);
        gRough = .62;
        gGlow += base * WARM * vTint.a * uNight * (.4 + .6 * g0.g);
      } else {
        // Trowel marks run up and down; rain has washed streaks below the roof.
        float rough = vGrid.y, side = 1. - smoothstep(.01, .07, px);
        vec2 p = vAt * vec2(13., 8.), e = vec2(.09, -.13);
        float lump = noise4(p).r * .65 + noise4(p * 4.7).g * .35, lit_ = noise4(p + e * 2.4).r * .65 + noise4(p * 4.7 + e * 3.).g * .35;
        float streak = noise4(vec2(vAt.x * 1.3, vAt.y * .1)).b, blot = noise4(vAt * .37 + 3.7).g;
        vec3 wall = base * (.9 + .13 * g0.r + .12 * (blot - .5));
        wall *= 1. + clamp((lump - lit_) * 1.1, -.17, .17) * rough * side;
        wall *= mix(1., .88 + .24 * noise4(vAt * 21.).r, rough * side * .8);
        wall *= 1. - .08 * smoothstep(.55, .85, streak);
        wall = mix(wall, wall * vec3(.86, .82, .78), smoothstep(.9, .0, vAt.y) * .55);
        base = mix(wall, stones * (.9 + .16 * fine), bare);
        gRough = .92;
        gGlow += base * WARM * vTint.a * uNight * (.14 + .5 * exp(-max(vAt.y, 0.) * .32)) * (.6 + .5 * g0.g);
      }
    } else {
      // Petunias: heads of 5 cm over leaves, each a little brighter or darker.
      vec2 at = vWorldP.xz + vWorldP.y * vec2(.62, -.47), q = at / .055 + (noise4(vWorldP.xz * 7.).rg - .5) * 2., f = fract(q) - .5, c = floor(q);
      float show = smoothstep(.05, .015, px), h1 = hash12(c), thick = clamp(vGrid.x + (noise4(vWorldP.xz * .9).r - .5) * .9, .08, 1.);
      float on = mix(thick * .8, step(h1, thick) * smoothstep(.56, .4, length(f)), show);
      vec3 leaves = base * (.45 + .8 * noise4(vWorldP.xz * 13.).g), bloom = tint * (.7 + .5 * hash12(c + 9.)) * (.8 + .3 * g1.r);
      base = mix(leaves, bloom, on);
      gRough = 1.;
      gGlow += base * WARM * .08 * uNight;
    }`;
