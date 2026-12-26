// Pearl Marina above its white garden walls: silver slabs round the corners, golden
// panels with portholes and loggias between them, round golden balconies towards the
// street, and the low white car park beside it. After photographs from the street,
// December 2026; the side away from the street follows the front.
import { facade, louvres, metal, paint, tile } from "./coat";
import type { Point } from "./kit";
import { bow, glassRail, porthole, skirt } from "./seba-balcony";
import { BOWLS, MEATS, pile } from "./seba-food";
import { paving } from "./seba-plan";
import { type Front, hung, onWall, type Rect } from "./seba-walls";
import type { Street } from "./street-kit";
import { faces, near } from "./street-shapes";
import { letters, shape } from "./street-signs";

type To = (p: Point) => Point;

const SILVER = hung("#c3c5c8", 1.05, 1.17, 0.03);
const GOLD = hung("#c0a478", 1.15, 1.17, 0.03);
const GOLDEN = paint("#c0a478", 0.05);
const PALE = paint("#d2d1cb", 0.04);
const HOOK = paint("#4b4538", 0.02);
const LETTER = "#74777d";
const F = 3.5;
const TOP = 31;
/** Underside of the house. */
const LOW = 3.9;

/** Tall strip of dark glass, three panes to a floor. */
const strip = (f: Front, [x0, y0, x1, y1]: Rect, z: number, hex: string) =>
  f.wall(
    [x0, y0, x1, y1],
    facade("#39424a", hex, {
      pane: x1 - x0,
      storey: F / 3,
      band: 0.04,
      pier: 0.02,
      depth: 0.04,
    }),
    [],
    z,
  );

