// Ground, roads, water and sky. Buildings live in facade.ts.
import * as THREE from "three";
import { detailShader } from "./detail";
import { mirror } from "./facade";
import { nozzleShader, showShader } from "./lake-show";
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
import { inland, stillWater } from "./still-water";
import { surf } from "./surf";
import { weatherShader } from "./weather";
import { cloudShader, DECK, sandShader, windShader } from "./wind";

export {
  buildingMaterial,
  fitRange,
  railMaterial,
  skylineMaterial,
} from "./facade";
export { roadMaterial } from "./road-material";
export { shared } from "./shaders";

const water = /* glsl */ `
${windShader}${stillWater}
/** Slopes of one train of waves, turned with it and turned back again. */
vec2 layer(mat2 turn, vec2 p, vec2 gone) { return (texture2D(uWaves, turn * p - gone).rg - .502) * turn; }
// Long swell from the open sea, then wind waves, chop and ripples: each runs
// before the wind at the speed of water waves of its length, a little askew of
// the others, so that no pattern ever lines up. Mip-maps flatten each before it
// could shimmer; calm_ tells how much slope was lost that way, which widens the
// sun's glitter instead. still is 1 on sheltered water, where only ripples run.
float calm_ = 0., gust_ = .7;
/** A place on the water and how many metres of it a pixel shows, for the sparks of the sun. */
vec2 spot_ = vec2(0.); float foot_ = 9.;
vec3 waves(vec2 p, float t, float dist, float still) {
  vec4 rough = noise4(p * .021), broad = noise4(p * .0043 + 7.);
  // Gusts darken patches of water as they pass; their edges are ragged.
  gust_ = gustAt(p + (rough.ba - .5) * 40. + (broad.rg - .5) * 240.) * (.7 + .6 * rough.b) * (.6 + .8 * broad.b);
  // Far out they run together.
  gust_ = mix(gust_, .7, smoothstep(120., 1100., dist));
  // Between buildings the water lies like glass until a gust gets down to it.
  float open = 1. - still, lee = mix(1., .1 + .4 * gust_ * gust_, still);
  // Bent this way and that, no train of waves is straight or shows its repeat.
  vec2 bent = p + (broad.gb - .5) * 80. + (rough.rg - .5) * 9., near = p + (rough.rg - .5) * 9., w = vec2(0.);
  if (open > 0. && dist < 2600.) {
    vec2 s0 = vec2(.075, .101);
    w += s0 * cos(dot(p, s0) - t * 1.11 + broad.r * 11. + rough.r * 1.6) * .34 * broad.b * smoothstep(2600., 300., dist) * open;
    w += layer(mat2(.983, -.184, .184, .983), bent * .0037, vec2(.0191, .0131) * t) * .2 * broad.a * smoothstep(2600., 300., dist) * open;
    w += layer(mat2(.986, .165, -.165, .986), bent * .0191, vec2(.041, .028) * t) * (.05 + .16 * gust_) * (.3 + 1.2 * broad.a) * smoothstep(2200., 200., dist) * (.12 + .88 * open);
  }
  // Each is looked up only as far as it counts.
  if (dist < 1300.) w += layer(mat2(.805, -.593, .593, .805), near * .083, vec2(.089, .061) * t) * lee * (.05 + .27 * gust_) * (.5 + rough.a) * smoothstep(1300., 90., dist) * (.35 + .65 * open);
  if (dist < 260.) w += layer(mat2(.915, .404, -.404, .915), near * .31, vec2(.153, .105) * t) * lee * (.05 + .34 * gust_) * smoothstep(260., 20., dist);
  if (dist < 46.) w += layer(mat2(.55, -.835, .835, .55), p * 1.07, vec2(.31, .21) * t) * lee * (.05 + .3 * gust_) * smoothstep(46., 5., dist);
  calm_ = smoothstep(5., 400., dist);
  return normalize(vec3(-w.x, 1., -w.y));
}
// Light that comes out of the water, measured on pictures of the Palm from the
// air: sage green over a shelf of sand, emerald where the sand falls away, deep
// green-blue beyond it and a little bluer out at sea.
const vec3 SLOPE = vec3(.002, .198, .096), SHELF = vec3(.06, .234, .117), LAP = vec3(.155, .288, .164);
// The satellite tells how deep it is: its green rises over every sand bank, all of its
// colours over boats and piers.
vec3 seaColor(vec3 photo) {
  float green = photo.g * .8, blue = smoothstep(.72, 1.02, photo.b / max(photo.g, .004));
  vec3 deep = vec3(.001, .072, mix(.06, .092, blue)) * pow(clamp(green / .036, .5, 2.2), .45);
  float bank = smoothstep(.95, .68, photo.r / max(photo.g, .004));
  return mix(mix(deep, SLOPE, smoothstep(.058, .105, green) * bank), SHELF, smoothstep(.1, .17, green) * bank);
}
vec3 seaLight(vec3 sea, vec3 V, vec3 n, float dist) {
  vec3 R = reflect(V, n); R.y = abs(R.y) + .01;
  // Unresolved waves tilt towards the viewer: the mirror weakens and shows the
  // bluer sky higher up, most where a gust has roughened the water.
  float far_ = smoothstep(10., 700., dist), facing = clamp(dot(-V, n), 0., 1.), stir = min(gust_, 1.4);
  float fres = .02 + mix(.76, .6 - .28 * stir, far_) * pow(1. - mix(facing, max(facing, .2), .85), 5.);
  float lift = .05 + .06 * stir + (.04 + .2 * stir) * far_, dusk_ = step(1e-4, uDusk.r);
  // After sunset the bright sky alone lights the sea, which shows it twice as well
  // as in the glare of the day: pale gold from low in the west, else blue-grey.
  if (dusk_ > 0.) {
    float west = .5 + .5 * dot(normalize(R.xz + 1e-4), normalize(uSun.xz + 1e-4));
    fres *= 2.; lift *= 1. - .7 * west * west;
  }
  R.y += lift;
  vec3 s = skyColor(normalize(R));
  // Light that went into the water comes out of the thin backs of the waves.
  float thin = clamp(dot(n.xz, -normalize(uSun.xz + 1e-4)) * 2.2, 0., 1.) * max(dot(V, uSun), 0.);
  vec3 c = sea * (.42 + .5 * dusk_ + .8 * max(uSun.y, 0.) * gSunny) * (1. + thin * 1.3) * uDay * (1. - fres) + s * fres;
  // Glitter: sharp sparks close by, a broad shining path far away.
  float toSun = max(dot(normalize(R), uSun), 0.), spark = pow(toSun, mix(520., 130., calm_)) * mix(14., 2.6, calm_);
  // Share of all waves that turn the sun to the eye: dense in the middle of a broad path
  // and gone 34 degrees from it.
  float share = (.0006 + .4 * pow(smoothstep(.83, .99, toSun), 1.8)) * (.6 + .5 * min(gust_, 1.));
  // Where single waves cannot be told apart that is a soft field; a mirror would show the
  // round disc of the sun.
  spark = mix(spark, share * (.75 + .8 * noise4(spot_ * .0032).r), smoothstep(250., 1500., dist));
  // From the air it is a crowd of white grains half a metre wide, dense in the middle
  // of that path and gone 34 degrees from it. The noise is above level_ in just that
  // share of all places.
  float grainy = smoothstep(.25, .7, calm_) * smoothstep(4., 1.6, foot_);
  if (grainy > 0. && dusk_ + uNight <= 0.) {
    float odds = log((1. - share) / share);
    float level_ = .5 + .094 * odds / (1. + .1 * abs(odds));
    float grain = noise4(spot_ * 1.61 + uTime * vec2(1.7, -1.3)).r * .5 + noise4(spot_ * 3.7 - uTime * vec2(1.4, 2.1)).g * .5;
    spark = mix(spark, mix(smoothstep(level_ - .03, level_ + .07, grain), share, smoothstep(.45, 1.3, foot_)) * 1.15, grainy);
  }
  return c + uSunColor * spark * (1. - max(uNight, dusk_)) * gSunny;
}
`;

