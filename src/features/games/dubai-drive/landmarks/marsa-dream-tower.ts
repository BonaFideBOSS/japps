// Dream Tower on Al Marsa Street: a sand-coloured lens in plan with solid grooved
// bands before every storey, bays that bulge at its southern end, piers with
// ornament between the two, green glass under the roof. After photographs from the
// street, December 2026; the north-eastern side carries the same bands on.
import { facade, paint } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { curtain } from "./lake-kit";
import { before, floorsOf, hung } from "./marsa-kit";
import { ornament } from "./marsa-ornament";
import { near as close, type Street } from "./street-kit";

const SAND = "#d2bd9b";
const [F, FOOT, N] = [3.3, 5.8, 28];
const TOP = FOOT + N * F;

/** Outline of the tower: the south-western bow, the southern end, the other bow. */
const BOW: Point[] = [
  [-407.1, 825.8],
  [-403.7, 832.7],
  [-398.8, 840.6],
  [-391.1, 848.4],
  [-382.6, 854.2],
  [-374.6, 857.5],
  [-364.7, 860.3],
];
const BACK: Point[] = [
  [-355.9, 851],
  [-358.9, 841.4],
  [-363.4, 834.2],
  [-369.4, 827.3],
  [-374, 823.1],
  [-379.9, 819],
  [-387, 815.6],
  [-393.6, 813.6],
];
const NARROW: Point[] = [
  [-393.6, 813.6],
  [-400.4, 813.3],
  [-405.7, 819.4],
  [-407.1, 825.8],
];

/** The same line in n equal steps. */
function evenly(line: Point[], n: number): Point[] {
  const far = [0];
  for (let i = 1; i < line.length; i++)
    far.push(
      far[i - 1] +
        Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]),
    );
  const all = far[far.length - 1];
  return Array.from({ length: n + 1 }, (_, k): Point => {
    const d = (all * k) / n;
    const i = Math.min(
      Math.max(
        far.findIndex((f) => f >= d),
        1,
      ),
      line.length - 1,
    );
    const t = (d - far[i - 1]) / (far[i] - far[i - 1] || 1);
    const [a, b] = [line[i - 1], line[i]];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
}
/** So many metres to the right of a line, that is away from the house. */
function out(line: Point[], by: number): Point[] {
  return line.map((p, i): Point => {
    const [a, b] = [
      line[Math.max(i - 1, 0)],
      line[Math.min(i + 1, line.length - 1)],
    ];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] + ((a[1] - b[1]) / l) * by, p[1] + ((b[0] - a[0]) / l) * by];
  });
}

export function dreamTower(m: Street, near: (p: Point) => Point) {
  const band = hung(SAND, 5.2, F, 1, 0.12);
  const skin = hung(SAND, 5.2, F, 1, 0.12);
  const under = paint("#8d7c64", 0.05);
  // Rooms lie deep in the shade of the balconies: doors with walls between them.
  const rooms = facade("#8a7759", "#20302c", {
    pane: 2.9,
    storey: F,
    band: 0.3,
    pier: 0.34,
    depth: 0.12,
  });
  // Walls run with the house on their left, as `curtain` wants them.
  const sides = [BOW, BACK, NARROW].map((line) =>
    evenly(line.map(near), line === NARROW ? 6 : 18),
  );
  const [bow, back, narrow] = sides;
  const f = new Faces();
  const floors = Array.from({ length: N }, (_, i) => FOOT + i * F);
  for (const side of [bow, back]) {
    const [inner, outer] = [out(side, -2.3), out(side, 0.55)];
    curtain(m, inner, FOOT, TOP, rooms, FOOT);
    const deck = [...outer, ...[...inner].reverse()];
    for (const y of floors) f.band(outer, y - 0.42, y + 1.12);
    f.band(outer, TOP - 0.42, TOP + 1.6);
    floorsOf(m, deck, floors, 0.42, [under, under]);
    m.plate({ y: TOP - 0.42, p: deck }, under);
    // Walls between the flats run out almost to the parapet.
    const parts = new Faces();
    const end = out(side, 0.1);
    for (let i = 1; i < side.length - 1; i += 2) {
      const [[ax, az], [bx, bz]] = [inner[i], end[i]];
      const l = Math.hypot(bx - ax, bz - az);
      const [nx, nz] = [(-(bz - az) / l) * 0.11, ((bx - ax) / l) * 0.11];
      for (const s of [-1, 1]) {
        const [p, q]: Point[] = [
          [ax + nx * s, az + nz * s],
          [bx + nx * s, bz + nz * s],
        ];
        parts.band(s > 0 ? [p, q] : [q, p], FOOT, TOP);
      }
      parts.band(
        [
          [bx + nx, bz + nz],
          [bx - nx, bz - nz],
        ],
        FOOT,
        TOP,
      );
    }
    parts.into(m, paint("#bda784", 0.05));
    // Three fine grooves in the upper half of every band, as far as one sees them.
    close(m, () => {
      const lines = new Faces();
      const line = out(side, 0.556);
      for (const y of floors.slice(0, 12))
        for (const up of [0.52, 0.68, 0.84])
          lines.band(line, y + up, y + up + 0.022);
      lines.into(m, paint("#8e7a5c", 0.03));
    });
    m.plate({ y: TOP + 1.6, p: deck }, skin);
  }
  f.into(m, band);
  curtain(
    m,
    narrow,
    FOOT,
    TOP + 1.6,
    facade(SAND, "#3a5c52", {
      pane: 3,
      storey: F,
      band: 0.46,
      pier: 0.4,
      depth: 0.12,
    }),
    FOOT,
  );
  // The southern end: bays that bulge two metres, one on every storey.
  const [s, e] = [bow[bow.length - 1], back[0]];
  before(m, s, e, (l) => {
    const swell: Point[] = [
      [-0.6, -1.6],
      [-0.4, 0.7],
      [1.5, 2],
      [l / 2, 2.5],
      [l - 1.5, 2],
      [l + 0.4, 0.7],
      [l + 0.6, -1.6],
    ];
    const g = new Faces();
    for (const y of floors) g.slab(swell, y - 0.42, y + 1.12, true, y);
    g.slab(swell, TOP - 0.42, TOP + 1.6, true);
    g.into(m, band, under);
    m.box(
      [l / 2, FOOT, -1.6],
      [l + 0.4, TOP - FOOT, 0.5],
      paint("#b49c78", 0.06),
    );
    // Dark panes and slim posts in the shade of every bay.
    const p = new Faces();
    p.band(
      [
        [0.2, -1.34],
        [l - 0.2, -1.34],
      ],
      FOOT,
      TOP,
    );
    p.into(m, rooms);
    for (const x of [1.6, l / 2, l - 1.6])
      m.box([x, FOOT, 1.1], [0.32, TOP - FOOT, 0.32], paint("#c4ae8b", 0.08));
  });
  piers(m, s, bow, skin);
  crown(m, near, bow, back, skin);
}

