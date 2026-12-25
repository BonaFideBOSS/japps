// The foot of Horizon Tower on Al Marsa Street: a lobby behind round pillars under
// a ring of silver bands, stairs and a forecourt of polished granite, a bent
// granite wall with the name in mirror steel, a bed with frangipanis and the
// pylon of a minimart. After photographs from the street, December 2026.
import { lamp, metal, paint, paved, turned, type Vec, weave } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";
import { curtain } from "./lake-kit";
import { arc, polar } from "./marsa-horizon-plan";
import { before, hung } from "./marsa-kit";
import { shopFront } from "./shop-front";
import { ROOMS } from "./shop-room";
import { hedge, plant, potted, tree } from "./street-green";
import { near as close, pool, rod, type Street, shade } from "./street-kit";
import { letters, notice, shape } from "./street-signs";

const rad = Math.PI / 180;
const GRANITE = paved("#a3a6a4", 1.2, 0.9);
const DARK = paved("#8b8e90", 1, 0.62);
/** Forecourt and lobby above the pavement. */
const [COURT, FLOOR] = [0.12, 0.95];

/** The wall with the name, from the portal of the garage up to the ring. */
const WALL: Point[] = [
  [-242.3, 708.2],
  [-243, 706],
  [-243.6, 703.8],
  [-244.1, 701.6],
  [-244.5, 699.6],
  [-244.9, 697.6],
  [-245.2, 695.6],
];
/** Far end of the portal, towards the lane of the garage. */
const PORTAL: Point = [-247.6, 713.3];

function nameWall(m: Street, near: (p: Point) => Point) {
  const path = WALL.map(near);
  // It climbs from the portal to the ring of the tower.
  const high = (i: number) => 6.1 + (1.6 * i) / (path.length - 1);
  curtain(m, path, -0.3, 2.5, DARK);
  curtain(m, path, 2.5, 3.35, hung("#dcdcd8", 2.3, 3.4, 0.9));
  curtain(m, path, 3.35, high, DARK);
  const back = path.map(([x, z]): Point => [x - 0.42, z + 0.28]);
  curtain(m, [...back].reverse(), -0.3, (i) => high(path.length - 1 - i), DARK);
  const lid = new Faces();
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b, c, d] = [path[i], path[i + 1], back[i + 1], back[i]];
    const [y0, y1] = [high(i), high(i + 1)];
    lid.quad(
      [a[0], y0, a[1]],
      [b[0], y1, b[1]],
      [c[0], y1, c[1]],
      [d[0], y0, d[1]],
    );
  }
  lid.into(m, paint("#a7a7a4"));
  // White portal over the way into the garage, towards the street.
  before(m, near(PORTAL), path[0], (l) => {
    const white = paved("#dedfdc", 0.9, 0.45);
    const top = 6.1;
    m.box([1, -0.3, -0.65], [2, top + 0.3, 1.3], white);
    m.box([l - 0.4, -0.3, -0.65], [0.8, top + 0.3, 1.3], white);
    m.box([l / 2, 3.9, -0.65], [l, top - 3.9, 1.3], white);
    m.box([(l + 1.2) / 2, 0, -5.2], [l - 2.6, 4, 0.1], paint("#2b2c2e"));
    m.box([(l + 1.2) / 2, 3.88, -3.2], [l - 2.8, 0.06, 4], paint("#4a4c4e"));
    for (const s of [1.95, l - 0.75])
      m.box([s, 0, -3.2], [0.1, 3.9, 4], paint("#8d8f8f"));
    close(m, () => {
      notice(
        m,
        {
          w: 0.6,
          h: 0.45,
          color: "#eceae4",
          rows: [
            { words: "PRIVATE PARKING", high: 0.07, color: "#c4221c" },
            { words: "RESIDENTS ONLY", high: 0.06, color: "#26272a" },
          ],
        },
        [l * 0.55, 2.1, -5.1],
        0,
      );
      m.box([1.3, 0, 1.2], [0.32, 1.05, 0.32], paint("#e2652a", 0.2));
      m.box([2.8, 0.92, 1.2], [3, 0.09, 0.05], paint("#eceae4", 0.3));
    });
  });
  // The name in two lines, mirror steel on the granite.
  before(m, path[0], path[path.length - 1], () => {
    const steel = {
      metal: true,
      color: "#e6dfc6",
      side: "#7d7a72",
      deep: 0.07,
      font: "heavy",
    } as const;
    letters(m, "HORIZON", [4.4, 4.75, 0.3], 0, {
      ...steel,
      high: 0.95,
      wide: 5.1,
    });
    letters(m, "TOWER", [8.6, 3.8, 0.2], 0, {
      ...steel,
      high: 0.78,
      wide: 3.5,
    });
  });
}

