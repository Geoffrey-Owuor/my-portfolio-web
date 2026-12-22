-- Blog posts saved before they're published. A table of its own, so nothing
-- that reads `blogs` can ever show a draft; publishing moves the row there
-- (POST /api/blogpost), which is when it gets its date, read time and slug.
-- Only a title is required, so the rest may be NULL. Safe to run again.
CREATE TABLE IF NOT EXISTS blog_drafts (
  id             serial PRIMARY KEY,
  user_id        integer NOT NULL REFERENCES users (id),
  blog_title     text NOT NULL,
  blog_author    varchar(125),
  author_tagline text,
  blog_content   text,
  created_at     timestamptz NOT NULL DEFAULT NOW(),
  updated_at     timestamptz NOT NULL DEFAULT NOW()
);
