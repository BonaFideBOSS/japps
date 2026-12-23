// Lawn, terraces, paths and planting of the park in Dubai International
// Academic City. Trees, shrubs and lamps come with the map (sites/park.json).
import * as THREE from "three";
import {
  every,
  type Finish,
  facade,
  grow,
  lamp,
  leaf,
  Model,
  metal,
  paint,
  paved,
  rect,
  stone,
  type Vec,
} from "./coat";
import { TAKEN } from "./diac-areas";
import {
  BEDS,
  CAMPUS_LANE,
  CAR_PARK_EAST,
  CAR_PARK_SOUTH,
  FLOWERS,
  GREEN,
  LAND,
  LAWNS,
} from "./diac-park-data";
import type { Point } from "./kit";

const PAVING = paved("#a3a09b", 0.4, 0.2, 0.2);
const PLAZA = paved("#adadac", 0.45, 0.3, 0.25);
const PALE = paved("#c6c0b4", 1.2, 0.6, 0.25);
const BLOCKS = paved("#7f858b", 0.24, 0.12, 0.08);
const LINE = paint("#e2dfd8", 0.1);
const WHITE = stone("#e9e5dc", 0.3);
const TURF = leaf("#48682c");
const COVER = leaf("#59663a");
const HEDGES = ["#48592b", "#536632", "#41532a", "#5c6936"].map((h) => leaf(h));
const RED = leaf("#6b3a2a");
const PETALS = [leaf("#d3222f"), leaf("#e9e4de"), leaf("#c02a5a")];
const CONCRETE = paint("#a5a39e", 0.12);
const DARK = metal("#3a3d40");
const BRICK = paved("#5d3a2e", 0.3, 0.09);
const ROOF = metal("#c9cbca", 0.05);
const BLUE = paint("#2f9bd6", 0.35);
const GREY = paint("#5a5d62", 0.2);
const BULB = lamp("#ffe9c4", 1);

const ring = (flat: number[]): Point[] =>
  Array.from({ length: flat.length / 2 }, (_, i) => [
    flat[i * 2] / 10,
    flat[i * 2 + 1] / 10,
  ]);
/** Rounds the corners of an outline. */
const soft = (p: Point[]): Point[] =>
  p.flatMap((b, i) => {
    const a = p[(i + p.length - 1) % p.length];
    const c = p[(i + 1) % p.length];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const bend =
      ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / la / lc;
    if (bend > 0.988) return [b];
    const [s, t] = [Math.min(0.28 * la, 1) / la, Math.min(0.28 * lc, 1) / lc];
    return [
      [b[0] + (a[0] - b[0]) * s, b[1] + (a[1] - b[1]) * s],
      [b[0] + (c[0] - b[0]) * t, b[1] + (c[1] - b[1]) * t],
    ];
  });
const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};
const high = (path: Point[], y: number) => path.map(([x, z]): Vec => [x, y, z]);
const flat = (w: number, off = 0): Point[] => [
  [off + w / 2, 0],
  [off - w / 2, 0],
];
const block = (w: number, h: number): Point[] => [
  [w / 2, -0.1],
  [w / 2, h],
  [-w / 2, h],
  [-w / 2, -0.1],
];
/** A clipped hedge: slightly narrower at the top. */
const hedge = (w: number, h: number): Point[] => [
  [w / 2, 0],
  [w / 2 - 0.05, h - 0.12],
  [w / 2 - 0.2, h],
  [0.2 - w / 2, h],
  [0.05 - w / 2, h - 0.12],
  [-w / 2, 0],
];

/** A profile along a path, closed at both ends. */
function capped(m: Model, path: Vec[], profile: Point[], finish: Finish) {
  m.run(path, profile, finish);
  const last = path.length - 1;
  for (const [at, next, side] of [
    [path[0], path[1], -1],
    [path[last], path[last - 1], 1],
  ] as [Vec, Vec, number][]) {
    const l = Math.hypot(next[0] - at[0], next[2] - at[2]) || 1;
    const [ux, uz] = [
      (-side * (next[0] - at[0])) / l,
      (-side * (next[2] - at[2])) / l,
    ];
    const g = new THREE.BufferGeometry();
    const points = profile.flatMap(([u, h]) => [
      at[0] - uz * u,
      at[1] + h,
      at[2] + ux * u,
    ]);
    const out = profile.flatMap(() => [ux * side, 0, uz * side]);
    g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(out, 3));
    const index: number[] = [];
    for (let i = 2; i < profile.length; i++)
      index.push(0, side > 0 ? i - 1 : i, side > 0 ? i : i - 1);
    g.setIndex(index);
    m.add(g, finish);
  }
}

/** The great lawn is an oval; places around it are an angle and a distance. */
const [CX, CZ, RX, RZ] = [38.4, 60, 53.6, 52.2];
const around = (deg: number, d: number): Point => {
  const a = (deg * Math.PI) / 180;
  return [CX + (RX + d) * Math.cos(a), CZ + (RZ + d) * Math.sin(a)];
};
/** The stage in the south-east lies higher than the lawn. */
const HIGH = 1.6;
const rise = (deg: number) =>
  HIGH * smooth(12, 34, deg) * (1 - smooth(60, 80, deg));
