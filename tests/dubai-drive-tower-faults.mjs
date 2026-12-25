// What may be wrong with a described tower, see scripts/dubai-map/TOWERS.md: for
// dubai-drive-towers.test.mjs, and for authors who look at their drafts.
import { covered, upright } from "./dubai-drive-faces.mjs";
import { boxOf, game, holds } from "./dubai-drive-tiles.mjs";

const { problems } = await import(`${game}/towers/check.ts`);
const { closeTower, raiseTower } = await import(`${game}/towers/raise.ts`);
const { feetOf } = await import(`${game}/towers/tile.ts`);
const { axes, levelsOf } = await import(`${game}/towers/plan.ts`);
const { solids } = await import(`${game}/solids.ts`);
const { occupied } = await import(`${game}/planting.ts`);
const { Mesh } = await import(`${game}/mesh.ts`);
const { TILE } = await import(`${game}/grid.ts`);

export { problems };

const bodyOf = (mesh) => mesh.build("aWall", 4, "aColor");
const flat = () => 0;

/** Everything a tower is built of, on level ground at height 0. */
export function raised(tower) {
  const [walls, tops] = [new Mesh(), new Mesh()];
  const out = { tops, signs: [], names: [], palms: [] };
  raiseTower(tower, flat, walls, out);
  return { ...out, walls, tops, ...closeTower(tower, flat) };
}
export const trianglesOf = ({ walls, solid, glass }) => [
  walls.index.length / 3,
  (solid.index.length + glass.index.length) / 3,
];

/** The outline of a part, whether it stands on the ground or not. */
const planOf = (tower, part) =>
  feetOf({ ...tower, parts: [{ ...part, from: 0 }] })[0];

/** How many towers stand apart in one description: each may take as much. */
function groupsOf(tower) {
  const { count } = levelsOf(tower);
  const groups = [];
  for (const part of tower.parts) {
    if ((part.to ?? count) - (part.from ?? 0) < 10) continue;
    const box = boxOf(planOf(tower, part));
    const near = groups.filter((g) =>
      g.some(
        (b) =>
          b[0] < box[1] + 1 &&
          b[1] > box[0] - 1 &&
          b[2] < box[3] + 1 &&
          b[3] > box[2] - 1,
      ),
    );
    for (const g of near) groups.splice(groups.indexOf(g), 1);
    groups.push([box, ...near.flat()]);
  }
  return Math.max(groups.length, 1);
}

/** Triangles, walls in one plane and words above the roof. */
export function* faultsOf(tower) {
  const levels = levelsOf(tower);
  const { from } = axes(tower);
  const storey = (y) => {
    let k = 0;
    while (k < levels.count && levels.at(k + 1) <= y) k++;
    return k;
  };
  const spotOf = ([x, y, z]) => {
    const [u, w] = from([x, z]).map((v) => v.toFixed(1));
    return `${y.toFixed(1)} m up (storey ${storey(y)}), ${u} m right and ${w} m in front of the middle`;
  };
  const all = raised(tower);
  const [far, close] = trianglesOf(all);
  const many = groupsOf(tower);
  if (far > 1400 * many) yield `${far} triangles from afar`;
  if (close > 9000 * many) yield `${close} triangles close by`;
  const list = [];
  for (const kind of ["walls", "tops", "solid", "glass"]) {
    const body = bodyOf(all[kind]);
    if (!body) continue;
    if (!body.position.every(Number.isFinite))
      yield `${kind} with a corner nowhere`;
    list.push(...upright(body, kind));
  }
  for (const { spot, area, f, g } of covered(list))
    if (area > 1.5 && !hidden(tower, spot, f.n))
      yield `two walls in one plane (${[f.from, g.from].join(" and ")}), ${area.toFixed(1)} m2, ${spotOf(spot)}`;
  const top = levels.total + 8;
  for (const [k, text] of all.names.entries())
    if (all.signs[k * 7 + 1] > top) yield `"${text}" stands above the roof`;
}

/** What lies inside of another part is never seen. */
function hidden(tower, [x, y, z], n) {
  const levels = levelsOf(tower);
  const at = [x + n[0] * 0.3, z + n[2] * 0.3];
  return tower.parts.some((part) => {
    const low = levels.at(part.from ?? 0);
    const high = part.high
      ? low + part.high
      : levels.at(part.to ?? levels.count);
    if (y < low || y > high || part.taper || part.twist || part.lean)
      return false;
    const p = planOf(tower, part);
    return holds({ p, box: boxOf(p) }, ...at);
  });
}

/** What of a tower stands in another building or tower, or on a street of its tile. */
export function* misplaced(tile, tower, towers = []) {
  const { packed, land, arrays } = tile;
  tile.streets ??= occupied({
    ...packed,
    arrays: { ...arrays, b_n: undefined },
    meta: {},
  });
  tile.others ??= [...solids(packed, land)].map((s) => ({
    p: s.outline,
    box: boxOf(s.outline),
  }));
  const mates = towers
    .filter((t) => t !== tower)
    .flatMap(feetOf)
    .map((p) => ({ p, box: boxOf(p) }));
  for (const [k, p] of feetOf(tower).entries()) {
    const box = boxOf(p);
    let [cells, built, road] = [0, 0, 0];
    for (let x = box[0] + 0.5; x < box[1]; x += 1)
      for (let z = box[2] + 0.5; z < box[3]; z += 1) {
        if (!holds({ p, box }, x, z)) continue;
        cells++;
        if ([...tile.others, ...mates].some((o) => holds(o, x, z))) built++;
        // Beyond its edge a tile knows of no streets.
        const here = Math.max(Math.abs(x), Math.abs(z)) < TILE / 2;
        if (here && tile.streets(x, z) & 2) road++;
      }
    const which = `part ${k + 1} on the ground`;
    if (built > cells * 0.02 + 6)
      yield `${built} m2 of ${which} stand in another building`;
    if (road > cells * 0.04 + 12 && !tower.road)
      yield `${road} m2 of ${which} lie on a street`;
  }
}
