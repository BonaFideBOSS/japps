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

/** Swaps pictures as the viewer comes and goes; `paint` makes the sharp one. */
export function watch(
  mesh: THREE.Mesh,
  { spot, near, far, sharp: [fine, coarse] }: CloseUp,
  paint: (scale: number) => Promise<THREE.Texture | null>,
) {
  const material = mesh.material as THREE.MeshStandardMaterial;
  const small = material.map;
  const scale = window.matchMedia("(pointer: coarse)").matches ? coarse : fine;
  const middle = new THREE.Vector3();
  let sharp: THREE.Texture | null = null;
  let close = false;
  const sharpen = async () => {
    const next = await paint(scale);
    // The viewer may have driven on meanwhile.
    if (!close || sharp) next?.dispose();
    else if (next) material.map = sharp = next;
  };
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    const d = middle
      .set(...spot)
      .applyMatrix4(mesh.matrixWorld)
      .distanceTo(camera.position);
    if (!close && d < near) {
      close = true;
      void sharpen();
    } else if (close && d > far) {
      close = false;
      sharp?.dispose();
      sharp = null;
      material.map = small;
    }
  };
}
