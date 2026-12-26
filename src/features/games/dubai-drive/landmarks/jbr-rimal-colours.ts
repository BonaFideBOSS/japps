// The coloured shops of The Walk between The Food Square and Allo Beirut: ice cream with
// a cone as high as the house, a blue star front, Discover Dubai with its wheel, its
// cloud and letters full of bulbs. Shapes and places were measured on photographs.
import type { Site } from "./blue-kit";
import { diamonds, shop } from "./blue-skin";
import { facade, goods, lamp, paint, turned, type Vec, weave } from "./coat";
import {
  type Arch,
  dark,
  mould,
  ochre,
  pale,
  pierce,
  plinth,
  shapeOn,
  soot,
} from "./jbr-front-kit";
import { DECK } from "./jbr-kit";
import { BRIDGE_END } from "./jbr-rimal";
import { black, CORNER, circle, white } from "./jbr-rimal-north";
import { panel } from "./jlt-kit";
import type { Point } from "./kit";
import { ribs } from "./marina-walk-skin";

/** Front of the ice cream shop: a cone taller than a door and two lollies. */
export function iceCream(s: Site) {
  const { m } = s;
  const yellow = paint("#e3b31c", 0.6);
  const sky = paint("#3aa4d8", 0.6);
  const pink = paint("#d23aa0", 0.7);
  s.on(CORNER, BRIDGE_END, () => {
    pierce(
      m,
      [17.2, 21.4],
      [-0.4, 9.1],
      [
        {
          x: 19.5,
          w: 1.9,
          top: 3,
          flat: true,
          back: shop("#efe9e4", "#fff6e6", 0.95, 3, 27, 1),
          deep: 0.7,
          reveal: white,
        },
      ],
      yellow,
      0.12,
    );
    for (const x of [17.2, 21.4])
      m.box([x, -0.4, -0.2], [0.04, 9.5, 0.66], yellow);
    m.box([19.3, 9.1, -0.2], [4.3, 0.12, 0.7], yellow);
    panel(m, 17.24, 18.1, 0, 8.4, 0.15, sky);
    panel(m, 20.6, 21.36, 0, 3.6, 0.15, sky);
    // Cone of waffle, three rings of cream and coloured drops.
    turned(
      m,
      [19.2, 3.3, 0.5],
      [
        [0.06, 0],
        [0.98, 3],
        [1.02, 3.15],
        [0.7, 3.2],
      ],
      weave("#dfae68", "#a87439", 0.22, 0.5),
      14,
    );
    turned(
      m,
      [19.2, 6.3, 0.5],
      [
        [0.9, 0],
        [1.28, 0.3],
        [1.12, 0.72],
        [0.92, 0.78],
        [1.02, 1.08],
        [0.84, 1.4],
        [0.62, 1.44],
        [0.68, 1.72],
        [0.42, 2.1],
        [0.02, 2.5],
      ],
      paint("#a82db2", 0.7),
      16,
    );
    m.fine = true;
    const drops = ["#f4d03a", "#36b7d9", "#f3f0ea", "#ef6a3a"];
    for (let i = 0; i < 18; i++) {
      const t = i * 2.4;
      const y = 6.55 + (i % 6) * 0.27;
      const r = 1.22 - (i % 6) * 0.13;
      m.box(
        [19.2 + Math.cos(t) * r, y, 0.5 + Math.abs(Math.sin(t)) * r],
        [0.12, 0.12, 0.12],
        paint(drops[i % 4], 0.7),
      );
    }
    m.fine = false;
    // The yellow lolly leans over the cone, a corner bitten off.
    m.at(18.3, 4.55, 1.25, 0, () => {
      const lean = ([x, y]: Point): Point => [
        x * 0.93 - y * 0.36,
        x * 0.36 + y * 0.93,
      ];
      const shape = (
        [
          [-0.5, -1],
          [0.5, -1],
          [0.5, 0.55],
          [0.32, 0.62],
          [0.26, 0.86],
          [0.02, 0.9],
          [-0.12, 1.12],
          [-0.42, 1.02],
          [-0.5, 0.85],
        ] as Point[]
      ).map(lean);
      shapeOn(m, shape, 0, paint("#edc32a", 0.7), 0.24);
      const stick = (
        [
          [-0.09, -1.75],
          [0.09, -1.75],
          [0.09, -1],
          [-0.09, -1],
        ] as Point[]
      ).map(lean);
      shapeOn(m, stick, 0.06, paint("#efe7d6", 0.6), 0.1);
    });
    // Pink one beside the door, melting downwards.
    m.at(20.95, 0, 0.2, 0, () => {
      shapeOn(
        m,
        [
          [-0.42, 1.9],
          [-0.3, 1.55],
          [-0.18, 1.95],
          [-0.04, 1.3],
          [0.1, 1.9],
          [0.24, 1.6],
          [0.42, 2],
          [0.42, 3.4],
          [0.24, 3.78],
          [-0.24, 3.78],
          [-0.42, 3.4],
        ],
        0,
        pink,
        0.2,
      );
      m.box([0, 0.85, 0.1], [0.14, 0.24, 0.1], pink);
    });
    m.at(20.4, 8.85, 0.5, 0, () => {
      shapeOn(m, circle(0, 0, 0.72), 0, white, 0.16);
      shapeOn(m, circle(0, 0, 0.5, 14), 0.17, lamp("#ff7ac0", 0.7));
      m.box([0, -0.1, -0.35], [0.1, 0.1, 0.7], soot);
    });
    // Tall glass of the lift, a plain wall, and the passage with scooters.
    panel(
      m,
      21.4,
      23.4,
      0.05,
      7.2,
      -0.12,
      facade("#9fb1b0", "#1d5e62", {
        pane: 1,
        storey: 2.4,
        band: 0.03,
        pier: 0.05,
        depth: 0.1,
      }),
    );
    for (const x of [21.46, 23.34])
      m.box([x, -0.4, -0.05], [0.12, 7.9, 0.24], soot);
    pierce(
      m,
      [23.4, 29.8],
      [-0.4, 5.8],
      [
        {
          x: 28.4,
          w: 2.1,
          top: 5.5,
          back: paint("#a88b52", 0.5),
          deep: 3.4,
          reveal: ochre,
        },
      ],
      pale,
    );
    m.box([28.7, 0, -3.3], [1.1, 2.3, 0.1], dark);
    for (const x of [27, 29.6]) {
      m.box([x, -0.4, 0.07], [0.5, 1.25, 0.24], plinth);
      m.box([x, 4.15, 0.06], [0.52, 0.16, 0.22], mould);
    }
    m.box([24.9, 4.15, 0.02], [2.9, 0.12, 0.12], mould);
  });
}

