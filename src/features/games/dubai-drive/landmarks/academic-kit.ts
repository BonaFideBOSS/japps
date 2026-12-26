// Ground and colours shared by the models of Dubai International Academic City.
import * as THREE from "three";
import { leaf, Model, paint, paved, stone } from "./coat";
import type { Point } from "./kit";

/**
 * Decimetres of ground above the middle of the site, for every node of the
 * terrain from x = -650 eastwards and z = -410 southwards, 50 m apart.
 */
// biome-ignore format: a table of heights
const GROUND = [
  [54,50,43,35,24,12,2,-5,-8,-8,-6,-9,-12,-15,-18,-20,-22,-21,-20,-18,-15,-12,-8,-4,-2,3],
  [42,39,32,22,8,-1,-6,-8,-8,-9,-10,-14,-15,-14,-15,-17,-17,-17,-15,-14,-12,-9,-6,-2,2,8],
  [32,27,17,6,-4,-8,-11,-12,-12,-11,-10,-9,-7,-6,-6,-6,-4,-3,-8,-9,-8,-5,-2,1,6,12],
  [21,12,2,-5,-10,-12,-14,-15,-13,-9,-4,-1,0,0,0,0,0,4,0,-4,-3,1,3,6,12,17],
  [5,-3,-6,-9,-13,-15,-16,-15,-10,-2,0,0,0,0,0,0,0,0,0,1,5,7,9,13,19,24],
  [-4,-10,-12,-14,-17,-15,-12,-9,-3,0,0,0,0,0,0,0,0,0,0,5,10,11,14,19,24,30],
  [-9,-14,-17,-18,-18,-14,-6,-3,0,0,0,0,0,0,0,0,0,0,0,3,9,12,16,21,27,34],
  [-14,-17,-18,-18,-17,-10,-1,-1,0,0,0,0,0,0,0,0,0,0,0,2,7,14,19,24,31,37],
  [-16,-15,-14,-15,-13,-6,-1,-1,0,0,0,0,0,0,0,0,0,0,0,2,9,17,24,29,36,43],
  [-15,-9,-8,-13,-14,-11,-7,-2,0,0,0,0,0,0,0,0,0,0,0,3,12,23,29,35,43,50],
  [-14,-9,-11,-15,-15,-15,-11,-4,0,0,0,0,0,0,0,0,0,0,0,5,18,30,35,44,56,59],
  [-13,-12,-13,-14,-15,-15,-12,-5,-1,0,0,0,0,0,0,0,0,0,1,11,26,34,40,51,64,64],
  [-8,-10,-12,-13,-13,-13,-11,-6,-2,0,0,0,0,0,0,0,0,0,7,21,34,40,45,53,61,63],
  [-3,-8,-11,-11,-10,-9,-8,-5,-2,0,0,0,0,0,0,0,1,7,18,33,42,46,50,57,63,63],
  [-4,-7,-8,-7,-7,-5,-4,-2,1,2,2,1,1,1,2,4,10,20,32,42,46,51,56,67,74,68],
  [-5,-4,-4,-3,-2,-1,0,2,3,6,7,7,7,10,13,17,26,35,42,46,50,54,62,76,85,76],
  [-1,1,2,2,2,2,3,5,7,9,12,14,18,21,26,32,36,40,45,50,53,58,65,74,82,83],
  [4,6,7,7,7,6,7,8,10,13,16,19,23,27,31,35,39,44,49,54,58,63,67,73,80,86],
  [9,12,13,12,11,10,10,12,14,17,20,23,27,31,35,39,43,48,54,59,63,68,72,77,83,90],
  [16,18,19,17,16,15,13,14,17,20,23,27,31,37,41,44,47,52,57,63,67,73,78,83,89,96],
];
const [WEST, NORTH, NODE] = [-650, -410, 50];

/** Height of the terrain in site metres, on the triangles the game draws. */
export function ground(x: number, z: number) {
  const u = Math.min(Math.max((x - WEST) / NODE, 0), GROUND[0].length - 1.001);
  const v = Math.min(Math.max((z - NORTH) / NODE, 0), GROUND.length - 1.001);
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const [fx, fz] = [u - i, v - j];
  const [a, b] = [GROUND[j][i], GROUND[j][i + 1]];
  const [c, d] = [GROUND[j + 1][i], GROUND[j + 1][i + 1]];
  const h =
    fx > fz ? a + fx * (b - a) + fz * (d - b) : a + fz * (c - a) + fx * (d - c);
  return h / 10;
}

/**
 * One place with its middle at x, z in site metres. What is drawn into `flat`
 * follows the ground; `level` stands on the height its builder gives it.
 */
export function place(
  [x, z]: Point,
  reach: number,
  draw: (flat: Model, level: Model) => void,
) {
  const [flat, level] = [new Model(reach), new Model(reach)];
  draw(flat, level);
  const draped = flat.build();
  draped.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const p = o.geometry.getAttribute("position");
    for (let i = 0; i < p.count; i++)
      p.setY(i, p.getY(i) + ground(x + p.getX(i), z + p.getZ(i)));
  });
  const group = new THREE.Group();
  group.add(...draped.children, ...level.build().children);
  group.position.set(x, 0, z);
  return group;
}

export const RAD = Math.PI / 180;
/** Middle of the ring road round the park. */
export const RING: Point = [-3.46, 3.49];
export const PAVER = paved("#a3957c", 0.4, 0.2);
export const PALE = paved("#a7a49b", 0.4, 0.2);
export const GREY = paint("#6f7374");
export const SLATE = paint("#7f8281");
/** Pavements of the older streets: two shades of warm grey in waves. */
export const DUNE = paint("#857d6e");
export const RED = paved("#8f4b41", 0.8, 0.4);
export const WHITE = paint("#e4e2dc");
export const SOIL = stone("#8d7657");
export const HEDGE = leaf("#5f6c36");
export const DARK = leaf("#454f29");
export const RUELLIA = leaf("#5b5a48");
export const KERB = stone("#b6b3aa");
