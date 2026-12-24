import * as THREE from "three";
import type { Point } from "./kit";
import { groundAt } from "./lake-ground";
import { type Finish, GLASS, GOLD, LAMP, METAL, SHOP, STONE } from "./skin";
import { circle, Solid } from "./solid";

// Lakeside walls of the mall from the Burj Khalifa to the Address, as mapped;
// metres from the origin. The lake lies on the right all the way.
/** Round west end with its decks. */
const DECKS: Point[] = [
  [98, 35],
  [103, 42],
  [109, 48],
  [117, 52],
  [126, 54],
  [138, 54],
  [146, 51],
  [154, 44],
  [160, 36],
  [165, 27],
];
/** The hollow beside it, along which the decks sweep on. */
const HOLLOW: Point[] = [
  [165, 27],
  [170, 22],
  [176, 19.6],
  [182, 19],
  [190, 20.4],
  [197, 25.5],
  [205, 33],
];
/** Front of the white framed box between the decks and the sandstone. */
const BOX: Point[] = [
  [203, 30.5],
  [213, 38],
  [224, 43],
  [240, 47.6],
];
/** Round front at the eastern end, with its decks. */
const TURN = { x: 487.4, z: 207.4, r: 38.2 };
/** The two sandstone fronts either side of the drum. */
const WEST: Point[] = [
  [239, 36],
  [252, 46],
  [264, 56],
  [275, 68],
  [285, 81],
  [294, 97],
  [301, 114],
];
const EAST: Point[] = [
  [369, 149],
  [387, 164.5],
  [407, 179],
  [428, 190],
  [450, 200],
];
const DRUM = { x: 338.5, z: 124, r: 40 };

const SAND: Finish = { kind: STONE, a: "#d2ae72", w: 1.8, h: 0.9 };
const SMOOTH: Finish = { kind: STONE, a: "#d2ae72" };
const PALE: Finish = { kind: STONE, a: "#d9bf8e", w: 2.4, h: 1 };
const WHITE: Finish = { kind: METAL, a: "#efeee9", w: 3, h: 9 };
const DARK: Finish = { kind: METAL, a: "#3b3a38" };
const PANEL: Finish = { kind: METAL, a: "#8f918f", w: 1.6, h: 3 };
const GLASSY: Finish = {
  kind: SHOP,
  a: "#46585c",
  b: "#3a3c3d",
  w: 1.7,
  h: 3.4,
  fw: 0.06,
  fh: 0.04,
};
/** Upper windows: rooms lit here and there, not all evening. */
const ROOMS: Finish = { ...GLASSY, kind: GLASS };
const RAIL: Finish = {
  ...GLASSY,
  kind: GLASS,
  a: "#a9c0c2",
  b: "#e8e8e4",
  w: 1.5,
  h: 9,
};
/** Yellow lines of light round every opening, and the stone they wash. */
const LINE: Finish = { kind: LAMP, a: "#e8d9a8", b: "#ffbe3c" };
const WASH: Finish = { kind: LAMP, a: "#b0905c", b: "#5a3a08" };

