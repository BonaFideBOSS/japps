// Ground, colours and small things for the land side of Downtown Dubai. All
// places are given in world metres, x east and z south of the Burj Khalifa's
// square on the map, and lie on the very triangles of the terrain.
import * as THREE from "three";
import {
  type Finish,
  lamp,
  Model,
  metal,
  paint,
  paved,
  spray,
  stone,
  type Vec,
} from "./coat";
import { adopt, type Point } from "./kit";
import {
  boards,
  clipped,
  dress,
  flags,
  mown,
  steel,
  wrapped,
} from "./marina-walk-skin";

/** Decimetres above the sea every 50 m, from [X, Z] to the right and down. */
const [X, Z] = [-600, -450];
// biome-ignore format: a table of heights
const NODES = [
  [16,16,16,18,20,23,26,29,32,34,36,37,37,37,37,36,34,33,32,30,29,29,28],
  [16,16,16,18,21,24,27,31,33,36,38,39,39,39,38,36,35,33,32,31,29,29,28],
  [16,16,17,19,22,25,28,31,34,37,39,40,40,39,38,37,35,33,32,30,29,28,28],
  [16,16,17,19,22,25,29,32,35,37,39,40,40,39,38,37,35,33,32,30,29,28,28],
  [16,16,17,20,23,26,29,32,35,37,38,39,39,39,37,36,34,32,31,30,29,28,27],
  [16,16,18,20,22,25,28,31,33,35,37,38,38,37,36,34,33,31,30,29,28,27,27],
  [16,16,18,20,22,24,27,29,31,33,34,35,35,34,33,32,31,29,28,27,27,27,27],
  [16,16,17,19,21,23,25,27,29,30,31,31,31,31,30,29,28,27,26,26,26,26,26],
  [16,16,17,18,20,21,22,24,25,26,27,27,27,27,26,26,25,24,24,24,24,25,25],
  [16,16,16,17,18,19,20,20,21,22,22,23,23,23,22,22,22,22,22,22,23,24,25],
  [16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,21,22,23,24],
  [16,16,16,16,16,16,16,16,16,12,16,16,16,16,16,4,0,5,19,20,22,23,24],
  [16,16,16,16,16,16,16,16,16,8,12,16,16,12,0,0,0,0,10,20,22,23,24],
  [16,16,16,16,16,16,16,16,16,16,12,8,0,0,0,0,4,5,0,0,17,24,25],
  [16,16,16,16,16,16,16,16,8,16,16,8,0,0,0,8,18,20,11,17,24,25,26],
  [16,16,16,16,16,16,16,16,8,16,16,16,4,4,8,13,20,17,24,25,26,27,27],
  [16,16,16,16,16,16,16,16,16,8,16,16,0,4,20,16,18,25,27,28,29,29,28],
  [16,16,16,16,16,16,16,16,16,13,4,14,5,5,23,25,27,29,30,31,31,31,30],
  [16,16,16,16,16,16,17,18,19,20,16,6,0,0,27,22,15,24,33,33,33,33,31],
  [16,16,16,16,16,17,19,20,22,23,25,26,28,15,15,17,34,35,36,36,35,34,32],
  [16,16,16,16,16,19,21,23,25,26,28,30,31,33,0,36,37,38,38,38,37,35,33],
  [16,16,16,16,17,20,22,25,27,29,31,33,34,36,37,38,39,40,39,39,37,36,34],
  [16,16,16,16,17,20,23,26,28,31,33,35,36,38,39,40,40,41,40,39,38,36,33],
  [16,16,16,16,17,20,23,26,29,32,34,36,37,39,40,41,41,41,40,39,37,35,33],
];

const cell = (x: number, z: number) => {
  const [u, v] = [(x - X) / 50, (z - Z) / 50];
  const i = Math.min(Math.max(Math.floor(u), 0), NODES[0].length - 2);
  const j = Math.min(Math.max(Math.floor(v), 0), NODES.length - 2);
  return [i, j, u - i, v - j];
};

/** Height of the terrain, see heightAt in grid.ts. */
export function groundAt(x: number, z: number) {
  const [i, j, fx, fz] = cell(x, z);
  const [a, b] = [NODES[j][i], NODES[j][i + 1]];
  const [c, d] = [NODES[j + 1][i], NODES[j + 1][i + 1]];
  return (
    (fx > fz
      ? a + fx * (b - a) + fz * (d - b)
      : a + fz * (c - a) + fx * (d - c)) / 10
  );
}

