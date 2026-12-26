// Ground of the plaza at the metro station DMCC and of the streets up to Almas
// Tower in one mesh: slabs in triangles, setts, kerbs, gravel and road paint. What a
// surface is made of travels with its corners.
import * as THREE from "three";
import { asphalt } from "../road-material";
import { patch } from "../shaders";
import { refine, rights } from "./jlt-plaza-ground";
import type { Spot } from "./jlt-plaza-plan";
import type { Point } from "./kit";

/** Numbers of the surfaces in the shader. */
const GROUND = {
  /** Triangles of 30 cm; darker ones stand together in larger triangles. */
  slabs: 0,
  /** A row of dark pavers, 30 by 15 cm. */
  edge: 1,
  /** Grey blocks of 20 by 10 cm, laid herringbone. */
  setts: 2,
  /** The same under yellow and white paint. */
  yellow: 3,
  white: 4,
  /** Kerb stones a metre long, plain and black and white by turns. */
  kerb: 5,
  painted: 6,
  soil: 7,
  /** Crushed yellowish limestone. */
  gravel: 8,
  /** Cast covers of shafts. */
  cover: 9,
  /** The raised crossing: stripes on dark setts, pale blue and yellow beside. */
  table: 10,
  asphalt: 11,
  /** Yellow slabs with studs for the blind. */
  guide: 12,
  /** Pale setts in running bond on the islands between the lanes. */
  pale: 13,
  /** Reddish setts at the way into Cluster D. */
  red: 14,
  concrete: 15,
  /** Slabs of several sizes and tones in courses, on the walks by the lakes. */
  flags: 16,
  /** Dark granite along both sides of those walks. */
  granite: 17,
  /** Short lawn with bare brown patches. */
  lawn: 18,
} as const;
export type Laid = keyof typeof GROUND;

/** The paving lies so far above the terrain, a finger over that of the map. */
export const PAVED = 0.225;

