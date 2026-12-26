// Between Al Seba Street and the ramps to Sheikh Zayed Road: Marina Suites and
// Stella di Mare. Opal, Escan and Marina Park are in files nasaq-*, Manchester Tower
// is in seba-manchester.ts.

import type { Model } from "./coat";
import { paint, paved, turned } from "./coat";
import type { Point } from "./kit";
import {
  blank,
  CLEAR,
  curtain,
  door,
  frame,
  House,
  loggia,
  shops,
  windows,
} from "./marina-east-kit";
import { PLANS } from "./marina-east-plans";
import type { Place } from "./marina-west-kit";

/** Marina Suites: rounded white balconies, green glass, brown lower floors. */
function suites(p: Place) {
  const white = "#e0dacb";
  const brown = "#a88a72";
  const skin = paint(white, 0.14);
  const F = 3.3;
  const slab = { out: 1.4, swell: 0.6, edge: skin, rail: CLEAR };
  const h = new House(p, PLANS.suites, F, skin, {
    p: { look: blank(white) },
    g: {
      look: curtain("#4c7f76", "#2c6a60", { band: 0.08, pane: 1.4 }),
      out: 0.4,
    },
    b: { look: loggia(white, { band: 0.1, inside: "#4a4842" }), slab },
    w: { look: windows(white, "#2f6158", 3, 0.4, 0.45) },
    q: { look: windows(brown, "#2f6158", 3, 0.34, 0.4) },
    d: { look: loggia(brown, { band: 0.1, inside: "#4a4038" }), slab },
  });
  const foot = 4.8;
  const mid = foot + F * 4;
  const top = foot + F * 16;
  h.body(0, foot, shops(brown, foot));
  h.walls(
    [
      "q1",
      "q3 d5 q2 d5 q3",
      "q1",
      "d1",
      "d1",
      "d1",
      "d1",
      "d1",
      "q3 d5 q2 d5 q3",
      "q1",
      "q1",
      "q1",
    ],
    foot,
    mid,
    null,
  );
  h.walls(
    [
      "g1",
      "g2 b5 g2 b5 g2",
      "g1",
      "b1",
      "b1",
      "b1",
      "b1",
      "g1",
      "g2 b5 w2 g2 b5 g2",
      "g1",
      "b1",
      "g1",
    ],
    mid,
    top,
  );
  h.body(top, top + 1.4, skin);
  for (const k of [0, 2, 7, 9])
    h.on(k, (m, l) =>
      m.box(
        [0, top, -1.5],
        [l, 4.6, 3],
        curtain("#d9d5c8", "#2c6a60", { pane: 1.4 })(l, F),
      ),
    );
  h.on(4, (m) => {
    m.box([0, top, -9], [9, 3.8, 9], skin);
    m.bar(
      [
        [0, top + 3, -4],
        [0, top + 14, -4],
      ],
      0.5,
      skin,
      6,
      0.05,
    );
  });
}

