import { createImagePreview } from "./imagePreview.js";
import { markdownImages } from "./markdownText.js";
import { NotAnImageError, readRemoteImage } from "./remoteImage.js";

// Previews for a post's images: its own and those in its Markdown. Server
// only; no "@/" imports, because db/scripts/backfill-blog-images.mjs runs it
// outside Next.
const MAX_IMAGES = 30;

const readPreview = async (link) => {
  const bytes = await readRemoteImage(link);
  try {
    return await createImagePreview(bytes);
  } catch {
    throw new NotAnImageError("Not a readable image");
  }
};

/**
 * Resolves to { previews, badImage }. `previews` maps each image's link to
 * { blur, width, height }, reusing `known` ones and leaving out any that can't
 * be read: those load without a preview. `badImage` is true when the post's
 * own link certainly isn't an image; a site that is only slow or refusing us
 * doesn't count, so it can't block a save.
 */
export const createBlogPreviews = async ({ image, content }, known = {}) => {
  const links = [
    ...new Set([image, ...markdownImages(content ?? "")].filter(Boolean)),
  ].slice(0, MAX_IMAGES);
  let badImage = false;

  const entries = await Promise.all(
    links.map(async (link) => {
      if (known?.[link]) return [link, known[link]];
      try {
        return [link, await readPreview(link)];
      } catch (error) {
        console.warn(`No preview for a blog image (${error.message}): ${link}`);
        if (link === image && error instanceof NotAnImageError) badImage = true;
        return null;
      }
    }),
  );

  return { previews: Object.fromEntries(entries.filter(Boolean)), badImage };
};
