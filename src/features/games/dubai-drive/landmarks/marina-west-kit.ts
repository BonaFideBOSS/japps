// Building blocks for the towers on the west bank of Dubai Marina. A tower is
// described wall by wall, each wall as a row of bays from left to right.
import * as THREE from "three";
import { fading } from "../layers";
import {
  type Finish,
  facade,
  grow,
  lamp,
  type Model,
  metal,
  paint,
  type Vec,
} from "./coat";
import { around, bow, boxy, Faces, facing, panel, side, wall } from "./jlt-kit";
import { mergeGeometries, type Point } from "./kit";
import { before, outward } from "./silicon-hub-kit";
import { Street } from "./street-kit";

/** Origin of the outlines in marina-west-plans.ts. */
const ORIGIN: Point = [-13600, 13200];
/** Walls reach this far below the ground, which falls towards the water. */
const DOWN = -2.5;

/** A finish cut to whole panes for a bay `w` wide with floors `storey` high. */
export type Look = (w: number, storey: number) => Finish;

/** Openings `pane` metres apart; `band` and `pier` are the solid shares. */
export const windows =
  (
    wall: string,
    glass: string,
    pane: number,
    band: number,
    pier: number,
    depth = 0.25,
  ): Look =>
  (w, storey) =>
    facade(wall, glass, {
      pane: w / Math.max(Math.round(w / pane), 1),
      storey,
      band,
      pier,
      depth,
    });
/**
 * Sheer glass: lines on every other floor only, and no curtains behind it,
 * which the shader leaves out where openings are taller than six metres.
 */
export const sheer =
  (frame: string, glass: string, pane: number, line = 0.045): Look =>
  (w, storey) =>
    windows(frame, glass, pane, line, 0.05, 0.06)(w, storey * 2);
export const blank =
  (hex: string): Look =>
  () =>
    paint(hex, 0.1);
export const same =
  (finish: Finish): Look =>
  () =>
    finish;

/** What stands out from every floor of a bay. */
export interface Slab {
  /** Metres it stands out, more in the middle with `swell`. */
  out: number;
  swell?: number;
  /** Metres left free at the left and right end; negative ones overlap. */
  free?: Point;
  edge: Finish;
  /** Railing: solid as the edge, or of this finish; none when left out. */
  rail?: Finish | "solid";
  high?: number;
  thick?: number;
  /** Every so many floors, starting with floor `from`; ends at `to` metres. */
  every?: number;
  from?: number;
  to?: number;
}

export interface Bay {
  /** Share of the wall. */
  w: number;
  look: Look;
  /** Stands this far before the wall. */
  out?: number;
  /** Curves outwards by this much in the middle. */
  bow?: number;
  /** Heights where they differ from those of the wall. */
  y?: [number?, number?];
  slab?: Slab;
}

export interface Walls {
  front: Bay[];
  right: Bay[];
  back: Bay[];
  left: Bay[];
}

const turnedBay = (bay: Bay): Bay =>
  bay.slab?.free
    ? {
        ...bay,
        slab: { ...bay.slab, free: [bay.slab.free[1], bay.slab.free[0]] },
      }
    : bay;
const reversed = (bays: Bay[]) => bays.map(turnedBay).reverse();
/** The same walls seen in a mirror. */
export const mirrored = ({ front, right, back, left }: Walls): Walls => ({
  front: reversed(front),
  right: reversed(left),
  back: reversed(back),
  left: reversed(right),
});

/** Balconies or slabs along a path, one per height. */
export function decks(
  m: Model,
  path: Point[],
  heights: number[],
  { edge, rail, high = 1.05, thick = 0.3 }: Slab,
) {
  const f = new Faces();
  const g = new Faces();
  for (const y of heights) {
    if (rail === "solid") f.slab(path, y - thick, y + high, false);
    else {
      f.slab(path, y - thick, y);
      if (rail) g.band(path, y + 0.06, y + high);
    }
  }
  f.into(m, edge);
  if (rail && rail !== "solid") g.into(m, rail);
}

