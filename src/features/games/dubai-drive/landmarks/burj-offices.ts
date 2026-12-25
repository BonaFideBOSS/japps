// The offices right of the Burj Khalifa, seen from the lake: thirteen bronze
// blades of slats, one at every floor, that run together in long points over
// the southern corner, on a base of black stone. The map has the outline of the
// roof alone, a few metres off; corners, steps and heights are measured on five
// street views of 2013. Walks of 2026 show the same front.
import {
  chrome,
  facade,
  louvres,
  type Model,
  metal,
  oval,
  panels,
  type Vec,
} from "./coat";
import { courts } from "./khalifa-side-courts";
import { HOUSE_AT, sickle } from "./khalifa-side-house";
import {
  BLACK,
  bow,
  GREY,
  SILVER,
  Sides,
  type Span,
  WHITE,
} from "./khalifa-side-kit";
import { PAVILION_AT, pavilion } from "./khalifa-side-pavilion";
import type { Point } from "./kit";
import { placedRich, plane, quads } from "./lake-kit";
import { dice } from "./street-kit";

const WEST: Point = [61.5, -62];
const SOUTH: Point = [126.3, -0.4];
const NORTH: Point = [86.5, -115.5];
const OFFICES = new Sides([
  bow(WEST, SOUTH, -6),
  // biome-ignore format: a list of places
  [SOUTH, [126.9, -8.4], [126.4, -20.3], [125.5, -32], [124.2, -44], [121.3, -55.2], [117.4, -66.4], [112.7, -77.2], [107.1, -87.6], [100.5, -97.9], [93, -107.8], NORTH],
  bow(NORTH, WEST, -5),
]);
const [LAKE, MALL, TOWER] = [0, 1, 2];

/** Metres above the lake: foot in the ground, lowest blade, floor to floor. */
const FOOT = 1.2;
const LOW = 14.1;
const FLOOR = 4.25;
const BLADES = Array.from({ length: 13 }, (_, k) => LOW + k * FLOOR);
const TOP = 68.5;
/** Panes that the two highest floors stay away from the western corner. */
const STEPS = [0, 3, 6];
const stepOf = (k: number) => STEPS[Math.max(k - 10, 0)];
const PANE = -0.35;

/** Heavier and darker than on the club house: they rule the whole front. */
const BLADE = {
  top: louvres("#cfc6b2", 1.5, 0.12),
  under: louvres("#433d33", 1.5, 0.12),
  edge: metal("#857b69", 0.14),
  gap: metal("#857b69"),
};
const POST = metal("#a3a29b", 0.14);
const RAIL = metal("#b5b0a4", 0.14);
const GLASS = facade("#7e8586", "#424e54", {
  storey: FLOOR,
  band: 0,
  pier: 0.03,
  depth: 0.05,
});

const SHEEN = chrome("#7d868a");
const GLARE = chrome("#b4bcbe");
const LEAD = louvres("#73879a", 1.5, 0.75, 0.3);
const DRUM = panels("#9ea6a9", 2.2, 4.4, 0, 0.25);

/** The panes of side `i` that a floor with this step has. */
const reach = (i: number, step: number): Span => {
  const n = OFFICES.count[i];
  return i === LAKE ? [step, n] : i === TOWER ? [0, n - step] : [0, n];
};

/** Open rails between the uprights round roof and terraces. */
function screen(m: Model, i: number, [y0, y1]: Span, [from, to]: Span) {
  const h = y1 - y0;
  for (const [t, high] of [
    [0.02, 0.34],
    [0.34, 0.1],
    [0.62, 0.1],
    [0.95, 0.16],
  ])
    OFFICES.wall(m, i, -0.06, [y0 + h * t, y0 + h * t + high], RAIL, {
      from,
      to,
    });
}

function floors(m: Model) {
  for (const i of [LAKE, MALL, TOWER]) {
    for (const [k, y] of BLADES.entries()) {
      const span = reach(i, stepOf(k));
      const [from, to] = span;
      OFFICES.eave(m, i, [PANE, 1.5], y, BLADE, {
        span,
        gaps: false,
        thick: 0.3,
      });
      if (k === 12) continue;
      const [a, b] = reach(i, stepOf(k + 1));
      const top = BLADES[k + 1];
      // One pattern for all floors, or whole columns would be lit at night.
      OFFICES.wall(m, i, PANE, [y, top], GLASS, { from: a, to: b, zero: LOW });
      // Pale sill above every blade.
      OFFICES.wall(m, i, PANE + 0.05, [y + 0.46, y + 0.74], WHITE, {
        from: a,
        to: b,
      });
      // Where the next floor stays behind there is a terrace with its screen.
      for (const part of [
        [from, a],
        [b, to],
      ] as Span[])
        if (part[1] > part[0]) screen(m, i, [y + 0.24, y + 3.2], part);
    }
    screen(m, i, [BLADES[12] + 0.24, TOP], reach(i, 6));
  }
  // Uprights at every pane run through all floors.
  m.fine = true;
  for (const i of [LAKE, MALL, TOWER]) {
    const n = OFFICES.count[i];
    const first = i === LAKE ? 6 : 1;
    const last = i === TOWER ? n - 5 : n;
    OFFICES.fins(m, i, [PANE, -0.04], [LOW, TOP + 0.25], 0.1, POST, {
      from: first,
      to: last,
    });
    if (i !== MALL)
      for (let k = 1; k < 6; k++)
        OFFICES.fins(
          m,
          i,
          [PANE, -0.04],
          [LOW, BLADES[k < 3 ? 10 : 11] + 3.3],
          0.1,
          POST,
          i === LAKE ? { from: k, to: k + 1 } : { from: n - k, to: n - k + 1 },
        );
  }
  m.fine = false;
}

