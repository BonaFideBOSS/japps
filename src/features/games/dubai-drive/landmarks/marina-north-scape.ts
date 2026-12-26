// Marinascape: a bend of shops between granite piers under a silver eaves band,
// cream houses in steps on their roof, and out of them rise Avant and Oceanic,
// two towers of green glass with pointed balconies and white crowns.
import {
  facade,
  grow,
  type Model,
  metal,
  oval,
  paint,
  panels,
  type Vec,
} from "./coat";
import { Faces, panel, plank, wall } from "./jlt-kit";
import type { Point } from "./kit";
import {
  balconies,
  beside,
  block,
  box,
  cuts,
  fit,
  floors,
  front,
  mast,
  middle,
  on,
  pergola,
  pieces,
  place,
  type Side,
  type Strip,
  shop,
  sides,
  soft,
  swell,
  type Tower,
} from "./marina-north-kit";

/** The podium, from its southern end along the walk and back on the street. */
export const PODIUM: Point[] = [
  [808.3, -614.7],
  [797.5, -610.5],
  [775.3, -621.6],
  [752.4, -621.9],
  [724.6, -616.6],
  [702.7, -603.9],
  [688.3, -582.5],
  [678.9, -552],
  [673.2, -538.3],
  [679.5, -521.8],
  [693.4, -513.7],
  [696.3, -505.9],
  [703.7, -493.8],
  [709.7, -488],
  [716.5, -484.2],
  [724.3, -482],
  [726.7, -493.6],
  [737.8, -498.7],
  [733.6, -505.6],
  [726.3, -514.2],
  [719.9, -519.9],
  [712.9, -523.1],
  [709.5, -525.8],
  [709.5, -533],
  [712.6, -544.8],
  [749, -580.8],
  [783.3, -546.3],
  [804.2, -565],
  [801.2, -570.1],
  [823.1, -579.1],
];
/** Edge of the eaves over the walk, and the line of the shops behind it. */
const EAVES = soft(PODIUM.slice(2, 16), 1);
export const WALK = beside(EAVES, -2.2);
const DECK = 10.7;

const cream = paint("#d9c9ac", 0.2);
const granite = paint("#b4b6b3", 0.2);
const silver = panels("#c3c8ca", 1.6, 6, 0, 0.16);
const white = paint("#dfe3e2", 0.18);
const rail = metal("#86adad", 0.05);
/** Thin floors of the balconies. */
const sill = paint("#ccd2d1", 0.14);
const timber = paint("#6b3a33", 0.1);
const doors = shop("#8b9695", "#3f8f8c");
const upper = facade("#7f8b8b", "#3f8f8c", {
  pane: 1.75,
  storey: 4.55,
  band: 0.03,
  pier: 0.04,
  depth: 0.2,
});
const rooms = facade("#c9bda4", "#3d6a6c", {
  pane: 2.1,
  storey: 4,
  band: 0.08,
  pier: 0.05,
  depth: 0.3,
});
const LOOK = { wall: cream, glass: rooms, rail, back: 1.5, deep: 9 };

/** Piers, two storeys of glass and a small bowed canopy in every bay. */
function shops(m: Model) {
  const f = new Faces();
  for (const s of pieces(WALK, 6))
    on(m, s, () => {
      const h = s.w / 2;
      const [x0, x1] = [-h + 0.6, h - 0.6];
      panel(m, x0, x1, 0.06, 4.1, -0.2, fit(doors, x1 - x0));
      panel(m, x0, x1, 4.8, 9.5, -0.2, fit(upper, x1 - x0));
      block(f, [-h - 0.6, x0], [0, 9.5], [-0.6, 0.3]);
      block(f, [x0, x1], [4.1, 4.8], [-0.6, -0.02]);
      f.into(m, granite);
      m.fine = true;
      f.slab(
        [
          [x0 + 0.3, 0],
          ...swell(x0 + 0.3, x1 - 0.3, 0.75, 0.4, 4),
          [x1 - 0.3, 0],
        ],
        4.3,
        4.55,
        true,
      );
      f.into(m, metal("#c5cacb", 0.2));
      m.bar(
        [
          [-h, 3.1, 0.46],
          [-h, 3.6, 0.46],
        ],
        0.15,
        paint("#d9dcdb", 0.9),
        6,
      );
      m.fine = false;
    });
  // The eaves are one smooth band with a rounded underside.
  m.run(
    EAVES.map(([x, z]): Vec => [x, 0, z]),
    [
      [-2.4, 9.4],
      [-1, 9.5],
      [-0.3, 9.9],
      [0, 10.4],
      [-0.1, 10.7],
      [-2.4, DECK],
    ],
    silver,
  );
  wall(m, beside(EAVES, -0.7), DECK, DECK + 1.1, rail);
}

