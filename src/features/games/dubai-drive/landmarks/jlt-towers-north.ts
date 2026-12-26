// Towers of Clusters R to Y in Jumeirah Lakes Towers. Heights: CTBUH; shapes
// after photographs of propsearch.ae and bayut.com and the user's picture of
// the row seen from Dubai Marina.
import {
  every,
  facade,
  grow,
  louvres,
  Model,
  metal,
  oval,
  paint,
  rect,
  type Vec,
} from "./coat";
import { bow, boxy, DEEP, Faces, facing, finish, name, side } from "./jlt-kit";
import {
  centred,
  guards,
  hoops,
  pane,
  RAIL,
  ROOF,
  slat,
  sloped,
  soften,
  stack,
  towards,
} from "./jlt-towers-kit";
import type { Point } from "./kit";

const STONE = "#dcd5c5";

/**
 * Al Seef Towers 2 and 3 and Tamweel Tower share one design: portals with a
 * flared cornice on the broad sides, white petals and a spire on the ends.
 */
function tulip(
  m: Model,
  ring: Point[],
  heading: number,
  word: string,
  top: number,
) {
  const [[x, z], own] = centred(ring);
  const { turn, w, d } = facing(own, heading);
  const stone = paint(STONE, 0.3);
  const white = paint("#efece4", 0.35);
  const under = paint("#8a857b");
  const storey = 3.6;
  const low = storey * 2;
  const [a, b] = [w / 2, d / 2];
  const ribbon = facade("#e6e2d8", "#2c7690", {
    pane: 1.5,
    storey,
    band: 0.3,
    pier: 0.02,
    depth: 0.12,
  });
  const holes = facade("#dcd5c5", "#1f3038", {
    pane: 1.7,
    storey,
    band: 0.42,
    pier: 0.3,
    depth: 0.35,
  });
  const loggia = facade("#d9d2c2", "#2b3a40", {
    pane: 3.4,
    storey,
    band: 0.3,
    pier: 0.08,
    depth: 1.3,
  });
  const teal = facade("#3f6470", "#1e5263", {
    pane: 1.2,
    storey: storey / 2,
    band: 0.06,
    pier: 0.05,
    depth: 0.03,
  });
  const floors = every(low + storey, top - 5, storey);
  const signs: [Vec, number][] = [];
  m.at(x, 0, z, turn, () => {
    m.solid(rect(w - 3, d), DEEP, top, stone, ROOF);
    m.solid(rect(w, d - 5), DEEP, top, stone, ROOF);
    // Cornice: a hollow curve that leans out over both broad sides.
    m.tower(
      [
        [0, 0],
        [4, 0.5],
        [7, 1.4],
        [9.4, 3],
        [10.6, 3.4],
      ].map(([y, k]) => ({ y: top + y, p: rect(w + 0.6, d + k * 2) })),
      stone,
      ROOF,
    );
    m.solid(rect(w - 5, d - 12), top + 10.6, top + 14.6, stone, ROOF);
    const f = new Faces();
    const slabs = new Faces();
    const rails = new Faces();
    for (const s of [0, Math.PI])
      side(m, s, b, () => {
        pane(m, -8.4, 8.4, 0, top - 14, 0.08, ribbon);
        pane(m, -8.4, 8.4, top - 13, top - 9, 0.08, paint("#2a3134"));
        slat(f, [-8.6, 8.6], [top - 14, top - 12.4], [0, 0.35]);
        for (const e of [1, -1]) {
          slat(f, [e * 8.8 - 0.35, e * 8.8 + 0.35], [0, top - 8], [0, 0.3]);
          for (const k of [12.2, 15.6])
            pane(m, e * k - 0.85, e * k + 0.85, low, top - 15, 0.05, holes);
        }
        f.into(m, stone);
      });
    for (const s of [1, -1])
      side(m, (s * Math.PI) / 2, a, () => {
        const reach = b - 3;
        pane(m, -3.2, 3.2, 0, top + 6, 0.1, teal);
        for (const e of [1, -1]) {
          const [p, q] = e > 0 ? [3.6, reach] : [-reach, -3.6];
          pane(m, p, q, low, top - 2, 0.06, loggia);
          const shelf = boxy(p + 0.2, q - 0.2, 1.4, 0);
          stack(slabs, shelf, floors, 0.35, 0.5);
          guards(rails, shelf, floors, 0.5, 1.1);
          slat(f, [e * 1 - 0.55, e * 1 + 0.55], [0, top + 17], [0.1, 1.4]);
          // Three petals on each half bend outwards.
          for (const [x0, x1, high] of [
            [1.4, 6, 17],
            [5.4, 11, 12],
            [b - 5, b + 3, 8],
          ]) {
            const n = 5;
            const at = (i: number): Point => {
              const t = i / n;
              return [
                e * (x0 + (x1 - x0) * t ** 2.4),
                top - 7 + (high + 7) * t,
              ];
            };
            for (let i = 0; i < n; i++) {
              const [[u0, h0], [u1, h1]] = [at(i), at(i + 1)];
              const [t0, t1] = [
                0.9 * (1 - (i / n) * 0.8),
                0.9 * (1 - ((i + 1) / n) * 0.8),
              ];
              const c: Vec[] = [
                [u0 - t0, h0, 1.5],
                [u0 + t0, h0, 1.5],
                [u1 + t1, h1, 1.5],
                [u1 - t1, h1, 1.5],
              ];
              f.quad(c[0], c[1], c[2], c[3]);
              f.quad(
                [u0 + t0, h0, 1.5],
                [u0 + t0, h0, -1.5],
                [u1 + t1, h1, -1.5],
                [u1 + t1, h1, 1.5],
              );
              f.quad(
                [u0 - t0, h0, -1.5],
                [u0 - t0, h0, 1.5],
                [u1 - t1, h1, 1.5],
                [u1 - t1, h1, -1.5],
              );
            }
          }
        }
        f.into(m, white, under);
        m.fine = true;
        slabs.into(m, white, under);
        rails.into(m, RAIL);
        m.fine = false;
        m.bar(
          [
            [0, top + 14, 0.8],
            [0, top + 17, 0.8],
            [0, top + 19, 0.8],
          ],
          0.7,
          white,
          6,
          0.12,
        );
      });
  });
  for (const k of [1, -1])
    signs.push([
      [
        x + Math.sin(turn) * k * (b + 0.3),
        top - 11,
        z + Math.cos(turn) * k * (b + 0.3),
      ],
      turn + (k > 0 ? 0 : Math.PI),
    ]);
  return name(word, 11, "#e8ecec", signs, { reach: 900 });
}

