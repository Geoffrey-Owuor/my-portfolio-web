"use client";

import { useEffect, useState } from "react";
import { ImageIcon } from "lucide-react";
import { BLOG_LIMITS, imageLinkProblem } from "@/utils/blogFields";
import BlogImage from "./BlogImage";

const CHECK_DELAY_MS = 400;

// The post's image, as a link, over a preview at the shape readers see.
const BlogImageField = ({ value, onChange, inputClass, error, inputProps }) => {
  // The link being previewed: it follows typing after a pause, so half a link
  // isn't requested on every key.
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setShown(value.trim()), CHECK_DELAY_MS);
    return () => clearTimeout(timer);
  }, [value]);

  const canShow = shown && !imageLinkProblem(shown);

  return (
    <div>
      <label
        htmlFor="image"
        className="text-text-muted mb-2 flex items-center gap-2 text-sm font-semibold"
      >
        <ImageIcon className="text-text-muted h-4 w-4" />
        Image link
        <span className="font-normal">(optional)</span>
      </label>
      <input
        type="url"
        id="image"
        name="image"
        value={value}
        onChange={onChange}
        placeholder="https://images.unsplash.com/photo-..."
        maxLength={BLOG_LIMITS.image}
        {...inputProps}
        className={inputClass}
      />
      {error}
      <p className="text-text-muted mt-2 text-xs">
        A direct link to the image itself, not the page it&apos;s on. Clear it
        to remove the image.
      </p>
      {canShow && (
        <div className="border-border-subtle rounded-card relative mt-3 aspect-video w-full max-w-sm overflow-hidden border">
          <BlogImage src={shown} sizes="384px" />
        </div>
      )}
    </div>
  );
};

export default BlogImageField;
