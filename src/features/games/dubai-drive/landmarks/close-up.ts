// Pictures of the ground that are drawn in full only while somebody is near.
import * as THREE from "three";
import type { Vec } from "./coat";

export interface CloseUp {
  /** Middle of the surface, in its own coordinates. */
  spot: Vec;
  /** Metres at which the sharp picture comes, and at which it goes again. */
  near: number;
  far: number;
  /** Points per metre on computers and on phones. */
  sharp: [number, number];
}
type Draw = (scale: number) => HTMLCanvasElement;

const plans = new WeakMap<THREE.Object3D, { plan: CloseUp; draw: Draw }>();

/** Notes that a mesh has a sharper picture than the one it was built with. */
export function hasCloseUp(mesh: THREE.Mesh, plan: CloseUp, draw: Draw) {
  plans.set(mesh, { plan, draw });
}
export const closeUpOf = (mesh: THREE.Object3D) => plans.get(mesh);

/** A drawing on its way to the ground as it is, without packing. */
export function plainTexture(canvas: HTMLCanvasElement): THREE.Texture {
  const map = new THREE.CanvasTexture(canvas);
  map.flipY = false;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

/** Swaps the pictures of a surface as the viewer comes and goes. */
export class Watch {
  private material: THREE.MeshStandardMaterial;
  private small: THREE.Texture | null;
  private sharp: THREE.Texture | null = null;
  private middle: THREE.Vector3;
  private close = false;
  private paint: () => Promise<THREE.Texture | null>;
  private plan: CloseUp;

  /** `paint` makes the sharp picture, in so many points per metre. */
  constructor(
    mesh: THREE.Mesh,
    plan: CloseUp,
    paint: (scale: number) => Promise<THREE.Texture | null>,
  ) {
    const [fine, coarse] = plan.sharp;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    this.material = mesh.material as THREE.MeshStandardMaterial;
    this.small = this.material.map;
    // These opaque ground drawings do not cut holes in the shadow.
    // Keep the short-lived high-resolution image out of the shared depth pass.
    if (!this.material.alphaTest && !this.material.alphaHash) {
      mesh.onBeforeShadow = (
        _renderer,
        _scene,
        _camera,
        _light,
        _geometry,
        depth,
      ) => {
        if (depth instanceof THREE.MeshDepthMaterial) depth.map = null;
      };
    }
    this.paint = () => paint(touch ? coarse : fine);
    this.plan = plan;
    mesh.updateWorldMatrix(true, false);
    this.middle = new THREE.Vector3(...plan.spot).applyMatrix4(
      mesh.matrixWorld,
    );
  }

  look(eye: THREE.Vector3) {
    const d = this.middle.distanceTo(eye);
    if (!this.close && d < this.plan.near) {
      this.close = true;
      void this.sharpen();
    } else if (this.close && d > this.plan.far) this.stop();
  }

  private async sharpen() {
    const next = await this.paint();
    // The viewer may have driven on meanwhile.
    if (!this.close || this.sharp) next?.dispose();
    else if (next) this.material.map = this.sharp = next;
  }

  /** Lets go of the sharp picture. */
  stop() {
    this.close = false;
    this.sharp?.dispose();
    this.sharp = null;
    this.material.map = this.small;
  }
}
