// Ground, roads, water and sky. Buildings live in facade.ts.
import * as THREE from "three";
import { detailShader } from "./detail";
import { mirror } from "./facade";
import { reliefShader } from "./relief";
import { threeSided } from "./rock";
import {
  grade,
  graded,
  noise,
  patch,
  shared,
  sky,
  uniformsHead,
} from "./shaders";
import { stillWater } from "./still-water";

export {
  buildingMaterial,
  fitRange,
  railMaterial,
  skylineMaterial,
} from "./facade";
export { roadMaterial } from "./road-material";
export { shared } from "./shaders";

const water = /* glsl */ `
uniform highp sampler2D uWaves;
${stillWater}
vec2 slopeOf(vec2 p) { return texture2D(uWaves, p).rg - .502; }
// Swell, wind waves and ripples, each turned and scaled so that no pattern
// ever lines up. Mip-maps flatten each before it could shimmer; calm_ tells
// how much slope was lost that way, which widens the sun's glitter instead.
float calm_ = 0.;
vec3 waves(vec2 p, float t, float dist) {
  p += (noise4(p * .021).rg - .5) * 5.;
  vec2 q = mat2(.82, .57, -.57, .82) * p, r = mat2(.36, -.93, .93, .36) * p, s = mat2(.7, .714, -.714, .7) * p, u = mat2(-.51, .86, -.86, -.51) * p;
  // Gusts roughen patches; far out only a gentle swell remains visible.
  float gust = .62 + .76 * noise4(p * .0061 + t * .01).r;
  vec2 w = slopeOf(p * .0037 + vec2(t * .0021, t * .0013)) * .1 * smoothstep(6000., 900., dist);
  w += slopeOf(q * .0191 + vec2(-t * .0061, t * .0043)) * .1 * smoothstep(2600., 250., dist) * gust;
  w += slopeOf(r * .083 + vec2(t * .017, -t * .013)) * .15 * smoothstep(700., 60., dist) * gust;
  w += slopeOf(s * .31 + vec2(t * .043, t * .031)) * .11 * smoothstep(160., 14., dist) * (.3 + gust);
  w += slopeOf(u * 1.07 + vec2(-t * .09, t * .11)) * .075 * smoothstep(46., 5., dist) * (.3 + gust);
  calm_ = smoothstep(5., 400., dist);
  return normalize(vec3(w.x, 1., w.y));
}
// The satellite sees what comes out of the water: turquoise over sand, blue
// off shore, green in the creek and the marina. Only its haze is taken out.
vec3 seaColor(vec3 photo) {
  float l = dot(photo, vec3(.33));
  vec3 c = max(photo - vec3(.006, .004, .004), .002) * vec3(.7, 1.2, 1.45);
  c = mix(vec3(dot(c, vec3(.33))), c, 1.12);
  return max(c, vec3(.004, .018, .026)) * (1. - .45 * smoothstep(.14, .4, l));
}
vec3 seaLight(vec3 sea, vec3 V, vec3 n, float dist) {
  vec3 R = reflect(V, n); R.y = abs(R.y) + .01;
  // Unresolved waves tilt towards the viewer: the mirror weakens and shows
  // the bluer sky higher up.
  float far_ = smoothstep(20., 1500., dist), facing = clamp(dot(-V, n), 0., 1.);
  float fres = .02 + mix(.74, .5, far_) * pow(1. - mix(facing, max(facing, .2), .85), 5.);
  R.y += .09 + .16 * far_;
  vec3 s = skyColor(normalize(R));
  // Light that went into the water comes out of the thin backs of the waves.
  float thin = clamp(dot(n.xz, -normalize(uSun.xz + 1e-4)) * 2.2, 0., 1.) * max(dot(V, uSun), 0.);
  vec3 c = sea * (.42 + .8 * max(uSun.y, 0.)) * (1. + thin * 1.3) * uDay * (1. - fres) + s * fres;
  // Glitter: sharp sparks close by, a broad shining path far away.
  float tight = mix(1500., 130., calm_), spark = pow(max(dot(normalize(R), uSun), 0.), tight) * mix(26., 2.4, calm_);
  return c + uSunColor * spark * (1. - uNight);
}
`;

/** The photo has a camera's contrast; sand must stay darker than white walls. */
const reading = /* glsl */ `
vec3 readPhoto(vec4 t) {
  vec3 c = pow(t.rgb, vec3(2.2));
  float l = dot(c, vec3(.33));
  return max(mix(vec3(l), c, 1.08), 0.) * .92;
}`;

