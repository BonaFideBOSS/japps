// Steps of escalators in the open air, which run day and night: half a metre a second,
// 40 cm deep, level where one steps on and off. All of them in the city are one mesh;
// the graphics card moves the steps. Where they are: escalators-data.ts.
import * as THREE from "three";
import { patch } from "../shaders";
import type { Escalator } from "./escalators-data";
import { runs } from "./rest";

/** Metres from step to step, metres a second, metres that are level at the ends. */
const [DEEP, PACE, LEVEL] = [0.4, 0.5, 0.9];
/** Beyond so many metres the still belts of the models do. */
const SEEN = 120;

/** A tread and the riser below its front edge: along, across, and which of both. */
const CORNERS = [
  [0, -1, 0],
  [0, 1, 0],
  [1, 1, 0],
  [1, -1, 0],
  [0, -1, 1],
  [0, 1, 1],
  [0, 1, 2],
  [0, -1, 2],
].flat();
const FACES = [0, 1, 2, 0, 2, 3, 4, 7, 6, 4, 6, 5];

function skin() {
  const varyings = "varying vec3 vStep; varying float vWide;";
  return patch(
    new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }),
    "dubai-escalators",
    {
      uniforms: { uRuns: runs },
      vertexHead: /* glsl */ `
attribute vec4 aLow, aHigh, aStep; uniform float uTime, uRuns; ${varyings}
/** Height at so many metres of the way, which is level at both ends. */
float climb(float s, float long_, float up) {
  float a = clamp((s - ${LEVEL.toFixed(2)}) / (long_ - ${(LEVEL * 2).toFixed(2)}), 0., 1.);
  return up * a;
}`,
      vertexNormal: /* glsl */ `
vec2 way_ = aHigh.xz - aLow.xz; float long_ = length(way_), up_ = aHigh.y - aLow.y; way_ /= long_;
float s_ = mod(aStep.x * ${DEEP.toFixed(2)} + aStep.z * uTime * ${PACE.toFixed(2)} * uRuns, aStep.y * ${DEEP.toFixed(2)});
float at_ = clamp(s_ + position.x * ${DEEP.toFixed(2)}, 0., long_);
float high_ = climb(clamp(s_ + ${(DEEP / 2).toFixed(2)} - (position.z > 1.5 ? ${DEEP.toFixed(2)} : 0.), 0., long_), long_, up_);
vec2 side_ = vec2(-way_.y, way_.x);
vec3 spot_ = aLow.w < -90. ? vec3(0.) : vec3(aLow.x + way_.x * at_ + side_.x * position.y * aStep.w * .5, aLow.w + aLow.y + high_, aLow.z + way_.y * at_ + side_.y * position.y * aStep.w * .5);
objectNormal = position.z < .5 ? vec3(0., 1., 0.) : vec3(-way_.x, 0., -way_.y);
vStep = vec3(position.x, position.y, position.z < .5 ? 0. : 1.); vWide = aStep.w;`,
      vertexMain: "transformed = spot_;",
      fragmentHead: varyings,
      color: /* glsl */ `
// Grooves run along the way; the rims of a step are yellow.
float across_ = vStep.y * vWide * .5 / .0092, px_ = fwidth(across_), groove_ = mix(.62, step(.36, fract(across_)), smoothstep(.7, .25, px_));
float rim_ = max(step(1. - .055 / vWide, abs(vStep.y)), step(vStep.x, .09) * (1. - vStep.z));
vec3 metal_ = mix(vec3(.035), vec3(.19, .2, .21), groove_) * (1. - .35 * vStep.z);
diffuseColor.rgb = mix(metal_, vec3(.62, .44, .03), rim_);
gRough = .62; gMetal = .12 * (1. - rim_);`,
    },
  );
}

export class Escalators {
  readonly mesh: THREE.Mesh<
    THREE.InstancedBufferGeometry,
    THREE.MeshStandardMaterial
  >;
  private list: readonly Escalator[];
  private low: THREE.InstancedBufferAttribute;
  private known = false;

  constructor(list: readonly Escalator[]) {
    this.list = list;
    const [low, high, steps]: number[][] = [[], [], []];
    for (const [x0, y0, z0, x1, y1, z1, wide, way] of list) {
      const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / DEEP);
      for (let k = 0; k < n; k++) {
        low.push(x0, y0, z0, -99);
        high.push(x1, y1, z1, 0);
        steps.push(k, n, way, wide);
      }
    }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(CORNERS, 3));
    g.setAttribute(
      "normal",
      new THREE.Float32BufferAttribute(
        CORNERS.map((_, i) => (i % 3 === 1 ? 1 : 0)),
        3,
      ),
    );
    g.setIndex(FACES);
    const lay = (data: number[]) =>
      new THREE.InstancedBufferAttribute(new Float32Array(data), 4);
    this.low = lay(low);
    g.setAttribute("aLow", this.low);
    g.setAttribute("aHigh", lay(high));
    g.setAttribute("aStep", lay(steps));
    g.instanceCount = low.length / 4;
    this.mesh = new THREE.Mesh(g, skin());
    this.mesh.name = "Steps of escalators";
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  settle(ground: (x: number, z: number) => number | null) {
    let i = 0;
    for (const [x0, , z0, x1, , z1, , , gx, gz] of this.list) {
      const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / DEEP);
      const base = ground(gx, gz);
      for (let k = 0; k < n; k++, i++)
        if (base !== null) this.low.setW(i, base);
      if (base !== null) this.known = true;
    }
    this.low.needsUpdate = true;
  }

  look(eye: THREE.Vector3) {
    this.mesh.visible =
      this.known &&
      this.list.some(
        ([x, , z]) => Math.hypot(x - eye.x, eye.y, z - eye.z) < SEEN,
      );
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
