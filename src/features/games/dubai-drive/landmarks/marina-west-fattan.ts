// Al Fattan Business Centre on King Salman Street: a house of green glass that
// hangs over the corner on slanting columns, a wine-red one below it. And the
// white house across the street at the western end of Bay Central.
import {
  type Finish,
  facade,
  louvres,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  fit,
  group,
  hoop,
  MARINA,
  on,
  place,
  type Side,
  shop,
  sides,
} from "./marina-north-kit";

/** Outline of the glass house, walls from left to right as seen from outside. */
const [A, B, C, D, E, F]: Point[] = [
  [-266.1, -169.1],
  [-313.5, -114.5],
  [-300, -108],
  [-284.3, -113.9],
  [-237.7, -163.2],
  [-250.9, -171.8],
];
const F0 = 4.1;
/** Underside of the hanging part, top of its panels, roof. */
const [LOW, MID, TOP] = [20.5, 29.6, 58.3];

const silver = metal("#c9ced0", 0.25);
const steel = paint("#b9c0c1", 0.12);
const green = facade("#cfd9d6", "#2f7a68", {
  pane: 1.5,
  storey: F0,
  band: 0.05,
  pier: 0.03,
  depth: 0.04,
});
const TONES: [Finish, number][] = [
  [paint("#6d2430", 0.14), 0.34],
  [paint("#5c4a5a", 0.12), 0.52],
  [
    facade("#7fa396", "#2f7a68", {
      pane: 1.25,
      storey: F0,
      band: 0.03,
      pier: 0.02,
      depth: 0.03,
    }),
    1,
  ],
];

/** Upright panels in dark red, violet and green between fins of silver. */
function panels(m: Model, s: Side, y0: number, rows: number, seed: number) {
  let roll = seed * 7919;
  const dice = () => {
    roll = (roll * 48271) % 2147483647;
    return roll / 2147483647;
  };
  const n = Math.max(2, Math.round(s.w / 1.25));
  const w = s.w / n;
  const sheets = TONES.map(() => new Faces());
  const [fins, bands] = [new Faces(), new Faces()];
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * F0;
    for (let i = 0; i < n; i++) {
      const x = -s.w / 2 + i * w;
      const q = dice();
      const k = TONES.findIndex(([, p]) => q < p);
      const wide = dice() < 0.3 && i + 1 < n ? 2 : 1;
      sheets[k].quad(
        [x, y, 0.02],
        [x + w * wide, y, 0.02],
        [x + w * wide, y + F0, 0.02],
        [x, y + F0, 0.02],
      );
      const [a, b] = [y - dice() * 1.4, y + F0 * (0.72 + dice() * 0.5)];
      block(
        fins,
        [x - 0.05, x + 0.05],
        [Math.max(a, y0), Math.min(b, y0 + rows * F0 + 0.3)],
        [0, 0.34],
      );
      i += wide - 1;
    }
    block(bands, [-s.w / 2, s.w / 2], [y - 0.14, y + 0.1], [0, 0.12]);
  }
  on(m, s, () => {
    TONES.forEach(([f], i) => {
      sheets[i].into(m, f);
    });
    bands.into(m, silver);
    m.fine = true;
    fins.into(m, silver);
    m.fine = false;
  });
}

/** Corners of a closed plan cut twice, so that its glass runs in long curves. */
const curved = (ring: Point[]): Point[] => {
  let line = ring;
  for (let t = 0; t < 2; t++)
    line = line.flatMap((p, i): Point[] => {
      const q = line[(i + 1) % line.length];
      return [0.2, 0.8].map(
        (k): Point => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k],
      );
    });
  return line;
};

const lean = (m: Model, a: Vec, b: Vec, r = 0.46) => m.bar([a, b], r, steel, 4);

