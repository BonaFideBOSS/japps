// The western corner of Nasaq Street, where the court of Stella Maris opens: palms
// in low bushes, a hedge behind the wall with the golden board, a dark pot, the
// barrier and a lamp on a post. Read off a photograph from the pavement before
// Jannah Place, December 2026.
import { lamp, paint } from "./coat";
import type { Point } from "./kit";
import {
  along,
  count,
  globe,
  long,
  near,
  off,
  rod,
  type Street,
  walk,
} from "./nasaq-kit";
import { clipped, palm, plant } from "./street-green";
import { shade } from "./street-kit";
import { lathe } from "./street-shapes";

type Place = (p: Point) => Point;

export function bendCorner(m: Street, to: Place) {
  const at = (p: Point, up = 0): [number, number, number] => {
    const [x, z] = to(p);
    return [x, walk(p) + up, z];
  };
  for (const [p, high, seed] of [
    [[-681.1, 872.2], 4.4, 1],
    [[-678.6, 871.2], 4.3, 2],
    [[-676.7, 870.8], 4.5, 3],
    [[-675, 870.2], 4.4, 4],
    [[-672.6, 870.1], 5.2, 5],
  ] as [Point, number, number][])
    palm(m, at(p), "washingtonia", { high, turn: seed * 1.3 });
  // Low dark bushes at their feet, a clipped hedge towards the wall.
  for (const i of count(0, 8))
    plant(m, at(off([-683.4, 873.2], [-673.4, 870.9], i * 1.25)), "bush", {
      wide: 1.5,
      high: 0.7,
      green: "ficus",
      seed: i * 3,
    });
  const [a, b]: Point[] = [
    [-673.8, 873.6],
    [-669.9, 876],
  ];
  clipped(m, at(off(a, b, long(a, b) / 2)), along(to(a), to(b)), {
    long: long(a, b),
    wide: 1.1,
    high: 1.55,
    green: "ficus",
    seed: 5,
  });
  // A tall dark pot between the two lanes.
  const pot = at([-669.2, 883.2]);
  lathe(
    m,
    pot,
    [0.26, 0, 0.42, 0.55, 0.36, 0.92, 0.3, 0.9],
    paint("#3b3c3e", 0.12),
    10,
  );
  plant(m, [pot[0], pot[1] + 0.85, pot[2]], "bush", {
    wide: 0.9,
    high: 0.75,
    green: "olive",
    seed: 8,
  });
  shade(m, pot, 0.9, 0.9, 0, { round: true });
  // Barrier: a white box and its arm across the way in.
  const [x, y, z] = at([-670.6, 878.3]);
  const turn = along(to([-670.6, 878.3]), to([-672.2, 881.6]));
  m.at(x, y, z, turn, () => {
    const white = paint("#e6e5e0", 0.14);
    m.box([0, 0, 0], [0.36, 1.08, 0.3], white);
    m.box([0, 1.08, 0], [0.4, 0.05, 0.34], paint("#c23a30", 0.12));
    m.box([1.95, 0.9, 0.2], [3.7, 0.09, 0.05], white);
    near(m, () => {
      for (const k of count(0, 3))
        m.box(
          [0.7 + k * 0.9, 0.895, 0.2],
          [0.4, 0.1, 0.056],
          paint("#c23a30", 0.12),
        );
    });
    shade(m, [0, 0, 0], 0.4, 0.36);
  });
  // Lamp ball on a slim post.
  const [u, v, w] = at([-674.4, 874.6]);
  rod(m, [u, v, w, u, v + 2.8, w], 0.04, paint("#d9d8d3", 0.1), 7);
  globe(m, [u, v + 2.8, w], 0.16, lamp("#fff6e2", 1), paint("#d9d8d3", 0.1));
}
