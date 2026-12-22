-- What a project page needs before its screenshot arrives: a tiny blurred
-- version (a data: URL) and the real size, so the space held is the right
-- shape. Set on upload; db/scripts/backfill-image-previews.mjs fills in the
-- images that were there before.
--
-- Nullable: a project may have no image, and one whose preview couldn't be
-- made shows the dotted placeholder instead. Run before deploying the code
-- that reads these. Safe to run again.
ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS image_blur text,
  ADD COLUMN IF NOT EXISTS image_width integer,
  ADD COLUMN IF NOT EXISTS image_height integer;
