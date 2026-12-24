// Towers in the middle of Jumeirah Lakes Towers, around the lakes of Almas
// Tower: MBL Residence, MBL Royal, Platinum Tower and Indigo Tower.
import {
  every,
  facade,
  grow,
  Model,
  metal,
  paint,
  rect,
  turned,
  type Vec,
} from "./coat";
import {
  boxy,
  DEEP,
  entrance,
  Faces,
  facing,
  finish,
  knots,
  name,
  plank,
  side,
} from "./jlt-kit";
import {
  flip,
  guards,
  pane,
  RAIL,
  ROOF,
  rib,
  shaped,
  slat,
  stack,
} from "./jlt-towers-kit";
import type { Point } from "./kit";

/** MBL Residence, 174 m: two blue slabs joined by balconies, comb crowns. */
export function mblResidence(ring: Point[]) {
  const { turn, w, d } = facing(ring, 311);
  const m = new Model(850);
  const white = paint("#edeceb", 0.3);
  const under = paint("#8b9094");
  const stone = paint("#d9c3ac", 0.35);
  const bright = metal("#2f7fc4", 0.1);
  const storey = 3.55;
  const low = storey * 3;
  const roof = storey * 46;
  const top = 174;
  const belt = storey * 21;
  const [a, b] = [w / 2 - 0.6, d / 2 - 0.6];
  const bar = 14.4;
  const blue = facade("#2a4a70", "#14406f", {
    pane: 1.4,
    storey: storey / 2,
    band: 0.05,
    pier: 0.05,
    depth: 0.03,
  });
  const shade = facade("#dcdcda", "#22303c", {
    pane: 3,
    storey,
    band: 0.24,
    pier: 0.08,
    depth: 1.4,
  });
  const lobby = facade("#23282b", "#33444c", {
    pane: 2,
    storey: low,
    band: 0.03,
    pier: 0.04,
    depth: 0.1,
  });
  m.solid(rect(w - 7, d - 6), DEEP, low - 1, lobby, ROOF);
  m.solid(rect(w, d), low - 1.4, low, white, ROOF);
  m.plate({ y: low - 1.42, p: rect(w - 0.1, d - 0.1) }, under);
  for (const x of [-1, -0.34, 0.34, 1])
    for (const z of [-1, 1])
      m.box(
        [x * (a - 1.4), DEEP, z * (b - 1.2)],
        [2.2, low - DEEP - 1.4, 1.9],
        stone,
      );
  // Two slabs across, and the lower part that joins them.
  for (const s of [1, -1]) {
    const slab = rect(a * 2, bar).map(
      ([x, z]): Point => [x, z + s * (b - bar / 2)],
    );
    m.solid(slab, low, roof, blue, ROOF);
    m.solid(grow(slab, 0.45), belt - 0.6, belt + 0.9, white, ROOF);
    m.solid(grow(slab, 0.25), belt + 2.9, belt + 3.7, white, ROOF);
    m.solid(grow(slab, 0.4), roof - 0.2, roof + 1.2, white, ROOF);
  }
  m.solid(rect(a * 2 - 3, (b - bar) * 2 + 1), low, roof - 4, shade, ROOF);
  const floors = every(low, roof - 2, storey).filter(
    (y) => y < belt - 1 || y > belt + storey + 1,
  );
  const f = new Faces();
  const slabs = new Faces();
  const rails = new Faces();
  // Broad faces of the slabs: two stacks of balconies between blue strips.
  for (const s of [0, Math.PI])
    side(m, s, b, () => {
      for (const e of [1, -1]) {
        const [p, q] = e > 0 ? [2.5, 13.2] : [-13.2, -2.5];
        pane(m, p, q, low, roof - 0.3, 0.05, shade);
        slat(f, [e * 1.75 - 0.75, e * 1.75 + 0.75], [low, roof], [0, 0.5]);
        const path = boxy(p, q, 1.3, 0);
        stack(slabs, path, floors, 0.32, 0.14);
        guards(rails, path, floors, 0.14, 1.05);
        // Loose bright blue frames around some of the balconies.
        for (const [x, y0, y1] of e > 0
          ? [
              [5.6, 5, 19],
              [10.4, 24, 41],
            ]
          : [
              [-10.4, 3, 14],
              [-6, 23, 34],
            ])
          m.box(
            [x, low + y0 * storey - storey * 3, 1.25],
            [0.5, (y1 - y0) * storey, 0.5],
            bright,
          );
      }
      pane(m, -a, a, belt + 0.9, belt + 2.9, 0.1, paint("#3b4650"));
      // Comb between the solid corners of the crown.
      for (const [p, q] of [
        [-a, -a + 2],
        [a - 2, a],
      ])
        slat(f, [p, q], [roof + 1.2, top], [-0.7, 0.3]);
      slat(f, [-a, a], [top - 1.5, top], [-1.1, 0.9]);
      slat(f, [-a, a], [roof + 1.2, roof + 2.6], [-0.7, 0.3]);
      for (const x of every(-a + 2.8, a - 2.6, 1.15))
        if (Math.abs(Math.abs(x) - 4.4) > 0.8)
          slat(f, [x - 0.24, x + 0.24], [roof + 2.6, top - 1.5], [-0.6, 0.2]);
      f.into(m, white, white);
      m.fine = true;
      slabs.into(m, white, under);
      rails.into(m, RAIL);
      m.fine = false;
    });
  // Narrow faces: white piers up both slabs, balconies in the gap.
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      for (const e of [1, -1]) {
        for (const [p, q] of [
          [6.6, 8.6],
          [13.4, 15.2],
        ])
          slat(
            f,
            [Math.min(e * p, e * q), Math.max(e * p, e * q)],
            [low, roof],
            [0, 0.45],
          );
        // Open white boxes on the roof ends.
        const [p, q] = e > 0 ? [b - bar, b] : [-b, bar - b];
        for (const x of [p + 1, (p + q) / 2, q - 1])
          slat(f, [x - 1, x + 1], [roof + 1.2, top], [-1.4, 0.3]);
        slat(f, [p, q], [top - 1.5, top], [-1.4, 0.3]);
        slat(f, [p, q], [roof + 1.2, roof + 2.6], [-1.4, 0.3]);
      }
      const gap = 6.4;
      const path = boxy(-gap, gap, 1.7, -1.5);
      const mid = floors.filter((y) => y < roof - 6);
      stack(slabs, path, mid, 0.32, 0.14);
      guards(rails, path, mid, 0.14, 1.05);
      slat(f, [-gap, gap], [belt - 0.6, belt + 3.7], [-1.4, 0.4]);
      f.into(m, white, white);
      m.fine = true;
      slabs.into(m, white, under);
      rails.into(m, RAIL);
      m.fine = false;
    });
  m.box([0, roof, 0], [w * 0.5, 5.5, d - 5], paint("#c9cccd", 0.1));
  return finish(
    m,
    turn,
    name(
      "MBL",
      5.2,
      "#5a6066",
      [1, -1].map((s): [Vec, number] => [
        [s * (a + 0.5), belt + 1.6, 0],
        (s * Math.PI) / 2,
      ]),
      { reach: 700 },
    ),
  );
}

