// Walls of light diodes whose pictures change every ten seconds. All of them in the
// city are one draw call; what they show is in shows.ts, where they stand in
// screens-data.ts. With motion switched off each keeps one picture.
import * as THREE from "three";
import { MIRRORED } from "../layers";
import { patch } from "../shaders";
import { runs } from "./rest";
import type { Screen } from "./screens-data";
import { films } from "./shows";

/** Seconds that one film runs, and seconds in which the next pushes it away. */
const [RUNS, PUSH] = [10, 0.8];
/** A wall is drawn up to so many times its size away. */
const REACH = 120;
/** Metres from one diode to the next. */
const GRAIN = 0.016;

function screenSkin() {
  const varyings = "varying vec2 vAt; varying vec4 vWall; varying float vLean;";
  return patch(new THREE.MeshStandardMaterial(), "dubai-screens", {
    uniforms: { uRuns: runs },
    vertexHead: /* glsl */ `
attribute vec4 aMid, aWall; attribute float aLean; ${varyings}`,
    vertexNormal: /* glsl */ `
vec3 out_ = vec3(sin(aMid.w), 0., -cos(aMid.w)), right_ = vec3(-cos(aMid.w), 0., -sin(aMid.w));
objectNormal = out_; vAt = position.xy + .5; vWall = aWall; vLean = aLean;`,
    vertexMain: /* glsl */ `
transformed = aMid.y < -90. ? vec3(0.) : aMid.xyz + right_ * position.x * aWall.x + vec3(0., position.y * aWall.y, 0.);`,
    fragmentHead: `${varyings}\nuniform float uRuns;${films}`,
    color: /* glsl */ `
// Some walls lean along a mast: a wedge of the picture is missing there.
float wedge_ = abs(vLean) * vAt.y / vWall.x;
if (vLean > 0. ? vAt.x > 1. - wedge_ : vAt.x < wedge_) discard;
float still_ = uRuns, own_ = vWall.w, turns_ = still_ * uTime / ${RUNS}. + own_ * 7., turn_ = floor(turns_), into_ = fract(turns_) * ${RUNS}.;
vec2 size_ = vWall.xy / min(vWall.x, vWall.y), q_ = vAt * size_;
float film_ = mod(turn_ * 3. + floor(own_ * 29.), 7.), push_ = still_ * (1. - smoothstep(0., ${PUSH}, into_));
// The new film slides in and pushes the old one out: sideways, on tall walls upwards.
vec2 way_ = size_.x > size_.y ? vec2(size_.x, 0.) : vec2(0., -size_.y), here_ = q_ - way_ * push_;
if (way_.x > 0. ? here_.x < 0. : here_.y > size_.y) { here_ += way_; film_ = mod(film_ + 4., 7.); turn_ -= 1.; }
vec3 film = filmAt(film_, here_, size_, uTime * still_ + own_ * 40., fract(own_ * 3.7 + turn_ * .618));
// From close by one sees the diodes, from afar their light only.
vec2 dots_ = vAt * vWall.xy / ${GRAIN}; float px_ = max(fwidth(dots_.x), fwidth(dots_.y));
film *= mix(1., 2.1 * smoothstep(.46, .3, length(fract(dots_) - .5)), smoothstep(.5, .2, px_));
diffuseColor.rgb = vec3(.012); gRough = .5;
// The eye opens wide at night: less light is as bright, and walls are dimmed then.
gGlow += film * mix(.9, .46, uNight);`,
  });
}

export class Screens {
  readonly mesh: THREE.Mesh<
    THREE.InstancedBufferGeometry,
    THREE.MeshStandardMaterial
  >;
  private middle: THREE.InstancedBufferAttribute;
  private list: readonly Screen[];
  private known = false;

  constructor(list: readonly Screen[]) {
    this.list = list;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(
        new Float32Array([
          -0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0,
        ]),
        3,
      ),
    );
    g.setAttribute(
      "normal",
      new THREE.BufferAttribute(
        new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]),
        3,
      ),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const n = list.length;
    this.middle = new THREE.InstancedBufferAttribute(
      new Float32Array(n * 4),
      4,
    );
    const wall = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    const lean = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    list.forEach(([x, , z, facing, wide, high, , , by = 0], i) => {
      this.middle.setXYZW(i, x, -99, z, (facing * Math.PI) / 180);
      const own = Math.sin(x * 12.9898 + z * 78.233 + facing) * 43758.5453;
      wall.setXYZW(i, wide, high, 0, own - Math.floor(own));
      lean.setX(i, by);
    });
    g.setAttribute("aMid", this.middle);
    g.setAttribute("aWall", wall);
    g.setAttribute("aLean", lean);
    g.instanceCount = n;
    this.mesh = new THREE.Mesh(g, screenSkin());
    this.mesh.layers.enable(MIRRORED);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  /** Whether any of them is near enough to be made out. */
  look(eye: THREE.Vector3) {
    this.mesh.visible =
      this.known &&
      this.list.some(
        ([x, , z, , wide, high]) =>
          Math.hypot(x - eye.x, eye.y, z - eye.z) <
          REACH * Math.max(wide, high),
      );
  }

  /** Hangs each picture in its frame, as far as the ground there is known by now. */
  settle(ground: (x: number, z: number) => number | null) {
    this.list.forEach(([, y, , , , , gx, gz], i) => {
      const base = ground(gx, gz);
      if (base === null) return;
      this.middle.setY(i, base + y);
      this.known = true;
    });
    this.middle.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
