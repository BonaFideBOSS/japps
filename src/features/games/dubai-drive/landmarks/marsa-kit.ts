// What the houses at Al Marsa Street and the junction with Al Sayorah Street share:
// places in the plan of Dubai Marina, walls hung with metal panels, balconies in
// long strips and in drums round a corner. Measured on photographs from the
// street, December 2026.
import * as THREE from "three";
import { type Finish, metal, paint, stone, type Vec } from "./coat";
import { type Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import { pane, Street } from "./street-kit";

/** Origin of the plan of the Marina in the world; x runs east, z south. */
export const PLAN: Point = [-13600, 13200];

/** The paving of these models lies so far above the ground, a finger over that of the map. */
export const PAVED = 0.235;

/** One model with its middle at a place of the plan. */
export const marsaPart = (
  name: string,
  at: Point,
  build: (m: Street, near: (p: Point) => Point) => unknown,
  reach: Point = [90, 320],
  /** Meshes of another kind, such as the ground. */
  more: () => THREE.Object3D[] = () => [],
) => ({
  name,
  at: [PLAN[0] + at[0], PLAN[1] + at[1]] as Point,
  build: () => {
    const m = new Street(...reach);
    build(m, ([x, z]) => [x - at[0], z - at[1]]);
    const all = m.build();
    for (const one of more()) all.add(one);
    all.position.y = PAVED;
    return new THREE.Group().add(all);
  },
});

/**
 * Works before the wall from a to b, left to right as seen from outside: x runs
 * along it from a, z away from it. `build` is told how long it is.
 */
export function before(
  m: Street,
  a: Point,
  b: Point,
  build: (l: number) => void,
) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  m.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => build(l));
}

/** Panels of metal or stone `wide` metres broad, two to a storey, thin joints. */
export const hung = (
  hex: string,
  wide = 1.2,
  storey = 3.35,
  split = 0.5,
  glow = 0.05,
): Finish => ({
  ...stone(hex, glow),
  grid: [
    Math.round(wide * 20),
    Math.round(storey * 20),
    255,
    Math.round(split * 255),
  ],
});

export const STEEL = metal("#b4b7b7", 0.06);
export const DARK = paint("#26282a", 0.03);

export interface Strip {
  /** Solid front below and above the floor, and the top of the glass. */
  low?: number;
  high?: number;
  rail?: number;
  /** Without floors, for outlines that swing in and out. */
  open?: boolean;
}

/** Balcony fronts along a path, one at each height of a floor. */
export function strips(
  front: Faces,
  glass: Faces,
  path: Point[],
  floors: number[],
  { low = 0.73, high = 0.6, rail = 1.15, open = false }: Partial<Strip> = {},
) {
  for (const y of floors) {
    if (open) front.band(path, y - low, y + high);
    else front.slab(path, y - low, y + high, true, y + 0.04);
    glass.band(path, y + high, y + rail);
  }
}

/**
 * Clear glass on closed balcony fronts: panes along a path, and the thin steel
 * tube that runs on top of them.
 */
export function clearRail(
  m: Street,
  steel: Faces,
  path: Point[],
  floors: number[],
  [y0, y1]: Point,
  { hex = "#a8c9d3", body = 0.24 } = {},
) {
  for (const y of floors) {
    for (let i = 0; i + 1 < path.length; i++) {
      const [[ax, az], [bx, bz]] = [path[i], path[i + 1]];
      pane(
        m,
        [
          [ax, y + y0, az],
          [bx, y + y0, bz],
          [bx, y + y1, bz],
          [ax, y + y1, az],
        ],
        { hex, body },
      );
    }
    steel.band(path, y + y1, y + y1 + 0.045);
  }
}

/** A box of balconies from x0 to x1 before a wall at z = 0. */
export const boxed = (x0: number, x1: number, out: number): Point[] => [
  [x0, 0],
  [x0, out],
  [x1, out],
  [x1, 0],
];

/** Outline of a drum round a corner, from angle a to angle b (0 looks to +z). */
export const drum = (
  [x, z]: Point,
  r: number,
  a: number,
  b: number,
  n = 10,
): Point[] =>
  Array.from({ length: n + 1 }, (_, i): Point => {
    const t = a + ((b - a) * i) / n;
    return [x + Math.sin(t) * r, z + Math.cos(t) * r];
  });

/** An upright piece of wall at depth z; its pattern starts at its lower left. */
export const sheet = (
  m: Street,
  [x0, x1]: Point,
  [y0, y1]: Point,
  z: number,
  finish: Finish,
) => panel(m, x0, x1, y0, y1, z, finish);

/** Floor and ceiling of balconies whose outline is not a simple bow. */
export function floorsOf(
  m: Street,
  ring: Point[],
  floors: number[],
  low: number,
  [top, under]: [Finish, Finish],
) {
  for (const y of floors) {
    m.plate({ y: y + 0.04, p: ring }, top);
    m.plate({ y: y - low, p: ring }, under);
  }
}

/** The steel rail of the window cleaners round a roof, on brackets. */
export function roofRail(m: Street, path: Vec[], every = 2.6, inwards: Vec[]) {
  m.fine = true;
  m.bar(path, 0.055, paint("#dcdcd6", 0.05), 5);
  path.forEach((p, i) => {
    if (i % Math.max(1, Math.round(every / 2.6)) === 0 && inwards[i])
      m.bar([p, inwards[i]], 0.035, paint("#cfcfc9", 0.04), 4);
  });
  m.fine = false;
}