/** Flat upright part of a front: u along the wall, d out from it. */
class Bay {
  readonly l: number;
  readonly solid: Solid;
  private a: Point;
  private t: Point;
  constructor(solid: Solid, a: Point, b: Point) {
    this.solid = solid;
    this.a = a;
    this.l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    this.t = [(b[0] - a[0]) / this.l, (b[1] - a[1]) / this.l];
  }
  at(u: number, d: number): Point {
    const { a, t } = this;
    return [a[0] + t[0] * u - t[1] * d, a[1] + t[1] * u + t[0] * d];
  }
  corners(u0: number, u1: number, y0: number, y1: number, d: number) {
    const [p, q] = [this.at(u0, d), this.at(u1, d)];
    return [
      new THREE.Vector3(p[0], y0, p[1]),
      new THREE.Vector3(q[0], y0, q[1]),
      new THREE.Vector3(q[0], y1, q[1]),
      new THREE.Vector3(p[0], y1, p[1]),
    ];
  }
  pane(u0: number, u1: number, y0: number, y1: number, d: number) {
    this.solid.polygon(this.corners(u0, u1, y0, y1, d), [
      [u0, y0],
      [u1, y0],
      [u1, y1],
      [u0, y1],
    ]);
  }
  /** Block from depth d0 to d1. */
  slab(
    u0: number,
    u1: number,
    y0: number,
    y1: number,
    d0: number,
    d1: number,
    ends = true,
  ) {
    const [a, b, c, e] = [
      this.at(u0, d0),
      this.at(u0, d1),
      this.at(u1, d1),
      this.at(u1, d0),
    ];
    this.solid
      .strip(ends ? [a, b, c, e] : [b, c], y0, y1, 2)
      .cap([a, b, c, e], y1)
      .cap([a, b, c, e], y0, true);
  }
  /** Wall at depth d with one square opening cut `deep` metres into it. */
  opening(
    [u0, u1, y0, y1]: number[],
    [bottom, top]: number[],
    d: number,
    deep: number,
    stone: Finish,
  ) {
    const { l, solid } = this;
    solid.finish(stone);
    this.pane(0, u0, bottom, top, d);
    this.pane(u1, l, bottom, top, d);
    this.pane(u0, u1, y1, top, d);
    if (y0 > bottom) this.pane(u0, u1, bottom, y0, d);
    // Stepped frame in the reveal, washed by the line of light on its edge.
    const m = 0.42;
    const open = y0 <= bottom;
    const ring = (f: Finish, i: number, w: number, z: number) => {
      solid.finish(f);
      const low = open ? y0 : y0 + i;
      this.pane(u0 + i, u0 + i + w, low, y1 - i, z);
      this.pane(u1 - i - w, u1 - i, low, y1 - i, z);
      this.pane(u0 + i + w, u1 - i - w, y1 - i - w, y1 - i, z);
      if (!open) this.pane(u0 + i + w, u1 - i - w, low, low + w, z);
    };
    ring(LINE, -0.09, 0.18, d + 0.05);
    ring(WASH, 0.05, m, d - 0.12);
    const [i0, i1, j0, j1] = [u0 + m, u1 - m, open ? y0 : y0 + m, y1 - m];
    solid.finish(PANEL);
    const edge = (p: Point, q: Point) => {
      const [a, b] = [this.at(p[0], d - 0.12), this.at(p[0], d - deep)];
      const [c, e] = [this.at(q[0], d - deep), this.at(q[0], d - 0.12)];
      solid.polygon([
        new THREE.Vector3(a[0], p[1], a[1]),
        new THREE.Vector3(b[0], p[1], b[1]),
        new THREE.Vector3(c[0], q[1], c[1]),
        new THREE.Vector3(e[0], q[1], e[1]),
      ]);
    };
    edge([i0, j0], [i0, j1]);
    edge([i0, j1], [i1, j1]);
    edge([i1, j1], [i1, j0]);
    if (!open) edge([i1, j0], [i0, j0]);
    return [i0, i1, j0, j1];
  }
}

/** Smooth line through the given points, and lines beside it. */
function curve(points: Point[], count: number) {
  const line = new THREE.CatmullRomCurve3(
    points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    "centripetal",
  );
  const all = line.getSpacedPoints(count);
  return (d: number | ((s: number) => number), from = 0, to = 1): Point[] => {
    const list: Point[] = [];
    for (let i = Math.round(from * count); i <= Math.round(to * count); i++) {
      const [p, q] = [all[Math.max(i - 1, 0)], all[Math.min(i + 1, count)]];
      const l = Math.hypot(q.x - p.x, q.z - p.z);
      const out = typeof d === "number" ? d : d(i / count);
      list.push([
        all[i].x - ((q.z - p.z) / l) * out,
        all[i].z + ((q.x - p.x) / l) * out,
      ]);
    }
    return list;
  };
}

