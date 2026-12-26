// The eastern shore below Dubai Marina Towers: Marinascape with its three
// towers, Ariyana, Bunyan, the northern Diamonds, the Marina hotel apartments,
// Trident Bayside and Time Place.
import { facade, grow, lamp, metal, paint, type Vec } from "./coat";
import { boxy, Faces, panel, wall } from "./jlt-kit";
import type { Point } from "./kit";
import {
  balconies,
  block,
  body,
  decked,
  fit,
  floors,
  from,
  ledge,
  looks,
  middle,
  on,
  type Side,
  type Strip,
  shop,
  sides,
  swell,
  type Tower,
} from "./marina-north-kit";

const ARIYANA_BASE: Point[] = [
  [860.5, -524.7],
  [842, -504.4],
  [857.3, -490.7],
  [883.4, -519.4],
];

/**
 * Ariyana Tower: a tan portal round blue glass towards the south-west, and
 * behind it a lower bow of glass and balconies towards Sheikh Zayed Road.
 */
export const ariyana: Tower = (m, signs) => {
  const F = 3.55;
  const top = 124;
  const tan = paint("#c7ad85", 0.18);
  const { glass, deep, punch } = looks(F);
  const navy = glass("#22395c", "#4c5b70", 1.6, 0.07);
  const open = deep("#c7ad85", "#2a2723", 0.3, 4.4, 0.05);
  const window = punch("#c7ad85", "#31455a", 3.1, 0.42, 0.52);
  const frame: Point[] = [
    [887.6, -528],
    [859, -553.6],
    [843.9, -539.6],
    [874, -512.6],
  ];
  const broad: Strip[] = [
    { w: 0.1, f: open, z: -0.4 },
    { w: 0.17, f: window },
    { w: 0.4, f: navy, z: -1.6, bow: 1.9 },
    { w: 0.17, f: window },
    { w: 0.1, f: open, z: -0.4 },
  ];
  const narrow: Strip[] = [
    { w: 0.1, f: tan },
    { w: 0.8, f: open, z: -0.4 },
    { w: 0.1, f: tan },
  ];
  // The portal fills the front nine metres, the bow the rest of the plan.
  const [p, q]: Point[] = [
    [880, -519.4],
    [850.5, -545.8],
  ];
  const portal: Point[] = [p, q, frame[2], frame[3]];
  body(
    m,
    portal,
    0,
    top - 8,
    [[{ w: 1, f: tan }], narrow, broad, narrow],
    tan,
    tan,
    42,
  );
  const bow = Array.from({ length: 13 }, (_, i): Point => {
    const t = i / 12;
    const out = 11.6 * (1 - Math.abs(2 * t - 1) ** 3);
    return [
      p[0] + (q[0] - p[0]) * t + 0.667 * out,
      p[1] + (q[1] - p[1]) * t - 0.745 * out,
    ];
  });
  const roof = top - 11;
  wall(m, bow.slice(0, 5), 5, roof, open);
  wall(m, bow.slice(4, 9), 5, roof + 1.4, navy);
  wall(m, bow.slice(8), 5, roof, open);
  m.plate({ y: roof, p: bow }, tan);
  m.fine = true;
  const [slabs, rails] = [new Faces(), new Faces()];
  for (const part of [bow.slice(0, 5), bow.slice(8)])
    balconies(
      slabs,
      rails,
      [part[0], ...part.map(([x, z]): Point => [x + 1, z - 1.1]), part[4]],
      floors(6, F, 30, 0),
    );
  slabs.into(m, tan);
  rails.into(m, metal("#8c979c", 0.05));
  m.fine = false;
  for (const [k, s] of from(portal, 42).entries()) {
    if (!k) continue;
    decked(
      m,
      s,
      k % 2 ? narrow : broad,
      k % 2 ? [1] : [0, 4],
      floors(6, F, 31, 0),
      1.3,
      tan,
      metal("#8c979c", 0.05),
    );
    if (k === 2)
      on(m, s, () => {
        // The portal closes above the glass.
        m.box([0, top - 8, -4.4], [s.w, 9, 8.8], tan);
        const f = new Faces();
        block(f, [-s.w * 0.24, s.w * 0.24], [top - 11, top - 8], [-1.4, 0.05]);
        f.into(m, tan);
      });
  }
  const [north] = from(portal, 310);
  on(m, north, () => m.box([0.4, top, -4], [7, 4.4, 7], tan));
  // Showrooms at street level and a two-storey hall behind.
  m.solid(grow(frame, 1), 0, 5.6, shop("#3a3732", "#4a5a60"), tan);
  ledge(m, grow(frame, 1), 5.4, 0.9, 0.4, tan);
  const hall = paint("#a5835c", 0.2);
  m.solid(ARIYANA_BASE, 0, 12, hall, paint("#9c8a70"));
  for (const s of from(ARIYANA_BASE, 222))
    on(m, s, () => {
      panel(m, -s.w / 2 + 1, s.w / 2 - 1, 0.1, 4.6, 0.05, shop());
      panel(
        m,
        -s.w / 2 + 2,
        s.w / 2 - 2,
        6.6,
        10.4,
        0.05,
        facade("#a5835c", "#3a3129", {
          pane: 3.4,
          storey: 3.8,
          band: 0.06,
          pier: 0.4,
          depth: 0.5,
        }),
      );
    });
  signs.push(["ARIYANA TOWER", 9, "#5d4a30", from(frame, 222)[0], 0, 6.4, 1.3]);
};

