// The podium of Almas Tower: glass prows under folded metal roofs, two round
// pavilions, a canopy over the way in and stepped stone below. Places count in
// metres from the corner of Jumeirah Lakes Towers, as the map gives them;
// heights are measured on photographs of December 2026.
import type * as THREE from "three";
import {
  every,
  facade,
  grow,
  louvres,
  Model,
  metal,
  oval,
  paint,
  paved,
  stone,
  type Vec,
} from "./coat";
import { between, type Drive, moved, passage, pierced } from "./drive-under";
import { Faces, name } from "./jlt-kit";
import type { Point } from "./kit";

/** Middle of the mapped outline of Almas, where all its models stand. */
export const HOME: Point = [-356.64, 684.4];
export const here = ([x, z]: Point): Point => [x - HOME[0], z - HOME[1]];

type Corner = [number, number, number];
interface Prow {
  /** Point of the roof: x, z and height. */
  tip: Corner;
  /** Ends of the eaves left and right, as seen from outside. */
  a: Corner;
  b: Corner;
  /** How far the foot of the glass stands behind the point of the roof. */
  lean: number;
  /** A canopy instead of glass on the right side. */
  open?: boolean;
}

/** Height of the stone below the glass, and of the ground around it. */
const BASE = 8.2;
const TERRACE = 3.9;
/** Ceiling of the drives that run through the stone below the terrace. */
const HEAD = 3.5;
const DRIVES: Drive[] = [
  // From the ring road in the west round to its southern side.
  {
    // biome-ignore format: a line of places
    floor: [[-411.1, 716.7], [-414.3, 716.5], [-417.3, 716], [-418.2, 712.8], [-418.5, 710.2], [-417.8, 708.5], [-416.5, 709], [-413.6, 709.5], [-408.3, 709.9], [-403.5, 709.8], [-402.7, 709.3], [-395.2, 709.2], [-387.7, 710.1], [-383.9, 710.9], [-380.2, 711.9], [-374.8, 714.1], [-370.2, 716.9], [-366.4, 719.9], [-362.9, 723.4], [-357.5, 730.6], [-355.1, 734.4], [-353.2, 738.4], [-351.6, 742.6], [-350.5, 746.9], [-349.7, 751], [-350, 751.5], [-350, 752], [-349, 756.9], [-347.4, 762.2], [-345.2, 767.5], [-344.5, 768.8], [-346.9, 769.2], [-352.2, 769], [-354, 764.6], [-354.8, 761.8], [-355.1, 761.4], [-355.7, 761.2], [-356.1, 761.3], [-356.5, 761.5], [-358.5, 765.3], [-360.9, 768], [-367.4, 766.5], [-368.3, 766.2], [-368.6, 765.8], [-367.1, 764.5], [-364.2, 761.2], [-360.9, 754.6], [-358.4, 751.3], [-358.1, 750.1], [-359.2, 744.9], [-360.5, 741.5], [-362.2, 738.2], [-364.1, 735.1], [-366.4, 732], [-369, 728.6], [-371.8, 725.8], [-374.7, 723.5], [-378.4, 721.3], [-382.9, 719.5], [-388.9, 718.1], [-395.6, 717.2], [-398.7, 717.2], [-399.6, 717.5], [-400.7, 718.4], [-402.6, 721.2], [-405.7, 723.6], [-408.4, 725.4], [-410.3, 727.4], [-411.4, 729.4], [-413, 728.5], [-414.7, 724.8], [-415.4, 722.7], [-412.8, 720], [-410.4, 718.2], [-410.2, 717.8], [-410.3, 717.3], [-410.6, 716.9]],
    // biome-ignore format: a line of places
    roof: [[-414.3, 716.5], [-411.1, 716.7], [-410.6, 716.9], [-410.3, 717.3], [-410.2, 717.8], [-410.4, 718.2], [-412.8, 720], [-414.4, 721.6], [-413.6, 724.4], [-411.3, 729.2], [-410.3, 727.4], [-408.4, 725.4], [-405.7, 723.6], [-402.6, 721.2], [-400.7, 718.4], [-399.6, 717.5], [-398.7, 717.2], [-395.6, 717.2], [-388.9, 718.1], [-382.9, 719.5], [-378.4, 721.3], [-374.7, 723.5], [-371.8, 725.8], [-369, 728.6], [-366.4, 732], [-364.1, 735.1], [-362.2, 738.2], [-360.5, 741.5], [-359.2, 744.9], [-358.1, 750.1], [-358.4, 751.3], [-360.9, 754.6], [-364.2, 761.2], [-367.1, 764.5], [-367.8, 765.1], [-367, 765.4], [-360, 766.9], [-358.5, 765.3], [-356.5, 761.5], [-356.1, 761.3], [-355.7, 761.2], [-355.1, 761.4], [-354.8, 761.8], [-354, 764.6], [-352.7, 767.8], [-347, 768], [-345.1, 767.7], [-347.4, 762.2], [-349, 756.9], [-350, 752], [-350, 751.5], [-349.7, 751], [-350.5, 746.9], [-351.6, 742.6], [-353.2, 738.4], [-355.1, 734.4], [-357.5, 730.6], [-362.9, 723.4], [-366.4, 719.9], [-370.2, 716.9], [-374.8, 714.1], [-380.2, 711.9], [-383.9, 710.9], [-387.7, 710.1], [-395.2, 709.2], [-402.7, 709.3], [-403.5, 709.8], [-408.3, 709.9], [-413.6, 709.5], [-416.5, 709], [-417.5, 708.6], [-417, 712.6], [-415.9, 716.2]],
    // biome-ignore format: lines of places
    walls: [[[-417.4, 708.6], [-416.5, 709], [-413.6, 709.5], [-408.3, 709.9], [-403.5, 709.8], [-402.7, 709.3], [-395.2, 709.2], [-387.7, 710.1], [-383.9, 710.9], [-380.2, 711.9], [-374.8, 714.1], [-370.2, 716.9], [-366.4, 719.9], [-362.9, 723.4], [-357.5, 730.6], [-355.1, 734.4], [-353.2, 738.4], [-351.6, 742.6], [-350.5, 746.9], [-349.7, 751], [-350, 751.5], [-350, 752], [-349, 756.9], [-347.4, 762.2], [-345.2, 767.5], [-345.1, 767.7]], [[-414.4, 721.6], [-412.8, 720], [-410.4, 718.2], [-410.2, 717.8], [-410.3, 717.3], [-410.6, 716.9], [-411.1, 716.7], [-414.3, 716.5], [-415.9, 716.2]], [[-367.8, 765], [-367.1, 764.5], [-364.2, 761.2], [-360.9, 754.6], [-358.4, 751.3], [-358.1, 750.1], [-359.2, 744.9], [-360.5, 741.5], [-362.2, 738.2], [-364.1, 735.1], [-366.4, 732], [-369, 728.6], [-371.8, 725.8], [-374.7, 723.5], [-378.4, 721.3], [-382.9, 719.5], [-388.9, 718.1], [-395.6, 717.2], [-398.7, 717.2], [-399.6, 717.5], [-400.7, 718.4], [-402.6, 721.2], [-405.7, 723.6], [-408.4, 725.4], [-410.3, 727.4], [-411.3, 729.1]], [[-352.7, 767.7], [-354, 764.6], [-354.8, 761.8], [-355.1, 761.4], [-355.7, 761.2], [-356.1, 761.3], [-356.5, 761.5], [-358.5, 765.3], [-359.9, 766.9]]],
    // biome-ignore format: a line of places
    lamps: [[-354.2, 748.7], [-355.9, 742.6], [-358.4, 736.8], [-361.8, 731.5], [-365.6, 726.5], [-370, 722.1], [-375.2, 718.5], [-380.9, 715.9], [-387, 714.4], [-393.2, 713.5], [-399.5, 713.2], [-406.8, 713.4], [-415, 712.8], [-359.1, 758.9], [-351.3, 761.4], [-352.9, 755], [-406.5, 719.8]],
  },
  // A short one that ends inside.
  {
    // biome-ignore format: a line of places
    floor: [[-323.5, 763], [-323.5, 756.3], [-315.9, 754.8], [-315.2, 758.3], [-315.3, 761.1], [-321.6, 763.5]],
    // biome-ignore format: a line of places
    roof: [[-315.2, 758.3], [-315.9, 754.8], [-323.5, 756.3], [-323.5, 763], [-315.2, 759.8]],
    // biome-ignore format: lines of places
    walls: [[[-323.5, 763], [-323.5, 756.3], [-315.9, 754.8], [-315.2, 758.3], [-315.2, 759.8]]],
    // biome-ignore format: a line of places
    lamps: [[-319.7, 758.6]],
  },
].map((drive) => moved(drive as Drive, here));

