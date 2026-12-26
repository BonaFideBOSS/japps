// The mosque on the square of Al Fahidi: a cream hall under a ribbed dome, a
// porch of five pointed arches over wide steps, a slender minaret. The outline
// is the map's; heights are measured on street frames, the minaret against the
// view across the creek.
import * as THREE from "three";
import { Model, metal, paint, turned, type Vec, weave } from "./coat";
import type { Point } from "./kit";
import { dress } from "./marina-walk-skin";
import { CONCRETE, FLOOR, SLABS } from "./old-fahidi";
import { lay } from "./old-ground";
import { arched, bench, DARK, OLD, shadeOf, slab, WOOD } from "./old-kit";

/** Middle of the porch in the plan, and the way it looks. */
const PORCH: Point = [54.6, -110.3];
const TURN = 1.774;
const AT: Point = [OLD[0] + PORCH[0], OLD[1] + PORCH[1]];

const CREAM = "#dfcfa6";
const wall = paint(CREAM, 0.75);
const trim = paint("#e8dbb8", 0.75);
const shade = paint(shadeOf(CREAM, 0.72), 0.5);
const dark = paint("#8f846b", 0.4);
const pierced = weave("#efe8d2", "#8d8062", 0.24, 0.6);
const door = paint("#7a241d", 0.4);
const roof = paint("#cfc6ae", 0.2);

/** Pointed arch as a path from its right foot to its left one. */
const pointed = (
  x: number,
  w: number,
  y: number,
  spring: number,
  rise: number,
) => {
  const list: Point[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 5 - 1;
    const k = Math.abs(t);
    list.push([x - (t * w) / 2, y + spring + rise * (1 - k ** 1.8) ** 0.8]);
  }
  return [[x + w / 2, y] as Point, ...list, [x - w / 2, y] as Point];
};

/** A wall from x0 to x1 with pointed openings in it. */
function pierce(
  m: Model,
  [x0, x1, y0, y1]: [number, number, number, number],
  holes: Point[][],
  z: number,
  depth: number,
) {
  const v = (p: Point[]) => p.map(([a, b]) => new THREE.Vector2(a, b));
  const s = new THREE.Shape(
    v([
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ]),
  );
  for (const h of holes) s.holes.push(new THREE.Path(v(h)));
  m.add(
    new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }).translate(
      0,
      0,
      z,
    ),
    wall,
  );
}

