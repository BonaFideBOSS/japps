// Lamps and boards of the trunk road of Palm Jumeirah. Words and shapes after street
// pictures of 26 February 2023.
import { lamp, type Model, metal, paint, type Vec } from "./coat";
import { walkSkin } from "./marina-walk-skin";
import { curve, lathe, near, pool, rod, Street, shade } from "./street-kit";
import { letters, shape } from "./street-signs";

const POLE = metal("#8d979d", 0.12);
const WING = metal("#6f7d86", 0.12);
const WHITE = paint("#eef0ee", 0.1);
const LIGHT = lamp("#fff0d4", 1);
const TEAL = paint("#1d5a5c", 0.15);
const BLUE = paint("#6c9cc0", 0.15);
const PLATE = paint("#4d2620", 0.2);
const BACK = metal("#a3a8aa", 0.1);
const RED = paint("#8f2626", 0.2);
const GREEN = "#0b6b46";
const PALE = "#f4f3ee";

/** One arm of four thin bars that sweep out like a wing, with the lamp below it. */
function wing(m: Model, y: number, turn: number) {
  m.at(0, y, 0, turn, () => {
    near(m, () => {
      for (let i = 0; i < 4; i++)
        rod(
          m,
          curve(
            [
              [0, -0.1 - i * 0.16, 0.06],
              [0, 0.2 - i * 0.13, 0.75],
              [0, 0.2 - i * 0.07, 1.5],
              [0, 0.02 - i * 0.03, 2.35 - i * 0.28],
            ],
            2,
          ),
          0.022,
          WING,
          4,
        );
    });
    m.box([0, 0, 1.05], [0.05, 0.05, 2.1], WING);
    lathe(m, [0, -0.32, 1.45], [0.34, 0, 0.3, 0.12, 0.06, 0.22], WHITE, 8);
    lathe(m, [0, -0.335, 1.45], [0.27, 0.02, 0, 0], LIGHT, 8);
  });
}

/**
 * A lamp beside the road. Between two carriageways of one height both arms are at the
 * top, elsewhere the one over the pavement is lower.
 */
export function wingLamp(m: Model, x: number, z: number, level: boolean) {
  m.at(x, 0, z, z < 0 ? 0 : Math.PI, () => {
    lathe(
      m,
      [0, 0, 0],
      [0.17, 0, 0.165, 1.5, 0.11, 1.62, 0.095, level ? 11.1 : 11.7, 0, 11.75],
      POLE,
      8,
    );
    wing(m, 11, 0);
    wing(m, level ? 11 : 8.3, Math.PI);
    pool(m, [0, 0.1, 1.5], 26, "#ffe9c8", 0.7);
    shade(m, [0, 0.16, 0], 0.34, 0.34, 0, { rim: 0.16 });
  });
}

