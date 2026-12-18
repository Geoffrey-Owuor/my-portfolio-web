import { Calendar, UserRound, Clock } from "lucide-react";
import { formatDate } from "@/utils/Helpers";
import { extractHeadings } from "@/utils/blogHeadings";
import { SITE_URL } from "@/utils/metadata";
import ArticleLayout from "../Layout/ArticleLayout";
import ShareLinks from "../Modules/ShareLinks";
import TableOfContents, {
  MobileTableOfContents,
} from "../Modules/TableOfContents";
import BlogNav from "./BlogNav";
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
      path={`blog/${blogPost.slug}`}
      backHref="/blogs"
      backLabel="back to blogs"
      title={blogPost.blog_title}
      meta={
        <>
          {/* The tagline reads as a standfirst under the title. */}
          {blogPost.author_tagline && (
            <p className="bg-accent/10 text-accent rounded-chip mb-6 w-fit px-3 py-1 font-mono text-xs text-nowrap">
              {blogPost.author_tagline}
            </p>
          )}

          <div className="text-text-muted flex flex-wrap items-center gap-4 text-sm sm:gap-6 sm:text-base">
            <div className="flex items-center gap-2">
              <UserRound className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="font-medium">{blogPost.blog_author}</span>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>{publishedOn}</span>
              {updatedOn && (
                <span className="text-text-muted/80">
                  (updated {updatedOn})
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>{blogPost.read_time}</span>
            </div>
          </div>

          <ShareLinks
            url={shareUrl}
            title={blogPost.blog_title}
            className="mt-6"
          />
        </>
      }
      aside={<TableOfContents headings={headings} />}
      // Neighbouring blogs keep the reader moving between posts and name
      // where each link lands before they commit to it.
      footer={<BlogNav blogPost={blogPost} />}
    >
      <MobileTableOfContents headings={headings} />
      <MarkdownContent content={blogPost.blog_content} headings={headings} />
    </ArticleLayout>
  );
};

export default ViewBlog;
