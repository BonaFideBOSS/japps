// Orra The Embankment, 181 m, and the lower wing of Marriott Executive
// Apartments on the same base, on the far side of First Al Khail Street from
// Cluster M. Layout after photographs of 24 December 2026.
import {
  chrome,
  every,
  facade,
  grow,
  leaf,
  louvres,
  Model,
  metal,
  paint,
  rect,
  turned,
} from "./coat";
import { chance, Glazing, JOINT, joints, steps } from "./jlt-corner-kit";
import { DEEP, Faces, finish, name } from "./jlt-kit";
import { centred, pane, ROOF, slat } from "./jlt-towers-kit";
import type { Point } from "./kit";

const FOOT = 19;
const STOREY = 3.6;
/** Height of the k-th floor over the base. */
const level = (k: number) => FOOT + STOREY * k;
const PLANT = 21;
const FLOORS = 43;
const WING = 11;

const STONE = paint("#878077", 0.08);
const EDGE = paint("#6e675f", 0.05);
const UNDER = paint("#5c534a", 0.05);
const RAIL = metal("#8ba3ba", 0.06);
const GLASS = [chrome("#adcaee"), chrome("#a1c0e6"), chrome("#b8d3f3")];
const DARK = facade("#4c443c", "#2a3644", {
  pane: 2.1,
  storey: STOREY,
  band: 0.1,
  pier: 0.14,
  depth: 0.3,
});

const turnOf = (a: Point, b: Point) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
const far = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const along = (a: Point, b: Point, s: number): Point => {
  const l = far(a, b);
  return [a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l];
};

/** An arc round the corner b of the way from a to c, r metres before it. */
function round(a: Point, b: Point, c: Point, r: number, n = 4): Point[] {
  const [p, q] = [along(b, a, r), along(b, c, r)];
  return Array.from({ length: n + 1 }, (_, i): Point => {
    const t = i / n;
    const [u, v, w] = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
    return [u * p[0] + v * b[0] + w * q[0], u * p[1] + v * b[1] + w * q[1]];
  });
}

/** Works on the wall from a to b, listed left to right from outside. */
const front = (m: Model, a: Point, b: Point, build: () => void) =>
  m.at(a[0], 0, a[1], turnOf(a, b), build);

/** Balconies along a path on the given floors, with a dark edge and a rail. */
function decks(m: Model, path: Point[], floors: number[]) {
  const [slabs, rails] = [new Faces(), new Faces()];
  for (const y of floors) {
    slabs.band(path, y - 0.42, y + 0.14);
    rails.band(path, y + 0.14, y + 1.25);
  }
  slabs.into(m, EDGE);
  rails.into(m, RAIL);
}

/** Undersides of all floors with small lights, seen from the street. */
function soffits(m: Model, ring: Point[], floors: number[]) {
  m.fine = true;
  for (const y of floors) m.plate({ y: y - 0.42, p: ring }, UNDER);
  m.fine = false;
}

/** A strip of blue glass from floor to floor, its lights in pairs. */
function curtain(
  m: Model,
  [x0, x1]: Point,
  cols: number,
  floors: number[],
  z: number,
  lights = false,
) {
  const g = new Glazing();
  const ys = floors.flatMap((y) => [y, y + STOREY * 0.62]);
  g.field(
    steps(x0, x1, cols),
    ys,
    z,
    (i, j) => GLASS[Math.floor(chance(i, j, x0) * 3)],
    { lean: 0.014 },
  );
  g.into(m);
  if (!lights) return;
  m.fine = true;
  const f = new Faces();
  const w = (x1 - x0) / cols;
  floors.slice(0, -1).forEach((y, k) => {
    if (k % 3 === 2) return;
    for (const i of [2, 4]) {
      const [a, b] = [x0 + w * i + 0.14, x0 + w * (i + 1) - 0.14];
      f.rails(
        [
          [a, z + 0.03],
          [b, z + 0.03],
        ],
        [y + 0.7, y + 1.9],
        0.06,
      ).posts([a, b], y + 0.7, y + 1.96, z + 0.03, 0.06);
    }
  });
  f.into(m, JOINT);
  m.fine = false;
}

