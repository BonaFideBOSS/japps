// The two landings of the abras: Bur Dubai below the round watchtower and Deira
// Old Souq across the water. Quay, rails of lattice, floating decks on black
// piles, steel gangways, timber roofs and the blue signs. No boats. After street
// frames of December 2026; the edge of the water is the map's.
import * as THREE from "three";
import {
  type Finish,
  fabric,
  lamp,
  Model,
  metal,
  paint,
  turned,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { boards, dress, flags } from "./marina-walk-skin";
import { FLOOR, parasol, Quarter } from "./old-fahidi";
import { lay } from "./old-ground";
import { against, bench, item, slab, WOOD } from "./old-kit";
import { plaster } from "./old-skin";

const TIMBER = paint("#74452c", 0.5);
const NET = weave("#95592f", "#3b2114", 0.16, 0.35);
const DARK_NET = weave("#6e4350", "#20121a", 0.16, 0.3);
const CREAM = paint("#e2d3a8", 0.4);
const STEEL = metal("#c3c7c9", 0.35);
const WHITE = paint("#e9e8e2", 0.4);
const BLACK = paint("#1d2226", 0.1);
const RUBBER = paint("#2a2f33", 0.1);
const BLUE = paint("#1b46b8", 0.5);
const RING = paint("#d83a22", 0.4);
const ROUGH = plaster("#cdb083", { rough: 0.8 });
const PLANKS = flags("#a29a8f", "#7d766c", 1.2, 0.22, 0.35);

/** Rail of brown lattice between cream posts, `long` metres along x. */
function rail(m: Model, long: number) {
  const n = Math.max(Math.round(long / 2.9), 1);
  slab(m, 0, long, FLOOR + 0.16, FLOOR + 1.02, 0, NET);
  m.box([long / 2, FLOOR + 1, 0], [long, 0.1, 0.16], TIMBER);
  m.box([long / 2, FLOOR + 0.06, 0], [long, 0.1, 0.1], TIMBER);
  for (let i = 0; i <= n; i++)
    m.box([(long * i) / n, 0, 0], [0.16, 1.3 + FLOOR - 0.12, 0.16], CREAM);
}

/** Mast of brown lattice with two arms at different heights. */
function mast(m: Model, [x, z]: Point, turn: number, h = 6.2) {
  m.at(x, 0, z, turn, () => {
    m.box([0, 0, 0], [0.55, FLOOR + 0.9, 0.55], TIMBER);
    m.box([0, FLOOR + 0.9, 0], [0.24, h, 0.24], TIMBER);
    m.box([0.75, h + 0.1, 0], [1.8, 0.26, 0.26], TIMBER);
    m.box([0, h - 0.65, 0.75], [0.26, 0.26, 1.8], TIMBER);
    m.fine = true;
    for (const s of [-1, 1]) slab(m, -0.09, 0.09, 1.3, h - 0.8, s * 0.15, NET);
    m.box([1.5, h + 0.04, 0], [0.3, 0.07, 0.2], LIGHT);
    m.box([0, h - 0.71, 1.5], [0.2, 0.07, 0.3], LIGHT);
    m.fine = false;
  });
}
const LIGHT = lamp("#fff0cf", 1);

interface Station {
  q: Quarter;
  water: Model;
  /** Height of the water: the map lets it lie on the ground, up to the quay. */
  sea: number;
}

/** Tall blue sign of the abra. */
function totem({ q }: Station, x: number, z: number, turn: number) {
  const { m, signs } = q;
  const [a, b] = q.p(x, z);
  m.at(a, 0, b, turn, () => {
    m.box([0, FLOOR, 0], [0.86, 3.9, 0.2], BLUE);
    for (const s of [-1, 1]) {
      slab(m, -0.41, 0.41, 3.2, 4.02, s * 0.13, paint("#3fb0a8", 0.5));
      slab(m, -0.26, 0.26, 1, 1.75, s * 0.13, WHITE);
      // A little boat under its roof, over two waves.
      slab(m, -0.22, 0.2, 2.86, 2.93, s * 0.16, WHITE);
      slab(m, -0.3, 0.3, 2.56, 2.68, s * 0.16, WHITE);
      for (const x_ of [-0.16, 0.14])
        slab(m, x_ - 0.015, x_ + 0.015, 2.66, 2.88, s * 0.16, WHITE);
    }
  });
  for (const s of [1, -1])
    for (const [line, y, w, h] of [
      ["totem", 2.28, 0.82, 0.3],
      ["abra", 3.06, 0.7, 0.14],
    ] as const)
      signs.push({
        line,
        at: [a + Math.sin(turn) * 0.18 * s, y, b + Math.cos(turn) * 0.18 * s],
        turn: s > 0 ? turn : turn + Math.PI,
        w,
        h,
      });
}

/** Black pile with a white cone. */
function pile({ water, sea, q }: Station, x: number, z: number, h = 2.6) {
  const [a, b] = q.p(x, z);
  turned(
    water,
    [a, sea - 1.4, b],
    [
      [0.36, 0],
      [0.36, h + 1.4],
    ],
    BLACK,
    9,
  );
  turned(
    water,
    [a, sea + h, b],
    [
      [0.42, 0],
      [0.42, 0.34],
      [0.3, 0.36],
      [0.02, 0.95],
    ],
    WHITE,
    9,
  );
}

/** Floating deck round a middle: long, wide, turned, with piles at its ends. */
function float(
  st: Station,
  [x, z]: Point,
  long: number,
  wide: number,
  turn: number,
  planks: Finish,
) {
  const { water: m, sea, q } = st;
  const [a, b] = q.p(x, z);
  m.at(a, sea - 0.17, b, turn, () => {
    m.box([0, -1.3, 0], [long, 1.65, wide], paint("#6f5a47", 0.2));
    slab3(m, long, wide, 0.57, planks);
    m.box([0, 0.14, wide / 2 + 0.06], [long * 0.8, 0.3, 0.16], RUBBER);
    m.box([0, 0.14, -wide / 2 - 0.06], [long * 0.8, 0.3, 0.16], RUBBER);
    m.fine = true;
    for (const s of [-1, 1]) {
      // White rails with a life ring at both ends.
      const e = s * (long / 2 - 0.25);
      for (const y of [1.05, 1.6]) {
        m.box([e, y, 0], [0.06, 0.06, wide - 0.5], WHITE);
        m.box([e - s * 0.9, y, wide / 2 - 0.25], [1.8, 0.06, 0.06], WHITE);
      }
      for (const v of [-1, 0, 1])
        m.box([e, 0.55, v * (wide / 2 - 0.25)], [0.07, 1.1, 0.07], WHITE);
      m.add(
        new THREE.TorusGeometry(0.32, 0.08, 5, 12)
          .rotateY(Math.PI / 2)
          .translate(e - s * 0.12, 1.15, 0.7),
        RING,
      );
      m.box([e - s * 0.1, 0.55, -0.7], [0.2, 1.3, 0.5], RING);
    }
    for (let i = 0; i < 6; i++)
      m.box(
        [(i / 5 - 0.5) * long * 0.8, 0.57, wide / 2 - 0.3],
        [0.36, 0.1, 0.12],
        STEEL,
      );
    m.fine = false;
  });
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  for (const [u, v] of [
    [-long / 2 - 0.6, 0],
    [long / 2 + 0.6, 0],
    [-long / 4, wide / 2 + 0.7],
    [long / 4, wide / 2 + 0.7],
  ])
    pile(st, x + u * c + v * s, z - u * s + v * c);
}
const slab3 = (m: Model, long: number, wide: number, y: number, look: Finish) =>
  m.sheet(1, 1, (u, v): Vec => [(u - 0.5) * long, y, (0.5 - v) * wide], look, [
    long,
    wide,
  ]);

/** Gangway of white trusses from the quay to a floating deck. */
function gangway(
  { water: m, q, sea }: Station,
  a: Point,
  b: Point,
  y0: number,
) {
  const [p, r] = [q.p(...a), q.p(...b)];
  const y1 = sea + 0.5;
  against(m, p, r, (long) => {
    const at = (t: number, y: number, z: number): Vec => [
      t * long,
      y0 + (y1 - y0) * t + y,
      z,
    ];
    m.sheet(
      1,
      1,
      (u, v): Vec => at(u, 0.05, (0.5 - v) * 1.7),
      paint("#b9bcbb", 0.3),
      [long, 1.7],
    );
    const n = Math.max(Math.round(long / 1.6), 3);
    for (const z of [-0.85, 0.85]) {
      m.bar([at(0, 1.15, z), at(1, 1.15, z)], 0.07, STEEL, 4);
      m.bar([at(0, 0, z), at(1, 0, z)], 0.08, STEEL, 4);
      m.fine = true;
      for (let i = 0; i < n; i++)
        m.bar(
          [at(i / n, 0, z), at((i + 0.5) / n, 1.15, z), at((i + 1) / n, 0, z)],
          0.045,
          STEEL,
          4,
        );
      for (const y of [0.4, 0.75])
        m.bar([at(0, y, z), at(1, y, z)], 0.02, STEEL, 3);
      m.fine = false;
    }
  });
}

/** Quay along a line of the plan: wall down into the water, cope and rail. */
function quay(
  st: Station,
  edge: Point[],
  inland: number,
  open: [number, number][] = [],
) {
  const { q, sea } = st;
  const { m } = q;
  edge.forEach((a, i) => {
    const b = edge[i + 1];
    if (!b) return;
    q.before(a, b, (long) => {
      m.box(
        [long / 2, sea - 1.5, -0.35],
        [long + 0.1, 1.3 - sea + FLOOR, 0.7],
        paint("#b5a78d", 0.15),
      );
      // Rail with gaps for the gangways, as shares of this stretch.
      let from = 0;
      const ends = open.filter(([k]) => k === i).map(([, t]) => t);
      for (const t of [...ends, 2]) {
        const to = Math.min(t * long, long);
        if (to - from > 1.6)
          m.at(from, 0, -0.3, 0, () => rail(m, to - from - (t > 1 ? 0 : 1.1)));
        from = to + 1.1;
      }
    });
  });
  const back = edge.map((p, i): Point => {
    const [a, b] = [
      edge[Math.max(i - 1, 0)],
      edge[Math.min(i + 1, edge.length - 1)],
    ];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // Left to right as seen from the water: the land lies behind the line.
    return [
      p[0] + ((b[1] - a[1]) / l) * inland,
      p[1] - ((b[0] - a[0]) / l) * inland,
    ];
  });
  q.ground([...edge, ...back.reverse()], FLOOR, PLANKS);
}

/** Gate tower of timber: four posts, pointed arches, a stepped flat roof. */
function gateTower(m: Model, [x, z]: Point, turn: number, h = 7.6) {
  m.at(x, 0, z, turn, () => {
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        m.box([a * 1.55, 0, b * 1.55], [0.42, h - 1, 0.42], TIMBER);
        m.box([a * 1.55, 0, b * 1.55], [0.62, 1.1, 0.62], TIMBER);
      }
    m.box([0, h - 1.4, 0], [3.7, 0.5, 3.7], TIMBER);
    m.box([0, h - 0.9, 0], [4.4, 0.3, 4.4], TIMBER);
    m.box([0, h - 0.6, 0], [5, 0.36, 5], TIMBER);
    m.fine = true;
    for (let k = 0; k < 4; k++)
      m.at(0, 0, 0, (k * Math.PI) / 2, () => {
        // Arch with spokes under the roof.
        const list: Vec[] = [];
        for (let i = 0; i <= 8; i++) {
          const t = (i / 8) * Math.PI;
          list.push([Math.cos(t) * 1.3, h - 3.2 + Math.sin(t) * 1.55, 1.55]);
        }
        m.bar(list, 0.09, TIMBER, 4);
        for (const t of [0.5, 1.05, 1.57, 2.1, 2.64])
          m.bar(
            [
              [Math.cos(t) * 0.35, h - 3.1 + Math.sin(t) * 0.35, 1.55],
              [Math.cos(t) * 1.3, h - 3.2 + Math.sin(t) * 1.55, 1.55],
            ],
            0.04,
            TIMBER,
            3,
          );
        m.box([0, h - 3.25, 1.55], [2.8, 0.14, 0.14], TIMBER);
      });
    m.fine = false;
  });
}

