// Towers outside the centre whose shape a plain outline cannot give, after
// photographs of propsearch.ae: Arjan, Dubai Sports City and Motor City, the
// Jebel Ali Free Zone, Ibn Battuta Gate and Sheikh Zayed Road. Every model
// stands round the middle of its outline, x to the east and z to the south.
import {
  every,
  type Finish,
  facade,
  grow,
  louvres,
  Model,
  metal,
  oval,
  paint,
  panels,
  paved,
  type Vec,
} from "./coat";
import {
  type Axes,
  axes,
  DARK,
  floor,
  joined,
  mass,
  onWall,
  panel,
  ROOF,
  ribs,
  rim,
  slab,
  spread,
  strut,
  within,
} from "./difc-kit";
import { bow, Faces, name } from "./jlt-kit";
import type { Point } from "./kit";

const WHITE = paint("#ecebe6", 0.18);
const at0 = (deg: number, x = 0, z = 0) => axes([x, z], deg);

// ----- Opalz, Arjan ------------------------------------------------------------

/** World position of the middle of every model. */
export const OPALZ: Point = [-2806, 14159];
export function opalz() {
  const m = new Model(800);
  const f = at0(0);
  const front = facade("#e4e6e5", "#2f5b80", {
    pane: 3.1,
    storey: 3.2,
    band: 0.36,
    pier: 0.1,
    depth: 1.3,
  });
  const back = facade("#e9e8e3", "#33434c", {
    pane: 3.3,
    storey: 3.2,
    band: 0.42,
    pier: 0.36,
    depth: 0.7,
  });
  const blue = facade("#3b6d98", "#1f4f86", {
    pane: 1.5,
    storey: 3.2,
    band: 0.12,
    pier: 0.05,
    depth: 0.05,
  });
  const [base, top] = [14, 80.6];
  // Car park behind white slats, open at the foot.
  const ring: Point[] = [
    [37.5, 17.6],
    [38.2, -5.6],
    [34.4, -12.7],
    [32, -17.8],
    [-18.5, -17.8],
    [-36.6, -18],
    [-36.8, 17.8],
  ];
  mass(
    m,
    ring,
    0,
    4,
    facade("#dcdcd7", "#2b3134", {
      pane: 6,
      storey: 4,
      band: 0.1,
      pier: 0.16,
      depth: 0.8,
    }),
    null,
  );
  mass(
    m,
    grow(ring, 0.3),
    4,
    base,
    louvres("#e4e4e0", 7, 0.85, 0),
    paved("#cfccc4", 1, 1),
  );
  // Two slabs with round corners towards the gap between them.
  for (const s of [-1, 1]) {
    const inner = s < 0 ? -14.6 : 7.6;
    const outer = s < 0 ? -36 : 37;
    const [a, b] = [Math.min(inner, outer), Math.max(inner, outer)];
    slab(m, f, [a, b, -14, 14], base, top, [
      front,
      s > 0 ? front : back,
      front,
      s > 0 ? back : front,
    ]);
    slab(
      m,
      f,
      [inner - (s < 0 ? 5.4 : 0), inner + (s < 0 ? 0 : 5.4), -14.7, 14.7],
      base,
      top + 2,
      blue,
      WHITE,
    );
    m.solid(
      oval(3, 14.2, 16, 0, 3).map(([x, z]) => [x + inner - s * 0.6, z]),
      base,
      top + 0.6,
      panels("#c9cdce", 1.4, 1.6),
      WHITE,
    );
    m.fine = true;
    for (const turn of [0, Math.PI]) {
      const rows = new Faces();
      const [l, r] = turn ? [-b, -a] : [a, b];
      const [p, q] =
        s > 0 === (turn === 0) ? [l + 6, r + 1.6] : [l - 1.6, r - 6];
      for (const y of every(base + 0.2, top - 2, 3.2))
        rows.slab(bow(p, q, 1.9, 4, 0.2, 0.35), y - 0.25, y + 0.85, false);
      m.at(0, 0, turn ? -14 : 14, turn, () =>
        rows.into(m, WHITE, paint("#9aa0a2")),
      );
    }
    m.fine = false;
  }
  // Round roof garden across the gap, on a white soffit.
  const disc = oval(15.6, 15.6, 32).map(([x, z]): Point => [x - 3.5, z]);
  mass(m, disc, top - 1.4, top + 1.2, WHITE, WHITE);
  floor(m, disc, top - 1.4, paint("#dfe0dc", 0.35));
  rim(
    m,
    disc,
    grow(disc, -0.25),
    top + 1.2,
    top + 3.6,
    louvres("#e2e4e3", 6, 0.6, 0),
  );
  // Round drum over the doors.
  mass(
    m,
    oval(6.4, 6.4, 20).map(([x, z]): Point => [x - 4.5, z - 15]),
    0,
    15,
    facade("#8f9ba0", "#2d4a58", {
      pane: 1.6,
      storey: 3.7,
      band: 0.05,
      pier: 0.05,
      depth: 0.05,
    }),
    WHITE,
  );
  mass(
    m,
    oval(7.6, 7.6, 24).map(([x, z]): Point => [x - 4.5, z - 15]),
    15,
    16.2,
    WHITE,
    WHITE,
  );
  const words = name("DANUBE", 13, "#c22a30", [
    [[-26, top + 2.4, -14.4], Math.PI],
    [[23, top + 2.4, 14.4], 0],
  ]);
  const low = name("Opalz", 9, "#23507e", [[[-25, 11, -18.6], Math.PI]]);
  return joined(m.build(), words, low);
}

