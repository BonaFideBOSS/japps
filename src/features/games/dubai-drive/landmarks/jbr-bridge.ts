// The Bridge, the restaurant on one level across The Walk: a flat cream box with ribbon
// windows below folded awnings, a raised block in the middle with a red arch for an
// emblem, a smooth dark floor over the road. At the sea it ends in a house of two
// storeys with a shop on the ground and a wall of light beside it. Sizes were measured
// on the south-west side; the span is a little longer here, as the road lies further
// from the houses than in the photographs.
import { facade, lamp, metal, paint, turned, type Vec } from "./coat";
import {
  blueGlass,
  mould,
  pale,
  pierce,
  pierceWindow,
  shapeOn,
  soot,
  tiled,
} from "./jbr-front-kit";
import { heading } from "./jbr-kit";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { walkSkin } from "./marina-walk-skin";
import { hedge } from "./street-green";
import { near, Street } from "./street-kit";
import { letters, picture, poster, rows } from "./street-signs";

/** End at the houses, on the side of the Sofitel. */
export const THE_BRIDGE: Point = [-14225.8, 13298.4];
/** Metres from there to the shop, to the end, and across. */
const [SHOP, LONG, WIDE] = [28.6, 57, 16.4];
const [FLOOR, TOP] = [5.9, 10.4];

const wall = paint("#e9dcc3", 0.5);
const under = paint("#6e6353", 0.35);
const wine = paint("#8d2c2b", 0.6);
const dim = facade("#2b2a28", "#2f3638", {
  pane: 0.62,
  storey: 2,
  band: 0.03,
  pier: 0.06,
  depth: 0.12,
});

/** Arch with hangers over a deck, the sign of the house. */
function emblem(m: Street, x: number, y: number) {
  const bow = (r: number, h: number, dx = 0): Vec[] =>
    Array.from({ length: 9 }, (_, i): Vec => {
      const t = (i / 8) * Math.PI;
      return [x + dx - Math.cos(t) * r, y + Math.sin(t) * h, 0.72];
    });
  m.bar(bow(0.95, 0.85), 0.045, wine, 4);
  m.bar(bow(0.75, 0.62, 0.42), 0.035, wine, 4);
  m.bar(
    [
      [x - 1.05, y - 0.02, 0.72],
      [x + 1.35, y - 0.12, 0.72],
    ],
    0.045,
    wine,
    4,
  );
  near(m, () => {
    for (const k of [-0.5, -0.2, 0.1, 0.4])
      m.bar(
        [
          [x + k, y, 0.72],
          [x + k * 0.8, y + Math.sqrt(1 - (k * 0.8) ** 2) * 0.78, 0.72],
        ],
        0.022,
        wine,
        3,
      );
  });
}