/** Roof of slats on timber posts, long along x. */
function pergola(
  m: Model,
  [x, z]: Point,
  turn: number,
  long: number,
  deep: number,
  h = 3.7,
) {
  m.at(x, 0, z, turn, () => {
    const n = Math.max(Math.round(long / 4.4), 1);
    for (let i = 0; i <= n; i++)
      for (const s of [-1, 1]) {
        const at = (i / n - 0.5) * (long - 0.6);
        m.box([at, 0, s * (deep / 2 - 0.35)], [0.36, h, 0.36], TIMBER);
        m.box([at, 0, s * (deep / 2 - 0.35)], [0.6, FLOOR + 0.7, 0.6], TIMBER);
      }
    for (const s of [-1, 1])
      m.box([0, h - 0.3, s * (deep / 2 - 0.35)], [long, 0.34, 0.2], TIMBER);
    m.sheet(
      1,
      1,
      (u, v): Vec => [
        (u - 0.5) * (long + 0.8),
        h + 0.16,
        (0.5 - v) * (deep + 0.8),
      ],
      weave("#8a5130", "#c9b99e", 0.42, 0.3),
      [long, deep],
    );
    m.fine = true;
    for (let k = 0; k <= n * 3; k++)
      m.box(
        [(k / (n * 3) - 0.5) * long, h, 0],
        [0.12, 0.2, deep + 0.8],
        TIMBER,
      );
    for (let i = 0; i < n; i++)
      bench(
        m,
        ((i + 0.5) / n - 0.5) * long,
        -deep / 2 + 0.9,
        0,
        paint("#7a3a26", 0.4),
        2.6,
      );
    m.fine = false;
  });
}