// ----- Oxford Gardens, Arjan -----------------------------------------------------

export const OXFORD: Point = [-2705, 14581];
/** Streets sides: corners from left to right as seen from outside. */
export function oxfordGardens() {
  const m = new Model(700);
  const ring: Point[] = [
    [30, -11.7],
    [30.4, -25.9],
    [-1.6, -26.3],
    [-7, -17],
    [-9.4, -15.1],
    [-19.5, 15.8],
    [-25.1, 27.3],
    [-24.4, 28.6],
    [-13.7, 36.2],
    [-7.9, 35.5],
    [6.5, -7.6],
    [26.5, -7.3],
    [26.6, -11.5],
  ];
  const storey = 3.7;
  const base = 5.2;
  const top = base + storey * 10;
  const inner = grow(ring, -1.6);
  mass(
    m,
    grow(ring, -0.8),
    0,
    base,
    facade("#e6e5e0", "#2c3437", {
      pane: 4.6,
      storey: 5.2,
      band: 0.14,
      pier: 0.14,
      depth: 0.5,
    }),
    null,
  );
  const rooms = facade("#e8e7e2", "#1f262a", {
    pane: 3.6,
    storey,
    band: 0.12,
    pier: 0.12,
    depth: 0.3,
  });
  const blind = paint("#eceae4", 0.15);
  mass(
    m,
    inner,
    base,
    top,
    ring.map((a, i) => {
      const b = ring[(i + 1) % ring.length];
      return Math.hypot(b[0] - a[0], b[1] - a[1]) > 16 ? rooms : blind;
    }),
    paint("#d8d5cc"),
  );
  // Wavy balcony floors all round.
  for (let k = 0; k <= 10; k++) {
    const y = base + k * storey;
    const r = grow(ring, 0.35 + 0.35 * Math.sin(k * 2.1));
    mass(m, r, y - 0.55, y, blind, blind);
    floor(m, r, y - 0.55, paint("#c8c7c2", 0.2));
  }
  // White branches that fork and join over the balconies.
  const branch = (a: Point, b: Point, seed: number) =>
    onWall(m, a, b, (wide) => {
      const cols = Math.max(Math.round(wide / 11), 2);
      const step = wide / cols;
      const node = (i: number, j: number): Vec => [
        -wide / 2 + i * step + (((i * 7 + j * 5 + seed) % 5) - 2) * 0.7,
        base - 0.3 + j * storey * 2,
        1.1,
      ];
      const arm = (p: Vec, q: Vec) => {
        // A flat ribbon with a soft bend at both ends.
        const [ex, ey] = [q[0] - p[0], q[1] - p[1]];
        const at = (t: number): [number, number] => {
          const k = t * t * (3 - 2 * t);
          return [p[0] + ex * k, p[1] + ey * t];
        };
        m.sheet(
          8,
          2,
          (u, v): Vec => {
            const [x, y] = at(u);
            const w = 1.05 + 0.6 * (2 * u - 1) ** 4;
            return [x + (v - 0.5) * 2 * w, y, 1.15 - (v === 0.5 ? 0 : 0.9)];
          },
          blind,
        );
      };
      for (let j = 0; j < 5; j++)
        for (let i = 0; i <= cols; i++) {
          if ((i + j + seed) % 2) continue;
          if (i < cols) arm(node(i, j), node(i + 1, j + 1));
          if (i > 0 && (i * 3 + j + seed) % 4)
            arm(node(i, j), node(i - 1, j + 1));
        }
    });
  branch([30.4, -25.9], [-1.6, -26.3], 0);
  branch([-9.4, -15.1], [-19.5, 15.8], 1);
  branch([-19.5, 15.8], [-25.1, 27.3], 0);
  branch([-7.9, 35.5], [6.5, -7.6], 2);
  branch([30, -11.7], [30.4, -25.9], 1);
  m.fine = true;
  const glass = metal("#93aeb4");
  for (let k = 0; k < 10; k++) {
    const y = base + k * storey;
    const r = grow(ring, 0.2);
    m.sheet(
      r.length,
      1,
      (u, v): Vec => {
        const [x, z] = r[Math.round(u * r.length) % r.length];
        return [x, y + v * 1.05, z];
      },
      glass,
    );
  }
  m.fine = false;
  // Rounded pavilions over the pool on the roof.
  mass(
    m,
    grow(
      [
        [4, -24],
        [26, -24],
        [26, -16],
        [4, -16],
      ],
      0,
    ),
    top,
    top + 0.6,
    blind,
    facade("#3d9aa8", "#2f8ea0", {
      pane: 60,
      storey: 60,
      band: 0,
      pier: 0,
      depth: 0,
    }),
  );
  m.solid(
    oval(9, 5, 20, 1.2).map(([x, z]) => [x - 11, z + 8]),
    top + 3.4,
    top + 4.3,
    blind,
    blind,
  );
  for (const [x, z] of [
    [-13, 3],
    [-9, 5],
    [-14, 13],
    [-10, 14],
  ])
    m.box([x, top, z], [0.5, 3.4, 0.5], blind);
  return joined(
    m.build(),
    name("OXFORD", 5, "#2b5a3e", [[[12, 4.4, -26.6], Math.PI]]),
  );
}

