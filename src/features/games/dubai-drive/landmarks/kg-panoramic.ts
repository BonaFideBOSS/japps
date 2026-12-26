// Panoramic, the house of green glass behind its lattice: a flat wing at the
// street, a round bay with dark rings, a wheel of rods on the roof, and a lower
// wing with balconies behind. Local x runs along the street to the south-east,
// z to the street; its ground floor is in kg-carryfood.ts. After photographs from
// the street, December 2026; the north and east sides follow the others.
import { type Finish, facade, louvres, metal, paint, type Vec } from "./coat";
import { CANOPY, carryfood } from "./kg-carryfood";
import { count, STOREY } from "./kg-kit";
import type { Point } from "./kit";
import { near, pane, rod, Street } from "./street-kit";

export const PANORAMIC: Point = [-14800.4, 14087.2];
export const PANORAMIC_TURN = -0.3311;

/** Lowest slab line above the canopy, edge of the roof and top of its screen. */
const [SLAB, ROOF, TOP] = [8.35, 35.1, 36.8];
const FOOT = SLAB - STOREY;
const panes = (frame: string, glass: string) =>
  facade(frame, glass, {
    pane: 1.25,
    storey: STOREY,
    band: 0.02,
    pier: 0.05,
    depth: 0.05,
  });
/** Emerald glass towards the big junction, pale mint towards the street. */
const GREEN = panes("#2f7a5c", "#4fb585");
const MINT = panes("#5c8f80", "#8fc7b4");
const SPANDREL = metal("#6d9c8f", 0.04);
const TUBE = paint("#e4e6dc", 0.12);
const RODS = metal("#56605c", 0.05);
const WHITE = paint("#e8e9e4", 0.12);

const bay = count(0, 10).map((k): Point => {
  const a = -0.68 + k * 0.136;
  return [11.75 + 4.25 * Math.sin(a), -1.05 + 4.25 * Math.cos(a)];
});
/** The glass of the front wing ends here, above its shops and the canopy. */
const HEM = CANOPY + 0.02;
/** Walls of the front wing, left to right as seen from outside. */
const FRONT: Point[] = [
  [-2.4, -12.3],
  [-1.9, 3.4],
  [6.9, 2.75],
  ...bay,
  [16.2, -1.5],
  [17, -13],
];
const REAR: Point[] = [
  [17, -34],
  [4, -34.5],
  [0.9, -33.4],
  [-1.3, -31],
  [-2.4, -27.6],
  [-2.4, -12.3],
];

/** Metres along a wall from a to b, metres in front of it, height. */
const wall = (a: Point, b: Point) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [u, w] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return {
    l,
    turn: Math.atan2(-w, u),
    at: (x: number, out: number, y: number): Vec => [
      a[0] + u * x - w * out,
      y,
      a[1] + w * x + u * out,
    ],
  };
};

function glass(m: Street, ring: Point[], top: number, foot = FOOT) {
  for (let i = 1; i < ring.length; i++) {
    const { l, at } = wall(ring[i - 1], ring[i]);
    const mint = ring === FRONT && i > 1 && i < ring.length - 1;
    m.sheet(
      1,
      1,
      (u, v) => at(u * l, 0, foot + (top - foot) * v),
      mint ? MINT : GREEN,
      [l, top - foot],
    );
    // A dark strip before every floor.
    for (let y = SLAB; y < top - 0.7; y += STOREY)
      m.sheet(1, 1, (u, v) => at(u * l, 0.03, y + 0.62 * v), SPANDREL);
  }
}

