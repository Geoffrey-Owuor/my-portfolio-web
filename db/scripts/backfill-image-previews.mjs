// One-off: give every stored project image its blurred preview and real size
// (utils/imagePreview.js). New uploads already get them from the image route.
//
//   node --env-file=.env db/scripts/backfill-image-previews.mjs            dry run
//   node --env-file=.env db/scripts/backfill-image-previews.mjs --apply    write
//
// Needs 013_project_image_preview.sql. Every image is worked out again, so
// it's safe to rerun, e.g. if an image was replaced from a deployment that
// predates the columns. updated_at is left alone. Use /manage's Refresh site
// afterwards to show the result.
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Pool } from "@neondatabase/serverless";
import { createImagePreview } from "../../utils/imagePreview.js";

const URL_PREFIX = "/project-images/"; // as in lib/ProjectImages.js
const apply = process.argv.includes("--apply");

if (!process.env.DATABASE_URL || !process.env.NEON_STORAGE_BUCKET) {
  console.error("Database or storage settings missing (use --env-file=.env)");
  process.exit(1);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const s3 = new S3Client({
  region: process.env.NEON_STORAGE_REGION,
  endpoint: process.env.NEON_STORAGE_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.NEON_STORAGE_ACCESS_KEY_ID,
    secretAccessKey: process.env.NEON_STORAGE_SECRET_ACCESS_KEY,
  },
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

try {
  const { rows } = await pool.query(
    `SELECT id, slug, project_image FROM projects
     WHERE project_image IS NOT NULL ORDER BY sort_order, id DESC`,
  );

  for (const { id, slug, project_image: path } of rows) {
    if (!path.startsWith(URL_PREFIX)) {
      console.log(`- ${slug}: skipped, not in storage (${path})`);
      continue;
    }
    try {
      const object = await s3.send(
        new GetObjectCommand({
          Bucket: process.env.NEON_STORAGE_BUCKET,
          Key: `project-images/${path.slice(URL_PREFIX.length)}`,
        }),
      );
      const bytes = await object.Body.transformToByteArray();
      const { blur, width, height } = await createImagePreview(bytes);

      let result = "dry run";
      if (apply) {
        // Matches the path too, in case the image is replaced meanwhile.
        const { rowCount } = await pool.query(
          `UPDATE projects
           SET image_blur = $1, image_width = $2, image_height = $3
           WHERE id = $4 AND project_image = $5`,
          [blur, width, height, id, path],
        );
        result = rowCount === 1 ? "saved" : "skipped, image just changed";
      }
      console.log(
        `* ${slug}: ${width}x${height}, ${blur.length} characters (${result})`,
      );
    } catch (error) {
      console.error(`! ${slug}: ${error.message}`);
      process.exitCode = 1;
    }
  }
  if (!apply) console.log("\nNothing written. Add --apply to write.");
} finally {
  await pool.end();
}
