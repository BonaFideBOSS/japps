// Towers across the road south of Cluster M in Jumeirah Lakes Towers.
import * as THREE from "three";
import {
  chrome,
  dome,
  every,
  facade,
  grow,
  lamp,
  Model,
  metal,
  oval,
  paint,
  rect,
  turned,
  type Vec,
} from "./coat";
import { chance, Glazing, steps } from "./jlt-corner-kit";
import {
  around,
  bow,
  boxy,
  DEEP,
  Faces,
  facing,
  finish,
  panel,
  side,
} from "./jlt-kit";
import type { Point } from "./kit";

const NORTH_EAST = 45;

/** Lake Point Tower, 184 m: tan piers, teal glass and a flared crown. */
export function lakePoint(ring: Point[]) {
  const { turn, w, d } = facing(ring, NORTH_EAST);
  const m = new Model(1000);
  const tan = "#ae9a82";
  const stone = paint(tan, 0.12);
  const warm = paint("#c0a68a", 0.14);
  const shade = paint("#75654f", 0.1);
  const base = 6;
  const storey = 3.5;
  const floors = 45;
  const roof = base + storey * floors;
  const mech = base + storey * 30;
  const teal = facade("#8f9384", "#2b6d66", {
    pane: 1.2,
    storey,
    band: 0.06,
    pier: 0.05,
    depth: 0.1,
  });
  const pairs = facade(tan, "#3c7a70", {
    pane: 2.6,
    storey,
    band: 0.36,
    pier: 0.24,
    depth: 0.3,
  });
  const centre = facade(tan, "#37766c", {
    pane: 1.75,
    storey,
    band: 0.24,
    pier: 0.03,
    depth: 0.3,
  });
  const tall = facade("#8f9288", "#1b433f", {
    pane: 1.75,
    storey: 12,
    band: 0.02,
    pier: 0.05,
    depth: 0.2,
  });
  const recess = facade(tan, "#23404a", {
    pane: 1.9,
    storey,
    band: 0.1,
    pier: 0.1,
    depth: 0.6,
  });
  const [a, b] = [w - 1.4, d - 3.4];
  m.solid(rect(a, b), base, roof - 7, stone, paint("#a59a89"));
  const slabs = new Faces();
  const rails = new Faces();
  const plant = new Faces();
  const ribs = new Faces();
  for (const { turn: t, out, wide } of around(a, b))
    side(m, t, out, () => {
      const c = 0.06;
      if (t % Math.PI < 0.1) {
        const k = wide / 37.4;
        for (const s of [-1, 1]) {
          const at = (x0: number, x1: number): [number, number] =>
            s < 0 ? [-x1 * k, -x0 * k] : [x0 * k, x1 * k];
          panel(m, ...at(4.6, 7.4), base, roof - 5, c, teal);
          panel(m, ...at(8.1, 13.3), base, roof, c, pairs);
          panel(m, ...at(13.4, 15.2), base, roof - 7, c, recess);
          panel(m, ...at(15.2, 18), base, roof - 9, c, teal);
          const [x0, x1] = at(13.4, 15.6);
          for (const y of every(base, roof - 9, storey))
            if (Math.abs(y - mech) > 1) {
              slabs.slab(boxy(x0, x1, 1.5), y - 0.3, y + 0.55);
              rails.rails(boxy(x0, x1, 1.45), [y + 0.75, y + 0.95, y + 1.1]);
            }
          for (const [x, l, z] of [
            [4.15, 0.8, 1.6],
            [7.75, 0.6, 0.9],
            [18.2, 0.9, 0.7],
          ])
            m.box(
              [x * s * k, base, 0],
              [l, roof - base - (x > 18 ? 7 : 1), z],
              stone,
            );
          const [p, q] = at(8.6, 12.8);
          plant.quad(
            [p, mech + 0.3, 0.14],
            [q, mech + 0.3, 0.14],
            [q, mech + 3, 0.14],
            [p, mech + 3, 0.14],
          );
        }
        panel(m, -3.75 * k, 3.75 * k, base, roof - 3, 0.3, centre);
        for (const y of [base + storey * 5, mech + storey, roof - 3 - 12.2])
          panel(m, -3.4 * k, 3.4 * k, y, y + 12, 0.42, tall);
        plant.quad(
          [-3.7 * k, mech, 0.5],
          [3.7 * k, mech, 0.5],
          [3.7 * k, mech + 3.4, 0.5],
          [-3.7 * k, mech + 3.4, 0.5],
        );
        m.fine = true;
        for (const y of every(base, roof - 4, storey))
          ribs.slab(boxy(-3.75 * k, 3.75 * k, 0.65), y + 0.1, y + 0.6, true);
        m.fine = false;
      } else {
        // Two stacks of deep rounded balconies between window columns.
        panel(m, -wide / 2 + 0.8, wide / 2 - 0.8, base, roof - 7, c, pairs);
        for (const s of [-1, 1]) {
          const x = s * wide * 0.2;
          panel(m, x - 3, x + 3, base, roof - 7, 0.14, recess);
          const path = bow(x - 3.1, x + 3.1, 2, 5, 0, 0.55);
          for (const y of every(base, roof - 9, storey)) {
            slabs.slab(path, y - 0.3, y + 0.5);
            rails.rails(path.slice(1, -1), [y + 0.72, y + 0.95, y + 1.1]);
          }
        }
        m.box([0, base, 0], [1.1, roof - base - 5, 2.4], warm);
      }
      slabs.into(m, warm, shade);
      plant.into(m, paint("#a28f77"));
      m.fine = true;
      rails.into(m, metal("#c7bda6"));
      ribs.into(m, stone);
      m.fine = false;
    });
  // Upper storeys step back under a flared crown of slats and glass.
  m.solid(rect(a * 0.72, b * 0.98), roof - 7, roof + 2, stone, stone);
  for (const s of [0, Math.PI])
    side(m, s, b * 0.49, () => {
      m.sheet(
        8,
        2,
        (u, v): Vec => [(u - 0.5) * a * 0.5, roof + 2 + v * 7, 0.2 + v * 1.8],
        facade("#b8c0bc", "#33716a", {
          pane: 1.3,
          storey: 1.2,
          band: 0.1,
          pier: 0.1,
          depth: 0.06,
        }),
        [a * 0.5, 7],
      );
      const slats = new Faces();
      for (const e of [-1, 1])
        for (let i = 0; i < 7; i++) {
          const y = roof + 2 + i;
          const z = 0.2 + (i / 7) * 1.8;
          const [x0, x1] =
            e < 0 ? [-a * 0.44, -a * 0.25] : [a * 0.25, a * 0.44];
          slats.slab(
            [
              [x0, z - 1],
              [x0, z],
              [x1, z],
              [x1, z - 1],
            ],
            y,
            y + 0.5,
            true,
          );
        }
      slats.into(m, warm);
    });
  m.sheet(
    2,
    1,
    (u, v): Vec => [
      (u - 0.5) * a * 0.92,
      roof + 9 + Math.abs(u - 0.5) * 3,
      (v - 0.5) * (b + 3),
    ],
    warm,
  );
  m.solid(rect(a * 0.6, b * 0.7), roof + 2, roof + 8, stone, stone);
  m.bar(
    [
      [0, roof + 3, b / 2],
      [0, 184, b / 2],
    ],
    0.5,
    paint("#e6e6e2"),
    6,
    0.25,
  );
  // Low podium in the same stone.
  m.solid(
    rect(w, d),
    DEEP,
    base - 0.6,
    facade(tan, "#3c4a49", {
      pane: 4.2,
      storey: 5.4,
      band: 0.05,
      pier: 0.4,
      depth: 0.4,
    }),
    warm,
  );
  m.solid(grow(rect(w, d), 0.3), base - 0.9, base + 0.3, warm, warm);
  return finish(m, turn);
}