/** Blue-grey front with lit slats in its arch and a star over the door. */
export function detox(s: Site) {
  const { m } = s;
  const [a, b] = [CORNER, BRIDGE_END];
  const slate = paint("#748aa8", 0.5);
  s.on(a, b, () => {
    pierce(
      m,
      [29.8, 33.2],
      [-0.4, 4],
      [
        {
          x: 31.5,
          w: 1.7,
          top: 2.95,
          flat: true,
          back: goods("#e9eef2", "#8fb6d8", 0.22, 0.4, 0.8, 1),
          deep: 0.6,
        },
      ],
      slate,
      0.16,
    );
    pierce(
      m,
      [29.8, 33.2],
      [4, DECK + 0.4],
      [
        {
          x: 31.5,
          w: 1.9,
          foot: 4.55,
          top: 7.1,
          back: ribs("#26282b", 0.12, "#101113"),
          deep: 0.25,
        },
      ],
      slate,
      0.16,
    );
    for (let i = 0; i < 5; i++)
      m.box(
        [30.8 + i * 0.35, 4.6, 0],
        [0.05, i === 2 ? 2.4 : i % 4 ? 2.25 : 1.75, 0.06],
        lamp("#fff0b8", 1),
      );
    m.box([31.5, 2.5, 0.2], [1.75, 0.42, 0.1], black);
    m.box([31.5, 3.72, 0.22], [0.5, 0.5, 0.12], lamp("#2f7fd6", 0.8));
    m.box([31.5, 3.87, 0.3], [0.2, 0.2, 0.04], lamp("#ffffff", 1));
    m.fine = true;
    m.box([29.95, 3.6, 0.65], [0.1, 0.55, 0.62], black);
    m.fine = false;
  });
  s.sign(a, b, 31.5, 3.36, "DETOX STAR", {
    high: 0.3,
    color: "#ffffff",
    out: 0.24,
  });
  s.sign(a, b, 31.5, 2.72, "MOBILE PHONE ACCESSORIES", {
    high: 0.12,
    color: "#e8e6df",
    out: 0.27,
  });
}