/** Towards the street: corners, two strips of glass, golden balconies. */
function street(f: Front, words: boolean) {
  const { m } = f;
  const w = f.wide;
  const back = -0.55;
  for (const [a, b] of [
    [0, 2.9],
    [w - 2.9, w],
  ]) {
    const mid = a ? w - 1.75 : 1.75;
    const holes = Array.from(
      { length: 7 },
      (_, k): Rect => [mid - 0.4, 5.35 + F * k, mid + 0.4, 6.5 + F * k],
    );
    f.wall([a, LOW, b, TOP + 0.2], SILVER, holes);
    for (const h of holes)
      f.window(h, SILVER, { deep: 0.35, glass: "#3c4a52", bars: [0.5] });
    // The return where the glass lies further back.
    const x = a || b;
    const quad: [number, number, number][] = [
      [x, LOW, 0],
      [x, LOW, back],
      [x, TOP, back],
      [x, TOP, 0],
    ];
    faces(m, a ? quad.reverse() : quad, SILVER);
  }
  for (const [a, b, hex] of [
    [2.9, 5.1, "#35544f"],
    [w - 5.1, w - 2.9, "#4b8fb4"],
  ] as [number, number, string][]) {
    strip(f, [a, 5.4, b, 29.4], back - 0.1, hex);
    f.wall([a, LOW, b, 5.4], GOLD, [], back);
    f.wall([a, 29.4, b, TOP - 0.3], GOLD, [], back);
    for (let k = 0; k < 4; k++)
      for (const y of [17.5, 18.2])
        m.box(
          [(a + b) / 2, y + F * k, back + 0.3],
          [b - a + 0.5, 0.09, 0.8],
          HOOK,
        );
  }
  // Silver piers and the openings behind the balconies.
  const [x0, x1] = [8.2, w - 8.2];
  const open = Array.from(
    { length: 5 },
    (_, k): Rect => [x0, 5.1 + F * k, x1, 7.45 + F * k],
  );
  f.wall([5.1, LOW, w - 5.1, TOP], SILVER, open, back);
  m.at(0, 0, back, 0, () => {
    for (const r of open)
      f.loggia(r, GOLD, {
        deep: 1.5,
        glass: "#46555a",
        side: "#cdb184",
        door: [0.12, 0.62],
      });
    for (let k = 0; k < 5; k++) {
      const line = bow(x0, x1, 1.95, 10, 0.62);
      skirt(f, line, 4 + F * k, 5.1 + F * k, { front: GOLDEN, under: PALE });
      glassRail(f, line, 5.1 + F * k, { high: 0.62, hex: "#9cc3b8" });
    }
    // Three floors behind a flat white box, one opening each.
    const box: Rect = [x0 + 0.9, 20.9, x1 - 0.9, TOP - 0.1];
    const holes = [0, 1, 2].map(
      (j): Rect => [x0 + 2.4, 21.6 + F * j, x1 - 2.4, 24.1 + F * j],
    );
    m.at(0, 0, 1.6, 0, () => {
      f.wall(box, SILVER, holes);
      for (const h of holes) {
        f.loggia(h, GOLD, { deep: 1.5, glass: "#46555a", side: "#cdb184" });
        f.box([h[0], h[1], h[2], h[1] + 1.05], [-0.3, -0.08], GOLDEN);
      }
    });
    for (const [x, s] of [
      [box[0], 1],
      [box[2], -1],
    ]) {
      const quad: [number, number, number][] = [
        [x, box[1], 0],
        [x, box[1], 1.6],
        [x, box[3], 1.6],
        [x, box[3], 0],
      ];
      faces(m, s > 0 ? quad : quad.reverse(), SILVER);
    }
    faces(
      m,
      [
        [box[0], box[1], 0],
        [box[2], box[1], 0],
        [box[2], box[1], 1.6],
        [box[0], box[1], 1.6],
      ],
      PALE,
    );
    if (!words) return;
    // On the lowest balcony, half of it for each script.
    for (const [text, x, high] of [
      ["Pearl Marina", x0 + 2.1, 0.5],
      ["بيرل مارينا", x1 - 2.1, 0.42],
    ] as const) {
      const at = (v: number) =>
        1.95 * Math.sin(((v - x0) / (x1 - x0)) * Math.PI) ** 0.62;
      letters(
        m,
        text,
        [x, 4.55, at(x) + 0.02],
        -Math.atan2(at(x + 0.8) - at(x - 0.8), 1.6),
        {
          high,
          font: "roman",
          color: LETTER,
          metal: true,
          deep: 0.06,
          wide: 3,
        },
      );
    }
  });
}

