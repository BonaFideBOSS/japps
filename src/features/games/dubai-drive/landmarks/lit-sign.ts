// Signs lit from within: one picture, whose white, yellow and blue parts glow
// while the metal around them does not.
import * as THREE from "three";
import { patch } from "../shaders";

type Ctx = CanvasRenderingContext2D;

/** Plain grotesque letters, as on most boards of the city. */
export const LETTERS = "'Helvetica Neue', Arial, 'Noto Sans', sans-serif";

/** A picture for signs, drawn by `draw` on a canvas of so many points. */
export function signBoard(
  width: number,
  height: number,
  draw: (ctx: Ctx) => void,
  /** How brightly it shines by day and at night. */
  [day, night] = [0.5, 1.25],
) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [width, height];
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return patch(
    new THREE.MeshStandardMaterial({ map, roughness: 0.55 }),
    "dubai-lit-sign",
    {
      uniforms: { uShine: { value: day }, uShineNight: { value: night } },
      fragmentHead: "uniform float uShine, uShineNight;",
      color: /* glsl */ `
float lit_ = smoothstep(.28, .5, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)));
gGlow += diffuseColor.rgb * lit_ * mix(uShine * uDay, uShineNight, uNight);
gRough = mix(.5, .7, lit_);`,
    },
  );
}

/** Part of such a picture on a flat panel: x, y, width and height in points. */
export function signPart(
  material: THREE.MeshStandardMaterial,
  [x, y, w, h]: [number, number, number, number],
  wide: number,
  high: number,
) {
  const { width, height } = (material.map as THREE.CanvasTexture)
    .image as HTMLCanvasElement;
  const g = new THREE.PlaneGeometry(wide, high);
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(
      i,
      (x + uv.getX(i) * w) / width,
      1 - (y + (1 - uv.getY(i)) * h) / height,
    );
  return g;
}
