import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import {
  invalidFields,
  invalidJson,
  readJson,
  requireOwner,
  serverError,
  unauthenticated,
} from "@/lib/manage/api";
import { validateBlog } from "@/utils/blogFields";

// Drafts are private, so the Blogs tab reads them here, behind the access
// token, rather than in /manage's own render. No article text: the editor
// fetches a draft when it opens.
export async function GET() {
  const user = await requireOwner();
  if (!user) return unauthenticated();

  try {
    const drafts = await query(
      `SELECT id, blog_title, blog_image, updated_at,
              blog_author IS NOT NULL AS has_author,
              blog_content IS NOT NULL AS has_content
       FROM blog_drafts WHERE user_id = $1
       ORDER BY updated_at DESC, id DESC`,
      [user.id],
    );
    return NextResponse.json(
      { drafts },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Failed to read the blog drafts:", error);
    return serverError("Couldn't load your drafts. Please try again.");
  }
}

export async function POST(request) {
  const user = await requireOwner();
  if (!user) return unauthenticated();

  const body = await readJson(request);
  if (body === undefined) return invalidJson();

  const { values, errors } = validateBlog(body, { draft: true });
  if (Object.keys(errors).length > 0) return invalidFields(errors);

  try {
    await query(
      `INSERT INTO blog_drafts
         (user_id, blog_title, blog_author, author_tagline, blog_content, blog_image)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        user.id,
        values.title,
        values.author,
        values.tagline,
        values.content,
        values.image,
      ],
    );
    return NextResponse.json(
      { message: "Only you can see it until you publish it." },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save the blog draft:", error);
    return serverError("Couldn't save your draft. Please try again.");
  }
}
