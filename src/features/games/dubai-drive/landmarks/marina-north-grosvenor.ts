// Grosvenor House, the twin towers at the northern mouth of Dubai Marina: dark
// glass between slabs of orange stone, a comb of balconies that climbs down in
// stairs towards the street, and a house with a stepped gable on the canal.
import * as THREE from "three";
import {
  type Finish,
  facade,
  lamp,
  leaf,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { glowSkin, lit } from "./glow";
import { boxy, Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  floors,
  from,
  looks,
  mast,
  middle,
  on,
  type Side,
  shop,
  sides,
  words,
} from "./marina-north-kit";
import { Solid } from "./solid";

const F = 3.75;
const FOOT = 13;
/** Balconies end here; the core goes on. */
const TOP = FOOT + F * 45;
const STONE = "#bd9168";
const tan = paint(STONE, 0.16);
const pale = paint("#c79d74", 0.18);
const roofs = paint("#a07e5e");
const { glass, deep } = looks(F);
const night = glass("#23262c", "#57493d", 1.5, 0.07);
/** The panel towards the canal mirrors the sky. */
const mirror = glass("#8d9197", "#6f665e", 1.6, 0.09);
const comb = deep(STONE, "#231f1e", 0.42, 6, 0.02);

/** Metres by which the comb reaches beyond the wall to the street. */
const stairs = (k: number) =>
  k < 4 ? 15 : k < 7 ? 12 : k < 10 ? 9 : k < 14 ? 6 : k < 24 ? 2.4 : 0;
/** And its breadth, seen from the street. */
const breadth = (k: number) =>
  k < 4 ? 17.5 : k < 7 ? 14.5 : k < 10 ? 12 : k < 14 ? 9 : k < 24 ? 6.5 : 4.8;
/** How far the heads of the combs draw back. */
const lower = (k: number) => (k > 43 ? 8 : k > 41 ? 5 : k > 38 ? 2.4 : 0);

function shaft(m: Model, lines: Solid, ring: Point[]) {
  const [ne, , sw] = from(ring, 41);
  const depth = from(ring, 131)[0].w;
  const h = ne.w / 2;
  const line = (s: Side, x0: number, x1: number, y: number, z: number) => {
    lines.place.makeRotationY(s.turn).setPosition(s.x, 0, s.z);
    lines.polygon([
      new THREE.Vector3(x0, y - 0.42, z),
      new THREE.Vector3(x1, y - 0.42, z),
      new THREE.Vector3(x1, y - 0.2, z),
      new THREE.Vector3(x0, y - 0.2, z),
    ]);
  };
  on(m, ne, () => {
    const f = new Faces();
    // The dark core, and the comb on its left with its stairs to the street.
    m.box([-1, FOOT, -depth / 2], [ne.w - 11, TOP - FOOT, depth - 1.6], night);
    const parts: [number, number, number, number][] = [];
    let k0 = 0;
    for (let k = 1; k <= 45; k++) {
      const same =
        k < 45 &&
        stairs(k) === stairs(k0) &&
        breadth(k) === breadth(k0) &&
        lower(k) === lower(k0);
      if (same) continue;
      parts.push([k0, k, stairs(k0), breadth(k0)]);
      k0 = k;
    }
    for (const [a, b, out, wide] of parts) {
      const [y0, y1] = [FOOT + a * F, FOOT + b * F];
      const back = lower(a);
      const front = -back;
      m.box(
        [-h + 2.4, y0, (front - depth - out) / 2],
        [4.8, y1 - y0, depth + out + front],
        comb,
      );
      if (out)
        m.box(
          [-h + wide / 2, y0, -depth - out / 2],
          [wide, y1 - y0, out],
          comb,
        );
      m.box(
        [-h + (out ? wide : 4.8) / 2, y1 - 0.4, (front - depth - out) / 2],
        [out ? wide : 4.8, 0.5, depth + out + front],
        roofs,
      );
    }
    m.fine = true;
    for (let k = 1; k < 45; k++) {
      const y = FOOT + k * F;
      const back = lower(k);
      const [z0, z1] = [-depth - stairs(k), -back];
      f.slab(
        [
          [-h + 4.8, z1 + 0.1],
          [-h - 0.7, z1 + 0.6],
          [-h - 0.7, z0 - 0.6],
          [-h + breadth(k), z0 - 0.6],
        ].reverse() as Point[],
        y - 0.42,
        y + 0.95,
        true,
      );
    }
    f.into(m, tan);
    m.fine = false;
    canalSide(m, f, h);
    // Rounded balconies on the other end, behind the house with the gable.
    const path: Point[] = [
      [h - 6.5, 0.1],
      [h - 2, 0.6],
      [h + 0.6, -1.4],
      [h + 1.1, -4],
      [h + 1.1, -depth + 1],
      [h, -depth + 0.4],
    ];
    m.box([h - 3.2, FOOT, -depth / 2], [6.4, F * 41, depth - 1], comb);
    m.fine = true;
    for (let k = 1; k < 41; k++)
      f.slab(path, FOOT + k * F - 0.42, FOOT + k * F + 0.95, true);
    f.into(m, tan);
    m.fine = false;
  });
  on(m, sw, () => streetSide(m, sw));
  for (const y of floors(FOOT, F, 45, 1)) {
    line(ne, -h + 11.4, h - 6.6, y, 0.12);
    line(ne, -h - 0.4, -h + 4.6, y, 0.75);
    line(sw, -h + 4, 0, y, 0.12);
  }
  gable(m, ne);
  crown(m, ring);
}

/** A round bay tied by stone rings beside a tall mirror with bands. */
function canalSide(m: Model, f: Faces, h: number) {
  const x = -h + 8;
  const bay = (r: number): Point[] =>
    Array.from({ length: 9 }, (_, i): Point => {
      const a = Math.PI * (1 - i / 8);
      return [x + Math.cos(a) * r, -0.8 + Math.sin(a) * r * 0.9];
    });
  const path = bay(3.1);
  const high = TOP - 11;
  m.sheet(
    8,
    1,
    (u, v) => {
      const [a, b] = path[Math.round(u * 8)];
      return [a, FOOT + v * (high - FOOT), b];
    },
    night,
    [9.4, high - FOOT],
  );
  for (const k of [1, 2, 3, 13, 14, 25, 26, 34, 35, 36, 37, 38, 39, 40, 41])
    f.slab(bay(3.5), FOOT + k * F - 0.7, FOOT + k * F + 0.5, true);
  panel(m, x + 3.2, h - 6.4, FOOT, TOP, 0, mirror);
  for (const [a, b] of [
    [0, 2],
    [17, 20],
    [22, 24],
    [32, 45],
  ])
    for (let k = a; k <= b; k++)
      block(
        f,
        [x + 3.6 + (k % 3 === 0 ? 3 : 0), h - 6.4],
        [FOOT + k * F - 0.45, FOOT + k * F + 0.75],
        [-0.2, 0.55],
      );
  f.into(m, tan);
}

/** Towards the street: dark glass with bands, then a tall blade of stone. */
function streetSide(m: Model, s: Side) {
  const h = s.w / 2;
  const f = new Faces();
  panel(m, -h + 3, h - 4, FOOT, TOP, 0.05, night);
  // Seen from here the comb stands on the right, so the blade is beside it.
  block(f, [h - 17, h - 9.4], [FOOT, TOP + 3], [-3, 1]);
  block(f, [h - 8.4, h - 4.4], [FOOT, TOP - 6], [-3, 1]);
  panel(m, h - 9.4, h - 8.4, FOOT, TOP - 6, 0.3, night);
  f.into(m, pale);
  for (let k = 0; k <= 45; k++) {
    const bare = (k > 13 && k < 19) || (k > 20 && k < 23) || (k > 3 && k < 10);
    if (bare) continue;
    block(
      f,
      [-h + 2.6 + (k > 41 ? 3 : 0), h - 17.4],
      [FOOT + k * F - 0.42, FOOT + k * F + 0.7],
      [-0.2, 0.7],
    );
  }
  f.into(m, tan);
}

/** House of stone against the north-western end, its gable cut in steps. */
function gable(m: Model, s: Side) {
  on(m, s, () => {
    const x = s.w / 2 - 7.6;
    const f = new Faces();
    for (const [a, b, k] of [
      [0, 5.4, 6.5],
      [5.4, 8.4, 5.9],
      [8.4, 10.8, 5.2],
      [10.8, 13, 4.5],
      [13, 14.6, 3.8],
    ]) {
      const y = FOOT + k * F;
      m.box(
        [x + (a + b) / 2, FOOT, -6.6],
        [b - a, y - FOOT, 15.4],
        a > 12 ? comb : pale,
      );
      m.box([x + (a + b) / 2, y, -6.6], [b - a + 0.1, 0.5, 15.8], tan);
    }
    m.fine = true;
    for (let k = 0; k < 6; k++)
      f.slab(
        [
          [x + 12 - k * 0.6, 1.1],
          [x + 15.4 - k * 0.6, 0.4],
          [x + 16.2 - k * 0.6, -2],
          [x + 16.2 - k * 0.6, -13],
        ],
        FOOT + k * F - 0.3,
        FOOT + k * F + 0.9,
        true,
      );
    f.into(m, tan);
    m.fine = false;
  });
}

/** Steps of stone, a core with the ring of the hotel's sign, and the mast. */
function crown(m: Model, ring: Point[]) {
  const [cx, cz] = middle(ring);
  const [ne] = from(ring, 41);
  const [w, d] = [ne.w, from(ring, 131)[0].w];
  m.at(cx, 0, cz, ne.turn, () => {
    m.box([-0.6, TOP, 0], [w - 13, 0.7, d - 2], tan);
    m.box([-1.6, TOP, 0], [13.5, 10.6, d - 8], pale);
    m.box([4.8, TOP, 0], [6, 5.4, d - 6], tan);
    m.box([-1.6, TOP + 10.6, 0], [14, 0.8, d - 7.4], tan);
    for (const s of [-1, 1])
      for (const x of [-3, -0.4])
        m.bar(
          Array.from({ length: 8 }, (_, i): Vec => {
            const a = 0.6 + (i / 7) * 4.9;
            const r = 1.5;
            return [
              x + Math.cos(a) * r,
              TOP + 7 + Math.sin(a) * r * 1.2,
              s * (d / 2 - 3.8),
            ];
          }),
          0.22,
          metal("#e4d6bf", 0.9),
          4,
        );
    // Rods lean together below the mast.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      m.bar(
        [
          [-1.6 + Math.cos(a) * 3.6, TOP + 11, Math.sin(a) * 3.6],
          [-1.6, TOP + 16.4, 0],
        ],
        0.11,
        metal("#9aa0a3"),
        4,
      );
    }
    m.box([-1.6, TOP + 11.3, 0], [7.8, 0.4, 7.8], lamp("#dfeeff", 0.5));
  });
  const [c, s] = [Math.cos(ne.turn), Math.sin(ne.turn)];
  mast(m, [cx - 1.6 * c, cz + 1.6 * s], TOP + 11, 209.8, 0.3);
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

