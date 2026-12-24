// Lakeside Residence in Cluster L of Jumeirah Lakes Towers, 129 m: a white grid
// with balconies in every third bay, blue glass at the top of the middle, a flat
// roof on tall white blades. The side to Cluster M follows a photograph of 24
// December 2026, the others repeat it.
import { chrome, every, facade, Model, paint, rect } from "./coat";
import { chance, Glazing, JOINT, steps } from "./jlt-corner-kit";
import { DEEP, Faces, finish, name } from "./jlt-kit";
import { centred, pane, ROOF, slat } from "./jlt-towers-kit";
import type { Point } from "./kit";

const STOREY = 3.45;
const WHITE = paint("#d5d8db", 0.06);
const SHADE = paint("#8a8f94");
const TEAL = [chrome("#7fb0c4"), chrome("#73a4b9"), chrome("#8bbccd")];
const ROOM = facade("#30383d", "#47676f", {
  pane: 1.7,
  storey: STOREY,
  band: 0.08,
  pier: 0.08,
  depth: 0.15,
});
const DIM = facade("#23282c", "#1d2a31", {
  pane: 1.7,
  storey: STOREY,
  band: 0.08,
  pier: 0.08,
  depth: 0.8,
});
/** Bays from left to right: width in shares, and whether it has a balcony. */
const BAYS: [number, boolean][] = [
  [2.1, false],
  [3.2, true],
  [1, false],
  [2.4, false],
  [2.4, false],
  [2.6, true],
  [1.4, false],
  [1.4, false],
  [2.6, true],
  [1.6, false],
  [1.6, false],
  [1.9, true],
  [1.6, false],
];

function face(m: Model, wide: number, y0: number, y1: number, front: boolean) {
  const f = new Faces();
  const shade = new Faces();
  const g = new Glazing();
  const all = BAYS.reduce((s, [w]) => s + w, 0);
  const ys = every(y0, y1, STOREY);
  let x = 0;
  const edges = [0];
  for (const [w, open] of BAYS) {
    const x1 = x + (w / all) * wide;
    pane(m, x, x1, y0, y1, open ? -0.9 : -0.25, open ? DIM : ROOM);
    if (open)
      for (const y of ys.slice(0, -1)) {
        shade.slab(
          [
            [x, -0.9],
            [x, 0.1],
            [x1, 0.1],
            [x1, -0.9],
          ],
          y - 0.1,
          y + 0.1,
        );
        shade.band(
          [
            [x + 0.2, 0.05],
            [x1 - 0.2, 0.05],
          ],
          y + 0.1,
          y + 0.75,
        );
      }
    edges.push(x1);
    x = x1;
  }
  shade.into(m, SHADE, JOINT);
  for (const [i, e] of edges.entries()) {
    const w = i === 3 || i === 5 ? 0.62 : 0.3;
    slat(f, [Math.max(e - w, 0), Math.min(e + w, wide)], [y0, y1], [-0.9, 0.2]);
  }
  for (const y of ys)
    f.band(
      [
        [0, 0.14],
        [wide, 0.14],
      ],
      y - 0.3,
      y + 0.42,
    );
  f.into(m, WHITE);
  if (!front) return;
  // Blue glass over the seven upper storeys, in the middle and on the right.
  const top = y1 - 0.2;
  for (const [a, b, n, down] of [
    [3, 5, 4, 7.2],
    [6, 8, 4, 7.2],
    [9, 11, 4, 7.2],
  ])
    g.field(
      steps(edges[a] + 0.4, edges[b] - 0.4, n),
      every(top - down * STOREY, top + 0.1, STOREY / 2),
      0.26,
      (i, j) => TEAL[Math.floor(chance(i, j, a) * 3)],
    );
  g.into(m);
}

export function lakesideResidence(ring: Point[]) {
  const m = new Model(500);
  // Corners without the points between them: south-west, south-east and so on.
  const p = ring.length > 4 ? corners(ring) : ring;
  const [, own] = centred(p);
  const sides = own.map((a, i): [Point, Point] => [a, own[(i + 1) % 4]]);
  const heading = ([a, b]: [Point, Point]) =>
    Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  const front = sides.findIndex(
    (s) => Math.cos(heading(s) - Math.PI / 4) > 0.9,
  );
  const shrink = (k: number) => own.map(([x, z]): Point => [x * k, z * k]);
  const low = 33;
  const top = 117.5;
  m.solid(shrink(0.98), DEEP, low, JOINT, ROOF);
  m.solid(shrink(0.86), low, top, JOINT, ROOF);
  const names: ReturnType<typeof name>[] = [];
  sides.forEach((_, i) => {
    for (const [k, y0, y1] of [
      [1, 2, low],
      [0.9, low + 2.8, top],
    ]) {
      const q = shrink(k);
      const [a, b] = [q[i], q[(i + 1) % 4]];
      const t = heading([a, b]);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      m.at(a[0], 0, a[1], t, () => face(m, l, y0, y1, k < 1 && i === front));
      if (k < 1 && i === front) {
        // Set back over the base, the name on a white beam before the terrace.
        m.at(a[0], 0, a[1], t, () => {
          const f = new Faces();
          slat(f, [l * 0.2, l * 0.86], [low - 0.4, low + 2.6], [0.9, 1.3]);
          f.into(m, WHITE);
        });
        const u = [Math.cos(t), -Math.sin(t)];
        const n = [Math.sin(t) * 1.34, Math.cos(t) * 1.34];
        names.push(
          name(
            "LAKESIDE RESIDENCE",
            17,
            "#33393f",
            [
              [
                [
                  a[0] + u[0] * l * 0.53 + n[0],
                  low + 1.1,
                  a[1] + u[1] * l * 0.53 + n[1],
                ],
                t,
              ],
            ],
            { reach: 700 },
          ),
        );
      }
      if (k < 1 && i === front)
        // Blades that rise through the flat roof like a comb.
        m.at(a[0], 0, a[1], t, () => {
          const f = new Faces();
          slat(f, [l * 0.42, l * 0.45], [low, 130], [-0.6, 1]);
          slat(f, [l * 0.53, l * 0.56], [low, 128.4], [-0.6, 1]);
          for (const s of [0.6, 0.65, 0.7, 0.75, 0.8, 0.85])
            slat(f, [l * s, l * s + 0.5], [104, 126], [-0.4, 1]);
          f.into(m, WHITE);
        });
    }
  });
  // Roof plate with an open lattice, plant screen with round holes behind it.
  const roof = own.map(([x, z]): Point => [x * 1.02, z * 1.02]);
  m.solid(roof, 121.6, 122.3, WHITE, WHITE);
  m.plate({ y: 121.58, p: roof }, SHADE);
  const [c, s] = [Math.cos(0.72), Math.sin(0.72)];
  m.solid(
    rect(26, 20).map(([x, z]): Point => [x * c + z * s, z * c - x * s]),
    top,
    127.5,
    paint("#7d8f8b"),
    ROOF,
  );
  return finish(m, 0, ...names);
}

/** The four corners of an outline that has extra points on its sides. */
function corners(ring: Point[]): Point[] {
  const n = ring.length;
  return ring.filter((b, i) => {
    const [a, c] = [ring[(i + n - 1) % n], ring[(i + 1) % n]];
    const u = [b[0] - a[0], b[1] - a[1]];
    const v = [c[0] - b[0], c[1] - b[1]];
    const l = Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]);
    return (u[0] * v[0] + u[1] * v[1]) / l < 0.7;
  });
}
