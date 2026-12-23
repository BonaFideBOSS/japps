// Al Ras and Al Ghubaiba stand in the old town, so their entrances are houses
// of sand plaster: niches and carved panels in thick walls, a porch or a
// framed door at the front and a tower that catches the wind. Shapes were read
// off photographs; the origin is on the ground in the middle, doors to +x.

import * as THREE from "three";
import {
  type Finish,
  finned,
  lamp,
  Model,
  metal,
  paint,
  rect,
  weave,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";

const PLASTER = paint("#c4a47e", 0.5);
const PALE = paint("#d6bd99", 0.5);
const DEEP = paint("#a38561", 0.35);
const LATTICE = weave("#46382a", "#c4a47e", 0.35, 0.2);
const DARK = finned("#5c4e3c", "#232c31", 0.9, 1.5);
const DOORS = finned("#4a4d50", "#2a353b", 1.2, 2.9);
const TIMBER = paint("#5d4129");
const SIGN = lamp("#1d2c4c", 0.35);
const LETTERS = lamp("#f1f4f8", 1);
const LAMP = lamp("#ffdf9e", 1);
const STEEL = metal("#8f9699", 0.3);

type Head = "flat" | "round" | "point" | "cusp" | "bracket";

/** An opening: middle, sill, width, height, how it ends above, what fills it. */
interface Hole {
  x: number;
  y: number;
  w: number;
  h: number;
  head?: Head;
  fill?: Finish | null;
}

function outline<T extends THREE.Path>(path: T, { x, y, w, h, head }: Hole) {
  const [a, b] = [x - w / 2, x + w / 2];
  const top = y + h;
  path.moveTo(a, y);
  path.lineTo(b, y);
  if (head === "round") {
    path.lineTo(b, top - w / 2);
    path.absarc(x, top - w / 2, w / 2, 0, Math.PI, false);
  } else if (head === "point") {
    const s = top - w * 0.72;
    path.lineTo(b, s);
    path.quadraticCurveTo(b, s + w * 0.42, x, top);
    path.quadraticCurveTo(a, s + w * 0.42, a, s);
  } else if (head === "cusp") {
    // Three lobes under a small tip.
    const s = top - w * 0.62;
    const k = w / 2;
    path.lineTo(b, s);
    path.quadraticCurveTo(b, s + k * 0.62, x + k * 0.5, s + k * 0.62);
    path.quadraticCurveTo(x + k * 0.5, top - k * 0.12, x, top);
    path.quadraticCurveTo(
      x - k * 0.5,
      top - k * 0.12,
      x - k * 0.5,
      s + k * 0.62,
    );
    path.quadraticCurveTo(a, s + k * 0.62, a, s);
  } else if (head === "bracket") {
    // Carved consoles hold up a straight lintel.
    const k = Math.min(w * 0.2, 0.9);
    path.lineTo(b, top - k * 1.5);
    path.quadraticCurveTo(
      b - k * 0.1,
      top - k * 0.9,
      b - k * 0.55,
      top - k * 0.8,
    );
    path.quadraticCurveTo(b - k * 0.6, top - k * 0.3, b - k, top - k * 0.25);
    path.lineTo(b - k * 1.15, top);
    path.lineTo(a + k * 1.15, top);
    path.lineTo(a + k, top - k * 0.25);
    path.quadraticCurveTo(
      a + k * 0.6,
      top - k * 0.3,
      a + k * 0.55,
      top - k * 0.8,
    );
    path.quadraticCurveTo(a + k * 0.1, top - k * 0.9, a, top - k * 1.5);
  } else {
    path.lineTo(b, top);
    path.lineTo(a, top);
  }
  path.closePath();
  return path;
}

/** A shape with thickness, without the back that nobody sees. */
function carved(shape: THREE.Shape, depth: number, curveSegments: number) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments,
  });
  const p = g.getAttribute("position").array;
  const n = g.getAttribute("normal").array;
  const [at, normal]: number[][] = [[], []];
  for (let i = 0; i < p.length; i += 9) {
    if (n[i + 2] < -0.9) continue;
    at.push(...p.slice(i, i + 9));
    normal.push(...n.slice(i, i + 9));
  }
  return new THREE.BufferGeometry()
    .setAttribute("position", new THREE.Float32BufferAttribute(at, 3))
    .setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
}

