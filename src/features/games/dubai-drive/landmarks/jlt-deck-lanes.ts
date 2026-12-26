// The ways of the cars below and beside a deck of Jumeirah Lakes Towers: down
// through the roundabout, in from the lanes beside the ramp, and the level ground
// before the street.
import * as THREE from "three";
import {
  DECK,
  type Deck,
  GATE,
  gatesAt,
  hallAt,
  hasLanes,
  LANE,
  laneAt,
  PIT,
  PIT_DEPTH,
  rampAt,
  streetBelow,
  WAY,
} from "../decks";
import { type Finish, grow, lamp, type Model, paint } from "./coat";
import { type DeckTop, TOP } from "./deck-paint";
import {
  BLACK,
  CONCRETE,
  clip,
  front,
  GLOOM,
  KERB,
  kerbstones,
  POT,
  SHADE,
  STEEL,
  wall,
} from "./jlt-deck-kit";
import { barrier, bollards } from "./jlt-deck-lamps";
import type { Point } from "./kit";

const PILLAR = paint("#cdb893");

/** Barriers, ticket posts and the brick divider where the car park begins. */
export function wayDown(m: Model, top: DeckTop, pit: number) {
  const nose = -pit - 3.2;
  const drop = (z: number) =>
    -((Math.max(z, -pit) + pit) / (2 * pit)) * PIT_DEPTH;
  const ring: Point[] = [
    [0, nose],
    [0.75, nose + 1.6],
    [0.7, -pit + 6],
    [-0.7, -pit + 6],
    [-0.75, nose + 1.6],
  ];
  const lift = (h: number) => (_x: number, z: number) => drop(z) + h;
  // Two stretches: level in front of the slope, then down with it.
  const level = clip(ring, -2, nose, 2, -pit);
  const down = clip(ring, -2, -pit, 2, 0);
  m.solid(level, -0.02, 0.13, KERB, KERB);
  top.add(grow(level, -0.14), lift(0.14), TOP.brick);
  top.add(down, lift(0.13), TOP.brick);
  for (const s of [-1, 1])
    m.box(
      [s * 0.72, drop(-pit + 3) - 0.1, -pit + 3],
      [0.12, 0.23, 6.05],
      KERB,
      0,
      Math.atan(PIT_DEPTH / (2 * pit)),
    );
  // Blue "pass either side" disc.
  m.bar(
    [
      [0, 0.1, nose + 1],
      [0, 2.3, nose + 1],
    ],
    0.045,
    STEEL,
  );
  const disc = (y: number, r: number, finish: Finish, d: number) =>
    m.add(
      new THREE.CylinderGeometry(r, r, 0.03, 20)
        .rotateX(Math.PI / 2)
        .translate(0, y, nose + 1 - d),
      finish,
    );
  disc(1.1, 0.34, paint("#e9e7e0"), 0.05);
  disc(1.1, 0.31, lamp("#1d57a6", 0.3), 0.07);
  disc(1.95, 0.34, STEEL, 0.05);
  const z = -pit + 4.6;
  const y = drop(z);
  for (const s of [-1, 1]) {
    m.box([s * 0.35, y, z], [0.34, 1.15, 0.34], paint("#4b4a47"));
    m.box([s * 0.35, y + 1.15, z], [0.36, 0.12, 0.36], lamp("#e8892d", 0.6));
    for (let i = 0; i < 8; i++)
      m.box(
        [s * (0.72 + i * 0.4), y + 0.95, z + 0.22],
        [0.4, 0.09, 0.05],
        lamp(i % 2 ? "#c03028" : "#f3f1ea", 0.35),
      );
    // Ticket machine and camera posts by the wall.
    const x = s * (PIT - 0.35);
    m.box([x, drop(z - 2.4), z - 2.4], [0.09, 1.1, 0.09], STEEL);
    m.box([x, drop(z - 2.4) + 0.95, z - 2.4], [0.3, 0.42, 0.24], POT);
    m.box([x, y, z - 1.2], [0.16, 1.25, 0.16], paint("#e8e4da"));
    m.box([x, y + 0.75, z - 1.2], [0.17, 0.14, 0.17], lamp("#e2622a", 0.4));
  }
}

/**
 * The lane between the ramp and a hall: one way, at street level, with brick
 * islands along the hall and a crossing and barrier where it meets the street.
 */