/** An upright sign with a crook at its end, edged with bulbs. */
function crook(
  s: Site,
  x: number,
  y: number,
  h: number,
  hex: string,
  flip: boolean,
) {
  const { m } = s;
  m.at(x, y, 0.32, 0, () => {
    const look = paint(hex, 0.8);
    m.box([0, 0, 0.05], [0.42, h, 0.22], look);
    const e = flip ? 0 : h;
    m.box([0.26, e - (flip ? 0 : 0.45), 0.05], [0.5, 0.45, 0.22], look);
    m.box([0.46, e - (flip ? -0.3 : 0.95), 0.05], [0.3, 0.55, 0.22], look);
    m.fine = true;
    for (let k = 0; k < h / 0.32; k++)
      for (const u of [-0.15, 0.15])
        m.box(
          [u, 0.12 + k * 0.32, 0.17],
          [0.06, 0.06, 0.05],
          lamp("#fff3c8", 1),
        );
    m.fine = false;
  });
}

/** Discover Dubai: rhombs in loud colours, a big wheel, D X B in bulbs. */
export function discover(s: Site) {
  const { m } = s;
  const [a, b] = [CORNER, BRIDGE_END];
  const sea = paint("#1c96ad", 0.6);
  const magenta = diamonds("#d43fb6", "#e78fd6", 1.3, 0.3);
  const violet = paint("#6d3fa6", 0.6);
  const door = (x: number, w: number, top: number, seed: number): Arch => ({
    x,
    w,
    top,
    back: shop("#26343a", "#fff0cf", w / 2, top, seed, 1),
    deep: 0.55,
  });
  s.on(a, b, () => {
    pierce(
      m,
      [33.2, 44.4],
      [-0.4, 7.9],
      [
        door(35, 2, 6.7, 34),
        {
          x: 38.4,
          w: 2,
          top: 3,
          flat: true,
          back: shop("#26343a", "#fff0cf", 1, 3, 35, 1),
          deep: 0.8,
        },
        door(42.6, 1.9, 6.7, 36),
      ],
      sea,
      0.2,
    );
    for (const x of [33.2, 44.4]) m.box([x, -0.4, 0.1], [0.05, 8.3, 0.24], sea);
    m.box([38.8, 7.9, 0.12], [11.4, 0.16, 0.4], sea);
    // Fields of rhombs on the piers.
    panel(m, 36.02, 37.38, 0.1, 7.8, 0.225, magenta);
    panel(m, 39.42, 40.1, 0.1, 7.8, 0.225, violet);
    panel(
      m,
      40.1,
      41.62,
      0.1,
      7.8,
      0.225,
      diamonds("#e9f1ea", "#1f6a4a", 1.4, 0.5),
    );
    panel(
      m,
      33.3,
      33.98,
      0.1,
      7.8,
      0.225,
      diamonds("#1c96ad", "#c13fae", 0.7, 0.35),
    );
    panel(
      m,
      43.6,
      44.3,
      0.1,
      7.8,
      0.225,
      diamonds("#1c96ad", "#e06ac0", 0.7, 0.3),
    );
    m.fine = true;
    // Little stars between them.
    for (const [x, y] of [
      [36.3, 7.3],
      [37, 6.8],
      [36.5, 5.7],
      [37.1, 2.2],
      [36.4, 1.4],
      [40.4, 7.2],
      [41.3, 6.4],
      [33.6, 6.6],
      [33.7, 5.4],
      [44, 6.9],
      [43.9, 2],
    ])
      shapeOn(
        m,
        [
          [x, y - 0.22],
          [x + 0.05, y - 0.05],
          [x + 0.22, y],
          [x + 0.05, y + 0.05],
          [x, y + 0.22],
          [x - 0.05, y + 0.05],
          [x - 0.22, y],
          [x - 0.05, y - 0.05],
        ],
        0.24,
        paint("#f4e06a", 0.8),
        0.03,
      );
    m.fine = false;
    // The wheel over the middle door: rim, spokes and hub.
    const [cx, cy, r] = [38.4, 5.9, 1.38];
    const spoke = paint("#26b3bd", 0.7);
    const rim = Array.from({ length: 21 }, (_, i): Vec => {
      const t = (i / 20) * Math.PI * 2;
      return [cx + Math.cos(t) * r, cy + Math.sin(t) * r, 0.42];
    });
    m.bar(rim, 0.09, spoke, 5);
    m.bar(
      rim.map(
        ([x, y, z]): Vec => [cx + (x - cx) * 0.86, cy + (y - cy) * 0.86, z],
      ),
      0.045,
      spoke,
      4,
    );
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2;
      m.bar(
        [
          [cx, cy, 0.42],
          [cx + Math.cos(t) * r, cy + Math.sin(t) * r, 0.42],
        ],
        0.028,
        spoke,
        3,
      );
    }
    shapeOn(m, circle(cx, cy, 0.3, 12), 0.34, spoke, 0.2);
    // A cloud with the welcome, on a pink crown.
    const cloud = Array.from({ length: 24 }, (_, i): Point => {
      const t = (i / 24) * Math.PI * 2;
      const k = 1 + 0.09 * Math.cos(t * 7);
      return [cx + 0.1 + Math.cos(t) * 1.42 * k, 3.82 + Math.sin(t) * 0.74 * k];
    });
    shapeOn(m, cloud, 0.45, paint("#efe8d6", 0.8), 0.4);
    shapeOn(
      m,
      [
        [cx - 0.3, 4.52],
        [cx + 0.5, 4.52],
        [cx + 0.62, 4.9],
        [cx + 0.36, 4.72],
        [cx + 0.1, 5],
        [cx - 0.16, 4.72],
        [cx - 0.42, 4.9],
      ],
      0.6,
      paint("#e65fbd", 0.8),
      0.12,
    );
    // D, X and B one above the other, each a box with bulbs.
    const letter = (ch: string, y: number, hex: string) => {
      const look = paint(hex, 0.9);
      const [x, z, w, h] = [40.86, 0.42, 1.25, 1.5];
      const slabs: [number, number, number, number, number?][] =
        ch === "X"
          ? [
              [0, 0, 0.36, 1.78, 0.62],
              [0, 0, 0.36, 1.78, -0.62],
            ]
          : [
              [-w / 2 + 0.18, 0, 0.36, h],
              [0, h / 2 - 0.17, w - 0.3, 0.34],
              [0, -h / 2 + 0.17, w - 0.3, 0.34],
              ...(ch === "B"
                ? ([
                    [w / 2 - 0.18, h / 4 - 0.02, 0.34, 0.52],
                    [w / 2 - 0.18, -h / 4 + 0.02, 0.34, 0.52],
                    [0, 0, w - 0.36, 0.28],
                  ] as [number, number, number, number][])
                : ([[w / 2 - 0.18, 0, 0.36, h - 0.5]] as [
                    number,
                    number,
                    number,
                    number,
                  ][])),
            ];
      for (const [u, v, p, q, lean = 0] of slabs) {
        const [c, d] = [Math.cos(lean), Math.sin(lean)];
        const at = (k: number, n: number): Point => [
          x + u + k * c - n * d,
          y + v + k * d + n * c,
        ];
        shapeOn(
          m,
          [
            at(-p / 2, -q / 2),
            at(p / 2, -q / 2),
            at(p / 2, q / 2),
            at(-p / 2, q / 2),
          ],
          z + (lean > 0 ? 0.012 : 0),
          look,
          0.24,
        );
        m.fine = true;
        const n = Math.max(Math.round(Math.max(p, q) / 0.27), 1);
        for (let i = 0; i < n; i++) {
          const k = ((i + 0.5) / n - 0.5) * Math.max(p, q);
          const [bx, by] = p > q ? at(k, 0) : at(0, k);
          m.box(
            [bx, by - 0.04, z + 0.27],
            [0.08, 0.08, 0.05],
            lamp("#fff4cf", 1),
          );
        }
        m.fine = false;
      }
    };
    letter("D", 4.15, "#dd55b4");
    letter("X", 2.66, "#3fae5e");
    letter("B", 1.15, "#e6c32c");
    crook(s, 33.68, 0.9, 3.4, "#7a4bb0", false);
    crook(s, 36.6, 2.1, 3.4, "#2f8fd8", true);
    crook(s, 39.75, 0.5, 2.6, "#e6c32c", false);
    crook(s, 43.7, 1.5, 3.4, "#25a7b4", true);
    crook(s, 44.12, 0.5, 1.9, "#e6c32c", true);
  });
  const mid = { out: 0.88 };
  s.sign(a, b, 38.5, 4.32, "W E L C O M E", {
    ...mid,
    high: 0.15,
    color: "#c94aa8",
  });
  s.sign(a, b, 38.5, 4.08, "TO Fabulous", {
    ...mid,
    high: 0.15,
    color: "#2a9fc0",
  });
  s.sign(a, b, 38.5, 3.77, "DISCOVER DUBAI", {
    ...mid,
    high: 0.24,
    color: "#16353f",
  });
  s.sign(a, b, 38.5, 3.42, "JBR", { ...mid, high: 0.2, color: "#c94aa8" });
  for (const x of [35, 42.6])
    s.sign(a, b, x, 5.2, "DISCOVER", {
      high: 0.3,
      color: "#ffffff",
      out: -0.28,
    });
  s.sign(a, b, 35, 4.75, "DUBAI", { high: 0.3, color: "#ffffff", out: -0.28 });
}
