// Indigo Tower at the station plaza of Jumeirah Lakes Towers. Measures: the
// fronts seen straight on in photographs of December 2026; height: CTBUH.
import { every, facade, Model, metal, paint, type Vec } from "./coat";
import {
  boxy,
  DEEP,
  entrance,
  Faces,
  facing,
  finish,
  knots,
  name,
  side,
  wall,
} from "./jlt-kit";
import { flip, pane, RAIL, ROOF, rib, slat } from "./jlt-towers-kit";
import type { Point } from "./kit";

/** Half the width of the white A, by height above the deck. */
const OUTER: Point[] = [
  [DEEP, 15.2],
  [25, 15],
  [40, 14.6],
  [55, 13.6],
  [69.5, 12.3],
  [84, 10.6],
  [99, 8.6],
  [113.5, 6],
  [118.6, 4.9],
  [133.4, 1.5],
];
/** Inner edge of its legs; the openings of its head narrow upwards. */
const INNER: Point[] = [
  [DEEP, 12.8],
  [25, 12.6],
  [40, 12.2],
  [55, 11.2],
  [69.5, 9.9],
  [84, 8.2],
  [99, 6.2],
  [113.5, 3.4],
  [119, 2.5],
  [121.8, 1.4],
  [127.2, 0.5],
  [133.4, 0],
];
const outer = (y: number) => knots(OUTER, y);
const inner = (y: number) => knots(INNER, y);

const STOREY = 3.55;
/** Roof of the shops and offices below the open storey, foot of the flats. */
const [LOW, HIGH, TOP] = [30.3, 34.9, 116.7];
/** Lowest floor of the flats that runs on as a point beside the A. */
const FIRST = 40.8;
/** Cross beams of the A; the third carries the name. */
const BEAMS = [9.6, 25.5, 41.6, 55.8, 70.1, 84.3, 98.9, 113];
/** How far the balconies stand back, and how far the sides swell. */
const [BACK, SWELL] = [2.4, 4];

