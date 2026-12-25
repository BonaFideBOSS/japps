// Houses on the sand of The Beach: vaults of dark level slats, bent like a slice of a
// ring, with black arches that stand out and a wide bronze arch at the mouth. Three
// serve the guests, one is a bright snack bar, one is painted blue. Outlines are
// mapped; looks come from walks past them by day and by night.
import { bank, facing, ink, umber } from "./beach-kit";
import { washed } from "./blue-skin";
import { type Finish, lamp, metal, paint, type Vec } from "./coat";
import { shapeOn } from "./jbr-front-kit";
import { field, Stage } from "./jbr-stage";
import type { Point } from "./kit";
import { planter } from "./street-green";
import { fence, near, terrace } from "./street-kit";
import { letters, shape } from "./street-signs";

const MIDDLE: Point = [-880, 165];

interface Vault {
  /** Middle line on the ground, from the mouth inwards, in metres of the plan. */
  axis: Point[];
  wide: number;
  high: number;
  look: Finish;
  /** Lining behind the slats, and the light that shines through at night. */
  inner: Finish;
  /** Where the second shell begins, as a share of the length, 1 for none. */
  cut?: number;
  slats?: number;
}

/** Smooth points along a line, with the way there. */
function along(axis: Point[], n: number) {
  const last = axis.length - 1;
  const at = (u: number): Point => {
    const t = Math.min(Math.max(u, 0), 1) * last;
    const i = Math.min(Math.floor(t), last - 1);
    const f = t - i;
    return [0, 1].map((k) => {
      const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map(
        (q) => axis[Math.min(Math.max(q, 0), last)][k],
      );
      return (
        0.5 *
        (2 * b +
          (c - a) * f +
          (2 * a - 5 * b + 4 * c - d) * f * f +
          (3 * b - a - 3 * c + d) * f ** 3)
      );
    }) as unknown as Point;
  };
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const [p, q] = [at(u - 0.01), at(u + 0.01)];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return {
      u,
      p: at(u),
      dir: [(q[0] - p[0]) / l, (q[1] - p[1]) / l] as Point,
    };
  });
}

/** Place on the vault: `a` runs from the right foot over the top to the left. */
function over(
  { p, dir, u }: ReturnType<typeof along>[number],
  a: number,
  v: Vault,
  out: number,
): Vec {
  const second = v.cut !== undefined && u > v.cut;
  // The second shell climbs towards its end, the first one bows a little.
  const grow = second
    ? 0.86 + 0.34 * ((u - (v.cut ?? 1)) / (1 - (v.cut ?? 1)))
    : 0.94 + 0.08 * Math.sin(u * Math.PI);
  const [r, h] = [(v.wide / 2) * grow + out, v.high * grow + out];
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const off = Math.sign(c) * Math.abs(c) ** 0.72 * r;
  return [p[0] - dir[1] * off, Math.max(s, 0) ** 0.86 * h, p[1] + dir[0] * off];
}

function vault(s: Stage, v: Vault, lift = 0.12) {
  const { m } = s;
  const line = along(
    v.axis.map((q) => s.p(q)),
    18,
  );
  const cut = v.cut ?? 1;
  const parts = [
    line.filter(({ u }) => u <= cut + 1e-6),
    line.filter(({ u }) => u > cut + 0.04),
  ].filter((q) => q.length > 1);
  m.at(0, lift, 0, 0, () => {
    parts.forEach((part, k) => {
      const n = part.length - 1;
      const rows = v.slats ?? 20;
      // Lining with a dark shine, then slats with air between them.
      m.sheet(
        n,
        9,
        (u, w) => over(part[Math.round(u * n)], w * Math.PI, v, -0.22),
        v.inner,
      );
      for (let i = 0; i < rows; i++) {
        const a = ((i + 0.5) / rows) * Math.PI;
        const half = (Math.PI / rows) * 0.31;
        m.sheet(
          n,
          1,
          (u, w) =>
            over(part[Math.round(u * n)], a + (w - 0.5) * 2 * half, v, 0.05),
          v.look,
        );
      }
      // Black arches stand out between the bays; a bronze one frames the mouth.
      const arch = (q: number, r: number, look: Finish, out: number) =>
        m.bar(
          Array.from({ length: 13 }, (_, i) =>
            over(part[q], (i / 12) * Math.PI, v, out),
          ),
          r,
          look,
          4,
        );
      for (let q = 4; q < n; q += 4) arch(q, 0.09, ink, 0.1);
      arch(0, k ? 0.1 : 0.24, k ? ink : metal("#5b4033", 0.3), 0.02);
      arch(n, k ? 0.2 : 0.1, k ? metal("#5b4033", 0.3) : ink, 0.02);
    });
  });
}

