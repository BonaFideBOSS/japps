// The supertall towers of Dubai Marina, each with its own crown.
import {
  dome,
  every,
  type Finish,
  facade,
  grow,
  lamp,
  ledges,
  Model,
  metal,
  oval,
  paint,
  turned,
  type Vec,
} from "./coat";
import { glowSkin, lit } from "./glow";
import { type Point, scaled } from "./kit";
import { Solid } from "./solid";

/** Cut every corner of a ring; `cut` is the share of each side removed. */
export const chamfer = (ring: Point[], cut: number): Point[] =>
  ring.flatMap((b, i) => {
    const a = ring[(i + ring.length - 1) % ring.length];
    const c = ring[(i + 1) % ring.length];
    return [a, c].map(
      (q): Point => [b[0] + (q[0] - b[0]) * cut, b[1] + (q[1] - b[1]) * cut],
    );
  });

const between = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** Shallow bays standing out from the middle of each side. */
function bays(
  m: Model,
  ring: Point[],
  y0: number,
  y1: number,
  share: number,
  out: number,
  finish: Finish,
  lid: Finish,
) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const [p, q] = [
      between(a, b, 0.5 - share / 2),
      between(a, b, 0.5 + share / 2),
    ];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let n: Point = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    if (n[0] * a[0] + n[1] * a[1] < 0) n = [-n[0], -n[1]];
    const arc = Array.from({ length: 9 }, (_, k): Point => {
      const r = between(p, q, k / 8);
      const d = out * Math.sin((k / 8) * Math.PI) ** 0.6;
      return [r[0] + n[0] * d, r[1] + n[1] * d];
    });
    const back: Point[] = [
      [q[0] - n[0], q[1] - n[1]],
      [p[0] - n[0], p[1] - n[1]],
    ];
    m.solid([...arc, ...back], y0, y1, finish, lid);
  });
}

const beacon = (m: Model, x: number, y: number, z: number) =>
  m.box([x, y, z], [0.8, 0.8, 0.8], lamp("#ff3b2a", 1));

/** Princess Tower, 414 m: a square shaft under a colonnade, dome and spire. */
export function princessTower(ring: Point[]) {
  const m = new Model(1400);
  const cream = paint("#e4dccb", 0.12);
  const wall = facade("#ded5c2", "#5f8296", {
    pane: 3.4,
    storey: 3.55,
    band: 0.3,
    pier: 0.32,
    depth: 0.7,
  });
  const bay = facade("#d8d6cd", "#5a88a2", {
    pane: 1.7,
    storey: 3.55,
    band: 0.16,
    pier: 0.07,
    depth: 0.15,
  });
  const shaft = chamfer(ring, 0.12);
  m.solid(grow(ring, 5), 0, 24, wall, cream);
  m.solid(shaft, 24, 340, wall, cream);
  bays(m, ring, 24, 346, 0.42, 2.6, bay, cream);
  for (const y of [120, 226, 340])
    m.solid(grow(shaft, 0.7), y, y + 3, cream, cream);
  m.solid(scaled(shaft, 0.9), 343, 357, wall, cream);
  m.solid(grow(scaled(shaft, 0.9), 0.8), 357, 359, cream, cream);
  // Two round tiers with free-standing columns, then the dome.
  for (const [r, y, h] of [
    [18, 359, 13],
    [14.6, 373.5, 12],
  ]) {
    m.solid(oval(r * 0.86, r * 0.86, 24), y, y + h, bay, cream);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const [x, z] = [Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95];
      m.bar(
        [
          [x, y, z],
          [x, y + h, z],
        ],
        0.62,
        cream,
        8,
      );
    }
    m.solid(
      oval(r * 1.04, r * 1.04, 24),
      y + h,
      y + h + 1.5,
      paint("#ece6d8", 0.5),
      cream,
    );
  }
  turned(m, [0, 387, 0], dome(11.6, 12, 9), metal("#a9b7bb", 0.3), 28);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    m.bar(
      dome(11.8, 12.2, 8)
        .slice(0, 8)
        .map(([r, y]): Vec => [Math.cos(a) * r, 387 + y, Math.sin(a) * r]),
      0.26,
      cream,
      4,
    );
  }
  turned(
    m,
    [0, 398.4, 0],
    [
      [2, 0],
      [2, 2.6],
      [2.6, 2.8],
      [0.6, 4.4],
    ],
    cream,
    12,
  );
  m.bar(
    [
      [0, 402, 0],
      [0, 414, 0],
    ],
    0.5,
    metal("#d9dcdc"),
    6,
    0.1,
  );
  beacon(m, 0, 413.5, 0);
  m.fine = true;
  ledges(m, () => shaft, every(24 + 3.55 * 2, 338, 3.55), 0.35, 0.35, cream);
  m.fine = false;
  return m.build();
}

