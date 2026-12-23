// Gold Tower, Silver Tower and the three white Mazaya towers south-east of the
// northern lake. Their curved walls follow the mapped outlines corner by
// corner; storeys, bands and tops are estimated by eye from street frames.
import { every, facade, grow, Model, metal, paint } from "./coat";
import { DEEP, Faces, wall } from "./jlt-kit";
import type { Point } from "./kit";

/** Tall dark shop glass round the foot of the two mirror towers. */
const FOOT = facade("#2e3133", "#4d5a5e", {
  pane: 2.4,
  storey: 5.2,
  band: 0.12,
  pier: 0.06,
  depth: 0.2,
});

/** Closed line round a tower that `Faces.band` can follow from outside. */
const loop = (ring: Point[], out: number): Point[] => {
  const p = grow(ring, out);
  return [...p, p[0]];
};

/** The wall between two places, listed left to right as seen from outside. */
const stretch = (ring: Point[], a: Point, b: Point, out: number) => {
  const line = grow(ring, out);
  const n = line.length;
  // Nearest place on the outline: its edge, the share of it, and the point.
  const nearest = ([x, z]: Point) => {
    let best = { at: 0, p: line[0], d: Number.POSITIVE_INFINITY };
    line.forEach(([x0, z0], i) => {
      const [x1, z1] = line[(i + 1) % n];
      const l = (x1 - x0) ** 2 + (z1 - z0) ** 2;
      let t = ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / l;
      const snap = 1 / Math.sqrt(l);
      t = t < snap ? 0 : t > 1 - snap ? 1 : t;
      const p: Point = [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t];
      const d = Math.hypot(p[0] - x, p[1] - z);
      if (d < best.d) best = { at: i + t, p, d };
    });
    return best;
  };
  const [from, to] = [nearest(a), nearest(b)];
  const end = to.at > from.at ? to.at : to.at + n;
  const list: Point[] = [from.p];
  for (let k = Math.floor(from.at) + 1; k < end; k++) list.push(line[k % n]);
  return [...list, to.p];
};