const BUNYAN: Point[] = [
  [782.3, -469.9],
  [801, -452],
  [826.8, -478.8],
  [808.1, -496.7],
];
const BUNYAN_BASE: Point[] = [
  [780.8, -437.3],
  [797.9, -455],
  [788.1, -464.3],
  [779.7, -455.5],
  [771.9, -463],
  [763.2, -454],
];

/** Bunyan Tower, 93 m: white slabs all round, a lattice roof on one corner. */
export const bunyan: Tower = (m, signs) => {
  const F = 3.7;
  const foot = 7.4;
  const top = 85;
  const cream = paint("#d5c9b2", 0.18);
  const { deep, punch } = looks(F);
  const open = deep("#dcd3c0", "#2b3136", 0.3, 4.6, 0.04);
  const window = punch("#d2c4a9", "#2f5069", 3.2, 0.5, 0.5);
  const broad: Strip[] = [
    { w: 0.2, f: window },
    { w: 0.8, f: open },
  ];
  const narrow: Strip[] = [
    { w: 0.68, f: window },
    { w: 0.32, f: open },
  ];
  body(m, BUNYAN, foot, top, [broad, narrow], cream, cream, 134);
  for (const [k, s] of from(BUNYAN, 134).entries())
    decked(
      m,
      s,
      k % 2 ? narrow : broad,
      [1],
      floors(foot, F, 21, 1),
      1.4,
      paint("#e1d9c7"),
      null,
    );
  m.solid(BUNYAN, 0, foot, shop("#5a5346", "#3f5964"), cream);
  ledge(m, BUNYAN, foot - 0.7, 1, 0.9, cream);
  // A blue box over the corner and an inclined grille along the roof edge.
  const [s] = from(BUNYAN, 134);
  on(m, s, () => {
    const h = s.w / 2;
    m.box([-h + 3.6, top, -3.6], [7.2, 7, 7.2], cream);
    panel(
      m,
      -h + 0.8,
      -h + 6.4,
      top + 1.6,
      top + 6.2,
      0.06,
      looks(2.3).glass("#24508a", "#c9c0ad", 1.4, 0.05),
    );
    const f = new Faces();
    for (let x = -h + 9; x <= h; x += 1.5) {
      m.bar(
        [
          [x, top + 0.4, 0.4],
          [x, top + 4.6, -4.4],
        ],
        0.11,
        paint("#e8e4d8", 0.3),
        4,
      );
      if (x + 1.5 > h) break;
    }
    for (const v of [0, 0.33, 0.66, 1])
      block(
        f,
        [-h + 9, h],
        [top + 0.4 + 4.2 * v, top + 0.6 + 4.2 * v],
        [0.3 - 4.8 * v, 0.5 - 4.8 * v],
      );
    f.into(m, paint("#e8e4d8", 0.3));
  });
  m.solid(BUNYAN_BASE, 0, 12.5, cream, paint("#b9ae99"));
  for (const q of sides(BUNYAN_BASE))
    if (q.w > 9)
      on(m, q, () =>
        panel(
          m,
          -q.w * 0.36,
          q.w * 0.36,
          6,
          10,
          0.05,
          facade("#d5c9b2", "#2b4d63", {
            pane: 2,
            storey: 4,
            band: 0.02,
            pier: 0.1,
            depth: 0.2,
          }),
        ),
      );
  signs.push(["BUNYAN TOWER", 8, "#574c3a", s, 0, 6.6, 1.2]);
};

const aluminium = paint("#d3d5d3", 0.18);
const sill = paint("#c2c5c4", 0.14);

/** Shop signs at the foot of the Diamonds, one board for every bay. */
function boards(m: Parameters<Tower>[0], s: Side, hue: string[], gap: number) {
  on(m, s, () => {
    const n = Math.max(2, Math.round(s.w / 7));
    const f = new Faces();
    panel(
      m,
      -s.w / 2 + 0.5,
      s.w / 2 - 0.5,
      0.1,
      3.5,
      0.1,
      shop("#3d4144", "#61777c"),
    );
    for (let i = 0; i < n; i++) {
      const x = -s.w / 2 + ((i + 0.5) * s.w) / n;
      const w = s.w / n / 2 - 0.3;
      if (Math.abs(x) > gap)
        panel(m, x - w, x + w, 3.6, 5.2, 0.3, lamp(hue[i % hue.length], 0.45));
      block(f, [x - w - 0.55, x - w - 0.05], [0, 5.6], [0, 0.35]);
    }
    f.into(m, aluminium);
  });
}

