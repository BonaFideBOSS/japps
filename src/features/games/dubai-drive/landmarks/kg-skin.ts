// Concrete of the ramp at KG Tower: panels cast with upright ribs whose backs are
// torn, pale and never quite straight. Everything else there is made of the
// finishes in coat.ts, so one material does for the whole bridge.
import * as THREE from "three";
import { patch, recipes } from "../shaders";
import { coat, type Finish, paint } from "./coat";

const FLUTED = 140;

/** Ribs of about nine centimetres; x runs along the wall, y is the height. */
export const fluted = (hex: string): Finish => ({
  color: [...paint(hex).color.slice(0, 3), FLUTED],
  tint: [...paint(hex).color.slice(0, 3), 0],
  grid: [0, 0, 0, 0],
});

const mine = /* glsl */ `
float kind_ = floor(vCoat.a * 255. + .5);
if (kind_ > 139.5 && kind_ < 140.5) {
  vec3 base = pow(vCoat.rgb, vec3(2.2));
  vec2 fw = max(fwidth(vAt) * .75, vec2(1e-4));
  float x = vAt.x + (noise4(vec2(vAt.x * .9, vAt.y * 1.7)).r - .5) * .1 + (noise4(vec2(vAt.x * 7., vAt.y * 8.)).g - .5) * .034;
  const float W = .088; float f = fract(x / W), each = hash12(vec2(floor(x / W), 3.));
  // A broad back that is lighter on one side, then a torn groove.
  float back = smoothstep(0., .2, f) * smoothstep(1., .66 + .2 * each, f);
  float torn = noise4(vec2(vAt.x * 31., vAt.y * 23.)).b;
  float tone = mix(.56, 1.07, back) + (.45 - f) * .2 * back + (torn - .5) * .2;
  base *= mix(tone, .87, smoothstep(.1, .42, fw.x / W));
  base *= .86 + .24 * noise4(vAt * vec2(.35, .22) + 7.).r;
  // Dust in long streaks below the coping, dirt at the foot.
  base *= 1. - .2 * smoothstep(.55, .8, noise4(vec2(vAt.x * 2.1, vAt.y * .18)).g);
  base *= 1. - .22 * smoothstep(.45, 0., vAt.y - .14);
  gRough = .95;
  diffuseColor.rgb = base;
} else {`;

let shared: THREE.Material | null = null;
/** coat.ts and the ribs above in one material. */
export function kgSkin() {
  if (shared) return shared;
  const edits = recipes.get(coat())?.edits;
  if (!edits) return coat();
  shared = patch(
    new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }),
    "kg-corner",
    { ...edits, color: `${mine}\n${edits.color}\n}` },
  );
  return shared;
}
