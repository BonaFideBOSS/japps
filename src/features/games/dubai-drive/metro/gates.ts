// Entrance buildings of the older stations: small golden pods with an arched
// front, long golden half shells, and plain boxes of glass or grey panels.
// Each stands on the ground in the middle, doors at +x; the footbridge arrives
// at -x with its floor at height h, or not at all when h is 0.

import * as THREE from "three";
import {
  facade,
  finned,
  lamp,
  Model,
  metal,
  paint,
  panels,
  rect,
  type Vec,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";
import { curve, slats } from "./classic";
import type { Pod } from "./data";
import { dmccShell } from "./dmcc-gate";
import { liftTower, openStair } from "./stairs";

export type Gate =
  | "archPod"
  | "halfShell"
  | "dmccShell"
  | "slatBox"
  | "patternBox"
  | "liftTower"
  | "openStair";

const GOLD = panels("#9c8562", 1.5, 1, 0, 0.45);
const HOOP = metal("#92928c", 0.4);
const OUTER = panels("#656662", 1.5, 1.5, 0, 0.25);
const GLASS = finned("#9fa5a6", "#10161b", 2.8, 1.1);
const PANES = facade("#30363a", "#1a2329", {
  pane: 1.7,
  storey: 1.5,
  band: 0.05,
  pier: 0.05,
  depth: 0.08,
});
const DOORS = facade("#a7acae", "#34434b", {
  pane: 1.35,
  storey: 2.9,
  band: 0.05,
  pier: 0.05,
  depth: 0.12,
});
const FRAME = metal("#8c8c86", 0.35);
const SOFFIT = panels("#7f6c57", 1.8, 1.8, 0, 0.6);
const SLATS = slats("#7b7c78", 4.6, 0.3);
const TOWER = slats("#60625f", 5, 0.26);
const WHITE = metal("#94958f", 0.15);
const LID = paint("#b9b9b3");
const DARK = paint("#202427");
const NAVY = lamp("#1c2c52", 0.6);
const LETTERS = lamp("#f0f3f5", 0.9);
const STEEL = metal("#a4a9aa", 0.3);
const RAD = Math.PI / 180;

/** Inside height that a footbridge needs above its floor. */
const HEAD = 4.1;

/** Grey frame with a leaning lintel, glass doors and a navy sign. */
function portal(m: Model, x: number, wide: number, deep = 1.5) {
  const top = 2.75;
  m.box([x - deep / 2 + 0.15, -0.1, 0], [deep, top, wide], DOORS);
  for (const s of [1, -1])
    m.box(
      [x - deep / 2 + 0.3, -0.3, s * (wide / 2 + 0.35)],
      [deep, top + 0.3, 0.7],
      FRAME,
    );
  // The lintel spreads towards the top.
  const side = new THREE.Shape();
  side.moveTo(-wide / 2 - 0.7, 0);
  side.lineTo(wide / 2 + 0.7, 0);
  side.lineTo(wide / 2 + 0.95, 1.45);
  side.lineTo(-wide / 2 - 0.95, 1.45);
  m.add(
    new THREE.ExtrudeGeometry(side, { depth: deep + 0.25, bevelEnabled: false })
      .rotateY(Math.PI / 2)
      .translate(x - deep + 0.3, top, 0),
    FRAME,
  );
  m.box([x + 0.6, top + 0.5, 0], [0.08, 0.5, wide * 0.94], NAVY);
  m.fine = true;
  m.box([x + 0.65, top + 0.65, 0], [0.04, 0.2, wide * 0.5], LETTERS);
  m.box([x + 0.65, top + 0.62, -wide * 0.42], [0.04, 0.26, 0.26], LETTERS);
  for (let k = 0; k <= 4; k++)
    m.box([x + 0.27, 0, ((k - 2) * wide) / 4], [0.06, top, 0.07], FRAME);
  m.fine = false;
}

interface Loft {
  long: number;
  /** Half width, height and lower edge of the gold in degrees, back to front. */
  wide: (t: number) => number;
  high: (t: number) => number;
  hem: (t: number) => number;
  /** Share of the height at which the shell is widest, and its draw below. */
  waist: number;
  tuck: number;
  /** Metres that the top of the front leans out. */
  lean: number;
}
const LOW = -35;

function loft(m: Model, q: Loft, from: number) {
  const point = (t: number, deg: number, grow = 0): Vec => {
    const h = q.high(t);
    const w = q.wide(t) + grow;
    const a = deg * RAD;
    const side = Math.cos(a) < 0 ? -1 : 1;
    const d = deg < 0 ? deg / LOW : deg > 180 ? (180 - deg) / LOW : 0;
    const waist = h * q.waist;
    const y =
      d > 0
        ? waist - (waist + 0.3) * d
        : waist + (h - waist + grow) * Math.sin(a);
    return [
      from + q.long * t + q.lean * t ** 3 * (y / h - 0.5),
      y,
      d > 0 ? side * w * (1 - q.tuck * d * d) : w * Math.cos(a),
    ];
  };
  const cover = (
    cols: number,
    rows: number,
    a: (t: number) => number,
    b: (t: number) => number,
    finish: typeof GOLD,
    grow = 0,
    size: [number, number] | undefined = undefined,
    end = 1,
  ) =>
    m.sheet(
      cols,
      rows,
      (u, v) =>
        point(u * end, a(u * end) + (b(u * end) - a(u * end)) * v, grow),
      finish,
      size,
    );
  return { point, cover };
}

/** Dark outer ring and light inner band round the front of a shell. */
function rings(
  m: Model,
  point: ReturnType<typeof loft>["point"],
  broad: number,
  dark: number,
) {
  const deg = (u: number) => LOW + (180 - 2 * LOW) * u;
  const at = (d: number, back: number, grow: number): Vec => {
    const [x, y, z] = point(1, d, grow);
    return [x - back, y, z];
  };
  for (const [a, b, finish] of [
    [[0.9, 0.3], [0, 0.3], OUTER],
    [[0, 0.3], [-0.12, 0.3 - dark], OUTER],
    [[-0.12, 0.3 - dark], [0.1, 0.2 - dark], DARK],
    [[0.1, 0.2 - dark], [0.35, 0.1 - dark - broad], HOOP],
    [[0.35, 0.1 - dark - broad], [1.3, 0.1 - dark - broad], HOOP],
  ] as const)
    m.sheet(
      34,
      1,
      (u, v) => at(deg(u), v ? b[0] : a[0], v ? b[1] : a[1]),
      finish,
      [24, 1],
    );
}

/** Small golden pod whose front is a round arch of glass in a grey hoop. */
export function archPod(l: number, w: number, h: number) {
  const m = new Model(700);
  const front = Math.min(Math.max(w * 0.74, 6.2), 9.2);
  const top = Math.max(h ? h + HEAD + 0.4 : 0, front + 0.8);
  const high = curve([
    [0, top * 0.84],
    [0.16, top * 0.97],
    [0.34, top],
    [0.6, top * 0.95],
    [1, front],
  ]);
  const wide = curve([
    [0, w * 0.33],
    [0.14, w * 0.43],
    [0.35, w * 0.49],
    [0.7, w * 0.49],
    [1, w * 0.47],
  ]);
  const hem = (t: number) => LOW + 62 * Math.max((t - 0.3) / 0.7, 0) ** 1.7;
  const q = {
    long: l - 1,
    wide,
    high,
    hem,
    waist: 0.36,
    tuck: 0.12,
    lean: 1.4,
  };
  const { point, cover } = loft(m, q, -l / 2 + 0.4);
  const back = (t: number) => 180 - hem(t);
  const arc = w * 1.35;
  cover(18, 18, hem, back, GOLD, 0.12, [l, arc]);
  cover(
    12,
    3,
    () => LOW,
    (t) => hem(t) + 1.5,
    GLASS,
  );
  cover(
    12,
    3,
    (t) => back(t) - 1.5,
    () => 180 - LOW,
    GLASS,
  );
  // The back is closed by a wall of slats; the bridge runs in above.
  m.sheet(
    16,
    1,
    (u, v) => {
      const [x, y, z] = point(0, LOW + (180 - 2 * LOW) * u);
      return [x, y * v - 0.3, z];
    },
    TOWER,
  );
  rings(m, point, Math.min(w * 0.07, 1), Math.min(w * 0.04, 0.5));
  // Glass set back under the hoop.
  const set = Math.min(1.6 / l, 0.14);
  m.sheet(
    22,
    2,
    (u, v) => {
      const [x, y, z] = point(1 - set, LOW + (180 - 2 * LOW) * u, -0.8);
      return [x - 0.2, Math.max(y, -0.3) * v, z * (0.3 + 0.7 * v)];
    },
    PANES,
  );
  const [x] = point(1 - set, 0);
  portal(m, x + 0.9, Math.min(w * 0.5 - 1.4, 5.4));
  return m;
}

/** Long golden leaf over barred glass, with the grey box of the lifts behind. */
export function halfShell(l: number, w: number, h: number) {
  const m = new Model(800);
  const top = Math.max(h ? h + HEAD : 0, 8.6, Math.min(w * 0.75, 11));
  const deep = Math.min(Math.max(l * 0.24, 5), 9);
  const start = -l / 2 + deep * 0.62;
  const q = {
    long: l / 2 - start - 0.8,
    wide: curve([
      [0, w * 0.44],
      [0.3, w * 0.5],
      [0.65, w * 0.47],
      [1, w * 0.36],
    ]),
    high: curve([
      [0, top * 0.98],
      [0.2, top],
      [0.55, top * 0.9],
      [0.8, top * 0.76],
      [1, Math.max(top * 0.62, 5.6)],
    ]),
    hem: curve([
      [0, 64],
      [0.12, 46],
      [0.3, 18],
      [0.48, 4],
      [0.62, 4],
      [0.78, 20],
      [0.9, 42],
      [1, 58],
    ]),
    waist: 0.26,
    tuck: 0.06,
    lean: 2.6,
  };
  const { point, cover } = loft(m, q, start);
  const back = (t: number) => 180 - q.hem(t);
  cover(28, 16, q.hem, back, GOLD, 0.2, [q.long, w * 1.45]);
  cover(
    24,
    6,
    () => LOW,
    (t) => q.hem(t) + 1.5,
    GLASS,
  );
  cover(
    24,
    6,
    (t) => back(t) - 1.5,
    () => 180 - LOW,
    GLASS,
  );
  cover(
    8,
    10,
    () => LOW + 4,
    () => 176 - LOW,
    SOFFIT,
    -0.5,
  );
  // Bars follow the fall of the shell.
  m.fine = true;
  for (let deg = LOW + 5; deg < 60; deg += 5.6)
    for (const s of [1, -1]) {
      let run: number[] = [];
      const lay = () => {
        const part = run;
        run = [];
        if (part.length < 2) return;
        m.sheet(
          part.length - 1,
          1,
          (u, v) => {
            const [x, y, z] = point(
              part[Math.round(u * (part.length - 1))],
              deg,
              0.22 * v,
            );
            return [x, y, s * z];
          },
          STEEL,
        );
      };
      for (let k = 0; k <= 20; k++)
        if (q.hem(k / 20) > deg) run.push(k / 20);
        else lay();
      lay();
    }
  m.fine = false;
  // A light edge closes the leaf towards the box.
  m.sheet(
    26,
    1,
    (u, v) => {
      const [x, y, z] = point(0, LOW + (180 - 2 * LOW) * u, 0.35);
      return [x - 0.4 + 0.9 * v, y, z];
    },
    HOOP,
  );
  rings(m, point, 0.6, 0.35);
  m.sheet(
    18,
    2,
    (u, v) => {
      const [x, y, z] = point(0.9, LOW + (180 - 2 * LOW) * u, -0.6);
      return [x, Math.max(y, -0.3) * v, z * (0.3 + 0.7 * v)];
    },
    PANES,
  );
  const [x] = point(0.93, 0);
  portal(m, x + 0.4, Math.max(Math.min(w * 0.38 - 0.9, 4.4), 2.4));

  const [a, b] = [-l / 2, -l / 2 + deep];
  const mid = (a + b) / 2;
  const half = w * 0.4;
  const plan = (d: number, z: number, dz: number) =>
    rect(d, dz).map(([p, r]): Point => [p + mid, r + z]);
  m.solid(plan(deep, half * 0.35, half * 1.3), -0.6, top + 0.5, GLASS, LID);
  m.solid(
    plan(deep + 0.3, -half * 0.65, half * 0.7),
    -0.6,
    top + 1.3,
    TOWER,
    LID,
  );
  m.box(
    [mid, top + 0.35, half * 0.35],
    [deep + 0.4, 0.4, half * 1.3 + 0.4],
    FRAME,
  );
  m.fine = true;
  for (let k = 0; k < 4; k++)
    m.box(
      [mid, top - 0.6 - k * 0.8, -half - 0.1],
      [deep * 0.7, 0.3, 0.5],
      WHITE,
    );
  m.fine = false;
  return m;
}

/** Box of dark glass and grey slats, higher towards the doors. */
export function slatBox(l: number, w: number, h: number) {
  const m = new Model(700);
  const top = Math.max(h ? h + HEAD : 0, 7);
  const rise = Math.min(l * 0.06, 1.8);
  const tower = Math.min(l * 0.24, 7);
  const [a, b] = [-l / 2 + tower, l / 2 - 1.6];
  const roof = (x: number) => top + (rise * (x - a)) / (b - a);
  const lean = 1.4;
  const profile = (g: number) => {
    const s = new THREE.Shape();
    s.moveTo(a, -0.6);
    s.lineTo(b + g, -0.6);
    s.lineTo(b + lean + g, roof(b) + g);
    s.lineTo(a, roof(a) + g);
    return s;
  };
  const slab = (
    shape: THREE.Shape,
    z: number,
    deep: number,
    finish: typeof GLASS,
  ) =>
    m.add(
      new THREE.ExtrudeGeometry(shape, {
        depth: deep,
        bevelEnabled: false,
      }).translate(0, 0, z),
      finish,
    );
  slab(profile(0), -w / 2 + 0.3, w - 0.6, GLASS);
  m.solid(
    rect(tower, w).map(([x, z]): Point => [x - l / 2 + tower / 2, z]),
    -0.6,
    top - 0.2,
    TOWER,
    LID,
  );
  // A grey frame runs over the roof and down the leaning end.
  const rim = [
    [a, roof(a) - 0.15],
    [b + lean, roof(b) - 0.15],
    [b + lean, roof(b) + 0.35],
    [a, roof(a) + 0.35],
  ];
  const post = [
    [b - 0.9, -0.6],
    [b + 0.1, -0.6],
    [b + lean + 0.1, roof(b) + 0.35],
    [b + lean - 0.9, roof(b) + 0.35],
  ];
  const outline = (p: number[][]) =>
    new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y)));
  slab(outline(rim), -w / 2 - 0.1, w + 0.2, FRAME);
  for (const z of [-w / 2 - 0.1, w / 2 - 0.5])
    slab(outline(post), z, 0.6, FRAME);
  // Broad grey bands leave windows in the lower half.
  for (const s of [1, -1]) {
    const z = s * (w / 2 - 0.12);
    for (let y = 1.1, k = 0; y < top * 0.62; y += 1.15, k++)
      for (let j = 0; j < 2; j++) {
        const cut = [0.36, 0.52, 0.3, 0.44][k % 4] + (j ? 0.12 : 0);
        const [p, q] = j
          ? [a + (b - a) * cut, b - 0.6]
          : [a, a + (b - a) * (cut - 0.1)];
        if (k === 0 && j === 0) continue;
        m.box([(p + q) / 2, y + (j ? 0 : 0.1), z], [q - p, 0.62, 0.3], WHITE);
      }
    // Doors at the side as well.
    m.box([a + 2.2, -0.1, z], [3.4, 2.7, 0.5], DOORS);
    m.box([a + 2.2, 2.6, z + s * 0.3], [4.4, 0.35, 1.2], FRAME);
  }
  m.at(0, 0, 0, 0, () => portal(m, b + 1.1, Math.min(w * 0.5, 4.4), 1.6));
  return m;
}