/** Marina Diamond with a swelling front of glass between stacked balconies. */
const bowed =
  (n: number, bowSide: Point[], plan: Point[], heading: number): Tower =>
  (m, signs) => {
    const F = 3.35;
    const foot = 5.8;
    const top = 5.8 + F * 19;
    const { glass, deep, punch } = looks(F);
    const blue = glass("#1f5f86", "#9fb4bd", 1.8, 0.12);
    const open = deep("#d0d2d0", "#6b6455", 0.36, 4, 0.12);
    const window = punch("#d3d5d3", "#2a6d84", 3.3, 0.5, 0.42);
    const face: Strip[] = [
      { w: 0.1, f: open },
      { w: 0.2, f: blue, z: -0.3 },
      { w: 0.4, f: open, z: 0.6 },
      { w: 0.2, f: blue, z: -0.3 },
      { w: 0.1, f: open },
    ];
    const [s] = from(bowSide, heading);
    on(m, s, () => {
      const f = new Faces();
      const slab = new Faces();
      const rail = new Faces();
      // The front swells by three metres; every stripe follows the curve.
      const at = (x: number) => 3.1 * (1 - ((2 * x) / s.w) ** 2);
      let x0 = -s.w / 2;
      face.forEach(({ w, f: look, z = 0 }, k) => {
        const x1 = x0 + w * s.w;
        const path = [0, 1, 2, 3, 4].map((i): Point => {
          const x = x0 + ((x1 - x0) * i) / 4;
          return [x, at(x) + z];
        });
        wall(m, path, foot, top, fit(look, x1 - x0));
        for (const e of [path[0], path[4]])
          f.quad(
            [e[0], foot, e[1] - 1.2],
            [e[0], foot, e[1]],
            [e[0], top, e[1]],
            [e[0], top, e[1] - 1.2],
          );
        if (k % 2 === 0) {
          m.fine = true;
          const out = path.map(
            ([x, v]): Point => [x, v + (k === 2 ? 0.9 : 1.5)],
          );
          for (const y of floors(foot, F, 19, k === 2 ? 0 : 1)) {
            slab.slab([path[0], ...out, path[4]], y - 0.45, y + 0.35, true, y);
            rail.band(out, y + 0.35, y + 1.05);
          }
          m.fine = false;
        }
        x0 = x1;
      });
      f.into(m, aluminium);
      m.fine = true;
      slab.into(m, sill, paint("#8d8f8d"));
      rail.into(m, metal("#4f86ad", 0.05));
      m.fine = false;
      // The parapet is a segment of a circle with a rail for the gondola.
      const rim = [-0.5, -0.25, 0, 0.25, 0.5].map(
        (t): Point => [t * s.w, at(t * s.w) + 0.4],
      );
      m.sheet(
        4,
        1,
        (u, v): Vec => {
          const [x, z] = rim[Math.round(u * 4)];
          return [x, top + v * (1.2 + 2.6 * (1 - (u * 2 - 1) ** 2)), z];
        },
        aluminium,
      );
      // Entrance under a rounded grey canopy with the name on it.
      f.slab(
        [[-6.4, 2], ...swell(-6.4, 6.4, 4.4, 1.4, 6), [6.4, 2]],
        4.1,
        5.7,
        true,
      );
      f.into(m, metal("#8f9496", 0.25));
      panel(m, -5.6, 5.6, 0, 4.1, 3.2, shop("#4d3b30", "#6e6150"));
    });
    const rest: Strip[] = [
      { w: 0.16, f: open, z: -0.4 },
      { w: 0.1, f: aluminium },
      { w: 0.5, f: window },
      { w: 0.1, f: aluminium },
      { w: 0.14, f: blue, z: -0.2 },
    ];
    body(
      m,
      plan,
      foot,
      top + 1.4,
      [[{ w: 1, f: aluminium }], rest, rest, rest],
      aluminium,
      paint("#a9aba9"),
      heading,
    );
    m.solid(plan, 0, foot, aluminium, aluminium);
    m.box(
      [middle(plan)[0], top + 1.4, middle(plan)[1]],
      [9, 3.2, 7],
      aluminium,
      s.turn,
    );
    for (const q of from(plan, heading).slice(1)) {
      decked(
        m,
        q,
        rest,
        [0],
        floors(foot, F, 19, 1),
        1.2,
        sill,
        metal("#4f86ad", 0.05),
      );
      boards(m, q, ["#c2262c", "#5b3a86", "#23272a", "#2d7a4a"], 0);
    }
    boards(m, s, ["#c2447e", "#4b3a86", "#1f1f22", "#c2262c"], 7);
    signs.push([`Marina Diamond ${n}`, 9.6, "#2c2e30", s, 0, 5, 6.1]);
  };

