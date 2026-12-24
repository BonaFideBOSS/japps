import type { Finish, Vec } from "./coat";
import {
  dome,
  facade,
  grow,
  lamp,
  Model,
  metal,
  oval,
  paint,
  rect,
  stone,
  turned,
  weave,
} from "./coat";
import type { Point } from "./kit";

/** Middle of the arch, seen from the middle of the mapped outline. */
const [MX, MZ] = [-1.7, 11.3];

/** Keyhole of the arch: half its width at each height, from the ground up. */
const KEYHOLE: Point[] = [
  [15.6, 0],
  [15.6, 26],
  [15.4, 28.6],
  [14.3, 30.6],
  [14.2, 31.4],
  [16, 34],
  [17.2, 37],
  [17.4, 40.5],
  [16.4, 45],
  [14, 49.4],
  [10.6, 53],
  [6.4, 56],
  [2.6, 58.2],
  [0, 60.4],
];

/**
 * Atlantis, The Palm (2008). Two gate towers with golden lattice panels hold a
 * keyhole arch and the Bridge Suite; slabs of balconies run from them to corner
 * towers, where a wing forks off to the sea and one to the lagoon. Verdigris
 * hoods on every tower. Local x runs along the front to the north-east, the sea
 * lies towards -z.
 */
export function atlantis() {
  const m = new Model(1500);
  const coral = "#cc8a6f";
  const wall = paint(coral, 0.16);
  const pale = paint("#e8cba2", 0.32);
  const base = stone("#d2a583", 0.5);
  const roof = paint("#c58a70", 0.05);
  const green = metal("#4e8575", 0.28);
  const deep = paint("#3d7a6c", 0.1);
  const gold = weave("#ecd593", "#cba862", 1.6, 0.5);
  const glow = lamp("#ffd9a0", 0.6);
  const rooms = facade(coral, "#2c6d62", {
    pane: 4.95,
    storey: 3.5,
    band: 0.34,
    pier: 0.36,
    depth: 1.1,
  });
  const narrow = facade(coral, "#2c6d62", {
    pane: 3.2,
    storey: 3.5,
    band: 0.45,
    pier: 0.5,
    depth: 0.5,
  });
  const loggia = facade("#e8cba2", "#2f7e6e", {
    pane: 5.4,
    storey: 9.2,
    band: 0.2,
    pier: 0.4,
    depth: 1.6,
  });
  const arcade = facade("#dba98a", "#3c4a42", {
    pane: 5.4,
    storey: 7.6,
    band: 0.22,
    pier: 0.34,
    depth: 2.2,
  });

  const square = (r: number) => rect(r * 2, r * 2);
  /** Four arms and hollows between them: a hood with upturned corners. */
  const hood = (r: number, sharp: number): Point[] =>
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const a = (i * Math.PI) / 4 + Math.PI / 4;
      const l = i % 2 ? r * sharp : r * Math.SQRT2;
      return [Math.cos(a) * l, Math.sin(a) * l];
    });
  /** Lantern with an opening to each side under a flared copper hood. */
  const lantern = (x: number, y: number, z: number, r: number) =>
    m.at(x, y, z, 0, () => {
      m.tower(
        [
          { y: 0, p: square(r * 1.12) },
          { y: r * 0.3, p: square(r * 1.12) },
          { y: r * 0.32, p: square(r) },
          { y: r * 1.55, p: square(r * 0.82) },
          { y: r * 1.6, p: square(r * 0.98) },
          { y: r * 1.8, p: square(r * 0.98) },
        ],
        wall,
        pale,
      );
      for (let i = 0; i < 4; i++)
        m.at(0, 0, 0, (i * Math.PI) / 2, () =>
          pointed(0, r * 0.42, r * 1.3, r * 0.56, r * 0.93, deep, 1),
        );
      m.tower(
        [
          { y: r * 1.8, p: hood(r * 1.05, 0.82) },
          { y: r * 2, p: hood(r * 0.86, 0.86) },
          { y: r * 2.35, p: hood(r * 0.46, 0.94) },
          { y: r * 2.8, p: hood(r * 0.24, 1) },
          { y: r * 3.3, p: hood(r * 0.12, 1) },
          { y: r * 4.1, p: hood(0.03, 1) },
        ],
        green,
        null,
      );
    });
  /** Upright panel with a pointed head on a wall towards +z or -z. */
  function pointed(
    x: number,
    y0: number,
    y1: number,
    w: number,
    z: number,
    finish: Finish,
    side: number,
    head = w * 0.45,
  ) {
    m.sheet(
      2,
      1,
      (u, v) => {
        const top = y1 - head * Math.abs(u * 2 - 1);
        return [x + side * (u - 0.5) * w, y0 + (top - y0) * v, z];
      },
      finish,
    );
  }
  /** Frame of a pointed panel. */
  const framed = (
    x: number,
    y0: number,
    y1: number,
    w: number,
    z: number,
    side: number,
  ) => {
    const head = w * 0.45;
    pointed(x, y0 - 0.8, y1 + 1.1, w + 1.6, z, pale, side, head + 0.4);
    pointed(x, y0, y1, w, z + side * 0.2, gold, side, head);
  };
  const cornice = (ring: Point[], y: number, out = 1.1) =>
    m.tower(
      [
        { y: y - 1.6, p: ring },
        { y: y - 0.5, p: grow(ring, out) },
        { y: y + 0.3, p: grow(ring, out) },
        { y: y + 0.35, p: ring },
      ],
      pale,
      null,
    );
  /** Slab of balconies between two towers, its long sides to sea and lagoon. */
  const slab = (
    from: number,
    to: number,
    d: number,
    top: number,
    sides: number[],
  ) => {
    const w = to - from;
    const x = (from + to) / 2;
    const ring = rect(w, d).map(([u, v]): Point => [u + x, v]);
    m.solid(ring, 0, top, rooms, roof);
    m.tower(
      [
        { y: top - 3.4, p: grow(ring, 0.05) },
        { y: top - 3.3, p: grow(ring, 0.9) },
        { y: top - 3, p: grow(ring, 0.9) },
        { y: top - 2.9, p: grow(ring, 0.05) },
      ],
      pale,
      null,
    );
    m.tower(
      [
        { y: top - 0.4, p: ring },
        { y: top, p: grow(ring, 0.7) },
        { y: top + 1, p: grow(ring, 0.7) },
        { y: top + 1.05, p: grow(ring, 0.1) },
      ],
      wall,
      null,
    );
    const bays = Math.max(Math.round(w / 4.95), 1);
    for (const s of sides) {
      const z = s * (d / 2);
      for (let i = 0; i <= bays; i++)
        m.box(
          [from + (w * i) / bays, 7, z],
          [1.1, top - 10.4, 1.9],
          i % 2 ? wall : pale,
        );
      m.fine = true;
      for (let y = 10.5; y < top - 4; y += 3.5) {
        m.box([x, y, z + s * 0.55], [w, 0.25, 1.3], pale);
        m.box([x, y + 0.25, z + s * 1.1], [w, 0.95, 0.06], deep);
      }
      for (let i = 0; i < bays; i++)
        pointed(
          from + (w * (i + 0.5)) / bays,
          top - 2.8,
          top - 0.6,
          3,
          z + s * 0.22,
          pale,
          s,
          0.9,
        );
      m.fine = false;
    }
  };
  /** Tower at the end of a slab with lanterns to the sea and the lagoon. */
  const corner = (x: number, top: number) => {
    const ring = rect(13.6, 28.6).map(([u, v]): Point => [u + x, v]);
    m.solid(ring, 0, top, narrow, roof);
    cornice(ring, top);
    for (const s of [-1, 1]) {
      lantern(x, top + 0.3, s * 8.4, 4.4);
      if (s < 0) framed(x, 14, top - 8, 5, s * 14.55, s);
      else {
        pointed(x, 14, top - 5, 6.4, s * 14.55, pale, s);
        m.sheet(
          2,
          1,
          (u, v) => {
            const y = top - 6 - 2 * Math.abs(u * 2 - 1);
            return [x + (u - 0.5) * 5, 14 + (y - 14) * v, 14.8];
          },
          facade("#e8cba2", "#2c6d62", {
            pane: 2.5,
            storey: 3.5,
            band: 0.3,
            pier: 0.12,
            depth: 0.6,
          }),
        );
      }
    }
  };
  /** Wing that leaves the corner at an angle; its far end carries three hoods. */
  const wing = (x: number, z: number, dir: number, long: number, top: number) =>
    m.at(x, 0, z, dir, () => {
      // Runs along +x here.
      m.solid(
        rect(18, 25).map(([u, v]): Point => [u + 5, v]),
        0,
        top + 11,
        narrow,
        roof,
      );
      cornice(
        rect(18, 25).map(([u, v]): Point => [u + 5, v]),
        top + 11,
        0.8,
      );
      m.box([6, top + 11, 0], [10, 5, 14], wall);
      slab(12, long - 9, 23.6, top, [-1, 1]);
      const end = rect(11, 25.4).map(([u, v]): Point => [u + long - 5, v]);
      m.solid(end, 0, top + 1.6, narrow, roof);
      for (const s of [-1, 1]) {
        const post = rect(6.6, 6.6).map(
          ([u, v]): Point => [u + long - 1, v + s * 10],
        );
        m.solid(post, 0, top + 3.4, narrow, roof);
        cornice(post, top + 3.6, 0.7);
        lantern(long - 1, top + 3.9, s * 10, 2.4);
        // Golden panels on the two corners that face out.
        m.at(long - 1, 0, s * 10, 0, () =>
          framed(0, 12, top - 2, 2.6, s * 3.55, s),
        );
      }
      m.box([long - 6, top + 1.6, 0], [9, 5.6, 9.6], wall);
      lantern(long - 6, top + 7.2, 0, 3.1);
      m.at(long + 0.5, 0, 0, Math.PI / 2, () =>
        framed(0, 12, top - 1, 3.4, 0.25, 1),
      );
    });

  m.at(MX, 0, MZ, 0, () => {
    for (const s of [-1, 1]) {
      const tall = s > 0 ? 72 : 68;
      const gate = s > 0 ? 84 : 80;
      const ring = rect(15.4, 31).map(([u, v]): Point => [u + s * 28.8, v]);
      m.solid(ring, 0, gate, wall, roof);
      m.solid(grow(ring, 0.9), 0, 12.4, base, pale);
      cornice(ring, gate, 1.4);
      cornice(ring, gate - 6.4, 0.3);
      m.solid(
        rect(12.6, 19).map(([u, v]): Point => [u + s * 28.8, v]),
        gate,
        gate + 2.6,
        wall,
        pale,
      );
      lantern(s * 28.8, gate + 2.6, 0, 5.6);
      framed(s * 28.8, 15.5, gate - 9, 5.6, -15.75, -1);
      pointed(s * 28.8, 13.4, gate - 8.4, 7.4, 15.75, pale, 1);
      m.sheet(
        2,
        1,
        (u, v) => {
          const y = gate - 19 - 2.6 * Math.abs(u * 2 - 1);
          return [s * 28.8 + (u - 0.5) * 6, 15 + (y - 15) * v, 16];
        },
        facade("#d9b98e", "#2c6d62", {
          pane: 3,
          storey: 3.5,
          band: 0.34,
          pier: 0.14,
          depth: 0.8,
        }),
      );
      for (const z of [-1, 1]) framed(s * 28.8, 3.4, 9.6, 7.4, z * 16.65, z);
      if (s > 0) slab(36.4, 81, 26, tall, [-1, 1]);
      else slab(-85, -36.4, 26, tall, [-1, 1]);
      corner(s > 0 ? 88 : -91, tall + 7.4);
    }
    // The wall of the arch and its moulded edge.
    const hole = KEYHOLE.length - 1;
    const out = (i: number): Point => {
      const t = Math.max(i - 6, 0) / (hole - 6);
      if (t <= 0) return [21.2, KEYHOLE[i][1]];
      return t < 0.6
        ? [21.2, 37 + (66.5 - 37) * (t / 0.6)]
        : [21.2 * (1 - (t - 0.6) / 0.4), 66.5];
    };
    for (const z of [-1, 1])
      for (const s of [-1, 1]) {
        m.sheet(
          hole,
          1,
          (u, v) => {
            const i = Math.round((z * s > 0 ? u : 1 - u) * hole);
            const [a, b] = [KEYHOLE[i], out(i)];
            return [
              s * (a[0] + (b[0] - a[0]) * v),
              a[1] + (b[1] - a[1]) * v,
              z * 11.4,
            ];
          },
          wall,
        );
        m.bar(
          KEYHOLE.slice(1).map(
            ([x, y]): Vec => [s * (x + 0.5), y + 0.4, z * 11.6],
          ),
          0.75,
          pale,
          6,
        );
        // Golden corners above the arch.
        const tri: Point[] = [
          [18.6, 62.6],
          [9.5, 62.6],
          [18.6, 52],
        ];
        for (const [k, lift, finish] of [
          [1.16, 0.2, pale],
          [1, 0.45, gold],
        ] as const) {
          const [cx, cy] = [15.6, 59.1];
          const q = tri.map(
            ([x, y]): Point => [cx + (x - cx) * k, cy + (y - cy) * k],
          );
          m.sheet(
            1,
            1,
            (u, v) => {
              const p =
                v < 0.5 ? q[(z * s > 0 ? u : 1 - u) < 0.5 ? 1 : 0] : q[2];
              return [s * p[0], p[1], z * (11.4 + lift)];
            },
            finish,
          );
        }
      }
    for (const s of [-1, 1])
      m.sheet(
        hole,
        1,
        (u, v) => {
          const [x, y] = KEYHOLE[Math.round(u * hole)];
          return [s * x, y, s * (v - 0.5) * 22.8];
        },
        pale,
      );
    // Bridge Suite: a loggia over the arch with a pavilion in its middle.
    m.solid(rect(42.4, 25), 66.5, 68.4, pale, pale);
    m.solid(rect(42.4, 20), 68.4, 77, loggia, roof);
    m.solid(rect(42.4, 21.6), 77, 78.2, pale, roof);
    m.solid(oval(7.2, 12.6, 8, Math.PI / 8), 68.4, 81, loggia, null as never);
    m.solid(oval(8.4, 13.8, 8, Math.PI / 8), 81, 82, pale, pale);
    m.tower(
      [
        { y: 82, p: oval(8.6, 14, 8, Math.PI / 8) },
        { y: 84.4, p: oval(4.8, 7, 8, Math.PI / 8) },
        { y: 87, p: oval(1.8, 2.2, 8, Math.PI / 8) },
      ],
      green,
      null,
    );
    turned(
      m,
      [0, 87, 0],
      [
        [1.5, 0],
        [1.9, 1.2],
        [1.4, 2.8],
        [0.2, 4],
        [0.05, 6],
      ],
      green,
      8,
    );
    for (const z of [-1, 1]) {
      for (const [y, h] of [
        [68.4, 0.3],
        [69.5, 0.25],
      ])
        m.box([0, y, z * 12.2], [42, h, 0.5], pale);
      m.fine = true;
      for (let i = 0; i <= 42; i++)
        m.box([-20.8 + i * 0.99, 68.6, z * 12.2], [0.32, 1, 0.32], pale);
      m.fine = false;
    }
    // Lobby: a glazed drum below the arch under a ribbed dome in two tiers.
    const drum = (r: number, h: number, finish: Finish, from: number) =>
      m.solid(oval(r, r, 32), from, from + h, finish, pale);
    drum(16.4, 13.4, loggia, 0);
    drum(17.2, 1.3, pale, 13.4);
    turned(
      m,
      [0, 14.7, 0],
      [
        [17.8, 0],
        [15.6, 1.5],
        [12.4, 3],
      ],
      green,
      32,
    );
    drum(12.6, 1.5, pale, 17.4);
    turned(m, [0, 18.9, 0], dome(12.2, 7.2, 6), green, 32);
    turned(
      m,
      [0, 25.6, 0],
      [
        [1.6, 0],
        [1.2, 1.2],
        [0.35, 2.4],
        [0.05, 6.4],
      ],
      green,
      8,
    );
    m.fine = true;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      m.bar(
        dome(12.4, 7.3, 5).map(
          ([r, h]): Vec => [Math.cos(a) * r, 18.9 + h, Math.sin(a) * r],
        ),
        0.16,
        deep,
        4,
      );
    }
    m.fine = false;

    // Arcaded podium round the foot of the hotel with a terrace on top.
    for (const s of [-1, 1])
      for (const z of [-1, 1])
        m.solid(
          rect(78, 7).map(([u, v]): Point => [u + s * 56, v + z * 16]),
          0,
          7.6,
          arcade,
          base,
        );
    for (const s of [-1, 1])
      for (const z of [-1, 1])
        m.box([s * 56, 7.6, z * 19.2], [78, 1, 0.5], pale);
    m.fine = true;
    for (const s of [-1, 1])
      for (let i = 0; i < 14; i++)
        for (const z of [-1, 1])
          m.box([s * (20 + i * 5.4), 6.4, z * 19.7], [0.5, 0.6, 0.3], glow);
    m.fine = false;

    // Porte-cochere and its link, green pavilions beside the drive.
    const pavilion = (x: number, z: number, r: number, h: number) => {
      const ring = oval(r, r, 8, Math.PI / 8);
      m.solid(grow(ring, -r * 0.16), 0, h, arcade, pale);
      m.solid(grow(ring, 0.2), h, h + 0.9, pale, pale);
      m.at(x, 0, z, 0, () => {});
      m.tower(
        [
          { y: h + 0.9, p: grow(ring, 0.8) },
          { y: h + 0.9 + r * 0.24, p: oval(r * 0.6, r * 0.6, 8, Math.PI / 8) },
          {
            y: h + 1.4 + r * 0.24,
            p: oval(r * 0.56, r * 0.56, 8, Math.PI / 8),
          },
          {
            y: h + 1.4 + r * 0.42,
            p: oval(r * 0.12, r * 0.12, 8, Math.PI / 8),
          },
          { y: h + 2.6 + r * 0.6, p: oval(0.04, 0.04, 8, Math.PI / 8) },
        ],
        green,
        null,
      );
    };
    m.at(0.6, 0, -60, 0, () => pavilion(0, 0, 13.6, 6.4));
    m.solid(
      rect(9.6, 30).map(([u, v]): Point => [u + 0.6, v - 33]),
      0,
      7,
      arcade,
      pale,
    );
    for (const s of [-1, 1]) {
      m.at(s * 45, 0, -24, 0, () => pavilion(0, 0, 7, 6.6));
      m.at(s * 29, 0, 23, 0, () => pavilion(0, 0, 6.4, 6.6));
    }
  });
  // Wings: north-east to the sea and the lagoon, south-west to both.
  wing(97.5, -6, 1.05, 64, 47);
  wing(98, 25, -1.055, 50, 46);
  wing(-100, 21, -Math.PI + 1.03, 55, 46);
  wing(-99, -4, Math.PI - 1.04, 41, 45);
  const g = m.build();
  // The front runs from south-west to north-east across the crescent.
  g.rotation.y = 0.879;
  return g;
}
