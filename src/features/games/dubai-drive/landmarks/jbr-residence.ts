// The towers of Jumeirah Beach Residence in their six groups. Outlines and
// turns are those of the map. Heights and steps were measured on a panorama
// from the beach and a view from the Bluewaters footbridge, with the mast of
// Al Fattan (245 m) and Address Beach Resort (301 m) as yardsticks.
import { type Finish, facade, grow, Model, paint, rect } from "./coat";
import {
  type Bay,
  type Look,
  type Mass,
  mass,
  massDetail,
  OCHRE,
  PALE,
  PLAN,
  SAND,
} from "./jbr-kit";
import { Faces, panel, side } from "./jlt-kit";
import type { Point } from "./kit";
import { dress } from "./marina-walk-skin";

interface Tower {
  name: string;
  /** Middle in metres of the plan, and turn of its long axis in degrees. */
  at: Point;
  turn: number;
  parts: Mass[];
  /** Raised middle, dark glass steps or a flat roof. */
  crown?: "crest" | "glass" | "three" | "flat";
  /** Width, depth and top of the crest, and its place on the roof. */
  crest?: [number, number, number, number?, number?];
  look?: Look;
  /** Long balconies on these sides instead of windows (hotels). */
  louvred?: number[];
}

/** A volume of w by d metres around a point of the turned frame. */
const block = (
  w: number,
  d: number,
  to: number,
  more: Partial<Mass> = {},
  [x, z]: Point = [0, 0],
): Mass => ({
  x: [x - w / 2, x + w / 2],
  z: [z - d / 2, z + d / 2],
  to,
  ...more,
});
/** Two wings that stand out in front of a recessed middle. */
const wings = (
  w: number,
  d: number,
  to: number,
  wide: number,
  more: Partial<Mass> = {},
) =>
  [-1, 1].map((s) =>
    block(wide, d, to, { long: ["w"], short: ["w", "w"], ...more }, [
      (s * (w - wide)) / 2,
      0,
    ]),
  );
const NS = [0, 2];
const ALL = [0, 1, 2, 3];
const STRIP: Bay[] = ["l", "g", "g", "l"];
const TWIN: Bay[] = ["l", "b", "g", "g", "b", "l"];

interface Group {
  origin: Point;
  look: Look;
  towers: Tower[];
}

const MURJAN: Group = {
  origin: [0, -450],
  look: OCHRE,
  towers: [
    {
      name: "Murjan 1",
      at: [-0.7, -382.3],
      turn: -46.8,
      parts: [
        block(48, 44, 89, { belts: [44], long: TWIN }),
        block(48.6, 20, 128, { from: 80 }),
        block(38, 37, 154, { from: 80, lattice: ALL }),
        block(31, 30, 180, { from: 140, attic: true, lattice: NS }),
      ],
      crest: [11, 31, 185],
    },
    {
      name: "Murjan 2",
      at: [-64.7, -440.7],
      turn: -173.4,
      parts: [
        ...wings(40.2, 31, 84, 9),
        block(33, 27, 100, { lattice: NS, long: TWIN }),
        block(24, 28, 109, { from: 92, attic: true }),
      ],
      crest: [9, 29, 113],
    },
    {
      name: "Murjan 3",
      at: [-24.2, -510.6],
      turn: 3.7,
      parts: [block(42.4, 27.4, 98, { lattice: NS, belts: [62], long: TWIN })],
      crown: "glass",
      crest: [10, 28, 109],
    },
    {
      name: "Murjan 4",
      at: [19.8, -553.8],
      turn: -174.1,
      parts: [
        block(40.2, 11, 88, { belts: [44] }, [0, 14.6]),
        block(26, 33, 88, { belts: [44] }, [-0.2, -3.6]),
        block(
          23.3,
          29.6,
          136,
          { from: 80, lattice: ALL, belts: [118] },
          [-0.2, -5.2],
        ),
      ],
      crown: "glass",
      crest: [8, 30, 144, -0.2, -5.2],
    },
    {
      name: "Murjan 5",
      at: [103.3, -499.9],
      turn: -83.8,
      parts: [
        block(30.5, 23.6, 72, { long: STRIP }),
        block(26, 24, 152, { from: 60, lattice: NS }),
      ],
      crest: [22, 20, 158],
    },
    {
      name: "Murjan 6",
      at: [82.6, -456.4],
      turn: -49.4,
      parts: [
        block(31.6, 21, 153, { lattice: NS, belts: [70, 118], attic: true }),
        ...wings(31.6, 22.7, 146, 8),
      ],
      crest: [9, 23, 159],
    },
  ],
};

