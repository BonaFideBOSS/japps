/// <reference lib="webworker" />

// Builds the hand-made models away from the page, one after the other, and
// sends them over as parcels.
import * as THREE from "three";
import { standIns } from "../foliage";
import { gifts, Packer } from "./pack";
import type { Parcel } from "./parcel";
import { type Place, type Site, Yard } from "./yard";

export type Order =
  /** `leaves` is the share of all leaves the plants of this world have. */
  | { type: "open"; site: Site; leaves: number }
  | { type: "build"; id: number }
  /** A sharp picture of the ground, `scale` points per metre. */
  | { type: "draw"; id: number; scale: number; job: number };
export type Answer =
  | { type: "places"; places: Place[]; from: number; last: boolean }
  | { type: "built"; id: number; parcel: Parcel; passing: boolean }
  /** This one has to be built on the page. */
  | { type: "broken"; id: number; reason: string }
  | { type: "drawn"; job: number; image: ImageBitmap | null }
  /** The file of the metro did not load; the rest goes on. */
  | { type: "lost" }
  /** Nothing can be built here. */
  | { type: "unable"; reason: string };

// Signs and painted ground are drawn as a page would draw them.
Object.assign(self, {
  document: { createElement: () => new OffscreenCanvas(1, 1) },
});

const say = (answer: Answer, given: Transferable[] = []) =>
  self.postMessage(answer, given);
const text = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

let yard: Yard | null = null;
let packer: Packer | null = null;

const canDraw = () =>
  typeof OffscreenCanvas !== "undefined" &&
  new OffscreenCanvas(1, 1).getContext("2d") !== null;

/** Pixels in the order the graphics card reads them, lowest row first. */
async function read(texture: THREE.Texture) {
  let canvas = texture.image as OffscreenCanvas;
  const { file } = texture.userData;
  if (file) {
    const answer = await fetch(new URL(file, self.location.origin));
    if (!answer.ok) throw new Error(`Picture unavailable: ${file}`);
    const image = await createImageBitmap(await answer.blob(), {
      colorSpaceConversion: "none",
      premultiplyAlpha: "none",
    });
    canvas = new OffscreenCanvas(image.width, image.height);
    canvas.getContext("2d")?.drawImage(image, 0, 0);
    image.close();
  }
  const { width, height } = canvas;
  const { data } = (
    canvas.getContext("2d") as OffscreenCanvasRenderingContext2D
  ).getImageData(0, 0, width, height);
  const pixels = new Uint8Array(data.buffer);
  if (texture.flipY) {
    const row = width * 4;
    const kept = new Uint8Array(row);
    for (let a = 0, b = (height - 1) * row; a < b; a += row, b -= row) {
      kept.set(pixels.subarray(a, a + row));
      pixels.copyWithin(a, b, b + row);
      pixels.set(kept, b);
    }
  }
  return { width, height, pixels };
}

async function open({ base, ...site }: Site, leaves: number) {
  if (!canDraw()) return say({ type: "unable", reason: "No canvas" });
  const structure = new THREE.MeshStandardMaterial();
  packer = new Packer({ structure, ...standIns(leaves) }, read);
  yard = new Yard({ base, ...site }, structure);
  const places = yard.places();
  say({ type: "places", places, from: 0, last: false });
  for (let tries = 3; ; tries--)
    try {
      await yard.addMetro(base);
      const from = places.length;
      say({ type: "places", places: yard.places(from), from, last: true });
      return;
    } catch {
      if (tries <= 1) return say({ type: "lost" });
      await new Promise((done) => setTimeout(done, 4000));
    }
}

async function build(id: number) {
  if (!yard || !packer) throw new Error("The yard is closed");
  const group = yard.build(id);
  const passing = yard.passing(id);
  const parcel = await packer.pack(group, passing);
  yard.clear(id);
  say({ type: "built", id, parcel, passing }, gifts(parcel));
}

async function draw(id: number, scale: number, job: number) {
  const canvas = packer?.drawings.get(id)?.(scale);
  const image =
    canvas &&
    (await createImageBitmap(canvas, {
      premultiplyAlpha: "none",
      colorSpaceConversion: "none",
    }));
  say({ type: "drawn", job, image: image ?? null }, image ? [image] : []);
}

/** One after the other: what two models share must be sent before it is used. */
let line = Promise.resolve();

self.onmessage = ({ data }: MessageEvent<Order>) => {
  if (data.type === "open") {
    open(data.site, data.leaves).catch((error) =>
      say({ type: "unable", reason: text(error) }),
    );
    return;
  }
  line = line
    .then(() =>
      data.type === "build"
        ? build(data.id)
        : draw(data.id, data.scale, data.job),
    )
    .catch((error) =>
      say(
        data.type === "build"
          ? { type: "broken", id: data.id, reason: text(error) }
          : { type: "drawn", job: data.job, image: null },
      ),
    );
};
