// The covered markets of old Dubai: timber roofs over the lanes, shop fronts
// along the house walls, stone slabs, lanterns and stalls. Sizes and colours
// are judged by eye from street frames; the lanes follow the real outlines.
import * as THREE from "three";
import {
  type Finish,
  goods,
  lamp,
  Model,
  metal,
  oval,
  paint,
  paved,
  stone,
  turned,
  type Vec,
  weave,
} from "./coat";
import { GOLD_RISE, GRAND_RISE, SPICE_RISE, settle } from "./ground-rise";
import type { Point } from "./kit";
import {
  type Board,
  boardMesh,
  GOLD_GATE,
  GRAND_GATE,
  TRADES,
  type Trade,
} from "./market-signs";
import { lay } from "./old-ground";
import { signMesh } from "./old-signs";
import {
  deiraSouk,
  goldSouk,
  grandSouk,
  type Lanes,
  spiceSouk,
} from "./souk-data";

/** Height of the slabs above the map's ground. */
const FLOOR = 0.16;

/** Square timber from a to b, w wide and h high. */
function stick(m: Model, a: Vec, b: Vec, w: number, h: number, look: Finish) {
  const from = new THREE.Vector3(...a);
  const z = new THREE.Vector3(...b).sub(from);
  const long = z.length();
  z.normalize();
  const x = new THREE.Vector3(0, 1, 0).cross(z);
  if (x.lengthSq() < 1e-4) x.set(1, 0, 0);
  x.normalize();
  const g = new THREE.BoxGeometry(w, h, long)
    .translate(0, 0, long / 2)
    .applyMatrix4(
      new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z).setPosition(from),
    );
  m.add(g, look);
}

