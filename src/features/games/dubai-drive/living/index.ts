// What moves in the city although nobody is about: cranes and hoists of its building
// sites, with their lamps. Made once with the world, which calls `look` in every
// frame and `settle` when more of the ground is known.
import * as THREE from "three";
import { Floods } from "./floods";
import { Machines } from "./machines";
import { FLOODS, SITES } from "./sites-data";

export class Living {
  readonly group = new THREE.Group();
  private machines = new Machines(
    SITES.map(
      ([kind, x, z, foot, high, jib, heading, roof, yard, wide, ...look]) => ({
        kind,
        at: [x, z],
        foot,
        high,
        jib,
        heading,
        roof,
        yard,
        wide,
        look,
      }),
    ),
  );

  private floods = new Floods(FLOODS);

  constructor() {
    this.group.name = "Living";
    this.group.add(this.machines.group, this.floods.mesh);
  }

  /** Puts everything on the ground, as far as that is known by now. */
  settle(ground: (x: number, z: number) => number | null) {
    this.machines.settle(ground);
    this.floods.settle(ground);
  }

  /** Chooses what is close enough to be drawn; next to nothing while standing. */
  look(eye: THREE.Vector3) {
    this.machines.look(eye);
  }

  dispose() {
    this.machines.dispose();
    this.floods.dispose();
  }
}
