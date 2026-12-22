import { facade, Model, metal, paint, rect, type Vec } from "./coat";

/**
 * Meydan grandstand: nearly a kilometre of glass-fronted tiers facing the
 * track, under a crescent roof that hangs far out over the stands. Local x
 * runs along the building towards the north-east, local +z faces the track.
 */
export function meydanGrandstand() {
  const m = new Model(1800);
  const white = paint("#eceeec", 0.3);
  const under = paint("#d5d8d6", 0.6);
  const concrete = paint("#cdc7ba", 0.2);
  const seats = paint("#8d959b", 0.1);
  const glass = facade("#dfe3e2", "#4f7f94", {
    pane: 4,
    storey: 4.6,
    band: 0.16,
    pier: 0.06,
    depth: 0.8,
  });
  m.at(0, 0, 0, 0.876, () => {
    // Glass body, stepping back towards the track side.
    for (let i = 0; i < 6; i++)
      m.at(0, 0, -4 - i * 3.2, 0, () =>
        m.solid(
          rect(640 - i * 26, 42 - i * 3),
          i * 4.8,
          i * 4.8 + 4.8,
          glass,
          concrete,
        ),
      );
    // Raked seating in long blocks with stairs between them.
    for (let i = 0; i < 12; i++) {
      const x = -286 + i * 52;
      m.sheet(
        1,
        14,
        (u, v) => {
          const step = Math.floor(v * 14 + 0.01);
          return [x + 24 - u * 48, 16.5 - step * 1.05, 17 + step * 2.35];
        },
        seats,
      );

      m.box([x, 0, 51], [48, 2, 1], concrete);
      for (const s of [-1, 1])
        m.sheet(
          1,
          1,
          (u, v) => {
            const k = s > 0 ? 1 - u : u;
            return [x + s * 24, v * (16.5 - 14.7 * k), 17 + 33 * k];
          },
          concrete,
        );
    }
    // Crescent roof: thickest in the middle, both tips swept up and forward.
    const roof = (u: number, v: number, drop: number): Vec => {
      const k = u * 2 - 1;
      const c = 1 - k * k;
      const near = -34 + 34 * k * k;
      const far = 46 * c ** 0.7 + 14 * k * k - 12;
      const z = near + (far - near) * v;
      const body = 1.4 + 6.5 * c * Math.sin(v * Math.PI) ** 0.8;
      return [
        k * 330,
        41 + 24 * c + 7 * v * c + 5 * k ** 6 + (drop ? -body : 0),
        z,
      ];
    };
    m.sheet(64, 12, (u, v) => roof(1 - u, v, 0), metal("#dfe3e3", 0.08));
    m.sheet(64, 12, (u, v) => roof(u, v, 1), under);
    m.sheet(
      64,
      1,
      (u, v) => {
        const [a, b] = [roof(u, 1, 0), roof(u, 1, 1)];
        return [a[0], b[1] + (a[1] - b[1]) * v, a[2]];
      },
      white,
    );
    m.sheet(
      64,
      1,
      (u, v) => {
        const [a, b] = [roof(1 - u, 0, 0), roof(1 - u, 0, 1)];
        return [a[0], b[1] + (a[1] - b[1]) * v, a[2]];
      },
      white,
    );
    // Solar panels in strips across the roof.
    m.fine = true;
    for (let i = 0; i < 40; i++) {
      const u = 0.14 + i * 0.0182;
      m.sheet(
        1,
        5,
        (a, v) => {
          const p = roof(u + (1 - a) * 0.013, 0.16 + v * 0.62, 0);
          return [p[0], p[1] + 0.35, p[2]];
        },
        metal("#2c3a4a"),
      );
    }
    m.fine = false;
    // Leaning masts carry the roof from behind the stands.
    for (let i = 0; i < 13; i++) {
      const u = 0.1 + (i / 12) * 0.8;
      const p = roof(u, 0.45, 1);
      const back = roof(u, 0.1, 1);
      m.bar(
        [
          [p[0], 26, -14],
          [p[0], p[1] + 1, p[2]],
        ],
        1.1,
        white,
        10,
        0.7,
      );
      m.bar(
        [
          [p[0], 0, back[2] - 6],
          [p[0], back[1] + 1, back[2]],
        ],
        1.2,
        white,
        10,
        0.8,
      );
    }
  });
  return m.build();
}
