// The three towers of Marina Gate and the stacked boxes at their foot. Water
// lies in the south-west; the street and the entrances are in the north-east.
import * as THREE from "three";
import { facade, louvres, type Model, metal, paint } from "./coat";
import { glowSkin, lit } from "./glow";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import { BASE, podium } from "./marina-gate-podium";
import {
  balconies,
  block,
  finished,
  fit,
  floors,
  from,
  front,
  inscribe,
  looks,
  MARINA,
  on,
  shop,
  sides,
} from "./marina-north-kit";
import { Solid } from "./solid";
import { Street } from "./street-kit";

const AT: Point = [760, -1000];
export const GATE: Point = [MARINA[0] + AT[0], MARINA[1] + AT[1]];

interface Gate {
  ring: Point[];
  /** Roof and number of storeys. */
  top: number;
  floors: number;
  /** Storeys with dark plant rooms. */
  belts: number[];
  seed: number;
  sign: [string, number];
}
const TOWERS: Gate[] = [
  {
    ring: [
      [811.7, -994.6],
      [786.5, -962.6],
      [817.7, -938.3],
      [842.9, -970.3],
    ],
    top: 206.5,
    floors: 52,
    belts: [18, 36],
    seed: 1,
    sign: ["SELECT GROUP", 10],
  },
  {
    ring: [
      [744.5, -998.1],
      [720.6, -969.8],
      [749.2, -945.9],
      [773.2, -974.1],
    ],
    top: 249.3,
    floors: 64,
    belts: [20, 44],
    seed: 2,
    sign: ["SELECT GROUP", 13],
  },
  {
    ring: [
      [725.8, -1064.9],
      [700.9, -1034.6],
      [731.8, -1009.5],
      [756.7, -1039.9],
    ],
    top: 224.2,
    floors: 56,
    belts: [17, 38],
    seed: 3,
    sign: ["JUMEIRAH LIVING", 12],
  },
];
/** The towers rise out of the podium here. */
const FOOT = 30;

const luck = (seed: number) => {
  let state = seed * 7919;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
};

const copper = metal("#6b4635", 0.12);
const dark = metal("#3a302c", 0.05);
const teal = metal("#4b6c74", 0.05);

