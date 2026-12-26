// Small houses at the western end of Al Seba Street: the white substation beside the car
// park, and between Al Husn and the green tower a pale low block behind a tan wall. After
// photographs from the street, December 2026.
import { louvres, metal, paint, tile } from "./coat";
import type { Point } from "./kit";
import { paving } from "./seba-plan";
import { drumBin, louvreDoors } from "./seba-things";
import { type Front, onWall, type Rect } from "./seba-walls";
import { plant } from "./street-green";
import { type Street, shade } from "./street-kit";
import { near, rod } from "./street-shapes";
import { notice, trafficSign } from "./street-signs";

type To = (p: Point) => Point;

const WHITE = paint("#d6d3ca", 0.05);
const PALE = paint("#cfcabd", 0.05);
const TAN = paint("#c0a088", 0.04);

/** White house of the transformers: louvre doors to the street and to the drive. */
export function substation(m: Street, to: To) {
  const ring: Point[] = [
    [-1067.8, 945.8],
    [-1074.2, 944.1],
    [-1077.1, 955],
    [-1070.7, 956.7],
  ];
  const y = paving(-1066, 950) - 0.1;
  const p = ring.map(to);
  const high = 5.3;
  const sides = (i: number, build: (f: Front) => void) =>
    onWall(
      m,
      p[i],
      p[(i + 1) % 4],
      (f) => {
        f.wall([0, -0.4, f.wide, high], WHITE);
        f.box(
          [-0.06, high - 0.02, f.wide + 0.06, high + 0.1],
          [-0.25, 0.05],
          WHITE,
        );
        f.box([0, 0, f.wide, 0.24], [0, 0.03], paint("#8f8c86", 0.03));
        build(f);
      },
      y,
    );
  sides(0, (f) => {
    louvreDoors(m, [f.wide * 0.52, 0.06, 0.03], 0, [3.1, 2.55], 4, "#c9c6bd");
    near(m, () => notice(m, "danger", [f.wide - 0.6, 1.8, 0.03], 0));
  });
  sides(1, () => {});
  sides(2, () => {});
  sides(3, (f) => {
    louvreDoors(m, [f.wide - 3.4, 0.06, 0.03], 0, [3.4, 3], 4, "#dcdad4");
    louvreDoors(m, [f.wide - 7.6, 0.06, 0.03], 0, [2.4, 2.6], 2, "#dcdad4");
    // Black rail along the drive before the doors.
    const iron = metal("#26282a", 0.03);
    near(m, () => {
      for (const v of [0.5, 0.95]) rod(m, [0.6, v, 2, 8, v, 2], 0.022, iron, 5);
      for (let x = 0.6; x < 8.1; x += 1.48)
        rod(m, [x, 0, 2, x, 0.95, 2], 0.022, iron, 5);
    });
  });
  m.plate({ y: y + high - 0.1, p }, paint("#bdb9ae"));
  // Blue round sign on its post and a slatted bin at the corner before the recess.
  {
    const [u, w] = to([-1060.2, 944.8]);
    trafficSign(m, "keep-right", [u, y + 0.08, w], 1.2, {
      high: 2.5,
      size: 0.6,
    });
    const [b, d] = to([-1061.4, 944.6]);
    drumBin(m, [b, y + 0.08, d], 0.3);
  }
  // Kerb in yellow and black round the fenced recess.
  const list: Point[] = [
    [-1058.3, 948.2],
    [-1061.3, 947.95],
    [-1064.1, 947.6],
    [-1066.6, 947.7],
  ];
  for (let i = 1; i < list.length; i++) {
    const [a, b] = [to(list[i - 1]), to(list[i])];
    for (let k = 0; k < 6; k++) {
      const t = (k + 0.5) / 6;
      m.at(
        a[0] + (b[0] - a[0]) * t,
        y,
        a[1] + (b[1] - a[1]) * t,
        Math.atan2(a[1] - b[1], b[0] - a[0]),
        () =>
          m.box(
            [0, 0, 0],
            [Math.hypot(b[0] - a[0], b[1] - a[1]) / 6, 0.2, 0.2],
            paint(k % 2 ? "#1d1d1f" : "#d9b21f", 0.05),
          ),
      );
    }
  }
}