function glassHouse(m: Model) {
  const ring = [A, B, C, D, E, F];
  const [ab, bc, cd, de, ef, fa] = sides(ring);
  // The western strip stands on the ground, the corner to the street hangs.
  const foot: Point[] = [A, B, C, place(ab, [-ab.w / 2 + 2, -15])];
  m.solid(foot, 0, LOW, green, steel);
  for (const [i, s] of [ab, bc].entries()) {
    on(m, s, () =>
      panel(
        m,
        -s.w / 2,
        s.w / 2,
        0.05,
        F0 + 0.6,
        0.05,
        fit(shop("#5d6a68", "#3f6a60"), s.w),
      ),
    );
    panels(m, s, F0 + 0.7, 6, 3 + i);
  }
  panels(m, sides([C, foot[3]])[0], F0 + 0.7, 3, 7);
  // Dark glass stands back below the hanging house.
  const under = [
    place(cd, [-2, -7.5]),
    place(de, [-de.w / 2 + 6, -11]),
    place(de, [de.w / 2 - 2, -11]),
    place(ab, [-ab.w / 2 + 6, -13]),
  ];
  m.solid(
    under,
    0,
    LOW,
    facade("#39413f", "#24423c", {
      pane: 1.6,
      storey: F0,
      band: 0.06,
      pier: 0.05,
      depth: 0.1,
    }),
    steel,
  );
  m.solid(ring, LOW, LOW + 0.5, steel, steel);
  m.solid(ring, LOW + 0.5, MID, green, steel);
  for (const [i, s] of [cd, de, ef, fa].entries())
    panels(m, s, LOW + 0.55, 2, 11 + i);
  const f = new Faces();
  for (const s of [ab, bc, cd, de, ef, fa])
    on(m, s, () => {
      for (const y of [LOW, MID - 0.5])
        block(f, [-s.w / 2 - 0.2, s.w / 2 + 0.2], [y, y + 0.45], [-0.2, 0.42]);
      f.into(m, silver);
    });
  // Smooth green glass above, drawn round in curves with a white line per floor.
  const round = curved(ring);
  m.solid(round, MID, TOP, green, paint("#9aa09d"));
  const path = [...round, round[0]].map(([x, z]): Vec => [x, 0, z]);
  const ends = [round[round.length - 1], round[1]].map(
    ([x, z]): Vec => [x, 0, z],
  );
  for (let y = MID + F0; y < TOP + 1; y += F0)
    for (const h of [0, 0.62])
      m.run(
        path,
        [
          [0, y + h - 0.09],
          [0.24, y + h - 0.09],
          [0.24, y + h + 0.09],
          [0, y + h + 0.09],
        ],
        paint("#e4e8e5", 0.2),
        ends as [Vec, Vec],
      );
  m.solid(
    round.map(([x, z]): Point => [x + (-276 - x) * 0.3, z + (-141 - z) * 0.3]),
    TOP,
    TOP + 4,
    louvres("#a9b0ae", 3, 0.4),
    paint("#8d9391"),
  );
  // Two pairs of columns in the shape of a V carry the corner.
  for (const u of [-3.6, 2.6]) {
    const [x, z] = place(cd, [u, -1.4]);
    for (const e of [-1, 1]) {
      const [p, q] = place(cd, [u + e * 3.1 + 1.2, -2]);
      lean(m, [x + e * 0.35, 0, z], [p, LOW + 0.2, q], 0.5);
    }
  }
  for (let u = -de.w / 2 + 9; u < de.w / 2 - 3; u += 6.4) {
    const [x, z] = place(de, [u, -2.6]);
    const [p, q] = place(de, [u + 1.3, -2.2]);
    lean(m, [x, 16.6, z], [p, LOW + 0.2, q], 0.36);
  }
}

