// How a community builds its houses: one row of bytes per kind of house, made
// by scripts/dubai-map/communities.py from the cards in communities/. The lists
// must stay in the order of that file; a test compares them.

export const ROOFS = [
  "flat",
  "hip",
  "gable",
  "mansard",
  "barrel",
  "mixed",
  "tiled edge",
] as const;
export const COVERS = ["none", "roman tile", "flat tile", "shingle"] as const;
export const COPINGS = [
  "plain",
  "cornice",
  "stepped",
  "merlons",
  "balusters",
  "pierced",
] as const;
export const SHAPES = [
  "square",
  "tall",
  "wide",
  "arched",
  "strip",
  "slit",
  "full height",
] as const;
export const SURROUNDS = [
  "none",
  "band",
  "arch",
  "shutters",
  "hood",
  "stone frame",
] as const;
export const SECONDS = [
  "none",
  "ground floor",
  "tower part",
  "recess",
  "frame",
  "band",
] as const;
export const MATERIALS = [
  "plaster",
  "stone",
  "wood",
  "brick",
  "metal",
] as const;
export const ENTRANCES = [
  "plain door",
  "porch with two columns",
  "arched porch",
  "double-height portico",
  "canopy",
  "recess",
] as const;
export const BALCONIES = [
  "none",
  "solid",
  "balusters",
  "steel rail",
  "glass",
  "loggia",
  "terrace over ground floor",
] as const;
export const GARAGES = [
  "none",
  "open bay",
  "double door",
  "carport on posts",
  "pergola",
] as const;
export const EXTRAS = [
  "wind tower",
  "corner tower",
  "pergola on the roof",
  "chimney",
  "dome",
  "roof room",
  "external stair",
  "portal",
  "pediment",
  "bow window",
  "stair window",
] as const;
export const THINGS = [
  "water tank",
  "ac units",
  "satellite dish",
  "solar water heater",
] as const;
export const OPENINGS = [
  "flat",
  "segmental arch",
  "round arch",
  "pointed arch",
] as const;
export const FRONT_ROOFS = ["flat", "tiled", "slats", "balcony"] as const;
export const WALLS = [
  "none",
  "low wall",
  "high wall",
  "wall with railing",
  "hedge",
  "railing",
] as const;
export const TOPS = ["plain", "railing", "lamps on posts"] as const;
export const CAPS = ["plain", "tiles", "lamps"] as const;
export const GATES = [
  "none",
  "steel sheet",
  "cast ornament",
  "wood look",
  "open",
] as const;
export const SHADES = [
  "none",
  "fabric roof in the plot",
  "fabric roof on the pavement",
  "steel roof",
] as const;
export const FRONTS = ["lawn", "paved", "gravel", "planting", "sand"] as const;

/** What stands on a plot besides the house. */
export const HUTS = [
  "none",
  "rooms",
  "car roof",
  "majlis",
  "gate room",
  "sheet shed",
] as const;
export const PATTERNS = ["herringbone", "bond", "slabs"] as const;
/** Tones of paving blocks in front of houses and along their streets. */
export const PAVER_TONES = [
  "#bfa394",
  "#a8786c",
  "#c39a8c",
  "#cfc6b8",
  "#a9a29a",
  "#c9b9a6",
  "#8f9092",
  "#8f6458",
  "#d6bfae",
  "#b78f86",
  "#a3857a",
  "#a5605a",
  "#c3a493",
  "#877d7b",
];
/** Tone and pattern of a number made by `paver_of` in communities.py. */
export const paverAt = (code: number) => ({
  tone: PAVER_TONES[Math.floor(code / PATTERNS.length)] ?? PAVER_TONES[0],
  pattern: code % PATTERNS.length,
});

/** Bytes per kind of house. */
export const ROW = 60;

type RGB = [number, number, number];
type Of<T extends readonly string[]> = T[number];

