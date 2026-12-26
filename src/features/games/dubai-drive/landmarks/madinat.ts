// Madinat Jumeirah: the gate of the souk behind the canal bridge, and the
// boulders along the waterways. Its wind towers are in wind-towers.ts.

import {
  type Finish,
  leaf,
  Model,
  paint,
  paved,
  type Storey,
  type Vec,
} from "./coat";
import { lettering } from "./dubai-mall";
import { rubble } from "./hatta";
import type { Point } from "./kit";

const { abs, cos, hypot, max, PI, round, sin } = Math;

const PLASTER = paint("#d2b27c", 0.5);
const TRIM = paint("#dcc191", 0.5);
const SHADE = paint("#a88a5c", 0.5);
const ASHLAR = paved("#cdb385", 0.9, 0.38, 0.4);
const BOARD = paint("#51362c", 0.25);
const WOOD = paint("#4b3526");

// ----- the gate of the souk -----

/** Between the end of the bridge and the forecourt. */
export const SOUK_GATE = [-8822, 7069] as const;

/** Half the opening, height of its walls, height of its crown. */
const [HALF, SPRING, CROWN] = [6.5, 4.4, 9.4];
const DEEP = 2.3;

/** Underside of the arch: a flat pointed curve edged with small scallops. */
const arch = (x: number, drop: number, scallops: number) => {
  const t = Math.min(abs(x) / (HALF - drop), 1);
  const curve =
    SPRING +
    (CROWN - drop - SPRING) * (0.86 * Math.sqrt(1 - t * t) + 0.14 * (1 - t));
  if (!scallops) return curve;
  // Cusps hang down where two scallops meet; they follow the curve.
  const a = Math.acos(t) / (PI / 2);
  return curve - abs(cos(a * scallops * PI)) ** 6 * 0.42;
};

/** Battlement with a rounded point, cut from a flat plate. */
const merlon = (m: Model, [x, y, z]: Vec, w: number, h: number, turn = 0) =>
  m.at(x, y, z, turn, () => {
    const ring: Point[] = [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, h * 0.5],
      [w * 0.3, h * 0.82],
      [0, h],
      [-w * 0.3, h * 0.82],
      [-w / 2, h * 0.5],
    ];
    for (const side of [-1, 1])
      m.sheet(
        6,
        1,
        (u, v) => {
          const k = u * 6;
          const px = -w / 2 + (w * k) / 6;
          const top = [0.5, 0.74, 0.88, 1, 0.88, 0.74, 0.5][round(k)] * h;
          return [px, v * top, side * 0.16];
        },
        PLASTER,
      );
    for (let i = 1; i < ring.length; i++) {
      const [p, q] = [ring[i], ring[(i + 1) % ring.length]];
      m.sheet(
        1,
        1,
        (u, v) => [
          p[0] + (q[0] - p[0]) * u,
          p[1] + (q[1] - p[1]) * u,
          v * 0.32 - 0.16,
        ],
        PLASTER,
      );
    }
  });

/** Square tower that leans inwards, on courses of stone. */
function tower(m: Model, x: number, side: number) {
  const foot = 2.75;
  const box = (h: number, w: number, d = w): Storey => ({
    y: h,
    // The inner face stays upright beside the opening.
    p: [
      [x - w + (side > 0 ? w - foot : 0), -d],
      [x + w - (side < 0 ? w - foot : 0), -d],
      [x + w - (side < 0 ? w - foot : 0), d],
      [x - w + (side > 0 ? w - foot : 0), d],
    ],
  });
  m.tower([box(-7, 2.95), box(4.5, 2.75)], ASHLAR, null);
  m.tower([box(4.5, 2.8), box(4.75, 2.8)], TRIM, PLASTER);
  m.tower([box(4.75, 2.72), box(9.9, 2.4)], PLASTER, null);
  m.tower([box(9.9, 2.55), box(10.2, 2.55)], TRIM, PLASTER);
  m.tower([box(10.2, 2.25), box(13, 2.15)], PLASTER, PLASTER);
  const mid = x + side * 0.4;
  for (const [dx, dz, turn] of [
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, PI / 2],
    [-1, 0, PI / 2],
  ])
    for (const k of [-1.5, -0.5, 0.5, 1.5])
      merlon(
        m,
        [
          mid + dx * 1.95 + (dx ? 0 : k * 1.08),
          13,
          dz * 1.95 + (dz ? 0 : k * 1.08),
        ],
        0.9,
        1.15,
        turn,
      );
  // Door of the passage through the foot, and a square board above it.
  m.box([x, 0, DEEP + 0.42], [1.5, 2.9, 0.5], SHADE);
  m.box([x, 0, DEEP + 0.47], [1.15, 2.6, 0.5], WOOD);
  m.box([x, 6.1, DEEP + 0.12], [2.3, 2.6, 0.5], BOARD);
  m.fine = true;
  for (const y of [11.2, 12.4])
    for (const k of [-0.9, 0, 0.9])
      m.bar(
        [
          [x + side * 1.5, y, k],
          [x + side * 3.9, y + 0.1, k],
        ],
        0.07,
        WOOD,
        5,
      );
  for (const k of [-0.75, 0.75])
    m.box([mid + k, 11, 2.0], [0.5, 1, 0.3], SHADE);
  m.fine = false;
}

