// The concrete trough the metro runs in, its tracks, piers and tunnel mouths.

import * as THREE from "three";
import {
  type Finish,
  louvres,
  Model,
  metal,
  oval,
  paint,
  trackBed,
  type Vec,
} from "../landmarks/coat";
import type { Point } from "../landmarks/kit";
import type { Stretch } from "./data";
import { beamAt, beamOver, parapetAt, stopsAt } from "./mend";

const CONCRETE = paint("#c4bcac", 0.12);
const SHADE = paint("#aba394");
const BED = trackBed("#8d887d", 2.15);
const SINGLE = trackBed("#8d887d", 0);
const RAIL = metal("#8f8a84");
const HAND = metal("#aab0b3");
const RED = paint("#b3202c", 0.3);
const GREEN = paint("#3a8557", 0.3);
const WHITE = paint("#e4e2dc", 0.3);
/** From the top of the rail down to the underside of the trough. */
export const DEPTH = 1.35;
/** Height of a monorail beam. */
const BEAM = 1.5;
/** Middle of the viaduct to the middle of each track. */
export const TRACK = 2.15;

/** Right half of the trough, from under the middle round to the track bed. */
const half = (out: number): Point[] => [
  [0, -DEPTH],
  [out - 1.75, -DEPTH],
  [out - 0.95, -1.12],
  [out - 0.42, -0.66],
  [out - 0.16, -0.05],
  [out, 1.12],
  [out, 1.26],
  [out - 0.36, 1.26],
  [out - 0.44, 0.6],
  [out - 0.98, 0.52],
  [out - 0.98, -0.16],
];
const flip = (p: Point[]) => p.map(([u, v]): Point => [-u, v]).reverse();

const local =
  (cx: number, cz: number) =>
  ([x, z, y]: number[]): Vec => [x - cx, y, z - cz];

/** A point of a line as surveyed, even where it climbs over a street. */
const surveyed = (q: number[]) => (q.length > 4 ? [q[5], q[6], q[4], q[3]] : q);

/** Stretches of a line where `f`, which runs straight between points, is positive. */
function clip(piece: number[][], f: (q: number[]) => number) {
  const out: number[][][] = [];
  let run: number[][] = [];
  piece.forEach((b, i) => {
    const a = piece[i - 1];
    const [p, q] = [a ? f(a) : 0, f(b)];
    if (a && p * q < 0) {
      const t = p / (p - q);
      run.push(a.map((v, k) => v + (b[k] - v) * t));
    }
    if (q >= 0) run.push(b);
    else {
      if (run.length > 1) out.push(run);
      run = [];
    }
  });
  if (run.length > 1) out.push(run);
  return out;
}

/** The open cut of a line, from the street down to the mouth of its tunnel. */
function openCut(piece: number[][], mouths: number[][]) {
  return clip(piece.map(surveyed), ([, , y, g]) => 0.6 - y + g).flatMap(
    (run) => {
      const far = ([x, z]: number[]) =>
        Math.min(...run.map((q) => Math.hypot(q[0] - x, q[1] - z)));
      const mouth = mouths.find((m) => far(m) < 60);
      if (!mouth) return [];
      const [mx, mz, , , turn] = mouth;
      return clip(
        run,
        ([x, z]) => (mx - x) * Math.cos(turn) - (mz - z) * Math.sin(turn),
      ).map((line) => ({ line, mouth }));
    },
  );
}

