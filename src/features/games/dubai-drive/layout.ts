// How walls divide into storeys and bays. The shader paints windows from these
// numbers and fitout.ts builds balconies on the same grid, so both must agree.

/** Facade patterns. The first 18 match LOOKS in scripts/dubai-map/facts.py. */
export const Look = {
  auto: 0,
  punched: 1,
  ribbon: 2,
  curtain: 3,
  grid: 4,
  fins: 5,
  bands: 6,
  stacks: 7,
  corners: 8,
  panels: 9,
  arabic: 10,
  strips: 11,
  arcade: 12,
  parking: 13,
  warehouse: 14,
  school: 15,
  brick: 16,
  mesh: 17,
  mall: 18,
  mosque: 19,
  greenhouse: 20,
  plain: 21,
  khalifa: 22,
  louvre: 23,
  gold: 24,
  metal: 25,
  rock: 26,
  patchwork: 27,
  /** Sheds and warehouses described by a card; 28 are houses. */
  hall: 29,
} as const;

/** What stands at pavement level, below the first full storey. */
export const Base = {
  none: 0,
  shops: 1,
  lobby: 2,
  garage: 3,
  arches: 4,
  plinth: 5,
} as const;

/**
 * Dense shopping districts, where nearly every ground floor is a row of shops:
 * two ends and a width in metres, counted from the north-west map corner.
 */
const BAZAARS = [
  [66027, 14761, 66682, 15536, 600], // Bur Dubai
  [66984, 13985, 67688, 13265, 900], // Naif, Al Sabkha, Al Ras
  [68192, 14317, 69301, 14815, 650], // Al Rigga, Al Muraqqabat
  [70307, 13153, 70307, 13153, 1200], // Hor Al Anz
  [66682, 16367, 67085, 17253, 600], // Karama
  [64465, 17419, 63559, 18472, 600], // Satwa
  [63659, 20853, 65070, 18859, 170], // Sheikh Zayed Road, front row
  [55994, 31209, 55994, 31209, 900], // Al Barsha 1
];
export const bazaar = (x: number, z: number) =>
  BAZAARS.some(([ax, az, bx, bz, r]) => {
    const [dx, dz] = [bx - ax, bz - az];
    const l = dx * dx + dz * dz || 1;
    const t = Math.min(Math.max(((x - ax) * dx + (z - az) * dz) / l, 0), 1);
    return Math.hypot(x - ax - dx * t, z - az - dz * t) < r;
  });

/** Accent colours; must match TRIMS in facts.py. */
export const TRIMS = [
  "#dcd6ca",
  "#f2f0ea",
  "#c9c4b8",
  "#8f9296",
  "#4b4e52",
  "#1f2224",
  "#b98a55",
  "#8a4b32",
  "#d8b15a",
  "#3b6ea5",
  "#2f7f6f",
  "#c8402e",
  "#e39a3b",
  "#6d5a48",
  "#dcd0b4",
  "#a7b3bb",
].map((c) => [1, 3, 5].map((i) => Number.parseInt(c.slice(i, i + 2), 16)));

/** Look for the material families of tiles.py when nothing better is known. */
const FAMILY = [
  Look.punched,
  Look.corners,
  Look.curtain,
  Look.warehouse,
  Look.mosque,
  Look.panels,
  Look.plain,
  Look.plain,
  Look.rock,
  Look.metal,
  Look.ribbon,
  Look.greenhouse,
  Look.gold,
  Look.khalifa,
  Look.louvre,
  Look.mall,
];
export const lookOf = (look: number, style: number) =>
  style === 4 || style > 5
    ? style === 10
      ? look || FAMILY[style]
      : FAMILY[style]
    : look || FAMILY[style];

/** Four repeatable numbers per building; the shader computes the same ones. */
export const rand = (seed: number, k: number) => {
  const x = seed * [0.618034, 0.754877, 0.56984, 0.819173][k] + 0.13 * k;
  return x - Math.floor(x);
};

export interface Grid {
  bay: number;
  storey: number;
}

