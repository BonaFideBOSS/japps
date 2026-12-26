// Marina Wharf 1 and 2, pale twins under round glass crowns, and The Point
// next to them with its open dome.
import {
  dome,
  type Finish,
  facade,
  finned,
  louvres,
  type Model,
  metal,
  paint,
  turned,
  type Vec,
} from "./coat";
import type { Point } from "./kit";
import {
  type Bay,
  blank,
  boxOf,
  decks,
  facingOut,
  mirrored,
  type Place,
  RAIL,
  type Slab,
  shopGlass,
  type Walls,
  windows,
} from "./marina-west-kit";
import { PLANS } from "./marina-west-plans";
import { before, LEAF } from "./silicon-hub-kit";

const GREY = "#cfcabf";
const TRUNK = paint("#6d5a41");
const stone = paint(GREY, 0.14);
const slabs = paint("#d9d6cd", 0.14);
const lid = paint("#a29c91");
const plain = blank(GREY);
const holes = windows(GREY, "#23456b", 2.5, 0.36, 0.55, 0.2);
const blue = windows("#234a78", "#1f5a96", 1.35, 0.1, 0.07, 0.05);
const doors = windows("#8f8b84", "#1e3a5c", 3.1, 0.12, 0.08, 1);
const ledge = (w: number): Bay => ({
  w,
  look: plain,
  slab: { out: 0.35, edge: slabs, thick: 0.35, high: 0.1, rail: "solid" },
});
const round = (out: number, swell: number, free: Point = [0.1, 0.1]): Slab => ({
  out,
  swell,
  free,
  edge: slabs,
  rail: RAIL,
});

function wharfTower(place: Place, ring: Point[], heading: number) {
  const t = place.tower(ring, heading);
  const { w, d } = t;
  const F = 3.4;
  const base = 15.6;
  const top = base + 26 * F;
  const long: Bay[] = [
    { w: 5.4, look: holes },
    { w: 2, look: doors, slab: round(0.5, 0.3) },
    { w: 2.6, look: holes },
    { w: d - 17, look: doors, bow: 1.7, slab: round(0.35, 0) },
    { w: 7, look: holes },
  ];
  const walls: Walls = {
    front: [
      { w: 2.9, look: holes },
      { w: 2.5, look: doors, slab: round(1, 0.5) },
      { w: w - 10.8, look: blue, bow: 2.4 },
      { w: 2.5, look: doors, slab: round(1, 0.5) },
      { w: 2.9, look: holes },
    ],
    right: long,
    back: [
      { w: 3, look: holes },
      ledge(4),
      { w: 1.2, look: holes },
      { w: w - 16.4, look: doors, slab: round(0.6, 0.5) },
      { w: 1.2, look: holes },
      ledge(4),
      { w: 3, look: holes },
    ],
    left: [...long].reverse(),
  };
  t.draw((m) => {
    t.walls(walls, base - 0.5, top, F, stone);
    // Balconies before the round glass of the front.
    m.fine = true;
    const heights = Array.from({ length: 25 }, (_, i) => base + (i + 1) * F);
    const arc = (r: number): Point[] =>
      Array.from({ length: 7 }, (_, i): Point => {
        const x = -3 + i;
        return [x, d / 2 + 2.4 * Math.cos((x / (w - 10.8)) * Math.PI) + r];
      });
    decks(
      m,
      [[-3, d / 2 + 1], ...arc(0.9), [3, d / 2 + 1]],
      heights,
      round(0, 0),
    );
    m.fine = false;
    // Cornice with a thin steel frame, and the glass drum over the long middle.
    const p = boxOf(-w / 2 - 0.4, w / 2 + 0.4, -d / 2 - 0.4, d / 2 + 0.4);
    m.solid(p, top - 0.4, top + 0.8, slabs, lid);
    const r = 7.4;
    const drum: Point[] = [
      ...Array.from({ length: 13 }, (_, i): Point => {
        const a = (i / 12) * Math.PI;
        return [Math.cos(a) * r, d / 2 - r + 2.2 + Math.sin(a) * r];
      }),
      [-r - 0.8, -4],
      [-r + 1.4, -d / 2 + 9],
      [r - 1.4, -d / 2 + 9],
      [r + 0.8, -4],
    ];
    m.solid(
      drum,
      top + 0.8,
      top + 10.2,
      facade("#234a78", "#1f5a96", {
        pane: 1.5,
        storey: 1.7,
        band: 0.08,
        pier: 0.07,
        depth: 0.05,
      }),
      lid,
    );
    m.solid(
      drum.map(([x, z]): Point => [x * 1.04, z * 1.03]),
      top + 10.2,
      top + 11.3,
      paint("#dcdcd8", 0.3),
      lid,
    );
    // Penthouse terraces stepping back at the other end.
    for (let i = 0; i < 3; i++) {
      const y = top + 0.8 + i * 3.1;
      m.solid(
        boxOf(-w / 2 + 2.2, w / 2 - 2.2, -d / 2 + 1.5 + i * 1.7, -4),
        y,
        y + 2.7,
        facade("#8f8b84", "#1e3a5c", {
          pane: 2.4,
          storey: 3.1,
          band: 0.1,
          pier: 0.12,
          depth: 0.4,
        }),
        lid,
      );
      m.solid(
        boxOf(-w / 2 + 0.6, w / 2 - 0.6, -d / 2 + i * 1.7, -6),
        y + 2.6,
        y + 3.1,
        slabs,
        slabs,
      );
    }
    m.solid(
      boxOf(-4, 3, -d / 2 + 11, -2),
      top + 9,
      top + 13.4,
      louvres("#c9c6be", 4, 0.4),
      lid,
    );
    // Three upright blades on both long sides.
    for (const s of [-1, 1])
      for (const z of [-7.5, -3.6, 0.3])
        m.box(
          [s * (w / 2 - 0.9), top - 4, z],
          [1.7, 17.5, 0.35],
          paint("#d5d4cf", 0.2),
        );
    m.fine = true;
    for (const s of [-1, 1]) {
      const y = top + 1.2;
      const rod = metal("#cfd3d2");
      const [a, b] = [w / 2 + 1.5, d / 2 + 1.5];
      m.bar(
        [
          [s * a, y, -b],
          [s * a, y, b],
        ],
        0.09,
        rod,
        4,
      );
      m.bar(
        [
          [-a, y, s * b],
          [a, y, s * b],
        ],
        0.09,
        rod,
        4,
      );
    }
    m.fine = false;
  });
}

