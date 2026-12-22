-- Run only once the code that sets projects.slug is live in production: the
-- code before it adds projects without one, which this would make fail.
--
-- If this fails because a slug is NULL, a project was added in between. Run
-- 011_project_slug.sql again to fill it in, then this. Safe to run again.
ALTER TABLE projects ALTER COLUMN slug SET NOT NULL;