const PROWS: Prow[] = [
  // South, towards the garden of Cluster J.
  {
    tip: [-352.5, 761, 28],
    a: [-369, 728, 22.6],
    b: [-344, 734, 21],
    lean: 9,
  },
  // South-east, towards First Al Khail Street.
  {
    tip: [-293, 731.1, 26],
    a: [-334, 726, 20.8],
    b: [-311.4, 703.2, 20.4],
    lean: 9,
  },
  // East, with the fitness club.
  {
    tip: [-271.6, 679.6, 25],
    a: [-310, 697.5, 21],
    b: [-308, 668.2, 21],
    lean: 7,
  },
  // North-east and north, over the lake.
  {
    tip: [-288.8, 603.7, 31],
    a: [-308, 668.2, 24.4],
    b: [-349.7, 638, 23],
    lean: 12,
  },
  {
    tip: [-359.4, 609, 26],
    a: [-349.7, 638, 21],
    b: [-380.1, 632.6, 21],
    lean: 8,
  },
  // North-west and west, either side of the round pavilion.
  {
    tip: [-406, 647, 26.4],
    a: [-383, 642, 21],
    b: [-391, 674.4, 21],
    lean: 9,
  },
  {
    tip: [-414, 706.5, 26.4],
    a: [-391, 686.5, 21],
    b: [-366, 717, 20],
    lean: 9,
    open: true,
  },
];

