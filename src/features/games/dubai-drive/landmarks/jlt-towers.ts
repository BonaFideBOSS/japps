// The towers of Cluster M in Jumeirah Lakes Towers. Plans follow the mapped
// outlines; the bays, balconies and crowns are modelled by hand.
import {
  every,
  type Finish,
  fabric,
  facade,
  grow,
  lamp,
  leaf,
  Model,
  metal,
  paint,
  rect,
  tile,
  turned,
  type Vec,
} from "./coat";
import {
  around,
  bow,
  boxy,
  DEEP,
  Faces,
  facing,
  finish,
  name,
  panel,
  side,
  wall,
} from "./jlt-kit";
import type { Point } from "./kit";

/** Height of the deck's paving over the street the towers stand on. */
const FLOOR = 4.62;
const SOUTH_WEST = 225;
const NORTH_EAST = 45;

/** Red pillar hydrant with two capped outlets. */
function hydrant(m: Model, x: number, z: number) {
  const red = paint("#b3222a");
  m.bar(
    [
      [x, -0.1, z],
      [x, 0.8, z],
    ],
    0.12,
    red,
    10,
  );
  turned(
    m,
    [x, 0.8, z],
    [
      [0.17, 0],
      [0.17, 0.06],
      [0.1, 0.2],
      [0.02, 0.25],
    ],
    red,
    10,
  );
  m.bar(
    [
      [x - 0.26, 0.55, z],
      [x + 0.26, 0.55, z],
    ],
    0.075,
    red,
    8,
  );
}