export interface Style {
  /** Set for outbuildings; their street side is the one towards the house. */
  hut: Of<typeof HUTS> | null;
  floors: number;
  roof: Of<typeof ROOFS>;
  cover: Of<typeof COVERS>;
  roofColor: RGB;
  /** Rise per metre. */
  pitch: number;
  overhang: number;
  parapet: number;
  coping: Of<typeof COPINGS>;
  balcony: Of<typeof BALCONIES>;
  shape: number;
  surround: number;
  glass: number;
  /** Windows side by side. */
  group: number;
  mashrabiya: boolean;
  /** Share of the wall that is window. */
  share: number;
  frame: RGB;
  second: Of<typeof SECONDS>;
  secondColor: RGB;
  material: number;
  door: RGB;
  entrance: Of<typeof ENTRANCES>;
  garage: Of<typeof GARAGES>;
  extras: Set<Of<typeof EXTRAS>>;
  things: Set<Of<typeof THINGS>>;
  /** The lower part on the street side, depth 0 if there is none. */
  front: {
    openings: number;
    roof: Of<typeof FRONT_ROOFS>;
    depth: number;
    /** False where the garage lies under the first floor. */
    low: boolean;
  };
  raised: number;
  wall: {
    kind: Of<typeof WALLS>;
    top: Of<typeof TOPS>;
    cap: Of<typeof CAPS>;
    height: number;
    color: RGB | null;
    piers: number;
    panel: RGB | null;
    back: number;
  };
  gate: { kind: Of<typeof GATES>; colors: RGB[] };
  shade: Of<typeof SHADES>;
  ground: Of<typeof FRONTS>;
  /** Paving in front of the house, see paverAt, or -1. */
  paver: number;
  /** Metres between the trees along the street, 0 if unknown. */
  trees: number;
  /** The same models repeat, instead of every owner building his own. */
  series: boolean;
}

const from = <T>(list: readonly T[], k: number) => list[k] ?? list[0];

export function styleAt(rows: ArrayLike<number>, k: number): Style {
  const b = (i: number) => rows[k * ROW + i];
  const rgb = (i: number): RGB => [b(i), b(i + 1), b(i + 2)];
  const known = (i: number) => (b(i) + b(i + 1) + b(i + 2) ? rgb(i) : null);
  const bits = <T>(list: readonly T[], value: number) =>
    new Set(list.filter((_, i) => value & (1 << i)));
  return {
    hut: b(0) === 1 ? from(HUTS, b(56)) : null,
    floors: Math.max(b(1), 1),
    roof: from(ROOFS, b(2) & 15),
    cover: from(COVERS, b(2) >> 4),
    roofColor: rgb(3),
    pitch: Math.tan((b(6) * Math.PI) / 180),
    overhang: b(7) / 20,
    parapet: b(8) / 20,
    coping: from(COPINGS, b(9) & 15),
    balcony: from(BALCONIES, b(9) >> 4),
    shape: b(10) & 15,
    surround: b(10) >> 4,
    glass: b(11) & 15,
    group: (b(11) >> 4) & 3 || 1,
    mashrabiya: b(11) > 127,
    share: b(12) / 255,
    frame: rgb(13),
    secondColor: rgb(16),
    second: from(SECONDS, b(19) & 15),
    material: b(19) >> 4,
    door: rgb(20),
    entrance: from(ENTRANCES, b(23) & 15),
    garage: from(GARAGES, b(23) >> 4),
    extras: bits(EXTRAS, b(24) + (b(25) & 15) * 256),
    things: bits(THINGS, b(25) >> 4),
    front: {
      openings: b(26) & 3,
      roof: from(FRONT_ROOFS, (b(26) >> 2) & 3),
      depth: b(27) / 10,
      low: b(26) < 16,
    },
    raised: b(28) / 20,
    wall: {
      kind: from(WALLS, b(29) & 15),
      top: from(TOPS, b(29) >> 4),
      cap: from(CAPS, b(34) >> 4),
      height: b(30) / 10,
      color: known(31),
      piers: b(39) / 10,
      panel: known(40),
      back: b(43) / 10,
    },
    gate: {
      kind: from(GATES, b(34) & 15),
      colors: [35, 44, 47].map(known).filter((c): c is RGB => !!c),
    },
    shade: from(SHADES, b(38) & 15),
    ground: from(FRONTS, b(38) >> 4),
    paver: b(54) - 1,
    trees: b(55),
    series: (b(50) & 1) === 1,
  };
}

export const GROUNDS = [
  "none",
  "shops",
  "lobby",
  "parking",
  "flats",
  "arcade",
] as const;
export const ENDS = ["as front", "small windows", "blank"] as const;
export const COOLING = [
  "none",
  "split on walls",
  "on balconies",
  "window units",
] as const;
export const TOWERS = ["none", "ends", "corner", "entrance"] as const;
export const ROUND = ["square", "round", "octagon"] as const;
export const HATS = ["flat", "tiles", "dome"] as const;

/** What a community adds to the facades of its blocks of flats. */
export interface Block {
  ground: Of<typeof GROUNDS>;
  ends: Of<typeof ENDS>;
  cooling: Of<typeof COOLING>;
  /** Cooling units per window. */
  units: number;
  /** Metres the first floor stands out over the pavement. */
  overhang: number;
  /** Height of an unbroken band of shop signs, 0 for none. */
  boards: number;
  /** Storeys at the top that stand back, and whether they are glazed. */
  back: number;
  glazed: boolean;
  tower: {
    at: Of<typeof TOWERS>;
    shape: Of<typeof ROUND>;
    hat: Of<typeof HATS>;
    rise: number;
  };
  roof: Of<typeof ROOFS>;
  cover: Of<typeof COVERS>;
  roofColor: RGB;
  pitch: number;
  coping: Of<typeof COPINGS>;
  balcony: Of<typeof BALCONIES>;
  /** Upright strips from the ground to the roof, each in its own colour. */
  strips: { width: number; tones: { color: RGB; share: number }[] };
}