/**
 * A wall of real thickness with niches cut into it. Its outer face lies in
 * the plane through (x, z) and looks along `turn`: 0 is +z, a quarter +x.
 */
function wall(
  m: Model,
  [x, z, turn]: [number, number, number],
  w: number,
  [y0, y1]: Point,
  holes: Hole[],
  finish = PLASTER,
  deep = 0.32,
) {
  m.at(x, 0, z, turn, () => {
    const shape = new THREE.Shape([
      new THREE.Vector2(-w / 2, y0),
      new THREE.Vector2(w / 2, y0),
      new THREE.Vector2(w / 2, y1),
      new THREE.Vector2(-w / 2, y1),
    ]);
    for (const hole of holes) shape.holes.push(outline(new THREE.Path(), hole));
    m.add(
      carved(shape, deep, holes.length > 9 ? 2 : 3).translate(0, 0, -deep),
      finish,
    );
    for (const { x: u, y, w: a, h, fill } of holes)
      if (fill)
        m.add(
          new THREE.PlaneGeometry(a + 0.05, h + 0.05).translate(
            u,
            y + h / 2,
            -deep + 0.03,
          ),
          fill,
        );
  });
}

/** Evenly spread holes across a wall. */
const row = (n: number, across: number, hole: Omit<Hole, "x">): Hole[] =>
  Array.from({ length: n }, (_, i) => ({
    ...hole,
    x: ((i + 0.5) / n - 0.5) * across,
  }));

/** Block with a different wall on each side and a stepped cornice. */
function house(
  m: Model,
  [x0, x1]: Point,
  w: number,
  high: number,
  sides: { front?: Hole[]; back?: Hole[]; flank?: Hole[]; other?: Hole[] },
  cornice = 0.22,
) {
  const [l, x] = [x1 - x0, (x0 + x1) / 2];
  const deep = 0.32;
  const inner = rect(l - deep * 2 + 0.02, w - deep * 2 + 0.02).map(
    ([u, v]): Point => [u + x, v],
  );
  m.solid(inner, -0.5, high - 0.1, DEEP, PALE);
  const tall: Point = [-0.5, high];
  const flank = sides.flank ?? [];
  wall(m, [x, w / 2, 0], l, tall, flank);
  wall(m, [x, -w / 2, Math.PI], l, tall, sides.other ?? flank);
  wall(m, [x1, 0, Math.PI / 2], w, tall, sides.front ?? []);
  wall(m, [x0, 0, -Math.PI / 2], w, tall, sides.back ?? []);
  if (!cornice) return;
  for (const [y, out, t] of [
    [high - 0.55, cornice * 0.45, 0.2],
    [high - 0.35, cornice, 0.4],
  ])
    for (const s of [1, -1]) {
      m.box([x, y, (s * (w + out)) / 2], [l + out * 2, t, out], PLASTER);
      m.box([s > 0 ? x1 + out / 2 : x0 - out / 2, y, 0], [out, t, w], PLASTER);
    }
}

/** Ends of the roof beams, sticking out of the wall. */
function beams(
  m: Model,
  x: number,
  z: number,
  y: number,
  across: number,
  n: number,
) {
  m.fine = true;
  for (let k = 0; k < n; k++)
    m.add(
      new THREE.CylinderGeometry(0.075, 0.085, 1.1, 6)
        .rotateX(Math.PI / 2)
        .translate(
          x + ((k + 0.5) / n - 0.5) * across,
          y,
          z + Math.sign(z) * 0.5,
        ),
      TIMBER,
    );
  m.fine = false;
}