/** A house at a wall: [foot, top, setback] of its boxes, a pergola on some. */
function house(
  m: Model,
  s: Side,
  boxes: [number, number, number][],
  timbered = 0,
) {
  on(m, s, () => {
    const h = s.w / 2;
    for (const [y0, y1, back] of boxes) box(m, [-h, h], [y0, y1], -back, LOOK);
    const [, top, back] = boxes[boxes.length - 1];
    if (timbered)
      pergola(
        m,
        [-h + 0.5, h - 0.4],
        [-back - 5.5, -back - 0.5],
        [top, top + 2.7],
        timber,
      );
    // The stair comes out on the roof under a hood of its own.
    const f = new Faces();
    block(f, [-h, -h + 2.4], [top, top + 2.8], [-back - 8.8, -back - 6]);
    f.into(m, cream);
  });
}

function houses(m: Model) {
  const north: Point[] = [
    [768, -621.7],
    [752.4, -621.9],
    [724.6, -616.6],
    [719, -613.4],
  ];
  for (const [i, s] of pieces(soft(north, 1), 9.4).entries())
    house(
      m,
      s,
      [
        [DECK, 14.4, 2],
        [14.4, 18.4, 2.6],
      ],
      i % 3 === 1 ? 1 : 0,
    );
  // On the west side every house is turned a little to the north, so its blank
  // flank shows beside the glass; towards the south they grow taller.
  const west = PODIUM.slice(6, 11);
  const all = pieces(west, 8.8);
  for (const [i, s] of all.entries()) {
    const heading = s.heading > 270 ? 308 : 262;
    const a = (heading * Math.PI) / 180;
    const [x, z] = place(s, [0, -1.6]);
    const tall = i > all.length - 4;
    house(
      m,
      {
        ...s,
        x,
        z,
        w: 8.4,
        heading,
        turn: Math.atan2(Math.sin(a), -Math.cos(a)),
      },
      [
        [DECK, 14.3, 2.4],
        [14.3, 18, 0.2 + (i % 2) * 1.2],
        [18, 21.6, 3.4],
        ...(tall ? [[21.6, 25, 6] as [number, number, number]] : []),
      ],
      i % 2 || tall ? 1 : 0,
    );
  }
  for (const s of pieces(PODIUM.slice(11, 16), 8.4))
    house(m, s, [
      [DECK, 14.3, 1.8],
      [14.3, 18, 2.6],
    ]);
}

/** Walls to the street and the court: plain stone with shop glass. */
function yard(m: Model) {
  const plain = facade("#cfc6b4", "#4c6468", {
    pane: 3.8,
    storey: 5.2,
    band: 0.3,
    pier: 0.3,
    depth: 0.3,
  });
  const f = new Faces();
  for (const s of sides(PODIUM).slice(15))
    on(m, s, () => {
      panel(m, -s.w / 2, s.w / 2, 0, DECK - 0.4, 0, fit(plain, s.w));
      block(f, [-s.w / 2, s.w / 2], [DECK - 0.4, DECK + 0.9], [-0.4, 0.3]);
      f.into(m, cream);
    });
}

export const marinascape: Tower = (m) => {
  m.plate({ y: DECK, p: PODIUM }, paint("#c4b9a5"));
  shops(m);
  houses(m);
  yard(m);
};

// Avant: from its northern end down the western side, round the southern end and
// up the eastern side again.
const AVANT: Point[] = [
  [702.4, -597.5],
  [705.6, -589.6],
  [710.3, -581.4],
  [716.5, -573.6],
  [727.4, -565.6],
  [743, -580.8],
  [736.6, -591.1],
  [731.6, -597.5],
  [724.8, -603.1],
  [717, -607.9],
];

const sea = (storey: number, pane = 1.5) =>
  facade("#87a6ad", "#2f7f92", {
    pane,
    storey,
    band: 0.1,
    pier: 0.05,
    depth: 0.08,
  });
/** Glass in the shade of the balconies. */
const shade = (storey: number) =>
  facade("#a9b6b6", "#234f5e", {
    pane: 2,
    storey,
    band: 0.14,
    pier: 0.06,
    depth: 0.25,
  });

/**
 * White screen of metal in a long oval that points at the mast in the north-west.
 * It is open there, highest at both ends and falls towards the other tip.
 */
