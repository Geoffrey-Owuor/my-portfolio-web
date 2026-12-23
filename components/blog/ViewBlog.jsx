import { Calendar, Clock } from "lucide-react";
import { formatDate } from "@/utils/Helpers";
import { extractHeadings } from "@/utils/blogHeadings";
import { SITE_URL } from "@/utils/metadata";
import ArticleLayout from "../Layout/ArticleLayout";
import ShareLinks from "../Modules/ShareLinks";
import TableOfContents, {
  MobileTableOfContents,
} from "../Modules/TableOfContents";
import BlogNav from "./BlogNav";
import BlogImage from "./BlogImage";
import MarkdownContent from "./MarkdownContent";

// Rendered on the server, so readers don't download the markdown and syntax
// highlighting libraries. Only the table of contents runs in the browser.
const ViewBlog = ({ blogPost }) => {
  // One set of ids for the article and the table of contents.
  const headings = extractHeadings(blogPost.blog_content);

  const shareUrl = `${SITE_URL}/blog/${blogPost.slug}`;

  // Only worth a mention once the edit falls on a later day than publishing.
  const publishedOn = formatDate(blogPost.blog_date);
  const updatedOn =
    blogPost.updated_at && formatDate(blogPost.updated_at) !== publishedOn
      ? formatDate(blogPost.updated_at)
      : null;

  return (
    <ArticleLayout
      title={blogPost.blog_title}
      meta={[
        blogPost.author_tagline && (
          <span
            key="tag"
            className="bg-accent/10 text-accent rounded-chip px-2 py-0.5 font-mono text-xs text-nowrap"
          >
            {blogPost.author_tagline}
          </span>
        ),
        <span key="date" className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4" aria-hidden="true" />
          {publishedOn}
          {updatedOn && (
            <span className="text-text-muted/80">(updated {updatedOn})</span>
          )}
        </span>,
        <span key="read" className="flex items-center gap-1.5">
          <Clock className="h-4 w-4" aria-hidden="true" />
          {blogPost.read_time}
        </span>,
      ]}
      actions={<ShareLinks url={shareUrl} title={blogPost.blog_title} />}
      aside={<TableOfContents headings={headings} />}
      // Neighbouring blogs keep the reader moving between posts and name
      // where each link lands before they commit to it.
      footer={<BlogNav blogPost={blogPost} />}
    >
      {blogPost.blog_image && (
        <div className="rounded-card relative mb-8 aspect-video overflow-hidden">
          <BlogImage
            src={blogPost.blog_image}
            preview={blogPost.image_previews[blogPost.blog_image]}
            slug={blogPost.slug}
            sizes="(max-width: 768px) 100vw, 768px"
            priority
          />
        </div>
      )}
      <MobileTableOfContents headings={headings} />
      <MarkdownContent
        content={blogPost.blog_content}
        headings={headings}
        imagePreviews={blogPost.image_previews}
      />
    </ArticleLayout>
  );
};

export default ViewBlog;
