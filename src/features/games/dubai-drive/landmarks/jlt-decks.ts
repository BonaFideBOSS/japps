// What stands on and holds up a raised deck of Jumeirah Lakes Towers. All
// clusters share this plan; decks.ts says where each one ends.
import * as THREE from "three";
import {
  DECK,
  type Deck,
  GATE,
  gatesAt,
  hallAt,
  island,
  LANE,
  laneAt,
  onDeck,
  PIT,
  PIT_DEPTH,
  RAMP,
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
  stone,
  turned,
} from "./coat";
import { DeckTop, GAP, TOP } from "./deck-paint";
import { bayFurniture, canopies } from "./jlt-canopies";
import { type Board, shopFront, shopNames } from "./jlt-shops";
import type { Point } from "./kit";

const CONCRETE = paint("#d8cebd", 0.12);
const SHADE = paint("#a79d8d");
const KERB = paint("#b6b0a4");
const PILLAR = paint("#cdb893");
/** Inside of the storeys below, where little light falls. */
const GLOOM = paint("#4a4640");
const STEEL = metal("#a9a59b");
const BLACK = metal("#33322f");
const POT = paint("#cbc8bf");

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

/** Post with two arms that hold round lights over dark cups. */
function bellLamp(m: Model, x: number, z: number, turn: number, y = 0) {
  m.at(x, y, z, turn, () => {
    m.box([0, 0, 0], [0.9, 0.12, 0.9], KERB);
    m.bar(
      [
        [0, 0.1, 0],
        [0, 5.6, 0],
      ],
      0.11,
      STEEL,
      8,
      0.085,
    );
    m.box([0, 4.25, 0], [0.34, 0.12, 0.34], STEEL);
    m.box([0, 5.55, 0], [0.24, 0.14, 0.24], STEEL);
    for (const s of [-1, 1]) {
      const r = 0.95 * s;
      m.bar(
        [
          [0, 4.3, 0],
          [r, 4.65, 0],
        ],
        0.035,
        STEEL,
      );
      turned(
        m,
        [r, 4.6, 0],
        [
          [0.05, 0],
          [0.13, 0.08],
          [0.15, 0.42],
          [0.02, 0.46],
        ],
        BLACK,
        8,
      );
      for (const k of [0, 1, 2]) {
        const t = k * 2.1;
        m.bar(
          [
            [r + Math.cos(t) * 0.12, 5, Math.sin(t) * 0.12],
            [r + Math.cos(t) * 0.3, 5.45, Math.sin(t) * 0.3],
          ],
          0.018,
          BLACK,
          4,
        );
      }
      turned(
        m,
        [r, 5.42, 0],
        [
          [0.01, 0.02],
          [0.42, 0],
          [0.46, 0.05],
          [0.01, 0.1],
        ],
        BLACK,
        14,
      );
      m.box([r, 5.4, 0], [0.3, 0.03, 0.2], lamp("#fff3d6", 1));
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

/** Curved stone planter with a clipped hedge and a round bush. */
function planter(m: Model, x: number, z: number, turn: number) {
  m.at(x, 0, z, turn, () => {
    const base = oval(2.6, 1.05, 20, 0, 2.6);
    m.solid(base, 0, 0.62, stone("#b39a7c"), stone("#c2ab8d"));
    const green = leaf("#566b2e");
    const hedge = grow(base, -0.12);
    m.tower(
      [
        { y: 0.6, p: hedge },
        { y: 1.12, p: grow(hedge, 0.12) },
        { y: 1.2, p: grow(hedge, -0.05) },
      ],
      green,
      green,
    );
    m.add(
      new THREE.IcosahedronGeometry(0.78, 2).translate(0.9, 1.75, 0),
      leaf("#46592a"),
    );
  });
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

/** Cluster letter and the names of its towers at the foot of the ramp. */
function totem(deck: Deck, y: number) {
  const group = new THREE.Group();
  const m = new Model(500);
  m.fine = true;
  m.box([0, 0, 0], [2.3, 0.5, 0.7], KERB);
  m.box([0, 0.5, 0], [1.9, 4.9, 0.36], paint("#4c4038"));
  m.box([0, 3.55, 0], [1.96, 1.9, 0.42], paint("#1c5fa8"));
  group.add(...m.build().children);
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [256, 624];
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#4c4038";
    ctx.fillRect(0, 0, 256, 624);
    ctx.fillStyle = "#1c5fa8";
    ctx.fillRect(0, 0, 256, 246);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 190px 'Helvetica Neue', Arial, sans-serif";
    ctx.fillText(deck.name, 128, 132);
    ctx.font = "600 26px 'Helvetica Neue', Arial, sans-serif";
    deck.towers
      .filter((t) => t.name && t.name.length < 32)
      .slice(0, 3)
      .forEach((t, i) => {
        const v = 300 + i * 104;
        ctx.fillStyle = "#fff";
        ctx.fillText(t.name.toUpperCase(), 128, v, 236);
        ctx.fillStyle = "#8d7f72";
        ctx.fillRect(20, v + 46, 216, 3);
      });
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const face = new THREE.MeshStandardMaterial({
    map,
    emissive: "#ffffff",
    emissiveMap: map,
    emissiveIntensity: 0,
    roughness: 0.6,
  });
  for (const s of [1, -1]) {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 4.6), face);
    board.position.set(0, 3.05, s * 0.23);
    if (s < 0) board.rotation.y = Math.PI;
    group.add(board);
  }
  // On the pavement before the hall, clear of the lane.
  group.position.set(deck.half[1] + 1.7, y, front(deck, 1) + 1.4);
  return group;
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
  wall(m, a, b, -1.15, 1.05, 0.3, CONCRETE);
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
    // Every third bay is closed with louvres, the others have a low wall.
    if (i % 3 === 1)
      for (let k = 0; k < 13; k++)
        wall(
          m,
          p,
          q,
          -DECK + 0.1 + k * 0.255,
          -DECK + 0.26 + k * 0.255,
          0.09,
          CONCRETE,
        );
    else wall(m, p, q, -DECK - 1, -DECK + 0.95, 0.16, CONCRETE);
  }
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
  const lid = strip(WAY + 0.17, RAMP - 0.4, half, LANE);
  top.add(lid, () => 0.11, TOP.brick);
  m.plate({ y: -0.95, p: lid }, SHADE);
  wall(m, [s * WAY, LANE], [s * half, LANE], -1.05, 1, 0.34, CONCRETE);
  wall(m, [s * WAY, LANE], [s * half, LANE], 1, 1.08, 0.44, KERB);
  wall(m, [s * WAY, RAMP], [s * (half + 1), RAMP], -DECK - 1, -0.9, 0.3, GLOOM);
  top.add(strip(WAY - 2.5, RAMP, half + 0.2, LANE), flat(0.055), TOP.under);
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
      const edge = laneAt(deck, s) - s * 2.75;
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
  const m = new Model(650);
  const top = new DeckTop();
  const edge: Point[] = [];
  for (let i = 0; i < deck.edge.length; i += 2)
    edge.push([deck.edge[i], deck.edge[i + 1]]);
  const r = island(deck);
  const pit = r - 1;
  const { foot } = deck;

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
  for (const s of [-1, 1]) {
    const across = (a: number, z0: number, b: number, z1: number) =>
      s > 0 ? clip(edge, a, z0, b, z1) : clip(edge, -b, z0, -a, z1);
    paved(across(kerb + 6.2, -16, wide + 1, 27.5));
    // Brick corner between a tower's drop-off zone and the car park by the lake.
    const lot = deck.lots.find((q) => (q[0] + q[2]) * s > 0);
    const from = lot ? Math.min(Math.abs(lot[0]), Math.abs(lot[2])) + 11.6 : 50;
    if (lot && lot[3] < -17) paved(across(from, lot[3] + 0.2, wide + 1, -16.2));
    if (lot) {
      const side = Math.max(Math.abs(lot[0]), Math.abs(lot[2])) + 0.6;
      paved(across(side, -99, wide + 1, Math.min(lot[3], -16.2)));
    }
    const box = deck.halls.find((q) => (q[0] + q[2]) * s > 0);
    if (!box) continue;
    // A walk between the wall over the lane and the first row of cars.
    const half = hallAt(deck, s);
    const noses = deck.aisles[s < 0 ? 0 : 1] - 8.2;
    paved(
      across(
        half + 0.2,
        38,
        Math.max(noses, half + 1.05),
        front(deck, s) - 0.4,
      ),
    );
  }
  // Brick corners between the ramp and the ways into the car parks.
  for (const s of [-1, 1]) {
    const half = hallAt(deck, s);
    paved(
      [
        [s * (half + 0.25), 28.4],
        [s * (half + 3.6), 27.2],
        [s * (half + 5.6), 28.6],
        [s * (half + 6.4), 31],
        [s * (half + 6.4), 37.9],
        [s * (half + 0.25), 37.9],
      ].filter((p): p is Point => onDeck(deck, p[0], p[1])),
    );
  }
  paved(clip(edge, -19, -99, 19, -(kerb + 6.2)));

  // ----- the roundabout's island and the way down through it -----
  for (const s of [-1, 1]) {
    const from = Math.asin((PIT + 0.35) / r);
    const arc: Point[] = [];
    for (let i = 0; i <= 28; i++) {
      const a = from + ((Math.PI - 2 * from) * i) / 28;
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
  const run = foot - RAMP;
  // The ramp comes down to the street, which may lie higher than the middle.
  const fall = DECK - streetBelow(deck, 0, foot) - 0.06;
  const tilt = Math.atan(fall / run);
  const slope = (_x: number, z: number) => -((z - RAMP) / run) * fall;
  top.add(
    [
      [-WAY, RAMP - 0.3],
      [WAY, RAMP - 0.3],
      [WAY, foot],
      [-WAY, foot],
    ],
    (x, z) => slope(x, Math.max(z, RAMP)),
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
  strip(-1, 1, RAMP + 6, foot - 0.5);
  // Beyond this point the space below the ramp is too low to stand in.
  const shut = foot - (run * 1.9) / DECK;
  along(0, WAY * 2, RAMP, shut, -0.72, -0.66, SHADE);
  for (const s of [-1, 1]) {
    const [a, b] = [s * (WAY - 1.9), s * (WAY - 0.15)];
    strip(Math.min(a, b), Math.max(a, b), RAMP + 1, foot - 0.5);
    const edge = s * WAY;
    along(edge, 0.34, RAMP - 0.2, foot - 1, -0.72, 0.95, CONCRETE);
    along(edge, 0.44, RAMP - 0.2, foot - 1, 0.95, 1.03, KERB);
    along(edge, 0.3, shut, foot - 1, -DECK - 1, -0.7, CONCRETE);
    along(s * (WAY - 2.6), 0.2, RAMP, shut, -DECK - 1, -0.7, GLOOM);
    for (let z = LANE + 1; z < shut; z += 6.4)
      m.box(
        [edge, -DECK - 0.5, z],
        [0.4, DECK - 0.1 + slope(0, z), 0.9],
        CONCRETE,
      );
    serviceLane(m, top, deck, s);
  }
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
      99,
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
      if (i % 3 || x < x0 || x > x1) return;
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
  edge.forEach((a, i) => {
    const b = edge[(i + 1) % edge.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.6) return;
    const [mx, mz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    // The mouth of the ramp stays open.
    const half = hallAt(deck, mx);
    if (Math.abs(mx) < half - 1 && mz > RAMP - 2) return;
    const out: Point = [
      ((b[1] - a[1]) / l) * turnOf,
      ((a[0] - b[0]) / l) * turnOf,
    ];
    const shops = deck.shops.find(
      ({ wall: [x, z, u, v] }) =>
        Math.hypot(x - a[0], z - a[1]) + Math.hypot(u - b[0], v - b[1]) < 0.4,
    );
    if (shops) boards.push(...shopFront(m, a, b, out, shops.tenants));
    else if (
      Math.abs(Math.abs(mx) - half) < 1.5 &&
      Math.abs(out[0]) > 0.9 &&
      mz > RAMP
    )
      laneSide(
        m,
        Math.sign(mx) * half,
        Math.max(a[1], b[1]),
        gatesAt(deck, mx),
      );
    else if (mz > 33 && l > 3) openSide(m, a, b, out);
    else closedSide(m, a, b, out, mz < -22);
  });

  // ----- street furniture, seen from nearby -----
  m.fine = true;
  for (const s of [-1, 1]) {
    bowl(m, s * (r - 1.7), 2.5);
    bowl(m, s * (PIT + 2.2), pit - 2.5);
    bowl(m, s * (PIT + 2), -pit + 2.4);
    bellLamp(m, s * (r - 1.2), -5, 0.3 * s, 0.1);
    bellLamp(m, s * (PIT + 3.4), r - 4.3, 1.2, 0.1);
    bellLamp(m, s * (kerb + 7.5), 12.5, 0.5 * s, 0.1);
    bellLamp(m, s * (kerb + 7.5), -13.5, -0.5 * s, 0.1);
    // Towers modelled on their own bring their own planters.
    if (deck.name !== "M") {
      planter(m, s * (kerb + 9), 6.5, Math.PI / 2);
      planter(m, s * (kerb + 9), -6.5, Math.PI / 2);
    }
    sign(m, s * (kerb + 7), 15.5, s > 0 ? 0.4 : -0.4, "#efece4", "#2d2c2a");
    for (const z of [40, 60])
      m.at(s * (WAY - 1), slope(0, z), z, 0, () =>
        mast(m, 0, 0, s > 0 ? Math.PI : 0, 1),
      );
    const near = hallAt(deck, s) + 2;
    mast(m, s * (near + 24), GAP, 0, 2);
    mast(m, s * (near + 40), GAP, 0, 2);
    mast(m, s * (kerb + 8), 24.5, Math.PI / 2, 1);
    barrier(m, s * (near + 5), 28.9, s > 0 ? -Math.PI / 2 : -Math.PI / 2);
    sign(m, s * (near + 8.6), GAP, 0, "#2161ad", "#f4f3ee");
    bollards(m, [s * (kerb + 6.7), -3.4], [s * (kerb + 6.7), 3.4], 1.7);
  }
  for (const z of [38, 49, 60, 71])
    if (z < foot - 4)
      m.at(0, slope(0, z), z, Math.PI / 2, () => bellLamp(m, 0, 0, 0, 0.1));
  if (deck.name === "M") locker(m, -(deck.half[0] - 2.1), LANE - 1.2, Math.PI);
  wayDown(m, top, pit);
  m.box([-PIT - 2.6, 0.12, -2], [1.1, 0.75, 5.5], CONCRETE);
  // By the lake: lamps and signs on the brick corners beside each way in.
  for (const box of deck.lots) {
    const s = Math.sign(box[0] + box[2]);
    const near = Math.min(Math.abs(box[0]), Math.abs(box[2]));
    const far = Math.max(Math.abs(box[0]), Math.abs(box[2]));
    const corner: Point = [s * (near + 13.6), box[3] + 1.4];
    if (onDeck(deck, corner[0], corner[1])) {
      bellLamp(m, corner[0], corner[1], 0.4 * s, 0.1);
      sign(m, corner[0] - s * 1.7, corner[1], 0, "#efece4", "#2d2c2a");
    }
    const back: Point = [s * (far - 1), box[1] + 1.4];
    if (onDeck(deck, back[0], back[1])) mast(m, back[0], back[1], 0.8 * s, 1);
  }
  m.fine = false;

  canopies(m, deck);
  bayFurniture(m, deck);
  const group = m.build();
  group.add(
    top.build(deck),
    totem(deck, -DECK + streetBelow(deck, deck.half[1], front(deck, 1)) + 0.1),
  );
  if (boards.length) group.add(shopNames(boards));
  group.rotation.y = deck.turn;
  return group;
}