/** MBL Royal, 143 m: dark mirror fronts, balconies round the narrow sides. */
export function mblRoyal(ring: Point[]) {
  const { turn, w, d } = facing(ring, 310);
  const m = new Model(800);
  const pale = paint("#d6d1c8", 0.2);
  const plum = paint("#6c5251", 0.25);
  const under = paint("#4d4845");
  const storey = 3.3;
  const low = storey * 3;
  const belt = storey * 19;
  const roof = storey * 39;
  const top = 143;
  const [a, b] = [w / 2, d / 2];
  const mirror = facade("#cfcabf", "#26323d", {
    pane: 1.4,
    storey,
    band: 0.07,
    pier: 0.02,
    depth: 0.03,
  });
  const loggia = facade("#5b4947", "#1d2429", {
    pane: 3.2,
    storey,
    band: 0.2,
    pier: 0.16,
    depth: 1.5,
  });
  const dark = facade("#2b3844", "#22313f", {
    pane: 1.4,
    storey: storey * 2,
    band: 0.03,
    pier: 0.04,
    depth: 0.02,
  });
  const lobby = facade("#4c3a3c", "#2c3a40", {
    pane: 2.2,
    storey: 5,
    band: 0.05,
    pier: 0.05,
    depth: 0.1,
  });
  m.solid(rect(w - 3.4, d - 5), DEEP, roof, loggia, ROOF);
  m.solid(rect(w - 1.6, d - 2), DEEP, low - 1.4, lobby, ROOF);
  m.solid(rect(w, d), low - 1.4, low - 0.3, plum, ROOF);
  const floors = every(low, roof + 1, storey).filter(
    (y) => Math.abs(y - belt - storey) > 2,
  );
  const f = new Faces();
  const slabs = new Faces();
  const rails = new Faces();
  for (const s of [0, Math.PI])
    side(m, s, b, () => {
      // Two mirror fronts with a column of balconies a little to the left.
      pane(m, -a + 1.7, -4, low, roof, -0.2, mirror);
      pane(m, 2.4, a - 1.7, low, roof, -0.2, mirror);
      for (const [x, k] of [
        [-4, 1],
        [2.4, -1],
      ])
        f.quad(
          [x, low, k > 0 ? -0.2 : -2],
          [x, low, k > 0 ? -2 : -0.2],
          [x, roof, k > 0 ? -2 : -0.2],
          [x, roof, k > 0 ? -0.2 : -2],
        );
      f.into(m, plum);
      const path: Point[] = [
        [-4, -0.15],
        [2.4, -0.15],
      ];
      stack(slabs, boxy(-4, 2.4, 1.7, -1.85), floors, 0.3, 0.1);
      guards(rails, path, floors, 0.1, 1);
      m.fine = true;
      slabs.into(m, pale, under);
      rails.into(m, RAIL);
      m.fine = false;
      // Dark block that hangs over the head of that column.
      slat(f, [-4.4, 4], [roof - 1.5, top - 1], [-8, 0.5]);
      f.into(m, dark, plum);
    });
  // Slabs that run round the narrow sides and their corners.
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      const path: Point[] = [
        [-b, -1.7],
        [-b, 0],
        [b, 0],
        [b, -1.7],
      ];
      stack(slabs, path, floors, 0.35, 0.12);
      slabs.into(m, pale, under);
      m.fine = true;
      guards(rails, path, floors, 0.12, 1.05);
      rails.into(m, RAIL);
      m.fine = false;
    });
  m.solid(rect(w + 0.3, d + 0.3), belt, belt + storey * 1.9, plum, under);
  // Upright slats in two browns on the belt.
  m.fine = true;
  for (const [t, out, wide] of [
    [0, b, w],
    [Math.PI, b, w],
    [Math.PI / 2, a, d],
    [-Math.PI / 2, a, d],
  ])
    side(m, t, out + 0.16, () => {
      for (const x of every(-wide / 2 + 0.6, wide / 2 - 0.6, 1.5))
        slat(
          f,
          [x, x + 0.6],
          [
            belt + 0.4 + ((((x * 7) % 1.4) + 1.4) % 1.4),
            belt + storey * 1.9 - 0.3,
          ],
          [0, 0.12],
        );
      f.into(m, paint("#8b7f76", 0.2));
    });
  m.fine = false;
  m.solid(rect(w - 12, d - 8), roof, top - 1.4, dark, ROOF);
  m.solid(rect(w - 3.4, d - 1), roof - 0.4, roof + 0.1, plum, ROOF);
  m.box([0, roof, 0], [8, top - roof, d - 15], dark);
  side(m, Math.PI, b, () => entrance(m, 12, 6.4, plum));
  return finish(
    m,
    turn,
    name(
      "MBL ROYAL",
      17,
      "#e08f86",
      [0, Math.PI].map((t): [Vec, number] => {
        const k = t ? -1 : 1;
        return [[k * 3, belt + storey * 0.95, k * (b + 0.42)], t];
      }),
    ),
  );
}

