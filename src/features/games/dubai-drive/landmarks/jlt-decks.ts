// What stands on and holds up a raised deck of Jumeirah Lakes Towers. The
// clusters share this plan; deck-data.ts says where each one ends, what its
// podiums and walls look like and which of its car parks have roofs.
import * as THREE from "three";
import {
  DECK,
  type Deck,
  GATE,
  gatesAt,
  hallAt,
  hasLanes,
  island,
  LANE,
  laneAt,
  onDeck,
  PIT,
  PIT_DEPTH,
  rampAt,
  streetBelow,
  WAY,
} from "../decks";
import { deckBays } from "../parking";
import {
  type Finish,
  grow,
  lamp,
  leaf,
  Model,
  metal,
  oval,
  paint,
  turned,
} from "./coat";
import { DeckTop, TOP } from "./deck-paint";
import { bayFurniture, canopies, poles } from "./jlt-canopies";
import { clusterBoard } from "./jlt-cluster-board";
import { porches } from "./jlt-cluster-doors";
import { podiums } from "./jlt-cluster-podium";
import { roundStair } from "./jlt-cluster-stairs";
import { arcade, type Board, parallel, shopNames } from "./jlt-shops";
import type { Point } from "./kit";

/** Walls of the deck in hand; every cluster has its own white. */
let CONCRETE = paint("#d8cebd", 0.12);
const SHADE = paint("#a79d8d");
const KERB = paint("#b6b0a4");
const PILLAR = paint("#cdb893");
/** Inside of the storeys below, where little light falls. */
const GLOOM = paint("#4a4640");
const STEEL = metal("#a9a59b");
const BLACK = metal("#33322f");
const POT = paint("#cbc8bf");
/** Large boards on the street walls: only their colours, no words. */
const ADVERTS = ["#25366b", "#e9e6dc", "#b9a03c", "#e9e6dc"].map((hex) =>
  paint(hex, 0.1),
);

const flat = () => 0;

/** The part of a ring inside a rectangle (Sutherland-Hodgman). */
function clip(ring: Point[], x0: number, z0: number, x1: number, z1: number) {
  let out = ring;
  for (const [axis, limit, sign] of [
    [0, x0, 1],
    [0, x1, -1],
    [1, z0, 1],
    [1, z1, -1],
  ] as const) {
    const input = out;
    out = [];
    input.forEach((b, i) => {
      const a = input[(i + input.length - 1) % input.length];
      const da = (a[axis] - limit) * sign;
      const db = (b[axis] - limit) * sign;
      if (da >= 0 !== db >= 0) {
        const t = da / (da - db);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
      if (db >= 0) out.push(b);
    });
  }
  return out.filter((p, i) => {
    const q = out[(i + 1) % out.length];
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05;
  });
}

const pairs = (flat: readonly number[]) => {
  const out: Point[] = [];
  for (let i = 0; i < flat.length; i += 2) out.push([flat[i], flat[i + 1]]);
  return out;
};

const size = (ring: Point[]) =>
  Math.abs(
    ring.reduce((sum, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return sum + x * v - u * z;
    }, 0) / 2,
  );

/** A wall between two points of the plan, from `low` to `high`. */
function wall(
  m: Model,
  a: Point,
  b: Point,
  low: number,
  high: number,
  thick: number,
  finish: Finish,
) {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  m.box(
    [(a[0] + b[0]) / 2, low, (a[1] + b[1]) / 2],
    [Math.hypot(dx, dz) + thick, high - low, thick],
    finish,
    Math.atan2(-dz, dx),
  );
}

/** Post with two flat round lights on top and two egg-shaped ones below them. */
function discLamp(m: Model, x: number, z: number, turn: number, y = 0) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [0.7, 0.1, 0.7], KERB);
    m.bar(
      [
        [0, 0.1, 0],
        [0, 6.3, 0],
      ],
      0.1,
      STEEL,
      8,
      0.07,
    );
    m.box([0, 5.05, 0], [1.3, 0.07, 0.07], STEEL);
    m.box([0, 6.14, 0], [1, 0.06, 0.06], STEEL);
    for (const s of [-1, 1]) {
      turned(
        m,
        [s * 0.62, 6.12, 0],
        [
          [0.02, 0],
          [0.44, 0.03],
          [0.46, 0.09],
          [0.02, 0.2],
        ],
        STEEL,
        14,
      );
      m.plate(
        {
          y: 6.115,
          p: oval(0.36, 0.36, 12).map(([u, v]) => [u + s * 0.62, v]),
        },
        lamp("#ffd58a", 1.2),
      );
      turned(
        m,
        [s * 0.6, 5.1, 0],
        [
          [0.05, 0],
          [0.13, 0.1],
          [0.15, 0.26],
          [0.09, 0.42],
          [0.01, 0.46],
        ],
        STEEL,
        8,
      );
    }
  });
}