/** One long side; `x` runs from left to right, `land` tells where the houses are. */
function side(m: Street, land: "left" | "right") {
  const at = (t: number) => (land === "left" ? t : -t);
  const span = (a: number, b: number): Point =>
    land === "left" ? [a, b] : [-b, -a];
  const box = (a: number, b: number, y0: number, y1: number, out: number) => {
    const [x0, x1] = span(a, b);
    m.box([(x0 + x1) / 2, y0, out / 2], [x1 - x0, y1 - y0, out], wall);
  };
  // The wall with an open room at the end near the houses.
  const [w0, w1] = span(3.2, LONG);
  panel(m, w0, w1, FLOOR, TOP, 0, wall);
  const [o0, o1] = span(0, 3.2);
  panel(m, o0, o1, FLOOR, 7.5, 0, wall);
  panel(m, o0, o1, 9.9, TOP, 0, wall);
  panel(m, o0, o1, 7.5, 9.9, -1.6, paint("#6b5a42", 0.5));
  for (const t of [0.12, 3.08])
    m.box([at(t), 7.5, -0.12], [0.24, 2.4, 0.24], wall);
  m.box([at(1.6), 8.35, -0.1], [2.8, 0.06, 0.06], soot);
  // Two shallow boxes with a small window each stand on mouldings.
  for (const [a, b, w] of [
    [3.6, 6.9, 5.1],
    [23.2, SHOP + 0.4, 25],
  ]) {
    box(a, b, 6.75, TOP - 0.12, 0.34);
    const [x0, x1] = span(a - 0.12, b + 0.12);
    m.box([(x0 + x1) / 2, 6.62, 0.2], [x1 - x0, 0.14, 0.46], mould);
    m.box([at(w), 8, 0.35], [1.2, 1.5, 0.05], mould);
    m.box([at(w), 8.1, 0.37], [1, 1.3, 0.05], blueGlass);
  }
  for (const [a, b] of [
    [7.1, 12.3],
    [17.8, 23],
  ]) {
    const [x0, x1] = span(a, b);
    panel(m, x0, x1, 7.95, 9.95, 0.02, dim);
    m.box([(x0 + x1) / 2, 7.85, 0.05], [x1 - x0 + 0.1, 0.1, 0.16], soot);
    // Awnings of rose-brown cloth, folded up over the glass.
    m.box(
      [(x0 + x1) / 2, 9.75, 0.22],
      [x1 - x0 - 0.2, 0.22, 0.4],
      paint("#b98a7c", 0.4),
    );
  }
  // The raised block in the middle.
  const [b0, b1] = span(12.5, 17.6);
  const mid = (b0 + b1) / 2;
  m.box([mid, FLOOR - 0.12, -0.7], [b1 - b0, 12.4 - FLOOR + 0.12, 2.6], wall);
  m.box([mid, 12.4, -0.7], [b1 - b0 + 0.24, 0.14, 2.84], mould);
  m.box([mid, 8.1, 0.61], [1.9, 1.95, 0.05], mould);
  m.box([mid, 8.18, 0.63], [1.72, 1.8, 0.05], blueGlass);
  m.box([mid, 8.18, 0.66], [0.06, 1.8, 0.03], mould);
  emblem(m, mid, 10.75);
  // Moulded edge and a strip of red tiles, on both sides of the block.
  for (const [a, b] of [
    [0, 12.5],
    [17.6, SHOP + 0.4],
  ]) {
    const [x0, x1] = span(a, b);
    m.box([(x0 + x1) / 2, TOP, 0.12], [x1 - x0, 0.3, 0.5], mould);
    m.at(0, 0, 0.2, 0, () =>
      tiled(m, [x0, x1], TOP + 0.3, { deep: 1.5, rise: 0.7 }),
    );
  }
  // Name in Latin letters left of the block, in Arabic right of it.
  const [left, right] = land === "left" ? [9.7, 20.4] : [-20.4, -9.7];
  const red = { color: "#8d2c2b", deep: 0.05, font: "roman" } as const;
  letters(m, "Bridge", [left + 0.15, 6.95, 0.02], 0, { ...red, high: 0.72 });
  letters(m, "the", [left - 0.55, 7.62, 0.02], 0, { ...red, high: 0.3 });
  letters(m, "ذا بريدج", [right, 6.95, 0.02], 0, { ...red, high: 0.74 });
}

/** The shop on the ground below the house at the sea. */
function brands(m: Street) {
  const orange = "#f07b1c";
  const sun = "#f6c21c";
  const blob = (
    x: number,
    y: number,
    w: number,
    h: number,
    words: string[],
  ) => {
    shapeOn(
      m,
      Array.from({ length: 16 }, (_, i): Point => {
        const a = (i / 16) * Math.PI * 2;
        return [x + (Math.cos(a) * w) / 2, y + (Math.sin(a) * h) / 2];
      }),
      0.03,
      paint(sun, 0.6),
      0.03,
    );
    rows(
      m,
      [x, y, 0.07],
      0,
      [w * 0.8, h * 0.6],
      words.map((q) => ({ words: q, high: 0.2, color: "#3a342c", bold: 0.05 })),
    );
  };
  // To the road: a deep doorway in dark grey, cream walls with yellow spots.
  m.at(SHOP, 0, WIDE / 2, -Math.PI / 2, () => {
    const h = WIDE / 2;
    pierce(
      m,
      [-h, h],
      [-0.4, FLOOR],
      [
        {
          x: 3.4,
          w: 3.6,
          top: 3.4,
          flat: true,
          back: facade("#3a3c3e", "#f3dfb8", {
            pane: 1.2,
            storey: 3.6,
            band: 0.03,
            pier: 0.05,
            depth: 0.1,
          }),
          deep: 1.6,
        },
      ],
      wall,
    );
    m.box([3.4, 3.6, 0.08], [7.2, 1.5, 0.16], paint("#3d4043", 0.25));
    m.box([0, 0, 0.05], [WIDE, 1.1, 0.08], paint("#4b4d4f", 0.2));
    letters(m, "Brands For Less", [3.6, 4.35, 0.17], 0, {
      high: 0.42,
      color: orange,
      light: "front",
      deep: 0.05,
    });
    m.box([0.62, 4.05, 0.17], [0.34, 0.62, 0.04], lamp(orange, 0.9));
    blob(-2, 3.6, 2.6, 2, ["HIGH", "QUALITY"]);
    blob(-6, 3.5, 2.2, 1.8, ["SMILES"]);
  });
  // To the roundabout: framed pictures and the same spots.
  m.at(0, 0, WIDE, 0, () => {
    pierce(m, [SHOP, 39.4], [-0.4, FLOOR], [], wall);
    m.box(
      [(SHOP + 39.4) / 2, 0, 0.05],
      [39.4 - SHOP, 1.1, 0.08],
      paint("#4b4d4f", 0.2),
    );
    for (const [i, x] of [30.2, 32.3, 34.4].entries())
      poster(m, [x, 2.9, 0.03], 0, {
        w: 1.6,
        h: 2.2,
        seed: 6 + i * 7,
        colors: ["#e9d9c2", "#c4574a"],
        rows: i === 1 ? [{ words: "FIND YOUR STYLE", high: 0.16 }] : [],
      });
    blob(37.2, 3.1, 2.6, 2.2, ["SMILE YOU", "JUST PAID", "LESS!"]);
    letters(m, "Brands For Less", [33.6, 4.95, 0.03], 0, {
      high: 0.44,
      color: orange,
      light: "front",
      deep: 0.05,
    });
  });
}

