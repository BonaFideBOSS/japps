// Towers around the northern lake of Jumeirah Lakes Towers whose shape no
// extruded outline can give. Heights: CTBUH; bays after photographs.
import {
  every,
  facade,
  lamp,
  Model,
  metal,
  paint,
  rect,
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

const NORTH_WEST = 310;

/** Half the width of Tiffany Tower between its bowed sides, by height. */
const TIFFANY: Point[] = [
  [DEEP, 12.4],
  [13, 12.7],
  [30, 13.7],
  [52, 14.6],
  [70, 14.7],
  [90, 14.3],
  [112, 13],
  [132, 11],
  [150, 9.4],
  [166, 7],
];

/** Tiffany Tower, 182 m: bowed blue sides under white ribs, balcony ends. */
export function tiffanyTower(ring: Point[]) {
  const { turn, d } = facing(ring, NORTH_WEST);
  const m = new Model(900);
  const white = paint("#ecebe6", 0.25);
  const storey = 3.66;
  const foot = 13;
  const roof = 165;
  const half = d / 2;
  const wide = (y: number) => knots(TIFFANY, y);
  const rows = [13, 24, 36, 48, 60, 72, 84, 96, 108, 120, 132, 142, 152, roof];
  const blue = facade("#9fb8cb", "#2c63a2", {
    pane: 1.5,
    storey: storey / 2,
    band: 0.03,
    pier: 0.03,
    depth: 0.03,
  });
  const loggia = facade("#e4e4df", "#42596a", {
    pane: 2.4,
    storey,
    band: 0.36,
    pier: 0.08,
    depth: 1.2,
  });
  const small = facade("#e2e2dd", "#3b5061", {
    pane: 2.4,
    storey,
    band: 0.36,
    pier: 0.18,
    depth: 0.6,
  });
  const lobby = facade("#1f2629", "#2f4650", {
    pane: 1.8,
    storey: 4.2,
    band: 0.04,
    pier: 0.05,
    depth: 0.1,
  });
  const floors = every(storey * 4, roof - 2, storey);
  // Dark glass foot under the lowest floor.
  m.solid(rect(21, d - 5), DEEP, foot, lobby, ROOF);
  m.plate({ y: foot, p: rect(wide(foot) * 2, d) }, paint("#7d8488"));
  m.plate({ y: roof, p: rect(wide(roof) * 2, d - 2) }, ROOF);
  const frame = new Faces();
  const slabs = new Faces();
  const rails = new Faces();
  for (const s of [1, -1]) {
    // Bowed sides: glass between five ribs that bend outwards over the roof.
    side(m, (s * Math.PI) / 2, 0, () => {
      m.sheet(
        1,
        rows.length - 1,
        (u, v): Vec => {
          const y = rows[Math.round(v * (rows.length - 1))];
          return [(u - 0.5) * d, y, wide(y)];
        },
        blue,
      );
      const up = [...rows.slice(0, -1), roof, 169, 172.5];
      const out = (y: number) =>
        y > roof ? wide(roof) + (y - roof) * 0.42 : wide(y);
      for (const x of [-0.5, -0.25, 0, 0.25, 0.5].map((t) => t * (d - 0.8)))
        for (let i = 0; i + 1 < up.length; i++) {
          const [a, b] = [up[i], up[i + 1]];
          const [p, q] = [out(a), out(b)];
          const deep = a >= roof - 1 ? 1.1 : 0.55;
          frame.quad(
            [x - 0.4, a, p + deep],
            [x + 0.4, a, p + deep],
            [x + 0.4, b, q + deep],
            [x - 0.4, b, q + deep],
          );
          for (const e of [1, -1]) {
            const k = x + e * 0.4;
            const [n, f] = e > 0 ? [p + deep, p] : [p, p + deep];
            const [n1, f1] = e > 0 ? [q + deep, q] : [q, q + deep];
            frame.quad([k, a, n], [k, a, f], [k, b, f1], [k, b, n1]);
          }
        }
      // Beam and brackets at the lower end of the glass.
      slat(
        frame,
        [-half - 0.6, half + 0.6],
        [foot - 1.2, foot],
        [wide(foot) - 1, wide(foot) + 0.7],
      );
      for (const x of [-0.5, -0.25, 0, 0.25, 0.5].map((t) => t * (d - 0.8)))
        slat(
          frame,
          [x - 0.7, x + 0.7],
          [foot - 2, foot + 0.6],
          [wide(foot), wide(foot) + 1.5],
        );
      m.fine = true;
      for (const y of every(roof + 0.6, 172, 1.4))
        slat(
          rails,
          [-half + 0.4, half - 0.4],
          [y, y + 0.45],
          [out(y) + 0.2, out(y) + 0.6],
        );
      rails.into(m, white);
      m.fine = false;
      frame.into(m, white, white);
    });
    // Ends: two white piers that meet in an arch, a balcony on either side.
    side(m, s > 0 ? 0 : Math.PI, half, () => {
      shaped(m, rows, (y) => [-wide(y), -wide(y) + 1.6], 0, blue);
      shaped(m, rows, (y) => [wide(y) - 1.6, wide(y)], 0, blue);
      shaped(m, rows, (y) => [1.6 - wide(y), wide(y) - 1.6], -1.5, loggia);
      pane(m, -1.3, 1.3, foot, 172, -0.6, small);
      for (const e of [1, -1]) {
        const [a, b] = e > 0 ? [1.2, 4.6] : [-4.6, -1.2];
        slat(frame, [a, b], [foot, 173], [-1.6, 0.35]);
        // The piers fork into struts that carry the corners.
        const w = wide(foot) + 2.2;
        plank(
          frame,
          e > 0
            ? [
                [1.2, foot + 3.4],
                [w, 8],
                [w, 9.6],
                [4.6, foot + 4.6],
              ]
            : [
                [-w, 8],
                [-1.2, foot + 3.4],
                [-4.6, foot + 4.6],
                [-w, 9.6],
              ],
          -1.4,
          0.7,
        );
        const k = e * 9.4;
        slat(frame, [k - 0.7, k + 0.7], [DEEP, 11.4], [-3, -1.4]);
        const path = (y: number): Point[] => {
          const p = boxy(4.6, Math.max(wide(y) - 1.6, 4.8), 1.5, -1.5);
          return e > 0 ? p : flip(p);
        };
        stack(slabs, path, floors, 0.3, 0.62);
        guards(rails, path, floors, 0.62, 1.05);
      }
      m.fine = true;
      slabs.into(m, white, paint("#8d9296"));
      rails.into(m, RAIL);
      m.fine = false;
      // The arch over the piers and the glass inside it.
      const arc = (r: number, h: number): Point[] =>
        Array.from({ length: 13 }, (_, i) => {
          const t = (i / 12) * Math.PI;
          return [Math.cos(t) * r, 172 + Math.sin(t) * h];
        });
      const [o, n] = [arc(4.9, 9.9), arc(4, 8.9)];
      const inside = new Faces();
      for (let i = 0; i < 12; i++) {
        const [[ax, ay], [bx, by]] = [o[i], o[i + 1]];
        const [[cx, cy], [ex, ey]] = [n[i], n[i + 1]];
        frame.quad(
          [cx, cy, 0.35],
          [ax, ay, 0.35],
          [bx, by, 0.35],
          [ex, ey, 0.35],
        );
        frame.quad([ax, ay, 0.35], [ax, ay, -6], [bx, by, -6], [bx, by, 0.35]);
        inside.quad(
          [cx, cy, -0.4],
          [ex, ey, -0.4],
          [0, 168, -0.4],
          [0, 168, -0.4],
        );
      }
      inside.into(m, blue);
      pane(m, -5, 5, 160, 172.4, -6, blue);
      frame.into(m, white, white);
    });
  }
  m.box([0, roof, 0], [8, 6.5, d - 14], paint("#c9ccce", 0.1));
  return finish(m, turn);
}

/** Swiss Tower, 161 m: teal glass cut open three times for sky gardens. */
export function swissTower(ring: Point[]) {
  // The gardens open to the east and west; "front" is the eastern one.
  const { turn, w, d } = facing(ring, 73);
  const m = new Model(700);
  const teal = facade("#5b7c82", "#1f5560", {
    pane: 1.45,
    storey: 1.98,
    band: 0.05,
    pier: 0.03,
    depth: 0.03,
  });
  const inner = facade("#2b3b3f", "#1a3a42", {
    pane: 2.6,
    storey: 3.95,
    band: 0.06,
    pier: 0.05,
    depth: 0.1,
  });
  const cream = paint("#e6e2d8", 0.35);
  const leafy = paint("#4d6136");
  const bronze = facade("#8d8064", "#39433f", {
    pane: 1.2,
    storey: 1.6,
    band: 0.4,
    pier: 0.16,
    depth: 0.1,
  });
  const storey = 3.95;
  const belt = 77;
  const top = 160.8;
  const [a, b] = [w / 2, d / 2];
  const back = 3.4;
  const body = rect(w, d);
  const gardens = [17.5, 41.2, 65].map((y): Point => [y, y + storey * 3 - 0.6]);
  // Solid storeys between the gardens, and what stands behind the openings.
  let y0 = DEEP;
  for (const [g0, g1] of gardens) {
    m.solid(body, y0, g0, teal, cream);
    y0 = g1;
  }
  m.solid(body, y0, belt, teal, ROOF);
  m.solid(rect(w + 0.1, d + 0.1), belt, belt + 3.6, bronze, ROOF);
  // Upper third: narrower towards the gardens, flush on the other two sides.
  m.solid(rect(w, d - back * 2), belt + 3.6, top - 2, teal, ROOF);
  const rim = new Faces();
  for (const s of [0, Math.PI])
    side(m, s, b - back, () => slat(rim, [-a, a], [top - 2.4, top], [-0.8, 0]));
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () =>
      slat(rim, [-b + back, b - back], [top - 2.4, top], [-0.8, 0]),
    );
  rim.into(m, teal);
  for (const [g0, g1] of gardens) {
    // Closed walls beside the garden, open for five metres at its right end.
    const deep = 7;
    m.solid(
      [
        [-a + 5, -b + deep],
        [a - 0.4, -b + deep],
        [a - 0.4, -b],
        [a, -b],
        [a, b - 5],
        [a - 5, b - deep],
        [-a + 0.4, b - deep],
        [-a + 0.4, b],
        [-a, b],
        [-a, -b + 5],
      ],
      g0,
      g1,
      inner,
      cream,
    );
    const under = new Faces();
    for (const s of [0, Math.PI])
      side(m, s, b, () => {
        // Bright ceiling and floor edge that frame the opening.
        under.slab(boxy(-a, a, deep, -deep), g1 - 0.7, g1, false);
        const f = new Faces();
        slat(f, [-a, a], [g1 - 0.55, g1 + 0.25], [-0.2, 0.08]);
        slat(f, [a - 0.1, a + 0.1], [g1 - 0.55, g1 + 0.25], [-5, 0]);
        f.into(m, cream);
        for (const x of [-a + 11, -a + 22, a - 1])
          m.bar(
            [
              [x, g0, -1.1],
              [x, g1, -1.1],
            ],
            0.62,
            cream,
            10,
          );
        m.fine = true;
        guards(
          f,
          [
            [-a, 0],
            [a, 0],
            [a, -5],
          ],
          [g0],
          0,
          1.1,
        );
        f.into(m, RAIL);
        for (const x of [-10, -4, 3, 9])
          m.box([x, g0, -2.4], [2.6, 1.5, 1.1], leafy);
        m.fine = false;
      });
    under.into(m, cream, cream);
    for (const s of [1, -1])
      side(m, (s * Math.PI) / 2, a, () =>
        pane(m, 5 - b, b, g0, g1, 0.03, teal),
      );
  }
  side(m, 0, b, () => entrance(m, 13, 7, paint("#3c484b")));
  m.fine = true;
  const lines = new Faces();
  for (const y of every(storey, top - 4, storey)) {
    if (gardens.some(([p, q]) => y > p - 0.5 && y < q + 0.3)) continue;
    const z = y > belt + 3 ? b - back : b;
    for (const s of [1, -1])
      lines.band(
        s > 0
          ? [
              [-a, z + 0.06],
              [a, z + 0.06],
            ]
          : [
              [a, -z - 0.06],
              [-a, -z - 0.06],
            ],
        y - 0.08,
        y + 0.08,
      );
    for (const s of [1, -1])
      lines.band(
        s > 0
          ? [
              [a + 0.06, z],
              [a + 0.06, -z],
            ]
          : [
              [-a - 0.06, -z],
              [-a - 0.06, z],
            ],
        y - 0.08,
        y + 0.08,
      );
  }
  lines.into(m, metal("#8fa5a8"));
  m.fine = false;
  m.box([2, top - 2, 0], [14, 2, 9], paint("#71868a"));
  return finish(
    m,
    turn,
    name("SWISS TOWER", 11, "#eef1f0", [
      [[a - 8, top - 6, b - back + 0.2], 0],
      [[8 - a, top - 6, back - b - 0.2], Math.PI],
    ]),
  );
}

