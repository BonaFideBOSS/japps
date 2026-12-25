// Fronts on the street between the mosque and the garden of The Belvedere: the porch
// of Marina Star under a canopy clad in small pale stones, and the lilac front of
// Signature with its name in blue. After photographs from the street, December 2026.
import { lamp, paint } from "./coat";
import type { Point } from "./kit";
import { STAR_BACK, trace } from "./seba-lines";
import { paving } from "./seba-plan";
import { louvreDoors } from "./seba-things";
import { hung, onWall } from "./seba-walls";
import { shopFront } from "./shop-front";
import { potted } from "./street-green";
import { chair, near, parasol, type Street, table } from "./street-kit";
import { block, faces, rod } from "./street-shapes";
import { letters, notice, rows, shape } from "./street-signs";

type To = (p: Point) => Point;

/** Canopy, terrace and shops of Marina Star. */
export function porch(m: Street, to: To) {
  const y = paving(-826, 1050);
  const stone = hung("#a8a196", 0.42, 0.2, 0.05);
  const under = paint("#7d7164", 0.05);
  const line: Point[] = [
    [-809.6, 1040],
    [-808.6, 1051.4],
    [-826, 1052.4],
    [-849.2, 1052.8],
    [-849.6, 1043.6],
  ];
  const ring = line.map(to);
  m.tower(
    [
      { y: y + 4.6, p: ring },
      { y: y + 5.34, p: ring },
    ],
    stone,
    paint("#9a958b"),
  );
  // Seen from below: a skin of the same stones, darker, with lamps in it.
  const flat = (h: number) =>
    ring.map(([x, z]): [number, number, number] => [x, h, z]);
  const [a, b, c, d, e] = flat(y + 4.6);
  faces(m, [a, e, d, c, a, c, b, b], under);
  near(m, () => {
    for (let x = -846; x < -811; x += 4.4)
      for (const z of [1046.4, 1050]) {
        const [u, w] = to([x, z]);
        m.box([u, y + 4.56, w], [0.22, 0.05, 0.22], lamp("#ffe2b0", 0.9));
      }
  });
  // Columns clad in pale slabs, and the end wall with the names of the shops.
  const slab = hung("#b9b0a3", 1.1, 0.9, 0.04);
  for (const x of [-813.6, -822, -830.4, -838.8]) {
    const [u, w] = to([x, 1046.2]);
    m.box([u, y - 0.2, w], [0.95, 4.82, 0.95], slab);
  }
  onWall(
    m,
    to([-849.5, 1050]),
    to([-849.2, 1052.7]),
    (f) => {
      const w = f.wide;
      m.box(
        [w / 2, -0.2, -0.16],
        [w, 4.8, 0.34],
        hung("#a5a7a8", 0.9, 1.6, 0.03),
      );
      m.box([w / 2, 4.05, 0.06], [w, 1.28, 0.16], stone);
      m.box([w / 2, 2.85, 0.05], [w * 0.8, 0.78, 0.08], lamp("#6d1d43", 0.35));
      letters(m, "freshmart", [w * 0.42, 3.3, 0.095], 0, {
        high: 0.24,
        font: "round",
        light: "front",
        wide: w * 0.42,
      });
      m.box(
        [w * 0.42, 3.05, 0.1],
        [w * 0.2, 0.035, 0.01],
        lamp("#e2602c", 0.5),
      );
      near(m, () =>
        letters(m, "Supermarket", [w * 0.75, 3.22, 0.095], 0, {
          high: 0.12,
          wide: w * 0.24,
        }),
      );
      shape(m, "disc", [w / 2, 2.3, 0.03], 0, { size: 0.86, color: "#1c3127" });
      letters(m, "ab", [w / 2 - 0.27, 2.3, 0.034], 0, { high: 0.17, layer: 1 });
      letters(m, "oo", [w / 2 - 0.03, 2.28, 0.034], 0, {
        high: 0.17,
        color: "#e2602c",
        layer: 1,
      });
      letters(m, "za", [w / 2 + 0.22, 2.3, 0.034], 0, { high: 0.17, layer: 1 });
      m.box([w * 0.35, 4.0, 0.01], [0.62, 0.16, 0.04], paint("#141516"));
    },
    y,
  );
  // Shops behind the terrace: the supermarket and a cafe.
  const front = to([-829, 1043.7]);
  const turn = 0.02;
  m.at(front[0], y, front[1], turn, () => {
    shopFront(m, [-6.5, 0, 0], 0, 22, {
      trade: "supermarket",
      high: 3.4,
      seed: 4,
      board: {
        rows: [{ words: "freshmart Supermarket", high: 0.5, light: "front" }],
      },
    });
    shopFront(m, [11.4, 0, 0], 0, 12, { trade: "cafe", high: 3.4, seed: 9 });
  });
  // Tables under the canopy, fan palms and bougainvillea along the glass.
  for (const [x, z, k] of [
    [-812.2, 1048.8, 1],
    [-815.6, 1048.4, 2],
    [-818.9, 1049, 3],
    [-824.6, 1048.7, 4],
    [-828, 1048.6, 5],
    [-833.4, 1049, 6],
  ]) {
    const [u, w] = to([x, z]);
    table(m, [u, y, w], k, { shape: "round", size: 0.8, laid: k });
    for (const s of [0, 1, 2, 3])
      chair(
        m,
        [
          u + Math.cos(s * 1.57 + k) * 0.85,
          y,
          w + Math.sin(s * 1.57 + k) * 0.85,
        ],
        -s * 1.57 - k - Math.PI / 2,
        { kind: "shell", color: "#3a3a3a" },
      );
  }
  for (const [i, x] of [
    -811, -813.4, -816.2, -819.4, -823, -827, -831, -836,
  ].entries()) {
    const [u, w] = to([x, 1050.4]);
    potted(
      m,
      [u, y, w],
      i % 3 === 2
        ? {
            plant: "bougainvillea",
            wide: 0.7,
            high: 0.6,
            color: "#a9aaa4",
            grows: { petals: ["magenta"] },
          }
        : { plant: "areca", wide: 0.62, high: 0.62, color: "#b9bab4" },
    );
  }
  const [px, pz] = to([-841, 1049]);
  parasol(m, [px, y, pz], 0, { wide: 2.6, color: "#d9d2c2" });
  // Kerb of the terrace towards the pavement.
  const edge = trace(STAR_BACK, 44, 67, 5).map(
    (p): [number, number, number] => {
      const [x, z] = to(p);
      return [x, paving(...p) + 0.12, z];
    },
  );
  rod(m, edge, 0.06, paint("#b1aea6"), 4);
}