export const diamondFive = bowed(
  5,
  [
    [668.5, -383.5],
    [650.9, -364.3],
    [678.2, -339.6],
    [695.8, -358.7],
  ],
  [
    [668.5, -383.5],
    [650.9, -364.3],
    [678.2, -339.6],
    [695.8, -358.7],
  ],
  222,
);
export const diamondSix = bowed(
  6,
  [
    [603.7, -321.5],
    [592.6, -309.4],
    [620.6, -283.7],
    [631.8, -296.1],
  ],
  [
    [603.7, -321.5],
    [592.6, -309.4],
    [620.6, -283.7],
    [631.8, -296.1],
  ],
  42,
);

const THREE: Point[] = [
  [734.2, -435.2],
  [719.2, -417],
  [747.1, -394.2],
  [762.1, -412.4],
];

/** Marina Diamond 3: white fronts between corners of dark blue glass. */
export const diamondThree: Tower = (m, signs) => {
  const F = 3.35;
  const foot = 5.6;
  const top = 5.6 + F * 14;
  const { glass, deep, punch } = looks(F);
  const green = glass("#1f5a70", "#8d9d9c", 1.7, 0.14);
  const open = deep("#cdcfcb", "#5d5a50", 0.38, 4, 0.12);
  const window = punch("#cfd1cd", "#275a62", 3, 0.46, 0.44);
  const broad: Strip[] = [
    { w: 0.12, f: green },
    { w: 0.05, f: aluminium, z: 0.4 },
    { w: 0.12, f: green, z: 0.1 },
    { w: 0.42, f: window, z: 0.3 },
    { w: 0.12, f: green, z: 0.1 },
    { w: 0.05, f: aluminium, z: 0.4 },
    { w: 0.12, f: open, z: -0.3 },
  ];
  const narrow: Strip[] = [
    { w: 0.24, f: green },
    { w: 0.08, f: aluminium, z: 0.4 },
    { w: 0.36, f: open, z: -0.3 },
    { w: 0.08, f: aluminium, z: 0.4 },
    { w: 0.24, f: green },
  ];
  body(m, THREE, foot, top, [narrow, broad], aluminium, paint("#a4a7a4"), 309);
  for (const [k, s] of from(THREE, 309).entries()) {
    decked(
      m,
      s,
      k % 2 ? broad : narrow,
      k % 2 ? [6] : [2],
      floors(foot, F, 14, 1),
      1.1,
      sill,
      metal("#6b949a", 0.05),
    );
    on(m, s, () => {
      // The parapet rises a little along its length.
      const h = s.w / 2 + 0.3;
      const f = new Faces();
      f.quad(
        [-h, top - 0.4, 0.4],
        [h, top - 0.4, 0.4],
        [h, top + 2.8, 0.4],
        [-h, top + 1, 0.4],
      );
      f.quad(
        [-h, top - 0.4, -0.2],
        [-h, top + 1, -0.2],
        [h, top + 2.8, -0.2],
        [h, top - 0.4, -0.2],
      );
      f.quad(
        [-h, top + 1, 0.4],
        [h, top + 2.8, 0.4],
        [h, top + 2.8, -0.2],
        [-h, top + 1, -0.2],
      );
      f.into(m, aluminium);
    });
    boards(m, s, ["#23272a", "#c2262c", "#2d5f8a"], k ? 0 : 5);
  }
  m.solid(THREE, 0, foot, aluminium, aluminium);
  const [front] = from(THREE, 129);
  on(m, front, () => {
    const f = new Faces();
    f.slab(boxy(-5, 5, 3.6), 3.9, 5.5, true);
    f.into(m, metal("#8f9496", 0.25));
  });
  signs.push(["Marina Diamond 3", 9, "#2c2e30", front, 0, 4.7, 3.8]);
};

/** The low blocks beside Diamonds 3 and 5: three floors in white panels. */
export const annex: Tower = (m) => {
  const plan: Point[] = [
    [690.6, -364.2],
    [699, -373.7],
    [706.3, -367.4],
    [718.2, -381],
    [702.8, -394.3],
    [686.6, -376],
  ];
  m.solid(
    plan,
    0,
    13,
    facade("#d0d2d0", "#5c5a52", {
      pane: 4.6,
      storey: 4.2,
      band: 0.42,
      pier: 0.16,
      depth: 1.2,
    }),
    aluminium,
  );
  ledge(m, plan, 12.6, 1.2, 0.3, aluminium);
};
