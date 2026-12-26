// The towers of Clusters P, Q and E in Jumeirah Lakes Towers: Armada 1 to 3
// and Saba 1 to 3. Heights: CTBUH; bays after photographs.
import {
  every,
  facade,
  louvres,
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
  knots,
  name,
  side,
  wall,
} from "./jlt-kit";
import {
  centred,
  guards,
  hoops,
  pane,
  RAIL,
  ROOF,
  shelf,
  slat,
  soften,
  stack,
  walk,
} from "./jlt-towers-kit";
import type { Point } from "./kit";

/** How far the glass sail stands out from the ribs beside it, by height. */
const SAIL: Point[] = [
  [DEEP, 6.4],
  [0, 6.8],
  [20, 8.2],
  [44, 9],
  [72, 9],
  [96, 7.9],
  [118, 5.9],
  [135, 3.6],
  [147, 1.2],
];

/** One Armada tower: a glass sail on one side, white ribbons on the other. */
function armada(m: Model, ring: Point[], heading: number) {
  const [[x, z], own] = centred(ring);
  const { turn, w, d } = facing(own, heading);
  const white = paint("#e6e8e8", 0.28);
  const grey = paint("#aeb4b6", 0.1);
  const storey = 3.9;
  const roof = storey * 38.4;
  const half = w / 2;
  const far = d / 2;
  /** The ribs at the foot of the sail. */
  const rib = far - 9;
  const ribbon = facade("#dfe3e4", "#2b7089", {
    pane: 1.5,
    storey,
    band: 0.5,
    pier: 0.02,
    depth: 0.05,
  });
  const grid = facade("#dfe1e1", "#2a3a44", {
    pane: 3.3,
    storey,
    band: 0.2,
    pier: 0.13,
    depth: 1.5,
  });
  const glass = facade("#9fb7bd", "#1f5a6c", {
    pane: 1.45,
    storey: storey / 3,
    band: 0.12,
    pier: 0.03,
    depth: 0.03,
  });
  const slats = louvres("#8fa3aa", 3, 0.42, 0.4);
  const tan = louvres("#c9bfa6", 1.2, 0.5);
  const sign = [storey * 21, storey * 22.7];
  m.at(x, 0, z, turn, () => {
    m.solid(
      [
        [-half, -far],
        [half, -far],
        [half, rib],
        [-half, rib],
      ],
      DEEP,
      roof,
      ribbon,
      ROOF,
    );
    const rows = [
      DEEP,
      8,
      20,
      32,
      44,
      58,
      72,
      84,
      96,
      108,
      118,
      127,
      135,
      141,
      147,
    ];
    m.sheet(
      1,
      rows.length - 1,
      (u, v): Vec => {
        const y = rows[Math.round(v * (rows.length - 1))];
        return [(u - 0.5) * (w - 1), y, rib + knots(SAIL, y)];
      },
      glass,
    );
    const top = new Faces();
    top.quad(
      [-half, 147, rib + 1.2],
      [half, 147, rib + 1.2],
      [half, 147, rib - 1],
      [-half, 147, rib - 1],
    );
    top.into(m, ROOF);
    const ledges = new Faces();
    const trim = new Faces();
    // Dark ledges over the sail, one for every second storey.
    side(m, 0, rib, () => {
      for (const y of every(storey * 2, 146, storey * 2)) {
        const out = knots(SAIL, y);
        ledges.slab(
          boxy(
            -half - 0.5,
            half + 0.5,
            1.3 + out - Math.max(out - 1, 0),
            Math.max(out - 1, 0),
          ),
          y - 0.35,
          y,
          true,
        );
      }
      ledges.into(m, grey, paint("#6d7376"));
      const out = knots(SAIL, sign[0]) + 0.35;
      pane(m, -half + 0.5, half - 0.5, sign[0], sign[1], out, tan);
    });
    for (const s of [1, -1])
      side(m, (s * Math.PI) / 2, half, () => {
        // On the right flank the sail lies to the left, on the left one to the right.
        const flat = (a: number, b: number): Point =>
          s > 0 ? [-b, -a] : [a, b];
        const [c0, c1] = flat(-far + 8, rib - 3.6);
        pane(m, c0, c1, 0, roof, 0.06, grid);
        const [g0, g1] = flat(rib - 3, rib - 0.6);
        pane(m, g0, g1, 0, roof, 0.08, glass);
        const [b0, b1] = flat(-far, -far + 8);
        pane(m, b0, b1, sign[0], sign[1], 0.1, tan);
        // The cheek of the sail.
        for (let i = 0; i + 1 < rows.length; i++) {
          const [p, q] = [knots(SAIL, rows[i]), knots(SAIL, rows[i + 1])];
          const [e0, e1] = [rows[i], rows[i + 1]];
          if (s > 0)
            trim.quad(
              [-rib - p, e0, -0.5],
              [-rib, e0, -0.5],
              [-rib, e1, -0.5],
              [-rib - q, e1, -0.5],
            );
          else
            trim.quad(
              [rib, e0, -0.5],
              [rib + p, e0, -0.5],
              [rib + q, e1, -0.5],
              [rib, e1, -0.5],
            );
        }
        trim.into(m, glass);
        // Two ribs that end in a pointed horn.
        for (const [p, q] of [
          [rib - 3.7, rib - 3],
          [rib - 0.6, rib + 0.1],
        ]) {
          const [x0, x1] = flat(p, q);
          slat(trim, [x0, x1], [DEEP, roof + 1.5], [-0.4, 0.45]);
        }
        const [h0, h1] = flat(rib - 3.7, rib + 0.1);
        const tip = s > 0 ? h0 + 1.1 : h1 - 1.1;
        for (const k of [0.45, -0.7]) {
          trim.quad(
            [h0, roof, k],
            [h1, roof, k],
            [tip + 0.2, 167, k],
            [tip - 0.2, 167, k],
          );
          if (k < 0)
            trim.quad(
              [h1, roof, k],
              [h0, roof, k],
              [tip - 0.2, 167, k],
              [tip + 0.2, 167, k],
            );
        }
        trim.quad(
          [h1, roof, 0.45],
          [h1, roof, -0.7],
          [tip + 0.2, 167, -0.7],
          [tip + 0.2, 167, 0.45],
        );
        trim.quad(
          [h0, roof, -0.7],
          [h0, roof, 0.45],
          [tip - 0.2, 167, 0.45],
          [tip - 0.2, 167, -0.7],
        );
        trim.into(m, white, white);
        m.fine = true;
        const rails = new Faces();
        guards(
          rails,
          [
            [c0, 0.12],
            [c1, 0.12],
          ],
          every(storey, roof - 3, storey),
          0,
          1,
        );
        rails.into(m, metal("#5d8a96"));
        m.fine = false;
      });
    // Ribbon side: two sunken strips between white fins, a pair of horns above.
    side(m, Math.PI, far, () => {
      for (const e of [1, -1]) {
        const k = e * w * 0.185;
        pane(m, k - 1.5, k + 1.5, 0, roof, 0.07, slats);
        for (const p of [-1.9, 1.5])
          slat(trim, [k + p, k + p + 0.4], [DEEP, roof + 1], [-0.2, 0.9]);
        for (const p of [-1.9, 1.5]) {
          const [x0, x1] = [k + p, k + p + 0.4];
          for (const [xx, out] of [
            [x1, 1],
            [x0, -1],
          ]) {
            const [a, b, c]: Vec[] = [
              [xx, roof, 0.9],
              [xx, roof, -4.6],
              [xx, 166, 0.2],
            ];
            if (out > 0) trim.quad(a, b, c, c);
            else trim.quad(b, a, c, c);
          }
          trim.quad(
            [x0, roof, 0.9],
            [x1, roof, 0.9],
            [x1, 166, 0.2],
            [x0, 166, 0.2],
          );
          trim.quad(
            [x1, roof, -4.6],
            [x0, roof, -4.6],
            [x0, 166, 0.2],
            [x1, 166, 0.2],
          );
        }
        for (const y of [roof + 4, roof + 8])
          slat(trim, [k - 1.5, k + 1.5], [y, y + 0.35], [-1.6, -0.9]);
      }
      trim.into(m, white, white);
      pane(m, -half, half, sign[0], sign[1], 0.12, tan);
    });
    m.solid(rect(w - 8, 12), roof, roof + 4, grey, ROOF);
  });
  const letters: [Vec, number][] = [];
  const y = (sign[0] + sign[1]) / 2;
  for (const [a, out, along] of [
    [Math.PI / 2, half + 0.4, 1.4],
    [-Math.PI / 2, half + 0.4, 1.4],
    [Math.PI, far + 1.1, 0],
  ]) {
    const t = turn + a;
    // Local x of the flank towards its middle bays.
    const dx = a > 3 ? 0 : a > 0 ? along : -along;
    letters.push([
      [
        x + Math.sin(t) * out + Math.cos(t) * dx,
        y,
        z + Math.cos(t) * out - Math.sin(t) * dx,
      ],
      t,
    ]);
  }
  return letters;
}