/** Piers with ornament at the corner: one at the foot, one from half-way up. */
function piers(
  m: Street,
  corner: Point,
  bow: Point[],
  skin: ReturnType<typeof hung>,
) {
  const from = bow[bow.length - 3];
  const relief = paint("#b7a07b", 0.08);
  before(m, from, corner, (l) => {
    const x = l - 1.6;
    m.box([x, FOOT, 0.4], [4, F * 3.4, 2.4], skin);
    for (let k = 0; k < 3; k++)
      ornament(m, [x, FOOT + 1.9 + k * F, 1.612], [3.5, 1.5], relief);
    // The upper one begins in a wedge that leans out of the wall.
    const [y0, y1] = [FOOT + F * 6, TOP + 5.4];
    const f = new Faces();
    const [a, b, z] = [x - 2.1, x + 2.1, 1.9];
    f.quad([a, y0 + 3.4, z], [b, y0, z], [b, y1, z], [a, y1, z]);
    f.quad([a, y0 + 3.4, -1], [a, y0 + 3.4, z], [a, y1, z], [a, y1, -1]);
    f.quad([b, y0, z], [b, y0, -1], [b, y1, -1], [b, y1, z]);
    f.quad([a, y0 + 3.4, -1], [b, y0, -1], [b, y0, z], [a, y0 + 3.4, z]);
    f.quad([a, y1, z], [b, y1, z], [b, y1, -1], [a, y1, -1]);
    f.into(m, skin);
    for (let k = 0; k < 10; k++)
      ornament(m, [x + 0.1, y0 + 5 + k * F, 1.912], [3.4, 1.5], relief);
  });
}

/** Green glass on the bow below the roof, the parapet and the house of machines. */
function crown(
  m: Street,
  near: (p: Point) => Point,
  bow: Point[],
  back: Point[],
  skin: ReturnType<typeof hung>,
) {
  const green = facade("#8fae9d", "#2d7a68", {
    pane: 1.5,
    storey: 1.65,
    band: 0.06,
    pier: 0.05,
    depth: 0.02,
  });
  const arc = out(bow.slice(0, 12), 0.62);
  const n = arc.length - 1;
  // Eight storeys deep at its left end, it closes in a curve to the right.
  curtain(
    m,
    arc,
    (i) => TOP - 1.2 - F * 8 * Math.sqrt(1 - (i / n) ** 2),
    TOP + 1.2,
    green,
  );
  const mid = near([-381, 836]);
  const ring = [...bow, ...back].map(
    ([x, z]): Point => [
      mid[0] + (x - mid[0]) * 0.72,
      mid[1] + (z - mid[1]) * 0.72,
    ],
  );
  m.solid([...bow, ...back], TOP - 0.2, TOP + 0.2, skin, paint("#b9ab92"));
  m.solid(ring, TOP + 0.2, TOP + 5.2, skin, paint("#b9ab92"));
}