/** Distance from the lawn to the outer edge of the walk around it. */
const walk = (deg: number) => {
  let d = 14;
  for (let i = 0; i < 6; i++) {
    const [x, z] = around(deg, d);
    d += 65 - Math.hypot(x - 45.2, z - 65.6);
  }
  return d + 3.75;
};
/** The pale path that runs around the outer terraces. */
const RIBBON = new THREE.CatmullRomCurve3(
  [
    [101.5, 91],
    [106, 95],
    [108.6, 104],
    [108.8, 114],
    [107.6, 124],
    [103, 134],
    [95, 140.4],
    [85, 143],
    [72, 140.4],
    [60, 135.6],
    [50, 133],
  ].map(([x, z]) => new THREE.Vector3(x, 0, z)),
)
  .getSpacedPoints(40)
  .map(({ x, z }): Point => [x, z]);
const RIBBON_POLAR = RIBBON.map(([x, z]) => {
  let [a, d] = [0, 25];
  for (let i = 0; i < 6; i++) {
    a = Math.atan2((z - CZ) / (RZ + d), (x - CX) / (RX + d));
    d += Math.hypot(x - CX, z - CZ);
    d -= Math.hypot((RX + d) * 0 + (x - CX), z - CZ);
    const [u, v] = [Math.cos(a), Math.sin(a)];
    d = (x - CX - RX * u) * u + (z - CZ - RZ * v) * v;
  }
  return [(a * 180) / Math.PI, d];
});
/** Foot of the bank behind the stage. */
const foot = (deg: number) => {
  const least = walk(deg) + 3.4;
  for (let i = 1; i < RIBBON_POLAR.length; i++) {
    const [[a, d], [b, e]] = [RIBBON_POLAR[i - 1], RIBBON_POLAR[i]];
    if (deg >= a && deg <= b)
      return Math.max(d + ((e - d) * (deg - a)) / (b - a) - 1.3, least);
  }
  return least;
};

type Edge = (deg: number) => [number, number];
/** A strip around the lawn between two edges, each a distance and a height. */
function strip(
  m: Model,
  [from, to]: number[],
  inner: Edge,
  outer: Edge,
  finish: Finish,
  step = 3,
) {
  const n = Math.ceil((to - from) / step);
  const wide = Math.abs(outer(from)[0] - inner(from)[0]);
  m.sheet(
    n,
    1,
    (u, v) => {
      const deg = from + (to - from) * u;
      const [d, y] = (v ? outer : inner)(deg);
      const [x, z] = around(deg, d);
      return [x, y, z];
    },
    finish,
    [((to - from) * Math.PI * RX) / 180, wide],
  );
}

function terraces(m: Model) {
  m.plate({ y: 0.09, p: every(0, 357, 3).map((deg) => around(deg, 0)) }, TURF);
  const PITCH = 2.3;
  const ranges = [
    [-138, 214],
    [-78, 112],
    [-62, 104],
    [-46, 97],
    [-34, 90],
  ];
  ranges.forEach(([from, to], k) => {
    const d = 0.9 + k * PITCH;
    const step = to - from > 200 ? 3 : 3.2;
    const angles = every(0, Math.round((to - from) / step), 1).map((i) =>
      Math.min(from + i * step, to),
    );
    const level = (deg: number, n: number) => (rise(deg) * n) / 5;
    const ends = (deg: number) =>
      smooth(from, from + 5, deg) * (1 - smooth(to - 5, to, deg));
    strip(
      m,
      [from, to],
      (deg) => [d - 0.9, level(deg, k) + 0.1],
      (deg) => [d - 0.2, level(deg, k) + 0.1],
      PALE,
    );
    capped(
      m,
      angles.map((deg): Vec => {
        const [x, z] = around(deg, d);
        const up = 0.46 - (0.4 * rise(deg)) / HIGH;
        return [x, level(deg, k + 1) + 0.06 + up * ends(deg), z];
      }),
      [
        [0.28, -0.7],
        [0.28, -0.04],
        [0.24, 0],
        [-0.24, 0],
        [-0.28, -0.04],
        [-0.28, -0.7],
      ],
      WHITE,
    );
    if (k < 4)
      strip(
        m,
        [Math.max(from, -80), Math.min(to, 114)],
        (deg) => [d + 0.2, level(deg, k + 1) + 0.08],
        (deg) => [d + PITCH - 0.9, level(deg, k + 1) + 0.08],
        TURF,
      );
  });
  // Soil of the narrow planters between the lawn and the walk.
  for (const [from, to, d] of [
    [106, 262, 2.6],
    [270, 330, 3.4],
  ])
    for (let a = from; a < to; a += 12.4)
      strip(
        m,
        [a, a + 9.4],
        () => [d - 0.7, 0.055],
        () => [d + 0.7, 0.055],
        COVER,
      );
  // A hedge closes the top row; behind it lie the walk and the stage.
  const top = 0.9 + 4 * PITCH;
  for (const [a, b] of [
    [-30, -14],
    [-10, 8],
    [12, 27],
    [31, 45],
    [52, 66],
    [70, 86],
  ])
    capped(
      m,
      every(a, b, 3).map((deg): Vec => {
        const [x, z] = around(deg, top + 1.2);
        return [x, rise(deg), z];
      }),
      hedge(1.3, 0.6),
      HEDGES[1],
    );
  strip(
    m,
    [12, 80],
    (deg) => [top + 0.2, rise(deg) + 0.07],
    (deg) => [walk(deg), rise(deg) + 0.07],
    PLAZA,
  );
  // The bank: rows of seats look back over the stage, planting falls outwards.
  const seats = (deg: number) => {
    const deep = foot(deg) - walk(deg);
    return Math.max(Math.min(11.4, deep - 6), 0);
  };
  const bank = (deg: number, s: number) => {
    const [d, crest] = [walk(deg), seats(deg)];
    const deep = foot(deg) - d;
    const peak = rise(deg) + (crest * 0.36) / 2.2;
    const y =
      s < crest
        ? rise(deg) + (s * 0.36) / 2.2
        : 0.05 + (peak - 0.05) * (1 - smooth(crest + 0.3, deep, s));
    return [d + s, y] as [number, number];
  };
  const rows = [0, 0.25, 0.5, 0.75, 1];
  for (const [i, finish] of [
    [0, TURF],
    [1, COVER],
  ] as [number, Finish][])
    for (let j = 1; j < rows.length; j++) {
      const at = (v: number) => (deg: number) => {
        const [c, deep] = [seats(deg), foot(deg) - walk(deg)];
        return bank(deg, i ? c + (deep - c) * v : c * v);
      };
      if (i || j === 1)
        strip(
          m,
          i ? [12, 80] : [28, 74],
          at(i ? rows[j - 1] : 0),
          at(i ? rows[j] : 1),
          finish,
          2.5,
        );
    }
  // Hedges step down the outer slope.
  for (const [k, share] of [0.12, 0.42, 0.72].entries())
    for (const [from, to] of [
      [24, 40],
      [43, 58],
      [61, 74],
    ])
      capped(
        m,
        every(from + k, to - k, 2).map((deg): Vec => {
          const [c, deep] = [seats(deg), foot(deg) - walk(deg)];
          const [d, y] = bank(deg, c + (deep - c) * share);
          const [x, z] = around(deg, d);
          return [x, y - 0.25, z];
        }),
        hedge(1.5, 0.85),
        HEDGES[(k + from) % 4],
      );
  for (let k = 0; k < 6; k++) {
    const s = 0.3 + k * 2.2;
    const path = every(26, 76, 1.5).filter((deg) => seats(deg) >= s - 0.4);
    if (path.length < 3) continue;
    capped(
      m,
      path.map((deg): Vec => {
        const [d, y] = bank(deg, Math.min(s, seats(deg)));
        const [x, z] = around(deg, d);
        return [x, y + 0.4, z];
      }),
      [
        [0.3, -0.6],
        [0.3, 0],
        [-0.3, 0],
        [-0.3, -0.6],
      ],
      WHITE,
    );
  }
  m.run(high(RIBBON, 0.075), flat(2), PALE);
  capped(
    m,
    high(RIBBON.slice(3), 0),
    block(0.4, 0.5).map(([u, h]) => [u + 1.4, h]),
    WHITE,
  );
}

