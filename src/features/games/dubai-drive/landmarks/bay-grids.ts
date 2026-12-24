// Towers of Business Bay with grids, cubes and printed bases. Plans follow the
// mapped outlines; bays, balconies and crowns were counted on photographs.
import * as THREE from "three";
import {
  base,
  boxes,
  chance,
  clad,
  cloth,
  decks,
  dress,
  even,
  facing,
  fins,
  flanks,
  type Look,
  length,
  piece,
  portal,
  pushed,
  rails,
  ring,
  roof,
  sign,
  spot,
  staggered,
  towards,
} from "./bay-kit";
import { PLANS } from "./bay-plans";
import {
  dome,
  every,
  grow,
  lamp,
  leaf,
  louvres,
  Model,
  metal,
  oval,
  paint,
  panels,
  stone,
  tile,
  turned,
  type Vec,
  weave,
} from "./coat";
import { DEEP, Faces, finish, name } from "./jlt-kit";
import { type Point, standard } from "./kit";

const midst = (p: Point[]): Point => [
  p.reduce((s, [x]) => s + x, 0) / p.length,
  p.reduce((s, [, z]) => s + z, 0) / p.length,
];

/** SLS Dubai, 335 m: white and copper boxes under a crown of white blades. */
export function sls() {
  const [plot, shaft] = PLANS.sls.rings.map(ring);
  const m = new Model(1100);
  const white = paint("#ebebe7", 0.16);
  const copper = paint("#8a5a3e", 0.1);
  const grey = stone("#8d8f8f");
  const deck = 30;
  const storey = 3.6;
  const rows = 68;
  const roofs = deck + rows * storey;
  base(m, plot, {
    top: deck,
    shops: 6,
    body: panels("#8b8d8d", 2.4, 1.2, 0.02),
    trim: grey,
    back: 3,
    piers: 9,
    doors: [52, 237],
  });
  const list = flanks(shaft, 0.7);
  const boxy_: Look = {
    wall: "#e6e5e0",
    glass: "#5b4636",
    pane: 4.1,
    storey,
    band: 0.36,
    pier: 0.34,
    depth: 1.1,
  };
  const slim: Look = {
    wall: "#e9e8e3",
    glass: "#7a4f37",
    pane: 2.9,
    storey,
    band: 0.14,
    pier: 0.46,
    depth: 0.9,
  };
  const clear: Look = {
    wall: "#7f6a5a",
    glass: "#3f7f9c",
    pane: 1.9,
    storey,
    band: 0.16,
    pier: 0.1,
    depth: 0.2,
  };
  const lids = new Faces();
  const cheeks = new Faces();
  for (const f of list) {
    if (f.long < 40) {
      dress(m, f.path, deck, roofs, clear);
      m.fine = true;
      decks(
        lids,
        piece(f.path, 1, f.long - 1),
        every(deck + storey, roofs, storey),
        1.1,
        { up: 0.25 },
      );
      m.fine = false;
      continue;
    }
    // Three fifths of a long side are boxes, the rest upright white blades.
    const cut = f.long * 0.62;
    staggered(m, piece(f.path, 0, cut), deck, rows, boxy_, {
      ...boxy_,
      glass: "#3d5f70",
      wall: "#b9a592",
    });
    staggered(m, piece(f.path, cut, f.long), deck, rows, slim);
    const cell = cut / Math.round(cut / 4.1);
    for (let r = 0; r < rows; r++) {
      const y = deck + r * storey;
      const from = (r % 3) + (r % 2) * 0.5;
      for (let k = 0; (k + 1) * cell * 3 + from * cell < cut; k++) {
        const a = (k * 3 + from) * cell;
        boxes(
          chance(k, r + 3) > 0.25 ? lids : cheeks,
          f.path,
          a,
          a + cell * (chance(r, k) > 0.5 ? 1.1 : 1.9),
          y,
          y + 1.25,
          1.35,
          false,
        );
      }
    }
    m.fine = true;
    lids.into(m, white, copper);
    cheeks.into(m, copper);
    const blades = new Faces();
    fins(blades, f.path, every(cut + 2.9, f.long, 5.8), deck, roofs, 0.8, 0.5);
    blades.into(m, white);
    m.fine = false;
  }
  m.fine = true;
  lids.into(m, white, copper);
  m.fine = false;
  m.plate({ y: roofs, p: shaft }, paint("#a7a59f"));
  // Crown: glass set back, two belts and tall blades that step up in the middle.
  const inner = grow(shaft, -1.6);
  const tops = roofs + 50;
  clad(
    m,
    inner,
    roofs,
    tops,
    {
      wall: "#5c7f93",
      glass: "#2e617f",
      pane: 2,
      storey: 4,
      band: 0.06,
      pier: 0.05,
      depth: 0.08,
    },
    paint("#a7a59f"),
  );
  const crown = new Faces();
  for (const y of [roofs + 21, roofs + 45]) {
    const edge = pushed([...shaft, shaft[0]], 0.8);
    crown.band(edge, y, y + 1.6);
    m.tower(
      [
        { y, p: inner },
        { y: y + 0.01, p: grow(shaft, 0.8) },
      ],
      white,
      null,
    );
    m.tower(
      [
        { y: y + 1.6, p: grow(shaft, 0.8) },
        { y: y + 1.61, p: inner },
      ],
      white,
      null,
    );
  }
  for (const f of list) {
    if (f.long < 40) continue;
    const n = 11;
    for (let i = 0; i <= n; i++) {
      const d = 0.6 + ((f.long - 1.2) * i) / n;
      const up = 6 + 7 * Math.sin((Math.PI * (i + 1)) / (n + 3));
      const wide = i % 2 ? 0.7 : 1;
      fins(crown, f.path, [d], roofs, tops + up - 6, 0.9, wide);
      fins(
        crown,
        pushed(f.path, -1.6),
        [d],
        tops - 8,
        tops + up - 4,
        1.8,
        wide,
      );
    }
  }
  crown.into(m, white);
  const front = towards(list, 237);
  const steps = flanks(plot);
  return finish(
    m,
    0,
    name("SLS", 13, "#e8e8e4", [
      sign(towards(steps, 237), towards(steps, 237).long / 2, 19, 0.4),
      sign(towards(steps, 52), towards(steps, 52).long / 2, 19, 0.4),
    ]),
    name("SLS", 15, "#f2f2ee", [sign(front, front.long * 0.5, roofs - 5, 1.4)]),
  );
}

