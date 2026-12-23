// What stands on the street: towers at the ends of footbridges, the golden
// hoods over the stairs of underground stations, their kiosks and air shafts.

import * as THREE from "three";
import {
  facade,
  finned,
  lamp,
  louvres,
  Model,
  metal,
  paint,
  panels,
  rect,
  turned,
  type Vec,
} from "../landmarks/coat";
import { HEAD } from "./bridge";
import type { Pod } from "./data";
import { goldHall } from "./gold-hall";
import { heritageHall } from "./heritage";
import {
  copperWedge,
  flatCanopy,
  hoodGate,
  panelBlock,
  stoneDoors,
} from "./hoods";

const GOLD = panels("#bd9566", 1.5, 0.9, 0, 0.55);
const FINS = finned("#d5d9da", "#1b242b", 2.4, 1.1);
const FACETS = finned("#c9cdce", "#1c262d", 1.9, 1.9);
const STEEL = metal("#c6cacb", 0.3);
const WOOD = paint("#6f5038", 0.5);
const SLATS = louvres("#b0b3b1", 3, 0.3);
const PATCHES = louvres("#b4b6b3", 2.6, 1.05, 0.42);
const LID = paint("#d2d2cd");
const DARK = paint("#17191a");
const PLASTER = paint("#cdb48c", 0.5);
const TIMBER = paint("#5a3d26");
const ENTRY = facade("#aab0b2", "#3f4e55", {
  pane: 1.6,
  storey: 3.4,
  band: 0.1,
  pier: 0.05,
  depth: 0.15,
});
const ROOF = metal("#e6e9e9", 0.3);
const STOP = finned("#c4cacc", "#33464e", 1.5, 2.75);
const SIGN = lamp("#1d3f8f", 0.7);
const LETTERS = lamp("#f3f5f8", 1);

/**
 * A golden hood that rises from the pavement towards its arched mouth at +x.
 * `tail` is its height at the low end as a share of the full one.
 */
function hood(
  l: number,
  w: number,
  h: number,
  skin = GOLD,
  tail = 0.06,
  flank = FINS,
) {
  const m = new Model(700);
  const body = (t: number) => Math.sin(Math.PI * (0.1 + 0.52 * t)) ** 0.8;
  const rise = (t: number) =>
    h * (tail + (1 - tail) * Math.sin((t * Math.PI) / 2) ** 0.85);
  const lean = (deg: number) => 1 - 0.16 * Math.cos((deg * Math.PI) / 180) ** 2;
  const point = (t: number, deg: number, grow = 0): Vec => {
    const a = (deg * Math.PI) / 180;
    return [
      -l / 2 + l * t * lean(deg),
      (rise(t) + grow) * Math.sin(a) - 0.15,
      ((w / 2) * body(t) + grow) * Math.cos(a),
    ];
  };
  // Gold on top and down one side; the other opens to glass near the mouth.
  const hem = (t: number) => 62 * Math.max(t - 0.25, 0) ** 0.8;
  const cover = (
    from: (t: number) => number,
    to: (t: number) => number,
    rows: number,
    finish: Parameters<Model["sheet"]>[3],
    grow = 0,
  ) =>
    m.sheet(
      16,
      rows,
      (u, v) => point(u, from(u) + (to(u) - from(u)) * v, grow),
      finish,
      [l, w * 1.2],
    );
  cover(hem, (t) => 180 - hem(t) * 0.35, 12, skin, 0.12);
  cover(
    () => 0,
    (t) => hem(t) + 1,
    3,
    flank,
  );
  cover(
    (t) => 179 - hem(t) * 0.35,
    () => 180,
    2,
    flank,
  );
  cover(
    () => 178,
    () => 2,
    8,
    WOOD,
    -0.25,
  );
  const rim = Array.from({ length: 15 }, (_, i) =>
    point(1, (i / 14) * 180, 0.05),
  );
  m.bar(rim, 0.24, STEEL, 6);
  // The glass front with doors stands back under the hood.
  const back = 1 - Math.min(3 / l, 0.18);
  m.sheet(
    12,
    2,
    (u, v) => {
      const [x, y, z] = point(back, 180 * u, -0.3);
      return [x, y * v, z];
    },
    flank,
    [w, h],
  );
  const [bx] = point(back, 90);
  const door = Math.min(w * 0.55, 7);
  m.box([bx + 0.1, 0, 0], [0.5, Math.min(2.7, h * 0.5), door], ENTRY);
  const top = Math.min(2.7, h * 0.5);
  m.box([bx + 0.3, top, 0], [0.5, 0.2, door + 0.5], STEEL);
  for (const s of [1, -1])
    m.box([bx + 0.3, 0, s * (door / 2 + 0.13)], [0.5, top, 0.24], STEEL);
  m.box([bx + 0.42, top + 0.2, 0], [0.24, 0.5, door * 0.6], SIGN);
  m.fine = true;
  m.box([bx + 0.56, top + 0.33, 0], [0.04, 0.24, door * 0.4], LETTERS);
  for (let k = 0; k < 5; k++)
    m.add(
      new THREE.CylinderGeometry(0.14, 0.14, 1, 8).translate(
        l / 2 + 2.2,
        0.45,
        (k - 2) * (door / 5) * 1.3,
      ),
      STEEL,
    );
  m.fine = false;
  return m;
}

