// Terraces round Marina Pearl: the pavilion at its northern end, seats, parasols and
// troughs before the shops, pots on tall stands at the southern one. As they were in
// December 2026; x, y and z as in nasaq-pearl.ts.
import { louvres, paint, weave } from "./coat";
import type { Point } from "./kit";
import { chest, count, near, rod, type Street, seat } from "./nasaq-kit";
import { plant, potted } from "./street-green";
import { parasol, shade, table } from "./street-kit";
import { block, dice, faces } from "./street-shapes";

const DECK = 0.86;
const CREAM = paint("#ddd2b0", 0.14);

/** The northern end: lattices of a car park behind a white wall. */
function lattices(m: Street) {
  m.at(-34.6, 0, -19.6, -Math.PI / 2, () => {
    const lace = weave("#cfc3a2", "#3b382f", 0.17);
    for (const [x0, x1] of [
      [0.8, 5.2],
      [6.1, 11.4],
      [12.6, 16.4],
    ])
      chest(m, [x0, x1], [1.35, 4.1], [0.02, 0.07], lace);
    for (const x of [0.4, 5.65, 12, 16.9])
      chest(m, [x - 0.4, x + 0.4], [-0.4, FIRST_LOW], [0, 0.16], CREAM);
    chest(m, [-0.2, 17.6], [-0.4, 1.32], [0.9, 1.1], paint("#d8d5cc", 0.1));
  });
}
const FIRST_LOW = 4.5;

/** Pavilion with two roofs of grey sheet on dark posts, planters round it. */
function pavilion(m: Street) {
  const steel = paint("#4a4f52", 0.03);
  const sheet = louvres("#7d8385", 6, 0.24);
  m.at(-19.6, 0, 7.4, 0, () => {
    const roof = (a: number, y0: number, b: number, y1: number) => {
      const p = (r: number, k: number): Point =>
        [
          [-r, r],
          [r, r],
          [r, -r],
          [-r, -r],
        ][k % 4] as Point;
      for (const k of count(0, 3)) {
        const [[x0, z0], [x1, z1], [x2, z2], [x3, z3]] = [
          p(a, k),
          p(a, k + 1),
          p(b, k + 1),
          p(b, k),
        ];
        faces(
          m,
          [
            [x0, y0, z0],
            [x1, y0, z1],
            [x2, y1, z2],
            [x3, y1, z3],
          ],
          sheet,
        );
        faces(
          m,
          [
            [x1, y0 - 0.02, z1],
            [x0, y0 - 0.02, z0],
            [x3, y1 - 0.04, z3],
            [x2, y1 - 0.04, z2],
          ],
          steel,
        );
      }
      for (const k of count(0, 3)) {
        const [[x0, z0], [x1, z1]] = [p(a, k), p(a, k + 1)];
        rod(m, [x0, y0, z0, x1, y0, z1], 0.05, steel, 4);
      }
    };
    roof(2.15, 2.34, 1.05, 2.86);
    roof(1.2, 3.02, 0.02, 3.42);
    for (const x of [-1.75, 1.75])
      for (const z of [-1.75, 1.75]) {
        m.box([x, 0, z], [0.13, 2.36, 0.13], steel);
        shade(m, [x, 0, z], 0.2, 0.2);
        near(m, () => {
          rod(m, [x, 1.8, z, x - Math.sign(x) * 0.5, 2.3, z], 0.03, steel, 4);
          rod(m, [x, 1.8, z, x, 2.3, z - Math.sign(z) * 0.5], 0.03, steel, 4);
        });
      }
    for (const [x, z, turn] of [
      [-0.95, 1.95, 0],
      [0.95, 1.95, 0],
      [2, 0, Math.PI / 2],
      [-2, 0, Math.PI / 2],
    ]) {
      m.at(x, 0, z, turn, () => {
        block(m, [0, 0, 0], [1.5, 0.72, 0.42], paint("#3f4346", 0.04), {
          r: 0.02,
        });
        for (const i of count(0, 1))
          plant(m, [-0.36 + i * 0.72, 0.7, 0], "bush", {
            wide: 0.72,
            high: 0.42,
            green: "lime",
            seed: i + x * 3,
          });
      });
    }
    table(m, [0, 0, 0], 0, { shape: "square", size: 0.9 });
    for (const [x, z, t] of [
      [0, 0.85, Math.PI],
      [0, -0.85, 0],
      [0.85, 0, -Math.PI / 2],
      [-0.85, 0, Math.PI / 2],
    ])
      seat(m, [x, 0, z], t, "#3a3c3e");
  });
}

