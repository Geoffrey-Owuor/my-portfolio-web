import { PageHeaderSkeleton } from "../Layout/PageHeader";
import ContentCardSkeleton from "./ContentCardSkeleton";

const BlogCardsSkeleton = () => {
  return (
    <div className="container-page py-section">
      <PageHeaderSkeleton
        title="Blog Space"
        subtitle="Thoughts and writing on software, security and emerging tech"
      />

      {/* Search input */}
      <div className="bg-border-subtle rounded-field mb-8 h-11.5 w-full animate-pulse md:w-md" />

      {/* Card Grid */}
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, index) => (
          <ContentCardSkeleton
            key={index}
            meta={
              // Date and read time
              <div className="flex h-5.5 items-center gap-4">
                <div className="bg-border-subtle rounded-chip h-4 w-28 animate-pulse" />
                <div className="bg-border-subtle rounded-chip h-4 w-20 animate-pulse" />
              </div>
            }
          />
        ))}
      </div>

      {/* Pagination skeleton */}
      <div className="mt-10 flex items-center justify-center gap-2">
        <div className="bg-border-subtle rounded-control h-9 w-9 animate-pulse" />
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="bg-border-subtle rounded-control h-9 w-9 animate-pulse"
          />
        ))}
        <div className="bg-border-subtle rounded-control h-9 w-9 animate-pulse" />
      </div>
    </div>
  );
};

export default BlogCardsSkeleton;