/** The same numbers in the same order every time. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** Places along a lane: `at(i, across, y)`, with left positive. */
function lane(stops: Lanes["lanes"][number], [x0, z0]: Lanes["origin"]) {
  const n = stops.length;
  const c = stops.map(([x, z]): Point => [x - x0, z - z0]);
  const left = c.map((_, i): Point => {
    const [a, b] = [c[Math.max(i - 1, 0)], c[Math.min(i + 1, n - 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
  });
  const at = (i: number, across: number, y: number): Vec => {
    const k = Math.min(Math.floor(i), n - 2);
    const side = (d: 0 | 1) => {
      const [p, q] = [c[k][d], c[k + 1][d]];
      const [u, v] = [left[k][d], left[k + 1][d]];
      return p + (q - p) * (i - k) + (u + (v - u) * (i - k)) * across;
    };
    return [side(0), y, side(1)];
  };
  let long = 0;
  for (let i = 1; i < n; i++)
    long += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
  /** Turn that lays local x along the lane. */
  const turn = (i: number) => {
    const a = at(Math.max(i - 0.3, 0), 0, 0);
    const b = at(Math.min(i + 0.3, n - 1), 0, 0);
    return Math.atan2(a[2] - b[2], b[0] - a[0]);
  };
  return { n, long, at, turn, room: stops.map((s) => [s[2], s[3]]) };
}
type Lane = ReturnType<typeof lane>;
type Side = 0 | 1;
const SIDES = [0, 1] as const;

/** A sheet along the whole lane between two edges given as [across, y]. */
function ribbon(
  m: Model,
  q: Lane,
  a: (i: number) => [number, number],
  b: (i: number) => [number, number],
  look: Finish,
) {
  const wide = Math.hypot(a(0)[0] - b(0)[0], a(0)[1] - b(0)[1]);
  m.sheet(
    q.n - 1,
    1,
    (u, v) => {
      const i = Math.round(u * (q.n - 1));
      return q.at(i, ...(v ? b(i) : a(i)));
    },
    look,
    [q.long, wide],
  );
}

/** Hurricane lamp hanging `drop` metres below its beam. */
function lantern(m: Model, [x, y, z]: Vec, drop: number, body: Finish) {
  const part = (h: number, profile: Point[], look: Finish) =>
    turned(m, [x, y + h, z], profile, look, 6);
  m.box([x, y, z], [0.02, drop, 0.02], body);
  part(
    -0.5,
    [
      [0.13, 0],
      [0.15, 0.06],
      [0.08, 0.1],
    ],
    body,
  );
  part(
    -0.4,
    [
      [0.07, 0],
      [0.1, 0.1],
      [0.07, 0.24],
    ],
    lamp("#ffc27a", 1),
  );
  part(
    -0.16,
    [
      [0.14, 0],
      [0.06, 0.08],
      [0.06, 0.14],
      [0, 0.16],
    ],
    body,
  );
  for (const s of [-0.13, 0.13])
    m.box([x + s, y - 0.46, z], [0.015, 0.46, 0.015], body);
}

/** Wall fan: a wire cage on a short arm, looking along `turn`. */
function fan(m: Model, at: Vec, turn: number) {
  const wire = metal("#6d7072");
  m.at(...at, turn, () => {
    for (const [r, z] of [
      [0.45, 0],
      [0.4, 0.09],
      [0.24, 0.12],
    ])
      m.add(new THREE.TorusGeometry(r, 0.014, 3, 10).translate(0, 0, z), wire);
    m.box([0, -0.1, -0.12], [0.18, 0.2, 0.26], metal("#8b8e90"));
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.4;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      m.bar(
        [
          [c * 0.05, s * 0.05, 0.12],
          [c * 0.45, s * 0.45, 0],
        ],
        0.008,
        wire,
        3,
      );
      if (k % 2) continue;
      m.bar(
        [
          [0, 0, 0.03],
          [c * 0.36, s * 0.36, 0.03],
        ],
        0.06,
        wire,
        3,
      );
    }
  });
}

/** Roof of the Gold Souk: a raised lattice middle and sloping lattice sides. */
function goldRoof(m: Model, q: Lane) {
  const timber = paint("#9a5a3c", 0.55);
  const dark = paint("#7b4a34", 0.5);
  const cane = weave("#b07a50", "#4a2b1c", 0.17, 0.75);
  const gold = paint("#b08a2c", 0.6);
  const black = paint("#1d1c1b", 0.2);
  const copper = metal("#a5663a", 0.5);
  const post = (i: number, s: Side) =>
    Math.min(Math.max(q.room[i][s] - 1.75, 1.7), 2.45);
  const edge = (i: number, s: Side) => q.room[i][s] - 0.1;
  const [TOP, HIGH, LOW] = [6.15, 5.25, 4.15];
  ribbon(
    m,
    q,
    (i) => [post(i, 0) + 0.12, TOP],
    (i) => [-post(i, 1) - 0.12, TOP],
    cane,
  );
  for (const s of SIDES) {
    const k = s ? -1 : 1;
    ribbon(
      m,
      q,
      (i) => [k * edge(i, s), LOW],
      (i) => [k * (post(i, s) + 0.5), HIGH],
      cane,
    );
    // Long beams under the middle, at the top of the slope and at its eaves.
    const run = (
      across: (i: number) => number,
      y: number,
      w: number,
      h: number,
      look: Finish,
    ) => {
      for (let i = 0; i + 1 < q.n; i++)
        stick(
          m,
          q.at(i, k * across(i), y),
          q.at(i + 1, k * across(i + 1), y),
          w,
          h,
          look,
        );
    };
    run((i) => post(i, s), TOP - 0.15, 0.2, 0.28, timber);
    run((i) => post(i, s) + 0.5, HIGH - 0.11, 0.12, 0.2, timber);
    run((i) => edge(i, s), LOW - 0.09, 0.1, 0.16, dark);
  }
  for (let i = 0; i < q.n; i++) {
    stick(
      m,
      q.at(i, post(i, 0), TOP - 0.17),
      q.at(i, -post(i, 1), TOP - 0.17),
      0.18,
      0.26,
      timber,
    );
    const turn = q.turn(i);
    for (const s of SIDES) {
      const k = s ? -1 : 1;
      const p = k * post(i, s);
      const [x, , z] = q.at(i, p, 0);
      m.at(x, 0, z, turn, () => {
        // Eight-sided gold base with a black collar under a square post.
        const ring = (y: number, r: number) => ({ y, p: oval(r, r, 8) });
        m.tower(
          [
            ring(0, 0.36),
            ring(0.45, 0.36),
            ring(0.55, 0.27),
            ring(1.62, 0.25),
            ring(1.7, 0.31),
          ],
          gold,
          null,
        );
        m.tower(
          [
            ring(1.7, 0.33),
            ring(1.86, 0.33),
            ring(1.88, 0.22),
            ring(2.02, 0.21),
          ],
          black,
          black,
        );
        m.box([0, 1.95, 0], [0.26, TOP - 2.1, 0.26], timber);
      });
      stick(
        m,
        q.at(i, p, HIGH - 0.24),
        q.at(i, k * edge(i, s), LOW - 0.14),
        0.14,
        0.2,
        timber,
      );
      // Braces across and along the lane.
      m.fine = true;
      const brace = (a: Vec, b: Vec) => stick(m, a, b, 0.12, 0.16, timber);
      brace(q.at(i, p, 4.55), q.at(i, p - k * 1.05, TOP - 0.3));
      brace(q.at(i, p, 3.6), q.at(i, p + k * 0.95, 4.62));
      for (const e of [-0.19, 0.19])
        if (i + e >= 0 && i + e <= q.n - 1)
          brace(q.at(i, p, 4.6), q.at(i + e, p, TOP - 0.3));
      if (i % 2 === s)
        fan(
          m,
          q.at(i + (i ? -0.08 : 0.08), p - k * 0.1, 3.7),
          turn + (s ? 0.5 : 2.6),
        );
      m.fine = false;
    }
    if (i + 1 === q.n) break;
    m.fine = true;
    for (const t of [1 / 3, 2 / 3])
      stick(
        m,
        q.at(i + t, post(i, 0), TOP - 0.09),
        q.at(i + t, -post(i, 1), TOP - 0.09),
        0.09,
        0.12,
        dark,
      );
    lantern(m, q.at(i + 0.5, 0, 5), 1.1, copper);
    // Benches and bins stand in line with the posts.
    for (const s of SIDES) {
      const [x, , z] = q.at(i + 0.5, (s ? -1 : 1) * (post(i, s) + 0.05), 0);
      const kind = (i + s) % 6;
      m.at(x, 0, z, q.turn(i + 0.5), () => {
        if (kind % 3 === 0) {
          m.box([0, 0.42, 0], [2, 0.09, 0.42], gold);
          for (const e of [-0.72, 0.72])
            m.box([e, 0, 0], [0.3, 0.42, 0.34], gold);
        } else if (kind === 1) {
          m.box([0, 0, 0], [0.5, 0.85, 0.5], gold);
          m.box([0, 0.85, 0], [0.42, 0.06, 0.42], black);
        } else if (kind === 4) {
          // Brown bench with a back.
          m.box([0, 0.4, 0], [1.8, 0.06, 0.45], dark);
          for (const y of [0.55, 0.7, 0.85])
            m.box([0, y, 0.24], [1.8, 0.09, 0.04], dark);
          for (const e of [-0.8, 0.8])
            m.box([e, 0, 0], [0.07, 0.95, 0.5], dark);
        }
      });
    }
    m.fine = false;
  }
}

/** Gate of the Gold Souk: panelled gold piers and a frieze of balusters. */
function goldGate(m: Model, q: Lane, end: number): Board[] {
  const gold = paint("#b08a2c", 0.7);
  const inset = paint("#8c6c1f", 0.5);
  const timber = paint("#9a5a3c", 0.6);
  const black = paint("#1d1c1b", 0.2);
  const out = end ? 1 : -1;
  const turn = q.turn(end);
  const half = Math.min(...q.room[end]) - 0.75;
  const [x, , z] = q.at(end, 0, 0);
  m.at(x, 0, z, turn, () => {
    for (const at of [-half, half]) {
      m.box([out, 0, at], [1.15, 0.3, 1.15], gold);
      m.box([out, 0.3, at], [0.95, 1.6, 0.95], gold);
      m.box([out, 1.9, at], [1.15, 0.14, 1.15], gold);
      m.box([out, 2.04, at], [0.95, 0.3, 0.95], black);
      m.box([out, 2.34, at], [0.72, 4.1, 0.72], timber);
      m.box([out, 6.44, at], [1.05, 0.22, 1.05], timber);
      m.fine = true;
      for (const e of [-0.28, 0, 0.28])
        for (const f of [-0.49, 0.49]) {
          m.box([out + e, 0.5, at + f], [0.14, 1.15, 0.03], inset);
          m.box([out + f, 0.5, at + e], [0.03, 1.15, 0.14], inset);
        }
      m.fine = false;
    }
    for (const y of [4.55, 5.85])
      m.box([out, y, 0], [0.24, 0.2, half * 2], timber);
    m.box([out, 6.1, 0], [0.7, 0.1, half * 2 + 1.4], timber);
    m.fine = true;
    const free = half * 2 - 0.8;
    const count = Math.round(free / 0.19);
    for (let i = 0; i <= count; i++)
      turned(
        m,
        [out, 4.75, (i / count - 0.5) * free],
        [
          [0.035, 0],
          [0.03, 0.2],
          [0.075, 0.42],
          [0.075, 0.6],
          [0.03, 0.85],
          [0.05, 1.1],
        ],
        gold,
        5,
      );
    m.fine = false;
  });
  return facing(q, end, GOLD_GATE, 4.1, 3.4, out);
}

/** A board across the lane that can be read from both directions. */
function facing(
  q: Lane,
  i: number,
  name: number,
  y: number,
  w: number,
  shift = 0,
): Board[] {
  const turn = q.turn(i);
  const [x, , z] = q.at(i, 0, 0);
  return [1, -1].map((s) => {
    const d = shift + s * 0.05;
    return {
      name,
      at: [x + Math.cos(turn) * d, y, z - Math.sin(turn) * d],
      turn: turn + (s * Math.PI) / 2,
      w,
      h: w / 5,
    };
  });
}

/** Dark timber roof with a ridge over woven mats, open at both sides. */
function pitchedRoof(m: Model, q: Lane) {
  const timber = paint("#4a2e24", 0.5);
  const cane = weave("#a98254", "#4b3420", 0.14, 0.8);
  const brass = metal("#b08a45", 0.5);
  const [EAVE, RIDGE] = [4.75, 6.5];
  const post = (i: number, s: Side) =>
    Math.min(Math.max(q.room[i][s] - 0.95, 1.1), 2.9);
  const brow = (i: number, s: Side) =>
    Math.min(post(i, s) + 0.55, q.room[i][s] - 0.1);
  for (const s of SIDES) {
    const k = s ? -1 : 1;
    ribbon(
      m,
      q,
      (i) => [k * brow(i, s), EAVE - 0.25],
      () => [0, RIDGE],
      cane,
    );
    for (let i = 0; i < q.n; i++) {
      const p = k * post(i, s);
      const [x, , z] = q.at(i, p, 0);
      const turn = q.turn(i);
      m.box([x, 0, z], [0.25, EAVE, 0.25], timber, turn);
      stick(
        m,
        q.at(i, k * brow(i, s), EAVE - 0.33),
        q.at(i, 0, RIDGE - 0.1),
        0.13,
        0.2,
        timber,
      );
      m.fine = true;
      m.box([x, 0, z], [0.36, 0.5, 0.36], timber, turn);
      m.box([x, 4.1, z], [0.36, 0.14, 0.36], timber, turn);
      for (const e of [-0.17, 0.17])
        if (i + e >= 0 && i + e <= q.n - 1)
          stick(
            m,
            q.at(i, p, 3.7),
            q.at(i + e, p, EAVE - 0.2),
            0.1,
            0.14,
            timber,
          );
      m.fine = false;
      if (i + 1 === q.n) continue;
      stick(
        m,
        q.at(i, p, EAVE - 0.1),
        q.at(i + 1, k * post(i + 1, s), EAVE - 0.1),
        0.18,
        0.26,
        timber,
      );
      stick(
        m,
        q.at(i, k * brow(i, s), EAVE - 0.3),
        q.at(i + 1, k * brow(i + 1, s), EAVE - 0.3),
        0.07,
        0.2,
        timber,
      );
      m.fine = true;
      for (const t of [1 / 3, 2 / 3])
        stick(
          m,
          q.at(i + t, p + k * 0.2, EAVE - 0.16),
          q.at(i + t, 0, RIDGE - 0.08),
          0.07,
          0.1,
          timber,
        );
      m.fine = false;
    }
  }
  for (let i = 0; i < q.n; i++) {
    stick(
      m,
      q.at(i, post(i, 0), EAVE),
      q.at(i, -post(i, 1), EAVE),
      0.14,
      0.2,
      timber,
    );
    stick(m, q.at(i, 0, EAVE), q.at(i, 0, RIDGE), 0.12, 0.12, timber);
    if (i + 1 === q.n) break;
    stick(
      m,
      q.at(i, 0, RIDGE - 0.12),
      q.at(i + 1, 0, RIDGE - 0.12),
      0.12,
      0.18,
      timber,
    );
    m.fine = true;
    lantern(m, q.at(i + 0.5, 0, 4.3), 2, brass);
    if (i % 2 === 0) {
      // White tubes between the posts light the stalls.
      const across = i % 4 ? -post(i, 1) - 0.1 : post(i, 0) + 0.1;
      stick(
        m,
        q.at(i + 0.3, across, 3.4),
        q.at(i + 0.55, across, 3.4),
        0.05,
        0.05,
        lamp("#eef4ff", 1),
      );
    }
    m.fine = false;
  }
}

/** Flat brown pergola with a square lattice, as in the lanes of Deira. */
function flatRoof(m: Model, q: Lane, top: number) {
  const timber = paint("#5a3527", 0.5);
  const cane = weave("#8d6038", "#33201a", 0.3, 0.8);
  const brass = metal("#a87c3c", 0.5);
  const edge = (i: number, s: Side) => q.room[i][s] - 0.12;
  const post = (i: number, s: Side) => Math.max(q.room[i][s] - 0.45, 0.7);
  ribbon(
    m,
    q,
    (i) => [edge(i, 0), top],
    (i) => [-edge(i, 1), top],
    cane,
  );
  for (let i = 0; i < q.n; i++) {
    stick(
      m,
      q.at(i, edge(i, 0), top - 0.14),
      q.at(i, -edge(i, 1), top - 0.14),
      0.16,
      0.24,
      timber,
    );
    for (const s of SIDES) {
      const k = s ? -1 : 1;
      const [x, , z] = q.at(i, k * post(i, s), 0);
      m.box([x, 0, z], [0.18, top - 0.1, 0.18], timber, q.turn(i));
      if (i + 1 === q.n) continue;
      stick(
        m,
        q.at(i, k * post(i, s), top - 0.13),
        q.at(i + 1, k * post(i + 1, s), top - 0.13),
        0.12,
        0.2,
        timber,
      );
      m.fine = true;
      stick(
        m,
        q.at(i, k * edge(i, s), top - 0.05),
        q.at(i + 1, k * edge(i + 1, s), top - 0.05),
        0.06,
        0.14,
        timber,
      );
      m.fine = false;
    }
    if (i + 1 === q.n) break;
    m.fine = true;
    for (const t of [0.25, 0.5, 0.75])
      stick(
        m,
        q.at(i + t, edge(i, 0), top - 0.07),
        q.at(i + t, -edge(i, 1), top - 0.07),
        0.07,
        0.12,
        timber,
      );
    if (i % 2 === 0) lantern(m, q.at(i + 0.5, 0, top - 0.25), 0.2, brass);
    m.fine = false;
  }
}

/** Wide hall of maroon posts under one flat ceiling of woven cane. */
function hallRoof(m: Model, q: Lane, tall: number) {
  const timber = paint("#5e2f30", 0.45);
  const cane = weave("#b98f5e", "#46301f", 0.15, 0.85);
  const brass = metal("#b98d4a", 0.5);
  const white = lamp("#f1f5ff", 1);
  const plinth = paint("#d8c39c", 0.6);
  const post = (i: number, s: Side) => Math.max(q.room[i][s] - 1.05, 1.5);
  const edge = (i: number, s: Side) => q.room[i][s] + 0.1;
  ribbon(
    m,
    q,
    (i) => [edge(i, 0), tall],
    (i) => [-edge(i, 1), tall],
    cane,
  );
  for (let i = 0; i < q.n; i++) {
    const outer = i === 0 || i === q.n - 1;
    stick(
      m,
      q.at(i, edge(i, 0), tall - 0.18),
      q.at(i, -edge(i, 1), tall - 0.18),
      0.16,
      0.24,
      timber,
    );
    for (const s of SIDES) {
      const k = s ? -1 : 1;
      const p = k * post(i, s);
      const [x, , z] = q.at(i, p, 0);
      const turn = q.turn(i);
      m.box([x, 0, z], [0.24, tall - 0.2, 0.24], timber, turn);
      if (outer) m.box([x, 0, z], [0.62, 1.75, 0.62], plinth, turn);
      if (i + 1 < q.n)
        stick(
          m,
          q.at(i, p, tall - 0.42),
          q.at(i + 1, k * post(i + 1, s), tall - 0.42),
          0.16,
          0.26,
          timber,
        );
      m.fine = true;
      m.box([x, 0, z], [0.42, 0.75, 0.42], timber, turn);
      m.box([x, tall - 1.05, z], [0.36, 0.12, 0.36], timber, turn);
      stick(
        m,
        q.at(i, p, tall - 1.15),
        q.at(i, p - k * 0.75, tall - 0.3),
        0.1,
        0.13,
        timber,
      );
      if (i % 3 === s)
        fan(m, q.at(i, p - k * 0.16, 3.7), turn + (s ? 0.4 : 2.7));
      // Tubes of cold light over the stalls.
      if (i + 1 < q.n && (i + s) % 2)
        stick(
          m,
          q.at(i + 0.25, p + k * 0.2, 3.5),
          q.at(i + 0.6, p + k * 0.2, 3.5),
          0.05,
          0.05,
          white,
        );
      m.fine = false;
    }
    if (i + 1 === q.n) break;
    m.fine = true;
    for (const t of [0.33, 0.67])
      stick(
        m,
        q.at(i + t, edge(i, 0), tall - 0.07),
        q.at(i + t, -edge(i, 1), tall - 0.07),
        0.07,
        0.11,
        timber,
      );
    lantern(m, q.at(i + 0.5, 0, tall - 0.75), 0.7, brass);
    m.fine = false;
  }
  // Double frame at either end.
  for (const [i, out] of [
    [0, -1],
    [q.n - 1, 1],
  ] as const) {
    const turn = q.turn(i);
    const [x, , z] = q.at(i, 0, 0);
    const half = Math.min(...q.room[i]);
    m.at(x, 0, z, turn, () => {
      m.box([out * 0.35, tall - 1.35, 0], [0.18, 0.2, half * 2], timber);
      m.box([out * 0.35, tall + 0.05, 0], [0.5, 0.18, half * 2 + 1], timber);
    });
  }
}

const SPICES = [
  "#c8641c",
  "#d9a520",
  "#8c2418",
  "#6d7a2c",
  "#b88a4a",
  "#e0c07a",
  "#5b2e1c",
  "#a33a5c",
];

/** Upright panel; its pattern starts at the lower left corner. */
const face = (
  m: Model,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  look: Finish,
  back = 0,
) =>
  m.sheet(
    1,
    1,
    (u, v): Vec => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z - back * v],
    look,
    [x1 - x0, Math.hypot(y1 - y0, back)],
  );

/** A jeweller: lit display windows left and right of a glass door. */
function jeweller(m: Model, w: number, roll: () => number) {
  const pier = stone("#8a7560", 0.6);
  const front = 0.34;
  const h = w / 2 - 0.14;
  for (const s of [-1, 1])
    m.box([s * (w / 2 - 0.07), 0, front / 2], [0.16, 3.05, front + 0.12], pier);
  m.box([0, 0, 0.35], [w - 0.05, 0.28, 0.7], stone("#cfc8bb", 0.7));
  const door = roll() < 0.5 ? 0.67 - h : h - 0.67;
  const show = goods("#e9dcc0", "#d99e2b", 0.27, 0.36, 0, 0.8);
  for (const [a, b] of [
    [-h, door - 0.55],
    [door + 0.55, h],
  ]) {
    if (b - a < 0.4) continue;
    m.box([(a + b) / 2, 0.28, front / 2], [b - a, 0.45, front], pier);
    face(m, [a, b], [0.73, 2.95], front, show);
  }
  const way: Point = [door - 0.52, door + 0.52];
  face(
    m,
    way,
    [0.28, 2.5],
    front - 0.12,
    goods("#f2ead8", "#c98f28", 0.5, 0.6, 0, 0.6),
  );
  face(m, way, [2.5, 2.95], front - 0.06, lamp("#fff2d6", 0.7));
  m.fine = true;
  for (const e of [-0.52, 0, 0.52])
    m.box(
      [door + e, 0.28, front - 0.08],
      [0.05, 2.7, 0.05],
      metal("#b9974e", 0.4),
    );
  m.fine = false;
}

/** Two leaves of old wood with iron straps, shut for the day. */
function shut(m: Model, w: number) {
  const wood = paint("#7a4a2a", 0.5);
  const iron = paint("#241a14");
  const h = Math.min(w / 2 - 0.3, 1.15);
  face(m, [-h - 0.12, h + 0.12], [0.1, 2.75], 0.1, iron);
  for (const s of [-1, 1]) {
    face(m, [s > 0 ? 0.03 : -h, s > 0 ? h : -0.03], [0.14, 2.65], 0.14, wood);
    m.fine = true;
    for (const y of [0.6, 1.4, 2.2])
      face(
        m,
        [s > 0 ? h * 0.45 : -h, s > 0 ? h : -h * 0.45],
        [y - 0.03, y + 0.03],
        0.18,
        iron,
      );
    m.fine = false;
  }
}

/** An open shop with its goods spilling into the lane. */
function stall(
  m: Model,
  w: number,
  cloth: boolean,
  roll: () => number,
  full = false,
) {
  const wood = paint("#5a3a26", 0.5);
  const h = w / 2 - 0.14;
  for (const s of [-1, 1])
    m.box(
      [s * (w / 2 - 0.07), 0, 0.07],
      [0.16, 3.05, 0.26],
      paint("#cdb78f", 0.5),
    );
  face(
    m,
    [-h, h],
    [0.1, 2.85],
    0.14,
    cloth
      ? goods("#6a4a34", "#b0503c", 0.42, 0.95, 0.9, 0.55)
      : goods("#7a5636", "#b0772e", 0.21, 0.3, 0.38, 0.55),
  );
  m.box([0, 2.85, 0.07], [w - 0.3, 0.2, 0.24], wood);
  if (roll() > (full ? 0.92 : cloth ? 0.75 : 0.6)) return;
  m.fine = true;
  const wide = Math.min(w - 0.9, 2.4);
  const span: Point = [-wide / 2, wide / 2];
  if (!cloth) {
    // Low stand with two rows of spice sacks.
    m.box([0, 0, 0.55], [wide, 0.3, 0.75], wood);
    const count = Math.floor(wide / 0.42);
    for (let k = 0; k < count * 2; k++) {
      const [x, row] = [
        ((k % count) + 0.5) * 0.42 - wide / 2,
        Math.floor(k / count),
      ];
      const at: Vec = [x, 0.42 - row * 0.12, 0.38 + row * 0.38];
      turned(
        m,
        at,
        [
          [0.17, 0],
          [0.19, 0.24],
        ],
        paint("#d9c7a2", 0.4),
        5,
      );
      turned(
        m,
        [at[0], at[1] + 0.24, at[2]],
        [
          [0.19, 0],
          [0, 0.16],
        ],
        paint(SPICES[Math.floor(roll() * 8)], 0.8),
        5,
      );
    }
  } else if (roll() < 0.6) {
    // Rows of folded shawls on a leaning rack.
    const shawls = goods("#4a3022", "#b0503c", 0.36, 0.52, 1, 0.5);
    for (let r = 0; r < 4; r++) {
      const y = 0.25 + r * 0.55;
      face(m, span, [y, y + 0.52], 0.95 - r * 0.2, shawls, 0.1);
    }
    for (const s of span)
      m.bar(
        [
          [s, 0, 1],
          [s, 2.5, 0.2],
        ],
        0.03,
        wood,
        4,
      );
  } else {
    // Clothes on a rail over a table of small goods.
    m.box([0, 0.72, 0.75], [wide, 0.06, 0.7], wood);
    face(
      m,
      span,
      [0.81, 0.83],
      1.08,
      goods("#caa36a", "#c27a34", 0.14, 0.14, 0.6, 0.5),
      0.66,
    );
    face(
      m,
      span,
      [0.05, 0.73],
      1.09,
      goods("#6a4a34", "#b0503c", 0.8, 0.7, 0.8, 0.35),
    );
    face(
      m,
      span,
      [1.7, 2.55],
      0.6,
      goods("#6a4a34", "#b0503c", 0.4, 0.85, 1, 0.5),
    );
    m.bar(
      [
        [span[0], 2.57, 0.6],
        [span[1], 2.57, 0.6],
      ],
      0.02,
      metal("#b8babc"),
      4,
    );
  }
  m.fine = false;
}

/** Shops side by side along the house walls, with their boards. */
function shops(m: Model, { walls, origin }: Lanes, trade: Trade): Board[] {
  const roll = dice(walls.length * 977 + trade.length);
  const boards: Board[] = [];
  const [first, count] = TRADES[trade];
  const gold = trade === "gold";
  const [high, out, y] = gold ? [0.92, 0.55, 3.52] : [0.62, 0.3, 3.38];
  const box = paint("#3b2c22", 0.3);
  let last = 0;
  for (const [x0, z0, x1, z1] of walls) {
    const l = Math.hypot(x1 - x0, z1 - z0);
    const turn = Math.atan2(z0 - z1, x1 - x0);
    const n = Math.max(Math.round(l / (gold ? 4.4 : 3.7)), 1);
    const w = (l - 0.1) / n;
    for (let i = 0; i < n; i++) {
      const t = (0.05 + w * (i + 0.5)) / l;
      const x = x0 + (x1 - x0) * t - origin[0];
      const z = z0 + (z1 - z0) * t - origin[1];
      // Half of the names in the hall are letters on the bare wall.
      const plain = trade === "mixed" && roll() < 0.55;
      m.at(x, 0, z, turn, () => {
        if (gold) jeweller(m, w, roll);
        else if (trade !== "mixed") stall(m, w, trade === "cloth", roll);
        else if (roll() < 0.2) shut(m, w);
        else stall(m, w, roll() < 0.4, roll, true);
        if (plain) return;
        m.box(
          [0, y - high / 2 - 0.05, out / 2],
          [w - 0.02, high + 0.1, out - 0.04],
          box,
        );
      });
      // Neighbours never sell the same thing.
      last = (last + 1 + Math.floor(roll() * (count - 1))) % count;
      boards.push({
        name: plain ? TRADES.plain[0] + (last % TRADES.plain[1]) : first + last,
        at: plain
          ? [x + Math.sin(turn) * 0.05, y + 0.25, z + Math.cos(turn) * 0.05]
          : [x + Math.sin(turn) * out, y, z + Math.cos(turn) * out],
        turn,
        w: gold ? w - 0.1 : Math.min(w - 0.1, high * 5.2),
        h: high,
      });
    }
  }
  return boards;
}

function market(
  data: Lanes,
  trade: Trade,
  rise: typeof GOLD_RISE | null,
  finish?: (m: Model) => THREE.Object3D,
) {
  const m = new Model(420);
  const slabs = paved(trade === "gold" ? "#737275" : "#6a6764", 0.4, 0.2, 0.8);
  const boards = shops(m, data, trade);
  data.lanes.forEach((stops, k) => {
    const q = lane(stops, data.origin);
    // Lanes that cross lie apart, and the hall lies over its square.
    const y = trade === "mixed" ? 0.3 : FLOOR + [0, 0.015, 0.03, -0.015][k];
    m.fine = true;
    ribbon(
      m,
      q,
      (i) => [q.room[i][0] + 0.3, y],
      (i) => [-q.room[i][1] - 0.3, y],
      slabs,
    );
    m.fine = false;
    if (trade === "mixed") hallRoof(m, q, 5.3);
    else if (trade === "gold") {
      goldRoof(m, q);
      for (const end of [0, q.n - 1]) boards.push(...goldGate(m, q, end));
      for (const t of [1, 2])
        boards.push(
          ...facing(q, Math.round((q.n * t) / 3), GOLD_GATE, 4.55, 2),
        );
    } else if (trade === "cloth") {
      pitchedRoof(m, q);
      boards.push(...facing(q, 0, GRAND_GATE, 4.35, 3.2, -0.2));
      boards.push(...facing(q, q.n - 1, GRAND_GATE, 4.35, 3.2, 0.2));
    } else flatRoof(m, q, 3.55 + (k % 2) * 0.14);
  });
  const extra = finish?.(m);
  const group = m.build();
  group.add(boardMesh(boards));
  if (extra) group.add(extra);
  return rise
    ? settle(group, data.origin, rise)
    : lay(group, [data.origin[0], data.origin[1]]);
}

/** The long house between the hall and the creek road, and the name outside. */
function deiraEnds(m: Model) {
  const [x0, z0] = deiraSouk.origin;
  const at = (x: number, z: number): Point => [2500 + x - x0, z - 7400 - z0];
  const plaster_ = paint("#c4a176", 0.45);
  // biome-ignore format: a table of corners
  const ring = [at(-279.4,-347.6),at(-271.4,-340.6),at(-226.5,-376.4),at(-202.4,-393.4),at(-174,-406),at(-176.6,-413.2),at(-205.5,-402.6),at(-230.9,-387.2),at(-278.4,-348.7)];
  m.tower(
    [
      { y: -0.6, p: ring },
      { y: 5.7, p: ring },
    ],
    plaster_,
    null,
  );
  m.plate({ y: 5.1, p: ring }, paint("#b5a58a", 0.1));
  m.fine = true;
  for (const [a, b] of [
    [ring[1], ring[2]],
    [ring[2], ring[3]],
    [ring[3], ring[4]],
  ]) {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    m.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      for (let x = 2.5; x < long - 1; x += 4.4) {
        m.box([x, 4.5, 0.3], [0.16, 0.16, 0.8], paint("#5a3a28", 0.3));
        face(m, [x + 1.2, x + 2.2], [1.2, 2.7], 0.03, paint("#4a2f22", 0.3));
        face(
          m,
          [x + 1.3, x + 2.1],
          [1.3, 2.6],
          0.05,
          weave("#8a5a3a", "#2a1b14", 0.14),
        );
      }
    });
  }
  m.fine = false;
  // Rose-coloured prayer house with a net of arches at the western end, on the free
  // corner between the lane of the Spice Souk and the long house.
  const rose = paint("#c98f74", 0.45);
  const [rx, rz] = at(-280, -339.5);
  m.at(rx, 0, rz, -0.72, () => {
    m.box([0, -0.5, 0], [6.4, 5.4, 8], rose);
    m.box([0, 4.8, 0], [6.8, 0.3, 8.4], rose);
    for (const s of [0, Math.PI / 2, Math.PI, -Math.PI / 2])
      m.at(0, 0, 0, s, () =>
        face(
          m,
          [-2.4, 2.4],
          [2.6, 4.5],
          s % Math.PI ? 3.23 : 4.03,
          weave("#dba98e", "#a96c52", 0.5, 0.3),
        ),
      );
  });
  const q = lane(deiraSouk.lanes[0], deiraSouk.origin);
  const turn = q.turn(0);
  const [x, , z] = q.at(0, 0, 0);
  const sign = (
    line: "deiraGate" | "deiraGateArabic",
    y: number,
    w: number,
  ) => ({
    line,
    at: [x - Math.cos(turn) * 0.5, y, z + Math.sin(turn) * 0.5] as Vec,
    turn: turn - Math.PI / 2,
    w,
  });
  return signMesh([
    sign("deiraGateArabic", 4.72, 3),
    sign("deiraGate", 4.36, 3),
  ]);
}

/** Name, model and place of every market. */
export const souks: [string, () => THREE.Group, readonly [number, number]][] = [
  ["Gold Souk", () => market(goldSouk, "gold", GOLD_RISE), goldSouk.origin],
  [
    "Grand Souq Bur Dubai",
    () => market(grandSouk, "cloth", GRAND_RISE),
    grandSouk.origin,
  ],
  [
    "Spice Souk",
    () => market(spiceSouk, "spice", SPICE_RISE),
    spiceSouk.origin,
  ],
  [
    "Grand Souq Deira",
    () => market(deiraSouk, "mixed", null, deiraEnds),
    deiraSouk.origin,
  ],
];
