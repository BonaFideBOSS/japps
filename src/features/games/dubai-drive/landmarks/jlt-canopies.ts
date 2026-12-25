// Solar roofs over the parking rows of the raised decks of Jumeirah Lakes
// Towers, and the locks and bollards that stand between the cars. Everything is
// drawn in the deck's own axes with y = 0 on its surface.
import { type Deck, hasLanes, onDeck, rampAt } from "../decks";
import { type Bay, deckBays } from "../parking";
import { type Model, metal, oval, paint, panels, type Vec } from "./coat";
import type { Point } from "./kit";

const STEEL = paint("#5f6965", 0.05);
const TRAY = metal("#b9b8b0");
const RIM = metal("#c6c9c8");
const RAIL = metal("#aeb0ac");
const CELLS = panels("#11151f", 1.13, 2.2);
/** Undersides are dark: black panels between steel purlins. */
const BACK = paint("#34373a", 0.04);
const SHEETS = paint("#eceae4", 0.05);
const PAD = paint("#b6b0a4");
const DARK = paint("#2c2c2b");
const YELLOW = paint("#e8b51c", 0.1);
const WORN = paint("#d8d2c0");

/** One row of spaces side by side, or two rows nose to nose. */
interface Row {
  /** Axis the noses lie along, below half a turn, and which way they point. */
  turn: number;
  way: 1 | -1;
  /** Where the noses end along that axis, and the row's reach across it. */
  nose: number;
  from: number;
  to: number;
  /** Lines between the spaces. */
  marks: number[];
}

/** One flat tilted roof; `z` runs from the posts towards the low side. */
export interface Canopy {
  x: number;
  z: number;
  turn: number;
  /** Half its length along the row. */
  half: number;
  /** How far it reaches from the posts to the high and to the low side. */
  high: number;
  low: number;
  /** Places of the posts along the row. */
  posts: number[];
}

const BAY = 2.5;
const LONG = 5;
const THICK = 0.14;
/** Undersides at the low and the high edge. */
const [LOW, HIGH] = [2.6, 3.6];

const spot = (turn: number, along: number, across: number): Point => [
  along * Math.sin(turn) + across * Math.cos(turn),
  along * Math.cos(turn) - across * Math.sin(turn),
];

/** Tall lamps between the ends of the double rows, planted by jlt-decks.ts. */
export function poles(deck: Deck): Point[] {
  if (!hasLanes(deck))
    return [40, 74, 108].flatMap((z): Point[] => [
      [-62.4, z],
      ...(z < 60 ? [[62.4, z] as Point] : []),
    ]);
  return [-1, 1].flatMap((s): Point[] => {
    const aisle = deck.aisles[s < 0 ? 0 : 1];
    return [
      [s * (aisle + 4.5), 34.75],
      [s * (aisle + 4.5), 52.9],
    ];
  });
}

/** Spaces with a roof, of one kind: solar panels or plain white sheets. */
const shaded = (deck: Deck, kind: number) =>
  deckBays(deck).filter((_, i) => deck.roofed[i] === kind);

