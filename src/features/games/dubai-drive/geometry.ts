// Turns decoded map tiles into triangle buffers. Runs inside the worker and
// has no dependency on the renderer, so it can be tested on its own.
import { buildings } from "./buildings";
import { decksNear, takenByDeck } from "./decks";
import type { Packed } from "./format";
import type { Greens } from "./greens";
import { TILE } from "./grid";
import { plotGround, plotOf, plotPlants, plotWalls } from "./homes/plot";
import { aroundOf } from "./homes/tile";
import {
  type Ground,
  hash,
  Mesh,
  type MeshData,
  split,
  squareOf,
  weld,
} from "./mesh";
import { occupied, plant } from "./planting";
import { lines, ROAD_SIZE, roads, splitRoad } from "./roads";
import { BOULDER } from "./rubble";
import { ROAD, Solid } from "./solid";
import { placesOf, towersOf } from "./towers/tile";

export { loft, type Ring } from "./buildings";
export { type Fitout, fitout, PLOT } from "./fitout";
export * from "./mesh";
export { occupied } from "./planting";
export { buildMajorRoads } from "./roads";

export interface TileData {
  /** In pieces, so that what lies out of view need not be drawn. */
  buildings: MeshData[];
  /** Parapet insides and roof plant. */
  tops: MeshData[];
  /** Shop boards and letters, see boards.ts. */
  signs: Float32Array;
  signNames: string[];
  roads: MeshData[];
  /** Bridges, walls and railings in pieces that can be left out of view. */
  structures: MeshData[];
  /** What carries a road until the hand-made bridge at that point stands. */
  girders: { data: MeshData; x: number; z: number }[];
  /** Parapets, guard rails and gantries, lost from sight before the bridges. */
  rails: MeshData[];
  /** Posts and benches that only show from nearby. */
  trims: MeshData[];
  /** Garden walls by squares of 500 m. */
  walls: MeshData[];
  lids: MeshData | null;
  /** Instances: x, y, z, rotation, scale per item, keyed by kind. */
  points: Record<number, Float32Array>;
  /** x, y, z, rotation and type of every street lamp. */
  lamps: Float32Array;
  /** x, y, z of the light of every lamp on a quay. */
  quayLights: Float32Array;
  /** x, y, z, rotation, scale of mosque parts. */
  domes: Float32Array;
  minarets: Float32Array;
  solar: Float32Array;
  /** x, y, z, kind, confidence for every named place. */
  labels: Float32Array;
  names: string[];
  streets: string[];
  /** x, z, dx, dz, street index: sampled along named streets. */
  streetPoints: Float32Array;
  /** Strips of lawn and soil for the ground paint. */
  beds: number[];
  /** Paving and lawns of gardens, see plotGround. */
  yards: number[];
  /** x, z, radius and height of the towers with parts for close by. */
  towers: Float32Array;
}

/** A breakwater that carries a road has its boulders beside the asphalt, not on it. */
export function besideRoads(
  stones: number[],
  busy: ReturnType<typeof occupied>,
) {
  const kept: number[] = [];
  for (let k = 0; k < stones.length; k += 5) {
    const [x, , z, , size] = stones.slice(k, k + 5);
    const reach = 0.6 + size;
    const taken = [
      [0, 0],
      [reach, 0],
      [-reach, 0],
      [0, reach],
      [0, -reach],
    ].some(
      ([u, v]) =>
        // Beyond the border nothing is known, and the neighbour has its own.
        Math.max(Math.abs(x + u), Math.abs(z + v)) < TILE / 2 &&
        busy(x + u, z + v) & 2,
    );
    if (!taken) kept.push(...stones.slice(k, k + 5));
  }
  return kept;
}

/** The roads of a tile, a tenth of its work, for whoever arrives before its houses. */
export function buildLanes(data: Packed, ground: Ground) {
  const { surface, solid } = roads(
    data,
    ground.bare ?? ground,
    new Solid(),
    new Solid(),
  );
  const lanes = splitRoad(surface.build("aRoad", ROAD_SIZE, "aCode"));
  return {
    roads: split(weld(lanes), 16000),
    structures: split(solid.build(), 30000),
  };
}
export type Lanes = ReturnType<typeof buildLanes>;