/** The tower of lifts and escalators where a footbridge ends. */
function box(l: number, w: number, h: number) {
  const m = new Model(700);
  m.solid(rect(l, w), -0.6, h, PATCHES, LID);
  m.solid(rect(l + 0.9, w + 0.9), h, h + 0.35, LID, LID);
  for (const s of [1, -1]) {
    m.box([0, 0, s * (w / 2 + 0.05)], [Math.min(l * 0.45, 9), 3.1, 0.3], ENTRY);
    m.box(
      [0, 3.15, s * (w / 2 + 0.9)],
      [Math.min(l * 0.55, 11), 0.25, 2],
      STEEL,
    );
  }
  return m;
}

/** A long loaf over the escalators: full height at the bridge, lower at +x. */
function egg(l: number, w: number, h: number) {
  const m = new Model(700);
  const high = (t: number) => h * (1 - 0.42 * t ** 1.6) * Math.min(1, 0.86 + t);
  const wide = (t: number) => (w / 2) * (1 - 0.5 * Math.abs(2 * t - 1) ** 3.4);
  const at = (t: number, deg: number, grow = 0): Vec => {
    const a = (deg * Math.PI) / 180;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return [
      -l / 2 + l * t,
      (high(t) + grow) * Math.sign(s) * Math.abs(s) ** 0.72 - 0.2,
      (wide(t) + grow) * Math.sign(c) * Math.abs(c) ** 0.62,
    ];
  };
  const hem = (t: number) => 34 * t;
  m.sheet(16, 12, (u, v) => at(u, hem(u) + (180 - hem(u)) * v, 0.1), GOLD, [
    l,
    w * 2.2,
  ]);
  m.sheet(16, 3, (u, v) => at(u, (hem(u) + 1) * v), FINS, [l, 7]);
  for (const t of [0, 1]) {
    m.sheet(
      12,
      1,
      (u, v) => {
        const [x, y, z] = at(t, t ? 180 * u : 180 - 180 * u);
        return [x, y * v, z];
      },
      t ? FINS : SLATS,
      [w, h * 0.6],
    );
    m.bar(
      Array.from({ length: 13 }, (_, i) => at(t, (i / 12) * 180, 0.08)),
      0.2,
      STEEL,
      6,
    );
  }
  const door = w * 0.42;
  m.box([l / 2 + 0.05, 0, 0], [0.4, 2.7, door], ENTRY);
  m.box([l / 2 + 0.15, 2.7, 0], [0.6, 0.2, door + 0.5], STEEL);
  for (const s of [1, -1])
    m.box([l / 2 + 0.15, 0, s * (door / 2 + 0.13)], [0.6, 2.7, 0.24], STEEL);
  m.box([l / 2 + 0.3, 2.9, 0], [0.2, 0.5, door * 0.62], SIGN);
  return m;
}

