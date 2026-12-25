// Houses that look over Central 1 Dubai: Marina Sail, the blue glass of Marina
// Byblos, Dreams Tower B. After photographs from the street, December 2026; what
// stands on none of them carries on the pattern of the sides that do.
import { facade, metal, paint } from "./coat";
import type { Point } from "./kit";
import { curtain } from "./lake-kit";
import { Faces, louvred } from "./marsa-front";
import { before, hung, sheet } from "./marsa-kit";
import { ornament } from "./marsa-ornament";
import type { Street } from "./street-kit";

type To = (p: Point) => Point;

const CREAM = "#d6c8a8";
const cream = hung(CREAM, 6, 3.55, 1, 0.1);
const steel = metal("#a9aeb0", 0.05);

/** Openings one above the other between x0 and x1, `high` metres, deep in the wall. */
export function column(
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  wall: string,
  glass: string,
  [storey, high, depth]: [number, number, number],
) {
  sheet(
    m,
    [x0, x1],
    [y0, y1],
    z,
    facade(wall, glass, {
      pane: x1 - x0,
      storey,
      band: (storey - high) / storey,
      pier: 0,
      depth,
    }),
  );
}

/** Marina Sail: a cream slab with a lower wing at its western end and a turret. */
export function marinaSail(m: Street, near: To) {
  const ring = (
    [
      [-469.1, 670.2],
      [-415.8, 716.6],
      [-388.2, 685.7],
      [-420.6, 658],
      [-434.2, 660.1],
      [-441.7, 654.4],
      [-459.8, 658.6],
    ] as Point[]
  ).map(near);
  const F = 3.55;
  const top = 81.05;
  const roof = paint("#b9ae97");
  before(m, ring[0], ring[1], (l) => {
    // The wing, the slab with its bright end, the turret between them.
    m.box([3.6, 0, -9], [7.2, 74.5, 18], cream);
    m.box([(l + 7.2) / 2, 0, -10], [l - 7.2, 83, 20], cream);
    m.box([l - 11.6, 0, 0.4], [23.2, 83.4, 3.2], cream);
    m.box([11.6, 74, -4.6], [9.8, 13.6, 9.6], cream);
    m.box([11.6, 87.6, -4], [12.4, 0.5, 11.6], paint("#cbbd9e", 0.1));
    for (const x of [7.6, 11.4, 15.6])
      m.box([x, 74, 0.25], [0.7, 13.6, 0.5], cream);
    // Cornice with the brackets of the cradle, cooling machines behind it.
    for (const [a, b, y, z] of [
      [0, 7, 74.4, 0.5],
      [16.6, l - 23.4, 83, 0.5],
      [l - 23.4, l, 83.4, 2.4],
    ]) {
      m.box([(a + b) / 2, y - 0.4, z], [b - a, 0.45, 1], cream);
      for (let x = a + 1; x < b; x += 2.4)
        m.box([x, y - 0.12, z + 0.7], [0.1, 0.1, 0.7], steel);
    }
    for (const [x, w, h] of [
      [24, 5, 3.4],
      [33, 9, 2.6],
      [46, 7, 3.2],
      [55, 5, 2.4],
    ])
      m.box([x, 83, -5], [w, h, 4], paint("#a8aaa7", 0.08));
    const rows = 22;
    const y0 = top - rows * F;
    const glass = "#7fb4c0";
    const wins = (a: number, b: number, up: number, z = 0.02) =>
      column(m, [a, b], [y0, top - up * F], z, CREAM, glass, [F, 2.45, 0.14]);
    const deep = (a: number, b: number, up: number, z = 0.02) => {
      column(m, [a, b], [y0, top - up * F], z, CREAM, "#4d483b", [F, 2.5, 1.2]);
      // Balconies stand out in pairs of storeys, glass on their fronts.
      const [front, rail] = [new Faces(), new Faces()];
      for (let r = up + 3; r < rows - 1; r++) {
        if ((r - up) % 3 === 2) continue;
        const y = top - r * F - 2.95;
        const path: Point[] = [
          [a - 0.25, z],
          [a - 0.25, z + 1.15],
          [b + 0.25, z + 1.15],
          [b + 0.25, z],
        ];
        front.slab(path, y, y + 1, true);
        rail.band(path, y + 1, y + 1.62);
      }
      front.into(m, paint("#ab8570", 0.1), paint("#6f594c"));
      rail.into(m, paint("#9fbdbf"));
    };
    wins(0.9, 2.8, 2);
    deep(4.3, 6.7, 2);
    wins(11, 12.9, 1);
    deep(16.7, 20.6, 0);
    wins(22.4, 24.3, 0);
    wins(25.8, 27.8, 0);
    deep(29.3, 33, 0);
    deep(33.9, 37.7, 0);
    const z = 2.02;
    for (const a of [l - 22.6, l - 9.5]) deep(a, a + 4.4, 0, z);
    for (const a of [l - 16.6, l - 13.4, l - 3.6]) wins(a, a + 1.9, 0, z);
    wins(39.5, 41.4, 0);
  });
  // The other sides, not seen: the same storeys, windows and deep openings by turns.
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    before(m, a, b, (l) => {
      const high = i > 4 ? 74.5 : 83;
      sheet(
        m,
        [0, l],
        [top - 22 * F, top - (i > 4 ? 2 : 0) * F],
        0,
        facade(CREAM, "#5f7f86", {
          pane: 3.6,
          storey: F,
          band: 0.32,
          pier: 0.42,
          depth: 0.4,
        }),
      );
      m.box(
        [l / 2, top - (i > 4 ? 2 : 0) * F, -0.4],
        [l, high - top + (i > 4 ? 2 : 0) * F, 0.8],
        cream,
      );
    });
  }
  m.solid(ring, 0, 3.2, paint("#b98a62", 0.1), roof);
  m.plate({ y: 82.6, p: ring.slice(1, 5) }, roof);
}

