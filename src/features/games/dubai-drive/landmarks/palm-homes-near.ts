// What shows of a villa of Palm Jumeirah within 200 m: frames round windows and doors,
// eaves with their undersides, the inside of parapets, lamps, real steps, sunbeds.
// All of it follows from what the house has noted, so that every kind has it.
import { type Finish, lamp, metal, paint, type Vec } from "./coat";
import type { Point } from "./kit";
import type { Box, Note, Skins } from "./palm-homes-kit";
import { sides } from "./palm-homes-kit";

const PALE = paint("#eee6d6", 0.05);
const SHADE = paint("#cdbfa6");
const GROOVE = paint("#4f3826");
const BRASS = metal("#a9935f");
const LANTERN = lamp("#ffd9a0", 0.9);
const FRAME = metal("#3b3a37");
const CLOTH = paint("#ece7dc");
const TEAK = paint("#8a6a4a");
const STEP = paint("#d2c2a6");

/** A place before a wall: along it, up, and out of it. */
function before(a: Point, b: Point) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return (u: number, y: number, out: number): Vec => [
    a[0] + dx * u - dz * out,
    y,
    a[1] + dz * u + dx * out,
  ];
}
type Place = ReturnType<typeof before>;

/** A flat board `out` metres before a wall; a deep one has its narrow sides too. */
function board(
  s: Skins,
  finish: Finish,
  q: Place,
  [u0, y0, u1, y1]: number[],
  out: number,
  deep = 0,
) {
  const o = out + deep;
  s.face(finish, q(u0, y0, o), q(u1, y0, o), q(u1, y1, o), q(u0, y1, o));
  if (!deep) return;
  s.face(finish, q(u0, y1, o), q(u1, y1, o), q(u1, y1, out), q(u0, y1, out));
  s.face(finish, q(u0, y0, out), q(u0, y0, o), q(u0, y1, o), q(u0, y1, out));
  s.face(finish, q(u1, y0, o), q(u1, y0, out), q(u1, y1, out), q(u1, y1, o));
}

/** The frame round an opening, and what belongs to a door or a garage. */
function opening(
  s: Skins,
  { a, b, size, arched, out }: Extract<Note, { what: "opening" }>,
  kind: "window" | "door" | "garage",
  trim: Finish,
) {
  const q = before(a, b);
  const [t, y, w, h] = size;
  const [r, d] = [w / 2, 0.03];
  const f = kind === "garage" ? 0.2 : 0.13;
  const top = arched ? y + h - r : y + h;
  board(s, trim, q, [t - r - f, y, t - r, top], out + d);
  board(s, trim, q, [t + r, y, t + r + f, top], out + d);
  if (arched) {
    const n = 5;
    const p = (k: number, e: number, o: number) => {
      const c = (1 - k / n) * Math.PI;
      return q(t + Math.cos(c) * (r + e), top + Math.sin(c) * (r + e), o);
    };
    for (let k = 0; k < n; k++) {
      s.face(
        trim,
        p(k, 0, out + d),
        p(k + 1, 0, out + d),
        p(k + 1, f, out + d),
        p(k, f, out + d),
      );
    }
  } else board(s, trim, q, [t - r - f, top, t + r + f, top + f], out + d);
  if (kind === "window") {
    if (y > 0.4)
      board(
        s,
        trim,
        q,
        [t - r - f - 0.05, y - 0.14, t + r + f + 0.05, y],
        0,
        0.16,
      );
    return;
  }
  // Lanterns at both sides, grooves across a garage door, a knob on the other.
  for (const e of [-1, 1]) {
    const u = t + e * (r + f + 0.35);
    board(s, FRAME, q, [u - 0.07, y + 1.95, u + 0.07, y + 2.3], 0, 0.16);
    board(s, LANTERN, q, [u - 0.05, y + 1.99, u + 0.05, y + 2.22], 0.05, 0.13);
  }
  if (kind === "door")
    board(
      s,
      BRASS,
      q,
      [t + r - 0.24, y + 0.95, t + r - 0.18, y + 1.25],
      out,
      0.05,
    );
  else
    for (let k = 1; k < 5; k++)
      s.face(
        GROOVE,
        ...[
          q(t - r + 0.04, y + k * 0.46, out + 0.013),
          q(t + r - 0.04, y + k * 0.46, out + 0.013),
        ],
        ...[
          q(t + r - 0.04, y + k * 0.46 + 0.025, out + 0.013),
          q(t - r + 0.04, y + k * 0.46 + 0.025, out + 0.013),
        ],
      );
}