const rows = facade(STONE, "#2b2624", {
  pane: 5.2,
  storey: 3.4,
  band: 0.42,
  pier: 0.12,
  depth: 1.3,
});
const black = glass("#1d1f23", "#3b3531", 2.1, 0.05);
const inside = shop("#3a332d", "#4d4a42");

/** The podium on the canal: a huge portal between terraces of restaurants. */
function portal(m: Model, s: Side) {
  const h = s.w / 2;
  const f = new Faces();
  for (const x of [-9.6, 9.6]) block(f, [x - 1.9, x + 1.9], [0, 16.4], [0, 5]);
  block(f, [-11.5, 11.5], [13, 16.6], [0, 5]);
  f.slab(boxy(-11.5, 11.5, 5), 16.4, 16.6, true);
  f.into(m, pale);
  panel(m, -7.7, 7.7, 0.1, 13, 1.2, black);
  for (const e of [-1, 1]) {
    const [a, b] = e < 0 ? [-h, -11.5] : [11.5, h];
    // Two storeys step back from the walk, plants and parasols on top.
    for (const [y, z, tall] of [
      [0, 4.2, 4.4],
      [4.4, 2.8, 4.2],
      [8.6, 1.2, 3.4],
    ]) {
      panel(m, a + 0.8, b - 0.8, y + 0.1, y + tall - 0.9, z - 2.2, inside);
      f.slab(boxy(a, b, z), y + tall - 0.9, y + tall + 0.15, true, y + tall);
      m.fine = true;
      panel(m, a, b, y + tall + 0.15, y + tall + 1.1, z - 0.1, rail);
      m.fine = false;
      for (const x of [a + 0.5, b - 0.5, (a + b) / 2])
        block(f, [x - 0.35, x + 0.35], [y, y + tall], [z - 1.2, z - 0.5]);
    }
    f.into(m, tan);
    m.fine = true;
    for (let x = a + 2; x < b - 1; x += 4.6)
      m.box([x, 12.2, 0.2], [3, 0.8, 0.7], leaf("#4f7a38"));
    m.fine = false;
    // Slats of dark steel over the terrace in the middle.
    for (let x = a + 1; x < b - 1; x += 0.7)
      block(f, [x, x + 0.12], [8, 8.15], [0.4, 3]);
    f.into(m, paint("#54362a", 0.2));
  }
}
const rail = metal("#8fa9a6", 0.04);

