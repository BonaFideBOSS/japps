// MERCAN, the Turkish restaurant in its dark pavilion, with garden, slab and lamp.
// Part of the court of Jannah Place, after the same photographs and in the same frame
// as nasaq-jannah-court.ts.
import { goods, lamp, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { BLACK, CREAM, FRAME, GRANITE, ironLamp } from "./nasaq-jannah-kit";
import {
  chest,
  count,
  Faces,
  glazed,
  near,
  on,
  rod,
  type Street,
} from "./nasaq-kit";
import { net } from "./street-core";
import { plant } from "./street-green";
import { board, letters, roundSign } from "./street-signs";

/** The Turkish restaurant: dark front to the street, cream frames, tall panes. */
export function mercan(m: Street) {
  const [x0, x1, z0, z1] = [-12.3, -3.2, -9.4, -2.9];
  const [LOW, H] = [3.4, 4.48];
  const NIGHT = metal("#3a4150", 0.1);
  chest(m, [x0, x1], [LOW + 0.1, H - 0.05], [z0, z1 - 0.3], CREAM);
  chest(m, [x0, x1], [-0.3, 0.33], [z0, z1], paint("#5c5752"));
  m.box(
    [(x0 + x1) / 2, 0.33, -8.9],
    [x1 - x0 - 0.3, 3, 0.05],
    goods("#2c2622", "#a86a3c", 0.9, 0.7, 0.3, 0.5),
  );
  on(m, [x0, z1], [x1, z1], 0, (w) => {
    chest(m, [-0.1, w + 0.37], [LOW, H], [-0.4, 0.05], NIGHT);
    glazed(m, [0.05, w - 1, 0.45, LOW - 0.26], -0.05, [7, 1], {
      frame: "#ded5c2",
      glass: "#39444a",
      bar: 0.1,
      depth: 0.06,
    });
    chest(m, [0, w], [LOW - 0.26, LOW], [-0.12, 0.02], CREAM);
    chest(m, [w - 0.42, w], [0.33, LOW], [-0.12, 0.02], CREAM);
    glazed(m, [w - 1, w - 0.42, 0.45, LOW - 0.26], -0.05, [1, 1], {
      frame: "#ded5c2",
      glass: "#5d7780",
      bar: 0.08,
      depth: 0.05,
    });
    board(m, [0.98, 4.2, 0.05], 0, {
      w: 1.15,
      h: 0.84,
      deep: 0.06,
      color: "#2b313d",
      rim: "#f0efe9",
      rows: [
        { words: "MER", high: 0.29, font: "bold", color: "#f4f3ee" },
        { words: "CAN", high: 0.29, font: "bold", color: "#f4f3ee" },
      ],
    });
    letters(m, "TURKISH RESTAURANT", [3.9, 4.02, 0.06], 0, {
      high: 0.52,
      wide: 3.95,
      font: "narrow",
      color: "#f4f3ee",
      deep: 0.08,
      light: "front",
      strong: 0.7,
    });
    letters(m, "مطعم ميركان", [8.55, 3.68, 0.052], 0, {
      high: 0.17,
      wide: 0.8,
      color: "#e9e8e2",
    });
  });
  // Round sign at its far end, over the pavement.
  roundSign(m, [-12.2, 3.13, -2.86], 0, {
    r: 0.5,
    deep: 0.08,
    color: "#f3f4f1",
    rim: "#2b5fa3",
    blade: true,
    lit: true,
    rows: [
      { words: "MERCAN", high: 0.17, font: "bold", color: "#2b5fa3" },
      { words: "TURKISH", high: 0.18, font: "bold", color: "#33363a" },
      { words: "CUISINE", high: 0.12, font: "bold", color: "#2b5fa3" },
    ],
  });
  // Side to the court: cream fascia, four tall panes, black spots under it.
  on(m, [x1, z1], [x1, z0], 0, (w) => {
    chest(m, [0.02, w + 0.05], [LOW - 0.01, H + 0.01], [-0.35, 0.36], CREAM);
    chest(m, [0, w], [LOW - 0.24, LOW], [-0.12, 0.03], CREAM);
    for (const [a, b] of [
      [0.36, 1.84],
      [1.98, 3.55],
      [3.65, 5.2],
      [5.42, 6.42],
    ])
      glazed(m, [a, b, 0.36, LOW - 0.24], -0.05, [1, 1], {
        frame: "#e2d9c7",
        glass: "#3a454b",
        bar: 0.07,
        depth: 0.06,
      });
    for (const [a, b] of [
      [0, 0.36],
      [1.84, 1.98],
      [3.55, 3.65],
      [5.2, 5.42],
      [6.42, w],
    ])
      chest(m, [a, b], [-0.3, LOW - 0.24], [-0.2, 0.03], CREAM);
    // A bench in green-blue behind the glass.
    chest(m, [0.4, 6.4], [0.36, 1.15], [-0.6, -0.3], paint("#5f8f98", 0.05));
    near(m, () => {
      for (const x of [0.12, 0.3, 2, 3.68, 4.7, 5.22]) {
        m.box([x, LOW - 0.34, 0.1], [0.13, 0.26, 0.13], paint("#1c1d1f"));
        m.box([x, LOW - 0.35, 0.1], [0.09, 0.012, 0.09], lamp("#ffcf87", 0.8));
      }
    });
    // Two cooling boxes in a cage of white wire, on the grass before the glass.
    for (const x of [1.05, 2.6]) {
      chest(
        m,
        [x - 0.62, x + 0.62],
        [0.08, 1.1],
        [0.14, 0.62],
        paint("#c9c6bd"),
      );
      const fan = new Faces();
      for (const i of count(0, 7)) {
        const [a, b] = [(i * Math.PI) / 4, ((i + 1) * Math.PI) / 4];
        const at = (t: number): Vec => [
          x - 0.14 + Math.cos(t) * 0.38,
          0.6 + Math.sin(t) * 0.38,
          0.63,
        ];
        fan.quad([x - 0.14, 0.6, 0.63], at(a), at((a + b) / 2), at(b));
      }
      fan.into(m, paint("#8f8d86"));
    }
    const [a, b, top, out] = [0.28, 3.45, 1.2, 0.78];
    // Threads that cross on the slant, a fine veil of them from further away.
    const wire = { hex: "#f1eee6", size: 0.09, body: 0.75 };
    for (const [p, q] of [
      [
        [a, out],
        [b, out],
      ],
      [
        [a, 0.05],
        [a, out],
      ],
      [
        [b, out],
        [b, 0.05],
      ],
    ] as Point[][]) {
      net(
        m,
        [
          [p[0], 0.06, p[1]],
          [q[0], 0.06, q[1]],
          [q[0], top, q[1]],
          [p[0], top, p[1]],
        ],
        { ...wire, body: 0.4 },
      );
      near(m, () => {
        const f = new Faces();
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const high = top - 0.06;
        const at = (s: number, y: number): Vec => [
          p[0] + ((q[0] - p[0]) * s) / l,
          0.06 + y,
          p[1] + ((q[1] - p[1]) * s) / l,
        ];
        for (let s = -high; s < l; s += 0.1) {
          const [s0, s1] = [Math.max(s, 0), Math.min(s + high, l)];
          if (s1 - s0 < 0.05) continue;
          const w = 0.012;
          f.quad(
            at(s0, s0 - s),
            at(s0, s0 - s + w),
            at(s1, s1 - s + w),
            at(s1, s1 - s),
          );
          f.quad(
            at(s1, s1 - s),
            at(s1, s1 - s + w),
            at(s0, s0 - s + w),
            at(s0, s0 - s),
          );
          f.quad(
            at(s0, high - (s0 - s)),
            at(s0, high - (s0 - s) + w),
            at(s1, high - (s1 - s) + w),
            at(s1, high - (s1 - s)),
          );
        }
        f.into(m, FRAME);
      });
    }
    chest(
      m,
      [a - 0.03, b + 0.03],
      [top, top + 0.05],
      [0.05, out + 0.03],
      FRAME,
    );
    for (const x of [a, (a + b) / 2, b])
      chest(
        m,
        [x - 0.025, x + 0.025],
        [0, top],
        [out - 0.02, out + 0.03],
        FRAME,
      );
    chest(m, [a, b], [0.3, 0.34], [out, out + 0.02], FRAME);
    chest(
      m,
      [a - 0.1, b + 0.1],
      [-0.3, 0.06],
      [0, out + 0.1],
      paint("#a39d92"),
    );
  });
  // Print on the wall of the hotel behind it: sky, an orange sun, a white city.
  const wall = -14.2;
  const flat = (
    [a, b]: Point,
    [p, q]: Point,
    look: ReturnType<typeof paint>,
    z = 0,
  ) => chest(m, [a, b], [p, q], [wall - 0.1, wall + z], look);
  flat([-6.4, -2.36], [3.28, 4.72], paint("#4a78bd", 0.24));
  flat([-6.4, -2.36], [1.9, 3.28], paint("#2f6db4", 0.24));
  flat([-6.4, -2.36], [0.36, 1.9], paint("#e6e5e0", 0.2));
  const pale = "#dfe9f2";
  letters(m, "مطعم", [-2.93, 4.25, wall + 0.01], 0, {
    high: 0.27,
    color: pale,
  });
  letters(m, "ميركان", [-2.94, 3.93, wall + 0.01], 0, {
    high: 0.28,
    color: pale,
  });
  letters(m, "MERCAN", [-4.37, 3.66, wall + 0.01], 0, {
    high: 0.19,
    wide: 0.95,
    font: "bold",
    color: "#f0f2f2",
  });
  letters(m, "TURKISH STREET FOOD", [-4.37, 3.5, wall + 0.01], 0, {
    high: 0.07,
    wide: 0.95,
    color: "#f0f2f2",
  });
  near(m, () => {
    const curl = paint("#c9502f", 0.24);
    for (const s of [-1, 1])
      rod(
        m,
        [
          ...[-4.2, 3.84, wall + 0.02],
          ...[-4.2 + s * 0.2, 3.95, wall + 0.02],
          ...[-4.2 + s * 0.12, 4.2, wall + 0.02],
          ...[-4.2 + s * 0.16, 4.44, wall + 0.02],
          ...[-4.2 + s * 0.04, 4.52, wall + 0.02],
        ],
        0.016,
        curl,
        4,
      );
    const sun = new Faces();
    for (const i of count(0, 9)) {
      const [a, b] = [(i * Math.PI) / 5, ((i + 1) * Math.PI) / 5];
      const at = (t: number): Vec => [
        -3.8 + Math.cos(t) * 0.5,
        2.24 + Math.sin(t) * 0.5,
        wall + 0.008,
      ];
      sun.quad([-3.8, 2.24, wall + 0.008], at(a), at((a + b) / 2), at(b));
    }
    sun.into(m, paint("#e0722c", 0.24));
    // The tower, and roofs in front of the sky.
    const ink = paint("#3d5672", 0.1);
    m.box(
      [-4.34, 1.4, wall + 0.012],
      [0.32, 0.95, 0.012],
      paint("#c9ced3", 0.2),
    );
    m.box([-4.34, 2.35, wall + 0.012], [0.4, 0.1, 0.012], ink);
    m.box([-4.34, 2.45, wall + 0.012], [0.24, 0.24, 0.012], ink);
    m.box([-4.34, 2.69, wall + 0.012], [0.1, 0.3, 0.012], ink);
    for (const i of count(0, 14))
      m.box(
        [-6.2 + i * 0.27, 1.86, wall + 0.01],
        [0.21, 0.1 + ((i * 7) % 4) * 0.05, 0.012],
        paint(i % 2 ? "#dfe2e2" : "#b9c3cc", 0.2),
      );
  });
  // Before the doors: two steps of green carpet, one of polished stone.
  chest(m, [-7.3, -5.7], [-0.3, 0.17], [-2.5, -1.6], paint("#2f6b45", 0.04));
  chest(m, [-8.6, -6.2], [-0.3, 0.05], [-1.6, -1.25], paint("#2f6b45", 0.04));
  chest(m, [-7.4, -5.8], [-0.3, 0.33], [-2.9, -2.02], GRANITE);
  chest(m, [-9.2, -7.4], [-0.3, 0.17], [-2.9, -2], paint("#3d3f41", 0.05));
  chest(m, [-5.7, -3.3], [-0.3, 0.12], [-2.9, -1.6], paint("#5c5f60", 0.03));
  // The black slab with its round vents, across the way.
  chest(m, [-3.9, -3.65], [0, 2.53], [-2.88, -2.02], BLACK);
  near(m, () => {
    for (const z of [-2.68, -2.2])
      m.at(-3.65, 2.02, z, Math.PI / 2, () =>
        roundSign(m, [0, 0, 0], 0, {
          r: 0.14,
          deep: 0.015,
          color: "#3a3b3d",
          rim: "#565759",
          rows: [],
        }),
      );
  });
  chest(m, [-2.85, -2.12], [-0.3, 0.3], [-2.45, -1.68], paint("#4f5254", 0.06));
  ironLamp(m, [-2.45, 0.3, -2.02], 2);
  // Long grass that nobody cuts.
  for (const [x, z, w] of [
    [-1.9, -2.6, 1],
    [-1.1, -3.4, 1.1],
    [-1.7, -6.6, 0.9],
    [-1.4, -10.6, 1.1],
  ])
    plant(m, [x, 0.02, z], "grass", {
      wide: w,
      high: 0.26,
      green: "olive",
      seed: x * 9 + z,
    });
  // Pots, a shrub that climbs at the corner, an easel with the card.
  // Uncut grass runs over the edges of the stones.
  for (const i of count(0, 13)) {
    const [x, z] = [
      -0.7 - ((i * 37) % 23) * 0.13,
      -1.9 - ((i * 53) % 29) * 0.13,
    ];
    plant(m, [x, 0.02, z], "grass", {
      wide: 0.75,
      high: 0.26 + (i % 3) * 0.07,
      green: i % 2 ? "box" : "olive",
      seed: i,
    });
  }
  plant(m, [-2.75, 0.05, -2.95], "bush", {
    wide: 0.85,
    high: 1.75,
    green: "lime",
    seed: 4,
  });
  for (const [x, z, kind, hex, high] of [
    [-3, -7.3, "areca", "#d9d3c6", 1.5],
    [-2.5, -7.9, "grass", "#3f8296", 0.9],
    [-2.2, -8.7, "paradise", "#8a4a35", 0.9],
  ] as [number, number, "areca" | "grass" | "paradise", string, number][]) {
    m.bar(
      [
        [x, 0.04, z],
        [x, 0.5, z],
      ],
      0.17,
      paint(hex, 0.12),
      9,
      0.23,
    );
    plant(m, [x, 0.46, z], kind, { wide: high, high, seed: x * 7 });
  }
  near(m, () => {
    m.at(-2.5, 0, -7.3, 0.6, () => {
      for (const s of [-0.26, 0.26])
        rod(m, [s, 0, 0.1, s * 0.8, 1.35, -0.12], 0.018, paint("#a67c4e"), 4);
      board(m, [0, 0.82, 0.02], 0, {
        w: 0.52,
        h: 0.86,
        deep: 0.02,
        color: "#1f2022",
        rows: [],
      });
    });
  });
}
