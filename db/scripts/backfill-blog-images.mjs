// One-off: give the published posts their images, and every post's images
// (the ones in its Markdown included) their previews. Saving a post in /manage
// does the same for that post.
//
//   node --env-file=.env db/scripts/backfill-blog-images.mjs            dry run
//   node --env-file=.env db/scripts/backfill-blog-images.mjs --apply    write
//
// Needs 014_blog_images.sql. A post that already has an image keeps it, and
// updated_at is left alone, so it's safe to rerun. Use /manage's Refresh site
// afterwards to show the result.
import { Pool } from "@neondatabase/serverless";
import { createBlogPreviews } from "../../utils/blogImages.js";

const photo = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

const IMAGES = {
  "you-don-t-have-to-feel-ready-to-start": photo("1476480862126-209bfaa8edc8"),
  "how-to-spot-a-scam-before-it-gets-you": photo("1563013544-824ae1b704d3"),
  "cache-aggressively-invalidate-precisely-tag-based-caching-in-next-js": photo(
    "1551288049-bebda4e38f71",
  ),
  "choosing-the-right-tech-stack-in-the-era-of-ai-coding-agents": photo(
    "1517694712202-14dd9538aa97",
  ),
  "the-soul-of-software-agility-a-deep-dive-into-scrum": photo(
    "1552664730-d307ca884978",
  ),
  "agent-skills-the-superpowers-of-agentic-coding": photo(
    "1485827404703-89b55fcc595e",
  ),
  "engineering-large-scale-frontend-applications": photo(
    "1581291518633-83b4ebd1d83e",
  ),
  "2026-new-year-same-me-but-with-way-cooler-humans": photo(
    "1467810563316-b5476525c0f9",
  ),
  "i-saved-10-hours-this-week-so-why-am-i-still-busy": photo(
    "1501139083538-0139583c060f",
  ),
  "ai-agentic-coding-from-syntax-to-symphony": photo(
    "1465847899084-d164df4dedc6",
  ),
  "sharing-is-seeding-the-team-sport-of-torrenting": photo(
    "1481627834876-b7833e8f5570",
  ),
  "the-digital-gold-rush-making-sense-of-cryptocurrency-mining": photo(
    "1518546305927-5a555bb7020d",
  ),
  "react2shell-the-cvss-10-0-crisis-that-shook-the-react-ecosystem": photo(
    "1614064641938-3bbee52942c7",
  ),
  "spatial-computing-the-next-frontier-of-immersive-technology": photo(
    "1622979135225-d2ba269cf1ac",
  ),
  "the-future-of-web-development-trends-to-watch-in-2026": photo(
    "1504639725590-34d0984388bd",
  ),
};

const apply = process.argv.includes("--apply");

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set (run with --env-file=.env)");
  process.exit(1);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

try {
  const { rows } = await pool.query(
    "SELECT id, slug, blog_content, blog_image, image_previews FROM blogs ORDER BY blog_date DESC",
  );

  for (const row of rows) {
    const image = row.blog_image ?? IMAGES[row.slug] ?? null;
    const { previews, badImage } = await createBlogPreviews(
      { image, content: row.blog_content },
      row.image_previews,
    );
    if (badImage) {
      console.error(`! ${row.slug}: ${image} is not an image`);
      process.exitCode = 1;
      continue;
    }

    let result = "dry run";
    if (apply) {
      // Skips a post whose text or image was edited meanwhile.
      const { rowCount } = await pool.query(
        `UPDATE blogs SET blog_image = $1, image_previews = $2
         WHERE id = $3 AND blog_content = $4 AND blog_image IS NOT DISTINCT FROM $5`,
        [image, previews, row.id, row.blog_content, row.blog_image],
      );
      result = rowCount === 1 ? "saved" : "skipped, just edited";
    }
    const size = previews[image];
    console.log(
      `* ${row.slug}: ${size ? `${size.width}x${size.height}` : "no image"}, ${Object.keys(previews).length} previews (${result})`,
    );
  }
  if (!apply) console.log("\nNothing written. Add --apply to write.");
} finally {
  await pool.end();
}
