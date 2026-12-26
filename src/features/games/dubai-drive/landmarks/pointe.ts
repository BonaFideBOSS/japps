// The tip of the Palm's trunk in December 2026: Palm Crown under construction,
// where The Pointe stood until 2025. See pointe-plan.ts for the sources.
import * as THREE from "three";
import { Model } from "./coat";
import type { Point } from "./kit";
import {
  LEVEL,
  POINTE_AT,
  POINTE_TURN,
  SHELLS,
  type Spot,
} from "./pointe-plan";
import { shells } from "./pointe-shells";
import { ringRoad, SITE_PARTS } from "./pointe-site";

/** A place of the plan in the world. */
function world([b, a]: Spot): Point {
  const [c, s] = [Math.cos(POINTE_TURN), Math.sin(POINTE_TURN)];
  return [POINTE_AT[0] + b * c - a * s, POINTE_AT[1] - b * s - a * c];
}

/**
 * A model that turns with the plan and stands at the height of the site, which
 * is level, whatever the coarse ground of the map does at its rims.
 */
function placed(name: string, at: Spot, build: () => THREE.Object3D) {
  const group = new THREE.Group();
  group.name = name;
  group.userData.placed = true;
  group.userData.raise = () => {
    group.position.y = LEVEL;
    group.rotation.y = POINTE_TURN;
    for (const child of [...build().children]) group.add(child);
  };
  return [group, ...world(at)] as [THREE.Group, number, number];
}

/** Neighbours in one model, so that fine parts show from close by only. */
const ROWS: [from: number, to: number][] = [
  [0, 4],
  [4, 7],
  [7, 10],
  [10, 13],
  [13, 17],
  [17, 20],
  [20, 23],
  [23, 27],
  [27, 30],
  [30, 34],
  [34, 38],
];

const middle = (list: Spot[]): Spot => [
  list.reduce((sum, [b]) => sum + b, 0) / list.length,
  list.reduce((sum, [, a]) => sum + a, 0) / list.length,
];

export function palmCrown(): [THREE.Group, number, number][] {
  return [
    ...ROWS.map(([from, to]) => {
      const list = SHELLS.slice(from, to);
      const at = middle(list.map((s) => s.at));
      return placed("Palm Crown shells", at, () => shells(list, at).build());
    }),
    placed("Palm Crown road", [0, 0], () => new THREE.Group().add(ringRoad())),
    ...SITE_PARTS.map(({ at, reach, build }) =>
      placed("Palm Crown site", at, () => {
        const m = new Model(reach);
        m.at(-at[0], 0, at[1], 0, () => build(m));
        return m.build();
      }),
    ),
  ];
}
