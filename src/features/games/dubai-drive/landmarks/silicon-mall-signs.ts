// Names on the shells of Silicon Central, drawn with the fonts of the browser.
import * as THREE from "three";
import type { Vec } from "./coat";
import { mergeGeometries } from "./kit";

/** Columns and rows of the sheet all names are drawn on, in pixels. */
const [WIDE, ROW] = [2048, 256];
const GOLD = "#c79a4e";
const GREEN = "#12793f";

type Ctx = CanvasRenderingContext2D;
type Draw = (c: Ctx) => void;

const text =
  (
    words: string,
    font: string,
    color: string,
    gap: number,
    squeeze = 1,
  ): Draw =>
  (c) => {
    c.font = font;
    c.fillStyle = color;
    c.textBaseline = "middle";
    // A little bolder, so that thin strokes hold from across the street.
    c.strokeStyle = color;
    c.lineWidth = 7;
    c.lineJoin = "round";
    const letters = gap ? [...words] : [words];
    const widths = letters.map((l) => c.measureText(l).width);
    const all = widths.reduce((a, b) => a + b + gap, -gap);
    const k = Math.min((WIDE - 40) / all, 1) * squeeze;
    c.save();
    c.translate(20, ROW / 2);
    c.scale(k, 1);
    let x = 0;
    letters.forEach((l, i) => {
      c.fillText(l, x, 6);
      c.strokeText(l, x, 6);
      x += widths[i] + gap;
    });
    c.restore();
  };

/** Eight looped petals in four colours, a plain drawing of the emblem. */
const flower: Draw = (c) => {
  c.lineWidth = 15;
  const petals: [number, string, number, number][] = [
    [0.785, "#6b4a3f", 92, 46],
    [2.356, "#6b4a3f", 92, 46],
    [3.927, "#6b4a3f", 92, 46],
    [5.498, "#c98f3c", 92, 46],
    [0, "#d3a04a", 92, 32],
    [Math.PI / 2, "#2d7a45", 112, 32],
    [Math.PI, "#2d7a45", 92, 32],
    [Math.PI * 1.5, "#2d7a45", 112, 32],
  ];
  for (const [turn, color, long, wide] of petals) {
    c.save();
    c.translate(128, 128);
    c.rotate(turn);
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(long * 0.55, -wide * 1.75, long, 0);
    c.quadraticCurveTo(long * 0.55, wide * 1.75, 0, 0);
    c.stroke();
    c.restore();
  }
};

/** A plain red arch over a green disc beside the name of the hypermarket. */
const arch: Draw = (c) => {
  c.fillStyle = GREEN;
  c.beginPath();
  c.arc(118, 158, 58, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "#d4343f";
  c.lineWidth = 26;
  for (const r of [92, 124]) {
    c.beginPath();
    c.arc(118, 158, r - 14, -2.5, 0.5);
    c.stroke();
  }
};

const LATIN = "Georgia, 'Times New Roman', serif";
const ARABIC =
  "'Segoe UI', 'Noto Kufi Arabic', 'Geeza Pro', Tahoma, sans-serif";
/** What can be written, the share of the sheet it takes, and its height in rows. */
const NAMES = {
  name: text("SILICON CENTRAL", `700 150px ${LATIN}`, GOLD, 34),
  arabic: text("سيليكون سنترال", `600 170px ${ARABIC}`, GOLD, 0),
  flower,
  lulu: text("LuLu", `italic 700 220px ${LATIN}`, GREEN, 0),
  market: text(
    "HYPERMARKET",
    "700 150px 'Helvetica Neue', Arial, sans-serif",
    GREEN,
    40,
  ),
  luluArabic: text("اللولو", `700 210px ${ARABIC}`, GREEN, 0),
  marketArabic: text("هايبرماركت", `700 180px ${ARABIC}`, GREEN, 0),
  barbeque: text(
    "BARBEQUE NATION",
    "800 170px 'Helvetica Neue', Arial, sans-serif",
    "#c8281e",
    8,
  ),
  bosporus: text("Bosporus", `700 200px ${LATIN}`, "#e9e4d6", 0),
  arch,
} satisfies Record<string, Draw>;
export type Name = keyof typeof NAMES;
const ORDER = Object.keys(NAMES) as Name[];

export interface Sign {
  what: Name;
  /** Metres wide, and high if it is not to follow from the drawing. */
  wide: number;
  high: number;
  /** Where a point of the sign lies: -0.5 to 0.5 across, and metres up. */
  at: (u: number, v: number) => Vec;
}

export function signs(list: Sign[]) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDE;
  canvas.height = ROW * ORDER.length;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  const used = ORDER.map(() => [0, 1]);
  if (c)
    ORDER.forEach((name, i) => {
      c.save();
      c.translate(0, i * ROW);
      c.beginPath();
      c.rect(0, 2, WIDE, ROW - 4);
      c.clip();
      NAMES[name](c);
      c.restore();
      // How far the drawing reaches, so that no width is wasted.
      const { data } = c.getImageData(0, i * ROW, WIDE, ROW);
      let [x0, x1] = [WIDE, 0];
      for (let y = 0; y < ROW; y += 3)
        for (let x = 0; x < WIDE; x += 2)
          if (data[(y * WIDE + x) * 4 + 3] > 40) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
          }
      if (x1 > x0) used[i] = [(x0 - 3) / WIDE, (x1 + 5) / WIDE];
    });
  // After dark the letters shine almost white, the green ones green.
  const glow = document.createElement("canvas");
  glow.width = canvas.width;
  glow.height = canvas.height;
  const n = glow.getContext("2d");
  if (n) {
    n.drawImage(canvas, 0, 0);
    n.globalCompositeOperation = "source-atop";
    ORDER.forEach((name, i) => {
      const green = /lulu|market/i.test(name);
      if (name === "arch" || name === "barbeque") return;
      n.fillStyle = green ? "rgba(70,255,150,.75)" : "rgba(255,248,232,.85)";
      n.fillRect(0, i * ROW, WIDE, ROW);
    });
  }
  const [map, light] = [canvas, glow].map((from) => {
    const t = new THREE.CanvasTexture(from);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  });
  const parts = list.map(({ what, wide, high, at }) => {
    const g = new THREE.PlaneGeometry(
      1,
      1,
      Math.max(Math.round(wide / 3), 1),
      1,
    );
    const [p, uv] = [g.getAttribute("position"), g.getAttribute("uv")];
    const row = ORDER.indexOf(what);
    const [a, b] = used[row];
    for (let i = 0; i < p.count; i++) {
      p.setXYZ(i, ...at(p.getX(i), (p.getY(i) + 0.5) * high));
      uv.setXY(
        i,
        a + (b - a) * uv.getX(i),
        1 - (row + 1 - uv.getY(i)) / ORDER.length,
      );
    }
    g.computeVertexNormals();
    return g;
  });
  return new THREE.Mesh(
    mergeGeometries(parts),
    new THREE.MeshStandardMaterial({
      map,
      alphaTest: 0.45,
      emissive: new THREE.Color(2.2, 2.1, 1.9),
      emissiveMap: light,
      emissiveIntensity: 0,
      roughness: 0.45,
      metalness: 0.1,
      side: THREE.DoubleSide,
    }),
  );
}