/** The two boards over the exits: 1 towards the fronds near the town, 0 near Atlantis. */
export function exitBoard(m: Model, first: boolean) {
  const steel = first ? TEAL : BLUE;
  const [x, w, h, foot] = [-3.75, 3.2, first ? 3.7 : 3, 5.3];
  if (first)
    lathe(m, [0, 0, 0], [0.42, 0, 0.42, 0.06, 0.3, 0.1, 0.28, 9.3], steel, 12);
  else m.box([0, 0, 0], [0.75, 8.6, 0.5], steel);
  lathe(m, [0, first ? 9.3 : 8.6, 0], [0.28, 0, 0, 0.12], steel, 12);
  for (const y of [foot + 0.7, foot + h - 0.6])
    rod(m, [0, y, 0, x - 1.2, y, 0], 0.1, steel, 6);
  rod(m, [0, foot + 0.7, 0, x + w / 2, foot + h - 0.6, 0], 0.06, steel, 5);
  if (first)
    near(m, () => {
      // Thin tubes sweep over the board like the wings of the lamps.
      for (let i = 0; i < 4; i++)
        rod(
          m,
          curve(
            [
              [0, 8.9 - i * 0.22, 0],
              [-1.9, 9.45 - i * 0.2, 0],
              [-3.6, 9.2 - i * 0.12, 0],
              [-4.9 + i * 0.4, foot + h - 0.1, 0],
            ],
            3,
          ),
          0.03,
          BACK,
          4,
        );
    });
  m.box([x, foot, 0.17], [w, h, 0.05], PLATE);
  m.box([x, foot + 0.02, 0.13], [w - 0.04, h - 0.04, 0.03], BACK);
  const z = 0.2;
  const line = (
    words: string,
    y: number,
    color = PALE,
    align: "left" | "right" | "middle" = "left",
    high = 0.25,
  ) => {
    const side = align === "left" ? -1 : align === "right" ? 1 : 0;
    letters(m, words, [x + side * (w / 2 - 0.16), foot + y, z], 0, {
      ...{ high, color, align, font: "bold", layer: 1 },
    });
  };
  if (first) {
    line("السعفات D إلى F", h - 0.3, PALE, "right");
    line("السعفات L إلى P", h - 0.76, PALE, "right");
    line("Fronds D to F", h - 1.22);
    line("Fronds L to P", h - 1.66);
    shape(m, "square", [x, foot + 1.35, z], 0, {
      ...{ size: w - 0.3, tall: 1.05, color: GREEN },
    });
    line("مخرج لجميع الطرقات", 1.6, PALE, "middle", 0.23);
    line("Exit - All Routes", 1.12, PALE, "middle", 0.23);
    shape(m, "arrow", [x, foot + 0.42, z], 0, {
      ...{ size: 0.5, color: PALE, layer: 1, roll: Math.PI },
    });
  } else {
    line("السعفات I إلى P", h - 0.45, PALE, "right", 0.3);
    line("Fronds I to P", h - 1.1, PALE, "left", 0.32);
    shape(m, "square", [x, foot + 0.68, z], 0, {
      ...{ size: w - 0.12, tall: 1.2, color: PALE },
    });
    for (const e of [-1.05, -0.2])
      shape(m, "arrow", [x + e, foot + 0.68, z], 0, {
        ...{ size: 0.66, color: "#17181a", layer: 1, roll: Math.PI },
      });
    line("مخرج", 0.98, "#17181a", "right", 0.2);
    line("EXIT", 0.42, "#17181a", "right", 0.26);
  }
  shade(m, [0, 0.15, 0], 0.9, 0.9, 0, { rim: 0.2 });
}

/** A brown board between two posts. */
function board(m: Model, [w, h, foot]: Vec, post = TEAL, plate = PLATE) {
  for (const e of [-1, 1]) {
    lathe(
      m,
      [e * (w / 2 + 0.07), 0, 0],
      [0.085, 0, 0.085, foot + h + 0.12, 0, foot + h + 0.16],
      post,
      8,
    );
    shade(m, [e * (w / 2 + 0.07), 0.15, 0], 0.2, 0.2, 0, { round: true });
  }
  m.box([0, foot, 0], [w, h, 0.06], plate);
}

/** The way straight on, on an island before the crossing of frond A. */
export function guideBoard(m: Model) {
  board(m, [2.1, 2.5, 0.75]);
  const rows = [
    ["الهلال", "Crescent"],
    ["أتلانتس", "Atlantis"],
    ["جميرا زعبيل سراي", "Jumeirah Zabeel Saray"],
    ["فندق و ريزيدنس كمبينسكي", "Kempinski Hotel & Residences"],
  ];
  rows.forEach(([arabic, english], i) => {
    const y = 2.93 - i * 0.61;
    letters(m, arabic, [0.95, y + 0.1, 0.031], 0, {
      ...{ high: 0.1, color: PALE, align: "right", layer: 1 },
    });
    letters(m, english, [0.95, y - 0.12, 0.031], 0, {
      ...{ high: 0.1, color: PALE, align: "right", layer: 1 },
    });
    shape(m, "arrow", [-0.85, y, 0.031], 0, {
      ...{ size: 0.24, color: PALE, layer: 1 },
    });
    if (i)
      shape(m, "square", [0, y + 0.305, 0.031], 0, {
        ...{ size: 1.96, tall: 0.015, color: PALE },
      });
  });
}

