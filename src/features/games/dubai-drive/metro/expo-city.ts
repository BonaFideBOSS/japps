// Expo City Dubai: one great roof of golden slats, a wide V over the tracks,
// that opens in ten lenses. Below each lens the slats run down as a funnel to
// a square column. Long white boxes with the platforms lie under it, and halls
// of dark glass cross them from the plaza of the exhibition centre to the mall.
// Sizes come from two photographs, one from the air and one from the plaza,
// matched with the mapped viaducts.

import * as THREE from "three";
import {
  chrome,
  type Finish,
  facade,
  finned,
  lamp,
  leaf,
  louvres,
  Model,
  metal,
  paint,
  paved,
  rect,
  type Vec,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";
import type { MetroStation } from "./data";

const SLAT = paint("#947a50", 0.45);
const WEB = paint("#8f6d36", 0.6);
const GOLD = paint("#9d793b", 0.5);
const WHITE = paint("#cdcac3", 0.35);
const CREAM = paint("#d6cdbd", 0.35);
const PLAZA = paved("#a19d95", 0.9, 0.45, 0.3);
const FIN = paint("#bcb7ad", 0.4);
const LID = paint("#c6c3bc");
const DARK = paint("#15181b");
const STEEL = metal("#a9aeb0", 0.3);
const GRILLE = louvres("#8d9698", 1.6, 0.22);
const PANE = finned("#3f4a52", "#16222d", 3.2, 2.9);
const FRONT = finned("#323d46", "#17293a", 2.4, 3);
const DOORS = facade("#aab0b2", "#32424b", {
  pane: 1.5,
  storey: 3,
  band: 0.08,
  pier: 0.06,
  depth: 0.15,
});
const RAILING = metal("#8fa3a1");
const SHADE = metal("#a5a8a8");
const HEDGE = leaf("#4d6a35");
const TRUNK = paint("#8a7357");
const LETTERS = lamp("#c9d0d6", 0.6);
const MIRROR = chrome("#9aa7ae");

/** The middle of the building along the track. */
const MID = 4.6;
/** Level of the plazas and of the halls between them. */
const DECK = 6.5;
/** Top of the white boxes. */
const TOP = 21;

/** Middle of the first lens, metres from one to the next, and both ends. */
const FIRST = -84.5;
const BAY = 28.8;
const FROM = FIRST - 11.3;
const TO = FIRST + 4 * BAY + 11.3;
/** Metres between slats, and where on a wing the funnels meet the columns. */
const PITCH = 1.2;
const SEAT = 0.33;
const VALLEY = 26;
const LOW = 21.3;

/** The street rises along the track and towards the exhibition centre. */
const soil = (x: number, z: number) => 0.05 + 0.0118 * (x - 4) - 0.0125 * z;

const bays = (z: number) => (z - FIRST) / BAY;
/** Half of the width of the roof, which spreads towards the mall. */
const wide = (z: number) => 46.5 + 4.6 * bays(z);
const tip = (z: number) => 32 + 0.45 * bays(z);
/** Opening of a lens along a wing, from the valley to the tip. */
const swell = (t: number) => (t < 1 ? Math.sin(Math.PI * t) ** 0.9 : 0);
/** Height of the roof `out` metres from the valley. */
const over = (out: number, z: number) =>
  VALLEY + (tip(z) - VALLEY) * (out / wide(z));

/** Both edges of lens k, `out` metres from the valley, as height and z. */
const lens = (k: number, out: number): [Point, Point] => {
  const z = FIRST + k * BAY;
  const b = swell(out / wide(z));
  const y = over(out, z);
  return [
    [y - 0.2 * b, z - 3.7 * b],
    [y + 2 * b, z + 3.4 * b],
  ];
};
/** The keel of the funnel below it. */
const keel = (k: number, out: number) => {
  const z = FIRST + k * BAY;
  const t = out / wide(z);
  return t < SEAT
    ? VALLEY + ((LOW - VALLEY) * t) / SEAT
    : LOW + ((tip(z) - LOW) * (t - SEAT)) / (1 - SEAT);
};

/** Straight bars that keep their distance from the valley. */
class Slats {
  private position: number[] = [];
  private normal: number[] = [];
  private index: number[] = [];
  private quad(p: Vec[], n: Vec) {
    const v = this.position.length / 3;
    for (const q of p) {
      this.position.push(...q);
      this.normal.push(...n);
    }
    const [a, b, c] = p;
    const [e, f] = [0, 1].map((k) =>
      [0, 1, 2].map((i) => (k ? c[i] - a[i] : b[i] - a[i])),
    );
    const out =
      (e[1] * f[2] - e[2] * f[1]) * n[0] +
      (e[2] * f[0] - e[0] * f[2]) * n[1] +
      (e[0] * f[1] - e[1] * f[0]) * n[2];
    this.index.push(
      ...(out > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((i) => v + i),
    );
  }
  /** From one height and z to another; the top is cut at a slant. */
  add(x: number, a: Point, b: Point, w: number, h: number, caps = false) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.5) return;
    let [uy, uz] = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    if (uy < 0) [uy, uz] = [-uy, -uz];
    const s = Math.sign(x - MID);
    const ring: Point[] = [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
      [w / 2, h / 2 + s * 0.12],
      [-w / 2, h / 2 - s * 0.12],
    ];
    const at = ([p, q]: Point, [y, z]: Point): Vec => [
      x + p,
      y + uy * q,
      z + uz * q,
    ];
    const side: Vec[] = [
      [0, -uy, -uz],
      [1, 0, 0],
      [-s * 0.45, uy * 0.89, uz * 0.89],
      [-1, 0, 0],
    ];
    for (let i = 0; i < 4; i++) {
      const [p, q] = [ring[i], ring[(i + 1) % 4]];
      this.quad([at(p, a), at(q, a), at(q, b), at(p, b)], side[i]);
    }
    if (caps)
      for (const e of [a, b])
        this.quad(
          ring.map((p) => at(p, e)),
          [0, 0, e === a ? -Math.sign(b[1] - a[1]) : Math.sign(b[1] - a[1])],
        );
  }
  done() {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.position, 3),
    );
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.normal, 3));
    g.setIndex(this.index);
    return g;
  }
}