const SADAF: Group = {
  origin: [-160, -290],
  look: SAND,
  towers: [
    {
      name: "Sadaf 6",
      at: [-160.8, -367.4],
      turn: -31.1,
      parts: [
        block(42.4, 24, 162, { lattice: NS, belts: [70, 122], attic: true }),
        ...wings(42.4, 26, 152, 9),
      ],
      crest: [12, 26, 170],
    },
    {
      name: "Sadaf 7",
      at: [-115.1, -374.9],
      turn: 14.3,
      parts: [
        block(36.8, 26, 96, { belts: [48] }),
        block(28, 25, 160, { from: 88, lattice: NS, attic: true }, [-3, 0]),
      ],
      crest: [10, 26, 167, -3, 0],
    },
    {
      name: "Sadaf 8",
      at: [-53.1, -325.7],
      turn: 129.4,
      parts: [
        block(49.5, 30, 88, { long: TWIN, belts: [44] }),
        block(40, 42.6, 88, {}),
        block(31, 30, 175, {
          from: 80,
          lattice: ALL,
          belts: [130],
          attic: true,
        }),
      ],
      crest: [24, 24, 180],
    },
    {
      name: "Sadaf 5",
      at: [-211.3, -327.8],
      turn: -47,
      parts: [
        block(34.9, 23.2, 76, {}),
        block(31, 23.6, 155, { from: 66, lattice: NS, attic: true }, [-1.5, 0]),
      ],
      crest: [12, 24.4, 161, -1.5, 0],
    },
    {
      name: "Sadaf 4",
      at: [-239.6, -288.6],
      turn: 129.5,
      parts: [
        block(41.1, 24.6, 78, {}),
        block(35, 24, 154, { from: 70, lattice: NS, attic: true }, [-2, 0]),
      ],
      crest: [14, 25, 160, -2, 0],
    },
    {
      name: "Sadaf 1",
      at: [-173.2, -263.7],
      turn: 5.6,
      parts: [
        block(35.7, 23, 146, { lattice: NS, belts: [62, 112], attic: true }),
        ...wings(35.7, 24.9, 136, 8),
      ],
      crest: [9, 25, 152],
    },
    {
      name: "Sadaf 2",
      at: [-125.7, -277.2],
      turn: -36.4,
      parts: [
        block(34, 23.8, 64, {}),
        block(27, 23, 150, { from: 56, lattice: NS, attic: true }, [3, 0]),
      ],
      crest: [9, 24.4, 156, 3, 0],
    },
    {
      name: "Mövenpick Hotel",
      at: [-269.8, -246],
      turn: 41.4,
      parts: [block(49.1, 23.2, 96, { long: ["w", "w"], belts: [80] })],
      crown: "flat",
      louvred: [1, 3],
    },
    {
      name: "Sadaf 3",
      at: [-212.9, -206.7],
      turn: 158.6,
      parts: [block(35.4, 25.1, 92, { lattice: NS, belts: [54], attic: true })],
      crest: [10, 26, 98],
    },
  ],
};

