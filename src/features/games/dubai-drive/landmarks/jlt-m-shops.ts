// Under the edge of the deck of Cluster M on the lake side: the bakery with its
// light box between the columns and papered windows, planters of wood with
// pebbles and the tables of the cafe behind them. In the axes of the deck, after
// photographs of December 2026.
import type * as THREE from "three";
import { DECK, type Deck, streetBelow } from "../decks";
import { lamp, metal, paint } from "./coat";
import { Street } from "./street-core";
import { chair, table } from "./street-kit";
import { letters, shape } from "./street-signs";

const BOX = lamp("#efe6e2", 0.85);
const CASE = paint("#1e1f21");
const PAPER = paint("#c9c0b6", 0.3);
const FRAME = paint("#d8d6d0", 0.1);
const LAMELLA = paint("#c3bfb6");
const WOOD = paint("#96613c");
const EDGE = metal("#2a2b2c");
const PEBBLE = paint("#b5aca0");

/** Wall of the shops, and the line of the columns before them. */
const [BACK, COLUMNS] = [-50.2, -53.06];

export function bakery(deck: Deck): THREE.Object3D[] {
  const m = new Street(150);
  const y = -DECK + streetBelow(deck, 34, -56) + 0.15;
  m.fine = true;
  // Light box between two columns, seen from both sides of the walk.
  m.at(32.4, 0, COLUMNS, Math.PI, () => {
    m.box([0, -1.72, 0], [3.5, 0.84, 0.3], CASE);
    m.box([0, -1.68, 0.16], [3.42, 0.76, 0.02], BOX);
    shape(m, "heart", [-1.35, -1.24, 0.174], 0, {
      size: 0.6,
      color: "#d9a08c",
    });
    letters(m, "So Free", [0.25, -1.23, 0.176], 0, {
      high: 0.3,
      font: "script",
      color: "#6b5f5a",
    });
    letters(m, "ORGANIC BAKERY", [0.25, -1.53, 0.176], 0, {
      high: 0.06,
      font: "light",
      color: "#6b5f5a",
      space: 0.25,
    });
  });
  // Papered windows with pictures of cakes and bowls, and a louvred door.
  m.at(33.6, y, BACK, Math.PI, () => {
    for (let i = 0; i < 4; i++) {
      const x = -4.2 + i * 1.95;
      m.box([x, 0, 0.03], [1.9, 2.95, 0.06], FRAME);
      m.box([x, 0.12, 0.066], [1.74, 1.95, 0.02], PAPER);
      m.box([x, 2.16, 0.066], [1.74, 0.7, 0.02], PAPER);
      letters(
        m,
        ["So Free", "COFFEE", "BAKERY", "CAKES"][i],
        [x, 2.5, 0.08],
        0,
        {
          high: 0.13,
          font: i ? "light" : "script",
          color: "#7a6b62",
        },
      );
      shape(
        m,
        (["leaf", "cup", "heart", "cone"] as const)[i],
        [x, 1.25, 0.08],
        0,
        {
          size: 0.62,
          color: ["#93a37c", "#8a6a55", "#c99a86", "#b98a5c"][i],
        },
      );
    }
    m.box([4.6, 0, 0.03], [0.95, 2.3, 0.06], LAMELLA);
    for (let k = 0; k < 14; k++)
      m.box([4.6, 0.14 + k * 0.15, 0.07], [0.82, 0.05, 0.02], FRAME);
  });
  // Planters at the columns, tables and wicker chairs behind them.
  for (const [x, turn] of [
    [40.2, 0],
    [41.9, 0],
    [46.6, 0],
  ])
    m.at(x, y, COLUMNS + 0.1, turn, () => {
      m.box([0, 0, 0], [1.25, 0.62, 0.5], EDGE);
      for (let k = -2; k <= 2; k++)
        for (const s of [-1, 1])
          m.box([k * 0.235, 0.05, s * 0.256], [0.222, 0.5, 0.02], WOOD);
      m.box([0, 0.62, 0], [1.15, 0.03, 0.4], PEBBLE);
    });
  for (const [i, [x, z]] of (
    [
      [41.4, -51.5],
      [43.6, -52],
      [45.6, -51.3],
      [47.4, -50.2],
    ] as const
  ).entries()) {
    table(m, [x, y, z], i, { shape: "square", size: 0.7, high: 0.74 });
    for (const s of [-1, 1])
      chair(m, [x + s * 0.62, y, z], (-s * Math.PI) / 2, { kind: "cane" });
  }
  return m.build().children.slice();
}
