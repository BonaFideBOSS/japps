// Buildings on the banks of Dubai Creek.
import {
  fabric,
  facade,
  lamp,
  Model,
  paint,
  rect,
  stone,
  type Vec,
} from "./coat";
import type { Point } from "./kit";

/**
 * The former National Bank of Dubai, 125 m: a curtain of bronze glass, bellied
 * like a dhow's sail towards the water, hangs between two granite piers.
 */
export function bankOnTheCreek(ring: Point[]) {
  const m = new Model(1200);
  void ring;
  const granite = stone("#cfc4b4", 0.15);
  const pale = paint("#d9d2c4", 0.12);
  const gold = facade("#8f8160", "#a98c4e", {
    pane: 1.5,
    storey: 3.9,
    band: 0.1,
    pier: 0.05,
    depth: 0.05,
  });
  const back = facade("#cfc4b4", "#4f5f61", {
    pane: 3.4,
    storey: 3.9,
    band: 0.34,
    pier: 0.34,
    depth: 0.4,
  });
  // Local +z faces the creek.
  m.at(0, 0, 0, -0.822, () => {
    m.solid(
      rect(48, 26).map(([x, z]): Point => [x, z - 7]),
      0,
      9,
      back,
      pale,
    );
    m.solid(
      rect(40, 26).map(([x, z]): Point => [x, z - 6]),
      9,
      112,
      back,
      pale,
    );
    for (const s of [-1, 1]) {
      m.solid(
        rect(5.2, 30).map(([x, z]): Point => [x + s * 21.5, z - 3]),
        0,
        125,
        granite,
        pale,
      );
      m.box([s * 21.5, 112, 12.05], [2.2, 9, 0.3], paint("#6b655a"));
    }
    // The curved glass starts four storeys above an open forecourt.
    const at = (u: number, v: number): Vec => {
      const bow = Math.sin(u * Math.PI) ** 0.8;
      const lift = Math.sin((0.12 + v * 0.8) * Math.PI) ** 0.7;
      return [(u - 0.5) * 38, 21 + v * 95, 8 + bow * (5 + 12 * lift)];
    };
    m.sheet(28, 24, at, gold);
    m.sheet(
      28,
      1,
      (u, v) => {
        const p = at(1 - u, 0);
        return [p[0], 21, 7 + (p[2] - 7) * v];
      },
      pale,
    );
    m.sheet(
      28,
      1,
      (u, v) => {
        const p = at(u, 1);
        return [p[0], 116, 7 + (p[2] - 7) * (1 - v)];
      },
      pale,
    );
    for (const v of [0, 1])
      m.bar(
        Array.from({ length: 29 }, (_, i) => at(i / 28, v)),
        0.7,
        pale,
        6,
      );
    m.solid(
      rect(38, 16).map(([x, z]): Point => [x, z - 6]),
      112,
      121,
      back,
      pale,
    );
    m.sheet(
      20,
      1,
      (u, v) => [(u - 0.5) * 37.6, v * 21, 7.4],
      facade("#b9ae99", "#3a4a4e", {
        pane: 2.2,
        storey: 5.2,
        band: 0.08,
        pier: 0.08,
        depth: 0.2,
      }),
    );
    for (const x of [-13, 0, 13])
      m.bar(
        [
          [x, 0, 13],
          [x, 21, 13],
        ],
        0.8,
        granite,
        14,
      );
  });
  return m.build();
}

/** Dubai Creek Golf & Yacht Club: three white sails, 45 m tall, over the lounge. */
export function creekClubhouse(ring: Point[]) {
  const m = new Model(1200);
  const white = fabric("#f8f7f2", 0.6);
  const frame = paint("#f4f4f0", 0.4);
  const glass = facade("#e8e5dc", "#4a7684", {
    pane: 2.4,
    storey: 4.2,
    band: 0.14,
    pier: 0.08,
    depth: 0.4,
  });
  m.solid(ring, 0, 4.4, glass, paint("#d9d2c2"));
  // Local x is the line along which the sails stand behind each other.
  const turn = -0.5;
  m.at(0, 0, 0, turn, () => {
    const sail = (x: number, h: number, w: number, lean: number) => {
      // Two shells meet on a curved mast, like a dhow's lateen sail.
      const mast = (v: number): Vec => [
        x + lean * (1 - (1 - v) ** 2.2),
        v * h,
        0,
      ];
      for (const s of [-1, 1]) {
        m.sheet(
          10,
          18,
          (a, v) => {
            const u = s > 0 ? a : 1 - a;
            const p = mast(v);
            const edge = w * (1 - v) ** 0.72;
            const bow = Math.sin(u * Math.PI) * 2.6 * (1 - v);
            return [
              p[0] - u * lean * 0.9 * (1 - v) + bow,
              p[1] + 3 * (1 - v),
              s * u * edge,
            ];
          },
          white,
        );
        m.bar(
          Array.from({ length: 13 }, (_, i): Vec => {
            const v = i / 12;
            const p = mast(v);
            return [
              p[0] - lean * 0.9 * (1 - v),
              p[1] + 3 * (1 - v),
              s * w * (1 - v) ** 0.72,
            ];
          }),
          0.42,
          frame,
          6,
        );
      }
      m.bar(
        Array.from({ length: 13 }, (_, i) => mast(i / 12)),
        0.6,
        frame,
        8,
        0.25,
      );
    };
    sail(-19, 37, 13, 13);
    sail(-4, 45, 15.5, 15);
    sail(12, 33, 12, 12);
    m.box([11, 45.2, 0], [0.4, 0.4, 0.4], lamp("#ffd9a0", 1));
  });
  return m.build();
}
