// Names over the shops of Dubai Design District, all in one shared picture.
import * as THREE from "three";
import { fading } from "../layers";
import type { Vec } from "./coat";
import { mergeGeometries } from "./kit";

/** Words, board and letters, in plain type. */
const NAMES = [
  ["HOME BAKERY", "#ebe9e4", "#2a2a2a"],
  ["THE LIGHTHOUSE", "#cfc9c0", "#f6f5f1"],
  ["CHEZ CHARLES", "#25282a", "#e9e6de"],
  ["MAISON DES FLEURS", "#151413", "#c9a566"],
  ["THE JUICE", "#241a26", "#f2c869"],
  ["AMATO", "#efeeea", "#3a3a3a"],
  ["DEBBAS", "#23292b", "#f1f1ee"],
  ["VICOLO", "#b98246", "#f8efe0"],
  ["AKIBA DORI", "#16181a", "#7fe0d8"],
  ["DUBAIPRINT.COM", "#e8f0ef", "#c23a35"],
  ["BLOSSOM NURSERY", "#1d3d78", "#f4f6f8"],
  ["COFFEE", "#1e2224", "#f3ead8"],
  ["ART & DESIGN", "#f0efec", "#22262a"],
  ["FURNITURE", "#23272a", "#f1efe9"],
  ["d3", "#16181a", "#f5f5f2"],
  ["DUBAI DESIGN DISTRICT", "#16181a", "#f5f5f2"],
] as const;
const [COLS, W, H] = [2, 512, 96];

export interface Name {
  name: (typeof NAMES)[number][0];
  at: Vec;
  turn: number;
  w: number;
}

function picture() {
  const canvas = document.createElement("canvas");
  canvas.width = COLS * W;
  canvas.height = (NAMES.length / COLS) * H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    NAMES.forEach(([text, back, front], i) => {
      const [x, y] = [(i % COLS) * W, Math.floor(i / COLS) * H];
      ctx.fillStyle = back;
      ctx.fillRect(x, y, W, H);
      ctx.fillStyle = front;
      let size = text.length < 4 ? 92 : 58;
      do {
        size -= 2;
        ctx.font = `500 ${size}px 'Helvetica Neue', Arial, sans-serif`;
      } while (size > 14 && ctx.measureText(text).width > W - 40);
      ctx.fillText(text, x + W / 2, y + H / 2 + 3);
    });
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({
    map,
    emissive: "#ffffff",
    emissiveMap: map,
    emissiveIntensity: 0,
    roughness: 0.6,
  });
}

export function nameMesh(names: Name[]) {
  const rows = NAMES.length / COLS;
  const mesh = new THREE.Mesh(
    mergeGeometries(
      names.map(({ name, at, turn, w }) => {
        const i = NAMES.findIndex(([text]) => text === name);
        const g = new THREE.PlaneGeometry(w, (w * H) / W);
        const uv = g.getAttribute("uv");
        for (let k = 0; k < 4; k++)
          uv.setXY(
            k,
            ((i % COLS) + 0.01 + uv.getX(k) * 0.98) / COLS,
            1 - (Math.floor(i / COLS) + 0.98 - uv.getY(k) * 0.96) / rows,
          );
        return g.rotateY(turn).translate(...at);
      }),
    ),
    picture(),
  );
  return fading(mesh, 420);
}
