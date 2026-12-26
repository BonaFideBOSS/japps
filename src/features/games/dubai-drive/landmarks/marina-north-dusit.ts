// Dusit Princess Residences by the bridge: a flame of bronze glass between a
// banded wing that sweeps down to the water and a white block with small windows.
import { facade, type Model, metal, paint, panels, type Vec } from "./coat";
import { boxy, Faces, panel } from "./jlt-kit";
import type { Point } from "./kit";
import {
  block,
  floors,
  from,
  looks,
  on,
  plot,
  type Side,
  type Tower,
} from "./marina-north-kit";

// The outline of the map is too small: these corners were measured in a picture
// from the other bank, in which eight more towers of known places stand.
const S: Point = [490.5, -541];
const E: Point = [509, -557];
const PLAN: Point[] = [[493, -573], [476.5, -562], [471.5, -549.5], S, E];
const STOREY = 3.35;
const FOOT = 9;
/** Roof of the flats; bronze glass goes on above it. */
const TOP = 117;
/** Top of the white block on the corner towards the basin. */
const BLOCK = 104;
/** Below this height the banded wing begins to widen. */
const BEND = 62;

const white = paint("#e4e5e0", 0.18);
const { glass, deep } = looks(STOREY);
const bronze = glass("#3b352e", "#5d5249", 1.5, 0.09);
const bands = facade("#b9c1c3", "#24555c", {
  pane: 6.6,
  storey: STOREY,
  band: 0.56,
  pier: 0.16,
  depth: 0.2,
});
const punched = facade("#e4e5e0", "#2d6168", {
  pane: 2.1,
  storey: STOREY,
  band: 0.5,
  pier: 0.4,
  depth: 0.22,
});
const slabs = deep("#868e8b", "#1e2427", 0.26, 5, 0.03);

/** A field between two edges that may bend with the height, with a white rim. */
function sail(
  m: Model,
  left: (y: number) => number,
  right: (y: number) => number,
  [y0, y1]: Point,
  look: typeof bands,
  rim: "left" | "right",
) {
  const rows = 16;
  const z = 0.5;
  m.sheet(
    1,
    rows,
    (u, v): Vec => {
      const y = y0 + (y1 - y0) * v;
      return [left(y) + (right(y) - left(y)) * u, y, z];
    },
    look,
  );
  const f = new Faces();
  const edge = rim === "left" ? left : right;
  const t = rim === "left" ? 0.55 : -0.55;
  for (let i = 0; i < rows; i++) {
    const [p, q] = [i, i + 1].map((k) => y0 + ((y1 - y0) * k) / rows);
    const [a, b] = [edge(p), edge(q)];
    const o = z + 0.12;
    const front: Vec[] = [
      [a, p, o],
      [a + t, p, o],
      [b + t, q, o],
      [b, q, o],
    ];
    const side: Vec[] = [
      [a, p, 0],
      [a, p, o],
      [b, q, o],
      [b, q, 0],
    ];
    // Corners run against the clock, whichever way the rim looks.
    const [c, d] =
      rim === "left"
        ? [front, side]
        : [
            [front[1], front[0], front[3], front[2]],
            [side[1], side[0], side[3], side[2]],
          ];
    f.quad(c[0], c[1], c[2], c[3]);
    f.quad(d[0], d[1], d[2], d[3]);
  }
  f.into(m, white);
}

/** Balconies that run out to a point, one above the other. */
function pointed(m: Model, plan: Point[], ys: number[]) {
  const f = new Faces();
  for (const y of ys) f.slab(plan, y - 0.3, y + 0.75, true, y);
  m.fine = true;
  f.into(m, white);
  m.fine = false;
}

/** Metres along the wall to the bridge that the banded wing covers. */
const sweep = (y: number) =>
  10 - (y - BEND) * 0.02 + 16 * Math.max(0, (BEND - y) / BEND) ** 1.2;