/** Six white decks that sweep round a glass bow and on through the hollow. */
function terraces(solid: Solid) {
  const n = 64;
  const beside = curve([...DECKS, ...HOLLOW.slice(1)], n);
  const back = beside(-1).reverse();
  // The bow ends some 55 % along; the decks run out into the white box.
  const swell = (s: number) =>
    s < 0.06
      ? Math.sin((s / 0.06) * (Math.PI / 2)) ** 0.5
      : 1 - 0.55 * Math.max((s - 0.86) / 0.14, 0);
  const reach = [6.6, 7, 6.4, 5.6, 4.6, 3.4];
  reach.forEach((r, k) => {
    const y = 4.7 + k * 4.4;
    const edge = (d: number) => beside((s) => 0.5 + (r - 0.5) * swell(s) + d);
    const plate = [...edge(0), ...back];
    solid.finish(k % 2 ? ROOMS : GLASSY);
    solid.strip(beside(0.4), k ? y - 3.85 : -1, y);
    solid
      .finish(WHITE)
      .strip(edge(0), y, y + 0.55)
      .cap(plate, y + 0.55);
    // Warm light under every deck, a white line along its edge.
    solid.finish(UNDER).cap(plate, y, true);
    solid.finish(EDGE).strip(edge(0.05), y + 0.06, y + 0.26);
    if (k > 4) return;
    solid.finish(RAIL).strip(edge(-0.25), y + 0.55, y + 1.6);
  });
  // Dark upper wall over the hollow and the ochre crown over the bow.
  const wall = beside(-2.5);
  solid.finish({ kind: METAL, a: "#54514d", w: 1.2, h: 9 });
  solid.strip(wall.slice(26), 26, (x) => 28 + Math.max(x - 150, 0) * 0.055);
  const crown = circle(23, 36, 125.5, 24);
  solid.finish(SAND).wall(crown, 26, 33);
  solid.finish(PALE).cap(crown, 33);
  solid.finish({ ...GLASSY, kind: GLASS, w: 0, h: 0, fw: 0, fh: 0 });
  for (let i = 0; i < 12; i++) {
    const a = 0.1 + (i / 11) * 2.9;
    const [x, z] = [125.5 + Math.cos(a) * 23, 24 + Math.sin(a) * 23];
    solid.box(1.1, 2.6, 0.3, x, 28.8, z, a + Math.PI / 2);
  }
  solid.finish(WHITE);
  beside(4.2, 0.08, 0.9).forEach((p, i) => {
    if (i % 5 === 0) solid.wall(circle(0.22, 8, ...p), -1, 4.7);
  });
}
const UNDER: Finish = { kind: LAMP, a: "#8b867c", b: "#4a3620" };
const EDGE: Finish = { kind: LAMP, a: "#efeee9", b: "#fff0d2" };

/** White framed glass box over two storeys of shops under a long white wing. */
function screen(solid: Solid) {
  const n = 24;
  const beside = curve(BOX, n);
  const [a, b] = [3 / n, 21 / n];
  const [out, foot, top] = [2.6, 12, 25.4];
  const [y0, y1] = [14, 22.6];
  solid.finish(GLASSY).strip(beside(0.4), -1, foot);
  solid.finish(GLASSY).strip(beside(out - 0.9, a, b), y0, y1);
  solid.finish(WHITE);
  solid.strip(beside(out), foot, y0).strip(beside(out), y1, top);
  solid.strip(beside(out, 0, a), y0, y1).strip(beside(out, b, 1), y0, y1);
  const rim = [...beside(out, a, b), ...beside(out - 0.9, a, b).reverse()];
  solid.cap(rim, y0).cap(rim, y1, true);
  const lid = [...beside(out), ...beside(-3).reverse()];
  solid.wall(lid, top - 0.02, top + 0.3).cap(lid, top + 0.3);
  solid.finish(UNDER).cap(lid, foot, true);
  const ends = [beside(out), beside(-3)];
  solid.finish(WHITE);
  solid.strip([ends[1][0], ends[0][0]], foot, top);
  solid.strip([ends[0][n], ends[1][n]], foot, top);
  for (const [reach, y] of [
    [8.5, 5.2],
    [5.6, 10.2],
  ]) {
    const wing = (d: number) =>
      beside((s) => 1 + (reach - 1 + d) * Math.min(s * 5, 1) ** 0.6);
    const ring = [...wing(0), ...beside(-0.6).reverse()];
    solid
      .finish(WHITE)
      .wall(ring, y, y + 0.5)
      .cap(ring, y + 0.5);
    solid.finish({ kind: LAMP, a: "#e9e4d6", b: "#c99a58" }).cap(ring, y, true);
    solid.finish(EDGE).strip(wing(0.05), y + 0.1, y + 0.32);
    if (y < 6) solid.finish(RAIL).strip(wing(-0.4), y + 0.5, y + 1.6);
  }
}

