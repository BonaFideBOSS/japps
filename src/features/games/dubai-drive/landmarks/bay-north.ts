// Executive Towers with their neighbours, and the towers of Peninsula.
import {
  base,
  cage,
  hoop,
  look,
  outlines,
  shaft,
  shrunk,
  slice,
  slope,
  wedge,
} from "./bay-build";
import {
  boxes,
  cloth,
  fins,
  flanks,
  portal,
  pushed,
  sign,
  spot,
  towards,
} from "./bay-kit";
import { NORTH, PENINSULA } from "./bay-sites";
import { every, facade, grow, Model, metal, paint, type Vec } from "./coat";
import { DEEP, Faces, finish, name } from "./jlt-kit";
import type { Point } from "./kit";

const WHITE = paint("#d6d6d2", 0.14);

/** One of the Executive Towers: white frames and blue glass in three steps. */
function executive(
  m: Model,
  ring: Point[],
  top: number,
  low: number,
  mast: boolean,
) {
  const storey = 3.75;
  const white = look("#d9d9d4", "#27384a", 2.1, storey, 0.36, 0.42, 0.25);
  const dark = look("#6d7885", "#1c2f4d", 1.6, storey, 0.09, 0.05, 0.08);
  const loggia = look("#d9d9d4", "#3b4750", 3.6, storey, 0.24, 0.12, 1.2);
  const level = (k: number) =>
    14 + Math.round(((top - 14) * k) / storey) * storey;
  const steps: [number, number, number][] = [
    [1, 0, level(low)],
    [0.84, level(low), level(0.86)],
    [0.66, level(0.86), level(1)],
  ];
  steps.forEach(([k, y0, y1], i) => {
    const p = shrunk(ring, k);
    shaft(m, {
      ring: p,
      y0,
      y1,
      walls: (f) =>
        f.long > 18
          ? [
              { to: 0.16, look: white },
              { to: 0.36, look: dark, out: 0.3 },
              { to: 0.64, look: loggia, deck: 1.2, up: 0.25 },
              { to: 0.84, look: dark, out: 0.3 },
              { look: white },
            ]
          : [{ look: white }],
      trim: WHITE,
      plant: 0,
      rim: 1.6,
    });
    const frame = new Faces();
    for (const f of flanks(p)) {
      if (f.long < 18) continue;
      for (const [a, b] of [
        [0.15, 0.37],
        [0.63, 0.85],
      ])
        portal(
          frame,
          f.path,
          [f.long * a, f.long * b],
          [Math.max(y0, 14), y1 + (i < 2 ? 4 : 1)],
          0.8,
          0.8,
        );
      // A broad beam ties the frames together halfway up.
      const y = y0 + (y1 - y0) * (i ? 0.45 : 0.58);
      boxes(frame, f.path, f.long * 0.12, f.long * 0.88, y, y + 1.7, 1);
    }
    frame.into(m, WHITE);
  });
  const roof = shrunk(ring, 0.5);
  cage(m, roof, level(1), 7, WHITE, 6, 0.8);
  if (mast) {
    const [x, z] = roof[0];
    m.box([x, level(1) + 7, z], [0.8, 9, 0.8], WHITE);
  }
}

/** Bay Avenue: two storeys of shops, white terrace houses on their roof. */
function bayAvenue(m: Model, at: (name: keyof typeof NORTH.rings) => Point[]) {
  const stone = paint("#cbc7bd", 0.16);
  const deck = 8.4;
  base(m, at("avenue"), {
    top: deck,
    shops: 4.7,
    body: look("#cbc7bd", "#46565d", 4.4, 3.7, 0.36, 0.34, 0.4),
    trim: stone,
    back: 2.2,
    piers: 8.8,
    doors: [130, 310, 90],
    floor: paint("#bcb7aa"),
  });
  const frames = new Faces();
  const roofs = new Faces();
  for (const k of ["row1", "row2", "row3", "row4", "row5"] as const) {
    const p = at(k);
    const low = look("#d3d0c8", "#3f5058", 5.4, 3.4, 0.24, 0.3, 0.8);
    shaft(m, {
      ring: p,
      y0: deck,
      y1: deck + 3.4,
      walls: [{ look: low }],
      trim: WHITE,
      plant: 0,
    });
    shaft(m, {
      ring: grow(p, -2.6),
      y0: deck + 3.4,
      y1: deck + 6.8,
      walls: [{ look: low, odd: low }],
      trim: WHITE,
      plant: 0,
      rim: 0.7,
    });
    // Open white frames, one or two storeys tall, step along the terraces.
    for (const f of flanks(p)) {
      if (f.long < 9) continue;
      const n = Math.max(Math.round(f.long / 7.4), 1);
      for (let i = 0; i < n; i++) {
        const [a, b] = [(f.long * i) / n, (f.long * (i + 1)) / n];
        const tall = i % 3 === 1 ? 6.9 : 3.5;
        const out = i % 2 ? 2.8 : 1.6;
        portal(frames, f.path, [a, b], [deck, deck + tall], out, 0.45);
        if (i % 3 === 1)
          boxes(frames, f.path, a, b, deck + 3.4, deck + 3.8, out);
        else
          for (const d of [0.25, 0.5, 0.75])
            boxes(
              roofs,
              pushed(f.path, 0.1),
              a + (b - a) * d - 0.08,
              a + (b - a) * d + 0.08,
              deck + tall - 0.4,
              deck + tall - 0.15,
              out - 0.3,
            );
      }
    }
  }
  m.fine = true;
  frames.into(m, WHITE);
  roofs.into(m, WHITE);
  m.fine = false;
}