/** Cream house of two storeys at the end by the sea. */
function house(m: Street) {
  const [x0, x1] = [SHOP, LONG];
  const top = 10.9;
  // Towards the Sofitel: plain, three arched windows upstairs, an arched door.
  m.at(0, 0, 0, Math.PI, () => {
    pierce(
      m,
      [-x1, -x0],
      [-0.4, FLOOR],
      [
        { x: -42, w: 1.7, top: 3, back: soot, deep: 0.4 },
        { x: -47.4, w: 2.2, top: 3.2, back: blueGlass, deep: 0.3 },
      ],
      pale,
    );
    panel(m, -x1, -38.4, TOP - 0.02, top, 0.02, pale);
    for (const x of [-52.4, -48.8, -45.2]) {
      const arched = (r: number): Point[] => [
        [x - r, 7.5],
        [x + r, 7.5],
        ...Array.from({ length: 9 }, (_, i): Point => {
          const a = (i / 8) * Math.PI;
          return [x + Math.cos(a) * r, 9.2 + Math.sin(a) * r];
        }),
      ];
      shapeOn(m, arched(0.68), 0.02, mould, 0.04);
      shapeOn(m, arched(0.54), 0.05, soot, 0.03);
    }
  });
  // The end to the sea with narrow arched windows, corners rounded.
  m.at(x1, 0, WIDE / 2, Math.PI / 2, () => {
    const h = WIDE / 2;
    pierce(
      m,
      [-h, h],
      [-0.4, 6.2],
      [{ x: -3, w: 2.4, top: 3.3, back: soot, deep: 0.4 }],
      pale,
    );
    pierce(
      m,
      [-h, h],
      [6.2, top],
      [-4.6, 0, 4.6].map((x) => pierceWindow(x, 0.9, 7.3, 9.4, 0)),
      pale,
    );
  });
  m.at(0, 0, WIDE, 0, () => {
    pierce(m, [47.9, x1], [-0.4, FLOOR], [], pale);
    panel(m, 38, x1, TOP - 0.02, top, 0.02, pale);
  });
  m.box([(x0 + x1) / 2, top, WIDE / 2], [x1 - x0, 0.24, WIDE + 0.5], mould);
  for (const [z, turn] of [
    [WIDE, 0],
    [0, Math.PI],
  ])
    m.at(0, 0, z, turn, () =>
      tiled(m, turn ? [-x1, -38] : [38, x1], top + 0.24, {
        deep: 2.2,
        rise: 0.9,
      }),
    );
  // Lower wing with a roof terrace behind small arches.
  const [a, b, d] = [39.3, 47.9, 8.5];
  m.box([(a + b) / 2, -0.4, WIDE + d / 2], [b - a, 7.8, d], pale);
  m.box([(a + b) / 2, 7.4, WIDE + d / 2], [b - a + 0.3, 0.2, d + 0.3], mould);
  const rail = facade("#e6dcc8", "#8d8068", {
    pane: 0.42,
    storey: 0.95,
    band: 0.14,
    pier: 0.42,
    depth: 0.15,
  });
  for (const [x, z, w, t] of [
    [(a + b) / 2, WIDE + d, b - a, 0],
    [a, WIDE + d / 2, d, -Math.PI / 2],
    [b, WIDE + d / 2, d, Math.PI / 2],
  ])
    m.at(x, 0, z, t, () => {
      panel(m, -w / 2, w / 2, 7.6, 8.55, 0, rail);
      m.box([0, 8.55, 0], [w, 0.12, 0.26], mould);
      m.box([0, 7.6, -0.12], [w, 0.95, 0.1], pale);
    });
}