export function serviceLane(m: Model, top: DeckTop, deck: Deck, s: number) {
  const { foot, end } = deck;
  const half = hallAt(deck, s);
  const gates = gatesAt(deck, s);
  const flat = (y: number) => (x: number, z: number) =>
    -DECK + streetBelow(deck, x, z) + y;
  const strip = (x0: number, z0: number, x1: number, z1: number): Point[] => [
    [s * x0, z0],
    [s * x1, z0],
    [s * x1, z1],
    [s * x0, z1],
  ];
  // The deck closes the gap above its inner end; people look down from there.
  const lid = strip(WAY + 0.17, rampAt(deck) - 0.4, half, LANE);
  top.add(lid, () => 0.11, TOP.brick);
  m.plate({ y: -0.95, p: lid }, SHADE);
  wall(m, [s * WAY, LANE], [s * half, LANE], -1.05, 1, 0.34, CONCRETE);
  wall(m, [s * WAY, LANE], [s * half, LANE], 1, 1.08, 0.44, KERB);
  wall(
    m,
    [s * WAY, rampAt(deck)],
    [s * (half + 1), rampAt(deck)],
    -DECK - 1,
    -0.9,
    0.3,
    GLOOM,
  );
  top.add(
    strip(WAY - 2.5, rampAt(deck), half + 0.2, LANE),
    flat(0.055),
    TOP.under,
  );
  top.add(strip(WAY + 0.1, LANE, half + 0.2, foot), flat(0.06), TOP.asphalt);
  top.add(strip(WAY - 2.5, LANE, WAY + 0.1, foot - 24), flat(0.055), TOP.under);
  // Islands with rounded ends leave the ways into the hall free.
  const stops = [
    LANE + 3,
    ...gates.flatMap((g) => [g - GATE, g + GATE]),
    foot - 3,
  ];
  for (let i = 0; i < stops.length; i += 2) {
    const [z0, z1] = [stops[i], stops[i + 1]];
    if (z1 - z0 < 2.5) continue;
    const ring: Point[] = [[s * (half - 0.2), z0]];
    for (let k = 0; k <= 5; k++) {
      const a = (k / 5) * (Math.PI / 2);
      ring.push([s * (half - 0.7 - Math.sin(a)), z0 + 1.2 * (1 - Math.cos(a))]);
    }
    for (let k = 0; k <= 5; k++) {
      const a = (k / 5) * (Math.PI / 2);
      ring.push([s * (half - 0.7 - Math.cos(a)), z1 - 1.2 * (1 - Math.sin(a))]);
    }
    ring.push([s * (half - 0.2), z1]);
    const y = flat(0.2)(s * half, z1);
    m.solid(ring, y - 0.8, y, KERB, KERB);
    top.add(grow(ring, -0.16), () => y + 0.01, TOP.brick);
  }
  m.fine = true;
  m.at(0, flat(0)(0, foot), 0, 0, () => {
    // The arm reaches across from the island beside the hall.
    barrier(m, s * (half - 1), foot - 5.6, s > 0 ? Math.PI : 0);
    // Blue sign for visitors and residents, white notice by the ramp.
    m.box([s * (WAY + 0.7), 0.1, foot - 0.6], [0.07, 2.2, 0.07], STEEL);
    m.box(
      [s * (WAY + 0.7), 1.3, foot - 0.55],
      [1.35, 0.95, 0.05],
      paint("#1f4fa8", 0.15),
    );
    for (const y of [1.45, 1.9])
      m.box(
        [s * (WAY + 0.7), y, foot - 0.51],
        [1, 0.13, 0.02],
        paint("#eef0f2", 0.15),
      );
    m.box([s * 1.2, 0.25, foot - 1.4], [0.75, 1.25, 0.05], paint("#ece9e1"));
    const tip = end - (deck.runs[s < 0 ? 1 : 3] ? 0.8 : 2.6);
    bollards(m, [s * 6.2, foot + 0.4], [s * 6.4, tip], 1.3);
  });
  m.fine = false;
}

/**
 * Level ground between the foot of the ramp and the streets of the map, with
 * the islands that part the four lanes there.
 */
