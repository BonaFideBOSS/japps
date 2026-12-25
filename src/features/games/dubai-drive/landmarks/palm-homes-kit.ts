// Walls, tiled roofs, windows and pools for the villas of Palm Jumeirah, written
// down with as few corners as possible: there are more than 1,400 of these houses.
// Local x runs along the street, +z towards it, and y counts from the street.
import * as THREE from "three";
import { type Finish, facade, type Model, type Vec } from "./coat";
import type { Point } from "./kit";

/** Walls reach this far below the street: the ground falls to the beach. */
export const DOWN = -1.7;

interface Lot {
  p: number[];
  n: number[];
  t: number[];
}

/** Two corners of a rectangle on the plan. */
export type Box = [x0: number, z0: number, x1: number, z1: number];

/** What was built, for the parts that only show close by. */
export type Note = { at: (build: () => void, on: Skins) => void } & (
  | {
      what: "opening";
      finish: Finish;
      a: Point;
      b: Point;
      /** Middle along the wall, foot, width and height. */
      size: number[];
      arched: boolean;
      out: number;
    }
  | {
      what: "eaves";
      box: Box;
      y: number;
      over: number;
      way: "x" | "z";
      gable: string;
    }
  | {
      what: "rim";
      wall: Finish;
      top: Finish;
      box: Box;
      y: number;
      rim: number;
      thick: number;
    }
);
/** The same without the place, as it is written down. */
type Fact = Note extends infer N
  ? N extends Note
    ? Omit<N, "at">
    : never
  : never;

/** Flat faces, gathered by surface, so that a house is a handful of shapes. */
export class Skins {
  private lots = new Map<Finish, Lot>();
  private frame: ((q: Vec) => Vec) | null = null;
  /** Left and right change places in what is added while this is set. */
  flip = false;
  notes: Note[] = [];

  private note(fact: Fact) {
    const { frame } = this;
    const at: Note["at"] = (build, on) => {
      const outer = on.frame;
      on.frame = frame;
      build();
      on.frame = outer;
    };
    this.notes.push({ ...fact, at } as Note);
  }

  /** What `build` adds stands at another place, turned about the vertical. */
  at(x: number, z: number, turn: number, build: () => void) {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const outer = this.frame;
    this.frame = ([a, y, b]) => {
      const q: Vec = [x + a * c + b * s, y, z + b * c - a * s];
      return outer ? outer(q) : q;
    };
    build();
    this.frame = outer;
  }