// ----- finishes -----

/** Long granite slabs in pinkish beige, as along the lake. */
export const SLABS = flags("#a99683", "#81776b", 1.2, 0.6, 0.34);
/** The dark bands between them. */
export const BAND = flags("#6b6a6a", "#525254", 1.2, 0.6, 0.26);
export const PALE = flags("#b9b1a3", "#968f83", 1.2, 0.6, 0.34);
/** Small grey setts, laid in arcs in reality. */
export const SETTS = flags("#817b74", "#605c57", 0.3, 0.2, 0.26);
export const KERB = stone("#98938a", 0.12);
export const DARK = stone("#55575a", 0.08);
export const GRANITE = paved("#7f8180", 0.9, 0.3, 0.14);
export const ROCK = paved("#9b9386", 1.2, 0.6, 0.2);
export const WHITE = paint("#e9e6df", 0.28);
export const LAWN = mown;
export const HEDGE = clipped("#6a8a36", "#87a548");
export const BLOOMS = clipped("#64802f", "#cf2a5c");
export const PETALS = clipped("#7d9152", "#f0eee6");
export const STEEL = steel("#aeb2b4");
export const POST = metal("#b9bcbd");
export const BLACK = metal("#2b2c2e");
export const WARM = lamp("#ffd9a0", 1);
export const COOL = lamp("#f4f2ea", 1);
export const FOAM = spray("#fff3d8", 1);
export const PLANKS = boards("#8a6a55", 0.15, "#5d4a3e");
export const BRONZE = metal("#6b5a48");

const tinted = (f: Finish, hex: string): Finish => {
  const v = Number.parseInt(hex.slice(1), 16);
  const c = [v >> 16, (v >> 8) & 255, v & 255];
  return { ...f, color: [...c, f.color[3]], tint: [...c, f.tint[3]] };
};
/** Trunks in the light of lamps at their foot; nothing by day. */
export const UPLIT = tinted(wrapped, "#f2bd74");
/** Trunks wound with strings of white lights; nothing by day. */
export const STRINGS = tinted(wrapped, "#fff0d2");

// ----- building -----

/** One place that stands on the ground at `middle`, drawn in world metres. */
export function place(
  [x, z]: Point,
  reach: number,
  draw: (m: Model) => void,
): THREE.Group {
  const m = new Model(reach);
  draw(m);
  const built = dress(m.build());
  const y = groundAt(x, z);
  built.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.translate(-x, -y, -z);
    o.geometry.computeBoundingSphere();
  });
  const group = new THREE.Group();
  adopt(group, built);
  return group;
}

