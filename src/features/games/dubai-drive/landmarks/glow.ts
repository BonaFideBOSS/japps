// Surfaces that look plain by day and shine in a second colour after dark.
import type * as THREE from "three";
import { type Finish, LAMP, landmarkSkin } from "./skin";

let shared: THREE.Material | null = null;
export const glowSkin = () => {
  shared ??= landmarkSkin();
  return shared;
};

export const lit = (night: string, day = "#dcdbde"): Finish => ({
  kind: LAMP,
  a: day,
  b: night,
});
