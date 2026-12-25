// Fence and school of Al Rahim Mosque on Al Seba Street: pale coursed stone, black
// iron with spears, scrolls and leaves, lanterns on the piers. Sizes after
// photographs from the street, December 2026.
import { lamp, metal, paint, type Vec } from "./coat";
import { slabs } from "./kg-kit";
import type { Point } from "./kit";
import {
  along,
  count,
  Faces,
  long,
  near,
  off,
  rod,
  type Street,
} from "./nasaq-kit";
import { plant, tree } from "./street-green";
import { pool, shade } from "./street-kit";
import { faces, lathe } from "./street-shapes";

const STONE = slabs("#d9cab0", 0.5, 0.35, 1.16);
const TRIM = paint("#ddd0b8", 0.35);
const IRON = paint("#1e1d1d", 0.04);
const WARM = lamp("#ffe3b0", 0.8);

/** Height of the low wall with its coping, of the piers, and of the iron on it. */
const LOW = 0.62;
const PIER = 1.98;
const RISE = 1.24;

/** Coping or cap: a slab that swells and draws in again, over a path or square. */
function moulding(
  m: Street,
  w: number,
  d: number,
  y: number,
  at: Point,
  turn: number,
  k = 1,
) {
  const step = (grow: number, y0: number, y1: number) =>
    m.box(
      [at[0], y + y0 * k, at[1]],
      [w + grow, (y1 - y0) * k, d + grow],
      TRIM,
      turn,
    );
  step(0.06, 0, 0.06);
  step(0.14, 0.06, 0.13);
  step(0.22, 0.13, 0.24);
  step(0.1, 0.24, 0.29);
}

/** Flat curl of iron in the plane of the fence, `s` says to which side. */
function curl(
  list: Vec[],
  x: number,
  y: number,
  r: number,
  s: 1 | -1,
  up: 1 | -1,
  z = 0,
) {
  const t = 0.013;
  const n = 5;
  const p = (k: number, out: number): Vec => {
    const a = (k / n) * Math.PI * 1.7;
    const q = r * (1 - 0.42 * (k / n)) + out;
    return [x + s * (r - Math.cos(a) * q), y + up * Math.sin(a) * q, z];
  };
  for (const k of count(0, n - 1)) {
    const [a, b, c, d] = [p(k, -t), p(k + 1, -t), p(k + 1, t), p(k, t)];
    if (s * up > 0) list.push(a, b, c, d);
    else list.push(b, a, d, c);
  }
}

/**
 * One field of iron from x = 0 to `w`, seen from the street: rails, and flat bars
 * between them. Spears, leaves and scrolls are in `ornaments`.
 */
function iron(m: Street, w: number, y: number) {
  const n = Math.max(Math.round(w / 0.205), 2);
  const rails = new Faces();
  const both = (f: Faces, [a, b]: Point, y0: number, y1: number, z: number) =>
    f
      .band(
        [
          [a, z],
          [b, z],
        ],
        y0,
        y1,
      )
      .band(
        [
          [b, -z],
          [a, -z],
        ],
        y0,
        y1,
      );
  for (const h of [0.02, 0.27, 0.86, 1.06])
    both(rails, [0, w], y + h, y + h + 0.032, 0.012);
  rails.into(m, IRON);
  near(m, () => {
    const bars = new Faces();
    for (const i of count(0, n)) {
      const x = Math.min(Math.max((i * w) / n, 0.012), w - 0.012);
      both(
        bars,
        [x - 0.012, x + 0.012],
        y,
        y + RISE + (i % 2 ? -0.03 : 0.16),
        0.009,
      );
    }
    bars.into(m, IRON);
  });
}

