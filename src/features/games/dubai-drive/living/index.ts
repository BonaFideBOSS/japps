// What moves in the city although nobody is about: cranes and hoists of its building
// sites, with their lamps. Made once with the world, which calls `look` in every
// frame and `settle` when more of the ground is known.
import * as THREE from "three";
import { shared } from "../shaders";
import { Escalators } from "./escalators";
import { ESCALATORS } from "./escalators-data";
import { Falls } from "./falls";
import { welding } from "./flash-kinds";
import { Flashes } from "./flashes";
import { Floods } from "./floods";
import { Machines } from "./machines";
import { decide, rest, runs } from "./rest";
import { Sail } from "./sail";
import { Screens } from "./screens";
import { SCREENS } from "./screens-data";
import { FLOODS, SITES, WELDS } from "./sites-data";
import { worksFloods, worksLights } from "./works-plan";

/** Meshes of this folder that may be on at one place. */
const MOST = 6;

/** Height of the ground at a place, null where it is not known yet. */
type Ground = (x: number, z: number) => number | null;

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
  private screens = new Screens(SCREENS);
  private falls = new Falls();
  private sail = new Sail();
  private escalators = new Escalators(ESCALATORS);

  constructor() {
    this.group.name = "Living";
    this.group.add(
      this.machines.group,
      this.floods.mesh,
      this.flashes.mesh,
      this.screens.mesh,
      this.falls.mesh,
      this.sail.mesh,
      this.escalators.mesh,
    );
  }

  /**
   * Puts everything on the ground, as far as that is known by now. What hangs on a
   * model asks for `seat`, where models stand: the ground or a deck of the map.
   */
  settle(ground: Ground, seat = ground) {
    this.hour = -1;
    this.machines.settle(ground);
    this.floods.settle(ground);
    this.flashes.settle(ground);
    this.screens.settle(seat);
    this.falls.settle(ground);
    this.sail.settle(ground);
    this.escalators.settle(seat);
  }

  private last = new THREE.Vector3(Number.POSITIVE_INFINITY, 0, 0);
  private hour = -1;

  /**
   * Chooses what is close enough to be drawn; next to nothing while standing. Wherever
   * one is, at most six of these meshes are on (tested in dubai-drive-living.test.mjs).
   */
  look(eye: THREE.Vector3) {
    decide();
    const night = shared.uNight.value;
    this.machines.look(eye, night);
    // Three metres further nothing else has come near.
    const hour = night + rest.value * 2 + runs.value * 4;
    if (hour === this.hour && this.last.distanceTo(eye) < 3) return;
    this.hour = hour;
    this.last.copy(eye);
    this.floods.look(eye, night);
    this.flashes.look(eye, rest.value > 0);
    this.screens.look(eye);
    this.escalators.look(eye);
    this.falls.look(eye);
    this.sail.look(eye, night);
    // Where too much comes together, what is smallest in the picture gives way.
    for (const { mesh } of [this.sail, this.flashes])
      if (this.shown() > MOST) mesh.visible = false;
  }
  /** Meshes that are drawn into the view itself right now. */
  private shown() {
    const { meshes } = this.machines;
    const mine = [this.flashes, this.screens, this.falls, this.sail];
    return (
      meshes.reduce((n, mesh) => n + (mesh.visible ? 1 : 0), 0) +
      [...mine, this.escalators].reduce(
        (n, { mesh }) => n + (mesh.visible ? 1 : 0),
        0,
      )
    );
  }

  dispose() {
    this.machines.dispose();
    this.floods.dispose();
    this.flashes.dispose();
    this.screens.dispose();
    this.falls.dispose();
    this.sail.dispose();
    this.escalators.dispose();
  }
}
