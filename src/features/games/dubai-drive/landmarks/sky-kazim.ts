// The twin Al Kazim Towers (Business Central Towers, 2008) by Sheikh Zayed Road:
// a grid of stone and paired windows, round gables with fan windows, four tiers
// of white steel arches on every side and a lattice needle, 265 m high. Measured
// on videos S10_00-00-54 and S10_00-01-00 and on dubai360.com.
import {
  facade,
  grow,
  Model,
  metal,
  paint,
  rect,
  stone,
  tile,
  type Vec,
  weave,
} from "./coat";
import type { Point } from "./kit";

/** Middle of the shared podium in world metres. */
export const KAZIM: [number, number] = [-10596.5, 10721.5];
/** Gable top; everything above and below is measured from it. */
const GABLE = 211;

export function kazimTowers() {
  const m = new Model(900);
  const beige = "#cfae90";
  const wall = facade(beige, "#33474c", {
    pane: 3.1,
    storey: 3.62,
    band: 0.42,
    pier: 0.3,
    depth: 0.7,
  });
  const edge = facade("#d9c0a2", "#6e5f55", {
    pane: 4.6,
    storey: 7.24,
    band: 0.5,
    pier: 0.34,
    depth: 0.2,
  });
  const plain = paint(beige, 0.12);
  const pale = paint("#e0c8aa", 0.2);
  const fan = facade("#e0c8aa", "#1f4c55", {
    pane: 1.55,
    storey: 3.62,
    band: 0.12,
    pier: 0.12,
    depth: 0.4,
  });
  const steel = metal("#eceeee", 0.35);
  const frame = weave("#c7cdcf", "#4b545a", 1.5, 0.2);
  const roof = paint("#b8aa98");

  /** Half a circle on two legs: a ribbon that is `deep` thick, `w` wide outside. */
  const arch = (
    w: number,
    foot: number,
    top: number,
    z: number,
    thick: number,
    deep: number,
  ) => {
    const r = w / 2;
    const spring = top - r;
    const at = (t: number, k: number): Point => {
      const q = r - thick * k;
      if (t < 0.12) return [-q, foot + ((spring - foot) * t) / 0.12];
      if (t > 0.88) return [q, foot + ((spring - foot) * (1 - t)) / 0.12];
      const a = Math.PI * (1 - (t - 0.12) / 0.76);
      return [Math.cos(a) * q, spring + Math.sin(a) * q];
    };
    m.sheet(
      14,
      3,
      (u, v): Vec => {
        const j = Math.round(v * 3);
        const [x, y] = at(u, j === 0 || j === 3 ? 1 : 0);
        return [x, y, j < 2 ? z : z - deep];
      },
      steel,
    );
  };

  const tower = () => {
    // Shaft with notched corners that end one after the other.
    const cross = (a: number, b: number): Point[] => [
      [-b, -a],
      [b, -a],
      [b, -b],
      [a, -b],
      [a, b],
      [b, b],
      [b, a],
      [-b, a],
      [-b, b],
      [-a, b],
      [-a, -b],
      [-b, -b],
    ];
    m.solid(cross(16.4, 11), 26, GABLE - 19, wall, roof);
    m.solid(rect(29, 29), 26, GABLE - 22, edge, pale);
    m.solid(rect(26.4, 26.4), GABLE - 22, GABLE - 8.5, edge, pale);
    m.solid(rect(27.4, 27.4), GABLE - 9, GABLE - 8.2, pale, pale);
    m.solid(rect(18, 18), GABLE - 8.5, GABLE + 3, plain, roof);
    m.solid(rect(12.6, 12.6), GABLE + 3, GABLE + 13, frame, roof);
    m.solid(rect(9, 9), GABLE + 13, GABLE + 21, frame, roof);
    for (let i = 0; i < 4; i++)
      m.at(0, 0, 0, (i * Math.PI) / 2, () => {
        // Round gable: a stone rim round a window like a fan.
        const n = 12;
        const rim = (r: number, k: number, y0: number): Point => {
          const a = Math.PI * (1 - k);
          return [Math.cos(a) * r, y0 + Math.sin(a) * r];
        };
        const spring = GABLE - 9.8;
        const disc = (r: number, foot: number, z: number, f: typeof pale) =>
          m.sheet(
            n,
            1,
            (u, v): Vec => {
              const [x, y] = rim(r, u, spring);
              return [x, foot + (y - foot) * v, z];
            },
            f,
          );
        disc(9.8, GABLE - 21, 16.6, plain);
        disc(8.2, GABLE - 19.6, 16.75, fan);
        disc(3.1, GABLE - 19.6, 16.95, pale);
        disc(2.3, GABLE - 19.6, 17.05, fan);
        m.sheet(
          n,
          1,
          (u, v): Vec => {
            const [x, y] = rim(9.8, u, spring);
            return [x, y, 16.6 - v * 9];
          },
          pale,
        );
        m.fine = true;
        for (let k = 1; k < 8; k++) {
          const [ax, ay] = rim(3.1, k / 8, spring);
          const [bx, by] = rim(8.2, k / 8, spring);
          m.bar(
            [
              [ax, ay, 16.85],
              [bx, by, 16.85],
            ],
            0.16,
            pale,
            4,
          );
        }
        m.fine = false;
        arch(22.4, GABLE - 9, GABLE + 6.6, 14.6, 1.05, 1.4);
        arch(19.6, GABLE - 1, GABLE + 13.7, 12.2, 0.95, 1.3);
        arch(15.8, GABLE + 7, GABLE + 19, 9.9, 0.85, 1.2);
        arch(12.4, GABLE + 13, GABLE + 24, 7.8, 0.75, 1.1);
        // Entrance with a tall round-headed window over the podium.
        m.sheet(
          8,
          1,
          (u, v): Vec => {
            const [x, y] = rim(6.4, u, 42);
            return [x, 27 + (y - 27) * v, 16.6];
          },
          fan,
        );
      });
    m.tower(
      [
        { y: GABLE + 21, p: rect(7.2, 7.2) },
        { y: GABLE + 25, p: rect(4.6, 4.6) },
        { y: GABLE + 40, p: rect(2, 2) },
        { y: GABLE + 53.5, p: rect(0.7, 0.7) },
      ],
      weave("#f0f1f0", "#7d878d", 1.1, 0.5),
      steel,
    );
    m.solid(rect(0.9, 0.9), GABLE + 46, GABLE + 54, steel, steel);
  };
  // Podium of six levels along the road with its deck.
  const base = facade("#d8c0a2", "#5d5148", {
    pane: 7.4,
    storey: 4.4,
    band: 0.5,
    pier: 0.3,
    depth: 0.8,
  });
  const ring = rect(174, 55);
  m.solid(ring, 0, 26, base, stone("#c9b393"));
  m.tower(
    [
      { y: 25, p: ring },
      { y: 25.6, p: grow(ring, 0.8) },
      { y: 27, p: grow(ring, 0.8) },
      { y: 27.05, p: grow(ring, 0.1) },
      { y: 26, p: grow(ring, 0.1) },
    ],
    pale,
    null,
  );
  m.plate({ y: 26.15, p: rect(17, 10) }, tile("#3aa0c8", 0.3));
  for (const s of [-1, 1]) {
    m.at(s * 41.5, 0, 0, 0, tower);
    m.at(s * 41.5, 0, 0, 0, () => m.solid(rect(38, 57), 0, 19, plain, pale));
  }
  const g = m.build();
  g.rotation.y = 0.753;
  return g;
}