export function blockAt(rows: ArrayLike<number>, k: number): Block {
  const b = (i: number) => rows[k * ROW + i];
  const rgb = (i: number): RGB => [b(i), b(i + 1), b(i + 2)];
  return {
    ground: from(GROUNDS, b(1)),
    ends: from(ENDS, b(2)),
    cooling: from(COOLING, b(3)),
    units: b(4) / 50,
    overhang: b(5) / 10,
    boards: b(6) / 10,
    back: b(7) & 127,
    glazed: b(7) > 127,
    tower: {
      at: from(TOWERS, b(8) & 3),
      shape: from(ROUND, (b(8) >> 2) & 3),
      hat: from(HATS, b(8) >> 4),
      rise: b(9) / 10,
    },
    roof: from(ROOFS, b(10) & 15),
    cover: from(COVERS, b(10) >> 4),
    roofColor: rgb(11),
    pitch: Math.tan((b(14) * Math.PI) / 180),
    coping: from(COPINGS, b(15) & 15),
    balcony: from(BALCONIES, b(15) >> 4),
    strips: {
      width: b(17) / 5,
      tones: Array.from({ length: Math.min(b(16), 5) }, (_, i) => ({
        color: rgb(18 + i * 4),
        share: b(21 + i * 4) / 255,
      })),
    },
  };
}

export const CLADDING = ["ribbed sheet", "block", "panels", "glass"] as const;
export const SPANS = ["flat", "gable", "arched", "saw-tooth"] as const;
export const DOORS = ["none", "roller", "sliding"] as const;
export const BANDS = ["none", "eaves", "base", "middle"] as const;
export const PANES = [
  "none",
  "high strip",
  "small squares",
  "shop glass",
  "rooflights",
] as const;

/** A shed, workshop or warehouse. */
export interface Hall {
  cladding: number;
  roof: Of<typeof SPANS>;
  roofColor: RGB;
  pitch: number;
  /** Height of a flat front that hides the gables, 0 for none. */
  parapet: number;
  doors: number;
  door: { width: number; height: number; color: RGB; every: number };
  base: { height: number; color: RGB };
  band: { at: number; height: number; color: RGB };
  windows: number;
  canopy: number;
  /** Storeys of offices along the front, 0 for none. */
  office: number;
  officeColor: RGB;
  glass: number;
  /** Boards over the doors. */
  sign: boolean;
}

export function hallAt(rows: ArrayLike<number>, k: number): Hall {
  const b = (i: number) => rows[k * ROW + i];
  const rgb = (i: number): RGB => [b(i), b(i + 1), b(i + 2)];
  return {
    cladding: b(1),
    roof: from(SPANS, b(2)),
    roofColor: rgb(3),
    pitch: Math.tan((b(6) * Math.PI) / 180),
    parapet: b(7) / 20,
    doors: b(8),
    door: {
      width: b(9) / 10,
      height: b(10) / 10,
      color: rgb(11),
      every: b(14) / 5,
    },
    base: { height: b(15) / 10, color: rgb(16) },
    band: { at: b(19), height: b(20) / 10, color: rgb(21) },
    windows: b(24),
    canopy: b(25) / 10,
    office: b(26),
    officeColor: rgb(27),
    glass: b(30),
    sign: b(31) > 0,
  };
}

/** Accent colours the shader knows by number: cornices, window bands, plinths. */
export const TRIM = [
  "#f4f1ea",
  "#ece0c4",
  "#d9c59a",
  "#c9ab74",
  "#c79a55",
  "#b9683f",
  "#7d5638",
  "#4a3526",
  "#cfcdc8",
  "#9b9a96",
  "#4c4d4f",
  "#202224",
  "#cdbb9d",
  "#dcb79c",
  "#8f7d54",
  "#b9c7cf",
].map(
  (c): RGB => [
    Number.parseInt(c.slice(1, 3), 16),
    Number.parseInt(c.slice(3, 5), 16),
    Number.parseInt(c.slice(5, 7), 16),
  ],
);

/** The number of the accent colour nearest to one. */
export function trimOf(c: ArrayLike<number>) {
  let best = 0;
  let least = Infinity;
  TRIM.forEach((t, i) => {
    const d =
      (t[0] - c[0]) ** 2 + (t[1] - c[1]) ** 2 * 1.6 + (t[2] - c[2]) ** 2 * 0.8;
    if (d < least) [least, best] = [d, i];
  });
  return best;
}
