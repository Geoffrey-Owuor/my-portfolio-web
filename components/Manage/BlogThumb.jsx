import { ImagePlus } from "lucide-react";
import BlogImage from "../blog/BlogImage";

// A post's image in the Blogs tab's lists. It opens the editor at the image
// link, to change or add one.
const BlogThumb = ({ title, src, preview, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`${src ? "Change" : "Add"} the image of ${title}`}
    className="border-border-subtle text-text-muted hover:border-accent hover:text-accent rounded-control relative flex aspect-video w-28 shrink-0 cursor-pointer items-center justify-center overflow-hidden border transition-colors"
  >
    {src ? (
      <BlogImage src={src} preview={preview} sizes="112px" />
    ) : (
      <ImagePlus className="h-4 w-4" aria-hidden="true" />
    )}
  </button>
);

export default BlogThumb;
