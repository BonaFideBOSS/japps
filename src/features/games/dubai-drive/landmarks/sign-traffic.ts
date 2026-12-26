// Traffic signs and direction boards of the United Arab Emirates.

import * as THREE from "three";
import { type Model, metal, paint, type Vec } from "./coat";
import {
  BLACK,
  type LetterLook,
  letters,
  outline,
  RED,
  shape,
  WHITE,
  widthOf,
} from "./sign-letters";
import type { Shape } from "./sign-shapes";
import { shade } from "./street-core";
import { rod } from "./street-shapes";

/** Plates of the UAE: shape, words or picture. Numbers make a speed limit. */
export type TrafficSign =
  | number
  | "stop"
  | "yield"
  | "no-entry"
  | "no-parking"
  | "no-stopping"
  | "no-walkers"
  | "crossing"
  | "hump"
  | "keep-right"
  | "walk-cycle"
  | "parking"
  | "disabled"
  | "one-way";

/** A traffic sign on its post; `twice` puts the grey back on the road's far side. */
export function trafficSign(
  m: Model,
  kind: TrafficSign,
  at: Vec,
  turn = 0,
  { high = 2.9, size = 0.7, bare = false } = {},
) {
  const steel = metal("#8d9193", 0.05);
  m.at(...at, turn, () => {
    if (!bare) {
      rod(m, [0, 0, 0, 0, high, 0], 0.032, steel, 7);
      shade(m, [0, 0, 0], 0.1, 0.1, 0, { round: true, rim: 0.08 });
    }
    const mid = high - size / 2;
    const z = 0.045;
    const s = (
      name: Shape,
      k: number,
      color: string,
      layer: number,
      y = 0,
      more: Partial<LetterLook> & { roll?: number; tall?: number } = {},
    ) =>
      shape(m, name, [0, mid + y * size, z + layer * 0.0015], 0, {
        size: k * size,
        tall: (more.tall ?? k) * size,
        color,
        layer,
        roll: more.roll,
      });
    const back = (n: number, k = 0.488) =>
      m.add(
        new THREE.CylinderGeometry(k * size, k * size, 0.014, n)
          .rotateX(Math.PI / 2)
          .rotateZ(n === 8 ? Math.PI / 8 : 0)
          .translate(0, mid, z - 0.009),
        steel,
      );
    const word = (text: string, k: number, color: string, y = 0) =>
      letters(m, text, [0, mid + y * size, z + 0.005], 0, {
        high: k * size,
        font: "bold",
        color,
        layer: 3,
      });
    if (typeof kind === "number") {
      back(16);
      s("disc", 1, RED, 0);
      s("disc", 0.78, WHITE, 1);
      word(String(kind), kind > 99 ? 0.32 : 0.4, BLACK);
    } else if (kind === "stop") {
      back(8, 0.54);
      s("octagon", 1.0, WHITE, 0);
      s("octagon", 0.94, RED, 1);
      word("STOP", 0.24, WHITE, -0.12);
      word("قف", 0.2, WHITE, 0.2);
    } else if (kind === "yield") {
      s("triangle", 1.06, RED, 0, 0, { roll: Math.PI });
      s("triangle", 0.72, WHITE, 1, 0.05, { roll: Math.PI });
      back(3, 0.3);
    } else if (kind === "crossing" || kind === "hump") {
      s("triangle", 1.06, RED, 0);
      s("triangle", 0.76, "#f3c62a", 1, -0.05);
      s(kind === "hump" ? "moon" : "walker", 0.34, BLACK, 2, -0.1, {
        roll: kind === "hump" ? Math.PI / 2 : 0,
      });
    } else if (kind === "no-entry") {
      back(16);
      s("disc", 1, WHITE, 0);
      s("disc", 0.95, RED, 1);
      s("bar", 0.86, WHITE, 2);
    } else if (kind === "no-parking" || kind === "no-stopping") {
      back(16);
      s("disc", 1, RED, 0);
      s("disc", 0.8, "#1c4fa3", 1);
      s(kind === "no-parking" ? "slash" : "saltire", 0.92, RED, 2);
    } else if (kind === "no-walkers") {
      m.box(
        [0, mid - size * 0.4, z - 0.01],
        [size * 0.8, size * 0.8, 0.014],
        steel,
      );
      s("square", 0.8, RED, 0);
      s("disc", 0.66, WHITE, 1);
      s("walker", 0.46, BLACK, 2);
      s("ban", 0.66, RED, 3);
    } else if (kind === "keep-right" || kind === "walk-cycle") {
      back(16);
      s("disc", 1, WHITE, 0);
      s("disc", 0.94, "#1c4fa3", 1);
      if (kind === "keep-right")
        s("arrow", 0.62, WHITE, 2, 0, { roll: Math.PI * 0.75 });
      else {
        s("walker", 0.36, WHITE, 2, 0.2);
        s("bicycle", 0.42, WHITE, 2, -0.2);
      }
    } else if (kind === "one-way") {
      m.box(
        [0, mid - size * 0.25, z - 0.01],
        [size * 1.4, size * 0.5, 0.014],
        steel,
      );
      shape(m, "square", [0, mid, z], 0, {
        size: size * 1.4,
        tall: size * 0.5,
        color: "#1c4fa3",
      });
      shape(m, "arrow", [0, mid, z + 0.002], 0, {
        size: size * 0.44,
        color: WHITE,
        layer: 1,
        roll: Math.PI / 2,
      });
    } else {
      m.box(
        [0, mid - size * 0.42, z - 0.01],
        [size * 0.84, size * 0.84, 0.014],
        steel,
      );
      s("tile", 0.9, "#1c4fa3", 0);
      if (kind === "parking") word("P", 0.5, WHITE);
      else s("wheelchair", 0.62, WHITE, 1);
    }
  });
}

