// Lettering of The Myriad Dubai: the name on the roof and over the lobby, and
// the coloured letters at the doors. All words share one small picture; the
// name shines after dark.
import * as THREE from "three";
import { type Model, paint, type Vec } from "./coat";
import { mergeGeometries, type Point } from "./kit";
import { A, along, B, C, E } from "./myriad-blocks";
import { DECK, FRAME, LIFT, on } from "./myriad-walls";

type Word = "name" | "pale" | "A" | "C" | "G";
/** Place of each word in the picture: x, y, width, height. */
const AT: Record<Word, [number, number, number, number]> = {
  name: [0, 0, 1024, 128],
  pale: [0, 128, 1024, 128],
  A: [0, 256, 128, 128],
  C: [128, 256, 128, 128],
  G: [256, 256, 128, 128],
};

let shared: THREE.MeshStandardMaterial | null = null;
function picture() {
  if (shared) return shared;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [1024, 384];
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const sans = "'Helvetica Neue', Arial, sans-serif";
    ctx.textBaseline = "alphabetic";
    const name = (y: number, color: string) => {
      ctx.fillStyle = "#d3222b";
      ctx.font = `italic 700 78px ${sans}`;
      ctx.fillText("The", 6, y + 88);
      // A plain folded bar ends the line on the other side.
      ctx.fillRect(966, y + 22, 48, 20);
      ctx.fillRect(994, y + 22, 20, 60);
      ctx.fillRect(958, y + 64, 40, 18);
      ctx.fillStyle = color;
      ctx.font = `900 104px ${sans}`;
      ctx.fillText("MYRIAD", 146, y + 100, 440);
      ctx.font = `700 96px ${sans}`;
      ctx.fillText("ميرياد", 640, y + 88, 300);
    };
    name(0, "#20222c");
    name(128, "#eceae4");
    ctx.textAlign = "center";
    ctx.font = `800 128px ${sans}`;
    for (const [word, color] of [
      ["A", "#e8cb1e"],
      ["C", "#d3417a"],
      ["G", "#58b39a"],
    ] as const) {
      ctx.fillStyle = color;
      ctx.fillText(word, AT[word][0] + 64, 366);
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  shared = new THREE.MeshStandardMaterial({
    map,
    alphaTest: 0.4,
    emissive: "#dfe8ff",
    emissiveIntensity: 0,
    roughness: 0.6,
  });
  return shared;
}

interface Sign {
  word: Word;
  wide: number;
  /** Front: ring, corner, metres along it, height and metres out. */
  on: [Point[], number, number, number, number];
}

const SIGNS: Sign[] = [
  { word: "name", wide: 10.4, on: [A, 0, 17.8, 24.1, 0.16] },
  { word: "name", wide: 9, on: [C, 2, 6.6, 22.5, 0.12] },
  { word: "A", wide: 1.5, on: [A, 0, 29.9, 4, 0.2] },
  { word: "C", wide: 1.3, on: [E, 3, 9.4, 4.4, 0.1] },
  { word: "G", wide: 1.3, on: [B, 6, 12, 4.4, 0.1] },
];

export function signs(m: Model) {
  const planes: THREE.BufferGeometry[] = [];
  const put = (word: Word, wide: number, at: Vec, turn: number) => {
    const [x, y, w, h] = AT[word];
    const g = new THREE.PlaneGeometry(wide, (wide * h) / w);
    const uv = g.getAttribute("uv");
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (x + uv.getX(i) * w) / 1024,
        1 - (y + h - uv.getY(i) * h) / 384,
      );
    planes.push(g.rotateY(turn).translate(...at));
  };
  for (const { word, wide, on: place } of SIGNS) {
    const [ring, i, s, y, out] = place;
    const [x, z] = along(ring, i, s, out);
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    put(word, wide, [x, y, z], Math.atan2(a[1] - b[1], b[0] - a[0]));
  }
  // Over the lobby between the blocks.
  const [a, b] = [along(A, 1, 3.4), along(B, 9, -3.4)];
  const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
  put(
    "pale",
    5.6,
    [
      (a[0] + b[0]) / 2 + Math.sin(turn) * 0.14,
      5.5,
      (a[1] + b[1]) / 2 + Math.cos(turn) * 0.14,
    ],
    turn,
  );
  // Doors under the letters in the courtyards.
  for (const [ring, i, s] of [
    [E, 3, 9.4],
    [B, 6, 12],
  ] as [Point[], number, number][])
    on(m, ring[i], ring[(i + 1) % ring.length], () => {
      m.box([s, DECK - LIFT, 0.02], [2.6, 3.1, 0.08], paint("#5a5d63"));
      m.box([s, DECK - LIFT, 0.05], [1.8, 2.3, 0.08], FRAME);
    });
  return new THREE.Mesh(mergeGeometries(planes), picture());
}