interface Ribbons {
  /** Metres up for every metre along, and metres from one pair to the next. */
  slope?: number;
  step?: number;
  /** Where along the wall one of them crosses the lower edge. */
  from?: number;
  /** 1 for ribbons that rise to the right, -1 for those that fall. */
  ways?: number[];
  r?: number;
  out?: number;
  low?: number;
  top?: number;
  look?: Finish;
}
/** Pairs of slim tubes close before the glass, their ends on its edges. */
function ribbons(
  m: Street,
  a: Point,
  b: Point,
  [x0, x1]: Point,
  {
    slope = 0.93,
    step = (2 * STOREY) / 0.93,
    from = x0,
    ways = [-1, 1],
    r = 0.042,
    out = 0.24,
    low = HEM + 0.4,
    top = ROOF,
    look = TUBE,
  }: Ribbons = {},
) {
  const { at } = wall(a, b);
  const reach = (top - low) / slope;
  const n = Math.ceil((reach + x1 - x0) / step) + 1;
  for (const e of ways)
    for (let k = -n; k <= n; k++) {
      const c = from + k * step;
      const h = (x: number) => low + slope * e * (x - c);
      const across = [x0, x1, c, c + (e * (top - low)) / slope].sort(
        (p, q) => p - q,
      );
      const [p, q] = [across[1], across[2]];
      if (q - p < 0.5 || h((p + q) / 2) < low || h((p + q) / 2) > top) continue;
      for (const [by, up] of [
        [out, 0],
        [out + 0.1, 0.26],
      ]) {
        rod(m, [at(p, by, h(p) + up), at(q, by, h(q) + up)], r, look, 5);
      }
      near(m, () => {
        // Short brackets hold each pair to the glass.
        for (let x = p + 0.5; x < q; x += 1.6)
          rod(
            m,
            [at(x, 0, h(x) + 0.13), at(x, out + 0.1, h(x) + 0.13)],
            0.022,
            look,
            4,
          );
      });
    }
}
/** Thin dark tubes that run level round the glass, two to a storey. */
function level(m: Street, a: Point, b: Point) {
  const { l, at } = wall(a, b);
  for (let y = SLAB - 1.2; y < ROOF; y += STOREY / 2)
    rod(m, [at(0, 0.12, y), at(l, 0.12, y)], 0.028, RODS, 4);
}

/** Opening with a frame that stands out of the glass. */
function frame(
  m: Street,
  { at, turn }: ReturnType<typeof wall>,
  [x, w]: Point,
  [y, h]: Point,
  deep = 0.16,
) {
  const [cx, , cz] = at(x, 0, 0);
  m.at(cx, y, cz, turn, () => {
    m.box([0, 0, 0.05], [w, h, 0.02], paint("#1e2b28", 0.03));
    for (const e of [-1, 1])
      m.box([(e * w) / 2, -0.06, deep / 2], [0.12, h + 0.12, deep], WHITE);
    for (const q of [-0.06, h - 0.06])
      m.box([0, q, deep / 2], [w, 0.12, deep], WHITE);
  });
}

function rearWing(m: Street) {
  glass(m, REAR, 32.6);
  const side = wall(REAR[4], REAR[5]);
  m.plate({ y: 32.6, p: [...REAR, [17, -12.3]] }, paint("#9aa19c", 0.05));
  rod(
    m,
    REAR.slice(1).map(([x, z]): Vec => [x - 0.35, 33.7, z]),
    0.06,
    WHITE,
    5,
  );
  m.fine = true;
  for (const [x, z] of REAR.slice(1))
    rod(
      m,
      [
        [x, 32.6, z],
        [x - 0.35, 33.7, z],
      ],
      0.035,
      WHITE,
      4,
    );
  m.fine = false;
  for (let y = SLAB + 0.62; y < 31; y += STOREY) {
    // Loggias beside the lattice and at the round end, a swinging balcony between.
    frame(m, side, [11, 2.6], [y, 2.7], 0.24);
    frame(m, side, [1.7, 2.8], [y, 2.7], 0.24);
    const slab: Point[] = [
      [-2.4, -24.4],
      [-3.7, -23.8],
      [-4.25, -21.9],
      [-4.2, -18.8],
      [-3.5, -16.4],
      [-2.4, -15.4],
    ];
    m.solid(slab, y - 0.42, y - 0.12, WHITE, WHITE);
    m.plate({ y: y - 0.42, p: slab }, WHITE);
    near(m, () => {
      for (let i = 1; i < slab.length; i++) {
        const [[ax, az], [bx, bz]] = [slab[i - 1], slab[i]];
        pane(
          m,
          [
            [ax, y - 0.1, az],
            [bx, y - 0.1, bz],
            [bx, y + 0.85, bz],
            [ax, y + 0.85, az],
          ],
          { hex: "#a9d6c8", body: 0.18 },
        );
      }
    });
  }
}

