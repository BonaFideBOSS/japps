// Every marked parking space as data: where its middle is, which way a parked
// car's nose points and how much room it has. The painted lines are drawn from
// the same numbers, so a car placed on a space always sits inside its lines.
import { DECK, type Deck } from "./decks";
import type { Packed } from "./format";

export interface Bay {
  /** Middle of the space, metres from the centre of its tile or deck. */
  x: number;
  z: number;
  /** Turn about the vertical axis of a car that has driven in nose first. */
  turn: number;
  length: number;
  width: number;
  /** Height above the ground (or above the street, on a deck). */
  lift: number;
}

const STALL = 60;
const LAYBY = 61;

/** Spaces of car parks and lay-bys in one street file, or in one square of it. */
export function streetBays({ arrays }: Packed, square?: number): Bay[] {
  const { p_c, p_k, p_xz, p_a, p_m } = arrays;
  const bays: Bay[] = [];
  if (!p_k) return bays;
  for (let i = 0; i < p_k.length; i++) {
    if (p_k[i] !== STALL && p_k[i] !== LAYBY) continue;
    if (square !== undefined && p_c[i] !== square) continue;
    const a = p_a[i] / 5000;
    const [s, c] = [Math.sin(a), Math.cos(a)];
    const [x, z] = [p_xz[i * 2] * 0.04, p_xz[i * 2 + 1] * 0.04];
    if (p_k[i] === STALL)
      bays.push({
        x: x + s * 2.4,
        z: z + c * 2.4,
        turn: a,
        length: 4.8,
        width: 2.5,
        lift: 0,
      });
    else {
      // Beside the kerb: cars stand along the road, kerb on their right.
      const way = p_m[i * 2] ? 1 : -1;
      bays.push({
        x: x + s * 1.2 + c * 3.1 * way,
        z: z + c * 1.2 - s * 3.1 * way,
        turn: a + Math.PI / 2,
        length: 6.2,
        width: 2.3,
        lift: 0,
      });
    }
  }
  return bays;
}

/** Spaces on a raised deck, in its own axes; `under` gives the storey below. */
export function deckBays(deck: Deck, under = false): Bay[] {
  const bays: Bay[] = [];
  for (let i = 0; i < deck.bays.length; i += 3)
    bays.push({
      x: deck.bays[i],
      z: deck.bays[i + 1],
      turn: (deck.bays[i + 2] * Math.PI) / 180,
      length: 5,
      width: 2.5,
      lift: under ? 0.06 : DECK,
    });
  return bays;
}