const CURTAIN = facade("#99a2a8", "#1f3450", {
  pane: 1.6,
  storey: 6.3,
  band: 0.02,
  pier: 0.05,
  depth: 0.06,
});
const slats = louvres("#a7a59f", 5, 0.32);

/** The parking floors of a Wharf tower: dark glass, louvres and posts. */
function wharfBase(
  place: Place,
  ring: Point[],
  street: number,
  water: number,
  glassy: number[],
) {
  const p = facingOut(ring);
  const top = 15.6;
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const away = (Math.atan2(-(b[1] - a[1]), -(b[0] - a[0])) * 180) / Math.PI;
    const heading = ((away % 360) + 360) % 360;
    const near = (h: number) =>
      Math.abs(((heading - h + 540) % 360) - 180) < 42;
    const n = Math.max(Math.round(l / 8.5), 1);
    if (near(water)) {
      // Four floors of flats with balconies towards the canal.
      const flat = windows("#d6d3cb", "#31495c", 2.7, 0.28, 0.3, 0.5);
      place.wall(
        a,
        b,
        -2.5,
        top - 1.2,
        3.5,
        Array.from(
          { length: n * 2 },
          (_, k): Bay =>
            k % 2
              ? { w: 1, look: flat, out: 0.5 }
              : {
                  w: 1.4,
                  look: flat,
                  slab: { out: 1.8, edge: slabs, rail: k % 4 ? "solid" : RAIL },
                },
        ),
        slabs,
      );
      // Shops stand out below under a dark board, lit at night.
      place.wall(a, b, -2.5, 3.6, 3.5, [{ w: 1, look: shopGlass }], slabs, 3.4);
      place.wall(
        a,
        b,
        3.4,
        5,
        1.6,
        [{ w: 1, look: blank("#27314a") }],
        slabs,
        3.6,
      );
      return;
    }
    const dark = near(street) || glassy.some(near);
    const post = (k: number): Bay => ({
      w: 0.12,
      look: blank("#a3a5a5"),
      out: 0.7,
      y: [-2.5, top + (k % 4 ? 0.6 : 1.4)],
    });
    if (dark)
      place.wall(
        a,
        b,
        4.6,
        top - 1.2,
        4,
        Array.from(
          { length: n * 2 + 1 },
          (_, k): Bay => (k % 2 ? { w: 1, look: () => CURTAIN } : post(k)),
        ),
        stone,
      );
    else {
      // Parking floors: a row of louvres over dark glass over a plain wall.
      const layer = (y0: number, y1: number, look: () => Finish, more = 0) =>
        place.wall(a, b, y0, y1, y1 - y0, [{ w: 1, look }], stone, more);
      layer(-2.5, 4.4, () => paint("#dedbd3", 0.16));
      layer(4.4, 5.2, () => slabs, 0.4);
      layer(5.2, 9, () => CURTAIN);
      layer(9, 9.8, () => stone, 0.25);
      layer(9.8, 12.6, () => louvres("#b9b2a2", 7, 0.36, 0.08));
      layer(12.6, top - 1.2, () => stone, 0.1);
      place.wall(
        a,
        b,
        -2.5,
        top - 1.2,
        4,
        Array.from(
          { length: n * 2 + 1 },
          (_, k): Bay =>
            k % 2 ? { w: 1, look: blank("#cfcabf"), y: [0, 0.1] } : post(k),
        ),
        stone,
      );
    }
    if (dark) {
      // Open ground floor behind a white sloping canopy.
      place.wall(
        a,
        b,
        -2.5,
        4.6,
        4.4,
        [{ w: 1, look: windows("#c9c7c1", "#26292b", 6, 0.06, 0.3, 1.5) }],
        stone,
        -1.2,
      );
      const [q0, q1] = place.ring([a, b]);
      const e: Point = [(q1[0] - q0[0]) / l, (q1[1] - q0[1]) / l];
      const at = (x: number, o: number, y: number): Vec => [
        q0[0] + e[0] * x - e[1] * o,
        y,
        q0[1] + e[1] * x + e[0] * o,
      ];
      place.m.sheet(
        1,
        1,
        (u, v) => at(u * l, v * 1.9 - 0.2, 4.7 - v * 0.7),
        slabs,
      );
    }
  });
  place.rim(ring, top - 1.2, top + 0.4, 0.35, slats);
  place.m.plate({ y: top - 0.6, p: place.ring(ring) }, lid);
  balls(place, p, top - 0.4);
}