export function apron(m: Model, top: DeckTop, deck: Deck) {
  const { foot, end, half } = deck;
  const flat = (y: number) => (x: number, z: number) =>
    -DECK + streetBelow(deck, x, z) + y;
  top.add(
    [
      [-half[0], foot],
      [half[1], foot],
      [half[1], end],
      [-half[0], end],
    ],
    flat(0.06),
    TOP.asphalt,
  );
  // A lip that dips under the painted streets, so that no ground shows between.
  top.add(
    [
      [-half[0], end],
      [half[1], end],
      [half[1], end + 0.8],
      [-half[0], end + 0.8],
    ],
    (x, z) => flat(z > end + 0.4 ? 0.01 : 0.06)(x, z),
    TOP.asphalt,
  );
  // Each one runs on in an island of the map, or ends where the lanes meet.
  const islands: [number, number, number, number][] = [
    [-1, 1, -0.86, 0.86],
    ...[-1, 1].map((s): [number, number, number, number] => {
      const edge = hasLanes(deck) ? laneAt(deck, s) - s * 2.75 : s * 7;
      const [a, b, c, d] = [s * 5, s * (WAY + 0.15), s * 5.14, edge];
      return s > 0 ? [a, b, c, d] : [b, a, d, c];
    }),
  ];
  islands.forEach(([a, b, c, d], i) => {
    const z0 = foot - 0.55;
    const on = deck.runs[[2, 1, 3][i]];
    // Half the width of the rounded tip, and where it begins.
    const r = (d - c) / 2;
    const z1 = on ? end : end - 1 - r;
    const ring: Point[] = [
      [a, z0],
      [b, z0],
      [d, z1],
      [c, z1],
    ];
    if (!on)
      for (const t of [0.25, 0.5, 0.75])
        ring.splice(3, 0, [
          c + r - Math.cos(Math.PI * t) * r,
          z1 + Math.sin(Math.PI * t) * r,
        ]);
    const y = flat(0)((a + b) / 2, end);
    m.solid(ring, y - 0.4, y + 0.19, KERB, KERB);
    top.add(grow(ring, -0.16), () => y + 0.2, TOP.brick);
    m.fine = true;
    kerbstones(m, [a, z0], [c, z1], y + 0.06);
    kerbstones(m, [b, z0], [d, z1], y + 0.06);
    m.fine = false;
  });
  if (!hasLanes(deck)) return;
  // The pavement in front of each hall ends in a kerb along the lane.
  for (const s of [-1, 1]) {
    const x = hallAt(deck, s);
    const z0 = Math.max(front(deck, s) + 0.2, foot + 2.8);
    const z1 = deck.runs[s < 0 ? 0 : 4] ? end : end - 0.9;
    if (z1 - z0 < 1) continue;
    const ring: Point[] = [
      [s * (x - 0.9), z0],
      [s * x, z0],
      [s * x, z1],
      [s * (x - 0.9), z1],
    ];
    const y = flat(0)(s * x, end);
    m.solid(ring, y - 0.4, y + 0.19, KERB, KERB);
    top.add(grow(ring, -0.14), () => y + 0.2, TOP.brick);
    m.fine = true;
    kerbstones(m, [s * (x - 0.9), z0], [s * (x - 0.9), z1], y + 0.06);
    m.fine = false;
  }
}

/** Front of a parking storey towards the lane, open where cars turn in. */
export function laneSide(
  m: Model,
  x: number,
  z1: number,
  gates: readonly number[],
) {
  const s = Math.sign(x);
  wall(m, [x, LANE], [x, z1], -1.15, 1.05, 0.34, CONCRETE);
  wall(m, [x, LANE], [x, z1], 1.05, 1.13, 0.44, KERB);
  const posts = [LANE + 0.3];
  for (const g of gates) posts.push(g - GATE - 0.4, g + GATE + 0.4);
  posts.push(z1 - 0.35);
  for (let i = 0; i < posts.length; i++) {
    const [a, b] = [posts[i], posts[i + 1]];
    if (a > z1) break;
    m.box([x, -DECK - 1, a], [0.7, DECK, 0.7], PILLAR);
    // A black and yellow guard at the height of a bumper.
    m.box([x - s * 0.36, -DECK + 0.3, a], [0.03, 1.1, 0.3], BLACK);
    if (b === undefined || i % 2) continue;
    const count = Math.max(Math.round((b - a) / 5.6), 1);
    const step = (b - a) / count;
    for (let k = 0; k < count; k++) {
      const [p, q] = [a + k * step, a + (k + 1) * step];
      if (k) m.box([x, -DECK - 1, p], [0.6, DECK, 0.6], PILLAR);
      // Some bays are closed with white panels, the others have a low wall.
      const shut = (i / 2 + k) % 3 === 1;
      wall(
        m,
        [x + s * 0.05, p + 0.5],
        [x + s * 0.05, q - 0.5],
        -DECK - 1,
        shut ? -1.7 : -DECK + 0.85,
        0.14,
        CONCRETE,
      );
    }
  }
}

/** Bins for glass, paper and plastic under the ramp, with their sign. */
export function recycling(m: Model, x: number, y: number, z: number) {
  m.fine = true;
  m.at(x, y, z, -Math.PI / 2, () => {
    m.box([0, 0, 0], [3, 1.75, 0.5], paint("#17605a", 0.1));
    for (let k = -1; k <= 1; k++) {
      m.box([k, 0.22, 0.26], [0.78, 0.95, 0.03], paint("#c3d64a", 0.1));
      m.box([k, 1.28, 0.26], [0.5, 0.26, 0.03], BLACK);
    }
    m.box([0, 1.85, 0.2], [2.7, 0.95, 0.06], paint("#1f7a4c", 0.15));
    m.box([0, 2.45, 0.24], [1.9, 0.14, 0.02], paint("#eef3ec", 0.15));
    m.box([-4.2, 0, 0.1], [1, 1.35, 0.8], paint("#8f9593"));
    m.box([-4.2, 0.75, 0.52], [0.6, 0.35, 0.03], paint("#2f8f86", 0.2));
  });
  m.fine = false;
}
