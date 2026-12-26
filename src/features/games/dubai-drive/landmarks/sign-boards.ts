// Boards, blade signs, round signs, notice plates, stickers and house numbers.

import * as THREE from "three";
import { lamp, type Model, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import {
  BLACK,
  letters,
  outline,
  RED,
  type Row,
  rows,
  shape,
  WHITE,
  widthOf,
} from "./sign-letters";
import { shade } from "./street-core";
import { rod } from "./street-shapes";

export interface BoardLook {
  w: number;
  h: number;
  /** Metres it is thick. */
  deep?: number;
  color?: string;
  /** Frame of another colour. */
  rim?: string;
  /** Shines from inside at night, letters and all. */
  lit?: boolean;
  rows?: Row[];
  /** The same on its back. */
  twice?: boolean;
}

/** A board on a wall: `at` is its middle on the wall, which faces +z. */
export function board(m: Model, at: Vec, turn = 0, look: BoardLook) {
  const { w, h, deep = 0.08, color = "#1d1e20", rim, lit } = look;
  m.at(...at, turn, () => {
    m.box(
      [0, -h / 2, deep / 2],
      [w, h, deep],
      lit ? lamp(color, 0.45) : paint(color, 0.14),
    );
    if (rim)
      for (const e of [-1, 1]) {
        m.box(
          [0, e > 0 ? h / 2 - 0.015 : -h / 2 - 0.015, deep / 2],
          [w + 0.06, 0.03, deep + 0.03],
          paint(rim, 0.12),
        );
        m.box(
          [(e * w) / 2, -h / 2, deep / 2],
          [0.03, h, deep + 0.03],
          paint(rim, 0.12),
        );
      }
    if (look.rows) rows(m, [0, 0, deep], 0, [w, h], look.rows);
    if (look.rows && look.twice) rows(m, [0, 0, 0], Math.PI, [w, h], look.rows);
  });
}

/** A sign that stands out from the wall on two arms and reads from both sides. */
export function blade(
  m: Model,
  at: Vec,
  turn = 0,
  look: BoardLook & { gap?: number; arm?: string },
) {
  const { w, h, deep = 0.07, gap = 0.12, arm = "#1d1e20" } = look;
  m.at(...at, turn, () => {
    for (const y of [-h * 0.3, h * 0.3])
      m.box(
        [0, y - 0.015, (gap + 0.1) / 2],
        [0.03, 0.03, gap + 0.1],
        paint(arm),
      );
    m.at(-deep / 2, 0, gap + w / 2, Math.PI / 2, () =>
      board(m, [0, 0, 0], 0, { ...look, deep, twice: true }),
    );
  });
}

export interface RoundLook {
  /** Radius in metres. */
  r?: number;
  deep?: number;
  color?: string;
  rim?: string;
  lit?: boolean;
  rows?: Row[];
  /** Stands out from the wall and reads from both sides. */
  blade?: boolean;
}

/** A round sign with its name on it, flat on the wall or on an arm. */
export function roundSign(m: Model, at: Vec, turn = 0, look: RoundLook = {}) {
  const { r = 0.4, deep = 0.08, color = "#1d1e20", rim, lit } = look;
  const f = lit ? lamp(color, 0.45) : paint(color, 0.14);
  m.at(...at, turn, () => {
    const face = () => {
      const g = new THREE.CylinderGeometry(r, r, deep, 24)
        .rotateX(Math.PI / 2)
        .translate(0, 0, deep / 2);
      m.add(g, f);
      for (const [a, z] of look.blade
        ? [
            [0, deep],
            [Math.PI, 0],
          ]
        : [[0, deep]]) {
        if (rim)
          shape(m, "thinRing", [0, 0, z], a, {
            size: r * 1.98,
            color: rim,
            light: lit ? "front" : "none",
            layer: 1,
          });
        if (look.rows) rows(m, [0, 0, z], a, [r * 1.5, r * 1.5], look.rows);
      }
    };
    if (!look.blade) return face();
    m.box(
      [0, r + 0.02, (r + 0.2) / 2 + 0.05],
      [0.03, 0.03, r + 0.3],
      paint("#1d1e20"),
    );
    for (const e of [-0.6, 0.6])
      m.box(
        [0, r * 0.75, 0.16 + r + e * r * 0.5],
        [0.012, r * 0.3, 0.012],
        paint("#1d1e20"),
      );
    m.at(-deep / 2, 0, 0.16 + r, Math.PI / 2, face);
  });
}

/** A notice: size, ground and rows; words after the plates one sees in Dubai. */
export interface Notice {
  w: number;
  h: number;
  color: string;
  rim?: string;
  rows: Row[];
}

const both = (
  arabic: string,
  english: string,
  high: number,
  color: string,
): Row[] => [
  { words: arabic, high: high * 1.05, color, font: "bold", air: high * 0.55 },
  { words: english, high, color, font: "bold", air: high * 0.55 },
];

export const NOTICES = {
  smoking: {
    w: 0.4,
    h: 0.6,
    color: BLACK,
    rows: [
      { shapes: ["smoke"], ban: RED, high: 0.28, color: WHITE },
      ...both("ممنوع التدخين", "NO SMOKING", 0.042, WHITE),
    ],
  },
  scooters: {
    w: 0.45,
    h: 0.7,
    color: WHITE,
    rows: [
      { shapes: ["scooter", "bicycle"], ban: RED, high: 0.18, color: BLACK },
      { shapes: ["skater", "dog"], ban: RED, high: 0.18, color: BLACK },
      ...both(
        "لا يسمح بقيادة الدراجات الكهربائية أو السكوتر",
        "E-SCOOTERS / E-BIKES NOT ALLOWED",
        0.03,
        RED,
      ),
    ],
  },
  cycling: {
    w: 0.4,
    h: 0.8,
    color: RED,
    rows: [
      {
        shapes: ["bicycle"],
        ban: RED,
        high: 0.27,
        color: BLACK,
        ground: WHITE,
        field: 0.02,
      },
      {
        shapes: ["scooter"],
        ban: RED,
        high: 0.27,
        color: BLACK,
        ground: WHITE,
        field: 0.02,
      },
      ...both("ممنوع", "NOT ALLOWED", 0.035, WHITE),
    ],
  },
  climbing: {
    w: 0.4,
    h: 0.55,
    color: WHITE,
    rows: [
      { shapes: ["climber"], ban: RED, high: 0.27, color: BLACK },
      ...both("ممنوع التسلق", "NO CLIMBING", 0.036, BLACK),
    ],
  },
  swimming: {
    w: 0.4,
    h: 0.55,
    color: WHITE,
    rows: [
      { shapes: ["swimmer"], ban: RED, high: 0.27, color: BLACK },
      ...both("ممنوع السباحة", "NO SWIMMING", 0.036, BLACK),
    ],
  },
  pets: {
    w: 0.4,
    h: 0.62,
    color: "#3b4144",
    rows: [
      { shapes: ["dog"], ban: RED, high: 0.24, color: WHITE },
      ...both("ممنوع اصطحاب الحيوانات الأليفة", "PET FREE ZONE", 0.036, WHITE),
    ],
  },
  cameras: {
    w: 0.4,
    h: 0.5,
    color: "#f0c419",
    rows: [
      { shapes: ["camera"], high: 0.2, color: BLACK },
      ...both("المكان مراقب بالكاميرات", "CCTV IN OPERATION", 0.034, BLACK),
    ],
  },
  assembly: {
    w: 0.6,
    h: 0.85,
    color: "#0f7a43",
    rim: WHITE,
    rows: [
      { shapes: ["person", "person", "person"], high: 0.3, color: WHITE },
      ...both("نقطة التجمع", "Assembly Point", 0.06, WHITE),
    ],
  },
  danger: {
    w: 0.3,
    h: 0.36,
    color: "#f0c419",
    rows: [
      { shapes: ["bolt"], high: 0.17, color: BLACK },
      ...both("خطر", "DANGER", 0.034, BLACK),
    ],
  },
  parking: {
    w: 0.5,
    h: 0.8,
    color: "#e2541f",
    rows: [
      {
        words: "P",
        high: 0.2,
        font: "bold",
        ground: "#1c4fa3",
        field: 0.06,
        color: WHITE,
        air: 0.06,
      },
      ...both("مواقف", "PARKING", 0.05, WHITE),
    ],
  },
  guests: {
    w: 0.5,
    h: 0.6,
    color: WHITE,
    rows: [
      {
        words: "P",
        high: 0.16,
        font: "bold",
        ground: "#1c4fa3",
        field: 0.05,
        color: WHITE,
        air: 0.05,
      },
      ...both("مواقف الزوار فقط", "VISITORS PARKING ONLY", 0.034, BLACK),
    ],
  },
  push: {
    w: 0.16,
    h: 0.16,
    color: "#2a2b2d",
    rows: both("ادفع", "PUSH", 0.032, WHITE),
  },
  pull: {
    w: 0.16,
    h: 0.16,
    color: "#2a2b2d",
    rows: both("اسحب", "PULL", 0.032, WHITE),
  },
  exit: {
    w: 0.5,
    h: 0.2,
    color: "#0f7a43",
    rows: [{ words: "EXIT  مخرج", high: 0.075, font: "bold", color: WHITE }],
  },
  toilets: {
    w: 0.35,
    h: 0.45,
    color: "#1d4f91",
    rows: [
      { shapes: ["person", "wheelchair"], high: 0.17, color: WHITE },
      ...both("دورات المياه", "Toilets", 0.032, WHITE),
    ],
  },
} satisfies Record<string, Notice>;

export type NoticeName = keyof typeof NOTICES;

/** Opening times as film or plate for a door; days and hours in both languages. */
export const hours = (
  name: string,
  times: [string, string][],
  color = WHITE,
  back = BLACK,
): Notice => ({
  w: 0.32,
  h: 0.16 + times.length * 0.075,
  color: back,
  rows: [
    { words: name, high: 0.034, font: "bold", color },
    { rule: true, color },
    ...times.flatMap(([day, time]): Row[] => [
      {
        words: day,
        high: 0.017,
        color,
        font: "light",
        weight: 500,
        air: 0.006,
      },
      { words: time, high: 0.024, color, air: 0.007 },
    ]),
  ],
});

/**
 * A notice on a wall, on a post of its own (`post` metres high) or, with a clamp,
 * on a round post behind it. `scale` makes it larger.
 */
export function notice(
  m: Model,
  which: NoticeName | Notice,
  at: Vec,
  turn = 0,
  { post: high = 0, scale = 1, color = "#9a9ea0", twice = false } = {},
) {
  const n: Notice = typeof which === "string" ? NOTICES[which] : which;
  const [w, h] = [n.w * scale, n.h * scale];
  const list = n.rows.map((r) => ({
    ...r,
    high: r.high && r.high * scale,
    air: r.air && r.air * scale,
    field: r.field && r.field * scale,
  }));
  m.at(...at, turn, () => {
    const y = high ? high - h / 2 : 0;
    const z = high ? 0.05 : 0;
    if (high) {
      rod(m, [0, 0, 0, 0, high + 0.03, 0], 0.034, metal(color, 0.08), 7);
      shade(m, [0, 0, 0], 0.1, 0.1, 0, { round: true, rim: 0.1 });
    }
    m.box([0, y - h / 2, z + 0.006], [w, h, 0.012], paint(n.color, 0.16));
    if (n.rim) outline(m, [0, y, z + 0.013], [w, h], n.rim, 0.014 * scale);
    rows(m, [0, y, z + 0.012], 0, [w, h], list);
    if (twice) rows(m, [0, y, z], Math.PI, [w, h], list);
  });
}

/** Words or a shape cut from film on glass, a finger's breadth before it. */
export const sticker = (
  m: Model,
  at: Vec,
  turn: number,
  size: Point,
  list: Row[],
) =>
  rows(
    m,
    at,
    turn,
    size,
    list.map((r) => ({ color: WHITE, ...r })),
    0.013,
  );

/** Number of a house: brass digits, or white on blue enamel with its street. */
export function houseNumber(
  m: Model,
  number: string,
  at: Vec,
  turn = 0,
  {
    kind = "enamel" as "brass" | "enamel" | "steel",
    street = "",
    high = 0.12,
  } = {},
) {
  if (kind !== "enamel") {
    letters(m, number, at, turn, {
      high,
      metal: true,
      deep: 0.015,
      font: "sans",
      color: kind === "brass" ? "#c79a4e" : "#c4c7c9",
    });
    return;
  }
  const w =
    Math.max(
      widthOf(number, { high, font: "bold" }),
      street ? widthOf(street, { high: high * 0.3 }) : 0,
    ) + high;
  const h = high * (street ? 2.3 : 1.7);
  m.at(...at, turn, () => {
    m.box([0, -h / 2, 0.006], [w, h, 0.012], paint("#1b4a92", 0.16));
    outline(m, [0, 0, 0.013], [w, h], WHITE, high * 0.05, high * 0.08);
    rows(
      m,
      [0, 0, 0.012],
      0,
      [w, h],
      [
        { words: number, high, font: "bold", color: WHITE },
        ...(street ? [{ words: street, high: high * 0.3, color: WHITE }] : []),
      ],
    );
  });
}

/** Number of a parking bay, for a wall or a column. */
export const bayNumber = (m: Model, text: string, at: Vec, turn = 0) =>
  notice(
    m,
    {
      w: 0.42,
      h: 0.22,
      color: WHITE,
      rows: [{ words: text, high: 0.12, font: "bold", color: BLACK }],
    },
    at,
    turn,
  );
