import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import {
  invalidFields,
  invalidJson,
  isValidId,
  readJson,
  requireOwner,
  serverError,
  unauthenticated,
} from "@/lib/manage/api";
import { DRAFT_GONE_MESSAGE, validateBlog } from "@/utils/blogFields";

const draftGone = () =>
  NextResponse.json({ message: DRAFT_GONE_MESSAGE }, { status: 404 });

// The whole draft, in the same shape as /api/manage/blogs/[id].
export async function GET(_request, { params }) {
  const user = await requireOwner();
  if (!user) return unauthenticated();

  const { id } = await params;
  if (!isValidId(id)) return draftGone();

  try {
    const rows = await query(
      `SELECT id AS blog_id, blog_title, blog_author, blog_content, author_tagline, blog_image
       FROM blog_drafts WHERE id = $1 AND user_id = $2`,
      [id, user.id],
    );
    if (rows.length === 0) return draftGone();

    return NextResponse.json(rows[0], {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error(`Failed to read blog draft ${id}:`, error);
    return serverError("Couldn't load that draft. Please try again.");
  }
}

// The editor always sends the whole draft, so a save replaces every field.
export async function PUT(request, { params }) {
  const user = await requireOwner();
  if (!user) return unauthenticated();

  const { id } = await params;
  if (!isValidId(id)) return draftGone();

  const body = await readJson(request);
  if (body === undefined) return invalidJson();

  const { values, errors } = validateBlog(body, { draft: true });
  if (Object.keys(errors).length > 0) return invalidFields(errors);

  try {
    const rows = await query(
      `UPDATE blog_drafts SET
         blog_title = $1,
         blog_author = $2,
         author_tagline = $3,
         blog_content = $4,
         blog_image = $5,
         updated_at = NOW()
       WHERE id = $6 AND user_id = $7
       RETURNING id`,
      [
        values.title,
        values.author,
        values.tagline,
        values.content,
        values.image,
        id,
        user.id,
      ],
    );
    if (rows.length === 0) return draftGone();

    return NextResponse.json({
      message: "Only you can see it until you publish it.",
    });
  } catch (error) {
    console.error(`Failed to save blog draft ${id}:`, error);
    return serverError("Couldn't save your draft. Please try again.");
  }
}

export async function DELETE(_request, { params }) {
  const user = await requireOwner();
  if (!user) return unauthenticated();

  const { id } = await params;
  if (!isValidId(id)) return draftGone();

  try {
    const rows = await query(
      "DELETE FROM blog_drafts WHERE id = $1 AND user_id = $2 RETURNING id",
      [id, user.id],
    );
    if (rows.length === 0) return draftGone();

    return NextResponse.json({ message: "Your draft has been discarded" });
  } catch (error) {
    console.error(`Failed to discard blog draft ${id}:`, error);
    return serverError("Couldn't discard that draft. Please try again.");
  }
}