/** Cluster U: Al Seef Tower 3, Al Seef Tower 2 and Tamweel Tower. */
export function alSeefTowers(...rings: Point[][]) {
  const m = new Model(800);
  const names = [
    tulip(m, rings[0], 311, "AL SEEF 3", 144),
    tulip(m, rings[1], 41, "AL SEEF 2", 162),
    tulip(m, rings[2], 312, "TAMWEEL", 144),
  ];
  return finish(m, 0, ...names);
}

/** Fortune Executive Tower, 147 m: a tan drum with a blue ring, cut askew. */
export function fortuneExecutive(ring: Point[]) {
  const m = new Model(800);
  const [[ox, oz], own] = centred(ring);
  const { turn } = facing(own, 132);
  const cream = paint("#e3dccb", 0.3);
  const tan = paint("#c9a274", 0.3);
  const storey = 3.7;
  const wing = storey * 26;
  const drum = storey * 32;
  const blue = facade("#2a4d80", "#1b3f74", {
    pane: 1.3,
    storey: 3.6,
    band: 0.05,
    pier: 0.05,
    depth: 0.03,
  });
  const band = facade("#e3dccb", "#22303c", {
    pane: 1.5,
    storey,
    band: 0.48,
    pier: 0.03,
    depth: 0.2,
  });
  const brown = facade("#c9a274", "#26323b", {
    pane: 3.4,
    storey,
    band: 0.5,
    pier: 0.2,
    depth: 0.25,
  });
  const cx = -9.1;
  const circle = (r: number, n = 24) =>
    oval(r, r, n).map(([x, z]): Point => [x + cx, z + 0.7]);
  m.at(ox, 0, oz, turn, () => {
    // Low podium, then a cream block that ends under the drum.
    const low = rect(49, 33.4).map(([x, z]): Point => [x - 9, z]);
    const foot = rect(40, 33).map(([x, z]): Point => [x - 13.2, z]);
    const half = rect(24, 33).map(([x, z]): Point => [x - 21, z]);
    m.solid(low, DEEP, 9, cream, ROOF);
    m.solid(foot, 9, storey * 8, band, ROOF);
    m.solid(half, storey * 8, wing, band, ROOF);
    const attic = rect(20, 12).map(([x, z]): Point => [x - 20, z + 6]);
    m.solid(attic, wing, wing + 4.6, cream, ROOF);
    m.solid(circle(15), storey * 8, drum, brown, ROOF);
    m.solid(circle(15.8), drum, drum + 8, blue, ROOF);
    const crown = facade("#e6dcc8", "#26323b", {
      pane: 1.6,
      storey: 2.9,
      band: 0.55,
      pier: 0.02,
      depth: 0.2,
    });
    m.solid(circle(13.4), drum + 8, drum + 16, crown, ROOF);
    // Smooth shell over it, cut in one slope that is highest in the west.
    const h = towards(255) - turn;
    const [ux, uz] = [Math.sin(h), Math.cos(h)];
    sloped(
      m,
      circle(13.5),
      drum + 13,
      ([x, z]) => {
        const s = ((x - cx) * ux + (z - 0.7) * uz) / 13.5;
        return (
          drum +
          14 +
          14.6 * Math.sin(Math.min((s + 1) * 0.62, 1) * Math.PI * 0.5)
        );
      },
      tan,
      tan,
    );
    // Deep blue glass down the side towards the highway.
    const f = new Faces();
    const k = towards(35) - turn;
    f.band(
      Array.from({ length: 9 }, (_, i): Point => {
        const a = k + (i / 8 - 0.5) * 1.5;
        return [Math.sin(a) * 15.35 + cx, Math.cos(a) * 15.35 + 0.7];
      }),
      9,
      drum,
    );
    f.into(m, blue);
    m.bar(
      [
        [cx - 9, 140, -2],
        [cx - 9, 156, -2],
      ],
      0.3,
      metal("#d9d7cf"),
      5,
    );
    // Deep blue shaft and balcony teeth on the short side of the block.
    side(m, -Math.PI / 2, 33.1, () => {
      pane(m, -4, 4, storey, wing - 2, 0.1, blue);
      const g = new Faces();
      for (const e of [1, -1])
        stack(
          g,
          e > 0 ? boxy(9, 16, 1.2) : boxy(-16, -9, 1.2),
          every(storey * 9, wing - 3, storey),
          0.4,
          1.2,
        );
      m.fine = true;
      g.into(m, cream, paint("#8a8375"));
      m.fine = false;
    });
    side(m, 0, 16.8, () => {
      slat(f, [-32, -4], [wing - 13, wing - 11.6], [0, 0.6]);
      pane(m, -27, -15, wing - 11, wing - 2.6, 0.12, blue);
      f.into(m, cream);
    });
  });
  return finish(m, 0);
}