const ROOF = paint("#a9a69e", 0.05);
const FASCIA = paint("#d2ccbf", 0.12);
const SHADE = louvres("#6d6860", 3, 0.3);
const STONE = paved("#b59c8c", 1.5, 0.62);
const GROOVE = stone("#6f5c51");
const GLASS = facade("#93b3a6", "#1f9a70", {
  pane: 2.9,
  storey: 1.4,
  band: 0.07,
  pier: 0.035,
  depth: 0.05,
});
const BRIGHT = metal("#cfd3d0", 0.08);

/** Walls of layered stone round a ring, with a flat top. */
function layered(
  m: Model,
  p: Point[],
  y0: number,
  y1: number,
  fine = true,
  drives = DRIVES,
) {
  pierced(m, p, [y0, HEAD, y1], [STONE, STONE], drives);
  if (!fine) return;
  // Every third course stands back as a dark line.
  const lines = new Faces();
  const round = grow(p, 0.03);
  for (const y of every(y0 + 1.4, y1 - 0.4, 1.86))
    for (const part of y < HEAD
      ? between(round, drives)
      : [[...round, round[0]]])
      lines.band(part, y, y + 0.12);
  lines.into(m, GROOVE);
}

function prow(m: Model, { tip, a, b, lean, open }: Prow) {
  const [t, l, r] = [tip, a, b].map(([x, z, h]): Vec => {
    const p = here([x, z]);
    return [p[0], h, p[1]];
  });
  const back: Vec = [
    (l[0] + r[0]) / 2,
    Math.min(l[1], r[1]) - 0.4,
    (l[2] + r[2]) / 2,
  ];
  const axis = Math.hypot(back[0] - t[0], back[2] - t[2]);
  const d: Point = [(back[0] - t[0]) / axis, (back[2] - t[2]) / axis];
  /** A point on an eave: 0 at the tip, 1 at its end; `inwards` behind it. */
  const eave = (end: Vec, s: number, inwards: number): Vec => {
    const e = [end[0] - t[0], end[2] - t[2]];
    const n = Math.hypot(e[0], e[1]);
    let q: Point = [-e[1] / n, e[0] / n];
    if (q[0] * d[0] + q[1] * d[1] < 0) q = [-q[0], -q[1]];
    // At the tip both sides meet on the axis.
    const own = Math.max(q[0] * d[0] + q[1] * d[1], 0.2);
    const k = Math.min(s * 6, 1);
    const [ix, iz] = [
      (d[0] / own) * (1 - k) + q[0] * k,
      (d[1] / own) * (1 - k) + q[1] * k,
    ];
    return [
      t[0] + e[0] * s + ix * inwards,
      t[1] + (end[1] - t[1]) * s,
      t[2] + e[1] * s + iz * inwards,
    ];
  };
  const roof = new Faces();
  roof.quad(t, r, back, back);
  roof.quad(t, back, l, l);
  roof.into(m, ROOF);
  const [edge, under] = [new Faces(), new Faces()];
  const lower = (p: Vec, by: number): Vec => [p[0], p[1] - by, p[2]];
  for (const [end, right] of [
    [r, true],
    [l, false],
  ] as const) {
    const flip = (p: Vec, q: Vec): [Vec, Vec] => (right ? [p, q] : [q, p]);
    // The broad metal edge, folded back below, and the dark louvres under it.
    const [e0, e1] = flip(eave(end, 0, 0), eave(end, 1, 0));
    const [f0, f1] = flip(eave(end, 0, 0.5), eave(end, 1, 0.5));
    edge.quad(lower(f0, 1.9), lower(f1, 1.9), e1, e0);
    const [g0, g1] = flip(eave(end, 0, 1.7), eave(end, 1, 1.7));
    under.quad(lower(g0, 2.9), lower(g1, 2.9), lower(f1, 1.9), lower(f0, 1.9));
    if (open && right) continue;
    m.sheet(
      8,
      1,
      (u, v) => {
        const s = right ? u : 1 - u;
        const top = lower(eave(end, s, 1.8), 2.8);
        const foot = eave(end, s, 1.8 + (lean - 1.8) * (1 - s * 0.62));
        return [
          foot[0] + (top[0] - foot[0]) * v,
          BASE + (top[1] - BASE) * v,
          foot[2] + (top[2] - foot[2]) * v,
        ];
      },
      GLASS,
    );
    // Level fins stand out from the glass.
    m.fine = true;
    const fins = new Faces();
    for (const y of every(BASE + 1.4, t[1] - 4, 1.4)) {
      const line: Vec[] = [];
      for (let k = 0; k <= 8; k++) {
        const s = right ? k / 8 : 1 - k / 8;
        const top = lower(eave(end, s, 1.6), 2.8);
        if (y > top[1] - 0.2) continue;
        const foot = eave(end, s, 1.6 + (lean - 1.8) * (1 - s * 0.62));
        const v = (y - BASE) / (top[1] - BASE);
        line.push([
          foot[0] + (top[0] - foot[0]) * v,
          y,
          foot[2] + (top[2] - foot[2]) * v,
        ]);
      }
      for (let k = 0; k + 1 < line.length; k++) {
        const [p, q] = [line[k], line[k + 1]];
        fins.quad(p, q, [q[0], y + 0.1, q[2]], [p[0], y + 0.1, p[2]]);
      }
    }
    fins.into(m, BRIGHT);
    m.fine = false;
  }
  edge.into(m, FASCIA);
  under.into(m, SHADE);
  // Stone below the glass, stepped at its foot.
  const ring = (out: number): Point[] =>
    [
      eave(r, 1, 1.2 - out),
      eave(r, 0, lean - 1.4 - out),
      eave(l, 1, 1.2 - out),
      back,
    ].map(([x, , z]): Point => [x, z]);
  layered(m, ring(0), -1, BASE);
  layered(m, ring(1.6), -1, BASE - 2.4, false);
  // Railing of curved white posts on the stone.
  m.fine = true;
  const rail = ring(-0.2).slice(0, 3);
  for (let k = 0; k + 1 < rail.length; k++) {
    const [p, q] = [rail[k], rail[k + 1]];
    const n = Math.max(Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2), 1);
    for (let i = 0; i < n; i++)
      m.blade(
        [p[0] + ((q[0] - p[0]) * i) / n, BASE, p[1] + ((q[1] - p[1]) * i) / n],
        0.12,
        1.1,
        0,
        BRIGHT,
      );
    for (const y of [0.35, 0.7, 1.05])
      m.bar(
        [
          [p[0], BASE + y, p[1]],
          [q[0], BASE + y, q[1]],
        ],
        0.03,
        BRIGHT,
        4,
      );
  }
  m.fine = false;
  if (open) canopy(m, t, r, back);
}