/** Cuts a convex piece by the line where `side` is zero, keeping the rest. */
function cut(piece: Point[], side: (p: Point) => number) {
  const out: Point[] = [];
  piece.forEach((p, i) => {
    const q = piece[(i + 1) % piece.length];
    const [a, b] = [side(p), side(q)];
    if (a >= 0) out.push(p);
    if (a >= 0 !== b >= 0) {
      const t = a / (a - b);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  });
  return out;
}

/** Ground of any outline, laid `lift` metres above the terrain. */
export function lay(
  m: Model,
  ring: Point[],
  lift: number,
  finish: Finish,
  {
    turn = 0,
    holes = [],
    level,
  }: {
    /** Way the slabs run. */
    turn?: number;
    holes?: Point[][];
    /** A height of its own instead of the terrain's. */
    level?: number;
  } = {},
) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const all = [ring, ...holes].flat();
  const position: number[] = [];
  const index: number[] = [];
  const add = (piece: Point[]) => {
    if (piece.length < 3) return;
    const from = position.length / 3;
    let sum = 0;
    piece.forEach(([x, z], i) => {
      const [u, v] = piece[(i + 1) % piece.length];
      sum += x * v - u * z;
      const y = level ?? groundAt(x, z);
      position.push(x * cos - z * sin, y + lift, x * sin + z * cos);
    });
    if (Math.abs(sum) < 0.02) {
      position.length = from * 3;
      return;
    }
    for (let i = 2; i < piece.length; i++)
      index.push(
        from,
        from + (sum < 0 ? i - 1 : i),
        from + (sum < 0 ? i : i - 1),
      );
  };
  const faces = THREE.ShapeUtils.triangulateShape(
    ring.map(([x, z]) => new THREE.Vector2(x, z)),
    holes.map((h) => h.map(([x, z]) => new THREE.Vector2(x, z))),
  );
  for (const face of faces) {
    const piece = face.map((k) => all[k]);
    if (level !== undefined) {
      add(piece);
      continue;
    }
    const xs = piece.map(([x]) => (x - X) / 50);
    const zs = piece.map(([, z]) => (z - Z) / 50);
    const [i0, i1] = [Math.floor(Math.min(...xs)), Math.floor(Math.max(...xs))];
    const [j0, j1] = [Math.floor(Math.min(...zs)), Math.floor(Math.max(...zs))];
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const [x0, z0] = [X + i * 50, Z + j * 50];
        let q = cut(piece, ([x]) => x - x0);
        q = cut(q, ([x]) => x0 + 50 - x);
        q = cut(q, ([, z]) => z - z0);
        q = cut(q, ([, z]) => z0 + 50 - z);
        if (q.length < 3) continue;
        const [r, s] = [NODES[j], NODES[j + 1]];
        // Level or evenly tilted squares need no cut from corner to corner.
        if (r && s && r[i] + s[i + 1] === r[i + 1] + s[i]) add(q);
        else {
          add(cut(q, ([x, z]) => x - x0 - (z - z0)));
          add(cut(q, ([x, z]) => z - z0 - (x - x0)));
        }
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      position.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  g.setIndex(index);
  m.at(0, 0, 0, turn, () => m.add(g, finish));
}

const unit = (a: Point, b: Point): Point => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

/** The same line moved to its right by `d`, seen along it from above. */
export function beside(line: Point[], d: number, closed = false): Point[] {
  const n = line.length;
  return line.map((p, i) => {
    const before = line[i - 1] ?? (closed ? line[n - 1] : undefined);
    const after = line[i + 1] ?? (closed ? line[0] : undefined);
    const a = before ? unit(before, p) : unit(p, after as Point);
    const b = after ? unit(p, after) : a;
    const k = d / Math.max(1 + a[0] * b[0] + a[1] * b[1], 0.5);
    return [p[0] - (a[1] + b[1]) * k, p[1] + (a[0] + b[0]) * k];
  });
}

/** Smooth line through points, `n` steps between two of them. */
export function smooth(points: Point[], n = 4, closed = false): Point[] {
  const out: Point[] = [];
  const count = points.length;
  const at = (i: number) =>
    closed
      ? points[(i + count) % count]
      : points[Math.min(Math.max(i, 0), count - 1)];
  for (let i = 0; i < (closed ? count : count - 1); i++) {
    const [a, p, q, b] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const f = (j: 0 | 1) =>
        0.5 *
        (2 * p[j] +
          (q[j] - a[j]) * t +
          (2 * a[j] - 5 * p[j] + 4 * q[j] - b[j]) * t * t +
          (3 * p[j] - a[j] - 3 * q[j] + b[j]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  if (!closed) out.push(points[count - 1]);
  return out;
}

/** Points every `gap` metres along a line, and the turn that faces along it. */
export function along(line: Point[], gap: number, from = gap / 2) {
  const out: { at: Point; turn: number }[] = [];
  let left = from;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, v] = unit(a, b);
    for (; left <= l; left += gap)
      out.push({
        at: [a[0] + u * left, a[1] + v * left],
        turn: Math.atan2(-v, u),
      });
    left -= l;
  }
  return out;
}

export const ring = (x: number, z: number, r: number, n = 32, from = 0) =>
  Array.from({ length: n }, (_, i): Point => {
    const a = from + (i / n) * Math.PI * 2;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r];
  });

/** Part of a ring from one angle to another, clockwise as seen on the map. */
export const arc = (
  x: number,
  z: number,
  r: number,
  from: number,
  to: number,
  n = 16,
) =>
  Array.from({ length: n + 1 }, (_, i): Point => {
    const a = from + ((to - from) * i) / n;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r];
  });