/** The photo has a camera's contrast; sand must stay darker than white walls. */
const reading = /* glsl */ `
vec3 readPhoto(vec4 t) {
  vec3 c = pow(t.rgb, vec3(2.2));
  float l = dot(c, vec3(.33));
  // It also flattens what lies between bright sand and dark gardens.
  return max(mix(vec3(l), c, .95), 0.) * .92 * mix(.6, 1.04, smoothstep(.05, .46, l));
}`;

/** Water brings its own mirror of the sky; a second one would grey it. */
const dry = /* glsl */ `
reflectedLight.indirectSpecular += skySheen(normal, geometryViewDir, roughnessFactor);
reflectedLight.indirectSpecular *= 1. - wet;
reflectedLight.directSpecular *= 1. - wet;`;

/** Streets too far off for their lamps to be drawn one by one, as seen from the air. */
const cityLights = /* glsl */ `
uniform sampler2D uLit; uniform vec4 uLitBox;
vec3 cityLights(vec2 p) {
  vec2 q = (p - uLitBox.xy) * uLitBox.zw;
  if (min(q.x, q.y) < 0. || max(q.x, q.y) > 1.) return vec3(0.);
  float l = texture2D(uLit, q).r;
  // Fields of points rather than ribbons, as far as points can be made out.
  float grain = smoothstep(.3, .75, noise4(p * .0105).r * .5 + noise4(p * .031).g * .5);
  return mix(vec3(1., .47, .17), vec3(1., .74, .46), l * l) * l * (.5 + grain);
}
`;

