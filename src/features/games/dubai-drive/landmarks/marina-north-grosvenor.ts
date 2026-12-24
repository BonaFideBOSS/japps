// Grosvenor House, the twin towers at the northern mouth of Dubai Marina: dark
// glass between slabs of tan stone, a plain blade of stone up the middle, and
// wings that step out over the lowest floors.
import * as THREE from "three";
import { facade, grow, lamp, type Model, metal, paint } from "./coat";
import { glowSkin, lit } from "./glow";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  each,
  floors,
  from,
  ledge,
  looks,
  mast,
  middle,
  on,
  shop,
  sides,
  words,
} from "./marina-north-kit";
import { Solid } from "./solid";

const F = 3.9;
const FOOT = 13;
/** Balconies end here; the core goes on. */
const TOP = 181;
const tan = paint("#b9a184", 0.16);
const pale = paint("#c4ad90", 0.18);
const { glass, deep } = looks(F);
const night = glass("#1f2735", "#4b463f", 1.5, 0.07);
const open = deep("#bda588", "#1b2029", 0.36, 6, 0.03);

/** How far a wing reaches beyond the shaft on a floor. */
const reach = (y: number) => {
  const k = Math.floor((y - FOOT) / F);
  if (k < 7) return 11.5 - k * 0.55;
  if (k < 14) return 6.6 - (k - 7) * 0.75;
  return 0;
};
/** How far the upper floors draw back on either side. */
const inset = (y: number) => {
  const k = Math.floor((TOP - y) / F);
  return k < 2 ? 5.4 : k < 5 ? 3.6 : k < 9 ? 1.8 : 0;
};

function shaft(m: Model, lines: Solid, ring: Point[]) {
  const [cx, cz] = middle(ring);
  for (const [k, s] of [from(ring, 40)[0], from(ring, 220)[0]].entries()) {
    const h = s.w / 2;
    const depth = from(ring, 131)[0].w;
    lines.place.makeRotationY(s.turn).setPosition(s.x, 0, s.z);
    const line = (x0: number, x1: number, y: number, z: number) =>
      lines.polygon([
        new THREE.Vector3(x0, y - 0.42, z),
        new THREE.Vector3(x1, y - 0.42, z),
        new THREE.Vector3(x1, y - 0.2, z),
        new THREE.Vector3(x0, y - 0.2, z),
      ]);
    on(m, s, () => {
      // Dark glass from edge to edge, drawn back in steps near the top.
      let y0 = FOOT;
      for (const y1 of [TOP - F * 9, TOP - F * 5, TOP - F * 2, TOP]) {
        const q = inset(y0 + 0.1);
        panel(m, -h + q, h - q, y0, y1, -1.4, night);
        y0 = y1;
      }
      const f = new Faces();
      if (k === 0) {
        // Towards the canal a round bay of glass, tied by pairs of stone bands.
        const bay = (r: number): Point[] =>
          Array.from({ length: 9 }, (_, i): Point => {
            const a = Math.PI * (1 - i / 8);
            return [-4 + Math.cos(a) * r, -1.4 + Math.sin(a) * r * 0.95];
          });
        const path = bay(4.4);
        m.sheet(
          8,
          1,
          (u, v) => {
            const [x, z] = path[Math.round(u * 8)];
            return [x, FOOT + v * (TOP - 12 - FOOT), z];
          },
          night,
          [13.5, TOP - 12 - FOOT],
        );
        for (const y of [52, 58, 100, 106, 136, 140, 144, 148, TOP - 12])
          f.slab(bay(4.8), y, y + 1.1, true);
      } else {
        // Towards the harbour the blade of stone stands proud of everything.
        block(f, [-1.5, 5.5], [FOOT, TOP + 6], [-3, 2.6]);
      }
      f.into(m, k ? pale : tan);
      // The wing: boxes of balconies with a blind wall at their end.
      for (let i = 0; i < 14; i++) {
        const y = FOOT + i * F;
        const w = reach(y + 0.1);
        if (w < 0.8) continue;
        m.box([h + w / 2, y, -depth / 2 + 1], [w, F, depth - 6], open);
        if (k === 0 && i < 9)
          m.box([h + w * 0.55, y, -3.4], [w * 0.9, F, 3.6], pale);
      }
      const ys = floors(FOOT, F, Math.round((TOP - FOOT) / F), 1);
      for (const y of ys) {
        const q = inset(y);
        const right = q ? h - q : h + reach(y);
        const parts: Point[] =
          k === 0
            ? [
                [-h + q, -8.6],
                [0.6, right],
              ]
            : [
                [-h + q, -1.5],
                [5.5, right],
              ];
        for (const [a, b] of parts) {
          // Some floors are glass from side to side, as in the photographs.
          const blank = k === 1 && a < 0 && Math.floor(y / F) % 11 > 6;
          if (b - a < 1 || blank) continue;
          m.fine = true;
          f.slab(
            [
              [a, -1.5],
              [a, 0.7],
              [b, 0.7],
              [b, -1.5],
            ],
            y - 0.4,
            y + 1,
            true,
          );
          m.fine = false;
          line(a, b, y, 0.74);
        }
      }
      m.fine = true;
      f.into(m, tan);
      m.fine = false;
    });
    // The narrow sides are balconies over their whole width.
    const [q] = from(ring, k ? 311 : 131);
    on(m, q, () => {
      panel(m, -q.w / 2, q.w / 2, FOOT, TOP - F * 9, -0.1, open);
      panel(m, -q.w / 2 + 3, q.w / 2 - 3, TOP - F * 9, TOP, -3, open);
    });
    lines.place.makeRotationY(q.turn).setPosition(q.x, 0, q.z);
    for (const y of floors(FOOT, F, 33, 15)) line(-q.w / 2, q.w / 2, y, 0.05);
  }
  // Roofs of the steps, the stone core with its sloping cap, and the mast.
  const turn = from(ring, 40)[0].turn;
  const [w, d] = [from(ring, 40)[0].w, from(ring, 131)[0].w];
  m.at(cx, 0, cz, turn, () => {
    for (const [y, q] of [
      [TOP - F * 9, 0],
      [TOP - F * 5, 1.8],
      [TOP - F * 2, 3.6],
      [TOP, 5.4],
    ])
      m.box([0, y - 0.6, 0], [w - q * 2, 0.9, d - 2], tan);
    m.box([0, TOP, 0], [12, 14, d - 9], pale);
    m.box([0, TOP + 14, 0], [13, 1, d - 8], tan);
    m.box([0, TOP + 15, 0], [7, 4.4, 7], night);
    m.box([0, TOP + 19.4, 0], [8, 0.7, 8], lamp("#dfeeff", 0.6));
    // The round sign: two half rings that read as a letter.
    for (const s of [-1, 1])
      for (const x of [-1.6, 1.6])
        m.bar(
          Array.from({ length: 8 }, (_, i) => {
            const a = 0.6 + (i / 7) * 4.9;
            return [
              x + Math.cos(a) * 1.7,
              TOP + 9 + Math.sin(a) * 2.2,
              s * (d / 2 - 4.2),
            ];
          }),
          0.28,
          metal("#8d7a5f", 0.8),
          4,
        );
  });
  mast(m, [cx, cz], TOP + 20, 210.4, 0.4);
}