/** The warning before the crossing at fronds G and J. */
export function radarBoard(m: Model) {
  board(m, [1.35, 1.75, 1.5], BACK, RED);
  letters(m, "انتبه", [0.55, 3.02, 0.031], 0, {
    ...{ high: 0.13, color: PALE, align: "right", layer: 1 },
  });
  shape(m, "camera", [-0.4, 3, 0.031], 0, {
    ...{ size: 0.3, color: PALE, layer: 1 },
  });
  for (const [i, t] of [
    "الطريق مراقب",
    "بالرادار",
    "Road Controlled",
    "by Radar",
  ].entries())
    letters(m, t, [0, 2.62 - i * 0.27, 0.031], 0, {
      ...{ high: 0.125, color: PALE, font: "bold", layer: 1 },
    });
}

/** The way back to the town, before the mosque. */
export function mosqueBoard(m: Model) {
  board(m, [2.5, 2.9, 1.2], BACK);
  for (const [i, t] of [
    "Fronds",
    "Palm Views(West)",
    "Oceana & Tiara Residences",
    "Residences(North and South)",
    "Fairmont The Palm",
    "Golden Mile 1-10",
    "Dubai",
  ].entries())
    letters(m, t, [-0.72, 2.42 - i * 0.17, 0.031], 0, {
      ...{ high: 0.105, color: PALE, align: "left", layer: 1 },
    });
  for (const [i, t] of [
    "السعفات",
    "بالم فيوز (غرب)",
    "أوشيانا و تيارا ريزيدنسز",
    "ريزيدنسز شمال و جنوب",
    "فندق فيرمونت النخلة",
    "جولدن مايل 1-10",
    "دبي",
  ].entries())
    letters(m, t, [1.12, 3.92 - i * 0.2, 0.031], 0, {
      ...{ high: 0.105, color: PALE, align: "right", layer: 1 },
    });
  shape(m, "arrow", [-0.98, 2.5, 0.031], 0, {
    ...{ size: 0.34, color: PALE, layer: 1, roll: -Math.PI / 2 },
  });
}

/** Names of the frond streets as on the map; in Arabic where the name is known. */
const NAMES: Record<string, [string, string]> = {
  A: ["Al Fardh", "الفرض"],
  B: ["Al Khalas", "الخلاص"],
  C: ["Al Hilali", "الهلالي"],
  D: ["Al Barhi", "البرحي"],
  E: ["Al Bumaan", ""],
  F: ["Al Yabri", ""],
  G: ["Al Shishi", "الشيشي"],
  H: ["Al Knanezi", "الخنيزي"],
  I: ["Al Mirziban", "المرزبان"],
  J: ["Al Anwan", ""],
  K: ["Al Khisab", "الخصاب"],
  L: ["Al Fara", ""],
  M: ["Al Sefri", ""],
  N: ["Al Naghal", "النغال"],
  O: ["Al Safawi", "الصفاوي"],
  P: ["Al Sullaj", ""],
};

/** The dark slab with letter and name at the beginning of a frond. */
export function totem(frond: string, turn: number) {
  const m = new Street(170);
  const [english, arabic] = NAMES[frond];
  m.at(0, 0, 0, turn, () => {
    m.box([0, -0.2, 0], [1.3, 0.75, 0.36], paint("#e9e6dd", 0.1));
    m.box([0, 0.55, 0], [1.34, 2.35, 0.3], paint("#133b43", 0.25));
    shade(m, [0, 0.02, 0], 1.5, 0.6);
    for (const e of [0, 1])
      m.at(0, 0, 0, e * Math.PI, () => {
        letters(m, frond, [0.5, 2.42, 0.151], 0, {
          ...{
            high: 0.34,
            color: PALE,
            font: "bold",
            align: "right",
            layer: 1,
          },
        });
        if (arabic)
          letters(m, arabic, [0.5, 1.85, 0.151], 0, {
            ...{ high: 0.2, color: PALE, align: "right", layer: 1 },
          });
        letters(m, english, [0.5, 1.42, 0.151], 0, {
          ...{ high: 0.17, color: PALE, align: "right", layer: 1 },
        });
      });
  });
  return m.build(walkSkin());
}
