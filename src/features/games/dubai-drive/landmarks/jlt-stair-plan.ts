// Where the winding stairs of every deck of Jumeirah Lakes Towers start, how
// their balconies join the edge of the deck and where a lift house stands.
import type { Deck } from "../decks";
import type { Balcony, Flight } from "./jlt-cluster-stairs";
import type { Point } from "./kit";

/** Stairs and balcony of a deck, and the piece of its parapet left out for them. */
export interface Descent {
  flight: Flight;
  deck: Balcony;
  gap: [Point, Point];
  /** Beside the mouth of the stairs, and which way it looks. */
  bin: { at: Point; turn: number };
}

/** From the direction to the water back towards the balcony. */
const LEAN = 0.51;
const [NEAR, FAR] = [1.75, 3.4];

const add = ([x, z]: Point, [u, v]: Point, k = 1): Point => [
  x + u * k,
  z + v * k,
];

/**
 * The flight beside a balcony: `side` points from the middle of the turn to the
 * balcony, `out` to the water.
 */
export function flightAt(at: Point, side: Point, out: Point) {
  const way: Point = [
    out[0] * Math.cos(LEAN) + side[0] * Math.sin(LEAN),
    out[1] * Math.cos(LEAN) + side[1] * Math.sin(LEAN),
  ];
  const from = Math.atan2(way[0], way[1]);
  // The turn leads over the water side away from the balcony.
  const hand = way[1] * out[0] - way[0] * out[1] > 0 ? 1 : -1;
  const flight: Flight = { at, from, hand: hand as 1 | -1 };
  return { flight, ends: [add(at, way, FAR), add(at, way, NEAR)] };
}

/** Outline with the paving on the right hand, whichever way it was listed. */
const righted = (ring: Point[], mouth: [Point, Point]) => {
  const area = ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * z;
  }, 0);
  return area > 0
    ? { ring, mouth }
    : {
        ring: [...ring].reverse(),
        mouth: [mouth[1], mouth[0]] as [Point, Point],
      };
};

/** Cluster M: the balconies stand where wings of a tower were planned. */
function wide(rim: number, edge: number, s: 1 | -1): Descent {
  const at: Point = [edge + s * 1.3, rim - 1.8];
  const { flight, ends } = flightAt(at, [-s, 0], [0, -1]);
  const [a, b] = [edge - s * 4.9, edge];
  const foot: Point = [edge + s * 2.8, rim];
  return {
    flight,
    deck: {
      ...righted(
        [
          [a, rim],
          [a, rim - 7.6],
          [b, rim - 7.6],
          [b, rim - 5.4],
          ends[0],
          ends[1],
          [edge + s * 0.9, rim - 2.4],
          foot,
        ],
        [ends[0], ends[1]],
      ),
      columns: [
        [a + s * 1.1, rim - 6.4],
        [b - s * 0.7, rim - 6.4],
      ],
    },
    gap: [[a, rim], foot],
    bin: { at: [edge + s * 0.75, rim - 0.9], turn: (-s * Math.PI) / 2 },
  };
}

export function descents(deck: Deck): Descent[] {
  if (deck.name === "M") return [wide(-53.5, 24.5, 1), wide(-52.5, -36, -1)];
  const { edge } = deck;
  return deck.stairs.flatMap(([x, z]) => {
    // The sides of the deck near the stairs: distance and direction.
    const near: { d: number; to: Point }[] = [];
    for (let i = 0; i < edge.length; i += 2) {
      const j = (i + 2) % edge.length;
      const [ax, az, bx, bz] = [edge[i], edge[i + 1], edge[j], edge[j + 1]];
      const l = Math.hypot(bx - ax, bz - az);
      if (l < 3) continue;
      const [tx, tz] = [(bx - ax) / l, (bz - az) / l];
      const s = (x - ax) * tx + (z - az) * tz;
      if (s < -1.5 || s > l + 1.5) continue;
      const k = (x - ax) * tz - (z - az) * tx;
      if (Math.abs(k) < 8)
        near.push({
          d: Math.abs(k),
          to: [-Math.sign(k) * tz, Math.sign(k) * tx],
        });
    }
    if (!near.length) return [];
    near.sort((a, b) => a.d - b.d);
    // A wing towards the water carries the balcony, otherwise the nearest side.
    const own = near.find(({ to }) => Math.abs(to[0]) > 0.9) ?? near[0];
    const other = near.find(
      ({ to }) => Math.abs(to[0] * own.to[0] + to[1] * own.to[1]) < 0.5,
    );
    const back: Point = other?.to ?? [0, 1];
    // Square to the side that carries it.
    const k = back[0] * own.to[0] + back[1] * own.to[1];
    const flat: Point = [back[0] - own.to[0] * k, back[1] - own.to[1] * k];
    const l = Math.hypot(flat[0], flat[1]) || 1;
    const out: Point = [-flat[0] / l, -flat[1] / l];
    const { flight, ends } = flightAt([x, z], own.to, out);
    const line = add([x, z], own.to, own.d);
    const [p, q] = [add(line, out, 3.5), add(line, out, 0.7)];
    return [
      {
        flight,
        deck: {
          ...righted([p, ends[0], ends[1], q], [ends[0], ends[1]]),
          columns: [],
        },
        gap: [p, q] as [Point, Point],
        bin: {
          at: add(add(line, own.to, 0.9), out, -0.6),
          turn: Math.atan2(own.to[0], own.to[1]),
        },
      },
    ];
  });
}

/** Lift houses seen in photographs, and the way their letters look. */
export const LIFTS: Record<string, [Point, number][]> = {
  J: [[[45.4, -58], Math.PI]],
  M: [[[-42.6, -55.6], Math.PI / 2]],
};

/** The only stretch of Cluster M with shops under the edge of its deck. */
export const LAKESIDE: Point[] = [
  [28.8, -53.5],
  [43, -53.5],
  [48.5, -48.5],
];

/** Floor of the parking level beside the empty plot of Cluster M. */
export const PLOT: Point[][] = [
  [
    [-62.2, -28.4],
    [-25.8, -28.4],
    [-25.8, -52.2],
    [-60, -52.2],
    [-62.2, -49.4],
  ],
  [
    [7.8, -28.4],
    [28.6, -28.4],
    [28.6, -53],
    [7.8, -53],
  ],
];