export function fahidiMosque() {
  const m = new Model(260);
  const [ox, oz] = PORCH;
  const plan = (list: Point[]) => list.map(([x, z]): Point => [x - ox, z - oz]);
  // Low rooms round the hall, as the map outlines them.
  m.solid(
    plan([
      [22.9, -93.2],
      [27.3, -76.4],
      [38, -78.6],
      [57.4, -79.5],
      [53.3, -100.4],
      [49.2, -99.6],
      [45.4, -118],
      [32.1, -115.9],
      [21.3, -118.5],
      [16.6, -109.2],
      [14.3, -107.4],
      [16.5, -96.5],
    ]),
    -0.8,
    5.5,
    wall,
    roof,
  );
  // From here on x runs along the porch, left to right, and z out to the square.
  m.at(0, 0, 0, TURN, () => {
    m.box([0, -0.5, -15], [24, 8.1, 22], wall);
    m.box([0, 7.6, -15], [24.4, 0.3, 22.4], trim);
    // Five wide steps in front of the porch and round to the tree.
    for (let i = 0; i < 5; i++) {
      const g = i * 0.42;
      const top = FLOOR + 0.8 - i * 0.16;
      m.box(
        [-5.5, top - 1.2, 0.2 + g / 2],
        [30 + g * 2, 1.2, 6.6 + g],
        CONCRETE,
      );
      const [w, d] = [(30 + g * 2) / 2, (6.6 + g) / 2];
      const z = 0.2 + g / 2;
      m.plate(
        {
          y: top + 0.02,
          p: [
            [-5.5 - w, z - d],
            [-5.5 + w, z - d],
            [-5.5 + w, z + d],
            [-5.5 - w, z + d],
          ],
        },
        SLABS,
      );
    }
    const y = FLOOR + 0.84;
    const bays = [-7.6, -3.8, 0, 3.8, 7.6];
    const holes = bays.map((x, i) =>
      pointed(x, 2.95, i % 4 ? y - 0.05 : y + 1.55, i % 4 ? 3.1 : 1.6, 1.35),
    );
    pierce(m, [-9.5, 9.5, y, 7.1], holes, -0.55, 0.55);
    for (const x of [-7.6, 7.6])
      slab(m, x - 1.5, x + 1.5, y + 1.5, y + 4.5, -0.3, pierced);
    // Hood over every arch, a moulding along the top.
    for (const x of bays) {
      m.box([x, 5.95, 0.16], [3.5, 0.12, 0.34], trim);
      for (const s of [-1, 1])
        m.box([x + s * 1.66, 4.1, 0.14], [0.2, 1.9, 0.3], trim);
    }
    m.box([0, 6.75, 0.14], [19.6, 0.45, 0.9], trim);
    m.box([0, 7.1, -1.9], [19.4, 0.2, 4.8], roof);
    for (const s of [-1, 1]) m.box([s * 9.3, y, -2.4], [0.4, 6.4, 4], wall);
    // Behind the arches: a shaded wall with three doors.
    slab(m, -9.2, 9.2, y, 7, -3.94, shade);
    m.plate(
      {
        y: y + 0.03,
        p: [
          [-9.2, -4],
          [9.2, -4],
          [9.2, 0],
          [-9.2, 0],
        ],
      },
      paint("#b08f6e", 0.4),
    );
    for (const x of [-3.8, 0, 3.8]) {
      arched(m, x, y, 2.4, 4.4, -3.9, dark, 0.7);
      slab(m, x - 0.75, x + 0.75, y, y + 2.5, -3.86, door);
    }
    // The southern wing: six small arches with a window in each.
    m.at(-21.3, 0, -3.25, 0.03, () => {
      for (let i = 0; i < 6; i++) {
        const x = -8.4 + i * 3.2;
        arched(
          m,
          x,
          y + (i === 3 ? 0 : 1.1),
          2.3,
          i === 3 ? 4 : 2.9,
          0.04,
          i === 3 ? shade : dark,
          0.6,
        );
        if (i === 3) slab(m, x - 0.8, x + 0.8, y, y + 2.4, 0.08, DARK);
        else slab(m, x - 0.35, x + 0.35, y + 1.5, y + 2.6, 0.08, DARK);
      }
      m.box([0, 5.35, 0], [21, 0.32, 0.6], trim);
    });
    // Dome on a drum of small windows, with a flute for every rib.
    const D: Vec = [0, 7.6, -18];
    turned(
      m,
      D,
      [
        [5.4, 0],
        [5.4, 1.3],
        [5.9, 1.4],
        [5.9, 1.75],
      ],
      trim,
      24,
    );
    const lobes = 20;
    m.sheet(
      lobes * 3,
      9,
      (u, v): Vec => {
        const a = -u * Math.PI * 2;
        const t = v * Math.PI * 0.5;
        const r = 5.75 * Math.cos(t) ** 0.72 * (1 + 0.1 * Math.sin(t * 2));
        const k =
          1 -
          0.055 *
            (1 - Math.abs(Math.sin((u * lobes * Math.PI) % Math.PI))) ** 2 *
            Math.cos(t);
        return [
          D[0] + Math.cos(a) * r * k,
          D[1] + 1.7 + Math.sin(t) * 4.6,
          D[2] + Math.sin(a) * r * k,
        ];
      },
      trim,
    );
    const gold = metal("#c9a951", 0.5);
    turned(
      m,
      [D[0], D[1] + 6.2, D[2]],
      [
        [0.3, 0],
        [0.12, 0.3],
        [0.24, 0.6],
        [0.06, 0.9],
        [0.05, 1.5],
      ],
      gold,
      8,
    );
    m.add(
      new THREE.TorusGeometry(0.42, 0.07, 5, 16, 5.2)
        .rotateZ(2.1)
        .translate(D[0], D[1] + 8.1, D[2]),
      gold,
    );
    m.fine = true;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      m.box(
        [D[0] + Math.sin(a) * 5.36, D[1] + 0.3, D[2] + Math.cos(a) * 5.36],
        [0.6, 0.85, 0.16],
        DARK,
        a,
      );
    }
    m.fine = false;
    // Minaret: a square foot, a slim eight-sided shaft, balcony and lantern.
    const [mx, mz] = [7.6, -20.5];
    m.box([mx, -0.5, mz], [3, 10, 3], wall);
    m.box([mx, 9.3, mz], [3.3, 0.35, 3.3], trim);
    turned(
      m,
      [mx, 9.6, mz],
      [
        [1.35, 0],
        [1.2, 0.6],
        [1.16, 15.2],
        [1.35, 15.5],
        [2.05, 16.7],
        [2.05, 17.6],
        [1.95, 17.65],
        [1.95, 16.9],
        [0.95, 16.9],
        [0.92, 20.4],
        [1.25, 20.7],
        [1.25, 21],
        [0.75, 21.1],
        [0.95, 21.9],
        [0.62, 22.9],
        [0.1, 23.8],
      ],
      wall,
      8,
    );
    turned(
      m,
      [mx, 33.3, mz],
      [
        [0.1, 0],
        [0.18, 0.3],
        [0.04, 0.6],
        [0.04, 1.6],
      ],
      gold,
      6,
    );
    m.fine = true;
    for (let k = 0; k < 4; k++)
      m.at(mx, 0, mz, (k * Math.PI) / 2 + Math.PI / 8, () => {
        slab(m, -0.24, 0.24, 11, 24, 1.12, dark);
        arched(m, 0, 26.8, 0.5, 2.6, 0.9, DARK, 0.2, 4);
      });
    // Pillars inside the porch, small teeth below its moulding.
    for (const x of [-5.7, -1.9, 1.9, 5.7]) {
      m.box([x, y, -2.2], [0.42, 4, 0.42], trim);
      m.box([x, y + 3.6, -2.2], [0.7, 0.5, 0.7], trim);
    }
    for (let x = -9.4; x < 9.5; x += 0.47)
      m.box([x, 6.55, 0.3], [0.2, 0.2, 0.42], trim);
    m.box([-12.4, y, 0.8], [0.9, 2.2, 0.9], paint("#cdb891", 0.4));
    bench(m, -11, -0.6, 0, WOOD);
    // Round seat of concrete about the tree.
    m.box([-17.5, y, 1], [3.4, 0.55, 2.8], CONCRETE);
    m.fine = false;
  });
  // Arches of the wall to the lane under the sails.
  m.at(38.2 - ox, 0, -76.9 - oz, 0.14, () => {
    for (let i = 0; i < 4; i++) {
      const x = 2.6 + i * 4.7;
      arched(m, x, 0.9, 2.9, 4, 0.25, i === 0 ? dark : pierced, 0.8);
      for (const s of [-1, 1])
        m.box([x + s * 1.75, 0, 0.3], [0.4, 5.2, 0.8], wall);
      m.box([x, 4.9, 0.4], [4.1, 0.66, 0.9], trim);
    }
    slab(m, 0.9, 4.2, 0.2, 2.5, 0.72, paint("#7d2b22", 0.4));
  });
  return lay(dress(m.build()), AT);
}
export const MOSQUE_AT = AT;
