// Red lights that warn aircraft of tall buildings, blinking at night. All of
// them are one draw call; the graphics card does the blinking.
import * as THREE from "three";
import { MIRRORED } from "./layers";
import { shared } from "./shaders";
import { lampThrough, weatherUniforms } from "./weather";

/** Buildings from this height on carry them, in metres. */
export const TALL = 110;

/** One light: place, height of the roof above the ground. */
type Spot = [x: number, z: number, roof: number];

/** Two opposite corners of a roof, or its middle where that is a spire. */
export function cornersOf(
  x: number,
  z: number,
  halfWidth: number,
  halfDepth: number,
  turn: number,
): [number, number][] {
  if (halfWidth + halfDepth < 14) return [[x, z]];
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const [u, v] = [halfWidth * 0.86, halfDepth * 0.86];
  return [1, -1].map((k) => [x + k * (u * c - v * s), z + k * (u * s + v * c)]);
}

export class Beacons {
  readonly points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private spots: Spot[] = [];

  constructor() {
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: shared.uTime,
        uAir: shared.uAir,
        uFog: weatherUniforms.uFog,
      },
      vertexShader: /* glsl */ `
${lampThrough}
uniform float uTime; uniform vec2 uAir; varying float vLit;
void main() {
  vec4 p = modelViewMatrix * vec4(position, 1.);
  gl_Position = projectionMatrix * p;
  float far = length(p.xyz), own = fract(position.x * .137 + position.z * .071);
  // Thirty to forty flashes a minute, each fading in and out like a bulb.
  float beat = fract(uTime / (1.5 + .5 * own) + own);
  vLit = (.08 + smoothstep(0., .12, beat) * smoothstep(.55, .38, beat)) * exp(-uAir.x * far * .5) * lampThrough((modelMatrix * vec4(position, 1.)).xyz);
  gl_PointSize = clamp(3600. / far, 2.4, 30.);
  // A lamp smaller than its pixels pales with the distance. The hundreds of a district
  // twenty kilometres off would flow together into one red blot.
  vLit *= mix(1., .09, smoothstep(2200., 13000., far));
  if (position.y < -90.) gl_Position = vec4(0., 0., 2., 1.);
}`,
      fragmentShader: /* glsl */ `
varying float vLit;
void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  gl_FragColor = vec4(vec3(1., .05, .025) * (smoothstep(.45, .1, r) * 5. + pow(max(1. - r, 0.), 3.) * 1.1) * vLit, 1.);
  #include <colorspace_fragment>
}`,
    });
    this.points = new THREE.Points(new THREE.BufferGeometry(), material);
    this.points.frustumCulled = false;
    this.points.userData.lamp = true;
    this.points.layers.enable(MIRRORED);
    this.points.visible = false;
    this.raise([]);
  }

  raise(spots: Spot[]) {
    this.spots = spots;
    const place = new Float32Array(Math.max(spots.length, 1) * 3).fill(-99);
    spots.forEach(([x, z], i) => {
      place.set([x, -99, z], i * 3);
    });
    this.points.geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(place, 3),
    );
  }

  /** Lifts the lights to their roofs, as far as the ground is known by now. */
  settle(ground: (x: number, z: number) => number | null) {
    const at = this.points.geometry.getAttribute("position");
    this.spots.forEach(([x, z, roof], i) => {
      const y = ground(x, z);
      at.setY(i, y === null ? -99 : y + roof + 3);
    });
    at.needsUpdate = true;
  }

  dispose() {
    this.points.geometry.dispose();
    this.points.material.dispose();
  }
}