// ----- Skyz by Danube, Dubai Sports City ---------------------------------------------

export const SKYZ: Point = [-3395, 15612];
export function skyz() {
  const m = new Model(900);
  const white = paint("#e6e6e2", 0.2);
  const grid = facade("#dfe0dc", "#33587a", {
    pane: 3.3,
    storey: 3.15,
    band: 0.24,
    pier: 0.34,
    depth: 0.9,
  });
  const base = 19;
  const top = 137;
  const belt = [base + (top - base) * 0.6, base + (top - base) * 0.6 + 5];
  // Three wings from a common core: the long ones form the V.
  const wings: [Axes, number, number][] = [
    [at0(-3, 18.7, 5.3), 17, 8.8],
    [at0(243, -13.3, -14.3), 17.4, 8.8],
    [at0(121.6, -9.9, 16.7), 8, 9.2],
  ];
  for (const [f, a, b] of wings) {
    slab(m, f, [-a, a, -b, b], base, top, [grid, white, grid, white]);
    // Blind end walls stand proud and rise into an open frame at the top.
    slab(m, f, [a - 0.8, a + 1, -b - 0.8, b + 0.8], 0, top + 8, white, white);
    for (const s of [-1, 1]) {
      slab(
        m,
        f,
        [-a, a, s * b - 0.4, s * b + 0.4],
        top + 6.6,
        top + 8,
        white,
        white,
      );
      within(m, f, () =>
        m.at(0, 0, s * b, s > 0 ? 0 : Math.PI, () => {
          const n = Math.round((a * 2) / 6.6);
          const posts = new Faces();
          ribs(posts, spread(-a, a, n), base, top + 7, 0.7, 0.9).into(m, white);
          // Mechanical storey behind upright bars of uneven length.
          panel(m, -a, a, belt[0], belt[1], 0.25, paint("#4a4e50"));
          m.fine = true;
          for (const [i, x] of spread(-a, a, 26).entries()) {
            const [l, h] = [((i * 7) % 5) * 0.35, 2.6 + ((i * 11) % 7) * 0.32];
            m.box([x, belt[0] + l, 0.6], [0.5, Math.min(h, 5 - l), 0.5], white);
          }
          m.fine = false;
        }),
      );
    }
  }
  mass(
    m,
    [
      [2.5, -2.6],
      [1.9, 14.9],
      [-13.4, 4.9],
    ],
    base,
    top + 1,
    white,
    ROOF,
  );
  // Car park: white fins cut by five waves.
  const deck: Point[] = [
    [38, 15.5],
    [37, -7],
    [5, -6],
    [-12, -37],
    [-32, -27],
    [-17, 5],
    [-25, 19],
    [-6, 31],
    [4, 17.5],
  ];
  mass(
    m,
    deck,
    0,
    base,
    facade("#e4e4df", "#3b4144", {
      pane: 0.9,
      storey: 19,
      band: 0.02,
      pier: 0.5,
      depth: 0.5,
    }),
    paint("#cfccc3"),
  );
  for (let k = 0; k < 6; k++)
    deck.forEach((a, i) => {
      const b = deck[(i + 1) % deck.length];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(Math.round(long / 4), 2);
      onWall(m, a, b, () =>
        m.sheet(
          n,
          1,
          (u, v): Vec => {
            const x = (u - 0.5) * long;
            return [
              x,
              2.6 + k * 3.2 + Math.sin(x * 0.32 + k * 0.9 + i) * 0.7 + v * 1.1,
              0.35,
            ];
          },
          white,
        ),
      );
    });
  return joined(m.build());
}

// ----- Siraj Tower, Dubai Sports City --------------------------------------------------

