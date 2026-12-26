// The restaurant Emerald at the foot of Jannah Place: a white pavilion with glass on
// three sides, before it a terrace of polished granite with white troughs of fountain
// grass, straw parasols and the red heart of Dubai Marina. Read off photographs from
// the street, December 2026. x runs along the terrace from its south-western end,
// z out to Al Seba Street, y from the pavement.
import {
  type Finish,
  goods,
  lamp,
  louvres,
  metal,
  paint,
  panels,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import {
  chest,
  count,
  Faces,
  glazed,
  hedgeBlock,
  near,
  on,
  rod,
  type Street,
  seat,
} from "./nasaq-kit";
import { strawParasol } from "./nasaq-things";
import { plant } from "./street-green";
import { shade, table } from "./street-kit";
import { letters, roundSign } from "./street-signs";

/** Length of the terrace, its floor, its front edge. */
export const LONG = 37;
const FLOOR = 0.5;
const EDGE = 5.15;
/** The pavilion: its ends, its depth, head of the glass and top of the wall. */
const [X0, X1, Z1] = [25.2, 34, 5.6];
const [HEAD, TOP] = [2.62, 3.52];

const GRANITE = panels("#80634a", 1.2, 0.6, 0, 0.06);
const DARK = panels("#3b322d", 1.4, 0.3, 0, 0.04);
const WHITE = paint("#e9e5dc", 0.16);
const CREAM = paint("#efe8da", 0.18);
const STEEL = metal("#b4b8b8", 0.08);
const PIER = paint("#857b70", 0.08);
const GOLD = "#c79a2e";

/** Long trough with a row of tall grass that bends over its edge. */
function trough(
  m: Street,
  [a, b]: Point,
  z: number,
  pale = false,
  wide = 0.46,
) {
  chest(m, [a, b], [FLOOR, FLOOR + 0.4], [z, z + wide], WHITE);
  const n = Math.max(Math.round((b - a) / 0.62), 1);
  for (const i of count(0, n - 1))
    plant(
      m,
      [a + ((i + 0.5) * (b - a)) / n, FLOOR + 0.34, z + wide / 2],
      "grass",
      {
        wide: 1.4,
        high: 0.92 + ((i * 7) % 3) * 0.13,
        green: pale
          ? "lime"
          : (["box", "ficus", "olive", "box"] as const)[i % 4],
        seed: i + a * 3,
      },
    );
}

/** Floor of the terrace, two dark steps along the pavement, a pier at its end. */
function terrace(m: Street) {
  chest(m, [1, LONG], [-0.4, FLOOR], [0, EDGE], GRANITE);
  chest(m, [1, LONG], [-0.4, 0.26], [EDGE, EDGE + 0.36], DARK);
  chest(m, [0.8, 1.6], [-0.4, 1.72], [EDGE - 0.35, EDGE + 0.42], PIER);
  shade(m, [LONG / 2, 0, EDGE + 0.4], LONG, 0.3, 0, { dark: 0.35, rim: 0.3 });
  for (const i of count(0, 4))
    trough(m, [1.9 + i * 3.05, 4.88 + i * 3.05], 4.5);
  trough(m, [22.9, 24.1], 1.4, true);
  trough(m, [23.4, 24.6], 3.3, true);
  // Broad leaves among the grass at the south-western end.
  for (const [x, h] of [
    [2.3, 1.15],
    [3.5, 0.95],
    [6.2, 1.05],
  ])
    plant(m, [x, FLOOR + 0.34, 4.72], "paradise", {
      wide: 1.05,
      high: h,
      green: "box",
      seed: x * 3,
    });
  // Plant room at its end: grey-brown walls, louvres towards the tables.
  chest(m, [1.2, 5], [-0.4, 3.1], [-3.4, 1.4], PIER);
  m.at(5.01, 0, -1, Math.PI / 2, () => {
    const f = new Faces();
    f.quad([-1.9, 0.7, 0], [1.9, 0.7, 0], [1.9, 2.9, 0], [-1.9, 2.9, 0]);
    f.into(m, louvres("#a39a8b", 3.8, 0.12));
  });
  for (const [x, z, k] of [
    [7.6, 2.4, 1],
    [11.4, 1.6, 2],
    [15.4, 2.7, 3],
    [19.2, 2, 4],
  ]) {
    strawParasol(m, [x, FLOOR, z], k);
    near(m, () => {
      table(m, [x + 0.3, FLOOR, z + 0.5], k, { shape: "square", size: 0.8 });
      for (const a of count(0, 3))
        m.at(x + 0.3, FLOOR, z + 0.5, k + a * 1.571, () =>
          seat(m, [0, 0, 0.75], Math.PI, "#26282a"),
        );
    });
  }
}

/** Golden sign of the house: a rounded square on its corner, an e inside. */
function emblem(m: Street, [x, y, z]: Vec, size: number) {
  const r = size / 2;
  const path = count(0, 16).flatMap((i) => {
    const a = (i * Math.PI) / 8;
    // Between a circle and a square that stands on its corner.
    const k =
      r / (0.55 + 0.45 * (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))));
    return [x + Math.cos(a) * k * 1.12, y + Math.sin(a) * k * 1.12, z + 0.07];
  });
  rod(m, path, size * 0.08, paint(GOLD, 0.3), 5);
  letters(m, "e", [x - 0.01 * size, y, z + 0.02], 0, {
    high: size * 0.62,
    font: "bold",
    color: GOLD,
    side: "#3a2c10",
    deep: 0.09,
    light: "back",
    glow: "#ffd98a",
  });
}

