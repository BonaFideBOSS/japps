// Lamps of signals that keep the clock of signal-turns.ts, as those of the map do:
// one approach after the other, then all cars stand and people on foot may walk.
import * as THREE from "three";
import { patch } from "../shaders";
import { LENS, signalOn } from "../signal-turns";
import type { Vec } from "./coat";
import { type Maker, quadMesh, type Street } from "./street-core";

/** So close to the rim of a square of the map a junction always has four turns. */
const TURNS = 4;

let skin: THREE.MeshStandardMaterial | null = null;
function glass() {
  skin ??= patch(new THREE.MeshStandardMaterial(), "marsa-signal-lens", {
    vertexHead: "attribute vec3 aLens; varying vec3 vLens;",
    vertexMain: "vLens = aLens;",
    fragmentHead: `varying vec3 vLens;\n${signalOn}`,
    color: /* glsl */ `
if (length(vLens.xy) > 1.) discard;
float code_ = floor(vLens.z + .5), lens_ = mod(code_, 8.), on_ = signalOn(code_);
vec3 hue_ = lens_ < .5 || lens_ > 3.5 ? vec3(.02, .9, .42) : lens_ < 1.5 ? vec3(1., .48, .02) : vec3(1., .045, .03);
if (lens_ > 2.5) {
  // A little man, standing or walking.
  vec2 q_ = vLens.xy; float stride_ = lens_ > 3.5 ? .24 : .1;
  float man_ = min(length(q_ - vec2(0., .6)) - .17, min(max(abs(q_.x) - .19, abs(q_.y - .14) - .27), max(abs(abs(q_.x) - stride_ * (.3 - q_.y)) - .085, abs(q_.y + .42) - .32)));
  on_ *= smoothstep(.03, -.03, man_);
}
// Rows of small diodes, seen from close by.
float px_ = fwidth(vLens.x);
float dots_ = mix(1., smoothstep(.46, .2, length(fract(vLens.xy * 5.5) - .5)) * 1.7, smoothstep(.07, .02, px_));
diffuseColor = vec4(hue_ * (.05 + .3 * on_), 1.);
gRough = .25;
gGlow = hue_ * on_ * dots_ * (1.6 + 2.5 * uNight);`,
  });
  return skin;
}

const shining: Maker<number[]> = (list) =>
  quadMesh(
    list,
    {
      aLens: new THREE.Float32BufferAttribute(
        list.flatMap(({ data }) => data),
        3,
      ),
    },
    glass(),
  );

/** One lamp of `r` metres that looks to +z; `turn` is the approach it belongs to. */
export function lens(
  m: Street,
  [x, y, z]: Vec,
  r: number,
  which: keyof typeof LENS,
  turn = 0,
) {
  const code = (TURNS - 1) * 32 + turn * 8 + LENS[which];
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  m.own(
    shining,
    corners.flatMap(([u, v]) => [x + u * r, y + v * r, z]),
    corners.flatMap(() => [0, 0, 1]),
    corners.flatMap(([u, v]) => [u, v, code]),
    true,
  );
}
