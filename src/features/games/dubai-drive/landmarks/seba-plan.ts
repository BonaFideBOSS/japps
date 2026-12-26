// Plan of Al Seba Street in Dubai Marina between the mosque and the car park of the
// First Collection: heights of the ground and how models are placed. All places are
// metres of the plan of the marina, x east and z south, as in marina-east-plans.ts.
import * as THREE from "three";
import { adopt, type Point } from "./kit";
import { Street } from "./street-kit";

/** Where that plan begins in the world. */
export const MARINA: Point = [-13600, 13200];

const ease = (from: number, to: number, v: number) => {
  const t = Math.min(Math.max((v - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
};

/**
 * Height of the street above the sea. It rises evenly towards the bridge, a hand
 * above the ground of the map, and meets that ground at both ends.
 */
export const lie = (x: number, z: number) =>
  2.503 -
  0.0027 * (x + 950) +
  0.00108 * (z - 1000) -
  0.037 * ease(-804, -791, x) -
  0.031 * ease(-1140, -1152, x);

/** Asphalt and paving above that height. */
export const ROAD = 0.08;
export const WALK = 0.225;
/** Height of the paving at a place. */
export const paving = (x: number, z: number) => lie(x, z) + WALK;

/** A model about a place of the plan; `build` gets that place as its middle. */
export function part(
  name: string,
  middle: Point,
  build: (at: (p: Point) => Point, m: Street) => THREE.Object3D[] | undefined,
  { reach = 200, span = 240 } = {},
): { group: THREE.Group; at: Point } {
  const group = new THREE.Group();
  group.name = name;
  group.userData.placed = true;
  const at = ([x, z]: Point): Point => [x - middle[0], z - middle[1]];
  group.userData.raise = () => {
    group.position.y = 0;
    const m = new Street(reach, span);
    const more = build(at, m) ?? [];
    adopt(group, new THREE.Group().add(...more, m.build()));
  };
  return { group, at: [middle[0] + MARINA[0], middle[1] + MARINA[1]] };
}