function rows(bays: Bay[]) {
  const lines = new Map<string, { row: Row; at: number[] }>();
  for (const { x, z, turn: t } of bays) {
    const whole = ((t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const way = whole < Math.PI - 0.01 ? 1 : -1;
    const turn = way > 0 ? whole : whole - Math.PI;
    const [s, c] = [Math.sin(turn), Math.cos(turn)];
    const nose = x * s + z * c + (way * LONG) / 2;
    const key = [Math.round(turn * 30), way, Math.round(nose * 2)].join();
    const line = lines.get(key) ?? {
      row: { turn, way, nose, from: 0, to: 0, marks: [] },
      at: [],
    };
    line.at.push(x * c - z * s);
    lines.set(key, line);
  }
  const out: Row[] = [];
  for (const { row, at } of lines.values()) {
    at.sort((a, b) => a - b);
    let first = 0;
    at.forEach((v, i) => {
      if (at[i + 1] - v < BAY + 0.6) return;
      const own = at.slice(first, i + 1);
      first = i + 1;
      const marks = [own[0] - BAY / 2, ...own.map((a) => a + BAY / 2)];
      out.push({ ...row, from: marks[0], to: marks[marks.length - 1], marks });
    });
  }
  return out;
}

const overlap = (a: Row, b: Row) =>
  Math.min(a.to, b.to) - Math.max(a.from, b.from);

/** Corners of a roof, grown by `d` metres. */
export const corners = (
  { x, z, turn, half, high, low }: Canopy,
  d = 0,
): Point[] =>
  [
    [-high - d, -half - d],
    [-high - d, half + d],
    [low + d, half + d],
    [low + d, -half - d],
  ].map(([a, b]) => {
    const [u, v] = spot(turn, a, b);
    return [x + u, z + v];
  });

/** Whether two four-cornered plans share any ground. */
function meet(p: Point[], q: Point[]) {
  for (const ring of [p, q])
    for (const i of [0, 1]) {
      const [a, b] = [ring[i], ring[i + 1]];
      const [nx, nz] = [b[1] - a[1], a[0] - b[0]];
      const on = (r: Point[]) => r.map(([x, z]) => x * nx + z * nz);
      const [u, v] = [on(p), on(q)];
      if (Math.max(...u) <= Math.min(...v)) return false;
      if (Math.max(...v) <= Math.min(...u)) return false;
    }
  return true;
}

const around = (x0: number, z0: number, x1: number, z1: number): Point[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

const ground = ({ x, z, turn, width, length }: Bay, d = 0): Point[] =>
  corners(
    {
      x,
      z,
      turn,
      half: width / 2,
      high: length / 2,
      low: length / 2,
      posts: [],
    },
    d,
  );

/** Every roof of one kind on a deck and where its posts stand. */
export function roofs(deck: Deck, kind = 1): Canopy[] {
  const done: Canopy[] = [];
  const all = deckBays(deck);
  const stand = poles(deck);
  const towers = deck.towers.map(({ box: [x0, z0, x1, z1] }) =>
    around(x0 - 0.5, z0 - 0.5, x1 + 0.5, z1 + 0.5),
  );
  // The ramp and its walls.
  towers.push(
    around(
      -deck.half[0] - 0.2,
      rampAt(deck) - 1,
      deck.half[1] + 0.2,
      deck.foot + 9,
    ),
  );

  const free = (roof: Canopy) => {
    const plan = corners(roof);
    return (
      plan.every(([x, z]) => onDeck(deck, x, z)) &&
      !towers.some((t) => meet(plan, t)) &&
      !done.some((o) => meet(plan, corners(o, 0.05)))
    );
  };
  /** A post keeps off spaces, lamps and the wall around the deck. */
  const clear = (x: number, z: number) =>
    !all.some((b) =>
      meet(around(x - 0.02, z - 0.02, x + 0.02, z + 0.02), ground(b, -0.03)),
    ) &&
    stand.every(([u, v]) => Math.hypot(u - x, v - z) > 0.6) &&
    [0, 1, 2, 3].every((i) => {
      const [u, v] = spot((i * Math.PI) / 2 + deck.turn, 0.34, 0);
      return onDeck(deck, x + u, z + v);
    });

  /** Roof a stretch of a row; `back` and `front` lie on either side of `at`. */
  const cover = (
    turn: number,
    at: number,
    back: number,
    front: number,
    from: number,
    to: number,
    marks: number[],
    /** Spaces that may stay open at the ends to make the rest fit. */
    trim = 0,
  ): boolean => {
    // Lamps stand in a gap between two roofs.
    for (const [x, z] of stand) {
      const a = x * Math.sin(turn) + z * Math.cos(turn) - at;
      const b = x * Math.cos(turn) - z * Math.sin(turn);
      if (a < -back - 0.4 || a > front + 0.4) continue;
      if (b < from - 0.45 || b > to + 0.45) continue;
      const one = cover(turn, at, back, front, from, b - 0.5, marks, 2);
      return cover(turn, at, back, front, b + 0.5, to, marks, 2) || one;
    }
    if (to - from < 2 * BAY - 0.9) return false;
    // Panels lean to the south: that side of the roof is the low one.
    const south =
      Math.cos(turn) * Math.cos(deck.turn) -
        Math.sin(turn) * Math.sin(deck.turn) >
      0;
    const middle = (from + to) / 2;
    const [x, z] = spot(turn, at, middle);
    const roof: Canopy = {
      x,
      z,
      turn: south ? turn : turn + Math.PI,
      half: (to - from) / 2,
      high: south ? back : front,
      low: south ? front : back,
      posts: [],
    };
    if (!free(roof)) {
      if (!trim) return false;
      const [p, q] = [from + BAY, to - BAY];
      return (
        cover(turn, at, back, front, from, q, marks, trim - 1) ||
        cover(turn, at, back, front, p, to, marks, trim - 1)
      );
    }
    const good = marks.filter((b) => {
      if (b < from + 0.05 || b > to - 0.05) return false;
      const [u, v] = spot(turn, at, b);
      return clear(u, v);
    });
    if (good.length < 2 || good[good.length - 1] - good[0] < (to - from) * 0.45)
      return false;
    // At most three spaces from one post to the next.
    const chosen = [good[0]];
    const last = good[good.length - 1];
    while (chosen[chosen.length - 1] < last) {
      const p = chosen[chosen.length - 1];
      const left = Math.ceil((last - p) / (3 * BAY) - 0.02);
      const goal = p + (last - p) / left;
      const next = good
        .filter((b) => b > p + 0.1)
        .reduce((a, b) => (Math.abs(b - goal) < Math.abs(a - goal) ? b : a));
      chosen.push(next);
    }
    roof.posts = chosen.map((b) => (south ? b - middle : middle - b));
    done.push(roof);
    return true;
  };

  const list = rows(shaded(deck, kind)).sort(
    (a, b) => b.to - b.from - (a.to - a.from),
  );
  const used = new Set<Row>();
  for (const a of list) {
    if (used.has(a)) continue;
    const b = list.find((o) => {
      const gap = (o.nose - a.nose) * a.way;
      return (
        !used.has(o) &&
        o.way !== a.way &&
        Math.abs(o.turn - a.turn) < 0.03 &&
        gap > -0.15 &&
        gap < 2.6 &&
        overlap(a, o) > 2 * BAY
      );
    });
    if (!b) continue;
    const reach = LONG + Math.abs(b.nose - a.nose) / 2 + 0.2;
    const at = (a.nose + b.nose) / 2;
    const wide = [Math.min(a.from, b.from), Math.max(a.to, b.to)];
    const both = [Math.max(a.from, b.from), Math.min(a.to, b.to)];
    const marks = [
      ...new Set([
        ...a.marks,
        ...b.marks.filter((m) => m < a.from || m > a.to),
      ]),
    ].sort((p, q) => p - q);
    // The longest stretch that keeps clear of everything around it.
    const tries = [
      [wide[0] - 0.3, wide[1] + 0.3],
      [wide[0], wide[1]],
      [wide[0], both[1]],
      [both[0], wide[1]],
      [both[0], both[1]],
    ].sort((p, q) => q[1] - q[0] - (p[1] - p[0]));
    if (tries.some(([p, q]) => cover(a.turn, at, reach, reach, p, q, marks))) {
      used.add(a);
      used.add(b);
    }
  }
  for (const a of list) {
    if (used.has(a)) continue;
    const n = a.marks.length;
    const tried = () => {
      for (let cut = 0; n - cut > 3; cut++)
        for (let k = 0; k <= cut; k++)
          for (const [post, over] of [
            [0.5, 0.45],
            [0.3, 0.1],
            [0.13, 0.05],
          ])
            for (const side of [0.3, 0]) {
              const marks = a.marks.slice(k, n - cut + k);
              const tail = LONG + post + 0.2;
              const [back, front] = a.way > 0 ? [tail, over] : [over, tail];
              if (
                cover(
                  a.turn,
                  a.nose + a.way * post,
                  back,
                  front,
                  marks[0] - side,
                  marks[marks.length - 1] + side,
                  marks,
                )
              )
                return;
            }
    };
    tried();
  }
  return done;
}

function roof(
  m: Model,
  { x, z, turn, half, high, low, posts }: Canopy,
  solar: boolean,
) {
  const wide = high + low;
  // Shorter roofs over a single row climb less.
  const climb = Math.min(HIGH - LOW, wide * 0.13);
  const base = (LOW + HIGH - climb) / 2;
  const fall = climb / wide;
  const tilt = Math.atan(fall);
  const at = (v: number) => base + (low - v) * fall;
  /** Lengthwise bar under the panels, `down` metres below them. */
  const along = (v: number, down: number, w: number, h: number, f = STEEL) =>
    m.box([0, at(v) - down - h, v], [half * 2, h, w], f, 0, tilt);

  m.at(x, 0, z, turn, () => {
    const face = (lift: number, finish: typeof CELLS) =>
      m.sheet(
        1,
        1,
        (u, v): Vec => {
          const q = low - v * wide;
          return [(u * 2 - 1) * half, at(q) + lift, q];
        },
        finish,
        [half * 2, wide],
      );
    face(0.05, solar ? CELLS : SHEETS);
    m.sheet(
      1,
      1,
      (u, v): Vec => {
        const q = v * wide - high;
        return [(u * 2 - 1) * half, at(q), q];
      },
      BACK,
      [half * 2, wide],
    );
    // Aluminium frame all around.
    const ring: Vec[] = [
      [-half, at(-high), -high],
      [half, at(-high), -high],
      [half, at(low), low],
      [-half, at(low), low],
      [-half, at(-high), -high],
    ];
    for (let i = 0; i < 4; i++)
      m.sheet(
        1,
        1,
        (u, v): Vec => {
          const [a, b] = [ring[i], ring[i + 1]];
          return [
            a[0] + (b[0] - a[0]) * u,
            a[1] + (b[1] - a[1]) * u + v * 0.055 - 0.01,
            a[2] + (b[2] - a[2]) * u,
          ];
        },
        RIM,
        [1, 1],
      );

    for (const p of posts) {
      const top = at(0) - 0.34;
      m.sheet(
        8,
        1,
        (u, v): Vec => {
          const a = -u * Math.PI * 2;
          return [p + Math.cos(a) * THICK, v * top, Math.sin(a) * THICK];
        },
        STEEL,
      );
      // Sloping beam, and two arms that reach up to it from the post.
      const [a, b] = [-high + 0.35, low - 0.35];
      const mid = (a + b) / 2;
      m.box([p, at(mid) - 0.34, mid], [0.13, 0.18, b - a], STEEL, 0, tilt);
      for (const s of [-1, 1]) {
        const v = s * Math.min(1.25, s < 0 ? high - 0.15 : low - 0.15);
        if (Math.abs(v) < 0.5) continue;
        const from = top - 0.62;
        const rise = at(v) - 0.42 - from;
        m.box(
          [p, from + rise / 2, v / 2],
          [0.16, 0.2, Math.hypot(v, rise)],
          STEEL,
          0,
          Math.atan2(-rise * s, Math.abs(v)),
        );
      }
    }

    const was = m.fine;
    m.fine = true;
    for (const p of posts) {
      // The pad is as high as the kerbs, so it also fits where paving starts.
      m.box([p, -0.02, 0], [0.5, 0.15, 0.5], PAD);
      m.box([p, 0.13, 0], [0.4, 0.025, 0.4], STEEL);
      m.blade([p, 0.15, 0], 0.38, 0.16, 0, STEEL);
      // Conduit up one side of the post.
      m.box([p + THICK + 0.03, 0.14, 0], [0.07, at(0) - 0.6, 0.05], TRAY);
    }
    const beams = Math.max(Math.round(wide / 1.15), 4);
    for (let i = 0; i < beams; i++)
      along(-high + 0.25 + ((wide - 0.5) * i) / (beams - 1), 0.02, 0.07, 0.14);
    if (!solar) {
      m.fine = was;
      return;
    }
    along(-high * 0.55, 0.17, 0.2, 0.06, TRAY);
    // Seams between the panels: rails below, a pale line above.
    const n = Math.max(Math.round((half * 2) / 1.13), 1);
    const deep = Math.max(Math.round(wide / 2.2), 1);
    const line = (a: Vec, b: Vec, w: Vec) =>
      m.sheet(
        1,
        1,
        (u, v): Vec =>
          [0, 1, 2].map(
            (k) => a[k] + (b[k] - a[k]) * u + w[k] * (v - 0.5),
          ) as Vec,
        RIM,
        [1, 1],
      );
    for (let i = 1; i < n; i++) {
      const u = -half + (i / n) * half * 2;
      line(
        [u, at(-high) + 0.056, -high],
        [u, at(low) + 0.056, low],
        [0.032, 0, 0],
      );
      const mid = (low - high) / 2;
      m.box(
        [u, at(mid) - 0.04, mid],
        [0.045, 0.035, wide - 0.1],
        RAIL,
        0,
        tilt,
      );
    }
    for (let i = 1; i < deep; i++) {
      const v = -high + (i / deep) * wide;
      line([half, at(v) + 0.057, v], [-half, at(v) + 0.057, v], [0, 0, 0.032]);
    }
    // Dark connection boxes on the backs of the panels.
    for (let i = 0; i < n; i++)
      for (let k = 0; k < deep; k++) {
        const u = -half + ((i + 0.5) / n) * half * 2;
        const v = -high + ((k + 0.3) / deep) * wide;
        m.sheet(
          1,
          1,
          (a, b): Vec => {
            const q = v + (b - 0.5) * 0.09;
            return [u + (a - 0.5) * 0.3, at(q) - 0.012, q];
          },
          DARK,
          [1, 1],
        );
      }
    m.fine = was;
  });
}

/** Roofs over the rows of parking spaces that have one. */
export function canopies(m: Model, deck: Deck) {
  for (const r of roofs(deck)) roof(m, r, true);
  for (const r of roofs(deck, 2)) roof(m, r, false);
}

/** Folding lock in a space: a hoop on a round foot, up or lying down. */
function lock(m: Model, bay: Bay, kind: number) {
  const back = 1.25 - bay.length / 2;
  m.at(bay.x, 0, bay.z, bay.turn, () => {
    m.tower(
      [
        { y: 0, p: oval(0.24, 0.24, 10).map(([a, b]) => [a, b + back]) },
        { y: 0.06, p: oval(0.2, 0.2, 10).map(([a, b]) => [a, b + back]) },
      ],
      DARK,
      DARK,
    );
    const flat = kind === 2;
    const finish = kind ? WORN : YELLOW;
    // A flat band bent into an arch.
    const point = (u: number, r: number): [number, number] => {
      const a = u * Math.PI;
      return [Math.cos(a) * r, 0.1 + Math.sin(a) * r * 1.3];
    };
    for (const [r0, r1, d0, d1] of [
      [0.23, 0.23, -0.03, 0.03],
      [0.19, 0.19, 0.03, -0.03],
      [0.19, 0.23, -0.03, -0.03],
      [0.23, 0.19, 0.03, 0.03],
    ])
      m.sheet(
        7,
        1,
        (u, v): Vec => {
          const [x, y] = point(u, v ? r1 : r0);
          const d = v ? d1 : d0;
          return flat ? [x, 0.07 + d, back + 0.12 - y] : [x, y, back + d];
        },
        finish,
        [1, 1],
      );
  });
}

/** White post with an orange band. */
function post(m: Model, x: number, z: number) {
  const tube = (r: number, y0: number, y1: number, hex: string) =>
    m.sheet(
      7,
      1,
      (u, v): Vec => {
        const a = -u * Math.PI * 2;
        return [x + Math.cos(a) * r, y0 + (y1 - y0) * v, z + Math.sin(a) * r];
      },
      paint(hex, 0.15),
    );
  tube(0.06, 0, 1.05, "#ece8de");
  tube(0.064, 0.84, 0.97, "#e2622a");
  m.plate(
    { y: 1.05, p: oval(0.06, 0.06, 7).map(([a, b]) => [a + x, b + z]) },
    paint("#e2622a"),
  );
}

/** Locks in some of the spaces, and posts around each car park's barrier. */
export function bayFurniture(m: Model, deck: Deck) {
  const was = m.fine;
  m.fine = true;
  deckBays(deck).forEach((bay, i) => {
    // The same spaces every time, about one in four.
    const h =
      (Math.imul(i + deck.name.charCodeAt(0) * 131, 2654435761) >>> 0) /
      2 ** 32;
    if (h < 0.25) lock(m, bay, h < 0.15 ? 0 : h < 0.18 ? 1 : 2);
  });
  if (hasLanes(deck))
    for (const s of [-1, 1]) {
      const x = s * (deck.aisles[s < 0 ? 0 : 1] - 4.4);
      for (const [a, z] of [
        [-0.5, 36.1],
        [-1.9, 36],
        [-3.2, 35.8],
      ])
        if (onDeck(deck, x + s * a, z)) post(m, x + s * a, z);
    }
  m.fine = was;
}
