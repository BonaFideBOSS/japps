// Flags that hang in calm air and stream in a gust. The cloth is folded in the
// vertex shader from the wind alone, whether it flies from one of the mapped
// poles, all drawn at once here, or belongs to a hand-made model (coat.ts).
import * as THREE from "three";
import { patch } from "./shaders";
import { windShader } from "./wind";

/** Pictures of `flagColor`, as numbered in scripts/dubai-map/flags.py. */
export const FLAG = {
  emirates: 0,
  dubai: 1,
  france: 2,
  europe: 3,
  singapore: 4,
  /** House flags without a picture: white, blue and red. */
  white: 5,
  blue: 6,
  red: 7,
} as const;

/**
 * `flagAt` places the cloth: `at` runs from the pole along the cloth and from
 * its lower edge up, 0 to 1. x of the result is downwind, y up and z across.
 */
export const flagShader = /* glsl */ `
vec3 flagAt(vec2 at, vec2 size, float gust, float own) {
  // Large flags beat slowly, small ones flap.
  float rate = 16.3 / pow(size.x + .6, .75), t = uGust.w * rate + own;
  float lift = smoothstep(.12, 1.05, gust), u = at.x;
  // In calm air the cloth hangs from its upper corner, gathered into slanting
  // folds; the further out, the more it gives way to its weight.
  float hang = mix(1.36, .08, lift) + .07 * sin(t * .31) * lift, out_ = u * (1. - .06 * lift);
  float fall = sin(hang) * (u + .3 * u * (1. - u)) + (1. - lift) * .16 * u * at.y;
  float slant = (1. - at.y) * mix(5.5, 1., lift);
  float wave = sin(u * 7.6 - t - slant) + .42 * sin(u * 15.1 - t * 1.62 - slant * 1.7 + own);
  float fold = sin(u * 19. - slant * 1.4 + own) * (1. - lift);
  float side = (wave * mix(.035, .085, lift) * pow(u, .7) + fold * .045 * smoothstep(0., .15, u)) * size.x;
  float bob = .03 * sin(u * 5. - t * .8 + 1.7) * u * lift;
  return vec3(cos(hang) * out_ * size.x, at.y * size.y - (fall - bob) * size.x, side);
}
/** The side that faces the viewer, from three points of the cloth. */
vec3 flagNormal(vec2 at, vec2 size, float gust, float own, vec3 here) {
  vec3 a = flagAt(at + vec2(.02, 0.), size, gust, own) - here, b = flagAt(at + vec2(0., .05), size, gust, own) - here;
  return normalize(cross(a, b) + vec3(0., 0., 1e-5));
}
uniform vec4 uRain;
/**
 * Wind at the top of a pole: twice as strong at 120 m as in the street. Cloth that is
 * soaked is three times as heavy and hangs in all but the strongest gusts.
 */
float aloft(vec2 p, float high) { return mix(.5, gustAt(p) * pow(max(high, 3.) / 10., .2), uWind.w) * (1. - .62 * uRain.w); }
`;

export const flagPictures = /* glsl */ `
vec3 flagColor(float kind, vec2 at, vec2 size) {
  vec3 red = vec3(.56, .01, .035), green = vec3(.0, .17, .05), white = vec3(.78), black = vec3(.012), blue = vec3(.0, .035, .3);
  if (kind < .5) return at.x < .25 ? red : at.y > .6667 ? green : at.y > .3333 ? white : black;
  if (kind < 1.5) return at.x < .25 ? white : red;
  if (kind < 2.5) return at.x < .3333 ? vec3(.0, .03, .22) : at.x < .6667 ? white : red;
  if (kind < 3.5) {
    vec2 q = (at - .5) * size / size.y; float a = atan(q.y, q.x) * 1.9098593, r = length(vec2(length(q) - .3333, (fract(a + .5) - .5) * .1745));
    return mix(vec3(.75, .5, .0), vec3(.0, .035, .3), step(.045, r));
  }
  if (kind < 4.5) {
    vec2 q = (at - vec2(.19, .75)) * size / size.y;
    float moon = step(length(q), .16) * step(.145, length(q - vec2(.055, 0.)));
    return at.y > .5 ? mix(vec3(.6, .01, .03), white, moon) : white;
  }
  return kind < 5.5 ? white : kind < 6.5 ? blue : red;
}
`;

/** Where a pole stands (x, z), its height and its flag. */
export type Pole = [x: number, z: number, height: number, flag: number];

/** Anything else than a list of poles counts as none. */
export function readPoles(data: unknown): Pole[] {
  if (!Array.isArray(data)) return [];
  return data.filter(
    (p): p is Pole =>
      Array.isArray(p) &&
      p.length === 4 &&
      p.every((v) => Number.isFinite(v)) &&
      p[2] > 0,
  );
}

