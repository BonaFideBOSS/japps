import {
  dome,
  facade,
  lamp,
  Model,
  metal,
  rect,
  stone,
  turned,
  type Vec,
} from "./coat";

/**
 * Jumeirah Mosque, in the Fatimid style: carved cream stone, one large ribbed
 * dome with four small ones around it and a pair of minarets at the entrance.
 */
export function jumeirahMosque() {
  const m = new Model(700);
  const cream = stone("#e9d5ac", 0.75);
  const pale = stone("#f2e4c4", 0.8);
  const gold = metal("#d8b25c", 0.6);
  const dark = facade("#eadbbb", "#4a4438", {
    pane: 3.2,
    storey: 6.4,
    band: 0.3,
    pier: 0.5,
    depth: 0.5,
  });

  const crenels = (w: number, d: number, y: number) => {
    m.fine = true;
    for (const [n, at] of [
      [Math.round(w / 1.3), (k: number, s: number) => [k * w, (s * d) / 2]],
      [Math.round(d / 1.3), (k: number, s: number) => [(s * w) / 2, k * d]],
    ] as [number, (k: number, s: number) => number[]][])
      for (let i = 0; i < n; i++)
        for (const s of [-1, 1]) {
          const [x, z] = at((i + 0.5) / n - 0.5, s);
          m.box([x, y, z], [0.62, 0.7, 0.62], pale);
          m.box([x, y + 0.7, z], [0.34, 0.45, 0.34], pale);
        }
    m.fine = false;
  };
  /** A tall pointed niche with a window, set against a wall facing +z. */
  const niche = (w: number, h: number, glow = true) => {
    const edge = (u: number): [number, number] => {
      const t = Math.abs(u * 2 - 1);
      const rise = w * 0.75;
      return [((u * 2 - 1) * w) / 2, h - rise + rise * (1 - t ** 1.7) ** 0.72];
    };
    m.sheet(
      14,
      1,
      (u, v) => [edge(u)[0], edge(u)[1] * v, 0.06],
      glow ? lamp("#4a3d2a", 0.9) : stone("#cdb98f"),
    );
    m.bar(
      Array.from(
        { length: 15 },
        (_, i): Vec => [edge(i / 14)[0], edge(i / 14)[1], 0.1],
      ),
      0.2,
      pale,
      5,
    );
    for (const s of [-1, 1])
      m.bar(
        [
          [(s * w) / 2, 0, 0.1],
          [(s * w) / 2, h - w * 0.75, 0.1],
        ],
        0.2,
        pale,
        5,
      );
  };
  const face = (
    x: number,
    z: number,
    turn: number,
    w: number,
    h: number,
    count: number,
    tall: number,
  ) => {
    m.fine = true;
    for (let i = 0; i < count; i++) {
      const k = ((i + 0.5) / count - 0.5) * w;
      m.at(x + Math.cos(turn) * k, h, z - Math.sin(turn) * k, turn, () =>
        niche((w / count) * 0.52, tall),
      );
    }
    m.fine = false;
  };
  const cupola = (x: number, y: number, z: number, r: number) => {
    turned(
      m,
      [x, y, z],
      [
        [r * 1.06, 0],
        [r * 1.06, r * 0.5],
        [r * 1.14, r * 0.56],
        [r, r * 0.62],
      ],
      cream,
      16,
    );
    turned(m, [x, y + r * 0.6, z], dome(r, r * 1.35, 9, 0.1), pale, 24);
    m.bar(
      [
        [x, y + r * 1.9, z],
        [x, y + r * 2.6, z],
      ],
      0.09,
      gold,
      5,
      0.03,
    );
    turned(m, [x, y + r * 2.05, z], dome(r * 0.12, r * 0.2, 3), gold, 8);
  };

  // The entrance looks north, across the street and out to sea.
  m.at(3.2, 0, -1.5, Math.PI + 0.126, () => {
    // Prayer hall with a stepped upper storey.
    m.solid(rect(31, 27), 0, 11, cream, pale);
    m.solid(rect(31.8, 27.8), 0, 1.1, pale, pale);
    m.solid(rect(31.7, 27.7), 9.6, 10.2, pale, pale);
    m.solid(rect(17, 17), 11, 15.5, cream, pale);
    crenels(31, 27, 11);
    crenels(17, 17, 15.5);
    face(0, 13.52, 0, 31, 1.6, 6, 6.4);
    face(0, -13.52, Math.PI, 31, 1.6, 6, 6.4);
    face(15.52, 0, Math.PI / 2, 27, 1.6, 5, 6.4);
    face(-15.52, 0, -Math.PI / 2, 27, 1.6, 5, 6.4);
    // Octagonal drum, ring of windows and the great dome.
    turned(
      m,
      [0, 15.5, 0],
      [
        [7.6, 0],
        [7.6, 1.4],
        [7, 1.7],
      ],
      cream,
      8,
    );
    turned(
      m,
      [0, 17.2, 0],
      [
        [6.6, 0],
        [6.6, 3.6],
      ],
      dark,
      24,
    );
    turned(
      m,
      [0, 20.8, 0],
      [
        [7, 0],
        [7.1, 0.5],
        [6.6, 0.8],
      ],
      pale,
      24,
    );
    turned(m, [0, 21.4, 0], dome(6.6, 8.6, 14, 0.09), pale, 40);
    m.fine = true;
    // Raised ribs carved into the dome.
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      m.bar(
        dome(6.68, 8.62, 10, 0.09)
          .slice(0, 10)
          .map(([r, y]): Vec => [Math.cos(a) * r, 21.4 + y, Math.sin(a) * r]),
        0.13,
        cream,
        4,
      );
    }
    m.fine = false;
    m.bar(
      [
        [0, 29.8, 0],
        [0, 33.4, 0],
      ],
      0.14,
      gold,
      6,
      0.04,
    );
    for (const y of [30.4, 31.3, 32])
      turned(m, [0, y, 0], dome(0.42 - (y - 30.4) * 0.12, 0.5, 4), gold, 10);
    for (const x of [-12.2, 12.2])
      for (const z of [-10.2, 10.2]) cupola(x, 11, z, 2.3);

    // Entrance porch with its deep arch, between the two minarets.
    m.at(0, 0, 16.8, 0, () => {
      m.solid(rect(10, 7.4), 0, 12.6, cream, pale);
      crenels(10, 7.4, 12.6);
      m.at(0, 0.6, 3.72, 0, () => niche(5, 9.6));
      for (const s of [-1, 1])
        m.at(s * 3.9, 2, 3.72, 0, () => niche(1.3, 6, false));
      for (let i = 0; i < 4; i++)
        m.box([0, i * 0.15, 4.6 - i * 0.36], [8.4, 0.15, 2.6], pale);
    });
    for (const s of [-1, 1])
      m.at(s * 7.4, 0, 16, 0, () => {
        const w = 4.2;
        m.solid(rect(w + 0.5, w + 0.5), 0, 12, cream, pale);
        m.solid(rect(w, w), 12, 19, cream, pale);
        m.solid(rect(w + 0.6, w + 0.6), 18.2, 19, pale, pale);
        for (const [x, z, t] of [
          [0, w / 2, 0],
          [0, -w / 2, Math.PI],
          [w / 2, 0, Math.PI / 2],
          [-w / 2, 0, -Math.PI / 2],
        ]) {
          m.at(x, 13, z, t, () => niche(1.5, 4.4, false));
          m.at(x * 1.12, 3, z * 1.12, t, () => niche(1.6, 7, false));
        }
        // Gallery on stalactite brackets, octagonal shaft, open lantern.
        turned(
          m,
          [0, 19, 0],
          [
            [1.9, 0],
            [1.9, 0.5],
            [2.9, 1.8],
            [2.9, 2],
            [0.1, 2],
          ],
          pale,
          8,
        );
        turned(
          m,
          [0, 21, 0],
          [
            [2.8, 0],
            [2.8, 1],
            [2.65, 1],
            [2.65, 0],
          ],
          dark,
          8,
        );
        turned(
          m,
          [0, 21, 0],
          [
            [1.6, 0],
            [1.6, 7],
          ],
          cream,
          8,
        );
        turned(
          m,
          [0, 28, 0],
          [
            [1.6, 0],
            [2.3, 1.2],
            [2.3, 1.4],
            [0.1, 1.4],
          ],
          pale,
          8,
        );
        for (let i = 0; i < 8; i++) {
          const a = ((i + 0.5) / 8) * Math.PI * 2;
          m.bar(
            [
              [Math.cos(a) * 1.2, 29.4, Math.sin(a) * 1.2],
              [Math.cos(a) * 1.2, 32, Math.sin(a) * 1.2],
            ],
            0.17,
            pale,
            6,
          );
        }
        turned(m, [0, 30.4, 0], dome(0.4, 0.7, 3), lamp("#ffd58a", 1), 8);
        turned(
          m,
          [0, 32, 0],
          [
            [1.7, 0],
            [1.7, 0.4],
            [1.3, 0.6],
          ],
          pale,
          8,
        );
        turned(m, [0, 32.6, 0], dome(1.35, 2.7, 8, 0.12), pale, 16);
        m.bar(
          [
            [0, 35.2, 0],
            [0, 37.4, 0],
          ],
          0.1,
          gold,
          5,
          0.03,
        );
        turned(m, [0, 35.6, 0], dome(0.26, 0.4, 3), gold, 8);
      });
    // Low annexe behind the prayer hall.
    m.solid(
      rect(9.4, 14).map(([x, z]) => [x - 2.6, z - 21]),
      0,
      5.4,
      cream,
      pale,
    );
  });
  return m.build();
}