/** Armada Towers 1 to 3 around one deck: roofs at 150 m, horns to 167 m. */
export function armadaTowers(...rings: Point[][]) {
  const m = new Model(800);
  const signs = [130, 220, 37].flatMap((heading, i) =>
    armada(m, rings[i], heading),
  );
  return finish(m, 0, name("armada", 12.5, "#1d2c66", signs));
}

/** Saba Tower 1, 150 m: blue glass in white hoops under a quarter vault. */
export function sabaTower1(ring: Point[]) {
  const { turn, w, d } = facing(ring, 308);
  const m = new Model(700);
  const white = paint("#ebebe8", 0.3);
  const storey = 3.85;
  const [a, b] = [w / 2, d / 2];
  const crest = -b + 10;
  const deep = b - crest;
  /** Height of the vault at z metres from the middle. */
  const vault = (z: number) =>
    118 + 32 * Math.sqrt(Math.max(1 - ((z - crest) / deep) ** 2, 0));
  const sky = facade("#7fb1d8", "#2c7cc4", {
    pane: 1.5,
    storey: storey / 2,
    band: 0.03,
    pier: 0.03,
    depth: 0.02,
  });
  const bands = facade("#e8e8e5", "#235f9c", {
    pane: 1.5,
    storey,
    band: 0.36,
    pier: 0.02,
    depth: 0.12,
  });
  const dark = facade("#24394d", "#1b3f63", {
    pane: 1.4,
    storey,
    band: 0.08,
    pier: 0.04,
    depth: 0.03,
  });
  // Storeys that are banded; between them plain glass bulges a little.
  const banded = [
    [0, 5],
    [11, 15],
    [21, 25],
  ].map(([p, q]) => [p * storey, q * storey]);
  const plain = [
    [5, 11],
    [15, 21],
    [25, 28],
  ].map(([p, q]) => [p * storey, q * storey]);
  const low = b - 0.9;
  // Body behind all facings; the vault closes it towards the front.
  m.solid(
    [
      [-a + 0.5, -b],
      [a - 0.5, -b],
      [a - 0.5, crest],
      [-a + 0.5, crest],
    ],
    DEEP,
    142,
    dark,
    ROOF,
  );
  m.solid(
    [
      [-a + 0.9, crest],
      [a - 0.9, crest],
      [a - 0.9, low],
      [-a + 0.9, low],
    ],
    DEEP,
    118,
    sky,
    ROOF,
  );
  const steps = 10;
  m.sheet(
    1,
    steps,
    (u, v): Vec => {
      const z = b - deep * v;
      return [(u - 0.5) * (w - 1.4), vault(z) - 0.3, z];
    },
    sky,
    [w, 40],
  );
  const stone = new Faces();
  side(m, 0, b, () => {
    for (const e of [1, -1]) {
      const [p, q] = e > 0 ? [a - 2.4, a] : [-a, 2.4 - a];
      slat(stone, [p, q], [DEEP, 118], [-1, 0]);
      for (const [y0, y1] of [...banded, [28 * storey, 143]])
        slat(
          stone,
          [e * 7.4 - 0.7, e * 7.4 + 0.7],
          [y0, y1 + 0.9],
          [y1 > 120 ? -13 : -0.8, 0.1],
        );
      const [x0, x1] = e > 0 ? [8, a - 2] : [2 - a, -8];
      for (const [y0, y1] of [...banded, [28 * storey, 118]])
        pane(m, x0, x1, y0, y1, -0.25, bands);
    }
    slat(stone, [-8.1, 8.1], [143, 145.5], [-13, 0.1]);
    pane(m, -6.8, 6.8, 28 * storey, 143.1, -0.5, sky);
    for (const [y0, y1] of plain) {
      // Glass that curves back into dark slots at both ends.
      const bulge: Point[] = [
        [-a + 2.6, -2.6],
        [-a + 3.4, -1],
        [-a + 5.4, -0.3],
        [a - 5.4, -0.3],
        [a - 3.4, -1],
        [a - 2.6, -2.6],
      ];
      if (y0 < 25 * storey) wall(m, bulge, y0, y1, sky);
      stone.band(
        [
          [-a + 2, 0],
          [a - 2, 0],
        ],
        y1 - 0.2,
        y1 + 0.9,
      );
    }
    stone.into(m, white, white);
    // Bowed dark sun sails across the middle of the banded storeys.
    m.fine = true;
    const sails = new Faces();
    for (const y of [1, 2, 3, 4, 12, 13, 14, 15, 22, 23, 24, 25, 28, 29].map(
      (k) => k * storey,
    )) {
      const path = Array.from({ length: 7 }, (_, i): Point => {
        const t = i / 6;
        return [-6.4 + 12.8 * t, 0.3 + Math.sin(t * Math.PI) * 1.5];
      });
      sails.slab(path, y - 0.25, y + 0.1, true);
    }
    sails.into(m, metal("#4b545b"));
    m.fine = false;
  });
  for (const s of [1, -1])
    side(m, (s * Math.PI) / 2, a, () => {
      // x runs so that the front lies on the left (s = 1) or on the right.
      const at = (z: number) => -s * z;
      const span = (z0: number, z1: number): Point =>
        s > 0 ? [at(z1), at(z0)] : [at(z0), at(z1)];
      const inner: Point = span(crest + 1.4, b - 2.2);
      for (const [y0, y1] of banded)
        pane(m, inner[0], inner[1], y0, y1, -0.3, bands);
      for (const [y0, y1] of plain)
        pane(m, inner[0], inner[1], y0, y1, -0.9, dark);
      // Banded glass up into the arch, in upright strips.
      const n = 8;
      const strips = new Faces();
      for (let i = 0; i < n; i++) {
        const z0 = crest + 1.4 + ((deep - 3) * i) / n;
        const z1 = crest + 1.4 + ((deep - 3) * (i + 1)) / n;
        const [x0, x1] = span(z0, z1);
        const [h0, h1] =
          s > 0 ? [vault(z1), vault(z0)] : [vault(z0), vault(z1)];
        strips.quad(
          [x0, 28 * storey, -0.3],
          [x1, 28 * storey, -0.3],
          [x1, h1 - 1, -0.3],
          [x0, h0 - 1, -0.3],
        );
      }
      strips.into(m, bands);
      const [p0, p1] = span(b - 2.4, b);
      slat(stone, [p0, p1], [DEEP, 118], [-1, 0]);
      const [q0, q1] = span(crest - 0.3, crest + 1.5);
      slat(stone, [q0, q1], [DEEP, 150], [-1, 0.1]);
      // The foot of the inner pier sweeps outwards.
      const sweep = [DEEP, 0, 6, 12, 19, 27];
      for (let i = 0; i + 1 < sweep.length; i++) {
        const wide = (y: number) => 7.5 * Math.max(1 - y / 27, 0) ** 2.2;
        const [y0, y1] = [sweep[i], sweep[i + 1]];
        const [c0] = [crest - 0.3];
        const [u0, v0] = span(c0 - wide(y0), c0);
        const [u1, v1] = span(c0 - wide(y1), c0);
        stone.quad([u0, y0, 0.1], [v0, y0, 0.1], [v1, y1, 0.1], [u1, y1, 0.1]);
      }
      for (const [, y1] of [...plain, [0, 28 * storey]]) {
        slat(stone, inner, [y1 - 0.3, y1 + 0.9], [-0.9, 0]);
      }
      // The rim of the vault.
      const rim = 12;
      for (let i = 0; i < rim; i++) {
        const [z0, z1] = [b - (deep * i) / rim, b - (deep * (i + 1)) / rim];
        const [h0, h1] = [vault(z0), vault(z1)];
        const [x0, x1] = [at(z0), at(z1)];
        const face: Vec[] = [
          [x0, h0 - 1.7, 0],
          [x1, h1 - 1.7, 0],
          [x1, h1, 0],
          [x0, h0, 0],
        ];
        if (s < 0) face.reverse();
        stone.quad(face[0], face[1], face[2], face[3]);
        const over: Vec[] = [
          [x0, h0, 0],
          [x1, h1, 0],
          [x1, h1, -1.2],
          [x0, h0, -1.2],
        ];
        if (s < 0) over.reverse();
        stone.quad(over[0], over[1], over[2], over[3]);
      }
      stone.into(m, white, white);
      m.fine = true;
      const fins = new Faces();
      const [f0, f1] = span(-b, crest - 0.8);
      for (const y of every(storey * 2, 141, storey))
        fins.slab(boxy(f0, f1, 1, 0), y - 0.2, y + 0.1, true);
      fins.into(m, metal("#3f4c56"));
      m.fine = false;
    });
  m.fine = true;
  side(m, Math.PI, b, () => {
    const fins = new Faces();
    for (const y of every(storey * 2, 141, storey))
      fins.slab(boxy(-a, a, 1, 0), y - 0.2, y + 0.1, true);
    fins.into(m, metal("#3f4c56"));
  });
  m.fine = false;
  m.box([0, 141, -b + 4.5], [14, 4.6, 6], white);
  side(m, 0, b, () => entrance(m, 10, 5.4, white));
  return finish(
    m,
    turn,
    name("SABA 1", 7, "#4a3b3f", [[[-a + 1.2, 25, b + 0.1], 0]], {
      down: true,
      reach: 500,
    }),
  );
}

