// The tallest groups of Business Bay that no box can give: DAMAC Towers, U-Bora
// and the Churchill Towers. Plans are mapped, heights published by CTBUH.
import {
  base,
  boxes,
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
  porch,
  portal,
  pushed,
  rails,
  ring,
  roof,
  sign,
  spot,
  towards,
} from "./bay-kit";
import { PLANS } from "./bay-plans";
import {
  dome,
  every,
  type Finish,
  facade,
  grow,
  lamp,
  louvres,
  Model,
  metal,
  paint,
  stone,
  tile,
  type Vec,
} from "./coat";
import { DEEP, Faces, finish, name } from "./jlt-kit";
import type { Point } from "./kit";

/** DAMAC Towers by Paramount: four blue towers, white cells and ribbons. */
export function damacTowers() {
  const [plot, ...towers] = PLANS.damac.rings.map(ring);
  const m = new Model(1100);
  const white = paint("#ecedeb", 0.18);
  const black = paint("#26282b");
  const deck = 25;
  const storey = 3.55;
  const main = 250;
  const blue: Look = {
    wall: "#2c4f86",
    glass: "#173f86",
    pane: 1.5,
    storey,
    band: 0.05,
    pier: 0.03,
    depth: 0.04,
  };
  const cells = facade("#eceeec", "#20314a", {
    pane: 2.5,
    storey,
    band: 0.32,
    pier: 0.26,
    depth: 0.5,
  });
  const ribbons = facade("#e9ebea", "#23406f", {
    pane: 5,
    storey,
    band: 0.42,
    pier: 0.02,
    depth: 1.1,
  });
  const wide = pushed([...plot, plot[0]], 0);
  // Round base: shops, then black walls with white waves between the towers.
  base(m, plot, {
    top: deck - 1,
    shops: 7,
    body: black,
    trim: paint("#4a4d50"),
    back: 3,
    piers: 9,
  });
  const wave = new Faces();
  const line = even(wide, 150);
  const out = pushed(line, 0.3);
  for (let r = 0; r < 8; r++)
    for (let i = 0; i < 150; i++) {
      const at = (k: number): Point => {
        const t = (k / 150) * Math.PI * 2;
        const y =
          9.4 +
          r * 1.9 +
          Math.sin(t * 6 + r * 0.35) * 1.5 +
          Math.sin(t * 13 + r) * 0.4;
        const w = 0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * 9 + r * 1.7));
        return [Math.max(y - w, 7.8), Math.min(y + w, deck - 1.6)];
      };
      const [a, b] = [at(i), at(i + 1)];
      if (a[1] <= a[0] || b[1] <= b[0]) continue;
      wave.quad(
        [out[i][0], a[0], out[i][1]],
        [out[i + 1][0], b[0], out[i + 1][1]],
        [out[i + 1][0], b[1], out[i + 1][1]],
        [out[i][0], a[1], out[i][1]],
      );
    }
  m.fine = true;
  wave.into(m, white);
  m.fine = false;
  const mids: Point[] = [];
  towers.forEach((p, k) => {
    const list = flanks(p, 0.75);
    const c: Point = [
      p.reduce((s, [x]) => s + x, 0) / p.length,
      p.reduce((s, [, z]) => s + z, 0) / p.length,
    ];
    mids.push(c);
    // The outer side is one long bow; the flat ones look at the court.
    const bowed = list.reduce((a, b) => (b.long > a.long ? b : a));
    // Two of them carry the white cells, the others are ribbons all over.
    const flip = k % 2 === 1;
    for (const f of list)
      if (f !== bowed) dress(m, f.path, deck - 2, main + 6, blue);
    const path = even(bowed.path, 24);
    const l = length(path);
    const [from, to] = [0.16, 0.94];
    const at = (u: number, y: number, o = 0): Vec => {
      const s = spot(path, l * (flip ? 1 - u : u));
      return [s.p[0] + s.n[0] * o, y, s.p[1] + s.n[1] * o];
    };
    // Blue glass on both margins of the bow.
    for (const [a, b] of [
      [0, from],
      [to, 1],
    ] as Point[]) {
      const [p0, p1] = flip ? [1 - b, 1 - a] : [a, b];
      dress(m, piece(path, l * p0, l * p1), deck - 2, main + 6, blue);
    }
    // A long diagonal parts cells below from ribbons above.
    const edge = (y: number) => {
      const t = Math.min(Math.max((y - 20) / (main - 18), 0), 1);
      return to - (to - from) * (t ** 0.85 * 0.35 + t ** 2.6 * 0.65);
    };
    const foot = 6;
    const strip = (
      a: (y: number) => number,
      b: (y: number) => number,
      y0: number,
      y1: number,
      look: Finish,
      o: number,
    ) =>
      m.sheet(
        10,
        24,
        (u, v) => {
          const y = y0 + (y1 - y0) * v;
          const k = flip ? 1 - u : u;
          return at(a(y) + (b(y) - a(y)) * k, y, o);
        },
        look,
      );
    strip(() => from, edge, foot, main, cells, 0.7);
    strip(edge, () => to, foot, main, ribbons, 0.5);
    // White rim along the diagonal and both margins.
    const rim = new Faces();
    const steps = 36;
    for (let i = 0; i < steps; i++) {
      const [y0, y1] = [
        foot + ((main - foot) * i) / steps,
        foot + ((main - foot) * (i + 1)) / steps,
      ];
      for (const e of [edge, () => from]) {
        const w = 0.012;
        const s = flip ? -1 : 1;
        rim.quad(
          at(e(y0) - w * s, y0, 1.1),
          at(e(y0) + w * s, y0, 1.1),
          at(e(y1) + w * s, y1, 1.1),
          at(e(y1) - w * s, y1, 1.1),
        );
      }
    }
    rim.into(m, white);
    const belts = new Faces();
    const bay = piece(
      path,
      l * (flip ? 1 - to : from),
      l * (flip ? 1 - from : to),
    );
    for (const y of [78, 81, 158, 161])
      decks(belts, bay, [y], 1, { thick: 0.2, up: 1.6 });
    // Ribbon balconies stand out where the wall is not a grid of cells.
    m.fine = true;
    const slabs = new Faces();
    for (const y of every(deck + storey, main - storey, storey)) {
      const e = edge(y);
      const [a, b] = flip ? [1 - to, 1 - e] : [e, to];
      if (b - a > 0.06)
        decks(slabs, piece(path, l * a, l * b), [y], 1.3, {
          thick: 0.25,
          up: 0.9,
        });
    }
    slabs.into(m, white, paint("#aeb4b8", 0.2));
    m.fine = false;
    // The crown: a white hoop over the bow that rises towards the glass side.
    const rise = (u: number) => main + 4 + 12 * u ** 1.6;
    const n = 18;
    for (let i = 0; i < n; i++) {
      const [u0, u1] = [
        from + ((to - from) * i) / n,
        from + ((to - from) * (i + 1)) / n,
      ];
      const [q0, q1] = flip ? [u1, u0] : [u0, u1];
      for (const [lo, hi, o] of [
        [0, 2.2, 1.6],
        [-5.5, -4.6, 1.2],
      ])
        belts.quad(
          at(q0, rise(1 - q0) + lo, o),
          at(q1, rise(1 - q1) + lo, o),
          at(q1, rise(1 - q1) + hi, o),
          at(q0, rise(1 - q0) + hi, o),
        );
      belts.quad(
        at(q0, rise(1 - q0) + 2.2, 1.6),
        at(q1, rise(1 - q1) + 2.2, 1.6),
        at(q1, rise(1 - q1) + 2.2, -2.5),
        at(q0, rise(1 - q0) + 2.2, -2.5),
      );
      belts.quad(
        at(q0, rise(1 - q0), -2.5),
        at(q1, rise(1 - q1), -2.5),
        at(q1, rise(1 - q1), 1.6),
        at(q0, rise(1 - q0), 1.6),
      );
    }
    belts.into(m, white);
    // Glass blade behind it, highest at one end.
    m.sheet(
      20,
      1,
      (u, v) => {
        const k = flip ? 1 - u : u;
        return at(k, main - 1 + v * (rise(1 - k) - main + 3), -0.6);
      },
      cloth(blue),
    );
    m.plate({ y: main + 1, p }, paint("#9da1a3"));
    m.solid(
      p.map(
        ([x, z]): Point => [c[0] + (x - c[0]) * 0.5, c[1] + (z - c[1]) * 0.5],
      ),
      main,
      main + 10,
      paint("#c6c9ca"),
      paint("#9da1a3"),
    );
  });
  // Names between the towers, over the doors.
  const places: [Vec, number][] = [];
  mids.forEach((a, i) => {
    const b = mids[(i + 1) % mids.length];
    const v: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const l = Math.hypot(...v) || 1;
    const r = 58.2;
    places.push([
      [(v[0] / l) * r, 19.5, (v[1] / l) * r],
      Math.atan2(v[0], v[1]),
    ]);
  });
  const list = flanks(plot, 0.2);
  for (const [[x, , z]] of places) {
    const heading = (Math.atan2(x, -z) * 180) / Math.PI;
    porch(m, towards(list, heading), black, { back: 3, wide: 12, high: 5.6 });
  }
  return finish(
    m,
    0,
    name("DAMAC", 15, "#f4f4f2", places),
    name(
      "TOWERS",
      7,
      "#f4f4f2",
      places.map(([[x, y, z], t]) => [[x, y - 3, z], t] as [Vec, number]),
    ),
  );
}

