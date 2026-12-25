// Broad flat trees with double-feathered leaves, as they stand on many plazas and
// streets of Dubai: a smooth pale trunk that parts at two metres into heavy limbs,
// and fronds that lie in flat layers with the sky between them. The leaves are
// drawn in umbrella-leaves.ts and are their own material, one draw call for all
// the trees of a place: umbrellaTrees([{ at: [x, y, z], turn, size }, ...]).
import * as THREE from "three";
import { seeded } from "../leaf-atlas";
import { patch } from "../shaders";
import { windShader } from "../wind";
import type { Vec } from "./coat";
import {
  blend,
  type Copy,
  once,
  planted,
  Sprays,
  shaded,
  type Tint,
} from "./garden-sprays";
import { reach } from "./garden-trees";
import { LEAVES, type Leaves, umbrellaAtlas } from "./umbrella-leaves";

let skin: THREE.MeshStandardMaterial | null = null;
function umbrellaMaterial() {
  skin ??= patch(
    new THREE.MeshStandardMaterial({
      alphaMap: umbrellaAtlas(),
      alphaTest: 0.36,
      alphaToCoverage: true,
      side: THREE.DoubleSide,
      roughness: 0.7,
    }),
    "dubai-umbrella-tree",
    {
      vertexHead: `attribute vec4 aTint; varying vec4 vTint; varying float vOwn;\n${windShader}`,
      vertexMain: /* glsl */ `
#ifdef USE_INSTANCING
vec3 root_ = (modelMatrix * instanceMatrix[3]).xyz, there_ = (modelMatrix * instanceMatrix * vec4(position, 1.)).xyz;
#else
vec3 there_ = (modelMatrix * vec4(position, 1.)).xyz, root_ = floor(there_ * .1);
#endif
vOwn = fract(dot(floor(root_.xz * 3.), vec2(.61803399, .75487767)));
vTint = aTint;
if (uWind.w > 0.) {
  float gust = gustAt(there_.xz) * uWind.w * aTint.a, t = uGust.w;
  vec4 w = wave4(vec4(t * .37 + vOwn, t * .31 + vOwn * 1.7, t * 1.7 + dot(there_, vec3(1.3, 1.6, 1.1)), t * 2.1 + dot(there_, vec3(1.7, .9, 1.5))));
  transformed.xz += gust * (vec2(.06, .04) * w.xy + vec2(.014, .012) * w.zw);
  transformed.y += gust * .022 * w.w;
}`,
      fragmentHead: "varying vec4 vTint; varying float vOwn;",
      color: /* glsl */ `
vec4 frond_ = texture2D(alphaMap, vAlphaMapUv);
// Stored as roots; every tree is a little yellower or bluer than the next.
vec3 tint_ = vTint.rgb * vTint.rgb;
float wood_ = frond_.b, tone_ = frond_.r * 1.9;
vec3 green_ = tint_ * mix(vec3(.9, .96, 1.), vec3(1.12, 1.04, .88), vOwn);
#ifdef USE_COLOR
green_ *= vColor.rgb;
#endif
// The twig of a spray is pale wood, limbs bring their own colour.
vec3 bark_ = vTint.a < .002 ? tint_ : vec3(.3, .235, .16);
diffuseColor.rgb = mix(green_, bark_, wood_) * (.12 + .88 * tone_ * tone_);
diffuseColor.a = 1.12;
gRough = .8;`,
      normal: "normal = normalize(vNormal);",
      leaves: /* glsl */ `
{
  // Which side of the leaf the sun is on, and which one we look at: against the
  // light the same leaf glows yellow-green instead.
  vec3 flat_ = cross(dFdx(vViewPosition), dFdy(vViewPosition));
  float under = step(dot(flat_, geometryViewDir) * dot(flat_, directLight.direction), 0.) * (1. - wood_);
  reflectedLight.directDiffuse *= mix(vec3(1.), vec3(1.12, 1.2, .5), under);
  reflectedLight.directSpecular *= .1 * smoothstep(.1, .5, dot(normal, geometryViewDir));
}`,
      lift: ".3",
    },
  );
  return skin;
}

const YOUNG: Tint = [0.235, 0.305, 0.082];
const OLD: Tint = [0.092, 0.145, 0.045];
const BARK: Tint = [0.47, 0.365, 0.275];
const UP = new THREE.Vector3(0, 1, 0);

/**
 * A spray or a frond that starts at `root` in the direction `way` (level) and
 * climbs by `rise`, then bends down by `droop`; angles in radians.
 */
function spread(
  sprays: Sprays,
  root: THREE.Vector3,
  way: number,
  [rise, droop, roll]: [number, number, number],
  length: number,
  kind: Leaves,
  tint: Tint,
  mirrored: boolean,
) {
  const [u, v, w, h] = LEAVES[kind];
  const half = (length * w) / h / 2;
  const level = new THREE.Vector3(Math.cos(way), 0, Math.sin(way));
  const side = new THREE.Vector3(-level.z, 0, level.x).applyAxisAngle(
    level,
    roll,
  );
  const p = root.clone();
  const rim = 0.002;
  const first = sprays.count;
  for (let i = 0; i < 3; i++) {
    const pitch = rise - (droop * (i + 0.5)) / 2.5;
    const along = level
      .clone()
      .multiplyScalar(Math.cos(pitch))
      .addScaledVector(UP, Math.sin(pitch));
    if (i) p.addScaledVector(along, length / 2);
    const upper = side.clone().cross(along).normalize();
    if (upper.y < 0) upper.negate();
    // Light falls on the layer as a whole, rounded off towards its rim.
    const light = upper
      .multiplyScalar(0.8)
      .addScaledVector(level, 0.22 + 0.12 * i)
      .addScaledVector(UP, 0.25)
      .normalize();
    for (const s of [-1, 1]) {
      const across = mirrored ? -s : s;
      sprays.point(
        p.clone().addScaledVector(side, s * half),
        light,
        u + rim + ((w - rim * 2) * (across + 1)) / 2,
        v + rim + (h - rim * 2) * (1 - i / 2),
        i ? tint : shaded(tint, 0.72),
        0.12 + 0.44 * i,
      );
    }
    if (i) {
      const k = first + i * 2;
      sprays.face(k - 2, k - 1, k + 1);
      sprays.face(k - 2, k + 1, k);
    }
  }
}