/** Flat faces with creases between them. */
function facets(m: Model, faces: Vec[][], finish: Finish) {
  const position = faces.flatMap((f) =>
    f.slice(2).flatMap((_, i) => [...f[0], ...f[i + 1], ...f[i + 2]]),
  );
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.computeVertexNormals();
  m.add(g, finish);
}

/** A box of w by h around a path. */
const tube = (m: Model, path: Vec[], w: number, h: number, finish: Finish) =>
  m.run(
    path,
    [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
      [w / 2, h / 2],
      [-w / 2, h / 2],
      [-w / 2, -h / 2],
    ],
    finish,
  );

function roof(m: Model) {
  const [flat, web] = [new Slats(), new Slats()];
  const last = Math.floor(wide(TO) / PITCH);
  for (const s of [1, -1])
    for (let i = 0; i < last; i++) {
      const out = (i + 0.5) * PITCH;
      const x = MID + s * out;
      // The sides are cut askew, so that the outer slats begin later.
      const edge = FIRST + ((out - 46.5) / 4.6) * BAY;
      for (let k = -1; k < 5; k++) {
        const a: Point = k < 0 ? [over(out, FROM), FROM] : lens(k, out)[1];
        const b: Point = k > 3 ? [over(out, TO), TO] : lens(k + 1, out)[0];
        if (edge > b[1]) continue;
        if (edge > a[1]) {
          a[0] += ((b[0] - a[0]) * (edge - a[1])) / (b[1] - a[1]);
          a[1] = edge;
        }
        flat.add(x, a, b, 0.4, 0.95, k < 0 || k > 3 || edge > FROM);
      }
      for (let k = 0; k < 5; k++) {
        const z = FIRST + k * BAY;
        if (out > wide(z)) continue;
        for (const e of lens(k, out))
          web.add(x, e, [keel(k, out), z], 0.3, 0.45);
      }
    }
  m.add(flat.done(), SLAT);
  m.add(web.done(), WEB);
  for (const s of [1, -1])
    for (let k = 0; k < 5; k++) {
      const z = FIRST + k * BAY;
      const w = wide(z);
      for (const e of [0, 1])
        tube(
          m,
          Array.from({ length: 15 }, (_, i): Vec => {
            const [y, v] = lens(k, (w * i) / 14)[e];
            return [MID + (s * w * i) / 14, y, v];
          }),
          0.55,
          1.15,
          GOLD,
        );
      tube(
        m,
        [0, SEAT, 1].map(
          (t): Vec => [MID + s * w * t, keel(k, w * t) - 0.2, z],
        ),
        0.85,
        1,
        GOLD,
      );
      // Ties across the lens, and one below the middle of every field.
      m.fine = true;
      for (let i = 1; i < 9; i++) {
        const [[y0, z0], [y1, z1]] = lens(k, (w * i) / 9);
        const x = MID + (s * w * i) / 9;
        m.bar(
          [
            [x, y0, z0],
            [x + s * 1.6, y1, z1],
          ],
          0.16,
          GOLD,
          5,
        );
      }
      m.fine = false;
    }
  m.fine = true;
  for (let k = -1; k < 5; k++) {
    const z =
      k < 0 ? (FROM + FIRST) / 2 : k > 3 ? TO - 5 : FIRST + (k + 0.5) * BAY;
    const w = wide(z);
    tube(
      m,
      [-1, 0, 1].map(
        (t): Vec => [MID + t * w, over(Math.abs(t) * w, z) - 0.35, z],
      ),
      0.35,
      0.5,
      GOLD,
    );
  }
  m.fine = false;
  for (const k of [0, 1, 4])
    for (const s of [1, -1]) {
      const z = FIRST + k * BAY;
      const x = MID + s * wide(z) * SEAT;
      const ring = (a: number) =>
        rect(a, a).map(([u, v]): Point => [u + x, v + z]);
      m.tower(
        [
          { y: soil(x, z) + 0.6, p: ring(2.1) },
          { y: LOW + 0.1, p: ring(2.6) },
        ],
        GOLD,
        GOLD,
      );
      m.solid(ring(2.14), -1.5, soil(x, z) + 0.6, DARK, DARK);
    }
}