/** Plain tall street light with one or two heads. */
function mast(m: Model, x: number, z: number, turn: number, heads: number) {
  m.at(x, 0, z, turn, () => {
    m.box([0, 0, 0], [0.6, 0.2, 0.6], KERB);
    m.bar(
      [
        [0, 0.2, 0],
        [0, 9.2, 0],
      ],
      0.1,
      STEEL,
      8,
      0.06,
    );
    for (const s of heads > 1 ? [-1, 1] : [1]) {
      m.bar(
        [
          [0, 9.1, 0],
          [s * 0.9, 9.35, 0],
        ],
        0.035,
        STEEL,
      );
      m.box([s * 1.35, 9.3, 0], [0.95, 0.09, 0.3], BLACK);
      m.box([s * 1.35, 9.27, 0], [0.7, 0.03, 0.22], lamp("#fff3d6", 1));
    }
  });
}

function bowl(m: Model, x: number, z: number) {
  turned(
    m,
    [x, 0.12, z],
    [
      [0.5, 0],
      [0.9, 0.18],
      [1.06, 0.5],
      [0.98, 0.82],
      [0.72, 1.02],
      [0.62, 1.02],
      [0.6, 0.86],
    ],
    POT,
    20,
  );
  m.plate(
    { y: 0.98, p: oval(0.62, 0.62, 14).map(([a, b]) => [a + x, b + z]) },
    paint("#6d5340"),
  );
}

function bollards(m: Model, a: Point, b: Point, step = 1.6) {
  const n = Math.max(
    Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step),
    1,
  );
  for (let i = 0; i <= n; i++) {
    const x = a[0] + ((b[0] - a[0]) * i) / n;
    const z = a[1] + ((b[1] - a[1]) * i) / n;
    m.bar(
      [
        [x, 0.1, z],
        [x, 1, z],
      ],
      0.06,
      paint("#e8e4da"),
      7,
    );
    m.bar(
      [
        [x, 0.72, z],
        [x, 0.84, z],
      ],
      0.066,
      lamp("#e2622a", 0.4),
      7,
    );
  }
}

/** Cabinet with a red and white arm across one lane. */
function barrier(m: Model, x: number, z: number, turn: number) {
  m.at(x, 0.12, z, turn, () => {
    m.box([0, 0, 0], [0.42, 1.05, 0.36], paint("#e3b233"));
    m.box([0, 1.05, 0], [0.46, 0.06, 0.4], BLACK);
    for (let i = 0; i < 8; i++)
      m.box(
        [0.42 + i * 0.42, 0.86, 0.24],
        [0.42, 0.1, 0.05],
        lamp(i % 2 ? "#c8322a" : "#f3f1ea", 0.35),
      );
  });
}