/** Dark folded underside of the open side over the way in, on slanted struts. */
function canopy(m: Model, t: Vec, r: Vec, back: Vec) {
  const soffit = new Faces();
  const down = (p: Vec, by: number): Vec => [p[0], p[1] - by, p[2]];
  const [a, b, c] = [down(t, 2.2), down(r, 2.2), down(back, 2.4)];
  const fold: Vec = [
    (a[0] + b[0] + c[0]) / 3,
    (a[1] + b[1] + c[1]) / 3 - 1.6,
    (a[2] + b[2] + c[2]) / 3,
  ];
  for (const [p, q] of [
    [a, b],
    [b, c],
    [c, a],
  ])
    soffit.quad(q, p, fold, fold);
  soffit.into(m, metal("#6a675f"));
  for (const s of [0.3, 0.52, 0.74]) {
    const top: Vec = [
      a[0] + (b[0] - a[0]) * s,
      a[1] + (b[1] - a[1]) * s,
      a[2] + (b[2] - a[2]) * s,
    ];
    const foot: Vec = [
      top[0] + (fold[0] - top[0]) * 0.7,
      TERRACE - 0.3,
      top[2] + (fold[2] - top[2]) * 0.7,
    ];
    m.bar([foot, top], 0.32, BRIGHT, 8);
  }
}

