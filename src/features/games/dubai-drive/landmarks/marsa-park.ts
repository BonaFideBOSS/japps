// The walled car park beside Marina Diamond 2: a wall with iron bows on it, lamps
// on its pillars, sun roofs of white cloth, the vent box at the corner of the
// house; and the signs beside the track of the tram further west. After
// photographs from the street, December 2026.
import { louvres, metal, paint } from "./coat";
import type { Point } from "./kit";
import { before, hung } from "./marsa-kit";
import { lie } from "./marsa-line";
import { warnings } from "./marsa-street";
import { near as close, type Street } from "./street-kit";
import { shape } from "./street-signs";

type To = (p: Point) => Point;
const RENDER = "#d3c9b8";

/** Wall 1.5 m high with pillars every five metres and iron bows between them. */
function fencedWall(m: Street, a: Point, b: Point) {
  const wall = hung(RENDER, 4, 1.6, 1, 0.1);
  const iron = paint("#1f2022", 0.06);
  before(m, a, b, (l) => {
    const n = Math.max(1, Math.round(l / 5));
    const w = l / n;
    m.box([l / 2, -0.3, 0], [l, 1.75, 0.22], wall);
    m.box([l / 2, 1.45, 0], [l, 0.07, 0.3], paint("#e0d8c8", 0.1));
    for (let i = 0; i <= n; i++) {
      const x = i * w;
      m.box([x, -0.3, 0], [0.46, 2.15, 0.46], wall);
      m.box([x, 1.85, 0], [0.56, 0.08, 0.56], paint("#e0d8c8", 0.1));
      m.box([x, 1.93, 0], [0.17, 0.26, 0.17], paint("#2a2b2d", 0.05));
      if (i === n) continue;
      close(m, () => {
        // Bars under a bow that hangs between the pillars, golden tips on top.
        const top = (u: number) => 2.32 - 0.34 * Math.sin(Math.PI * u);
        const bars = Math.round((w - 0.5) / 0.14);
        for (let k = 1; k < bars; k++) {
          const u = k / bars;
          const px = x + 0.25 + u * (w - 0.5);
          m.box([px, 1.52, 0], [0.018, top(u) - 1.52, 0.018], iron);
          if (k % 4 === 2)
            m.box([px, top(u), 0], [0.03, 0.1, 0.03], metal("#b08a3c", 0.1));
        }
        for (const d of [0, 0.18])
          m.bar(
            Array.from({ length: 9 }, (_, k): [number, number, number] => [
              x + 0.25 + (k / 8) * (w - 0.5),
              top(k / 8) - 0.05 - d,
              0,
            ]),
            0.016,
            iron,
            4,
          );
        m.box([x + w / 2, 1.6, 0], [w - 0.5, 0.03, 0.025], iron);
      });
    }
  });
}

/** A roof of white cloth over two cars, on one steel post. */
function sunRoof(m: Street, [x, y, z]: [number, number, number], turn: number) {
  const steel = paint("#d5d7d6", 0.08);
  m.at(x, y, z, turn, () => {
    m.box([0, 0, -2.3], [0.16, 2.9, 0.16], steel);
    for (const s of [-2.4, 0, 2.4])
      m.bar(
        [
          [s * 0.2, 2.7, -2.3],
          [s, 2.75, 0.2],
          [s, 2.35, 2.5],
        ],
        0.045,
        steel,
        5,
      );
    const cloth = paint("#ecebe6", 0.22);
    for (const [under, dy] of [
      [false, 0],
      [true, -0.02],
    ] as const)
      m.sheet(
        6,
        6,
        (u, v) => {
          const t = under ? 1 - u : u;
          const px = (t - 0.5) * 5.4;
          const pz = 2.6 - v * 5.1;
          return [
            px,
            2.42 +
              dy +
              0.5 * Math.sin(Math.PI * v * 0.8) -
              0.12 * Math.sin(Math.PI * t),
            pz,
          ];
        },
        cloth,
      );
  });
}

export function carPark(m: Street, near: To) {
  const at = (p: Point): [number, number, number] => {
    const [x, z] = near(p);
    return [x, lie(p[0], p[1]), z];
  };
  // Along the pavement of Al Marsa Street and back to the house.
  const line: Point[] = [
    [-452.4, 952.6],
    [-449.6, 956.6],
    [-449.6, 964],
    [-451.6, 973.4],
    [-455.8, 983.4],
  ];
  for (let i = 0; i + 1 < line.length; i++)
    fencedWall(m, near(line[i + 1]), near(line[i]));
  for (const [x, z] of [
    [-456, 962.5],
    [-459.8, 958.2],
    [-458.4, 976.6],
  ])
    sunRoof(m, at([x, z]), 0.86 + Math.PI / 2);
  // Concrete box over a shaft, with a louvre on each side.
  const [x, y, z] = at([-447.9, 949.6]);
  m.at(x, y, z, 0.5, () => {
    const body = paint("#c9c3b6", 0.08);
    m.box([0, 0, 0], [1.5, 0.98, 1.05], body);
    m.box([0, 0.98, 0], [1.72, 0.1, 1.26], body);
    for (const e of [0, 1, 2, 3])
      m.at(0, 0, 0, (e * Math.PI) / 2, () =>
        m.box(
          [0, 0.2, e % 2 ? 0.755 : 0.53],
          [e % 2 ? 0.75 : 1.14, 0.62, 0.02],
          louvres("#9a9c9b", 0.1, 0.1),
        ),
      );
  });
}

/** Signs beside the track before the bridge: triangles, and the green board. */
export function trackSigns(m: Street, near: To) {
  const [x, z] = near([-475.2, 895]);
  warnings(m, [x, 0, z], -2.29);
  const [bx, bz] = near([-481.6, 890.2]);
  m.at(bx, 0, bz, 0.86, () => {
    const steel = metal("#a4a8a9", 0.05);
    m.bar(
      [
        [0, 0, 0],
        [0, 3.3, 0],
      ],
      0.045,
      steel,
      7,
    );
    m.box([0, 1.98, 0.06], [0.72, 1.14, 0.02], paint("#e9ece9", 0.2));
    for (const [i, what] of ["tile", "tile", "bar"].entries()) {
      const y = 2.92 - i * 0.37;
      m.box([0, y - 0.17, 0.076], [0.68, 0.34, 0.012], paint("#0f6b43", 0.2));
      const white = { color: "#f4f6f4" };
      shape(m, what as "tile", [-0.17, y, 0.09], 0, {
        ...white,
        size: 0.17,
        tall: i === 2 ? 0.1 : 0.22,
      });
      shape(m, "tile", [-0.17, y + 0.02, 0.092], 0, {
        color: "#0f6b43",
        size: 0.11,
        tall: i === 2 ? 0.03 : 0.1,
        layer: 1,
      });
      shape(m, "arrow", [0.15, y, 0.09], 0, { ...white, size: 0.24 });
    }
  });
}
