import * as THREE from "three";
import { patch } from "../shaders";
import { windShader } from "../wind";

/** Kind of the clouds of spray; jets are 0 to 4. */
const MIST = 5;

/**
 * Dubai Fountain in play: 275 m of jets on the lake, all in one draw call.
 * Rings and arcs sit where the ground shader paints their nozzles.
 */
export function dubaiFountain() {
  const spots: [number, number, number, number][] = [];
  const add = (x: number, z: number, ring: number, phase: number) =>
    spots.push([0.94 * x + 0.34 * z, -0.34 * x + 0.94 * z, ring, phase]);
  const round = (x: number, z: number, r: number, n: number, ring: number) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      add(x + Math.cos(a) * r, z + Math.sin(a) * r, ring, i / n);
    }
  };
  round(0, 0, 17, 44, 0);
  round(0, 0, 9, 26, 1);
  for (const s of [-1, 1]) {
    round(s * 39, -7, 10, 32, 1);
    round(s * 62, -17, 6, 22, 2);
  }
  for (const [r, n, ring] of [
    [88, 84, 3],
    [118, 112, 4],
    // Clouds of spray that drift along the two arcs.
    [88, 11, MIST],
    [118, 15, MIST],
  ])
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 + ((i + 0.5) / n - 0.5) * 2.02;
      add(Math.cos(a) * r, -96 + Math.sin(a) * r, ring, i / n);
    }
  for (const x of [-62, -39, 0, 39, 62]) add(x, -Math.abs(x) / 5, MIST, x / 99);
  const quad = new THREE.PlaneGeometry(1, 1, 1, 6).translate(0, 0.5, 0);
  const g = new THREE.InstancedBufferGeometry();
  g.setIndex(quad.getIndex());
  g.setAttribute("position", quad.getAttribute("position"));
  g.setAttribute("normal", quad.getAttribute("normal"));
  g.setAttribute("uv", quad.getAttribute("uv"));
  g.setAttribute(
    "aJet",
    new THREE.InstancedBufferAttribute(new Float32Array(spots.flat()), 4),
  );
  g.instanceCount = spots.length;
  // One jet is thin, but together they span the lake.
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 20, 0), 140);
  const material = new THREE.MeshStandardMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    roughness: 1,
  });
  patch(material, "dubai-fountain", {
    vertexHead: `uniform float uTime; attribute vec4 aJet; varying vec3 vJet; varying float vTall, vMist;\n${windShader}`,
    vertexMain: /* glsl */ `
// Without music the figures change slowly; each kind of ring keeps its own beat.
float beat = uTime * .15 + aJet.z * 1.7;
float wave = .5 + .5 * sin(uTime * .55 + aJet.w * 12.566 + aJet.z);
float swell = smoothstep(-.35, .9, sin(beat));
float tall = aJet.z < .5 ? 34. : aJet.z < 1.5 ? 22. : aJet.z < 2.5 ? 16. : 20.;
tall *= swell * mix(.45, 1., wave);
tall += (aJet.z < .5 ? 46. : 14.) * smoothstep(.93, 1., sin(beat * .5 + 1.));
vMist = step(4.5, aJet.z);
// Spray rises with the jets around it, more slowly and never quite gone.
tall = mix(tall, 7. + 9. * swell, vMist);
vTall = tall;
float wide = mix(1. + tall * .06, 27., vMist);
vec3 right = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0]));
float sway = sin(uTime * .45 + aJet.w * 6.283) * tall * .1 * step(2.5, aJet.z) * (1. - vMist);
transformed = vec3(aJet.x, .2, aJet.y) + right * (position.x * wide * mix(.3 + position.y * .9, 1., vMist) + sway * position.y * position.y) + vec3(0., position.y * tall, 0.);
// The higher the water, the further the wind carries it off.
vec2 off = uWind.xy * gustAt((modelMatrix * vec4(aJet.x, 0., aJet.y, 1.)).xz) * position.y * position.y * tall * mix(.09, .35, vMist);
transformed.xz += off * mat2(modelMatrix[0].xz, modelMatrix[2].xz);
vJet = vec3(uv, aJet.w);`,
    vertexNormal: "objectNormal = vec3(0., 1., 0.);",
    fragmentHead: "varying vec3 vJet; varying float vTall, vMist;",
    color: /* glsl */ `
vec2 j = vJet.xy;
float fall = noise4(vec2(j.x * 9. + vJet.z * 70., j.y * vTall * .7 - uTime * 7.)).r;
float mist = noise4(vec2(j.x * 4. + vJet.z * 31., j.y * vTall * .25 - uTime * 2.5)).g;
float core = smoothstep(.5, .05, abs(j.x - .5) * (1.6 - j.y * .5));
float body = core * mix(.95, .35, j.y) * smoothstep(1., .82, j.y + (fall - .5) * .35);
diffuseColor.rgb = vec3(.86, .9, .93);
diffuseColor.a = clamp(body * (.42 + .9 * fall * mist * 2.), 0., .92) * smoothstep(.4, 2.5, vTall);
if (vMist > .5) {
  float puff = noise4(vec2(j.x * 2.1 + vJet.z * 40. + uTime * .05, j.y * 1.6 - uTime * .12)).r * .6 + noise4(vec2(j.x * 6. - uTime * .1, j.y * 4. + vJet.z * 9.)).g * .4;
  vec2 q = vec2(j.x - .5, j.y * .55) * 2.;
  diffuseColor.a = smoothstep(1., .1, length(q)) * smoothstep(.3, .8, puff) * smoothstep(0., .12, j.y) * .34;
}
gGlow = vec3(1., .86, .62) * uNight * (.35 + .9 * (1. - j.y));`,
  });
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.userData.ghost = true;
  const group = new THREE.Group();
  group.add(mesh);
  return group;
}
