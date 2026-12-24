// More towers of Jumeirah Lakes Towers after photographs of 2024 to 2026: O2
// Residence, Me Do Re 2, Hilton Residences and MBL Signature.
import {
  every,
  facade,
  louvres,
  Model,
  metal,
  oval,
  paint,
  rect,
  stone,
  type Vec,
} from "./coat";
import {
  bow,
  boxy,
  DEEP,
  Faces,
  facing,
  finish,
  name,
  side,
  wall,
} from "./jlt-kit";
import {
  bareStoreys,
  guards,
  pane,
  RAIL,
  ROOF,
  slat,
  stack,
} from "./jlt-towers-kit";
import type { Point } from "./kit";

/** O2 Residence, 146 m: tan stone, a quarter arch and a blue lantern. */
export function o2Residence(ring: Point[]) {
  const { turn, w, d } = facing(ring, 313);
  const m = new Model(800);
  const tan = paint("#cfb287", 0.25);
  const cream = paint("#e9dfc6", 0.4);
  const under = paint("#8d7a5e");
  const storey = 3.35;
  const low = storey * 4;
  const shoulder = storey * 32;
  const main = storey * 37;
  const [a, b] = [w / 2, d / 2];
  const windows = facade("#cfb287", "#2f5f94", {
    pane: 3,
    storey,
    band: 0.48,
    pier: 0.3,
    depth: 0.18,
  });
  const ribbon = facade("#cfb287", "#2b5c93", {
    pane: 1.4,
    storey,
    band: 0.5,
    pier: 0.03,
    depth: 0.15,
  });
  const recess = facade("#b99c73", "#26323c", {
    pane: 4.2,
    storey,
    band: 0.3,
    pier: 0.12,
    depth: 1.2,
  });
  const lantern = facade("#24487a", "#1c4f94", {
    pane: 1.2,
    storey: storey / 2,
    band: 0.06,
    pier: 0.04,
    depth: 0.02,
  });
  const grille = louvres("#3c4347", 4, 0.6, 0.35);
  const brown = stone("#8e6f4f", 0.3);
  // Two thirds of the plan rise to the arch, the lake end stops lower.
  const step = -b + 15;
  m.solid(rect(w, d), DEEP, low, brown, ROOF);
  m.solid(rect(w, d), low, shoulder, windows, ROOF);
  m.solid(
    [
      [-a, step],
      [a, step],
      [a, b],
      [-a, b],
    ],
    shoulder,
    main,
    windows,
    ROOF,
  );
  for (const [y, h] of [
    [low - 0.6, 1.2],
    [storey * 10, 1.4],
  ])
    m.solid(rect(w + 1.4, d + 1.4), y, y + h, cream, ROOF);
  m.solid(
    [
      [-a - 0.5, step],
      [a + 0.5, step],
      [a + 0.5, b + 0.5],
      [-a - 0.5, b + 0.5],
    ],
    main - 0.4,
    main + 1.2,
    cream,
    ROOF,
  );
  m.solid(
    [
      [-a - 0.5, -b - 0.5],
      [a + 0.5, -b - 0.5],
      [a + 0.5, step],
      [-a - 0.5, step],
    ],
    shoulder - 0.4,
    shoulder + 1,
    cream,
    ROOF,
  );
  const f = new Faces();
  const slabs = new Faces();
  const rails = new Faces();
  const floors = (top: number) =>
    every(low + storey, top - 2, storey).filter(
      (y) => Math.abs(y - storey * 11) > 1 && Math.abs(y - storey * 12) > 1,
    );
  const front = (top: number, dark: boolean) => {
    // Round bay in the middle, a stack of bowed balconies on either side.
    const bay = bow(-3.5, 3.5, 2.3, 6, 0);
    wall(m, bay, low, top, ribbon);
    for (const e of [1, -1]) {
      const [p, q] = e > 0 ? [3.7, 8.3] : [-8.3, -3.7];
      pane(m, p, q, low, top, 0.05, recess);
      const shelf = [
        [p, 0] as Point,
        ...bow(p, q, 0.7, 2, 1.2),
        [q, 0] as Point,
      ];
      stack(slabs, shelf, floors(top), 0.3, 0.75);
      guards(rails, shelf.slice(1, -1), floors(top), 0.75, 1.2);
      if (dark)
        pane(
          m,
          e > 0 ? 8.8 : -a + 0.4,
          e > 0 ? a - 0.4 : -8.8,
          top - storey * 6,
          top - 1.6,
          0.08,
          grille,
        );
    }
    // Two tall storeys of plain blue glass over the cornice.
    wall(
      m,
      bow(-3.4, 3.4, 2.5, 6, 0),
      storey * 11 - 0.6,
      storey * 13 - 0.6,
      lantern,
    );
    m.fine = true;
    slabs.into(m, tan, under);
    rails.into(m, RAIL);
    m.fine = false;
  };
  side(m, 0, b, () => front(main, true));
  side(m, Math.PI, b, () => front(shoulder, false));
  // Long sides: the arch over blue glass, balconies in two columns below.
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      const at = (z: number) => -s * z;
      const span = (z0: number, z1: number): Point =>
        s > 0 ? [at(z1), at(z0)] : [at(z0), at(z1)];
      for (const [z0, z1, top] of [
        [-b + 3.4, -b + 8, shoulder],
        [-3, 1.6, main - storey * 7],
        [7.4, 12, main - storey * 7],
      ]) {
        const [p, q] = span(z0, z1);
        pane(m, p, q, low, top, 0.05, recess);
        const shelf = boxy(p, q, 1.1, 0);
        stack(slabs, shelf, floors(top), 0.3, 0.75);
        guards(rails, shelf, floors(top), 0.75, 1.2);
      }
      m.fine = true;
      slabs.into(m, tan, under);
      rails.into(m, RAIL);
      m.fine = false;
      // Quarter arch: highest at the street end, down towards the lantern.
      const [z0, z1] = [step + 1, b - 1.2];
      const [y0, y1] = [main - storey * 7.4, main - 1];
      const n = 8;
      const curve = (z: number) =>
        y0 +
        (y1 - y0) * Math.sqrt(Math.max(1 - ((z1 - z) / (z1 - z0)) ** 2, 1e-5));
      for (let i = 0; i < n; i++) {
        const [u, v] = [
          z0 + ((z1 - z0) * i) / n,
          z0 + ((z1 - z0) * (i + 1)) / n,
        ];
        const [x0, x1] = span(u, v);
        const [h0, h1] = s > 0 ? [curve(v), curve(u)] : [curve(u), curve(v)];
        f.quad([x0, y0, 0.12], [x1, y0, 0.12], [x1, h1, 0.12], [x0, h0, 0.12]);
      }
      f.into(m, lantern);
      for (let i = 0; i < n; i++) {
        const [u, v] = [
          z0 + ((z1 - z0) * i) / n,
          z0 + ((z1 - z0) * (i + 1)) / n,
        ];
        const [x0, x1] = span(u, v);
        const [h0, h1] = s > 0 ? [curve(v), curve(u)] : [curve(u), curve(v)];
        f.quad(
          [x0, h0, 0.7],
          [x1, h1, 0.7],
          [x1, h1 + 1.5, 0.7],
          [x0, h0 + 1.5, 0.7],
        );
        f.quad(
          [x0, h0 + 1.5, 0.7],
          [x1, h1 + 1.5, 0.7],
          [x1, h1 + 1.5, 0],
          [x0, h0 + 1.5, 0],
        );
      }
      for (const z of every(z0 + 4.4, z1 - 1, 4.2)) {
        const [p, q] = span(z - 0.35, z + 0.35);
        slat(f, [p, q], [y0, curve(z)], [0, 0.6]);
      }
      const [p, q] = span(z0 - 1, z1 + 1.2);
      slat(f, [p, q], [y0 - 1, y0 + 0.4], [0, 0.7]);
      f.into(m, cream, under);
    });
  // Lantern at the lake end: a drum of blue glass under a slanted lattice.
  const cz = -b + 12.4;
  const r = 10.4;
  const drum = oval(r, r, 20).map(([x, z]): Point => [x, z + cz]);
  const eaves = storey * 41;
  m.solid(drum, shoulder, eaves, lantern, ROOF);
  const rim = (t: number): Vec => {
    const [x, z] = [Math.cos(t) * (r - 0.6), Math.sin(t) * (r - 0.6)];
    // Highest over the lake, falling towards the street.
    return [x, eaves + 7 - (z / r) * 7.4, z + cz];
  };
  const ringBar = Array.from({ length: 17 }, (_, i) =>
    rim((i / 16) * Math.PI * 2),
  );
  m.bar(ringBar, 0.42, cream, 4);
  m.fine = true;
  for (let i = 0; i < 32; i++) {
    const [x, y, z] = rim((i / 32) * Math.PI * 2);
    m.bar(
      [
        [x, eaves, z],
        [x, y, z],
      ],
      0.13,
      cream,
      4,
    );
  }
  for (const h of [2.6, 5.2, 7.8, 10.4]) {
    const list: Vec[] = [];
    for (let i = 0; i <= 24; i++) {
      const [x, y, z] = rim((i / 24) * Math.PI * 2 - Math.PI / 2 - Math.PI);
      if (y > eaves + h) list.push([x, eaves + h, z]);
    }
    if (list.length > 2) m.bar(list, 0.14, cream, 4);
  }
  m.fine = false;
  const hoop = Array.from({ length: 11 }, (_, i): Vec => {
    const t = -Math.PI * (0.2 + (i / 10) * 0.6);
    return [Math.cos(t) * (r + 1.3), eaves - 4, Math.sin(t) * (r + 1.3) + cz];
  });
  m.bar(hoop, 0.4, cream, 5);
  const mast = metal("#e3e2dc", 0.2);
  m.bar(
    [
      [0, shoulder + 4, -b + 0.9],
      [0, 152, -b + 0.9],
      [0, 160, -b + 0.9],
    ],
    0.42,
    mast,
    6,
    0.12,
  );
  // Portico: four columns, an arched front and two flying quarter hoops.
  side(m, 0, b, () => {
    for (const x of [-6, -3.3, 3.3, 6])
      m.bar(
        [
          [x, 0, 3.4],
          [x, 9.6, 3.4],
        ],
        0.62,
        cream,
        10,
      );
    slat(f, [-7.2, -3], [9.6, 14.6], [0, 4.2]);
    slat(f, [3, 7.2], [9.6, 14.6], [0, 4.2]);
    slat(f, [-3, 3], [13, 14.6], [0, 4.2]);
    slat(f, [-7.9, 7.9], [14.6, 15.4], [0, 4.8]);
    f.into(m, cream, under);
    pane(
      m,
      -7,
      7,
      0,
      13,
      0.1,
      facade("#3b2f25", "#2a4a63", {
        pane: 2,
        storey: 4.4,
        band: 0.05,
        pier: 0.06,
        depth: 0.1,
      }),
    );
    const arc = (cx: number, r0: number, r1: number, t0: number, t1: number) =>
      Array.from({ length: 9 }, (_, i): Vec => {
        const t = t0 + ((t1 - t0) * i) / 8;
        return [cx + Math.cos(t) * r0, Math.sin(t) * r1, 2.6];
      });
    m.bar(arc(0, 12.6, 11.6, 0.02, Math.PI - 0.02), 0.65, cream, 6);
    m.fine = true;
    for (const x of [-2, 0, 2])
      slat(f, [x - 0.05, x + 0.05], [0.1, 3], [0.2, 0.3]);
    f.into(m, metal("#c2a76c"));
    m.fine = false;
  });
  return finish(
    m,
    turn,
    name("O2 RESIDENCE", 6.5, "#efe6cf", [[[a - 5, 6.4, b + 0.2], 0]], {
      reach: 400,
    }),
  );
}