/** Platinum Tower, 190 m: round glass ends between saw-toothed ledges. */
export function platinumTower(ring: Point[]) {
  // The long axis of the tower points south-east.
  const heading = 132;
  const h = (heading * Math.PI) / 180;
  const turn = Math.atan2(Math.sin(h), -Math.cos(h));
  const n = ring.length;
  const [cx, cz] = [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / n);
  const m = new Model(900);
  const silver = paint("#d6dadb", 0.25);
  const steel = metal("#cfd4d6", 0.12);
  const storey = 3.72;
  const low = storey * 2;
  const deck = storey * 20;
  const roof = storey * 44;
  const L = 22.6;
  const glass = facade("#5b7084", "#223a55", {
    pane: 1.35,
    storey,
    band: 0.09,
    pier: 0.03,
    depth: 0.03,
  });
  const light = facade("#8fa6b8", "#4a6e92", {
    pane: 1.2,
    storey: storey / 2,
    band: 0.08,
    pier: 0.03,
    depth: 0.02,
  });
  const flank = (z: number, out = 0) =>
    12.4 + 3.4 * Math.cos((z / L) * (Math.PI / 2)) + out;
  const zs = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((t) => t * 21);
  const right = (out: number) =>
    zs.map((z): Point => [flank(z, out), -z]).reverse();
  const nose = (r: number): Point[] =>
    [-1, -0.8, -0.55, -0.28, 0, 0.28, 0.55, 0.8, 1].map(
      (t): Point => [-t * 7.4, 17.4 + r * Math.sqrt(1 - 0.92 * t * t)],
    );
  /** Plan: bowed flanks, and noses standing in notches at both ends. */
  const plan = (out = 0, r = 5.4): Point[] => {
    const half: Point[] = [
      ...right(out).map(([x, z]): Point => [x, z]),
      [12.4 + out, 19.4],
      ...nose(r),
      [-12.4 - out, 19.4],
    ];
    const left = right(out)
      .map(([x, z]): Point => [-x, z])
      .reverse();
    const tail = [
      [-12.4 - out, -19.4] as Point,
      ...nose(r).map(([x, z]): Point => [-x, -z]),
      [12.4 + out, -19.4] as Point,
    ];
    return [...half, ...left, ...tail];
  };
  const at = (build: () => void) => m.at(cx, 0, cz, turn, build);
  at(() => {
    const body = plan();
    const hollow = plan(-3, 2.4);
    m.solid(
      hollow,
      DEEP,
      roof + 5,
      facade("#2c343a", "#26323b", {
        pane: 2.4,
        storey: 4,
        band: 0.06,
        pier: 0.05,
        depth: 0.1,
      }),
      ROOF,
    );
    for (const [y0, y1] of [
      [low, deck],
      [deck + storey * 1.6, roof],
    ]) {
      m.solid(body, y0, y1, glass, ROOF);
      m.plate({ y: y0 - 0.02, p: grow(body, -0.1) }, paint("#7f878b"));
      for (const s of [0, Math.PI])
        side(m, s, 0, () => {
          const path = nose(5.5).reverse();
          new Faces().band(path, y0, y1).into(m, light);
        });
    }
    // Round columns in the open storeys, and up to the crown.
    for (const [y0, y1] of [
      [DEEP, low],
      [deck, deck + storey * 1.6],
      [roof, roof + 5],
    ])
      for (const [x, z] of [
        [4.4, 21],
        [-4.4, 21],
        [12.2, 14],
        [13.8, 5],
        [13.8, -5],
        [12.2, -14],
        [-12.2, 14],
        [-13.8, 5],
        [-13.8, -5],
        [-12.2, -14],
        [4.4, -21],
        [-4.4, -21],
      ])
        m.bar(
          [
            [x, y0, z],
            [x, y1, z],
          ],
          0.85,
          steel,
          5,
        );
    // Ledges on every floor: thin along the flanks, wedges beside the noses.
    const f = new Faces();
    const floors = every(low, roof, storey).filter(
      (y) => y < deck + 1 || y > deck + storey * 1.5,
    );
    m.fine = true;
    for (const y of floors)
      for (const s of [1, -1]) {
        const strip = zs.map((z): Point => [s * flank(z, 0.55), s * -z]);
        const back = zs.map((z): Point => [s * flank(z), s * -z]).reverse();
        f.band(strip.slice().reverse().reverse(), y - 0.16, y + 0.16);
        for (let i = 0; i + 1 < zs.length; i++) {
          const [p, q] = [strip[i], strip[i + 1]];
          const [r, t] = [back[zs.length - 1 - i], back[zs.length - 2 - i]];
          f.quad(
            [p[0], y + 0.16, p[1]],
            [q[0], y + 0.16, q[1]],
            [t[0], y + 0.16, t[1]],
            [r[0], y + 0.16, r[1]],
          );
        }
        for (const e of [1, -1]) {
          const wedge: Point[] = [
            [e * 7.2, s * 17.6],
            [e * 13.1, s * 23.4],
            [e * 13.1, s * 19.2],
          ];
          const p = e * s > 0 ? [...wedge].reverse() : wedge;
          f.slab([...p, p[0]], y - 0.22, y + 0.22, true);
        }
      }
    f.into(m, silver, paint("#9aa1a4"));
    m.fine = false;
    // Crown: a broad ring, half hoops over its sides, two masts at each end.
    const eaves = grow(plan(0.9, 3.4), 0.3);
    m.solid(eaves, roof + 5, roof + 8.4, silver, ROOF);
    m.plate({ y: roof + 4.98, p: eaves }, paint("#9da4a7"));
    for (const s of [1, -1]) {
      for (const z of [-15, -7.5, 0, 7.5, 15]) {
        const arc = Array.from({ length: 6 }, (_, i): Vec => {
          const t = (i / 5) * Math.PI;
          return [
            s * (flank(z) - 3.4 + Math.cos(t) * 4),
            roof + 8 + Math.sin(t) * 5,
            z,
          ];
        });
        m.bar(arc, 0.95, silver, 5);
      }
      for (const x of [-4.4, 4.4]) {
        m.bar(
          [
            [x, roof - 0.5, s * 21.6],
            [x, 190, s * 21.6],
          ],
          1.05,
          silver,
          10,
        );
        const blade = new Faces();
        for (const e of [1, -1]) {
          const [z0, z1] = [s * 21.6, s * 12];
          const c: Vec[] = [
            [x + e * 0.4, roof + 8, z0],
            [x + e * 0.4, roof + 8, z1],
            [x + e * 0.4, 176, z1],
            [x + e * 0.4, 189, z0],
          ];
          if (e * s < 0) c.reverse();
          blade.quad(c[0], c[1], c[2], c[3]);
        }
        blade.into(m, silver);
      }
      m.box([0, roof + 12, s * 19], [9, 1.2, 1.2], silver);
    }
    m.solid(rect(17, 26), roof + 5, roof + 11, silver, ROOF);
    side(m, 0, 22, () => entrance(m, 9, 6, silver));
  });
  return finish(m, 0);
}