/** Wall of light that faces the walk, at the side of the house. */
function light(m: Street) {
  const [x0, x1, out, top] = [30.6, 37.6, 8, 14];
  const mid = (x0 + x1) / 2;
  m.box([mid, -0.4, -out / 2], [x1 - x0, top + 0.4, out], pale);
  m.box([mid, top, -out / 2], [x1 - x0 + 0.2, 0.16, out + 0.2], mould);
  m.at(mid, 0, -out, Math.PI, () => {
    m.box([0, 2.5, 0.06], [x1 - x0 - 0.2, 11.2, 0.12], soot);
    picture(m, [0, 9.2, 0.13], 0, {
      w: x1 - x0 - 0.5,
      h: 7.6,
      seed: 4,
      colors: ["#8f1f16", "#e0852f"],
      glow: 1,
    });
    m.box([0, 2.72, 0.13], [x1 - x0 - 0.5, 2.6, 0.02], lamp("#f3f1ec", 0.8));
    rows(
      m,
      [0, 4.05, 0.16],
      0,
      [6, 2.2],
      [
        { words: "New location in Rimal GF", high: 0.3, color: "#4a4540" },
        { words: "just a few steps away", high: 0.3, color: "#4a4540" },
        { words: "الموقع الجديد في رمال", high: 0.34, color: "#4a4540" },
        { words: "على بعد خطوات قليلة", high: 0.34, color: "#4a4540" },
      ],
    );
  });
  // Clipped hedge along the drive before it.
  hedge(
    m,
    [
      [x0 - 1, -out - 1.6],
      [LONG - 4, -out - 1.6],
      [LONG - 1, -4],
    ],
    0.1,
    { wide: 0.9, high: 0.8 },
  );
}

export function theBridge() {
  const m = new Street(120);
  // Floor over the road: smooth, with small dark spots, a slot and a hanging lamp.
  m.box([SHOP / 2, FLOOR, WIDE / 2], [SHOP, 0.3, WIDE - 0.1], under);
  m.box([LONG / 2, TOP, WIDE / 2], [LONG, 0.3, WIDE - 0.4], pale);
  near(m, () => {
    for (const x of [5, 11, 17, 23])
      for (const z of [3, 8.2, 13.4])
        m.box([x, FLOOR - 0.03, z], [0.2, 0.05, 0.2], lamp("#ffe2b4", 0.7));
    m.box([15.4, FLOOR - 0.025, WIDE / 2], [0.12, 0.04, WIDE - 1], soot);
  });
  turned(
    m,
    [15, FLOOR - 0.9, 3.4],
    [
      [0.05, 0.9],
      [0.32, 0.5],
      [0.38, 0.1],
      [0, 0.02],
    ],
    metal("#8c8a86", 0.2),
    10,
  );
  m.at(0, 0, WIDE, 0, () => side(m, "left"));
  m.at(0, 0, 0, Math.PI, () => side(m, "right"));
  // Round lantern on the roof behind the block.
  turned(
    m,
    [16.6, TOP, WIDE / 2],
    [
      [3.4, 0],
      [3.4, 1.9],
      [3.7, 2],
      [3.7, 2.25],
      [0, 2.3],
    ],
    paint("#efeae0", 0.4),
    20,
  );
  for (const [x, z, w, h] of [
    [8, 6, 2.4, 1.3],
    [23.5, 9.5, 3, 1.5],
    [43, 7, 4, 1.6],
  ])
    m.box([x, TOP + 0.3, z], [w, h, 2], paint("#b9b7b0", 0.1));
  brands(m);
  house(m);
  light(m);
  const group = m.build(walkSkin());
  group.rotation.y = heading(THE_BRIDGE, [-14268.2, 13260.3]);
  return group;
}
