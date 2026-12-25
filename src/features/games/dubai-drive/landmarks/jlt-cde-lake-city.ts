// Lake City Tower beside the way up to Cluster D of Jumeirah Lakes Towers:
// bands of gold panels and green glass. Measures: both street sides seen
// straight on in photographs of December 2026; height: CTBUH.
import { every, facade, Model, metal, paint, type Vec } from "./coat";
import {
  bow,
  DEEP,
  entrance,
  Faces,
  facing,
  finish,
  name,
  side,
} from "./jlt-kit";
import { pane, ROOF, slat } from "./jlt-towers-kit";
import type { Point } from "./kit";

const STOREY = 3.35;
/** The two closed storeys with the name, and the foot of the parapet. */
const [CLOSED, OPEN] = [41, 46.6];
const EAVES = OPEN + STOREY * 26;
/** Its floors, without the two closed ones. */
const FLOORS = [
  ...every(CLOSED - STOREY * 11, CLOSED - 1, STOREY),
  ...every(OPEN + STOREY, EAVES - 1, STOREY),
];
/** Street front from its glass corner to the south-western corner. */
const [LEFT, KNEE, RIGHT] = [-19.2, -10, 24];
const [FRONT, REAR] = [10.4, -18];
/** The glass corner stands out from the front. */
const DRUM = 1.5;