/** U-Bora: a turning tower of green glass beside a bowed block of flats. */
export function ubora() {
  const [plot, flats, tower, drum] = PLANS.ubora.rings.map(ring);
  const m = new Model(1100);
  const beige = paint("#d9cdb8", 0.14);
  const pale = paint("#dfe0da", 0.14);
  const deck = 20;
  base(m, plot, {
    top: deck,
    shops: 6,
    body: {
      wall: "#8b979a",
      glass: "#2f6a68",
      pane: 2.4,
      storey: 6.8,
      band: 0.08,
      pier: 0.05,
      depth: 0.1,
    },
    trim: pale,
    glass: "#2f5753",
    back: 4,
    piers: 9,
    doors: [323, 160],
    floor: paint("#c8c4b8"),
  });
  // Louvres hide the parking behind the flats.
  for (const f of flanks(plot))
    if (f.heading > 40 && f.heading < 255)
      dress(m, piece(f.path, 0, f.long, 0.15), 7, deck - 0.6, {
        wall: "#b5b3aa",
        glass: "#4e5351",
        pane: 2.6,
        storey: 3.3,
        band: 0.5,
        pier: 0.4,
        depth: 0.4,
      });
  clad(
    m,
    drum,
    deck,
    deck + 7,
    {
      wall: "#8b979a",
      glass: "#2f6a68",
      pane: 2.4,
      storey: 3.5,
      band: 0.08,
      pier: 0.05,
      depth: 0.1,
    },
    paint("#aeb0a9"),
  );
  // Office tower: the plan turns and widens slowly on its way up.
  const c: Point = [
    tower.reduce((s, [x]) => s + x, 0) / tower.length,
    tower.reduce((s, [, z]) => s + z, 0) / tower.length,
  ];
  const levels = 16;
  const planAt = (y: number): Point[] => {
    const t = Math.min(y / 258, 1);
    const turn = (t - 0.55) * 0.42;
    const size = 0.86 + 0.14 * Math.sin(Math.min(t * 1.25, 1) * (Math.PI / 2));
    return tower.flatMap((p, i) => {
      const q = tower[(i + 1) % tower.length];
      return [0, 1 / 3, 2 / 3].map((k): Point => {
        const [x, z] = [
          p[0] + (q[0] - p[0]) * k - c[0],
          p[1] + (q[1] - p[1]) * k - c[1],
        ];
        return [
          c[0] + (x * Math.cos(turn) + z * Math.sin(turn)) * size,
          c[1] + (z * Math.cos(turn) - x * Math.sin(turn)) * size,
        ];
      });
    });
  };
  const teal = facade("#93b3b1", "#2a6b72", {
    pane: 1.55,
    storey: 4.35,
    band: 0.2,
    pier: 0.03,
    depth: 0.08,
  });
  for (const [a, b, look] of [
    [
      DEEP,
      26,
      facade("#6d8a88", "#1f5a5a", {
        pane: 1.55,
        storey: 4.35,
        band: 0.08,
        pier: 0.03,
        depth: 0.05,
      }),
    ],
    [26, 138, teal],
    [138, 145, louvres("#9fb9b4", 0.5, 3, 0.1)],
    [145, 251, teal],
    [
      251,
      262.8,
      facade("#dfe6e2", "#3c6f6d", {
        pane: 1.55,
        storey: 11.8,
        band: 0.1,
        pier: 0.2,
        depth: 0.5,
      }),
    ],
  ] as [number, number, Finish][]) {
    const n = Math.max(1, Math.round(((b - a) / 262) * levels));
    m.tower(
      Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n).map(
        (y) => ({ y, p: planAt(y) }),
      ),
      look,
      null,
    );
  }
  const crown = planAt(260);
  m.plate({ y: 254, p: crown }, paint("#8f9c99"));
  m.tower(
    [
      { y: 262.4, p: grow(crown, 0.7) },
      { y: 263.4, p: grow(crown, 0.7) },
    ],
    pale,
    null,
  );
  // A pale line runs up the side towards the water.
  const seam = new Faces();
  const steps = 20;
  for (let i = 0; i < steps; i++) {
    const [y0, y1] = [90 + (172 * i) / steps, 90 + (172 * (i + 1)) / steps];
    const at = (y: number, k: number): Vec => {
      const p = planAt(y);
      const [a, b] = [p[0], p[3]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n: Point = [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
      return [
        a[0] + (b[0] - a[0]) * k + n[0] * 0.25,
        y,
        a[1] + (b[1] - a[1]) * k + n[1] * 0.25,
      ];
    };
    seam.quad(at(y0, 0.49), at(y0, 0.51), at(y1, 0.51), at(y1, 0.49));
  }
  seam.into(m, pale);
  // Flats: bowed, with full-length balconies, a hole and a wide lattice roof.
  const top = 83;
  const storey = 3.15;
  const rows = 18;
  const y0 = top - rows * storey - 1;
  const list = flanks(flats, 0.55);
  clad(m, flats, deck, y0, {
    wall: "#b7ac98",
    glass: "#3f4a4c",
    pane: 6,
    storey: y0 - deck,
    band: 0.05,
    pier: 0.12,
    depth: 1.5,
  });
  const slabs = new Faces();
  const glassy = new Faces();
  for (const f of list) {
    dress(m, f.path, y0, top - 1, {
      wall: "#c9b498",
      glass: "#45606a",
      pane: 3.9,
      storey,
      band: 0.14,
      pier: 0.34,
      depth: 0.3,
    });
    if (f.long < 12) continue;
    const path = even(f.path, Math.max(Math.round(f.long / 9), 1));
    const l = length(path);
    decks(slabs, path, every(y0, top - 3, storey), 1.6, { thick: 0.3 });
    if (f.long > 50) boxes(slabs, path, l * 0.72, l * 0.76, y0, top - 1, 1.7);
    m.fine = true;
    rails(glassy, path, every(y0, top - 3, storey), 1.55, 1);
    glassy.into(m, metal("#aab8b8"));
    m.fine = false;
  }
  slabs.into(m, beige, paint("#a99c86", 0.2));
  const eaves = grow(flats, 3.2);
  m.plate({ y: top - 1, p: flats }, paint("#b5aa97"));
  m.tower(
    [
      { y: top - 0.9, p: flats },
      { y: top - 0.89, p: eaves },
      { y: top - 0.3, p: eaves },
      { y: top - 0.29, p: flats },
    ],
    louvres("#e3e1d8", 0.45, 2, 0.4),
    null,
  );
  // The hole in the block, two bays wide and six storeys high.
  const canal = list.reduce((a, b) =>
    Math.abs(b.heading - 340) < Math.abs(a.heading - 340) ? b : a,
  );
  for (const f of [canal, towards(list, 160)]) {
    dress(
      m,
      piece(f.path, f.long * 0.2, f.long * 0.2 + 13, 1.75),
      y0 + storey,
      y0 + storey * 5,
      {
        wall: "#d5c7ae",
        glass: "#3a3a36",
        pane: 13,
        storey: storey * 4,
        band: 0.05,
        pier: 0.08,
        depth: 3.9,
      },
    );
  }
  const road = towards(flanks(plot), 323);
  return finish(
    m,
    0,
    name("U-BORA", 12, "#eef0ec", [
      sign(road, road.long * 0.5, 16, 0.5),
      sign(towards(flanks(plot), 160), 20, 15, 0.6),
    ]),
  );
}

/** Churchill Towers: a banded office slab and a stone tower with a teal top. */
export function churchill() {
  const [plot, office, flats] = PLANS.churchill.rings.map(ring);
  const m = new Model(1100);
  const tan = paint("#dcc49d", 0.16);
  const stony = stone("#d6bd96", 0.12);
  const deck = 21;
  base(m, plot, {
    top: deck,
    shops: 7,
    body: {
      wall: "#d9c19a",
      glass: "#7a6a52",
      pane: 5.2,
      storey: 7,
      band: 0.42,
      pier: 0.34,
      depth: 0.7,
    },
    trim: tan,
    back: 4,
    piers: 6,
    doors: [101, 191, 11],
    floor: paint("#d8c7a6"),
  });
  // Office slab: tan ribbons around a dark T of glass on the long sides.
  const [low, high] = [deck, 166];
  const storey = 3.95;
  const rows = Math.round((high - low) / storey);
  const top = low + rows * storey;
  const banded: Look = {
    wall: "#dcc8a8",
    glass: "#2b4d70",
    pane: 5,
    storey,
    band: 0.48,
    pier: 0.02,
    depth: 0.15,
  };
  const dark: Look = {
    wall: "#3a5470",
    glass: "#1f3a5a",
    pane: 1.6,
    storey,
    band: 0.08,
    pier: 0.04,
    depth: 0.06,
  };
  for (const f of flanks(office)) {
    dress(m, f.path, low, top, banded);
    const l = f.long;
    const slim = l * 0.15;
    const mid = l / 2;
    // A narrow band low down, two thirds of the wall further up.
    const parts: [number, number, number][] = [
      [0.5 * slim, low + 8, low + storey * 13],
      [0.21 * l, low + storey * 13, low + storey * 26],
      [0.36 * l, low + storey * 26, top],
    ];
    for (const [half, a, b] of parts)
      dress(m, piece(f.path, mid - half, mid + half, 0.35), a, b, dark);
    const lobby = new Faces();
    portal(lobby, f.path, [mid - 9, mid + 9], [low, low + 14], 1.4, 1.6);
    fins(
      lobby,
      f.path,
      [mid - 6, mid - 3, mid, mid + 3, mid + 6],
      low,
      low + 12.4,
      1.2,
      0.7,
    );
    lobby.into(m, tan);
  }
  m.solid(
    grow(office, 1.8),
    top,
    top + 3.8,
    louvres("#cbb692", 0.7, 4, 0.2),
    paint("#b9ac94"),
  );
  m.tower(
    [
      { y: top, p: office },
      { y: top + 0.01, p: grow(office, 1.8) },
    ],
    tan,
    null,
  );
  roof(m, office, top + 3.8, tan, { up: 0.5, plant: 3 });
  // Residence: a stone cross with four darker window columns on each side.
  const c: Point = [
    flats.reduce((s, [x]) => s + x, 0) / flats.length,
    flats.reduce((s, [, z]) => s + z, 0) / flats.length,
  ];
  const turn = (-12 * Math.PI) / 180;
  const storey2 = 3.2;
  const cross = (w: number, d: number): Point[] =>
    (
      [
        [-w, -d + 4.5],
        [-w + 4.5, -d + 4.5],
        [-w + 4.5, -d],
        [w - 4.5, -d],
        [w - 4.5, -d + 4.5],
        [w, -d + 4.5],
        [w, d - 4.5],
        [w - 4.5, d - 4.5],
        [w - 4.5, d],
        [-w + 4.5, d],
        [-w + 4.5, d - 4.5],
        [-w, d - 4.5],
      ] as Point[]
    )
      .map(
        ([x, z]): Point => [
          c[0] + x * Math.cos(turn) - z * Math.sin(turn),
          c[1] + x * Math.sin(turn) + z * Math.cos(turn),
        ],
      )
      .reverse();
  const punched: Look = {
    wall: "#d8be96",
    glass: "#4c5a5c",
    pane: 2.5,
    storey: storey2,
    band: 0.44,
    pier: 0.46,
    depth: 0.3,
  };
  const wideWin: Look = {
    ...punched,
    pane: 3.4,
    pier: 0.3,
    band: 0.32,
    glass: "#3b4d55",
  };
  const y1 = deck + storey2 * 48;
  const p0 = cross(17.6, 17.4);
  m.plate({ y: y1, p: p0 }, paint("#c9b48f"));
  clad(m, p0, deck, y1, (f) => (f.long > 10 ? wideWin : punched));
  const p1 = cross(15.6, 15.4);
  const y2 = y1 + storey2 * 5;
  clad(
    m,
    p1,
    y1,
    y2,
    (f) => (f.long > 10 ? wideWin : punched),
    paint("#c9b48f"),
  );
  const p2 = cross(12.6, 12.4);
  const y3 = y2 + storey2 * 3;
  clad(m, p2, y2, y3, wideWin, paint("#c9b48f"));
  const ribs = new Faces();
  for (const [p, a, b] of [
    [p0, deck, y1 + 2.4],
    [p1, y1, y2 + 2.2],
    [p2, y2, y3 + 1.6],
  ] as [Point[], number, number][])
    for (const f of flanks(p)) {
      if (f.long < 10) continue;
      const n = Math.round(f.long / 6.8);
      fins(
        ribs,
        f.path,
        Array.from({ length: n + 1 }, (_, i) =>
          Math.min(Math.max((f.long * i) / n, 0.7), f.long - 0.7),
        ),
        a,
        b,
        0.5,
        1.4,
      );
    }
  for (const y of [deck + storey2 * 16, deck + storey2 * 32])
    decks(ribs, [...p0, p0[0]], [y], 0.7, { thick: 0.7, up: 0.2 });
  ribs.into(m, stony);
  // Round gables on all four sides and the teal pyramid with its needle.
  const gable = new Faces();
  for (const f of flanks(p2)) {
    if (f.long < 10) continue;
    facing(m, f, () => {
      const mid = f.long / 2;
      const r = f.long * 0.36;
      for (let i = 0; i < 12; i++) {
        const [a, b] = [(i / 12) * Math.PI, ((i + 1) / 12) * Math.PI];
        const at = (t: number, k: number, z: number): Vec => [
          mid + Math.cos(t) * r * k,
          y3 + Math.sin(t) * r * k,
          z,
        ];
        gable.quad(
          at(b, 0.7, 0.4),
          at(a, 0.7, 0.4),
          at(a, 1, 0.4),
          at(b, 1, 0.4),
        );
        gable.quad(at(b, 1, 0.4), at(a, 1, 0.4), at(a, 1, -5), at(b, 1, -5));
      }
      gable.into(m, stony);
    });
  }
  const curve = dome(10.5, 17, 8, 0.12);
  const at = (r: number): Point[] =>
    [0, 1, 2, 3, 4, 5, 6, 7].map((i): Point => {
      const a = turn - (i * Math.PI) / 4 - Math.PI / 8;
      return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
    });
  m.tower(
    curve.map(([r, h]) => ({ y: y3 + 1 + h, p: at(Math.max(r, 0.05)) })),
    tile("#2f8f8a", 0.5),
    null,
  );
  m.bar(
    [
      [c[0], y3 + 17, c[1]],
      [c[0], 235, c[1]],
    ],
    0.5,
    metal("#c9cfce"),
    6,
    0.1,
  );
  m.box([c[0], 234, c[1]], [0.5, 0.6, 0.5], lamp("#ff4a30", 1));
  return finish(m, 0);
}