/** An upright window with a pointed or round head, at x and y0. */
const arched = (
  x: number,
  y0: number,
  l: number,
  h: number,
  round: boolean,
) => {
  const s = new THREE.Shape();
  const r = l / 2;
  s.moveTo(x - r, y0);
  s.lineTo(x + r, y0);
  if (round) {
    const spring = y0 + h - r * 1.25;
    for (let i = 0; i <= 6; i++) {
      const t = (i / 6) * Math.PI;
      s.lineTo(x + Math.cos(t) * r, spring + Math.sin(t) * r * 1.25);
    }
  } else {
    s.lineTo(x + r, y0 + h);
    s.lineTo(x - r, y0 + h);
  }
  return new THREE.ShapeGeometry(s, 1);
};

/** The Dome Tower, 176 m: pale stone, tall arched windows, a dome on a drum. */
export function domeTower(ring: Point[]) {
  const { turn, w, d } = facing(ring, NORTH_EAST);
  const m = new Model(1000);
  const cream = paint("#e0dccf", 0.15);
  const trim = paint("#ebe8dd", 0.2);
  const pane = facade("#dfdccf", "#2b4a5a", {
    pane: 0.85,
    storey: 1.75,
    band: 0.08,
    pier: 0.1,
    depth: 0.12,
  });
  const top = 128;
  const [a, b] = [w - 3, d - 3];
  m.solid(rect(a, b), DEEP, top, cream, paint("#c4c0b2"));
  m.solid(rect(w, d), DEEP, 7, cream, paint("#c4c0b2"));
  // Rows of windows: height above ground, height, round head.
  const rows: [number, number, boolean][] = [
    [8.5, 2.2, false],
    [12, 2.6, false],
    [15.8, 3.4, true],
    [22, 9.5, false],
    [34.5, 10.5, true],
    [48, 6.5, true],
    [58, 11, false],
    [71, 6, true],
    [79, 6, true],
    [87, 6, true],
    [95, 8, true],
    [106, 10, true],
    [119, 3.4, true],
  ];
  const surrounds = new Faces();
  for (const { turn: t, out, wide } of around(a, b))
    side(m, t, out, () => {
      const xs = [-0.36, -0.13, 0, 0.13, 0.36].map((k) => k * wide);
      for (const [y, h, round] of rows)
        xs.forEach((x, i) => {
          const middle = i === 2;
          const l = i % 4 ? 2.5 : 2;
          const head = middle ? true : round;
          m.add(
            arched(x, y, l, middle && h > 8 ? h * 0.72 : h, head).translate(
              0,
              0,
              0.07,
            ),
            pane,
          );
        });
      for (const y of [20.5, 56, 70, 104, 117.5])
        surrounds.slab(boxy(-wide / 2, wide / 2, 0.35), y, y + 0.55, true);
      surrounds.slab(boxy(-wide / 2, wide / 2, 0.9), top - 1.4, top, true);
      for (const x of [-0.245, 0.245])
        m.box([x * wide, 7, 0], [0.9, top - 8, 0.9], trim);
      surrounds.into(m, trim);
      m.fine = true;
      const sills = new Faces();
      for (const [y, h] of rows)
        for (const [i, x] of xs.entries()) {
          const l = (i % 4 ? 2.5 : 2) / 2 + 0.25;
          sills.slab(boxy(x - l, x + l, 0.3), y - 0.3, y - 0.05, true);
          sills.posts([x - l + 0.12, x + l - 0.12], y, y + h * 0.7, 0.16, 0.2);
        }
      sills.into(m, trim);
      m.fine = false;
      // Ground floor arcade.
    });
  for (const { turn: t, out, wide } of around(w, d))
    side(m, t, out, () => {
      const n = Math.round(wide / 5);
      for (let i = 0; i < n; i++)
        m.add(
          arched(
            -wide / 2 + (wide / n) * (i + 0.5),
            0,
            2.8,
            5.2,
            true,
          ).translate(0, 0, 0.07),
          pane,
        );
    });
  // Shoulders with small turrets, a drum of tall windows and the dome.
  const r = Math.min(a, b) * 0.4;
  m.solid(rect(a * 0.86, b * 0.86), top, 137, cream, trim);
  for (const { turn: t, out, wide } of around(a * 0.86, b * 0.86))
    side(m, t, out, () => {
      for (const k of [-0.3, -0.1, 0.1, 0.3])
        m.add(
          arched(k * wide, top + 1.5, 2, 5.4, true).translate(0, 0, 0.07),
          pane,
        );
      new Faces()
        .slab(boxy(-wide / 2, wide / 2, 0.7), 136, 137.2, true)
        .into(m, trim);
    });
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      turned(
        m,
        [x * a * 0.4, top, z * b * 0.4],
        [
          [2.2, 0],
          [2.2, 9],
          [2.6, 9.3],
          [2.3, 10],
          [1.4, 12.4],
          [0, 13.6],
        ],
        trim,
        10,
      );
  m.solid(oval(r, r, 24), 137, 154, cream, trim);
  const drum = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2);
  for (const t of drum)
    side(m, t + Math.PI / 24, r * 0.995, () => {
      m.add(arched(0, 139, 2.4, 12.5, true).translate(0, 0, 0.08), pane);
    });
  turned(
    m,
    [0, 153.4, 0],
    [
      [r, 0],
      [r + 1.1, 0.5],
      [r + 1.1, 1.6],
      [r * 0.96, 1.9],
    ],
    trim,
    24,
  );
  turned(m, [0, 155, 0], dome(r * 0.95, 14.5, 9), metal("#cfd3cf", 0.3), 24);
  turned(
    m,
    [0, 169, 0],
    [
      [1.6, 0],
      [1.6, 2],
      [1.9, 2.2],
      [0.3, 3.6],
    ],
    trim,
    10,
  );
  m.bar(
    [
      [0, 172, 0],
      [0, 176, 0],
    ],
    0.2,
    metal("#cbb072"),
    6,
    0.05,
  );
  return finish(m, turn);
}

