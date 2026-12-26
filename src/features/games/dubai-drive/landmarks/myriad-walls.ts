// Fronts of The Myriad Dubai: grey and cream render with narrow windows in
// staggered pairs between ochre strips. Every front is drawn as seen from
// outside: x to the right, y up, z towards you. Sizes were measured on
// straightened aerial photographs.
import { type Finish, facade, type Model, metal, paint } from "./coat";
import { Faces } from "./jlt-kit";
import type { Point } from "./kit";

/** From floor to floor, and how far the storeys sit above whole multiples. */
export const FLOOR = 3.4;
export const LIFT = 1.2;
/** Courtyards and terraces lie this high over the street. */
export const DECK = 1.5;

export const GREY = paint("#6b6e74", 0.14);
export const DARK = paint("#55585e", 0.12);
export const CREAM = paint("#d4cdbe", 0.24);
export const WHITE = paint("#d1d0cb", 0.24);
export const OCHRE = paint("#bf8238", 0.24);
export const FRAME = paint("#24272b");
const SHADOW = paint("#1b1c1f");

/** Rooms behind the windows, one to every CELL of the sheet's own metres. */
const CELL = 1.8;
const ROOMS = facade("#24272b", "#34424e", {
  pane: CELL,
  storey: FLOOR,
  band: 0,
  pier: 0,
  depth: 0,
});
const CURTAIN = facade("#1f2225", "#3d5563", {
  pane: 1.35,
  storey: 4.55,
  band: 0.02,
  pier: 0.06,
  depth: 0.06,
});

export type Paint = "grey" | "cream" | "white" | "dark";
const PAINTS: Record<Paint, Finish> = {
  grey: GREY,
  cream: CREAM,
  white: WHITE,
  dark: DARK,
};

/** The right end of a front, however long it is. */
export const END = 1e6;

type Range = [number, number];
const flat = (f: Faces, [x0, x1]: Range, [y0, y1]: Range, z: number) =>
  x1 - x0 > 0.01 && f.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);

/** One part of a front between two floors; floor 0 is the base storey. */
export interface Zone {
  /** Metres along the front, from the right end where they are negative. */
  x?: Range;
  floors: Range;
  look: "plain" | "pairs" | "rows" | "top" | "yard" | "street" | "glazed";
  paint?: Paint;
  /** Metres it stands out from the wall. */
  out?: number;
  /** Metres it goes on above its last floor. */
  cap?: number;
  /** Where the base storey starts, in metres over the street. */
  foot?: number;
  /** Metres from window to window, and how wide a window is. */
  pitch?: number;
  wide?: number;
  /** Bare metres before the first and after the last window. */
  bare?: Range;
  /** Windows left out: column, floor. */
  skip?: (column: number, floor: number) => boolean;
  /** Turns which of the two strips beside a window is the wide one. */
  turn?: boolean;
}

/** Works on a front from `a` to `b`, listed left to right from outside. */
export function on(
  m: Model,
  [ax, az]: Point,
  [bx, bz]: Point,
  build: (long: number) => void,
) {
  const long = Math.hypot(bx - ax, bz - az);
  m.at(ax, LIFT, az, Math.atan2(az - bz, bx - ax), () => build(long));
}

/** Everything of one paint on the front in hand, flushed as one piece. */
class Paints {
  private lists = new Map<Finish, Faces>();
  of(finish: Finish) {
    const f = this.lists.get(finish) ?? new Faces();
    this.lists.set(finish, f);
    return f;
  }
  into(m: Model) {
    for (const [finish, f] of this.lists) f.into(m, finish);
  }
}

const INSET = 0.22;

interface Hole {
  x: number;
  y: Range;
}

/** Sides and transom of every window, seen from close by. */
function reveals(m: Model, holes: Hole[], wide: number, z: number) {
  const rim = new Faces();
  const bars = new Faces();
  for (const { x, y } of holes) {
    const [a, b] = [x - wide / 2, x + wide / 2];
    const back = z - INSET;
    rim.quad([a, y[0], back], [a, y[0], z], [a, y[1], z], [a, y[1], back]);
    rim.quad([b, y[0], z], [b, y[0], back], [b, y[1], back], [b, y[1], z]);
    const t = y[0] + (y[1] - y[0]) * 0.42;
    flat(bars, [a, b], [t, t + 0.09], back + 0.05);
  }
  m.fine = true;
  rim.into(m, DARK);
  bars.into(m, FRAME);
  m.fine = false;
}

/** Draws the zones of one front. */
export function front(m: Model, a: Point, b: Point, zones: Zone[]) {
  on(m, a, b, (long) => {
    for (const zone of zones) draw(m, long, zone);
  });
}

