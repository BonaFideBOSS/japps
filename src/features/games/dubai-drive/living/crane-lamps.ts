// Lamps of the cranes after dark: red ones at the ends of the jib and on top warn
// aircraft, a row of white ones hangs along the jib, and floodlights under the
// turntable shine down on the site. One draw call for all of them.
import * as THREE from "three";
import { MIRRORED } from "../layers";
import { lampThrough } from "../weather";
import { clock, placing } from "./crane-skin";
import { FOR, PART } from "./parts";

/** How a lamp shines. */
const LAMP = { red: 0, blink: 1, white: 2, flood: 3 } as const;
const { level, flat, luffer, cranes } = FOR;

type Row = readonly [
  place: readonly [number, number, number],
  part: keyof typeof PART,
  who: number,
  kind: keyof typeof LAMP,
];

function rows(): Row[] {
  const list: Row[] = [
    [[1, 0.4, 0], "jib", cranes, "red"],
    [[-14.4, 1.6, 0], "top", level + flat, "red"],
    [[-8.6, 2.2, 0], "top", luffer, "red"],
    [[-0.2, 9, 0], "top", level, "blink"],
    [[0, 2.8, 0], "top", flat, "blink"],
    [[-3.3, 12, 0], "top", luffer, "blink"],
  ];
  // Seven to ten along the jib, as on the cranes of Jumeirah Lakes Towers.
  for (let i = 0; i < 9; i++)
    list.push([[0.08 + i * 0.106, -0.15, 0.5], "jib", cranes, "white"]);
  for (const [x, z] of [
    [1.3, 1.2],
    [1.3, -1.2],
    [-1.3, 1.2],
    [-1.3, -1.2],
  ])
    list.push([[x, -3.4, z], "top", cranes, "flood"]);
  return list;
}

export function craneLamps() {
  const list = rows();
  const place: number[] = [];
  const corner: number[] = [];
  const lamp: number[] = [];
  const index: number[] = [];
  list.forEach(([p, part, who, kind], i) => {
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      place.push(...p);
      corner.push(u, v);
      lamp.push(PART[part], who, LAMP[kind], i / list.length);
    }
    index.push(...[0, 1, 2, 0, 2, 3].map((k) => i * 4 + k));
  });
  const g = new THREE.InstancedBufferGeometry();
  const lay = (name: string, values: number[], size: number) =>
    g.setAttribute(
      name,
      new THREE.BufferAttribute(new Float32Array(values), size),
    );
  lay("position", place, 3);
  lay("aCorner", corner, 2);
  lay("aLamp", lamp, 4);
  g.setIndex(index);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: clock,
    vertexShader: /* glsl */ `
attribute vec2 aCorner; attribute vec4 aLamp;
uniform vec2 uAir; uniform float uPixel;
varying vec2 vAt; varying vec3 vShine;
${lampThrough}
${placing}
bool lampOwns(float who) { return mod(floor(who / exp2(aShape.w)), 2.) > .5; }
void main() {
  gl_Position = vec4(0., 0., 2., 1.); vAt = aCorner; vShine = vec3(0.);
  if (aPlace.y < -90. || !lampOwns(aLamp.y)) return;
  stand();
  vec3 spot = partAt(aLamp.x, position), ray = spot - cameraPosition;
  vec4 p = viewMatrix * vec4(spot, 1.);
  float far = length(ray), kind = aLamp.z, px = max(-p.z, .1) * uPixel / projectionMatrix[1][1], size, power;
  if (kind < 1.5) {
    // Those on top flash thirty to forty times a minute, like the beacons of towers.
    float beat = fract(uTime / (1.5 + .5 * aShape.z) + aShape.z);
    power = kind < .5 ? .8 : .08 + smoothstep(0., .12, beat) * smoothstep(.55, .38, beat);
    vShine = vec3(1., .05, .025) * 5. * power; size = max(.32, px * 1.9);
  } else if (kind < 2.5) {
    vShine = vec3(.93, .98, 1.) * 5.5 * mix(1., .4, smoothstep(350., 2200., far)); size = max(.24, px * 1.6);
  } else {
    // Whoever stands in the beam is dazzled; from above only the housing shows.
    vec3 beam = normalize(vec3(spot.x - aPlace.x, -2.6, spot.z - aPlace.z) * vec3(.9, 1., .9));
    float into = max(dot(beam, -normalize(ray)), 0.);
    vShine = vec3(1., .98, .92) * (.7 + 16. * into * into * into); size = max(.42 + .5 * into, px * (1.8 + 1.4 * into));
  }
  vShine *= smoothstep(.1, .3, uNight) * mix(.55, 1., uNight) * exp(-uAir.x * far * .5) * lampThrough(spot);
  // Smaller than its pixels it fades with the distance, though slower than a surface.
  vShine *= mix(1., .35, smoothstep(1200., 6000., far)) * mix(1., .3, smoothstep(6000., 18000., far));
  // In the small picture that water mirrors a lamp is a pixel wide and far too strong.
  if (uPixel > .0045) vShine *= .16;
  p.xy += aCorner * size;
  gl_Position = projectionMatrix * p;
}`,
    fragmentShader: /* glsl */ `
varying vec2 vAt; varying vec3 vShine;
void main() {
  float r = length(vAt);
  gl_FragColor = vec4(vShine * (smoothstep(.55, .12, r) + pow(max(1. - r, 0.), 3.) * .25), 1.);
  #include <colorspace_fragment>
}`,
  });
  const mesh = new THREE.Mesh(g, material);
  mesh.userData.lamp = true;
  mesh.layers.enable(MIRRORED);
  return mesh;
}