/** Round front at the square: slit windows, three lens-shaped glass decks. */
function eastBow(solid: Solid) {
  const { x, z, r } = TURN;
  const p = (deg: number, d = 0): Point => {
    const a = (deg * Math.PI) / 180;
    return [x + Math.cos(a) * (r + d), z + Math.sin(a) * (r + d)];
  };
  const arc = (from: number, to: number, d: (t: number) => number) => {
    const n = Math.max(Math.round(Math.abs(to - from) / 4), 2);
    return Array.from({ length: n + 1 }, (_, i) =>
      p(from + ((to - from) * i) / n, d(i / n)),
    );
  };
  const flat = (v: number) => () => v;
  const [west, east] = [190, 70];
  const top = 27.6;
  // Decks open from 158 to 96 degrees; the wall runs round and above them.
  const [d0, d1] = [160, 92];
  solid.finish(SAND);
  solid.strip(arc(west, d0, flat(0.3)), -1, top);
  solid.strip(arc(d1, east, flat(0.3)), -1, top);
  solid.strip(arc(d0, d1, flat(0.3)), 22.4, top);
  solid.finish(GLASSY).strip(arc(d0, d1, flat(0.32)), -1, 22.4);
  for (const c of [185, 178, 171, 164, 87, 80]) {
    solid.finish(ROOMS).strip(arc(c + 1.4, c - 1.4, flat(0.42)), 6, 14);
    solid.finish({ ...GLASSY, w: 0, h: 0, fw: 0, fh: 0, a: "#2f3536" });
    const [u, v, w] = [p(c + 1.3, 0.42), p(c - 1.3, 0.42), p(c, 0.42)];
    solid.polygon([
      new THREE.Vector3(u[0], 15, u[1]),
      new THREE.Vector3(v[0], 15, v[1]),
      new THREE.Vector3(w[0], 22, w[1]),
    ]);
  }
  for (const y of [9.4, 13.8, 18.2]) {
    const lens = (d: number) =>
      arc(
        d0 + 2,
        d1 - 2,
        (t) => 0.3 + (4.6 + d) * Math.sin(Math.PI * t) ** 0.7,
      );
    const ring = [...lens(0), ...arc(d1 - 2, d0 + 2, flat(0))];
    solid
      .finish(WHITE)
      .strip(lens(0), y, y + 0.5)
      .cap(ring, y + 0.5);
    solid.finish(UNDER).cap(ring, y, true);
    solid.finish(RAIL).strip(lens(-0.2), y + 0.5, y + 1.6);
    solid.finish(EDGE).strip(lens(0.05), y + 0.05, y + 0.2);
  }
  // Slatted visor over the top deck, long glass canopy over the ground floor.
  const visor = arc(d0 + 4, d1 - 4, flat(5.4));
  const over = [...visor, ...arc(d1 - 4, d0 + 4, flat(0))];
  solid
    .finish({ kind: METAL, a: "#efeee9", w: 0.6, h: 9 })
    .wall(over, 22.5, 22.8)
    .cap(over, 22.8)
    .cap(over, 22.5, true);
  const shade = [
    ...arc(west - 6, east + 4, flat(8.4)),
    ...arc(east + 4, west - 6, flat(0)),
  ];
  solid
    .finish({ kind: METAL, a: "#8fa09c", w: 2, h: 9 })
    .wall(shade, 4.7, 5.3)
    .cap(shade, 5.3);
  solid
    .finish({ kind: LAMP, a: "#c9c2ae", b: "#a5762f" })
    .cap(shade, 4.7, true);
  solid.finish(RAIL).strip(arc(west - 6, east + 4, flat(8)), 5.3, 6.3);
  solid.finish(WHITE);
  for (let a = west - 10; a > east + 6; a -= 11)
    solid.wall(circle(0.3, 8, ...p(a, 7)), -1, 4.7);
  // Low metal roof behind the parapet.
  const rim = circle(r + 0.3, 40, x, z);
  const inner = circle(r - 6, 40, x, z);
  solid.finish(PALE).cap(rim, top, false, [inner]);
  solid
    .finish({ kind: METAL, a: "#a9b0b3", w: 3, h: 1.5 })
    .wall(inner, top, top + 2.2)
    .cap(inner, top + 2.2);
}