/** Low-resolution photo of the whole emirate, continued to the horizon. */
export function horizonMaterial(photo: THREE.IUniform<THREE.Texture | null>) {
  return patch(new THREE.MeshStandardMaterial(), "dubai-horizon", {
    uniforms: { uPhoto: photo },
    vertexHead: "varying vec2 vMap; varying vec3 vWorldP;",
    vertexMain:
      "vMap = uv; vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;",
    fragmentHead: `varying vec2 vMap; varying vec3 vWorldP; uniform sampler2D uPhoto;\n${water}${reading}`,
    color: /* glsl */ `
// Pictures from the workers start at the top.
vec3 photo = readPhoto(texture2D(uPhoto, vec2(vMap.x, 1. - vMap.y)));
float dist = length(vWorldP - cameraPosition);
float wet = smoothstep(.0, .025, photo.b - photo.r);
gGlow = wet * seaLight(seaColor(photo * 1.25), normalize(vWorldP - cameraPosition), vec3(0., 1., 0.), dist);
diffuseColor.rgb = mix(photo, vec3(0.), wet);
gRough = 1.;`,
  });
}

export interface GroundUniforms {
  uPhoto: THREE.IUniform<THREE.Texture | null>;
  uShore: THREE.IUniform<THREE.Texture | null>;
  uPaint: THREE.IUniform<THREE.Texture | null>;
  /** Lawn, paving, loose sand and open sky, see paintSurface. */
  uSurface: THREE.IUniform<THREE.Texture | null>;
  /** 0 = land, 1 = sea, 2 = read the shoreline texture. */
  uWet: THREE.IUniform<number>;
  uHasPaint: THREE.IUniform<number>;
  /** Offset of the tile in its block, and of the block on the map. */
  uCorner: THREE.IUniform<THREE.Vector4>;
}

/** Block pavers, 20 by 10 cm slabs or larger: joint coverage and tone. */
const paving = /* glsl */ `
vec2 pavers(vec2 p, vec2 size, float gap) {
  vec2 q = p / size; q.x += .5 * mod(floor(q.y), 2.);
  vec2 w = max(abs(detailDx) + abs(detailDy), vec2(1e-5)) / size;
  float joint = stripe(q.x, 1. - gap / size.x, w.x) * stripe(q.y, 1. - gap / size.y, w.y);
  return vec2(joint, mix(hash12(floor(q)), .5, smoothstep(.3, 1., max(w.x, w.y))));
}
// A pair of tyre tracks that wanders over open ground.
float tracks(vec2 p, float turn, float seed) {
  vec2 q = vec2(cos(turn) * p.x + sin(turn) * p.y, cos(turn) * p.y - sin(turn) * p.x);
  float y = q.y + 7. * sin(q.x * .013 + seed) + 2.5 * sin(q.x * .041 + seed * 2.);
  float lane = floor(y / 31.), d = fract(y / 31.) * 31. - 9. - 13. * hash12(vec2(lane, seed));
  float here = step(.45, hash12(vec2(lane, seed + 3.))) * smoothstep(.45, .6, noise4(vec2(q.x * .012, lane * 9.)).g);
  float w = max(fwidth(y), .03);
  return here * smoothstep(.13 + w, .13 - w * .3, abs(abs(d) - .78)) * min(1., .26 / w);
}
`;