/** Map between two blue blades, or a post with pointers. */
function mapStand(m: Model, [x, z]: Point, turn: number) {
  m.at(x, 0, z, turn, () => {
    for (const s of [-1, 1]) m.box([s * 1, FLOOR, 0], [0.12, 2.5, 0.55], BLUE);
    m.box([0, FLOOR + 0.75, 0], [1.9, 1.6, 0.08], paint("#cfe0dc", 0.6));
  });
}
function pointers(m: Model, [x, z]: Point) {
  m.box([x, FLOOR, z], [0.14, 3.6, 0.14], BLUE);
  for (const [y, t] of [
    [3.1, 0.5],
    [2.75, 2.2],
    [2.4, 0.5],
  ])
    m.box(
      [x + Math.cos(t) * 0.6, y, z - Math.sin(t) * 0.6],
      [1.2, 0.26, 0.05],
      BLUE,
      t,
    );
}

function station(mid: Point): Station {
  const q = new Quarter(mid, 280);
  return { q, water: new Model(280), sea: 0 };
}
function finish({ q, water }: Station) {
  const group = q.build();
  group.add(lay(dress(water.build()), q.at));
  return group;
}

/** Deira Old Souq: a sand-coloured house, a gate tower and shade over seats. */
export function deiraStation() {
  const st = station([-124, -362]);
  const { q } = st;
  const { m } = q;
  // From the water, left to right is from east to west here.
  const edge: Point[] = [
    [-90, -360.4],
    [-98.1, -359.1],
    [-121.8, -353.4],
    [-152.5, -344.5],
    [-177.2, -336.2],
    [-194.3, -328.7],
  ];
  quay(st, [...edge].reverse(), 12, [
    [2, 0.5],
    [3, 0.5],
  ]);
  const t = 0.28;
  // The station: roughcast walls, two lattice windows, a wide pane of glass.
  const [hx, hz] = q.p(-134.6, -360.6);
  m.at(hx, 0, hz, t, () => {
    m.box([0, -0.5, 0], [13.5, 6.3, 5], ROUGH);
    m.box([0, 5.8, 0], [13.6, 0.12, 5.1], paint("#b9a27a", 0.3));
    for (const s of [1, -1]) {
      m.at(0, 0, 0, s > 0 ? 0 : Math.PI, () => {
        slab(m, -6.7, 6.7, 5.92, 6.7, 2.5, NET);
        for (const x of [-6.6, -2.2, 2.2, 6.6])
          m.box([x, 5.8, 2.45], [0.5, 1.09, 0.3], ROUGH);
        m.at(0, 0, 2.5, 0, () => {
          for (const x of [-4.9, -2.2])
            item(m, ["mesh", x, 1.6, 1.2, 1.8], "#cdb083");
        });
        slab(m, 0.6, 5.8, 0.3, 3.5, 2.53, paint("#a8cfc4", 0.5));
        m.box([3.2, 3.5, 2.55], [5.6, 0.2, 0.2], WOOD);
        for (const x of [0.6, 3.2, 5.8])
          m.box([x, 0.2, 2.55], [0.12, 3.4, 0.16], WOOD);
        m.box([3.4, 3.95, 2.62], [6.4, 1.5, 0.16], paint("#f4f4f1", 0.6));
        m.box([0.4, 3.95, 2.64], [0.75, 1.5, 0.16], BLUE);
      });
    }
  });
  for (const s of [1, -1]) {
    const turn = s > 0 ? t : t + Math.PI;
    for (const [line, y, w, h] of [
      ["stationArabic", 5.05, 5, 0.55],
      ["station", 4.4, 5, 0.55],
    ] as const) {
      const [u, v] = [s * 3.75, s * 2.73];
      q.signs.push({
        line,
        at: [
          hx + u * Math.cos(t) + v * Math.sin(t),
          y,
          hz - u * Math.sin(t) + v * Math.cos(t),
        ],
        turn,
        w,
        h,
      });
    }
  }
  gateTower(m, q.p(-125, -361.6), t);
  pergola(m, q.p(-113.4, -362.9), t, 17.5, 6.2);
  const [cx, cz] = q.p(-100.6, -366.4);
  m.at(cx, 0, cz, t, () => {
    m.box([0, -0.5, 0], [8, 5, 4.6], ROUGH);
    slab(m, -3, 1.6, 0.3, 2.9, 2.33, paint("#40281f", 0.5));
    m.box([-0.7, 3.1, 2.4], [5, 0.5, 0.14], WOOD);
    slab(m, -3.9, 3.9, 4.5, 5.1, 2.3, NET);
  });
  mast(m, q.p(-146.5, -350.8), 2.2);
  mast(m, q.p(-129, -355), 0.5);
  mast(m, q.p(-108, -360), 2.4);
  totem(st, -142, -354, t + Math.PI / 2);
  totem(st, -119, -357.6, t + Math.PI / 2);
  totem(st, -104, -361.4, t + Math.PI / 2);
  m.fine = true;
  mapStand(m, q.p(-129.6, -365.8), 1.85);
  pointers(m, q.p(-126.8, -366));
  pointers(m, q.p(-150, -351.6));
  m.fine = false;
  const sand = boards("#c8a878", 0.2, "#a58a62");
  float(st, [-116, -346.6], 24, 4.6, t, sand);
  float(st, [-147, -337.6], 24, 4.6, t, sand);
  gangway(st, [-110, -356.6], [-117.6, -347.4], FLOOR);
  gangway(st, [-137.2, -349], [-145, -338.8], FLOOR);
  // Black fenders on the wall of the quay.
  for (const [x, z] of [
    [-126.5, -351.6],
    [-131, -350.3],
    [-101.6, -357.8],
  ]) {
    const [a, b] = q.p(x, z);
    st.water.box([a, st.sea - 0.6, b], [3.4, 2.1, 0.5], RUBBER, t);
  }
  return finish(st);
}