/** Sandstone front of square bays: shops, posters and a terrace on top. */
function front(solid: Solid, posters: Posters, path: Point[], first: number) {
  const beside = curve(path, 200)(0);
  const count = Math.round(
    path.reduce(
      (s, p, i) =>
        i ? s + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0,
      0,
    ) / 8.6,
  );
  const joint = (k: number) => beside[Math.round((k / count) * 200)];
  const deck = 13.3;
  for (let i = 0; i < count; i++) {
    const bay = new Bay(solid, joint(i), joint(i + 1));
    const { l } = bay;
    // Bays counted from the drum, where the upper wall is fluted.
    const k = first ? i : count - 1 - i;
    // The western front carries a poster over every shop, name boards first.
    const boards = !first && i < 4;
    const tall = first ? k % 4 === 1 : true;
    const [u0, u1] = [0.95, l - 0.95];
    const shop = bay.opening(
      [u0, u1, -1, tall ? 3.9 : 9.3],
      [-1, tall ? 4.5 : 9.9],
      4,
      1.1,
      SAND,
    );
    solid.finish(GLASSY);
    bay.pane(shop[0], shop[1], -1, tall ? shop[3] : 4.2, 2.9);
    if (tall) {
      const [a, b, c, d] = bay.opening(
        boards ? [u0 + 0.3, u1 - 0.3, 5.6, 10.6] : [u0, u1, 5, 12.7],
        [4.5, deck],
        4,
        0.35,
        SAND,
      );
      posters.add(bay.corners(a, b, c, d, 3.7), boards ? i % 2 : 2 + (k % 3));
    } else {
      solid.finish(ROOMS);
      bay.pane(shop[0], shop[1], 5.4, shop[3], 2.9);
      solid.finish(PANEL);
      bay.pane(shop[0], shop[1], 4.2, 5.4, 2.95);
      const [a, b, c, d] = bay.opening(
        [u0 + 0.5, u1 - 0.5, 10.3, 12.9],
        [9.9, deck],
        4,
        0.35,
        SAND,
      );
      posters.add(bay.corners(a, b, c, d, 3.7), k % 2);
    }
    solid.finish(DARK);
    bay.slab(shop[0], shop[1], 4.15, 4.35, 2.9, 5.6);
    // Narrow piers hide the joints of the bent wall.
    solid.finish(SMOOTH);
    bay.slab(-0.45, 0.45, -1, deck + 0.76, 3.4, 4.14);
    solid.finish(LINE);
    bay.slab(-0.12, 0.12, 0.1, 0.22, 4.14, 4.4);
    // Terrace: stone upstand, glass rail, now and then a thin canopy.
    solid.finish(PALE);
    bay.slab(-0.1, l + 0.1, deck, deck + 0.7, 3.6, 4.02, false);
    solid.cap(
      [bay.at(0, 0), bay.at(0, 3.6), bay.at(l, 3.6), bay.at(l, 0)],
      deck,
    );
    solid.finish(RAIL);
    bay.pane(0, l, deck + 0.7, deck + 1.3, 3.8);
    if (k > 1 && !boards) {
      const c = l / 2;
      const [a, b, y0, y1] = bay.opening(
        [c - 3.2, c + 3.2, 15.4, 24.6],
        [deck, 26.2],
        0.6,
        0.4,
        SAND,
      );
      posters.add(bay.corners(a, b, y0 + 2.4, y1, 0.3), k % 2);
      solid.finish(ROOMS);
      bay.pane(a, b, y0, y0 + 2.4, 0.3);
      solid.finish(DARK);
      bay.slab(a, b, y0 + 2.3, y0 + 2.42, 0.3, 1.7);
      solid.finish(PALE);
      bay.slab(-0.05, l + 0.05, 26.2, 26.7, -0.8, 0.85);
      if (k % 5 === 2 || k % 5 === 3) {
        solid.finish(WHITE);
        bay.slab(0.2, l - 0.2, 16.5, 16.62, 1.9, 4.6);
        for (const u of [0.6, l - 0.6])
          bay.slab(u - 0.05, u + 0.05, deck, 16.5, 3.4, 3.5);
      }
    } else {
      solid.finish(SMOOTH);
      bay.pane(0, l, deck, 27.4, 0.6);
      bay.slab(-0.05, l + 0.05, 27.4, 27.9, -0.8, 1.05);
      for (let u = 0.3; u < l; u += 0.86)
        bay.slab(u - 0.16, u + 0.16, deck, 27.4, 0.6, 0.95);
    }
  }
}

