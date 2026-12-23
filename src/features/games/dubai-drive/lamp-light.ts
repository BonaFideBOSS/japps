// Lamp light at night. Every street lamp and lit shop front nearby is drawn
// once from above into a small map of light on the ground. All materials read
// it, so walls, trees and lane markings under a lamp light up with the road.
import * as THREE from "three";
import { LIT } from "./layers";
import type { Quality } from "./quality";
import { lampShader, shared } from "./shaders";

/** Metres covered by the map. */
const WIDTH = 420;
/** It is drawn anew after moving this far. */
const STEP = 26;

/** Light goes in the colour, the height of the ground times light in alpha. */
const additive = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  side: THREE.DoubleSide,
} as const;

/** One lamp: a unit square, scaled to the width of its pool of light. */
const lampMaterial = () =>
  new THREE.ShaderMaterial({
    ...additive,
    vertexShader: /* glsl */ `
varying vec2 vAt; varying vec3 vTint; varying float vGround;
void main() {
  vec4 p = modelMatrix * instanceMatrix * vec4(position, 1.);
  // Tall masts over motorways carry stronger lamps than those on side streets.
  vAt = position.xz * 2.; vTint = instanceColor * (.35 + instanceMatrix[0][0] * .03); vGround = p.y;
  gl_Position = projectionMatrix * viewMatrix * p;
}`,
    fragmentShader: /* glsl */ `
varying vec2 vAt; varying vec3 vTint; varying float vGround;
void main() {
  float r = length(vAt);
  if (r > 1.) discard;
  // The head stands at about a quarter of the pool's width above the ground.
  float light = pow(1. + r * r * 3.6, -1.5) * smoothstep(1., .5, r);
  vec3 c = vTint * light;
  gl_FragColor = vec4(c, dot(c, vec3(1.)) * vGround);
}`,
  });

const shopMaterial = () =>
  new THREE.ShaderMaterial({
    ...additive,
    vertexColors: true,
    vertexShader: /* glsl */ `
varying vec3 vTint; varying float vGround;
void main() {
  vec4 p = modelMatrix * vec4(position, 1.);
  vTint = color; vGround = p.y; gl_Position = projectionMatrix * viewMatrix * p;
}`,
    fragmentShader: /* glsl */ `
varying vec3 vTint; varying float vGround;
void main() { vec3 c = vTint * 1.5; gl_FragColor = vec4(c, dot(c, vec3(1.)) * vGround); }`,
  });

/** Painted pools of light end where the lamp map begins. */
export function onlyFar(material: THREE.MeshBasicMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLamps = shared.uLamps;
    shader.uniforms.uLampBox = shared.uLampBox;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSpot;")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
vSpot = cameraPosition + mvPosition.xyz * mat3(viewMatrix);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\nvarying vec3 vSpot;\n${lampShader}`,
      )
      .replace(
        "#include <opaque_fragment>",
        "#include <opaque_fragment>\ngl_FragColor.a *= 1. - lampReach(vSpot);",
      );
  };
  return material;
}

export class LampLight {
  readonly lamp = lampMaterial();
  readonly shop = shopMaterial();
  private target: THREE.WebGLRenderTarget;
  private camera = new THREE.OrthographicCamera(
    -WIDTH / 2,
    WIDTH / 2,
    WIDTH / 2,
    -WIDTH / 2,
    0,
    4000,
  );
  private at = new THREE.Vector2(Number.NaN, 0);
  private known = "";
  private color = new THREE.Color();

  constructor(
    private renderer: THREE.WebGLRenderer,
    quality: Quality,
  ) {
    this.target = new THREE.WebGLRenderTarget(quality.lamps, quality.lamps, {
      type: THREE.HalfFloatType,
      depthBuffer: false,
    });
    this.camera.layers.set(LIT);
    this.camera.up.set(0, 0, -1);
    shared.uLamps.value = this.target.texture;
  }

  adapt(quality: Quality) {
    this.target.setSize(quality.lamps, quality.lamps);
    this.known = "";
  }

  /** `state` names what is lit; the map is drawn again when it changes. */
  update(scene: THREE.Scene, x: number, z: number, on: boolean, state: string) {
    const box = shared.uLampBox.value;
    if (!on) {
      box.w = 0;
      this.known = "";
      return;
    }
    const moved = Math.max(Math.abs(x - this.at.x), Math.abs(z - this.at.y));
    if (moved < STEP && state === this.known) return;
    this.known = state;
    const texel = WIDTH / this.target.width;
    const [cx, cz] = [x, z].map((v) => Math.round(v / texel) * texel);
    this.at.set(cx, cz);
    const { camera, renderer } = this;
    camera.position.set(cx, 3000, cz);
    camera.lookAt(cx, 0, cz);
    camera.updateMatrixWorld();
    const before = {
      background: scene.background,
      alpha: renderer.getClearAlpha(),
      shadows: renderer.shadowMap.autoUpdate,
    };
    renderer.getClearColor(this.color);
    scene.background = null;
    renderer.shadowMap.autoUpdate = false;
    renderer.setClearColor(0, 0);
    renderer.setRenderTarget(this.target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.setClearColor(this.color, before.alpha);
    renderer.shadowMap.autoUpdate = before.shadows;
    scene.background = before.background;
    box.set(cx, cz, 1 / WIDTH, 1);
  }

  dispose() {
    shared.uLampBox.value.w = 0;
    this.target.dispose();
    this.lamp.dispose();
    this.shop.dispose();
  }
}