const WEST: Point[] = [
  [374.5, -928.6],
  [355.1, -906.2],
  [377.5, -887.1],
  [396.9, -909.5],
];
const EAST: Point[] = [
  [434, -852.1],
  [415, -830.8],
  [440.8, -808.1],
  [459.8, -829.3],
];
const WEST_BASE: Point[] = [
  [428, -936.8],
  [391, -969],
  [359.2, -932.7],
  [347.4, -915.9],
  [341.9, -862.3],
  [353.5, -852.2],
];
const EAST_BASE: Point[] = [
  [392.5, -826.8],
  [427.3, -796.6],
  [440.3, -797.2],
  [512.1, -875.8],
  [455.8, -921.4],
  [428.3, -890.1],
  [434.1, -885.1],
  [389.7, -834.6],
];

export function grosvenorHouse(m: Model, objects: THREE.Object3D[]) {
  const lines = new Solid().finish(lit("#1fb2ff", "#9c876c"));
  for (const ring of [WEST, EAST]) shaft(m, lines, ring);
  const rows = facade("#b9a184", "#33302c", {
    pane: 5.2,
    storey: 3.4,
    band: 0.42,
    pier: 0.12,
    depth: 1.3,
  });
  for (const ring of [WEST_BASE, EAST_BASE]) {
    m.solid(ring, 0, 11, tan, paint("#a39178"));
    ledge(m, ring, 10.2, 1.6, 0.6, pale);
    each(m, sides(ring), (s) => {
      if (s.w < 9) return;
      const h = s.w / 2;
      panel(m, -h + 1, h - 1, 0.1, 4, 0.06, shop("#4a4035", "#4d4a42"));
      panel(m, -h + 1, h - 1, 4.6, 10, 0.06, rows);
      // A tall entrance of dark glass in a frame of stone in the longer sides.
      if (s.w < 40) return;
      const f = new Faces();
      for (const x of [-7.4, 7.4]) block(f, [x - 1, x + 1], [0, 13], [0, 2.4]);
      block(f, [-8.4, 8.4], [11.4, 14.4], [0, 2.4]);
      f.into(m, pale);
      panel(m, -6.4, 6.4, 0.1, 11.4, 0.4, night);
    });
    m.solid(grow(ring, -14), 11, FOOT, tan, paint("#6d8652"));
  }
  objects.push(lines.build(glowSkin()));
  objects.push(
    words("GROSVENOR HOUSE", 13, "#efe3cf", from(EAST_BASE, 39)[0], 0, 13, 2.6),
  );
}
