// What glass and calm water see: a small live view of the city in all six
// directions, taken a few metres above the viewer and renewed on the way.
// Phase 2 can hand the same picture to the paint of the car.
import * as THREE from "three";
import { REFLECTED } from "./layers";
import type { Quality } from "./quality";
import { shared } from "./shaders";

/** Metres driven before the next view is taken. */
const STEP = 35;

export class CityReflection {
  private front: THREE.WebGLCubeRenderTarget;
  private back: THREE.WebGLCubeRenderTarget;
  private rig = new THREE.Object3D();
  private eyes: THREE.PerspectiveCamera[] = [];
  private at = new THREE.Vector3(Number.NaN, 0, 0);
  private known = "";
  /** The next of the six sides to draw, or -1 when the view is complete. */
  private side = -1;

  constructor(
    private renderer: THREE.WebGLRenderer,
    quality: Quality,
  ) {
    const cube = () =>
      new THREE.WebGLCubeRenderTarget(quality.mirror, {
        type: THREE.HalfFloatType,
        generateMipmaps: true,
        minFilter: THREE.LinearMipmapLinearFilter,
      });
    this.front = cube();
    this.back = cube();
    // The camera rig of three.js knows how the six pictures must be turned.
    const rig = new THREE.CubeCamera(4, 9000, this.front);
    rig.coordinateSystem = THREE.WebGLCoordinateSystem;
    rig.updateCoordinateSystem();
    this.rig = rig;
    for (const eye of rig.children as THREE.PerspectiveCamera[]) {
      eye.layers.set(REFLECTED);
      this.eyes.push(eye);
    }
  }

  /**
   * Draws at most one side per frame. `state` names the scene; a change of it
   * or of place starts a new round, shown once all six sides are done.
   */
  update(
    scene: THREE.Scene,
    eye: THREE.Vector3,
    state: string,
    clear: THREE.IUniform<number>,
    mood = "",
  ) {
    const { renderer, rig, at } = this;
    if (this.side < 0) {
      const moved = Math.hypot(
        eye.x - at.x,
        eye.z - at.z,
        (eye.y - at.y) * 0.5,
      );
      if (moved < STEP + at.y * 0.05 && state === this.known) return;
      this.known = state;
      this.mood = mood;
      this.side = 0;
      // From above the traffic, or the nearest wall would fill the picture.
      rig.position.set(eye.x, eye.y + 11, eye.z);
      rig.updateMatrixWorld(true);
      at.copy(eye);
    }
    // Glass inside the picture falls back to its painted city.
    const { uCity, uCityAt } = shared;
    const [view, on] = [uCity.value, uCityAt.value.w];
    uCity.value = null;
    uCityAt.value.w = 0;
    shared.uWhole.value = 1;
    const [shadows, near] = [renderer.shadowMap.autoUpdate, clear.value];
    renderer.shadowMap.autoUpdate = false;
    clear.value = 0;
    this.back.texture.generateMipmaps = this.side === 5;
    renderer.setRenderTarget(this.back, this.side);
    renderer.render(scene, this.eyes[this.side]);
    renderer.setRenderTarget(null);
    renderer.shadowMap.autoUpdate = shadows;
    clear.value = near;
    shared.uWhole.value = 0;
    uCity.value = view;
    uCityAt.value.w = on;
    if (++this.side < 6) return;
    this.side = -1;
    [this.front, this.back] = [this.back, this.front];
    uCity.value = this.front.texture;
    const { x, y, z } = rig.position;
    uCityAt.value.set(x, y, z, 1);
  }

  /**
   * Whether the light has changed since the last view, or a view is half done. That
   * cannot wait: glass and water would go on showing the sky of another hour.
   */
  outOfDate(mood: string) {
    return this.side >= 0 || mood !== this.mood;
  }
  private mood = "";

  /** Takes a new view even if nothing moved. */
  forget() {
    this.known = "";
  }

  dispose() {
    shared.uCity.value = null;
    shared.uCityAt.value.w = 0;
    this.front.dispose();
    this.back.dispose();
  }
}