/** HDS Business Centre, 160 m: bowed ribbon-glass sides and flat ends. */
export function hdsCentre(ring: Point[]) {
  const { turn, w, d } = facing(ring, NORTH_EAST);
  const m = new Model(900);
  const silver = paint("#b4b9bf", 0.08);
  const pale = paint("#e3e5e4", 0.12);
  const dark = paint("#17191c");
  const ribbon = facade("#b4b9bf", "#2f5870", {
    pane: 2.5,
    storey: 4,
    band: 0.5,
    pier: 0.014,
    depth: 0.12,
  });
  const lobby = facade("#23282b", "#33414a", {
    pane: 1.5,
    storey: 4,
    band: 0.02,
    pier: 0.04,
    depth: 0.1,
  });
  const screen = facade("#dfe2e2", "#6f97b8", {
    pane: 2.77,
    storey: 4,
    band: 0.08,
    pier: 0.1,
    depth: 0.3,
  });
  const top = 160;
  const roof = 147;
  const flat = w * 0.36;
  const swell = w / 2 - flat;
  const half = d / 2;
  /** Depth of the bowed side at x metres from its middle. */
  const curve = (x: number) => swell * (1 - (x / half) ** 2);
  const arc = (x0: number, x1: number, n: number, out = 0): Point[] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const x = x0 + ((x1 - x0) * i) / n;
      return [x, curve(x) + out];
    });
  const plan: Point[] = [
    ...arc(-half, half, 14).map(([x, z]): Point => [-flat - z, x]),
    ...arc(-half, half, 14).map(([x, z]): Point => [flat + z, -x]),
  ];
  m.solid(plan, DEEP, 8, silver, silver);
  m.plate({ y: roof, p: plan }, paint("#a9a9a4"));
  const trim = new Faces();
  const joint = new Faces();
  for (const s of [1, -1]) {
    // The end towards the roundabout lies at s * x > 0.
    side(m, (-s * Math.PI) / 2, flat, () => {
      const span = (a: number, b: number, n: number, out = 0) =>
        s > 0 ? arc(a, b, n, out) : arc(-b, -a, n, out);
      const step = half * 0.45;
      wall(m, span(step, half, 5), 8, top, ribbon);
      const bays = 5;
      const wide = (step + half) / bays;
      for (let i = 0; i < bays; i++) {
        const [a, b] = [step - wide * (i + 1), step - wide * i];
        const low = 148 - i * 4;
        const high = [156, 155, 154, 152, 149][i];
        wall(m, span(a, b, 3), 8, low, ribbon);
        wall(m, span(a, b, 3, -0.4), low, i ? high : roof, screen);
        const frame = new Faces();
        for (const x of [a + 0.35, (a + b) / 2, b - 0.35])
          frame.band(span(x - 0.35, x + 0.35, 1, 0.1), low, high);
        for (const y of [low, (low + high) / 2, high - 0.9])
          frame.slab(span(a, b, 3, 0.15), y, y + 0.9, true);
        frame.into(m, pale);
      }
      new Faces().band(span(-half, half, 14, 0.12), 100.2, 103.8).into(m, dark);
      // Louvred plant doors along the foot.
      const doors = new Faces();
      for (const x of [0.5, 0.67, 0.84])
        doors.band(span(half * x - 2.4, half * x + 2.4, 2, 0.1), 0.9, 5.4);
      doors.into(m, paint("#d6d4c8"));
      m.fine = true;
      for (const y of every(8, top - 4, 4)) {
        const a = y >= 132 ? step - ((148 - y) / 4) * wide : -half;
        if (y >= 148) trim.band(span(step, half, 5, 0.1), y + 2.04, y + 2.14);
        else
          trim.band(
            span(Math.max(a, -half), half, 12, 0.1),
            y + 2.04,
            y + 2.14,
          );
        if (y < 148)
          trim.band(
            span(Math.max(a, -half), half, 12, 0.1),
            y - 0.05,
            y + 0.05,
          );
      }
      for (const x of every(-half + 1.25, half - 1, 2.5))
        joint.band(
          span(x - 0.03, x + 0.03, 1, 0.07),
          0.9,
          x > step ? top : 131,
        );
      const slats = new Faces();
      for (const x of [0.5, 0.67, 0.84])
        for (const y of every(1.2, 5.2, 0.35))
          slats.band(span(half * x - 2.3, half * x + 2.3, 1, 0.24), y, y + 0.1);
      slats.into(m, paint("#a9a89e"));
      trim.into(m, pale);
      joint.into(m, metal("#8f959a"));
      m.fine = false;
    });
  }
  // Flat ends: ribbons on both sides of a panelled strip with dark fins.
  for (const front of [true, false]) {
    side(m, front ? 0 : Math.PI, half, () => {
      const high = front ? top : 149;
      const c = 4.6;
      for (const [a, b] of [
        [-flat, -c],
        [c, flat],
      ]) {
        panel(m, a, b, 8, high, 0, ribbon);
        panel(m, a, b, 100.2, 103.8, 0.12, dark);
      }
      m.box([0, 13, -1], [c * 2, high - 12.6, 2.5], silver);
      for (const x of [-1.35, -0.45, 0.45, 1.35])
        m.box([x, 14, 0.35], [0.32, high - 14, 0.5], metal("#4b4f52"));
      m.fine = true;
      for (const x of [-3.7, -2.8, 2.8, 3.7])
        joint.posts([x], 13, high, 0.35, 0.05);
      for (const y of every(16, high - 1, 2))
        joint.quad(
          [-c, y, 0.35],
          [c, y, 0.35],
          [c, y + 0.05, 0.35],
          [-c, y + 0.05, 0.35],
        );
      for (const y of every(8, high - 4, 4))
        for (const [a, b] of [
          [-flat, -c],
          [c, flat],
        ])
          for (const h of [y - 0.05, y + 2.04])
            trim.band(
              [
                [a, 0.1],
                [b, 0.1],
              ],
              h,
              h + 0.1,
            );
      joint.into(m, metal("#8f959a"));
      trim.into(m, pale);
      m.fine = false;
      if (!front) return;
      // Glass lobby three floors high under a small bowed canopy.
      panel(m, -c, c, 0, 13, 0.12, lobby);
      for (const x of [-1, 1])
        m.box([x * (c + 0.3), DEEP, 0.4], [1.1, 19, 1.8], silver);
      new Faces()
        .slab(bow(-5.6, 5.6, 2, 8, 1.2), 12.5, 13.1, true)
        .into(m, pale);
      new Faces()
        .band(boxy(-2.9, 2.9, 0.5, 0.15), 3.3, 3.7)
        .posts([-2.75, 2.75], 0, 3.4, 0.62, 0.35)
        .into(m, metal("#dcd7cf"));
      panel(m, -2.5, 2.5, 0, 3.3, 0.35, lamp("#d9c7a4", 0.35));
      panel(m, -11.6, -6, 0.9, 5.4, 0.12, paint("#d6d4c8"));
      // Plain cladding over the deck, and right of the lobby a shop with a cream
      // board.
      for (const [x0, x1] of [
        [-flat, -c - 0.9],
        [c + 0.9, flat],
      ])
        panel(m, x0, x1, FLOOR, 11.7, 0.13, silver);
      panel(m, 6, 13.1, FLOOR, FLOOR + 3.1, 0.15, lamp("#cdbfa8", 0.3));
      for (const x of [6, 7.75, 9.5, 11.3, 13.1])
        m.box([x, FLOOR, 0.17], [0.09, 3.1, 0.08], paint("#2b2c2d"));
      m.box(
        [9.5, FLOOR + 3.15, 0.16],
        [6.6, 1.45, 0.14],
        paint("#ded3c3", 0.3),
      );
      m.fine = true;
      const slats = new Faces();
      for (const y of every(1.2, 5.2, 0.35))
        slats.quad(
          [-11.5, y, 0.24],
          [-6.1, y, 0.24],
          [-6.1, y + 0.1, 0.24],
          [-11.5, y + 0.1, 0.24],
        );
      slats.into(m, paint("#a9a89e"));
      for (const x of [14.2, 15.1]) hydrant(m, x, 2.6);
      m.fine = false;
    });
  }
  m.solid(
    rect(flat * 2, 0.5).map(([x, z]): Point => [x, z + half * 0.45]),
    roof,
    top,
    silver,
    silver,
  );
  m.solid(
    [
      [-flat - curve(half * 0.45), half * 0.45],
      [flat + curve(half * 0.45), half * 0.45],
      [flat, half],
      [-flat, half],
    ],
    top - 1.3,
    top - 1.2,
    pale,
    paint("#a9a9a4"),
  );
  m.box([0, roof, -4], [12, 5, 9], silver);
  // Low wings fill the corners of the plot behind the bowed sides.
  m.solid(
    rect(w, half * 0.72).map(([x, z]): Point => [x, z - half * 0.64]),
    DEEP,
    5,
    silver,
    paint("#b9b9b2"),
  );
  m.solid(grow(plan, 0.7), DEEP, 0.7, paint("#3b4145"), paint("#3b4145"));
  // Shops round the corner, on the bowed side that looks to the lake.
  const lean = (z: number) =>
    Math.PI / 2 - Math.atan((2 * swell * z) / (half * half));
  const at = (z: number, y: number, out: number): Vec => [
    flat + curve(z) + Math.sin(lean(z)) * out,
    y,
    z + Math.cos(lean(z)) * out,
  ];
  for (const [z, w, y, h, finish] of [
    [14.6, 7, FLOOR, 3.6, paint("#e6e5e0", 0.15)],
    [7.4, 5.2, FLOOR + 4.1, 1.4, paint("#eef0f1", 0.4)],
    [
      7.4,
      5.2,
      FLOOR,
      3.9,
      facade("#23282b", "#2f3c45", { pane: 1.3, storey: 4 }),
    ],
    [
      1.4,
      5.6,
      FLOOR,
      4.2,
      facade("#23282b", "#2f3c45", { pane: 1.4, storey: 4.2 }),
    ],
  ] as [number, number, number, number, Finish][])
    m.at(...at(z, 0, 0.1), lean(z), () =>
      m.box([0, y, 0], [w, h, 0.24], finish),
    );
  const sides = [1, -1].map((s): [Vec, number] => [
    [-s * flat, 102, 0],
    (-s * Math.PI) / 2,
  ]);
  return finish(
    m,
    turn,
    name("HDS BUSINESS CENTRE", 29, "#f4f5f3", sides, {
      bend: (x) => curve(x) + 0.25,
    }),
    name("LISH", 2.1, "#3a2b22", [[[9.5, FLOOR + 3.88, half + 0.24], 0]]),
    name("LISH", 3.2, "#c5bdb0", [[at(14.6, FLOOR + 1.9, 0.3), lean(14.6)]]),
    name("Office Zone", 3.6, "#1f2a56", [
      [at(7.4, FLOOR + 4.8, 0.4), lean(7.4)],
    ]),
  );
}