export function soukGate() {
  const m = new Model(500);
  // The front looks at the bridge, a little north of east.
  m.at(0, 0, 0, PI / 2 + 0.13, () => {
    for (const side of [-1, 1]) tower(m, side * (HALF + 2.7), side);
    const n = 104;
    const at = (u: number) => -HALF + u * HALF * 2;
    const top = 12.1;
    const wall = (z: number, drop: number, cusps: number, finish: Finish) =>
      m.sheet(
        n,
        1,
        (u, v) => {
          const x = at(u);
          return [x, v ? top : arch(x, drop, cusps), z];
        },
        finish,
      );
    const under = (
      z0: number,
      z1: number,
      drop: number,
      cusps: number,
      finish: Finish,
    ) =>
      m.sheet(
        n,
        1,
        (u, v) => [at(u), arch(at(u), drop, cusps), z0 + (z1 - z0) * v],
        finish,
      );
    for (const side of [-1, 1]) {
      // A plain outer arch, then the scalloped one set back behind it.
      wall(side * DEEP, 0, 0, PLASTER);
      under(side * DEEP, side * (DEEP - 0.55), 0, 0, TRIM);
      wall(side * (DEEP - 0.55), 0.55, 9, TRIM);
      under(side * (DEEP - 0.55), side * (DEEP - 1), 0.55, 9, SHADE);
      wall(side * (DEEP - 1), 0.55, 9, SHADE);
      for (const x of [-1, 1])
        m.box(
          [x * (HALF - 0.28), -7, side * (DEEP - 0.78)],
          [0.56, 7 + SPRING, 0.45],
          ASHLAR,
        );
      m.box([0, 10.1, side * DEEP], [HALF * 2, 0.22, 0.3], TRIM);
    }
    m.box([0, 8.3, 0], [HALF * 2, 0.5, 2.6], WOOD);
    m.box([0, top, 0], [HALF * 2, 0.12, DEEP * 2], PLASTER);
    m.box([0, 10.35, DEEP], [HALF * 2 + 0.4, 1.6, 0.4], BOARD);
    for (const z of [-DEEP + 0.2, DEEP - 0.2])
      for (let k = 0; k < 13; k++) merlon(m, [(k - 6) * 1, top, z], 0.9, 0.8);
  });
  const group = m.build();
  const words = lettering("SOUK MADINAT JUMEIRAH", 8.6, "#e5d3a4");
  const turn = PI / 2 + 0.13;
  words.position.set(
    sin(turn) * (DEEP + 0.24),
    11.14,
    cos(turn) * (DEEP + 0.24),
  );
  words.rotation.y = turn;
  group.add(words);
  return group;
}

// ----- boulders along the waterways -----

export const CANALS = [-8925, 7010] as const;