/** Dark walled yard west of the white house, and the low dark house behind both. */
export function darkYard(m: Street, to: To) {
  const y = paving(-1074, 945) - 0.1;
  const grey = paint("#5f646b", 0.03);
  const cap = paint("#71767c", 0.04);
  const wall: [Point, Point][] = [
    [
      [-1088.2, 958.9],
      [-1084.7, 942.6],
    ],
    [
      [-1084.7, 942.6],
      [-1078.5, 943.8],
    ],
    [
      [-1078.5, 943.8],
      [-1074.2, 944.1],
    ],
  ];
  // Both faces, the street seen from outside, the yard from within.
  for (const [i, [a, b]] of wall.entries())
    onWall(
      m,
      to(b),
      to(a),
      (f) => {
        const w = f.wide;
        f.box([0, -0.3, w, 2.42], [0, 0.22], grey);
        f.box([-0.03, 2.42, w + 0.03, 2.5], [-0.04, 0.26], cap);
        if (!i) return;
        near(m, () => {
          const iron = metal("#1f2123", 0.03);
          for (const v of [0.42, 0.62])
            rod(m, [0.2, v, 0.34, w - 0.2, v, 0.34], 0.04, iron, 5);
        });
        if (i > 1) return;
        near(m, () =>
          m.box([w * 0.72, 1.7, 0.23], [0.3, 0.5, 0.01], paint("#c9cdd0", 0.1)),
        );
      },
      y,
    );
  const [x, z] = to([-1063.9, 974]);
  const turn = Math.atan2(-6.1, 21.4);
  const dark = paint("#4d5157", 0.03);
  m.at(x, y, z, turn, () => {
    m.box([0, -0.3, 0], [24.6, 7.2, 17], dark);
    m.box([0, 6.9, 0], [25, 0.25, 17.4], cap);
    m.box([-6, 7.1, 1], [9, 2.2, 8], paint("#c9c7c0", 0.04));
    // Screens of black slats before it under a dark pergola.
    m.box([-2, -0.3, 10.2], [21, 6, 0.16], louvres("#3f4247", 0.22, 0.45));
    m.box([-2, 5.7, 9.4], [21.4, 0.2, 2], paint("#3a3735", 0.03));
    for (let i = 0; i < 8; i++)
      m.box(
        [-11 + i * 2.6, 5.9, 9.4],
        [0.12, 0.16, 2.2],
        paint("#3a3735", 0.03),
      );
  });
  // White flat roof over glass towards the car park, west of the dark house.
  const [u, w] = to([-1083.7, 972.2]);
  m.at(u, y, w, turn, () => {
    m.box([0, 6, 0], [12.6, 0.7, 13], WHITE);
    m.box([0, -0.3, -0.6], [11, 6.3, 10.6], tile("#23282c", 0));
    for (const s of [-5.6, -1.9, 1.9, 5.6])
      m.box([s, -0.3, 5.9], [0.4, 6.4, 0.4], WHITE);
  });
}

/** Pale block, tan wall and the steps at the western door of Al Husn. */
export function westernEnd(m: Street, to: To) {
  const y = paving(-1143, 902) - 0.05;
  const a: Point = [-1149.4, 897.7];
  const b: Point = [-1140.6, 900.3];
  const c: Point = [-1136.8, 887.3];
  const slits: Rect[] = [
    [1.4, 1.2, 1.9, 5.4],
    [3, 1.2, 3.5, 5.4],
    [5.4, 3.4, 6.6, 5],
  ];
  onWall(
    m,
    to(a),
    to(b),
    (f) => {
      f.wall([0, -0.4, f.wide, 7], PALE, slits);
      for (const r of slits)
        f.window(r, PALE, { deep: 0.2, glass: "#3b4a50", frame: "#5b5f61" });
    },
    y,
  );
  onWall(m, to(b), to(c), (f) => f.wall([0, -0.4, f.wide, 7], PALE), y);
  m.plate(
    { y: y + 6.7, p: [a, b, c, [-1145.6, 884.7] as Point].map(to) },
    paint("#b8b3a7"),
  );
  // Tan wall towards the pavement, open beside the steps.
  for (const [p, q, high] of [
    [[-1158, 897.5], [-1141.4, 902.5], 2.5],
    [[-1141.4, 902.5], [-1140.4, 899.3], 2.5],
  ] as [Point, Point, number][])
    onWall(
      m,
      to(p),
      to(q),
      (f) => {
        f.box([0, -0.4, f.wide, high], [-0.25, 0], TAN);
        f.box([-0.04, high, f.wide + 0.04, high + 0.08], [-0.3, 0.04], TAN);
      },
      y,
    );
  onWall(
    m,
    to([-1141.2, 902.9]),
    to([-1136.6, 904.3]),
    (f) => {
      const slab = tile("#54585c", 0.02);
      for (let i = 0; i < 5; i++)
        m.box(
          [1.9, -0.1, 0.2 + (4 - i) * 0.32],
          [2.9, 0.1 + 0.16 * (i + 1), 0.34],
          slab,
        );
      m.box([1.9, -0.1, -1], [2.9, 0.9, 2], slab);
      for (const x of [0.2, 3.8]) {
        m.box([x, -0.1, 0.5], [0.9, 1.05, 2.2], slab);
        const at: [number, number, number] = [x, 0.92, 0.6];
        if (x > 1) plant(m, at, "bush", { wide: 0.9, high: 0.5 });
      }
      near(m, () => {
        const steel = metal("#b9bcbc", 0.08);
        for (const v of [1.3, 1.75])
          rod(m, [0.5, v, -0.6, 3.4, v, -0.6], 0.02, steel, 5);
        for (const x of [0.5, 1.5, 2.5, 3.4])
          rod(m, [x, 0.8, -0.6, x, 1.75, -0.6], 0.02, steel, 5);
      });
      m.box(
        [f.wide * 0.42, 0, -2.2],
        [1.6, 3, 0.1],
        louvres("#8f9296", 0.3, 0.3),
      );
      shade(m, [1.9, 0, 0.8], 4.4, 2.4);
    },
    y,
  );
}