/** The tall tower between corners W, S, E and N. */
function tower(m: Model, [w, s, e, n]: Point[]) {
  const roof = level(FLOORS);
  const all = Array.from({ length: FLOORS }, (_, k) => k);
  const floors = all.filter((k) => k !== PLANT && k !== PLANT + 1).map(level);
  m.solid(grow([w, s, e, n], -1.9), FOOT, roof, DARK, ROOF);
  const wide = far(w, s);
  // Two bands of balconies leave the middle of both ends to the glass.
  const half = (a: Point, b: Point, c: Point, d: Point) => {
    decks(
      m,
      [
        along(b, a, 15.6),
        ...round(a, b, c, 3.6),
        ...round(b, c, d, 3.6),
        along(c, d, 15.6),
      ],
      [...floors, roof],
    );
  };
  half(e, n, w, s);
  half(w, s, e, n);
  soffits(m, [w, s, e, n], floors);
  for (const [a, b] of [
    [w, s],
    [e, n],
  ])
    front(m, a, b, () => {
      const [x0, x1] = [16.1, wide - 10.6];
      const f = new Faces();
      slat(f, [x0, x1], [FOOT, roof + 7], [-2.4, 0.42]);
      f.into(m, JOINT);
      curtain(
        m,
        [x0, x1],
        7,
        [...all, FLOORS, FLOORS + 1].map(level),
        0.5,
        true,
      );
      // Stone beside the glass and at the corners of the rooms.
      for (const x of [7.6, x1 + 7])
        slat(f, [x - 0.9, x + 0.9], [FOOT, roof], [-1.9, -0.75]);
      f.into(m, STONE);
      slat(
        f,
        [0.4, x0 - 0.4],
        [level(PLANT) + 0.1, level(PLANT + 2) - 0.5],
        [-1.9, -0.5],
      );
      slat(
        f,
        [x1 + 0.4, wide - 0.4],
        [level(PLANT) + 0.1, level(PLANT + 2) - 0.5],
        [-1.9, -0.5],
      );
      f.into(m, louvres("#7d7468", 3, 0.6, 0));
    });
  for (const [a, b] of [
    [n, w],
    [s, e],
  ])
    front(m, a, b, () => {
      const l = far(a, b);
      const f = new Faces();
      // Piers part the long balconies into three homes.
      for (const x of [l * 0.34, l * 0.66])
        slat(f, [x - 0.45, x + 0.45], [FOOT, roof], [-1.9, 0.05]);
      f.into(m, STONE);
      slat(
        f,
        [1.5, l - 1.5],
        [level(PLANT) + 0.1, level(PLANT + 2) - 0.5],
        [-1.9, -0.5],
      );
      f.into(m, louvres("#7d7468", 3, 0.6, 0));
      // Glass and stone posts round the terrace on the roof.
      pane(m, 2, l - 2, roof, roof + 3, -1.6, chrome("#8ea6c0"));
      for (const x of every(2, l - 2, (l - 4) / 6))
        slat(f, [x - 0.6, x + 0.6], [roof, roof + 3.8], [-2, -1.2]);
      f.into(m, STONE);
    });
}

/** The wing of the serviced apartments: W and S towards Cluster M. */
function wing(m: Model, [w, s, e, n]: Point[]) {
  const roof = level(WING);
  const floors = Array.from({ length: WING }, (_, k) => level(k));
  m.solid(grow([w, s, e, n], -1.9), FOOT, roof, DARK, ROOF);
  const wide = far(w, s);
  decks(m, [n, ...round(n, w, s, 3.6), along(w, s, 11.2)], floors);
  decks(m, [along(s, w, 13.2), ...round(w, s, e, 3.6), e], floors);
  soffits(m, [w, s, e, n], floors);
  front(m, w, s, () => {
    const f = new Faces();
    const [x0, x1] = [11.4, wide - 13.4];
    pane(m, x0 - 9, x1 + 11, FOOT, roof - 0.4, -1.85, JOINT);
    curtain(m, [x0 - 8, x1 + 10], 16, [...floors, roof], -1.75);
    slat(f, [x0 + 1.4, x1 - 1.4], [FOOT, roof], [-1.9, -0.5]);
    f.into(m, JOINT);
    curtain(m, [x0 + 2.7, x1 - 2.7], 3, [...floors, roof], -0.4);
    // Two stone piers with a band across every second floor.
    for (const x of [x0 + 2, x1 - 2])
      slat(f, [x - 0.75, x + 0.75], [FOOT, roof + 5], [-1.9, 0.1]);
    for (let k = 1; k < WING; k += 2)
      slat(f, [x0 + 2, x1 - 2], [level(k) - 0.35, level(k) + 0.35], [-0.5, 0]);
    f.into(m, STONE);
  });
  front(m, n, w, () => {
    const l = far(n, w);
    const f = new Faces();
    for (const x of [l * 0.45])
      slat(f, [x - 0.5, x + 0.5], [FOOT, roof], [-1.9, 0.05]);
    f.into(m, STONE);
  });
  // Open top storey: a stone beam, piers, a broad flat roof with plants on it.
  const ring = [w, s, e, n];
  m.solid(grow(ring, 0.25), roof - 0.5, roof + 0.7, STONE, STONE);
  m.solid(grow(ring, -4.5), roof, roof + 4, DARK, ROOF);
  m.solid(grow(ring, 0.7), roof + 4, roof + 5.4, STONE, ROOF);
  m.plate({ y: roof + 3.98, p: grow(ring, 0.65) }, UNDER);
  for (const [a, b] of [
    [w, s],
    [n, w],
    [s, e],
  ])
    front(m, a, b, () => {
      const f = new Faces();
      const l = far(a, b);
      for (const x of steps(0.9, l - 0.9, 4))
        slat(f, [x - 0.6, x + 0.6], [roof + 0.7, roof + 4], [-1.2, 0.1]);
      f.into(m, STONE);
      m.fine = true;
      for (const x of every(1.6, l - 1, 2.4)) {
        const h = 0.9 + chance(Math.round(x), 3) * 1.7;
        turned(
          m,
          [x, roof + 5.3, -1.4 - chance(Math.round(x), 8)],
          [
            [0.15, 0],
            [0.55 + h * 0.2, h * 0.45],
            [0.4, h * 0.85],
            [0, h],
          ],
          leaf(x % 3 < 1.5 ? "#51602f" : "#66743c"),
          6,
        );
      }
      m.fine = false;
    });
}

