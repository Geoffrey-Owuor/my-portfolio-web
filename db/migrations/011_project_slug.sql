-- Readable project links: /projects/<slug> instead of /projects/<id>. The
-- backfill follows lib/Slugs.js: bracketed text dropped ("(Private Repo)"),
-- and a repeated name gets -2, -3 and so on.
--
-- Nullable for now: the deployed site adds projects without a slug until the
-- new code is live. 012_project_slug_required.sql closes that gap afterwards.
-- Only fills in missing slugs, so this is safe to run again.
BEGIN;

ALTER TABLE projects ADD COLUMN IF NOT EXISTS slug text;

WITH cleaned AS (
  SELECT id, trim(BOTH '-' FROM left(regexp_replace(
    lower(regexp_replace(project_name, '\([^)]*\)|\[[^]]*\]', ' ', 'g')),
    '[^a-z0-9]+', '-', 'g'), 80)) AS base
  FROM projects
  WHERE slug IS NULL
),
named AS (
  SELECT id, CASE
    WHEN base = '' THEN 'project-untitled'
    WHEN base ~ '^[0-9]+$' THEN 'project-' || base
    ELSE base
  END AS base
  FROM cleaned
),
numbered AS (
  SELECT id, base, ROW_NUMBER() OVER (PARTITION BY base ORDER BY id) AS n
  FROM named
)
UPDATE projects AS p
SET slug = CASE WHEN n = 1 THEN base ELSE base || '-' || n END
FROM numbered
WHERE p.id = numbered.id;

CREATE UNIQUE INDEX IF NOT EXISTS projects_slug_key ON projects (slug);

COMMIT;