/** Small trees clipped to balls along the edge of a roof. */
function balls(place: Place, ring: Point[], y: number) {
  const m = place.m;
  m.fine = true;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let r = 4; r < l - 2; r += 8) {
      const [x, z] = before(...(place.ring([a, b]) as [Point, Point]), r, -1.6);
      m.box([x, y, z], [1.1, 0.7, 1.1], slabs);
      m.bar(
        [
          [x, y + 0.6, z],
          [x, y + 1.7, z],
        ],
        0.07,
        TRUNK,
        4,
      );
      turned(
        m,
        [x, y + 1.6, z],
        [
          [0.1, 0],
          [0.8, 0.3],
          [0.95, 0.9],
          [0.55, 1.5],
          [0.05, 1.7],
        ],
        LEAF,
        7,
      );
    }
  });
  m.fine = false;
}

const PALE = "#c5caca";
const silver = paint(PALE, 0.14);
const green = windows("#aab7b5", "#1f5f58", 1.5, 0.16, 0.08, 0.08);
const greenDoors = windows("#7e8a89", "#1b4742", 2.6, 0.12, 0.08, 0.9);
const tiles = blank(PALE);
const strip = windows(PALE, "#2a4a4c", 3.2, 0.24, 0.16, 0.2);

/** The Point, 130 m: green glass, round balconies and a dome of white ribs. */
function thePoint(place: Place) {
  const t = place.tower(PLANS.point, 118);
  const { w, d } = t;
  const F = 3.5;
  const base = 11.4;
  const low = base + 25 * F;
  const high = base + 31 * F;
  const tub = (out: number, swell: number): Slab => ({
    out,
    swell,
    edge: slabs,
    rail: RAIL,
    free: [0.15, 0.15],
  });
  const side: Bay[] = [
    { w: 1.4, look: tiles, out: 0.7 },
    { w: 7.6, look: green, out: 0.2 },
    { w: 3.6, look: greenDoors, slab: tub(0.9, 0.9) },
    { w: 3, look: green },
    { w: 3.6, look: greenDoors, slab: tub(0.9, 0.9) },
    { w: 3, look: green },
    { w: 3.6, look: greenDoors, slab: tub(0.9, 0.9) },
    { w: 3.4, look: green },
    {
      w: d - 32.2,
      look: greenDoors,
      slab: { ...tub(1.2, 0.5), free: [0.1, -1] },
    },
  ];
  const walls: Walls = {
    front: [
      { w: 0.9, look: tiles, out: 0.5 },
      { w: 5, look: green, out: 0.1 },
      { w: w - 11.8, look: greenDoors, slab: tub(0.9, 1.1) },
      { w: 5, look: green, out: 0.1 },
      { w: 0.9, look: tiles, out: 0.5 },
    ],
    right: side,
    back: [
      { w: 2.2, look: greenDoors, slab: { ...tub(1.2, 0.5), free: [-1, 0.1] } },
      { w: 2.2, look: tiles },
      { w: 4.4, look: strip },
      { w: 1.6, look: tiles },
      { w: w - 20.8, look: strip, out: 0.4 },
      { w: 1.6, look: tiles },
      { w: 4.4, look: strip },
      { w: 2.2, look: tiles },
      { w: 2.2, look: greenDoors, slab: { ...tub(1.2, 0.5), free: [0.1, -1] } },
    ],
    left: mirrored({ front: [], right: side, back: [], left: [] }).left,
  };
  t.draw((m) => {
    t.walls(walls, base - 0.4, low, F, silver);
    // The end towards the water is six floors taller; terraces step up to it.
    const z0 = d / 2 - 11.5;
    const upper = facade("#aab7b5", "#1f5f58", {
      pane: 1.5,
      storey: F,
      band: 0.16,
      pier: 0.08,
      depth: 0.08,
    });
    m.solid(
      boxOf(-w / 2 + 0.05, w / 2 - 0.05, z0, d / 2),
      low - 1,
      high,
      upper,
      lid,
    );
    m.fine = true;
    const swell: Point[] = [[-6.1, d / 2]];
    for (let i = 0; i <= 6; i++)
      swell.push([
        -6.1 + (i / 6) * 12.2,
        d / 2 + 0.9 + 1.1 * Math.sin((i / 6) * Math.PI),
      ]);
    swell.push([6.1, d / 2]);
    decks(
      m,
      swell,
      Array.from({ length: 5 }, (_, i) => low + i * F),
      tub(0, 0),
    );
    m.fine = false;
    for (const x of [-w / 2 + 0.4, w / 2 - 0.4])
      for (const z of [z0, d / 2 + 0.2])
        m.box([x, low - 1, z], [1.2, high - low + 1, 1.2], silver);
    for (let i = 0; i < 4; i++) {
      const y = low - 0.6 + i * F;
      const z = -d / 2 + 6 + i * 4;
      m.solid(
        boxOf(-w / 2 + 1.5, w / 2 - 1.5, z, z0 + 0.5),
        y,
        y + F,
        upper,
        slabs,
      );
      m.solid(
        boxOf(-w / 2 + 0.6, w / 2 - 0.6, z - 2.6, z0 + 0.5),
        y - 0.3,
        y + 0.05,
        slabs,
        slabs,
      );
    }
    // The stair shaft at the street end rises as a slim plain slab.
    m.solid(
      boxOf(-3.8, 3.8, -d / 2 - 0.4, -d / 2 + 9),
      low - 1,
      high - 3,
      facade(PALE, "#2a4a4c", {
        pane: 7.6,
        storey: F,
        band: 0.3,
        pier: 0.72,
        depth: 0.2,
      }),
      lid,
    );
    m.solid(
      boxOf(-w / 2 + 2, w / 2 - 2, z0 + 1, d / 2 - 1),
      high,
      high + 1.4,
      louvres("#b9bebe", 3, 0.3),
      lid,
    );
    ribs(m, [0, high + 1.2, d / 2 - 6.6], 4.3, 9.4);
  });
  podium(place);
}