/** The Atria, 122 m: two stepped towers of grey cubes with rust-red ends. */
export function theAtria() {
  const [plot, low, tall, second, first, third] = PLANS.atria.rings.map(ring);
  const m = new Model(900);
  const grey = paint("#a5a7a7", 0.1);
  const dark = paint("#55585b", 0.06);
  const storey = 3.75;
  const foot = 18;
  const cubes: Look = {
    wall: "#7c7f81",
    glass: "#33383c",
    pane: 3.7,
    storey,
    band: 0.34,
    pier: 0.24,
    depth: 1,
  };
  const rust: Look = {
    wall: "#8a4a34",
    glass: "#1f2326",
    pane: 2.3,
    storey: storey * 2,
    band: 0.42,
    pier: 0.62,
    depth: 0.25,
  };
  const slab: Look = {
    ...cubes,
    wall: "#5d6063",
    band: 0.5,
    pier: 0.5,
    depth: 0.2,
  };
  const faces: [Point[], number, number[]][] = [
    [low, 105, [40]],
    [tall, 118, [219]],
    [first, 118, [281]],
    [second, 105, []],
    [third, 89, [99]],
  ];
  const cube = new Faces();
  for (const [p, top, red] of faces) {
    const rows = Math.round((top - foot) / storey);
    const high = foot + rows * storey;
    clad(m, p, DEEP, foot, {
      wall: "#4b4e51",
      glass: "#2b3236",
      pane: 3.7,
      storey: 4.55,
      band: 0.16,
      pier: 0.12,
      depth: 0.3,
    });
    for (const f of flanks(p)) {
      if (f.long < 9) {
        dress(m, f.path, foot, high, slab);
        continue;
      }
      if (red.some((h) => Math.abs(((f.heading - h + 540) % 360) - 180) < 25)) {
        // A rust-red sheet with loose slits, framed by the grey wall.
        dress(m, f.path, foot, high, slab);
        const sheet = piece(f.path, 1, f.long - 1, 0.35);
        staggered(
          m,
          sheet,
          foot + 1,
          Math.floor((high - foot - 4) / (storey * 2)),
          rust,
        );
        const edge = new Faces();
        const y1 =
          foot + 1 + Math.floor((high - foot - 4) / (storey * 2)) * storey * 2;
        portal(
          edge,
          piece(f.path, 0.6, f.long - 0.6),
          [0, f.long - 1.2],
          [foot + 0.6, y1 + 0.4],
          0.45,
          0.4,
          true,
        );
        edge.into(m, paint("#7a402d", 0.1));
        continue;
      }
      staggered(m, f.path, foot, rows, cubes);
      const cell = f.long / Math.max(Math.round(f.long / 3.7), 1);
      m.fine = true;
      for (let r = 0; r < rows; r++)
        for (let k = 0; k < Math.round(f.long / cell); k++) {
          if ((k + r) % 3 !== 0) continue;
          const y = foot + r * storey;
          const a = k * cell + 0.15;
          boxes(
            cube,
            f.path,
            a,
            Math.min(a + cell * 0.95, f.long),
            y,
            y + 1.3,
            1.4,
          );
        }
      cube.into(m, grey, dark);
      m.fine = false;
    }
    m.plate({ y: high, p }, paint("#8f908c"));
    m.tower(
      [
        { y: high, p },
        { y: high + 1.2, p },
      ],
      dark,
      null,
    );
    // Light plant storey, a little smaller than the roof.
    const mid = midst(p);
    const small = p.map(
      ([x, z]): Point => [
        mid[0] + (x - mid[0]) * 0.86,
        mid[1] + (z - mid[1]) * 0.86,
      ],
    );
    m.solid(
      small,
      high,
      high + (top > 110 ? 6 : 4.5),
      paint("#c9c7bf", 0.15),
      paint("#8f908c"),
    );
  }
  // One deck of two floors carries both towers and the drive between them.
  const deck = grow(plot, -9);
  m.solid(
    deck,
    DEEP,
    4.5,
    cloth({
      wall: "#a8a7a2",
      glass: "#39434a",
      pane: 3.6,
      storey: 4.55,
      band: 0.2,
      pier: 0.1,
      depth: 0.3,
    }),
    paint("#bdb8ac"),
  );
  m.box([9, 5, 6], [30, 0.7, 24], dark, 0.65);
  for (const [x, z] of [
    [0, 12],
    [18, 14],
    [2, -4],
    [20, -2],
  ] as Point[])
    m.box([x, 0, z], [0.6, 5.2, 0.6], dark, 0.65);
  const south = towards(flanks(tall), 129);
  const north = towards(flanks(first), 10);
  return finish(
    m,
    0,
    name("Atria", 13, "#33373a", [
      sign(south, south.long / 2, 122, -1.2),
      sign(north, north.long / 2, 122, -1),
    ]),
  );
}

/** One of One, 191 m: blue glass with loose white terraces, split in two. */
export function oneOfOne() {
  const [plot, shaft] = PLANS.oneOfOne.rings.map(ring);
  const m = new Model(1000);
  const white = paint("#eceae4", 0.16);
  const deck = 21;
  const storey = 3.55;
  const top = 178;
  base(m, plot, {
    top: deck,
    shops: 5,
    body: {
      wall: "#3e4a56",
      glass: "#27445f",
      pane: 3.4,
      storey: 5.3,
      band: 0.05,
      pier: 0.04,
      depth: 0.06,
    },
    trim: paint("#55595c"),
    glass: "#33505f",
    back: 2,
    piers: 8,
    doors: [337, 190],
  });
  const glass: Look = {
    wall: "#5f7fa3",
    glass: "#2f62a0",
    pane: 1.9,
    storey,
    band: 0.1,
    pier: 0.05,
    depth: 0.1,
  };
  const shade: Look = {
    wall: "#e3e1da",
    glass: "#4a5661",
    pane: 4,
    storey,
    band: 0.3,
    pier: 0.06,
    depth: 1.4,
  };
  // The deep notch in the middle shows white galleries only.
  const list = flanks(shaft);
  for (const f of list)
    dress(
      m,
      f.path,
      deck,
      f.long < 12 ? top - 12 : top,
      f.long < 12 ? shade : glass,
    );
  const terraces = new Faces();
  const cages = new Faces();
  const levels = every(deck + 14, top - 2, storey);
  list.forEach((f, i) => {
    if (f.long < 8) return;
    levels.forEach((y, r) => {
      // Slabs of different length, most of them at the edge of the notch.
      const a = f.long * 0.55 * chance(r * 1.3, i);
      const b = a + f.long * (0.3 + 0.5 * chance(r, i + 9));
      if (chance(i, r + 5) < 0.24) return;
      boxes(terraces, f.path, a, Math.min(b, f.long), y - 0.35, y + 0.25, 1.7);
    });
    for (const [k, y] of [
      [0.12, 40],
      [0.5, 62],
      [0.05, 84],
      [0.45, 104],
      [0.15, 128],
      [0.5, 146],
    ]) {
      const a = f.long * k;
      const b = Math.min(a + 7.4, f.long);
      if ((y + i * 11) % 3 < 1.6)
        portal(cages, f.path, [a, b], [y, y + storey * 2], 2, 0.6, true);
    }
  });
  terraces.into(m, white, paint("#b9b7b0", 0.2));
  cages.into(m, white);
  // Bridges of white beams over the notch.
  const mid = midst(shaft);
  for (const y of [44, 88, 131])
    m.box([mid[0], y, mid[1]], [26, 2.2, 5], white, 0.6);
  m.plate({ y: top, p: shaft }, paint("#a6a49d"));
  // Two crowns with open white frames.
  const wings: Point[][] = [shaft.slice(0, 5), shaft.slice(5, 11)];
  for (const w of wings) {
    const c = midst(w);
    const small = w.map(
      ([x, z]): Point => [c[0] + (x - c[0]) * 0.8, c[1] + (z - c[1]) * 0.8],
    );
    clad(m, small, top, top + 10, glass, paint("#a6a49d"));
    m.tower(
      [
        { y: top + 10, p: grow(small, 0.6) },
        { y: top + 11.4, p: grow(small, 0.6) },
      ],
      white,
      paint("#c9c7c0"),
    );
  }
  m.fine = true;
  const glassy = new Faces();
  list.forEach((f, i) => {
    if (f.long < 8) return;
    levels.forEach((y, r) => {
      const a = f.long * 0.55 * chance(r * 1.3, i);
      const b = Math.min(a + f.long * (0.3 + 0.5 * chance(r, i + 9)), f.long);
      if (chance(i, r + 5) < 0.24) return;
      glassy.band(piece(f.path, a, b, 1.66), y + 0.25, y + 1.25);
    });
  });
  glassy.into(m, metal("#9fb6c4"));
  m.fine = false;
  return finish(m, 0);
}

