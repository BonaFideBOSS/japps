// Shop boards of the old markets: every name is a line of one shared picture,
// so all boards of a market are a single draw call.

import * as THREE from "three";
import { fading } from "../layers";
import type { Vec } from "./coat";
import { mergeGeometries } from "./kit";

/** Boards say only what is sold; the last two hang at the gates of souks. */
const NAMES: [string, string, string][] = [
  ["GOLD & DIAMONDS", "#17130f", "#e9c25a"],
  ["مجوهرات  JEWELLERY", "#f1ece0", "#8a1f2b"],
  ["ذهب  22K GOLD", "#5b1420", "#f0cf6a"],
  ["PEARLS  لؤلؤ", "#e9e6df", "#1d4f8c"],
  ["SILVER  فضة", "#20272e", "#e8edf0"],
  ["DIAMONDS  ألماس", "#123a63", "#f4f6f7"],
  ["GOLDSMITH", "#d9b04a", "#2a1a10"],
  ["WATCHES  ساعات", "#1b1b1d", "#f0f0ee"],
  ["PASHMINA & SILK", "#7a1c4a", "#f6e3b6"],
  ["TEXTILES  أقمشة", "#1f5a48", "#f3efe2"],
  ["SOUVENIRS  هدايا", "#b3392b", "#fff3da"],
  ["KANDURA  كندورة", "#f0ead9", "#3a2a1c"],
  ["SHAWLS & SCARVES", "#23405e", "#f4e8c4"],
  ["SPICES  بهارات", "#5c3a20", "#f3d9a0"],
  ["SAFFRON  زعفران", "#8c2a1d", "#f8d667"],
  ["PERFUMES  عطور", "#2b2130", "#e6c67c"],
  ["HERBS & TEA  أعشاب", "#2f5a34", "#f5efd8"],
  ["OUD & BAKHOOR  عود", "#3a2418", "#e8c98c"],
  ["BAGS & SHOES", "#c12a26", "#fff6e4"],
  ["READYMADE GARMENTS", "#f2f0ea", "#b3202c"],
  ["LUGGAGE  حقائب", "#17130f", "#f3c84a"],
  ["CAFETERIA  كافتيريا", "#1f7a3e", "#fdfbe8"],
  ["SPORTSWEAR", "#1c3f86", "#f6f7f8"],
  ["SUNGLASSES  نظارات", "#e8b626", "#1d1a16"],
  ["TOYS  ألعاب", "#d4482a", "#ffe98a"],
  ["PERFUME & OUD", "#3a1f35", "#e9d2a0"],
  ["MOBILE PHONES", "#eef0f1", "#1a5ba8"],
  ["ABAYAS  عبايات", "#1a1719", "#e9d9b4"],
  ["TAILOR  خياط", "#2a5d63", "#f3eedd"],
  ["CHILDREN'S WEAR", "#f0d9e2", "#8c2560"],
  ["سوق الذهب   Gold Souq", "#4a2a18", "#f2c637"],
  ["Grand Souq - Bur Dubai", "#4a2f20", "#e6bd57"],
  // Letters straight on the plaster, as in the hall in Deira.
  ["GENERAL TRADING", "#c4a176", "#5a4836"],
  ["HERBS  أعشاب", "#c4a176", "#5a4836"],
  ["زعفران  SAFFRON", "#c4a176", "#5a4836"],
  ["TRADING CO.", "#c4a176", "#5a4836"],
  ["مخزن  STORE", "#c4a176", "#7a3a2c"],
];
/** First line and number of lines in the list above. */
export const TRADES = {
  gold: [0, 8],
  cloth: [8, 5],
  spice: [13, 5],
  mixed: [8, 10],
  plain: [32, 5],
  bargains: [18, 9],
  dresses: [27, 3],
} as const;
export type Trade = keyof typeof TRADES;
export const [GOLD_GATE, GRAND_GATE] = [30, 31];

export interface Board {
  name: number;
  at: Vec;
  turn: number;
  w: number;
  h: number;
}

let signs: THREE.MeshStandardMaterial | null = null;
/** All names share one picture: three columns of thirteen. */
function signMaterial() {
  if (signs) return signs;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    NAMES.forEach(([text, back, front], i) => {
      const [x, y] = [(i % 3) * 341, Math.floor(i / 3) * 78];
      ctx.fillStyle = back;
      ctx.fillRect(x, y, 341, 78);
      ctx.fillStyle = front;
      let size = 46;
      do {
        size -= 2;
        ctx.font = `600 ${size}px Georgia, 'Times New Roman', serif`;
      } while (size > 14 && ctx.measureText(text).width > 314);
      ctx.fillText(text, x + 170, y + 41);
    });
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  signs = new THREE.MeshStandardMaterial({
    map,
    emissive: "#ffffff",
    emissiveMap: map,
    emissiveIntensity: 0,
    roughness: 0.6,
  });
  return signs;
}

export function boardMesh(boards: Board[]) {
  const mesh = new THREE.Mesh(
    mergeGeometries(
      boards.map(({ name, at, turn, w, h }) => {
        const g = new THREE.PlaneGeometry(w, h);
        const uv = g.getAttribute("uv");
        const [u, v] = [(name % 3) * 341, Math.floor(name / 3) * 78];
        for (let i = 0; i < 4; i++)
          uv.setXY(
            i,
            (u + 2 + uv.getX(i) * 337) / 1024,
            1 - (v + 76 - uv.getY(i) * 74) / 1024,
          );
        return g.rotateY(turn).translate(...at);
      }),
    ),
    signMaterial(),
  );
  return fading(mesh, 350);
}