/** The lower hotel beside the bridge: five bays that step back floor by floor. */
function terraces(m: Model, s: Side) {
  const h = s.w / 2;
  const bays = Math.max(3, Math.round(s.w / 9));
  const step = s.w / bays;
  const f = new Faces();
  for (let k = 0; k < 5; k++) {
    const [y, z] = [k * 3.55, 7 - k * 1.45];
    panel(m, -h, h, y + 0.1, y + 3.55, z - 2.4, k ? black : inside);
    for (let i = 0; i <= bays; i++) {
      const x = -h + i * step;
      block(f, [x - 0.45, x + 0.45], [y, y + 3.55], [z - 4, z + 0.3]);
    }
    f.slab(boxy(-h, h, z), y + 3.1, y + 3.55, true);
    f.into(m, k % 2 ? tan : pale);
    m.fine = true;
    for (let i = 0; i < bays; i++) {
      const x = -h + (i + 0.5) * step;
      block(
        f,
        [x - step / 2 + 0.6, x + step / 2 - 0.6],
        [y + 3.6, y + 4.6],
        [z - 0.2, z - 0.12],
      );
      m.box([x + 1.4, y + 3.55, z - 0.7], [2.6, 0.7, 0.6], leaf("#3f6b34"));
    }
    f.into(m, metal("#2b2c2e"));
    m.fine = false;
  }
  for (let x = -h + 1; x < h; x += 1.2)
    block(f, [x, x + 0.14], [21, 21.2], [-5, 1]);
  for (let x = -h + 1; x < h; x += step)
    for (const z of [-4.6, 0.6])
      block(f, [x, x + 0.2], [17.7, 21], [z, z + 0.2]);
  f.into(m, metal("#33363a"));
}