/** The roof: a dark screen, a rail all round and the wheel over the bay. */
function roof(m: Street) {
  m.plate({ y: ROOF, p: FRONT }, paint("#8f9692", 0.05));
  const inner: Point[] = [
    [-2, -12],
    [-1.5, 3],
    [6.8, 2.4],
    ...bay.map(([x, z]): Point => [x, z - 0.4]),
    [15.8, -1.6],
    [16.6, -13],
  ];
  m.tower(
    [
      { y: ROOF, p: inner },
      { y: TOP, p: inner },
    ],
    facade("#2b5f55", "#3d7d6b", {
      pane: 1.25,
      storey: 3,
      band: 0.02,
      pier: 0.05,
      depth: 0.03,
    }),
    paint("#9ea5a0", 0.05),
  );
  const rail: Vec[] = [
    [-2.9, ROOF - 0.9, -12.3],
    [-2.95, ROOF + 0.1, -12.2],
    [-2.6, ROOF + 0.2, 3.2],
    [-1.8, ROOF + 0.2, 3.95],
    [6.9, ROOF + 0.2, 3.3],
    [11.7, ROOF + 0.3, 3.95],
    [15, ROOF + 0.2, 2.3],
    [16.9, ROOF + 0.2, -1.5],
  ];
  rod(m, rail, 0.055, WHITE, 5);
  // Half a wheel with nine spokes, and a smaller one a storey below it.
  for (const [y, r, r0] of [
    [ROOF + 0.45, 3.9, 1.9],
    [ROOF - 3.1, 3.1, 1.9],
  ]) {
    const on = (a: number, by: number): Vec => [
      11.7 + by * Math.sin(a),
      y,
      1.1 + by * Math.cos(a),
    ];
    const turns = count(0, 8).map((k) => -Math.PI / 2 + (k * Math.PI) / 8);
    rod(
      m,
      turns.map((a) => on(a, r)),
      0.07,
      RODS,
      6,
    );
    for (const a of turns) rod(m, [on(a, r0), on(a, r)], 0.05, RODS, 5);
  }
}

export function panoramic() {
  const m = new Street(150, 240);
  glass(m, FRONT, ROOF, HEM);
  // Dark green plates close it from below; in them the house opposite shows.
  m.plate({ y: HEM, p: FRONT }, paint("#223d36", 0.05));
  rearWing(m);
  roof(m);
  const [back, corner, strip] = FRONT;
  const west = wall(back, corner);
  ribbons(m, back, corner, [west.l - 13.9, west.l - 0.02]);
  ribbons(m, corner, strip, [0.02, 8.75], {
    slope: 1.11,
    step: 4.4,
    from: 19.6,
    ways: [-1],
  });
  level(m, corner, strip);
  ribbons(m, [16.2, -1.5], [17, -13], [0.02, 11.4], { look: RODS });
  // Windows that open in the west wall, one to every floor.
  for (let y = SLAB + 1.4; y < ROOF - 2; y += STOREY)
    frame(m, west, [west.l - 4.6, 2.1], [y, 1.45]);
  // Dark rings round the bay, three to two storeys.
  for (let y = 6.6; y < ROOF; y += (STOREY * 2) / 3)
    rod(
      m,
      bay.map(([x, z]): Vec => {
        const [dx, dz] = [x - 11.75, z + 1.05];
        return [x + dx * 0.08, y, z + dz * 0.08];
      }),
      0.04,
      RODS,
      4,
    );
  // A strip of pierced metal between the flat wall and the bay, another on the roof.
  const mesh = louvres("#c9cec9", 1.9, 0.11);
  const screen = (a: Point, b: Point, out: number, [y0, y1]: Point) => {
    const { l, at, turn } = wall(a, b);
    m.sheet(1, 1, (u, v) => at(u * l, out, y0 + (y1 - y0) * v), mesh, [
      l,
      y1 - y0,
    ]);
    const [x, , z] = at(l, out / 2, 0);
    m.box([x, y0, z], [0.1, y1 - y0, out + 0.1], paint("#2a302e", 0.04), turn);
    m.fine = true;
    for (let y = y0; y < y1; y += (STOREY * 2) / 3)
      rod(m, [at(0, out + 0.05, y), at(l, out + 0.05, y)], 0.03, RODS, 4);
    m.fine = false;
  };
  screen([6.95, 2.75], [8.75, 2.5], 0.36, [5.9, ROOF + 0.4]);
  screen([14.5, 2.2], [16.25, -1.5], 0.36, [ROOF - 0.3, ROOF + 2.2]);
  carryfood(m);
  return m.build();
}
