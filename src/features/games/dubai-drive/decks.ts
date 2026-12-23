// The raised parking decks of Jumeirah Lakes Towers: how high the ground is on
// and around them. Their looks are in landmarks/jlt-decks.ts.
import { deckData } from "./deck-data";

/** Height of the decks above the street, metres. */
export const DECK = 4.5;
/** The ramp ends this far from the middle of the roundabout. */
export const RAMP = 28;
/** Half the width of the ramp between its walls. */
export const WAY = 6.9;
/** Beside the ramp a lane at street level leads under the deck from here. */
export const LANE = 33;
/** Half the width of the ways from that lane into the storey below. */
export const GATE = 3.3;
/** Half the width of the way down inside the roundabout, and its depth. */
export const PIT = 4.2;
export const PIT_DEPTH = 3.6;

type Box = readonly number[];
export interface Deck {
  name: string;
  /** Middle of the roundabout, metres from the map's north-west corner. */
  x: number;
  z: number;
  /** Turn about the vertical axis; the way in lies along the deck's own +z. */
  turn: number;
  /** Radius of the roundabout's centre line. */
  ring: number;
  /** How far the halls stand from the middle on the left and on the right. */
  half: readonly number[];
  /** Where the ramp meets the street, and where the map's own streets begin. */
  foot: number;
  end: number;
  /**
   * Whether the kerbed strips run on in those streets, from left to right: along
   * the hall, beside, in and beside the ramp, along the other hall.
   */
  runs: readonly boolean[];
  /** Lanes on the deck beside the ramp, left and right of the middle. */
  aisles: readonly number[];
  /** Middles of the ways into the storey below, along the lanes on both sides. */
  gates: readonly (readonly number[])[];
  /** How the street below rises from the middle: per metre along x, along z, and a rest. */
  rise: readonly number[];
  /** Outline without the ramp: x, z pairs in the deck's own axes. */
  edge: readonly number[];
  halls: readonly Box[];
  /** Parking spaces, see parking.ts: x, z and turn in degrees. */
  bays: readonly number[];
  /** The two small car parks behind the ring, by the lake. */
  lots: readonly Box[];
  /** Walls with shops, and the name and trade of each bay's tenant. */
  shops: readonly {
    wall: readonly number[];
    tenants: readonly (string | number)[];
  }[];
  /** Spaces of the car parks by the lake, listed like `bays`. */
  rear: readonly number[];
  towers: readonly { name: string; box: Box }[];
}
export const decks: readonly Deck[] = deckData;

/** Distance from the middle to the hall on the side of `x`. */
export const hallAt = ({ half }: Deck, x: number) => half[x < 0 ? 0 : 1];

/** Where cars turn into the storey below on the side of `x`. */
export const gatesAt = ({ gates }: Deck, x: number) => gates[x < 0 ? 0 : 1];

/** Middle of the lane at street level beside the ramp, on the side of `x`. */
export const laneAt = (deck: Deck, x: number) =>
  (Math.sign(x) * (WAY + hallAt(deck, x))) / 2;

/** Height of the street below a deck, from that at the deck's middle. */
export const streetBelow = ({ rise: [a, b, c] }: Deck, x: number, z: number) =>
  a * x + b * z + c;

/** Radius of the island inside a roundabout. */
export const island = (deck: Deck) => deck.ring - 4.1;

export function onDeck({ edge }: Deck, x: number, z: number) {
  let hit = false;
  for (let i = 0, j = edge.length - 2; i < edge.length; j = i, i += 2) {
    const [zi, zj] = [edge[i + 1], edge[j + 1]];
    if (
      zi > z !== zj > z &&
      x < ((edge[j] - edge[i]) * (z - zi)) / (zj - zi) + edge[i]
    )
      hit = !hit;
  }
  return hit;
}

/** Whether a deck, its ramp or the lanes beside it take up a place, with `room` around them. */
export function takenByDeck(
  list: readonly Deck[],
  x: number,
  z: number,
  room = 0,
) {
  return list.some((d) => {
    const [ex, ez] = [x - d.x, z - d.z];
    if (Math.abs(ex) > 130 || Math.abs(ez) > 130) return false;
    const [c, s] = [Math.cos(d.turn), Math.sin(d.turn)];
    const u = ex * c - ez * s;
    const v = ex * s + ez * c;
    if (Math.abs(u) < hallAt(d, u) + room && v > RAMP - 1 && v < d.end + room)
      return true;
    return [-room, room].some((a) =>
      [-room, room].some((b) => onDeck(d, u + a, v + b)),
    );
  });
}

/** Decks that may reach into a square of `size` metres around a point. */
export const decksNear = (x: number, z: number, size: number) =>
  decks.filter(
    (d) =>
      Math.abs(d.x - x) < size / 2 + 130 && Math.abs(d.z - z) < size / 2 + 130,
  );

/** Ground level with the decks on top of it; `level` is the bare ground. */
export function deckHeight(
  list: readonly Deck[],
  x: number,
  z: number,
  level: (x: number, z: number) => number,
) {
  for (const d of list) {
    const [ex, ez] = [x - d.x, z - d.z];
    if (Math.abs(ex) > 130 || Math.abs(ez) > 130) continue;
    const [c, s] = [Math.cos(d.turn), Math.sin(d.turn)];
    const u = ex * c - ez * s;
    const v = ex * s + ez * c;
    const beside = Math.abs(u) > WAY;
    if (Math.abs(u) < hallAt(d, u) && beside && v > RAMP - 0.5)
      return v < LANE ? level(d.x, d.z) + DECK : level(x, z);
    if (!beside && v > RAMP - 0.5 && v < d.foot) {
      const t = Math.min((d.foot - v) / (d.foot - RAMP), 1);
      const low = level(x, z);
      return low + (level(d.x, d.z) + DECK - low) * t;
    }
    if (!onDeck(d, u, v)) continue;
    const r = island(d);
    const top = level(d.x, d.z) + DECK;
    if (Math.abs(u) < PIT && Math.abs(v) < r - 1)
      return top - ((v + r - 1) / (2 * r - 2)) * PIT_DEPTH;
    return top;
  }
  return level(x, z);
}
