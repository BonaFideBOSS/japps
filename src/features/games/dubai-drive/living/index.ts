// What moves in the city although nobody is about: cranes and hoists of its building
// sites, with their lamps. Made once with the world, which calls `look` in every
// frame and `settle` when more of the ground is known.
import * as THREE from "three";
import { shared } from "../shaders";
import { rest } from "./crane-skin";
import { welding } from "./flash-kinds";
import { Flashes } from "./flashes";
import { Floods } from "./floods";
import { Machines } from "./machines";
import { rests } from "./moves";
import { FLOODS, SITES, WELDS } from "./sites-data";
import { worksFloods, worksLights } from "./works-plan";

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

  private floods = new Floods([...FLOODS, ...worksFloods]);
  private flashes = new Flashes([
    ...WELDS.flatMap((w) => welding(...w)),
    ...worksLights(),
  ]);

  constructor() {
    this.group.name = "Living";
    this.group.add(this.machines.group, this.floods.mesh, this.flashes.mesh);
  }

  /** Puts everything on the ground, as far as that is known by now. */
  settle(ground: (x: number, z: number) => number | null) {
    this.machines.settle(ground);
    this.floods.settle(ground);
    this.flashes.settle(ground);
  }

  /** Chooses what is close enough to be drawn; next to nothing while standing. */
  look(eye: THREE.Vector3) {
    const { uNight, uRain, uAir } = shared;
    // Only a dust storm makes the air as thick as that.
    const dust = uAir.value.x > 5e-3 ? 1 : 0;
    rest.value = rests(uNight.value > 0.9, uRain.value.w, dust) ? 1 : 0;
    this.machines.look(eye);
  }

  dispose() {
    this.machines.dispose();
    this.floods.dispose();
    this.flashes.dispose();
  }
}