/** Metres that the pictures of the country round the map cover, see around.py. */
export const AROUND = {
  x: -500_000,
  z: -300_000,
  wide: 960_000,
  high: 720_000,
};

/**
 * Low-resolution photo of the whole emirate, and round it the country from the Gulf to
 * Oman out to the horizon; at night the lights of its towns as satellites see them.
 */
export function horizonMaterial(pictures: {
  own: THREE.IUniform<THREE.Texture | null>;
  day: THREE.IUniform<THREE.Texture | null>;
  night: THREE.IUniform<THREE.Texture | null>;
}) {
  return patch(new THREE.MeshStandardMaterial(), "dubai-horizon", {
    uniforms: {
      uPhoto: pictures.own,
      uAround: pictures.day,
      uTowns: pictures.night,
    },
    vertexHead: "varying vec2 vMap; varying vec3 vWorldP;",
    vertexMain:
      "vMap = uv; vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;",
    fragmentHead: `varying vec2 vMap; varying vec3 vWorldP; uniform sampler2D uPhoto, uAround, uTowns;\n${water}${reading}${cityLights}`,
    color: /* glsl */ `
// Pictures from the workers start at the top.
vec2 far_ = (vWorldP.xz - vec2(${AROUND.x}., ${AROUND.z}.)) / vec2(${AROUND.wide}., ${AROUND.high}.);
vec2 rim_ = smoothstep(vec2(0.), vec2(.03, .05), min(vMap, 1. - vMap));
vec3 photo = readPhoto(mix(texture2D(uAround, far_), texture2D(uPhoto, vec2(vMap.x, 1. - vMap.y)), rim_.x * rim_.y));
float dist = length(vWorldP - cameraPosition);
float wet = smoothstep(.0, .025, photo.b - photo.r);
spot_ = vWorldP.xz; calm_ = 1.;
gGlow = wet * (seaLight(seaColor(photo * 1.25), normalize(vWorldP - cameraPosition), vec3(0., 1., 0.), dist) + vec3(.0035, .0045, .006) * uNight * step(.8, uNight));
if (uNight > .2) {
  // Beyond the map its neighbours shine, too: fields of points rather than clouds of light.
  float town_ = texture2D(uTowns, far_).r;
  town_ *= .06 + .5 * smoothstep(.38, .8, noise4(vWorldP.xz * .0011).r * .55 + noise4(vWorldP.xz * .0043).g * .45);
  vec3 lit_ = mix(vec3(1., .5, .18), vec3(1., .74, .46), town_) * town_;
  gGlow += mix(lit_, cityLights(vWorldP.xz) * .8, rim_.x * rim_.y) * uNight * uNight;
}
diffuseColor.rgb = mix(photo, vec3(0.), wet);
gWater = wet;
gRough = 1.;`,
    leaves: dry,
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
attribute float aRelief, aStill; uniform vec4 uCorner;
varying vec4 vGround; varying vec3 vWorldP; varying vec3 vRelief; varying vec2 vCalm; uniform float uWet;
${inland}`,
    vertexMain: `vGround = vec4(position.xz / 8000., (position.xz - uCorner.xy) / 2000.);
vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz; vRelief = vec3(position.xz + uCorner.zw, aRelief);
vCalm = uWet > .5 ? inland(vWorldP.xz) : vec2(0.); vCalm.x = max(vCalm.x, aStill);`,
    fragmentHead: `
varying vec4 vGround; varying vec3 vWorldP; varying vec3 vRelief; varying vec2 vCalm;
uniform sampler2D uPhoto, uShore, uPaint, uSurface;
uniform float uWet, uHasPaint;
float wet = 0.; vec3 waveN = vec3(0., 1., 0.); vec2 bump = vec2(0.), slope = vec2(0.);
${water}${surf}${nozzleShader}${showShader}${sandShader}${reading}${cityLights}${mirror}${detailShader}${threeSided}${reliefShader}${paving}
// Turns a blurry map edge into a crisp, slightly ragged one.
float edge(float v, float rag, float w) { return smoothstep(.5 - w, .5 + w, v + rag); }`,
    leaves: dry,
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
// The satellite's pixels along the shore are half water; paint them as sand,
// or, where no sea has ever thrown any, as a narrow bank of trodden soil.
float brim = smoothstep(mix(-38., -15., vCalm.x), mix(-12., -5., vCalm.x), shore);
photo = mix(photo, mix(vec3(.53, .452, .365), vec3(.33, .305, .25), vCalm.x) * mix(1., clamp(light_ / .4, .6, 1.3), .5), brim * .85);
light_ = dot(photo, vec3(.33));
float leafy = smoothstep(.0, .02, photo.g - photo.r) * (1. - brim);
// Shadows caught by the satellite would darken the street a second time.
// Far away it draws none, and they belong to the picture.
photo *= mix(max(1., .16 / max(light_, .02)), 1., max(max(leafy, smoothstep(1800., 3200., dist)), smoothstep(.0, .03, photo.b - photo.r) * uWet * .5));
vec4 cover = uHasPaint > .5 ? texture2D(uSurface, vGround.zw) : vec4(0., 0., 0., 1.);
vec4 paint = uHasPaint > .5 ? texture2D(uPaint, vGround.zw) : vec4(0.);
float beach = uHasPaint > .5 ? smoothstep(.05, .3, textureLod(uSurface, vGround.zw, 4.).b) * (1. - smoothstep(.3, .9, vCalm.x)) : 0.;
vec4 g0 = noise4(gp * .045), g1 = vec4(.5), g2 = g1;
// Open water has no use for the grain of the ground.
if (shore < 45.) g1 = noise4(gp * .21);
if (shore < 4.) g2 = noise4(gp * 1.3);
float lagoon = 1. - smoothstep(330., 420., distance(gp, vec2(170., 170.)));
edge_ = shore;
if (shore > -8. && shore < 44. && uHasPaint > .5) surf(gp, shore, beach * (1. - .75 * smoothstep(.25, .55, vCalm.x)), 1. - max(vCalm.x, lagoon), uTime, px, g0, g1);
float swash = edge_;
wet = smoothstep(-.5, .5, swash / max(fwidth(swash), .15));

// Sand shows through the last few metres of a wave.
if (wet < 1. || beach > .02 && swash < 2.6) {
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
  vec3 land = photo * mix(vec3(1.), vec3(1.06, 1.03, 1.), drift);
  land *= (.45 + 1.1 * loose.a) * (.72 + .56 * broad.a) * (.88 + .24 * g0.b);
  bump = loose.rg * mix(.85, .8, drift);
  // Sand on the move, in the open and on dry beaches.
  float adrift = drift * max(uDust, beach) * (1. - leafy) * smoothstep(-4., -7., shore);
  float blown = adrift > .1 ? sandAt(gp, px) * adrift : 0.;
  land = mix(land, photo * 1.22 + .03, blown * .42);
  bump *= 1. - blown * .5;
  float open = (1. - dune) * (1. - rock) * (1. - beach) * (1. - leafy);
  // Plots are never smooth: scraped lighter, driven dark, heaped and dug up.
  float rough_ = open * (1. - cover.g) * (1. - cover.r) * uHasPaint;
  if (rough_ > .01) {
    float dug = g0.a * .55 + g1.a * .3 + g2.a * .15;
    land *= mix(1., mix(.7, 1.16, smoothstep(.42, .56, dug)) * (1. - .3 * smoothstep(.6, .68, g0.r * .5 + g1.g * .5)), rough_);
  }
  if (open > .01 && dist < (uMotion > .5 ? 1300. : 400.)) {
    float ruts = max(tracks(gp, .4, 1.), tracks(gp, 1.9, 5.)) * open * (1. - cover.r) * (1. - cover.g);
    land *= 1. - ruts * (.17 + .12 * step(.5, fract((gp.x + gp.y) * 4.5)) * step(px, .06));
    bump *= 1. - .6 * ruts;
  }
  // Scrub too far away to be modelled.
  float scrub = smoothstep(.72, .8, g1.g * .55 + g2.r * .45) * smoothstep(60., 140., dist) * smoothstep(1.5, .5, px) * (1. - beach) * (1. - cover.g);
  land = mix(land, vec3(.12, .115, .06), scrub * .45);

  vec3 tint = pow(paint.rgb, vec3(2.2));
  float green = smoothstep(.0, .05, tint.g - max(tint.r, tint.b)) * paint.a;
  float pool = smoothstep(.08, .2, tint.b - tint.r) * smoothstep(.95, .99, paint.a);
  float rag = (g2.b - .5) * .12 + (g1.r - .5) * .1;
  float hard = edge(cover.g, 0., clamp(px * .4, .04, .5));
  float lawn = edge(max(cover.r * (.72 + .28 * leafy), leafy * (.8 - cover.g)), rag, clamp(px * .4, .1, .5)) * (1. - hard);
  // Watered lawns between ramps are a full green, no grass grows in their red beds (islands.py).
  float lush = smoothstep(.085, .115, tint.g - max(tint.r, tint.b)) * paint.a;
  lawn *= 1. - smoothstep(.12, .24, tint.r - 2. * tint.g) * paint.a;
  land = mix(land, tint * (.55 + .9 * loose.a), paint.a * (1. - green) * (1. - hard) * .9);
  // Lawns lie in dark soil, not in the pale sand of open plots.
  float bed = smoothstep(.02, .2, cover.r) * (1. - hard) * uHasPaint;
  if (bed > .01) land = mix(land, vec3(.19, .15, .102) * (.5 + loose.a) * (.8 + .4 * g1.r), bed * .92);
  if (lawn > .01) {
    vec4 blade = detail(2., lp, 1.6), turf = detail(2., lp + 7., 9.);
    vec3 grass = mix(vec3(.066, .108, .024), vec3(.125, .158, .05), clamp(g0.r * .7 + g1.g * .6 - .25 + (turf.a - .4) * .7, 0., 1.));
    grass *= mix(vec3(.5, .56, .5), vec3(1.5, 1.42, 1.2), smoothstep(.1, .85, blade.a)) * mix(1., .9 + .2 * step(.5, fract(gp.x * .13 + gp.y * .08)), green * smoothstep(.88, .92, paint.a));
    grass = mix(grass, grass * (.4 + seen / max(dot(seen, vec3(.3, .6, .1)), .02) * .6), .5);
    // Thin patches show the soil.
    grass = mix(grass, land * vec3(.7, .66, .6), smoothstep(.62, .8, g1.a * .5 + g2.a * .3 + (1. - cover.r) * .22) * .55 * (1. - lush));
    grass *= mix(vec3(1.), vec3(.74, 1.16, .5), lush);
    land = mix(land, grass, lawn);
    bump = mix(bump, blade.rg * .75 + turf.rg * .25, lawn);
  }
  if (hard > .01) {
    vec4 worn = detail(4., lp, 3.), stain = detail(4., lp + 3., 27.);
    // Forecourts differ from plot to plot; painted squares keep their colour.
    float pick = noise4(floor(gp / 70.) * 31.).r;
    vec3 base = pick < .4 ? vec3(.36, .347, .312) : pick < .75 ? vec3(.345, .35, .345) : vec3(.33, .262, .222);
    float painted = paint.a * (1. - green) * (1. - pool);
    base = mix(base, tint * .92, smoothstep(.2, .7, painted));
    float smooth_ = smoothstep(.12, .09, tint.r - tint.b) * step(.8, painted) * step(tint.r, .5);
    // Pale painted ground is a promenade of large slabs.
    pick = max(pick, step(.5, painted) * step(.4, tint.b));
    vec2 slabs = pick < .5 ? pavers(lp, vec2(.2, .1), .007) : pavers(lp, vec2(.6, .6), .014);
    float block_ = 1. - smooth_;
    // Joints are dark with dirt, and no two slabs aged alike.
    base *= mix(1., (.34 + .66 * slabs.x) * (.84 + .32 * slabs.y), block_);
    base *= 1. - .28 * smoothstep(.68, .82, g2.r * .75 + g1.a * .25) - .1 * smoothstep(.6, .72, g1.b * .7 + g0.a * .3);
    base *= (.6 + .8 * worn.a) * (.72 + .56 * stain.a);
    // Sand blows in over the edges.
    base = mix(base, photo * (.5 + loose.a), smoothstep(.5, .75, g0.g * .55 + g1.b * .45) * .4);
    land = mix(land, base, hard);
    bump = mix(bump, worn.rg * .5, hard);
  }
  land *= mix(1., cover.a, .85);
  // Damp as far up as the waves have run, and bubbles left where they turned.
  float damp = smoothstep(-5.2 - g1.b * 1.6, -3.1, shore) * (1. - hard);
  land *= 1. - (.36 + .16 * smoothstep(-1.2, 0., swash)) * damp;
  gRough = mix(mix(1., .74 + .2 * g1.r, hard), .42, damp * beach);
  land = mix(land, vec3(.6), smoothstep(-.7, -.1, swash) * smoothstep(.5, .7, g2.g * .6 + g1.b * .4) * beach * .4);
  diffuseColor.rgb = land;
  // Street lamps light the paved ground around them; open plots stay dim.
  float lamps = uHasPaint * smoothstep(.0, .5, textureLod(uSurface, vGround.zw, 4.).g);
  lamps *= .3 + 1.1 * smoothstep(.42, .66, noise4(gp * .021).g);
  gGlow = land * vec3(1., .54, .2) * uNight * (.006 + .11 * lamps * gFar) * (1. - pool);
  // From the air the streets further off are rivers of light, whatever they are paved with.
  if (gFar > 0.) {
    float aloft_ = (1. - lampReach(vWorldP)) * smoothstep(900., 4200., dist);
    gGlow += cityLights(vWorldP.xz) * (.62 * uNight * aloft_) * (1. - pool);
  }
  // For a moment the sand the water left mirrors the sky.
  if (sheen_ * beach > .01) {
    float glance = pow(1. - clamp(-V.y, 0., 1.), 4.) * sheen_ * beach * damp;
    gGlow = mix(gGlow, skyColor(normalize(vec3(V.x, abs(V.y) + .05, V.z))), glance * .62);
    diffuseColor.rgb *= 1. - glance * .62;
  }
  if (pool > 0.) {
    waveN = waves(gp * 2., uTime, dist, 1.);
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
  spot_ = gp; foot_ = px;
  // Along quays and rocks the photo's pixels are half land and no sand lies there.
  float off = max(swash, 0.), sandy = uHasPaint > .5 ? smoothstep(.012, .12, textureLod(uSurface, vGround.zw, 5.).b) : .75;
  float inlandish = smoothstep(.62, .85, vCalm.x);
  sandy *= 1. - inlandish;
  vec3 bed = seen * 1.25;
  bed = mix(min(bed, vec3(.06, .055, .05)), bed, max(sandy, smoothstep(14., 34., shore)));
  vec3 sea = seaColor(bed);
  // The shelf along a beach is 6 to 26 m wide with a ragged rim, as the photo shows it.
  float rim = 6. + 20. * smoothstep(.034, .096, seen.g) + (g0.a - .5) * 8. + (g1.g - .5) * 5.;
  float fall_ = 1. - smoothstep(rim - 3., min(rim + 21., 39.), off), shelf = 1. - smoothstep(rim - 1.6, rim + 2.4, off);
  sea = mix(sea, SLOPE, fall_ * max(sandy, .4 * (1. - inlandish)));
  vec3 flat_ = mix(LAP, SHELF, smoothstep(0., 11., off));
  // Weed grows on it in patches.
  flat_ *= mix(vec3(1.), vec3(.62, .74, .5), smoothstep(.55, .74, g1.r * .5 + g0.g * .5));
  sea = mix(sea, flat_, shelf * sandy);
  // The lake below the Burj Khalifa has a painted turquoise floor.
  sea = mix(sea, mix(vec3(.022, .41, .42), vec3(.014, .34, .38), g0.r), lagoon);
  vec2 calmer = vCalm;
  sea = mix(sea, mix(vec3(.022, .12, .11), vec3(.018, .078, .066), calmer.y), inlandish * (1. - lagoon));
  if (dist < 9000.) waveN = mix(waves(gp, t, dist, max(calmer.x, lagoon)), waveN, 1. - smoothstep(-.5, 1.5, shore));
  waveN = normalize(vec3(waveN.xz * (1. - .5 * max(calmer.x, lagoon)), waveN.y).xzy);
  if (abs(rise_) > .004) {
    // The slope of a breaker lies across the shore, wherever that runs.
    vec2 e = vec2(6. / 8000., 0.), out_ = vec2(texture2D(uShore, vGround.xy + e).r - texture2D(uShore, vGround.xy - e).r, texture2D(uShore, vGround.xy + e.yx).r - texture2D(uShore, vGround.xy - e.yx).r);
    waveN = normalize(waveN - vec3(out_.x, 0., out_.y) / max(length(out_), 1e-3) * rise_);
  }
  // Long streaks lie along the wind, and broad patches of ruffled water.
  vec4 wide = noise4(mat2(.7071, .7071, -.7071, .7071) * gp * vec2(.0009, .0062));
  sea *= mix(.7 + .42 * wide.g + .22 * wide.b, 1., max(lagoon, calmer.x));
  // The Dubai Fountain: rings and arms of nozzles over a darker floor, see lake-show.ts.
  if (lagoon > .9 && wet > .5) {
    float ring = nozzles(gp), soft = .35 + fwidth(gp.x) * .7;
    sea = mix(sea, vec3(.012, .15, .19), smoothstep(-.6, .6 + soft, basin(gp)) * .8);
    sea = mix(sea, vec3(.006, .045, .06), (1. - smoothstep(.3, .3 + soft, mix(abs(ring - 1.), max(ring - .9, 0.), smoothstep(.3, 1.2, soft)))) * .75);
    // Where the jets fall back the water is torn up and white, and the mirror breaks.
    float show_ = showing(t, uNight);
    if (show_ > 0.) {
      vec4 torn = noise4(gp * 1.9 + vec2(t * 1.3, -t)), drops = noise4(gp * 5.3 - vec2(t * 2.1, t * 1.7));
      float stir = exp(-ring * .3) * show_;
      waveN = normalize(waveN + vec3(torn.r - .5, 0., torn.g - .5) * stir * .55 + vec3(drops.r - .5, 0., drops.g - .5) * stir * .3);
      sea = mix(sea, vec3(.55), smoothstep(.62, .85, torn.b * .5 + drops.b * .5 + stir * .2) * stir * .55);
    }
  }
  sea = mix(sea, vec3(.7, .71, .7) * mix(1., froth_, smoothstep(2., .3, px)), foam_ * .9 * (1. - lagoon));
  // Backs of waves are lit through, their fronts show the depth. Nearby the
  // mirror tells them apart; further out, where they run together, this does.
  float back_ = dot(waveN.xz, normalize(V.xz + 1e-4)) * mix(.8, 6., smoothstep(30., 450., dist));
  sea *= 1. + (.7 - .45 * smoothstep(.2, .5, calmer.x)) * back_ / (1. + abs(back_));
  // The steepest waves of the open sea break into white caps.
  float crest_ = mix(.06, .017, smoothstep(60., 450., dist)), cap = smoothstep(crest_, crest_ * 1.8, 1. - waveN.y) * smoothstep(1400., 400., dist) * (1. - max(calmer.x, lagoon));
  sea = mix(sea, vec3(.5, .54, .55), cap * .55);
  // Foam catches what light there is, at night that of the city and the moon.
  vec3 surface_ = seaLight(sea, V, waveN, dist) + vec3(.03, .032, .036) * froth_ * foam_ * uNight * (1. - lagoon);
  float mirror = max(lagoon, inlandish);
  if (uNight > .8 && mirror < 1.) {
    // Towards the city the sea carries its lights as well, broken by the swell.
    surface_ += vec3(.0035, .0045, .006) * uNight;
    float ashore = smoothstep(-.1, .45, (V.x + V.z) * .7071) * (1. - mirror) * smoothstep(5000., 1500., dist);
    if (ashore > 0. && uMotion > .5) surface_ += streaks(V, abs(V.y), waveN, gp) * uNight * ashore * .12 * smoothstep(.2, .03, abs(V.y));
  }
  if (mirror * wet > 0.) {
    // Still water between towers mirrors them, not the open sky.
    vec3 R = reflect(V, normalize(vec3(waveN.x * .6, 1., waveN.z * .6)));
    vec4 seen_ = uMirrorOn > 0. ? towers(vWorldP, V, waveN) : vec4(0.);
    // After dark its ripples show as much of the black sky as of the shore. What is lit
    // on the shore opposite stands out all the more, as every photograph of a quay shows.
    float fres = (.02 + .8 * pow(1. - clamp(-V.y, 0., 1.), 5.)) * mix(1., .7 + .55 * seen_.a, LATE);
    vec3 calm = sea * mix(.42 + .8 * max(uSun.y, 0.) * gSunny, .4 + .5 * max(uSun.y, 0.), inlandish) * uDay + fres * mix(cityMirror(vec3(R.x, abs(R.y) + .01, R.z), vWorldP), seen_.rgb, seen_.a);
    calm += sea * mix(uNight * mix(.12, .03, lagoon), .012, LATE);
    if (uNight > .05 && uMirrorOn < .5) {
      // Lines of light only where lamps stand on the shore that is looked at.
      vec2 on_ = normalize(V.xz + 1e-5);
      vec3 shore_ = lampsAt(vWorldP + vec3(on_.x, 0., on_.y) * 24., 14.).rgb + lampsAt(vWorldP + vec3(on_.x, 0., on_.y) * 62., 30.).rgb + lampsAt(vWorldP + vec3(on_.x, 0., on_.y) * 150., 70.).rgb;
      float far_ = smoothstep(500., 1100., distance(cameraPosition.xz, vWorldP.xz) + 150.);
      calm += streaks(V, abs(R.y), waveN, gp) * uNight * .5 * smoothstep(1., .55, abs(V.y) * 2.2) * max(smoothstep(.02, .6, dot(shore_, vec3(.4))), far_);
    }
    surface_ = mix(surface_, calm, mirror);
  }
  // The last of a wave is so thin that the sand shows through.
  float sheet = smoothstep(-.5, .5, swash / max(fwidth(swash), .15)) * mix(1., .3 + .7 * max(smoothstep(0., 2.6, swash), foam_), beach);
  gGlow = mix(gGlow, surface_, sheet);
  diffuseColor.rgb *= 1. - sheet;
}
gWater = wet;`,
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
void main() { vDir = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww;
#ifdef USE_REVERSED_DEPTH_BUFFER
  gl_Position.z = 0.;
#endif
}`,
    fragmentShader: `varying vec3 vDir;
${uniformsHead}${noise}${sky}${cloudShader}${weatherShader}${grade}
float fbm(vec2 p) {
  return noise4(p).r * .5 + noise4(p * 2.1 + 7.).g * .25 + noise4(p * 4.3 + 3.).b * .14 + noise4(p * 8.9).r * .08 + noise4(p * 18.).g * .04;
}
void main() {
  vec3 d = normalize(vDir);
  vec3 c = skyColor(d);
  float s = max(dot(d, uSun), 0.), h = max(d.y, 0.);
  float up = uDusk.r > 0. ? 0. : smoothstep(-.12, .02, uSun.y);
  c += uSunColor * smoothstep(.99965, .9998, s) * 12. * up;
  // Mostly clear: a few faint veils of cirrus and dust.
  vec2 q = d.xz / (h + .12);
  q = mat2(.86, -.5, .5, .86) * q * vec2(1., 2.1);
  q += (noise4(q * .5 + 20.).rg - .5) * 1.6;
  // They lie so high that they hardly move against the sky.
  float veil = smoothstep(.03, .3, h) * smoothstep(.35, .65, noise4(q * .16 + 5.).r);
  if (veil > 0.) veil *= smoothstep(.56, .9, fbm(q * .8 - uCloud.xy * 1.3e-4));
  vec3 cloud = mix(uHorizon, vec3(1.), .4) * (1. - uNight * mix(.95, .2, smoothstep(.05, .17, uDay) * step(.99, uNight))) + uSunColor * pow(s, 5.) * .25 * up;
  // The evening sky is clear.
  float cloudy = uDusk.r > 0. ? .15 : 1.;
  c = mix(c, cloud, veil * .42 * cloudy);
  if (uNight > .2) {
    // The city outshines all but the brightest stars.
    vec2 st = d.xz / (abs(d.y) + .3) * 190.;
    c += step(.9996, hash12(floor(st))) * uNight * uNight * .1 * smoothstep(.6, .05, uDay * step(.99, uNight) * 4.) * smoothstep(.08, .35, h) * smoothstep(.5, .1, length(fract(st) - .5));
  }
  // The sheet of small clouds that also shades the ground, seen from below.
  float low = ${DECK}. - cameraPosition.y;
  if (d.y > 0. && low > 100. && uCloud.z > 0.) {
    // Drawn closer together near the horizon than a level sheet would be, or
    // the depth of the clouds would be lost.
    vec2 reach = d.xz / (d.y + .1);
    // Three slices one above the other, each smaller, heap up into a cloud: grey
    // and flat below, white where the sun gets at it, torn and thin at the rim.
    float many = uMotion < 1.5 ? 1. : 3.;
    vec2 at = cameraPosition.xz + reach * low;
    float body = cloudAt(at);
    if (body > -1.4) {
      vec2 e = at - uCloud.xy;
      vec4 b = noise4(e * .0052), k = noise4(e * .0136 + b.rg * 1.3), h = noise4(e * .037 + k.rg * 1.6);
      float torn = (b.r - .5) * 2.3 + (k.g - .5) * 1.5 + (h.b - .5) * .8 - 2. * smoothstep(-1., -1.4, body);
      float whole = 0., far = exp(-uAir.x * length(reach) * low * .75);
      vec3 lit = vec3(0.), sheet = mix(uHorizon, uSky, .25), sunlit = uSunColor * (.36 + .7 * pow(s, 10.));
      // The side towards the sun is thinner there than here.
      float side = clamp(.5 + (body - cloudAt(at + uLight.xz / max(uLight.y, .2) * 190.)) * .45, 0., 1.);
      for (float i = 0.; i < many; i++) {
        float n = (i < .5 ? body : cloudAt(at + reach * i * 60.)) + torn - i * (.35 + .25 * i);
        float here = smoothstep(-.2, 1.5, n) * (1. - whole);
        // Thick parts let little light down to the viewer.
        float under = smoothstep(.5, 3.2, n) * (1. - .4 * i);
        lit += here * (sheet * mix(.98, .62, under) + sunlit * mix(side, side * .35, under) * (1. + .25 * i));
        whole += here;
      }
      // At night the city lights them from below and the moon their rims.
      lit = lit * mix(1., mix(.06, .92, smoothstep(.05, .17, uDay) * step(.99, uNight)), uNight) + whole * (vec3(.033, .029, .029) + vec3(.05, .055, .06) * pow(max(dot(d, uLight), 0.), 12.)) * step(.99, uNight);
      c = mix(c, lit / max(whole, 1e-3), whole * .92 * far * cloudy * smoothstep(.0, .05, d.y));
    }
  }
  if (uNight > .99) {
    // The moon, half a degree wide, with its dark seas.
    vec3 m = cross(d, uLight);
    float off = length(m) / .0052;
    if (dot(d, uLight) > 0.) {
      c += (1. - uRain.y) * vec3(.92, .9, .82) * smoothstep(1.06, .94, off) * (1.1 - .5 * noise4(m.xz * 700. + 40.).r) * sqrt(max(1.05 - off * off, 0.));
      c += (1. - uRain.y) * vec3(.03, .034, .045) * exp(-off * .22);
    }
  }
  if (uFog.w > 0.) c = mix(fogLight(d * 3000.), c, fogBefore(d));
  gl_FragColor = vec4(c, 1.);
  ${graded}
  #include <colorspace_fragment>
}`,
  });
}