/** AG Tower, 102 m: a white grid with a blue drum under a silver point. */
export function agTower() {
  const [plot, shaft] = PLANS.ag.rings.map(ring);
  const m = new Model(900);
  const white = paint("#e6e4dd", 0.14);
  const tan = paint("#a98a6c", 0.16);
  const deck = 23;
  const storey = 3.4;
  base(m, plot, {
    top: deck,
    shops: 6,
    body: {
      wall: "#a98a6c",
      glass: "#4a3b30",
      pane: 6.5,
      storey: 4.1,
      band: 0.5,
      pier: 0.06,
      depth: 0.7,
    },
    trim: tan,
    back: 6,
    piers: 7,
    doors: [344, 249],
    floor: paint("#cbb99f"),
  });
  // Panels of gold mosaic over parts of the parking floors.
  for (const [heading, a, b] of [
    [344, 0.02, 0.4],
    [249, 0.62, 0.99],
    [301, 0.02, 0.98],
    [70, 0.3, 0.62],
  ]) {
    const f = towards(flanks(plot), heading);
    dress(m, piece(f.path, f.long * a, f.long * b, 0.5), 9, 21.5, {
      wall: "#c9973f",
      glass: "#a87a2c",
      pane: 2.2,
      storey: 1.1,
      band: 0.5,
      pier: 0.5,
      depth: 0,
    });
  }
  const grid: Look = {
    wall: "#e3e1d9",
    glass: "#3a6ba6",
    pane: 3.5,
    storey,
    band: 0.4,
    pier: 0.34,
    depth: 0.7,
  };
  const list = flanks(shaft);
  const roofAt = (p: Point) => {
    // The roof climbs away from the drum at the north-west corner.
    const d = Math.hypot(p[0] + 30, p[1] + 33);
    return 92 + 9.5 * Math.min(d / 60, 1) ** 2;
  };
  for (const f of list) {
    const tall = Math.max(roofAt(f.path[0]), roofAt(f.path[1]));
    dress(
      m,
      f.path,
      deck,
      deck + Math.floor((tall - deck) / storey) * storey,
      grid,
    );
  }
  const slabs = new Faces();
  const levels = every(deck + storey, 97, storey);
  // Ends of both wings: broad white balconies with blue glass behind.
  for (const f of list)
    if (f.long > 20 && f.long < 26) {
      dress(m, piece(f.path, 1, f.long - 1, 0.05), deck, 95, {
        ...grid,
        pane: 2.2,
        band: 0.12,
        pier: 0.04,
        wall: "#4a78ae",
      });
      decks(slabs, piece(f.path, 0, f.long), levels, 1.5, { up: 0.35 });
    }
  slabs.into(m, white, paint("#bcb9b1", 0.2));
  m.fine = true;
  const ribs = new Faces();
  for (const f of list) {
    if (f.long < 26) continue;
    const n = Math.round(f.long / 3.5);
    fins(
      ribs,
      f.path,
      Array.from({ length: n + 1 }, (_, i) =>
        Math.min(Math.max((f.long * i) / n, 0.2), f.long - 0.2),
      ),
      deck,
      91,
      0.45,
      0.5,
    );
  }
  ribs.into(m, white);
  m.fine = false;
  m.plate({ y: 93, p: shaft }, paint("#b0aea6"));
  // Teeth along the eaves and the swept lattice above them.
  const teeth = new Faces();
  const arch = new Faces();
  for (const f of list) {
    if (f.long < 26) continue;
    const n = Math.round(f.long / 3.5);
    for (let i = 0; i <= n; i++) {
      const d = Math.min((f.long * i) / n, f.long - 0.3);
      const q = spot(f.path, d).p;
      const y = roofAt(q);
      fins(teeth, f.path, [d], 90, y, 0.9, 0.45);
      if (i < n) {
        const q1 = spot(f.path, (f.long * (i + 1)) / n);
        const n0 = spot(f.path, d).n;
        const lift = (p: Point) => roofAt(p) + 1.8;
        const at = (p: Point, out: number, dy: number): Vec => [
          p[0] + n0[0] * out,
          lift(p) + dy,
          p[1] + n0[1] * out,
        ];
        for (const o of [-4, -1.4, 1.2])
          arch.quad(
            at(q, o, 0),
            at(q1.p, o, 0),
            at(q1.p, o, 0.5),
            at(q, o, 0.5),
          );
        arch.quad(
          at(q, 1.2, 0.5),
          at(q1.p, 1.2, 0.5),
          at(q1.p, -4, 0.5),
          at(q, -4, 0.5),
        );
      }
    }
  }
  teeth.into(m, white);
  arch.into(m, panels("#e2e3df", 0.9, 0.9, 0.6));
  // The drum in the notch at the corner.
  const c: Point = [-29, -32.5];
  const blue = cloth({
    wall: "#8fa8c4",
    glass: "#1f4f9a",
    pane: 1.6,
    storey,
    band: 0.14,
    pier: 0.03,
    depth: 0.05,
  });
  const drum = (y0: number, y1: number, r0: number, r1: number, f = blue) =>
    m.tower(
      [
        {
          y: y0,
          p: oval(r0, r0, 28).map(([x, z]): Point => [x + c[0], z + c[1]]),
        },
        {
          y: y1,
          p: oval(r1, r1, 28).map(([x, z]): Point => [x + c[0], z + c[1]]),
        },
      ],
      f,
      null,
    );
  drum(deck - 1, 88, 8.8, 8.8);
  drum(
    88,
    95,
    9.3,
    9.3,
    cloth({
      wall: "#30589a",
      glass: "#2453a2",
      pane: 1.6,
      storey: 3.5,
      band: 0.03,
      pier: 0.03,
      depth: 0.03,
    }),
  );
  m.fine = true;
  for (const y of every(deck + storey, 88, storey))
    drum(y - 0.12, y + 0.12, 9.05, 9.05, metal("#c5ced8"));
  m.fine = false;
  drum(95, 95.6, 9.6, 9.6, metal("#aeb6bd"));
  turned(
    m,
    [c[0], 95.6, c[1]],
    dome(8.9, 17, 10).map(([r, h]): Point => [r * (1 - (h / 17) * 0.12), h]),
    panels("#9aa4ad", 1.5, 1.2, 0),
    28,
  );
  return finish(m, 0);
}

