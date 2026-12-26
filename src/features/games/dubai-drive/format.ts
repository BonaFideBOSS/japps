// Reader for the packed map files produced by scripts/dubai-map.

export type Arrays = Record<
  string,
  Int16Array | Uint16Array | Uint8Array | Int8Array | Int32Array
>;

export interface Packed {
  meta: Record<string, unknown>;
  arrays: Arrays;
}

const types = {
  i2: Int16Array,
  u2: Uint16Array,
  u1: Uint8Array,
  i1: Int8Array,
  i4: Int32Array,
} as const;

export function unpack(buffer: ArrayBuffer): Packed {
  const headerSize = new DataView(buffer).getUint32(0, true);
  const meta = JSON.parse(
    new TextDecoder().decode(new Uint8Array(buffer, 4, headerSize)),
  ) as { a: [string, keyof typeof types, number][] } & Record<string, unknown>;
  const arrays: Arrays = {};
  let offset = 4 + headerSize;
  for (const [name, type, size] of meta.a) {
    const array = new types[type](buffer, offset, size);
    arrays[name] = array;
    offset += Math.ceil(array.byteLength / 4) * 4;
  }
  return { meta, arrays };
}

export async function gunzip(response: Response): Promise<ArrayBuffer> {
  if (!response.ok || !response.body)
    throw new Error(`Map file unavailable (${response.status})`);
  return new Response(
    response.body.pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
}

/**
 * A file of the map with the stamp of all of its content, see next.config.ts. Browsers
 * may keep it as long as they like, and ask anew once the map has changed: whoever
 * comes again, or drives back, asks the server for next to nothing.
 */
export function stamped(url: string) {
  const stamp = process.env.NEXT_PUBLIC_DUBAI_DATA;
  return stamp ? `${url}?v=${stamp}` : url;
}

export async function fetchPacked(url: string, signal?: AbortSignal) {
  return unpack(await gunzip(await fetch(stamped(url), { signal })));
}

/** Undo the per-line delta coding, returning metres in tile space. */
export function decodeLines(
  xy: ArrayLike<number>,
  counts: ArrayLike<number>,
  scale: number,
): Float32Array {
  const out = new Float32Array(xy.length);
  let k = 0;
  for (let i = 0; i < counts.length; i++) {
    let x = 0;
    let z = 0;
    for (let j = 0; j < counts[i]; j++, k += 2) {
      x += xy[k];
      z += xy[k + 1];
      out[k] = x * scale;
      out[k + 1] = z * scale;
    }
  }
  return out;
}
