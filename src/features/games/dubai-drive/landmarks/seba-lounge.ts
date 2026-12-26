// The low lounge of Signature at the foot of Jannah: one storey of pinkish plaster in a
// soft bow with its white sign box, sandstone blocks towards the drive, a glass rail on
// the roof, tubs and rope posts. After photographs from the street, December 2026.
import { type Finish, metal, paint } from "./coat";
import type { Point } from "./kit";
import { glassRail } from "./seba-balcony";
import { paving } from "./seba-plan";
import { alongCurve, type Front, hung, onWall } from "./seba-walls";
import { plant, potted } from "./street-green";
import { type Street, shade } from "./street-kit";
import { block, faces, near, rod } from "./street-shapes";
import { letters } from "./street-signs";

type To = (p: Point) => Point;

export const LILAC = paint("#87848a", 0.04);
/** Rough blocks in courses, every second one half a block further. */
const ashlar = (hex: string, w: number, h: number): Finish => {
  const f = hung(hex, w, h, 0.03);
  return { ...f, grid: [f.grid?.[0] ?? 0, f.grid?.[1] ?? 0, 0, 0] };
};
const STONE = ashlar("#a5844f", 0.95, 0.42);
const HIGH = 4.1;

/** Sandstone side towards the drive, x from the corner with the plaster. */
function sandstone(f: Front) {
  const { m } = f;
  const w = f.wide;
  f.wall([0, -0.4, w, HIGH], STONE);
  // Lower ledge in front with a walled-up door under a pale lintel.
  f.box([0.1, -0.4, 4.4, 2.75], [0, 0.42], STONE);
  f.box([1.2, 0, 2.7, 1.95], [0.42, 0.44], paint("#8a7348", 0.03));
  f.box([1, 1.95, 2.9, 2.15], [0.42, 0.52], paint("#c4b8a2", 0.05));
  // Smooth panel under a white trough of plants, a pier of blocks beside it.
  f.box([4.4, -0.4, w - 0.9, 3.05], [0, 0.6], paint("#8d8268", 0.03));
  f.box([w - 0.9, -0.4, w, 3.3], [0, 0.78], STONE);
  f.box([3.6, 3.05, w - 0.7, 3.5], [0.1, 0.95], paint("#d6cdbd", 0.06));
  for (let x = 4.4; x < w - 1; x += 0.9)
    plant(m, [x, 3.45, 0.55], "bush", { wide: 0.75, high: 0.4 });
}

/** Plaster in a bow towards the street; `from` counts from its far end. */
function plaster(f: Front) {
  f.wall([0, -0.4, f.wide, HIGH], LILAC);
}