/** Thin joints between the storeys and, close by, between the panes. */
function joints(
  m: Model,
  ring: Point[],
  y0: number,
  y1: number,
  storey: number,
  color: string,
) {
  const lines = new Faces();
  const round = loop(ring, 0.05);
  for (const y of every(y0, y1, storey)) lines.band(round, y, y + 0.2);
  lines.into(m, metal(color));
  m.fine = true;
  for (let i = 0; i + 1 < round.length; i++) {
    const [a, b] = [round[i], round[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(Math.round(l / 1.6), 1);
    const [u, v] = [((b[0] - a[0]) / l) * 0.03, ((b[1] - a[1]) / l) * 0.03];
    for (let k = 0; k < n; k++) {
      const x = a[0] + ((b[0] - a[0]) * k) / n;
      const z = a[1] + ((b[1] - a[1]) * k) / n;
      lines.band(
        [
          [x - u, z - v],
          [x + u, z + v],
        ],
        y0,
        y1,
      );
    }
  }
  lines.into(m, metal(color));
  m.fine = false;
}

/** Gold Tower: gold mirror glass on one long wave, dark slot at the end. */
export function goldTower(ring: Point[]) {
  const m = new Model(450);
  const gold = facade("#7d6738", "#b99a58", {
    pane: 1.6,
    storey: 4.4,
    band: 0.04,
    pier: 0.04,
    depth: 0.03,
  });
  const dim = paint("#3a3222");
  const roofing = paint("#a89b7c");
  const storey = 4.4;
  const top = 151;
  m.solid(ring, 5, top, gold, roofing);
  m.solid(grow(ring, 0.4), DEEP, 5.2, FOOT, dim);
  joints(m, ring, 5 + storey, top, storey, "#7a5f28");
  // The long wall to the lake rises as a screen over the roof.
  const screen = stretch(ring, [5.7, -21.9], [-21.4, 3.9], 0.02);
  wall(m, screen, top, 157.5, gold);
  wall(
    m,
    screen.map(([x, z]): Point => [x * 0.97 + 0.4, z * 0.97 + 0.4]).reverse(),
    top,
    157.4,
    gold,
  );
  const cap = new Faces();
  cap.band(stretch(ring, [5.7, -21.9], [-21.4, 3.9], 0.15), 157.2, 157.6);
  cap.band(
    stretch(ring, [5.7, -21.9], [-21.4, 3.9], 0.08),
    top + 2.2,
    top + 2.4,
  );
  cap.into(m, metal("#7a5f28"));
  // Slot with small balconies between the wave and the narrow end.
  const slot = stretch(ring, [-21.4, 3.9], [-13.9, 12.7], 0.12);
  wall(
    m,
    slot,
    5,
    top + 0.4,
    facade("#2b2721", "#33301f", {
      pane: 2.4,
      storey,
      band: 0.12,
      pier: 0.1,
      depth: 0.3,
    }),
  );
  const shelves = new Faces();
  const [a, b] = [slot[0], slot[slot.length - 1]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n: Point = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  const at = (t: number, o: number): Point => [
    a[0] + (b[0] - a[0]) * t + n[0] * o,
    a[1] + (b[1] - a[1]) * t + n[1] * o,
  ];
  for (const y of every(5 + storey, top - 2, storey))
    shelves.slab(
      [at(0.25, 0), at(0.25, 0.9), at(0.8, 0.9), at(0.8, 0)],
      y - 0.2,
      y + 0.7,
      true,
      y,
    );
  shelves.into(m, paint("#7d6b45"), dim);
  m.box([2, top, 2], [14, 4, 9], paint("#b7a067"));
  return m.build();
}

/** Silver Tower: mirror glass with two black bands on the rounded side. */
export function silverTower(ring: Point[]) {
  const m = new Model(450);
  const silver = metal("#d9dee1", 0.05);
  const roofing = paint("#a5a8a8");
  const storey = 4.25;
  const top = 154;
  m.solid(ring, 5, top, silver, roofing);
  m.solid(grow(ring, 0.4), DEEP, 5.2, FOOT, roofing);
  joints(m, ring, 5 + storey, top, storey, "#7f888d");
  const black = facade("#20262b", "#1f3240", {
    pane: 1.6,
    storey,
    band: 0.05,
    pier: 0.04,
    depth: 0.04,
  });
  for (const [a, b] of [
    [
      [1, -13.2],
      [-3.5, -12.1],
    ],
    [
      [-14, -4.2],
      [-17.3, 4],
    ],
    [
      [14.2, 3.4],
      [16.8, -1.2],
    ],
  ] as [Point, Point][])
    wall(m, stretch(ring, a, b, 0.12), 5, top + 0.1, black);
  // Raised rim, a little higher over the rounded side.
  const rim = stretch(ring, [7.5, -15.1], [-18.7, 10.2], 0.02);
  wall(m, rim, top, 157.5, silver);
  wall(
    m,
    rim.map(([x, z]): Point => [x * 0.97, z * 0.97]).reverse(),
    top,
    157.4,
    silver,
  );
  // Round white column on the northern corner.
  m.bar(
    [
      [9.5, DEEP, -15.3],
      [9.5, 146, -15.3],
    ],
    0.9,
    paint("#eceeee", 0.15),
    10,
  );
  m.box([2.1, top, 0.3], [12, 4.2, 10], paint("#c3c7c8"));
  return m.build();
}

/** One of the three Mazaya towers: white floors, one tall plain storey. */
export function mazaya(ring: Point[]) {
  const m = new Model(450);
  const white = paint("#e6e6e2", 0.14);
  const under = paint("#8d9091");
  const roofing = paint("#b3b3ae");
  const storey = 3.75;
  const low = 9;
  const top = 171;
  const floors = facade("#e6e6e2", "#87979f", {
    pane: 2.9,
    storey,
    band: 0.5,
    pier: 0.05,
    depth: 0.25,
  });
  // Surface coordinates count from y = 0, so the foot starts on a full storey.
  m.solid(ring, 0, top, floors, roofing);
  m.solid(
    grow(ring, 0.5),
    DEEP,
    low,
    facade("#d9d9d4", "#4c5a61", {
      pane: 4.5,
      storey: 4.5,
      band: 0.3,
      pier: 0.18,
      depth: 0.5,
    }),
    roofing,
  );
  const band = storey * 28;
  m.solid(grow(ring, 0.22), band, band + 5.4, white, white);
  m.plate({ y: band, p: grow(ring, 0.22) }, under);
  m.solid(grow(ring, 0.18), top - 1.4, top, white, white);
  // Deep slab edges and white uprights on the convex corners.
  const n = ring.length;
  let sum = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % n];
    sum += x * v - u * z;
  });
  ring.forEach((p, i) => {
    const [a, b] = [ring[(i + n - 1) % n], ring[(i + 1) % n]];
    const turn = (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]);
    const sharp =
      Math.abs(turn) /
      (Math.hypot(p[0] - a[0], p[1] - a[1]) *
        Math.hypot(b[0] - p[0], b[1] - p[1]));
    if (turn * sum > 0 && sharp > 0.7)
      m.box(
        [p[0] * 0.985, 0, p[1] * 0.985],
        [1.3, top, 1.3],
        white,
        Math.atan2(b[0] - p[0], b[1] - p[1]),
      );
  });
  const slabs = new Faces();
  m.fine = true;
  const edge = loop(ring, 0.28);
  for (const y of every(storey * 3, top - 3, storey))
    slabs.band(edge, y + storey * 0.36, y + storey * 0.48);
  slabs.into(m, white);
  m.fine = false;
  // Crown: a flat roof frame held over a set-back storey.
  m.solid(grow(ring, -2.4), top, 177.6, floors, roofing);
  const frame = grow(ring, -0.3);
  frame.forEach(([x, z], i) => {
    const [u, v] = frame[(i + 1) % n];
    const l = Math.hypot(u - x, v - z);
    for (const t of every(0, 0.95, Math.max(4.2 / l, 0.34)))
      if (l > 5)
        m.box(
          [x + (u - x) * t, top, z + (v - z) * t],
          [0.8, 6.8, 0.8],
          white,
          Math.atan2(u - x, v - z),
        );
  });
  m.solid(frame, 177.6, 180, white, roofing);
  return m.build();
}