/** Cloth of one unit and the pole beside it; z tells which is which. */
function shape() {
  const cloth = new THREE.PlaneGeometry(1, 1, 16, 5).translate(0.5, 0.5, 0);
  const position = [...cloth.getAttribute("position").array];
  const index = [...(cloth.getIndex()?.array ?? [])];
  const sides = 7;
  for (const [y, r] of [
    [0, 1],
    [1, 0.55],
    [1, 1.9],
    [1.02, 0],
  ])
    for (let i = 0; i <= sides; i++) {
      // Radius and turn; the shader makes a tapering tube of them.
      position.push((i / sides) * Math.PI * 2, y, 1 + r);
      const k = position.length / 3 - 1;
      if (i && y)
        index.push(k - sides - 2, k - 1, k, k - sides - 2, k, k - sides - 1);
    }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      position.map((_, i) => +(i % 3 === 1)),
      3,
    ),
  );
  g.setIndex(index);
  cloth.dispose();
  return g;
}

function flagMaterial() {
  return patch(
    new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }),
    "dubai-flag",
    {
      vertexHead: `attribute vec4 aPole; attribute vec2 aFlag;
varying vec4 vCloth; varying vec2 vSize;\n${windShader}${flagShader}`,
      vertexNormal: /* glsl */ `
float high = aPole.w, own = aFlag.y * 6.283;
// The cloth is a fifth of the pole high, as is usual, and half as long again.
vec2 size = vec2(1.6, 1.) * high * .2;
vec3 spot;
vCloth = vec4(position.xy, aFlag.x, 0.); vSize = size;
if (position.z < .5) {
  float gust = aloft(aPole.xz, high);
  vec3 q = flagAt(position.xy, size, gust, own), n = flagNormal(position.xy, size, gust, own, q);
  vec3 along = vec3(uWind.x, 0., uWind.y), side = vec3(-uWind.y, 0., uWind.x);
  spot = along * (q.x + high * .006) + vec3(0., high * .985 - size.y + q.y, 0.) + side * q.z;
  objectNormal = along * n.x + vec3(0., n.y, 0.) + side * n.z;
} else {
  vec3 out_ = vec3(cos(position.x), 0., sin(position.x));
  spot = out_ * (position.z - 1.) * high * .0062 + vec3(0., position.y * high, 0.);
  objectNormal = out_; vCloth.w = 1.;
}
// Too small to be made out, or its ground is not there yet.
if (aPole.y < -90. || distance(aPole.xyz, cameraPosition) > high * 210.) spot *= 0.;`,
      vertexMain: "transformed = aPole.xyz + spot;",
      fragmentHead: `varying vec4 vCloth; varying vec2 vSize;\n${flagPictures}`,
      color: /* glsl */ `
vec3 cloth_ = flagColor(floor(vCloth.z + .5), clamp(vCloth.xy, 0., 1.), vSize);
diffuseColor.rgb = vCloth.w > .5 ? vec3(.62, .64, .65) : cloth_;
gRough = vCloth.w > .5 ? .35 : .8; gMetal = vCloth.w > .5 ? .5 : 0.;
gGlow = diffuseColor.rgb * uNight * mix(.1, .5, smoothstep(12., 40., vSize.x * 3.125));`,
      // Thin cloth: the sun behind it shines through.
      leaves: `reflectedLight.directDiffuse += diffuseColor.rgb * directLight.color * max(-dot(normal, directLight.direction), 0.) * .17 * (1. - vCloth.w);
reflectedLight.indirectSpecular += skySheen(normal, geometryViewDir, roughnessFactor) * .5;`,
    },
  );
}

/** Every mapped flagpole of the emirate in one draw call. */
export class Flags {
  readonly mesh: THREE.Mesh<
    THREE.InstancedBufferGeometry,
    THREE.MeshStandardMaterial
  >;
  private poles: Pole[] = [];

  constructor() {
    this.mesh = new THREE.Mesh(shape(), flagMaterial());
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.raise([]);
  }

  raise(poles: Pole[]) {
    this.poles = poles;
    // A shape made for few poles would go on drawing only as many.
    this.mesh.geometry.dispose();
    const geometry = shape();
    this.mesh.geometry = geometry;
    const pole = new Float32Array(Math.max(poles.length, 1) * 4).fill(-99);
    const flag = new Float32Array(Math.max(poles.length, 1) * 2);
    poles.forEach(([x, z, height, kind], i) => {
      pole.set([x, -99, z, height], i * 4);
      flag.set([kind, (i * 0.618) % 1], i * 2);
    });
    geometry.setAttribute("aPole", new THREE.InstancedBufferAttribute(pole, 4));
    geometry.setAttribute("aFlag", new THREE.InstancedBufferAttribute(flag, 2));
    geometry.instanceCount = Math.max(poles.length, 1);
  }

  /** Stands the poles on the ground, as far as that is known by now. */
  settle(ground: (x: number, z: number) => number | null) {
    const at = this.mesh.geometry.getAttribute("aPole");
    this.poles.forEach(([x, z], i) => {
      at.setY(i, ground(x, z) ?? -99);
    });
    at.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
