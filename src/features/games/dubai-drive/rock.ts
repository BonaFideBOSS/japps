// The rock of breakwaters: one uneven boulder shape and a stone surface that
// wraps around it from three sides.
import * as THREE from "three";
import { detailShader } from "./detail";
import { patch } from "./shaders";

/** A block broken from a quarry wall: flat faces, blunt corners. */
export function boulderGeometry() {
  const g = new THREE.BoxGeometry(2, 2, 2, 2, 2, 2).toNonIndexed();
  const p = g.getAttribute("position");
  const pull = (v: number) => {
    const s = Math.sin(v * 12.9898) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    // Corners are knocked off; the same one of every face moves the same way.
    const l = Math.hypot(x, y, z);
    const key = Math.round(x * 3 + y * 11 + z * 37);
    const r = 0.58 + 0.42 / l + (pull(key) - 0.5) * 0.3;
    p.setXYZ(
      i,
      (x + (pull(key + 5) - 0.5) * 0.34) * r * 0.98,
      (y + (pull(key + 9) - 0.5) * 0.34) * r * 0.72,
      (z + (pull(key + 13) - 0.5) * 0.34) * r * 0.86,
    );
  }
  g.computeVertexNormals();
  g.deleteAttribute("uv");
  return g;
}

/**
 * Layers of the close-up texture seen along all three axes and mixed. `ray`
 * moves with p but starts at the eye, which keeps its small steps exact.
 */
export const threeSided = /* glsl */ `
vec4 threeSided(float layer, vec3 p, vec3 ray, vec3 n, float size) {
  vec3 w = pow(abs(n), vec3(5.)); w /= w.x + w.y + w.z;
  vec4 c = vec4(0.);
  vec3 dx = dFdx(ray), dy = dFdy(ray);
  if (w.y > .02) { detailDx = dx.xz; detailDy = dy.xz; c += detail(layer, p.xz, size) * w.y; }
  if (w.x > .02) { detailDx = dx.zy; detailDy = dy.zy; c += detail(layer, p.zy, size) * w.x; }
  if (w.z > .02) { detailDx = dx.xy; detailDy = dy.xy; c += detail(layer, p.xy, size) * w.z; }
  detailDx = dx.xz; detailDy = dy.xz;
  return c;
}`;

export function boulderMaterial() {
  return patch(
    new THREE.MeshStandardMaterial({ roughness: 0.92 }),
    "dubai-boulder",
    {
      vertexHead: `varying vec3 vOwn, vWay, vWorldP; varying vec2 vKind;`,
      // Every rock is turned and stretched differently.
      vertexNormal: `
#ifdef USE_INSTANCING
float kind_ = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453), kind2_ = fract(kind_ * 71.3);
vec3 form = vec3(.85 + .4 * kind_, .8 + .45 * kind2_, .85 + .4 * fract(kind_ * 13.7));
float tip = (kind2_ - .5) * 1.7; mat2 lean = mat2(cos(tip), sin(tip), -sin(tip), cos(tip));
objectNormal = normalize(objectNormal / form); objectNormal.xy = lean * objectNormal.xy;
#endif`,
      vertexMain: `
#ifdef USE_INSTANCING
transformed *= form; transformed.xy = lean * transformed.xy; vKind = vec2(kind_, kind2_);
vWay = mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal;
vWorldP = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;
#else
vKind = vec2(0.); vWay = objectNormal; vWorldP = transformed;
#endif
vOwn = position * 1.3 + vKind.x * 40.;`,
      fragmentHead: `varying vec3 vOwn, vWay, vWorldP; varying vec2 vKind; vec3 bumped = vec3(0.);${detailShader}${threeSided}`,
      color: /* glsl */ `
vec3 way = normalize(vWay);
vec4 rough_ = threeSided(3., vOwn, vOwn, way, 3.4);
vec3 stone = mix(vec3(.6, .53, .43), vec3(.43, .4, .36), vKind.x);
stone = mix(stone, vec3(.62, .5, .36), step(.8, vKind.y) * .7);
// The mountains inland are darker and redder than the quarries of the coast.
stone *= mix(vec3(1.), vec3(.66, .58, .5), smoothstep(40., 90., vWorldP.y));
stone *= (.5 + 1. * rough_.a) * (.72 + .4 * smoothstep(-1., .6, way.y));
// Waves keep the lowest rocks dark and wet, with a green rim above them.
float wet = smoothstep(.75, .1, vWorldP.y);
stone *= mix(vec3(1.), vec3(.42, .43, .4), wet);
stone = mix(stone, vec3(.09, .1, .05), smoothstep(.35, .0, abs(vWorldP.y - .35)) * .5 * rough_.b);
gRough = mix(.92, .4, wet);
diffuseColor.rgb = stone;
bumped = vec3(rough_.r, 0., rough_.g) * .7;`,
      normal:
        "normal = normalize(normal - (viewMatrix * vec4(bumped, 0.)).xyz);",
    },
  );
}
