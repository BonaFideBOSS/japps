// Asphalt, lane markings and footpaths.
import * as THREE from "three";
import { patch } from "./shaders";
import { sandShader, windShader } from "./wind";

/** Asphalt at any distance: stones, wear, patches. Shared with car-park bays. */
export const asphalt = /* glsl */ `
// p is tile-local, so that fine grain keeps its precision far from the origin.
vec3 asphalt(vec2 p, float px, out vec2 grainN) {
  vec4 broad = noise4(p * .043), mid = noise4(p * .9), fine = noise4(p * 9.);
  // Stones of 4 to 12 mm, only where a pixel can show them.
  float n1 = smoothstep(.03, .008, px), n2 = smoothstep(.011, .003, px);
  vec4 stone = vec4(.5), dust = stone;
  if (n1 > 0.) { stone = noise4(p * 85.); dust = noise4(p * 210. + 9.); }
  float g = (stone.r - .5) * .5 * n1 + (dust.g - .5) * .42 * n2;
  grainN = ((stone.gb - .5) * n1 + (dust.rb - .5) * .8 * n2) * .42;
  // Neutral grey: on 129 photographs of streets it is darker and less blue than it was.
  vec3 c = vec3(.0602, .06, .0598) * (.72 + .36 * broad.r + .16 * mid.r + .1 * (fine.r - .5));
  c *= 1. + g;
  // Pale chips polished free by traffic.
  c += smoothstep(.8, .95, stone.a) * n1 * .042;
  c = mix(c, vec3(.13, .121, .108), smoothstep(.55, .95, broad.g * .6 + mid.b * .4) * .26); // dust
  return c;
}
`;

/** Grey paving blocks of 20 by 10 cm, laid along `q`; see DIAC's streets and car parks. */
const blocks = /* glsl */ `
vec3 blockPaving(vec2 p, vec2 q, float px, out vec2 grainN) {
  float near = smoothstep(.05, .012, px);
  vec2 b = vec2(q.y / .2, q.x / .1); b.x += .5 * mod(floor(b.y), 2.);
  float gap = stripe(b.x, .95, px / .2) * stripe(b.y, .91, px / .1);
  vec4 broad = noise4(p * .05), mid = noise4(p * 1.3), grit = noise4(p * 60.);
  grainN = (grit.gb - .5) * .3 * near;
  vec3 c = vec3(.228, .234, .238) * (.84 + .2 * broad.r + .14 * mid.r);
  c *= 1. + (hash12(floor(b)) - .5) * .34 * near;
  c *= mix(1., .66 + .34 * gap, near) * (.93 + .14 * grit.r);
  return mix(c, vec3(.24, .215, .18), smoothstep(.6, .95, broad.g) * .25);
}
`;

/**
 * `clear` marks the coarse roads of the far view: they are pulled out of the
 * simplified ground, and left out within that distance of the camera.
 */
