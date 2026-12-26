// The glazed corner of a bakery at the crossing over Al Marsa Street: dark glass
// in two rows on polished granite, with fine white drawings and words on it.
// After photographs from the street, December 2026.
import { metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import { before } from "./marsa-kit";
import { ROOMS, roomPane } from "./shop-room";
import { near as close, pool, type Street } from "./street-kit";
import { letters } from "./street-signs";

/** Foot of polished granite, first level bar over the glass. */
const [SILL, BAR] = [0.75, 2.95];
const INK = { color: "#eef1ee", off: 0.012 } as const;

/** An ear of wheat on a bent stalk, drawn in thin strokes. */
function wheat(m: Street, x: number, y: number, high: number, lean: number) {
  const white = paint("#e9ece8", 0.25);
  const z = 0.115;
  const at = (t: number): Vec => [x + lean * t * t, y + high * t, z];
  const line = Array.from({ length: 7 }, (_, i) => at(i / 6));
  m.bar(line, 0.008, white, 3);
  for (let i = 0; i < 6; i++)
    for (const s of [-1, 1]) {
      const [a, b] = [at(0.66 + i * 0.055), at(0.72 + i * 0.055)];
      m.bar([a, [b[0] + s * 0.05, b[1] + 0.03, z]], 0.014, white, 3, 0.004);
    }
  for (const [t, s] of [
    [0.2, 1],
    [0.34, -1],
  ]) {
    const [a, b] = [at(t), at(t + 0.22)];
    m.bar([a, [b[0] + s * 0.14, b[1], z]], 0.009, white, 3, 0.003);
  }
}

/** Round mark: words on an arc over a sprig of wheat, the name below. */
function mark(m: Street, x: number) {
  const words = "CAFÉ & ARTISANAL BAKERY";
  const y = 2;
  close(m, () => {
    [...words].forEach((c, i) => {
      if (c === " ") return;
      const a = Math.PI * (0.96 - (0.92 * i) / (words.length - 1));
      letters(
        m,
        c,
        [x + Math.cos(a) * 0.42, y - 0.08 + Math.sin(a) * 0.36, 0.11],
        0,
        {
          ...INK,
          high: 0.055,
          weight: 600,
        },
      );
    });
    for (const s of [-0.5, 0, 0.5])
      wheat(m, x + s * 0.05, y - 0.08, 0.3, s * 0.3);
    letters(m, "EST.", [x - 0.2, y, 0.11], 0, { ...INK, high: 0.032 });
    letters(m, "21", [x + 0.2, y, 0.11], 0, { ...INK, high: 0.032 });
  });
  letters(m, "RISEN", [x, 1.83, 0.11], 0, {
    ...INK,
    high: 0.095,
    wide: 0.95,
    font: "light",
    space: 0.5,
  });
  letters(m, "VOTED BEST COFFEE IN THE UAE", [x, 1.62, 0.11], 0, {
    ...INK,
    high: 0.08,
    wide: 1.38,
    font: "narrow",
    weight: 600,
  });
}

/** Foot of the glass: slabs of dark granite and a pale sill that slopes outwards. */
function plinth(m: Street, l: number) {
  m.box([l / 2, -0.05, 0.07], [l, SILL, 0.26], paint("#161719"));
  m.box(
    [l / 2, SILL - 0.05, 0.1],
    [l, 0.05, 0.3],
    paint("#6f7477", 0.04),
    0,
    0.12,
  );
}

/** A flood lamp on the ground: a flat black box with a tilted glass. */
function flood(m: Street, x: number) {
  m.box([x, 0, 0.36], [0.42, 0.05, 0.2], paint("#1a1b1d"));
  m.box([x, 0.05, 0.34], [0.36, 0.1, 0.14], paint("#2b2d30"), 0, -0.5);
}

/** The glass from a to b, seen from the street; the words count from its end. */
export function bakery(m: Street, a: Point, b: Point) {
  before(m, a, b, (l) => {
    const steel = metal("#8d9294", 0.05);
    roomPane(
      m,
      [
        [0, SILL + 0.1],
        [l, SILL + 0.1],
        [l, BAR],
        [0, BAR],
      ],
      {
        // Dark behind the glass by day, as every picture shows it.
        room: {
          ...ROOMS.cafe,
          wall: "#2c2420",
          floor: "#39302a",
          ceiling: "#1b1816",
          wood: "#4d3626",
          tone: 0.2,
          bright: 0.5,
        },
        wide: l,
        high: BAR + 0.4,
        z: 0.07,
        seed: 5,
        late: 1,
        glass: 0.3,
      },
    );
    plinth(m, l);
    const n = Math.round(l / 0.95);
    for (let i = 0; i <= n; i++)
      m.box([(i * l) / n, SILL, 0.07], [0.02, BAR - SILL, 0.03], steel);
    letters(m, "ARTISANAL", [l - 6.28, 1.97, 0.11], 0, {
      ...INK,
      high: 0.13,
      wide: 0.78,
      font: "light",
    });
    mark(m, l - 4.2);
    letters(m, "PATISSERIE", [l - 1.88, 1.9, 0.11], 0, {
      ...INK,
      high: 0.095,
      wide: 1.12,
      font: "light",
    });
    close(m, () => {
      for (const [x, k, s] of [
        [l - 5.35, 0.74, 0.07],
        [l - 5.39, 0.62, -0.09],
        [l - 3.1, 0.72, 0.05],
        [l - 3.14, 0.58, -0.07],
      ])
        wheat(m, x, SILL + 0.1, k, s);
      flood(m, l - 0.4);
      flood(m, 0.7);
      // A lamp like a bell at the end of the bar.
      m.box([l - 0.06, BAR - 0.02, 0.2], [0.05, 0.05, 0.28], paint("#1b1c1e"));
      m.box([l - 0.06, BAR - 0.2, 0.3], [0.17, 0.2, 0.17], paint("#2a2b2d"));
      m.box(
        [l - 0.06, BAR - 0.24, 0.3],
        [0.13, 0.06, 0.13],
        paint("#b7ab93", 0.2),
      );
    });
    leafBoard(m, l - 0.5);
    pool(m, [l / 2, 0.03, 1.4], 7, "#ffe0b0");
  });
}

/** A pale green board like a long leaf, faint handwriting on it, before the glass. */
function leafBoard(m: Street, x: number) {
  const ring = (z: number) =>
    Array.from({ length: 18 }, (_, i): Vec => {
      const t = (i / 18) * Math.PI * 2;
      const y = Math.sin(t);
      return [x + Math.cos(t) * 0.15 * (1 - 0.25 * y), 1.31 + y * 0.46, z];
    });
  const rim = ring(0.13);
  m.sheet(
    18,
    1,
    (u, v) => {
      const p = rim[Math.round(u * 18) % 18];
      return [x + (p[0] - x) * v, 1.31 + (p[1] - 1.31) * v, 0.13];
    },
    paint("#b8d2ae", 0.15),
  );
  letters(m, "Patisserie", [x, 1.34, 0.14], 0, {
    color: "#a3b7a5",
    high: 0.07,
    wide: 0.5,
    off: 0.004,
    font: "script",
    stack: false,
  });
}

/** The side towards the side road: print of leaves on the glass near the corner. */
export function bakerySide(m: Street, a: Point, b: Point) {
  before(m, a, b, (l) => {
    plinth(m, l);
    const from = l - 11;
    m.box(
      [from / 2, SILL, 0.04],
      [from, BAR - SILL, 0.05],
      metal("#2b3236", 0.04),
    );
    // Printed panes, green below and yellower above, each a little different.
    const n = 12;
    const w = 11 / n;
    for (let i = 0; i < n; i++) {
      const x = from + w * (i + 0.5);
      for (const [y, h, hue] of [
        [SILL + 0.1, 0.85, i % 3 ? "#7fa867" : "#6f9c5c"],
        [SILL + 0.95, 0.6, i % 2 ? "#a7bd74" : "#9db86c"],
        [SILL + 1.55, BAR - SILL - 1.55, i % 2 ? "#cdd48f" : "#c2cf88"],
      ] as const)
        m.box([x, y, 0.06], [w - 0.02, h, 0.02], paint(hue, 0.16));
      // Stalks and round fruit on the print.
      close(m, () => {
        for (let k = 0; k < 3; k++) {
          const at = x - 0.3 + k * 0.28;
          const high = 0.5 + ((i * 7 + k * 5) % 6) * 0.13;
          m.bar(
            [
              [at, SILL + 0.12, 0.076],
              [at + 0.05, SILL + 0.12 + high, 0.076],
            ],
            0.012,
            paint(k % 2 ? "#4f7f4b" : "#d3c04a", 0.12),
            4,
            0.02,
          );
        }
      });
    }
    const steel = metal("#8d9294", 0.05);
    const c = Math.round(l / 0.95);
    for (let i = 0; i <= c; i++)
      m.box([(i * l) / c, SILL, 0.08], [0.02, BAR - SILL, 0.03], steel);
    m.box([l / 2, BAR, 0.1], [l, 0.12, 0.12], paint("#4d5054"));
    // Camera and its white box at the corner.
    close(m, () => {
      m.box(
        [l - 0.2, BAR - 0.14, 0.24],
        [0.16, 0.16, 0.12],
        paint("#e6e6e2", 0.1),
      );
      m.box([l - 0.2, BAR + 0.02, 0.34], [0.1, 0.1, 0.3], paint("#1d1e20"));
    });
  });
}
