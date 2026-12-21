-- Removes the lists 008_skills.sql replaced. Run only after the deployed site
-- reads `skills`: production shares this database, and an older deployment
-- still reading technical_skills or tools would show its Skills and Stack
-- sections as failed.
DROP TABLE IF EXISTS technical_skills;
DROP TABLE IF EXISTS tools;