/** The southern pavilion lies this much lower than the western one. */
const LOWER = 2;

/** Drum of frosted glass with ribs under a thin ring, the name on it. */
function pavilion(m: Model, [x, z]: Point, r: number, drop: number) {
  m.at(...lay(here([x, z]), -drop), 0, () => drum(m, r));
}
const lay = ([x, z]: Point, y: number): Vec => [x, y, z];

function drum(m: Model, r: number) {
  const [cx, cz] = [0, 0];
  const ring = (k: number): Point[] =>
    oval(k, k, 48).map(([u, v]): Point => [u + cx, v + cz]);
  const steel = metal("#a9aca8", 0.08);
  layered(m, ring(r - 2.6), -1 + LOWER, 6.6, true, []);
  m.tower(
    [
      { y: 6.3, p: ring(r - 1.6) },
      { y: 7.1, p: ring(r) },
      { y: 8.2, p: ring(r) },
    ],
    facade("#c3c6c2", "#aeb4b0", {
      pane: 1.2,
      storey: 3,
      band: 0.02,
      pier: 0.05,
      depth: 0.02,
    }),
    null,
  );
  m.solid(
    ring(r - 0.04),
    8.2,
    10.9,
    facade("#7f9d97", "#8fd0c6", {
      pane: 1.2,
      storey: 2.7,
      band: 0.03,
      pier: 0.05,
      depth: 0.02,
    }),
    steel,
  );
  m.solid(
    ring(r),
    10.9,
    12.6,
    facade("#bcbfba", "#a6aaa6", {
      pane: 1.2,
      storey: 3,
      band: 0.02,
      pier: 0.05,
      depth: 0.02,
    }),
    steel,
  );
  // Roof plate with an open ring round it.
  m.solid(ring(r + 0.5), 12.6, 12.9, steel, metal("#8f938f"));
  for (const [k, y] of [
    [r + 1.1, 12.55],
    [r + 1.5, 12.2],
  ])
    m.bar(
      [...ring(k), ring(k)[0]].map(([u, v]): Vec => [u, y, v]),
      0.1,
      steel,
      5,
    );
  // Ribs hang down from the edge.
  for (let k = 0; k < 22; k++) {
    const a = (k / 22) * Math.PI * 2;
    m.box(
      [cx + Math.sin(a) * (r + 0.2), 10.2, cz + Math.cos(a) * (r + 0.2)],
      [0.42, 2.5, 0.42],
      steel,
      a,
    );
  }
}

