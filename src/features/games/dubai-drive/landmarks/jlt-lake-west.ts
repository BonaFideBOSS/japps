// Al Shera Tower on the west shore of the northern lake.
// Heights and bays are estimated by eye from the promenade.
import {
  every,
  type Finish,
  facade,
  ledges,
  Model,
  metal,
  paint,
  rect,
} from "./coat";
import {
  bow,
  boxy,
  DEEP,
  entrance,
  Faces,
  facing,
  finish,
  name,
  panel,
  plank,
  side,
} from "./jlt-kit";
import type { Point } from "./kit";

/** The side of both towers that looks over the water. */
const LAKE = 129;

const block = (x0: number, x1: number, y0: number, y1: number): Point[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

/** Al Shera Tower: a stone frame round teal glass, bowed balconies, a visor. */
export function alShera(ring: Point[]) {
  const { turn, w, d } = facing(ring, LAKE);
  const m = new Model(450);
  const beige = paint("#cbb8a0", 0.16);
  const light = paint("#d9cab3", 0.18);
  const edge = paint("#b3a28c", 0.12);
  const under = paint("#6d6459", 0.06);
  const roofing = paint("#b0a797");
  const glass = facade("#4d7b7c", "#2f8f94", {
    pane: 1.55,
    storey: 1.675,
    band: 0.035,
    pier: 0.035,
    depth: 0.03,
  });
  const recess = facade("#8f8474", "#2b3836", {
    pane: 3,
    storey: 3.35,
    band: 0.1,
    pier: 0.14,
    depth: 0.2,
  });
  const storey = 3.35;
  const low = 8;
  /** Four glazed storeys and a band of small windows, eight times. */
  const period = storey * 5;
  const top = low + period * 8;
  const back = 0.45;
  m.solid(rect(w - back * 2, d - back * 2), DEEP, top, glass, roofing);
  const stoneRows = (f: Faces, half: number) => {
    plank(f, block(-half, half, DEEP, low + 0.5), -back, 0.05);
    for (const y of every(low + period, top, period)) {
      plank(f, block(-half, half, y - 0.7, y), -back, 0.03);
      plank(f, block(-half, half, y - storey - 0.7, y - storey), -back, 0.03);
    }
  };
  const slabs = new Faces();
  const rails = new Faces();
  const stone = new Faces();
  /** A stack of balconies along a path in front of a dark recess. */
  const stack = (path: Point[], x0: number, x1: number, solid: Finish) => {
    panel(m, x0, x1, low, top - storey, 0.06, recess);
    for (const y of every(low + 0.1, top - storey * 1.5, storey)) {
      slabs.slab(path, y - 0.3, y + 0.35, true, y);
      rails.band(path, y + 0.4, y + 1);
    }
    slabs.into(m, solid, under);
    rails.into(m, metal("#8fa3a0", 0.05));
  };
  for (const turned of [0, Math.PI])
    side(m, turned, d / 2, () => {
      const half = w / 2;
      const c = half - 7.6;
      for (const s of [1, -1]) {
        const p = block(half - 1.7, half, low, top);
        const q = block(c - 0.5, c + 0.5, low, top);
        for (const b of [p, q])
          plank(
            stone,
            s > 0 ? b : b.map(([x, y]): Point => [-x, y]).reverse(),
            -back,
            0,
          );
      }
      stoneRows(stone, half);
      stone.into(m, beige);
      stack(bow(-c + 0.6, c - 0.6, 2.4, 10, 0, 0.7), -c + 0.5, c - 0.5, light);
    });
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, w / 2, () => {
      const half = d / 2;
      // From the lake corner: a wide bay, two narrower, balconies, two more.
      const at = (a: number, b: number): [number, number] =>
        s > 0 ? [a - half, b - half] : [half - b, half - a];
      for (const [a, b] of [
        [0, 1.9],
        [8.6, 9.7],
        [15, 16.1],
        [21.2, 22],
        [26.4, 27.4],
        [31.8, 32.9],
        [d - 1.7, d],
      ])
        plank(stone, block(...at(a, b), low, top), -back, 0);
      stoneRows(stone, half);
      stone.into(m, beige);
      const [x0, x1] = at(22.2, 26.2);
      stack(boxy(x0, x1, 1.5), x0, x1, light);
      // Two more balconies near the foot, beside the pier.
      const [u0, u1] = at(10, 13.4);
      for (const y of every(low + 0.1, low + storey * 6, storey)) {
        slabs.slab(boxy(u0, u1, 0.9), y - 0.3, y + 0.9, true, y);
      }
      slabs.into(m, light, under);
    });
  // Paired ledges run round the tower above and below every band.
  for (const y of every(low + period, top - 1, period))
    ledges(m, () => rect(w, d), [y - 0.12, y - storey - 0.82], 0.4, 0.34, edge);

  // Recessed attic below the visor, whose lake side is one long curve.
  const attic = rect(w - 3, d - 14).map(([x, z]): Point => [x, z + 5.5]);
  m.solid(attic, top - 0.2, top + 1.6, under, roofing);
  const [hx, tail] = [w / 2 + 1.5, -d / 2 + 12];
  const curve = (k: number, y: number): Point[] => [
    [-hx + k, tail],
    ...bow(-hx + k, hx - k, 3.6, 14, d / 2 + 1.3 - k, 0.85),
    [hx - k, tail],
    [-hx + k, tail + y],
  ];
  const visor = curve(0, 0).slice(0, -1);
  m.solid(visor, top + 0.6, top + 1.5, light, roofing);
  m.plate({ y: top + 0.58, p: visor }, under);
  m.solid(curve(1.1, 0).slice(0, -1), top + 1.5, top + 2.5, edge, roofing);
  m.solid(curve(0.5, 0).slice(0, -1), top + 2.5, top + 3, light, roofing);
  m.fine = true;
  new Faces()
    .rails(curve(1, 0).slice(0, -1), [top + 3.5, top + 4], 0.07)
    .into(m, metal("#aeb4b4"));
  m.fine = false;
  for (const [x, z] of [
    [-hx + 1.4, d / 2],
    [0, d / 2 + 3.6],
    [hx - 1.4, d / 2],
  ])
    m.bar(
      [
        [x, top + 2.5, z],
        [x, top + 7.5, z],
      ],
      0.42,
      paint("#eceae4", 0.2),
      8,
    );
  // The rear rises above the visor as an open stone frame.
  const loft = new Faces();
  for (const { t, out, half } of [
    { t: Math.PI, out: d / 2, half: w / 2 },
    { t: Math.PI / 2, out: w / 2, half: 5.75 },
    { t: -Math.PI / 2, out: w / 2, half: 5.75 },
  ])
    side(
      m,
      t,
      out,
      () => {
        const n = half > 8 ? 5 : 2;
        plank(loft, block(-half, half, top - 0.1, top + 1), -0.6, 0);
        plank(loft, block(-half, half, top + 6, top + 7.2), -0.6, 0);
        for (let i = 0; i <= n; i++) {
          const x = -half + 0.7 + ((half * 2 - 1.4) * i) / n;
          plank(loft, block(x - 0.7, x + 0.7, top + 1, top + 6), -0.6, 0);
        }
        loft.into(m, beige);
      },
      t === Math.PI ? 0 : (t > 0 ? 1 : -1) * (d / 2 - 5.75),
    );
  m.solid(
    rect(w - 5, 7.5).map(([x, z]): Point => [x, z - d / 2 + 5.75]),
    top,
    top + 5.6,
    under,
    roofing,
  );
  side(m, Math.PI, d / 2, () => entrance(m, 10, 6.2, light));
  return finish(
    m,
    turn,
    name("AL SHERA TOWER", 8.8, "#5e5344", [[[0, 7, -d / 2 - 0.68], Math.PI]], {
      reach: 400,
    }),
  );
}