/** Elite Residence, 380 m: stepped shoulders and a lantern above the shaft. */
export function eliteResidence(ring: Point[]) {
  const m = new Model(1400);
  const sand = paint("#dccbb0", 0.12);
  const wall = facade("#d8c5a8", "#55788d", {
    pane: 3.3,
    storey: 3.6,
    band: 0.3,
    pier: 0.34,
    depth: 0.8,
  });
  const bay = facade("#d3cbbb", "#4f7f9b", {
    pane: 1.8,
    storey: 3.6,
    band: 0.14,
    pier: 0.07,
    depth: 0.15,
  });
  const shaft = chamfer(ring, 0.18);
  m.solid(grow(ring, 3), 0, 22, wall, sand);
  m.solid(shaft, 22, 300, wall, sand);
  bays(m, ring, 22, 312, 0.36, 2.2, bay, sand);
  m.solid(grow(shaft, 0.6), 300, 302, sand, sand);
  for (const [k, y0, y1] of [
    [0.86, 302, 326],
    [0.7, 326, 345],
    [0.5, 345, 358],
  ]) {
    m.solid(scaled(shaft, k), y0, y1, wall, sand);
    m.solid(grow(scaled(shaft, k), 0.7), y1 - 1.6, y1, sand, sand);
    // Pinnacles on the shoulders.
    for (const [x, z] of scaled(ring, k * 0.9)) {
      m.bar(
        [
          [x, y1, z],
          [x, y1 + 6, z],
        ],
        1,
        sand,
        8,
      );
      m.bar(
        [
          [x, y1 + 6, z],
          [x, y1 + 10, z],
        ],
        0.9,
        metal("#c7ccca"),
        8,
        0.05,
      );
    }
  }
  turned(
    m,
    [0, 358, 0],
    [
      [8, 0],
      [8, 5],
      [8.8, 5.4],
      [7.4, 6.4],
    ],
    bay,
    20,
  );
  turned(m, [0, 364, 0], dome(7.4, 9, 9, 0.05), metal("#9fb0b4", 0.3), 20);
  m.bar(
    [
      [0, 372, 0],
      [0, 380.5, 0],
    ],
    0.6,
    metal("#d9dcdc"),
    6,
    0.1,
  );
  beacon(m, 0, 380, 0);
  m.fine = true;
  ledges(m, () => shaft, every(22 + 7.2, 298, 3.6), 0.35, 0.35, sand);
  m.fine = false;
  return m.build();
}

/** The Torch, 352 m: a slim glass shaft with a flame-like crown. */
export function theTorch(ring: Point[]) {
  const m = new Model(1300);
  const white = paint("#e9ebea", 0.12);
  const wall = facade("#dfe2e2", "#4d7d99", {
    pane: 3.2,
    storey: 3.7,
    band: 0.26,
    pier: 0.16,
    depth: 0.7,
  });
  const glass = facade("#c9d2d5", "#46758f", {
    pane: 1.7,
    storey: 3.7,
    band: 0.1,
    pier: 0.06,
    depth: 0.1,
  });
  m.solid(ring, 0, 16, wall, white);
  const core = scaled(ring, 0.665);
  const shaft = chamfer(core, 0.16);
  m.solid(shaft, 16, 318, wall, white);
  bays(m, core, 16, 324, 0.4, 1.8, glass, white);
  m.solid(scaled(shaft, 0.8), 318, 332, glass, white);
  // Four curved blades close in above the roof.
  core.forEach(([x, z], i) => {
    const [u, v] = core[(i + 1) % 4];
    m.sheet(
      6,
      10,
      (a, b) => {
        const k = 0.93 - 0.42 * b ** 2.2;
        const w = (0.5 - a) * (1 - b * 0.72) * 0.86;
        const cx = (x + u) / 2 + (x - u) * w;
        const cz = (z + v) / 2 + (z - v) * w;
        return [cx * k * 1.03, 316 + b * (30 + (i % 2) * 6), cz * k * 1.03];
      },
      glass,
    );
  });
  m.bar(
    [
      [0, 332, 0],
      [0, 352, 0],
    ],
    0.7,
    metal("#d9dcdc"),
    6,
    0.15,
  );
  beacon(m, 0, 351.5, 0);
  m.fine = true;
  ledges(m, () => shaft, every(16 + 7.4, 316, 3.7), 0.5, 0.35, white);
  m.fine = false;
  return m.build();
}