let shared: THREE.MeshStandardMaterial | null = null;
function material() {
  shared ??= patch(new THREE.MeshStandardMaterial(), "dubai-station-ground", {
    vertexHead: "attribute vec3 aOn; varying vec3 vOn; varying vec3 vGroundN;",
    vertexMain: "vOn = aOn; vGroundN = mat3(modelMatrix) * objectNormal;",
    fragmentHead: /* glsl */ `
varying vec3 vOn; varying vec3 vGroundN;
${asphalt}
// How much of a pixel a joint takes, w metres wide and d metres away.
float seam(float d, float w, float px) { return smoothstep(w * .5 + px, w * .5 - min(px, w * .4), d) * min(w * 1.3 / px, 1.); }`,
    color: /* glsl */ `
float kind = floor(vOn.z + .5);
vec2 at = vOn.xy; float px = max(max(fwidth(at.x), fwidth(at.y)) * .7, 1e-4);
vec4 n1 = noise4(at * .31 + 3.), n2 = noise4(at * 2.3 + 11.);
float close = 1. - smoothstep(.0012, .012, px), mid = 1. - smoothstep(.03, .2, px);
float grain = (hash12(floor(at * 380.)) - .5) * close + (noise4(at * 55.).r - .5) * .4 * (1. - smoothstep(.006, .03, px));
vec3 c = vec3(.3); gRough = .84;
if (kind < .5) {
  // Triangles: u runs along the plaza, v sixty degrees aside.
  const float SIDE = .3, CELL = 6.;
  vec2 q = vec2(at.y - at.x * .57735, at.x * 1.1547) / SIDE, unit = floor(q), f = q - unit;
  float over = step(1., f.x + f.y);
  vec2 cell = floor(unit / CELL), o = unit - cell * CELL;
  // Fields of darker slabs: large in the middle of the plaza, small at its edges.
  vec2 mid_ = (cell + .5) * CELL * SIDE; vec2 place = vec2(mid_.y * .866, mid_.x + mid_.y * .5);
  vec2 way = place - vec2(-30., clamp(place.y, 0., 30.));
  float size = clamp(floor(6.6 - max(length(way * vec2(1., .75)) - 7.5, 0.) * .29 + (hash12(cell + 7.) - .5) * 1.2 - max(3. - place.y, 0.) * .24), 0., 5.);
  float s = o.x + o.y + over;
  float up = step(s, size - .5), down = step(CELL - .5, s) * step(o.x, size - .5) * step(o.y, CELL - 1.5) * step(1., size);
  float tone = hash12(cell * 1.7 + 3.);
  vec3 pale = vec3(.318, .316, .302), grey = mix(vec3(.168, .175, .186), vec3(.215, .22, .226), tone), dark = vec3(.138, .146, .158);
  c = mix(mix(pale, grey, up), dark, down * (1. - up));
  c *= 1. + (hash12(unit * 1.3 + over * 57.) - .5) * .16 * mix(.35, 1., mid);
  float d = min(min(f.x, f.y), abs(1. - f.x - f.y)); d = min(d, min(1. - f.x, 1. - f.y)) * SIDE * .866;
  c *= .92 + .16 * n1.r * n2.g + .1 * (n1.b - .5);
  c = mix(c, c * .3, seam(d, .009, px) * .8);
  c *= 1. + grain * .4;
} else if (kind < 1.5) {
  vec2 p = vec2(at.x, mod(at.y, .3)); float d = min(p.y, .3 - p.y);
  c = vec3(.19, .195, .203) * (1. + (hash12(vec2(floor(at.y / .3), 3.)) - .5) * .2 * mid) * (1. - .7 * seam(d, .009, px)) * (1. + grain * .35) * (.9 + .2 * n1.r);
} else if (kind < 4.5 || (kind > 9.5 && kind < 10.5) || (kind > 12.5 && kind < 14.5)) {
  // Blocks: herringbone, on the islands in running bond.
  vec2 size = vec2(.1, .2), cell, f, p = at;
  if (kind > 12.5) {
    float row = floor(p.x / size.x); p.y += mod(row, 2.) * .1;
    cell = vec2(row, floor(p.y / size.y)); f = mod(p, size);
  } else {
    p = mat2(.7071, .7071, -.7071, .7071) * at;
    vec2 q = p / .1, k0 = floor(q); float k = mod(k0.x - k0.y, 4.); bool flat_ = k < 1.5;
    cell = flat_ ? vec2(k0.x - k, k0.y) : vec2(k0.x, k0.y + k - 3.);
    f = (q - cell) * .1; size = flat_ ? size.yx : size;
  }
  vec2 e = min(f, size - f); float joint = seam(min(e.x, e.y), .0075, px), h1 = hash12(cell + 9.);
  c = kind > 13.5 ? vec3(.29, .2, .19) : kind > 12.5 ? vec3(.335, .33, .31) : vec3(.24, .237, .23);
  c *= (1. + (h1 - .5) * .26 * mid) * (.86 + .28 * n1.g + .1 * (n2.r - .5));
  c *= 1. - .22 * smoothstep(.66, .85, noise4(at * .5 + 17.).b);
  if (kind > 9.5 && kind < 10.5) {
    // Stripes for those who walk, waves of blue and yellow for those who drive.
    float wave = sin(at.y * .8 + 1.7 * sin(at.x * .9) + at.x * 1.2);
    vec3 field = wave > .45 ? vec3(.56, .5, .22) : wave < -.55 ? vec3(.56, .57, .55) : vec3(.34, .45, .57);
    c = abs(at.x) < 2.1 ? mix(vec3(.16, .135, .145), vec3(.6, .59, .58), stripe(at.y / 1.1, .5, px / 1.1)) : field;
    c *= .82 + .24 * n2.r + (h1 - .5) * .12 * mid;
  } else if (kind > 2.5 && kind < 4.5) {
    float wear = smoothstep(.72, .34, noise4(at * 3.1 + 5.).r + .5 * (noise4(at * 21.).g - .5));
    c = mix(c, (kind < 3.5 ? vec3(.62, .37, .05) : vec3(.6, .6, .58)) * (.86 + .2 * n2.g), .5 + .42 * wear);
  }
  c = mix(c, c * .42, joint * .85) * (1. + grain * .3);
} else if (kind < 6.5) {
  float along = at.y, part = floor(along), d = min(fract(along), 1. - fract(along));
  c = kind > 5.5 ? mix(vec3(.6, .59, .56), vec3(.03), stripe(along * .5, .5, px * .5)) : vec3(.4, .388, .36);
  c = mix(c, vec3(.3, .285, .26), smoothstep(.6, .8, noise4(at * 6. + part).r) * .45);
  c *= (.86 + .28 * n1.g * n2.r) * (1. - .6 * seam(d, .01, px)) * mix(.6, 1., smoothstep(0., .09, at.x)) * (1. + grain * .3);
} else if (kind < 7.5) {
  c = mix(vec3(.13, .092, .062), vec3(.235, .176, .12), n1.r * .6 + n2.g * .4) * (.8 + .4 * noise4(at * 9.).r) * (1. + grain * .9);
  gRough = 1.;
} else if (kind < 8.5) {
  float near = 1. - smoothstep(.006, .04, px); vec2 q = at / .045, c0 = floor(q); float d1 = 9., d2 = 9., id = 0.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(i, j), k = c0 + g, r = g + .5 + (vec2(hash12(k + 3.), hash12(k + 57.)) - .5) * .86 - fract(q);
    float d = max(abs(r.x) + .38 * abs(r.y), abs(r.y) + .3 * abs(r.x));
    if (d < d1) { d2 = d1; d1 = d; id = hash12(k + 11.); } else if (d < d2) d2 = d;
  }
  c = mix(vec3(.46, .385, .285), vec3(.66, .585, .47), id) * mix(.8, mix(.34, 1.05, smoothstep(0., .2, d2 - d1)), near) * (.88 + .24 * n1.r);
  gRough = .95;
} else if (kind < 9.5) {
  vec2 q = abs(fract(at / .06) - .5); float pad = smoothstep(.46, .34, max(q.x, q.y));
  c = mix(vec3(.05), vec3(.19, .185, .175), mix(.55, pad, 1. - smoothstep(.01, .05, px))) * (.75 + .5 * n2.r); gRough = .55; gMetal = .35;
} else if (kind < 11.5) {
  vec2 grit; c = asphalt(at, px, grit); c = mix(c * .74, c * 1.5 + vec3(.012, .011, .009), .5); gRough = .93;
} else if (kind < 12.5) {
  vec2 q = fract(at / .06) - .5; float stud = smoothstep(.34, .22, length(q)) * mid;
  c = vec3(.6, .4, .12) * (.8 + .3 * stud) * (.85 + .3 * n2.g); vec2 e = mod(at, .3); c *= 1. - .5 * seam(min(min(e.x, .3 - e.x), min(e.y, .3 - e.y)), .008, px);
} else if (kind > 17.5) {
  // Blades seen from above, thin where many feet pass and brown where nothing grows.
  float blades = noise4(at * vec2(31., 47.)).r * .6 + noise4(at * vec2(83., 61.) + 5.).g * .4;
  float bare = smoothstep(.6, .78, noise4(at * .33 + 9.).r + .22 * (noise4(at * 1.9).g - .5));
  vec3 green = mix(vec3(.105, .142, .034), vec3(.215, .24, .066), n1.r * .55 + n2.g * .45);
  c = mix(green * mix(.9, .55 + .9 * blades, mid), vec3(.225, .165, .105) * (.75 + .5 * n2.r), bare * .8);
  gRough = 1.;
} else if (kind > 16.5) {
  vec2 e = vec2(min(at.x, .45 - at.x), min(mod(at.y, .9), .9 - mod(at.y, .9)));
  c = vec3(.118, .128, .148) * (1. + (hash12(vec2(floor(at.y / .9), 7.)) - .5) * .3) * (.86 + .28 * n1.r) * (1. - .55 * seam(e.y, .008, px)) * (1. + grain * .25);
  gRough = .6;
} else if (kind > 15.5) {
  // Courses across the walk, each parted elsewhere; hardly two slabs are alike.
  float row = floor(at.y / .62), off = hash12(vec2(row, 3.)) * 1.1, wide = .74 + .5 * hash12(vec2(row, 9.));
  vec2 q = vec2(at.x + off, at.y - row * .62); float col = floor(q.x / wide); q.x -= col * wide;
  float d = min(min(q.x, wide - q.x), min(q.y, .62 - q.y)), h1 = hash12(vec2(col, row) + 13.);
  c = h1 < .34 ? vec3(.315, .312, .315) : h1 < .6 ? vec3(.275, .29, .315) : h1 < .84 ? vec3(.34, .29, .278) : vec3(.4, .366, .32);
  c *= (.88 + .24 * n1.g) * (1. + (hash12(vec2(row, col) + 41.) - .5) * .14) * (1. - .6 * seam(d, .01, px)) * (1. + grain * .3);
} else c = vec3(.33, .325, .31) * (.82 + .3 * n2.g + .14 * n1.r) * (1. + grain * .4);
diffuseColor.rgb = max(c, 0.);`,
  });
  return shared;
}

