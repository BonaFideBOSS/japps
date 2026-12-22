import * as THREE from "three";
import type { Point } from "./kit";
import { type Finish, GLASS, LAMP, METAL, STONE } from "./skin";
import { circle, grow, Solid } from "./solid";

const SILVER: Finish = { kind: METAL, a: "#ccd3d8", w: 3, h: 4.2 };
const BANDS: Finish = {
  kind: GLASS,
  a: "#2c5878",
  b: "#cfd6da",
  w: 1.5,
  h: 4.2,
  fw: 0.07,
  fh: 0.4,
};
const CLEAR: Finish = {
  kind: GLASS,
  a: "#2f5a74",
  b: "#d8dde0",
  w: 1.6,
  h: 2.1,
  fw: 0.07,
  fh: 0.07,
};

const between = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/**
 * Emirates Towers: equilateral prisms cut by one steep plane that climbs from
 * a side to the opposite corner, where a round shaft carries the mast.
 */
export function emiratesTower(
  ring: Point[],
  towards: number,
  low: number,
  high: number,
  tip: number,
  skin: THREE.Material,
) {
  const solid = new Solid();
  // Corner 0 is the high one; walls run in the order that faces outwards.
  const first = ring.reduce(
    (best, p, i) => (p[0] * towards > ring[best][0] * towards ? i : best),
    0,
  );
  const [top, b, c] = [0, 1, 2].map((i) => ring[(first + i) % 3]);
  const foot = between(b, c, 0.5);
  const reach = distance(top, foot);
  const rise = (x: number, z: number) =>
    low +
    (((x - foot[0]) * (top[0] - foot[0]) + (z - foot[1]) * (top[1] - foot[1])) /
      reach ** 2) *
      (high - low);
  const side = distance(b, c);
  const base = 57;
  const shoulder = low - 33;

  /** One face from p to q: silver margins with banded glass between them. */
  const face = (
    p: Point,
    q: Point,
    from: number,
    to: typeof rise | number,
    inP = 4.2,
    inQ = 4.2,
  ) => {
    const l = distance(p, q);
    const [u, v] = [between(p, q, inP / l), between(p, q, 1 - inQ / l)];
    solid.finish(SILVER);
    solid.strip([p, u], from, to).strip([v, q], from, to);
    solid.finish(BANDS).strip([u, v], from, to);
  };
  // The high corner is cut away between base and shoulder.
  const cut = 9;
  const [cb, cc] = [between(top, b, cut / side), between(top, c, cut / side)];
  face(cb, b, base, shoulder, 1.2);
  face(c, cc, base, shoulder, 4.2, 1.2);
  solid.finish(CLEAR).strip([cc, cb], base, shoulder);
  face(top, b, shoulder, rise);
  face(c, top, shoulder, rise);
  solid.finish(SILVER).cap([top, cb, cc], shoulder, true);

  // The low side is split by a rounded bay of glass that runs its full height.
  const bay = 5;
  const [m0, m1] = [
    between(b, c, 0.5 - bay / side),
    between(b, c, 0.5 + bay / side),
  ];
  face(b, m0, base, rise, 4.2, 1.1);
  face(m1, c, base, rise, 1.1, 4.2);
  const out: Point = [(foot[0] - top[0]) / reach, (foot[1] - top[1]) / reach];
  const bow = Array.from({ length: 11 }, (_, i): Point => {
    const t = i / 10;
    const p = between(m0, m1, t);
    const d = Math.sin(t * Math.PI) ** 0.7 * 3.4;
    return [p[0] + out[0] * d, p[1] + out[1] * d];
  });
  solid.finish(CLEAR).strip(bow, base, low + 5.5);
  solid.finish(SILVER).cap(bow, low + 5.5);
  solid.strip([m1, m0], low - 1, low + 5.5);

  // Louvred plant floors.
  const louvre: Finish = {
    kind: GLASS,
    a: "#3a4046",
    b: "#8d959a",
    w: 6,
    h: 0.6,
    fw: 0.02,
    fh: 0.45,
  };
  solid.finish(louvre);
  for (const y of [base, low * 0.62, shoulder])
    for (const [p, q] of [
      [y < shoulder ? cb : top, b],
      [b, m0],
      [m1, c],
      [c, y < shoulder ? cc : top],
    ]) {
      const n = grow([p, q, [0, 0]], 0.14);
      solid.strip([n[0], n[1]], y, y + 4.2);
    }

  // Sloping roof: a silver border around glass, on the cutting plane.
  const lift = (p: Point, d = 0) =>
    new THREE.Vector3(p[0], rise(...p) + d, p[1]);
  const inner = grow([top, b, c], -4.4);
  const three = [top, b, c];
  solid.finish(SILVER);
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    solid.polygon(
      [three[i], three[j], inner[j], inner[i]]
        .reverse()
        .map((p) => lift(p))
        .reverse(),
    );
  }
  const along = (p: Point): [number, number] => [
    (p[0] * (c[0] - b[0]) + p[1] * (c[1] - b[1])) / side,
    distance(p, foot) * 1.4,
  ];
  solid.finish({ ...CLEAR, h: 4.2 }).polygon(
    inner.map((p) => lift(p, -0.5)),
    inner.map(along),
  );
  // Upstand that hides the drop to the glass.
  solid.finish(SILVER).wall(inner, (x, z) => rise(x, z) - 0.5, rise, 2);

  // Round shaft at the high corner, then the tapering mast.
  const axis = between(top, foot, 0.2);
  const v = (y: number) => new THREE.Vector3(axis[0], y, axis[1]);
  const crown = high + 9;
  solid.finish(CLEAR).wall(circle(4.6, 28, ...axis), shoulder, crown - 3);
  solid.finish(SILVER).wall(circle(4.9, 28, ...axis), crown - 3, crown);
  solid.cap(circle(4.9, 28, ...axis), crown);
  const mast = tip - crown;
  solid.finish({ kind: METAL, a: "#e2e5e6" });
  solid.beam(v(crown), v(crown + mast * 0.42), 1.9, 14, 1.6);
  solid.beam(v(crown + mast * 0.42), v(crown + mast * 0.8), 1.1, 12, 0.8);
  solid.beam(v(crown + mast * 0.8), v(tip), 0.45, 8, 0.12);
  for (const t of [0.42, 0.8])
    solid
      .wall(
        circle(2.1 - t, 14, ...axis),
        crown + mast * t - 0.8,
        crown + mast * t + 0.4,
      )
      .cap(circle(2.1 - t, 14, ...axis), crown + mast * t + 0.4);
  solid
    .finish({ kind: LAMP, a: "#ffffff", b: "#ff3a20" })
    .beam(v(tip - 0.6), v(tip), 0.35);
  // Free-standing column in the cut corner.
  const post = between(top, foot, 0.075);
  solid.finish(SILVER).wall(circle(1.9, 20, ...post), 0, shoulder);

  // Below the first plant floor three stone-clad piers frame a glass atrium.
  const granite: Finish = { kind: STONE, a: "#a9a6a1", w: 1.5, h: 1.05 };
  const hall = grow([top, b, c], -3.2);
  solid.finish({ ...CLEAR, a: "#3b5c68", w: 2, h: 4 }).wall(hall, 0, base, 2);
  solid.finish(SILVER).cap([top, b, c], base, true);
  for (const [p, q, r] of [
    [b, c, top],
    [c, top, b],
    [top, b, c],
  ]) {
    const w = p === top ? 7 : 11;
    const pier = [
      p,
      between(p, q, w / side),
      between(between(p, q, w / side), between(p, r, w / side), 0.5),
      between(p, r, w / side),
    ];
    solid.finish(granite).wall(pier, -1.5, 22, 2);
    solid.finish(SILVER).wall(pier, 22, base, 2);
  }
  // Stepped plinth.
  for (const [d, y] of [
    [7, 1],
    [5.5, 1.6],
  ]) {
    const step = grow([top, b, c], d);
    solid.finish(granite).wall(step, -1.5, y, 2).cap(step, y);
  }
  const canopy = grow([top, b, c], 4.2);
  solid
    .finish(SILVER)
    .wall(canopy, 9.4, 10.2, 2)
    .cap(canopy, 10.2)
    .cap(canopy, 9.4, true);

  const group = new THREE.Group();
  group.add(solid.build(skin));
  return group;
}
