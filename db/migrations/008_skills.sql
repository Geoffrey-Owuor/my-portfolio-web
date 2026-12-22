-- One list for the homepage's Skills section, replacing technical_skills and
-- tools (the marquee's logos were hardcoded). Each skill sits in a category;
-- one with an icon shows as a full row with its logo, the rest as compact
-- text. `icon` is a key from utils/skills.js. Ascending sort_order is display
-- order within a category.
--
-- Only adds: technical_skills and tools stay until the deployed site no
-- longer reads them (009_drop_old_skills.sql). The seed runs only into an
-- empty table, and the soft-skill rewording only matches the old text, so
-- this is safe to run again.
BEGIN;

CREATE TABLE IF NOT EXISTS skills (
  id         serial PRIMARY KEY,
  name       varchar(100) NOT NULL,
  category   varchar(20) NOT NULL
             CHECK (category IN ('frontend', 'backend', 'infra')),
  icon       varchar(30),
  sort_order integer NOT NULL DEFAULT 0
);

INSERT INTO skills (name, category, icon, sort_order)
SELECT name, category, icon, sort_order
FROM (VALUES
  ('React',              'frontend', 'react',      1),
  ('Next.js',            'frontend', 'nextjs',     2),
  ('TypeScript',         'frontend', 'typescript', 3),
  ('JavaScript',         'frontend', 'javascript', 4),
  ('Tailwind CSS',       'frontend', 'tailwind',   5),
  ('Framer Motion',      'frontend', NULL,         6),
  ('Zustand',            'frontend', NULL,         7),
  ('TanStack Query',     'frontend', NULL,         8),
  ('Node.js',            'backend',  'nodejs',     9),
  ('PostgreSQL',         'backend',  'postgresql', 10),
  ('MySQL',              'backend',  'mysql',      11),
  ('Microsoft Entra ID', 'backend',  'azure',      12),
  ('NeonDB',             'backend',  NULL,         13),
  ('REST APIs',          'backend',  NULL,         14),
  ('Microsoft Graph',    'backend',  NULL,         15),
  ('Google Apps Script', 'backend',  NULL,         16),
  ('JWT (jose)',         'backend',  NULL,         17),
  ('Nodemailer',         'backend',  NULL,         18),
  ('bcrypt',             'backend',  NULL,         19),
  ('Vercel',             'infra',    'vercel',     20),
  ('Git & CI/CD',        'infra',    'git',        21),
  ('Python',             'infra',    'python',     22),
  ('DevOps',             'infra',    NULL,         23),
  ('Nginx',              'infra',    NULL,         24),
  ('PM2',                'infra',    NULL,         25)
) AS seed (name, category, icon, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM skills);

-- Shorter wording for the "How I work" line.
UPDATE soft_skills SET skill_description = v.new_text
FROM (VALUES
  ('Working well with people across teams',            'Working well across teams'),
  ('Weighing the options before making a call',        'Weighing options before deciding'),
  ('Staying calm and adapting when plans change',      'Staying calm when plans change'),
  ('Seeing my work through from start to finish',      'Seeing my work through'),
  ('Helping teammates get comfortable with new tools', 'Helping teammates learn new tools')
) AS v (old_text, new_text)
WHERE soft_skills.skill_description = v.old_text;

COMMIT;
