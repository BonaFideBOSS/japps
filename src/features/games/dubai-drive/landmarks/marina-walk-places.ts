// Frame for the restaurants and shops along Marina Walk: a stretch of the bank
// with its own model of parts from the street kit, placed by metres along the
// quay and metres inland.
import type * as THREE from "three";
import type { Point } from "./kit";
import { on, type Side } from "./marina-north-kit";
import { trimmed } from "./marina-walk-garden";
import { LEVEL, type Quay } from "./marina-walk-kit";
import { flags, ribs, walkSkin } from "./marina-walk-skin";
import {
  type ParasolLook,
  Street,
  type TerraceLook,
  terrace,
} from "./street-kit";
import { board, type Row } from "./street-signs";

/** Rough ledge stone, its lid of red granite, seats of orange slats. */
const LEDGE = flags("#cbb48c", "#7f6c50", 0.36, 0.1, 0.4);
const LID = flags("#7d4a40", "#3a2421", 1.2, 0.6, 0.35);
const SEAT = ribs("#c9662a", 0.09, "#3a2114");

export class Bay {
  readonly m = new Street(105, 300);
  readonly quay: Quay;
  private middle: Point;

  constructor(quay: Quay, mid: number) {
    this.quay = quay;
    const { x, z } = quay.at(mid);
    this.middle = [x, z];
  }

  /** A point s metres along the bank and d metres inland. */
  at(s: number, d: number): Point {
    const f = this.quay.at(s);
    const l = Math.hypot(...f.left) || 1;
    return this.near([f.x + (f.left[0] / l) * d, f.z + (f.left[1] / l) * d]);
  }

  /** From metres of the site to those of this model. */
  near = ([x, z]: Point): Point => [x - this.middle[0], z - this.middle[1]];

  /** Turn of what looks at the water. */
  turn(s: number) {
    const f = this.quay.at(s);
    return Math.atan2(-f.left[0], -f.left[1]);
  }

  line(from: number, to: number, d: number, step = 2.5): Point[] {
    const n = Math.max(1, Math.round(Math.abs(to - from) / step));
    return Array.from({ length: n + 1 }, (_, i) =>
      this.at(from + ((to - from) * i) / n, d),
    );
  }

  /** Outline that follows the bank between two distances from the water. */
  ring(from: number, to: number, d0: number, d1: number): Point[] {
    return [
      ...this.line(from, to, d0, 5),
      ...this.line(from, to, d1, 5).reverse(),
    ];
  }

  /** Works at a place on the walk; +z looks at the water. */
  stand(s: number, d: number, build: () => void, turn = 0) {
    const [x, z] = this.at(s, d);
    this.m.at(x, LEVEL, z, this.turn(s) + turn, build);
  }

  /** Works on a wall that is given in metres of the site. */
  wall(s: Side, build: () => void) {
    const [x, z] = this.near([s.x, s.z]);
    this.m.at(0, LEVEL, 0, 0, () => on(this.m, { ...s, x, z }, build));
  }

  /** Clipped hedge with its front d metres from the water. */
  hedge(from: number, to: number, d = 8.7, wide = 0.95) {
    trimmed(this.m, this.line(from, to, d), LEVEL, { wide, high: 0.85 });
  }

  /** Tables, chairs and parasols between two distances from the water. */
  seats(
    [from, to]: Point,
    [d0, d1]: Point,
    look: TerraceLook & { parasol?: ParasolLook },
  ) {
    const [s0, s1] = [Math.min(from, to), Math.max(from, to)];
    // A set that is never taken keeps the first row clear of the outline.
    const { sets = [{ seats: 4 }] } = look;
    const [first] = sets;
    const roomy = {
      ...first,
      table: { ...first.table, size: (first.table?.size ?? 0.7) + 0.22 },
      share: 1e-9,
    };
    // In short pieces, so that the rows follow the bend of the bank.
    const n = Math.max(1, Math.round((s1 - s0) / 6.4));
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((k) => s0 + ((s1 - s0) * k) / n);
      const f = this.quay.at((a + b) / 2);
      terrace(this.m, this.ring(a, b, d0, d1), {
        y: LEVEL,
        turn: Math.atan2(f.left[0], f.left[1]),
        margin: 0.02,
        ...look,
        sets: [...sets, roomy],
        seed: (look.seed ?? 1) * 10 + i,
      });
    }
  }

  /** Box of ledge stone with a seat towards the lane, in a gap of the hedge. */
  box(s: number, d = 9.2) {
    this.stand(s, d, () => {
      const { m } = this;
      m.box([0, 0, 0], [2.9, 0.45, 1.1], LEDGE);
      m.box([0, 0.45, 0], [3, 0.07, 1.2], LID);
      m.box([0, 0.52, 0.36], [2.2, 0.06, 0.44], SEAT);
    });
  }

  build(): THREE.Group {
    return this.m.build(walkSkin());
  }
}

/** A lit board that fills a bay above its canopy. */
export const panelOf = (
  b: Bay,
  s: Side,
  color: string,
  rows: Row[],
  { high = 2.2, y = 7.1, wide = s.w - 1.3 } = {},
) =>
  b.wall(s, () =>
    board(b.m, [0, y, -0.14], 0, { w: wide, h: high, color, rows, lit: true }),
  );