/** The long sides; `flip` runs them the other way round. */
function side(f: Front, flip: boolean, words: boolean) {
  const { m } = f;
  const w = f.wide;
  const X = (a: number, b: number): Point => (flip ? [w - b, w - a] : [a, b]);
  const at = (x: number) => (flip ? w - x : x);
  const rect = (a: number, y0: number, b: number, y1: number): Rect => {
    const [p, q] = X(a, b);
    return [p, y0, q, y1];
  };
  // Silver slab, dark strip, golden panels, and the same again at the far end.
  for (const [a, b, s] of [
    [0, 6.3, 4.8],
    [w - 6.3, w, w - 5.35],
  ]) {
    const slot = rect(s, LOW, s + 0.55, TOP + 0.1);
    f.wall(rect(a, LOW, b, TOP + 0.2), SILVER, [slot]);
    strip(f, slot, -0.06, "#264a5c");
  }
  const loggias: Rect[] = [];
  const parts: [number, number, number, number, number][] = [
    [6.3, 14.8, 7.65, 8.75, 0],
    [15.7, 28.2, 18.3, 19.9, 0.5],
    [28.9, w - 6.3, 33.6, 0, 0.5],
  ];
  for (const [a, b, eye, from, less] of parts) {
    const holes = Array.from({ length: from ? 6 : 0 }, (_, k) =>
      rect(from, 8 + F * k, Math.min(b, 27.4), 10.35 + F * k),
    );
    loggias.push(...holes);
    f.wall(rect(a, LOW, b, TOP - less), GOLD, holes);
    for (let k = 0; k < 6; k++)
      porthole(f, at(eye), 9.3 + F * k, 0.69, { frame: "#2c3a44" });
  }
  for (const r of loggias) {
    f.loggia(r, GOLD, {
      deep: 1.5,
      glass: "#2f6157",
      frame: "#e6e8e6",
      side: "#bfa273",
      bars: [0.12, 0.24, 0.36, 0.5, 0.62, 0.74],
      rows: [0.62],
    });
    f.rail([r[0], r[2]], r[1], { high: 0.7, z: 0.02, hex: "#a9c9c1" });
  }
  for (const [a, b] of [
    [14.8, 15.7],
    [28.2, 28.9],
  ])
    strip(f, rect(a, LOW, b, TOP - 0.7), -0.5, "#1f5648");
  const c = at(2.6);
  shape(m, "disc", [c, 29.6, 0.02], 0, { size: 1.45, color: "#22252c" });
  if (!words) return;
  const ink = { color: LETTER, metal: true, deep: 0.08 } as const;
  // White script of the restaurant over the lowest balcony.
  const script = { color: "#e9ebe8", font: "script", light: "front" } as const;
  letters(m, "The Market", [14, 8.85, 0.06], 0, {
    ...script,
    high: 0.62,
    wide: 3.1,
  });
  letters(m, "Restaurant", [14.4, 8.15, 0.06], 0, {
    ...script,
    high: 0.4,
    wide: 1.7,
  });
  letters(m, "بيرل مارينا", [c, 28.25, 0.02], 0, {
    ...ink,
    high: 0.55,
    wide: 3.9,
  });
  letters(m, "Pearl Marina", [c, 27.15, 0.02], 0, {
    ...ink,
    high: 0.72,
    font: "roman",
    wide: 4.2,
  });
  letters(m, "HOTEL APARTMENTS", [c, 26.35, 0.02], 0, {
    ...ink,
    high: 0.2,
    font: "roman",
    wide: 3.2,
  });
  const bar = metal(LETTER, 0.06);
  for (const y of [27.72, 26.68]) m.box([c, y, 0.06], [4.4, 0.05, 0.06], bar);
}

/** Low white car park towards the lane, open in long slots. */
function carPark(m: Street, to: To) {
  const white = paint("#cbc7ba", 0.05);
  const a: Point = [-1050.2, 931.2];
  const b: Point = [-1024.1, 938.2];
  const c: Point = [-1018.1, 917.9];
  const base = paving(-1037, 935);
  const slots: Rect[] = [
    [2.1, 3.35, 6.8, 4.25],
    [7.6, 3, 11.3, 4.2],
    [11.9, 2.9, 15.6, 4.3],
    [16.4, 2.9, 20.4, 4.3],
    [21.2, 2.9, 25.2, 4.3],
  ];
  onWall(
    m,
    to(a),
    to(b),
    (f) => {
      f.wall([0, -0.5, f.wide, 6], white, slots);
      for (const [i, r] of slots.entries()) {
        f.reveal(r, 0.35, white);
        const dark = paint(i === 1 ? "#4a322b" : "#8f8c83", 0.03);
        f.wall(r, dark, [], -2.4);
        const half = (r[0] + r[2]) / 2 + 0.3;
        if (i < 2)
          f.wall(
            [half, r[1], r[2], r[3]],
            louvres("#8b8d8c", 0.16, 0.5),
            [],
            -0.3,
          );
      }
      near(m, () => {
        for (let x = 0.8; x < f.wide; x += 4.6)
          m.box([x, 5, 0.1], [0.14, 0.18, 0.2], paint("#3a3b3a"));
      });
      f.box([0, 6, f.wide, 6.12], [-0.45, 0.06], white);
    },
    base,
  );
  onWall(
    m,
    to(b),
    to(c),
    (f) => {
      f.wall([0, -0.5, f.wide, 6.8], white);
      board(f, 2.6);
    },
    base,
  );
  onWall(
    m,
    to(b),
    to(a),
    (f) => f.wall([0, 4, f.wide, 6], white, [], 0.45),
    base,
  );
  // The ramp's upper wall behind the front one, a storey higher at the corner.
  onWall(
    m,
    to([-1031.4, 936.2]),
    to(b),
    (f) => {
      f.wall([0, 6, f.wide, 6.8], white, [], 0.01);
      board(f, 4.6);
    },
    base,
  );
  m.plate(
    { y: base + 4.9, p: [a, b, c, [-1044.1, 910.9] as Point].map(to) },
    paint("#8d8a82"),
  );
}

