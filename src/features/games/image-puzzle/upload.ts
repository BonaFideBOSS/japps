const acceptedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
];
const maxBytes = 15 * 1024 * 1024;
const outputSize = 900;

export async function preparePicture(file: File): Promise<string> {
  if (!acceptedTypes.includes(file.type))
    throw new Error("Choose a JPG, PNG, WebP, AVIF or GIF image.");
  if (file.size === 0 || file.size > maxBytes)
    throw new Error("Choose an image smaller than 15 MB.");

  const source = URL.createObjectURL(file);
  try {
    const image = new window.Image();
    image.src = source;
    await image.decode();
    if (
      !image.naturalWidth ||
      !image.naturalHeight ||
      image.naturalWidth * image.naturalHeight > 64_000_000
    ) {
      throw new Error("Choose an image with fewer than 64 megapixels.");
    }

    // Center-crop the picture into a square, keeping every tile sharp and
    // limiting memory use regardless of the original image dimensions.
    const crop = Math.min(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = outputSize;
    canvas.height = outputSize;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser cannot prepare the picture.");
    context.drawImage(
      image,
      (image.naturalWidth - crop) / 2,
      (image.naturalHeight - crop) / 2,
      crop,
      crop,
      0,
      0,
      outputSize,
      outputSize,
    );
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.85),
    );
    if (!blob) throw new Error("This picture could not be prepared.");
    return URL.createObjectURL(blob);
  } finally {
    URL.revokeObjectURL(source);
  }
}