/** Round hall by the footbridge: pointed slits, louvres and a glass box. */
function drum(solid: Solid) {
  const { x, z, r } = DRUM;
  const p = (deg: number, d = 0): Point => {
    const a = (deg * Math.PI) / 180;
    return [x + Math.cos(a) * (r + d), z + Math.sin(a) * (r + d)];
  };
  // Angles run down from the west front to the east front, lake on the right.
  const arc = (from: number, to: number, d = 0) => {
    const n = Math.max(Math.ceil(Math.abs(to - from) / 4), 1);
    return Array.from({ length: n + 1 }, (_, i) =>
      p(from + ((to - from) * i) / n, d),
    );
  };
  const [top, groove] = [30.8, 21.6];
  const [low, high] = [19.8, 24.2];
  const slits = [
    ...[188, 180.5, 173, 165.5, 158, 150.5],
    ...[79, 71.5, 64, 56.5, 49, 41.5],
  ];
  let from = 200;
  const wall = (a: number, b: number) => {
    solid.finish(SAND);
    if (a > 145 || b < 84) solid.strip(arc(a, b), -1, groove);
  };
  for (const c of slits) {
    const [a, b] = [c + 1.5, c - 1.5];
    if (c === 79) {
      wall(from, 143);
      from = 84;
    }
    wall(from, a);
    solid.finish(SMOOTH);
    solid.strip([p(a), p(a, -0.8), p(b, -0.8), p(b)], -1, groove, 2);
    solid.cap([p(a), p(a, -0.8), p(b, -0.8), p(b)], groove, true);
    // Tall window below, a dark point above it.
    const at = (u: number, y: number) => {
      const q = p(c - u * 1.5, -0.72);
      return new THREE.Vector3(q[0], y, q[1]);
    };
    const shape = (list: Point[]) =>
      solid.polygon(
        list.map(([u, y]) => at(u, y)),
        list,
      );
    solid.finish(ROOMS);
    shape([
      [-0.62, -1],
      [0.62, -1],
      [0.62, 9.8],
      [-0.62, 9.8],
    ]);
    solid.finish({ ...GLASSY, w: 0, h: 0, fw: 0, fh: 0, a: "#2f3536" });
    shape([
      [-0.5, 12.2],
      [0.5, 12.2],
      [0, 20],
    ]);
    from = b;
  }
  wall(from, 34);
  solid.finish(SAND);
  solid.strip(arc(200, 143), groove, top).strip(arc(84, 34), groove, top);
  solid.strip(arc(143, 84), high, top);
  solid.strip([...arc(34, -160)], 19, top);
  // Louvres over the bridge: dark slots between pale bars.
  solid.strip(arc(143, 84), 9.4, low);
  solid.strip([p(143), p(143, -1.3)], low, high);
  solid.strip([p(84, -1.3), p(84)], low, high);
  solid.finish({ kind: METAL, a: "#4c3b30", w: 4, h: 1 });
  solid.strip(arc(143, 84, -1.2), low, high);
  solid.finish(PALE);
  for (let y = low + 0.3; y < high - 0.3; y += 0.86) {
    const bar = [...arc(143, 84, 0.12), ...arc(84, 143, -0.9)];
    solid
      .strip(arc(143, 84, 0.12), y, y + 0.42)
      .cap(bar, y + 0.42)
      .cap(bar, y, true);
  }
  solid.finish(GLASSY).strip(arc(143, 84), -1, 9.4);
  // Set-back metal roof, gently domed.
  const rim = [...arc(200, -160)].slice(0, -1);
  const ring = (d: number) => arc(200, -160, d).slice(0, -1);
  solid.finish(PALE).cap(rim, top, false, [ring(-3)]);
  const lid: Finish = { kind: METAL, a: "#9aa0a2", w: 3, h: 1.5 };
  solid.finish(lid).wall(ring(-3), top, top + 1.5);
  solid.wall(
    ring(-3),
    top + 1.5,
    top + 3.2,
    0.9,
    circleLike(ring(-3), x, z, 0.55),
  );
  solid.cap(circleLike(ring(-3), x, z, 0.55), top + 3.2);
  // Glass hall hung over the landing of the bridge, behind a golden lattice
  // that hangs down in one point for every post.
  const [a, b, out] = [161, 86, 6];
  const [y0, y1] = [6.2, 18.4];
  const face = arc(a - 0.4, b + 0.4, out - 0.7);
  solid.finish({ ...GLASSY, a: "#7e7a4c", b: "#c9bd8a", w: 2.6, h: 4.4 });
  solid.strip(face, y0, y1);
  const n = 17;
  for (let i = 0; i < n; i++) {
    const [u, v] = [i, i + 1].map((k) => a + ((b - a) * k) / n);
    const at = (deg: number, y: number, d = 0) => {
      const q = p(deg, out + d);
      return new THREE.Vector3(q[0], y, q[1]);
    };
    const m = (u + v) / 2;
    const uv = (list: Point[]) => list.map(([s, y]): Point => [s * 3.4, y]);
    solid.finish(MESH);
    solid.polygon(
      [at(m, y1), at(u, y1), at(u, y0 + 0.5), at(m, y0 + 6.4)].reverse(),
      uv([
        [0.5, y1],
        [0, y1],
        [0, y0 + 0.5],
        [0.5, y0 + 6.4],
      ]).reverse(),
    );
    solid.polygon(
      [at(v, y1), at(m, y1), at(m, y0 + 6.4), at(v, y0 + 0.5)].reverse(),
      uv([
        [1, y1],
        [0.5, y1],
        [0.5, y0 + 6.4],
        [1, y0 + 0.5],
      ]).reverse(),
    );
    solid.finish(CREAM).beam(at(u, y0, 0.05), at(u, y1, 0.05), 0.09, 4);
  }
  solid.finish(CREAM);
  solid.strip([p(a, 0), p(a, out + 0.4)], y0 - 0.9, y1 + 0.9, 2);
  solid.strip([p(b, out + 0.4), p(b, 0)], y0 - 0.9, y1 + 0.9, 2);
  const lips = (d: number) => [...arc(a, b, out + d), ...arc(b, a, 0.1)];
  solid
    .strip(arc(a, b, out + 0.5), y1, y1 + 0.9)
    .cap(lips(0.5), y1 + 0.9)
    .cap(lips(0.5), y1, true);
  solid.strip(arc(a, b, out + 1.6), y0 - 0.95, y0).cap(lips(1.6), y0);
  solid.finish({ kind: LAMP, a: "#dcd4bd", b: "#c08c46" });
  solid.cap(lips(1.6), y0 - 0.95, true);
  solid.finish({ kind: METAL, a: "#b9bdbd" });
  for (let k = 0; k < 9; k++)
    solid.wall(circle(0.42, 10, ...p(a - 6 - k * 8, 4.2)), -1, y0 - 0.95);
}
const CREAM: Finish = { kind: METAL, a: "#ddd2a8" };
const MESH: Finish = { kind: GOLD, a: "#c9bb82", w: 0.62, h: 9 };