/** Tower with tall slots that once led the wind into the rooms below. */
function windTower(m: Model, x: number, z: number, size: number, high: number) {
  const slots = size * 1.15;
  const open = high - slots - 0.7;
  m.at(x, 0, z, 0, () => {
    m.solid(rect(size, size), -0.5, open, PLASTER, PLASTER);
    m.box([0, open, 0], [size + 0.24, 0.22, size + 0.24], PALE);
    // Two walls cross inside and split the wind four ways.
    m.box([0, open, 0], [size * 1.16, slots, 0.14], DEEP, Math.PI / 4);
    m.box([0, open, 0], [0.14, slots, size * 1.16], DEEP, Math.PI / 4);
    const t = size / 2;
    for (const sx of [1, 0.36, -0.36, -1])
      for (const sz of [1, 0.36, -0.36, -1]) {
        const corner = Math.abs(sx * sz) === 1;
        if (!corner && Math.abs(sx) < 1 && Math.abs(sz) < 1) continue;
        const thick = corner ? size * 0.15 : size * 0.075;
        const p = t - thick / 2;
        const at = (s: number) => (Math.abs(s) === 1 ? s * p : s * t);
        m.box([at(sx), open, at(sz)], [thick, slots, thick], PLASTER);
      }
    m.solid(rect(size, size), high - 0.7, high - 0.25, PLASTER, PLASTER);
    m.solid(rect(size + 0.4, size + 0.4), high - 0.25, high, PALE, PALE);
    m.fine = true;
    for (const y of [open - 0.9, open + slots * 0.33, open + slots * 0.68])
      for (const k of [-0.3, 0, 0.3]) {
        m.box([k * size, y, 0], [0.1, 0.1, size + 1.7], TIMBER);
        m.box([0, y + 0.13, k * size], [size + 1.7, 0.1, 0.1], TIMBER);
      }
    m.fine = false;
  });
}

/** Dark blue board with a white line of letters for each script. */
function board(m: Model, x: number, y: number, w: number, h: number) {
  m.box([x, y, 0], [0.12, h, w], SIGN);
  m.fine = true;
  for (const [at, l] of [
    [0.24, 0.32],
    [-0.24, 0.26],
  ])
    for (const k of h > 1 ? [0.6, 0.28] : [0.32])
      m.box(
        [x + 0.07, y + h * k, at * w],
        [0.03, h * (h > 1 ? 0.17 : 0.36), l * w * (k > 0.5 ? 1 : 0.75)],
        LETTERS,
      );
  m.fine = false;
}

/** Lone house without doors; one of them bears the name of the station. */
function lodge(m: Model, l: number, w: number, sign: boolean) {
  const arches: Omit<Hole, "x"> = { y: 0.75, w: 1.05, h: 2.1, head: "round" };
  const upper: Omit<Hole, "x"> = { y: 3.35, w: 1.05, h: 0.95 };
  const face = (across: number, n: number) => [
    ...row(n, across - 1, arches),
    ...row(n, across - 1, upper),
  ];
  house(m, [-l / 2, l / 2], w, 5.3, {
    front: sign ? row(3, w - 1, { ...arches, h: 1.95 }) : face(w, 3),
    back: face(w, 3),
    flank: face(l, 4),
  });
  if (sign) board(m, l / 2 + 0.07, 3.05, w * 0.82, 1.65);
}

