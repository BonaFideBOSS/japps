// Lamp light at night. Every street lamp and lit shop front nearby is drawn
// once from above into a small map of light on the ground. All materials read
// it, so walls, trees and lane markings under a lamp light up with the road.
import * as THREE from "three";
import { LIT } from "./layers";
import type { Quality } from "./quality";
import { lampMaps, shared } from "./shaders";

/**
 * Metres covered by each map, and after how many it is drawn anew: a sharp one for
 * the streets around, and a coarse one for all that is seen from further off or
 * from the air.
 */
const MAPS = [
  { width: 420, step: 26 },
  { width: 1800, step: 120 },
] as const;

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
    uniforms: { uAloft: { value: 0 } },
    vertexShader: /* glsl */ `
uniform float uAloft; varying vec2 vAt; varying vec3 vTint; varying float vGround;
void main() {
  vec4 p = modelMatrix * instanceMatrix * vec4(position, 1.);
  // Higher lamps are stronger, but masts over motorways spread their light so wide that
  // the ground stays dark: 40 to 80 of 255 on pictures from moving cars. Pictures from
  // the air are exposed longer: there the same roads are rivers of light.
  float wide = instanceMatrix[0][0];
  vAt = position.xz * 2.; vTint = instanceColor * min(.35 + wide * .03, 1.25) * mix(1., mix(.28, .85, uAloft), smoothstep(26., 46., wide)); vGround = p.y;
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
    shader.uniforms.uLampFar = shared.uLampFar;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vSpot; uniform vec4 uLampBox, uLampFar;",
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
#ifdef USE_INSTANCING
// A pool that lies on a lamp map as a whole would not show at all, see lampReach,
// and those are the nearest and largest ones, blended pixel by pixel.
vec4 box_ = uLampFar.w > .5 ? uLampFar : uLampBox;
vec2 far_ = abs((modelMatrix * instanceMatrix[3]).xz - box_.xy) + instanceMatrix[0][0] * .5;
if (box_.w > .5 && max(far_.x, far_.y) * box_.z < .4) transformed *= 0.;
#endif`,
      )
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
vSpot = cameraPosition + mvPosition.xyz * mat3(viewMatrix);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\nvarying vec3 vSpot;\n${lampMaps}`,
      )
      .replace(
        "#include <opaque_fragment>",
        "#include <opaque_fragment>\ngl_FragColor.a *= 1. - lampReach(vSpot);",
      );
  };
  return material;
}

/** One of the maps. */
interface Sheet {
  width: number;
  step: number;
  /** Its half of the picture. */
  side: number;
  camera: THREE.OrthographicCamera;
  /** Middle and share of a metre as the shaders read them; w is 1 once drawn. */
  box: THREE.Vector4;
  at: THREE.Vector2;
  known: string;
}

export class LampLight {
  readonly lamp = lampMaterial();
  readonly shop = shopMaterial();
  private target: THREE.WebGLRenderTarget;
  private sheets: Sheet[];
  private color = new THREE.Color();

  constructor(
    private renderer: THREE.WebGLRenderer,
    quality: Quality,
  ) {
    const { lamps } = quality;
    this.target = new THREE.WebGLRenderTarget(lamps * 2, lamps, {
      type: THREE.HalfFloatType,
      depthBuffer: false,
      // Read coarsely as well, for the light that is thrown back.
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
    });
    this.target.scissorTest = true;
    shared.uLamps.value = this.target.texture;
    this.sheets = MAPS.map(({ width, step }, side) => {
      const half = width / 2;
      const camera = new THREE.OrthographicCamera(
        ...([-half, half, half, -half, 0, 4000] as const),
      );
      camera.layers.set(LIT);
      camera.up.set(0, 0, -1);
      const box = (side ? shared.uLampFar : shared.uLampBox).value;
      const at = new THREE.Vector2(Number.NaN, 0);
      return { width, step, side, camera, box, at, known: "" };
    });
  }

  adapt(quality: Quality) {
    this.target.setSize(quality.lamps * 2, quality.lamps);
    for (const sheet of this.sheets) sheet.known = "";
  }

  /**
   * `named` tells what is lit; the maps are drawn again when it changes. At dusk only
   * the near one is, as lamps hardly light anything yet.
   */
  update(
    scene: THREE.Scene,
    x: number,
    z: number,
    [near, far]: [boolean, boolean],
    /** Metres above the ground. */
    altitude: number,
    named: string,
  ) {
    // In four steps, as the maps are drawn anew for each.
    const aloft =
      Math.round(THREE.MathUtils.smoothstep(altitude, 25, 130) * 4) / 4;
    this.lamp.uniforms.uAloft.value = far ? aloft : 0;
    const state = `${named},${far ? aloft : 0}`;
    this.sheets.forEach((sheet) => {
      if (sheet.side ? far : near) return;
      sheet.box.w = 0;
      sheet.known = "";
    });
    // One of them in each frame.
    for (const sheet of this.sheets) {
      const { at, step, known, side } = sheet;
      if (!(side ? far : near)) continue;
      const moved = Math.max(Math.abs(x - at.x), Math.abs(z - at.y));
      if (moved < step && state === known) continue;
      sheet.known = state;
      this.draw(scene, sheet, x, z);
      return;
    }
  }

  private draw(scene: THREE.Scene, sheet: Sheet, x: number, z: number) {
    const { width, side, camera, box, at } = sheet;
    const { renderer, target } = this;
    const size = target.height;
    const texel = width / size;
    const [cx, cz] = [x, z].map((v) => Math.round(v / texel) * texel);
    at.set(cx, cz);
    target.viewport.set(side * size, 0, size, size);
    target.scissor.set(side * size, 0, size, size);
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
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.setClearColor(this.color, before.alpha);
    renderer.shadowMap.autoUpdate = before.shadows;
    scene.background = before.background;
    box.set(cx, cz, 1 / width, 1);
  }

  dispose() {
    for (const { box } of this.sheets) box.w = 0;
    this.target.dispose();
    this.lamp.dispose();
    this.shop.dispose();
  }
}