/** Four floors in dark wine red, square windows of green glass in no order. */
function redHouse(m: Model) {
  const wine = paint("#7a1723", 0.16);
  const de = sides([D, E])[0];
  const [x0, x1] = [-de.w / 2 + 5, de.w / 2 - 5];
  const H = 17;
  const ring = [
    place(de, [x0, 1.2]),
    place(de, [x1, 1.2]),
    place(de, [x1, -9]),
    place(de, [x0 + 2.4, -9]),
  ];
  m.solid(ring, 3.6, H, wine, paint("#8f8a84"));
  // Shops stand back on the ground.
  on(m, de, () => {
    panel(
      m,
      x0 + 0.6,
      x1 - 0.6,
      0.05,
      3.6,
      -0.8,
      fit(shop("#3b2a2a", "#4a5a55"), x1 - x0),
    );
    const [f, g] = [new Faces(), new Faces()];
    const glass = facade("#4a1019", "#3f7d6c", {
      pane: 1.35,
      storey: 3.2,
      band: 0.04,
      pier: 0.05,
      depth: 0.12,
    });
    let roll = 40503;
    const dice = () => {
      roll = (roll * 48271) % 2147483647;
      return roll / 2147483647;
    };
    for (let r = 0; r < 3; r++) {
      const y = 4.5 + r * 4.15;
      let x = x0 + 1 + dice() * 2;
      while (x < x1 - 3) {
        const w = [2.2, 3, 4.4, 5.8][Math.floor(dice() * 4)];
        const e = Math.min(x + w, x1 - 1);
        const h = [2, 2.7, 3.3][Math.floor(dice() * 3)];
        const low = y + (3.3 - h) * dice();
        panel(m, x, e, low, low + h, 1.23, glass);
        // Every opening is cut deep: a dark reveal on the left and on top.
        hoop(
          g,
          [x - 0.16, e + 0.16],
          [low - 0.16, low + h + 0.16],
          [1.2, 1.32],
          0.16,
        );
        x = e + 1.3 + dice() * 2.6;
      }
    }
    g.into(m, paint("#5c111b", 0.1));
    block(f, [x0, x1], [H, H + 0.35], [0.8, 1.2]);
    f.into(m, wine);
    m.fine = true;
    f.rails(
      [
        [x0, 0.9],
        [x1, 0.9],
      ],
      [H + 0.6, H + 0.85, H + 1.1],
      0.05,
    );
    f.into(m, silver);
    m.fine = false;
  });
}

export const FATTAN: Point = [-277, -141];

/** White plaster, one big field of teal glass, an open porch below. */
function whiteHouse(m: Model) {
  const white = paint("#ece8df", 0.22);
  const teal = facade("#9fc0c6", "#1d5f70", {
    pane: 1.15,
    storey: 1.5,
    band: 0.07,
    pier: 0.05,
    depth: 0.05,
  });
  const ring: Point[] = [
    [-263.8, -35.2],
    [-252.2, -26.6],
    [-241, -41.5],
    [-252.6, -50.1],
  ];
  const [front, , , flank] = sides(ring);
  const H = 14;
  m.solid(ring, 4.4, H, white, paint("#cfcabd"));
  // The ground floor stands back behind two columns.
  const inner = [
    place(front, [-front.w / 2 + 0.5, -4.5]),
    place(front, [front.w / 2 - 3.4, -4.5]),
    place(front, [front.w / 2 - 3.4, -18]),
    place(front, [-front.w / 2 + 0.5, -18]),
  ];
  m.solid(inner, 0, 4.4, white, white);
  const wide = front.w;
  on(m, front, () => {
    const h = wide / 2;
    const f = new Faces();
    block(f, [-h, -h + 2], [0, 4.4], [-18, 0]);
    block(f, [h - 3, h], [0, 4.4], [-18, 0]);
    block(f, [-h, h], [H, H + 0.9], [-0.5, 0]);
    f.into(m, white);
    for (const x of [-1.6, 1.8])
      m.bar(
        [
          [x, 0, -0.9],
          [x, 4.4, -0.9],
        ],
        0.24,
        white,
        10,
      );
    panel(m, -h + 1.6, h - 1.9, 5, 12.8, 0.04, teal);
    panel(m, -1.6, 2.2, 7, 8.7, 0.07, white);
    panel(m, -h + 2.2, h - 3.2, 0.05, 3.6, -4.44, shop("#d6d2c8", "#4a6a70"));
    // Two white houses for machines on the roof.
    for (const x of [-3.7, 1.7]) {
      m.box([x, H, -10], [4.3, 5, 7], louvres("#e6e3da", 1.6, 1.2));
      m.box([x, H + 5, -10], [4.4, 0.2, 7.1], paint("#d9d5ca"));
    }
    // The right wing is lower and stands back a little.
    m.box([h + 5.6, 0, -7], [11.2, 11, 12], white);
    panel(m, h + 0.5, h + 10.8, 3.2, 10.2, -0.96, teal);
    for (const [a, b, y] of [
      [h + 4.6, h + 10.8, 7.7],
      [h + 4.6, h + 10.8, 4.6],
    ])
      panel(m, a, b, y, y + 1.6, -0.92, white);
    for (const x of [h + 2.4, h + 3.9])
      m.bar(
        [
          [x, 11, -4],
          [x, 14.6, -4],
          [x, 14.6, -5.6],
        ],
        0.35,
        paint("#dfe0da", 0.1),
        8,
      );
  });
  on(m, flank, () =>
    panel(m, -flank.w / 2 + 3, flank.w / 2 - 3, 5, 12.8, 0.04, teal),
  );
}
export const WHITE_HOUSE: Point = [-252.4, -38.4];

