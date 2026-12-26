// Towers on the east shore of the northern lake of Jumeirah Lakes Towers.
// Heights and bays are estimated by eye from the far side of the water.
import {
  every,
  facade,
  ledges,
  Model,
  metal,
  oval,
  paint,
  rect,
  turned,
  type Vec,
} from "./coat";
import {
  bow,
  boxy,
  DEEP,
  entrance,
  Faces,
  facing,
  finish,
  knots,
  name,
  panel,
  plank,
  side,
} from "./jlt-kit";
import type { Point } from "./kit";

/** The side of these towers that looks over the water. */
const LAKE = 220;

/** Half the width of the white A in front of Indigo Icon, by height. */
const LEGS: Point[] = [
  [0, 14.6],
  [24, 13.6],
  [41, 12.6],
  [58, 11.3],
  [71.4, 9.9],
  [85, 7.9],
  [98.6, 5.8],
  [112, 4.1],
  [118, 3.3],
  [129, 1.1],
  [134.5, 0],
];

/** Indigo Icon: a white braced A before dark glass, mirrors on both sides. */
export function indigoIcon(ring: Point[]) {
  const { turn, w, d } = facing(ring, LAKE);
  const m = new Model(450);
  const white = paint("#e9e8e3", 0.22);
  const grey = paint("#c6cbcd", 0.1);
  const roofing = paint("#a9aaa6");
  const storey = 3.4;
  const roof = 116;
  const front = d / 2;
  const back = front - 2.6;
  const half = w / 2 - 1.3;
  const mirrored = facade("#b7c6cc", "#c3dbe2", {
    pane: 1.7,
    storey,
    band: 0.03,
    pier: 0.03,
    depth: 0.03,
  });
  const blue = facade("#5a7482", "#2f6c90", {
    pane: 1.5,
    storey,
    band: 0.05,
    pier: 0.04,
    depth: 0.05,
  });
  const deep = facade("#16303f", "#1c4a68", {
    pane: 2.2,
    storey,
    band: 0.05,
    pier: 0.04,
    depth: 0.05,
  });
  // The sides swell a little between the straight front and back.
  const right = bow(-back, front, 1.2, 8, half);
  const plan: Point[] = [
    ...right.map(([x, z]): Point => [z, -x]),
    ...right.map(([x, z]): Point => [-z, x - (front - back)]),
  ];
  m.solid(plan, DEEP, roof, blue, roofing);
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, half, () => {
      const ends = s > 0 ? [-back, front] : [-front, back];
      const path = bow(ends[0], ends[1], 1.25, 8, 0.05).map(
        ([x, z]): Point => [x, z],
      );
      const lines = new Faces();
      for (const y of every(storey * 2, roof - 2, storey * 2))
        lines.slab(
          path.map(([x, z]): Point => [x, z + 0.25]),
          y,
          y + 0.3,
        );
      lines.into(m, metal("#2b3a44"));
      // A pale strip closes the corner next to the lake front.
      const at = s > 0 ? -back : back - 3.2;
      panel(m, at, at + 3.2, 0, roof, 0.62, mirrored);
      panel(m, at, at + 3.2, roof - 1, roof, 0.7, white);
    });
  for (const s of [1, -1])
    panel(
      m,
      s > 0 ? 0 : -half,
      s > 0 ? half : 0,
      0,
      roof,
      back + 0.06,
      mirrored,
    );
  panel(m, -half, half, 0, 6.4, back + 0.12, deep);
  panel(m, -half, half, roof - 0.8, roof, back + 0.12, white);
  m.at(0, 0, -front, Math.PI, () =>
    panel(m, -half, half, 0, roof, 0.05, mirrored),
  );

  // Dark glazed bay behind the A, with a small balcony at each end of a floor.
  const wing = (y: number) =>
    knots(LEGS, y) + 2.7 * Math.min((132 - y) / 60, 1);
  const face = front - 1;
  m.sheet(
    1,
    18,
    (u, v): Vec => {
      const y = v * 119;
      return [(u * 2 - 1) * (wing(y) - 1), y, face];
    },
    deep,
  );
  const cheeks = new Faces();
  for (const y of every(0, 112, 7))
    for (const s of [1, -1]) {
      const [a, b] = [s * (wing(y) - 1), s * (wing(y + 7) - 1)];
      cheeks.quad(
        [a, y, s > 0 ? face : back],
        [a, y, s > 0 ? back : face],
        [b, y + 7, s > 0 ? back : face],
        [b, y + 7, s > 0 ? face : back],
      );
    }
  cheeks.into(m, paint("#1c2c36"));
  const shelves = new Faces();
  for (const y of every(storey * 2, roof - 1, storey))
    for (const s of [1, -1]) {
      const [a, b] = [knots(LEGS, y) - 1, wing(y)];
      shelves.slab(
        s > 0
          ? boxy(a, b, front - back - 0.3, back)
          : boxy(-b, -a, front - back - 0.3, back),
        y - 0.3,
        y + 0.12,
        true,
      );
    }
  shelves.into(m, grey, paint("#7d868b"));

  // The A itself: two bent legs, cross beams and braces with a ring in between.
  const [z0, z1] = [front - 0.9, front + 0.45];
  const thick = (y: number) => 2.2 - (y / 134.5) * 0.9;
  const inner = (y: number) => knots(LEGS, y) - thick(y);
  const frame = new Faces();
  const stops = [DEEP, ...LEGS.map(([y]) => y).filter((y) => y < 129)];
  stops.push(124.5);
  stops.sort((a, b) => a - b);
  for (let i = 0; i + 1 < stops.length; i++) {
    const [a, b] = [stops[i], stops[i + 1]];
    const [oa, ob] = [knots(LEGS, a), knots(LEGS, b)];
    for (const s of [1, -1]) {
      const bar: Point[] = [
        [s * inner(a), a],
        [s * oa, a],
        [s * ob, b],
        [s * inner(b), b],
      ];
      plank(frame, s > 0 ? bar : bar.reverse(), z0, z1);
    }
  }
  const tip = knots(LEGS, 124.5);
  plank(
    frame,
    [
      [-tip, 124.5],
      [tip, 124.5],
      [1.1, 129],
      [-1.1, 129],
    ],
    z0,
    z1,
  );
  const nodes = [6.8, 23.8, 40.8, 57.8, 71.4, 85, 98.6, 112.2];
  for (const y of [...nodes, 118]) {
    const i = inner(y) + 0.2;
    plank(
      frame,
      [
        [-i, y - 0.7],
        [i, y - 0.7],
        [i, y + 0.7],
        [-i, y + 0.7],
      ],
      z0 + 0.1,
      z1 - 0.1,
    );
    // Splayed corners where a beam meets the legs.
    for (const s of [1, -1])
      for (const up of [1, -1]) {
        const e = inner(y + up * 0.7);
        const gusset: Point[] = [
          [s * (e + 0.1), y + up * 0.7],
          [s * (inner(y + up * 2.1) + 0.1), y + up * 2.1],
          [s * (e - 1.2), y + up * 0.7],
          [s * (e - 1.2), y + up * 0.7],
        ];
        plank(
          frame,
          s * up > 0 ? gusset : gusset.reverse(),
          z0 + 0.1,
          z1 - 0.1,
        );
      }
  }
  frame.into(m, white, white);
  for (let i = 0; i + 1 < nodes.length; i++) {
    const [a, b] = [nodes[i] + 0.7, nodes[i + 1] - 0.7];
    const [p, q] = [inner(a) + 0.1, inner(b) + 0.1];
    for (const s of [1, -1])
      m.bar(
        [
          [-s * p, a, front - 0.2],
          [s * q, b, front - 0.2],
        ],
        0.24,
        white,
        6,
      );
    const y = a + ((b - a) * p) / (p + q);
    m.at(0, y, front - 0.2, 0, () =>
      turned(
        m,
        [0, 0, 0],
        [
          [0.35, -0.3],
          [0.85, -0.3],
          [0.85, 0.3],
          [0.35, 0.3],
        ].map(([r, h]): Point => [r, h]),
        white,
        10,
      ),
    );
  }

  // Glass ridge that runs from the tip back over the roof.
  const [f, r] = [front - 0.3, -front + 5];
  const ridge = facade("#456b7e", "#2f6480", {
    pane: 2,
    storey: 2.4,
    band: 0.04,
    pier: 0.04,
    depth: 0.03,
  });
  for (const s of [1, -1])
    m.sheet(
      1,
      1,
      (u, v): Vec => {
        const z = (s > 0 ? 1 - u : u) * (f - r) + r;
        const top = 124 + ((z - r) / (f - r)) * 10.5;
        return [s * 3.4 * (1 - v), 117 + (top - 117) * v, z];
      },
      ridge,
    );
  new Faces()
    .quad([-3.4, 117, f], [3.4, 117, f], [0, 134.5, f], [0, 134.5, f])
    .quad([3.4, 117, r], [-3.4, 117, r], [0, 124, r], [0, 124, r])
    .into(m, ridge);

  // Recessed top storey under an open ring of white ribs.
  m.solid(
    rect(w - 8, d - 9).map(([x, z]): Point => [x, z - 0.5]),
    roof,
    120.8,
    deep,
    roofing,
  );
  const outer = oval(w / 2 + 1.4, d / 2 - 0.2, 40, 0, 5).map(
    ([x, z]): Point => [x, z - 1.2],
  );
  const hole = oval(w / 2 - 2.6, d / 2 - 4, 40, 0, 5).map(
    ([x, z]): Point => [x, z - 1.2],
  );
  ledges(m, () => outer, [120.4], 0.5, 0.9, white);
  ledges(m, () => hole, [120.5], 0.4, 0.6, white);
  outer.forEach(([x, z], i) => {
    const [u, v] = hole[i];
    m.bar(
      [
        [x, 120.8, z],
        [u, 120.8, v],
      ],
      0.16,
      grey,
      4,
    );
  });
  m.box([0, 120.4, back + 0.6], [w - 1, 1, 0.9], white);
  for (const s of [1, -1])
    turned(
      m,
      [s * (half - 1.3), roof - 0.4, back - 1.5],
      [
        [1.4, 0],
        [1.4, 5],
        [0, 5],
      ],
      metal("#dfe3e4", 0.1),
      12,
    );
  const door = half + 1.15;
  side(m, -Math.PI / 2, door, () => entrance(m, 11, 6.4, white));
  m.box([0, roof, -6], [12, 6, 8], grey);
  return finish(
    m,
    turn,
    name(
      "INDIGO ICON",
      9,
      "#4d565b",
      [
        [[0, 23.8, front + 0.42], 0],
        [[-door - 0.68, 7.2, 0], -Math.PI / 2],
      ],
      { reach: 400 },
    ),
  );
}

