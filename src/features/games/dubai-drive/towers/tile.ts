// The described towers of a map tile, as towers.py has put them into its file.
import type { Packed } from "../format";
import { axes, levelsOf, ringOf } from "./plan";
import type { P2, Placed } from "./words";

export const towersOf = ({ meta }: Packed) =>
  (meta.towers as Placed[] | undefined) ?? [];

/** Numbers of the buildings of the tile that they replace. */
export const replaced = ({ meta }: Packed) =>
  new Set(meta.gone as number[] | undefined);

/** Where the parts of a tower reach the ground: rings of x, z in the tile. */
export function feetOf(tower: Placed): number[][] {
  const { at, from } = axes(tower);
  const ring = tower.ring ?? [];
  const map: P2[] = [];
  for (let i = 0; i < ring.length; i += 2)
    map.push(from([ring[i], ring[i + 1]]));
  return tower.parts
    .filter((part) => !part.from)
    .map((part) => {
      const [x, z] = part.at ?? [0, 0];
      const a = ((part.turn ?? 0) * Math.PI) / 180;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      return ringOf(part, map).p.flatMap(([u, w]) =>
        at([x + u * c + w * s, z + w * c - u * s]),
      );
    });
}

/** Middle, radius and height of each tower, for whoever builds its details. */
export function placesOf(towers: Placed[]) {
  const out: number[] = [];
  for (const tower of towers) {
    const levels = levelsOf(tower);
    let radius = 10;
    for (const foot of feetOf(tower))
      for (let i = 0; i < foot.length; i += 2)
        radius = Math.max(
          radius,
          Math.hypot(foot[i] - tower.x, foot[i + 1] - tower.z),
        );
    out.push(tower.x, tower.z, radius, levels.total);
  }
  return new Float32Array(out);
}
