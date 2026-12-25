// Things that stand on the walk round Burj Lake: granite benches, seats with olive
// trees, vendors' carts, and the lights on the trunks of the palms.
import {
  lamp,
  type Model,
  metal,
  paint,
  turned,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";
import { groundAt } from "./lake-kit";
import { LIFT, SHORE, shoreAt } from "./lake-shore";
import { flags, wrapped } from "./marina-walk-skin";
import { tree } from "./street-green";
import {
  block,
  faces,
  frontOf,
  near,
  pool,
  rod,
  type Street,
} from "./street-kit";
import { letters, shape } from "./street-signs";

/** On the paving of the walk. */
export const on = ([x, z]: Point, up = 0): Vec => [
  x,
  groundAt(x, z) + LIFT + up,
  z,
];

/** Cool white points of light wound round a trunk. */
const COOL = {
  ...wrapped,
  color: [226, 234, 255, wrapped.color[3]],
  tint: [226, 234, 255, wrapped.tint[3]],
} as typeof wrapped;
const SPOT = metal("#26282a", 0.1);

/** String lights up to the crown, and a strap with three dark floodlights. */
export function palmLights(m: Model, p: Point) {
  const [x, y, z] = on(p, -LIFT);
  m.bar(
    [
      [x, y + 0.2, z],
      [x, y + 4, z],
      [x, y + 8, z],
    ],
    0.36,
    COOL,
    8,
    0.27,
  );
  near(m, () => {
    m.bar(
      [
        [x, y + 4.4, z],
        [x, y + 4.5, z],
      ],
      0.33,
      SPOT,
      8,
    );
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + p[0];
      const q: Vec = [x + Math.cos(a) * 0.5, y + 4.4, z + Math.sin(a) * 0.5];
      m.box(q, [0.2, 0.24, 0.2], SPOT, -a, 0.4);
    }
  });
}

const GRANITE = flags("#c9c6be", "#b5b1a7", 1.9, 0.8, 0.35);
const GRILLE = weave("#dcdad2", "#6b6a66", 0.1, 0.4);
/** The same with lamps inside. */
const GLOWING = weave("#ffe3ae", "#6b5a3c", 0.1, 1);
/** Granite block whose long sides are cast grilles of flowers. */
export function graniteSeat(m: Model, p: Point, turn: number, lit = false) {
  m.at(...on(p), turn, () => {
    m.box([0, 0, 0], [3.8, 0.55, 0.72], GRANITE);
    for (const a of [0, Math.PI])
      m.at(0, 0, 0, a, () =>
        faces(m, frontOf(3.6, 0.07, 0.36, 0.375), lit ? GLOWING : GRILLE),
      );
  });
}

const SHELL = paint("#eae5d8", 0.32);
const SOIL = paint("#4d4034");
/** Round moulded seat with an old olive tree in it. */
export function oliveSeat(m: Street, p: Point, seed: number) {
  const [x, y, z] = on(p);
  turned(
    m,
    [x, y, z],
    [
      [1.34, 0],
      [1.5, 0.1],
      [1.62, 0.36],
      [1.58, 0.45],
      [1.2, 0.47],
      [1.1, 0.55],
      [1.06, 0.8],
      [0.98, 0.86],
      [0.86, 0.84],
      [0.82, 0.62],
    ],
    SHELL,
    28,
  );
  m.bar(
    [
      [x, y + 0.6, z],
      [x, y + 0.7, z],
    ],
    0.86,
    SOIL,
    16,
  );
  tree(m, [x, y + 0.68, z], "olive", {
    high: 3.9,
    wide: 3.6,
    lit: "#ffe2b0",
    seed,
  });
}

/** Smooth white seat like a pebble. */
export function pebble(m: Model, p: Point, turn: number) {
  m.at(...on(p), turn, () =>
    m.sheet(
      20,
      8,
      (u, v) => {
        const [a, b] = [-u * Math.PI * 2, (v - 0.12) * Math.PI * 0.568];
        const r = Math.max(Math.cos(b), 0) ** 0.6;
        const h = 0.3 + 0.35 * Math.sin(b);
        return [Math.cos(a) * 1.2 * r, Math.max(h, 0), Math.sin(a) * 0.7 * r];
      },
      SHELL,
    ),
  );
}

