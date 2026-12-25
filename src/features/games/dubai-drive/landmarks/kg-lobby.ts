// Lobby of the flats in KG Tower at the corner of the deck: under the brim runs a
// band of beige panels and below it a second brim of bent metal, both mitred at
// the corner; blocks of polished granite carry it, green glass closes the side to
// the car park. Same frame as the tower, see kg-kit.ts; places solved from the
// street and from above, photographs of December 2026.
import { lamp, paint, paved, turned } from "./coat";
import { plates, RIM } from "./kg-deck";
import { count, inset, opening, Skin, slabs } from "./kg-kit";
import { front } from "./kg-shop";
import type { Point } from "./kit";
import { near, pane, pool, type Street } from "./street-kit";

const GRANITE = paved("#26282b", 1.1, 0.6);
const POLISHED = paint("#1f2124", 0.5);
const FLOOR = 0.46;
const CEILING = 3.5;
/** Head and foot of the band. */
const [HEAD, FOOT] = [5.3, 4.32];

/** Along the edge of the upper brim: from the car park to where the shop begins. */
const EDGE: Point[] = [
  // Ten metres before the corner it starts, at the green glass.
  [
    RIM[1][0] + (RIM[0][0] - RIM[1][0]) * 0.8,
    RIM[1][1] + (RIM[0][1] - RIM[1][1]) * 0.8,
  ],
  RIM[1],
  RIM[2],
  // The last panel stands a little before the board of the supermarket.
  [
    RIM[2][0] + (RIM[3][0] - RIM[2][0]) * 1.12,
    RIM[2][1] + (RIM[3][1] - RIM[2][1]) * 1.12,
  ],
];
/** Metres inwards from the edge above, and height, along the lower underside. */
const BELLY: Point[] = [
  [0.55, 4.3],
  [0.95, 4.02],
  [1.55, 3.78],
  [2.35, 3.6],
  [3.2, CEILING],
];

function tiers(m: Street) {
  const band = new Skin();
  const by = (d: number) => inset(EDGE, d);
  plates(band, [by(1.45), FOOT], [by(1.45), HEAD], EDGE);
  band.into(m, slabs("#efe8da", 0, 0.12));
  const lower = new Skin();
  plates(lower, [by(0.55), 4.3], [by(1.45), FOOT + 0.02], EDGE);
  for (let i = 1; i < BELLY.length; i++) {
    const [[a, y0], [b, y1]] = [BELLY[i - 1], BELLY[i]];
    plates(lower, [by(a), y0], [by(b), y1], EDGE);
  }
  lower.into(m, slabs("#ddd6c9", 0, 0.14));
  // Both ends are cut off flat.
  const cut = paint("#cfc8ba", 0.1);
  for (const [i, e] of [
    [0, 1],
    [EDGE.length - 1, -1],
  ])
    m.sheet(
      BELLY.length - 1,
      1,
      (u, v) => {
        const k = Math.round((e > 0 ? u : 1 - u) * (BELLY.length - 1));
        const [d, y] = BELLY[k];
        const [x, z] = by(d)[i];
        return [x, v ? FOOT + 0.02 : y, z];
      },
      cut,
    );
}

/** The panels between the wall of the car park and the band, glass below them. */
function side(m: Street) {
  const joint = inset(EDGE, 1.45)[0];
  const wall: Point = [28.4, -17];
  const s = new Skin();
  const l = Math.hypot(joint[0] - wall[0], joint[1] - wall[1]) / 1.12;
  s.quad(
    [
      [wall[0], 4.65, wall[1]],
      [joint[0], FOOT, joint[1]],
      [joint[0], HEAD, joint[1]],
      [wall[0], 6.38, wall[1]],
    ],
    [0, 0.4, l, 0.4, l, 1.3, 0, 1.3],
  ).into(m, slabs("#f1ebdf", 0, 0.12));
  // Frameless green glass, the dark hall behind it.
  const at = (t: number, y: number, back = 0): [number, number, number] => [
    wall[0] + (joint[0] - wall[0]) * t - back * 0.95,
    y,
    wall[1] + (joint[1] - wall[1]) * t + back * 0.3,
  ];
  pane(m, [at(0, 0.3), at(1.12, 0.3), at(1.12, 4.4), at(0, 4.6)], {
    hex: "#79a596",
    body: 0.42,
  });
  m.sheet(
    1,
    1,
    (u, v) => at(u * 1.12, 0.3 + 4.1 * v, 1.4),
    paint("#1d2523", 0.05),
  );
  near(m, () => {
    for (const t of [0.12, 0.4, 0.68, 0.96])
      for (const y of [1.6, 3])
        m.box(at(t, y, -0.02), [0.06, 0.06, 0.06], paint("#cfd3d2", 0.1));
  });
}

