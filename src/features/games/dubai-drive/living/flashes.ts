// Points of light that come and go: electric arcs of welders on raw floors with the
// sparks that fall from them, amber lamps on the barriers of road works, the chevrons
// of arrow boards. Each point is one small square; the graphics card lets them flash
// by the clock, and all of them are one draw call.
import * as THREE from "three";
import { lampThrough } from "../weather";
import { clock, keepPixel } from "./crane-skin";
import { FLASH, type Flash } from "./flash-kinds";

/** Metres from which an arc, and a lamp on a barrier, can still be made out. */
const [ARCS, LAMPS] = [1500, 480];

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => (Number.parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);

export class Flashes {
  readonly mesh: THREE.Mesh<
    THREE.InstancedBufferGeometry,
    THREE.ShaderMaterial
  >;
  private spot: THREE.InstancedBufferAttribute;
  private list: readonly Flash[];
  private known = false;
  /** Where welders sit and where lamps blink, one place for each group of them. */
  private arcs: readonly Flash[];
  private lamps: readonly Flash[];

  constructor(list: readonly Flash[]) {
    this.list = list;
    const groups = (of: (kind: number) => boolean) => [
      ...new Map(
        list
          .filter((f) => of(f[3]))
          .map((f) => [`${Math.round(f[0] / 60)},${Math.round(f[1] / 60)}`, f]),
      ).values(),
    ];
    this.arcs = groups((kind) => kind === FLASH.arc);
    this.lamps = groups((kind) => kind > FLASH.spark);
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(
        new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]),
        3,
      ),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const n = Math.max(list.length, 1);
    this.spot = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    const does = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    const tint = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    list.forEach(([x, z, , kind, step, size, color], i) => {
      const own = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
      this.spot.setXYZW(i, x, -99, z, own - Math.floor(own));
      does.setXYZ(i, kind, step, size);
      tint.set(rgb(color), i * 3);
    });
    g.setAttribute("aSpot", this.spot);
    g.setAttribute("aDoes", does);
    g.setAttribute("aTint", tint);
    g.instanceCount = list.length;
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: clock,
      vertexShader: /* glsl */ `
attribute vec4 aSpot; attribute vec3 aDoes, aTint;
uniform float uTime, uNight, uMotion, uPixel, uRest; uniform vec2 uAir; uniform vec4 uWind;
varying vec2 vAt; varying vec3 vShine; varying float vSoft;
${lampThrough}
float chance(float n) { return fract(sin(n) * 43758.5453); }
/** An arc burns for a few seconds, then the welder moves on. */
float burning(float own) {
  if (uRest > .5 || uMotion < .5 || uWind.w < .5) return 0.;
  float turn = uTime / (15. + 13. * own) + own * 9., k = floor(turn), t = fract(turn);
  float some = chance(k * 7.1 + own * 91.), long_ = mix(.08, .3, chance(k * 3.3 + own * 17.));
  return step(.2, some) * step(t, long_) * step(.12, chance(floor(uTime * 3.) + own * 5.));
}
void main() {
  gl_Position = vec4(0., 0., 2., 1.); vAt = position.xy; vShine = vec3(0.); vSoft = 0.;
  if (aSpot.y < -90.) return;
  vec3 spot = aSpot.xyz, ray = spot - cameraPosition;
  float far = length(ray), kind = aDoes.x, own = aSpot.w, size = aDoes.z, power = 0.;
  if (far > (kind < 2.5 ? ${ARCS}. : ${LAMPS}.)) return;
  if (kind < 2.5) {
    float on = burning(own);
    if (on < .5) return;
    // The arc trembles too fast to follow.
    float beat = .35 + .65 * chance(floor(uTime * 41.) + own * 33.);
    if (kind < .5) power = 26. * beat;
    else if (kind < 1.5) { power = mix(.05, .16, smoothstep(0., .9, uNight)) * beat; vSoft = 1.; }
    else {
      float life = fract(uTime * 1.15 + aDoes.y + chance(aDoes.y * 31. + floor(uTime * 1.15 + aDoes.y)) * .4), a = chance(floor(uTime * 1.15 + aDoes.y) + aDoes.y * 57.) * 6.283;
      spot += vec3(cos(a) * .9 * life, .5 * life - 4.6 * life * life, sin(a) * .9 * life);
      power = 5. * (1. - life);
    }
  } else if (kind < 3.5) {
    float beat = uMotion < .5 || uWind.w < .5 ? .3 : fract(uTime * (.95 + .1 * own) + own * 7.);
    power = mix(1.6, 5., uNight) * (.04 + smoothstep(0., .04, beat) * smoothstep(.34, .2, beat));
  } else if (kind < 4.5) {
    float beat = uMotion < .5 || uWind.w < .5 ? .9 : fract(uTime * .62 + own);
    power = mix(2.6, 4., uNight) * step(aDoes.y * .62, beat) * step(beat, .93);
  } else if (kind < 5.5) power = mix(2.4, 5., uNight) * step(.5, fract(uTime * .9 + own + aDoes.y));
  else power = mix(.6, 2.4, uNight);
  vec4 p = viewMatrix * vec4(spot, 1.);
  float px = max(-p.z, .1) * uPixel / projectionMatrix[1][1];
  // A point smaller than its pixels keeps its light, spread over them.
  float drawn = max(size, px * 1.35);
  vShine = aTint * power * max(size * size / (drawn * drawn), kind < .5 ? .3 : kind > 2.5 ? .12 : 0.) * exp(-uAir.x * far * .5) * lampThrough(spot);
  p.xy += position.xy * drawn;
  // Lamps lie on their boxes: a little nearer, or half of them would sink in.
  p.z += .12;
  gl_Position = projectionMatrix * p;
}`,
      fragmentShader: /* glsl */ `
varying vec2 vAt; varying vec3 vShine; varying float vSoft;
void main() {
  float r = length(vAt);
  if (r > 1.) discard;
  float light = vSoft > .5 ? pow(1. - r, 2.) : smoothstep(1., .35, r);
  gl_FragColor = vec4(vShine * light, 1.);
  #include <colorspace_fragment>
}`,
    });
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    keepPixel(this.mesh);
  }

  /** Stands the lights on the ground, as far as that is known by now. */
  settle(ground: (x: number, z: number) => number | null) {
    this.list.forEach(([x, z, y], i) => {
      const base = ground(x, z);
      if (base === null) return;
      this.spot.setY(i, base + y);
      this.known = true;
    });
    this.spot.needsUpdate = true;
  }

  /** Whether anything flashes near by. */
  look(eye: THREE.Vector3, resting: boolean) {
    const near = (list: readonly Flash[], far: number) =>
      list.some(([x, z]) => Math.hypot(x - eye.x, z - eye.z) < far + 40);
    this.mesh.visible =
      this.known &&
      (near(this.lamps, LAMPS) || (!resting && near(this.arcs, ARCS)));
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
