// Many short names in one drawing: one mesh for all shop signs of a street.
import * as THREE from "three";
import { fading } from "../layers";

export interface Word {
  text: string;
  /** Middle of the sign and its turn about y. */
  at: [number, number, number, number];
  color?: string;
  /** Height of the letters in metres, if not the common one. */
  high?: number;
}

/** Plain letters `high` metres tall, one row of the drawing for each name. */
export function words(list: Word[], high: number, reach = 420) {
  const row = 64;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = Math.max(2 ** Math.ceil(Math.log2(list.length * row)), row);
  const ctx = canvas.getContext("2d");
  const wide = list.map(({ text, color }, i) => {
    if (!ctx) return 100;
    ctx.font = "600 44px 'Helvetica Neue', Arial, sans-serif";
    ctx.textBaseline = "middle";
    const w = Math.min(ctx.measureText(text).width, 1000);
    ctx.fillStyle = color ?? "#3a2a1c";
    ctx.fillText(text, 8, (i + 0.5) * row, 1000);
    return w + 16;
  });
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  list.forEach(({ at: [x, y, z, turn], high: own }, i) => {
    const h = ((own ?? high) * row) / 34;
    const w = (h * wide[i]) / row;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const k = position.length / 3;
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      position.push(x + (a * w * c) / 2, y + (b * h) / 2, z - (a * w * s) / 2);
      normal.push(s, 0, c);
      uv.push(
        a < 0 ? 0 : wide[i] / canvas.width,
        1 - ((i + (b < 0 ? 1 : 0)) * row) / canvas.height,
      );
    }
    index.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return fading(
    new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({
        map,
        alphaTest: 0.4,
        emissive: "#ffe6b8",
        emissiveMap: map,
        emissiveIntensity: 0,
        roughness: 0.6,
      }),
    ),
    reach,
  );
}