/** A band of paving `w` metres wide along a line. */
export const band = (
  m: Model,
  line: Point[],
  w: number,
  lift: number,
  finish: Finish,
  closed = false,
) => {
  const [l, r] = [beside(line, -w / 2, closed), beside(line, w / 2, closed)];
  if (closed) lay(m, l, lift, finish, { holes: [r] });
  else lay(m, [...l, ...r.reverse()], lift, finish);
};

/** Line on the ground as a path for `Model.run`, `up` metres above it. */
export const over = (line: Point[], up = 0): Vec[] =>
  line.map(([x, z]) => [x, groundAt(x, z) + up, z]);

/** Something of one profile that follows the ground: a wall, hedge or seat. */
export function wall(
  m: Model,
  line: Point[],
  w: number,
  h: number,
  finish: Finish,
  { from = -0.2, top = finish }: { from?: number; top?: Finish } = {},
) {
  const path = over(line);
  m.run(
    path,
    [
      [w / 2, from],
      [w / 2, h],
    ],
    finish,
  );
  m.run(
    path,
    [
      [-w / 2, h],
      [-w / 2, from],
    ],
    finish,
  );
  m.run(
    path,
    [
      [w / 2, h],
      [-w / 2, h],
    ],
    top,
  );
  for (const [p, q] of [
    [line[0], line[1]],
    [line[line.length - 1], line[line.length - 2]],
  ]) {
    const [u, v] = unit(p, q);
    m.box(
      [p[0] + u * 0.02, groundAt(...p) + from, p[1] + v * 0.02],
      [w, h - from, 0.04],
      finish,
      Math.atan2(u, v),
    );
  }
}

/** A profile drawn once round a closed line. */
export function hem(
  m: Model,
  line: Point[],
  profile: Point[],
  finish: Finish,
  up = 0,
) {
  const path = over([...line, line[0]], up);
  m.run(path, profile, finish, [path[path.length - 2], path[1]]);
}

/** A closed bed: a kerb with something growing in it. */
export function bed(
  m: Model,
  outline: Point[],
  h: number,
  plants: Finish,
  { kerb = 0.12, edge = KERB }: { kerb?: number; edge?: Finish } = {},
) {
  let sum = 0;
  outline.forEach(([x, z], i) => {
    const [u, v] = outline[(i + 1) % outline.length];
    sum += x * v - u * z;
  });
  const loop = sum > 0 ? [...outline].reverse() : outline;
  if (kerb)
    hem(
      m,
      loop,
      [
        [0, -0.1],
        [0, kerb],
        [-0.16, kerb],
      ],
      edge,
    );
  const inner = beside(loop, -0.16, true);
  hem(
    m,
    inner,
    [
      [0, 0],
      [0, h],
    ],
    plants,
  );
  lay(m, inner, h, plants);
}

// ----- furniture -----

const POLE: Finish = POST;

/** Slender lamp of 5 m whose upper part glows, as along the park. */
export function wand(m: Model, [x, z]: Point, h = 5) {
  const y = groundAt(x, z);
  m.bar(
    [
      [x, y, z],
      [x, y + h - 1, z],
    ],
    0.085,
    POLE,
    6,
  );
  m.bar(
    [
      [x, y + h - 1, z],
      [x, y + h, z],
    ],
    0.09,
    COOL,
    6,
  );
}

/** Steel post with two long arms, 11 m, on the boulevard. */
export function mast(m: Model, [x, z]: Point, turn: number, h = 11) {
  const y = groundAt(x, z);
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [0.32, h, 0.2], POLE);
    for (const [s, l, up] of [
      [1, 3.4, h - 1.1],
      [-1, 2, h - 2.6],
    ]) {
      m.box([(s * l) / 2, up, 0], [l, 0.12, 0.16], POLE);
      m.box([s * (l - 0.75), up - 0.05, 0], [1.4, 0.05, 0.3], COOL);
    }
  });
}

/** Lamp of the lakeside: two posts, a cut steel screen and a lit box. */
export function lantern(m: Model, [x, z]: Point, turn: number) {
  m.at(x, groundAt(x, z), z, turn, () => {
    for (const s of [-0.28, 0.28]) m.box([s, 0, 0], [0.09, 4.7, 0.09], POLE);
    m.box([0, 0.9, 0], [0.47, 3, 0.03], SCREEN);
    m.box([0, 4.1, 0], [0.62, 0.6, 0.62], COOL);
    m.box([0, 4.7, 0], [0.7, 0.07, 0.7], POLE);
  });
}
const SCREEN = metal("#8f8a7c");