/** What one sees of a field from a few steps: spears with leaves, scrolls. */
export function ornaments(m: Street, w: number, y = LOW) {
  const n = Math.max(Math.round(w / 0.205), 2);
  near(m, () => {
    const flat: Vec[] = [];
    for (const i of count(0, n)) {
      const x = Math.min(Math.max((i * w) / n, 0.012), w - 0.012);
      const spear = i % 2 === 0;
      const top = spear ? RISE + 0.05 : RISE - 0.05;
      if (spear) {
        // Point with a collar, and a leaf that opens under the upper rail.
        lathe(
          m,
          [x, y + top, 0],
          [0.026, 0, 0.03, 0.02, 0.012, 0.035, 0.034, 0.055, 0, 0.17],
          IRON,
          4,
        );
        for (const s of [1, -1] as const) {
          const q = (u: number, v: number): Vec => [
            x + s * u,
            y + 0.72 + v,
            0.016,
          ];
          const [a, b, c, d] = [
            q(0.01, 0),
            q(0.1, 0.12),
            q(0.085, 0.15),
            q(0.008, 0.05),
          ];
          flat.push(...(s > 0 ? [a, b, c, d] : [b, a, d, c]));
        }
      } else {
        lathe(
          m,
          [x, y + top, 0],
          [0.014, 0, 0.03, 0.03, 0.028, 0.055, 0, 0.075],
          IRON,
          4,
        );
        for (const s of [1, -1] as const) {
          curl(flat, x + s * 0.014, y + 1.1, 0.05, s, 1);
          curl(flat, x + s * 0.014, y + 0.72, 0.045, s, -1);
          curl(flat, x + s * 0.014, y + 0.16, 0.045, s, -1);
        }
      }
    }
    faces(m, flat, IRON);
  });
}

/** Small lantern: a glass bowl in iron on a foot. */
function lantern(m: Street, [x, y, z]: Vec, k = 1) {
  lathe(
    m,
    [x, y, z],
    [0.09 * k, 0, 0.03 * k, 0.04 * k, 0.025 * k, 0.12 * k],
    IRON,
    6,
  );
  lathe(
    m,
    [x, y, z],
    [0.05 * k, 0.12 * k, 0.12 * k, 0.24 * k, 0.12 * k, 0.32 * k],
    WARM,
    6,
  );
  lathe(
    m,
    [x, y, z],
    [0.14 * k, 0.32 * k, 0.05 * k, 0.4 * k, 0.012 * k, 0.43 * k, 0, 0.52 * k],
    IRON,
    6,
  );
}

/** Pier of the fence; at a gate it carries an onion of iron bands. */
function pier(m: Street, p: Point, y: number, turn: number, gate: boolean) {
  const w = gate ? 0.86 : 0.7;
  const high = gate ? PIER + 0.18 : PIER;
  m.at(p[0], y, p[1], turn, () => {
    m.box([0, -0.5, 0], [w, high + 0.5, w], STONE);
    m.box([0, high, 0], [w + 0.08, 0.28, w + 0.08], TRIM);
    m.box([0, high + 0.4, 0], [0.17, 0.2, 0.17], WARM);
    near(m, () => {
      m.box([0, -0.5, 0], [w + 0.1, 0.5 + 0.34, w + 0.1], STONE);
      moulding(m, w, w, high, [0, 0], 0);
    });
    shade(m, [0, 0, 0], w + 0.1, w + 0.1, 0, { dark: 0.45 });
    const top = high + 0.29;
    if (!gate)
      near(m, () => {
        lathe(
          m,
          [0, top, 0],
          [0.3, 0, 0.26, 0.05, 0.12, 0.12, 0.08, 0.14],
          TRIM,
          8,
        );
        lantern(m, [0, top + 0.12, 0], 1.05);
      });
    else {
      lantern(m, [0, top, 0], 1.15);
      const band: Point[] = [
        [0.31, 0],
        [0.36, 0.3],
        [0.3, 0.54],
        [0.09, 0.86],
        [0.02, 1],
      ];
      for (const i of count(0, 7)) {
        const a = (i / 8) * Math.PI * 2;
        rod(
          m,
          band.map(
            ([r, h]): Vec => [Math.cos(a) * r, top + h, Math.sin(a) * r],
          ),
          0.014,
          IRON,
          3,
        );
      }
      for (const h of [0.02])
        rod(
          m,
          count(0, 12).map((i): Vec => {
            const a = (i / 12) * Math.PI * 2;
            return [Math.cos(a) * 0.33, top + h, Math.sin(a) * 0.33];
          }),
          0.012,
          IRON,
          4,
        );
      lathe(
        m,
        [0, top + 0.98, 0],
        [
          0.03, 0, 0.012, 0.05, 0.035, 0.1, 0.012, 0.15, 0.028, 0.2, 0.01, 0.24,
          0.02, 0.28, 0.006, 0.32, 0.006, 0.4,
        ],
        IRON,
        6,
      );
      const c: Vec[] = [];
      curl(c, -0.05, top + 1.42, 0.05, 1, 1);
      near(m, () => faces(m, c, IRON));
    }
    pool(m, [0, 0, 1], 4, "#ffdca4", 0.25);
  });
}