export const SIRAJ: Point = [-3831, 15547];
export function sirajTower() {
  const m = new Model(800);
  // The front looks a little east of north; from here x runs along it.
  const f = at0(196.7, -1.5, 0);
  const white = paint("#e9e6de", 0.2);
  const brown = facade("#a58a73", "#39444a", {
    pane: 3.4,
    storey: 3.4,
    band: 0.42,
    pier: 0.4,
    depth: 0.5,
  });
  const [base, top] = [7, 108];
  const storey = 3.4;
  const blue = facade("#e6e4dd", "#2a62ae", {
    pane: 1.9,
    storey: storey * 2,
    band: 0.24,
    pier: 0.04,
    depth: 0.1,
  });
  const punched = facade("#e8e6e0", "#2f5b93", {
    pane: 1.75,
    storey,
    band: 0.4,
    pier: 0.36,
    depth: 0.3,
  });
  const homes = facade("#d9cfbf", "#4b4a47", {
    pane: 3.2,
    storey,
    band: 0.32,
    pier: 0.08,
    depth: 1.4,
  });
  const plain = paint("#8d6f5b", 0.1);
  slab(
    m,
    f,
    [-21, 21, -27, 20],
    0,
    base,
    facade("#e3e3de", "#59646a", {
      pane: 5,
      storey: 6.4,
      band: 0.3,
      pier: 0.4,
      depth: 0.5,
    }),
    paint("#cfcac0"),
  );
  within(m, f, () => {
    // Rear block, bowed flats on both sides, bowed front with a gable.
    m.solid(
      [
        [-19.5, -25],
        [19.5, -25],
        [19.5, -11],
        [-19.5, -11],
      ],
      base,
      top - 3,
      brown,
      ROOF,
    );
    for (const s of [-1, 1]) {
      const curve = bow(0, 1, 0, 8).map(
        ([t]): Point => [
          s * (13.5 + 5.6 * Math.sin((1 - t) * 1.45) ** 0.8),
          -11 + 24 * t,
        ],
      );
      const ring = [...curve, [0, 13], [0, -11]] as Point[];
      mass(m, ring, base, top, homes, ROOF);
      m.box([s * 13.6, base, 13.2], [1.6, top - base + 1, 2], plain);
      m.fine = true;
      const rows = new Faces();
      const line = s > 0 ? [...curve].reverse() : curve;
      for (const y of every(base + storey, top - 1, storey))
        rows.slab(
          line.map(([x, z]): Point => [x + s * 1.3, z]),
          y - 0.25,
          y + 0.85,
          false,
        );
      rows.into(m, white, paint("#8f8a80"));
      m.fine = false;
    }
    const nose = bow(-12.6, 12.6, 6.4, 14, 12, 0.8);
    const n = nose.length - 1;
    const part = (
      i: number,
      j: number,
      finish: Finish,
      y0: number,
      y1: number,
      out = 0,
    ) =>
      m.sheet(
        j - i,
        1,
        (u, v): Vec => {
          const [x, z] = nose[Math.round(i + u * (j - i))];
          return [x, y0 + v * (y1 - y0), z + out];
        },
        finish,
      );
    part(0, 4, punched, base, top);
    part(4, 10, blue, base, top + 1.5, 0.15);
    part(10, n, punched, base, top);
    // White hoops, and the belt of the plant storey half way up.
    const hoops = new Faces();
    for (const y of every(base + storey * 2, top, storey * 2))
      hoops.slab(
        nose.map(([x, z]): Point => [x, z + 0.35]),
        y - 0.3,
        y + 0.5,
        true,
      );
    hoops.into(m, white);
    part(1, n - 1, louvres("#d2c6b2", 2, 0.4, 0), base + 51, base + 54.6, 0.4);
    // Three tall windows under the gable, then the glass pyramid and the mast.
    for (const x of [-9.4, 9.4])
      m.box([x, top - 9, 14.6], [3.6, 11, 1.4], white);
    const peak: Vec = [0, top + 17, 2];
    const net = facade("#dfe2e0", "#35629a", {
      pane: 1.3,
      storey: 1.3,
      band: 0.1,
      pier: 0.1,
      depth: 0.05,
    });
    const corners: Vec[] = [
      [-13, top, 13],
      [0, top, 18.6],
      [13, top, 13],
      [13, top, -10],
      [-13, top, -10],
    ];
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % corners.length];
      m.sheet(1, 1, (u, v): Vec => (v ? peak : u ? b : a), i < 2 ? net : white);
      strut(m, a, peak, 1, white);
      strut(m, a, b, 1.1, white);
    });
    for (const [x, z] of [
      [-1.1, 1],
      [1.1, 1],
      [-1.1, 3],
      [1.1, 3],
    ])
      m.box([x, top + 12, z], [0.8, 8.6, 0.8], white);
    m.bar(
      [
        [0, top + 15, 2],
        [0, top + 40, 2],
      ],
      0.45,
      metal("#d9dcdc"),
      6,
      0.1,
    );
  });
  return joined(m.build());
}

// ----- Control Tower, Motor City --------------------------------------------------------