/** The line of a parapet beside an open cut, drawn in where a street overlaps it. */
function parapet(line: number[][], mouth: number[], side: 1 | -1) {
  const close: number[][] = [];
  for (const b of line) {
    const a = close.at(-1);
    const n = a ? Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6) : 0;
    for (let k = 1; a && k < n; k++)
      close.push(b.map((v, i) => a[i] + ((v - a[i]) * k) / n));
    close.push(b);
  }
  return close.map(([x, z, , g], i) => {
    const [a, b] = [close[i - 1] ?? close[i], close[i + 1] ?? close[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const out = side * parapetAt(mouth, side, x, z);
    return [x - ((b[1] - a[1]) / l) * out, z + ((b[0] - a[0]) / l) * out, g];
  });
}

/** The wall across a trough where a track ends in the open. */
function buffer(model: Model, [x, y, z]: Vec, away: Vec, out: number) {
  const ring = half(out).slice(0, 7);
  const shape = new THREE.Shape(
    [...ring, ...flip(ring)].map(([u, v]) => new THREE.Vector2(u, v)),
  );
  const turn = Math.atan2(away[2] - z, x - away[0]);
  model.at(x, y, z, turn, () =>
    model.add(new THREE.ShapeGeometry(shape).rotateY(Math.PI / 2), CONCRETE),
  );
}

/** What is always there: trough, track bed and the walls of low ramps. */
export function trough(
  { points: piece, before, after }: Stretch,
  twin: number,
  cx: number,
  cz: number,
  /** Tunnel mouths, as in `MetroMap.portals`. */
  mouths: number[][] = [],
) {
  const model = new Model();
  const out = twin ? 4.85 : 2.7;
  const seat = local(cx, cz);
  const path = piece.map(seat);
  const ends = [before && seat(before), after && seat(after)];
  if (twin === 2) {
    // The Palm monorail straddles two slim concrete beams.
    for (const u of [-TRACK, TRACK])
      model.run(
        path,
        [
          [u, -BEAM],
          [u + 0.42, -BEAM],
          [u + 0.42, 0],
          [u - 0.42, 0],
          [u - 0.42, -BEAM],
          [u, -BEAM],
        ],
        CONCRETE,
        ends,
      );
    return model;
  }
  const side = half(out);
  model.run(path, side, CONCRETE, ends);
  model.run(path, flip(side), CONCRETE, ends);
  model.run(
    path,
    [
      [out - 0.98, -0.16],
      [0.98 - out, -0.16],
    ],
    twin ? BED : SINGLE,
    ends,
  );
  const tips = [
    [piece[0], piece[1], before],
    [piece[piece.length - 1], piece[piece.length - 2], after],
  ] as const;
  for (const [end, next, beyond] of tips)
    if (!beyond && stopsAt(end[0], end[1]))
      buffer(model, seat(end), seat(next), out);
  // Where the line comes down to the street, solid walls carry the trough.
  let low: number[][] = [];
  const close = () => {
    const n = low.length - 1;
    if (n > 0)
      for (const s of [1, -1]) {
        const line = s > 0 ? low : [...low].reverse();
        model.sheet(
          n,
          1,
          (u, v) => {
            const i = Math.round(u * n);
            const [x, z, y, g] = line[i];
            const [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, n)]];
            const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
            const w = (out - 0.3) / l;
            const foot = Math.min(g, surveyed(line[i])[2]) - 0.8;
            return [
              x - cx - (b[1] - a[1]) * w,
              v ? Math.max(y - 0.5, foot) : foot,
              z - cz + (b[0] - a[0]) * w,
            ];
          },
          SHADE,
        );
      }
    low = [];
  };
  for (const q of piece)
    if (q[2] - q[3] < 4.4 && q[2] - q[3] > -1.5) low.push(q);
    else close();
  close();
  if (twin)
    for (const { line, mouth } of openCut(piece, mouths))
      for (const s of [1, -1] as const) {
        // A parapet guards the open cut down to the tunnel.
        const wall: Point[] = [
          [0, -0.7],
          [s * 0.35, -0.7],
          [s * 0.35, 1],
          [0, 1],
          [0, -0.7],
        ];
        model.run(
          parapet(line, mouth, s).map(([x, z, g]): Vec => [x - cx, g, z - cz]),
          s > 0 ? wall : wall.reverse(),
          CONCRETE,
        );
      }
  return model;
}

/** Rails, the cables beside them and the handrail along each walkway. */
export function fittings(
  { points: piece, before, after }: Stretch,
  twin: number,
  cx: number,
  cz: number,
) {
  const model = new Model();
  const out = twin ? 4.85 : 2.7;
  const seat = local(cx, cz);
  const path = piece.map(seat);
  const ends = [before && seat(before), after && seat(after)];
  const strip = (u: number, v: number, w: number, h: number, finish = RAIL) =>
    model.run(
      path,
      [
        [u + w / 2, v],
        [u + w / 2, v + h],
        [u - w / 2, v + h],
        [u - w / 2, v],
      ],
      finish,
      ends,
    );
  for (const track of twin ? [-TRACK, TRACK] : [0]) {
    for (const gauge of [-0.7175, 0.7175])
      strip(track + gauge, -0.14, 0.075, 0.14);
    // The covered power rail on the inner side.
    const inner = track > 0 ? -1.45 : 1.45;
    strip(track + inner, -0.02, 0.2, 0.12, WHITE);
  }
  for (const s of [1, -1]) {
    strip(s * (out - 0.2), 1.72, 0.06, 0.05, HAND);
    strip(s * (out - 0.2), 2.14, 0.07, 0.06, HAND);
  }
  // Posts lean out from the parapet.
  let along = 0;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const [dx, dz] = [b[0] - a[0], b[2] - a[2]];
    const l = Math.hypot(dx, dz) || 1;
    for (; along < l; along += 2.6) {
      const t = along / l;
      for (const s of [1, -1]) {
        const u = s * (out - 0.2);
        model.blade(
          [
            a[0] + dx * t - (dz / l) * u,
            a[1] + (b[1] - a[1]) * t + 1.24,
            a[2] + dz * t + (dx / l) * u,
          ],
          0.09,
          0.92,
          Math.atan2(-dz, dx),
          HAND,
        );
      }
    }
    along -= l;
  }
  return model;
}

/**
 * Round columns that open like a palm under the deck. `aside` puts a single one
 * so many metres to the left of the line, where a street takes the middle.
 */
