// How much each device is asked to draw. Everything that costs time or memory on
// the graphics card is decided here, so the rest of the game only reads it.
// One number says it all: 0 is the smoothest picture, 1 the most detailed.

/** Where the slider stands: a share from 0 to 1, or chosen by the game. */
export type Choice = number | "auto";

export interface Quality {
  /** The share from 0 to 1 all of this follows from. */
  share: number;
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
  /** Samples per pixel in the high dynamic range picture. */
  samples: number;
  /** Rays per pixel that look for corners and contact shadows; 0 for none. */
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
  /** Most triangles spent on such plants. */
  leafage: number;
  /** Distance up to which kerbs and street furniture are shown. */
  streets: number;
  /** Distance up to which facades have real balconies and signs. */
  fit: number;
  /** Bytes that hand-made models may take; phones never get more than 52 MB. */
  models: number;
  /** Multiplies the distances at which railings and other small parts show. */
  reach: number;
  /**
   * How much moves: 0 plants nearby, water, flags and thin clouds; 1 also
   * distant plants, shadows of clouds and blown sand; 2 also heaped clouds and
   * hot air; 3 also the shadows of leaves.
   */
  motion: number;
}

/** Four settings along the way from 0 to 1; the rest lies in between. */
const stops: Omit<Quality, "share">[] = [
  {
    blockRadius: 12000,
    tileRadius: 1400,
    paint: 1024,
    shadow: 1024,
    close: 0,
    pixels: 0.95e6,
    ratio: 1.25,
    samples: 2,
    occlusion: 0,
    mirror: 0,
    lamps: 128,
    detail: 512,
    trees: 0.55,
    foliage: { atlas: 1024, photo: 64, full: 0.55 },
    leaves: 45,
    leafage: 0.12e6,
    streets: 150,
    fit: 100,
    models: 45e6,
    reach: 0.5,
    motion: 0,
  },
  {
    blockRadius: 17000,
    tileRadius: 2000,
    paint: 1024,
    shadow: 1536,
    close: 0,
    pixels: 1.9e6,
    ratio: 1.5,
    samples: 2,
    occlusion: 6,
    mirror: 64,
    lamps: 192,
    detail: 512,
    trees: 0.85,
    foliage: { atlas: 1024, photo: 96, full: 0.75 },
    leaves: 80,
    leafage: 0.3e6,
    streets: 230,
    fit: 180,
    models: 70e6,
    reach: 0.95,
    motion: 1,
  },
  {
    blockRadius: 24000,
    tileRadius: 2900,
    paint: 2048,
    shadow: 2048,
    close: 1536,
    pixels: 3.7e6,
    ratio: 2,
    samples: 4,
    occlusion: 10,
    mirror: 128,
    lamps: 256,
    detail: 1024,
    trees: 1,
    foliage: { atlas: 2048, photo: 128, full: 1 },
    leaves: 150,
    leafage: 0.8e6,
    streets: 380,
    fit: 280,
    models: 128e6,
    reach: 1.6,
    motion: 2,
  },
  {
    blockRadius: 30000,
    tileRadius: 4000,
    paint: 2048,
    shadow: 3072,
    close: 2048,
    pixels: 8.3e6,
    ratio: 2,
    samples: 4,
    occlusion: 16,
    mirror: 256,
    lamps: 384,
    detail: 1024,
    trees: 1,
    foliage: { atlas: 2048, photo: 160, full: 1.35 },
    leaves: 260,
    leafage: 2e6,
    streets: 620,
    fit: 420,
    models: 140e6,
    reach: 2.6,
    motion: 3,
  },
];

/** These change smoothly; all others jump at the middle between two stops. */
const SMOOTH = [
  "blockRadius",
  "tileRadius",
  "pixels",
  "ratio",
  "trees",
  "leaves",
  "leafage",
  "streets",
  "fit",
  "models",
  "reach",
] as const;

export function qualityOf(share: number): Quality {
  const at = Math.min(Math.max(share, 0), 1) * (stops.length - 1);
  const k = Math.min(Math.floor(at), stops.length - 2);
  const t = at - k;
  const [a, b] = [stops[k], stops[k + 1]];
  const mixed = { ...(t < 0.5 ? a : b) };
  for (const key of SMOOTH) mixed[key] = a[key] + (b[key] - a[key]) * t;
  return { share, ...mixed };
}

/**
 * Below this a world is made without the high dynamic range picture and the
 * finest light. Everything else can change while the game runs.
 */
export const PLAIN = 0.17;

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
 * A careful first guess. The frame governor corrects the rest while playing: it
 * lowers the resolution before it lets anything nearby disappear.
 */
export function guessShare(d: Device): number {
  const card = d.card.toLowerCase();
  if (/swiftshader|llvmpipe|software|basic render/.test(card)) return 0;
  if (d.texture < 8192) return 0;
  if (d.touch) {
    const strong =
      /apple (a1[5-9]|a[2-9]\d|m\d)|adreno \(tm\) (7[3-9]|8)\d|mali-g7[1-9]\d|immortalis|xclipse/.test(
        card,
      );
    // Phones hide their model behind "Apple GPU"; cores tell old from new.
    const apple = /apple gpu/.test(card) && d.cores >= 6;
    return strong || apple ? 0.35 : 0.05;
  }
  const strong =
    /rtx|radeon rx (6[6-9]|7|9)\d|radeon pro w|quadro rtx|arc [ab]\d|apple m([2-9]|1 (pro|max|ultra))/;
  if (strong.test(card)) return 0.8;
  if (/apple m\d|apple gpu|gtx 1[06]\d|radeon rx|geforce/.test(card))
    return 0.7;
  if (/intel|uhd|iris|hd graphics|vega|radeon\(tm\) graphics/.test(card))
    return 0.35;
  return d.cores >= 8 && (d.memory === 0 || d.memory >= 8) ? 0.65 : 0.35;
}

/** The same guess for the device this page runs on. */
export function shareHere(): number {
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return 0;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const share = guessShare({
    card: String(
      gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "",
    ),
    touch: window.matchMedia("(pointer: coarse)").matches,
    cores: navigator.hardwareConcurrency ?? 8,
    memory: (navigator as { deviceMemory?: number }).deviceMemory ?? 0,
    texture: gl.getParameter(gl.MAX_TEXTURE_SIZE),
  });
  // Browsers allow only a few open contexts.
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return share;
}

const KEY = "japps:dubai-drive:graphics";

/** Names of the levels that came before the slider. */
const old: Record<string, number> = {
  low: 0,
  medium: 0.35,
  high: 0.7,
  ultra: 1,
};

/** The player's saved wish; anything unexpected counts as automatic. */
export function savedChoice(): Choice {
  try {
    const value = localStorage.getItem(KEY);
    if (!value) return "auto";
    if (Object.hasOwn(old, value)) return old[value];
    const share = Number(value);
    return share >= 0 && share <= 1 ? share : "auto";
  } catch {
    return "auto";
  }
}

export function saveChoice(choice: Choice) {
  try {
    localStorage.setItem(KEY, String(choice));
  } catch {
    // Private windows may refuse; the choice then lasts for this visit.
  }
}