export const CONTROL: Point = [-4382, 16631];
export function controlTower() {
  const m = new Model(900);
  // u runs along the base from west to east.
  const f = at0(-6.6);
  const steel = panels("#a8acae", 1.2, 3.9);
  const frame = metal("#c3c5c4");
  const blue = facade("#5f7f9c", "#1f55a0", {
    pane: 1.5,
    storey: 3.9,
    band: 0.09,
    pier: 0.1,
    depth: 0.08,
  });
  const dots = facade("#a9adae", "#4a6f92", {
    pane: 1.5,
    storey: 3.9,
    band: 0.5,
    pier: 0.62,
    depth: 0.1,
  });
  // 38 storeys; the shadow in the satellite picture of 13 December 2026 gives about 163 m with the cages.
  const [base, top] = [12.6, 160];
  const [u0, u1, v0, v1] = [-54, -31, -18.6, 18.6];
  slab(m, f, [u0, u1, v0, v1], base, top, [blue, dots, blue, dots], ROOF);
  // Smooth end strips, dark groove of bars in the middle of both broad sides.
  for (const [u, s] of [
    [u0, -1],
    [u1, 1],
  ])
    within(m, f, () =>
      m.at(u, 0, 0, (s * Math.PI) / 2, () => {
        panel(m, -18.6, 18.6, base, base + 16, 0.1, steel);
        for (const x of [-18.6 + 4.6, 18.6 - 4.6])
          panel(
            m,
            x - 4.4,
            x + 4.4,
            base + 14,
            top,
            0.12,
            facade("#a9adae", "#3f6b98", {
              pane: 0.75,
              storey: 3.9,
              band: 0.06,
              pier: 0.5,
              depth: 0.1,
            }),
          );
        panel(
          m,
          -6.4,
          6.4,
          base + 26,
          top - 4,
          0.16,
          louvres("#23272a", 0.9, 60, 0),
        );
        const bars = new Faces();
        ribs(bars, spread(-6.4, 6.4, 9), base + 26, top - 1, 0.28, 0.7).into(
          m,
          frame,
        );
      }),
    );
  // Folded metal band that frames both narrow sides, wider at the foot.
  for (const s of [-1, 1])
    within(m, f, () =>
      m.at((u0 + u1) / 2, 0, s * 18.6, s > 0 ? 0 : Math.PI, () => {
        const w = 11.5;
        const right = s > 0 ? 1 : -1;
        panel(m, -w, w, base, top - 2, 0.1, blue);
        for (const [x, a, b] of [
          [-right * (w - 0.6), base, top + 7],
          [right * (w - 0.6), base, base + 21],
        ] as const)
          m.box([x, a, 0.5], [1.2, b - a, 1.6], frame);
        m.box([right * 1.6, base + 20.4, 0.5], [w * 2 - 4.2, 1.2, 1.6], frame);
        m.box(
          [-right * (w - 3.4), base + 20.4, 0.5],
          [1, top - base - 18, 1.4],
          frame,
        );
        panel(
          m,
          -right * w + (right > 0 ? 1.4 : -3),
          -right * w + (right > 0 ? 3 : -1.4),
          base,
          top + 5,
          0.4,
          louvres("#30363b", 3, 1.95, 0),
        );
        for (const [y, h] of [
          [base + 66, 6],
          [top - 7, 5],
        ])
          panel(
            m,
            right > 0 ? -6 : -7,
            right > 0 ? 7 : 6,
            y,
            y + h,
            0.3,
            louvres("#8c7d63", 2, 0.7, 0.3),
          );
      }),
    );
  // Open cages at three corners of the roof.
  for (const [u, v] of [
    [u0 + 2, v0 + 2],
    [u0 + 2, v1 - 2],
    [u1 - 2, v0 + 2],
  ])
    slab(
      m,
      f,
      [u - 2, u + 2, v - 2, v + 2],
      top,
      top + 9,
      facade("#b9bcbb", "#7f97a8", {
        pane: 2,
        storey: 1.5,
        band: 0.3,
        pier: 0.3,
        depth: 0.8,
      }),
      null,
    );
  // The base: glass inside a leaning metal wave that runs out to the grandstand.
  const wave = (u: number) =>
    12.6 +
    3.4 * Math.exp(-(((u + 38) / 24) ** 2)) -
    2.2 * Math.max(0, Math.sin((u + 4) / 26));
  const glass = facade("#3b4f60", "#1f4c86", {
    pane: 2.2,
    storey: 2.4,
    band: 0.05,
    pier: 0.04,
    depth: 0.05,
  });
  slab(
    m,
    f,
    [-62, 62, -17, 17],
    0,
    5,
    facade("#cfd1cd", "#3c4448", {
      pane: 5,
      storey: 5,
      band: 0.3,
      pier: 0.3,
      depth: 0.5,
    }),
    paint("#c6c5bf"),
  );
  const n = 24;
  for (const s of [-1, 1]) {
    m.sheet(
      n,
      1,
      (u, v): Vec => {
        const x = -62 + 124 * u;
        const p = f.at(x + (v ? 0 : 3), s * (v ? 18.4 : 15.6));
        return [p[0], v ? wave(x) : 2.6, p[1]];
      },
      glass,
    );
    for (const [y, h, out] of [
      [0, 1.6, 0],
      [-1, 1, 0.8],
    ])
      m.sheet(
        n,
        1,
        (u, v): Vec => {
          const x = -62.6 + 125.2 * u;
          const p = f.at(x, s * (19 + out * (1 - v)));
          return [p[0], wave(x) + y + v * h, p[1]];
        },
        frame,
      );
  }
  m.sheet(
    n,
    1,
    (u, v): Vec => {
      const x = -62.6 + 125.2 * u;
      const p = f.at(x, -19 + 38 * v);
      return [p[0], wave(x) + 1.6, p[1]];
    },
    metal("#9ea2a3"),
  );
  for (const [u, s] of [
    [-62.6, -1],
    [62.6, 1],
  ]) {
    const [a, b] = [f.at(u, -19), f.at(u, 19)];
    m.sheet(
      1,
      1,
      (p, v): Vec => {
        const q = p ? b : a;
        return [q[0] + (v ? 0 : -s * 3), v ? wave(u) + 1.6 : 2, q[1]];
      },
      glass,
    );
  }
  return joined(m.build());
}

// ----- JAFZA View 18 and 19, Jebel Ali ------------------------------------------------------

