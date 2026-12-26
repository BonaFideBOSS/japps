// The ground of the corner at Cluster M: slabs, blocks, gravel, soil and kerbs
// in one mesh. What a surface is made of travels with its corners.
import * as THREE from "three";
import { asphalt } from "../road-material";
import { patch } from "../shaders";
import { level, PLAZA_AT, PLAZA_TURN, type Spot } from "./jlt-plaza-plan";
import type { Point } from "./kit";

/** Numbers of the surfaces in the shader. */
export const GROUND = {
  /** Pale slabs with bands of dark pavers every 3.3 m, both ways. */
  slabs: 0,
  /** One row of dark pavers, 30 cm square. */
  border: 1,
  /** Grey paving blocks of a car park, 20 by 10 cm. */
  blocks: 2,
  gravel: 3,
  soil: 4,
  /** Paler blocks of 20 by 10 cm on walkways, laid herringbone. */
  walk: 5,
  /** Road paint on blocks: white and yellow. */
  white: 6,
  yellow: 7,
  /** Concrete kerb, plain and painted black and white by the metre. */
  kerb: 8,
  painted: 9,
  /** Iron covers of drains and shafts. */
  iron: 10,
  /** Pale small blocks of the strip between the lanes. */
  pale: 11,
  /** Smooth concrete, such as the frame of a drain. */
  concrete: 12,
  /** Cast covers of shafts, with rows of raised pads. */
  cover: 13,
  /** Reddish blocks of the bays before the garage. */
  red: 14,
  /** Blocks of the way in, herringbone and a little browner. */
  entry: 15,
  /** The same asphalt as on the streets of the map. */
  asphalt: 16,
} as const;
export type Ground = keyof typeof GROUND;

/** Lamps of the place: where, metres of their light, how bright. */
const POOLS: [number, number, number, number][] = [
  [-13.9, -1.15, 3, 0.75],
  [-32.5, 0.95, 3, 0.7],
  [-33, 9.65, 3, 0.7],
  [-19.6, -14, 3, 0.7],
  [-35.6, -8.2, 3, 0.7],
  [-37.2, -4.6, 3, 0.6],
  [-37.4, -21.6, 3, 0.7],
  [-34.6, 18.4, 3, 0.7],
  [-35.6, 26.2, 3, 0.7],
  [-21.9, 34, 3, 0.7],
  [-35.7, 34.9, 3, 0.7],
  [-14.4, 45.5, 3, 0.7],
  [-46, -13.2, 3, 0.7],
  [-55, 14, 3, 0.7],
  [-34.4, 6, 4.5, 0.9],
];
/** From the lattice to the world. */
const place = ([b, a]: Spot) => {
  const [c, s] = [Math.cos(PLAZA_TURN), -Math.sin(PLAZA_TURN)];
  return [PLAZA_AT[0] + b * c + a * s, PLAZA_AT[1] + b * s - a * c];
};

