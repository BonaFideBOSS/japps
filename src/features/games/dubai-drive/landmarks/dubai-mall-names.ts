// Words on the sandstone fronts of the Dubai Mall as pictures show them: the
// name boards, what the tall ones advertise, and the shops under the canopies.

import { paint } from "./coat";
import { BLACK, WHITE } from "./dubai-mall-parts";
import { type Plane, panel } from "./lake-kit";
import type { Street } from "./street-kit";
import { type LetterLook, letters, picture } from "./street-signs";

type Place = [u: number, y: number, d: number];
const LIT: LetterLook = { color: "#f6f5f1", light: "front" };

/** One line of words on a plane; `u` is its middle. */
export const say = (
  m: Street,
  f: Plane,
  words: string,
  [u, y, d]: Place,
  look: LetterLook = {},
) => letters(m, words, f.at(u, y, d), f.turn, { ...LIT, ...look });

export type Board = "en" | "ar" | "shop" | "dine" | "play" | "reward" | "app";
/** Two lines on one of the dark boards of the mall. */
export function boardWords(m: Street, f: Plane, at: Place, kind: Board) {
  const [u, y, d] = at;
  if (kind === "en") {
    say(m, f, "DUBAI MALL", [u, y + 0.2, d], { high: 0.42, wide: 3.5 });
    say(m, f, "EMAAR", [u, y - 0.62, d], { high: 0.24, space: 0.06 });
    return;
  }
  if (kind === "ar") {
    say(m, f, "دبي مول", [u, y + 0.25, d], { high: 0.62, weight: 600 });
    say(m, f, "إعمار", [u, y - 0.66, d], { high: 0.3, weight: 600 });
    return;
  }
  const [top, below, seed] = {
    shop: ["تسوق", "SHOP", 7],
    dine: ["مطاعم", "DINE", 9],
    play: ["ترفيه", "ENTERTAIN", 14],
    reward: ["مكافآت", "REWARDS", 3],
    app: ["حمّل التطبيق الآن", "Download The App Now", 4],
  }[kind] as [string, string, number];
  const app = kind === "app";
  say(m, f, top, [u, y + 3.2, d], { high: app ? 0.4 : 0.5, weight: 600 });
  say(m, f, below, [u, y + 2.35, d], app ? { high: 0.3 } : { high: 0.38 });
  // A telephone with a picture on it.
  const [w, h] = [2.1, 4.1];
  const low = y - 3.05;
  panel(m, f, [u - w / 2, u + w / 2, low, low + h], d + 0.014, WHITE);
  picture(m, f.at(u, low + h / 2, d + 0.03), f.turn, {
    w: w - 0.2,
    h: h - 0.2,
    seed,
    colors: ["#2c4a6e", "#d99a86"],
    glow: 0.7,
  });
}

/** Name of a shop on its strip under the canopy, on a coloured board or not. */
export interface Sign {
  words: string;
  look?: LetterLook;
  ground?: string;
  wide?: number;
}
export function shopSign(m: Street, f: Plane, [u, y, d]: Place, s: Sign) {
  const wide = s.wide ?? 5;
  panel(
    m,
    f,
    [u - wide / 2, u + wide / 2, y - 0.36, y + 0.36],
    d,
    s.ground ? paint(s.ground, 0.55) : BLACK,
  );
  say(m, f, s.words, [u, y, d + 0.014], { high: 0.4, ...s.look });
}

/** Shops west of the bridge from left to right, where a name can be read. */
export const WEST_SHOPS: (Sign | null)[] = [
  { words: "HAFIZ MUSTAFA 1864", look: { high: 0.34, font: "serif" } },
  { words: "KARAM BEIRUT  كرم بيروت", ground: "#6f7271", look: { high: 0.36 } },
  null,
  {
    words: "BLACK TAP  بلاك تاب",
    look: { high: 0.4, weight: 800, glow: "#79b8ff" },
  },
  null,
];
export const TALL_SHOPS: (Sign | null)[] = [
  null,
  null,
  {
    words: "Nando's  ناندوز",
    ground: "#b3202c",
    look: { high: 0.42, font: "hand", weight: 700 },
  },
];
/** Shops east of the bridge, one for each bay. */
export const EAST_SHOPS: (Sign | null)[] = [
  {
    words: "TIM HORTONS",
    look: { color: "#e0323a", font: "script", high: 0.5 },
    ground: "#f1ede6",
  },
  null,
  {
    words: "Texas de Brazil  تكساس دي برازيل",
    ground: "#a3222b",
    look: { high: 0.34, font: "serif" },
  },
  null,
  {
    words: "P.F. CHANG'S",
    ground: "#8f1f24",
    look: { color: "#e7bd62", high: 0.42, font: "serif" },
  },
  { words: "TGI FRIDAYS  فرايديز", look: { high: 0.38, weight: 700 } },
  {
    words: "TEXAS ROADHOUSE",
    look: { color: "#ff4438", light: "neon", high: 0.42 },
  },
  null,
  null,
  { words: "Bosporus  بوسبوروس", look: { high: 0.38, font: "serif" } },
];
/** Letters that hang in the openings of the first floor. */
export const FIRST_FLOOR: Record<number, string> = {
  1: "alo",
  2: "alo",
  3: "alo",
  4: "alo",
  8: "PAUL",
};