/** At least `d` metres from the edge of a ring. */
function apart(p: Point[], x: number, z: number, d: number) {
  return p.every(([ax, az], i) => {
    const [bx, bz] = p[(i + 1) % p.length];
    const [ux, uz] = [bx - ax, bz - az];
    const t = Math.min(
      Math.max(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1), 0),
      1,
    );
    return Math.hypot(ax + ux * t - x, az + uz * t - z) >= d;
  });
}
/** Inside a ring and at least `d` metres from its edge. */
function within(p: Point[], x: number, z: number, d: number) {
  let odd = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [[ax, az], [bx, bz]] = [p[i], p[j]];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax)
      odd = !odd;
  }
  return odd && (!d || apart(p, x, z, d));
}

const AREAS = TAKEN.map((p) => {
  const [xs, zs] = [p.map(([x]) => x), p.map(([, z]) => z)];
  return {
    p,
    from: [Math.min(...xs), Math.min(...zs)],
    to: [Math.max(...xs), Math.max(...zs)],
  };
});
/** On the ground of a court or playground, or within `d` metres of it. */
const taken = (x: number, z: number, d: number) =>
  AREAS.some(
    ({ p, from, to }) =>
      x > from[0] - d &&
      z > from[1] - d &&
      x < to[0] + d &&
      z < to[1] + d &&
      (within(p, x, z, 0) || !apart(p, x, z, d)),
  );

/** Pavilions and the fountain: x, z, half sizes. */
const BUILT = [
  [-44, 157, 19, 17],
  [-31, 169, 8, 8],
  [152, -1, 13, 21],
  [38, -28, 15, 13],
  [0, 2, 26, 22],
  [75, 160, 6, 12],
];

/** Beds and lawns between the paths, each with a pale edge. */
function beds(m: Model) {
  m.plate({ y: 0.03, p: ring(LAND) }, PAVING);
  const lay = (flat: number[], finish: Finish) => {
    const p = soft(ring(flat));
    m.plate({ y: 0.045, p: grow(p, 0.17) }, PALE);
    m.plate({ y: 0.06, p }, finish);
    // Beds without courts or buildings are clipped flat, a hand above the path.
    const open =
      finish === COVER &&
      !TAKEN.some((area) => area.some(([x, z]) => within(p, x, z, 0))) &&
      !BUILT.some(([x, z]) => within(p, x, z, 0));
    if (open) {
      const inner = grow(p, -0.6);
      m.tower(
        [
          { y: 0.05, p: inner },
          { y: 0.24, p: grow(p, -0.7) },
        ],
        finish,
        finish,
      );
    }
  };
  BEDS.forEach((p) => {
    // The bed round the fountain is a lawn.
    lay(p, within(ring(p), -2, 3, 0) ? TURF : COVER);
  });
  LAWNS.forEach((p) => {
    lay(p, TURF);
  });
  GREEN.forEach((p) => {
    lay(p, TURF);
  });
  FLOWERS.forEach((p) => {
    lay(p, RED);
  });
  // The small lawn of the northern playground.
  const small: Point[] = [
    [81.5, -10.4],
    [83.4, -15.9],
    [86.8, -19.4],
    [90.6, -20.8],
    [94.8, -19.2],
    [98, -15],
    [99.5, -9.6],
    [99.2, -5],
    [96.4, -0.6],
    [91.6, 1.8],
    [86.4, 1],
    [82.4, -3],
  ];
  m.plate({ y: 0.075, p: small }, TURF);
}