let shared: THREE.MeshStandardMaterial | null = null;
/** One material for all of it; `vOn` is where on its surface a point lies. */
export function groundMaterial() {
  shared ??= patch(new THREE.MeshStandardMaterial(), "dubai-plaza-ground", {
    vertexHead:
      "attribute vec3 aOn; varying vec3 vOn; varying vec3 vGroundN; varying vec3 vGroundP;",
    vertexMain: `vOn = aOn; vGroundN = mat3(modelMatrix) * objectNormal;
vGroundP = (modelMatrix * vec4(transformed, 1.)).xyz;`,
    fragmentHead: /* glsl */ `
varying vec3 vOn; varying vec3 vGroundN; varying vec3 vGroundP;
vec3 groundN;
${asphalt}
// How much of a pixel a joint takes, w metres wide and d metres away.
float seam(float d, float w, float px) { return smoothstep(w * .5 + px, w * .5 - min(px, w * .4), d) * min(w * 1.3 / px, 1.); }
// Stones in the cells of a jittered grid: distance to the gap, lean and a number.
vec4 pebbles(vec2 q) {
  vec2 c = floor(q), f = fract(q), off = vec2(0.), id = c; float d1 = 9., d2 = 9.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(i, j), k = c + g, r = g + .5 + (vec2(hash12(k + 3.), hash12(k + 57.)) - .5) * .86 - f;
    float turn = hash12(k + 91.) * 3.14, cs = cos(turn), sn = sin(turn);
    vec2 e = vec2(r.x * cs + r.y * sn, (r.y * cs - r.x * sn) * 1.45);
    float d = max(abs(e.x) + .38 * abs(e.y), abs(e.y) + .3 * abs(e.x));
    if (d < d1) { d2 = d1; d1 = d; off = r; id = k; } else if (d < d2) d2 = d;
  }
  return vec4(d2 - d1, off, hash12(id + 11.));
}`,
    color: /* glsl */ `
float kind = floor(vOn.z + .5);
vec2 at = vOn.xy; float px = max(max(fwidth(at.x), fwidth(at.y)) * .7, 1e-4);
vec4 n1 = noise4(at * .37 + 3.), n2 = noise4(at * 2.3 + 11.);
float close = 1. - smoothstep(.0012, .012, px), mid = 1. - smoothstep(.02, .16, px);
float grain = (hash12(floor(at * 420.)) - .5) * close + (noise4(at * 55.).r - .5) * .4 * (1. - smoothstep(.006, .03, px));
vec3 lean = vec3(0.); vec3 c = vec3(.4); gRough = .86;
if (kind < 1.5) {
  vec2 q = kind < .5 ? mod(at + .15, 3.3) : vec2(9., mod(at.y, .3)), band = step(q, vec2(.3));
  // The last field before the way in is longer: no band crosses it.
  band.y *= step(at.y, 22.) + step(36., at.y);
  bool dark = kind > .5 || band.x + band.y > .5;
  // Pavers of the bands are half as wide as the slabs between them.
  vec2 size = kind > .5 ? vec2(.3) : dark ? vec2(.3) : vec2(.6);
  vec2 p = kind > .5 ? vec2(at.x, q.y) : mix(q - .3, q, dark ? 1. : 0.);
  vec2 cell = floor(p / size) + (kind > .5 ? vec2(0., floor(at.y / .3)) : floor((at + .15) / 3.3) * 7.);
  if (dark && kind < .5) p = mix(q - .3, q, band);
  if (dark && kind < .5) cell = floor(p / .3) + floor((at + .15) / 3.3) * 13. + band * 5.;
  vec2 f = mod(p, size), e = min(f, size - f);
  float d = kind > .5 ? min(min(at.x, .3 - at.x), e.y) : min(e.x, e.y), joint = seam(d, .009, px);
  float h1 = hash12(cell + 5.), h2 = hash12(cell * 1.7 + 31.);
  c = dark ? vec3(.198, .206, .21) : vec3(.295, .29, .275);
  c *= 1. + (h1 - .5) * (dark ? .2 : .13) * mix(.3, 1., mid);
  // Slabs dry from the middle, their edges stay darker; dust lies in patches.
  float worn = smoothstep(.02, .24, d) * (dark ? .3 : 1.);
  c *= .95 + .08 * worn * n2.g + .13 * (n1.r - .5) + .05 * (n1.b - .5);
  float dust = smoothstep(.56, .8, noise4(at * .9 + h2 * 9.).g) * (dark ? .35 : .6);
  c = mix(c, vec3(.345, .342, .325), dust * .35 * worn);
  // A few stains, old drops and specks of the stone.
  float stain = smoothstep(.74, .86, noise4(at * 1.35 + 40.).r) * smoothstep(.45, .75, n2.b);
  c *= 1. - .17 * stain;
  c *= 1. + grain * (dark ? .3 : .42);
  // Chips of light and dark stone in the washed surface.
  float chip = hash12(floor(at * 190.) + 3.);
  c *= 1. + (smoothstep(.9, 1., chip) * .24 - smoothstep(.1, 0., chip) * .22) * close * (dark ? .5 : 1.);
  c = mix(c, c * .3 + vec3(.012, .01, .008), joint * .85);
  // Chamfered edges catch the light, and no slab lies quite level.
  vec2 way = (step(size * .5, f) * 2. - 1.) * step(e, e.yx) * smoothstep(.014, .004, d) * close;
  lean.xz = way * .35 + (vec2(h1, h2) - .5) * .012 + (n2.rg - .5) * .02 * mid;
  gRough = dark ? .74 : .8;
} else if (kind < 2.5 || (kind > 4.5 && kind < 7.5) || (kind > 10.5 && kind < 11.5) || (kind > 13.5 && kind < 15.5)) {
  // Paving blocks in running bond, also under road paint; herringbone where
  // people walk and at the way in.
  bool zigzag = (kind > 4.5 && kind < 5.5) || kind > 14.5 || (kind > 5.5 && kind < 7.5 && at.y > 28.8);
  vec2 p = at, size = vec2(.1, .2), cell, f;
  if (zigzag) {
    vec2 q = p / .1, c = floor(q); float k = mod(c.x - c.y, 4.);
    bool flat_ = k < 1.5;
    cell = flat_ ? vec2(c.x - k, c.y) : vec2(c.x, c.y + k - 3.);
    f = (q - cell) * .1; size = flat_ ? size.yx : size;
  } else {
    float row = floor(p.x / size.x); p.y += mod(row, 2.) * size.y * .5;
    cell = vec2(row, floor(p.y / size.y)); f = mod(p, size);
  }
  vec2 e = min(f, size - f);
  float d = min(e.x, e.y), joint = seam(d, .0065, px), h1 = hash12(cell + 9.), h2 = hash12(cell + 71.);
  vec3 stone_ = kind > 4.5 && kind < 5.5 ? vec3(.245, .244, .238) : kind > 14.5 ? vec3(.205, .2, .196) : kind > 13.5 ? vec3(.21, .15, .148) : kind > 10.5 ? vec3(.335, .33, .315) : vec3(.198, .203, .208);
  stone_ *= 1. + (h1 - .5) * .3 * mid;
  // Tyres polish two tracks and leave rubber and oil where cars stand.
  stone_ *= .84 + .3 * n1.g + .1 * (n2.r - .5);
  stone_ *= 1. - .3 * smoothstep(.7, .85, noise4(p * .62 + 17.).b) * (kind < 2.5 ? 1. : .3);
  c = stone_ * (1. + grain * .3);
  if (kind > 5.5 && kind < 10.) {
    vec3 paint_ = kind < 6.5 ? vec3(.62, .62, .6) : vec3(.6, .33, .05);
    float wear = smoothstep(.62, .3, noise4(p * 3.1 + 5.).r + .5 * (noise4(p * 21.).g - .5));
    c = mix(c, paint_ * (.86 + .2 * n2.g), (.72 + .28 * wear) * (1. - .25 * joint));
  }
  c = mix(c, c * .42, joint * (kind > 5.5 && kind < 10. ? .5 : .85));
  lean.xz = (step(size * .5, f) * 2. - 1.) * step(e, e.yx) * smoothstep(.01, .002, d) * .4 * close + (vec2(h1, h2) - .5) * .035 * mid;
  gRough = .82;
} else if (kind < 3.5) {
  // Crushed limestone, two sizes over each other, dark in the gaps.
  float near = 1. - smoothstep(.006, .035, px);
  vec4 big = pebbles(at / .058), small = pebbles(at / .031 + 7.);
  float upper = smoothstep(.1, .3, big.x + .35 * (big.w - .45));
  float gap = mix(smoothstep(0., .22, small.x) * .62, smoothstep(0., .16, big.x), upper);
  float h1 = mix(small.w, big.w, upper); vec2 tilt = mix(small.yz, big.yz, upper);
  c = mix(vec3(.3, .235, .18), vec3(.5, .42, .345), h1) * (.86 + .28 * n1.r);
  c = mix(c, vec3(.26, .19, .145), step(.86, h1));
  c *= mix(.78, mix(.2, 1.06, gap), near) * (1. + grain * .3);
  c *= 1. - .22 * smoothstep(.6, .8, n1.b);
  // Where people walk it is paler, dusty and yellower.
  c = mix(c, c * vec3(1.52, 1.56, 1.5) + .03, smoothstep(4., 9., at.y));
  lean.xz = -(tilt * 1.3 + (vec2(h1, fract(h1 * 7.3)) - .5) * .9) * near;
  gRough = .95;
} else if (kind < 4.5) {
  // Sweet soil on sand, with crumbs, dry blades and dark damp patches.
  c = mix(vec3(.152, .111, .074), vec3(.272, .207, .143), n1.r * .6 + n2.g * .4);
  c *= .8 + .4 * noise4(at * 9.).r; c *= 1. + grain * .9;
  float straw = 0.;
  for (int k = 0; k < 3; k++) {
    vec2 q = at * (5.2 + float(k) * 1.7) + float(k) * 17.3, s = floor(q); q = fract(q) - .5;
    float t = hash12(s + 5.) * 3.1416, bow = q.x * cos(t) + q.y * sin(t);
    straw = max(straw, step(.62, hash12(s + 41.)) * smoothstep(.028, .008, abs(q.y * cos(t) - q.x * sin(t) + bow * bow * .4)) * smoothstep(.42, .3, abs(bow)));
  }
  c = mix(c, vec3(.42, .33, .2), straw * (1. - smoothstep(.003, .012, px)));
  c *= 1. - .45 * smoothstep(.45, .7, noise4(at * .8 + 23.).g);
  lean.xz = (noise4(at * 9.).rg - .5) * .8 * mid;
  gRough = 1.;
} else if (kind < 9.5) {
  // Kerb stones a metre long; at.y runs along them.
  float along = at.y, part = floor(along), d = min(fract(along), 1. - fract(along));
  c = vec3(.36, .35, .33);
  if (kind > 8.5) c = mix(vec3(.62, .61, .58), vec3(.028, .028, .03), stripe(along * .5, .5, px * .5));
  float chipped = smoothstep(.6, .8, noise4(at * 6. + part).r);
  c = mix(c, vec3(.3, .285, .26), chipped * .45);
  c *= .84 + .3 * n1.g * n2.r + .1 * (hash12(vec2(part, 3.)) - .5); c *= 1. + grain * .3;
  c *= 1. - .7 * seam(d, .01, px);
  // Dirt collects at the foot.
  c *= mix(.55, 1., smoothstep(0., .09, at.x));
} else if (kind > 15.5) {
  vec2 grit; c = asphalt(at, px, grit);
  // As worn as the street beside it, if that is known; see road-material.ts.
  float laid = floor((vOn.z - 16.) * 32. + .5);
  c = laid > .5 ? c * mix(vec3(.94, .95, .97), vec3(1.34, 1.3, 1.22), (laid - 1.) / 14.) : mix(c * .74, c * 1.5 + vec3(.012, .011, .009), .5);
  lean.xz = grit; gRough = .93;
} else if (kind > 12.5) {
  vec2 q = at / vec2(.075, .045); float row = floor(q.y);
  q = vec2(fract(q.x + mod(row, 2.) * .5), fract(q.y)) - .5;
  float pad = smoothstep(.44, .34, abs(q.x)) * smoothstep(.4, .26, abs(q.y));
  c = mix(vec3(.045, .044, .042), vec3(.185, .18, .17), mix(.55, pad, 1. - smoothstep(.01, .05, px))) * (.75 + .5 * n2.r);
  lean.xz = -q * (1. - pad) * .5 * close;
  gRough = .55; gMetal = .35;
} else if (kind > 11.5) {
  c = vec3(.3, .295, .28) * (.8 + .3 * n2.g + .16 * n1.r) * (1. + grain * .4);
} else {
  vec2 q = mod(at, .05) - .025; float bar = smoothstep(.013, .009, abs(q.x)) ;
  c = mix(vec3(.12, .118, .112), vec3(.02), bar * mid) * (.8 + .4 * n2.r);
  gRough = .6; gMetal = .4;
}
diffuseColor.rgb = max(c, 0.);
if (uNight > .01) {
  // Pools of light under the lanterns and in front of the lit shop.
  vec3 pool_ = vec3(0.);
${POOLS.map(([b, a, wide, bright]) => {
  const [x, z] = place([b, a]);
  return `  { vec2 d_ = vGroundP.xz - vec2(${x.toFixed(2)}, ${z.toFixed(2)}); float r_ = 1. + dot(d_, d_) * ${(1 / wide / wide).toFixed(4)}; pool_ += ${bright.toFixed(2)} / (r_ * sqrt(r_)); }`;
}).join("\n")}
  gGlow += diffuseColor.rgb * vec3(1., .74, .42) * pool_ * uNight;
}
// From the lattice to the compass.
vec2 to = mat2(.7513, .66, .66, -.7513) * lean.xz * step(.6, vGroundN.y);
groundN = normalize(normalize(vGroundN) + vec3(to.x, 0., to.y));`,
    normal: "normal = normalize((viewMatrix * vec4(groundN, 0.)).xyz);",
  });
  return shared;
}

