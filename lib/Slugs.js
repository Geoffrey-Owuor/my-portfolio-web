import { query } from "@/lib/db";

const MAX_SLUG_LENGTH = 80;

// `prefix` stands in front of a slug that would otherwise be empty or all
// digits: an all-digit one would shadow the redirect for old /<id> links.
const slugify = (title, prefix) => {
  const slug = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // accents, so "é" becomes "e"
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/^-+|-+$/g, "");

  if (!slug || /^\d+$/.test(slug)) return `${prefix}-${slug || "untitled"}`;
  return slug;
};

// `table` goes into the SQL as it is, so it must never come from a request.
const firstFreeSlug = async (table, base) => {
  const rows = await query(
    `SELECT slug FROM ${table} WHERE slug = $1 OR slug LIKE $1 || '-%'`,
    [base],
  );
  const taken = new Set(rows.map((row) => row.slug));

  let slug = base;
  for (let suffix = 2; taken.has(slug); suffix += 1) {
    slug = `${base}-${suffix}`;
  }
  return slug;
};

// A slug is set once, when the post or project is created. Editing a title
// later keeps the URL, so links and search rankings survive the edit.
export const createBlogSlug = (title) =>
  firstFreeSlug("blogs", slugify(title, "post"));

// Bracketed text is a note about the project, like "(Private Repo)", which can
// stop being true while the link stays.
export const createProjectSlug = (name) =>
  firstFreeSlug(
    "projects",
    slugify(name.replace(/\([^)]*\)|\[[^\]]*\]/g, " "), "project"),
  );