/** Storeys at which the parts of the Icon towers start and stop. */
const ICON = {
  ribbon: [
    [0, 5],
    [10, 23],
    [28, 37],
  ],
  ledge: [
    [5, 10],
    [23, 28],
  ],
  glass: [
    [0, 5],
    [11, 22],
    [28, 33],
  ],
  small: [
    [5, 11],
    [22, 28],
    [33, 37],
  ],
  wide: [
    [0, 4],
    [11, 21],
    [27, 33],
  ],
  split: [
    [4, 11],
    [21, 27],
    [33, 36],
  ],
};

/** Icon Towers 1 and 2, 151 m: terracotta with green ribbon windows. */
export function iconTower(ring: Point[], word: string) {
  const { turn, w, d } = facing(ring, SOUTH_WEST);
  const m = new Model(900);
  const clay = "#a58d74";
  const beige = paint(clay, 0.12);
  const light = paint("#ab947c", 0.12);
  const deep = paint("#8a745f", 0.1);
  const slabby = paint("#99816b", 0.12);
  const shade = paint("#5d483b", 0.05);
  const rail = metal("#b99b84");
  const glass = "#96ddd0";
  const bands = facade(clay, glass, {
    pane: 1.4,
    storey: 3.55,
    band: 0.42,
    pier: 0.04,
    depth: 0.3,
  });
  const strip = facade("#a9b7ae", "#74c3c4", {
    pane: 1.15,
    storey: 1.775,
    band: 0.05,
    pier: 0.06,
    depth: 0.1,
  });
  const windows = facade(clay, glass, {
    pane: 2.45,
    storey: 3.55,
    band: 0.4,
    pier: 0.34,
    depth: 0.25,
  });
  const doors = facade("#8f6f5b", "#7cc4ba", {
    pane: 2.9,
    storey: 3.55,
    band: 0.12,
    pier: 0.24,
    depth: 0.5,
  });
  /** Dark panes that turn the corner beside the short balconies. */
  const corner = facade("#4a3c33", "#263f42", {
    pane: 1.15,
    storey: 1.775,
    band: 0.06,
    pier: 0.06,
    depth: 0.12,
  });
  const base = 6;
  const storey = 3.55;
  const roof = base + storey * 37;
  const crown = 149.6;
  const half = d / 2 - 1.2;
  const flat = w * 0.365;
  /** Bowed long side: x runs from the door side (0) to the far end. */
  const curve = (x: number) =>
    2.6 * Math.max(Math.sin((x / (half * 2)) * Math.PI), 0) ** 0.8;
  const plan: Point[] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * half * 2;
    plan.push([flat + curve(x), half - x]);
  }
  for (let i = steps; i >= 0; i--) {
    const x = (i / steps) * half * 2;
    plan.push([-flat - curve(x), half - x]);
  }
  // Notches for the hollow fins in the middle of both narrow sides.
  const notch = (z: number): Point[] =>
    [
      [-4.6, 0],
      [-3.4, 0.35],
      [-2.4, 1.1],
      [-1.6, 2.2],
      [-1.1, 3.4],
      [1.1, 3.4],
      [1.6, 2.2],
      [2.4, 1.1],
      [3.4, 0.35],
      [4.6, 0],
    ].map(([x, k]): Point => (z > 0 ? [x, z - k] : [-x, z + k]));
  const body = [
    ...plan.slice(0, steps + 1),
    ...notch(-half),
    ...plan.slice(steps + 1),
    ...notch(half),
  ];
  // The last corner of the plan turns into the front notch.
  m.solid(body, 4.5, crown, beige, paint("#a5927f"));
  const slabs = new Faces();
  const rails = new Faces();
  /** A balcony on every storey of the given ranges. */
  const stack = (ranges: number[][], path: Point[], tall = 0.78) => {
    for (const [a, b] of ranges)
      for (let k = a; k < b; k++) {
        const y = base + k * storey;
        slabs.slab(path, y - 0.32, y + tall - 0.32);
        rails.rails(
          path,
          [0.6, 0.78, 0.96, 1.14].map((h) => y + h),
        );
      }
  };
  const balconies = () => {
    slabs.into(m, slabby, shade);
    m.fine = true;
    rails.into(m, rail);
    m.fine = false;
  };
  const rows = (ranges: number[][], put: (y0: number, y1: number) => void) => {
    for (const [a, b] of ranges) put(base + a * storey, base + b * storey);
  };
  for (const s of [1, -1]) {
    // s = 1 is the side to the right of the door.
    side(m, (s * Math.PI) / 2, flat, () => {
      const along = (x: number) => (s > 0 ? x - half : half - x);
      const path = (a: number, b: number, n: number, out = 0): Point[] => {
        const list = Array.from({ length: n + 1 }, (_, i): Point => {
          const x = a + ((b - a) * i) / n;
          return [along(x), curve(x) + out];
        });
        return s > 0 ? list : list.reverse();
      };
      const shelf = (a: number, b: number, n: number, out: number): Point[] => {
        const p = path(a, b, n, out);
        return [[p[0][0], p[0][1] - out], ...p, [p[n][0], p[n][1] - out]];
      };
      rows(ICON.ribbon, (y0, y1) =>
        wall(m, path(1.6, 10.4, 5, 0.06), y0, y1, bands),
      );
      rows([[14, 15]], (y0, y1) =>
        wall(m, path(1.6, 10.4, 5, 0.16), y0 + 0.3, y1 - 0.2, deep),
      );
      rows(ICON.ledge, (y0, y1) => {
        const p = shelf(-0.2, 11.4, 5, 1.3);
        m.solid(p, y0, y1, beige, beige);
        wall(m, path(1, 10.3, 5, 1.36), y0, y1, windows);
        slabs.slab(shelf(-0.2, 11.4, 5, 1.45), y1, y1 + 0.5);
        for (const y of every(y0, y1 - 1, storey))
          slabs.band(path(-0.2, 11.4, 5, 1.45), y - 0.1, y + 0.25);
      });
      rows(ICON.glass, (y0, y1) =>
        wall(m, path(12.2, 15.8, 2, 0.35), y0, y1, strip),
      );
      rows(ICON.small, (y0, y1) =>
        wall(m, path(12.4, 15.6, 2, 0.06), y0, y1, doors),
      );
      stack(ICON.small, shelf(12, 16, 2, 1.7));
      rows([[0, 37]], (y0, y1) => {
        wall(m, path(16.1, 21, 2, 0.06), y0, y1, windows);
        wall(m, path(20.9, 34.5, 6, 0.06), y0, y1, doors);
        wall(m, path(34.6, half * 2 - 0.8, 3, 0.06), y0, y1, windows);
      });
      rows(ICON.split, (y0, y1) =>
        wall(m, path(34.7, 37, 1, 0.1), y0, y1, corner),
      );
      stack(ICON.wide, shelf(21.2, 34.8, 5, 2.1));
      stack(ICON.split, shelf(20.8, 27.4, 3, 2.1));
      stack(ICON.split, shelf(29.8, 34.8, 2, 1.7));
      stack([[1, 37]], shelf(35.6, half * 2 + 0.3, 2, 1), 0.5);
      balconies();
      // Curved glass gallery and louvres in the crown.
      wall(m, path(3.4, 9.4, 3, 0.2), roof + 4.4, roof + 8.2, deep);
      wall(m, path(9.4, 31.4, 8, 0.2), roof + 4.4, roof + 8.6, strip);
      for (const x of [33, 36.4])
        wall(m, path(x, x + 1.9, 1, 0.2), roof + 3.8, roof + 8.8, strip);
      slabs.slab(
        shelf(-0.3, half * 2, 12, 0.5),
        crown - 0.8,
        crown + 0.2,
        true,
      );
      // Thin ledges run round the windows at the far end.
      for (const y of every(base + storey, roof, storey))
        slabs.band(path(34.9, half * 2, 3, 0.35), y - 0.14, y + 0.16);
      slabs.into(m, light);
      m.fine = true;
      // Dividing walls between the balconies and thin joints in the render.
      const walls = new Faces();
      for (const [a, b] of ICON.wide)
        for (const p of [path(25.6, 25.8, 1, 1.5), path(30.1, 30.3, 1, 1.5)])
          walls.slab(
            [[p[0][0], p[0][1] - 1.5], ...p, [p[1][0], p[1][1] - 1.5]],
            base + a * storey,
            base + b * storey - 0.3,
          );
      walls.into(m, beige);
      const joints = new Faces();
      for (const y of every(base, roof, storey))
        joints.band(path(0, 1.5, 1, 0.06), y, y + 0.05);
      joints.into(m, deep);
      m.fine = false;
    });
  }
  // Narrow sides: a window column on each side of the hollow fin.
  for (const back of [0, Math.PI])
    side(m, back, half, () => {
      for (const s of [-1, 1]) {
        const [a, b] = s < 0 ? [-8.4, -5.1] : [5.1, 8.4];
        panel(
          m,
          a,
          b,
          base,
          roof,
          0.06,
          facade(clay, glass, {
            pane: 3.3,
            storey,
            band: 0.4,
            pier: 0.16,
            depth: 0.25,
          }),
        );
        // Corner balconies appear beside the projecting storeys.
        const c = flat * s;
        const p: Point[] = [
          [c + s * 0.9, 0],
          [c + s * 0.9, 0.9],
          [c - s * 1.9, 1.7],
          [c - s * 1.9, 0],
        ];
        stack(ICON.ledge, s < 0 ? p : p.reverse(), 0.75);
      }
      balconies();
      panel(
        m,
        -1,
        1,
        base,
        roof + 3,
        -3.3,
        facade("#8b8468", "#221d14", {
          pane: 1,
          storey: 1.775,
          band: 0.05,
          pier: 0.08,
          depth: 0.1,
        }),
      );
      new Faces()
        .slab(
          boxy(-flat - 0.3, flat + 0.3, 0.5),
          crown - 0.8,
          crown + 0.2,
          true,
        )
        .into(m, light);
      m.box([0, roof + 1, -2.4], [6, 7, 4], beige);
      m.fine = true;
      const joints = new Faces();
      for (const y of every(base, crown, storey))
        for (const [a, b] of [
          [-flat, -5.1],
          [5.1, flat],
        ])
          joints.quad(
            [a, y, 0.13],
            [b, y, 0.13],
            [b, y + 0.05, 0.13],
            [a, y + 0.05, 0.13],
          );
      joints.into(m, deep);
      m.fine = false;
    });
  m.solid(rect(w * 0.42, d * 0.4), crown, 151, beige, paint("#a5927f"));
  iconPodium(m, w, d);
  return finish(
    m,
    turn,
    name(word, 5, "#5f5a53", [
      [[0, 5.35, d / 2 + 2.12], 0],
      [[w / 2 + 0.45, 4.95, d / 2 - 5], Math.PI / 2],
    ]),
  );
}