/** Blue glass on the south-eastern corner of Marina Byblos, over its old wall. */
export function byblosGlass(m: Street, near: To) {
  before(m, near([-481.2, 779.1]), near([-442.5, 736.7]), (l) => {
    const F = 3.58;
    const [low, high] = [10.8, 39.6];
    const pane = facade("#1d343f", "#2c647d", {
      pane: 1.28,
      storey: F,
      band: 0.02,
      pier: 0.045,
      depth: 0.02,
    });
    const main: Point[] = [
      [8, 0],
      [9.4, 1.2],
      [17.6, 1.2],
      [19.4, 2.3],
      [30, 2.3],
      [31, 1.5],
      [31, 0],
    ];
    const side: Point[] = [
      [31, 1],
      [l - 3, 1],
      [l - 3, 0],
    ];
    curtain(m, main, low, high, pane, low);
    curtain(m, side, 25.1, high - 0.6, pane, low);
    m.plate({ y: low, p: main }, paint("#8f8a80"));
    m.plate({ y: 25.1, p: [...side, [31, 0]] }, paint("#8f8a80"));
    m.plate({ y: high, p: main }, paint("#9a9c9c"));
    m.plate({ y: high - 0.6, p: [...side, [31, 0]] }, paint("#9a9c9c"));
    // Two white lines at every floor, a pale rim at the roof.
    const lines = new Faces();
    const out = (path: Point[], by: number) =>
      path.map(
        ([x, z], i): Point => [
          x + (i === 0 ? -by : i === path.length - 1 ? by : 0),
          z ? z + by : z,
        ],
      );
    for (let k = 0; k <= 8; k++) {
      const y = low + k * F;
      for (const d of [0, 0.32]) {
        if (y + d < high + 0.4)
          lines.slab(out(main, 0.14), y + d - 0.12, y + d, true);
        if (y > 25 && y + d < high)
          lines.slab(out(side, 0.14), y + d - 0.12, y + d, true);
      }
    }
    lines.into(m, paint("#e3e6e6", 0.14), paint("#8d9294"));
    m.box([19.5, high, 0.4], [23, 0.5, 3.6], paint("#d3d3cf", 0.1));
    for (const [x, w, h, d] of [
      [12, 3.4, 1.5, 2.2],
      [17, 2.6, 1.9, 2],
      [23.6, 4.4, 1.4, 2.4],
      [36, 7, 1.7, 2.6],
    ])
      m.box(
        [x, high + (x > 31 ? -0.6 : 0.4), -1.6],
        [w, h, d],
        paint("#a7a9a8", 0.06),
      );
    // Railing with grilles before the machines on the lower roof.
    for (let x = 32; x < l - 4; x += 1.6)
      m.box([x, high - 0.6, 0.5], [0.16, 2.2, 0.16], paint("#d9d6cd", 0.08));
    m.box(
      [(l + 28) / 2, high + 1.5, 0.5],
      [l - 36, 0.2, 0.3],
      paint("#d9d6cd", 0.08),
    );
    // White round columns carry the glass over the entrance.
    for (const x of [12.5, 21, 28.6])
      m.bar(
        [
          [x, 0, 0.9],
          [x, low, 0.9],
        ],
        0.6,
        paint("#dcd9d1", 0.12),
        14,
      );
  });
}