export interface CartLook {
  body: string;
  roof: string;
  /** Words along the edge of the roof, and their colour. */
  words: string;
  ink: string;
  /** What the round sign shows. */
  sign: "cone" | "cup";
  disc?: string;
}
const GLASS = lamp("#e9d3a6", 0.3);
const WHEEL = metal("#1d1e20", 0.1);

/** Vendor's cart, 4 m long, with tall glass ends and a flat rounded roof. */
export function vendor(m: Street, p: Point, turn: number, look: CartLook) {
  const body = paint(look.body, 0.14);
  const roof = paint(look.roof, 0.16);
  m.at(...on(p), turn, () => {
    block(m, [0, 0.22, 0], [3.9, 0.86, 1.5], body, { r: 0.2 });
    block(m, [0, 1.08, 0], [4.02, 0.06, 1.62], paint("#f7f4ec", 0.2));
    block(m, [0, 2.42, 0], [4.3, 0.3, 1.9], roof, { r: 0.12 });
    block(m, [0, 2.39, 0], [4, 0.03, 1.6], lamp("#fff0cd", 1));
    for (const s of [-1, 1]) {
      // Glass bays with the wares, lit from above.
      block(m, [s * 1.45, 1.14, 0.1], [0.94, 1.25, 1.1], GLASS);
      for (const e of [-0.72, 0.72])
        block(m, [s * 1.92, 1.14, e], [0.05, 1.26, 0.05], body);
    }
    for (const z of [-0.8, 0.8])
      for (const x of [-1.05, 1.05]) {
        const ring = Array.from({ length: 17 }, (_, i): Vec => {
          const a = (i / 16) * Math.PI * 2;
          return [x + Math.cos(a) * 0.38, 0.4 + Math.sin(a) * 0.38, z];
        });
        rod(m, ring, 0.03, WHEEL, 4);
        near(m, () => {
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 6;
            const [c, s] = [Math.cos(a) * 0.36, Math.sin(a) * 0.36];
            rod(
              m,
              [
                [x - c, 0.4 - s, z],
                [x + c, 0.4 + s, z],
              ],
              0.011,
              WHEEL,
              3,
            );
          }
        });
      }
    for (const a of [0, Math.PI])
      m.at(0, 0, 0, a, () => {
        letters(m, look.words, [0, 2.6, 0.96], 0, {
          high: 0.2,
          color: look.ink,
          light: "front",
          weight: 700,
          deep: 0.03,
        });
        m.at(0, 0.66, 0.77, 0, () => {
          disc(m, 0.34, 0.012, paint(look.disc ?? "#c79a4e", 0.6));
          shape(m, look.sign, [0, 0, 0.014], 0, {
            size: 0.42,
            color: "#fffdf4",
          });
        });
      });
    pool(m, [0, 0, 0], 7, "#ffe9c0", 0.5);
  });
}
/** Flat round plate that looks to +z. */
function disc(m: Model, r: number, z: number, look: ReturnType<typeof paint>) {
  const ring = Array.from({ length: 20 }, (_, i): Vec => {
    const a = (i / 20) * Math.PI * 2;
    return [Math.cos(a) * r, Math.sin(a) * r, z];
  });
  faces(m, ring.slice(0, 4), look);
  for (let i = 3; i < 19; i++)
    faces(m, [ring[0], ring[i], ring[i + 1], ring[i + 1]], look);
}

/** Place on the walk, `d` metres inland from the railing, facing inland. */
export function beside(near_: Point, d: number): { p: Point; turn: number } {
  const u = shoreAt(near_);
  const [tx, tz] = SHORE.along(u);
  return { p: SHORE.at(u, -d), turn: Math.atan2(tz, -tx) };
}