/** Low light among the plants. */
export function glim(m: Model, [x, z]: Point) {
  const y = groundAt(x, z);
  m.box([x, y, z], [0.2, 0.75, 0.2], POLE);
  m.box([x, y + 0.75, z], [0.26, 0.12, 0.26], WARM);
}

export function bollard(m: Model, [x, z]: Point, h = 1, r = 0.14) {
  const y = groundAt(x, z);
  m.bar(
    [
      [x, y, z],
      [x, y + h, z],
    ],
    r,
    STEEL,
    10,
  );
  m.bar(
    [
      [x, y + h, z],
      [x, y + h + 0.02, z],
    ],
    r * 0.96,
    STEEL,
    10,
    0.02,
  );
}

/** Light wound round the trunk of a palm that sites/downtown.json plants. */
export function glow(m: Model, [x, z]: Point, finish: Finish, size = 1) {
  const y = groundAt(x, z);
  const [a, b] = [0.29 * size, 6 * size];
  m.sheet(
    7,
    1,
    (u, v) => {
      const t = -u * Math.PI * 2;
      const lean = 0.11 * v * size;
      return [x + Math.cos(t) * a + lean, y + 0.1 + v * b, z + Math.sin(t) * a];
    },
    finish,
    [1.8, b],
  );
}

/** A column of foaming water: two crossed veils, wider at the top. */
export function jet(
  m: Model,
  [x, y, z]: Vec,
  w: number,
  h: number,
  turn: number,
  water: Finish = FOAM,
) {
  for (const a of [turn, turn + Math.PI / 2]) {
    const [c, s] = [Math.cos(a) * w, -Math.sin(a) * w];
    m.sheet(
      1,
      1,
      (u, v) => {
        const k = (u - 0.5) * (0.62 + 0.38 * v);
        return [x + c * k, y + h * v, z + s * k];
      },
      water,
    );
  }
}

/** Square bed of clipped green round the foot of a palm. */
export function collar(
  m: Model,
  [x, z]: Point,
  turn: number,
  r = 1.1,
  h = 0.45,
) {
  const y = groundAt(x, z);
  m.box([x, y + 0.08, z], [r * 2 + 0.24, 0.1, r * 2 + 0.24], KERB, turn);
  m.box([x, y + 0.1, z], [r * 2, h, r * 2], HEDGE, turn);
}

/** Railing by the water: posts, two rails and upright bars. */
export function railing(m: Model, line: Point[], h = 1.15) {
  const fine = m.fine;
  const rail = (y: number, w: number) =>
    m.run(
      over(line, y),
      [
        [-w, 0],
        [w, 0],
        [w, w * 1.6],
        [-w, w * 1.6],
        [-w, 0],
      ],
      STEEL,
    );
  m.run(
    over(line, h - 0.04),
    [
      [0, 0],
      [0, 0.09],
    ],
    STEEL,
  );
  m.fine = true;
  rail(h, 0.04);
  rail(0.12, 0.02);
  for (const { at, turn } of along(line, 2.4, 0.05))
    m.box([at[0], groundAt(...at), at[1]], [0.1, h, 0.06], STEEL, turn);
  for (const { at, turn } of along(line, 0.27))
    m.blade(
      [at[0], groundAt(...at) + 0.14, at[1]],
      0.035,
      h - 0.14,
      turn,
      STEEL,
    );
  m.fine = fine;
}

/** Whether a point lies in a closed outline. */
export const inside = ([x, z]: Point, loop: Point[]) => {
  let hit = false;
  loop.forEach(([ax, az], i) => {
    const [bx, bz] = loop[(i + 1) % loop.length];
    if (az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax))
      hit = !hit;
  });
  return hit;
};

/** The stretches of a line whose points pass a test. */
export function runs(line: Point[], pass: (p: Point) => boolean) {
  const out: Point[][] = [];
  let run: Point[] = [];
  for (const p of [...line, null]) {
    if (p && pass(p)) run.push(p);
    else {
      if (run.length > 1) out.push(run);
      run = [];
    }
  }
  return out;
}