function tower(m: Model, lines: Solid, shift: THREE.Matrix4, gate: Gate) {
  const { ring, top, belts, seed } = gate;
  const storey = (top - FOOT - 9) / (gate.floors - 9);
  const roof = FOOT + storey * (gate.floors - 9);
  const { glass, deep } = looks(storey);
  const pane = glass("#3a6f9e", "#7f95a4", 1.6, 0.08);
  const open = deep("#456670", "#1c2a30", 0.3, 5.6, 0.03);
  const slats = facade("#3b312c", "#4a3d36", {
    pane: 1.2,
    storey: 1,
    band: 0.3,
    pier: 0.12,
    depth: 0.1,
  });
  // The water front is all balconies; the others have glass at their edges.
  const back = [
    { w: 0.32, f: pane },
    { w: 0.12, f: open, z: -0.2 },
    { w: 0.13, f: pane, z: 0.35 },
    { w: 0.12, f: open, z: -0.2 },
    { w: 0.31, f: pane },
  ];
  const flank = [
    { w: 0.28, f: pane },
    { w: 0.34, f: open, z: -0.2 },
    { w: 0.14, f: pane, z: 0.35 },
    { w: 0.24, f: open, z: -0.2 },
  ];
  const fronts = [[...flank].reverse(), [{ w: 1, f: open }], flank, back];
  const dice = luck(seed);
  const slab = new Faces();
  const rail = new Faces();
  const beams = new Faces();
  const walls = from(ring, 310);
  /** Where the lines round each corner stand, and how far they reach. */
  const corner = walls.map((_, k) =>
    Array.from({ length: 12 }, (_, i) => ({
      y: FOOT + storey * (2.5 + k * 1.4 + i * 5.6 + Math.round(dice() * 1.4)),
      left: [0.26, 0.48, 0.7][Math.floor(dice() * 3)],
      right: [0.3, 0.52, 0.74][Math.floor(dice() * 3)],
    })).filter(({ y }) => y < roof - 4),
  );
  walls.forEach((s, k) => {
    on(m, s, () => {
      front(m, s.w, FOOT - 3, roof, fronts[k], dark);
      // Blank glass hides the plant on the roof.
      panel(m, -s.w / 2, s.w / 2, roof, top, 0, fit(pane, s.w));
      for (const b of belts)
        for (const [x0, x1] of k === 1
          ? []
          : [
              [-0.5, -0.18],
              [0.19, 0.5],
            ])
          panel(
            m,
            x0 * s.w,
            x1 * s.w,
            FOOT + b * storey - storey * 1.6,
            FOOT + b * storey + storey * 0.4,
            0.12,
            slats,
          );
      m.fine = true;
      const ys = floors(FOOT, storey, gate.floors - 9, 1);
      let at = -s.w / 2;
      for (const { w, f } of fronts[k]) {
        const x1 = at + w * s.w;
        if (f === open)
          balconies(
            slab,
            rail,
            [
              [at, 0],
              [at, k === 1 ? 1.5 : 1.2],
              [x1, k === 1 ? 1.5 : 1.2],
              [x1, 0],
            ],
            ys,
          );
        at = x1;
      }
      slab.into(m, paint("#8f9492"), paint("#565b5c"));
      rail.into(m, teal);
      m.fine = false;
      // Bars wrap the corners and drop down to meet the next ones.
      lines.place
        .copy(shift)
        .multiply(
          new THREE.Matrix4().makeRotationY(s.turn).setPosition(s.x, 0, s.z),
        );
      const glow = (
        x0: number,
        x1: number,
        y0: number,
        y1: number,
        z: number,
      ) =>
        lines.polygon([
          new THREE.Vector3(x0, y0, z),
          new THREE.Vector3(x1, y0, z),
          new THREE.Vector3(x1, y1, z),
          new THREE.Vector3(x0, y1, z),
        ]);
      const out = 1.75;
      for (const [set, way] of [
        [corner[k], -1],
        [corner[(k + 1) % 4], 1],
      ] as const)
        set.forEach(({ y, left, right }, i) => {
          const reach = (way < 0 ? right : left) * s.w;
          const edge = (way * s.w) / 2 + way * out;
          const end = edge - way * (reach + out);
          const [x0, x1] = way < 0 ? [edge, end] : [end, edge];
          block(beams, [x0, x1], [y, y + 0.45], [0, out]);
          glow(x0, x1, y + 0.1, y + 0.34, out + 0.03);
          if ((i + k) % 3 === 2) return;
          const next = set[i + (i % 2 ? 1 : -1)]?.y ?? y - storey * 3.5;
          const [a, b] =
            next > y
              ? [y, y + (next - y) * 0.86]
              : [y - (y - next) * 0.86, y + 0.45];
          block(beams, [end - 0.22, end + 0.22], [a, b], [0, out - 0.2]);
          glow(end - 0.12, end + 0.12, a, b, out - 0.17);
        });
      // Pairs of fins rise above the roof.
      for (const x of [-0.09, 0.1].map((v) => v * s.w + (seed - 2) * 1.5)) {
        block(
          beams,
          [x - 0.3, x + 0.3],
          [roof - storey * 5, top + 2.6],
          [0, 1.1],
        );
        glow(x - 0.12, x + 0.12, roof - storey * 5, top + 2.5, 1.13);
      }
      beams.into(m, k === 1 || k === 2 ? copper : dark);
    });
  });
  m.plate({ y: top - 3.5, p: ring }, paint("#8d9091"));
  const [cx, cz] = [0, 1].map((i) => ring.reduce((a, p) => a + p[i] / 4, 0));
  m.box([cx, top - 3.5, cz], [15, 3, 15], paint("#9a9c9b"), walls[0].turn);
}