/** Air shafts: drums and boxes of slats under a flat lid. */
function vent(l: number, w: number) {
  const m = new Model(500);
  const h = 2.2 + Math.min(l, 8) * 0.18;
  if (Math.abs(l - w) < 1.2) {
    turned(
      m,
      [0, -0.4, 0],
      [
        [l / 2, 0],
        [l / 2, h],
      ],
      SLATS,
      18,
    );
    turned(
      m,
      [0, -0.4, 0],
      [
        [l / 2 + 0.15, h],
        [l / 2 + 0.15, h + 0.2],
        [0, h + 0.3],
      ],
      LID,
      18,
    );
  } else {
    m.solid(rect(l, w), -0.4, h, SLATS, LID);
    m.solid(rect(l + 0.3, w + 0.3), h, h + 0.2, LID, LID);
  }
  return m;
}

/** Lift house with a glass canopy. */
function kiosk(l: number, w: number) {
  const m = new Model(500);
  m.solid(rect(l, w), -0.4, 4.4, SLATS, LID);
  m.box([l / 2 + 0.05, 0, 0], [0.3, 2.6, w * 0.6], ENTRY);
  m.box([l / 2 + 1.2, 2.9, 0], [2.8, 0.1, w + 0.8], FACETS, 0, 0);
  return m;
}

/** A niche with a pointed arch, on a wall whose outside is +z or -z. */
function niche(
  m: Model,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  finish = DARK,
) {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(w / 2, 0);
  shape.lineTo(w / 2, h - w * 0.6);
  shape.quadraticCurveTo(w / 2, h - w * 0.12, 0, h);
  shape.quadraticCurveTo(-w / 2, h - w * 0.12, -w / 2, h - w * 0.6);
  const side = Math.sign(z);
  m.add(
    new THREE.ShapeGeometry(shape, 5)
      .rotateY(side > 0 ? 0 : Math.PI)
      .translate(x, y, z + side * 0.04),
    finish,
  );
}

/** Tower that once caught the wind for the rooms below. */
function windTower(m: Model, x: number, z: number, size: number, top: number) {
  const open = top - size * 1.15;
  const t = size / 2;
  m.at(x, 0, z, 0, () => {
    m.solid(rect(size, size), -0.5, open, PLASTER, PLASTER);
    m.solid(rect(size * 0.5, size * 0.5), open, top, DARK, DARK);
    for (const sx of [1, 0, -1])
      for (const sz of [1, 0, -1]) {
        if (!sx && !sz) continue;
        const thick = sx && sz ? size * 0.17 : size * 0.1;
        const p = t - thick / 2;
        m.box([sx * p, open, sz * p], [thick, top - open, thick], PLASTER);
      }
    m.solid(rect(size, size), top, top + 0.5, PLASTER, PLASTER);
    m.solid(
      rect(size + 0.5, size + 0.5),
      top + 0.5,
      top + 0.85,
      PLASTER,
      PLASTER,
    );
    m.fine = true;
    for (const y of [open + 0.7, open + 1.9, open + 3.1])
      for (const k of [-0.36, -0.12, 0.12, 0.36]) {
        m.box([k * size, y, 0], [0.1, 0.1, size + 1.3], TIMBER);
        m.box([0, y + 0.15, k * size], [size + 1.3, 0.1, 0.1], TIMBER);
      }
    m.fine = false;
  });
}

/**
 * Near the old town the entrances borrow its plaster walls, pointed arches and
 * wind towers; the long hall of Al Ras was seen in a picture.
 */
