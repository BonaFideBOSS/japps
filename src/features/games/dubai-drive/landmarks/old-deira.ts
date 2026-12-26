// The Deira bank by the old souks: the gate of Old Baladiya Street, the houses
// with timber galleries round its square and the long car park of the Old Souk
// behind pale screens. Outlines come from the map, everything else from street
// frames of December 2026.
import type * as THREE from "three";
import {
  type Finish,
  goods,
  lamp,
  metal,
  oval,
  paint,
  paved,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { clipped, flags, ribs } from "./marina-walk-skin";
import { FLOOR, Quarter } from "./old-fahidi";
import { arched, barjeel, bench, item, slab, tub, WOOD } from "./old-kit";
import { plaster } from "./old-skin";

const TIMBER = paint("#66312f", 0.45);
const RAIL = weave("#74393a", "#2b1616", 0.16, 0.25);
const STEEL_BROWN = metal("#5b3a2c", 0.35);
const GREY = flags("#7f7b75", "#5d5955", 0.6, 0.3, 0.35);
const TAN = "#bd9e79";
const BULB = lamp("#ffd9a0", 1);
const SHRUB = clipped("#567d38");

/** Gallery of dark timber along a wall: deck, lattice, posts and eaves. */
function gallery(q: Quarter, a: Point, b: Point, y: number, deep = 1.5) {
  const { m } = q;
  q.before(a, b, (long) => {
    m.box([long / 2, y - 0.2, deep / 2], [long, 0.2, deep], TIMBER);
    slab(m, 0, long, y, y + 1.05, deep - 0.05, RAIL);
    m.box([long / 2, y + 1.02, deep - 0.05], [long, 0.09, 0.12], TIMBER);
    m.box(
      [long / 2, y + 2.95, deep / 2 + 0.1],
      [long + 0.4, 0.12, deep + 0.5],
      TIMBER,
      0,
      0.05,
    );
    const n = Math.max(Math.round(long / 3), 1);
    for (let i = 0; i <= n; i++)
      m.box([(long * i) / n, y, deep - 0.08], [0.13, 2.95, 0.13], TIMBER);
    m.fine = true;
    for (let x = 0.4; x < long; x += 0.8)
      m.box([x, y - 0.36, deep / 2 + 0.15], [0.1, 0.16, deep + 0.3], TIMBER);
    for (let x = 1.6; x < long - 1; x += 3.1)
      item(m, ["bars", x, y + 0.1, 0.95, 2.1], TAN);
    m.fine = false;
  });
}

/** Row of shops below the gallery: glass or shutters, some goods outside. */
function counters(q: Quarter, a: Point, b: Point, seed: number) {
  const { m } = q;
  q.before(a, b, (long) => {
    m.fine = true;
    const n = Math.floor(long / 3.6);
    for (let i = 0; i < n; i++) {
      const [x0, x1] = [(long * (i + 0.08)) / n, (long * (i + 0.92)) / n];
      const kind = (i * 5 + seed) % 4;
      if (kind === 0) {
        slab(m, x0, x1, 0.2, 2.8, 0.03, paint("#a23f26", 0.3));
        slab(
          m,
          (x0 + x1) / 2 - 0.03,
          (x0 + x1) / 2 + 0.03,
          0.2,
          2.8,
          0.05,
          WOOD,
        );
      } else {
        slab(
          m,
          x0,
          x1,
          0.2,
          2.8,
          0.03,
          goods("#6b4a33", "#c08a34", 0.24, 0.3, 0.8, 0.6),
        );
        m.box(
          [(x0 + x1) / 2, 0.1, 0.75],
          [x1 - x0 - 0.4, 0.85, 0.7],
          paint("#9c3a30", 0.3),
        );
        m.sheet(
          1,
          1,
          (u, v): Vec => [
            x0 + 0.2 + (x1 - x0 - 0.4) * u,
            0.97 + v * 0.35,
            1.08 - v * 0.65,
          ],
          goods("#7a5636", "#d19a2e", 0.2, 0.2, 0.42, 0.5),
          [x1 - x0, 0.7],
        );
      }
      m.box(
        [(x0 + x1) / 2, 2.9, 0.75],
        [x1 - x0 + 0.2, 0.05, 1.5],
        paint(i % 2 ? "#c9577f" : "#d8cbb2", 0.4),
        0,
        0.12,
      );
    }
    m.fine = false;
  });
}

/** The square, its steel gate and the two houses with galleries. */
export function baladiya() {
  const q = new Quarter([-150, -418], 260);
  const { m } = q;
  const wall = plaster(TAN, { rough: 0.6 });
  const roof = paint("#b5a58a", 0.1);
  q.ground(
    // biome-ignore format: a table of corners
    [[-198,-405],[-174,-405.6],[-176.6,-413.2],[-158.2,-427.4],[-160,-431.7],[-166,-434.4],[-169,-441.8],[-160,-450],[-152.6,-437.2],[-151.8,-435.9],[-148.6,-428.2],[-125.4,-437.8],[-125.2,-431.3],[-129.2,-430.2],[-133.4,-428],[-137.3,-424],[-139.2,-420],[-139.6,-414],[-138.2,-408],[-136.6,-404.4],[-139,-396.6],[-150,-392.4],[-172,-388],[-192,-391]],
    FLOOR,
    GREY,
  );
  // biome-ignore format: a table of corners
  q.ground([[-146,-396],[-141.6,-396.8],[-147,-420],[-155,-441],[-159,-440],[-151.4,-420]], FLOOR + 0.025, paved("#a08a6d", 0.2, 0.1, 0.3));
  // Gate: two frames, one behind the other, lined with pierced steel.
  const lining = weave("#7a5a44", "#241a14", 0.12, 0.3);
  const turn = -0.27;
  const [gx, gz] = q.p(-149.6, -417);
  m.at(gx, 0, gz, turn, () => {
    for (const [z, w, h, t] of [
      [0.75, 7.2, 8.3, 0.62],
      [-0.75, 6.2, 7.5, 0.42],
    ]) {
      for (const s of [-1, 1]) {
        m.box([(s * (w - t)) / 2, 0, z], [t, h, 1.15], STEEL_BROWN);
        m.sheet(
          1,
          1,
          (u, v): Vec => [
            s * (w / 2 - t - 0.03),
            0.1 + v * (h - t - 0.1),
            z - 0.5 + u,
          ],
          lining,
          [1, h],
        );
      }
      m.box([0, h - t, z], [w, t, 1.15], STEEL_BROWN);
      m.sheet(
        1,
        1,
        (u, v): Vec => [(u - 0.5) * (w - 2 * t), h - t - 0.03, z - 0.5 + v],
        lining,
        [w, 1],
      );
    }
    // Board with the name between the two frames, below the lintel.
    m.box([0, 6.15, 0], [5.3, 0.95, 0.1], STEEL_BROWN);
  });
  const [s, c] = [Math.sin(turn), Math.cos(turn)];
  for (const side of [1, -1])
    for (const [line, y, w, h] of [
      ["baladiya", 6.36, 4.9, 0.4],
      ["baladiyaArabic", 6.84, 4.2, 0.44],
    ] as const)
      q.signs.push({
        line,
        at: [gx + s * side * 0.09, y, gz + c * side * 0.09],
        turn: side > 0 ? turn : turn + Math.PI,
        w,
        h,
      });
  // Municipality Museum: two storeys under one long gallery.
  const museum: Point[] = [
    [-148.6, -428.2],
    // This corner is cut where Al Souk Al Kabeer Street passes.
    [-125.4, -437.8],
    [-124, -441],
    [-126.3, -446.5],
    [-151.8, -435.9],
  ];
  const p = museum.map(([x, z]) => q.p(x, z));
  m.solid(p, -0.6, 7.9, wall, roof);
  gallery(q, museum[0], [-126.4, -437.4], 4, 1.6);
  gallery(q, museum[4], museum[0], 4, 1.6);
  counters(q, museum[0], [-126.4, -437.4], 1);
  q.write("latin", [museum[0], museum[1]], [4, 3.3, 0.07], 3, 0.5);
  q.write("rise", [museum[0], museum[1]], [10.5, 3.3, 0.07], 4, 0.5);
  q.write("textiles", [museum[0], museum[1]], [18, 3.3, 0.07], 3.6, 0.5);
  q.write("museum", [museum[0], museum[1]], [14.3, 3.3, 0.07], 2.4, 0.5);
  // House over the entrance of the covered souk.
  const west: Point[] = [
    [-189.3, -415.2],
    [-158.3, -427.4],
    [-160, -431.7],
    [-191, -419.5],
  ];
  m.solid(
    west.map(([x, z]) => q.p(x, z)),
    -0.6,
    9,
    wall,
    roof,
  );
  const from: Point = [-172.6, -415.2 - 12.2 * (16.7 / 31)];
  gallery(q, from, west[1], 5.7, 1.5);
  gallery(q, west[1], west[2], 5.7, 1.5);
  m.fine = true;
  q.before(west[1], west[2], () => {
    // Pointers to the lanes and a bench of stone under a roof of slats.
    for (const y of [2.1, 2.7, 3.3])
      m.box([1.2, y, 0.06], [1.7, 0.4, 0.06], paint("#6b3a30", 0.4));
  });
  q.write("souks", [west[1], west[2]], [1.2, 2.9, 0.1], 1.6, 0.36);
  m.fine = false;
  const [bx, bz] = q.p(-163.2, -437.6);
  m.at(bx, 0, bz, 1.18, () => {
    m.box([0, 2.75, 0.9], [5.2, 0.22, 2.4], STEEL_BROWN);
    for (const x of [-2.4, 0, 2.4]) {
      m.box([x, FLOOR, -0.1], [0.2, 2.6, 0.2], STEEL_BROWN);
      if (x) m.box([x, FLOOR, 1.9], [0.2, 2.6, 0.2], STEEL_BROWN);
    }
    slab(m, -2.3, 2.3, 0.9, 2.7, -0.1, weave("#6b4a3a", "#8db0a2", 0.3, 0.2));
    m.box([0, FLOOR, 0.5], [4, 0.45, 0.7], paint("#d8d2c4", 0.35));
  });
  const [tx, tz] = q.p(-170.4, -439.4);
  barjeel(m, tx, tz, 4.2, 6.5, 15, 0.38, "#d1b27c");
  // Tubs, blocks, benches and black lamp posts on the square.
  m.fine = true;
  for (const [x, z, r] of [
    [-141.8, -406, 0.4],
    [-153, -404, 0.4],
    [-157, -409, 0.4],
    [-138.2, -424.8, 0.4],
    [-144.4, -424.6, 0.4],
    [-165, -409.6, 0.4],
  ])
    tub(m, ...q.p(x, z), r, 0.85, paint("#5a372a", 0.3), SHRUB, 1.2);
  for (const [x, z] of [
    [-139.6, -400],
    [-148, -397],
    [-160, -396.4],
    [-170, -394],
    [-140.2, -418],
  ])
    m.box(
      [...q.p(x, z)].flatMap((v, i) => (i ? [FLOOR, v] : [v])) as Vec,
      [0.9, 0.6, 0.9],
      paint("#dfd2ae", 0.35),
      0.3,
    );
  for (const [x, z, t] of [
    [-168, -401, 0.2],
    [-156.5, -400, -0.1],
  ])
    bench(m, ...q.p(x, z), t, WOOD);
  m.fine = false;
  const lampAt: Point[] = [
    [-141, -412],
    [-155.6, -416],
    [-169, -404],
    [-184, -399],
  ];
  for (const [x, z] of lampAt) {
    const [a, b] = q.p(x, z);
    m.box([a, FLOOR, b], [0.7, 0.6, 0.7], paint("#23262a", 0.2));
    m.box([a, 0.7, b], [0.12, 5.2, 0.12], paint("#23262a", 0.2));
  }
  // Bulbs from post to post.
  m.fine = true;
  const strings: [Point, Point][] = [
    [lampAt[0], lampAt[1]],
    [lampAt[1], lampAt[2]],
    [lampAt[2], lampAt[3]],
    [lampAt[0], [-148, -428.6]],
    [lampAt[1], [-158.4, -427.4]],
  ];
  for (const [from_, to] of strings) {
    const [a, b] = [q.p(...from_), q.p(...to)];
    const at = (t: number): Vec => [
      a[0] + (b[0] - a[0]) * t,
      5.8 - 3 * t * (1 - t),
      a[1] + (b[1] - a[1]) * t,
    ];
    m.bar([0, 0.25, 0.5, 0.75, 1].map(at), 0.015, WOOD, 3);
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.1);
    for (let i = 1; i < n; i++) {
      const [x, y, z] = at(i / n);
      m.box([x, y - 0.16, z], [0.09, 0.13, 0.09], BULB);
    }
  }
  // Blue kiosk of a bank at the end of the long house.
  const [kx, kz] = q.p(-172.4, -407.6);
  m.at(kx, 0, kz, 1.2, () => {
    m.box([0, FLOOR, 0.9], [2.6, 2.5, 1.7], paint("#1f45b4", 0.5));
    slab(m, -0.4, 1.1, 0.3, 2.5, 1.79, paint("#26313c", 0.3));
    m.box([0, 2.66, 1], [3, 0.12, 2.3], paint("#2a3038", 0.3));
  });
  m.fine = false;
  return q.build();
}