/** The edge of a tiled roof and its pale underside. */
function eaves(
  s: Skins,
  { box, y, over: o, way, gable }: Extract<Note, { what: "eaves" }>,
) {
  const [x0, z0, x1, z1] = box;
  const outer: Box = [x0 - o, z0 - o, x1 + o, z1 + o];
  sides(outer).forEach(([a, b], i) => {
    // At a gable the roof ends in a slope, there is no level edge.
    const end = way === "z" ? [0, 2] : [1, 3];
    if (
      (i === end[0] && gable.includes("+")) ||
      (i === end[1] && gable.includes("-"))
    )
      return;
    s.wall(PALE, a, b, y - 0.2, y + 0.015);
    const [c, d] = sides(box)[i];
    s.face(
      SHADE,
      ...([
        [a[0], y - 0.2, a[1]],
        [c[0], y - 0.2, c[1]],
      ] as Vec[]),
      ...([
        [d[0], y - 0.2, d[1]],
        [b[0], y - 0.2, b[1]],
      ] as Vec[]),
    );
  });
}

/** The inside of a parapet and a moulding round its top. */
function rim(
  s: Skins,
  { wall, top, box, y, rim: high, thick }: Extract<Note, { what: "rim" }>,
) {
  const [x0, z0, x1, z1] = box;
  const t = thick;
  for (const [a, b] of sides([x0 + t, z0 + t, x1 - t, z1 - t]))
    s.wall(wall, b, a, y, high);
  const e = 0.07;
  const outer: Box = [x0 - e, z0 - e, x1 + e, z1 + e];
  sides(outer).forEach(([a, b], i) => {
    const [c, d] = sides(box)[i];
    s.wall(top, a, b, high - 0.2, high - 0.02);
    for (const [k, h] of [
      [1, high - 0.02],
      [-1, high - 0.2],
    ] as const) {
      const ring: Vec[] = [
        [a[0], h, a[1]],
        [b[0], h, b[1]],
        [d[0], h, d[1]],
        [c[0], h, c[1]],
      ];
      s.face(top, ...(k > 0 ? ring : ring.reverse()));
    }
  });
}

/** Adds to `near` whatever a house has noted while it was built. */
export function closeUp(
  near: Skins,
  notes: Note[],
  trim: Finish,
  kindOf: (finish: Finish) => "window" | "door" | "garage" | null,
) {
  for (const note of notes)
    note.at(() => {
      if (note.what === "eaves") eaves(near, note);
      else if (note.what === "rim") rim(near, note);
      else {
        const kind = kindOf(note.finish);
        if (kind) opening(near, note, kind, trim);
      }
    }, near);
}

/** A sunbed with its pad, head towards -z. */
export function sunbed(
  s: Skins,
  x: number,
  z: number,
  turn: number,
  y: number,
) {
  s.at(x, z, turn, () => {
    s.block(TEAK, TEAK, [-0.33, -0.55, 0.33, 1], y + 0.22, y + 0.3);
    s.block(CLOTH, CLOTH, [-0.3, -0.52, 0.3, 0.98], y + 0.3, y + 0.38);
    s.face(
      CLOTH,
      [-0.3, y + 0.38, -0.5],
      [0.3, y + 0.38, -0.5],
      [0.3, y + 0.78, -1.05],
      [-0.3, y + 0.78, -1.05],
    );
    s.face(
      TEAK,
      [0.3, y + 0.34, -0.5],
      [-0.3, y + 0.34, -0.5],
      [-0.3, y + 0.72, -1.08],
      [0.3, y + 0.72, -1.08],
    );
    // Two boards for legs.
    for (const v of [-0.45, 0.85])
      s.wall(TEAK, [-0.3, v], [0.3, v], y, y + 0.22);
  });
}

/** Steps between two places, on top of the slope that shows from afar. */
export function stairs(s: Skins, from: Vec, to: Vec, wide: number, n: number) {
  const [dx, dz] = [to[0] - from[0], to[2] - from[2]];
  const long = Math.hypot(dx, dz) || 1;
  s.at(from[0], from[2], Math.atan2(dx, dz), () => {
    for (let k = 0; k < n; k++) {
      const [z0, z1] = [(long * k) / n, (long * (k + 1)) / n];
      const y = from[1] + ((to[1] - from[1]) * k) / n + 0.02;
      const low = y + (to[1] - from[1]) / n;
      s.floor(STEP, [-wide / 2, z0, wide / 2, z1], y);
      s.wall(STEP, [-wide / 2, z1], [wide / 2, z1], low, y);
      s.wall(STEP, [wide / 2, z1], [wide / 2, z0], low - 0.1, y);
      s.wall(STEP, [-wide / 2, z0], [-wide / 2, z1], low - 0.1, y);
    }
  });
}
