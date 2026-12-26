// Floodlights of building sites after dark: white light in the yard and on the
// floor that is being built. It is written into the map of lamp light, so that walls,
// slabs and whatever else stands there light up with it, see lamp-light.ts.
import * as THREE from "three";
import { LIT } from "../layers";

/** Middle x and z, height above the street, radius. */
export type Flood = readonly [x: number, z: number, y: number, r: number];

export class Floods {
  readonly mesh: THREE.InstancedMesh<THREE.BufferGeometry, THREE.Material>;
  private place = new THREE.Matrix4();

  private list: readonly Flood[];

  constructor(list: readonly Flood[]) {
    this.list = list;
    const material = new THREE.ShaderMaterial({
      // Sums up as the lamps of the streets do: light in the colour, and in alpha
      // the same times the height of what it falls on.
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      vertexShader: /* glsl */ `
varying vec2 vAt; varying float vGround;
void main() {
  vec4 p = instanceMatrix * vec4(position, 1.);
  vAt = position.xz; vGround = p.y;
  gl_Position = projectionMatrix * viewMatrix * p;
}`,
      fragmentShader: /* glsl */ `
varying vec2 vAt; varying float vGround;
void main() {
  float r = length(vAt);
  if (r > 1.) discard;
  vec3 c = vec3(1., .97, .88) * .62 * (1. - r * r) / (1. + r * r);
  gl_FragColor = vec4(c, dot(c, vec3(1.)) * vGround);
}`,
    });
    const square = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
    this.mesh = new THREE.InstancedMesh(square, material, list.length);
    this.mesh.frustumCulled = false;
    this.mesh.userData.lamp = true;
    this.mesh.layers.set(LIT);
  }

  settle(ground: (x: number, z: number) => number | null) {
    this.list.forEach(([x, z, y, r], i) => {
      const base = ground(x, z);
      const size = base === null ? 0 : r;
      this.place.makeScale(size, 1, size).setPosition(x, (base ?? 0) + y, z);
      this.mesh.setMatrixAt(i, this.place);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  /** They are lit after dark, and count where the map of lamp light reaches. */
  look(eye: THREE.Vector3, night: number) {
    this.mesh.visible =
      night > 0.2 &&
      this.list.some(([x, z]) => Math.hypot(x - eye.x, z - eye.z) < 2600);
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.dispose();
  }
}
