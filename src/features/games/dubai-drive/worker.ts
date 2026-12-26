/// <reference lib="webworker" />

import {
  compress,
  compressSpread,
  type PackedPicture,
  type Packing,
  packs,
  spread,
} from "./compress";
import { fetchPacked, gunzip, type Packed, stamped } from "./format";
import {
  buildLanes,
  buildMajorRoads,
  buildTile,
  type Fitout,
  fitout,
  type Lanes,
  type MeshData,
  occupied,
  type TileData,
  tileGround,
} from "./geometry";
import { greensAt, readGreens, SPOTS } from "./greens";
import { decodeHeights, decodeRelief, decodeStill } from "./grid";
import { paintGround, paintSurface, SURFACE } from "./ground-paint";
import { measure, split } from "./mesh";
import { FINE, groundMesh, type ReliefMesh } from "./relief";
import { buildStreet, drawLettering } from "./street";
import type { TowerParts } from "./towers/near-by";
import { closeTower } from "./towers/raise";
import { towersOf } from "./towers/tile";

export type Request = {
  id: number;
  type:
    | "block"
    | "tile"
    | "lanes"
    | "relief"
    | "fit"
    | "tower"
    | "street"
    | "pack";
  i: number;
  j: number;
  base: string;
  /** Ground paint resolution for tiles. */
  size?: number;
  water?: boolean;
  roads?: boolean;
  /** To pack: a drawing, or the address of a file, and its new size. */
  image?: ImageBitmap;
  file?: string;
  wide?: number;
  high?: number;
  alpha?: boolean;
  /** Picture blocks this device reads. */
  packing?: Packing;
  /** Which 250 m square of the tile, for street detail. */
  square?: number;
  /** Corner of a fit-out square inside its tile. */
  x?: number;
  z?: number;
  /** Number of a described tower in its tile. */
  tower?: number;
};

/** A picture for the graphics card: packed, plain pixels or an image. */
export type Picture =
  PackedPicture | { pixels: Uint8Array; size: number } | ImageBitmap;

export type BlockResult = {
  heights: Float32Array;
  /** Dune and rock strength per terrain node. */
  relief: Int8Array | null;
  /** How sheltered its water is, see decodeStill. */
  still: Uint8Array | null;
  photo: Picture;
  water: ImageBitmap | null;
  roads: MeshData[];
};
/** Balconies, porches and shop fronts of a square, see fitout.ts. */
export type FitResult = Omit<Fitout, "solid"> & { solid: MeshData[] };
/** Kerbs and furniture of one square, with the lettering of its signs. */
export type StreetResult = {
  street: MeshData | null;
  text: MeshData | null;
  letters: ImageBitmap | null;
};
export type TileResult = {
  tile: TileData;
  paint: Picture | null;
  surface: Picture | null;
};
export type Response =
  | {
      id: number;
      ok: true;
      result:
        | BlockResult
        | TileResult
        | Lanes
        | ReliefMesh
        | FitResult
        | TowerParts
        | StreetResult
        | Picture;
    }
  | { id: number; ok: false; error: string };

interface Terrain {
  heights: Float32Array;
  relief: Int8Array | null;
  still: Uint8Array | null;
}
const terrains = new Map<string, Promise<Terrain>>();

function terrain(base: string, i: number, j: number) {
  const key = `${i}_${j}`;
  let h = terrains.get(key);
  if (!h) {
    h = fetch(stamped(`${base}/ground/${key}.bin`)).then(async (response) => {
      const data = await gunzip(response);
      return {
        heights: decodeHeights(data),
        relief: decodeRelief(data),
        still: decodeStill(data),
      };
    });
    h.catch(() => terrains.delete(key));
    terrains.set(key, h);
  }
  return h;
}