/** Collects pieces of ground that follow the height of the place. */
export class GroundSheet {
  private position: number[] = [];
  private normal: number[] = [];
  private on: number[] = [];
  private index: number[] = [];

  private corner(b: number, y: number, a: number, n: number[], on: number[]) {
    this.position.push(b, y, -a);
    this.normal.push(...n);
    this.on.push(...on);
    return this.position.length / 3 - 1;
  }

  /**
   * A flat piece, `up` metres above the height of the place. Its pattern runs
   * with the lattice, or is turned by `turn` about its first corner.
   */
  lay(ring: Spot[], ground: Ground, up = 0, turn?: number, step = 2.2) {
    const flat = ring.map(([b, a]) => new THREE.Vector2(b, a));
    const known = new Map<string, number>();
    const [c, s] = [Math.cos(turn ?? 0), Math.sin(turn ?? 0)];
    const [b0, a0] = turn === undefined ? [0, 0] : ring[0];
    const put = ([b, a]: Spot) => {
      const key = `${b.toFixed(4)},${a.toFixed(4)}`;
      let k = known.get(key);
      if (k === undefined) {
        const [u, v] = [b - b0, a - a0];
        const slope = [
          (level(b - 0.4, a) - level(b + 0.4, a)) / 0.8,
          1,
          (level(b, a + 0.4) - level(b, a - 0.4)) / 0.8,
        ];
        const l = Math.hypot(...slope);
        k = this.corner(
          b,
          level(b, a) + up,
          a,
          slope.map((q) => q / l),
          [u * c + v * s, v * c - u * s, GROUND[ground]],
        );
        known.set(key, k);
      }
      return k;
    };
    const half = (p: Spot, q: Spot): Spot => [
      (p[0] + q[0]) / 2,
      (p[1] + q[1]) / 2,
    ];
    const long = (p: Spot, q: Spot) =>
      Math.hypot(p[0] - q[0], p[1] - q[1]) > step;
    // Long sides are halved, the same way for both pieces that share one.
    const split = (p: Spot, q: Spot, r: Spot) => {
      const cut = [long(p, q), long(q, r), long(r, p)];
      const many = cut.filter(Boolean).length;
      if (!many) {
        this.index.push(put(p), put(q), put(r));
        return;
      }
      const [pq, qr, rp] = [half(p, q), half(q, r), half(r, p)];
      if (many === 3) {
        split(p, pq, rp);
        split(pq, q, qr);
        split(rp, qr, r);
        split(pq, qr, rp);
      } else if (many === 1) {
        if (cut[0]) {
          split(p, pq, r);
          split(pq, q, r);
        } else if (cut[1]) {
          split(p, q, qr);
          split(p, qr, r);
        } else {
          split(p, q, rp);
          split(rp, q, r);
        }
      } else if (!cut[0]) {
        split(p, q, qr);
        split(p, qr, rp);
        split(rp, qr, r);
      } else if (!cut[1]) {
        split(p, pq, rp);
        split(pq, q, r);
        split(pq, r, rp);
      } else {
        split(pq, q, qr);
        split(p, pq, r);
        split(pq, qr, r);
      }
    };
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(flat, [])) {
      const [p, q, r] = [ring[i], ring[j], ring[k]];
      const area =
        (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      // b, a and up form a frame in which this order faces the sky.
      if (area > 0) split(p, q, r);
      else split(p, r, q);
    }
    return this;
  }

