// Raised letters and plain boards of old Dubai. Each is a line of one shared
// picture, so all of them in a model are a single draw call. Letters without a
// board let the wall show through.
import * as THREE from "three";
import { fading } from "../layers";
import type { Vec } from "./coat";
import { mergeGeometries } from "./kit";

/** Text, colour of the letters, board behind them or none, and how plain. */
const LINES = {
  tea: ["Arabian Tea House   بيت الشاي العربي", "#b3121f", "", "serif"],
  teaBoard: ["Arabian Tea House", "#b3121f", "#f6f2e8", "serif"],
  quarter: ["حي الفهيدي التاريخي", "#4a4037", "", "serif"],
  quarterLatin: ["AL FAHIDI HISTORICAL NEIGHBOURHOOD", "#4a4037", "", "serif"],
  heritage: ["ARCHITECTURAL HERITAGE SOCIETY", "#4a4037", "", "serif"],
  coffee: ["COFFEE MUSEUM   متحف القهوة", "#4a4037", "", "serif"],
  store: ["AL BASTAKIA DEPARTMENT STORE", "#4a4037", "", "serif"],
  centre: ["Centre for Cultural Understanding", "#3d3b38", "", "sans"],
  centreArabic: ["مركز التواصل الحضاري", "#3d3b38", "", "sans"],
  majlis: ["مجلس جاليريا", "#5b4a3a", "", "serif"],
  xva: ["XVA", "#5a6fd0", "", "sans"],
  khayma: ["AL KHAYMA HERITAGE", "#4a3a2c", "", "serif"],
  perfumes: ["PERFUMES   العطور", "#4a4037", "#c4a07a", "serif"],
  baladiya: ["OLD BALADIYA STREET", "#c9b694", "", "sans"],
  baladiyaArabic: ["شارع البلدية القديمة", "#c9b694", "", "sans"],
  deiraGate: ['Grand Souq "Deira"', "#d9b04a", "#4e2430", "serif"],
  deiraGateArabic: ["السوق الكبير ديرة", "#d9b04a", "#4e2430", "serif"],
  station: [
    "Deira Old Souq  Marine Transport Station",
    "#1d3f97",
    "#f4f4f1",
    "sans",
  ],
  stationArabic: [
    "محطة سوق ديرة القديم للنقل البحري",
    "#1d3f97",
    "#f4f4f1",
    "sans",
  ],
  totem: ["CR1", "#1a2f63", "#cdd0ca", "sans"],
  abra: ["Dubai Abra", "#f2f4f6", "#1f3f8f", "sans"],
  pashmina: ["THE PASHMINA HOUSE", "#1f7a45", "#c98a3e", "serif"],
  seef: ["al seef heritage hotel", "#7a5138", "", "script"],
  cafe: ["COFFEE   قهوة", "#3a2418", "#c98a4e", "serif"],
  rise: ["GENERAL TRADING", "#5d4d3b", "", "serif"],
  herbs: ["HERBS & SPICES", "#5d4d3b", "", "serif"],
  saffron: ["SAFFRON   زعفران", "#5d4d3b", "", "serif"],
  textiles: ["TEXTILES   أقمشة", "#5d4d3b", "", "serif"],
  latin: ["STORE   مخزن", "#8c2a24", "", "serif"],
  museum: ["متحف بلدية دبي", "#5d4d3b", "", "serif"],
  parking: ["PARKING", "#f4f4f1", "#34383d", "sans"],
  souks: ["Gold Souq   سوق الذهب", "#e6c98c", "#5a3024", "serif"],
} as const;
export type Line = keyof typeof LINES;
const KEYS = Object.keys(LINES) as Line[];

export interface Sign {
  line: Line;
  at: Vec;
  turn: number;
  w: number;
  /** Height over width follows the picture unless it is given. */
  h?: number;
  /** Quarter turns in its own plane, for words that run up a wall. */
  roll?: number;
}

const [WIDE, HIGH] = [512, 64];
let shared: THREE.MeshStandardMaterial | null = null;
function letters() {
  if (shared) return shared;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    KEYS.forEach((key, i) => {
      const [text, ink, back, face] = LINES[key];
      const [x, y] = [(i % 2) * WIDE, Math.floor(i / 2) * HIGH];
      if (back) {
        ctx.fillStyle = back;
        ctx.fillRect(x, y, WIDE, HIGH);
      }
      ctx.fillStyle = ink;
      const family =
        face === "sans"
          ? "Arial, Helvetica, sans-serif"
          : face === "script"
            ? "'Segoe Script', 'Brush Script MT', cursive"
            : "Georgia, 'Times New Roman', serif";
      let size = 56;
      do {
        size -= 2;
        ctx.font = `700 ${size}px ${family}`;
      } while (size > 16 && ctx.measureText(text).width > WIDE - 14);
      ctx.fillText(text, x + WIDE / 2, y + HIGH / 2 + 2);
    });
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  shared = new THREE.MeshStandardMaterial({
    map,
    emissive: "#ffffff",
    emissiveMap: map,
    emissiveIntensity: 0,
    alphaTest: 0.4,
    roughness: 0.7,
  });
  return shared;
}

/** All signs of a model in one mesh that shows up to `reach` metres. */
export function signMesh(list: Sign[], reach = 260) {
  const mesh = new THREE.Mesh(
    mergeGeometries(
      list.map(({ line, at, turn, w, h = (w * HIGH) / WIDE, roll = 0 }) => {
        const g = new THREE.PlaneGeometry(w, h);
        const uv = g.getAttribute("uv");
        const i = KEYS.indexOf(line);
        const [u, v] = [(i % 2) * WIDE, Math.floor(i / 2) * HIGH];
        for (let k = 0; k < 4; k++)
          uv.setXY(
            k,
            (u + 2 + uv.getX(k) * (WIDE - 4)) / 1024,
            1 - (v + HIGH - 1 - uv.getY(k) * (HIGH - 2)) / 1024,
          );
        return g
          .rotateZ((roll * Math.PI) / 2)
          .rotateY(turn)
          .translate(...at);
      }),
    ),
    letters(),
  );
  return fading(mesh, reach);
}