/** One wall of bays at z = 0, x along it; slabs are fine parts. */
export function clad(
  m: Model,
  wide: number,
  y0: number,
  y1: number,
  storey: number,
  bays: Bay[],
  trim: Finish,
  lids = true,
) {
  const sum = bays.reduce((s, b) => s + b.w, 0);
  let x = -wide / 2;
  const returns = new Faces();
  const spans: { x0: number; x1: number; z: number; lo: number; hi: number }[] =
    [];
  for (const bay of bays) {
    const w = (bay.w / sum) * wide;
    const [lo = y0, hi = y1] = bay.y ?? [];
    const z = bay.out ?? 0;
    if (bay.bow)
      wall(m, bow(x, x + w, bay.bow, 8, z), lo, hi, bay.look(w, storey));
    else panel(m, x, x + w, lo, hi, z, bay.look(w, storey));
    spans.push({ x0: x, x1: x + w, z, lo, hi });
    const { slab } = bay;
    if (slab) {
      const [l, r] = slab.free ?? [0, 0];
      const swell = (slab.swell ?? 0) + (bay.bow ?? 0);
      const path = swell
        ? [
            [x + l, z] as Point,
            ...bow(
              x + l,
              x + w - r,
              swell,
              Math.min(Math.max(Math.round(w / 3), 2), 6),
              z + slab.out,
            ),
            [x + w - r, z] as Point,
          ]
        : boxy(x + l, x + w - r, slab.out, z);
      const step = storey * (slab.every ?? 1);
      const list: number[] = [];
      for (
        let y = lo + storey * (slab.from ?? 1);
        y < (slab.to ?? hi) - 1;
        y += step
      )
        list.push(y);
      m.fine = true;
      decks(m, path, list, slab);
      m.fine = false;
    }
    x += w;
  }
  // Where a bay stands out, its flanks and top are closed.
  spans.forEach(({ x0, x1, z, lo, hi }, i) => {
    for (const [at, next, first] of [
      [x0, spans[i - 1], true],
      [x1, spans[i + 1], false],
    ] as const) {
      const back = next?.z ?? Math.min(z, 0);
      if (z - back < 0.02 && !(next && hi - next.hi > 0.05)) continue;
      const [y, b] = z - back < 0.02 ? [next?.hi ?? hi, z - 0.6] : [lo, back];
      if (first) returns.quad([at, y, b], [at, y, z], [at, hi, z], [at, hi, b]);
      else returns.quad([at, y, z], [at, y, b], [at, hi, b], [at, hi, z]);
    }
    if (z > 0.02 && lids) {
      returns.quad([x0, hi, z], [x1, hi, z], [x1, hi, 0], [x0, hi, 0]);
      if (lo > y0 + 0.1)
        returns.quad([x0, lo, 0], [x1, lo, 0], [x1, lo, z], [x0, lo, z]);
    }
  });
  returns.into(m, trim);
}