/** Me Do Re 2, 148 m: blue glass slabs that shift, held by white lines. */
export function meDoRe2(ring: Point[]) {
  // The front looks to the deck of Cluster G.
  const { turn } = facing(ring, 311);
  const m = new Model(800);
  const [w, d] = [34, 32];
  const [a, b] = [w / 2, d / 2];
  const white = paint("#eceae5", 0.3);
  const under = paint("#878c8f");
  const storey = 3.4;
  const low = storey * 4;
  const line = storey * 23;
  const roof = storey * 42;
  const blue = facade("#4d6f9b", "#28599b", {
    pane: 1.35,
    storey: storey / 2,
    band: 0.04,
    pier: 0.04,
    depth: 0.02,
  });
  const loggia = facade("#e3e1dc", "#26343f", {
    pane: 3.6,
    storey,
    band: 0.34,
    pier: 0.08,
    depth: 1.3,
  });
  const frame = facade("#e9e7e2", "#22384f", {
    pane: 8.6,
    storey: storey * 3,
    band: 0.14,
    pier: 0.16,
    depth: 0.5,
  });
  const lobby = facade("#cdbb9c", "#33403f", {
    pane: 3.4,
    storey: low / 2,
    band: 0.3,
    pier: 0.12,
    depth: 0.8,
  });
  m.solid(rect(w, d), DEEP, low, lobby, ROOF);
  m.solid(rect(w, d), low, line, blue, ROOF);
  // Above the white line the glass moves out over the deck and away from the
  // lower block on the right, whose stone frame ends there.
  const upper: Point[] = [
    [-a - 0.9, -b],
    [a - 3.4, -b],
    [a - 3.4, b],
    [2.2, b],
    [2.2, b + 1.6],
    [-a - 0.9, b + 1.6],
  ];
  m.solid(upper, line + storey * 1.4, roof - 5, blue, ROOF);
  m.solid(rect(w - 6, d - 4), line, line + storey * 1.4, loggia, ROOF);
  m.solid(
    [
      [-2, -b + 5],
      [a - 3.4, -b + 5],
      [a - 3.4, b + 0.4],
      [-2, b + 0.4],
    ],
    roof - 6,
    148,
    blue,
    ROOF,
  );
  const f = new Faces();
  const slabs = new Faces();
  const rails = new Faces();
  const shaft = every(low + storey, roof - 7, storey);
  side(m, 0, b, () => {
    // Tall white pier with balconies on its left, down to a white beam.
    slat(f, [-1.4, -0.4], [low + storey * 2, roof - 1], [0, 2.4]);
    slat(f, [-a - 1.4, 0], [low + storey, low + storey * 2], [0, 1.8]);
    slat(
      f,
      [-a - 1.4, -0.4],
      [line + storey * 1.2, line + storey * 1.2 + 1.2],
      [0, 2.4],
    );
    slat(f, [-a - 1.4, -0.4], [line - 0.8, line], [0, 1]);
    for (const x of [-a + 1, -a + 6, -6])
      slat(f, [x - 0.4, x + 0.4], [line, line + storey * 1.2], [-1, 0.6]);
    // Stone frame on the right half with its six pairs of tall windows.
    slat(f, [5.6, a], [low - 2.4, line - storey * 1.2], [0, 0.7]);
    f.into(m, white, under);
    pane(m, 5.8, 14, low, line - storey * 1.6, 0.76, frame);
    const p = boxy(-5.6, -1.4, 1.5, 0.6);
    pane(m, -5.6, -1.4, low + storey * 2, roof - 5, 1.62, loggia);
    stack(slabs, p, shaft, 0.3, 0.75);
    guards(rails, p, shaft, 0.75, 1.15);
    const q = boxy(a - 7.4, a - 2.6, 1.6, 0);
    const over = shaft.filter((y) => y > line);
    stack(slabs, q, over, 0.3, 0.75);
    guards(rails, q, over, 0.75, 1.15);
    slat(f, [-a - 1.6, a + 1.2], [low - 1.9, low], [0, 5.5]);
    f.into(m, white, under);
    m.fine = true;
    slabs.into(m, white, under);
    rails.into(m, RAIL);
    m.fine = false;
  });
  // The side to the ring road: balconies in a slanting white frame.
  side(m, -Math.PI / 2, a, () => {
    const top = roof - 6;
    const y0 = line - storey * 2;
    pane(m, -b + 8, b - 9, y0, top, 0.9, loggia);
    const p = boxy(-b + 8, b - 9, 1.2, 0.9);
    const over = shaft.filter((y) => y > y0 + 1);
    stack(slabs, p, over, 0.3, 0.75);
    guards(rails, p, over, 0.75, 1.15);
    slat(f, [-b + 7, -b + 8], [y0 - 1, top + 1], [0, 2.4]);
    slat(f, [-b + 7, b - 9], [y0 - 1.6, y0], [0, 2.4]);
    slat(f, [-b + 7, b - 9], [top, top + 1], [0, 2.4]);
    pane(m, -b + 9, -b + 20, low + storey * 2, y0 - 2, 0.06, loggia);
    f.into(m, white, under);
    m.fine = true;
    slabs.into(m, white, under);
    rails.into(m, RAIL);
    m.fine = false;
  });
  side(m, 0, b + 5.4, () => {
    pane(
      m,
      -a + 2,
      a - 2,
      0,
      5,
      -5.3,
      facade("#a8916c", "#3a4140", {
        pane: 3.2,
        storey: 5,
        band: 0.06,
        pier: 0.12,
        depth: 0.3,
      }),
    );
  });
  return finish(
    m,
    turn,
    name("ME DO RE 2", 8, "#8a2f2a", [[[1, low - 0.9, b + 5.7], 0]], {
      reach: 500,
    }),
  );
}

