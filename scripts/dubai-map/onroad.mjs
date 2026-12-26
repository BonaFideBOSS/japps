// Finds what hand-made models put into the lanes of real roads. Models are set down
// by hand or by rules, and the map below them changes: a square once lay on a street
// that climbs to a flyover, because only level streets have kerbs.
//   node --experimental-strip-types scripts/dubai-map/onroad.mjs [part/parts] [name]
// lists all of them, the worst first; the tests ask for single models.
import * as THREE from "three";
import {
  has,
  inLanes,
  map,
  Tile,
  UNPAVED,
} from "../../tests/dubai-drive-tiles.mjs";

const TILE = 2000;
/** Size of a cell of the lanes, metres. */
const CELL = 0.5;
/** Metres inside of a lane's edge from which something is in the way. */
const DEEP = 0.3;
/** Metres above the asphalt between which something is in the way of a car. */
const [LOW, HIGH] = [0.09, 4.2];
/** Roads from motorways to streets of a quarter, without service roads. */
export const STREET = 5;

const tiles = new Map();
function tileAt(x, z) {
  const [i, j] = [x - map.x0, z - map.z0].map((v) => Math.floor(v / TILE));
  const key = `${i}_${j}`;
  if (!tiles.has(key)) {
    // Neighbours follow each other, so a few tiles are enough.
    if (tiles.size > 9) tiles.delete(tiles.keys().next().value);
    tiles.set(key, has(`tiles/${key}.bin`) ? new Tile(key) : null);
  }
  return tiles.get(key);
}

/** The lanes of a cell with the height of their asphalt, or null. */
function lanesAt(x, z) {
  const tile = tileAt(x, z);
  if (!tile) return null;
  const [u, v] = [x - tile.middle[0], z - tile.middle[1]];
  const lanes = tile.net
    .at(u, v)
    .filter(
      (q) =>
        q.road.kind <= 8 &&
        !(q.road.flag & UNPAVED) &&
        !q.road.hollow &&
        inLanes(q) > DEEP,
    );
  if (!lanes.length) return null;
  const ground = tile.ground(u, v);
  return lanes.map(({ road, y }) => ({
    y: ground + y,
    kind: road.kind,
    name: road.name,
  }));
}

/**
 * Cells of lanes that a model reaches into: where, the class and name of the road,
 * and how high above the asphalt the model reaches there.
 */
export function inTheWay(yard, id) {
  const { at, placed } = yard.places()[id];
  const [x0, , z0] = at;
  const group = yard.build(id);
  const home = tileAt(x0, z0);
  const foot = placed
    ? group.position.y
    : (home?.land(x0 - home.middle[0], z0 - home.middle[1]) ?? 0);
  group.position.set(x0, foot, z0);
  group.updateMatrixWorld(true);
  const cells = new Map();
  const put = (x, y, z) => {
    const [i, j] = [Math.floor(x / CELL), Math.floor(z / CELL)];
    const key = `${i},${j}`;
    let cell = cells.get(key);
    if (cell === undefined) {
      const middle = [(i + 0.5) * CELL, (j + 0.5) * CELL];
      const lanes = lanesAt(...middle);
      cell = lanes && { at: middle, lanes, road: null, high: 0 };
      cells.set(key, cell);
    }
    for (const lane of cell?.lanes ?? []) {
      const up = y - lane.y;
      if (up < LOW || up > HIGH) continue;
      if (!cell.road || lane.kind < cell.road.kind) cell.road = lane;
      cell.high = Math.max(cell.high, up);
    }
  };
  const [a, b, c] = [0, 0, 0].map(() => new THREE.Vector3());
  /** Visits a triangle about every half metre. */
  const sample = () => {
    const long = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a));
    const n = Math.min(Math.max(Math.ceil(long / CELL), 1), 160);
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= n - i; j++) {
        const [s, t] = [i / n, j / n];
        const r = 1 - s - t;
        put(
          a.x * r + b.x * s + c.x * t,
          a.y * r + b.y * s + c.y * t,
          a.z * r + b.z * s + c.z * t,
        );
      }
  };
  const place = new THREE.Matrix4();
  group.traverse((o) => {
    const { position } = o.geometry?.attributes ?? {};
    if (!o.isMesh || !position || o.userData.ghost) return;
    // Of several versions of a thing only the full one counts.
    if (o.parent?.isLOD && o.parent.levels[0].object !== o) return;
    const { index } = o.geometry;
    const count = index ? index.count : position.count;
    const many = o.isInstancedMesh ? o.count : 1;
    const step = 3 * (many > 1 ? Math.max(Math.ceil(count / 1200), 1) : 1);
    for (let k = 0; k < many; k++) {
      place.copy(o.matrixWorld);
      if (o.isInstancedMesh) {
        o.getMatrixAt(k, place);
        place.premultiply(o.matrixWorld);
      }
      for (let i = 0; i < count; i += step) {
        [a, b, c].forEach((p, e) => {
          p.fromBufferAttribute(position, index ? index.getX(i + e) : i + e);
          p.applyMatrix4(place);
        });
        sample();
      }
    }
  });
  yard.clear(id);
  return [...cells.values()].filter((cell) => cell?.road);
}
/** Square metres of some cells. */
export const areaOf = (cells) => cells.length * CELL * CELL;

if (process.argv[1]?.endsWith("onroad.mjs")) {
  const { workbench } = await import("./workbench.mjs");
  const [part = "0/1", wanted = ""] = process.argv.slice(2);
  const [nth, of] = part.split("/").map(Number);
  const { yard } = await workbench();
  const list = [];
  yard.places().forEach(({ name }, id) => {
    if (id % of !== nth || !name.includes(wanted)) return;
    const cells = inTheWay(yard, id);
    const street = cells.filter(({ road }) => road.kind <= STREET);
    const tall = street.filter(({ high }) => high > 0.4);
    if (cells.length) list.push({ name, cells, street, tall });
  });
  list.sort((p, q) => q.tall.length - p.tall.length);
  for (const { name, cells, street, tall } of list) {
    const [x, z] = (tall[0] ?? street[0] ?? cells[0]).at;
    const roads = new Set(
      (street.length ? street : cells).map((c) => c.road.name),
    );
    console.log(
      `${name || "Metro"}: ${areaOf(tall)} m² of streets blocked, ${areaOf(street)} m² covered, ${areaOf(cells)} m² with service roads; ${[...roads].slice(0, 3).join(", ")}; first at ${x}, ${z}`,
    );
  }
}
