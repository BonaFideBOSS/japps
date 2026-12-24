// The water of Dubai Marina. The map draws it on the terrain, which cannot fall
// steeply at a quay; here the ground is cut open along the banks and the water
// lies level below them, as deep under the walk as it is in reality.
import * as THREE from "three";
import { fading } from "../layers";
import { patch } from "../shaders";
import { stillWater } from "../still-water";
import type { Point } from "./kit";

/** Metres up to which the open basin is drawn. */
const FAR = 12000;

let shared: THREE.Material | null = null;
function waterSkin() {
  shared ??= patch(new THREE.MeshStandardMaterial(), "marina-water", {
    vertexHead: "varying vec3 vWorldP;",
    vertexMain: "vWorldP = (modelMatrix * vec4(transformed, 1.)).xyz;",
    fragmentHead: /* glsl */ `
varying vec3 vWorldP;
#ifndef HAS_WAVES
#define HAS_WAVES
uniform highp sampler2D uWaves;
#endif
${stillWater}
vec3 waveN = vec3(0., 1., 0.);
vec2 slopeOf(vec2 p) { return texture2D(uWaves, p).rg - .502; }
// Short wind waves, ripples up close and the wash that boats leave between the walls.
vec3 waves(vec2 p, float t, float dist) {
  p += (noise4(p * .021).rg - .5) * 5.;
  vec2 q = mat2(.82, .57, -.57, .82) * p, r = mat2(.36, -.93, .93, .36) * p, s = mat2(.7, .714, -.714, .7) * p, u = mat2(-.51, .86, -.86, -.51) * p;
  float gust = .5 + .9 * noise4(p * .0091 + t * .012).r;
  vec2 w = slopeOf(q * .0191 + vec2(-t * .0061, t * .0043)) * .035 * smoothstep(2600., 250., dist);
  w += slopeOf(r * .083 + vec2(t * .017, -t * .013)) * .06 * smoothstep(700., 60., dist) * gust;
  w += slopeOf(s * .27 + vec2(t * .043, t * .031)) * .07 * smoothstep(220., 18., dist) * (.3 + gust);
  w += slopeOf(u * .83 + vec2(-t * .09, t * .11)) * .045 * smoothstep(60., 6., dist) * (.3 + gust);
  return normalize(vec3(w.x, 1., w.y));
}`,
    color: /* glsl */ `
vec2 gp = vWorldP.xz; float dist = length(vRay); vec3 V = vRay / dist;
waveN = waves(gp, uTime, dist);
// Green, darker where the bottom falls away.
vec3 sea = mix(vec3(.009, .05, .043), vec3(.018, .083, .07), noise4(gp * .011).g);
vec3 R = reflect(V, normalize(vec3(waveN.x * .8, 1., waveN.z * .8)));
R.y = abs(R.y) + .01;
float fres = .02 + .86 * pow(1. - clamp(dot(-V, waveN), 0., 1.), 5.);
vec4 seen_ = uMirrorOn > 0. ? towers(vWorldP, V, waveN) : vec4(0.);
float thin = clamp(dot(waveN.xz, -normalize(uSun.xz + 1e-4)) * 2.2, 0., 1.);
vec3 c = sea * (.4 + .55 * max(uSun.y, 0.)) * (1. + thin * 1.6) * uDay;
c += fres * mix(skyColor(normalize(R)), seen_.rgb, seen_.a);
c += uSunColor * pow(max(dot(normalize(R), uSun), 0.), 420.) * 9. * (1. - uNight);
c += sea * uNight * .1;
if (uNight > .05) c += streaks(V, R.y, waveN, gp) * uNight * .5 * smoothstep(1., .55, abs(V.y) * 2.2);
gGlow = c;
gRough = 1.;
diffuseColor.rgb = vec3(0.);`,
    normal:
      "normal = normalize(mat3(viewMatrix) * vec3(waveN.x, waveN.y, waveN.z));",
  });
  return shared;
}

let hole: THREE.Material | null = null;
/** Keeps the ground from being drawn wherever this is in the picture. */
function lid() {
  if (hole) return hole;
  hole = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  hole.stencilWrite = true;
  hole.stencilRef = 1;
  hole.stencilZPass = THREE.ReplaceStencilOp;
  return hole;
}

function sheet(ring: Point[], y: number, material: THREE.Material) {
  const t = THREE.ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new THREE.Vector2(x, z)),
    [],
  ).flatMap(([a, b, c]) =>
    (ring[b][0] - ring[a][0]) * (ring[c][1] - ring[a][1]) >
    (ring[b][1] - ring[a][1]) * (ring[c][0] - ring[a][0])
      ? [a, c, b]
      : [a, b, c],
  );
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      ring.flatMap(([x, z]) => [x, y, z]),
      3,
    ),
  );
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      ring.flatMap(() => [0, 1, 0]),
      3,
    ),
  );
  g.setIndex(t);
  const mesh = new THREE.Mesh(g, material);
  // Neither throws nor takes shadows.
  mesh.userData.ghost = true;
  return mesh;
}

/** Water within `banks`, going on beyond the mouths as far as `sea`. */
export function basin(banks: Point[], sea: Point[], top: number) {
  const group = new THREE.Group();
  const opening = sheet(banks, top, lid());
  opening.renderOrder = -50;
  // As levels of detail both stay out of the picture that the water mirrors:
  // nothing can be drawn into a picture that it reads at the same time.
  group.add(fading(opening, FAR), fading(sheet(sea, 0, waterSkin()), FAR));
  return group;
}