function draw(m: Model, long: number, zone: Zone) {
  const { floors, look, out = 0, cap = 0, foot = 0, turn = false } = zone;
  const side = (v: number) => (v === END ? long : v < 0 ? long + v : v);
  const [x0, x1] = zone.x ? [side(zone.x[0]), side(zone.x[1])] : [0, long];
  const y0 = floors[0] ? floors[0] * FLOOR : foot - LIFT;
  const roof = (floors[1] + 1) * FLOOR;
  const y1 = roof + cap;
  const main = PAINTS[zone.paint ?? "grey"];
  const p = new Paints();
  const wall = p.of(main);
  if (out) {
    // Edges of a panel that stands out from the wall behind.
    wall.quad([x0, y0, 0], [x0, y0, out], [x0, y1, out], [x0, y1, 0]);
    wall.quad([x1, y0, out], [x1, y0, 0], [x1, y1, 0], [x1, y1, out]);
    wall.quad([x0, y1, out], [x1, y1, out], [x1, y1, 0], [x0, y1, 0]);
    wall.quad([x0, y0, 0], [x1, y0, 0], [x1, y0, out], [x0, y0, out]);
  }
  if (look === "plain") {
    flat(wall, [x0, x1], [y0, y1], out);
    p.into(m);
    return;
  }
  if (look === "street" || look === "glazed") {
    glazing(m, p, long, [x0, x1], [y0, roof], look, floors);
    // The parapet above.
    if (cap) {
      flat(p.of(GREY), [x0, x1], [roof + 0.1, y1], 0);
    }
    p.into(m);
    return;
  }
  const { pitch = 2.7, wide = look === "rows" ? 1.1 : 0.94 } = zone;
  const bare = zone.bare ?? [0, 0];
  const n = Math.max(Math.floor((x1 - x0 - bare[0] - bare[1]) / pitch), 1);
  const first = x0 + bare[0] + (x1 - x0 - bare[0] - bare[1] - n * pitch) / 2;
  const at = (i: number) => first + (i + 0.5) * pitch;
  const holes: Hole[] = [];
  const ochre = p.of(OCHRE);
  const half = wide / 2;

  /** One band of windows; `strips` puts ochre beside them. */
  const band = (
    rows: Range[],
    from: number,
    to: number,
    strips: "wide" | "slim" | null,
    left: boolean,
    floor: number,
    lean = 0,
  ) => {
    const low = rows[0][0];
    const high = rows[rows.length - 1][1];
    flat(wall, [x0, x1], [from, low], out);
    flat(wall, [x0, x1], [high, to], out);
    let last = x0;
    for (let i = 0; i < n; i++) {
      const x = at(i) + (i % 2 ? -lean : lean);
      if (zone.skip?.(i, floor)) continue;
      const [a, b] = [x - half, x + half];
      const marks: Range[] = [];
      if (strips === "wide")
        marks.push(
          ...((left
            ? [
                [a - 0.6, a - 0.16],
                [b, b + 0.26],
              ]
            : [
                [a - 0.26, a],
                [b + 0.16, b + 0.6],
              ]) as Range[]),
        );
      else if (strips === "slim")
        marks.push(left ? [a - 0.4, a] : [b, b + 0.4]);
      let edge = last;
      for (const [u, v] of marks.filter(([u]) => u < x)) {
        flat(wall, [edge, u], [low, high], out);
        flat(ochre, [u, v], [low, high], out);
        edge = v;
      }
      flat(wall, [edge, a], [low, high], out);
      last = b;
      for (const [u, v] of marks.filter(([u]) => u > x)) {
        flat(wall, [last, u], [low, high], out);
        flat(ochre, [u, v], [low, high], out);
        last = v;
      }
      rows.forEach((y, k) => {
        holes.push({ x, y });
        if (k) flat(wall, [a, b], [rows[k - 1][1], y[0]], out);
      });
    }
    flat(wall, [last, x1], [low, high], out);
  };

  for (let k = floors[0]; k <= floors[1]; k++) {
    const y = k * FLOOR;
    const top = k === floors[1] ? y1 : y + FLOOR;
    if (k === 0) {
      const sill = foot - LIFT + 0.35;
      band([[sill, 3]], y0, top, "slim", !turn, 0);
      // Cars stand below, behind the base storey.
      if (foot > 1) flat(p.of(SHADOW), [x0, x1], [-LIFT - 0.05, y0], out - 0.9);
    } else if (look === "top" || look === "yard")
      band([[y + 0.55, y + 2.95]], y, top, "slim", turn, k);
    else if (look === "rows")
      band([[y + 0.55, y + 2.8]], y, top, null, false, k, 0.17);
    else {
      // Two storeys share their strips, which change sides from pair to pair.
      const pair = k < floors[1] && (k - floors[0]) % 2 === 0;
      const rows: Range[] = [[y + 0.35, y + 3.05]];
      if (pair) rows.push([y + FLOOR + 0.25, y + FLOOR + 3]);
      const upper = (k - floors[0]) % 4 > 1;
      const end = k + (pair ? 1 : 0) === floors[1];
      band(
        rows,
        y,
        end ? y1 : y + FLOOR * (pair ? 2 : 1),
        "wide",
        upper !== turn,
        k,
      );
      if (pair) k++;
    }
  }
  p.into(m);
  // One sheet of rooms lies behind all the openings, one room to a window.
  const from = floors[0] * FLOOR;
  m.sheet(
    1,
    1,
    (u, v) => [first + n * pitch * u, from + (roof - from) * v, out - INSET],
    ROOMS,
    [n * CELL, roof - from],
  );
  reveals(m, holes, wide, out);
}

