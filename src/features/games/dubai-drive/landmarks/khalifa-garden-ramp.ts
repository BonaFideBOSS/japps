// The way down to the car park inside the long pool below the Burj Khalifa: walls
// of granite towards the water, a planted bank under yellow light, a ramp of pale
// stone. Its outline is mapped; how deep it goes no picture shows, so it falls no
// further than the ground of the map allows.
import type { Model, Vec } from "./coat";
import {
  Guide,
  laid,
  lay,
  pieces,
  ringOf,
  surface,
} from "./khalifa-garden-lines";
import { granite, slabs } from "./khalifa-garden-skin";
import type { Point } from "./kit";
import { quads } from "./lake-kit";
import { clipped as hedged } from "./marina-walk-skin";
import { plant } from "./street-green";
import { pool, type Street } from "./street-kit";

/** Level of the water around it, and how far the parapet stands above it. */
const [RIM, UP] = [3.95, 0.32];
/** From its upper end by the mall to the tip between the pools. */
const AXIS = new Guide([
  [104.2, 56.6],
  [75.5, 81.5],
]);
const height = (x: number, z: number) => {
  const [u] = AXIS.place(x, z);
  return 3.7 - 1.4 * Math.min(Math.max(u / AXIS.l, 0), 1);
};
const STONE = slabs("#85847f", 0.9, 0.45, { bond: 0.5, joint: 5 });
const WALL = granite(0.25, "#6d6058", "#312923");
const COPE = granite(0, "#8a847e", "#5d5751");
const BANK = hedged("#55702c", "#c7b23a");
/** Upper line of the planted bank, along the water in the north-west. */
const TOP = new Guide([
  [79.4, 69],
  [99.4, 53.8],
]);

/** The parapet around it; at its upper end the ramp is open. */
function walls(m: Model, ring: Vec[]) {
  const [faces, at, copes]: [Vec[], Point[], Vec[]] = [[], [], []];
  const top = RIM + UP;
  let s = 0;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const [u] = AXIS.place((a[0] + b[0]) / 2, (a[2] + b[2]) / 2);
    if (l > 0.05 && u > 3.2) {
      const [nx, nz] = [(a[2] - b[2]) / l, (b[0] - a[0]) / l];
      const p = ([x, , z]: Vec, d: number, y: number): Vec => [
        x + nx * d,
        y,
        z + nz * d,
      ];
      const [y0, y1] = [a, b].map((q) => height(q[0], q[2]) - 0.1);
      faces.push(p(b, 0, y1), p(a, 0, y0), p(a, 0, top), p(b, 0, top));
      at.push([s + l, top - y1], [s, top - y0], [s, 0], [s + l, 0]);
      const low = RIM - 0.1;
      faces.push(
        p(a, 0.3, low),
        p(b, 0.3, low),
        p(b, 0.3, top),
        p(a, 0.3, top),
      );
      at.push([s, top - low], [s + l, top - low], [s + l, 0], [s, 0]);
      copes.push(p(a, 0.3, top), p(b, 0.3, top), p(b, 0, top), p(a, 0, top));
    }
    s += l;
  });
  quads(m, faces, at, WALL);
  const flat = copes.map(([x, , z]): Point => [x, z]);
  quads(m, copes, flat, COPE, [0, 1, 0]);
}

export function ramp(m: Street) {
  const t = surface("ramp to the car park");
  const floor = pieces(t, 5).map(
    (tri) =>
      tri.map(({ p, at }) => ({
        p: [p[0], height(p[0], p[2]), p[2]] as Vec,
        at,
      })) as typeof tri,
  );
  lay(m, laid(floor, AXIS), STONE);
  walls(m, ringOf(t));
  // The bank leans against the wall and is as high as the water at its top.
  const wide = 2.9;
  m.sheet(
    18,
    5,
    (u, v) => {
      const [x, z] = TOP.at(TOP.l * u, -0.3 + (wide + 0.3) * v);
      const rise = Math.cos((v * Math.PI) / 2) ** 0.8;
      const y = height(x, z) - 0.05;
      // Its foot runs straight along the ramp.
      const uneven = 0.1 * Math.sin(u * 31 + v * 5) * Math.sin(v * Math.PI);
      return [x, y + (RIM - 0.1 - y) * rise + uneven, z];
    },
    BANK,
  );
  for (let u = 1.2; u < TOP.l - 0.6; u += 2.35) {
    const [x, z] = TOP.at(u, 1.4);
    const y = (RIM + height(x, z)) / 2;
    plant(m, [x, y, z], "bush", {
      wide: 1.5,
      high: 1.25,
      green: "lime",
      seed: Math.round(u * 7),
    });
    pool(m, [x, y, z], 4.2, "#ffd527", 1.2);
  }
}