export const JAFZA: Point = [-18222, 23615];
export function jafzaViews() {
  const m = new Model(900);
  const names: ReturnType<typeof name>[] = [];
  const bands = facade("#d3d6d3", "#1d6e66", {
    pane: 1.7,
    storey: 4,
    band: 0.44,
    pier: 0.05,
    depth: 0.25,
  });
  const shell = panels("#d3d6d4", 1.5, 1.2);
  const stripe = facade("#d3d6d3", "#1a675f", {
    pane: 1.6,
    storey: 4,
    band: 0.24,
    pier: 0.05,
    depth: 0.2,
  });
  const top = 116;
  for (const [word, cx, cz, wz, s] of [
    ["Jafza View 18", 1.6, -29, -18.5, -1],
    ["Jafza View 19", -2, 28, 17.6, 1],
  ] as [string, number, number, number, number][]) {
    const r = 17.6;
    const round = (k = 1) =>
      oval(r * k, r * k, 40).map(([x, z]): Point => [cx + x, cz + z]);
    // The drum hangs over a glass foot; slanted piers carry it on its free side.
    mass(
      m,
      round(0.86),
      0,
      23,
      facade("#cfd2cf", "#1f5f5c", {
        pane: 2,
        storey: 4,
        band: 0.2,
        pier: 0.06,
        depth: 0.3,
      }),
      null,
    );
    for (const y of [3.4, 7.4, 11.4, 15.4, 19.4])
      mass(m, round(0.9), y, y + 1.4, shell, shell);
    floor(m, round(), 23, paint("#b5a78c", 0.25));
    mass(m, round(), 23, top - 7, bands, null);
    mass(m, round(1.03), top - 7, top, shell, ROOF);
    rim(m, round(1.06), round(0.99), top - 8, top - 7, paint("#8f9896"));
    for (let k = 0; k < 7; k++) {
      const a = (s * Math.PI) / 2 + (k - 3) * 0.36;
      const [ex, ez] = [Math.cos(a), Math.sin(a)];
      strut(
        m,
        [cx + ex * r * 0.8, 0, cz + ez * r * 0.8],
        [cx + ex * r * 0.98, 23.4, cz + ez * r * 0.98],
        1.9,
        paint("#b5a78c", 0.2),
      );
    }
    // Low square wing towards the twin, with one broad strip of glass a side.
    const f = at0(s < 0 ? 7 : -5, cx, wz);
    const wing = 71;
    slab(m, f, [-18.4, 18.4, -9.4, 9.4], 0, wing, shell, ROOF);
    within(m, f, () => {
      for (const [turn, d, w] of [
        [0, 9.4, 18.4],
        [Math.PI, 9.4, 18.4],
        [Math.PI / 2, 18.4, 9.4],
        [-Math.PI / 2, 18.4, 9.4],
      ])
        m.at(Math.sin(turn) * d, 0, Math.cos(turn) * d, turn, () => {
          for (const x of w > 10 ? [-9, 9] : [0])
            panel(m, x - 5.6, x + 5.6, 3, wing - 4, 0.06, stripe);
        });
    });
    // Mast: a round shaft that stands free on short brackets.
    const a = s < 0 ? -2.3 : 2.0;
    const [mx, mz] = [
      cx + Math.cos(a) * (r + 2.6),
      cz + Math.sin(a) * (r + 2.6),
    ];
    m.bar(
      [
        [mx, 0, mz],
        [mx, top + 9, mz],
      ],
      1.25,
      shell,
      12,
    );
    for (const y of every(27, top - 4, 8))
      m.box(
        [cx + Math.cos(a) * (r + 1), y, cz + Math.sin(a) * (r + 1)],
        [2.6, 0.6, 0.6],
        metal("#9aa3a2"),
        -a,
      );
    for (const t of [a + 1.1, a - 1.1]) {
      const d = r * 1.03 + 0.25;
      const turn = Math.PI / 2 - t;
      names.push(
        name(
          word,
          15,
          "#2a2d2e",
          [[[cx + Math.cos(t) * d, top - 3.4, cz + Math.sin(t) * d], turn]],
          { bend: (x) => Math.sqrt(d * d - x * x) - d },
        ),
      );
    }
  }
  // Lobby between the towers under a grey shell that comes to a point.
  slab(
    m,
    at0(1),
    [-15, 13, -10, 10],
    0,
    9,
    facade("#8fb0ae", "#3b8a88", {
      pane: 1.6,
      storey: 3,
      band: 0.05,
      pier: 0.05,
      depth: 0.05,
    }),
    metal("#a1a7a6"),
  );
  for (const s of [-1, 1]) {
    const x = s * 16;
    m.sheet(
      8,
      6,
      (u, v): Vec => {
        const w = 11 * (1 - v) + 0.4;
        return [
          x + s * v * 6 - s * 4 * Math.sin(u * Math.PI) * (1 - v),
          16 * (1 - v) ** 1.1 + 1.2,
          (u * 2 - 1) * w,
        ];
      },
      panels("#8d9391", 1.6, 1.6),
    );
  }
  return joined(m.build(), ...names);
}

// ----- Ibn Battuta Gate --------------------------------------------------------------------