/** Collects pieces of ground: b metres to the right, a metres ahead. */
export class Sheet {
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

  /** A flat piece over an outline; `middle` is where its own pattern begins. */
  lay(
    ring: Spot[],
    laid: Laid,
    up = 0,
    holes: Spot[][] = [],
    [b0, a0]: Spot = [0, 0],
  ) {
    const all = [ring, ...holes];
    const first = this.position.length / 3;
    const spots = all.flat();
    for (const [b, a] of spots)
      this.corner(b, PAVED + up, a, [0, 1, 0], [b - b0, a - a0, GROUND[laid]]);
    const [outer, ...inner] = all.map((r) =>
      r.map(([b, a]) => new THREE.Vector2(b, a)),
    );
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(outer, inner)) {
      const [p, q, r] = [spots[i], spots[j], spots[k]];
      const area =
        (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      const [m, n] = area > 0 ? [j, k] : [k, j];
      this.index.push(first + i, first + m, first + n);
    }
    return this;
  }

  /** A ribbon from `from` to `to` metres right of a line, its pattern along it. */
  strip(line: Spot[], laid: Laid, [from, to]: Point, up = 0, own = false) {
    const path = refine(line, 3);
    const right = rights(path);
    let along = 0;
    path.forEach(([b, a], i) => {
      if (i) along += Math.hypot(b - path[i - 1][0], a - path[i - 1][1]);
      for (const out of [from, to]) {
        const [p, q] = [b + right[i][0] * out, a + right[i][1] * out];
        this.corner(
          p,
          PAVED + up,
          q,
          [0, 1, 0],
          own
            ? [p, q, GROUND[laid]]
            : [Math.abs(out - from), along, GROUND[laid]],
        );
      }
      const k = this.position.length / 3;
      if (!i) return;
      const order = [k - 4, k - 3, k - 1, k - 4, k - 1, k - 2];
      if (to < from) order.reverse();
      this.index.push(...order);
    });
    return this;
  }