function carPark(m: Model, line: number[], half: number, reserved: number[]) {
  const path = ring(line);
  m.run(high(path, 0.05), flat(half * 2), BLOCKS);
  for (const off of [-3.5, 0, 3.5])
    m.run(high(path, 0.07), flat(0.4, off), PALE);
  for (const off of [-half, half])
    capped(
      m,
      high(path, 0),
      block(0.3, 0.16).map(([u, h]): Point => [u + off, h]),
      WHITE,
    );
  // Bays on both sides of the aisle.
  let [rest, n] = [1.4, 0];
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const turn = Math.atan2(uz, -ux);
    for (let s = rest; s < l; s += 2.7, n++)
      for (const side of [-1, 1]) {
        const at = (along: number, off: number): Point => [
          a[0] + ux * (s + along) - uz * off * side,
          a[1] + uz * (s + along) + ux * off * side,
        ];
        const deep = half - 3.7;
        const [x, z] = at(0, 3.7 + deep / 2);
        m.plate(
          {
            y: 0.07,
            p: rect(0.16, deep - 0.3, turn).map(([u, v]) => [x + u, z + v]),
          },
          LINE,
        );
        if (side > 0 || !reserved.includes(n)) continue;
        // Bays for disabled drivers: a wheel, a back and a head in white.
        const [cx, cz] = at(1.35, 3.9 + deep / 2);
        m.fine = true;
        m.at(cx, 0.075, cz, turn, () => {
          m.add(
            new THREE.RingGeometry(0.42, 0.56, 14, 1, 0.9, 4.6).rotateX(
              -Math.PI / 2,
            ),
            LINE,
          );
          m.plate(
            { y: 0, p: rect(0.14, 0.9).map(([u, v]) => [u - 0.12, v - 0.5]) },
            LINE,
          );
          m.plate(
            { y: 0, p: rect(0.7, 0.13).map(([u, v]) => [u + 0.2, v - 0.1]) },
            LINE,
          );
          m.add(
            new THREE.CircleGeometry(0.16, 8)
              .rotateX(-Math.PI / 2)
              .translate(-0.12, 0, -1.2),
            LINE,
          );
        });
        m.fine = false;
      }
    rest = 2.7 - ((l - rest) % 2.7);
  }
}

