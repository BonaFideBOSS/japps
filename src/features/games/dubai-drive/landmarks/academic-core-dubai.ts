// University of Dubai: a drum clad in slats, a tall bronze wall round a court
// and two wings under roofs that swing down over the car park.
// After photographs by the engineers of its roofs and an aerial picture.
import * as THREE from "three";
import {
  area,
  circle,
  ground,
  LIGHT,
  PLANT,
  place,
  ROOF,
  signs,
} from "./academic-core-kit";
import { fabric, finned, louvres, type Model, paint, type Vec } from "./coat";
import type { Point } from "./kit";

const MIDDLE: Point = [717, 584];
const LEVEL = ground(684, 612);
const RENDER = paint("#e3e0d8", 0.35);
const SLATS = finned("#d9d8d2", "#5d7d8f", 3.2, 0.62);
const BRONZE = louvres("#8d7450", 1.6, 5);
const PANES = finned("#d5d6d2", "#5f8a90", 2.4, 2.3);
const CLOTH = fabric("#cdc6b7", 0.3);
const TUBE = paint("#dcdbd6", 0.3);

const polar = (r: number, degrees: number): Point => {
  const a = (degrees * Math.PI) / 180;
  return [MIDDLE[0] + Math.cos(a) * r, MIDDLE[1] + Math.sin(a) * r];
};
const arc = (r: number, from: number, to: number, n: number): Point[] =>
  Array.from({ length: n + 1 }, (_, i) =>
    polar(r, from + ((to - from) * i) / n),
  );

/** Upright wall over a line of points. */
const curtain = (
  m: Model,
  path: Point[],
  [y0, y1]: Point,
  finish: Parameters<Model["sheet"]>[3],
) =>
  m.sheet(
    path.length - 1,
    1,
    (u, v) => {
      const [x, z] = path[Math.round(u * (path.length - 1))];
      return [x, LEVEL + y0 + (y1 - y0) * v, z];
    },
    finish,
  );

function drum(m: Model) {
  const outer = arc(84, 180, 126, 16);
  const inner = arc(45, 126, 180, 10);
  const ring = [...outer, ...inner];
  m.tower(
    [
      { y: LEVEL - 4, p: ring },
      { y: LEVEL + 19, p: ring },
    ],
    RENDER,
    ROOF,
  );
  // Slats hang before the glass from the second floor to above the roof.
  curtain(m, arc(85.4, 180.5, 127, 16), [6.2, 20.6], SLATS);
  curtain(m, arc(84.15, 176, 150, 4), [0.4, 4.6], PANES);
  curtain(m, arc(84.15, 141, 133, 2), [0.4, 4.6], PANES);
  for (const y of [6.2, 20.6]) {
    const [a, b] = [arc(84, 180.5, 127, 16), arc(85.6, 180.5, 127, 16)];
    m.sheet(
      16,
      1,
      (u, v) => {
        const k = Math.round(u * 16);
        const [x, z] = v ? b[k] : a[k];
        return [x, LEVEL + y, z];
      },
      TUBE,
    );
  }
  m.fine = true;
  for (let i = 0; i <= 26; i++) {
    const [x, z] = polar(85.7, 180.5 - (i * 53.5) / 26);
    m.box([x, LEVEL + 6.2, z], [0.14, 15, 0.14], TUBE);
  }
  for (const [r, a, w, d] of [
    [70, 170, 12, 8],
    [62, 150, 14, 9],
    [72, 137, 10, 8],
    [56, 168, 6, 5],
  ]) {
    const [x, z] = polar(r, a);
    m.box([x, LEVEL + 19, z], [w, 2.4, d], PLANT, 0.6);
  }
  m.fine = false;
}

/** The tall wall that winds round the court. */
function spiral(m: Model) {
  const [out, inn] = [arc(45, 184, 8, 30), arc(42.5, 184, 8, 30)];
  curtain(m, out, [-2, 22], BRONZE);
  curtain(m, inn, [-2, 22], PANES);
  m.sheet(
    30,
    1,
    (u, v) => {
      const k = Math.round(u * 30);
      const [x, z] = v ? out[k] : inn[k];
      return [x, LEVEL + 22, z];
    },
    ROOF,
  );
  curtain(m, arc(39.5, 176, 12, 26), [0, 4.4], PANES);
  m.sheet(
    26,
    1,
    (u, v) => {
      const [x, z] = polar(39.2 + v * 3.4, 176 - 164 * u);
      return [x, LEVEL + 4.5, z];
    },
    RENDER,
  );
  // Low wall round the pool, open to the drive in the north-west.
  curtain(m, arc(60, -128, 6, 20), [-2, 3], RENDER);
  area(m, circle(MIDDLE, 32, 24), 0.12, LIGHT);
}