function sign(
  m: Model,
  x: number,
  z: number,
  turn: number,
  face: string,
  mark: string,
  y = 0.12,
) {
  m.at(x, y, z, turn, () => {
    m.bar(
      [
        [0, 0, 0],
        [0, 2.9, 0],
      ],
      0.035,
      STEEL,
    );
    m.box([0, 2.1, 0.05], [0.62, 0.86, 0.04], paint("#efece4"));
    m.box([0, 2.14, 0.075], [0.54, 0.78, 0.02], paint(face));
    m.box([-0.08, 2.3, 0.088], [0.1, 0.46, 0.015], paint(mark));
    m.box([0.03, 2.55, 0.088], [0.22, 0.1, 0.015], paint(mark));
    m.box([0.11, 2.62, 0.088], [0.08, 0.14, 0.015], paint(mark));
    m.box([0.03, 2.72, 0.088], [0.22, 0.06, 0.015], paint(mark));
  });
}

/** The yellow and navy parcel lockers at the top of Cluster M's ramp. */
function locker(m: Model, x: number, z: number, turn: number) {
  m.at(x, 0.12, z, turn, () => {
    const yellow = paint("#f0c312", 0.25);
    const navy = paint("#272c63", 0.2);
    m.box([0, 0, 0], [3.2, 2.5, 0.9], yellow);
    m.box([0.15, 2.56, 0.35], [3.6, 0.08, 1.9], yellow);
    // Rows of doors: navy below a slanting line, yellow above it.
    for (const s of [-1, 1])
      for (let c = 0; c < 6; c++)
        for (let r = 0; r < 5; r++) {
          const low = r < 1.4 + c * 0.42;
          m.box(
            [-1.3 + c * 0.52, 0.12 + r * 0.47, s * 0.455],
            [0.49, 0.44, 0.03],
            low ? navy : yellow,
          );
        }
    m.box([-1.3, 1.35, 0.48], [0.4, 0.34, 0.03], BLACK);
  });
}

/** Barriers, ticket posts and the brick divider where the car park begins. */
function wayDown(m: Model, top: DeckTop, pit: number) {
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

/** How far the hall on one side reaches towards the street. */
const front = (deck: Deck, s: number) =>
  deck.halls.find((q) => (q[0] + q[2]) * s > 0)?.[3] ?? deck.foot;

/** Black and white kerbstones along a line of the plan, one metre each. */
function kerbstones(m: Model, a: Point, b: Point, y: number) {
  const n = Math.max(Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])), 1);
  const at = (t: number): Point => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
  ];
  for (let i = 0; i < n; i++)
    wall(
      m,
      at((i + 0.07) / n),
      at((i + 0.93) / n),
      y - 0.3,
      y + 0.16,
      0.16,
      i % 2 ? BLACK : POT,
    );
}

/** Concrete frame of the open parking storey along one side. */
function openSide(m: Model, a: Point, b: Point, out: Point) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(Math.round(l / 7.6), 1);
  const at = (t: number, d = 0): Point => [
    a[0] + (b[0] - a[0]) * t + out[0] * d,
    a[1] + (b[1] - a[1]) * t + out[1] * d,
  ];
  // Beam and parapet in one, with a drip line between them.
  wall(m, a, b, -1.75, 1.05, 0.3, CONCRETE);
  for (let i = 0; i <= n; i++) {
    const [x, z] = at(i / n);
    m.box(
      [x, -DECK - 1.2, z],
      [0.75, DECK + 0.2, 0.75],
      CONCRETE,
      Math.atan2(a[1] - b[1], b[0] - a[0]),
    );
  }
  m.fine = true;
  wall(m, at(0, 0.17), at(1, 0.17), -0.12, 0, 0.06, SHADE);
  wall(m, at(0, 0), at(1, 0), 1.05, 1.13, 0.4, KERB);
  for (let i = 0; i < n; i++) {
    const [p, q] = [at((i + 0.08) / n, -0.05), at((i + 0.92) / n, -0.05)];
    wall(m, p, q, -DECK - 1, -DECK + 1.3, 0.16, CONCRETE);
    // Every third bay is closed; along the street it carries a large board.
    if (i % 3 !== 1) continue;
    wall(m, p, q, -DECK + 1.2, -1.7, 0.24, CONCRETE);
    if (out[1] < 0.9) continue;
    const [u, v] = at((i + 0.5) / n, 0.16);
    m.box([u, -DECK + 1.35, v], [4.6, 1.55, 0.06], ADVERTS[(i * 7 + n) % 4]);
  }
  m.fine = false;
}