/** Light grey box whose lower half breaks into steps of black panels. */
export function patternBox(l: number, w: number, h: number) {
  const m = new Model(700);
  const top = Math.max(h ? h + HEAD : 0, 7.2);
  m.solid(rect(l, w), -0.6, top, SLATS, LID);
  m.solid(rect(l + 0.8, w + 0.8), top, top + 0.45, WHITE, LID);
  const high = 0.95;
  const rows = Math.floor((top * 0.62) / high);
  for (const [long, deep, turn] of [
    [l, w, 0],
    [l, w, Math.PI],
    [w, l, Math.PI / 2],
    [w, l, -Math.PI / 2],
  ])
    m.at(0, 0, 0, turn, () => {
      const wide = 1.15;
      const cols = Math.floor((long - 0.8) / wide);
      for (let r = 0; r < rows; r++) {
        // Runs of dark panels, longer towards the ground and to one side.
        let from = -1;
        for (let c = 0; c <= cols; c++) {
          const slope = rows * (0.35 + 0.75 * (c / cols));
          const lot =
            Math.abs(Math.sin((c >> 1) * 7.1 + r * 29.3) * 43758.5) % 1;
          const dark = c < cols && r + lot * 2.6 < slope;
          if (dark && from < 0) from = c;
          if (dark || from < 0) continue;
          const [p, q] = [from * wide, c * wide].map(
            (x) => x - (cols * wide) / 2,
          );
          from = -1;
          m.sheet(
            1,
            1,
            (u, v) => [
              p + (q - p) * u,
              0.4 + (r + v * 0.97) * high,
              deep / 2 + 0.05,
            ],
            DARK,
          );
        }
      }
    });
  for (const s of [1, -1]) {
    m.box(
      [0, -0.1, s * (w / 2 + 0.05)],
      [Math.min(l * 0.4, 5), 2.8, 0.4],
      DOORS,
    );
    m.box(
      [0, 2.75, s * (w / 2 + 0.6)],
      [Math.min(l * 0.5, 6.4), 0.3, 1.6],
      FRAME,
    );
  }
  portal(m, l / 2 + 0.7, Math.min(w * 0.5, 4.2), 1);
  return m;
}

const MAKE = {
  archPod,
  halfShell,
  dmccShell,
  slatBox,
  patternBox,
  liftTower,
  openStair,
};

/** Longest pod; a longer plot leaves room in front of the doors. */
const POD = 22;

/** An entrance at its place on the map. */
export function gate(kind: Gate, q: Pod) {
  const [, , x, z, ground, turn, l, w, floor] = q;
  const long = kind === "archPod" ? Math.min(l, POD) : l;
  // Stays over the end of the bridge, which lies in the back half.
  const back = (l - long) * 0.24;
  const group = MAKE[kind](long, w, floor ? floor - ground : 0).build();
  group.position.set(
    x - Math.cos(turn) * back,
    ground,
    z + Math.sin(turn) * back,
  );
  group.rotation.y = turn;
  return group;
}