/** A direction board on two posts: green for towns, blue for motorways, brown for sights. */
export function directionBoard(
  m: Model,
  at: Vec,
  turn = 0,
  {
    lines: list,
    color = "#0f6b3f",
    foot = 2.2,
    w = 0,
  }: {
    lines: { arabic?: string; english: string; arrow?: number; box?: string }[];
    color?: string;
    foot?: number;
    w?: number;
  },
) {
  const row = 0.42;
  const wide =
    w ||
    Math.max(
      ...list.map(({ english, arabic = "" }) =>
        Math.max(
          widthOf(english, { high: 0.13, font: "bold" }),
          widthOf(arabic, { high: 0.13 }),
        ),
      ),
    ) + 0.95;
  const h = list.length * row + 0.12;
  const steel = metal("#8d9193", 0.05);
  m.at(...at, turn, () => {
    for (const x of wide > 1.4 ? [-wide * 0.32, wide * 0.32] : [0]) {
      rod(m, [x, 0, -0.05, x, foot + h, -0.05], 0.045, steel, 7);
      shade(m, [x, 0, -0.05], 0.12, 0.12, 0, { round: true });
    }
    m.box([0, foot, 0], [wide, h, 0.03], paint(color, 0.22));
    outline(m, [0, foot + h / 2, 0.016], [wide, h], WHITE, 0.022, 0.03);
    list.forEach(({ english, arabic, arrow, box }, i) => {
      const y = foot + h - 0.06 - (i + 0.5) * row;
      const x = 0.12;
      if (arrow !== undefined)
        shape(m, "arrow", [-wide / 2 + 0.28, y, 0.016], 0, {
          size: 0.28,
          color: WHITE,
          layer: 1,
          roll: arrow,
        });
      if (arabic)
        letters(m, arabic, [x, y + 0.1, 0.016], 0, {
          high: 0.12,
          color: WHITE,
          layer: 1,
          font: "bold",
        });
      letters(m, english, [x, y - (arabic ? 0.09 : 0), 0.016], 0, {
        high: 0.12,
        color: WHITE,
        layer: 1,
        font: "bold",
      });
      if (box)
        letters(m, box, [wide / 2 - 0.3, y, 0.016], 0, {
          high: 0.12,
          color: "#1a1a1a",
          ground: "#f2c230",
          field: 0.05,
          font: "bold",
          layer: 1,
        });
    });
  });
}
