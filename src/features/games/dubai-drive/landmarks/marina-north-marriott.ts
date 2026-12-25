// Dubai Marriott Harbour: a round tower of blue glass between shoulders of rose
// stone, on five storeys with round windows.
import {
  dome,
  grow,
  metal,
  oval,
  paint,
  turned,
  type Vec,
  weave,
} from "./coat";
import { Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  body,
  each,
  fit,
  floors,
  from,
  hoop,
  looks,
  middle,
  type Strip,
  shop,
  swell,
  type Tower,
} from "./marina-north-kit";
import { spire } from "./marina-north-princess";

const HARBOUR: Point[] = [
  [648.7, -1079.7],
  [676.2, -1106],
  [648.6, -1134.5],
  [621.1, -1108.3],
];

/** Five storeys of rose stone: round windows under a blue rail, a blue canopy. */
function hotelBase(m: Parameters<Tower>[0]) {
  const TOP = 18;
  const rose = paint("#cf9f8d", 0.18);
  const pale = paint("#dcb3a2", 0.18);
  const blue = paint("#2f5c93", 0.2);
  const ring = grow(HARBOUR, 11);
  m.solid(ring, 0, TOP, rose, paint("#b99a8c"));
  const glass = paint("#3c6a94", 0.35);
  const star = weave("#d9b2a2", "#6d4a40", 0.9, 0.2);
  each(m, from(ring, 226), (s, k) => {
    const h = s.w / 2;
    const [f, g, b] = [new Faces(), new Faces(), new Faces()];
    // Round panes in blue frames.
    const disc = (faces: Faces, x: number, y: number, r: number, z: number) => {
      const at = (i: number): Vec => {
        const a = (i / 12) * Math.PI * 2;
        return [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
      };
      for (let i = 0; i < 12; i += 2)
        faces.quad([x, y, z], at(i), at(i + 1), at(i + 2));
    };
    const n = Math.round(s.w / 3.6);
    for (let i = 0; i < n; i++) {
      const x = -h + ((i + 0.5) * s.w) / n;
      disc(b, x, 15.2, 0.92, 0.05);
      disc(g, x, 15.2, 0.68, 0.07);
      for (const y of [11.6, 8.6])
        g.quad(
          [x - 0.5, y, 0.04],
          [x + 0.5, y, 0.04],
          [x + 0.5, y + 1, 0.04],
          [x - 0.5, y + 1, 0.04],
        );
      if (i % 2) {
        panel(m, x - 1.4, x + 1.4, 3.8, 6.8, 0.05, star);
        hoop(f, [x - 1.6, x + 1.6], [3.6, 7], [0, 0.18], 0.2);
      }
    }
    for (const y of [7.6, 13.4, TOP - 0.7])
      block(f, [-h - 0.1, h + 0.1], [y, y + 0.35], [0, 0.22]);
    panel(
      m,
      -h + 1,
      h - 1,
      0.06,
      3.3,
      0.06,
      fit(shop("#7a5a50", "#5a6f78"), s.w),
    );
    f.into(m, pale);
    g.into(m, glass);
    m.fine = true;
    f.rails(
      [
        [-h, 0],
        [h, 0],
      ],
      [TOP + 0.3, TOP + 0.65, TOP + 1],
      0.07,
    );
    for (let x = -h; x <= h; x += 2.2) f.posts([x], TOP, TOP + 1.07, 0, 0.09);
    f.into(m, blue);
    m.fine = false;
    // Canopy like a wave over the drive, a claret cloth beside the corner.
    if (k === 0) {
      m.sheet(
        10,
        1,
        (u, v): Vec => [
          -9 + u * 18,
          5.6 + 0.8 * Math.sin(u * Math.PI * 2 + 0.4) + 0.25 * v,
          5.6 - v * 5.6,
        ],
        blue,
      );
      m.sheet(
        10,
        1,
        (u, v): Vec => [
          9 - u * 18,
          5.45 + 0.8 * Math.sin((1 - u) * Math.PI * 2 + 0.4) + 0.25 * v,
          5.6 - v * 5.6,
        ],
        paint("#c9ccd0", 0.4),
      );
      for (const x of [-7.6, 7.6])
        m.bar(
          [
            [x, 0, 4.6],
            [x, 5.6, 4.6],
          ],
          0.2,
          blue,
          8,
        );
    }
    panel(m, h - 5.4, h - 3.2, 5, 11.4, 0.3, paint("#9c1f3a", 0.3));
    b.into(m, blue);
  });
}

/** Marriott Harbour, 254 m: rose stone shoulders part before a round tower of blue glass. */
export const marriottHarbour: Tower = (m, signs) => {
  const c = middle(HARBOUR);
  const F = 3.55;
  const { punch, glass, deep } = looks(F);
  const rose = paint("#d0b19c", 0.16);
  const window = punch("#d0b19c", "#3b566e", 2.9, 0.52, 0.5);
  const blue = glass("#1f4a7c", "#6d86a0", 1.6, 0.09);
  const bays = deep("#d2b6a3", "#2f3a42", 0.36, 4.4, 0.12);
  const face: Strip[] = [
    { w: 0.19, f: window },
    { w: 0.09, f: bays, z: -0.5 },
    { w: 0.08, f: blue, z: 0.3 },
    { w: 0.28, f: blue, z: 0.2, bow: 3.4 },
    { w: 0.08, f: blue, z: 0.3 },
    { w: 0.09, f: bays, z: -0.5 },
    { w: 0.19, f: window },
  ];
  const foot = 38;
  const top = 184;
  // Stone base with a deep arch towards the sea and the basin.
  body(
    m,
    HARBOUR,
    0,
    foot,
    [
      [
        { w: 0.3, f: window },
        { w: 0.4, f: rose, z: 0.8 },
        { w: 0.3, f: window },
      ],
      [
        { w: 0.28, f: window },
        { w: 0.44, f: bays, z: -0.4 },
        { w: 0.28, f: window },
      ],
    ],
    rose,
    rose,
    316,
  );
  body(m, HARBOUR, foot, top, [face], rose, rose, 316);
  hotelBase(m);
  const walls = from(HARBOUR, 316);
  each(m, walls, (s, k) => {
    const f = new Faces();
    if (k % 2 === 0) {
      // The niche: a dark back, a half dome and steps in the reveal.
      const r = 7;
      const y = 21;
      const arch = (rr: number, out: number) =>
        Array.from({ length: 13 }, (_, i): Vec => {
          const a = (i / 12) * Math.PI;
          return [Math.cos(a) * rr, y + Math.sin(a) * rr, out];
        });
      const [outer, inner] = [arch(r, 0.86), arch(r - 1.4, 0.95)];
      const shade = new Faces();
      for (let i = 0; i < 12; i++) {
        f.quad(outer[i], outer[i + 1], inner[i + 1], inner[i]);
        shade.quad([0, y, 0.88], inner[i], inner[i + 1], inner[i + 1]);
      }
      shade.quad(
        [-r + 1.4, 9, 0.88],
        [r - 1.4, 9, 0.88],
        [r - 1.4, y, 0.88],
        [-r + 1.4, y, 0.88],
      );
      shade.into(m, paint("#8a6552", 0.9));
      for (const x of [-1, 1])
        block(f, x > 0 ? [r - 1.4, r] : [-r, -r + 1.4], [9, y], [0.8, 1.3]);
      panel(m, -2.4, 2.4, 9, 17.5, 0.95, shop("#6d4c3c", "#8c7a5c"));
      f.into(m, paint("#d8bca8", 0.4));
    }
    // Ledges of stone between the shoulders and the round glass.
    for (const y of floors(foot, F * 3, 15, 1)) {
      if (y > top - 2) continue;
      f.slab(
        [
          [-s.w * 0.14, 0],
          ...swell(-s.w * 0.14, s.w * 0.14, 0.4, 3.4),
          [s.w * 0.14, 0],
        ],
        y - 0.35,
        y + 0.35,
        true,
      );
      for (const x of [-1, 1])
        block(
          f,
          x > 0 ? [s.w * 0.14, s.w * 0.31] : [-s.w * 0.31, -s.w * 0.14],
          [y + 3, y + 3.7],
          [0, 1],
        );
    }
    f.into(m, rose);
  });
  signs.push(["Marriott", 12, "#b3202c", walls[0], 0, 33, 1.3]);
  signs.push(["Marriott", 12, "#b3202c", walls[2], 0, 33, 1.3]);
  signs.push(["Marriott", 9, "#ff4a4a", walls[0], 0, 168, 4.2]);
  // The shoulders step back floor by floor and free the drum.
  const turn = walls[0].turn;
  m.at(c[0], 0, c[1], turn, () => {
    const half = walls[0].w / 2;
    const rise = F * 2;
    for (let i = 0; i < 4; i++) {
      const y0 = top + i * rise;
      const inner = 8.8 + i * 0.95;
      const w = half - inner;
      for (const [u, v] of [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]) {
        const at: Vec = [u * (inner + w / 2), y0, v * (inner + w / 2)];
        m.box(at, [w, rise, w], window);
        m.box([at[0], y0 + rise - 0.5, at[2]], [w + 0.7, 0.5, w + 0.7], rose);
      }
    }
    const R = 15.8;
    m.solid(oval(R, R, 36), top - 2, 232, blue, rose);
    for (const y of [top + 9, top + 18.5, top + 27])
      m.solid(
        oval(R + 0.25, R + 0.25, 36),
        y,
        y + 0.7,
        paint("#b9c1c6", 0.2),
        rose,
      );
    turned(
      m,
      [0, 231.5, 0],
      [
        [R + 1.2, 0],
        [R + 1.2, 1.4],
        [R - 0.5, 1.8],
      ],
      paint("#91a2ae", 0.3),
      36,
    );
    turned(
      m,
      [0, 233, 0],
      dome(R - 1, 12, 8),
      glass("#2c5f86", "#7f97a8", 2.2, 0.14),
      28,
    );
    turned(
      m,
      [0, 244.6, 0],
      [
        [2.6, 0],
        [2.6, 1.2],
        [0.8, 2.6],
      ],
      metal("#8fa3ad"),
      12,
    );
    spire(m, [0, 0], 246, 253.8, 0.35);
  });
};
