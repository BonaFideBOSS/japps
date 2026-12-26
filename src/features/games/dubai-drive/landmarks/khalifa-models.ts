// Everything of the Burj Khalifa with its place in the city. The parts carry their
// heights above the zero of the map, so they meet whatever the ground does.
import * as THREE from "three";
import { burjKhalifa, khalifaCrowns } from "./burj-khalifa";
import { facade, paint } from "./coat";
import { khalifaPodium } from "./khalifa-base";
import { khalifaDrums } from "./khalifa-drum";
import { AXIS } from "./khalifa-plan";
import { steps } from "./khalifa-shaft";
import { adopt, type Point } from "./kit";

/** An empty group whose model stands at its own height. */
function level(name: string, build: () => THREE.Group) {
  const group = new THREE.Group();
  group.name = name;
  group.userData.placed = true;
  group.userData.raise = () => {
    group.position.y = 0;
    adopt(group, build());
  };
  return group;
}

const parts: [string, () => THREE.Group, Point][] = [
  ["Burj Khalifa", burjKhalifa, AXIS],
  ["Crowns of the Burj Khalifa", khalifaCrowns, AXIS],
  ...khalifaPodium,
  ...khalifaDrums,
];

/** Steel and dark glass as they mix from far away. */
const WALL = facade("#8b8e8d", "#4a565e", {
  pane: 1.3,
  storey: 3.2,
  band: 0.2,
  pier: 0.2,
});
const ROOF = paint("#8b8e8d");

export const khalifaModels = () =>
  parts.map(([name, build, [x, z]]): [THREE.Group, number, number] => {
    const group = level(name, build);
    // This outline is too well known to be guessed by scripts/dubai-map/bodies.mjs.
    if (build === burjKhalifa)
      group.userData.body = steps().map((step) => ({
        ...step,
        wall: WALL,
        roof: ROOF,
      }));
    return [group, x, z];
  });