/** Gate leaf in a black frame, opened inwards by `open`. */
function leaf(m: Street, w: number, y: number, open: number) {
  m.at(0, y, 0, open, () => {
    const h = 1.62;
    for (const x of [0.03, w - 0.03])
      m.box([x, 0.06, 0], [0.06, h, 0.05], IRON);
    for (const v of [0.06, h]) m.box([w / 2, v, 0], [w, 0.06, 0.05], IRON);
    m.at(0.06, 0.1, 0, 0, () => iron(m, w - 0.12, 0));
  });
}

export interface Run {
  /** From where to where, and what stands at its end. */
  path: Point[];
  /** Metres from pier to pier. */
  step?: number;
  /** Its first and last pier belong to gates. */
  gates?: [boolean, boolean];
}

/** The fields between the piers of a run: middle, turn and width of the iron. */
export function fieldsOf({ path, step = 3.05 }: Run) {
  const list: { mid: Point; turn: number; w: number }[] = [];
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = long(a, b);
    const n = Math.max(Math.round(l / step), 1);
    for (const k of count(0, n - 1))
      list.push({
        mid: off(a, b, (l * (k + 0.5)) / n),
        turn: along(a, b),
        w: l / n - 0.7,
      });
  }
  return list;
}

/** Low wall, piers and iron along a path, seen from its right side. */
export function fenceRun(
  m: Street,
  { path, step = 3.05, gates = [false, false] }: Run,
  y: (p: Point) => number,
) {
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = long(a, b);
    const n = Math.max(Math.round(l / step), 1);
    const turn = along(a, b);
    for (const k of count(0, n)) {
      const p = off(a, b, (l * k) / n);
      const first = i === 1 && !k;
      const last = i === path.length - 1 && k === n;
      if (!k && i > 1) continue;
      pier(m, p, y(p), turn, (first && gates[0]) || (last && gates[1]));
      if (k === n) continue;
      const q = off(a, b, (l * (k + 1)) / n);
      const [w, foot] = [l / n - 0.7, Math.min(y(p), y(q))];
      const [cx, cz] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      m.at(cx, foot, cz, turn, () => {
        m.box([0, -0.5, 0], [w, LOW + 0.3, 0.42], STONE);
        m.box([0, LOW - 0.13, 0], [w, 0.13, 0.52], TRIM);
        near(m, () => {
          m.box([0, LOW - 0.2, 0], [w, 0.07, 0.48], TRIM);
        });
        shade(m, [0, 0, 0.1], w, 0.5, 0, { dark: 0.4, rim: 0.2 });
        m.at(-w / 2, 0, 0.02, 0, () => iron(m, w, LOW));
      });
    }
  }
}