/** The lilac front of Signature, its band of words, doors and boards. */
export function signatureFront(m: Street, to: To) {
  const [a, b]: Point[] = [
    [-881.6, 1040.1],
    [-860.1, 1044.7],
  ];
  const y = paving(-871, 1046) - 0.1;
  const lilac = paint("#8f8588", 0.04);
  const ring = [a, b, [-862.4, 1033.6], [-883.4, 1030]].map((p) =>
    to(p as Point),
  );
  m.solid(ring, y - 0.4, y + 7.5, lilac, paint("#8d8a88"));
  onWall(
    m,
    to(a),
    to(b),
    (f) => {
      const w = f.wide;
      // White band under the roof edge, letters of blue acrylic with a pale rim.
      m.box([w / 2, 5.72, 0.14], [w + 0.1, 1.86, 0.28], paint("#d9d6d3", 0.12));
      const blue = {
        color: "#2f4f8f",
        side: "#9fb0d0",
        light: "back",
        glow: "#dfe8ff",
      } as const;
      letters(m, "Signature", [w * 0.55, 6.3, 0.3], 0, {
        high: 0.86,
        font: "serif",
        deep: 0.08,
        ...blue,
      });
      letters(m, "HOTEL APARTMENTS & SPA", [w * 0.81, 6.02, 0.3], 0, {
        high: 0.34,
        font: "bold",
        deep: 0.06,
        ...blue,
      });
      letters(m, "سيجنتشر للشقق الفندقية والسبا", [w * 0.66, 7.15, 0.3], 0, {
        high: 0.42,
        deep: 0.06,
        ...blue,
      });
      m.box([w / 2, 0, 0.02], [w, 0.34, 0.06], paint("#1d1d20", 0.03));
      louvreDoors(m, [w - 3.4, 0.35, 0.02], 0, [2.7, 2.9], 3);
      louvreDoors(m, [w * 0.42, 0.35, 0.02], 0, [2, 2.9], 2);
      near(m, () => {
        notice(m, "danger", [w - 4.3, 2.75, 0.12], 0);
        notice(m, "assembly", [w * 0.24, 2.2, 0.03], 0);
        rod(
          m,
          [w * 0.6, 3.6, 0.1, w * 0.72, 3.6, 0.1],
          0.03,
          lamp("#eef0e8", 0.7),
        );
        block(m, [w * 0.585, 3.5, 0.02], [0.16, 0.22, 0.12], paint("#c9b23a"));
      });
      // The board of the paid car park on two trestles behind the fence.
      m.at(w * 0.42, 0, 4.2, 0.5, () => {
        for (const x of [-0.55, 0.55])
          m.box([x, 0, 0], [0.07, 1.3, 0.5], paint("#b9b7b0"));
        block(m, [0, 1.25, 0], [1.75, 2.6, 0.3], paint("#dad9d4", 0.06));
        for (const s of [0, Math.PI])
          m.at(0, 0, 0, s, () => {
            block(
              m,
              [0, 1.31, 0.15],
              [1.62, 2.48, 0.012],
              paint("#26243a", 0.2),
            );
            shape(m, "tile", [0, 3.36, 0.17], 0, {
              size: 0.62,
              color: "#ece9f0",
            });
            letters(m, "P", [0, 3.36, 0.175], 0, {
              high: 0.42,
              font: "bold",
              color: "#26243a",
              layer: 1,
            });
            rows(
              m,
              [0, 2.2, 0.165],
              0,
              [1.56, 1.6],
              [
                { words: "تأجير مواقف السيارات", high: 0.16 },
                { words: "PAID PARKING", high: 0.2, font: "bold" },
                { words: "ONE HOUR 10 dhs", high: 0.12, color: "#e6cf3c" },
                {
                  words: "MONTHLY PARKING AVAILABLE",
                  high: 0.11,
                  color: "#e6cf3c",
                },
                { shapes: ["arrow"], high: 0.24 },
              ],
            );
          });
      });
    },
    y,
  );
}