function screen(m: Model, [x, z]: Point, y: number) {
  const steps = 28;
  const finish = panels("#dfe4e6", 6, 1.3, 0, 0.2);
  for (const inner of [0, 1]) {
    const [a, b] = [8.4 - inner * 0.35, 4.3 - inner * 0.35];
    const turn = (u: number) => {
      const k = Math.round(u * steps) / steps;
      return 0.22 + (inner ? 1 - k : k) * (Math.PI * 2 - 0.44);
    };
    m.sheet(
      steps,
      1,
      (u, v): Vec => {
        const [c, s] = [Math.cos(turn(u)) * a, Math.sin(turn(u)) * b];
        return [
          x - c * 0.654 - s * 0.756,
          y + v * (8.9 + 3.2 * Math.cos(turn(u))),
          z - c * 0.756 + s * 0.654,
        ];
      },
      finish,
      [41, 9],
    );
  }
}

export const avant: Tower = (m) => {
  const F = 3.45;
  const FOOT = 20.5;
  const TOP = FOOT + 19.5 * F;
  const ROOF = TOP + 6.2;
  const glass = sea(F);
  const dark = shade(F);
  const clad = panels("#c5cccf", 2.6, F, 0, 0.14);
  const open = (w: number): Strip => ({ w, f: dark, z: -0.5 });
  const seam = (w: number): Strip => ({ w, f: glass, z: 0.5 });
  const ends = [open(0.3), seam(0.4), open(0.3)];
  const west: Strip[][] = [
    [open(2.6), open(5.9)],
    [],
    [open(6.2), seam(3.8)],
    [seam(4.2), open(9.3)],
  ];
  const east = west.map((list) => [...list].reverse()).reverse();
  const all = sides(AVANT);
  const fronts = [...west, ends, ...east, ends];
  const [slab, edge] = [new Faces(), new Faces()];
  const ys = floors(FOOT, F, 20);
  all.forEach((s, i) => {
    const list = fronts[i];
    on(m, s, () => {
      if (list.length) front(m, s.w, FOOT, TOP, list, white);
      else blade(m, s.w * (i === 1 ? 1 : -1));
      m.fine = true;
      cuts(s.w, list).forEach(([x0, x1], k) => {
        if ((list[k].z ?? 0) > 0) return;
        balconies(
          slab,
          edge,
          [
            [x0 + 0.1, 0],
            ...swell(x0 + 0.1, x1 - 0.1, 1.5, 0.6, 4),
            [x1 - 0.1, 0],
          ],
          ys,
        );
      });
      slab.into(m, sill);
      edge.into(m, rail);
      m.fine = false;
    });
  });
  // A blade of pale cladding from the roof of the podium up, glass above it.
  function blade(m: Model, wide: number) {
    const k = Math.sign(wide);
    const x = (v: number) => (v - Math.abs(wide) / 2) * k;
    const span = (a: number, b: number): Point =>
      k > 0 ? [x(a), x(b)] : [x(b), x(a)];
    const f = new Faces();
    const [c, g, p] = [span(0, 4.9), span(4.9, 8), span(8, Math.abs(wide))];
    m.box([(c[0] + c[1]) / 2, DECK, 0.1], [4.9, 75 - DECK, 1.8], clad);
    panel(m, ...c, 75, TOP, 0.6, glass);
    panel(m, ...g, DECK, TOP, 0.4, glass);
    block(f, p, [DECK, TOP], [-1, 1.1]);
    block(f, c, [74.6, 75.2], [-1, 1.2]);
    f.into(m, white);
  }
  // An open storey on round columns, then the roof and a glass house on it.
  for (const [ring, y] of [
    [grow(AVANT, 1.7), TOP],
    [grow(AVANT, 0.6), ROOF - 0.9],
    [grow(AVANT, 1.3), FOOT - 1.5],
  ] as [Point[], number][])
    m.solid(ring, y, y + (y < TOP ? 1.5 : 0.9), white, white);
  wall(m, beside([...AVANT, AVANT[0]], 1.5), TOP + 0.9, TOP + 1.9, rail);
  m.solid(grow(AVANT, -2.6), TOP, ROOF - 0.5, glass, white);
  m.solid(grow(AVANT, -4.4), ROOF, ROOF + 3.4, glass, white);
  for (const [x, z] of grow(AVANT, -0.5))
    m.bar(
      [
        [x, TOP, z],
        [x, ROOF - 0.5, z],
      ],
      0.4,
      white,
      8,
    );
  // The hall under the tower: columns before a wall of glass in two storeys.
  m.solid(grow(AVANT, -4.2), DECK, FOOT - 1, sea(4.9, 2.2), white);
  m.solid(grow(AVANT, -1.6), 15, 15.8, white, white);
  for (const s of pieces([...AVANT, AVANT[0]], 6.6))
    m.bar(
      [
        [...place(s, [0, -1.4])].flatMap((v, i) =>
          i ? [DECK, v] : [v],
        ) as Vec,
        [...place(s, [0, -1.4])].flatMap((v, i) =>
          i ? [FOOT, v] : [v],
        ) as Vec,
      ],
      0.75,
      white,
      10,
    );
  // A curved screen, highest at the mast, with two fins and the lift house.
  screen(m, [724.6, -583.4], ROOF);
  m.box([729, ROOF - 0.4, -574.4], [1, 10.5, 4.6], white, 0.3);
  m.box([711.8, ROOF - 0.4, -592.4], [0.8, 11.4, 3], white, -0.86);
  m.box([733, TOP, -587], [6, 11.5, 5], white, 0.7);
  mast(m, [716.6, -589.6], ROOF, 133, 0.5);
};