/** Board in the shape of a surfboard with two lines on it. */
function surfboard(
  s: Stage,
  w: number,
  h: number,
  lines: string[],
  blue = "#6fc3dc",
) {
  const { m } = s;
  const lens = (k: number): Point[] =>
    Array.from({ length: 14 }, (_, i): Point => {
      const a = (i / 14) * Math.PI * 2;
      const c = Math.cos(a);
      return [
        Math.sign(c) * Math.abs(c) ** 0.9 * (w / 2) * k,
        Math.sin(a) * (1 - 0.35 * c * c) * (h / 2) * k,
      ];
    });
  shapeOn(m, lens(1), 0, paint(blue, 0.7), 0.06);
  shapeOn(m, lens(0.8), 0.07, paint("#f2f1ec", 0.7), 0.012);
  lines.forEach((words, i) => {
    letters(
      m,
      words,
      [0, (0.5 - (i + 0.5) / lines.length) * h * 0.62, 0.09],
      0,
      {
        high: (h * 0.42) / lines.length,
        color: "#c5303a",
        bold: 0.05,
      },
    );
  });
}

const HELP: [string, string][] = [
  ["المناشف", "TOWELS"],
  ["مرفق الاستحمام", "SHOWERS"],
  ["خزائن", "LOCKERS"],
  ["سرير تشمس", "SUNBEDS"],
  ["كبانا", "CABANAS"],
];

/** House with towels, showers and lockers: signs one above the other on its flank. */
function guests(s: Stage, axis: Point[], side: 1 | -1) {
  const { m } = s;
  const v: Vault = {
    axis,
    wide: 6.6,
    high: 4.6,
    look: umber,
    inner: washed("#1c1716", "#4a35ff", 1.1, {
      at: 0.2,
      foot: true,
      fall: 9,
      w: 9,
      h: 9,
    }),
    cut: 0.6,
  };
  vault(s, v);
  const line = along(
    axis.map((q) => s.p(q)),
    18,
  );
  /** Upright on the flank that looks to the track, its foot at the height `y`. */
  const flank = (k: number, y: number, build: () => void, up = 0) => {
    const q = line[k];
    const lean = Math.asin(Math.min((y / (v.high * 0.97)) ** (1 / 0.86), 1));
    const p = over(q, side > 0 ? lean : Math.PI - lean, v, 0.16);
    const turn = Math.atan2(-q.dir[1] * side, q.dir[0] * side);
    m.at(p[0], p[1] + 0.12 + up, p[2], turn, build);
  };
  for (const [i, words] of HELP.entries())
    flank(4 + (i % 2 ? 0 : 1), 0.75 + (4 - i) * 0.62, () =>
      surfboard(s, 1.9, 0.5, words),
    );
  // A board with the sign of the house, below the crown.
  flank(
    9,
    3.4,
    () => {
      surfboard(s, 2, 0.8, [], "#46b4cf");
      shape(m, "wave", [0, 0, 0.09], 0, { size: 0.42, color: "#46b4cf" });
    },
    0.42,
  );
  const mouth = line[0];
  const to = Math.atan2(-mouth.dir[0], -mouth.dir[1]);
  m.at(mouth.p[0], 0.12, mouth.p[1], to, () => {
    m.box([0, 0, -3], [5, 1.05, 0.7], paint("#8a5f45", 0.4));
    m.box([0, 0, -5], [5.4, 3.4, 0.1], paint("#22362c", 0.5));
    m.box([-0.6, 2.4, -4.8], [3, 0.5, 0.08], lamp("#ffd9a0", 0.8));
    shape(m, "wave", [2.3, 3.1, 0.35], 0, {
      size: 0.7,
      color: "#ffffff",
      ground: "#46b4cf",
      field: 0.12,
    });
    m.at(1.7, 1.25, 0.3, 0, () => {
      shapeOn(
        m,
        Array.from({ length: 12 }, (_, i): Point => {
          const a = (i / 12) * Math.PI * 2;
          return [Math.sin(a) * 0.28, Math.cos(a) * 1.1];
        }),
        0,
        paint("#46b4cf", 0.7),
        0.06,
      );
      letters(m, "THE BEACH", [0, 0, 0.07], 0, {
        high: 0.16,
        color: "#ffffff",
        up: 1,
      });
    });
  });
}