const name: Parameters<typeof letters>[4] = {
  font: "bold",
  color: "#fbfaf6",
  side: "#1b1b1b",
  deep: 0.12,
  light: "front",
  strong: 0.6,
};

/** White pavilion with the name on the side of the terrace and on the street side. */
function pavilion(m: Street) {
  const room: Finish = goods("#2a2622", "#a8743f", 1, 0.8, 0.3, 0.5);
  chest(m, [X0, X1], [TOP - 0.12, TOP - 0.02], [0, Z1], CREAM);
  m.box([X1 - 1.6, FLOOR, Z1 / 2], [0.1, 2.6, Z1 - 0.4], room);
  chest(m, [X0 + 0.2, X1 - 0.2], [FLOOR, HEAD], [0.05, 0.15], room);
  const glass = { frame: "#b9bdbd", glass: "#28302f", bar: 0.07, depth: 0.05 };
  // Side to the terrace: two broad panes, between them both doors stand open.
  on(m, [X0, 0], [X0, Z1], 0, (w) => {
    chest(m, [-0.02, w + 0.02], [HEAD, TOP], [-0.3, 0.02], CREAM);
    chest(m, [-0.02, 0.45], [-0.3, HEAD], [-0.25, 0.02], CREAM);
    chest(m, [w - 0.38, w + 0.02], [-0.3, HEAD], [-0.25, 0.02], CREAM);
    glazed(m, [0.45, 2.02, FLOOR, HEAD], -0.08, [1, 1], glass);
    glazed(m, [3.5, w - 0.38, FLOOR, HEAD], -0.08, [1, 1], glass);
    for (const [x, turn] of [
      [2.05, -1.25],
      [3.45, Math.PI + 1.25],
    ])
      m.at(x, FLOOR, 0, turn, () => {
        glazed(m, [0.02, 0.76, 0.02, 2.06], 0, [1, 1], {
          ...glass,
          glass: "#51605e",
        });
        near(m, () => {
          for (const z of [0.05, -0.05])
            m.box([0.66, 0.5, z], [0.035, 1.2, 0.035], STEEL);
        });
      });
    // A light wooden desk behind the doors.
    m.box([3.2, FLOOR, -1.3], [0.7, 1.1, 0.45], paint("#b9783c", 0.12));
    emblem(m, [1.78, 3.16, 0.02], 0.82);
    letters(m, "Emerald", [3.72, 3.3, 0.02], 0, {
      ...name,
      high: 0.52,
      wide: 2.7,
    });
    for (const [words, x, wide] of [
      ["ZENITH EMERALD RESTAURANT & CAFE L.L.C", 1.15, 1.35],
      ["مطعم ومقهى زينث ايميرالد ذ.م.م", 4.45, 1.05],
    ] as [string, number, number][])
      letters(m, words, [x, HEAD + 0.09, 0.02], 0, {
        high: 0.055,
        wide,
        color: "#6f6656",
      });
    letters(m, "Since 1977", [4.62, 2.9, 0.02], 0, {
      high: 0.13,
      wide: 0.95,
      font: "bold",
      color: "#a07d2c",
    });
    const neon = {
      font: "bold",
      color: "#9fe6fb",
      light: "front",
      strong: 1,
    } as const;
    letters(m, "WE ARE", [4.32, 2.02, -0.02], 0, {
      ...neon,
      high: 0.22,
      wide: 0.95,
    });
    letters(m, "NOW", [4.3, 1.7, -0.02], 0, { ...neon, high: 0.3, wide: 0.9 });
    near(m, () => {
      const tube = lamp("#9fe6fb", 0.9);
      for (const [x, s] of [
        [3.75, 1],
        [4.9, -1],
      ])
        rod(
          m,
          [
            ...[x + s * 0.12, 2.18, 0],
            ...[x, 2.18, 0],
            ...[x, 1.5, 0],
            ...[x + s * 0.12, 1.5, 0],
          ],
          0.012,
          tube,
          4,
        );
      // Small flags in green, white and red below the head of the panes.
      for (const i of count(0, 9)) {
        const x = 0.7 + i * 0.45;
        const tone = ["#c8322c", "#f1efe9", "#2f7d46"][i % 3];
        m.box(
          [x, HEAD - 0.2, 0.05],
          [0.2, 0.15, 0.01],
          paint(tone, 0.2),
          0,
          0.2,
        );
      }
    });
  });
  // Side to the street: seven tall panes, the names over them.
  on(m, [X0, Z1], [X1, Z1], 0, (w) => {
    chest(m, [-0.02, w + 0.02], [HEAD, TOP], [-0.3, 0.02], CREAM);
    chest(m, [-0.02, w + 0.02], [-0.3, FLOOR + 0.06], [-0.3, 0.02], DARK);
    chest(m, [-0.02, 0.4], [FLOOR, HEAD], [-0.25, 0.02], CREAM);
    chest(m, [w - 0.3, w + 0.02], [FLOOR, HEAD], [-0.25, 0.02], CREAM);
    glazed(m, [0.4, w - 0.3, FLOOR + 0.06, HEAD], -0.08, [7, 1], glass);
    letters(m, "Restaurant", [1.75, 3.06, 0.02], 0, {
      high: 0.4,
      wide: 2.3,
      font: "bold",
      color: GOLD,
      side: "#4d3a10",
      deep: 0.08,
      light: "back",
      glow: "#ffd98a",
    });
    emblem(m, [4.75, 3.1, 0.02], 0.7);
    letters(m, "Emerald", [6.35, 3.2, 0.02], 0, {
      ...name,
      high: 0.42,
      wide: 2.2,
    });
    roundSign(m, [w - 0.2, 2.75, 0.02], 0, {
      r: 0.32,
      deep: 0.08,
      color: "#f4f2ea",
      blade: true,
      lit: true,
      rows: [],
    });
  });
  // Its end towards Nasaq Street, a hedge beside it.
  on(m, [X1, Z1], [X1, 0], 0, (w) => {
    chest(m, [0, w], [-0.3, TOP], [-0.2, 0], CREAM);
  });
  hedgeBlock(m, [X1 + 0.3, X1 + 2.4], [FLOOR, 2], [3.9, 5]);
}

