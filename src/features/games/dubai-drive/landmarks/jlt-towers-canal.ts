// Towers on both sides of First Al Khail Street behind Jumeirah Lakes Towers:
// Amesco, Orra The Embankment, Viewz by Danube, Marriott Residences and Upper
// House. Those still being built stand as photographed in September 2026.
import { every, facade, grow, louvres, Model, paint, rect } from "./coat";
import { crane } from "./jlt-corner-crane";
import { boxy, DEEP, Faces, facing, finish, side } from "./jlt-kit";
import {
  bareStoreys,
  CONCRETE,
  centred,
  RAIL,
  ROOF,
  rounded,
  slat,
} from "./jlt-towers-kit";
import type { Point } from "./kit";

/**
 * Amesco Tower, 208 m: a field of glass towards the street between a broad slab
 * at one end and a thin one at the corner, blank concrete round it. The side to
 * Cluster M only has a row of small holes (photographs of 24 December 2026).
 */
export function amescoTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, 310);
  const m = new Model(700);
  const raw = paint("#8b847d", 0.03);
  const shade = paint("#5f5a53");
  const storey = 3.95;
  const foot = 14;
  const glazed = storey * 35;
  const open = storey * 38;
  const lintel = 174;
  const top = 208;
  const [a, b] = [w / 2, d / 2];
  // Seen from the street, the broad slab stands at the left.
  const [left, right] = [9.4, 1.8];
  const mid = (left - right) / 2;
  const wide = w - left - right;
  const middle = (u: number, v: number) =>
    rect(u, v).map(([x, z]): Point => [x + mid, z]);
  const glass = facade("#8fa9ad", "#7fb0b8", {
    pane: 1.5,
    storey,
    band: 0.05,
    pier: 0.03,
    depth: 0.02,
  });
  const vents = louvres("#8a837a", 3, 0.9, 0.3);
  m.solid(rect(w + 3, d + 9), DEEP, foot, vents, raw);
  m.solid(rect(w + 3.6, d + 9.6), foot - 1.4, foot + 1, raw, ROOF);
  for (const [x0, x1] of [
    [-a, -a + left],
    [a - right, a],
  ])
    m.solid(
      rect(x1 - x0, d).map(([x, z]): Point => [x + (x0 + x1) / 2, z]),
      foot,
      top - 3,
      raw,
      ROOF,
    );
  m.solid(middle(wide, d - 1.6), foot, glazed, glass, ROOF);
  // Unfinished storeys, then a gap one looks through under the deep beam.
  bareStoreys(
    m,
    middle(wide, d - 2),
    [glazed, glazed + storey, glazed + storey * 2],
    storey,
    { apart: 5.8 },
  );
  m.solid(middle(wide, d - 1), lintel + 16, top - 5, raw, ROOF);
  m.plate({ y: lintel + 15.9, p: middle(wide, d - 1.1) }, shade);
  const f = new Faces();
  for (const s of [0, Math.PI])
    side(m, s, b, () => {
      const [x0, x1] = s ? [-a + right, a - left] : [-a + left, a - right];
      // Ribs under the beam and a broken line of upstands on top.
      for (const y of [lintel + 17, lintel + 21, lintel + 25])
        slat(f, [x0, x1], [y, y + 0.7], [-0.6, 0.35]);
      slat(f, [-a, a], [top - 3.4, top - 1.6], [-1.2, 0.25]);
      for (const x of every(-a + 3, a - 4, 6.4))
        slat(f, [x, x + 4.4], [top - 1.6, top], [-1, 0]);
      for (const x of every(x0 + 5, x1 - 4, 5.8))
        slat(f, [x - 0.4, x + 0.4], [lintel + 16, top - 4], [-0.6, 0.3]);
      f.into(m, raw, shade);
    });
  // Small holes one over the other beside the corner to the street, faint
  // stripes where the lifts of the form ended, a net over the lowest storeys.
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      const x = -s * (b - 1.7);
      const holes = new Faces();
      for (const y of every(foot + storey * 5, top - 12, storey))
        holes.quad(
          [x - 0.55, y, 0.05],
          [x + 0.55, y, 0.05],
          [x + 0.55, y + 1.5, 0.05],
          [x - 0.55, y + 1.5, 0.05],
        );
      holes.into(m, paint("#1c1a18"));
      for (const y of every(foot + storey, top - 6, storey * 2))
        holes.band(
          [
            [-b, 0.03],
            [b, 0.03],
          ],
          y,
          y + 0.14,
        );
      holes.into(m, paint("#7f7871"));
    });
  m.fine = true;
  for (const s of [1, -1]) m.box([mid + s * 9, open, 0], [5, 6.5, 7], raw);
  m.fine = false;
  return finish(m, turn);
}