export function pier(
  model: Model,
  [x, z, top, foot, turn, right, left, beams, aside = 0]: number[],
  cx: number,
  cz: number,
) {
  const [px, pz] = [x - cx, z - cz];
  const under = top - (beams ? BEAM : DEPTH);
  if (beams && !right) {
    column(model, px, pz, foot - 0.6, under - 1, 0.85);
    model.box([px, under - 1.3, pz], [1.7, 1.3, 6.2], CONCRETE, turn);
    return;
  }
  if (right || aside) {
    // Two columns and a beam where a street passes right below, or one column
    // and a crosshead that reaches from it to the far side of the deck.
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    // Python measures to the left of the line; +z here is its right.
    const at = (d: number): Point => [px - s * d, pz - c * d];
    const feet = right ? [right, -left] : [aside];
    const from = Math.min(right ? -left : -1.55, ...feet) - 1.3;
    const to = Math.max(right || 1.55, ...feet) + 1.3;
    const high = right ? beamAt(x, z) : 1.7;
    const [bx, bz] = at((from + to) / 2);
    model.box([bx, under - high, bz], [2.3, high, to - from], CONCRETE, turn);
    for (const d of feet) {
      const [qx, qz] = at(d);
      column(model, qx, qz, foot - 0.6, under - high + 0.1, 1.05);
    }
    return;
  }
  // Where a ramp is still low, traffic would touch the head.
  if (under - foot < 5.2) {
    column(model, px, pz, foot - 0.6, under, 0.98);
    return;
  }
  const rows: [number, number, number, number][] = [
    [foot - 0.6, 0.98, 0.98, 2],
    [under - 2.9, 0.98, 0.98, 2],
    [under - 2, 1, 1.22, 2.3],
    [under - 1.15, 1.04, 1.95, 3.2],
    [under - 0.5, 1.12, 2.7, 5],
    [under, 1.14, 2.85, 6],
  ];
  const rings = rows.map(([, a, b, power]) => oval(a, b, 14, turn, power));
  model.sheet(
    14,
    rows.length - 1,
    (u, v) => {
      const k = Math.round(v * (rows.length - 1));
      const [ox, oz] = rings[k][(14 - Math.round(u * 14)) % 14];
      return [px + ox, rows[k][0], pz + oz];
    },
    CONCRETE,
  );
}

function column(
  model: Model,
  x: number,
  z: number,
  y0: number,
  y1: number,
  r: number,
) {
  model.sheet(
    12,
    1,
    (u, v) => [
      x + Math.cos(-u * Math.PI * 2) * r,
      y0 + (y1 - y0) * v,
      z + Math.sin(-u * Math.PI * 2) * r,
    ],
    CONCRETE,
  );
}

/** The six-sided shield on both ends of a pier's head, in the colour of its line. */
export function shield(
  model: Model,
  line: string,
  [x, z, top, foot, turn, right, , beams, aside]: number[],
  cx: number,
  cz: number,
) {
  if (right || beams || aside || top - DEPTH - foot < 5.2) return;
  const y = top - DEPTH - 0.62;
  model.at(x - cx, y, z - cz, turn, () => {
    for (const s of [1, -1]) {
      const plate = (r: number, out: number, finish: Finish) =>
        model.add(
          new THREE.CylinderGeometry(r, r, 0.06, 6)
            .rotateX(Math.PI / 2)
            .scale(1.35, 0.62, 1)
            .rotateX(s * 0.42)
            .translate(0, 0, s * out),
          finish,
        );
      plate(0.98, 2.72, WHITE);
      plate(0.84, 2.75, line === "green" ? GREEN : RED);
    }
  });
}

/** Concrete frame where a tunnel begins, and the dark behind it. */
export function portal([x, z, y, ground, turn]: number[]) {
  const model = new Model();
  // The lining of the tunnel is part of the road map; this frames its end.
  const roof = y + 4.7;
  const high = Math.max(ground + 1.1 - roof, 1.2);
  // Below a carriageway beside the mouth the frame ends under the asphalt.
  const [from, to] = beamOver(x, z) ?? [-6.2, 6.2];
  const mid = (from + to) / 2;
  const lid = ground - 0.15;
  const bare = to - from < 12.4;
  if (bare) model.box([0, roof, 0], [1, lid - roof, 12.4], CONCRETE);
  model.box(
    [0, bare ? lid : roof, mid],
    [1, roof + high - (bare ? lid : roof), to - from],
    CONCRETE,
  );
  for (const s of [1, -1])
    model.box(
      [0, y - 1, s * 5.75],
      [1, (bare ? lid : roof + high) - y + 1, 0.9],
      CONCRETE,
    );
  model.box([30, y - 1, 0], [0.4, 7, 12], paint("#050506"));
  model.add(
    new THREE.PlaneGeometry(3.4, 0.5)
      .rotateY(-Math.PI / 2)
      .translate(-0.55, roof + high * 0.55, mid),
    louvres("#8a8f92", 1, 0.2),
  );
  const group = model.build();
  group.position.set(x, 0, z);
  group.rotation.y = turn;
  return group;
}