export function roadMaterial(clear?: THREE.IUniform<number>) {
  return patch(
    new THREE.MeshStandardMaterial({
      polygonOffset: true,
      polygonOffsetFactor: clear ? -1.5 : 0,
      polygonOffsetUnits: clear ? -6 : -2,
      side: THREE.DoubleSide,
    }),
    clear ? "dubai-road-far" : "dubai-road",
    {
      uniforms: clear ? { uClear: clear } : {},
      vertexHead: `
attribute vec3 aRoad; attribute vec4 aTrim; attribute vec4 aCode;
varying vec3 vRoad; varying vec4 vEnds; varying vec2 vLane; varying vec4 vCode;`,
      vertexMain: `vRoad = aRoad; vEnds = vec4(aTrim.xy, position.xz); vLane = aTrim.zw; vCode = floor(aCode * 255. + .5); float order = floor(vCode.x / 32.); vCode.x -= order * 32.;`,
      // Of two roads that share the asphalt the one of the higher order is seen. Crossings, tram beds and, above
      // them, rails share a plane with asphalt too and lie on top of it.
      nearer: `4e-7 * order + 2e-6 * (vCode.x > 20.5 && vCode.x < 21.5 ? 2. - mod(vCode.y, 2.) : vCode.x < 8.5 ? mod(floor(vCode.y / 8. + .001), 2.) : 0.)`,
      fragmentHead: `varying vec3 vRoad; varying vec4 vEnds; varying vec2 vLane; varying vec4 vCode;
vec2 grainN = vec2(0.);
float bit(float f, float b) { return mod(floor(f / b + .001), 2.); }
float line(float x, float half_, float w) { return clamp((half_ - abs(x)) / max(w, 1e-3) + .5, 0., 1.) * min(1., half_ * 2. / max(w, 1e-3)); }
${asphalt}${blocks}${clear ? "" : `${windShader}${sandShader}`}${clear ? "uniform float uClear;" : ""}`,
      color: /* glsl */ `${clear ? "if (length((vViewPosition * mat3(viewMatrix)).xz) < uClear) discard;" : ""}
float kind = floor(vCode.x + .5), flags = floor(vCode.y + .5), age = floor(vCode.z / 16. + .01), count = max(mod(floor(vCode.z + .5), 16.), 1.), ahead = floor(vCode.w / 16. + .01), extra = mod(floor(vCode.w + .5), 16.);
float x = vRoad.x, s = vRoad.y, hw = vRoad.z;
vec2 lp = vEnds.zw;
float px = max(length(dFdx(lp)), length(dFdy(lp)));
float wx = max(fwidth(x), 1e-4), ws = max(fwidth(s), 1e-4);
vec3 c;
gRough = .93;
float ends = min(vEnds.x, vEnds.y);
bool drive = kind < 8.5 && bit(flags, 4.) < .5;
if (drive || kind > 13.5 && kind < 14.5) {
  bool stones = bit(flags, 128.) > .5;
  c = stones ? blockPaving(lp, kind < 8.5 ? vec2(x + 40., s) : lp + 500., px, grainN) : asphalt(lp, px, grainN);
  // Asphalt pales and warms as it ages; every road was laid in another year.
  if (age > .5 && !stones) c *= mix(vec3(.94, .95, .97), vec3(1.34, 1.3, 1.22), (age - 1.) / 14.);
  // The black of a new surface bleaches to pale grey within ten years: streets
  // of one kind and width in a quarter were laid at about the same time. Whole
  // numbers only, so that neighbouring pixels agree. A junction is paved in one
  // go: there the shades of its streets meet.
  else if (!stones) {
    float own = kind < 8.5 ? smoothstep(0., 16., ends) : 1.;
    float old = mix(.42, hash12(vec2(kind, count * 8. + ahead)), own) * .7 + .3 * noise4(lp * .0021).g;
    c = mix(c * .74, c * 1.5 + vec3(.012, .011, .009), old * old * (3. - 2. * old));
  }
  if (kind < 8.5) {
    float oneway = bit(flags, 1.), isLink = bit(flags, 2.);
    // Lanes count from the right-hand edge, which is at -x; the first 'ahead' run forward.
    float k = vLane.x, laneW = vLane.y;
    float onRight = x + hw - k * laneW, onLeft = hw - x - (count - k) * laneW;
    float middle = (k - ahead) * laneW; // across from the line between the two directions
    float inLane = fract(k), side = abs(inLane - .5);
    // Wear fades out towards junctions, where traffic turns every way.
    float worn = smoothstep(0., 9., ends) * step(0., k) * step(k, count) * smoothstep(.9, .35, wx) * (kind < 6.5 ? 1. : .45) * (stones ? .3 : 1.);
    vec4 along = noise4(vec2(floor(k) * 7.3 + 3., s * .05));
    // On photographs of Sheikh Zayed Road the asphalt is nearly even from edge to edge.
    c *= 1. + (.05 * smoothstep(.15, .02, abs(side - .23)) - .02) * (.5 + along.b) * worn;
    c *= 1. - (.02 + .17 * along.r * along.r) * smoothstep(.13, .0, side) * worn; // oil line
    // Trench repairs and overlays, sealed with bitumen.
    vec2 patchId = vec2(floor(k), floor(s / 17.));
    float roll = hash12(patchId + kind * 3.1 + count * 8.); // whole numbers only: neighbouring pixels must agree
    vec2 q = vec2(inLane, fract(s / 17.));
    vec2 lo = vec2(.06 + .2 * fract(roll * 57.), .1 + .4 * fract(roll * 91.)), hi = lo + vec2(.35 + .35 * fract(roll * 23.), .08 + .4 * fract(roll * 131.));
    vec2 in2 = min(q - lo, hi - q) * vec2(laneW, 17.);
    float inside_ = min(in2.x, in2.y);
    float fresh = step(roll, .07) * worn;
    c *= 1. - fresh * smoothstep(-px, px, inside_) * .26;
    c *= 1. - fresh * line(inside_, .035, px) * .45;
    // Paving joints between lanes and across the carriageway.
    float joint = line((inLane - (inLane > .5 ? 1. : 0.)) * laneW - .13, .008, wx) + line(mod(s + 31. * along.g, 74.) - 37., .012, ws) * .8;
    c *= 1. - .4 * clamp(joint, 0., 1.) * worn * smoothstep(.05, .01, px);
    // Sand and rubber gather along the kerb, darkest in the last hand's breadth. In a
    // junction the kerb turns away and leaves the edge of the street in mid-road.
    float rim = hw - abs(x) + (along.a - .5) * .5, kerb = smoothstep(1., 7., ends);
    c = mix(c, vec3(.17, .152, .128), .42 * kerb * smoothstep(1., .12, rim) * smoothstep(1.2, .3, wx) * (kind < 1.5 ? .5 : 1.));
    c *= 1. - .4 * kerb * smoothstep(.14, .03, hw - abs(x)) * smoothstep(.2, .05, wx);
    // Hairline cracks sealed in black.
    float web = abs(noise4(lp * .33 + noise4(lp * 1.7).rg * .5).b - .5);
    c *= 1. - .5 * smoothstep(.012, .004, web) * smoothstep(.62, .75, noise4(lp * .021 + 5.).a) * smoothstep(.06, .015, px);

    float plain = bit(extra, 1.);
    float paint = 0.; vec3 tint = vec3(.62, .615, .59);
    vec3 yellow = vec3(.66, .43, .055);
    float zebra = bit(flags, 8.);
    bool dual = ahead < count - .5;
    // Main roads after pictures: dashes of 3 m with gaps of 9 m, others 3 m with gaps of 6 m.
    float wayside = bit(extra, 8.), beat = mix(9., 12., wayside);
    if (zebra > .5) {
      paint = stripe((x + hw) / 1.05 + .25, .5, wx / 1.05) * step(.12, ends) * step(abs(x), hw - .2);
    } else if (plain < .5) {
      float stopAhead = bit(flags, 16.) * step(vEnds.y, 32.) * (1. - bit(flags, 64.));
      if (!dual) {
        float dash = max(stripe((s + 1.5) / beat, 3. / beat, ws / beat), stopAhead);
        float d = (k - floor(k + .5)) * laneW;
        // A lane that opens or ends gets its line once a car fits beside it.
        float inner = step(.5, k) * step(k, count - .5) * step(1.6, hw - abs(x));
        paint = line(d, mix(.06, .08, wayside), wx) * inner * dash;
        if (kind < 4.5 && !stones) {
          float thin = mix(.07, .1, max(wayside, step(kind, 1.5)));
          float r = line(x + hw - max(onRight, .28), thin, wx), l = line(x - hw + max(onLeft, .28), thin, wx);
          // Where a ramp parts or joins, short white dashes take the place of the edge line.
          float gapR = bit(extra, 2.), gapL = bit(extra, 4.);
          paint = max(paint, max(r * gapR, l * gapL) * wayside * (1. - isLink) * stripe(s / 3., .5, ws / 3.));
          r *= 1. - gapR; l *= 1. - gapL;
          // Carriageways in Dubai are edged in yellow on both sides.
          tint = mix(tint, yellow, step(.001, l + r)); paint = max(paint, max(l, r));
        }
      } else if (kind < 6.5 && hw > 2.7) {
        float dash = max(stripe((s + 1.5) / 9., .3334, ws / 9.), step(vEnds.y, 14.) * bit(flags, 16.));
        // Bit 2 marks streets inside one estate: nothing is painted down their middle.
        float centre = kind < 3.5 ? line(abs(middle) - .14, .055, wx) : line(middle, .055, wx) * dash * (1. - step(4.5, kind) * bit(extra, 2.));
        paint = centre; tint = yellow;
        if (count > 2.5) {
          float d = (k - floor(k + .5)) * laneW;
          float inner = line(d, .055, wx) * step(.5, k) * step(k, count - .5) * step(laneW * .5, abs(middle)) * step(1.6, hw - abs(x)) * dash;
          tint = mix(tint, vec3(.62, .615, .59), step(.001, inner)); paint = max(paint, inner);
        }
        if (kind < 4.5 && !stones) {
          float e = line(hw - abs(x) - .28, .07, wx) * (1. - bit(extra, x < 0. ? 2. : 4.));
          tint = mix(tint, yellow, step(.001, e)); paint = max(paint, e);
        }
      }
      // Stop and give-way lines reach across the arriving lanes only.
      float dashed = bit(flags, 64.);
      float cut = mix(1., stripe((x + hw) / .9, .62, wx / .9), dashed);
      float thick = mix(.22, .15, dashed);
      float half_ = dual ? step(.12, -middle) : 1., back = dual ? step(.12, middle) : 1.;
      float bar = line(vEnds.y - .3, thick, ws) * bit(flags, 16.) * half_ + line(vEnds.x - .3, thick, ws) * bit(flags, 32.) * back;
      bar *= cut * step(abs(x), hw - .25);
      tint = mix(tint, vec3(.62, .615, .59), step(.001, bar)); paint = max(paint, bar);
    }
    // Paint thins where wheels cross it and never covers the stones fully.
    float bare = noise4(lp * 3.1).g * .5 + noise4(lp * 23.).r * .35 + noise4(lp * 85.).r * .35 * smoothstep(.03, .01, px);
    paint *= .93 - .5 * smoothstep(.62, .86, bare);
    c = mix(c, tint * (.86 + .2 * noise4(lp * 1.7).b), paint);
    gRough = mix(.92 - .06 * worn * smoothstep(.15, .03, abs(side - .23)) * (.4 + along.b), .62, paint);
    grainN *= 1. - paint * .6;
  }
  // Sodium lamps: pools of amber, strongest over the main roads.
  float busy = kind < 1.5 ? 4. : kind < 4.5 ? 2.8 : 1.8;
  // From a distance only the lit surface is left to see.
  float away = smoothstep(.02, .5, px);
  float pools = .5 + .5 * cos(s * .196 + x * .05);
  busy *= mix(.05 + .06 * pools * pools, .3, away);
  // The asphalt drinks the light: from a car it is nearly black, 40 of 255, and only
  // painted lines send light back. From the air the streets are brown with golden lamps.
  busy *= mix(.58, mix(3., 1.1, away), smoothstep(.12, .4, c.g));
  // Highways are a deeper amber than streets.
  gGlow = mix(vec3(1., .68, .32), bit(extra, 8.) > .5 ? vec3(1., .56, .2) : vec3(1., .6, .25), away) * c * uNight * busy * gFar;
  // Worn asphalt draws the light of lamps out into soft streaks, towards the eye.
  if (uNight > .9 && uMotion > .5 && lampNear(vRay + cameraPosition) > 0.) {
    vec3 at_ = vRay + cameraPosition, to_ = normalize(vRay);
    vec2 on_ = normalize(to_.xz + 1e-5);
    vec3 pool_ = lampMap(uLampBox, 0., at_.xz + on_ * 7., 0.).rgb + lampMap(uLampBox, 0., at_.xz + on_ * 17., 0.).rgb + lampMap(uLampBox, 0., at_.xz + on_ * 31., 0.).rgb * .7;
    float flat2 = 1. + min(to_.y, 0.); flat2 *= flat2; flat2 *= flat2;
    gGlow += pool_ * flat2 * (1.05 - gRough) * .16 * (.7 + .6 * noise4(lp * .7).b);
  }
} else {
  vec4 broad = noise4(lp * .06), fine = noise4(lp * 1.1), grit = noise4(lp * 17.);
  float n = broad.r * .45 + fine.r * .35 + grit.r * .35;
  if (kind < 9.5) { c = vec3(.4, .31, .205) * (.72 + .45 * n); c *= 1. - .12 * smoothstep(.3, .1, abs(abs(x) - .8)); }
  else if (kind < 10.5) {
    // Interlocking paths through parks.
    vec2 b = vec2(s / .2, (x + 8.) / .1); b.x += .5 * mod(floor(b.y), 2.);
    float near = smoothstep(.045, .012, max(wx, ws));
    float gap = stripe(b.x, .94, ws / .2) * stripe(b.y, .9, wx / .1);
    c = vec3(.37, .335, .285) * (.75 + .35 * n) * (1. + (hash12(floor(b)) - .5) * .28 * near) * mix(1., .72 + .28 * gap, near);
    c = mix(c, vec3(.3, .285, .265), step(hw - .14, abs(x)));
    if (bit(flags, 16.) > .5) c *= .7 + .3 * stripe(s / .34, .7, ws / .34);
    gGlow = vec3(1., .66, .34) * c * uNight * .3 * gFar;
  } else if (kind < 11.5) {
    // Cycle tracks: red asphalt, dashed centre line, white edges.
    c = asphalt(lp, px, grainN) * vec3(4.2, 1.6, 1.15);
    float m = max(line(x, .05, wx) * stripe((s + .5) / 3., .34, ws / 3.), line(hw - abs(x) - .12, .04, wx));
    c = mix(c, vec3(.6), m * .85);
  } else if (kind < 12.5) c = vec3(.46, .35, .22) * (.75 + .4 * n);
  else if (kind > 20.5 && kind < 21.5) {
    // Trams run in paved streets between grooved rails.
    float gap = stripe(s / .4, .95, ws / .4) * stripe((x + 8.) / .2, .93, wx / .2);
    c = vec3(.33, .315, .29) * (.8 + .3 * n) * mix(1., .8 + .2 * gap, smoothstep(.08, .02, max(wx, ws)));
    float bare = bit(flags, 1.), r = line(abs(x) - .72, .04, wx) * (1. - bare);
    c = mix(c, vec3(.36, .37, .39), r); c *= 1. - .7 * line(abs(x) - .66, .025, wx) * (1. - bare); gRough = mix(.85, .3, r);
  } else {
    // Railway: steel rails clipped to a concrete slab.
    c = vec3(.3, .29, .27) * (.75 + .4 * n);
    c *= 1. - .3 * stripe(s / .7, .35, ws / .7) * step(abs(x), 1.25) * step(ws, .5);
    float r = line(abs(x) - .72, .045, wx);
    c = mix(c, vec3(.32, .33, .35), r); gRough = mix(.9, .35, r);
  }
}
${clear ? "" : "if (uDust > .02) c = mix(c, vec3(.5, .385, .25), sandAt((vRay + cameraPosition).xz, px) * uDust * .28);"}
// The underside of a road is bare concrete: no line shows from below.
if (!gl_FrontFacing) { c = vec3(.3, .285, .26) * (.85 + .3 * noise4(lp * .35).b); gRough = .95; gGlow = vec3(0.); grainN = vec2(0.); }
diffuseColor.rgb = c;`,
      normal: `normal = normalize(normal + (viewMatrix * vec4(grainN.x, 0., grainN.y, 0.)).xyz);`,
    },
  );
}