const BAHAR: Group = {
  origin: [-410, 0],
  look: SAND,
  towers: [
    {
      name: "Bahar 5",
      at: [-369.5, -99.2],
      turn: -179.2,
      parts: [
        block(29.4, 20, 163, { lattice: NS, belts: [64, 118], attic: true }),
        ...wings(29.4, 22.1, 160, 7),
      ],
      crest: [9, 21, 169],
    },
    {
      name: "Bahar 4",
      at: [-410.7, -62.7],
      turn: 2.3,
      parts: [
        block(42.7, 21, 97, { lattice: NS, belts: [56], attic: true }),
        ...wings(42.7, 23.1, 94, 9),
      ],
      crown: "three",
      crest: [9, 21, 103],
    },
    {
      name: "Bahar 6",
      at: [-333.2, -59.7],
      turn: -84.9,
      parts: [
        block(42, 22, 116, {
          lattice: NS,
          belts: [74],
          long: ["l", "l", "g", "g", "l", "l"],
        }),
        ...wings(42, 24.3, 110, 8.5),
      ],
      crest: [11, 23, 122],
    },
    {
      name: "Hilton Dubai The Walk",
      at: [-461.8, -20.6],
      turn: 92.6,
      parts: [
        block(44.8, 24.5, 136, {
          belts: [70],
          long: ["l", "g", "g", "g", "l"],
        }),
        ...wings(44.8, 27.8, 134, 7.6),
        block(30, 26.6, 171, {
          from: 60,
          attic: true,
          lattice: NS,
          belts: [134],
          long: ["l", "g", "g", "g", "l"],
        }),
      ],
      crest: [11, 27, 175],
    },
    {
      name: "Sheraton The Walk",
      at: [-372.1, 30.1],
      turn: 96.2,
      parts: [
        block(51.9, 26, 128, { belts: [66] }),
        ...wings(51.9, 30.3, 118, 9),
        block(33, 28, 162, {
          from: 60,
          attic: true,
          lattice: NS,
          belts: [126],
        }),
      ],
      crest: [12, 29, 167],
    },
    {
      name: "Bahar 2",
      at: [-469.9, 45.8],
      turn: 4.5,
      parts: [
        block(30.9, 22, 116, { attic: true, lattice: NS, belts: [68] }),
        ...wings(30.9, 24, 112, 7.5),
      ],
      crest: [9, 23, 120],
    },
    {
      name: "Bahar 1",
      at: [-409.1, 84.7],
      turn: 131.1,
      parts: [
        block(50.6, 24.6, 150, { belts: [58, 104] }),
        ...wings(50.6, 28.9, 144, 9.5),
        block(31, 27, 173, {
          from: 60,
          attic: true,
          lattice: NS,
          belts: [148],
        }),
      ],
      crest: [12, 28, 179],
    },
  ],
};

const RIMAL: Group = {
  origin: [-600, 170],
  look: SAND,
  towers: [
    {
      name: "Rimal 2",
      at: [-546, 71.5],
      turn: -92.7,
      parts: [
        block(32.5, 22.4, 92, {}),
        block(28.5, 23, 157, {
          from: 60,
          attic: true,
          lattice: NS,
          belts: [120],
        }),
      ],
      crest: [10, 23.8, 163],
    },
    {
      name: "Rimal 3",
      at: [-554.1, 131.1],
      turn: 176.7,
      parts: [
        block(43.1, 9.4, 124, { belts: [62] }, [0, 17.9]),
        block(27, 36, 124, { belts: [62] }, [1, -4.6]),
        block(23, 38, 152, { from: 116, attic: true, lattice: ALL }, [1, -2]),
      ],
      crest: [9, 39, 160, 1, -2],
    },
    {
      name: "Rimal 1",
      at: [-468.5, 145.7],
      turn: -51.1,
      parts: [
        block(41.7, 39.4, 56, { long: TWIN }),
        block(34, 33, 124, { from: 48, lattice: ALL }),
        block(24, 24, 176, {
          from: 110,
          attic: true,
          lattice: ALL,
          belts: [148],
        }),
      ],
      crest: [9, 25, 183],
    },
    {
      name: "Rimal 4",
      at: [-605.2, 161],
      turn: 87.3,
      parts: [
        block(45.5, 37.2, 72, { long: TWIN }),
        block(37, 33, 101, { from: 60, lattice: NS }),
        block(27, 30, 139, { from: 90, attic: true, lattice: ALL }),
      ],
      crest: [10, 31, 146],
    },
    {
      name: "Rimal 5",
      at: [-666.5, 217.2],
      turn: 85.8,
      parts: [
        block(46.5, 32, 127, { long: TWIN, belts: [64] }),
        block(34, 42.9, 118, { lattice: NS }),
        block(28, 30, 155, { from: 116, attic: true, lattice: NS }),
      ],
      crest: [10, 31, 160],
    },
    {
      name: "Rimal 6",
      at: [-705, 253.2],
      turn: -2.8,
      parts: [
        block(37, 21, 143, { attic: true, lattice: NS, belts: [60, 110] }),
        ...wings(37, 22.9, 139, 8),
      ],
      crest: [11, 22, 147],
    },
    {
      name: "Sofitel Dubai Jumeirah Beach",
      at: [-742.1, 299.4],
      turn: -140.7,
      parts: [block(40.4, 19, 123, { long: ["w", "w"], belts: [14] })],
      crown: "flat",
      louvred: [0, 1, 2],
    },
  ],
};