/** Letters stand 2.3 m high and 60 cm deep, drawn in metres. */
function letters(m: Model) {
  const solid = (
    draw: (s: THREE.Shape) => void,
    x: number,
    finish: Finish,
    z = 0,
    deep = 0.6,
  ) => {
    const s = new THREE.Shape();
    draw(s);
    m.add(
      new THREE.ExtrudeGeometry(s, {
        depth: deep,
        bevelEnabled: false,
        curveSegments: 10,
      }).translate(x, 0.1, z - deep / 2),
      finish,
    );
  };
  const band = (
    x: number,
    y: number,
    r: number,
    w: number,
    a: number,
    b: number,
    clip: number[],
    finish: Finish,
  ) =>
    solid(
      (s) => {
        const arc = (q: number, from: number, to: number) =>
          every(0, 8, 1).map((i) => {
            const t = from + ((to - from) * i) / 8;
            return new THREE.Vector2(
              Math.min(Math.max(Math.cos(t) * q, clip[0] - x), clip[1] - x),
              Math.min(Math.max(Math.sin(t) * q + y, 0), 2.3),
            );
          });
        s.setFromPoints([...arc(r, a, b), ...arc(r - w, b, a)]);
      },
      x,
      finish,
      0,
      0.64,
    );
  const P = Math.PI;
  // D
  solid(
    (s) => {
      s.moveTo(0, 0);
      s.lineTo(1.25, 0);
      s.absarc(1.25, 1.15, 1.15, -P / 2, P / 2, false);
      s.lineTo(0, 2.3);
    },
    -4.4,
    GREY,
  );
  band(-3.4, 0.1, 1.05, 0.38, 0.1, P - 0.1, [-4.38, -2.2], BLUE);
  band(-3.5, 2.55, 0.85, 0.3, P * 1.1, P * 1.9, [-4.38, -2.2], BLUE);
  // I
  solid(
    (s) => {
      s.setFromPoints(
        [
          [0, 0],
          [0.75, 0],
          [0.75, 2.3],
          [0, 2.3],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
      );
    },
    -1.85,
    BLUE,
  );
  band(-1.5, 2.5, 0.75, 0.42, P * 1.2, P * 1.8, [-1.83, -1.12], GREY);
  // A
  solid(
    (s) => {
      s.setFromPoints(
        [
          [0, 0],
          [0.62, 0],
          [0.8, 0.45],
          [1.5, 0.45],
          [1.68, 0],
          [2.3, 0],
          [1.5, 2.3],
          [0.8, 2.3],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
      );
    },
    -0.85,
    GREY,
  );
  band(0.3, 0.55, 0.78, 0.32, 0.5, P - 0.5, [-0.6, 1.2], BLUE);
  band(0.3, 2.35, 0.55, 0.25, P * 1.18, P * 1.82, [-0.05, 0.65], BLUE);
  // C
  solid(
    (s) => {
      s.moveTo(2.05, 0);
      s.lineTo(1.15, 0);
      s.absarc(1.15, 1.15, 1.15, -P / 2, P / 2, true);
      s.lineTo(2.05, 2.3);
      s.lineTo(2.05, 1.68);
      s.lineTo(1.2, 1.68);
      s.absarc(1.2, 1.15, 0.53, P / 2, -P / 2, false);
      s.lineTo(2.05, 0.62);
    },
    1.6,
    BLUE,
  );
  band(2.75, 1.15, 1.15, 0.62, 2.5, 3.5, [1.6, 3.7], GREY);
  band(2.8, 1.15, 1.15, 0.55, 0.95, 1.5, [1.6, 3.6], GREY);
  // PARK in small letters on a low dark slab.
  m.box([5, 0.1, 0.1], [2.5, 0.55, 0.35], GREY);
  const small: number[][][] = [
    [
      [0, 0, 0.09, 0.4],
      [0, 0.31, 0.3, 0.09],
      [0.21, 0.16, 0.09, 0.24],
      [0, 0.14, 0.3, 0.08],
    ],
    [
      [0, 0, 0.09, 0.4],
      [0, 0.31, 0.3, 0.09],
      [0.21, 0, 0.09, 0.4],
      [0, 0.14, 0.3, 0.08],
    ],
    [
      [0, 0, 0.09, 0.4],
      [0, 0.31, 0.3, 0.09],
      [0.21, 0.16, 0.09, 0.24],
      [0, 0.14, 0.3, 0.08],
      [0.18, 0, 0.09, 0.16],
    ],
    [
      [0, 0, 0.09, 0.4],
      [0.09, 0.15, 0.1, 0.1],
      [0.19, 0.23, 0.1, 0.17],
      [0.19, 0, 0.1, 0.17],
    ],
  ];
  m.fine = true;
  small.forEach((bars, i) => {
    for (const [x, y, w, h] of bars)
      m.box([4.15 + i * 0.44 + x + w / 2, 0.17 + y, 0.3], [w, h, 0.05], BLUE);
  });
  m.fine = false;
}

/** Fountain, flowers and the name of the park on the axis of the campus hall. */
function entrance(m: Model) {
  // Here z runs from the hall towards the lawn; rings turn about z = 61.
  const arc = (r: number, deg: number): Point => {
    const a = (deg * Math.PI) / 180;
    return [r * Math.sin(a), 61 - r * Math.cos(a)];
  };
  const curve = (r: number, a: number, b: number, y: number, step = 4): Vec[] =>
    every(0, Math.round((b - a) / step), 1).map((i) => {
      const [x, z] = arc(r, a + ((b - a) * i) / Math.round((b - a) / step));
      return [x, y, z];
    });
  const sector = (r0: number, r1: number, a: number, b: number): Point[] => [
    ...curve(r0, a, b, 0).map(([x, , z]): Point => [x, z]),
    ...curve(r1, a, b, 0)
      .reverse()
      .map(([x, , z]): Point => [x, z]),
  ];
  m.at(-28, 0, -28, Math.atan2(0.6, 0.8), () => {
    m.plate({ y: 0.08, p: sector(4, 17.4, -62, 62) }, PLAZA);
    m.plate({ y: 0.08, p: sector(17.4, 20.4, -52, 52) }, PLAZA);
    m.plate(
      { y: 0.1, p: sector(20.4, 22.3, -17, 17) },
      paved("#eceae4", 0.16, 0.12),
    );
    for (const s of [-1, 1]) {
      const at = (a: number, b: number) => [
        Math.min(a * s, b * s),
        Math.max(a * s, b * s),
      ];
      // The bed ends sooner towards the campus wing in the south-west.
      const [a, b] = at(6, 38);
      capped(m, curve(15.3, a, b, 0), block(0.5, 0.45), WHITE);
      const [c, d] = at(19, 50);
      capped(m, curve(21.4, c, d, 0.05), hedge(1.2, 0.2), RED);
      capped(
        m,
        curve(25.4, s < 0 ? -36 : c, s < 0 ? d : 50, 0.05),
        hedge(3, 0.2),
        RED,
      );
      // Concrete wings fall from the cascade to the ground.
      const [e, f] = at(15.5, s < 0 ? 29 : 40);
      const wing = curve(27.3, e, f, 0, 2.5).map(([x, , z]): Vec => {
        const t = Math.min(Math.max((Math.hypot(x, 0) - 7) / 10, 0), 1);
        return [x, 0.1 + 1.75 * (1 - t) ** 1.4, z];
      });
      capped(
        m,
        wing,
        [
          [0.2, -1.9],
          [0.2, 0],
          [-0.2, 0],
          [-0.2, -1.9],
        ],
        CONCRETE,
      );
    }
    capped(m, curve(22.35, -16, 16, 0.05), hedge(0.45, 0.2), RED);
    // Dark cascade over a shallow pool with jets.
    m.sheet(
      12,
      1,
      (u, v) => {
        const [x, z] = arc(v ? 27.7 : 26.8, -15.5 + 31 * u);
        return [x, v ? 1.75 : 0.1, z];
      },
      paved("#4d4a47", 0.12, 0.06, 0.4),
      [14.6, 1.9],
    );
    capped(m, curve(27.9, -15.5, 15.5, 0), block(0.5, 1.85), metal("#4a4a4a"));
    m.plate(
      { y: 0.14, p: sector(23.8, 26.9, -15.5, 15.5) },
      metal("#5f7d86", 0.5),
    );
    capped(m, curve(23.7, -15.5, 15.5, 0), block(0.3, 0.2), stone("#4b4947"));
    // Behind the wall: flowers round the palms, clipped cover and a lawn.
    capped(m, curve(29.8, -22, 35, 0.05), hedge(2.6, 0.2), RED);
    m.fine = true;
    // Petunias over the beds, red with some white.
    const flowers: Point[] = [];
    for (const s of [-1, 1])
      for (const [r, wide] of [
        [21.4, 1],
        [25.4, 2.7],
      ])
        for (let i = 0; i < wide * 150; i++)
          flowers.push(
            arc(
              r + (hash(i * 3.1 + r) - 0.5) * wide,
              s * (19 + (s < 0 && r > 25 ? 17 : 31) * hash(i + r + s)),
            ),
          );
    for (let i = 0; i < 900; i++)
      flowers.push(
        arc(29.8 + (hash(i * 1.7) - 0.5) * 2.4, -22 + 57 * hash(i + 0.7)),
      );
    for (let i = 0; i < 60; i++)
      flowers.push(
        arc(22.35 + (hash(i) - 0.5) * 0.4, -16 + 32 * hash(i + 0.4)),
      );
    PETALS.forEach((finish, k) => {
      blossoms(
        m,
        flowers.filter((_, i) => (i % 9 < 7 ? 0 : i % 9 < 8 ? 1 : 2) === k),
        finish,
      );
    });
    for (let i = 0; i < 11; i++) {
      const [x, z] = arc(24.9 + (i % 2) * 0.8, -12.5 + i * 2.5);
      const h = 0.7 + 0.7 * hash(i);
      m.bar(
        [
          [x, 0.14, z],
          [x, 0.14 + h, z],
        ],
        0.03,
        lamp("#dfeaee", 0.3),
        4,
        0.01,
      );
    }
    m.fine = false;
    m.at(-0.4, 0, 39.7, 0, () => letters(m));
  });
}

/** Mirrors a place over the line from the campus hall across the lawn. */
const mirrored = ([x, z]: Point): Point => {
  const [u, v] = [x - 38, z - 60];
  const d = u * 0.6 + v * 0.8;
  return [38 + 1.2 * d - u, 60 + 1.6 * d - v];
};

/** Brick wings beside a court under a roof of staggered white panels. */
function pavilion(m: Model, put: (p: Point) => Point) {
  const wing = (p: Point[]) => {
    const q = p.map(put);
    m.solid(q, 0, 3.2, BRICK, ROOF);
    m.solid(grow(q, 0.18), 3.2, 3.75, DARK, DARK);
    m.plate({ y: 3.77, p: grow(q, -0.35) }, ROOF);
  };
  wing([
    [-60, 141.2],
    [-41.5, 141.2],
    [-41.5, 146.2],
    [-60, 146.2],
  ]);
  const [u, v] = [0.717, 0.697];
  const slant = (a: number, d: number): Point => [
    -58.2 + u * a + v * d,
    151.5 + v * a - u * d,
  ];
  wing([slant(0, 0), slant(22, 0), slant(22, 5.2), slant(0, 5.2)]);
  const roof: Point[] = [
    [-55, 146.4],
    [-34.5, 145.6],
    [-32.6, 162.5],
    [-38.6, 165],
  ];
  const inside = (x: number, z: number, d: number) => {
    let ok = true;
    roof.forEach((a, i) => {
      const b = roof[(i + 1) % 4];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      ok &&= ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / l > d;
    });
    return ok;
  };
  // Paved court below, with dark doors in the brick around it.
  m.plate({ y: 0.09, p: grow(roof, 0.6).map(put) }, PLAZA);
  for (const [a, b, w] of [
    [[-55, 146.26], [-51, 146.26], 2.6],
    [[-48, 146.26], [-44, 146.26], 2.6],
    [[-60.06, 142.2], [-60.06, 145.2], 2.9],
    [slant(6, 5.26), slant(9, 5.26), 2.6],
    [slant(13, 5.26), slant(17, 5.26), 2.6],
  ] as [Point, Point, number][]) {
    const [p, q] = [put(a), put(b)];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    m.box(
      [(p[0] + q[0]) / 2, 0.06, (p[1] + q[1]) / 2],
      [l, w, 0.14],
      facade("#33363a", "#28333a", {
        pane: 1,
        storey: 2.9,
        band: 0.04,
        pier: 0.08,
        depth: 0.05,
      }),
      Math.atan2(p[1] - q[1], q[0] - p[0]),
    );
  }
  const edge = roof.map(put);
  edge.push(edge[0]);
  capped(m, high(edge, 4.05), block(0.3, 0.45), DARK);
  for (const p of [
    ...roof,
    [-45, 146],
    [-33.6, 154],
    [-46.5, 155.6],
  ] as Point[]) {
    const [x, z] = put(p);
    m.box([x, 0, z], [0.22, 4.1, 0.22], DARK);
  }
  for (let j = 0; j < 7; j++) {
    const z = 147.4 + j * 2.55;
    const row = every(-54, -32, 1.5).filter((x) => inside(x, z, 0.2));
    if (row.length < 2) continue;
    m.bar(
      [
        put([row[0] - 0.6, z + 1.2]),
        put([row[row.length - 1] + 0.6, z + 1.2]),
      ].map(([x, w]): Vec => [x, 4.25, w]),
      0.09,
      DARK,
      4,
    );
    // Panels of three metres; every other row is moved by half of that.
    for (let i = -1; i < 8; i++) {
      const x = -53 + i * 3 + (j % 2) * 1.5;
      const corners: Point[] = [
        [x - 1.46, z - 1.2],
        [x + 1.46, z - 1.2],
        [x + 1.46, z + 1.2],
        [x - 1.46, z + 1.2],
      ];
      if (!corners.every(([a, b]) => inside(a, b, -0.25))) continue;
      if (hash(i * 7 + j * 3.1) < 0.16) continue;
      m.solid(
        corners.map(put),
        4.42,
        4.54,
        paint("#e8e6df", 0.15),
        paint("#efede6", 0.05),
      );
    }
  }
  // Fenced yard with the plant.
  m.fine = true;
  const yard = [slant(22, 0.2), slant(30, 0.2), slant(30, 5), slant(22, 5)].map(
    put,
  );
  yard.forEach((a, i) => {
    const b = yard[(i + 1) % 4];
    if (i === 3) return;
    for (const y of [0.1, 2.2])
      m.bar(
        [
          [a[0], y, a[1]],
          [b[0], y, b[1]],
        ],
        0.04,
        DARK,
        4,
      );
    for (let k = 0; k <= 12; k++)
      m.blade(
        [
          a[0] + ((b[0] - a[0]) * k) / 12,
          0.05,
          a[1] + ((b[1] - a[1]) * k) / 12,
        ],
        0.05,
        2.2,
        0,
        DARK,
      );
  });
  for (const a of [24, 26.5]) {
    const [x, z] = put(slant(a, 2.6));
    m.box([x, 0.05, z], [1.4, 1.3, 1.4], ROOF, 0.7);
  }
  m.fine = false;
}

/** Low café between the campus lane and the lawn. */
function cafe(m: Model) {
  m.at(37.5, 0, -27.5, 0.42, () => {
    const glass = facade("#6b5a50", "#2f3a40", {
      pane: 2.6,
      storey: 3.9,
      band: 0.12,
      pier: 0.08,
      depth: 0.2,
    });
    m.solid(rect(18, 12), 0, 3.9, glass, ROOF);
    m.box([-6.2, 0, 0.2], [6, 3.9, 12.3], paint("#8a6a5c", 0.15));
    m.solid(rect(22, 16), 3.9, 4.3, paint("#dedcd6", 0.15), metal("#8f9293"));
    m.box([-1.5, 4.3, -1.5], [9, 1.7, 5.5], paint("#9c7a6b", 0.12));
    for (const x of [-10.4, -3.5, 3.5, 10.4])
      m.box([x, 0, 7.6], [0.2, 3.9, 0.2], DARK);
  });
}

/** Granite tables and benches under a steel pergola. */
function pergola(m: Model, x: number, z: number, turn: number) {
  const GRANITE = stone("#c9c1b4");
  m.at(x, 0, z, turn, () => {
    for (const u of [-8, -4, 0, 4, 8])
      for (const v of [-2.6, 2.6]) m.box([u, 0, v], [0.16, 3, 0.16], DARK);
    for (const v of [-2.6, 2.6]) m.box([0, 3, v], [17, 0.24, 0.14], DARK);
    for (const u of every(-8.2, 8.3, 0.82))
      m.box([u, 3.24, 0], [0.1, 0.14, 6.4], DARK);
    m.fine = true;
    for (const u of [-6, -2, 2, 6])
      for (const [v, h, w, l] of [
        [0, 0.74, 0.8, 2.4],
        [-0.95, 0.45, 0.42, 2],
        [0.95, 0.45, 0.42, 2],
      ]) {
        m.box([u, h - 0.12, v], [l, 0.14, w], GRANITE);
        for (const k of [-1, 1])
          m.box(
            [u + k * (l / 2 - 0.14), 0.05, v],
            [0.24, h - 0.16, w - 0.04],
            GRANITE,
          );
      }
    m.fine = false;
  });
}

/** Slim columns with a bunch of small floodlights. */
function column(m: Model, [x, z]: Point, y: number, turn: number) {
  m.bar(
    [
      [x, y, z],
      [x, y + 9.2, z],
    ],
    0.11,
    DARK,
    5,
    0.075,
  );
  for (let i = 0; i < 5; i++) {
    const a = turn + (i - 2) * 0.5;
    const [u, v] = [Math.sin(a), Math.cos(a)];
    m.box(
      [x + u * 0.22, y + 7 + i * 0.42, z + v * 0.22],
      [0.2, 0.3, 0.26],
      DARK,
      a,
    );
    m.box(
      [x + u * 0.36, y + 7.04 + i * 0.42, z + v * 0.36],
      [0.16, 0.2, 0.05],
      BULB,
      a,
    );
  }
}

/** Blue wedges with a dark curved label. */
function totem(m: Model, x: number, z: number, turn: number) {
  m.at(x, 0, z, turn, () => {
    m.tower(
      [
        { y: 0, p: rect(1.05, 0.5) },
        { y: 2.5, p: rect(0.8, 0.36) },
        { y: 2.6, p: rect(0.66, 0.26) },
      ],
      paint("#2c7fb8", 0.45),
      paint("#2c7fb8", 0.45),
    );
    m.fine = true;
    for (const s of [-1, 1])
      m.sheet(
        8,
        1,
        (u, v) => {
          const a = -1.1 + 2.2 * u;
          const r = v ? 0.98 : 0.74;
          const y = 1.35 + Math.sin(a) * r;
          return [-0.55 + Math.cos(a) * r, y, s * (0.262 - 0.028 * y)];
        },
        GREY,
      );
    m.fine = false;
  });
}

/** Tufts of narrow blades that lean outwards: grasses, or flowers when low. */
function tufts(
  m: Model,
  places: Point[],
  finish: Finish,
  [tall, wide, blade, from]: number[],
  count = 11,
) {
  const g = new THREE.BufferGeometry();
  const size = places.length * count * 9;
  const [position, normal] = [new Float32Array(size), new Float32Array(size)];
  let o = 0;
  places.forEach(([x, z], n) => {
    const s = 0.75 + 0.5 * hash(n);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + n;
      const [u, v] = [Math.cos(a), Math.sin(a)];
      const lean = 0.35 + 0.65 * hash(n + i * 0.13);
      const [w, r] = [blade * s, wide * s * lean];
      const [bx, bz] = [x + u * 0.08, z + v * 0.08];
      const top = from + tall * s * (1.15 - 0.4 * lean);
      position.set([bx - v * w, from, bz + u * w], o);
      position.set([bx + v * w, from, bz - u * w], o + 3);
      position.set([x + u * r, top, z + v * r], o + 6);
      for (let k = 0; k < 9; k += 3) normal.set([u * 0.4, 0.9, v * 0.4], o + k);
      o += 9;
    }
  });
  g.setAttribute("position", new THREE.BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  m.add(g, finish);
}

/** Small petals that lie on a bed, each tilted its own way. */
function blossoms(m: Model, places: Point[], finish: Finish) {
  const g = new THREE.BufferGeometry();
  const position: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  places.forEach(([x, z], n) => {
    const a = n * 2.4;
    const r = 0.07 + 0.08 * hash(n);
    const y = 0.22 + 0.07 * hash(n + 0.5);
    for (let k = 0; k < 4; k++) {
      const t = a + (k * Math.PI) / 2;
      position.push(
        x + Math.cos(t) * r,
        y + (k % 2 ? 0 : k - 1) * r * 0.6,
        z + Math.sin(t) * r,
      );
      normal.push(Math.cos(a) * 0.4, 0.9, Math.sin(a) * 0.4);
    }
    const v = n * 4;
    index.push(v, v + 2, v + 1, v, v + 3, v + 2);
  });
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  m.add(g, finish);
}

export function diacPark() {
  const m = new Model(420);
  beds(m);
  terraces(m);
  entrance(m);
  carPark(m, CAR_PARK_SOUTH, 8.6, [0, 1, 2]);
  carPark(m, CAR_PARK_EAST, 8.2, [18, 19, 20]);
  const lane = ring(CAMPUS_LANE);
  m.run(high(lane, 0.05), flat(5), BLOCKS);
  for (const off of [-2.6, 2.6])
    capped(
      m,
      high(lane, 0),
      block(0.2, 0.14).map(([u, h]): Point => [u + off, h]),
      WHITE,
    );
  for (const [a, b] of [
    [
      [196, 0.7],
      [213.7, 0.4],
    ],
    [
      [-50.5, 199],
      [-53.3, 214.9],
    ],
  ] as Point[][])
    m.run(high([a, b], 0.055), flat(6.6), BLOCKS);
  // Low walls that flank the ways in from the ring road.
  for (const path of [
    [
      [99.6, 171.6],
      [106.6, 167.8],
      [113.2, 163.2],
    ],
    [
      [126.4, 155.2],
      [132, 150.4],
      [137, 145.2],
    ],
    [
      [-122.6, 152.4],
      [-118.4, 154.6],
      [-113.6, 153.6],
    ],
    [
      [162.6, -62.8],
      [166.2, -67],
      [167.2, -71.6],
    ],
  ] as Point[][])
    capped(m, high(path, 0), block(0.5, 0.5), WHITE);
  pavilion(m, (p) => p);
  pavilion(m, mirrored);
  cafe(m);
  pergola(m, 75, 160, Math.PI / 2);
  for (const deg of [
    -120, -92, -64, -38, -12, 14, 40, 64, 90, 118, 146, 172, 198,
  ])
    column(
      m,
      around(deg, deg > -40 && deg < 92 ? 11.9 : 2.3),
      rise(deg),
      Math.atan2(
        -Math.cos((deg * Math.PI) / 180),
        -Math.sin((deg * Math.PI) / 180),
      ),
    );
  for (const [x, z, turn] of [
    [-26.6, -14.8, 0.6],
    [-66.1, 65.9, 0.7],
    [-119.8, 115, 0.4],
    [-59.3, 157.7, 2.2],
    [-29.6, 127.7, 1.2],
    [96, 158, 2.4],
    [121, 134, 2.3],
    [106, 22, 0.3],
    [156, -24, 0.8],
    [64, -33, 0.5],
    [167.8, 19.6, 1.5],
  ])
    totem(m, x, z, turn);
  m.fine = true;
  // White seats along the walk.
  for (const deg of every(112, 250, 11)) {
    const [x, z] = around(deg, 8.6);
    m.box(
      [x, 0.04, z],
      [2.2, 0.42, 0.55],
      WHITE,
      Math.PI / 2 - (deg * Math.PI) / 180,
    );
  }
  const grass: Point[] = [];
  BEDS.forEach((flat_, i) => {
    const p = grow(ring(flat_), -0.75);
    p.forEach((a, k) => {
      const b = p[(k + 1) % p.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let s = 0.4; s < l; s += 1.1) {
        const patch = hash(
          Math.floor((a[0] + s) / 9) + Math.floor(a[1] / 9) * 17 + i,
        );
        if (
          patch < 0.24 &&
          !taken(
            a[0] + ((b[0] - a[0]) * s) / l,
            a[1] + ((b[1] - a[1]) * s) / l,
            0.5,
          )
        )
          grass.push([
            a[0] + ((b[0] - a[0]) * s) / l,
            a[1] + ((b[1] - a[1]) * s) / l,
          ]);
      }
    });
  });
  tufts(m, grass, leaf("#7d8f4a"), [0.75, 0.6, 0.035, 0.05]);
  tufts(
    m,
    grass.filter((_, i) => i % 2),
    leaf("#cfc69c"),
    [1.05, 0.55, 0.022, 0.05],
    5,
  );
  m.fine = false;
  return m.build();
}