export const BATTUTA: Point = [-16005, 17280];
/** The arch between the hotel and the offices: 60 m high and open to the sky. */
export function ibnBattutaGate() {
  const m = new Model(800);
  const cream = paint("#ddd6c6", 0.3);
  const brown = facade("#3a302a", "#241d19", {
    pane: 0.9,
    storey: 0.9,
    band: 0.2,
    pier: 0.2,
    depth: 0.15,
  });
  // Its front looks to the south-west, towards the car park.
  const f = at0(37.3);
  const [half, top, deep] = [21, 58, 14.9];
  /** Half width of a horseshoe opening of radius r at height y. */
  const centre = 33;
  const outline = (r: number, n = 26): Point[] => {
    const low = -0.62;
    const list: Point[] = [];
    for (let i = 0; i <= n; i++) {
      const a = low + ((Math.PI - low * 2) * i) / n;
      list.push([Math.cos(a) * r, centre + Math.sin(a) * r]);
    }
    return list;
  };
  within(m, f, () => {
    for (const turn of [0, Math.PI])
      m.at(0, 0, Math.cos(turn) * deep, turn, () => {
        // Bands of the arch step back towards the middle, light and dark.
        const steps: [number, number, Finish][] = [
          [17.6, 0, cream],
          [16.2, -1.3, brown],
          [14.8, -2.6, cream],
          [13.4, -3.9, brown],
          [12, -5.2, cream],
        ];
        const n = 26;
        const leg = (r: number): Point[] => {
          const o = outline(r, n);
          return [[o[0][0], 0], ...o, [o[n][0], 0]];
        };
        const face = (a: Point[], b: Point[], z: number, finish: Finish) =>
          m.sheet(
            a.length - 1,
            1,
            (u, v): Vec => {
              const p = (v ? b : a)[Math.round(u * (a.length - 1))];
              return [p[0], p[1], z];
            },
            finish,
          );
        // Front wall from the outermost band to the edge of the block.
        const frame = leg(17.6).map(([x, y], i): Point => {
          if (i === 0 || i === n + 2) return [Math.sign(x) * half, 0];
          const t = Math.max(
            Math.abs(x) / half,
            Math.abs(y - centre) / (y > centre ? top - centre : centre),
          );
          return [x / t, centre + (y - centre) / t];
        });
        face(leg(17.6), frame, 0, cream);
        steps.forEach(([r, z, finish], k) => {
          const next = steps[k + 1];
          const a = leg(r);
          if (next) face(leg(next[0]), a, z, finish);
          // The reveal down to the next band.
          const to = next ? next[1] : -deep;
          m.sheet(
            a.length - 1,
            1,
            (u, v): Vec => {
              const p = a[Math.round(u * (a.length - 1))];
              return [p[0], p[1], v ? to : z];
            },
            finish === cream ? brown : cream,
          );
          // Scallops hang along the edge of the dark bands.
          m.fine = true;
          if (finish === brown)
            for (let i = 2; i <= n; i++) {
              const [x, y] = a[i];
              const d = Math.hypot(x, y - centre);
              m.box(
                [
                  x - (x / d) * 0.5,
                  y - ((y - centre) / d) * 0.5 - 0.5,
                  z + 0.25,
                ],
                [0.95, 0.95, 0.4],
                brown,
                0,
              );
            }
          m.fine = false;
        });
        // Dark carved panels in the corners over the arch.
        for (const s of [-1, 1])
          m.sheet(
            8,
            1,
            (u, v): Vec => {
              const a = 0.42 + u * 0.72;
              const p: Point = v
                ? [
                    Math.min(19.4, 19.4 * Math.min(1, 1.5 - u * 0.95)),
                    Math.min(top - 5.6, centre + 4 + u * 26),
                  ]
                : [Math.cos(a) * 18.9, centre + Math.sin(a) * 18.9];
              return [s * p[0], p[1], 0.12];
            },
            brown,
          );
        panel(m, -half + 1, half - 1, top - 4.4, top - 2.6, 0.12, brown);
      });
    // Sides, roof and battlements.
    for (const s of [-1, 1])
      m.box([s * (half - 0.05), 0, 0], [0.1, top, deep * 2], cream);
    m.box([0, top - 0.1, 0], [half * 2, 0.3, deep * 2], cream);
    for (const z of [-deep + 0.4, deep - 0.4])
      for (let x = -half + 1; x < half; x += 2.75)
        m.box([x, top, z], [1.5, 2.2, 0.8], cream);
    for (const x of [-half + 0.4, half - 0.4])
      for (let z = -deep + 2.8; z < deep - 1; z += 2.75)
        m.box([x, top, z], [0.8, 2.2, 1.5], cream);
  });
  return joined(m.build());
}

// ----- Millennium Tower, Sheikh Zayed Road ----------------------------------------------------