/** Gate between two places: both leaves stand open towards the court. */
export function gateway(
  m: Street,
  a: Point,
  b: Point,
  y: (p: Point) => number,
  open: Point = [1.15, -1.3],
) {
  const l = long(a, b);
  const w = (l - 0.9) / 2;
  const turn = along(a, b);
  const foot = y(a);
  m.at(a[0], foot, a[1], turn, () => {
    m.at(0.45, 0, 0, 0, () => leaf(m, w, 0, open[0]));
    m.at(l - 0.45, 0, 0, Math.PI, () => leaf(m, w, 0, open[1]));
  });
}

/** Level cornice with a row of small teeth below it, along a ring. */
function cornice(m: Street, ring: Point[], y: number, big = 1) {
  const f = new Faces();
  const out = (r: number) =>
    ring.map((p, i): Point => {
      const n = ring.length;
      const [a, b] = [ring[(i + n - 1) % n], ring[(i + 1) % n]];
      const u = (q: Point, s: Point): Point => {
        const l = Math.hypot(s[0] - q[0], s[1] - q[1]) || 1;
        return [-(s[1] - q[1]) / l, (s[0] - q[0]) / l];
      };
      const [v, w] = [u(a, p), u(p, b)];
      const k = r / Math.max(1 + v[0] * w[0] + v[1] * w[1], 0.6);
      return [p[0] + (v[0] + w[0]) * k, p[1] + (v[1] + w[1]) * k];
    });
  const tier = (r: number, y0: number, y1: number) => {
    const p = out(r);
    f.band([...p, p[0]], y0, y1);
    const q = out(r - 0.2);
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length;
      f.quad(
        [p[i][0], y1, p[i][1]],
        [p[j][0], y1, p[j][1]],
        [q[j][0], y1, q[j][1]],
        [q[i][0], y1, q[i][1]],
      );
      f.quad(
        [q[i][0], y0, q[i][1]],
        [q[j][0], y0, q[j][1]],
        [p[j][0], y0, p[j][1]],
        [p[i][0], y0, p[i][1]],
      );
    }
  };
  tier(0.1 * big, y, y + 0.1 * big);
  tier(0.22 * big, y + 0.26 * big, y + 0.34 * big);
  tier(0.42 * big, y + 0.34 * big, y + 0.56 * big);
  f.into(m, TRIM);
  near(m, () => {
    const teeth: Vec[] = [];
    const p = out(0.17 * big);
    for (let i = 0; i < p.length; i++) {
      const [a, b] = [p[i], p[(i + 1) % p.length]];
      const l = long(a, b);
      const n = Math.max(Math.round(l / (0.26 * big)), 1);
      for (const k of count(0, n - 1)) {
        const [c, d] = [
          off(a, b, ((k + 0.2) * l) / n),
          off(a, b, ((k + 0.8) * l) / n),
        ];
        teeth.push(
          [c[0], y + 0.12 * big, c[1]],
          [d[0], y + 0.12 * big, d[1]],
          [d[0], y + 0.25 * big, d[1]],
          [c[0], y + 0.25 * big, c[1]],
        );
      }
    }
    faces(m, teeth, TRIM);
  });
}

/** Window with a round head in a stone frame, two lights over a bar. */
function arched(m: Street, x: number, y: number, w: number, h: number) {
  const r = w / 2;
  const at = (q: number, z: number): Vec[] => [
    [x - q, y, z],
    ...count(0, 10).map((i): Vec => {
      const a = Math.PI - (i / 10) * Math.PI;
      return [x + Math.cos(a) * q, y + h - r + Math.sin(a) * q, z];
    }),
    [x + q, y, z],
  ];
  const [inner, outer] = [at(r, 0.075), at(r + 0.24, 0.075)];
  const rim: Vec[] = [];
  for (let i = 1; i < inner.length; i++)
    rim.push(inner[i - 1], inner[i], outer[i], outer[i - 1]);
  faces(m, rim, TRIM);
  const glass: Vec[] = [];
  const back = at(r, 0.03);
  for (let i = 1; i < back.length; i++)
    glass.push([x, y, 0.03], back[i], back[i - 1], [x, y, 0.03]);
  faces(m, glass, metal("#5f7276", 0.12));
  const frame = paint("#3a2a22", 0.05);
  m.box([x, y, 0.05], [0.05, h - 0.04, 0.03], frame);
  m.box([x, y + (h - r) * 0.94, 0.05], [w, 0.09, 0.03], frame);
}

