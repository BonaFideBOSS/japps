import * as THREE from "three";
import type { Point } from "./kit";
import { type Finish, GLASS, GOLD, LAMP, METAL, STONE } from "./skin";
import { Solid } from "./solid";

const LACE: Finish = { kind: GOLD, a: "#c4a05c", w: 4.7, h: 2.35 };
const TRIM: Finish = { kind: METAL, a: "#c8a663", w: 2.35, h: 2.35 };
const PANE: Finish = {
  kind: GLASS,
  a: "#3f5a66",
  b: "#c2933f",
  w: 1.6,
  h: 3.6,
  fw: 0.08,
  fh: 0.12,
};

/** Dubai Frame: 150 m tall and 93 m wide, clad in etched gold steel. */
export function dubaiFrame(skin: THREE.Material) {
  const solid = new Solid();
  const [half, leg, deep, high] = [46.5, 19, 14.4, 150];
  const rim = 1.5;

  /** Upright gold panel: a plain border around the etched field. */
  const panel = (
    a: Point,
    b: Point,
    y0: number,
    y1: number,
    field: Finish = LACE,
  ) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const at = (t: number, d = 0): Point => [
      a[0] + dx * t - dz * -d,
      a[1] + dz * t + dx * -d,
    ];
    solid.finish(TRIM);
    solid.strip([at(0), at(rim)], y0, y1).strip([at(l - rim), at(l)], y0, y1);
    if (y0 > 20) solid.strip([at(rim), at(l - rim)], y0, y0 + rim);
    solid.strip([at(rim), at(l - rim)], y1 - rim, y1);
    const [u, v] = [at(rim, 0.28), at(l - rim, 0.28)];
    const low = y0 > 20 ? y0 + rim : y0;
    solid.finish(field).strip([u, v], low, y1 - rim);
    solid.finish(TRIM);
    solid
      .strip([at(rim), u], low, y1 - rim)
      .strip([v, at(l - rim)], low, y1 - rim);
    const p3 = ([x, z]: Point, y: number) => new THREE.Vector3(x, y, z);
    solid.polygon([
      p3(u, y1 - rim),
      p3(v, y1 - rim),
      p3(at(l - rim), y1 - rim),
      p3(at(rim), y1 - rim),
    ]);
    if (y0 > 20)
      solid.polygon([
        p3(at(rim), low),
        p3(at(l - rim), low),
        p3(v, low),
        p3(u, low),
      ]);
  };
  const z = deep / 2;
  const under = 139;
  for (const s of [-1, 1]) {
    const [x0, x1] = s < 0 ? [-half, -half + leg] : [half - leg, half];
    // Faces towards both cities, then the outer and inner sides with their
    // tall strip of glass in front of the lifts.
    panel([x0, z], [x1, z], 0, under);
    panel([x1, -z], [x0, -z], 0, under);
    for (const [x, sign, top] of [
      [s < 0 ? x0 : x1, s, high],
      [s < 0 ? x1 : x0, -s, under],
    ]) {
      const g = 2.6;
      const [a, b]: Point[] = [
        [x, z * sign],
        [x, -z * sign],
      ];
      panel(a, [x, g * sign], 0, top);
      panel([x, -g * sign], b, 0, top);
      solid.finish(PANE).strip(
        [
          [x - sign * 0.5, g * sign],
          [x - sign * 0.5, -g * sign],
        ],
        0,
        top,
      );
    }
  }
  // The bridge: etched bands above and below a run of windows.
  for (const s of [-1, 1]) {
    const [a, b]: Point[] = [
      [-half * s, z * s],
      [half * s, z * s],
    ];
    panel(a, b, under, 143);
    panel(a, b, 146.6, high);
    solid.finish({ ...PANE, h: 3.6, fh: 0.05 }).strip(
      [
        [a[0], a[1] - s * 0.4],
        [b[0], b[1] - s * 0.4],
      ],
      143,
      146.6,
    );
  }
  const slab: Point[] = [
    [-half, -z],
    [-half, z],
    [half, z],
    [half, -z],
  ];
  const span: Point[] = [
    [-half + leg, -z],
    [-half + leg, z],
    [half - leg, z],
    [half - leg, -z],
  ];
  solid.finish(LACE).cap(span, under, true);
  // The glass floor in the middle of the bridge.
  solid.finish({ ...PANE, b: "#8d6a2c" }).cap(
    [
      [-12.5, -2],
      [-12.5, 2],
      [12.5, 2],
      [12.5, -2],
    ],
    under - 0.05,
    true,
  );
  solid
    .finish({ kind: METAL, a: "#a9905e", w: 4.7, h: 4.7 })
    .cap(slab, high - 0.7);
  const hall: Finish = {
    kind: GLASS,
    a: "#4b6470",
    b: "#cfa04c",
    w: 2.35,
    h: 5,
    fw: 0.08,
    fh: 0.08,
  };
  // Low museum between the legs, a gold roof plate over glass walls.
  const low: Point[] = [
    [-35, -13],
    [-35, 15],
    [35, 15],
    [35, -13],
  ];
  solid.finish(hall).wall(low, -1, 8.6, 2);
  solid.finish(TRIM);
  solid.box(74, 1.4, 32, 0, 8.6, 1);
  for (let i = -5; i <= 5; i++) solid.box(0.5, 8.6, 0.5, i * 6.6, 0, 16.4);
  // Forecourt with steps and lit edges.
  const paving: Finish = { kind: STONE, a: "#d8cfbd", w: 1.2, h: 1.2 };
  solid.finish(paving).box(108, 1.7, 46, 0, -1.5, 1);
  solid
    .finish({ kind: LAMP, a: "#e8dcc0", b: "#ffcf80" })
    .box(108.1, 0.12, 46.1, 0, -0.1, 1);

  const group = new THREE.Group();
  group.add(solid.build(skin));
  group.rotation.y = -Math.atan2(27.1, 69.2);
  return group;
}