/** Lakeshore Tower, 165 m: a white grid that steps in to a latticed dome. */
export function lakeshoreTower(ring: Point[]) {
  const { turn } = facing(ring, 72);
  const m = new Model(900);
  const white = paint("#e7e1d2", 0.32);
  const storey = 3.4;
  const [y1, y2, y3] = [storey * 33, storey * 37, storey * 43];
  const grid = facade("#e7e1d2", "#232c33", {
    pane: 1.75,
    storey,
    band: 0.3,
    pier: 0.34,
    depth: 0.35,
  });
  const curve = facade("#e7e1d2", "#263038", {
    pane: 2.2,
    storey,
    band: 0.24,
    pier: 0.12,
    depth: 0.9,
  });
  m.at(0, 0, 0, turn, () => {
    m.solid(rect(27, 27), DEEP, y1, grid, ROOF);
    m.solid(rect(33, 20), DEEP, y1 - storey * 3, grid, ROOF);
    m.solid(rect(20, 33), DEEP, y1 - storey * 3, grid, ROOF);
    m.solid(rect(24, 24), y1, y2, grid, ROOF);
    m.solid(oval(14.2, 14.2, 28), y2 - 6, y3, curve, ROOF);
    for (const y of [y1 - storey * 3, y1, y2])
      m.solid(oval(15, 15, 28), y - 0.7, y + 0.5, white, ROOF);
    const f = new Faces();
    for (const k of [0, 1, 2, 3])
      side(m, (k * Math.PI) / 2, 16.5, () => {
        // Bowed bay between two white posts, belted every eight storeys.
        const bay = [
          [-6, 0] as Point,
          ...bow(-6, 6, 2.6, 6, 0.1),
          [6, 0] as Point,
        ];
        f.band(bay, 0, y1 - storey * 2);
        f.into(m, curve);
        for (const y of every(storey * 9, y1, storey * 8))
          f.slab(
            bay.map(([x, z]): Point => [x * 1.02, z + 0.35]),
            y - 0.6,
            y + 0.8,
            true,
          );
        for (const x of [-7, 7])
          slat(f, [x - 0.8, x + 0.8], [DEEP, y1 + 2], [-1, 0.5]);
        f.into(m, white);
      });
    m.solid(oval(14.9, 14.9, 28), y3 - 0.6, y3 + 1.4, white, ROOF);
    m.solid(oval(9.4, 9.4, 20), y3 + 1.4, y3 + 3.4, white, ROOF);
    // Lattice dome: ribs that cross on the way to the tip.
    const n = 10;
    const at = (t: number, k: number): Vec => {
      const r = 9.8 * Math.cos(k * Math.PI * 0.5) ** 0.8;
      return [
        Math.cos(t) * r,
        y3 + 3.2 + 15.6 * Math.sin(k * Math.PI * 0.5) ** 1.15,
        Math.sin(t) * r,
      ];
    };
    for (let i = 0; i < n; i++)
      for (const s of [1, -1]) {
        const t = (i / n) * Math.PI * 2;
        m.bar(
          [0, 0.35, 0.7, 0.98].map((k) => at(t + s * k * 0.7, k)),
          0.28,
          white,
          3,
        );
      }
  });
  return finish(
    m,
    0,
    name(
      "LAKE SHORE TOWER",
      7,
      "#6f5a48",
      [[[Math.sin(turn) * 17.2, 7.6, Math.cos(turn) * 17.2], turn]],
      { reach: 350 },
    ),
  );
}