/** How far the glass of a corner bay lies back. */
const DEEP = 0.5;

/** Dark curtain wall: the lobby along the street, or the lit corner bay. */
function glazing(
  m: Model,
  p: Paints,
  long: number,
  [x0, x1]: Range,
  [y0, y1]: Range,
  look: "street" | "glazed",
  floors: Range,
) {
  const bars = p.of(FRAME);
  const sheet = (y: Range, storeys: number, z: number, [a, b]: Range) => {
    const n = Math.max(Math.round((b - a) / 1.35), 1);
    m.sheet(
      1,
      1,
      (u, v) => [a + (b - a) * u, y[0] + (y[1] - y[0]) * v, z],
      CURTAIN,
      [n * 1.35, storeys * 4.55],
    );
    return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  };
  if (look === "street") {
    const xs = sheet([y0, y1], 1, -0.25, [x0, x1]);
    const t = y0 + (y1 - y0) * 0.68;
    flat(bars, [x0, x1], [t, t + 0.09], -0.18);
    flat(bars, [x0, x1], [y1 - 0.35, y1], -0.16);
    flat(bars, [x0, x1], [y0, y0 + 0.12], -0.16);
    m.fine = true;
    new Faces().posts(xs, y0, y1, -0.17, 0.08).into(m, FRAME);
    m.fine = false;
    return;
  }
  const count = floors[1] - floors[0] + 1;
  const grey = p.of(GREY);
  // At a corner of the block two panes meet; elsewhere the bay has cheeks.
  const free = [x0 < 0.1, x1 > long - 0.1];
  const [a0, a1] = [x0 + (free[0] ? DEEP : 0), x1 - (free[1] ? DEEP : 0)];
  const xs = sheet([y0 + 0.55, y1 + 0.1], count, -DEEP, [a0, a1]);
  // Underside of what lies above, before the glass.
  grey.quad(
    [x0, y1 + 0.1, -DEEP],
    [x1, y1 + 0.1, -DEEP],
    [x1, y1 + 0.1, 0],
    [x0, y1 + 0.1, 0],
  );
  if (!free[0])
    grey.quad(
      [x0, y0, 0],
      [x0, y0, -DEEP],
      [x0, y1 + 0.1, -DEEP],
      [x0, y1 + 0.1, 0],
    );
  if (!free[1])
    grey.quad(
      [x1, y0, -DEEP],
      [x1, y0, 0],
      [x1, y1 + 0.1, 0],
      [x1, y1 + 0.1, -DEEP],
    );
  for (let k = floors[0]; k <= floors[1]; k++) {
    const y = k * FLOOR;
    // Floor edges: a grey beam before every slab.
    const [a, b] = [k === floors[0] ? y : y + 0.3, y + 0.85];
    flat(grey, [x0, x1], [a, b], 0);
    grey.quad([x0, b, 0], [x1, b, 0], [x1, b, -DEEP], [x0, b, -DEEP]);
    grey.quad([x0, a, -DEEP], [x1, a, -DEEP], [x1, a, 0], [x0, a, 0]);
    const t = y + 0.85 + (FLOOR - 0.55) * 0.42;
    flat(bars, [a0, a1], [t, t + 0.09], -0.42);
  }
  m.fine = true;
  new Faces().posts(xs, y0 + 0.8, y1 + 0.1, -0.42, 0.09).into(m, FRAME);
  m.fine = false;
}

/** The perforated metal screen that hangs before the windows. */
export function screen(m: Model, [x0, x1]: Range, [y0, y1]: Range, z: number) {
  const mid: [number, number, number] = [(x0 + x1) / 2, y0, z - 0.09];
  m.box(mid, [x1 - x0, y1 - y0, 0.12], metal("#3a3c42"));
  const f = new Faces();
  const step = 0.48;
  const [nx, ny] = [
    Math.floor((x1 - x0 - 0.3) / step),
    Math.floor((y1 - y0 - 0.3) / step),
  ];
  for (let i = 0; i <= nx; i++)
    for (let j = 0; j <= ny; j++) {
      // The holes are larger in crossing bands, small between them.
      const r = i % 9 < 6 && j % 8 < 5 ? 0.09 : 0.05;
      const [x, y] = [x0 + 0.2 + i * step, y0 + 0.2 + j * step];
      flat(f, [x - r, x + r], [y - r, y + r], z);
    }
  m.fine = true;
  f.into(m, paint("#8d8f92", 0.3));
  // Arms that hold it off the wall.
  for (const x of [x0 + 0.5, x1 - 0.5])
    for (const y of [y0 + 0.4, y1 - 0.5])
      m.box([x, y, z - 0.35], [0.1, 0.1, 0.5], FRAME);
  m.fine = false;
}