export function groundMaterial(uniforms: GroundUniforms) {
  const material = patch(new THREE.MeshStandardMaterial(), "dubai-ground", {
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    vertexHead: `
attribute float aRelief; uniform vec4 uCorner;
varying vec4 vGround; varying vec3 vWorldP; varying vec3 vRelief;`,
    vertexMain: `vGround = vec4(position.xz / 8000., (position.xz - uCorner.xy) / 2000.);
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz; vRelief = vec3(position.xz + uCorner.zw, aRelief);`,
    fragmentHead: `
varying vec4 vGround; varying vec3 vWorldP; varying vec3 vRelief;
uniform sampler2D uPhoto, uShore, uPaint, uSurface;
uniform float uWet, uHasPaint;
float wet = 0.; vec3 waveN = vec3(0., 1., 0.); vec2 bump = vec2(0.), slope = vec2(0.);
${water}${reading}${mirror}${detailShader}${threeSided}${reliefShader}${paving}
// Turns a blurry map edge into a crisp, slightly ragged one.
float edge(float v, float rag, float w) { return smoothstep(.5 - w, .5 + w, v + rag); }`,
    color: /* glsl */ `
vec3 photo = readPhoto(texture2D(uPhoto, vGround.xy));
vec3 seen = photo;
vec2 gp = vWorldP.xz;
// Far from the middle of the map world coordinates are too coarse for grains
// of sand, so close-up textures count from the corner of the 8 km square.
vec2 lp = vGround.xy * 8000.;
detailDx = dFdx(vRay.xz); detailDy = dFdy(vRay.xz);
float dist = length(vRay);
vec3 V = vRay / dist;
float px = sqrt(abs(detailDx.x * detailDy.y - detailDx.y * detailDy.x)) + 1e-4;
float light_ = dot(photo, vec3(.33));
float shore = uWet > 1.5 ? (texture2D(uShore, vGround.xy).r - .502) * 80.5 : (uWet > .5 ? 40. : -40.);
// The satellite's pixels along the shore are half water; paint them as sand.
float brim = smoothstep(-38., -12., shore);
photo = mix(photo, vec3(.52, .455, .36) * mix(1., clamp(light_ / .4, .6, 1.3), .5), brim * .85);
light_ = dot(photo, vec3(.33));
float leafy = smoothstep(.0, .02, photo.g - photo.r) * (1. - brim);
// Shadows caught by the satellite would darken the street a second time.
photo *= mix(max(1., .17 / max(light_, .02)), 1., max(leafy, smoothstep(.0, .03, photo.b - photo.r) * uWet * .5));
vec4 cover = uHasPaint > .5 ? texture2D(uSurface, vGround.zw) : vec4(0., 0., 0., 1.);
vec4 paint = uHasPaint > .5 ? texture2D(uPaint, vGround.zw) : vec4(0.);
float beach = uHasPaint > .5 ? smoothstep(.05, .3, textureLod(uSurface, vGround.zw, 4.).b) : 0.;
vec4 g0 = noise4(gp * .045), g1 = noise4(gp * .21), g2 = noise4(gp * 1.3);
// The waterline breathes on beaches.
float lagoon = 1. - smoothstep(330., 420., distance(gp, vec2(170., 170.)));
float swash = shore + (sin(uTime * .55 + g0.r * 12.) * .9 + (g1.r - .5) * 2.2) * beach;
wet = smoothstep(-.5, .5, swash / max(fwidth(swash), .15));

if (wet < 1.) {
  float close = smoothstep(70., 8., dist);
  float dune = smoothstep(.1, 1.2, vRelief.z), rock = smoothstep(.1, 1., -vRelief.z);
  if (abs(vRelief.z) > .05) {
    float e = max(px, .7), h = sculpt(vRelief.xy, vRelief.z);
    slope = vec2(sculpt(vRelief.xy + vec2(e, 0.), vRelief.z) - h, sculpt(vRelief.xy + vec2(0., e), vRelief.z) - h) / e;
    // Sand sorts itself: darker, redder grains in the hollows.
    float up = h / abs(vRelief.z);
    photo *= mix(vec3(1.), mix(vec3(.9, .82, .74), vec3(1.05, 1.06, 1.08), smoothstep(.0, .7, up)), dune);
    photo *= mix(1., .78 + .4 * up, rock);
  }
  // Open ground: loose pale sand over a packed crust full of small stones.
  float drift = max(max(dune, edge(cover.b, 0., .3)), smoothstep(.5, .68, g0.g * .6 + g1.b * .4) * .8) * (1. - rock);
  vec4 grit = vec4(0., 0., .5, .5), sand = grit;
  if (drift < .99) grit = detail(0., lp, 3.);
  if (drift > .01) sand = detail(1., lp, 3.);
  vec4 broad = detail(4., lp + 40., 31.);
  if (rock > .01) {
    // Slopes are seen from the side as well, or the stone would smear down them.
    vec3 lie = normalize(cross(dFdy(vRay), dFdx(vRay))), spot = vec3(lp.x, vWorldP.y, lp.y);
    vec4 crag = threeSided(3., spot, vRay, lie, 9.), slab = threeSided(3., spot + 9., vRay, lie, 53.);
    grit = mix(grit, vec4(crag.rg * 1.3 + slab.rg, crag.b, crag.a * .55 + slab.a * .45), rock);
    // Tilted beds of rock.
    float bed = noise4(vec2(vWorldP.y * .75 + gp.x * .05 + (g0.r - .5) * 3., 7.)).r;
    photo *= mix(1., .72 + .56 * bed, rock);
  }
  vec4 loose = mix(grit, sand, drift);
  vec3 land = photo * mix(vec3(1.), vec3(1.07, 1.03, .98), drift);
  land *= (.45 + 1.1 * loose.a) * (.72 + .56 * broad.a) * (.88 + .24 * g0.b);
  bump = loose.rg * mix(.85, .8, drift);
  float open = (1. - dune) * (1. - rock) * (1. - beach) * (1. - leafy);
  if (open > .01 && dist < 400.) {
    float ruts = max(tracks(gp, .4, 1.), tracks(gp, 1.9, 5.)) * open * (1. - cover.r) * (1. - cover.g);
    land *= 1. - ruts * (.17 + .12 * step(.5, fract((gp.x + gp.y) * 4.5)) * step(px, .06));
    bump *= 1. - .6 * ruts;
  }
  // Scrub too far away to be modelled.
  float scrub = smoothstep(.72, .8, g1.g * .55 + g2.r * .45) * smoothstep(60., 140., dist) * smoothstep(1.5, .5, px) * (1. - beach) * (1. - cover.g);
  land = mix(land, vec3(.12, .115, .06), scrub * .45);

  vec3 tint = pow(paint.rgb / max(paint.a, .001), vec3(2.2));
  float green = smoothstep(.0, .05, tint.g - max(tint.r, tint.b)) * paint.a;
  float pool = smoothstep(.08, .2, tint.b - tint.r) * smoothstep(.95, .99, paint.a);
  float rag = (g2.b - .5) * .12 + (g1.r - .5) * .1;
  float hard = edge(cover.g, 0., clamp(px * .4, .04, .5));
  float lawn = edge(max(cover.r * (.72 + .28 * leafy), leafy * (.8 - cover.g)), rag, clamp(px * .4, .1, .5)) * (1. - hard);
  land = mix(land, tint * (.55 + .9 * loose.a), paint.a * (1. - green) * (1. - hard) * .9);
  if (lawn > .01) {
    vec4 blade = detail(2., lp, 1.6), turf = detail(2., lp + 7., 9.);
    vec3 grass = mix(vec3(.085, .118, .034), vec3(.165, .185, .07), clamp(g0.r * .7 + g1.g * .6 - .25 + (turf.a - .4) * .7, 0., 1.));
    grass *= mix(vec3(.5, .56, .5), vec3(1.5, 1.42, 1.2), smoothstep(.1, .85, blade.a)) * mix(1., .9 + .2 * step(.5, fract(gp.x * .13 + gp.y * .08)), green * smoothstep(.88, .92, paint.a));
    grass = mix(grass, grass * (.4 + seen / max(dot(seen, vec3(.3, .6, .1)), .02) * .6), .5);
    // Thin patches show the soil.
    grass = mix(grass, land * vec3(.7, .66, .6), smoothstep(.62, .8, g1.a * .5 + g2.a * .3 + (1. - cover.r) * .22) * .55);
    land = mix(land, grass, lawn);
    bump = mix(bump, blade.rg * .75 + turf.rg * .25, lawn);
  }
  if (hard > .01) {
    vec4 worn = detail(4., lp, 3.), stain = detail(4., lp + 3., 27.);
    // Forecourts differ from plot to plot; painted squares keep their colour.
    float pick = noise4(floor(gp / 70.) * 31.).r;
    vec3 base = pick < .4 ? vec3(.36, .31, .245) : pick < .75 ? vec3(.33, .315, .29) : vec3(.33, .235, .185);
    float painted = paint.a * (1. - green) * (1. - pool);
    base = mix(base, tint * .92, smoothstep(.2, .7, painted));
    float smooth_ = smoothstep(.12, .09, tint.r - tint.b) * step(.8, painted) * step(tint.r, .5);
    // Pale painted ground is a promenade of large slabs.
    pick = max(pick, step(.5, painted) * step(.4, tint.b));
    vec2 slabs = pick < .5 ? pavers(lp, vec2(.2, .1), .006) : pavers(lp, vec2(.6, .4), .008);
    float block_ = 1. - smooth_;
    base *= mix(1., (.62 + .38 * slabs.x) * (.86 + .28 * slabs.y), block_);
    base *= (.6 + .8 * worn.a) * (.72 + .56 * stain.a);
    // Sand blows in over the edges.
    base = mix(base, photo * (.5 + loose.a), smoothstep(.5, .75, g0.g * .55 + g1.b * .45) * .4);
    land = mix(land, base, hard);
    bump = mix(bump, worn.rg * .5, hard);
  }
  land *= mix(1., cover.a, .85);
  // Damp sand and the wash of the last wave.
  float damp = smoothstep(-4.5, -.4, swash) * (1. - hard);
  land *= 1. - .48 * damp;
  gRough = mix(1., .42, damp * beach);
  land = mix(land, vec3(.6), smoothstep(-.9, -.2, swash) * smoothstep(.45, .7, g2.g * .6 + g1.b * .4) * beach * .5);
  diffuseColor.rgb = land;
  // Street lamps light the paved ground around them; open plots stay dim.
  float lamps = uHasPaint * smoothstep(.0, .5, textureLod(uSurface, vGround.zw, 4.).g);
  lamps *= .3 + 1.1 * smoothstep(.42, .66, noise4(gp * .021).g);
  gGlow = land * vec3(1., .54, .2) * uNight * (.006 + .11 * lamps * gFar) * (1. - pool);
  if (pool > 0.) {
    waveN = waves(gp * 2., uTime, dist);
    vec2 tiles = pavers(gp + waveN.xz * .4, vec2(.3, .3), .03);
    vec3 basin = mix(vec3(.02, .24, .3), vec3(.07, .42, .46), g1.r * .4 + waveN.x * 1.6 + .3) * (.8 + .2 * tiles.x);
    gGlow = mix(gGlow, seaLight(basin, V, waveN, dist) + basin * uNight * .3, pool);
    diffuseColor.rgb *= 1. - pool;
    wet = max(wet, pool);
    bump *= 1. - pool;
  }
}
if (shore > -3.) {
  float t = uTime;
  vec3 sea = seaColor(seen * 1.25);
  // The photo's pixels at the edge are half sand: ease them into the shallows.
  vec3 shallow = mix(sea, vec3(.09, .29, .27), .6);
  sea = mix(shallow, sea, mix(1., smoothstep(2., 34., shore), beach));
  sea = mix(sea, vec3(.3, .33, .25), beach * exp(-max(swash, 0.) * .35) * .8);
  sea = min(sea, vec3(.16, .3, .32));
  // The lake below the Burj Khalifa has a painted turquoise floor.
  sea = mix(sea, mix(vec3(.035, .27, .3), vec3(.02, .2, .255), g0.r), lagoon);
  vec2 calmer = inland(gp);
  sea = mix(sea, mix(vec3(.026, .085, .078), vec3(.016, .055, .046), calmer.y), min(calmer.x * 1.3, 1.) * (1. - lagoon));
  if (dist < 9000.) waveN = mix(waves(gp, t, dist), waveN, 1. - smoothstep(-.5, 1.5, shore));
  waveN = normalize(vec3(waveN.xz * (1. - .72 * calmer.x), waveN.y).xzy);
  sea *= mix(.86 + .28 * noise4(gp * .0043 + 3.).g, 1., max(lagoon, calmer.x));
  // The Dubai Fountain: five rings and two long arcs of nozzles under the water.
  if (lagoon > .9 && wet > .5) {
    vec2 f = mat2(.94, .34, -.34, .94) * (gp - vec2(178., 180.));
    float ring = abs(length(f) - 17.);
    ring = min(ring, abs(length(f) - 9.));
    ring = min(ring, abs(length(f - vec2(39., -7.)) - 10.));
    ring = min(ring, abs(length(f - vec2(-39., -7.)) - 10.));
    ring = min(ring, abs(length(f - vec2(62., -17.)) - 6.));
    ring = min(ring, abs(length(f - vec2(-62., -17.)) - 6.));
    vec2 bow = f - vec2(0., -96.);
    if (bow.y > abs(bow.x) * .62) ring = min(ring, min(abs(length(bow) - 88.), abs(length(bow) - 118.)));
    float soft = .5 + fwidth(gp.x);
    sea = mix(sea, vec3(.012, .07, .085), (1. - smoothstep(.8, .8 + soft, ring)) * .85);
  }
  // Low breakers roll in and leave lace behind them.
  float lace = smoothstep(.42, .72, noise4(gp * .9 + t * .05).r * .55 + noise4(gp * 2.7 - t * .07).g * .45);
  float roll = fract(shore / 11. + t * .055 + (g0.r - .5) * 1.1);
  float crest = smoothstep(.0, .06, roll) * smoothstep(.34, .06, roll) * smoothstep(24., 9., shore) * smoothstep(.35, .55, noise4(vec2(gp.x + gp.y, gp.x - gp.y) * .035 + floor(shore / 11.)).b);
  float foam = max(smoothstep(1.7, .1, swash) * (.35 + .65 * lace), crest * (.3 + .7 * lace)) * beach;
  sea = mix(sea, vec3(.68), foam * .8 * (1. - lagoon));
  vec3 surface_ = seaLight(sea, V, waveN, dist);
  float mirror = max(lagoon, calmer.x);
  if (mirror * wet > 0.) {
    // Still water between towers mirrors them, not the open sky.
    vec3 R = reflect(V, normalize(vec3(waveN.x * .6, 1., waveN.z * .6)));
    float fres = .02 + .8 * pow(1. - clamp(-V.y, 0., 1.), 5.);
    vec4 seen_ = uMirrorOn > 0. ? towers(vWorldP, V, waveN) : vec4(0.);
    vec3 calm = sea * (.4 + .5 * max(uSun.y, 0.)) * uDay + fres * mix(cityMirror(vec3(R.x, abs(R.y) + .01, R.z), vWorldP), seen_.rgb, seen_.a);
    calm += sea * uNight * .12;
    if (uNight > .05) calm += streaks(V, abs(R.y), waveN, gp) * uNight * .5 * smoothstep(1., .55, abs(V.y) * 2.2);
    surface_ = mix(surface_, calm, mirror);
  }
  float sheet = smoothstep(-.5, .5, swash / max(fwidth(swash), .15));
  gGlow = mix(gGlow, surface_, sheet);
  diffuseColor.rgb *= 1. - sheet;
}`,
    normal: `
{
  vec3 up_ = normalize((viewMatrix * vec4(waveN, 0.)).xyz);
  vec2 s_ = slope + bump * (1. - smoothstep(60., 260., dist));
  normal = normalize(mix(normalize(normal - (viewMatrix * vec4(s_.x, 0., s_.y, 0.)).xyz), up_, wet));
}`,
  });
  // Trenches and tunnel ramps punch holes in the ground (see lids).
  material.stencilWrite = true;
  material.stencilRef = 1;
  material.stencilFunc = THREE.NotEqualStencilFunc;
  return material;
}