/** Dubai Arch Tower: cream floors crossed by one arc, a horn on the corner. */
export function dubaiArch(ring: Point[]) {
  const { turn, w, d } = facing(ring, LAKE);
  const m = new Model(450);
  const cream = paint("#ece4d3", 0.2);
  const shade = paint("#8d877b", 0.05);
  const roofing = paint("#b5afa3");
  const storey = 3.45;
  const low = 12.4;
  const floors = 35;
  const eaves = low + storey * floors;
  const top = 138.4;
  const front = d / 2;
  const half = w / 2;
  const deck = 2.3;
  /** The front volume is this deep; behind it stands a lower one. */
  const deep = 12;
  const dark = facade("#38352f", "#1d262b", {
    pane: 2.7,
    storey,
    band: 0.02,
    pier: 0.07,
    depth: 0.1,
  });
  const blue = facade("#53626d", "#234764", {
    pane: 1.6,
    storey,
    band: 0.06,
    pier: 0.05,
    depth: 0.05,
  });
  const share = (y: number) => Math.min(Math.max(y / 142, 0), 1.08);
  /** Right edge of the front, bending in towards the top. */
  const edge = (y: number) => half - 10.5 * share(y) ** 2.5;
  const inside = (y: number) => edge(y) - 3.4 + 1.9 * share(y);
  /** Middle of the arc: steep at the foot, leaning over at the top. */
  const arc = (y: number) => {
    const t = share(y);
    const a = -half + 1.3;
    return a + (inside(y) - a) * Math.min(0.42 * t + 0.58 * t ** 4.5, 1);
  };
  m.sheet(
    1,
    20,
    (u, v): Vec => {
      const y = DEEP + (eaves + 1 - DEEP) * v;
      const a = -half + deck;
      return [a + (inside(y) - a) * u, y, front - deck];
    },
    dark,
  );
  side(m, -Math.PI / 2, half - deck, () =>
    panel(m, front - deep, front - deck, DEEP, eaves + 1, 0, dark),
  );
  const slabs = new Faces();
  const rails = new Faces();
  for (let k = 0; k <= floors; k++) {
    const y = low + k * storey;
    const e = inside(y) + 0.2;
    slabs.slab(
      [
        [-half, front - deck],
        [-half, front - 0.9],
        [-half + 0.9, front],
        [e, front],
        [e, front - deck],
      ],
      y - 0.45,
      y + 0.85,
      true,
      y,
    );
    slabs.slab(
      [
        [-half + deck, front - 8.6],
        [-half, front - 8.6],
        [-half, front - deck],
        [-half + deck, front - deck],
      ],
      y - 0.45,
      y + 0.85,
      true,
      y,
    );
    rails.rails(
      [
        [-half + 0.1, front - 8.6],
        [-half + 0.1, front - 0.95],
        [-half + 0.95, front - 0.1],
        [e, front - 0.1],
      ],
      [y + 1.05, y + 1.2],
      0.05,
    );
  }
  slabs.into(m, cream, shade);
  m.fine = true;
  rails.into(m, metal("#7d7a72"));
  m.fine = false;
  // Curved pier on the right and the arc that leans into its top.
  const bones = new Faces();
  const steps = [DEEP, 0, ...every(6, top, 6), top];
  for (let i = 0; i + 1 < steps.length; i++) {
    const [a, b] = [steps[i], steps[i + 1]];
    if (b - a < 0.1) continue;
    plank(
      bones,
      [
        [inside(a), a],
        [edge(a), a],
        [edge(b), b],
        [inside(b), b],
      ],
      front - deep,
      front + 0.3,
    );
    plank(
      bones,
      [
        [arc(a) - 1.2, a],
        [arc(a) + 1.2, a],
        [arc(b) + 1.2, b],
        [arc(b) - 1.2, b],
      ],
      front - 0.4,
      front + 0.55,
    );
  }
  // Closed band over the last floor, on three sides.
  const e = inside(top) + 0.1;
  plank(
    bones,
    [
      [-half + 0.5, eaves + 0.8],
      [inside(eaves + 0.8) + 0.1, eaves + 0.8],
      [e, top],
      [-half + 0.5, top],
    ],
    front - deep,
    front - 0.2,
  );
  // Tall loggia on slim columns between the podium and the first floor.
  plank(
    bones,
    [
      [-half, DEEP],
      [inside(0) + 0.1, DEEP],
      [inside(4) + 0.1, 4],
      [-half, 4],
    ],
    front - deck,
    front - 0.1,
  );
  for (let i = 1; i <= 4; i++) {
    const x = -half + 2.4 + ((w - 6.4) * i) / 5;
    for (const s of [-0.35, 0.35])
      plank(
        bones,
        [
          [x + s - 0.2, 4],
          [x + s + 0.2, 4],
          [x + s + 0.2, low - 0.4],
          [x + s - 0.2, low - 0.4],
        ],
        front - 1,
        front - 0.4,
      );
  }
  bones.into(m, cream, shade);
  // Plain back of the front volume where it rises over the lower one.
  m.at(0, 0, front - deep, Math.PI, () =>
    panel(m, -inside(top), half - deck, 118, top - 0.2, -0.06, cream),
  );

  // Lower volume behind: blue glass between fins, an open frame on top.
  const wide = w - 2;
  const long = d - deep;
  const mid = front - deep - long / 2;
  const plot = rect(wide, long).map(([x, z]): Point => [x, z + mid]);
  const stop = 120;
  m.solid(plot, DEEP, stop, blue, roofing);
  const fins = new Faces();
  const decks = new Faces();
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, wide / 2, () => {
      const at = (z: number) => -s * z;
      for (const z of every(-front + 6.5, front - deep - 1.5, 1.75)) {
        const x = at(z);
        plank(
          fins,
          [
            [x - 0.18, 6],
            [x + 0.18, 6],
            [x + 0.18, stop],
            [x - 0.18, stop],
          ],
          0,
          0.55,
        );
      }
      const [a, b] = [at(-front), at(-front + 5.2)];
      for (const y of every(low, stop - 2, storey))
        decks.slab(
          boxy(Math.min(a, b), Math.max(a, b), 1.5),
          y - 0.35,
          y + 0.75,
          true,
          y,
        );
      fins.into(m, paint("#c9c6bd", 0.1));
      decks.into(m, cream, shade);
    });
  side(m, Math.PI, front, () => {
    for (const y of every(low, stop - 2, storey))
      decks.slab(boxy(-wide / 2, wide / 2, 1.2), y - 0.35, y + 0.75, true, y);
    decks.into(m, cream, shade);
  });
  for (const y of [stop + 2.9, stop + 6.3])
    m.solid(plot, y, y + 0.7, cream, roofing);
  for (const x of every(-wide / 2 + 0.5, wide / 2, (wide - 1) / 5))
    for (const z of [front - deep - 1, mid, -front + 0.5])
      m.box([x, stop, z], [0.9, 6.4, 0.9], cream);

  // Vaulted open screen on the roof.
  const [a, b] = [-half + 1.6, inside(top) - 1.4];
  const vault = (u: number, v: number): Vec => [
    a + (b - a) * u,
    top + Math.sin(v * Math.PI) * 6.6,
    front - 6 + Math.cos(v * Math.PI) * 4.9,
  ];
  m.sheet(
    8,
    8,
    vault,
    facade("#e6dfd0", "#a9b3b5", {
      pane: 1.8,
      storey: 2.4,
      band: 0.1,
      pier: 0.12,
      depth: 0.05,
    }),
    [b - a, 15],
  );
  for (let i = 0; i <= 8; i++)
    m.bar(
      Array.from({ length: 9 }, (_, k): Vec => vault(i / 8, k / 8)),
      0.28,
      cream,
      5,
    );
  for (const x of [a + 0.1, b - 0.1])
    m.sheet(
      8,
      1,
      (u, v): Vec => [
        x,
        top + Math.sin(u * Math.PI) * 6.5 * v,
        front - 6 + Math.cos(u * Math.PI) * 4.8,
      ],
      dark,
    );
  // The horn: a blade that grows out of the pier and curls back in.
  const horn = new Faces();
  const curl = (t: number, out: number): Point => [
    edge(top - 1) -
      7.2 * (1 - Math.sqrt(1 - (t * 0.985) ** 2)) -
      (out ? 0 : 3.2 * (1 - t) ** 0.75),
    top - 1 + 15.2 * t,
  ];
  for (let i = 0; i < 9; i++)
    plank(
      horn,
      [
        curl(i / 9, 0),
        curl(i / 9, 1),
        curl((i + 1) / 9, 1),
        curl((i + 1) / 9, 0),
      ],
      front - 1.6,
      front + 0.2,
    );
  horn.into(m, cream, cream);
  const [px, py] = curl(1, 1);
  m.bar(
    [
      [px, py, front - 0.7],
      [px - 1.6, top + 1, front - 0.7],
    ],
    0.16,
    cream,
    5,
  );
  const door: [Vec, number] = [[wide / 2 + 0.68, 7.05, mid], Math.PI / 2];
  side(m, Math.PI / 2, wide / 2, () => entrance(m, 10, 6.2, cream), -mid);
  return finish(
    m,
    turn,
    name("DUBAI ARCH TOWER", 9.4, "#6b6252", [door], { reach: 400 }),
  );
}