export const dusit: Tower = (m, signs) => {
  const [se, ne, north, west, sw] = from(PLAN, 139);
  on(m, sw, () => {
    const h = sw.w / 2;
    panel(m, -h, h, 0, TOP, 0, bronze);
    sail(
      m,
      () => -h,
      (y) => Math.min(-h + sweep(y), h),
      [0, TOP - 1],
      bands,
      "right",
    );
    const f = new Faces();
    f.slab(boxy(-h - 0.8, -h + 12.4, 2), TOP - 1.3, TOP - 0.6, true);
    f.into(m, white);
    const x = -h + 9.6;
    const plan: Point[] = [
      [x - 1, 0.5],
      [x + 1.2, 2.1],
      [x + 3, 0],
    ];
    pointed(m, plan, floors(FOOT, STOREY, 32, 16));
  });
  on(m, west, () => panel(m, -west.w / 2, west.w / 2, 0, TOP, 0.5, bands));
  on(m, north, () => panel(m, -north.w / 2, north.w / 2, 0, TOP, 0.3, slabs));
  // Balconies round the corner towards the bridge.
  const along = (a: Point, b: Point, d: number): Point => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l];
  };
  const tip: Point = [S[0] + 0.4, S[1] + 2.5];
  const corner = [along(S, PLAN[2], 2.6), tip, along(S, E, 2.6)];
  pointed(m, corner, floors(FOOT, STOREY, 32, 8));
  on(m, se, () => {
    const h = se.w / 2;
    panel(m, -h, h, 0, TOP, 0, bronze);
    const foot = 20;
    sail(
      m,
      () => -h,
      (y) => -h + Math.max(0.05, sweep(y) - sw.w),
      [0, foot],
      bands,
      "right",
    );
    sail(
      m,
      (y) => -h + 11.3 + 0.045 * y,
      () => h,
      [FOOT, BLOCK],
      punched,
      "left",
    );
    pointed(m, boxy(h - 7, h + 0.4, 1.3), floors(FOOT, STOREY, 32, 28));
  });
  on(m, ne, () => {
    const h = ne.w / 2;
    const x = -h + 10.4;
    panel(m, -h, x, FOOT, BLOCK, 0.5, punched);
    panel(m, x, h, FOOT, TOP, 0.2, slabs);
    panel(m, -h, x, BLOCK, TOP, 0.2, slabs);
    const f = new Faces();
    f.quad([x, FOOT, 0.5], [x, FOOT, 0], [x, BLOCK, 0], [x, BLOCK, 0.5]);
    f.slab(boxy(-h, x, 0.6), BLOCK, BLOCK + 0.5, true);
    f.into(m, white);
    const ys = floors(FOOT, STOREY, 32, 1);
    m.fine = true;
    for (const y of ys.filter((v) => v < BLOCK - 26))
      f.slab(boxy(x + 0.4, h - 0.6, 1.2), y - 0.3, y + 0.35, true, y);
    f.into(m, paint("#98a09d", 0.12));
    for (const y of ys.filter((v) => v >= BLOCK - 26)) {
      if (y > BLOCK)
        f.slab(boxy(-h - 0.4, x - 0.2, 1.5), y - 0.3, y + 0.7, true, y);
      f.slab(boxy(x + 0.4, h - 3, 1.4), y - 0.3, y + 0.6, true, y);
    }
    f.into(m, white);
    m.fine = false;
  });
  crown(m);
  // A white blade stands on the wall to the basin and pierces the sky.
  on(m, se, () => {
    const x = -0.4;
    m.bar(
      [
        [x, 125, 1.1],
        [x, 137, 1.15],
        [x, 174, 1.15],
      ],
      0.85,
      paint("#eceeec", 0.5),
      4,
      0.14,
    );
    for (const y of [128, 136, 147]) m.box([x, y, 0.4], [0.5, 0.5, 1.4], white);
  });
  foot(m, signs, se);
};