  /** A strip `wide` metres to the left or right of a line, pattern along it. */
  strip(
    line: Spot[],
    ground: Ground,
    [from, to]: [number, number],
    up = 0,
    start = 0,
  ) {
    const path = refine(line, 1.6);
    const right = rights(path);
    let along = start;
    path.forEach(([b, a], i) => {
      if (i) along += Math.hypot(b - path[i - 1][0], a - path[i - 1][1]);
      for (const out of [from, to]) {
        const [p, q] = [b + right[i][0] * out, a + right[i][1] * out];
        this.corner(
          p,
          level(p, q) + up,
          q,
          [0, 1, 0],
          [Math.abs(out - from), along, GROUND[ground]],
        );
      }
      const k = this.position.length / 3;
      if (i) {
        const order = [k - 4, k - 3, k - 1, k - 4, k - 1, k - 2];
        if (to < from) order.reverse();
        this.index.push(...order);
      }
    });
    return this;
  }

  /** A painted line `wide` metres about its middle; the paving shows through. */
  stroke(line: Spot[], wide: number, ground: Ground, up = 0.014) {
    const path = refine(line, 2.4);
    const right = rights(path);
    path.forEach(([b, a], i) => {
      for (const s of [-wide / 2, wide / 2]) {
        const [p, q] = [b + right[i][0] * s, a + right[i][1] * s];
        this.corner(p, level(p, q) + up, q, [0, 1, 0], [p, q, GROUND[ground]]);
      }
      const k = this.position.length / 3;
      if (i) this.index.push(k - 4, k - 3, k - 1, k - 4, k - 1, k - 2);
    });
    return this;
  }