/** 5.9 m high and 6.4 m wide; `once` makes it one shape for the whole city. */
export const umbrellaTree = () =>
  once("umbrella tree", () => {
    const sprays = new Sprays();
    const random = seeded(3301);
    const between = (a: number, b: number) => a + (b - a) * random();
    const roof = (r: number) => 5.75 - 0.17 * r * r;
    sprays.limb(
      [
        [-0.05, -0.15, 0, 0.2],
        [-0.02, 0.18, 0.01, 0.135],
        [0.05, 1.05, 0.02, 0.115],
        [0.03, 2.05, -0.02, 0.118],
      ],
      8,
      "bark",
      1.3,
      BARK,
    );
    /** Leaves gather in flat clouds round the ends of the boughs. */
    const cloud = (
      [x, y, z]: Vec,
      size: number,
      tilt: number,
      shade: number,
      many: number,
    ) => {
      const out = Math.atan2(z, x);
      const start = random() * 6.283;
      for (let i = 0; i < many; i++) {
        const way = start + i * 2.39996;
        // The cloud leans the way the crown falls off.
        const fall = Math.cos(way - out) * tilt;
        const low = i % 3 === 2;
        const far = between(0.08, 0.34) * size;
        const root = new THREE.Vector3(
          x + Math.cos(way) * far,
          y - far * fall * 0.7 - (low ? between(0.16, 0.34) : 0),
          z + Math.sin(way) * far,
        );
        const age = random();
        spread(
          sprays,
          root,
          way,
          [
            (low ? -0.05 : between(0.12, 0.42)) - fall * 0.8,
            between(0.35, 0.75),
            between(-0.3, 0.3),
          ],
          between(1.02, 1.32) * size,
          i % 2 ? "fan" : "spray",
          shaded(blend(YOUNG, OLD, age), shade * (low ? 0.72 : 1)),
          random() < 0.5,
        );
      }
      // Single fronds arch over the rim and stand up against the sky.
      for (let i = 0; i < 5; i++) {
        const way = start + 0.7 + (i / 5) * 6.283 + between(-0.3, 0.3);
        const fall = Math.cos(way - out) * tilt;
        const far = between(0.3, 0.62) * size;
        const root = new THREE.Vector3(
          x + Math.cos(way) * far,
          y + 0.06 - far * fall * 0.8,
          z + Math.sin(way) * far,
        );
        spread(
          sprays,
          root,
          way + between(-0.5, 0.5),
          [
            between(0.25, 0.7) - fall * 0.5,
            between(0.8, 1.5),
            between(-0.5, 0.5),
          ],
          between(0.5, 0.68),
          i % 2 ? "frond" : "bent",
          shaded(blend(YOUNG, OLD, random() * 0.7), shade),
          random() < 0.5,
        );
      }
    };
    for (let k = 0; k < 3; k++) {
      const a = k * 2.0944 + 0.35 + between(-0.2, 0.2);
      const far = between(0.75, 1.05);
      const knee: Vec = [
        Math.cos(a) * far,
        between(3.2, 3.6),
        Math.sin(a) * far,
      ];
      const fork: Vec = [0.03, 1.93 + k * 0.05, -0.02];
      reach(sprays, fork, knee, [0.092, 0.062], random, BARK, 6);
      for (const [turn, r, drop, size, shade] of [
        [-0.62, between(2.05, 2.4), between(0.2, 0.5), 1.08, 0.95],
        [0.45, between(1.95, 2.35), between(0.15, 0.4), 1.12, 1],
        [0.02, between(0.7, 0.95), between(0.1, 0.25), 1.05, 1.06],
        [1.02, between(1.7, 2.1), between(1.05, 1.35), 0.92, 0.66],
      ]) {
        const b = a + turn;
        const at: Vec = [Math.cos(b) * r, roof(r) - drop, Math.sin(b) * r];
        const hub: Vec = [at[0] * 0.95, at[1] - 0.3, at[2] * 0.95];
        reach(sprays, knee, hub, [0.046, 0.02], random, BARK, 4);
        for (let i = 0; i < 4; i++) {
          const c = b + (i / 4) * 6.283 + 0.5;
          const end = 0.42 * size;
          sprays.limb(
            [
              [...hub, 0.017],
              [
                at[0] + Math.cos(c) * end,
                at[1] - 0.03,
                at[2] + Math.sin(c) * end,
                0.006,
              ],
            ],
            3,
            "bark",
            0.9,
            BARK,
          );
        }
        cloud(at, size, Math.min(0.17 * 2 * r, 0.6), shade, 13);
      }
    }
    return sprays.shape();
  });

/** Trees of a place, up to `far` metres from the middle of them. */
export const umbrellaTrees = (list: Copy[], far = 220) =>
  planted(umbrellaTree, list, far, "leaves", umbrellaMaterial);