/** White ribs crossing in front of glass, from x0 to x1 on a side at z. */
function lattice(
  m: Model,
  x0: number,
  x1: number,
  z: number,
  s: number,
  [low, high]: Point,
) {
  const n = Math.round((x1 - x0) / 3.3);
  const step = (x1 - x0) / n;
  const waist = low + (high - low) * 0.48;
  const faces: Vec[][] = [];
  const rib = (a: Point, b: Point, w: number) => {
    const [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const ridge: Vec = [x, y, z + s * 0.75];
    const [l, r]: Vec[] = [-1, 1].map((k) => [x + k * w, y, z]);
    const [p, q]: Vec[] = [
      [a[0], a[1], z + s * 0.25],
      [b[0], b[1], z + s * 0.25],
    ];
    faces.push(
      ...[
        [p, ridge, l],
        [l, ridge, q],
        [r, ridge, p],
        [q, ridge, r],
      ].map((f): Vec[] => (s > 0 ? f : [f[0], f[2], f[1]])),
    );
  };
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * step;
    for (const k of [-0.5, 0.5]) {
      if (x + k * step < x0 || x + k * step > x1) continue;
      rib([x, waist], [x + k * step, high], 0.42);
      rib([x + k * step * 0.86, low], [x, waist], 0.5);
    }
  }
  facets(m, faces, FIN);
}

