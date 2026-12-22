import * as THREE from "three";
import {
  every,
  facade,
  grow,
  lamp,
  ledges,
  Model,
  metal,
  oval,
  paint,
  stone,
} from "./coat";
import { Faces, knots, panel, plank } from "./jlt-kit";
import type { Point } from "./kit";

/** Middle of the shaft and the corners of its two halves, from the outline. */
const CENTRE: Point = [12.5, 7.3];
/** North-east half: flat towards the metro, round towards the lake. */
const EAST: Point[] = [
  [22.5, 15.1],
  [28.7, 12.9],
  [33.5, 9.3],
  [35.4, 3.5],
  [34.8, -2.5],
  [30, -9.5],
  [21.9, -15.9],
  [14.9, -19.4],
  [6, -21.9],
];
/** South-west half: a half cylinder that ends flat in the south-east. */
const WEST: Point[] = [
  [0.8, -0.7],
  [-3.3, -0.7],
  [-8.2, 1],
  [-11.6, 5.1],
  [-12.5, 12.4],
  [-10.2, 18.3],
  [-3.3, 25.8],
  [8.8, 35.2],
];

/** Even points on a smooth line through the given ones. */
const smooth = (points: Point[], n: number) =>
  new THREE.CatmullRomCurve3(
    points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    "centripetal",
  )
    .getSpacedPoints(n)
    .map((p): Point => [p.x, p.z]);

/**
 * Almas Tower, 360 m, on its own island in the lakes of JLT: two offset halves
 * of unequal height, each with one flat end of green glass between piers,
 * above a podium of ribbed stone and pointed glass halls.
 */