export const MILLENNIUM: Point = [-857, 256];
export function millenniumTower() {
  const m = new Model(1000);
  // u runs from the long north-western side to the long south-eastern one.
  const f = at0(40.4);
  const white = panels("#e6e7e4", 1.6, 1.6);
  const trim = paint("#eef0ee", 0.25);
  const green = facade("#6d8f8c", "#1d4a4c", {
    pane: 1.7,
    storey: 3.45,
    band: 0.1,
    pier: 0.06,
    depth: 0.1,
  });
  const punched = facade("#e8e9e5", "#46606e", {
    pane: 2.6,
    storey: 3.45,
    band: 0.42,
    pier: 0.45,
    depth: 0.3,
  });
  const homes = facade("#5c6468", "#2b3942", {
    pane: 2.6,
    storey: 3.45,
    band: 0.36,
    pier: 0.06,
    depth: 1.2,
  });
  const [a, b] = [17, 21.4];
  const roof = 215;
  const shoulder = 196;
  // The core of flats, and white slabs at both ends that stop lower.
  slab(
    m,
    f,
    [-a, a, -b + 5, b - 5],
    0,
    roof,
    [green, homes, green, homes],
    ROOF,
  );
  for (const s of [-1, 1]) {
    const [v0, v1] = s < 0 ? [-b, -b + 6] : [b - 6, b];
    slab(m, f, [-a - 1.6, a + 1.6, v0, v1], 0, shoulder, white, trim);
    within(m, f, () =>
      m.at(0, 0, s * b, s > 0 ? 0 : Math.PI, () => {
        // Ladder of glass with crossed white braces between punched piers.
        panel(m, -8.6, 8.6, 3, shoulder - 5, 0.05, green);
        for (const k of [-1, 1])
          panel(
            m,
            k > 0 ? 9.4 : -a - 1.4,
            k > 0 ? a + 1.4 : -9.4,
            3,
            shoulder - 2,
            0.06,
            punched,
          );
        const n = 11;
        const step = (shoulder - 8) / n;
        for (let i = 0; i < n; i++) {
          const y = 3 + i * step;
          for (const k of [-1, 1])
            strut(
              m,
              i % 2 ? [0, y, 0.5] : [k * 8.6, y, 0.5],
              i % 2 ? [k * 8.6, y + step, 0.5] : [0, y + step, 0.5],
              1.1,
              trim,
            );
          m.box([0, y - 0.5, 0.4], [17.2, 1, 1], trim);
        }
        for (const x of [-8.9, 0, 8.9])
          m.box([x, 3, 0.4], [x ? 1 : 0.7, shoulder - 6, 0.9], trim);
      }),
    );
  }
  // Rounded fronts of balconies on the long sides, split by a white mast.
  within(m, f, () => {
    for (const s of [-1, 1])
      m.at(s * a, 0, 0, (s * Math.PI) / 2, () => {
        for (const k of [-1, 1]) {
          const line =
            k < 0
              ? bow(-14.6, -1.2, 3.4, 6, 0.1, 0.5)
              : bow(1.2, 14.6, 3.4, 6, 0.1, 0.5);
          m.sheet(
            6,
            1,
            (u, v): Vec => {
              const [x, z] = line[Math.round(u * 6)];
              return [x, 32 + v * (roof - 32), z];
            },
            homes,
          );
          m.fine = true;
          const rows = new Faces();
          for (const y of every(33, roof - 1, 3.45))
            rows.slab(
              line.map(([x, z]): Point => [x, z + 0.7]),
              y - 0.3,
              y + 0.8,
              false,
            );
          rows.into(m, metal("#8d979c"), DARK);
          m.fine = false;
          m.solid(
            [...line, [k < 0 ? -1.2 : 14.6, -3], [k < 0 ? -14.6 : 1.2, -3]],
            roof - 0.2,
            roof + 6 - (s > 0 ? 0 : 1),
            louvres("#565e62", 3, 0.8, 0.2),
            ROOF,
          );
        }
        m.box([0, 20, 1.6], [1.6, roof - 14, 4.4], trim);
      });
    // Two curved white blades over the roof with the spire between them.
    for (const s of [-1, 1])
      m.sheet(
        10,
        1,
        (u, v): Vec => [
          s * 3.4,
          roof + v * (9 + 14 * Math.sin((s > 0 ? u : 1 - u) * 1.57)),
          -13 + 26 * u,
        ],
        white,
      );
    m.bar(
      [
        [0, roof, 0],
        [0, roof + 34, 0],
      ],
      1.5,
      trim,
      10,
    );
    m.bar(
      [
        [0, roof + 34, 0],
        [0, 285, 0],
      ],
      1.5,
      trim,
      10,
      0.15,
    );
  });
  // Car park beside it: grey blocks with sand-coloured slots, roof garden.
  const deck = at0(39.2, 39.6, 34.4);
  slab(
    m,
    deck,
    [-20, 20, -23, 23],
    0,
    26,
    facade("#8e9294", "#b9a582", {
      pane: 13,
      storey: 6.4,
      band: 0.62,
      pier: 0.4,
      depth: 0.7,
    }),
    paint("#7d8a63"),
  );
  within(m, deck, () => {
    for (const [turn, d, w] of [
      [0, 23, 20],
      [Math.PI, 23, 20],
      [Math.PI / 2, 20, 23],
      [-Math.PI / 2, 20, 23],
    ])
      m.at(Math.sin(turn) * d, 0, Math.cos(turn) * d, turn, () => {
        for (const x of [-w + 1.4, w - 1.4])
          m.box([x, 0, 0.4], [2.8, 27, 0.8], trim);
        m.box([0, 0, 0.6], [6, 28.5, 1.2], panels("#9fa4a6", 1.2, 1.2));
        m.box([0, 25.2, 0.4], [w * 2, 1.8, 0.8], trim);
      });
  });
  return joined(
    m.build(),
    name("MILLENNIUM TOWER", 14, "#4c5254", [
      [[39.6 - 16.6, 23, 34.4 + 21.6], (-39.2 * Math.PI) / 180],
    ]),
  );
}