/** Hilton Residences JLT, 148 m: three glass tiers with silver corners. */
export function hiltonResidences(...rings: Point[][]) {
  const m = new Model(800);
  const silver = facade("#c6ccd0", "#aeb8bf", {
    pane: 1.3,
    storey: 1.8,
    band: 0.06,
    pier: 0.06,
    depth: 0.02,
  });
  const blue = facade("#5b87b0", "#2f6da6", {
    pane: 1.5,
    storey: 1.8,
    band: 0.04,
    pier: 0.04,
    depth: 0.02,
  });
  const rooms = facade("#c7b592", "#29343d", {
    pane: 3.1,
    storey: 3.6,
    band: 0.24,
    pier: 0.14,
    depth: 1,
  });
  const tops = [82.8, 115.2, 147.6];
  const { turn } = facing(rings[0], 311);
  // The last storey of each tier is not closed yet.
  const site = paint("#b7a27e", 0.05);
  rings.forEach((ring, i) => {
    const y0 = i ? tops[i - 1] : DEEP;
    const y1 = tops[i];
    m.solid(ring, y0, y1, rooms, ROOF);
    const [cx, cz] = [0, 1].map(
      (k) => ring.reduce((s, p) => s + p[k], 0) / ring.length,
    );
    const own = ring.map((p): Point => [p[0] - cx, p[1] - cz]);
    const f = new Faces();
    for (const heading of [311, 41, 131, 221]) {
      const { turn: t, w, d } = facing(own, heading);
      m.at(cx, 0, cz, t, () =>
        m.at(0, 0, d / 2, 0, () => {
          const a = w / 2;
          const base = i ? y0 : 3.6;
          for (const e of [1, -1]) {
            slat(
              f,
              [Math.min(e * a, e * (a - 3)), Math.max(e * a, e * (a - 3))],
              [base, y1 + 1.2],
              [-3, 0.35],
            );
          }
          f.into(m, silver);
          slat(f, [-4.8, 3.8], [base, y1 + (i > 1 ? 1.2 : 0)], [-1, 0.45]);
          for (const x of [-8.2, 7])
            slat(f, [x - 0.7, x + 0.7], [base, y1 - 3.6], [-1, 0.3]);
          f.into(m, blue);
          slat(f, [-a + 3, -4.8], [y1 - 1, y1 + 0.6], [-1, 0.3]);
          slat(f, [3.8, a - 3], [y1 - 1, y1 + 0.6], [-1, 0.3]);
          f.into(m, site);
          // Small open vents, two by two, in the glass of the middle.
          m.fine = true;
          for (const y of every(base + 5, y1 - 4, 3.6))
            for (const x of [-2.6, 0.9])
              slat(f, [x, x + 0.9], [y, y + 0.9], [0.45, 0.56]);
          f.into(m, paint("#dfe7ec", 0.2));
          m.fine = false;
        }),
      );
    }
  });
  const last = rings[2];
  const [x, z] = [0, 1].map(
    (k) => last.reduce((s, p) => s + p[k], 0) / last.length,
  );
  m.box([x, 147.6, z], [13, 3.6, 9], silver, turn);
  return finish(m, 0);
}