/** Saba Towers 2 and 3: round white balconies, blue glass, a ribbed pier. */
function sabaTwin(m: Model, ring: Point[], corner: number, mirrored: boolean) {
  const path = walk(ring, corner, mirrored);
  const white = paint("#edece8", 0.28);
  const under = paint("#8f9497");
  const storey = 3.86;
  const roof = 146;
  const blue = facade("#31577f", "#16406f", {
    pane: 1.3,
    storey: storey / 2,
    band: 0.05,
    pier: 0.05,
    depth: 0.02,
  });
  const ribbon = facade("#40546b", "#14263a", {
    pane: 1.5,
    storey,
    band: 0.05,
    pier: 0.03,
    depth: 0.03,
  });
  const grid = facade("#e9e8e4", "#34424d", {
    pane: 2.7,
    storey,
    band: 0.36,
    pier: 0.24,
    depth: 1.2,
  });
  m.solid(ring, DEEP, roof - 1, blue, ROOF);
  // Lengths of the sides: front, round part, cluster side, lake side, far side.
  const [front, inside, lake, away] = mirrored
    ? [27.4, 63.9, 107.6, 136.6]
    : [20.1, 59.2, 99.3, 130.8];
  const floors = every(storey, roof - 3, storey);
  const gap = storey * 23;
  const slabs = new Faces();
  const rails = new Faces();
  const upper = floors.filter((y) => y > storey * 6.5 && Math.abs(y - gap) > 1);
  const round = shelf(path, front - 5, inside - 11.5, 1.7, 0.3);
  hoops(m, round, upper, [0.35, 0.95], white, under, null);
  guards(rails, path(front - 5, inside - 11.5, 1.6), upper, 0.95, 1.35);
  const foot = floors.filter((y) => y < storey * 6.5);
  hoops(
    m,
    shelf(path, front - 9, inside - 5.4, 2, 0.3),
    foot,
    [0.4, 1.05],
    white,
    under,
    null,
  );
  guards(rails, path(front - 9, inside - 5.4, 1.9), foot, 1.05, 1.5);
  const box = shelf(path, 3.4, 8.2, 2.2, 0.3);
  stack(
    slabs,
    box,
    floors.filter((y) => Math.abs(y - gap) > 1),
    0.4,
    0.8,
  );
  guards(rails, path(3.4, 8.2, 2.1), floors, 0.8, 1.2);
  // Thin slabs keep the round part white from far away.
  slabs.into(m, white, under);
  m.fine = true;
  rails.into(m, RAIL);
  m.fine = false;
  // Pier of five ribs beside the round part, higher than the roof.
  const pier = new Faces();
  for (const k of [0, 1, 2, 3, 4]) {
    const s0 = inside - 5.4 + k * 1.1;
    pier.band(shelf(path, s0, s0 + 0.62, 1.1, 0.2), DEEP, roof + 4.4);
  }
  pier.band(path(inside - 5.4, inside, 0.5), DEEP, roof + 4.2);
  const cap = shelf(path, inside - 5.4, inside, 1.1, 5);
  pier.slab(cap, roof + 4.2, roof + 4.4, true);
  pier.band([cap[cap.length - 1], cap[0]], roof - 1, roof + 4.4);
  pier.into(m, white, white);
  // The side away from the cluster: dark ribbons and two white grids.
  const strip = (
    s0: number,
    s1: number,
    y0: number,
    y1: number,
    look: typeof blue,
    out = 0.08,
  ) => new Faces().band(path(s0, s1, out), y0, y1).into(m, look);
  strip(lake + 1, lake + 5, 0, roof - 1, grid);
  strip(lake + 9, lake + 14.5, 0, roof - 1, grid);
  strip(lake + 14.8, away - 3.2, 0, roof - 1, ribbon);
  strip(away - 3, away - 0.2, 0, roof - 1, grid);
  strip(inside + 0.4, lake - 0.4, storey * 2, roof - 2, ribbon);
  for (const [s0, s1] of [
    [lake + 0.4, away - 3],
    [inside + 1, lake - 0.4],
  ])
    strip(s0, s1, gap - 0.4, gap + 2.2, louvres("#c4b9a4", 1.2, 0.45), 0.25);
  m.fine = true;
  const side1 = floors.filter((y) => Math.abs(y - gap) > 1);
  for (const [s0, s1] of [
    [lake + 1, lake + 5],
    [lake + 9, lake + 14.5],
    [away - 3, away - 0.2],
  ]) {
    stack(slabs, shelf(path, s0, s1, 0.7, 0), side1, 0.3, 0.75);
    guards(rails, path(s0, s1, 0.65), side1, 0.75, 1.15);
  }
  slabs.into(m, white, under);
  rails.into(m, RAIL);
  m.fine = false;
  // White eaves over the far side and stepped rings over the round part.
  const eaves = new Faces();
  eaves.slab(shelf(path, lake, away, 1.5, 3), roof - 4.4, roof - 0.6, true);
  eaves.slab(
    shelf(path, front - 5, inside - 6, 0.9, 8),
    roof - 2.6,
    roof + 0.2,
    true,
  );
  eaves.slab(
    shelf(path, front - 3, inside - 8, -0.4, 8),
    roof + 0.2,
    roof + 2.2,
    true,
  );
  eaves.into(m, white, under);
  const [mid] = centred(ring);
  m.box([mid[0], roof - 1, mid[1]], [11, 4.2, 9], paint("#c5c9cb"), 0.7);
  const at = path(inside - 2.8, inside - 2.6, 1.3)[0];
  const [p, q] = path(inside - 4, inside - 1);
  const t = Math.atan2(-(q[1] - p[1]), q[0] - p[0]);
  return [[at[0], 62, at[1]] as Vec, t] as [Vec, number];
}

/** Saba Towers 2 and 3, 150 m: mirrored twins on both sides of one deck. */
export function sabaTowers(...rings: Point[][]) {
  const m = new Model(800);
  const [east, west] = rings;
  const [first, second] = [soften(east), soften(west)];
  const corner = (ring: Point[], x: number, z: number) => {
    let best = 0;
    ring.forEach((p, i) => {
      if (p[0] * x + p[1] * z > ring[best][0] * x + ring[best][1] * z) best = i;
    });
    return best;
  };
  const signs = [
    // From the northern corner of Saba 2 and the western one of Saba 3.
    sabaTwin(m, first, corner(first, 0.1, -1), false),
    sabaTwin(m, second, corner(second, -1, 0.1), true),
  ];
  return finish(
    m,
    0,
    name("SABA 2", 9, "#3a3d42", [signs[0]], { down: true, reach: 700 }),
    name("SABA 3", 9, "#3a3d42", [signs[1]], { down: true, reach: 700 }),
  );
}