/** Mama Shelter, 106 m: black glass with bronze fins that bend like grain. */
export function mamaShelter() {
  const [plot] = PLANS.mama.rings.map(ring);
  const m = new Model(900);
  const bronze = metal("#8c7c66");
  const dark = paint("#24282d");
  const top = 105.7;
  const deck = 15.5;
  const wide = grow(plot, 3.2);
  base(m, wide, {
    top: deck,
    shops: 6.5,
    body: weave("#77736c", "#4b4944", 0.55, 0.15),
    trim: paint("#5a5852"),
    back: 4,
    piers: 9,
    doors: [38, 218],
  });
  const glass: Look = {
    wall: "#1f262e",
    glass: "#25384d",
    pane: 1.5,
    storey: 3.45,
    band: 0.05,
    pier: 0.03,
    depth: 0.04,
  };
  clad(m, plot, deck, 63, glass);
  clad(m, grow(plot, -1.6), 63, 67.5, {
    ...glass,
    glass: "#6d5a3a",
    pane: 3,
    storey: 4.55,
  });
  clad(m, plot, 67.5, top, glass);
  m.tower(
    [
      { y: 63, p: plot },
      { y: 63.01, p: grow(plot, -1.6) },
    ],
    dark,
    null,
  );
  m.tower(
    [
      { y: 67.5, p: grow(plot, -1.6) },
      { y: 67.51, p: plot },
    ],
    paint("#5d5446", 0.5),
    null,
  );
  roof(m, plot, top - 1.5, dark, { up: 1.5, plant: 3 });
  const list = flanks(plot);
  for (const f of list) {
    const lines = new Faces();
    if (f.long < 40) {
      fins(lines, f.path, every(1.6, f.long, 3.2), deck, 63, 0.4, 0.16);
      fins(lines, f.path, every(1.6, f.long, 3.2), 67.5, top, 0.4, 0.16);
      lines.into(m, bronze);
      continue;
    }
    const n = 22;
    /** Offset of fin i at height y: the middle ones drift apart and back. */
    const drift = (i: number, y: number) => {
      const k = i / n - 0.55;
      const near = Math.exp(-((k / 0.17) ** 2));
      const wave =
        Math.sin((y - 20) / 11.5) * 0.55 + Math.sin((y - 5) / 24) * 0.75;
      const low =
        Math.max(0, (30 - y) / 15) ** 2 * (k > -0.04 && k < 0.16 ? 5.5 : 0);
      return near * wave * 4.4 * (1 - Math.abs(k) * 1.2) + low;
    };
    facing(m, f, () => {
      for (let i = 0; i <= n; i++) {
        const x0 = 0.4 + ((f.long - 0.8) * i) / n;
        const bends = Math.abs(i / n - 0.55) < 0.33;
        for (const [from, to] of [
          [deck, 63],
          [67.5, top],
        ]) {
          const steps = bends ? 14 : 1;
          for (let s = 0; s < steps; s++) {
            const ya = from + ((to - from) * s) / steps;
            const yb = from + ((to - from) * (s + 1)) / steps;
            const [a, b] = [
              x0 + (bends ? drift(i, ya) : 0),
              x0 + (bends ? drift(i, yb) : 0),
            ];
            const [w, o] = [0.12, 0.5];
            lines.quad(
              [a - w, ya, o],
              [a + w, ya, o],
              [b + w, yb, o],
              [b - w, yb, o],
            );
            lines.quad(
              [a - w, ya, 0],
              [a - w, ya, o],
              [b - w, yb, o],
              [b - w, yb, 0],
            );
            lines.quad(
              [a + w, ya, o],
              [a + w, ya, 0],
              [b + w, yb, 0],
              [b + w, yb, o],
            );
          }
        }
      }
      m.fine = true;
      lines.into(m, bronze);
      m.fine = false;
    });
  }
  const street = towards(list, 38);
  const back = towards(list, 218);
  const low = flanks(wide);
  const [s1, s2] = [towards(low, 38), towards(low, 218)];
  return finish(
    m,
    0,
    name("MAMA SHELTER", 13, "#eef0f0", [
      sign(street, street.long - 9, 101, 0.7),
      sign(back, back.long - 9, 101, 0.7),
    ]),
    name("MAMA", 11, "#f0f0ec", [
      sign(s1, 11, 12.2, 0.4),
      sign(s2, 11, 12.2, 0.4),
    ]),
  );
}

