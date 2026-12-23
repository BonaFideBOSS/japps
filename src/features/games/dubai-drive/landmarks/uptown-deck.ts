// On the deck of the podium: the canopy of the offices with its pool on the
// side of the villas, the wedges and the wide roof of the hotel opposite.
import * as THREE from "three";
import {
  facade,
  lamp,
  leaf,
  louvres,
  type Model,
  metal,
  oval,
  paint,
  panels,
  paved,
  stone,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import {
  at,
  curve,
  DECK,
  even,
  face,
  floor,
  HIGH,
  PALE,
  p3,
  SILVER,
  TURN,
} from "./uptown-kit";
import { signs } from "./uptown-signs";

const PANEL = panels("#aeb1b2", 1.5, 1.5);
const SOFFIT = panels("#77736d", 3, 1.5);
const STEEL = metal("#b7bbbd", 0.15);
const DARK = metal("#35393c");
const LOBBY = facade("#4a4e50", "#a59c86", {
  pane: 2.4,
  storey: 4.55,
  band: 0.04,
  pier: 0.05,
  depth: 0.15,
});
const WEDGE = facade("#40484d", "#7d9db3", {
  pane: 3.6,
  storey: 1.35,
  band: 0.07,
  pier: 0.03,
  depth: 0.05,
});
const DIM = facade("#2f3538", "#5c6c70", {
  pane: 3.6,
  storey: 4.55,
  band: 0.05,
  pier: 0.04,
  depth: 0.2,
});
const WARM = lamp("#ffdfae", 0.8);
const GREEN = [leaf("#4d6a35"), leaf("#587338"), leaf("#445f30")];
const TRUNK = paint("#8a7560");
const WATER = lamp("#44727b", 0.12);

/** A frangipani or olive in a pot, seen from the street as a round crown. */
export function shrub(m: Model, [x, y, z]: Vec, h: number, i = 0) {
  m.fine = true;
  m.bar(
    [
      [x, y, z],
      [x + 0.1, y + h * 0.62, z],
    ],
    0.09,
    TRUNK,
    4,
  );
  for (const [dx, dy, dz, r] of [
    [0, 0.74, 0, 0.36],
    [0.26, 0.64, 0.14, 0.24],
    [-0.24, 0.66, -0.16, 0.25],
  ])
    m.add(
      new THREE.IcosahedronGeometry(r * h, 1)
        .scale(1, 0.72, 1)
        .translate(x + dx * h, y + dy * h, z + dz * h),
      GREEN[i % 3],
    );
  m.fine = false;
}

const on = (list: Point[]) => list.map(([u, v]) => at(u, v));

/** Doors of the offices: four piers under a folded steel canopy. */
function offices(m: Model) {
  const back = 20.6;
  const front = 22.4;
  // The opening is cut into the leaning glass between two slanting beams.
  const low = 32.6;
  const quad = (u: number, a: number, b: number): Vec[] => [
    p3(u, -b, DECK),
    p3(u, b, DECK),
    p3(u, a, low),
    p3(u, -a, low),
  ];
  face(m, quad(front, 16.2, 19.4), DARK);
  face(m, quad(front + 0.06, 15.8, 18.8), LOBBY);
  for (const s of [-1, 1]) {
    m.bar(
      [p3(front + 0.5, s * 19.5, DECK), p3(front + 0.6, s * 15.4, 36)],
      0.42,
      PANEL,
      4,
    );
  }
  for (const v of [-14.2, -4.75, 4.75, 14.2])
    m.box(p3(front + 0.7, v, DECK), [2.6, low - DECK - 0.2, 2.5], PANEL, TURN);
  m.box(p3(front + 0.4, 0, low - 0.7), [2.4, 1.3, 33], PANEL, TURN);
  // Revolving doors between the two middle piers.
  m.fine = true;
  for (const v of [-1.7, 1.7])
    m.at(...p3(front + 0.9, v, DECK), TURN, () => {
      m.solid(oval(1.45, 1.45, 14), 0, 2.7, LOBBY, DARK);
    });
  // Bollards, low planters with flowers and trees in stone pots.
  for (let i = 0; i < 15; i++)
    m.add(
      new THREE.CylinderGeometry(0.16, 0.16, 1, 8).translate(
        ...p3(27.5, -14 + i * 2, DECK + 0.5),
      ),
      STEEL,
    );
  m.fine = false;
  const bed = stone("#a3917c");
  for (const s of [-1, 1]) {
    m.box(p3(27.6, s * 24.5, DECK), [2.2, 0.75, 15], bed, TURN);
    m.box(
      p3(27.6, s * 24.5, DECK + 0.7),
      [1.8, 0.35, 14.6],
      paint("#c9718d"),
      TURN,
    );
    for (let i = 0; i < 3; i++)
      shrub(m, p3(27.6, s * (19.5 + i * 5), DECK + 0.7), 3.4, i);
  }

  // Roof: flat behind its bright rim, with one plate folded up at either end.
  const peak = (s: number) => p3(back + 1.1, s * 14.7, 36.5);
  const tip = (s: number, y = 33.6) => p3(32, s * 13, y);
  const wing = (s: number, y = 32.9) => p3(front, s * 18.8, y);
  const roof = panels("#a7abad", 1.4, 14);
  const above = p3(20, 0, 20);
  const root = (s: number) => p3(back + 1.1, s * 14.4, 34.2);
  face(m, [tip(-1), tip(1), root(1), root(-1)], roof, above);
  // The underside: dark panels at the rim, glass slats further in.
  const inner = (s: number) => p3(29.6, s * 11.2, 32.4);
  const under = (s: number) => p3(front, s * 16.6, 32.2);
  const high = p3(25, 0, 60);
  face(m, [tip(-1, 33), tip(1, 33), inner(1), inner(-1)], SOFFIT, high);
  face(
    m,
    [inner(-1), inner(1), under(1), under(-1)],
    louvres("#565b5e", 3, 0.55, 0.25),
    high,
  );
  for (const s of [-1, 1]) {
    face(m, [peak(s), tip(s), wing(s)], roof, above);
    face(m, [peak(s), tip(s), root(s)], SOFFIT, p3(25, s * 30, 34));
    face(m, [tip(s, 33), wing(s, 32.5), under(s), inner(s)], SOFFIT, high);
    m.bar([tip(s), wing(s)], 0.16, STEEL, 4);
  }
  m.bar([tip(-1, 33.3), tip(1, 33.3)], 0.42, metal("#dfe2e3", 0.35), 4);
  for (const v of [-9.5, 0, 9.5])
    m.box(p3(25.4, v, 32), [3.6, 0.1, 5], WARM, TURN);
}

/** The mirror of water along the drive, with trees on round islands. */
function pool(m: Model) {
  const rim = curve(
    [
      [38, 25],
      [42.5, 28.5],
      [47.5, 27],
      [51.5, 18],
      [53, 2],
      [51.5, -13],
      [47.5, -22],
      [43, -23],
      [40.5, -17],
      [42.6, -6],
      [42.8, 8],
      [40, 17],
    ],
    true,
    3,
  );
  const line = on(rim);
  m.solid(line, DECK, DECK + 0.5, stone("#97928a"), stone("#97928a"));
  const small = on(
    rim.map(([u, v]): Point => [46.6 + (u - 46.6) * 0.92, 2 + (v - 2) * 0.96]),
  );
  floor(m, small, DECK + 0.56, WATER);
  for (let i = 0; i < 7; i++) {
    const [x, z] = at(48.6 - Math.abs(i - 3) * 0.7, 20 - i * 6.2);
    m.at(x, 0, z, 0, () => {
      m.solid(
        oval(1.9, 1.9, 12),
        DECK + 0.4,
        DECK + 1,
        stone("#a8a294"),
        paint("#3a3936"),
      );
    });
    shrub(m, [x, DECK + 1, z], 3.8, i);
  }
  // A clipped hedge hides the parapet behind the pool.
  const hedge = curve(
    [
      [57, 32],
      [61.5, 18],
      [62.5, 0],
      [61, -14],
    ],
    false,
    3,
  );
  const [a, b] = [on(hedge), on(hedge.map(([u, v]): Point => [u + 1.6, v]))];
  m.solid([...a, ...b.reverse()], DECK, DECK + 1.3, GREEN[2], GREEN[0]);
}

/**
 * The glass wedge that fills an open end and carries the hotel's roof. Towards
 * the villas both start low; the southern one bends up to its tip.
 */
function wedge(m: Model, end: number) {
  const at3 = (u: number, v: number, y: number) => p3(u, end * v, y);
  const [a, b, k, c] =
    end > 0
      ? [
          at3(11.6, 30.6, 45.4),
          at3(3.4, 38, 44.2),
          at3(-20, 37.8, 44.5),
          at3(-45.5, 37.6, 44.8),
        ]
      : [
          at3(11.6, 30.6, 42.6),
          at3(3.4, 40, 42),
          at3(-28, 42.4, 43.4),
          at3(-45.5, 44, 46.4),
        ];
  const wide = end > 0 ? 37.6 : 43.6;
  const near = end > 0 ? 38.8 : 40.6;
  const b0 = at3(6.6, near, DECK);
  const a0 = at3(15, 30.2, DECK);
  const c0 = at3(-43.4, wide - 0.8, HIGH);
  const mid = p3(-15, 0, 38);
  const low = at3(6.2, near, HIGH);
  const half = at3(-18, (near + wide) / 2, HIGH);
  // Rooms show through the glass below a stair that climbs to the plaza.
  const slope = at3(-44, wide - 0.2, 41.4);
  face(m, [b, k, c, slope, half, low, b0], WEDGE, mid);
  face(m, [slope, half, c0], DIM, mid);
  face(m, [a, b, b0, a0], WEDGE, mid);
  const d = at3(-42.5, 31, end > 0 ? 43.2 : 43.8);
  face(m, [c, d, at3(-41, 32, HIGH), c0], WEDGE, mid);
  // A dark band of slats runs under the roof edge.
  const s0 = (p: Vec, q: Vec, t: number, y: number): Vec => [
    p[0] + (q[0] - p[0]) * t,
    p[1] + (q[1] - p[1]) * t - y,
    p[2] + (q[2] - p[2]) * t,
  ];
  const out = (p: Vec): Vec => {
    const [x, z] = at(0, end * 0.12);
    return [p[0] + x, p[1], p[2] + z];
  };
  for (const [p, q, t0, t1] of [
    [b, k, 0.18, 1],
    [k, c, 0, 0.94],
  ] as [Vec, Vec, number, number][])
    face(
      m,
      [s0(p, q, t0, 1), s0(p, q, t1, 1), s0(p, q, t1, 2), s0(p, q, t0, 2)].map(
        out,
      ),
      DARK,
      mid,
    );
  for (const line of [
    [a, b, k, c],
    [c, c0],
  ])
    m.bar(line, 0.16, DARK, 4);
  // Roof of the wedge, back to the shaft.
  const roof = panels("#4a5257", 2, 2);
  const below = p3(-15, end * 34, 20);
  face(m, [a, b, k, at3(-19, 30, a[1] - 0.6)], roof, below);
  face(m, [k, c, d, at3(-19, 30, a[1] - 0.6)], roof, below);
  return { c, d };
}

/** The hotel's roof spans the drive between the two wedges. */
function hotel(m: Model) {
  const [n, s] = [wedge(m, 1), wedge(m, -1)];
  const rim: Vec[] = [
    n.c,
    p3(-42, 22, 42.6),
    p3(-41, 9, 41.5),
    p3(-41, -10, 41.5),
    p3(-43, -27, 43),
    s.c,
  ];
  const back = [30, 20, 8, -8, -20, -30].map((v) => p3(-20.5, v, 44.6));
  const top = panels("#5a6266", 1.5, 1.5, 0.05, 0.2);
  const slats = louvres("#6b655c", 6, 0.8, 0.2);
  for (let i = 0; i < 5; i++) {
    const down = (p: Vec, d: number): Vec => [p[0], p[1] - d, p[2]];
    face(m, [rim[i], rim[i + 1], back[i + 1], back[i]], top, p3(-30, 0, 20));
    const [e, f, g, h] = [rim[i], rim[i + 1], back[i + 1], back[i]].map((p) =>
      down(p, 1.7),
    );
    face(m, [e, f, g, h], slats, p3(-30, 0, 90));
    face(m, [rim[i], rim[i + 1], f, e], DARK, p3(-20, 0, 43));
    // Strips of light in the ceiling follow the rim.
    const mix = (p: Vec, q: Vec, t: number): Vec => [
      p[0] + (q[0] - p[0]) * t,
      p[1] + (q[1] - p[1]) * t - 0.12,
      p[2] + (q[2] - p[2]) * t,
    ];
    for (const t of [0.12, 0.45, 0.78])
      m.bar([mix(e, h, t), mix(f, g, t)], 0.1, WARM, 3);
  }
  // Lobby behind the drive.
  face(
    m,
    [
      p3(-22.6, -30, HIGH),
      p3(-22.6, 30, HIGH),
      p3(-22.6, 30, 42.4),
      p3(-22.6, -30, 42.4),
    ],
    LOBBY,
    [0, 35, 0],
  );
  for (const v of [-22, -11, 0, 11, 22])
    m.box(p3(-23.4, v, HIGH), [1.2, 15.2, 1.2], DARK, TURN);
  // A pale screen wall stands before the middle of it.
  m.box(p3(-26, 0, HIGH), [0.5, 7.2, 36], paint("#cbbf9f", 0.6), TURN);
  m.box(p3(-24.2, 0, HIGH + 7.2), [3.4, 0.5, 18], STEEL, TURN);
  const list = signs();
  list.write(m, "SO/", p3(-44.6, -38.6, 38.2), TURN - Math.PI / 2, 4.2);
  // The drive bends past a lit kerb and a row of trees in long beds.
  const kerb = curve(
    [
      [-34, 40],
      [-44, 28],
      [-47, 10],
      [-47, -10],
      [-44, -28],
      [-36, -40],
    ],
    false,
    4,
  );
  for (const [p, q] of [[kerb, 1.4] as const]) {
    const far = p.map(([u, v]): Point => [u - q, v]);
    m.solid(
      [...on(p), ...on(far).reverse()],
      HIGH,
      HIGH + 0.45,
      PALE,
      GREEN[1],
    );
    m.bar(
      on(p).map(([x, z]): Vec => [x, HIGH + 0.3, z]),
      0.1,
      WARM,
      3,
    );
  }
  for (let i = 0; i < 9; i++)
    shrub(m, p3(-47 + Math.abs(i - 4) * 0.8, 30 - i * 7.5, HIGH + 0.4), 4.2, i);
  const drive = curve(
    [
      [-60, 52],
      [-55, 30],
      [-54, 0],
      [-55, -26],
      [-60, -46],
    ],
    false,
    4,
  );
  floor(
    m,
    [
      ...on(drive),
      ...on(drive.map(([u, v]): Point => [u + 8, v * 0.94])).reverse(),
    ],
    HIGH + 0.04,
    paved("#6f6b66", 0.4, 0.2),
  );
}

/** Deck between the ramps: an oval of glass over the halls below. */
function skylight(m: Model) {
  const [x, z] = at(-14, 45.5);
  m.at(x, 0, z, TURN, () => {
    m.solid(oval(13, 4.6, 28), HIGH, HIGH + 0.7, PALE, SILVER);
    m.plate(
      { y: HIGH + 0.76, p: oval(12.4, 4.1, 28) },
      facade("#5d6a68", "#9fc0b4", {
        pane: 1.6,
        storey: 1.6,
        band: 0.06,
        pier: 0.06,
        depth: 0.02,
      }),
    );
  });
}

export function uptownDeck(m: Model) {
  offices(m);
  pool(m);
  hotel(m);
  skylight(m);
  // Trees in pots along the edge towards the villas.
  const edge = even(
    curve(
      [
        [40, -44],
        [55, -38],
        [62, -28],
      ],
      false,
      3,
    ),
    6,
  );
  edge.forEach(([u, v], i) => {
    shrub(m, p3(u, v, DECK), 3.6, i);
  });
}