/** Bur Dubai below the round watchtower: lattice, two decks, a timber gate. */
export function burDubaiStation() {
  const st = station([-596, -74]);
  const { q } = st;
  const { m } = q;
  const edge: Point[] = [
    [-533.6, -87.7],
    [-573.8, -84.5],
    [-585.7, -81.7],
    [-589.9, -81.6],
    [-619.9, -82.3],
    [-634.9, -83.9],
    [-656.9, -84.7],
  ];
  quay(st, edge, 8, [
    [2, 0.5],
    [3, 0.7],
  ]);
  gateTower(m, q.p(-583.4, -71.6), 0.2, 7);
  // Dark gate house of timber over the entrance of the covered souk.
  const plum = paint("#573240", 0.45);
  const [ex, ez] = q.p(-570.6, -57);
  m.at(ex, 0, ez, -Math.PI / 2 - 0.2, () => {
    for (const s of [-1, 1]) {
      m.box([s * 3.1, 0, 0], [0.7, 4.6, 2.2], plum);
      m.box([s * 3.1, 0, 0], [1, 1.5, 2.5], ROUGH);
    }
    m.box([0, 4.5, 0], [7.4, 4.2, 2.6], plum);
    m.box([0, 8.7, 0], [8.2, 0.35, 3.4], plum);
    m.fine = true;
    for (const s of [0, Math.PI])
      m.at(0, 0, 0, s, () => {
        for (let k = -2; k <= 2; k++)
          slab(m, k * 1.4 - 0.55, k * 1.4 + 0.55, 5.9, 8.2, 1.32, DARK_NET);
        slab(m, -2.4, 2.4, 4.75, 5.55, 1.32, paint("#b98f4a", 0.6));
      });
    m.fine = false;
  });
  // Shop of scarves behind the timber gate.
  const [sx, sz] = q.p(-579.4, -65.6);
  m.at(sx, 0, sz, 2.94, () => {
    m.box([0, -0.4, -1.4], [4.6, 4.4, 3], plaster("#bda27f"));
    slab(m, -2, 2, 0.3, 2.7, 0.13, SCARVES);
    m.box([0, 2.8, 0.22], [4.4, 0.8, 0.2], paint("#1a1a1c", 0.6));
  });
  mast(m, q.p(-590, -78.8), 2.8);
  mast(m, q.p(-606, -79), 3.3);
  mast(m, q.p(-624, -79.6), 2.6);
  totem(st, -601.5, -79.4, 0.1 + Math.PI / 2);
  totem(st, -586.6, -78.8, 0.1 + Math.PI / 2);
  m.fine = true;
  mapStand(m, q.p(-604, -73), 0.7);
  pointers(m, q.p(-600, -72.6));
  for (const [x, z] of [
    [-608, -73],
    [-612, -73.2],
  ])
    bench(m, ...q.p(x, z), Math.PI, paint("#6b3326", 0.4), 2);
  // Sand-coloured kiosk with a brown door beside a red machine.
  m.fine = false;
  const [kx, kz] = q.p(-612, -69.6);
  m.at(kx, 0, kz, 3.1, () => {
    m.box([0, -0.4, 0], [6.4, 4, 3.2], ROUGH);
    m.fine = true;
    m.at(0, 0, 1.62, 0, () => {
      item(m, ["door", -1.6, 0.1, 1, 2.3], "#cdb083");
      item(m, ["mesh", 1.4, 1.5, 1.1, 1.2], "#cdb083");
    });
    m.box([-3.8, FLOOR, 0.9], [0.9, 1.9, 0.8], paint("#c4141c", 0.7));
    m.fine = false;
  });
  parasol(m, q.p(-616, -77.6), fabric("#a48b6c", 0.3), WOOD, 0.5);
  const clay = boards("#b1693f", 0.16, "#7d4628");
  float(st, [-583.6, -92.6], 21, 4.6, 0.03, clay);
  float(st, [-617, -93.4], 21, 4.6, -0.03, clay);
  gangway(st, [-587.8, -81.8], [-579, -91.4], FLOOR);
  gangway(st, [-611, -82], [-619.6, -92], FLOOR);
  for (const [x, z] of [
    [-596, -82.4],
    [-600, -82.5],
    [-626, -83.6],
  ]) {
    const [a, b] = q.p(x, z);
    st.water.box([a, st.sea - 0.6, b], [3.4, 2.3, 0.5], RUBBER);
  }
  return finish(st);
}
const SCARVES: Finish = {
  color: [106, 74, 52, 9],
  tint: [176, 80, 60, 150],
  grid: [7, 11, 255, 0],
};

export const quays: [string, () => THREE.Group, Point][] = [
  ["Deira Old Souq abra station", deiraStation, new Quarter([-124, -362]).at],
  ["Bur Dubai abra station", burDubaiStation, new Quarter([-596, -74]).at],
];