/** A dome of white hoops and ribs without a skin. */
function ribs(m: Model, [x, y, z]: Vec, r: number, h: number) {
  const white = paint("#e2e3df", 0.5);
  turned(
    m,
    [x, y, z],
    [
      [r + 0.25, 0],
      [r + 0.25, 0.7],
      [r - 0.2, 0.7],
    ],
    white,
    20,
  );
  const line = dome(r, h, 7, 0.06);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    m.bar(
      line.map(
        ([q, u]): Vec => [
          x + Math.cos(a) * q,
          y + 0.5 + u,
          z + Math.sin(a) * q,
        ],
      ),
      0.1,
      white,
      4,
    );
  }
  m.fine = true;
  for (const k of [2, 3, 4, 5]) {
    const [q, u] = line[k];
    turned(
      m,
      [x, y + 0.5 + u, z],
      [
        [q + 0.1, -0.08],
        [q + 0.1, 0.08],
        [q - 0.1, 0.08],
      ],
      white,
      16,
    );
  }
  m.fine = false;
  m.bar(
    [
      [x, y + h, z],
      [x, y + h + 4.6, z],
    ],
    0.12,
    white,
    5,
    0.05,
  );
}

function podium(place: Place) {
  const wall = facade("#c4c8c8", "#214f4b", {
    pane: 5,
    storey: 5.2,
    band: 0.36,
    pier: 0.32,
    depth: 0.5,
  });
  const ring: Point[] = [
    [-687, 503.4],
    [-652, 520.4],
    [-648.8, 536],
    [-646.4, 558],
    [-648.6, 584],
    [-664, 573.5],
    [-691, 553.5],
    [-698, 526],
  ];
  place.solid(
    ring,
    0,
    5.4,
    facade("#c4c8c8", "#2f5754", {
      pane: 5,
      storey: 5.2,
      band: 0.06,
      pier: 0.16,
      depth: 0.6,
    }),
    paint("#a9a59b"),
  );
  place.rim(ring, 5.1, 5.9, 0.4, silver);
  const second: Point[] = [
    [-687, 503.4],
    [-652, 520.4],
    [-650.6, 531],
    [-651, 552],
    [-668, 560],
    [-690, 546],
    [-698, 526],
  ];
  place.solid(second, 5.2, 11.2, wall, paint("#b3aea2"));
  place.rim(second, 10.8, 11.6, 0.2, silver);
  const hall: Point[] = [
    [-719, 497],
    [-699, 492],
    [-689, 503],
    [-698, 525],
    [-714, 517],
  ];
  place.solid(
    hall,
    0,
    6.2,
    finned("#c9cdcd", "#2f3a3c", 6, 1.4),
    paint("#b7a596"),
  );
  place.rim(hall, 5.6, 6.8, 0.3, silver);
  const [a, b] = [[-714, 517] as Point, [-719, 497] as Point];
  place.sign(b, a, 10, 3.6, "THE POINT", 1.4, "#24556e", true);
  // Sails over the pool terrace.
  const white = paint("#ece9e1", 0.2);
  for (const [x, z] of [
    [-654, 560],
    [-662, 566],
    [-705, 509],
  ] as Point[]) {
    const [[u, v]] = place.ring([[x, z]]);
    place.m.box([u, 5, v], [0.2, 5.4, 0.2], white);
    turned(
      place.m,
      [u, 8.4, v],
      [
        [3.4, 0],
        [1.2, 1],
        [0.05, 2],
      ],
      white,
      4,
    );
  }
}