/** Outer side of the ways in beside the ramp of Cluster I. */
const MOUTH = 16;

/** Front wall whose end at the ramp is open: lanes lead in below the deck. */
function mouth(m: Model, a: Point, b: Point, out: Point) {
  const s = Math.sign(a[0] + b[0]);
  const first = Math.abs(a[0]) < Math.abs(b[0]);
  const near = first ? a : b;
  const cut: Point = [s * MOUTH, near[1]];
  if (first) openSide(m, cut, b, out);
  else openSide(m, a, cut, out);
  wall(m, near, cut, -1.45, 1.05, 0.3, CONCRETE);
  wall(m, near, cut, 1.05, 1.13, 0.4, KERB);
  m.box([near[0] + s * 0.3, -DECK - 1.2, near[1]], [0.6, DECK, 0.6], CONCRETE);
  m.fine = true;
  // Height limit, a bar on chains and the barrier behind it.
  m.box([s * 11.4, -1.05, near[1] + 0.19], [2.3, 0.75, 0.04], paint("#ece9e1"));
  m.box(
    [s * 11.8, -1.75, near[1] - 0.6],
    [6.6, 0.12, 0.12],
    paint("#d9b23a", 0.1),
  );
  m.at(0, -DECK, 0, 0, () =>
    barrier(m, s * 8.4, near[1] - 2.2, s > 0 ? 0 : Math.PI),
  );
  m.fine = false;
}

/** Closed wall below, railing above, on the sides by the lake. */
function closedSide(m: Model, a: Point, b: Point, out: Point, rail: boolean) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (t: number, d = 0): Point => [
    a[0] + (b[0] - a[0]) * t + out[0] * d,
    a[1] + (b[1] - a[1]) * t + out[1] * d,
  ];
  wall(m, a, b, -DECK - 2, rail ? 0.35 : 1.05, 0.3, CONCRETE);
  m.fine = true;
  const n = Math.max(Math.round(l / 5), 1);
  for (let i = 0; i <= n; i++) {
    const p = at(i / n, 0.2);
    m.box(
      [p[0], -DECK - 1.5, p[1]],
      [0.5, DECK + 1.3, 0.3],
      CONCRETE,
      Math.atan2(a[1] - b[1], b[0] - a[0]),
    );
  }
  wall(m, at(0, 0.24), at(1, 0.24), -0.5, -0.2, 0.2, SHADE);
  if (rail) {
    for (const y of [0.62, 0.86, 1.1]) wall(m, a, b, y, y + 0.05, 0.05, STEEL);
    const posts = Math.max(Math.round(l / 1.8), 1);
    for (let i = 0; i <= posts; i++) {
      const p = at(i / posts);
      m.box([p[0], 0.3, p[1]], [0.07, 0.86, 0.07], STEEL);
    }
  } else wall(m, a, b, 1.05, 1.13, 0.4, KERB);
  m.fine = false;
}

/**
 * The lane between the ramp and a hall: one way, at street level, with brick
 * islands along the hall and a crossing and barrier where it meets the street.
 */