/** Marquise Square, 130 m: loose white terraces on black glass in a frame. */
export function marquiseSquare() {
  const [plot, shaft] = PLANS.marquise.rings.map(ring);
  const m = new Model(900);
  const white = paint("#eeeeea", 0.16);
  const brown = louvres("#7a5648", 0.5, 4, 0.1);
  const deck = 16;
  base(m, plot, {
    top: deck,
    shops: 6,
    body: {
      wall: "#dfdfdb",
      glass: "#3c4144",
      pane: 3.2,
      storey: 2.5,
      band: 0.3,
      pier: 0.28,
      depth: 0.35,
    },
    trim: white,
    back: 2.5,
    piers: 8,
    doors: [36],
  });
  const list = flanks(shaft);
  const show = towards(list, 157);
  const glass: Look = {
    wall: "#26313f",
    glass: "#20344d",
    pane: 1.7,
    storey: 3.75,
    band: 0.05,
    pier: 0.03,
    depth: 0.05,
  };
  // The roof falls from the corner at the drive.
  const peak = show.path[0];
  const topAt = (p: Point) =>
    131 - 0.17 * Math.hypot(p[0] - peak[0], p[1] - peak[1]);
  for (const f of list) {
    const l = f.long;
    m.sheet(
      1,
      1,
      (u, v): Vec => {
        const { p } = spot(f.path, l * u);
        return [p[0], topAt(p) * v, p[1]];
      },
      cloth(glass),
      [l, 128],
    );
  }
  const lid = new Faces();
  const q = shaft.map((p): Vec => [p[0], topAt(p) - 0.8, p[1]]);
  lid.quad(q[0], q[3], q[2], q[1]);
  lid.into(m, paint("#8d8f90"));
  // White terraces of many lengths, up to three on one storey.
  const terraces = new Faces();
  const glassy = new Faces();
  const l = show.long;
  every(12, 121, 3.75).forEach((y, r) => {
    let x = l * 0.06 + chance(r, 1) * 4;
    for (let k = 0; k < 4 && x < l * 0.92; k++) {
      const wide = 7 + chance(r, k + 3) * 17;
      const end = Math.min(x + wide, l * 0.95);
      if (chance(k + 2, r) > 0.13) {
        boxes(terraces, show.path, x, end, y, y + 0.75, 2.1);
        glassy.band(piece(show.path, x, end, 2.05), y + 0.75, y + 1.45);
      }
      x = end + 1 + chance(r + 7, k) * 3.6;
    }
  });
  terraces.into(m, white, paint("#b7bbbd", 0.25));
  m.fine = true;
  glassy.into(m, metal("#a8bcc2"));
  m.fine = false;
  // The frame: a leaning post at the drive, the eaves and the far edge.
  const frame = new Faces();
  for (const f of list) {
    const n = 6;
    for (let i = 0; i < n; i++) {
      const [a, b] = [
        spot(f.path, (f.long * i) / n),
        spot(f.path, (f.long * (i + 1)) / n),
      ];
      const o = 0.9;
      const at = (s: typeof a, out: number, dy: number): Vec => [
        s.p[0] + s.n[0] * out,
        topAt(s.p) + dy,
        s.p[1] + s.n[1] * out,
      ];
      frame.quad(at(a, o, -1.2), at(b, o, -1.2), at(b, o, 0.6), at(a, o, 0.6));
      frame.quad(
        at(a, o, 0.6),
        at(b, o, 0.6),
        at(b, -0.5, 0.6),
        at(a, -0.5, 0.6),
      );
      frame.quad(
        at(a, 0, -1.2),
        at(b, 0, -1.2),
        at(b, o, -1.2),
        at(a, o, -1.2),
      );
    }
  }
  fins(frame, show.path, [show.long - 0.4], deck, topAt(show.path[1]), 1, 1);
  const side = towards(list, 122);
  fins(frame, side.path, [side.long - 0.4], deck, topAt(side.path[1]), 1, 1);
  frame.into(m, white);
  const { n } = spot(show.path, 0);
  const lean = (y: number, k: number, out: number): Vec => {
    const t = Math.min(y / 46, 1);
    const push = (1 - t) * 6.5;
    const d: Point = [n[1], -n[0]];
    return [
      peak[0] - d[0] * (push + k) + n[0] * out,
      y,
      peak[1] - d[1] * (push + k) + n[1] * out,
    ];
  };
  const post = new Faces();
  const corners: [number, number][] = [
    [1.6, 1.2],
    [0, 1.2],
    [0, -3.4],
    [1.6, -3.4],
  ];
  for (const [ya, yb] of [
    [0, 23],
    [23, 46],
    [46, 135],
  ])
    corners.forEach(([k, out], i) => {
      const [k1, out1] = corners[(i + 1) % 4];
      post.quad(
        lean(ya, k, out),
        lean(ya, k1, out1),
        lean(yb, k1, out1),
        lean(yb, k, out),
      );
    });
  post.into(m, white);
  // Glass pyramid over the door and the brown louvred box beside it.
  const [px] = piece(show.path, 12, 12.1, 8);
  const r = 9;
  const tip: Vec = [px[0], 14, px[1]];
  const pyramid = new Faces();
  const feet = oval(r, r, 4, 0.35).map(
    ([x, z]): Point => [x + px[0], z + px[1]],
  );
  feet.forEach((a, i) => {
    const b = feet[(i + 1) % 4];
    pyramid.quad([b[0], 0, b[1]], [a[0], 0, a[1]], tip, tip);
  });
  pyramid.into(
    m,
    cloth({
      wall: "#8fa0aa",
      glass: "#33505f",
      pane: 1.6,
      storey: 1.6,
      band: 0.06,
      pier: 0.06,
      depth: 0.03,
    }),
  );
  dress(m, piece(show.path, 20, show.long, 1.2), 6.5, deck + 1.5, glass, brown);
  return finish(m, 0);
}

