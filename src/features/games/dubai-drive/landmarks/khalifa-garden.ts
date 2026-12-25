// Everything on the ground between the Burj Khalifa and the lake, with its places.
// Heights are metres above the zero of the map, see terraces.ts.
import * as THREE from "three";
import { petunias, plumerias } from "./khalifa-garden-flowers";
import { ground } from "./khalifa-garden-ground";
import { lamps, rails, sparks } from "./khalifa-garden-lamps";
import { hedges, PLUMERIAS, trees } from "./khalifa-garden-plants";
import { ramp } from "./khalifa-garden-ramp";
import { steps } from "./khalifa-garden-steps";
import { lid, OPENING_AT, opening } from "./khalifa-plaza-opening";
import { planters } from "./khalifa-plaza-planters";
import { flameTrees } from "./khalifa-plaza-trees";
import { addWater, basins } from "./khalifa-pool";
import { adopt, type Point } from "./kit";
import { walkSkin } from "./marina-walk-skin";
import { Street } from "./street-kit";

/** Middle of the terraces. */
const AT: Point = [52, 88];
const PLAZA_AT: Point = [30, 34];
/** An empty group whose model is drawn in metres of the map, heights included. */
function level(name: string, at: Point, build: () => THREE.Group) {
  const group = new THREE.Group();
  group.name = name;
  group.userData.placed = true;
  group.userData.raise = () => {
    group.position.y = 0;
    adopt(group, build());
  };
  return [group, ...at] as [THREE.Group, number, number];
}

const world = (reach: number, at: Point, draw: (m: Street) => void) => {
  const m = new Street(reach, 90);
  m.at(-at[0], 0, -at[1], 0, () => draw(m));
  return m.build(walkSkin());
};

/** Flat things take shadows and throw none. */
const quiet = (group: THREE.Group) => {
  group.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.userData.ghost = true;
    o.receiveShadow = true;
  });
  return group;
};

export const khalifaGarden = (): [THREE.Group, number, number][] => [
  level("Terraces below the Burj Khalifa", AT, () => {
    const draw = (m: Street) => {
      ground(m);
      steps(m);
    };
    return quiet(world(90, AT, draw));
  }),
  level("Hedges and trees below the Burj Khalifa", AT, () => {
    const [low, high] = [new Street(60, 42), new Street(110, 90)];
    const parts: THREE.Object3D[] = [];
    low.at(-AT[0], 0, -AT[1], 0, () => {
      hedges(low);
      parts.push(...petunias(low, AT));
    });
    high.at(-AT[0], 0, -AT[1], 0, () => {
      trees(high);
      parts.push(...plumerias(high, PLUMERIAS, AT));
    });
    const all = new THREE.Group();
    all.add(low.build(walkSkin()), high.build(walkSkin()), ...parts);
    return all;
  }),
  level("Lamps of the terraces below the Burj Khalifa", AT, () => {
    const all = world(60, AT, (m) => {
      lamps(m);
      rails(m);
    });
    return all.add(quiet(world(60, AT, sparks)));
  }),
  level("Way down to the car park below the Burj Khalifa", [90, 69], () =>
    world(70, [90, 69], ramp),
  ),
  level("Planters before the Burj Khalifa", PLAZA_AT, () => {
    const m = new Street(70, 90);
    const parts: THREE.Object3D[] = [];
    m.at(-PLAZA_AT[0], 0, -PLAZA_AT[1], 0, () => {
      planters(m);
      parts.push(...flameTrees(m, PLAZA_AT));
    });
    return new THREE.Group().add(m.build(walkSkin()), ...parts);
  }),
  level("Round opening before the Burj Khalifa", OPENING_AT, () => {
    const all = world(75, OPENING_AT, opening);
    all.add(lid(OPENING_AT));
    return all;
  }),
  level("Pools below the Burj Khalifa", AT, () => {
    let sheets: ReturnType<typeof basins> = [];
    const all = world(90, AT, (m) => {
      sheets = basins(m);
    });
    addWater(all, sheets, AT);
    return all;
  }),
];