/** Where trees stand on the photos of the last few squares of 8 km. */
const groves = new Map<string, Promise<Int8Array | null>>();
function grove(base: string, i: number, j: number) {
  const key = `${i}_${j}`;
  let map = groves.get(key);
  if (!map) {
    map = (async () => {
      if (typeof OffscreenCanvas === "undefined") return null;
      const image = await picture(`${base}/ground/${key}.webp`);
      const size = SPOTS * 4;
      const ctx = new OffscreenCanvas(size, size).getContext("2d", {
        willReadFrequently: true,
      });
      ctx?.drawImage(image, 0, 0, size, size);
      image.close();
      return ctx && readGreens(ctx.getImageData(0, 0, size, size).data, size);
    })().catch(() => null);
    groves.set(key, map);
    if (groves.size > 4) groves.delete(groves.keys().next().value as string);
  }
  return map;
}

async function picture(url: string) {
  const response = await fetch(stamped(url));
  if (!response.ok) throw new Error(`Map image unavailable: ${url}`);
  return createImageBitmap(await response.blob(), {
    colorSpaceConversion: "none",
    premultiplyAlpha: "none",
  });
}

/** Scales a picture to a size that can be packed and does so. */
function shrink(
  image: ImageBitmap,
  packing: Packing,
  alpha: boolean,
  wide = 1024,
  high = wide,
  light = false,
): Picture {
  if (!packs(packing, alpha) || typeof OffscreenCanvas === "undefined")
    return image;
  const ctx = new OffscreenCanvas(wide, high).getContext("2d", {
    willReadFrequently: true,
  });
  if (!ctx) return image;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, wide, high);
  const { data } = ctx.getImageData(0, 0, wide, high);
  if (alpha)
    for (let i = 0; i < data.length; i += 4)
      for (let c = 0; c < 3; c++)
        data[i + c] = (data[i + c] * data[i + 3]) / 255;
  image.close();
  return compress(data, wide, high, packing, alpha, light) as PackedPicture;
}

const pack = (
  pixels: Uint8Array | null,
  size: number,
  packing: Packing,
): Picture | null =>
  pixels && (compress(pixels, size, size, packing, true) ?? { pixels, size });

/** Paint over the ground is see-through in places. */
const packPaint = (
  pixels: Uint8Array | null,
  size: number,
  packing: Packing,
): Picture | null => {
  if (!pixels) return null;
  const levels = spread(pixels, size, size);
  return compressSpread(levels, packing) ?? { pixels: levels[0].p, size };
};

/** Street files stay unpacked while their squares are being built. */
const streets = new Map<string, Promise<Packed>>();
function streetFile(base: string, name: string) {
  let file = streets.get(name);
  if (file) streets.delete(name);
  else {
    file = fetchPacked(`${base}/street/${name}.bin`);
    file.catch(() => streets.delete(name));
  }
  streets.set(name, file);
  if (streets.size > 4) streets.delete(streets.keys().next().value as string);
  return file;
}

/** The last few tiles stay unpacked: details near the camera are cut from them. */
const recent = new Map<
  string,
  { packed: Packed; busy: ReturnType<typeof occupied> }
>();
async function unpackedTile(base: string, name: string) {
  let tile = recent.get(name);
  recent.delete(name);
  if (!tile) {
    const packed = await fetchPacked(`${base}/tiles/${name}.bin`);
    tile = { packed, busy: occupied(packed) };
  }
  recent.set(name, tile);
  for (const old of recent.keys()) {
    if (recent.size <= 5) break;
    recent.delete(old);
  }
  return tile;
}

async function run(
  r: Request,
): Promise<
  | BlockResult
  | TileResult
  | Lanes
  | ReliefMesh
  | FitResult
  | TowerParts
  | StreetResult
  | Picture
