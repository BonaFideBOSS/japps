// Hedges and trees of the terraces below the Burj Khalifa: clipped yellow-green
// hedges between path and pool, plumerias on the lawns, old olives before the
// house, date palms on its terrace. Places as measured, see terraces.ts.
import { terraceAt } from "../terraces";
import { HEDGES } from "./khalifa-garden-ground";
import { Guide } from "./khalifa-garden-lines";
import type { Point } from "./kit";
import { groundAt } from "./lake-ground";
import { clipped, hedge, palm, tree } from "./street-green";
import type { Street } from "./street-kit";

const foot = (x: number, z: number) => terraceAt(x, z) ?? groundAt(x, z);

/** Metres of one piece of hedge: each piece shows its leaves by itself. */
const PIECE = 13;

/** Places along a line from one distance to another. */
function part(line: Point[], from: number, to: number): Point[] {
  const { p } = new Guide(line);
  const list: Point[] = [];
  let s = 0;
  for (let i = 1; i < p.length; i++) {
    const [[ax, az], [bx, bz]] = [p[i - 1], p[i]];
    const l = Math.hypot(bx - ax, bz - az);
    for (const u of [Math.max(from - s, 0), Math.min(to - s, l)]) {
      if (u < 0 || u > l || from - s > l || to - s < 0) continue;
      const q: Point = [ax + ((bx - ax) * u) / l, az + ((bz - az) * u) / l];
      const last = list[list.length - 1];
      if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > 0.05)
        list.push(q);
    }
    s += l;
  }
  return list;
}

/** The clipped hedges, first so that the paths beside them have their edge. */
export function hedges(m: Street) {
  let seed = 3;
  for (const [name, line] of Object.entries(HEDGES)) {
    const { l } = new Guide(line);
    const n = Math.max(Math.round(l / PIECE), 1);
    for (let i = 0; i < n; i++)
      hedge(m, part(line, (l * i) / n, (l * (i + 1)) / n + 0.12), 0, {
        wide: 0.54,
        high: name === "D" ? 0.4 : 0.48,
        green: "lime",
        ground: foot,
        seed: seed++,
      });
  }
  const { l } = new Guide(FENCE);
  for (let i = 0, n = Math.round(l / PIECE); i < n; i++)
    hedge(m, part(FENCE, (l * i) / n, (l * (i + 1)) / n + 0.12), BANK, {
      wide: 0.76,
      high: 0.8,
      green: "lime",
      seed: seed++,
    });
  flowers(m);
  for (let i = 0; i < 2; i++)
    hedge(m, BED.slice(i * 2, i * 2 + 3), 0, {
      wide: 0.42,
      high: 0.3,
      green: "ficus",
      ground: foot,
      seed: seed++,
    });
}

/** Low green in the bed beside the path that crosses the upper lawns. */
// biome-ignore format: a list of places
const BED: Point[] = [[27.7, 74.6], [25.6, 78.5], [23.4, 82.3], [20.9, 86.3], [18.4, 90.2]];

/** Level of the bed inside the fence of the promenade. */
const BANK = 1.45;
/** Middle of the hedge that grows in it. */
// biome-ignore format: a list of places
const FENCE: Point[] = [[94.1, 110.3], [89.5, 116.4], [84, 122], [77.8, 127.6], [71.3, 133], [64.1, 138.4], [56.6, 143.5], [48.7, 148.2], [40.6, 152.5], [33.1, 156.5]];

/** Magenta flowers in the lawn, 0.4 m before the wall of the long pool. */
const FLOWERS = new Guide([
  [104.2, 73.8],
  [113.4, 66.2],
]);
function flowers(m: Street) {
  const n = Math.round(FLOWERS.l / 2.4);
  for (let i = 0; i < n; i++) {
    const long = FLOWERS.l / n;
    const [x, z] = FLOWERS.at((i + 0.5) * long);
    const [[ax, az], [bx, bz]] = FLOWERS.p;
    clipped(m, [x, foot(x, z) - 0.02, z], Math.atan2(az - bz, bx - ax), {
      long: long + 0.05,
      wide: 0.62,
      high: 0.42,
      green: "ficus",
      petals: ["magenta"],
      bloom: 0.5,
      seed: 70 + i,
    });
  }
}

/** x, z, height and width of the plumerias. */
// biome-ignore format: a list of places
export const PLUMERIAS: [number, number, number, number][] = [
  [52.2, 105.4, 4.3, 4.6], [45.2, 105, 4.1, 4.3], [39, 110.4, 4.3, 4.6], [73, 101, 4.2, 4.5], [78.3, 97.6, 4.4, 4.7],
  [86.6, 98.6, 4.3, 4.6], [93, 89.5, 4.5, 5], [98.3, 87.6, 4.4, 4.8], [100.6, 79.2, 4.6, 5], [101.8, 75.6, 4.4, 4.9], [24.4, 156.6, 4.2, 4.4],
];
// biome-ignore format: a list of places
const OLIVES: Point[] = [[3.9, 117.8], [2.3, 116], [-0.1, 113.2], [-7.7, 101.5], [-8.6, 100.1], [-9.7, 98.2], [-10.5, 96.6], [-11.8, 94.3], [-14.3, 89], [12.2, 157.8]];
// biome-ignore format: a list of places
const PALMS: Point[] = [[-12.6, 149.2], [-4.4, 148.6], [3, 148], [10.6, 147.4], [18.3, 146.2]];

export function trees(m: Street) {
  OLIVES.forEach(([x, z], i) => {
    tree(m, [x, foot(x, z), z], "olive", {
      high: 4.8 + (i % 3) * 0.3,
      wide: 4.8,
      green: "olive",
      seed: i * 5 + 2,
    });
  });
  for (const [x, z] of PALMS) palm(m, [x, foot(x, z), z], "date", { high: 8 });
}
