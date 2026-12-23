import { BlogsData } from "@/cache/BlogsData";
import {
  cardPicture,
  EDITABLE_CARD,
  OG_CONTENT_TYPE,
  OG_SIZE,
  pageCard,
} from "@/lib/OgCard";
import { formatDate } from "@/utils/Helpers";
import { SITE_NAME } from "@/utils/metadata";
import { readRemoteImage } from "@/utils/remoteImage";

// Each post's social preview: its title, beside its image if it has one, so a
// shared link says what it is about. Being in this segment, it takes
// precedence over the site-wide card.
export const alt = `A blog post by ${SITE_NAME}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

const readPicture = async (link) => {
  try {
    return await cardPicture(await readRemoteImage(link));
  } catch (error) {
    console.error(`Failed to read a blog image (${link}):`, error);
    return null;
  }
};

export default async function BlogCard({ params }) {
  const { slug } = await params;
  // The cached listing already holds every title, so no extra query.
  const post = (await BlogsData())?.find((blog) => blog.slug === slug);
  const picture = post?.blog_image && (await readPicture(post.blog_image));

  return pageCard(
    {
      path: "~/blog",
      title: post?.blog_title ?? "Software, security and emerging tech",
      meta: post
        ? [formatDate(post.blog_date), post.read_time]
            .filter(Boolean)
            .join(" · ")
        : null,
      picture,
    },
    // The image's site may only be having a bad moment: don't keep this one.
    post?.blog_image && !picture
      ? { headers: { "Cache-Control": "no-store" } }
      : EDITABLE_CARD,
  );
}