/** Outer edge of the white fins of Goldcrest Views 1, by height. */
const HORNS: Point[] = [
  [DEEP, 14.4],
  [0, 13.9],
  [20, 12.8],
  [43, 11.5],
  [72, 11],
  [100, 11.7],
  [125, 13],
  [150, 15.2],
  [161, 16.6],
];

/** Goldcrest Views 1, 159 m: two white fins that part again at the top. */
export function goldcrestViews1(ring: Point[]) {
  const { turn, w, d } = facing(ring, 130);
  const m = new Model(700);
  const white = paint("#e9e7e1", 0.3);
  const night = paint("#39444d");
  const storey = 3.68;
  const roof = 150;
  const low = storey * 2;
  const deck = low + storey * 28;
  const [a, b] = [w / 2, d / 2];
  const glass = facade("#22303a", "#3b7391", {
    pane: 1.5,
    storey,
    band: 0.1,
    pier: 0.04,
    depth: 0.05,
  });
  const shade = facade("#3f4c56", "#20303b", {
    pane: 3,
    storey,
    band: 0.3,
    pier: 0.06,
    depth: 1.3,
  });
  const void_ = paint("#20272b");
  const core = rect(w - 3.4, d - 3.4);
  m.solid(core, DEEP, roof, shade, ROOF);
  const floors = every(low, roof - 2, storey).filter(
    (y) => Math.abs(y - deck) > 1,
  );
  const above = [
    [DEEP, deck],
    [deck + storey * 1.15, roof],
  ];
  const fins = new Faces();
  const slabs = new Faces();
  const rails = new Faces();
  const flush = () => {
    fins.into(m, white, white);
    m.fine = true;
    slabs.into(m, night, paint("#1d2327"));
    rails.into(m, metal("#5f7f8e"));
    m.fine = false;
  };
  const up = [DEEP, 0, 10, 20, 32, 43, 57, 72, 86, 100, 112, 125, 138, 150];
  for (const s of [0, Math.PI])
    side(m, s, b, () => {
      for (const e of [1, -1]) {
        const mid = (y: number): Point => {
          const r = knots(
            [
              [DEEP, 1.7],
              [20, 1.55],
              [72, 1.25],
              [125, 1.1],
              [150, 1],
              [161, 0.12],
            ],
            y,
          );
          return [e * (knots(HORNS, y) - r), r];
        };
        rib(fins, [...up, 155, 161], mid, -1, 1.1);
        // Blue glass from the fin to the corner, open at the sky deck.
        for (const [y0, y1] of above)
          shaped(
            m,
            [y0, ...up.filter((y) => y > y0 + 1 && y < y1 - 1), y1],
            (y) => {
              const x = Math.min(knots(HORNS, y) - 1, a - 0.6);
              return e > 0 ? [x, a] : [-a, -x];
            },
            0,
            glass,
          );
        m.bar(
          [
            [e * (a - 1.3), deck, -1.2],
            [e * (a - 1.3), deck + storey * 1.15, -1.2],
          ],
          0.5,
          white,
          8,
        );
      }
      const inner = (y: number): Point[] => {
        const x = Math.max(knots(HORNS, y) - 2.2, 7.6);
        return boxy(-x, x, 1.6, -1.7);
      };
      stack(slabs, inner, floors, 0.28, 0.12);
      guards(rails, inner, floors, 0.12, 1.02);
      // The mast hangs on the front of the top eight floors.
      m.bar(
        [
          [0, 119, 1],
          [0, 123, 1.1],
          [0, 133, 1.1],
        ],
        0.12,
        white,
        8,
        0.55,
      );
      m.bar(
        [
          [0, 133, 1.1],
          [0, 148, 1.1],
          [0, 161, 1.1],
        ],
        0.55,
        white,
        8,
        0.1,
      );
      for (const e of [1, -1])
        m.bar(
          [
            [0, 158, 1.1],
            [e * 2.6, roof, 0],
          ],
          0.08,
          white,
          4,
        );
      flush();
    });
  // Long sides: dark balconies between slanted white dividing walls.
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      const path: Point[] = boxy(-b + 2.6, b - 2.6, 1.5, -1.7);
      for (const [y0, y1] of above) {
        pane(m, -b, -b + 2.6, y0, y1, 0, glass);
        pane(m, b - 2.6, b, y0, y1, 0, glass);
      }
      stack(slabs, path, floors, 0.28, 0.12);
      guards(rails, path, floors, 0.12, 1.02);
      m.fine = true;
      const walls = new Faces();
      for (const y of floors)
        for (const e of [1, -1]) {
          const x = e * (b - 2.5);
          walls.quad(
            [x - 0.12, y, 0.1],
            [x + 0.12, y, 0.1],
            [x + 0.12, y + 2.7, 0.1],
            [x - 0.12, y + 2.7, 0.1],
          );
          for (const k of [-0.12, 0.12])
            walls.quad(
              [x + k, y, 0.1],
              [x + k, y, -1.6],
              [x + k, y + 2.7, -1.6],
              [x + k, y + 2.7, 0.1],
            );
        }
      walls.into(m, white);
      flush();
    });
  m.plate({ y: roof, p: rect(w, d) }, ROOF);
  m.solid(rect(w, d), roof - 1.1, roof, glass, ROOF);
  m.solid(
    rect(w - 0.6, d - 0.6),
    DEEP,
    low - 0.6,
    facade("#2a3135", "#4d6f7c", {
      pane: 1.8,
      storey: 3.6,
      band: 0.08,
      pier: 0.05,
      depth: 0.1,
    }),
    void_,
  );
  m.box([0, roof, 0], [13, 4.5, 16], paint("#555d62"));
  side(m, 0, b, () => entrance(m, 9, 5.6, white));
  return finish(
    m,
    turn,
    name("Goldcrest Views", 7.5, "#f4f2ea", [[[-8, low - 1.6, b + 1.3], 0]], {
      reach: 400,
    }),
  );
}

