// Al Shera Tower and Global Lake View on the west shore of the northern lake.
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
  tile,
  type Vec,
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

/** Global Lake View: pale tiles round one deep column of balconies. */
export function globalLakeView(ring: Point[]) {
  const { turn, w, d } = facing(ring, LAKE);
  const m = new Model(450);
  const tiles = tile("#cfccc4", 0.12);
  const slate = paint("#4b4e52");
  const pale = paint("#c3c8ca", 0.1);
  const roofing = paint("#a5a49e");
  const rail = metal("#a9b8c0", 0.05);
  const dark = facade("#33373a", "#1f2a30", {
    pane: 3.4,
    storey: 3.45,
    band: 0.08,
    pier: 0.1,
    depth: 0.2,
  });
  const storey = 3.45;
  const low = 9;
  const floors = 33;
  const last = low + storey * floors;
  const top = 136;
  const half = w / 2;
  const front = d / 2 - 0.4;
  const open = 7.4;
  const deep = 2.6;
  // The long sides are tiled slabs, the core between them sits further in.
  m.solid(rect(w - 1.2, d - deep * 2 - 0.8), DEEP, top - 4, dark, roofing);
  const slabs = new Faces();
  const rails = new Faces();
  for (const turned of [0, Math.PI])
    side(m, turned, 0, () => {
      const skin = new Faces();
      for (const s of [1, -1]) {
        const b = block(open, half - 1.4, DEEP, last + 1.2);
        plank(
          skin,
          s > 0 ? b : b.map(([x, y]): Point => [-x, y]).reverse(),
          front - deep - 0.2,
          front,
        );
      }
      const [y0, y1] = [last + 1.2, top];
      // Two narrow slots in the tiled wall over the balconies.
      const slot = y0 + 3.4;
      plank(
        skin,
        block(-half + 1.4, half - 1.4, y0, slot),
        front - deep,
        front,
      );
      plank(
        skin,
        block(-half + 1.4, half - 1.4, slot + 1.1, y1),
        front - deep,
        front,
      );
      for (const [a, b] of [
        [-half + 1.4, -open + 0.6],
        [-0.8, 0.8],
        [open - 0.6, half - 1.4],
      ])
        plank(skin, block(a, b, slot, slot + 1.1), front - deep, front);
      plank(skin, block(-open, open, DEEP, low - 1), front - deep, front - 1.2);
      skin.into(m, tiles, slate);
      for (let k = 0; k < floors; k++) {
        const y = low + k * storey;
        for (const [a, b] of [
          [-open, -0.35],
          [0.35, open],
        ]) {
          const path: Point[] = [
            [a, front - 0.55],
            [b, front - 0.55],
          ];
          slabs.slab(
            [[a, front - deep], ...path, [b, front - deep]],
            y - 0.3,
            y + 0.12,
            true,
          );
          rails.band(path, y + 0.25, y + 1.05);
        }
      }
      slabs.into(m, pale, slate);
      rails.into(m, rail);
      m.box([0, low - 1, front - 1.6], [0.7, last - low + 2, 1.4], slate);
      // A thin mast runs up the middle and on over the roof.
      m.bar(
        [
          [0, low - 1, front + 0.45],
          [0, turned ? top : top + 11, front + 0.45],
        ] as Vec[],
        0.22,
        metal("#dfe3e5", 0.15),
        6,
      );
    });
  // Ends: balconies next to both corners, glass and tiles between them.
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, half - 0.6, () => {
      const wide = d / 2 - 1.2;
      panel(m, -3.4, 3.4, DEEP, top - 4, 0.3, tiles);
      for (let k = 0; k < floors; k++) {
        const y = low + k * storey;
        for (const [a, b] of [
          [-wide, -3.8],
          [3.8, wide],
        ]) {
          slabs.slab(boxy(a, b, 1.3), y - 0.3, y + 0.12, true);
          rails.band(boxy(a + 0.05, b - 0.05, 1.25), y + 0.25, y + 1.05);
        }
      }
      slabs.into(m, pale, slate);
      rails.into(m, rail);
    });
  m.solid(rect(w - 2.8, d - 6), top - 4, top - 0.4, slate, roofing);
  m.box([-9, top - 0.5, 0], [8, 3.4, 7], pale);
  side(m, Math.PI / 2, half - 0.3, () => entrance(m, 9, 6.2, pale));
  return finish(
    m,
    turn,
    name(
      "GLOBAL LAKE VIEW",
      8.4,
      "#454b4f",
      [[[half + 0.38, 7, 0], Math.PI / 2]],
      { reach: 400 },
    ),
  );
}