const AMWAJ: Group = {
  origin: [-830, 410],
  look: PALE,
  towers: [
    {
      name: "Amwaj 1",
      at: [-775.2, 331.4],
      turn: -2.1,
      parts: [
        block(44.5, 25, 77, {}),
        block(34, 26.9, 90, { from: 0, lattice: NS }),
        block(25, 25, 103, { from: 80, attic: true }),
      ],
      crest: [9, 26, 108],
    },
    {
      name: "Amwaj 2",
      at: [-779.5, 391.9],
      turn: -93.2,
      parts: [
        block(32.2, 23, 96, { attic: true, lattice: NS, belts: [54] }),
        ...wings(32.2, 24.6, 88, 7.5),
      ],
      crest: [9, 24, 100],
    },
    {
      name: "Amwaj 5",
      at: [-862.2, 429.3],
      turn: 176.5,
      parts: [
        block(44.3, 9.3, 70, {}, [0, 12.8]),
        block(32, 26, 78, {}, [1.6, 0]),
        block(26.4, 30, 98, { attic: true, lattice: ALL }, [1.6, -1.5]),
      ],
      crest: [9, 31, 103, 1.6, -1.5],
    },
    {
      name: "Amwaj 3",
      at: [-799.3, 455.9],
      turn: 176.2,
      parts: [
        block(47.7, 29, 86, { long: TWIN }),
        ...wings(47.7, 33.7, 80, 8.5),
        block(31, 30, 134, {
          from: 40,
          attic: true,
          lattice: ALL,
          belts: [100],
        }),
      ],
      crest: [11, 31, 140],
    },
    {
      name: "Amwaj Rotana",
      at: [-882.9, 476.9],
      turn: -48.5,
      parts: [
        block(15.9, 23, 90, { lattice: [3] }, [-13.8, -11.4]),
        block(37.4, 10.6, 90, { lattice: [2] }, [3, 17.6]),
        block(14, 17, 90, {}, [-9, 5]),
      ],
      crest: [10, 10, 95, -12, 4],
    },
    {
      name: "Amwaj 4",
      at: [-813.4, 533.9],
      turn: 133.9,
      parts: [
        ...wings(51.8, 25.6, 104, 10.5),
        ...wings(37, 23, 155, 8.5, { from: 0 }),
        block(33, 19, 165, { attic: true, lattice: NS, belts: [104] }),
      ],
      crest: [11, 21, 171],
    },
  ],
};