/** Al Ghubaiba: a tall front with a carved porch, lower rooms behind it. */
function porchHouse(m: Model, l: number, w: number) {
  const x1 = l / 2;
  const porch = 3.4;
  const [high, over] = [7.3, 4.35];
  const x = x1 - porch / 2;
  // Over the open porch.
  m.solid(
    rect(porch - 1.3, w - 0.6).map(([u, v]): Point => [u + x, v]),
    over - 0.05,
    high - 0.1,
    DEEP,
    PALE,
  );
  const lattice: Omit<Hole, "x"> = {
    y: 5.05,
    w: w * 0.25,
    h: 1.45,
    fill: LATTICE,
  };
  wall(
    m,
    [x1, 0, Math.PI / 2],
    w,
    [-0.5, high],
    [
      { x: 0, y: -0.4, w: w * 0.66, h: over + 0.4, head: "bracket" },
      { ...lattice, x: -w * 0.18 },
      { ...lattice, x: w * 0.18 },
    ],
    PLASTER,
    0.6,
  );
  for (const s of [1, -1])
    wall(
      m,
      [x, (s * w) / 2, s > 0 ? 0 : Math.PI],
      porch,
      [-0.5, high],
      [
        {
          x: s * 0.15,
          y: -0.4,
          w: porch * 0.62,
          h: over + 0.4,
          head: "bracket",
        },
      ],
      PLASTER,
      0.5,
    );
  for (const [y, out, t] of [
    [high - 0.55, 0.12, 0.2],
    [high - 0.35, 0.26, 0.4],
  ]) {
    m.box([x1 + out / 2, y, 0], [out, t, w + out * 2], PLASTER);
    for (const s of [1, -1])
      m.box([x, y, (s * (w + out)) / 2], [porch, t, out], PLASTER);
  }
  const back = x1 - porch;
  m.box([back + 0.12, 0, 0], [0.2, 2.9, w * 0.46], DOORS);
  m.box([back + 0.2, 2.95, 0], [0.12, 0.42, w * 0.44], SIGN);
  m.fine = true;
  m.box([back + 0.28, 3.06, 0.6], [0.03, 0.2, w * 0.14], LETTERS);
  for (const u of [-1.6, 0, 1.6])
    for (const v of [-0.8, 0.8])
      m.box([x + v, over - 0.1, u], [0.28, 0.05, 0.28], LAMP);
  m.fine = false;

  // The hall steps out and up behind the porch, with slim piers.
  const hall = Math.min(l * 0.42, 8.5);
  const h1 = 7.8;
  const mid = back - hall;
  house(m, [mid, back + 0.02], w + 0.5, h1, {
    flank: [
      ...row(4, hall - 1.2, { y: 0.7, w: 0.95, h: 2.5, fill: DARK }),
      ...row(4, hall - 1.2, { y: 4.3, w: 0.95, h: 1.3, fill: LATTICE }),
      ...row(4, hall - 1.2, { y: 6.1, w: 0.95, h: 0.55 }),
    ],
  });
  for (const s of [1, -1])
    m.box([back - 0.75, -0.5, s * (w / 2 + 0.4)], [1.1, 6.7, 0.5], PLASTER);
  const low = mid + l / 2;
  house(m, [-l / 2, mid], w, 5.5, {
    flank: [
      ...row(Math.max(Math.round(low / 1.7), 2), low - 0.6, {
        y: 0.7,
        w: 0.9,
        h: 2.4,
        fill: DARK,
      }),
      ...row(Math.max(Math.round(low / 1.7), 2), low - 0.6, {
        y: 3.8,
        w: 0.9,
        h: 0.9,
      }),
    ],
    back: row(3, w - 1, { y: 0.8, w: 1.1, h: 3, head: "round" }),
  });
  // Small battlements along the lower roof.
  m.fine = true;
  for (const s of [1, -1])
    for (let k = 0; k < Math.floor(low / 1.7); k++)
      m.box(
        [-l / 2 + 0.9 + k * 1.7, 5.5, s * (w / 2 - 0.2)],
        [0.75, 0.45, 0.35],
        PLASTER,
      );
  m.fine = false;
  const size = Math.min(w * 0.42, 3.1);
  windTower(m, -l / 2 + size * 0.8, 0, size, 10.6);
}