export function executiveTowers() {
  const at = outlines(NORTH);
  const m = new Model(800);
  bayAvenue(m, at);
  for (const [name_, top, low, mast] of [
    ["execB", 174, 0.62, true],
    ["execM", 195, 0.6, true],
    ["aspect", 128, 0.7, false],
    ["execE", 103, 0.72, true],
    ["execF", 113, 0.68, false],
    ["execG", 162, 0.66, false],
    ["execH", 166, 0.6, true],
    ["execJ", 162, 0.62, false],
    ["execK", 178, 0.64, false],
    ["execL", 162, 0.66, false],
    ["execC", 99, 0.6, true],
  ] as [Parameters<typeof at>[0], number, number, boolean][])
    executive(m, at(name_), top, low, mast);

  // Vision Tower, 260 m: a prism of dark glass cut off at a slant.
  const vision = at("vision", 1);
  const glass = look("#8296a2", "#23435a", 1.7, 3.95, 0.13, 0.03, 0.06);
  base(m, at("vision"), {
    top: 30,
    shops: 6,
    body: look("#b8b0a0", "#3a3936", 18, 3, 0.5, 0.02, 1),
    trim: paint("#bdb6a7", 0.12),
    back: 3,
    doors: [220, 40],
  });
  shaft(m, {
    ring: vision,
    y0: 5,
    y1: 236,
    walls: [{ look: glass }],
    trim: metal("#a8b4ba"),
    plant: 0,
    rim: 0,
  });
  wedge(
    m,
    vision,
    236,
    slope(vision, 220, 240, 260),
    cloth(glass),
    paint("#7e8a90"),
    6,
  );
  const seam = new Faces();
  for (const f of flanks(vision)) fins(seam, f.path, [0.15], 5, 242, 0.25, 0.5);
  seam.into(m, metal("#b9c3c7"));

  // The Bay Gate, 221 m: white pixels on blue, rounded like a thumb.
  const gate = at("bayGate", 1);
  const pixel = look("#dadddd", "#2a619a", 3.3, 3.75, 0.4, 0.14, 0.2);
  const stripes = look("#dadddd", "#2a619a", 9, 3.75, 0.46, 0.02, 0.2);
  const ribs = look("#d3d6d6", "#33506e", 2.2, 3.75, 0.1, 0.42, 0.3);
  const decks: [Point[], number, number][] = [
    [gate, 38, 204],
    [shrunk(gate, 0.93), 204, 211.5],
    [shrunk(gate, 0.82), 211.5, 217],
    [shrunk(gate, 0.62), 217, 221],
  ];
  base(m, at("bayGate"), {
    top: 38,
    shops: 6,
    body: look("#d2d1c9", "#3d3f3e", 20, 3.2, 0.48, 0.02, 1.2),
    trim: WHITE,
    back: 3,
    doors: [220, 310],
  });
  for (const [p, y0, y1] of decks)
    shaft(m, {
      ring: p,
      y0,
      y1,
      walls: (f) =>
        f.path.length > 3
          ? [{ look: pixel, odd: pixel }]
          : f.heading < 60
            ? [{ to: 0.4, look: stripes }, { look: ribs }]
            : [{ look: stripes }],
      trim: WHITE,
      plant: 0,
      rim: 0.6,
    });

  // Taj Dubai: green glass with ledges, a darker box pushed out at the top.
  const taj = at("taj");
  const green = look("#7fa9a6", "#23625f", 1.9, 3.8, 0.12, 0.04, 0.08);
  shaft(m, {
    ring: taj,
    y0: 0,
    y1: 130,
    walls: [{ look: green }],
    trim: metal("#a9bcb9"),
    plant: 4,
  });
  const ledge = new Faces();
  for (const f of flanks(taj))
    for (const y of every(20, 126, 7.6))
      boxes(ledge, f.path, 0, f.long, y, y + 0.35, 0.6);
  ledge.into(m, metal("#c2cfcc"));
  const end = slice(taj, 0.8, 1.05);
  m.solid(
    grow(end, 0.5),
    92,
    124,
    facade("#2b3b3c", "#1c3f40", {
      pane: 1.9,
      storey: 3.8,
      band: 0.1,
      pier: 0.04,
      depth: 0.05,
    }),
    paint("#4a5556"),
  );
  const sea = towards(flanks(at("bayGate")), 220);
  return finish(
    m,
    0,
    name("TAJ", 7, "#e9d9a8", [sign(towards(flanks(taj), 221), 9, 108, 0.8)]),
    name("THE BAY GATE", 14, "#5c5f60", [sign(sea, sea.long * 0.5, 8, 0.8)]),
  );
}