/** How far the ends of Goldcrest Views 2 stand from its middle, by height. */
const WAIST: Point[] = [
  [DEEP, 22.6],
  [0, 22.2],
  [22, 21.2],
  [48, 20.5],
  [72, 20.3],
  [96, 20.7],
  [118, 21.5],
  [141, 22.7],
];
/** Outer and inner edges of the white ladder on those ends. */
const LADDER: Point[][] = [
  [
    [DEEP, 10.8],
    [0, 10.3],
    [30, 8.6],
    [60, 6.7],
    [90, 4.7],
    [118, 3.1],
    [141, 2.4],
    [149, 2.3],
  ],
  [
    [DEEP, 6.7],
    [0, 6.5],
    [30, 5.4],
    [60, 4],
    [90, 2.6],
    [118, 1.5],
    [141, 1.1],
    [149, 1.1],
  ],
];

/** Goldcrest Views 2, 146 m: black glass, a white ladder up both ends. */
export function goldcrestViews2(ring: Point[]) {
  const { turn, w, d } = facing(ring, 221);
  const m = new Model(800);
  const white = paint("#ebe9e3", 0.3);
  const under = paint("#80868a");
  const a = w / 2;
  const roof = 141;
  const storey = 3.42;
  const low = storey * 3;
  const floors = every(low, roof - 7, storey);
  const black = facade("#3b3f45", "#141a24", {
    pane: 1.45,
    storey: storey / 2,
    band: 0.05,
    pier: 0.04,
    depth: 0.02,
  });
  const dim = facade("#31383d", "#2f5b61", {
    pane: 2.4,
    storey,
    band: 0.28,
    pier: 0.06,
    depth: 1.2,
  });
  const teal = facade("#4d8c96", "#3f8f9c", {
    pane: 1.3,
    storey: storey / 2,
    band: 0.05,
    pier: 0.04,
    depth: 0.02,
  });
  const steps = [DEEP, 0, 11, 22, 35, 48, 60, 72, 84, 96, 107, 118, 130, roof];
  const out = (y: number) => knots(WAIST, y);
  // The shaft between the curved ends, dark behind the balconies.
  m.solid(rect(w - 2.6, 36), DEEP, roof - 1, dim, ROOF);
  m.solid(rect(w, d - 1), roof - 1.4, roof - 1.2, black, ROOF);
  const mech = low + storey * 17;
  const slabs = new Faces();
  const rails = new Faces();
  const ladder = new Faces();
  for (const s of [0, Math.PI])
    side(m, s, 0, () => {
      const skin = (x0: number, x1: number, cols: number) =>
        m.sheet(
          cols,
          steps.length - 1,
          (u, v): Vec => {
            const y = steps[Math.round(v * (steps.length - 1))];
            const i = Math.min(knots(LADDER[1], y) + 0.6, 6);
            const [p, q] = [x0 || i, x1 || -i];
            return [p + (q - p) * u, y, out(y)];
          },
          black,
        );
      skin(-a, 0, 1);
      skin(0, a, 1);
      // The thin edge of that skin, and its back.
      for (const e of [1, -1]) {
        const edge = new Faces();
        for (let i = 0; i + 1 < steps.length; i++) {
          const [y0, y1] = [steps[i], steps[i + 1]];
          const [p, q] = [out(y0), out(y1)];
          const x = e * a;
          const c = [
            [x, y0, p],
            [x, y0, p - 1.5],
            [x, y1, q - 1.5],
            [x, y1, q],
          ] as [Vec, Vec, Vec, Vec];
          if (e > 0) edge.quad(...c);
          else edge.quad(c[1], c[0], c[3], c[2]);
        }
        edge.into(m, black);
      }
      m.sheet(
        1,
        steps.length - 1,
        (u, v): Vec => {
          const y = steps[Math.round(v * (steps.length - 1))];
          const i = knots(LADDER[1], y) + 0.7;
          return [(u * 2 - 1) * i, y, out(y) - 1.3];
        },
        dim,
      );
      // Rails of the ladder, standing free above the roof.
      const ys = [...steps, 149.5];
      for (const e of [1, -1])
        for (let i = 0; i + 1 < ys.length; i++) {
          const [y0, y1] = [ys[i], ys[i + 1]];
          const [z0, z1] = [
            out(Math.min(y0, roof)) + 0.3,
            out(Math.min(y1, roof)) + 0.3,
          ];
          const [o0, o1, i0, i1] = [
            knots(LADDER[0], y0),
            knots(LADDER[0], y1),
            knots(LADDER[1], y0),
            knots(LADDER[1], y1),
          ];
          const quad = (p: Vec, q: Vec, r: Vec, t: Vec) =>
            e > 0 ? ladder.quad(p, q, r, t) : ladder.quad(q, p, t, r);
          quad(
            [e * i0, y0, z0],
            [e * o0, y0, z0],
            [e * o1, y1, z1],
            [e * i1, y1, z1],
          );
          quad(
            [e * o0, y0, z0],
            [e * o0, y0, z0 - 1.6],
            [e * o1, y1, z1 - 1.6],
            [e * o1, y1, z1],
          );
          quad(
            [e * i0, y0, z0 - 1.6],
            [e * i0, y0, z0],
            [e * i1, y1, z1],
            [e * i1, y1, z1 - 1.6],
          );
        }
      for (const y of floors) {
        const [i, o] = [knots(LADDER[1], y), knots(LADDER[0], y)];
        const z = out(y);
        if (Math.abs(y - mech) < 1) continue;
        slabs.slab(boxy(-i, i, 1.5, z - 1.3), y - 0.3, y + 0.75);
        rails.band(
          [
            [-i, z + 0.12],
            [i, z + 0.12],
          ],
          y + 0.75,
          y + 1.15,
        );
        // From the middle up, short balconies stand out beside the rails.
        if (y < 78) {
          if (y > 40 || y < low + 1) continue;
          for (const e of [1, -1])
            slat(
              slabs,
              [e * (i + o) * 0.52 - 0.4, e * (i + o) * 0.52 + 0.4],
              [y + 1.1, y + 2.4],
              [z + 0.2, z + 0.36],
            );
          continue;
        }
        for (const e of [1, -1]) {
          const p = boxy(o, o + 2.2, 1.4, z);
          slabs.slab(e > 0 ? p : flip(p), y - 0.3, y + 0.95);
        }
      }
      plank(
        ladder,
        [
          [-10.4, 5.4],
          [10.4, 5.4],
          [9.9, low - 0.4],
          [-9.9, low - 0.4],
        ],
        out(4) - 1,
        out(4) + 0.25,
      );
      for (const x of [-2.4, 2.4])
        slat(
          ladder,
          [x - 0.7, x + 0.7],
          [DEEP, 5.6],
          [out(0) - 1, out(0) + 0.2],
        );
      m.fine = true;
      slabs.into(m, white, under);
      rails.into(m, RAIL);
      m.fine = false;
      pane(m, -6.4, 6.4, 0, 5.4, out(0) - 0.6, lamp("#8d8271", 0.35));
      ladder.into(m, white, white);
    });
  // Long sides: black panels, a teal strip, balconies beside and below it.
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      for (const e of [1, -1]) {
        const [p, q] = e > 0 ? [5.6, 16.6] : [-16.6, -5.6];
        pane(m, p, q, DEEP, roof, 0, black);
        const corner = boxy(17.4, 19.7, 1.3, -1.3);
        const beside = boxy(3.4, 5.6, 1.1, -1.1);
        stack(slabs, e > 0 ? corner : flip(corner), floors, 0.3, 0.95);
        stack(
          slabs,
          e > 0 ? beside : flip(beside),
          floors.filter((y) => y > mech + 2 && y < roof - 14),
          0.3,
          0.95,
        );
      }
      pane(m, -3.4, 3.4, mech + 4.2, roof - 9, -0.1, teal);
      pane(m, -5.6, 5.6, mech, mech + 3.9, -0.1, paint("#1b1e22"));
      pane(m, -19.8, 19.8, roof - 8, roof, 0.05, black);
      stack(
        slabs,
        boxy(-5.6, 5.6, 1.1, -1.1),
        floors.filter((y) => y < mech - 1),
        0.3,
        0.7,
      );
      m.fine = true;
      slabs.into(m, white, under);
      m.fine = false;
    });
  m.box([0, roof - 1, 0], [w * 0.5, 4, 14], paint("#40484f"));
  return finish(
    m,
    turn,
    name(
      "Goldcrest Views 2",
      20,
      "#c9d6ee",
      [1, -1].map((s): [Vec, number] => [
        [s * (a + 0.2), roof - 4.4, 0],
        (s * Math.PI) / 2,
      ]),
    ),
    name("Goldcrest Views-2", 6, "#2c3f63", [[[0, 7.6, 22.7], 0]], {
      reach: 350,
    }),
  );
}
