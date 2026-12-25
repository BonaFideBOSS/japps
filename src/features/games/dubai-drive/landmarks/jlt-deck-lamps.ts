// Lamps, signs, bowls, bollards and barriers on the decks of Jumeirah Lakes
// Towers.
import { lamp, type Model, oval, paint, turned } from "./coat";
import { BLACK, KERB, POT, STEEL } from "./jlt-deck-kit";
import type { Point } from "./kit";

const ASH = paint("#a3a5a8");
const RUSTY = paint("#7d6f63");

/** Post with two flat round lights on top and two egg-shaped ones below them. */
export function discLamp(m: Model, x: number, z: number, turn: number, y = 0) {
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

/** Grey post on a bolted plate; its arm carries a flat head over the cars. */
export function armLamp(m: Model, [x, z]: Point, turn: number) {
  m.at(x, 0.125, z, turn, () => {
    m.box([0, 0, 0], [0.36, 0.025, 0.36], KERB);
    for (const a of [-0.13, 0.13])
      for (const b of [-0.13, 0.13])
        m.box([a, 0.025, b], [0.04, 0.03, 0.04], POT);
    m.bar(
      [
        [0, 0.02, 0],
        [0, 4.55, 0],
      ],
      0.065,
      ASH,
      9,
    );
    m.bar(
      [
        [0, 4.5, 0],
        [0, 4.72, 1.75],
      ],
      0.03,
      RUSTY,
      6,
    );
    m.box([0, 4.68, 2.05], [0.27, 0.09, 0.62], ASH);
    m.box([0, 4.672, 2.08], [0.2, 0.012, 0.46], lamp("#fff3d6", 1));
  });
}

/** Plain tall street light with one or two heads. */
export function mast(
  m: Model,
  x: number,
  z: number,
  turn: number,
  heads: number,
) {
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

export function bowl(m: Model, x: number, z: number) {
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

export function bollards(m: Model, a: Point, b: Point, step = 1.6) {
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
export function barrier(m: Model, x: number, z: number, turn: number) {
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

export function sign(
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
export function locker(m: Model, x: number, z: number, turn: number) {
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
