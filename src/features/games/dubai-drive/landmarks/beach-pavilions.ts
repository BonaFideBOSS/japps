// The Beach at JBR: an upper layer over eleven mapped pavilions, 9 m high.
// Which wall carries timber and which a canopy is a guess in the right style.
import {
  type Finish,
  fabric,
  facade,
  grow,
  lamp,
  Model,
  metal,
  paint,
  stone,
} from "./coat";
import { grille } from "./grille";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";

export const THE_BEACH: Point = [-14390, 13370];

/** Outlines, and the walls with clear ground in front for a canopy. */
const PAVILIONS: { canopies: number[]; ring: Point[] }[] = [
  {
    canopies: [0, 1, 2, 3],
    ring: [
      [99.9, -145.6],
      [82.6, -125.4],
      [64.5, -140.8],
      [81.8, -160.4],
    ],
  },
  {
    canopies: [0, 1, 2, 3, 4, 5, 6],
    ring: [
      [52.4, -89.4],
      [35.8, -81.8],
      [11.3, -96],
      [34.5, -124.1],
      [45, -117.3],
      [63.1, -123.4],
      [73.3, -110.9],
    ],
  },
  {
    canopies: [0, 1, 2, 3],
    ring: [
      [80.6, -47.4],
      [68.1, -57.7],
      [74.9, -66.5],
      [66, -73.7],
      [89.3, -100.8],
      [110.9, -83.2],
    ],
  },
  {
    canopies: [0, 1, 2],
    ring: [
      [44.4, -4.6],
      [31.5, -15.4],
      [62.7, -52.3],
      [75.6, -41.5],
    ],
  },
  {
    canopies: [0, 3, 4, 6, 8, 11, 12, 13],
    ring: [
      [31.8, -48.7],
      [17.5, -31.2],
      [15.4, -32.8],
      [10.3, -26.9],
      [-8.1, -42.2],
      [0.4, -53.1],
      [-3, -55.7],
      [1, -65],
      [-2.4, -68.4],
      [5.5, -79.6],
      [10, -74.8],
      [14, -79.1],
      [33.3, -63.3],
      [26.2, -54.8],
    ],
  },
  {
    canopies: [4, 5, 6, 7],
    ring: [
      [-12.7, 43.4],
      [-12.1, 40.9],
      [-12.7, 35.8],
      [-15.4, 29.9],
      [-19.7, 24.9],
      [-3.1, 6],
      [6, 13.1],
      [17.9, -1],
      [31.3, 10.9],
      [-6.9, 48.3],
    ],
  },
  {
    canopies: [0, 2, 4, 5, 6, 7, 8, 9, 10, 11],
    ring: [
      [-57.4, -12.8],
      [-46.2, -24.3],
      [-44.1, -22.3],
      [-38.6, -28.3],
      [-36.2, -26.4],
      [-26.2, -38.3],
      [-8, -23.1],
      [-15.3, -6.7],
      [-34.3, 14.1],
      [-43.3, 13.9],
      [-53.1, 16.6],
      [-61.3, -2.3],
    ],
  },
  {
    canopies: [0, 1, 2, 4, 5],
    ring: [
      [-71.2, 33.2],
      [-82.9, 22.9],
      [-68.6, 6.9],
      [-60.8, 13.9],
      [-59.8, 17.6],
      [-54.4, 26],
      [-61.8, 30.7],
      [-66.5, 34.8],
      [-68.3, 32.4],
    ],
  },
  {
    canopies: [1, 2, 3],
    ring: [
      [-93.6, 51.2],
      [-100.9, 45.7],
      [-86.4, 29.8],
      [-74.8, 39.3],
      [-84.8, 55.1],
    ],
  },
  {
    canopies: [0, 1, 2, 3, 4, 6, 8, 9, 13, 14],
    ring: [
      [-108.9, 85.9],
      [-120.3, 99],
      [-134.2, 87.5],
      [-117.5, 67.6],
      [-124.1, 62.2],
      [-117.7, 55],
      [-114.5, 57.7],
      [-107.5, 50.3],
      [-91.3, 55],
      [-92.6, 63.4],
      [-91.9, 72.7],
      [-90.5, 77],
      [-87.9, 81.3],
      [-85, 84.2],
      [-96, 96.8],
    ],
  },
  {
    canopies: [1, 2, 3, 7],
    ring: [
      [-37.8, 104.7],
      [-33.9, 108.2],
      [-65.4, 144.6],
      [-90.9, 124.1],
      [-67.4, 97.9],
      [-59.7, 98],
      [-54.2, 97.3],
      [-49.5, 95.5],
      [-39.2, 106],
    ],
  },
];
/** The shop fronts below this height stay as mapped. */
const Y = 4.7;
const TOP = 9.35;