  /**
   * A kerb: `high` above the ground on its left, `wide` to the right of the
   * line, closed at both ends.
   */
  kerb(
    line: Spot[],
    wide = 0.15,
    high = 0.14,
    ground: Ground = "kerb",
    round = false,
  ) {
    const path = refine(round ? [...line, line[0]] : line, 1.1);
    const right = rights(path, round);
    // Foot, chamfer, top and back: metres right, height, and their normals.
    const profile: [number, number, number, number][] = [
      [0, -0.1, -1, 0],
      [0, high - 0.03, -1, 0],
      [0.03, high, -0.5, 0.87],
      [0.03, high, 0, 1],
      [wide, high, 0, 1],
      [wide, high, 1, 0],
      [wide, -0.1, 1, 0],
    ];
    let along = 0;
    const n = profile.length;
    path.forEach(([b, a], i) => {
      if (i) along += Math.hypot(b - path[i - 1][0], a - path[i - 1][1]);
      const [rb, ra] = right[i];
      const y = level(b, a);
      for (const [out, h, side, top] of profile)
        this.corner(
          b + rb * out,
          y + h,
          a + ra * out,
          [rb * side, top, -ra * side],
          [Math.max(h, 0), along, GROUND[ground]],
        );
      if (!i) return;
      const k = this.position.length / 3 - n;
      for (const j of [0, 1, 3, 5])
        this.index.push(
          k - n + j,
          k + j + 1,
          k + j,
          k - n + j,
          k - n + j + 1,
          k + j + 1,
        );
    });
    if (!round) {
      const last = this.position.length / 3 - n;
      for (const k of [last - (path.length - 1) * n, last]) {
        const order = [0, 1, 4, 0, 4, 6].map((q) => k + q);
        this.index.push(...(k === last ? order : order.reverse()));
      }
    }
    return this;
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.position, 3),
    );
    const normal = Int8Array.from(this.normal, (v) => Math.round(v * 127));
    const four = new Int8Array((normal.length / 3) * 4);
    for (let i = 0; i < normal.length / 3; i++)
      four.set(normal.subarray(i * 3, i * 3 + 3), i * 4);
    g.setAttribute("normal", new THREE.BufferAttribute(four, 4, true));
    g.setAttribute("aOn", new THREE.Float32BufferAttribute(this.on, 3));
    g.setIndex(this.index);
    const mesh = new THREE.Mesh(g, groundMaterial());
    mesh.receiveShadow = true;
    return mesh;
  }
}