/** One of the long boxes: white ends with a crease, glass between them. */
function box(m: Model, z0: number, z1: number, sides: number[], track: number) {
  const bottom = 4.4;
  const block = (a: number, b: number): Point[] => [
    [a, z0],
    [b, z0],
    [b, z1],
    [a, z1],
  ];
  const [a, b, c, d] = [-60, -42, 50, 68];
  m.solid(block(b, c), bottom, TOP - 0.4, PANE, LID);
  for (const [p, q] of [
    [a, b],
    [c, d],
  ])
    m.solid(block(p, q), bottom, TOP, WHITE, LID);
  // Dark walls with the stairs carry them over the street.
  const [f, g] = track < z0 ? [z0 + 3.2, z1 - 2] : [z0 + 2, z1 - 3.2];
  for (const [p, q] of [
    [a + 14, MID - 12],
    [MID + 12, d - 16],
  ])
    if (z1 < 0)
      m.solid(
        [
          [p, f],
          [q, f],
          [q, g],
          [p, g],
        ],
        -1,
        bottom,
        DARK,
        DARK,
      );
    else
      for (const x of [p, (p + q) / 2, q])
        m.box([x, -1, z1 - 2.2], [1.6, bottom + 1, 1.6], LID);
  for (const s of sides) {
    const z = s > 0 ? z1 : z0;
    m.box([(b + c) / 2, bottom, z], [c - b, 1.9, 0.5], WHITE);
    m.box([(b + c) / 2, TOP - 0.7, z], [c - b, 0.7, 0.9], WHITE);
    for (const [p, q] of [
      [b, MID - 12.5],
      [MID + 12.5, c],
    ])
      lattice(m, p + 0.4, q - 0.4, z + s * 0.1, s, [bottom + 0.6, TOP - 0.4]);
    // The crease: the wall comes forward to one point below the roof.
    for (const [end, inner] of [
      [d, c],
      [a, b],
    ]) {
      const e = z + s * 0.02;
      const peak: Vec = [end + (inner - end) * 0.62, TOP - 4.2, z + s * 1.1];
      const ring: Vec[] = [
        [end, TOP + 0.5, e],
        [inner, TOP + 0.5, e],
        [inner, bottom - 0.3, e],
        [end, bottom - 0.3, e],
      ];
      facets(
        m,
        ring.map((p, i) => {
          const q = ring[(i + 1) % 4];
          return s * (end - inner) > 0 ? [p, q, peak] : [q, p, peak];
        }),
        WHITE,
      );
    }
  }
  // Ends: a mouth beside the track under a slanting grille.
  for (const [end, s] of [
    [d, 1],
    [a, -1],
  ]) {
    const k = track < z0 ? 1 : -1;
    const edge = track < z0 ? z0 : z1;
    const x = end + s * 0.06;
    const at = (v: number, y: number): Vec => [x, y, edge + k * v];
    const turned = (f: Vec[]) => (s * k > 0 ? [...f].reverse() : f);
    facets(
      m,
      [turned([at(0.3, 10.2), at(5, 10.2), at(4.2, 15.6), at(0.3, 15.6)])],
      DARK,
    );
    facets(
      m,
      [turned([at(0.02, 15.6), at(4.2, 15.6), at(9, TOP), at(0.02, TOP)])],
      GRILLE,
    );
  }
  m.fine = true;
  for (const z of [z0 + 0.25, z1 - 0.25])
    m.box([(a + d) / 2, TOP - 0.4, z], [d - a, 0.95, 0.5], LID);
  for (const x of [a + 0.25, d - 0.25])
    m.box([x, TOP, (z0 + z1) / 2], [0.5, 0.55, z1 - z0], LID);
  for (const x of [a + 7, d - 7, d - 24])
    m.box([x, TOP, (z0 + z1) / 2], [6, 1.1, 4], STEEL);
  m.fine = false;
}

/**
 * The hall between a plaza and the boxes with its doors at z = `door`; `s` says
 * which way they look. Streets run below it between `road`.
 */