/** A wing: glass on both sides, white ends, and the roof that sails over it. */
function wing(
  m: Model,
  [a, b, c, d]: [Point, Point, Point, Point],
  tip: [Point, Point],
) {
  const ring = [a, b, c, d];
  m.tower(
    [
      { y: LEVEL - 3, p: ring },
      { y: LEVEL + 14.5, p: ring },
    ],
    RENDER,
    ROOF,
  );
  for (const [p, q] of [
    [a, b],
    [d, c],
  ]) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const mid: Point = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    const n: Point = [(p[1] - q[1]) / l, (q[0] - p[0]) / l];
    const s =
      (p[0] - mid[0]) * n[0] + (p[1] - mid[1]) * n[1] > 0 ? 0.12 : -0.12;
    const at = (t: number): Point => [
      p[0] + (q[0] - p[0]) * t + n[0] * s,
      p[1] + (q[1] - p[1]) * t + n[1] * s,
    ];
    curtain(m, [at(0.04), at(0.88)], [1.2, 13.4], PANES);
  }
  curtain(
    m,
    [b, c].map(
      ([x, z]): Point => [
        x + (tip[0][0] - b[0]) * 0.004,
        z + (tip[0][1] - b[1]) * 0.004,
      ],
    ),
    [0.5, 12.5],
    PANES,
  );
  // Attic with plant rooms under the crown of the roof.
  const core = ring.map(([x, z]): Point => {
    const [u, v] = [
      (a[0] + b[0] + c[0] + d[0]) / 4,
      (a[1] + b[1] + c[1] + d[1]) / 4,
    ];
    return [u + (x - u) * 0.55, v + (z - v) * 0.55];
  });
  m.solid(core, LEVEL + 14.5, LEVEL + 18, RENDER, ROOF);
  // The roof: up over the wing, then in a long swing down to 5 m at its tip.
  const end = Math.max(ground(...tip[0]), ground(...tip[1])) + 5.4;
  const side = (from: Point, over: Point, to: Point, t: number): Point =>
    t < 0.5
      ? [
          from[0] + (over[0] - from[0]) * t * 2,
          from[1] + (over[1] - from[1]) * t * 2,
        ]
      : [
          over[0] + (to[0] - over[0]) * (t * 2 - 1),
          over[1] + (to[1] - over[1]) * (t * 2 - 1),
        ];
  const height = (t: number) => {
    const crown =
      LEVEL + 14.8 + 7 * Math.sin(Math.min(t / 0.62, 1) * Math.PI * 0.86);
    const k = Math.min(Math.max((t - 0.36) / 0.52, 0), 1);
    const drop = k * k * (3 - 2 * k);
    return crown * (1 - drop) + (end + (t > 0.88 ? (t - 0.88) * 6 : 0)) * drop;
  };
  const out = 1.12;
  const spot = (u: number, t: number): Vec => {
    const p = side(a, b, tip[0], t);
    const q = side(d, c, tip[1], t);
    const e = 0.5 + (u - 0.5) * out;
    return [p[0] + (q[0] - p[0]) * e, height(t), p[1] + (q[1] - p[1]) * e];
  };
  const bays = 10;
  m.sheet(
    6,
    bays * 2,
    (u, v) => {
      const [x, y, z] = spot(u, v);
      // Cloth bulges between the arches that carry it.
      const bay = Math.round(v * bays * 2) % 2;
      return [
        x,
        y + bay * 1.1 * Math.sin(Math.PI * Math.min(Math.max(u, 0.06), 0.94)),
        z,
      ];
    },
    CLOTH,
  );
  const line = (u: number, n = 20) =>
    Array.from({ length: n + 1 }, (_, i): Vec => {
      const [x, y, z] = spot(u, i / n);
      return [x, y - 0.35, z];
    });
  for (const u of [0, 1]) m.bar(line(u), 0.42, TUBE, 5);
  m.fine = true;
  m.bar(line(0.5), 0.3, TUBE, 5);
  for (let i = 0; i <= bays; i++) {
    const v = i / bays;
    m.bar(
      Array.from({ length: 5 }, (_, k): Vec => {
        const [x, y, z] = spot(k / 4, v);
        return [x, y - 0.3 + 0.2 * Math.sin((k / 4) * Math.PI), z];
      }),
      0.2,
      TUBE,
      4,
    );
  }
  m.fine = false;
  // Legs in the shape of a V under the low part.
  for (const u of [0.04, 0.5, 0.96])
    for (const v of [0.7, 0.86]) {
      const foot = spot(u, v + 0.02);
      const y = ground(foot[0], foot[2]);
      for (const e of [-0.055, 0.055]) {
        const top = spot(u, v + e);
        m.bar(
          [
            [foot[0], y, foot[2]],
            [top[0], top[1] - 0.4, top[2]],
          ],
          0.26,
          TUBE,
          5,
        );
      }
      m.fine = true;
      m.box([foot[0], y - 0.4, foot[2]], [2, 1, 2], paint("#4a4a4a"));
      m.fine = false;
    }
}

export function universityOfDubai() {
  const group = new THREE.Group();
  const face = polar(86.1, 163);
  group.add(
    place([730, 625], 700, (m) => {
      drum(m);
      spiral(m);
      wing(
        m,
        [
          [711, 639],
          [731, 686],
          [765, 669],
          [741, 633],
        ],
        [
          [748, 720],
          [799, 696],
        ],
      );
      wing(
        m,
        [
          [746, 632],
          [786, 662],
          [815, 620],
          [761, 599],
        ],
        [
          [838, 679],
          [862, 633],
        ],
      );
    }),
    signs([
      {
        text: "UNIVERSITY OF DUBAI",
        wide: 19,
        at: [face[0], LEVEL + 17, face[1]],
        turn: Math.atan2(
          Math.cos((163 * Math.PI) / 180),
          Math.sin((163 * Math.PI) / 180),
        ),
        color: "#1f2f5c",
      },
    ]),
  );
  return group;
}