/** Al Ras: a framed door under a blind arch, the tower, and long low rooms. */
function longHouse(m: Model, l: number, w: number) {
  const long = l > 30;
  const x1 = l / 2;
  const front = 4.6;
  const high = 6.9;
  const back = x1 - front;
  // Front: a deep frame holds the door and a pale panel with the blind arch.
  const slim = w * 0.7;
  const wide = slim * 0.62;
  const inner = rect(front - 1.6, slim - 0.6).map(
    ([u, v]): Point => [u + back + front / 2 - 0.8, v],
  );
  m.solid(inner, -0.5, high - 0.1, DEEP, PALE);
  wall(
    m,
    [x1, 0, Math.PI / 2],
    slim,
    [-0.5, high],
    [
      { x: 0, y: -0.4, w: wide, h: 3.6 },
      { x: 0, y: 4.05, w: wide, h: 2.05, fill: PALE },
    ],
    PLASTER,
    0.55,
  );
  // Relief of two arches, one in the other.
  for (const [k, out, finish] of [
    [0.74, 0.1, PLASTER],
    [0.58, 0.14, PALE],
    [0.36, 0.2, PLASTER],
  ] as [number, number, Finish][]) {
    const shape = outline(new THREE.Shape(), {
      x: 0,
      y: 4.05,
      w: wide * k,
      h: 1.05 + 0.95 * k,
      head: "point",
    });
    m.add(
      carved(shape, out, 6)
        .rotateY(Math.PI / 2)
        .translate(x1 - 0.54, 0, 0),
      finish,
    );
  }
  for (const s of [1, -1])
    wall(
      m,
      [back + front / 2, (s * slim) / 2, s > 0 ? 0 : Math.PI],
      front,
      [-0.5, high],
      [],
    );
  m.box(
    [back + front / 2, high - 0.25, 0],
    [front, 0.25, slim - 0.05],
    PLASTER,
  );
  m.box([x1 - 1.35, 0, 0], [0.2, 2.75, wide], DOORS);
  m.box([x1 - 1.35, 2.75, 0], [0.4, 0.5, wide], SIGN);
  m.fine = true;
  for (const [at, k] of [
    [-0.16, 0.16],
    [0.16, 0.14],
  ])
    m.box([x1 - 1.13, 2.9, at * wide], [0.03, 0.2, k * wide], LETTERS);
  m.fine = false;
  m.box([x1 - 0.7, 3.25, 0], [1.4, 0.3, wide], DEEP);

  // Tall hall with cusped windows under a row of carved panels.
  const hall = long ? l * 0.25 : l - front;
  const a = back - hall;
  const n = Math.max(Math.round(hall / 2.3), 3);
  house(
    m,
    [a, back + 0.02],
    w * 0.94,
    6.4,
    {
      flank: [
        ...row(n, hall - 1, {
          y: 0.6,
          w: 1.35,
          h: 3.2,
          head: "cusp",
          fill: DARK,
        }),
        ...row(n, hall - 1, {
          y: 4.35,
          w: 1.35,
          h: 1.15,
          head: "cusp",
          fill: PALE,
        }),
      ],
      back: row(3, w * 0.8, { y: 0.6, w: 1.2, h: 3, head: "point" }),
    },
    0.12,
  );
  for (const s of [1, -1]) beams(m, a + hall / 2, s * w * 0.47, 6, hall, 9);
  const size = Math.min(w * 0.52, 4.3);
  // It rises from the side of the hall that looks away from the creek.
  windTower(
    m,
    back - (long ? 4.2 : size * 0.72),
    size / 2 - w * 0.47 - 0.05,
    size,
    long ? 13.4 : 11,
  );
  if (!long) return;

  // Low rooms, the gate with its tall portal, and more low rooms.
  const wing = l * 0.195;
  const gate = l * 0.15;
  const [b, c] = [a - wing, a - wing - gate];
  const rooms = (len: number) => {
    const k = Math.round(len / 2.1);
    return [
      ...row(k, len - 0.5, { y: 0.6, w: 0.95, h: 2.3, fill: DARK }),
      ...row(k, len - 0.5, { y: 3.45, w: 0.95, h: 0.9, head: "point" }),
    ];
  };
  house(m, [b, a + 0.02], w * 0.86, 4.9, { flank: rooms(wing) }, 0.12);
  house(m, [c, b], w * 1.62, 5.9, {
    flank: [
      { x: 0, y: -0.4, w: 3.3, h: 4.6, head: "round", fill: DARK },
      { x: -2.9, y: 0.8, w: 0.8, h: 3.4, head: "point" },
      { x: 2.9, y: 0.8, w: 0.8, h: 3.4, head: "point" },
    ],
    front: row(2, w * 1.5, { y: 0.8, w: 1, h: 3 }),
  });
  house(
    m,
    [-l / 2, c + 0.02],
    w * 0.86,
    4.6,
    {
      flank: rooms(c + l / 2),
      back: row(3, w * 0.8, { y: 0.8, w: 1.2, h: 2.6, head: "round" }),
    },
    0.12,
  );
}

export interface Heritage {
  /** The framed front and tower of Al Ras; long outlines have it anyway. */
  ras?: boolean;
  /** Name board on a lodge. */
  sign?: boolean;
}

/**
 * A house of the old town for an outline of l by w metres: a lodge without
 * doors below 14 m, the porch of Al Ghubaiba, or the long hall of Al Ras.
 */
export function heritageHall(
  l: number,
  w: number,
  { ras = l > 30, sign = false }: Heritage = {},
) {
  const m = new Model(800);
  if (l < 14) lodge(m, l, w, sign);
  else if (ras) longHouse(m, l, w);
  else porchHouse(m, l, w);
  // Steel posts before the doors.
  if (l >= 14) {
    m.fine = true;
    for (let k = -2; k <= 2; k++)
      m.add(
        new THREE.CylinderGeometry(0.13, 0.13, 1, 8).translate(
          l / 2 + 3,
          0.45,
          k * 1.7,
        ),
        STEEL,
      );
    m.fine = false;
  }
  return m;
}