/** Inner edge of the road that climbs round the podium. */
const PLINTH: Point[] = [
  // Its corner steps back from the drive that passes there.
  [-304.4, 746.1],
  [-309.2, 754.6],
  [-306.6, 756.5],
  [-325, 763.6],
  [-336, 766.6],
  [-347, 768],
  [-357, 767.6],
  [-367, 765.4],
  [-378, 761],
  [-388, 755.2],
  [-396, 749.4],
  [-403, 742.4],
  [-409, 734],
  [-413.6, 724.4],
  [-417, 712.6],
  [-418.4, 701],
  [-417.8, 690],
  [-416.4, 678],
  [-415.4, 666],
  [-416.6, 655],
  [-419.6, 645.6],
  [-398, 640],
  [-372, 640],
  [-330, 700],
];

/** The podium with its own fine parts; the tower stands in its middle. */
export function almasPodium() {
  const m = new Model(260);
  pierced(
    m,
    PLINTH.map(here),
    [-1, HEAD, TERRACE],
    [STONE, paved("#a9a59d", 0.6, 0.6)],
    DRIVES,
  );
  for (const drive of DRIVES)
    passage(m, drive, HEAD, [paint("#b8ab9d", 0.14), paint("#8e887c", 0.1)]);
  const core = (
    [
      [-349.7, 638],
      [-380, 633],
      [-390, 646],
      [-392, 674],
      [-392, 687],
      [-381, 712],
      [-369, 728],
      [-344, 733],
      [-333, 725],
      [-311.4, 703.2],
      [-308, 668.2],
    ] as Point[]
  ).map(here);
  layered(m, core, -1, 13, false);
  m.solid(grow(core, -0.5), 13, 20.2, louvres("#8b8880", 3.2, 0.42), ROOF);
  for (const p of PROWS) prow(m, p);
  const [west, south]: Point[] = [
    [-404, 677.5],
    [-332.5, 748.5],
  ];
  pavilion(m, west, 11, 0);
  pavilion(m, south, 11, LOWER);
  // Wall with the letters of the free zone beside the western pavilion.
  const wall = (
    [
      [-411.5, 655],
      [-411.5, 668],
      [-406, 668],
      [-404, 655],
    ] as Point[]
  ).map(here);
  layered(m, wall, -1, 7.8);
  const group = m.build();
  const [wx, wz] = here(west);
  const [sx, sz] = here(south);
  const out = 11.08;
  const put = ([cx, cz]: Point, heading: number, y: number): [Vec, number] => {
    const a = (heading * Math.PI) / 180;
    return [[cx + Math.sin(a) * out, y, cz - Math.cos(a) * out], Math.PI - a];
  };
  const curve = (x: number) => Math.sqrt(out * out - x * x) - out;
  group.add(
    name(
      "Almas",
      5.2,
      "#8c9390",
      [put([wx, wz], 281, 9.75), put([sx, sz], 172, 9.75 - LOWER)],
      { bend: curve, reach: 420 },
    ),
    name(
      "TOWER",
      1.9,
      "#8c9390",
      [put([wx, wz], 281, 8.75), put([sx, sz], 172, 8.75 - LOWER)],
      { bend: curve, reach: 200 },
    ),
    name(
      "DMCC",
      2.6,
      "#1f1d1d",
      [[[here([-411.62, 0])[0], 6.3, here([0, 661.5])[1]], -Math.PI / 2]],
      { reach: 420 },
    ),
  );
  return group as THREE.Group;
}