function old(l: number, w: number) {
  const m = new Model(500);
  const block = (
    x: number,
    size: number,
    deep: number,
    high: number,
    arches: number,
  ) => {
    m.solid(
      rect(size, deep).map(([u, v]) => [u + x, v]),
      -0.5,
      high,
      PLASTER,
      PLASTER,
    );
    m.solid(
      rect(size + 0.24, deep + 0.24).map(([u, v]) => [u + x, v]),
      high - 0.35,
      high + 0.1,
      PLASTER,
      PLASTER,
    );
    for (let k = 0; k < arches; k++)
      for (const s of [1, -1])
        niche(
          m,
          x + ((k + 0.5) / arches - 0.5) * (size - 0.8),
          1,
          (s * deep) / 2,
          Math.min((size / arches) * 0.55, 1),
          high * 0.45,
        );
  };
  const door = (x: number, high: number, deep: number) => {
    m.box([x + 0.02, 0, 0], [0.3, 2.9, deep * 0.5], ENTRY);
    m.box([x + 0.15, 2.95, 0], [0.4, 0.3, deep * 0.62], TIMBER);
    m.box([x + 0.2, 3.35, 0], [0.12, 0.5, deep * 0.5], SIGN);
    m.solid(
      rect(0.3, deep * 0.62).map(([u, v]) => [u + x, v]),
      high - 1.4,
      high - 0.7,
      TIMBER,
      TIMBER,
    );
  };
  if (l < 14) {
    block(0, l, w, 5, 2);
    door(l / 2, 5, w);
    return m;
  }
  const porch = Math.min(l * 0.14, 7);
  block(l / 2 - porch / 2, porch, w * 0.8, 7, 1);
  door(l / 2, 7, w * 0.8);
  const hall = l * 0.3;
  block(l / 2 - porch - hall / 2, hall, w * 0.9, 6.3, Math.round(hall / 1.7));
  const low = l - porch - hall;
  block(-l / 2 + low / 2, low, w * 0.75, 4.7, Math.round(low / 2.2));
  if (l > 30) block(-l * 0.2, 8, w, 6.2, 1);
  const size = Math.min(w * 0.5, 5.2);
  windTower(m, l / 2 - porch - size / 2, 0, size, 9 + size);
  return m;
}

/** Glazed platform of the tram under a long white roof; the slab is mapped. */
function tramStop(l: number, w: number) {
  const m = new Model(600);
  const deck = 1;
  const [a, b] = [l - 3, w * 0.62];
  m.box([0, deck, 0], [a, 0.35, b + 0.1], STEEL);
  for (const s of [1, -1])
    m.box([0, deck + 0.35, (s * b) / 2], [a, 2.75, 0.08], STOP);
  for (const s of [1, -1])
    m.box([(s * a) / 2, deck + 0.35, 0], [0.08, 2.75, b], STOP);
  m.box([0, deck + 3.1, 0], [a + 0.3, 0.45, b + 0.3], SIGN);
  m.sheet(
    2,
    8,
    (u, v) => [
      (u - 0.5) * (l + 1),
      deck + 3.6 + 0.55 * Math.sin(v * Math.PI),
      (0.5 - v) * (w + 1.4),
    ],
    ROOF,
  );
  m.box([0, deck + 3.52, 0], [l + 1, 0.1, w + 1.4], LID);
  m.fine = true;
  m.box([0, deck + 3.2, b / 2 + 0.17], [a * 0.3, 0.24, 0.04], LETTERS);
  m.box([0, deck + 3.2, -b / 2 - 0.17], [a * 0.3, 0.24, 0.04], LETTERS);
  for (let x = -l / 2 + 1; x < l / 2; x += 2)
    for (const s of [1, -1])
      m.blade([x, deck, s * (w / 2 - 0.1)], 0.05, 1, 0, STEEL);
  m.fine = false;
  return m;
}

export function pod([kind, , x, z, ground, turn, l, w, floor]: Pod) {
  const up = floor - ground;
  const top = up + HEAD;
  const makers: Record<string, () => Model> = {
    shell: () => hood(l, w, 8.4),
    narrow: () => hood(l, w, Math.min(w * 0.72 + 1.2, 7)),
    glass: () => hood(l, w, 6, FACETS, 0.3, FACETS),
    egg: () => egg(l, w, Math.max(top + 1.6, 8)),
    box: () => box(l, w, Math.max(top + 0.9, 5)),
    old: () => old(l, w),
    tram: () => tramStop(l, w),
    kiosk: () => kiosk(l, w),
    gold: () => goldHall(l, w),
    hood: () => hoodGate(l, w),
    grand: () => hoodGate(l, w, { grand: true }),
    wedge: () => copperWedge(l, w),
    canopy: () => flatCanopy(l, w),
    canopyL: () => flatCanopy(l, w, -1),
    block: () => panelBlock(l, w),
    souk: () => stoneDoors(l, w),
    heritage: () => heritageHall(l, w),
    ras: () => heritageHall(l, w, { ras: true }),
    signed: () => heritageHall(l, w, { sign: true }),
  };
  const model = (makers[kind] ?? (() => vent(l, w)))();
  const group = model.build();
  group.position.set(x, ground, z);
  group.rotation.y = turn;
  return group;
}