/** LIWA Heights, 148 m: teal ribbons under a wide flared cornice. */
export function liwaHeights(ring: Point[]) {
  const { turn, w, d } = facing(ring, 312);
  const m = new Model(700);
  const sand = paint("#d3c7ae", 0.25);
  const storey = 3.45;
  const low = storey * 5;
  const top = storey * 40;
  const ribbon = facade("#e4decf", "#2b8794", {
    pane: 1.5,
    storey,
    band: 0.14,
    pier: 0.04,
    depth: 0.08,
  });
  const rooms = facade("#e0d8c6", "#2d6f7d", {
    pane: 1.7,
    storey,
    band: 0.4,
    pier: 0.3,
    depth: 0.2,
  });
  const base = facade("#b9a583", "#3d5359", {
    pane: 3.6,
    storey: 4.3,
    band: 0.34,
    pier: 0.2,
    depth: 0.3,
  });
  const [a, b] = [w / 2, d / 2];
  m.solid(rect(w, d), DEEP, low, base, ROOF);
  m.solid(rect(w - 2.4, d - 2.4), low, top - 3, rooms, ROOF);
  for (const [t, out, wide] of [
    [0, b, w],
    [Math.PI, b, w],
    [Math.PI / 2, a, d],
    [-Math.PI / 2, a, d],
  ])
    side(m, t, out, () => {
      const f = new Faces();
      const half = wide / 2;
      for (const e of [1, -1]) {
        const [p, q] = e > 0 ? [half * 0.32, half] : [-half, -half * 0.32];
        slat(f, [p, q], [low, top - 6], [-1.4, 0]);
        f.into(m, ribbon);
      }
      for (const y of [storey * 19])
        slat(f, [-half * 0.3, half * 0.3], [y, y + 2.4], [-1.2, -0.7]);
      f.into(m, sand);
    });
  m.tower(
    [
      { y: top - 3, p: rect(w - 2, d - 2) },
      { y: top + 1.4, p: rect(w + 0.6, d + 0.6) },
      { y: top + 5, p: rect(w + 5, d + 5) },
      { y: top + 6, p: rect(w + 5.2, d + 5.2) },
    ],
    sand,
    ROOF,
  );
  m.box([0, top + 6, 0], [w * 0.5, 4, d * 0.45], sand);
  return finish(
    m,
    turn,
    name("LIWA HEIGHTS", 9, "#4e463a", [[[-6, low - 3, b + 0.15], 0]], {
      reach: 400,
    }),
  );
}

