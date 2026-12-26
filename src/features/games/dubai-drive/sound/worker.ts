/// <reference lib="webworker" />
// Makes sounds and finds the places they come from, away from the page and from
// the workers that build the city.
import { fetchPacked, stamped } from "../format";
import { shoreOf, type TileSounds, tileSounds } from "./places";
import { make, type Sound, type Take } from "./synth";

export type Order =
  | { id: number; type: "make"; sound: Sound }
  | {
      id: number;
      type: "tile";
      url: string;
      origin: [number, number];
    }
  | { id: number; type: "shore"; url: string };
export type Answer =
  | { id: number; result: Take | TileSounds | Float32Array<ArrayBuffer> }
  | { id: number; result: null };

async function shore(url: string) {
  const response = await fetch(stamped(url));
  if (!response.ok) throw new Error(url);
  const image = await createImageBitmap(await response.blob(), {
    colorSpaceConversion: "none",
    premultiplyAlpha: "none",
  });
  const { width, height } = image;
  const ctx = new OffscreenCanvas(width, height).getContext("2d", {
    willReadFrequently: true,
  });
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(image, 0, 0);
  image.close();
  const { data } = ctx.getImageData(0, 0, width, height);
  return shoreOf((i, j) => data[(j * width + i) * 4], width);
}

async function run(order: Order) {
  if (order.type === "make") return make(order.sound);
  if (order.type === "shore") return shore(order.url);
  return tileSounds(await fetchPacked(order.url), order.origin);
}

self.onmessage = async ({ data }: MessageEvent<Order>) => {
  let result: Answer["result"] = null;
  try {
    result = await run(data);
  } catch {
    // Without its sounds a place is silent; the game goes on.
  }
  const lent =
    result === null
      ? []
      : ArrayBuffer.isView(result)
        ? [result.buffer]
        : "channels" in result
          ? result.channels.map((c) => c.buffer)
          : Object.values(result).map(
              (v: Float32Array<ArrayBuffer>) => v.buffer,
            );
  self.postMessage({ id: data.id, result } as Answer, lent);
};
