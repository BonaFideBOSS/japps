// The last houses of Rimal before the Sofitel: the low row with posters in its arches,
// the pale house with the toy shop and the club, a small house with columns, the long
// rose wall; and the hoarding of a grill that is still to come.
import type { Site } from "./blue-kit";
import { shop } from "./blue-skin";
import { paint, type Vec } from "./coat";
import {
  type Arch,
  body,
  cream,
  dark,
  grille,
  loggia,
  mould,
  pale,
  pane,
  pierce,
  pierceWindow,
  rose,
  soot,
  tiled,
} from "./jbr-front-kit";
import { DECK } from "./jbr-kit";
import { HOTEL, lit, STEP, stones } from "./jbr-rimal";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";

/** Low wall with the terrace of the plaza above it. */
export function low(s: Site, a: Point, b: Point) {
  const { m } = s;
  s.on(a, b, () => {
    pierce(
      m,
      [93.5, 109.6],
      [-0.4, DECK + 0.35],
      [96.4, 100.4, 104.4].map((x, i) => ({
        x,
        w: 2.1,
        top: 4.1,
        back: shop("#2a211c", "#ffc98e", 1.05, 4.1, 64 + i),
        deep: 0.4,
        rim: [stones, 0.42, 0.08] as Arch["rim"],
      })),
      pale,
    );
    panel(m, 106, 109.6, 2.9, 5.9, 0.03, paint("#57c79f", 0.55));
    pane(m, [93.6, 109.5], DECK + 0.35, -0.12);
    // Dark sail over the tables upstairs.
    m.box([100, DECK + 3, -5], [10, 0.12, 6], soot);
    for (const x of [95.4, 104.6])
      for (const z of [-2.4, -7.6]) m.box([x, DECK, z], [0.12, 3, 0.12], soot);
  });
}

/** Pale house with a round corner, a mint band and boards for children. */
export function kids(s: Site, a: Point, b: Point) {
  const { m } = s;
  const mint = paint("#4ec59b", 0.55);
  const [x0, x1] = [109.6, 125.4];
  s.on(a, b, () => {
    // Quarter round at the end towards the terrace.
    const r = 1.6;
    m.sheet(
      6,
      1,
      (u, v): Vec => {
        const t = (u * Math.PI) / 2;
        return [
          x0 + r - Math.cos(t) * r,
          -0.4 + 11.2 * v,
          -r + Math.sin(t) * r,
        ];
      },
      pale,
    );
    pierce(
      m,
      [x0 + r, x1],
      [-0.4, 6.2],
      [
        {
          x: 114.6,
          w: 2.3,
          top: 3.1,
          point: 0.9,
          back: lit(70, 1.15, 3.1),
          deep: 0.4,
        },
        {
          x: 118.4,
          w: 2.3,
          top: 3.1,
          point: 0.9,
          back: lit(71, 1.15, 3.1),
          deep: 0.4,
        },
        {
          x: 122.2,
          w: 2.3,
          top: 3.1,
          point: 0.9,
          back: lit(72, 1.15, 3.1),
          deep: 0.4,
        },
      ],
      pale,
    );
    panel(m, x0 + r, x1 - 0.4, 3.35, 5.6, 0.04, mint);
    const windows = [116.6, 119.4, 122.2];
    pierce(
      m,
      [x0 + r, x1],
      [6.2, 10.8],
      windows.map((x) => pierceWindow(x, 1.3, 6.9, 8.7)),
      pale,
    );
    for (const x of windows) {
      m.box([x, 8.75, 0.12], [1.7, 0.1, 0.3], rose);
      grille(m, x, 1.3, 6.9, 8.7);
    }
    body(m, [x0 + r, x1], 10.8, 7, pale);
    m.box([x0 + r / 2, DECK, -4.2], [r, 3.6, 5.2], pale);
    m.box([(x0 + x1) / 2 + 0.4, 10.8, -3.2], [x1 - x0 + 0.6, 0.22, 7.6], mould);
    tiled(m, [x0 + 0.8, x1], 11, { deep: 3.4, rise: 1.1 });
    // Boards of the club upstairs: white on red, and a green field.
    m.box([120.8, 9.25, 0.06], [3.4, 1.15, 0.1], paint("#b32338", 0.8));
    m.box([115.4, 9.3, 0.06], [3.6, 1.05, 0.1], paint("#2f9a56", 0.7));
  });
  s.sign(a, b, 117.8, 4.45, "MUMUSO", {
    high: 0.72,
    color: "#ffffff",
    out: 0.1,
  });
  s.sign(a, b, 120.8, 9.82, "KIDS CLUB", {
    high: 0.5,
    color: "#ffffff",
    out: 0.14,
  });
  s.sign(a, b, 115.4, 9.82, "نادي الأطفال", {
    high: 0.5,
    color: "#ffffff",
    out: 0.14,
  });
}

/** Small house with columns upstairs, then the long rose wall to the hotel. */
export function towardsHotel(s: Site) {
  const { m } = s;
  s.on(STEP, HOTEL, (l) => {
    pierce(
      m,
      [0, 17],
      [-0.4, 6.4],
      [2.6, 6.6, 10.6, 14.6].map((x, i) => ({
        x,
        w: 2.4,
        top: 4.3,
        back: lit(76 + i, 1.2, 4.3),
        deep: 0.5,
      })),
      cream,
    );
    loggia(m, [0.4, 16.6], [6.4, 9.2], {
      bays: 6,
      deep: 3,
      post: 0.36,
      look: pale,
    });
    panel(m, 0, 17, 9.2, 9.8, 0, cream);
    tiled(m, [0, 17], 9.8, { deep: 3.6, rise: 1.4 });
    body(m, [0, 17], 10.6, 3.6, cream, -3.2);
    pierce(
      m,
      [17, l],
      [-0.4, 9.4],
      [22, 30, 38].map((x, i) => ({
        x,
        w: 3.2,
        top: 4.6,
        back: lit(80 + i, 1.6, 4.6),
        deep: 0.6,
      })),
      rose,
    );
    body(m, [17, l], 9.4, 6, rose);
    m.box([(17 + l) / 2, 9.4, -2.7], [l - 16.6, 0.24, 6.4], mould);
    for (let x = 19; x < l; x += 4.2)
      panel(m, x, x + 0.42, 8.2, 8.62, 0.02, dark);
  });
}

/** Hoarding of a grill that is still to come, and white cloth upstairs. */
export function hoarding(s: Site, a: Point, b: Point) {
  const { m } = s;
  s.on(a, b, () => {
    m.box([73, 0, 1.4], [8.6, 1.65, 0.08], paint("#28c39b", 0.45));
    m.box([68.35, 0, 1.4], [0.7, 1.65, 0.1], paint("#a3222f", 0.5));
    for (const x of [69.4, 73, 76.6]) m.box([x, 0, 1.1], [0.1, 1.5, 0.6], soot);
  });
  s.sign(a, b, 72, 1.12, "PERi-PERi", {
    high: 0.42,
    color: "#123c30",
    out: 1.46,
  });
  s.sign(a, b, 72.6, 0.52, "is coming", {
    high: 0.42,
    color: "#123c30",
    out: 1.46,
  });
}