function serviceLane(m: Model, top: DeckTop, deck: Deck, s: number) {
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
function apron(m: Model, top: DeckTop, deck: Deck) {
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
function laneSide(m: Model, x: number, z1: number, gates: readonly number[]) {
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
function recycling(m: Model, x: number, y: number, z: number) {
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

export function jltDeck(deck: Deck) {
  CONCRETE = paint(deck.look.wall, 0.12);
  const m = new Model(650);
  const top = new DeckTop();
  const edge = pairs(deck.edge);
  const r = island(deck);
  const pit = r - 1;
  const { foot } = deck;
  const from = rampAt(deck);
  const lanes = hasLanes(deck);
  const rims = deck.shops.map(({ line }) => pairs(line));

  // ----- the slab -----
  const hole: Point[] = [
    [-PIT, -pit],
    [PIT, -pit],
    [PIT, pit],
    [-PIT, pit],
  ];
  top.add(edge, flat, TOP.asphalt, [hole]);

  /** Brick footway behind a kerb, one step up. */
  const paved = (ring: Point[], kind: number = TOP.brick) => {
    if (ring.length < 3 || size(ring) < 3) return;
    const inner = grow(ring, -0.2);
    m.tower(
      [
        { y: -0.03, p: ring },
        { y: 0.12, p: ring },
        { y: 0.125, p: inner },
      ],
      KERB,
      null,
    );
    top.add(inner, () => 0.125, kind);
  };
  const kerb = deck.ring + 4.1;
  const wide = Math.max(...edge.map(([x]) => Math.abs(x)));
  // A walk all along the rim by the lake, around the car parks and the podium.
  for (const rim of rims) {
    const inner = parallel(rim, 3.9);
    paved([...parallel(rim, 0.1), ...inner.reverse()]);
  }
  // The place in front of the tower by the lake, between the two car parks.
  const inward = (s: number) => {
    const lot = deck.lots.find((q) => (q[0] + q[2]) * s > 0);
    return lot ? Math.min(Math.abs(lot[0]), Math.abs(lot[2]), 24) - 0.6 : 19;
  };
  paved(clip(edge, -inward(-1), -52, inward(1), -(kerb + 6.2)));
  for (const s of [-1, 1]) {
    const across = (a: number, z0: number, b: number, z1: number) =>
      s > 0 ? clip(edge, a, z0, b, z1) : clip(edge, -b, z0, -a, z1);
    // In front of the towers at the sides, up to the lane along their podiums.
    // A plot without a tower lies open, a storey below.
    let far = wide + 1;
    while (far > kerb + 8 && !onDeck(deck, s * (far - 1.4), 3)) far--;
    paved(across(kerb + 6.2, -16, far, lanes ? 22.2 : 28));
    const box = deck.halls.find((q) => (q[0] + q[2]) * s > 0);
    if (!box) continue;
    const half = hallAt(deck, s);
    const aisle = deck.aisles[s < 0 ? 0 : 1];
    const end = front(deck, s) - 0.35;
    const outer = Math.max(Math.abs(box[0]), Math.abs(box[2]));
    // Walks between the walls and the noses of the cars.
    paved(across(lanes ? aisle - 7.9 : 8, end - 1.7, outer - 0.3, end));
    if (!lanes) continue;
    paved(across(half + 0.25, 35.1, aisle - 8.1, end));
    paved(across(aisle - 8.1, 35.1, aisle - 3.2, 36.3));
  }

  // ----- the roundabout's island and the way down through it -----
  for (const s of [-1, 1]) {
    const start = Math.asin((PIT + 0.35) / r);
    const arc: Point[] = [];
    for (let i = 0; i <= 28; i++) {
      const a = start + ((Math.PI - 2 * start) * i) / 28;
      arc.push([Math.sin(a) * r * s, Math.cos(a) * r]);
    }
    paved(arc, TOP.gravel);
    const x = s * (PIT + 0.17);
    m.box(
      [x, -PIT_DEPTH - 1, 0.9],
      [0.34, PIT_DEPTH + 2.15, pit * 2 - 1.8],
      CONCRETE,
    );
    m.box([x - s * 0.19, 0.42, 0.9], [0.04, 0.2, pit * 2 - 2.2], BLACK);
    m.box(
      [x, -PIT_DEPTH - 1, -pit + 0.9],
      [0.34, PIT_DEPTH + 1.15, 1.8],
      CONCRETE,
    );
    // White slab over the air shaft beside the way down.
    m.box([s * (PIT + 2.5), 0.12, 0], [2.9, 0.55, 4.8], paint("#f0ede5", 0.1));
  }
  wall(m, [-PIT - 0.17, pit], [PIT + 0.17, pit], -1.1, 1.15, 0.34, CONCRETE);
  m.box(
    [0, -PIT_DEPTH - 1, pit + 0.2],
    [PIT * 2, PIT_DEPTH, 0.2],
    paint("#1b1a18"),
  );
  const down = (_x: number, z: number) => -((z + pit) / (2 * pit)) * PIT_DEPTH;
  top.add(hole, down, TOP.asphalt);

  // ----- the ramp from the street -----
  const run = foot - from;
  // The ramp comes down to the street, which may lie higher than the middle.
  const fall = DECK - streetBelow(deck, 0, foot) - 0.06;
  const tilt = Math.atan(fall / run);
  const slope = (_x: number, z: number) => -((z - from) / run) * fall;
  top.add(
    [
      [-WAY, from - 0.3],
      [WAY, from - 0.3],
      [WAY, foot],
      [-WAY, foot],
    ],
    (x, z) => slope(x, Math.max(z, from)),
    TOP.asphalt,
  );
  apron(m, top, deck);
  /** A bar that lies on the ramp, its top `high` above the road. */
  const along = (
    x: number,
    w: number,
    z0: number,
    z1: number,
    low: number,
    high: number,
    finish: Finish,
  ) => {
    const z = (z0 + z1) / 2;
    const cos = Math.cos(tilt);
    m.box(
      [x, slope(0, z) + low, z],
      [w, (high - low) * cos, (z1 - z0) / cos],
      finish,
      0,
      tilt,
    );
  };
  const strip = (x0: number, x1: number, z0: number, z1: number) => {
    along((x0 + x1) / 2, x1 - x0, z0, z1, -0.1, 0.13, KERB);
    top.add(
      [
        [x0 + 0.18, z0 + 0.18],
        [x1 - 0.18, z0 + 0.18],
        [x1 - 0.18, z1 - 0.18],
        [x0 + 0.18, z1 - 0.18],
      ],
      (x, z) => slope(x, z) + 0.145,
      TOP.brick,
    );
  };
  strip(-1, 1, from + 6, foot - 0.5);
  // Beyond this point the space below the ramp is too low to stand in.
  const shut = foot - (run * 1.9) / DECK;
  along(0, WAY * 2, from, shut, -0.72, -0.66, SHADE);
  for (const s of [-1, 1]) {
    const [a, b] = [s * (WAY - 1.9), s * (WAY - 0.15)];
    strip(Math.min(a, b), Math.max(a, b), from + 1, foot - 0.5);
    const side = s * WAY;
    along(side, 0.34, from - 0.2, foot - 1, -0.72, 0.95, CONCRETE);
    along(side, 0.44, from - 0.2, foot - 1, 0.95, 1.03, KERB);
    if (!lanes) {
      // The halls stand right beside the ramp, closed towards it.
      const x = s * hallAt(deck, s);
      wall(m, [x, from], [x, front(deck, s)], -DECK - 1, 1.05, 0.34, CONCRETE);
      wall(m, [x, from], [x, front(deck, s)], 1.05, 1.13, 0.44, KERB);
      continue;
    }
    along(side, 0.3, shut, foot - 1, -DECK - 1, -0.7, CONCRETE);
    along(s * (WAY - 2.6), 0.2, from, shut, -DECK - 1, -0.7, GLOOM);
    for (let z = LANE + 1; z < shut; z += 6.4)
      m.box(
        [side, -DECK - 0.5, z],
        [0.4, DECK - 0.1 + slope(0, z), 0.9],
        CONCRETE,
      );
    serviceLane(m, top, deck, s);
  }
  if (deck.name === "M")
    recycling(
      m,
      -WAY - 0.02,
      -DECK + streetBelow(deck, -WAY, LANE + 14.6),
      LANE + 14.6,
    );

  // ----- the open storey underneath -----
  for (const box of deck.halls) {
    const under = clip(
      edge,
      Math.min(box[0], box[2]) - 1.5,
      27,
      Math.max(box[0], box[2]) + 1.5,
      box[3] + 2,
    );
    if (under.length < 3) continue;
    top.add(under, (x, z) => -DECK + streetBelow(deck, x, z) + 0.05, TOP.under);
    m.plate({ y: -0.95, p: under }, paint("#7d776d"));
    const [x0, x1] = [
      Math.min(...under.map((p) => p[0])),
      Math.max(...under.map((p) => p[0])),
    ];
    wall(
      m,
      [x0 + 0.4, 28.5],
      [x1 - 0.4, 28.5],
      -DECK - 1,
      -0.5,
      0.3,
      paint("#8f887c"),
    );
    m.fine = true;
    // Columns stand between the noses of the cars, never on a space.
    deckBays(deck, true).forEach(({ x, z, turn, length }, i) => {
      if (i % (lanes ? 3 : 6) || x < x0 || x > x1) return;
      const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
      const n = length / 2 + 0.42;
      const p: Point = [x + sin * n + cos * 1.25, z + cos * n - sin * 1.25];
      if (!onDeck(deck, p[0], p[1])) return;
      m.box([p[0], -DECK - 0.5, p[1]], [0.6, DECK, 0.6], SHADE);
      m.box(
        [x - sin * 5, -1.05, z - cos * 5],
        [1.3, 0.05, 0.14],
        lamp("#fff6e0", 1),
      );
    });
    m.fine = false;
  }

  // ----- the rim -----
  const turnOf = Math.sign(
    edge.reduce((sum, [x, z], i) => {
      const [u, v] = edge[(i + 1) % edge.length];
      return sum + x * v - u * z;
    }, 0),
  );
  const boards: Board[] = [];
  const shaded = rims.flatMap((rim) =>
    rim
      .slice(1)
      .map((b, i): Point => [(rim[i][0] + b[0]) / 2, (rim[i][1] + b[1]) / 2]),
  );
  edge.forEach((a, i) => {
    const b = edge[(i + 1) % edge.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.6) return;
    const [mx, mz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (shaded.some(([x, z]) => Math.hypot(x - mx, z - mz) < 0.3)) return;
    // The mouth of the ramp stays open.
    const half = hallAt(deck, mx);
    if (Math.abs(mx) < half - 1 && mz > from - 2) return;
    const out: Point = [
      ((b[1] - a[1]) / l) * turnOf,
      ((a[0] - b[0]) / l) * turnOf,
    ];
    if (
      Math.abs(Math.abs(mx) - half) < 1.5 &&
      Math.abs(out[0]) > 0.9 &&
      mz > from
    ) {
      if (lanes)
        laneSide(
          m,
          Math.sign(mx) * half,
          Math.max(a[1], b[1]),
          gatesAt(deck, mx),
        );
    } else if (
      !lanes &&
      out[1] > 0.9 &&
      Math.min(Math.abs(a[0]), Math.abs(b[0])) < 9
    )
      mouth(m, a, b, out);
    else if (mz > 33 && l > 3) openSide(m, a, b, out);
    else closedSide(m, a, b, out, mz < -22);
  });
  deck.shops.forEach(({ tenants }, i) => {
    boards.push(...arcade(m, rims[i], tenants, CONCRETE));
  });
  boards.push(...podiums(m, deck), ...porches(m, deck));
  for (const [x, z] of deck.stairs) {
    // Towards the nearest piece of the rim.
    let best: Point = [0, 0];
    for (const rim of rims)
      rim.slice(1).forEach((b, i) => {
        const a = rim[i];
        const l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
        const t =
          ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l2;
        const k = Math.min(Math.max(t, 0), 1);
        const p: Point = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
        const near = (q: Point) => Math.hypot(q[0] - x, q[1] - z);
        if (near(p) < near(best)) best = p;
      });
    roundStair(m, [x, z], Math.atan2(best[0] - x, best[1] - z));
  }

  // ----- street furniture, seen from nearby -----
  m.fine = true;
  for (const s of [-1, 1]) {
    bowl(m, s * (r - 1.7), 4.4);
    bowl(m, s * (PIT + 2.2), pit - 2.5);
    bowl(m, s * (PIT + 2), -pit + 2.4);
    bowl(m, s * (r - 1.9), -5.8);
    discLamp(m, s * (r - 1.2), -1.5, 0.3 * s, 0.1);
    discLamp(m, s * (PIT + 3.4), r - 4.3, 1.2, 0.1);
    discLamp(m, s * (kerb + 5.4), 15.2, 0.5 * s, 0.1);
    discLamp(m, s * (kerb + 5.4), -14.6, -0.5 * s, 0.1);
    sign(m, s * (kerb + 4), 18, s > 0 ? 0.4 : -0.4, "#efece4", "#2d2c2a");
    bollards(m, [s * (kerb + 6.7), -3.4], [s * (kerb + 6.7), 3.4], 1.7);
    for (const z of [from + 12, from + 32])
      if (z < foot - 4)
        m.at(s * (WAY - 1), slope(0, z), z, 0, () =>
          mast(m, 0, 0, s > 0 ? Math.PI : 0, 1),
        );
    if (!lanes) continue;
    const aisle = deck.aisles[s < 0 ? 0 : 1];
    barrier(m, s * (aisle - 3.8), 35.7, s > 0 ? 0 : Math.PI);
    sign(m, s * (aisle - 5.6), 35.7, 0, "#2161ad", "#f4f3ee");
  }
  for (const [x, z] of poles(deck)) mast(m, x, z, 0, 2);
  for (let z = from + 10; z < foot - 4; z += 11)
    m.at(0, slope(0, z), z, Math.PI / 2, () => discLamp(m, 0, 0, 0, 0.1));
  if (deck.name === "M") locker(m, -(deck.half[0] - 2.1), LANE - 1.2, Math.PI);
  wayDown(m, top, pit);
  // Lamps along the walk by the lake.
  for (const rim of rims) {
    const line = parallel(rim, 1.1);
    let rest = 7;
    line.slice(1).forEach((b, i) => {
      const a = line[i];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (; rest < l; rest += 19)
        discLamp(
          m,
          a[0] + ((b[0] - a[0]) * rest) / l,
          a[1] + ((b[1] - a[1]) * rest) / l,
          Math.atan2(a[1] - b[1], b[0] - a[0]),
          0.1,
        );
      rest -= l;
    });
  }
  if (deck.name === "K") {
    // Its island is planted, not only set with bowls.
    for (let i = 0; i < 26; i++) {
      const a = 0.62 + ((i % 13) / 12) * (Math.PI - 1.24);
      const d = i % 2 ? r - 1.6 : r - 3.6;
      const [x, z] = [Math.sin(a) * d * (i < 13 ? 1 : -1), Math.cos(a) * d];
      if (Math.abs(x) > PIT + 1)
        m.add(
          new THREE.IcosahedronGeometry(0.5 + (i % 3) * 0.12, 1).translate(
            x,
            0.6,
            z,
          ),
          leaf(i % 2 ? "#5a6b33" : "#46592a"),
        );
    }
  }
  m.fine = false;

  canopies(m, deck);
  bayFurniture(m, deck);
  // The board hangs on the front wall, right of the way in.
  const face = new THREE.Group();
  const at: Point = [
    lanes ? deck.half[1] + 0.5 : MOUTH + 0.9,
    front(deck, 1) + 0.2,
  ];
  m.at(at[0], 1.02, at[1], 0, () => {
    face.add(clusterBoard(m, deck));
  });
  face.position.set(at[0], 1.02, at[1]);
  const group = m.build();
  group.add(top.build(deck), face);
  if (boards.length) group.add(shopNames(boards));
  group.rotation.y = deck.turn;
  return group;
}