/** 23 Marina, 392 m: an eight-sided shaft of blue glass between white piers. */
export function marina23(ring: Point[]) {
  const m = new Model(1400);
  const white = paint("#e6e8e7", 0.12);
  const wall = facade("#dde0e0", "#477a98", {
    pane: 3.2,
    storey: 3.95,
    band: 0.24,
    pier: 0.18,
    depth: 0.7,
  });
  const glass = facade("#b9c8ce", "#3f7391", {
    pane: 1.6,
    storey: 3.95,
    band: 0.1,
    pier: 0.05,
    depth: 0.1,
  });
  m.solid(ring, 0, 20, wall, white);
  // Shaft as mapped: a regular octagon west of the podium's centre.
  const c: Point = [-6.6, -3.8];
  const eight = oval(20.6, 20.6, 8, 0.02);
  const at = (k: number) => scaled(eight, k, c[0], c[1]);
  m.solid(at(1), 20, 338, wall, white);
  for (let i = 0; i < 8; i++) {
    const [x, z] = at(1.005)[i];
    m.box([x, 20, z], [1.9, 330, 1.9], white, -((i + 0.5) / 8) * Math.PI * 2);
    if (i % 2) continue;
    const [p, q] = [at(1.02)[i], at(1.02)[(i + 1) % 8]];
    m.sheet(
      4,
      1,
      (u, v) => {
        const k = 1 + Math.sin(u * Math.PI) * 0.045;
        const r = between(q, p, 0.15 + u * 0.7);
        return [
          c[0] + (r[0] - c[0]) * k,
          20 + v * 326,
          c[1] + (r[1] - c[1]) * k,
        ];
      },
      glass,
    );
  }
  m.solid(at(0.84), 338, 362, glass, white);
  m.solid(at(0.9), 362, 364, white, white);
  // A tapering ring of fins around the lantern.
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const p = (r: number, y: number): Vec => [
      c[0] + Math.cos(a) * r,
      y,
      c[1] + Math.sin(a) * r,
    ];
    m.bar([p(16.5, 362), p(15.5, 372), p(11, 381)], 0.7, white, 6, 0.4);
  }
  m.at(c[0], 0, c[1], 0, () => {
    m.solid(oval(9.5, 9.5, 20), 364, 379, glass, white);
    turned(
      m,
      [0, 379, 0],
      [
        [11.4, 0],
        [11.4, 1.6],
        [2, 4],
      ],
      white,
      20,
    );
    m.bar(
      [
        [0, 382, 0],
        [0, 392.4, 0],
      ],
      0.6,
      metal("#d9dcdc"),
      6,
      0.12,
    );
    beacon(m, 0, 392, 0);
  });
  m.fine = true;
  ledges(m, () => at(1), every(20 + 7.9, 336, 3.95), 0.45, 0.35, white);
  m.fine = false;
  return m.build();
}

