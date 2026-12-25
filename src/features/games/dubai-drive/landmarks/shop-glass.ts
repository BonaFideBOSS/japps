// Glazed shop fronts of solid frames, doors and boards; awnings, canopies and
// roller shutters. Local frames: x along the front, y up, z out.

import {
  fabric,
  lamp,
  louvres,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import { ROOMS, type Room, roomPane, type Trade } from "./shop-room";
import { board } from "./sign-boards";
import {
  type LetterLook,
  letters,
  type Row,
  rows,
  widthOf,
} from "./sign-letters";
import { pool, shade } from "./street-core";
import { block, faces, frontOf, near, rod } from "./street-shapes";

export interface FrontLook {
  /** Trade of the room, and what is different in this one. */
  trade?: Trade;
  room?: Partial<Room>;
  /** Height of the glass, and metres from bar to bar. */
  high?: number;
  bay?: number;
  /** Numbers of the bays with a door, from the left; `open` ones stand open. */
  doors?: number[];
  open?: number[];
  /** Colour and width of the bars. */
  frame?: string;
  thick?: number;
  /** Height of a wall below the glass, and of a bar above the doors (0 for none). */
  sill?: number;
  transom?: number;
  /** Glass with a round or pointed head, one arch for each bay. */
  arch?: "round" | "pointed";
  /** Open late, or dark when the offices go home. */
  late?: boolean;
  /** Share of the front behind a roller shutter. */
  shut?: number;
  /** A board over the glass with rows of words; or letters without a board. */
  board?: {
    high?: number;
    color?: string;
    lit?: boolean;
    deep?: number;
    rows: Row[];
  };
  name?: { words: string; arabic?: string } & LetterLook;
  /** Film on the panes: rows and the number of the bay. */
  film?: { bay: number; y?: number; size?: Point; rows: Row[] }[];
  seed?: number;
}

/**
 * A glazed front `wide` metres long. `at` is the foot of its middle on the wall,
 * which faces +z after `turn`; nothing reaches behind that wall. Returns the
 * height above which the wall is free again.
 */
export function shopFront(
  m: Model,
  at: Vec,
  turn: number,
  wide: number,
  look: FrontLook = {},
): number {
  const {
    trade = "clothes",
    high = 3.1,
    bay = 1.6,
    frame = "#1c1d1f",
    thick = 0.055,
  } = look;
  const { sill = 0, seed = 1, late = true, shut = 0, arch } = look;
  const transom = look.transom ?? (high > 2.9 && !arch ? 2.4 : 0);
  const room: Room = { ...(ROOMS[trade] as Room), ...look.room };
  const n = Math.max(Math.round(wide / bay), 1);
  const step = wide / n;
  const doors = look.doors ?? [Math.floor(n / 2)];
  const bars = paint(frame, 0.08);
  const [glass, out] = [0.05, 0.13];
  const more = look.board?.high ?? 0;
  m.at(...at, turn, () => {
    m.at(-wide / 2, 0, 0, 0, () => {
      const set = { room, wide, high, seed, late: late ? 1 : 0.1, z: glass };
      const closed = shut ? Math.round(n * shut) : 0;
      for (let i = 0; i < n; i++) {
        const [a, b] = [i * step, (i + 1) * step];
        const door = doors.includes(i);
        const foot = door ? 0.02 : sill;
        if (i >= n - closed) break;
        if (arch) {
          const top = archOf(a + thick, b - thick, high, arch);
          for (let k = 1; k < top.length; k++)
            roomPane(
              m,
              [[(a + b) / 2, foot], [(a + b) / 2, foot], top[k], top[k - 1]],
              set,
            );
          roomPane(
            m,
            [
              [a + thick, foot],
              [(a + b) / 2, foot],
              [(a + b) / 2, foot],
              top[0],
            ],
            set,
          );
          roomPane(
            m,
            [
              [(a + b) / 2, foot],
              [b - thick, foot],
              top[top.length - 1],
              [(a + b) / 2, foot],
            ],
            set,
          );
          rod(
            m,
            [
              [a + thick, foot, 0.06],
              ...top.map(([x, y]): Vec => [x, y, 0.06]),
              [b - thick, foot, 0.06],
            ],
            thick,
            bars,
            4,
          );
        } else
          roomPane(
            m,
            [
              [a, foot],
              [b, foot],
              [b, high],
              [a, high],
            ],
            set,
          );
        if (!door && sill)
          m.box(
            [(a + b) / 2, 0, out / 2 - 0.006],
            [step, sill, out - 0.012],
            paint(frame, 0.1),
          );
        if (door)
          leaf(
            m,
            (a + b) / 2,
            step - thick * 2,
            arch ? 2.2 : transom || high - 0.08,
            bars,
            look.open?.includes(i) ?? false,
          );
      }
      // Bars between the panes, a head and a foot; the glass lies 8 cm behind them.
      const bar = (x: number, y: number, w: number, h: number, inset = 0) =>
        m.box([x, y, out / 2 + 0.005], [w, h, out - inset * 2], bars);
      const end = wide - closed * step;
      const rolls = closed && Math.max(Math.round((closed * step) / 3.2), 1);
      for (let i = 0; i < rolls; i++) {
        const w = (closed * step) / rolls;
        shutter(m, [end + (i + 0.5) * w, 0, 0.01], 0, { w, h: high });
      }
      if (!arch && end) {
        for (let i = 0; i <= n - closed; i++)
          bar(
            Math.min(Math.max(i * step, thick / 2), wide - thick / 2),
            -0.02,
            thick,
            high - 0.05,
          );
        bar(end / 2, high - 0.07, end, 0.07);
        if (transom) bar(end / 2, transom, end - 0.03, 0.05, 0.016);
      }
      for (let i = 0; i < n - closed; i++)
        if (!doors.includes(i))
          bar(
            (i + 0.5) * step,
            sill,
            step - thick * (arch ? 3.6 : 1),
            0.05,
            arch ? 0 : 0.016,
          );
      for (const {
        bay: k,
        y = 1.45,
        size = [step * 0.8, 0.6] as Point,
        rows: list,
      } of look.film ?? [])
        rows(
          m,
          [(k + 0.5) * step, y, glass + 0.013],
          0,
          size,
          list.map((r) => ({ color: "#f4f3ee", ...r })),
          0,
        );
    });
    if (look.board) {
      const {
        high: tall = 0.7,
        color = "#1d1e20",
        lit = false,
        deep = 0.2,
        rows: list,
      } = look.board;
      board(m, [0, high + tall / 2, 0], 0, {
        w: wide,
        h: tall,
        deep,
        color,
        lit,
        rows: list,
      });
    }
    if (look.name) {
      const { words, arabic, ...how } = look.name;
      const { high: tall = 0.42 } = how;
      const z = look.board ? (look.board.deep ?? 0.2) : 0;
      const y = high + (more ? more / 2 : tall);
      const [w, v] = [
        widthOf(words, how),
        arabic ? widthOf(arabic, { ...how, high: tall * 1.05 }) : 0,
      ];
      const gap = arabic ? tall * 1.6 : 0;
      const k = Math.min(1, (wide * 0.92) / (w + v + gap));
      const from = (-(w + v + gap) * k) / 2;
      letters(m, words, [from + (w * k) / 2, y, z], 0, {
        ...how,
        high: tall * k,
      });
      if (arabic)
        letters(m, arabic, [from + (w + gap + v / 2) * k, y, z], 0, {
          ...how,
          high: tall * 1.05 * k,
        });
    }
    if (shut < 1 && room.bright > 0.2) {
      // The window lights the pavement in front of it.
      const parts = Math.max(Math.round(wide / 5), 1);
      for (let i = 0; i < parts; i++)
        pool(
          m,
          [((i + 0.5) / parts - 0.5) * wide, 0, 1.2],
          7,
          warmth(room.tone),
          0.55 * room.bright * (late ? 1 : 0.12),
        );
    }
    shade(m, [0, 0, 0.1], wide, 0.2, 0, { dark: 0.35, rim: 0.2 });
  });
  return high + more;
}

const warmth = (tone: number) =>
  tone < 0.35 ? "#ffc27a" : tone < 0.65 ? "#ffe0b4" : "#eef3ff";

/** Head of an arched pane from left to right, its highest point at `top`. */
function archOf(
  a: number,
  b: number,
  top: number,
  kind: "round" | "pointed",
): Point[] {
  const [r, mid] = [(b - a) / 2, (a + b) / 2];
  const rise = kind === "round" ? r : r * 1.35;
  return Array.from({ length: 9 }, (_, i) => {
    const t = (i / 8) * 2 - 1;
    const y =
      kind === "round" ? Math.cos((t * Math.PI) / 2) : 1 - Math.abs(t) ** 1.75;
    const x = kind === "round" ? Math.sin((t * Math.PI) / 2) : t;
    return [mid + x * r, top - rise + y * rise];
  });
}

/** One or two door leaves with rails and long handles; open ones stand outwards. */
function leaf(
  m: Model,
  x: number,
  wide: number,
  high: number,
  bars: ReturnType<typeof paint>,
  open: boolean,
) {
  const two = wide > 1.15;
  const w = (two ? wide / 2 : wide) - 0.012;
  const steel = metal("#c3c6c8", 0.12);
  for (const s of two ? [-1, 1] : [1]) {
    const hinge = x + (two ? s * wide : -wide) / 2;
    const dir = two ? -s : 1;
    m.at(hinge, 0, open ? 0.12 : 0.1, open ? dir * -1.25 : 0, () => {
      const mid = (dir * w) / 2;
      for (const e of [0.03, w - 0.03])
        m.box([dir * e, 0.02, 0], [0.06, high - 0.03, 0.045], bars);
      m.box([mid, 0.02, 0], [w - 0.12, 0.11, 0.045], bars);
      m.box([mid, high - 0.07, 0], [w - 0.12, 0.06, 0.045], bars);
      const grip = dir * (w - 0.13);
      rod(
        m,
        [
          [grip, 0.75, 0.025],
          [grip, 0.78, 0.075],
          [grip, 1.57, 0.075],
          [grip, 1.6, 0.025],
        ],
        0.014,
        steel,
        5,
      );
    });
  }
  block(m, [x, 0, 0.12], [wide, 0.018, 0.24], metal("#8c9092"));
}

/** Roller shutter with its box; `up` is the share of it that is rolled up. */
export function shutter(
  m: Model,
  at: Vec,
  turn = 0,
  { w = 3, h = 3, up = 0, color = "#b4b7b6" } = {},
) {
  m.at(...at, turn, () => {
    const foot = h * up;
    const slats = louvres(color, 12, 0.1);
    if (up < 0.98)
      faces(m, frontOf(w - 0.08, foot, h - foot - 0.2, 0.03), slats);
    m.box([0, h - 0.24, 0.1], [w, 0.24, 0.2], paint(color, 0.08));
    for (const s of [-1, 1])
      m.box(
        [s * (w / 2 - 0.03), 0, 0.045],
        [0.06, h - 0.24, 0.08],
        paint("#7f8385"),
      );
    if (up < 0.98)
      m.box([0, foot, 0.04], [w - 0.12, 0.07, 0.05], paint("#7f8385"));
  });
}

/** A flat roof over a front, `out` metres deep, with a line of light if `lit`. */
export function canopy(
  m: Model,
  at: Vec,
  turn = 0,
  {
    wide = 4,
    out = 1.4,
    thick = 0.18,
    color = "#2b2c2e",
    under = "#8d8578",
    lit = "#ffd9a0",
    rods = false,
    glass = false,
  } = {},
) {
  m.at(...at, turn, () => {
    if (glass) {
      m.box([0, 0, out / 2], [wide, 0.025, out], metal("#9fb5b2", 0.1));
      for (const s of [-1, 0, 1])
        m.box(
          [s * (wide / 2 - 0.15), -0.06, out / 2 - 0.05],
          [0.05, 0.07, out - 0.1],
          metal(color, 0.08),
        );
    } else {
      m.box([0, 0, out / 2], [wide, thick, out], paint(color, 0.12));
      m.box(
        [0, -0.016, out / 2 - 0.02],
        [wide - 0.12, 0.014, out - 0.16],
        paint(under, 0.5),
      );
    }
    if (lit) {
      m.box([0, -0.03, out - 0.09], [wide - 0.2, 0.012, 0.05], lamp(lit, 1));
      near(m, () => {
        const n = Math.max(Math.round(wide / 1.3), 1);
        for (let i = 0; i < n; i++)
          m.box(
            [((i + 0.5) / n - 0.5) * wide, -0.03, out * 0.5],
            [0.11, 0.012, 0.11],
            lamp(lit, 1),
          );
      });
      pool(m, [0, -at[1] + 0.1, out * 0.6], wide + 3, lit, 0.45);
    }
    if (rods)
      for (const s of [-1, 1])
        rod(
          m,
          [
            [s * (wide / 2 - 0.25), 1.2, 0.02],
            [s * (wide / 2 - 0.25), thick, out - 0.2],
          ],
          0.014,
          metal("#a9adae", 0.1),
          5,
        );
  });
}

/** An awning of cloth that slopes from the wall; stripes in two colours if given. */
export function awning(
  m: Model,
  at: Vec,
  turn = 0,
  {
    wide = 3,
    out = 1.3,
    drop = 0.7,
    flap = 0.24,
    color = "#b3262b",
    stripe = "",
    words = "",
    ink = "#f4f3ee",
    round = false,
    look = {} as LetterLook,
  } = {},
) {
  const n = stripe
    ? Math.max(Math.round(wide / 0.22), 3)
    : Math.max(Math.round(wide / 1.2), 1);
  const line: Point[] = round
    ? [
        [0, 0.02],
        [-drop * 0.12, out * 0.45],
        [-drop * 0.48, out * 0.85],
        [-drop, out],
      ]
    : [
        [0, 0.02],
        [-drop, out],
      ];
  m.at(...at, turn, () => {
    const cloth: [Vec[], Vec[]] = [[], []];
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i / n - 0.5) * wide, ((i + 1) / n - 0.5) * wide];
      const to = cloth[stripe ? i % 2 : 0];
      for (let k = 1; k < line.length; k++) {
        const [[y1, z1], [y0, z0]] = [line[k - 1], line[k]];
        to.push([a, y0, z0], [b, y0, z0], [b, y1, z1], [a, y1, z1]);
      }
      to.push(
        [a, -drop - flap, out + 0.004],
        [b, -drop - flap, out + 0.004],
        [b, -drop, out],
        [a, -drop, out],
      );
    }
    faces(m, cloth[0], fabric(color, 0.3));
    if (stripe) faces(m, cloth[1], fabric(stripe, 0.3));
    // Cheeks at both ends, and the frame that holds the cloth.
    const ends: Vec[] = [];
    for (const s of [-1, 1]) {
      const x = (s * wide) / 2;
      const p = line.map(([y, z]): Vec => [x, y, z]);
      for (let k = 1; k < p.length; k++)
        ends.push(
          ...(s > 0
            ? [[x, -drop, 0.02] as Vec, [x, -drop, 0.02] as Vec, p[k], p[k - 1]]
            : [
                [x, -drop, 0.02] as Vec,
                [x, -drop, 0.02] as Vec,
                p[k - 1],
                p[k],
              ]),
        );
    }
    faces(m, ends, fabric(color, 0.3));
    for (const s of [-1, 1])
      rod(
        m,
        [
          [s * (wide / 2 - 0.03), -drop - 0.02, 0.02],
          [s * (wide / 2 - 0.03), -drop - 0.02, out],
        ],
        0.014,
        metal("#a9adae"),
        4,
      );
    if (words) {
      const high = flap * 0.55;
      letters(m, words, [0, -drop - flap / 2, out + 0.004], 0, {
        high,
        color: ink,
        font: "bold",
        ...look,
        wide: Math.min(
          widthOf(words, { high, font: "bold", ...look }),
          wide * 0.92,
        ),
      });
    }
  });
}