export const RAIL = metal("#a9bcc2");
export const ROOF = paint("#b9b3a6");
export const boxOf = (
  x0: number,
  x1: number,
  z0: number,
  z1: number,
): Point[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** One tower in its own coordinates: z towards the viewer of its front. */
export class Tower {
  readonly w: number;
  readonly d: number;
  readonly turn: number;
  readonly m: Model;
  private at: Point;
  private place: Place;

  constructor(
    place: Place,
    ring: Point[],
    heading: number,
    size?: [number, number],
  ) {
    const mid: Point = [0, 1].map(
      (k) =>
        (Math.min(...ring.map((p) => p[k])) +
          Math.max(...ring.map((p) => p[k]))) /
        2,
    ) as Point;
    const own = ring.map(([x, z]): Point => [x - mid[0], z - mid[1]]);
    const { turn, w, d } = facing(own, heading);
    this.place = place;
    this.m = place.m;
    this.turn = size ? Math.PI - (heading * Math.PI) / 180 : turn;
    [this.w, this.d] = size ?? [w, d];
    this.at = [mid[0] - place.at[0], mid[1] - place.at[1]];
  }

  draw(build: (m: Model) => void) {
    this.m.at(this.at[0], 0, this.at[1], this.turn, () => build(this.m));
    return this;
  }

  /** Works on one wall: 0 front, 1 right, 2 back, 3 left. */
  on(
    k: number,
    build: (m: Model, wide: number) => void,
    w = this.w,
    d = this.d,
  ) {
    const { turn, out, wide } = around(w, d)[k];
    side(this.m, turn, out, () => build(this.m, wide));
  }

  /** Four walls and a roof; `w` and `d` may be smaller than the outline. */
  walls(
    walls: Walls,
    y0: number,
    y1: number,
    storey: number,
    trim: Finish,
    w = this.w,
    d = this.d,
    lid: Finish = ROOF,
  ) {
    [walls.front, walls.right, walls.back, walls.left].forEach((bays, k) => {
      this.on(k, (m, wide) => clad(m, wide, y0, y1, storey, bays, trim), w, d);
    });
    this.m.plate({ y: y1 - 0.9, p: boxOf(-w / 2, w / 2, -d / 2, d / 2) }, lid);
    return this;
  }

  box(
    [x0, x1]: Point,
    [y0, y1]: Point,
    [z0, z1]: Point,
    finish: Finish,
    lid = finish,
  ) {
    this.m.solid(boxOf(x0, x1, z0, z1), y0, y1, finish, lid);
    return this;
  }

  /** Capitals on wall k, `along` metres right of its middle. */
  sign(
    text: string,
    high: number,
    k: number,
    along: number,
    y: number,
    out = 0.3,
    color = "#f4f4f0",
    glow = true,
    reach?: number,
  ) {
    const r = reach ?? (k % 2 ? this.w : this.d) / 2;
    const a = (k * Math.PI) / 2;
    const px = Math.sin(a) * (r + out) + Math.cos(a) * along;
    const pz = Math.cos(a) * (r + out) - Math.sin(a) * along;
    const [c, s] = [Math.cos(this.turn), Math.sin(this.turn)];
    this.place.words.add(
      text,
      high,
      [this.at[0] + px * c + pz * s, y, this.at[1] - px * s + pz * c],
      this.turn + a,
      color,
      glow,
    );
    return this;
  }
}

interface Word {
  text: string;
  high: number;
  at: Vec;
  turn: number;
  color: string;
  glow: boolean;
}

/** Plain capitals; every name of a place on one picture that grows with them. */
class Words {
  private list: Word[] = [];

  get some() {
    return this.list.length > 0;
  }

  /** Letters `high` metres tall with their middle at `at`. */
  add(
    text: string,
    high: number,
    at: Vec,
    turn: number,
    color = "#2b2e31",
    glow = false,
  ) {
    this.list.push({ text, high, at, turn, color, glow });
    return this;
  }

  /** On a wall from a to b (left to right), `right` metres along it. */
  on(
    a: Point,
    b: Point,
    right: number,
    y: number,
    text: string,
    high: number,
    color?: string,
    glow?: boolean,
    out = 0.16,
  ) {
    const [x, z] = before(a, b, right, out);
    const n = outward(a, b);
    return this.add(text, high, [x, y, z], Math.atan2(n[0], n[1]), color, glow);
  }

  build(reach: number) {
    const [W, ROW] = [1024, 64];
    const font = "700 52px 'Helvetica Neue', Arial, sans-serif";
    const canvas = document.createElement("canvas");
    const pen = () => canvas.getContext("2d") as CanvasRenderingContext2D;
    pen().font = font;
    const spots = new Map<string, [number, number, number]>();
    let [x, y] = [4, 0];
    const key = (w: Word) => `${w.text}|${w.color}`;
    for (const w of this.list) {
      if (spots.has(key(w))) continue;
      const wide = Math.min(pen().measureText(w.text).width + 8, W - 8);
      if (x + wide > W) [x, y] = [4, y + ROW];
      spots.set(key(w), [x, y, wide]);
      x += wide + 6;
    }
    const H = 2 ** Math.ceil(Math.log2(y + ROW));
    [canvas.width, canvas.height] = [W, H];
    const ctx = pen();
    ctx.font = font;
    for (const w of this.list) {
      const [sx, sy, wide] = spots.get(key(w)) as [number, number, number];
      ctx.clearRect(sx, sy, wide, ROW);
      ctx.fillStyle = w.color;
      ctx.fillText(w.text, sx + 4, sy + 50, wide - 8);
    }
    const parts = this.list.map((w) => {
      const [sx, sy, wide] = spots.get(key(w)) as [number, number, number];
      // Capitals of this face are 0.72 of the font size.
      const metre = w.high / (52 * 0.72);
      const g = new THREE.PlaneGeometry(wide * metre, ROW * metre);
      const uv = g.getAttribute("uv");
      for (let i = 0; i < uv.count; i++)
        uv.setXY(
          i,
          (sx + uv.getX(i) * wide) / W,
          1 - (sy + (1 - uv.getY(i)) * ROW) / H,
        );
      return g.rotateY(w.turn).translate(...w.at);
    });
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const material = new THREE.MeshStandardMaterial({
      map,
      alphaTest: 0.35,
      emissive: "#ffffff",
      emissiveMap: map,
      emissiveIntensity: 0,
      roughness: 0.6,
    });
    return fading(new THREE.Mesh(mergeGeometries(parts), material), reach);
  }
}

/** A shop as mapped: place, name, and the colours of its board and letters. */
export type Shop = [
  x: number,
  z: number,
  name: string,
  board?: string,
  letters?: string,
];

/** Buildings that stand together, in one model around `at`. */
export class Place {
  readonly m: Street;
  readonly words = new Words();
  readonly at: Point;
  constructor(at: Point, reach = 560) {
    this.at = at;
    this.m = new Street(reach, 420);
  }

  /** A mapped outline moved to the middle of this place. */
  ring(ring: Point[]): Point[] {
    return ring.map(([x, z]): Point => [x - this.at[0], z - this.at[1]]);
  }

  tower(ring: Point[], heading: number, size?: [number, number]) {
    return new Tower(this, ring, heading, size);
  }

  /** Walls along an outline with one look, floor by floor. */
  solid(
    ring: Point[],
    y0: number,
    y1: number,
    wall: Finish,
    lid: Finish = ROOF,
  ) {
    const p = this.ring(ring);
    this.m.tower(
      [
        { y: y0 === 0 ? DOWN : y0, p },
        { y: y1, p },
      ],
      wall,
      null,
    );
    this.m.plate({ y: y1 - 0.7, p }, lid);
  }

  /** A band around an outline, such as a cornice or a canopy. */
  rim(ring: Point[], y0: number, y1: number, out: number, finish: Finish) {
    const p = this.ring(ring);
    this.m.tower(
      [
        { y: y0, p },
        { y: y0 + 0.001, p: grow(p, out) },
        { y: y1, p: grow(p, out) },
        { y: y1 + 0.001, p: grow(p, -0.4) },
        { y: y1 - 0.8, p: grow(p, -0.4) },
      ],
      finish,
      null,
    );
  }

  /** One straight wall from a to b, seen left to right from outside. */
  wall(
    a: Point,
    b: Point,
    y0: number,
    y1: number,
    storey: number,
    bays: Bay[],
    trim: Finish,
    out = 0,
  ) {
    const [p, q] = this.ring([a, b]);
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const n: Point = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
    const turn = Math.atan2(n[0], n[1]);
    this.m.at(
      (p[0] + q[0]) / 2 + n[0] * out,
      0,
      (p[1] + q[1]) / 2 + n[1] * out,
      turn,
      () => clad(this.m, l, y0, y1, storey, bays, trim),
    );
  }

  /** Letters on a wall from a to b, `right` metres along it. */
  sign(
    a: Point,
    b: Point,
    right: number,
    y: number,
    text: string,
    high: number,
    color?: string,
    glow?: boolean,
    out?: number,
  ) {
    const [p, q] = this.ring([a, b]);
    this.words.on(p, q, right, y, text, high, color, glow, out);
  }

  /** Boards over the doors of shops, each on the wall closest to it. */
  shops(ring: Point[], y: number, list: Shop[], out = 0.12) {
    const p = facingOut(ring);
    for (const [x, z, name, board = "#2b2e31", letters = "#f5f5f2"] of list) {
      let best = { a: p[0], b: p[1], right: 0, d: Number.POSITIVE_INFINITY };
      p.forEach((a, i) => {
        const b = p[(i + 1) % p.length];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const t = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l;
        const right = Math.min(
          Math.max(t, Math.min(4, l / 2)),
          l - Math.min(4, l / 2),
        );
        const d = Math.hypot(
          a[0] + ((b[0] - a[0]) * right) / l - x,
          a[1] + ((b[1] - a[1]) * right) / l - z,
        );
        if (d < best.d) best = { a, b, right, d };
      });
      const { a, b, right } = best;
      const [q0, q1] = this.ring([a, b]);
      const wide = Math.max(name.length * 0.42 + 1.2, 4);
      const [mx, mz] = before(q0, q1, right, out);
      const n = outward(q0, q1);
      const was = this.m.fine;
      this.m.fine = true;
      this.m.box(
        [mx, y, mz],
        [wide, 1, 0.24],
        paint(board, 0.5),
        Math.atan2(n[0], n[1]),
      );
      this.m.fine = was;
      this.words.on(
        q0,
        q1,
        right,
        y + 0.52,
        name.toUpperCase(),
        0.5,
        letters,
        true,
        out + 0.16,
      );
    }
  }

  build() {
    const group = this.m.build();
    if (this.words.some) group.add(this.words.build(1500));
    return group;
  }
}

/** Corners of an outline so that walls between them are seen left to right. */
export function facingOut(ring: Point[]): Point[] {
  let area = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    area += x * v - u * z;
  });
  return area < 0 ? ring : [...ring].reverse();
}

export type Spot = [string, () => THREE.Group, Point];
/** A place for the list of landmarks: its name, how to build it, and where. */
export const spot = (
  name: string,
  at: Point,
  build: (place: Place) => void,
  reach?: number,
): Spot => [
  name,
  () => {
    const place = new Place(at, reach);
    build(place);
    return place.build();
  },
  [at[0] + ORIGIN[0], at[1] + ORIGIN[1]],
];

/** Lit glass of shops behind slim posts. */
export const shopGlass: Look = (w, storey) =>
  facade("#3a3f42", "#5c6c70", {
    pane: w / Math.max(Math.round(w / 2.4), 1),
    storey,
    band: 0.06,
    pier: 0.05,
    depth: 0.2,
  });
export const warm = lamp("#ffdca4", 0.8);
export type { Finish, Vec };
export { THREE };
