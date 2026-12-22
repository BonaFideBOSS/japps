import {
  dome,
  facade,
  lamp,
  Model,
  metal,
  paint,
  rect,
  stone,
  tile,
  turned,
} from "./coat";

/**
 * Atlantis, The Palm. Two stepped coral towers joined over a tall pointed
 * archway, with fins, hipped roofs and spires. Local x runs along the front.
 */
export function atlantis() {
  const m = new Model(1800);
  const coral = "#e3b092";
  const rooms = facade(coral, "#4c6a70", {
    pane: 4.4,
    storey: 3.55,
    band: 0.34,
    pier: 0.3,
    depth: 1,
  });
  const wall = paint(coral, 0.12);
  const pale = paint("#efcfb4", 0.3);
  const base = stone("#d6a585", 0.5);
  const roof = tile("#c98d70", 0.1);
  const gold = metal("#d9ae58", 0.8);
  const glow = lamp("#ffd9a0", 0.6);

  const spire = (x: number, y: number, z: number, r: number, h: number) => {
    turned(
      m,
      [x, y, z],
      [
        [r, 0],
        [r, h * 0.16],
        [r * 1.08, h * 0.18],
      ],
      pale,
      12,
    );
    turned(m, [x, y + h * 0.18, z], dome(r * 0.95, h * 0.5, 8, 0.06), roof, 16);
    m.bar(
      [
        [x, y + h * 0.66, z],
        [x, y + h, z],
      ],
      r * 0.12,
      gold,
      6,
      0.06,
    );
    turned(m, [x, y + h * 0.7, z], dome(r * 0.2, r * 0.4, 4), gold, 8);
  };
  /** A block of rooms with corner fins, a cornice and a hipped roof. */
  const block = (
    x: number,
    z: number,
    w: number,
    d: number,
    top: number,
    turn = 0,
    from = 0,
    lift = 7,
  ) =>
    m.at(x, 0, z, turn, () => {
      const ring = rect(w, d);
      m.solid(ring, from, top, rooms, pale);
      if (!from)
        m.tower(
          [
            { y: 0, p: rect(w + 1, d + 1) },
            { y: 8, p: rect(w + 1, d + 1) },
            { y: 8.6, p: ring },
          ],
          base,
          null,
        );
      for (const [u, v] of ring)
        m.box([u * 0.985, from, v * 0.985], [2.6, top - from + 3.4, 2.6], wall);
      m.tower(
        [
          { y: top - 0.6, p: rect(w + 0.4, d + 0.4) },
          { y: top + 0.6, p: rect(w + 2.2, d + 2.2) },
          { y: top + 1.6, p: rect(w + 2.2, d + 2.2) },
        ],
        pale,
        pale,
      );
      m.tower(
        [
          { y: top + 1.6, p: rect(w - 1.5, d - 1.5) },
          { y: top + 1.6 + lift, p: rect(Math.max(w - d * 0.9, 1.2), d * 0.1) },
        ],
        roof,
        roof,
      );
      m.fine = true;
      // Balcony rails and slim fins between the bays.
      const bays = Math.round(w / 8.8);
      for (const side of [-1, 1])
        for (let i = 1; i < bays; i++)
          m.box(
            [-w / 2 + (w * i) / bays, Math.max(from, 8), side * (d / 2 + 0.35)],
            [0.9, top - Math.max(from, 8), 0.8],
            wall,
          );
      m.fine = false;
    });

  for (const s of [-1, 1]) {
    // Tallest beside the arch, stepping down to the forked ends.
    block(s * 31, 0, 27, 27, 82, 0, 0, 9);
    block(s * 55, 0, 24, 24, 71);
    block(s * 74, 0, 18, 23, 64);
    for (const f of [-1, 1]) {
      const turn = -s * f * 0.72;
      const go = (d: number) => [
        s * (80 + Math.cos(0.72) * d),
        f * (Math.sin(0.72) * d + 4),
      ];
      const [ax, az] = go(16);
      const [bx, bz] = go(38);
      block(ax, az, 26, 19, 58, turn);
      block(bx, bz, 20, 18, 47, turn);
      const [tx, tz] = go(50);
      spire(tx, 40, tz, 3, 21);
      m.at(tx, 0, tz, turn, () => {
        m.solid(rect(8, 13), 0, 40, rooms, pale);
      });
    }
    for (const f of [-1, 1]) {
      spire(s * 43, 78, f * 11.5, 2.4, 19);
      spire(s * 19.5, 85, f * 12, 2.6, 24);
      spire(s * 65, 66, f * 11, 2, 15);
    }
    spire(s * 31, 91, 0, 4.4, 22);
  }

  // The archway: a pointed opening 32 m wide and 56 m tall through the middle.
  const half = 16.5;
  const crown = 56;
  const arch = (u: number): [number, number] => {
    // u runs 0..1 from the left springing over the tip to the right.
    const t = Math.abs(u * 2 - 1);
    const y =
      crown * (1 - t ** 2.7) ** 0.6 * 0.86 + crown * 0.14 * (1 - t) ** 2.4;
    return [Math.sign(u * 2 - 1) * half * Math.min(t * 1.02, 1), y];
  };
  for (const side of [-1, 1]) {
    m.sheet(
      40,
      1,
      (u, v) => {
        const [x, y] = arch(side > 0 ? u : 1 - u);
        return [x, y + (78 - y) * v, side * 12.5];
      },
      rooms,
    );
    // Moulded reveals around the opening.
    for (const [d, r] of [
      [0.4, 1.5],
      [2.6, 0.7],
    ])
      m.bar(
        Array.from({ length: 41 }, (_, i) => {
          const [x, y] = arch(i / 40);
          const k = 1 + d / half;
          return [x * k * 0.985, y + d * (y / crown), side * 12.9];
        }),
        r,
        pale,
        6,
      );
  }
  m.sheet(
    40,
    4,
    (u, v) => {
      const [x, y] = arch(u);
      return [x, y, -12.5 + 25 * v];
    },
    pale,
  );
  // Royal Bridge Suite over the arch, under a stepped crown.
  m.solid(rect(33, 25), 78, 84, rooms, pale);
  m.solid(rect(34.4, 26.4), 84, 85.4, pale, pale);
  m.solid(rect(22, 19), 85.4, 92, rooms, pale);
  m.solid(rect(23, 20), 92, 93, pale, pale);
  spire(0, 93, 0, 5.6, 30);
  for (const x of [-9.5, 9.5])
    for (const z of [-8, 8]) spire(x, 92, z, 1.7, 14);

  // Arcaded podium with small domes facing both the drive and the lagoon.
  for (const f of [-1, 1]) {
    m.at(0, 0, f * 21, 0, () => {
      for (const s of [-1, 1])
        m.solid(
          rect(54, 16).map(([x, z]) => [x + s * 44.5, z]),
          0,
          10.5,
          facade("#e2ba98", "#4a4138", {
            pane: 5.4,
            storey: 10.4,
            band: 0.24,
            pier: 0.34,
            depth: 2.4,
          }),
          pale,
        );
      for (const s of [-1, 1])
        for (const x of [22, 44, 66]) {
          turned(
            m,
            [s * x, 10.5, 0],
            [
              [4, 0],
              [4, 2.4],
              [4.4, 2.6],
            ],
            pale,
            16,
          );
          turned(m, [s * x, 13.1, 0], dome(4.2, 4.6, 7, 0.1), roof, 20);
          m.bar(
            [
              [s * x, 17.5, 0],
              [s * x, 20.6, 0],
            ],
            0.2,
            gold,
            5,
            0.04,
          );
        }
    });
  }
  m.fine = true;
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++)
      for (const f of [-1, 1])
        m.box([s * (20 + i * 6), 9, f * 29.4], [0.7, 0.5, 0.4], glow);
  m.fine = false;
  const g = m.build();
  // The front runs from south-west to north-east across the crescent.
  g.rotation.y = 0.879;
  return g;
}