/** Square field with a carved round flower. */
function rosette(m: Street, x: number, y: number, w: number) {
  m.box([x, y - w / 2, 0.02], [w, w, 0.02], paint("#c9b999", 0.3));
  near(m, () => {
    for (const r of [0.42, 0.3, 0.16])
      rod(
        m,
        count(0, 16).map((i): Vec => {
          const a = (i / 16) * Math.PI * 2;
          return [x + Math.cos(a) * w * r, y + Math.sin(a) * w * r, 0.04];
        }),
        0.022,
        TRIM,
        4,
      );
    for (const i of count(0, 7)) {
      const a = (i / 8) * Math.PI * 2;
      rod(
        m,
        [
          x + Math.cos(a) * w * 0.16,
          y + Math.sin(a) * w * 0.16,
          0.04,
          x + Math.cos(a) * w * 0.42,
          y + Math.sin(a) * w * 0.42,
          0.04,
        ],
        0.018,
        TRIM,
        4,
      );
    }
  });
}

/**
 * The school at the corner of the court: three cornices, arched windows below,
 * a passage under its rear part. `ring` runs clockwise as seen from above, wall
 * 0 looks to the street.
 */
export function schoolHouse(
  m: Street,
  ring: Point[],
  y: number,
  windows: { wall: number; at: number[]; w?: number; h?: number }[],
  high = 11.4,
) {
  const tiers = [4.35, 8.55, high];
  m.tower(
    [
      { y: y - 1.2, p: ring },
      { y: y + high, p: ring },
    ],
    STONE,
    paint("#c9bca2"),
  );
  for (const h of tiers) cornice(m, ring, y + h - 0.5, h === high ? 1.25 : 1);
  for (const { wall, at, w = 1.75, h = 3.35 } of windows) {
    const [a, b] = [ring[wall], ring[(wall + 1) % ring.length]];
    m.at(a[0], y, a[1], along(a, b), () => {
      for (const x of at) {
        arched(m, x, 0.42, w, h);
        rosette(m, x, 9.75, 1.15);
      }
    });
  }
}

/** Bed along the fence in the court: low flowers in a black and white kerb, frangipani. */
export function courtBed(
  m: Street,
  path: Point[],
  y: (p: Point) => number,
  trees: number,
) {
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = long(a, b);
    const n = Math.max(Math.round(l / 0.9), 1);
    const turn = along(a, b);
    for (const k of count(0, n - 1)) {
      const [x, z] = off(a, b, ((k + 0.5) * l) / n);
      m.box(
        [x, y([x, z]) - 0.1, z],
        [l / n - 0.02, 0.26, 0.2],
        paint(k % 2 ? "#2d2c2b" : "#e7e2d6", 0.05),
        turn,
      );
      near(m, () => {
        for (const e of [0.35, 0.8]) {
          const [u, v] = off(a, b, ((k + 0.5) * l) / n, -e);
          plant(m, [u, y([u, v]), v], "flowers", {
            wide: 0.6,
            high: 0.26,
            petals: k % 3 ? ["white"] : ["magenta"],
            seed: k + e * 10,
          });
        }
      });
    }
    for (const k of count(0, trees - 1)) {
      const [x, z] = off(a, b, ((k + 0.5) * l) / trees, -0.75);
      tree(m, [x, y([x, z]), z], "frangipani", {
        high: 3.6 + 0.5 * ((k * 7) % 3),
        wide: 3.1,
      });
    }
  }
}
