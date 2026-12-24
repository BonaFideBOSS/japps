// Everything modelled by hand in old Dubai: name, model and place in the world.
import type * as THREE from "three";
import type { Point } from "./kit";
import { deira } from "./old-deira";
import { fahidi } from "./old-fahidi";
import { fahidiMosque, MOSQUE_AT } from "./old-mosque";
import { quays } from "./old-quays";
import { seef } from "./old-seef";

export const oldTown: [string, () => THREE.Group, Point][] = [
  ...fahidi,
  ["Al Fahidi Mosque", fahidiMosque, MOSQUE_AT],
  ...deira,
  ...quays,
  ...seef,
];