/** Dark posters of the restaurants upstairs: name, an arrow or bowls of food. */
function board(f: Front, x: number) {
  const { m } = f;
  for (const [i, u] of [x - 1.05, x + 1.05].entries()) {
    f.box([u - 0.95, 3.75, u + 0.95, 5.65], [0, 0.06], tile("#241d1a", 0.05));
    letters(m, i ? "SUSHI AND RAMEN" : "The Market", [u, 5.32, 0.062], 0, {
      high: i ? 0.13 : 0.26,
      font: i ? "bold" : "script",
      color: i ? "#efe8dc" : "#c3a04e",
      wide: 1.5,
    });
    if (!i)
      near(m, () => {
        m.box([u, 4.96, 0.062], [1.1, 0.035, 0.005], tile("#c3a04e", 0.1));
        shape(m, "arrow", [u + 0.62, 4.98, 0.064], 0, {
          size: 0.24,
          color: "#c3a04e",
          roll: -Math.PI / 2,
        });
      });
    pile(f, [u - 0.86, 3.84, u + 0.86, i ? 5.1 : 4.8], i ? BOWLS : MEATS, {
      seed: 71 + i,
      z: 0.063,
    });
  }
}

export function pearl(m: Street, to: To) {
  // Corners south-west, south-east, north-east, north-west.
  const [a, b, c, d]: Point[] = [
    [-1071.9, 923.6],
    [-1049.2, 930.7],
    [-1037.2, 890.5],
    [-1059.9, 883.4],
  ];
  const base = paving(-1060, 920);
  onWall(m, to(a), to(b), (f) => street(f, true), base);
  onWall(m, to(b), to(c), (f) => side(f, false, true), base);
  onWall(m, to(c), to(d), (f) => street(f, false), base);
  onWall(m, to(d), to(a), (f) => side(f, true, false), base);
  const ring = [a, b, c, d].map(to);
  m.plate({ y: base + TOP - 0.9, p: ring }, paint("#a9a69d"));
  const [cx, cz] = to([-1054.5, 907]);
  // Underside, and the car park floor set back behind columns.
  m.at(cx, base, cz, Math.atan2(-7.1, 22.7), () => {
    m.box([0, LOW + 0.02, 0], [23.6, 0.2, 41.6], PALE);
    m.box([0, -0.4, 0], [17.4, 6.6, 35], paint("#c9b48c", 0.04));
    for (const s of [-1, 1]) {
      for (let z = -18; z <= 18; z += 6)
        m.box([s * 10.6, -0.4, z], [0.8, 6.5, 0.8], PALE);
      m.at(s * 8.75, 0, 0, (s * Math.PI) / 2, () => {
        for (let x = -15; x <= 9; x += 6)
          m.box([x + 3, 1.6, 0], [4.4, 2, 0.12], louvres("#a89874", 0.2, 0.5));
      });
    }
    // Boxes on the roof.
    m.box([-3, TOP - 0.9, 6], [9, 2.3, 8], paint("#c9c6bd", 0.04));
    m.box([4.6, TOP - 0.9, -4], [6, 1.9, 14], paint("#bdbab1", 0.04));
    m.box([7.4, TOP - 0.9, -11], [4.6, 3.2, 4], metal("#8f9290", 0.05));
  });
  carPark(m, to);
}
