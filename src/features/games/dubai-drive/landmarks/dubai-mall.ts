// The lake side of the Dubai Mall. Its fronts, halls and decks are models of
// their own, see dubai-mall-fronts.ts, -halls.ts and -decks.ts.
import * as THREE from "three";
import { DECKS_AT, mallDecks } from "./dubai-mall-decks";
import { FRONTS } from "./dubai-mall-fronts";
import { HALLS } from "./dubai-mall-halls";
import type { Point } from "./kit";

export const MALL_AT: Point = DECKS_AT;
/** The restaurant decks at the west end; what follows stands beside them. */
export const dubaiMallFront = (_skin?: THREE.Material) => mallDecks();
export const mallParts = [...FRONTS, ...HALLS];

/** Flat words `width` metres long, lit after dark; faces +z. */
export function lettering(text: string, width: number, color: string) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const font = "600 96px 'Helvetica Neue', Arial, sans-serif";
  if (ctx) {
    ctx.font = font;
    canvas.width = Math.ceil(ctx.measureText(text).width) + 16;
    canvas.height = 112;
    ctx.font = font;
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.fillText(text, 8, 58);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = 4;
  const height = (width * canvas.height) / canvas.width;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({
      color,
      alphaMap: map,
      alphaTest: 0.4,
      emissive: "#ffe6b8",
      emissiveIntensity: 0,
      roughness: 0.5,
      side: THREE.DoubleSide,
    }),
  );
  return mesh;
}