export function marinaWharf(place: Place) {
  wharfBase(place, PLANS.wharf1Base, 297, 118, [288]);
  wharfBase(place, PLANS.wharf2Base, 309, 131, [226, 263]);
  wharfTower(place, PLANS.wharf1, 125);
  wharfTower(place, PLANS.wharf2, 131);
  place.sign(
    [-747.7, 562],
    [-739.2, 545.6],
    6,
    9.6,
    "MARINA WHARF",
    1.3,
    "#e6e6e2",
    true,
    1,
  );
  place.sign(
    [-769.4, 587.4],
    [-752.3, 566.5],
    8,
    8.4,
    "MARINA WHARF II",
    1.5,
    "#e6f4ff",
    true,
    1,
  );
  // White ribs behind the name at the corner of the street.
  const [c, e] = place.ring([
    [-747.7, 562],
    [-739.2, 545.6],
  ]);
  const turn = Math.atan2(-(e[1] - c[1]), e[0] - c[0]);
  for (let i = 0; i < 9; i++) {
    const [x, z] = before(c, e, 1 + i * 1.1, 0.85);
    place.m.box([x, 5, z], [0.4, 9.6, 0.5], slabs, turn);
  }
  place.shops(PLANS.wharf2Base, 3.4, [
    [-758.5, 600.1, "Choithrams", "#7b2230"],
  ]);
  place.shops(
    PLANS.wharf1Base,
    3.7,
    [[-667.3, 613.6, "Shakirovna", "#27314a", "#e6c98a"]],
    3.7,
  );
  thePoint(place);
}
