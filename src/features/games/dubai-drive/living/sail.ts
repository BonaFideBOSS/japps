// The light programme on the sail of Burj Al Arab. Its designers describe it (Speirs
// and Major with Focus Lighting; smlightarchitecture.com, focuslighting.com): white
// steel, the sail as a canvas for 148 lamps that change colour; the building looks
// different every quarter of an hour, livelier on the half hour, and on the hour comes
// a longer, slower, more hypnotic show. Which colours follow each other is not written
// down, so that is made up here; and a quarter of an hour lasts a minute, or nobody
// would see one pass. It has no strobes.
import * as THREE from "three";
import { FOOT, PANELS, sailAt, swell, TALL } from "../landmarks/burj-al-arab";
import { patch } from "../shaders";
import { runs } from "./rest";

/** Where the model stands, see landmarks/coast.ts. */
export const SAIL_AT = [-8986, 6175] as const;
/** From further away the still light of the model has to do. */
const SEEN = 5000;
/** Seconds of the game for a quarter of an hour. */
const QUARTER = 60;
const [COLS, ROWS] = [26, PANELS * 6];

function shape() {
  const [place, cloth, index]: number[][] = [[], [], []];
  for (let j = 0; j <= ROWS; j++)
    for (let i = 0; i <= COLS; i++) {
      const [u, v] = [i / COLS, j / ROWS];
      const y = FOOT + v * TALL * PANELS;
      // A hand's breadth before the cloth itself.
      place.push(...sailAt(1 - u, y, swell(y) + 0.22));
      cloth.push(u, v);
      if (i === COLS || j === ROWS) continue;
      const a = j * (COLS + 1) + i;
      index.push(a, a + 1, a + COLS + 1, a + 1, a + COLS + 2, a + COLS + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(place, 3));
  g.setAttribute("aCloth", new THREE.Float32BufferAttribute(cloth, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function skin() {
  const material = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide });
  return patch(material, "dubai-sail", {
    uniforms: { uRuns: runs },
    vertexHead: "attribute vec2 aCloth; varying vec2 vCloth;",
    vertexMain: "vCloth = aCloth;",
    fragmentHead: /* glsl */ `
varying vec2 vCloth; uniform float uRuns;
vec3 hueOfSail(float k) {
  k = mod(floor(k), 6.);
  return k < 1. ? vec3(.05, .16, 1.) : k < 2. ? vec3(1., .16, .42) : k < 3. ? vec3(0., .8, .75) : k < 4. ? vec3(1., .42, .04) : k < 5. ? vec3(.42, .09, 1.) : vec3(.06, .85, .22);
}`,
    color: /* glsl */ `
float clock_ = uTime * uRuns, quarter_ = floor(clock_ / ${QUARTER}.), s_ = mod(clock_, ${QUARTER}.), part_ = mod(quarter_, 4.);
vec2 q_ = vCloth; float side_ = abs(q_.x - .5) * 2.;
// Lamps stand at the foot and on the bridge: brighter below, darker at the rims.
float lit_ = mix(1.15, .72, q_.y) * (1. - .38 * side_ * side_) * (.9 + .1 * cos(q_.y * ${PANELS}. * 6.283));
vec3 white_ = vec3(1., .95, .88) * .62, c = white_;
if (part_ < .5) {
  // On the hour: slow waves of two colours, for most of the minute.
  float wave = .5 + .5 * sin(q_.y * 5.2 - s_ * .34 + sin(q_.x * 3.6 + s_ * .17) * 1.1), more = smoothstep(2., 8., s_) * smoothstep(52., 44., s_);
  c = mix(white_, mix(hueOfSail(quarter_ * .25), hueOfSail(quarter_ * .25 + 2.), wave) * 1.1, more);
} else {
  // Else one colour after the other climbs the sail; on the half hour more of them.
  float half_ = step(1.5, part_) * step(part_, 2.5), pace = mix(6.5, 3.6, half_), n = mix(3., 7., half_), k = floor(s_ / pace), up = fract(s_ / pace) * 1.5 - .2;
  if (k < n) {
    vec3 old = k < .5 ? white_ : hueOfSail(quarter_ + k - 1.), next = hueOfSail(quarter_ + k);
    c = mix(next, old, smoothstep(up - .16, up + .02, q_.y + (half_ > .5 ? .22 * side_ : 0.)));
  } else c = mix(hueOfSail(quarter_ + n - 1.), white_, smoothstep(0., 7., s_ - n * pace));
}
float seam_ = smoothstep(.02, .0, abs(fract(q_.x * 9.) - .5) - .485);
diffuseColor.rgb = vec3(.9, .89, .86) * (1. - .12 * seam_); gRough = .85;
gGlow += c * lit_ * (1. - .12 * seam_) * uNight * .34;`,
  });
}

export class Sail {
  readonly mesh = new THREE.Mesh(shape(), skin());

  constructor() {
    this.mesh.name = "Light on the sail of Burj Al Arab";
    this.mesh.position.set(SAIL_AT[0], 0, SAIL_AT[1]);
    this.mesh.visible = false;
  }
  private known = false;

  settle(ground: (x: number, z: number) => number | null) {
    const base = ground(SAIL_AT[0], SAIL_AT[1]);
    if (base === null) return;
    this.mesh.position.y = base;
    this.known = true;
  }

  /** The lamps are switched on when it gets dark. */
  look(eye: THREE.Vector3, night: number) {
    const far = Math.hypot(SAIL_AT[0] - eye.x, SAIL_AT[1] - eye.z);
    this.mesh.visible = this.known && night > 0.2 && far < SEEN;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