/** What stands on the terrace: closed parasols, shrubs in troughs, seats. */
function terrace(m: Street) {
  for (const x of [-6.4, -5.7, 4.6, 11.6, 16.4, 20, 24.6])
    parasol(m, [x, DECK, 2.9], 0, {
      closed: true,
      color: "#9d8f79",
      foot: "none",
    });
  const red = paint("#b5502f", 0.08);
  for (const [x, w] of [
    [-29.4, 1.3],
    [-27.6, 0.9],
    [-25.8, 1.8],
    [-23.2, 1.6],
  ]) {
    block(m, [x, DECK, 3.9], [w, 0.34, 0.34], red, { r: 0.02 });
    near(m, () => {
      for (const i of count(0, Math.round(w / 0.6) - 1))
        plant(m, [x - w / 2 + 0.3 + i * 0.6, DECK + 0.3, 3.9], "bush", {
          wide: 0.62,
          high: 0.46,
          green: "lime",
          petals: i % 3 ? [] : ["yellow"],
          seed: i,
        });
    });
  }
  for (const [x, w] of [
    [-16, 2],
    [17.1, 1.4],
    [20.4, 1.6],
    [23.2, 1.8],
    [26.2, 2.2],
  ])
    for (const i of count(0, Math.round(w / 1.1)))
      plant(m, [x - w / 2 + i * 1.1, DECK, 4], i % 3 ? "bush" : "cone", {
        wide: 1.1,
        high: 0.8 + 0.7 * dice(5, x + i),
        green: "olive",
        seed: i + x,
      });
  for (const [x, z, t] of [
    [5.3, 2.2, 0],
    [8.8, 2.4, 1],
    [11, 2.1, 2],
    [15.2, 2.3, 0.4],
    [19, 2.2, 1.3],
    [-13.8, 2.4, 0.3],
  ]) {
    table(m, [x, DECK, z], t, { shape: "square", size: 0.7 });
    for (const a of [0, Math.PI])
      m.at(x, DECK, z, t + a, () => seat(m, [0, 0, 0.62], Math.PI, "#7a5636"));
  }
}

/** White cane seats on the pavement before the southern end, pots on tall stands. */
function pavement(m: Street) {
  const steel = paint("#8a6a4a", 0.05);
  const pots: Point[] = [];
  for (const i of count(0, 7)) pots.push([21.6 + i * 1.9, 9.3]);
  for (const i of count(0, 1)) pots.push([36.4, 7.6 - i * 1.8]);
  for (const [x, z] of pots)
    for (const s of [-0.26, 0.26]) {
      near(m, () => {
        for (const [u, w] of [
          [-0.14, -0.14],
          [0.14, -0.14],
          [0.14, 0.14],
          [-0.14, 0.14],
        ])
          rod(
            m,
            [x + s + u, 0, z + w, x + s + u * 0.8, 0.72, z + w * 0.8],
            0.012,
            steel,
            3,
          );
      });
      potted(m, [x + s, 0.72, z], {
        shape: "round",
        wide: 0.36,
        high: 0.3,
        color: "#a8502f",
        made: "clay",
        plant: s > 0 && x % 2 < 1 ? "areca" : "grass",
      });
      shade(m, [x + s, 0, z], 0.36, 0.36, 0, { dark: 0.3 });
    }
  for (const i of count(0, 6))
    for (const j of count(0, 1)) {
      const [x, z] = [22.4 + i * 1.95 + j * 0.5, 6.1 + j * 1.75];
      table(m, [x, 0, z], 0.2 * i, {
        shape: "round",
        size: 0.7,
        color: "#e6e2d8",
      });
      for (const a of count(0, 3))
        m.at(x, 0, z, a * 1.571 + i, () =>
          seat(m, [0, 0, 0.66], Math.PI, "#e9e6de"),
        );
    }
}

/** All of it; seen from close by only, so it is a model of its own. */
export function pearlTerraces(m: Street) {
  lattices(m);
  pavilion(m);
  near(m, () => {
    terrace(m);
    pavement(m);
  });
}