function hall(m: Model, door: number, back: number, s: number, road: Point) {
  const top = 16.2;
  const w = 12.3;
  const span = (a: number, b: number, half = w): Point[] => [
    [MID - half, Math.min(a, b)],
    [MID + half, Math.min(a, b)],
    [MID + half, Math.max(a, b)],
    [MID - half, Math.max(a, b)],
  ];
  const face = door - s * 3;
  m.solid(span(face, back), DECK - 0.9, top, PANE, LID);
  const cuts = [Math.min(face, back), ...road, Math.max(face, back)];
  for (const [a, b] of [cuts.slice(0, 2), cuts.slice(2)])
    if (b - a > 1) m.solid(span(a, b, w - 0.4), -1, DECK - 0.9, PANE, DARK);
  // Dark glass between two angular white wings.
  const p = (x: number, y: number, z: number): Vec => [
    MID + x,
    y,
    door - s * z,
  ];
  for (const k of [1, -1]) {
    const ring = (y: number, d: number): Vec[] => [
      p(k * 6.2, y, 4),
      p(k * 6.2, y, 0.6),
      p(k * (10.4 + d), y, -1.2 - d),
      p(k * (13.6 + d), y, 2.4),
      p(k * 13.6, y, 13),
    ];
    const [low, mid, high] = [
      ring(4.6, 0),
      ring(TOP - 8, 0.7),
      ring(top + 0.15, 0),
    ];
    const walls: Vec[][] = [];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [i, i + 1];
      walls.push(
        [low[a], low[b], mid[b]],
        [low[a], mid[b], mid[a]],
        [mid[a], mid[b], high[a]],
        [mid[b], high[b], high[a]],
      );
    }
    walls.push([...high].reverse(), low);
    facets(
      m,
      walls.map((f) => (k * s > 0 ? f : [...f].reverse())),
      WHITE,
    );
  }
  m.box([MID, DECK, door - s * 1.6], [12.4, top - DECK, 0.4], FRONT);
  m.box([MID, DECK, door - s * 1.2], [9, 2.9, 0.5], DOORS);
  m.box([MID, DECK + 2.9, door - s * 0.9], [9.6, 0.3, 1.2], DARK);
  m.box([MID, DECK + 3.3, door - s * 1.38], [5, 0.42, 0.05], LETTERS);
}

/** Stone block with a lift beside the way in; its joints form triangles. */
function pylon(m: Model, x: number, z: number, s: number, w = 4.6, d = 5.6) {
  const top = DECK + 9.4;
  m.solid(
    rect(w, d).map(([u, v]): Point => [u + x, v + z]),
    -1,
    top,
    CREAM,
    LID,
  );
  const front = z + (s * d) / 2;
  const door = x - Math.sign(x - MID) * 0.6;
  m.box([door, DECK, front], [1.5, 2.4, 0.12], DARK);
  m.box([door, DECK + 2.5, front + s * 0.4], [2.4, 0.16, 1], LID);
  m.fine = true;
  const joint = (a: Point, b: Point) =>
    m.bar(
      [
        [x + a[0], DECK + a[1], front + s * 0.01],
        [x + b[0], DECK + b[1], front + s * 0.01],
      ],
      0.035,
      STEEL,
      3,
    );
  const h = w / 2;
  for (const y of [2.9, 5.6]) {
    joint([-h, y], [h, y]);
    joint([-h, y], [0, y + 2.7]);
    joint([0, y + 2.7], [h, y]);
    joint([-h * 0.5, y], [h * 0.25, y + 1.35]);
    joint([h * 0.5, y], [-h * 0.25, y + 1.35]);
  }
  m.fine = false;
}

/** A date palm h metres tall. */
function palm(
  m: Model,
  x: number,
  y: number,
  z: number,
  h: number,
  turn: number,
) {
  m.bar(
    [
      [x, y, z],
      [x + 0.15, y + h, z + 0.1],
    ],
    0.26,
    TRUNK,
    6,
    0.2,
  );
  for (let i = 0; i < 18; i++) {
    const a = turn + i * 2.4;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const up = 1.9 - (i % 4) * 0.75;
    m.sheet(
      4,
      1,
      (u, v) => {
        const r = 0.2 + u * 3;
        const side = (v - 0.5) * 0.62 * Math.sin(Math.PI * (0.12 + 0.86 * u));
        return [
          x + 0.15 + c * r - s * side,
          y + h + up * u * 1.35 - 2.3 * u * u - Math.abs(v - 0.5) * 0.1,
          z + 0.1 + s * r + c * side,
        ];
      },
      HEDGE,
    );
  }
}