export function beachPavilions() {
  const m = new Model(500);
  const beige = stone("#b9ae9d", 0.5);
  const roof = paint("#c9c1b2", 0.2);
  const black = metal("#2b2b2c", 0.15);
  const slats = {
    step: 0.3,
    bar: 0.16,
    finish: paint("#7a5d47", 0.5),
    back: "#2e241d",
    level: true,
  };
  const windows = facade("#2f3031", "#5e7076", {
    pane: 1.8,
    storey: 2.7,
    band: 0.05,
    pier: 0.06,
    depth: 0.12,
  });
  const canvas = fabric("#d9ceb9", 0.5);
  const seams = (x0: number, x1: number, step: number) => {
    const n = Math.max(Math.round((x1 - x0) / step), 1);
    return Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n);
  };
  PAVILIONS.forEach(({ canopies, ring }, p) => {
    m.solid(grow(ring, 0.28), Y, TOP, beige, roof);
    m.solid(grow(ring, 0.4), TOP, TOP + 0.22, black, roof);
    ring.forEach((a, k) => {
      const b = ring[(k + 1) % ring.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 7) return;
      const turn = Math.atan2(b[1] - a[1], a[0] - b[0]);
      const half = l / 2 - 0.9;
      m.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, turn, () => {
        // Timber box, window band or bare stone, in turns.
        const kind = (k + p) % 3;
        const cover = (
          x0: number,
          x1: number,
          y0: number,
          fill: Finish | typeof slats,
        ) => {
          if ("step" in fill) grille(m, [x0, x1], [y0, TOP - 0.3], 0.42, fill);
          else panel(m, x0, x1, y0, TOP - 0.3, 0.5, fill);
          for (const x of [x0, x1])
            m.box([x, y0, 0.4], [0.14, TOP - 0.3 - y0, 0.5], black);
          for (const y of [y0 - 0.12, TOP - 0.36])
            m.box([(x0 + x1) / 2, y, 0.4], [x1 - x0, 0.14, 0.5], black);
        };
        if (kind < 2) cover(-half, half * (kind ? 0.2 : 1), Y + 0.25, slats);
        if (kind === 1) cover(half * 0.35, half, Y + 1, windows);
        if (!canopies.includes(k) || kind === 2) return;
        // Black frame with stretched canvas over the terrace.
        const out = 3.4;
        const posts = seams(-half, half, 4.6);
        for (const x of posts) {
          m.box([x, -0.5, out], [0.13, 4.8, 0.13], black);
          m.box([x, 4.3, out / 2 + 0.2], [0.13, 0.16, out], black);
        }
        m.box([0, 4.3, out], [half * 2 + 0.13, 0.16, 0.13], black);
        posts.slice(1).forEach((x, i) => {
          const w = x - posts[i];
          const c = x - w / 2;
          if ((i + k) % 4 === 3) {
            // One bay in four has bare battens instead.
            for (let z = 0.6; z < out; z += 0.42)
              m.box([c, 4.36, z], [w, 0.1, 0.09], paint("#7a5d47"));
            return;
          }
          m.box([c, 4.4, out / 2 + 0.2], [w - 0.3, 0.05, out - 0.3], canvas);
          m.box([c, 4.18, out - 0.1], [0.16, 0.12, 0.16], lamp("#ffdca6", 1));
        });
      });
    });
  });
  return m.build();
}