/** Jumeirah Business Centre 4, 164 m by photograph: a black glass slab over parking decks. */
export function jumeirahCentre(ring: Point[]) {
  const { turn, w, d } = facing(ring, NORTH_EAST);
  const m = new Model(1000);
  const black = paint("#20242a", 0.05);
  // Polished black: the slab is a dark mirror, the piers a pale one.
  const skin = paint("#0f1114");
  const dark = [chrome("#454c56"), chrome("#3f464f"), chrome("#4b525c")];
  const mirror = chrome("#9ea2a6");
  const glass = new Glazing();
  const night = facade("#1c1f24", "#1e1c18", {
    pane: 1.6,
    storey: 3.6,
    band: 0.2,
    pier: 0.1,
    depth: 0.5,
  });
  const low = 25;
  const body = 151;
  const [a, b] = [w - 2, d - 2];
  const front = b / 2;
  m.solid(
    rect(a, b - 5).map(([x, z]): Point => [x, z - 2.5]),
    5.4,
    body,
    night,
    black,
  );
  // The broad slab overhangs the parking decks and ends in an open crown.
  const [x0, x1] = [-a / 2 - 0.6, a / 2 - 6.4];
  const slab: Point[] = [
    [x0, front - 7],
    [x1, front - 7],
    [x1, front + 0.8],
    [x0, front + 0.8],
  ];
  m.solid(slab, low, 157, skin, black);
  m.plate({ y: low + 0.02, p: slab }, paint("#8f866f", 0.2));
  const mid = (x0 + x1) / 2;
  const hang = (z: number, at: number, cols: number, x: Point, y1 = 156.9) =>
    m.at(0, 0, z, at, () => {
      glass.field(
        steps(x[0], x[1], cols),
        every(low, y1, 3.6),
        0.06,
        (i, k) => dark[Math.floor(chance(i, k, z) * 3)],
        { gap: 0.03, lean: 0.01 },
      );
      glass.into(m);
    });
  hang(front + 0.8, 0, 9, [x0, x1]);
  hang(front - 7, Math.PI, 9, [-x1, -x0]);
  // The parapet leans out over the street, its underside ribbed.
  const lean = (out: number): Point[] => [
    [x0, front - 7],
    [x1, front - 7],
    [x1 + out * 0.3, front + 0.8 + out],
    [x0 - out * 0.3, front + 0.8 + out],
  ];
  m.tower(
    [
      { y: 157, p: lean(0) },
      { y: 164, p: lean(3.4) },
    ],
    skin,
    black,
  );
  m.fine = true;
  for (const x of every(x0 + 2, x1 - 1, 3.2))
    m.box([x, 159.8, front + 2.4], [0.5, 3.4, 0.5], black, 0, 0.5);
  m.fine = false;
  m.solid(
    [
      [x1 + 1.2, front - 10],
      [a / 2 + 0.4, front - 10],
      [a / 2 + 0.4, front - 2.4],
      [x1 + 1.2, front - 2.4],
    ],
    5.4,
    155,
    skin,
    black,
  );
  // Mirrored piers and dark balcony slots take turns on the other sides.
  const slabs = new Faces();
  const rails = new Faces();
  for (const k of [1, 2, 3]) {
    const wide = k % 2 ? b - 9 : a;
    const out = k % 2 ? a / 2 : b / 2;
    side(
      m,
      (k * Math.PI) / 2,
      out,
      () => {
        const n = 4;
        const bay = wide / n;
        for (let i = 0; i < n; i++) {
          const x = -wide / 2 + bay * i;
          m.box(
            [x + bay * 0.24, 5.4, 0],
            [bay * 0.48, body - 1.6 - i * (k === 3 ? 3.4 : 0), 1.7],
            mirror,
          );
          for (const y of every(low, body - 4, 3.6)) {
            slabs.slab(
              boxy(x + bay * 0.5, x + bay * 0.98, 0.75),
              y - 0.2,
              y + 0.2,
            );
            rails.rails(boxy(x + bay * 0.5, x + bay * 0.98, 0.7), [
              y + 0.5,
              y + 0.8,
              y + 1.05,
            ]);
          }
        }
        slabs.into(m, paint("#3a3d40"));
        m.fine = true;
        rails.into(m, metal("#5f666b"));
        m.fine = false;
      },
      k === 1 ? 4.5 : k === 3 ? -4.5 : 0,
    );
  }
  m.at(a / 2 + 0.4, 0, front - 6.2, Math.PI / 2, () => {
    glass.field(
      steps(-3.8, 3.8, 3),
      every(8, 154, 3.6),
      0.06,
      (i, k) => dark[(i + k) % 3],
    );
    glass.into(m);
  });
  // Parking floors: glass aprons between columns.
  const gap = (x1 - x0) / 3;
  for (let i = 0; i <= 3; i++)
    m.box(
      [x0 + 1.6 + (i * (x1 - x0 - 3.2)) / 3, 5.4, front - 1.6],
      [2, low - 5.4, 2.4],
      black,
    );
  for (const y of every(5.4, low - 2, 4)) {
    m.box([mid, y, front - 2], [gap * 3 - 3, 2.7, 0.4], mirror);
    m.box(
      [mid, y - 0.3, front - 2.2],
      [gap * 3 - 3, 0.3, 1.2],
      paint("#77705d"),
    );
  }
  // Shops at the foot.
  m.solid(rect(w, d), DEEP, 5.4, black, paint("#2b2e33"));
  for (const { turn: t, out, wide } of around(w, d))
    side(m, t, out, () => {
      const n = 4;
      const bay = wide / n;
      for (let i = 0; i < n; i++) {
        const x = -wide / 2 + bay * i;
        panel(m, x + 1.1, x + bay - 1.1, 0, 2.7, 0.07, lamp("#a9a48f", 0.3));
      }
      const ribs = new Faces();
      for (const y of [3.4, 4.1, 4.8])
        ribs.band(boxy(-wide / 2, wide / 2, 0.08), y, y + 0.08);
      m.fine = true;
      for (let i = 0; i < n; i++)
        ribs.posts(
          every(
            -wide / 2 + bay * i + 2.4,
            -wide / 2 + bay * (i + 1) - 1.4,
            1.4,
          ),
          0,
          2.7,
          0.14,
          0.08,
        );
      ribs.into(m, paint("#3a4048"));
      m.fine = false;
    });
  return finish(m, turn);
}