/**
 * Jumeirah Business Centres 2, 3 and 5, 149 m: a smooth glass slab over open
 * parking floors with an open visor on top, stepped shafts behind it.
 */
export function businessCentre(
  ring: Point[],
  heading: number,
  wall: string,
  glass: string,
) {
  const { turn } = facing(ring, heading);
  // The mapped outline ends with the glass lobby at the back, 15.4 m behind.
  const back = 7;
  const shift: Point = [Math.sin(turn) * back, Math.cos(turn) * back];
  const m = new Model(700);
  const skin = facade(wall, glass, {
    pane: 1.5,
    storey: 3.6,
    band: 0.03,
    pier: 0.03,
    depth: 0.02,
  });
  const night = facade("#33383d", "#1d242b", {
    pane: 3,
    storey: 3.6,
    band: 0.14,
    pier: 0.08,
    depth: 1,
  });
  const frame = paint(wall, 0.1);
  const pale = paint("#c9cac8", 0.25);
  const low = 25.2;
  const top = 143;
  m.at(shift[0], 0, shift[1], turn, () => {
    m.solid(
      rect(24.6, 27).map(([x, z]): Point => [x, z - 9]),
      DEEP,
      137,
      night,
      ROOF,
    );
    const slab = rect(31, 11).map(([x, z]): Point => [x, z + 9.9]);
    m.solid(slab, low, top, skin, ROOF);
    m.plate({ y: low - 0.02, p: slab }, frame);
    m.solid(
      rect(27, 9).map(([x, z]): Point => [x, z + 9.4]),
      DEEP,
      low,
      paint("#4a4d4f"),
      ROOF,
    );
    const f = new Faces();
    const g = new Faces();
    // White parking floors between posts under the slab.
    side(m, 0, 15.4, () => {
      for (const y of every(4.6, low - 1, 4.1))
        slat(f, [-15.5, 15.5], [y - 0.5, y + 1.1], [-2, -0.1]);
      for (const x of every(-14.9, 15.1, 5.96))
        slat(f, [x - 0.5, x + 0.5], [DEEP, low], [-1.6, 0]);
      f.into(m, pale);
      // The open visor stands a little in front of the glass.
      slat(g, [-16.1, 16.1], [147.2, 149], [-1.2, 1.8]);
      slat(g, [-16.1, 16.1], [147.2, 149], [-11.4, -10]);
      for (const e of [1, -1])
        slat(
          g,
          [Math.min(e * 14.9, e * 16.1), Math.max(e * 14.9, e * 16.1)],
          [147.2, 149],
          [-11, 1.8],
        );
      for (const x of every(-15, 15.2, 4.2))
        slat(g, [x - 0.35, x + 0.35], [top, 147.2], [-0.6, 0.6]);
      for (const x of every(-12.6, 12.8, 4.2))
        slat(g, [x - 0.3, x + 0.3], [147.4, 148.4], [-10, 0]);
      g.into(m, frame);
    });
    for (const s of [1, -1])
      side(m, (s * Math.PI) / 2, 12.3, () => {
        // Shafts of glass in front of the balconies, the lowest next to
        // the slab.
        const at = (z: number) => -s * z;
        [
          [-2, 3.8, 131],
          [-9, -4.4, 137.5],
          [-15.6, -11.4, 141],
        ].forEach(([z0, z1, y]) => {
          const [p, q] = s > 0 ? [at(z1), at(z0)] : [at(z0), at(z1)];
          slat(f, [p, q], [low - 8, y], [-1, 2.2]);
        });
        f.into(m, skin);
        const [p, q] = s > 0 ? [at(-16.2), at(-22.4)] : [at(-22.4), at(-16.2)];
        stack(g, boxy(p, q, 1.5), every(low, 134, 3.6), 0.25, 0.6);
        g.into(m, frame, paint("#17191c"));
        const belt: Point = [
          Math.min(at(-22.4), at(-6)),
          Math.max(at(-22.4), at(-6)),
        ];
        slat(f, belt, [79.6, 82], [-1, 0.3]);
        f.into(m, louvres("#b9b2a2", 1.4, 0.45));
      });
    // The end with the entrance: mirror glass between balconies at both edges
    // over a lit lobby that stands out on three sides.
    side(m, Math.PI, 22.5, () => {
      pane(m, -9, 9, low, 137, 1.1, skin);
      for (const e of [1, -1])
        slat(
          f,
          [Math.min(e * 8.8, e * 9), Math.max(e * 8.8, e * 9)],
          [low, 137],
          [0, 1.1],
        );
      f.into(m, frame);
      for (const e of [1, -1])
        stack(
          g,
          boxy(Math.min(e * 9, e * 12.3), Math.max(e * 9, e * 12.3), 1.3),
          every(low, 134, 3.6),
          0.25,
          0.6,
        );
      g.into(m, frame, paint("#17191c"));
    });
    m.solid(
      rect(33, 11).map(([x, z]): Point => [x, z - 17]),
      DEEP,
      low,
      facade(wall, "#6d8f92", {
        pane: 1.5,
        storey: 3.6,
        band: 0.05,
        pier: 0.05,
        depth: 0.1,
      }),
      ROOF,
    );
  });
  return finish(m, 0);
}

