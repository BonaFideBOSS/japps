import { beamPath } from "./cable";
import {
  facade,
  lamp,
  Model,
  metal,
  oval,
  paint,
  rect,
  type Vec,
} from "./coat";
import { longAxis, type Point } from "./kit";

/**
 * Ain Dubai on Bluewaters Island, 250 m: a triangular-truss rim with 48 glass
 * cabins outside it, tension cables to the spindle and four tapered legs.
 */
export function ainDubai(ring: Point[]) {
  const m = new Model(1500);
  const R = 121;
  const hub = 126;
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
    m.bar(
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
    m.fine = i % 2 > 0;
    for (const z of [-4.6, 4.6])
      m.bar([on(a, R - 8, z), on(b, R, 0), on(c, R - 8, z)], 0.36, white, 4);
    m.bar([on(a, R - 8, -4.6), on(a, R - 8, 4.6)], 0.36, white, 4);
  }
  m.fine = false;
  // Cables fan from both ends of the spindle.
  for (let i = 0; i < 96; i++) {
    const a = ((i + (i % 2 ? 0.35 : 0)) / 96) * Math.PI * 2;
    const s = i % 2 ? 1 : -1;
    beamPath(
      m,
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
    m.at(x, y, 0, Math.PI / 2, () => {
      const hull = (r: number, k: number) => oval(k, r, 14);
      m.tower(
        [
          { y: -2.3, p: hull(1.2, 3) },
          { y: -1.5, p: hull(2.3, 4.6) },
        ],
        white,
        null,
      );
      m.tower(
        [
          { y: -1.5, p: hull(2.35, 4.6) },
          { y: 0.6, p: hull(2.5, 4.8) },
          { y: 1.7, p: hull(2, 4.1) },
        ],
        glass,
        null,
      );
      m.tower(
        [
          { y: 1.7, p: hull(2, 4.1) },
          { y: 2.4, p: hull(0.9, 2.6) },
        ],
        white,
        white,
      );
    });
    m.bar([on(a, R + 0.8, 0), on(a, R + 3.4, 0)], 0.9, white, 6);
  }
  // Boarding hall below the wheel.
  m.solid(rect(78, 34), 0, 9, glass, white);
  m.solid(rect(84, 40), 9, 10.4, white, white);
  m.plate({ y: 9, p: rect(84, 40) }, white);
  m.solid(rect(44, 20), 10.4, 14, glass, white);
  const group = m.build();
  const [ax, az] = longAxis(ring);
  group.rotation.y = Math.atan2(-az, ax);
  return group;
}