export function almasTower(ring: Point[]) {
  const m = new Model(1500);
  const silver = facade("#c9d0d4", "#5f7f88", {
    pane: 1.6,
    storey: 4.1,
    band: 0.52,
    pier: 0.2,
    depth: 0.12,
  });
  const green = facade("#6f8f84", "#3f9a7c", {
    pane: 1.4,
    storey: 2.05,
    band: 0.05,
    pier: 0.05,
    depth: 0.04,
  });
  const hall = facade("#2f5a50", "#17705a", {
    pane: 1.9,
    storey: 1.9,
    band: 0.05,
    pier: 0.05,
    depth: 0.04,
  });
  const white = paint("#dfe4e6", 0.12);
  const pier = metal("#aab5bd", 0.08);
  const seam = metal("#5f6c73");
  const slate = metal("#6b7276", 0.05);
  const rib = stone("#a8978a", 0.12);
  const roofing = paint("#a3a7a8");

  // Podium: where the outline runs out to a point stands a glass hall with a
  // roof that rises to its tip; the walls between are ribbed stone.
  const n = ring.length;
  const reach = ([x, z]: Point) => Math.hypot(x - CENTRE[0], z - CENTRE[1]);
  const tips = ring.map((p, i) => {
    const [a, b] = [ring[(i + n - 1) % n], ring[(i + 1) % n]];
    return reach(p) > reach(a) + 7 && reach(p) > reach(b) + 7;
  });
  /** Moves a corner towards the shaft by `d` metres. */
  const pull = (p: Point, d: number): Point => {
    const k = d / reach(p);
    return [p[0] + (CENTRE[0] - p[0]) * k, p[1] + (CENTRE[1] - p[1]) * k];
  };
  const foot = (i: number) => (tips[i] ? pull(ring[i], 6) : ring[i]);
  const high = (i: number) => (tips[i] ? 19 : 13.5);
  const lines = new Faces();
  ring.forEach((_, i) => {
    const j = (i + 1) % n;
    const glazed = tips[i] || tips[j];
    m.sheet(
      1,
      1,
      (u, v) => {
        const k = u ? i : j;
        const [a, b] = [foot(k), ring[k]];
        const y = -1.5 + (high(k) + 1.5) * v;
        return [a[0] + (b[0] - a[0]) * v, y, a[1] + (b[1] - a[1]) * v];
      },
      glazed ? hall : rib,
    );
    const [p, q] = [ring[i], ring[j]];
    m.sheet(
      4,
      4,
      (u, v) => {
        const x = q[0] + (p[0] - q[0]) * u;
        const z = q[1] + (p[1] - q[1]) * u;
        const y = high(j) + (high(i) - high(j)) * u;
        return [
          x + (CENTRE[0] - x) * v,
          y + (17 - y) * v,
          z + (CENTRE[1] - z) * v,
        ];
      },
      metal("#8d9497", 0.04),
    );
    const top = glazed ? slate : rib;
    m.bar(
      [
        [p[0], high(i) + 0.1, p[1]],
        [q[0], high(j) + 0.1, q[1]],
      ],
      glazed ? 0.75 : 0.4,
      top,
      4,
    );
    // Deep grooves every two metres in the stone.
    const [e, f] = [pull(q, -0.2), pull(p, -0.2)];
    if (!glazed)
      for (const y of every(2, 12, 2))
        lines.quad(
          [e[0], y, e[1]],
          [f[0], y, f[1]],
          [f[0], y + 0.18, f[1]],
          [e[0], y + 0.18, e[1]],
        );
  });

  const back = smooth(EAST, 22);
  const round = smooth(WEST.slice(1), 26);
  for (const { p, top, tilt, flat } of [
    {
      p: [[-5.3, -7], WEST[0], ...back] as Point[],
      top: 292,
      tilt: -0.3,
      flat: [EAST[8], [-5.3, -7]] as Point[],
    },
    {
      p: [WEST[0], ...round, EAST[0]] as Point[],
      top: 262,
      tilt: 0.3,
      flat: [WEST[7], EAST[0]] as Point[],
    },
  ]) {
    m.solid(p, 10, top, silver, roofing);
    m.fine = true;
    ledges(m, () => p, every(16.4, top - 2, 4.1), 0.3, 0.22, white);
    m.fine = false;
    for (const y of [98.4, 184.5])
      m.solid(grow(p, 0.35), y, y + 4.6, metal("#7f8d91"), white);
    // Raised screen, cut on a slant around the roof.
    const count = p.length;
    m.sheet(
      count,
      1,
      (u, v) => {
        const [x, z] = p[(count - Math.round(u * count)) % count];
        return [x, top - 0.2 + v * (9 + (x - CENTRE[0]) * tilt), z];
      },
      silver,
    );
    // Flat end: green glass between two silver piers.
    const [a, b] = flat;
    const wide = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const mid: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let normal: Point = [(b[1] - a[1]) / wide, (a[0] - b[0]) / wide];
    if (normal[0] * (mid[0] - CENTRE[0]) + normal[1] * (mid[1] - CENTRE[1]) < 0)
      normal = [-normal[0], -normal[1]];
    m.at(mid[0], 0, mid[1], Math.atan2(normal[0], normal[1]), () => {
      const half = wide / 2;
      const inner = half * 0.44;
      const cap = top + 7;
      panel(m, -inner, inner, 10, cap, 0.35, green);
      const piers = new Faces();
      for (const side of [1, -1]) {
        const [x0, x1] = [side * inner, side * (half * 0.84)];
        const [l, r] = [Math.min(x0, x1), Math.max(x0, x1)];
        plank(
          piers,
          [
            [l, 10],
            [r, 10],
            [r, cap + 3],
            [l, cap + 3],
          ],
          -0.4,
          1.1,
        );
      }
      piers.into(m, pier);
      // Storeys without glass show as dark gaps.
      for (const y of [46, 98.4, 184.5])
        panel(m, -inner, inner, y, y + (y < 50 ? 1.6 : 4.6), 0.5, seam);
      m.fine = true;
      for (const y of every(14, cap, 4.1))
        lines.quad(
          [-inner, y, 0.45],
          [inner, y, 0.45],
          [inner, y + 0.14, 0.45],
          [-inner, y + 0.14, 0.45],
        );
      lines.into(m, seam);
      m.fine = false;
      m.box([0, cap, 0.2], [inner * 2, 1.2, 1], pier);
    });
    // A dark line under every ledge of the round side.
    m.fine = true;
    const curve = top > 280 ? back : round;
    for (const y of every(15.9, top - 2, 4.1))
      lines.band(grow(curve, 0.05).reverse(), y, y + 0.16);
    lines.into(m, seam);
    m.fine = false;
  }
  const [x, z] = [CENTRE[0] + 6, CENTRE[1] - 6];
  m.solid(
    oval(8, 6, 24, 0.86).map(([u, v]): Point => [u + x, v + z]),
    292,
    309,
    silver,
    white,
  );
  const mast: Point[] = [
    [309, 1.6],
    [326, 0.9],
    [360, 0.15],
  ];
  m.bar(
    [
      [x, 309, z],
      [x, 326, z],
    ],
    knots(mast, 309),
    white,
    10,
    knots(mast, 326),
  );
  m.bar(
    [
      [x, 326, z],
      [x, 360, z],
    ],
    knots(mast, 326),
    white,
    8,
    knots(mast, 360),
  );
  m.box([x, 359.6, z], [0.8, 0.8, 0.8], lamp("#ff3b2a", 1));
  return m.build();
}