/** Lake City Tower, 147 m: gold bands, green glass, balconies like drawers. */
export function lakeCityTower(ring: Point[]) {
  const { turn } = facing(ring, 305);
  const m = new Model(700);
  const gold = paint("#dcc06e", 0.28);
  const under = paint("#8d7c49");
  const silver = metal("#eceae4", 0.35);
  const bands = facade("#dcc06e", "#16483f", {
    pane: 1.5,
    storey: STOREY,
    band: 0.35,
    pier: 0.015,
    depth: 0.12,
  });
  const strip = facade("#3f7466", "#1b5f52", {
    pane: 1.35,
    storey: STOREY,
    band: 0.04,
    pier: 0.04,
    depth: 0.02,
  });
  const niche = facade("#6f6a4c", "#152923", {
    pane: 2.3,
    storey: STOREY,
    band: 0.08,
    pier: 0.12,
    depth: 0.5,
  });
  const f = new Faces();
  const plan: Point[] = [
    [LEFT, REAR],
    [RIGHT, REAR],
    [RIGHT, FRONT],
    [KNEE, FRONT],
    [KNEE, FRONT + DRUM],
    [LEFT, FRONT + DRUM],
  ];
  // Storeys count from the first floor line, so bands and balconies agree.
  m.at(0, FLOORS[0], 0, 0, () => {
    const up = (y: number) => y - FLOORS[0];
    m.solid(plan, up(DEEP), up(CLOSED), bands, ROOF);
  });
  m.at(0, OPEN, 0, 0, () => {
    m.solid(plan, 0, EAVES - OPEN, bands, ROOF);
  });
  m.tower(
    [
      { y: CLOSED, p: plan },
      { y: OPEN, p: plan },
    ],
    gold,
    null,
  );

  /** Balconies one above the other: gold drawers with glass on them. */
  const drawers = (x0: number, x1: number) => {
    const mid = (x0 + x1) / 2;
    const slabs = new Faces();
    const rails = new Faces();
    for (const y of FLOORS) {
      const path = bow(x0, x1, 1.4, 5, 0, 0.3);
      slabs.slab(path, y - 0.45, y + 0.62, true, y);
      rails.band(
        path.map(([x, o]): Point => [mid + (x - mid) * 0.98, o - 0.03]),
        y + 0.62,
        y + 1.1,
      );
    }
    slabs.into(m, gold, under);
    m.fine = true;
    rails.into(m, metal("#9dbcae"));
    m.fine = false;
  };
  for (const t of [0, Math.PI])
    side(m, t, t ? -REAR : FRONT, () => {
      // The rear repeats the front the other way round.
      const s = t ? -1 : 1;
      const span = (x0: number, x1: number): Point =>
        s > 0 ? [x0, x1] : [-x1, -x0];
      pane(m, ...span(-2.7, 4.8), DEEP, EAVES - 1, 0.1, strip);
      for (const [p, q] of [
        [-7.4, -2.7],
        [4.9, 9.6],
      ]) {
        pane(m, ...span(p, q), FLOORS[0], CLOSED, 0.05, niche);
        pane(m, ...span(p, q), OPEN, EAVES - 0.4, 0.05, niche);
        drawers(...span(p + 0.05, q - 0.05));
      }
      const rib = (x: number, y0: number, y1: number) =>
        slat(f, span(x - 0.24, x + 0.24), [y0, y1], [-0.4, 0.62]);
      rib(10.1, DEEP, EAVES);
      rib(14.4, DEEP, EAVES);
      for (const x of [-7.6, 4.9]) rib(x, EAVES - 9, EAVES);
      // Closed storeys: a plain band in front of everything, short fins on it.
      const all = span(KNEE, RIGHT - 0.2);
      slat(f, all, [CLOSED, OPEN], [-0.2, 0.75]);
      for (const x of every(-4.4, 12, 1.45))
        for (const [y0, y1] of [
          [OPEN - 1.5, OPEN - 0.3],
          [CLOSED + 0.2, CLOSED + 1.1],
        ])
          slat(f, span(x - 0.12, x + 0.12), [y0, y1], [0.7, 1.2]);
      f.into(m, gold, under);
      pane(
        m,
        ...span(16.3, 18.4),
        CLOSED + 1.8,
        CLOSED + 3.7,
        0.78,
        paint("#6b4a2c"),
      );
      // Parapet: three gold rails over dark gaps, in one shallow arch.
      const rise = (x: number) => 1 - ((RIGHT - 4 - s * x) / 32) ** 2;
      for (const [y0, y1, k] of [
        [EAVES - 0.3, EAVES + 1, 0],
        [EAVES + 1.7, EAVES + 3, 0.9],
        [EAVES + 3.6, EAVES + 5, 2.2],
      ])
        for (let i = 0; i < 6; i++) {
          const [u, v] = [i, i + 1].map(
            (n) => all[0] + ((all[1] - all[0]) * n) / 6,
          );
          for (const z of [0.35, -0.3]) {
            const c: Vec[] = [
              [u, y0 + rise(u) * k, z],
              [v, y0 + rise(v) * k, z],
              [v, y1 + rise(v) * k, z],
              [u, y1 + rise(u) * k, z],
            ];
            if (z < 0) c.reverse();
            f.quad(c[0], c[1], c[2], c[3]);
          }
        }
      f.into(m, gold);
      pane(m, ...all, EAVES, EAVES + 4.4, 0.05, paint("#3c4038"));
    });

  // Narrow sides: bands, and two stacks of drawers with a rib between them.
  for (const [t, out] of [
    [Math.PI / 2, RIGHT],
    [-Math.PI / 2, -LEFT],
  ])
    side(
      m,
      t,
      out,
      () => {
        const half = (FRONT - REAR) / 2;
        const wide = half;
        const mid = 0;
        for (const [p, q] of [
          [-4.4, 0.1],
          [0.7, 4.1],
        ]) {
          pane(m, mid + p, mid + q, FLOORS[0], CLOSED, 0.05, niche);
          pane(m, mid + p, mid + q, OPEN, EAVES - 0.4, 0.05, niche);
          drawers(mid + p, mid + q);
        }
        slat(f, [mid + 0.15, mid + 0.65], [DEEP, EAVES + 1], [0, 1.65]);
        // Plain walls: the closed storeys and a high parapet, lower in the middle.
        slat(f, [mid - wide, mid + wide], [CLOSED, OPEN], [-0.2, 0.3]);
        const crest: Point[] = [
          [mid - wide, EAVES + (t > 0 ? 7.6 : 3.4)],
          [mid - 2, EAVES + (t > 0 ? 5.6 : 3)],
          [mid + 3, EAVES + 5.4],
          [mid + wide, EAVES + 6.4],
        ];
        for (let i = 0; i < 3; i++) {
          const [[u, p], [v, q]] = [crest[i], crest[i + 1]];
          f.quad(
            [u, EAVES - 0.3, 0.3],
            [v, EAVES - 0.3, 0.3],
            [v, q, 0.3],
            [u, p, 0.3],
          );
          f.quad(
            [v, EAVES, -0.3],
            [u, EAVES, -0.3],
            [u, p, -0.3],
            [v, q, -0.3],
          );
          f.quad([u, p, 0.3], [v, q, 0.3], [v, q, -0.3], [u, p, -0.3]);
        }
        f.into(m, gold, under);
      },
      (t > 0 ? 1 : -1) * -((FRONT + REAR) / 2),
    );
  // Dark glass on the corner by the station, columns in its closed storeys.
  m.solid(
    [
      [LEFT, FRONT - 6],
      [KNEE, FRONT - 6],
      [KNEE, FRONT + DRUM],
      [LEFT, FRONT + DRUM],
    ],
    EAVES,
    EAVES + 5.4,
    strip,
    ROOF,
  );
  const corner = (LEFT + KNEE) / 2;
  side(m, 0, FRONT + DRUM, () => {
    pane(m, LEFT, KNEE, CLOSED, OPEN, 0.04, paint("#2a3a31"));
    for (const x of every(-4.35, 4.4, 1.74))
      slat(
        f,
        [corner + x - 0.24, corner + x + 0.24],
        [CLOSED, OPEN],
        [0, 0.45],
      );
    for (const y of [CLOSED - 0.2, OPEN - 0.7])
      slat(f, [LEFT - 0.05, KNEE + 0.05], [y, y + 0.9], [-DRUM, 0.4]);
    f.into(m, gold, under);
  });
  // Plant rooms, and the rail that carries the window cleaners' cradle.
  m.solid(
    [
      [-6, -13],
      [18, -13],
      [18, 3],
      [-6, 3],
    ],
    EAVES,
    EAVES + 3.4,
    gold,
    ROOF,
  );
  m.fine = true;
  const rail = (path: Vec[]) => m.bar(path, 0.09, silver, 5);
  rail([
    [RIGHT + 0.5, EAVES + 7.9, FRONT - 1],
    [RIGHT + 0.5, EAVES + 6.4, 0],
    [RIGHT + 0.5, EAVES + 6, -6],
    [RIGHT + 0.5, EAVES + 6.8, REAR + 1],
  ]);
  rail([
    [KNEE, EAVES + 6.3, FRONT + 0.6],
    [2, EAVES + 7.4, FRONT + 0.6],
    [RIGHT, EAVES + 7.7, FRONT + 0.6],
  ]);
  m.fine = false;

  // The red sign before the name: a cat's head in a few flat pieces.
  const z = FRONT + 1.3;
  const head: Point[] = [
    [-8.6, 42.9],
    [-7.8, 42.1],
    [-6.1, 41.9],
    [-5.1, 42.7],
    [-4.9, 43.9],
    [-5.5, 44.9],
    [-6.9, 44.7],
    [-7.9, 45],
  ];
  for (let i = 1; i + 1 < head.length; i++) {
    const [p, q, r] = [head[0], head[i], head[i + 1]];
    f.quad(
      [...p, z] as Vec,
      [...q, z] as Vec,
      [...r, z] as Vec,
      [...r, z] as Vec,
    );
  }
  f.into(m, paint("#c8432f", 0.5));
  side(m, Math.PI, -REAR + 0.1, () => entrance(m, 9, 5.6, gold));
  // Metal letters: a dark copy behind them gives their thickness.
  const word = (color: string, o: number, x: number, y: number) =>
    name("TIGER", 14.6, color, [[[3.8 + x, 43.6 + y, FRONT + o], 0]], {
      reach: 900,
    });
  return finish(
    m,
    turn,
    word("#5d574a", 1.25, 0.12, -0.1),
    word("#f4f3ef", 1.45, 0, 0),
  );
}