/** Lofts at the water: two-storey frames in copper and grey, terraces above. */
function lofts(m: Model, p: Point[], top: number) {
  const copper = paint("#5e4034", 0.12);
  const grey = paint("#8f8a82", 0.12);
  const glass = look("#4b4845", "#5b6d72", 2.4, 3.6, 0.1, 0.06, 0.4);
  const inner = grow(p, -2.2);
  shaft(m, {
    ring: inner,
    y0: DEEP,
    y1: top - 3.6,
    walls: [{ look: { ...glass, storey: 3.6 } }],
    trim: grey,
    plant: 0,
  });
  shaft(m, {
    ring: grow(p, -5),
    y0: top - 3.6,
    y1: top,
    walls: [{ look: glass }],
    trim: grey,
    plant: 0,
    rim: 0.4,
  });
  const a = new Faces();
  const b = new Faces();
  const slabs = new Faces();
  for (const f of flanks(p)) {
    const line = pushed(f.path, -2.2);
    const n = Math.max(Math.round(f.long / 8), 1);
    for (let i = 0; i < n; i++)
      for (let k = 0; k < Math.floor((top - 4) / 7.2); k++) {
        const y = 0.6 + k * 7.2;
        const long = spotLength(line);
        const [x0, x1] = [(long * i) / n, (long * (i + 1)) / n];
        const out = (i + k) % 3 ? 2.2 : 0.9;
        portal(
          (i * 2 + k) % 3 ? a : b,
          line,
          [x0, x1],
          [y, y + 7],
          out,
          0.55,
          true,
        );
        boxes(slabs, line, x0 + 0.5, x1 - 0.5, y + 3.3, y + 3.65, out - 0.4);
      }
  }
  a.into(m, copper);
  b.into(m, grey);
  slabs.into(m, grey);
}
const spotLength = (path: Point[]) =>
  Math.hypot(
    path[path.length - 1][0] - path[0][0],
    path[path.length - 1][1] - path[0][1],
  );