const circleLike = (ring: Point[], x: number, z: number, s: number) =>
  ring.map(([u, v]): Point => [x + (u - x) * s, z + (v - z) * s]);

/** Dark boards with the name of the mall and tall pictures, one texture. */
class Posters {
  private position: number[] = [];
  private uv: number[] = [];
  /** Tiles 0 and 1 are the name boards, 2 to 4 the pictures. */
  add(q: THREE.Vector3[], tile: number) {
    const [u0, u1, v0, v1] =
      tile < 2
        ? [tile / 2, (tile + 1) / 2, 0.75, 1]
        : [(tile - 2) / 3, (tile - 1) / 3, 0, 0.75];
    const uv = [u0, v0, u1, v0, u1, v1, u0, v1];
    for (const k of [0, 1, 2, 0, 2, 3]) {
      this.position.push(...q[k].toArray());
      this.uv.push(uv[k * 2], uv[k * 2 + 1]);
    }
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(this.position, 3),
    );
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    g.computeVertexNormals();
    const map = new THREE.CanvasTexture(boards());
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({
        map,
        emissiveMap: map,
        emissive: "#ffffff",
        emissiveIntensity: 0,
        roughness: 0.4,
      }),
    );
  }
}

function boards() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const c = canvas.getContext("2d");
  if (!c) return canvas;
  const fill = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  c.textAlign = "center";
  ["THE\nDUBAI MALL", "دبي مول"].forEach((text, i) => {
    fill("#1e1f22", i * 512, 0, 512, 256);
    c.fillStyle = "#e9e4d8";
    const lines = text.split("\n");
    lines.forEach((line, k) => {
      c.font = `500 ${lines.length > 1 && !k ? 26 : 50}px 'Helvetica Neue', Arial, sans-serif`;
      c.fillText(line, i * 512 + 256, lines.length > 1 ? 104 + k * 56 : 146);
    });
  });
  // Made-up pictures: a pale card, a night blue one and a warm one.
  const [w, top, h] = [1024 / 3, 256, 768];
  const looks = [
    ["#efe6cf", "#c9b68a", "#6b5d47"],
    ["#182338", "#2f7ea6", "#cfe4ea"],
    ["#d98f93", "#f3d9cf", "#7c2f3c"],
  ];
  looks.forEach(([ground, shape, ink], i) => {
    const x = i * w;
    fill(ground, x, top, w, h);
    c.save();
    c.beginPath();
    c.rect(x, top, w, h);
    c.clip();
    c.fillStyle = shape;
    for (let k = 0; k < 3; k++) {
      c.globalAlpha = 0.9 - k * 0.25;
      c.beginPath();
      c.ellipse(
        x + w * (0.5 + (k - 1) * 0.16),
        top + h * (0.4 + k * 0.1),
        w * (0.3 - k * 0.05),
        h * (0.24 - k * 0.03),
        0.5 * (i - 1) + k * 0.4,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    c.restore();
    fill(ink, x + w * 0.2, top + h * 0.82, w * 0.6, 8);
    fill(ink, x + w * 0.32, top + h * 0.86, w * 0.36, 5);
  });
  return canvas;
}

/**
 * Dubai Mall towards the fountain lake: round decks at the west end, a white
 * hollow front, flat sandstone with square lit bays, and the round hall by the
 * footbridge. Plan as mapped; heights and bay sizes estimated by eye.
 */
export const MALL_AT: Point = [300, 100];
export function dubaiMallFront(skin: THREE.Material) {
  const solid = new Solid();
  const posters = new Posters();
  terraces(solid);
  screen(solid);
  eastBow(solid);
  front(solid, posters, WEST, 0);
  front(solid, posters, EAST, 1);
  drum(solid);
  const group = new THREE.Group();
  // Drawn from the tower, placed in its own middle so that it comes in time.
  const [ox, oz] = MALL_AT;
  const lift = groundAt(0, 0) - groundAt(ox, oz);
  for (const mesh of [solid.build(skin), posters.build()]) {
    mesh.geometry.translate(-ox, lift, -oz);
    group.add(mesh);
  }
  return group;
}

/** Flat words `width` metres long, lit after dark; faces +z. */
export function lettering(text: string, width: number, color: string) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const font = "600 96px 'Helvetica Neue', Arial, sans-serif";
  if (ctx) {
    ctx.font = font;
    canvas.width = Math.ceil(ctx.measureText(text).width) + 16;
    canvas.height = 112;
    ctx.font = font;
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.fillText(text, 8, 58);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = 4;
  const height = (width * canvas.height) / canvas.width;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({
      color,
      alphaMap: map,
      alphaTest: 0.4,
      emissive: "#ffe6b8",
      emissiveIntensity: 0,
      roughness: 0.5,
      side: THREE.DoubleSide,
    }),
  );
  return mesh;
}
