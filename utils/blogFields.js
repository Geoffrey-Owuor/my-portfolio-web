// Blog post rules, shared by the editor (inline errors) and /api/blogpost (the
// check that counts). The author limit is the column's varchar(125); the text
// columns get a cap so one request can't store an unbounded value.
export const BLOG_LIMITS = {
  title: 200,
  author: 125,
  tagline: 100,
  content: 200_000,
};

const FIELDS = [
  { name: "title", label: "A title", required: true },
  { name: "author", label: "An author name", required: true },
  { name: "tagline", label: "A tagline", required: false },
  { name: "content", label: "Some content", required: true },
];

// A draft published or discarded in another tab.
export const DRAFT_GONE_MESSAGE =
  "This draft no longer exists. It may have been published or discarded already.";

// Where the editor keeps unsaved typing in this browser (useFormDraft). `kind`
// is "new", "draft" (one saved in blog_drafts) or "post" (a published one).
export const blogFormKey = (kind, id) => {
  if (kind === "new") return "blog-draft:new";
  return kind === "draft" ? `blog-draft:draft-${id}` : `blog-draft:${id}`;
};

// Returns { values, errors }. `values` holds every field, trimmed, with an
// empty one as null. An empty `errors` means the post can be saved. A draft
// needs only its title.
export const validateBlog = (input, { draft = false } = {}) => {
  const values = {};
  const errors = {};

  for (const { name, label, required } of FIELDS) {
    const raw = input?.[name];
    const value = typeof raw === "string" ? raw.trim() : "";

    if (!value) {
      values[name] = null;
      if (required && (!draft || name === "title"))
        errors[name] = `${label} is required.`;
      continue;
    }

    values[name] = value;
    if (value.length > BLOG_LIMITS[name]) {
      errors[name] =
        `Keep this to ${BLOG_LIMITS[name].toLocaleString("en-US")} characters or fewer.`;
    }
  }

  return { values, errors };
};