/** The bronze glass is cut in a bow: low by the street, high above the basin. */
function crown(m: Model) {
  const peak: Point = [
    S[0] + (E[0] - S[0]) * 0.55,
    S[1] + (E[1] - S[1]) * 0.55,
  ];
  const rim: [Point, number][] = [
    [PLAN[1], 123],
    [PLAN[2], 125.5],
    [S, 142],
    [peak, 155],
    [[497, -566], 134],
    [PLAN[0], 126],
  ];
  const ring: Vec[] = [];
  rim.forEach(([a, ya], i) => {
    const [b, yb] = rim[(i + 1) % rim.length];
    const n = i === 1 || i === 2 ? 7 : 2;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      // The edge towards the bridge swells like a bow.
      const swell =
        i === 1
          ? 5 * Math.sin(Math.PI * t)
          : i === 2
            ? 1.2 * Math.sin(Math.PI * t)
            : 0;
      ring.push([
        a[0] + (b[0] - a[0]) * t,
        ya + (yb - ya) * t + swell,
        a[1] + (b[1] - a[1]) * t,
      ]);
    }
  });
  const loop = [...ring, ring[0]];
  m.sheet(
    loop.length - 1,
    1,
    (u, v): Vec => {
      const [x, y, z] = loop[Math.round(u * (loop.length - 1))];
      return [x, TOP + v * (y - TOP), z];
    },
    bronze,
  );
  m.plate({ y: TOP, p: PLAN }, paint("#9a968e"));
  m.run(
    loop,
    [
      [-0.3, -0.4],
      [0.3, -0.4],
      [0.3, 0.3],
      [-0.3, 0.3],
      [-0.3, -0.4],
    ],
    white,
  );
  // A lighter field of lattice in the bow.
  const [se, , , , sw] = from(PLAN, 139);
  for (const [s, x0, x1, y0, y1] of [
    [se, -se.w / 2 + 0.4, 0.6, 130, 137],
    [sw, sw.w / 2 - 9, sw.w / 2 - 0.4, 129, 135],
  ] as [Side, number, number, number, number][])
    on(m, s, () => panel(m, x0, x1, y0, y1, 0.12, lattice));
}
const lattice = facade("#8d857b", "#4a443d", {
  pane: 0.9,
  storey: 0.7,
  band: 0.3,
  pier: 0.3,
  depth: 0.1,
});

/** Terraces that reach out over the walk. */
function foot(m: Model, signs: Parameters<Tower>[1], s: Side) {
  const stone = panels("#c9c4b8", 2.4, 1.2, 0, 0.18);
  const rail = new Faces();
  for (const [x, z, y0, y1] of [
    [[-5, 14], [-6, 9], 3.6, 5.2],
    [[-3, 18], [-10, 6.4], 8, 10.4],
  ] as [Point, Point, number, number][]) {
    m.solid(plot(s, x, z), y0, y1, stone, paint("#b5b0a4"));
    const back = plot(s, [x[0] + 1, x[1] - 1], [z[0], z[1] - 3.4]);
    m.solid(back, y0 > 4 ? 5.2 : 0, y0, dark, dark);
    for (const q of from(plot(s, x, z), 139))
      on(m, q, () => {
        const h = q.w / 2;
        for (const y of [y1 + 0.35, y1 + 0.7, y1 + 1.05])
          block(rail, [-h, h], [y, y + 0.05], [-0.3, -0.24]);
        for (let u = -h; u <= h; u += 1.8)
          block(rail, [u, u + 0.06], [y1, y1 + 1.08], [-0.32, -0.26]);
        m.fine = true;
        rail.into(m, metal("#e4e6e4", 0.1));
        m.fine = false;
      });
  }
  signs.push(["dusit princess", 9, "#7a4a86", s, 8, 9.2, 6.7]);
}
const dark = facade("#4a4d4e", "#2c4048", {
  pane: 2.4,
  storey: 4.55,
  band: 0.08,
  pier: 0.05,
  depth: 0.3,
});