/** Granite box with a trimmed hedge, frangipanis and shrubs before the wall. */
function bed(m: Street, near: (p: Point) => Point) {
  const outer = (
    [
      [-242, 707.6],
      [-239.8, 703.4],
      [-237.6, 698.8],
      [-239.9, 696.4],
      [-240.4, 693.6],
    ] as Point[]
  ).map(near);
  const f = new Faces();
  f.band(outer, 0, 1).into(m, GRANITE);
  const inner = WALL.map(near);
  m.plate(
    { y: 0.92, p: [...outer, ...[...inner].reverse()] },
    paint("#5a4b38"),
  );
  f.band(
    outer.map(([x, z]): Point => [x, z]),
    1,
    1,
  ).into(m, GRANITE);
  hedge(
    m,
    outer.slice(0, 4).map(([x, z]): Point => [x - 0.62, z - 0.1]),
    0.92,
    { wide: 1.1, high: 0.62, green: "olive" },
  );
  const at = ([x, z]: Point): Vec => {
    const [a, b] = near([x, z]);
    return [a, 0.92, b];
  };
  // A broad tree with large dark leaves stands between two small ones.
  for (const [x, z, high, wide] of [
    [-242.2, 704.6, 2.2, 2],
    [-241.6, 700.6, 3.4, 4.2],
    [-242.8, 696.8, 2.4, 2.2],
  ])
    tree(m, at([x, z]), "olive", { high, wide, green: "ficus" });
  for (const [x, z] of [
    [-243.4, 698.8],
    [-243.8, 695.4],
    [-241.4, 695.4],
    [-242.8, 694.2],
  ] as Point[])
    plant(m, at([x, z]), "ball", { wide: 1, high: 0.9, green: "ficus" });
}