/** The deck towards the exhibition centre and the court below the roof. */
function plazas(m: Model) {
  const slab = (x0: number, x1: number, z0: number, z1: number, y: number) =>
    m.solid(
      [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      -1.5,
      y,
      CREAM,
      PLAZA,
    );
  slab(MID - 27, MID + 27, -134, -103, DECK);
  slab(MID - 12, MID + 12, -103, -88, DECK);
  // Courts at street level on both sides; the ground rises along the track.
  for (const [x0, x1] of [
    [-44, MID - 12],
    [MID + 12, 54],
  ])
    m.sheet(
      2,
      2,
      (u, v) => {
        const [x, z] = [x0 + (x1 - x0) * u, -55 - 36 * v];
        return [x, soil(x, z) + 0.14, z];
      },
      PLAZA,
      [x1 - x0, 36],
    );
  slab(MID - 12.3, MID + 12.3, 40, 47, DECK);
  slab(MID - 19, MID + 19, 47, 55.6, DECK);
  const rail = (a: Vec, b: Vec) => {
    const [dx, dz] = [b[0] - a[0], b[2] - a[2]];
    m.box(
      [(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2],
      [Math.hypot(dx, dz), 1.15, 0.07],
      RAILING,
      -Math.atan2(dz, dx),
    );
  };
  for (const s of [1, -1]) {
    const x = (v: number) => MID + s * v;
    // Planted steps lead down from the deck to the court.
    for (let i = 0; i < 4; i++) {
      const y = DECK - 1.5 - i * 1.4;
      const z = -103 + i * 3.4;
      slab(Math.min(x(12.4), x(27)), Math.max(x(12.4), x(27)), z, z + 3.4, y);
      m.fine = true;
      m.box([x(19.7), y, z + 2.3], [13.4, 0.75, 1.5], HEDGE);
      m.fine = false;
    }
    rail([x(12.6), DECK, -103], [x(27), DECK, -103]);
    rail([x(27), DECK, -103], [x(27), DECK, -134]);
    rail([x(12), DECK, -96.4], [x(12), DECK, -92]);
    rail([x(12.3), DECK, 47], [x(19), DECK, 47]);
    pylon(m, x(9.6), -99.4, -1);
    pylon(m, x(21.4), 51.6, 1, 4.6, 8);
    m.fine = true;
    // Palms and hedges in white planters along the glass, a folded shade
    // over bicycle stands, benches on the deck.
    const y = soil(x(28), -72) + 0.1;
    m.box([x(23.5), y - 0.4, -72], [4.6, 1.15, 30], LID);
    m.box([x(23.5), y + 0.6, -72], [3.9, 0.5, 29.3], HEDGE);
    for (let i = 0; i < 6; i++)
      palm(m, x(23.5), y, -84 + i * 4.8, 5.4 + ((i * 7) % 3) * 0.6, i);
    for (const k of [1, -1])
      m.box([x(32 + k * 1.75), y + 3.3, -72], [3.7, 0.1, 10], SHADE, 0, 0);
    for (const z of [-76, -72, -68])
      m.box([x(32), y, z], [0.22, 3.5, 0.22], STEEL);
    for (let i = 0; i < 7; i++)
      m.box([x(32), y, -75.4 + i], [1.1, 0.8, 0.06], STEEL);
    for (const z of [-126, -117]) m.box([x(20), DECK, z], [5, 0.5, 0.7], TRUNK);
    m.fine = false;
  }
}

export function expoCity(site: MetroStation) {
  const [x, z, , ground, turn] = site.at;
  const m = new Model(700);
  roof(m);
  // One track runs between the boxes, the other past the second one.
  box(m, -32, -18.8, [-1], -14);
  box(m, -9.2, 8.8, [1], -14);
  hall(m, -91, -31.6, -1, [-54, -40.9]);
  hall(m, 41, 8.4, 1, [16, 29.1]);
  // Glass on slanting fins covers the platforms.
  for (const s of [1, -1])
    m.sheet(
      1,
      1,
      (u, v) => [
        MID + (s > 0 ? u - 0.5 : 0.5 - u) * 92,
        TOP - 0.4 + v * 2.5,
        -14 + s * 4.8 * (1 - v),
      ],
      PANE,
      [92, 5.4],
    );
  m.fine = true;
  for (let i = 0; i < 30; i++)
    for (const s of [1, -1])
      m.box(
        [MID - 44 + i * 3, TOP - 0.3, -14 + s * 2.6],
        [0.12, 2.6, 5.4],
        MIRROR,
        s * 0.5,
      );
  m.fine = false;
  plazas(m);
  const group = m.build();
  for (const o of group.children) o.position.y = ground;
  group.position.set(x, 0, z);
  group.rotation.y = turn;
  return group;
}
