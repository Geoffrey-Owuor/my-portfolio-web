const bar = "bg-border-subtle rounded-chip animate-pulse";

/**
 * Mirrors ContentCard part by part, so a grid doesn't jump when its cards
 * arrive. `meta` stands in for the row under the title.
 */
const ContentCardSkeleton = ({ meta }) => (
  <div className="border-border-subtle rounded-card flex h-full flex-col overflow-hidden border">
    <div className="border-border-subtle bg-surface-raised aspect-video animate-pulse border-b" />
    <div className="flex grow flex-col p-6">
      {/* Title */}
      <div className={`${bar} mb-3 h-6 w-3/5`} />
      <div className="mb-4">{meta}</div>
      {/* Description: three 24px lines */}
      <div className="mb-6 grow">
        {["w-full", "w-11/12", "w-3/5"].map((width) => (
          <div key={width} className="flex h-6 items-center">
            <div className={`${bar} h-4 ${width}`} />
          </div>
        ))}
      </div>
      {/* Link */}
      <div className={`${bar} h-5 w-28`} />
    </div>
  </div>
);

export default ContentCardSkeleton;