export function lounge(m: Street, to: To) {
  const y = paving(-894, 1028) - 0.12;
  // From the far end along the street to the corner, then along the drive.
  const bow: Point[] = [
    [-906.7, 1025.5],
    [-903.5, 1026.6],
    [-900.3, 1027.3],
    [-897.1, 1027.7],
    [-894, 1027.7],
    [-891.1, 1027.3],
  ];
  const end: Point = [-892.2, 1014.6];
  const back: Point[] = [
    [-895.4, 1008.4],
    [-901, 1011.6],
    [-909.2, 1021.4],
  ];
  alongCurve(m, bow.map(to), plaster, y);
  onWall(m, to(bow[5]), to(end), sandstone, y);
  for (const [a, b] of [
    [end, back[0]],
    [back[2], bow[0]],
  ])
    onWall(m, to(a), to(b), plaster, y);
  m.plate({ y: y + HIGH, p: [...bow, end, ...back].map(to) }, paint("#a59d95"));
  // Glass on the edge of the roof.
  onWall(
    m,
    to(bow[5]),
    to(end),
    (f) =>
      glassRail(
        f,
        [
          [0, 0],
          [f.wide, 0],
        ],
        HIGH,
        { high: 0.5, hex: "#b9d2cc", back: 0.1 },
      ),
    y,
  );
  alongCurve(
    m,
    bow.map(to),
    (f) =>
      glassRail(
        f,
        [
          [0, 0],
          [f.wide, 0],
        ],
        HIGH,
        { high: 0.5, hex: "#b9d2cc", back: 0.1 },
      ),
    y,
  );
  // Sign box with the name in blue, and the window beside it.
  onWall(
    m,
    to([-900.3, 1027.32]),
    to([-891.1, 1027.34]),
    (f) => {
      const { m } = f;
      const white = paint("#dcd6d2", 0.12);
      f.box([0.6, 2.05, 5.4, 3.3], [0, 0.95], white);
      letters(m, "سيجنتشر", [3.4, 2.62, 0.96], 0, {
        high: 0.52,
        color: "#5a5aa8",
        side: "#8d8fc4",
        deep: 0.05,
        light: "back",
        glow: "#dfe2ff",
        wide: 3.3,
      });
      f.window([6.4, 0.75, 7.6, 2.55], LILAC, {
        deep: 0.02,
        glass: "#3a4a4e",
        frame: "#b9bcae",
        rows: [0.62],
      });
      near(m, () => {
        block(m, [8.5, 1.4, 0.06], [0.42, 0.3, 0.12], paint("#8b8283"));
        faces(
          m,
          [
            [8.2, 3.95, 0],
            [8.9, 3.95, 0],
            [8.9, 3.85, 0.6],
            [8.2, 3.85, 0.6],
          ],
          paint("#8f7f6a"),
        );
      });
    },
    y,
  );
  things(m, to);
}

/** Tubs along the walls and posts with ropes along the drive. */
function things(m: Street, to: To) {
  const steel = metal("#c9cac8", 0.06);
  const posts: Point[] = [
    [-888.8, 1031],
    [-887.4, 1030.2],
    [-886, 1029.4],
    [-884.8, 1028.4],
    [-884, 1027.2],
    [-883.6, 1025.8],
  ];
  const tops = posts.map((p) => {
    const [x, z] = to(p);
    const y = paving(...p) - 0.06;
    near(m, () => {
      rod(m, [x, y, z, x, y + 0.95, z], 0.028, steel, 6);
      m.box([x, y, z], [0.34, 0.03, 0.34], steel);
    });
    shade(m, [x, y, z], 0.3, 0.3, 0, { round: true });
    return [x, y + 0.88, z] as const;
  });
  near(m, () => {
    for (let i = 1; i < tops.length; i++) {
      const [a, b] = [tops[i - 1], tops[i]];
      rod(
        m,
        [0, 0.25, 0.5, 0.75, 1].map((t): [number, number, number] => [
          a[0] + (b[0] - a[0]) * t,
          a[1] - Math.sin(t * Math.PI) * 0.22,
          a[2] + (b[2] - a[2]) * t,
        ]),
        0.016,
        paint("#6e2a2c"),
        4,
      );
    }
  });
  for (const [x, z, plant, wide, high, color] of [
    [-893.2, 1029.6, "bush", 0.55, 0.45, "#2b2b2c"],
    [-891.6, 1029.7, "flax", 0.7, 0.55, "#1f2021"],
    [-889.7, 1029, "bush", 0.62, 1.05, "#b9924a"],
    [-889.3, 1026.6, "bush", 0.7, 0.5, "#2b2b2c"],
    [-889.5, 1024.6, "flax", 0.8, 0.5, "#26282a"],
    [-889.7, 1022.6, "bush", 0.7, 0.45, "#e2e0da"],
    [-889.9, 1020.6, "flax", 0.8, 0.5, "#26282a"],
    [-890.1, 1018.6, "bush", 0.7, 0.45, "#e2e0da"],
    [-890.4, 1016.4, "bush", 0.9, 0.5, "#2b2b2c"],
  ] as const) {
    const [u, w] = to([x, z]);
    potted(m, [u, paving(x, z) - 0.06, w], {
      plant,
      wide,
      high,
      color,
      grows: { wide: wide * 1.7, high: plant === "flax" ? 0.9 : 1.1 },
    });
  }
}
