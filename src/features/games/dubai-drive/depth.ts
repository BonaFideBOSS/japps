// Which way the depth buffer runs. Usually near is 0 and far is 1, and as the camera
// must show what stands half a metre before it, hardly any steps are left for the
// distance: two kilometres away, surfaces less than 60 cm apart fight for the same
// pixels and flicker with every movement. Counted from far to near in floating point
// numbers, the steps stay finer than a millimetre all the way to the horizon.
import type * as THREE from "three";

/** Whether near is 1 and far is 0. Old graphics cards cannot, there it stays as it was. */
export const isReversed = (renderer: THREE.WebGLRenderer) =>
  renderer.state.buffers.depth.getReversed();

/** Tells a camera which way depth runs before its first picture. */
export function orient(camera: THREE.Camera, reversed: boolean) {
  Object.assign(camera, { _reversedDepth: reversed });
}

/** How many of its own steps a buffer of floating point numbers takes for one of the old. */
const FINER = 40;
/**
 * Paint on roads and tiles on squares win against the ground under them by a few
 * steps of the depth buffer. The steps of the new one shrink with the distance.
 */
export function widenOffsets(renderer: THREE.WebGLRenderer) {
  const gl = renderer.getContext();
  const set = gl.polygonOffset.bind(gl);
  gl.polygonOffset = (factor, units) => set(factor, units * FINER);
}