/** Panes that stand open a little or differ in tilt throw back the bright sky. */
function sheen(m: Model) {
  for (const i of [LAKE, MALL, TOWER])
    for (let k = 0; k < 12; k++) {
      // Streaks run on over some floors, as one pane hangs above the other.
      const pick = (p: number): Span | null => {
        const [run, one] = [dice(p * 3 + i, (k + p) >> 2), dice(p + i * 97, k)];
        if (run * 0.75 + one * 0.25 < 0.62) return null;
        const from = 0.08 + one * 0.3;
        return [from, from + 0.18 + run * 0.4];
      };
      OFFICES.streaks(
        m,
        i,
        PANE + 0.03,
        [BLADES[k] + 0.76, BLADES[k + 1] - 0.02],
        k % 3 ? SHEEN : GLARE,
        pick,
        reach(i, stepOf(k + 1)),
      );
    }
}

/** Roofs of the three heights, the walls of the steps and the round drum. */
function roof(m: Model) {
  const [a, c] = [OFFICES.line(LAKE, PANE), OFFICES.line(TOWER, PANE)];
  const mall = OFFICES.line(MALL, PANE);
  const n = OFFICES.count[TOWER];
  const ring = (step: number) => [
    ...a.slice(step),
    ...mall.slice(1),
    ...c.slice(1, n - step + 1),
  ];
  for (const [k, step] of STEPS.entries()) {
    const y = BLADES[10 + k] + 0.12;
    m.plate({ y, p: ring(step) }, k === 2 ? LEAD : GREY);
    if (!k) continue;
    const f = plane(c[n - step], a[step]);
    const [y0, y1] = [BLADES[9 + k], BLADES[10 + k]];
    quads(
      m,
      [f.at(0, y0), f.at(f.l, y0), f.at(f.l, y1), f.at(0, y1)],
      [
        [0, 0],
        [f.l, 0],
        [f.l, y1 - y0],
        [0, y1 - y0],
      ],
      GLASS,
      [f.out[0], 0, f.out[1]],
    );
  }
  const drum = oval(16.5, 9.5, 44, -0.384).map(
    ([x, z]): Point => [x + 95.5, z - 62],
  );
  m.tower(
    [
      { y: TOP - 1.4, p: drum },
      { y: 77.8, p: drum },
    ],
    DRUM,
    GREY,
  );
}

function base(m: Model) {
  for (const i of [LAKE, MALL, TOWER])
    OFFICES.wall(m, i, 0, [FOOT, LOW - 0.02], BLACK);
  OFFICES.lines(m, [
    [LAKE, 12.4, 14, 20],
    [LAKE, 12.4, 38, 45],
    [LAKE, 11, 9, 13],
    [LAKE, 11, 24, 31],
    [LAKE, 11, 46, 52],
    [LAKE, 9.4, 18, 25],
    [LAKE, 9.4, 34, 38],
    [LAKE, 9.4, 53, 58],
    [LAKE, 7.8, 28, 33],
    [LAKE, 7.8, 42, 49],
    [TOWER, 12.4, 6, 12],
    [TOWER, 11, 18, 24],
    [TOWER, 9.4, 10, 15],
  ]);
}

/**
 * Canopy that slopes from the point of the tower's wing down behind the steel
 * pavilion: glass above, dark metal below, one bright edge towards the plaza.
 */
function canopy(m: Model) {
  const [a, b]: Vec[] = [
    [66.2, -45.2],
    [86.3, -27.3],
  ].map(([x, z], k): Vec => [x, k ? 6.4 : 15.2, z]);
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const [nx, nz] = [-(b[2] - a[2]) / l, (b[0] - a[0]) / l];
  const p = (t: number, s: number, h: number): Vec => [
    a[0] + (b[0] - a[0]) * t + nx * s,
    a[1] + (b[1] - a[1]) * t + h,
    a[2] + (b[2] - a[2]) * t + nz * s,
  ];
  const at: Point[] = [
    [0, 0],
    [l, 0],
    [l, 4],
    [0, 4],
  ];
  quads(m, [p(0, 2, 0), p(1, 2, 0), p(1, -2, 0), p(0, -2, 0)], at, GLASS);
  quads(
    m,
    [p(0, -2, -0.3), p(1, -2, -0.3), p(1, 2, -0.3), p(0, 2, -0.3)],
    at,
    metal("#3c3f42"),
  );
  for (const s of [-2, 2])
    m.run(
      [p(0, s, 0), p(1, s, 0)],
      [
        [0.14, -0.55],
        [0.14, 0.2],
        [-0.14, 0.2],
        [-0.14, -0.55],
        [0.14, -0.55],
      ],
      SILVER,
    );
}

export const OFFICES_AT: Point = [95, -50];
export const bladeOffices = () =>
  placedRich(OFFICES_AT, 480, (m) => {
    base(m);
    floors(m);
    sheen(m);
    roof(m);
    canopy(m);
  });
export const sickleHouse = () => placedRich(HOUSE_AT, 430, sickle);
export const steelPavilion = () => placedRich(PAVILION_AT, 260, pavilion);
export const tennisCourts = () => placedRich(COURTS_AT, 260, courts);
const COURTS_AT: Point = [-46, 144];

export const burjOffices: [
  string,
  () => ReturnType<typeof bladeOffices>,
  Point,
][] = [
  ["Offices behind blades at the Burj Khalifa", bladeOffices, OFFICES_AT],
  ["Sickle-shaped house at the Burj Khalifa", sickleHouse, HOUSE_AT],
  ["Steel pavilion at the Burj Khalifa", steelPavilion, PAVILION_AT],
  ["Tennis courts at the Burj Khalifa", tennisCourts, COURTS_AT],
];
