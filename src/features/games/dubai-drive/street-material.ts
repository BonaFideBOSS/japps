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
      vertexHead: `
attribute vec4 aMat; attribute vec2 aUv;
varying vec4 vMat; varying vec2 vPlace; varying vec3 vSpot, vEye;`,
      vertexMain: `vMat = vec4(aMat.rgb, floor(aMat.a * 255. + .5)); vPlace = aUv; vSpot = position; vEye = cameraPosition - modelMatrix[3].xyz;`,
      fragmentHead: `varying vec4 vMat; varying vec2 vPlace; varying vec3 vSpot, vEye;
uniform sampler2D uAtlas;
vec2 grainN = vec2(0.); float bump = 0.;
${asphalt}${paving}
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
if (code < .5) { c *= .92 + .12 * mid.r; gRough = .55; }
else if (code < 1.5) { gRough = .42; gMetal = .55; c *= .9 + .16 * mid.r; }
else if (code < 3.5) {
  // Precast kerbs, one metre long.
  float block = floor(q.x), e = min(fract(q.x), 1. - fract(q.x));
  float gap = joint(e, .006, dq.x);
  if (code > 2.5) c = mix(vec3(.022), vec3(.62, .61, .58), stripe(q.x * .5, .5, dq.x * .5));
  else c *= .9 + .2 * hash12(vec2(block, 3.));
  c *= (.82 + .3 * mid.r) * (1. + (fine.r - .5) * .3 * fineOn);
  // Tyres and dust darken the foot.
  c *= 1. - .3 * smoothstep(.12, .2, q.y) * broad.g;
  c *= 1. - .65 * gap;
} else if (code < 5.5) {
  c *= (.84 + .26 * broad.r) * (.92 + .16 * mid.g) * (1. + (fine.r - .5) * .22 * fineOn);
  float e = abs(fract(q.x / 6. + .5) - .5) * 6.;
  c *= 1. - .5 * joint(e, .012, dq.x);
  // Rain streaks.
  c *= 1. - .16 * smoothstep(.55, .9, noise4(vec2(q.x * 2.3, q.y * .09)).r);
} else if (code < 6.5) {
  // Retaining walls of stone-coloured precast panels with a fluted field.
  vec2 size = vec2(2.4, 1.6), k = q / size, f = fract(k);
  vec2 e = min(f, 1. - f) * size;
  float d = min(e.x, e.y);
  float field = smoothstep(.12, .15, d);
  float rib = stripe(q.x / .16, .55, dq.x / .16);
  c *= (.88 + .2 * hash12(floor(k))) * (.88 + .22 * mid.r) * (1. + (fine.r - .5) * .25 * fineOn);
  c *= 1. - field * .26 * (1. - rib) * smoothstep(.12, .03, dq.x);
  c *= 1. - .6 * joint(d, .014, max(dq.x, dq.y));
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
    float leaf = smoothstep(.36, .56, broad.r * .55 + mid.r * .45);
    vec3 soil = mix(vec3(.4, .31, .2), vec3(.31, .24, .16), mid.g);
    vec3 green = mix(vec3(.07, .115, .03), vec3(.125, .175, .05), mid.b);
    c = mix(soil, green, leaf) * (.75 + .5 * mix(.5, fine.r, fineOn));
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
  float on = q.x;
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
diffuseColor = vec4(c, alpha);
gGlow += code > 19.5 ? vec3(0.) : vec3(1., .74, .46) * c * uNight * .22;`,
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