export function buildTile(
  data: Packed,
  ground: Ground,
  /** Where the satellite sees trees. */
  greens?: Greens,
): TileData {
  const { arrays, meta } = data;
  // Streets run beneath raised decks, houses and people stand on them.
  const street = ground.bare ?? ground;
  const [rails, trim] = [new Solid(), new Solid()];
  const made = roads(data, street, rails, trim);
  const { surface, solid, lid, streets } = made;
  const quayLights: number[] = [];
  lines(data, street, solid, trim, quayLights);

  const points: Record<number, number[]> = {};
  const [ox, oz] = ground.origin ?? [0, 0];
  const raised = ground.origin ? decksNear(ox, oz, TILE) : [];
  const add = (k: number, x: number, z: number, turn: number, size: number) => {
    const y = ground(x, z);
    // Raised decks bring their own planters: nothing sprouts from the asphalt
    // on them or from the lanes that lead beneath them.
    if (Math.abs(y - street(x, z)) > 0.02) return;
    if (takenByDeck(raised, x + ox, z + oz, 1)) return;
    points[k] ??= [];
    points[k].push(x, y, z, turn, size);
  };
  const busy = occupied(data);
  const p = arrays.p ?? [];
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i] / 10;
    const z = p[i + 1] / 10;
    let kind = p[i + 2];
    const r = hash(x, z);
    // Mapped trees and rows are mostly date palms; wild cover is mostly ghaf.
    if (kind < 2) kind = r < 0.6 ? 1 : r < 0.8 ? 0 : r < 0.92 ? 41 : 42;
    else if (kind === 12) {
      // Parks are groves and open lawns, not one even spread of trees.
      if (greens && greens(x, z) < -0.3 && (r * 7.7) % 1 < 0.75) {
        // Between houses the pale spots of the photo are roofs, not lawns.
        const house = [14, 24].some(
          (d) =>
            busy(x + d, z) & 1 ||
            busy(x - d, z) & 1 ||
            busy(x, z + d) & 1 ||
            busy(x, z - d) & 1,
        );
        if (!house) continue;
      }
      kind = r < 0.2 ? 1 : r < 0.62 ? 0 : r < 0.86 ? 40 : 41;
      // Undergrowth between the trees of parks and gardens.
      for (let s = 0; s < 2; s++) {
        const a = (r + s * 0.37) * 6.28;
        const [u, v] = [x + Math.cos(a) * 3.4, z + Math.sin(a) * 3.4];
        const size = hash(u, v);
        if (!busy(u, v)) add(size > 0.95 ? 46 : 13, u, v, a, 0.7 + size * 0.7);
      }
    }
    const grows = kind < 2 || kind > 39;
    if (grows && busy(x, z) & 1) continue;
    add(kind, x, z, r * Math.PI * 2, grows ? 0.72 + hash(z, x) * 0.6 : 1);
  }
  // Street lamps come as x, z, height (cm), angle and type, see street_tiles.py.
  const lamps: number[] = [];
  const u = arrays.u ?? [];
  for (let i = 0; i < u.length; i += 5) {
    const [x, z] = [u[i] * 0.04, u[i + 1] * 0.04];
    const y = ground(x, z) + ROAD + (u[i + 2] ? u[i + 2] / 100 : 0.15);
    lamps.push(x, y, z, u[i + 3] / 5000, u[i + 4]);
  }
  const { plants, beds } = plant(
    data,
    busy,
    ground.origin ?? [0, 0],
    greens,
    points,
  );
  for (const [kind, list] of Object.entries(plants))
    for (let i = 0; i < list.length; i += 4)
      // The sea bed lies at zero.
      if (ground(list[i], list[i + 1]) > 0.8)
        add(Number(kind), list[i], list[i + 1], list[i + 2], list[i + 3]);
  // Placed by the map build: x, z, kind, rotation and size in hundredths.
  const q = arrays.q ?? [];
  for (let i = 0; i < q.length; i += 5)
    add(q[i + 2], q[i] / 10, q[i + 1] / 10, q[i + 3] / 100, q[i + 4] / 100);

  const shells = buildings(data, ground, busy);
  const stones = besideRoads(shells.stones, busy);
  if (stones.length) points[BOULDER] = stones;
  if (shells.palms.length) {
    points[1] ??= [];
    points[1].push(...shells.palms);
  }
  const walls = Array.from({ length: 16 }, () => new Mesh());
  const yards: number[] = [];
  for (const [s, house] of shells.homes) {
    plotOf(
      s,
      house,
      aroundOf(data, s, (x, z) => (busy(x, z) & 2) > 0),
    );
    plotWalls(walls[squareOf(s.x, s.z)], s, house, ground);
    plotGround(s, house, yards);
    plotPlants(s, house, busy, (kind, x, z, size) =>
      add(kind, x, z, hash(z, x) * 6.283, size),
    );
  }
  const solar: number[] = [];
  const s = arrays.s ?? [];
  for (let i = 0; i < s.length; i += 5) {
    const x = s[i] / 10;
    const z = s[i + 1] / 10;
    solar.push(
      x,
      ground(x, z),
      z,
      s[i + 2] / 10,
      s[i + 3] / 10,
      (-s[i + 4] / 1000) * Math.PI,
    );
  }
  const labels: number[] = [];
  const n = arrays.n ?? [];
  for (let i = 0; i < n.length; i += 4) {
    const x = n[i] / 10;
    const z = n[i + 1] / 10;
    labels.push(x, ground(x, z), z, n[i + 2], n[i + 3]);
  }
  const instances: Record<number, Float32Array> = {};
  for (const [kind, list] of Object.entries(points))
    instances[Number(kind)] = new Float32Array(list);
  // No piece weighs more than about 2 MB, which goes to the card in one frame.
  const wall = (m: Mesh) => split(m.build("aWall", 4, "aColor"), 18000);
  const lanes = splitRoad(surface.build("aRoad", ROAD_SIZE, "aCode"));
  return {
    buildings: wall(shells.mesh),
    tops: shells.tops.flatMap(wall),
    signs: new Float32Array(shells.signs),
    signNames: shells.names,
    roads: split(weld(lanes), 16000),
    structures: split(solid.build(), 30000),
    girders: made.girders.flatMap(({ solid, x, z }) => {
      const data = solid.build();
      return data ? [{ data, x, z }] : [];
    }),
    rails: split(rails.build(), 12000, true),
    trims: split(trim.build(), 9000, true),
    walls: walls.flatMap(wall),
    lids: lid.build("aNone", 1),
    points: instances,
    lamps: new Float32Array(lamps),
    quayLights: new Float32Array(quayLights),
    domes: new Float32Array(shells.domes),
    minarets: new Float32Array(shells.minarets),
    solar: new Float32Array(solar),
    labels: new Float32Array(labels),
    names: meta.names as string[],
    streets: meta.streets as string[],
    streetPoints: new Float32Array(streets),
    beds,
    yards,
    towers: placesOf(towersOf(data)),
  };
}
