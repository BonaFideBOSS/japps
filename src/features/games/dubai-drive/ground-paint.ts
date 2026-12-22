// Paints parks, pitches, parking and pavements for one tile. The renderer
// blends the result over the satellite photo.
import { decodeLines, type Packed } from "./format";
import { TILE } from "./grid";

const fills: Record<number, string> = {
  1: "rgba(104,118,66,.86)", // grass
  2: "rgba(104,116,70,.7)", // park and garden
  3: "rgba(132,140,82,.6)", // golf rough
  4: "rgba(100,126,62,.92)", // fairway
  5: "rgba(112,142,74,.96)", // green
  6: "rgba(232,214,176,.9)", // beach and bunkers
  7: "rgba(84,116,62,.92)", // pitch
  8: "rgba(190,120,84,.8)", // playground
  9: "rgba(108,120,66,.45)", // trees and farmland
  10: "rgba(140,136,90,.3)", // scrub
  11: "rgba(104,102,100,.88)", // parking
  12: "rgba(158,156,150,.92)", // apron and taxiway
  13: "rgba(206,194,172,.85)", // plaza
  14: "rgba(64,176,204,1)", // pool
  15: "rgba(74,92,72,1)", // waste water
  16: "rgba(172,84,62,.92)", // running track
  17: "rgba(74,74,76,1)", // runway
};

export function paintGround(
  { arrays }: Packed,
  size: number,
): OffscreenCanvas | null {
  if (typeof OffscreenCanvas === "undefined") return null;
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const scale = size / TILE;
  ctx.setTransform(scale, 0, 0, scale, size / 2, size / 2);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const { a_n, a_rings, a_k, r_n, r_a, r_z, b_n } = arrays;
  if (a_n) {
    const xy = decodeLines(arrays.a_xy, a_n, 0.1);
    let ring = 0;
    let at = 0;
    for (let k = 0; k < a_k.length; k++) {
      ctx.beginPath();
      for (let r = 0; r < a_rings[k]; r++, ring++) {
        for (let i = 0; i < a_n[ring]; i++, at++) {
          if (i) ctx.lineTo(xy[at * 2], xy[at * 2 + 1]);
          else ctx.moveTo(xy[at * 2], xy[at * 2 + 1]);
        }
        ctx.closePath();
      }
      ctx.fillStyle = fills[a_k[k]] ?? "transparent";
      ctx.fill("evenodd");
      if (a_k[k] === 14) {
        ctx.strokeStyle = "rgba(226,214,192,.95)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
  }
  if (r_n) {
    // Pavements and hard shoulders under the streets.
    const xy = decodeLines(arrays.r_xy, r_n, 0.1);
    let at = 0;
    ctx.strokeStyle = "rgba(190,180,162,.72)";
    for (let k = 0; k < r_n.length; k++) {
      const kind = r_a[k * 6];
      const from = at;
      at += r_n[k];
      if (kind > 8 || r_z[from] || r_z[at - 1]) continue;
      ctx.beginPath();
      for (let i = from; i < at; i++) {
        if (i === from) ctx.moveTo(xy[i * 2], xy[i * 2 + 1]);
        else ctx.lineTo(xy[i * 2], xy[i * 2 + 1]);
      }
      ctx.lineWidth = r_a[k * 6 + 2] / 8 + (kind <= 1 ? 5 : 3.4);
      ctx.stroke();
    }
  }
  if (b_n) {
    // Soft contact shadow where buildings meet the ground.
    const xy = decodeLines(arrays.b_xy, b_n, 0.1);
    for (const [width, shade] of [
      [15, 0.09],
      [8, 0.12],
      [3, 0.2],
    ]) {
      ctx.strokeStyle = `rgba(40,34,30,${shade})`;
      ctx.lineWidth = width;
      ctx.beginPath();
      let at = 0;
      for (let r = 0; r < b_n.length; r++) {
        for (let i = 0; i < b_n[r]; i++, at++) {
          if (i) ctx.lineTo(xy[at * 2], xy[at * 2 + 1]);
          else ctx.moveTo(xy[at * 2], xy[at * 2 + 1]);
        }
        ctx.closePath();
      }
      ctx.stroke();
    }
  }
  return canvas;
}
