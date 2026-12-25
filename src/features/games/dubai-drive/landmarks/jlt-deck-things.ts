// What stands along the kerbs of the car parks by the lakes on the decks of
// Jumeirah Lakes Towers: posts with parking plates in two languages and bins of
// grey steel with a wooden front, and the wheel stops. After photographs of
// Cluster M, December 2026.
import type * as THREE from "three";
import { type Deck, onDeck } from "../decks";
import { rearBays } from "../parking";
import { metal, paint } from "./coat";
import { parallel } from "./jlt-shops";
import type { Point } from "./kit";
import { Street } from "./street-core";
import { letters, shape } from "./street-signs";

const POST = metal("#7c848c");
const PLATE = paint("#e4e6e6", 0.1);
const BLUE = "#1c4f9c";
const STEEL = paint("#5b6167", 0.05);
const DARK = paint("#23262a");
const WOOD = paint("#8d5a45");
const CONCRETE = paint("#a5a39c");

/** Letters of the parking zone, where a photograph shows them. */
const ZONE: Record<string, string> = { M: "393J" };

/** Plate with a blue P, "Paid Parking" in Arabic and English, and the zone. */
function parkingPost(
  m: Street,
  [x, z]: Point,
  turn: number,
  zone: string | undefined,
  sign: "motorbike" | "wheelchair" | null,
) {
  m.at(x, 0.125, z, turn, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 2.95, 0],
      ],
      0.038,
      POST,
      8,
    );
    m.box([0, 2.2, 0.05], [0.42, 0.72, 0.012], PLATE);
    shape(m, "square", [0, 2.73, 0.057], 0, { size: 0.24, color: BLUE });
    letters(m, "P", [0, 2.73, 0.06], 0, {
      high: 0.16,
      font: "bold",
      color: "#ffffff",
    });
    letters(m, "مواقف", [0, 2.55, 0.057], 0, { high: 0.045, color: "#20242a" });
    letters(m, "خاضعة للرسوم", [0, 2.47, 0.057], 0, {
      high: 0.045,
      color: "#20242a",
    });
    letters(m, "Paid Parking", [0, 2.39, 0.057], 0, {
      high: 0.04,
      color: "#20242a",
    });
    if (sign === "wheelchair")
      shape(m, "wheelchair", [0, 2.28, 0.057], 0, { size: 0.13, color: BLUE });
    else if (sign)
      shape(m, "scooter", [0, 2.28, 0.057], 0, {
        size: 0.17,
        color: "#20242a",
      });
    if (zone) {
      m.box([0, 2.05, 0.05], [0.42, 0.12, 0.012], PLATE);
      letters(m, zone, [0, 2.11, 0.057], 0, {
        high: 0.07,
        font: "bold",
        color: "#20242a",
      });
    }
  });
}

/** Tilted box between two steel posts, slats in front, a mark for recycling. */
function deckBin(m: Street, [x, z]: Point, turn: number) {
  m.at(x, 0.125, z, turn, () => {
    for (const s of [-1, 1]) {
      m.box([s * 0.4, 0, 0], [0.07, 1.12, 0.1], STEEL);
      m.box([s * 0.4, 0, 0], [0.14, 0.02, 0.3], STEEL);
    }
    m.box([0, 1.12, 0], [0.92, 0.05, 0.5], STEEL);
    m.box([0, 0.28, 0.03], [0.68, 0.6, 0.36], STEEL, 0, 0.12);
    m.box([0, 0.9, 0.03], [0.6, 0.03, 0.26], DARK);
    for (let i = -3; i <= 3; i++)
      m.box([i * 0.092, 0.3, 0.235], [0.076, 0.5, 0.022], WOOD, 0, 0.12);
    m.box([0, 0.47, 0.262], [0.17, 0.17, 0.012], DARK, 0, 0.12);
    shape(m, "recycle", [0, 0.55, 0.279], 0, { size: 0.11, color: "#bcd0c4" });
  });
}

/** Along every rim by the lake, and a bin with its turn beside every stairs. */
export function deckThings(
  deck: Deck,
  rims: Point[][],
  bins: { at: Point; turn: number }[],
): THREE.Object3D[] {
  const m = new Street(130);
  m.fine = true;
  let k = 0;
  for (const rim of rims) {
    const line = parallel(rim, 3.1);
    let rest = 14.5;
    line.slice(1).forEach((b, i) => {
      const a = line[i];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
      for (; rest < l; rest += 17) {
        const p: Point = [
          a[0] + ((b[0] - a[0]) * rest) / l,
          a[1] + ((b[1] - a[1]) * rest) / l,
        ];
        if (!onDeck(deck, p[0], p[1])) continue;
        if (bins.some(({ at: [u, v] }) => Math.hypot(p[0] - u, p[1] - v) < 2))
          continue;
        parkingPost(
          m,
          p,
          turn + Math.PI,
          ZONE[deck.name],
          k % 3 === 0 ? "motorbike" : k % 3 === 1 ? "wheelchair" : null,
        );
        k++;
      }
      rest -= l;
    });
  }
  for (const { at, turn } of bins) deckBin(m, at, turn);
  // Low blocks of concrete in pairs before the kerb of every space.
  for (const { x, z, turn, length } of rearBays(deck))
    m.at(x, 0, z, turn, () => {
      for (const s of [-0.55, 0.55])
        m.box([s, -0.02, length / 2 - 0.66], [0.92, 0.15, 0.17], CONCRETE);
    });
  return m.build().children.slice();
}
