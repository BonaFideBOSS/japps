/// <reference lib="webworker" />
import { fetchPacked, gunzip } from "./format";
import {
  buildMajorRoads,
  buildTile,
  type MeshData,
  type TileData,
  tileGround,
} from "./geometry";
import { decodeHeights } from "./grid";
import { paintGround } from "./ground-paint";

export type Request = {
  id: number;
  type: "block" | "tile";
  i: number;
  j: number;
  base: string;
  /** Ground paint resolution for tiles. */
  size?: number;
  water?: boolean;
  roads?: boolean;
};

export type BlockResult = {
  heights: Float32Array;
  photo: ImageBitmap;
  water: ImageBitmap | null;
  roads: MeshData | null;
};
export type TileResult = { tile: TileData; paint: ImageBitmap | null };
export type Response =
  | { id: number; ok: true; result: BlockResult | TileResult }
  | { id: number; ok: false; error: string };

const heights = new Map<string, Promise<Float32Array>>();

function blockHeights(base: string, i: number, j: number) {
  const key = `${i}_${j}`;
  let h = heights.get(key);
  if (!h) {
    h = fetch(`${base}/ground/${key}.bin`).then(async (response) =>
      decodeHeights(await gunzip(response)),
    );
    h.catch(() => heights.delete(key));
    heights.set(key, h);
  }
  return h;
}

async function picture(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Map image unavailable: ${url}`);
  return createImageBitmap(await response.blob(), {
    colorSpaceConversion: "none",
    premultiplyAlpha: "none",
  });
}

async function run(r: Request): Promise<BlockResult | TileResult> {
  const name = `${r.i}_${r.j}`;
  if (r.type === "block") {
    const [h, photo, water, packed] = await Promise.all([
      blockHeights(r.base, r.i, r.j),
      picture(`${r.base}/ground/${name}.webp`),
      r.water ? picture(`${r.base}/ground/${name}w.webp`) : null,
      r.roads ? fetchPacked(`${r.base}/roads/${name}.bin`) : null,
    ]);
    return {
      heights: h.slice(),
      photo,
      water,
      roads: packed && buildMajorRoads(packed, h),
    };
  }
  const [h, packed] = await Promise.all([
    blockHeights(r.base, r.i >> 2, r.j >> 2),
    fetchPacked(`${r.base}/tiles/${name}.bin`),
  ]);
  const tile = buildTile(packed, tileGround(h, r.i, r.j));
  const paint = r.size ? paintGround(packed, r.size) : null;
  return { tile, paint: paint?.transferToImageBitmap() ?? null };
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