/** Lobby between two pillars with an arabesque of fine lines, stairs before it. */
function lobby(m: Street, near: (p: Point) => Point) {
  const [from, to] = [168, 92];
  // Ring of silver panels between two rails over the forecourt.
  const f = new Faces();
  const ring = (r: number, y0: number, y1: number) =>
    f.band(arc(from + 24, to - 26, r).map(near), y0, y1);
  ring(17.6, 5.35, 7.15).into(m, hung("#d9dcdc", 1.25, 1.8, 0.95));
  for (const [y, out] of [
    [5, 0.25],
    [5.25, 0.42],
    [7.07, 0.42],
    [7.4, 0.25],
  ])
    ring(17.6 + out, y, y + 0.17).into(m, metal("#c3c6c6", 0.12));
  const under = [
    ...arc(from + 24, to - 26, 17.9),
    ...arc(to - 26, from + 24, 9.5),
  ].map(near);
  m.plate({ y: 5.05, p: under }, hung("#7c7f82", 1.2, 9, 0.9));
  m.plate({ y: 7.5, p: under }, paint("#a9adad"));
  // Forecourt and floor of the lobby: polished granite.
  m.plate(
    { y: FLOOR, p: [...arc(from, to, 16.2), ...arc(to, from, 9.5)].map(near) },
    paved("#77797a", 1.2, 1.2),
  );
  for (let i = 0; i < 5; i++) {
    const r = 16.2 + i * 0.36;
    const y = FLOOR - i * 0.166;
    const path = arc(from - 2, to + 4, r).map(near);
    f.band(path, y - 0.166, y).into(m, GRANITE);
    if (i)
      m.plate(
        { y, p: [...path, ...arc(to + 4, from - 2, r - 0.36).map(near)] },
        GRANITE,
      );
  }
  // Plate of polished granite before the stairs, a hand above the bricks.
  const plate: Point[] = [
    [-237.6, 698.8],
    [-234.6, 696],
    [-228.8, 688],
    [-227.4, 680.6],
    ...arc(to, from - 4, 17.7),
    [-240.4, 693.6],
    [-239.9, 696.4],
  ];
  m.plate({ y: COURT, p: plate.map(near) }, paved("#535d5c", 1.2, 0.9));
  f.band(plate.slice(0, 4).map(near), -0.25, COURT).into(m, GRANITE);
  curtain(m, arc(to, from - 360, 15.7, 30).map(near), -0.3, 7.8, DARK);
  // Two storeys of glass; the lower half opens in the middle.
  const glass = arc(from, to, 12.4, 6).map(near);
  for (let i = 0; i < 6; i++)
    before(m, glass[i], glass[i + 1], (l) =>
      m.at(l / 2, FLOOR, 0, 0, () =>
        shopFront(m, [0, 0, 0], 0, l, {
          trade: "lobby",
          high: 4,
          bay: l / 2,
          doors: i === 2 || i === 4 ? [0, 1] : [],
          frame: "#b9b1a4",
          transom: 2.2,
          room: { ...ROOMS.lobby, bright: 1.1 },
        }),
      ),
    );
  // Fins of silver between the glass and the pillars.
  for (const b of [150, 128, 104]) {
    const [p, q] = [polar(b, 12.4), polar(b - 2, 15.4)].map(near);
    m.sheet(
      1,
      1,
      (u, v) => [
        p[0] + (q[0] - p[0]) * u,
        FLOOR + v * 4.1,
        p[1] + (q[1] - p[1]) * u,
      ],
      metal("#aeb2b5", 0.08),
    );
    const [x, z] = near(polar(b - 1, 15.2));
    m.box(
      [x, FLOOR, z],
      [0.95, 4.1, 0.95],
      weave("#e7e6e2", "#c9c8c6", 0.32, 0.1),
      -(b - 90) * rad,
    );
  }
  const [x, z] = near(polar(127, 15.75));
  m.at(x, 0, z, Math.PI - 127 * rad, () =>
    notice(
      m,
      {
        w: 0.24,
        h: 0.16,
        color: "#1d2024",
        rows: [{ words: "68", high: 0.1, font: "bold", color: "#f4f3ee" }],
      },
      [0, 2.5, 0.02],
      0,
    ),
  );
  // Pots: blue glazed jars with ficus, low black ones, bougainvillea before the stairs.
  const stand = (
    b: number,
    r: number,
    y: number,
    look: Parameters<typeof potted>[2],
  ) => {
    const [px, pz] = near(polar(b, r));
    potted(m, [px, y, pz], look);
  };
  for (const b of [146, 134])
    stand(b, 13.3, FLOOR, {
      shape: "jar",
      wide: 0.5,
      high: 0.72,
      color: "#1f3f9a",
      made: "clay",
      plant: "ball",
      grows: { wide: 1, high: 1.25, green: "ficus" },
    });
  stand(152, 13.6, FLOOR, {
    shape: "bowl",
    wide: 0.55,
    high: 0.35,
    color: "#232427",
    plant: "bush",
    grows: { wide: 0.75, high: 0.7 },
  });
  stand(130, 19.6, COURT, {
    shape: "drum",
    wide: 0.5,
    high: 0.45,
    color: "#1d1e20",
    plant: "bougainvillea",
    under: "trailing",
    grows: { wide: 0.7, high: 1.1 },
  });
  // Steel rail down the stairs.
  const [a0, a1] = [polar(118, 15.6), polar(118, 18)].map(near);
  close(m, () => {
    const rail = metal("#c9cccc", 0.1);
    rod(
      m,
      [a0[0], FLOOR + 0.92, a0[1], a1[0], COURT + 0.92, a1[1]],
      0.024,
      rail,
      7,
    );
    rod(m, [a0[0], FLOOR, a0[1], a0[0], FLOOR + 0.92, a0[1]], 0.022, rail, 7);
    rod(m, [a1[0], COURT, a1[1], a1[0], COURT + 0.92, a1[1]], 0.022, rail, 7);
  });
  for (const b of [160, 145, 130, 115, 100]) {
    const [lx, lz] = near(polar(b, 16.4));
    turned(
      m,
      [lx, 5.02, lz],
      [
        [0.1, 0],
        [0, 0.001],
      ],
      lamp("#fff0d2", 1),
      10,
    );
  }
  const [cx, cz] = near(polar(130, 15));
  pool(m, [cx, COURT + 0.03, cz], 10, "#ffe6c0");
}