/** Blocks of granite, steps and glass doors of the hall. */
function hall(m: Street) {
  const block = (s0: number, s1: number, d0: number, d1: number) => {
    const ring = [front(s1, d0), front(s0, d0), front(s0, d1), front(s1, d1)];
    m.solid(ring, -0.6, CEILING + 0.05, GRANITE, GRANITE);
    // Its polish shows on the side of the street.
    const [a, b] = [front(s1 - 0.03, d0 - 0.012), front(s0 + 0.03, d0 - 0.012)];
    pane(
      m,
      [
        [a[0], 0.5, a[1]],
        [b[0], 0.5, b[1]],
        [b[0], CEILING, b[1]],
        [a[0], CEILING, a[1]],
      ],
      { hex: "#000000", body: 0 },
    );
  };
  block(23.7, 25.1, -0.35, 1.15);
  block(16.85, 17.75, 0.15, 0.95);
  block(14.8, 15.95, 0.15, 1.05);
  block(23.9, 25, 3.6, 4.7);
  // Dark ceiling with small lamps.
  const ring = [
    front(25.6, 0),
    front(13.9, 0),
    front(13.9, 9.2),
    front(25.6, 9.2),
  ];
  m.plate({ y: CEILING, p: ring }, paint("#5d5850", 0.08));
  near(m, () => {
    for (const s of count(0, 4))
      for (const d of [1.7, 4]) {
        const [x, z] = front(15.2 + s * 2.4, d);
        turned(
          m,
          [x, CEILING - 0.03, z],
          [
            [0, 0],
            [0.08, 0],
            [0.09, 0.02],
          ],
          lamp("#ffe9c4", 1.6),
          10,
        );
      }
    // Notices on the first block, a plate with the number beside the doors.
    const turn = Math.PI + 0.406;
    for (const [s, y, w, h, hex] of [
      [24.75, 2.2, 0.2, 0.3, "#e9ebea"],
      [24.35, 2.15, 0.22, 0.32, "#e9ebea"],
      [23.95, 2.1, 0.16, 0.18, "#c7a253"],
    ] as [number, number, number, number, string][]) {
      const [x, z] = front(s, -0.37);
      m.box([x, y - h / 2, z], [w, h, 0.012], paint(hex, 0.15), turn);
    }
  });
  const s = new Skin();
  s.hole(front(23.6, 5.4), front(16.2, 5.4), [0, 7.4], [FLOOR, CEILING], 1, [
    1.48,
    CEILING - FLOOR,
  ]);
  s.into(m, opening(1.48, CEILING - FLOOR, "#39423f", 0.1));
  const [x, z] = front(20, 2.4);
  pool(m, [x, FLOOR, z], 9, "#ffe6c0", 0.8);
  // Tall plants in dark pots beside the doors.
  for (const s_ of [19.6, 22.6]) {
    const [px, pz] = front(s_, 4.4);
    turned(
      m,
      [px, FLOOR, pz],
      [
        [0.18, 0],
        [0.27, 0.6],
        [0.24, 0.6],
        [0, 0.52],
      ],
      POLISHED,
      12,
    );
    m.fine = true;
    for (const k of count(0, 13)) {
      const a = k * 2.4;
      m.sheet(
        1,
        3,
        (u, v) => {
          const r = 0.08 + 0.5 * v * v + 0.1 * Math.sin(k * 5);
          return [
            px + Math.cos(a) * r - Math.sin(a) * (u - 0.5) * 0.07 * (1.1 - v),
            FLOOR + 0.5 + (0.9 + (k % 4) * 0.16) * v,
            pz + Math.sin(a) * r + Math.cos(a) * (u - 0.5) * 0.07 * (1.1 - v),
          ];
        },
        paint(k % 3 ? "#3f6136" : "#577a44", 0.06),
      );
    }
    m.fine = false;
  }
}

export function kgLobby(m: Street) {
  tiers(m);
  side(m);
  hall(m);
}