/** Stella di Mare: ribbons of blue glass, a name blade, a lower front block. */
function diMare(p: Place) {
  const white = "#d9dcdc";
  const skin = paint(white, 0.14);
  const F = 3.5;
  // Sky-blue mirror glass between pale bands of metal, two parts to one.
  const ribbon = curtain(white, "#5a9fdc", {
    band: 0.33,
    pane: 1.5,
    pier: 0.02,
  });
  const h = new House(p, PLANS.diMare, F, skin, {
    g: { look: ribbon },
    d: {
      look: loggia("#5a6066", { band: 0.16, inside: "#15181b", depth: 2.6 }),
    },
    // Grey shaft with a dark recess to a storey.
    s: { look: windows("#a4a9ac", "#1b2024", 2.6, 0.3, 0.42), out: 0.6 },
    p: { look: blank(white) },
  });
  const foot = 11;
  const belt = foot + F * 14;
  const top = belt + 5 + F * 17;
  h.body(
    0,
    foot,
    // Closed walls of pale stone towards the street.
    paved("#aca79b", 1.4, 0.7, 0.08),
    skin,
    1.6,
  );
  h.belt(foot - 0.6, foot + 0.6, 2, skin);
  const rows = ["g15 d3 g13", "g7 s3 g12", "g13 d3 g15", "g20"];
  const above = ["g15 g3 g13", "g7 s3 g12", "g13 g3 g15", "g20"];
  h.walls(rows, foot, belt, null)
    .walls(rows, belt + 5, belt + 5 + F * 7)
    .walls(above, belt + 5 + F * 7, top);
  // The storey of the machines: upright slats in brown grey.
  h.body(
    belt,
    belt + 5,
    curtain("#8f8373", "#5d5449", { pane: 0.7, band: 0.05, pier: 0.4 })(30, 5),
  );
  h.body(
    top,
    top + 6.5,
    loggia(white, {
      pane: 1.8,
      pier: 0.3,
      band: 0.3,
      inside: "#5f7488",
      depth: 0.5,
    })(30, 3.25),
  );
  // Lower block with a white frame round a sky terrace on the eastern corner.
  h.on(3, (m, l) => {
    const y = foot + F * 11;
    m.box([-1, foot, 1.4], [l + 2, y - foot, 2.8], ribbon(l, F));
    m.box([-1, y, 1.4], [l + 2, 0.7, 3], skin);
    frame(m, [-l / 2 - 2, l / 2 - 5], [y + 0.7, y + 6], 0.9, 2.9, skin, 0);
    // The blade with the name.
    m.box([-l / 2 + 3.4, y + 6, 0.5], [5.4, top - y - 1, 1], skin);
    door(m, 3, 8, 4, skin, 7);
  });
  h.on(0, (m, l) => {
    const y = foot + F * 10;
    m.box([l / 2 - 7, foot, 1.2], [14, y - foot, 2.4], ribbon(14, F));
    m.box(
      [l / 2 - 15, foot, 1.3],
      [2.6, y - foot + 3, 2.8],
      curtain("#a9b2b4", "#5f7f7c", { pane: 1.3 })(2.6, F),
    );
    ornament(m, l / 2 - 9.6, l / 2 + 0.6);
  });
  h.on(1, (m, l) => {
    ornament(m, -l / 2 - 0.6, -l / 2 + 6.4);
    // Glass wing without bands at the right, an open storey over it.
    const [x0, x1, y] = [l / 2 - 11.6, l / 2 + 0.6, foot + F * 5];
    m.box(
      [(x0 + x1) / 2, foot, 0.9],
      [x1 - x0, y - foot, 1.8],
      curtain("#7fb4d6", "#3c97d0", { pane: 1.5, band: 0.05, pier: 0.02 })(
        x1 - x0,
        F / 2,
      ),
    );
    m.box([(x0 + x1) / 2, y, 1], [x1 - x0, 0.9, 2.2], skin);
    m.box([(x0 + x1) / 2, y + 0.9, 0.2], [x1 - x0, 5, 0.4], paint("#22272b"));
    for (const x of [x0 + 0.5, x0 + 4.2, x0 + 7.9, x1 - 0.5])
      m.box([x, y + 0.9, 1], [1, 5, 1.8], skin);
    m.box([(x0 + x1) / 2, y + 5.9, 1], [x1 - x0, 0.8, 2.2], skin);
  });
  /** Square frame round the front corner, white curves before the glass in it. */
  function ornament(m: Model, x0: number, x1: number) {
    const [y0, y1] = [top - 17, top - 2.6];
    m.box([(x0 + x1) / 2, y0, 0.6], [x1 - x0, 0.9, 1.2], skin);
    m.box([(x0 + x1) / 2, y1 - 0.9, 0.6], [x1 - x0, 0.9, 1.2], skin);
    const edge = x0 < 0 && x1 < 0 ? x1 - 0.45 : x0 + 0.45;
    m.box([edge, y0, 0.6], [0.9, y1 - y0, 1.2], skin);
    m.box(
      [(x0 + x1) / 2, y0 + 0.9, 0.15],
      [x1 - x0, y1 - y0 - 1.8, 0.3],
      paint("#234a78"),
    );
    const w = x1 - x0;
    for (let i = 0; i < 9; i++) {
      const from = x0 + 0.8 + (i / 8) * (w - 1.6);
      const lean = Math.sin(i * 2.1) * 0.32 * w;
      m.bar(
        Array.from({ length: 9 }, (_, k): [number, number, number] => {
          const t = k / 8;
          const x = from + lean * Math.sin(t * Math.PI * (1 + (i % 3) * 0.4));
          return [
            Math.min(Math.max(x, x0 + 0.3), x1 - 0.3),
            y0 + 0.9 + t * (y1 - y0 - 1.8),
            0.75,
          ];
        }),
        0.17,
        skin,
        4,
      );
    }
  }
  const letters = "STELLA DI MARE";
  [...letters].forEach((c, i) => {
    if (c !== " ")
      h.sign(
        3,
        -11.2 + 3.4,
        foot + F * 12 + 40 - i * 2.7,
        c,
        1.9,
        "#55595c",
        false,
        1.3,
      );
  });
  // Entrance lounge with the sign to the junction.
  const lounge: Point[] = [
    [-545, 1016],
    [-556, 1048],
    [-536, 1036],
  ];
  const l = new House(p, lounge, 5, skin);
  l.body(
    0,
    6.4,
    curtain("#2d4a50", "#1d5a62", { pane: 2, band: 0.04 })(20, 6),
    skin,
  );
  l.belt(6, 7, 0.4);
  l.on(2, (m) => {
    m.box([0, 7, 0], [11, 2.6, 0.4], paint("#eceae5", 0.6));
    turned(
      m,
      [0, 10.4, 0],
      [
        [0.3, -1],
        [1.2, 0],
        [0.2, 1],
      ],
      paint("#8a7b5c"),
      5,
    );
  });
  l.sign(2, 0, 8.3, "STELLA DI MARE HOTEL", 1, "#3c3f42", false, 0.4);
}

export function gate(p: Place) {
  suites(p);
  diMare(p);
}