export function grosvenorHouse(m: Model, objects: THREE.Object3D[]) {
  const lines = new Solid().finish(lit("#1fb2ff", "#9c7753"));
  for (const ring of [WEST, EAST]) shaft(m, lines, ring);
  for (const ring of [WEST_BASE, EAST_BASE]) {
    m.solid(ring, 0, 12.4, tan, roofs);
    for (const s of sides(ring)) {
      if (s.w < 9) continue;
      const canal = Math.abs(s.heading - 41) < 14 && s.w > 40;
      const h = s.w / 2;
      on(m, s, () => {
        if (canal && ring === EAST_BASE) portal(m, s);
        else if (canal) terraces(m, s);
        else {
          panel(m, -h + 1, h - 1, 0.1, 4, 0.06, inside);
          panel(m, -h + 1, h - 1, 4.8, 11, 0.06, rows);
          const f = new Faces();
          block(f, [-h, h], [11, 13], [0, 0.6]);
          f.into(m, pale);
        }
      });
    }
  }
  // A low link between both houses with square holes.
  const [a, b]: Point[] = [
    [428, -936.8],
    [455.8, -921.4],
  ];
  const link = [a, b, [446, -905], [420, -922]] as Point[];
  m.solid(link, 0, 9.4, tan, roofs);
  for (const s of sides(link))
    on(m, s, () => {
      if (s.w < 20) return;
      panel(m, -s.w / 2 + 2, s.w / 2 - 2, 4.8, 7.8, 0.06, black);
      for (let i = 0; i < 6; i++)
        panel(m, -7 + i * 2.6, -5.7 + i * 2.6, 2, 3.3, 0.06, holes);
    });
  objects.push(lines.build(glowSkin()));
  const [front] = from(EAST_BASE, 41);
  objects.push(words("GROSVENOR HOUSE", 12, "#f2e4cd", front, 0, 14.8, 5.2));
}
const holes: Finish = paint("#231f1d");
