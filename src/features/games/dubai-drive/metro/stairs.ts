// Ways up to a footbridge that are no entrance building: a tower of lifts and
// stairs in grey panels, and an open stair under a sloping roof. Both stand on
// the ground in their middle with the foot at +x; the footbridge has its floor
// at height h. After Mall of the Emirates station.
import {
  lamp,
  Model,
  metal,
  paint,
  panels,
  rect,
  type Vec,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";

const PANELS = panels("#b1b7bd", 1.45, 1.5, 0, 0.1);
const LID = paint("#a9abab");
const WALL = panels("#dcdbd5", 1.45, 1.5, 0, 0.35);
const DARK = paint("#22272b");
const NAVY = lamp("#1f3f63", 0.5);
const LETTERS = lamp("#f0f3f5", 0.9);
const AMBER = lamp("#f0a01e", 0.9);
const STONE = paint("#b7b1a5");
const STEEL = metal("#8f9a92", 0.25);
const RAIL = metal("#aeb7b1", 0.3);
const TREAD = paint("#87918a", 0.2);
const NOSE = paint("#d9a02a", 0.35);
const ROOF = metal("#9aa1a8", 0.15);
const SOFFIT = lamp("#d8d6c8", 0.55);

/** Metres from the floor of the bridge to the top of the tower. */
const ABOVE = 5.6;

/** Closed box over a white ground floor with doors and broad steps. */
export function liftTower(l: number, w: number, h: number) {
  const m = new Model(500);
  const foot = 0.62;
  const head = 3.7;
  m.solid(rect(l, w), foot + head, h + ABOVE, PANELS, LID);
  m.solid(rect(l - 0.8, w - 0.8), -0.8, foot + head, WALL, LID);
  // Roof over the doors with a blue band that bears the name.
  m.box([l / 2 - 0.4, foot + head - 0.35, 0], [3.4, 1.15, w + 2], WALL);
  m.box([l / 2 + 1.31, foot + head - 0.35, 0], [0.06, 0.5, w + 2.04], NAVY);
  for (const [z, wide] of [
    [-0.9, 2],
    [1.1, 1.5],
  ])
    m.box([l / 2 + 1.35, foot + head - 0.2, z], [0.03, 0.18, wide], LETTERS);
  for (const z of [-1.7, 1.7]) {
    m.box([l / 2 - 0.42, foot, z], [0.1, 2.5, 1.9], DARK);
    m.box([l / 2 - 0.36, foot + 2.55, z], [0.05, 0.3, 1.5], AMBER);
  }
  for (let k = 0; k < 4; k++)
    m.box(
      [l / 2 + 0.4 - k * 0.2, -0.5, 0],
      [4.4 - k * 0.9, 0.5 + (k + 1) * 0.155, w + 3.4 - k * 0.6],
      STONE,
    );
  m.fine = true;
  // Ladder on the roof side and a rail over the top.
  for (const z of [-0.25, 0.25])
    m.bar(
      [
        [-l / 2 - 0.2, h + 3, z],
        [-l / 2 - 0.2, h + ABOVE + 0.9, z],
        [-l / 2 + 0.5, h + ABOVE + 0.9, z],
        [-l / 2 + 0.5, h + ABOVE, z],
      ],
      0.035,
      RAIL,
    );
  for (let y = h + 3.2; y < h + ABOVE; y += 0.35)
    m.box([-l / 2 - 0.2, y, 0], [0.04, 0.04, 0.5], RAIL);
  m.fine = false;
  return m;
}

/** Two lanes of steps between steel cheeks, a roof that climbs with them. */
export function openStair(l: number, w: number, h: number) {
  const m = new Model(260);
  const foot = l / 2 - 0.4;
  const top = -l / 2 + 1.6;
  const n = Math.round(h / 0.17);
  const wide = w - 0.5;
  /** Height of the flight at x. */
  const rise = (x: number) =>
    h * Math.min(Math.max((foot - x) / (foot - top), 0), 1);
  // Treads and risers in one ribbon from the pavement to the landing.
  const ribbon: Point[] = [[foot + 0.02, 0]];
  for (let k = 0; k < n; k++) {
    const y = (h * (k + 1)) / n;
    ribbon.push([foot - ((foot - top) * k) / n, y]);
    ribbon.push([foot - ((foot - top) * (k + 1)) / n, y]);
  }
  ribbon.push([-l / 2 - 0.6, h]);
  m.sheet(
    1,
    ribbon.length - 1,
    (u, v): Vec => {
      const [x, y] = ribbon[Math.round(v * (ribbon.length - 1))];
      return [x, y, (0.5 - u) * wide];
    },
    TREAD,
  );
  const line = (lift: number, z: number): Vec[] => [
    [foot + 0.3, Math.max(lift, 0), z],
    [foot, lift, z],
    [top, h + lift, z],
    [-l / 2 - 0.6, h + lift, z],
  ];
  const beam = (path: Vec[], high: number, thick: number) =>
    m.run(
      path,
      [
        [-thick / 2, 0],
        [thick / 2, 0],
        [thick / 2, high],
        [-thick / 2, high],
        [-thick / 2, 0],
      ],
      STEEL,
    );
  for (const s of [-1, 1]) beam(line(-0.45, (s * (w - 0.24)) / 2), 1.5, 0.24);
  // Underside of the flight and the supports below the landing.
  m.sheet(
    1,
    3,
    (u, v): Vec => {
      const [x, y] = line(-0.42, 0)[Math.round(v * 3)];
      return [x, y, (u - 0.5) * wide];
    },
    STEEL,
  );
  for (const z of [-1, 1])
    m.box([top + 1.4, -0.6, z * (w / 2 - 0.5)], [0.4, h * 0.88, 0.4], STEEL);
  // The roof runs on over the foot, where its front edge bears the sign.
  const high = 2.9;
  const eaves: Vec[] = [
    [foot + 0.9, high - 0.1, 0],
    [foot - 1.2, high + 0.55, 0],
    [top, h + high, 0],
    [-l / 2 - 0.4, h + high, 0],
  ];
  const half = w / 2 + 0.35;
  m.run(
    eaves,
    [
      [half, 0],
      [half, 0.28],
      [-half, 0.28],
      [-half, 0],
    ],
    ROOF,
  );
  m.run(
    eaves,
    [
      [-half, 0],
      [half, 0],
    ],
    SOFFIT,
  );
  m.box([foot + 0.95, high - 0.28, 0], [0.12, 0.95, half * 2], DARK);
  m.box([foot + 1.02, high - 0.05, 1.7], [0.03, 0.5, 0.5], AMBER);
  m.box([foot + 1.02, high + 0.18, 0.1], [0.03, 0.2, 1.9], LETTERS);
  m.box([foot + 1.02, high - 0.06, 0.25], [0.03, 0.16, 1.5], LETTERS);
  // Struts lean against each other between the cheeks and the roof.
  const bays = 4;
  for (const s of [-1, 1])
    for (let k = 0; k < bays; k++) {
      const x = foot - 0.3 - ((foot - top) * k) / bays;
      const step = (foot - top) / bays;
      const z = (s * (w - 0.24)) / 2;
      for (const lean of [0.42, -0.42])
        m.bar(
          [
            [x - step / 2, rise(x - step / 2) + 0.9, z],
            [
              x - step / 2 + lean * step,
              rise(x - step / 2 + lean * step) + high + 0.1,
              z,
            ],
          ],
          0.1,
          STEEL,
          4,
        );
    }
  m.fine = true;
  // Yellow edges of the steps; handrails along the cheeks and in the middle.
  for (let k = 0; k < n; k++) {
    const x = foot - ((foot - top) * k) / n;
    const y = (h * (k + 1)) / n;
    m.sheet(
      1,
      1,
      (u, v): Vec => [x + 0.012 - v * 0.09, y + 0.012, (0.5 - u) * wide],
      NOSE,
    );
    m.sheet(
      1,
      1,
      (u, v): Vec => [x + 0.014, y - 0.05 + v * 0.06, (0.5 - u) * wide],
      NOSE,
    );
  }
  for (const [z, lift] of [
    [-w / 2 + 0.36, 0.95],
    [w / 2 - 0.36, 0.95],
    [-0.12, 0.95],
    [0.12, 0.95],
    [-0.12, 0.6],
    [0.12, 0.6],
  ])
    m.bar(line(lift, z).slice(1), 0.03, RAIL, 5);
  for (let k = 0; k <= 6; k++) {
    const x = foot - ((foot - top) * k) / 6;
    for (const z of [-0.12, 0.12])
      m.blade([x, rise(x), z], 0.05, 0.95, 0, RAIL);
  }
  m.fine = false;
  return m;
}