/** Red heart and the words beside it on a low stone, turned to who comes along. */
function heart(m: Street) {
  chest(m, [23.9, 24.35], [FLOOR - 0.1, FLOOR + 0.34], [3.95, 5.5], PIER);
  on(m, [24.1, 3.95], [24.1, 5.5], FLOOR + 0.34, () => {
    const red = paint("#d2202c", 0.3);
    const path = count(0, 20).flatMap((i) => {
      const t = (i / 20) * Math.PI * 2;
      const x = 0.42 * Math.sin(t) ** 3;
      const y =
        0.36 * Math.cos(t) -
        0.14 * Math.cos(2 * t) -
        0.06 * Math.cos(3 * t) -
        0.03 * Math.cos(4 * t);
      return [0.42 + x, 0.52 + y, 0];
    });
    rod(m, path, 0.055, red, 5);
    for (const [words, y] of [
      ["DUBAI", 0.68],
      ["MARINA", 0.27],
    ] as [string, number][])
      letters(m, words, [1.3, y, -0.04], 0, {
        high: 0.36,
        wide: words === "DUBAI" ? 0.72 : 0.9,
        font: "narrow",
        color: "#8c8f90",
        side: "#6c6f70",
        deep: 0.1,
      });
  });
  // A fir with golden balls on a black stand.
  const [x, z] = [23, 3.75];
  m.box([x, FLOOR, z], [0.7, 0.06, 0.5], paint("#1c1d1f", 0.05));
  rod(m, [x, FLOOR, z, x, FLOOR + 0.5, z], 0.03, paint("#1c1d1f"), 5);
  plant(m, [x, FLOOR + 0.42, z], "cone", {
    wide: 0.9,
    high: 1.6,
    green: "dark",
    seed: 7,
  });
  near(m, () => {
    for (const i of count(0, 22)) {
      const h = i / 23;
      const [r, a] = [0.44 * (1 - h) + 0.02, i * 2.4];
      m.box(
        [x + Math.cos(a) * r, FLOOR + 0.55 + h * 1.4, z + Math.sin(a) * r],
        [0.06, 0.06, 0.06],
        paint(i % 5 ? "#d9a63a" : "#c8252d", 0.3),
      );
    }
  });
}

export function emerald(m: Street) {
  terrace(m);
  pavilion(m);
  heart(m);
}
