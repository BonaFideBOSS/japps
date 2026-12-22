// Jumeirah Business Centre 1 and Concorde Tower on the east shore of the
// northern lake. Heights and bays are estimated by eye from across the water.
import {
  every,
  facade,
  grow,
  lamp,
  Model,
  metal,
  paint,
  rect,
  type Vec,
} from "./coat";
import {
  boxy,
  DEEP,
  entrance,
  Faces,
  facing,
  finish,
  name,
  panel,
  side,
  wall,
} from "./jlt-kit";
import type { Point } from "./kit";

/** Ring of a box between two corners. */
const span = (x0: number, x1: number, z0: number, z1: number): Point[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** Jumeirah Business Centre 1: four black boxes with open floors between. */
export function blackBoxes(ring: Point[]) {
  const { turn, w, d } = facing(ring, 220);
  const m = new Model(450);
  const black = paint("#141618");
  const coal = paint("#0c0d0f");
  const steel = metal("#2a2e32");
  const skin = facade("#23292e", "#46525c", {
    pane: 1.5,
    storey: 3.6,
    band: 0.02,
    pier: 0.02,
    depth: 0.02,
  });
  // The boxes are one smooth dark sheet; hardly a window shows, even lit.
  const gloss = metal("#3f4952");
  const inner = facade("#15171a", "#4a3a2c", {
    pane: 3.6,
    storey: 5,
    band: 0.06,
    pier: 0.1,
    depth: 0.4,
  });
  const lattice = facade("#141619", "#3c454b", {
    pane: 5,
    storey: 3.4,
    band: 0.34,
    pier: 0.16,
    depth: 0.9,
  });
  const front = d / 2;
  const back = -d / 2 + 1.4;
  const left = -w / 2 + 7.5;
  const roof = 165;
  // Dark core behind everything, seen through the open floors.
  m.solid(
    span(left + 0.5, 13, back + 0.4, front - 3.6),
    DEEP,
    roof - 1,
    coal,
    coal,
  );
  m.solid(span(-w / 2 + 2, w / 2, back, front - 0.6), DEEP, 9, gloss, coal);
  m.solid(span(left + 0.4, 14.6, back, front - 1), 9, 26.4, lattice, coal);
  const boxes = [
    [26, 75, 15],
    [80, 108, 14.4],
    [112.6, 136.4, 13.9],
    [141.4, roof, 13.4],
  ];
  boxes.forEach(([y0, y1, right], i) => {
    m.solid(span(left, right, back, front), y0, y1, gloss, coal);
    m.plate({ y: y0, p: span(left, right, back, front) }, coal);
    if (i === 3) return;
    // Two storeys left open to the lake: a deep terrace between square piers.
    const next = boxes[i + 1][0];
    m.solid(
      span(left + 0.25, right - 0.4, back, front - 9),
      y1,
      next,
      skin,
      coal,
    );
    panel(m, left + 0.5, right - 0.5, y1, next, front - 3.5, inner);
    for (const x of [left + 1.2, left + 9, left + 16.5, right - 1.2])
      m.box([x, y1, front - 0.8], [0.9, next - y1, 0.9], black);
    m.box([left + 0.8, y1, front - 6], [0.7, next - y1, 0.9], black);
  });
  // Lower slab on the right, and glazed bays that step down on the left.
  m.solid(span(14, w / 2, back + 3, front - 1.4), 28, 71, gloss, coal);
  m.solid(span(13, w / 2 - 1, back + 3, front - 2.4), 9, 28, lattice, coal);
  for (const [z0, z1, out, top] of [
    [back, back + 10.7, 0, 160],
    [back + 10.7, back + 20.4, 3.2, 143],
    [back + 20.4, back + 27.2, 5.6, 125],
  ]) {
    const p = span(-w / 2 + out, left + 0.2, z0, z1);
    m.solid(p, 9, top, gloss, coal);
    // Matt end towards the lake.
    panel(m, -w / 2 + out, left, 9, top, z1 + 0.06, coal);
  }
  const seams = new Faces();
  m.fine = true;
  for (const [y0, y1, right] of boxes) {
    for (const y of every(y0 + 3.6, y1 - 1, 3.6)) {
      seams.quad(
        [left, y, front + 0.04],
        [right, y, front + 0.04],
        [right, y + 0.06, front + 0.04],
        [left, y + 0.06, front + 0.04],
      );
      seams.quad(
        [left - 0.04, y, back],
        [left - 0.04, y, front],
        [left - 0.04, y + 0.06, front],
        [left - 0.04, y + 0.06, back],
      );
    }
    for (const x of every(left + 1.5, right - 0.5, 1.5))
      seams.quad(
        [x, y0, front + 0.04],
        [x + 0.05, y0, front + 0.04],
        [x + 0.05, y1, front + 0.04],
        [x, y1, front + 0.04],
      );
  }
  seams.into(m, coal);
  m.fine = false;
  const slabs = new Faces();
  side(m, Math.PI, -back, () => {
    for (const y of every(12.6, 156, 3.6))
      slabs.slab(boxy(-13, w / 2 - 0.4, 1.3), y - 0.3, y + 0.7, true, y);
    slabs.into(m, paint("#33383c"), coal);
  });
  side(m, Math.PI / 2, 13.2, () => {
    for (const y of every(74, 158, 3.6))
      slabs.slab(boxy(2, -back - 2, 1.2), y - 0.3, y + 0.6, true, y);
    slabs.into(m, paint("#33383c"), coal);
  });
  // Sloping pergola: high over the lake front, down to the roof behind.
  const [z0, z1] = [front + 1.8, front - 24];
  const slope = (z: number) => roof + 0.6 + ((z - z1) / (z0 - z1)) * 5.6;
  const [a, b] = [left - 1.2, 14.6];
  for (const x of [a, b])
    m.bar(
      [
        [x, slope(z0), z0],
        [x, slope(z1), z1],
      ],
      0.42,
      steel,
      4,
    );
  for (const z of every(z1, z0, 2.15)) {
    const near = z > z0 - 5;
    m.box([(a + b) / 2, slope(z) - 0.25, z], [b - a, 0.4, 0.55], steel);
    if (near)
      m.box(
        [(a + b) / 2, slope(z) - 0.32, z],
        [b - a - 1, 0.08, 0.3],
        lamp("#dfe6ea", 0.5),
      );
  }
  for (const x of every(a + 2.2, b - 1, 2.2))
    m.bar(
      [
        [x, slope(z0) - 0.1, z0],
        [x, slope(z0 - 5) - 0.1, z0 - 5],
      ],
      0.12,
      steel,
      4,
    );
  for (const x of [left + 1, 0, 12.6])
    m.box([x, roof, front - 0.8], [0.5, 5.2, 0.5], black);
  m.solid(
    rect(13, 14).map(([x, z]): Point => [x + 1, z - 2]),
    roof,
    roof + 2.6,
    black,
    coal,
  );
  side(m, Math.PI, -back, () => entrance(m, 12, 6.4, black));
  return finish(
    m,
    turn,
    name(
      "JUMEIRAH BUSINESS CENTRE 1",
      11.6,
      "#e8ebec",
      [[[0, 7.2, back - 0.68], Math.PI]],
      { reach: 400 },
    ),
  );
}

/** Concorde Tower: a tall glass blade between two lower wings of balconies. */
export function concorde(ring: Point[]) {
  const { turn, d } = facing(ring, 309);
  const m = new Model(450);
  const white = paint("#d9dcdc", 0.14);
  const under = paint("#7e868b");
  const silver = metal("#c8d0d5", 0.08);
  const roofing = paint("#9fa3a4");
  const blue = facade("#7d94a5", "#3c749b", {
    pane: 1.9,
    storey: 3.6,
    band: 0.07,
    pier: 0.03,
    depth: 0.05,
  });
  const dark = facade("#3d4c57", "#1d3d54", {
    pane: 1.8,
    storey: 3.6,
    band: 0.04,
    pier: 0.05,
    depth: 0.1,
  });
  const storey = 3.6;
  const low = 10;
  const front = d / 2;
  const back = -front + 1.5;
  const long = front - back;
  /** Roof line of the blade: a quarter of an oval from the lake backwards. */
  const crest = (z: number, high: number) => {
    const t = Math.min((front - z) / long, 1);
    return high - 30 * (1 - Math.sqrt(1 - (t * 0.97) ** 2));
  };
  const belly = (z: number) =>
    5.4 + 2.2 * Math.sin(((front - z) / long) * Math.PI);
  const n = 16;
  for (const s of [1, -1]) {
    // The half towards the south-west stands a little higher.
    const high = s > 0 ? 184 : 179;
    const at = (i: number) => front - (long * i) / n;
    m.sheet(
      n,
      1,
      (u, v): Vec => {
        const z = at(Math.round((s > 0 ? u : 1 - u) * n));
        return [s * belly(z), DEEP + (crest(z, high) - DEEP) * v, z];
      },
      blue,
      [long, 190],
    );
    m.sheet(
      n,
      1,
      (u, v): Vec => {
        const z = at(Math.round(u * n));
        const y = crest(z, high);
        return [s * belly(z) * (s > 0 ? v : 1 - v), y - 0.2, z];
      },
      roofing,
    );
    m.sheet(
      n,
      1,
      (u, v): Vec => {
        const z = at(Math.round((s > 0 ? 1 - u : u) * n));
        return [0, 140 + (crest(z, high) - 140) * v, z];
      },
      blue,
      [long, 44],
    );
    for (const x of [1, 0])
      m.bar(
        Array.from({ length: n + 1 }, (_, i): Vec => {
          const z = at(i);
          return [x * s * belly(z), crest(z, high), z];
        }),
        0.3,
        white,
        4,
      );
    const [a, b] = s > 0 ? [0, 5.4] : [-5.4, 0];
    panel(m, a, b, DEEP, 168, front - 0.7, dark);
    panel(m, a, b, 168, high, front, blue);
    m.box([(a + b) / 2, high - 0.7, front - 0.2], [5.4, 0.7, 0.6], white);
    // Edge piers and the slab over the balcony recess.
    m.box([s * 5.15, DEEP, front - 0.45], [0.6, 168 - DEEP, 0.9], silver);
  }
  m.at(0, 0, back, Math.PI, () => panel(m, -5.4, 5.4, DEEP, 156, 0, blue));
  // The bright mullion up the middle of the lake front.
  m.box([0, DEEP, front], [0.7, 184 - DEEP, 1.3], silver);
  const slabs = new Faces();
  const rails = new Faces();
  for (const y of every(low, 165, storey))
    for (const [a, b] of [
      [-4.7, -1.4],
      [1.4, 4.7],
    ]) {
      slabs.slab(boxy(a, b, 2.1, front - 0.7), y - 0.3, y + 0.15, true);
      slabs.band(boxy(a, b, 2.1, front - 0.7), y + 0.35, y + 1);
    }
  slabs.into(m, paint("#a9b3b9", 0.08), under);

  // Wings with a bowed long side, wide balconies on the ends, and a visor.
  for (const s of [1, -1]) {
    const top = s > 0 ? 149 : 139;
    const [head, tail] = [front - 5, back + 1];
    const run = head - tail;
    const out = (z: number) =>
      13 + 1.4 * Math.sin(((head - z) / run) * Math.PI);
    const steps = 10;
    /** Points along the outer side from t0 to t1, `off` metres outside. */
    const flank = (t0: number, t1: number, off: number, k = steps): Point[] =>
      Array.from({ length: k + 1 }, (_, i): Point => {
        const z = head - run * (t0 + ((t1 - t0) * i) / k);
        return [s * (out(z) + off), z];
      });
    const plan: Point[] = [[s * 4, head], ...flank(0, 1, 0), [s * 4, tail]];
    const turned = (p: Point[]) => (s > 0 ? p : [...p].reverse());
    m.solid(plan, DEEP, top, blue, roofing);
    wall(
      m,
      turned([
        [s * 5, head + 0.08],
        [s * 10.5, head + 0.08],
      ]),
      low,
      top - 9,
      dark,
    );
    // Rounded balconies on the corner towards the lake.
    const lip: Point[] = [
      [s * 5.8, head],
      [s * 6, head + 1.9],
      [s * 8.4, head + 2.9],
      [s * 11.2, head + 2.9],
      [s * 13.6, head + 1.9],
      [s * 14.9, head - 0.2],
      [s * 15.2, head - 3.2],
      [s * 13.2, head - 5.4],
    ];
    const rear: Point[] = [
      ...flank(0.76, 0.98, 1.7, 3),
      [s * (out(tail) + 0.8), tail - 0.6],
      [s * (out(tail) - 3), tail - 1],
    ];
    const heel: Point[] = [[s * (out(tail + 9) - 0.2), tail + 9.4], ...rear];
    const tall = Math.floor((top - 11 - low) / storey);
    for (let k = 0; k <= tall; k++) {
      const y = low + k * storey;
      slabs.slab(turned(lip), y - 0.35, y + 0.55, true, y + 0.1);
      slabs.slab(turned(heel), y - 0.35, y + 0.55, true, y + 0.1);
      rails.rails(turned(lip), [y + 0.75, y + 0.95, y + 1.15], 0.06);
      rails.rails(turned(heel), [y + 0.75, y + 0.95, y + 1.15], 0.06);
      // Sunshades between the balconies.
      const fin = flank(0.2, 0.74, 0.7, 6);
      slabs.slab(
        turned([
          [fin[0][0] - s * 0.9, fin[0][1]],
          ...fin,
          [fin[6][0] - s * 0.9, fin[6][1]],
        ]),
        y - 0.15,
        y + 0.12,
        true,
      );
    }
    slabs.into(m, white, under);
    m.fine = true;
    rails.into(m, metal("#aeb6ba"));
    m.fine = false;
    // Overhanging visor with a glass parapet above it.
    const brim = grow(plan, 1.9).map(
      ([x, z]): Point => [s * Math.max(s * x, 4), z],
    );
    m.solid(brim, top, top + 1, white, white);
    m.plate({ y: top - 0.02, p: brim }, under);
    m.solid(grow(plan, 0.7), top + 1, top + 4, blue, roofing);
  }
  side(m, Math.PI, -back, () => entrance(m, 9.4, 6.2, white));
  return finish(
    m,
    turn,
    name("CONCORDE TOWER", 8.6, "#4b5a64", [[[0, 7, back - 0.68], Math.PI]], {
      reach: 400,
    }),
  );
}
