import { PageHeaderSkeleton } from "../Layout/PageHeader";
import ContentCardSkeleton from "./ContentCardSkeleton";

const BlogCardsSkeleton = () => {
  return (
    <div className="container-page py-section">
      <PageHeaderSkeleton
        title="Blog Space"
        subtitle="Thoughts and writing on software, security and emerging tech"
      />

      {/* Toolbar: Create + Search + View Toggle */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Search input skeleton */}
        <div className="bg-border-subtle rounded-control h-11 w-full animate-pulse md:w-80" />

        {/* View toggle pill, Login & Create Blog skeleton */}
        <div className="flex flex-col items-center gap-4 md:flex-row">
          {/* Login & Create Blog links skeleton */}
          <div className="flex items-center gap-4">
            <div className="bg-border-subtle rounded-chip h-4 w-12 animate-pulse" />
            <div className="bg-border-subtle rounded-chip h-4 w-20 animate-pulse" />
          </div>

          {/* Toggle pill skeleton */}
          <div className="bg-surface-raised rounded-control h-10 w-36 animate-pulse" />
        </div>
      </div>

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