/** Preferred bay width and storey height of a look. */
export function gridOf(look: number, style: number, seed: number): Grid {
  const r = rand(seed, 0);
  if (style === 0)
    return { bay: 3.4 + r * 1.4, storey: look === Look.arabic ? 3.7 : 3.6 };
  switch (look) {
    case Look.ribbon:
      return { bay: 3, storey: 3.7 };
    case Look.curtain:
    case Look.fins:
      return { bay: 1.35 + r * 0.45, storey: 3.7 + r * 0.3 };
    case Look.grid:
      return { bay: 3.5 + r * 0.9, storey: 3.5 };
    case Look.bands:
      return { bay: 4 + r * 0.8, storey: 3.4 };
    case Look.arabic:
      return { bay: 3.4 + r * 0.8, storey: 3.5 };
    case Look.strips:
      return { bay: 1.65 + r * 0.25, storey: 3.5 };
    case Look.arcade:
      return { bay: 4.4, storey: 3.7 };
    case Look.parking:
      return { bay: 7.5, storey: 3.2 };
    case Look.warehouse:
      return { bay: 6 + r, storey: 100 };
    case Look.school:
      return { bay: 3.4, storey: 3.7 };
    case Look.mesh:
      return { bay: 2.4, storey: 3.9 };
    case Look.mall:
      return { bay: 9, storey: 9 };
    case Look.mosque:
      return { bay: 4.2, storey: 100 };
    case Look.patchwork:
      return { bay: 3.1 + r * 0.4, storey: 3.35 };
    case Look.greenhouse:
      return { bay: 2, storey: 2 };
    default:
      return { bay: 3.3 + r * 0.7, storey: 3.35 };
  }
}

/** What a column of bays holds: 0 wall and window, 1 balconies, 2 glazed bay. */
export function zoneOf(look: number, c: number, n: number, odd: number) {
  if (look === Look.bands) return 1;
  if (look === Look.stacks) {
    const w = Math.ceil(n / Math.ceil(n / 12 - 0.001) - 0.001);
    const i = c % w;
    const m = Math.min(w, n - Math.floor(c / w) * w);
    if (Math.min(i, m - 1 - i) < (m > 9.5 ? 1.5 : 0.5)) return 1;
    const g = m > 6.5 ? 1.6 : m > 4.5 ? 1.1 : 0.6;
    return Math.abs(i - (m - 1) / 2) < g ? 2 : 0;
  }
  if (look === Look.corners)
    return c < 0.5 ||
      c > n - 1.5 ||
      (n > 8.5 && Math.abs(c - (n - 1) / 2) < 1.1)
      ? 1
      : 0;
  // Two strips in five are stacks of balconies; short end walls stay blank.
  if (look === Look.patchwork)
    return n > 4.5 && (c % 7 === 0 || c % 7 === 4) ? 1 : 0;
  if (look === Look.strips && n > 10)
    return (odd > 0.5 ? c < 2.5 : c > n - 3.5) ? 2 : 0;
  return 0;
}
export const zoneGlsl = /* glsl */ `
float zoneOf(float k, float c, float n, float odd) {
  if (k == 6.) return 1.;
  if (k == 7.) {
    float w = ceil(n / ceil(n / 12. - .001) - .001);
    float i = mod(c, w), m = min(w, n - floor(c / w + .001) * w);
    if (min(i, m - 1. - i) < (m > 9.5 ? 1.5 : .5)) return 1.;
    float g = m > 6.5 ? 1.6 : (m > 4.5 ? 1.1 : .6);
    return abs(i - (m - 1.) * .5) < g ? 2. : 0.;
  }
  if (k == 8.) return c < .5 || c > n - 1.5 || (n > 8.5 && abs(c - (n - 1.) * .5) < 1.1) ? 1. : 0.;
  if (k == 27.) return n > 4.5 && (mod(c, 7.) < .5 || abs(mod(c, 7.) - 4.) < .5) ? 1. : 0.;
  if (k == 11. && n > 10.) return (odd > .5 ? c < 2.5 : c > n - 3.5) ? 2. : 0.;
  return 0.;
}
`;

/** Balcony rails: 0 solid parapet, 1 glass, 2 metal bars. */
export const railOf = (seed: number, look: number, style: number) => {
  const r = rand(seed, 3);
  if (look === Look.bands) return r < 0.5 ? 0 : 1;
  if (look === Look.patchwork) return 2;
  return style === 2 || r > 0.66 ? 1 : r > 0.4 ? 2 : 0;
};

/** Pack one wall for the shader: length, bay, storey, base height and kind. */
export function packFit(
  length: number,
  bay: number,
  storey: number,
  lift: number,
  base: number,
  odd: number,
) {
  return [
    Math.min(Math.round(length * 50), 65535),
    Math.min(Math.round(bay * 1000), 65535),
    Math.min(Math.round(storey * 1000), 65535),
    base * 8192 + odd * 4096 + Math.min(Math.round(lift * 100), 4095),
  ];
}
