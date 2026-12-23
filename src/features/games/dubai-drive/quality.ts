// How much each device is asked to draw. Everything that costs time or memory on
// the graphics card is decided here, so the rest of the game only reads it.

export const LEVELS = ["low", "medium", "high", "ultra"] as const;
export type Level = (typeof LEVELS)[number];
export type Choice = Level | "auto";

export interface Quality {
  level: Level;
  /** Ground pictures (8 km squares) are kept up to this distance. */
  blockRadius: number;
  /** Tiles with real buildings and streets (2 km squares). */
  tileRadius: number;
  /** Width in pixels of the painted ground of one tile. */
  paint: number;
  /** Shadow map width; `close` is a third, very sharp map around the viewer. */
  shadow: number;
  close: number;
  /** Most pixels ever drawn, whatever the screen has. */
  pixels: number;
  /** Largest device pixel ratio that is used. */
  ratio: number;
  /** Samples per pixel in the high dynamic range picture; 0 draws directly. */
  samples: number;
  /** Rays per pixel that look for corners and contact shadows. */
  occlusion: number;
  /** Width of one face of the live reflection of the city; 0 for none. */
  mirror: number;
  /** Width of the map of lamp light at night. */
  lamps: number;
  /** Width of the close-up surface textures. */
  detail: number;
  /** Share of all plants that is drawn. */
  trees: number;
  /** Width of the leaf atlas, of a plant's photograph, and share of leaves. */
  foliage: { atlas: number; photo: number; full: number };
  /** Distance up to which plants show every leaf. */
  leaves: number;
  /** Distance up to which kerbs and street furniture are shown. */
  streets: number;
  /** Distance up to which facades have real balconies and signs. */
  fit: number;
  /** Share of the usual distance at which railings and trimmings show. */
  reach: number;
}

const tiers: Record<Level, Omit<Quality, "level">> = {
  low: {
    blockRadius: 12000,
    tileRadius: 1400,
    paint: 1024,
    shadow: 1024,
    close: 0,
    pixels: 0.95e6,
    ratio: 1.25,
    samples: 0,
    occlusion: 0,
    mirror: 0,
    lamps: 128,
    detail: 512,
    trees: 0.55,
    foliage: { atlas: 1024, photo: 64, full: 0.55 },
    leaves: 38,
    streets: 130,
    fit: 90,
    reach: 0.4,
  },
  medium: {
    blockRadius: 16000,
    tileRadius: 1900,
    paint: 1024,
    shadow: 1536,
    close: 0,
    pixels: 1.6e6,
    ratio: 1.5,
    samples: 2,
    occlusion: 6,
    mirror: 64,
    lamps: 192,
    detail: 512,
    trees: 0.8,
    foliage: { atlas: 1024, photo: 96, full: 0.75 },
    leaves: 55,
    streets: 170,
    fit: 140,
    reach: 0.6,
  },
  high: {
    blockRadius: 21000,
    tileRadius: 2700,
    paint: 2048,
    shadow: 2048,
    close: 1536,
    pixels: 2.8e6,
    ratio: 1.5,
    samples: 4,
    occlusion: 10,
    mirror: 128,
    lamps: 256,
    detail: 1024,
    trees: 1,
    foliage: { atlas: 2048, photo: 128, full: 1 },
    leaves: 80,
    streets: 220,
    fit: 200,
    reach: 0.75,
  },
  ultra: {
    blockRadius: 25000,
    tileRadius: 3400,
    paint: 2048,
    shadow: 3072,
    close: 2048,
    pixels: 5.2e6,
    ratio: 2,
    samples: 4,
    occlusion: 16,
    mirror: 256,
    lamps: 384,
    detail: 1024,
    trees: 1,
    foliage: { atlas: 2048, photo: 128, full: 1.35 },
    leaves: 130,
    streets: 300,
    fit: 280,
    reach: 1,
  },
};

export const qualityOf = (level: Level): Quality => ({
  level,
  ...tiers[level],
});

export interface Device {
  /** Name of the graphics card, if the browser tells. */
  card: string;
  /** Operated by touch: a phone or a tablet. */
  touch: boolean;
  cores: number;
  /** Gigabytes of memory, 0 if unknown. */
  memory: number;
  /** Largest texture side the graphics card accepts. */
  texture: number;
}

/**
 * A careful first guess. The frame governor corrects the rest while playing:
 * it only ever lowers cost inside a level, never the look of nearby things first.
 */
export function guessLevel(d: Device): Level {
  const card = d.card.toLowerCase();
  if (/swiftshader|llvmpipe|software|basic render/.test(card)) return "low";
  if (d.texture < 8192) return "low";
  if (d.touch) {
    const strong =
      /apple (a1[5-9]|a[2-9]\d|m\d)|adreno \(tm\) (7[3-9]|8)\d|mali-g7[1-9]\d|immortalis|xclipse/.test(
        card,
      );
    // Phones hide their model behind "Apple GPU"; cores tell old from new.
    const apple = /apple gpu/.test(card) && d.cores >= 6;
    return strong || apple ? "medium" : "low";
  }
  if (/rtx|radeon rx (6[6-9]|7|9)\d|radeon pro w|quadro rtx|arc a7/.test(card))
    return "high";
  if (/apple m\d|apple gpu|gtx 1[06]\d|radeon rx|geforce/.test(card))
    return "high";
  if (/intel|uhd|iris|hd graphics|vega|radeon\(tm\) graphics/.test(card))
    return "medium";
  return d.cores >= 8 && (d.memory === 0 || d.memory >= 8) ? "high" : "medium";
}

const KEY = "japps:dubai-drive:graphics";

export const isChoice = (value: unknown): value is Choice =>
  value === "auto" || LEVELS.includes(value as Level);

/** The player's saved wish; anything unexpected counts as automatic. */
export function savedChoice(): Choice {
  try {
    const value = localStorage.getItem(KEY);
    return isChoice(value) ? value : "auto";
  } catch {
    return "auto";
  }
}

export function saveChoice(choice: Choice) {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // Private windows may refuse; the choice then lasts for this visit.
  }
}