/** Banks around the souk: x, z in metres and the ground in decimetres. */
// biome-ignore format: a table of coordinates
const BANKS: [number, number, number][][] = [[[-83,-198,-36],[-123,-148,-29],[-120,-138,-28],[-126,-132,-28],[-121,-116,-27],[-104,-102,-27],[-103,-99,-26],[-114,-84,-24],[-113,-71,-23],[-138,-33,-25],[-152,-6,-22],[-151,-1,-23],[-158,13,-22],[-154,35,-23],[-155,55,-18],[-159,72,-14],[-165,84,-11],[-177,98,-8],[-186,107,-10]],[[-175,124,-12],[-167,117,-8],[-168,108,-7],[-161,98,-7],[-152,98,-11],[-152,91,-15],[-136,89,-21],[-135,96,-18],[-108,95,-20],[-92,108,-15],[-85,101,-13],[-96,91,-17],[-96,86,-18],[-113,74,-26],[-117,60,-31],[-117,51,-33],[-114,49,-32],[-110,52,-30],[-103,50,-24],[-111,25,-25],[-120,27,-32],[-119,32,-32],[-127,34,-37],[-133,32,-34],[-140,10,-28],[-115,-35,-22],[-96,-49,-18],[-84,-49,-18],[-72,-44,-15],[-43,-25,-8],[19,-47,-18],[33,-41,-18],[39,-25,-11],[46,-13,-6],[53,-17,-9],[61,-17,-11],[67,-12,-10],[68,-3,-7],[76,-3,-9],[102,11,-15],[106,28,-15],[106,42,-11],[107,45,-12]],[[111,72,-13],[95,106,7],[88,137,-11],[81,149,-15],[68,146,-16],[70,139,-18],[52,133,-12],[50,139,-13],[41,144,-9],[32,141,-7],[26,142,-5],[12,137,-8],[12,130,-4],[-11,124,-9],[-9,118,-5],[-19,115,-6],[-19,107,-2],[-24,106,-3],[-29,113,-9],[-27,117,-10],[-38,122,-16],[-46,122,-17],[-58,116,-14],[-73,135,-9],[-78,147,-10],[-89,169,-13],[-98,171,-12],[-114,171,-8],[-120,168,-6],[-125,175,-6]],[[-89,195,-16],[-83,184,-18],[-83,173,-15],[-67,160,-11],[-59,130,-13],[-45,133,-17],[-37,132,-19],[-27,127,-15],[17,149,-10],[7,167,-19],[-11,176,-14],[-18,176,-12],[-35,183,-7],[-34,188,-8],[-48,196,-13],[-59,195,-16],[-69,198,-19],[-72,202,-17]],[[-49,209,-13],[-29,194,-7],[-22,195,-5],[-12,183,-11],[-6,182,-13],[15,198,-14],[11,204,-11]],[[-13,-214,-29],[-18,-209,-32],[-24,-214,-33]],[[121,45,-19],[120,25,-18],[115,25,-18],[114,-2,-11],[108,-7,-10],[106,-60,1],[112,-60,1],[111,-97,-5],[107,-95,-6],[90,-107,-12],[89,-110,-12],[80,-115,-14],[59,-115,-14],[38,-86,-9],[38,-71,-16],[31,-59,-24],[-38,-36,-8],[-44,-38,-10],[-81,-64,-21],[-90,-64,-21],[-94,-66,-22],[-98,-71,-22],[-98,-79,-23],[-71,-113,-30],[-81,-121,-32],[-88,-123,-31],[-91,-129,-31],[-90,-134,-32],[-67,-161,-37],[-63,-161,-35],[-49,-149,-26],[-41,-159,-23],[-54,-168,-29],[-35,-193,-28],[-24,-186,-25],[-4,-212,-26],[-8,-215,-27]],[[26,213,-12],[25,212,-12],[21,198,-16],[14,185,-18],[13,177,-20],[18,174,-17],[22,161,-12],[53,165,-5],[67,161,-11],[73,157,-14],[81,158,-12],[105,169,-1],[95,189,2],[89,186,0],[82,199,-1]],[[108,186,5],[112,173,3],[111,165,2],[100,144,-5],[101,127,3],[124,83,-20],[126,75,-20],[125,72,-21]],[[74,-19,-9],[68,-25,-11],[54,-32,-17],[46,-52,-18],[41,-54,-20],[54,-90,-6],[64,-103,-12],[67,-104,-13],[72,-104,-14],[93,-90,-9],[93,-84,-7],[98,-76,-5],[95,-72,-3],[94,-42,-4],[91,-39,-4],[87,-15,-9],[84,-14,-9],[74,-19,-9]]];

const BUFF = ["#cdb893", "#bfa67d", "#d8c7a6", "#b29a75"].map((hex) =>
  leaf(hex),
);

const dice = (i: number, j: number) => {
  const v = sin(i * 57.3 + j * 191.9) * 43758.5453;
  return v - Math.floor(v);
};

export function canalBoulders() {
  const m = new Model(450);
  BANKS.forEach((bank, seed) => {
    const spots: [Vec, Point][] = [];
    for (let i = 1; i < bank.length; i++) {
      const [a, b] = [bank[i - 1], bank[i]];
      const l = hypot(b[0] - a[0], b[1] - a[1]);
      const n = max(round(l / 1.25), 1);
      const out: Point = [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
      for (let k = 0; k < n; k++) {
        const t = k / n;
        spots.push([
          [
            a[0] + (b[0] - a[0]) * t,
            (a[2] + (b[2] - a[2]) * t) / 10,
            a[1] + (b[1] - a[1]) * t,
          ],
          out,
        ]);
      }
    }
    if (spots.length < 4) return;
    // Two uneven courses with a dip to the ground on either side.
    const profile: [number, number][] = [
      [-1.2, -0.5],
      [-0.75, 0.55],
      [0.05, 0.95],
      [0.85, 0.7],
      [1.25, -0.4],
    ];
    rubble(
      m,
      spots.length - 1,
      4,
      (i, j) => {
        const [[x, y, z], [rx, rz]] = spots[i];
        const [off, high] = profile[j];
        const inner = j > 0 && j < 4;
        const o = off + (dice(i + seed * 9, j) - 0.5) * 0.45;
        const h = high * (inner ? 0.35 + dice(j + seed, i) * 0.9 : 1);
        const s = (dice(i, j + 40) - 0.5) * 0.7;
        return [x + rx * o - rz * s, y + h, z + rz * o + rx * s];
      },
      BUFF,
    );
  });
  return m.build();
}