export function lidMaterial() {
  const material = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -8,
  });
  material.stencilWrite = true;
  material.stencilRef = 1;
  material.stencilZPass = THREE.ReplaceStencilOp;
  return material;
}

export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: shared,
    vertexShader: `varying vec3 vDir;
void main() { vDir = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: `varying vec3 vDir;
${uniformsHead}${noise}${sky}${grade}
float fbm(vec2 p) {
  return noise4(p).r * .5 + noise4(p * 2.1 + 7.).g * .25 + noise4(p * 4.3 + 3.).b * .14 + noise4(p * 8.9).r * .08 + noise4(p * 18.).g * .04;
}
void main() {
  vec3 d = normalize(vDir);
  vec3 c = skyColor(d);
  float s = max(dot(d, uSun), 0.), h = max(d.y, 0.);
  float up = smoothstep(-.12, .02, uSun.y);
  c += uSunColor * smoothstep(.99965, .9998, s) * 12. * up;
  // Mostly clear: a few faint veils of cirrus and dust.
  vec2 q = d.xz / (h + .12);
  q = mat2(.86, -.5, .5, .86) * q * vec2(1., 2.1);
  q += (noise4(q * .5 + 20.).rg - .5) * 1.6;
  float veil = smoothstep(.56, .9, fbm(q * .8 + uTime * .0015)) * smoothstep(.03, .3, h) * smoothstep(.35, .65, noise4(q * .16 + 5.).r);
  vec3 cloud = mix(uHorizon, vec3(1.), .4) * (1. - uNight * .95) + uSunColor * pow(s, 5.) * .25 * up;
  c = mix(c, cloud, veil * .42);
  // The city outshines all but the brightest stars.
  vec2 st = d.xz / (abs(d.y) + .3) * 190.;
  c += step(.9996, hash12(floor(st))) * uNight * uNight * .1 * smoothstep(.08, .35, h) * smoothstep(.5, .1, length(fract(st) - .5));
  gl_FragColor = vec4(c, 1.);
  ${graded}
  #include <colorspace_fragment>
}`,
  });
}