/** MAG 214, 155 m: bowed glass under a white sign band. */
export function mag214(ring: Point[]) {
  const { turn } = facing(ring, 214);
  const m = new Model(700);
  const silver = paint("#d9dcdc", 0.3);
  const storey = 3.7;
  const top = storey * 38;
  const front: Point[] = [
    [-22.3, 4.7],
    [-17.2, 6.4],
    [-11.4, 7.7],
    [-5.5, 8.5],
    [0.7, 8.8],
    [7, 8.5],
    [13.2, 7.6],
    [19.1, 6.1],
  ];
  const back: Point[] = [
    [19.7, 0.9],
    [16.6, -4.2],
    [7, -7.4],
    [-4.7, -11.5],
    [-19.6, -11.7],
  ];
  const grid = facade("#cfd4d5", "#34546c", {
    pane: 2.9,
    storey,
    band: 0.14,
    pier: 0.1,
    depth: 0.12,
  });
  const loggia = facade("#c9cdcd", "#28363f", {
    pane: 3.1,
    storey,
    band: 0.22,
    pier: 0.1,
    depth: 1.2,
  });
  m.at(0, 0, 0, turn, () => {
    const plan = [...front, ...back].reverse();
    m.solid(plan, DEEP, top, grid, ROOF);
    // The wall over the roof is highest in the middle of the bow.
    const f = new Faces();
    front.slice(0, -1).forEach((p, i) => {
      const q = front[i + 1];
      const h = (x: number) => 155 - ((x + 1.6) / 21) ** 2 * 3.4;
      f.quad(
        [p[0], top, p[1] + 0.3],
        [q[0], top, q[1] + 0.3],
        [q[0], h(q[0]), q[1] + 0.3],
        [p[0], h(p[0]), p[1] + 0.3],
      );
      f.quad(
        [q[0], top, q[1] - 0.4],
        [p[0], top, p[1] - 0.4],
        [p[0], h(p[0]), p[1] - 0.4],
        [q[0], h(q[0]), q[1] - 0.4],
      );
    });
    f.into(m, silver);
    pane(m, -20, 18, storey * 24, storey * 25.6, 9, paint("#b7bdbe", 0.1));
    side(m, Math.PI, 0, () => {
      const [p, q] = [[-7, 7.6] as Point, [4.7, 11.6] as Point];
      f.band([p, q], storey * 3, top - 5);
      f.into(m, loggia);
    });
    for (const [x, z] of [
      [19.4, 3.4],
      [-21, -3.4],
    ])
      m.box([x, DEEP, z], [1.6, top - DEEP - 14, 6.4], silver);
    m.box([-4, top, -3], [18, 5, 7], silver);
  });
  return finish(m, 0);
}

