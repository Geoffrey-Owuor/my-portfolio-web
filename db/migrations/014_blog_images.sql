-- An optional image for a post, as a link to it on another site, and what the
-- page needs to hold each image's place while it loads: `image_previews` maps
-- an image's link (the post's own and those in its Markdown) to
-- { blur, width, height }. Made when a post is saved (utils/blogImages.js), so
-- a draft has only the link. Safe to run again.
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS blog_image text;
ALTER TABLE blogs ADD COLUMN IF NOT EXISTS image_previews jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE blog_drafts ADD COLUMN IF NOT EXISTS blog_image text;
