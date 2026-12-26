// All hand-made models by number, whether they are built in the worker or, when
// that does not work, on the page. Both count them in the same order.

import type * as THREE from "three";
import { stamped } from "../format";
import { stage } from "../layers";
import type { MetroMap } from "../metro/data";
import { buildMetro } from "../metro/index";
import { buildLandmarks } from "./index";
import type { Point } from "./kit";

export interface Site {
  footprints: Record<string, Point[]>;
  /** World position of the map's north-west corner. */
  corner: Point;
  /** Where the files of the map are. */
  base: string;
}

/** What the world has to know of a model before it is built. */
export interface Place {
  name: string;
  at: [number, number, number];
  /** Metres within which it is worth building. */
  within: number;
  /** Stands at its surveyed height instead of on the ground of the map. */
  placed: boolean;
  /** Metres above the ground, for what stands on a raised deck. */
  lift: number;
}

export class Yard {
  private groups: THREE.Group[];
  /** The metro is there as well. */
  complete = false;

  constructor(site: Site, skin: THREE.Material) {
    this.groups = buildLandmarks(site.footprints, skin, site.corner);
  }

  /** The metro comes with a file of its own and is numbered last. */
  async addMetro(base: string) {
    const answer = await fetch(stamped(`${base}/metro.json`));
    if (!answer.ok) throw new Error(answer.statusText);
    this.groups.push(...buildMetro((await answer.json()) as MetroMap));
    this.complete = true;
  }

  get size() {
    return this.groups.length;
  }

  places(from = 0): Place[] {
    return this.groups
      .slice(from)
      .map(({ name, position, userData: { within, placed, lift } }) => ({
        name,
        at: position.toArray(),
        within: within ?? Number.POSITIVE_INFINITY,
        placed: placed ?? false,
        lift: lift ?? 0,
      }));
  }

  /**
   * Fills the group of a model: with all of it, or `early` with no more than
   * what always shows, see `stage` in layers.ts.
   */
  build(id: number, early = false): THREE.Group {
    const group = this.groups[id];
    stage.early = early;
    try {
      group.userData.raise();
    } finally {
      stage.early = false;
    }
    return group;
  }

  /** Lets go of a model that has been handed over; it can be built again. */
  clear(id: number) {
    this.groups[id].clear();
  }
}