/** Jumeirah Bay X1, 164 m: an oval of white ribbons with a column of balconies. */
export function jumeirahBay1(ring: Point[]) {
  const m = new Model(700);
  const white = paint("#dfe3e4", 0.3);
  const storey = 3.75;
  const top = storey * 40;
  const ribbon = facade("#dfe3e4", "#2b5168", {
    pane: 1.5,
    storey,
    band: 0.34,
    pier: 0.02,
    depth: 0.08,
  });
  const loggia = facade("#d6dadb", "#27343c", {
    pane: 3.4,
    storey,
    band: 0.3,
    pier: 0.1,
    depth: 1.3,
  });
  const { turn } = facing(ring, 157);
  const plan = soften(ring, 0.5);
  m.solid(plan, DEEP, top, ribbon, ROOF);
  const h = towards(250);
  // The silver band over the roof climbs towards the west.
  const rise = (p: Point) => {
    const s = (p[0] * Math.sin(h) + p[1] * Math.cos(h)) / 20;
    return top + 2 + 12 * Math.max(Math.min(s * 0.6 + 0.5, 1), 0) ** 0.7;
  };
  sloped(m, grow(plan, 0.3), top - 2, rise, white, ROOF);
  m.at(0, 0, 0, turn, () => {
    pane(m, -3.4, 3.4, storey * 3, top - 4, 16.2, loggia);
    const f = new Faces();
    for (const x of [-3.6, 0, 3.6])
      slat(f, [x - 0.4, x + 0.4], [storey * 2, top], [12, 16.8]);
    f.into(m, white);
    hoops(
      m,
      boxy(-3.4, 3.4, 1, 16),
      every(storey * 4, top - 5, storey),
      [0.3, 0.4],
      white,
      paint("#7f868a"),
    );
  });
  for (const s of [1, -1])
    m.bar(
      [
        [s * 9, top, s * 2],
        [s * 9, top + 16, s * 2],
      ],
      0.3,
      white,
      5,
      0.1,
    );
  return finish(m, 0);
}

/** Jumeirah Bay X3, 164 m: a slab and a round shaft with a crown of spokes. */
export function jumeirahBay3(ring: Point[]) {
  const { turn } = facing(ring, 2);
  const m = new Model(700);
  const white = paint("#d7dddf", 0.3);
  const storey = 3.8;
  const top = storey * 40;
  const ribbon = facade("#cfd6d9", "#20566a", {
    pane: 1.5,
    storey,
    band: 0.2,
    pier: 0.02,
    depth: 0.06,
  });
  m.at(0, 0, 0, turn, () => {
    m.solid(
      rect(37.8, 26).map(([x, z]): Point => [x - 3.6, z - 1.5]),
      DEEP,
      top - storey * 2,
      ribbon,
      ROOF,
    );
    m.solid(
      rect(44, 5).map(([x, z]): Point => [x - 6.4, z + 9.9]),
      DEEP,
      164,
      ribbon,
      ROOF,
    );
    m.solid(
      oval(9.6, 9.6, 24).map(([x, z]): Point => [x + 8.2, z - 6]),
      DEEP,
      top + 5,
      ribbon,
      ROOF,
    );
    m.solid(
      oval(9.9, 9.9, 24).map(([x, z]): Point => [x + 8.2, z - 6]),
      top + 5,
      top + 6.4,
      white,
      ROOF,
    );
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2;
      const [c, s] = [Math.cos(t), Math.sin(t)];
      m.bar(
        [
          [8.2 + c * 9, top + 5.6, s * 9 - 6],
          [8.2 + c * 12.4, top + 9.4, s * 12.4 - 6],
        ],
        0.22,
        white,
        4,
      );
    }
    const rim = Array.from({ length: 21 }, (_, i): Vec => {
      const t = (i / 20) * Math.PI * 2;
      return [8.2 + Math.cos(t) * 12.2, top + 9.2, Math.sin(t) * 12.2 - 6];
    });
    m.bar(rim, 0.25, white, 4);
    // South side, towards Jumeirah Bay X2: a pale belt, and tall openings cut
    // into the wall next to the drum.
    side(m, Math.PI, 14.5, () => {
      pane(m, -3.6, 22.4, storey * 27, storey * 28, 0.08, paint("#93a0a6"));
      for (const y of [storey * 8, storey * 19, storey * 30])
        pane(m, -3, 2.6, y, y + storey * 5, 0.05, paint("#1c2a31"));
    });
  });
  return finish(m, 0);
}