const SHAMS: Group = {
  origin: [-950, 590],
  look: PALE,
  towers: [
    {
      name: "JA Ocean View Hotel",
      at: [-936.4, 527.3],
      turn: 40.4,
      parts: [
        block(47.5, 14.3, 90, { long: ["w", "w"] }, [-7.4, 16.6]),
        block(12.9, 32, 90, { long: ["w", "w"] }, [24.6, -7.8]),
        block(16, 14, 90, {}, [21, 10]),
      ],
      crest: [10, 12, 95, 18, 12],
      louvred: [2],
    },
    {
      name: "Shams 4",
      at: [-993.5, 562],
      turn: -137.8,
      parts: [
        block(29.9, 26, 122, { belts: [60] }, [-6.2, -12.4]),
        block(39.7, 26.9, 122, { belts: [60] }, [1.4, 12.5]),
        block(30, 38, 162, { from: 100, attic: true, lattice: ALL }, [0, 3]),
      ],
      crest: [11, 39, 168, 0, 3],
    },
    {
      name: "Shams 3",
      at: [-1007.5, 604.8],
      turn: -2.6,
      parts: [
        block(42, 7.5, 100, {}, [0, 25.4]),
        block(26.5, 41, 107, { attic: true, lattice: [1, 3] }, [-1, 1.5]),
        block(20, 10, 88, {}, [-1, -23]),
      ],
      crest: [9, 42, 112, -1, 1.5],
    },
    {
      name: "Shams 1",
      at: [-867.3, 586.9],
      turn: 41.1,
      parts: [
        block(43.2, 10.1, 144, { long: TWIN, belts: [74] }, [0, 18.9]),
        block(42.4, 9.9, 144, { long: TWIN, belts: [74] }, [0.3, -18.9]),
        block(28.5, 28, 144, {}, [-1.7, 0]),
        block(32, 40, 160, { from: 140, attic: true }, [-1, 0]),
        block(23, 41, 171, { from: 150, attic: true }, [-1, 0]),
      ],
      crest: [9, 42, 176, -1, 0],
    },
    {
      name: "Shams 2",
      at: [-934.3, 629.2],
      turn: 171.9,
      parts: [
        block(32, 22, 161, { attic: true, lattice: NS, belts: [68, 118] }),
        ...wings(32, 24.6, 156, 7.8),
      ],
      crest: [9, 23, 167],
    },
  ],
};

export const GROUPS = {
  Murjan: MURJAN,
  Sadaf: SADAF,
  Bahar: BAHAR,
  Rimal: RIMAL,
  Amwaj: AMWAJ,
  Shams: SHAMS,
};

/** Towers without a crest keep a plain roof with its machines. */
function crown(m: Model, look: Look, t: Tower) {
  const wall = paint(look.wall, 0.16);
  const trim = paint(look.trim, 0.16);
  const last = t.parts[t.parts.length - 1];
  const [cx, cz] = [(last.x[0] + last.x[1]) / 2, (last.z[0] + last.z[1]) / 2];
  const [w, d] = [last.x[1] - last.x[0], last.z[1] - last.z[0]];
  if (t.crown === "flat") {
    m.box([cx, last.to, cz], [w * 0.5, 3.2, d * 0.5], wall);
    return;
  }
  if (!t.crest) return;
  const [cw, cd, top, x = 0, z = 0] = t.crest;
  if (t.crown === "glass") {
    // Dark glass steps up from the corners towards the middle.
    const glass = facade("#1c2732", "#22384a", {
      pane: 1.6,
      storey: 1.7,
      band: 0.06,
      pier: 0.06,
      depth: 0.05,
    });
    const rise = top - last.to;
    for (const [k, h] of [
      [1, 0.42],
      [0.78, 0.72],
      [0.56, 1.02],
    ])
      m.solid(
        rect(w * k, d * (0.55 + 0.45 * k)).map(
          ([a, b]): Point => [a + cx, b + cz],
        ),
        last.to - 5 * (1 - h),
        last.to + rise * h,
        glass,
        paint("#26313b"),
      );
  }
  const from = last.to - 1;
  const middles = t.crown === "three" ? [-w / 2 + 5, 0, w / 2 - 5] : [0];
  for (const dx of middles) {
    m.box([x + dx, from, z], [cw, top - from - 0.9, cd], wall);
    m.box([x + dx, top - 1, z], [cw + 0.9, 1, cd + 0.9], trim);
    // Tall slits with screens in the middle block.
    for (const s of [0, Math.PI])
      side(m, s, cd / 2, () => {
        for (const u of [-1, 1])
          panel(
            m,
            (s ? -x - dx : x + dx) + u * cw * 0.22 - cw * 0.13,
            (s ? -x - dx : x + dx) + u * cw * 0.22 + cw * 0.13,
            from + 0.4,
            top - 1.6,
            0.06 + (s ? -z : z),
            paint("#5b4c37", 0.2),
          );
      });
  }
  if (t.crown) return;
  // Raised corners give the stepped outline against the sky.
  for (const u of [-1, 1])
    for (const v of [-1, 1])
      m.box(
        [cx + u * (w / 2 - 3.2), last.to - 0.2, cz + v * (d / 2 - 3)],
        [6.4, 1.9, 6],
        wall,
      );
}

