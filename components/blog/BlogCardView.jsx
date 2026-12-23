"use client";
import { Calendar, Clock } from "lucide-react";
import ContentCard, { CARD_IMAGE_SIZES } from "../Modules/ContentCard";
import BlogImage from "./BlogImage";
import { formatDate } from "@/utils/Helpers";

const BlogCardView = ({ currentBlogs, searchQuery, highlightText }) => {
  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
      {currentBlogs.length > 0 ? (
        currentBlogs.map((blog) => (
          <ContentCard
            key={blog.id}
            href={`/blog/${blog.slug}`}
            name={blog.blog_title}
            title={highlightText(blog.blog_title, searchQuery)}
            heading="h2"
            action="Read more"
            media={
              <BlogImage
                src={blog.blog_image}
                preview={blog.image_preview}
                slug={blog.slug}
                sizes={CARD_IMAGE_SIZES}
              />
            }
            meta={
              <div className="text-text-muted flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  <span className="mt-0.5">{formatDate(blog.blog_date)}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  <span className="mt-0.5">{blog.read_time}</span>
                </span>
              </div>
            }
            description={
              <p className="text-text-muted line-clamp-3">{blog.excerpt}</p>
            }
          />
        ))
      ) : (
        <div className="border-border-subtle rounded-card col-span-full flex min-h-[50vh] flex-col items-center justify-center border-[1.5px] border-dashed text-center">
          <div className="text-text-muted max-w-md px-4">
            <p className="text-lg font-semibold">
              No posts match your search. Try something else.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogCardView;