> {
  const name = `${r.i}_${r.j}`;
  if (r.type === "pack") {
    const image = r.image ?? (await picture(`${r.base}/${r.file}`));
    // Drawings go to the card as colours, the files of the map as numbers.
    const { alpha, wide, high } = r;
    return shrink(image, r.packing ?? null, !!alpha, wide, high, !!r.image);
  }
  if (r.type === "street") {
    const [h, packed] = await Promise.all([
      terrain(r.base, r.i >> 2, r.j >> 2),
      streetFile(r.base, name),
    ]);
    const { mesh, text } = buildStreet(
      packed,
      r.square ?? 0,
      tileGround(h.heights, r.i, r.j, h.relief),
    );
    return {
      street: mesh,
      text: text?.mesh ?? null,
      letters: text && drawLettering(text),
    };
  }
  if (r.type === "lanes") {
    const [h, packed] = await Promise.all([
      terrain(r.base, r.i >> 2, r.j >> 2),
      fetchPacked(`${r.base}/tiles/${name}.bin`),
    ]);
    return buildLanes(packed, tileGround(h.heights, r.i, r.j, h.relief));
  }
  if (r.type === "relief") {
    const h = await terrain(r.base, r.i >> 2, r.j >> 2);
    return groundMesh(h.heights, h.relief, r.i, r.j, FINE);
  }
  if (r.type === "fit") {
    const [h, { packed, busy }] = await Promise.all([
      terrain(r.base, r.i >> 2, r.j >> 2),
      unpackedTile(r.base, name),
    ]);
    const { solid, ...rest } = fitout(
      packed,
      tileGround(h.heights, r.i, r.j),
      busy,
      r.x ?? 0,
      r.z ?? 0,
    );
    // No piece weighs more than what goes to the graphics card in one frame.
    return { solid: split(solid, 18000), ...rest };
  }
  if (r.type === "tower") {
    const [h, { packed }] = await Promise.all([
      terrain(r.base, r.i >> 2, r.j >> 2),
      unpackedTile(r.base, name),
    ]);
    const { solid, glass } = closeTower(
      towersOf(packed)[r.tower ?? 0],
      tileGround(h.heights, r.i, r.j, h.relief),
    );
    return {
      solid: solid.build("aWall", 4, "aColor"),
      glass: glass.build("aWall", 4, "aColor"),
    };
  }
  if (r.type === "block") {
    const [h, photo, water, packed] = await Promise.all([
      terrain(r.base, r.i, r.j),
      picture(`${r.base}/ground/${name}.webp`).then((image) =>
        shrink(image, r.packing ?? null, false),
      ),
      r.water ? picture(`${r.base}/ground/${name}w.webp`) : null,
      r.roads ? fetchPacked(`${r.base}/roads/${name}.bin`) : null,
    ]);
    return {
      heights: h.heights.slice(),
      relief: h.relief?.slice() ?? null,
      still: h.still?.slice() ?? null,
      photo,
      water,
      roads: split(packed && buildMajorRoads(packed, h.heights), 16000),
    };
  }
  const [h, packed, trees] = await Promise.all([
    terrain(r.base, r.i >> 2, r.j >> 2),
    fetchPacked(`${r.base}/tiles/${name}.bin`),
    grove(r.base, r.i >> 2, r.j >> 2),
  ]);
  const tile = buildTile(
    packed,
    tileGround(h.heights, r.i, r.j, h.relief),
    trees ? greensAt(trees, r.i, r.j) : undefined,
  );
  const packing = r.packing ?? null;
  const { beds, yards, points } = tile;
  const paint = r.size ? paintGround(packed, r.size, beds, yards) : null;
  const surface = paintSurface(packed, beds, yards, points);
  // They are in the paintings now; the page has no use for so long a list.
  tile.beds = tile.yards = [];
  return {
    tile,
    paint: packPaint(paint, r.size ?? 0, packing),
    surface: pack(surface, SURFACE, packing),
  };
}

function buffers(value: unknown, found = new Set<Transferable>()) {
  if (ArrayBuffer.isView(value)) found.add(value.buffer as ArrayBuffer);
  else if (value instanceof ImageBitmap) found.add(value);
  else if (value && typeof value === "object")
    for (const v of Object.values(value)) buffers(v, found);
  return found;
}

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  try {
    const result = await run(data);
    measure(result);
    self.postMessage({ id: data.id, ok: true, result } satisfies Response, [
      ...buffers(result),
    ]);
  } catch (error) {
    self.postMessage({
      id: data.id,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    } satisfies Response);
  }
};
