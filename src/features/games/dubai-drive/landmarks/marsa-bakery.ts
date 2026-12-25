// The glazed corner of a bakery at the crossing over Al Marsa Street: dark glass
// in two rows on polished granite, with fine white drawings and words on it.
// After photographs from the street, December 2026.
import { metal, paint, paved, type Vec } from "./coat";
import type { Point } from "./kit";
import { before } from "./marsa-kit";
import { ROOMS, roomPane } from "./shop-room";
import { near as close, pool, type Street } from "./street-kit";
import { letters, picture } from "./street-signs";

const [SILL, BAR, TOP] = [0.78, 4.6, 7.2];
const INK = { color: "#eef1ee", off: 0.03 } as const;

/** An ear of wheat on a bent stalk, drawn in thin strokes. */
function wheat(m: Street, x: number, y: number, high: number, lean: number) {
  const white = paint("#e9ece8", 0.25);
  const z = 0.125;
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
function mark(m: Street, x: number, y: number) {
  const words = "CAFÉ & ARTISANAL BAKERY";
  close(m, () => {
    [...words].forEach((c, i) => {
      if (c === " ") return;
      const a = Math.PI * (0.94 - (0.88 * i) / (words.length - 1));
      letters(m, c, [x + Math.cos(a) * 0.62, y + Math.sin(a) * 0.62, 0.12], 0, {
        ...INK,
        high: 0.085,
        weight: 600,
      });
    });
    for (const s of [-0.5, 0, 0.5])
      wheat(m, x + s * 0.08, y - 0.2, 0.62, s * 0.5);
    letters(m, "EST.", [x - 0.42, y - 0.02, 0.12], 0, { ...INK, high: 0.06 });
    letters(m, "21", [x + 0.42, y - 0.02, 0.12], 0, { ...INK, high: 0.06 });
  });
  letters(m, "RISEN", [x, y - 0.62, 0.12], 0, {
    ...INK,
    high: 0.34,
    wide: 1.9,
    font: "light",
    space: 0.5,
  });
  letters(m, "VOTED BEST COFFEE IN THE UAE", [x, y - 1.14, 0.12], 0, {
    ...INK,
    high: 0.15,
    wide: 2.3,
    font: "narrow",
    weight: 600,
  });
}

/** The glass from a to b, seen from the street; the words count from the left. */
export function bakery(m: Street, a: Point, b: Point) {
  before(m, a, b, (l) => {
    const steel = metal("#8d9294", 0.05);
    const room = { ...ROOMS.cafe, tone: 0.3 };
    // One dark room behind both rows of panes.
    for (const [y0, y1] of [
      [SILL, BAR],
      [BAR + 0.12, TOP],
    ])
      roomPane(
        m,
        [
          [0, y0],
          [l, y0],
          [l, y1],
          [0, y1],
        ],
        { room, wide: l, high: TOP, z: 0.06, seed: 5, late: 1 },
      );
    m.box([l / 2, 0, 0.02], [l, SILL - 0.05, 0.3], paved("#2b2c2f", 1.25, 0.8));
    m.box([l / 2, SILL - 0.06, 0.06], [l, 0.06, 0.4], paint("#77797b", 0.04));
    m.box([l / 2, BAR, 0.06], [l, 0.12, 0.1], paint("#1b1c1e"));
    m.box([l / 2, TOP, 0.02], [l, 0.3, 0.3], paint("#2a2b2e"));
    const n = Math.round(l / 1.25);
    for (let i = 0; i <= n; i++)
      m.box([(i * l) / n, SILL, 0.05], [0.035, TOP - SILL, 0.06], steel);
    letters(m, "ARTISANAL", [2.5, 2.95, 0.12], 0, {
      ...INK,
      high: 0.42,
      wide: 3.1,
      font: "light",
    });
    mark(m, l * 0.56, 3.1);
    letters(m, "PATISSERIE", [l * 0.82, 2.5, 0.12], 0, {
      ...INK,
      high: 0.24,
      wide: 1.9,
      font: "light",
    });
    close(m, () => {
      for (const [x, s, k] of [
        [l * 0.38, 0.12, 1.5],
        [l * 0.39, -0.14, 1.28],
        [l * 0.385, 0.3, 0.9],
        [l * 0.7, 0.1, 1.3],
        [l * 0.71, -0.16, 1.05],
      ])
        wheat(m, x, SILL + 0.02, k, s);
      // Flood lamps: on arms under the bar, and black boxes on the ground.
      for (const x of [0.7, l - 0.7]) {
        m.box([x, BAR - 0.06, 0.3], [0.05, 0.05, 0.5], paint("#1b1c1e"));
        m.box([x, BAR - 0.3, 0.55], [0.26, 0.24, 0.2], paint("#1d1e20"));
      }
      for (const x of [l * 0.45, l * 0.98])
        m.box([x, 0, 0.42], [0.42, 0.13, 0.2], paint("#1a1b1d"));
    });
    // White pillar at the end of the glass.
    m.box([l + 0.35, 0, 0.1], [0.62, TOP + 0.3, 0.62], paint("#dfe0dd", 0.12));
    pool(m, [l / 2, 0.03, 1.6], 8, "#ffe0b0");
  });
}

/** The side towards the side road: print of leaves on the glass near the corner. */
export function bakerySide(m: Street, a: Point, b: Point) {
  before(m, a, b, (l) => {
    m.box([l / 2, 0, 0.02], [l, SILL - 0.05, 0.3], paved("#2b2c2f", 1.25, 0.8));
    m.box([l / 2, SILL - 0.06, 0.06], [l, 0.06, 0.4], paint("#77797b", 0.04));
    m.box([l / 2, SILL, 0.02], [l, TOP - SILL, 0.05], metal("#2b3236", 0.04));
    const from = l - 11;
    m.box(
      [from + 5.5, SILL, 0.05],
      [11, BAR - SILL, 0.02],
      paint("#8fae6a", 0.2),
    );
    for (let i = 0; i < 4; i++)
      picture(m, [from + 1.4 + i * 2.75, (SILL + BAR) / 2, 0.075], 0, {
        w: 2.7,
        h: BAR - SILL - 0.1,
        seed: 1 + i * 6,
        colors: ["#7fa35a", "#d9cf7a"],
      });
    const steel = metal("#8d9294", 0.05);
    const n = Math.round(l / 1.38);
    for (let i = 0; i <= n; i++)
      m.box([(i * l) / n, SILL, 0.09], [0.035, TOP - SILL, 0.04], steel);
    m.box([l / 2, BAR, 0.08], [l, 0.12, 0.08], paint("#1b1c1e"));
  });
}