/** The snack bar in pink, yellow and turquoise with white fences of wire. */
function retro(s: Stage) {
  const { m } = s;
  const axis: Point[] = [
    [-822.6, 108.6],
    [-822.4, 102],
    [-823.4, 96.4],
    [-826.2, 92],
    [-830.6, 89.8],
  ];
  vault(s, {
    axis,
    wide: 7.4,
    high: 4.7,
    look: umber,
    inner: paint("#241d1a", 0.5),
    slats: 22,
  });
  // Painted waves and a yellow phone box at the mouth.
  const [x, z] = s.p([-822.6, 109]);
  m.at(x, 0.12, z, 0.15, () => {
    shapeOn(
      m,
      Array.from({ length: 13 }, (_, i): Point => {
        const a = (i / 12) * Math.PI;
        return [Math.cos(a) * 3.3, Math.max(Math.sin(a), 0) ** 0.86 * 4.3];
      }),
      0,
      paint("#1f6f96", 0.7),
      0.05,
    );
    for (const [k, c] of [
      [2.9, "#ef7f2e"],
      [2.2, "#f4c64a"],
      [1.5, "#c9352f"],
    ] as [number, string][])
      shapeOn(
        m,
        Array.from({ length: 11 }, (_, i): Point => {
          const a = (i / 10) * Math.PI;
          return [Math.cos(a) * k - 0.4, Math.sin(a) * k * 0.62 + 0.1];
        }),
        0.06 + (3 - k) * 0.02,
        paint(c, 0.7),
        0.012,
      );
    m.box([2.7, 0, 0.7], [1, 2.4, 1], paint("#f2c21a", 0.6));
    m.box([2.7, 0.3, 1.22], [0.7, 1.7, 0.04], paint("#26353a", 0.8));
    letters(m, "PHONE", [2.7, 2.2, 1.23], 0, { high: 0.13, color: "#2a2520" });
    letters(m, "RETRO", [-1.2, 3.1, 0.13], 0, {
      high: 0.6,
      color: "#fbf3df",
      font: "deco",
    });
  });
  const [u, w] = s.p(bank(281, -9.2));
  m.at(u, 0.12, w, facing(281, false), () => {
    m.bar(
      [
        [-1.5, 1.5, 0.3],
        [1.5, 1.5, 0.3],
        [0, 3.7, 0.3],
        [-1.5, 1.5, 0.3],
      ],
      0.05,
      lamp("#ff5fae", 1),
      5,
    );
    for (const e of [-1.2, 1.2])
      m.box([e, 0, 0.3], [0.08, 1.55, 0.08], paint("#efece6", 0.3));
    letters(m, "RETRO", [0, 2.35, 0.38], 0, {
      high: 0.42,
      color: "#ffd23a",
      font: "deco",
      light: "front",
    });
    letters(m, "BEACH", [0, 1.8, 0.38], 0, {
      high: 0.42,
      color: "#ffd23a",
      font: "deco",
      light: "front",
    });
  });
  // Seats in turquoise, yellow and pink behind the fence, box hedges in white tubs.
  const lane: [number, number][] = [
    [276, -8.2],
    [280, -8.1],
    [284, -8.1],
    [288, -8.2],
    [292, -8.4],
    [296, -8.6],
  ];
  for (let i = 0; i + 1 < lane.length; i++) {
    const [a, b] = [
      bank(lane[i][0] + 0.4, lane[i][1]),
      bank(lane[i + 1][0] - 0.4, lane[i + 1][1]),
    ].map((q) => s.p(q));
    fence(m, [a, b], 0.12, {
      kind: "mesh",
      high: 1,
      color: "#f1efea",
      fill: "#f1efea",
    });
  }
  s.on(bank(299, -9), bank(291, -9), () => {
    terrace(m, field(0.4, 7.6, -5.4, -0.8), {
      seed: 71,
      sets: [
        {
          seats: 4,
          chair: { kind: "metal", color: "#2fb3b0" },
          table: { shape: "round", size: 0.7, color: "#f4f1ea" },
        },
        {
          seats: 2,
          chair: { kind: "metal", color: "#e85a9a" },
          table: { shape: "round", size: 0.7, color: "#f4c93a" },
        },
        {
          sofa: {
            long: 1.7,
            color: "#f0ede6",
            pad: "#2fb3b0",
            pillows: ["#f4c93a"],
          },
        },
      ],
    });
  });
  near(m, () => {
    for (let k = 0; k < 8; k++) {
      const [a, b] = s.p(bank(274.5 + k * 1.5, -8.9));
      planter(m, [a, 0.12, b], facing(274.5 + k * 1.5, false), {
        long: 1.1,
        deep: 0.5,
        high: 0.55,
        color: "#f3f1ec",
        made: "paint",
        hedge: 0.35,
        seed: k,
      });
    }
  });
}

