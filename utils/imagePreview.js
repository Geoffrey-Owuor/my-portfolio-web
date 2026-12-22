import sharp from "sharp";

// Wide enough to hint at the layout, small enough (a few hundred bytes) to
// travel in the page's HTML.
const BLUR_WIDTH = 16;

// Resolves to { blur, width, height }: a tiny version of the image as a data:
// URL, and its real size as displayed (EXIF rotation applied). Rejects when
// the bytes can't be decoded. Server only; no "@/" imports, because
// db/scripts/backfill-image-previews.mjs runs it outside Next.
export const createImagePreview = async (bytes) => {
  const { autoOrient } = await sharp(bytes).metadata();
  const tiny = await sharp(bytes)
    .autoOrient()
    .resize({ width: BLUR_WIDTH })
    .webp({ quality: 50 })
    .toBuffer();

  return {
    blur: `data:image/webp;base64,${tiny.toString("base64")}`,
    width: autoOrient.width,
    height: autoOrient.height,
  };
};