/** MBL Signature, 130 m: a site glazed from below, round at the lake corner. */
export function mblSignature(ring: Point[]) {
  const m = new Model(800);
  const heading = 220;
  const { turn } = facing(ring, heading);
  const storey = 3.45;
  const low = storey * 6;
  const clad = low + storey * 20;
  const roof = low + storey * 30;
  const [w, d] = [29, 30];
  const [a, b] = [w / 2, d / 2];
  const white = paint("#e2e0da", 0.25);
  const under = paint("#85827b");
  const glass = facade("#c3cdd2", "#4f7f9c", {
    pane: 1.5,
    storey,
    band: 0.12,
    pier: 0.05,
    depth: 0.06,
  });
  const dark = facade("#4b5763", "#22384f", {
    pane: 2.6,
    storey,
    band: 0.08,
    pier: 0.08,
    depth: 0.05,
  });
  // Quarter circles at the corners towards the lake and the street.
  const plan = (out: number): Point[] => {
    const r = 10 + out;
    const arc = (s: number) =>
      Array.from({ length: 9 }, (_, i): Point => {
        const u = (i / 8) * (Math.PI / 2);
        return [s * (a - 10 + Math.cos(u) * r), s * (b - 10 + Math.sin(u) * r)];
      });
    return [...arc(1), [-a - out, b + out], ...arc(-1), [a + out, -b - out]];
  };
  m.at(0, 0, 0, turn, () => {
    bareStoreys(m, plan(-1), every(-0.4, low - 4, 4.1), 4.1, { apart: 6 });
    m.solid(plan(-0.6), low, clad, glass, ROOF);
    bareStoreys(m, plan(-0.5), every(clad, roof - 1, storey), storey, {
      apart: 6,
    });
    const floors = every(low, roof, storey);
    const f = new Faces();
    const g = new Faces();
    const p = plan(0.9);
    const reach = [...p, p[0]].reverse();
    for (const y of floors) {
      f.band(reach, y - 0.35, y + 0.12);
      if (y < clad) g.band(reach, y + 0.12, y + 1.05);
    }
    f.into(m, white);
    m.fine = true;
    for (const y of floors) m.plate({ y: y - 0.36, p }, under);
    g.into(m, RAIL);
    m.fine = false;
    for (const s of [0, Math.PI])
      side(m, s, b + 0.95, () => {
        slat(f, [-a, -a + 3.4], [low, clad + storey * 3], [-1.6, 0]);
        f.into(m, dark);
        for (const x of [-a + 3.7, -a + 9, -a + 14.4])
          slat(f, [x - 0.3, x + 0.3], [low, clad + storey * 2], [-1.4, 0.05]);
        f.into(m, white);
      });
    side(m, Math.PI / 2, a + 0.95, () => {
      for (const x of [b - 2, b - 7.6, b - 13.2])
        slat(f, [x - 0.3, x + 0.3], [low, clad + storey * 2], [-1.4, 0.05]);
      f.into(m, white);
    });
  });
  return finish(m, 0);
}