  /** A slope beside a line, from one height above the paving to another. */
  slope(line: Spot[], laid: Laid, wide: number, [near, far]: Point) {
    const right = rights(line);
    line.forEach(([b, a], i) => {
      for (const [out, up] of [
        [0, near],
        [wide, far],
      ]) {
        const [p, q] = [b + right[i][0] * out, a + right[i][1] * out];
        this.corner(p, PAVED + up, q, [0, 1, 0], [p, q, GROUND[laid]]);
      }
      const k = this.position.length / 3;
      if (!i) return;
      const order = [k - 4, k - 3, k - 1, k - 4, k - 1, k - 2];
      if (wide < 0) order.reverse();
      this.index.push(...order);
    });
    return this;
  }

  /** A painted line; the blocks show through it. */
  stroke(line: Spot[], wide: number, laid: Laid = "yellow", up = 0.013) {
    return this.strip(line, laid, [-wide / 2, wide / 2], up, true);
  }

  /** Kerb stones to the right of a line; the street lies on its left, lower. */
  kerb(
    line: Spot[],
    laid: Laid = "kerb",
    wide = 0.15,
    high = 0.012,
    low = 0.3,
  ) {
    const path = refine(line, 4);
    const right = rights(path);
    // Foot, chamfer, top and back: metres right, height, and their normals.
    const profile: [number, number, number, number][] = [
      [0, -low, -1, 0],
      [0, high - 0.03, -1, 0],
      [0.03, high, 0, 1],
      [wide, high, 0, 1],
      [wide, high, 1, 0],
      [wide, -low, 1, 0],
    ];
    const n = profile.length;
    let along = 0;
    path.forEach(([b, a], i) => {
      if (i) along += Math.hypot(b - path[i - 1][0], a - path[i - 1][1]);
      const [rb, ra] = right[i];
      for (const [out, h, side, top] of profile)
        this.corner(
          b + rb * out,
          PAVED + h,
          a + ra * out,
          [rb * side, top, -ra * side],
          [Math.max(h + PAVED, 0), along, GROUND[laid]],
        );
      if (!i) return;
      const k = this.position.length / 3 - n;
      for (const j of [0, 1, 2, 4])
        this.index.push(
          k - n + j,
          k + j + 1,
          k + j,
          k - n + j,
          k - n + j + 1,
          k + j + 1,
        );
    });
    return this;
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.position, 3),
    );
    const count = this.position.length / 3;
    const normal = new Int8Array(count * 4);
    for (let i = 0; i < count; i++)
      for (let k = 0; k < 3; k++)
        normal[i * 4 + k] = Math.round(this.normal[i * 3 + k] * 127);
    g.setAttribute("normal", new THREE.BufferAttribute(normal, 4, true));
    g.setAttribute("aOn", new THREE.Float32BufferAttribute(this.on, 3));
    g.setIndex(this.index);
    const mesh = new THREE.Mesh(g, material());
    mesh.receiveShadow = true;
    return mesh;
  }
}
