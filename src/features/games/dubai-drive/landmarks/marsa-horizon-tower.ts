// Horizon Tower on Al Marsa Street: a round tower of silver double bands, blue
// glass at its sides, deep balconies towards the street and a white pipe up its
// front; the podium behind it with pools and garden. After photographs from the
// street, December 2026; the northern side and the garden on the podium stand on
// none of them (the outlines of the pools come from the map).
import { facade, louvres, metal, paint, tile, type Vec } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { curtain } from "./lake-kit";
import { clipped } from "./marsa-front";
import { arc, polar } from "./marsa-horizon-plan";
import { hung as panels } from "./marsa-kit";
import { tree } from "./street-green";
import {
  near as close,
  parasol,
  type Street,
  sunbed,
  table,
} from "./street-kit";

const [R, F, N] = [16, 4, 44];
/** Underside of the first storey, and the deck of the podium. */
export const FOOT = 7.8;
export const DECK = 6;
const TOP = FOOT + N * F;
/** Bearings between which the balconies lie open, and that of the pipe. */
const OPEN: Point = [147, 104];
const PIPE = 125;

const SILVER = metal("#c9ced0", 0.1);
const under = panels("#6f7579", 2.4, 9, 1, 0.05);
const blue = facade("#7f98a4", "#2a6288", {
  pane: 2.1,
  storey: F,
  band: 0.05,
  pier: 0.03,
  depth: 0.03,
});
const rooms = facade("#53585b", "#2c3a42", {
  pane: 2.6,
  storey: F,
  band: 0.12,
  pier: 0.1,
  depth: 0.1,
});

export function horizonTower(m: Street, near: (p: Point) => Point) {
  const at = (list: Point[]) => list.map(near);
  const [from, to] = OPEN;
  const f = new Faces();
  const rail = new Faces();
  const gap = new Faces();
  const open = at(arc(from, to, R + 0.55, 14));
  const shut = at(arc(to + 360, from, R + 0.55, 26));
  // Two silver bands run round every storey, the upper one stands out further.
  for (let i = 0; i <= N; i++) {
    const y = FOOT + i * F;
    for (const path of [open, shut]) {
      f.band(path, y - 0.86, y - 0.46);
      gap.band(path, y - 0.46, y - 0.12);
      f.band(path, y - 0.12, y + 0.5);
    }
    if (i < N) rail.band(at(arc(from, to, R + 0.42, 14)), y + 0.5, y + 1.2);
  }
  f.into(m, SILVER);
  gap.into(m, paint("#4b5358", 0.04));
  rail.into(m, paint("#5f8ea6", 0.05));
  // Glass at the sides, dark rooms three metres back behind the balconies.
  curtain(m, at(arc(to + 360, from, R + 0.28, 26)), FOOT, TOP, blue, FOOT);
  curtain(m, at(arc(from, to, R - 2.9, 14)), FOOT, TOP, rooms, FOOT);
  for (const b of OPEN) {
    const [p, q] = at([polar(b, R + 0.3), polar(b, R - 2.9)]);
    curtain(m, b === from ? [p, q] : [q, p], FOOT, TOP, paint("#5d666b", 0.05));
  }
  const deck = at([...arc(from, to, R + 0.5, 14), ...arc(to, from, R - 3, 14)]);
  for (let i = 0; i <= N; i++) {
    m.plate({ y: FOOT + i * F - 0.8, p: deck }, under);
    m.plate({ y: FOOT + i * F + 0.05, p: deck }, paint("#8b8f91", 0.05));
  }
  pipe(m, near);
  crown(m, near);
}