/** One storey of cream stone with cut corners and fields of louvres, a ramp. */
function lowHouse(m: Model) {
  const cream = paint("#dccfb2", 0.2);
  const [w, l, cut, high] = [7, 12.4, 1.9, 4];
  const ring: Point[] = [
    [w / 2, l / 2 - cut],
    [w / 2 - cut, l / 2],
    [cut - w / 2, l / 2],
    [-w / 2, l / 2 - cut],
    [-w / 2, cut - l / 2],
    [cut - w / 2, -l / 2],
    [w / 2 - cut, -l / 2],
    [w / 2, cut - l / 2],
  ].reverse() as Point[];
  const out = ring.map(([x, z]): Point => [x * 1.05, z * 1.03]);
  m.at(LOW_HOUSE[0], 0, LOW_HOUSE[1], -0.26, () => {
    m.solid(ring, 0, high, cream, paint("#cbbd9f"));
    m.solid(out, high - 0.5, high + 0.7, cream, paint("#c9bb9d"));
    m.plate({ y: high + 0.72, p: ring }, paint("#a99c85"));
    for (const s of sides(ring))
      if (s.w > 2)
        on(m, s, () =>
          panel(
            m,
            0.35 - s.w / 2,
            s.w / 2 - 0.35,
            0.5,
            3.1,
            0.03,
            louvres("#a79a80", 2, 0.2),
          ),
        );
    // The way down beside it runs between walls.
    for (const x of [5, 9.4]) m.box([x, 0, -4], [0.35, 1.25, 19], cream);
    m.box([7.2, 0, -13.4], [4.7, 1.25, 0.35], cream);
  });
}
const LOW_HOUSE: Point = [-297.4, 56.6];

const at = ([x, z]: Point): Point => [MARINA[0] + x, MARINA[1] + z];
/** Name, place in the world and model of each house. */
export const marinaCorner = [
  {
    name: "Al Fattan Business Centre",
    at: at(FATTAN),
    build: () =>
      group(FATTAN, 800, (m) => {
        glassHouse(m);
        redHouse(m);
      }),
  },
  {
    name: "White house of Bay Central",
    at: at(WHITE_HOUSE),
    build: () => group(WHITE_HOUSE, 700, whiteHouse),
  },
  {
    name: "Low house of Marina Quays",
    at: at(LOW_HOUSE),
    build: () => group(LOW_HOUSE, 400, lowHouse),
  },
];