/** Hotel fronts: one long balcony on every floor, dark behind it. */
function louvred(m: Model, look: Look, t: Tower, fine: boolean) {
  for (const q of t.parts)
    for (const k of t.louvred ?? []) {
      const turn = ([2, 1, 0, 3][k] * Math.PI) / 2;
      const [w, d] = [q.x[1] - q.x[0], q.z[1] - q.z[0]];
      const wide = k % 2 ? d : w;
      if (wide < 13) continue;
      m.at((q.x[0] + q.x[1]) / 2, 0, (q.z[0] + q.z[1]) / 2, 0, () =>
        side(m, turn, (k % 2 ? w : d) / 2, () => {
          const [y0, y1] = [18, q.to - 6];
          const rows = Math.round((y1 - y0) / 3.55);
          const h = (y1 - y0) / rows;
          const half = wide / 2 - 1.6;
          if (!fine) {
            panel(
              m,
              -half,
              half,
              y0,
              y1,
              0.12,
              facade(look.wall, "#23282d", {
                pane: 4.2,
                storey: Math.round(h * 20) / 20,
                band: 0.36,
                pier: 0.04,
                depth: 1.5,
              }),
            );
            return;
          }
          const f = new Faces();
          for (let r = 0; r < rows; r++) {
            const y = y0 + r * h;
            const line: Point[] = [
              [-half, 0.12],
              [-half, 1.1],
              [half, 1.1],
              [half, 0.12],
            ];
            f.slab(line, y, y + 0.28, true).rails(
              line,
              [y + 0.7, y + 1.1],
              0.1,
            );
          }
          f.into(m, paint(look.wall, 0.12), paint(look.trim, 0.12));
        }),
      );
    }
}

/** All towers of one group as one model around its origin. */
export function residence({ origin, look, towers }: Group) {
  const m = new Model(420);
  const build = (fine: boolean) => {
    m.fine = fine;
    for (const t of towers) {
      const own = t.look ?? look;
      m.at(
        t.at[0] - origin[0],
        0,
        t.at[1] - origin[1],
        (-t.turn * Math.PI) / 180,
        () => {
          if (!fine) {
            for (const q of t.parts) mass(m, own, q);
            crown(m, own, t);
          } else if (!t.louvred) for (const q of t.parts) massDetail(m, own, q);
          if (t.louvred) louvred(m, own, t, fine);
        },
      );
    }
    m.fine = false;
  };
  build(false);
  build(true);
  return dress(m.build());
}

/** Where each group stands on the map. */
export const RESIDENCE = Object.entries(GROUPS).map(([name, group]) => ({
  name: `${name}, Jumeirah Beach Residence`,
  at: [group.origin[0] + PLAN[0], group.origin[1] + PLAN[1]] as Point,
  build: () => residence(group),
}));

/** Ring of a tower outline grown a little, for the deck around it. */
export const footprints = ({ towers, origin }: Group) =>
  towers.map((t) => {
    const a = (t.turn * Math.PI) / 180;
    return t.parts.map((q) =>
      grow(
        [
          [q.x[0], q.z[0]],
          [q.x[1], q.z[0]],
          [q.x[1], q.z[1]],
          [q.x[0], q.z[1]],
        ],
        0.5,
      ).map(
        ([x, z]): Point => [
          t.at[0] - origin[0] + x * Math.cos(a) - z * Math.sin(a),
          t.at[1] - origin[1] + x * Math.sin(a) + z * Math.cos(a),
        ],
      ),
    );
  });
export type { Finish, Group };