/** Ocean Heights, 310 m: three faces lean and turn so more rooms see the sea. */
export function oceanHeights(ring: Point[]) {
  const m = new Model(1300);
  const H = 296;
  const smooth = ring.flatMap((a, i): Point[] => {
    const b = ring[(i + 1) % ring.length];
    return Array.from({ length: 6 }, (_, k) => between(a, b, k / 6));
  });
  const at = (y: number): Point[] => {
    const t = y / H;
    const a = -0.62 * t ** 1.5;
    const s = 1 - 0.16 * t ** 1.4;
    const [c, d] = [Math.cos(a) * s, Math.sin(a) * s];
    return smooth.map(([x, z]) => {
      const [u, v] = [x * c - z * d, x * d + z * c];
      // The landward side stays put while the others turn.
      const hold = Math.max(0, (z - x) / 40) * 0.8;
      return [u + (x * s - u) * hold, v + (z * s - v) * hold];
    });
  };
  const wall = facade("#cfd6d8", "#39657f", {
    pane: 3.1,
    storey: 3.55,
    band: 0.24,
    pier: 0.07,
    depth: 0.9,
  });
  const white = paint("#dfe3e3", 0.12);
  m.solid(grow(ring, 3), 0, 14, wall, white);
  m.tower(
    every(14, H + 0.1, 7.05).map((y) => ({ y, p: at(y) })),
    wall,
    white,
  );
  // The crown is cut on a slant.
  const top = at(H);
  m.sheet(
    24,
    1,
    (u, v) => {
      const [x, z] = top[(24 - Math.round(u * 24)) % 24];
      return [x, H - 0.2 + v * (7.5 + (x - z) * 0.3), z];
    },
    facade("#cfd6d8", "#4a7690", {
      pane: 1.6,
      storey: 3.6,
      band: 0.08,
      pier: 0.06,
      depth: 0.1,
    }),
  );
  m.fine = true;
  ledges(m, at, every(21, H, 3.55), 0.5, 0.35, white);
  m.fine = false;
  return m.build();
}

/** Damac Heights, 335 m: a slender slab whose top swells and curves back. */
export function damacHeights(ring: Point[]) {
  const m = new Model(1300);
  const [a, b, c] = ring;
  const e = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const f = Math.hypot(c[0] - b[0], c[1] - b[1]);
  const long = f > e ? [c[0] - b[0], c[1] - b[1]] : [b[0] - a[0], b[1] - a[1]];
  const turn = Math.atan2(-long[1], long[0]);
  const [w, d] = [Math.max(e, f) / 2, Math.min(e, f) / 2];
  const H = 335;
  const at = (y: number): Point[] => {
    const t = y / H;
    const swell =
      0.9 +
      0.12 * Math.sin(t * Math.PI * 0.9) -
      0.42 * Math.max(0, t - 0.78) ** 1.4 * 4;
    return oval(w * swell, d * (0.96 - 0.28 * t ** 6), 36, turn, 3.4);
  };
  const wall = facade("#dfe4e4", "#6d95a8", {
    pane: 3.2,
    storey: 3.65,
    band: 0.24,
    pier: 0.05,
    depth: 0.9,
  });
  const white = paint("#e8ebea", 0.12);
  m.solid(grow(ring, 2), 0, 16, wall, white);
  m.tower(
    every(16, H, 7.3).map((y) => ({ y, p: at(y) })),
    wall,
    white,
  );
  m.fine = true;
  ledges(m, at, every(23, H - 6, 3.65), 0.7, 0.35, white);
  m.fine = false;
  return m.build();
}

/**
 * Grosvenor House, one of twin 210 m towers: taupe stone, a rounded bay of
 * bronze glass in the middle and balcony slabs stepping down both flanks,
 * edged with cyan light. `wing` is how far the lowest steps reach out.
 */
