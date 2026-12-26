// Builds hand-made models on demand and packs them. Usually several of these are
// at work, each in a worker of its own; where that is not possible, one works on
// the page itself.
import type * as THREE from "three";
import type { Packing } from "../compress";
import { compress, packs } from "../compress";
import { type Draw, gifts, pack } from "./pack";
import type { Parcel, PictureData, Step } from "./parcel";
import { type Place, type Site, Yard } from "./yard";

export type Order =
  | { type: "open"; site: Site; packing: Packing }
  | { type: "build"; id: number; step: Step }
  /** A sharp picture of the ground, `scale` points per metre. */
  | {
      type: "draw";
      id: number;
      step: Step;
      nth: number;
      scale: number;
      job: number;
    };
export type Answer =
  | { type: "places"; places: Place[]; from: number; last: boolean }
  | { type: "built"; id: number; step: Step; parcel: Parcel }
  /** Another one has to try. */
  | { type: "broken"; id: number; step: Step; reason: string }
  | { type: "drawn"; job: number; image: ImageBitmap | null }
  /** The file of the metro did not load; the rest goes on. */
  | { type: "lost" }
  /** Nothing can be built here. */
  | { type: "unable"; reason: string };

export type Say = (answer: Answer, given?: Transferable[]) => void;

const text = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

/** Pictures of more bytes are packed, if they are opaque. */
const LARGE = 1e6;
/** Drawings of so many models are kept for when somebody comes near. */
const KEPT = 40;

export class Crew {
  private yard: Yard | null = null;
  private say: Say;
  private stock: Record<string, THREE.Material | THREE.BufferGeometry>;
  private names: Map<object, string>;
  private packing: Packing = null;
  private drawings = new Map<string, Draw[]>();
  /** Settled once the metro is there, or will never be. */
  private whole: Promise<void> = Promise.resolve();
  /** One after the other. */
  private line: Promise<unknown> = Promise.resolve();

  /** `stock` holds what the page has as well, by the names it knows. */
  constructor(
    stock: Record<string, THREE.Material | THREE.BufferGeometry> & {
      structure: THREE.Material;
    },
    say: Say,
  ) {
    this.stock = stock;
    this.names = new Map(
      Object.entries(stock).map(([name, thing]) => [thing, name]),
    );
    this.say = say;
  }

  hear(order: Order) {
    if (order.type === "open") this.line = this.open(order);
    else this.line = this.line.then(() => this.work(order));
  }

  private async open({ site, packing }: Order & { type: "open" }) {
    this.packing = packing;
    try {
      if (!canvas(1, 1).getContext("2d")) throw new Error("No canvas");
      this.yard = new Yard(site, this.stock.structure as THREE.Material);
      const places = this.yard.places();
      this.say({ type: "places", places, from: 0, last: false });
      this.whole = this.addMetro(this.yard, site.base);
    } catch (error) {
      this.say({ type: "unable", reason: text(error) });
    }
  }

  private async addMetro(yard: Yard, base: string) {
    const from = yard.size;
    for (let tries = 3; ; tries--)
      try {
        await yard.addMetro(base);
        const places = yard.places(from);
        return this.say({ type: "places", places, from, last: true });
      } catch {
        if (tries <= 1) return this.say({ type: "lost" });
        await new Promise((done) => setTimeout(done, 4000));
      }
  }

  private async work(order: Exclude<Order, { type: "open" }>) {
    const { id, step } = order;
    try {
      if (order.type === "draw") return await this.draw(order);
      const parcel = await this.build(id, step);
      this.say({ type: "built", id, step, parcel }, gifts(parcel));
    } catch (error) {
      this.say(
        order.type === "build"
          ? { type: "broken", id, step, reason: text(error) }
          : { type: "drawn", job: order.job, image: null },
      );
    }
  }

  private async build(id: number, step: Step) {
    const { yard, names } = this;
    if (!yard) throw new Error("The yard is closed");
    if (id >= yard.size) await this.whole;
    try {
      const group = yard.build(id, step === "early");
      const { parcel, drawings } = await pack(group, step, names, this.read);
      if (drawings.length) this.keep(`${id},${step}`, drawings);
      return parcel;
    } finally {
      yard.clear(id);
    }
  }

  private keep(key: string, drawings: Draw[]) {
    this.drawings.delete(key);
    this.drawings.set(key, drawings);
    if (this.drawings.size > KEPT)
      for (const [oldest] of this.drawings) {
        this.drawings.delete(oldest);
        break;
      }
  }

  private async draw(order: Order & { type: "draw" }) {
    const { id, step, nth, scale, job } = order;
    const key = `${id},${step}`;
    // Somebody else may have built that model, or it was long ago.
    if (!this.drawings.has(key)) await this.build(id, step);
    const drawing = this.drawings.get(key)?.[nth]?.(scale);
    const image =
      drawing &&
      (await createImageBitmap(drawing, {
        premultiplyAlpha: "none",
        colorSpaceConversion: "none",
      }));
    this.say({ type: "drawn", job, image: image ?? null }, image && [image]);
  }

  /** Pixels in the order the graphics card reads them, lowest row first. */
  private read = async (texture: THREE.Texture, opaque: boolean) => {
    let drawn = texture.image as HTMLCanvasElement;
    const { file } = texture.userData;
    if (file) {
      const answer = await fetch(new URL(file, self.location.origin));
      if (!answer.ok) throw new Error(`Picture unavailable: ${file}`);
      const image = await createImageBitmap(await answer.blob(), {
        colorSpaceConversion: "none",
        premultiplyAlpha: "none",
      });
      drawn = canvas(image.width, image.height);
      drawn.getContext("2d")?.drawImage(image, 0, 0);
      image.close();
    }
    const { width, height } = drawn;
    if (
      opaque &&
      texture.generateMipmaps &&
      width * height * 4 > LARGE &&
      packs(this.packing, false)
    )
      return shrink(drawn, this.packing, texture.flipY);
    return { width, height, pixels: pixelsOf(drawn, texture.flipY) };
  };
}

function canvas(width: number, height: number) {
  const made = document.createElement("canvas");
  return Object.assign(made, { width, height });
}

function pixelsOf(drawn: HTMLCanvasElement, upsideDown: boolean) {
  const { width, height } = drawn;
  const { data } = (
    drawn.getContext("2d") as CanvasRenderingContext2D
  ).getImageData(0, 0, width, height);
  const pixels = new Uint8Array(data.buffer as ArrayBuffer);
  if (upsideDown) {
    const row = width * 4;
    const kept = new Uint8Array(row);
    for (let a = 0, b = (height - 1) * row; a < b; a += row, b -= row) {
      kept.set(pixels.subarray(a, a + row));
      pixels.copyWithin(a, b, b + row);
      pixels.set(kept, b);
    }
  }
  return pixels;
}

/** Packs a picture, for which its sides must be powers of two. */
function shrink(
  drawn: HTMLCanvasElement,
  packing: Packing,
  upsideDown: boolean,
): Pick<PictureData, "width" | "height" | "pixels"> {
  const even = (n: number) => 2 ** Math.round(Math.log2(n));
  const [width, height] = [even(drawn.width), even(drawn.height)];
  const sized = canvas(width, height);
  const pen = sized.getContext("2d") as CanvasRenderingContext2D;
  pen.imageSmoothingQuality = "high";
  pen.drawImage(drawn, 0, 0, width, height);
  const pixels = pixelsOf(sized, upsideDown);
  const packed = compress(pixels, width, height, packing, false);
  return { width, height, pixels: packed ?? pixels };
}