/** Green Lakes 1 to 3: grey crosses with black balconies, a white portal on top. */
export function greenLakes(...rings: Point[][]) {
  const m = new Model(800);
  const heights = [131, 148.5, 131];
  const white = paint("#d5d7d8", 0.25);
  const grey = paint("#9da0a5", 0.15);
  const under = paint("#4b4e53");
  const storey = 3.55;
  const walls = facade("#a9acb1", "#22282e", {
    pane: 3,
    storey,
    band: 0.4,
    pier: 0.34,
    depth: 0.25,
  });
  const loggia = facade("#c9cbcd", "#1c2126", {
    pane: 3.4,
    storey,
    band: 0.24,
    pier: 0.06,
    depth: 1.4,
  });
  rings.forEach((ring, i) => {
    const [[x, z], own] = centred(ring);
    const { turn } = facing(own, 311);
    const top = Math.round((heights[i] - 9) / storey) * storey;
    m.at(x, 0, z, 0, () => {
      m.solid(own, DEEP, top - storey * 3, walls, ROOF);
      m.solid(
        own.map(([p, q]): Point => [p * 0.86, q * 0.86]),
        top - storey * 3,
        top,
        walls,
        ROOF,
      );
    });
    m.at(x, 0, z, turn, () => {
      m.solid(rect(17, 27), top - storey * 3, top + 6, grey, ROOF);
      m.box([-3, top + 6, 0], [8, 5, 8], white);
      m.bar(
        [
          [-3, top + 11, 0],
          [-3, heights[i] + 9, 0],
        ],
        0.25,
        white,
        5,
      );
      const f = new Faces();
      for (const s of [0, Math.PI])
        side(m, s, 15.6, () => {
          // White portal round the balconies of the middle.
          for (const e of [-8.2, 6.4])
            slat(f, [e, e + 1.8], [DEEP, top + 5], [-2, 0.7]);
          slat(f, [-8.2, 8.2], [top + 1.6, top + 8], [-2, 0.7]);
          f.into(m, white);
          pane(m, -6.4, 6.4, storey, top + 1.6, 0.05, loggia);
          hoops(
            m,
            boxy(-6.3, 6.3, 0.6),
            every(storey * 2, top, storey),
            [0.35, 0.45],
            white,
            under,
            metal("#5d666d"),
          );
        });
      for (const s of [1, -1])
        side(m, (s * Math.PI) / 2, 15.4, () => {
          pane(m, -11, 2, storey, top - storey * 4, 0.6, loggia);
          hoops(
            m,
            boxy(-11, 2, 1.7),
            every(storey * 2, top - storey * 4, storey),
            [0.35, 0.45],
            white,
            under,
            metal("#5d666d"),
          );
          // Open pergola over one corner.
          for (const y of [top - 3, top + 2])
            slat(f, [3, 13.6], [y, y + 0.8], [-6, 1]);
          for (const k of every(3.4, 13.4, 2.4))
            slat(f, [k - 0.3, k + 0.3], [top - storey * 3, top + 2], [0, 0.8]);
          f.into(m, white);
        });
    });
  });
  return finish(m, 0);
}
