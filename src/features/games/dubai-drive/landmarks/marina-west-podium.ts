// Podium of Bay Central on the water: frames of light stone, none as wide as the
// next, round dark blue glass; the white portal of the hotel, low glass doors
// that stand out over the walk, parasols and hedges on the roof.
import { facade, paint } from "./coat";
import { boxy, Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import type { Place } from "./marina-west-kit";
import { outward } from "./silicon-hub-kit";
import { parasol, type Street } from "./street-kit";
import { letters, shape } from "./street-signs";

const TOP = 16;
/** Edges of the frames along the bay, read off a film from the other bank. */
const EDGES: Point[] = [
  [-146, -39],
  [-130.4, -57.5],
  [-125.9, -68.5],
  [-123.5, -74.2],
  [-121, -86.4],
  [-119.1, -104.7],
  [-120.3, -118.1],
  [-124.5, -134.6],
  [-131, -149],
];
const LOW = 12.7;
const HIGH = 19.3;

const stone = paint("#d9d5cc", 0.12);
const white = paint("#ecebe6", 0.2);
const violet = paint("#66667a", 0.1);
const glass = facade("#39506a", "#1b3854", {
  pane: 1.5,
  storey: 3.7,
  band: 0.05,
  pier: 0.03,
  depth: 0.06,
});
const shops = facade("#4a4d50", "#3a474c", {
  pane: 2.4,
  storey: 6.2,
  band: 0.05,
  pier: 0.05,
  depth: 0.2,
});

const bar = (f: Faces, [x0, x1]: Point, [y0, y1]: Point, [z0, z1]: Point) =>
  f.slab(boxy(x0, x1, z1 - z0, z0), y0, y1, true);

function between(
  place: Place,
  a: Point,
  b: Point,
  draw: (m: Street, w: number, f: Faces) => void,
) {
  const [p, q] = place.ring([a, b]);
  const n = outward(p, q);
  place.m.at(
    (p[0] + q[0]) / 2,
    0,
    (p[1] + q[1]) / 2,
    Math.atan2(n[0], n[1]),
    () => draw(place.m, Math.hypot(q[0] - p[0], q[1] - p[1]), new Faces()),
  );
}

/** Glass between two piers; pale strips stand before it like small balconies. */
function pane(
  m: Street,
  w: number,
  f: Faces,
  {
    top = TOP,
    violets = [],
    strips = [],
    door,
    framed = false,
  }: {
    top?: number;
    /** Closed fields: from, to (shares of the width) and the lowest edge. */
    violets?: [number, number, number][];
    strips?: [x: number, y: number, long: number][];
    /** Middle of the way in, as a share of the width. */
    door?: number;
    framed?: boolean;
  },
) {
  const h = w / 2;
  panel(m, -h, h, 4.8, top, 0, glass);
  panel(m, -h, h, -2.5, 3.8, -0.7, shops);
  bar(f, [-h, h], [3.7, 4.9], [-0.7, 0.7]);
  bar(f, [h - 0.6, h + 0.6], [-2.5, top + 0.3], [-0.7, 0.9]);
  if (framed) bar(f, [-h, h], [top - 0.8, top + 0.3], [-0.5, 0.9]);
  else bar(f, [-h, h], [top - 0.2, top + 0.25], [-0.5, 0.25]);
  f.into(m, stone);
  for (const [a, b, y] of violets)
    panel(m, -h + a * w, -h + b * w, y, top - 0.2, 0.05, violet);
  for (const [x, y, l] of strips)
    bar(f, [-h + x * w - l / 2, -h + x * w + l / 2], [y, y + 0.85], [0, 0.45]);
  if (door !== undefined) {
    const x = -h + door * w;
    for (const e of [-1, 1])
      bar(f, [x + e * 2 - 0.2, x + e * 2 + 0.2], [-0.4, 3], [-0.7, 1.7]);
    bar(f, [x - 2.2, x + 2.2], [2.65, 3.05], [-0.7, 1.72]);
    f.into(m, white);
    panel(m, x - 1.8, x + 1.8, -0.4, 2.65, 1.4, shops);
  }
  f.into(m, white);
}

/** Tall white gate with the name of the hotel on its beam. */
function portal(m: Street, w: number, f: Faces) {
  const h = w / 2;
  for (const [x0, x1] of [
    [-h, -h + 1.4],
    [h - 1.4, h],
  ] as Point[])
    bar(f, [x0, x1], [-2.5, HIGH], [-4, 1.2]);
  bar(f, [-h, h], [HIGH - 2.7, HIGH], [-4, 1.21]);
  bar(f, [0.4, 1.5], [-2.5, HIGH - 2.7], [-3, 0.2]);
  f.into(m, white);
  bar(f, [-h + 1.4, h - 1.4], [3.7, 4.9], [-2, 0.4]);
  f.into(m, stone);
  panel(m, -h + 1.4, 0.4, 4.8, HIGH - 2.7, -1.2, glass);
  panel(m, 1.5, h - 1.4, 4.8, HIGH - 2.7, -3, glass);
  panel(m, -h + 1.4, h - 1.4, -2.5, 3.8, -2.4, shops);
  const y = HIGH - 1.35;
  shape(m, "ring", [-h + 1.3, y, 1.22], 0, { size: 1.1, color: "#55585c" });
  letters(m, "INTERCONTINENTAL", [0.7, y, 1.21], 0, {
    wide: w - 3.2,
    high: 0.95,
    color: "#55585c",
    deep: 0.08,
    light: "back",
    glow: "#fff1d6",
  });
}

export function bayPodium(place: Place) {
  const { m } = place;
  const roof = paint("#b0a898");
  const [corner, next] = EDGES;
  // The first house is lower than the rest, which ends in a wall above it.
  const inner: Point = [-141.6, -67];
  const outer: Point = [-157, -48.4];
  m.plate({ y: LOW - 0.3, p: place.ring([corner, next, inner, outer]) }, roof);
  m.plate(
    {
      y: TOP - 0.3,
      p: place.ring([
        ...EDGES.slice(1),
        [-146, -158],
        [-163, -153],
        [-176, -133],
        [-196, -100],
        inner,
      ]),
    },
    roof,
  );
  for (const [a, b] of [
    [outer, corner],
    [next, inner],
  ])
    between(place, a, b, (s, w) =>
      panel(s, -w / 2, w / 2, LOW - 1, TOP + 0.3, 0, stone),
    );
  between(place, corner, next, (s, w, f) => {
    bar(f, [-w / 2 - 0.1, -w / 2 + 1], [-2.5, LOW + 0.4], [-0.7, 0.9]);
    bar(f, [-w / 2, w / 2], [LOW - 1.2, LOW + 0.4], [-0.5, 0.9]);
    bar(f, [-w * 0.18, -w * 0.13], [4.8, LOW], [-0.3, 0.6]);
    f.into(s, white);
    pane(s, w, f, { top: LOW, strips: [[0.3, 9.4, 3]] });
  });
  between(place, EDGES[1], EDGES[2], portal);
  const bays: Parameters<typeof pane>[3][] = [
    {
      violets: [[0.02, 0.92, 12.6]],
      strips: [
        [0.5, 14.2, 3],
        [0.5, 11.4, 2.6],
      ],
      door: 0.5,
    },
    {
      violets: [[0.05, 0.95, 12.8]],
      strips: [
        [0.5, 14.7, 5.2],
        [0.5, 11.7, 4.6],
      ],
      door: 0.76,
    },
    { strips: [[0.44, 12.3, 6.8]], violets: [[0.05, 0.28, 13.2]], door: 0.6 },
    {
      strips: [
        [0.5, 15, 3.6],
        [0.5, 12.3, 3.8],
      ],
      door: 0.5,
    },
    {
      strips: [[0.5, 12.6, 4]],
      violets: [[0.04, 0.96, 10.2]],
      door: 0.55,
      framed: true,
    },
    {
      strips: [[0.25, 12.6, 4]],
      violets: [[0.04, 0.96, 10.2]],
      framed: true,
    },
  ];
  for (const [i, bay] of bays.entries())
    between(place, EDGES[i + 2], EDGES[i + 3], (s, w, f) => pane(s, w, f, bay));
  // Terrace above the bay.
  m.fine = true;
  const terrace: Point[] = [
    [-126.6, -76],
    [-125.6, -82],
    [-124.8, -88],
    [-123.9, -94],
    [-123, -100],
    [-124, -106],
    [-124.6, -110],
  ];
  for (const [x, z] of place.ring(terrace))
    m.at(x, TOP - 0.3, z, 0.2, () =>
      parasol(m, [0, 0, 0], 0, { wide: 3.3, color: "#e9efdf" }),
    );
  const green = paint("#4c6b34", 0.05);
  for (const [a, b] of [
    [
      [-126.4, -119],
      [-130.6, -135],
    ],
    [
      [-131.6, -80],
      [-129.2, -98],
    ],
  ] as Point[][]) {
    const [p, q] = place.ring([a, b]);
    m.box(
      [(p[0] + q[0]) / 2, TOP - 0.3, (p[1] + q[1]) / 2],
      [Math.hypot(q[0] - p[0], q[1] - p[1]), 1.7, 1.6],
      green,
      Math.atan2(p[1] - q[1], q[0] - p[0]),
    );
  }
  m.fine = false;
}
