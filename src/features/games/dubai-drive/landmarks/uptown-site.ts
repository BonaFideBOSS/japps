// Podium at the foot of Uptown Tower: decks of parked cars behind upright
// fins, round ramps at two corners and the open well inside one of them.
import {
  facade,
  lamp,
  Model,
  metal,
  oval,
  paint,
  panels,
  paved,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { uptownDeck } from "./uptown-deck";
import { uptownFront } from "./uptown-front";
import {
  at,
  curve,
  DECK,
  even,
  floor,
  HIGH,
  PALE,
  p3,
  SILVER,
  TURN,
  wall,
} from "./uptown-kit";
import { uptownPlaza } from "./uptown-plaza";

const FIN = metal("#8e8b87");
/** From slot to slot; between them the fronts are closed. */
const LEVEL = 7.5;
/** Nearly every room of this height is lit by the shader. */
const LIT = 4.55;
const DECKS = facade("#8c8985", "#2f3132", {
  pane: 1,
  storey: LIT,
  band: 0.38,
  pier: 0.16,
  depth: 0.5,
});
const BASE = paint("#8d8982", 0.5);
const SKIN = panels("#8f9396", 1.2, 9);
const GLOBE = lamp("#fff3dc", 1);

/** Middle of the open well in the round ramp towards the towers. */
const WELL: Point = [-17.5, 60];

const on = (list: Point[]) => list.map(([u, v]) => at(u, v));

/** The outline, listed left to right as one walks round it outside. */
const EAST: Point[] = curve(
  [
    [40, -49.3],
    [52, -44],
    [62, -31],
    [67.5, -12],
    [67.4, 14],
    [62, 31],
    [54, 44],
    [43, 54],
    [31, 60.5],
  ],
  false,
  4,
);
const LOBE: Point[] = curve(
  [
    [6, 59],
    [1, 69],
    [-8, 76.4],
    [-18.5, 79],
    [-29, 76],
    [-37, 69],
    [-41, 60.5],
  ],
  false,
  4,
);

/**
 * One stretch of parking front: `open` is the upper edge of its highest slot,
 * `solid` the height of the parapet over that and `rail` of the fins above.
 */
function decks(
  m: Model,
  path: Point[],
  open: number,
  solid: number,
  rail = 0.4,
) {
  const line = even(on(path), 3);
  const top = open + solid;
  wall(m, line, open - 3 * LEVEL, open, DECKS, LIT / LEVEL);
  if (open > 3 * LEVEL) wall(m, line, -1, open - 3 * LEVEL, BASE);
  wall(m, line, open, top, FIN);
  wall(m, [...line].reverse(), open + 1, top, SILVER);
  m.fine = true;
  const thin = even(line, 1.4);
  thin.forEach(([x, z], i) => {
    const a = thin[Math.max(i - 1, 0)];
    const b = thin[Math.min(i + 1, thin.length - 1)];
    const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
    const [nx, nz] = [Math.sin(turn) * 0.3, Math.cos(turn) * 0.3];
    m.blade([x + nx, 3, z + nz], 0.34, top + rail - 3, turn, FIN);
  });
  m.fine = false;
}

/** The ramp's well: white rings and slanting ribs, open to the sky. */
function well(m: Model) {
  const [x, z] = at(...WELL);
  const white = paint("#dcdad2", 0.5);
  const inside = paint("#6d6860", 0.12);
  const ring = (r: number) => oval(r * 1.15, r, 28, TURN);
  m.at(x, 0, z, 0, () => {
    m.tower(
      [
        { y: 0, p: ring(12.4) },
        { y: HIGH - 0.4, p: ring(12.4) },
      ],
      inside,
      null,
    );
    for (const y of [4.6, 9.9, 15.2, 20.5, HIGH - 0.9])
      m.tower(
        [
          { y, p: ring(12.2) },
          { y: y + 0.01, p: ring(8.6) },
          { y: y + 1.1, p: ring(8.6) },
          { y: y + 1.11, p: ring(12.2) },
        ],
        white,
        null,
      );
    m.fine = true;
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < 14; i++) {
        const y = [4.6, 9.9, 15.2, 20.5][k] + 0.9;
        const p = (t: number, h: number): Vec => {
          const q = ((i + t + k * 0.5) / 14) * Math.PI * 2;
          return [Math.cos(q) * 10.2, h, Math.sin(q) * 8.9];
        };
        m.bar([p(0, y), p(0.55, y + 4.6)], 0.42, white, 4);
      }
    m.fine = false;
    floor(m, ring(12.3), 0.3, paint("#8c8880"));
  });
  // Upstand with a row of lights round the opening.
  m.at(x, 0, z, 0, () => {
    m.tower(
      [
        { y: HIGH, p: ring(8.6) },
        { y: HIGH + 1.1, p: ring(8.6) },
        { y: HIGH + 1.11, p: ring(9.2) },
        { y: HIGH, p: ring(9.2) },
      ],
      PALE,
      null,
    );
  });
}