/** 15 Northside, 110 m: a bowed tower and a stack of shifted cubes. */
export function northside() {
  const [plot, shaft] = PLANS.northside.rings.map(ring);
  const m = new Model(900);
  const brown = paint("#5d5549", 0.1);
  const white = paint("#e2dfd6", 0.16);
  const deck = 19;
  const storey = 3.6;
  const high = deck + storey * 24;
  base(m, plot, {
    top: deck,
    shops: 5,
    body: {
      wall: "#a79d8c",
      glass: "#3c3d3b",
      pane: 1.5,
      storey: 7,
      band: 0.05,
      pier: 0.5,
      depth: 0.5,
    },
    trim: paint("#8e8576"),
    back: 3,
    piers: 7,
    doors: [129, 285],
  });
  clad(m, shaft, deck, high, {
    wall: "#6d665b",
    glass: "#38505d",
    pane: 2.5,
    storey,
    band: 0.2,
    pier: 0.24,
    depth: 0.35,
  });
  m.plate({ y: high, p: shaft }, paint("#a29f96"));
  // Pale louvred crown band.
  m.tower(
    [
      { y: high - 0.4, p: grow(shaft, 0.4) },
      { y: high + 4.6, p: grow(shaft, 0.4) },
    ],
    louvres("#cfcac0", 0.6, 3, 0.15),
    null,
  );
  // Cubes, two storeys at a time, some brown and some white.
  const c = midst(plot);
  const turn = Math.atan2(16.7, 70);
  const at = (x: number, z: number): Point => [
    c[0] + x * Math.cos(turn) + z * Math.sin(turn),
    c[1] - x * Math.sin(turn) + z * Math.cos(turn),
  ];
  const pale: Look = {
    wall: "#dedbd1",
    glass: "#34444f",
    pane: 3.4,
    storey,
    band: 0.24,
    pier: 0.26,
    depth: 0.7,
  };
  const deep: Look = { ...pale, wall: "#59524a", pane: 2.6, pier: 0.3 };
  for (const [i, [x, z, w, d, n]] of (
    [
      [-19, 3, 38, 30, 3],
      [-16, 1, 44, 28, 2],
      [-20, 4, 36, 30, 2],
      [-14, 2, 42, 29, 2],
      [-21, 3, 34, 28, 2],
      [-17, 4, 40, 25, 2],
    ] as number[][]
  ).entries()) {
    const y = deck + [0, 3, 5, 7, 9, 11][i] * storey;
    const box = [
      at(x - w / 2, z - d / 2),
      at(x - w / 2, z + d / 2),
      at(x + w / 2, z + d / 2),
      at(x + w / 2, z - d / 2),
    ];
    clad(m, box, y, y + n * storey, i % 2 ? pale : deep, paint("#8f8a7f"));
    const edge = i % 2 ? white : brown;
    for (const h of [y - 0.2, y + n * storey - 0.4])
      m.tower(
        [
          { y: h, p: box },
          { y: h + 0.01, p: grow(box, 0.6) },
          { y: h + 0.6, p: grow(box, 0.6) },
          { y: h + 0.61, p: box },
        ],
        edge,
        null,
      );
  }
  const front = towards(flanks(shaft), 340);
  return finish(
    m,
    0,
    name("15 NORTHSIDE", 12, "#4a4338", [
      sign(front, front.long * 0.35, high + 2, 0.7),
    ]),
  );
}

/** The Exchange, 141 m: two white portal frames around blue glass. */
export function theExchange() {
  const [plot, shaft] = PLANS.exchange.rings.map(ring);
  const m = new Model(900);
  const white = tile("#c9ccce", 0.12);
  const pale = paint("#e1e4e6", 0.12);
  const deck = 18;
  base(m, plot, {
    top: deck,
    shops: 6,
    body: white,
    trim: pale,
    glass: "#1e4a8a",
    back: 1.5,
    piers: 0,
    doors: [312],
  });
  const blue: Look = {
    wall: "#c7cdd3",
    glass: "#1c4a9c",
    pane: 1.5,
    storey: 4,
    band: 0.04,
    pier: 0.03,
    depth: 0.05,
  };
  const slots: Look = {
    wall: "#dde0e3",
    glass: "#1b2430",
    pane: 30,
    storey: 4,
    band: 0.62,
    pier: 0.22,
    depth: 0.4,
  };
  // The tall office slab behind and the lower one in front of it.
  const list = flanks(shaft);
  const rests: [Point[], number][] = [];
  const road = towards(list, 310);
  // Split the mapped outline along its inner corners into two boxes.
  const dir = spot(road.path, 0).n;
  const along: Point = [-dir[1], dir[0]];
  const c = midst(shaft);
  const uv = shaft.map(
    ([x, z]): Point => [
      (x - c[0]) * along[0] + (z - c[1]) * along[1],
      (x - c[0]) * dir[0] + (z - c[1]) * dir[1],
    ],
  );
  const us = uv.map(([u]) => u).sort((a, b) => a - b);
  const cut = (us[3] + us[4]) / 2;
  const box = (u0: number, u1: number, v0: number, v1: number): Point[] =>
    [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ].map(
      ([u, v]): Point => [
        c[0] + along[0] * u + dir[0] * v,
        c[1] + along[1] * u + dir[1] * v,
      ],
    );
  const proper = (p: Point[]) => {
    let sum = 0;
    p.forEach(([x, z], i) => {
      const [a, b] = p[(i + 1) % p.length];
      sum += x * b - a * z;
    });
    return sum < 0 ? p : [...p].reverse();
  };
  const bounds = (pick: (u: number) => boolean): Point => {
    const v = uv.filter(([u]) => pick(u)).map((q) => q[1]);
    return [Math.min(...v), Math.max(...v)];
  };
  const [a0, a1] = bounds((u) => u < cut - 2);
  const [b0, b1] = bounds((u) => u > cut + 2);
  rests.push([proper(box(us[0], cut + 1, a0, a1)), a1 > b1 ? 128 : 141]);
  rests.push([
    proper(box(cut + 1, us[us.length - 1], b0, b1)),
    a1 > b1 ? 141 : 128,
  ]);
  for (const [p, top] of rests) {
    const frame = new Faces();
    for (const f of flanks(p)) {
      const end = Math.abs(((f.heading - 310 + 540) % 360) - 180);
      if (end < 40 || end > 140) {
        // Front and back: glass inside a deep frame that opens at the foot.
        dress(m, piece(f.path, 2, f.long - 2, -0.2), deck, top - 4, blue);
        portal(
          frame,
          pushed(f.path, -0.3),
          [0, f.long],
          [deck, top],
          1.4,
          3.4,
          true,
        );
        m.fine = true;
        const bars = new Faces();
        for (const y of every(deck + 8, top - 6, 4))
          bars.band(piece(f.path, 3.4, f.long - 3.4, 0.05), y, y + 0.35);
        bars.into(m, pale);
        m.fine = false;
      } else {
        dress(m, f.path, deck, top, { ...slots, pane: f.long });
        for (const u of [0, 1])
          dress(
            m,
            piece(f.path, u ? f.long - 3 : 0, u ? f.long : 3, 0.04),
            deck,
            top,
            slots,
            white,
          );
      }
    }
    m.plate({ y: top, p }, paint("#a4a7a8"));
    frame.into(m, white);
  }
  // Round glass lift bay with white hoops beside the entrance.
  const [q] = piece(road.path, road.long * 0.16, road.long * 0.16 + 0.1, 2.5);
  const at: Vec = [q[0], 0, q[1]];
  turned(
    m,
    at,
    [
      [2.8, 0],
      [2.8, 40],
    ],
    cloth({
      wall: "#6d87b4",
      glass: "#1c4a9c",
      pane: 1.4,
      storey: 4,
      band: 0.05,
      pier: 0.05,
      depth: 0.05,
    }),
    18,
  );
  for (const y of [9, 11, 13, 21, 25, 29, 33, 37, 39.4])
    turned(
      m,
      [at[0], y, at[2]],
      [
        [2.8, 0],
        [3.4, 0.02],
        [3.4, 0.9],
        [2.8, 0.92],
      ],
      pale,
      18,
    );
  const face = towards(flanks(plot), 312);
  return finish(
    m,
    0,
    name("THE EXCHANGE", 13, "#3a3f45", [sign(face, 12, 13, 0.4)]),
  );
}

