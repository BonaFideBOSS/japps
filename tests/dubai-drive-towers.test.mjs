// The towers that were described one by one, see scripts/dubai-map/TOWERS.md: every
// description is sound, stands in its tile, and what is built from it holds together.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { Faults, game, map, Tile } from "./dubai-drive-tiles.mjs";
import { faultsOf, misplaced, problems } from "./dubai-drive-tower-faults.mjs";

const { towersOf } = await import(`${game}/towers/tile.ts`);

const folder = new URL("../scripts/dubai-map/towers/", import.meta.url);
const described = readdirSync(folder)
  .filter((name) => name.endsWith(".json"))
  .flatMap((file) => {
    const { towers } = JSON.parse(readFileSync(new URL(file, folder), "utf8"));
    return towers.map((tower) => ({ file, tower }));
  });

test("every description of a tower is made of known words", () => {
  const wrong = new Faults(0, "mistakes");
  const seen = new Map();
  for (const { file, tower } of described) {
    for (const text of problems(tower))
      wrong.add(`${file}, ${tower.name}: ${text}`);
    for (const id of [tower.id].flat().map((id) => id.slice(0, 8))) {
      if (seen.has(id)) wrong.add(`${id} is ${seen.get(id)} and ${tower.name}`);
      seen.set(id, tower.name);
    }
  }
  wrong.check();
});

/** Tiles that hold a described tower. */
const tiles = map.tiles
  .map(([i, j]) => new Tile(`${i}_${j}`))
  .filter((tile) => towersOf(tile.packed).length);

test("the tiles hold the towers as they are described", () => {
  const own = ({ parts, skins, floors }) =>
    JSON.stringify([parts, skins, floors]);
  const there = new Map(
    tiles
      .flatMap((tile) => towersOf(tile.packed))
      .map((tower) => [tower.id, own(tower)]),
  );
  const late = described.filter(({ tower }) => {
    const id = [tower.id].flat()[0];
    return !there.has(id) || there.get(id) !== own(tower);
  });
  assert.deepEqual(
    late.map(({ tower }) => tower.name),
    [],
    "python scripts/dubai-map/towers.py puts them there",
  );
  assert.equal(there.size, described.length);
});

test("towers are light, whole, never flicker and keep to their plot", () => {
  const wrong = new Faults(0, "faults");
  for (const tile of tiles) {
    const towers = towersOf(tile.packed);
    for (const tower of towers)
      for (const text of [
        ...faultsOf(tower),
        ...misplaced(tile, tower, towers),
      ])
        wrong.add(`${tower.name}: ${text}`);
  }
  wrong.check();
});
