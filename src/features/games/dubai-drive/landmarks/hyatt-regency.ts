import { facade, lamp, Model, oval, paint } from "./coat";
import type { Point } from "./kit";

/** Hyatt Regency, Deira, 110 m: a bent slab under a revolving restaurant. */
export function hyattRegency(ring: Point[]) {
  const m = new Model(1200);
  const pale = paint("#d9d2c4", 0.15);
  const wall = facade("#d6cdbc", "#4b6470", {
    pane: 3.6,
    storey: 3.5,
    band: 0.42,
    pier: 0.16,
    depth: 0.7,
  });
  m.solid(
    ring,
    0,
    10,
    facade("#d6cdbc", "#4b6470", {
      pane: 4.5,
      storey: 5,
      band: 0.45,
      pier: 0.2,
      depth: 0.4,
    }),
    pale,
  );
  // The tower as mapped.
  const shaft: Point[] = [
    [-11, -82],
    [-29, -72],
    [-18, -51],
    [-24, -47],
    [-8, -17],
    [-19, 38],
    [8, 84],
    [28, 72],
    [5, 33],
    [20, -25],
  ];
  m.solid(shaft, 10, 98, wall, pale);
  m.solid(shaft, 98, 99.4, pale, pale);
  // Lift core and the round restaurant that turns above it.
  m.at(1, 0, 2, 0, () => {
    m.solid(oval(9, 9, 24), 99, 105, pale, pale);
    m.tower(
      [
        { y: 102, p: oval(9.5, 9.5, 36) },
        { y: 105, p: oval(17, 17, 36) },
      ],
      pale,
      null,
    );
    m.solid(
      oval(17, 17, 36),
      105,
      109,
      facade("#cfc9bd", "#35525f", {
        pane: 2,
        storey: 4,
        band: 0.16,
        pier: 0.06,
        depth: 0.1,
      }),
      pale,
    );
    m.solid(oval(17.6, 17.6, 36), 109, 110.4, pale, pale);
    m.solid(oval(6, 6, 20), 110.4, 114, pale, pale);
    m.box([0, 114.5, 0], [0.6, 0.6, 0.6], lamp("#ff3b2a", 1));
  });
  return m.build();
}