/**
 * Southern end of Dreams Tower B, before the house that stands there already:
 * round solid balconies at the corner, ornament under the windows.
 */
export function dreamsB(m: Street, near: To) {
  const ring = (
    [
      [-448, 822.8],
      [-439.2, 822.5],
      [-436.1, 824.1],
      [-432.4, 827.7],
      [-425.6, 820.4],
      [-441, 808.4],
      [-446.7, 817.1],
      [-444.8, 819],
    ] as Point[]
  ).map(near);
  const sand = "#cdb8a0";
  const wall = hung(sand, 3.2, 3.6, 1, 0.12);
  const [F, high] = [3.6, 27.2];
  m.solid(ring, 0, high, wall, paint("#b3a593"));
  // The stack of round balconies: solid bands a man high, dark rooms behind.
  const [a, b] = [ring[0], ring[1]];
  before(m, a, b, (l) => {
    const bow: Point[] = [
      [-7.4, -4.6],
      [-7.9, -2],
      [-7.4, 0.3],
      [-5.4, 1.5],
      [-3, 1.9],
      [-0.4, 1.6],
      [0.6, 0],
    ];
    const f = new Faces();
    f.slab(bow, high - 3, high, true);
    for (let k = 0; k < 6; k++)
      f.slab(
        bow,
        high - 6.6 - k * F,
        high - 4.25 - k * F,
        true,
        high - 6.4 - k * F,
      );
    f.into(m, wall, paint("#a5907c", 0.1));
    // Three fine grooves along every band.
    const g = new Faces();
    const groove = bow.map(([x, z]): Point => [x * 1.003 - 0.02, z + 0.02]);
    for (let k = -1; k < 6; k++)
      for (const d of [0.55, 0.75, 0.95])
        g.band(groove, high - 5.4 - k * F + d, high - 5.37 - k * F + d);
    g.into(m, paint("#a3917d"));
    sheet(
      m,
      [-6.6, 0.2],
      [high - 3 - 6 * F, high - 3],
      -1.2,
      facade("#b7a28b", "#33423f", {
        pane: 1.1,
        storey: F,
        band: 0.5,
        pier: 0.08,
        depth: 0.1,
      }),
    );
    m.box([-7.1, 0, -2.6], [0.7, high - 1, 0.7], wall);
    // Right of it: a narrow window, a broad one with louvres before its foot.
    for (const [x, w] of [
      [2.1, 1.25],
      [5.4, 2.7],
    ]) {
      for (let k = 0; k < 7; k++) {
        const y = high - 5.1 - k * F;
        if (y < 1) continue;
        m.box([x, y, 0.03], [w + 0.16, 1.56, 0.06], paint("#e5dccb", 0.12));
        m.box([x, y + 0.08, 0.05], [w, 1.4, 0.05], paint("#39443a", 0.06));
        for (let i = 1; i < Math.round(w / 0.85); i++)
          m.box(
            [x - w / 2 + (i * w) / Math.round(w / 0.85), y + 0.08, 0.08],
            [0.06, 1.4, 0.05],
            paint("#e5dccb", 0.12),
          );
        if (w > 2) louvred(m, [x, y - 0.42, 0.3], [w + 0.1, 0.86]);
        ornament(
          m,
          [x, y - (w > 2 ? 1.18 : 1.05), 0.012],
          [w, w > 2 ? 0.72 : 1.3],
          paint("#b7a28b", 0.1),
        );
      }
      ornament(
        m,
        [Math.min(x, l - 3), high - 1.5, 0.012],
        [w + 1.6, 0.7],
        paint("#b7a28b", 0.1),
      );
    }
  });
}