/** One storey with deep rectangular openings, a cornice and shade sails. */
function iconPodium(m: Model, w: number, d: number) {
  const beige = paint("#a58d74", 0.15);
  const light = paint("#c4a084", 0.2);
  const tiles = tile("#957160");
  const top = 6;
  m.solid(
    rect(w - 7, d - 7),
    DEEP,
    4.4,
    facade("#4d3d33", "#2d2b25", {
      pane: 3.1,
      storey: 4.4,
      band: 0.04,
      pier: 0.1,
      depth: 0.3,
    }),
    beige,
  );
  m.solid(rect(w, d), 3.9, top, beige, paint("#bda98d"));
  m.plate({ y: 3.88, p: rect(w - 0.1, d - 0.1) }, paint("#d8cbb6", 0.2));
  m.solid(
    grow(rect(w, d), 0.35),
    top - 0.15,
    top + 0.35,
    light,
    paint("#bda98d"),
  );
  m.solid(rect(w, d), DEEP, 0, beige, paint("#b99d7c"));
  for (const { turn, out, wide } of around(w, d))
    side(m, turn, out - 0.9, () => {
      const front = turn === 0;
      const end = wide / 2 - 0.9;
      const n = Math.round(wide / 7);
      const xs = front
        ? [-end, -6.6, -3.1, 3.1, 6.6, end]
        : Array.from({ length: n + 1 }, (_, i) => -end + (end * 2 * i) / n);
      for (const x of xs) {
        m.box([x, 0, 0], [1.8, 3.95, 1.8], beige);
        m.box([x, 0, 0], [1.92, 2.1, 1.92], tiles);
        m.fine = true;
        m.box([x, 2.6, 1], [0.18, 0.5, 0.18], lamp("#ffd9a0", 0.9));
        m.fine = false;
      }
      if (!front) return;
      // The box with the name over the door, and hedges beside it.
      m.box([0, 4.1, 1.4], [11, 2.5, 3], beige);
      m.box([0, 6.6, 1.4], [11.6, 0.45, 3.5], light);
      m.fine = true;
      for (const x of [-7.2, 7.2]) {
        m.box([x, 0, 1.4], [5, 0.9, 1.8], tile("#b0906e"));
        m.box([x, 0.9, 1.4], [4.7, 0.7, 1.5], leaf("#566b2e"));
        turned(
          m,
          [x, 1.4, 1.4],
          [
            [0.3, 0],
            [0.85, 0.5],
            [0.8, 1.1],
            [0, 1.6],
          ],
          leaf("#46592a"),
          12,
        );
      }
      m.fine = false;
    });
  // Canvas sails on posts around the terrace on the podium roof.
  const canvas = fabric("#d9b48c", 0.3);
  for (const s of [-1, 1])
    for (const z of [d / 2 - 5.5, d / 2 - 14, -d / 2 + 6]) {
      const x = s * (w / 2 - 1.8);
      m.sheet(
        3,
        3,
        (u, v): Vec => [
          x + (u - 0.5) * 3.4,
          8.9 -
            Math.sin(u * Math.PI) * 0.3 -
            Math.sin(v * Math.PI) * 0.5 -
            (u > 0.5 === s > 0 ? 0.3 : 0),
          z + (v - 0.5) * 8,
        ],
        canvas,
      );
      m.fine = true;
      for (const q of [-3.9, 3.9])
        m.bar(
          [
            [x + s * 1.6, top, z + q],
            [x + s * 1.6, 8.7, z + q],
          ],
          0.07,
          light,
          5,
        );
      m.fine = false;
    }
}