export function grosvenorHouse(ring: Point[], shaft: Point[], wing: number) {
  const m = new Model(1100);
  const lines = new Solid();
  const stone_ = paint("#ab9679", 0.16);
  const trim = paint("#957f64", 0.12);
  const wall = facade("#ab9679", "#4b453c", {
    pane: 3.4,
    storey: 3.9,
    band: 0.3,
    pier: 0.34,
    depth: 0.5,
  });
  const glass = facade("#6d5a48", "#4a4740", {
    pane: 1.55,
    storey: 3.9,
    band: 0.1,
    pier: 0.06,
    depth: 0.1,
  });
  const base = facade("#ab9679", "#4b453c", {
    pane: 5.2,
    storey: 5.6,
    band: 0.3,
    pier: 0.24,
    depth: 1.2,
  });
  m.solid(ring, -1, 11, base, stone_);
  m.solid(grow(ring, 0.5), 10.4, 11.8, stone_, stone_);
  const [cx, cz] = [0, 1].map((k) =>
    shaft.reduce((s, p) => s + p[k] / shaft.length, 0),
  );
  // Local x runs from one twin towards the other, along the first side.
  const [a, b] = shaft;
  const turn = Math.atan2(a[1] - b[1], b[0] - a[0]);
  lines.finish(lit("#1fb2ff", "#9c876c"));
  lines.place.makeRotationY(turn).setPosition(cx, 0, cz);
  const H = 176;
  const F = 3.9;
  m.at(cx, 0, cz, turn, () => {
    const box = (
      x0: number,
      x1: number,
      y0: number,
      y1: number,
      d: number,
      finish: Finish,
    ) => m.box([(x0 + x1) / 2, y0, 0], [x1 - x0, y1 - y0, d], finish);
    box(-9.6, 9.6, 11, H, 26.5, wall);
    // Dark recesses behind the balconies.
    box(-12, 12, 11, H - 12, 20.5, glass);
    for (const s of [-1, 1]) {
      // Rounded glass bay with stone bands, and a slim flat strip beside it.
      const bow = (r: number, d: number): Point[] =>
        Array.from({ length: 13 }, (_, i): Point => {
          const t = (i / 12) * Math.PI;
          return [Math.cos(t) * r * s, s * (13 + Math.sin(t) ** 0.8 * d)];
        });
      m.solid(bow(4.7, 3), 11, H + 9, glass, stone_);
      for (const y of [30.5, 69.5, 108.5, 147.5, H + 8])
        m.solid(bow(5, 3.4), y, y + 1.6, stone_, stone_);
      for (const x of [-7.2, 7.2])
        m.box([x, 15, s * 13.3], [2.6, H - 22, 0.5], glass);
    }
    for (let y = 11 + F; y < H - 6; y += F) {
      const near = Math.max(0, y - (H - 44)) / 38;
      for (const s of [-1, 1]) {
        // Upper floors step in, the lowest ones step out on one side.
        const out = 15.2 - Math.round(near * 3) * 1.1;
        const low = s > 0 ? wing * Math.max(0, 1 - (y - 11) / (wing * 6.4)) : 0;
        const edge = out + Math.round(low / 1.6) * 1.6;
        const d = low > 1 ? 21 : 23 - Math.round(near * 3) * 1.4;
        const [x0, x1] = s > 0 ? [9.4, edge] : [-edge, -9.4];
        box(x0, x1, y - 0.35, y + 1, d, y % (F * 4) < F ? trim : stone_);
        if (low > 1) box(9.4, edge - 2.6, y - F + 1, y - 0.3, d - 1.6, stone_);
        // The light runs under the slab along its three free sides.
        const t = 0.16;
        lines.box(t, 0.2, d + 0.1, s * (edge + 0.03), y - 0.4, 0);
        for (const z of [-1, 1])
          lines.box(
            edge - 9.6,
            0.2,
            t,
            (s * (edge + 9.6)) / 2,
            y - 0.4,
            z * (d / 2 + 0.03),
          );
      }
    }
    // Crown: two setbacks with slabs, a pale lantern and a mast.
    box(-8, 8, H, H + 13, 21, wall);
    box(-5.6, 5.6, H + 13, H + 23, 15, wall);
    for (const [y, w, d] of [
      [H, 21.5, 27.6],
      [H + F, 19, 23.5],
      [H + F * 2, 18.4, 23],
      [H + 12.4, 17.6, 22.4],
      [H + 17, 13.4, 17],
      [H + 22.4, 12.6, 16.2],
    ])
      m.box([0, y, 0], [w, 1.2, d], stone_);
    m.box([0, H + 23.6, 0], [6, 5.4, 6], glass);
    m.box([0, H + 29, 0], [7, 1, 7], stone_);
    m.box([0, H + 28.2, 0], [7.2, 0.7, 7.2], lamp("#e6f3ff", 0.6));
    m.bar(
      [
        [0, H + 30, 0],
        [0, 217, 0],
      ],
      0.4,
      metal("#c9cccc"),
      6,
      0.1,
    );
  });
  const group = m.build();
  group.add(lines.build(glowSkin()));
  return group;
}