/** Pylon of the minimart on the corner of the northern bed. */
export function pylon(m: Street, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    const grey = paint("#a9abab", 0.2);
    m.box([0, 0, 0], [1.6, 2.05, 0.34], grey);
    m.box([0, 2.05, 0], [1.6, 0.48, 0.36], paint("#55585b", 0.15));
    m.box([0.62, 1.64, 0.005], [0.38, 0.41, 0.36], paint("#a5c32b", 0.25));
    m.box([0.62, 1.38, 0.005], [0.38, 0.26, 0.36], paint("#6b2138", 0.2));
    m.box([0.62, 0, 0.005], [0.38, 1.38, 0.36], paint("#1f78bd", 0.2));
    for (const e of [0, Math.PI])
      m.at(0, 0, 0, e, () => {
        const f = 0.19;
        const lit = { light: "front", strong: 0.6, deep: 0.03 } as const;
        shape(m, "arrow", [e ? 0.62 : -0.62, 2.29, f], 0, {
          size: 0.28,
          color: "#7ac043",
          light: "front",
          roll: e ? Math.PI / 2 : -Math.PI / 2,
        });
        letters(m, "K", [-0.33, 2.29, f], 0, {
          ...lit,
          high: 0.27,
          font: "bold",
          color: "#f07c1f",
        });
        letters(m, "P", [-0.11, 2.29, f], 0, {
          ...lit,
          high: 0.27,
          font: "bold",
          color: "#f07c1f",
        });
        letters(m, "mart", [0.3, 2.25, f], 0, {
          ...lit,
          high: 0.21,
          font: "bold",
          italic: true,
          color: "#7ac043",
        });
        for (const [h, words] of [
          [1.85, "MINIMART"],
          [1.51, "COFFEESHOP"],
          [1.16, "LAUNDRY"],
        ] as const) {
          letters(m, words, [e ? 0.12 : 0.02, h, f - 0.005], 0, {
            high: 0.13,
            font: "bold",
            color: "#f1f2f0",
            deep: 0.02,
            metal: true,
          });
          shape(m, "chevron", [e ? 0.72 : -0.66, h, f], e ? 0 : Math.PI, {
            size: 0.12,
            color: "#f1f2f0",
            free: true,
          });
        }
        shape(m, "octagon", [-0.12, 0.58, f], 0, {
          size: 0.68,
          color: "#f3f1ec",
        });
        letters(m, "Chai & Coffee", [-0.12, 0.55, f + 0.004], 0, {
          high: 0.1,
          wide: 0.62,
          color: "#f3f1ec",
          ground: "#8d1d3c",
          field: 0.03,
          layer: 2,
        });
        shape(m, "cup", [-0.12, 0.74, f + 0.004], 0, {
          size: 0.12,
          color: "#6d6a66",
          layer: 2,
        });
      });
    shade(m, [0, 0, 0], 1.6, 0.4);
  });
}

/** Dead screen in a black hood on a steel foot. */
export function deadScreen(m: Street, [x, y, z]: Vec, turn: number) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [0.62, 0.85, 0.42], metal("#8f9395", 0.04));
    m.box([0, 0.85, 0.02], [0.92, 1.35, 0.34], paint("#0e0e10"));
    m.box([0, 0, 0], [0.8, 0.03, 0.6], metal("#7b7f81", 0.03));
    shade(m, [0, 0, 0], 0.7, 0.5);
  });
}

export function horizonFoot(m: Street, near: (p: Point) => Point) {
  nameWall(m, near);
  bed(m, near);
  lobby(m, near);
}
