import type * as THREE from "three";
import {
  type Finish,
  facade,
  finned,
  lamp,
  Model,
  metal,
  paint,
  paved,
  stone,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { dress } from "./marina-walk-skin";

/** The way from the blunt stern to the prow above the lake. */
const [AX, AZ] = [0.981, 0.194];

/**
 * Dubai Opera: a hull of clear glass that leans out behind slats the colour of
 * teak, under a smooth grey-green brim that rises to a visor over the prow.
 * After pictures from the lake side; the stern is a guess.
 */
export function dubaiOpera(ring: Point[], _skin?: THREE.Material) {
  const m = new Model(500);
  const n = 84;
  const hull = even(ring, n);
  const along = ([x, z]: Point) => x * AX + z * AZ;
  const [back, front] = [
    Math.min(...hull.map(along)),
    Math.max(...hull.map(along)),
  ];
  const part = (p: Point) => (along(p) - back) / (front - back);
  /** Height of the lower edge of the brim. */
  const high = (p: Point) => {
    const s = part(p);
    return s > 0.32
      ? 22.5 + 17.5 * ((s - 0.32) / 0.68) ** 1.7
      : 22.5 + 5 * ((0.32 - s) / 0.32) ** 1.6;
  };
  const prow = (p: Point) => Math.max((part(p) - 0.35) / 0.65, 0) ** 1.8;
  // The waist is narrower than the brim and further back below the prow.
  const waist = (p: Point, t: number): Point => {
    const k = 0.83 + 0.17 * Math.max(t, 0) ** 0.85;
    return [p[0] * k, p[1] * k];
  };
  const at = (u: number) => hull[Math.round(u * n) % n];
  const around = hull.reduce((sum, p, i) => {
    const q = hull[(i + 1) % n];
    return sum + Math.hypot(q[0] - p[0], q[1] - p[1]);
  }, 0);
  const round = Math.round(around / 2.2) * 2.2;
  const skin = (t0: number, t1: number, rows: number, finish: Finish) =>
    m.sheet(
      n,
      rows,
      (u, v) => {
        const p = at(u);
        const t = t0 + (t1 - t0) * v;
        const [x, z] = waist(p, t);
        return [x, high(p) * t, z];
      },
      finish,
      // Upright bars follow the lean of the hull, slats the sweep of its rim.
      [round, (t1 - t0) * 29],
    );
  const glass = "#4f7470";
  const teak = "#8c4a28";
  skin(
    -0.03,
    0.13,
    1,
    facade("#59625f", "#33484a", {
      pane: 2.2,
      storey: 5,
      band: 0.05,
      pier: 0.05,
    }),
  );
  skin(
    0.13,
    0.4,
    2,
    facade("#985433", glass, {
      pane: 2.2,
      storey: 2,
      band: 0.1,
      pier: 0.04,
      depth: 0.15,
    }),
  );
  skin(
    0.4,
    0.66,
    2,
    facade(teak, "#4a6664", {
      pane: 2.2,
      storey: 0.85,
      band: 0.27,
      pier: 0.04,
      depth: 0.12,
    }),
  );
  skin(
    0.66,
    1,
    3,
    facade(teak, "#46595a", {
      pane: 2.2,
      storey: 0.7,
      band: 0.42,
      pier: 0.04,
      depth: 0.12,
    }),
  );
  // Slats stand free of the glass all round.
  m.fine = true;
  for (let k = 0; k < 13; k++) {
    const t = 0.16 + (k / 13) * 0.82;
    m.run(
      loop(
        hull.map((p): Vec => {
          const [x, z] = waist(p, t);
          return [x, high(p) * t, z];
        }),
      ),
      [
        [0.05, 0],
        [0.42, 0.03],
        [0.42, 0.16],
        [0.05, 0.16],
      ],
      metal(teak, 0.16),
    );
  }
  m.fine = false;
  // Brim: a soffit that sweeps out, a round nose and the back of the roof.
  const brim = paint("#87948a", 0.24);
  const lip = (p: Point, q: Point, out: number, up: number): Vec => {
    const l = Math.hypot(q[0], q[1]) || 1;
    return [p[0] + (q[0] / l) * out, high(p) + up, p[1] + (q[1] / l) * out];
  };
  const shape = (k: number): [number, number][] => [
    [-0.5, -0.5],
    [0.7 + 2.2 * k, 0.5 + 1.2 * k],
    [1.5 + 4.6 * k, 1.6 + 2.6 * k],
    [1.7 + 5 * k, 2.3 + 3.4 * k],
    [1.2 + 4.2 * k, 2.8 + 4 * k],
    [-2.6 + 1.5 * k, 3.1 + 4 * k],
  ];
  const profile = shape(0).length - 1;
  m.sheet(
    n,
    profile,
    (u, v) => {
      const p = at(u);
      const [out, up] = shape(prow(p))[Math.round(v * profile)];
      return lip(p, p, out, up);
    },
    brim,
  );
  // The roof falls to a deck behind the brim, with the stage tower on it.
  const inner = (p: Point): Vec => {
    const [out, up] = shape(prow(p))[profile];
    return lip(p, p, out, up);
  };
  const deck = (p: Point): Vec => [p[0] * 0.86, 22.5, p[1] * 0.86];
  const lead = stone("#a8a99f");
  m.sheet(
    n,
    1,
    (u, v) => {
      const [a, b] = [inner(at(u)), deck(at(u))];
      return v ? b : a;
    },
    brim,
  );
  m.plate(
    { y: 22.5, p: hull.map((p): Point => [p[0] * 0.86, p[1] * 0.86]) },
    paved("#b1aa9b", 1.2, 1.2),
  );
  m.at(-12 * AX, 22.5, -12 * AZ, -Math.atan2(AZ, AX), () => {
    m.box([0, 0, 0], [30, 9.5, 26], metal("#a9aea6"));
    m.box([0, 9.5, 0], [30.6, 0.4, 26.6], lead);
    m.box([-24, 0, 4], [12, 3.4, 18], lead);
  });
  // A mast stands before the prow and pierces the brim.
  const tip = hull.reduce((a, b) => (along(b) > along(a) ? b : a));
  const mast = metal("#a9b1ac", 0.25);
  const spine = [-0.02, 0.25, 0.5, 0.75, 1].map((t): Vec => {
    const [x, z] = waist(tip, t);
    return [x + AX * 0.7, high(tip) * t, z + AZ * 0.7];
  });
  m.bar(spine, 0.36, mast, 4);
  const top = high(tip);
  m.bar(
    [
      [tip[0] + AX * 0.7, top, tip[1] + AZ * 0.7],
      [tip[0] + AX * 1.4, top + 10.5, tip[1] + AZ * 1.4],
    ],
    0.32,
    mast,
    4,
    0.2,
  );
  // Doors either side of the mast, and lamps in the paving that light the hull.
  const lit = lamp("#ffcf96", 0.8);
  hull.forEach((p, i) => {
    if (i % 3) return;
    const [x, z] = waist(p, 0);
    const l = Math.hypot(x, z);
    m.box([x + (x / l) * 2, 0.06, z + (z / l) * 2], [0.35, 0.08, 0.35], lit);
  });
  for (const s of [-1, 1]) {
    const p = hull[(hull.indexOf(tip) + s * 7 + n) % n];
    const [x, z] = waist(p, 0.02);
    m.at(x, 0, z, Math.atan2(p[0], p[1]), () => {
      m.box(
        [0, 0, 0.7],
        [7, 3.3, 2.4],
        finned("#6a726f", "#2f4445", 1.75, 3.3),
      );
      m.box([0, 3.3, 0.9], [7.6, 0.25, 3.2], mast);
    });
  }
  return dress(m.build());
}

const loop = (line: Vec[]) => [...line, line[0]];

/** `n` evenly spaced corners round an outline, with the outside on the right. */
function even(ring: Point[], n: number): Point[] {
  let sum = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    sum += x * v - u * z;
  });
  const way = sum > 0 ? [...ring].reverse() : ring;
  const steps = way.map((p, i) => {
    const q = way[(i + 1) % way.length];
    return Math.hypot(q[0] - p[0], q[1] - p[1]);
  });
  const whole = steps.reduce((a, b) => a + b, 0);
  let [i, passed] = [0, 0];
  return Array.from({ length: n }, (_, k): Point => {
    const want = (whole * k) / n;
    while (i < way.length - 1 && passed + steps[i] < want) passed += steps[i++];
    const t = (want - passed) / (steps[i] || 1);
    const [a, b] = [way[i], way[(i + 1) % way.length]];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
}
