// Ground for the scenes of The Walk and The Beach: places and directions in metres of
// the plan, and all parts of the street kit in one group for each scene.
import { along, PLAN } from "./jbr-kit";
import type { Point } from "./kit";
import { walkSkin } from "./marina-walk-skin";
import { Street } from "./street-kit";

/** Height of the paving that covers the ground between houses and kerbs. */
export const PAVE = 0.215;

export class Stage {
  readonly m: Street;
  private readonly mid: Point;
  constructor(mid: Point, reach = 90) {
    this.mid = mid;
    this.m = new Street(reach);
  }

  /** From the plan to metres of the model. */
  p([x, z]: Point): Point {
    return [x - this.mid[0], z - this.mid[1]];
  }
  /** Where the model stands in the world. */
  get place(): Point {
    return [this.mid[0] + PLAN[0], this.mid[1] + PLAN[1]];
  }

  /** x runs from a to b, z out to the viewer, for whom a lies at the left. */
  on(a: Point, b: Point, build: (l: number) => void, y = PAVE) {
    along(this.m, this.p(a), this.p(b), (l) =>
      this.m.at(0, y, 0, 0, () => build(l)),
    );
    return this;
  }
  /** One thing that looks to compass direction `to`: 0 north, 90 east. */
  at(spot: Point, to: number, build: () => void, y = PAVE) {
    const [x, z] = this.p(spot);
    this.m.at(x, y, z, Math.PI - (to * Math.PI) / 180, build);
    return this;
  }
  pave(ring: Point[], finish: Parameters<Street["plate"]>[1], y = PAVE) {
    this.m.plate({ y, p: ring.map((q) => this.p(q)) }, finish);
    return this;
  }
  build() {
    return this.m.build(walkSkin());
  }
}

/** Outline of a rectangle between two corners. */
export const field = (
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
/** `n` places from x0 to x1. */
export const spread = (x0: number, x1: number, n: number) =>
  Array.from({ length: n }, (_, i) =>
    n < 2 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * i) / (n - 1),
  );