/** Points added so that no piece of a line is longer than `step`. */
export function refine(line: Spot[], step: number): Spot[] {
  const out: Spot[] = [line[0]];
  for (let i = 1; i < line.length; i++) {
    const [[b0, a0], [b1, a1]] = [line[i - 1], line[i]];
    const n = Math.max(Math.ceil(Math.hypot(b1 - b0, a1 - a0) / step), 1);
    for (let k = 1; k <= n; k++)
      out.push([b0 + ((b1 - b0) * k) / n, a0 + ((a1 - a0) * k) / n]);
  }
  return out;
}

/** One metre to the right of a line at each of its points, mitred. */
export function rights(path: Spot[], round = false): Point[] {
  const n = path.length;
  const of = (p: Spot, q: Spot): Point => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(q[1] - p[1]) / l, (p[0] - q[0]) / l];
  };
  return path.map((p, i): Point => {
    const before = path[i - 1] ?? (round ? path[n - 2] : undefined);
    const after = path[i + 1] ?? (round ? path[1] : undefined);
    const u = before ? of(before, p) : of(p, after as Spot);
    const v = after ? of(p, after) : u;
    const k = 1 / Math.max(1 + u[0] * v[0] + u[1] * v[1], 0.6);
    return [(u[0] + v[0]) * k, (u[1] + v[1]) * k];
  });
}

/** A smooth line through points, for the edges of beds. */
export function curve(points: Spot[], step = 0.7): Spot[] {
  const line = new THREE.CatmullRomCurve3(
    points.map(([b, a]) => new THREE.Vector3(b, 0, a)),
    false,
    "centripetal",
  );
  const n = Math.max(Math.round(line.getLength() / step), 2);
  return line.getSpacedPoints(n).map((p): Spot => [p.x, p.z]);
}