/** Marriott Residences JLT: raw slabs over six parking floors (site). */
export function marriottResidences(...rings: Point[][]) {
  const [tower, base] = rings;
  const m = new Model(700);
  bareStoreys(m, base, every(-0.5, 17, 3.5), 3.5, {
    apart: 8,
    deep: 5,
    hem: 1.1,
  });
  bareStoreys(m, rounded(tower, 4), every(20.5, 154, 3.6), 3.6, { apart: 7 });
  const [[x, z]] = centred(tower);
  m.box([x, 158, z], [12, 5, 10], CONCRETE, 0.7);
  // Tables of the next floor in orange, and the crane beside the tower.
  m.solid(
    grow(rounded(tower, 4), 0.3),
    157.6,
    159,
    paint("#a8703a"),
    paint("#a8703a"),
  );
  crane(m, {
    at: [x - 21, 0, z - 17],
    high: 172,
    heading: 330,
    jib: 45,
    raise: 66,
    mast: paint("#8d3a34"),
    head: paint("#8d3a34"),
  });
  return finish(m, 0);
}

/**
 * Upper House, 146 m each: white floor bands, balconies strewn over dark
 * glass, a round striped car park. The top storeys are still scaffolded.
 */
export function upperHouse(...rings: Point[][]) {
  const [tower, base] = rings;
  const long = facing(tower, 130).w > facing(tower, 40).w ? 130 : 40;
  const { turn, w, d } = facing(tower, long);
  const m = new Model(800);
  const white = paint("#e4dfd6", 0.28);
  const under = paint("#8d877c");
  const sand = paint("#cbb48f", 0.2);
  const storey = 3.4;
  const foot = 21;
  const belt = foot + storey * 21;
  const clad = foot + storey * 32;
  const roof = foot + storey * 36.6;
  const [a, b] = [w / 2, d / 2];
  const bands = facade("#dfd9cf", "#26333c", {
    pane: 1.5,
    storey,
    band: 0.34,
    pier: 0.03,
    depth: 0.08,
  });
  // The car park follows the curved plot, its floors as white stripes.
  m.solid(grow(base, -1.4), DEEP, foot, paint("#4a4640"), ROOF);
  const f = new Faces();
  const loop = [...base, base[0]];
  for (const y of every(4.6, foot, 1.65)) f.band(loop, y - 0.95, y);
  f.into(m, white);
  m.plate({ y: foot - 0.1, p: base }, ROOF);
  m.fine = true;
  for (const y of every(6.25, foot, 3.3))
    m.plate({ y: y - 0.95, p: base }, under);
  m.fine = false;
  m.at(0, 0, 0, turn, () => {
    m.solid(
      rect(w, d),
      DEEP,
      foot,
      facade("#8d8679", "#2a2f31", {
        pane: 4,
        storey: 7,
        band: 0.06,
        pier: 0.12,
        depth: 1,
      }),
      ROOF,
    );
    m.solid(rect(w, d), foot, clad, bands, ROOF);
    bareStoreys(
      m,
      rect(w - 0.4, d - 0.4),
      every(clad, roof - 2, storey),
      storey,
      { apart: 6.5 },
    );
    m.solid(rect(w + 0.8, d + 0.8), belt, belt + 1.1, white, under);
    m.solid(
      rect(w + 0.8, d + 0.8),
      belt + storey * 1.5,
      belt + storey * 1.5 + 0.8,
      white,
      under,
    );
    const slabs = new Faces();
    const rails = new Faces();
    const floors = every(foot + storey, clad - 1, storey).filter(
      (y) => y < belt - 1 || y > belt + storey * 2,
    );
    const place = (wide: number, seed: number) => {
      const n = Math.floor(wide / 5.6);
      floors.forEach((y, row) => {
        for (let k = 0; k < n; k++) {
          // Pairs of floors share a rhythm that shifts along the front.
          const pick = (Math.floor(row / 2) * 3 + k * 5 + seed) % 7;
          if (pick > 3) continue;
          const x = -wide / 2 + 1.6 + k * 5.6 + (pick % 2) * 1.3;
          const p = boxy(x, Math.min(x + 4.1, wide / 2 - 0.3), 1.35, 0);
          slabs.slab(p, y - 0.12, y + 0.24);
          rails.band(p.slice(1, 3), y + 0.24, y + 1.1);
        }
      });
    };
    for (const [t, out, wide, seed] of [
      [0, b, w, 0],
      [Math.PI, b, w, 3],
      [Math.PI / 2, a, d, 1],
      [-Math.PI / 2, a, d, 5],
    ])
      side(m, t, out, () => {
        m.fine = true;
        place(wide, seed);
        slabs.into(m, sand, under);
        rails.into(m, RAIL);
        m.fine = false;
      });
    m.box([0, roof - 1, 0], [w * 0.4, 4.4, d * 0.5], CONCRETE);
  });
  return finish(m, 0);
}