  /** A flat outline without dents, against the clock as seen from outside. */
  face(finish: Finish, ...ring: Vec[]) {
    const lot = this.lots.get(finish) ?? { p: [], n: [], t: [] };
    this.lots.set(finish, lot);
    const q = this.frame ? ring.map(this.frame) : ring;
    if (this.flip) {
      q.reverse();
      for (const [k, [x, y, z]] of q.entries()) q[k] = [-x, y, z];
    }
    // Summed over all sides, as corners of a ridge may lie on each other.
    const n = [0, 0, 0];
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length];
      n[0] += (a[1] - b[1]) * (a[2] + b[2]);
      n[1] += (a[2] - b[2]) * (a[0] + b[0]);
      n[2] += (a[0] - b[0]) * (a[1] + b[1]);
    });
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    const first = lot.p.length / 3;
    q.forEach((corner, k) => {
      lot.p.push(...corner);
      lot.n.push(n[0] / l, n[1] / l, n[2] / l);
      if (k > 1) lot.t.push(first, first + k - 1, first + k);
    });
  }

  /** An upright wall, seen from outside from left to right. */
  wall(finish: Finish, a: Point, b: Point, y0: number, y1: number) {
    this.face(
      finish,
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y1, b[1]],
      [a[0], y1, a[1]],
    );
  }

  /** A level surface, looked at from above. */
  floor(finish: Finish, [x0, z0, x1, z1]: Box, y: number) {
    this.face(finish, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
  }

  /** Four walls and, if a surface is given for it, a lid. */
  block(wall: Finish, lid: Finish | null, box: Box, y0: number, y1: number) {
    for (const [a, b] of sides(box)) this.wall(wall, a, b, y0, y1);
    if (lid) this.floor(lid, box, y1);
  }

  /** A flat roof behind a wall `high` metres above it, which has a pale top. */
  terrace(
    wall: Finish,
    top: Finish,
    lid: Finish,
    box: Box,
    [y0, y1, high]: Vec,
    thick = 0.22,
  ) {
    const [x0, z0, x1, z1] = box;
    const rim = y1 + high;
    this.note({ what: "rim", wall, top, box, y: y1, rim, thick });
    this.block(wall, null, box, y0, rim);
    this.floor(lid, box, y1);
    const t = thick;
    this.floor(top, [x0, z1 - t, x1, z1], rim);
    this.floor(top, [x0, z0, x1, z0 + t], rim);
    this.floor(top, [x0, z0 + t, x0 + t, z1 - t], rim);
    this.floor(top, [x1 - t, z0 + t, x1, z1 - t], rim);
  }

  /**
   * A tiled roof over a rectangle, its ridge along the longer side unless `way`
   * says otherwise. An end named in `gable` stays upright in the colour of the
   * wall. Returns the height of the ridge.
   */
  roof(
    tiles: Finish,
    [x0, z0, x1, z1]: Box,
    y: number,
    {
      slope = 0.45,
      over = 0.65,
      way = x1 - x0 > z1 - z0 ? "x" : "z",
      gable = "",
      wall = tiles,
    }: {
      slope?: number;
      over?: number;
      way?: "x" | "z";
      /** "+" is the end with the larger coordinate, "-" the other one. */
      gable?: "" | "+" | "-" | "+-";
      wall?: Finish;
    } = {},
  ) {
    this.note({ what: "eaves", box: [x0, z0, x1, z1], y, over, way, gable });
    // The same roof with its ridge along v; a quarter turn makes it x.
    const flat = way === "x";
    const q = (u: number, h: number, v: number): Vec =>
      flat ? [v, h, -u] : [u, h, v];
    const [u0, u1] = flat ? [-z1, -z0] : [x0, x1];
    const [v0, v1] = flat ? [x0, x1] : [z0, z1];
    const [a, b, c, d] = [u0 - over, u1 + over, v0 - over, v1 + over];
    const half = (b - a) / 2;
    const top = y + half * slope;
    const mid = (a + b) / 2;
    const near = c + (gable.includes("-") ? 0 : Math.min(half, (d - c) / 2));
    const far = d - (gable.includes("+") ? 0 : Math.min(half, (d - c) / 2));
    this.face(
      tiles,
      q(a, y, c),
      q(a, y, d),
      q(mid, top, far),
      q(mid, top, near),
    );
    this.face(
      tiles,
      q(b, y, d),
      q(b, y, c),
      q(mid, top, near),
      q(mid, top, far),
    );
    const foot = y + over * slope;
    if (gable.includes("+"))
      this.face(
        wall,
        ...[q(u0, y, v1), q(u1, y, v1), q(u1, foot, v1)],
        ...[q(mid, top, v1), q(u0, foot, v1)],
      );
    else this.face(tiles, q(a, y, d), q(b, y, d), q(mid, top, far));
    if (gable.includes("-"))
      this.face(
        wall,
        ...[q(u1, y, v0), q(u0, y, v0), q(u0, foot, v0)],
        ...[q(mid, top, v0), q(u1, foot, v0)],
      );
    else this.face(tiles, q(b, y, c), q(a, y, c), q(mid, top, near));
    return top;
  }

  /** Upright faces round a point, `n` of them. */
  drum(
    finish: Finish,
    [x, z]: Point,
    r: number,
    y0: number,
    y1: number,
    n = 8,
    turn = Math.PI / n,
  ) {
    const ring = round([x, z], r, n, turn);
    ring.forEach((a, i) => {
      this.wall(finish, a, ring[(i + 1) % n], y0, y1);
    });
  }

  /** A pointed roof, or with `r1` a ring of tiles round something higher. */
  cap(
    finish: Finish,
    at: Point,
    r: number,
    y: number,
    rise: number,
    n = 8,
    r1 = 0,
    turn = Math.PI / n,
  ) {
    const low = round(at, r, n, turn);
    const high = r1 ? round(at, r1, n, turn) : null;
    low.forEach((a, i) => {
      const j = (i + 1) % n;
      const b = low[j];
      if (high)
        this.face(
          finish,
          [a[0], y, a[1]],
          [b[0], y, b[1]],
          [high[j][0], y + rise, high[j][1]],
          [high[i][0], y + rise, high[i][1]],
        );
      else
        this.face(
          finish,
          [a[0], y, a[1]],
          [b[0], y, b[1]],
          [at[0], y + rise, at[1]],
        );
    });
  }

  /** A level disc. */
  disc(finish: Finish, at: Point, r: number, y: number, n = 8) {
    this.face(finish, ...round(at, r, n).map(([x, z]): Vec => [x, y, z]));
  }

  /**
   * An opening before a wall that runs from `a` to `b` as seen from outside:
   * its middle `t` metres from `a`, its foot at `y`, `out` metres off the wall.
   */
  opening(
    finish: Finish,
    a: Point,
    b: Point,
    [t, y, w, h]: number[],
    arched = false,
    out = 0.04,
  ) {
    this.note({
      ...{ what: "opening", finish, a, b, arched, out },
      size: [t, y, w, h],
    });
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const q = (u: number, v: number): Vec => [
      a[0] + dx * (t + u) - dz * out,
      y + v,
      a[1] + dz * (t + u) + dx * out,
    ];
    if (!arched)
      return this.face(
        finish,
        ...[q(-w / 2, 0), q(w / 2, 0), q(w / 2, h), q(-w / 2, h)],
      );
    const r = w / 2;
    this.face(
      finish,
      ...[q(-r, 0), q(r, 0)],
      ...[0, 0.25, 0.5, 0.75, 1].map((k) =>
        q(Math.cos(k * Math.PI) * r, h - r + Math.sin(k * Math.PI) * r),
      ),
    );
  }

  /** `n` equal openings along a wall. */
  row(
    finish: Finish,
    a: Point,
    b: Point,
    n: number,
    [y, w, h]: number[],
    arched = false,
    out = 0.04,
  ) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let i = 0; i < n; i++)
      this.opening(finish, a, b, [((i + 0.5) / n) * l, y, w, h], arched, out);
  }

  into(m: Model) {
    for (const [finish, { p, n, t }] of this.lots) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
      g.setIndex(t);
      m.add(g, finish);
    }
    this.lots.clear();
  }
}

/** The four sides of a box, each seen from outside from left to right. */
export const sides = ([x0, z0, x1, z1]: Box): [Point, Point][] => [
  [
    [x0, z1],
    [x1, z1],
  ],
  [
    [x1, z1],
    [x1, z0],
  ],
  [
    [x1, z0],
    [x0, z0],
  ],
  [
    [x0, z0],
    [x0, z1],
  ],
];

/** Corners round a point in the order that walls want. */
const round = ([x, z]: Point, r: number, n: number, turn = 0) =>
  Array.from({ length: n }, (_, i): Point => {
    const a = turn - (i / n) * Math.PI * 2;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r];
  });

/** Panes with a thin frame; rooms behind them are lit at night. */
export const panes = (frame: string, glass: string, pane = 3.3) =>
  facade(frame, glass, {
    pane,
    storey: 3.4,
    band: 0.004,
    pier: 0.004,
    depth: 0.1,
  });
