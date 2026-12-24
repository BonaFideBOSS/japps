import { beamPath } from "./cable";
import {
  facade,
  lamp,
  Model,
  metal,
  onWheel,
  oval,
  paint,
  rect,
  type Vec,
} from "./coat";
import { name } from "./jlt-kit";
import { longAxis, type Point } from "./kit";

/**
 * Ain Dubai on Bluewaters Island, 250 m: a triangular-truss rim with 48 glass
 * cabins outside it, tension cables to the spindle and four tapered legs. One
 * turn takes 38 minutes.
 */
export function ainDubai(ring: Point[]) {
  const m = new Model(1500);
  // What turns, and what rides on it.
  const wheel = new Model(1500);
  const cabins = new Model(1500);
  const rate = (Math.PI * 2) / (38 * 60);
  const R = 117;
  const hub = 130;
  const white = paint("#f2f3f1", 0.16);
  const steel = metal("#e4e8ea", 0.12);
  const blue = lamp("#7fb6ff", 0.55);
  const glass = facade("#e8eced", "#5a8ba3", {
    pane: 3.4,
    storey: 4,
    band: 0.1,
    pier: 0.08,
    depth: 0.1,
  });
  const on = (a: number, r: number, z: number): Vec => [
    Math.cos(a) * r,
    hub + Math.sin(a) * r,
    z,
  ];
  const hoop = (r: number, z: number, thick: number, finish = steel) => {
    const n = 96;
    wheel.bar(
      Array.from({ length: n + 1 }, (_, i) => on((i / n) * Math.PI * 2, r, z)),
      thick,
      finish,
      7,
    );
  };
  // Rim: one outer chord and two inner chords, laced together.
  hoop(R, 0, 1.25);
  hoop(R - 8, -4.6, 1.05);
  hoop(R - 8, 4.6, 1.05);
  hoop(R - 8, 0, 0.28, blue);
  const cells = 96;
  for (let i = 0; i < cells; i++) {
    const a = (i / cells) * Math.PI * 2;
    const b = ((i + 0.5) / cells) * Math.PI * 2;
    const c = ((i + 1) / cells) * Math.PI * 2;
    wheel.fine = i % 2 > 0;
    for (const z of [-4.6, 4.6])
      wheel.bar(
        [on(a, R - 8, z), on(b, R, 0), on(c, R - 8, z)],
        0.36,
        white,
        4,
      );
    wheel.bar([on(a, R - 8, -4.6), on(a, R - 8, 4.6)], 0.36, white, 4);
  }
  wheel.fine = false;
  // Cables fan from both ends of the spindle.
  for (let i = 0; i < 96; i++) {
    const a = ((i + (i % 2 ? 0.35 : 0)) / 96) * Math.PI * 2;
    const s = i % 2 ? 1 : -1;
    beamPath(
      wheel,
      [on(a + 0.25 * s, 5, s * 15), on(a, R - 8, s * 4.6)],
      0.13,
      white,
    );
  }
  // Spindle with flanged ends.
  const barrel = (z0: number, z1: number, r: number, finish = white) =>
    m.bar(
      [
        [0, hub, z0],
        [0, hub, z1],
      ],
      r,
      finish,
      24,
    );
  barrel(-20, 20, 4);
  for (const s of [-1, 1]) {
    barrel(s * 13, s * 16.5, 7.2);
    barrel(s * 18, s * 21.5, 6);
    barrel(s * 21.5, s * 22, 4.6, blue);
  }
  // Four legs, thickest at mid height, on concrete feet.
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const at = (t: number): Vec => [
        x * (56 * (1 - t) + 3 * t),
        hub * t,
        z * (39 * (1 - t) + 19.5 * t),
      ];
      const size = (t: number) =>
        2.6 + 2.5 * Math.sin(Math.PI * Math.min(t * 1.15, 1)) ** 0.7;
      for (let i = 0; i < 14; i++)
        m.bar(
          [at(i / 14), at((i + 1) / 14)],
          size(i / 14),
          white,
          16,
          size((i + 1) / 14),
        );
      m.at(x * 56, 0, z * 39, 0, () => {
        m.tower(
          [
            { y: 0, p: oval(7, 7, 20) },
            { y: 3.4, p: oval(4.6, 4.6, 20) },
          ],
          paint("#cfcbc1"),
          white,
        );
      });
    }
  for (const z of [-1, 1])
    m.bar(
      [
        [-30, 58, z * 29.8],
        [30, 58, z * 29.8],
      ],
      1.1,
      white,
      8,
    );
  // Cabins ride outside the rim and always hang level.
  for (let i = 0; i < 48; i++) {
    const a = ((i + 0.5) / 48) * Math.PI * 2;
    const [x, y] = on(a, R + 5.2, 0);
    cabins.at(x, y, 0, Math.PI / 2, () => {
      const hull = (r: number, k: number) => oval(k, r, 14);
      cabins.tower(
        [
          { y: -2.3, p: hull(1.2, 3) },
          { y: -1.5, p: hull(2.3, 4.6) },
        ],
        white,
        null,
      );
      cabins.tower(
        [
          { y: -1.5, p: hull(2.35, 4.6) },
          { y: 0.6, p: hull(2.5, 4.8) },
          { y: 1.7, p: hull(2, 4.1) },
        ],
        glass,
        null,
      );
      cabins.tower(
        [
          { y: 1.7, p: hull(2, 4.1) },
          { y: 2.4, p: hull(0.9, 2.6) },
        ],
        white,
        white,
      );
    });
    wheel.bar([on(a, R + 0.8, 0), on(a, R + 3.4, 0)], 0.9, white, 6);
  }
  // The wheel turns through a sloping white block. On it two pods hang over
  // both sides of the rim and hold the drives; sizes are estimated.
  const [ax, az] = longAxis(ring);
  const south = az > 0 ? 1 : -1;
  const clad = facade("#eceeed", "#c9cdcd", {
    pane: 40,
    storey: 1.5,
    band: 0.94,
    pier: 0,
    depth: 0.05,
  });
  const slab = (w: number, d: number, z = 0): Point[] =>
    rect(w, d).map(([x, v]): Point => [x, v + z]);
  m.tower(
    [
      { y: -2, p: slab(96, 62) },
      { y: 1.1, p: slab(94, 60) },
    ],
    paint("#d9d9d6", 0.3),
    paint("#c4c3be", 0.2),
  );
  m.tower(
    [
      { y: 1.1, p: slab(66, 46) },
      { y: 5, p: slab(56, 38) },
    ],
    clad,
    paint("#d4d5d3", 0.25),
  );
  for (const s of [-1, 1]) {
    // Foot, underside leaning outwards, then the pod itself.
    m.tower(
      [
        { y: 4.6, p: slab(34, 7.4, s * 12.6) },
        { y: 9.4, p: slab(34, 7, s * 12) },
        { y: 11.6, p: slab(38, 13.4, s * 14.5) },
        { y: 21, p: slab(38, 13, s * 14.3) },
      ],
      clad,
      paint("#c9cccb", 0.3),
    );
    m.solid(
      slab(37, 0.4, s * 7.7),
      12,
      20.4,
      facade("#e8eced", "#5a8ba3", {
        pane: 3.1,
        storey: 4.2,
        band: 0.12,
        pier: 0.06,
        depth: 0.1,
      }),
      white,
    );
    // Drive units reach over the pods to the rim.
    for (const x of [-13, -4.5, 4.5, 13]) {
      m.box([x, 21, s * 13], [3.4, 1.3, 9], paint("#5b6064", 0.2));
      m.bar(
        [
          [x, 21.8, s * 9.5],
          [x, 23.4, s * 6.6],
        ],
        0.45,
        paint("#3d4246", 0.2),
        6,
      );
    }
  }
  m.box([south * 47.6, 1.1, 0], [0.5, 1, 31], white);
  const group = m.build();
  group.add(
    ...wheel.build(onWheel({ hub, rate })).children,
    ...cabins.build(onWheel({ hub, rate, cabins: 48, rim: R + 5.2 })).children,
  );
  group.add(
    name("AIN DUBAI", 26, "#9fabb3", [
      [[south * 47.9, 3.3, 0], (south * Math.PI) / 2],
    ]),
  );
  group.rotation.y = Math.atan2(-az, ax);
  return group;
}
