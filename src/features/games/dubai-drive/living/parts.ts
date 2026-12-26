// Bars and blocks that machines are put together from. Every corner says to which
// part of the machine it belongs; moves.ts and crane-skin.ts tell the graphics card
// where that part is at the moment.
import { BufferAttribute, InstancedBufferGeometry } from "three";

/** Parts that move on their own, as numbered in crane-skin.ts. */
export const PART = {
  /** Stands still; sideways in halves of its width. */
  mast: 0,
  /** Turns with the turntable: x along the jib, y above the turntable, z right. */
  top: 1,
  /** Along the jib from 0 to 1, then metres up and to the right of it. */
  jib: 2,
  trolley: 3,
  hook: 4,
  /** Hangs level at the far end of a jib that is raised. */
  head: 5,
  /** Block between the frame and the stays of such a jib. */
  block: 6,
  load: 7,
  cage: 8,
  /** Second cage of a hoist. */
  twin: 9,
} as const;
/** Heights on a mast that differ from crane to crane. */
export const MAST = { foot: -1, from: -2, to: -3, top: -4 };

/** Mark of bars that are only there when nothing solid is drawn. */
export const ALONE = 7;

/** Which machines have it: added up. */
export const FOR = { level: 1, flat: 2, luffer: 4, hoist: 8, cranes: 7 };

/** Colours: the first three are the crane's own. */
export const HUE = {
  mast: 0,
  head: 1,
  arm: 2,
  concrete: 3,
  cab: 4,
  glass: 5,
  rope: 6,
  hook: 7,
  steel: 8,
  skip: 9,
  board: 10,
  dark: 11,
} as const;

type Vec = readonly [number, number, number];
type Part = keyof typeof PART;
type Hue = keyof typeof HUE;
/** How a wide bar is filled: whole, or as the lattice it stands for from afar. */
export const FILL = { whole: 0, mast: 1, jib: 2, ropes: 3 } as const;

const geometry = (
  lists: Record<string, [number[], number]>,
  index: number[],
) => {
  const g = new InstancedBufferGeometry();
  for (const [name, [list, size]] of Object.entries(lists))
    g.setAttribute(name, new BufferAttribute(new Float32Array(list), size));
  g.setIndex(index);
  return g;
};

/** Bars that always turn their full width to the viewer: two triangles each. */
export class Bars {
  private own: number[] = [];
  private other: number[] = [];
  private bar: number[] = [];
  private ends: number[] = [];
  private index: number[] = [];

  /** A bar from a to b; both may belong to parts of their own. */
  add(
    a: Vec,
    b: Vec,
    wide: number,
    hue: Hue,
    parts: Part | readonly [Part, Part],
    who: number,
    fill: keyof typeof FILL = "whole",
  ) {
    const [p, q] = typeof parts === "string" ? [parts, parts] : parts;
    const first = this.own.length / 3;
    for (const [end, side] of [
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 0],
    ]) {
      this.own.push(...(end ? b : a));
      this.other.push(...(end ? a : b));
      this.bar.push(end * 2 + side, wide, FILL[fill], HUE[hue]);
      this.ends.push(PART[end ? q : p], PART[end ? p : q], who);
    }
    this.index.push(...[0, 1, 2, 0, 2, 3].map((k) => first + k));
    return this;
  }

  get triangles() {
    return this.index.length / 3;
  }

  build() {
    return geometry(
      {
        position: [this.own, 3],
        // Read by three.js, worked out anew in the shader.
        normal: [this.own.map((_, i) => +(i % 3 === 1)), 3],
        aOther: [this.other, 3],
        aBar: [this.bar, 4],
        aEnds: [this.ends, 3],
      },
      this.index,
    );
  }
}

const FACES: [Vec, Vec, Vec][] = [];
for (const [n, u, v] of [
  [
    [1, 0, 0],
    [0, 0, -1],
    [0, 1, 0],
  ],
  [
    [0, 1, 0],
    [1, 0, 0],
    [0, 0, -1],
  ],
  [
    [0, 0, 1],
    [1, 0, 0],
    [0, 1, 0],
  ],
] as [Vec, Vec, Vec][]) {
  FACES.push([n, u, v]);
  FACES.push([n.map((k) => -k) as unknown as Vec, v, u]);
}

/** Solid pieces. */
export class Blocks {
  private position: number[] = [];
  private normal: number[] = [];
  private bit: number[] = [];
  private index: number[] = [];

  /**
   * A box around its middle. `thin` narrows its foot, as of a skip; `kind` says
   * which load it is, see `craneAt`.
   */
  box(
    [x, y, z]: Vec,
    [w, h, d]: Vec,
    hue: Hue,
    part: Part,
    who: number,
    { thin = 1, kind = 0 } = {},
  ) {
    for (const [n, u, v] of FACES) {
      const first = this.position.length / 3;
      for (const [i, j] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const c = [0, 1, 2].map((k) => (n[k] + u[k] * i + v[k] * j) / 2);
        const k = c[1] < 0 ? thin : 1;
        this.position.push(x + c[0] * w * k, y + c[1] * h, z + c[2] * d * k);
        this.normal.push(...n);
        this.bit.push(PART[part], HUE[hue], who, kind);
      }
      this.index.push(...[0, 1, 2, 0, 2, 3].map((k) => first + k));
    }
    return this;
  }

  /** An upright drum or ring. */
  drum(
    [x, y, z]: Vec,
    r: number,
    h: number,
    hue: Hue,
    part: Part,
    who: number,
    sides = 12,
  ) {
    const point = (i: number, up: number, n: Vec) => {
      const a = (i / sides) * Math.PI * 2;
      this.position.push(x + Math.cos(a) * r, y + up, z + Math.sin(a) * r);
      this.normal.push(...n);
      this.bit.push(PART[part], HUE[hue], who, 0);
    };
    for (let i = 0; i < sides; i++) {
      const first = this.position.length / 3;
      for (const [k, up] of [
        [i, 0],
        [i + 1, 0],
        [i + 1, h],
        [i, h],
      ]) {
        const a = (k / sides) * Math.PI * 2;
        point(k, up, [Math.cos(a), 0, Math.sin(a)]);
      }
      this.index.push(...[0, 2, 1, 0, 3, 2].map((k) => first + k));
    }
    for (const up of [0, h]) {
      const first = this.position.length / 3;
      for (let i = 0; i < sides; i++) point(i, up, [0, up ? 1 : -1, 0]);
      for (let i = 1; i < sides - 1; i++)
        this.index.push(
          first,
          first + i + (up ? 1 : 0),
          first + i + (up ? 0 : 1),
        );
    }
    return this;
  }

  get triangles() {
    return this.index.length / 3;
  }

  build() {
    return geometry(
      {
        position: [this.position, 3],
        normal: [this.normal, 3],
        aBit: [this.bit, 4],
      },
      this.index,
    );
  }
}