export function uptownSite() {
  const m = new Model(900);
  const parapet = 25.6;
  decks(
    m,
    [[-55, -49.6], [-20, -49.5], [8, -49.4], ...EAST],
    22.4,
    parapet - 22.4,
  );
  decks(m, LOBE, 25.2, 2.6, 2.6);
  // Between the ramps the front steps back behind a white stair tower.
  decks(
    m,
    [
      [31, 60.5],
      [30.5, 55],
      [7, 55],
      [6, 59],
    ],
    22.4,
    parapet - 22.4,
  );
  const stair = on([
    [24, 59],
    [28.5, 59],
    [28.5, 54.5],
    [24, 54.5],
  ]);
  m.solid(stair, 0, 27, paint("#d3d1ca", 0.45), PALE);
  // Plain standing seams from the ramp to the corner of the plaza.
  wall(
    m,
    on([
      [-41, 60.5],
      [-66, 61.6],
    ]),
    0,
    31,
    SKIN,
  );
  m.box(p3(-65.4, 61.7, 0), [0.5, 31.2, 0.5], PALE, TURN);

  const paving = paved("#7f7a72", 0.6, 0.3);
  const [wx, wz] = at(...WELL);
  const hole = oval(8.7 * 1.15, 8.7, 28, TURN).map(
    ([x, z]): Point => [x + wx, z + wz],
  );
  // The offices stand on the lower deck; the hotel and the ramp are one step up.
  const step = 5;
  floor(
    m,
    on([[step, -49.4], ...EAST, [31, 55], [7, 55], [step, 59]]),
    DECK,
    paving,
  );
  floor(
    m,
    on([
      [-64.6, -49.6],
      [step, -49.4],
      [step, 60],
      ...LOBE,
      [-46, 63],
      [-64.6, 65.6],
    ]),
    HIGH,
    paving,
    [hole],
  );
  for (const [v0, v1] of [
    [-49.4, -31],
    [32, 59],
  ])
    wall(
      m,
      on([
        [step, v0],
        [step, v1],
      ]),
      DECK,
      HIGH + 1.1,
      SILVER,
    );
  well(m);

  // Lights stand along the edge of the round ramp and the way up to it.
  for (const [x, z] of even(on(LOBE), 4.2))
    m.box([x, 27.8, z], [0.34, 0.34, 0.34], GLOBE);

  // Pale oval shells lie over the inner ramps, flush with the parapet.
  for (const [u, v, a, b, turn] of [
    [44, 40, 14, 8.4, 0.62],
    [53, -26, 12, 7, -0.72],
  ]) {
    const [x, z] = at(u, v);
    m.at(x, 0, z, TURN + turn, () => {
      const shell = panels("#938f84", 1.6, 1.6);
      m.tower(
        [
          { y: DECK, p: oval(a, b, 24) },
          { y: DECK + 1.2, p: oval(a, b, 24) },
          { y: DECK + 1.7, p: oval(a * 0.72, b * 0.72, 24) },
        ],
        shell,
        shell,
      );
    });
  }
  // The ramp down beside the round front runs behind a low white wall.
  const ramp = even(
    on(
      curve(
        [
          [31, 63.5],
          [22, 66.5],
          [12, 71],
          [5, 77],
        ],
        false,
        4,
      ),
    ),
    3,
  );
  wall(m, ramp, -0.6, 2.6, paint("#dcd9d1", 0.7));
  wall(m, [...ramp].reverse(), -0.6, 2.6, paint("#dcd9d1", 0.7));

  // Ways in for cars: from the lane on the south side and beside the ramp.
  for (const [u, v, w, turn] of [
    [20, -49.75, 9, Math.PI],
    [-54, 63.9, 9, -0.13],
  ]) {
    const [x, z] = at(u, v);
    m.at(x, 0, z, TURN + turn + Math.PI, () => {
      m.box([0, 0, 0.1], [w, 4.4, 0.7], paint("#26292b"));
      m.box([0, 0.2, 0.3], [w - 0.8, 3.6, 0.5], lamp("#ffe9c4", 0.5));
      m.box([0, 4.4, 0.5], [w + 0.8, 0.9, 1.6], SILVER);
    });
  }
  uptownDeck(m);
  uptownFront(m);
  const group = m.build();
  group.add(...uptownPlaza().children);
  return group;
}