/** The same vault closed with boards in three blues. */
function blue(s: Stage) {
  const { m } = s;
  const axis: Point[] = [
    [-832.6, 119],
    [-835.6, 115.8],
    [-840.4, 114.3],
    [-846.2, 114.4],
  ];
  vault(s, {
    axis,
    wide: 7,
    high: 4.5,
    look: washed("#3aa3cc", "#9fe4ff", 0.8, {
      at: 0,
      foot: true,
      fall: 9,
      w: 9,
      h: 9,
    }),
    inner: washed("#2a84b0", "#5a8cff", 1.2, {
      at: 0,
      foot: true,
      fall: 9,
      w: 9,
      h: 9,
    }),
    cut: 0.66,
    slats: 18,
  });
  const fenceAt = [303, 307, 311, 315, 319].map((q) => s.p(bank(q, -8.3)));
  fence(m, fenceAt, 0.12, {
    kind: "mesh",
    high: 1,
    color: "#f1efea",
    fill: "#f1efea",
  });
  s.on(bank(320, -8.6), bank(311, -8.6), () => {
    terrace(m, field(0.2, 8.6, -3.8, -0.4), {
      seed: 77,
      sets: [
        {
          seats: 2,
          chair: { kind: "metal", color: "#efece6" },
          table: { shape: "round", size: 0.75, color: "#2fb3b0" },
        },
      ],
    });
    for (const x of [1, 4, 7])
      planter(m, [x, 0, -0.2], 0, {
        long: 1.3,
        deep: 0.6,
        high: 0.6,
        color: "#f3f1ec",
        made: "paint",
        plants: ["paradise"],
        tall: 1.1,
        seed: x,
      });
  });
}

export const barrels = new Stage(MIDDLE).place;
export function beachBarrels() {
  const s = new Stage(MIDDLE, 200);
  retro(s);
  blue(s);
  // Two houses for guests near the track, a third behind the tattoo cabin.
  guests(
    s,
    [
      bank(208.5, -9.2),
      bank(211.5, -12.2),
      bank(213.6, -16),
      bank(214.8, -21.6),
    ],
    1,
  );
  guests(
    s,
    [
      [-954.2, 254.9],
      [-958.8, 253.8],
      [-963.6, 252.9],
      [-970.2, 252.1],
    ],
    1,
  );
  vault(s, {
    axis: [
      [-946, 246.4],
      [-945.9, 240],
      [-946.8, 234.2],
      [-949.4, 229.8],
      [-953.8, 227.3],
    ],
    wide: 7,
    high: 4.6,
    look: umber,
    inner: washed("#1c1716", "#3a2cff", 1.1, {
      at: 0.2,
      foot: true,
      fall: 9,
      w: 9,
      h: 9,
    }),
    cut: 0.62,
  });
  // A small one alone on the sand.
  vault(s, {
    axis: [
      [-998.8, 275.8],
      [-1001.4, 272.4],
      [-1003.8, 268.8],
    ],
    wide: 7,
    high: 4,
    look: umber,
    inner: paint("#1c1716", 0.3),
    slats: 16,
  });
  // Upright reddish boards hide a shower behind the southern house.
  s.at([-958.4, 262.4], 200, () => {
    for (let i = 0; i < 9; i++)
      s.m.box(
        [-1.2 + i * 0.29, 0, 0],
        [0.24, 2.1 + ((i * 5) % 4) * 0.05, 0.05],
        paint("#6d2f28", 0.3),
      );
  });
  return s.build();
}
