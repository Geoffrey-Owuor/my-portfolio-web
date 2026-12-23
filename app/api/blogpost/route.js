import { query } from "@/lib/db";
import { verifyAccessTokenJWT } from "@/lib/Auth";
import { createBlogSlug } from "@/lib/Slugs";
import { notifyIndexNow } from "@/lib/IndexNow";
import { revalidateTag } from "next/cache";
import { after, NextResponse } from "next/server";
import { isValidId } from "@/lib/manage/api";
import {
  BAD_IMAGE_MESSAGE,
  DRAFT_GONE_MESSAGE,
  validateBlog,
} from "@/utils/blogFields";
import { createBlogPreviews } from "@/utils/blogImages";
import { estimateReadTime } from "@/utils/markdownText";

const draftGone = () =>
  NextResponse.json({ message: DRAFT_GONE_MESSAGE }, { status: 404 });

// Publishes a post. With a `draftId`, it takes that draft's place: the text
// still comes from the body, so edits not yet saved to the draft are included.
export async function POST(request) {
  try {
    const user = await verifyAccessTokenJWT();

    if (!user) {
      return NextResponse.json(
        { message: "User is not authenticated" },
        { status: 401 },
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Expected a JSON body" },
        { status: 400 },
      );
    }

    const { values, errors } = validateBlog(body);
    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        { message: "Please check the highlighted fields.", errors },
        { status: 400 },
      );
    }

    const draftId = body?.draftId ?? null;
    if (draftId !== null && !isValidId(draftId)) return draftGone();

    const { previews, badImage } = await createBlogPreviews(values);
    if (badImage) {
      return NextResponse.json(
        { message: BAD_IMAGE_MESSAGE, errors: { image: BAD_IMAGE_MESSAGE } },
        { status: 400 },
      );
    }

    const insertInto = `INSERT INTO blogs
                       (user_id, blog_title, blog_author, blog_date, read_time, blog_content, author_tagline, slug, blog_image, image_previews)`;
    // One statement, so the draft is removed only if the post is stored, and a
    // draft that's already gone (published twice, say) stores nothing.
    const blogQuery =
      draftId === null
        ? `${insertInto}
           VALUES ($1, $2, $3, CURRENT_TIMESTAMP, $4, $5, $6, $7, $8, $9)
           RETURNING id`
        : `WITH draft AS (
             DELETE FROM blog_drafts WHERE id = $10 AND user_id = $1
             RETURNING user_id
           )
           ${insertInto}
           SELECT user_id, $2, $3, CURRENT_TIMESTAMP, $4, $5, $6, $7, $8, $9 FROM draft
           RETURNING id`;
    const slug = await createBlogSlug(values.title);
    const blogParams = [
      user.id,
      values.title,
      values.author,
      // Worked out here, so it always matches the stored content.
      estimateReadTime(values.content),
      values.content,
      values.tagline,
      slug,
      values.image,
      previews,
      ...(draftId === null ? [] : [draftId]),
    ];

    const rows = await query(blogQuery, blogParams);
    if (rows.length === 0) return draftGone();

    revalidateTag("BlogsData");
    after(() => notifyIndexNow([`/blog/${slug}`, "/blogs"]));

    return NextResponse.json(
      { message: "Your blog has been posted successfully" },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error while posting blog:", error);
    return NextResponse.json(
      { message: "Error while posting your blog" },
      { status: 500 },
    );
  }
}