const OCEANIC: Point[] = [
  [719.9, -519.9],
  [712.9, -523.1],
  [704.6, -524.9],
  [702.8, -515.4],
  [693.4, -513.7],
  [696.3, -505.9],
  [703.7, -493.8],
  [709.7, -488],
  [716.5, -484.2],
  [724.3, -482],
  [726.7, -493.6],
  [737.8, -498.7],
  [733.6, -505.6],
  [726.3, -514.2],
];

export const oceanic: Tower = (m) => {
  const F = 3.5;
  const FOOT = 20.5;
  const TOP = FOOT + 29 * F;
  const [glass, dark] = [sea(F), shade(F)];
  const n = OCEANIC.length;
  const stretch = (ring: Point[], a: number, b: number) =>
    Array.from({ length: b - a + 1 }, (_, i) => ring[(a + i) % n]);
  const round = [
    [4, 9],
    [11, 16],
  ];
  for (const [a, b] of round) wall(m, stretch(OCEANIC, a, b), FOOT, TOP, dark);
  for (const [a, b] of [
    [2, 4],
    [9, 11],
  ])
    wall(m, stretch(OCEANIC, a, b), FOOT, TOP + 4, glass);
  m.fine = true;
  const [slab, edge] = [new Faces(), new Faces()];
  const out = grow(OCEANIC, 1.7);
  for (const [a, b] of round) {
    const line = soft(stretch(out, a, b), 1);
    balconies(
      slab,
      edge,
      [OCEANIC[a % n], ...line, OCEANIC[b % n]],
      floors(FOOT, F, 29, 1),
    );
  }
  slab.into(m, sill);
  edge.into(m, rail);
  m.fine = false;
  m.solid(grow(OCEANIC, 1.2), FOOT - 1.3, FOOT + 0.2, white, white);
  m.plate({ y: TOP + 0.1, p: OCEANIC }, white);
  // White fins run up the two seams of glass and end above the roof.
  for (const [i, x] of [
    [2, 0.3],
    [3, -0.2],
    [10, 0],
  ])
    on(m, sides(OCEANIC)[i], () => {
      const f = new Faces();
      const w = sides(OCEANIC)[i].w * x;
      block(f, [w - 0.35, w + 0.35], [FOOT, TOP + 5], [-0.4, 0.9]);
      f.into(m, white);
    });
  const c = middle(OCEANIC);
  m.solid(grow(OCEANIC, -2.2), TOP, TOP + 5, glass, white);
  // A white wing over the penthouse, a box of grey fins, a tall blade, the mast.
  m.solid(
    oval(8.6, 5.4, 28, 0.5).map(
      ([x, z]): Point => [c[0] - 3 + x, c[1] - 6 + z],
    ),
    TOP + 5,
    TOP + 6,
    white,
    white,
  );
  m.box(
    [c[0] - 1.5, TOP + 6, c[1] - 3.5],
    [10, 10, 9],
    facade("#aab3b8", "#4e6f7a", {
      pane: 1.3,
      storey: 10,
      band: 0.02,
      pier: 0.45,
      depth: 0.4,
    }),
    0.5,
  );
  m.at(c[0] - 5, TOP + 1, c[1] + 2.4, Math.PI + 0.35, () => {
    const f = new Faces();
    for (const corners of [
      [
        [-4, 0],
        [4.6, 0],
        [4.6, 14],
        [-4, 14],
      ],
      [
        [-4, 14.01],
        [4.6, 14.01],
        [4.6, 22],
        [2.6, 22],
      ],
    ] as Point[][])
      plank(f, corners, -0.5, 0.5);
    f.into(m, white);
  });
  mast(m, [c[0] - 5, c[1] + 5], TOP + 4, 165, 0.5);
  for (const [x, z] of grow(OCEANIC, -1.4))
    m.bar(
      [
        [x, DECK, z],
        [x, FOOT, z],
      ],
      0.7,
      white,
      8,
    );
  m.solid(grow(OCEANIC, -4), DECK, FOOT, sea(4.6, 2.2), white);
};
