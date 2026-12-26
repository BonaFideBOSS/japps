// Pictures on their way to the graphics card. Large ones are packed by the
// workers first (see compress.ts); any part of the game may ask for that.
import * as THREE from "three";
import type { Picture } from "./worker";

/** Turns a picture from a worker into a texture; `srgb` for colours. */
export function toTexture(image: Picture, srgb = false): THREE.Texture {
  let texture: THREE.Texture;
  if ("levels" in image) {
    const { packing, alpha, levels } = image;
    texture = new THREE.CompressedTexture(
      levels,
      levels[0].width,
      levels[0].height,
      packing === "etc"
        ? THREE.RGB_ETC2_Format
        : alpha
          ? THREE.RGBA_S3TC_DXT5_Format
          : THREE.RGB_S3TC_DXT1_Format,
    );
    // The blocks live on the card now; the page need not keep them.
    texture.onUpdate = () => {
      texture.mipmaps = [];
    };
  } else if ("pixels" in image) {
    texture = new THREE.DataTexture(image.pixels, image.size, image.size);
    texture.generateMipmaps = true;
  } else {
    texture = new THREE.Texture(image);
    texture.onUpdate = () => image.close();
  }
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.flipY = false;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  // Its pixels are gone by then. If anything still names it, such as the material that
  // three.js shares between all shadows, it must not be sent again.
  texture.addEventListener("dispose", () => {
    Object.assign(texture, { version: 0 });
  });
  return texture;
}

/** A picture among the files of the site. In a worker only its name is noted. */
export function fileTexture(file: string): THREE.Texture {
  const texture =
    typeof Image === "undefined"
      ? new THREE.Texture()
      : new THREE.TextureLoader().load(file);
  texture.userData.file = file;
  return texture;
}

type Packer = (image: ImageBitmap, alpha: boolean) => Promise<Picture | null>;
let packer: Packer | null = null;
/** Set by the world, which owns the workers. */
export const setPacker = (next: Packer | null) => {
  packer = next;
};

/**
 * A packed copy of something drawn on a canvas, or null if the device reads no
 * packed colours. With `alpha`, colours come out multiplied by it.
 */
export async function packed(canvas: HTMLCanvasElement, alpha: boolean) {
  if (!packer) return null;
  try {
    return await fromBitmap(
      await createImageBitmap(canvas, {
        premultiplyAlpha: "none",
        colorSpaceConversion: "none",
      }),
      alpha,
    );
  } catch {
    return null;
  }
}

/** The same for a drawing that comes from a worker; it is used up. */
export async function fromBitmap(image: ImageBitmap, alpha: boolean) {
  const picture = packer ? await packer(image, alpha) : image;
  return picture && toTexture(picture, true);
}