/** Brown slats, and glass boxes over the three driveways. */
function driveways(m: Model) {
  const wall = sides(BASE);
  const cream = paint("#c2ab8b", 0.2);
  const inside = facade("#8d8272", "#3f6577", {
    pane: 2.4,
    storey: 3.4,
    band: 0.14,
    pier: 0.06,
    depth: 0.4,
  });
  // The street front: brown slats, and glass boxes over the three driveways.
  on(m, wall[0], () => {
    const w = wall[0].w;
    const slats = [
      louvres("#4e3a31", 3, 0.3, 0.1),
      louvres("#6b4334", 3, 0.3, 0.05),
    ];
    const sky = facade("#5d5148", "#33638f", {
      pane: 1.7,
      storey: 3.6,
      band: 0.03,
      pier: 0.03,
      depth: 0.05,
    });
    const f = new Faces();
    let x = -w / 2;
    for (const [wide, kind] of [
      [30, 0],
      [26, 2],
      [24, 0],
      [18, 1],
      [27, 2],
      [20, 1],
      [26, 2],
      [13.4, 0],
    ]) {
      const e = x + wide;
      if (kind < 2) panel(m, x, e, 0, 31, 0.3 * (kind + 1), slats[kind]);
      else {
        panel(m, x, e, 7, 21, 0.6, fit(sky, wide));
        panel(m, x, e, 21, 31, 0.5, louvres("#6a5748", 3, 0.6));
        panel(m, x, e, 0, 7, -8, shop("#2a2422", "#5c5147"));
        f.slab(
          [
            [x, -8],
            [x, 0.7],
            [e, 0.7],
            [e, -8],
          ],
          6.6,
          7,
        );
        f.into(m, paint("#4a3b33"));
        m.box([x + wide * 0.3, 0, -1], [1.2, 6.6, 1.6], cream);
        m.box([x + wide * 0.7, 0, -1], [1.2, 6.6, 1.6], cream);
        m.box([x + wide / 2, 6.45, -3.5], [wide * 0.8, 0.12, 0.3], lampWarm);
      }
      // Reveals between the parts.
      for (const v of [x, e])
        block(f, [v - 0.2, v + 0.2], [kind < 2 ? 0 : 7, 31.2], [-1, 0.8]);
      f.into(m, paint("#3a2d28"));
      x = e;
    }
  });
  const side = wall[1];
  on(m, side, () => {
    panel(m, -side.w / 2, 4, 0, 31, 0, louvres("#4e3a31", 3, 0.3, 0.1));
    panel(m, 4, side.w / 2, 6, 31, 0, fit(inside, 27));
    panel(m, 4, side.w / 2, 0, 6, -1.5, shop());
    const f = new Faces();
    block(f, [4, side.w / 2], [5.4, 6.4], [-1.5, 1.2]);
    f.into(m, cream);
  });
}
const lampWarm = {
  ...paint("#ffd9a0"),
  color: [255, 217, 160, 4],
  tint: [255, 217, 160, 235],
};

export function marinaGate() {
  const m = new Street(1300);
  const lines = new Solid().finish(lit("#ffa43a", "#5c4336"));
  const shift = new THREE.Matrix4().makeTranslation(-AT[0], 0, -AT[1]);
  m.at(-AT[0], 0, -AT[1], 0, () => {
    podium(m);
    driveways(m);
    for (const gate of TOWERS) tower(m, lines, shift, gate);
    for (const { ring, top, sign } of TOWERS.slice(1)) {
      const s = from(ring, 220)[0];
      const x = -s.w / 2 + sign[1] / 2 + 2;
      inscribe(m, [sign[0], sign[1], "#f4f7f8", s, x, top - 5]);
    }
    const street = sides(BASE)[0];
    inscribe(m, [
      "MARINA GATE",
      11,
      "#d9d2c6",
      street,
      15 - street.w / 2,
      19,
      0.6,
    ]);
  });
  return finished(m, lines.build(glowSkin()));
}