/** White pipe in lengths of a storey; at its foot it ends in a slanted cap. */
function pipe(m: Street, near: (p: Point) => Point) {
  const [x, z] = near(polar(PIPE, R + 1.15));
  const [ix, iz] = near(polar(PIPE, R + 0.2));
  const white = metal("#d9dddf", 0.16);
  m.bar(
    [
      [x, FOOT + F * 0.72, z],
      [x, TOP + 6, z],
    ],
    0.6,
    white,
    14,
  );
  m.bar(
    [
      [x, FOOT + F * 0.74, z],
      [(x + ix) / 2, FOOT + F * 0.44, (z + iz) / 2],
    ],
    0.6,
    white,
    14,
    0.2,
  );
  close(m, () => {
    for (let i = 1; i <= N; i++)
      m.bar(
        [
          [x, FOOT + i * F - 0.03, z],
          [x, FOOT + i * F + 0.03, z],
        ],
        0.612,
        paint("#8f9699"),
        14,
      );
  });
}

/** Louvred drum with a broad disc over the roof. */
function crown(m: Street, near: (p: Point) => Point) {
  const circle = (r: number, n = 32) =>
    Array.from({ length: n }, (_, i) => near(polar((-i / n) * 360, r)));
  m.solid(circle(R + 0.3), TOP - 0.5, TOP + 1.3, SILVER, paint("#a9adad"));
  m.solid(circle(12), TOP + 1.2, TOP + 5.4, louvres("#c9cdce", 2, 0.4), SILVER);
  m.tower(
    [
      { y: TOP + 5.2, p: circle(13.6) },
      { y: TOP + 5.6, p: circle(17.4) },
      { y: TOP + 7.4, p: circle(17.4) },
      { y: TOP + 7.7, p: circle(15.6) },
    ],
    SILVER,
    paint("#c1c5c6"),
  );
}

const BASE: Point[] = [
  [-248.4, 658.7],
  [-254.2, 658.1],
  [-252.3, 652.6],
  [-308.9, 629.1],
  [-327.9, 649.4],
  [-254, 715.2],
  [-248.9, 709.3],
  [-249.4, 700],
];
const LAGOON: Point[] = [
  [-284.8, 673.2],
  [-280.1, 679.1],
  [-276.5, 683.5],
  [-272.6, 680.8],
  [-271.1, 676.4],
  [-271.4, 672.4],
  [-276, 670],
  [-279, 663.6],
  [-282.6, 661],
  [-289.5, 663.4],
  [-294.6, 659.8],
  [-298.4, 660.9],
  [-298.8, 666.4],
  [-292.8, 670.4],
  [-289.5, 675],
];
const LANE: Point[] = [
  [-274.3, 695.6],
  [-258, 710.3],
  [-252.8, 704.6],
  [-268.9, 689.8],
];

