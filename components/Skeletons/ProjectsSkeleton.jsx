import SectionTitleSkeleton from "./SectionTitleSkeleton";
import ContentCardSkeleton from "./ContentCardSkeleton";
import SectionBand from "@/components/Layout/SectionBand";

const bar = "bg-border-subtle rounded-chip animate-pulse";

/**
 * A loading skeleton component for the Projects section.
 * Mirrors the first row of three cards (ProjectsWrapper),
 * so the section doesn't jump when the projects stream in.
 */
const ProjectsSkeleton = () => {
  const skeletonCards = Array.from({ length: 3 });

  return (
    <section id="projects-skeleton" className="section-shell">
      <SectionBand />
      <div>
        <SectionTitleSkeleton />

        {/* Responsive Projects Grid */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {skeletonCards.map((_, index) => (
            <ContentCardSkeleton
              key={index}
              meta={
                // Tech stack pills: four and a count, usually two rows
                <div className="flex flex-wrap gap-1.5">
                  {["w-24", "w-28", "w-16", "w-24", "w-10"].map((width, i) => (
                    <div key={i} className={`${bar} h-6 ${width}`} />
                  ))}
                </div>
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsSkeleton;