let scrolls: THREE.MeshStandardMaterial | null = null;
/** Black and white scrollwork, mirrored left and right; drawn by code. */
function scrollwork() {
  if (scrolls) return scrolls;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#d9d8d2";
    ctx.fillRect(0, 0, 1024, 512);
    ctx.fillStyle = "#17181a";
    ctx.strokeStyle = "#17181a";
    ctx.lineCap = "round";
    /** A tapering curl from (x, y) that turns by `bend` along its way. */
    const curl = (
      x: number,
      y: number,
      a: number,
      bend: number,
      l: number,
      w: number,
    ) => {
      const s = [1, -1].map((k) => [x * k, k] as const);
      for (const [x0, k] of s) {
        let [px, py, t] = [512 + x0, y, k > 0 ? a : Math.PI - a];
        for (let i = 0; i < 22; i++) {
          const f = i / 22;
          const r =
            w * Math.sin(Math.PI * Math.min(f * 1.15 + 0.08, 1)) ** 0.8 + 1;
          for (const wrap of [-512, 0, 512])
            for (const side of [0, 1024]) {
              ctx.beginPath();
              ctx.arc(
                px + side - (px > 512 ? 1024 * (side ? 1 : 0) : 0),
                py + wrap,
                r,
                0,
                7,
              );
              ctx.fill();
            }
          t += (bend * k * (0.5 + f)) / 22;
          px += (Math.cos(t) * l) / 22;
          py += (Math.sin(t) * l) / 22;
        }
      }
    };
    for (let i = 0; i < 40; i++) {
      const x = 14 + ((i * 97) % 500);
      const y = (i * 151) % 512;
      curl(
        x,
        y,
        chance(i, 1) * 6.28,
        (chance(i, 2) - 0.5) * 9,
        120 + chance(i, 3) * 90,
        13 + chance(i, 4) * 11,
      );
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = 4;
  scrolls = standard({ map, roughness: 0.6, side: THREE.DoubleSide });
  return scrolls;
}

/** Tamani Arts Offices, 92 m: three blue boxes over a printed black base. */
export function tamaniArts() {
  const [plot, shaft] = PLANS.tamani.rings.map(ring);
  const m = new Model(900);
  const white = paint("#d9dbd9", 0.12);
  const [low, deck, top] = [7, 22, 92];
  base(m, plot, {
    top: deck,
    shops: low,
    body: paint("#1d1f21"),
    trim: paint("#4c4f52"),
    back: 5,
    piers: 8,
    doors: [304, 214],
  });
  const glass: Look = {
    wall: "#5a7894",
    glass: "#23507a",
    pane: 1.8,
    storey: 3.75,
    band: 0.05,
    pier: 0.035,
    depth: 0.05,
  };
  // The glass boxes stand on short columns above the terrace.
  clad(m, grow(shaft, -2.5), deck, deck + 4, {
    wall: "#33383c",
    glass: "#2b3b46",
    pane: 3,
    storey: 4.55,
    band: 0.05,
    pier: 0.05,
    depth: 0.1,
  });
  m.tower(
    [
      { y: deck + 4, p: grow(shaft, -2.5) },
      { y: deck + 4.01, p: shaft },
    ],
    white,
    null,
  );
  clad(m, shaft, deck + 4, top, glass, paint("#8c8f90"));
  const frame = new Faces();
  for (const f of flanks(shaft)) {
    fins(frame, f.path, [0.35, f.long - 0.35], deck + 4, top + 1.2, 0.3, 0.7);
    boxes(frame, f.path, 0, f.long, top, top + 1.2, 0.3);
    boxes(frame, f.path, 0, f.long, deck + 3.6, deck + 4.3, 0.3);
    if (f.long < 25 || f.long > 90) {
      const posts = every(2, f.long - 1, 7);
      fins(frame, pushed(f.path, -1.4), posts, deck, deck + 4, 0.7, 0.7);
    }
  }
  frame.into(m, white);
  const group = finish(m, 0);
  // Printed cloth all around the parking floors.
  const parts: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  let run = 0;
  for (const f of flanks(plot, 9)) {
    for (let i = 1; i < f.path.length; i++) {
      const line = pushed([f.path[i - 1], f.path[i]], 0.45);
      const l = length(line);
      const v = parts.length / 3;
      for (const [k, y] of [
        [0, low + 0.4],
        [1, low + 0.4],
        [1, deck - 0.6],
        [0, deck - 0.6],
      ]) {
        parts.push(line[k][0], y, line[k][1]);
        uvs.push((run + k * l) / 29, y > 10 ? 1 : 0);
      }
      index.push(v, v + 1, v + 2, v, v + 2, v + 3);
      run += l;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(parts, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  group.add(new THREE.Mesh(g, scrollwork()));
  return group;
}

/** Waves Tower: white balconies over a white base with black waves. */
export function wavesTower() {
  const [plot] = PLANS.waves.rings.map(ring);
  const m = new Model(900);
  const white = paint("#ecece8", 0.16);
  const black = paint("#1f2123");
  const [low, deck] = [6.5, 22];
  const storey = 3.35;
  const floors = 20;
  const wide = grow(plot, 1.2);
  base(m, wide, {
    top: deck,
    shops: low,
    body: paint("#e9e9e5", 0.2),
    trim: white,
    back: 4,
    piers: 6,
    doors: [330, 235],
  });
  // Black swells that thicken and thin along eleven rows.
  const swell = new Faces();
  for (const f of flanks(wide, 0.6)) {
    const line = even(f.path, Math.max(Math.round(f.long / 0.9), 1));
    const front = pushed(line, 0.1);
    let x = 0;
    for (let i = 1; i < front.length; i++) {
      const l = Math.hypot(
        front[i][0] - front[i - 1][0],
        front[i][1] - front[i - 1][1],
      );
      for (let r = 0; r < 10; r++) {
        const at = (d: number): Point => {
          const y = low + 1.6 + r * 1.42 + Math.sin(d * 0.52 + r * 0.55) * 0.55;
          const t =
            Math.max(0.52 * Math.sin(d * 0.26 + r * 2.1) + 0.28, 0) * 0.55;
          return [Math.max(y - t, low + 0.7), Math.min(y + t, deck - 0.3)];
        };
        const [a, b] = [at(x), at(x + l)];
        if (a[1] - a[0] > 0.02 || b[1] - b[0] > 0.02)
          swell.quad(
            [front[i - 1][0], a[0], front[i - 1][1]],
            [front[i][0], b[0], front[i][1]],
            [front[i][0], b[1], front[i][1]],
            [front[i - 1][0], a[1], front[i - 1][1]],
          );
      }
      x += l;
    }
  }
  m.fine = true;
  swell.into(m, black);
  m.fine = false;
  const shaft = grow(plot, -2.4);
  const top = deck + 3.6 + floors * storey;
  clad(m, shaft, deck, deck + 3.6, {
    wall: "#33506f",
    glass: "#1f4674",
    pane: 2,
    storey: 3.6,
    band: 0.05,
    pier: 0.04,
    depth: 0.05,
  });
  clad(m, shaft, deck + 3.6, top, {
    wall: "#e2e3df",
    glass: "#2f5f92",
    pane: 3.7,
    storey,
    band: 0.12,
    pier: 0.18,
    depth: 0.5,
  });
  // Wavy balconies on every storey.
  const slabs = new Faces();
  const glassy = new Faces();
  for (const f of flanks(shaft, 0.35)) {
    if (f.long < 9) {
      const wall = new Faces();
      fins(wall, f.path, [f.long / 2], deck, top + 1.5, 1.9, 1.2);
      wall.into(m, white);
    }
    const steps = Math.max(Math.round(f.long / 2.4), 1);
    const line = even(f.path, steps);
    const front = line.map((p, i): Point => {
      const { n } = spot(f.path, (f.long * i) / steps);
      const out =
        f.long < 9
          ? 1.6
          : 1.7 + 0.7 * Math.sin((i / steps) * Math.PI * (f.long / 13));
      return [p[0] + n[0] * out, p[1] + n[1] * out];
    });
    for (let k = 0; k <= floors; k++) {
      const y = deck + 3.6 + k * storey;
      slabs.band([line[0], ...front, line[steps]], y - 0.42, y + 0.28);
      for (let i = 0; i < steps; i++)
        slabs.quad(
          [line[i][0], y - 0.42, line[i][1]],
          [line[i + 1][0], y - 0.42, line[i + 1][1]],
          [front[i + 1][0], y - 0.42, front[i + 1][1]],
          [front[i][0], y - 0.42, front[i][1]],
        );
      if (k < floors) glassy.band(front, y + 0.28, y + 1.15);
    }
    for (let i = 0; i < steps; i++)
      slabs.quad(
        [front[i][0], top + 0.3, front[i][1]],
        [front[i + 1][0], top + 0.3, front[i + 1][1]],
        [line[i + 1][0], top + 0.3, line[i + 1][1]],
        [line[i][0], top + 0.3, line[i][1]],
      );
  }
  slabs.into(m, white);
  m.fine = true;
  glassy.into(m, metal("#6fa3c9"));
  m.fine = false;
  roof(m, shaft, top + 0.3, white, { up: 1.8, plant: 5 });
  const list = flanks(wide);
  const corner = towards(list, 235);
  return finish(
    m,
    0,
    name("WAVES TOWER", 7, "#4a92cf", [sign(corner, 5.5, low + 0.2, 0.6)]),
  );
}

/** MAG 318: balconies in a white frame over a red base with giant letters. */
export function mag318() {
  const [plot, shaft] = PLANS.mag.rings.map(ring);
  const m = new Model(900);
  const cream = paint("#d9d2c6", 0.14);
  const deck = 21;
  const storey = 3.6;
  const floors = 19;
  const top = deck + floors * storey;
  base(m, plot, {
    top: deck,
    shops: 6,
    body: panels("#cfc9bd", 2.4, 1.2, 0),
    trim: cream,
    back: 3,
    piers: 8,
    doors: [122, 302, 211],
  });
  const list = flanks(shaft);
  const [front, rear] = [towards(list, 122), towards(list, 302)];
  for (const f of list) {
    const broad = f === front || f === rear;
    dress(m, f.path, deck, top, {
      wall: "#d8d1c5",
      glass: broad ? "#41525e" : "#4b6272",
      pane: broad ? 4.1 : 6.8,
      storey,
      band: 0.2,
      pier: broad ? 0.05 : 0.45,
      depth: broad ? 1.3 : 0.4,
    });
  }
  const slabs = new Faces();
  const glassy = new Faces();
  const levels = every(deck, top - 1, storey);
  for (const f of [front, rear]) {
    const inner = piece(f.path, 4.4, f.long - 4.4);
    decks(slabs, inner, levels, 1.5, { thick: 0.35 });
    rails(glassy, inner, levels, 1.48);
    boxes(slabs, f.path, 0, 3.6, deck, top, 0.8);
    boxes(slabs, f.path, f.long - 3.6, f.long, deck, top, 0.8);
    portal(slabs, f.path, [8, f.long - 8], [top - 0.4, top + 7.5], 1.2, 0.9);
    dress(m, piece(f.path, 8.6, f.long - 8.6, 0.1), top, top + 6.6, {
      wall: "#c9c2b6",
      glass: "#6d6a63",
      pane: 0.8,
      storey: 7,
      band: 0.02,
      pier: 0.5,
      depth: 0.3,
    });
  }
  slabs.into(m, cream, paint("#a9a399", 0.2));
  m.fine = true;
  glassy.into(m, metal("#9fb7c0"));
  for (const f of flanks(plot))
    for (const d of every(3, f.long - 2, 9)) {
      const { p, n } = spot(f.path, d);
      const y = 23.4 + chance(d, f.long) * 0.8;
      turned(
        m,
        [p[0] - n[0] * 2, y, p[1] - n[1] * 2],
        [
          [0.02, 0],
          [0.75, 0.3],
          [0.9, 0.8],
          [0.75, 1.3],
          [0.02, 1.6],
        ],
        lamp("#c81f22", 0.6),
        9,
      );
      m.box(
        [p[0] - n[0] * 1.4, deck, p[1] - n[1] * 1.4],
        [1.6, 1.5, 1.6],
        leaf("#4d6336"),
        d,
      );
    }
  m.fine = false;
  roof(m, shaft, top, cream, { up: 1.2, plant: 6 });
  // Red fields on the three street sides of the base.
  const words: [Vec, number][] = [];
  const sides = flanks(plot);
  for (const heading of [122, 302, 211]) {
    const f = towards(sides, heading);
    const field = piece(f.path, 3, f.long - 3, 0.25);
    dress(m, field, 7.6, 19.4, {
      wall: "#a32a26",
      glass: "#8e211e",
      pane: 1.1,
      storey: 12,
      band: 0,
      pier: 0.12,
      depth: 0.06,
    });
    words.push(sign(f, f.long * 0.5, 13.5, 0.55));
  }
  const crown = [front, rear].map((f) => sign(f, f.long / 2, top + 3.6, 1.3));
  return finish(
    m,
    0,
    name("MAG", 19, "#ece7dd", words),
    name("MAG", 11, "#c22a30", crown),
  );
}