/** Garden on the podium: pale slabs, pools in stone rims, hedges, palms, beds. */
export function horizonDeck(m: Street, near: (p: Point) => Point) {
  const wall = panels("#bdbfbc", 1.2, 1.5, 1, 0.08);
  const base = BASE.map(near);
  m.solid(base, -0.4, DECK, wall, panels("#cfc4ae", 0.9, 0.9, 1, 0.1));
  // Parapet with a rail of glass, a hedge behind it.
  const edge = [...BASE.slice(2, 7)];
  for (let i = 0; i + 1 < edge.length; i++) {
    const [a, b] = [near(edge[i]), near(edge[i + 1])];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    // The house lies to the right when its outline runs this way.
    const off = (d: number, s: number): Point => [
      a[0] + ux * d - uz * s,
      a[1] + uz * d + ux * s,
    ];
    const turn = Math.atan2(-uz, ux);
    const box = (
      s: number,
      y: number,
      w: number,
      h: number,
      look: ReturnType<typeof paint>,
    ) => {
      const [x, z] = off(l / 2, s);
      m.box([x, y, z], [l, h, w], look, turn);
    };
    const sign = inside(off(l / 2, 1.5), base) ? 1 : -1;
    box(sign * 0.15, DECK, 0.3, 0.75, wall);
    box(sign * 0.15, DECK + 0.75, 0.05, 0.5, paint("#9fbcc4", 0.06));
    box(sign * 0.95, DECK, 1.1, 0.5, paint("#c9c2b2", 0.08));
    if (l > 8)
      clipped(
        m,
        [off(1.2, sign * 0.95), off(l - 1.2, sign * 0.95)],
        DECK + 0.46,
      );
  }
  water(m, LAGOON.map(near));
  water(m, LANE.map(near));
  water(
    m,
    Array.from({ length: 18 }, (_, i): Point => {
      const a = (-i / 18) * Math.PI * 2;
      return near([-269.4 + Math.cos(a) * 3.1, 661.6 + Math.sin(a) * 3.1]);
    }),
  );
  const put = ([x, z]: Point): Vec => {
    const [a, b] = near([x, z]);
    return [a, DECK, b];
  };
  // Beds with palms between the pools, low walls round them.
  for (const [x, z, w, d, turn] of [
    [-262, 688.6, 9, 2.4, -0.72],
    [-282, 686, 12, 2.6, -0.72],
    [-302, 654, 7, 3, 0.4],
    [-277.6, 655.2, 8, 2.4, 0.38],
    [-300.5, 673.6, 9, 2.4, -0.72],
  ]) {
    const [px, , pz] = put([x, z]);
    m.box([px, DECK, pz], [w, 0.45, d], paint("#d8d1c1", 0.08), turn);
    m.box(
      [px, DECK + 0.45, pz],
      [w - 0.4, 0.03, d - 0.4],
      paint("#6d5b43"),
      turn,
    );
    m.at(px, DECK + 0.46, pz, turn, () => {
      clipped(
        m,
        [
          [-w / 2 + 0.4, d / 2 - 0.5],
          [w / 2 - 0.4, d / 2 - 0.5],
        ],
        0,
        {
          wide: 0.7,
          high: 0.5,
          hue: "#6c7a4b",
        },
      );
      for (const s of [-0.3, 0.3])
        tree(m, [s * w, 0, -0.2], "frangipani", { high: 3.1, wide: 2.8 });
    });
  }
  for (const [x, z, turn] of [
    [-264.6, 700.8, 0.85],
    [-261.6, 703.4, 0.85],
    [-269.4, 702.8, 0.85],
    [-287.6, 681.6, 2.2],
    [-290.4, 678.6, 2.2],
    [-268.2, 667, 2.6],
    [-265.6, 665.8, 2.8],
    [-303.6, 662.6, -1.3],
    [-303, 666, -1.3],
  ])
    sunbed(m, put([x, z]), turn);
  for (const p of [
    [-263, 701.4],
    [-289.8, 681],
    [-266.4, 668],
    [-304.6, 664.4],
  ] as Point[])
    parasol(m, put(p), 0.4, { wide: 2.8, color: "#efe9dc" });
  for (const p of [
    [-296, 648.8],
    [-290.6, 646.6],
  ] as Point[])
    table(m, put(p));
}

/** Water in a rim of pale stone, a step of light blue tiles under it. */
function water(m: Street, ring: Point[]) {
  const [cx, cz] = ring.reduce(
    (s, q) => [s[0] + q[0] / ring.length, s[1] + q[1] / ring.length],
    [0, 0],
  );
  const rim = ring.map(([x, z]): Point => {
    const l = Math.hypot(x - cx, z - cz) || 1;
    return [x + ((x - cx) / l) * 0.55, z + ((z - cz) / l) * 0.55];
  });
  m.plate({ y: DECK + 0.03, p: rim }, panels("#e4dfd2", 0.6, 0.6, 1, 0.14));
  m.plate({ y: DECK + 0.05, p: ring }, tile("#46b3cf", 0.55));
}

function inside([x, z]: Point, ring: Point[]) {
  let is = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[a, b], [c, d]] = [ring[i], ring[j]];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) is = !is;
  }
  return is;
}