/** Screens of the long front, one bay of 7.9 m after the other. */
const PALE = "#cdb698";

export function oldSoukParking() {
  const q = new Quarter([-30, -414], 420);
  const { m } = q;
  const wall = paint(PALE, 0.5);
  const band = paint("#bfa684", 0.4);
  const ring: Point[] = [
    [-120.7, -401.1],
    [68.9, -406],
    [67.1, -427.5],
    [-126.6, -423.5],
  ];
  const [FOOT, TOP] = [4.7, 22.4];
  const p = ring.map(([x, z]) => q.p(x, z));
  m.solid(p, FOOT, TOP, wall, paint("#a9a497", 0.1));
  m.plate({ y: FOOT, p }, band);
  const back = ring.map(([x, z], i) => q.p(x, z + (i < 2 ? -3.4 : 2.4)));
  m.tower(
    [
      { y: -0.6, p: back },
      { y: FOOT, p: back },
    ],
    goods("#5d6f78", "#c98f3a", 0.9, 0.8, 0.6, 0.7),
    null,
  );
  const lattice = weave("#e3d2b6", "#59615e", 0.5, 0.25);
  const fine = weave("#b9b6a6", "#4f5753", 0.22, 0.25);
  const zig = ribs("#d9c7a9", 0.34, "#6f6c62");
  const front = (a: Point, b: Point, street: boolean) =>
    q.before(a, b, (long) => {
      const n = Math.round(long / 7.9);
      const w = long / n;
      m.box([long / 2, 12.9, 0.12], [long, 0.3, 0.24], band);
      m.box([long / 2, FOOT - 0.1, 0.1], [long, 0.7, 0.2], band);
      slab(m, 0, long, 13.3, 14.5, 0.12, ribs("#cdb698", 0.5, "#7d7565"));
      for (let i = 0; i < n; i++) {
        const x = i * w;
        // Round posts hold the front over the pavement.
        m.box([x + w / 2, 0, -0.5], [0.55, FOOT, 0.55], band);
        for (const s of [-0.72, 0.72])
          arched(m, x + 2 + s, 6.3, 1.25, 4.6, 0.12, fine, 0, 5);
        slab(m, x + 4.4, x + 7.4, 7.2, 10.8, 0.12, lattice);
        if (!street) continue;
        slab(m, x + 0.9, x + 3.1, 15.1, 16.9, 0.12, lattice);
        slab(m, x + 4.8, x + 7, 15.1, 16.9, 0.12, lattice);
        slab(m, x + 0.8, x + 3.6, 17.7, 21.8, 0.12, i % 3 === 2 ? fine : zig);
        m.box([x + 5.7, 17.4, 0.3], [2.6, 4.9, 0.6], wall);
        // Arches of plaster stand free above the roof.
        m.box([x + 2.2, TOP + 0.75, 0], [3.4, 0.24, 0.5], wall);
        for (const s of [-1, 1])
          m.box([x + 2.2 + s * 1.7, TOP - 0.2, 0], [0.4, 1.1, 0.5], wall);
      }
    });
  front(ring[0], ring[1], true);
  front(ring[1], ring[2], false);
  front(ring[2], ring[3], false);
  // Round western end with a brown picture of old houses on it.
  const [cx, cz] = q.p(-122.6, -412.4);
  const round = (r: number) =>
    oval(r, r, 28).map(([x, z]): Point => [x + cx, z + cz]);
  const drum = (y0: number, y1: number, look: Finish, r = 11.3) =>
    m.tower(
      [
        { y: y0, p: round(r) },
        { y: y1, p: round(r) },
      ],
      look,
      null,
    );
  drum(-0.6, 5.2, paint("#cfbd9c", 0.4));
  drum(5.2, 9.6, paint("#8a6449", 0.4));
  drum(9.6, 14, paint("#c9a672", 0.4));
  drum(14, 24, paint("#cfb592", 0.4));
  m.plate({ y: 23.4, p: round(11.3) }, paint("#a9a497", 0.1));
  // Doors, windows and wind towers of the picture, only as patches of colour.
  for (let i = 0; i < 44; i++) {
    const t = -2.3 + (i % 22) * 0.128 + (i > 21 ? 0.06 : 0);
    const [w, h] = [0.7 + (i % 4) * 0.3, 0.9 + ((i * 3) % 5) * 0.4];
    const y = i > 21 ? 9.9 + (i % 3) * 0.9 : 5.6 + (i % 3) * 0.8;
    m.at(cx + Math.sin(t) * 11.3, 0, cz + Math.cos(t) * 11.3, t, () =>
      slab(
        m,
        -w / 2,
        w / 2,
        y,
        y + h,
        0.03,
        paint(["#5f4332", "#b08a5e", "#e0c793"][i % 3], 0.3),
      ),
    );
  }
  q.signs.push({
    line: "parking",
    at: [...q.p(-111.6, -400.5)].flatMap((v, i) => (i ? [9.6, v] : [v])) as Vec,
    turn: 0.02,
    w: 6,
    h: 1,
    roll: 1,
  });
  m.fine = true;
  q.before(ring[0], ring[1], (long) => {
    // Boards over the shops in the shade.
    const hues = [
      "#1f5a86",
      "#8c2a24",
      "#e8e2d2",
      "#2f6a48",
      "#caa23a",
      "#2c2f36",
    ];
    for (let x = 1; x < long - 4; x += 5.2)
      slab(m, x, x + 4.6, 3.3, 4.2, -3.3, paint(hues[Math.floor(x) % 6], 0.6));
  });
  m.fine = false;
  return q.build();
}
export const BALADIYA_AT = new Quarter([-150, -418]).at;
export const PARKING_AT = new Quarter([-30, -414]).at;

export const deira: [string, () => THREE.Group, Point][] = [
  ["Old Baladiya Street", baladiya, BALADIYA_AT],
  ["Car park of the Old Souk", oldSoukParking, PARKING_AT],
];
