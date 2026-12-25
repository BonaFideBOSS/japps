// Small houses at the western end of Al Seba Street: the white substation beside the car
// park, and between Al Husn and the green tower a pale low block behind a tan wall. After
// photographs from the street, December 2026.
import { louvres, metal, paint, tile } from "./coat";
import type { Point } from "./kit";
import { paving } from "./seba-plan";
import { louvreDoors } from "./seba-things";
import { type Front, onWall, type Rect } from "./seba-walls";
import { plant } from "./street-green";
import { type Street, shade } from "./street-kit";
import { near, rod } from "./street-shapes";
import { notice } from "./street-signs";

type To = (p: Point) => Point;

const WHITE = paint("#d6d3ca", 0.05);
const PALE = paint("#cfcabd", 0.05);
const TAN = paint("#c0a088", 0.04);

/** White house of the transformers: louvre doors to the street and to the drive. */
export function substation(m: Street, to: To) {
  const ring: Point[] = [
    [-1062.5, 947.2],
    [-1068.9, 945.5],
    [-1071.8, 956.4],
    [-1065.4, 958.1],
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
  // Kerb in yellow and black where cars turn in.
  const list: Point[] = [
    [-1053, 949.6],
    [-1056, 949.35],
    [-1058.8, 949],
    [-1061.3, 949.1],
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

/** Pale block, tan wall and the steps at the western door of Al Husn. */
export function westernEnd(m: Street, to: To) {
  const y = paving(-1143, 902) - 0.05;
  const a: Point = [-1149.4, 896.8];
  const b: Point = [-1140.6, 899.4];
  const c: Point = [-1136.8, 886.4];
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
    { y: y + 6.7, p: [a, b, c, [-1145.6, 883.8] as Point].map(to) },
    paint("#b8b3a7"),
  );
  // Tan wall towards the pavement, open beside the steps.
  for (const [p, q, high] of [
    [[-1158, 896.6], [-1141.4, 901.6], 2.5],
    [[-1141.4, 901.6], [-1140.4, 898.4], 2.5],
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
    to([-1141.2, 902]),
    to([-1136.6, 903.4]),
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