/** Half the width of the white A on the front of Indigo Tower, by height. */
const TOWER_LEGS: Point[] = [
  [DEEP, 16.6],
  [0, 16],
  [17, 14.7],
  [30, 13.6],
  [43, 12.4],
  [56, 11],
  [70, 9.4],
  [86, 7.4],
  [102, 5],
  [118, 2.8],
  [131, 0.9],
];

/** Indigo Tower, 140 m: a white braced A in front, bowed blue sides. */
export function indigoTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, 309);
  const m = new Model(700);
  const white = paint("#ecebe6", 0.28);
  const grey = paint("#b9c0c4", 0.1);
  const storey = 3.42;
  const roof = storey * 34;
  const [a, b] = [w / 2 - 0.8, d / 2];
  const front = b - 1;
  const blue = facade("#4a6c93", "#28588f", {
    pane: 1.6,
    storey,
    band: 0.04,
    pier: 0.03,
    depth: 0.02,
  });
  const deep = facade("#14283f", "#123a68", {
    pane: 2.2,
    storey: storey * 2,
    band: 0.03,
    pier: 0.04,
    depth: 0.03,
  });
  const loggia = facade("#3a434b", "#1c2831", {
    pane: 3.1,
    storey,
    band: 0.16,
    pier: 0.08,
    depth: 1.5,
  });
  const legs = (y: number) => knots(TOWER_LEGS, y);
  // Lower volume, an open storey with columns, the shaft above it.
  const gap = storey * 6;
  m.solid(rect(a * 2 - 4, d - 5), DEEP, roof, loggia, ROOF);
  m.solid(rect(a * 2, d - 2.4), storey, gap, blue, ROOF);
  m.solid(rect(a * 2, d - 2.4), gap + storey * 1.7, roof, blue, ROOF);
  m.plate(
    { y: gap + storey * 1.7 - 0.02, p: rect(a * 2 - 0.1, d - 2.6) },
    grey,
  );
  m.solid(rect(a * 2 + 1.6, d - 0.8), storey - 0.7, storey, grey, grey);
  for (const s of [1, -1])
    for (const z of [-b + 4, -b / 3, b / 3, b - 5])
      for (const [y0, y1] of [
        [DEEP, storey],
        [gap, gap + storey * 1.7],
      ])
        m.bar(
          [
            [s * (a - 1.5), y0, z],
            [s * (a - 1.5), y1, z],
          ],
          0.7,
          paint("#dfe1e0", 0.2),
          8,
        );
  const f = new Faces();
  const slabs = new Faces();
  const rails = new Faces();
  // Sides: an oval of balconies that narrows downwards, slits beside its tip.
  const oval = (y: number) => {
    const t = (y - 34) / (roof - 34);
    return t <= 0 ? 0.02 : 8 * Math.sqrt(Math.min(1 - (1 - t) ** 2.4, 1));
  };
  const ys = [34, 36, 40, 46, 56, 70, 88, roof - 2];
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      for (const y of every(storey * 11, roof - storey, storey)) {
        const o = oval(y + storey * 0.4);
        if (o < 1.5) continue;
        slabs.slab(boxy(-o, o, 0.5, 0), y - 0.3, y + 0.15);
        rails.band(
          [
            [-o, 0.45],
            [o, 0.45],
          ],
          y + 0.15,
          y + 1.1,
        );
      }
      shaped(m, ys, (y) => [-oval(y), oval(y)], 0.08, loggia);
      const slit = new Faces();
      for (let k = 0; k < 7; k++) {
        const y = storey * (9 + k);
        const o = Math.max(oval(y), 0.6) + 0.8;
        for (const e of [1, -1]) {
          const [p, q] = [o, Math.max(o + 7 - k, o + 1.6)];
          slit.quad(
            [e > 0 ? p : -q, y, 0.1],
            [e > 0 ? q : -p, y, 0.1],
            [e > 0 ? q : -p, y + 0.9, 0.1],
            [e > 0 ? p : -q, y + 0.9, 0.1],
          );
        }
      }
      slit.into(m, paint("#1b242c"));
      // Curved brow over the roof edge, open in square holes.
      const brow = Array.from({ length: 9 }, (_, i): Point => {
        const t = (i / 8) * 2 - 1;
        return [t * (b - 1.6), 2.4 * (1 - t * t) + 0.3];
      });
      f.slab(
        brow.map(([x, z]): Point => [x, z + 0.2]),
        roof + 3.6,
        roof + 4.8,
        true,
      );
      f.band(
        brow
          .map(([x, z]): Point => [-x, -(z - 4) + 0])
          .map(([x, z]): Point => [x, -z]),
        roof + 3.6,
        roof + 4.8,
      );
      for (const x of [-12, -7.2, -2.4, 2.4, 7.2, 12])
        slat(f, [x - 0.35, x + 0.35], [roof, roof + 3.6], [-3.4, 0.3]);
      f.into(m, grey, paint("#7a8287"));
      m.fine = true;
      slabs.into(m, paint("#9aa3a9"), paint("#2b3339"));
      rails.into(m, metal("#58728a"));
      m.fine = false;
    });
  // Front and back: the A over dark glass, small balconies along its legs.
  for (const s of [0, Math.PI])
    side(m, s, front, () => {
      const nodes = [storey * 1.2, 17.4, 30.7, 43.4, 56.3, 70.7, 87, 102];
      shaped(
        m,
        [storey, 10, 17, 24, 30.7],
        (y) => [-legs(y) + 1, legs(y) - 1],
        0.15,
        deep,
      );
      shaped(
        m,
        [30.7, 43, 56, 70, 86, 102, 118],
        (y) => [-legs(y) + 1, legs(y) - 1],
        0.15,
        loggia,
      );
      const thick = (y: number) => 2.5 - y * 0.009;
      const up = TOWER_LEGS.map(([y]) => y);
      for (const e of [1, -1]) {
        rib(
          f,
          up,
          (y) => [e * (legs(y) - thick(y) / 2), thick(y) / 2],
          -0.2,
          1,
        );
        for (const y of every(storey * 2, roof - 3, storey)) {
          const x = legs(y);
          const p = boxy(x, x + 2, 1, -0.2);
          slabs.slab(e > 0 ? p : flip(p), y - 0.25, y + 0.15, true);
          rails.band(e > 0 ? p : flip(p), y + 0.15, y + 1);
        }
      }
      for (const y of [...nodes, 110, 118]) {
        const i = legs(y) - 1.2;
        plank(
          f,
          [
            [-i, y - 0.65],
            [i, y - 0.65],
            [i, y + 0.65],
            [-i, y + 0.65],
          ],
          0,
          0.9,
        );
      }
      plank(
        f,
        [
          [-0.9, 118],
          [0.9, 118],
          [0.35, 131],
          [-0.35, 131],
        ],
        0,
        0.9,
      );
      f.into(m, white, white);
      for (let i = 0; i + 1 < nodes.length; i++) {
        const [y0, y1] = [nodes[i] + 0.6, nodes[i + 1] - 0.6];
        const [p, q] = [legs(y0) - 1.4, legs(y1) - 1.4];
        for (const e of [1, -1])
          m.bar(
            [
              [-e * p, y0, 0.55],
              [e * q, y1, 0.55],
            ],
            0.22,
            white,
            5,
          );
        m.box(
          [0, y0 + ((y1 - y0) * p) / (p + q) - 0.6, 0.55],
          [1.3, 1.2, 0.6],
          white,
          0,
          0,
        );
      }
      // Balconies behind the braces.
      for (const y of every(storey * 10, roof - 4, storey)) {
        const i = legs(y) - 1.6;
        if (i < 1.4) continue;
        slabs.slab(boxy(-i, i, 0.35, 0.1), y - 0.3, y + 0.15);
      }
      m.fine = true;
      slabs.into(m, grey, paint("#59626a"));
      rails.into(m, RAIL);
      m.fine = false;
    });
  // Glass ridge from tip to tip, highest at the front.
  const ridge = facade("#24394f", "#1f4d7d", {
    pane: 1.8,
    storey: 2.4,
    band: 0.05,
    pier: 0.05,
    depth: 0.02,
  });
  for (const s of [1, -1])
    m.sheet(
      1,
      1,
      (u, v): Vec => {
        const z = (u - 0.5) * (front * 2 - 1) * s;
        const crest = 131 + (z / front) * 8.5;
        return [s * 3.6 * (1 - v), roof + (crest - roof) * v, z];
      },
      ridge,
    );
  new Faces()
    .quad(
      [-3.6, roof, front - 0.6],
      [3.6, roof, front - 0.6],
      [0, 139.4, front - 0.6],
      [0, 139.4, front - 0.6],
    )
    .quad(
      [3.6, roof, 0.6 - front],
      [-3.6, roof, 0.6 - front],
      [0, 122.6, 0.6 - front],
      [0, 122.6, 0.6 - front],
    )
    .into(m, ridge);
  turned(
    m,
    [a * 0.55, roof, -b * 0.4],
    [
      [2, 0],
      [2, 4],
      [0.02, 4],
    ],
    grey,
    12,
  );
  m.box([-a * 0.4, roof, 0], [7, 3.4, 12], grey);
  side(m, Math.PI / 2, a, () => entrance(m, 10, 3.2, grey, 2));
  return finish(
    m,
    turn,
    name("indigo tower", 8.5, "#57606a", [[[0, 30.8, front + 1.02], 0]], {
      reach: 500,
    }),
  );
}