/** Indigo Tower, 140 m: a white braced A on both fronts, bowed blue sides. */
export function indigoTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, 309);
  const m = new Model(700);
  const white = paint("#ecebe6", 0.28);
  const grey = paint("#c3c7c8", 0.12);
  const soffit = paint("#7f868a");
  const [a, b] = [w / 2, d / 2];
  const glass = { storey: STOREY, band: 0.04, pier: 0.03, depth: 0.02 };
  const blue = facade("#5b80a8", "#3f78b4", { ...glass, pane: 1.6 });
  const deep = facade("#1d3f68", "#14509a", { ...glass, pane: 1.55 });
  const shade = facade("#3c434a", "#1a232b", {
    pane: 3.1,
    storey: STOREY,
    band: 0.1,
    pier: 0.08,
    depth: 1.2,
  });
  /** The swollen side at `x` metres from its middle, `o` metres before it. */
  const belly = (x: number, o = 0) => SWELL * Math.cos((Math.PI * x) / d) + o;
  const arc = (x0: number, x1: number, o: number, n: number) =>
    Array.from({ length: n + 1 }, (_, i): Point => {
      const x = x0 + ((x1 - x0) * i) / n;
      return [x, belly(x, o)];
    });
  /** Outline with fronts `back` metres behind their glass, sides grown by `o`. */
  const hull = (back: number, o = 0): Point[] => {
    const bulge = arc(-b + back, b - back, o, 12);
    return [
      ...bulge.map(([x, z]): Point => [a + z, -x]),
      ...bulge.map(([x, z]): Point => [-a - z, x]),
    ];
  };
  m.solid(hull(BACK), DEEP, LOW, blue, ROOF);
  m.solid(hull(BACK + 2, -2.2), LOW, HIGH, shade, ROOF);
  m.solid(hull(BACK), HIGH, TOP, blue, ROOF);
  m.solid(hull(0, 0.7), HIGH - 0.5, HIGH, grey, grey);
  m.plate({ y: HIGH - 0.52, p: hull(0, 0.6) }, soffit);
  m.solid(hull(5, -4), TOP, TOP + 4.6, shade, ROOF);
  for (const s of [1, -1])
    for (const x of [-b + 1.2, -b / 3, b / 3, b - 1.2])
      m.bar(
        [
          [s * (a + belly(x, -1.4)), LOW, x],
          [s * (a + belly(x, -1.4)), HIGH - 0.4, x],
        ],
        0.65,
        paint("#dfe1e0", 0.2),
        10,
      );
  const f = new Faces();
  const slabs = new Faces();
  const rails = new Faces();
  const floors = every(FIRST, TOP - 1, STOREY);
  const low = every(1.9, LOW + 0.1, STOREY);

  // Fronts towards the station and the lake.
  for (const t of [0, Math.PI])
    side(m, t, b, () => {
      // Glass beside the A; its inner edge follows the legs.
      const edge = (y: number) => Math.min(outer(y) + 2.8, a - 0.2);
      for (const [y0, y1] of [
        [DEEP, LOW],
        [HIGH, TOP],
      ]) {
        const ys = [
          y0,
          ...OUTER.map(([y]) => y).filter((y) => y > y0 && y < y1),
          y1,
        ];
        for (const e of [1, -1])
          for (let i = 0; i + 1 < ys.length; i++) {
            const [p, q] = [ys[i], ys[i + 1]];
            const x: [number, number, number, number] =
              e > 0 ? [edge(p), a, a, edge(q)] : [-a, -edge(p), -edge(q), -a];
            f.quad([x[0], p, 0], [x[1], p, 0], [x[2], q, 0], [x[3], q, 0]);
            const [u, v] = [e * edge(p), e * edge(q)];
            const r: Vec[] = [
              [u, p, -BACK],
              [u, p, 0],
              [v, q, 0],
              [v, q, -BACK],
            ];
            if (e < 0) r.reverse();
            f.quad(r[0], r[1], r[2], r[3]);
            const c = e * a;
            f.quad(
              [c, p, e > 0 ? 0 : -BACK],
              [c, p, e > 0 ? -BACK : 0],
              [c, q, e > 0 ? -BACK : 0],
              [c, q, e > 0 ? 0 : -BACK],
            );
          }
        f.into(m, blue);
        for (const e of [1, -1]) {
          const [p, q] = [edge(y1), a].map((x) => x * e).sort((x, y) => x - y);
          m.plate({ y: y1, p: boxy(p, q, BACK, -BACK) }, ROOF);
        }
      }
      // Dark glass behind the two lowest fields, balconies behind the others.
      const wide = inner(20) + 0.4;
      pane(m, -wide, wide, DEEP, BEAMS[2], -1.5, deep);
      pane(m, -outer(45), outer(45), BEAMS[2], TOP, 0.03 - BACK, shade);
      for (const y of [...low, ...floors]) {
        const [p, q] = [outer(y) - 0.4, edge(y) - 0.06];
        const tip = Math.round((y - FIRST) / STOREY) % 2 === 0 && y > HIGH;
        const path: Point[] = tip
          ? [
              [p, -BACK],
              [p, 1],
              [q + 1.7, 0.03],
              [q, 0.02],
              [q, -BACK],
            ]
          : [
              [p, -BACK],
              [p, 0.1],
              [q, -0.05],
              [q, -BACK],
            ];
        for (const g of [path, flip(path)]) slabs.slab(g, y - 0.3, y, true);
        const front: Point[] = [
          [p, tip ? 0.7 : 0],
          [q, -0.08],
        ];
        for (const g of [front, flip(front)]) rails.band(g, y, y + 1);
        const i = inner(y) + 0.2;
        if (y < BEAMS[2] + 1 || i < 2) continue;
        slabs.slab(boxy(-i, i, BACK - 0.6, -BACK), y - 0.3, y, true);
        rails.band(
          [
            [-i, -0.66],
            [i, -0.66],
          ],
          y,
          y + 1,
        );
      }
      // Walls between the flats.
      for (const [x, y1] of [
        [-6.2, 94],
        [0, 112],
        [6.2, 94],
      ])
        slat(slabs, [x - 0.12, x + 0.12], [BEAMS[2], y1], [-BACK, -0.75]);
      // The A: legs, head with two openings, cross beams and braces.
      const ys = [...new Set([...OUTER, ...INNER].map(([y]) => y))].sort(
        (p, q) => p - q,
      );
      for (const e of [1, -1]) {
        const line = (y: number): Point => [
          (e * (outer(y) + inner(y))) / 2,
          (outer(y) - inner(y)) / 2,
        ];
        rib(
          f,
          ys.filter((y) => y <= 113.5),
          line,
          -0.8,
          1,
        );
        rib(
          f,
          ys.filter((y) => y >= 113.5),
          line,
          -3.2,
          1,
        );
      }
      BEAMS.forEach((y, k) => {
        const h = k === 2 ? 1.15 : 0.75;
        const i = inner(y) + 0.1;
        slat(f, [-i, i], [y - h, y + h], [-0.5, 0.86]);
      });
      slat(f, [-2.6, 2.6], [119, 121.8], [-3.2, 0.96]);
      slat(f, [-2.9, 2.9], [113.6, 119.2], [-3.3, -3]);
      for (let k = 0; k + 1 < BEAMS.length; k++) {
        const [y0, y1] = [
          BEAMS[k] + (k === 2 ? 1.15 : 0.75),
          BEAMS[k + 1] - (k === 1 ? 1.15 : 0.75),
        ];
        const [p, q] = [inner(y0) - 0.5, inner(y1) - 0.5];
        // Corners of a field are filled, there the braces end.
        for (const e of [1, -1])
          for (const [y, i, up] of [
            [y0, inner(y0), 1],
            [y1, inner(y1), -1],
          ]) {
            const c: Vec[] = [
              [e * (i + 0.05), y, 0.9],
              [e * (i - 1.4), y, 0.9],
              [e * (i + 0.05), y + up * 1.4, 0.9],
            ];
            if (e * up > 0) c.reverse();
            f.quad(c[0], c[1], c[2], c[2]);
          }
        for (const e of [1, -1])
          m.bar(
            [
              [-e * p, y0 + 0.5, 0.5],
              [e * q, y1 - 0.5, 0.5],
            ],
            0.26,
            white,
            6,
          );
        const mid = y0 + ((y1 - y0) * p) / (p + q);
        m.bar(
          [
            [0, mid, 0.1],
            [0, mid, 1],
          ],
          0.95,
          white,
          14,
        );
        m.bar(
          [
            [0, mid, 1],
            [0, mid, 1.06],
          ],
          0.36,
          soffit,
          10,
        );
      }
      f.into(m, white, soffit);
      // Slats in the upper opening of the head, and its dark point.
      for (const y of every(122.2, 126.8, 0.75))
        slat(f, [-1.4, 1.4], [y, y + 0.3], [-0.5, 0.1]);
      f.into(m, grey);
      pane(m, -1.6, 1.6, 121.6, 127.4, -0.6, shade);
      const foot = boxy(-1.52, 1.52, 4.2, -3.2);
      m.tower(
        [
          { y: 133.4, p: foot },
          { y: 140, p: foot.map(([x]): Point => [x * 0.02, -1 + x * 0.01]) },
        ],
        paint("#2c313a"),
        null,
      );
      // Wings of the roof: they rise from the A towards the corners.
      for (const e of [1, -1]) {
        const [x0, x1] = [e * 4, e * (a + 0.4)];
        const [y0, y1] = [120.6, 124.2];
        const r = (x: number, y: number, z: number): Vec => [x, y, z];
        const flat = (y: number, up: boolean) => {
          const c = [
            r(x0, y0 + y, -4.4),
            r(x0, y0 + y, 1.6),
            r(x1, y1 + y, 1.6),
            r(x1, y1 + y, -4.4),
          ];
          if (up !== e > 0) c.reverse();
          f.quad(c[0], c[1], c[2], c[3]);
        };
        flat(1.1, true);
        f.into(m, grey);
        flat(0, false);
        f.into(m, soffit);
        const c = [
          r(x0, y0, 1.6),
          r(x1, y1, 1.6),
          r(x1, y1 + 1.1, 1.6),
          r(x0, y0 + 1.1, 1.6),
        ];
        if (e < 0) c.reverse();
        f.quad(c[0], c[1], c[2], c[3]);
        for (const x of [a - 0.4, a - 4.2])
          slat(
            f,
            [e * x - 0.45, e * x + 0.45],
            [TOP, x > a - 1 ? y1 + 0.2 : y1 - 0.7],
            [-0.8, 0.02],
          );
        f.into(m, grey);
      }
      m.fine = true;
      slabs.into(m, grey, paint("#4c555c"));
      rails.into(m, RAIL);
      m.fine = false;
    });

  // Sides: a leaf of balconies that narrows downwards, slits beside its tip.
  const leaf = (y: number) => {
    const t = (y - 58) / (TOP - 58);
    return t <= 0 ? 0 : 10.5 * Math.sqrt(1 - (1 - t) ** 2.2);
  };
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      for (const y of floors) {
        const o = leaf(y + STOREY / 2);
        if (o > 1.5) {
          wall(m, arc(-o, o, 0.05, 6), y + 0.1, y + STOREY - 0.3, shade);
          slabs.slab(
            [[-o, belly(o)], ...arc(-o, o, 0.7, 6), [o, belly(o)]],
            y - 0.3,
            y + 0.12,
          );
          rails.band(arc(-o + 0.1, o - 0.1, 0.62, 6), y + 0.12, y + 1.05);
        }
        const n = Math.round((y - FIRST) / STOREY);
        if (n < 4 || n > 11) continue;
        for (const e of [1, -1]) {
          const p = Math.max(o, 0.4) + 0.9;
          const q = p + 7 - Math.abs(n - 7);
          const [x0, x1] = e > 0 ? [p, q] : [-q, -p];
          f.band(arc(x0, x1, 0.04, 2), y + 0.4, y + 1.5);
        }
      }
      f.into(m, paint("#1b242c"));
      slabs.into(m, white, soffit);
      m.fine = true;
      rails.into(m, metal("#58728a"));
      m.fine = false;
      // Curved brow on short posts.
      const brow = arc(-b - 1.4, b + 1.4, 0.9, 12);
      f.slab(brow, 124.2, 125.3, true);
      f.slab(arc(-b - 1.4, b + 1.4, -3, 12), 124.2, 125.3);
      for (const x of every(-b + 3, b - 3, (d - 6) / 5))
        slat(
          f,
          [x - 0.3, x + 0.3],
          [TOP, 124.3],
          [belly(x) - 1, belly(x) + 0.1],
        );
      f.into(m, grey, soffit);
    });
  side(m, Math.PI / 2, a + SWELL - 0.2, () => entrance(m, 9, 6, white));
  return finish(
    m,
    turn,
    name(
      "indigo tower",
      8.8,
      "#7d8896",
      [
        [[0, BEAMS[2], b + 0.9], 0],
        [[0, BEAMS[2], -b - 0.9], Math.PI],
      ],
      { reach: 600 },
    ),
  );
}