export function peninsula() {
  const at = outlines(PENINSULA);
  const m = new Model(800);
  const slate = paint("#5b5751", 0.1);
  const taupe = paint("#857b6f", 0.12);
  const pale = paint("#c9c9c2", 0.14);
  const copper = look("#94523a", "#7b432f", 1.3, 3.6, 0.04, 0.1, 0.08);
  /** Three storeys at a time in one frame of concrete. */
  const grid = (wall: string) => look(wall, "#3a4550", 3.4, 3.6, 0.18, 0.12, 1);
  const tower = (
    p: Point[],
    y0: number,
    y1: number,
    wall: string,
    trim: typeof slate,
  ) => {
    shaft(m, {
      ring: p,
      y0,
      y1,
      walls: (f) =>
        f.long > 30
          ? [
              { to: 0.4, look: grid(wall) },
              { to: 0.5, look: copper },
              {
                to: 0.58,
                look: look(wall, "#2f3c48", 1.7, 3.6, 0.1, 0.06, 0.2),
              },
              { to: 0.66, look: copper },
              { look: grid(wall) },
            ]
          : [
              { to: 0.42, look: grid(wall) },
              { to: 0.58, look: copper },
              { look: grid(wall) },
            ],
      trim,
      plant: 5,
    });
    const frame = new Faces();
    for (const f of flanks(p)) {
      const n = Math.round(f.long / 6.8);
      fins(
        frame,
        f.path,
        Array.from({ length: n + 1 }, (_, i) =>
          Math.min(Math.max((f.long * i) / n, 0.5), f.long - 0.5),
        ),
        y0,
        y1,
        0.6,
        0.8,
      );
      for (const y of every(y0, y1, 10.8))
        boxes(frame, f.path, 0, f.long, y - 0.4, y + 0.4, 0.6, false);
    }
    frame.into(m, trim);
    cage(m, p, y1, 7, trim, 6.8, 0.8);
  };
  base(m, at("one"), {
    top: 13,
    shops: 5,
    body: look("#2f2d2b", "#1b1b1b", 0.6, 8, 0.05, 0.4, 0.3),
    trim: paint("#33312f"),
    back: 2,
    doors: [130, 220],
  });
  tower(at("one", 1), 13, 128, "#67625b", slate);
  tower(at("two", 1), 4, 122, "#8a8075", taupe);
  tower(at("five"), 6, 122, "#6f6a63", slate);
  // Peninsula Three: pale slabs on white slanted legs.
  const three = at("three");
  const bands = look("#c9cac4", "#4a5a62", 3.4, 3.4, 0.24, 0.1, 1.1);
  const clear = look("#b9bcb8", "#46616e", 1.7, 3.4, 0.1, 0.06, 0.12);
  shaft(m, {
    ring: shrunk(three, 0.86),
    y0: DEEP,
    y1: 14,
    walls: [{ look: look("#3e4142", "#40545a", 2.4, 4.55, 0.08, 0.05, 0.1) }],
    trim: pale,
    plant: 0,
    rim: 0,
  });
  shaft(m, {
    ring: three,
    y0: 14,
    y1: 169,
    walls: (f) =>
      f.long > 30
        ? [
            { to: 0.12, look: clear },
            { to: 0.44, look: bands, deck: 1.5, up: 0.2 },
            { to: 0.56, look: clear },
            { to: 0.88, look: bands, deck: 1.5, up: 0.2 },
            { look: clear },
          ]
        : [{ look: clear }],
    trim: pale,
    plant: 5,
  });
  cage(m, three, 169, 6, pale, 4, 0.7);
  const legs = new Faces();
  for (const f of flanks(three)) {
    if (f.long < 12) continue;
    const n = Math.round(f.long / 13);
    for (let i = 0; i < n; i++) {
      const c = (f.long * (i + 0.5)) / n;
      const foot = spot(f.path, c);
      for (const s of [-1, 1]) {
        const head = spot(
          f.path,
          Math.min(Math.max(c + s * 6, 0.6), f.long - 0.6),
        );
        const t: Point = [foot.n[1] * 0.9, -foot.n[0] * 0.9];
        const q = (p: Point, y: number, k: number, out: number): Vec => [
          p[0] + t[0] * k + foot.n[0] * out,
          y,
          p[1] + t[1] * k + foot.n[1] * out,
        ];
        legs.quad(
          q(foot.p, 0, -1, 0.6),
          q(foot.p, 0, 1, 0.6),
          q(head.p, 14.4, 1, 0.6),
          q(head.p, 14.4, -1, 0.6),
        );
        legs.quad(
          q(foot.p, 0, 1, 0.6),
          q(foot.p, 0, 1, -0.8),
          q(head.p, 14.4, 1, -0.8),
          q(head.p, 14.4, 1, 0.6),
        );
        legs.quad(
          q(foot.p, 0, -1, -0.8),
          q(foot.p, 0, -1, 0.6),
          q(head.p, 14.4, -1, 0.6),
          q(head.p, 14.4, -1, -0.8),
        );
      }
    }
  }
  legs.into(m, WHITE);
  hoop(m, three, 13.6, 0.6, 1.4, WHITE);
  // Peninsula Four: two pale grids 208 m tall.
  for (const p of [at("fourE"), at("fourW")]) {
    shaft(m, {
      ring: p,
      y0: 0,
      y1: 201,
      walls: (f) =>
        f.long > 20
          ? [
              {
                to: 0.3,
                look: look("#cdc8bd", "#46545c", 3.4, 3.75, 0.2, 0.16, 0.9),
                deck: 1.2,
              },
              {
                to: 0.7,
                look: look("#bfb9ac", "#3f505b", 1.8, 3.75, 0.12, 0.1, 0.15),
              },
              {
                look: look("#cdc8bd", "#46545c", 3.4, 3.75, 0.2, 0.16, 0.9),
                deck: 1.2,
              },
            ]
          : [{ look: look("#cdc8bd", "#46545c", 3.4, 3.75, 0.2, 0.3, 0.5) }],
      trim: paint("#cbc6ba", 0.14),
      plant: 5,
    });
    const posts = new Faces();
    for (const f of flanks(p))
      if (f.long > 12) {
        const n = Math.round(f.long / 6.8);
        fins(
          posts,
          f.path,
          Array.from({ length: n + 1 }, (_, i) =>
            Math.min(Math.max((f.long * i) / n, 0.5), f.long - 0.5),
          ),
          0,
          207,
          0.7,
          0.7,
        );
      }
    posts.into(m, paint("#cbc6ba", 0.14));
    hoop(m, p, 205.4, 0.7, 2.6, paint("#cbc6ba", 0.14));
  }
  lofts(m, at("loftA"), 26.9);
  for (const k of ["loftB", "loftC", "loftD", "loftE"] as const)
    lofts(m, at(k), 21);
  return finish(m, 0);
}