/** Parking floors in a stone frame over shops, with palms on the roof. */
function podium(m: Model, base: Point[]) {
  const stone = STONE;
  m.solid(
    base,
    DEEP,
    5.4,
    facade("#8d7e69", "#22303c", {
      pane: 6.4,
      storey: 5.4,
      band: 0.1,
      pier: 0.16,
      depth: 0.8,
    }),
    STONE,
  );
  m.solid(grow(base, -0.6), 5.4, FOOT, JOINT, ROOF);
  const f = new Faces();
  const g = new Glazing();
  const slats = louvres("#6a6053", 2.4, 0.35, 0);
  base.forEach((a, i) => {
    const b = base[(i + 1) % base.length];
    const l = far(a, b);
    if (l < 6) return;
    front(m, a, b, () => {
      // The end towards Cluster M is a plain wall of stone panels.
      if (i === 3) {
        slat(f, [0, l], [5.2, FOOT + 0.7], [-0.6, 0.15]);
        f.into(m, stone);
        joints(m, [0, l], [5.2, FOOT], 0.17, {
          wide: 2.4,
          high: 1.4,
          hex: "#746b5f",
        });
        return;
      }
      const n = Math.max(Math.round(l / 6.6), 1);
      const w = l / n;
      for (const [y0, y1] of [
        [5.2, 6.4],
        [9.4, 10.5],
        [13.6, 14.7],
        [17.9, FOOT + 0.7],
      ])
        slat(f, [0, l], [y0, y1], [-0.6, 0.15]);
      for (let k = 0; k <= n; k++) {
        const x = Math.min(Math.max(w * k, 0.7), l - 0.7);
        slat(f, [x - 0.7, x + 0.7], [5.2, FOOT], [-0.6, 0.15]);
      }
      for (let k = 0; k < n; k++) {
        const [p, q] = [w * k + 0.7, w * (k + 1) - 0.7];
        // Bays of glass take turns with slatted parking floors.
        if (chance(k, i, 4) > 0.62)
          g.field(
            steps(p, q, 3),
            [5.4, 9.6, 13.8, 18],
            -0.2,
            (c, r) => GLASS[(c + r) % 3],
          );
        else
          for (const [y0, y1] of [
            [6.4, 9],
            [10.5, 13],
          ])
            pane(m, p, q, y0, y1, -0.35, slats);
      }
      g.into(m);
      f.into(m, stone);
    });
  });
  m.fine = true;
  base.forEach((a, i) => {
    const b = base[(i + 1) % base.length];
    const l = far(a, b);
    for (const s of every(4, l - 3, 6.5)) {
      const [x, z] = along(a, b, s);
      const [cx, cz] = [x * 0.965, z * 0.965];
      m.bar(
        [
          [cx, FOOT, cz],
          [cx, FOOT + 3.4, cz],
        ],
        0.16,
        paint("#6b5a45"),
        5,
      );
      turned(
        m,
        [cx, FOOT + 3, cz],
        [
          [0.2, 0.3],
          [1.5, 0.2],
          [1.1, 0.9],
          [0, 1.3],
        ],
        leaf("#55692f"),
        7,
      );
    }
  });
  m.fine = false;
}

/** Both houses on their base. Rings: tower, wing with the tower, base. */
export function orraEmbankment(...rings: Point[][]) {
  const [[w, s, e, n], six, base] = rings;
  const [ws, , , , , ww] = six;
  const m = new Model(620);
  podium(m, base);
  tower(m, [w, s, e, n]);
  // The wing leans against the tower; its long front looks at Cluster M.
  wing(m, [ww, ws, along(s, ws, 1.5), along(w, ww, 1.5)]);
  const [mid] = centred([w, s, e, n]);
  m.solid(
    rect(12, 9, turnOf(w, s)).map(([x, z]): Point => [x + mid[0], z + mid[1]]),
    level(FLOORS),
    level(FLOORS) + 6,
    STONE,
    ROOF,
  );
  const [a, b] = [n, ww];
  const t = turnOf(a, b);
  const out: Point = [Math.sin(t) * 0.45, Math.cos(t) * 0.45];
  const q = along(base[3], base[0], 14);
  return finish(
    m,
    0,
    name(
      "MARRIOTT EXECUTIVE APARTMENTS",
      13,
      "#3a332b",
      [[[q[0] + out[0], 16.2, q[1] + out[1]], t]],
      { reach: 500 },
    ),
  );
}
